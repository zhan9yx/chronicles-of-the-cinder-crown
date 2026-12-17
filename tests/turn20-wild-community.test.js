import test from 'node:test';
import assert from 'node:assert/strict';

import { WildernessStream } from '../src/app/WildernessStream.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { createSpatialEvidence } from '../src/app/SpatialEvidence.js';
import { SpatialWorld } from '../src/physics/SpatialWorld.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { validateDormantCommit, validateDormantRegions } from '../src/domain/world/DormantRegion.js';
import { regionSubjectKey } from '../src/world/regions/RegionSubjectKey.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { createPlantSource } from '../src/world/botany/PlantSource.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import { resolveDayPhase, SECONDS_PER_DAY, SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';

const WORLD_ID = 'world_turn20q_alpha';
const OTHER_WORLD_ID = 'world_turn20q_beta';
const HERO_ID = 'actor_hero_1';

const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    const text = seed + '/' + key;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeFrame({ tick = 1, dtMs = 50, simMs = tick * 50, day = 1, hour = 12, weather = 'clear', ...rest } = {}) {
  const gameSec = day * SECONDS_PER_DAY + hour * SECONDS_PER_HOUR;
  return {
    tick,
    dtMs,
    simMs,
    gameSec,
    gameSeconds: gameSec,
    worldId: WORLD_ID,
    revision: tick,
    date: { day, hour, phase: resolveDayPhase(hour * SECONDS_PER_HOUR), season: 'spring' },
    weather,
    ...rest,
  };
}

function makeFlatGraph(biome = 'frost') {
  return {
    sampleMacro() {
      return { biome, height: 0, heightM: 0, slope: 0, isWater: false, isLava: false, cliffiness: 0, waterY: -100 };
    },
  };
}

function makeTopology(fixed = []) {
  return createSettlementTopology({ fixed, secondary: [], frontier: [], roads: [] });
}

function makeMockGame({ seed = 't20q', worldId = WORLD_ID, graph = makeFlatGraph(), inventoryService = null, day = 1, worldBinding = null, worldPorts = undefined } = {}) {
  let currentDay = day;
  const game = {
    seed,
    activeWorldId: worldId,
    macroGraph: graph,
    worldEntities: [],
    combat: { inCombat: false, combatants: new Map() },
    party: [{ id: HERO_ID, position: pos(0, 0), hp: 30, alive: true }],
    inventoryService,
    worldBinding,
    ...(worldPorts !== undefined ? { worldPorts } : {}),
    worldClock: {
      getHourOfDayFloat: () => 12,
      getCalendarDate: () => ({ day: currentDay, phase: 'noon', season: 'spring' }),
      getTotalGameSeconds: () => currentDay * SECONDS_PER_DAY + 12 * SECONDS_PER_HOUR,
    },
    setDay(next) { currentDay = next; },
    hud: {
      banners: [],
      showRegionBanner(title, sub) { this.banners.push({ title, sub }); },
    },
    engaged: [],
    _beginCombatEncounterWithNearby(at, radius) {
      this.engaged.push({ at: { ...at }, radius });
      this.combat.inCombat = true;
    },
    _spawnUnitEntity(unit, meta = {}) {
      const ent = {
        id: unit.id,
        kind: meta.kind ?? 'camp_resident',
        unit,
        mesh: {
          visible: true,
          children: [],
          rotation: { y: 0 },
          position: { x: unit.position.x, y: unit.position.y, z: unit.position.z, copy(p) { Object.assign(this, p); } },
          add() {},
          removeFromParent() {},
        },
        ringMesh: { geometry: { dispose() {} }, material: { dispose() {} } },
      };
      this.worldEntities.push(ent);
      return ent;
    },
    _rebuildInteractableCache() {},
  };
  return game;
}

function makeWildGroup(familyKey, siteId, members, anchors = []) {
  const spec = families.wild[familyKey];
  const biomeId = spec.biomes[0];
  const habitatId = spec.family.habitats[0];
  const site = {
    id: siteId,
    center: pos(0, 0),
    radiusM: 40,
    capacity: Math.max(8, members.length),
    habitatId,
    biomeId,
    anchors,
  };
  const actors = [];
  const appearances = [];
  for (let i = 0; i < members.length; i += 1) {
    const m = members[i];
    const actorId = m.actorId;
    actors.push({
      actorId,
      pos: m.at ?? pos(0, 0),
      alive: m.alive !== false,
      hpRatio: m.hpRatio ?? 1,
      parts: [...(m.parts ?? spec.parts)],
      brokenParts: [...(m.brokenParts ?? [])],
      availableActions: [...(m.availableActions ?? spec.availableActions)],
      equippedIds: [...(m.equippedIds ?? [])],
      ...(m.values !== undefined ? { values: m.values } : {}),
    });
    appearances.push(appearance(actorId, spec.speciesId, biomeId, 0, String(i + 1).padStart(8, '0'), m.equippedIds ?? []));
  }
  return { site, roster: { actors, appearances } };
}

function makeBerrySite(siteId, center = pos(2, 0), overrides = {}) {
  return siteSubject({
    siteId,
    regionId: 'outer/0/0',
    domainId: overrides.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: overrides.floorId ?? 0,
    generatorVersion: 2,
    use: 'forage',
    species: 'bramble',
    hostId: siteId,
    portId: 'crop',
    itemId: 'sweet_forest_berry',
    cardId: 'sweet_forest_berry',
    edible: true,
    center,
    capabilities: ['forage'],
  }, {
    worldId: overrides.worldId ?? WORLD_ID,
    domainId: overrides.domainId ?? SpatialDomainId.OVERWORLD,
    floorId: overrides.floorId ?? 0,
    bound: true,
    stage: 'ready',
    state: { remaining: 1, durability: 1, generation: 0 },
  });
}

function makeGoblinCamp(campId = 'camp_goblin_0', regionId = 'outer/0/0', center = pos(0, 0)) {
  return {
    campId,
    regionId,
    biomeId: 'forest',
    capacity: 6,
    ring: 'R1',
    allowedTiers: [0, 3],
    center,
    radiusM: 25,
    anchors: [
      { id: `${campId}:command`, kind: 'command', slots: 2, pos: pos(center.x, center.z) },
      { id: `${campId}:lookout`, kind: 'lookout', slots: 2, pos: pos(center.x + 2, center.z + 2) },
      { id: `${campId}:route`, kind: 'route', slots: 4, pos: pos(center.x + 4, center.z) },
      { id: `${campId}:escape`, kind: 'escape', slots: 2, pos: pos(center.x - 10, center.z - 6) },
      { id: `${campId}:den`, kind: 'den', slots: 4, roofed: true, pos: pos(center.x - 4, center.z) },
      { id: `${campId}:fire`, kind: 'fire', slots: 4, pos: pos(center.x, center.z - 2) },
      { id: `${campId}:bed`, kind: 'bed', slots: 4, roofed: true, pos: pos(center.x - 3, center.z + 2) },
    ],
  };
}

function makeManualGoblinRoster(campId, specs) {
  const sp = families.camps.goblin_scavenger;
  const actors = [];
  const appearances = [];
  const records = [];
  for (let i = 0; i < specs.length; i += 1) {
    const s = specs[i];
    const actorId = `${campId}/${s.id}`;
    const tier = s.tier ?? 0;
    const equippedIds = s.equippedIds ?? [];
    actors.push({
      actorId,
      campId,
      role: s.role ?? 'DPS',
      pos: s.pos ?? pos(i, 0),
      alive: s.alive !== false,
      hpRatio: s.hpRatio ?? 1,
      parts: [...sp.parts],
      brokenParts: [...(s.brokenParts ?? [])],
      availableActions: [...(s.availableActions ?? sp.availableActions)],
      equippedIds,
      ...(s.silenced ? { silenced: true } : {}),
    });
    appearances.push(appearance(actorId, sp.speciesId, 'forest', tier, String(i + 10).padStart(8, 'a'), equippedIds));
    records.push({
      actorId,
      ...(s.int !== undefined ? { int: s.int } : {}),
      ...(s.cunning !== undefined ? { cunning: s.cunning } : {}),
      ...(s.hungry !== undefined ? { hungry: s.hungry } : {}),
      ...(s.morale !== undefined ? { morale: s.morale } : {}),
      ...(s.values !== undefined ? { values: s.values } : {}),
    });
  }
  return { actors, appearances, records };
}

function makePressureStore(worldId = WORLD_ID, generatorVersion = 2, { maxRegions = 64 } = {}) {
  const rows = new Map();
  const reads = [];
  const commits = [];
  const keyOf = (regionKey, campId) => JSON.stringify([regionKey, campId]);
  let failNextCommit = null;
  let customRead = null;
  return {
    rows,
    reads,
    commits,
    setFailNextCommit(fn) { failNextCommit = fn; },
    setCustomRead(fn) { customRead = fn; },
    read(regionKey, campId) {
      reads.push({ regionKey, campId });
      if (customRead) return customRead(regionKey, campId);
      const row = rows.get(keyOf(regionKey, campId));
      return row ? Object.freeze({ day: row.day, value: row.value }) : null;
    },
    commit(regionKey, campId, expectedDay, next, extra) {
      commits.push({ regionKey, campId, expectedDay, next, extra, argCount: arguments.length });
      if (failNextCommit) {
        const fn = failNextCommit;
        failNextCommit = null;
        return fn(regionKey, campId, expectedDay, next, extra);
      }
      const k = keyOf(regionKey, campId);
      const previous = rows.get(k) ?? null;
      const checked = validateDormantCommit(
        {
          kind: 'camp',
          regionKey,
          campId,
          expectedDay,
          next,
          previous,
          ...(extra ?? {}),
        },
        {
          worldId,
          generatorVersion,
          currentCount: rows.size,
          maxRegions,
        },
      );
      if (!checked.ok) return checked;
      if (checked.applied) rows.set(k, checked.row);
      return Object.freeze({ ok: true, applied: checked.applied });
    },
    snapshot() {
      return validateDormantRegions(Array.from(rows.values()), { worldId, generatorVersion, maxRegions });
    },
    get size() { return rows.size; },
  };
}

function makeVisualSpy(availableActions) {
  const calls = [];
  return {
    availableActions: [...availableActions],
    calls,
    group: {
      removeFromParent() {},
      traverse() {},
    },
    animate(time, clip, params) {
      calls.push({ time, clip, params });
    },
    dispose() {},
  };
}

test('two real family classes, WP-20K duty/activity/attention projection, and parleyOutcome lifecycle', t => {
  const roll = keyedRoll('t20q-community');
  const goblinSpawn = makeGoblinCamp('gob_a', 'outer/0/0', pos(0, 0));
  const goblinRoster = makeManualGoblinRoster('gob_a', [
    { id: 'leader', tier: 3, int: 14, pos: pos(0, 0), values: { boldness: 0.7 } },
    { id: 'scout', tier: 0, pos: pos(2, 0), values: { boldness: 0.75 }, availableActions: [...families.camps.goblin_scavenger.availableActions, 'prowl'] },
    { id: 'timid', tier: 0, pos: pos(-2, 0), values: { boldness: 0.15 } },
    { id: 'relief', tier: 0, pos: pos(1, 2), values: { boldness: 0.55 } },
  ]);
  const bearSpawn = {
    campId: 'bear_n',
    regionId: 'outer/0/0',
    biomeId: 'frost',
    capacity: 2,
    ring: 'R1',
    allowedTiers: [0],
    center: pos(16, 0),
    radiusM: 20,
    anchors: [
      { id: 'bear_n:den', kind: 'den', slots: 2, roofed: true, pos: pos(14, 0) },
      { id: 'bear_n:grove', kind: 'grove', slots: 2, pos: pos(18, 0) },
      { id: 'bear_n:route', kind: 'route', slots: 2, pos: pos(20, 0) },
      { id: 'bear_n:spring', kind: 'spring', slots: 2, pos: pos(16, 3) },
    ],
  };
  const bearRoster = rollCamp(bearSpawn, { species: SPECIES.mossback_bear, roll });
  bearRoster.actors = bearRoster.actors.slice(0, 1);
  bearRoster.appearances = bearRoster.appearances.slice(0, 1);
  const bearId = bearRoster.actors[0].actorId;

  let cuesByActor = {};
  const parleyEvents = [];
  const visuals = new Map();
  const game = makeMockGame({ seed: 't20q-community' });
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    roll,
    species: SPECIES,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    visible: () => false,
    observeCamp: actorId => cuesByActor[actorId] ?? [],
    onParleyOutcome: entry => parleyEvents.push(entry),
    buildMonster: look => {
      const spy = makeVisualSpy(['idle', 'walk', 'run', 'prowl', 'backstep', 'roar', 'sleep', 'death']);
      visuals.set(look.actorId, spy);
      return spy;
    },
  });
  t.after(() => ws.dispose());

  // Use real diurnal goblin vs nocturnal bear families without special-casing names.
  assert.equal(families.camps.goblin_scavenger.diurnalType, 'diurnal');
  assert.equal(SPECIES.mossback_bear.diurnalType, 'nocturnal');

  const gSpec = families.camps.goblin_scavenger;
  const gSimRoster = {
    ...goblinRoster,
    appearances: goblinRoster.appearances.map(a => appearance(a.actorId, gSpec.speciesId, 'forest', a.tier, a.morphHash, a.equippedIds)),
  };
  // Prime stream tile key (density 0) so manual mounts stay mounted while graph enables animate() movement.
  const heroFar = [{ actorId: HERO_ID, pos: pos(0, 18), alive: true }];
  ws.stream(heroFar[0].pos, makeFrame({ tick: 0, day: 1, hour: 12 }));
  ws.camps.mount(goblinSpawn, gSimRoster);
  ws.camps.mount(bearSpawn, bearRoster);
  ws.mounted.add('gob_a');
  ws.mounted.add('bear_n');
  // Step 1 at noon: bear sleeps, goblins are active on routine.
  ws.step(makeFrame({ tick: 1, dtMs: 50, simMs: 50, hour: 12 }), heroFar);
  assert.equal(ws.goals.get(bearId)?.clip, 'sleep');
  assert.notEqual(ws.goals.get('gob_a/scout')?.clip, 'sleep');

  // Step 2: leader hears a sound -> dispatches scout, timid retreats, relief holds watch.
  cuesByActor = {
    'gob_a/leader': [{ kind: 'sound', sourceId: 'disturbance', origin: pos(10, 6), simMs: 100, strength: 30 }],
  };
  ws.step(makeFrame({ tick: 2, dtMs: 50, simMs: 100, hour: 12 }), heroFar);
  const leaderGoal = ws.goals.get('gob_a/leader');
  const scoutGoal = ws.goals.get('gob_a/scout');
  const timidGoal = ws.goals.get('gob_a/timid');
  const reliefGoal = ws.goals.get('gob_a/relief');

  assert.equal(leaderGoal.duty, 'dispatch');
  assert.equal(ws.entities.get('gob_a/leader').campDuty, 'dispatch');
  assert.equal(scoutGoal.duty, 'investigate_sound');
  assert.equal(scoutGoal.clip, 'prowl');
  assert.equal(timidGoal.duty, 'guard_retreat');
  assert.equal(timidGoal.clip, 'run');
  assert.equal(reliefGoal.duty, 'hold_watch');
  assert.equal(reliefGoal.activity, 'guard');
  assert.equal(ws.entities.get('gob_a/relief').campActivity, 'guard');
  assert.equal(ws.population.attention.get('gob_a/relief'), 'guard');

  // Animate preserves prowl and run locomotion clips instead of flattening to walk.
  ws.animate(0.1, 1.0);
  const scoutCall = visuals.get('gob_a/scout').calls.at(-1);
  const timidCall = visuals.get('gob_a/timid').calls.at(-1);
  assert.equal(scoutCall.clip, 'prowl');
  assert.equal(scoutCall.params.duty, 'investigate_sound');
  assert.equal(timidCall.clip, 'run');
  assert.equal(timidCall.params.duty, 'guard_retreat');

  // Step 3 at night: bear wakes up and is no longer sleeping.
  cuesByActor = {};
  ws.step(makeFrame({ tick: 3, dtMs: 50, simMs: 150, hour: 22 }), heroFar);
  assert.notEqual(ws.goals.get(bearId)?.clip, 'sleep');

  // Parley lifecycle: leader spots hero directly (via damage/sight), opens offer, answers truce.
  ws.entities.get('gob_a/leader').kind = 'enemy';
  cuesByActor = {
    'gob_a/leader': [{ kind: 'sight', sourceId: HERO_ID, origin: pos(0, 3), simMs: 2500, strength: 1 }],
  };
  // Advance past leader reviewMs and build suspicion to 100 while hero stays >= 22m away for engage check.
  ws.step(makeFrame({ tick: 4, dtMs: 5000, simMs: 5150, hour: 12 }), [{ actorId: HERO_ID, pos: pos(0, 23), alive: true }]);
  cuesByActor = {
    'gob_a/leader': [{ kind: 'sight', sourceId: HERO_ID, origin: pos(0, 3), simMs: 10150, strength: 1 }],
  };
  ws.step(makeFrame({ tick: 5, dtMs: 5000, simMs: 10150, hour: 12 }), [{ actorId: HERO_ID, pos: pos(0, 23), alive: true }]);
  assert.ok(ws.offer, 'leader should open a parley offer');
  const offer = ws.offer;
  assert.equal(offer.actorId, 'gob_a/leader');

  const answer = ws.camps.answer(offer.actorId, offer.optionIds[0], {
    simMs: 10150,
    day: 1,
    goldGp: 5000,
    intimidation: 18,
    sourceId: HERO_ID,
  }, () => true);
  assert.ok(answer);
  // parleyOutcome reads live immediately before the next step.
  const liveOutcome = ws.parleyOutcome('gob_a');
  assert.ok(liveOutcome);
  assert.equal(liveOutcome.actorId, 'gob_a/leader');
  assert.equal(liveOutcome.campId, 'gob_a');

  // Next step syncs visible parley outcome once and clears stale offer.
  cuesByActor = {};
  ws.step(makeFrame({ tick: 6, dtMs: 50, simMs: 10200, hour: 12 }), [{ actorId: HERO_ID, pos: pos(0, 23), alive: true }]);
  assert.equal(ws.offer, null);
  assert.equal(ws.entities.get('gob_a/leader').campParleyOutcome?.outcome, liveOutcome.outcome);
  if (liveOutcome.outcome === 'truce' || liveOutcome.outcome === 'surrender') {
    assert.equal(ws.entities.get('gob_a/leader').kind, 'camp_resident');
  }
  assert.equal(parleyEvents.length, 1);

  // Repeated step does not re-emit the same parley outcome.
  ws.step(makeFrame({ tick: 7, dtMs: 50, simMs: 10250, hour: 12 }), [{ actorId: HERO_ID, pos: pos(0, 23), alive: true }]);
  assert.equal(parleyEvents.length, 1);

  // Restore seeds seen parley outcomes without duplicating notifications.
  const snap = JSON.parse(JSON.stringify(ws.serialize()));
  ws.restore(snap);
  assert.equal(ws.parleyOutcome('gob_a')?.outcome, liveOutcome.outcome);
  ws.step(makeFrame({ tick: 8, dtMs: 50, simMs: 10300, hour: 12 }), [{ actorId: HERO_ID, pos: pos(0, 23), alive: true }]);
  assert.equal(parleyEvents.length, 1);

  // Interrupted parley clears stale offer and records interrupted outcome on next step.
  const intSpawn = makeGoblinCamp('gob_int', 'outer/0/0', pos(30, 0));
  const intRoster = makeManualGoblinRoster('gob_int', [
    { id: 'chief', tier: 3, int: 14, pos: pos(30, 0), values: { boldness: 0.7 } },
    { id: 'ally', tier: 0, pos: pos(32, 0), values: { boldness: 0.7 } },
  ]);
  const intEvents = [];
  const wsInt = new WildernessStream(makeMockGame({ seed: 't20q-int' }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    roll,
    species: SPECIES,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    visible: () => false,
    observeCamp: id => (id === 'gob_int/chief'
      ? [{ kind: 'sight', sourceId: HERO_ID, origin: pos(30, 3), simMs: 5000, strength: 1 }]
      : []),
    onParleyOutcome: e => intEvents.push(e),
  });
  wsInt.stream(pos(30, 23), makeFrame({ tick: 0 }));
  wsInt.camps.mount(intSpawn, intRoster);
  wsInt.mounted.add('gob_int');
  wsInt.step(makeFrame({ tick: 1, dtMs: 5000, simMs: 5000 }), [{ actorId: HERO_ID, pos: pos(30, 23), alive: true }]);
  assert.ok(wsInt.offer);
  wsInt.camps.consume({ eventId: 'hit_chief', type: 'combat.damage', payload: { targetId: 'gob_int/chief', sourceId: HERO_ID, hpRatio: 0.6, simMs: 5050 } });
  assert.equal(wsInt.parleyOutcome('gob_int')?.outcome, 'interrupted');
  wsInt.step(makeFrame({ tick: 2, dtMs: 50, simMs: 5050 }), [{ actorId: HERO_ID, pos: pos(30, 23), alive: true }]);
  assert.equal(wsInt.offer, null);
  assert.equal(intEvents.length, 1);
  assert.equal(intEvents[0].outcome, 'interrupted');
  wsInt.dispose();
});

test('WP-20P spatial evidence, stale revision halt, cross-floor/domain, unverified fail-closed, and action degradation', t => {
  const sw = new SpatialWorld();
  const wallCol = sw.registerCollider({
    id: 'wall_mid',
    kind: 'aabb',
    domainId: 0,
    floorId: 0,
    bounds: { min: { x: 2.5, y: 0, z: -5 }, max: { x: 3.5, y: 4, z: 5 } },
  });
  const wallId = wallCol.id ?? 'wall_mid';
  const spatial = createSpatialEvidence({ spatialWorld: sw });
  const berryBehindWall = makeBerrySite('flora/behind_wall', pos(5, 0));

  const goblinSpawn = makeGoblinCamp('gob_vis', 'outer/0/0', pos(0, 0));
  const goblinRoster = makeManualGoblinRoster('gob_vis', [
    { id: 'guard', tier: 3, int: 14, pos: pos(0, 0), silenced: true, values: { hunger: 0.9, boldness: 0.8 } },
    { id: 'mute_vis', tier: 0, pos: pos(0, 1), availableActions: ['idle', 'walk'] },
  ]);
  const deerGroup = makeWildGroup('deer', 'deer_glade', [
    { actorId: 'deer_1', at: pos(0, 0) },
  ], [{ id: 'grass', kind: 'grass', slots: 2, pos: pos(-1, 0) }]);
  const sparrowGroup = makeWildGroup('sparrow', 'sparrow_tree', [
    { actorId: 'bird_1', at: pos(0, 0), brokenParts: ['wing'] },
  ], [{ id: 'branch', kind: 'branch', slots: 2, pos: pos(-1, 0) }]);

  const visualSpies = new Map();
  let popBatch = null;
  const game = makeMockGame({ seed: 't20q-spatial' });
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    spatial,
    topology: makeTopology(),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    species: SPECIES,
    wildSites: [deerGroup, sparrowGroup],
    wildReachable: () => true,
    siteFoodSource: () => [{ subject: berryBehindWall, position: pos(5, 0) }],
    observeWild: id => {
      if (id === 'deer_1') {
        return [
          { kind: 'sight', sourceId: HERO_ID, origin: pos(6, 0) },
          { kind: 'food', sourceId: berryBehindWall.key, origin: pos(5, 0) },
        ];
      }
      if (id === 'bird_1') return [{ kind: 'sight', sourceId: HERO_ID, origin: pos(-2, 0) }];
      return [];
    },
    observeCamp: () => [],
    onPopulation: batch => { popBatch = batch; },
    buildMonster: look => {
      // guard lacks prowl (degrades to walk/idle); mute_vis has zero registered clips.
      const clips = look.actorId === 'gob_vis/guard' ? ['idle', 'walk'] : [];
      const spy = makeVisualSpy(clips);
      visualSpies.set(look.actorId, spy);
      return spy;
    },
  });
  t.after(() => { ws.dispose(); spatial.dispose(); });

  assert.equal(ws.sightProbe, spatial.check);
  ws.stream(pos(6, 0), makeFrame({ tick: 0, day: 1, hour: 12 }));
  ws.camps.mount(goblinSpawn, goblinRoster);
  ws.mounted.add('gob_vis');

  // Rotate camp guard facing +x so player at (6, 0) would be in central FOV if unoccluded.
  ws.camps.updatePose('gob_vis/guard', pos(0, 0), Math.PI / 2);

  // Wall blocks sight for both camp guard and wild deer; sparrow has broken wing -> degraded idle.
  ws.step(makeFrame({ tick: 1, dtMs: 3000, simMs: 3000, hour: 12 }), [{ actorId: HERO_ID, pos: pos(6, 0), alive: true, domainId: 0, floorId: 0 }]);
  assert.equal(ws.goals.get('gob_vis/guard')?.engaged, undefined);
  assert.equal(game.engaged.length, 0);
  assert.deepEqual(ws.drainForageRequests(), []);
  const deerDec1 = popBatch.wild.decisions.find(d => d.actorId === 'deer_1');
  assert.notEqual(deerDec1.activity, 'scatter');
  const birdDec = popBatch.wild.decisions.find(d => d.actorId === 'bird_1');
  assert.equal(birdDec.clip, 'idle');
  assert.equal(birdDec.fallbackReason, 'broken_part');

  // Stale revision fails closed even after wall is removed.
  sw.unregisterCollider(wallId);
  spatial.invalidate('wall_removed');
  const currentRev = spatial.revision;
  ws.step(makeFrame({ tick: 2, dtMs: 3000, simMs: 6000, hour: 12, spatialRevision: currentRev - 1 }),
    [{ actorId: HERO_ID, pos: pos(6, 0), alive: true, domainId: 0, floorId: 0 }]);
  assert.equal(ws.goals.get('gob_vis/guard')?.engaged, undefined);

  // Cross-floor and cross-domain players fail closed.
  ws.step(makeFrame({ tick: 3, dtMs: 3000, simMs: 9000, hour: 12 }),
    [{ actorId: HERO_ID, pos: pos(6, 0), alive: true, domainId: 0, floorId: 1 }]);
  assert.equal(ws.goals.get('gob_vis/guard')?.engaged, undefined);
  ws.step(makeFrame({ tick: 4, dtMs: 3000, simMs: 12000, hour: 12 }),
    [{ actorId: HERO_ID, pos: pos(6, 0), alive: true, domainId: 2, floorId: 0 }]);
  assert.equal(ws.goals.get('gob_vis/guard')?.engaged, undefined);

  // Current revision + same domain/floor -> deer spots hero and scatters.
  ws.step(makeFrame({ tick: 5, dtMs: 50, simMs: 12050, hour: 12 }),
    [{ actorId: HERO_ID, pos: pos(6, 0), alive: true, domainId: 0, floorId: 0 }]);
  const deerDec2 = popBatch.wild.decisions.find(d => d.actorId === 'deer_1');
  assert.equal(deerDec2.activity, 'scatter');

  // Visual clip degradation: prowl degrades to walk; empty availableActions skips animate with no_registered_clip.
  ws.goals.set('gob_vis/guard', {
    actorId: 'gob_vis/guard', kind: 'move', clip: 'prowl', duty: 'investigate_sound',
    activity: 'investigate', destination: pos(5, 0), spatialRevision: currentRev,
  });
  ws.goals.set('gob_vis/mute_vis', {
    actorId: 'gob_vis/mute_vis', kind: 'idle', clip: null, destination: null, spatialRevision: currentRev,
  });
  const muteBefore = visualSpies.get('gob_vis/mute_vis').calls.length;
  ws.animate(0.1, 2.0);
  const guardAnim = visualSpies.get('gob_vis/guard').calls.at(-1);
  assert.equal(guardAnim.clip, 'walk');
  assert.equal(ws.entities.get('gob_vis/guard').campFallbackReason, 'missing_visual_clip');
  assert.equal(visualSpies.get('gob_vis/mute_vis').calls.length, muteBefore);
  assert.equal(ws.entities.get('gob_vis/mute_vis').campFallbackReason, 'no_registered_clip');

  // Mid-move spatial invalidation halts active destination immediately in animate().
  spatial.invalidate('door_closed');
  const beforeX = ws.entities.get('gob_vis/guard').unit.position.x;
  ws.animate(0.1, 2.1);
  assert.equal(ws.entities.get('gob_vis/guard').unit.position.x, beforeX);
  assert.equal(ws.goals.get('gob_vis/guard').destination, null);
  assert.equal(ws.goals.get('gob_vis/guard').fallbackReason, 'stale_revision');

  // Unverified spatial evidence and malformed spatial object fail closed.
  const unverifiedSpatial = createSpatialEvidence({ spatialWorld: null });
  const wsUnv = new WildernessStream(makeMockGame({ seed: 'unv' }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    spatial: unverifiedSpatial,
    wildSites: [makeWildGroup('deer', 'd_unv', [{ actorId: 'd_u', at: pos(0, 0) }])],
    wildReachable: () => true,
    observeWild: () => [{ kind: 'sight', sourceId: HERO_ID, origin: pos(2, 0) }],
  });
  const unvOut = wsUnv.population.step(
    { ...makeFrame({ tick: 1 }), spatialRevision: unverifiedSpatial.revision, domainId: 0, floorId: 0 },
    [{ actorId: HERO_ID, pos: pos(2, 0), alive: true }],
  );
  assert.notEqual(unvOut.wild.decisions[0].activity, 'scatter');
  wsUnv.dispose();
  unverifiedSpatial.dispose();

  const wsMalformed = new WildernessStream(makeMockGame({ seed: 'mal' }), {
    worldId: WORLD_ID,
    spatial: {},
  });
  assert.equal(wsMalformed.sightProbe({ from: pos(), to: pos(1, 0) }).visible, false);
  assert.equal(wsMalformed.sightProbe({ from: pos(), to: pos(1, 0) }).reason, 'unverified');
  wsMalformed.dispose();

  // Prototype-call on lightweight mock remains supported without private-field errors.
  const mockVis = makeVisualSpy(['idle', 'attack']);
  WildernessStream.prototype.animate.call(
    {
      game: { combat: { inCombat: true } },
      goals: new Map(),
      entities: new Map([['runner', { unit: { hp: 3, position: pos() }, campVisual: mockVis }]]),
    },
    1 / 30,
    0.5,
    [{ actorId: 'runner', clip: 'attack', elapsedMs: 100 }],
  );
  assert.equal(mockVis.calls.at(-1).clip, 'attack');
});

test('WP-20D decisionSelf effective overlay, ecology gating, and fail-closed on malformed/getter projections', t => {
  const berry = makeBerrySite('flora/eff_berry', pos(2, 0));
  const boarKey = subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'boar_eff' });
  const wrongKey = subjectKey({ worldId: OTHER_WORLD_ID, kind: 'actor', id: 'boar_eff' });

  let mode = 'hungry';
  let getterRan = false;
  let popBatch = null;
  const ws = new WildernessStream(makeMockGame({ seed: 't20q-eff' }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildSites: [makeWildGroup('wild_boar', 'boar_eff_site', [
      { actorId: 'boar_eff', at: pos(0, 0) },
    ], [
      { id: 'den', kind: 'den', slots: 2, roofed: true, pos: pos(-2, 0) },
      { id: 'grove', kind: 'grove', slots: 2, pos: pos(2, 2) },
    ])],
    wildReachable: () => true,
    siteFoodSource: () => (mode === 'hungry' || mode === 'getter' || mode === 'mismatch'
      ? [{ subject: berry, position: pos(2, 0) }] : []),
    effective: id => {
      if (id !== 'boar_eff') return null;
      if (mode === 'hungry') {
        return { key: boarKey, kind: 'actor', tags: [], values: { hunger: 0.96, boldness: 0.85, sociability: 0.2, morale: 0.7 } };
      }
      if (mode === 'cold') {
        return { key: boarKey, kind: 'actor', tags: [], values: { coldExposure: 1.3, hunger: 0.1 } };
      }
      if (mode === 'throw') throw new Error('boom');
      if (mode === 'mismatch') {
        return { key: wrongKey, kind: 'actor', tags: [], values: { hunger: 0.9 } };
      }
      if (mode === 'getter') {
        const bad = { key: boarKey, kind: 'actor', tags: [] };
        Object.defineProperty(bad, 'values', {
          enumerable: true,
          get() { getterRan = true; return { hunger: 0.9 }; },
        });
        return bad;
      }
      return null;
    },
    onPopulation: b => { popBatch = b; },
  });
  t.after(() => ws.dispose());

  const players = [{ actorId: HERO_ID, pos: pos(6, 0), alive: true }];
  // Effective hunger drives boar (which has no stored m.values) to forage.
  ws.step(makeFrame({ tick: 1, hour: 22 }), players);
  const reqs = ws.drainForageRequests();
  assert.equal(reqs.length, 1);
  assert.equal(reqs[0].actorId, 'boar_eff');

  // Effective coldExposure shifts routine toward shelter without duplicating exposure.
  mode = 'cold';
  ws.step(makeFrame({ tick: 2, hour: 22 }), players);
  assert.equal(popBatch.wild.decisions[0].activity, 'shelter');
  assert.equal(popBatch.wild.decisions[0].anchorId, 'den');

  // Cross-world mismatch fails closed to idle with fallbackReason.
  mode = 'mismatch';
  ws.step(makeFrame({ tick: 3, hour: 22 }), players);
  assert.equal(popBatch.wild.decisions[0].kind, 'idle');
  assert.equal(popBatch.wild.decisions[0].fallbackReason, 'cross_world_identity');
  assert.deepEqual(ws.drainForageRequests(), []);

  // Getter on effective fails closed without invoking getter.
  mode = 'getter';
  ws.step(makeFrame({ tick: 4, hour: 22 }), players);
  assert.equal(getterRan, false);
  assert.equal(popBatch.wild.decisions[0].kind, 'idle');
  assert.equal(popBatch.wild.decisions[0].fallbackReason, 'invalid_effective');

  // Throwing effective fails closed without crashing step.
  mode = 'throw';
  ws.step(makeFrame({ tick: 5, hour: 22 }), players);
  assert.equal(popBatch.wild.decisions[0].kind, 'idle');
  assert.equal(popBatch.wild.decisions[0].fallbackReason, 'invalid_effective');

  // seed.ecology === false disables explicit effective; worldBinding.inspectActor is only used when seed.ecology === true.
  let inspectCalls = 0;
  const binding = { inspectActor: () => { inspectCalls += 1; return null; } };
  const wsOff = new WildernessStream(makeMockGame({ worldBinding: binding }), {
    worldId: WORLD_ID,
    seed: { ecology: false },
    effective: () => { throw new Error('must not run'); },
  });
  assert.equal(wsOff.effective, null);
  wsOff.dispose();

  const wsDefault = new WildernessStream(makeMockGame({ worldBinding: binding }), { worldId: WORLD_ID });
  assert.equal(wsDefault.effective, null);
  assert.equal(inspectCalls, 0);
  wsDefault.dispose();

  const wsOn = new WildernessStream(makeMockGame({ worldBinding: binding }), {
    worldId: WORLD_ID,
    seed: { ecology: true },
  });
  assert.equal(typeof wsOn.effective, 'function');
  wsOn.effective('any');
  assert.equal(inspectCalls, 1);
  wsOn.dispose();
});

test('WP-20N dormant camp pressure: associativity, receipts, non-eaters, same-day pop change, and rejection safety', t => {
  const topology = makeTopology();
  const findCampSetup = () => {
    const g = makeMockGame({ seed: 't20q-dormant-seed', day: 1 });
    const probe = new WildernessStream(g, {
      worldId: WORLD_ID,
      domainId: 0,
      floorId: 0,
      topology,
      species: { goblin_scavenger: SPECIES.goblin_scavenger },
      densityByRing: { R1: 4, R2: 4, R3: 4 },
    });
    probe.stream(pos(0, 0), makeFrame({ day: 1 }));
    const campId = [...probe.mounted][0];
    const summary = probe.camps.campSummary(campId);
    probe.dispose();
    return { campId, regionId: summary.regionId };
  };
  const { campId, regionId } = findCampSetup();
  assert.ok(campId, 'stream should mount at least one camp');
  const expectedRegionKey = regionSubjectKey({ worldId: WORLD_ID, domainId: 0, floorId: 0, regionId }, WORLD_ID).encoded;

  const runJourney = days => {
    const store = makePressureStore(WORLD_ID, 2);
    const game = makeMockGame({ seed: 't20q-dormant-seed', day: 1 });
    const ws = new WildernessStream(game, {
      worldId: WORLD_ID,
      domainId: 0,
      floorId: 0,
      topology,
      pressure: store,
      species: { goblin_scavenger: SPECIES.goblin_scavenger },
      densityByRing: { R1: 4, R2: 4, R3: 4 },
    });
    // Initial fresh mount does not eagerly write sparse rows.
    ws.stream(pos(0, 0), makeFrame({ day: 1 }));
    assert.equal(store.size, 0);
    assert.equal(ws.mounted.has(campId), true);

    // Move far away on day 1 -> unmount writes day 1 baseline with expectedDay: null.
    ws.stream(pos(1200, 0), makeFrame({ day: 1 }));
    assert.equal(ws.mounted.has(campId), false);
    const firstCommit = store.commits.find(c => c.campId === campId);
    assert.ok(firstCommit);
    assert.equal(firstCommit.regionKey, expectedRegionKey);
    assert.equal(firstCommit.expectedDay, null);
    assert.equal(firstCommit.argCount, 4);

    for (let i = 0; i < days.length; i += 1) {
      const d = days[i];
      game.setDay(d);
      ws.stream(pos(0, 0), makeFrame({ day: d }));
      if (i < days.length - 1) {
        ws.stream(pos(1200, 0), makeFrame({ day: d }));
      }
    }
    const finalEntry = store.read(expectedRegionKey, campId);
    const finalSummary = ws.camps.campSummary(campId);
    const snap = store.snapshot();
    assert.equal(snap.ok, true);
    assert.deepEqual(Object.keys(ws.serialize()).sort(), ['active', 'dormant', 'population']);
    ws.dispose();
    return { finalEntry, finalSummary, store };
  };

  const direct = runJourney([4]);
  const stepped = runJourney([2, 3, 4]);
  assert.equal(direct.finalEntry.value.demand, stepped.finalEntry.value.demand);
  assert.equal(direct.finalEntry.value.hunger, stepped.finalEntry.value.hunger);
  assert.equal(direct.finalSummary.hungryCount, stepped.finalSummary.hungryCount);
  assert.equal(direct.finalEntry.value.hunger > 0.2, true);
  assert.equal(direct.store.size, stepped.store.size);

  // Repeated same-day unmount/remount makes zero extra commit calls.
  const store = makePressureStore(WORLD_ID, 2);
  const game = makeMockGame({ seed: 't20q-dormant-seed', day: 2 });
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    topology,
    pressure: store,
    species: { goblin_scavenger: SPECIES.goblin_scavenger },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
  });
  t.after(() => ws.dispose());
  // Repeated same-day unmount/remount makes zero extra commit calls for campId (and zero total after both tiles are baselined).
  ws.stream(pos(0, 0), makeFrame({ day: 2 }));
  ws.stream(pos(1200, 0), makeFrame({ day: 2 }));
  const campCommitsAfterFirst = store.commits.filter(c => c.campId === campId).length;
  assert.equal(campCommitsAfterFirst, 1);
  ws.stream(pos(0, 0), makeFrame({ day: 2 }));
  const totalAfterBothBaselined = store.commits.length;
  ws.stream(pos(1200, 0), makeFrame({ day: 2 }));
  ws.stream(pos(0, 0), makeFrame({ day: 2 }));
  assert.equal(store.commits.filter(c => c.campId === campId).length, 1);
  assert.equal(store.commits.length, totalAfterBothBaselined);

  // Confirmed same-day death while mounted passes allowPopulationChange: true on unmount.
  const campActors = ws.camps.actors().filter(a => a.campId === campId && a.alive);
  if (campActors.length >= 1) {
    const beforePop = ws.camps.campSummary(campId).livingCount;
    ws.camps.consume({ eventId: 'kill_1', type: 'combat.death', payload: { targetId: campActors[0].actorId } });
    assert.equal(ws.camps.campSummary(campId).livingCount, beforePop - 1);
    ws.stream(pos(1200, 0), makeFrame({ day: 2 }));
    const popCommit = store.commits.filter(c => c.campId === campId).at(-1);
    assert.deepEqual(popCommit.extra, { allowPopulationChange: true });
    assert.equal(store.read(expectedRegionKey, campId).value.livingCount, beforePop - 1);

    // Unconfirmed same-day population mismatch on remount is rejected without overwriting prior record.
    if (beforePop - 1 >= 1) {
      const dormant = ws.dormant.get(campId);
      const aliveActor = dormant.data.camps[0].actors.find(a => a.alive);
      aliveActor.alive = false;
      aliveActor.hpRatio = 0;
      const priorEntry = store.read(expectedRegionKey, campId);
      ws.stream(pos(0, 0), makeFrame({ day: 2 }));
      assert.equal(ws.pressureErrors.get(campId), 'same_day_conflict');
      assert.equal(ws.lastPressureError, 'same_day_conflict');
      assert.deepEqual(store.read(expectedRegionKey, campId), priorEntry);
    }
  }

  // Non-eating camp (skeleton_warden) never commits or calls applyCampHunger.
  const skelStore = makePressureStore(WORLD_ID, 2);
  const wsSkel = new WildernessStream(makeMockGame({ seed: 't20q-dormant-seed', day: 1 }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    topology,
    pressure: skelStore,
    species: { skeleton_warden: SPECIES.skeleton_warden },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
  });
  let hungerCalls = 0;
  const origApply = wsSkel.camps.applyCampHunger.bind(wsSkel.camps);
  wsSkel.camps.applyCampHunger = (...args) => { hungerCalls += 1; return origApply(...args); };
  wsSkel.stream(pos(0, 0), makeFrame({ day: 1 }));
  assert.ok(wsSkel.mounted.size > 0);
  wsSkel.stream(pos(1200, 0), makeFrame({ day: 1 }));
  wsSkel.stream(pos(0, 0), makeFrame({ day: 5 }));
  assert.equal(skelStore.commits.length, 0);
  assert.equal(hungerCalls, 0);
  wsSkel.dispose();

  // Commit rejection (capacity_exceeded / async promise / throw) never overwrites prior record, and guest/pause never write.
  const tinyStore = makePressureStore(WORLD_ID, 2, { maxRegions: 0 });
  const wsTiny = new WildernessStream(makeMockGame({ seed: 't20q-dormant-seed', day: 1 }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    topology,
    pressure: tinyStore,
    species: { goblin_scavenger: SPECIES.goblin_scavenger },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
  });
  wsTiny.stream(pos(0, 0), makeFrame({ day: 1 }));
  wsTiny.stream(pos(1200, 0), makeFrame({ day: 1 }));
  assert.equal(wsTiny.lastPressureError, 'capacity_exceeded');
  assert.equal(tinyStore.size, 0);

  // Async promise from commit is rejected as async_pressure_port (tracked per camp even if sibling hits capacity_exceeded).
  let asyncTarget = null;
  tinyStore.setFailNextCommit((_r, c) => { asyncTarget = c; return Promise.resolve({ ok: true, applied: true }); });
  wsTiny.stream(pos(0, 0), makeFrame({ day: 2 }));
  assert.ok(asyncTarget);
  assert.equal(wsTiny.pressureErrors.get(asyncTarget), 'async_pressure_port');
  assert.equal(tinyStore.size, 0);

  // Expected-day mismatch and throwing commit preserve the prior persisted record without overwriting or dropping it.
  const priorBeforeReject = store.read(expectedRegionKey, campId);
  assert.ok(priorBeforeReject);
  const origCommit = store.commit;
  let rejectedForCamp = false;
  store.commit = function rejectCommit(rkArg, cidArg, expArg, nextArg, extraArg) {
    if (cidArg === campId) {
      rejectedForCamp = true;
      return Object.freeze({ ok: false, reason: 'expected_day_mismatch' });
    }
    return origCommit.call(this, rkArg, cidArg, expArg, nextArg, extraArg);
  };
  try {
    ws.stream(pos(1200, 0), makeFrame({ day: 3 }));
  } finally {
    store.commit = origCommit;
  }
  assert.equal(rejectedForCamp, true);
  assert.equal(ws.pressureErrors.get(campId), 'expected_day_mismatch');
  assert.deepEqual(store.read(expectedRegionKey, campId), priorBeforeReject);

  let threwForCamp = false;
  store.commit = function throwCommit(rkArg, cidArg, expArg, nextArg, extraArg) {
    if (cidArg === campId) {
      threwForCamp = true;
      throw new Error('disk_io_error');
    }
    return origCommit.call(this, rkArg, cidArg, expArg, nextArg, extraArg);
  };
  try {
    ws.stream(pos(0, 0), makeFrame({ day: 4 }));
  } finally {
    store.commit = origCommit;
  }
  assert.equal(threwForCamp, true);
  assert.equal(ws.pressureErrors.get(campId), 'pressure_commit_failed');
  assert.deepEqual(store.read(expectedRegionKey, campId), priorBeforeReject);

  // Guest authority and paused frame never touch pressure store.
  const readsBefore = tinyStore.reads.length;
  const commitsBefore = tinyStore.commits.length;
  wsTiny.stream(pos(1200, 0), makeFrame({ day: 2, authority: 'guest' }));
  wsTiny.stream(pos(0, 0), makeFrame({ day: 2, paused: true }));
  assert.equal(tinyStore.reads.length, readsBefore);
  assert.equal(tinyStore.commits.length, commitsBefore);
  wsTiny.dispose();

  // Getter on pressure.read return fails closed without invoking getter.
  const getterStore = makePressureStore(WORLD_ID, 2);
  let readGetterRan = false;
  getterStore.setCustomRead(() => {
    const obj = { day: 1 };
    Object.defineProperty(obj, 'value', { enumerable: true, get() { readGetterRan = true; return {}; } });
    return obj;
  });
  const wsGet = new WildernessStream(makeMockGame({ seed: 't20q-dormant-seed', day: 1 }), {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    topology,
    pressure: getterStore,
    species: { goblin_scavenger: SPECIES.goblin_scavenger },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
  });
  wsGet.stream(pos(0, 0), makeFrame({ day: 1 }));
  wsGet.stream(pos(1200, 0), makeFrame({ day: 1 }));
  assert.equal(readGetterRan, false);
  assert.equal(getterStore.commits.length, 0);
  wsGet.dispose();

  // seed.dormant === false disables pressure port completely.
  const disabledStore = makePressureStore(WORLD_ID, 2);
  const wsDis = new WildernessStream(makeMockGame({ seed: 't20q-dormant-seed', day: 1 }), {
    worldId: WORLD_ID,
    topology,
    seed: { dormant: false },
    pressure: disabledStore,
    species: { goblin_scavenger: SPECIES.goblin_scavenger },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
  });
  wsDis.stream(pos(0, 0), makeFrame({ day: 1 }));
  wsDis.stream(pos(1200, 0), makeFrame({ day: 1 }));
  assert.equal(disabledStore.reads.length, 0);
  assert.equal(disabledStore.commits.length, 0);
  wsDis.dispose();
});

test('authoritative camp forage receipts deduct dormant camp demand and survive failed commits', t => {
  const topology = makeTopology();
  const store = makePressureStore(WORLD_ID, 2);
  const game = makeMockGame({ seed: 't20q-receipt-seed', day: 1 });
  let berryPos = pos(0, 0);
  let berry = makeBerrySite('flora/camp_rcpt', berryPos);
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    topology,
    pressure: store,
    species: { goblin_scavenger: SPECIES.goblin_scavenger },
    densityByRing: { R1: 4, R2: 4, R3: 4 },
    siteFoodSource: () => [{ subject: berry, position: berryPos }],
  });
  t.after(() => ws.dispose());

  ws.stream(pos(0, 0), makeFrame({ day: 1 }));
  const campId = [...ws.mounted][0];
  const actor = ws.camps.actors().find(a => a.campId === campId && a.alive);
  const summary = ws.camps.campSummary(campId);
  const rk = regionSubjectKey({ worldId: WORLD_ID, domainId: 0, floorId: 0, regionId: summary.regionId }, WORLD_ID).encoded;
  berryPos = { x: actor.pos.x + 1, y: 0, z: actor.pos.z };
  berry = makeBerrySite('flora/camp_rcpt', berryPos);

  ws.camps.applyCampHunger(campId, 0.9);
  const playerNear = [{ actorId: HERO_ID, pos: { x: actor.pos.x, y: 0, z: actor.pos.z + 20 }, alive: true }];
  ws.step(makeFrame({ tick: 1, day: 1, hour: 12 }), playerNear);
  const reqs = ws.drainForageRequests().filter(r => r.actorId === actor.actorId);
  assert.equal(reqs.length, 1);

  // Grant with amount: 2; record is held until unmount commits.
  const granted = ws.reportForageResult(reqs[0].commandId, { ok: true, amount: 2, day: 1 });
  assert.deepEqual(granted, { ok: true, applied: true, replay: false, outcome: 'granted' });

  // First unmount fails commit for campId -> receipt must NOT be dropped.
  const origCommit = store.commit;
  let failedOnce = false;
  store.commit = function failCampOnce(rkArg, cidArg, expArg, nextArg, extraArg) {
    if (cidArg === campId && !failedOnce) {
      failedOnce = true;
      return Object.freeze({ ok: false, reason: 'temporary_busy' });
    }
    return origCommit.call(this, rkArg, cidArg, expArg, nextArg, extraArg);
  };
  const expectedWithoutReceipt = summary.eaterCount * 4;
  try {
    ws.stream(pos(1200, 0), makeFrame({ day: 1 }));
  } finally {
    store.commit = origCommit;
  }
  assert.equal(failedOnce, true);
  assert.equal(ws.pressureErrors.get(campId), 'temporary_busy');
  assert.equal(store.read(rk, campId), null);

  // Remount on day 1 commits the preserved receipt, deducting 2 demand, and clears the error.
  ws.stream(pos(0, 0), makeFrame({ day: 1 }));
  const saved = store.read(rk, campId);
  assert.ok(saved);
  assert.equal(saved.value.demand, Math.max(0, expectedWithoutReceipt - 2));
  assert.ok(saved.value.dayReceiptIds.includes(reqs[0].commandId));
  assert.equal(ws.pressureErrors.has(campId), false);
});

test('reference exemplar: player arrives first, animal receives rejection and remembers, retry keeps commandId, unload cleans up', t => {
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  inv.ensureActor(HERO_ID, []);
  const plantSource = createPlantSource({
    sites: [{
      worldId: WORLD_ID,
      generatorVersion: 2,
      regionId: 'outer/0/0',
      placementId: 'last_berry',
      hostId: 'flora/last_berry',
      portId: 'crop',
      from: ['grove'],
      conditions: ['fruit_ripe'],
      itemId: 'sweet_forest_berry',
      durability: 1,
      portions: 1,
      regrowMs: 7200000,
    }],
    authorize: () => true,
  });
  const berry = makeBerrySite('flora/last_berry', pos(2, 0));
  const boarGroup = makeWildGroup('wild_boar', 'boar_race', [
    { actorId: 'boar_bold', at: pos(0, 0), values: { intelligence: 6, morale: 0.7, hunger: 0.95, boldness: 0.85, sociability: 0.2 } },
    { actorId: 'boar_timid', at: pos(0, 1), values: { intelligence: 6, morale: 0.4, hunger: 0.95, boldness: 0.15, sociability: 0.2 } },
  ], [{ id: 'den', kind: 'den', slots: 4, pos: pos(-4, 0) }]);

  let showHero = false;
  let popBatch = null;
  const game = makeMockGame({ seed: 't20q-race', inventoryService: inv });
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildSites: [boarGroup],
    wildReachable: () => true,
    siteFoodSource: () => [{ subject: berry, position: pos(2, 0) }],
    observeWild: () => (showHero ? [{ kind: 'sight', sourceId: HERO_ID, origin: pos(2, 0) }] : []),
    onPopulation: b => { popBatch = b; },
  });
  t.after(() => { ws.dispose(); plantSource.dispose(); inv.dispose(); });

  const players = [{ actorId: HERO_ID, pos: pos(6, 0), alive: true }];
  ws.step(makeFrame({ tick: 1, hour: 22 }), players);
  const reqs1 = ws.drainForageRequests();
  assert.deepEqual(reqs1.map(r => r.actorId), ['boar_bold', 'boar_timid']);

  // Retryable out_of_range preserves exact commandId on next step.
  assert.deepEqual(
    ws.reportForageResult(reqs1[0].commandId, { ok: false, reason: 'out_of_range' }),
    { ok: true, applied: true, replay: false, outcome: 'retry' },
  );
  assert.deepEqual(
    ws.reportForageResult(reqs1[1].commandId, { ok: false, reason: 'out_of_range' }),
    { ok: true, applied: true, replay: false, outcome: 'retry' },
  );
  ws.step(makeFrame({ tick: 2, hour: 22 }), players);
  const reqs2 = ws.drainForageRequests();
  assert.equal(reqs2[0].commandId, reqs1[0].commandId);
  assert.equal(reqs2[1].commandId, reqs1[1].commandId);

  // Player harvests the last berry first; boars receive rejection and remember.
  const read = plantSource.readSource('flora/last_berry', 'crop', 'gather', {
    actor: { id: HERO_ID },
    host: { id: 'flora/last_berry' },
    port: { id: 'crop', kind: 'resource' },
    simMs: 100,
  });
  assert.ok(read && read.mature);
  const committed = plantSource.commitSource({
    hostId: 'flora/last_berry',
    portId: 'crop',
    actorId: HERO_ID,
    verb: 'gather',
    eventId: read.eventId,
    expectedRemaining: read.remaining,
    remaining: 0,
    readyAtMs: 100 + read.cooldownMs,
  });
  assert.equal(committed, true);
  assert.equal(inv.addItems(HERO_ID, [{ itemId: 'sweet_forest_berry', quantity: 1 }]).ok, true);
  assert.equal(inv.getItemCount(HERO_ID, 'sweet_forest_berry'), 1);
  assert.equal(plantSource.inspect('flora/last_berry', 'crop').remaining, 0);

  for (const r of reqs2) {
    assert.deepEqual(
      ws.reportForageResult(r.commandId, { ok: false, reason: 'already_claimed', winnerId: HERO_ID }),
      { ok: true, applied: true, replay: false, outcome: 'rejected' },
    );
  }
  assert.equal(inv.hasActor('boar_bold'), false);
  assert.equal(inv.hasActor('boar_timid'), false);

  // Animals remember the rejection: zero new forage requests, and distinct reactions when hero is visible.
  showHero = true;
  ws.step(makeFrame({ tick: 3, hour: 22, simMs: 200 }), players);
  assert.deepEqual(ws.drainForageRequests(), []);
  const byId = new Map(popBatch.wild.decisions.map(d => [d.actorId, d]));
  assert.equal(byId.get('boar_bold').intent.verb, 'confront');
  assert.equal(byId.get('boar_timid').intent.verb, 'retreat');

  // Unload cleans up in-flight requests cleanly.
  ws.population.wild.unmount('boar_race');
  assert.equal(ws.population.hasWildActor('boar_bold'), false);
});

test('bounded same-domain listActors returns non-foraging animals with exact 4 keys and zero whole-group copy', t => {
  const deerGroup = makeWildGroup('deer', 'deer_meadow', [
    { actorId: 'deer_near', at: pos(2, 0) },
    { actorId: 'deer_dead', at: pos(1, 0), alive: false, hpRatio: 0 },
  ], [{ id: 'grass', kind: 'grass', slots: 4, pos: pos(2, 0) }]);
  const farDeerGroup = makeWildGroup('deer', 'deer_far_meadow', [
    { actorId: 'deer_far', at: pos(0, 0) },
  ], [{ id: 'grass_far', kind: 'grass', slots: 2, pos: pos(0, 0) }]);
  farDeerGroup.site.center = pos(120, 0);
  farDeerGroup.site.anchors[0].pos = pos(120, 0);
  farDeerGroup.roster.actors[0].pos = pos(120, 0);
  const hareGroup = makeWildGroup('hare', 'hare_patch', [
    { actorId: 'hare_tie_b', at: pos(0, 3) },
    { actorId: 'hare_tie_a', at: pos(0, 3) },
  ], [{ id: 'burrow', kind: 'burrow', slots: 4, pos: pos(0, 3) }]);

  const goblinSpawn = makeGoblinCamp('gob_brush', 'outer/0/0', pos(0, 0));
  const goblinRoster = makeManualGoblinRoster('gob_brush', [
    { id: 'patrol', pos: pos(1, 0) },
    { id: 'hidden', pos: pos(0.5, 0) },
    { id: 'dead', pos: pos(0.5, 0.5) },
    { id: 'other_dom', pos: pos(0.2, 0) },
    { id: 'other_floor', pos: pos(0.3, 0) },
  ]);

  let deerMoved = false;
  const game = makeMockGame({ seed: 't20q-brush' });
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    forageRequests: false,
    observeFood: false,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    species: SPECIES,
    wildSites: [deerGroup, farDeerGroup, hareGroup],
    wildReachable: () => true,
    wildFacts: () => {
      if (!deerMoved) return [];
      return [{ eventId: 'mv_deer_1', type: 'actor.moved', actorId: 'deer_near', payload: { pos: pos(4, 0, 1) } }];
    },
  });
  t.after(() => ws.dispose());

  ws.stream(pos(0, 0), makeFrame({ tick: 0 }));
  ws.camps.mount(goblinSpawn, goblinRoster);
  ws.mounted.add('gob_brush');
  ws.step(makeFrame({ tick: 1 }), [{ actorId: HERO_ID, pos: pos(0, 0), alive: true }]);

  ws.entities.get('gob_brush/hidden').mesh.visible = false;
  ws.entities.get('gob_brush/dead').unit.hp = 0;
  ws.entities.get('gob_brush/other_dom').unit.domainId = 1;
  ws.entities.get('gob_brush/other_floor').unit.floorId = 1;

  // Prove listActors never invokes serialize() or camps.actors().
  const origWsSer = ws.serialize;
  const origCampSer = ws.camps.serialize;
  const origCampActors = ws.camps.actors;
  const origPopSer = ws.population.serialize;
  const origWildSer = ws.population.wild.serialize;
  ws.serialize = () => assert.fail('ws.serialize must not be called');
  ws.camps.serialize = () => assert.fail('camps.serialize must not be called');
  ws.camps.actors = () => assert.fail('camps.actors must not be called');
  ws.population.serialize = () => assert.fail('population.serialize must not be called');
  ws.population.wild.serialize = () => assert.fail('wild.serialize must not be called');

  try {
    const listed = ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 });
    assert.equal(Object.isFrozen(listed), true);
    assert.deepEqual(
      listed.map(r => r.key),
      ['gob_brush/patrol', 'deer_near', 'hare_tie_a', 'hare_tie_b'],
    );
    for (const row of listed) {
      assert.equal(Object.isFrozen(row), true);
      assert.equal(Object.isFrozen(row.position), true);
      assert.deepEqual(Object.keys(row).sort(), ['domainId', 'floorId', 'key', 'position']);
      assert.deepEqual(Object.keys(row.position).sort(), ['x', 'y', 'z']);
      assert.equal(row.domainId, 0);
      assert.equal(row.floorId, 0);
    }

    // Strict truncation after sorting by distance and code point.
    const top2 = ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 2 });
    assert.deepEqual(top2.map(r => r.key), ['gob_brush/patrol', 'deer_near']);
    assert.deepEqual(ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 0 }), []);

    // Cross-domain and cross-floor isolation.
    assert.deepEqual(
      ws.listActors({ center: pos(0, 0), domainId: 1, floorId: 0, limit: 16 }).map(r => r.key),
      ['gob_brush/other_dom'],
    );
    assert.deepEqual(
      ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 1, limit: 16 }).map(r => r.key),
      ['gob_brush/other_floor'],
    );

    // Invalid queries, getters, and dangerous keys return empty without invoking getters.
    let getterHit = false;
    const badQuery = { center: pos(0, 0), domainId: 0, floorId: 0 };
    Object.defineProperty(badQuery, 'limit', { enumerable: true, get() { getterHit = true; return 4; } });
    assert.deepEqual(ws.listActors(badQuery), []);
    assert.equal(getterHit, false);
    assert.deepEqual(ws.listActors(null), []);
    assert.deepEqual(ws.listActors({}), []);
    assert.deepEqual(ws.listActors({ center: { x: NaN, z: 0 } }), []);
    assert.deepEqual(ws.listActors({ center: pos(), limit: -1 }), []);
    assert.deepEqual(ws.listActors({ center: pos(), limit: 1.5 }), []);
    const protoQuery = JSON.parse('{"center":{"x":0,"z":0},"__proto__":{"polluted":true}}');
    assert.deepEqual(ws.listActors(protoQuery), []);

    // Direct FamilyRuntime and WildPopulation listActors respect domainId/floorId.
    assert.deepEqual(
      ws.population.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 }).map(r => r.key),
      ['deer_near', 'hare_tie_a', 'hare_tie_b'],
    );
    assert.deepEqual(ws.population.listActors({ center: pos(0, 0), domainId: 1, floorId: 0, limit: 16 }), []);

    // Hard cap of 64 entries when limit exceeds upper bound.
    for (let i = 0; i < 80; i += 1) {
      const id = `extra_${String(i).padStart(2, '0')}`;
      ws.entities.set(id, {
        id,
        unit: { id, hp: 10, alive: true, position: pos(5 + i * 0.01, 0) },
        mesh: { visible: true },
      });
    }
    const capped = ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 9999 });
    assert.equal(capped.length, 64);
    for (let i = 0; i < 80; i += 1) ws.entities.delete(`extra_${String(i).padStart(2, '0')}`);

    // Deduplication if camp entity shares key with wild actor.
    ws.entities.set('deer_near', {
      id: 'deer_near',
      unit: { id: 'deer_near', hp: 10, alive: true, position: pos(2, 0) },
      mesh: { visible: true },
    });
    const deduped = ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 });
    assert.equal(deduped.filter(r => r.key === 'deer_near').length, 1);
    ws.entities.delete('deer_near');
  } finally {
    ws.serialize = origWsSer;
    ws.camps.serialize = origCampSer;
    ws.camps.actors = origCampActors;
    ws.population.serialize = origPopSer;
    ws.population.wild.serialize = origWildSer;
  }

  // Moving a non-foraging wild deer updates its reported position immediately.
  deerMoved = true;
  ws.step(makeFrame({ tick: 2 }), [{ actorId: HERO_ID, pos: pos(0, 0), alive: true }]);
  const movedDeer = ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 }).find(r => r.key === 'deer_near');
  assert.deepEqual(movedDeer.position, { x: 4, y: 1, z: 0 });

  // Underground / hide / unmount / dispose clear listActors.
  ws.step(makeFrame({ tick: 3 }), [{ actorId: HERO_ID, pos: pos(0, 0), alive: true }], true);
  assert.deepEqual(ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 }), []);
  ws.step(makeFrame({ tick: 4 }), [{ actorId: HERO_ID, pos: pos(0, 0), alive: true }], false);
  ws.population.wild.unmount('deer_meadow');
  assert.equal(ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 }).some(r => r.key === 'deer_near'), false);
  ws.dispose();
  assert.deepEqual(ws.listActors({ center: pos(0, 0), domainId: 0, floorId: 0, limit: 16 }), []);
  // Idempotent dispose.
  ws.dispose();
});

test('WildPopulation and FamilyRuntime standalone: pause/guest no-op and default serialization unchanged', () => {
  const runtime = new FamilyRuntime({
    worldId: WORLD_ID,
    domainId: 0,
    floorId: 0,
    wildSites: [makeWildGroup('deer', 'd_iso', [{ actorId: 'd1', at: pos(1, 0) }])],
    wildReachable: () => true,
  }, () => 0.5);
  const before = runtime.serialize();
  const pausedOut = runtime.step(makeFrame({ tick: 1, paused: true }), [{ actorId: HERO_ID, pos: pos(), alive: true }]);
  assert.deepEqual(pausedOut.wild, { decisions: [], appearances: [], events: [] });
  assert.deepEqual(runtime.serialize(), before);
  const guestOut = runtime.step(makeFrame({ tick: 2, authority: 'guest' }), [{ actorId: HERO_ID, pos: pos(), alive: true }]);
  assert.deepEqual(guestOut.wild, { decisions: [], appearances: [], events: [] });
  assert.deepEqual(runtime.serialize(), before);
  runtime.dispose();

  const wp = new WildPopulation({
    profiles: families.wild,
    roll: () => 0.5,
    reachable: () => true,
    domainId: 2,
    floorId: 1,
  });
  const grp = makeWildGroup('hare', 'h_iso', [{ actorId: 'h1', at: pos(0, 0) }]);
  wp.mount(grp.site, grp.roster);
  assert.deepEqual(wp.listActors({ center: pos(0, 0), domainId: 0, floorId: 0 }), []);
  assert.deepEqual(wp.listActors({ center: pos(0, 0), domainId: 2, floorId: 1 }), [
    { key: 'h1', position: { x: 0, y: 0, z: 0 }, domainId: 2, floorId: 1 },
  ]);
  wp.dispose();
});
