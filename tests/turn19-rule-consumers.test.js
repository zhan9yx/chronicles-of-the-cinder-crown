/**
 * @file tests/turn19-rule-consumers.test.js
 * Turn 19 WP-19B verification suite:
 * 1. SurfaceRules production reaction index built directly from SURFACE_REACTION_RULES,
 *    preserving all contexts, combo identities, and extinguish-over-ignite priority.
 * 2. RegionDeltaStore.appendOperations atomic whole-batch pre-validation via
 *    validateRegionOperation before region creation, sequence allocation, or mutation.
 * 3. Optional fields, participant visibility metadata, legacy world.flag.set keys,
 *    registered Wave 8 production custom.* callers, historical replay without drift,
 *    and keeping sparse state in WorldSystemSlice.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import { WorldClock } from '../src/time/WorldClock.js';
import { subject, subjectKey, readFrame, worldFact } from '../src/domain/world/WorldContext.js';
import { sampleEnvironment } from '../src/world/EnvironmentSample.js';
import { compileStatuses } from '../src/domain/world/StatusEffects.js';
import { contactEffects, resolveContacts } from '../src/domain/world/ContactRules.js';
import * as SurfaceRules from '../src/rules/expansions/SurfaceRules.js';
import {
  applyAdvancedSurfaceReactionAtPoint,
  ELEMENTAL_SURFACE_COMBOS as GRIMOIRE_COMBOS,
  resolveAdvancedSurfaceCombo as grimoireResolveCombo,
} from '../src/rules/expansions/ExpandedGrimoireSpells.js';
import {
  createActorId,
  createPassportId,
  createPeerId,
  createProfileId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import {
  KNOWN_REGION_OPERATION_KINDS,
  applyRegionOperationToSnapshot,
  computeRegionStateHash,
  createEmptyRegionSnapshotData,
} from '../src/world/regions/RegionCheckpointManager.js';
import {
  regionSubjectKey,
  subjectRegionKey,
  validateRegionOperation,
} from '../src/world/regions/RegionSubjectKey.js';
import { RegionDeltaStore } from '../src/world/regions/RegionDeltaStore.js';
import { RegionSubscriptionManager, formatRegionKey } from '../src/network/RegionSubscriptionManager.js';
import { HostAuthoritativeSession } from '../src/network/HostAuthoritativeSession.js';
import {
  ApexMonsterEcologyService,
  ECOLOGY_REGION_OP_KINDS,
} from '../src/domain/hunting/ApexMonsterEcologyService.js';
import { createHundredFloorDeepwellService } from '../src/domain/deepwell/HundredFloorDeepwellService.js';
import {
  WORLD_SYSTEMS_VERSION,
  createWorldSystems,
  validateWorldSystemsSnapshot,
} from '../src/app/WorldSystems.js';

const WORLD_A = createWorldId({ seed: 'turn19-wp19b-alpha', createdAtMs: 1765700000000 });
const WORLD_B = createWorldId({ seed: 'turn19-wp19b-beta', createdAtMs: 1765700001000 });
const ACTOR_A = createActorId({ deterministicSeed: 'turn19-wp19b-actor-a' });
const PASS_A = createPassportId({ deterministicSeed: 'turn19-wp19b-pass-a' });
const PASS_B = createPassportId({ deterministicSeed: 'turn19-wp19b-pass-b' });
const PEER_A = createPeerId({ deterministicSeed: 'turn19-wp19b-peer-a' });
const PEER_B = createPeerId({ deterministicSeed: 'turn19-wp19b-peer-b' });

function compareCodePoint(a, b) {
  if (a === b) return 0;
  let i = 0;
  while (i < a.length && i < b.length) {
    const ca = a.codePointAt(i);
    const cb = b.codePointAt(i);
    if (ca !== cb) return ca < cb ? -1 : 1;
    i += ca > 0xffff ? 2 : 1;
  }
  return a.length < b.length ? -1 : 1;
}

function makeFrame(totalGameSeconds = 1000, worldId = WORLD_A) {
  const clock = new WorldClock({ totalGameSeconds });
  const frame = readFrame({
    worldId,
    authority: 'solo',
    clock,
    tick: Math.floor(totalGameSeconds),
    simMs: totalGameSeconds * 1000,
    round: 0,
    paused: false,
  });
  assert.notEqual(frame.ok, false);
  return frame;
}

test('SurfaceRules lookup index stays exact with priority-ordered SURFACE_REACTION_RULES and keeps rain extinguish above ignition', () => {
  assert.deepEqual(Object.keys(SurfaceRules).sort(), [
    'ELEMENTAL_SURFACE_COMBOS',
    'SURFACE_REACTION_CONTEXTS',
    'SURFACE_REACTION_RULES',
    'lookupSurface',
    'resolveAdvancedSurfaceCombo',
  ]);

  const rules = SurfaceRules.SURFACE_REACTION_RULES;
  assert.equal(Object.isFrozen(rules), true);
  assert.equal(rules.length, 44);
  assert.equal(GRIMOIRE_COMBOS, SurfaceRules.ELEMENTAL_SURFACE_COMBOS);
  assert.equal(grimoireResolveCombo, SurfaceRules.resolveAdvancedSurfaceCombo);

  const combosById = new Map(
    Object.values(SurfaceRules.ELEMENTAL_SURFACE_COMBOS).map((combo) => [combo.id, combo])
  );
  assert.equal(combosById.size, 21);

  const seenTuples = new Set();
  const seenComboIds = new Set();
  for (let i = 0; i < rules.length; i += 1) {
    const rule = rules[i];
    assert.equal(Object.isFrozen(rule), true);
    assert.equal(SurfaceRules.SURFACE_REACTION_CONTEXTS.includes(rule.context), true);

    if (i > 0) {
      const prev = rules[i - 1];
      const cmp =
        prev.priority - rule.priority ||
        compareCodePoint(rule.context, prev.context) ||
        compareCodePoint(rule.surface, prev.surface) ||
        compareCodePoint(rule.trigger, prev.trigger);
      assert.ok(cmp > 0, `SURFACE_REACTION_RULES must stay strictly sorted at index ${i}`);
    }

    const tuple = JSON.stringify([rule.context, rule.surface, rule.trigger]);
    assert.equal(seenTuples.has(tuple), false, `Duplicate rule tuple ${tuple}`);
    seenTuples.add(tuple);

    const lookedUp = SurfaceRules.lookupSurface({
      surface: rule.surface,
      trigger: rule.trigger,
      context: rule.context,
    });
    assert.ok(lookedUp, `Missing lookup for ${tuple}`);
    assert.equal(Object.isFrozen(lookedUp), true);
    assert.deepEqual(Object.keys(lookedUp).sort(), ['combo', 'next', 'remove']);
    assert.equal(lookedUp.next, rule.next);
    assert.equal(lookedUp.remove, rule.remove);

    if (rule.comboId === null) {
      assert.equal(lookedUp.combo, null);
    } else {
      const expectedCombo = combosById.get(rule.comboId);
      assert.ok(expectedCombo);
      assert.equal(lookedUp.combo, expectedCombo);
      assert.equal(
        SurfaceRules.resolveAdvancedSurfaceCombo(rule.surface, rule.trigger),
        expectedCombo
      );
      seenComboIds.add(rule.comboId);
    }
  }
  assert.equal(seenComboIds.size, 21);

  // Every extinguish rule ranks strictly above every purify, ignition, and phase-change rule.
  const extinguishPriorities = rules.filter((r) => r.remove).map((r) => r.priority);
  const nonExtinguishPriorities = rules.filter((r) => !r.remove).map((r) => r.priority);
  assert.ok(Math.min(...extinguishPriorities) > Math.max(...nonExtinguishPriorities));

  // Context separation: oil + fire/heat differs across combat, hazard, world, and weather.
  const combatOil = SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire' });
  assert.equal(combatOil.next, 'oil_inferno');
  assert.equal(combatOil.combo, SurfaceRules.ELEMENTAL_SURFACE_COMBOS['oil+Fire']);
  assert.deepEqual(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'hazard' }), {
    next: 'fire',
    remove: false,
    combo: null,
  });
  assert.deepEqual(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'contact.heat', context: 'world' }), {
    next: 'oil_inferno',
    remove: false,
    combo: null,
  });
  assert.equal(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'weather' }), null);

  // Rain and water aliases extinguish burning surfaces in combat, weather, and world.
  for (const context of ['combat', 'weather', 'world']) {
    for (const surface of ['fire', 'raging_fire', 'oil_inferno']) {
      for (const trigger of ['rain', 'water', 'contact.water']) {
        assert.deepEqual(SurfaceRules.lookupSurface({ surface, trigger, context }), {
          next: null,
          remove: true,
          combo: null,
        });
      }
    }
  }

  // Real callers: ContactRules rain extinguishes burning wood and blocks ignition unless sheltered.
  const statuses = compileStatuses(contactEffects);
  const frame = makeFrame(1000);
  const torchKey = subjectKey({ worldId: WORLD_A, kind: 'item', id: 'torch_01' });
  const oilLog = subject({ worldId: WORLD_A, kind: 'cell', id: 'log_01', tags: ['wood', 'surface:fire'], values: {} });
  const dryEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.6,
    hour: 13,
    weather: 'clear',
    shelter: 0,
    wind: { x: 0, z: 0 },
    heatSources: [],
  });
  const rainEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.6,
    hour: 13,
    weather: 'rain',
    shelter: 0,
    wind: { x: 0, z: 0 },
    heatSources: [],
  });
  const shelteredRainEnv = sampleEnvironment({
    position: { x: 0, y: 0, z: 0 },
    climate01: 0.6,
    hour: 13,
    weather: 'rain',
    shelter: 1,
    wind: { x: 0, z: 0 },
    heatSources: [],
  });

  const ignited = resolveContacts({
    fact: worldFact({ eventId: 'ev_ign', type: 'contact.heat', actorId: ACTOR_A, sourceKey: torchKey, targetKey: oilLog.key, gameSec: 1000, payload: {} }),
    frame,
    subjects: [oilLog],
    neighbors: () => [],
    environment: () => dryEnv,
    limits: { maxDepth: 0, maxVisits: 1 },
  });
  const burningRows = statuses.reduce([], ignited.edits, frame).rows;
  assert.equal(burningRows.length, 1);

  const heatInRain = resolveContacts({
    fact: worldFact({ eventId: 'ev_hir', type: 'contact.heat', actorId: ACTOR_A, sourceKey: torchKey, targetKey: oilLog.key, gameSec: 1000, payload: {} }),
    frame,
    subjects: [oilLog],
    neighbors: () => [],
    environment: () => rainEnv,
    limits: { maxDepth: 0, maxVisits: 1 },
    rows: burningRows,
  });
  assert.equal(heatInRain.edits.every((e) => e.op === 'remove'), true);
  assert.equal(heatInRain.cues.some((c) => c.type === 'contact.extinguished' && c.reason === 'rain'), true);

  const rainDirect = resolveContacts({
    fact: worldFact({ eventId: 'ev_rain', type: 'contact.water', actorId: null, sourceKey: null, targetKey: oilLog.key, gameSec: 1000, payload: { rain: true } }),
    frame,
    subjects: [oilLog],
    neighbors: () => [],
    environment: () => rainEnv,
    limits: { maxDepth: 0, maxVisits: 1 },
    rows: burningRows,
  });
  assert.equal(rainDirect.cues.some((c) => c.type === 'surface.proposal' && c.remove === true && c.fromSurface === 'fire'), true);

  const shelteredHeat = resolveContacts({
    fact: worldFact({ eventId: 'ev_sh', type: 'contact.heat', actorId: ACTOR_A, sourceKey: torchKey, targetKey: oilLog.key, gameSec: 1000, payload: {} }),
    frame,
    subjects: [oilLog],
    neighbors: () => [],
    environment: () => shelteredRainEnv,
    limits: { maxDepth: 0, maxVisits: 1 },
  });
  assert.equal(shelteredHeat.edits.some((e) => e.op === 'apply' && e.effectId === 'surface.burning'), true);

  // Real grimoire combat surface caller preserves ignition and water extinguishing.
  const surfaceState = {
    surfaces: [
      { id: 's_oil', type: 'oil', x: 0, y: 0, z: 0, radius: 2, turnsRemaining: 4 },
      { id: 's_fire', type: 'fire', x: 0, y: 0, z: 0, radius: 2, turnsRemaining: 4 },
    ],
  };
  const ignitedSurfaces = applyAdvancedSurfaceReactionAtPoint(surfaceState, { x: 0, y: 0, z: 0 }, 'Fire', null, 2);
  assert.equal(ignitedSurfaces.length, 1);
  assert.equal(surfaceState.surfaces[0].type, 'oil_inferno');
  assert.equal(surfaceState.surfaces[0].turnsRemaining, 3);
  assert.equal(surfaceState.surfaces[1].turnsRemaining, 4);
  const clearedSurfaces = applyAdvancedSurfaceReactionAtPoint(surfaceState, { x: 0, y: 0, z: 0 }, 'Water', null, 2);
  assert.equal(clearedSurfaces.length, 2);
  assert.equal(surfaceState.surfaces.length, 0);

  // Hazard context preserves exact legacy frost_urn and cold semantics (exact fire only).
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
  assert.equal(SurfaceRules.lookupSurface({ surface: 'raging_fire', trigger: 'frost_urn', context: 'hazard' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: 'fire', trigger: 'Cold', context: 'combat' }), null);

  // Invalid lookup inputs return null without invoking getters.
  let getterHits = 0;
  const evil = {};
  Object.defineProperty(evil, 'surface', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'oil';
    },
  });
  assert.equal(SurfaceRules.lookupSurface(evil), null);
  assert.equal(getterHits, 0);
  assert.equal(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', context: 'bogus' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: '__proto__', trigger: 'Fire' }), null);
  assert.equal(SurfaceRules.lookupSurface({ surface: 'oil', trigger: 'Fire', extra: 1 }), null);
});

test('RegionDeltaStore.appendOperations rejects an entire batch before creating region, allocating op sequence, or mutating state', () => {
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'meadow_north' };
  const validOp1 = { kind: 'crop.harvested', entityId: 'berry_bush_01', gameSeconds: 10, payload: { count: 2 } };
  const validOp2 = { kind: 'world.flag.set', entityId: 'bridge_gate_opened', gameSeconds: 12, payload: { value: true } };

  // 1. Uninitialized region: mixed batch fails cleanly and does not create region or advance _nextOpSeq.
  const storeFresh = new RegionDeltaStore({ worldId: WORLD_A, checkpointIntervalRevisions: 1, nowMs: () => 5000 });
  const storeTwin = new RegionDeltaStore({ worldId: WORLD_A, checkpointIntervalRevisions: 1, nowMs: () => 5000 });

  assert.throws(
    () =>
      storeFresh.appendOperations(regionKey, [
        validOp1,
        { kind: 'world.flag.set', entityId: 'status.warmth', gameSeconds: 11, payload: { value: true } },
      ]),
    (err) =>
      err instanceof RangeError &&
      err.code === 'ERR_INVALID_REGION_OPERATION' &&
      err.reason === 'disguised_world_flag' &&
      err.index === 1 &&
      err.storage === 'world_systems_slice'
  );
  assert.equal(storeFresh.getRegionSnapshot(regionKey), null);
  assert.deepEqual(storeFresh.getRevisionIndex().entries, {});
  assert.equal(storeFresh.currentWorldRevision, 0);
  assert.deepEqual(storeFresh.checkpointManager.listCheckpoints(regionKey), []);

  // Twin store confirms generated opId sequence did not advance during the rejected batch.
  const afterRejectPatch = storeFresh.appendOperation(regionKey, validOp2, { timestampMs: 6000 });
  const twinPatch = storeTwin.appendOperation(regionKey, validOp2, { timestampMs: 6000 });
  assert.equal(afterRejectPatch.operations[0].opId, twinPatch.operations[0].opId);
  assert.equal(afterRejectPatch.resultHash, twinPatch.resultHash);

  // 2. Existing region with subscribed peer: failing batch leaves state, hashes, checkpoints, sequence, and wire frames intact.
  const store = new RegionDeltaStore({ worldId: WORLD_A, checkpointIntervalRevisions: 2, nowMs: () => 7000 });
  const twin = new RegionDeltaStore({ worldId: WORLD_A, checkpointIntervalRevisions: 2, nowMs: () => 7000 });
  store.subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey, priority: 'active' });
  store.appendOperation(regionKey, validOp1, { timestampMs: 7000 });
  twin.appendOperation(regionKey, validOp1, { timestampMs: 7000 });
  const initialFrame = store.buildDeltaSyncFrameForPeer(PEER_A, { autoAdvanceAck: true });
  assert.equal(initialFrame.regionPatches.length, 1);

  const baselineSnap = store.getRegionSnapshot(regionKey);
  const baselineCheckpoints = store.checkpointManager.listCheckpoints(regionKey);

  const actorSubject = subjectKey({ worldId: WORLD_A, kind: 'actor', id: ACTOR_A });
  const rejectedOps = [
    { op: { kind: 'world.flag.set', entityId: 'terrain.crater_1', gameSeconds: 20, payload: { value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'voxel/0_1_0', gameSeconds: 20, payload: { value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'status.warmth', gameSeconds: 20, payload: { value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: actorSubject, gameSeconds: 20, payload: { value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'bridge_open', gameSeconds: 20, payload: { value: 'yes' } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'bridge_open', gameSeconds: 20, payload: { value: true, voxels: [1, 2] } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'flag_innocent', gameSeconds: 20, payload: { flagKey: 'status.warmth', value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'flag_innocent', gameSeconds: 20, payload: { flagId: 'terrain.slope', value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag.set', entityId: 'flag_innocent', gameSeconds: 20, payload: { flagKey: 'ok', flagId: 'ok', value: true } }, reason: 'disguised_world_flag', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'custom.status_sync', entityId: 'e1', gameSeconds: 20, payload: {} }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'custom.mutation', entityId: 'e1', gameSeconds: 20, payload: {} }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'custom.windmill.gears_tuned', entityId: 'wm_1', gameSeconds: 20, payload: { rpm: 12 } }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'terrain.edit', entityId: 'chunk_0_0', gameSeconds: 20, payload: { voxels: [1] } }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'status.applied', entityId: 'e1', gameSeconds: 20, payload: {} }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'meal.consumed', entityId: 'e1', gameSeconds: 20, payload: {} }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'world.flag', entityId: 'f1', gameSeconds: 20, payload: { value: true } }, reason: 'unsupported_region_operation', storage: 'world_systems_slice', ctor: RangeError },
    { op: { kind: 'crop.harvested', entityId: 'p1', gameSeconds: Number.NaN, payload: {} }, reason: 'invalid_game_seconds', ctor: TypeError },
    { op: { kind: 'crop.harvested', entityId: 'p1', gameSeconds: 20, payload: { x: Number.POSITIVE_INFINITY } }, reason: 'non_finite_number', ctor: TypeError },
    { op: { kind: 'crop.harvested', entityId: 'p1', gameSeconds: 20, payload: {}, extra: 1 }, reason: 'unknown_field', ctor: TypeError },
    { op: { kind: 'crop.harvested', entityId: 'p1', gameSeconds: 20, payload: {}, participantPeerIds: ['not_a_peer'] }, reason: 'invalid_participant_peer_ids', ctor: TypeError },
    { op: { kind: 'crop.harvested', entityId: 'p1', gameSeconds: 20, payload: {}, participantPassportIds: [PEER_A] }, reason: 'invalid_participant_passport_ids', ctor: TypeError },
    { op: JSON.parse('{"kind":"crop.harvested","entityId":"p1","gameSeconds":20,"payload":{},"__proto__":{"polluted":true}}'), reason: 'dangerous_property', ctor: TypeError },
  ];

  for (const entry of rejectedOps) {
    assert.throws(
      () => store.appendOperations(regionKey, [validOp2, entry.op], { timestampMs: 8000 }),
      (err) =>
        err instanceof entry.ctor &&
        err.code === 'ERR_INVALID_REGION_OPERATION' &&
        err.reason === entry.reason &&
        err.index === 1 &&
        err.storage === entry.storage,
      `Expected ${entry.reason} for ${JSON.stringify(entry.op)}`
    );
    assert.deepEqual(store.getRegionSnapshot(regionKey), baselineSnap);
    assert.deepEqual(store.checkpointManager.listCheckpoints(regionKey), baselineCheckpoints);
    assert.equal(store.currentWorldRevision, 1);
    assert.equal(store.buildDeltaSyncFrameForPeer(PEER_A).regionPatches.length, 0);
  }
  assert.equal(Object.prototype.polluted, undefined);

  // Sparse array, element getter, payload getter, invalid timestampMs, and cross-world region all reject without side effects.
  let getterHits = 0;
  const sparse = [validOp2, undefined];
  delete sparse[1];
  assert.throws(() => store.appendOperations(regionKey, sparse), TypeError);

  const getterBatch = [validOp2];
  Object.defineProperty(getterBatch, 1, {
    enumerable: true,
    get() {
      getterHits += 1;
      return validOp2;
    },
  });
  assert.throws(() => store.appendOperations(regionKey, getterBatch), TypeError);

  const getterPayloadOp = { kind: 'crop.harvested', entityId: 'p_get', gameSeconds: 21, payload: {} };
  Object.defineProperty(getterPayloadOp.payload, 'count', {
    enumerable: true,
    get() {
      getterHits += 1;
      return 3;
    },
  });
  assert.throws(() => store.appendOperations(regionKey, [validOp2, getterPayloadOp]), TypeError);
  assert.equal(getterHits, 0);

  assert.throws(() => store.appendOperations(regionKey, [validOp2], { timestampMs: Number.NaN }), TypeError);
  assert.throws(() => store.appendOperations(regionKey, [validOp2], { timestampMs: 1e20 }), RangeError);
  assert.throws(
    () => store.appendOperation({ worldId: WORLD_B, domainId: 0, floorId: 0, regionId: 'other' }, validOp2),
    RangeError
  );
  assert.equal(Object.keys(store.getRevisionIndex().entries).length, 1);
  assert.deepEqual(store.getRegionSnapshot(regionKey), baselineSnap);

  // Verify _nextOpSeq stayed identical to the untouched twin store after every single rejected attempt.
  const nextStore = store.appendOperation(regionKey, validOp2, { timestampMs: 9000 });
  const nextTwin = twin.appendOperation(regionKey, validOp2, { timestampMs: 9000 });
  assert.equal(nextStore.operations[0].opId, nextTwin.operations[0].opId);
  assert.equal(nextStore.resultHash, nextTwin.resultHash);
});

test('Optional fields, participant visibility metadata, and legacy world.flag.set aliases round-trip cleanly without leaking metadata', () => {
  const rk = regionSubjectKey({ worldId: WORLD_A, domainId: 1, floorId: 0, regionId: 'whispering_ruins' }, WORLD_A);
  assert.notEqual(rk.ok, false);

  // validateRegionOperation accepts all 13 known kinds and separates participant visibility metadata from operation.
  for (const kind of KNOWN_REGION_OPERATION_KINDS) {
    const payload = kind === 'world.flag.set' ? { flagKey: 'harbor_bell_rung', value: true } : { count: 1 };
    const res = validateRegionOperation(
      {
        opId: `rop_fixed_${kind.replaceAll('.', '_')}`,
        kind,
        entityId: 'flag_harbor_bell',
        actorId: null,
        passportId: null,
        revision: 3,
        gameSeconds: 45,
        payload,
      },
      { worldId: WORLD_A, regionKey: rk }
    );
    assert.equal(res.ok, true, kind);
    assert.equal(res.storage, 'region_delta');
    assert.equal(res.operation.actorId, null);
    assert.equal(res.operation.passportId, null);
  }

  // flagId and omitted value (defaults to true in RegionCheckpointManager) are also accepted for safe flag names.
  assert.equal(
    validateRegionOperation({
      kind: 'world.flag.set',
      entityId: 'flag_expedition_done',
      gameSeconds: 10,
      payload: { flagId: 'w8_expedition_complete', value: true },
    }).ok,
    true
  );
  assert.equal(
    validateRegionOperation({
      kind: 'world.flag.set',
      entityId: 'flag_lantern_lit',
      gameSeconds: 10,
    }).ok,
    true
  );

  // Participant visibility metadata is validated and kept off res.operation.
  const visValidated = validateRegionOperation({
    kind: 'encounter.revealed',
    entityId: 'enc_cache_01',
    actorId: ACTOR_A,
    passportId: PASS_A,
    participantPeerIds: [PEER_A],
    participantPassportIds: [PASS_A],
    redactedForNonParticipants: true,
    gameSeconds: 50,
    payload: { passphrase: 'cinder_remembers' },
  });
  assert.equal(visValidated.ok, true);
  assert.deepEqual(visValidated.participantPeerIds, [PEER_A]);
  assert.deepEqual(visValidated.participantPassportIds, [PASS_A]);
  assert.equal(Object.hasOwn(visValidated.operation, 'participantPeerIds'), false);
  assert.equal(Object.hasOwn(visValidated.operation, 'participantPassportIds'), false);

  // RegionDeltaStore preserves per-peer redaction and shared stateHash continuity.
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 10000 });
  store.subscribePeer({ peerId: PEER_A, passportId: PASS_A, regionKey: rk, priority: 'active' });
  store.subscribePeer({ peerId: PEER_B, passportId: PASS_B, regionKey: rk, priority: 'active' });

  store.appendOperation('hub_grand_freeport', {
    kind: 'world.flag.set',
    entityId: 'flag_i8_harbor_bell',
    gameSeconds: 120,
    payload: { flagKey: 'harbor_bell_rung', value: true },
  });
  assert.equal(store.getRegionSnapshot('hub_grand_freeport').snapshotData.worldFlags.flag_i8_harbor_bell, true);

  store.appendOperation(rk, {
    kind: 'world.flag.set',
    entityId: 'flag_obelisk',
    gameSeconds: 10,
    payload: { flagId: 'obelisk_lit', value: true },
  });
  store.appendOperation(rk, {
    kind: 'encounter.revealed',
    entityId: 'enc_cache_01',
    passportId: PASS_A,
    participantPassportIds: [PASS_A],
    redactedForNonParticipants: true,
    gameSeconds: 14,
    payload: { passphrase: 'cinder_remembers', coords: { x: 12, z: -4 } },
  });

  const frameA = store.buildDeltaSyncFrameForPeer(PEER_A, { autoAdvanceAck: true });
  const frameB = store.buildDeltaSyncFrameForPeer(PEER_B, { autoAdvanceAck: true });
  const opA = frameA.regionPatches[1].operations[0];
  const opB = frameB.regionPatches[1].operations[0];
  assert.equal(opA.payload.passphrase, 'cinder_remembers');
  assert.equal(Object.hasOwn(opA, 'participantPassportIds'), false);
  assert.equal(opB.payload.__redacted, true);
  assert.equal('passphrase' in opB.payload, false);

  const authHash = store.getRegionSnapshot(rk).stateHash;
  assert.equal(
    store.checkpointManager.restoreAndVerifyRegionState({ regionKey: rk, trailingPatches: frameA.regionPatches }).stateHash,
    authHash
  );
  assert.equal(
    store.checkpointManager.restoreAndVerifyRegionState({ regionKey: rk, trailingPatches: frameB.regionPatches }).stateHash,
    authHash
  );
});

test('Registered Wave 8 production custom.* callers continue working while default validateRegionOperation stays strict and historical patches replay untouched', (t) => {
  // Default validateRegionOperation still rejects all custom.* kinds unless explicitly allowed.
  for (const kind of [
    ECOLOGY_REGION_OP_KINDS.SPAWNED,
    'custom.deepwell.floor.reached',
    'custom.status_sync',
    'custom.windmill.gears_tuned',
  ]) {
    const res = validateRegionOperation({ kind, entityId: 'e1', gameSeconds: 5, payload: {} });
    assert.equal(res.ok, false, kind);
    assert.equal(res.reason, 'unsupported_region_operation');
    assert.equal(res.storage, 'world_systems_slice');
  }

  // allowedCustomKinds rejects disguised suffixes and malformed allowlists.
  for (const badAllowlist of [
    null,
    'custom.ok',
    ['custom.'],
    ['terrain.edit'],
    ['custom.status_sync'],
    ['custom.terrain.crater'],
    [42],
  ]) {
    assert.deepEqual(
      validateRegionOperation(
        { kind: 'crop.harvested', entityId: 'e1', gameSeconds: 5, payload: {} },
        { allowedCustomKinds: badAllowlist }
      ),
      { ok: false, reason: 'invalid_options' }
    );
  }

  // Real ApexMonsterEcologyService writes custom.ecology.beast.* into RegionDeltaStore.
  const eco = new ApexMonsterEcologyService({
    worldId: WORLD_A,
    worldSeed: 'TURN19-ECO-SEED',
  });
  eco.regionDeltaStore.subscribePeer({
    peerId: PEER_A,
    passportId: PASS_A,
    regionKey: 'reg_dune_redrock_02',
    priority: 'active',
  });
  const spawned = eco.spawnHuntingBeast({
    monsterId: 'c11_mhb_mon_redrock_ramhorn_drake',
    regionId: 'reg_dune_redrock_02',
    partyPassportIds: [PASS_A],
    gameSeconds: 50,
  });
  assert.equal(spawned.ok, true);
  const tailBreak = eco.applyPartDamage({
    huntInstanceId: spawned.huntInstanceId,
    partSlot: 'tail',
    rawDamage: 40,
    poiseDamage: 140,
    damageType: 'frost',
    passportId: PASS_A,
    gameSeconds: 60,
  });
  assert.equal(tailBreak.partBrokenNow, true);
  const carved = eco.carveDropNode({
    carveNodeId: tailBreak.spawnedPartCarveNode.carveNodeId,
    passportId: PASS_A,
    gameSeconds: 70,
  });
  assert.equal(carved.ok, true);
  const ecoFrame = eco.regionDeltaStore.buildDeltaSyncFrameForPeer(PEER_A, { passportId: PASS_A });
  assert.equal(ecoFrame.regionPatches.length >= 3, true);
  const ecoReplay = eco.regionDeltaStore.checkpointManager.restoreAndVerifyRegionState({
    regionKey: { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'reg_dune_redrock_02' },
    trailingPatches: ecoFrame.regionPatches,
  });
  assert.equal(ecoReplay.stateHash, eco.regionDeltaStore.getRegionSnapshot('reg_dune_redrock_02').stateHash);

  // Real HundredFloorDeepwellService writes custom.deepwell.* into RegionDeltaStore.
  const deepwell = createHundredFloorDeepwellService({ worldSeed: 'CINDER-7042-GORGE', worldId: WORLD_A });
  const shaft = deepwell.getNetworkOverview().sideShafts.find((s) => s.connectFloor === 4);
  assert.ok(shaft);
  assert.equal(deepwell.descendViaFreeportMainHoist({ passportId: PASS_A, targetFloor: 1 }).ok, true);
  assert.equal(deepwell.advanceToFloor({ passportId: PASS_A, targetFloor: 4 }).ok, true);
  assert.equal(deepwell.unlockSideShaftFromInside({ passportId: PASS_A, shaftId: shaft.shaftId }).ok, true);

  // Historical patch with unregistered custom.windmill.gears_tuned still replays via RegionCheckpointManager without rewriting.
  const store = new RegionDeltaStore({ worldId: WORLD_A });
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'old_mill_ward' };
  const baseSnap = createEmptyRegionSnapshotData();
  const baseHash = computeRegionStateHash({ regionKey, epoch: 0, revision: 0, snapshotData: baseSnap });
  const legacyOp = Object.freeze({
    opId: 'rop_legacy_windmill_01',
    kind: 'custom.windmill.gears_tuned',
    entityId: 'windmill_north',
    actorId: ACTOR_A,
    revision: 1,
    gameSeconds: 85,
    payload: Object.freeze({ rpm: 24 }),
  });
  const nextSnap = applyRegionOperationToSnapshot(baseSnap, legacyOp);
  const resultHash = computeRegionStateHash({ regionKey, epoch: 0, revision: 1, snapshotData: nextSnap });
  const legacyPatch = Object.freeze({
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    regionId: 'old_mill_ward',
    epoch: 0,
    baseHash,
    fromRevision: 0,
    toRevision: 1,
    operations: Object.freeze([legacyOp]),
    resultHash,
  });
  const restored = store.checkpointManager.restoreAndVerifyRegionState({
    regionKey,
    trailingPatches: [legacyPatch],
  });
  assert.equal(restored.revision, 1);
  assert.equal(restored.stateHash, resultHash);
  assert.equal(restored.snapshotData.customEntities['custom.windmill.gears_tuned:windmill_north'].rpm, 24);
  assert.equal(legacyPatch.operations[0].kind, 'custom.windmill.gears_tuned');

  // Sparse status state stays in the WorldSystems slice snapshot rather than RegionDeltaStore.
  const heroKey = subjectKey({ worldId: WORLD_A, kind: 'actor', id: ACTOR_A });
  const heroSubj = subject({ worldId: WORLD_A, kind: 'actor', id: ACTOR_A, tags: ['actor'], values: {} });
  const heroRegion = regionSubjectKey({ worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'hearth_inn' }, WORLD_A);
  const ws = createWorldSystems({
    worldId: WORLD_A,
    authority: 'solo',
    subjects: (k) => (k === heroKey ? heroSubj : null),
    neighbors: () => [],
    regionOf: (k) => (k === heroKey ? heroRegion.encoded : null),
    environment: () =>
      sampleEnvironment({
        position: { x: 0, y: 0, z: 0 },
        climate01: 0.2,
        hour: 22,
        weather: 'clear',
        shelter: 0,
        wind: { x: 0, z: 0 },
        heatSources: [],
      }),
  });
  t.after(() => ws.dispose());

  ws.accept(
    worldFact({
      eventId: 'ev_meal_19b',
      type: 'meal.consumed',
      actorId: ACTOR_A,
      sourceKey: subjectKey({ worldId: WORLD_A, kind: 'item', id: 'inst_stew_19b' }),
      targetKey: heroKey,
      gameSec: 100,
      payload: {
        commandId: 'cmd_meal_19b',
        dishUid: 'inst_stew_19b',
        recipeId: 'recipe_hearth_stew',
        remaining: 0,
        revision: 1,
        returnItemId: null,
        tableId: null,
        temperature: 'warm',
      },
    })
  );
  assert.equal(ws.advance(makeFrame(100)).ok, true);

  const rawSnapshot = JSON.parse(JSON.stringify(ws.snapshot()));
  const beforeSnapshotJson = JSON.stringify(rawSnapshot);
  assert.equal(rawSnapshot.version, WORLD_SYSTEMS_VERSION);
  assert.equal(validateWorldSystemsSnapshot(rawSnapshot, { worldId: WORLD_A }).ok, true);
  assert.deepEqual(rawSnapshot.regions[heroRegion.encoded], [heroKey]);
  assert.equal(subjectRegionKey(heroRegion.key, WORLD_A).encoded, heroRegion.encoded);
  assert.equal(subjectRegionKey(heroKey, WORLD_A), null);

  const wsRestored = createWorldSystems({ worldId: WORLD_A, authority: 'solo' });
  t.after(() => wsRestored.dispose());
  const staged = wsRestored.prepare(rawSnapshot);
  assert.equal(staged.ok !== false, true);
  assert.deepEqual(staged.apply(), { ok: true });
  assert.equal(JSON.stringify(rawSnapshot), beforeSnapshotJson);
  assert.equal(wsRestored.snapshot().rows.some((r) => r.effectId === 'actor.warmth'), true);
  assert.equal(store.getRegionSnapshot(regionKey), null);
});

test('RareEncounterEngine world.flag.set provenance metadata passes RegionDeltaStore while default validateRegionOperation stays strict', () => {
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'sunken_harbor' };
  const provenancePayload = {
    flagKey: 'sunken_cedar_lute_crafted',
    value: true,
    opportunityId: 'enc_opp_harbor_01',
    templateId: 'tpl_sunken_lute',
    solutionId: 'sol_restore_lute',
    mutationId: 'mut_luthier_flag',
    summaryZh: '港湾诞生雪松沉木鲁特琴。',
  };
  const encounterFlagOp = {
    kind: 'world.flag.set',
    entityId: 'flag_sunken_lute_crafted',
    actorId: ACTOR_A,
    passportId: PASS_A,
    gameSeconds: 300,
    payload: provenancePayload,
  };

  // Bare default validateRegionOperation remains strict and rejects extra world.flag.set keys.
  assert.deepEqual(validateRegionOperation(encounterFlagOp), {
    ok: false,
    reason: 'disguised_world_flag',
    storage: 'world_systems_slice',
  });

  // allowedWorldFlagMetadataKeys validates allowlist shape, reserved/dangerous keys, and disguised names.
  for (const badAllowlist of [
    null,
    'summaryZh',
    [''],
    ['   '],
    [' summaryZh'],
    ['summaryZh '],
    [42],
    ['__proto__'],
    ['constructor'],
    ['prototype'],
    ['value'],
    ['flagKey'],
    ['flagId'],
    ['terrain'],
    ['voxels'],
    ['status'],
    ['surface'],
    ['terrain.crater'],
    ['status_sync'],
    ['[world]'],
  ]) {
    assert.deepEqual(
      validateRegionOperation(
        { kind: 'world.flag.set', entityId: 'flag_ok', gameSeconds: 1, payload: { value: true } },
        { allowedWorldFlagMetadataKeys: badAllowlist }
      ),
      { ok: false, reason: 'invalid_options' }
    );
  }

  let getterHits = 0;
  const getterAllowlist = [];
  Object.defineProperty(getterAllowlist, 0, {
    enumerable: true,
    get() {
      getterHits += 1;
      return 'summaryZh';
    },
  });
  assert.deepEqual(
    validateRegionOperation(
      { kind: 'world.flag.set', entityId: 'flag_ok', gameSeconds: 1, payload: { value: true } },
      { allowedWorldFlagMetadataKeys: getterAllowlist }
    ),
    { ok: false, reason: 'invalid_options' }
  );
  assert.equal(getterHits, 0);

  // RegionDeltaStore accepts the shipped 5-key RareEncounterEngine provenance metadata verbatim.
  const store = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 20000 });
  const patch = store.appendOperation(regionKey, encounterFlagOp);
  assert.equal(patch.toRevision, 1);
  assert.deepEqual(patch.operations[0].payload, provenancePayload);
  const baselineSnap = store.getRegionSnapshot(regionKey);
  assert.equal(baselineSnap.snapshotData.worldFlags.flag_sunken_lute_crafted, true);

  // RegionDeltaStore rejects non-string/blank/undefined metadata values and any extra or disguised keys.
  const badPayloads = [
    { payload: { ...provenancePayload, summaryZh: { text: 'nested' } }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: ['array'] }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: 42 }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: true }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: null }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: '' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: '   ' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, summaryZh: undefined }, reason: 'invalid_json', ctor: TypeError },
    { payload: { ...provenancePayload, mutationId: null }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, opportunityId: '' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, terrain: 'flat' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, voxels: [1, 2] }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, status: 'warm' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, surface: 'oil' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, unknownKey: 'extra' }, reason: 'disguised_world_flag', ctor: RangeError },
    { payload: { ...provenancePayload, 'status.warmth': 'x' }, reason: 'disguised_world_flag', ctor: RangeError },
  ];

  for (const entry of badPayloads) {
    assert.throws(
      () => store.appendOperation(regionKey, { ...encounterFlagOp, gameSeconds: 301, payload: entry.payload }),
      (err) => err instanceof entry.ctor && err.code === 'ERR_INVALID_REGION_OPERATION' && err.reason === entry.reason
    );
  }
  assert.deepEqual(store.getRegionSnapshot(regionKey), baselineSnap);
});

test('RegionSubscriptionManager.recordOperation shares RegionDeltaStore pre-validation and stages writes atomically', () => {
  const regionKey = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'meadow_atomic' };
  const token = formatRegionKey(regionKey, WORLD_A);
  let appendCalls = 0;
  let appendMode = 'accept';
  const stubStore = {
    appendOperation(rk, op) {
      appendCalls += 1;
      if (appendMode === 'throw') {
        throw new Error('store write failed');
      }
      if (appendMode === 'ok_false') {
        return { ok: false, reason: 'rejected' };
      }
      if (appendMode === 'null') {
        return null;
      }
      if (appendMode === 'undefined') {
        return undefined;
      }
      if (appendMode === 'false') {
        return false;
      }
      return { ok: true, regionKey: rk, opId: op.opId };
    },
  };

  const mgr = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: stubStore });
  const twin = new RegionSubscriptionManager({ worldId: WORLD_A });

  // Omitted/blank/non-string kind and invalid operations fail pre-validation before bucket creation or external store call.
  const preValidationRejects = [
    [regionKey, null],
    [regionKey, {}],
    [regionKey, { kind: undefined, entityId: 'e1' }],
    [regionKey, { kind: '', entityId: 'e1' }],
    [regionKey, { kind: '   ', entityId: 'e1' }],
    [regionKey, { kind: null, entityId: 'e1' }],
    [regionKey, { kind: 123, entityId: 'e1' }],
    [regionKey, { kind: 'custom.mutation', entityId: 'e1', payload: {} }],
    [regionKey, { kind: 'custom.windmill.gears_tuned', entityId: 'wm1', payload: { rpm: 12 } }],
    [regionKey, { kind: 'world.flag.set', entityId: 'status.warmth', payload: { value: true } }],
    [regionKey, { kind: 'world.flag.set', entityId: 'flag_ok', payload: { value: 'yes' } }],
    [regionKey, { kind: 'crop.harvested', entityId: 'e1', gameSeconds: -1, payload: {} }],
    [regionKey, { kind: 'crop.harvested', entityId: 'e1', gameSeconds: Number.NaN, payload: {} }],
    [regionKey, { kind: 'crop.harvested', entityId: 'e1', payload: { count: Number.POSITIVE_INFINITY } }],
    [{ worldId: WORLD_B, domainId: 0, floorId: 0, regionId: 'other' }, { kind: 'crop.harvested', entityId: 'e1', payload: {} }],
  ];
  for (const [rk, spec] of preValidationRejects) {
    assert.equal(mgr.recordOperation(rk, spec), null, `Expected reject for ${JSON.stringify(spec)}`);
    assert.equal(mgr._regions.size, 0);
    assert.equal(mgr._opCounter, 0);
    assert.equal(mgr.getRegionStateSnapshot(rk), null);
    assert.deepEqual(mgr.exportRevisionIndex().entries, {});
    assert.deepEqual(mgr.flushPendingPatches(), []);
  }
  assert.equal(appendCalls, 0);

  // Without an external store, omitted kind and unregistered custom.mutation are also rejected atomically.
  assert.equal(twin.recordOperation(regionKey, { entityId: 'e1' }), null);
  assert.equal(twin.recordOperation(regionKey, { kind: 'custom.mutation', entityId: 'e1' }), null);
  assert.equal(twin._regions.size, 0);
  assert.equal(twin._opCounter, 0);

  // External store rejection on a fresh region leaves zero bucket, counter, or pending op mutation.
  const validCrop = { kind: 'crop.harvested', entityId: 'wheat_01', actorId: ACTOR_A, passportId: PASS_A, gameSeconds: 12, payload: { count: 3 } };
  for (const mode of ['ok_false', 'null', 'undefined', 'false', 'throw']) {
    appendMode = mode;
    assert.equal(mgr.recordOperation(regionKey, validCrop), null, `Expected reject for external mode ${mode}`);
    assert.equal(mgr._regions.has(token), false);
    assert.equal(mgr._regions.size, 0);
    assert.equal(mgr._opCounter, 0);
    assert.equal(mgr.getRegionStateSnapshot(regionKey), null);
    assert.deepEqual(mgr.flushPendingPatches(), []);
  }
  assert.equal(appendCalls, 5);

  // First accepted write matches untouched twin manager (proving counter and revision never drifted).
  appendMode = 'accept';
  const committed = mgr.recordOperation(regionKey, validCrop);
  const twinCommitted = twin.recordOperation(regionKey, validCrop);
  assert.ok(committed);
  assert.equal(committed.opId, twinCommitted.opId);
  assert.equal(committed.revision, 1);
  assert.equal(mgr._opCounter, 1);

  // Registered legacy custom.* kind and 5-key world.flag.set provenance metadata remain accepted.
  const legacyOp = mgr.recordOperation(regionKey, {
    kind: 'custom.deepwell.mechanism.resolved',
    entityId: 'mech_01',
    actorId: ACTOR_A,
    gameSeconds: 15,
    payload: { solved: true },
  });
  assert.ok(legacyOp);
  assert.equal(legacyOp.revision, 2);

  const flagOp = mgr.recordOperation(regionKey, {
    kind: 'world.flag.set',
    entityId: 'flag_harbor_lit',
    actorId: ACTOR_A,
    gameSeconds: 18,
    payload: {
      flagKey: 'harbor_lit',
      value: true,
      opportunityId: 'opp_1',
      templateId: 'tpl_1',
      solutionId: 'sol_1',
      mutationId: 'mut_1',
      summaryZh: '灯塔已重新点亮。',
    },
  });
  assert.ok(flagOp);
  assert.equal(flagOp.revision, 3);

  const snapshotBucket = () => {
    const b = mgr._regions.get(token);
    return {
      revision: b.revision,
      stateHash: b.stateHash,
      updatedAtUtc: b.updatedAtUtc,
      entities: structuredClone(b.entities),
      flags: structuredClone(b.flags),
      pendingOps: structuredClone(b.pendingOps),
      pendingBaseRevision: b.pendingBaseRevision,
      pendingBaseHash: b.pendingBaseHash,
      opCounter: mgr._opCounter,
    };
  };

  // External store rejection on an existing bucket with pending ops leaves every field intact.
  const beforePendingReject = snapshotBucket();
  appendMode = 'ok_false';
  assert.equal(
    mgr.recordOperation(regionKey, { kind: 'plot.object.removed', entityId: 'wheat_01', gameSeconds: 20 }),
    null
  );
  appendMode = 'throw';
  assert.equal(
    mgr.recordOperation(regionKey, { kind: 'world.flag.set', entityId: 'flag_harbor_lit', gameSeconds: 21, payload: { value: false } }),
    null
  );
  appendMode = 'null';
  assert.equal(
    mgr.recordOperation(regionKey, { kind: 'crop.harvested', entityId: 'wheat_02', gameSeconds: 22, payload: { count: 1 } }),
    null
  );
  assert.deepEqual(snapshotBucket(), beforePendingReject);

  // Flush pending ops, then verify rejection with empty pendingOps also leaves base revision/hash untouched.
  assert.equal(mgr.flushPendingPatches().length, 1);
  const bucket = mgr._regions.get(token);
  bucket.pendingBaseRevision = 0;
  bucket.pendingBaseHash = 'sentinel_base_hash';
  const beforeEmptyPendingReject = snapshotBucket();
  appendMode = 'ok_false';
  assert.equal(
    mgr.recordOperation(regionKey, { kind: 'crop.harvested', entityId: 'wheat_03', gameSeconds: 25, payload: { count: 4 } }),
    null
  );
  assert.deepEqual(snapshotBucket(), beforeEmptyPendingReject);

  // Real RegionDeltaStore with mismatched worldId throws during appendOperation and leaves manager untouched.
  const wrongWorldStore = new RegionDeltaStore({ worldId: WORLD_B });
  const mgrReal = new RegionSubscriptionManager({ worldId: WORLD_A, externalRegionDeltaStore: wrongWorldStore });
  assert.equal(mgrReal.recordOperation(regionKey, validCrop), null);
  assert.equal(mgrReal._regions.size, 0);
  assert.equal(mgrReal._opCounter, 0);
  assert.deepEqual(wrongWorldStore.getRevisionIndex().entries, {});
});

test('HostAuthoritativeSession rejects invalid or failed region ops atomically without broadcasting', async (t) => {
  const realStore = new RegionDeltaStore({ worldId: WORLD_A, nowMs: () => 50000 });
  let storeMode = 'delegate';
  let delegateCalls = 0;
  const wrappedStore = {
    appendOperation(rk, op) {
      delegateCalls += 1;
      if (storeMode === 'throw') throw new Error('injected failure');
      if (storeMode === 'ok_false') return { ok: false };
      if (storeMode === 'null') return null;
      return realStore.appendOperation(rk, op);
    },
  };

  const sentPackets = [];
  const transport = {
    localPeerId: PEER_A,
    impairment: {},
    state: 'HANDSHAKING',
    onMessage() {
      return () => {};
    },
    onTransportReconnected() {
      return () => {};
    },
    notifySessionPhase(next) {
      this.state = next;
    },
    getMetrics() {
      return {};
    },
    send(packet) {
      sentPackets.push(packet);
      return 1;
    },
  };

  const host = new HostAuthoritativeSession({
    transport,
    localPeerId: PEER_A,
    localActorId: ACTOR_A,
    profileId: createProfileId({ deterministicSeed: 'turn19-wp19b2-prof' }),
    passportId: PASS_A,
    worldDescriptor: { worldId: WORLD_A },
    regionDeltaStore: wrappedStore,
  });
  t.after(async () => {
    await host.dispose();
  });

  const roomId = createRoomId({ deterministicSeed: 'turn19-wp19b2-room' });
  await host.joinRoom(roomId, { role: 'host', regionId: 'hub_atomic_test' });

  const emittedFrames = [];
  host.onSyncFrame((frame) => emittedFrames.push(frame));
  sentPackets.length = 0;

  const targetRegion = { worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'meadow_host_atomic' };
  const targetToken = formatRegionKey(targetRegion, WORLD_A);
  const captureState = () => {
    const bucket = host.regionSubscriptionManager._regions.get(targetToken) || null;
    return {
      serverRevision: host.serverRevision,
      lastFrameSeq: host.lastFrameSeq,
      bucketCount: host.regionSubscriptionManager._regions.size,
      hasTargetBucket: bucket !== null,
      targetSnapshot: host.regionSubscriptionManager.getRegionStateSnapshot(targetRegion),
      targetPendingOps: bucket ? structuredClone(bucket.pendingOps) : null,
      targetPendingBaseRevision: bucket ? bucket.pendingBaseRevision : null,
      targetPendingBaseHash: bucket ? bucket.pendingBaseHash : null,
      opCounter: host.regionSubscriptionManager._opCounter,
      storeIndex: realStore.getRevisionIndex(),
      sentCount: sentPackets.length,
      frameCount: emittedFrames.length,
    };
  };

  const baseline = captureState();

  // Omitted, blank, and non-string kind return INVALID_COMMAND without mutating state or calling store.
  for (const payload of [
    { regionKey: targetRegion, entityId: 'e1' },
    { regionKey: targetRegion, kind: '', entityId: 'e1' },
    { regionKey: targetRegion, kind: '   ', entityId: 'e1' },
    { regionKey: targetRegion, kind: 42, entityId: 'e1' },
  ]) {
    const res = await host.submitCommand('world/region_op', payload);
    assert.equal(res.ok, false);
    assert.equal(res.code, 'INVALID_COMMAND');
    assert.deepEqual(captureState(), baseline);
  }
  assert.equal(delegateCalls, 0);

  // Unregistered custom.mutation and disguised world.flag.set fail cleanly before mutating or calling store.
  for (const payload of [
    { regionKey: targetRegion, kind: 'custom.mutation', entityId: 'e1', payload: {} },
    { regionKey: targetRegion, kind: 'custom.windmill.gears_tuned', entityId: 'wm1', payload: { rpm: 10 } },
    { regionKey: targetRegion, kind: 'world.flag.set', entityId: 'status.warmth', payload: { value: true } },
  ]) {
    const res = await host.submitCommand('world/region_op', payload);
    assert.equal(res.ok, false);
    assert.equal(res.code, 'BLOCKED');
    assert.deepEqual(captureState(), baseline);
  }
  assert.equal(delegateCalls, 0);

  // External store rejection leaves zero bucket, revision, counter, or sync frame mutation for both command and direct host call.
  for (const mode of ['ok_false', 'null', 'throw']) {
    storeMode = mode;
    const cmdRes = await host.submitCommand('world/region_op', {
      regionKey: targetRegion,
      kind: 'crop.harvested',
      entityId: 'barley_01',
      payload: { count: 2 },
    });
    assert.equal(cmdRes.ok, false);
    assert.equal(cmdRes.code, 'BLOCKED');
    assert.deepEqual(captureState(), baseline);

    const directRes = host.recordRegionOperation(targetRegion, {
      kind: 'crop.harvested',
      entityId: 'barley_02',
      actorId: ACTOR_A,
      payload: { count: 1 },
    });
    assert.equal(directRes, null);
    assert.deepEqual(captureState(), baseline);
  }
  assert.equal(delegateCalls, 6);

  // Valid write succeeds once external store accepts, then a subsequent rejected write leaves the existing bucket intact.
  storeMode = 'delegate';
  const okRes = await host.submitCommand('world/region_op', {
    regionKey: targetRegion,
    kind: 'crop.harvested',
    entityId: 'barley_01',
    payload: { count: 2 },
  });
  assert.equal(okRes.ok, true);
  assert.equal(okRes.data.revision, 1);
  assert.equal(host.serverRevision, baseline.serverRevision + 1);
  assert.equal(host.regionSubscriptionManager.getRegionStateSnapshot(targetRegion).revision, 1);
  assert.equal(realStore.getRegionSnapshot(targetRegion).revision, 1);
  assert.equal(emittedFrames.length, 1);

  const afterOk = captureState();
  storeMode = 'throw';
  const failedSecond = await host.submitCommand('world/region_op', {
    regionKey: targetRegion,
    kind: 'plot.object.removed',
    entityId: 'barley_01',
  });
  assert.equal(failedSecond.ok, false);
  assert.equal(failedSecond.code, 'BLOCKED');
  assert.deepEqual(captureState(), afterOk);
  assert.deepEqual(host.regionSubscriptionManager.flushPendingPatches(), []);
});
