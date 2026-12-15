import test from 'node:test';
import assert from 'node:assert/strict';
import { compileSlicePlan } from '../src/save/slices/SlicePlan.js';
import { SessionSnapshots } from '../src/save/slices/SessionSnapshots.js';
import { SaveMigrationRegistry, CANONICAL_SAVE_SCHEMA_VERSION } from '../src/save/SaveMigrationRegistry.js';
import { adaptLegacyCapturePayload, verifySavePayloadIntegrity } from '../src/save/LegacySaveAdapter.js';
import { SerialFeatureActivator } from '../src/features/SerialFeatureActivator.js';
import { toSessionInventory, toCharacterInventory } from '../src/domain/inventory/CharacterInventory.js';
import { InventoryService, normalizeIncomingItemSpec } from '../src/domain/inventory/InventoryService.js';

const identity = envelope => ({ ok: true, envelope });
const snapshots = (defs, migrate = identity) => new SessionSnapshots({ plan: compileSlicePlan(defs), migrate });

function replace(ctx, key, value) {
  const existed = Object.hasOwn(ctx, key);
  const before = ctx[key];
  return {
    apply() { ctx[key] = value; },
    rollback() {
      if (existed) ctx[key] = before;
      else delete ctx[key];
    },
  };
}

function slice(key, overrides = {}) {
  return {
    key, version: 1, aliases: [],
    read: ctx => ctx[key],
    prepare: (value, ctx) => replace(ctx, key, value),
    ...overrides,
  };
}

test('compile detaches and freezes the plan, definitions and aliases without invoking readers', () => {
  const source = [slice('world', { aliases: ['oldWorld'], read: () => assert.fail('early read') })];
  const plan = compileSlicePlan(source);
  assert.ok([plan, plan[0], plan[0].aliases].every(Object.isFrozen));
  source[0].aliases.push('extra');
  source[0].version = 8;
  source.push(slice('late'));
  assert.equal(plan.length, 1);
  assert.deepEqual(plan[0].aliases, ['oldWorld']);
  assert.equal(plan[0].version, 1);
  assert.throws(() => plan[0].aliases.push('late'), TypeError);
  assert.throws(() => new SessionSnapshots({ plan, migrate: null }), TypeError);
});

test('all keys and aliases share one namespace, including coarse feature keys and parent records', () => {
  const economy = slice('coreEconomy', { aliases: ['economy'] });
  for (const defs of [
    [economy, economy], [economy, slice('economy')], [slice('economy'), economy],
    [economy, slice('regionalTrade', { aliases: ['economy'] })],
    [slice('newKey', { aliases: ['old', 'old'] })], [slice('self', { aliases: ['self'] })],
    [slice('extensions'), slice('extensions.tier0Services')], [slice('a.b'), slice('c', { aliases: ['a'] })],
  ]) assert.throws(() => compileSlicePlan(defs), /collision/);
  for (const key of ['', ' white', 'a..b', 'toString', 'a.__proto__', 'constructor', 'schemaVersion', 4]) {
    assert.throws(() => compileSlicePlan([slice(key)]));
  }
  for (const bad of [
    { version: 0 }, { version: 1.1 }, { version: NaN }, { version: '1' }, { aliases: 'old' },
    { aliases: [null] }, { read: null }, { prepare: 1 }, { read: async () => 1 }, { write: () => {} },
  ]) assert.throws(() => compileSlicePlan([slice('x', bad)]));
  for (const defs of [null, {}, [null], Array(1)]) assert.throws(() => compileSlicePlan(defs));
});

test('missing retains prior data, explicit empty values replace it and are prepared exactly once', () => {
  const api = snapshots([slice('state', { aliases: ['oldState', 'firstState'] })]);
  assert.deepEqual(api.capture({}), { canonical: {}, legacy: {} });
  const ctx = { state: 'unchanged' };
  assert.deepEqual(api.restore({}, ctx), { ok: true });
  assert.equal(ctx.state, 'unchanged');
  for (const value of [null, false, 0, '', [], {}]) {
    const pair = { canonical: { state: value }, legacy: { oldState: value } };
    assert.deepEqual(api.capture({ state: value }, { state: { stale: true } }), pair);
    assert.deepEqual(api.capture({}, { firstState: value }), pair);
    assert.deepEqual(api.restore(pair.legacy, ctx), { ok: true });
    assert.deepEqual(ctx.state, value);
  }
  const beforeConflict = ctx.state;
  assert.equal(api.restore({ state: null, oldState: 1 }, ctx).ok, false);
  assert.equal(ctx.state, beforeConflict);
  assert.ok(api.restore({ state: { a: 1, b: 2 }, firstState: { b: 2, a: 1 } }, ctx).ok);
});

test('passthrough fields are detached and owned collections can lose entries without resurrection', () => {
  const prior = { future: { values: [1] }, old: { version: 1, extra: [3], slots: { removed: 1 } } };
  const live = { version: 1, slots: { kept: 2 } };
  const original = structuredClone(prior);
  const api = snapshots([slice('current', { aliases: ['old'] })]);
  const { canonical, legacy } = api.capture({ current: live }, prior);
  assert.deepEqual(canonical, { future: prior.future, current: { ...live, extra: [3] } });
  assert.deepEqual(legacy, { future: prior.future, old: canonical.current });
  canonical.current.slots.kept = 5;
  canonical.current.extra.pop();
  legacy.future.values.push(2);
  assert.equal(live.slots.kept, 2);
  assert.deepEqual(legacy.old, { ...live, extra: [3] });
  assert.deepEqual(canonical.future, prior.future);
  assert.deepEqual(prior, original);
});

test('future envelopes and known slices cannot be overwritten, even through an old name', () => {
  let reads = 0;
  const api = snapshots([slice('world', { aliases: ['old'], read() { reads++; return null; } })]);
  for (const data of [
    { schemaVersion: CANONICAL_SAVE_SCHEMA_VERSION + 1 }, { schemaVersion: 20, version: '21' },
    { world: { version: 2 } }, { old: { schemaVersion: 3 } }, { world: { version: 0 } },
    { world: { version: 1 }, old: { version: 2 } },
  ]) {
    const before = structuredClone(data);
    assert.equal(api.capture({}, data).ok, false);
    assert.equal(api.restore(data, {}).ok, false);
    assert.deepEqual(data, before);
  }
  assert.equal(reads, 0);
  const newer = snapshots([slice('world', { version: 2 })]);
  assert.equal(newer.capture({ world: { version: 3 } }).ok, false);
  assert.equal(newer.capture({ world: { version: 1 } }, { world: { version: 2 } }).ok, false);
  assert.deepEqual(api.capture({}, { unknown: { version: 81 } }).canonical.unknown, { version: 81 });
});

test('non-JSON state fails before migration or publication without calling getters or toJSON', () => {
  let calls = 0;
  const cycle = {};
  cycle.self = cycle;
  const api = snapshots([slice('state')], data => { calls++; return identity(data); });
  for (const bad of [
    NaN, Infinity, -Infinity, 4n, Symbol('id'), () => 0, new Date(0), new Map(), cycle,
    { nested: undefined }, Array(2), [undefined], { [Symbol('hidden')]: 1 },
    { get field() { calls++; } }, { toJSON() { calls++; } },
  ]) {
    assert.equal(api.restore({ state: bad }, {}).ok, false);
    assert.equal(api.capture({ state: bad }).ok, false);
  }
  assert.equal(calls, 0);
});

test('migration and preparation complete before any mutation, including injected stock preparation', () => {
  const log = [];
  const source = { one: 1, oldStock: { receipt: 'saved' }, last: 3 };
  const ctx = { one: 0 };
  function staged(key) {
    return slice(key, {
      prepare(value, target) {
        log.push('prepare ' + key);
        assert.deepEqual(target, { one: 0 });
        const change = replace(target, key, value);
        return { ...change, apply() { log.push('apply ' + key); change.apply(); } };
      },
    });
  }
  const api = snapshots([staged('one'), { ...staged('stock'), aliases: ['oldStock'] }, staged('last')], data => {
    log.push('migrate');
    data.one = 2;
    return identity(data);
  });
  assert.deepEqual(api.restore(source, ctx), { ok: true });
  assert.deepEqual(log, ['migrate', 'prepare one', 'prepare stock', 'prepare last',
    'apply one', 'apply stock', 'apply last']);
  assert.deepEqual(ctx, { one: 2, stock: { receipt: 'saved' }, last: 3 });
  ctx.stock.receipt = 'changed';
  assert.deepEqual(source, { one: 1, oldStock: { receipt: 'saved' }, last: 3 });
});

test('a broken migration or invalid final preparation never applies the first slice', () => {
  let writes = 0;
  const first = slice('first', { prepare: () => ({ apply() { writes++; }, rollback() { writes++; } }) });
  const raw = { first: 1, last: 2 };
  for (const migrate of [
    () => { throw Error('broken'); }, () => ({ ok: false, code: 'PROTECTED' }),
    () => ({ ok: true, readOnlyProtected: true, envelope: raw }), () => ({ ok: true }),
    () => identity({ ...raw, schemaVersion: 99 }), () => identity({ ...raw, bad: Infinity }),
  ]) assert.equal(snapshots([first], migrate).restore(raw, {}).ok, false);
  for (const prepare of [
    () => { throw Error('corrupt'); }, () => ({ ok: false, reason: 'damaged' }), () => null,
    () => ({ apply() {} }), () => ({ async apply() {}, rollback() {} }), () => Promise.resolve({}),
  ]) assert.equal(snapshots([first, slice('last', { prepare })]).restore(raw, {}).ok, false);
  assert.equal(writes, 0);
});

test('a partially applied slice rolls back first, even when its undo fails, and retry is clean', () => {
  const data = { a: 1, b: 2, c: 3, d: 4 };
  const ctx = { a: 0 };
  const log = [];
  let fault = 'throw';
  const api = snapshots(Object.keys(data).map(key => slice(key, {
    prepare(value, target) {
      const change = replace(target, key, value);
      return {
        apply() {
          change.apply();
          log.push('+' + key);
          if (key !== 'c' || !fault) return;
          if (fault === 'throw') throw Error('damaged');
          return { ok: false, reason: 'refused' };
        },
        rollback() {
          log.push('-' + key);
          change.rollback();
          if (key === 'c' && fault === 'undo') throw Error('undo failed');
        },
      };
    },
  })));
  for (fault of ['throw', 'reject', 'undo']) {
    const result = api.restore(data, ctx);
    assert.equal(result.ok, false);
    assert.match(result.reason, fault === 'undo' ? /ROLLBACK_FAILED.*undo failed/ : /damaged|refused/);
    assert.deepEqual(log.splice(0), ['+a', '+b', '+c', '-c', '-b', '-a']);
    assert.deepEqual(ctx, { a: 0 });
  }
  fault = null;
  assert.deepEqual(api.restore(data, ctx), { ok: true });
  assert.deepEqual(api.capture(ctx).canonical, data);
});

test('nested operations cannot observe a partial save and separate sessions share no prior data', () => {
  const busy = { ok: false, reason: 'SNAPSHOT_BUSY' };
  const api = snapshots([slice('state', {
    read(ctx) {
      assert.deepEqual(api.restore({}, ctx), busy);
      return ctx.state;
    },
    prepare(value, ctx) {
      return {
        apply() { ctx.state = value; assert.deepEqual(api.capture(ctx), busy); },
        rollback() { delete ctx.state; },
      };
    },
  })]);
  const ctx = { sessionId: 'a' };
  assert.ok(api.restore({ state: 3, unknown: true }, ctx).ok);
  assert.deepEqual(api.capture(ctx).canonical, { state: 3 });
  assert.deepEqual(api.capture({ sessionId: 'b' }).canonical, {});
  assert.deepEqual(api.capture(ctx).canonical, { state: 3 });
});

// Mirror the two main.js writers. The application owns the surrounding envelope
// and only queues the validated world and quest data until their runtimes exist.
function mainSlices() {
  return [
    slice('extensions.tier0Services.unifiedWorld', {
      aliases: ['tier0Services.unifiedWorld'],
      read: game => game.unifiedWorld?.serialize() ?? game.pendingUnifiedWorld ?? null,
      prepare: (value, game) => replace(game, 'pendingUnifiedWorld', value),
    }),
    slice('extensions.tier0Services.seedQuests', {
      aliases: ['tier0Services.seedQuests'],
      read: game => game.seedQuestRuntime?.serialize() || game.pendingSeedQuests || null,
      prepare: (value, game) => replace(game, 'pendingSeedQuests', value),
    }),
    slice('extensions.wave5Extensions.featureSlices', {
      aliases: ['wave5ExtensionSlices', 'extensions.wave5ExtensionSlices'],
      read: game => game.serialFeatureActivator?.collectSerializedSlices() ?? game.savedSlices,
      prepare: (value, game) => replace(game, 'savedSlices', value),
    }),
  ];
}

function legacySave() {
  return adaptLegacyCapturePayload({
    version: 19, schemaVersion: 19, savedAt: 1000, seed: 'fixture',
    hero: { id: 'hero_0', name: 'Aya', raceId: 'elf', classId: 'wizard', hp: 20, maxHp: 20, level: 1 },
    tier0Services: {
      unifiedWorld: { version: 1, key: 'world_a', mode: 'TURN_BASED', tickId: 0, battle: null },
      seedQuests: { worldId: 'world_a', events: {}, rewards: { claims: [] }, director: { digest: 'abc' } },
      futureService: { version: 8, tags: [] },
    },
    wave5ExtensionSlices: { companions: { roster: ['bird'], activePetId: null }, mounts: [], unseen: false },
    extensions: { future: { flags: [false, 0] } },
  });
}

test('one live read per service supplies both main projections and pending values survive startup', () => {
  const reads = [];
  const { tier0Services, wave5ExtensionSlices } = legacySave();
  const { unifiedWorld, seedQuests } = tier0Services;
  const game = {
    unifiedWorld: { serialize() { reads.push('world'); return unifiedWorld; } },
    seedQuestRuntime: { serialize() { reads.push('quests'); return seedQuests; } },
    serialFeatureActivator: { collectSerializedSlices() { reads.push('features'); return wave5ExtensionSlices; } },
  };
  const api = snapshots(mainSlices());
  const pair = api.capture(game);
  assert.deepEqual(reads, ['world', 'quests', 'features']);
  assert.deepEqual(pair.canonical, { extensions: {
    tier0Services: { unifiedWorld, seedQuests }, wave5Extensions: { featureSlices: wave5ExtensionSlices },
  } });
  assert.deepEqual(pair.legacy, { tier0Services: { unifiedWorld, seedQuests }, wave5ExtensionSlices });
  const next = {};
  assert.deepEqual(api.restore(pair.legacy, next), { ok: true });
  assert.deepEqual(api.capture(next), pair);
  pair.legacy.tier0Services.seedQuests.rewards.claims.push('new');
  assert.deepEqual(pair.canonical.extensions.tier0Services.seedQuests.rewards.claims, []);
  assert.deepEqual(next.pendingSeedQuests.rewards.claims, []);
  assert.deepEqual(seedQuests.rewards.claims, []);
});

test('V19 migration, disabled feature activation, signed V20 resave and reload retain unknown data', async t => {
  const raw = legacySave();
  const original = structuredClone(raw);
  const registry = new SaveMigrationRegistry();
  const api = snapshots(mainSlices(), data => registry.migrateSaveEnvelope(data));
  const game = {};
  assert.deepEqual(api.restore(raw, game), { ok: true });
  assert.deepEqual(game.pendingUnifiedWorld, raw.tier0Services.unifiedWorld);
  assert.deepEqual(game.pendingSeedQuests, raw.tier0Services.seedQuests);
  assert.deepEqual(game.savedSlices, raw.wave5ExtensionSlices);
  const activator = new SerialFeatureActivator({ sessionId: 'demo' });
  t.after(() => activator.dispose());
  const report = await activator.activateAllSerially({
    savedSlices: game.savedSlices, onlyFeatureIds: new Set(['companions']),
  });
  assert.deepEqual(report.skippedFeatures, ['companions']);
  assert.equal(report.stages[5].features[0].status, 'DISABLED_SLICE_PRESERVED');
  assert.equal(activator.loader.getInstance('companions'), null);
  game.serialFeatureActivator = activator;
  game.pendingUnifiedWorld.tickId++;
  const { envelope } = registry.migrateSaveEnvelope(raw);
  const before = structuredClone(envelope);
  const { canonical, legacy } = api.capture(game, envelope);
  assert.deepEqual(envelope, before);
  assert.equal(canonical.schemaVersion, CANONICAL_SAVE_SCHEMA_VERSION);
  assert.equal(canonical.contractVersion, envelope.contractVersion);
  assert.equal(verifySavePayloadIntegrity(canonical).checksumVerified, true);
  assert.deepEqual(canonical.extensions.future, raw.extensions.future);
  assert.deepEqual(canonical.extensions.tier0Services.futureService, raw.tier0Services.futureService);
  assert.equal(canonical.extensions.tier0Services.unifiedWorld.tickId, 1);
  assert.deepEqual(canonical.extensions.wave5Extensions.featureSlices, raw.wave5ExtensionSlices);
  assert.ok(!Object.hasOwn(canonical.extensions, 'wave5ExtensionSlices'));
  assert.deepEqual(legacy.wave5ExtensionSlices, raw.wave5ExtensionSlices);
  assert.deepEqual(legacy.tier0Services, canonical.extensions.tier0Services);
  assert.ok(!Object.hasOwn(legacy, 'schemaVersion'));
  const oldFormat = adaptLegacyCapturePayload({ ...raw, ...legacy });
  assert.equal(oldFormat.schemaVersion, 19);
  const migratedAgain = registry.migrateSaveEnvelope(oldFormat);
  assert.ok(migratedAgain.ok);
  assert.deepEqual(migratedAgain.envelope.extensions.tier0Services, canonical.extensions.tier0Services);
  assert.deepEqual(migratedAgain.envelope.extensions.future, raw.extensions.future);
  const fromLegacy = api.capture(game, oldFormat);
  assert.equal(fromLegacy.legacy.schemaVersion, 19);
  assert.deepEqual(fromLegacy.canonical.extensions.tier0Services, canonical.extensions.tier0Services);
  assert.deepEqual(fromLegacy.canonical.extensions.future, raw.extensions.future);
  const reopened = {};
  assert.deepEqual(api.restore(JSON.parse(JSON.stringify(canonical)), reopened), { ok: true });
  assert.deepEqual(api.capture(reopened, canonical).canonical, canonical);
  assert.deepEqual(raw, original);
});

test('a failed registry step and damaged signed data leave the entire session untouched', () => {
  const registry = new SaveMigrationRegistry();
  const raw = legacySave();
  const { envelope } = registry.migrateSaveEnvelope(raw);
  const api = snapshots(mainSlices(), data => registry.migrateSaveEnvelope(data));
  const ctx = { pendingSeedQuests: { worldId: 'keep' } };
  const before = structuredClone(ctx);
  registry.unregisterMigration(19);
  assert.deepEqual(api.restore(raw, ctx), { ok: false, reason: 'UNSUPPORTED_SAVE_VERSION' });
  envelope.extensions.tier0Services.seedQuests = null;
  assert.deepEqual(api.restore(envelope, ctx), { ok: false, reason: 'CHECKSUM_MISMATCH' });
  assert.equal(api.capture(ctx, envelope).ok, false);
  assert.deepEqual(ctx, before);
});

// CharacterInventory owns portable identities. The service remains the sole
// inventory, and its validated session view is never written to the passport.
function inventorySlice() {
  return slice('character.inventory', {
    aliases: ['inventory'],
    read: ctx => toCharacterInventory(ctx.service.getInventory(ctx.actor), ctx.original),
    prepare(entries, ctx) {
      if (!Array.isArray(entries)) throw Error('Invalid inventory');
      const slots = toSessionInventory(entries, ctx.catalog);
      for (const slot of slots) {
        const checked = normalizeIncomingItemSpec(slot);
        if (!checked.ok) throw Error(checked.reason);
      }
      const before = ctx.service.serialize();
      const original = ctx.original;
      return {
        apply() {
          ctx.service.ensureActor(ctx.actor, slots);
          ctx.original = entries;
        },
        rollback() {
          ctx.service.restore(before);
          ctx.original = original;
        },
      };
    },
  });
}

test('portable lots split, consume, rejoin and reload only for their owner, single items stay strict', t => {
  const service = new InventoryService({ defaultMaxStackSize: 3 });
  t.after(() => service.dispose());
  const ctx = { service, actor: 'hero', catalog: { single: { stackable: false } } };
  const lot = { id: 'flour', quantity: 8, instanceId: 'batch', metadata: { quality: 'fine' } };
  const cup = { id: 'cup', quantity: 1, instanceId: 'cup_1', durability: 4 };
  const api = snapshots([inventorySlice()]);
  assert.ok(api.restore({ inventory: [lot, cup] }, ctx).ok);
  assert.deepEqual(service.getInventory('hero').map(row => row.quantity), [3, 3, 2, 1]);
  assert.equal(normalizeIncomingItemSpec(lot).ok, false);
  assert.ok(service.removeItems('hero', [{ id: 'flour', quantity: 3 }]).ok);
  const pair = api.capture(ctx);
  assert.deepEqual(pair.canonical.character.inventory, [{ ...lot, quantity: 5 }, cup]);
  assert.deepEqual(pair.legacy.inventory, pair.canonical.character.inventory);
  assert.ok(api.restore(pair.canonical, ctx).ok);
  assert.deepEqual(api.capture(ctx), pair);
  const foreign = toCharacterInventory(service.getInventory('hero'), []);
  assert.ok(foreign.filter(row => row.id === 'flour').every(row => !Object.hasOwn(row, 'instanceId')));
  const before = service.serialize();
  for (const inventory of [
    [lot, lot], [{ ...cup, quantity: 2 }], [{ ...lot, id: 'single' }], [{ ...lot, metadata: { dye: 'blue' } }],
    [{ ...lot, metadata: { portableStackId: 'other' } }], [{ ...cup, durability: -1 }], null,
  ]) {
    assert.equal(api.restore({ inventory }, ctx).ok, false);
    assert.deepEqual(service.serialize(), before);
  }
  const broken = snapshots([inventorySlice(), slice('later', {
    prepare: () => ({ apply() { throw Error('damaged'); }, rollback() {} }),
  })]);
  assert.equal(broken.restore({ inventory: [], later: 1 }, ctx).ok, false);
  assert.deepEqual(service.serialize(), before);
  assert.deepEqual(api.capture(ctx), pair);
  assert.equal(lot.quantity, 8);
});
