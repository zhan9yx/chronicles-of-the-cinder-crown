import test from 'node:test';
import assert from 'node:assert/strict';
import { LivingPopulationRegistry } from '../src/domain/population/LivingPopulationRegistry.js';
import { ResidentScheduleAndLivelihoodService } from '../src/domain/population/ResidentScheduleAndLivelihoodService.js';
import { HiddenAffinityEngine } from '../src/systems/HiddenAffinityAndNpcLifeAI.js';
import { createNpc, promoteNpc } from '../src/ai/npc/LivingNpcActor.js';
import { rankGoals, planNpc, decideNpc } from '../src/ai/npc/NpcUtilityPlanner.js';
import { WitnessAndDisposition } from '../src/ai/npc/WitnessAndDisposition.js';
import { publicFacts, composeDialogue, makeFlavorRequest } from '../src/ai/npc/NpcKnowledge.js';
import { LocalNpcLlmAdapter } from '../src/ai/npc/LocalNpcLlmAdapter.js';
import { LivingNpcEngine } from '../src/ai/npc/LivingNpcEngine.js';

const frame = (tick = 1, hour = 9) => ({
  tick, simMs: tick * 16, dtMs: 16, gameSeconds: hour * 3600, interval: null, revision: 7, weather: 'clear',
  date: { day: 1, dayOfSeason: 1, season: 'spring', year: 1, hour, minute: 0, second: 0,
    secondOfDay: hour * 3600, phase: hour === 9 ? 'morning' : 'night' },
});
const event = (type, eventId, fields = {}, causedByCommandId = null) => ({
  type: 'npc.' + type, eventId, actorId: 'player', sessionId: 'world', sequence: 1, timestampMs: 16,
  revision: 7, causedByCommandId, payload: { npcId: 'baker', ...fields },
});
const command = (verb, commandId = verb, extra = {}) => ({
  commandId, actorId: 'player', npcId: 'baker', verb, expectedRevision: 7, ...extra,
});
const resident = (actorId = 'baker', extra = {}) => ({
  actorId, polityId: 'kingdom_morningstar', scheduleId: 'bakery', inventoryId: 'basket:' + actorId,
  ceiling: 'L2', stats: { combatPresetId: 'porter', role: 'HEALER', skillId: 'basic_melee' },
  homeSlotId: 'home', ...extra,
});
const fact = (id, layer, lineZh, extra = {}) => ({ id, layer, lineZh, knownBy: ['baker'], requiredFlags: [], ...extra });
const facts = [
  fact('tide', 'L1', '潮水快涨了。'), fact('market', 'L2', '西边的粮车晚了。'),
  fact('council', 'L3', '议事厅压下了封坑的文书。', { requiredFlags: ['sealed'] }),
  fact('abyss', 'L4', '深井尽头的真相。'), fact('unknown', 'L1', '北边来了生人。', { knownBy: ['other'] }),
];
const defaultPorts = () => ({
  registry: [resident()],
  schedules: { scheduleAt: (_, f) => f.date.hour === 9
    ? { locationSlotId: 'stall', availableForInteraction: true, isWorking: true }
    : { locationSlotId: 'home', activityTag: 'night_sleep', availableForInteraction: false } },
  dialogue: { contextFor: () => ({ facts, flags: ['sealed'] }) },
  readInventory: inventoryId => ({ inventoryId, itemIds: ['rye', 'apple'], revision: 8, privatePrice: 27 }),
});
function setup(ports = {}) {
  const engine = new LivingNpcEngine({ ...defaultPorts(), ...ports });
  engine.step(frame());
  return engine;
}
const bytes = engine => JSON.stringify(engine.serialize());

for (const tier of [1, 2]) {
  const registry = [resident('baker', tier === 1 ? {} : { authored: { ceiling: 'L3', essentialPolicy: 'KNOCKOUT_ONLY' } })];
  test(`tier ${tier} offers four exclusive branches and replays a command only once`, () => {
    const engine = setup({ registry });
    assert.equal(engine.get('baker').tier, tier);
    const results = {};
    for (const [verb, branch] of Object.entries({ fight: 'action', trade: 'trade', talk: 'dialogue', recruit: 'join' })) {
      const result = engine.interact(command(verb));
      assert.equal(result.ok, true);
      const { kind, ...parts } = result.value;
      assert.equal(kind, verb);
      assert.deepEqual(Object.keys(parts).filter(k => parts[k] !== null), [branch]);
      results[branch] = parts[branch];
    }
    assert.deepEqual(results.action, { commandId: 'fight', actorId: 'player', skillId: 'basic_melee',
      targetIds: ['baker'], targetPoint: null, simMs: 16, priority: 100, expectedRevision: 7 });
    assert.deepEqual(results.trade, { inventoryId: 'basket:baker', itemIds: ['apple', 'rye'], revision: 8 });
    assert.deepEqual(results.join, { commandId: 'recruit', actorId: 'baker', controller: 'npc_ai',
      peerId: null, companionId: 'baker', role: 'HEALER', squadIndex: 0, expectedRevision: 7 });
    assert.equal(results.dialogue.lineZh, tier === 1 ? facts[1].lineZh : facts[2].lineZh);
    results.trade.itemIds.pop();
    assert.equal(engine.interact(command('trade')).value.trade.itemIds.length, 2);
    const before = bytes(engine);
    assert.equal(engine.interact(command('fight', 'trade')).code, 'COMMAND_CONFLICT');
    assert.equal(engine.interact(command('fight', 'old', { expectedRevision: 6 })).code, 'STALE_REVISION');
    assert.equal(engine.interact(command('trade', 'impersonate', { controller: 'human' })).ok, false);
    assert.equal(bytes(engine), before);
    const copy = setup({ registry });
    copy.restore(JSON.parse(before));
    assert.equal(bytes(copy), before);
    assert.equal(copy.interact(command('fight')).value.action.simMs, 16);
  });

  test(`tier ${tier} retains control after refusal and resumes the current slot after leaving`, () => {
    const engine = setup({ registry });
    const before = engine.get('baker');
    engine.interact(command('recruit'));
    const pending = bytes(engine);
    engine.consume(event('recruited', 'failed', { ok: false }, 'recruit'));
    engine.consume(event('recruited', 'unsolicited', {}, 'unknown'));
    assert.equal(bytes(engine), pending);
    assert.deepEqual(engine.get('baker'), before);
    assert.equal(engine.step(frame(2))[0].anchorId, 'stall');
    engine.interact(command('recruit', 'retry'));
    const receipt = event('recruited', 'success', {}, 'retry');
    engine.consume(receipt);
    assert.deepEqual(engine.get('baker'), { ...before, tier: 2 });
    assert.deepEqual(engine.step(frame(3)), []);
    const copy = setup({ registry });
    copy.restore(engine.serialize());
    assert.deepEqual(copy.step(frame(4, 23)), []);
    copy.consume(event('left', 'leave'));
    copy.consume(receipt);
    copy.consume(event('recruited', 'duplicate-command', {}, 'retry'));
    assert.equal(copy.step(frame(5, 23))[0].anchorId, 'home');
    for (const verb of ['talk', 'trade', 'recruit']) {
      const denied = copy.interact(command(verb, 'night-' + verb));
      assert.equal(denied.code, 'SCHEDULE_CONFLICT');
      assert.match(denied.reasonZh, /熄灯/u);
    }
    assert.equal(copy.interact(command('fight')).ok, true);
  });
}

test('real settlement registry and schedule service remain read-only through a workday and night', () => {
  const registry = new LivingPopulationRegistry({ worldSeed: 'fixed' });
  const graph = registry.ensureSettlementPopulated('capital_copperanvil_ironvein');
  const schedules = new ResidentScheduleAndLivelihoodService();
  const engine = new LivingNpcEngine({ registry, schedules, affinity: new HiddenAffinityEngine() });
  const { actorId, polityId } = graph.residents[0];
  const snapshot = registry.exportSnapshot();
  for (const [tick, hour] of [[1, 9], [2, 23]]) {
    schedules.advanceClock({ settlementGraphs: [graph], hourOfDay: hour });
    const decisions = engine.step(frame(tick, hour));
    assert.deepEqual(decisions.map(d => d.actorId), graph.residents.map(r => r.actorId).sort());
    assert.equal(decisions.find(d => d.actorId === actorId).anchorId, schedules.getResidentSchedule(actorId).locationSlotId);
    assert.equal(engine.get(actorId).factionId, polityId);
    assert.equal(engine.interact(command('talk', 'slot' + tick, { npcId: actorId })).ok, hour === 9);
  }
  assert.deepEqual(registry.exportSnapshot(), snapshot);
});

test('private grudge is recorded once, danger preempts work and reconciliation restores service', () => {
  const affinity = new HiddenAffinityEngine();
  const engine = setup({ affinity });
  const attack = event('assaulted', 'a');
  engine.consume(attack);
  const opaque = affinity.serialize();
  engine.consume(attack);
  assert.deepEqual(affinity.serialize(), opaque);
  assert.equal(engine.get('baker').stance, 'HOSTILE');
  assert.equal(engine.interact(command('talk')).code, 'HOSTILE');
  const [decision] = engine.step(frame(2));
  assert.equal(decision.kind, 'combat');
  assert.deepEqual(decision.action.targetIds, ['player']);
  assert.equal(decision.action.expectedRevision, 7);
  assert.equal(decision.action.simMs, 32);
  assert.doesNotMatch(bytes(engine), /grudge|hiddenNpc|assaulted_townsfolk/u);
  engine.consume(event('reconciled', 'peace'));
  assert.equal(engine.interact(command('talk', 'return')).ok, true);
  assert.equal(engine.step(frame(3))[0].anchorId, 'stall');
});

test('knockout keeps the quest actor and grudge, succession rebinds only the dialogue', () => {
  const registry = [resident('baker', { authored: { essentialPolicy: 'KNOCKOUT_ONLY' } })];
  const engine = setup({ registry });
  engine.consume(event('defeated', 'down'));
  assert.deepEqual(engine.step(frame(2)), []);
  assert.equal(engine.interact(command('talk')).code, 'UNAVAILABLE');
  engine.consume(event('recovered', 'awake'));
  assert.equal(engine.interact(command('talk', 'again')).code, 'HOSTILE');
  engine.consume(event('reconciled', 'peace'));
  assert.equal(engine.interact(command('talk', 'back')).value.dialogue.actorId, 'baker');
  const ports = { registry: [resident('baker', { authored: { essentialPolicy: 'SUCCESSOR' } }), resident('kin')],
    dialogue: { contextFor: (actorId, f, player, original) => ({
      options: original === 'baker' ? [{ id: 'errand', factId: 'letter' }] : [],
      facts: [fact('letter', 'L1', '信放在窗台上。', { knownBy: ['kin'] }), ...facts],
    }) } };
  const succession = setup(ports);
  succession.consume(event('defeated', 'lost', { successorId: 'kin' }));
  const copy = setup(ports);
  copy.restore(succession.serialize());
  const line = copy.interact(command('talk', 'letter', { optionId: 'errand' })).value.dialogue;
  assert.equal(line.actorId, 'kin');
  assert.equal(line.lineZh, '信放在窗台上。');
  assert.equal(copy.interact(command('trade')).code, 'UNAVAILABLE');
  assert.deepEqual(copy.step(frame(2)).map(d => d.actorId), ['kin']);
});

test('promotion by rescue, major crime or three effective gifts persists without new knowledge', () => {
  const engine = setup();
  const before = engine.get('baker');
  for (const reason of ['rescued', 'majorCrime', 'recruited']) {
    assert.deepEqual(promoteNpc(before, event(reason, reason)), { ...before, tier: 2 });
  }
  engine.consume(event('gift', 'ignored', { effective: false }));
  for (const key of ['a', 'b', 'a']) engine.consume(event('gift', key, { effective: true }));
  assert.deepEqual(engine.get('baker'), before);
  const copy = setup();
  copy.restore(JSON.parse(bytes(engine)));
  copy.consume(event('gift', 'third', { effective: true }));
  assert.deepEqual(copy.get('baker'), { ...before, tier: 2 });
  assert.equal(copy.interact(command('talk')).value.dialogue.lineZh, facts[1].lineZh);
  assert.equal(copy.get('baker').ceiling, 'L2');
});

test('bounded state-space search handles cycles, partial plans and a return from reporting', () => {
  const npc = createNpc({ resident: resident() });
  const context = { frame: frame(), schedule: { isWorking: true, locationSlotId: 'stall' },
    reportId: 'case', guardAnchorId: 'guard' };
  assert.deepEqual(planNpc(npc, context).steps, ['approach', 'report', 'return']);
  assert.equal(decideNpc(npc, context).anchorId, 'guard');
  assert.equal(decideNpc(npc, { ...context, state: ['atGuard'] }).kind, 'signal');
  assert.equal(decideNpc(npc, { ...context, state: ['reported'] }).anchorId, 'stall');
  const cycle = { goalId: 'missing', state: ['here'], actions: [
    { id: 'back', requires: ['there'], add: ['here'], remove: ['there'] },
    { id: 'go', requires: ['here'], add: ['there'], remove: ['here'] },
  ] };
  for (const maxNodes of [0, 1, 2, 100]) {
    const result = planNpc(npc, cycle, { maxDepth: 100, maxNodes });
    assert.ok(result.expanded <= Math.min(2, maxNodes));
    assert.deepEqual(result.steps, ['go']);
  }
  assert.deepEqual(planNpc(npc, context, { maxDepth: 1, maxNodes: 10 }).steps, ['approach']);
  assert.equal(rankGoals(npc, { ...context, reportId: null, frame: { weather: 'storm' }, shelter: { id: 'roof' } })[0].goalId, 'shelter');
  assert.equal(decideNpc({ ...npc, stance: 'FLEE' }, { ...context, safeAnchorId: 'home' }).clip, 'run');
});

test('sight, witness disposition, arrival, one case and reconciliation survive reload', () => {
  const ports = { lineOfSight: (from, to, actorId) => actorId !== 'wall', reportRadiusM: 18 };
  const service = new WitnessAndDisposition(ports);
  const person = (actorId, x, extra) => ({ actorId, pos: { x, y: 0, z: 0 }, factionId: 'port', ...extra });
  const observers = [person('wall', 2), person('far', 18.01), person('b', 18), person('a', 3, { courage: 0.1 }),
    person('visitor', 8, { factionId: 'other' }), person('player', 2), person('dead', 1, { alive: false })];
  const data = { caseId: 'one', origin: { x: 0, y: 0, z: 0 }, factionId: 'port', bountyDelta: 12 };
  const incident = event('assaulted', 'seen', data);
  const result = service.observe(incident, observers);
  assert.deepEqual(result.witnessIds, ['a', 'b', 'visitor']);
  assert.equal(service.stance('baker'), 'HOSTILE');
  assert.equal(service.stance('b'), 'HOSTILE');
  assert.equal(service.stance('visitor'), 'WARY');
  assert.equal(service.stance('a'), 'FLEE');
  assert.equal(service.stance('wall'), 'NEUTRAL');
  assert.deepEqual(service.observe(incident, []), result);
  assert.equal(service.report(result.reportId, null).ok, false);
  const copy = new WitnessAndDisposition(ports);
  copy.restore(JSON.parse(bytes(service)));
  assert.deepEqual(copy.report(result.reportId, 'watch'), { ok: true, value: { factionId: 'port', bountyDelta: 12 } });
  service.restore(copy.serialize());
  const second = service.observe(event('assaulted', 'second', data), [...observers].reverse());
  assert.equal(service.report(second.reportId, 'another').code, 'ALREADY_FILED');
  assert.equal(service.observe(event('theft', 'unseen', data), [observers[0]]).reportId, null);
  service.observe(event('reconciled', 'end'));
  service.observe(incident, observers);
  assert.equal(service.stance('baker'), 'NEUTRAL');
  const before = bytes(service);
  const bad = service.serialize();
  bad.data.cases[0][1].bountyDelta = -5;
  assert.throws(() => service.restore(bad));
  assert.throws(() => service.restore({ schemaVersion: 2 }));
  assert.equal(bytes(service), before);
});

test('source, flag and layer checks precede dialogue, authored choices and public memory selection', () => {
  const npc = createNpc({ resident: resident(), authored: { ceiling: 'L3' } });
  const ids = (speaker, flags) => publicFacts(speaker, facts, flags).map(f => f.id);
  assert.deepEqual(ids({ ...npc, ceiling: 'L1' }), ['tide']);
  assert.deepEqual(ids({ ...npc, tier: 1 }, ['sealed']), ['market', 'tide']);
  assert.deepEqual(ids(npc, { sealed: false }), ['market', 'tide']);
  assert.deepEqual(ids(npc, new Set(['sealed'])), ['council', 'market', 'tide']);
  assert.deepEqual(publicFacts(npc, [fact('secret', 'L1', '幸运值很高。'), fact('missing', 'L1', '无来源。', { knownBy: [] })]), []);
  const context = {
    facts, optionId: 'ask', flags: ['sealed'],
    options: [{ id: 'ask', factId: 'council' }, { id: 'deep', factId: 'abyss' }, { id: 'unseen', factId: 'unknown' }],
  };
  const dialogue = composeDialogue(npc, context);
  assert.deepEqual(dialogue, { actorId: 'baker', lineZh: facts[2].lineZh, optionIds: ['ask'], tellZh: null, expiresAtMs: null });
  assert.deepEqual(composeDialogue(npc, { ...context, flags: [] }).optionIds, []);
  const revoked = makeFlavorRequest(npc, dialogue, { ...context, flags: [] });
  assert.doesNotMatch(JSON.stringify(revoked), /议事厅/u);
  const recent = lineZh => ({ actorId: 'baker', public: true, lineZh });
  const request = makeFlavorRequest(npc, dialogue, {
    ...context, facts: [...facts, ...['a', 'b', 'c'].map(k => fact(k, 'L1', '街上起风了。'))],
    recentMemories: [recent('来过。'), recent('补过屋顶。'), recent('捎过信。'),
      { ...recent('密谈。'), private: true }, { ...recent('旁人旧事。'), actorId: 'other' },
      { ...recent('井底旧事。'), layer: 'L4' }, recent('好感度上升。'), { lineZh: '无人知晓。' }],
  });
  assert.equal(request.allowedFacts.length, 4);
  assert.deepEqual(request.recentMemories, ['补过屋顶。', '捎过信。']);
  assert.doesNotMatch(JSON.stringify(request), /密谈|井底|好感度|旁人|无人|尽头|sealed|unknown/u);
});

test('save is detached and sorted, replay ignores duplicate ticks, invalid restore is atomic', () => {
  const run = order => {
    const engine = setup({ registry: order.map(key => resident(key)) });
    for (const key of order) engine.consume(event('rescued', 'save-' + key, { npcId: key }));
    engine.interact(command('talk'));
    return engine;
  };
  const engine = run(['baker', 'Z']);
  const before = bytes(engine);
  assert.equal(before, bytes(run(['Z', 'baker'])));
  assert.deepEqual(engine.step(frame()), []);
  assert.deepEqual(engine.step({ ...frame(2), dtMs: 0 }), []);
  engine.restore(JSON.parse(before));
  for (const invalidate of [
    save => { save.schemaVersion = 4; },
    save => { save.data.residents[0][1].npc.ceiling = 'L3'; },
    save => { save.data.residents[0][1].npc.inventoryId = 'changed'; },
    save => { save.data.events.push(save.data.events[0]); },
    save => { save.data.commands[0][1].value.dialogue.private = 'secret'; },
    save => { save.data.frame.simMs = Infinity; },
    save => { save.data.frame.date.hiddenLuck = 14; },
  ]) {
    const bad = engine.serialize();
    invalidate(bad);
    assert.throws(() => engine.restore(bad));
    assert.equal(bytes(engine), before);
  }
});

test('host-only fields and presentation failures cannot affect dialogue or saves', () => {
  const input = frame(2);
  const engine = setup({ llm: { suggest() { throw new Error('port closed'); } } });
  engine.step({ ...input, privateState: 'secret', date: { ...input.date, hiddenLuck: 5 } });
  const baseline = setup();
  baseline.step(input);
  assert.deepEqual(engine.interact(command('talk')), baseline.interact(command('talk')));
  assert.equal(bytes(engine), bytes(baseline));
});

// All deadlines run on this queue. No wall clock, model process or socket is used.
function virtualTimers() {
  let now = 0, next = 0;
  const tasks = new Map();
  return {
    setTimeout(fn, ms) { tasks.set(++next, { at: now + ms, fn }); return next; },
    clearTimeout(key) { tasks.delete(key); },
    advance(ms) {
      const end = now + ms;
      while (tasks.size) {
        const [key, task] = [...tasks].sort((a, b) => a[1].at - b[1].at)[0];
        if (task.at > end) break;
        tasks.delete(key);
        now = task.at;
        task.fn();
      }
      now = end;
    },
    get size() { return tasks.size; },
  };
}
const request = {
  actorId: 'baker', styleTag: 'plain', fallbackZh: '潮水快涨了。',
  allowedFacts: ['西边的粮车晚了。'], recentMemories: ['补过屋顶。'],
};
const immediate = { source: 'deterministic', lineZh: request.fallbackZh, intent: 'UNKNOWN' };
const good = { lineZh: '嗯，西边的粮车晚了。', intent: 'RUMOR' };
const performance = { inCombat: false, frameMs: Array(30).fill(16) };
function adapter(options = {}) {
  const timers = virtualTimers();
  const calls = [];
  const llm = new LocalNpcLlmAdapter({
    enabled: true, provider: 'Ollama', endpoint: 'http://127.0.0.1:11434/api/generate', timers,
    transport: params => new Promise((resolve, reject) => calls.push({ ...params, resolve, reject })),
    ...options,
  });
  return { timers, calls, llm };
}

test('disabled, busy, unsupported and non-loopback configurations make zero calls', async () => {
  for (const options of [{ enabled: false }, { enabled: undefined }, { provider: 'remote' },
    ...['https://remote.invalid:7777', 'http://localhost.invalid:1', 'http://localhost:0',
      'http://localhost:65536', 'http://127.1:9090', 'http://localhost:90@remote.invalid',
      'http://[::1]', 'http://localhost:80/?redirect=other', 'file:///tmp/model'].map(endpoint => ({ endpoint }))]) {
    const { llm, calls, timers } = adapter(options);
    const ticket = llm.suggest(request, performance);
    assert.deepEqual(ticket.immediate, immediate);
    assert.deepEqual(await ticket.candidate, immediate);
    assert.equal(calls.length, 0);
    assert.equal(timers.size, 0);
  }
  const { llm, calls } = adapter();
  for (const perf of [{ inCombat: true }, { frameMs: [...Array(28).fill(16), 23, 23] }]) {
    assert.deepEqual(await llm.suggest(request, perf).candidate, immediate);
  }
  assert.equal(calls.length, 0);
});

test('approved transports get a bounded projection and cannot replace the first line', async () => {
  for (const [provider, endpoint] of [['llama.cpp', 'http://[::1]:8080'], ['MLX', 'http://localhost:9000'], ['Ollama', 'http://127.0.0.1:11434']]) {
    const { llm, calls, timers } = adapter({ provider, endpoint });
    const ticket = llm.suggest({ ...request, save: { secret: true }, privateMemory: 'hidden' },
      { frameMs: [80, 90, ...Array(29).fill(22), 99] });
    assert.deepEqual(ticket.immediate, immediate);
    assert.equal(calls.length, 1);
    const [call] = calls;
    assert.equal(call.redirect, 'error');
    assert.deepEqual(call.body, request);
    timers.advance(599);
    call.onFirstToken();
    timers.advance(800);
    call.resolve(JSON.stringify(good));
    assert.deepEqual(await ticket.candidate, { source: 'local', ...good });
    assert.deepEqual(ticket.immediate, immediate);
    assert.equal(timers.size, 0);
    ticket.cancel();
    assert.equal(call.signal.aborted, false);
  }
});

for (const failure of ['first token', 'total', 'cancel', 'dispose', 'disconnect']) {
  test(`local candidate falls back on ${failure} and ignores late data`, async () => {
    const { llm, calls, timers } = adapter();
    const ticket = llm.suggest(request, performance);
    assert.deepEqual(ticket.immediate, immediate);
    const [call] = calls;
    if (failure === 'first token') timers.advance(600);
    if (failure === 'total') {
      timers.advance(500);
      call.onFirstToken();
      timers.advance(900);
    }
    if (failure === 'dispose') { llm.dispose(); llm.dispose(); }
    if (failure === 'cancel') { ticket.cancel(); ticket.cancel(); }
    if (failure === 'disconnect') call.reject(new Error('disconnected'));
    assert.deepEqual(await ticket.candidate, immediate);
    assert.equal(call.signal.aborted, true);
    call.onFirstToken();
    call.resolve(JSON.stringify(good));
    assert.deepEqual(await ticket.candidate, immediate);
    assert.equal(timers.size, 0);
  });
}

test('malformed, overlong, numerical, ungrounded and redirected replies fail closed', async () => {
  const bad = ['broken', 'null', { redirected: true }, ...[
    { ...good, extra: true }, { ...good, intent: 'EXECUTE' }, { ...good, lineZh: '井底的秘密我全知道。' },
    { ...good, lineZh: '潮'.repeat(43) }, { ...good, lineZh: '好感度增加。' }, { ...good, lineZh: '涨了３铜。' },
    { ...good, lineZh: '欠你五枚。' }, { intent: 'TRADE' }, {},
  ].map(o => JSON.stringify(o))];
  for (const raw of bad) {
    const { llm, calls } = adapter({ validateLine: () => true });
    const ticket = llm.suggest(request, performance);
    assert.deepEqual(ticket.immediate, immediate);
    calls[0].resolve(raw);
    assert.deepEqual(await ticket.candidate, immediate);
  }
  for (const opts of [
    { transport() { throw new Error('offline'); } },
    { transport: async () => JSON.stringify(good), validateLine: () => false },
  ]) assert.deepEqual(await adapter(opts).llm.suggest(request, performance).candidate, immediate);
});

test('free text produces only an enum suggestion for confirmation', async () => {
  const { llm, calls } = adapter();
  const ticket = llm.suggest({ ...request, playerText: '有什么东西可换？' }, performance);
  calls[0].resolve('{"intent":"TRADE"}');
  assert.deepEqual(await ticket.candidate, { ...immediate, source: 'local', intent: 'TRADE' });
});

test('local flavor on and off produce byte-identical world saves and public receipts', async () => {
  async function replay(enabled) {
    const { llm, calls, timers } = adapter({ enabled });
    const tickets = [];
    const dialogue = {
      contextFor: () => ({ facts, performance, hiddenLuck: 38, recentMemories: [
        { actorId: 'baker', private: true, lineZh: '密谈内容。' },
        { actorId: 'baker', public: true, lineZh: '补过屋顶。' },
      ] }),
      onFlavor: (key, ticket) => tickets.push(ticket),
    };
    const engine = setup({ llm, dialogue });
    const first = engine.interact(command('talk'));
    const saved = bytes(engine);
    assert.equal(calls.length, Number(enabled));
    if (enabled) {
      assert.doesNotMatch(JSON.stringify(calls[0].body), /密谈|议事厅|尽头|hiddenLuck/u);
      calls[0].resolve(JSON.stringify(good));
    }
    const result = await tickets[0].candidate;
    assert.equal(result.source, enabled ? 'local' : 'deterministic');
    assert.equal(bytes(engine), saved);
    assert.equal(first.value.dialogue.lineZh, facts[1].lineZh);
    engine.consume(event('rescued', 'saved'));
    engine.step(frame(2));
    engine.interact(command('recruit'));
    engine.consume(event('recruited', 'join', {}, 'recruit'));
    engine.interact(command('talk', 'pending'));
    const world = bytes(engine);
    engine.restore(JSON.parse(world));
    assert.equal((await tickets[1].candidate).source, 'deterministic');
    assert.doesNotMatch(world, /密谈|补过屋顶|hiddenLuck|议事厅|尽头|RUMOR|local|嗯，/u);
    engine.dispose();
    engine.dispose();
    assert.equal(timers.size, 0);
    return { first, saved, world };
  }
  assert.deepEqual(await replay(true), await replay(false));
});
