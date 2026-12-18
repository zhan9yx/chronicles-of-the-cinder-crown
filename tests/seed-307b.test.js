import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '307b.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';

const MAX_STORM_SEVERITY_PM = 1000;
const STORM_WIND_THRESHOLD_TENTHS = 120;
const STORM_RAIN_THRESHOLD_TENTHS = 100;
const STORM_SNOW_THRESHOLD_TENTHS = 50;
const STANDARD_GRAVITY_M_S2 = 9.81;
const WATER_DENSITY_KG_M3 = 1000.0;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

// --- Mirrors rust/seed_core/src/harvest.rs ---

function isStormy(weather) {
  return (
    weather.wind_speed_mps_tenths >= STORM_WIND_THRESHOLD_TENTHS ||
    weather.rain_flux_mm_h_tenths >= STORM_RAIN_THRESHOLD_TENTHS ||
    weather.snow_flux_mm_h_tenths >= STORM_SNOW_THRESHOLD_TENTHS
  );
}

function stormSeverityPm(weather) {
  if (!isStormy(weather)) return 0;
  const windEx = Math.max(0, weather.wind_speed_mps_tenths - STORM_WIND_THRESHOLD_TENTHS);
  const rainEx = Math.max(0, weather.rain_flux_mm_h_tenths - STORM_RAIN_THRESHOLD_TENTHS);
  const snowEx = Math.max(0, weather.snow_flux_mm_h_tenths - STORM_SNOW_THRESHOLD_TENTHS);
  return Math.min(MAX_STORM_SEVERITY_PM, 250 + windEx * 5 + rainEx * 4 + snowEx * 8);
}

function weatherDelayTicks(weather, baseDelay) {
  const sev = stormSeverityPm(weather);
  if (sev === 0 || baseDelay === 0) return 0;
  return Math.max(1, Math.floor((baseDelay * sev) / 500));
}

function createTrackedLot(spec) {
  const minT = Math.min(spec.min_safe_temp_c_tenths, spec.max_safe_temp_c_tenths);
  const maxT = Math.max(spec.min_safe_temp_c_tenths, spec.max_safe_temp_c_tenths);
  return {
    lot_id: spec.lot_id,
    item_id: spec.item_id,
    qty: spec.qty,
    unit_weight_g: spec.unit_weight_g,
    owner_id: spec.owner_id,
    shelf_life_ticks: spec.shelf_life_ticks,
    created_tick: spec.created_tick,
    expires_tick: spec.created_tick + spec.shelf_life_ticks,
    temperature_c_tenths: spec.temperature_c_tenths,
    min_safe_temp_c_tenths: minT,
    max_safe_temp_c_tenths: maxT,
    source_id: spec.source_id,
    custodian_id: spec.custodian_id,
    rev: 1,
  };
}

function validateLotUsable(lot, nowTick) {
  if (!lot.owner_id?.trim() || !lot.custodian_id?.trim() || !lot.source_id?.trim()) {
    return { ok: false, reason: 'MissingOwnershipOrCustodian' };
  }
  if (lot.qty === 0) return { ok: false, reason: 'ZeroQuantity' };
  if (nowTick >= lot.expires_tick) return { ok: false, reason: 'ExpiredShelfLife' };
  if (lot.temperature_c_tenths < lot.min_safe_temp_c_tenths) {
    return { ok: false, reason: 'TemperatureTooLow' };
  }
  if (lot.temperature_c_tenths > lot.max_safe_temp_c_tenths) {
    return { ok: false, reason: 'TemperatureTooHigh' };
  }
  return { ok: true };
}

function applyWeatherExposure(lot, weather, elapsedTicks) {
  if (elapsedTicks === 0) return;
  const stepWeight = Math.min(10, Math.max(1, Math.floor(elapsedTicks / 200)));
  const diff = weather.temperature_c_tenths - lot.temperature_c_tenths;
  const delta = Math.trunc((diff * stepWeight) / 10);
  lot.temperature_c_tenths += delta;
  const stormPm = stormSeverityPm(weather);
  if (stormPm > 0) {
    const extraWear = Math.floor((elapsedTicks * stormPm) / 2000);
    lot.expires_tick = Math.max(0, lot.expires_tick - extraWear);
  }
  lot.rev += 1;
}

function executeHarvest(ledger, orderId, node, workerId, workerAlive, reqQty, weather, scheduledTick, offline) {
  if (!workerAlive) return { ok: false, error: 'WorkerDeceased' };
  const qty = Math.max(1, reqQty);
  if (node.stock_remaining < qty) return { ok: false, error: 'InsufficientNodeStock' };
  const delay = weatherDelayTicks(weather, node.bad_weather_delay_ticks);
  const completedTick = scheduledTick + delay;
  node.stock_remaining -= qty;
  ledger.nextSeq += 1;
  const lot = createTrackedLot({
    lot_id: `lot:${node.node_id}:${orderId}:${ledger.nextSeq}`,
    item_id: node.item_id,
    qty,
    unit_weight_g: node.unit_weight_g,
    owner_id: node.owner_id,
    shelf_life_ticks: node.shelf_life_ticks,
    created_tick: completedTick,
    temperature_c_tenths: node.base_temp_c_tenths,
    min_safe_temp_c_tenths: node.min_safe_temp_c_tenths,
    max_safe_temp_c_tenths: node.max_safe_temp_c_tenths,
    source_id: node.node_id,
    custodian_id: workerId,
  });
  if (delay > 0) applyWeatherExposure(lot, weather, delay);
  const receipt = {
    receipt_id: `hrcpt:${orderId}:${ledger.nextSeq}`,
    order_id: orderId,
    node_id: node.node_id,
    kind: node.kind,
    worker_id: workerId,
    lot,
    scheduled_tick: scheduledTick,
    completed_tick: completedTick,
    weather_delay_ticks: delay,
    offline_settled: offline,
  };
  return { ok: true, receipt };
}

function settleOfflineHarvestOnce(ledger, cycleId, orderId, node, workerId, workerAlive, reqQty, weather, tick) {
  const key = `${node.node_id}:${orderId}:${cycleId}`;
  if (ledger.settledKeys.has(key)) {
    return { settled: false, was_duplicate: true, receipt: null };
  }
  const res = executeHarvest(ledger, orderId, node, workerId, workerAlive, reqQty, weather, tick, true);
  if (!res.ok) return { settled: false, was_duplicate: false, error: res.error };
  ledger.settledKeys.add(key);
  return { settled: true, was_duplicate: false, receipt: res.receipt };
}

// --- Mirrors rust/seed_core/src/world_life.rs ---

function scheduleWork(worksite, crew, lot, orderId, powerEvents, weather, nowTick, substitutedFrom = null, offline = false) {
  if (crew.assigned_worker_ids.length === 0) return { ok: false, error: 'EmptyCrew' };
  for (const wid of crew.assigned_worker_ids) {
    const member = crew.members.get(wid);
    if (!member) return { ok: false, error: 'UnknownWorker' };
    if (member.status === 'Deceased') {
      crew.reassignment_required = true;
      return { ok: false, error: 'WorkerDeceased', worker_id: wid };
    }
    if (member.status !== 'Active') return { ok: false, error: 'WorkerNotEligible' };
  }

  // Strictly sum real delivered_work_j; ignore visual_wheel_angle_deg.
  const deliveredJ = powerEvents.reduce((acc, ev) => acc + ev.delivered_work_j, 0);
  if (worksite.required_power_j > 0 && deliveredJ < worksite.required_power_j) {
    return { ok: false, error: 'InsufficientPower', required_j: worksite.required_power_j, delivered_j: deliveredJ };
  }

  if (lot.item_id !== worksite.expected_input_item_id) {
    return { ok: false, error: 'ItemMismatch' };
  }
  const usable = validateLotUsable(lot, nowTick);
  if (!usable.ok) {
    return { ok: false, error: 'LotRejected', lot_id: lot.lot_id, reason: usable.reason };
  }
  if (lot.qty < worksite.required_input_qty) {
    return { ok: false, error: 'InsufficientLotQty' };
  }

  const delay = weatherDelayTicks(weather, worksite.bad_weather_delay_ticks);
  const completedTick = nowTick + worksite.base_duration_ticks + delay;
  const leadWorker = crew.assigned_worker_ids[0];
  lot.qty -= worksite.required_input_qty;
  lot.rev += 1;
  worksite.completed_orders += 1;
  worksite.rev += 1;

  const outputLot = createTrackedLot({
    lot_id: `lot:${worksite.worksite_id}:${orderId}:${worksite.completed_orders}`,
    item_id: worksite.output_item_id,
    qty: worksite.output_qty,
    unit_weight_g: worksite.output_unit_weight_g,
    owner_id: worksite.owner_id,
    shelf_life_ticks: worksite.output_shelf_life_ticks,
    created_tick: completedTick,
    temperature_c_tenths: worksite.output_temp_c_tenths,
    min_safe_temp_c_tenths: worksite.output_min_safe_temp_c_tenths,
    max_safe_temp_c_tenths: worksite.output_max_safe_temp_c_tenths,
    source_id: `${worksite.worksite_id}<-${lot.source_id}`,
    custodian_id: leadWorker,
  });

  return {
    ok: true,
    receipt: {
      order_id: orderId,
      worksite_id: worksite.worksite_id,
      lead_worker_id: leadWorker,
      input_lot_id: lot.lot_id,
      substituted_from_lot_id: substitutedFrom,
      output_lot: outputLot,
      power_consumed_j: worksite.required_power_j,
      weather_delay_ticks: delay,
      completed_tick: completedTick,
      offline_settled: offline,
    },
  };
}

function scheduleWorkWithSubstitution(worksite, crew, primaryLot, replacementLot, orderId, powerEvents, weather, nowTick) {
  const first = scheduleWork(worksite, crew, primaryLot, orderId, powerEvents, weather, nowTick);
  if (first.ok) return { ok: true, receipt: first.receipt, swap: null };
  if (first.error === 'LotRejected') {
    const second = scheduleWork(
      worksite,
      crew,
      replacementLot,
      orderId,
      powerEvents,
      weather,
      nowTick,
      first.lot_id,
    );
    if (!second.ok) return second;
    return {
      ok: true,
      receipt: second.receipt,
      swap: {
        failed_lot_id: first.lot_id,
        failure_reason: first.reason,
        replacement_lot_id: replacementLot.lot_id,
        tick: nowTick,
      },
    };
  }
  return first;
}

// --- Mirrors rust/seed_core/src/trade_routes.rs ---

function evaluateBoxVesselBuoyancy(halfExtents, hullMassKg, cargoMassG, surfaceY = 0.0, posY = 0.0) {
  const [hx, hy, hz] = halfExtents;
  const totalVol = 8.0 * hx * hy * hz;
  const bottomY = posY - hy;
  const topY = posY + hy;
  const submergedH = Math.max(0.0, Math.min(topY, surfaceY) - bottomY);
  const submergedFrac = hy > 0 ? Math.min(1.0, Math.max(0.0, submergedH / (2.0 * hy))) : 0.0;
  const submergedVol = totalVol * submergedFrac;
  const buoyN = submergedVol * WATER_DENSITY_KG_M3 * STANDARD_GRAVITY_M_S2;
  const totalWeightN = (hullMassKg + cargoMassG / 1000.0) * STANDARD_GRAVITY_M_S2;
  const submergedPm = Math.round(submergedFrac * 1000.0);
  const seaworthy = submergedPm > 0 && submergedPm < 950 && buoyN >= totalWeightN * 0.95;
  return {
    buoyancy_n_int: Math.floor(buoyN),
    total_weight_n_int: Math.ceil(totalWeightN),
    submerged_fraction_pm: submergedPm,
    seaworthy,
  };
}

function dispatchVoyage(route, vessel, helm, lot, weather, departureTick, destCustodian) {
  if (vessel.helm_port_kind !== 'Helm') return { ok: false, error: 'InvalidHelmPort' };
  if (helm.captain_status !== 'Active') return { ok: false, error: 'CaptainUnavailable' };
  if (!helm.lease.active || departureTick >= helm.lease.expires_tick || helm.lease.port_id !== vessel.helm_port_id) {
    return { ok: false, error: 'HelmLeaseRejected' };
  }
  const usable = validateLotUsable(lot, departureTick);
  if (!usable.ok) return { ok: false, error: 'CargoLotRejected' };
  const cargoMassG = lot.qty * lot.unit_weight_g;
  if (cargoMassG > vessel.max_cargo_g) return { ok: false, error: 'CargoOverweight' };
  const buoy = evaluateBoxVesselBuoyancy(vessel.half_extents, vessel.hull_mass_kg, cargoMassG);
  if (!buoy.seaworthy) return { ok: false, error: 'InsufficientBuoyancy', buoy };

  const delay = weatherDelayTicks(weather, route.bad_weather_delay_ticks);
  const arrivalTick = departureTick + route.base_transit_ticks + delay;
  const effSpoilBps = isStormy(weather)
    ? route.base_spoilage_bps + route.storm_extra_spoilage_bps
    : route.base_spoilage_bps;
  const dispatchedQty = lot.qty;
  const spoiledQty = Math.min(dispatchedQty, Math.floor((dispatchedQty * Math.min(10000, effSpoilBps)) / 10000));
  const deliveredQty = dispatchedQty - spoiledQty;
  if (delay > 0) applyWeatherExposure(lot, weather, delay);
  lot.qty = deliveredQty;
  lot.custodian_id = destCustodian;
  lot.rev += 1;

  return {
    ok: true,
    receipt: {
      buoyancy_n_int: buoy.buoyancy_n_int,
      submerged_fraction_pm: buoy.submerged_fraction_pm,
      dispatched_qty: dispatchedQty,
      spoiled_qty: spoiledQty,
      delivered_qty: deliveredQty,
      freight_minor: route.freight_minor_per_unit * dispatchedQty,
      weather_delay_ticks: delay,
      departure_tick: departureTick,
      arrival_tick: arrivalTick,
    },
  };
}

// --- Mirrors rust/seed_core/src/estate.rs ---

function computeBpsMinor(amount, bps) {
  if (amount <= 0 || bps === 0) return 0;
  return Math.floor((amount * bps) / 10000);
}

function settleShopSale(shop, guild, economy, lot, buyerId, qty, unitPriceMinor, freightMinor, nowTick) {
  if (!shop.active) return { ok: false, error: 'ShopLeaseInactive' };
  if (shop.tenant_status === 'Deceased') return { ok: false, error: 'CustodianDeceased' };
  const usable = validateLotUsable(lot, nowTick);
  if (!usable.ok) return { ok: false, error: 'LotUnusable' };
  if (qty === 0 || lot.qty < qty) return { ok: false, error: 'InsufficientLotQty' };

  const subtotal = unitPriceMinor * qty;
  const taxMinor = computeBpsMinor(subtotal, shop.tax_bps);
  const guildFeeMinor = guild && guild.member_shop_ids.has(shop.shop_id)
    ? computeBpsMinor(subtotal, guild.guild_fee_bps)
    : 0;
  const totalPaid = subtotal + taxMinor + guildFeeMinor + freightMinor;
  const buyerBal = economy.wallets.get(buyerId) ?? 0;
  if (buyerBal < totalPaid) return { ok: false, error: 'InsufficientFunds' };

  economy.wallets.set(buyerId, buyerBal - totalPaid);
  economy.wallets.set(shop.tenant_id, (economy.wallets.get(shop.tenant_id) ?? 0) + subtotal);
  economy.tax_bucket_minor += taxMinor + guildFeeMinor;
  economy.freight_bucket_minor += freightMinor;
  if (guild && guild.member_shop_ids.has(shop.shop_id)) {
    guild.treasury_minor += guildFeeMinor;
  }
  lot.qty -= qty;
  lot.rev += 1;

  return {
    ok: true,
    receipt: {
      subtotal_minor: subtotal,
      tax_minor: taxMinor,
      guild_fee_minor: guildFeeMinor,
      freight_minor: freightMinor,
      total_buyer_paid_minor: totalPaid,
    },
  };
}

function totalSystemCash(economy) {
  let sum = economy.tax_bucket_minor + economy.freight_bucket_minor;
  for (const bal of economy.wallets.values()) sum += bal;
  return sum;
}

export function record307bFixture() {
  const cases = [];

  // Case 1: 216A actual power delivery ignores waterwheel animation angle
  const mill = {
    worksite_id: 'mill_cinder_river',
    expected_input_item_id: 'wheat_grain',
    required_input_qty: 10,
    output_item_id: 'milled_flour',
    output_qty: 8,
    output_unit_weight_g: 500,
    output_shelf_life_ticks: 24000,
    output_temp_c_tenths: 180,
    output_min_safe_temp_c_tenths: 50,
    output_max_safe_temp_c_tenths: 300,
    required_power_j: 400,
    base_duration_ticks: 120,
    bad_weather_delay_ticks: 60,
    completed_orders: 0,
    owner_id: 'guild_miller_01',
    rev: 1,
  };
  const millCrew = {
    members: new Map([['npc_miller_ada', { worker_id: 'npc_miller_ada', status: 'Active' }]]),
    assigned_worker_ids: ['npc_miller_ada'],
    reassignment_required: false,
  };
  const grainLot = createTrackedLot({
    lot_id: 'lot_wheat_01',
    item_id: 'wheat_grain',
    qty: 20,
    unit_weight_g: 500,
    owner_id: 'farm_river_01',
    shelf_life_ticks: 48000,
    created_tick: 1000,
    temperature_c_tenths: 160,
    min_safe_temp_c_tenths: 20,
    max_safe_temp_c_tenths: 320,
    source_id: 'plot_river_wheat_01',
    custodian_id: 'npc_miller_ada',
  });
  const calm = { wind_speed_mps_tenths: 20, rain_flux_mm_h_tenths: 0, snow_flux_mm_h_tenths: 0, temperature_c_tenths: 180 };
  const fakeSpinRes = scheduleWork(
    mill,
    millCrew,
    grainLot,
    'ord_mill_fake',
    [{ event_id: 'pwr_fake_01', delivered_work_j: 0, visual_wheel_angle_deg: 720 }],
    calm,
    1100,
  );
  const realPowerRes = scheduleWork(
    mill,
    millCrew,
    grainLot,
    'ord_mill_real',
    [{ event_id: 'pwr_real_01', delivered_work_j: 450, visual_wheel_angle_deg: 14 }],
    calm,
    1120,
  );

  cases.push({
    caseId: 'power_delivery_216a_ignores_waterwheel_animation_angle',
    input: { required_power_j: 400, fake_angle_deg: 720, real_work_j: 450 },
    expected: {
      fake_spin_rejected: !fakeSpinRes.ok,
      fake_spin_error: fakeSpinRes.error,
      real_power_succeeded: realPowerRes.ok,
      power_consumed_j: realPowerRes.receipt.power_consumed_j,
      output_qty: realPowerRes.receipt.output_lot.qty,
      remaining_grain_qty: grainLot.qty,
      completed_orders: mill.completed_orders,
    },
  });

  // Case 2: End-to-end farm-to-table order with tax invoice, failed material swap, weather delay, 208B buoyancy, real helm
  const storm = { wind_speed_mps_tenths: 180, rain_flux_mm_h_tenths: 140, snow_flux_mm_h_tenths: 0, temperature_c_tenths: 140 };
  const hLedger = { settledKeys: new Set(), nextSeq: 0 };
  const wheatField = {
    node_id: 'field_sunridge_01',
    kind: 'Farming',
    item_id: 'sun_wheat',
    unit_weight_g: 1000,
    stock_remaining: 100,
    shelf_life_ticks: 20000,
    base_temp_c_tenths: 160,
    min_safe_temp_c_tenths: 20,
    max_safe_temp_c_tenths: 320,
    bad_weather_delay_ticks: 200,
    owner_id: 'estate_sunridge',
  };
  const hRes = executeHarvest(hLedger, 'order_f2t_01', wheatField, 'npc_farmer_bren', true, 20, storm, 1000, false);

  const spoiledWheat = createTrackedLot({
    lot_id: 'lot_wheat_spoiled',
    item_id: 'sun_wheat',
    qty: 20,
    unit_weight_g: 1000,
    owner_id: 'estate_sunridge',
    shelf_life_ticks: 10000,
    created_tick: 1000,
    temperature_c_tenths: 450,
    min_safe_temp_c_tenths: 20,
    max_safe_temp_c_tenths: 320,
    source_id: 'field_sunridge_01',
    custodian_id: 'npc_farmer_bren',
  });
  const freshWheat = { ...hRes.receipt.lot };
  const kitchen = {
    worksite_id: 'kitchen_harbor_hearth',
    expected_input_item_id: 'sun_wheat',
    required_input_qty: 10,
    output_item_id: 'hearth_bread',
    output_qty: 10,
    output_unit_weight_g: 800,
    output_shelf_life_ticks: 18000,
    output_temp_c_tenths: 220,
    output_min_safe_temp_c_tenths: 50,
    output_max_safe_temp_c_tenths: 400,
    required_power_j: 200,
    base_duration_ticks: 150,
    bad_weather_delay_ticks: 50,
    completed_orders: 0,
    owner_id: 'estate_sunridge',
    rev: 1,
  };
  const cookCrew = {
    members: new Map([['npc_cook_mara', { worker_id: 'npc_cook_mara', status: 'Active' }]]),
    assigned_worker_ids: ['npc_cook_mara'],
    reassignment_required: false,
  };
  const cookRes = scheduleWorkWithSubstitution(
    kitchen,
    cookCrew,
    spoiledWheat,
    freshWheat,
    'order_f2t_01_cook',
    [{ event_id: 'pwr_hearth_01', delivered_work_j: 250, visual_wheel_angle_deg: 0 }],
    storm,
    hRes.receipt.completed_tick,
  );

  const vessel = {
    vessel_id: 'vessel_cinder_sloop',
    half_extents: [2.0, 1.0, 1.0],
    hull_mass_kg: 3000.0,
    max_cargo_g: 2000000,
    helm_port_id: 'port_sloop_helm',
    helm_port_kind: 'Helm',
  };
  const helm = {
    captain_id: 'npc_capt_orin',
    captain_status: 'Active',
    lease: { port_id: 'port_sloop_helm', expires_tick: cookRes.receipt.completed_tick + 5000, active: true },
  };
  const route = {
    route_id: 'route_sunridge_harbor',
    base_transit_ticks: 600,
    bad_weather_delay_ticks: 300,
    freight_minor_per_unit: 15,
    base_spoilage_bps: 0,
    storm_extra_spoilage_bps: 1000,
  };
  const badBuoy = evaluateBoxVesselBuoyancy([0.2, 0.1, 0.2], 500.0, 8000);
  const badHelmRes = dispatchVoyage(
    route,
    { ...vessel, helm_port_kind: 'Seat' },
    helm,
    { ...cookRes.receipt.output_lot },
    storm,
    cookRes.receipt.completed_tick,
    'npc_shopkeeper_talia',
  );
  const breadLot = { ...cookRes.receipt.output_lot };
  const voyRes = dispatchVoyage(
    route,
    vessel,
    helm,
    breadLot,
    storm,
    cookRes.receipt.completed_tick,
    'npc_shopkeeper_talia',
  );

  const shop = {
    shop_id: 'shop_cinder_bakery',
    tenant_id: 'npc_shopkeeper_talia',
    tenant_status: 'Active',
    tax_bps: 800,
    active: true,
  };
  const guild = {
    guild_id: 'guild_cinder_merchants',
    guild_fee_bps: 200,
    member_shop_ids: new Set(['shop_cinder_bakery']),
    treasury_minor: 0,
  };
  const economy = {
    wallets: new Map([
      ['player_diner', 5000],
      ['npc_shopkeeper_talia', 1000],
    ]),
    tax_bucket_minor: 0,
    freight_bucket_minor: 0,
  };
  const initialCash = totalSystemCash(economy);
  const saleRes = settleShopSale(
    shop,
    guild,
    economy,
    breadLot,
    'player_diner',
    9,
    100,
    voyRes.receipt.freight_minor,
    voyRes.receipt.arrival_tick,
  );

  cases.push({
    caseId: 'farm_to_table_single_order_tax_swap_weather_delay_buoyancy_and_helm',
    input: { order_id: 'order_f2t_01', storm_wind_tenths: 180, tax_bps: 800, guild_fee_bps: 200 },
    expected: {
      harvest_weather_delay: hRes.receipt.weather_delay_ticks,
      spoiled_lot_untouched_qty: spoiledWheat.qty,
      swap_failure_reason: cookRes.swap.failure_reason,
      swap_failed_lot_id: cookRes.swap.failed_lot_id,
      tiny_raft_seaworthy: badBuoy.seaworthy,
      non_helm_port_rejected: !badHelmRes.ok && badHelmRes.error === 'InvalidHelmPort',
      voyage_buoyancy_n_int: voyRes.receipt.buoyancy_n_int,
      voyage_weather_delay: voyRes.receipt.weather_delay_ticks,
      voyage_spoiled_qty: voyRes.receipt.spoiled_qty,
      voyage_delivered_qty: voyRes.receipt.delivered_qty,
      sale_subtotal_minor: saleRes.receipt.subtotal_minor,
      sale_tax_minor: saleRes.receipt.tax_minor,
      sale_guild_fee_minor: saleRes.receipt.guild_fee_minor,
      sale_freight_minor: saleRes.receipt.freight_minor,
      sale_total_paid_minor: saleRes.receipt.total_buyer_paid_minor,
      cash_conserved: totalSystemCash(economy) === initialCash,
    },
  });

  // Case 3: Offline settlement settles strictly once
  const offLedger = { settledKeys: new Set(), nextSeq: 0 };
  const fishery = {
    node_id: 'fishery_bay_01',
    kind: 'Fishing',
    item_id: 'silver_cod',
    unit_weight_g: 600,
    stock_remaining: 50,
    shelf_life_ticks: 12000,
    base_temp_c_tenths: 60,
    min_safe_temp_c_tenths: 0,
    max_safe_temp_c_tenths: 140,
    bad_weather_delay_ticks: 150,
    owner_id: 'guild_fishers',
  };
  const off1 = settleOfflineHarvestOnce(offLedger, 7, 'off_catch_01', fishery, 'npc_fisher_kai', true, 12, calm, 2000);
  const off2 = settleOfflineHarvestOnce(offLedger, 7, 'off_catch_01', fishery, 'npc_fisher_kai', true, 12, calm, 2000);

  cases.push({
    caseId: 'offline_settlement_once_only_across_harvest_work_voyage_and_estate',
    input: { cycle_id: 7, order_id: 'off_catch_01', initial_stock: 50 },
    expected: {
      pass1_settled: off1.settled,
      pass1_was_duplicate: off1.was_duplicate,
      pass2_settled: off2.settled,
      pass2_was_duplicate: off2.was_duplicate,
      final_stock_remaining: fishery.stock_remaining,
      settled_key_count: offLedger.settledKeys.size,
    },
  });

  // Case 4: Employed worker death requires explicit reassignment
  const forge = {
    worksite_id: 'forge_ember_01',
    expected_input_item_id: 'iron_ore',
    required_input_qty: 4,
    output_item_id: 'iron_blade',
    output_qty: 1,
    output_unit_weight_g: 1500,
    output_shelf_life_ticks: 500000,
    output_temp_c_tenths: 220,
    output_min_safe_temp_c_tenths: -200,
    output_max_safe_temp_c_tenths: 1000,
    required_power_j: 100,
    base_duration_ticks: 100,
    bad_weather_delay_ticks: 0,
    completed_orders: 0,
    owner_id: 'guild_smiths',
    rev: 1,
  };
  const forgeCrew = {
    members: new Map([
      ['npc_smith_old', { worker_id: 'npc_smith_old', status: 'Deceased' }],
      ['npc_smith_new', { worker_id: 'npc_smith_new', status: 'Active' }],
    ]),
    assigned_worker_ids: ['npc_smith_old'],
    reassignment_required: true,
  };
  const oreLot = createTrackedLot({
    lot_id: 'lot_ore_99',
    item_id: 'iron_ore',
    qty: 10,
    unit_weight_g: 1000,
    owner_id: 'guild_smiths',
    shelf_life_ticks: 500000,
    created_tick: 1000,
    temperature_c_tenths: 180,
    min_safe_temp_c_tenths: -200,
    max_safe_temp_c_tenths: 1000,
    source_id: 'mine_01',
    custodian_id: 'npc_smith_old',
  });
  const deadRes = scheduleWork(
    forge,
    forgeCrew,
    oreLot,
    'ord_dead',
    [{ event_id: 'pwr_01', delivered_work_j: 150, visual_wheel_angle_deg: 0 }],
    calm,
    1200,
  );
  forgeCrew.assigned_worker_ids = ['npc_smith_new'];
  forgeCrew.reassignment_required = false;
  const resumedRes = scheduleWork(
    forge,
    forgeCrew,
    oreLot,
    'ord_resumed',
    [{ event_id: 'pwr_01', delivered_work_j: 150, visual_wheel_angle_deg: 0 }],
    calm,
    1220,
  );

  cases.push({
    caseId: 'employed_worker_death_requires_reassignment',
    input: { worksite_id: 'forge_ember_01', deceased_worker: 'npc_smith_old', replacement_worker: 'npc_smith_new' },
    expected: {
      dead_worker_blocked: !deadRes.ok && deadRes.error === 'WorkerDeceased',
      resumed_after_reassignment: resumedRes.ok,
      resumed_lead_worker: resumedRes.receipt.lead_worker_id,
      remaining_ore_qty: oreLot.qty,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'world_life_estate_harvest_trade_routes_307b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify307bFixture(fixtureObj) {
  const fresh = record307bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'world_life_estate_harvest_trade_routes_307b');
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

if (process.env.SEED_RECORD_307B === '1') {
  const payload = `${JSON.stringify(record307bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('307B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-307b-'));
  try {
    const rec1 = `${JSON.stringify(record307bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record307bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/307b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 307b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify307bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('307B Rust static safety checks: zero unwrap/expect/unsafe/std::time/middle-dot/emoji and valid crate imports', () => {
  const srcDir = path.join(REPO_ROOT, 'rust', 'seed_core', 'src');
  const ownModules = ['world_life.rs', 'estate.rs', 'harvest.rs', 'trade_routes.rs'];

  for (const file of ownModules) {
    const fullPath = path.join(srcDir, file);
    assert.equal(fs.existsSync(fullPath), true, `${file} must exist`);
    const content = fs.readFileSync(fullPath, 'utf8');

    // Strip doc comments and line comments before checking forbidden tokens
    const codeOnly = content
      .split('\n')
      .map((line) => line.replace(/\/\/.*$/, ''))
      .join('\n');

    assert.equal(/\.unwrap\s*\(/.test(codeOnly), false, `${file} must not contain .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(codeOnly), false, `${file} must not contain .expect()`);
    assert.equal(/\bunsafe\b/.test(codeOnly), false, `${file} must not contain unsafe`);
    assert.equal(/std::time/.test(codeOnly), false, `${file} must not reference std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${file} must not contain spaced middle dot`);

    // Verify all `use crate::<mod>::{...};` or `use crate::<mod>::<sym>;` imports resolve to pub symbols
    const useRegex = /use\s+crate::([a-z0-9_]+)::(?:\{([^}]+)\}|([A-Za-z0-9_]+))\s*;/g;
    let match;
    while ((match = useRegex.exec(content)) !== null) {
      const targetMod = match[1];
      const targetPath = path.join(srcDir, `${targetMod}.rs`);
      assert.equal(fs.existsSync(targetPath), true, `${file} imports unknown module crate::${targetMod}`);
      const targetSrc = fs.readFileSync(targetPath, 'utf8');
      const rawSymbols = match[2] ? match[2].split(',') : [match[3]];
      for (const rawSym of rawSymbols) {
        const sym = rawSym.trim().split(/\s+as\s+/)[0].trim();
        if (!sym) continue;
        const pubDecl = new RegExp(`pub\\s+(?:struct|enum|fn|type|const|trait|mod)\\s+${sym}\\b`);
        assert.equal(
          pubDecl.test(targetSrc),
          true,
          `${file} imports crate::${targetMod}::${sym} which is not declared pub in ${targetMod}.rs`,
        );
      }
    }
  }

  // Verify wp_307b.rs exists and checks INSTALLED_TICKETS "307B"
  const wpPath = path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_307b.rs');
  assert.equal(fs.existsSync(wpPath), true, 'wp_307b.rs must exist');
  const wpContent = fs.readFileSync(wpPath, 'utf8');
  assert.equal(wpContent.includes('INSTALLED_TICKETS.contains(&"307B")'), true);
  assert.equal(wpContent.includes(' \u00b7 '), false);
});

test('307B invariants: 216A power, farm-to-table chain, offline once-only, deceased reassignment', () => {
  const fixture = record307bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const pwr = byId.get('power_delivery_216a_ignores_waterwheel_animation_angle');
  assert.equal(pwr.fake_spin_rejected, true);
  assert.equal(pwr.fake_spin_error, 'InsufficientPower');
  assert.equal(pwr.real_power_succeeded, true);
  assert.equal(pwr.power_consumed_j, 400);
  assert.equal(pwr.output_qty, 8);
  assert.equal(pwr.remaining_grain_qty, 10);

  const f2t = byId.get('farm_to_table_single_order_tax_swap_weather_delay_buoyancy_and_helm');
  assert.equal(f2t.harvest_weather_delay > 0, true);
  assert.equal(f2t.spoiled_lot_untouched_qty, 20);
  assert.equal(f2t.swap_failure_reason, 'TemperatureTooHigh');
  assert.equal(f2t.tiny_raft_seaworthy, false);
  assert.equal(f2t.non_helm_port_rejected, true);
  assert.equal(f2t.voyage_buoyancy_n_int > 50000, true);
  assert.equal(f2t.voyage_weather_delay > 0, true);
  assert.equal(f2t.voyage_spoiled_qty, 1);
  assert.equal(f2t.voyage_delivered_qty, 9);
  assert.equal(f2t.sale_subtotal_minor, 900);
  assert.equal(f2t.sale_tax_minor, 72);
  assert.equal(f2t.sale_guild_fee_minor, 18);
  assert.equal(f2t.sale_freight_minor, 150);
  assert.equal(f2t.sale_total_paid_minor, 1140);
  assert.equal(f2t.cash_conserved, true);

  const off = byId.get('offline_settlement_once_only_across_harvest_work_voyage_and_estate');
  assert.equal(off.pass1_settled, true);
  assert.equal(off.pass1_was_duplicate, false);
  assert.equal(off.pass2_settled, false);
  assert.equal(off.pass2_was_duplicate, true);
  assert.equal(off.final_stock_remaining, 38);

  const dead = byId.get('employed_worker_death_requires_reassignment');
  assert.equal(dead.dead_worker_blocked, true);
  assert.equal(dead.resumed_after_reassignment, true);
  assert.equal(dead.resumed_lead_worker, 'npc_smith_new');
  assert.equal(dead.remaining_ore_qty, 6);
});

test('307B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record307bFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'farm_to_table_single_order_tax_swap_weather_delay_buoyancy_and_helm',
  );
  assert.ok(target, 'expected farm_to_table case');
  target.expected.sale_tax_minor = 0;
  assert.throws(() => verify307bFixture(tampered));
});
