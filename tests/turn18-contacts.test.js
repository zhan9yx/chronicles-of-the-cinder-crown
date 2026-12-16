import test from 'node:test';
import assert from 'node:assert/strict';

import { WorldClock } from '../src/time/WorldClock.js';
import { subjectKey, subject, readFrame, worldFact } from '../src/domain/world/WorldContext.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { advanceHearth } from '../src/world/hearth/HearthCycle.js';
import { portVerbs } from '../src/world/interaction/AtomicSpec.js';
import {
  contactEffects,
  CONTACT_TYPES,
  CONTACT_PRIORITY,
  resolveContacts,
  sampleDrive,
} from '../src/domain/world/ContactRules.js';
import * as SurfaceRules from '../src/rules/expansions/SurfaceRules.js';
import * as GrimoireModule from '../src/rules/expansions/ExpandedGrimoireSpells.js';
import {
  BG3CombatEngine,
  resolveElementalSurfaceComboReaction,
  ELEMENTAL_SURFACE_COMBOS as DND_SURFACE_COMBOS,
  resolveAdvancedSurfaceCombo as dndResolveSurfaceCombo,
} from '../src/rules/DnD5eCombatAndSpells.js';
import {
  checkBarrelDetonation,
  spawnBattlefieldHazards,
} from '../src/rules/ProgressionLootAndMerchants.js';

const WORLD_ID = 'world_t18e_alpha';

function makeFrame(totalGameSeconds = 1000, overrides = {}) {
  const clock = new WorldClock({ totalGameSeconds });
  const frame = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick: 10,
    simMs: totalGameSeconds * 1000,
    round: 0,
    paused: false,
    ...overrides,
  });
  assert.notEqual(frame.ok, false);
  return frame;
}

function makeSubject(kind, id, tags = [], values = {}, worldId = WORLD_ID) {
  const s = subject({ worldId, kind, id, tags, values });
  assert.notEqual(s.ok, false);
  return s;
}

function makeFact({ eventId, type, sourceKey = null, targetKey, gameSec = 1000, actorId = null, payload = {} }) {
  const f = worldFact({ eventId, type, actorId, sourceKey, targetKey, gameSec, payload });
  assert.notEqual(f.ok, false);
  return f;
}

function dryEnv(extra = {}) {
  const env = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.65,
    hour: 14,
    weather: 'clear',
    shelter: 0,
    wind: { x: 0, z: 0 },
    heatSources: [],
    ...extra,
  });
  assert.notEqual(env.ok, false);
  return env;
}

function rainEnv(extra = {}) {
  return dryEnv({ weather: 'rain', shelter: 0, ...extra });
}

test('contactEffects compiles cleanly with StatusEffects and merges with meal-style definitions', () => {
  assert.equal(Object.isFrozen(contactEffects), true);
  assert.deepEqual(
    contactEffects.map((d) => d.id),
    ['surface.wet', 'surface.burning']
  );

  const mealStub = {
    id: 'actor.warmth',
    targets: ['actor'],
    unit: 'gameSec',
    policy: 'refresh',
    maxStacks: 1,
    modifiers: [{ field: 'coldExposure', op: 'mul', value: 0.5 }],
    tags: ['warmth'],
  };
  const statuses = compileStatuses([...contactEffects, mealStub]);
  const frame = makeFrame(500);
  const actor = makeSubject('actor', 'hero_1', [], { coldExposure: 1, moisture01: 0 });
  const rainKey = subjectKey({ worldId: WORLD_ID, kind: 'environment', id: 'contact.water' });

  const wetRes = statuses.reduce(
    [],
    [{ op: 'apply', targetKey: actor.key, targetKind: 'actor', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 60 }],
    frame
  );
  assert.equal(wetRes.ok, true);
  const queried = statuses.query(actor, wetRes.rows, frame);
  assert.equal(queried.tags.includes('wet'), true);
  assert.equal(queried.values.moisture01, 1);

  const burnOnActor = statuses.reduce(
    [],
    [{ op: 'apply', targetKey: actor.key, targetKind: 'actor', effectId: 'surface.burning', sourceKey: rainKey, durationSec: 30 }],
    frame
  );
  assert.deepEqual(burnOnActor, { ok: false, reason: 'invalid_target_kind' });
});

test('exemplar: heat ignites dry wood, wet wood resists, rain extinguishes via exact sourceKey, and cycles run once', () => {
  const statuses = compileStatuses(contactEffects);
  const frame = makeFrame(1000);
  const torchKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_1' });
  const dryWood = makeSubject('item', 'log_dry', ['wood'], { flammability: 1 });
  const wetWood = makeSubject('item', 'log_wet', ['wood', 'wet'], { flammability: 1 });
  const behindWet = makeSubject('item', 'log_behind_wet', ['wood'], { flammability: 1 });

  // 1. Dry wood ignites and applies cleanly into StatusEffects.
  const heatDry = resolveContacts({
    fact: makeFact({ eventId: 'evt_heat_1', type: 'contact.heat', sourceKey: torchKey, targetKey: dryWood.key }),
    frame,
    subjects: [dryWood],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 2, maxVisits: 8 },
  });
  assert.equal(heatDry.truncated, false);
  assert.equal(heatDry.edits.length, 1);
  assert.equal(heatDry.edits[0].effectId, 'surface.burning');
  assert.equal(heatDry.edits[0].sourceKey, torchKey);
  assert.equal(heatDry.edits[0].durationSec, 60);

  const reducedAfterHeat = statuses.reduce([], heatDry.edits, frame);
  assert.equal(reducedAfterHeat.ok, true);
  const burningQuery = statuses.query(dryWood, reducedAfterHeat.rows, frame);
  assert.equal(burningQuery.tags.includes('burning'), true);
  assert.equal(burningQuery.values.heatC, 45);

  // 2. Wet wood does not ignite and blocks fire propagation to wood behind it.
  const heatWet = resolveContacts({
    fact: makeFact({ eventId: 'evt_heat_2', type: 'contact.heat', sourceKey: torchKey, targetKey: wetWood.key }),
    frame,
    subjects: [wetWood, behindWet],
    neighbors: (k) => (k === wetWood.key ? [behindWet.key] : []),
    environment: () => dryEnv(),
    limits: { maxDepth: 4, maxVisits: 8 },
  });
  assert.equal(heatWet.edits.length, 0);
  assert.equal(heatWet.cues.some((c) => c.type === 'contact.blocked' && c.reason === 'wet'), true);

  // 3. Projected subject with flammability reduced to 0 by surface.wet also resists ignition.
  const rainKey = subjectKey({ worldId: WORLD_ID, kind: 'environment', id: 'contact.water' });
  const wetRows = statuses.reduce(
    [],
    [{ op: 'apply', targetKey: dryWood.key, targetKind: 'item', effectId: 'surface.wet', sourceKey: rainKey, durationSec: 90 }],
    frame
  ).rows;
  const projectedWet = statuses.query(dryWood, wetRows, frame);
  const projectedSubject = { key: dryWood.key, kind: dryWood.kind, tags: projectedWet.tags, values: projectedWet.values };
  const heatProjectedWet = resolveContacts({
    fact: makeFact({ eventId: 'evt_heat_3', type: 'contact.heat', sourceKey: torchKey, targetKey: dryWood.key }),
    frame,
    subjects: [projectedSubject],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(heatProjectedWet.edits.length, 0);

  // 4. Rain extinguishes burning wood when rows are provided (exact prior sourceKey removed, no durationSec on remove).
  const rainRes = resolveContacts({
    fact: makeFact({ eventId: 'evt_rain_1', type: 'contact.water', sourceKey: null, targetKey: dryWood.key, payload: { rain: true } }),
    frame,
    subjects: [dryWood],
    neighbors: () => [],
    environment: () => rainEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
    rows: reducedAfterHeat.rows,
  });
  assert.equal(rainRes.edits.length, 2);
  assert.equal(rainRes.edits[0].op, 'remove');
  assert.equal(rainRes.edits[0].sourceKey, torchKey);
  assert.equal(Object.prototype.hasOwnProperty.call(rainRes.edits[0], 'durationSec'), false);
  assert.equal(rainRes.edits[1].op, 'apply');
  assert.equal(rainRes.edits[1].effectId, 'surface.wet');
  assert.deepEqual(rainRes.cues[0].removedSources, [torchKey]);

  const reducedAfterRain = statuses.reduce(reducedAfterHeat.rows, rainRes.edits, frame);
  assert.equal(reducedAfterRain.ok, true);
  const afterRainQuery = statuses.query(dryWood, reducedAfterRain.rows, frame);
  assert.equal(afterRainQuery.tags.includes('burning'), false);
  assert.equal(afterRainQuery.tags.includes('wet'), true);

  // 5. Same exact removal works via projected `active` entries on the subject without top-level `rows`.
  const rainViaActive = resolveContacts({
    fact: makeFact({ eventId: 'evt_rain_active', type: 'contact.water', sourceKey: null, targetKey: dryWood.key }),
    frame,
    subjects: [{ key: dryWood.key, kind: dryWood.kind, tags: burningQuery.tags, values: burningQuery.values, active: burningQuery.active }],
    neighbors: () => [],
    environment: () => rainEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(rainViaActive.edits[0].op, 'remove');
  assert.equal(rainViaActive.edits[0].sourceKey, torchKey);

  // 6. Without rows/active, extinguishing emits an effective-source remove edit plus cue noting empty removedSources.
  const taggedBurning = makeSubject('item', 'log_tagged', ['wood', 'burning']);
  const rainNoRows = resolveContacts({
    fact: makeFact({ eventId: 'evt_rain_norows', type: 'contact.water', sourceKey: null, targetKey: taggedBurning.key }),
    frame,
    subjects: [taggedBurning],
    neighbors: () => [],
    environment: () => rainEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(rainNoRows.edits[0].op, 'remove');
  assert.deepEqual(rainNoRows.cues[0].removedSources, []);

  // 7. Sheltered burning wood is protected from rain; cyclic adjacency processes each node strictly once.
  const shelteredRain = resolveContacts({
    fact: makeFact({ eventId: 'evt_rain_sheltered', type: 'contact.water', sourceKey: null, targetKey: dryWood.key, payload: { rain: true } }),
    frame,
    subjects: [dryWood],
    neighbors: () => [],
    environment: () => rainEnv({ shelter: 1 }),
    limits: { maxDepth: 1, maxVisits: 4 },
    rows: reducedAfterHeat.rows,
  });
  assert.equal(shelteredRain.edits.length, 0);
  assert.equal(shelteredRain.cues[0].reason, 'sheltered');

  const a = makeSubject('cell', 'c_a', ['wood']);
  const b = makeSubject('cell', 'c_b', ['wood']);
  const c = makeSubject('cell', 'c_c', ['wood']);
  const graph = {
    [a.key]: [b.key, b.key, c.key, torchKey],
    [b.key]: [c.key, a.key],
    [c.key]: [a.key, b.key],
  };
  const visitCounts = new Map();
  const cycleRes = resolveContacts({
    fact: makeFact({ eventId: 'evt_cycle', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [c, a, b],
    neighbors: (k) => graph[k] || [],
    environment: (k) => {
      visitCounts.set(k, (visitCounts.get(k) || 0) + 1);
      return dryEnv();
    },
    limits: { maxDepth: 10, maxVisits: 20 },
  });
  assert.equal(cycleRes.truncated, false);
  assert.equal(cycleRes.edits.length, 3);
  assert.equal(visitCounts.get(a.key), 1);
  assert.equal(visitCounts.get(b.key), 1);
  assert.equal(visitCounts.get(c.key), 1);
  assert.equal(visitCounts.has(torchKey), false);

  // 8. Same-step self-excitation (sourceKey === targetKey) produces no edits or intents.
  const selfRes = resolveContacts({
    fact: makeFact({ eventId: 'evt_self', type: 'contact.heat', sourceKey: a.key, targetKey: a.key }),
    frame,
    subjects: [a],
    neighbors: () => [b.key],
    environment: () => dryEnv(),
    limits: { maxDepth: 2, maxVisits: 5 },
  });
  assert.deepEqual(selfRes, { edits: [], intents: [], cues: [], truncated: false });
});

test('water-over-fire priority and multi-source order independence', () => {
  const statuses = compileStatuses(contactEffects);
  const frame = makeFrame(2000);
  const torchA = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_a' });
  const torchB = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_b' });
  const wood = makeSubject('item', 'plank_1', ['wood']);

  // Heat in active rain does not ignite; sheltered wood in rain does ignite.
  const heatInRain = resolveContacts({
    fact: makeFact({ eventId: 'evt_hr', type: 'contact.heat', sourceKey: torchA, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => rainEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(heatInRain.edits.length, 0);
  assert.equal(heatInRain.cues[0].reason, 'rain');

  const heatUnderRoof = resolveContacts({
    fact: makeFact({ eventId: 'evt_hroof', type: 'contact.heat', sourceKey: torchA, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => rainEnv({ shelter: 1 }),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(heatUnderRoof.edits.length, 1);

  // Two heat sources combined in opposite orders yield identical rows.
  const resA = resolveContacts({
    fact: makeFact({ eventId: 'evt_ta', type: 'contact.heat', sourceKey: torchA, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  const resB = resolveContacts({
    fact: makeFact({ eventId: 'evt_tb', type: 'contact.heat', sourceKey: torchB, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  const rowsAB = statuses.reduce([], [...resA.edits, ...resB.edits], frame).rows;
  const rowsBA = statuses.reduce([], [...resB.edits, ...resA.edits], frame).rows;
  assert.deepEqual(rowsAB, rowsBA);
  assert.equal(rowsAB.length, 2);

  // Repeated identical edits at the same frame produce zero extra changes.
  const replay = statuses.reduce(rowsAB, resA.edits, frame);
  assert.equal(replay.ok, true);
  assert.equal(replay.changes.length, 0);

  // Single water contact next to a 45 C local heat source removes BOTH burning sources.
  const hotEnv = dryEnv({
    heatSources: [{ key: 'hearth_1', position: { x: 0, y: 0, z: 0 }, radiusM: 5, deltaC: 45 }],
  });
  assert.equal(hotEnv.heatC, 45);
  const douse = resolveContacts({
    fact: makeFact({ eventId: 'evt_douse', type: 'contact.water', sourceKey: null, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => hotEnv,
    limits: { maxDepth: 1, maxVisits: 4 },
    rows: rowsAB,
  });
  const afterDouse = statuses.reduce(rowsAB, douse.edits, frame);
  assert.equal(afterDouse.ok, true);
  assert.deepEqual(
    afterDouse.rows.map((r) => r.effectId),
    ['surface.wet']
  );

  // Heat on already-burning wood during rain extinguishes instead of refreshing.
  const heatBurningInRain = resolveContacts({
    fact: makeFact({ eventId: 'evt_hbr', type: 'contact.heat', sourceKey: torchA, targetKey: wood.key, gameSec: 2000 }),
    frame,
    subjects: [wood],
    neighbors: () => [],
    environment: () => rainEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
    rows: rowsAB,
  });
  const afterRainHeat = statuses.reduce(rowsAB, heatBurningInRain.edits, frame);
  assert.equal(afterRainHeat.rows.length, 0);

  // Sequential [heat, water] vs [water, heat] end in identical wet, non-burning rows.
  const runSequence = (order) => {
    let rows = [];
    for (const step of order) {
      const res = resolveContacts({
        fact: step,
        frame,
        subjects: [wood],
        neighbors: () => [],
        environment: () => dryEnv(),
        limits: { maxDepth: 1, maxVisits: 4 },
        rows,
      });
      const next = statuses.reduce(rows, res.edits, frame);
      assert.equal(next.ok, true);
      rows = next.rows;
    }
    return rows;
  };
  const fHeat = makeFact({ eventId: 'seq_h', type: 'contact.heat', sourceKey: torchA, targetKey: wood.key, gameSec: 2000 });
  const fWater = makeFact({ eventId: 'seq_w', type: 'contact.water', sourceKey: null, targetKey: wood.key, gameSec: 2000 });
  assert.deepEqual(runSequence([fHeat, fWater]), runSequence([fWater, fHeat]));

  // Diamond graph order independence under shuffled subjects and neighbor arrays.
  const n0 = makeSubject('cell', 'n0', ['wood']);
  const n1 = makeSubject('cell', 'n1', ['wood']);
  const n2 = makeSubject('cell', 'n2', ['wood']);
  const n3 = makeSubject('cell', 'n3', ['wood']);
  const r1 = resolveContacts({
    fact: makeFact({ eventId: 'dia', type: 'contact.heat', sourceKey: torchA, targetKey: n0.key, gameSec: 2000 }),
    frame,
    subjects: [n0, n1, n2, n3],
    neighbors: (k) => (k === n0.key ? [n1.key, n2.key] : k === n1.key || k === n2.key ? [n3.key] : []),
    environment: () => dryEnv(),
    limits: { maxDepth: 5, maxVisits: 2 },
  });
  const r2 = resolveContacts({
    fact: makeFact({ eventId: 'dia', type: 'contact.heat', sourceKey: torchA, targetKey: n0.key, gameSec: 2000 }),
    frame,
    subjects: [n3, n2, n1, n0],
    neighbors: (k) => (k === n0.key ? [n2.key, n1.key] : k === n1.key || k === n2.key ? [n3.key] : []),
    environment: () => dryEnv(),
    limits: { maxDepth: 5, maxVisits: 2 },
  });
  assert.deepEqual(r1, r2);
  assert.equal(r1.truncated, true);
  assert.deepEqual(
    r1.edits.map((e) => e.targetKey),
    [n0.key, n1.key]
  );
  assert.ok(CONTACT_PRIORITY['contact.water'] > CONTACT_PRIORITY['contact.heat']);
  assert.equal(CONTACT_TYPES.length, 4);
});

test('truncation limits, unloaded regions, and invisible targets', () => {
  const frame = makeFrame(1000);
  const torchKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_1' });
  const a = makeSubject('cell', 'a', ['wood']);
  const b = makeSubject('cell', 'b', ['wood']);
  const c = makeSubject('cell', 'c', ['wood']);
  const unloadedKey = subjectKey({ worldId: WORLD_ID, kind: 'cell', id: 'unloaded_z' });
  const hidden = makeSubject('cell', 'hidden_d', ['wood', 'invisible']);
  const zeroVis = makeSubject('cell', 'zero_vis', ['wood'], { visible: 0 });

  // maxVisits = 0 on loaded root reports truncated with zero outputs.
  const zeroCap = resolveContacts({
    fact: makeFact({ eventId: 'lim_0', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [a],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 3, maxVisits: 0 },
  });
  assert.equal(zeroCap.truncated, true);
  assert.equal(zeroCap.edits.length, 0);

  // maxDepth = 0 truncates when a loaded visible neighbor exists.
  const depthZero = resolveContacts({
    fact: makeFact({ eventId: 'lim_d0', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [a, b],
    neighbors: (k) => (k === a.key ? [b.key] : []),
    environment: () => dryEnv(),
    limits: { maxDepth: 0, maxVisits: 10 },
  });
  assert.equal(depthZero.truncated, true);
  assert.deepEqual(depthZero.edits.map((e) => e.targetKey), [a.key]);

  // Unloaded, invisible, and visible=0 neighbors are never queried and do not trigger truncation.
  const queriedEnv = [];
  const boundaryRes = resolveContacts({
    fact: makeFact({ eventId: 'lim_bound', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [a, hidden, zeroVis, c],
    neighbors: (k) => (k === a.key ? [unloadedKey, hidden.key, zeroVis.key] : [c.key]),
    environment: (k) => {
      queriedEnv.push(k);
      return dryEnv();
    },
    limits: { maxDepth: 0, maxVisits: 10 },
  });
  assert.equal(boundaryRes.truncated, false);
  assert.deepEqual(queriedEnv, [a.key]);
  assert.deepEqual(boundaryRes.edits.map((e) => e.targetKey), [a.key]);
  assert.equal(boundaryRes.cues.some((cue) => cue.targetKey === hidden.key || cue.targetKey === zeroVis.key), false);

  // Invisible root or unloaded root yields empty result without truncation.
  for (const key of [unloadedKey, hidden.key, zeroVis.key]) {
    const res = resolveContacts({
      fact: makeFact({ eventId: `root_${key}`, type: 'contact.heat', sourceKey: torchKey, targetKey: key }),
      frame,
      subjects: [a, hidden, zeroVis],
      neighbors: () => [a.key],
      environment: () => dryEnv(),
      limits: { maxDepth: 2, maxVisits: 5 },
    });
    assert.deepEqual(res, { edits: [], intents: [], cues: [], truncated: false });
  }

  // environment(key) returning null treats node as unloaded.
  const nullEnvRes = resolveContacts({
    fact: makeFact({ eventId: 'null_env', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [a, b],
    neighbors: () => [b.key],
    environment: () => null,
    limits: { maxDepth: 2, maxVisits: 5 },
  });
  assert.deepEqual(nullEnvRes, { edits: [], intents: [], cues: [], truncated: false });

  // Exact fit does not mark truncated.
  const exactFit = resolveContacts({
    fact: makeFact({ eventId: 'exact_fit', type: 'contact.heat', sourceKey: torchKey, targetKey: a.key }),
    frame,
    subjects: [a, b],
    neighbors: (k) => (k === a.key ? [b.key] : []),
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 2 },
  });
  assert.equal(exactFit.truncated, false);
  assert.equal(exactFit.edits.length, 2);
});

test('hearth lighting requires fuel and verified flue, emits AtomicSpec intent, and aligns with HearthCycle', () => {
  const frame = makeFrame(1000);
  const torchKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_1' });
  const portId = JSON.stringify(['inn_01', 'hearth']);
  const noFuelHearth = makeSubject('port', portId, ['hearth', 'flue_passed'], { fuel: 0 });
  const unventedHearth = makeSubject('port', portId, ['hearth'], { fuel: 2 });
  const readyHearth = makeSubject('port', portId, ['hearth', 'flue_passed'], { fuel: 2 });
  const litHearth = makeSubject('port', portId, ['hearth', 'flue_passed', 'lit'], { fuel: 2 });
  const spentWood = makeSubject('item', 'char_log', ['wood'], { fuel: 0 });

  const resNoFuel = resolveContacts({
    fact: makeFact({ eventId: 'h_nf', type: 'contact.heat', actorId: 'actor_1', sourceKey: torchKey, targetKey: noFuelHearth.key }),
    frame,
    subjects: [noFuelHearth],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resNoFuel.intents.length, 0);
  assert.equal(resNoFuel.edits.length, 0);
  assert.equal(resNoFuel.cues[0].reason, 'no_fuel');

  const resSpent = resolveContacts({
    fact: makeFact({ eventId: 'w_nf', type: 'contact.heat', sourceKey: torchKey, targetKey: spentWood.key }),
    frame,
    subjects: [spentWood],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resSpent.edits.length, 0);
  assert.equal(resSpent.cues[0].reason, 'no_fuel');

  const resUnvented = resolveContacts({
    fact: makeFact({ eventId: 'h_uv', type: 'contact.heat', actorId: 'actor_1', sourceKey: torchKey, targetKey: unventedHearth.key }),
    frame,
    subjects: [unventedHearth],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resUnvented.intents.length, 0);
  assert.equal(resUnvented.cues[0].reason, 'unverified_flue');

  // Verify warm soup (40 C) does not ignite dry wood or hearth.
  const resLowTemp = resolveContacts({
    fact: makeFact({ eventId: 'h_cold', type: 'contact.heat', actorId: 'actor_1', sourceKey: torchKey, targetKey: readyHearth.key, payload: { tempC: 40 } }),
    frame,
    subjects: [readyHearth],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resLowTemp.intents.length, 0);
  assert.equal(resLowTemp.cues[0].reason, 'insufficient_heat');

  // Ready hearth emits a light intent (no direct surface.burning edit) that matches AtomicSpec and HearthCycle.
  const adjacentWood = makeSubject('item', 'rug_1', ['cloth']);
  const resReady = resolveContacts({
    fact: makeFact({ eventId: 'h_ok', type: 'contact.heat', actorId: 'actor_1', sourceKey: torchKey, targetKey: readyHearth.key }),
    frame,
    subjects: [readyHearth, adjacentWood],
    neighbors: () => [adjacentWood.key],
    environment: () => dryEnv(),
    limits: { maxDepth: 2, maxVisits: 4 },
  });
  assert.equal(resReady.edits.length, 0);
  assert.equal(resReady.intents.length, 1);
  const intent = resReady.intents[0];
  assert.equal(portVerbs[intent.portKind].includes(intent.verb), true);
  assert.equal(intent.verb, 'light');
  assert.equal(intent.hostId, 'inn_01');
  assert.equal(intent.portId, 'hearth');

  const hearthEvent = {
    revision: 1,
    change: {
      eventId: `facility/${JSON.stringify(['actor_1', 1, intent.id])}`,
      type: 'facility.changed',
      actorId: 'actor_1',
      payload: { hostId: intent.hostId, portId: intent.portId, kind: intent.portKind, verb: intent.verb, active: true },
    },
    fuel: {
      eventId: `port/fuel/${JSON.stringify(['actor_1', intent.id])}`,
      type: 'facility.fuel_consumed',
      actorId: 'actor_1',
      payload: { hostId: intent.hostId, portId: intent.portId, items: [{ itemId: 'firewood', quantity: 1 }] },
    },
  };
  const blockedCycle = advanceHearth(null, hearthEvent, {
    simMs: frame.simMs,
    burnMs: 60000,
    flue: { id: 'flue_inn_01', status: 'failed', fireAt: [0, 0, 0], smokeAt: [0, 3, 0] },
  });
  assert.deepEqual(blockedCycle, { ok: false, reason: 'unverified_flue' });
  const litCycle = advanceHearth(null, hearthEvent, {
    simMs: frame.simMs,
    burnMs: 60000,
    flue: { id: 'flue_inn_01', status: 'passed', fireAt: [0, 0, 0], smokeAt: [0, 3, 0] },
  });
  assert.equal(litCycle.ok, true);
  assert.equal(litCycle.projection.phase, 'flame');

  // Water extinguishes a lit hearth via an extinguish intent (no bogus surface.burning remove edit).
  const resExt = resolveContacts({
    fact: makeFact({ eventId: 'h_ext', type: 'contact.water', sourceKey: null, targetKey: litHearth.key }),
    frame,
    subjects: [litHearth],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  });
  assert.equal(resExt.intents.length, 1);
  assert.equal(resExt.intents[0].verb, 'extinguish');
  assert.equal(portVerbs[resExt.intents[0].portKind].includes('extinguish'), true);
  assert.deepEqual(resExt.edits.map((e) => e.effectId), ['surface.wet']);
});

test('sampleDrive returns bounded signed rad/s and contact.wind emits read-only drive cues', () => {
  assert.equal(Object.is(sampleDrive({ wind: { x: 0, z: 0 }, axis: [0, 0, 1] }), 0), true);
  assert.equal(sampleDrive({ wind: { x: 0, z: 4 }, axis: [0, 0, 1] }), 2);
  assert.equal(sampleDrive({ wind: { x: 0, z: 8 }, axis: [0, 0, 1] }), 3);
  assert.equal(sampleDrive({ wind: { x: 0, z: -8 }, axis: [0, 0, 1] }), -3);
  assert.equal(sampleDrive({ wind: { x: 0, z: 8 }, axis: [0, 0, -1] }), -3);
  assert.equal(Object.is(sampleDrive({ wind: { x: 8, z: 0 }, axis: [0, 0, 1] }), 0), true);
  assert.equal(sampleDrive({ wind: [4, 0, 0], axis: { x: 2, y: 0, z: 0 } }), 2);
  assert.equal(sampleDrive({ wind: { x: 4, z: 0 }, axis: { x: 1, z: 0 } }), 2);

  // Huge finite wind stays finite and saturates cleanly.
  const huge = sampleDrive({ wind: { x: 1.5e308, z: 1.5e308 }, axis: [1, 0, 1] });
  assert.equal(Number.isFinite(huge), true);
  assert.equal(huge, 6);
  assert.equal(sampleDrive({ wind: { x: -1.5e308, z: -1.5e308 }, axis: [1, 0, 1] }), -6);

  // Rejects invalid inputs cleanly without invoking getters.
  assert.deepEqual(sampleDrive(null), { ok: false, reason: 'invalid_input' });
  assert.deepEqual(sampleDrive({ wind: { x: 1, z: 0 }, axis: [0, 0, 0] }), { ok: false, reason: 'zero_axis' });
  assert.deepEqual(sampleDrive({ wind: { x: Number.NaN, z: 0 }, axis: [1, 0, 0] }), { ok: false, reason: 'invalid_wind' });
  assert.deepEqual(sampleDrive({ wind: { x: 1, y: undefined, z: 0 }, axis: [1, 0, 0] }), { ok: false, reason: 'invalid_wind' });
  assert.deepEqual(sampleDrive({ wind: { x: 1, z: 0 }, axis: [1, 0, 0], extra: 1 }), { ok: false, reason: 'unknown_field' });
  let getterCalled = false;
  const getterInput = { wind: { x: 1, z: 0 } };
  Object.defineProperty(getterInput, 'axis', {
    enumerable: true,
    get() {
      getterCalled = true;
      return [1, 0, 0];
    },
  });
  assert.deepEqual(sampleDrive(getterInput), { ok: false, reason: 'accessor_property' });
  assert.equal(getterCalled, false);

  // contact.wind projects angular velocity as a cue only (no edits or intents).
  const frame = makeFrame(1000);
  const mill = makeSubject('port', JSON.stringify(['mill_01', 'rotor']), ['windmill'], { axisX: 0, axisY: 0, axisZ: 1 });
  const windy = resolveContacts({
    fact: makeFact({ eventId: 'w_1', type: 'contact.wind', sourceKey: null, targetKey: mill.key }),
    frame,
    subjects: [mill],
    neighbors: () => [],
    environment: () => dryEnv({ wind: { x: 0, z: 8 }, shelter: 0 }),
    limits: { maxDepth: 0, maxVisits: 1 },
  });
  assert.equal(windy.edits.length, 0);
  assert.equal(windy.intents.length, 0);
  assert.equal(windy.cues.length, 1);
  assert.equal(windy.cues[0].type, 'drive.sample');
  assert.equal(windy.cues[0].angularVelocityRadPerSec, 3);

  const sheltered = resolveContacts({
    fact: makeFact({ eventId: 'w_2', type: 'contact.wind', sourceKey: null, targetKey: mill.key }),
    frame,
    subjects: [mill],
    neighbors: () => [],
    environment: () => dryEnv({ wind: { x: 0, z: 8 }, shelter: 1 }),
    limits: { maxDepth: 0, maxVisits: 1 },
  });
  assert.equal(sheltered.cues[0].angularVelocityRadPerSec, 0);
});

test('cold and heat contacts emit non-combat world surface proposals', () => {
  const frame = makeFrame(1000);
  const torchKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'torch_1' });
  const puddle = makeSubject('cell', 'puddle_1', ['surface:water']);
  const ice = makeSubject('cell', 'ice_1', ['surface:ice']);
  const oil = makeSubject('cell', 'oil_1', ['oil']);

  const freeze = resolveContacts({
    fact: makeFact({ eventId: 'c_1', type: 'contact.cold', sourceKey: null, targetKey: puddle.key }),
    frame,
    subjects: [puddle],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 0, maxVisits: 2 },
  });
  assert.equal(freeze.cues[0].type, 'surface.proposal');
  assert.equal(freeze.cues[0].nextSurface, 'slippery_ice');
  assert.equal(freeze.cues[0].remove, false);

  const melt = resolveContacts({
    fact: makeFact({ eventId: 'm_1', type: 'contact.heat', sourceKey: torchKey, targetKey: ice.key }),
    frame,
    subjects: [ice],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 0, maxVisits: 2 },
  });
  assert.equal(melt.cues[0].type, 'surface.proposal');
  assert.equal(melt.cues[0].nextSurface, 'steam_cloud');

  const oilBurn = resolveContacts({
    fact: makeFact({ eventId: 'o_1', type: 'contact.heat', sourceKey: torchKey, targetKey: oil.key }),
    frame,
    subjects: [oil],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 0, maxVisits: 2 },
  });
  assert.equal(oilBurn.edits[0].effectId, 'surface.burning');
  assert.equal(oilBurn.cues.some((c) => c.type === 'surface.proposal' && c.nextSurface === 'oil_inferno'), true);
});

test('SurfaceRules preserves all 21 combos, exact Grimoire exports, and separates contexts', () => {
  assert.equal(Object.keys(SurfaceRules.ELEMENTAL_SURFACE_COMBOS).length, 21);
  assert.equal(Object.isFrozen(SurfaceRules.ELEMENTAL_SURFACE_COMBOS), true);
  assert.equal(GrimoireModule.ELEMENTAL_SURFACE_COMBOS, SurfaceRules.ELEMENTAL_SURFACE_COMBOS);
  assert.equal(GrimoireModule.resolveAdvancedSurfaceCombo, SurfaceRules.resolveAdvancedSurfaceCombo);
  assert.equal(DND_SURFACE_COMBOS, SurfaceRules.ELEMENTAL_SURFACE_COMBOS);
  assert.equal(dndResolveSurfaceCombo('oil', 'Fire'), SurfaceRules.ELEMENTAL_SURFACE_COMBOS['oil+Fire']);
  assert.equal(dndResolveSurfaceCombo('necrotic_miasma', 'sacred_bell'), SurfaceRules.ELEMENTAL_SURFACE_COMBOS['necrotic_miasma+Thunder']);
  assert.equal(dndResolveSurfaceCombo('oil', 'heat'), null);

  assert.deepEqual(Object.keys(GrimoireModule).sort(), [
    'ALL_EXPANDED_GRIMOIRE_SPELLS',
    'ALL_EXPANDED_SPELL_LIST',
    'ELEMENTAL_SURFACE_COMBOS',
    'EXPANDED_PHB_SPELLS',
    'EXPANDED_SPELL_LIST',
    'EXPANDED_SPELL_SCROLLS',
    'FRIENDLY_PROTECTED_CRITTER_IDS_10',
    'GRIMOIRE_ICON_KEYS',
    'SURFACE_DEFINITIONS',
    'V17_ENVIRONMENTAL_AND_FACTION_SPELLS_18',
    'V18_ISEKAI_AND_DUNGEON_ECOLOGY_SPELLS_18',
    'V19_EIGHT_VFX_POINT_LIGHT_PROFILES',
    'V19_EIGHT_VOXEL_VFX_SCHOOL_IDS',
    'V19_HIGH_CIRCLE_APEX_SPELLS_7_TO_9',
    'applyAdvancedSurfaceReactionAtPoint',
    'classifySpellOrActionV19VfxSchool',
    'default',
    'getExpandedSpellsForClass',
    'injectExpandedSpellsIntoCatalog',
    'resolveAdvancedSurfaceCombo',
    'resolveSpellV19VoxelVfxAndCameraProfile',
    'shouldProtectFriendlyEntityFromHarm',
  ]);

  // Distinct context outcomes: oil+Fire in combat vs hazard vs world.
  assert.deepEqual(SurfaceRules.SURFACE_REACTION_CONTEXTS, ['combat', 'hazard', 'weather', 'world']);
  const combatOil = SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'combat' });
  assert.equal(combatOil.next, 'oil_inferno');
  assert.equal(combatOil.remove, false);
  assert.equal(combatOil.combo, SurfaceRules.ELEMENTAL_SURFACE_COMBOS['oil+Fire']);

  const hazardOil = SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'hazard' });
  assert.deepEqual(hazardOil, { next: 'fire', remove: false, combo: null });

  const worldOil = SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'contact.heat', context: 'world' });
  assert.deepEqual(worldOil, { next: 'oil_inferno', remove: false, combo: null });

  // Frost urn extinguishes exact fire in hazard context only.
  assert.deepEqual(SurfaceRules.lookupSurface({ surface: 'fire', trigger: 'frost_urn', context: 'hazard' }), {
    next: null,
    remove: true,
    combo: null,
  });
  assert.deepEqual(SurfaceRules.lookupSurface({ surface: 'fire', trigger: 'Cold', context: 'hazard' }), {
    next: null,
    remove: true,
    combo: null,
  });
  assert.equal(SurfaceRules.lookupSurface({ surface: 'fire', trigger: 'Cold', context: 'combat' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: 'raging_fire', trigger: 'frost_urn', context: 'hazard' }), null);

  // Water/rain extinguishes burning surfaces across combat, weather, and world.
  for (const context of ['combat', 'weather', 'world']) {
    for (const surface of ['fire', 'raging_fire', 'oil_inferno']) {
      assert.deepEqual(SurfaceRules.lookupSurface({ surface, trigger: 'contact.water', context }), {
        next: null,
        remove: true,
        combo: null,
      });
    }
  }

  // Priority ordering: extinguish rules always rank above ignition rules.
  const firstExtinguish = SurfaceRules.SURFACE_REACTION_RULES.find((r) => r.remove);
  const firstIgnite = SurfaceRules.SURFACE_REACTION_RULES.find((r) => r.next === 'oil_inferno');
  assert.ok(firstExtinguish.priority > firstIgnite.priority);

  // Unknown context, dangerous keys, and getters return null safely.
  assert.equal(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'unknown' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: '__proto__', trigger: 'Fire' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', extra: true }), null);
  const evil = {};
  Object.defineProperty(evil, 'surface', { enumerable: true, get() { throw new Error('boom'); } });
  assert.equal(SurfaceRules.lookupSurface(evil), null);
});

test('combat oil ignition and frost urn barrel detonation preserve exact legacy results', () => {
  // 1. Combat engine oil + Fire -> oil_inferno.
  const engine = new BG3CombatEngine({ seed: 42 });
  engine.addSurface({ id: 's_oil', type: 'oil', x: 0, y: 0, z: 0, radius: 3, turnsRemaining: 4 });
  const combos = resolveElementalSurfaceComboReaction(engine, { x: 0, y: 0, z: 0 }, 'Fire', null, 2.5);
  assert.equal(combos.length, 1);
  assert.equal(engine.surfaces[0].type, 'oil_inferno');
  assert.equal(engine.surfaces[0].turnsRemaining, 3);

  // 2. applyAdvancedSurfaceReactionAtPoint transforms grease once and removes fire on water.
  const engine2 = new BG3CombatEngine({ seed: 42 });
  engine2.addSurface({ id: 's_grease', type: 'grease', x: 0, y: 0, z: 0, radius: 2, turnsRemaining: 5 });
  engine2.addSurface({ id: 's_fire', type: 'fire', x: 0, y: 0, z: 0, radius: 2, turnsRemaining: 4 });
  const fireHit = GrimoireModule.applyAdvancedSurfaceReactionAtPoint(engine2, { x: 0, y: 0, z: 0 }, 'Fire', null, 2);
  assert.equal(fireHit.length, 1);
  assert.equal(engine2.surfaces[0].type, 'oil_inferno');
  assert.equal(engine2.surfaces[1].turnsRemaining, 4);

  const waterHit = GrimoireModule.applyAdvancedSurfaceReactionAtPoint(engine2, { x: 0, y: 0, z: 0 }, 'Water', null, 2);
  assert.equal(waterHit.length, 2);
  assert.equal(engine2.surfaces.length, 0);

  // 3. Firewine barrel ignites overlapping oil/grease to 'fire' (turnsRemaining = 3), not 'oil_inferno', once.
  const hazardEngine = new BG3CombatEngine({ seed: 7 });
  const nearOil = hazardEngine.addSurface({ id: 'oil_near', type: 'oil', x: 4.5, y: 0, z: 0, radius: 1.5, turnsRemaining: 5 });
  const nearGrease = hazardEngine.addSurface({ id: 'grease_near', type: 'grease', x: 0, y: 0, z: 1.0, radius: 1.0, turnsRemaining: 6 });
  const farOil = hazardEngine.addSurface({ id: 'oil_far', type: 'oil', x: 10, y: 0, z: 0, radius: 1.0, turnsRemaining: 5 });
  const existingFire = hazardEngine.addSurface({ id: 'fire_old', type: 'fire', x: 0, y: 0, z: 0, radius: 1.0, turnsRemaining: 7 });
  const hazards = [
    { id: 'b_fw', type: 'firewine_barrel', name: 'Firewine', hp: 10, maxHp: 10, detonated: false, isOverhead: false, groundY: 0, position: { x: 0, y: 0, z: 0 } },
  ];
  const detFire = checkBarrelDetonation(hazards, { x: 0, y: 0, z: 0 }, 1.5, 'Fire', [], { seed: 7, combatEngine: hazardEngine });
  assert.equal(detFire.triggered, true);
  assert.equal(nearOil.type, 'fire');
  assert.equal(nearOil.turnsRemaining, 3);
  assert.equal(nearGrease.type, 'fire');
  assert.equal(nearGrease.turnsRemaining, 3);
  assert.equal(farOil.type, 'oil');
  assert.equal(existingFire.turnsRemaining, 7);
  assert.equal(hazardEngine.surfaces.length, 5);

  // 4. Frost urn removes exact 'fire' within blastRadius (3.5), leaves edge fire (3.6) and raging_fire/water intact.
  const frostEngine = new BG3CombatEngine({ seed: 9 });
  frostEngine.addSurface({ id: 'f_in', type: 'fire', x: 3.5, y: 0, z: 0, radius: 0.5, turnsRemaining: 3 });
  frostEngine.addSurface({ id: 'f_edge', type: 'fire', x: 3.6, y: 0, z: 0, radius: 4.0, turnsRemaining: 3 });
  frostEngine.addSurface({ id: 'f_raging', type: 'raging_fire', x: 0, y: 0, z: 0, radius: 2.0, turnsRemaining: 3 });
  frostEngine.addSurface({ id: 'w_in', type: 'water', x: 0, y: 0, z: 0, radius: 2.0, turnsRemaining: 3 });
  const preset = spawnBattlefieldHazards('silverwatch_courtyard');
  const urn = preset.find((h) => h.type === 'frost_urn');
  assert.ok(urn);
  urn.position = { x: 0, y: 0, z: 0 };
  const detFrost = checkBarrelDetonation([urn], { x: 0, y: 0, z: 0 }, 1.0, 'Piercing', [], { seed: 9, combatEngine: frostEngine });
  assert.equal(detFrost.triggered, true);
  assert.deepEqual(
    frostEngine.surfaces.map((s) => s.id),
    ['f_edge', 'f_raging', 'w_in', 'surf_hz_keep_frost_east_d0']
  );
  assert.equal(frostEngine.surfaces[3].type, 'ice');
});

test('resolveContacts rejects malformed, cross-world, duplicate, and accessor inputs', () => {
  const frame = makeFrame(1000);
  const a = makeSubject('cell', 'a', ['wood']);
  const otherWorldKey = subjectKey({ worldId: 'world_other', kind: 'cell', id: 'a' });
  const baseFact = makeFact({ eventId: 'v_1', type: 'contact.heat', sourceKey: null, targetKey: a.key });
  const base = {
    fact: baseFact,
    frame,
    subjects: [a],
    neighbors: () => [],
    environment: () => dryEnv(),
    limits: { maxDepth: 1, maxVisits: 4 },
  };

  assert.deepEqual(resolveContacts(null), { ok: false, reason: 'invalid_input' });
  assert.deepEqual(resolveContacts({ ...base, extra: 1 }), { ok: false, reason: 'unknown_field' });
  const missing = { ...base };
  delete missing.limits;
  assert.deepEqual(resolveContacts(missing), { ok: false, reason: 'missing_field' });

  const dangerous = { ...base };
  Object.defineProperty(dangerous, '__proto__', { value: {}, enumerable: true });
  assert.deepEqual(resolveContacts(dangerous), { ok: false, reason: 'dangerous_property' });

  const withGetter = { ...base };
  Object.defineProperty(withGetter, 'limits', { enumerable: true, get() { throw new Error('nope'); } });
  assert.deepEqual(resolveContacts(withGetter), { ok: false, reason: 'accessor_property' });

  const nonContact = makeFact({ eventId: 'v_2', type: 'meal.consumed', sourceKey: null, targetKey: a.key });
  assert.deepEqual(resolveContacts({ ...base, fact: nonContact }), { ok: false, reason: 'unknown_contact_type' });

  const noTarget = makeFact({ eventId: 'v_3', type: 'contact.heat', sourceKey: null, targetKey: null });
  assert.deepEqual(resolveContacts({ ...base, fact: noTarget }), { ok: false, reason: 'missing_target_key' });

  const crossFact = makeFact({ eventId: 'v_4', type: 'contact.heat', sourceKey: null, targetKey: otherWorldKey });
  assert.deepEqual(resolveContacts({ ...base, fact: crossFact }), { ok: false, reason: 'cross_world_identity' });

  assert.deepEqual(resolveContacts({ ...base, subjects: [a, a] }), { ok: false, reason: 'duplicate_subject' });
  assert.deepEqual(resolveContacts({ ...base, limits: { maxDepth: -1, maxVisits: 1 } }), { ok: false, reason: 'invalid_limits' });
  assert.deepEqual(resolveContacts({ ...base, limits: { maxDepth: 1.5, maxVisits: 1 } }), { ok: false, reason: 'invalid_limits' });
  assert.deepEqual(resolveContacts({ ...base, neighbors: [] }), { ok: false, reason: 'invalid_neighbors' });
  assert.deepEqual(resolveContacts({ ...base, environment: () => ({ ok: false, reason: 'bad' }) }), {
    ok: false,
    reason: 'invalid_environment',
  });
  assert.deepEqual(
    resolveContacts({
      ...base,
      environment: () => { throw new Error('env boom'); },
    }),
    { ok: false, reason: 'environment_error' }
  );
  assert.deepEqual(
    resolveContacts({
      ...base,
      neighbors: () => { throw new Error('nb boom'); },
    }),
    { ok: false, reason: 'neighbors_error' }
  );

  const dupRow = { targetKey: a.key, effectId: 'surface.burning', sourceKey: a.key, stacks: 1, expiresAt: 1050 };
  assert.deepEqual(resolveContacts({ ...base, rows: [dupRow, dupRow] }), { ok: false, reason: 'duplicate_row' });

  const badDuration = makeFact({ eventId: 'v_5', type: 'contact.heat', sourceKey: null, targetKey: a.key, payload: { durationSec: 0 } });
  assert.deepEqual(resolveContacts({ ...base, fact: badDuration }), { ok: false, reason: 'invalid_duration' });

  const hugeFrame = { ...frame, gameSec: 1e18 };
  assert.deepEqual(resolveContacts({ ...base, frame: hugeFrame }), { ok: false, reason: 'invalid_duration' });
});
