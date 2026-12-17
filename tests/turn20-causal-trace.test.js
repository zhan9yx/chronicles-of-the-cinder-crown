import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { chooseCombatAction } from '../src/ai/CombatChoices.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { decideMonster } from '../src/ai/ecology/MonsterTactics.js';
import { MOVE_MATRIX } from '../src/ai/ecology/MoveRepertoire.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { combatActor, createEncounterCatalog } from '../src/combat/hybrid/EncounterSkills.js';
import { createCharacter } from '../src/rules/DnD5eCombatAndSpells.js';
import {
  compareCausalTraces,
  createCausalTrace,
  replayCausalTrace,
} from '../src/app/CausalTrace.js';
import { consequencePorts, createConsequences } from '../src/app/WorldConsequences.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { compileAssetRoutes } from '../src/core/asset_runtime/AssetRoutes.js';
import {
  computeDeterministicHash128,
  createPassportId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { worldRegistry } from '../src/content/world_registry/index.js';
import { EconomyLedger } from '../src/domain/economy/EconomyLedger.js';
import { TransactionCoordinator } from '../src/domain/economy/TransactionCoordinator.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { compileItemBindings } from '../src/domain/inventory/bindings/ItemBindings.js';
import { ClaimBoxService } from '../src/domain/rewards/ClaimBoxService.js';
import { RewardGrantService, ensurePassportRewardSlices } from '../src/domain/rewards/RewardGrantService.js';
import { seedRewardCatalog } from '../src/domain/quests/seed/SeedRewards.js';
import { readFrame, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { yieldCommandId } from '../src/domain/world/WorldSources.js';
import { runRegionAction } from '../src/network/routes/RegionActions.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';

const CLI_PATH = path.resolve('scripts/engineering/replay-world-decisions.mjs');

function runCli(args) {
  return spawnSync(process.execPath, [CLI_PATH, ...args], {
    encoding: 'utf8',
    timeout: 15000,
  });
}

function makeTempDir(t) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cinder-causal-trace-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

function makeBus() {
  let seq = 0;
  const subs = new Map();
  return {
    sessionId: 'sess_t20_trace',
    disposed: false,
    getLastSequence: () => seq,
    subscribe(type, fn, owner) {
      if (!subs.has(type)) subs.set(type, []);
      subs.get(type).push({ fn, owner });
    },
    unsubscribeByOwner(owner) {
      for (const [type, list] of subs.entries()) {
        subs.set(type, list.filter((row) => row.owner !== owner));
      }
    },
    publish(event) {
      seq += 1;
      for (const { fn } of subs.get(event.type) ?? []) fn(event);
    },
    publishBatch(events) {
      for (const ev of events) this.publish(ev);
    },
  };
}

function makeBindings() {
  const routes = compileAssetRoutes([]);
  return compileItemBindings(
    [
      { itemId: 'sweet_forest_berry', cardId: 'sweet_forest_berry', packId: null, assetId: null },
      { itemId: 'herb_yarrow_styptic', cardId: 'herb', packId: null, assetId: null },
    ],
    {
      routes,
      registry: worldRegistry,
      entryFor: () => null,
      hasItem: (id) => id === 'sweet_forest_berry' || id === 'herb_yarrow_styptic',
    }
  );
}

function createHarness(t, options = {}) {
  const worldSeed = options.worldSeed ?? 't20_trace_seed_1';
  const worldId = createWorldId({ deterministicSeed: worldSeed });
  const alice = createPassportId({ deterministicSeed: 'trace_alice' });
  const merchant = 'merchant_trace_01';
  const clock = new WorldClock({ totalGameSeconds: options.startSec ?? 36000 });
  const bus = makeBus();
  const inv = new InventoryService({ sessionId: bus.sessionId, eventBus: bus });
  inv.ensureActor(alice, [], { maxSlots: options.aliceMaxSlots ?? 0 });
  inv.ensureActor(merchant, [], { maxSlots: 8 });
  const ledger = new EconomyLedger({
    sessionId: bus.sessionId,
    clock,
    initialBalancesCp: { [alice]: 100, [merchant]: 9999 },
  });
  const transactions = new TransactionCoordinator({
    economyLedger: ledger,
    inventoryService: inv,
    eventBus: bus,
    sessionId: bus.sessionId,
  });
  const claimBox = new ClaimBoxService();
  const passportA = ensurePassportRewardSlices({ passportId: alice, identity: { name: 'RealAliceSecretName' }, version: 1 }, alice);
  const rewards = new RewardGrantService({
    defaultWorldId: worldId,
    defaultWorldSeed: worldSeed,
    rewardCatalog: seedRewardCatalog,
    claimBoxService: claimBox,
    inventoryService: inv,
    eventBus: bus,
  });
  rewards.registerPassport(passportA);

  const game = {
    activeWorldId: worldId,
    worldClock: clock,
    inventoryService: inv,
    economyLedger: ledger,
    transactionCoordinator: transactions,
    claimBoxService: claimBox,
    rewardGrantService: rewards,
    atomicWorld: { bindings: makeBindings(), options: { registry: worldRegistry } },
    party: [{ id: alice, position: { x: 0, y: 0, z: 0 } }],
    worldPorts: {},
    _resolveActiveOwnerPassportId: () => alice,
    _getActivePassportRecord: () => passportA,
  };

  const frame = (tick = 1) => readFrame({ worldId, authority: 'solo', clock, tick, simMs: tick * 1000 });
  const site = siteSubject(
    {
      siteId: 'bramble_trace_01',
      regionId: '0,0',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      hostId: 'bramble_trace_01',
      portId: 'crop',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      bound: true,
    },
    { worldId, frame: frame(1), generatorVersion: 1, bound: true, stage: 'ready' }
  );
  const aliceKey = subjectKey({ worldId, kind: 'actor', id: alice });
  const merchantKey = subjectKey({ worldId, kind: 'actor', id: merchant });

  t.after(() => {
    transactions.dispose();
    inv.dispose();
  });

  return { worldId, alice, merchant, aliceKey, merchantKey, clock, inv, ledger, transactions, rewards, game, frame, site, passportA };
}

function makeHarvestFact(h, eventId = 'ev_harvest_01', overrides = {}) {
  return worldFact({
    eventId,
    type: 'resource.gathered',
    actorId: h.alice,
    sourceKey: h.site.key,
    targetKey: h.aliceKey,
    gameSec: h.clock.getTotalGameSeconds(),
    payload: {
      siteId: 'bramble_trace_01',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      quantity: 1,
      credited: false,
      via: 'gather',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      ...overrides,
    },
  });
}

function canonicalSort(value) {
  if (value === null || typeof value !== 'object') return value === 0 ? 0 : value;
  if (Array.isArray(value)) return value.map(canonicalSort);
  const out = {};
  for (const k of Object.keys(value).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) {
    if (value[k] !== undefined) out[k] = canonicalSort(value[k]);
  }
  return out;
}

function resignSnapshot(snap) {
  const copy = JSON.parse(JSON.stringify(snap));
  for (const entry of copy.entries) {
    if (entry.kind === 'decision') {
      entry.choiceDigest = computeDeterministicHash128(JSON.stringify(canonicalSort(entry.recordedChoice)));
      if (entry.input) {
        entry.inputDigest = computeDeterministicHash128(JSON.stringify(canonicalSort(entry.input)));
      }
    }
    const { entryDigest: _ignored, ...rest } = entry;
    entry.entryDigest = computeDeterministicHash128(JSON.stringify(canonicalSort(rest)));
  }
  copy.digest = computeDeterministicHash128(JSON.stringify(canonicalSort({
    droppedCount: copy.droppedCount,
    enabled: copy.enabled,
    entries: copy.entries,
    firstSeq: copy.firstSeq,
    generatorVersion: copy.generatorVersion,
    lastSeq: copy.lastSeq,
    limit: copy.limit,
    policyVersion: copy.policyVersion,
    restoreCount: copy.restoreCount,
    totalRecorded: copy.totalRecorded,
    truncated: copy.truncated,
    uncoveredCount: copy.uncoveredCount,
    version: copy.version,
    worldId: copy.worldId,
  })));
  return copy;
}

test('reference exemplar: harvest retry through WorldSystems and WorldConsequences traces one source/command and keeps inventory untouched', (t) => {
  const h = createHarness(t, { aliceMaxSlots: 0 });
  let currentTick = 5;
  const trace = createCausalTrace({ limit: 64, worldId: h.worldId, generatorVersion: 1 });
  const consequences = createConsequences(consequencePorts(h.game, { onOutcome: trace.onOutcome }));
  const systems = createWorldSystems({
    worldId: h.worldId,
    authority: 'solo',
    onCommitted: trace.wrapOnCommitted((fact) => consequences.consume(fact), () => h.frame(currentTick)),
  });
  t.after(() => {
    systems.dispose();
    consequences.dispose();
    trace.dispose();
  });

  const fact = makeHarvestFact(h, 'ev_berry_retry');
  assert.deepEqual(Object.keys(fact).sort(), ['actorId', 'eventId', 'gameSec', 'payload', 'sourceKey', 'targetKey', 'type']);
  assert.equal(Object.isFrozen(fact), true);

  assert.equal(systems.accept(fact).ok, true);
  const adv1 = systems.advance(h.frame(currentTick));
  assert.equal(adv1.ok, true);
  assert.equal(adv1.failedCommitted.length, 1);
  assert.equal(adv1.failedCommitted[0].reason, 'inventory_full');

  // Free inventory space and retry on next WorldSystems advance.
  h.inv.configureActor(h.alice, { maxSlots: 4 });
  currentTick = 6;
  const adv2 = systems.advance(h.frame(currentTick));
  assert.equal(adv2.ok, true);
  assert.deepEqual([...adv2.committed], ['ev_berry_retry']);

  // Direct duplicate replay of the same fact after settlement.
  const dupRes = consequences.consume(fact, { frame: h.frame(7) });
  assert.equal(dupRes.ok, true);
  assert.equal(dupRes.duplicate, true);
  assert.equal(dupRes.applied, false);

  // Confirm 7-field worldFact was never modified.
  assert.deepEqual(Object.keys(fact).sort(), ['actorId', 'eventId', 'gameSec', 'payload', 'sourceKey', 'targetKey', 'type']);

  const snap = trace.snapshot();
  assert.equal(snap.entries.length, 3);
  const expectedCmd = yieldCommandId(h.alice, 'ev_berry_retry');
  assert.deepEqual(snap.entries.map((e) => e.outcome.status), ['pending', 'settled', 'duplicate']);
  assert.deepEqual(snap.entries.map((e) => e.logicalTick), [5, 6, 7]);
  for (const e of snap.entries) {
    assert.equal(e.sourceKey, h.site.key);
    assert.equal(e.commandId, expectedCmd);
    assert.equal(e.eventId, 'ev_berry_retry');
  }
  assert.equal(snap.entries[1].linkVia, 'event_retry');
  assert.equal(snap.entries[1].parentSeq, 1);
  assert.equal(snap.entries[2].linkVia, 'event_duplicate');
  assert.equal(snap.entries[2].parentSeq, 2);

  // Compare against a clean single-shot harvest run: retries & duplicates do not double-count or diverge.
  const cleanTrace = createCausalTrace({ limit: 64, worldId: h.worldId, generatorVersion: 1 });
  const h2 = createHarness(t, { aliceMaxSlots: 4 });
  const c2 = createConsequences(consequencePorts(h2.game, { onOutcome: cleanTrace.onOutcome }));
  assert.equal(c2.consume(makeHarvestFact(h2, 'ev_berry_retry'), { frame: h2.frame(5) }).ok, true);
  const cleanSnap = cleanTrace.snapshot();
  c2.dispose();
  cleanTrace.dispose();

  const invBefore = JSON.stringify(h.inv.getInventory(h.alice));
  const revBefore = h.inv.getRevision();
  const replay = replayCausalTrace(snap);
  const cmp = compareCausalTraces(snap, cleanSnap);
  assert.equal(JSON.stringify(h.inv.getInventory(h.alice)), invBefore);
  assert.equal(h.inv.getRevision(), revBefore);
  assert.equal(h.inv.getInventory(h.alice).reduce((sum, r) => sum + r.quantity, 0), 1);

  assert.equal(replay.ok, true);
  assert.equal(replay.status, 'complete_match');
  assert.equal(replay.summary.uniqueSettlementCount, 1);
  assert.equal(replay.summary.pendingCount, 1);
  assert.equal(replay.summary.settledCount, 1);
  assert.equal(replay.summary.retryCount, 1);
  assert.equal(replay.summary.duplicateCount, 1);
  assert.equal(replay.summary.unresolvedPendingCount, 0);

  assert.equal(cmp.ok, true);
  assert.equal(cmp.status, 'complete_match');
  assert.equal(cmp.logicalCounts.baseline, 1);
  assert.equal(cmp.logicalCounts.candidate, 1);
});

test('reference exemplar: single observable fact change locates first choice divergence and supports candidate/edge/outcome diffs', () => {
  const worldId = 'world_diff_01';
  const selfKey = subjectKey({ worldId, kind: 'actor', id: 'vendor_1' });
  const otherKey = subjectKey({ worldId, kind: 'actor', id: 'traveler_1' });
  const selfSubj = {
    key: selfKey,
    kind: 'actor',
    tags: ['diurnal'],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 },
  };
  const candidates = [
    { id: 'share', verb: 'share', targetKey: otherKey, score: 1, features: { risk: 0 } },
    { id: 'warn', verb: 'warn', targetKey: otherKey, score: 1, features: { risk: 0 } },
  ];
  const dFrame = { gameSec: 36000, phase: 'morning', hour: 10, tick: 10 };

  const capture = ({ known2, candidates2 = candidates, cmd2 = 'cmd_2', status2 = 'settled' }) => {
    const t = createCausalTrace({ limit: 32, worldId, generatorVersion: 2 });
    const decide = t.wrapDecide(chooseIntent);
    // Decision 1: identical across runs (tie broken by recorded roll).
    decide({ self: selfSubj, known: [], candidates, frame: dFrame, roll: () => 0.1 });
    // Decision 2: modified in candidate run.
    decide({ self: selfSubj, known: known2, candidates: candidates2, frame: { ...dFrame, tick: 11 } });
    // Settlement 3.
    t.record({
      kind: 'consequence',
      status: status2,
      ok: status2 === 'settled',
      applied: status2 === 'settled',
      reason: status2 === 'pending' ? 'inventory_full' : null,
      eventId: 'ev_3',
      type: 'resource.gathered',
      actorId: 'vendor_1',
      sourceKey: subjectKey({ worldId, kind: 'site', id: 'stall_1' }),
      targetKey: selfKey,
      commandId: cmd2,
      gameSec: 36000,
    });
    const snap = t.snapshot();
    t.dispose();
    return snap;
  };

  const allyKnown = [{ key: otherKey, observedAt: 35000, expiresAt: 40000, relation: 'ally', outcome: 'shared', role: 'partner' }];
  const theftKnown = [{ key: otherKey, observedAt: 35000, expiresAt: 40000, kind: 'theft', outcome: 'stolen', role: 'witness' }];

  const base = capture({ known2: allyKnown });
  const changedKnown = capture({ known2: theftKnown });
  const cmpChoice = compareCausalTraces(base, changedKnown);
  assert.equal(cmpChoice.ok, false);
  assert.equal(cmpChoice.status, 'diverged');
  assert.equal(cmpChoice.firstDivergence.index, 1);
  assert.equal(cmpChoice.firstDivergence.category, 'choice');
  assert.equal(cmpChoice.firstDivergence.baselineChoice.id, 'share');
  assert.equal(cmpChoice.firstDivergence.candidateChoice.id, 'warn');
  assert.equal(cmpChoice.firstDivergence.diffs.inputs.known.length, 1);
  assert.equal(cmpChoice.firstChoiceDivergence, cmpChoice.firstDivergence);

  // Candidate score change -> category 'candidate', still records choice diff if flipped.
  const boostedWarn = [
    { id: 'share', verb: 'share', targetKey: otherKey, score: 1, features: { risk: 0 } },
    { id: 'warn', verb: 'warn', targetKey: otherKey, score: 12, features: { risk: 0 } },
  ];
  const cmpCand = compareCausalTraces(base, capture({ known2: allyKnown, candidates2: boostedWarn }));
  assert.equal(cmpCand.firstDivergence.category, 'candidate');
  assert.equal(cmpCand.firstDivergence.diffs.candidates[0].id, 'warn');
  assert.equal(cmpCand.firstDivergence.diffs.choice[0].field, 'id');

  // Causal edge change -> category 'causal_edge'.
  const cmpEdge = compareCausalTraces(base, capture({ known2: allyKnown, cmd2: 'cmd_2_other' }));
  assert.equal(cmpEdge.firstDivergence.index, 2);
  assert.equal(cmpEdge.firstDivergence.category, 'causal_edge');
  assert.equal(cmpEdge.firstDivergence.diffs.causalEdge[0].field, 'commandId');

  // Outcome summary change -> category 'outcome_summary'.
  const cmpOut = compareCausalTraces(base, capture({ known2: allyKnown, status2: 'pending' }));
  assert.equal(cmpOut.firstDivergence.index, 2);
  assert.equal(cmpOut.firstDivergence.category, 'outcome_summary');
  assert.equal(cmpOut.firstDivergence.diffs.outcome.some((d) => d.field === 'status'), true);
});

test('re-evaluation calls real chooseIntent (not hash-only), preserves tie-break rolls, and distinguishes idle vs rejected', () => {
  const worldId = 'world_recompute_01';
  const selfSubj = {
    key: subjectKey({ worldId, kind: 'actor', id: 'scout_1' }),
    kind: 'actor',
    tags: [],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 },
  };
  const tiedCands = [
    { id: 'alpha', verb: 'routine', targetKey: null, score: 2, features: {} },
    { id: 'beta', verb: 'routine', targetKey: null, score: 2, features: {} },
  ];
  const untiedCands = [
    { id: 'alpha', verb: 'routine', targetKey: null, score: 5, features: {} },
    { id: 'beta', verb: 'routine', targetKey: null, score: 1, features: {} },
  ];
  const frame = { gameSec: 500, tick: 7 };

  const trace = createCausalTrace({ limit: 16, worldId });
  let rollCalls = 0;
  const roll = (purpose, ordinal) => {
    rollCalls += 1;
    assert.equal(purpose, 'decision_tie');
    assert.equal(ordinal, 7);
    return rollCalls === 1 ? 0.1 : 0.85;
  };
  const decide = trace.wrapDecide(chooseIntent);

  assert.equal(decide({ self: selfSubj, known: [], candidates: tiedCands, frame, roll }).id, 'alpha');
  assert.equal(decide({ self: selfSubj, known: [], candidates: tiedCands, frame, roll }).id, 'beta');
  assert.equal(decide({ self: selfSubj, known: [], candidates: tiedCands, frame }).reasons.includes('tie_break_id'), true);
  assert.equal(decide({ self: selfSubj, known: [], candidates: untiedCands, frame, roll }).id, 'alpha');
  assert.equal(decide({ self: selfSubj, known: [], candidates: [], frame }), null);
  const badRollRes = decide({ self: selfSubj, known: [], candidates: tiedCands, frame, roll: () => 2.5 });
  assert.equal(badRollRes.ok, false);
  assert.equal(badRollRes.reason, 'invalid_roll_value');
  assert.equal(rollCalls, 2);

  const snap = trace.snapshot();
  trace.dispose();
  assert.equal(snap.entries[0].input.rolls[0].value, 0.1);
  assert.equal(snap.entries[1].input.rolls[0].value, 0.85);
  assert.equal(snap.entries[2].input.hasRoll, false);
  assert.equal(snap.entries[3].input.rolls.length, 0);
  assert.equal(snap.entries[4].recordedChoice.status, 'idle');
  assert.equal(snap.entries[5].recordedChoice.status, 'rejected');

  const rep = replayCausalTrace(snap);
  assert.equal(rep.ok, true);
  assert.equal(rep.summary.recomputedMatchedCount, 6);
  assert.equal(rollCalls, 2);

  // Tamper recordedChoice AND re-sign every digest so a hash-only checker would falsely pass.
  const forged = JSON.parse(JSON.stringify(snap));
  forged.entries[3].recordedChoice = { id: 'beta', reason: null, reasons: ['base_score'], status: 'selected', targetKey: null, verb: 'routine' };
  const resigned = resignSnapshot(forged);
  const forgedRep = replayCausalTrace(resigned);
  assert.equal(forgedRep.valid, true);
  assert.equal(forgedRep.ok, false);
  assert.equal(forgedRep.status, 'diverged');
  assert.equal(forgedRep.firstDivergence.category, 'recompute_mismatch');
  assert.equal(forgedRep.firstDivergence.seq, 4);
  assert.equal(forgedRep.firstDivergence.replayedChoice.id, 'alpha');
  assert.equal(forgedRep.firstDivergence.recordedChoice.id, 'beta');
});

test('distinguishes pending (including trade with failing reward), conflicts, already_claimed, missing antecedents, truncation, recovery, and version mismatch', (t) => {
  const h = createHarness(t, { aliceMaxSlots: 4 });
  h.inv.addItems(h.alice, [{ id: 'sweet_forest_berry', quantity: 2 }], { commandId: 'seed_init', suppressBusPublish: true });
  const trace = createCausalTrace({ limit: 64, worldId: h.worldId, generatorVersion: 1 });
  let failReward = true;
  const flakyRewards = {
    catalog: seedRewardCatalog,
    getPassport: (id) => h.rewards.getPassport(id),
    grant(req) {
      if (failReward) throw new Error('temporary_reward_outage');
      return h.rewards.grant(req);
    },
  };
  h.game.rewardGrantService = flakyRewards;
  const consequences = createConsequences(consequencePorts(h.game, {
    authorizeTrade: () => true,
    onOutcome: trace.onOutcome,
  }));
  t.after(() => {
    consequences.dispose();
    trace.dispose();
  });

  // Trade succeeds, reward throws -> WorldConsequences saves pending (even without result.pending).
  const firstRewardId = 'rew_wpn_t0_militia_billhook';
  const tradeFact = worldFact({
    eventId: 'ev_trade_partial',
    type: 'trade.sell',
    actorId: h.alice,
    sourceKey: h.aliceKey,
    targetKey: h.merchantKey,
    gameSec: 36000,
    payload: {
      sellerId: h.alice,
      buyerId: h.merchant,
      items: [{ id: 'sweet_forest_berry', quantity: 1 }],
      totalCostCp: 50,
      reward: { rewardDefinitionId: firstRewardId },
    },
  });
  const tr1 = consequences.consume(tradeFact, { frame: h.frame(1) });
  assert.equal(tr1.ok, false);
  assert.equal(tr1.reason, 'reward_grant_failed');
  assert.equal(tr1.pending, undefined);

  // Mid-run restore into a fresh consequences instance carrying the pending trade.
  const savedBeforeRestore = consequences.snapshot();
  assert.equal(savedBeforeRestore.records.length, 1);
  assert.equal(savedBeforeRestore.records[0].status, 'pending');
  assert.equal(Object.keys(savedBeforeRestore).sort().join(','), 'records,revision,version,worldId');

  const c2 = createConsequences(consequencePorts(h.game, {
    authorizeTrade: () => true,
    onOutcome: trace.onOutcome,
  }));
  t.after(() => c2.dispose());

  // Verify rollback reverts restored state and emits rollback marker.
  const prepRb = c2.prepare(savedBeforeRestore);
  prepRb.apply();
  prepRb.rollback();
  assert.equal(c2.snapshot().records.length, 0);

  const prep = c2.prepare(savedBeforeRestore);
  prep.apply();
  failReward = false;
  const tr2 = c2.consume(tradeFact, { frame: h.frame(2) });
  assert.equal(tr2.ok, true);
  assert.equal(tr2.retried, true);

  // Conflicting payload on same eventId.
  const conflictRes = c2.consume({
    ...tradeFact,
    payload: { ...tradeFact.payload, totalCostCp: 999 },
  }, { frame: h.frame(3) });
  assert.equal(conflictRes.ok, false);
  assert.equal(conflictRes.reason, 'conflicting_event_payload');

  // Receipt-claim conflict (different eventId reusing receiptEventId).
  const y1 = makeHarvestFact(h, 'ev_y1', { credited: true, receiptEventId: 'rcpt_shared' });
  const y2 = makeHarvestFact(h, 'ev_y2', { credited: true, receiptEventId: 'rcpt_shared' });
  assert.equal(c2.consume(y1, { frame: h.frame(4) }).ok, true);
  const y2Res = c2.consume(y2, { frame: h.frame(5) });
  assert.equal(y2Res.reason, 'already_claimed');

  const snap = trace.snapshot();
  // Ensure NO wallet balances, passport real name, or raw secret leaked into snapshot.
  const snapJson = JSON.stringify(snap);
  assert.equal(snapJson.includes('RealAliceSecretName'), false);
  assert.equal(snapJson.includes('balanceAfterCp'), false);
  assert.equal(snapJson.includes('9949'), false);
  assert.equal(snapJson.includes('temporary_reward_outage'), false);

  assert.equal(snap.entries[0].outcome.status, 'pending');
  assert.equal(snap.entries[1].kind, 'restore');
  assert.equal(snap.entries[1].restore.status, 'restored');
  assert.equal(snap.entries[2].kind, 'restore');
  assert.equal(snap.entries[2].restore.status, 'rollback');
  assert.equal(snap.entries[3].kind, 'restore');
  assert.equal(snap.entries[4].outcome.status, 'settled');
  assert.equal(snap.entries[4].outcome.retried, true);
  assert.equal(snap.entries[4].recovered, true);
  assert.equal(snap.entries[5].outcome.status, 'conflict');
  assert.equal(snap.entries[5].outcome.reason, 'conflicting_event_payload');
  assert.equal(snap.entries[7].outcome.status, 'conflict');
  assert.equal(snap.entries[7].outcome.reason, 'already_claimed');
  assert.equal(snap.entries[7].linkVia, 'receipt_claim_conflict');

  const rep = replayCausalTrace(snap);
  assert.equal(rep.complete, false);
  assert.equal(rep.status, 'partial_match');
  assert.equal(rep.incompleteReasons.includes('mid_run_restore'), true);
  assert.equal(rep.summary.conflictCount, 2);

  // Conflicts must NEVER be collapsed into duplicates in compareCausalTraces.
  const withoutConflict = createCausalTrace({ limit: 16, worldId: h.worldId });
  const withConflict = createCausalTrace({ limit: 16, worldId: h.worldId });
  const baseEv = {
    kind: 'consequence', status: 'settled', ok: true, applied: true,
    eventId: 'ev_c', type: 'resource.gathered', actorId: h.alice,
    sourceKey: h.site.key, targetKey: h.aliceKey, gameSec: 10, commandId: 'cmd_c',
    eventDigest: computeDeterministicHash128('a'),
  };
  withoutConflict.record(baseEv);
  withConflict.record(baseEv);
  withConflict.record({
    ...baseEv, status: 'conflict', ok: false, applied: false,
    reason: 'conflicting_event_payload', eventDigest: computeDeterministicHash128('b'),
    priorDigest: baseEv.eventDigest,
  });
  const cmpConf = compareCausalTraces(withoutConflict.snapshot(), withConflict.snapshot());
  assert.equal(cmpConf.status, 'diverged');
  withoutConflict.dispose();
  withConflict.dispose();

  // Missing antecedent via parentEventId and truncation vs missing (both before and after eviction).
  const trunc = createCausalTrace({ limit: 3, worldId: h.worldId });
  trunc.record({ ...baseEv, eventId: 'ev_old' });
  trunc.record({ ...baseEv, eventId: 'ev_orphan', parentEventId: 'ev_never_seen' });
  trunc.record({ ...baseEv, eventId: 'ev_linked_before_evict', parentEventId: 'ev_old' });
  // Pushes ev_old (seq 1) out; ev_after_evict sees ev_old already in evictedEvents at record time.
  trunc.record({ ...baseEv, eventId: 'ev_mid' });
  const tSnapMid = trunc.snapshot();
  assert.equal(tSnapMid.truncated, true);
  assert.equal(tSnapMid.droppedCount, 1);
  assert.equal(tSnapMid.firstSeq, 2);
  assert.equal(tSnapMid.entries[0].antecedentStatus, 'missing');
  assert.equal(tSnapMid.entries[1].antecedentStatus, 'linked');
  const tRepMid = replayCausalTrace(tSnapMid);
  assert.equal(tRepMid.complete, false);
  assert.equal(tRepMid.incompleteReasons.includes('truncated'), true);
  assert.equal(tRepMid.digestOnly[0].antecedentStatus, 'missing');
  assert.equal(tRepMid.digestOnly[1].antecedentStatus, 'evicted');

  const afterEvictRec = trunc.record({ ...baseEv, eventId: 'ev_after_evict', parentEventId: 'ev_old' });
  assert.equal(afterEvictRec.antecedentStatus, 'evicted');
  trunc.dispose();

  // Decision known[].eventId missing and unanchored consequence missing.
  const antTrace = createCausalTrace({ limit: 8, worldId: h.worldId });
  antTrace.wrapDecide(chooseIntent)({
    self: { key: h.aliceKey, kind: 'actor', tags: [], values: {} },
    known: [{ key: h.merchantKey, observedAt: 10, expiresAt: 50000, eventId: 'ev_unseen_theft', kind: 'theft', role: 'witness' }],
    candidates: [{ id: 'warn', verb: 'warn', targetKey: h.merchantKey, score: 1, features: {} }],
    frame: { gameSec: 100, tick: 1 },
  });
  antTrace.record({
    kind: 'consequence', status: 'settled', ok: true, applied: true,
    eventId: 'ev_unanchored', type: 'resource.gathered', actorId: h.alice,
    sourceKey: null, targetKey: null, commandId: null, gameSec: 100,
  });
  const antRep = replayCausalTrace(antTrace.snapshot());
  assert.equal(antRep.complete, false);
  assert.equal(antRep.recomputable[0].antecedentStatus, 'missing');
  assert.deepEqual([...antRep.recomputable[0].missingAntecedents], ['event:ev_unseen_theft']);
  assert.equal(antRep.digestOnly[0].antecedentStatus, 'missing');
  assert.deepEqual([...antRep.digestOnly[0].missingAntecedents], ['unanchored']);
  antTrace.dispose();

  // Sequence gap detection (even with valid re-signed digests).
  const gapTrace = createCausalTrace({ limit: 8, worldId: h.worldId });
  gapTrace.record({ ...baseEv, eventId: 'ev_g1' });
  gapTrace.record({ ...baseEv, eventId: 'ev_g2' });
  const gapSnap = JSON.parse(JSON.stringify(gapTrace.snapshot()));
  gapSnap.entries[1].seq = 5;
  gapSnap.lastSeq = 5;
  const gapRep = replayCausalTrace(resignSnapshot(gapSnap));
  assert.equal(gapRep.complete, false);
  assert.equal(gapRep.incompleteReasons.includes('missing_sequence'), true);
  gapTrace.dispose();

  // Version mismatch detection (single replay and compare).
  const v1 = createCausalTrace({ limit: 8, worldId: h.worldId, policyVersion: 'decision_policy_v1', generatorVersion: 1 });
  const v2 = createCausalTrace({ limit: 8, worldId: h.worldId, policyVersion: 'decision_policy_v2', generatorVersion: 1 });
  const vCmp = compareCausalTraces(v1.snapshot(), v2.snapshot());
  assert.equal(vCmp.status, 'version_mismatch');
  assert.equal(vCmp.complete, false);
  const gRep = replayCausalTrace(v1.snapshot(), { expectedGeneratorVersion: 2 });
  assert.equal(gRep.status, 'version_mismatch');
  v1.dispose();
  v2.dispose();
});

test('wrapOnCommitted orders multi-item split parent before children, preserves throws/async, and records RegionActions receipts', (t) => {
  const h = createHarness(t, { aliceMaxSlots: 4 });
  const trace = createCausalTrace({ limit: 32, worldId: h.worldId });
  const consequences = createConsequences(consequencePorts(h.game, { verifySource: false, onOutcome: trace.onOutcome }));
  t.after(() => {
    consequences.dispose();
    trace.dispose();
  });

  // Mirrors WorldSystemBinding.deliver for a 2-item credited harvest bundle.
  const deliver = (fact) => {
    for (const [i, item] of fact.payload.items.entries()) {
      const res = consequences.consume({
        ...fact,
        eventId: 'yield/' + JSON.stringify([fact.eventId, i]),
        payload: { ...fact.payload, items: [item], receiptEventId: fact.eventId, credited: true },
      });
      if (!res.ok) return res;
    }
    return { ok: true };
  };
  const wrappedDeliver = trace.wrapOnCommitted(deliver, { getFrame: () => h.frame(42), worldId: h.worldId, authority: 'solo' });
  const bundleFact = worldFact({
    eventId: 'ev_bundle_1',
    type: 'world.yield_collected',
    actorId: h.alice,
    sourceKey: h.site.key,
    targetKey: h.aliceKey,
    gameSec: 36000,
    payload: {
      hostId: 'bramble_trace_01',
      credited: true,
      items: [
        { itemId: 'sweet_forest_berry', quantity: 1 },
        { itemId: 'herb_yarrow_styptic', quantity: 2 },
      ],
    },
  });
  assert.deepEqual(wrappedDeliver(bundleFact), { ok: true });

  const snap = trace.snapshot();
  assert.equal(snap.entries.length, 3);
  assert.equal(snap.entries[0].kind, 'committed');
  assert.equal(snap.entries[0].eventId, 'ev_bundle_1');
  assert.equal(snap.entries[0].logicalTick, 42);
  assert.equal(snap.entries[1].kind, 'consequence');
  assert.equal(snap.entries[1].parentSeq, 1);
  assert.equal(snap.entries[1].antecedentStatus, 'linked');
  assert.equal(snap.entries[2].parentSeq, 1);
  assert.equal(snap.entries[2].antecedentStatus, 'linked');
  assert.equal(replayCausalTrace(snap).status, 'complete_match');

  // Throwing consumer still throws unchanged and records rejected entry.
  const boom = new Error('consumer_boom');
  const wrappedBoom = trace.wrapOnCommitted(() => { throw boom; });
  assert.throws(() => wrappedBoom({ ...bundleFact, eventId: 'ev_boom' }), (err) => err === boom);

  // Async/thenable return is returned untouched and recorded as rejected.
  const wrappedAsync = trace.wrapOnCommitted(() => Promise.resolve({ ok: true }));
  const p = wrappedAsync({ ...bundleFact, eventId: 'ev_async' });
  assert.equal(typeof p.then, 'function');

  // runRegionAction receipt links opId cleanly.
  const regionOut = runRegionAction({
    prepare: () => ({ ok: true, commit: () => ({ ok: true, opId: 'op_reg_99', kind: 'pickup' }), cancel: () => {} }),
    stage: () => ({ ok: true, regionKey: { r: '0,0' }, spec: { kind: 'pickup' }, result: { picked: true } }),
  });
  assert.equal(regionOut.ok, true);
  const regRec = trace.record({
    kind: 'committed',
    status: 'settled',
    ok: true,
    applied: true,
    eventId: 'ev_reg_99',
    type: 'region.pickup',
    actorId: h.alice,
    sourceKey: h.site.key,
    targetKey: h.aliceKey,
    receiptId: regionOut.operation.opId,
    commandId: 'cmd_reg_99',
    gameSec: 36000,
  });
  assert.equal(regRec.ok, true);
  const afterSnap = trace.snapshot();
  assert.equal(afterSnap.entries.find((e) => e.eventId === 'ev_boom').outcome.reason, 'consumer_error');
  assert.equal(afterSnap.entries.find((e) => e.eventId === 'ev_async').outcome.reason, 'async_consumer_unsupported');
  assert.equal(afterSnap.entries.find((e) => e.eventId === 'ev_reg_99').receiptId, 'op_reg_99');
});

test('privacy redaction, in-memory aliasing, forbidden field rejection, observer isolation, and disabled no-op parity', (t) => {
  const worldId = 'world_priv_01';
  const spyKey = subjectKey({ worldId, kind: 'actor', id: 'spy_agent_seven' });
  const guardKey = subjectKey({ worldId, kind: 'actor', id: 'guard_public_1' });
  const frame = { gameSec: 1000, tick: 3 };

  // 1. In-memory aliasing + numeric valence preserves deterministic replay without leaking identity.
  const trace = createCausalTrace({ limit: 16, worldId, privateKeys: ['spy_agent_seven'] });
  const decide = trace.wrapDecide(chooseIntent);
  const cands = [
    { id: 'share', verb: 'share', targetKey: spyKey, score: 1, features: {} },
    { id: 'warn', verb: 'warn', targetKey: spyKey, score: 1, features: {} },
  ];
  const selfSubj = {
    key: guardKey,
    kind: 'actor',
    tags: ['diurnal', 'secret'],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 },
  };
  const liveChoice = decide({
    self: selfSubj,
    known: [{ key: spyKey, observedAt: 900, expiresAt: 2000, valence: -0.9, weight: 1, kind: 'theft', eventId: 'ev_classified', tags: ['secret'] }],
    candidates: cands,
    frame,
  });
  const snap = trace.snapshot();
  const snapText = JSON.stringify(snap);
  assert.equal(snapText.includes('spy_agent_seven'), false);
  assert.equal(snapText.includes('ev_classified'), false);
  assert.equal(snapText.includes('"theft"'), false);
  assert.equal(snap.entries[0].coverage, 'aliased_local');
  assert.equal(snap.entries[0].verification, 'recompute');
  assert.equal(snap.entries[0].recordedChoice.id, liveChoice.id);
  const rep = replayCausalTrace(snap);
  assert.equal(rep.ok, true);
  assert.equal(rep.summary.recomputedMatchedCount, 1);

  // 2. Secret known record without valence (or against unaliased public target) -> uncovered_private.
  const pubCands = [
    { id: 'share', verb: 'share', targetKey: guardKey, score: 1, features: {} },
    { id: 'warn', verb: 'warn', targetKey: guardKey, score: 1, features: {} },
  ];
  decide({
    self: selfSubj,
    known: [{ key: guardKey, observedAt: 900, expiresAt: 2000, valence: -0.9, tags: ['secret'] }],
    candidates: pubCands,
    frame,
  });
  decide({
    self: selfSubj,
    known: [{ key: spyKey, observedAt: 900, expiresAt: 2000, kind: 'assault', role: 'secret', tags: ['secret'] }],
    candidates: cands,
    frame,
  });
  const snap2 = trace.snapshot();
  assert.equal(snap2.entries[1].coverage, 'uncovered_private');
  assert.equal(snap2.entries[1].input, null);
  assert.equal(snap2.entries[2].coverage, 'uncovered_private');
  assert.equal(JSON.stringify(snap2).includes('"assault"'), false);
  assert.equal(replayCausalTrace(snap2).complete, false);

  // 3. Forbidden top-level fields, getters, dangerous keys, secret values, and unknown createCausalTrace options.
  let getterRan = false;
  const withGetter = { kind: 'restore' };
  Object.defineProperty(withGetter, 'revision', { enumerable: true, get() { getterRan = true; return 1; } });
  assert.equal(trace.record(withGetter).ok, false);
  assert.equal(getterRan, false);

  assert.equal(trace.record({ kind: 'restore', dialogue: 'hello secret' }).reason, 'forbidden_sensitive_field');
  assert.equal(trace.record({ kind: 'restore', worldSnapshot: {} }).reason, 'forbidden_sensitive_field');
  assert.equal(trace.record({ kind: 'restore', inventory: [] }).reason, 'forbidden_sensitive_field');
  assert.equal(trace.record({ kind: 'restore', identityMap: {} }).reason, 'forbidden_sensitive_field');
  assert.equal(trace.record({ kind: 'restore', unrevealedScript: {} }).reason, 'forbidden_sensitive_field');
  assert.equal(trace.record(JSON.parse('{"kind":"restore","__proto__":{"x":1}}')).reason, 'dangerous_property');
  assert.equal(trace.record({
    kind: 'consequence', status: 'settled', ok: true, eventId: 'Bearer tok_test_placeholder_000',
  }).reason, 'forbidden_sensitive_value');

  assert.throws(() => createCausalTrace({ remote: true }), TypeError);
  assert.throws(() => createCausalTrace({ enabled: 'yes' }), TypeError);
  assert.throws(() => createCausalTrace({ limit: 0 }), RangeError);
  assert.throws(() => createCausalTrace({ limit: 999999 }), RangeError);

  // 4. Observer exceptions in WorldConsequences never alter authoritative results or snapshots.
  const h = createHarness(t, { aliceMaxSlots: 4 });
  const cExplode = createConsequences(consequencePorts(h.game, {
    onOutcome: () => { throw new Error('observer_exploded'); },
  }));
  const hClean = createHarness(t, { aliceMaxSlots: 4 });
  const cClean = createConsequences(consequencePorts(hClean.game));
  const f1 = makeHarvestFact(h, 'ev_iso_1');
  const f2 = makeHarvestFact(hClean, 'ev_iso_1');
  assert.deepEqual(cExplode.consume(f1), cClean.consume(f2));
  assert.deepEqual(cExplode.snapshot(), cClean.snapshot());
  assert.deepEqual(h.inv.getInventory(h.alice), hClean.inv.getInventory(hClean.alice));
  cExplode.dispose();
  cClean.dispose();

  // Getter on consequencePorts onOutcome is rejected without calling it.
  let portGetterRan = false;
  const badPortOpts = {};
  Object.defineProperty(badPortOpts, 'onOutcome', { enumerable: true, get() { portGetterRan = true; return () => {}; } });
  assert.throws(() => consequencePorts(h.game, badPortOpts), TypeError);
  assert.equal(portGetterRan, false);

  // 5. Disabled trace is inert pass-through and dispose is idempotent.
  const off = createCausalTrace({ enabled: false, limit: 8 });
  assert.equal(off.wrapDecide(chooseIntent), chooseIntent);
  const fn = () => ({ ok: true });
  assert.equal(off.wrapOnCommitted(fn), fn);
  assert.equal(off.record({ kind: 'restore' }).reason, 'disabled');
  assert.equal(off.snapshot().enabled, false);
  assert.equal(off.snapshot().entries.length, 0);
  off.dispose();

  trace.dispose();
  trace.dispose();
  assert.equal(trace.record({ kind: 'restore' }).reason, 'disposed');
  assert.equal(trace.snapshot().reason, 'disposed');
  assert.equal(trace.getStats().disposed, true);
});

test('wrapDecide mode npc records recomputable explicit candidates and marks opaque decideNpc without dialogue', () => {
  const worldId = 'world_npc_01';
  const npc = { actorId: 'npc_baker', stance: 'NEUTRAL', controller: 'npc_ai', traits: [], knownFactIds: [] };
  const frame = {
    tick: 12, simMs: 12000, dtMs: 100, gameSeconds: 36000, revision: 1, weather: 'clear', worldId,
    date: { day: 1, dayOfSeason: 1, season: 'spring', year: 1, hour: 10, minute: 0, second: 0, secondOfDay: 36000, phase: 'morning' },
    interval: null,
  };
  const trace = createCausalTrace({ limit: 16, worldId });
  const tracedNpc = trace.wrapDecide(decideNpc, { mode: 'npc' });

  // Explicit candidates -> recomputable via chooseIntent using decisionSelf projection.
  const outExplicit = tracedNpc(npc, {
    frame,
    worldId,
    temperamentTag: 'warm_outspoken',
    candidates: [
      { id: 'chat', verb: 'gossip', targetKey: null, score: 1, features: { share: 1 } },
      { id: 'wait', verb: 'idle', targetKey: null, score: 1, features: {} },
    ],
  });
  assert.equal(outExplicit.actorId, 'npc_baker');

  // Opaque (no explicit candidates) -> marked opaque_planner, dialogue never stored.
  const outOpaque = tracedNpc(npc, {
    frame,
    worldId,
    gossip: true,
    schedule: { availableForInteraction: true },
  });
  assert.equal(outOpaque.kind, 'talk');

  const snap = trace.snapshot();
  assert.equal(snap.entries[0].verification, 'recompute');
  assert.equal(snap.entries[1].verification, 'uncovered');
  assert.equal(snap.entries[1].coverage, 'opaque_planner');
  assert.equal(JSON.stringify(snap).includes('lineZh'), false);

  const rep = replayCausalTrace(snap);
  assert.equal(rep.recomputable[0].matched, true);
  assert.equal(rep.recomputable[1].verification, 'uncovered');
  assert.equal(rep.complete, false);
  trace.dispose();
});

test('CLI replay-world-decisions.mjs handles self-check, trace, compare, paired, incomplete, and bad inputs', (t) => {
  const dir = makeTempDir(t);
  const worldId = 'world_cli_01';
  const selfKey = subjectKey({ worldId, kind: 'actor', id: 'a1' });
  const otherKey = subjectKey({ worldId, kind: 'actor', id: 'a2' });
  const selfSubj = { key: selfKey, kind: 'actor', tags: [], values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 } };
  const cands = [
    { id: 'share', verb: 'share', targetKey: otherKey, score: 1, features: {} },
    { id: 'warn', verb: 'warn', targetKey: otherKey, score: 1, features: {} },
  ];

  const sc = runCli(['--self-check', '--json']);
  assert.equal(sc.status, 0, sc.stderr || sc.stdout);
  assert.equal(JSON.parse(sc.stdout).ok, true);

  const build = (known, extraDup = false, limit = 16) => {
    const tr = createCausalTrace({ limit, worldId, generatorVersion: 1 });
    tr.wrapDecide(chooseIntent)({ self: selfSubj, known, candidates: cands, frame: { gameSec: 1000, tick: 1 } });
    const ev = {
      kind: 'consequence', status: 'settled', ok: true, applied: true,
      eventId: 'ev_1', type: 'resource.gathered', actorId: 'a1',
      sourceKey: subjectKey({ worldId, kind: 'site', id: 's1' }), targetKey: selfKey,
      commandId: 'cmd_1', gameSec: 1000, eventDigest: computeDeterministicHash128('ev1'),
    };
    tr.record(ev);
    if (extraDup) tr.record({ ...ev, status: 'duplicate', applied: false, duplicate: true, idempotentReplay: true });
    const snap = tr.snapshot();
    tr.dispose();
    return snap;
  };

  const basePath = path.join(dir, 'base.json');
  const dupPath = path.join(dir, 'dup.json');
  const diffPath = path.join(dir, 'diff.json');
  const pairedOkPath = path.join(dir, 'paired-ok.json');
  const truncPath = path.join(dir, 'trunc.json');
  const badJsonPath = path.join(dir, 'bad.json');
  const protoPath = path.join(dir, 'proto.json');

  const baseSnap = build([{ key: otherKey, observedAt: 500, expiresAt: 2000, relation: 'ally' }]);
  const dupSnap = build([{ key: otherKey, observedAt: 500, expiresAt: 2000, relation: 'ally' }], true);
  const diffSnap = build([{ key: otherKey, observedAt: 500, expiresAt: 2000, kind: 'theft', role: 'witness', outcome: 'stolen' }]);
  const truncSnap = build([{ key: otherKey, observedAt: 500, expiresAt: 2000, relation: 'ally' }], false, 1);

  fs.writeFileSync(basePath, JSON.stringify(baseSnap));
  fs.writeFileSync(dupPath, JSON.stringify(dupSnap));
  fs.writeFileSync(diffPath, JSON.stringify(diffSnap));
  fs.writeFileSync(pairedOkPath, JSON.stringify({ baseline: baseSnap, candidate: dupSnap }));
  fs.writeFileSync(truncPath, JSON.stringify(truncSnap));
  fs.writeFileSync(badJsonPath, '{not json');
  fs.writeFileSync(protoPath, '{"__proto__":{"polluted":true}}');

  assert.equal(runCli(['--trace', basePath, '--json']).status, 0);
  assert.equal(runCli(['--paired', pairedOkPath, '--json']).status, 0);

  const cmp = runCli(['--baseline', basePath, '--candidate', diffPath, '--json']);
  assert.equal(cmp.status, 1);
  assert.equal(JSON.parse(cmp.stdout).firstDivergence.category, 'choice');

  const trRes = runCli(['--trace', truncPath, '--json']);
  assert.equal(trRes.status, 1);
  assert.equal(JSON.parse(trRes.stdout).complete, false);

  const verRes = runCli(['--trace', basePath, '--expected-policy-version', 'decision_policy_v99', '--json']);
  assert.equal(verRes.status, 1);
  assert.equal(JSON.parse(verRes.stdout).status, 'version_mismatch');

  // Bad inputs must all exit non-zero (exit code 2).
  assert.equal(runCli([]).status, 2);
  assert.equal(runCli(['--trace', path.join(dir, 'missing.json')]).status, 2);
  assert.equal(runCli(['--trace', badJsonPath]).status, 2);
  assert.equal(runCli(['--trace', protoPath]).status, 2);
  assert.equal(runCli(['--baseline', basePath]).status, 2);
  assert.equal(runCli(['--self-check', '--trace', basePath]).status, 2);
  assert.equal(runCli(['--trace', basePath, 'extra_arg']).status, 2);
  assert.equal(runCli(['--trace', basePath, '--max-bytes', '10']).status, 2);
  assert.equal(runCli(['--trace', basePath, '--expected-generator-version', '-1']).status, 2);
  assert.equal(runCli(['--help']).status, 0);
});

test('wrapDecide exposes immutable innermost wrappedTarget and isolates observer errors', () => {
  const worldId = 'world_wrap_target_01';
  const traceA = createCausalTrace({ limit: 16, worldId });
  const traceB = createCausalTrace({ limit: 16, worldId });
  const traceOff = createCausalTrace({ enabled: false, limit: 8, worldId });

  const rawIntent = (input) => ({ id: input.candidates[0].id, reasons: ['raw'] });
  const rawNpc = (npc) => ({ actorId: npc.actorId, kind: 'idle', intent: null });

  assert.equal(traceOff.wrapDecide(rawIntent), rawIntent);
  assert.equal(Object.hasOwn(rawIntent, 'wrappedTarget'), false);

  for (const [mode, raw] of [['intent', rawIntent], ['npc', rawNpc]]) {
    const once = traceA.wrapDecide(raw, { mode });
    const twice = traceB.wrapDecide(once, { mode });
    const desc = Object.getOwnPropertyDescriptor(once, 'wrappedTarget');
    assert.deepEqual(desc, {
      value: raw,
      enumerable: false,
      writable: false,
      configurable: false,
    });
    assert.equal(Object.keys(once).includes('wrappedTarget'), false);
    assert.equal(once.wrappedTarget, raw);
    assert.equal(twice.wrappedTarget, raw);
    assert.throws(() => {
      once.wrappedTarget = () => null;
    }, TypeError);
    assert.throws(() => {
      Object.defineProperty(once, 'wrappedTarget', { value: () => null });
    }, TypeError);
  }

  // An accessor on wrappedTarget is never invoked; wrapper falls back to the supplied function.
  let targetGetterRan = false;
  const getterFn = () => null;
  Object.defineProperty(getterFn, 'wrappedTarget', {
    get() {
      targetGetterRan = true;
      return rawIntent;
    },
  });
  const wrappedGetterFn = traceA.wrapDecide(getterFn);
  assert.equal(targetGetterRan, false);
  assert.equal(wrappedGetterFn.wrappedTarget, getterFn);

  // Observer exceptions never alter returned decision reference or throw in either mode.
  const sentinelIntent = Object.freeze({ id: 'keep', reasons: ['ok'] });
  const explodingIntent = traceA.wrapDecide(() => sentinelIntent, {
    mode: 'intent',
    getMeta: () => {
      throw new Error('meta_boom');
    },
  });
  const selfSubj = {
    key: subjectKey({ worldId, kind: 'actor', id: 'a1' }),
    kind: 'actor',
    tags: [],
    values: { intelligence: 10, morale: 0.5, hunger: 0.5, boldness: 0.5, sociability: 0.5 },
  };
  const intentRes = explodingIntent({
    self: selfSubj,
    known: [],
    candidates: [{ id: 'keep', verb: 'idle', targetKey: null, score: 1, features: {} }],
    frame: { gameSec: 100, tick: 1 },
  });
  assert.equal(intentRes, sentinelIntent);

  const sentinelNpc = Object.freeze({ actorId: 'npc_1', kind: 'idle' });
  const npcCtx = { roll: () => 0.25 };
  Object.defineProperty(npcCtx, 'poison', {
    enumerable: true,
    get() {
      throw new Error('ctx_getter_boom');
    },
  });
  const tracedNpc = traceA.wrapDecide(() => sentinelNpc, {
    mode: 'npc',
    getMeta: () => {
      throw new Error('npc_meta_boom');
    },
  });
  assert.equal(tracedNpc({ actorId: 'npc_1' }, npcCtx), sentinelNpc);
  assert.ok(traceA.getStats().observerErrors >= 2);

  traceA.dispose();
  traceB.dispose();
  traceOff.dispose();
});

test('MonsterTactics, CampSimulation, WildPopulation, and CombatChoices preserve decisions with traced chooseIntent', () => {
  const worldId = 'world_t20o2_parity';
  const keyedRoll = (seed) => (key) => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
  const clock = new WorldClock({ totalGameSeconds: 14 * 3600 });
  const baseFrame = {
    simMs: 50,
    dtMs: 50,
    tick: 1,
    revision: 1,
    interval: null,
    date: clock.getCalendarDate(),
    weather: 'clear',
    gameSec: 14 * 3600,
    gameSeconds: 14 * 3600,
    worldId,
    authority: 'solo',
    domainId: 0,
    floorId: 0,
    spatialRevision: 1,
  };

  // 1. MonsterTactics: all 4 chooseIntent call sites (candidates, item, targets, socialTarget).
  {
    const trace = createCausalTrace({ limit: 32, worldId });
    const wrapped = trace.wrapDecide(chooseIntent);
    const allyKey = subjectKey({ worldId, kind: 'actor', id: 'ally_1' });
    const actor = {
      actorId: 'gob_1',
      pos: { x: 0, y: 0, z: 0 },
      alive: true,
      hpRatio: 0.9,
      int: 8,
      role: 'DPS',
      fearless: false,
      silenced: false,
      parts: ['arm_r', 'arm_l', 'leg', 'throat'],
      brokenParts: [],
      equippedIds: [],
      availableActions: ['idle', 'walk', 'run', 'roar', 'backstep', 'attack_melee', 'attack_charge'],
    };
    const common = {
      frame: baseFrame,
      worldId,
      role: 'flank',
      moves: MOVE_MATRIX,
      ready: () => true,
      reachable: () => true,
      home: { x: 0, y: 0, z: 0 },
      escape: { x: -8, y: 0, z: 0 },
      regroup: { x: -4, y: 0, z: 0 },
      values: { boldness: 0.65, sociability: 0.55, hunger: 0.85 },
      known: [],
      roll: (purpose, ordinal) => keyedRoll('mt')(`${purpose}:${ordinal}`),
    };
    const contexts = [
      {
        ...common,
        candidates: [
          { id: 'alert_camp', verb: 'warn', targetKey: null, score: 1.5, features: { alert: 1 } },
          { id: 'hold_quiet', verb: 'idle', targetKey: null, score: 0.5, features: {} },
        ],
      },
      {
        ...common,
        item: { id: 'ration_crate_1', kind: 'food', pos: { x: 1, y: 0, z: 0 }, owned: true, ownerId: 'ally_1' },
      },
      {
        ...common,
        includeTactics: true,
        targets: [
          { actorId: 'foe_1', pos: { x: 2, y: 0, z: 0 }, alive: true, visible: true, hpRatio: 0.4, reachable: true },
        ],
      },
      {
        ...common,
        known: [{ key: allyKey, observedAt: 14 * 3600 - 60, expiresAt: 14 * 3600 + 600, relation: 'ally' }],
        socialTarget: { actorId: 'ally_1', key: allyKey, pos: { x: 2, y: 0, z: 1 } },
      },
    ];
    for (const ctx of contexts) {
      const off = decideMonster(actor, ctx);
      const fallback = decideMonster(actor, { ...ctx, chooseIntent: 'not_a_function' });
      const on = decideMonster(actor, { ...ctx, chooseIntent: wrapped });
      assert.deepEqual(fallback, off);
      assert.deepEqual(on, off);
    }
    const snap = trace.snapshot();
    assert.equal(snap.rejectedRecords, 0);
    assert.equal(snap.observerErrors, 0);
    assert.equal(snap.entries.filter((e) => e.kind === 'decision').length, 4);
    assert.equal(replayCausalTrace(snap).ok, true);
    trace.dispose();
  }

  // 2. CampSimulation: reserveItems food selection + decideMonster socialTarget pass-through.
  {
    const trace = createCausalTrace({ limit: 32, worldId });
    const spawn = {
      regionId: 'north',
      campId: 'o2_camp',
      biomeId: 'frost',
      capacity: 3,
      ring: 'R3',
      allowedTiers: [0, 1],
      center: { x: 0, y: 0, z: 0 },
      radiusM: 30,
      anchors: [
        { id: 'fire_1', kind: 'fire', pos: { x: 0, y: 0, z: 0 }, slots: 4, roofed: false },
        { id: 'bed_1', kind: 'bed', pos: { x: -3, y: 0, z: 0 }, slots: 4, roofed: false },
        { id: 'route_1', kind: 'route', pos: { x: 5, y: 0, z: 0 }, slots: 2, roofed: false },
        { id: 'esc_1', kind: 'escape', pos: { x: -8, y: 0, z: 0 }, slots: 2, roofed: false },
      ],
    };
    const buildRoster = () => {
      const roster = rollCamp(spawn, { species: SPECIES.goblin_scavenger, roll: keyedRoll('camp-roster') });
      const [a0, a1, a2] = roster.actors;
      a0.pos = { x: 0, y: 0, z: 0 };
      a1.pos = { x: 1, y: 0, z: 0 };
      a2.pos = { x: -1, y: 0, z: 0 };
      const allyKey = subjectKey({ worldId, kind: 'actor', id: a0.actorId });
      roster.records = [
        { actorId: a0.actorId, morale: 80, hungry: false },
        {
          actorId: a1.actorId,
          morale: 80,
          hungry: false,
          values: { hunger: 0.2, boldness: 0.55, sociability: 0.8 },
          known: [{ key: allyKey, observedAt: baseFrame.gameSec - 30, expiresAt: baseFrame.gameSec + 600, relation: 'ally' }],
        },
        { actorId: a2.actorId, morale: 80, hungry: true, values: { hunger: 0.9, boldness: 0.6 } },
      ];
      return roster;
    };
    const makeCamp = (chooseIntentPort) => {
      const roster = buildRoster();
      const [a0, a1, a2] = roster.actors;
      const sim = new CampSimulation({
        roll: keyedRoll('camp-step'),
        species: SPECIES,
        worldId,
        reachable: () => true,
        observe: (actorId) => {
          if (actorId === a1.actorId) {
            return [{
              kind: 'ally',
              sourceId: a0.actorId,
              origin: { x: 0, y: 0, z: 0 },
            }];
          }
          if (actorId === a2.actorId) {
            return [{
              kind: 'food',
              sourceId: 'camp_ration_1',
              origin: { x: 2, y: 0, z: 0 },
              owned: true,
              ownerId: a1.actorId,
            }];
          }
          return [];
        },
        ...(chooseIntentPort !== undefined ? { chooseIntent: chooseIntentPort } : {}),
      });
      sim.mount(spawn, roster);
      return sim;
    };
    const players = [{ actorId: 'hero_1', pos: { x: 0, y: 0, z: 4 }, alive: true }];
    const offOut = makeCamp(undefined).step(baseFrame, players);
    const fallbackOut = makeCamp(42).step(baseFrame, players);
    const onOut = makeCamp(trace.wrapDecide(chooseIntent)).step(baseFrame, players);
    assert.deepEqual(fallbackOut, offOut);
    assert.deepEqual(onOut, offOut);

    const snap = trace.snapshot();
    assert.equal(snap.rejectedRecords, 0);
    assert.equal(snap.observerErrors, 0);
    const decisionEntries = snap.entries.filter((e) => e.kind === 'decision');
    assert.equal(decisionEntries.length, 2);
    assert.equal(replayCausalTrace(snap).ok, true);
    trace.dispose();
  }

  // 3. WildPopulation: food selection and danger selection.
  {
    const trace = createCausalTrace({ limit: 32, worldId });
    const spec = families.wild.deer;
    const biomeId = spec.biomes[0];
    const site = {
      id: 'wild_site_o2',
      center: { x: 0, y: 0, z: 0 },
      radiusM: 35,
      capacity: 6,
      habitatId: spec.family.habitats[0],
      biomeId,
      anchors: [
        { id: 'grove_1', kind: 'grove', pos: { x: -4, y: 0, z: 0 }, slots: 4, active: true },
        { id: 'meadow_1', kind: 'meadow', pos: { x: 4, y: 0, z: 0 }, slots: 4, active: true },
      ],
    };
    const makeWild = (chooseIntentPort) => {
      const pop = new WildPopulation({
        profiles: families.wild,
        roll: keyedRoll('wild-step'),
        reachable: () => true,
        worldId,
        observe: (actorId) => {
          if (actorId === 'deer_food') {
            return [{ kind: 'food', sourceId: 'berry_patch_1', origin: { x: 2, y: 0, z: 0 }, owned: true }];
          }
          if (actorId === 'deer_danger') {
            return [{ kind: 'threat', sourceId: 'predator_1', origin: { x: 3, y: 0, z: 0 } }];
          }
          return [];
        },
        ...(chooseIntentPort !== undefined ? { chooseIntent: chooseIntentPort } : {}),
      });
      const members = [
        { actorId: 'deer_food', pos: { x: 0, y: 0, z: 0 }, values: { hunger: 0.85, boldness: 0.5 } },
        { actorId: 'deer_danger', pos: { x: 20, y: 0, z: 0 }, values: { boldness: 0.35 } },
      ];
      pop.mount(site, {
        actors: members.map((m) => ({
          actorId: m.actorId,
          pos: { ...m.pos },
          alive: true,
          hpRatio: 1,
          parts: [...spec.parts],
          brokenParts: [],
          availableActions: [...spec.availableActions],
          equippedIds: [],
          values: { ...m.values },
        })),
        appearances: members.map((m, idx) => appearance(m.actorId, spec.speciesId, biomeId, 0, String(idx + 1).padStart(8, '0'), [])),
      });
      return pop;
    };
    const wildFrame = { ...baseFrame, players: [{ pos: { x: 0, y: 0, z: 4 }, alive: true }] };
    const offOut = makeWild(undefined).step(wildFrame);
    const fallbackOut = makeWild({}).step(wildFrame);
    const onOut = makeWild(trace.wrapDecide(chooseIntent)).step(wildFrame);
    assert.deepEqual(fallbackOut, offOut);
    assert.deepEqual(onOut, offOut);

    const snap = trace.snapshot();
    assert.equal(snap.rejectedRecords, 0);
    assert.equal(snap.observerErrors, 0);
    assert.equal(snap.entries.filter((e) => e.kind === 'decision').length, 2);
    assert.equal(replayCausalTrace(snap).ok, true);
    trace.dispose();
  }

  // 4. CombatChoices.chooseCombatAction.
  {
    const trace = createCausalTrace({ limit: 16, worldId });
    const catalog = createEncounterCatalog();
    const heroUnit = createCharacter({
      id: 'hero_ai',
      name: 'hero_ai',
      classId: 'fighter',
      level: 5,
      faction: 'party',
      position: { x: 0, y: 0, z: 0 },
    });
    heroUnit.knownActions = ['basic_melee'];
    const foeUnit = createCharacter({
      id: 'bandit_1',
      name: 'bandit_1',
      classId: 'fighter',
      level: 3,
      faction: 'hostile',
      position: { x: 1.5, y: 0, z: 0 },
    });
    const combatInput = {
      actor: combatActor(heroUnit, { controller: 'npc_ai', role: 'DPS', squadIndex: 0 }),
      unit: heroUnit,
      catalog,
      allies: [],
      enemies: [{ actor: combatActor(foeUnit, null), unit: foeUnit }],
      frame: { worldId, gameSec: baseFrame.gameSec, simMs: 1000, dtMs: 100, round: 1, tick: 10, revision: 1 },
      budget: { actionsRemaining: 1, bonusActionsRemaining: 1, reactionsRemaining: 1, moveRemainingMeters: 9, hp: 40 },
      ready: () => true,
      canSee: () => true,
      isWalkable: () => true,
      roll: (purpose, ordinal) => keyedRoll('combat')(`${purpose}:${ordinal}`),
    };
    const offOut = chooseCombatAction(combatInput);
    const fallbackOut = chooseCombatAction({ ...combatInput, chooseIntent: null });
    const onOut = chooseCombatAction({ ...combatInput, chooseIntent: trace.wrapDecide(chooseIntent) });
    assert.equal(offOut.ok, true);
    assert.ok(offOut.chosenId);
    assert.deepEqual(fallbackOut, offOut);
    assert.deepEqual(onOut, offOut);

    const snap = trace.snapshot();
    assert.equal(snap.rejectedRecords, 0);
    assert.equal(snap.observerErrors, 0);
    const decisions = snap.entries.filter((e) => e.kind === 'decision');
    assert.equal(decisions.length, 2); // target selection + action selection after WP-21R
    assert.equal(decisions.at(-1).recordedChoice.id, offOut.chosenId);
    assert.equal(replayCausalTrace(snap).ok, true);
    trace.dispose();
  }
});
