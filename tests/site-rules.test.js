import test from 'node:test';
import assert from 'node:assert/strict';
import { MacroWorldGraph } from '../src/world/MacroWorldGraph.js';
import { classifyFootprint, createSettlementTopology } from '../src/world/topology/SettlementTopology.js';
import { planRegion } from '../src/world/topology/WildernessPlanner.js';
import { compileSiteRules } from '../src/world/placement/SiteRules.js';
import { placementCandidates } from '../src/world/placement/PlacementCandidates.js';

const pos = (x, z = 0, y = 0) => ({ x, y, z });
const site = (id, x = 0, z = 0, radiusM = 2) => ({ id, center: pos(x, z), radiusM });
const land = { biomeId: 'forest', heightM: 4, waterLevelM: 0, walkable: true, slope: 0.1, features: [] };
const rule = (patch = {}) => ({
  id: 'grove', uses: ['habitat', 'camp'], biomes: ['forest'], requires: [], forbids: [],
  maxSlope: 0.35, clearanceM: 0, rings: ['R1', 'R2', 'R3'], ...patch,
});
const open = createSettlementTopology({ fixed: [] });
const defaults = compileSiteRules([rule()]);
const run = (sites, options = {}) => placementCandidates({
  rules: defaults, sites, topology: open, sample: () => land,
  occupied: () => false, roll: () => 0.5, use: 'habitat', ...options,
});
const ids = entries => entries.map(e => e.id);
const fail = () => assert.fail('Unexpected port call');

test('compile rejects invalid or executable definitions before exposing a plan', () => {
  for (const patch of [
    { id: ' ' }, { id: ' untrimmed' }, { uses: [] }, { uses: ['a', 'a'] },
    { uses: 'camp' }, { biomes: [] }, { biomes: [''] }, { requires: [null] },
    { requires: ['den'], forbids: ['den'] }, { forbids: [() => true] }, { forbids: Array(1) },
    { maxSlope: NaN }, { maxSlope: -1 }, { maxSlope: '0.3' }, { clearanceM: Infinity },
    { clearanceM: -1 }, { rings: [] }, { rings: ['R0'] }, { rings: ['R4'] }, { spawn: fail },
  ]) assert.throws(() => compileSiteRules([rule({ id: 'first' }), rule(patch)]), TypeError);
  const accessor = Object.defineProperty(rule(), 'id', { get: fail });
  for (const rows of [null, {}, [null], [{}], [accessor], [rule(), rule()]]) {
    assert.throws(() => compileSiteRules(rows), TypeError);
  }
  assert.deepEqual(run([site('a')], { rules: compileSiteRules([]) }).rejected, [{ id: 'a', reason: 'use' }]);
});

test('compiled alternatives are detached, stable, repeatable and scoped by use, ring and tags', () => {
  const rows = [rule({ id: 'z', requires: ['oak', 'shade'], forbids: ['nest'], clearanceM: 2 }),
    rule({ id: 'a', uses: ['camp'], rings: ['R3'], maxSlope: 0.1 })];
  const rules = compileSiteRules(rows);
  const sample = { ...land, features: ['oak', 'shade'], clearanceM: 2 };
  const ctx = { use: 'camp', ring: 'R3' };
  const expected = { ok: true, ruleIds: ['a', 'z'] };
  assert.deepEqual(compileSiteRules([...rows].reverse()).evaluate(sample, ctx), expected);
  rows[0].requires.push('mud');
  rows[1].maxSlope = 0;
  rows[1].rings.length = 0;
  rules.evaluate(sample, ctx).ruleIds.reverse();
  assert.deepEqual(rules.evaluate(sample, ctx), expected);
  assert.deepEqual(rules.evaluate(sample, { ...ctx, use: 'habitat' }).ruleIds, ['z']);
  assert.deepEqual(rules.evaluate(sample, { ...ctx, ring: 'R2' }).ruleIds, ['z']);
  assert.deepEqual(rules.evaluate(sample, { ...ctx, clearanceM: 1.99 }).ruleIds, ['a']);
  for (const patch of [{ features: ['oak'] }, { features: ['oak', 'shade', 'nest'] }, { clearanceM: 1 }]) {
    assert.deepEqual(rules.evaluate({ ...sample, ...patch }, ctx).ruleIds, ['a']);
  }
  assert.deepEqual(rules.evaluate({ ...sample, slope: 0.1001 }, ctx).ruleIds, ['z']);
});

test('point evaluations fail closed and give specific rejection reasons', () => {
  const rules = compileSiteRules([rule({ rings: ['R3'], requires: ['den'], forbids: ['nest'], clearanceM: 1 })]);
  const terrain = { ...land, features: ['den'], clearanceM: 1 };
  for (const [reason, patch, context] of [
    ['ring', {}, { ring: 'R1' }], ['protected', {}, { ring: 'R0' }], ['use', {}, { use: 'shop' }],
    ['road', {}, { blocked: true, reason: 'road' }], ['biome', { biomeId: 'desert' }],
    ['requires', { features: [] }], ['forbids', { features: ['den', 'nest'] }],
    ['clearance', { clearanceM: 0.99 }], ['slope', { slope: 0.351 }], ['water', { waterLevelM: 4 }],
    ['unwalkable', { walkable: false }], ['unwalkable', { isLava: true }],
    ['protected', { features: ['protected'] }], ['anchor', { anchorId: 'mill' }], ['road', { roadFactor: 0.11 }],
  ]) {
    assert.deepEqual(rules.evaluate(site('p'), { ring: 'R3', use: 'camp', terrain: { ...terrain, ...patch }, ...context }),
      { ok: false, reason, ruleIds: [] });
  }
});

test('missing ground, malformed measurements and unknown biome never become dry grassland', () => {
  const rules = compileSiteRules([rule({ biomes: ['grassland', 'forest', 'unknown'] })]);
  const p = site('p');
  for (const value of [null, undefined, {}, ...[
    { biomeId: '' }, { biomeId: 'unknown' }, { heightM: NaN }, { heightM: null },
    { waterLevelM: undefined }, { waterLevelM: Infinity }, { slope: -0.1 }, { slope: NaN },
    { features: 'den' }, { features: [42] },
  ].map(patch => ({ ...land, ...patch }))]) {
    assert.deepEqual(run([p], { rules, sample: () => value, roll: fail, occupied: fail }),
      { accepted: [], rejected: [{ id: 'p', reason: 'unknown_terrain' }] });
  }
  const dry = { ...land, heightM: undefined, waterLevelM: -1 };
  assert.equal(run([p], { sample: () => dry }).accepted[0].center.y, 0);
  assert.equal(run([{ ...p, center: { x: 0, z: 0 } }], { sample: () => dry }).rejected[0].reason, 'unknown_terrain');
});

test('real fixed hubs, protected polygons and settlement boundaries win before any sampling', () => {
  const topology = createSettlementTopology();
  const fixed = topology.fixed.map(h => ({ id: h.hubId, center: h.center, radiusM: 1 }));
  const expected = fixed.map(s => ({ id: s.id, reason: classifyFootprint(topology, s).reason }));
  assert.equal(expected.length, 5);
  assert.ok(expected.every(e => ['protected', 'settlement'].includes(e.reason)));
  assert.deepEqual(run(fixed.reverse(), { topology, sample: fail, occupied: fail, roll: fail }).rejected, expected);
  const map = createSettlementTopology({ fixed: [], secondary: [{ center: pos(0), radiusM: 10 }],
    protectedPolygons: [[pos(40), pos(40, 1), pos(42, 1)]],
    roads: [{ from: pos(0), to: pos(100), widthM: 6 }] });
  assert.deepEqual(run([site('town', 12), site('zone', 38)], { topology: map, sample: fail }).rejected,
    [{ id: 'town', reason: 'settlement' }, { id: 'zone', reason: 'protected' }]);
});

test('lane tangency, end caps, extra clearance and a near miss use physical ring limits', () => {
  const topology = createSettlementTopology({ fixed: [], roads: [{ from: pos(0), to: pos(100), widthM: 8 }] });
  const batch = [site('edge', 24, 6), site('end', 106), site('close', 50, 6.01), site('far', 50, 40)];
  const { accepted, rejected } = run(batch, { topology });
  assert.deepEqual(rejected, [{ id: 'edge', reason: 'road' }, { id: 'end', reason: 'road' }]);
  assert.deepEqual(accepted.map(s => [s.id, s.ring, s.allowedTiers]), [
    ['close', 'R1', [0]], ['far', 'R3', [0, 1, 2, 3, 4]],
  ]);
  const wide = rule({ id: 'wide', clearanceM: 1 });
  assert.deepEqual(run([batch[2]], { topology, rules: compileSiteRules([wide]), occupied: fail }).rejected,
    [{ id: 'close', reason: 'road' }]);
  const both = compileSiteRules([wide, rule()]);
  assert.deepEqual(run([batch[2]], { topology, rules: both }).accepted[0].ruleIds, ['grove']);
});

test('each interior, oblique rim, shoreline and off-grid activity anchor must be safe', () => {
  const p = { ...site('camp', 125, 125, 12), anchors: [{ id: 'den', pos: pos(126.5, 127.5) }] };
  const angle = Math.PI / 24;
  for (const [dx, dz, patch, reason] of [
    [4, 2, { slope: 0.351 }, 'slope'], [0, -12, { heightM: 0 }, 'water'],
    [12, 0, { waterLevelM: 4 }, 'water'], [1.5, 2.5, { walkable: false }, 'unwalkable'],
    [12 * Math.cos(angle), 12 * Math.sin(angle), { biomeId: 'ruin' }, 'biome'],
    [-2, 4, { features: ['protected'] }, 'protected'], [0, 12, { anchorId: 'plaza' }, 'anchor'],
  ]) {
    const sample = q => Math.hypot(q.x - 125 - dx, q.z - 125 - dz) < 1e-8 ? { ...land, ...patch } : land;
    assert.deepEqual(run([p], { sample, occupied: fail, roll: fail }).rejected, [{ id: 'camp', reason }]);
  }
  const sample = q => ({ ...land, heightM: q.x === 126.5 ? 4.2 : 4 });
  const [placed] = run([p], { sample }).accepted;
  assert.deepEqual(placed.anchors[0].pos, pos(126.5, 127.5, 4.2));
  assert.equal(p.anchors[0].pos.y, 0);
});

test('different rules cannot cover disjoint halves of the same footprint', () => {
  const rules = compileSiteRules(['oak', 'pine'].map(id => rule({ id, requires: [id] })));
  const sample = p => ({ ...land, features: p.x < 0 ? ['oak'] : ['pine'] });
  assert.deepEqual(run([site('mixed')], { sample, rules }).rejected, [{ id: 'mixed', reason: 'requires' }]);
  const both = p => ({ ...land, features: p.x < 0 ? ['oak'] : ['oak', 'pine'] });
  assert.deepEqual(run([site('mixed')], { sample: both, rules }).accepted[0].ruleIds, ['oak']);
});

test('same camp as planRegion at slope, water, low tide, volcanic and Deepwell boundaries', () => {
  const region = { regionId: 'outer/0/0', min: pos(0), max: pos(250, 250) };
  const roll = k => k.endsWith(':density') ? 0 : 0.5;
  const p = { ...site('camp:0:0:0', 125, 125, 12), regionId: region.regionId };
  const well = { biomeId: 'deepwell', features: ['floor:21', 'shaft:west'] };
  const progress = { deepestReachedFloor: 20, discoveredSideShaftIds: ['west'] };
  const rules = compileSiteRules([rule({ biomes: ['forest', 'coastal', 'volcano', 'volcanic', 'deepwell'] })]);
  for (const [patch, tide, state, reason] of [
    [{ slope: 0.35 }], [{ slope: 0.35001 }, null, null, 'slope'], [{ heightM: 0 }, null, null, 'water'],
    [{ biomeId: 'coastal' }, 'high', null, 'tide'], [{ biomeId: 'coastal' }, { isLowTide: true }],
    [{ features: ['reef_cave'] }, { phase: 'LOW' }], [{ features: ['reef_cave'] }, undefined, null, 'tide'],
    [{ biomeId: 'volcano' }, null, null, 'fissure'], [{ biomeId: 'volcanic', features: ['fissure'] }],
    [{ biomeId: 'volcano', features: ['lava_fissure'] }], [well, null, progress, 'floor'],
    [well, null, { deepestReachedFloor: 21 }, 'shaft'], [well, null, { ...progress, deepestReachedFloor: 21 }],
    [well, null, { ...progress, unlockedShortcutFloors: [21] }],
    [{ biomeId: 'deepwell' }, null, { floor: 1, deepestReachedFloor: 1 }],
    [{ features: ['F100'] }, null, { deepestReachedFloor: 100 }],
    [{ features: ['F101'] }, null, { deepestReachedFloor: 100 }, 'floor'],
    [{ features: ['floor:0'] }, null, progress, 'floor'],
    [{ features: ['relay_camp'] }, null, progress, 'protected'],
  ]) {
    const sample = () => ({ ...land, ...patch, tide, progress: state });
    const reference = planRegion({ region, topology: open, roll, sampleTerrain: sample, tide, progress: state ?? {} });
    const result = run([p], { sample, use: 'camp', roll, rules });
    assert.equal(result.accepted.length, reason ? 0 : 1);
    assert.equal(result.rejected[0]?.reason, reason);
    assert.deepEqual(result.accepted.map(s => [s.id, s.center, s.ring, s.allowedTiers]),
      reference.map(s => [s.campId, s.center, s.ring, s.allowedTiers]));
  }
});

test('undiscovered shafts, contradictory floors and missing rim fissures cannot be bypassed', () => {
  const ctx = { use: 'camp', ring: 'R3', progress: { deepestReachedFloor: 100, discoveredSideShaftIds: ['east'] } };
  for (const features of [['shaft:east', 'shaft:west'], ['floor:1', 'F99'], ['floor:bad'], ['shaft:']]) {
    assert.equal(defaults.evaluate({ ...land, features }, ctx).ok, false);
  }
  const sample = p => ({ ...land, biomeId: 'volcanic', features: p.x === 2 ? [] : ['fissure'] });
  const rules = compileSiteRules([rule({ biomes: ['volcanic'] })]);
  assert.equal(run([site('lava')], { sample, rules }).rejected[0].reason, 'fissure');
});

test('real macro samples use the walkable height and landform, with the mill reserved', () => {
  const graph = new MacroWorldGraph('test');
  const settlements = graph.getMacroSettlementPlacements();
  const topology = createSettlementTopology({
    fixed: graph.getHubTopology(), secondary: [...settlements.mediumTowns, ...settlements.neutralEnclaves],
    frontier: settlements.smallVillages, roads: graph.roads.filter(r => r.points?.length > 1),
  });
  const sample = ({ x, z }) => graph.sampleMacro(x, z);
  const p = site('north', -1000, -1000, 12);
  const height = sample(p.center).walkableY;
  const rules = compileSiteRules([rule({ biomes: ['frost'] })]);
  const { accepted: [north] } = run([p], { rules, sample, topology });
  assert.equal(north.biomeId, 'frost');
  assert.equal(north.center.y, height);
  assert.deepEqual(north.allowedTiers, classifyFootprint(topology, p).allowedTiers);
  assert.equal(p.center.y, 0);
  assert.equal(run([site('mill')], { sample }).rejected[0].reason, 'anchor');
});

test('rotated footprints and rule margins reach the occupancy port, including overlapping pairs', () => {
  const rules = compileSiteRules([rule({ id: 'large', clearanceM: 2 }), rule({ id: 'small', clearanceM: 1 })]);
  const a = { ...site('a'), yawRad: Math.PI / 4 };
  const b = { ...site('b', 3), yawRad: Math.PI / 2 };
  const calls = [];
  const occupied = (p, margin, other) => {
    calls.push([p.id, p.yawRad, p.center.y, margin, other?.id]);
    return margin === 2;
  };
  const { accepted } = run([b, a], { rules, occupied });
  assert.deepEqual(accepted.map(p => [p.id, p.ruleIds]), [['a', ['small']], ['b', ['small']]]);
  assert.deepEqual(calls, [
    ['a', a.yawRad, 4, 2, undefined], ['a', a.yawRad, 4, 1, undefined],
    ['b', b.yawRad, 4, 2, undefined], ['b', b.yawRad, 4, 1, undefined],
    ['b', b.yawRad, 4, 1, 'a'],
  ]);
  assert.deepEqual(run([b, a], { occupied: (p, margin, other) => !!other }).rejected,
    [{ id: 'b', reason: 'conflict' }]);
  assert.deepEqual(run([b, a], { occupied: p => p.id === 'a', roll: () => 0 }).rejected,
    [{ id: 'a', reason: 'occupied' }]);
});

test('opposite region orders, one halo and the combined batch agree even for chained conflicts', () => {
  const a = { ...site('a', 245), regionId: 'outer/0/0' };
  const b = { ...site('b', 250), regionId: 'outer/1/0' };
  const c = { ...site('c', 325), regionId: 'outer/1/0' };
  const d = { ...site('d', 405), regionId: 'outer/1/0' };
  const opts = { use: 'camp' };
  const expected = run([a, b, c, d], opts);
  assert.deepEqual(ids(expected.accepted), ['a', 'd']);
  assert.deepEqual(expected.rejected, [{ id: 'b', reason: 'conflict' }, { id: 'c', reason: 'conflict' }]);
  const west = [a, b], east = [b, c, d, a];
  for (const batches of [[east, west], [west, east]]) {
    assert.deepEqual(run(batches.flat(), opts), expected);
    const owned = batches.flatMap(batch => run(batch, opts).accepted.filter(p => p.regionId === batch[0].regionId));
    assert.deepEqual(ids(owned).sort(), ids(expected.accepted));
  }
  assert.deepEqual(run([d, c, b, a], opts), expected);
  assert.deepEqual(ids(run([a, b], { use: 'habitat' }).accepted), ['a', 'b']);
});

test('existing camp priority keys preserve the planRegion winner at the 250 m seam', () => {
  const roll = key => {
    if (key.endsWith(':x')) return key.startsWith('camp:0:0:') ? 0.99 : 0;
    if (key.endsWith(':density') || key === 'camp:0:1:0:priority') return 0;
    return 0.5;
  };
  const reference = planRegion({
    region: { regionId: 'joint', min: pos(0), max: pos(500, 250) },
    topology: open, roll, sampleTerrain: () => land,
  });
  const sites = [
    { ...site('camp:0:0:0', 247.5, 125, 12), regionId: 'outer/0/0' },
    { ...site('camp:0:1:0', 250, 125, 12), regionId: 'outer/1/0' },
  ];
  assert.deepEqual(reference.map(p => p.campId), ['camp:0:1:0']);
  for (const order of [sites, [...sites].reverse()]) {
    assert.deepEqual(ids(run(order, { use: 'camp', roll }).accepted), reference.map(p => p.campId));
  }
});

test('region, stable identity and use key the priority stream without consuming draws for duplicates', () => {
  const a = { ...site('a'), regionId: 'west' }, b = { ...site('b'), regionId: 'east' };
  const keys = [];
  const roll = key => {
    keys.push(key);
    return key.includes('east') ? 0.1 : 0.8;
  };
  const result = run([b, a, { regionId: 'west', ...site('a') }], { roll });
  assert.deepEqual(keys, ['["west","a","habitat"]:priority', '["east","b","habitat"]:priority']);
  assert.deepEqual(ids(result.accepted), ['b']);
  assert.deepEqual(result.rejected, [{ id: 'a', reason: 'conflict' }]);
  assert.deepEqual(run([a, b], { roll }), result);
  run([a], { use: 'camp', roll });
  assert.equal(keys.at(-1), '["west","a","camp"]:priority');
  assert.deepEqual(ids(run([b, a]).accepted), ['a']);
});

test('duplicate ID conflicts reject once and identical invalid sites do not consume another probe', () => {
  const a = site('dup'), b = site('dup', 50);
  const c = site('wet', 20);
  let count = 0;
  const sample = () => { count++; return { ...land, heightM: -1 }; };
  const sites = [c, a, b, structuredClone(c), a];
  const expected = { accepted: [], rejected: [{ id: 'dup', reason: 'duplicate_id' }, { id: 'wet', reason: 'water' }] };
  assert.deepEqual(run(sites, { sample, roll: fail }), expected);
  assert.deepEqual(run([...sites].reverse(), { sample, roll: fail }), expected);
  assert.equal(count, 2);
});

test('insufficient candidates leave gaps, including exact zero-radius conflicts and untrusted readings', () => {
  assert.deepEqual(run([], { sample: fail, roll: fail, occupied: fail }), { accepted: [], rejected: [] });
  const points = [site('z', 0, 0, 0), site('a', 0, 0, 0), site('b', 10), site('c', 20)];
  const sample = p => p.x === 10 ? null : land;
  const out = run(points, { sample, occupied: p => p.id === 'c' });
  assert.deepEqual(ids(out.accepted), ['a']);
  assert.deepEqual(out.rejected, [
    { id: 'b', reason: 'unknown_terrain' }, { id: 'c', reason: 'occupied' }, { id: 'z', reason: 'conflict' },
  ]);
  for (const draw of [-1, NaN, 1, Infinity]) {
    assert.deepEqual(run([points[0]], { roll: () => draw }).rejected, [{ id: 'z', reason: 'roll' }]);
  }
});

test('invalid footprints are rejected before accessing topology or terrain ports', () => {
  for (const patch of [
    { radiusM: -1 }, { radiusM: null }, { radiusM: '2' }, { radiusM: Infinity }, { center: { x: NaN, z: 0 } },
    { center: pos(0, 0, Infinity) }, { yawRad: NaN }, { anchors: [{ pos: pos(3) }] }, { anchors: [null] },
  ]) assert.deepEqual(run([{ ...site('bad'), ...patch }], { sample: fail }).rejected,
    [{ id: 'bad', reason: 'invalid_site' }]);
  assert.throws(() => run([site('')]), TypeError);
  assert.throws(() => run([], { sample: null }), TypeError);
});

test('reentrant evaluation and a new tide reuse no candidates, priorities or reservations', () => {
  const rules = compileSiteRules([rule({ biomes: ['coastal'] })]);
  const sites = [site('b', 20), site('a')];
  const before = structuredClone(sites);
  const at = tide => ({ rules, sample: () => ({ ...land, biomeId: 'coastal', tide }) });
  const low = run(sites, at('low'));
  assert.deepEqual(ids(low.accepted), ['a', 'b']);
  const nested = () => {
    assert.deepEqual(run(sites, at('high')).rejected, [{ id: 'a', reason: 'tide' }, { id: 'b', reason: 'tide' }]);
    return false;
  };
  assert.deepEqual(run(sites, { ...at('low'), occupied: nested }), low);
  assert.deepEqual(run(sites, at('low')), low);
  assert.deepEqual(sites, before);
  assert.deepEqual(JSON.parse(JSON.stringify(low)), low);
});
