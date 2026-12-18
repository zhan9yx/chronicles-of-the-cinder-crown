import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { portVerbs, visibleKinds, stockKinds } from '../src/world/interaction/AtomicSpec.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '302a.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

const CANONICAL_PORT_KINDS = Object.freeze([
  'display',
  'surface',
  'cargo',
  'storage',
  'input',
  'output',
  'fuel',
  'seat',
  'rest',
  'station',
  'counter',
  'text',
  'light',
  'control',
  'door',
  'water',
  'resource',
  'passenger',
  'helm',
  'clue',
]);

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function isSeatOrRestAnchor(kind) {
  return kind === 'seat' || kind === 'rest';
}

function acceptsItemPlacement(kind) {
  const verbs = portVerbs[kind] || [];
  return verbs.includes('place') || verbs.includes('deposit');
}

function forbidsItemPlacement(kind) {
  return isSeatOrRestAnchor(kind) || !acceptsItemPlacement(kind);
}

function supportsHarvest(kind) {
  const verbs = portVerbs[kind] || [];
  return verbs.includes('take') || verbs.includes('withdraw') || verbs.includes('gather');
}

function allowsItemTransferPosture(posture) {
  return posture === 'Standing' || posture === 'Crouching';
}

class ContainerInventoryOracle {
  constructor(containerId, maxSlots, maxWeightG) {
    this.containerId = containerId;
    this.maxSlots = maxSlots;
    this.maxWeightG = maxWeightG;
    this.rev = 1;
    this.lots = new Map();
  }

  qtyOf(lotId) {
    return this.lots.get(lotId)?.qty ?? 0;
  }

  totalWeightG() {
    let total = 0;
    for (const lot of this.lots.values()) {
      total += lot.qty * lot.unitWeightG;
    }
    return total;
  }

  canAccept(lotId, qty, unitWeightG) {
    if (qty <= 0) return { ok: false, reason: 'InsufficientStock' };
    if (!this.lots.has(lotId) && this.lots.size >= this.maxSlots) {
      return { ok: false, reason: 'CapacityExceeded' };
    }
    if (this.totalWeightG() + qty * unitWeightG > this.maxWeightG) {
      return { ok: false, reason: 'WeightExceeded' };
    }
    return { ok: true };
  }

  insertLot(lot) {
    const check = this.canAccept(lot.lotId, lot.qty, lot.unitWeightG);
    if (!check.ok) return check;
    const existing = this.lots.get(lot.lotId);
    if (existing) {
      existing.qty += lot.qty;
    } else {
      this.lots.set(lot.lotId, { ...lot });
    }
    this.rev += 1;
    return { ok: true };
  }

  static transferTo(from, to, lotId, qty, reason) {
    const srcLot = from.lots.get(lotId);
    if (qty <= 0 || !srcLot || srcLot.qty < qty) {
      return { ok: false, reason: 'InsufficientStock' };
    }
    const accept = to.canAccept(lotId, qty, srcLot.unitWeightG);
    if (!accept.ok) return accept;

    srcLot.qty -= qty;
    if (srcLot.qty === 0) from.lots.delete(lotId);
    from.rev += 1;

    to.insertLot({
      lotId: srcLot.lotId,
      itemId: srcLot.itemId,
      qty,
      unitWeightG: srcLot.unitWeightG,
      quality01: srcLot.quality01,
    });

    return {
      ok: true,
      transfer: {
        lot: lotId,
        qty,
        from: from.containerId,
        to: to.containerId,
        reason,
        rev: from.rev,
      },
    };
  }
}

class LeaseTableOracle {
  constructor() {
    this.nextLeaseId = 1;
    this.leases = new Map();
    this.activeByPort = new Map();
    this.disconnectedLeases = new Set();
  }

  reserve(portId, actorId, rev, expiresTick, nowTick) {
    if (!portId || !portId.trim()) return { ok: false, reason: 'UnknownPort' };
    if (!actorId || !actorId.trim()) return { ok: false, reason: 'Disconnected' };
    if (expiresTick <= nowTick) return { ok: false, reason: 'LeaseExpired' };

    const existingId = this.activeByPort.get(portId);
    if (existingId !== undefined) {
      const existing = this.leases.get(existingId);
      if (existing && existing.active && existing.expires_tick > nowTick) {
        return { ok: false, reason: 'AlreadyLeased' };
      }
      if (existing) existing.active = false;
      this.activeByPort.delete(portId);
    }

    const leaseId = this.nextLeaseId;
    this.nextLeaseId += 1;
    const lease = {
      lease_id: leaseId,
      port_id: portId,
      actor_id: actorId,
      expected_rev: rev,
      expires_tick: expiresTick,
      active: true,
    };
    this.leases.set(leaseId, lease);
    this.activeByPort.set(portId, leaseId);
    return { ok: true, lease: { ...lease } };
  }

  verify(leaseId, actorId, currentRev, nowTick) {
    if (this.disconnectedLeases.has(leaseId)) return { ok: false, reason: 'Disconnected' };
    const lease = this.leases.get(leaseId);
    if (!lease || lease.actor_id !== actorId) return { ok: false, reason: 'UnknownLease' };
    if (lease.expires_tick <= nowTick) {
      lease.active = false;
      if (this.activeByPort.get(lease.port_id) === leaseId) {
        this.activeByPort.delete(lease.port_id);
      }
      return { ok: false, reason: 'LeaseExpired' };
    }
    if (!lease.active) return { ok: false, reason: 'UnknownLease' };
    if (lease.expected_rev !== currentRev) return { ok: false, reason: 'RevisionMismatch' };
    return { ok: true, lease: { ...lease } };
  }

  verifyAndCommit(leaseId, actorId, currentRev, nowTick) {
    const check = this.verify(leaseId, actorId, currentRev, nowTick);
    if (!check.ok) {
      if (check.reason === 'RevisionMismatch') this.release(leaseId);
      return check;
    }
    const lease = this.leases.get(leaseId);
    lease.active = false;
    if (this.activeByPort.get(lease.port_id) === leaseId) {
      this.activeByPort.delete(lease.port_id);
    }
    return { ok: true, lease: { ...lease } };
  }

  release(leaseId) {
    const lease = this.leases.get(leaseId);
    if (!lease) return { ok: false, reason: 'UnknownLease' };
    lease.active = false;
    if (this.activeByPort.get(lease.port_id) === leaseId) {
      this.activeByPort.delete(lease.port_id);
    }
    return { ok: true, lease: { ...lease } };
  }

  revokeActorOnDisconnect(actorId) {
    const revoked = [];
    for (const [id, lease] of this.leases.entries()) {
      if (lease.active && lease.actor_id === actorId) {
        lease.active = false;
        if (this.activeByPort.get(lease.port_id) === id) {
          this.activeByPort.delete(lease.port_id);
        }
        this.disconnectedLeases.add(id);
        revoked.push({ ...lease });
      }
    }
    return revoked;
  }

  purgeExpired(nowTick) {
    const expired = [];
    for (const [id, lease] of this.leases.entries()) {
      if (lease.active && lease.expires_tick <= nowTick) {
        lease.active = false;
        if (this.activeByPort.get(lease.port_id) === id) {
          this.activeByPort.delete(lease.port_id);
        }
        expired.push({ ...lease });
      }
    }
    return expired;
  }
}

class AtomicSceneOracle {
  constructor() {
    this.ports = new Map();
    this.actors = new Map();
    this.leases = new LeaseTableOracle();
  }

  registerPort(portId, kind, maxSlots, maxWeightG) {
    this.ports.set(portId, {
      portId,
      kind,
      inventory: new ContainerInventoryOracle(portId, maxSlots, maxWeightG),
    });
  }

  registerActor(actorId, maxSlots, maxWeightG) {
    this.actors.set(actorId, new ContainerInventoryOracle(actorId, maxSlots, maxWeightG));
  }

  seedPortLot(portId, lot) {
    const port = this.ports.get(portId);
    if (!port) return { ok: false, reason: 'UnknownPort' };
    if (isSeatOrRestAnchor(port.kind)) return { ok: false, reason: 'SeatAnchorForbidsItem' };
    return port.inventory.insertLot(lot);
  }

  seedActorLot(actorId, lot) {
    const actor = this.actors.get(actorId);
    if (!actor) return { ok: false, reason: 'Disconnected' };
    return actor.insertLot(lot);
  }

  reserve(portId, actorId, rev, expiresTick, nowTick) {
    const port = this.ports.get(portId);
    if (!port) return { ok: false, reason: 'UnknownPort' };
    if (!this.actors.has(actorId)) return { ok: false, reason: 'Disconnected' };
    if (port.inventory.rev !== rev) return { ok: false, reason: 'RevisionMismatch' };
    return this.leases.reserve(portId, actorId, rev, expiresTick, nowTick);
  }

  commit(leaseId, actorId, lotId, qty, direction, ctx, nowTick, reason) {
    const rawLease = this.leases.leases.get(leaseId);
    if (!rawLease) return { ok: false, reason: 'UnknownLease' };
    const port = this.ports.get(rawLease.port_id);
    if (!port) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'UnknownPort' };
    }

    const currentRev = port.inventory.rev;
    const v = this.leases.verify(leaseId, actorId, currentRev, nowTick);
    if (!v.ok) {
      if (v.reason === 'RevisionMismatch') this.leases.release(leaseId);
      return v;
    }

    if (direction === 'PlaceActorToPort' && forbidsItemPlacement(port.kind)) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'SeatAnchorForbidsItem' };
    }
    if (direction === 'HarvestPortToActor' && !supportsHarvest(port.kind)) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'InsufficientStock' };
    }

    if (
      !Number.isFinite(ctx.distanceM) ||
      !Number.isFinite(ctx.maxReachM) ||
      ctx.distanceM < 0 ||
      ctx.maxReachM < 0 ||
      ctx.distanceM > ctx.maxReachM
    ) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'OutOfRange' };
    }
    if (!ctx.sweepClear) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'SweepBlocked' };
    }
    if (!allowsItemTransferPosture(ctx.posture)) {
      this.leases.release(leaseId);
      return { ok: false, reason: 'BadPosture' };
    }

    const actorInv = this.actors.get(actorId);
    const res =
      direction === 'HarvestPortToActor'
        ? ContainerInventoryOracle.transferTo(port.inventory, actorInv, lotId, qty, reason)
        : ContainerInventoryOracle.transferTo(actorInv, port.inventory, lotId, qty, reason);

    if (!res.ok) {
      this.leases.release(leaseId);
      return res;
    }

    res.transfer.rev = port.inventory.rev;
    this.leases.verifyAndCommit(leaseId, actorId, currentRev, nowTick);
    return res;
  }

  totalConservedQty(lotId) {
    let sum = 0;
    for (const p of this.ports.values()) sum += p.inventory.qtyOf(lotId);
    for (const a of this.actors.values()) sum += a.qtyOf(lotId);
    return sum;
  }
}

export function record302aFixture() {
  const cases = [];

  // 1. All 20 canonical port classes + verbs from AtomicSpec.js
  const portTable = CANONICAL_PORT_KINDS.map((kind) => ({
    kind,
    verbs: [...portVerbs[kind]],
    isVisible: visibleKinds.includes(kind),
    isStock: stockKinds.includes(kind),
    forbidsItemPlacement: forbidsItemPlacement(kind),
  }));
  cases.push({
    caseId: 'all_20_port_classes_and_verbs',
    input: { expectedCount: 20 },
    expected: {
      count: portTable.length,
      seatForbidsItem: forbidsItemPlacement('seat'),
      restForbidsItem: forbidsItemPlacement('rest'),
      portTable,
    },
  });

  // 2. Harvest port -> actor and place actor -> port with strict conservation
  const s2 = new AtomicSceneOracle();
  s2.registerPort('port_herb_patch', 'resource', 4, 5000);
  s2.registerPort('port_counter_shelf', 'display', 4, 5000);
  s2.registerActor('actor_aria', 8, 10000);
  s2.seedPortLot('port_herb_patch', {
    lotId: 'lot_cinder_herb_01',
    itemId: 'item_cinder_herb',
    qty: 5,
    unitWeightG: 200,
    quality01: 0.9,
  });

  const revHerb = s2.ports.get('port_herb_patch').inventory.rev;
  const leaseH = s2.reserve('port_herb_patch', 'actor_aria', revHerb, 120, 100);
  const trH = s2.commit(
    leaseH.lease.lease_id,
    'actor_aria',
    'lot_cinder_herb_01',
    3,
    'HarvestPortToActor',
    { distanceM: 1.2, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    105,
    'gather'
  );

  const revShelf = s2.ports.get('port_counter_shelf').inventory.rev;
  const leaseP = s2.reserve('port_counter_shelf', 'actor_aria', revShelf, 130, 110);
  const trP = s2.commit(
    leaseP.lease.lease_id,
    'actor_aria',
    'lot_cinder_herb_01',
    2,
    'PlaceActorToPort',
    { distanceM: 0.9, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    112,
    'place'
  );

  cases.push({
    caseId: 'harvest_and_place_with_conservation',
    input: { initialQty: 5, harvestQty: 3, placeQty: 2 },
    expected: {
      harvestTransfer: trH.transfer,
      placeTransfer: trP.transfer,
      totalConserved: s2.totalConservedQty('lot_cinder_herb_01'),
      activeLeasesAfter: s2.leases.activeByPort.size,
    },
  });

  // 3. Seat and rest anchors forbid item placement
  const s3 = new AtomicSceneOracle();
  s3.registerPort('port_tavern_chair', 'seat', 1, 1000);
  s3.registerPort('port_inn_bed', 'rest', 1, 1000);
  s3.registerActor('actor_borin', 4, 10000);
  s3.seedActorLot('actor_borin', {
    lotId: 'lot_lantern_01',
    itemId: 'item_lantern',
    qty: 1,
    unitWeightG: 800,
    quality01: 1.0,
  });

  const seatLease = s3.reserve(
    'port_tavern_chair',
    'actor_borin',
    s3.ports.get('port_tavern_chair').inventory.rev,
    200,
    150
  );
  const seatReject = s3.commit(
    seatLease.lease.lease_id,
    'actor_borin',
    'lot_lantern_01',
    1,
    'PlaceActorToPort',
    { distanceM: 0.8, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    155,
    'place'
  );

  const restLease = s3.reserve(
    'port_inn_bed',
    'actor_borin',
    s3.ports.get('port_inn_bed').inventory.rev,
    200,
    156
  );
  const restReject = s3.commit(
    restLease.lease.lease_id,
    'actor_borin',
    'lot_lantern_01',
    1,
    'PlaceActorToPort',
    { distanceM: 0.8, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    158,
    'place'
  );

  cases.push({
    caseId: 'seat_and_rest_forbid_item_placement',
    input: { ports: ['port_tavern_chair', 'port_inn_bed'] },
    expected: {
      seatRejectReason: seatReject.reason,
      restRejectReason: restReject.reason,
      actorStillHasLantern: s3.actors.get('actor_borin').qtyOf('lot_lantern_01'),
      activeLeasesAfter: s3.leases.activeByPort.size,
    },
  });

  // 4. Last-item contention race (zero duplication)
  const s4 = new AtomicSceneOracle();
  s4.registerPort('port_relic_pedestal', 'display', 2, 5000);
  s4.registerActor('actor_first', 4, 10000);
  s4.registerActor('actor_second', 4, 10000);
  s4.seedPortLot('port_relic_pedestal', {
    lotId: 'lot_crown_shard',
    itemId: 'item_crown_shard',
    qty: 1,
    unitWeightG: 450,
    quality01: 1.0,
  });

  const initRev = s4.ports.get('port_relic_pedestal').inventory.rev;
  const l1 = s4.reserve('port_relic_pedestal', 'actor_first', initRev, 50, 10);
  const concurrentDeny = s4.reserve('port_relic_pedestal', 'actor_second', initRev, 50, 12);
  const winner = s4.commit(
    l1.lease.lease_id,
    'actor_first',
    'lot_crown_shard',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    15,
    'take'
  );
  const staleRevDeny = s4.reserve('port_relic_pedestal', 'actor_second', initRev, 60, 16);
  const freshRev = s4.ports.get('port_relic_pedestal').inventory.rev;
  const l2 = s4.reserve('port_relic_pedestal', 'actor_second', freshRev, 60, 17);
  const emptyStockDeny = s4.commit(
    l2.lease.lease_id,
    'actor_second',
    'lot_crown_shard',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    18,
    'take'
  );

  cases.push({
    caseId: 'last_item_contention_race',
    input: { initialQty: 1 },
    expected: {
      concurrentDenyReason: concurrentDeny.reason,
      winnerOk: winner.ok,
      staleRevDenyReason: staleRevDeny.reason,
      emptyStockDenyReason: emptyStockDeny.reason,
      totalConserved: s4.totalConservedQty('lot_crown_shard'),
      firstQty: s4.actors.get('actor_first').qtyOf('lot_crown_shard'),
      secondQty: s4.actors.get('actor_second').qtyOf('lot_crown_shard'),
    },
  });

  // 5. Disconnect revocation & expired lease rejection
  const s5 = new AtomicSceneOracle();
  s5.registerPort('port_crate_01', 'storage', 4, 10000);
  s5.registerActor('actor_drop', 4, 10000);
  s5.registerActor('actor_next', 4, 10000);
  s5.seedPortLot('port_crate_01', {
    lotId: 'lot_ingot_iron',
    itemId: 'item_iron_ingot',
    qty: 2,
    unitWeightG: 1000,
    quality01: 0.85,
  });

  const revCrate = s5.ports.get('port_crate_01').inventory.rev;
  const dropLease = s5.reserve('port_crate_01', 'actor_drop', revCrate, 200, 100);
  const revokedList = s5.leases.revokeActorOnDisconnect('actor_drop');
  const commitAfterDisconnect = s5.commit(
    dropLease.lease.lease_id,
    'actor_drop',
    'lot_ingot_iron',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    105,
    'withdraw'
  );

  const expLease = s5.reserve('port_crate_01', 'actor_next', revCrate, 120, 110);
  const commitExpired = s5.commit(
    expLease.lease.lease_id,
    'actor_next',
    'lot_ingot_iron',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    120,
    'withdraw'
  );

  cases.push({
    caseId: 'disconnect_and_expired_lease',
    input: { disconnectTick: 105, expireTick: 120 },
    expected: {
      revokedCount: revokedList.length,
      commitAfterDisconnectReason: commitAfterDisconnect.reason,
      commitExpiredReason: commitExpired.reason,
      totalConserved: s5.totalConservedQty('lot_ingot_iron'),
    },
  });

  // 6. Bad posture, out of range, sweep blocked, weight & capacity limits
  const s6 = new AtomicSceneOracle();
  s6.registerPort('port_table_top', 'surface', 4, 5000);
  s6.registerActor('actor_mira', 1, 1500);
  s6.seedPortLot('port_table_top', {
    lotId: 'lot_ore',
    itemId: 'item_ore',
    qty: 2,
    unitWeightG: 1000,
    quality01: 0.8,
  });
  s6.seedPortLot('port_table_top', {
    lotId: 'lot_gem',
    itemId: 'item_gem',
    qty: 1,
    unitWeightG: 200,
    quality01: 1.0,
  });

  const revTable = s6.ports.get('port_table_top').inventory.rev;
  const lPosture = s6.reserve('port_table_top', 'actor_mira', revTable, 50, 10);
  const badPosture = s6.commit(
    lPosture.lease.lease_id,
    'actor_mira',
    'lot_ore',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Prone' },
    11,
    'take'
  );

  const lRange = s6.reserve('port_table_top', 'actor_mira', revTable, 50, 12);
  const outOfRange = s6.commit(
    lRange.lease.lease_id,
    'actor_mira',
    'lot_ore',
    1,
    'HarvestPortToActor',
    { distanceM: 3.5, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    13,
    'take'
  );

  const lSweep = s6.reserve('port_table_top', 'actor_mira', revTable, 50, 14);
  const sweepBlocked = s6.commit(
    lSweep.lease.lease_id,
    'actor_mira',
    'lot_ore',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: false, posture: 'Crouching' },
    15,
    'take'
  );

  const lWeight = s6.reserve('port_table_top', 'actor_mira', revTable, 50, 16);
  const weightExceeded = s6.commit(
    lWeight.lease.lease_id,
    'actor_mira',
    'lot_ore',
    2,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    17,
    'take'
  );

  const lOk = s6.reserve('port_table_top', 'actor_mira', revTable, 50, 18);
  const okOneOre = s6.commit(
    lOk.lease.lease_id,
    'actor_mira',
    'lot_ore',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    19,
    'take'
  );

  const revTableAfter = s6.ports.get('port_table_top').inventory.rev;
  const lCap = s6.reserve('port_table_top', 'actor_mira', revTableAfter, 50, 20);
  const capExceeded = s6.commit(
    lCap.lease.lease_id,
    'actor_mira',
    'lot_gem',
    1,
    'HarvestPortToActor',
    { distanceM: 1.0, maxReachM: 2.0, sweepClear: true, posture: 'Standing' },
    21,
    'take'
  );

  cases.push({
    caseId: 'posture_range_sweep_weight_capacity',
    input: { actorMaxSlots: 1, actorMaxWeightG: 1500 },
    expected: {
      badPostureReason: badPosture.reason,
      outOfRangeReason: outOfRange.reason,
      sweepBlockedReason: sweepBlocked.reason,
      weightExceededReason: weightExceeded.reason,
      okOneOre: okOneOre.ok,
      capacityExceededReason: capExceeded.reason,
      conservedOre: s6.totalConservedQty('lot_ore'),
      conservedGem: s6.totalConservedQty('lot_gem'),
      activeLeasesAfter: s6.leases.activeByPort.size,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'atomic_302a',
    status: 'recorded',
    version: 1,
    cases,
  };
  const canonicalPayload = JSON.stringify(body);
  return {
    ...body,
    sha256: sha256Hex(canonicalPayload),
  };
}

export function verify302aFixture(fixtureObj) {
  const fresh = record302aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'atomic_302a');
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

if (process.env.SEED_RECORD_302A === '1') {
  const payload = `${JSON.stringify(record302aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('302A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-302a-'));
  try {
    const rec1 = `${JSON.stringify(record302aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record302aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/302a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 302a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify302aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('302A AtomicSpec.js 20-port oracle parity and Rust source static guardrails', () => {
  // 1. AtomicSpec.js must expose exactly the 20 canonical port kinds.
  const specKinds = Object.keys(portVerbs);
  assert.deepEqual(specKinds, CANONICAL_PORT_KINDS);
  assert.equal(specKinds.length, 20);
  assert.equal(forbidsItemPlacement('seat'), true);
  assert.equal(forbidsItemPlacement('rest'), true);

  // 2. Rust atomic.rs must define all 20 port kinds, canonical verbs, and forbids_item_placement.
  const atomicRs = fs.readFileSync(
    path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'atomic.rs'),
    'utf8'
  );
  assert.ok(atomicRs.includes('pub fn forbids_item_placement(&self) -> bool'));
  assert.ok(atomicRs.includes('pub fn canonical_verbs(&self)'));
  for (const kind of CANONICAL_PORT_KINDS) {
    const verbsList = portVerbs[kind].map((v) => `"${v}"`).join(', ');
    assert.ok(
      atomicRs.includes(`("${kind}", &[${verbsList}])`),
      `atomic.rs must map canonical verbs for ${kind}: [${verbsList}]`
    );
  }

  // 3. Static safety check across all 4 Seat 302A Rust source files.
  const srcFiles = ['atomic.rs', 'leases.rs', 'inventory.rs', 'atomic_scene.rs'];
  for (const name of srcFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', name), 'utf8');
    assert.equal(/\.unwrap\s*\(/.test(content), false, `${name} must not call .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(content), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(content), false, `${name} must not use unsafe`);
    assert.equal(/std::time/.test(content), false, `${name} must not use std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${name} must not contain spaced middle dot`);
  }

  // 4. Verify all scenario invariants in the recorded oracle.
  const fixture = record302aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const ports = byId.get('all_20_port_classes_and_verbs');
  assert.equal(ports.count, 20);
  assert.equal(ports.seatForbidsItem, true);
  assert.equal(ports.restForbidsItem, true);

  const hp = byId.get('harvest_and_place_with_conservation');
  assert.equal(hp.totalConserved, 5);
  assert.equal(hp.harvestTransfer.qty, 3);
  assert.equal(hp.placeTransfer.qty, 2);
  assert.equal(hp.activeLeasesAfter, 0);

  const sr = byId.get('seat_and_rest_forbid_item_placement');
  assert.equal(sr.seatRejectReason, 'SeatAnchorForbidsItem');
  assert.equal(sr.restRejectReason, 'SeatAnchorForbidsItem');
  assert.equal(sr.actorStillHasLantern, 1);

  const race = byId.get('last_item_contention_race');
  assert.equal(race.concurrentDenyReason, 'AlreadyLeased');
  assert.equal(race.winnerOk, true);
  assert.equal(race.staleRevDenyReason, 'RevisionMismatch');
  assert.equal(race.emptyStockDenyReason, 'InsufficientStock');
  assert.equal(race.totalConserved, 1);

  const disc = byId.get('disconnect_and_expired_lease');
  assert.equal(disc.revokedCount, 1);
  assert.equal(disc.commitAfterDisconnectReason, 'Disconnected');
  assert.equal(disc.commitExpiredReason, 'LeaseExpired');
  assert.equal(disc.totalConserved, 2);

  const guards = byId.get('posture_range_sweep_weight_capacity');
  assert.equal(guards.badPostureReason, 'BadPosture');
  assert.equal(guards.outOfRangeReason, 'OutOfRange');
  assert.equal(guards.sweepBlockedReason, 'SweepBlocked');
  assert.equal(guards.weightExceededReason, 'WeightExceeded');
  assert.equal(guards.okOneOre, true);
  assert.equal(guards.capacityExceededReason, 'CapacityExceeded');
  assert.equal(guards.conservedOre, 2);
  assert.equal(guards.conservedGem, 1);
});

test('302A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record302aFixture();
  const target = tampered.cases.find((c) => c.caseId === 'last_item_contention_race');
  assert.ok(target, 'expected last_item_contention_race case');
  target.expected.totalConserved = 2;
  assert.throws(() => verify302aFixture(tampered));
});
