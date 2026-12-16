import test from 'node:test';
import assert from 'node:assert/strict';

import { forageRequests } from '../src/ai/ecology/ForageRequests.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { CampSimulation } from '../src/ai/ecology/CampSimulation.js';
import { WildPopulation } from '../src/ai/ecology/families/WildPopulation.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { families } from '../src/ai/ecology/FamilyCatalog.js';
import { SPECIES } from '../src/ai/ecology/SpeciesEcology.js';
import { appearance, rollCamp } from '../src/ai/ecology/VariantSpawner.js';
import { readFrame, subjectKey } from '../src/domain/world/WorldContext.js';
import { siteSubject } from '../src/world/placement/SiteSubjects.js';
import { createPlantSource } from '../src/world/botany/PlantSource.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { ALL_ITEMS_CATALOG } from '../src/rules/UnifiedRulesAndNarrativeBridge.js';
import { SpatialDomainId } from '../src/physics/SurfaceTypes.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { SECONDS_PER_HOUR } from '../src/time/CalendarRules.js';
import { createActorId, createWorldId } from '../src/core/IdentityIds.js';

const WORLD_ID = createWorldId({ deterministicSeed: 'turn19k-forage-world' });
const OTHER_WORLD_ID = createWorldId({ deterministicSeed: 'turn19k-other-world' });
const HERO_ID = createActorId({ deterministicSeed: 'turn19k-hero' });
const pos = (x = 0, z = 0, y = 0) => ({ x, y, z });

function keyedRoll(seed) {
  return key => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeBerrySite(siteId, {
  worldId = WORLD_ID,
  domainId = SpatialDomainId.OVERWORLD,
  floorId = 0,
  regionId = 'outer/0/0',
  center = pos(2, 0),
  bound = true,
  stage = 'ready',
  remaining = 1,
} = {}) {
  return siteSubject(
    {
      siteId,
      regionId,
      domainId,
      floorId,
      generatorVersion: 2,
      use: 'forage',
      species: 'bramble',
      hostId: siteId,
      portId: 'crop',
      itemId: 'sweet_forest_berry',
      cardId: 'sweet_forest_berry',
      edible: true,
      center,
      capabilities: ['gather', 'forage'],
    },
    { worldId, domainId, floorId, bound, stage, state: { remaining, durability: 1, generation: 0 } }
  );
}

function makeFrame(gameSec, tick = 1, overrides = {}) {
  const clock = new WorldClock({ totalGameSeconds: gameSec });
  const base = readFrame({
    worldId: WORLD_ID,
    authority: 'solo',
    clock,
    tick,
    simMs: tick * 50,
    round: 0,
    paused: false,
  });
  return { ...base, ...overrides };
}

function makeStepFrame(gameSec, tick, overrides = {}) {
  const clock = new WorldClock({ totalGameSeconds: gameSec });
  return {
    tick,
    dtMs: 50,
    simMs: tick * 50,
    gameSec,
    gameSeconds: gameSec,
    worldId: WORLD_ID,
    authority: 'solo',
    revision: tick,
    paused: false,
    date: clock.getCalendarDate(),
    weather: 'clear',
    ...overrides,
  };
}

function makeMockGame(inventoryService) {
  return {
    seed: 'turn19k-seed',
    activeWorldId: WORLD_ID,
    worldEntities: [],
    combat: { inCombat: false },
    inventoryService,
    party: [{ id: HERO_ID, position: pos(10, 0), hp: 20 }],
    _spawnUnitEntity(unit) {
      const ent = {
        id: unit.id,
        unit,
        mesh: {
          children: [],
          rotation: { y: 0 },
          position: { copy(p) { Object.assign(this, p); } },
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
}

function makeBoarRoster(specs) {
  const boarSpec = families.wild.wild_boar;
  const site = {
    id: 'boar_grove',
    habitatId: boarSpec.family.habitats[0],
    biomeId: boarSpec.biomes[0],
    center: pos(),
    radiusM: 20,
    capacity: 6,
    anchors: [
      { id: 'den', kind: 'den', slots: 6, pos: pos(-6, 0) },
      { id: 'grove', kind: 'grove', slots: 6, pos: pos(4, 0) },
      { id: 'route', kind: 'route', slots: 6, pos: pos(0, 5) },
    ],
  };
  const actors = specs.map(({ actorId, at = pos(), values }) => ({
    actorId,
    pos: at,
    alive: true,
    hpRatio: 1,
    parts: [...boarSpec.parts],
    brokenParts: [],
    availableActions: [...boarSpec.availableActions],
    equippedIds: [],
    values,
  }));
  const roster = {
    actors,
    appearances: actors.map(a => appearance(a.actorId, boarSpec.speciesId, site.biomeId, 0, 'beef0001', [])),
  };
  return { site, roster };
}

function assertRejected(result, reason) {
  assert.equal(Object.isFrozen(result), true);
  assert.deepEqual(result, { ok: false, reason });
}

test('forageRequests: deterministic ordering, tie-breaking, exact frozen shape, and commandId retry stability', () => {
  const siteA = makeBerrySite('flora/berry_a');
  const siteB = makeBerrySite('flora/berry_b');
  const frame = makeFrame(1000, 7);

  const candidates = [
    { actorId: 'wolf_z', siteKey: siteA.key, observedAt: 990, arrivalAt: 1005, decisionId: 'd-z' },
    { actorId: 'wolf_a', siteKey: siteB.key, observedAt: 995, arrivalAt: 1005, decisionId: 'd-a-b' },
    { actorId: 'wolf_b', siteKey: siteA.key, observedAt: 980, arrivalAt: 1002, decisionId: 'd-b' },
    { actorId: 'wolf_c', siteKey: siteA.key, observedAt: 992, arrivalAt: 1005, decisionId: 'd-c' },
  ];

  const first = forageRequests({ frame, candidates, limit: 16 });
  const reversed = forageRequests({ frame, candidates: [...candidates].reverse(), limit: 16 });
  const rotated = forageRequests({ frame, candidates: [candidates[2], candidates[0], candidates[3], candidates[1]], limit: 16 });

  assert.equal(Object.isFrozen(first), true);
  assert.deepEqual(first, reversed);
  assert.deepEqual(first, rotated);
  assert.deepEqual(
    first.map(r => [r.actorId, r.siteKey]),
    [
      ['wolf_b', siteA.key],
      ['wolf_c', siteA.key],
      ['wolf_z', siteA.key],
      ['wolf_a', siteB.key],
    ]
  );

  for (const row of first) {
    assert.equal(Object.isFrozen(row), true);
    assert.deepEqual(Object.keys(row).sort(), ['actorId', 'commandId', 'observedAt', 'siteKey']);
    assert.equal(typeof row.commandId, 'string');
    assert.ok(row.commandId.length > 0 && row.commandId.length <= 256);
    assert.equal(row.commandId.trim(), row.commandId);
    assert.deepEqual(structuredClone(row), row);
  }

  // Retrying the same decision (even with later frame tick/gameSec and refreshed observedAt) reuses commandId.
  const laterFrame = makeFrame(1004, 12);
  const retry = forageRequests({
    frame: laterFrame,
    candidates: [
      { actorId: 'wolf_b', siteKey: siteA.key, observedAt: 1004, arrivalAt: 1004.5, decisionId: 'd-b' },
    ],
  });
  assert.equal(retry.length, 1);
  assert.equal(retry[0].commandId, first[0].commandId);
  assert.equal(retry[0].observedAt, 1004);

  // Explicit commandId is preserved verbatim on retry; new decisionId yields a distinct commandId.
  const explicit = forageRequests({
    frame: laterFrame,
    candidates: [
      { actorId: 'wolf_b', siteKey: siteA.key, observedAt: 1004, commandId: first[0].commandId },
    ],
  });
  assert.equal(explicit[0].commandId, first[0].commandId);

  const nextDecision = forageRequests({
    frame: laterFrame,
    candidates: [
      { actorId: 'wolf_b', siteKey: siteA.key, observedAt: 1004, decisionId: 'd-b-2' },
    ],
  });
  assert.notEqual(nextDecision[0].commandId, first[0].commandId);
});

test('forageRequests: filters hidden, occluded, expired, cross-world, cross-domain, inaccessible, unloaded, non-forage, and dedupes before truncation', () => {
  const siteOk = makeBerrySite('flora/ok', { domainId: SpatialDomainId.OVERWORLD, floorId: 0 });
  const siteOk2 = makeBerrySite('flora/ok2', { domainId: SpatialDomainId.OVERWORLD, floorId: 0 });
  const siteOtherWorld = makeBerrySite('flora/other_w', { worldId: OTHER_WORLD_ID });
  const siteSub = makeBerrySite('flora/sub', { domainId: SpatialDomainId.SUBTERRANEAN, floorId: 0 });
  const siteFloor1 = makeBerrySite('flora/f1', { domainId: SpatialDomainId.OVERWORLD, floorId: 1 });
  const itemKey = subjectKey({ worldId: WORLD_ID, kind: 'item', id: 'inst_not_a_site' });

  const frame = makeFrame(500, 3, { domainId: SpatialDomainId.OVERWORLD, floorId: 0 });
  const candidates = [
    // Ineligible entries must be dropped without consuming budget or rejecting valid entries.
    { actorId: 'a_hidden', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, hidden: true },
    { actorId: 'a_occluded', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, occluded: true },
    { actorId: 'a_invis', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, visible: false },
    { actorId: 'a_expired_eq', siteKey: siteOk.key, observedAt: 400, expiresAt: 500, arrivalAt: 1 },
    { actorId: 'a_expired_past', siteKey: siteOk.key, observedAt: 400, expiresAt: 499, arrivalAt: 1 },
    { actorId: 'a_future', siteKey: siteOk.key, observedAt: 501, arrivalAt: 1 },
    { actorId: 'a_other_world', siteKey: siteOtherWorld.key, observedAt: 490, arrivalAt: 1 },
    { actorId: 'a_world_field', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, worldId: OTHER_WORLD_ID },
    { actorId: 'a_sub', siteKey: siteSub.key, observedAt: 490, arrivalAt: 1 },
    { actorId: 'a_floor1', siteKey: siteFloor1.key, observedAt: 490, arrivalAt: 1 },
    { actorId: 'a_actor_dom', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, actorDomainId: 1 },
    { actorId: 'a_actor_fl', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, actorFloorId: 2 },
    { actorId: 'a_tuple_mismatch', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, siteDomainId: 1 },
    { actorId: 'a_inaccess', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, accessible: false },
    { actorId: 'a_unauth', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, authorized: false },
    { actorId: 'a_unreach', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, reachable: false },
    { actorId: 'a_unavail', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, available: false },
    { actorId: 'a_unbound', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, bound: false },
    { actorId: 'a_dead', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, alive: false },
    { actorId: 'a_unloaded', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, loaded: false },
    { actorId: 'a_unmounted', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, mounted: false },
    { actorId: 'a_yield', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, verb: 'yield_food' },
    { actorId: 'a_warn', siteKey: siteOk.key, observedAt: 490, arrivalAt: 1, verb: 'warn' },
    { actorId: 'a_item_key', siteKey: itemKey, observedAt: 490, arrivalAt: 1 },
    // Duplicate decisions for actor_1 (same commandId and second site) collapse to earliest arrival.
    { actorId: 'actor_1', siteKey: siteOk2.key, observedAt: 490, arrivalAt: 20, decisionId: 'a1-s2' },
    { actorId: 'actor_1', siteKey: siteOk.key, observedAt: 490, arrivalAt: 10, commandId: 'cmd_a1' },
    { actorId: 'actor_1', siteKey: siteOk.key, observedAt: 495, arrivalAt: 12, commandId: 'cmd_a1' },
    // Valid second and third actors (third truncated by limit: 2).
    { actorId: 'actor_3', siteKey: siteOk.key, observedAt: 490, arrivalAt: 30, expiresAt: null },
    { actorId: 'actor_2', siteKey: siteOk.key, observedAt: 490, arrivalAt: 15, expiresAt: 501, verb: 'share_food' },
  ];

  const out = forageRequests({ frame, candidates, limit: 2 });
  assert.deepEqual(
    out.map(r => [r.actorId, r.siteKey, r.commandId]),
    [
      ['actor_1', siteOk.key, 'cmd_a1'],
      ['actor_2', siteOk.key, out[1].commandId],
    ]
  );

  // Permutation invariance holds under truncation.
  assert.deepEqual(forageRequests({ frame, candidates: [...candidates].reverse(), limit: 2 }), out);

  // Zero limit and paused frame return empty frozen arrays without error.
  const zero = forageRequests({ frame, candidates, limit: 0 });
  assert.equal(Object.isFrozen(zero), true);
  assert.deepEqual(zero, []);

  const paused = forageRequests({ frame: { ...frame, paused: true }, candidates, limit: 5 });
  assert.equal(Object.isFrozen(paused), true);
  assert.deepEqual(paused, []);
});

test('forageRequests: strict pure-data validation rejects getters, dangerous keys, guest authority, bad limits, and commandId conflicts', () => {
  const siteOk = makeBerrySite('flora/val');
  const siteOk2 = makeBerrySite('flora/val2');
  const frame = makeFrame(100, 1);
  const valid = { actorId: 'wolf_1', siteKey: siteOk.key, observedAt: 100 };

  let getterRan = false;
  const badCand = { actorId: 'wolf_1', siteKey: siteOk.key };
  Object.defineProperty(badCand, 'observedAt', {
    enumerable: true,
    get() { getterRan = true; return 100; },
  });
  assertRejected(forageRequests({ frame, candidates: [badCand] }), 'invalid_candidate');
  assert.equal(getterRan, false);

  assertRejected(forageRequests(null), 'invalid_input');
  assertRejected(forageRequests({ frame, candidates: [valid], extra: 1 }), 'unknown_field');
  assertRejected(forageRequests({ frame: { ...frame, authority: 'guest' }, candidates: [valid] }), 'guest_authority');
  assertRejected(forageRequests({ frame: { gameSec: 10 }, candidates: [valid] }), 'invalid_frame');
  assertRejected(forageRequests({ frame: { worldId: WORLD_ID, gameSec: NaN }, candidates: [valid] }), 'invalid_frame');
  assertRejected(forageRequests({ frame, candidates: 'bad' }), 'invalid_candidates');
  assertRejected(forageRequests({ frame, candidates: [valid], limit: -1 }), 'invalid_limit');
  assertRejected(forageRequests({ frame, candidates: [valid], limit: 1.5 }), 'invalid_limit');
  assertRejected(forageRequests({ frame, candidates: [valid], limit: 257 }), 'invalid_limit');
  assertRejected(forageRequests({ frame, candidates: [{ ...valid, actorId: 'port/x' }] }), 'invalid_candidate');
  assertRejected(forageRequests({ frame, candidates: [{ ...valid, siteKey: 'plain_not_canonical' }] }), 'invalid_candidate');
  assertRejected(forageRequests({ frame, candidates: [{ ...valid, expiresAt: 50 }] }), 'invalid_candidate');
  assertRejected(forageRequests({ frame, candidates: [{ ...valid, extra: 1 }] }), 'unknown_field');

  const dangerous = JSON.parse('{"__proto__":{"polluted":true}}');
  dangerous.frame = frame;
  dangerous.candidates = [valid];
  assertRejected(forageRequests(dangerous), 'dangerous_property');

  const sparse = [valid, , valid]; // eslint-disable-line no-sparse-arrays
  assertRejected(forageRequests({ frame, candidates: sparse }), 'invalid_candidates');

  // Same commandId bound to different actorId or siteKey rejects with command_conflict.
  assertRejected(
    forageRequests({
      frame,
      candidates: [
        { actorId: 'wolf_1', siteKey: siteOk.key, observedAt: 100, commandId: 'shared_cmd' },
        { actorId: 'wolf_2', siteKey: siteOk.key, observedAt: 100, commandId: 'shared_cmd' },
      ],
    }),
    'command_conflict'
  );
  assertRejected(
    forageRequests({
      frame,
      candidates: [
        { actorId: 'wolf_1', siteKey: siteOk.key, observedAt: 100, commandId: 'shared_cmd' },
        { actorId: 'wolf_1', siteKey: siteOk2.key, observedAt: 100, commandId: 'shared_cmd' },
      ],
    }),
    'command_conflict'
  );
});

test('reference exemplar: two hungry same-herd animals and player contend for last fruit; loser yields or replans without mutating inventory or plant', t => {
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  inv.ensureActor(HERO_ID, []);
  const plantSource = createPlantSource({
    sites: [{
      worldId: WORLD_ID,
      generatorVersion: 2,
      regionId: 'outer/0/0',
      placementId: 'berry_last',
      hostId: 'flora/berry_last',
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
  const game = makeMockGame(inv);
  const berryLast = makeBerrySite('flora/berry_last', { center: pos(2, 0) });
  const berryAlt = makeBerrySite('flora/berry_alt', { center: pos(3, 0) });
  let showAlt = false;
  let showHeroSight = false;
  const popHistory = [];

  const { site, roster } = makeBoarRoster([
    { actorId: 'boar_bold', at: pos(0, 0), values: { intelligence: 6, morale: 0.7, hunger: 0.95, boldness: 0.85, sociability: 0.2 } },
    { actorId: 'boar_cautious', at: pos(0, 0), values: { intelligence: 6, morale: 0.4, hunger: 0.9, boldness: 0.18, sociability: 0.25 } },
    { actorId: 'boar_share', at: pos(-2, 0), values: { intelligence: 6, morale: 0.6, hunger: 0.1, boldness: 0.55, sociability: 0.9 } },
    { actorId: 'boar_witness', at: pos(-1, 0), values: { intelligence: 6, morale: 0.6, hunger: 0.65, boldness: 0.25, sociability: 0.9 } },
  ]);

  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildSites: [{ site, roster }],
    wildReachable: () => true,
    siteFoodSource: () => [
      { subject: berryLast, position: pos(2, 0) },
      ...(showAlt ? [{ subject: berryAlt, position: pos(3, 0) }] : []),
    ],
    observeWild: () => (showHeroSight ? [{ kind: 'sight', sourceId: HERO_ID, origin: pos(2, 0) }] : []),
    onPopulation: batch => popHistory.push(batch),
  });
  t.after(() => {
    ws.dispose();
    plantSource.dispose();
    inv.dispose();
  });

  const nightSec = 22 * SECONDS_PER_HOUR;
  const players = [{ actorId: HERO_ID, pos: pos(6, 0), alive: true }];
  const revBefore = inv.getRevision();
  const plantBefore = plantSource.inspect('flora/berry_last', 'crop');

  ws.step(makeStepFrame(nightSec, 1), players);
  const reqs = ws.drainForageRequests();

  // Equidistant hungry boars tie-break by actorId (boar_bold < boar_cautious), farther cooperative boar_share arrives third;
  // lookout boar_witness chooses warn and emits no forage request.
  const dec1 = new Map(popHistory.at(-1).wild.decisions.map(d => [d.actorId, d]));
  assert.equal(dec1.get('boar_share').intent.verb, 'share_food');
  assert.equal(dec1.get('boar_witness').intent.verb, 'warn');
  assert.equal(Object.isFrozen(reqs), true);
  assert.deepEqual(reqs.map(r => r.actorId), ['boar_bold', 'boar_cautious', 'boar_share']);
  assert.ok(reqs.every(r => r.siteKey === berryLast.key && r.observedAt === nightSec));
  // Drain consumes once per step.
  assert.deepEqual(ws.drainForageRequests(), []);
  // Zero mutation to inventory or PlantSource; no fabricated actor accounts.
  assert.equal(inv.getRevision(), revBefore);
  assert.equal(inv.hasActor('boar_bold'), false);
  assert.equal(inv.hasActor('boar_cautious'), false);
  assert.deepEqual(plantSource.inspect('flora/berry_last', 'crop'), plantBefore);

  // Inject authority receipt: player claimed the last fruit; both boars lose, boar_witness observes.
  const r1 = ws.reportForageResult(reqs[0].commandId, {
    ok: false, reason: 'already_claimed', winnerId: HERO_ID, witnessIds: ['boar_witness'],
  });
  const r2 = ws.reportForageResult(reqs[1].commandId, {
    ok: false, reason: 'already_claimed', winnerId: HERO_ID, witnessIds: ['boar_witness'],
  });
  const r3 = ws.reportForageResult(reqs[2].commandId, {
    ok: false, reason: 'already_claimed', winnerId: HERO_ID,
  });
  assert.deepEqual(r1, { ok: true, applied: true, replay: false, outcome: 'rejected' });
  assert.deepEqual(r2, { ok: true, applied: true, replay: false, outcome: 'rejected' });
  assert.deepEqual(r3, { ok: true, applied: true, replay: false, outcome: 'rejected' });

  // Duplicate delivery of the same receipt is idempotent.
  assert.deepEqual(
    ws.reportForageResult(reqs[0].commandId, { ok: false, reason: 'already_claimed', winnerId: HERO_ID }),
    { ok: true, applied: false, replay: true }
  );

  // Next step with hero visible and NO alternate berry: bold confronts, cautious retreats, sociable witness warns.
  showHeroSight = true;
  ws.step(makeStepFrame(nightSec + 5, 2), players);
  assert.deepEqual(ws.drainForageRequests(), []);
  const dec2 = new Map(popHistory.at(-1).wild.decisions.map(d => [d.actorId, d]));
  assert.equal(dec2.get('boar_bold').intent.verb, 'confront');
  assert.equal(dec2.get('boar_cautious').intent.verb, 'retreat');
  assert.equal(dec2.get('boar_witness').intent.verb, 'warn');

  // Next step without hero and WITH a second unowned berry: bold replans to berry_alt with a brand-new commandId.
  showHeroSight = false;
  showAlt = true;
  ws.step(makeStepFrame(nightSec + 10, 3), players);
  const reqs3 = ws.drainForageRequests();
  assert.ok(reqs3.some(r => r.actorId === 'boar_bold' && r.siteKey === berryAlt.key));
  const boldAlt = reqs3.find(r => r.actorId === 'boar_bold');
  assert.notEqual(boldAlt.commandId, reqs[0].commandId);
});

test('WildernessStream: retry reuses commandId, terminal/denied clears it, capability and cross-domain/expired cues are filtered, and unload drops requests', t => {
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const game = makeMockGame(inv);
  const berryA = makeBerrySite('flora/a', { center: pos(2, 0) });
  const berryOtherWorld = makeBerrySite('flora/ow', { worldId: OTHER_WORLD_ID, center: pos(0.5, 0) });
  const berrySub = makeBerrySite('flora/sub', { domainId: SpatialDomainId.SUBTERRANEAN, center: pos(0.5, 0) });
  let allowAccess = true;
  let reachOk = true;
  let visibleOk = true;
  let cueExpired = false;

  const { site, roster } = makeBoarRoster([
    { actorId: 'boar_1', at: pos(0, 0), values: { intelligence: 6, morale: 0.6, hunger: 0.95, boldness: 0.8, sociability: 0.2 } },
  ]);

  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildSites: [{ site, roster }],
    wildReachable: () => reachOk,
    canForage: () => allowAccess,
    observeWild: () => {
      const cues = [
        { kind: 'food', sourceId: berryOtherWorld.key, origin: pos(0.5, 0) },
        { kind: 'food', sourceId: berrySub.key, origin: pos(0.5, 0) },
        { kind: 'food', sourceId: berryA.key, origin: pos(2, 0), hidden: true },
        {
          kind: 'food',
          sourceId: berryA.key,
          origin: pos(2, 0),
          visible: visibleOk,
          ...(cueExpired ? { observedAt: 100, expiresAt: 200 } : {}),
        },
      ];
      return cues;
    },
  });
  t.after(() => { ws.dispose(); inv.dispose(); });

  const nightSec = 22 * SECONDS_PER_HOUR;
  const players = [{ actorId: HERO_ID, pos: pos(5, 0), alive: true }];

  // Step 1: emits berryA (cross-world, subterranean, and hidden cues ignored).
  ws.step(makeStepFrame(nightSec, 1), players);
  // Duplicate tick must not drop or duplicate the queued request.
  ws.step(makeStepFrame(nightSec, 1), players);
  const req1 = ws.drainForageRequests();
  assert.equal(req1.length, 1);
  assert.equal(req1[0].siteKey, berryA.key);

  // Mismatched / malformed reportForageResult rejected without settling.
  let ran = false;
  const badRes = { ok: true };
  Object.defineProperty(badRes, 'reason', { enumerable: true, get() { ran = true; return 'x'; } });
  assertRejected(ws.reportForageResult(req1[0].commandId, badRes), 'invalid_result');
  assert.equal(ran, false);
  assertRejected(ws.reportForageResult(req1[0].commandId, { ok: true, actorId: 'wrong' }), 'actor_mismatch');
  assertRejected(ws.reportForageResult(req1[0].commandId, { ok: true, siteKey: berrySub.key }), 'site_mismatch');
  assertRejected(ws.reportForageResult(req1[0].commandId, { ok: true, worldId: OTHER_WORLD_ID }), 'cross_world_identity');
  assertRejected(ws.reportForageResult('no_such_cmd', { ok: true }), 'unknown_command');

  // Retryable result keeps the exact same commandId on next step.
  assert.deepEqual(
    ws.reportForageResult(req1[0].commandId, { ok: false, reason: 'out_of_range' }),
    { ok: true, applied: true, replay: false, outcome: 'retry' }
  );
  ws.step(makeStepFrame(nightSec + 1, 2), players);
  const req2 = ws.drainForageRequests();
  assert.equal(req2.length, 1);
  assert.equal(req2[0].commandId, req1[0].commandId);

  // Replay ok:true settles without error.
  assert.deepEqual(
    ws.reportForageResult(req2[0].commandId, { ok: true, replay: true }),
    { ok: true, applied: false, replay: true }
  );

  // Next step starts a fresh decision with a new commandId; denied suppresses site until TTL expires.
  ws.step(makeStepFrame(nightSec + 2, 3), players);
  const req3 = ws.drainForageRequests();
  assert.equal(req3.length, 1);
  assert.notEqual(req3[0].commandId, req1[0].commandId);
  assert.deepEqual(
    ws.reportForageResult(req3[0].commandId, { ok: false, reason: 'denied', ttlSec: 60 }),
    { ok: true, applied: true, replay: false, outcome: 'denied' }
  );
  ws.step(makeStepFrame(nightSec + 30, 4), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  // After TTL expires, access gate / reachability / expiry filters still hold.
  allowAccess = false;
  ws.step(makeStepFrame(nightSec + 70, 5), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  allowAccess = true;
  reachOk = false;
  ws.step(makeStepFrame(nightSec + 71, 6), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  reachOk = true;
  cueExpired = true;
  ws.step(makeStepFrame(nightSec + 72, 7), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  cueExpired = false;
  visibleOk = false;
  ws.step(makeStepFrame(nightSec + 73, 8), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  // Unloading the wild site BEFORE drain drops the queued request.
  visibleOk = true;
  ws.step(makeStepFrame(nightSec + 74, 9), players);
  const savedSite = ws.population.wild.unmount('boar_grove');
  assert.deepEqual(ws.drainForageRequests(), []);

  // Remount, drain, then unload BEFORE reportForageResult -> actor_unloaded.
  ws.population.wild.mount(site, savedSite);
  ws.step(makeStepFrame(nightSec + 75, 10), players);
  const req10 = ws.drainForageRequests();
  assert.equal(req10.length, 1);
  ws.population.wild.unmount('boar_grove');
  assertRejected(ws.reportForageResult(req10[0].commandId, { ok: true }), 'actor_unloaded');
});

test('WildernessStream + CampSimulation: shared camp berry emits sorted requests, preserves serialize shape, budget, guest/pause, and legacy wolf compat', t => {
  const inv = new InventoryService({ itemCatalog: ALL_ITEMS_CATALOG });
  const game = makeMockGame(inv);
  const berry1 = makeBerrySite('flora/camp_berry_1', { center: pos(2, 0) });
  const berry2 = makeBerrySite('flora/camp_berry_2', { center: pos(4, 0) });
  const spawn = {
    campId: 'bear_hollow',
    regionId: 'outer/0/0',
    biomeId: 'frost',
    center: pos(),
    radiusM: 20,
    ring: 'R3',
    allowedTiers: [0],
    capacity: 3,
    anchors: [
      { id: 'den', kind: 'den', slots: 3, pos: pos(-4, 0) },
      { id: 'route', kind: 'route', slots: 3, pos: pos(4, 0) },
    ],
  };
  const roll = keyedRoll('turn19k-camp');
  const roster = rollCamp(spawn, { species: SPECIES.mossback_bear, roll });
  roster.actors = roster.actors.slice(0, 2);
  roster.appearances = roster.appearances.slice(0, 2);
  const [bearA, bearB] = roster.actors;
  bearA.pos = pos(0, 0);
  bearB.pos = pos(1, 0);
  roster.records = [
    { actorId: bearA.actorId, hungry: true, morale: 80, values: { intelligence: 8, hunger: 0.95, boldness: 0.8, sociability: 0.2 } },
    { actorId: bearB.actorId, hungry: true, morale: 80, values: { intelligence: 8, hunger: 0.95, boldness: 0.8, sociability: 0.2 } },
  ];

  let showSecond = false;
  const ws = new WildernessStream(game, {
    worldId: WORLD_ID,
    domainId: SpatialDomainId.OVERWORLD,
    floorId: 0,
    forageLimit: 1,
    roll,
    species: SPECIES,
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    siteFoodSource: () => [
      { subject: berry1, position: pos(2, 0) },
      ...(showSecond ? [{ subject: berry2, position: pos(4, 0) }] : []),
    ],
  });
  ws.camps.mount(spawn, roster);
  ws.mounted.add(spawn.campId);
  t.after(() => { ws.dispose(); inv.dispose(); });

  const nightSec = 22 * SECONDS_PER_HOUR;
  const players = [{ actorId: HERO_ID, pos: pos(12, 0), alive: true }];

  // Closer bear (bearB at x=1 vs bearA at x=0) arrives first and survives forageLimit: 1.
  ws.step(makeStepFrame(nightSec, 1), players);
  const reqs = ws.drainForageRequests();
  assert.equal(reqs.length, 1);
  assert.equal(reqs[0].actorId, bearB.actorId);
  assert.equal(reqs[0].siteKey, berry1.key);

  // Grant bearB with remaining: 0 -> bearB suppresses berry1; next step bearA gets berry1 (and bearB replans to berry2 when limit allows).
  ws.ports.forageLimit = 4;
  showSecond = true;
  assert.deepEqual(
    ws.reportForageResult(reqs[0].commandId, { ok: true, remaining: 0, loserIds: [bearA.actorId] }),
    { ok: true, applied: true, replay: false, outcome: 'granted' }
  );
  ws.step(makeStepFrame(nightSec + 5, 2), players);
  const reqs2 = ws.drainForageRequests();
  assert.deepEqual(
    reqs2.map(r => [r.actorId, r.siteKey]),
    [
      [bearA.actorId, berry1.key],
      [bearB.actorId, berry2.key],
    ]
  );

  // Legacy serialize shape remains strictly unchanged.
  const snap = ws.serialize();
  assert.deepEqual(Object.keys(snap).sort(), ['active', 'dormant', 'population']);

  // Restore clears transient forage state cleanly.
  ws.restore(JSON.parse(JSON.stringify(snap)));
  assert.deepEqual(ws.drainForageRequests(), []);
  assertRejected(ws.reportForageResult(reqs2[0].commandId, { ok: true }), 'unknown_command');

  // Guest authority and paused frame emit zero requests.
  ws.step(makeStepFrame(nightSec + 10, 3, { authority: 'guest' }), players);
  assert.deepEqual(ws.drainForageRequests(), []);
  assertRejected(ws.reportForageResult('any_cmd', { ok: true }), 'guest_authority');

  ws.step(makeStepFrame(nightSec + 11, 4, { paused: true }), players);
  assert.deepEqual(ws.drainForageRequests(), []);

  // Removing a camp actor before drain drops its queued request.
  ws.step(makeStepFrame(nightSec + 12, 5), players);
  ws.remove(bearA.actorId);
  ws.remove(bearB.actorId);
  assert.deepEqual(ws.drainForageRequests(), []);

  // Legacy wolf with unowned non-site food preserves guard_food, zero roll calls, and clean serialize.
  const wolfSpec = families.wild.wolf;
  const wolfSite = {
    id: 'wolf_den',
    habitatId: wolfSpec.family.habitats[0],
    biomeId: wolfSpec.biomes[0],
    center: pos(),
    radiusM: 20,
    capacity: 2,
    anchors: [{ id: 'den', kind: 'den', slots: 2, pos: pos(-2, 0) }],
  };
  const wolfRuntime = new FamilyRuntime(
    {
      worldId: WORLD_ID,
      wildSites: [{
        site: wolfSite,
        roster: {
          actors: [{
            actorId: 'w1', pos: pos(), alive: true, hpRatio: 1,
            parts: [...wolfSpec.parts], brokenParts: [],
            availableActions: [...wolfSpec.availableActions], equippedIds: [],
          }],
          appearances: [appearance('w1', wolfSpec.speciesId, wolfSite.biomeId, 0, 'beef0001', [])],
        },
      }],
      wildReachable: () => true,
      observeWild: () => [{ kind: 'food', sourceId: 'carcass', origin: pos(2, 0) }],
    },
    () => assert.fail('default wolf must not draw from roll')
  );
  t.after(() => wolfRuntime.dispose());
  const wOut = wolfRuntime.step(makeStepFrame(6 * SECONDS_PER_HOUR, 1), players);
  assert.equal(wOut.wild.decisions[0].activity, 'guard_food');
  assert.deepEqual(wolfRuntime.drainForageCandidates().candidates, []);
  const wMember = wolfRuntime.serialize().wild.data.sites[0].members[0];
  assert.equal(Object.hasOwn(wMember, 'known'), false);
  assert.equal(Object.hasOwn(wMember, 'values'), false);

  // Sanity check DecisionPolicy equal-score stable tie-break alongside forageRequests.
  const tie = chooseIntent({
    self: { key: subjectKey({ worldId: WORLD_ID, kind: 'actor', id: 'w1' }), kind: 'actor', tags: [], values: {} },
    known: [],
    frame: makeFrame(100, 1),
    candidates: [
      { id: 'forage_b', verb: 'forage', targetKey: berry2.key, score: 1, features: {} },
      { id: 'forage_a', verb: 'forage', targetKey: berry1.key, score: 1, features: {} },
    ],
  });
  assert.equal(tie.id, 'forage_a');
});

test('CampSimulation and WildPopulation preserve legacy step output shapes and cautious loser retreats without danger cue', () => {
  const berry = makeBerrySite('flora/solo_berry', { center: pos(2, 0) });
  const nightSec = 22 * SECONDS_PER_HOUR;
  const players = [{ actorId: HERO_ID, pos: pos(20, 0), alive: true }];

  // CampSimulation step return shape & single-anchor reservation preserved while both bears emit forage candidates.
  const spawn = {
    campId: 'bear_pair', regionId: 'outer/0/0', biomeId: 'frost', center: pos(), radiusM: 20,
    ring: 'R3', allowedTiers: [0], capacity: 2,
    anchors: [{ id: 'den', kind: 'den', slots: 2, pos: pos(-4, 0) }],
  };
  const roll = keyedRoll('turn19k-camp-direct');
  const roster = rollCamp(spawn, { species: SPECIES.mossback_bear, roll });
  roster.actors = roster.actors.slice(0, 2);
  roster.appearances = roster.appearances.slice(0, 2);
  roster.actors[0].pos = pos(0, 0);
  roster.actors[1].pos = pos(0, 0);
  roster.records = roster.actors.map(a => ({
    actorId: a.actorId, hungry: true, morale: 80,
    values: { intelligence: 8, hunger: 0.95, boldness: 0.8, sociability: 0.2 },
  }));
  const campSim = new CampSimulation({
    worldId: WORLD_ID,
    species: SPECIES,
    roll,
    observe: () => [{ kind: 'food', sourceId: berry.key, origin: pos(2, 0), simMs: 50 }],
  });
  campSim.mount(spawn, roster);
  const cStep = campSim.step(makeStepFrame(nightSec, 1), players);
  assert.deepEqual(Object.keys(cStep).sort(), ['appearances', 'decisions', 'sounds']);
  assert.equal(cStep.decisions.filter(d => d.anchorId === berry.key).length, 1);
  assert.equal(campSim.drainForageCandidates().candidates.length, 2);
  campSim.dispose();

  // WildPopulation step return shape & cautious vs bold divergence after rejection with no danger cue and no alternate berry.
  const { site, roster: wildRoster } = makeBoarRoster([
    { actorId: 'boar_timid', at: pos(2, 0), values: { intelligence: 6, morale: 0.4, hunger: 0.9, boldness: 0.2, sociability: 0.2 } },
    { actorId: 'boar_brave', at: pos(2, 0), values: { intelligence: 6, morale: 0.7, hunger: 0.9, boldness: 0.8, sociability: 0.2 } },
  ]);
  const wild = new WildPopulation({
    worldId: WORLD_ID,
    profiles: families.wild,
    roll: keyedRoll('turn19k-wild-direct'),
    reachable: () => true,
    observe: () => [{ kind: 'food', sourceId: berry.key, origin: pos(2, 0) }],
  });
  wild.mount(site, wildRoster);
  const wStep1 = wild.step({ ...makeStepFrame(nightSec, 1), players });
  assert.deepEqual(Object.keys(wStep1).sort(), ['appearances', 'decisions', 'events']);
  assert.equal(wild.drainForageCandidates().candidates.length, 2);

  assert.equal(wild.applyForageFeedback({
    actorId: 'boar_timid', siteKey: berry.key, commandId: 'cmd_t', worldId: WORLD_ID,
    ok: false, reason: 'depleted', gameSec: nightSec, ttlSec: 300,
  }), true);
  assert.equal(wild.applyForageFeedback({
    actorId: 'boar_brave', siteKey: berry.key, commandId: 'cmd_b', worldId: WORLD_ID,
    ok: false, reason: 'depleted', gameSec: nightSec, ttlSec: 300,
  }), true);

  const wStep2 = wild.step({ ...makeStepFrame(nightSec + 5, 2), players });
  const byId = new Map(wStep2.decisions.map(d => [d.actorId, d]));
  assert.equal(byId.get('boar_timid').activity, 'return');
  assert.notEqual(byId.get('boar_brave').activity, 'return');
  assert.equal(wild.drainForageCandidates().candidates.length, 0);
  wild.dispose();
});
