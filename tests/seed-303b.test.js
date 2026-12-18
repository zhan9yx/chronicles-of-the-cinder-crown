import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '303b.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const BPS_DENOMINATOR = 10_000;
const MIN_RATIO_BPS = 2_500;
const MAX_RATIO_BPS = 40_000;
const DEFAULT_SMOOTHING_ALPHA_BPS = 5_000;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function clampInt(val, lo, hi) {
  return Math.max(lo, Math.min(hi, val));
}

// --- Integer Minor-Unit Helpers (mirrors rust/seed_core/src/economy.rs) ---

function computeBpsMinor(amountMinor, bps) {
  if (amountMinor <= 0 || bps === 0) return 0;
  return Math.trunc((amountMinor * bps) / BPS_DENOMINATOR);
}

function computeSpoilageG(payloadG, spoilageBps) {
  if (payloadG === 0 || spoilageBps === 0) return 0;
  const clamped = Math.min(10_000, spoilageBps);
  return Math.trunc((payloadG * clamped) / 10_000);
}

function makeTradeSettlement(subtotalMinor, taxMinor, freightMinor, spoilageG = 0) {
  const buyerTotal = subtotalMinor + taxMinor + freightMinor;
  const settlement = {
    buyer_delta: -buyerTotal,
    seller_delta: subtotalMinor,
    tax_delta: taxMinor,
    freight_delta: freightMinor,
    spoilage_g: spoilageG,
  };
  return settlement;
}

function isCashConserved(settlement) {
  return (
    settlement.buyer_delta +
      settlement.seller_delta +
      settlement.tax_delta +
      settlement.freight_delta ===
    0
  );
}

// --- Market Oracle (mirrors rust/seed_core/src/market.rs) ---

function createMarketOffer({
  offer_id,
  item_id,
  seller_id,
  base_price_minor,
  min_price_minor,
  max_price_minor,
  stock,
  quote_ttl_ticks,
  tax_bps,
  freight_minor_per_unit,
  buyback_spread_bps,
}) {
  const minP = Math.max(1, min_price_minor);
  const maxP = Math.max(minP, max_price_minor);
  return {
    offer_id,
    item_id,
    seller_id,
    base_price_minor: Math.max(1, base_price_minor),
    min_price_minor: minP,
    max_price_minor: maxP,
    stock,
    stock_rev: 1,
    quote_ttl_ticks: Math.max(1, quote_ttl_ticks),
    tax_bps,
    freight_minor_per_unit: Math.max(0, freight_minor_per_unit),
    buyback_spread_bps: Math.min(9_500, buyback_spread_bps),
    prev_cycle_demand_supply_bps: BPS_DENOMINATOR,
    current_cycle_index: 0,
    current_cycle_demand_units: 0,
    current_cycle_supply_units: stock,
    smoothing_alpha_bps: DEFAULT_SMOOTHING_ALPHA_BPS,
  };
}

function prevCycleUnitPrice(offer) {
  const raw = Math.trunc((offer.base_price_minor * offer.prev_cycle_demand_supply_bps) / BPS_DENOMINATOR);
  return clampInt(raw, offer.min_price_minor, offer.max_price_minor);
}

function resellUnitPrice(offer) {
  const ask = prevCycleUnitPrice(offer);
  const discount = computeBpsMinor(ask, Math.min(9_500, offer.buyback_spread_bps));
  return Math.min(ask, Math.max(1, ask - discount));
}

function quoteQty(offer, viewerId, qty, tick) {
  const price_minor = prevCycleUnitPrice(offer);
  const subtotal = price_minor * qty;
  const tax_minor = computeBpsMinor(subtotal, offer.tax_bps);
  const freight_minor = offer.freight_minor_per_unit * qty;
  return {
    id: `mq:${offer.offer_id}:${viewerId}:${offer.stock_rev}:${tick}:${qty}`,
    offer_id: offer.offer_id,
    viewer_id: viewerId,
    price_minor,
    qty,
    stock_rev: offer.stock_rev,
    expiry_tick: tick + offer.quote_ttl_ticks,
    tax_minor,
    freight_minor,
  };
}

function closeTradingCycle(offer, nextCycleInitialSupply) {
  let rawRatioBps;
  if (offer.current_cycle_supply_units === 0) {
    rawRatioBps =
      offer.current_cycle_demand_units > 0 ? MAX_RATIO_BPS : offer.prev_cycle_demand_supply_bps;
  } else if (offer.current_cycle_demand_units === 0) {
    rawRatioBps = MIN_RATIO_BPS;
  } else {
    const ratio = Math.trunc(
      (offer.current_cycle_demand_units * 10_000) / offer.current_cycle_supply_units,
    );
    rawRatioBps = clampInt(ratio, MIN_RATIO_BPS, MAX_RATIO_BPS);
  }
  const alpha = Math.min(10_000, offer.smoothing_alpha_bps);
  const smoothed = Math.trunc(
    (alpha * rawRatioBps + (10_000 - alpha) * offer.prev_cycle_demand_supply_bps) / 10_000,
  );
  offer.prev_cycle_demand_supply_bps = clampInt(smoothed, MIN_RATIO_BPS, MAX_RATIO_BPS);
  offer.current_cycle_index += 1;
  offer.current_cycle_demand_units = 0;
  offer.current_cycle_supply_units = nextCycleInitialSupply;
  return prevCycleUnitPrice(offer);
}

function acceptQuoteOnOffer(offer, q, nowTick, wallets) {
  if (offer.offer_id !== q.offer_id) return { ok: false, error: 'UnknownOffer' };
  if (nowTick > q.expiry_tick) return { ok: false, error: 'QuoteExpired' };
  if (offer.stock_rev !== q.stock_rev) return { ok: false, error: 'StockRevisionMismatch' };
  if (q.qty === 0 || offer.stock < q.qty) return { ok: false, error: 'InsufficientStock' };

  const subtotal = q.price_minor * q.qty;
  const totalCost = subtotal + q.tax_minor + q.freight_minor;
  if (wallets.buyer < totalCost) return { ok: false, error: 'InsufficientFunds' };

  const settlement = makeTradeSettlement(subtotal, q.tax_minor, q.freight_minor, 0);
  offer.stock -= q.qty;
  offer.stock_rev += 1;
  offer.current_cycle_demand_units += q.qty;

  wallets.buyer += settlement.buyer_delta;
  wallets.seller += settlement.seller_delta;
  wallets.tax += settlement.tax_delta;
  wallets.freight += settlement.freight_delta;

  return { ok: true, new_stock_rev: offer.stock_rev, settlement };
}

function roundTripNetProfitMinor(offer, qty, tick) {
  const buyQ = quoteQty(offer, 'round_trip_probe', qty, tick);
  const buyCost = buyQ.price_minor * buyQ.qty + buyQ.tax_minor + buyQ.freight_minor;
  const resellGross = resellUnitPrice(offer) * qty;
  const resellTax = computeBpsMinor(resellGross, offer.tax_bps);
  const resellNet = resellGross - resellTax;
  return resellNet - buyCost;
}

// --- Logistics Network Oracle (mirrors rust/seed_core/src/logistics.rs) ---

function createLogisticsNetwork() {
  return {
    ticks_per_day: 24_000,
    fine_steps_per_day: 24,
    current_tick: 0,
    sluice_open: true,
    routes: [
      {
        route_id: 'route_river_mill',
        from_node: 'mill_river',
        to_node: 'bakery_hearth',
        stage: 'Milling',
        active: true,
        priority: 1,
        transit_ticks: 4_000,
        payload_cap_g: 2_400,
        spoilage_bps: 200,
        crew_wage_minor: 40,
      },
      {
        route_id: 'route_wind_mill',
        from_node: 'mill_ridge_wind',
        to_node: 'bakery_hearth',
        stage: 'Milling',
        active: true,
        priority: 2,
        transit_ticks: 6_000,
        payload_cap_g: 1_500,
        spoilage_bps: 500,
        crew_wage_minor: 75,
      },
    ],
    stage_inventory_g: {
      Ore: 0,
      Tool: 0,
      Crop: 0,
      Milling: 0,
      Baking: 0,
      Market: 0,
    },
    wallets: {
      buyer: 100_000,
      seller: 10_000,
      tax: 0,
      freight: 0,
    },
    initial_system_cash_minor: 110_000,
    total_spoilage_g: 0,
    daily_ore_g: 2_400,
    bread_unit_g: 100,
    daily_demand_units: 20,
    market_offer: createMarketOffer({
      offer_id: 'offer_bread_loaf',
      item_id: 'bread_loaf',
      seller_id: 'bakery_hearth',
      base_price_minor: 100,
      min_price_minor: 50,
      max_price_minor: 300,
      stock: 0,
      quote_ttl_ticks: 600,
      tax_bps: 500,
      freight_minor_per_unit: 5,
      buyback_spread_bps: 1_000,
    }),
    dispatch_log: [],
  };
}

function setSluiceOpen(net, open) {
  net.sluice_open = open;
  const river = net.routes.find((r) => r.route_id === 'route_river_mill');
  if (river) river.active = open;
}

function selectActiveRoute(net, stage) {
  const candidates = net.routes.filter((r) => r.stage === stage && r.active);
  if (candidates.length === 0) return null;
  candidates.sort((a, b) =>
    a.priority !== b.priority ? a.priority - b.priority : a.route_id.localeCompare(b.route_id),
  );
  return candidates[0];
}

function stepUpstream(net, oreG) {
  net.stage_inventory_g.Ore += oreG;
  const oreForTool = net.stage_inventory_g.Ore;
  net.stage_inventory_g.Ore = 0;

  net.stage_inventory_g.Tool += oreForTool;
  const toolForCrop = net.stage_inventory_g.Tool;
  net.stage_inventory_g.Tool = 0;

  net.stage_inventory_g.Crop += toolForCrop;
  return { o: oreG, t: oreForTool, c: toolForCrop };
}

function executeDayBoundary(net) {
  const route = selectActiveRoute(net, 'Milling');
  let flourMilled = 0;
  let activeRouteId = 'none';

  if (route) {
    activeRouteId = route.route_id;
    const dispatchedG = Math.min(net.stage_inventory_g.Crop, route.payload_cap_g);
    net.stage_inventory_g.Crop -= dispatchedG;
    const spoiledG = computeSpoilageG(dispatchedG, route.spoilage_bps);
    const deliveredG = dispatchedG - spoiledG;
    net.total_spoilage_g += spoiledG;

    if (net.wallets.seller >= route.crew_wage_minor) {
      net.wallets.seller -= route.crew_wage_minor;
      net.wallets.freight += route.crew_wage_minor;
    }

    net.stage_inventory_g.Milling += deliveredG;
    flourMilled = net.stage_inventory_g.Milling;
    net.stage_inventory_g.Milling = 0;
    net.stage_inventory_g.Baking += flourMilled;

    net.dispatch_log.push({
      route_id: route.route_id,
      dispatched_g: dispatchedG,
      spoiled_g: spoiledG,
      delivered_g: deliveredG,
      dispatch_tick: net.current_tick,
      arrival_tick: net.current_tick + route.transit_ticks,
    });
  }

  const bakedUnits = Math.trunc(net.stage_inventory_g.Baking / net.bread_unit_g);
  net.stage_inventory_g.Baking -= bakedUnits * net.bread_unit_g;
  if (bakedUnits > 0) {
    net.market_offer.stock += bakedUnits;
    net.market_offer.stock_rev += 1;
    net.market_offer.current_cycle_supply_units += bakedUnits;
  }

  const sellUnits = Math.min(net.market_offer.stock, net.daily_demand_units);
  let soldUnits = 0;
  if (sellUnits > 0) {
    const q = quoteQty(net.market_offer, 'town_buyers', sellUnits, net.current_tick);
    const res = acceptQuoteOnOffer(net.market_offer, q, net.current_tick, net.wallets);
    if (res.ok) soldUnits = sellUnits;
  }

  const unmet = net.daily_demand_units - soldUnits;
  if (unmet > 0) {
    net.market_offer.current_cycle_demand_units += unmet;
  }

  closeTradingCycle(net.market_offer, 0);
  return { flourMilled, bakedUnits, soldUnits, activeRouteId };
}

function summarizeLogistics(net, days, totals, lastRouteId) {
  const totalCash = net.wallets.buyer + net.wallets.seller + net.wallets.tax + net.wallets.freight;
  return {
    days_simulated: days,
    ore_produced_g: totals.ore,
    tool_produced_g: totals.tool,
    crop_produced_g: totals.crop,
    flour_milled_g: totals.flour,
    bread_baked_units: totals.baked,
    market_sold_units: totals.sold,
    remaining_stock_units: net.market_offer.stock,
    total_spoilage_g: net.total_spoilage_g,
    buyer_wallet_minor: net.wallets.buyer,
    seller_wallet_minor: net.wallets.seller,
    tax_vault_minor: net.wallets.tax,
    freight_vault_minor: net.wallets.freight,
    total_system_cash_minor: totalCash,
    cash_conserved: totalCash === net.initial_system_cash_minor,
    final_bread_price_minor: prevCycleUnitPrice(net.market_offer),
    active_mill_route_id: lastRouteId,
    dispatches_count: net.dispatch_log.length,
  };
}

function simulateFineDays(net, days) {
  const steps = net.fine_steps_per_day;
  const stepTicks = Math.trunc(net.ticks_per_day / steps);
  const perStepOre = Math.trunc(net.daily_ore_g / steps);
  const remOre = net.daily_ore_g % steps;
  const totals = { ore: 0, tool: 0, crop: 0, flour: 0, baked: 0, sold: 0 };
  let lastRouteId = 'none';

  for (let d = 0; d < days; d += 1) {
    for (let s = 0; s < steps; s += 1) {
      const extra = s + 1 === steps ? remOre : 0;
      const r = stepUpstream(net, perStepOre + extra);
      totals.ore += r.o;
      totals.tool += r.t;
      totals.crop += r.c;
      net.current_tick += stepTicks;
    }
    const b = executeDayBoundary(net);
    totals.flour += b.flourMilled;
    totals.baked += b.bakedUnits;
    totals.sold += b.soldUnits;
    lastRouteId = b.activeRouteId;
  }
  return summarizeLogistics(net, days, totals, lastRouteId);
}

function simulateDormantSummary(net, days) {
  const totals = { ore: 0, tool: 0, crop: 0, flour: 0, baked: 0, sold: 0 };
  let lastRouteId = 'none';

  for (let d = 0; d < days; d += 1) {
    const r = stepUpstream(net, net.daily_ore_g);
    totals.ore += r.o;
    totals.tool += r.t;
    totals.crop += r.c;
    net.current_tick += net.ticks_per_day;
    const b = executeDayBoundary(net);
    totals.flour += b.flourMilled;
    totals.baked += b.bakedUnits;
    totals.sold += b.soldUnits;
    lastRouteId = b.activeRouteId;
  }
  return summarizeLogistics(net, days, totals, lastRouteId);
}

export function record303bFixture() {
  const cases = [];

  // 1. Last-item two-buyer race + exact cash conservation
  const relicOffer = createMarketOffer({
    offer_id: 'offer_relic_whetstone',
    item_id: 'masterwork_whetstone',
    seller_id: 'merchant_vance',
    base_price_minor: 200,
    min_price_minor: 100,
    max_price_minor: 500,
    stock: 1,
    quote_ttl_ticks: 600,
    tax_bps: 500,
    freight_minor_per_unit: 15,
    buyback_spread_bps: 1_000,
  });
  const q1 = quoteQty(relicOffer, 'buyer_1', 1, 100);
  const q2 = quoteQty(relicOffer, 'buyer_2', 1, 100);
  const w1 = { buyer: 1_000, seller: 500, tax: 0, freight: 0 };
  const acc1 = acceptQuoteOnOffer(relicOffer, q1, 150, w1);
  const w2 = { buyer: 1_000, seller: w1.seller, tax: w1.tax, freight: w1.freight };
  const acc2 = acceptQuoteOnOffer(relicOffer, q2, 150, w2);
  const acc3 = acceptQuoteOnOffer(relicOffer, { ...q2, stock_rev: 2 }, 150, w2);
  cases.push({
    caseId: 'last_item_two_buyer_race',
    input: { offer_id: 'offer_relic_whetstone', initial_stock: 1, tick: 100, accept_tick: 150 },
    expected: {
      firstBuyerOk: acc1.ok,
      firstBuyerCashConserved: isCashConserved(acc1.settlement),
      firstBuyerFinalWallet: w1.buyer,
      sellerFinalWallet: w1.seller,
      taxVaultMinor: w1.tax,
      freightVaultMinor: w1.freight,
      secondBuyerError: acc2.error,
      secondBuyerWalletUnchanged: w2.buyer === 1_000,
      forgedRevisionZeroStockError: acc3.error,
    },
  });

  // 2. Expired quote rejection
  const saltOffer = createMarketOffer({
    offer_id: 'offer_salt',
    item_id: 'quench_salt',
    seller_id: 'merchant_mara',
    base_price_minor: 100,
    min_price_minor: 50,
    max_price_minor: 250,
    stock: 10,
    quote_ttl_ticks: 300,
    tax_bps: 500,
    freight_minor_per_unit: 10,
    buyback_spread_bps: 800,
  });
  const qExp = quoteQty(saltOffer, 'buyer_late', 1, 1_000);
  const wExp = { buyer: 5_000, seller: 1_000, tax: 0, freight: 0 };
  const resExp = acceptQuoteOnOffer(saltOffer, qExp, 1_301, wExp);
  cases.push({
    caseId: 'expired_quote_rejection',
    input: { issued_tick: 1_000, expiry_tick: qExp.expiry_tick, accept_tick: 1_301 },
    expected: {
      error: resExp.error,
      stockUnchanged: saltOffer.stock === 10,
      stockRevUnchanged: saltOffer.stock_rev === 1,
      buyerWalletUnchanged: wExp.buyer === 5_000,
    },
  });

  // 3. Previous-cycle pricing invariant (current-cycle orders never move own quote)
  const ingotOffer = createMarketOffer({
    offer_id: 'offer_ingot',
    item_id: 'iron_ingot',
    seller_id: 'forge_guild',
    base_price_minor: 100,
    min_price_minor: 60,
    max_price_minor: 220,
    stock: 20,
    quote_ttl_ticks: 500,
    tax_bps: 500,
    freight_minor_per_unit: 10,
    buyback_spread_bps: 1_000,
  });
  const priceBeforeOrder = quoteQty(ingotOffer, 'buyer_a', 1, 10).price_minor;
  const wIngot = { buyer: 50_000, seller: 10_000, tax: 0, freight: 0 };
  const qWhale = quoteQty(ingotOffer, 'buyer_whale', 18, 20);
  acceptQuoteOnOffer(ingotOffer, qWhale, 20, wIngot);
  ingotOffer.current_cycle_demand_units += 30;
  const priceSameCycle = quoteQty(ingotOffer, 'buyer_b', 1, 25).price_minor;
  const priceNextCycle = closeTradingCycle(ingotOffer, 10);
  cases.push({
    caseId: 'previous_cycle_pricing_invariant',
    input: { offer_id: 'offer_ingot', whale_qty: 18, extra_demand: 30 },
    expected: {
      priceBeforeOrder,
      whaleQuotePrice: qWhale.price_minor,
      priceSameCycleAfterWhale: priceSameCycle,
      sameCycleUnchanged: priceSameCycle === priceBeforeOrder,
      priceNextCycleAfterClose: priceNextCycle,
      nextCycleRose: priceNextCycle > priceBeforeOrder,
    },
  });

  // 4. Zero wash-trade arbitrage & bucketed cash conservation
  const flourOffer = createMarketOffer({
    offer_id: 'offer_flour',
    item_id: 'milled_flour',
    seller_id: 'mill_guild',
    base_price_minor: 120,
    min_price_minor: 60,
    max_price_minor: 260,
    stock: 50,
    quote_ttl_ticks: 500,
    tax_bps: 500,
    freight_minor_per_unit: 5,
    buyback_spread_bps: 800,
  });
  const roundTripProfit = roundTripNetProfitMinor(flourOffer, 5, 100);
  const wWash = { buyer: 10_000, seller: 10_000, tax: 0, freight: 0 };
  const initialWashCash = wWash.buyer + wWash.seller + wWash.tax + wWash.freight;
  const buyFlourQ = quoteQty(flourOffer, 'trader_wash', 5, 100);
  acceptQuoteOnOffer(flourOffer, buyFlourQ, 100, wWash);
  const resellGross = resellUnitPrice(flourOffer) * 5;
  const resellTax = computeBpsMinor(resellGross, flourOffer.tax_bps);
  const resellNet = resellGross - resellTax;
  wWash.seller -= resellGross;
  wWash.buyer += resellNet;
  wWash.tax += resellTax;
  const finalWashCash = wWash.buyer + wWash.seller + wWash.tax + wWash.freight;
  cases.push({
    caseId: 'zero_wash_trade_arbitrage',
    input: { offer_id: 'offer_flour', qty: 5, buyback_spread_bps: 800, tax_bps: 500 },
    expected: {
      roundTripNetProfitMinor: roundTripProfit,
      nonPositiveProfit: roundTripProfit <= 0,
      traderActualDeltaMinor: wWash.buyer - 10_000,
      cashConserved: finalWashCash === initialWashCash,
      taxCollectedMinor: wWash.tax,
      freightCollectedMinor: wWash.freight,
    },
  });

  // 5. Sluice halt -> grain shortage -> next-cycle price rise + caravan reroute
  const netSluice = createLogisticsNetwork();
  const day1 = simulateFineDays(netSluice, 1);
  setSluiceOpen(netSluice, false);
  const day2 = simulateFineDays(netSluice, 1);
  cases.push({
    caseId: 'sluice_halt_shortage_price_rise_and_reroute',
    input: { primary_route: 'route_river_mill', alternate_route: 'route_wind_mill' },
    expected: {
      day1RouteId: day1.active_mill_route_id,
      day1BakedUnits: day1.bread_baked_units,
      day1NextCyclePrice: day1.final_bread_price_minor,
      day2RouteIdAfterSluiceHalt: day2.active_mill_route_id,
      day2BakedUnits: day2.bread_baked_units,
      day2NextCyclePrice: day2.final_bread_price_minor,
      priceRoseAfterShortage: day2.final_bread_price_minor > day1.final_bread_price_minor,
      cashConserved: day2.cash_conserved,
    },
  });

  // 6. 7-day fine-step vs dormant-summary exact conservation parity
  const netFine = createLogisticsNetwork();
  const netDormant = createLogisticsNetwork();
  const fine7 = simulateFineDays(netFine, 7);
  const dormant7 = simulateDormantSummary(netDormant, 7);

  const netFineHalt = createLogisticsNetwork();
  const netDormantHalt = createLogisticsNetwork();
  setSluiceOpen(netFineHalt, false);
  setSluiceOpen(netDormantHalt, false);
  const fineHalt7 = simulateFineDays(netFineHalt, 7);
  const dormantHalt7 = simulateDormantSummary(netDormantHalt, 7);

  cases.push({
    caseId: 'seven_day_fine_vs_dormant_consistency',
    input: { days: 7, ticks_per_day: 24_000, fine_steps_per_day: 24 },
    expected: {
      normalExactParity: JSON.stringify(fine7) === JSON.stringify(dormant7),
      normalSummary: fine7,
      haltExactParity: JSON.stringify(fineHalt7) === JSON.stringify(dormantHalt7),
      haltFinalBreadPrice: fineHalt7.final_bread_price_minor,
      haltTotalSpoilageG: fineHalt7.total_spoilage_g,
      haltCashConserved: fineHalt7.cash_conserved,
      haltPriceHigherThanNormal:
        fineHalt7.final_bread_price_minor > fine7.final_bread_price_minor,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'market_logistics_303b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify303bFixture(fixtureObj) {
  const fresh = record303bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'market_logistics_303b');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_303B === '1') {
  const payload = `${JSON.stringify(record303bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('303B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-303b-'));
  try {
    const rec1 = `${JSON.stringify(record303bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record303bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/303b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 303b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify303bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('303B market quote, wash-trade, sluice-halt reroute, and 7-day conservation invariants', () => {
  const fixture = record303bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const race = byId.get('last_item_two_buyer_race');
  assert.equal(race.firstBuyerOk, true);
  assert.equal(race.firstBuyerCashConserved, true);
  assert.equal(race.secondBuyerError, 'StockRevisionMismatch');
  assert.equal(race.secondBuyerWalletUnchanged, true);
  assert.equal(race.forgedRevisionZeroStockError, 'InsufficientStock');

  const exp = byId.get('expired_quote_rejection');
  assert.equal(exp.error, 'QuoteExpired');
  assert.equal(exp.stockUnchanged, true);
  assert.equal(exp.stockRevUnchanged, true);
  assert.equal(exp.buyerWalletUnchanged, true);

  const prev = byId.get('previous_cycle_pricing_invariant');
  assert.equal(prev.sameCycleUnchanged, true);
  assert.equal(prev.nextCycleRose, true);

  const wash = byId.get('zero_wash_trade_arbitrage');
  assert.equal(wash.nonPositiveProfit, true);
  assert.equal(wash.traderActualDeltaMinor, wash.roundTripNetProfitMinor);
  assert.equal(wash.cashConserved, true);

  const sluice = byId.get('sluice_halt_shortage_price_rise_and_reroute');
  assert.equal(sluice.day1RouteId, 'route_river_mill');
  assert.equal(sluice.day2RouteIdAfterSluiceHalt, 'route_wind_mill');
  assert.equal(sluice.priceRoseAfterShortage, true);
  assert.equal(sluice.cashConserved, true);

  const seven = byId.get('seven_day_fine_vs_dormant_consistency');
  assert.equal(seven.normalExactParity, true);
  assert.equal(seven.normalSummary.cash_conserved, true);
  assert.equal(seven.haltExactParity, true);
  assert.equal(seven.haltCashConserved, true);
  assert.equal(seven.haltPriceHigherThanNormal, true);
});

test('303B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record303bFixture();
  const target = tampered.cases.find((c) => c.caseId === 'zero_wash_trade_arbitrage');
  assert.ok(target, 'expected zero_wash_trade_arbitrage case');
  target.expected.roundTripNetProfitMinor = 1;
  assert.throws(() => verify303bFixture(tampered));
});
