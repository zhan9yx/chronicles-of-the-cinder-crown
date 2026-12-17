import test from 'node:test';
import assert from 'node:assert/strict';

import {
  advancePressure,
  projectCampPressure,
  validateDormantCommit,
  validateDormantRegions,
} from '../src/domain/world/DormantRegion.js';
import {
  REGIONAL_MARKET_LIST,
  RegionalTradeAndCaravanSystem,
} from '../src/systems/RegionalTradeAndCaravans.js';
import { SwordCoastTradeAndCaravanSystem } from '../src/systems/SwordCoastTradeAndCaravanSystem.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { createWorldId } from '../src/core/IdentityIds.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_DAY } from '../src/time/CalendarRules.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';

const WORLD_A = createWorldId({ deterministicSeed: 'turn20n-world-a' });
const WORLD_B = createWorldId({ deterministicSeed: 'turn20n-world-b' });
const MARKET_ID = 'market_mill_gorge_forge';
const ITEM_ID = 'comm_refined_cold_iron_ingot';

function assertRejected(result, reason) {
  assert.equal(Object.isFrozen(result), true);
  assert.equal(result.ok, false);
  if (reason !== undefined) assert.equal(result.reason, reason);
}

function makeRoll(seed = 'turn20n-camp') {
  return (key) => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeSpawn(campId, regionId = 'outer/0/0', capacity = 3) {
  return {
    regionId,
    campId,
    biomeId: 'frost',
    ring: 'R1',
    center: { x: 0, y: 0, z: 0 },
    radiusM: 20,
    capacity,
    allowedTiers: [0],
    anchors: [
      { id: 'fire', kind: 'fire', pos: { x: 0, y: 0, z: 0 }, slots: 4 },
      { id: 'bed', kind: 'bed', pos: { x: 2, y: 0, z: 0 }, slots: 4 },
      { id: 'grove', kind: 'grove', pos: { x: 4, y: 0, z: 0 }, slots: 4 },
    ],
  };
}

function makeTrade(options = {}) {
  const sys = new RegionalTradeAndCaravanSystem({
    worldSeed: 'turn20n-trade-seed',
    dayCount: 1,
    initialGold: 50000,
    ...options,
  });
  const st = sys.marketsState.get(MARKET_ID);
  st.goldReserve = 50000;
  const stock = st.stock.get(ITEM_ID);
  stock.quantity = 40;
  stock.maxQuantity = 40;
  return sys;
}

function makePressureStore(worldId, generatorVersion = 2) {
  const rows = new Map();
  const keyOf = (regionKey, campId) => JSON.stringify([regionKey, campId]);
  return {
    read(regionKey, campId) {
      const row = rows.get(keyOf(regionKey, campId));
      return row ? Object.freeze({ day: row.day, value: row.value }) : null;
    },
    commit(regionKey, campId, expectedDay, next, extra = {}) {
      const k = keyOf(regionKey, campId);
      const previous = rows.get(k) ?? null;
      const checked = validateDormantCommit(
        {
          kind: 'camp',
          regionKey,
          campId,
          expectedDay,
          next,
          previous,
          ...extra,
        },
        {
          worldId,
          generatorVersion,
          currentCount: rows.size,
          maxRegions: 64,
        }
      );
      if (!checked.ok) return checked;
      if (checked.applied) rows.set(k, checked.row);
      return Object.freeze({ ok: true, applied: checked.applied });
    },
    snapshot() {
      return validateDormantRegions(Array.from(rows.values()), { worldId, generatorVersion });
    },
    get size() {
      return rows.size;
    },
  };
}

function snapshotMarketNonPressure(sys) {
  const markets = {};
  for (const m of REGIONAL_MARKET_LIST) {
    const st = sys.marketsState.get(m.id);
    markets[m.id] = {
      goldReserve: st.goldReserve,
      featuredItemIds: [...st.featuredItemIds],
      currentSettlementId: st.currentSettlementId,
      worldPos: { ...st.worldPos },
      haggleState: { ...st.haggleState },
      stock: Array.from(st.stock.entries()).map(([id, entry]) => [id, { ...entry }]),
    };
  }
  return {
    dayCount: sys.dayCount,
    gold: sys.gold,
    guildPoints: sys.guildPoints,
    activeMarketNewsIds: sys.activeMarketNews.map((ev) => ev.id),
    activeContracts: Array.from(sys.activeContracts.keys()),
    completedContracts: [...sys.completedContracts],
    tradeLedgerLen: sys.tradeLedger.length,
    markets,
  };
}

test('reference exemplar: 3 days away equals 3 single-day crossings for camp hunger and market buy pressure', () => {
  // 1. Market: buy real stock to create genuine netBought pressure (20 units).
  const directTrade = makeTrade({ dormantPressure: true });
  const steppedTrade = makeTrade({ dormantPressure: true });
  const legacyTrade = makeTrade();

  for (const sys of [directTrade, steppedTrade, legacyTrade]) {
    const buy = sys.buyItem(MARKET_ID, ITEM_ID, 20);
    assert.equal(buy.ok, true);
    assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
      netBought: 20,
      netSold: 0,
    });
  }

  // Reproduce legacy bug: 3-day jump only halves once (20 -> 10).
  legacyTrade.onLongRest({ advanceDays: 3 });
  assert.deepEqual(legacyTrade.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
    netBought: 10,
    netSold: 0,
  });

  // Dormant enabled: single 3-day jump matches 3 separate 1-day rests (20 -> 10 -> 5 -> 2).
  let directRestCalls = 0;
  let directNewsCalls = 0;
  let directFeaturedCalls = 0;
  const origRest = directTrade.onLongRest.bind(directTrade);
  const origNews = directTrade.refreshMarketNews.bind(directTrade);
  const origFeatured = directTrade._pickFeaturedShelfItems.bind(directTrade);
  directTrade.onLongRest = (...args) => {
    directRestCalls += 1;
    return origRest(...args);
  };
  directTrade.refreshMarketNews = (...args) => {
    directNewsCalls += 1;
    return origNews(...args);
  };
  directTrade._pickFeaturedShelfItems = (...args) => {
    directFeaturedCalls += 1;
    return origFeatured(...args);
  };

  const directRes = directTrade.onLongRest({ advanceDays: 3 });
  assert.equal(directRes.ok, true);
  assert.equal(directRestCalls, 1);
  assert.equal(directNewsCalls, 1);
  assert.equal(directFeaturedCalls, REGIONAL_MARKET_LIST.length);

  steppedTrade.onLongRest({ advanceDays: 1 });
  steppedTrade.onLongRest({ advanceDays: 1 });
  steppedTrade.onLongRest({ advanceDays: 1 });

  assert.deepEqual(directTrade.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
    netBought: 2,
    netSold: 0,
  });
  assert.deepEqual(
    directTrade.marketsState.get(MARKET_ID).pressure.get(ITEM_ID),
    steppedTrade.marketsState.get(MARKET_ID).pressure.get(ITEM_ID)
  );

  // Real quotes reflect exact parity between direct and stepped, and diverge from legacy single-halving.
  const directQuote = directTrade.quoteItemPrice(MARKET_ID, ITEM_ID, { isBuying: true, quantity: 1 });
  const steppedQuote = steppedTrade.quoteItemPrice(MARKET_ID, ITEM_ID, { isBuying: true, quantity: 1 });
  const legacyQuote = legacyTrade.quoteItemPrice(MARKET_ID, ITEM_ID, { isBuying: true, quantity: 1 });
  assert.deepEqual(directQuote, steppedQuote);
  assert.ok(directQuote.breakdown.supplyDemandPressureMult < legacyQuote.breakdown.supplyDemandPressureMult);
  assert.ok(directQuote.unitPrice < legacyQuote.unitPrice);

  // All non-pressure state from the single 3-day onLongRest matches legacy byte-for-byte.
  assert.deepEqual(snapshotMarketNonPressure(directTrade), snapshotMarketNonPressure(legacyTrade));

  // 2. Camp: real CampSimulation + campSummary + applyCampHunger.
  const regionKey = `${WORLD_A}|d:0|f:0|r:outer/0/0`;
  const runCamp = (days) => {
    const roll = makeRoll('exemplar-camp');
    const spawn = makeSpawn('camp_ridge', 'outer/0/0', 3);
    const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll });
    roster.lastDay = 1;
    const sim = new CampSimulation({ worldId: WORLD_A, roll });
    const store = makePressureStore(WORLD_A, 2);
    sim.mount(spawn, roster);
    assert.equal(sim.campSummary('camp_ridge').eaterCount, 3);

    // Baseline unmount at day 1.
    const baseProj = projectCampPressure(sim.campSummary('camp_ridge'), {
      day: 1,
      previous: store.read(regionKey, 'camp_ridge'),
      worldId: WORLD_A,
      regionKey,
    });
    assert.equal(baseProj.expectedDay, null);
    assert.equal(baseProj.needsWrite, true);
    assert.deepEqual(store.commit(regionKey, 'camp_ridge', baseProj.expectedDay, baseProj.next), {
      ok: true,
      applied: true,
    });
    let dormant = sim.unmount('camp_ridge');

    let lastProj = baseProj;
    for (const day of days) {
      sim.mount(spawn, dormant);
      lastProj = projectCampPressure(sim.campSummary('camp_ridge'), {
        day,
        previous: store.read(regionKey, 'camp_ridge'),
        worldId: WORLD_A,
        regionKey,
      });
      assert.equal(lastProj.ok, undefined);
      assert.deepEqual(sim.applyCampHunger('camp_ridge', lastProj.hunger), {
        ok: true,
        updated: lastProj.eaterCount,
      });
      assert.equal(
        store.commit(regionKey, 'camp_ridge', lastProj.expectedDay, lastProj.next).ok,
        true
      );
      if (day !== days[days.length - 1]) {
        dormant = sim.unmount('camp_ridge');
      }
    }
    const summary = sim.campSummary('camp_ridge');
    sim.dispose();
    return { lastProj, summary, entry: store.read(regionKey, 'camp_ridge') };
  };

  const directCamp = runCamp([4]);
  const steppedCamp = runCamp([2, 3, 4]);
  assert.equal(directCamp.lastProj.hunger, steppedCamp.lastProj.hunger);
  assert.equal(directCamp.lastProj.demand, steppedCamp.lastProj.demand);
  assert.deepEqual(directCamp.entry, steppedCamp.entry);
  assert.equal(directCamp.summary.hungryCount, directCamp.summary.eaterCount);
  assert.equal(directCamp.summary.hungryCount, steppedCamp.summary.hungryCount);
  assert.equal(directCamp.lastProj.hunger, 0.8);
});

test('market pressure: sell side, opt-in flags, serialization parity, subclass, zero-day rest, and repeated load', () => {
  // Explicit boolean required; non-boolean truthy values stay disabled.
  const truthyStr = makeTrade({ dormantPressure: 'true' });
  const truthyNum = makeTrade({ dormantPressure: 1 });
  assert.equal(truthyStr.dormantPressureEnabled, false);
  assert.equal(truthyNum.dormantPressureEnabled, false);
  const legacyKeys = Object.keys(truthyStr.serialize()).sort();

  const sys = makeTrade({ dormantPressure: true });
  assert.deepEqual(Object.keys(sys.serialize()).sort(), legacyKeys);
  assert.deepEqual(
    Object.keys(sys.serialize().markets[MARKET_ID]).sort(),
    Object.keys(truthyStr.serialize().markets[MARKET_ID]).sort()
  );

  // Use a high-value item so unitPrice changes visibly under sell pressure.
  const dumpItem = 'comm_silverwatch_blessed_munitions';
  sys.addItemToParty(dumpItem, 24);
  truthyStr.addItemToParty(dumpItem, 24);
  assert.equal(sys.sellItem(MARKET_ID, dumpItem, 24).ok, true);
  assert.equal(truthyStr.sellItem(MARKET_ID, dumpItem, 24).ok, true);

  // Same-day rest (advanceDays: 0) is strictly idempotent in both dormant and legacy modes:
  // neither dayCount, pressure, goldReserve, stock, haggle state, news, nor caravan stops advance.
  const sellBefore = sys.quoteItemPrice(MARKET_ID, dumpItem, { isBuying: false, quantity: 1 });
  const sysZeroSnap = snapshotMarketNonPressure(sys);
  const legacyZeroSnap = snapshotMarketNonPressure(truthyStr);
  const sysSavedBefore = JSON.stringify(sys.serialize());
  const legacySavedBefore = JSON.stringify(truthyStr.serialize());
  sys.marketsState.get(MARKET_ID).haggleState.attemptedToday = true;
  truthyStr.marketsState.get(MARKET_ID).haggleState.attemptedToday = true;
  let zeroNewsCalls = 0;
  let zeroFeaturedCalls = 0;
  const origZeroNews = sys.refreshMarketNews.bind(sys);
  const origZeroFeatured = sys._pickFeaturedShelfItems.bind(sys);
  sys.refreshMarketNews = (...args) => {
    zeroNewsCalls += 1;
    return origZeroNews(...args);
  };
  sys._pickFeaturedShelfItems = (...args) => {
    zeroFeaturedCalls += 1;
    return origZeroFeatured(...args);
  };
  const zeroRes = sys.onLongRest({ advanceDays: 0 });
  assert.equal(zeroRes.ok, true);
  assert.equal(zeroRes.dayCount, 1);
  assert.deepEqual(zeroRes.restockedMarkets, []);
  assert.equal(sys.dayCount, 1);
  assert.equal(sys.marketsState.get(MARKET_ID).haggleState.attemptedToday, true);
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 24,
  });
  const zeroRes2 = sys.onLongRest({ advanceDays: -0, fromDay: 1, toDay: 1 });
  assert.equal(zeroRes2.ok, true);
  assert.equal(zeroRes2.dayCount, 1);
  assert.deepEqual(zeroRes2.restockedMarkets, []);
  assert.equal(zeroNewsCalls, 0);
  assert.equal(zeroFeaturedCalls, 0);
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 24,
  });
  // Reversed explicit bounds with advanceDays: 0 still reject without mutating state.
  assertRejected(sys.onLongRest({ advanceDays: 0, fromDay: 5, toDay: 2 }), 'non_monotonic_day');
  assertRejected(sys.onLongRest({ advanceDays: 0, fromDay: 1.5, toDay: 1.5 }), 'invalid_day');
  sys.marketsState.get(MARKET_ID).haggleState.attemptedToday = false;
  assert.deepEqual(snapshotMarketNonPressure(sys), sysZeroSnap);
  assert.equal(JSON.stringify(sys.serialize()), sysSavedBefore);
  assert.equal(
    sys.quoteItemPrice(MARKET_ID, dumpItem, { isBuying: false, quantity: 1 }).breakdown.supplyDemandPressureMult,
    sellBefore.breakdown.supplyDemandPressureMult
  );
  sys.refreshMarketNews = origZeroNews;
  sys._pickFeaturedShelfItems = origZeroFeatured;

  // Legacy mode parity for explicit advanceDays: 0, while omitted advanceDays still defaults to 1.
  const legacyZeroRes = truthyStr.onLongRest({ advanceDays: 0, completedQuestIds: ['q_same_day'] });
  assert.equal(legacyZeroRes.ok, true);
  assert.equal(legacyZeroRes.dayCount, 1);
  assert.deepEqual(legacyZeroRes.restockedMarkets, []);
  assert.equal(truthyStr.dayCount, 1);
  assert.equal(truthyStr.marketsState.get(MARKET_ID).haggleState.attemptedToday, true);
  assert.deepEqual(truthyStr.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 24,
  });
  truthyStr.marketsState.get(MARKET_ID).haggleState.attemptedToday = false;
  assert.deepEqual(snapshotMarketNonPressure(truthyStr), legacyZeroSnap);
  assert.equal(JSON.stringify(truthyStr.serialize()), legacySavedBefore);
  const defaultRes = truthyStr.onLongRest();
  assert.equal(defaultRes.ok, true);
  assert.equal(truthyStr.dayCount, 2);
  assert.deepEqual(truthyStr.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 12,
  });

  // Explicit absolute day bounds via WorldClock (day 10 -> day 13 = 3 days).
  const clockStart = new WorldClock({ totalGameSeconds: 10 * SECONDS_PER_DAY + 3600 });
  const clockEnd = new WorldClock({ totalGameSeconds: 13 * SECONDS_PER_DAY + 7200 });
  const d0 = clockStart.getCalendarDate().day;
  const d1 = clockEnd.getCalendarDate().day;

  // Reversed explicit bounds reject without mutating state.
  const snapBefore = snapshotMarketNonPressure(sys);
  assertRejected(sys.onLongRest({ advanceDays: 1, fromDay: d1, toDay: d0 }), 'non_monotonic_day');
  assertRejected(sys.onLongRest({ advanceDays: 1, fromDay: 1.5, toDay: 4 }), 'invalid_day');
  assertRejected(sys.onLongRest({ advanceDays: 1, fromDay: null, toDay: 4 }), 'invalid_day');
  assert.deepEqual(snapshotMarketNonPressure(sys), snapBefore);
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 24,
  });

  // Same-day explicit bounds leave pressure untouched.
  sys.onLongRest({ advanceDays: 1, fromDay: d0, toDay: d0 });
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 24,
  });

  // 3-day explicit jump: 24 -> 12 -> 6 -> 3.
  sys.onLongRest({ advanceDays: 3, fromDay: d0, toDay: d1 });
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 3,
  });

  // Per-call override and toggle off preserve existing pressure without clearing.
  assert.equal(sys.setDormantPressureEnabled(false), false);
  sys.onLongRest({ advanceDays: 2, dormantPressure: false }); // legacy: 1 halving (3 -> 1)
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(dumpItem), {
    netBought: 0,
    netSold: 1,
  });
  sys.onLongRest({ advanceDays: 10, dormantPressure: true }); // clears to 0 and deletes key
  assert.equal(sys.marketsState.get(MARKET_ID).pressure.has(dumpItem), false);

  // Repeated deserialize leaves pressure and quote identical and retains session flag.
  sys.setDormantPressureEnabled(true);
  sys.buyItem(MARKET_ID, ITEM_ID, 12);
  const saved = JSON.parse(JSON.stringify(sys.serialize()));
  const qSaved = sys.quoteItemPrice(MARKET_ID, ITEM_ID, { isBuying: true, quantity: 1 });
  sys.deserialize(saved);
  sys.deserialize(saved);
  assert.equal(sys.dormantPressureEnabled, true);
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
    netBought: 12,
    netSold: 0,
  });
  assert.deepEqual(sys.quoteItemPrice(MARKET_ID, ITEM_ID, { isBuying: true, quantity: 1 }), qSaved);

  // Huge jump clears pressure in O(1) without extra onLongRest calls.
  sys.onLongRest({ advanceDays: 1_000_000 });
  assert.equal(sys.marketsState.get(MARKET_ID).pressure.has(ITEM_ID), false);

  // Legacy malformed pressure entry sanitizes safely when enabled.
  sys.marketsState.get(MARKET_ID).pressure.set(ITEM_ID, { netBought: 16.9, netSold: -5 });
  sys.onLongRest({ advanceDays: 2 });
  assert.deepEqual(sys.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
    netBought: 4,
    netSold: 0,
  });

  // Production subclass SwordCoastTradeAndCaravanSystem inherits dormant pressure.
  const sub = new SwordCoastTradeAndCaravanSystem({
    worldSeed: 'turn20n-sub',
    dayCount: 1,
    initialGold: 50000,
    dormantPressure: true,
  });
  sub.marketsState.get(MARKET_ID).pressure.set(ITEM_ID, { netBought: 32, netSold: 15 });
  sub.onLongRest({ advanceDays: 3 });
  assert.deepEqual(sub.marketsState.get(MARKET_ID).pressure.get(ITEM_ID), {
    netBought: 4,
    netSold: 1,
  });
});

test('advancePressure market closed form: exact boundary, -0, MAX_SAFE_INTEGER, and associativity', () => {
  const zero = advancePressure({
    kind: 'market',
    fromDay: -0,
    toDay: -0,
    value: { netBought: -0, netSold: 7 },
  });
  assert.equal(Object.is(zero.day, 0), true);
  assert.equal(Object.is(zero.value.netBought, 0), true);
  assert.equal(zero.value.netSold, 7);
  assert.equal(Object.isFrozen(zero), true);
  assert.equal(Object.isFrozen(zero.value), true);

  // d = 52 leaves 1 for MAX_SAFE_INTEGER; d = 53 and d = MAX_SAFE_INTEGER reach 0.
  const max = Number.MAX_SAFE_INTEGER;
  assert.deepEqual(
    advancePressure({ kind: 'market', fromDay: 0, toDay: 52, value: { netBought: max, netSold: 1 } }).value,
    { netBought: 1, netSold: 0 }
  );
  assert.deepEqual(
    advancePressure({ kind: 'market', fromDay: 0, toDay: 53, value: { netBought: max, netSold: max } }).value,
    { netBought: 0, netSold: 0 }
  );
  assert.deepEqual(
    advancePressure({ kind: 'market', fromDay: 0, toDay: max, value: { netBought: max, netSold: max } }).value,
    { netBought: 0, netSold: 0 }
  );

  // Associativity across multi-step partitions including large safe integers.
  const start = { netBought: 900719925474099, netSold: 1234567890123 };
  const direct = advancePressure({ kind: 'market', fromDay: 2, toDay: 19, value: start });
  let cur = start;
  for (const [a, b] of [[2, 2], [2, 5], [5, 11], [11, 11], [11, 18], [18, 19]]) {
    cur = advancePressure({ kind: 'market', fromDay: a, toDay: b, value: cur }).value;
  }
  assert.deepEqual(cur, direct.value);

  // Rejects invalid market inputs.
  assertRejected(advancePressure({ kind: 'market', fromDay: 5, toDay: 4, value: { netBought: 1, netSold: 0 } }), 'non_monotonic_day');
  assertRejected(advancePressure({ kind: 'market', fromDay: -1, toDay: 0, value: { netBought: 1, netSold: 0 } }), 'invalid_day');
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: { netBought: -1, netSold: 0 } }), 'invalid_market_value');
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: { netBought: 1.5, netSold: 0 } }), 'invalid_market_value');
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: { netBought: max + 1, netSold: 0 } }), 'invalid_market_value');
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: { netBought: 1 } }), 'invalid_market_value');
  assertRejected(advancePressure({ kind: 'other', fromDay: 0, toDay: 1, value: { netBought: 1, netSold: 0 } }), 'invalid_kind');
});

test('advancePressure camp: saturating large jump, associative receipt splits, and authoritative receipt gating', () => {
  const max = Number.MAX_SAFE_INTEGER;
  const regionKey = `${WORLD_A}|d:0|f:0|r:outer/0/0`;

  // Huge jump saturates cleanly without integer overflow or looping.
  const sat = advancePressure({
    kind: 'camp',
    fromDay: 0,
    toDay: max,
    value: { eaterCount: 256, livingCount: 256, demand: 0 },
  });
  assert.equal(sat.day, max);
  assert.equal(sat.value.maxDemand, 1280);
  assert.equal(sat.value.demand, 1280);
  assert.equal(sat.value.hunger, 1);

  // Zero eaters stay at 0 even over huge jumps.
  const undead = advancePressure({
    kind: 'camp',
    fromDay: 0,
    toDay: max,
    value: { eaterCount: 0, livingCount: 5, demand: 0 },
  });
  assert.deepEqual(undead.value, {
    demand: 0,
    maxDemand: 0,
    eaterCount: 0,
    livingCount: 5,
    hunger: 0,
    dayReceiptIds: [],
  });

  // Saturation + receipt on day 2: direct 1 -> 4 equals split (1->2, 2->3, 3->4) AND late same-day receipt.
  const r2 = { commandId: 'forage:r2', day: 2, ok: true, outcome: 'granted', amount: 10, worldId: WORLD_A };
  const r3 = { receiptId: 'rcpt_r3', day: 3, committed: true, amount: 2, worldId: WORLD_A };
  const base = { eaterCount: 3, livingCount: 3, demand: 14, worldId: WORLD_A, campId: 'c1', regionKey };

  const direct = advancePressure({ kind: 'camp', fromDay: 1, toDay: 4, value: { ...base, receipts: [r3, r2] } });
  // 1->2: min(15, 14+3)=15, -10=5; 2->3: 5+3=8, -2=6; 3->4: 6+3=9.
  assert.equal(direct.value.demand, 9);
  assert.equal(direct.value.hunger, 0.6);
  assert.deepEqual(direct.value.dayReceiptIds, []);

  // Split with full receipt list passed on every step (including repeated same-day call).
  const s12 = advancePressure({ kind: 'camp', fromDay: 1, toDay: 2, value: { ...base, receipts: [r2, r3] } });
  assert.equal(s12.value.demand, 5);
  assert.deepEqual(s12.value.dayReceiptIds, ['forage:r2']);
  const s22 = advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...s12.value, receipts: [r2, r3], worldId: WORLD_A } });
  assert.deepEqual(s22, s12);
  const s23 = advancePressure({ kind: 'camp', fromDay: 2, toDay: 3, value: { ...s22.value, receipts: [r2, r3], worldId: WORLD_A } });
  assert.equal(s23.value.demand, 6);
  assert.deepEqual(s23.value.dayReceiptIds, ['rcpt_r3']);
  const s34 = advancePressure({ kind: 'camp', fromDay: 3, toDay: 4, value: { ...s23.value, receipts: [r2, r3], worldId: WORLD_A } });
  assert.deepEqual(s34, direct);

  // Split where r2 arrives on a separate same-day call AFTER 1->2 already ticked.
  const t12 = advancePressure({ kind: 'camp', fromDay: 1, toDay: 2, value: base });
  assert.equal(t12.value.demand, 15);
  const t22 = advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...t12.value, receipts: [r2], worldId: WORLD_A } });
  assert.equal(t22.value.demand, 5);
  const t24 = advancePressure({ kind: 'camp', fromDay: 2, toDay: 4, value: { ...t22.value, receipts: [r2, r3], worldId: WORLD_A } });
  assert.deepEqual(t24, direct);

  // Bare intents, requests, failed/rejected/denied/retry, replays, and uncommitted records do NOT deduct.
  const nonAuth = [
    { commandId: 'i1', day: 2, kind: 'intent', ok: true, amount: 5 },
    { commandId: 'i2', day: 2, kind: 'request', ok: true, amount: 5 },
    { commandId: 'i3', day: 2, amount: 5 },
    { commandId: 'i4', day: 2, ok: false, outcome: 'rejected', amount: 5 },
    { commandId: 'i5', day: 2, ok: true, outcome: 'denied', amount: 5 },
    { commandId: 'i6', day: 2, ok: true, outcome: 'retry', amount: 5 },
    { commandId: 'i7', day: 2, ok: true, committed: false, amount: 5 },
    { commandId: 'i8', day: 2, ok: true, replay: true, amount: 5 },
  ];
  const noDeduct = advancePressure({ kind: 'camp', fromDay: 1, toDay: 2, value: { ...base, demand: 6, receipts: nonAuth } });
  assert.equal(noDeduct.value.demand, 9);
  assert.deepEqual(noDeduct.value.dayReceiptIds, []);

  // Identical duplicate committed receipt deduplicates; failed + committed retry keeps committed; conflict rejects.
  const dedup = advancePressure({
    kind: 'camp',
    fromDay: 2,
    toDay: 2,
    value: {
      eaterCount: 3,
      demand: 10,
      receipts: [
        { commandId: 'c1', day: 2, ok: false, amount: 99 },
        { commandId: 'c1', day: 2, ok: true, amount: 3 },
        { commandId: 'c1', day: 2, ok: true, amount: 3 },
      ],
    },
  });
  assert.equal(dedup.value.demand, 7);
  assert.deepEqual(dedup.value.dayReceiptIds, ['c1']);

  assertRejected(
    advancePressure({
      kind: 'camp',
      fromDay: 2,
      toDay: 2,
      value: {
        eaterCount: 3,
        demand: 10,
        receipts: [
          { commandId: 'c1', day: 2, ok: true, amount: 3 },
          { commandId: 'c1', day: 2, ok: true, amount: 4 },
        ],
      },
    }),
    'conflicting_receipt'
  );

  // Guest authority and cross-world / cross-camp / cross-region / cross-domain siteKey receipts are rejected.
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 'g1', day: 2, ok: true, authority: 'guest' }] } }),
    'guest_authority'
  );
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 'w1', day: 2, ok: true, worldId: WORLD_B }] } }),
    'cross_world_identity'
  );
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 'c2', day: 2, ok: true, campId: 'other_camp' }] } }),
    'cross_camp_receipt'
  );
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 'reg1', day: 2, ok: true, regionKey: `${WORLD_A}|d:0|f:0|r:outer/9/9` }] } }),
    'cross_region_receipt'
  );
  const wrongDomainSite = subjectKey({
    worldId: WORLD_A,
    kind: 'site',
    id: JSON.stringify([1, SpatialDomainId.INTERIOR_INSTANCE, 0, 'outer/0/0', 'berry_1']),
  });
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 's1', day: 2, ok: true, siteKey: wrongDomainSite }] } }),
    'cross_domain_identity'
  );
  const wrongWorldSite = subjectKey({
    worldId: WORLD_B,
    kind: 'site',
    id: JSON.stringify([1, 0, 0, 'outer/0/0', 'berry_1']),
  });
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 2, toDay: 2, value: { ...base, receipts: [{ commandId: 's2', day: 2, ok: true, siteKey: wrongWorldSite }] } }),
    'cross_world_identity'
  );

  // Inconsistent maxDemand / hunger rejected.
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 3, demand: 6, maxDemand: 99 } }),
    'invalid_max_demand'
  );
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 3, demand: 6, hunger: 0.9 } }),
    'inconsistent_hunger'
  );
});

test('projectCampPressure: non-eating camps, null lastDay, repeated same-day load, and population changes', () => {
  const roll = makeRoll('proj-camp');
  const skelSpawn = makeSpawn('crypt_1', 'outer/1/0', 3);
  const skelRoster = rollCamp(skelSpawn, { species: SPECIES.skeleton_warden, roll });
  const sim = new CampSimulation({ worldId: WORLD_A, roll });
  sim.mount(skelSpawn, skelRoster);

  const skelSum = sim.campSummary('crypt_1');
  assert.equal(skelSum.livingCount, 3);
  assert.equal(skelSum.eaterCount, 0);
  assert.equal(skelSum.lastDay, null);

  const skelProj = projectCampPressure(skelSum, { day: 5, worldId: WORLD_A });
  assert.equal(skelProj.hunger, 0);
  assert.equal(skelProj.demand, 0);
  assert.equal(skelProj.needsWrite, false);
  assert.deepEqual(sim.applyCampHunger('crypt_1', skelProj.hunger), { ok: true, updated: 0 });
  sim.dispose();

  // Eating camp with lastDay null starts from targetDay with no phantom backlog.
  const fresh = projectCampPressure(
    { campId: 'g1', regionId: 'outer/1/0', livingCount: 3, eaterCount: 3, hungryCount: 1, lastDay: null },
    { day: 10 }
  );
  assert.equal(fresh.demand, 6); // 1*4 + 2*1
  assert.equal(fresh.hunger, 0.4);
  assert.equal(fresh.expectedDay, null);
  assert.equal(fresh.needsWrite, true);

  // Repeated same-day projection is a no-op with needsWrite: false.
  const again = projectCampPressure(
    { campId: 'g1', regionId: 'outer/1/0', livingCount: 3, eaterCount: 3, hungryCount: 1, lastDay: 10 },
    { day: 10, previous: fresh.next }
  );
  assert.equal(again.changed, false);
  assert.equal(again.needsWrite, false);
  assert.equal(again.expectedDay, 10);

  // Population drop (3 -> 2) scales demand proportionally; 0 -> 2 rebuilds baseline from summary.
  const scaled = projectCampPressure(
    { campId: 'g1', regionId: 'outer/1/0', livingCount: 2, eaterCount: 2, hungryCount: 0, lastDay: 10 },
    { day: 10, previous: fresh.next }
  );
  assert.equal(scaled.demand, 4); // floor(6 * 2 / 3)
  assert.equal(scaled.maxDemand, 10);
  assert.equal(scaled.hunger, 0.4);

  const regrown = projectCampPressure(
    { campId: 'g1', regionId: 'outer/1/0', livingCount: 2, eaterCount: 2, hungryCount: 2, lastDay: 5 },
    { day: 5, previous: skelProj.next }
  );
  assert.equal(regrown.demand, 8); // 2*4
  assert.equal(regrown.hunger, 0.8);

  // Cross-region and cross-world rejection.
  assertRejected(
    projectCampPressure(
      { campId: 'g1', regionId: 'outer/1/0', livingCount: 2, eaterCount: 2 },
      { day: 10, worldId: WORLD_A, regionKey: `${WORLD_A}|d:0|f:0|r:outer/9/9` }
    ),
    'cross_region_camp'
  );
  assertRejected(
    projectCampPressure(
      { campId: 'g1', regionId: 'outer/1/0', livingCount: 2, eaterCount: 2 },
      { day: 10, worldId: WORLD_A, regionKey: `${WORLD_B}|d:0|f:0|r:outer/1/0` }
    ),
    'cross_world_identity'
  );
  assertRejected(projectCampPressure(null, { day: 10 }), 'invalid_camp_summary');
  assertRejected(
    projectCampPressure(
      { campId: 'g1', regionId: 'outer/1/0', livingCount: 2, eaterCount: 2, lastDay: 10 },
      { day: 5, toDay: 6 }
    ),
    'conflicting_day'
  );
});

test('validateDormantCommit and validateDormantRegions: CAS, same-day rules, capacity, sorting, versions, and cross-domain', () => {
  const rk0 = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'outer/0/0' };
  const rk1 = { worldId: WORLD_A, domainId: 1, floorId: -1, regionId: 'outer/0/0' };
  const val1 = advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 3, demand: 6 } });

  // First commit must pass expectedDay: null.
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1 },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'expected_day_mismatch'
  );

  // Guest authority rejected.
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: null, next: val1 },
      { worldId: WORLD_A, generatorVersion: 2, authority: 'guest' }
    ),
    'guest_authority'
  );

  const c1 = validateDormantCommit(
    { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: null, next: val1 },
    { worldId: WORLD_A, generatorVersion: 2, currentCount: 0, maxRegions: 1 }
  );
  assert.equal(c1.ok, true);
  assert.equal(c1.applied, true);
  assert.equal(Object.isFrozen(c1), true);
  assert.equal(Object.isFrozen(c1.row), true);

  // At capacity: new row rejected, existing row update allowed.
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk1, campId: 'c1', expectedDay: null, next: val1 },
      { worldId: WORLD_A, generatorVersion: 2, currentCount: 1, maxRegions: 1 }
    ),
    'capacity_exceeded'
  );

  // Same-day idempotent commit succeeds with applied: false.
  const idem = validateDormantCommit(
    { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1, previous: c1.row },
    { worldId: WORLD_A, generatorVersion: 2, currentCount: 1, maxRegions: 1 }
  );
  assert.equal(idem.ok, true);
  assert.equal(idem.applied, false);

  // Same-day unconfirmed mutation rejected; new confirmed receipt allowed; erasing receipt rejected.
  const val1Unconfirmed = advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 3, demand: 4 } });
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1Unconfirmed, previous: c1.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'same_day_conflict'
  );

  const val1Receipt = advancePressure({
    kind: 'camp',
    fromDay: 1,
    toDay: 1,
    value: { eaterCount: 3, demand: 6, receipts: [{ commandId: 'r1', day: 1, ok: true, amount: 2 }] },
  });
  const c1r = validateDormantCommit(
    { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1Receipt, previous: c1.row },
    { worldId: WORLD_A, generatorVersion: 2, currentCount: 1, maxRegions: 1 }
  );
  assert.equal(c1r.ok, true);
  assert.equal(c1r.applied, true);

  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1Unconfirmed, previous: c1r.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'same_day_conflict'
  );

  // Same-day population change requires explicit confirmation flag.
  const val1Pop = advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 2, demand: 4, dayReceiptIds: ['r1'] } });
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1Pop, previous: c1r.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'same_day_conflict'
  );
  assert.equal(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val1Pop, previous: c1r.row, allowPopulationChange: true },
      { worldId: WORLD_A, generatorVersion: 2 }
    ).ok,
    true
  );

  // Stale expectedDay, reverse day, and previous row mismatch rejected.
  const val0 = advancePressure({ kind: 'camp', fromDay: 0, toDay: 0, value: { eaterCount: 3, demand: 3 } });
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 0, next: val1, previous: c1.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'expected_day_mismatch'
  );
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c1', expectedDay: 1, next: val0, previous: c1.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'non_monotonic_day'
  );
  assertRejected(
    validateDormantCommit(
      { kind: 'camp', regionKey: rk0, campId: 'c_other', expectedDay: 1, next: val1, previous: c1.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'previous_row_mismatch'
  );

  // Distinct domainId/floorId coexist and sort stably; duplicates rejected; JSON round-trip preserves validity.
  const c2 = validateDormantCommit(
    { kind: 'camp', regionKey: rk1, campId: 'c1', expectedDay: null, next: val1 },
    { worldId: WORLD_A, generatorVersion: 2 }
  );
  const unsorted = JSON.parse(JSON.stringify([c2.row, c1.row]));
  const sortedRes = validateDormantRegions(unsorted, { worldId: WORLD_A, generatorVersion: 2 });
  assert.equal(sortedRes.ok, true);
  assert.equal(sortedRes.count, 2);
  assert.equal(sortedRes.regions[0].domainId, 0);
  assert.equal(sortedRes.regions[1].domainId, 1);

  assertRejected(validateDormantRegions(unsorted, { worldId: WORLD_A, generatorVersion: 2, requireSorted: true }), 'unsorted_regions');
  assertRejected(validateDormantRegions([c1.row, c1.row], { worldId: WORLD_A, generatorVersion: 2 }), 'duplicate_region_row');

  // Cross-world, cross-domain, stale & unsupported versions rejected.
  assertRejected(validateDormantRegions([c1.row], { worldId: WORLD_B, generatorVersion: 2 }), 'cross_world_identity');
  assertRejected(validateDormantRegions([c2.row], { worldId: WORLD_A, generatorVersion: 2, domainId: 0 }), 'cross_domain_identity');
  assertRejected(validateDormantRegions([c2.row], { worldId: WORLD_A, generatorVersion: 2, allowedDomainIds: [0, 2] }), 'cross_domain_identity');
  assertRejected(validateDormantRegions([{ ...c1.row, version: 0 }], { worldId: WORLD_A }), 'stale_version');
  assertRejected(validateDormantRegions([{ ...c1.row, version: 2 }], { worldId: WORLD_A }), 'unsupported_version');
  assertRejected(validateDormantRegions([c1.row], { worldId: WORLD_A, generatorVersion: 3 }), 'stale_generator_version');
  assertRejected(validateDormantRegions([c1.row], { worldId: WORLD_A, generatorVersion: 1 }), 'unsupported_generator_version');
  assertRejected(validateDormantRegions([c1.row], { worldId: WORLD_A, supportedGeneratorVersions: [1, 3] }), 'unsupported_generator_version');
  assertRejected(validateDormantRegions([c1.row, c2.row], { worldId: WORLD_A, maxRegions: 1 }), 'capacity_exceeded');

  // Market row and same-day market commit.
  const m1 = advancePressure({ kind: 'market', fromDay: 2, toDay: 2, value: { netBought: 10, netSold: 4 } });
  const m2 = advancePressure({ kind: 'market', fromDay: 2, toDay: 2, value: { netBought: 12, netSold: 4 } });
  const mc1 = validateDormantCommit(
    { kind: 'market', regionKey: rk0, marketId: MARKET_ID, expectedDay: null, next: m1 },
    { worldId: WORLD_A, generatorVersion: 2 }
  );
  assert.equal(mc1.ok, true);
  assertRejected(
    validateDormantCommit(
      { kind: 'market', regionKey: rk0, marketId: MARKET_ID, expectedDay: 2, next: m2, previous: mc1.row },
      { worldId: WORLD_A, generatorVersion: 2 }
    ),
    'same_day_conflict'
  );
  assert.equal(
    validateDormantCommit(
      { kind: 'market', regionKey: rk0, marketId: MARKET_ID, expectedDay: 2, next: m2, previous: mc1.row, hasConfirmedInput: true },
      { worldId: WORLD_A, generatorVersion: 2 }
    ).applied,
    true
  );
});

test('pure-data guards: never invokes getters and rejects dangerous keys, sparse arrays, symbols, and oversized lists', () => {
  let getterHits = 0;
  const withGetter = (base, prop) => {
    const obj = { ...base };
    Object.defineProperty(obj, prop, {
      enumerable: true,
      get() {
        getterHits += 1;
        return 1;
      },
    });
    return obj;
  };

  assertRejected(advancePressure(withGetter({ kind: 'market', fromDay: 0, toDay: 1 }, 'value')), 'accessor_property');
  assertRejected(
    advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: withGetter({ netSold: 0 }, 'netBought') }),
    'accessor_property'
  );
  assertRejected(
    projectCampPressure(withGetter({ livingCount: 2, eaterCount: 2 }, 'hungryCount'), { day: 1 }),
    'accessor_property'
  );
  assertRejected(
    validateDormantRegions([withGetter({}, 'version')]),
    'accessor_property'
  );
  assert.equal(getterHits, 0);

  // Dangerous keys, symbol keys, non-enumerable keys, unknown keys, non-plain objects.
  const protoObj = Object.defineProperty({ netBought: 1, netSold: 0 }, '__proto__', {
    value: { polluted: true },
    enumerable: true,
  });
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: protoObj }), 'dangerous_property');

  const symObj = { netBought: 1, netSold: 0, [Symbol('x')]: 1 };
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: symObj }), 'invalid_field_key');

  const hiddenObj = Object.defineProperty({ netBought: 1, netSold: 0 }, 'extra', { value: 1, enumerable: false });
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: hiddenObj }), 'non_enumerable_property');

  assertRejected(
    advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: { netBought: 1, netSold: 0, extra: 1 } }),
    'unknown_field'
  );
  assertRejected(advancePressure({ kind: 'market', fromDay: 0, toDay: 1, value: new Date() }), 'invalid_market_value');

  // Sparse arrays and oversized receipt arrays.
  const sparse = new Array(2);
  sparse[0] = 'r1';
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 1, demand: 1, dayReceiptIds: sparse } }),
    'invalid_day_receipt_ids'
  );
  assertRejected(validateDormantRegions(new Array(2)), 'invalid_regions');

  const tooManyIds = Array.from({ length: 65 }, (_, i) => `r_${i}`);
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 1, demand: 1, dayReceiptIds: tooManyIds } }),
    'too_many_receipts'
  );

  // Duplicate dayReceiptIds and unsorted dayReceiptIds under requireSorted.
  assertRejected(
    advancePressure({ kind: 'camp', fromDay: 1, toDay: 1, value: { eaterCount: 1, demand: 1, dayReceiptIds: ['a', 'a'] } }),
    'duplicate_receipt_id'
  );

  const validRow = {
    version: 1,
    worldId: WORLD_A,
    generatorVersion: 2,
    domainId: 0,
    floorId: 0,
    regionId: 'outer/0/0',
    kind: 'camp',
    campId: 'c1',
    day: 1,
    value: { demand: 1, maxDemand: 5, eaterCount: 1, livingCount: 1, hunger: 0.2, dayReceiptIds: ['b', 'a'] },
  };
  assertRejected(validateDormantRegions([validRow], { requireSorted: true }), 'unsorted_day_receipt_ids');

  // Ephemeral receipts field rejected inside persisted row/commit values.
  assertRejected(
    validateDormantRegions([{
      ...validRow,
      value: { ...validRow.value, dayReceiptIds: ['a'], receipts: [] },
    }]),
    'unknown_field'
  );

  // Caller inputs are never mutated.
  const receipts = [{ commandId: 'r_b', day: 2, ok: true, amount: 1 }, { commandId: 'r_a', day: 2, ok: true, amount: 1 }];
  const input = { kind: 'camp', fromDay: 1, toDay: 2, value: { eaterCount: 2, livingCount: 2, demand: 4, receipts } };
  const snapshot = JSON.stringify(input);
  const out = advancePressure(input);
  assert.equal(JSON.stringify(input), snapshot);
  assert.deepEqual(out.value.dayReceiptIds, ['r_a', 'r_b']);
});
