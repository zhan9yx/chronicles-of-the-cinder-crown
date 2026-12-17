/**
 * @file tests/turn23-resident-trade-port.test.js
 * Comprehensive unit and integration tests for `createResidentTradePort`
 * (Turn 23 WP-23AJ, `src/app/ResidentTradePort.js`).
 */

import assert from 'node:assert/strict';
import test from 'node:test';

import * as ResidentTradePortModule from '../src/app/ResidentTradePort.js';
import { createResidentTradePort } from '../src/app/ResidentTradePort.js';
import { ResidentInteractions } from '../src/app/ResidentInteractions.js';
import { createEventBus } from '../src/core/EventBus.js';
import { createEconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { createTransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { createInventoryService } from '../src/domain/inventory/InventoryService.js';
import { readResidentIntent } from '../src/network/routes/ResidentProtocol.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';

const WORLD_ID = 'world_aj_alpha';
const ROOM_ID = 'room_aj_01';
const EPOCH = 'epoch_aj_1';
const SCOPE = Object.freeze({ worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH });
const GUEST_A = 'actor_guest_alpha';
const GUEST_B = 'actor_guest_bravo';
const NPC_ID = 'npc_merchant_maren';
const NPC_INV = 'inv_merchant_maren';

function makeAffinityService(options = {}) {
  let revision = 0;
  let records = [];
  const log = [];
  const svc = {
    disposed: false,
    log,
    get records() {
      return records.slice();
    },
    getRevision() {
      return revision;
    },
    createSavepoint(opts = {}) {
      log.push('affinity:createSavepoint');
      if (typeof options.onCreateSavepoint === 'function') {
        const res = options.onCreateSavepoint(opts);
        if (res !== undefined) return res;
      }
      return {
        revision,
        records: records.map(r => ({ ...r })),
        sink: opts.deferPublish ? (opts.sink ?? null) : null,
        nextOrder: opts.nextOrder ?? null,
        queued: [],
        committed: false,
      };
    },
    rollbackToSavepoint(sp) {
      log.push('affinity:rollback');
      if (typeof options.onRollback === 'function') {
        options.onRollback(sp);
      }
      revision = sp.revision;
      records = sp.records.map(r => ({ ...r }));
      sp.queued.length = 0;
    },
    commitSavepoint(sp) {
      log.push('affinity:commitSavepoint');
      if (sp.committed) return;
      sp.committed = true;
      if (sp.sink) {
        for (const entry of sp.queued) sp.sink.push(entry);
      }
      sp.queued.length = 0;
    },
    recordTrade(payload) {
      log.push(`affinity:recordTrade:${payload.commandId}`);
      if (typeof options.onRecordTrade === 'function') {
        return options.onRecordTrade(payload);
      }
      revision += 1;
      records.push({ commandId: payload.commandId, actorId: payload.actorId, npcId: payload.npcId, totalCostCp: payload.totalCostCp });
      return { ok: true, revision };
    },
  };
  return svc;
}

function makeHarness(opts = {}) {
  const busErrors = [];
  const eventBus = createEventBus({
    onError: err => busErrors.push(err),
  });
  const publishedEvents = [];
  eventBus.subscribeAll(ev => {
    publishedEvents.push(ev);
    if (typeof opts.onEvent === 'function') opts.onEvent(ev);
  });

  const ledger = createEconomyLedger({
    sessionId: ROOM_ID,
    eventBus,
    initialBalancesCp: {
      [GUEST_A]: opts.balanceA ?? 500,
      [GUEST_B]: opts.balanceB ?? 500,
      [NPC_INV]: opts.balanceNpc ?? 1000,
    },
  });

  const inventory = createInventoryService({
    sessionId: ROOM_ID,
    eventBus,
    defaultMaxSlots: 20,
  });
  inventory.ensureActor(GUEST_A, opts.itemsA ?? [], opts.cfgA ?? { maxSlots: 20, maxWeightKg: 50 });
  inventory.ensureActor(GUEST_B, opts.itemsB ?? [], opts.cfgB ?? { maxSlots: 20, maxWeightKg: 50 });
  inventory.ensureActor(
    NPC_INV,
    opts.itemsNpc ?? [{ id: 'apple', quantity: 1, weightKg: 0.2 }],
    opts.cfgNpc ?? { maxSlots: 20, maxWeightKg: 100 },
  );

  const coordinator = createTransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inventory,
    eventBus,
    sessionId: ROOM_ID,
  });

  let gameSec = opts.initialGameSec ?? 100;
  const clock = {
    getGameSec: () => gameSec,
    now: () => gameSec * 1000,
  };

  let prices = opts.prices ?? {
    apple: { unitPriceCp: 25 },
    bread: { unitPriceCp: 40 },
    relic_blade: { unitPriceGp: 1.25 },
  };
  let sellPrices = opts.sellPrices ?? {};
  let npcMeta = opts.npcMeta ?? {
    inventoryId: NPC_INV,
    tradeEnabled: true,
    trade: {
      prices,
      sellPrices,
    },
  };

  const services = {
    scope: SCOPE,
    economyLedger: ledger,
    inventoryService: inventory,
    transactionCoordinator: coordinator,
    clock,
    resolveNpc: opts.resolveNpc === null ? undefined : (opts.resolveNpc ?? (id => (id === NPC_ID ? npcMeta : null))),
    ...(opts.priceFor ? { priceFor: opts.priceFor } : null),
    ...(opts.affinityService ? { affinityService: opts.affinityService } : null),
    ...(opts.extraServices ?? null),
  };

  if (typeof opts.beforeCreate === 'function') {
    opts.beforeCreate({ ledger, inventory, coordinator, services });
  }

  const port = createResidentTradePort(services);

  const setPrices = next => {
    prices = next;
    npcMeta = { ...npcMeta, trade: { ...npcMeta.trade, prices: next } };
  };
  const setNpcMeta = next => {
    npcMeta = next;
  };
  const setGameSec = s => {
    gameSec = s;
  };

  return {
    eventBus,
    busErrors,
    publishedEvents,
    ledger,
    inventory,
    coordinator,
    clock,
    port,
    services,
    setPrices,
    setNpcMeta,
    setGameSec,
  };
}

function makeQuoteCtx(overrides = {}) {
  const rawIntent = overrides.intent ?? {
    v: 1,
    npcId: overrides.npcId ?? NPC_ID,
    verb: 'trade',
    expectedRevision: overrides.expectedRevision ?? 0,
    action: 'quote',
    itemId: overrides.itemId ?? 'apple',
    side: overrides.side ?? 'buy',
    quantity: overrides.quantity ?? 1,
    ...(overrides.instanceId !== undefined ? { instanceId: overrides.instanceId } : null),
  };
  const parsed = readResidentIntent(rawIntent);
  return {
    commandId: overrides.commandId ?? 'cmd_q_1',
    scope: overrides.scope ?? SCOPE,
    actor: overrides.actor ?? { actorId: overrides.actorId ?? GUEST_A, domainId: SpatialDomainId.OVERWORLD, floorId: 0, position: { x: 0, y: 0, z: 0 } },
    npcId: overrides.npcId ?? NPC_ID,
    inventoryId: overrides.inventoryId !== undefined ? overrides.inventoryId : NPC_INV,
    intent: parsed.ok ? parsed.intent : rawIntent,
    ...(parsed.ok ? { intentDigest: parsed.digest } : null),
    npc: overrides.npc ?? {
      npcId: overrides.npcId ?? NPC_ID,
      inventoryId: overrides.inventoryId !== undefined ? overrides.inventoryId : NPC_INV,
      status: 'active',
      stance: 'NEUTRAL',
      revision: overrides.expectedRevision ?? 0,
      bindingEpoch: overrides.bindingEpoch ?? 0,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      position: { x: 1, y: 0, z: 0 },
    },
    ...(overrides.gameSec !== undefined ? { gameSec: overrides.gameSec } : null),
    ...(overrides.nowMs !== undefined ? { nowMs: overrides.nowMs } : null),
  };
}

function makeAcceptCtx(quoteId, overrides = {}) {
  const rawIntent = overrides.intent ?? {
    v: 1,
    npcId: overrides.npcId ?? NPC_ID,
    verb: 'trade',
    expectedRevision: overrides.expectedRevision ?? 0,
    action: 'accept',
    quoteId,
  };
  const parsed = readResidentIntent(rawIntent);
  return {
    commandId: overrides.commandId ?? 'cmd_a_1',
    scope: overrides.scope ?? SCOPE,
    actor: overrides.actor ?? { actorId: overrides.actorId ?? GUEST_A, domainId: SpatialDomainId.OVERWORLD, floorId: 0, position: { x: 0, y: 0, z: 0 } },
    npcId: overrides.npcId ?? NPC_ID,
    inventoryId: overrides.inventoryId !== undefined ? overrides.inventoryId : NPC_INV,
    intent: parsed.ok ? parsed.intent : rawIntent,
    ...(parsed.ok ? { intentDigest: parsed.digest } : null),
    npc: overrides.npc ?? {
      npcId: overrides.npcId ?? NPC_ID,
      inventoryId: overrides.inventoryId !== undefined ? overrides.inventoryId : NPC_INV,
      status: 'active',
      stance: 'NEUTRAL',
      revision: overrides.expectedRevision ?? 0,
      bindingEpoch: overrides.bindingEpoch ?? 0,
      domainId: SpatialDomainId.OVERWORLD,
      floorId: 0,
      position: { x: 1, y: 0, z: 0 },
    },
    ...(overrides.gameSec !== undefined ? { gameSec: overrides.gameSec } : null),
    ...(overrides.nowMs !== undefined ? { nowMs: overrides.nowMs } : null),
  };
}

test('exports only createResidentTradePort (zero dangling exports)', () => {
  assert.deepEqual(Object.keys(ResidentTradePortModule), ['createResidentTradePort']);
  assert.equal(typeof createResidentTradePort, 'function');
});

test('reference exemplar: last item contention (interleaved prepare, sequential prepare, abort-then-commit, multi-stock)', () => {
  // 1a. Interleaved prepare on stock = 1: first committer wins, second fails with zero mutation.
  const h = makeHarness();
  assert.equal(h.port.canTrade(NPC_ID), true);

  const qA = h.port.quote(makeQuoteCtx({ commandId: 'q_a', actorId: GUEST_A }));
  const qB = h.port.quote(makeQuoteCtx({ commandId: 'q_b', actorId: GUEST_B }));
  assert.equal(qA.ok, true);
  assert.equal(qB.ok, true);
  assert.notEqual(qA.quote.quoteId, qB.quote.quoteId);
  assert.equal(Object.isFrozen(qA.quote), true);
  assert.equal(qA.quote.unitPriceCp, 25);
  assert.equal(qA.quote.totalCostCp, 25);
  assert.equal(qA.quote.totalCostGp, 0.25);
  assert.equal(qA.quote.ttlSec, 60);
  assert.equal(qA.quote.expiresAtSec, 160);

  // Quotes never reserve or mutate live state or emit events.
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 1);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(h.publishedEvents.length, 0);

  const pA = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'a_1', actorId: GUEST_A }));
  const pB = h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'b_1', actorId: GUEST_B }));
  assert.equal(pA.ok, true);
  assert.equal(pB.ok, true);
  assert.equal(pA.publicChanged, true);
  assert.equal(pA.nextCanTrade, false);
  // Private result never leaks NPC wallet balance.
  assert.equal('counterpartyBalanceAfterCp' in pA.privateResult, false);
  assert.equal(pA.privateResult.balanceBeforeCp, 500);
  assert.equal(pA.privateResult.balanceAfterCp, 475);

  // Prepare dry-run leaves zero live mutation and zero events.
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 1);
  assert.equal(h.ledger.getRevision(), 0);
  assert.equal(h.inventory.getRevision(), 0);
  assert.equal(h.publishedEvents.length, 0);

  const cA = pA.commit();
  assert.equal(cA.ok, true);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 475);
  assert.equal(h.ledger.getBalanceCp(NPC_INV), 1025);
  assert.equal(h.inventory.getItemCount(GUEST_A, 'apple'), 1);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 0);
  assert.equal(h.port.canTrade(NPC_ID), false);
  const eventsAfterA = h.publishedEvents.length;
  assert.ok(eventsAfterA >= 1);

  const cB = pB.commit();
  assert.equal(cB.ok, false);
  assert.equal(cB.code, 'STALE_QUOTE');
  assert.equal(h.ledger.getBalanceCp(GUEST_B), 500);
  assert.equal(h.inventory.getItemCount(GUEST_B, 'apple'), 0);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 475);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 0);
  assert.equal(h.publishedEvents.length, eventsAfterA);
  h.port.dispose();

  // 1b. Sequential prepare after commit rejects immediately.
  const hSeq = makeHarness();
  const sqA = hSeq.port.quote(makeQuoteCtx({ commandId: 'sq_a', actorId: GUEST_A }));
  const sqB = hSeq.port.quote(makeQuoteCtx({ commandId: 'sq_b', actorId: GUEST_B }));
  const spA = hSeq.port.prepare(makeAcceptCtx(sqA.quote.quoteId, { commandId: 'sa_1', actorId: GUEST_A }));
  assert.equal(spA.commit().ok, true);
  const spB = hSeq.port.prepare(makeAcceptCtx(sqB.quote.quoteId, { commandId: 'sb_1', actorId: GUEST_B }));
  assert.equal(spB.ok, false);
  assert.equal(spB.code, 'STALE_QUOTE');
  hSeq.port.dispose();

  // 1c. Abort first prepared tx allows second prepared tx to commit cleanly.
  const hAb = makeHarness();
  const aqA = hAb.port.quote(makeQuoteCtx({ commandId: 'aq_a', actorId: GUEST_A }));
  const aqB = hAb.port.quote(makeQuoteCtx({ commandId: 'aq_b', actorId: GUEST_B }));
  const apA = hAb.port.prepare(makeAcceptCtx(aqA.quote.quoteId, { commandId: 'aa_1', actorId: GUEST_A }));
  const apB = hAb.port.prepare(makeAcceptCtx(aqB.quote.quoteId, { commandId: 'ab_1', actorId: GUEST_B }));
  assert.equal(apA.abort().ok, true);
  assert.equal(apA.abort().alreadyAborted, true);
  assert.equal(hAb.publishedEvents.length, 0);
  assert.equal(apB.commit().ok, true);
  assert.equal(hAb.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(hAb.ledger.getBalanceCp(GUEST_B), 475);
  assert.equal(hAb.inventory.getItemCount(GUEST_B, 'apple'), 1);
  hAb.port.dispose();

  // 1d. Multi-stock: buying 1 of 3 keeps publicChanged=false and forces stale quote B to re-quote.
  const hMulti = makeHarness({ itemsNpc: [{ id: 'apple', quantity: 3 }] });
  const mqA = hMulti.port.quote(makeQuoteCtx({ commandId: 'mq_a', actorId: GUEST_A }));
  const mqB = hMulti.port.quote(makeQuoteCtx({ commandId: 'mq_b', actorId: GUEST_B }));
  const mpA = hMulti.port.prepare(makeAcceptCtx(mqA.quote.quoteId, { commandId: 'ma_1', actorId: GUEST_A }));
  assert.equal(mpA.ok, true);
  assert.equal(mpA.publicChanged, false);
  assert.equal(mpA.nextCanTrade, true);
  assert.equal(mpA.privateResult.remainingStock, 2);
  assert.equal(mpA.commit().ok, true);
  assert.equal(hMulti.port.prepare(makeAcceptCtx(mqB.quote.quoteId, { commandId: 'mb_1', actorId: GUEST_B })).code, 'STALE_QUOTE');
  const mqB2 = hMulti.port.quote(makeQuoteCtx({ commandId: 'mq_b2', actorId: GUEST_B }));
  assert.equal(mqB2.ok, true);
  assert.equal(mqB2.quote.inventoryRevision, 1);
  assert.equal(mqB2.quote.ledgerRevision, 1);
  assert.equal(hMulti.port.prepare(makeAcceptCtx(mqB2.quote.quoteId, { commandId: 'mb_2', actorId: GUEST_B })).commit().ok, true);
  assert.equal(hMulti.inventory.getItemCount(NPC_INV, 'apple'), 1);
  hMulti.port.dispose();
});

test('integrates end-to-end with ResidentInteractions.bindRoomAuthority and ResidentAuthority', () => {
  const h = makeHarness();
  const game = {
    activeWorldId: WORLD_ID,
    party: [{ id: 'solo_hero', mesh: { position: { x: 99, y: 0, z: 99 } } }],
    worldEntities: [
      {
        id: NPC_ID,
        kind: 'npc',
        name: '玛伦',
        inventoryId: NPC_INV,
        alive: true,
        removed: false,
        mesh: { position: { x: 1, y: 0, z: 0 } },
        domainId: SpatialDomainId.OVERWORLD,
        floorId: 0,
      },
    ],
    multiplayerRuntime: {
      session: { roomId: ROOM_ID, role: 'host', worldId: WORLD_ID, epoch: EPOCH },
    },
    economyLedger: h.ledger,
    inventoryService: h.inventory,
    transactionCoordinator: h.coordinator,
  };
  const residents = new ResidentInteractions(game, null, {});
  residents.step({ tick: 1, dtSec: 0.1, gameSec: 100, simMs: 100000, revision: 1 });

  const actors = new Map([
    [GUEST_A, { actorId: GUEST_A, peerId: 'peer_a', connected: true, alive: true, position: { x: 0, y: 0, z: 0 }, domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
    [GUEST_B, { actorId: GUEST_B, peerId: 'peer_b', connected: true, alive: true, position: { x: 0.5, y: 0, z: 0 }, domainId: SpatialDomainId.OVERWORLD, floorId: 0 }],
  ]);

  const auth = residents.bindRoomAuthority({
    worldId: WORLD_ID,
    roomId: ROOM_ID,
    epoch: EPOCH,
    resolveActor: id => actors.get(id) ?? null,
    trade: h.port,
    clock: h.clock,
  });

  const s0 = auth.sample();
  assert.equal(s0.ok, true);
  assert.equal(s0.rows.length, 1);
  assert.equal(s0.rows[0].revision, 0);
  assert.equal(s0.rows[0].actions.includes('trade'), true);

  const qTx = auth.prepare({
    commandId: 'auth_q_1',
    actorId: GUEST_A,
    intent: { v: 1, npcId: NPC_ID, verb: 'trade', expectedRevision: 0, action: 'quote', itemId: 'apple', side: 'buy', quantity: 1 },
  });
  assert.equal(qTx.ok, true);
  assert.equal(qTx.nextRevision, 0);
  assert.deepEqual(qTx.publicRows, []);
  const quoteId = qTx.privateResult.result.quoteId;
  assert.equal(typeof quoteId, 'string');
  assert.equal(qTx.commit().ok, true);

  const buyTx = auth.prepare({
    commandId: 'auth_b_1',
    actorId: GUEST_A,
    intent: { v: 1, npcId: NPC_ID, verb: 'trade', expectedRevision: 0, action: 'accept', quoteId },
  });
  assert.equal(buyTx.ok, true);
  assert.equal(buyTx.nextRevision, 1);
  assert.equal(buyTx.publicRows.length, 1);
  assert.equal(buyTx.publicRows[0].actions.includes('trade'), false);
  assert.equal(buyTx.privateResult.result.totalCostCp, 25);

  const buyCommit = buyTx.commit();
  assert.equal(buyCommit.ok, true);
  assert.equal(buyCommit.revision, 1);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 0);
  assert.equal(h.inventory.getItemCount(GUEST_A, 'apple'), 1);

  // Subsequent sample stays at revision 1 without trade bouncing back.
  const s1 = auth.sample();
  assert.equal(s1.rows[0].revision, 1);
  assert.equal(s1.rows[0].actions.includes('trade'), false);

  // Outer rollback restores revision 0, stock, balance, and trade action.
  const rb = buyTx.rollback();
  assert.equal(rb.ok, true);
  assert.equal(rb.revision, 0);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 1);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);
  const s2 = auth.sample();
  assert.equal(s2.rows[0].revision, 0);
  assert.equal(s2.rows[0].actions.includes('trade'), true);

  // Authority dispose auto-aborts pending prepared trade without disposing borrowed services.
  const pendingTx = auth.prepare({
    commandId: 'auth_b_2',
    actorId: GUEST_A,
    intent: { v: 1, npcId: NPC_ID, verb: 'trade', expectedRevision: 0, action: 'accept', quoteId },
  });
  assert.equal(pendingTx.ok, true);
  auth.dispose();
  assert.equal(pendingTx.commit().code, 'TX_ABORTED');
  assert.equal(h.ledger.disposed, false);
  assert.equal(h.inventory.disposed, false);
  assert.equal(h.coordinator.disposed, false);
  h.port.dispose();
});

test('rejects wrong actor without deleting rightful quote, wrong NPC, cross-scope, self-trade, reserved IDs, and guest room scope', () => {
  let roomScopeState = { active: true, role: 'host', worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH };
  const h = makeHarness({
    extraServices: { getRoomScope: () => roomScopeState },
  });
  const qA = h.port.quote(makeQuoteCtx({ commandId: 'q_a', actorId: GUEST_A }));
  assert.equal(qA.ok, true);

  // Guest B probing Guest A's quote fails without deleting A's quote.
  const wrongActor = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'b_steal', actorId: GUEST_B }));
  assert.equal(wrongActor.ok, false);
  assert.equal(wrongActor.code, 'ACTOR_MISMATCH');

  // Wrong NPC target also preserves A's quote.
  const wrongNpc = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, {
    commandId: 'a_wrong_npc',
    actorId: GUEST_A,
    npcId: 'npc_other',
  }));
  assert.equal(wrongNpc.ok, false);
  assert.equal(wrongNpc.code, 'NPC_MISMATCH');

  // Rightful owner can still prepare and commit.
  const rightPrep = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'a_ok', actorId: GUEST_A }));
  assert.equal(rightPrep.ok, true);

  // Cross-world / cross-room / cross-epoch rejected.
  assert.equal(h.port.quote(makeQuoteCtx({ scope: { worldId: 'world_other', roomId: ROOM_ID, epoch: EPOCH } })).code, 'CROSS_WORLD');
  assert.equal(h.port.quote(makeQuoteCtx({ scope: { worldId: WORLD_ID, roomId: 'room_other', epoch: EPOCH } })).code, 'SCOPE_MISMATCH');
  assert.equal(h.port.quote(makeQuoteCtx({ scope: { worldId: WORLD_ID, roomId: ROOM_ID, epoch: 'epoch_2' } })).code, 'SCOPE_MISMATCH');

  // Unbound port still blocks accepting a quote across scopes.
  const hUnbound = createResidentTradePort({
    economyLedger: h.ledger,
    inventoryService: h.inventory,
    transactionCoordinator: h.coordinator,
    clock: h.clock,
    resolveNpc: id => (id === NPC_ID ? { inventoryId: NPC_INV, trade: { prices: { apple: { unitPriceCp: 25 } } } } : null),
  });
  const qU = hUnbound.quote(makeQuoteCtx({ commandId: 'qu_1', actorId: GUEST_A }));
  assert.equal(qU.ok, true);
  assert.equal(
    hUnbound.prepare(makeAcceptCtx(qU.quote.quoteId, { commandId: 'au_1', scope: { worldId: WORLD_ID, roomId: ROOM_ID, epoch: 'epoch_other' } })).code,
    'SCOPE_MISMATCH',
  );
  hUnbound.dispose();

  // Guest room scope rejected at commit time.
  roomScopeState = { active: true, role: 'guest', worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH };
  assert.equal(rightPrep.commit().code, 'GUEST_AUTHORITY');
  roomScopeState = { active: false, role: 'host', worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH };
  assert.equal(h.port.quote(makeQuoteCtx({ commandId: 'q_closed' })).code, 'NOT_IN_ROOM');
  roomScopeState = { active: true, role: 'host', worldId: WORLD_ID, roomId: ROOM_ID, epoch: EPOCH };

  // Self-trade and reserved/forbidden IDs rejected.
  assert.equal(h.port.quote(makeQuoteCtx({ actorId: NPC_ID })).reason, 'self_trade_forbidden');
  assert.equal(h.port.quote(makeQuoteCtx({ actorId: NPC_INV })).reason, 'self_trade_forbidden');
  assert.equal(h.port.quote(makeQuoteCtx({ actorId: 'port/bench_1' })).reason, 'invalid_actor_id');
  assert.equal(h.port.quote(makeQuoteCtx({ actorId: 'system/treasury' })).reason, 'invalid_actor_id');
  assert.equal(h.port.quote(makeQuoteCtx({ actorId: 'pass_abcdefgh12' })).reason, 'invalid_actor_id');
  assert.equal(h.port.quote(makeQuoteCtx({ inventoryId: 'system/vault' })).reason, 'invalid_inventory_id');
  h.port.dispose();
});

test('rejects expired quotes (at prepare and between prepare and commit) and clock regression', () => {
  const h = makeHarness({ initialGameSec: 100 });
  const q1 = h.port.quote(makeQuoteCtx({ commandId: 'q_exp_1' }));
  assert.equal(q1.ok, true);

  // Just before expiry works.
  h.setGameSec(159.9);
  const p1 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'a_exp_1' }));
  assert.equal(p1.ok, true);

  // Advance past expiry before commit -> rejected.
  h.setGameSec(160);
  const c1 = p1.commit();
  assert.equal(c1.ok, false);
  assert.equal(c1.code, 'EXPIRED_QUOTE');
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);

  // Already expired before prepare -> rejected.
  assert.equal(h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'a_exp_2' })).code, 'EXPIRED_QUOTE');

  // Clock regression below issuedAtSec -> rejected.
  h.setGameSec(200);
  const q2 = h.port.quote(makeQuoteCtx({ commandId: 'q_reg_1' }));
  assert.equal(q2.ok, true);
  h.setGameSec(150);
  const p2 = h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'a_reg_1' }));
  assert.equal(p2.ok, false);
  assert.equal(p2.code, 'EXPIRED_QUOTE');
  assert.equal(p2.reason, 'quote_clock_regressed');
  h.port.dispose();
});

test('rejects capacity overflow (slots & weight), insufficient funds, missing containers/accounts, buy-only sell, and uninstanced isolation', () => {
  // Slot overflow on buyer backpack.
  const hSlot = makeHarness({
    itemsA: [{ id: 'stone', quantity: 1 }],
    cfgA: { maxSlots: 1, maxWeightKg: 50 },
  });
  const qSlot = hSlot.port.quote(makeQuoteCtx({ commandId: 'qs_1' }));
  assert.equal(qSlot.ok, true);
  const pSlot = hSlot.port.prepare(makeAcceptCtx(qSlot.quote.quoteId, { commandId: 'as_1' }));
  assert.equal(pSlot.ok, false);
  assert.equal(pSlot.code, 'INVENTORY_FULL');
  assert.equal(hSlot.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(hSlot.ledger.getRevision(), 0);
  assert.equal(hSlot.inventory.getRevision(), 0);
  assert.equal(hSlot.publishedEvents.length, 0);
  hSlot.port.dispose();

  // Weight overflow on buyer backpack (InventoryService reads metadata.weightKg).
  const hWt = makeHarness({
    itemsNpc: [{ id: 'apple', quantity: 1, metadata: { weightKg: 10 } }],
    cfgA: { maxSlots: 10, maxWeightKg: 5 },
  });
  const qWt = hWt.port.quote(makeQuoteCtx({ commandId: 'qw_1' }));
  assert.equal(qWt.ok, true);
  const pWt = hWt.port.prepare(makeAcceptCtx(qWt.quote.quoteId, { commandId: 'aw_1' }));
  assert.equal(pWt.ok, false);
  assert.equal(pWt.code, 'INVENTORY_FULL');
  assert.equal(hWt.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(hWt.publishedEvents.length, 0);
  hWt.port.dispose();

  // Insufficient funds.
  const hBroke = makeHarness({ balanceA: 10 });
  const qBroke = hBroke.port.quote(makeQuoteCtx({ commandId: 'qb_1' }));
  assert.equal(qBroke.ok, true);
  assert.equal(hBroke.port.prepare(makeAcceptCtx(qBroke.quote.quoteId, { commandId: 'ab_1' })).code, 'INSUFFICIENT_FUNDS');
  assert.equal(hBroke.inventory.getItemCount(NPC_INV, 'apple'), 1);
  hBroke.port.dispose();

  // Sell side: rejected if only buy price exists; succeeds with explicit sellPrices; respects NPC funds & slots.
  const hSell = makeHarness({
    itemsA: [{ id: 'pelt', quantity: 2, weightKg: 1 }],
    itemsNpc: [],
    balanceNpc: 50,
    prices: { pelt: { unitPriceCp: 30 } },
    sellPrices: {},
  });
  assert.equal(hSell.port.canTrade(NPC_ID), false);
  assert.equal(hSell.port.quote(makeQuoteCtx({ side: 'sell', itemId: 'pelt', quantity: 1 })).code, 'NO_PRICE');

  hSell.setNpcMeta({
    inventoryId: NPC_INV,
    tradeEnabled: true,
    trade: { prices: {}, sellPrices: { pelt: { unitPriceCp: 30 } } },
  });
  assert.equal(hSell.port.canTrade(NPC_ID), true);
  const qSell2 = hSell.port.quote(makeQuoteCtx({ commandId: 'qsel_2', side: 'sell', itemId: 'pelt', quantity: 2 }));
  assert.equal(qSell2.ok, true);
  assert.equal(hSell.port.prepare(makeAcceptCtx(qSell2.quote.quoteId, { commandId: 'asel_2' })).code, 'INSUFFICIENT_FUNDS');

  const qSell1 = hSell.port.quote(makeQuoteCtx({ commandId: 'qsel_1', side: 'sell', itemId: 'pelt', quantity: 1 }));
  const pSell1 = hSell.port.prepare(makeAcceptCtx(qSell1.quote.quoteId, { commandId: 'asel_1' }));
  assert.equal(pSell1.ok, true);
  assert.equal(pSell1.commit().ok, true);
  assert.equal(hSell.ledger.getBalanceCp(GUEST_A), 530);
  assert.equal(hSell.ledger.getBalanceCp(NPC_INV), 20);
  assert.equal(hSell.inventory.getItemCount(NPC_INV, 'pelt'), 1);
  assert.equal(hSell.inventory.getItemCount(GUEST_A, 'pelt'), 1);
  hSell.port.dispose();

  // NPC backpack full on sell side rejected.
  const hSellFull = makeHarness({
    itemsA: [{ id: 'pelt', quantity: 1 }],
    itemsNpc: [{ id: 'brick', quantity: 1 }],
    cfgNpc: { maxSlots: 1, maxWeightKg: 50 },
    balanceNpc: 500,
    prices: {},
    sellPrices: { pelt: { unitPriceCp: 30 } },
  });
  const qSellFull = hSellFull.port.quote(makeQuoteCtx({ commandId: 'qsf_1', side: 'sell', itemId: 'pelt', quantity: 1 }));
  assert.equal(qSellFull.ok, true);
  assert.equal(hSellFull.port.prepare(makeAcceptCtx(qSellFull.quote.quoteId, { commandId: 'asf_1' })).code, 'INVENTORY_FULL');
  hSellFull.port.dispose();

  // Missing containers/accounts are never fabricated.
  const hMiss = makeHarness();
  assert.equal(hMiss.port.quote(makeQuoteCtx({ actorId: 'actor_no_bag' })).code, 'NO_ACTOR_INVENTORY');
  assert.equal(hMiss.inventory.hasActor('actor_no_bag'), false);
  hMiss.inventory.ensureActor('actor_no_acct', []);
  assert.equal(hMiss.port.quote(makeQuoteCtx({ actorId: 'actor_no_acct' })).code, 'NO_BUYER_ACCOUNT');
  assert.equal(hMiss.ledger.hasAccount('actor_no_acct'), false);
  hMiss.setNpcMeta({ inventoryId: 'inv_regional_only', marketId: 'market_harbor' });
  assert.equal(hMiss.port.quote(makeQuoteCtx({ inventoryId: 'inv_regional_only' })).code, 'NO_PERSONAL_STOCK');
  // Mismatched ctx.inventoryId vs ctx.npc.inventoryId rejected as inventory_id_mismatch.
  hMiss.setNpcMeta({ inventoryId: NPC_INV, trade: { prices: { apple: { unitPriceCp: 25 } } } });
  const mismatchCtx = makeQuoteCtx({ inventoryId: 'inv_other' });
  mismatchCtx.npc.inventoryId = NPC_INV;
  assert.equal(hMiss.port.quote(mismatchCtx).reason, 'inventory_id_mismatch');
  // Missing seller ledger account rejected without fabricating account.
  hMiss.inventory.ensureActor('inv_no_ledger', [{ id: 'apple', quantity: 1 }]);
  hMiss.setNpcMeta({ inventoryId: 'inv_no_ledger', trade: { prices: { apple: { unitPriceCp: 25 } } } });
  assert.equal(hMiss.port.quote(makeQuoteCtx({ inventoryId: 'inv_no_ledger' })).code, 'NO_SELLER_ACCOUNT');
  assert.equal(hMiss.ledger.hasAccount('inv_no_ledger'), false);
  hMiss.port.dispose();

  // Uninstanced quote cannot pull an instanced unique item.
  const hIso = makeHarness({
    itemsNpc: [{ id: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 1 }],
  });
  assert.equal(hIso.port.quote(makeQuoteCtx({ itemId: 'relic_blade', quantity: 1 })).code, 'NO_STOCK');
  hIso.port.dispose();
});

test('enforces instanceId quantity === 1 and exact item matching', () => {
  const h = makeHarness({
    itemsNpc: [{ id: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 1 }],
  });
  // Quantity !== 1 with instanceId rejected.
  const badQty = h.port.quote(makeQuoteCtx({ itemId: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 2 }));
  assert.equal(badQty.ok, false);
  assert.equal(badQty.reason, 'invalid_quantity');

  const zeroQty = h.port.quote(makeQuoteCtx({ itemId: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 0 }));
  assert.equal(zeroQty.ok, false);

  // Wrong itemId for instanceId rejected.
  const wrongItem = h.port.quote(makeQuoteCtx({ itemId: 'apple', instanceId: 'inst_blade_0001', quantity: 1 }));
  assert.equal(wrongItem.ok, false);
  assert.equal(wrongItem.reason, 'instance_not_found');

  // Corrupt inventory row reporting quantity 2 on an instanced item rejected (wrapped before bind).
  let returnCorruptRow = false;
  const hCorrupt = makeHarness({
    itemsNpc: [{ id: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 1 }],
    beforeCreate({ inventory }) {
      const origGetInv = inventory.getInventory.bind(inventory);
      inventory.getInventory = id => (returnCorruptRow && id === NPC_INV
        ? [{ id: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 2 }]
        : origGetInv(id));
    },
  });
  returnCorruptRow = true;
  const corrupt = hCorrupt.port.quote(makeQuoteCtx({ itemId: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 1 }));
  assert.equal(corrupt.ok, false);
  assert.equal(corrupt.reason, 'invalid_instance_quantity');
  hCorrupt.port.dispose();

  // Valid instanceId quote & commit with exact gp-to-cp conversion (1.25 gp = 125 cp).
  const qOk = h.port.quote(makeQuoteCtx({ commandId: 'qi_1', itemId: 'relic_blade', instanceId: 'inst_blade_0001', quantity: 1 }));
  assert.equal(qOk.ok, true);
  assert.equal(qOk.quote.unitPriceCp, 125);
  assert.equal(qOk.quote.unitPriceGp, 1.25);
  assert.equal(qOk.quote.instanceId, 'inst_blade_0001');
  const pOk = h.port.prepare(makeAcceptCtx(qOk.quote.quoteId, { commandId: 'ai_1' }));
  assert.equal(pOk.ok, true);
  assert.equal(pOk.commit().ok, true);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 375);
  assert.equal(h.inventory.getEntryByInstanceId(GUEST_A, 'inst_blade_0001')?.id, 'relic_blade');
  assert.equal(h.inventory.getEntryByInstanceId(NPC_INV, 'inst_blade_0001'), null);
  h.port.dispose();
});

test('enforces currency precision, price/spatial revision checks, quota, authorization, refusal, and range', () => {
  let spatialRev = 1;
  let priceRev = 1;
  let authorized = true;
  let refused = false;
  let quotaAllowed = true;
  const h = makeHarness({
    itemsNpc: [{ id: 'apple', quantity: 5 }],
    extraServices: {
      getSpatialRevision: () => spatialRev,
      getPriceRevision: () => priceRev,
      authorizeTrade: () => authorized,
      isTradeRefused: () => refused,
      maxTradeTotalCp: 100,
      checkQuota: () => quotaAllowed,
    },
  });

  // Sub-copper gp precision rejected.
  h.setPrices({ apple: { unitPriceGp: 0.001 } });
  assert.equal(h.port.quote(makeQuoteCtx()).reason, 'invalid_price_precision');

  // Mismatched gp and cp rejected.
  h.setPrices({ apple: { unitPriceCp: 100, unitPriceGp: 2 } });
  assert.equal(h.port.quote(makeQuoteCtx()).reason, 'price_mismatch');

  // Bare number price rejected.
  h.setPrices({ apple: 25 });
  assert.equal(h.port.quote(makeQuoteCtx()).code, 'INVALID_PRICE');

  // Valid price, quota ceiling enforced.
  h.setPrices({ apple: { unitPriceCp: 30 } });
  assert.equal(h.port.quote(makeQuoteCtx({ quantity: 4 })).code, 'QUOTA_EXCEEDED');

  // Dynamic price change between quote and commit.
  const q1 = h.port.quote(makeQuoteCtx({ commandId: 'qp_1', quantity: 2 }));
  assert.equal(q1.ok, true);
  const p1 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'ap_1' }));
  assert.equal(p1.ok, true);
  h.setPrices({ apple: { unitPriceCp: 35 } });
  assert.equal(p1.commit().code, 'PRICE_CHANGED');

  // Price revision bump.
  const q2 = h.port.quote(makeQuoteCtx({ commandId: 'qp_2', quantity: 1 }));
  priceRev = 2;
  assert.equal(h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'ap_2' })).code, 'PRICE_CHANGED');

  // Spatial revision bump.
  const q3 = h.port.quote(makeQuoteCtx({ commandId: 'qp_3', quantity: 1 }));
  spatialRev = 2;
  assert.equal(h.port.prepare(makeAcceptCtx(q3.quote.quoteId, { commandId: 'ap_3' })).reason, 'stale_spatial_revision');

  // Authorization, refusal, quota callback.
  const q4 = h.port.quote(makeQuoteCtx({ commandId: 'qp_4', quantity: 1 }));
  authorized = false;
  assert.equal(h.port.prepare(makeAcceptCtx(q4.quote.quoteId, { commandId: 'ap_4' })).code, 'TRADE_UNAUTHORIZED');
  authorized = true;
  quotaAllowed = { ok: false, reason: 'daily_cap' };
  assert.equal(h.port.prepare(makeAcceptCtx(q4.quote.quoteId, { commandId: 'ap_4' })).reason, 'daily_cap');
  quotaAllowed = true;
  refused = true;
  assert.equal(h.port.prepare(makeAcceptCtx(q4.quote.quoteId, { commandId: 'ap_4' })).code, 'REFUSED');
  refused = false;

  // Out of range, cross-domain, cross-floor.
  assert.equal(
    h.port.quote(makeQuoteCtx({ actor: { actorId: GUEST_A, position: { x: 10, y: 0, z: 0 }, domainId: SpatialDomainId.OVERWORLD, floorId: 0 } })).code,
    'OUT_OF_RANGE',
  );
  assert.equal(
    h.port.quote(makeQuoteCtx({ actor: { actorId: GUEST_A, position: { x: 0, y: 0, z: 0 }, domainId: SpatialDomainId.OVERWORLD, floorId: 2 } })).reason,
    'cross_floor',
  );
  h.port.dispose();
});

test('blocks replays and conflicts while isolating raw commandId across distinct actors', () => {
  const h = makeHarness({ itemsNpc: [{ id: 'apple', quantity: 5 }] });
  const q1 = h.port.quote(makeQuoteCtx({ commandId: 'qr_1', actorId: GUEST_A }));
  const q2 = h.port.quote(makeQuoteCtx({ commandId: 'qr_2', actorId: GUEST_A }));
  const p1 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'cmd_same', actorId: GUEST_A }));
  assert.equal(p1.ok, true);

  // In-flight duplicate commandId and in-flight duplicate quoteId rejected.
  assert.equal(h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'cmd_same', actorId: GUEST_A })).code, 'DUPLICATE_COMMAND');
  assert.equal(h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'cmd_other', actorId: GUEST_A })).code, 'QUOTE_IN_FLIGHT');

  // Rollback before commit rejected.
  assert.equal(p1.rollback().code, 'NOT_COMMITTED');
  assert.equal(p1.commit().ok, true);
  // Second commit on same handle rejected.
  assert.equal(p1.commit().code, 'ALREADY_COMMITTED');
  // Abort after commit rejected.
  assert.equal(p1.abort().code, 'ALREADY_COMMITTED');

  // Replay with same commandId + same quoteId rejected.
  assert.equal(h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'cmd_same', actorId: GUEST_A })).code, 'REPLAY_REJECTED');
  // Same commandId + different quoteId -> COMMAND_CONFLICT.
  assert.equal(h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'cmd_same', actorId: GUEST_A })).code, 'COMMAND_CONFLICT');
  // New commandId + already-consumed quoteId -> QUOTE_ALREADY_USED.
  assert.equal(h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'cmd_fresh', actorId: GUEST_A })).code, 'QUOTE_ALREADY_USED');

  // Distinct actor using the exact same raw commandId succeeds (no collision in coordinator/ledger).
  const qB = h.port.quote(makeQuoteCtx({ commandId: 'qr_b', actorId: GUEST_B }));
  const pB = h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'cmd_same', actorId: GUEST_B }));
  assert.equal(pB.ok, true);
  assert.equal(pB.commit().ok, true);
  assert.equal(h.ledger.getBalanceCp(GUEST_B), 475);

  // Rolling back p1 after pB committed fails with rollback_revision_conflict.
  assert.equal(p1.rollback().reason, 'rollback_revision_conflict');
  h.port.dispose();
});

test('rolls back all services in strict LIFO order on later-stage failure and reports cleanupErrors', () => {
  const rollbackOrder = [];
  let failMode = 'none';
  let throwInAffinityRollback = false;
  let throwInAffinitySavepoint = false;

  const affinity = makeAffinityService({
    onCreateSavepoint() {
      if (throwInAffinitySavepoint) throw new Error('aff_sp_boom');
      return undefined;
    },
    onRecordTrade(payload) {
      if (failMode === 'throw') throw new Error('relation_disk_full');
      if (failMode === 'reject') return { ok: false, reason: 'bond_locked' };
      if (failMode === 'async') return Promise.resolve({ ok: true });
      return { ok: true, id: payload.commandId };
    },
    onRollback() {
      rollbackOrder.push('affinity');
      if (throwInAffinityRollback) throw new Error('aff_rb_boom');
    },
  });

  const publishErrors = [];
  let throwOnEvent = false;
  let throwInCoordinatorCommit = false;
  const h = makeHarness({
    affinityService: affinity,
    extraServices: {
      onPublishError: (err, ctx) => publishErrors.push({ err, ctx }),
    },
    onEvent() {
      if (throwOnEvent) throw new Error('listener_boom');
    },
    beforeCreate({ ledger, inventory, coordinator }) {
      const wrapRb = (svc, name) => {
        const orig = svc.rollbackToSavepoint.bind(svc);
        svc.rollbackToSavepoint = sp => {
          rollbackOrder.push(name);
          return orig(sp);
        };
      };
      wrapRb(ledger, 'ledger');
      wrapRb(inventory, 'inventory');
      wrapRb(coordinator, 'coordinator');
      const origExec = coordinator.executeTrade.bind(coordinator);
      coordinator.executeTrade = (req, opts) => {
        if (throwInCoordinatorCommit && opts?.suppressBusPublish !== true) {
          throw new Error('coord_commit_boom');
        }
        return origExec(req, opts);
      };
    },
  });

  const q1 = h.port.quote(makeQuoteCtx({ commandId: 'ql_1' }));
  const p1 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_1' }));
  assert.equal(p1.ok, true);
  // Dry-run rolled back in LIFO order without calling affinity.
  assert.deepEqual(rollbackOrder, ['coordinator', 'inventory', 'ledger']);

  // 1. Affinity throws after executeTrade succeeded -> full LIFO rollback + zero events.
  rollbackOrder.length = 0;
  failMode = 'throw';
  const c1 = p1.commit();
  assert.equal(c1.ok, false);
  assert.equal(c1.code, 'RELATION_FAILED');
  assert.equal(c1.error, 'relation_disk_full');
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 1);
  assert.equal(h.ledger.getRevision(), 0);
  assert.equal(h.inventory.getRevision(), 0);
  assert.equal(h.publishedEvents.length, 0);

  // 2. Affinity rejects with { ok: false }.
  rollbackOrder.length = 0;
  failMode = 'reject';
  const p2 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_2' }));
  rollbackOrder.length = 0;
  const c2 = p2.commit();
  assert.equal(c2.ok, false);
  assert.equal(c2.reason, 'bond_locked');
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);
  assert.equal(h.publishedEvents.length, 0);

  // 3. Affinity returns a Promise -> rolled back.
  failMode = 'async';
  const p3 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_3' }));
  rollbackOrder.length = 0;
  const c3 = p3.commit();
  assert.equal(c3.ok, false);
  assert.equal(c3.reason, 'async_result_unsupported');
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);

  // 4. createSavepoint throws on step 4 -> steps 3, 2, 1 rolled back LIFO.
  failMode = 'none';
  throwInAffinitySavepoint = true;
  const p4 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_4' }));
  rollbackOrder.length = 0;
  const c4 = p4.commit();
  assert.equal(c4.ok, false);
  assert.equal(c4.code, 'SAVEPOINT_FAILED');
  assert.deepEqual(rollbackOrder, ['coordinator', 'inventory', 'ledger']);
  throwInAffinitySavepoint = false;

  // 5. Affinity rollback throws -> remaining services still roll back LIFO and cleanupErrors reported.
  failMode = 'throw';
  throwInAffinityRollback = true;
  const p5 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_5' }));
  rollbackOrder.length = 0;
  const c5 = p5.commit();
  assert.equal(c5.ok, false);
  assert.equal(c5.code, 'RELATION_FAILED');
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);
  assert.equal(c5.cleanupErrors.length, 1);
  assert.match(c5.cleanupErrors[0], /aff_rb_boom/);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);
  throwInAffinityRollback = false;

  // 5b. Coordinator executeTrade throws at commit time -> LIFO rollback of all 4 savepoints.
  failMode = 'none';
  throwInCoordinatorCommit = true;
  const p5b = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_5b' }));
  assert.equal(p5b.ok, true);
  rollbackOrder.length = 0;
  const c5b = p5b.commit();
  assert.equal(c5b.ok, false);
  assert.equal(c5b.code, 'COMMIT_FAILED');
  assert.equal(c5b.error, 'coord_commit_boom');
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);
  throwInCoordinatorCommit = false;

  // 6. Successful commit with throwing publish callback stays committed and isolates error.
  failMode = 'none';
  throwOnEvent = true;
  const p6 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'al_6' }));
  rollbackOrder.length = 0;
  const c6 = p6.commit();
  assert.equal(c6.ok, true);
  assert.equal(c6.receipt.affinityUpdated, true);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 475);
  assert.equal(h.publishedEvents.length >= 1, true);
  throwOnEvent = false;

  // 7. Post-commit rollback executes LIFO and restores everything.
  rollbackOrder.length = 0;
  assert.equal(p6.rollback().ok, true);
  assert.deepEqual(rollbackOrder, ['affinity', 'coordinator', 'inventory', 'ledger']);
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 500);
  assert.equal(h.inventory.getItemCount(NPC_INV, 'apple'), 1);
  assert.equal(p6.rollback().code, 'ALREADY_ROLLED_BACK');
  h.port.dispose();
});

test('disables trade when any service lacks synchronous rollback capability or is mismatched', () => {
  const h = makeHarness();

  const makeWithout = (target, method) => {
    const stub = {
      hasAccount: (...a) => target.hasAccount?.(...a),
      getBalanceCp: (...a) => target.getBalanceCp?.(...a),
      getRevision: (...a) => target.getRevision?.(...a),
      hasActor: (...a) => target.hasActor?.(...a),
      getInventory: (...a) => target.getInventory?.(...a),
      getItemCount: (...a) => target.getItemCount?.(...a),
      executeTrade: (...a) => target.executeTrade?.(...a),
      createSavepoint: (...a) => target.createSavepoint?.(...a),
      rollbackToSavepoint: (...a) => target.rollbackToSavepoint?.(...a),
    };
    delete stub[method];
    return stub;
  };

  for (const badServices of [
    { ...h.services, economyLedger: makeWithout(h.ledger, 'rollbackToSavepoint') },
    { ...h.services, inventoryService: makeWithout(h.inventory, 'createSavepoint') },
    { ...h.services, transactionCoordinator: makeWithout(h.coordinator, 'rollbackToSavepoint') },
    { ...h.services, affinityService: { recordTrade() {} } },
    { ...h.services, affinityService: { recordPlayerInteractionDeed() {} } },
  ]) {
    const closed = createResidentTradePort(badServices);
    assert.equal(closed.canTrade(NPC_ID), false);
    assert.equal(closed.quote(makeQuoteCtx()).code, 'NO_ROLLBACK_CAPABILITY');
    assert.equal(closed.prepare(makeAcceptCtx('q_any')).code, 'NO_ROLLBACK_CAPABILITY');
    assert.equal(closed.dispose().ok, true);
  }

  // Async savepoint hook rejected.
  const asyncLedger = { ...makeWithout(h.ledger, 'createSavepoint'), async createSavepoint() { return {}; } };
  const asyncPort = createResidentTradePort({ ...h.services, economyLedger: asyncLedger });
  assert.equal(asyncPort.quote(makeQuoteCtx()).reason, 'async_hook_unsupported');

  // Mismatched ledger/inventory on coordinator rejected.
  const otherLedger = createEconomyLedger();
  const mismatchPort = createResidentTradePort({ ...h.services, economyLedger: otherLedger });
  assert.equal(mismatchPort.quote(makeQuoteCtx()).reason, 'coordinator_ledger_mismatch');

  // Guest authority rejected.
  const guestPort = createResidentTradePort({ ...h.services, role: 'guest' });
  assert.equal(guestPort.quote(makeQuoteCtx()).code, 'GUEST_AUTHORITY');
  h.port.dispose();
});

test('rejects getters without invoking them, dangerous keys, custom prototypes, cycles, override keys, and re-entrancy', () => {
  const h = makeHarness();
  let getterCalls = 0;

  // Getter on services config.
  const badSvc = {};
  Object.defineProperty(badSvc, 'economyLedger', {
    enumerable: true,
    get() { getterCalls += 1; return h.ledger; },
  });
  assert.equal(createResidentTradePort(badSvc).quote(makeQuoteCtx()).reason, 'accessor_property');

  // Getter on service method.
  const badLedger = { hasAccount: () => true, getBalanceCp: () => 0, getRevision: () => 0, rollbackToSavepoint: () => {} };
  Object.defineProperty(badLedger, 'createSavepoint', {
    enumerable: true,
    get() { getterCalls += 1; return () => ({}); },
  });
  assert.equal(createResidentTradePort({ ...h.services, economyLedger: badLedger }).quote(makeQuoteCtx()).reason, 'accessor_property');

  // Own getter on coordinator.ledger.
  const badCoord = { executeTrade: () => ({ ok: true }), createSavepoint: () => ({}), rollbackToSavepoint: () => {} };
  Object.defineProperty(badCoord, 'ledger', {
    enumerable: true,
    get() { getterCalls += 1; return h.ledger; },
  });
  assert.equal(createResidentTradePort({ ...h.services, transactionCoordinator: badCoord }).quote(makeQuoteCtx()).reason, 'accessor_property');

  // Getter on ctx.
  const badCtx = makeQuoteCtx();
  Object.defineProperty(badCtx, 'commandId', {
    enumerable: true,
    get() { getterCalls += 1; return 'cmd_evil'; },
  });
  assert.equal(h.port.quote(badCtx).reason, 'accessor_property');

  // Getter on invalidate filter.
  const badFilter = {};
  Object.defineProperty(badFilter, 'actorId', {
    enumerable: true,
    get() { getterCalls += 1; return GUEST_A; },
  });
  assert.equal(h.port.invalidate(badFilter).reason, 'accessor_property');

  // Getter on priceFor return object.
  const hPriceGetter = makeHarness({
    priceFor() {
      const obj = {};
      Object.defineProperty(obj, 'unitPriceCp', {
        enumerable: true,
        get() { getterCalls += 1; return 25; },
      });
      return obj;
    },
  });
  assert.equal(hPriceGetter.port.quote(makeQuoteCtx()).reason, 'accessor_property');
  hPriceGetter.port.dispose();

  assert.equal(getterCalls, 0);

  // Dangerous keys (__proto__, constructor, prototype).
  const protoPayload = JSON.parse('{"__proto__":{"polluted":true}}');
  assert.equal(h.port.invalidate(protoPayload).reason, 'dangerous_property');
  const ctxWithProto = { ...makeQuoteCtx() };
  Object.defineProperty(ctxWithProto, 'constructor', { value: 'evil', enumerable: true });
  assert.equal(h.port.quote(ctxWithProto).reason, 'dangerous_property');

  // Custom prototype, symbol key, non-enumerable key, override key, cycle, thenable.
  class CustomCtx {}
  assert.equal(h.port.quote(new CustomCtx()).reason, 'invalid_request');
  const symFilter = { [Symbol('x')]: 1 };
  assert.equal(h.port.invalidate(symFilter).reason, 'invalid_field_key');
  const nonEnum = {};
  Object.defineProperty(nonEnum, 'actorId', { value: GUEST_A, enumerable: false });
  assert.equal(h.port.invalidate(nonEnum).reason, 'non_enumerable_property');
  assert.equal(h.port.quote({ ...makeQuoteCtx(), bypass: true }).reason, 'forbidden_override_field');
  assert.equal(createResidentTradePort({ ...h.services, skipRollback: true }).quote(makeQuoteCtx()).reason, 'forbidden_override_field');
  const cyclic = { actorId: GUEST_A };
  cyclic.scope = cyclic;
  assert.equal(h.port.invalidate(cyclic).reason, 'cyclic_input');
  assert.equal(h.port.quote(Promise.resolve({})).reason, 'async_input_unsupported');

  // Re-entrancy blocked.
  let reentrantCode = null;
  let reentrantCanTrade = null;
  const hRe = makeHarness({
    priceFor() {
      reentrantCanTrade = hRe.port.canTrade(NPC_ID);
      reentrantCode = hRe.port.invalidate().code;
      return { unitPriceCp: 25 };
    },
  });
  hRe.port.quote(makeQuoteCtx());
  assert.equal(reentrantCode, 'REENTRANT_CALL');
  assert.equal(reentrantCanTrade, false);
  hRe.port.dispose();
  h.port.dispose();
});

test('invalidate filters selectively without clearing replay history; dispose aborts pending and preserves committed state', () => {
  let disposeHooks = 0;
  const h = makeHarness({
    itemsNpc: [{ id: 'apple', quantity: 5 }],
    extraServices: { onDispose: () => { disposeHooks += 1; } },
  });

  const qA = h.port.quote(makeQuoteCtx({ commandId: 'q_a', actorId: GUEST_A }));
  const qB = h.port.quote(makeQuoteCtx({ commandId: 'q_b', actorId: GUEST_B }));
  const pB = h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'a_b', actorId: GUEST_B }));
  assert.equal(pB.ok, true);

  // Invalid filter touches nothing.
  assert.equal(h.port.invalidate({ unknownField: 1 }).ok, false);
  assert.equal(h.port.invalidate(null).ok, false);
  assert.equal(h.port.invalidate({ actorId: undefined }).reason, 'explicit_undefined');

  // Selective invalidate for Guest B leaves Guest A intact.
  const invB = h.port.invalidate({ actorId: GUEST_B });
  assert.deepEqual(invB, { ok: true, invalidatedQuotes: 1, abortedPrepared: 1 });
  assert.equal(pB.commit().code, 'TX_ABORTED');
  assert.equal(h.port.prepare(makeAcceptCtx(qB.quote.quoteId, { commandId: 'a_b2', actorId: GUEST_B })).code, 'QUOTE_INVALIDATED');

  const pA = h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'a_a', actorId: GUEST_A }));
  assert.equal(pA.commit().ok, true);

  // Invalidate does NOT wipe replay history.
  assert.equal(h.port.invalidate().ok, true);
  assert.equal(h.port.prepare(makeAcceptCtx(qA.quote.quoteId, { commandId: 'a_a', actorId: GUEST_A })).code, 'REPLAY_REJECTED');

  // Pending tx before dispose gets aborted; committed trade stays committed.
  const qA2 = h.port.quote(makeQuoteCtx({ commandId: 'q_a2', actorId: GUEST_A }));
  const pA2 = h.port.prepare(makeAcceptCtx(qA2.quote.quoteId, { commandId: 'a_a2', actorId: GUEST_A }));
  assert.equal(pA2.ok, true);

  assert.deepEqual(h.port.dispose(), { ok: true, disposed: true });
  assert.deepEqual(h.port.dispose(), { ok: true, disposed: true });
  assert.equal(disposeHooks, 1);

  assert.equal(h.port.canTrade(NPC_ID), false);
  assert.equal(h.port.quote(makeQuoteCtx()).code, 'DISPOSED');
  assert.equal(h.port.prepare(makeAcceptCtx('q_any')).code, 'DISPOSED');
  assert.equal(pA2.commit().code, 'TX_ABORTED');
  assert.equal(pA.rollback().code, 'DISPOSED');
  // Committed state and borrowed services remain intact.
  assert.equal(h.ledger.getBalanceCp(GUEST_A), 475);
  assert.equal(h.inventory.getItemCount(GUEST_A, 'apple'), 1);
  assert.equal(h.ledger.disposed, false);
  assert.equal(h.inventory.disposed, false);
  assert.equal(h.coordinator.disposed, false);
});

test('enforces bounded quote/pending caps, expiredOnly invalidation, and post-bind monkey-patch immunity', () => {
  const h = makeHarness({
    initialGameSec: 100,
    itemsNpc: [{ id: 'apple', quantity: 10 }],
    extraServices: { maxQuotes: 2, maxPendingPrepared: 1, quoteTtlSec: 30 },
  });

  // Post-construction monkey-patching of rollbackToSavepoint cannot hijack the bound method.
  let hijackCalled = false;
  const origRb = h.ledger.rollbackToSavepoint;
  h.ledger.rollbackToSavepoint = () => {
    hijackCalled = true;
  };
  const q1 = h.port.quote(makeQuoteCtx({ commandId: 'qc_1' }));
  assert.equal(q1.ok, true);
  const p1 = h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'ac_1' }));
  assert.equal(p1.ok, true);
  assert.equal(hijackCalled, false);
  assert.equal(h.ledger.getRevision(), 0);
  h.ledger.rollbackToSavepoint = origRb;

  // maxPendingPrepared = 1 blocks second pending prepare while p1 is pending.
  const q2 = h.port.quote(makeQuoteCtx({ commandId: 'qc_2' }));
  assert.equal(q2.ok, true);
  assert.equal(h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'ac_2' })).code, 'TOO_MANY_PENDING');

  // maxQuotes = 2 evicts oldest non-pending quote (q2), keeping pending q1 intact.
  h.setGameSec(120);
  const q3 = h.port.quote(makeQuoteCtx({ commandId: 'qc_3' }));
  assert.equal(q3.ok, true);
  assert.equal(p1.abort().ok, true);
  assert.equal(h.port.prepare(makeAcceptCtx(q2.quote.quoteId, { commandId: 'ac_2b' })).code, 'QUOTE_INVALIDATED');

  // expiredOnly invalidates q1 (expired at 130) while preserving q3 (expires at 150).
  h.setGameSec(135);
  const expRes = h.port.invalidate({ expiredOnly: true });
  assert.deepEqual(expRes, { ok: true, invalidatedQuotes: 1, abortedPrepared: 0 });
  assert.equal(h.port.prepare(makeAcceptCtx(q1.quote.quoteId, { commandId: 'ac_1b' })).code, 'EXPIRED_QUOTE');
  const p3 = h.port.prepare(makeAcceptCtx(q3.quote.quoteId, { commandId: 'ac_3' }));
  assert.equal(p3.ok, true);
  assert.equal(p3.abort().ok, true);
  h.port.dispose();
});
