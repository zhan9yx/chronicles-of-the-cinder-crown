import test from 'node:test';
import assert from 'node:assert/strict';

import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import { ResidentScheduleAndLivelihoodService } from '../src/domain/population/ResidentScheduleAndLivelihoodService.js';
import {
  ObservableAffinityBehaviorBridge,
  assertZeroNumericAffinityLeak,
} from '../src/extensions/companions/ObservableAffinityBehaviorBridge.js';
import { HiddenAffinityEngine } from '../src/systems/HiddenAffinityAndNpcLifeAI.js';
import { createActorId, createInstanceId, createWorldId } from '../src/core/IdentityIds.js';
import { readFrame, subject, subjectKey, worldFact } from '../src/domain/world/WorldContext.js';
import { createWorldSystems } from '../src/app/WorldSystems.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { createNpc, promoteNpc, residentRestrictions } from '../src/ai/npc/LivingNpcActor.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';
import { decideNpc, planNpc, rankGoals } from '../src/ai/npc/NpcUtilityPlanner.js';
import { WitnessAndDisposition } from '../src/ai/npc/WitnessAndDisposition.js';
import { decisionSelf } from '../src/ai/ActorDisposition.js';
import { chooseIntent, toDecisionFrame } from '../src/ai/DecisionPolicy.js';
import { createCausalTrace } from '../src/app/CausalTrace.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn20-resident-mind-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn20-resident-mind-other' });

function makeNpcFrame(tick, { day = 1, hour = 9, minute = 0, secOffset = 0, weather = 'clear', revision = 1, dtMs = 50, worldId = WORLD_ID } = {}) {
  const baseSec = day * 86400 + hour * 3600 + minute * 60 + secOffset;
  const totalSecOfDay = (hour * 3600 + minute * 60 + secOffset) % 86400;
  const h = Math.floor(totalSecOfDay / 3600);
  const m = Math.floor((totalSecOfDay % 3600) / 60);
  const s = Math.floor(totalSecOfDay % 60);
  const phase = h >= 22 || h < 5 ? 'night' : h < 7 ? 'dawn' : h < 12 ? 'morning' : h < 14 ? 'noon' : h < 17 ? 'afternoon' : h < 19 ? 'golden_hour' : 'dusk';
  return {
    tick,
    simMs: tick * Math.max(16, dtMs || 16),
    dtMs,
    gameSeconds: baseSec,
    revision,
    weather,
    worldId,
    date: { day, dayOfSeason: day, season: 'spring', year: 1, hour: h, minute: m, second: s, secondOfDay: totalSecOfDay, phase },
    interval: null,
  };
}

function makeRegistryWithEdges(residents, edges = []) {
  const byId = new Map(residents.map(r => [r.actorId, r]));
  return {
    listActorIds: () => [...byId.keys()].sort(),
    getActor: actorId => byId.get(actorId) ?? null,
    getSocialEdgesForActor: actorId => edges.filter(e => e.fromActorId === actorId || e.toActorId === actorId),
  };
}

function makeResident(actorId, extra = {}) {
  return {
    actorId,
    polityId: 'kingdom_morningstar',
    factionId: 'kingdom_morningstar',
    scheduleId: actorId,
    inventoryId: `inv:${actorId}`,
    homeSlotId: `home:${actorId}`,
    workplaceSlotId: `work:${actorId}`,
    ceiling: 'L2',
    stats: { courage: 0.55, intelligence: 10, skillId: 'basic_melee', role: 'SUPPORT' },
    preferences: { temperamentTag: 'contract_minded' },
    ...extra,
  };
}

test('reference exemplar: stallkeeper reports theft, walled-off kin only becomes wary after face-to-face relay, reconciliation returns to current shift, promotion grants no new secret', () => {
  const pop = new LivingPopulationRegistry({ worldId: WORLD_ID, worldSeed: 'T20-EXEMPLAR-SEED' });
  const graph = pop.ensureSettlementPopulated('village_morningstar_millbrook');
  const schedules = new ResidentScheduleAndLivelihoodService({ worldId: WORLD_ID });

  // Locate a real household kinship edge (spouse or parent_child) and a resident without an edge to the speaker.
  const kinEdge = graph.relations.find(e => e.active && (e.kind === 'spouse' || e.kind === 'parent_child'));
  assert.ok(kinEdge, 'expected real kinship edge in settlement graph');
  const stallkeeperBase = pop.getActor(kinEdge.fromActorId);
  const kinBase = pop.getActor(kinEdge.toActorId);
  const stallEdges = new Set(
    pop.getSocialEdgesForActor(stallkeeperBase.actorId).flatMap(e => [e.fromActorId, e.toActorId]),
  );
  const victimBase = graph.residents.find(r => r.actorId !== stallkeeperBase.actorId && r.actorId !== kinBase.actorId);
  const strangerBase = graph.residents.find(
    r => r.actorId !== stallkeeperBase.actorId && r.actorId !== kinBase.actorId
      && r.actorId !== victimBase.actorId && !stallEdges.has(r.actorId),
  );
  // Find a third-hop contact connected to kin (and distinct from stallkeeper/victim).
  const kinEdges = pop.getSocialEdgesForActor(kinBase.actorId);
  const secondHopEdge = kinEdges.find(e => {
    const other = e.fromActorId === kinBase.actorId ? e.toActorId : e.fromActorId;
    return e.active && e.kind !== 'water_dispute' && other !== stallkeeperBase.actorId && other !== victimBase.actorId;
  });
  const secondHopBase = secondHopEdge
    ? pop.getActor(secondHopEdge.fromActorId === kinBase.actorId ? secondHopEdge.toActorId : secondHopEdge.fromActorId)
    : makeResident(createActorId({ deterministicSeed: 't20-kin-friend' }), { polityId: stallkeeperBase.polityId });
  const extraEdges = secondHopEdge ? [] : [{
    edgeId: 'rel_kin_friend',
    kind: 'old_friendship',
    fromActorId: kinBase.actorId,
    toActorId: secondHopBase.actorId,
    active: true,
  }];
  assert.ok(stallkeeperBase && kinBase && victimBase && strangerBase && secondHopBase);

  const thiefId = createActorId({ deterministicSeed: 't20-thief' });
  const guardId = createActorId({ deterministicSeed: 't20-guard' });
  const decorated = new Map([
    [stallkeeperBase.actorId, { ...stallkeeperBase, ceiling: 'L1', stats: { courage: 0.55, intelligence: 10 } }],
    [kinBase.actorId, { ...kinBase, ceiling: 'L1', stats: { courage: 0.5, intelligence: 10, sociability: 0.5 } }],
    [victimBase.actorId, { ...victimBase, ceiling: 'L1', stats: { courage: 0.55, intelligence: 10 } }],
    [strangerBase.actorId, { ...strangerBase, ceiling: 'L1', stats: { courage: 0.5, intelligence: 10 } }],
    [secondHopBase.actorId, { ...secondHopBase, ceiling: 'L1', stats: { courage: 0.5, intelligence: 10 } }],
  ]);
  const registry = {
    listActorIds: () => [...decorated.keys()].sort(),
    getActor: id => decorated.get(id) ?? null,
    getSocialEdgesForActor: id => [
      ...(pop.getSocialEdgesForActor(id) ?? []),
      ...extraEdges.filter(e => e.fromActorId === id || e.toActorId === id),
    ],
  };

  let stallkeeperAnchor = stallkeeperBase.workplaceSlotId;
  let kinInPerson = false;
  let relayTargetsForStall = [];
  let tradeWithThief = false;
  const anchors = [
    { id: stallkeeperBase.workplaceSlotId, pos: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { id: stallkeeperBase.favoriteTavernSlotId, pos: { x: 20, y: 0, z: 4 }, domainId: 0, floorId: 0 },
    { id: stallkeeperBase.homeSlotId, pos: { x: -4, y: 0, z: 6 }, domainId: 0, floorId: 0 },
    { id: kinBase.homeSlotId, pos: { x: -4, y: 0, z: 6 }, domainId: 0, floorId: 0 },
    { id: 'guard_post', pos: { x: 12, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  ];

  const witness = new WitnessAndDisposition({
    worldId: WORLD_ID,
    reportRadiusM: 18,
    lineOfSight: (_from, to, actorId) => {
      if (actorId === stallkeeperBase.actorId && to.x === 0 && to.z === 0) return true;
      if (actorId === stallkeeperBase.actorId && kinInPerson && to.x === -4) return true;
      return false;
    },
  });

  const secrets = [
    { id: 'public_bread', layer: 'L1', lineZh: '早市的面粉刚到。', knownBy: [stallkeeperBase.actorId], requiredFlags: [] },
    { id: 'guild_ledger', layer: 'L2', lineZh: '行会暗账藏在窖底。', knownBy: [stallkeeperBase.actorId], requiredFlags: [] },
    { id: 'vault_secret', layer: 'L3', lineZh: '地窖铁门后还有密道。', knownBy: [stallkeeperBase.actorId], requiredFlags: ['unlocked'] },
    { id: 'other_secret', layer: 'L1', lineZh: '别人私下藏的钥匙。', knownBy: [victimBase.actorId], requiredFlags: [] },
  ];

  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry,
    schedules,
    witness,
    planner: {
      contextFor: actorId => ({
        anchors,
        domainId: 0,
        floorId: 0,
        guardAnchorId: 'guard_post',
        guardId: stallkeeperAnchor === 'guard_post' ? guardId : undefined,
        currentAnchorId: actorId === stallkeeperBase.actorId ? stallkeeperAnchor : kinBase.homeSlotId,
        relayTargets: actorId === stallkeeperBase.actorId ? relayTargetsForStall : undefined,
        ...(tradeWithThief && actorId === kinBase.actorId ? { trade: true, partnerId: thiefId, includeIntent: true } : {}),
        includeExecution: true,
      }),
    },
    dialogue: {
      contextFor: () => ({
        facts: secrets,
        flags: ['unlocked'],
        options: [
          { id: 'ask_bread', factId: 'public_bread' },
          { id: 'ask_ledger', factId: 'guild_ledger' },
          { id: 'ask_vault', factId: 'vault_secret' },
        ],
      }),
    },
  });

  schedules.advanceClock({ settlementGraphs: [graph], hourOfDay: 9, dayNumber: 1, seasonId: 'spring' });
  const f1 = makeNpcFrame(1, { hour: 9 });
  engine.step(f1);

  const theftEvent = {
    eventId: 'evt_theft_1',
    type: 'crime.theft',
    actorId: thiefId,
    gameSec: f1.gameSeconds,
    payload: {
      victimId: victimBase.actorId,
      sourceId: thiefId,
      factionId: victimBase.polityId,
      origin: { x: 0, y: 0, z: 0 },
      domainId: 0,
      floorId: 0,
      ttlSec: 1800,
    },
  };

  const obs = witness.observe(theftEvent, [
    { actorId: stallkeeperBase.actorId, pos: { x: 2, y: 0, z: 0 }, factionId: stallkeeperBase.polityId, domainId: 0, floorId: 0, courage: 0.55 },
    { actorId: kinBase.actorId, pos: { x: 2, y: 0, z: 2 }, factionId: kinBase.polityId, domainId: 0, floorId: 0, courage: 0.5 },
  ]);
  assert.deepEqual(obs.witnessIds, [stallkeeperBase.actorId]);
  assert.equal(obs.reportId, 'case:evt_theft_1');
  assert.equal(witness.stance(stallkeeperBase.actorId), 'HOSTILE');
  assert.equal(witness.stance(kinBase.actorId), 'NEUTRAL');
  assert.deepEqual(witness.getObservation('evt_theft_1').reasons, [{ actorId: kinBase.actorId, reason: 'occluded' }]);

  // Tampered payload adding walled-off kin and raw guest witnesses is ignored because witness verified evt_theft_1.
  const consumeRes = engine.consume({
    ...theftEvent,
    payload: {
      ...theftEvent.payload,
      witnessIds: [stallkeeperBase.actorId, kinBase.actorId, strangerBase.actorId],
      witnesses: [{ actorId: strangerBase.actorId }],
    },
  });
  assert.equal(consumeRes.ok, true);
  assert.equal(consumeRes.applied, true);
  assert.deepEqual(consumeRes.witnessIds, [stallkeeperBase.actorId]);
  assert.equal(consumeRes.reportId, 'case:evt_theft_1');
  assert.equal(engine.get(kinBase.actorId).stance, 'NEUTRAL');
  assert.equal(engine.get(strangerBase.actorId).stance, 'NEUTRAL');
  assert.equal(engine.getInterrupt(stallkeeperBase.actorId).kind, 'report');

  // Tick 2: stallkeeper heads to guard_post (report preempts routine and relay).
  relayTargetsForStall = [{ actorId: kinBase.actorId, anchorId: kinBase.homeSlotId, pos: { x: -4, y: 0, z: 6 }, domainId: 0, floorId: 0, reachable: true }];
  const d2 = new Map(engine.step(makeNpcFrame(2, { hour: 9, secOffset: 10 })).map(d => [d.actorId, d]));
  const stallMove = d2.get(stallkeeperBase.actorId);
  assert.equal(stallMove.kind, 'move');
  assert.equal(stallMove.anchorId, 'guard_post');
  assert.deepEqual(stallMove.destination, { x: 12, y: 0, z: 0 });
  assert.equal(stallMove.execution.phase, 'move');
  assert.equal(stallMove.execution.goal, 'report');
  assert.deepEqual(stallMove.execution.planSteps, ['approach', 'report', 'return']);
  assert.equal(stallMove.execution.move.maxPathNodes, 180);

  // Walled-off kin still trades normally with thief before any relay.
  tradeWithThief = true;
  const d2b = new Map(engine.step(makeNpcFrame(3, { hour: 9, secOffset: 20 })).map(d => [d.actorId, d]));
  assert.equal(d2b.get(kinBase.actorId).intent.verb, 'trade');

  // Tick 4: stallkeeper arrives at guard_post and emits executable report signal; case is filed once.
  stallkeeperAnchor = 'guard_post';
  const d4 = new Map(engine.step(makeNpcFrame(4, { hour: 9, secOffset: 30 })).map(d => [d.actorId, d]));
  const stallReport = d4.get(stallkeeperBase.actorId);
  assert.equal(stallReport.kind, 'signal');
  assert.equal(stallReport.execution.phase, 'signal');
  assert.equal(stallReport.execution.signal.kind, 'report');
  assert.equal(stallReport.execution.signal.reportId, 'case:evt_theft_1');
  assert.equal(stallReport.execution.arrival.verified, true);
  assert.deepEqual(witness.report('case:evt_theft_1', guardId), {
    ok: true,
    value: { factionId: victimBase.polityId, bountyDelta: 1 },
  });
  assert.equal(witness.report('case:evt_theft_1', guardId).code, 'ALREADY_FILED');
  engine.consume({ eventId: 'evt_reported_1', type: 'npc.reported', payload: { npcId: stallkeeperBase.actorId, reportId: 'case:evt_theft_1', guardId } });
  assert.equal(engine.getInterrupt(stallkeeperBase.actorId), null);

  // Relay while not reachable / behind wall / stranger / wrong floor are all rejected.
  const relaySec = f1.gameSeconds + 40;
  assert.equal(engine.consume({
    eventId: 'rel_bad_wall', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: relaySec,
    payload: { fromActorId: stallkeeperBase.actorId, toActorId: kinBase.actorId, sourceEventId: 'evt_theft_1', reachable: false },
  }).code, 'NOT_REACHABLE');
  assert.equal(engine.consume({
    eventId: 'rel_bad_los', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: relaySec,
    payload: {
      fromActorId: stallkeeperBase.actorId, toActorId: kinBase.actorId, sourceEventId: 'evt_theft_1',
      reachable: true, fromPos: { x: -4, y: 0, z: 5 }, toPos: { x: -4, y: 0, z: 6 },
    },
  }).code, 'OCCLUDED');
  assert.equal(engine.consume({
    eventId: 'rel_bad_stranger', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: relaySec,
    payload: { fromActorId: stallkeeperBase.actorId, toActorId: strangerBase.actorId, sourceEventId: 'evt_theft_1', reachable: true },
  }).code, 'NO_SOCIAL_EDGE');
  assert.equal(engine.consume({
    eventId: 'rel_bad_floor', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: relaySec,
    payload: { fromActorId: stallkeeperBase.actorId, toActorId: kinBase.actorId, sourceEventId: 'evt_theft_1', reachable: true, fromFloorId: 0, toFloorId: 1 },
  }).code, 'FLOOR_MISMATCH');
  assert.equal(engine.get(kinBase.actorId).stance, 'NEUTRAL');

  // After report clears, planner routes stallkeeper to kin for face-to-face relay.
  const d5 = new Map(engine.step(makeNpcFrame(5, { hour: 9, secOffset: 50 })).map(d => [d.actorId, d]));
  assert.equal(d5.get(stallkeeperBase.actorId).execution.goal, 'relay');
  assert.equal(d5.get(stallkeeperBase.actorId).anchorId, kinBase.homeSlotId);

  // Face-to-face arrival -> signal -> committed one-hop relay makes kin WARY (not HOSTILE, no report).
  stallkeeperAnchor = kinBase.homeSlotId;
  kinInPerson = true;
  relayTargetsForStall = [{ actorId: kinBase.actorId, anchorId: kinBase.homeSlotId, pos: { x: -4, y: 0, z: 6 }, domainId: 0, floorId: 0, reachable: true, inPerson: true }];
  const d6 = new Map(engine.step(makeNpcFrame(6, { hour: 9, secOffset: 60 })).map(d => [d.actorId, d]));
  assert.equal(d6.get(stallkeeperBase.actorId).execution.signal.kind, 'relay');
  assert.equal(d6.get(stallkeeperBase.actorId).execution.signal.edgeId, kinEdge.edgeId);

  const relayOk = engine.consume({
    eventId: 'rel_ok_1', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: f1.gameSeconds + 60,
    payload: {
      fromActorId: stallkeeperBase.actorId, toActorId: kinBase.actorId, sourceEventId: 'evt_theft_1',
      reachable: true, inPerson: true, fromPos: { x: -4, y: 0, z: 5 }, toPos: { x: -4, y: 0, z: 6 },
    },
  });
  assert.equal(relayOk.ok, true);
  assert.equal(relayOk.relayed, true);
  assert.equal(engine.get(kinBase.actorId).stance, 'WARY');
  assert.deepEqual(witness.pendingReportsFor(kinBase.actorId), []);
  // Kin is now wary of thief in talk and shifts away from trade (never confronts).
  const kinTalk = engine.interact({ commandId: 'talk_kin_wary', actorId: thiefId, npcId: kinBase.actorId, verb: 'talk', expectedRevision: 1 });
  assert.equal(kinTalk.ok, true);
  assert.equal(kinTalk.value.dialogue.lineZh, '有话就在这儿说吧。');
  const d7 = new Map(engine.step(makeNpcFrame(7, { hour: 9, secOffset: 70 })).map(d => [d.actorId, d]));
  assert.ok(['warn', 'yield'].includes(d7.get(kinBase.actorId).intent.verb));

  // Second-hop relay and cycle back to stallkeeper are strictly blocked; duplicate relay is idempotent.
  assert.equal(engine.consume({
    eventId: 'rel_hop2', type: 'npc.relayed', actorId: kinBase.actorId, gameSec: f1.gameSeconds + 70,
    payload: { fromActorId: kinBase.actorId, toActorId: secondHopBase.actorId, sourceEventId: 'evt_theft_1', reachable: true },
  }).code, 'NO_REBROADCAST');
  assert.equal(engine.consume({
    eventId: 'rel_cycle', type: 'npc.relayed', actorId: kinBase.actorId, gameSec: f1.gameSeconds + 70,
    payload: { fromActorId: kinBase.actorId, toActorId: stallkeeperBase.actorId, sourceEventId: 'evt_theft_1', reachable: true },
  }).code, 'NO_REBROADCAST');
  const relayDup = engine.consume({
    eventId: 'rel_ok_dup', type: 'npc.relayed', actorId: stallkeeperBase.actorId, gameSec: f1.gameSeconds + 75,
    payload: { fromActorId: stallkeeperBase.actorId, toActorId: kinBase.actorId, sourceEventId: 'evt_theft_1', reachable: true },
  });
  assert.equal(relayDup.ok, true);
  assert.equal(relayDup.applied, false);
  assert.equal(relayDup.alreadyKnown, true);
  assert.equal(engine.get(secondHopBase.actorId).stance, 'NEUTRAL');

  // Advance to dusk shift (19:00), reconcile -> stallkeeper returns to CURRENT dusk shift, not old morning stall.
  schedules.advanceClock({ settlementGraphs: [graph], hourOfDay: 19, dayNumber: 1, seasonId: 'spring' });
  const duskSlot = schedules.getResidentSchedule(stallkeeperBase.actorId).locationSlotId;
  const fDusk = makeNpcFrame(8, { hour: 19 });
  const recEvent = {
    eventId: 'evt_reconcile_1', type: 'npc.reconciled', actorId: thiefId, gameSec: fDusk.gameSeconds,
    payload: { npcId: stallkeeperBase.actorId, sourceId: thiefId, actorIds: [kinBase.actorId, victimBase.actorId] },
  };
  witness.observe(recEvent);
  engine.consume(recEvent);
  assert.equal(engine.get(stallkeeperBase.actorId).stance, 'NEUTRAL');
  assert.equal(engine.get(kinBase.actorId).stance, 'NEUTRAL');
  stallkeeperAnchor = stallkeeperBase.workplaceSlotId;
  const dDusk = new Map(engine.step(fDusk).map(d => [d.actorId, d]));
  assert.equal(dDusk.get(stallkeeperBase.actorId).anchorId, duskSlot);
  assert.equal(dDusk.get(kinBase.actorId).intent.verb, 'trade');

  // Promote stallkeeper to tier 2 -> ceiling stays L1 and locked L2/L3/other secrets remain inaccessible.
  engine.consume({ eventId: 'evt_rescue_stall', type: 'npc.rescued', actorId: thiefId, payload: { npcId: stallkeeperBase.actorId } });
  const promoted = engine.get(stallkeeperBase.actorId);
  assert.equal(promoted.tier, 2);
  assert.equal(promoted.ceiling, 'L1');
  const talkAfter = engine.interact({ commandId: 'talk_promoted', actorId: thiefId, npcId: stallkeeperBase.actorId, verb: 'talk', expectedRevision: 1 });
  assert.equal(talkAfter.ok, true);
  assert.deepEqual(talkAfter.value.dialogue.optionIds, ['ask_bread']);
  assert.equal(talkAfter.value.dialogue.lineZh, '早市的面粉刚到。');
  assert.equal(engine.interact({
    commandId: 'talk_secret', actorId: thiefId, npcId: stallkeeperBase.actorId, verb: 'talk', optionId: 'ask_vault', expectedRevision: 1,
  }).code, 'LOCKED_OPTION');
});

test('decisionSelf integrates via NpcUtilityPlanner without double-applying effective status effects and rejects mismatched subjects', () => {
  const actorId = createActorId({ deterministicSeed: 't20-warm-npc' });
  const key = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: actorId });
  const dishId = createInstanceId({ deterministicSeed: 't20-stew' });
  const dishKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: dishId });
  const clock = new WorldClock({ totalGameSeconds: 14 * SECONDS_PER_HOUR });
  const wf = readFrame({ worldId: WORLD_ID, authority: 'solo', clock, tick: 1, simMs: 100 });
  const baseSubj = decisionSelf({ base: { worldId: WORLD_ID, id: actorId, tags: ['actor', 'diurnal'], professionId: 'merchant' } });
  const coldEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 }, climate01: 0.4, hour: 14, weather: 'rain', shelter: 0.72, wind: { x: 4, z: 0 },
  });
  assert.ok(coldEnv.rain01 < 0.35);
  const sys = createWorldSystems({
    worldId: WORLD_ID,
    authority: 'solo',
    subjects: k => (k === key ? baseSubj : null),
    neighbors: () => Object.freeze([]),
    environment: k => (k === key ? coldEnv : null),
    request: () => ({ ok: false, reason: 'unused' }),
    consumptionRules: { warm: { effectId: 'actor.warmth', durationSec: 600 } },
  });
  sys.advance(wf);
  const beforeInspect = sys.inspect(key, wf);
  const rawCold = beforeInspect.values.coldExposure;
  assert.ok(rawCold >= 0.5);

  sys.accept(worldFact({
    eventId: 'meal_1', type: 'meal.consumed', actorId, sourceKey: dishKey, targetKey: key, gameSec: wf.gameSec,
    payload: { temperature: 'warm', dishUid: dishId, recipeId: 'stew' },
  }));
  const wf2 = readFrame({ worldId: WORLD_ID, authority: 'solo', clock: new WorldClock({ totalGameSeconds: wf.gameSec + 10 }), tick: 2, simMs: 200 });
  sys.advance(wf2);
  const inspected = sys.inspect(key, wf2);
  assert.ok(Math.abs(inspected.values.coldExposure - rawCold * 0.5) < 1e-9);
  assert.ok(inspected.values.coldExposure < 0.5);

  // Passing the same effective projection through decisionSelf keeps coldExposure halved once (never 0.25x).
  const merged = decisionSelf({ base: { worldId: WORLD_ID, id: actorId, professionId: 'merchant' }, effective: inspected, frame: toDecisionFrame(wf2) });
  assert.equal(merged.values.coldExposure, inspected.values.coldExposure);

  const npc = createNpc({ resident: makeResident(actorId) });
  const f = makeNpcFrame(2, { hour: 14, secOffset: 10 });
  const decCold = decideNpc(npc, {
    worldId: WORLD_ID, frame: f, effective: beforeInspect, environment: coldEnv,
    shelter: { id: 'hearth' }, trade: true, schedule: { locationSlotId: 'stall', isWorking: true, availableForInteraction: true },
    includeIntent: true, includeExecution: true,
  });
  assert.equal(decCold.intent.verb, 'shelter');
  const decWarm = decideNpc(npc, {
    worldId: WORLD_ID, frame: f, effective: inspected, environment: coldEnv,
    shelter: { id: 'hearth' }, trade: true, schedule: { locationSlotId: 'stall', isWorking: true, availableForInteraction: true },
    includeIntent: true, includeExecution: true,
  });
  assert.equal(decWarm.intent.verb, 'trade');

  // If effective already halved 1.2 -> 0.6, decisionSelf must keep 0.6 (still shelter), never re-halve to 0.3.
  const onceHalved = subject({ worldId: WORLD_ID, kind: 'actor', id: actorId, tags: ['diurnal', 'warmth'], values: { coldExposure: 0.6 } });
  const decOnce = decideNpc(npc, {
    worldId: WORLD_ID, frame: f, effective: onceHalved, shelter: { id: 'hearth' },
    trade: true, schedule: { locationSlotId: 'stall', isWorking: true, availableForInteraction: true },
    includeIntent: true,
  });
  assert.equal(decOnce.intent.verb, 'shelter');

  // Unreachable shelter is excluded even when freezing; mismatching subject/world fails closed.
  const freezingSubj = subject({ worldId: WORLD_ID, kind: 'actor', id: actorId, tags: ['diurnal'], values: { coldExposure: 1.5 } });
  assert.ok(rankGoals(npc, { frame: f, self: freezingSubj, shelter: { id: 'locked_hut', reachable: false } }).every(g => g.goalId !== 'shelter'));

  const wrongWorld = subject({ worldId: OTHER_WORLD_ID, kind: 'actor', id: actorId, tags: ['diurnal'], values: { coldExposure: 1.5 } });
  const rejected = decideNpc(npc, {
    worldId: WORLD_ID, frame: f, effective: wrongWorld, shelter: { id: 'hearth' }, includeExecution: true,
  });
  assert.equal(rejected.kind, 'idle');
  assert.equal(rejected.intent, null);
  assert.equal(rejected.execution.phase, 'rejected');
  assert.equal(rejected.execution.rejection.code, 'INVALID_SUBJECT');
  assert.equal(rejected.execution.rejection.reason, 'cross_world_identity');

  // Getter on effective is rejected without executing.
  let getterCalled = false;
  const evil = { key, kind: 'actor', tags: ['diurnal'], get values() { getterCalled = true; return {}; } };
  const evilDec = decideNpc(npc, { worldId: WORLD_ID, frame: f, effective: evil, includeExecution: true });
  assert.equal(getterCalled, false);
  assert.equal(evilDec.execution.phase, 'rejected');
});

test('witness distinct rejection reasons, ray budget, sound-only investigation, and non-erasure of prior reliable stance', () => {
  const witness = new WitnessAndDisposition({
    worldId: WORLD_ID,
    reportRadiusM: 15,
    soundRadiusM: 20,
    defaultTtlSec: 300,
    lineOfSight: (_from, _to, actorId) => {
      if (actorId === 'clear' || actorId === 'ray_extra') return true;
      if (actorId === 'occluded' || actorId === 'prior_wary') return false;
      if (actorId === 'no_evidence') return null;
      if (actorId === 'broken') throw new Error('probe error');
      if (actorId === 'async_probe') return Promise.resolve(true);
      return false;
    },
  });

  // Establish a prior reliable WARY stance for prior_wary.
  witness.observe({
    eventId: 'seed_wary', type: 'crime.trespass', actorId: 'bandit', gameSec: 100,
    payload: { npcId: 'prior_wary', sourceId: 'bandit', origin: { x: 0, y: 0, z: 0 }, courage: 0.6 },
  }, []);
  const beforePrior = witness.stance('prior_wary');
  assert.equal(beforePrior, 'HOSTILE');

  const obs = witness.observe({
    eventId: 'evt_diag', type: 'crime.theft', actorId: 'bandit', gameSec: 120,
    payload: { npcId: 'victim', sourceId: 'bandit', factionId: 'town', origin: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  }, [
    { actorId: 'async_probe', pos: { x: 2, y: 0, z: 0 }, factionId: 'town', domainId: 0, floorId: 0 },
    { actorId: 'broken', pos: { x: 2, y: 0, z: 0 }, factionId: 'town', domainId: 0, floorId: 0 },
    { actorId: 'clear', pos: { x: 2, y: 0, z: 0 }, factionId: 'town', domainId: 0, floorId: 0 },
    { actorId: 'dead_npc', pos: { x: 2, y: 0, z: 0 }, alive: false },
    { actorId: 'far', pos: { x: 20, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { actorId: 'no_evidence', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { actorId: 'occluded', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { actorId: 'other_domain', pos: { x: 2, y: 0, z: 0 }, domainId: 1, floorId: 0 },
    { actorId: 'other_floor', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 1 },
    { actorId: 'prior_wary', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0 },
    { actorId: 'ray_extra', pos: { x: 2, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  ], { maxRays: 6 });

  assert.deepEqual(obs.witnessIds, ['clear']);
  const byActor = new Map(witness.getObservation('evt_diag').reasons.map(r => [r.actorId, r.reason]));
  assert.equal(byActor.get('async_probe'), 'probe_failed');
  assert.equal(byActor.get('broken'), 'probe_failed');
  assert.equal(byActor.get('dead_npc'), 'inactive');
  assert.equal(byActor.get('far'), 'out_of_range');
  assert.equal(byActor.get('no_evidence'), 'no_sight_evidence');
  assert.equal(byActor.get('occluded'), 'occluded');
  assert.equal(byActor.get('other_domain'), 'domain_mismatch');
  assert.equal(byActor.get('other_floor'), 'floor_mismatch');
  assert.equal(byActor.get('prior_wary'), 'occluded');
  assert.equal(byActor.get('ray_extra'), 'no_ray_budget');
  // Unknown/occluded check does not erase prior reliable stance.
  assert.equal(witness.stance('prior_wary', 120), beforePrior);
  // Expiry restores NEUTRAL.
  assert.equal(witness.stance('clear', 420), 'NEUTRAL');
  assert.equal(witness.report(obs.reportId, 'guard', { gameSec: 420 }).code, 'EXPIRED_REPORT');

  // Sound-only observation yields location + time only, zero offender identity or stance escalation.
  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    witness,
    registry: makeRegistryWithEdges([makeResident('listener')]),
    planner: { contextFor: () => ({ domainId: 0, floorId: 0, includeExecution: true }) },
  });
  engine.step(makeNpcFrame(1, { hour: 10 }));
  const soundRes = engine.consume({
    eventId: 'snd_1', type: 'npc.sound', actorId: 'secret_culprit', gameSec: makeNpcFrame(1, { hour: 10 }).gameSeconds,
    payload: {
      origin: { x: 5, y: 0, z: 7 }, domainId: 0, floorId: 0, sourceId: 'secret_culprit', ttlSec: 120,
      listeners: [{ actorId: 'listener', pos: { x: 1, y: 0, z: 1 }, domainId: 0, floorId: 0 }],
    },
  });
  assert.equal(soundRes.ok, true);
  assert.equal(soundRes.investigated, true);
  const intr = engine.getInterrupt('listener');
  assert.equal(intr.kind, 'investigate');
  assert.equal(intr.targetId, null);
  assert.deepEqual(intr.location, { x: 5, y: 0, z: 7 });
  assert.equal(engine.get('listener').stance, 'NEUTRAL');
  assert.doesNotMatch(JSON.stringify(engine.serialize()), /secret_culprit/u);

  const [dec] = engine.step(makeNpcFrame(2, { hour: 10, secOffset: 10 }));
  assert.equal(dec.kind, 'move');
  assert.deepEqual(dec.destination, { x: 5, y: 0, z: 7 });
  assert.equal(dec.execution.goal, 'investigate');
});

test('emergency interrupt deadline recovery, blocked path rejection, fair-cursor path budget, and atomic v1 restore', () => {
  const residents = ['r1', 'r2', 'r3', 'r4'].map(id => makeResident(id, { stats: { courage: 0.2 } }));
  const anchors = residents.map((r, i) => ({ id: r.workplaceSlotId, pos: { x: i + 1, y: 0, z: 0 }, domainId: 0, floorId: 0 }));
  let currentSlotHour = 9;
  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry: makeRegistryWithEdges(residents),
    schedules: {
      scheduleAt: actorId => ({
        locationSlotId: currentSlotHour === 9 ? `work:${actorId}` : `home:${actorId}`,
        isWorking: currentSlotHour === 9,
        availableForInteraction: true,
      }),
    },
    stepBudget: { maxPathsPerStep: 2, maxPathNodes: 180, maxDepth: 5, maxNodes: 48 },
    planner: {
      contextFor: actorId => ({
        anchors: [
          ...anchors,
          { id: `home:${actorId}`, pos: { x: 20, y: 0, z: 0 }, domainId: 0, floorId: 0 },
        ],
        domainId: 0,
        floorId: 0,
      }),
    },
  });

  const s1 = engine.step(makeNpcFrame(1, { hour: 9 }));
  const moved1 = s1.filter(d => d.kind === 'move').map(d => d.actorId);
  const deferred1 = s1.filter(d => d.execution?.phase === 'deferred').map(d => d.actorId);
  assert.deepEqual(moved1, ['r1', 'r2']);
  assert.deepEqual(deferred1, ['r3', 'r4']);
  assert.equal(engine.getStepStats().deferred, 2);
  assert.equal(engine.getStepStats().moves, 2);

  // Next step rotates fair cursor so previously deferred r3, r4 go first.
  const s2 = engine.step(makeNpcFrame(2, { hour: 9, secOffset: 10 }));
  assert.deepEqual(s2.filter(d => d.kind === 'move').map(d => d.actorId), ['r3', 'r4']);
  assert.deepEqual(s2.filter(d => d.execution?.phase === 'deferred').map(d => d.actorId), ['r1', 'r2']);

  // Assault r4 -> emergency flee interrupt preempts budget and expires at deadline.
  const f3 = makeNpcFrame(3, { hour: 9, secOffset: 20 });
  engine.consume({
    eventId: 'assault_r4', type: 'npc.assaulted', actorId: 'raider', gameSec: f3.gameSeconds,
    payload: { npcId: 'r4', sourceId: 'raider', ttlSec: 100 },
  });
  assert.equal(engine.get('r4').stance, 'FLEE');
  assert.equal(engine.getInterrupt('r4').expiresAt, f3.gameSeconds + 100);

  // Save and restore with interrupt and budgetCursor intact; reject malformed interrupt atomically.
  const snap = JSON.parse(JSON.stringify(engine.serialize()));
  const beforeBytes = JSON.stringify(snap);
  const copy = new LivingNpcEngine({
    worldId: WORLD_ID,
    registry: makeRegistryWithEdges(residents),
    schedules: {
      scheduleAt: actorId => ({
        locationSlotId: currentSlotHour === 9 ? `work:${actorId}` : `home:${actorId}`,
        isWorking: currentSlotHour === 9,
        availableForInteraction: true,
      }),
    },
  });
  copy.restore(snap);
  assert.equal(JSON.stringify(copy.serialize()), beforeBytes);

  for (const mutate of [
    s => { s.data.residents[0][1].interrupt.expiresAt = s.data.residents[0][1].interrupt.startedAt - 1; },
    s => { s.data.residents[0][1].interrupt.kind = 'investigate'; s.data.residents[0][1].interrupt.targetId = 'leak'; },
    s => { s.data.residents[0][1].interrupt.extra = true; },
    s => { s.data.budgetCursor = -1; },
    s => { s.data.unknownField = 1; },
  ]) {
    const bad = structuredClone(snap);
    mutate(bad);
    assert.throws(() => copy.restore(bad));
    assert.equal(JSON.stringify(copy.serialize()), beforeBytes);
  }

  // Advance past deadline during evening shift -> r4 recovers to NEUTRAL and current shift (home:r4).
  currentSlotHour = 22;
  const fExpired = makeNpcFrame(4, { hour: 22 });
  const after = new Map(engine.step(fExpired).map(d => [d.actorId, d]));
  assert.equal(engine.get('r4').stance, 'NEUTRAL');
  assert.equal(engine.getInterrupt('r4'), null);
  assert.equal(after.get('r4').anchorId, 'home:r4');

  // Blocked path and missing coordinates yield explicit rejection reasons (never silent arrival).
  const npc = createNpc({ resident: makeResident('r1') });
  const blocked = decideNpc(npc, {
    frame: f3, schedule: { locationSlotId: 'work:r1', isWorking: true },
    anchors: [{ id: 'work:r1', pos: { x: 5, y: 0, z: 0 } }], pathBlocked: true, includeExecution: true,
  });
  assert.equal(blocked.kind, 'idle');
  assert.equal(blocked.execution.phase, 'blocked');
  assert.equal(blocked.execution.rejection.code, 'PATH_BLOCKED');

  const noCoords = decideNpc(npc, {
    frame: f3, schedule: { locationSlotId: 'work:r1', isWorking: true }, includeExecution: true,
  });
  assert.equal(noCoords.execution.phase, 'rejected');
  assert.equal(noCoords.execution.rejection.code, 'MISSING_COORDINATES');
  assert.equal(noCoords.execution.arrival.verified, false);
});

test('authored restrictions, succession isolation, guest/cross-world/unverified rejections, hearsay non-promotion, and zero numeric affinity leak', () => {
  const affinity = new HiddenAffinityEngine();
  const bridge = new ObservableAffinityBehaviorBridge({ affinityEngine: affinity });
  const protectedRes = makeResident('keeper', {
    authored: { ceiling: 'L3', essentialPolicy: 'SUCCESSOR', successorId: 'apprentice', recruitable: false, blockedVerbs: ['fight'] },
    trade: { enabled: true },
  });
  const apprenticeRes = makeResident('apprentice', { ceiling: 'L1' });
  const restrictions = residentRestrictions(protectedRes);
  assert.equal(restrictions.recruitable, false);
  assert.equal(restrictions.tradeEnabled, true);
  assert.deepEqual(restrictions.blockedVerbs, ['fight']);

  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    affinity: bridge,
    registry: makeRegistryWithEdges([protectedRes, apprenticeRes]),
    readInventory: invId => ({ inventoryId: invId, itemIds: invId === 'inv:keeper' ? ['bread'] : ['salt'], revision: 3 }),
    dialogue: {
      contextFor: (actorId, _f, _player, originalId) => ({
        facts: [{ id: 'f1', layer: 'L1', lineZh: originalId === 'keeper' ? '师父留了口信。' : '你好。', knownBy: [actorId], requiredFlags: [] }],
      }),
    },
  });
  engine.step(makeNpcFrame(1, { hour: 10 }));

  // Authored explicit restrictions block fight & recruit while keeping trade & talk open.
  assert.equal(engine.interact({ commandId: 'c_fight', actorId: 'player', npcId: 'keeper', verb: 'fight', expectedRevision: 1 }).code, 'PROTECTED');
  assert.equal(engine.interact({ commandId: 'c_rec', actorId: 'player', npcId: 'keeper', verb: 'recruit', expectedRevision: 1 }).code, 'ON_DUTY');
  assert.equal(engine.interact({ commandId: 'c_trade', actorId: 'player', npcId: 'keeper', verb: 'trade', expectedRevision: 1 }).ok, true);

  // Getter on request is rejected safely.
  let reqGetter = false;
  const badReq = { commandId: 'c_evil', actorId: 'player', npcId: 'keeper', verb: 'talk', get expectedRevision() { reqGetter = true; return 1; } };
  assert.equal(engine.interact(badReq).code, 'INVALID_REQUEST');
  assert.equal(reqGetter, false);

  // Cross-world, guest authority, unverified, and invalid timestamp events are rejected.
  assert.equal(engine.consume({ eventId: 'cw', type: 'npc.rescued', worldId: OTHER_WORLD_ID, payload: { npcId: 'keeper' } }).code, 'CROSS_WORLD');
  assert.equal(engine.consume({ eventId: 'ga', type: 'npc.rescued', authority: 'guest', payload: { npcId: 'keeper' } }).code, 'GUEST_AUTHORITY');
  assert.equal(engine.consume({ eventId: 'uv', type: 'npc.rescued', verified: false, payload: { npcId: 'keeper' } }).code, 'UNVERIFIED_EVENT');
  assert.equal(engine.consume({ eventId: 'ts', type: 'npc.rescued', gameSec: -5, payload: { npcId: 'keeper' } }).code, 'INVALID_TIMESTAMP');

  // Hearsay cannot promote a tier 1 resident.
  const t1 = createNpc({ resident: apprenticeRes });
  assert.equal(promoteNpc(t1, { type: 'npc.rescued', payload: { npcId: 'apprentice', role: 'hearsay' } }).tier, 1);

  // Defeat keeper with SUCCESSOR: only talk redirects to apprentice; inventory, grudge, and trade do NOT transfer.
  engine.consume({ eventId: 'def_keeper', type: 'npc.defeated', actorId: 'player', payload: { npcId: 'keeper' } });
  const talk = engine.interact({ commandId: 'c_talk_succ', actorId: 'player', npcId: 'keeper', verb: 'talk', expectedRevision: 1 });
  assert.equal(talk.ok, true);
  assert.equal(talk.value.dialogue.actorId, 'apprentice');
  assert.equal(talk.value.dialogue.lineZh, '师父留了口信。');
  assert.equal(engine.interact({ commandId: 'c_trade_succ', actorId: 'player', npcId: 'keeper', verb: 'trade', expectedRevision: 1 }).code, 'UNAVAILABLE');
  assert.equal(engine.get('apprentice').stance, 'NEUTRAL');
  assert.equal(engine.get('apprentice').inventoryId, 'inv:apprentice');

  // Verify snapshot and decision outputs have zero numeric affinity leakage.
  assertZeroNumericAffinityLeak(engine.serialize());
  assertZeroNumericAffinityLeak(engine.step(makeNpcFrame(2, { hour: 10, secOffset: 10 })));

  // Legacy WitnessAndDisposition 3-key snapshot remains restorable.
  const w = new WitnessAndDisposition({ lineOfSight: () => true });
  w.restore({ schemaVersion: 1, data: { cases: [], events: [], stances: [['apprentice', 'WARY']] } });
  assert.equal(w.stance('apprentice'), 'WARY');
  assert.deepEqual(Object.keys(w.serialize().data).sort(), ['cases', 'events', 'stances']);

  // planNpc bounded search respects defaults and handles auto-arrival at guard.
  const guardPlan = planNpc(createNpc({ resident: apprenticeRes }), {
    reportId: 'case:1', guardAnchorId: 'gate', currentAnchorId: 'gate', schedule: { locationSlotId: 'stall' },
  });
  assert.deepEqual(guardPlan.steps, ['report', 'return']);
});

test('dispute social edge blocks relay, direct witness filing clears report interrupt, closeCase blocks filing, and witness v1 metadata restore is atomic', () => {
  const a = makeResident('a');
  const b = makeResident('b');
  const v = makeResident('v');
  const witness = new WitnessAndDisposition({
    worldId: WORLD_ID,
    lineOfSight: () => true,
    defaultTtlSec: 600,
  });
  const engine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    witness,
    registry: makeRegistryWithEdges([a, b, v], [{
      edgeId: 'rel_dispute', kind: 'water_dispute', fromActorId: 'a', toActorId: 'b', active: true,
    }]),
    schedules: { scheduleAt: id => ({ locationSlotId: `work:${id}`, isWorking: true, availableForInteraction: true }) },
    planner: { contextFor: () => ({ guardAnchorId: 'gate', includeExecution: true }) },
  });
  const f1 = makeNpcFrame(1, { hour: 9 });
  engine.step(f1);
  const theft = {
    eventId: 'th_1', type: 'crime.theft', actorId: 'thief', gameSec: f1.gameSeconds,
    payload: { victimId: 'v', sourceId: 'thief', factionId: 'kingdom_morningstar', origin: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  };
  const obs = witness.observe(theft, [{ actorId: 'a', pos: { x: 1, y: 0, z: 0 }, factionId: 'kingdom_morningstar', domainId: 0, floorId: 0 }]);
  engine.consume(theft);
  assert.equal(engine.getInterrupt('a').kind, 'report');

  // Relay over water_dispute edge is rejected.
  assert.equal(engine.consume({
    eventId: 'rel_dispute_try', type: 'npc.relayed', actorId: 'a', gameSec: f1.gameSeconds + 5,
    payload: { fromActorId: 'a', toActorId: 'b', sourceEventId: 'th_1', reachable: true },
  }).code, 'NO_SOCIAL_EDGE');

  // Filing directly on witness clears report interrupt on next engine.step even without npc.reported.
  assert.equal(witness.report(obs.reportId, 'guard_1', { gameSec: f1.gameSeconds + 10 }).ok, true);
  const s2 = new Map(engine.step(makeNpcFrame(2, { hour: 9, secOffset: 15 })).map(d => [d.actorId, d]));
  assert.equal(engine.getInterrupt('a'), null);
  assert.equal(s2.get('a').anchorId, 'work:a');

  // Second case closed by reconciliation cannot be filed.
  const theft2 = {
    eventId: 'th_2', type: 'crime.theft', actorId: 'thief', gameSec: f1.gameSeconds + 20,
    payload: { victimId: 'v', sourceId: 'thief', factionId: 'kingdom_morningstar', origin: { x: 0, y: 0, z: 0 }, domainId: 0, floorId: 0 },
  };
  const obs2 = witness.observe(theft2, [{ actorId: 'a', pos: { x: 1, y: 0, z: 0 }, factionId: 'kingdom_morningstar', domainId: 0, floorId: 0 }]);
  witness.observe({
    eventId: 'rec_2', type: 'npc.reconciled', actorId: 'thief', gameSec: f1.gameSeconds + 25,
    payload: { npcId: 'v', sourceId: 'thief', reportId: obs2.reportId, closeCase: true },
  });
  assert.equal(witness.report(obs2.reportId, 'guard_1', { gameSec: f1.gameSeconds + 30 }).code, 'RECONCILED');

  // Witness metadata round-trips and rejects tampered snapshots atomically.
  const snap = witness.serialize();
  const before = JSON.stringify(snap);
  const wCopy = new WitnessAndDisposition({ worldId: WORLD_ID, lineOfSight: () => true });
  wCopy.restore(JSON.parse(before));
  assert.equal(JSON.stringify(wCopy.serialize()), before);
  assert.equal(wCopy.getCase(obs2.reportId).reconciled, true);

  for (const mutate of [
    s => { s.data.caseMeta[0][1].reconciled = 'yes'; },
    s => { s.data.observations[0][1].eventId = 'wrong'; },
    s => { s.data.deadlines.push(['a', -10]); },
    s => { s.data.rogue = true; },
  ]) {
    const bad = structuredClone(snap);
    mutate(bad);
    assert.throws(() => wCopy.restore(bad));
    assert.equal(JSON.stringify(wCopy.serialize()), before);
  }
});

test('WP-20J2: seed.residents off gates LivingNpcEngine and NpcUtilityPlanner execution chain', () => {
  const actor = makeResident('npc_gate', {
    professionId: 'merchant',
    preferences: { temperamentTag: undefined },
    stats: { courage: 0.6, intelligence: 12, boldness: 0.9, morale: 0.8 },
  });
  const f1 = makeNpcFrame(1, { hour: 9, weather: 'rain' });
  const witness = new WitnessAndDisposition({ worldId: WORLD_ID, lineOfSight: () => true });
  const effSubj = subject({ worldId: WORLD_ID, kind: 'actor', id: 'npc_gate', tags: ['diurnal'], values: { coldExposure: 1.2 } });
  const runEngine = seedOpt => {
    const eng = new LivingNpcEngine({
      worldId: WORLD_ID,
      ...(seedOpt !== undefined ? { seed: seedOpt } : {}),
      registry: makeRegistryWithEdges([actor]),
      witness,
      stepBudget: { maxPathsPerStep: 0, maxPathNodes: 120, maxDepth: 4, maxNodes: 20 },
      schedules: { scheduleAt: () => ({ locationSlotId: 'work:npc_gate', isWorking: true, availableForInteraction: true }) },
      planner: {
        contextFor: () => ({
          anchors: [{ id: 'work:npc_gate', pos: { x: 5, y: 0, z: 0 } }],
          shelter: { id: 'awning', pos: { x: 9, y: 0, z: 0 } },
          effective: effSubj,
          domainId: 0,
          floorId: 0,
          includeExecution: true,
          interrupt: { kind: 'investigate', location: { x: 2, y: 0, z: 2 } },
        }),
      },
    });
    const out = eng.step(f1);
    const stats = eng.getStepStats();
    eng.dispose();
    return { decision: out[0], stats };
  };

  const legacyBaseline = (() => {
    const eng = new LivingNpcEngine({
      worldId: WORLD_ID,
      registry: makeRegistryWithEdges([{ ...actor, professionId: undefined }]),
      schedules: { scheduleAt: () => ({ locationSlotId: 'work:npc_gate', isWorking: true, availableForInteraction: true }) },
      planner: {
        contextFor: () => ({
          anchors: [{ id: 'work:npc_gate', pos: { x: 5, y: 0, z: 0 } }],
          shelter: { id: 'awning' },
        }),
      },
    });
    const out = eng.step(f1);
    eng.dispose();
    return out[0];
  })();

  const offFalse = runEngine({ residents: false });
  const offOmitted = runEngine(undefined);
  assert.deepEqual(Object.keys(offFalse.decision).sort(), ['action', 'actorId', 'anchorId', 'clip', 'destination', 'dialogue', 'kind']);
  assert.deepEqual(offFalse.decision, legacyBaseline);
  assert.deepEqual(offOmitted.decision, legacyBaseline);
  assert.equal(offFalse.stats.maxPathsPerStep, null);
  assert.equal(offFalse.stats.deferred, 0);

  const on = runEngine({ residents: true });
  assert.ok(on.decision.execution);
  assert.equal(on.decision.execution.phase, 'deferred');
  assert.equal(on.stats.maxPathsPerStep, 0);
  assert.equal(on.stats.deferred, 1);

  // Direct decideNpc: seed.residents=false / includeExecution=false / omitted-seed without includeExecution emit no execution.
  const npc = createNpc({ resident: actor });
  const baseCtx = {
    worldId: WORLD_ID,
    frame: f1,
    effective: effSubj,
    domainId: 0,
    floorId: 0,
    spatialRevision: 3,
    schedule: { locationSlotId: 'work:npc_gate', isWorking: true },
  };
  assert.equal(decideNpc(npc, { ...baseCtx, includeExecution: true, seed: { residents: false } }).execution, undefined);
  assert.equal(decideNpc(npc, { ...baseCtx, includeExecution: true, residentsEnabled: false }).execution, undefined);
  assert.equal(decideNpc(npc, { ...baseCtx, includeExecution: false, seed: { residents: true } }).execution, undefined);
  assert.equal(decideNpc(npc, baseCtx).execution, undefined);
  assert.ok(decideNpc(npc, { ...baseCtx, seed: { residents: true } }).execution);
});

test('WP-20J2: wrapped decideNpc retains policyExtras, custom planner does not, and chooseIntent observation is invariant and fault-isolated', () => {
  const actor = makeResident('npc_obs', {
    professionId: 'merchant',
    preferences: { temperamentTag: 'warm_outspoken' },
    stats: { courage: 0.65, intelligence: 14, boldness: 0.7, sociability: 0.8 },
    tags: ['diurnal'],
  });
  const f1 = makeNpcFrame(1, { hour: 10 });
  const rollFn = (_actorId, _purpose, ordinal) => (ordinal === 0 ? 0.25 : 0.75);
  const candidates = [
    { id: 'c_share', verb: 'gossip', targetKey: null, score: 10, features: { share: 1 } },
    { id: 'c_wait', verb: 'idle', targetKey: null, score: 10, features: {} },
  ];

  // 1. Wrapped decideNpc via non-enumerable readonly wrappedTarget (matching CausalTrace.wrapDecide contract)
  //    receives identical policyExtras and produces identical decision with or without trace.
  const captured = [];
  const makeWrapped = target => {
    const fn = (npc, ctx) => {
      captured.push(ctx);
      return target(npc, ctx);
    };
    Object.defineProperty(fn, 'wrappedTarget', { value: target, writable: false, enumerable: false, configurable: false });
    return fn;
  };
  const outerWrapped = makeWrapped(makeWrapped(decideNpc));
  const trace = createCausalTrace({ limit: 16, worldId: WORLD_ID });
  const tracedSelect = trace.wrapDecide(chooseIntent);

  const plainEngine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry: makeRegistryWithEdges([actor]),
    roll: rollFn,
    planner: { contextFor: () => ({ candidates }) },
  });
  const wrappedEngine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry: makeRegistryWithEdges([actor]),
    roll: rollFn,
    chooseIntent: tracedSelect,
    planner: { decideNpc: outerWrapped, contextFor: () => ({ candidates }) },
  });
  const plainDec = plainEngine.step(f1)[0];
  const wrappedDec = wrappedEngine.step(f1)[0];
  assert.deepEqual(wrappedDec, plainDec);
  assert.equal(captured[0].temperamentTag, 'warm_outspoken');
  assert.equal(captured[0].professionId, 'merchant');
  assert.equal(captured[0].intelligence, 14);
  assert.equal(captured[0].boldness, 0.7);
  assert.equal(captured[0].worldId, WORLD_ID);
  assert.equal(typeof captured[0].roll, 'function');
  assert.equal(captured[0].chooseIntent, tracedSelect);
  assert.equal(trace.snapshot().entries.length, 1);
  assert.equal(trace.snapshot().entries[0].verification, 'recompute');

  // 2. Precedence: context.chooseIntent > planner.chooseIntent > options.chooseIntent; null opts out.
  const order = [];
  const optSel = inp => { order.push('opt'); return chooseIntent(inp); };
  const plannerSel = inp => { order.push('planner'); return chooseIntent(inp); };
  const ctxSel = inp => { order.push('ctx'); return chooseIntent(inp); };
  const mkPrec = (ctxOverride, pSel) => {
    const eng = new LivingNpcEngine({
      worldId: WORLD_ID,
      seed: { residents: true },
      registry: makeRegistryWithEdges([actor]),
      chooseIntent: optSel,
      planner: { ...(pSel ? { chooseIntent: pSel } : {}), contextFor: () => ({ candidates, ...ctxOverride }) },
    });
    const d = eng.step(f1)[0];
    eng.dispose();
    return d;
  };
  assert.deepEqual(mkPrec({}, undefined), plainDec);
  assert.deepEqual(mkPrec({}, plannerSel), plainDec);
  assert.deepEqual(mkPrec({ chooseIntent: ctxSel }, plannerSel), plainDec);
  assert.deepEqual(mkPrec({ chooseIntent: null }, plannerSel), plainDec);
  assert.deepEqual(order, ['opt', 'planner', 'ctx']);

  // 3. Throwing / undefined-returning observer is isolated and preserves exact decision.
  const npc = createNpc({ resident: actor });
  const baseDec = decideNpc(npc, { worldId: WORLD_ID, frame: f1, candidates, temperamentTag: 'warm_outspoken' });
  assert.deepEqual(decideNpc(npc, {
    worldId: WORLD_ID, frame: f1, candidates, temperamentTag: 'warm_outspoken',
    chooseIntent: () => { throw new Error('observer_failure'); },
  }), baseDec);
  assert.deepEqual(decideNpc(npc, {
    worldId: WORLD_ID, frame: f1, candidates, temperamentTag: 'warm_outspoken',
    chooseIntent: () => undefined,
  }), baseDec);

  // 4. Custom planner (even wrapped, or with getter trap on wrappedTarget) must NOT receive policyExtras.
  let customCtx = null;
  const customFn = (n, ctx) => {
    customCtx = ctx;
    return { actorId: n.actorId, kind: 'idle', anchorId: null, destination: null, clip: 'idle', action: null, dialogue: null };
  };
  let getterCalled = false;
  const wrappedCustom = (n, ctx) => customFn(n, ctx);
  Object.defineProperty(wrappedCustom, 'wrappedTarget', { get() { getterCalled = true; return decideNpc; } });
  const customEngine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry: makeRegistryWithEdges([actor]),
    roll: rollFn,
    planner: { decideNpc: wrappedCustom },
  });
  customEngine.step(f1);
  assert.equal(getterCalled, false);
  assert.equal(customCtx.temperamentTag, undefined);
  assert.equal(customCtx.professionId, undefined);
  assert.equal(customCtx.intelligence, undefined);
  assert.equal(customCtx.includeExecution, undefined);
  assert.equal(customCtx.roll, undefined);

  // 5. Explicit marker planner.useDefaultPolicyExtras or decide.isDefaultDecideNpc opts into policyExtras.
  const markedFn = (n, ctx) => {
    customCtx = ctx;
    return decideNpc(n, ctx);
  };
  const markedEngine = new LivingNpcEngine({
    worldId: WORLD_ID,
    seed: { residents: true },
    registry: makeRegistryWithEdges([actor]),
    planner: { decideNpc: markedFn, useDefaultPolicyExtras: true, contextFor: () => ({ candidates }) },
  });
  assert.deepEqual(markedEngine.step(f1)[0], plainDec);
  assert.equal(customCtx.temperamentTag, 'warm_outspoken');

  plainEngine.dispose();
  wrappedEngine.dispose();
  customEngine.dispose();
  markedEngine.dispose();
  trace.dispose();
});
