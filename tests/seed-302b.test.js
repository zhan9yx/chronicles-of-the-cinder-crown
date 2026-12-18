import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '302b.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const DAILY_SUPPLY_PRESSURE_STEP = 0.12;
const DAILY_CAMP_HUNGER_STEP = 0.15;

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

function round6(v) {
  return Math.round(v * 1e6) / 1e6;
}

// --- Dormant Region Oracle (mirrors rust/seed_core/src/dormant_region.rs) ---

function createDormantState(regionId, lastActiveTick = 0) {
  return {
    region_id: regionId,
    last_active_tick: lastActiveTick,
    supply_pressure01: 0,
    camp_hunger01: 0,
    days_elapsed: 0,
  };
}

function createDormantLedger() {
  return { regions: new Map() };
}

function restDaysLedger(ledger, regionId, days) {
  if (days === 0) {
    return {
      region_id: regionId,
      days_applied: 0,
      supply_pressure_delta: 0,
      camp_hunger_delta: 0,
      crossed_day_boundaries: [],
    };
  }
  if (!ledger.regions.has(regionId)) {
    ledger.regions.set(regionId, createDormantState(regionId, 0));
  }
  const st = ledger.regions.get(regionId);
  const prevSupply = st.supply_pressure01;
  const prevHunger = st.camp_hunger01;
  const prevDays = st.days_elapsed;
  st.days_elapsed += days;
  st.supply_pressure01 = round6(clamp01(st.supply_pressure01 + DAILY_SUPPLY_PRESSURE_STEP * days));
  st.camp_hunger01 = round6(clamp01(st.camp_hunger01 + DAILY_CAMP_HUNGER_STEP * days));
  const crossed = [];
  for (let i = 1; i <= days; i += 1) crossed.push(prevDays + i);
  return {
    region_id: regionId,
    days_applied: days,
    supply_pressure_delta: round6(st.supply_pressure01 - prevSupply),
    camp_hunger_delta: round6(st.camp_hunger01 - prevHunger),
    crossed_day_boundaries: crossed,
  };
}

function advanceDormantLedger(ledger, regionId, deltaTicks, ticksPerDay) {
  if (deltaTicks === 0) {
    return {
      region_id: regionId,
      days_applied: 0,
      supply_pressure_delta: 0,
      camp_hunger_delta: 0,
      crossed_day_boundaries: [],
    };
  }
  const tpd = Math.max(1, ticksPerDay);
  if (!ledger.regions.has(regionId)) {
    ledger.regions.set(regionId, createDormantState(regionId, 0));
  }
  const st = ledger.regions.get(regionId);
  const prevSupply = st.supply_pressure01;
  const prevHunger = st.camp_hunger01;
  const prevDay = Math.floor(st.last_active_tick / tpd);
  st.last_active_tick += deltaTicks;
  const newDay = Math.floor(st.last_active_tick / tpd);
  const crossedDays = Math.max(0, newDay - prevDay);
  const crossed = [];
  if (crossedDays > 0) {
    st.days_elapsed += crossedDays;
    st.supply_pressure01 = round6(clamp01(st.supply_pressure01 + DAILY_SUPPLY_PRESSURE_STEP * crossedDays));
    st.camp_hunger01 = round6(clamp01(st.camp_hunger01 + DAILY_CAMP_HUNGER_STEP * crossedDays));
    for (let i = 1; i <= crossedDays; i += 1) crossed.push(prevDay + i);
  }
  return {
    region_id: regionId,
    days_applied: crossedDays,
    supply_pressure_delta: round6(st.supply_pressure01 - prevSupply),
    camp_hunger_delta: round6(st.camp_hunger01 - prevHunger),
    crossed_day_boundaries: crossed,
  };
}

// --- Multi-Region Event Scheduler Oracle (mirrors rust/seed_core/src/region_scheduler.rs) ---

function createScheduler(ticksPerDay = 100, ticksPerEcon = 50, fineStepInterval = 25) {
  return {
    ticksPerDay,
    ticksPerEcon,
    fineStepInterval,
    currentTick: 0,
    nextSeq: 1,
    nextTicketId: 1,
    regions: new Map(),
    entityOwner: new Map(),
    inFlight: new Map(),
    calendar: [],
  };
}

function registerRegion(sched, regionId, tier, initialTick = 0) {
  const wm = {
    region_id: regionId,
    tick: initialTick,
    day_boundary_index: Math.floor(initialTick / sched.ticksPerDay),
    revision: 1,
  };
  sched.regions.set(regionId, {
    tier,
    watermark: { ...wm },
    entities: new Set(),
    boundaryLocked: false,
    lastEconIdx: Math.floor(initialTick / sched.ticksPerEcon),
    lastWakeSourceRev: null,
    dormant: createDormantState(regionId, initialTick),
  });
  return wm;
}

function spawnEntity(sched, regionId, entityId) {
  if (sched.inFlight.has(entityId)) return { ok: false, error: 'AlreadyMigrating' };
  if (sched.entityOwner.has(entityId)) return { ok: false, error: 'EntityAlreadyInDest' };
  const rec = sched.regions.get(regionId);
  if (!rec) return { ok: false, error: 'EntityNotInSource' };
  rec.entities.add(entityId);
  sched.entityOwner.set(entityId, regionId);
  return { ok: true };
}

function entityOccurrenceCount(sched, entityId) {
  let count = 0;
  for (const rec of sched.regions.values()) {
    if (rec.entities.has(entityId)) count += 1;
  }
  return count;
}

function activateRegion(sched, scopeRegionId, watermark) {
  if (watermark.region_id !== scopeRegionId) {
    return { ok: false, error: 'StaleWatermark' };
  }
  const rec = sched.regions.get(scopeRegionId);
  if (rec) {
    if (rec.tier === 'NearFineStep') {
      const matchesCurrent =
        watermark.revision === rec.watermark.revision && watermark.tick <= rec.watermark.tick;
      const matchesSimultaneous =
        rec.lastWakeSourceRev === watermark.revision && watermark.tick <= rec.watermark.tick;
      if (matchesCurrent || matchesSimultaneous) {
        return { ok: true, watermark: { ...rec.watermark } };
      }
      if (watermark.revision < rec.watermark.revision) {
        return { ok: false, error: 'StaleWatermark' };
      }
      const syncedTick = Math.max(rec.watermark.tick, watermark.tick);
      rec.watermark.tick = syncedTick;
      rec.watermark.day_boundary_index = Math.floor(syncedTick / sched.ticksPerDay);
      rec.watermark.revision = watermark.revision;
      rec.lastWakeSourceRev = watermark.revision;
      rec.dormant.last_active_tick = syncedTick;
      return { ok: true, watermark: { ...rec.watermark } };
    }
    if (watermark.revision < rec.watermark.revision) {
      return { ok: false, error: 'StaleWatermark' };
    }
    const syncedTick = Math.max(rec.watermark.tick, watermark.tick);
    rec.tier = 'NearFineStep';
    rec.lastWakeSourceRev = watermark.revision;
    rec.watermark.tick = syncedTick;
    rec.watermark.day_boundary_index = Math.floor(syncedTick / sched.ticksPerDay);
    rec.watermark.revision = watermark.revision + 1;
    rec.dormant.last_active_tick = syncedTick;
    return { ok: true, watermark: { ...rec.watermark } };
  }
  const wm = {
    region_id: scopeRegionId,
    tick: watermark.tick,
    day_boundary_index: Math.floor(watermark.tick / sched.ticksPerDay),
    revision: Math.max(1, watermark.revision),
  };
  sched.regions.set(scopeRegionId, {
    tier: 'NearFineStep',
    watermark: { ...wm },
    entities: new Set(),
    boundaryLocked: false,
    lastEconIdx: Math.floor(watermark.tick / sched.ticksPerEcon),
    lastWakeSourceRev: watermark.revision,
    dormant: createDormantState(scopeRegionId, watermark.tick),
  });
  return { ok: true, watermark: wm };
}

function advanceUntil(sched, targetTick) {
  if (targetTick <= sched.currentTick) return [];
  const regionIds = [...sched.regions.keys()].sort();
  for (const regionId of regionIds) {
    const rec = sched.regions.get(regionId);
    const startTick = rec.watermark.tick;
    if (targetTick <= startTick) continue;

    const boundaryTicks = new Set();
    const firstEcon = Math.floor(startTick / sched.ticksPerEcon) + 1;
    const lastEcon = Math.floor(targetTick / sched.ticksPerEcon);
    for (let e = firstEcon; e <= lastEcon; e += 1) {
      const t = e * sched.ticksPerEcon;
      if (t > startTick && t <= targetTick) {
        boundaryTicks.add(t);
        sched.calendar.push({ tick: t, region_id: regionId, seq: sched.nextSeq++, kind: 'EconomicBoundary' });
      }
    }

    const firstDay = Math.floor(startTick / sched.ticksPerDay) + 1;
    const lastDay = Math.floor(targetTick / sched.ticksPerDay);
    for (let d = firstDay; d <= lastDay; d += 1) {
      const t = d * sched.ticksPerDay;
      if (t > startTick && t <= targetTick) {
        boundaryTicks.add(t);
        sched.calendar.push({ tick: t, region_id: regionId, seq: sched.nextSeq++, kind: 'DayBoundary' });
      }
    }

    if (rec.tier === 'NearFineStep') {
      for (let t = startTick + sched.fineStepInterval; t <= targetTick; t += sched.fineStepInterval) {
        sched.calendar.push({ tick: t, region_id: regionId, seq: sched.nextSeq++, kind: 'FineStep' });
      }
      if ((targetTick - startTick) % sched.fineStepInterval !== 0) {
        sched.calendar.push({ tick: targetTick, region_id: regionId, seq: sched.nextSeq++, kind: 'FineStep' });
      }
    } else {
      const sortedBounds = [...boundaryTicks].sort((a, b) => a - b);
      for (const bt of sortedBounds) {
        sched.calendar.push({ tick: bt, region_id: regionId, seq: sched.nextSeq++, kind: 'DormantAggregate' });
      }
      if (!boundaryTicks.has(targetTick)) {
        sched.calendar.push({ tick: targetTick, region_id: regionId, seq: sched.nextSeq++, kind: 'DormantAggregate' });
      }
    }
  }

  sched.calendar.sort((a, b) => {
    if (a.tick !== b.tick) return a.tick - b.tick;
    if (a.region_id !== b.region_id) return a.region_id < b.region_id ? -1 : 1;
    return a.seq - b.seq;
  });

  const emitted = [];
  const remaining = [];
  for (const entry of sched.calendar) {
    if (entry.tick > targetTick) {
      remaining.push(entry);
      continue;
    }
    const rec = sched.regions.get(entry.region_id);
    const delta = Math.max(0, entry.tick - rec.watermark.tick);
    if (rec.tier === 'FarDormantAggregate' && delta > 0) {
      const prevDay = Math.floor(rec.dormant.last_active_tick / sched.ticksPerDay);
      rec.dormant.last_active_tick += delta;
      const newDay = Math.floor(rec.dormant.last_active_tick / sched.ticksPerDay);
      const crossed = Math.max(0, newDay - prevDay);
      if (crossed > 0) rec.dormant.days_elapsed += crossed;
    } else if (delta > 0) {
      rec.dormant.last_active_tick = entry.tick;
    }
    if (entry.tick > rec.watermark.tick) rec.watermark.tick = entry.tick;
    const dayIdx = Math.floor(entry.tick / sched.ticksPerDay);
    const econIdx = Math.floor(entry.tick / sched.ticksPerEcon);
    rec.watermark.day_boundary_index = dayIdx;
    if (econIdx > rec.lastEconIdx) rec.lastEconIdx = econIdx;
    if (entry.kind === 'DayBoundary' || entry.kind === 'EconomicBoundary') {
      rec.watermark.revision += 1;
    }
    emitted.push({
      tick: entry.tick,
      region_id: entry.region_id,
      seq: entry.seq,
      tier: rec.tier,
      kind: entry.kind,
      day_boundary_index: dayIdx,
      economic_boundary_index: econIdx,
    });
  }
  sched.calendar = remaining;
  sched.currentTick = targetTick;
  return emitted;
}

function reserveMigration(sched, entityId, fromRegion, toRegion) {
  if (sched.inFlight.has(entityId)) return { ok: false, error: 'AlreadyMigrating' };
  const fromRec = sched.regions.get(fromRegion);
  if (!fromRec) return { ok: false, error: 'EntityNotInSource' };
  if (fromRec.boundaryLocked) return { ok: false, error: 'BoundaryLocked' };
  const toRec = sched.regions.get(toRegion);
  if (!toRec || toRec.boundaryLocked) return { ok: false, error: 'BoundaryLocked' };
  if (toRec.entities.has(entityId)) return { ok: false, error: 'EntityAlreadyInDest' };
  if (!fromRec.entities.has(entityId) || sched.entityOwner.get(entityId) !== fromRegion) {
    return { ok: false, error: 'EntityNotInSource' };
  }
  const pending = {
    ticket_id: sched.nextTicketId++,
    entity_id: entityId,
    from_region: fromRegion,
    to_region: toRegion,
    reserved_tick: sched.currentTick,
  };
  sched.inFlight.set(entityId, pending);
  return { ok: true, pending };
}

function commitMigration(sched, entityId) {
  const pending = sched.inFlight.get(entityId);
  if (!pending) return { ok: false, error: 'EntityNotInSource' };
  sched.inFlight.delete(entityId);
  const fromRec = sched.regions.get(pending.from_region);
  const toRec = sched.regions.get(pending.to_region);
  if (toRec.entities.has(entityId)) return { ok: false, error: 'EntityAlreadyInDest' };
  if (!fromRec.entities.delete(entityId)) return { ok: false, error: 'EntityNotInSource' };
  fromRec.watermark.revision += 1;
  toRec.entities.add(entityId);
  toRec.watermark.revision += 1;
  sched.entityOwner.set(entityId, pending.to_region);
  return {
    ok: true,
    ticket: {
      ticket_id: pending.ticket_id,
      entity_id: entityId,
      from_region: pending.from_region,
      to_region: pending.to_region,
      from_revision: fromRec.watermark.revision,
      to_revision: toRec.watermark.revision,
    },
  };
}

function migrateEntity(sched, entityId, fromRegion, toRegion) {
  const r = reserveMigration(sched, entityId, fromRegion, toRegion);
  if (!r.ok) return r;
  return commitMigration(sched, entityId);
}

// --- Multi-Layer Navigation Graph Oracle (mirrors rust/seed_core/src/nav_graph.rs) ---

function navKey(id) {
  return `${id.x},${id.z},${id.layer}`;
}

function compareNavId(a, b) {
  if (a.x !== b.x) return a.x - b.x;
  if (a.z !== b.z) return a.z - b.z;
  return a.layer - b.layer;
}

function createNavGraph() {
  return { nodes: new Map(), edges: new Map(), graphRevision: 1 };
}

function addNavNode(g, node) {
  g.graphRevision = Math.max(g.graphRevision, node.revision);
  g.nodes.set(navKey(node.id), { ...node });
}

function addBidirEdge(g, a, b, cost, requiresDoorPerm = null, isBridge = false) {
  const addOne = (from, to) => {
    const k = navKey(from);
    if (!g.edges.has(k)) g.edges.set(k, []);
    g.edges.get(k).push({ from, to, cost, requires_door_perm: requiresDoorPerm, is_bridge: isBridge });
    g.edges.get(k).sort((e1, e2) => compareNavId(e1.to, e2.to));
  };
  addOne(a, b);
  addOne(b, a);
}

function isNodeTraversable(node, caps) {
  if (!node.passable) return false;
  if (node.slope_deg > caps.max_slope_deg) return false;
  if (node.clearance_m < caps.min_clearance_m) return false;
  if (node.medium === 'Water' && !caps.can_swim) return false;
  if (node.door_perm && !caps.door_perms.includes(node.door_perm)) return false;
  return true;
}

function findPath(g, start, goal, caps) {
  const startNode = g.nodes.get(navKey(start));
  const goalNode = g.nodes.get(navKey(goal));
  if (!startNode || !goalNode) return null;
  if (!isNodeTraversable(startNode, caps) || !isNodeTraversable(goalNode, caps)) return null;

  const gScore = new Map([[navKey(start), 0]]);
  const cameFrom = new Map();
  const open = [{ g: 0, id: start }];

  while (open.length > 0) {
    open.sort((a, b) => (a.g !== b.g ? a.g - b.g : compareNavId(a.id, b.id)));
    const cur = open.shift();
    const curKey = navKey(cur.id);
    if (curKey === navKey(goal)) {
      const nodes = [goal];
      let cursorKey = curKey;
      while (cameFrom.has(cursorKey)) {
        const prev = cameFrom.get(cursorKey);
        nodes.push(prev);
        cursorKey = navKey(prev);
      }
      nodes.reverse();
      const nodeRevs = {};
      for (const nid of nodes) {
        nodeRevs[navKey(nid)] = g.nodes.get(navKey(nid)).revision;
      }
      return {
        nodes: nodes.map(navKey),
        total_cost: cur.g / 1000,
        graph_revision: g.graphRevision,
        node_revisions: nodeRevs,
      };
    }
    if (cur.g > gScore.get(curKey)) continue;
    for (const edge of g.edges.get(curKey) || []) {
      if (edge.requires_door_perm && !caps.door_perms.includes(edge.requires_door_perm)) continue;
      const nextKey = navKey(edge.to);
      const nextNode = g.nodes.get(nextKey);
      if (!nextNode || !isNodeTraversable(nextNode, caps)) continue;
      const tentative = cur.g + Math.round(edge.cost * 1000);
      if (!gScore.has(nextKey) || tentative < gScore.get(nextKey)) {
        gScore.set(nextKey, tentative);
        cameFrom.set(nextKey, cur.id);
        open.push({ g: tentative, id: edge.to });
      }
    }
  }
  return null;
}

function validatePath(g, navPath, caps) {
  for (const k of navPath.nodes) {
    const node = g.nodes.get(k);
    const recRev = navPath.node_revisions[k] ?? 0;
    if (!node || node.revision !== recRev || !isNodeTraversable(node, caps)) {
      return { valid: false, invalid_node: k, recorded_revision: recRev, current_revision: node ? node.revision : 0 };
    }
  }
  return { valid: true };
}

function collapseDoor(g, id, newRev) {
  const node = g.nodes.get(navKey(id));
  if (!node) return false;
  node.passable = false;
  node.revision = newRev > node.revision ? newRev : node.revision + 1;
  g.graphRevision = Math.max(g.graphRevision, node.revision);
  return true;
}

function meltIceBridge(g, id, newRev) {
  const node = g.nodes.get(navKey(id));
  if (!node) return false;
  if (node.medium === 'Ice') node.medium = 'Water';
  node.revision = newRev > node.revision ? newRev : node.revision + 1;
  g.graphRevision = Math.max(g.graphRevision, node.revision);
  return true;
}

export function record302bFixture() {
  const cases = [];

  // 1. Dormant zero-day idempotency
  const ledger = createDormantLedger();
  ledger.regions.set('ash_outpost', createDormantState('ash_outpost', 50));
  const beforeJson = JSON.stringify(ledger.regions.get('ash_outpost'));
  const zRest = restDaysLedger(ledger, 'ash_outpost', 0);
  const zAdv = advanceDormantLedger(ledger, 'ash_outpost', 0, 100);
  const zUnreg = restDaysLedger(ledger, 'unknown_camp', 0);
  const afterZeroJson = JSON.stringify(ledger.regions.get('ash_outpost'));
  const multiAdv = advanceDormantLedger(ledger, 'ash_outpost', 250, 100);
  cases.push({
    caseId: 'dormant_zero_day_idempotency',
    input: { region_id: 'ash_outpost', initial_tick: 50, ticks_per_day: 100 },
    expected: {
      zeroRestDaysApplied: zRest.days_applied,
      zeroAdvanceDaysApplied: zAdv.days_applied,
      zeroUnregisteredAllocated: ledger.regions.has('unknown_camp'),
      zeroUnregisteredDaysApplied: zUnreg.days_applied,
      stateUnchangedOnZero: beforeJson === afterZeroJson,
      multiAdvanceDaysApplied: multiAdv.days_applied,
      multiAdvanceCrossedBoundaries: multiAdv.crossed_day_boundaries,
      finalDaysElapsed: ledger.regions.get('ash_outpost').days_elapsed,
    },
  });

  // 2. Boundary-preserving multi-region advancement
  const sched = createScheduler(100, 50, 25);
  registerRegion(sched, 'region_0_0', 'NearFineStep', 0);
  registerRegion(sched, 'region_5_0', 'FarDormantAggregate', 0);
  const zeroEvents = advanceUntil(sched, 0);
  const events = advanceUntil(sched, 200);
  let strictOrder = true;
  for (let i = 1; i < events.length; i += 1) {
    const a = events[i - 1];
    const b = events[i];
    const ok =
      a.tick < b.tick ||
      (a.tick === b.tick && a.region_id < b.region_id) ||
      (a.tick === b.tick && a.region_id === b.region_id && a.seq < b.seq);
    if (!ok) strictOrder = false;
  }
  const nearDays = events.filter((e) => e.region_id === 'region_0_0' && e.kind === 'DayBoundary').map((e) => e.tick);
  const farDays = events.filter((e) => e.region_id === 'region_5_0' && e.kind === 'DayBoundary').map((e) => e.tick);
  const nearEcons = events.filter((e) => e.region_id === 'region_0_0' && e.kind === 'EconomicBoundary').map((e) => e.tick);
  const farEcons = events.filter((e) => e.region_id === 'region_5_0' && e.kind === 'EconomicBoundary').map((e) => e.tick);
  const nearFineCount = events.filter((e) => e.region_id === 'region_0_0' && e.kind === 'FineStep').length;
  const farFineCount = events.filter((e) => e.region_id === 'region_5_0' && e.kind === 'FineStep').length;
  const farAggCount = events.filter((e) => e.region_id === 'region_5_0' && e.kind === 'DormantAggregate').length;
  cases.push({
    caseId: 'multi_region_boundary_preserving_advancement',
    input: { target_tick: 200, ticks_per_day: 100, ticks_per_economic_cycle: 50 },
    expected: {
      zeroAdvanceEventCount: zeroEvents.length,
      strictCalendarOrder: strictOrder,
      nearDayTicks: nearDays,
      farDayTicks: farDays,
      nearEconTicks: nearEcons,
      farEconTicks: farEcons,
      nearFineCount,
      farFineCount,
      farAggCount,
      farDormantDaysElapsed: sched.regions.get('region_5_0').dormant.days_elapsed,
    },
  });

  // 3. Single-identity two-phase migration & simultaneous dual-end wake
  const ms = createScheduler(100, 50, 25);
  const wmEast = registerRegion(ms, 'region_east', 'FarDormantAggregate', 0);
  const wmWest = registerRegion(ms, 'region_west', 'FarDormantAggregate', 0);
  spawnEntity(ms, 'region_west', 'caravan_01');
  const wake1 = activateRegion(ms, 'region_west', wmWest);
  const wake2 = activateRegion(ms, 'region_west', wmWest);
  const eastWake1 = activateRegion(ms, 'region_east', wmEast);
  const eastWake2 = activateRegion(ms, 'region_east', eastWake1.watermark);
  const staleWake = activateRegion(ms, 'region_west', {
    region_id: 'region_west',
    tick: 0,
    day_boundary_index: 0,
    revision: 0,
  });
  const res1 = reserveMigration(ms, 'caravan_01', 'region_west', 'region_east');
  const concurrentDup = migrateEntity(ms, 'caravan_01', 'region_west', 'region_east');
  const countDuringReserve = entityOccurrenceCount(ms, 'caravan_01');
  const commit1 = commitMigration(ms, 'caravan_01');
  const countAfterCommit = entityOccurrenceCount(ms, 'caravan_01');
  ms.regions.get('region_west').boundaryLocked = true;
  const lockedErr = migrateEntity(ms, 'caravan_01', 'region_east', 'region_west');
  ms.regions.get('region_west').boundaryLocked = false;
  const alreadyDestErr = migrateEntity(ms, 'caravan_01', 'region_west', 'region_east');
  const returnMig = migrateEntity(ms, 'caravan_01', 'region_east', 'region_west');
  cases.push({
    caseId: 'single_identity_two_phase_migration_and_dual_wake',
    input: { entity_id: 'caravan_01', regions: ['region_west', 'region_east'] },
    expected: {
      dualWakeIdempotent: JSON.stringify(wake1.watermark) === JSON.stringify(wake2.watermark),
      eastDualWakeIdempotent: JSON.stringify(eastWake1.watermark) === JSON.stringify(eastWake2.watermark),
      staleWatermarkError: staleWake.error,
      reserveOk: res1.ok,
      concurrentAttemptError: concurrentDup.error,
      occurrenceCountDuringReserve: countDuringReserve,
      commitOk: commit1.ok,
      occurrenceCountAfterCommit: countAfterCommit,
      lockedBoundaryError: lockedErr.error,
      alreadyInDestError: alreadyDestErr.error,
      returnMigrationOk: returnMig.ok,
      finalOwner: ms.entityOwner.get('caravan_01'),
      finalOccurrenceCount: entityOccurrenceCount(ms, 'caravan_01'),
    },
  });

  // 4. Multi-layer same-XZ navigation separation
  const ngLayer = createNavGraph();
  const mkWalk = (x, z, layer, elev) => ({
    id: { x, z, layer },
    elevation_m: elev,
    slope_deg: 0,
    medium: 'Air',
    clearance_m: 2.5,
    door_perm: null,
    passable: true,
    revision: 1,
  });
  addNavNode(ngLayer, mkWalk(0, 0, 0, 0));
  addNavNode(ngLayer, mkWalk(1, 0, 0, 0));
  addNavNode(ngLayer, mkWalk(2, 0, 0, 0));
  addNavNode(ngLayer, mkWalk(2, 0, 1, 4));
  addNavNode(ngLayer, mkWalk(1, 0, 1, 4));
  addBidirEdge(ngLayer, { x: 0, z: 0, layer: 0 }, { x: 1, z: 0, layer: 0 }, 1.0);
  addBidirEdge(ngLayer, { x: 1, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, 1.0);
  addBidirEdge(ngLayer, { x: 2, z: 0, layer: 0 }, { x: 2, z: 0, layer: 1 }, 2.5);
  addBidirEdge(ngLayer, { x: 2, z: 0, layer: 1 }, { x: 1, z: 0, layer: 1 }, 1.0);
  const stackedAt10 = [...ngLayer.nodes.values()].filter((n) => n.id.x === 1 && n.id.z === 0).map((n) => n.id.layer).sort((a, b) => a - b);
  const defaultCaps = { max_slope_deg: 45, min_clearance_m: 1.8, can_swim: false, door_perms: [] };
  const multiLayerPath = findPath(ngLayer, { x: 0, z: 0, layer: 0 }, { x: 1, z: 0, layer: 1 }, defaultCaps);
  cases.push({
    caseId: 'multi_layer_same_xz_separation',
    input: { start: '0,0,0', goal: '1,0,1', shared_xz: [1, 0] },
    expected: {
      stackedLayersAt10: stackedAt10,
      pathNodes: multiLayerPath.nodes,
      totalCost: multiLayerPath.total_cost,
    },
  });

  // 5. Mid-transit door collapse invalidation & reroute / clean abort
  const ngDoor = createNavGraph();
  addNavNode(ngDoor, mkWalk(0, 0, 0, 0));
  addNavNode(ngDoor, { ...mkWalk(1, 0, 0, 0), door_perm: 'citadel_key' });
  addNavNode(ngDoor, mkWalk(1, 1, 0, 0));
  addNavNode(ngDoor, mkWalk(2, 0, 0, 0));
  addBidirEdge(ngDoor, { x: 0, z: 0, layer: 0 }, { x: 1, z: 0, layer: 0 }, 1.0, 'citadel_key');
  addBidirEdge(ngDoor, { x: 1, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, 1.0);
  addBidirEdge(ngDoor, { x: 0, z: 0, layer: 0 }, { x: 1, z: 1, layer: 0 }, 2.0);
  addBidirEdge(ngDoor, { x: 1, z: 1, layer: 0 }, { x: 2, z: 0, layer: 0 }, 2.0);
  const keyCaps = { ...defaultCaps, door_perms: ['citadel_key'] };
  const doorInit = findPath(ngDoor, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, keyCaps);
  collapseDoor(ngDoor, { x: 1, z: 0, layer: 0 }, 5);
  const doorVal = validatePath(ngDoor, doorInit, keyCaps);
  const doorReroute = findPath(ngDoor, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, keyCaps);
  collapseDoor(ngDoor, { x: 1, z: 1, layer: 0 }, 6);
  const doorAbort = findPath(ngDoor, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, keyCaps);
  cases.push({
    caseId: 'mid_transit_door_collapse_invalidation',
    input: { door_node: '1,0,0', collapse_rev: 5 },
    expected: {
      initialPath: doorInit.nodes,
      invalidatedAfterCollapse: !doorVal.valid,
      invalidatedNode: doorVal.invalid_node,
      newRevision: doorVal.current_revision,
      reroutedPath: doorReroute.nodes,
      abortedWhenAllBlocked: doorAbort === null,
    },
  });

  // 6. Frozen bridge melt rerouting
  const ngIce = createNavGraph();
  addNavNode(ngIce, mkWalk(0, 0, 0, 1));
  addNavNode(ngIce, { ...mkWalk(1, 0, 0, 1), medium: 'Ice' });
  addNavNode(ngIce, mkWalk(1, 2, 0, 1));
  addNavNode(ngIce, mkWalk(2, 0, 0, 1));
  addBidirEdge(ngIce, { x: 0, z: 0, layer: 0 }, { x: 1, z: 0, layer: 0 }, 1.0, null, true);
  addBidirEdge(ngIce, { x: 1, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, 1.0, null, true);
  addBidirEdge(ngIce, { x: 0, z: 0, layer: 0 }, { x: 1, z: 2, layer: 0 }, 3.0, null, true);
  addBidirEdge(ngIce, { x: 1, z: 2, layer: 0 }, { x: 2, z: 0, layer: 0 }, 3.0, null, true);
  const walkerCaps = { ...defaultCaps, can_swim: false };
  const swimmerCaps = { ...defaultCaps, can_swim: true };
  const iceBefore = findPath(ngIce, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, walkerCaps);
  meltIceBridge(ngIce, { x: 1, z: 0, layer: 0 }, 4);
  const iceVal = validatePath(ngIce, iceBefore, walkerCaps);
  const walkerReroute = findPath(ngIce, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, walkerCaps);
  const swimmerPath = findPath(ngIce, { x: 0, z: 0, layer: 0 }, { x: 2, z: 0, layer: 0 }, swimmerCaps);
  cases.push({
    caseId: 'frozen_bridge_melt_rerouting',
    input: { bridge_node: '1,0,0', melt_rev: 4 },
    expected: {
      walkerPathBeforeMelt: iceBefore.nodes,
      mediumAfterMelt: ngIce.nodes.get('1,0,0').medium,
      revisionAfterMelt: ngIce.nodes.get('1,0,0').revision,
      walkerInvalidated: !iceVal.valid,
      walkerReroutedPath: walkerReroute.nodes,
      swimmerPathAfterMelt: swimmerPath.nodes,
      swimmerBridgeRevision: swimmerPath.node_revisions['1,0,0'],
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'region_nav_302b',
    status: 'recorded',
    version: 1,
    cases,
  };
  return {
    ...body,
    sha256: sha256Hex(JSON.stringify(body)),
  };
}

export function verify302bFixture(fixtureObj) {
  const fresh = record302bFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'region_nav_302b');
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

if (process.env.SEED_RECORD_302B === '1') {
  const payload = `${JSON.stringify(record302bFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('302B fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-302b-'));
  try {
    const rec1 = `${JSON.stringify(record302bFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record302bFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/302b.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 302b.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify302bFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('302B dormant idempotency, boundary-preserving scheduling, single-identity migration, and multi-layer nav invariants', () => {
  const fixture = record302bFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const dormant = byId.get('dormant_zero_day_idempotency');
  assert.equal(dormant.zeroRestDaysApplied, 0);
  assert.equal(dormant.zeroAdvanceDaysApplied, 0);
  assert.equal(dormant.zeroUnregisteredAllocated, false);
  assert.equal(dormant.stateUnchangedOnZero, true);
  assert.deepEqual(dormant.multiAdvanceCrossedBoundaries, [1, 2, 3]);

  const sched = byId.get('multi_region_boundary_preserving_advancement');
  assert.equal(sched.zeroAdvanceEventCount, 0);
  assert.equal(sched.strictCalendarOrder, true);
  assert.deepEqual(sched.nearDayTicks, [100, 200]);
  assert.deepEqual(sched.farDayTicks, [100, 200]);
  assert.deepEqual(sched.nearEconTicks, [50, 100, 150, 200]);
  assert.deepEqual(sched.farEconTicks, [50, 100, 150, 200]);
  assert.equal(sched.farFineCount, 0);
  assert.equal(sched.farAggCount, 4);

  const mig = byId.get('single_identity_two_phase_migration_and_dual_wake');
  assert.equal(mig.dualWakeIdempotent, true);
  assert.equal(mig.eastDualWakeIdempotent, true);
  assert.equal(mig.staleWatermarkError, 'StaleWatermark');
  assert.equal(mig.concurrentAttemptError, 'AlreadyMigrating');
  assert.equal(mig.occurrenceCountDuringReserve, 1);
  assert.equal(mig.occurrenceCountAfterCommit, 1);
  assert.equal(mig.lockedBoundaryError, 'BoundaryLocked');
  assert.equal(mig.alreadyInDestError, 'EntityAlreadyInDest');
  assert.equal(mig.finalOccurrenceCount, 1);

  const layer = byId.get('multi_layer_same_xz_separation');
  assert.deepEqual(layer.stackedLayersAt10, [0, 1]);
  assert.deepEqual(layer.pathNodes, ['0,0,0', '1,0,0', '2,0,0', '2,0,1', '1,0,1']);
  assert.equal(layer.totalCost, 5.5);

  const door = byId.get('mid_transit_door_collapse_invalidation');
  assert.equal(door.invalidatedAfterCollapse, true);
  assert.equal(door.invalidatedNode, '1,0,0');
  assert.equal(door.newRevision, 5);
  assert.deepEqual(door.reroutedPath, ['0,0,0', '1,1,0', '2,0,0']);
  assert.equal(door.abortedWhenAllBlocked, true);

  const ice = byId.get('frozen_bridge_melt_rerouting');
  assert.equal(ice.mediumAfterMelt, 'Water');
  assert.equal(ice.revisionAfterMelt, 4);
  assert.equal(ice.walkerInvalidated, true);
  assert.deepEqual(ice.walkerReroutedPath, ['0,0,0', '1,2,0', '2,0,0']);
  assert.deepEqual(ice.swimmerPathAfterMelt, ['0,0,0', '1,0,0', '2,0,0']);
  assert.equal(ice.swimmerBridgeRevision, 4);
});

test('302B negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record302bFixture();
  const target = tampered.cases.find((c) => c.caseId === 'single_identity_two_phase_migration_and_dual_wake');
  assert.ok(target, 'expected single_identity_two_phase_migration_and_dual_wake case');
  target.expected.finalOccurrenceCount = 2;
  assert.throws(() => verify302bFixture(tampered));
});
