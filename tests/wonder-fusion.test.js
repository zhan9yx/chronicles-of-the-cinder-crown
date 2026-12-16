import test from 'node:test';
import assert from 'node:assert/strict';
import { DeterministicPrngStream } from '../src/world/generation/WorldRngStreams.js';
import { fuseWonderChunk } from '../src/world/wonders/ChunkFusion.js';
import { routeWatercourse } from '../src/world/wonders/Watercourse.js';

// R -> H -> I in world metres. All variation belongs to the site plan.
const rng = new DeterministicPrngStream('western_coast');
const site = {
  id: 'western_ridge', kind: 'mesa', center: [-1, 1, 0], extent: [4, 4, 3],
  seed: rng.fork('western_ridge').nextUint32(), channel: [], features: [],
};
const field = (distanceM, material = 'sand', blend = 0) => ({ distanceM, material, blend });
const base = ([,y,z]) => field(y + z * 0.1);
const flat = ([,y]) => field(y);
function ridge(plan, [x, y, z]) {
  const phase = plan.seed / 2 ** 32;
  const height = 0.8 + 0.3 * Math.sin(x + phase) + 0.2 * Math.cos(z * 2);
  const t = Math.max(0, 1 - ((x - plan.center[0]) / plan.extent[0]) ** 2);
  return field(y - height, 'ochre', t * t);
}
function terrain(min = [-1, -1, -1], max = [1, 2, 1], cellM = 1) {
  return { bounds: { min, max }, cellM, sampleWonder: ridge, base, protectedAt: () => false };
}
const near = (actual, expected, tol = 1e-6) =>
  assert.ok(Math.abs(actual - expected) <= tol, `${actual} outside ${expected} +/- ${tol}`);
const column = (rows, x, z) => rows.filter(r => r.at[0] === x && r.at[2] === z);
const plane = (rows, axis, value) => rows.filter(r => r.at[axis] === value);

function refused(result, reason, status = 'failed') {
  assert.equal(result.ok, false);
  assert.equal(result.reason, reason);
  assert.equal(result.status, status);
  assert.equal(result.findings[0].subjectId, site.id);
  assert.equal(result.findings[0].code, reason);
  assert.ok(result.findings[0].at.every(Number.isFinite));
  for (const key of ['samples', 'seams', 'surfaces', 'sections', 'landings']) assert.ok(!(key in result));
  assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
}

test('negative world chunks agree in reverse order, including the gradient across the common face', () => {
  const run = x => fuseWonderChunk(site, terrain([x, -1, -1], [x + 2, 2, 1], 0.5));
  const left = run(-3), right = run(-1);
  assert.deepEqual(right, run(-1));
  assert.deepEqual(left, run(-3));
  assert.equal(rng.drawCount, 0);
  assert.deepEqual(left.shape, [5, 7, 5]);
  assert.equal(left.samples.length, 175);
  assert.deepEqual(left.samples[0].at, [-3, -1, -1]);
  assert.deepEqual(left.samples.at(-1).at, [-1, 2, 1]);
  for (const key of ['samples', 'seams', 'surfaces']) {
    const common = plane(left[key], 0, -1);
    assert.ok(common.length);
    assert.deepEqual(common, plane(right[key], 0, -1));
  }
  const [floor] = column(right.surfaces, -1, 0);
  near(ridge(site, floor.at).distanceM, 0);
  near(Math.hypot(...floor.normal), 1);
  assert.ok(Math.abs(floor.normal[0]) > 0.05);
  assert.equal(floor.walkable, true);
  assert.equal(floor.material, 'ochre');
});

test('mixed LOD keeps the entire curved boundary and every support independent of the volume pitch', () => {
  const a = fuseWonderChunk(site, terrain([-2, -1, -2], [0, 2, 0], 1));
  const b = fuseWonderChunk(site, terrain([-2, -1, 0], [0, 2, 2], 0.25));
  const fine = fuseWonderChunk(site, terrain([-2, -1, -2], [0, 2, 0], 0.25));
  const seam = plane(a.seams, 2, 0);
  assert.equal(seam.length, 9 * 13);
  assert.deepEqual(seam, plane(b.samples, 2, 0));
  assert.deepEqual(a.seams, fine.seams);
  assert.deepEqual(a.surfaces, fine.surfaces);
  assert.deepEqual(plane(a.surfaces, 2, 0), plane(b.surfaces, 2, 0));
  assert.notEqual(a.samples.length, fine.samples.length);
});

test('decimal pitches share exact negative coordinates and vertical splits own each floor once', () => {
  const sampleWonder = () => field(1, 'rock', 0);
  const run = (min, max, cellM) => fuseWonderChunk(site, { ...terrain(min, max, cellM), base: flat, sampleWonder });
  const a = run([-0.6, -0.3, 0], [-0.3, 0.3, 0.3], 0.3);
  const b = run([-0.3, -0.3, 0], [0, 0.3, 0.3], 0.1);
  assert.ok(plane(a.seams, 0, -0.3).length);
  assert.deepEqual(plane(a.seams, 0, -0.3), plane(b.seams, 0, -0.3));
  const low = run([-1, -1, -1], [1, 0, 1], 1);
  const high = run([-1, 0, -1], [1, 1, 1], 0.5);
  assert.deepEqual(low.surfaces, []);
  assert.equal(high.surfaces.length, 81);
  assert.deepEqual(plane(low.seams, 1, 0), plane(high.seams, 1, 0));
});

test('arch retains open air, rock piers, the seabed and the span as different physical layers', () => {
  const arch = { ...site, kind: 'arch' };
  function build(height) {
    return fuseWonderChunk(arch, { ...terrain([-2, -1, -1], [2, 4, 1], 0.5), base: flat,
      sampleWonder: (plan, [x, y, z]) => {
        assert.equal(plan, arch);
        const opening = Math.min(1.25 - Math.abs(x), height - y);
        return field(Math.max(Math.abs(z) - 0.8, y - 3.5, opening), 'limestone', 1);
      } });
  }
  const open = build(2.5);
  const passage = column(open.samples, 0, 0);
  assert.ok(passage.find(s => s.at[1] === 1).distanceM > 0);
  assert.ok(passage.find(s => s.at[1] === 3).distanceM < 0);
  assert.ok(column(open.samples, 1.5, 0).find(s => s.at[1] === 1).distanceM < 0);
  assert.deepEqual(column(open.surfaces, 0, 0).map(s => [s.at[1], s.material, s.walkable]),
    [[0, 'sand', true], [3.5, 'limestone', true]]);
  assert.deepEqual(column(build(1.5).surfaces, 0, 0).map(s => s.walkable), [false, true]);
});

test('a thin roof between support samples blocks only the lower layer, including across a Y split', () => {
  for (const [bottom, top] of [[1, 1.25], [1.04, 1.09], [1.75, 1.85]]) {
    const result = fuseWonderChunk({ ...site, kind: 'arch' }, { ...terrain(), base: flat,
      sampleWonder: (_, [,y]) => field(Math.max(bottom - y, y - top), 'slab', 1) });
    const layers = column(result.surfaces, 0, 0);
    assert.deepEqual(layers.map(s => s.walkable), [bottom >= 1.75, true]);
    near(layers[1].at[1], top);
    const lower = fuseWonderChunk({ ...site, kind: 'arch' }, { ...terrain([-1, -1, -1], [1, 1, 1]), base: flat,
      sampleWonder: (_, [,y]) => field(Math.max(bottom - y, y - top), 'slab', 1) });
    assert.deepEqual(column(lower.surfaces, 0, 0), [layers[0]]);
  }
});

test('gorge excavates a single ground surface, tapers into the base and excludes steep banks', () => {
  const result = fuseWonderChunk({ ...site, kind: 'gorge' }, {
    ...terrain([-2, -2, -1], [2, 2, 1], 0.5), base: flat,
    sampleWonder: (_, [x, y]) => field(y + 1, 'shale', Math.max(0, Math.min(1, 1.5 - Math.abs(x) * 1.5))),
  });
  assert.equal(result.surfaces.length, 17 * 9);
  assert.deepEqual(column(result.surfaces, 0, 0)[0].at, [0, -1, 0]);
  const [edge] = column(result.surfaces, 0.75, 0);
  near(edge.at[1], -0.375);
  near(edge.normal[1], 1 / Math.hypot(1.5, 1));
  assert.equal(edge.walkable, false);
  const [bank] = column(result.surfaces, 1.5, 0);
  assert.deepEqual([bank.at[1], bank.material, bank.walkable], [0, 'sand', true]);
});

test('a distant road or town rejects the entire site before either density sampler runs', () => {
  let reads = 0;
  const noRead = () => { reads++; return field(0); };
  for (const cellM of [0.25, 1]) {
    const result = fuseWonderChunk(site, { ...terrain([0, 0, 0], [1, 1, 1], cellM),
      base: noRead, sampleWonder: noRead,
      protectedAt: (x, z, half) => Math.abs(x + 4.81) <= half && Math.abs(z - 2.99) <= half });
    refused(result, 'protected');
    assert.deepEqual(result.findings[0].at, [-4.75, 3]);
  }
  assert.equal(reads, 0);
});

test('a single field read serves densities, gradients, surface contacts and edge stitching', () => {
  const seen = new Set(), rocks = new Set();
  function once(keys, at) {
    assert.ok(!keys.has(at.join()), 'duplicate ' + at);
    keys.add(at.join());
  }
  const result = fuseWonderChunk(site, { ...terrain([-1, -1, -1], [1, 1, 1], 0.2),
    base: at => { once(seen, at); return flat(at); },
    sampleWonder: (p, at) => { once(rocks, at); return ridge(p, at); } });
  assert.equal(result.ok, true, result.reason);
  assert.ok(seen.size >= result.samples.length);
  assert.equal(rocks.size, seen.size);
  assert.ok(seen.has('1.25,1,1'));
  assert.deepEqual(JSON.parse(JSON.stringify(result)), result);
});

test('missing protection, failed readers or invalid fields leave no partial chunk or stale retry cache', () => {
  const bad = () => { throw Error('unloaded neighbour'); };
  for (const [override, reason, status] of [
    [{ protectedAt: () => null }, 'unknown_protection', 'unverified'],
    [{ protectedAt: bad }, 'protection_error', 'unverified'],
    [{ base: ([x]) => x > 1 ? null : field(0) }, 'missing_base', 'unverified'],
    [{ sampleWonder: bad }, 'wonder_error', 'unverified'],
    [{ base: () => field(Infinity) }, 'invalid_base'],
    [{ sampleWonder: () => field(0, 'rock', 1.01) }, 'invalid_wonder'],
    [{ sampleWonder: () => field(0, bad, 1) }, 'invalid_wonder'],
  ]) refused(fuseWonderChunk(site, { ...terrain(), ...override }), reason, status);
  assert.equal(fuseWonderChunk(site, terrain()).status, 'passed');
});

test('invalid extents, sparse coordinates, grid alignment and excessive work fail before sampling', () => {
  for (const bad of [{ center: [0,,0] }, { extent: [1, 0, 1] }, { kind: 'unknown' }, { id: '' }]) {
    assert.throws(() => fuseWonderChunk({ ...site, ...bad }, terrain()), TypeError);
  }
  for (const bad of [{ cellM: 0 }, { cellM: NaN }, { cellM: -1 }, { protectedAt: true }]) {
    assert.throws(() => fuseWonderChunk(site, { ...terrain(), ...bad }), TypeError);
  }
  assert.throws(() => fuseWonderChunk(site, terrain([-0.2, 0, 0], [1, 1, 1])), /aligned/);
  assert.throws(() => fuseWonderChunk(site, terrain([0, 0, 0], [100, 100, 100])), /budget/);
  assert.throws(() => fuseWonderChunk({ ...site, extent: [200, 10, 200] }, terrain()), /budget/);
});

const gorge = { ...site, kind: 'gorge', channel: [[-2, 3, 0], [2, 0, 0]] };
const pool = { bedAt: () => -1, waterAt: () => 0 };

test('a dry valley contributes no surface and performs no hydrology reads', () => {
  let reads = 0;
  const read = () => { reads++; return 0; };
  assert.deepEqual(routeWatercourse({ ...gorge, channel: [] }, { bedAt: read, waterAt: read }),
    { ok: true, status: 'passed', findings: [], sections: [], landings: [] });
  assert.equal(reads, 0);
});

test('two stepped falls land once each at actual pool heights, including a fall ending at the mouth', () => {
  const level = x => x <= -1 ? 3 : x < 0 ? 1 - 2 * x : x <= 1 ? 1 : 2 - x;
  const bedAt = (x, z) => level(x) - 0.7 + Math.abs(z) / 2;
  const route = routeWatercourse(gorge, { bedAt, waterAt: level });
  assert.equal(route.status, 'passed');
  assert.equal(route.sections.length, 17);
  assert.deepEqual(route.landings, [[0, 1, 0], [2, 0, 0]]);
  assert.equal(route.landings[1], route.sections.at(-1).at);
  for (const [i, row] of route.sections.entries()) {
    assert.deepEqual(Object.keys(row).sort(), ['at', 'depthM', 'flow', 'widthM']);
    const [x, y, z] = row.at;
    near(y, level(x));
    near(row.depthM, y - bedAt(x, z));
    near(row.widthM, 2.8, 0.002);
    near(Math.hypot(...row.flow), 1);
    assert.ok(row.flow[0] > 0 && row.flow[1] <= 0 && row.flow[2] === 0);
    if (i) assert.ok(route.sections[i - 1].at[1] >= y);
  }
  assert.deepEqual(JSON.parse(JSON.stringify(route)), route);
});

test('coarse and fine neighbours supply a single shared bed for the waterline and floating plants', () => {
  const plan = { ...gorge, extent: [4, 4, 1] };
  const build = (x, cellM) => fuseWonderChunk(plan, {
    ...terrain([x, -1, -1], [x + 2, 1, 1], cellM), base: flat,
    sampleWonder: (_, [px, y]) => field(y + 0.5 + px / 8, 'gravel', 1),
  });
  const right = build(0, 1), left = build(-2, 0.5);
  const floors = new Map();
  for (const s of [...right.surfaces, ...left.surfaces]) {
    const key = [s.at[0], s.at[2]].join();
    if (floors.has(key)) assert.deepEqual(s, floors.get(key));
    floors.set(key, s);
  }
  const bedAt = (x, z) => floors.get([x, z].join())?.at[1];
  for (const tide of [0, 0.1875]) {
    const waterAt = () => tide;
    const route = routeWatercourse(plan, { bedAt, waterAt });
    assert.equal(route.ok, true, route.reason);
    assert.deepEqual(route.landings, []);
    assert.equal(plane(route.sections, 0, 0).length, 1);
    for (const { at: [x, y, z], depthM, widthM } of route.sections) {
      const { normal, material } = floors.get([x, z].join());
      // WP-13F sample(x,z) consumes this same measured datum.
      const roots = { groundY: bedAt(x, z), normal, material, waterY: waterAt(x, z) };
      assert.equal(roots.waterY, y);
      assert.equal(roots.groundY, y - depthM);
      assert.equal(roots.material, 'gravel');
      assert.equal(widthM, 2);
    }
  }
});

test('dry margins and islands constrain the wet width even if the opposite bank is farther away', () => {
  const waterAt = (_, z) => z < -1.5 ? null : 0;
  const bedAt = (x, z) => z >= 0.5 + (x + 2) / 3 && z < 2 ? 0.2 : -1;
  const { sections } = routeWatercourse(gorge, { bedAt, waterAt });
  near(sections[0].widthM, 1, 0.002);
  near(sections.at(-1).widthM, 3, 0.002);
  for (const s of sections) assert.equal(s.depthM, 1);
});

test('an off-centre inlet keeps even its lateral probes inside the protected footprint', () => {
  const plan = { ...gorge, channel: [[-1, 0, 2.5], [1, 0, 2.5]] };
  const route = routeWatercourse(plan, { ...pool, waterAt: (x, z) => {
    assert.ok(Math.abs(x + 1) <= 4 && Math.abs(z) <= 3);
    return 0;
  } });
  assert.equal(route.ok, true, route.reason);
  for (const section of route.sections) assert.equal(section.widthM, 1);
  refused(routeWatercourse({ ...plan, channel: [[-1, 0, 3.1], [1, 0, 3.1]] }, pool), 'outside_site');
});

test('negative coordinates, a bend and repeated anchors never duplicate levels or consume a probe twice', () => {
  const plan = { ...gorge, channel: [[-2, 1, -2], [-1, 1, -2], [-1, 1, -2], [-1, 0, -2], [-1, 0, 0]] };
  const original = structuredClone(plan);
  const water = new Set(), bed = new Set();
  const once = (seen, value) => (x, z) => {
    assert.ok(!seen.has([x, z].join()));
    seen.add([x, z].join());
    return value;
  };
  const result = routeWatercourse(plan, { bedAt: once(bed, -1), waterAt: once(water, 0) });
  assert.equal(result.ok, true, result.reason);
  assert.deepEqual(result, routeWatercourse(plan, pool));
  assert.equal(result.sections.length, 13);
  assert.deepEqual(result.sections[0].flow, [1, 0, 0]);
  assert.deepEqual(result.sections.at(-1).flow, [0, 0, 1]);
  assert.equal(new Set(result.sections.map(s => s.at.join())).size, 13);
  assert.deepEqual(plan, original);
});

test('a mid-reach dry gap, raised bed or rising water level rejects the entire route with evidence', () => {
  const dry = routeWatercourse(gorge, { ...pool, waterAt: x => x === 0 ? null : 0 });
  refused(dry, 'dry_channel');
  assert.deepEqual(dry.findings[0].at, [0, 0]);
  const dam = routeWatercourse(gorge, { ...pool, bedAt: x => x === 0.5 ? 0 : -1 });
  refused(dam, 'blocked_bed');
  assert.deepEqual(dam.findings[0].measured, { bed: 0, level: 0 });
  const rise = routeWatercourse(gorge, { ...pool, waterAt: x => x === -0.25 ? 0.125 : 0 });
  refused(rise, 'backflow');
  assert.deepEqual(rise.findings[0].measured, { upstreamY: 0, level: 0.125 });
  refused(routeWatercourse(gorge, { ...pool, waterAt: (_, z) => z === 0 ? 0 : null }), 'no_width');
});

test('crossings between stations, reversals and collapsed channels cannot create a second surface', () => {
  for (const channel of [
    [[0, 0, 0], [1, 0, 0], [0.3, 0, 0]],
    [[0, 0, 0], [1, 0, 0.7], [0, 0, 0.8], [1, 0, 0]],
    [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 0]],
  ]) refused(routeWatercourse({ ...gorge, channel }, pool), 'overlap');
  refused(routeWatercourse({ ...gorge, channel: [[0, 2, 0], [0, 1, 0]] }, pool), 'no_reach');
});

test('short diagonal retraces are detected despite subdivision rounding', () => {
  for (const [x, z] of [[1.01, 0.003], [-2.1, 3.2], [2.7, -0.51]]) {
    const channel = [[0, 0, 0], [x, 0, z], [x * 0.99, 0, z * 0.99]];
    refused(routeWatercourse({ ...gorge, channel }, pool), 'overlap');
  }
});

test('absent measurements, exceptions, non-finite levels and excessive reaches fail without partial output', () => {
  const bad = () => { throw Error('unloaded reach'); };
  for (const [overrides, reason, status] of [
    [{ bedAt: (_, z) => z === 0 ? -1 : null }, 'missing_bed', 'unverified'],
    [{ waterAt: () => undefined }, 'missing_water', 'unverified'],
    [{ bedAt: bad }, 'bed_error', 'unverified'],
    [{ waterAt: bad }, 'water_error', 'unverified'],
    [{ waterAt: () => NaN }, 'invalid_water'],
    [{ bedAt: () => -Infinity }, 'invalid_bed'],
  ]) refused(routeWatercourse(gorge, { ...pool, ...overrides }), reason, status);
  const huge = { ...gorge, channel: [[0, 0, 0], [0, 0, 1e6]] };
  refused(routeWatercourse(huge, pool), 'route_budget', 'unverified');
  assert.equal(routeWatercourse(gorge, pool).status, 'passed');
});

test('malformed channel points and non-callable host readers fail at intake', () => {
  for (const channel of [null, [[0, 0, 0]], [[0, 0, 0], [1, 0]], [[0, 0, 0], [1, Infinity, 0]], Array(2)]) {
    assert.throws(() => routeWatercourse({ ...gorge, channel }, pool), TypeError);
  }
  assert.throws(() => routeWatercourse(gorge, { ...pool, waterAt: 1 }), TypeError);
});
