/**
 * @file tests/turn21-growth-slice.test.js
 * Turn 21 WP-21W verification suite:
 * - Export budget audit across SeedSession (0 new), SessionServices (1 new), GrowthSlice (5 exact).
 * - Optional `worldPorts.seed.growth` strict config validation, dependency gating (no silent
 *   enabling), standalone `professions`/`motion`, borrowed `worldPorts.growthPorts`, and legacy
 *   `profileDigest` + `seedState` whitelist invariance.
 * - `computeGrowthRulesDigest` determinism and exclusion of presentation/trace/functions/ports.
 * - `validateGrowthSnapshot` and `assertSafeGrowthState` (including WP-21P `ProfessionProgress`
 *   integration, forbidden persisted keys, active/dormant bidirectional cross-check, unloaded !=
 *   dead, tombstones, forged upgrades, dangling receipts, capacity caps, retention, and expansion
 *   dependency preflight).
 * - `SessionServices` slice ordering (strictly between `seedState` and `atomicWorld`), atomic
 *   rollback on downstream failure, cross-world sibling rejection, empty-delta omission, and
 *   `priorServices.growth` residue cleanup (while preserving future-version rejection).
 * - `attachGrowthRuntime` lifecycle with injected adapters: `prepareCatalog` -> `prepareRestore`
 *   -> `apply` -> swap -> `commit` -> old `dispose`, sync/async fault isolation, `park`, rebind,
 *   non-solo isolation, and idempotent double `dispose`.
 * - Room admission isolation (solo-only writes, host/join rejection for authoritative growth,
 *   motion-only & cross-world guest parking allowed, zero descriptor/capability pollution) and
 *   `SeedSession.raidOptions` `chooseIntent` handoff into WP-21G `RoomEffects.raidHooks`.
 */

import test from 'node:test';
import assert from 'node:assert/strict';

import * as SeedSessionMod from '../src/app/SeedSession.js';
import * as SessionServicesMod from '../src/app/SessionServices.js';
import * as GrowthSliceMod from '../src/save/slices/GrowthSlice.js';

import { createSeedSession } from '../src/app/SeedSession.js';
import { FamilyRuntime } from '../src/app/FamilyRuntime.js';
import { WildernessStream } from '../src/app/WildernessStream.js';
import { createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import {
  attachGrowthRuntime,
  attachSeedSession,
  captureServices,
  restoreServices,
} from '../src/app/SessionServices.js';
import {
  assertSafeGrowthState,
  computeGrowthRulesDigest,
  createGrowthSlice,
  validateGrowthSnapshot,
} from '../src/save/slices/GrowthSlice.js';
import { createSeedStateSlice } from '../src/save/slices/SeedStateSlice.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { createProfessionProgress } from '../src/domain/professions/ProfessionProgress.js';
import { RoomEffects } from '../src/network/routes/RoomEffects.js';
import { chooseIntent } from '../src/ai/DecisionPolicy.js';
import { subjectKey } from '../src/domain/world/WorldContext.js';
import {
  createActorId,
  createPassportId,
  createRoomId,
  createWorldId,
} from '../src/core/IdentityIds.js';
import { WorldClock } from '../src/time/WorldClock.js';
import { InventoryService } from '../src/domain/inventory/InventoryService.js';
import { advancePressure } from '../src/domain/world/DormantRegion.js';
import { regionSubjectKey } from '../src/world/regions/RegionSubjectKey.js';

const WORLD_A = createWorldId({ deterministicSeed: 'wp21w_world_a' });
const WORLD_B = createWorldId({ deterministicSeed: 'wp21w_world_b' });
const ACTOR_1 = createActorId({ deterministicSeed: 'wp21w_actor_1' });
const ACTOR_2 = createActorId({ deterministicSeed: 'wp21w_actor_2' });
const ACTOR_3 = createActorId({ deterministicSeed: 'wp21w_actor_3' });
const ACTOR_DEAD = createActorId({ deterministicSeed: 'wp21w_actor_dead' });
const ACTOR_WILD = createActorId({ deterministicSeed: 'wp21w_actor_wild' });
const HERO_ID = createActorId({ deterministicSeed: 'wp21w_hero' });
const PASS_1 = createPassportId({ deterministicSeed: 'wp21w_pass_1' });
const ROOM_1 = createRoomId({ deterministicSeed: 'wp21w_room_1' });
const ROOM_2 = createRoomId({ deterministicSeed: 'wp21w_room_2' });

const BASE_RULES = Object.freeze({
  version: 1,
  policyVersion: 1,
  poolVersion: 1,
  authorities: { roles: true, expansion: true, evolution: true, professions: true },
  catalog: ['boarfolk', 'dragonkin', 'lizardfolk'],
});
const BASE_DIGEST = computeGrowthRulesDigest(BASE_RULES).digest;

function clone(v) {
  return JSON.parse(JSON.stringify(v));
}

function makeCampEntry(day, demand, eaterCount = 2) {
  const stepped = advancePressure({
    kind: 'camp',
    fromDay: day,
    toDay: day,
    value: { demand, maxDemand: eaterCount * 5, eaterCount, livingCount: eaterCount },
  });
  assert.notEqual(stepped.ok, false, stepped.reason);
  return stepped;
}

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

function sortMembers(list) {
  return list.slice().sort((a, b) => {
    const ca = a.campId ? `camp:${a.campId}` : a.siteId ? `site:${a.siteId}` : `other:${a.ownerKind ?? ''}`;
    const cb = b.campId ? `camp:${b.campId}` : b.siteId ? `site:${b.siteId}` : `other:${b.ownerKind ?? ''}`;
    const cmp = compareCodePoint(ca, cb);
    return cmp !== 0 ? cmp : compareCodePoint(a.actorId, b.actorId);
  });
}

function makeBaseSnapshot(overrides = {}) {
  return {
    version: 1,
    worldId: WORLD_A,
    generatorVersion: 2,
    rulesDigest: BASE_DIGEST,
    policy: { version: 1, policyVersion: 1, poolVersion: 1, expansion: true },
    members: [],
    professions: { subjects: [], legacyBaselines: [] },
    receipts: { entries: [], compactedFloors: [] },
    ...overrides,
  };
}

function makeGame(t, overrides = {}) {
  const clock = new WorldClock();
  const game = {
    activeWorldId: WORLD_A,
    generatorVersion: 2,
    worldClock: clock,
    worldPorts: {},
    ...overrides,
  };
  if (overrides.withInventory) {
    game.inventoryService = new InventoryService();
  }
  t.after(() => {
    if (game.growthRuntime && !game.growthRuntime.disposed) {
      game.growthRuntime.dispose();
    }
    if (game.seedSession && !game.seedSession.disposed) {
      game.seedSession.dispose();
    }
  });
  return game;
}

function makeRuntimeAdapter(opts = {}) {
  const worldId = opts.worldId ?? WORLD_A;
  const generatorVersion = opts.generatorVersion ?? 2;
  const rulesDigest = Object.prototype.hasOwnProperty.call(opts, 'rulesDigest') ? opts.rulesDigest : BASE_DIGEST;
  let authority = opts.authority ?? 'solo';
  let state = opts.initialState ? clone(opts.initialState) : null;
  let disposed = false;
  let disposeCount = 0;
  let commitCount = 0;
  let rollbackCount = 0;
  let catalogRollbackCount = 0;
  const log = [];

  const runtime = {
    worldId,
    generatorVersion,
    rulesDigest,
    log,
    get authority() { return authority; },
    set authority(v) { authority = v; },
    get disposed() { return disposed; },
    get disposeCount() { return disposeCount; },
    get commitCount() { return commitCount; },
    get rollbackCount() { return rollbackCount; },
    get catalogRollbackCount() { return catalogRollbackCount; },
    getState() { return state; },
    setState(next) { state = next ? clone(next) : null; },
    hasDelta() {
      if (opts.hasDeltaFn) return opts.hasDeltaFn(state);
      return state !== null;
    },
    capture() {
      log.push('capture');
      if (opts.captureFn) return opts.captureFn(state);
      return state ? clone(state) : null;
    },
    prepareRestore(snap, ctx) {
      log.push(['prepareRestore', snap === null ? null : snap.worldId, ctx?.phaseOrder?.[0] ?? null]);
      if (opts.prepareFn) return opts.prepareFn(snap, ctx);
      const prev = state ? clone(state) : null;
      const next = snap ? clone(snap) : null;
      let applied = false;
      let committed = false;
      return {
        ok: true,
        apply() {
          log.push('apply');
          if (opts.applyFn) {
            const res = opts.applyFn(next, prev);
            if (res !== undefined) return res;
          }
          state = next;
          applied = true;
          return { ok: true };
        },
        rollback() {
          log.push('rollback');
          rollbackCount += 1;
          if (applied && !committed) state = prev;
          applied = false;
          if (opts.rollbackFn) return opts.rollbackFn();
          return { ok: true };
        },
        commit() {
          log.push('commit');
          committed = true;
          commitCount += 1;
          if (opts.commitFn) opts.commitFn(state);
        },
      };
    },
    dispose() {
      log.push('dispose');
      disposeCount += 1;
      disposed = true;
    },
  };

  if (opts.withCatalog) {
    runtime.prepareCatalog = (snap, ctx) => {
      log.push(['prepareCatalog', snap?.worldId ?? null]);
      if (opts.catalogFn) return opts.catalogFn(snap, ctx);
      return {
        ok: true,
        rollback() {
          log.push('catalogRollback');
          catalogRollbackCount += 1;
        },
      };
    };
  }
  return runtime;
}

function makeUnifiedWorldFixture() {
  return {
    version: 1,
    wild: {
      active: {
        schemaVersion: 1,
        data: {
          camps: [
            {
              spawn: { campId: 'camp_north', biomeId: 'swamp' },
              actors: [
                { actorId: ACTOR_1, alive: true },
                { actorId: ACTOR_DEAD, alive: false },
              ],
              appearances: [
                { actorId: ACTOR_1, speciesId: 'dragonkin', tier: 2, biomeId: 'highland' },
                { actorId: ACTOR_DEAD, speciesId: 'goblin', tier: 4, biomeId: 'swamp' },
              ],
            },
          ],
          lords: [{ family: 'goblin', owner: ACTOR_DEAD }],
        },
      },
      dormant: [
        [
          'camp_south',
          {
            schemaVersion: 1,
            data: {
              camps: [
                {
                  spawn: { campId: 'camp_south', biomeId: 'hills' },
                  actors: [{ actorId: ACTOR_2, alive: true }],
                  appearances: [{ actorId: ACTOR_2, speciesId: 'boarfolk', tier: 1, biomeId: 'hills' }],
                },
              ],
              lords: [],
            },
          },
        ],
      ],
      population: {
        version: 1,
        wild: {
          schemaVersion: 1,
          data: {
            sites: [
              {
                site: { id: 'site_pond', habitatId: 'pond' },
                members: [
                  { actorId: ACTOR_WILD, alive: true, look: { speciesId: 'frog', tier: 0 } },
                ],
              },
            ],
          },
        },
        domestic: {
          schemaVersion: 1,
          day: 0,
          simMs: 0,
          seen: [],
          records: [],
        },
      },
    },
  };
}

function makeDecisionInput(worldId, rollFn) {
  return {
    self: {
      key: subjectKey({ worldId, kind: 'actor', id: ACTOR_1 }),
      kind: 'actor',
      tags: ['combatant'],
      values: { intelligence: 12, morale: 0.7, boldness: 0.6 },
    },
    known: [],
    frame: {
      worldId,
      gameSec: 120,
      day: 1,
      hour: 12,
      phase: 'noon',
      tick: 5,
      simMs: 5000,
    },
    candidates: [
      { id: 'cand_a', verb: 'attack', targetKey: subjectKey({ worldId, kind: 'actor', id: ACTOR_2 }), score: 10, features: {} },
      { id: 'cand_b', verb: 'attack', targetKey: subjectKey({ worldId, kind: 'actor', id: ACTOR_3 }), score: 10, features: {} },
    ],
    roll: rollFn,
  };
}

function makeHostRoom(worldId, roomId, worldEffectsOptions) {
  const room = {
    role: 'host',
    roomId,
    _disposed: false,
    worldDescriptor: { worldId, generatorVersion: 2 },
    protocolCapabilities: { supportedFeatureIds: ['world_effects_v1'] },
    get worldEffectsStatus() {
      return { epoch: room._effects?.epoch ?? null };
    },
    _effects: null,
  };
  room._effects = new RoomEffects(room, worldEffectsOptions);
  return room;
}

test('export budget matches WP-21W contract exactly', () => {
  assert.deepEqual(Object.keys(SeedSessionMod).sort(), ['createSeedSession']);
  assert.deepEqual(Object.keys(SessionServicesMod).sort(), [
    'attachGrowthRuntime',
    'attachSeedSession',
    'attachWorldConsequences',
    'attachWorldSystems',
    'captureServices',
    'connectAtomicWorld',
    'restoreServices',
  ]);
  assert.deepEqual(Object.keys(GrowthSliceMod).sort(), [
    'assertSafeGrowthState',
    'attachGrowthRuntime',
    'computeGrowthRulesDigest',
    'createGrowthSlice',
    'validateGrowthSnapshot',
  ]);
});

test('seed.growth strict config, dependency gating, growthPorts borrow, and legacy profileDigest invariance', (t) => {
  const gBase = makeGame(t, { worldPorts: { seed: { ecology: true } } });
  const sOmit = createSeedSession(gBase, { world: { generatorVersion: 2 } });
  assert.equal(sOmit.ok, true, sOmit.reason);
  assert.equal(sOmit.growth, null);
  assert.equal(Object.hasOwn(sOmit.seed, 'growth'), false);
  assert.equal(Object.hasOwn(sOmit.capabilities, 'growth'), false);
  assert.equal(sOmit.growthPorts, null);

  const sFalse = createSeedSession(gBase, { world: { generatorVersion: 2 }, seed: { ecology: true, growth: false } });
  assert.equal(sFalse.ok, true);
  assert.equal(sFalse.growth, false);
  assert.equal(sFalse.seed.growth, false);
  assert.equal(sFalse.profileDigest, sOmit.profileDigest);

  const borrowedPorts = { residentProfessions: { query: () => null }, professionProgress: { read: () => null } };
  const sFull = createSeedSession(gBase, {
    world: { generatorVersion: 2 },
    seed: {
      ecology: true,
      growth: { version: 1, roles: true, expansion: true, evolution: true, professions: true, motion: true },
    },
    growthPorts: borrowedPorts,
    growthRules: BASE_RULES,
  });
  assert.equal(sFull.ok, true, sFull.reason);
  assert.equal(sFull.profileDigest, sOmit.profileDigest);
  assert.equal(sFull.growthRulesDigest, BASE_DIGEST);
  assert.equal(sFull.growth.enabled, true);
  assert.equal(sFull.growth.roles, true);
  assert.equal(sFull.growth.expansion, true);
  assert.equal(sFull.growth.evolution, true);
  assert.equal(sFull.growth.professions, true);
  assert.equal(sFull.growth.motion, true);
  assert.equal(sFull.growth.crossSpeciesReady, true);
  assert.equal(sFull.growth.diagnostics.length, 0);
  assert.equal(sFull.growthPorts, borrowedPorts);
  assert.equal(sFull.ports.growthPorts, borrowedPorts);
  assert.equal(sFull.composePorts({}).growthPorts, borrowedPorts);
  assert.equal(sFull.composePorts({}).seed.growth.professions, true);
  assert.equal(Object.hasOwn(sFull.seed, 'growthPorts'), false);
  assert.equal(sFull.growth.writable, true);
  assert.equal(sFull.growth.canSpawnExpansion, true);

  // Omitted boolean sub-flags default to false.
  const sEmpty = createSeedSession(gBase, { world: { generatorVersion: 2 }, seed: { growth: { version: 1 } } });
  assert.equal(sEmpty.ok, true);
  assert.equal(sEmpty.growth.enabled, false);
  assert.deepEqual(sEmpty.seed.growth, {
    version: 1, roles: false, expansion: false, evolution: false, professions: false, motion: false,
  });

  // Dependency gating never silently enables ecology or tactics.
  const sNoEco = createSeedSession(gBase, {
    world: { generatorVersion: 2 },
    seed: { growth: { version: 1, roles: true, expansion: true, evolution: true, professions: true, motion: true } },
  });
  assert.equal(sNoEco.ok, true);
  assert.equal(sNoEco.seed.ecology, false);
  assert.equal(sNoEco.seed.tactics, false);
  assert.equal(sNoEco.seed.growth.roles, false);
  assert.equal(sNoEco.seed.growth.expansion, false);
  assert.equal(sNoEco.seed.growth.evolution, false);
  assert.equal(sNoEco.seed.growth.professions, true);
  assert.equal(sNoEco.seed.growth.motion, true);
  assert.deepEqual(
    sNoEco.growth.diagnostics.map((d) => [d.path, d.code]).sort(),
    [
      ['seed.growth.evolution', 'missing_ecology_dependency'],
      ['seed.growth.expansion', 'missing_ecology_dependency'],
      ['seed.growth.roles', 'missing_ecology_dependency'],
    ]
  );

  // Unapproved expansion pack disables expansion new spawns; tactics stays off.
  const sUnapproved = createSeedSession(gBase, {
    world: { generatorVersion: 2 },
    seed: { ecology: true, tactics: false, growth: { version: 1, roles: true, expansion: true, evolution: true } },
    expansionPackApproved: false,
  });
  assert.equal(sUnapproved.ok, true);
  assert.equal(sUnapproved.seed.tactics, false);
  assert.equal(sUnapproved.seed.growth.roles, true);
  assert.equal(sUnapproved.seed.growth.expansion, false);
  assert.equal(sUnapproved.seed.growth.evolution, true);
  assert.equal(sUnapproved.growth.crossSpeciesReady, false);
  assert.ok(sUnapproved.growth.diagnostics.some((d) => d.code === 'expansion_pack_unapproved'));
  assert.ok(sUnapproved.growth.diagnostics.some((d) => d.code === 'cross_species_prerequisites_incomplete'));

  // Legacy restore without initialGrowthState marks legacyRestoreWithoutPolicy.
  const sLegacyRestore = createSeedSession(gBase, {
    mode: 'restore',
    world: { generatorVersion: 2 },
    seed: { ecology: true, growth: { version: 1, expansion: true } },
  });
  assert.equal(sLegacyRestore.ok, true);
  assert.equal(sLegacyRestore.growth.legacyRestoreWithoutPolicy, true);

  // Strict config rejections (never invoke getters).
  let getterCalls = 0;
  const badGrowthGetter = {};
  Object.defineProperty(badGrowthGetter, 'roles', { enumerable: true, get() { getterCalls += 1; return true; } });
  const badPortsGetter = {};
  Object.defineProperty(badPortsGetter, 'x', { enumerable: true, get() { getterCalls += 1; return 1; } });
  const protoGrowth = Object.defineProperty({ version: 1 }, '__proto__', { value: {}, enumerable: true });
  const symGrowth = { version: 1, [Symbol('k')]: true };
  const nonEnumGrowth = Object.defineProperty({ version: 1 }, 'hidden', { value: true, enumerable: false });
  class CustomGrowth { constructor() { this.version = 1; } }

  const badConfigs = [
    [null, 'invalid_growth_config'],
    [true, 'invalid_growth_config'],
    [[], 'invalid_growth_config'],
    ['on', 'invalid_growth_config'],
    [{}, 'invalid_growth_version'],
    [{ version: 0 }, 'stale_growth_version'],
    [{ version: 2 }, 'unsupported_growth_version'],
    [{ version: 1.5 }, 'invalid_growth_version'],
    [{ version: 1, naming: true }, 'unknown_field'],
    [{ version: 1, growthPorts: {} }, 'unknown_field'],
    [{ version: 1, roles: 'yes' }, 'invalid_growth_flag'],
    [badGrowthGetter, 'accessor_property'],
    [protoGrowth, 'dangerous_property'],
    [symGrowth, 'invalid_field_key'],
    [nonEnumGrowth, 'non_enumerable_property'],
    [new CustomGrowth(), 'invalid_growth_config'],
  ];
  for (const [bad, expected] of badConfigs) {
    const res = createSeedSession(gBase, { world: { generatorVersion: 2 }, seed: { growth: bad } });
    assert.equal(res.ok, false, `expected reject for ${expected}`);
    assert.equal(res.reason, expected);
  }
  const badGpRes = createSeedSession(gBase, {
    world: { generatorVersion: 2 },
    seed: { growth: { version: 1 } },
    growthPorts: badPortsGetter,
  });
  assert.equal(badGpRes.ok, false);
  assert.equal(badGpRes.reason, 'accessor_property');
  assert.equal(getterCalls, 0);
});

test('computeGrowthRulesDigest is deterministic and excludes presentation, trace, functions, and ports', () => {
  const d1 = computeGrowthRulesDigest({
    version: 1,
    policyVersion: 2,
    authorities: { roles: true, evolution: true, expansion: false, professions: false, motion: false, trace: false },
    catalog: ['c', 'a', 'b'],
    roles: [{ id: 'warrior' }, { id: 'archer' }],
  });
  const d2 = computeGrowthRulesDigest({
    version: 1,
    policyVersion: 2,
    authorities: ['evolution', 'roles', 'motion', 'trace'],
    catalog: ['b', 'c', 'a'],
    roles: [{ id: 'archer' }, { id: 'warrior' }],
    motion: true,
    trace: true,
    presentation: { lod: 0, quality: 'HIGH' },
    growthPorts: { authorizeNaming: () => ({ ok: true }) },
    cue: { sourceId: 'x' },
    helperFn: () => 42,
  });
  assert.equal(d1.ok, true);
  assert.equal(d2.ok, true);
  assert.match(d1.digest, /^[0-9a-f]{32}$/);
  assert.equal(d1.digest, d2.digest);

  // Authoritative change alters digest.
  const d3 = computeGrowthRulesDigest({
    version: 1,
    policyVersion: 2,
    authorities: { roles: true, evolution: true, expansion: true },
    catalog: ['a', 'b', 'c'],
    roles: [{ id: 'archer' }, { id: 'warrior' }],
  });
  assert.notEqual(d3.digest, d1.digest);

  // Digest mismatch check & getter protection.
  const mismatch = computeGrowthRulesDigest({ version: 1, policyVersion: 2, digest: '0'.repeat(32) });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.reason, 'rules_digest_mismatch');

  let called = 0;
  const g = {};
  Object.defineProperty(g, 'motion', { enumerable: true, get() { called += 1; return true; } });
  const gr = computeGrowthRulesDigest(g);
  assert.equal(gr.ok, false);
  assert.equal(gr.reason, 'accessor_property');
  assert.equal(called, 0);

  const unknown = computeGrowthRulesDigest({ version: 1, unexpectedField: 1 });
  assert.equal(unknown.ok, false);
  assert.equal(unknown.reason, 'unknown_field');
});

test('validateGrowthSnapshot: WP-21P progress integration, forbidden fields, cross-world, active/dormant, tombstones, capacity, and retention', () => {
  // Real WP-21P ProfessionProgress snapshot with legacy baseline.
  const pp = createProfessionProgress({ worldId: WORLD_A });
  const baseReg = pp.registerLegacyBaseline({
    worldId: WORLD_A,
    actorId: HERO_ID,
    ownerId: HERO_ID,
    passportId: PASS_1,
    professionId: 'fishing',
    xp: 90,
    level: 2,
    source: 'legacy_save_migration',
    subjectKind: 'player',
  });
  assert.equal(baseReg.ok, true, baseReg.reason);
  const ppSnap = pp.serialize();
  pp.dispose();

  const world = makeUnifiedWorldFixture();
  const rawMembers = [
    {
      actorId: ACTOR_1,
      campId: 'camp_north',
      revision: 3,
      roleId: 'archer',
      tags: ['commander', 'tactician'],
      tier: 2,
      speciesId: 'dragonkin',
      baseSpeciesId: 'lizardfolk_stalker',
      permanentForm: { speciesId: 'dragonkin', fromExpansion: true, edgeId: 'liz_to_drake', receiptId: 'evo_1' },
      residence: { originCampId: 'camp_north', originSpeciesId: 'lizardfolk_stalker', lookBiomeKey: 'highland', receiptId: 'evo_1' },
      evolutionReceiptId: 'evo_1',
      titleId: 'title_ashwing',
      usedEvidence: ['defended/1/camp_north'],
    },
    {
      actorId: ACTOR_DEAD,
      campId: 'camp_north',
      revision: 1,
      alive: false,
      tombstone: { dead: true, day: 4, speciesId: 'goblin', tier: 4, uniqueSlot: 'lord:goblin' },
    },
    {
      actorId: ACTOR_2,
      campId: 'camp_south',
      revision: 2,
      roleId: 'warrior',
      tier: 1,
      speciesId: 'boarfolk',
      alive: true, // dormant camp member: unloaded != dead!
    },
    {
      actorId: ACTOR_WILD,
      siteId: 'site_pond',
      revision: 0,
      tier: 0,
      speciesId: 'frog',
    },
  ];
  const validSnap = makeBaseSnapshot({
    members: sortMembers(rawMembers),
    professions: {
      subjects: ppSnap.professions.subjects,
      legacyBaselines: ppSnap.professions.legacyBaselines,
      pendingSync: [
        {
          worldId: WORLD_A,
          actorId: HERO_ID,
          passportId: PASS_1,
          targetRevision: 1,
          entries: [{ professionId: 'fishing', rank: 2, experience: 90 }],
        },
      ],
    },
    receipts: {
      entries: ppSnap.receipts.entries,
      compactedFloors: ppSnap.receipts.compactedFloors,
      evolution: [
        {
          receiptId: 'evo_1',
          worldId: WORLD_A,
          commandId: 'cmd_evo_1',
          issuerId: HERO_ID,
          actorId: ACTOR_1,
          campId: 'camp_north',
          edgeId: 'liz_to_drake',
          fromSpeciesId: 'lizardfolk_stalker',
          toSpeciesId: 'dragonkin',
          permitId: 'permit_7',
          status: 'committed',
          uniqueSlot: 'unique:ashwing',
        },
      ],
      titles: [
        {
          titleId: 'title_ashwing',
          worldId: WORLD_A,
          actorId: ACTOR_1,
          issuerId: HERO_ID,
          permitId: 'permit_7',
          receiptId: 'evo_1',
          unique: true,
        },
      ],
      watermarks: [{ scope: 'forage', key: 'camp_north', floor: 5, exceptions: [7, 9] }],
    },
  });

  const idxOf = (snap, actorId) => snap.members.findIndex((m) => m.actorId === actorId);

  const okRes = validateGrowthSnapshot(validSnap, {
    worldId: WORLD_A,
    generatorVersion: 2,
    expectedRulesDigest: BASE_DIGEST,
    unifiedWorld: world,
    knownRoleIds: ['archer', 'warrior'],
    knownTagIds: ['commander', 'tactician'],
    knownEdgeIds: ['liz_to_drake'],
    knownPolicyVersions: [1],
  });
  assert.equal(okRes.ok, true, `${okRes.reason} @ ${okRes.path}`);
  assert.equal(okRes.hasDelta, true);
  assert.equal(okRes.requiresExpansion, true);

  // Unsorted members rejected when requireSorted: true, normalized when requireSorted: false.
  const unsorted = clone(validSnap);
  unsorted.members.reverse();
  assert.equal(validateGrowthSnapshot(unsorted, { requireSorted: true }).reason, 'unsorted_members');
  const sortedNorm = validateGrowthSnapshot(unsorted, { requireSorted: false });
  assert.equal(sortedNorm.ok, true);
  assert.deepEqual(sortedNorm.value.members.map((m) => m.actorId), validSnap.members.map((m) => m.actorId));

  // Forbidden persisted fields rejected (including nested getters without invoking).
  for (const [label, mut] of [
    ['permitToken', (s) => { s.receipts.evolution[0].permitToken = 'secret_tok'; }],
    ['bones', (s) => { s.members[0].bones = []; }],
    ['cue', (s) => { s.members[0].cue = { sourceId: 'c' }; }],
    ['roster', (s) => { s.roster = []; }],
    ['hp', (s) => { s.members[0].hp = 10; }],
    ['observationLog', (s) => { s.receipts.observationLog = []; }],
    ['function', (s) => { s.policy.fn = () => {}; }],
    ['NaN', (s) => { s.members[0].revision = Number.NaN; }],
  ]) {
    const bad = clone(validSnap);
    mut(bad);
    const r = validateGrowthSnapshot(bad, { worldId: WORLD_A });
    assert.equal(r.ok, false, `expected reject for ${label}`);
    assert.throws(() => assertSafeGrowthState({ growth: bad }), /Session restore rejected/);
  }

  let getterHit = 0;
  const getterBag = {
    growth: Object.defineProperty(clone(makeBaseSnapshot()), 'policy', {
      enumerable: true,
      get() { getterHit += 1; return null; },
    }),
  };
  assert.throws(() => assertSafeGrowthState(getterBag), /accessor_property/);
  assert.equal(validateGrowthSnapshot(getterBag.growth).reason, 'accessor_property');
  assert.equal(getterHit, 0);

  // Cross-world receipt (in evolution & WP-21P baseline/receipts).
  const xEvo = clone(validSnap);
  xEvo.receipts.evolution[0].worldId = WORLD_B;
  assert.equal(validateGrowthSnapshot(xEvo, { worldId: WORLD_A }).reason, 'cross_world_identity');

  const xBaseline = clone(validSnap);
  xBaseline.professions.legacyBaselines[0].worldId = WORLD_B;
  assert.equal(validateGrowthSnapshot(xBaseline, { worldId: WORLD_A }).reason, 'cross_world_identity');

  // Version & digest & unknown rule rejections.
  assert.equal(validateGrowthSnapshot({ ...clone(validSnap), version: 0 }).reason, 'stale_version');
  assert.equal(validateGrowthSnapshot({ ...clone(validSnap), version: 2 }).reason, 'unsupported_version');
  assert.equal(validateGrowthSnapshot(validSnap, { generatorVersion: 3 }).reason, 'stale_generator_version');
  assert.equal(validateGrowthSnapshot(validSnap, { expectedRulesDigest: 'f'.repeat(32) }).reason, 'rules_digest_mismatch');
  assert.equal(validateGrowthSnapshot(validSnap, { knownRoleIds: ['warrior'] }).reason, 'unknown_rule');
  assert.equal(validateGrowthSnapshot(validSnap, { knownPolicyVersions: [99] }).reason, 'unknown_rule');

  // Duplicate member & cross-camp member.
  const dupMember = clone(makeBaseSnapshot({
    members: [
      { actorId: ACTOR_1, campId: 'camp_north', revision: 1 },
      { actorId: ACTOR_1, campId: 'camp_north', revision: 1 },
    ],
  }));
  assert.equal(validateGrowthSnapshot(dupMember).reason, 'duplicate_member');

  const crossCamp = clone(makeBaseSnapshot({
    members: [
      { actorId: ACTOR_1, campId: 'camp_north', revision: 1 },
      { actorId: ACTOR_1, campId: 'camp_south', revision: 1 },
    ],
  }));
  assert.equal(validateGrowthSnapshot(crossCamp).reason, 'cross_camp_member');

  // Dangling receipt & forged upgrade.
  const danglingEvo = clone(validSnap);
  danglingEvo.members[idxOf(danglingEvo, ACTOR_1)].evolutionReceiptId = 'missing_evo';
  assert.equal(validateGrowthSnapshot(danglingEvo).reason, 'dangling_receipt');

  const forgedSpecies = clone(makeBaseSnapshot({
    members: [{ actorId: ACTOR_1, campId: 'camp_north', revision: 1, baseSpeciesId: 'goblin', speciesId: 'dragonkin' }],
  }));
  assert.equal(validateGrowthSnapshot(forgedSpecies).reason, 'forged_upgrade');

  const forgedTier = clone(validSnap);
  forgedTier.members[idxOf(forgedTier, ACTOR_1)].tier = 4;
  assert.equal(validateGrowthSnapshot(forgedTier, { unifiedWorld: world }).reason, 'forged_upgrade');

  const uncommitted = clone(validSnap);
  uncommitted.receipts.evolution[0].status = 'pending';
  assert.equal(validateGrowthSnapshot(uncommitted).reason, 'uncommitted_receipt');

  // Evolution receipt whose actor is missing from both wild world and tombstones is rejected.
  const orphanReceiptSnap = makeBaseSnapshot({
    receipts: {
      entries: [],
      compactedFloors: [],
      evolution: [{
        receiptId: 'evo_ghost',
        worldId: WORLD_A,
        commandId: 'cmd_ghost',
        issuerId: HERO_ID,
        actorId: ACTOR_3,
        edgeId: 'liz_to_drake',
        status: 'committed',
      }],
    },
  });
  assert.equal(validateGrowthSnapshot(orphanReceiptSnap, { unifiedWorld: world }).reason, 'dangling_receipt');

  // Standalone tombstone for a deceased permanent record whose camp was cleaned up passes (no living actor fabricated).
  const vanishedActor = createActorId({ deterministicSeed: 'wp21w_actor_vanished' });
  const tombOnlySnap = makeBaseSnapshot({
    members: [{
      actorId: vanishedActor,
      campId: 'camp_vanished',
      revision: 1,
      alive: false,
      tombstone: { dead: true, day: 10, speciesId: 'orc', tier: 4, uniqueSlot: 'lord:orc' },
    }],
  });
  assert.equal(validateGrowthSnapshot(tombOnlySnap, { unifiedWorld: world }).ok, true);

  // Active/dormant bidirectional checks.
  const phantom = clone(validSnap);
  phantom.members.push({ actorId: ACTOR_3, campId: 'camp_north', revision: 0 });
  assert.equal(validateGrowthSnapshot(phantom, { unifiedWorld: world, requireSorted: false }).reason, 'orphaned_member');

  const resurrect = clone(validSnap);
  resurrect.members[idxOf(resurrect, ACTOR_DEAD)] = { actorId: ACTOR_DEAD, campId: 'camp_north', revision: 2, alive: true };
  assert.equal(validateGrowthSnapshot(resurrect, { unifiedWorld: world }).reason, 'dead_member_mismatch');

  const aliveTomb = clone(validSnap);
  aliveTomb.members[idxOf(aliveTomb, ACTOR_1)] = { actorId: ACTOR_1, campId: 'camp_north', revision: 4, tombstone: { dead: true } };
  assert.equal(validateGrowthSnapshot(aliveTomb, { unifiedWorld: world }).reason, 'tombstone_conflict');

  const wrongCamp = clone(validSnap);
  wrongCamp.members[idxOf(wrongCamp, ACTOR_2)].campId = 'camp_north';
  assert.equal(validateGrowthSnapshot(wrongCamp, { unifiedWorld: world, requireSorted: false }).reason, 'cross_camp_member');

  const dualWild = clone(world);
  dualWild.wild.dormant[0][1].data.camps[0].actors.push({ actorId: ACTOR_1, alive: true });
  assert.equal(validateGrowthSnapshot(validSnap, { unifiedWorld: dualWild }).reason, 'duplicate_wild_actor');

  // Unique lord slot conflict against dead tombstone.
  const lordConflict = clone(world);
  lordConflict.wild.active.data.lords = [{ family: 'goblin', owner: ACTOR_3 }];
  assert.equal(validateGrowthSnapshot(validSnap, { unifiedWorld: lordConflict }).reason, 'unique_slot_conflict');

  // Watermark exception <= floor rejected.
  const badWm = clone(validSnap);
  badWm.receipts.watermarks[0].exceptions = [5];
  assert.equal(validateGrowthSnapshot(badWm).reason, 'invalid_watermark_exception');

  // Capacity limits fail closed.
  assert.equal(validateGrowthSnapshot(validSnap, { maxMembers: 2 }).reason, 'capacity_exceeded');
  assert.equal(validateGrowthSnapshot(validSnap, { maxReceipts: 0 }).reason, 'capacity_exceeded');
  assert.equal(validateGrowthSnapshot(validSnap, { maxTitles: 0 }).reason, 'capacity_exceeded');
  assert.equal(validateGrowthSnapshot(validSnap, { maxPendingSync: 0 }).reason, 'capacity_exceeded');

  // Retention checks: never evict unique title, unique tombstone, or unsynced pendingSync, or regress watermark.
  const droppedTitle = clone(validSnap);
  droppedTitle.members[idxOf(droppedTitle, ACTOR_1)].titleId = null;
  droppedTitle.receipts.titles = [];
  assert.equal(
    validateGrowthSnapshot(droppedTitle, { previousSnapshot: validSnap, enforceRetention: true }).reason,
    'unique_claim_evicted'
  );

  const droppedTomb = clone(validSnap);
  droppedTomb.members.splice(idxOf(droppedTomb, ACTOR_DEAD), 1);
  assert.equal(
    validateGrowthSnapshot(droppedTomb, { previousSnapshot: validSnap, enforceRetention: true }).reason,
    'unique_claim_evicted'
  );

  const droppedPending = clone(validSnap);
  droppedPending.professions.pendingSync = [];
  assert.equal(
    validateGrowthSnapshot(droppedPending, { previousSnapshot: validSnap, enforceRetention: true }).reason,
    'pending_sync_evicted'
  );

  // Allowed to clear pendingSync once syncedRevision >= targetRevision.
  droppedPending.professions.subjects[0].syncedRevision = 1;
  assert.equal(
    validateGrowthSnapshot(droppedPending, { previousSnapshot: validSnap, enforceRetention: true }).ok,
    true
  );

  const regressedWm = clone(validSnap);
  regressedWm.receipts.watermarks[0].floor = 4;
  assert.equal(
    validateGrowthSnapshot(regressedWm, { previousSnapshot: validSnap, enforceRetention: true }).reason,
    'stale_watermark'
  );

  // Explicit empty policy/collections => hasDelta === false, requiresExpansion === false.
  const emptySnap = makeBaseSnapshot({ policy: null });
  const emptyRes = validateGrowthSnapshot(emptySnap, { worldId: WORLD_A });
  assert.equal(emptyRes.ok, true);
  assert.equal(emptyRes.hasDelta, false);
  assert.equal(emptyRes.requiresExpansion, false);
});

test('SessionServices slice order, omission, priorServices cleanup, legacy compatibility, and atomic rollback', (t) => {
  // Slice registration order: seedState -> growth -> atomicWorld.
  const gOrder = makeGame(t, { withInventory: true });
  const capOrder = captureServices(gOrder);
  assert.equal(Object.hasOwn(capOrder, 'growth'), false);
  assert.equal(Object.hasOwn(capOrder, 'seedState'), false);

  // Verify exact order using restore prepare execution trace.
  const execOrder = [];
  const game = makeGame(t, {
    withInventory: true,
    worldPorts: { seed: { ecology: true, dormant: true, growth: { version: 1, expansion: true } } },
  });
  const seedSession = createSeedSession(game, { world: { generatorVersion: 2 }, growthRules: BASE_RULES });
  assert.equal(seedSession.ok, true, seedSession.reason);
  assert.equal(attachSeedSession(game, seedSession).ok, true);

  const initialSnap = makeBaseSnapshot();
  const rt = makeRuntimeAdapter({ initialState: initialSnap });
  assert.equal(attachGrowthRuntime(game, rt).ok, true);

  const rKey = regionSubjectKey({ worldId: WORLD_A, domainId: 0, floorId: 0, regionId: 'r_order' }, WORLD_A);
  const commitRes = seedSession.pressure.commit(rKey.encoded, 'c1', null, makeCampEntry(1, 3, 2));
  assert.equal(commitRes.ok, true, commitRes.reason);

  const saved = captureServices(game);
  assert.deepEqual(saved.growth, initialSnap);
  // Old seedState whitelist unchanged.
  assert.deepEqual(Object.keys(saved.seedState).sort(), [
    'generatorVersion', 'profileDigest', 'regions', 'version', 'worldId',
  ]);

  // Verify growth runs strictly between seedState and atomicWorld during SessionSnapshots.restore.
  const seedSlice = createSeedStateSlice();
  const growthSlice = createGrowthSlice();
  const probeSnaps = new SessionSnapshots({
    plan: [
      { ...seedSlice, prepare: (v, c) => { execOrder.push('seedState'); return seedSlice.prepare(v, c); } },
      { ...growthSlice, prepare: (v, c) => { execOrder.push('growth'); return growthSlice.prepare(v, c); } },
      { key: 'extensions.tier0Services.atomicWorld', aliases: ['tier0Services.atomicWorld'], version: 1, read: () => undefined, prepare: () => { execOrder.push('atomicWorld'); return { apply() {}, rollback() {} }; } },
    ],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  const probeGame = { activeWorldId: WORLD_A };
  const probeRes = probeSnaps.restore({
    tier0Services: { seedState: saved.seedState, growth: saved.growth, atomicWorld: null },
  }, { game: probeGame });
  assert.equal(probeRes.ok, true, probeRes.reason);
  assert.deepEqual(execOrder, ['seedState', 'growth', 'atomicWorld']);

  // Legacy save without growth restores via original path and omits growth.
  const legacyGame = makeGame(t, { withInventory: true });
  restoreServices(legacyGame, { inventoryService: legacyGame.inventoryService.serialize() });
  assert.equal(legacyGame.pendingGrowthState, null);
  assert.equal(Object.hasOwn(captureServices(legacyGame), 'growth'), false);

  // Bad save with cross-world receipt rejected BEFORE mutating live growthRuntime/seedSession/inventory/priorServices.
  const baselinePrior = { keep: true };
  game.priorServices = baselinePrior;
  const baselineSeed = seedSession.snapshot();
  const badSave = clone(saved);
  badSave.growth.receipts.evolution = [{
    receiptId: 'bad_evo', worldId: WORLD_B, commandId: 'c1', issuerId: HERO_ID, actorId: ACTOR_1, edgeId: 'e1',
  }];
  assert.throws(() => restoreServices(game, badSave), /cross_world_identity/);
  assert.deepEqual(rt.getState(), initialSnap);
  assert.equal(rt.disposed, false);
  assert.deepEqual(seedSession.snapshot(), baselineSeed);
  assert.equal(game.priorServices, baselinePrior);

  // Cross-world mismatch between seedState (WORLD_A) and growth (WORLD_B) rejected even without activeWorldId.
  const noActive = { worldPorts: {} };
  const splitSave = clone(saved);
  splitSave.growth.worldId = WORLD_B;
  assert.throws(() => restoreServices(noActive, splitSave), /cross_world_identity/);
  assert.equal(noActive.pendingGrowthState, undefined);
  assert.equal(noActive.pendingSeedState, undefined);

  // Cold restore with unifiedWorld.wild cross-check rejects orphaned member before apply.
  const coldWorld = makeUnifiedWorldFixture();
  const badCold = clone(saved);
  badCold.unifiedWorld = coldWorld;
  badCold.growth.members = [{ actorId: ACTOR_3, campId: 'camp_north', revision: 1 }];
  assert.throws(() => restoreServices(game, badCold), /orphaned_member/);
  assert.deepEqual(rt.getState(), initialSnap);

  // Downstream atomicWorld failure rolls back growth, never calls dispose or commit.
  const updatedSnap = makeBaseSnapshot({ policy: { version: 1, policyVersion: 1, poolVersion: 2, expansion: true } });
  const failingDownstream = clone(saved);
  failingDownstream.growth = updatedSnap;
  failingDownstream.atomicWorld = { authority: { revision: 99999 }, resources: { sessionId: 'wrong' } };
  const commitsBefore = rt.commitCount;
  assert.throws(() => restoreServices(game, failingDownstream), /Unpaired port stock/);
  assert.deepEqual(rt.getState(), initialSnap);
  assert.equal(rt.disposed, false);
  assert.equal(rt.commitCount, commitsBefore);
  assert.equal(game.priorServices, baselinePrior);

  // Downstream failure during apply() (after growth.apply() succeeded) also executes growth.rollback().
  const invSnap = game.inventoryService.serialize();
  game.interiorFurnitureController = {
    get socketRegistry() { throw new Error('atomic_apply_boom'); },
  };
  const failingApply = clone(saved);
  failingApply.inventoryService = invSnap;
  failingApply.growth = updatedSnap;
  failingApply.atomicWorld = {
    authority: { revision: invSnap.revision },
    resources: { sessionId: invSnap.sessionId },
    facility: { version: 999 },
  };
  const rollbacksBefore = rt.rollbackCount;
  assert.throws(() => restoreServices(game, failingApply), /Session restore rejected/);
  assert.ok(rt.rollbackCount > rollbacksBefore);
  assert.deepEqual(rt.getState(), initialSnap);
  assert.equal(rt.disposed, false);
  assert.equal(rt.commitCount, commitsBefore);
  assert.equal(game.priorServices, baselinePrior);
  delete game.interiorFurnitureController;

  // Clearing growth (restore with growth: null) and priorServices residue cleanup.
  restoreServices(game, { ...clone(saved), growth: null });
  assert.equal(rt.getState(), null);
  assert.equal(Object.hasOwn(game.priorServices, 'growth'), false);
  game.priorServices = { keep: true, growth: clone(initialSnap) }; // inject stale v1 residue
  const afterClear = captureServices(game);
  assert.equal(Object.hasOwn(afterClear, 'growth'), false);
  assert.equal(Object.hasOwn(game.priorServices, 'growth'), false);
  assert.equal(afterClear.keep, true);

  // Detach without park + stale v1 priorServices residue => omitted.
  const detachedGame = makeGame(t, { priorServices: { keep: 1, growth: clone(initialSnap) } });
  const afterDetachCap = captureServices(detachedGame);
  assert.equal(Object.hasOwn(afterDetachCap, 'growth'), false);
  assert.equal(Object.hasOwn(detachedGame.priorServices, 'growth'), false);

  // Future priorServices.growth (version 2) is NOT silently stripped.
  const futureGame = makeGame(t, { priorServices: { growth: { version: 2 } } });
  assert.throws(() => captureServices(futureGame), /FUTURE_SCHEMA_VERSION/);

  // Canonical vs alias conflict rejected.
  const dualSnaps = new SessionSnapshots({
    plan: [createGrowthSlice()],
    migrate: (e) => ({ ok: true, envelope: e }),
  });
  const conflictRes = dualSnaps.restore({
    extensions: { tier0Services: { growth: initialSnap } },
    tier0Services: { growth: updatedSnap },
  }, { game: { activeWorldId: WORLD_A } });
  assert.equal(conflictRes.ok, false);
  assert.match(conflictRes.reason, /Conflicting slice/);
});

test('attachGrowthRuntime lifecycle: phase order, fault injection, park, rebind, non-solo guard, and double dispose', (t) => {
  const game = makeGame(t, {
    worldPorts: { seed: { ecology: true, growth: { version: 1, expansion: true } } },
  });
  const snap = makeBaseSnapshot();
  restoreServices(game, { growth: snap });
  assert.deepEqual(game.pendingGrowthState, snap);

  // 1. prepareCatalog failure leaves pendingGrowthState and prior runtime untouched.
  const rCatFail = makeRuntimeAdapter({
    withCatalog: true,
    catalogFn: () => ({ ok: false, reason: 'missing_catalog_entry' }),
  });
  assert.equal(attachGrowthRuntime(game, rCatFail).reason, 'missing_catalog_entry');
  assert.deepEqual(game.pendingGrowthState, snap);
  assert.equal(game.growthRuntime, undefined);

  // 2. prepareRestore async/thenable & throw & reject roll back prepareCatalog.
  const rAsync = makeRuntimeAdapter({
    withCatalog: true,
    prepareFn: () => Promise.reject(new Error('late_boom')),
  });
  assert.equal(attachGrowthRuntime(game, rAsync).reason, 'async_growth_adapter');
  assert.equal(rAsync.catalogRollbackCount, 1);
  assert.deepEqual(game.pendingGrowthState, snap);

  const rThrow = makeRuntimeAdapter({
    withCatalog: true,
    prepareFn: () => { throw new Error('boom_prepare'); },
  });
  assert.equal(attachGrowthRuntime(game, rThrow).reason, 'boom_prepare');
  assert.equal(rThrow.catalogRollbackCount, 1);

  // 3. apply() failure (reject and async thenable) rolls back staged restore AND catalog.
  const rApplyFail = makeRuntimeAdapter({
    withCatalog: true,
    applyFn: () => ({ ok: false, reason: 'apply_denied' }),
  });
  assert.equal(attachGrowthRuntime(game, rApplyFail).reason, 'apply_denied');
  assert.equal(rApplyFail.rollbackCount, 1);
  assert.equal(rApplyFail.catalogRollbackCount, 1);
  assert.deepEqual(game.pendingGrowthState, snap);

  const rApplyAsync = makeRuntimeAdapter({
    withCatalog: true,
    applyFn: () => Promise.reject(new Error('apply_async_boom')),
  });
  assert.equal(attachGrowthRuntime(game, rApplyAsync).reason, 'async_growth_adapter');
  assert.equal(rApplyAsync.rollbackCount, 1);
  assert.equal(rApplyAsync.catalogRollbackCount, 1);
  assert.deepEqual(game.pendingGrowthState, snap);

  // 4. Non-solo runtimes cannot consume parked solo state.
  const rGuest = makeRuntimeAdapter({ authority: 'guest' });
  assert.equal(attachGrowthRuntime(game, rGuest).reason, 'guest_authority');
  const rHost = makeRuntimeAdapter({ authority: 'host' });
  assert.equal(attachGrowthRuntime(game, rHost).reason, 'room_authority_read_only');
  assert.deepEqual(game.pendingGrowthState, snap);

  // 5. Successful attach runs prepareCatalog -> prepareRestore -> apply -> swap -> commit.
  const r1 = makeRuntimeAdapter({ withCatalog: true });
  const a1 = attachGrowthRuntime(game, r1);
  assert.deepEqual(a1, { ok: true, applied: true, runtime: r1 });
  assert.equal(game.growthRuntime, r1);
  assert.equal(game.pendingGrowthState, null);
  assert.deepEqual(r1.getState(), snap);
  assert.deepEqual(r1.log, [
    ['prepareCatalog', WORLD_A],
    ['prepareRestore', WORLD_A, 'catalog'],
    'apply',
    'commit',
  ]);

  // 6. Park failure on throwing/async capture does NOT dispose r1.
  const rBusy = makeRuntimeAdapter({
    initialState: snap,
    captureFn: () => { throw new Error('busy_capture'); },
  });
  const gBusy = makeGame(t);
  attachGrowthRuntime(gBusy, rBusy);
  assert.equal(attachGrowthRuntime(gBusy, null, { park: true }).reason, 'busy_capture');
  assert.equal(rBusy.disposed, false);
  assert.equal(gBusy.growthRuntime, rBusy);

  const rAsyncCap = makeRuntimeAdapter({
    initialState: snap,
    captureFn: () => Promise.reject(new Error('cap_async')),
  });
  const gAsyncCap = makeGame(t);
  attachGrowthRuntime(gAsyncCap, rAsyncCap);
  assert.equal(attachGrowthRuntime(gAsyncCap, null, { park: true }).reason, 'async_growth_adapter');
  assert.equal(rAsyncCap.disposed, false);

  // 7. Park preserves snapshot in pendingGrowthState and disposes r1.
  const parked = attachGrowthRuntime(game, null, { park: true });
  assert.deepEqual(parked, { ok: true, applied: false, runtime: null, parked: true });
  assert.equal(r1.disposed, true);
  assert.equal(r1.disposeCount, 1);
  assert.deepEqual(game.pendingGrowthState, snap);

  // 8. Double detach/dispose is strictly idempotent; parking a guest runtime preserves parked solo state.
  assert.deepEqual(attachGrowthRuntime(game, null, { park: true }), {
    ok: true, applied: false, runtime: null, parked: false,
  });
  assert.equal(r1.disposeCount, 1);
  assert.deepEqual(game.pendingGrowthState, snap); // still preserved because park: true!
  const gGuestPark = makeGame(t, { pendingGrowthState: snap });
  const rGuestLive = makeRuntimeAdapter({ authority: 'guest' });
  gGuestPark.growthRuntime = rGuestLive;
  assert.deepEqual(attachGrowthRuntime(gGuestPark, null, { park: true }), {
    ok: true, applied: false, runtime: null, parked: false,
  });
  assert.equal(rGuestLive.disposed, true);
  assert.deepEqual(gGuestPark.pendingGrowthState, snap);

  // 9. Wrong-digest and wrong-world attach rejected, keeping pendingGrowthState for valid r2.
  const rWrongWorld = makeRuntimeAdapter({ worldId: WORLD_B });
  assert.equal(attachGrowthRuntime(game, rWrongWorld).reason, 'cross_world_identity');
  const rWrongDigest = makeRuntimeAdapter({ rulesDigest: '0'.repeat(32) });
  assert.equal(attachGrowthRuntime(game, rWrongDigest).reason, 'rules_digest_mismatch');
  assert.deepEqual(game.pendingGrowthState, snap);

  // 10. Expansion dependency check & initialUnifiedWorld cross-check on preflight & reviewRestore.
  assert.equal(attachGrowthRuntime(game, makeRuntimeAdapter(), { expansionPackApproved: false }).reason, 'expansion_pack_unapproved');
  const preflightFail = createSeedSession(makeGame(t), {
    mode: 'restore',
    world: { generatorVersion: 2 },
    seed: { ecology: true, growth: { version: 1, expansion: false } },
    initialGrowthState: snap,
  });
  assert.equal(preflightFail.ok, false);
  assert.equal(preflightFail.reason, 'missing_expansion_dependency');

  const preflightOrphan = createSeedSession(makeGame(t), {
    mode: 'restore',
    world: { generatorVersion: 2 },
    seed: { ecology: true, growth: { version: 1, expansion: true } },
    growthRules: BASE_RULES,
    initialGrowthState: makeBaseSnapshot({
      members: [{ actorId: ACTOR_3, campId: 'camp_north', revision: 1 }],
    }),
    initialUnifiedWorld: makeUnifiedWorldFixture(),
  });
  assert.equal(preflightOrphan.ok, false);
  assert.equal(preflightOrphan.reason, 'orphaned_member');

  const preflightDigestFail = createSeedSession(makeGame(t), {
    mode: 'restore',
    world: { generatorVersion: 2 },
    seed: { ecology: true, growth: { version: 1, expansion: true } },
    growthRules: { version: 1, digest: '0'.repeat(32) },
    initialGrowthState: snap,
  });
  assert.equal(preflightDigestFail.ok, false);
  assert.equal(preflightDigestFail.reason, 'rules_digest_mismatch');

  const sReview = createSeedSession(makeGame(t), {
    world: { generatorVersion: 2 },
    seed: { ecology: true, growth: { version: 1, expansion: true } },
    growthRules: BASE_RULES,
  });
  assert.equal(sReview.reviewRestore({ growthState: snap }).ok, true);
  assert.equal(sReview.reviewRestore({ growthState: snap, expansionPackApproved: false }).reason, 'expansion_pack_unapproved');
  sReview.dispose();

  // 11. Valid rebind to r2 succeeds; replacing r2 with r3 disposes r2 only after swap.
  const r2 = makeRuntimeAdapter();
  assert.equal(attachGrowthRuntime(game, r2).ok, true);
  assert.deepEqual(r2.getState(), snap);
  assert.equal(game.pendingGrowthState, null);
  const r3 = makeRuntimeAdapter();
  assert.equal(attachGrowthRuntime(game, r3).ok, true);
  assert.equal(r2.disposed, true);
  assert.equal(game.growthRuntime, r3);
});

test('room isolation (solo-only writes) and raidOptions.chooseIntent handoff to WP-21G RoomEffects', (t) => {
  // Authoritative growth blocks hosting/joining same world; never pollutes descriptor/capabilities.
  const game = makeGame(t, {
    worldPorts: { seed: { ecology: true, growth: { version: 1, expansion: true } } },
  });
  const s = createSeedSession(game, { world: { generatorVersion: 2 } });
  assert.equal(s.ok, true);
  assert.equal(s.growth.writable, true);
  assert.equal(s.roomOptions().ok, false);
  assert.equal(s.roomOptions().reason, 'growth_room_unsupported');
  assert.equal(s.joinRoomOptions().ok, false);
  assert.equal(s.joinRoomOptions().reason, 'growth_room_unsupported');

  // Getter on roomOptions extra is never invoked.
  let roomGetter = 0;
  const badExtra = {};
  Object.defineProperty(badExtra, 'action', { enumerable: true, get() { roomGetter += 1; return 'host'; } });
  assert.equal(s.roomOptions(badExtra).reason, 'accessor_property');
  assert.equal(roomGetter, 0);

  // Visiting a different host's legacy world as guest is allowed with parkLocal: true, growthWritable: false.
  const rt = makeRuntimeAdapter({ initialState: makeBaseSnapshot() });
  attachGrowthRuntime(game, rt);
  const adm = s.reviewRoomAdmission({ action: 'join', role: 'guest', worldId: WORLD_B });
  assert.deepEqual(adm, { ok: true, authority: 'guest', growthWritable: false, parkLocal: true });
  assert.equal(s.joinRoomOptions({ role: 'guest', worldId: WORLD_B }).ok, undefined); // returns frozen {}
  assert.deepEqual(s.joinRoomOptions({ role: 'guest', worldId: WORLD_B }), {});

  // Entering host/guest room flips writable & canSpawnExpansion to false; leaving restores true.
  const hostRoom = makeHostRoom(WORLD_A, ROOM_1, {});
  game.multiplayerRuntime = { session: hostRoom };
  assert.equal(s.growth.writable, false);
  assert.equal(s.growth.canSpawnExpansion, false);
  game.multiplayerRuntime = null;
  assert.equal(s.growth.writable, true);
  assert.equal(s.growth.canSpawnExpansion, true);

  // motion-only (read-only) with no authoritative growth state does NOT block roomOptions.
  const gMotion = makeGame(t, { worldPorts: { seed: { growth: { version: 1, motion: true } } } });
  const sMotion = createSeedSession(gMotion, { world: { generatorVersion: 2 } });
  assert.deepEqual(sMotion.roomOptions(), {});
  assert.deepEqual(sMotion.joinRoomOptions(), {});

  // raidOptions.chooseIntent: omitted when trace is off and no chooseIntent port.
  const gTraceOff = makeGame(t, { worldPorts: { seed: { tactics: true, trace: false } } });
  const sOff = createSeedSession(gTraceOff, { world: { generatorVersion: 2 } });
  assert.equal(Object.hasOwn(sOff.raidOptions(), 'chooseIntent'), false);

  // raidOptions.chooseIntent: forwarded when trace is on (even if tactics is false), works with RoomEffects.raidHooks.
  const gTrace = makeGame(t, { worldPorts: { seed: { tactics: false, trace: true } } });
  const sTrace = createSeedSession(gTrace, { world: { generatorVersion: 2 } });
  assert.equal(attachSeedSession(gTrace, sTrace).ok, true);
  const raidOpts = sTrace.raidOptions();
  assert.equal(raidOpts.tactics, false);
  assert.equal(typeof raidOpts.chooseIntent, 'function');

  // Verify composePorts + raidOptions does not double-record into trace.
  gTrace.worldPorts = sTrace.composePorts(gTrace.worldPorts);
  const raidOpts2 = sTrace.raidOptions();
  const room = makeHostRoom(WORLD_A, ROOM_1, {
    getWorldSystems: () => ({ worldId: WORLD_A, authority: 'host', disposed: false, view: () => ({ subjects: [] }) }),
    ...raidOpts2,
  });
  gTrace.multiplayerRuntime = { session: room };
  room._effects.beginHostRoom(raidOpts2);
  const hookChoose = room._effects.raidHooks().chooseIntent;
  assert.equal(typeof hookChoose, 'function');

  let baselineRolls = 0;
  const baselineDecision = chooseIntent(makeDecisionInput(WORLD_A, () => { baselineRolls += 1; return 0.75; }));
  assert.equal(baselineRolls, 1);

  let observedRolls = 0;
  const observedDecision = hookChoose(makeDecisionInput(WORLD_A, () => { observedRolls += 1; return 0.75; }));
  assert.equal(observedRolls, 1);
  assert.deepEqual(observedDecision, baselineDecision);
  const traceCount1 = sTrace.trace.snapshot().entries.filter((e) => e.kind === 'decision').length;
  assert.equal(traceCount1, 1);

  // Room reset revokes hook observer; no further decision delivered to trace.
  room._effects.reset('room_closed');
  let afterResetRolls = 0;
  const afterResetDec = hookChoose(makeDecisionInput(WORLD_A, () => { afterResetRolls += 1; return 0.75; }));
  assert.equal(afterResetRolls, 1);
  assert.deepEqual(afterResetDec, baselineDecision);
  assert.equal(sTrace.trace.snapshot().entries.filter((e) => e.kind === 'decision').length, 1);

  // Cross-world subject & switching activeWorldId & session.dispose() stop observation.
  const directChoose = sTrace.raidOptions().chooseIntent;
  directChoose(makeDecisionInput(WORLD_B, () => 0.75));
  assert.equal(sTrace.trace.snapshot().entries.filter((e) => e.kind === 'decision').length, 1);
  gTrace.activeWorldId = WORLD_B;
  directChoose(makeDecisionInput(WORLD_A, () => 0.75));
  assert.equal(sTrace.trace.snapshot().entries.filter((e) => e.kind === 'decision').length, 1);
  assert.equal(Object.hasOwn(sTrace.raidOptions(), 'chooseIntent'), false);

  gTrace.activeWorldId = WORLD_A;
  // Throwing, invalid-return, extra-roll, rejected-thenable, and late-roll observer cannot alter decision or roll count.
  let savedReplayRoll = null;
  let extraRollRes = null;
  let obsCalls = 0;
  const hostileChoose = sTrace.raidOptions({
    chooseIntent(input) {
      obsCalls += 1;
      savedReplayRoll = input.roll;
      extraRollRes = input.roll('cheat_extra', 99);
      return Promise.reject(new Error('observer_async_fail'));
    },
  }).chooseIntent;
  let hostileRolls = 0;
  const hostileDec = hostileChoose(makeDecisionInput(WORLD_A, () => { hostileRolls += 1; return 0.75; }));
  assert.equal(hostileRolls, 1);
  assert.deepEqual(hostileDec, baselineDecision);
  assert.equal(obsCalls, 1);
  assert.equal(extraRollRes.ok, false);
  assert.equal(savedReplayRoll('tie_break', 0).reason, 'observer_inactive');

  const throwingChoose = sTrace.raidOptions({
    chooseIntent() { throw new Error('observer_boom'); },
  }).chooseIntent;
  let throwRolls = 0;
  assert.deepEqual(
    throwingChoose(makeDecisionInput(WORLD_A, () => { throwRolls += 1; return 0.75; })),
    baselineDecision
  );
  assert.equal(throwRolls, 1);

  // Explicit null suppresses; async/getter rejected.
  assert.equal(Object.hasOwn(sTrace.raidOptions({ chooseIntent: null }), 'chooseIntent'), false);
  assert.equal(sTrace.raidOptions({ chooseIntent: async () => {} }).reason, 'invalid_options');
  const getterRaid = {};
  Object.defineProperty(getterRaid, 'chooseIntent', { enumerable: true, get() { throw new Error('getter_ran'); } });
  assert.equal(sTrace.raidOptions(getterRaid).reason, 'accessor_property');

  // After dispose, direct wrapper no longer invokes observer.
  let postDisposeCalls = 0;
  const trackedChoose = sOff.raidOptions({ chooseIntent() { postDisposeCalls += 1; } }).chooseIntent;
  sOff.dispose();
  trackedChoose(makeDecisionInput(WORLD_A, () => 0.75));
  assert.equal(postDisposeCalls, 0);

  // Verify room switch to ROOM_2 invalidates wrapper issued inside ROOM_1.
  const gSwitch = makeGame(t, { worldPorts: { seed: { tactics: true, trace: false } } });
  const sSwitch = createSeedSession(gSwitch, { world: { generatorVersion: 2 } });
  const r1Obj = makeHostRoom(WORLD_A, ROOM_1, {});
  r1Obj._effects.beginHostRoom({});
  gSwitch.multiplayerRuntime = { session: r1Obj };
  let r1ObsCalls = 0;
  const r1Choose = sSwitch.raidOptions({ chooseIntent() { r1ObsCalls += 1; } }).chooseIntent;
  r1Choose(makeDecisionInput(WORLD_A, () => 0.2));
  assert.equal(r1ObsCalls, 1);
  const r2Obj = makeHostRoom(WORLD_A, ROOM_2, {});
  r2Obj._effects.beginHostRoom({});
  gSwitch.multiplayerRuntime = { session: r2Obj };
  r1Choose(makeDecisionInput(WORLD_A, () => 0.2));
  assert.equal(r1ObsCalls, 1);
});

function makeWildStreamRoll(seed) {
  return (key) => {
    let h = 2166136261;
    const text = `${seed}/${key}`;
    for (let i = 0; i < text.length; i += 1) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
    return ((h ^ (h >>> 15)) >>> 0) / 4294967296;
  };
}

function makeWildStreamForSliceTest(t) {
  const pos = (x, z, y = 1.5) => ({ x, y, z });
  const graph = {
    sampleMacro(x) {
      return {
        biome: 'swamp',
        height: 1.5,
        heightM: 1.5,
        walkableY: 1.5,
        slope: 0,
        isWater: x > 40,
        isLava: false,
        cliffiness: 0,
        waterY: 1.5,
      };
    },
  };
  const makeGroup = () => ({
    visible: true,
    parent: null,
    children: [],
    userData: {},
    rotation: { x: 0, y: 0, z: 0 },
    position: { x: 0, y: 0, z: 0, set() {}, copy() {} },
    add(c) { if (c) { c.parent = this; this.children.push(c); } },
    remove(c) {
      const i = this.children.indexOf(c);
      if (i >= 0) this.children.splice(i, 1);
      if (c && c.parent === this) c.parent = null;
    },
    removeFromParent() {},
    traverse(fn) { fn(this); },
  });
  const game = {
    seed: 'wp21w2_wild',
    activeWorldId: WORLD_A,
    macroGraph: graph,
    actorGroup: makeGroup(),
    worldEntities: [],
    combat: { inCombat: false, combatants: new Map() },
    party: [{ id: HERO_ID, position: pos(0, 0), hp: 30, alive: true }],
    worldClock: {
      getHourOfDayFloat: () => 12,
      getCalendarDate: () => ({ day: 1, phase: 'noon', season: 'spring' }),
      getTotalGameSeconds: () => 12 * 3600,
      getActivePauseReasons: () => [],
    },
    hud: { banners: [], showRegionBanner() {} },
    _beginCombatEncounterWithNearby() {},
    _spawnUnitEntity() { return null; },
    _rebuildInteractableCache() {},
  };
  const makePondSite = (id, cx, cz) => ({
    id,
    center: pos(cx, cz),
    radiusM: 12,
    capacity: 1,
    habitatId: 'marsh',
    species: 'frog',
    anchors: [
      { id: `${id}_reeds`, kind: 'reeds', slots: 1, pos: pos(cx, cz) },
      { id: `${id}_bank`, kind: 'bank', slots: 1, pos: pos(cx + 1, cz) },
      { id: `${id}_water`, kind: 'water', slots: 1, pos: pos(cx + 2, cz), water: true },
    ],
  });
  let facts = [];
  const ws = new WildernessStream(game, {
    worldId: WORLD_A,
    topology: createSettlementTopology({ fixed: [], secondary: [], frontier: [], roads: [] }),
    densityByRing: { R1: 0, R2: 0, R3: 0 },
    wildReachable: () => true,
    wildFacts: () => { const out = facts; facts = []; return out; },
    wildStreaming: true,
    seed: { ecology: true, growth: { version: 1, expansion: false, motion: true } },
    wildSiteProvider: ({ region }) => (
      region.regionId === 'outer/0/0'
        ? [makePondSite('pond_a', 2, 2), makePondSite('pond_b', 30, 2)]
        : []
    ),
  });
  t.after(() => ws.dispose());
  const stepAt = (tick, px, pz) => ws.step({
    tick,
    dtMs: 100,
    simMs: tick * 100,
    gameSec: 12 * 3600 + tick,
    gameSeconds: 12 * 3600 + tick,
    worldId: WORLD_A,
    domainId: 0,
    floorId: 0,
    revision: tick,
    date: { day: 1, hour: 12, phase: 'noon', season: 'spring' },
    weather: 'clear',
  }, [{ actorId: HERO_ID, pos: pos(px, pz), alive: true }]);
  return { ws, stepAt, pushFact: (f) => facts.push(f) };
}

test('validateGrowthSnapshot: real FamilyRuntime/WildernessStream population.wild.data.sites cross-checks', (t) => {
  // Real FamilyRuntime.serialize() baseline shape passes validation.
  const fr = new FamilyRuntime({
    worldId: WORLD_A,
    wildReachable: () => true,
    observeWild: () => [],
    animalReachable: () => false,
    canCare: () => false,
  }, makeWildStreamRoll('wp21w2_fr'));
  t.after(() => fr.dispose());
  const frSnap = clone(fr.serialize());
  assert.equal(frSnap.version, 1);
  assert.equal(frSnap.wild.schemaVersion, 1);
  assert.deepEqual(frSnap.wild.data.sites, []);
  const frCheck = validateGrowthSnapshot(makeBaseSnapshot({ policy: null }), {
    worldId: WORLD_A,
    unifiedWorld: {
      version: 1,
      wild: { population: frSnap, active: { schemaVersion: 1, data: { camps: [], lords: [] } }, dormant: [] },
    },
  });
  assert.equal(frCheck.ok, true, `${frCheck.reason} @ ${frCheck.path}`);

  // Real WildernessStream with two marsh frog sites (active + dormant-merged + death).
  const { ws, stepAt, pushFact } = makeWildStreamForSliceTest(t);
  stepAt(1, 2, 2);
  const liveSites = ws.population.wild.serialize().data.sites;
  assert.equal(liveSites.length, 2);
  const activeWild = clone(ws.serialize());
  assert.equal(activeWild.population.version, 1);
  assert.equal(activeWild.population.wild.schemaVersion, 1);
  assert.equal(activeWild.population.wild.data.sites.length, 2);

  const [siteA, siteB] = activeWild.population.wild.data.sites;
  const frogA = siteA.members[0];
  const frogB = siteB.members[0];
  assert.ok(frogA && frogB && frogA.actorId !== frogB.actorId);
  assert.equal(frogA.alive, true);
  assert.equal(frogB.alive, true);

  const wrapWorld = (wild) => ({ version: 1, wild });
  const snapWithFrogs = (members) => makeBaseSnapshot({
    policy: { version: 1, policyVersion: 1, poolVersion: 1, expansion: false },
    members: sortMembers(members),
  });
  const baseFrogMembers = [
    { actorId: frogA.actorId, siteId: siteA.site.id, revision: 0, alive: true, speciesId: frogA.look.speciesId, tier: frogA.look.tier },
    { actorId: frogB.actorId, siteId: siteB.site.id, revision: 0, alive: true, speciesId: frogB.look.speciesId, tier: frogB.look.tier },
  ];
  const activeOk = validateGrowthSnapshot(snapWithFrogs(baseFrogMembers), {
    worldId: WORLD_A,
    unifiedWorld: wrapWorld(activeWild),
  });
  assert.equal(activeOk.ok, true, `${activeOk.reason} @ ${activeOk.path}`);

  // Cross-site duplicate actor in production nested path is rejected even with empty growth.members.
  const dupAcrossSites = clone(activeWild);
  dupAcrossSites.population.wild.data.sites[1].members.push(clone(frogA));
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), { unifiedWorld: wrapWorld(dupAcrossSites) }).reason,
    'duplicate_wild_actor'
  );
  // Same-site duplicate actor is rejected.
  const dupSameSite = clone(activeWild);
  dupSameSite.population.wild.data.sites[0].members.push(clone(frogA));
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), { unifiedWorld: wrapWorld(dupSameSite) }).reason,
    'duplicate_wild_actor'
  );
  // Minimal nested shape without optional header keys also detects cross-site duplicates.
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), {
      unifiedWorld: {
        version: 1,
        wild: {
          population: {
            wild: {
              data: {
                sites: [
                  { site: { id: 'site_a' }, members: [{ actorId: frogA.actorId }] },
                  { site: { id: 'site_b' }, members: [{ actorId: frogA.actorId }] },
                ],
              },
            },
          },
        },
      },
    }).reason,
    'duplicate_wild_actor'
  );

  // restoreServices rejects cross-site duplicate before mutating live growthRuntime.
  const gRestore = makeGame(t, { withInventory: true });
  const initialSnap = makeBaseSnapshot();
  const rt = makeRuntimeAdapter({ initialState: initialSnap });
  assert.equal(attachGrowthRuntime(gRestore, rt).ok, true);
  assert.throws(() => restoreServices(gRestore, {
    growth: makeBaseSnapshot({ policy: { version: 1, policyVersion: 1, poolVersion: 2, expansion: true } }),
    unifiedWorld: wrapWorld(dupAcrossSites),
  }), /duplicate_wild_actor/);
  assert.deepEqual(rt.getState(), initialSnap);

  // Cross-camp and cross-site collisions against active/dormant camps.
  const fixtureCamps = makeUnifiedWorldFixture();
  const dupWithActiveCamp = clone(activeWild);
  dupWithActiveCamp.active = clone(fixtureCamps.wild.active);
  dupWithActiveCamp.active.data.camps[0].actors.push({ actorId: frogA.actorId, alive: true });
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), { unifiedWorld: wrapWorld(dupWithActiveCamp) }).reason,
    'duplicate_wild_actor'
  );
  const dupWithDormantCamp = clone(activeWild);
  dupWithDormantCamp.dormant = clone(fixtureCamps.wild.dormant);
  dupWithDormantCamp.dormant[0][1].data.camps[0].actors.push({ actorId: frogA.actorId, alive: true });
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), { unifiedWorld: wrapWorld(dupWithDormantCamp) }).reason,
    'duplicate_wild_actor'
  );

  const combinedWild = clone(activeWild);
  combinedWild.active = clone(fixtureCamps.wild.active);
  combinedWild.dormant = clone(fixtureCamps.wild.dormant);
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteB.site.id, revision: 0 },
    ]), { unifiedWorld: wrapWorld(combinedWild) }).reason,
    'cross_site_member'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, campId: 'camp_north', revision: 0 },
    ]), { unifiedWorld: wrapWorld(combinedWild) }).reason,
    'cross_camp_member'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: ACTOR_1, siteId: siteA.site.id, revision: 0 },
    ]), { unifiedWorld: wrapWorld(combinedWild) }).reason,
    'cross_site_member'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 0, tier: 3 },
    ]), { unifiedWorld: wrapWorld(combinedWild) }).reason,
    'forged_upgrade'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 0, speciesId: 'wolf' },
    ]), { unifiedWorld: wrapWorld(combinedWild) }).reason,
    'species_mismatch'
  );

  // Move far away so WildernessStream unmounts both sites to dormantWild and merges them on serialize().
  stepAt(2, 2000, 2);
  assert.equal(ws.population.wild.serialize().data.sites.length, 0);
  const dormantWild = clone(ws.serialize());
  assert.equal(dormantWild.population.wild.data.sites.length, 2);
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs(baseFrogMembers), { unifiedWorld: wrapWorld(dormantWild) }).ok,
    true
  );
  const dupDormantSites = clone(dormantWild);
  dupDormantSites.population.wild.data.sites[1].members.push(clone(frogA));
  assert.equal(
    validateGrowthSnapshot(makeBaseSnapshot({ members: [] }), { unifiedWorld: wrapWorld(dupDormantSites) }).reason,
    'duplicate_wild_actor'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 1, alive: false },
    ]), { unifiedWorld: wrapWorld(dormantWild) }).reason,
    'alive_member_mismatch'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 1, tombstone: { dead: true } },
    ]), { unifiedWorld: wrapWorld(dormantWild) }).reason,
    'tombstone_conflict'
  );

  // Return, kill frogA, verify bidirectional death checks for both active and dormant-merged snapshots.
  stepAt(3, 2, 2);
  pushFact({ eventId: 'wp21w2_kill_frog_a', type: 'combat.death', payload: { targetId: frogA.actorId } });
  stepAt(4, 2, 2);
  assert.equal(ws.population.hasWildActor(frogA.actorId), false);
  const activeDeadWild = clone(ws.serialize());
  stepAt(5, 2000, 2);
  assert.equal(ws.population.wild.serialize().data.sites.length, 0);
  const dormantDeadWild = clone(ws.serialize());

  for (const [label, snapWild] of [['activeDead', activeDeadWild], ['dormantDead', dormantDeadWild]]) {
    const rowA = snapWild.population.wild.data.sites.find((g) => g.site.id === siteA.site.id);
    assert.equal(rowA.members[0].alive, false, label);
    assert.equal(
      validateGrowthSnapshot(snapWithFrogs([
        { actorId: frogA.actorId, siteId: siteA.site.id, revision: 2, alive: true },
      ]), { unifiedWorld: wrapWorld(snapWild) }).reason,
      'dead_member_mismatch',
      label
    );
    assert.equal(
      validateGrowthSnapshot(snapWithFrogs([
        { actorId: frogA.actorId, siteId: siteA.site.id, revision: 2, alive: false },
      ]), { unifiedWorld: wrapWorld(snapWild) }).ok,
      true,
      label
    );
    assert.equal(
      validateGrowthSnapshot(snapWithFrogs([
        { actorId: frogA.actorId, siteId: siteA.site.id, revision: 2, alive: false, tombstone: { dead: true, day: 1 } },
      ]), { unifiedWorld: wrapWorld(snapWild) }).ok,
      true,
      label
    );
    assert.equal(
      validateGrowthSnapshot(snapWithFrogs([
        { actorId: frogB.actorId, siteId: siteB.site.id, revision: 2, alive: false },
      ]), { unifiedWorld: wrapWorld(snapWild) }).reason,
      'alive_member_mismatch',
      label
    );
    assert.equal(
      validateGrowthSnapshot(snapWithFrogs([
        { actorId: frogB.actorId, siteId: siteB.site.id, revision: 2, tombstone: { dead: true, day: 1 } },
      ]), { unifiedWorld: wrapWorld(snapWild) }).reason,
      'tombstone_conflict',
      label
    );
  }

  // Orphan member (unknown actor or depleted site without tombstone) rejected; tombstoned passes.
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: ACTOR_3, siteId: siteA.site.id, revision: 0, alive: true },
    ]), { unifiedWorld: wrapWorld(activeWild) }).reason,
    'orphaned_member'
  );
  const depletedWild = clone(dormantWild);
  depletedWild.population.wild.data.sites[0].members = [];
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 1, alive: true },
    ]), { unifiedWorld: wrapWorld(depletedWild) }).reason,
    'orphaned_member'
  );
  assert.equal(
    validateGrowthSnapshot(snapWithFrogs([
      { actorId: frogA.actorId, siteId: siteA.site.id, revision: 1, alive: false, tombstone: { dead: true, day: 2 } },
    ]), { unifiedWorld: wrapWorld(depletedWild) }).ok,
    true
  );
});

test('validateGrowthSnapshot: rejects flat population.data, malformed shapes, dangerous keys, and getters without invocation', () => {
  const emptySnap = makeBaseSnapshot({ policy: null, members: [] });
  const checkPop = (population) => validateGrowthSnapshot(emptySnap, {
    unifiedWorld: { version: 1, wild: { population } },
  });
  const makeGoodPop = () => ({
    version: 1,
    wild: {
      schemaVersion: 1,
      data: {
        sites: [
          {
            site: { id: 'site_ok' },
            members: [{ actorId: ACTOR_WILD, alive: true, look: { actorId: ACTOR_WILD, speciesId: 'frog', tier: 0 } }],
          },
        ],
      },
    },
    domestic: { schemaVersion: 1, day: 0, simMs: 0, seen: [], records: [] },
  });

  // Omitted or null population remains accepted.
  assert.equal(validateGrowthSnapshot(emptySnap, { unifiedWorld: { version: 1, wild: {} } }).ok, true);
  assert.equal(checkPop(null).ok, true);

  // Null-prototype plain records are accepted.
  const nullProtoSite = Object.assign(Object.create(null), { id: 'site_np' });
  const nullProtoEntry = Object.assign(Object.create(null), { site: nullProtoSite, members: [] });
  const nullProtoData = Object.assign(Object.create(null), { sites: [nullProtoEntry] });
  const nullProtoWild = Object.assign(Object.create(null), { schemaVersion: 1, data: nullProtoData });
  const nullProtoPop = Object.assign(Object.create(null), { version: 1, wild: nullProtoWild });
  assert.equal(checkPop(nullProtoPop).ok, true);

  class CustomObj {}
  class CustomArray extends Array {}
  const sparseSites = [];
  sparseSites.length = 1;
  const extraKeySites = [];
  extraKeySites.extra = 1;
  const sparseMembers = [];
  sparseMembers.length = 1;

  const flatDupSites = [
    { site: { id: 'site_a' }, members: [{ actorId: ACTOR_WILD, alive: true }] },
    { site: { id: 'site_b' }, members: [{ actorId: ACTOR_WILD, alive: true }] },
  ];

  const badPopulations = [
    ['legacy_flat_shape', { schemaVersion: 1, data: { sites: [{ site: { id: 'site_a' }, members: [{ actorId: ACTOR_WILD }] }] } }],
    ['legacy_flat_dup', { schemaVersion: 1, data: { sites: flatDupSites } }],
    ['dual_wild_and_data', { ...makeGoodPop(), data: { sites: [] } }],
    ['top_schemaVersion', { ...makeGoodPop(), schemaVersion: 1 }],
    ['empty_object', {}],
    ['missing_wild', { version: 1 }],
    ['wild_null', { version: 1, wild: null }],
    ['wild_string', { version: 1, wild: 'bad' }],
    ['wild_custom_proto', { version: 1, wild: new CustomObj() }],
    ['bad_version_2', { ...makeGoodPop(), version: 2 }],
    ['bad_version_0', { ...makeGoodPop(), version: 0 }],
    ['bad_version_str', { ...makeGoodPop(), version: '1' }],
    ['bad_schemaVersion', { version: 1, wild: { schemaVersion: 2, data: { sites: [] } } }],
    ['wild_missing_data', { version: 1, wild: { schemaVersion: 1 } }],
    ['wild_direct_sites', { version: 1, wild: { schemaVersion: 1, sites: [] } }],
    ['wild_data_null', { version: 1, wild: { schemaVersion: 1, data: null } }],
    ['wild_data_missing_sites', { version: 1, wild: { schemaVersion: 1, data: {} } }],
    ['sites_not_array', { version: 1, wild: { schemaVersion: 1, data: { sites: {} } } }],
    ['sites_custom_array', { version: 1, wild: { schemaVersion: 1, data: { sites: new CustomArray() } } }],
    ['sites_sparse', { version: 1, wild: { schemaVersion: 1, data: { sites: sparseSites } } }],
    ['sites_extra_key', { version: 1, wild: { schemaVersion: 1, data: { sites: extraKeySites } } }],
    ['pop_string', 'bad'],
    ['pop_array', []],
    ['pop_date', new Date()],
    ['pop_inherited_wild', Object.create({ wild: { schemaVersion: 1, data: { sites: [] } } })],
    ['domestic_string', { ...makeGoodPop(), domestic: 'bad' }],
    ['domestic_null', { ...makeGoodPop(), domestic: null }],
    ['site_row_null', { version: 1, wild: { schemaVersion: 1, data: { sites: [null] } } }],
    ['site_missing', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ members: [] }] } } }],
    ['site_id_empty', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: '' }, members: [] }] } } }],
    ['site_id_ws', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: ' site_a ' }, members: [] }] } } }],
    ['duplicate_site_id', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 'dup' }, members: [] }, { site: { id: 'dup' }, members: [] }] } } }],
    ['members_missing', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' } }] } } }],
    ['members_null', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: null }] } } }],
    ['members_sparse', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: sparseMembers }] } } }],
    ['member_null', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [null] }] } } }],
    ['member_missing_id', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ alive: true }] }] } } }],
    ['member_alive_str', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ actorId: ACTOR_WILD, alive: 'false' }] }] } } }],
    ['member_look_null', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ actorId: ACTOR_WILD, look: null }] }] } } }],
    ['member_look_actor_mismatch', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ actorId: ACTOR_WILD, look: { actorId: ACTOR_1, speciesId: 'frog', tier: 0 } }] }] } } }],
    ['member_look_bad_species', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ actorId: ACTOR_WILD, look: { speciesId: '', tier: 0 } }] }] } } }],
    ['member_look_bad_tier', { version: 1, wild: { schemaVersion: 1, data: { sites: [{ site: { id: 's' }, members: [{ actorId: ACTOR_WILD, look: { speciesId: 'frog', tier: 1.5 } }] }] } } }],
  ];
  for (const [label, pop] of badPopulations) {
    const res = checkPop(pop);
    assert.equal(res.ok, false, `expected reject for ${label}`);
    assert.equal(res.reason, 'invalid_unified_world', `${label}: got ${res.reason}`);
  }

  // Dangerous own keys, symbol keys, and non-enumerable properties.
  for (const key of ['__proto__', 'constructor', 'prototype']) {
    const p = makeGoodPop();
    Object.defineProperty(p, key, { value: {}, enumerable: true });
    assert.equal(checkPop(p).reason, 'dangerous_property', `pop.${key}`);
  }
  const uwProto = Object.defineProperty({ version: 1, wild: {} }, '__proto__', { value: {}, enumerable: true });
  assert.equal(validateGrowthSnapshot(emptySnap, { unifiedWorld: uwProto }).reason, 'dangerous_property');
  const wildProto = Object.defineProperty({}, '__proto__', { value: {}, enumerable: true });
  assert.equal(validateGrowthSnapshot(emptySnap, { unifiedWorld: { version: 1, wild: wildProto } }).reason, 'dangerous_property');
  const nestedProto = makeGoodPop();
  Object.defineProperty(nestedProto.wild.data.sites[0].members[0], 'constructor', { value: {}, enumerable: true });
  assert.equal(checkPop(nestedProto).reason, 'dangerous_property');

  const symPop = makeGoodPop();
  symPop[Symbol('k')] = 1;
  assert.equal(checkPop(symPop).reason, 'invalid_field_key');

  const nonEnumPop = makeGoodPop();
  Object.defineProperty(nonEnumPop.wild, 'hidden', { value: 1, enumerable: false });
  assert.equal(checkPop(nonEnumPop).reason, 'non_enumerable_property');

  // Accessor properties at every level are rejected without executing any getter.
  let getterCalls = 0;
  const defineTrap = (obj, key) => {
    Object.defineProperty(obj, key, {
      enumerable: true,
      configurable: true,
      get() { getterCalls += 1; return {}; },
    });
  };
  const getterWild = {};
  defineTrap(getterWild, 'population');
  assert.equal(validateGrowthSnapshot(emptySnap, { unifiedWorld: { version: 1, wild: getterWild } }).reason, 'accessor_property');

  const getterTargets = [
    ['pop.wild', (p) => defineTrap(p, 'wild')],
    ['pop.data', (p) => defineTrap(p, 'data')],
    ['pop.domestic', (p) => defineTrap(p, 'domestic')],
    ['wild.data', (p) => defineTrap(p.wild, 'data')],
    ['data.sites', (p) => defineTrap(p.wild.data, 'sites')],
    ['sites[0]', (p) => defineTrap(p.wild.data.sites, 0)],
    ['sites[0].site', (p) => defineTrap(p.wild.data.sites[0], 'site')],
    ['site.id', (p) => defineTrap(p.wild.data.sites[0].site, 'id')],
    ['sites[0].members', (p) => defineTrap(p.wild.data.sites[0], 'members')],
    ['members[0]', (p) => defineTrap(p.wild.data.sites[0].members, 0)],
    ['member.actorId', (p) => defineTrap(p.wild.data.sites[0].members[0], 'actorId')],
    ['member.alive', (p) => defineTrap(p.wild.data.sites[0].members[0], 'alive')],
    ['member.look', (p) => defineTrap(p.wild.data.sites[0].members[0], 'look')],
    ['look.speciesId', (p) => defineTrap(p.wild.data.sites[0].members[0].look, 'speciesId')],
  ];
  for (const [label, mut] of getterTargets) {
    const p = makeGoodPop();
    mut(p);
    assert.equal(checkPop(p).reason, 'accessor_property', label);
  }

  // Wrapper ctx.unifiedWorld getter is rejected in createGrowthSlice().prepare without firing.
  const slice = createGrowthSlice();
  const trapCtx = { game: { activeWorldId: WORLD_A } };
  defineTrap(trapCtx, 'unifiedWorld');
  assert.equal(slice.prepare(makeBaseSnapshot(), trapCtx).reason, 'accessor_property');
  assert.equal(getterCalls, 0);
});

test('createGrowthSlice live transaction exposes frozen idempotent pre-apply abort hook', (t) => {
  const initialSnap = makeBaseSnapshot();
  const nextSnap = makeBaseSnapshot({ policy: { version: 1, policyVersion: 1, poolVersion: 2, expansion: true } });
  const sentinelPending = makeBaseSnapshot({ policy: { version: 1, policyVersion: 1, poolVersion: 3, expansion: true } });
  const rt = makeRuntimeAdapter({ initialState: initialSnap, withCatalog: true });
  const game = makeGame(t, { growthRuntime: rt, pendingGrowthState: sentinelPending });
  const ctx = { game };
  const slice = createGrowthSlice();
  const tx = slice.prepare(nextSnap, ctx);
  assert.equal(Object.isFrozen(tx), true);
  assert.equal(typeof tx.abort, 'function');
  assert.equal(tx.abort, tx.rollback);

  // Calling abort twice before apply rolls back staged prepare + catalog once without touching live state.
  assert.deepEqual(tx.abort(), { ok: true });
  assert.deepEqual(tx.abort(), { ok: true });
  assert.equal(rt.catalogRollbackCount, 1);
  assert.equal(rt.rollbackCount, 1);
  assert.deepEqual(rt.getState(), initialSnap);
  assert.equal(game.pendingGrowthState, sentinelPending);
  assert.equal(ctx.onGrowthStateCommitted, undefined);
  assert.equal(tx.apply().reason, 'invalid_prepare_state');
  assert.deepEqual(rt.getState(), initialSnap);
});
