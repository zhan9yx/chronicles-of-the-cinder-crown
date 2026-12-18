import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '306b.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const MAX_PERMILLE = 1000;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

// --- Mirrors rust/seed_core/src/factions.rs ---

function defaultHysteresisConfig() {
  return {
    war_enter_tension_pm: 700,
    war_exit_tension_pm: 400,
    civil_war_enter_split_pm: 750,
    civil_war_exit_split_pm: 450,
    truce_enter_exhaustion_pm: 800,
    truce_exit_exhaustion_pm: 350,
    truce_disruption_decay_pm: 150,
    peace_disruption_decay_pm: 250,
    peace_supply_bonus: 40,
  };
}

function validateHysteresisConfig(cfg) {
  if (cfg.war_enter_tension_pm <= cfg.war_exit_tension_pm) {
    return { ok: false, error: 'InvalidHysteresisBand:war_tension' };
  }
  if (cfg.civil_war_enter_split_pm <= cfg.civil_war_exit_split_pm) {
    return { ok: false, error: 'InvalidHysteresisBand:civil_war_morale_split' };
  }
  if (cfg.truce_enter_exhaustion_pm <= cfg.truce_exit_exhaustion_pm) {
    return { ok: false, error: 'InvalidHysteresisBand:truce_exhaustion' };
  }
  return { ok: true };
}

function createPolity(polityId, supplyStock, supplyCapacity, baseSupplyRecovery) {
  return {
    polity_id: polityId,
    stance: 'Peace',
    tension_pm: 100,
    trade_disruption_pm: 0,
    requisition_pressure_pm: 0,
    morale_pm: 800,
    morale_split_pm: 100,
    war_exhaustion_pm: 0,
    supply_stock: supplyStock,
    supply_capacity: Math.max(supplyCapacity, supplyStock),
    base_supply_recovery: baseSupplyRecovery,
    owned_tiles: new Set(),
    rev: 0,
  };
}

function applyTradeDisruption(polity, deltaPm) {
  polity.trade_disruption_pm = Math.min(MAX_PERMILLE, polity.trade_disruption_pm + deltaPm);
  polity.requisition_pressure_pm = Math.min(
    MAX_PERMILLE,
    polity.requisition_pressure_pm + Math.floor(deltaPm / 2),
  );
  polity.morale_split_pm = Math.min(
    MAX_PERMILLE,
    polity.morale_split_pm + Math.floor(deltaPm / 4),
  );
  polity.rev += 1;
}

function applyRequisition(polity, pressureDeltaPm, supplyExtracted) {
  polity.requisition_pressure_pm = Math.min(
    MAX_PERMILLE,
    polity.requisition_pressure_pm + pressureDeltaPm,
  );
  polity.morale_pm = Math.max(0, polity.morale_pm - Math.floor(pressureDeltaPm / 2));
  polity.morale_split_pm = Math.min(
    MAX_PERMILLE,
    polity.morale_split_pm + Math.floor((pressureDeltaPm * 3) / 4),
  );
  polity.supply_stock = Math.min(polity.supply_capacity, polity.supply_stock + supplyExtracted);
  polity.rev += 1;
}

function advancePolityCycle(polity, cfg, tick) {
  const fromStance = polity.stance;
  let nextStance = fromStance;
  if (fromStance === 'CivilWar') {
    nextStance = polity.morale_split_pm <= cfg.civil_war_exit_split_pm ? 'Truce' : 'CivilWar';
  } else if (fromStance === 'War') {
    if (polity.morale_split_pm >= cfg.civil_war_enter_split_pm) nextStance = 'CivilWar';
    else if (
      polity.war_exhaustion_pm >= cfg.truce_enter_exhaustion_pm ||
      polity.tension_pm <= cfg.war_exit_tension_pm
    ) {
      nextStance = 'Truce';
    }
  } else if (fromStance === 'Truce') {
    if (polity.morale_split_pm >= cfg.civil_war_enter_split_pm) nextStance = 'CivilWar';
    else if (
      polity.tension_pm >= cfg.war_enter_tension_pm &&
      polity.war_exhaustion_pm <= cfg.truce_exit_exhaustion_pm
    ) {
      nextStance = 'War';
    } else if (
      polity.tension_pm <= cfg.war_exit_tension_pm &&
      polity.war_exhaustion_pm <= cfg.truce_exit_exhaustion_pm
    ) {
      nextStance = 'Peace';
    }
  } else if (fromStance === 'Hostile') {
    if (polity.morale_split_pm >= cfg.civil_war_enter_split_pm) nextStance = 'CivilWar';
    else if (polity.tension_pm >= cfg.war_enter_tension_pm) nextStance = 'War';
    else if (polity.tension_pm <= cfg.war_exit_tension_pm) nextStance = 'Peace';
  } else if (fromStance === 'Peace') {
    if (polity.morale_split_pm >= cfg.civil_war_enter_split_pm) nextStance = 'CivilWar';
    else if (polity.tension_pm >= cfg.war_enter_tension_pm) nextStance = 'War';
    else if (polity.tension_pm > cfg.war_exit_tension_pm) nextStance = 'Hostile';
  }

  polity.stance = nextStance;
  const prevSupply = polity.supply_stock;
  if (polity.stance === 'Peace') {
    polity.trade_disruption_pm = Math.max(0, polity.trade_disruption_pm - cfg.peace_disruption_decay_pm);
    polity.requisition_pressure_pm = Math.max(0, polity.requisition_pressure_pm - 150);
    polity.war_exhaustion_pm = Math.max(0, polity.war_exhaustion_pm - 120);
    const intact = MAX_PERMILLE - polity.trade_disruption_pm;
    const recovery = Math.floor((polity.base_supply_recovery * intact) / 1000) + cfg.peace_supply_bonus;
    polity.supply_stock = Math.min(polity.supply_capacity, polity.supply_stock + recovery);
  } else if (polity.stance === 'Truce') {
    polity.trade_disruption_pm = Math.max(0, polity.trade_disruption_pm - cfg.truce_disruption_decay_pm);
    polity.requisition_pressure_pm = Math.max(0, polity.requisition_pressure_pm - 80);
    polity.war_exhaustion_pm = Math.max(0, polity.war_exhaustion_pm - 80);
    const intact = MAX_PERMILLE - polity.trade_disruption_pm;
    const recovery = Math.floor((polity.base_supply_recovery * intact) / 1000);
    polity.supply_stock = Math.min(polity.supply_capacity, polity.supply_stock + recovery);
  } else if (polity.stance === 'Hostile') {
    const intact = MAX_PERMILLE - polity.trade_disruption_pm;
    const recovery = Math.floor((polity.base_supply_recovery * intact) / 1000);
    polity.supply_stock = Math.min(polity.supply_capacity, polity.supply_stock + recovery);
  } else {
    const intact = MAX_PERMILLE - polity.trade_disruption_pm;
    const recovery = Math.floor((Math.floor(polity.base_supply_recovery / 2) * intact) / 1000);
    polity.supply_stock = Math.min(polity.supply_capacity, polity.supply_stock + recovery);
  }

  polity.rev += 1;
  return {
    polity_id: polity.polity_id,
    tick,
    from_stance: fromStance,
    to_stance: polity.stance,
    supply_recovered: polity.supply_stock - prevSupply,
    supply_stock: polity.supply_stock,
    trade_disruption_pm: polity.trade_disruption_pm,
    morale_split_pm: polity.morale_split_pm,
    war_exhaustion_pm: polity.war_exhaustion_pm,
  };
}

// --- Mirrors rust/seed_core/src/warfront.rs ---

function poolTotal(p) {
  return p.garrison + p.caravan + p.refugee + p.casualty;
}

function cmpClaimDeterministic(a, b) {
  if (a.tile_id !== b.tile_id) return a.tile_id < b.tile_id ? -1 : 1;
  if (a.priority !== b.priority) return b.priority - a.priority;
  if (a.issued_tick !== b.issued_tick) return a.issued_tick - b.issued_tick;
  if (a.claimant_polity_id !== b.claimant_polity_id) {
    return a.claimant_polity_id < b.claimant_polity_id ? -1 : 1;
  }
  if (a.claim_id !== b.claim_id) return a.claim_id < b.claim_id ? -1 : 1;
  return 0;
}

function resolveBorderClaims(claims) {
  const sorted = [...claims].sort(cmpClaimDeterministic);
  const winners = new Map();
  for (const c of sorted) {
    if (!winners.has(c.tile_id)) winners.set(c.tile_id, c);
  }
  return winners;
}

function planFront(polity, region, supply, claims) {
  const orders = [];
  const pools = { ...region.pools };
  const settledSupply = supply.available_supply + supply.caravan_in_transit;

  if (supply.caravan_in_transit > 0) {
    orders.push({
      order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:caravan`,
      kind: 'SettleCaravanSupply',
      tile_id: region.fallback_tile_id,
      committed_units: pools.caravan,
      supply_allocated: supply.caravan_in_transit,
    });
  }

  if (polity.stance === 'Peace' || polity.stance === 'Truce') {
    const reintegrate = Math.floor(pools.refugee / 2);
    pools.refugee -= reintegrate;
    pools.caravan += reintegrate;
    orders.push({
      order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:peace_recovery`,
      kind: 'PeaceSupplyRecovery',
      tile_id: region.fallback_tile_id,
      committed_units: reintegrate,
      supply_allocated: settledSupply,
    });
    return {
      settled_supply: settledSupply,
      starvation_retreat_triggered: false,
      orders,
      projected_pools: pools,
    };
  }

  const requiredUpkeep = pools.garrison * supply.consumption_per_garrison;
  const starving =
    settledSupply < supply.critical_retreat_threshold || (pools.garrison > 0 && settledSupply === 0);

  if (starving) {
    const withdraw = pools.garrison === 0 ? 0 : Math.max(1, Math.floor(pools.garrison / 2));
    pools.garrison -= withdraw;
    pools.refugee += withdraw;
    orders.push({
      order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:starvation_retreat`,
      kind: 'StarvationRetreat',
      tile_id: region.fallback_tile_id,
      committed_units: withdraw,
      supply_allocated: settledSupply,
    });
    return {
      settled_supply: settledSupply,
      starvation_retreat_triggered: true,
      orders,
      projected_pools: pools,
    };
  }

  if (settledSupply < supply.advance_min_supply || settledSupply < requiredUpkeep) {
    orders.push({
      order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:hold`,
      kind: 'HoldLine',
      tile_id: region.fallback_tile_id,
      committed_units: pools.garrison,
      supply_allocated: Math.min(settledSupply, requiredUpkeep),
    });
    return {
      settled_supply: settledSupply,
      starvation_retreat_triggered: false,
      orders,
      projected_pools: pools,
    };
  }

  const winners = resolveBorderClaims(claims);
  const eligible = [...new Set(region.contested_tiles)]
    .filter((tileId) => {
      const w = winners.get(tileId);
      return w && w.claimant_polity_id === polity.polity_id && w.region_id === region.region_id;
    })
    .sort();

  if (eligible.length === 0 || pools.garrison === 0) {
    orders.push({
      order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:hold_idle`,
      kind: 'HoldLine',
      tile_id: region.fallback_tile_id,
      committed_units: pools.garrison,
      supply_allocated: Math.min(settledSupply, requiredUpkeep),
    });
  } else {
    const unitsPerTile = Math.max(1, Math.floor(pools.garrison / eligible.length));
    const supplyPerTile = Math.floor(settledSupply / eligible.length);
    let remaining = pools.garrison;
    for (const tileId of eligible) {
      if (remaining === 0) break;
      const committed = Math.min(unitsPerTile, remaining);
      remaining -= committed;
      orders.push({
        order_id: `ord:${polity.polity_id}:${region.region_id}:${region.cycle_id}:march:${tileId}`,
        kind: 'MarchCapture',
        tile_id: tileId,
        committed_units: committed,
        supply_allocated: supplyPerTile,
      });
    }
  }

  return {
    settled_supply: settledSupply,
    starvation_retreat_triggered: false,
    orders,
    projected_pools: pools,
  };
}

function createWarfrontLedger() {
  return { settled: new Map() };
}

function settleMarch(ledger, tx, pools) {
  const key = `${tx.cycle_id}:${tx.tile_id}`;
  if (ledger.settled.has(key)) {
    return {
      settled: false,
      was_duplicate: true,
      applied_casualties: 0,
      applied_refugees: 0,
    };
  }
  const needed = tx.casualties + tx.displaced_refugees;
  if (pools.garrison < needed) {
    throw new Error('InsufficientPool');
  }
  pools.garrison -= needed;
  pools.casualty += tx.casualties;
  pools.refugee += tx.displaced_refugees;
  const res = {
    settled: true,
    was_duplicate: false,
    applied_casualties: tx.casualties,
    applied_refugees: tx.displaced_refugees,
  };
  ledger.settled.set(key, res);
  return res;
}

// --- Mirrors rust/seed_core/src/campaign.rs ---

function createCampaignState() {
  return {
    regions: new Map(),
    settledCaptures: new Set(),
    publicTileOwners: new Map(),
    registeredPolities: new Set(),
    seenContribReceipts: new Set(),
    privateCredits: new Map(),
    deltaOps: [],
  };
}

function resolveCrossRegionCaptures(state, campaignId, cycleId, captureClaims) {
  const rawClaims = captureClaims
    .filter((c) => c.campaign_id === campaignId && c.cycle_id === cycleId)
    .map((c) => c.claim);
  const winners = resolveBorderClaims(rawClaims);
  const byClaimId = new Map(captureClaims.map((c) => [c.claim.claim_id, c]));

  const newlyAnnexed = [];
  let duplicateSkipped = 0;
  let privateCreditsRecorded = 0;

  for (const [tileId, winning] of [...winners.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    const key = `${campaignId}:${cycleId}:${tileId}`;
    if (state.settledCaptures.has(key)) {
      duplicateSkipped += 1;
      continue;
    }
    const region = state.regions.get(winning.region_id);
    const prevOwner = state.publicTileOwners.get(tileId) ?? null;
    state.publicTileOwners.set(tileId, winning.claimant_polity_id);
    state.settledCaptures.add(key);

    const opId = `warfront:annex:${campaignId}:${cycleId}:${winning.region_id}:${tileId}`;
    state.deltaOps.push({
      op_id: opId,
      region_id: winning.region_id,
      tile_id: tileId,
      previous_polity_id: prevOwner,
      new_polity_id: winning.claimant_polity_id,
      was_dormant_region: region.activity === 'Dormant',
    });

    const orig = byClaimId.get(winning.claim_id);
    if (orig && orig.contributor_id && orig.contribution_credit > 0) {
      const receiptId = `contrib:${campaignId}:${cycleId}:${tileId}:${orig.contributor_id}`;
      if (!state.seenContribReceipts.has(receiptId)) {
        state.seenContribReceipts.add(receiptId);
        const cur = state.privateCredits.get(orig.contributor_id) ?? 0;
        state.privateCredits.set(orig.contributor_id, cur + orig.contribution_credit);
        privateCreditsRecorded += orig.contribution_credit;
      }
    }

    newlyAnnexed.push({
      tile_id: tileId,
      region_id: winning.region_id,
      new_polity_id: winning.claimant_polity_id,
      was_dormant_region: region.activity === 'Dormant',
    });
  }

  return {
    newly_annexed_count: newlyAnnexed.length,
    duplicate_captures_skipped: duplicateSkipped,
    private_credits_recorded: privateCreditsRecorded,
  };
}

export function record306bFixture() {
  const cases = [];

  // 1. Diplomacy, trade disruption, requisition, morale split, civil war & truce hysteresis + peace supply recovery
  const cfg = defaultHysteresisConfig();
  const invalidBand = validateHysteresisConfig({
    ...cfg,
    war_enter_tension_pm: 500,
    war_exit_tension_pm: 500,
  });
  const iron = createPolity('polity_iron_crown', 200, 1000, 100);
  iron.tension_pm = 720;
  const s1 = advancePolityCycle(iron, cfg, 10);
  iron.tension_pm = 550;
  const s2 = advancePolityCycle(iron, cfg, 20);
  iron.war_exhaustion_pm = 820;
  const s3 = advancePolityCycle(iron, cfg, 30);
  iron.tension_pm = 720;
  const s4 = advancePolityCycle(iron, cfg, 40);
  applyTradeDisruption(iron, 600);
  applyRequisition(iron, 700, 50);
  const s5 = advancePolityCycle(iron, cfg, 50);
  iron.morale_split_pm = 500;
  const s6 = advancePolityCycle(iron, cfg, 60);
  iron.morale_split_pm = 420;
  const s7 = advancePolityCycle(iron, cfg, 70);
  iron.tension_pm = 200;
  iron.war_exhaustion_pm = 200;
  const disruptionBeforePeace = iron.trade_disruption_pm;
  const s8 = advancePolityCycle(iron, cfg, 80);

  cases.push({
    caseId: 'diplomacy_civil_war_truce_hysteresis_and_peace_supply_recovery',
    input: { polity_id: 'polity_iron_crown', war_enter: 700, war_exit: 400 },
    expected: {
      invalid_band_rejected: !invalidBand.ok,
      entered_war: s1.to_stance,
      war_hysteresis_no_chatter: s2.to_stance,
      entered_truce_on_exhaustion: s3.to_stance,
      truce_hysteresis_no_chatter: s4.to_stance,
      entered_civil_war_on_split: s5.to_stance,
      civil_war_hysteresis_no_chatter: s6.to_stance,
      exited_civil_war_to_truce: s7.to_stance,
      entered_peace: s8.to_stance,
      peace_supply_recovered: s8.supply_recovered,
      peace_disruption_decayed: s8.trade_disruption_pm < disruptionBeforePeace,
    },
  });

  // 2. plan_front: starvation retreat, hold hysteresis, deterministic border claim ordering
  const ember = createPolity('polity_ember_league', 500, 1000, 100);
  ember.stance = 'War';
  const region = {
    region_id: 'region_ash_pass',
    cycle_id: 7,
    fallback_tile_id: 'tile_ash_keep',
    contested_tiles: ['tile_bridge_east', 'tile_ford_north'],
    pools: { garrison: 120, caravan: 40, refugee: 30, casualty: 10 },
  };
  const retreatPlan = planFront(
    ember,
    region,
    {
      available_supply: 20,
      caravan_in_transit: 10,
      critical_retreat_threshold: 50,
      advance_min_supply: 160,
      consumption_per_garrison: 1,
    },
    [],
  );
  const holdPlan = planFront(
    ember,
    region,
    {
      available_supply: 80,
      caravan_in_transit: 20,
      critical_retreat_threshold: 50,
      advance_min_supply: 160,
      consumption_per_garrison: 1,
    },
    [],
  );
  const claims = [
    {
      claim_id: 'clm_01',
      claimant_polity_id: 'polity_ember_league',
      region_id: 'region_ash_pass',
      tile_id: 'tile_bridge_east',
      priority: 80,
      issued_tick: 100,
    },
    {
      claim_id: 'clm_02',
      claimant_polity_id: 'polity_rival',
      region_id: 'region_ash_pass',
      tile_id: 'tile_bridge_east',
      priority: 80,
      issued_tick: 105,
    },
    {
      claim_id: 'clm_03',
      claimant_polity_id: 'polity_ember_league',
      region_id: 'region_ash_pass',
      tile_id: 'tile_ford_north',
      priority: 90,
      issued_tick: 110,
    },
  ];
  const marchSupply = {
    available_supply: 200,
    caravan_in_transit: 60,
    critical_retreat_threshold: 50,
    advance_min_supply: 160,
    consumption_per_garrison: 1,
  };
  const marchForward = planFront(ember, region, marchSupply, claims);
  const marchReversed = planFront(ember, region, marchSupply, [...claims].reverse());

  cases.push({
    caseId: 'plan_front_starvation_retreat_hold_hysteresis_and_border_order',
    input: { region_id: 'region_ash_pass', initial_total_pop: 200 },
    expected: {
      retreat_triggered: retreatPlan.starvation_retreat_triggered,
      retreat_first_order_kind: retreatPlan.orders[0].kind,
      retreat_second_order_kind: retreatPlan.orders[1].kind,
      retreat_garrison_after: retreatPlan.projected_pools.garrison,
      retreat_refugee_after: retreatPlan.projected_pools.refugee,
      retreat_total_conserved: poolTotal(retreatPlan.projected_pools),
      hold_triggered_retreat: holdPlan.starvation_retreat_triggered,
      hold_order_kind: holdPlan.orders[1].kind,
      march_order_count: marchForward.orders.filter((o) => o.kind === 'MarchCapture').length,
      march_order_independent_equal:
        JSON.stringify(marchForward) === JSON.stringify(marchReversed),
    },
  });

  // 3. Conserved pools & double-march idempotency on same tile settles strictly once
  const pools = { garrison: 90, caravan: 50, refugee: 35, casualty: 0 };
  const totalBefore = poolTotal(pools);
  const ledger = createWarfrontLedger();
  const tx1 = {
    tx_id: 'tx_march_01',
    cycle_id: 12,
    region_id: 'region_ash_pass',
    tile_id: 'tile_bridge_east',
    polity_id: 'polity_ember_league',
    committed_garrison: 40,
    casualties: 8,
    displaced_refugees: 12,
  };
  const firstMarch = settleMarch(ledger, tx1, pools);
  const secondMarch = settleMarch(ledger, { ...tx1, tx_id: 'tx_march_02_dup' }, pools);

  cases.push({
    caseId: 'conserved_pools_and_double_march_same_tile_settles_once',
    input: { cycle_id: 12, tile_id: 'tile_bridge_east', initial_total: totalBefore },
    expected: {
      first_settled: firstMarch.settled,
      first_was_duplicate: firstMarch.was_duplicate,
      second_settled: secondMarch.settled,
      second_was_duplicate: secondMarch.was_duplicate,
      second_applied_casualties: secondMarch.applied_casualties,
      second_applied_refugees: secondMarch.applied_refugees,
      final_pools: pools,
      total_conserved: poolTotal(pools),
      unique_settled_marches: ledger.settled.size,
    },
  });

  // 4. Dormant cross-region zero duplicate capture & private contribution vs public ownership split
  const camp = createCampaignState();
  camp.registeredPolities.add('polity_ember_league');
  camp.registeredPolities.add('polity_frost_march');
  camp.publicTileOwners.set('tile_ember_capital', 'polity_ember_league');
  camp.publicTileOwners.set('tile_dormant_keep', 'polity_frost_march');
  camp.regions.set('region_active_front', { region_id: 'region_active_front', activity: 'Active' });
  camp.regions.set('region_dormant_north', { region_id: 'region_dormant_north', activity: 'Dormant' });

  const captureClaims = [
    {
      campaign_id: 'camp_cinder_01',
      cycle_id: 5,
      claim: {
        claim_id: 'clm_active',
        claimant_polity_id: 'polity_ember_league',
        region_id: 'region_active_front',
        tile_id: 'tile_border_gate',
        priority: 90,
        issued_tick: 500,
      },
      contributor_id: 'player_warden',
      contribution_credit: 250,
    },
    {
      campaign_id: 'camp_cinder_01',
      cycle_id: 5,
      claim: {
        claim_id: 'clm_dormant',
        claimant_polity_id: 'polity_ember_league',
        region_id: 'region_dormant_north',
        tile_id: 'tile_dormant_keep',
        priority: 95,
        issued_tick: 505,
      },
      contributor_id: 'player_warden',
      contribution_credit: 400,
    },
  ];

  const pass1 = resolveCrossRegionCaptures(camp, 'camp_cinder_01', 5, captureClaims);
  // Wake dormant region and replay the same capture claims -> zero duplicate capture
  camp.regions.get('region_dormant_north').activity = 'Active';
  const pass2 = resolveCrossRegionCaptures(camp, 'camp_cinder_01', 5, captureClaims);

  const privateIds = new Set(camp.privateCredits.keys());
  let privatePublicLeakCount = 0;
  for (const owner of camp.publicTileOwners.values()) {
    if (privateIds.has(owner)) privatePublicLeakCount += 1;
  }

  cases.push({
    caseId: 'dormant_cross_region_zero_duplicate_capture_and_private_public_split',
    input: { campaign_id: 'camp_cinder_01', cycle_id: 5, contributor_id: 'player_warden' },
    expected: {
      pass1_newly_annexed: pass1.newly_annexed_count,
      pass1_duplicates_skipped: pass1.duplicate_captures_skipped,
      pass1_private_credits: pass1.private_credits_recorded,
      pass2_after_wake_newly_annexed: pass2.newly_annexed_count,
      pass2_after_wake_duplicates_skipped: pass2.duplicate_captures_skipped,
      pass2_after_wake_private_credits: pass2.private_credits_recorded,
      public_owner_dormant_keep: camp.publicTileOwners.get('tile_dormant_keep'),
      public_owner_border_gate: camp.publicTileOwners.get('tile_border_gate'),
      private_credit_player_warden: camp.privateCredits.get('player_warden'),
      private_public_leak_count: privatePublicLeakCount,
      delta_op_count: camp.deltaOps.length,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'factions_warfront_campaign_306b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify306bFixture(fixtureObj) {
  const fresh = record306bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'factions_warfront_campaign_306b');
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

if (process.env.SEED_RECORD_306B === '1') {
  const payload = `${JSON.stringify(record306bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('306B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-306b-'));
  try {
    const rec1 = `${JSON.stringify(record306bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record306bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/306b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 306b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify306bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('306B factions hysteresis, warfront conservation/retreat/double-march, and dormant campaign invariants', () => {
  const fixture = record306bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const dip = byId.get('diplomacy_civil_war_truce_hysteresis_and_peace_supply_recovery');
  assert.equal(dip.invalid_band_rejected, true);
  assert.equal(dip.entered_war, 'War');
  assert.equal(dip.war_hysteresis_no_chatter, 'War');
  assert.equal(dip.entered_truce_on_exhaustion, 'Truce');
  assert.equal(dip.truce_hysteresis_no_chatter, 'Truce');
  assert.equal(dip.entered_civil_war_on_split, 'CivilWar');
  assert.equal(dip.civil_war_hysteresis_no_chatter, 'CivilWar');
  assert.equal(dip.exited_civil_war_to_truce, 'Truce');
  assert.equal(dip.entered_peace, 'Peace');
  assert.equal(dip.peace_supply_recovered > 0, true);
  assert.equal(dip.peace_disruption_decayed, true);

  const front = byId.get('plan_front_starvation_retreat_hold_hysteresis_and_border_order');
  assert.equal(front.retreat_triggered, true);
  assert.equal(front.retreat_first_order_kind, 'SettleCaravanSupply');
  assert.equal(front.retreat_second_order_kind, 'StarvationRetreat');
  assert.equal(front.retreat_garrison_after, 60);
  assert.equal(front.retreat_refugee_after, 90);
  assert.equal(front.retreat_total_conserved, 200);
  assert.equal(front.hold_triggered_retreat, false);
  assert.equal(front.hold_order_kind, 'HoldLine');
  assert.equal(front.march_order_count, 2);
  assert.equal(front.march_order_independent_equal, true);

  const march = byId.get('conserved_pools_and_double_march_same_tile_settles_once');
  assert.equal(march.first_settled, true);
  assert.equal(march.first_was_duplicate, false);
  assert.equal(march.second_settled, false);
  assert.equal(march.second_was_duplicate, true);
  assert.equal(march.second_applied_casualties, 0);
  assert.equal(march.second_applied_refugees, 0);
  assert.equal(march.total_conserved, 175);
  assert.equal(march.unique_settled_marches, 1);

  const camp = byId.get('dormant_cross_region_zero_duplicate_capture_and_private_public_split');
  assert.equal(camp.pass1_newly_annexed, 2);
  assert.equal(camp.pass1_duplicates_skipped, 0);
  assert.equal(camp.pass1_private_credits, 650);
  assert.equal(camp.pass2_after_wake_newly_annexed, 0);
  assert.equal(camp.pass2_after_wake_duplicates_skipped, 2);
  assert.equal(camp.pass2_after_wake_private_credits, 0);
  assert.equal(camp.public_owner_dormant_keep, 'polity_ember_league');
  assert.equal(camp.public_owner_border_gate, 'polity_ember_league');
  assert.equal(camp.private_credit_player_warden, 650);
  assert.equal(camp.private_public_leak_count, 0);
  assert.equal(camp.delta_op_count, 2);
});

test('306B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record306bFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'dormant_cross_region_zero_duplicate_capture_and_private_public_split',
  );
  assert.ok(target, 'expected dormant_cross_region_zero_duplicate_capture_and_private_public_split case');
  target.expected.pass2_after_wake_newly_annexed = 1;
  assert.throws(() => verify306bFixture(tampered));
});
