import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '317a.json');
const BASELINE_SHA = 'befe693d8189ef45479a8b4b3a014020cbc8e0f8';
const WORLD_CHECKPOINT_SCHEMA_VERSION = 1;
const SIM_LOG_GENESIS_HASH = 'simlog_v1_000000000000000000000000';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function canonicalStringify(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalStringify(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalStringify(value[k])}`).join(',')}}`;
}

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeEntity(entityId, regionId, items, delayedCastTick = null) {
  return {
    entity_id: entityId,
    origin_region: regionId,
    current_region: regionId,
    items: items.map(([item_id, qty, weight_g]) => ({ item_id, qty, weight_g })),
    active_leases: [`lease_${entityId}`],
    delayed_cast_tick: delayedCastTick,
  };
}

class RegionTransferLedger {
  constructor() {
    this.regions = new Map();
    this.outbox = new Map();
    this.inbox = new Map();
    this.channelOutboxSeq = new Map();
    this.channelInboxSeq = new Map();
    this.committedIds = new Set();
    this.consequences = [];
  }

  registerRegion(regionId) {
    if (!regionId || !regionId.trim()) return { ok: false, error: 'EmptyIdentifier' };
    if (!this.regions.has(regionId)) this.regions.set(regionId, new Map());
    return { ok: true };
  }

  locateEntity(entityId) {
    for (const [regionId, bucket] of this.regions.entries()) {
      if (bucket.has(entityId)) return regionId;
    }
    return null;
  }

  placeEntity(regionId, entity) {
    if (!this.regions.has(regionId)) return { ok: false, error: 'UnknownRegion' };
    if (this.locateEntity(entity.entity_id) !== null) {
      return { ok: false, error: 'DuplicateOwnership' };
    }
    const copy = clone(entity);
    copy.current_region = regionId;
    this.regions.get(regionId).set(copy.entity_id, copy);
    return { ok: true };
  }

  isInFlight(entityId) {
    for (const env of this.outbox.values()) {
      if (env.entity.entity_id === entityId) return true;
    }
    for (const env of this.inbox.values()) {
      if (env.entity.entity_id === entityId) return true;
    }
    return false;
  }

  stageOutbox(entityId, fromRegion, toRegion, eventTick) {
    if (fromRegion === toRegion) return { ok: false, error: 'SameRegion' };
    if (!this.regions.has(fromRegion) || !this.regions.has(toRegion)) {
      return { ok: false, error: 'UnknownRegion' };
    }
    if (this.isInFlight(entityId)) return { ok: false, error: 'AlreadyInFlight' };
    const bucket = this.regions.get(fromRegion);
    if (!bucket.has(entityId)) return { ok: false, error: 'UnknownEntity' };

    const channelKey = `${fromRegion}->${toRegion}`;
    const seq = (this.channelOutboxSeq.get(channelKey) || 0) + 1;
    this.channelOutboxSeq.set(channelKey, seq);

    const transferId = `${fromRegion}->${toRegion}#${seq}`;
    const env = {
      transfer_id: transferId,
      from_region: fromRegion,
      to_region: toRegion,
      seq,
      event_tick: eventTick,
      entity: clone(bucket.get(entityId)),
      phase: 'StagedOutbox',
    };
    this.outbox.set(transferId, env);
    return { ok: true, envelope: clone(env) };
  }

  dispatchToInbox(transferId) {
    const env = this.outbox.get(transferId);
    if (!env) return { ok: false, error: 'UnknownTransfer' };
    if (env.phase !== 'StagedOutbox') return { ok: false, error: 'InvalidPhase' };

    const src = this.regions.get(env.from_region);
    if (!src || !src.has(env.entity.entity_id)) {
      return { ok: false, error: 'UnknownEntity' };
    }
    src.delete(env.entity.entity_id);
    this.outbox.delete(transferId);
    env.phase = 'InTransit';
    this.inbox.set(transferId, env);
    return { ok: true, envelope: clone(env) };
  }

  commitInbox(transferId, ticksPerDay) {
    if (this.committedIds.has(transferId)) {
      return { ok: false, error: 'DuplicateEnvelope' };
    }
    const env = this.inbox.get(transferId);
    if (!env) return { ok: false, error: 'UnknownTransfer' };
    const channelKey = `${env.from_region}->${env.to_region}`;
    const expectedSeq = (this.channelInboxSeq.get(channelKey) || 0) + 1;
    if (env.seq !== expectedSeq) {
      return {
        ok: false,
        error: 'SequenceMismatch',
        expected_seq: expectedSeq,
        got_seq: env.seq,
      };
    }

    this.inbox.delete(transferId);
    env.entity.current_region = env.to_region;
    this.regions.get(env.to_region).set(env.entity.entity_id, clone(env.entity));
    this.channelInboxSeq.set(channelKey, env.seq);
    this.committedIds.add(transferId);
    env.phase = 'Committed';

    const dayIndex = ticksPerDay > 0 ? Math.floor(env.event_tick / ticksPerDay) : 0;
    this.consequences.push({
      event_tick: env.event_tick,
      day_index: dayIndex,
      region_id: env.to_region,
      entity_id: env.entity.entity_id,
      kind: 'region_arrival',
      seq: env.seq,
    });
    return { ok: true, envelope: clone(env) };
  }

  recoverAfterPowerLoss(ticksPerDay) {
    const rolledBack = this.outbox.size;
    this.outbox.clear();

    const pendingInbox = Array.from(this.inbox.values()).sort(
      (a, b) =>
        a.from_region.localeCompare(b.from_region) ||
        a.to_region.localeCompare(b.to_region) ||
        a.seq - b.seq
    );
    let completed = 0;
    for (const env of pendingInbox) {
      const res = this.commitInbox(env.transfer_id, ticksPerDay);
      if (res.ok) completed += 1;
    }
    return { rolled_back_pre_commit: rolledBack, completed_post_commit: completed };
  }

  inFlightCount() {
    return this.outbox.size + this.inbox.size;
  }

  channelWatermarks() {
    const out = {};
    for (const key of Array.from(this.channelInboxSeq.keys()).sort()) {
      out[key] = this.channelInboxSeq.get(key);
    }
    return out;
  }

  orderedDayConsequences() {
    return clone(this.consequences).sort(
      (a, b) =>
        a.event_tick - b.event_tick ||
        a.day_index - b.day_index ||
        a.region_id.localeCompare(b.region_id) ||
        a.entity_id.localeCompare(b.entity_id) ||
        a.seq - b.seq
    );
  }

  verifySingleOwnership() {
    const seenEntities = new Set();
    const seenItems = new Set();
    let totalItemQty = 0;
    let totalWeightG = 0;

    const inspect = (entity) => {
      if (seenEntities.has(entity.entity_id)) {
        return { ok: false, error: 'DuplicateOwnership', entity_id: entity.entity_id };
      }
      seenEntities.add(entity.entity_id);
      for (const item of entity.items) {
        if (seenItems.has(item.item_id)) {
          return { ok: false, error: 'DuplicateItemOwnership', item_id: item.item_id };
        }
        seenItems.add(item.item_id);
        totalItemQty += item.qty;
        totalWeightG += item.weight_g;
      }
      return { ok: true };
    };

    for (const bucket of this.regions.values()) {
      for (const entity of bucket.values()) {
        const res = inspect(entity);
        if (!res.ok) return res;
      }
    }
    for (const env of this.inbox.values()) {
      const res = inspect(env.entity);
      if (!res.ok) return res;
    }

    return {
      ok: true,
      audit: {
        total_entities: seenEntities.size,
        total_items: seenItems.size,
        total_item_qty: totalItemQty,
        total_weight_g: totalWeightG,
        in_flight_count: this.inFlightCount(),
      },
    };
  }
}

function computeCheckpointDigest(cp) {
  const payload = clone(cp);
  payload.digest = '';
  return `cp_v1_${sha256Hex(canonicalStringify(payload)).slice(0, 24)}`;
}

function barrier(state, tick) {
  if (tick < state.last_barrier_tick) {
    return { ok: false, error: 'NonMonotonicTick' };
  }
  const inFlight = state.transfer_ledger.inFlightCount();
  if (inFlight > 0) {
    return { ok: false, error: 'UncommittedTransferInFlight', count: inFlight };
  }
  const cp = {
    schema_version: WORLD_CHECKPOINT_SCHEMA_VERSION,
    tick,
    epoch: state.epoch,
    digest: '',
    regions: clone(state.regions).sort((a, b) => a.region_id.localeCompare(b.region_id)),
    fluid_in_transit: clone(state.fluid_in_transit).sort(
      (a, b) => a.arrival_tick - b.arrival_tick || a.channel_id.localeCompare(b.channel_id)
    ),
    delayed_casts: clone(state.delayed_casts).sort(
      (a, b) => a.trigger_tick - b.trigger_tick || a.cast_id.localeCompare(b.cast_id)
    ),
    combats: clone(state.combats).sort((a, b) => a.encounter_id.localeCompare(b.encounter_id)),
    relationships: clone(state.relationships).sort(
      (a, b) => a.actor_a.localeCompare(b.actor_a) || a.actor_b.localeCompare(b.actor_b)
    ),
    commodities: clone(state.commodities).sort(
      (a, b) => a.region_id.localeCompare(b.region_id) || a.item_id.localeCompare(b.item_id)
    ),
    leases: clone(state.leases).sort((a, b) => a.lease_id - b.lease_id),
    rng: clone(state.rng),
    channel_watermarks: state.transfer_ledger.channelWatermarks(),
    private_lanes: clone(state.private_lanes),
  };
  cp.digest = computeCheckpointDigest(cp);
  return { ok: true, checkpoint: cp };
}

function verifyCheckpoint(cp) {
  if (cp.schema_version !== WORLD_CHECKPOINT_SCHEMA_VERSION) {
    return { ok: false, error: 'IncompatibleSchema' };
  }
  const expected = computeCheckpointDigest(cp);
  if (expected !== cp.digest) {
    return { ok: false, error: 'DigestMismatch', expected, actual: cp.digest };
  }
  return { ok: true };
}

function restorePrivateLane(cp, actorId) {
  const verified = verifyCheckpoint(cp);
  if (!verified.ok) return verified;
  const entries = (cp.private_lanes[actorId] || []).filter((e) => e.actor_id === actorId);
  return { ok: true, entries };
}

function computeSimLogHash(entry) {
  const canonical = [
    'simlog:v1',
    entry.seq,
    entry.tick,
    entry.priority,
    entry.domain,
    entry.entity_id,
    entry.kind,
    entry.audience,
    entry.payload_json,
    entry.prev_hash,
  ].join('|');
  return `simlog_v1_${sha256Hex(canonical).slice(0, 24)}`;
}

class SimLog {
  constructor() {
    this.entries = [];
    this.head_hash = SIM_LOG_GENESIS_HASH;
    this.last_seq = 0;
    this.last_tick = 0;
  }

  append(tick, priority, domain, entityId, kind, audience, payloadJson) {
    if (tick < this.last_tick) return { ok: false, error: 'NonMonotonicTick' };
    const seq = this.last_seq + 1;
    const entry = {
      seq,
      tick,
      priority,
      domain,
      entity_id: entityId,
      kind,
      audience,
      payload_json: payloadJson,
      prev_hash: this.head_hash,
      entry_hash: '',
    };
    entry.entry_hash = computeSimLogHash(entry);
    this.entries.push(entry);
    this.head_hash = entry.entry_hash;
    this.last_seq = seq;
    this.last_tick = tick;
    return { ok: true, entry };
  }

  verifyChain() {
    let expectedPrev = SIM_LOG_GENESIS_HASH;
    for (let i = 0; i < this.entries.length; i += 1) {
      const e = this.entries[i];
      if (e.seq !== i + 1) return { ok: false, error: 'NonMonotonicSeq' };
      if (e.prev_hash !== expectedPrev) return { ok: false, error: 'ChainHashMismatch', seq: e.seq };
      const computed = computeSimLogHash(e);
      if (computed !== e.entry_hash) return { ok: false, error: 'ChainHashMismatch', seq: e.seq };
      expectedPrev = e.entry_hash;
    }
    return { ok: true, head_hash: expectedPrev };
  }

  entriesForAudience(targetAudience) {
    return this.entries.filter((e) => {
      if (targetAudience === 'host') return true;
      if (targetAudience === 'public') return e.audience === 'public';
      return e.audience === 'public' || e.audience === targetAudience;
    });
  }
}

function verifyReplay(expectedLog, replayedLog) {
  const c1 = expectedLog.verifyChain();
  if (!c1.ok) return c1;
  const c2 = replayedLog.verifyChain();
  if (!c2.ok) return c2;
  if (expectedLog.entries.length !== replayedLog.entries.length) {
    return {
      ok: false,
      error: 'MissingEvent',
      expected_len: expectedLog.entries.length,
      actual_len: replayedLog.entries.length,
    };
  }
  for (let i = 0; i < expectedLog.entries.length; i += 1) {
    if (expectedLog.entries[i].entry_hash !== replayedLog.entries[i].entry_hash) {
      return { ok: false, error: 'ReplayDivergence', seq: expectedLog.entries[i].seq };
    }
  }
  return { ok: true, head_hash: c2.head_hash };
}

function runScenarioSuite() {
  // 1. Atomic transfer + duplicate envelope + single ownership
  const ledger = new RegionTransferLedger();
  ledger.registerRegion('ashford');
  ledger.registerRegion('cinder_pass');
  ledger.placeEntity(
    'ashford',
    makeEntity('hero_01', 'ashford', [['cinder_blade', 1, 1400], ['healing_draught', 3, 450]], 1500)
  );
  const s1 = ledger.stageOutbox('hero_01', 'ashford', 'cinder_pass', 1438);
  const dupStage = ledger.stageOutbox('hero_01', 'ashford', 'cinder_pass', 1439);
  const d1 = ledger.dispatchToInbox(s1.envelope.transfer_id);
  const transitAudit = ledger.verifySingleOwnership();
  const c1 = ledger.commitInbox(s1.envelope.transfer_id, 1440);
  const dupCommit = ledger.commitInbox(s1.envelope.transfer_id, 1440);
  const postAudit = ledger.verifySingleOwnership();

  // 2. Paired sequence mismatch
  const seqLedger = new RegionTransferLedger();
  seqLedger.registerRegion('north_gate');
  seqLedger.registerRegion('south_gate');
  seqLedger.placeEntity('north_gate', makeEntity('scout_a', 'north_gate', [['torch_a', 1, 200]]));
  seqLedger.placeEntity('north_gate', makeEntity('scout_b', 'north_gate', [['torch_b', 1, 200]]));
  const e1 = seqLedger.stageOutbox('scout_a', 'north_gate', 'south_gate', 50);
  const e2 = seqLedger.stageOutbox('scout_b', 'north_gate', 'south_gate', 51);
  seqLedger.dispatchToInbox(e1.envelope.transfer_id);
  seqLedger.dispatchToInbox(e2.envelope.transfer_id);
  const outOfOrder = seqLedger.commitInbox(e2.envelope.transfer_id, 1440);

  // 3. Pre-commit & post-commit power-loss recovery
  const powerLedger = new RegionTransferLedger();
  powerLedger.registerRegion('ember_hold');
  powerLedger.registerRegion('iron_fen');
  powerLedger.placeEntity('ember_hold', makeEntity('caravan_pre', 'ember_hold', [['salt_crate', 5, 5000]]));
  powerLedger.placeEntity('ember_hold', makeEntity('caravan_post', 'ember_hold', [['oil_cask', 2, 3200]], 2900));
  const pPost = powerLedger.stageOutbox('caravan_post', 'ember_hold', 'iron_fen', 2875);
  powerLedger.dispatchToInbox(pPost.envelope.transfer_id);
  powerLedger.stageOutbox('caravan_pre', 'ember_hold', 'iron_fen', 2876);
  const recovery = powerLedger.recoverAfterPowerLoss(1440);
  const powerAudit = powerLedger.verifySingleOwnership();

  // 4. Cross-day event-time consequence ordering
  const dayLedger = new RegionTransferLedger();
  dayLedger.registerRegion('valley');
  dayLedger.registerRegion('citadel');
  dayLedger.registerRegion('marsh');
  dayLedger.placeEntity('valley', makeEntity('late_arriver', 'valley', [['relic_1', 1, 300]]));
  dayLedger.placeEntity('marsh', makeEntity('early_arriver', 'marsh', [['relic_2', 1, 300]]));
  const late = dayLedger.stageOutbox('late_arriver', 'valley', 'citadel', 1445);
  dayLedger.dispatchToInbox(late.envelope.transfer_id);
  dayLedger.commitInbox(late.envelope.transfer_id, 1440);
  const early = dayLedger.stageOutbox('early_arriver', 'marsh', 'citadel', 1438);
  dayLedger.dispatchToInbox(early.envelope.transfer_id);
  dayLedger.commitInbox(early.envelope.transfer_id, 1440);
  const orderedConsequences = dayLedger.orderedDayConsequences();

  // 5. Unified checkpoint barrier (reject half-tx, commit cleanly, isolate private lane, reject tamper)
  const cpLedger = new RegionTransferLedger();
  cpLedger.registerRegion('ashford');
  cpLedger.registerRegion('cinder_pass');
  cpLedger.placeEntity('ashford', makeEntity('mage_01', 'ashford', [['staff_01', 1, 900]], 1500));
  const mStage = cpLedger.stageOutbox('mage_01', 'ashford', 'cinder_pass', 1440);

  const worldState = {
    epoch: 3,
    last_barrier_tick: 1000,
    regions: [
      { region_id: 'ashford', is_active: true, revision: 5, dormant_state: null, entity_ids: [] },
      { region_id: 'cinder_pass', is_active: false, revision: 2, dormant_state: { region_id: 'cinder_pass', last_active_tick: 900, supply_pressure01: 0, camp_hunger01: 0, days_elapsed: 0 }, entity_ids: ['mage_01'] },
    ],
    fluid_in_transit: [{ channel_id: 'aqueduct_north', from_region: 'ashford', to_region: 'cinder_pass', mass_mg: 250000, arrival_tick: 1460 }],
    delayed_casts: [{ cast_id: 'cast_meteor_01', caster_id: 'mage_01', spell_id: 'cinder_meteor', region_id: 'cinder_pass', trigger_tick: 1500, cancelled: false }],
    combats: [{ encounter_id: 'enc_bridge', region_id: 'cinder_pass', round: 2, active: true }],
    relationships: [{ actor_a: 'mage_01', actor_b: 'warden_kael', affinity: 35 }],
    commodities: [{ region_id: 'ashford', item_id: 'iron_ingot', stock: 48, unit_price_minor: 120 }],
    leases: [{ lease_id: 9, port_id: 'forge_anvil_01', actor_id: 'mage_01', expires_tick: 1520 }],
    rng: { world_seed: 987654321, stream_cursors: { combat: 42, weather: 17 } },
    transfer_ledger: cpLedger,
    private_lanes: {
      mage_01: [{ actor_id: 'mage_01', seq: 1, tick: 1440, event_kind: 'delayed_cast_primed', payload_digest: 'dig_mage_01' }],
      rogue_02: [{ actor_id: 'rogue_02', seq: 1, tick: 1440, event_kind: 'secret_stash_note', payload_digest: 'dig_rogue_02' }],
    },
  };
  const halfTxBarrier = barrier(worldState, 1445);
  cpLedger.dispatchToInbox(mStage.envelope.transfer_id);
  cpLedger.commitInbox(mStage.envelope.transfer_id, 1440);
  const cleanBarrier = barrier(worldState, 1445);
  const restoredMageLane = restorePrivateLane(cleanBarrier.checkpoint, 'mage_01');
  const tamperedCp = clone(cleanBarrier.checkpoint);
  tamperedCp.fluid_in_transit[0].mass_mg += 1;
  const tamperedCpResult = verifyCheckpoint(tamperedCp);

  // 6. SimLog hash chain + audience isolation + replay tamper detection
  const logA = new SimLog();
  const logB = new SimLog();
  const rawEvents = [
    [1438, 10, 'transfer', 'mage_01', 'outbox_staged', 'public', '{"from":"ashford","to":"cinder_pass","seq":1}'],
    [1440, 5, 'spell', 'mage_01', 'delayed_cast_primed', 'private:mage_01', '{"spell":"cinder_meteor","trigger_tick":1500}'],
    [1440, 20, 'stealth', 'rogue_02', 'stash_accessed', 'private:rogue_02', '{"stash":"crypt_04"}'],
    [1445, 1, 'checkpoint', 'world', 'barrier_committed', 'host', '{"tick":1445}'],
  ];
  for (const ev of rawEvents) {
    logA.append(...ev);
    logB.append(...ev);
  }
  const replayOk = verifyReplay(logA, logB);
  const mageLogView = logA.entriesForAudience('private:mage_01').map((e) => e.kind);
  const truncatedLog = new SimLog();
  truncatedLog.entries = clone(logB.entries.slice(0, -1));
  const replayMissing = verifyReplay(logA, truncatedLog);
  const tamperedLog = new SimLog();
  tamperedLog.entries = clone(logB.entries);
  tamperedLog.entries[0].payload_json = '{"from":"ashford","to":"cinder_pass","seq":999}';
  const tamperedChain = tamperedLog.verifyChain();

  return {
    atomic_transfer: {
      staged_seq: s1.envelope.seq,
      dup_stage_error: dupStage.error,
      transit_audit: transitAudit.audit,
      committed_region: ledger.locateEntity('hero_01'),
      dup_commit_error: dupCommit.error,
      post_audit: postAudit.audit,
    },
    paired_sequence: {
      out_of_order_error: outOfOrder.error,
      expected_seq: outOfOrder.expected_seq,
      got_seq: outOfOrder.got_seq,
    },
    power_loss_recovery: {
      summary: recovery,
      caravan_pre_region: powerLedger.locateEntity('caravan_pre'),
      caravan_post_region: powerLedger.locateEntity('caravan_post'),
      audit: powerAudit.audit,
    },
    cross_day_ordering: {
      ordered_entities: orderedConsequences.map((c) => `${c.entity_id}@${c.event_tick}:d${c.day_index}`),
    },
    checkpoint_barrier: {
      half_tx_error: halfTxBarrier.error,
      clean_digest: cleanBarrier.checkpoint.digest,
      fluid_mass_mg: cleanBarrier.checkpoint.fluid_in_transit[0].mass_mg,
      delayed_cast_tick: cleanBarrier.checkpoint.delayed_casts[0].trigger_tick,
      restored_mage_lane_kinds: restoredMageLane.entries.map((e) => e.event_kind),
      tampered_error: tamperedCpResult.error,
    },
    sim_log: {
      head_hash: replayOk.head_hash,
      mage_visible_kinds: mageLogView,
      missing_event_error: replayMissing.error,
      tampered_chain_error: tamperedChain.error,
    },
  };
}

function buildFixture() {
  const results = runScenarioSuite();
  const payload = {
    ticket: '317A',
    module: 'region_transfer_checkpoint_317a',
    baseline_sha: BASELINE_SHA,
    results,
  };
  const sha256 = sha256Hex(canonicalStringify(payload));
  return { ...payload, sha256 };
}

function verifyFixtureObject(fixture) {
  assert.equal(fixture.ticket, '317A');
  assert.equal(fixture.baseline_sha, BASELINE_SHA);
  const { sha256, ...rest } = fixture;
  const computed = sha256Hex(canonicalStringify(rest));
  assert.equal(computed, sha256, 'fixture sha256 mismatch');
  const live = buildFixture();
  assert.equal(live.sha256, fixture.sha256, 'live simulation diverged from recorded fixture');
}

if (process.env.SEED_RECORD_317A === '1') {
  const recorded = buildFixture();
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, `${JSON.stringify(recorded, null, 2)}\n`, 'utf8');
}

test('317A deterministic native fixture matches live execution and double-record sha256', () => {
  assert.ok(fs.existsSync(FIXTURE_PATH), `Missing fixture at ${FIXTURE_PATH}`);
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  verifyFixtureObject(fixture);

  const run1 = buildFixture();
  const run2 = buildFixture();
  assert.equal(run1.sha256, run2.sha256);
});

test('317A invariants: atomic ownership, power-loss recovery, event-time ordering, zero half-tx, and private lane isolation', () => {
  const { results } = buildFixture();
  assert.equal(results.atomic_transfer.dup_stage_error, 'AlreadyInFlight');
  assert.equal(results.atomic_transfer.dup_commit_error, 'DuplicateEnvelope');
  assert.equal(results.atomic_transfer.committed_region, 'cinder_pass');
  assert.equal(results.atomic_transfer.transit_audit.total_item_qty, 4);
  assert.equal(results.atomic_transfer.post_audit.total_item_qty, 4);

  assert.equal(results.paired_sequence.out_of_order_error, 'SequenceMismatch');
  assert.equal(results.paired_sequence.expected_seq, 1);
  assert.equal(results.paired_sequence.got_seq, 2);

  assert.deepEqual(results.power_loss_recovery.summary, {
    rolled_back_pre_commit: 1,
    completed_post_commit: 1,
  });
  assert.equal(results.power_loss_recovery.caravan_pre_region, 'ember_hold');
  assert.equal(results.power_loss_recovery.caravan_post_region, 'iron_fen');
  assert.equal(results.power_loss_recovery.audit.total_item_qty, 7);

  assert.deepEqual(results.cross_day_ordering.ordered_entities, [
    'early_arriver@1438:d0',
    'late_arriver@1445:d1',
  ]);

  assert.equal(results.checkpoint_barrier.half_tx_error, 'UncommittedTransferInFlight');
  assert.equal(results.checkpoint_barrier.fluid_mass_mg, 250000);
  assert.equal(results.checkpoint_barrier.delayed_cast_tick, 1500);
  assert.deepEqual(results.checkpoint_barrier.restored_mage_lane_kinds, ['delayed_cast_primed']);
  assert.equal(results.checkpoint_barrier.tampered_error, 'DigestMismatch');

  assert.deepEqual(results.sim_log.mage_visible_kinds, ['outbox_staged', 'delayed_cast_primed']);
  assert.equal(results.sim_log.missing_event_error, 'MissingEvent');
  assert.equal(results.sim_log.tampered_chain_error, 'ChainHashMismatch');
});

test('317A negative tamper test: mutating fixture payload MUST fail verification', () => {
  const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, 'utf8'));
  const tampered = clone(fixture);
  tampered.results.checkpoint_barrier.fluid_mass_mg += 1;

  const tmpPath = path.join(os.tmpdir(), `seed-317a-tamper-${process.pid}.json`);
  fs.writeFileSync(tmpPath, JSON.stringify(tampered), 'utf8');
  try {
    const loaded = JSON.parse(fs.readFileSync(tmpPath, 'utf8'));
    assert.throws(() => verifyFixtureObject(loaded), /sha256 mismatch/);
  } finally {
    fs.unlinkSync(tmpPath);
  }
});
