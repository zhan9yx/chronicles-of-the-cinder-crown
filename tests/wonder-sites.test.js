import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import {
  WONDER_ARCHETYPES, buildGeologicalWonderVolume, calibrateGeologicalWondersWithMacroWorld,
} from '../src/world/expansions/NaturalBiomesAndWonders.js';
import { compileSiteRules } from '../src/world/placement/SiteRules.js';
import { resolveWonderSites } from '../src/world/wonders/WonderSites.js';
import { createWonderScope } from '../src/world/wonders/WonderScope.js';

const version = { worldSeed: 'coast', generatorVersion: 13 };
const land = { biomeId: 'rock', slope: 0.1, heightM: 5, waterLevelM: 3.8, walkable: true };
const candidate = (id = 'tide', kind = 'arch') => ({ id, kind, extent: [12, 9, 16] });
const calibrated = (id = 'tide', x = 0) => ({ id, worldPos: { x, y: 0, z: 0 }, seed: 17 });
const origin = () => ({ ...candidate(), center: [0, 0, 0], seed: 0 });
const rules = (patch = {}) => compileSiteRules([{
  id: 'rocky', uses: ['wonder'], biomes: ['rock'], requires: [], forbids: [],
  maxSlope: 0.35, clearanceM: 0, rings: ['R1', 'R2', 'R3'], ...patch,
}]).evaluate;

function resolve(options = {}) {
  return resolveWonderSites({
    ...version, macroWorld: { sampleMacro: () => land }, candidates: [candidate()],
    calibrate: () => [calibrated()], allowed: rules(), ...options,
  });
}

test('the real default graph owns the positions, including vertical-only differences from the old map', () => {
  const macroWorld = new MacroWorldGraph('CINDER-7042-GORGE');
  const calibrate = calibrateGeologicalWondersWithMacroWorld;
  const previous = calibrate(new MacroWorldGraph('cinder-crown-sword-coast'));
  const current = new Map(calibrate(macroWorld).map(w => [w.id, w]));
  assert.equal(current.size, 45);
  const sameXZ = previous.filter(w => w.x === current.get(w.id).x && w.z === current.get(w.id).z);
  assert.equal(sameXZ.length, 6);
  assert.ok(sameXZ.every(w => w.y !== current.get(w.id).y));

  // Explicit host routing for this test only. No guesses from display names.
  const routes = new Map([
    [WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS, 'arch'],
    [WONDER_ARCHETYPES.PLATEAU_WINDERODED_STONE_BRIDGE, 'mesa'],
    [WONDER_ARCHETYPES.WATERFALL_PILLAR_ARCH, 'gorge'],
  ]);
  const candidates = previous.map(w => ({
    id: w.id, kind: routes.get(w.archetype) ?? w.archetype,
    extent: [w.footprintRadius, 12, w.footprintRadius], worldPos: w.worldPos,
  }));
  const options = { macroWorld, worldSeed: macroWorld.seed, candidates, calibrate,
    allowed: rules({ biomes: ['swamp', 'highland_meadow', 'autumn_oak_wood'] }) };
  const result = resolve(options);
  assert.deepEqual(resolve({ ...options, candidates: [...candidates].reverse() }), result);
  assert.equal(result.rejected.filter(r => r.reason === 'legacy_route').length, 39);
  assert.deepEqual(result.rejected.filter(r => r.reason !== 'legacy_route'), [
    { id: 'wonder_azure_tide_sea_arch', reason: 'protected' },
    { id: 'wonder_redmesa_sky_arch_bridge', reason: 'settlement' },
    { id: 'wonder_siren_reef_palm_archway', reason: 'water' },
  ]);
  assert.equal(result.accepted.length, 3);
  for (const site of result.accepted) {
    const point = current.get(site.id);
    assert.deepEqual(site.center, [point.x, point.y, point.z]);
    assert.equal(site.kind, routes.get(point.archetype));
    assert.notEqual(site.seed, point.seed);
  }
});

test('empty real calibration pool cannot smuggle a fallback coordinate through a permissive policy', () => {
  const macroWorld = { sampleMacro: () => null };
  const rawList = [{ ...calibrated(), archetype: WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS }];
  const table = calibrateGeologicalWondersWithMacroWorld(macroWorld, { rawList });
  assert.equal(table[0].causalDomain, 'sea_arch');
  assert.deepEqual(table[0].worldPos, rawList[0].worldPos);
  macroWorld.sampleMacro = assert.fail;
  assert.deepEqual(resolve({ macroWorld, calibrate: () => table, allowed: assert.fail }),
    { accepted: [], rejected: [{ id: 'tide', reason: 'no_match' }] });
});

test('one calibration, stable ID join and immutable world-metre handoff to planning', () => {
  const macroWorld = { seed: version.worldSeed, sampleMacro: () => land };
  const candidates = [candidate('west', 'mesa'), candidate('east', 'gorge'), candidate()];
  const rows = [calibrated('east', 450), calibrated('west', -250.25), calibrated()];
  const before = structuredClone({ candidates, rows });
  let calls = 0;
  const calibrate = world => {
    assert.equal(world, macroWorld);
    calls++;
    return rows;
  };
  const result = resolve({ macroWorld, candidates, calibrate });
  assert.equal(calls, 1);
  assert.deepEqual({ candidates, rows }, before);
  assert.deepEqual(result.accepted.map(s => [s.id, s.center[0]]), [['east', 450], ['tide', 0], ['west', -250.25]]);
  assert.deepEqual(resolve({ candidates: [...candidates].reverse(), calibrate: () => [...rows].reverse() }), result);
  assert.deepEqual(resolve().accepted[0], result.accepted[1]);
  assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
  for (const site of result.accepted) {
    assert.deepEqual(Object.keys(site).sort(), ['center', 'extent', 'id', 'kind', 'seed']);
    assert.ok([site, site.center, site.extent].every(Object.isFrozen));
  }
  candidates[1].extent[0] = 1;
  rows[0].worldPos.x = 3;
  assert.deepEqual(result.accepted[0].extent, [12, 9, 16]);
  assert.equal(result.accepted[0].center[0], 450);
});

test('world, generator, owner region, persistent ID and calibration salt partition the terrain stream', () => {
  const seed = options => resolve(options).accepted[0].seed;
  const expected = seed();
  const variants = [
    { worldSeed: 'other' }, { generatorVersion: 14 },
    { candidates: [{ ...candidate(), regionId: 'outer/-1/0' }] },
    { candidates: [candidate('tide:2')], calibrate: () => [calibrated('tide:2')] },
    { calibrate: () => [{ ...calibrated(), seed: 0 }] },
  ];
  assert.equal(new Set([expected, ...variants.map(seed)]).size, 1 + variants.length);
  assert.equal(seed(), expected);
  assert.equal(seed({ candidates: [{ ...candidate(), regionId: 'outer/0/0' }] }), expected);
  assert.equal(seed({ calibrate: () => [calibrated('tide', -0.01)] }),
    seed({ candidates: [{ ...candidate(), regionId: 'outer/-1/0' }] }));
});

test('empty and legacy catalogues do not trigger calibration, sampling or rule evaluation', () => {
  const ports = { calibrate: assert.fail, allowed: assert.fail, macroWorld: { sampleMacro: assert.fail } };
  assert.deepEqual(resolve({ ...ports, candidates: [] }), { accepted: [], rejected: [] });
  assert.deepEqual(resolve({ ...ports, candidates: [{ id: 'sea_arch', kind: 'oak' }] }),
    { accepted: [], rejected: [{ id: 'sea_arch', reason: 'legacy_route' }] });
});

test('missing, failed and nonfinite calibrations never fall back to authored points', () => {
  const candidates = ['a', 'b', 'c', 'd'].map(id => ({ ...candidate(id), center: [0, 0, 0] }));
  const calibrate = () => [
    { id: 'b', center: [0, Infinity, 0] }, { ...calibrated('c'), ok: false }, { ...calibrated('d'), seed: -1 },
  ];
  assert.deepEqual(resolve({ candidates, calibrate, allowed: assert.fail }), { accepted: [], rejected: [
    { id: 'a', reason: 'missing_calibration' }, { id: 'b', reason: 'invalid_calibration' },
    { id: 'c', reason: 'no_match' }, { id: 'd', reason: 'invalid_calibration' },
  ] });
});

test('the full field and extra rule clearance must avoid roads, settlements and world edges', () => {
  const road = z => ({ points: [{ x: -100, z }, { x: 100, z }], halfWidth: 1 });
  const check = (patch, allowed = assert.fail) => resolve({
    macroWorld: { sampleMacro: () => land, ...patch }, allowed,
  }).rejected[0].reason;
  assert.equal(check({ roads: [road(21)] }), 'road');
  assert.equal(check({ roads: [road(22)] }, rules({ clearanceM: 1 })), 'road');
  assert.equal(check({ getMacroSettlementPlacements: () => [{ x: 23, z: 0, radius: 3 }] }), 'settlement');
  assert.equal(check({ halfSize: 15 }), 'bounds');
  assert.equal(check({ halfSize: 16 }, rules({ clearanceM: 0.01 })), 'clearance');
  assert.equal(check({ sampleMacro: () => null }), 'unknown_terrain');
  assert.equal(check({ sampleMacro: () => ({ ...land, slope: 0.36 }) }, rules()), 'slope');
  assert.equal(check({ sampleMacro: () => ({ ...land, features: ['protected'] }) }, rules()), 'protected');
});

test('the host can add bank samples to SiteRules without changing the calibrated height', () => {
  const evaluate = rules();
  const macroWorld = { sampleMacro: x => ({ ...land, roadFactor: x === -12 ? 1 : 0 }) };
  const allowed = (site, context) => {
    assert.equal(context.macroWorld, macroWorld);
    assert.equal(context.terrain.heightM, 5);
    assert.equal(site.center[1], 0);
    const probes = [-1, 1].map(side => macroWorld.sampleMacro(site.center[0] + side * site.extent[0], site.center[2]));
    return evaluate(site, { ...context, probes });
  };
  assert.deepEqual(resolve({ macroWorld, allowed }), { accepted: [], rejected: [{ id: 'tide', reason: 'road' }] });
});

test('denied or inconclusive rules cannot grant a site and no rejected row reserves space', () => {
  for (const verdict of [false, null, undefined, 1, { ok: 1 }, { ok: false, reason: {} }]) {
    assert.deepEqual(resolve({ allowed: () => verdict }),
      { accepted: [], rejected: [{ id: 'tide', reason: 'not_allowed' }] });
  }
  assert.throws(() => resolve({ allowed: () => { throw Error('survey unavailable'); } }), /survey unavailable/);
  assert.equal(resolve({ allowed: () => true }).accepted.length, 1);
});

test('invalid startup ports and ambiguous declarations fail before placement', () => {
  for (const patch of [
    { worldSeed: ' ' }, { generatorVersion: 0 }, { generatorVersion: 1.1 }, { macroWorld: null },
    { macroWorld: { seed: 'wrong', sampleMacro: assert.fail } }, { macroWorld: { halfSize: NaN, sampleMacro: assert.fail } },
    { allowed: {} }, { candidates: null },
    { candidates: [candidate(), candidate()] }, { candidates: [candidate(' ')] },
    { candidates: [{ ...candidate(), extent: [12, , 5] }] }, { candidates: [{ ...candidate(), extent: [1, 0, 1] }] },
  ]) assert.throws(() => resolve({ calibrate: assert.fail, ...patch }), TypeError);
  assert.throws(() => resolve({ calibrate: null }), TypeError);
  assert.throws(() => resolve({ calibrate: () => null }), TypeError);
  assert.throws(() => resolve({ calibrate: () => [calibrated(), calibrated()] }), /duplicate/);
});

function open(t, build, options = {}) {
  const scope = createWonderScope({ ...version, ...options, build });
  t.after(scope.dispose);
  return scope;
}

test('the same final seed reaches near and distant builds, real volume and world floors', async t => {
  const [site] = resolve({ calibrate: () => [{ id: 'tide', center: [20, 4.25, -42], seed: 1427 }] }).accepted;
  const archetype = WONDER_ARCHETYPES.COASTAL_SEA_ARCH_TIDAL_POOLS;
  const scope = open(t, (input, lod) => {
    const [x, y, z] = input.center;
    const placement = { id: input.id, archetype, worldPos: { x, y, z }, seed: input.seed };
    const built = buildGeologicalWonderVolume(placement);
    return { instantiate: () => ({ input, lod, built }) };
  });
  const [near, far] = await Promise.all([scope.acquire(site, 0), scope.acquire(site, 1)]);
  const reference = buildGeologicalWonderVolume(archetype, site.seed);
  assert.ok(reference.localFloors.length > 0);
  const doubleMixed = buildGeologicalWonderVolume({ archetype, seed: site.seed }, site.seed);
  assert.ok(reference.volume.data.some((voxel, i) => voxel !== doubleMixed.volume.data[i]));
  for (const [lod, lease] of [near, far].entries()) {
    const { input, built } = lease.instance;
    assert.equal(lease.instance.lod, lod);
    assert.deepEqual(input, site);
    assert.deepEqual(built.volume.data, reference.volume.data);
    assert.deepEqual(built.localFloors, reference.localFloors);
    assert.equal(built.floors[0].y, reference.localFloors[0].dy + site.center[1]);
  }
  assert.deepEqual(near.instance.built.floors, far.instance.built.floors);
  assert.notEqual(near.instance.built, far.instance.built);
});

test('concurrent consumers share one build, release independent instances and retire at the last user', async t => {
  const events = [];
  let builds = 0, instances = 0;
  const scope = open(t, () => {
    builds++;
    return {
      instantiate() {
        const n = ++instances;
        return { dispose: () => events.push(n) };
      },
      release: () => events.push('template'), dispose: assert.fail,
    };
  });
  const [a, b] = await Promise.all([scope.acquire(origin(), 0), scope.acquire(origin(), 0)]);
  assert.notEqual(a.instance, b.instance);
  a.release();
  a.release();
  assert.deepEqual(events, [1]);
  const c = await scope.acquire(origin(), 0);
  assert.equal(builds, 1);
  b.release();
  c.release();
  assert.deepEqual(events, [1, 2, 3, 'template']);
  const d = await scope.acquire(origin(), 0);
  assert.equal(builds, 2);
  scope.dispose();
  scope.dispose();
  d.release();
  assert.deepEqual(events, [1, 2, 3, 'template', 4, 'template']);
  assert.deepEqual(await scope.acquire(origin(), 0), { ok: false, reason: 'disposed' });
});

test('keys snapshot all five site fields and typed LOD, including zero and high unsigned seeds at the origin', async t => {
  let builds = 0;
  const scope = open(t, (site, lod) => {
    const serial = ++builds;
    assert.ok([site, site.center, site.extent].every(Object.isFrozen));
    return { instantiate: () => ({ serial, site, lod }) };
  });
  const mutable = origin();
  const pending = scope.acquire(mutable, 0);
  mutable.center[0] = 1;
  mutable.extent[0] = 2;
  mutable.seed = 42;
  const a = await pending;
  assert.deepEqual(a.instance.site, origin());
  const requests = [
    [{ seed: 0xffffffff }, 0], [{ seed: 1 }, 0], [{ kind: 'mesa' }, 0], [{ id: 'tide:0' }, 0],
    [{ center: [0, 0.001, 0] }, 0], [{ extent: [12, 9, 17] }, 0], [{}, '0'], [{}, 1],
  ];
  const leases = await Promise.all(requests.map(([patch, lod]) => scope.acquire({ ...origin(), ...patch }, lod)));
  assert.equal(new Set([a, ...leases].map(l => l.instance.serial)).size, requests.length + 1);
  assert.equal(leases[0].instance.site.seed, 0xffffffff);
  const reordered = { seed: 0, center: [0, 0, 0], ...candidate() };
  assert.equal((await scope.acquire(reordered, 0)).instance.serial, a.instance.serial);
});

test('interleaved sessions and a reopened save cannot borrow or cancel pending work from each other', async t => {
  const sessions = [version, { ...version, worldSeed: 'inland' }, version, { ...version, generatorVersion: 14 }];
  const retired = [];
  const rows = sessions.map((options, index) => {
    const gate = Promise.withResolvers(), started = Promise.withResolvers();
    const scope = open(t, async (site, lod, signal) => {
      started.resolve(signal);
      await gate.promise;
      return { instantiate: () => ({ index, site }), dispose: () => retired.push(index) };
    }, options);
    const [site] = resolve(options).accepted;
    return { scope, site, gate, started, pending: scope.acquire(site, 0) };
  });
  const signals = await Promise.all(rows.map(row => row.started.promise));
  assert.deepEqual(rows[0].site, rows[2].site);
  rows[0].scope.dispose();
  assert.deepEqual(signals.map(s => s.aborted), [true, false, false, false]);
  assert.deepEqual(await rows[0].pending, { ok: false, reason: 'disposed' });
  for (const i of [3, 2, 1]) {
    rows[i].gate.resolve();
    const lease = await rows[i].pending;
    assert.deepEqual(lease.instance, { index: i, site: rows[i].site });
  }
  rows[0].gate.resolve();
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(retired, [0]);
  for (const i of [2, 1, 3]) rows[i].scope.dispose();
  assert.deepEqual(retired, [0, 2, 1, 3]);
});

test('closing during async instantiation keeps the template alive and reclaims the late instance first', async t => {
  const gate = Promise.withResolvers(), started = Promise.withResolvers(), events = [];
  const scope = open(t, () => ({
    instantiate() {
      started.resolve();
      return gate.promise;
    },
    dispose: () => events.push('template'),
  }));
  const pending = scope.acquire(origin(), 0);
  await started.promise;
  scope.dispose();
  assert.deepEqual(events, []);
  gate.resolve({ release: () => events.push('late') });
  assert.deepEqual(await pending, { ok: false, reason: 'disposed' });
  assert.deepEqual(events, ['late', 'template']);
});

test('factory failures leave no cached rejection or half-built lease, subsequent load succeeds', async t => {
  let loads = 0, released = 0;
  const scope = open(t, async () => {
    switch (++loads) {
      case 1: throw Error('load failed');
      case 2: return null;
      case 3: return { dispose: () => released++ };
      case 4: return { instantiate: async () => { throw Error('mount failed'); }, dispose: () => released++ };
      case 5: return { instantiate() { return this; }, dispose: () => released++ };
      default: return { instantiate: () => ({ ready: true }), dispose: () => released++ };
    }
  });
  for (let i = 0; i < 5; i++) {
    assert.deepEqual(await scope.acquire(origin(), 0), { ok: false, reason: 'build_failed' });
  }
  assert.equal(released, 3);
  const lease = await scope.acquire(origin(), 0);
  assert.equal(lease.instance.ready, true);
  lease.release();
  assert.equal(released, 4);
});

test('a reused instance is rejected without releasing the original lease or borrowed template', async t => {
  let releases = 0;
  const instance = { release: () => releases++ };
  const scope = open(t, () => ({ instantiate: () => instance, owned: false, dispose: assert.fail }));
  const first = await scope.acquire(origin(), 0);
  assert.deepEqual(await scope.acquire(origin(), 0), { ok: false, reason: 'build_failed' });
  assert.equal(releases, 0);
  first.release();
  scope.dispose();
  assert.equal(releases, 1);
});

test('explicit build and mount refusals unwind their handles and never escape as usable leases', async t => {
  const events = [];
  const scope = open(t, (site, lod) => lod === 0 ? {
    ok: false, reason: 'no_field', instantiate: assert.fail, release: () => events.push('declined'),
  } : {
    instantiate: () => ({ ok: false, reason: 'protected', dispose: () => events.push('mount') }),
    release: () => events.push('template'),
  });
  assert.deepEqual(await scope.acquire(origin(), 0), { ok: false, reason: 'no_field' });
  assert.deepEqual(await scope.acquire(origin(), 1), { ok: false, reason: 'protected' });
  assert.deepEqual(events, ['declined', 'mount', 'template']);
});

test('disposal drains all owners even when one instance fails to detach', async t => {
  const events = [];
  const scope = open(t, (site, lod) => ({
    instantiate: () => ({ release() {
      events.push('instance' + lod);
      if (lod === 0) throw Error('detach');
    } }),
    dispose: () => events.push('template' + lod),
  }));
  await scope.acquire(origin(), 0);
  await scope.acquire(origin(), 1);
  assert.throws(scope.dispose, AggregateError);
  scope.dispose();
  assert.deepEqual(events, ['instance0', 'template0', 'instance1', 'template1']);
  assert.deepEqual(await scope.acquire(origin(), 0), { ok: false, reason: 'disposed' });
});

test('malformed scope, site or LOD cannot start a build', async t => {
  for (const patch of [{ worldSeed: '' }, { generatorVersion: -1 }, { build: 1 }]) {
    assert.throws(() => createWonderScope({ ...version, build: assert.fail, ...patch }), TypeError);
  }
  let calls = 0;
  const scope = open(t, () => { calls++; });
  for (const patch of [
    { id: ' ' }, { kind: 'other' }, { seed: -1 }, { seed: 0x100000000 }, { seed: 1.5 },
    { center: [0, , 0] }, { center: [0, Infinity, 0] }, { extent: [2, 0, 1] }, { extent: [1, 2] },
    { center: [0, 1e308, 0], extent: [1, 1e308, 1] },
  ]) assert.deepEqual(await scope.acquire({ ...origin(), ...patch }, 0), { ok: false, reason: 'invalid_site' });
  for (const lod of [-1, NaN, 0.5, null, ' ', {}]) {
    assert.deepEqual(await scope.acquire(origin(), lod), { ok: false, reason: 'invalid_lod' });
  }
  assert.equal(calls, 0);
});
