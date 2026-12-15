import test from 'node:test';
import assert from 'node:assert/strict';
import { createPlacedHubInstance, listHubAnchors } from '../src/world/HubTopology.js';
import { listFixedHubSitePlans } from '../src/world/FixedHubSitePlans.js';
import { createSettlementTopology, classifyFootprint } from '../src/world/topology/SettlementTopology.js';
import { canPursue, planRegion } from '../src/world/topology/WildernessPlanner.js';
import { RaidRoster } from '../src/party/raid/RaidRoster.js';
import { ThreatTable } from '../src/party/raid/ThreatTable.js';
import { BossMechanics } from '../src/party/raid/BossMechanics.js';
import { decideCompanion, requiredParticipants } from '../src/party/raid/RaidCompanionBrain.js';

const pos = (x, z = 0, y = 0) => ({ x, y, z });
const topology = options => createSettlementTopology({ fixed: [], ...options });
const classify = (map, x, z = 0, radiusM = 0) => classifyFootprint(map, { center: pos(x, z), radiusM });
const json = value => JSON.parse(JSON.stringify(value));
const frame = (simMs, dtMs = 100) => ({
  tick: simMs, simMs, dtMs, gameSeconds: 0, interval: null, revision: 7, weather: 'clear',
  date: { day: 1, dayOfSeason: 1, season: 'spring', year: 1, hour: 0, minute: 0,
    second: 0, secondOfDay: 0, phase: 'midnight' },
});

function rejectionIsAtomic(state, corrupt) {
  const saved = state.serialize();
  assert.deepEqual(json(saved), saved);
  for (const change of [s => { s.schemaVersion = 2; }, corrupt]) {
    const bad = state.serialize();
    change(bad);
    assert.throws(() => state.restore(bad));
    assert.deepEqual(state.serialize(), saved);
  }
}

test('all five fixed hubs use real plans, placed zones, and unchanged host origins', () => {
  const defaults = createSettlementTopology();
  const plans = listFixedHubSitePlans();
  assert.equal(defaults.fixed.length, 5);
  assert.deepEqual(createSettlementTopology({ fixed: plans }), defaults);
  assert.deepEqual(defaults.fixed.map(h => h.hubId), plans.map(p => p.hubId).sort());
  assert.deepEqual(defaults.fixed.find(h => h.hubId === 'hub_grand_freeport').center, pos(45, 620, 2.5));
  const fixed = listHubAnchors().map((anchor, i) => createPlacedHubInstance(anchor, {
    worldOrigin: pos(i * 4000, -500, 12), worldYawRad: i * 0.4,
  }));
  const before = json(fixed);
  const map = createSettlementTopology({ fixed: [...fixed].reverse() });
  assert.deepEqual(json(fixed), before);
  for (const hub of fixed) {
    const core = map.fixed.find(h => h.hubId === hub.hubId);
    assert.deepEqual(core.center, hub.worldOrigin);
    assert.equal(core.radiusM, plans.find(p => p.hubId === hub.hubId).suppressionRadiusM);
    assert.equal(core.zones.length, hub.worldProtectedZones.length);
    assert.ok(core.zones.length > 0);
    for (const { worldVertices } of hub.worldProtectedZones) {
      assert.equal(classify(map, worldVertices[0].x, worldVertices[0].z).ring, 'R0');
    }
    const { x, z } = core.center;
    assert.equal(classify(map, x, z).blocked, true);
    assert.equal(classify(map, x + core.radiusM + 220, z).ring, 'R1');
    assert.equal(classify(map, x + core.radiusM + 901, z).ring, 'R3');
    assert.equal(canPursue(map, pos(x-300, z), pos(x+300, z)), false);
  }
});

test('footprint edges determine 220/900 m rings, six frontier buffers and the strictest overlap', () => {
  const frontier = Array.from({ length: 6 }, (_, i) => ({ center: pos(i * 2500, 3000), radiusM: 10 }));
  const map = topology({ secondary: [{ center: pos(0), radiusM: 50 }], frontier });
  for (const [x, ring, density, allowedTiers] of [
    [60, 'R0', 0, []], [280, 'R1', 0.08, [0]], [280.01, 'R2', 0.45, [0, 1, 2]],
    [960, 'R2', 0.45, [0, 1, 2]], [960.01, 'R3', 0.95, [0, 1, 2, 3, 4]],
  ]) {
    const c = classify(map, x, 0, 10);
    assert.deepEqual([c.ring, c.density, c.allowedTiers, c.blocked], [ring, density, allowedTiers, ring === 'R0']);
  }
  for (const { center } of frontier) assert.equal(classify(map, center.x + 50, center.z).ring, 'R2');
  assert.equal(canPursue(map, pos(-100, 50), pos(100, 50)), false);
});

test('roads reserve physical clearance and a 35 m halo including end caps', () => {
  const map = topology({ roads: [{ from: pos(0), to: pos(100), widthM: 8 }],
    protectedPolygons: [[pos(0, -3), pos(5, -3), pos(5, 3), pos(0, 3)]] });
  assert.equal(classify(map, 50, 9, 5).reason, 'road');
  assert.equal(classify(map, 50, 9.1, 5).blocked, false);
  assert.equal(classify(map, 50, 40, 5).ring, 'R1');
  assert.equal(classify(map, 50, 40.01, 5).ring, 'R3');
  assert.equal(classify(map, 135).ring, 'R1');
  assert.equal(classify(map, 2).ring, 'R0');
  assert.equal(canPursue(map, pos(50, -40), pos(50, 40)), true);
});

test('thin diagonal crossing, endpoint contact and collinear pursuit are blocked', () => {
  const map = topology({ protectedPolygons: [{ vertices: [
    pos(12, 10), pos(12.1, 10), pos(12.1, 17), pos(12, 17),
  ] }] });
  assert.equal(canPursue(map, pos(-100, -100), pos(500, 500)), false);
  assert.equal(canPursue(map, pos(0, 10), pos(100, 10)), false);
  assert.equal(canPursue(map, pos(0), pos(12, 17)), false);
  assert.equal(canPursue(map, pos(0, 9), pos(100, 9)), true);
  assert.equal(classify(map, 10, 13, 2).blocked, true);
});

const land = { biomeId: 'forest', walkable: true, slope: 0.1, waterLevelM: -1, features: [] };
const region = (a, b) => ({ regionId: 'region:' + a, min: pos(a), max: pos(b, 250, 100) });
const roll = key => key.endsWith(':density') ? 0 : 0.5;
function camps(site = {}, overrides = {}) {
  return planRegion({ region: region(0, 250), topology: topology(), roll,
    sampleTerrain: () => ({ ...land, ...site }), ...overrides });
}

test('full footprint checks slope, waterline, accessibility, interior, rim and road', () => {
  assert.equal(camps().length, 1);
  for (const patch of [{ walkable: false }, { slope: 0.5 }, { waterLevelM: 0 }, { slope: NaN }]) {
    assert.deepEqual(camps(patch), []);
    assert.deepEqual(camps({}, { sampleTerrain: p => p.x >= 137 ? { ...land, ...patch } : land }), []);
  }
  assert.deepEqual(camps({}, { sampleTerrain: p =>
    p.x === 129 && p.z === 127 ? { ...land, walkable: false } : land }), []);
  assert.deepEqual(camps({}, { topology: topology({
    roads: [{ from: pos(100, 140), to: pos(150, 140), widthM: 6 }],
  }) }), []);
});

test('density is per square kilometre with no tier or species rolls', () => {
  const run = chance => camps({}, { roll: k => k.endsWith(':density') ? chance : 0.5 });
  assert.equal(run(0.95/16 - 1e-6).length, 1);
  assert.equal(run(0.95/16).length, 0);
  const [spawn] = run(0);
  assert.deepEqual(Object.keys(spawn).sort(),
    ['regionId', 'campId', 'biomeId', 'ring', 'allowedTiers', 'center', 'radiusM', 'capacity', 'anchors'].sort());
  assert.deepEqual(spawn.anchors.map(a => a.id), spawn.anchors.map(a => a.id).sort());
  assert.ok(spawn.anchors.every(a => Math.hypot(a.pos.x - 125, a.pos.z - 125) <= spawn.radiusM));
});

test('reef tides, volcanic fissures, ruin guards, Deepwell floors, shafts and relay sanctuaries', () => {
  const reef = { biomeId: 'coastal', features: ['reef_cave'] };
  assert.equal(camps(reef, { tide: 'low' }).length, 1);
  assert.deepEqual(camps(reef, { tide: 'high' }), []);
  assert.deepEqual(camps({ biomeId: 'volcanic' }), []);
  assert.equal(camps({ biomeId: 'volcanic', features: ['lava_fissure'] }).length, 1);
  assert.ok(camps({ biomeId: 'ruins' })[0].anchors.some(a => a.kind === 'guard'));
  const well = { biomeId: 'deepwell', features: ['floor:21', 'shaft:west'] };
  const progress = { deepestReachedFloor: 20, discoveredSideShaftIds: ['west'] };
  assert.deepEqual(camps(well, { progress }), []);
  assert.deepEqual(camps(well, { progress: { deepestReachedFloor: 21 } }), []);
  const unlocked = { ...progress, unlockedShortcutFloors: [21] };
  assert.equal(camps(well, { progress: unlocked }).length, 1);
  assert.deepEqual(camps({ ...well, features: [...well.features, 'relay_camp'] }, { progress: unlocked }), []);
  assert.deepEqual(camps({ biomeId: 'deepwell' }), []);
});

test('half-open ownership, priority conflict across an edge and reverse loading match a single region', () => {
  function run(a, b, tie = false) {
    return camps({}, { region: region(a, b), roll: key => {
      if (key.endsWith(':x')) return key.includes('camp:0:0:') ? 0.99 : 0;
      if (key.endsWith(':priority') && !tie && key.startsWith('camp:0:1:')) return 0;
      return roll(key);
    } });
  }
  const left = run(0, 250), right = run(250, 500);
  assert.deepEqual(left, []);
  assert.equal(right[0].center.x, 250);
  assert.deepEqual([...run(250, 500), ...run(0, 250)], [...left, ...right]);
  assert.deepEqual(run(0, 500), right.map(s => ({ ...s, regionId: region(0, 500).regionId })));
  assert.equal(run(0, 250, true).length, 1);
  assert.equal(run(250, 500, true).length, 0);
});

const roster = () => new RaidRoster({ raidId: 'team', commanderId: 'a0' });
function join(i, expectedRevision = i) {
  return { commandId: 'join' + i, actorId: 'a' + i, controller: i % 2 ? 'npc_ai' : 'human',
    peerId: i % 2 ? null : 'peer' + i, companionId: i % 2 ? 'ally' + i : null,
    role: ['TANK', 'HEALER', 'DPS', 'SUPPORT', 'CC'][i%5],
    squadIndex: Math.min(3, Math.floor(i/6)), expectedRevision };
}
const order = { commandId: 'flag', targetSquads: [0, 1], stance: 'HOLD_FLAG',
  flagPos: pos(10, 20), focusTargetId: null };

test('solo to full mixed raid, six seats per squad, no fake actors, leave and reuse', () => {
  const raid = roster();
  assert.deepEqual(raid.list(), []);
  for (let i = 0; i < 24; i++) {
    const result = raid.join(join(i));
    assert.equal(result.ok, true);
    assert.equal(result.value.slotId, 'ABCD'[Math.floor(i/6)] + i%6);
    assert.equal(raid.list().length, i+1);
    if (i === 5) assert.equal(raid.join({ ...join(6), squadIndex: 0 }).code, 'SQUAD_FULL');
  }
  assert.equal(raid.join(join(24)).code, 'RAID_FULL');
  assert.equal(raid.list().filter(s => s.peerId === null).length, 12);
  assert.equal(raid.leave('a21').value.slotId, 'D3');
  assert.equal(raid.join(join(24, raid.revision)).value.slotId, 'D3');
  assert.equal(raid.list().length, 24);
});

test('stale joins, duplicate actors, controllers, companions and unauthorized orders are atomic', () => {
  const raid = roster();
  for (let i = 0; i <= 6; i++) raid.join(join(i));
  const saved = raid.serialize();
  for (const bad of [{ actorId: 'a1' }, { companionId: 'ally1' }, { peerId: 'peer0' },
    { expectedRevision: 0 }, { squadIndex: 4 }, { role: 'ADMIN' }]) {
    const failure = raid.join({ ...join(7), ...bad });
    assert.ok(!failure.ok && failure.code && failure.reasonZh);
  }
  assert.equal(raid.join({ ...join(8, 7), peerId: 'peer0' }).code, 'DUPLICATE_PEER');
  assert.equal(raid.order('a2', order).code, 'FORBIDDEN');
  assert.equal(raid.order('a6', order).code, 'FORBIDDEN');
  assert.equal(raid.order('outside', order).code, 'FORBIDDEN');
  assert.deepEqual(raid.serialize(), saved);
  const local = { ...order, targetSquads: [1], commandId: 'local' };
  assert.deepEqual(raid.order('a6', local).value, local);
  assert.deepEqual(raid.order('a0', order).value, order);
  assert.equal(raid.order('a0', { ...order, stance: 'ENGAGE' }).code, 'COMMAND_CONFLICT');
  assert.equal(raid.order('a2', order).ok, false);
  assert.equal(raid.join({ ...join(0), role: 'CC' }).code, 'COMMAND_CONFLICT');
  const copy = roster();
  copy.restore(json(raid.serialize()));
  assert.deepEqual(copy.order('a0', order).value, order);
  assert.deepEqual(copy.join(join(0)).value, raid.list()[0]);
  assert.deepEqual(copy.serialize(), raid.serialize());
});

test('disconnect and reload retain owner, actor, seat and original receipt without creating a companion', () => {
  const raid = roster();
  const original = raid.join(join(0));
  const slot = raid.handoff('a0', 'npc_ai', null).value;
  assert.deepEqual(slot, { ...original.value, peerId: null, controller: 'npc_ai' });
  assert.equal(raid.join({ ...join(2, raid.revision), peerId: 'peer0' }).ok, false);
  assert.equal(raid.handoff('a0', 'human', 'peer2').ok, false);
  rejectionIsAtomic(raid, s => { s.data.slots[0].actorId = 'unknown'; });
  const copy = roster();
  const snapshot = raid.serialize();
  copy.restore(json(snapshot));
  snapshot.data.slots[0].peerId = 'other';
  assert.deepEqual(copy.list(), [slot]);
  assert.deepEqual(copy.join(join(0)), original);
  assert.deepEqual(copy.handoff('a0', 'human', 'peer0'), original);
  assert.deepEqual(copy.list(), [original.value]);
});

test('reordered JSON keys and reused seats preserve original command receipts', () => {
  const raid = roster();
  const first = raid.join(join(0));
  raid.join(join(1));
  raid.leave('a0');
  const latest = raid.join({ ...join(0, raid.revision), commandId: 'again', squadIndex: 2 });
  assert.equal(latest.value.slotId, 'C0');
  const save = raid.serialize();
  function reverseKeys(v) {
    if (Array.isArray(v)) return v.map(reverseKeys);
    if (v === null || typeof v !== 'object') return v;
    const keys = Object.keys(v);
    assert.deepEqual(keys, [...keys].sort());
    return Object.fromEntries(keys.reverse().map(k => [k, reverseKeys(v[k])]));
  }
  const copy = roster();
  copy.restore({ schemaVersion: 1, data: reverseKeys(save.data) });
  assert.deepEqual(copy.join(join(0)), first);
  assert.deepEqual(copy.list().find(s => s.actorId === 'a0'), latest.value);
  assert.deepEqual(copy.serialize(), save);
});

const table = () => new ThreatTable({ enemyId: 'boss' });
function event(eventId, sourceId, effectiveDamage, extra = {}) {
  return {
    eventId, type: 'combat.resolved', category: 'combat', sessionId: 'raid', sequence: 1,
    revision: 1, timestampMs: 100, payload: { enemyId: 'boss', sourceId, effectiveDamage,
      effectiveHealing: 0, support: 0, role: 'DPS', ...extra },
  };
}
const candidate = (actorId, extra) => ({ actorId, alive: true, inMelee: true, ...extra });

test('committed facts only, enemy-local deduplication, tank damage, effective healing and flat support', () => {
  const t = table();
  const hit = event('hit', 'a', 20, { role: 'TANK', support: 4, effectiveHealing: 80, overhealing: 90 });
  t.consume({ ...hit, committed: false });
  t.consume(event('hit', 'a', 100, { enemyId: 'other' }));
  t.consume(event('hit', 'a', -30));
  assert.equal(t.score('a'), 0);
  t.consume(hit);
  t.consume(hit);
  assert.equal(t.score('a'), 110);
  const copy = table();
  copy.restore(json(t.serialize()));
  copy.consume(hit);
  assert.equal(copy.score('a'), 110);
  rejectionIsAtomic(copy, s => { s.data.scores[0][1] = -1; });
});

for (const [inMelee, threshold] of [[true, 110], [false, 130]]) {
  test('threat changes only above ' + threshold + '%', () => {
    const t = table();
    const candidates = [candidate('a'), candidate('b', { inMelee })];
    t.consume(event('first', 'a', 100));
    assert.equal(t.choose(frame(100), candidates), 'a');
    t.consume(event('equal', 'b', threshold));
    assert.equal(t.choose(frame(200), candidates), 'a');
    t.consume(event('more', 'b', 0.001));
    assert.equal(t.choose(frame(300), candidates.reverse()), 'b');
  });
}

test('an ineligible ranged challenger cannot mask a qualifying melee actor', () => {
  const t = table();
  const candidates = [candidate('a'), candidate('b'), candidate('c', { inMelee: false })];
  t.consume(event('1', 'a', 100));
  t.choose(frame(100), candidates);
  t.consume(event('2', 'b', 111));
  t.consume(event('3', 'c', 125));
  assert.equal(t.choose(frame(200), candidates), 'b');
});

test('taunt locks for exactly 3000 simulated ms across pause and save with rebased clock', () => {
  const t = table();
  t.consume(event('first', 'a', 200));
  t.taunt('b', 100);
  assert.ok(Math.abs(t.score('b') - 280) < 1e-9);
  t.consume(event('more', 'a', 500));
  const candidates = [candidate('a'), candidate('b')];
  assert.equal(t.choose(frame(1100, 1000), candidates), 'b');
  assert.equal(t.choose(frame(1100, 0), candidates), 'b');
  const restored = table();
  restored.restore(json(t.serialize()));
  assert.equal(restored.choose(frame(91999, 1999), candidates), 'b');
  assert.equal(restored.choose(frame(92000, 1), candidates), 'a');
  assert.equal(t.choose(frame(3099, 1999), candidates), 'b');
  assert.equal(t.choose(frame(3100, 1), candidates), 'a');
  assert.deepEqual(restored.serialize(), t.serialize());
});

test('disconnect, unreachable and occluded actors decay exponentially, death removes a locked target', () => {
  const t = table();
  const candidates = [candidate('a', { connected: false }), candidate('b', { reachable: false }),
    candidate('c', { inLos: false })];
  for (const c of candidates) t.consume(event(c.actorId, c.actorId, 100));
  assert.equal(t.choose(frame(1000, 1000), candidates), null);
  for (const c of candidates) assert.equal(t.score(c.actorId), 92);
  t.choose(frame(1500, 500), candidates);
  t.choose(frame(2000, 500), candidates);
  assert.ok(Math.abs(t.score('a') - 84.64) < 1e-9);
  t.taunt('a', 2000);
  assert.equal(t.choose(frame(2100), [candidate('a', { alive: false }), candidate('b')]), 'b');
  assert.equal(t.score('a'), 0);
});

test('end-of-frame taunt leaves disconnect decay intact and repeat selection does not double it', () => {
  const t = table();
  const candidates = [candidate('off'), candidate('lost', { connected: false })];
  t.consume(event('hit', 'lost', 100));
  t.taunt('off', 1000);
  for (let i = 0; i < 2; i++) {
    assert.equal(t.choose(frame(1000, 1000), candidates), 'off');
    assert.equal(t.score('lost'), 92);
    assert.equal(t.serialize().data.lockMs, 3000);
  }
});

function actor(actorId, role = 'DPS', extra = {}) {
  return { actorId, pos: pos(0), alive: true, hpRatio: 1, role, squadIndex: 0,
    parts: [], brokenParts: [], equippedIds: [], availableActions: ['attack'], ...extra };
}
const boss = actor('boss', 'DPS', { isBoss: true, pos: pos(5, 5), parts: ['wing', 'horn'] });
const decide = (self, extra = {}) => decideCompanion({
  frame: frame(100), actor: self, allies: [], enemies: [boss], ready: () => true, ...extra,
});
function phase(key, shape = 'ring', trigger = { hpRatioLte: 0.6 }) {
  return {
    phaseId: key, trigger,
    callout: { severity: 'CRITICAL', calloutKey: 'raid.' + key, targetSquads: [0, 1, 2, 3] },
    telegraph: { id: 'tg-' + key, shape, origin: 'boss', innerM: 6, outerM: 18, resolvesInMs: 2800 },
  };
}
const mechanics = (...phases) => new BossMechanics({ phases });

test('single-fire HP and elapsed triggers, overshoot, healing and paused time', () => {
  const m = mechanics(phase('z'), phase('a', 'circle', { hpRatioLte: 0.3, orElapsedSec: 1 }),
    phase('b', 'line', { hpRatioLte: 0.4 }));
  const slots = [actor('x')];
  assert.deepEqual(m.step(frame(500, 500), boss, slots).telegraphs, []);
  const low = { ...boss, hpRatio: 0.35 };
  const r = m.step(frame(1500, 1000), low, slots);
  assert.deepEqual(r.callouts.map(c => c.telegraphId), ['tg-a', 'tg-b', 'tg-z']);
  assert.deepEqual(r.telegraphs.map(t => t.resolvesAtMs), [3800, 4300, 4300]);
  assert.deepEqual(m.step(frame(1500, 0), boss, slots).callouts, []);
  assert.deepEqual(m.step(frame(1600), { ...boss, hpRatio: 0.2 }, slots).callouts, []);
  assert.deepEqual(m.step(frame(4300, 2700), low, slots).telegraphs, []);
  assert.deepEqual(m.step(frame(4400), low, slots).telegraphs, []);
  const skipped = mechanics(phase('fast', 'line', { elapsedSec: 1 }));
  assert.deepEqual(skipped.step(frame(5000, 5000), boss, slots).telegraphs, []);
});

test('break, interrupt, death, expiration and restore leave no ghost telegraphs or repeated callouts', () => {
  const phases = [
    { ...phase('wing'), disabledIfPartBroken: 'wing' },
    { ...phase('horn'), disabledIfPartBroken: 'horn' }, phase('plain'),
  ];
  const m = mechanics(...phases);
  const low = { ...boss, hpRatio: 0.5 };
  const slots = [actor('b'), actor('a')];
  const opening = m.step(frame(100), low, slots);
  assert.equal(opening.telegraphs.length, 3);
  const wing = opening.telegraphs.find(t => t.requiredPart === 'wing');
  assert.deepEqual(wing.targetActorIds, ['a', 'b']);
  assert.equal(wing.radiusM, 18);
  assert.deepEqual(wing.dir, pos(0, 1));
  assert.deepEqual(m.interrupt(wing.commandId), ['tg-wing']);
  assert.deepEqual(m.interrupt(wing.commandId), []);
  const broken = { ...low, brokenParts: ['horn'] };
  const next = m.step(frame(500, 400), broken, slots);
  assert.deepEqual(next.cancelledIds, ['tg-horn']);
  assert.deepEqual(next.telegraphs.map(t => t.id), ['tg-plain']);
  next.telegraphs[0].origin.x = 999;
  rejectionIsAtomic(m, s => { s.data.pending[0].remainingMs = 0; });
  const copy = mechanics(...phases.reverse());
  copy.restore(json(m.serialize()));
  const resumed = copy.step(frame(10000, 0), low, slots);
  assert.deepEqual(resumed.callouts, []);
  assert.deepEqual(resumed.telegraphs.map(t => t.resolvesAtMs), [12400]);
  assert.deepEqual(resumed.telegraphs[0].origin, boss.pos);
  assert.deepEqual(copy.step(frame(12400, 2400), low, slots).telegraphs, []);
  const empty = mechanics(...phases);
  empty.restore(json(copy.serialize()));
  assert.deepEqual(empty.step(frame(13000, 600), low, slots), { telegraphs: [], callouts: [], cancelledIds: [] });
  assert.deepEqual(m.step(frame(600), { ...low, alive: false }, slots).cancelledIds, ['tg-plain']);
  const prebroken = mechanics({ ...phase('x'), disabledIfPartBroken: 'horn' });
  assert.deepEqual(prebroken.step(frame(100), broken, slots).telegraphs, []);
  assert.deepEqual(prebroken.step(frame(200), low, slots).telegraphs, []);
});

test('solo stack needs one living member and supersedes flag orders', () => {
  assert.deepEqual([0, 1, 6, 24].map(n => requiredParticipants(8, n)), [0, 1, 6, 8]);
  const self = actor('solo');
  const warning = mechanics(phase('solo', 'stack', { hpRatioLte: 1 }))
    .step(frame(100), boss, [self, actor('dead', 'DPS', { alive: false })]);
  assert.deepEqual(warning.callouts[0].targetActorIds, ['solo']);
  assert.deepEqual(warning.callouts[0].targetSquads, [0]);
  assert.deepEqual(decide(self, { order, ...warning }).destination, boss.pos);
  assert.equal(decide({ ...self, pos: boss.pos }, { order, ...warning }).kind, 'idle');
  assert.deepEqual(decide(self, { order }).destination, order.flagPos);
});

test('24 spread destinations are unique, at least 4.5 m apart and independent of peer order', () => {
  const allies = Array.from({ length: 24 }, (_, i) => actor('member' + i, 'DPS', { squadIndex: Math.floor(i/6) }));
  const warning = mechanics(phase('all', 'spread', { hpRatioLte: 1 })).step(frame(100), boss, allies);
  assert.deepEqual(warning.callouts[0].targetSquads, [0, 1, 2, 3]);
  const points = allies.map(a => decide(a, { allies, ...warning }).destination);
  for (let i = 0; i < points.length; i++) {
    assert.deepEqual(decide(allies[i], { allies: [...allies].reverse(), ...warning }).destination, points[i]);
    for (const p of points.slice(0, i)) {
      assert.ok(Math.hypot(p.x - points[i].x, p.z - points[i].z) >= 4.5);
    }
  }
});

test('hazard geometry beats orders, unsafe flags are ignored and expired hazards cease', () => {
  const self = actor('self', 'HEALER', { pos: pos(0, 3) });
  const tg = { id: 't', sourceId: 'boss', commandId: 'cast', origin: pos(0), dir: pos(0, 1),
    radiusM: 5, innerM: 2, angleRad: Math.PI/2, resolvesAtMs: 200, targetActorIds: [] };
  for (const shape of ['circle', 'cone', 'line', 'ring', 'tether']) {
    const t = { ...tg, shape, innerM: shape === 'line' ? 10 : 2 };
    const result = decide(self, { order, telegraphs: [t] });
    assert.equal(result.kind, 'move');
    assert.notDeepEqual(result.destination, order.flagPos);
    if (shape === 'ring') assert.ok(result.destination.z < 2);
    if (shape !== 'tether') {
      assert.deepEqual(decide({ ...self, pos: result.destination }, { order, telegraphs: [t] }).destination, order.flagPos);
    }
    assert.deepEqual(decide(self, { frame: frame(200), order, telegraphs: [t] }).destination, order.flagPos);
  }
  const unsafe = { ...order, flagPos: pos(0) };
  assert.equal(decide({ ...self, pos: pos(20) }, { order: unsafe, telegraphs: [{ ...tg, shape: 'circle' }] }).kind, 'idle');
});

test('healer triage and readiness use only permitted actions and public state', () => {
  const healer = actor('h', 'HEALER', { availableActions: ['heal', 'cleanse', 'group_heal', 'resurrect', 'attack'] });
  const tank = actor('t', 'TANK', { hpRatio: 0.44 });
  const hurt = actor('x', 'DPS', { hpRatio: 0.2 });
  const cursed = actor('c', 'CC', { lethalDebuff: true });
  const fallen = actor('f', 'DPS', { alive: false, hpRatio: 0 });
  const triage = (...allies) => decide(healer, { allies }).action;
  assert.deepEqual(triage(cursed, hurt, tank).targetIds, ['t']);
  assert.equal(triage(cursed, hurt, { ...tank, hpRatio: 0.45 }).skillId, 'cleanse');
  assert.equal(triage(hurt, { ...tank, hpRatio: 0.7 }, actor('d', 'DPS', { hpRatio: 0.6 })).skillId, 'group_heal');
  assert.deepEqual(triage(fallen, hurt).targetIds, ['x']);
  assert.equal(triage(fallen).skillId, 'resurrect');
  assert.equal(decide(healer, { allies: [tank], ready: () => false }).kind, 'idle');
  assert.equal(decide({ ...healer, availableActions: [] }, { allies: [tank] }).kind, 'idle');
});

test('tank swap, intercept, high priority interrupt and mana support', () => {
  const tank = actor('off', 'TANK', { availableActions: ['taunt', 'attack'] });
  const main = actor('main', 'TANK', { vulnerabilityStacks: 2 });
  const healer = actor('h', 'HEALER', { resourceRatio: 0.34 });
  assert.equal(decide(tank, { allies: [main] }).action.skillId, 'taunt');
  assert.equal(decide(tank, { allies: [{ ...main, vulnerabilityStacks: 1 }] }).action.skillId, 'attack');
  const add = actor('add', 'DPS', { targetActorId: 'h', cast: { interruptible: true, priority: 'HIGH' } });
  assert.deepEqual(decide(tank, { allies: [healer], enemies: [boss, add] }).action.targetIds, ['add']);
  for (const role of ['SUPPORT', 'CC']) {
    const support = actor('s', role, { availableActions: ['interrupt', 'restore_mana'] });
    const action = decide(support, { allies: [healer], enemies: [boss, add] }).action;
    assert.equal(action.skillId, 'interrupt');
    assert.deepEqual(action.targetIds, ['add']);
    assert.equal(decide(support, { allies: [healer], enemies: [boss] }).action.skillId, 'restore_mana');
  }
});

test('10 Hz, single controller, focus, exposed part and 85 percent DPS threat cap', () => {
  const self = actor('d', 'DPS', { availableActions: ['burst', 'attack'] });
  const focus = actor('focus', 'DPS', { parts: ['arm', 'ear'], brokenParts: ['arm'], exposedParts: ['ear', 'arm'] });
  const t = table();
  t.consume(event('a', 'tank', 100));
  t.consume(event('b', 'd', 85));
  const context = { order: { ...order, stance: 'ENGAGE', focusTargetId: 'focus' },
    enemies: [boss, focus], allies: [actor('tank', 'TANK')], threat: t };
  const result = decide(self, context);
  assert.deepEqual(result.action, { commandId: 'raid:d:1', actorId: 'd', skillId: 'burst',
    targetIds: ['focus'], targetPoint: null, partId: 'ear', simMs: 100, priority: 55, expectedRevision: 7 });
  assert.equal(decide(self, { ...context, frame: frame(150, 50) }).kind, 'idle');
  assert.equal(decide(self, { ...context, frame: frame(100, 0) }).kind, 'idle');
  assert.equal(decide({ ...self, controller: 'human' }, context).kind, 'idle');
  t.consume(event('c', 'd', 0.01));
  assert.equal(decide(self, context).kind, 'idle');
});
