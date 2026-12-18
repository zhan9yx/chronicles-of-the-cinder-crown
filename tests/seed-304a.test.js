import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const FIXTURE_PATH = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '304a.json');
const BASELINE_SHA = '65783083a067b7a82284d7e97d939f4ccb3e4e38';

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function sortedKeys(obj) {
  return Object.keys(obj).sort();
}

function memoryKeyId(k) {
  return `${k.world}::${k.owner}::${k.target}::${k.event}`;
}

function isDirectVisibility(vis) {
  return vis === 'DirectSight' || vis === 'DirectHearing';
}

class MemoryStoreOracle {
  constructor() {
    this.entries = {};
    this.by_owner = {};
    this.by_event_root = {};
    this.savepoints = [];
  }

  recordWitness(key, evidence, ctx) {
    if (!ctx.observer_alive) return { ok: false, error: 'DeadObserver' };
    if (
      ctx.observer_world !== ctx.event_world ||
      key.world !== ctx.event_world ||
      evidence.visibility === 'CrossWorld'
    ) {
      return { ok: false, error: 'CrossWorld' };
    }
    if (ctx.source_secret || evidence.visibility === 'SecretSource') {
      return { ok: false, error: 'SecretSource' };
    }
    if (!ctx.line_of_sight_clear || evidence.visibility === 'OccludedBehindWall') {
      return { ok: false, error: 'OccludedWall' };
    }
    if (
      !Number.isFinite(evidence.confidence) ||
      evidence.confidence <= 0 ||
      evidence.confidence > 1
    ) {
      return { ok: false, error: 'InvalidConfidence' };
    }

    const id = memoryKeyId(key);
    const old = this.entries[id];
    if (old) {
      const oldRoot = `${old.evidence.origin}::${key.event}`;
      if (this.by_event_root[oldRoot]) {
        this.by_event_root[oldRoot] = this.by_event_root[oldRoot].filter((k) => k !== id);
        if (this.by_event_root[oldRoot].length === 0) delete this.by_event_root[oldRoot];
      }
    }

    const ownerKey = `${key.world}::${key.owner}`;
    if (!this.by_owner[ownerKey]) this.by_owner[ownerKey] = [];
    if (!this.by_owner[ownerKey].includes(id)) {
      this.by_owner[ownerKey].push(id);
      this.by_owner[ownerKey].sort();
    }

    const rootKey = `${evidence.origin}::${key.event}`;
    if (!this.by_event_root[rootKey]) this.by_event_root[rootKey] = [];
    if (!this.by_event_root[rootKey].includes(id)) {
      this.by_event_root[rootKey].push(id);
      this.by_event_root[rootKey].sort();
    }

    this.entries[id] = { key: cloneJson(key), evidence: cloneJson(evidence) };
    return { ok: true };
  }

  decayAndForget(currentTick, halfLifeTicks, forgetThreshold) {
    const toRemove = [];
    for (const id of sortedKeys(this.entries)) {
      const rec = this.entries[id];
      const elapsed = Math.max(0, currentTick - rec.evidence.tick);
      if (halfLifeTicks > 0 && elapsed > 0) {
        const factor = Math.pow(0.5, elapsed / halfLifeTicks);
        rec.evidence.confidence *= factor;
        rec.evidence.tick = currentTick;
      }
      if (!Number.isFinite(rec.evidence.confidence) || rec.evidence.confidence < forgetThreshold) {
        toRemove.push(id);
      }
    }
    for (const id of toRemove) {
      const rec = this.entries[id];
      delete this.entries[id];
      const ownerKey = `${rec.key.world}::${rec.key.owner}`;
      if (this.by_owner[ownerKey]) {
        this.by_owner[ownerKey] = this.by_owner[ownerKey].filter((k) => k !== id);
        if (this.by_owner[ownerKey].length === 0) delete this.by_owner[ownerKey];
      }
      const rootKey = `${rec.evidence.origin}::${rec.key.event}`;
      if (this.by_event_root[rootKey]) {
        this.by_event_root[rootKey] = this.by_event_root[rootKey].filter((k) => k !== id);
        if (this.by_event_root[rootKey].length === 0) delete this.by_event_root[rootKey];
      }
    }
    return toRemove.length;
  }

  pushSavepoint() {
    const idx = this.savepoints.length;
    this.savepoints.push(
      cloneJson({
        entries: this.entries,
        by_owner: this.by_owner,
        by_event_root: this.by_event_root,
      })
    );
    return idx;
  }

  rollbackSavepoint() {
    if (this.savepoints.length === 0) return { ok: false, error: 'NoActiveSavepoint' };
    const snap = this.savepoints.pop();
    this.entries = snap.entries;
    this.by_owner = snap.by_owner;
    this.by_event_root = snap.by_event_root;
    return { ok: true };
  }

  canonicalJson() {
    const entries = sortedKeys(this.entries).map((k) => [k, this.entries[k]]);
    const by_owner = sortedKeys(this.by_owner).map((k) => [k, this.by_owner[k]]);
    const by_event_root = sortedKeys(this.by_event_root).map((k) => [k, this.by_event_root[k]]);
    return JSON.stringify({ entries, by_owner, by_event_root });
  }
}

class RumorNetworkOracle {
  constructor(decayFactor = 0.75, minConfidence = 0.05, maxHops = 8) {
    this.decay_factor = decayFactor;
    this.min_confidence = minConfidence;
    this.max_hops = maxHops;
    this.records = {};
  }

  _key(world, holder, origin, event) {
    return `${world}::${holder}::${origin}::${event}`;
  }

  seedFirsthand(world, event, evidence) {
    if (!isDirectVisibility(evidence.visibility) || evidence.hop !== 0) {
      return { ok: false, error: 'NotFirsthandEvidence' };
    }
    this.records[this._key(world, evidence.observer, evidence.origin, event)] = cloneJson(evidence);
    return { ok: true };
  }

  seedSecondhand(world, holder, event, evidence) {
    this.records[this._key(world, holder, evidence.origin, event)] = cloneJson(evidence);
    return { ok: true };
  }

  relay(world, fromActor, toActor, origin, event, place, tick) {
    const src = this.records[this._key(world, fromActor, origin, event)];
    if (!src) return { ok: false, error: 'SourceEvidenceNotFound' };
    if (fromActor === toActor || toActor === origin) {
      return { ok: true, outcome: 'DeduplicatedSameRoot' };
    }
    if (src.hop >= this.max_hops) {
      return { ok: true, outcome: 'AttenuatedBelowFloor' };
    }
    const nextHop = src.hop + 1;
    const nextConfidence = src.confidence * this.decay_factor;
    if (!Number.isFinite(nextConfidence) || nextConfidence < this.min_confidence) {
      return { ok: true, outcome: 'AttenuatedBelowFloor' };
    }
    const dstKey = this._key(world, toActor, origin, event);
    const existing = this.records[dstKey];
    if (existing && (isDirectVisibility(existing.visibility) || existing.confidence >= nextConfidence)) {
      return { ok: true, outcome: 'DeduplicatedSameRoot' };
    }
    this.records[dstKey] = {
      origin,
      observer: toActor,
      place,
      tick,
      visibility: 'SecondhandRumor',
      confidence: nextConfidence,
      hop: nextHop,
      parent: fromActor,
    };
    return { ok: true, outcome: 'Propagated', hop: nextHop, confidence: nextConfidence };
  }

  correctWithFirsthand(world, holder, event, directEvidence) {
    if (!isDirectVisibility(directEvidence.visibility) || directEvidence.hop !== 0) {
      return { ok: false, error: 'NotFirsthandEvidence' };
    }
    let overridden = 0;
    const prefix = `${world}::${holder}::`;
    const suffix = `::${event}`;
    for (const k of Object.keys(this.records)) {
      if (k.startsWith(prefix) && k.endsWith(suffix) && this.records[k].visibility === 'SecondhandRumor') {
        delete this.records[k];
        overridden += 1;
      }
    }
    this.records[this._key(world, holder, directEvidence.origin, event)] = cloneJson(directEvidence);
    return {
      ok: true,
      overridden_secondhand_count: overridden,
      active_evidence: cloneJson(directEvidence),
    };
  }

  effectiveConfidence(world, holder, event) {
    const prefix = `${world}::${holder}::`;
    const suffix = `::${event}`;
    let best = 0;
    for (const [k, ev] of Object.entries(this.records)) {
      if (k.startsWith(prefix) && k.endsWith(suffix) && ev.confidence > best) {
        best = ev.confidence;
      }
    }
    return best;
  }
}

class RelationshipGraphOracle {
  constructor() {
    this.edges = {};
    this.outgoing_by_owner = {};
    this.incoming_by_target = {};
    this.edges_by_evidence = {};
    this.savepoints = [];
  }

  _key(world, owner, target) {
    return `${world}::${owner}::${target}`;
  }

  _removeSecondary(world, owner, target) {
    const k = this._key(world, owner, target);
    const old = this.edges[k];
    if (!old) return;

    const outKey = `${world}::${owner}`;
    if (this.outgoing_by_owner[outKey]) {
      this.outgoing_by_owner[outKey] = this.outgoing_by_owner[outKey].filter((t) => t !== target);
      if (this.outgoing_by_owner[outKey].length === 0) delete this.outgoing_by_owner[outKey];
    }

    const inKey = `${world}::${target}`;
    if (this.incoming_by_target[inKey]) {
      this.incoming_by_target[inKey] = this.incoming_by_target[inKey].filter((o) => o !== owner);
      if (this.incoming_by_target[inKey].length === 0) delete this.incoming_by_target[inKey];
    }

    for (const evId of old.evidence_ids) {
      if (this.edges_by_evidence[evId]) {
        this.edges_by_evidence[evId] = this.edges_by_evidence[evId].filter((ek) => ek !== k);
        if (this.edges_by_evidence[evId].length === 0) delete this.edges_by_evidence[evId];
      }
    }
  }

  _insertSecondary(world, owner, target, edge) {
    const k = this._key(world, owner, target);
    const outKey = `${world}::${owner}`;
    if (!this.outgoing_by_owner[outKey]) this.outgoing_by_owner[outKey] = [];
    if (!this.outgoing_by_owner[outKey].includes(target)) {
      this.outgoing_by_owner[outKey].push(target);
      this.outgoing_by_owner[outKey].sort();
    }

    const inKey = `${world}::${target}`;
    if (!this.incoming_by_target[inKey]) this.incoming_by_target[inKey] = [];
    if (!this.incoming_by_target[inKey].includes(owner)) {
      this.incoming_by_target[inKey].push(owner);
      this.incoming_by_target[inKey].sort();
    }

    for (const evId of edge.evidence_ids) {
      if (!this.edges_by_evidence[evId]) this.edges_by_evidence[evId] = [];
      if (!this.edges_by_evidence[evId].includes(k)) {
        this.edges_by_evidence[evId].push(k);
        this.edges_by_evidence[evId].sort();
      }
    }
  }

  applyDelta(world, owner, target, dAff, dTrust, dFear, evidenceId, tick) {
    const k = this._key(world, owner, target);
    const prev = this.edges[k] || {
      affinity: 0,
      trust: 0,
      fear: 0,
      evidence_ids: [],
      last_updated_tick: 0,
    };
    const next = {
      affinity: Math.max(-1, Math.min(1, prev.affinity + dAff)),
      trust: Math.max(0, Math.min(1, prev.trust + dTrust)),
      fear: Math.max(0, Math.min(1, prev.fear + dFear)),
      evidence_ids: [...prev.evidence_ids],
      last_updated_tick: tick,
    };
    if (evidenceId && !next.evidence_ids.includes(evidenceId)) {
      next.evidence_ids.push(evidenceId);
    }
    this._removeSecondary(world, owner, target);
    this._insertSecondary(world, owner, target, next);
    this.edges[k] = next;
    return cloneJson(next);
  }

  removeEdge(world, owner, target) {
    const k = this._key(world, owner, target);
    this._removeSecondary(world, owner, target);
    delete this.edges[k];
  }

  pushSavepoint() {
    const idx = this.savepoints.length;
    this.savepoints.push(
      cloneJson({
        edges: this.edges,
        outgoing_by_owner: this.outgoing_by_owner,
        incoming_by_target: this.incoming_by_target,
        edges_by_evidence: this.edges_by_evidence,
      })
    );
    return idx;
  }

  rollbackSavepoint() {
    if (this.savepoints.length === 0) return { ok: false, error: 'NoActiveSavepoint' };
    const snap = this.savepoints.pop();
    this.edges = snap.edges;
    this.outgoing_by_owner = snap.outgoing_by_owner;
    this.incoming_by_target = snap.incoming_by_target;
    this.edges_by_evidence = snap.edges_by_evidence;
    return { ok: true };
  }

  commitSavepoint() {
    if (this.savepoints.length === 0) return { ok: false, error: 'NoActiveSavepoint' };
    this.savepoints.pop();
    return { ok: true };
  }

  canonicalJson() {
    return JSON.stringify({
      edges: sortedKeys(this.edges).map((k) => [k, this.edges[k]]),
      outgoing_by_owner: sortedKeys(this.outgoing_by_owner).map((k) => [k, this.outgoing_by_owner[k]]),
      incoming_by_target: sortedKeys(this.incoming_by_target).map((k) => [k, this.incoming_by_target[k]]),
      edges_by_evidence: sortedKeys(this.edges_by_evidence).map((k) => [k, this.edges_by_evidence[k]]),
    });
  }
}

export function record304aFixture() {
  const cases = [];

  // 1. MemoryStore witness rejection (wall, cross-world, secret, dead, invalid confidence) + decay + LIFO rollback
  const mem = new MemoryStoreOracle();
  const key = { world: 'world_cinder', owner: 'npc_guard', target: 'actor_thief', event: 'vault_theft' };
  const ev = {
    origin: 'npc_guard',
    observer: 'npc_guard',
    place: 'vault_hall',
    tick: 100,
    visibility: 'DirectSight',
    confidence: 0.95,
    hop: 0,
    parent: null,
  };
  const validCtx = {
    observer_world: 'world_cinder',
    event_world: 'world_cinder',
    observer_alive: true,
    line_of_sight_clear: true,
    source_secret: false,
  };

  const rejWall = mem.recordWitness(key, ev, { ...validCtx, line_of_sight_clear: false });
  const rejCross = mem.recordWitness(key, ev, { ...validCtx, observer_world: 'world_ashen_echo' });
  const rejSecret = mem.recordWitness(key, ev, { ...validCtx, source_secret: true });
  const rejDead = mem.recordWitness(key, ev, { ...validCtx, observer_alive: false });
  const rejConf = mem.recordWitness(key, { ...ev, confidence: 0.0 }, validCtx);
  const countAfterRejects = Object.keys(mem.entries).length;

  const okWitness = mem.recordWitness(key, ev, validCtx);
  const weakKey = { world: 'world_cinder', owner: 'npc_guard', target: 'actor_thief', event: 'dropped_coin' };
  mem.recordWitness(weakKey, { ...ev, tick: 100, confidence: 0.2 }, validCtx);

  const memSnapBefore = mem.canonicalJson();
  mem.pushSavepoint();
  const forgottenCount = mem.decayAndForget(200, 100, 0.15);
  const countAfterDecay = Object.keys(mem.entries).length;
  mem.rollbackSavepoint();
  const memRollbackExact = mem.canonicalJson() === memSnapBefore;

  cases.push({
    caseId: 'memory_witness_rejection_and_decay_rollback',
    input: { world: 'world_cinder', event: 'vault_theft', decayTick: 200, halfLifeTicks: 100, threshold: 0.15 },
    expected: {
      occludedWallError: rejWall.error,
      crossWorldError: rejCross.error,
      secretSourceError: rejSecret.error,
      deadObserverError: rejDead.error,
      invalidConfidenceError: rejConf.error,
      zeroFabricatedWitnesses: countAfterRejects === 0,
      validWitnessOk: okWitness.ok,
      forgottenAfterDecay: forgottenCount,
      remainingAfterDecay: countAfterDecay,
      rollbackBitForBitParity: memRollbackExact,
    },
  });

  // 2. RumorNetwork A -> B -> C -> A feedback loop zero self-amplification + hop attenuation
  const net = new RumorNetworkOracle(0.75, 0.05, 8);
  net.seedFirsthand('world_cinder', 'gate_sabotage', {
    origin: 'actor_a',
    observer: 'actor_a',
    place: 'north_gate',
    tick: 10,
    visibility: 'DirectSight',
    confidence: 0.875,
    hop: 0,
    parent: null,
  });
  const ab = net.relay('world_cinder', 'actor_a', 'actor_b', 'actor_a', 'gate_sabotage', 'tavern', 20);
  const bc = net.relay('world_cinder', 'actor_b', 'actor_c', 'actor_a', 'gate_sabotage', 'plaza', 30);
  const ca = net.relay('world_cinder', 'actor_c', 'actor_a', 'actor_a', 'gate_sabotage', 'north_gate', 40);
  const cb = net.relay('world_cinder', 'actor_c', 'actor_b', 'actor_a', 'gate_sabotage', 'tavern', 45);

  cases.push({
    caseId: 'rumor_abc_loop_zero_self_amplification_and_hop_attenuation',
    input: { decayFactor: 0.75, initialConfidence: 0.875, chain: ['actor_a', 'actor_b', 'actor_c', 'actor_a'] },
    expected: {
      abOutcome: ab.outcome,
      abHop: ab.hop,
      abConfidence: ab.confidence,
      bcOutcome: bc.outcome,
      bcHop: bc.hop,
      bcConfidence: bc.confidence,
      caLoopOutcome: ca.outcome,
      cbEchoOutcome: cb.outcome,
      actorAConfidenceAfterLoop: net.effectiveConfidence('world_cinder', 'actor_a', 'gate_sabotage'),
      actorBConfidenceAfterEcho: net.effectiveConfidence('world_cinder', 'actor_b', 'gate_sabotage'),
      actorCConfidence: net.effectiveConfidence('world_cinder', 'actor_c', 'gate_sabotage'),
    },
  });

  // 3. Firsthand eyewitness correction overriding distorted secondhand rumor
  const net2 = new RumorNetworkOracle(0.75, 0.05, 8);
  const distorted = {
    origin: 'gossip_x',
    observer: 'actor_b',
    place: 'dock_tavern',
    tick: 50,
    visibility: 'SecondhandRumor',
    confidence: 0.6,
    hop: 2,
    parent: 'gossip_y',
  };
  net2.seedSecondhand('world_cinder', 'actor_b', 'merchant_theft', distorted);
  const badCorrection = net2.correctWithFirsthand('world_cinder', 'actor_b', 'merchant_theft', distorted);
  const truth = {
    origin: 'actor_b',
    observer: 'actor_b',
    place: 'dock_warehouse',
    tick: 75,
    visibility: 'DirectSight',
    confidence: 0.98,
    hop: 0,
    parent: null,
  };
  const goodCorrection = net2.correctWithFirsthand('world_cinder', 'actor_b', 'merchant_theft', truth);

  cases.push({
    caseId: 'rumor_firsthand_eyewitness_correction',
    input: { holder: 'actor_b', event: 'merchant_theft', distortedOrigin: 'gossip_x' },
    expected: {
      secondhandCorrectionError: badCorrection.error,
      firsthandCorrectionOk: goodCorrection.ok,
      overriddenSecondhandCount: goodCorrection.overridden_secondhand_count,
      activeVisibility: goodCorrection.active_evidence.visibility,
      activeHop: goodCorrection.active_evidence.hop,
      effectiveConfidenceAfterCorrection: net2.effectiveConfidence('world_cinder', 'actor_b', 'merchant_theft'),
    },
  });

  // 4. Directional relationship asymmetry + nested LIFO savepoint lossless rollback across all indices
  const rel = new RelationshipGraphOracle();
  const edgeAB = rel.applyDelta('world_cinder', 'npc_a', 'npc_b', 0.65, 0.8, 0.05, 'ev:npc_a:rescue:npc_a:0', 100);
  const edgeBA = rel.applyDelta('world_cinder', 'npc_b', 'npc_a', -0.3, 0.15, 0.7, 'ev:npc_b:intimidate:npc_b:0', 101);

  const snap0 = rel.canonicalJson();
  rel.pushSavepoint();
  rel.applyDelta('world_cinder', 'npc_a', 'npc_b', -0.5, -0.4, 0.3, 'ev:rumor:betrayal:npc_a:1', 200);
  rel.applyDelta('world_cinder', 'npc_a', 'npc_c', 0.4, 0.5, 0.1, 'ev:shared:patrol:npc_a:0', 205);

  const snap1 = rel.canonicalJson();
  rel.pushSavepoint();
  rel.removeEdge('world_cinder', 'npc_b', 'npc_a');
  rel.applyDelta('world_cinder', 'npc_c', 'npc_b', 0.25, 0.35, 0.0, 'ev:shared:patrol:npc_c:0', 300);

  rel.rollbackSavepoint();
  const sp1RestoredExact = rel.canonicalJson() === snap1;
  rel.rollbackSavepoint();
  const sp0RestoredExact = rel.canonicalJson() === snap0;
  const underflow = rel.rollbackSavepoint();

  cases.push({
    caseId: 'relationships_directional_asymmetry_and_nested_lifo_rollback',
    input: { world: 'world_cinder', actors: ['npc_a', 'npc_b', 'npc_c'] },
    expected: {
      abAffinity: edgeAB.affinity,
      baAffinity: edgeBA.affinity,
      baFear: edgeBA.fear,
      directionalAsymmetryHolds: edgeAB.affinity !== edgeBA.affinity && edgeAB.fear !== edgeBA.fear,
      nestedSp1BitForBitRestored: sp1RestoredExact,
      outerSp0BitForBitRestored: sp0RestoredExact,
      emptyStackRollbackError: underflow.error,
      outgoingTargetsAfterFullRollback: rel.outgoing_by_owner['world_cinder::npc_a'],
      betrayalEvidenceIndexEmptyAfterRollback: rel.edges_by_evidence['ev:rumor:betrayal:npc_a:1'] === undefined,
    },
  });

  const body = {
    baselineSha: BASELINE_SHA,
    module: 'personality_memory_rumor_relationships_304a',
    status: 'recorded',
    version: 1,
    legacyDefects: [
      {
        sourceFile: 'src/systems/HiddenAffinityAndNpcLifeAI.js',
        defectId: 'LEGACY-AFFINITY-LOSSY-SNAPSHOT-AND-IDENTITY',
        description:
          'Legacy JS HiddenAffinityAndNpcLifeAI quantized trust/warmth into lossy opaque bond snapshots without lossless LIFO savepoints or world-scoped directional (world, owner) -> target identity and evidence indices.',
        fixedIn: 'rust/seed_core/src/relationships.rs',
      },
    ],
    cases,
  };
  const canonicalPayload = JSON.stringify(body);
  return {
    ...body,
    sha256: sha256Hex(canonicalPayload),
  };
}

export function verify304aFixture(fixtureObj) {
  const fresh = record304aFixture();
  assert.equal(fixtureObj.baselineSha, BASELINE_SHA);
  assert.equal(fixtureObj.module, 'personality_memory_rumor_relationships_304a');
  assert.equal(fixtureObj.status, 'recorded');
  assert.equal(fixtureObj.version, 1);
  assert.equal(fixtureObj.cases.length, fresh.cases.length);
  assert.deepEqual(fixtureObj.legacyDefects, fresh.legacyDefects);

  const { sha256: declaredSha, ...rest } = fixtureObj;
  assert.equal(declaredSha, sha256Hex(JSON.stringify(rest)), 'embedded sha256 must match payload');
  assert.equal(declaredSha, fresh.sha256, 'fixture sha256 must match fresh deterministic recording');

  for (let i = 0; i < fresh.cases.length; i += 1) {
    assert.equal(fixtureObj.cases[i].caseId, fresh.cases[i].caseId);
    assert.deepEqual(fixtureObj.cases[i].expected, fresh.cases[i].expected);
  }
}

if (process.env.SEED_RECORD_304A === '1') {
  const payload = `${JSON.stringify(record304aFixture(), null, 2)}\n`;
  fs.mkdirSync(path.dirname(FIXTURE_PATH), { recursive: true });
  fs.writeFileSync(FIXTURE_PATH, payload, 'utf8');
}

test('304A fixture schema, double-record SHA-256 determinism, and committed parity', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-304a-'));
  try {
    const rec1 = `${JSON.stringify(record304aFixture(), null, 2)}\n`;
    const rec2 = `${JSON.stringify(record304aFixture(), null, 2)}\n`;
    const p1 = path.join(tmpDir, 'rec1.json');
    const p2 = path.join(tmpDir, 'rec2.json');
    fs.writeFileSync(p1, rec1, 'utf8');
    fs.writeFileSync(p2, rec2, 'utf8');

    const h1 = sha256Hex(fs.readFileSync(p1, 'utf8'));
    const h2 = sha256Hex(fs.readFileSync(p2, 'utf8'));
    assert.equal(h1, h2, 'double-record file SHA-256 must match 100%');

    assert.equal(fs.existsSync(FIXTURE_PATH), true, 'fixtures/native/304a.json must exist');
    const committedText = fs.readFileSync(FIXTURE_PATH, 'utf8');
    assert.equal(sha256Hex(committedText), h1, 'committed 304a.json must match fresh oracle');

    const parsed = JSON.parse(committedText);
    verify304aFixture(parsed);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('304A Rust source contracts, static safety guardrails, and backward compatibility', () => {
  const srcFiles = ['personality.rs', 'memory.rs', 'rumor.rs', 'relationships.rs'];
  const emojiRegex = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

  for (const name of srcFiles) {
    const content = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', name), 'utf8');
    assert.equal(/\.unwrap\s*\(/.test(content), false, `${name} must not call .unwrap()`);
    assert.equal(/\.expect\s*\(/.test(content), false, `${name} must not call .expect()`);
    assert.equal(/\bunsafe\b/.test(content), false, `${name} must not use unsafe`);
    assert.equal(/std::time/.test(content), false, `${name} must not use std::time`);
    assert.equal(content.includes(' \u00b7 '), false, `${name} must not contain spaced middle dot`);
    assert.equal(emojiRegex.test(content), false, `${name} must not contain Unicode emoji`);
  }

  // Verify personality.rs preserves 100% of existing public API.
  const persRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'personality.rs'), 'utf8');
  for (const sym of [
    'pub enum AffinityError',
    'pub struct PersonalityProfile',
    'pub struct HabitFlags',
    'pub struct AffinityEntry',
    'pub struct AffinityStore',
    'pub fn create_savepoint(',
    'pub fn rollback_to_savepoint(',
    'pub fn commit_savepoint(',
    'pub fn adjust_bidirectional(',
  ]) {
    assert.ok(persRs.includes(sym), `personality.rs must preserve '${sym}'`);
  }

  // Verify memory.rs exact §3.4 structs, enums, and witness gating API.
  const memRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'memory.rs'), 'utf8');
  for (const sym of [
    'pub struct MemoryKey',
    'pub enum EvidenceVisibility',
    'DirectSight',
    'DirectHearing',
    'SecondhandRumor',
    'OccludedBehindWall',
    'CrossWorld',
    'SecretSource',
    'pub struct Evidence',
    'pub struct WitnessContext',
    'pub enum WitnessRejectReason',
    'OccludedWall',
    'DeadObserver',
    'InvalidConfidence',
    'pub struct MemoryStore',
    'pub fn record_witness(',
    'pub fn decay_and_forget(',
    'pub fn push_savepoint(',
    'pub fn rollback_savepoint(',
    'pub fn commit_savepoint(',
  ]) {
    assert.ok(memRs.includes(sym), `memory.rs must define '${sym}'`);
  }

  // Verify rumor.rs loop deduplication, attenuation, and firsthand correction API.
  const rumorRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'rumor.rs'), 'utf8');
  for (const sym of [
    'pub struct RumorNetwork',
    'pub fn relay(',
    'pub fn correct_with_firsthand(',
    'DeduplicatedSameRoot',
    'decay_factor',
  ]) {
    assert.ok(rumorRs.includes(sym), `rumor.rs must define '${sym}'`);
  }

  // Verify relationships.rs directional graph and LIFO savepoint API.
  const relRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'src', 'relationships.rs'), 'utf8');
  for (const sym of [
    'pub struct RelationshipKey',
    'pub struct RelationshipEdge',
    'pub struct RelationshipGraph',
    'pub affinity: f64',
    'pub trust: f64',
    'pub fear: f64',
    'pub evidence_ids: Vec<String>',
    'pub fn push_savepoint(',
    'pub fn rollback_savepoint(',
    'pub fn commit_savepoint(',
    'outgoing_by_owner',
    'incoming_by_target',
    'edges_by_evidence',
  ]) {
    assert.ok(relRs.includes(sym), `relationships.rs must define '${sym}'`);
  }

  // Verify wp_304a.rs exists and covers all required test cases without forbidden tokens.
  const testRs = fs.readFileSync(path.join(REPO_ROOT, 'rust', 'seed_core', 'tests', 'wp_304a.rs'), 'utf8');
  assert.equal(testRs.includes(' \u00b7 '), false, 'wp_304a.rs must not contain spaced middle dot');
  assert.equal(emojiRegex.test(testRs), false, 'wp_304a.rs must not contain Unicode emoji');
  for (const sym of [
    'ticket_304a_is_registered_by_build_rs',
    'memory_store_rejects_wall_cross_world_secret_dead_and_invalid_confidence',
    'rumor_abc_feedback_loop_never_self_amplifies_and_attenuates_per_hop',
    'rumor_firsthand_eyewitness_correction_overrides_distorted_secondhand',
    'relationships_directional_asymmetry_and_nested_lifo_savepoint_rollback',
  ]) {
    assert.ok(testRs.includes(sym), `wp_304a.rs must contain test '${sym}'`);
  }

  // Verify legacy JS HiddenAffinityAndNpcLifeAI quantization defect exists as documented.
  const legacyJs = fs.readFileSync(
    path.join(REPO_ROOT, 'src', 'systems', 'HiddenAffinityAndNpcLifeAI.js'),
    'utf8'
  );
  assert.ok(legacyJs.includes('restoreOpaqueBondSnapshot'));
  assert.ok(legacyJs.includes('Math.round(r.trust * 10)'));
});

test('304A oracle scenario invariants all hold', () => {
  const fixture = record304aFixture();
  const byId = new Map(fixture.cases.map((c) => [c.caseId, c.expected]));

  const mem = byId.get('memory_witness_rejection_and_decay_rollback');
  assert.equal(mem.occludedWallError, 'OccludedWall');
  assert.equal(mem.crossWorldError, 'CrossWorld');
  assert.equal(mem.secretSourceError, 'SecretSource');
  assert.equal(mem.deadObserverError, 'DeadObserver');
  assert.equal(mem.invalidConfidenceError, 'InvalidConfidence');
  assert.equal(mem.zeroFabricatedWitnesses, true);
  assert.equal(mem.validWitnessOk, true);
  assert.equal(mem.forgottenAfterDecay, 1);
  assert.equal(mem.remainingAfterDecay, 1);
  assert.equal(mem.rollbackBitForBitParity, true);

  const rumor = byId.get('rumor_abc_loop_zero_self_amplification_and_hop_attenuation');
  assert.equal(rumor.abOutcome, 'Propagated');
  assert.equal(rumor.abHop, 1);
  assert.equal(rumor.abConfidence, 0.65625);
  assert.equal(rumor.bcOutcome, 'Propagated');
  assert.equal(rumor.bcHop, 2);
  assert.equal(rumor.bcConfidence, 0.4921875);
  assert.equal(rumor.caLoopOutcome, 'DeduplicatedSameRoot');
  assert.equal(rumor.cbEchoOutcome, 'DeduplicatedSameRoot');
  assert.equal(rumor.actorAConfidenceAfterLoop, 0.875);
  assert.equal(rumor.actorBConfidenceAfterEcho, 0.65625);
  assert.equal(rumor.actorCConfidence, 0.4921875);

  const corr = byId.get('rumor_firsthand_eyewitness_correction');
  assert.equal(corr.secondhandCorrectionError, 'NotFirsthandEvidence');
  assert.equal(corr.firsthandCorrectionOk, true);
  assert.equal(corr.overriddenSecondhandCount, 1);
  assert.equal(corr.activeVisibility, 'DirectSight');
  assert.equal(corr.activeHop, 0);
  assert.equal(corr.effectiveConfidenceAfterCorrection, 0.98);

  const rel = byId.get('relationships_directional_asymmetry_and_nested_lifo_rollback');
  assert.equal(rel.abAffinity, 0.65);
  assert.equal(rel.baAffinity, -0.3);
  assert.equal(rel.baFear, 0.7);
  assert.equal(rel.directionalAsymmetryHolds, true);
  assert.equal(rel.nestedSp1BitForBitRestored, true);
  assert.equal(rel.outerSp0BitForBitRestored, true);
  assert.equal(rel.emptyStackRollbackError, 'NoActiveSavepoint');
  assert.deepEqual(rel.outgoingTargetsAfterFullRollback, ['npc_b']);
  assert.equal(rel.betrayalEvidenceIndexEmptyAfterRollback, true);
});

test('304A negative tamper detection: mutating an expected value fails verification', () => {
  const tampered = record304aFixture();
  const target = tampered.cases.find(
    (c) => c.caseId === 'rumor_abc_loop_zero_self_amplification_and_hop_attenuation'
  );
  assert.ok(target, 'expected rumor_abc_loop_zero_self_amplification_and_hop_attenuation case');
  target.expected.actorAConfidenceAfterLoop = 0.99;
  assert.throws(() => verify304aFixture(tampered));
});
