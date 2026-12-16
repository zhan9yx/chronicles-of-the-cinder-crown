import test from 'node:test';
import assert from 'node:assert/strict';
import { contactPatch } from '../src/core/geometry/ContactPatch.js';
import { surveyAttachment } from '../src/core/geometry/AttachmentSurvey.js';

const up = [0, 1, 0];
const range = (n, fn) => Array.from({length: n}, (_, i) => fn(i));
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, a + ' vs ' + b);

function grid(dims, occupied, cellM = 1, origin = [0, 0, 0]) {
  const [dimX, dimY, dimZ] = dims;
  return {
    dimX, dimY, dimZ, cellM, origin,
    solid(x, y, z) {
      assert.ok([x, y, z].every((n, i) => Number.isInteger(n) && n >= 0 && n < dims[i]));
      return occupied(x, y, z);
    },
  };
}

const local = (g, ...xyz) => xyz.map((v, i) => g.origin[i] + v * g.cellM);
const strip = (samples, options) => ({axis: up, samples, ...options});
const survey = (g, patches, minCoverage = 1) => surveyAttachment(g, {id: 'joint', patches, minCoverage});

test('auction drum retains both local failures among otherwise seated stones', () => {
  // Occupied X/Z centres and grade of the reviewed near grid, in cells.
  const g = grid([232, 224, 198], (x, y, z) => {
    const gap = x === 89 && z === 93 ? 3 : x === 118 && z === 122 ? 5 : 0;
    return y >= 124 || y < 124 - gap;
  }, 0.078125, [-9.0625, -1.09375, -8.28125]);
  const west = range(11, i => local(g, 89.5, 124, 88.5 + i));
  const front = range(11, i => local(g, 113.5 + i, 124, 122.5));
  const report = survey(g, [strip(west, {id: 'west'}), strip(front, {id: 'front'})], 0.9);
  assert.equal(report.status, 'failed');
  assert.equal(report.coverage, 20 / 22);
  assert.equal(report.maxGapM, 0.390625);
  assert.deepEqual(report.findings.map(f => [f.subjectId, f.code, f.measured.patchId, f.at, f.measured.gapM]), [
    ['joint', 'gap', 'west', west[5], 0.234375],
    ['joint', 'gap', 'front', front[5], 0.390625],
  ]);
  assert.deepEqual(report.unsupportedRuns.map(r => r.lengthM), [g.cellM, g.cellM]);
});

test('roof trim following the slope seats along the normal, a level plate gaps and cuts in', () => {
  const axis = [-Math.SQRT1_2, Math.SQRT1_2, 0];
  const roof = trim => grid([10, 14, 1], (x, y) => y < x + 2 || trim(x, y), 0.2, [-1, -0.8, -0.1]);
  const fitted = roof((x, y) => y === x + 2);
  const flat = roof((x, y) => y === 6);
  const seam = height => strip(range(6, i => local(fitted, i + 1.5, height(i), 0.5)), {axis});
  const good = survey(fitted, [seam(i => i + 3)]);
  assert.equal(good.status, 'passed');
  assert.equal(good.coverage, 1);
  const bad = survey(flat, [seam(() => 5.75)]);
  assert.equal(bad.status, 'failed');
  assert.ok(bad.findings.some(f => f.code === 'gap'));
  assert.ok(bad.findings.some(f => f.code === 'inset'));
  near(bad.maxInsetM, 0.25 * Math.SQRT2 * flat.cellM);
  assert.ok(bad.maxGapM > flat.cellM);
});

test('both air intervals count, including non-dominant-axis hits and reversed normals', () => {
  const g = grid([8, 8, 1], (x, y) => y < 2 || x < 2);
  for (const sign of [1, -1]) {
    const axis = [-0.6 * sign, 0.8 * sign, 0];
    const [s] = contactPatch(g, {axis, samples: [[3.25, 3, 0.5]]}).samples;
    near(s.minusM, sign > 0 ? 1.25 : 1.25 / 0.6);
    near(s.plusM, sign > 0 ? 1.25 / 0.6 : 1.25);
    near(s.gapM, 1.25 + 1.25 / 0.6);
  }
});

test('an arbitrarily short positive chord is sampled, a zero-length crossing is skipped', () => {
  const g = grid([5, 5, 1], (x, y) => y === 0 || (x === 2 && y === 1));
  const axis = [0.6, 0.8, 0];
  const probe = y => contactPatch(g, {samples: [[1.7, y, 0.5]], axis}).samples[0];
  near(probe(1.59999).plusM, 0.5);
  assert.equal(probe(1.6).plusM, null);
});

test('edge and vertex touches require a path through incident voxel faces', () => {
  for (const dimensions of [2, 3]) {
    const axis = range(3, i => i < dimensions ? 1 / Math.sqrt(dimensions) : 0);
    const samples = [[1, 1, dimensions === 3 ? 1 : 0.5]];
    const probe = bridge => contactPatch(grid([2, 2, 2], (x, y, z) =>
      x + y + z === 0 || x + y + z === dimensions || (bridge && x >= y && y >= z)),
    {axis, samples});
    assert.equal(probe(false).findings[0].code, 'corner');
    assert.equal(probe(true).status, 'passed');
  }
});

test('a crossing voxel has a measured inset and cannot support itself', () => {
  const g = grid([2, 4, 1], (_, y) => y === 1 || y === 2, 0.1, [-1, -0.3, 0]);
  const samples = [local(g, 0.5, 1.75, 0.5), local(g, 1.5, 1.75, 0.5)];
  const p = strip(samples, {maxInsetM: 0.025});
  const report = survey(g, [p]);
  assert.equal(report.status, 'passed');
  near(report.maxInsetM, 0.025);
  assert.equal(report.maxGapM, 0);
  assert.equal(survey(g, [{...p, maxInsetM: 0.024}]).findings[0].code, 'inset');
  const isolated = {...g, solid: (_, y) => y === 1};
  const open = survey(isolated, [p]);
  assert.equal(open.status, 'failed');
  assert.equal(open.contacts, 0);
  assert.equal(open.gapIsLowerBound, true);
  near(open.maxGapM, 0.2);
});

test('a supported overhang is measured at the brackets, with clearance below the span', () => {
  const shelf = missing => grid([12, 8, 2], (x, y) => y === 5 ||
    (y < 5 && (x === 1 || (x === 10 && !missing))));
  const bracket = x => strip([[x + 0.5, 5, 0.5], [x + 0.5, 5, 1.5]]);
  const space = strip(range(8, i => [i + 2.5, 3, 0.5]), {kind: 'cavity', clearanceM: 2});
  const placement = [bracket(1), space, bracket(10)];
  const report = survey(shelf(false), placement);
  assert.equal(report.status, 'passed');
  assert.equal(report.sampleCount, 4);
  assert.equal(report.coverage, 1);
  const missing = survey(shelf(true), placement, 0.5);
  assert.equal(missing.status, 'failed');
  assert.equal(missing.coverage, 0.5);
  assert.equal(missing.patches[2].coverage, 0);
});

test('opposite log rims with three and one connected end cells fail independently', () => {
  const centre = 32.5;
  const cells = new Set();
  const g = grid([88, 66, 66], (x, y, z) => cells.has([x, y, z].join()), 0.022, [-0.98, -0.7, -0.7]);
  function end(id, x, inward, n, attached) {
    const samples = range(n, i => {
      const angle = 2 * Math.PI * i / n;
      const y = Math.floor(centre + 29 * Math.cos(angle));
      const z = Math.floor(centre + 29 * Math.sin(angle));
      cells.add([x, y, z].join());
      if (i < attached) cells.add([x + inward, y, z].join());
      return local(g, x + (inward > 0 ? 1 : 0), y + 0.5, z + 0.5);
    });
    return {id, kind: 'rim', axis: [-inward, 0, 0], samples};
  }
  const patches = [end('left', 5, 1, 121, 3), end('right', 83, -1, 113, 1)];
  const report = survey(g, patches, 0.8);
  assert.deepEqual(report.patches.map(p => p.coverage), [3 / 121, 1 / 113]);
  assert.deepEqual(report.patches.map(p => p.status), ['failed', 'failed']);
  assert.deepEqual(report.unsupportedRuns.map(r => r.count), [118, 112]);
  assert.equal(report.coverage, 4 / 234);
});

test('the hollow core is checked through its depth, never credited as bearing area', () => {
  const log = plug => grid([10, 5, 5], (x, y, z) =>
    y === 0 || y === 4 || z === 0 || z === 4 || x === plug, 0.125);
  const axis = [1, 0, 0];
  const rim = {kind: 'rim', axis, samples: [[0, 0], [0, 4], [4, 4], [4, 0]]
    .map(([y, z]) => local(log(), 2, y + 0.5, z + 0.5))};
  const bore = {kind: 'cavity', axis, samples: [[0.625, 0.3125, 0.3125]], clearanceM: 0.625};
  const good = survey(log(), [rim, bore]);
  assert.equal(good.status, 'passed');
  assert.equal(good.contacts, 4);
  assert.equal(good.sampleCount, 4);
  for (const [x, offsetM] of [[1, -0.375], [8, 0.375]]) {
    const blocked = survey(log(x), [rim, bore]);
    assert.equal(blocked.status, 'failed');
    assert.equal(blocked.coverage, 1);
    assert.equal(blocked.findings[0].code, 'cavity_blocked');
    assert.equal(blocked.findings[0].measured.offsetM, offsetM);
  }
  assert.equal(survey(log(), [rim, {...bore, clearanceM: 0.626}]).status, 'unverified');
});

test('roundoff at the far face of a decimal cavity never samples the adjoining wall', () => {
  const g = grid([1, 10, 1], (_, y) => y === 1 || y === 8, 0.1);
  const p = strip([[0.05, 0.5, 0.05]], {kind: 'cavity', clearanceM: 3 * g.cellM});
  assert.equal(contactPatch(g, p).status, 'passed');
  const beyond = contactPatch(g, {...p, clearanceM: 0.30001});
  assert.equal(beyond.status, 'failed');
  near(beyond.samples[0].offsetM, -0.3);
  const plug = contactPatch({...g, solid: () => true}, p);
  assert.deepEqual(JSON.parse(JSON.stringify(plug)), plug);
});

test('a rim joins a wrapping gap once, a strip stays open, unknown anchors split runs', () => {
  const points = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [1, 2], [0, 2], [0, 1]];
  const g = grid([3, 3, 3], (x, y, z) => {
    const i = points.findIndex(([u, v]) => u === x && v === z);
    if (i === 4 && y === 1) return null;
    return y !== 1 || i === 2 || i === 6;
  }, 0.25);
  const samples = points.map(([x, z]) => local(g, x + 0.5, 2, z + 0.5));
  const runs = kind => survey(g, [strip(samples, {kind})]).unsupportedRuns
    .map(r => [r.start, r.end, r.count, r.lengthM]);
  assert.deepEqual(runs('rim'), [[3, 3, 1, 0.25], [5, 5, 1, 0.25], [7, 1, 3, 0.75]]);
  assert.deepEqual(runs('support'), [[0, 1, 2, 0.375], [3, 3, 1, 0.25], [5, 5, 1, 0.25],
    [7, 7, 1, 0.125]]);
});

test('a completely detached nonuniform loop has one run of the full perimeter', () => {
  const g = grid([4, 4, 3], (_, y) => y === 0 || y === 3);
  const samples = [[0.5, 3, 0.5], [3.5, 3, 0.5], [3.5, 3, 2.5], [0.5, 3, 2.5]];
  const report = survey(g, [strip(samples, {kind: 'rim', id: 'ring'})]);
  assert.deepEqual(report.unsupportedRuns, [
    {patchId: 'ring', start: 0, end: 3, count: 4, lengthM: 10, maxGapM: 2},
  ]);
});

test('each LOD uses its own origin and pitch, even for the same local anchor', () => {
  const patch = strip([[-1.15, 0.3, 0.05]]);
  const nearGrid = grid([4, 20, 4], (_, y) => Number(y < 10 || y >= 14), 0.05, [-1.3, -0.4, -0.1]);
  const farGrid = grid([3, 10, 3], (_, y) => y < 3 || y >= 5, 0.1, [-1.2, -0.2, 0]);
  for (const g of [nearGrid, farGrid]) {
    const report = survey(g, [patch]);
    near(report.maxGapM, 0.2);
    assert.equal(report.maxInsetM, 0);
    assert.equal(report.patches[0].samples[0].plusM, 0);
  }
  near(survey({...farGrid, solid: (_, y) => y < 2 || y >= 5}, [patch]).maxGapM, 0.3);
});

test('a permissible clearance is still air, coverage applies to each seat independently', () => {
  const g = grid([10, 4, 1], (x, y) => y !== 1 || x !== 9, 0.1);
  const samples = range(10, i => local(g, i + 0.5, 2, 0.5));
  const p = strip(samples, {maxGapM: 0.1});
  const allowed = survey(g, [p], 0.9);
  assert.equal(allowed.status, 'passed');
  assert.equal(allowed.coverage, 0.9);
  assert.equal(allowed.unsupportedRuns[0].count, 1);
  assert.equal(survey(g, [{...p, maxGapM: 0.099}], 0.9).status, 'failed');
  assert.equal(survey(g, [p], 0.901).status, 'failed');
  const separate = survey(g, [strip(samples.slice(0, 8)), {...p, id: 'small', samples: samples.slice(8)}], 0.9);
  assert.equal(separate.status, 'failed');
  assert.equal(separate.coverage, 0.9);
  assert.deepEqual(separate.findings.map(f => [f.code, f.measured.patchId]), [['coverage', 'small']]);
});

test('one contact cannot carry a large base, even under a generous air tolerance', () => {
  const g = grid([20, 3, 1], (x, y) => y !== 1 || x === 0);
  const p = strip(range(20, i => [i + 0.5, 2, 0.5]), {maxGapM: 20});
  const report = survey(g, [p], 0.8);
  assert.equal(report.coverage, 0.05);
  assert.equal(report.status, 'failed');
  assert.equal(report.unsupportedRuns[0].count, 19);
  assert.equal(survey(g, [p], 0.05).status, 'unverified');
});

test('one declared contact or a two-point rim cannot certify a whole attachment', () => {
  const g = grid([2, 2, 1], () => true);
  const a = strip([[0.5, 1, 0.5]]);
  const b = strip([[1.5, 1, 0.5]]);
  assert.equal(contactPatch(g, a).status, 'passed');
  for (const patches of [[a], [a, a]]) {
    const report = survey(g, patches);
    assert.equal(report.status, 'unverified');
    assert.equal(report.findings[0].code, 'single_contact');
  }
  const rim = strip([...a.samples, ...b.samples], {kind: 'rim'});
  assert.equal(survey(g, [a, b, rim]).status, 'unverified');
  assert.equal(survey(g, [a, b]).status, 'passed');
});

test('missing definitions, unknown occupancy and cavity-only evidence cannot pass', () => {
  const g = grid([2, 2, 1], () => false);
  const p = strip([[0.5, 1, 0.5]]);
  for (const patches of [undefined, null, [], [{}], [strip([])], [{samples: p.samples}],
    [{...p, kind: 'cavity'}]]) {
    const report = survey(g, patches);
    assert.equal(report.status, 'unverified');
    assert.ok(report.findings.length);
    assert.equal(report.coverage, null);
  }
  for (const unavailable of [null, {...g, solid: () => null}]) {
    const report = survey(unavailable, [p]);
    assert.equal(report.status, 'unverified');
    assert.equal(report.maxGapM, null);
  }
  assert.equal(survey({...g, solid: () => true}, [p, {}]).status, 'unverified');
  assert.equal(survey({...g, solid: () => true}, [p, {}]).coverage, null);
  assert.equal(survey(g, [p, {}]).status, 'failed');
});

test('incomplete coverage fails only when even every unmeasured contact would be insufficient', () => {
  const g = grid([3, 3, 1], (x, y) => x === 2 ? null : y !== 1 || x === 0);
  const p = strip(range(3, i => [i + 0.5, 2, 0.5]), {maxGapM: 1});
  assert.equal(survey(g, [p], 2 / 3).status, 'unverified');
  const report = survey(g, [p], 0.7);
  assert.equal(report.status, 'failed');
  assert.equal(report.coverage, null);
  assert.deepEqual(report.findings.map(f => f.code), ['unknown', 'coverage']);
  assert.equal(report.findings[1].measured.unknown, 1);
});

test('unknown cells cannot conceal known excessive air on either side of the joint', () => {
  for (const missing of [4, 5]) {
    const g = grid([1, 10, 1], (_, y) => y === missing ? null : y === 1 || y === 8, 0.1);
    const samples = [[0.05, 0.5, 0.05]];
    const report = survey(g, [strip(samples, {maxGapM: 0.2})]);
    assert.equal(report.status, 'failed');
    assert.equal(report.findings[0].code, 'gap');
    near(report.maxGapM, 0.3);
    assert.equal(report.gapIsLowerBound, true);
    assert.equal(survey(g, [strip(samples, {maxGapM: 0.4})]).status, 'unverified');
  }
});

test('grid limits distinguish an unobservable seam from open air, without out-of-range calls', () => {
  let calls = 0;
  const g = grid([1, 5, 1], () => { calls++; return false; });
  const outside = survey(g, [strip([[0.5, 0, 0.5], [0.5, 5, 0.5], [-1, 1, 0.5], [2, 1, 0.5]])]);
  assert.equal(outside.status, 'unverified');
  assert.equal(calls, 0);
  const air = survey(g, [strip([[0.5, 2, 0.5]], {maxGapM: 50})]);
  assert.equal(air.status, 'failed');
  assert.equal(air.gapIsLowerBound, true);
  assert.equal(air.maxGapM, 5);
  assert.equal(calls, 5);
  assert.deepEqual(JSON.parse(JSON.stringify(air)), air);
});

test('a broken occupancy reader discards earlier results, with a clean retry', () => {
  const g = grid([2, 2, 1], () => true);
  const patches = [strip([[0.5, 1, 0.5]]), strip([[1.5, 1, 0.5]])];
  for (const value of [() => { throw Error('unloaded'); }, () => 'empty', () => NaN, () => ({})]) {
    const report = survey({...g, solid: x => x ? value() : true}, patches);
    assert.equal(report.ok, false);
    assert.equal(report.reason, 'probe_error');
    assert.equal(report.status, 'unverified');
    assert.deepEqual(report.findings[0].at, patches[1].samples[0]);
    assert.equal(report.findings[0].measured.patchId, 'patch_1');
    assert.deepEqual(report.patches, []);
    assert.equal(report.sampleCount, 0);
  }
  assert.equal(survey(g, patches).status, 'passed');
});

test('malformed dimensions, vectors, limits, duplicate identities and injected fields are rejected', () => {
  const p = strip([[0.5, 1, 0.5]], {id: 'seat'});
  const g = grid([2, 2, 1], () => true);
  for (const bad of [{dimX: 0}, {dimY: 1.2}, {dimZ: Infinity}, {cellM: 0}, {cellM: Number.MAX_VALUE},
    {origin: [0, 0, NaN]}, {origin: [0, 0]}, {solid: true}]) {
    assert.throws(() => contactPatch({...g, ...bad}, p), TypeError);
  }
  for (const bad of [{kind: 'skip'}, {axis: [0, 2, 0]}, {axis: [0, 0, 0]}, {axis: [0, NaN, 0]},
    {maxGapM: -1}, {maxInsetM: Infinity}, {samples: 'none'}, {samples: Array(1)}, {samples: [[0, 1]]},
    {samples: [[0, 1, Infinity]]}, {samples: [...p.samples, ...p.samples]}, {solid: () => true},
    {kind: 'cavity', clearanceM: -1}, {clearanceM: 1}]) {
    assert.throws(() => contactPatch(g, {...p, ...bad}), TypeError);
  }
  for (const limit of [0, -1, 1.1, NaN, '0.5']) assert.throws(() => survey(g, [p], limit), TypeError);
  for (const patches of [false, Array(1), [null], [p, p]]) assert.throws(() => survey(g, patches), TypeError);
  assert.throws(() => surveyAttachment(g, {id: ' ', patches: [p]}), TypeError);
  assert.throws(() => surveyAttachment(g, {id: 'a', patches: [p], verify() {}}), TypeError);
});

test('frozen declarations produce stable, independent, JSON-safe measurements', () => {
  const p = Object.freeze({samples: Object.freeze([Object.freeze([0.5, 2, 0.5])]),
    axis: Object.freeze([0, 1, 0])});
  const g = Object.freeze(grid([1, 3, 1], (_, y) => y !== 1));
  const first = survey(g, [p]);
  assert.deepEqual(JSON.parse(JSON.stringify(first)), first);
  first.findings[0].at[0] = 19;
  const again = survey(g, [p]);
  assert.equal(again.findings[0].at[0], 0.5);
  assert.deepEqual(again, survey(g, [p]));
});

test('exhaustive five-cell lines match independent nearest-face distances on all signed axes', () => {
  for (let mask = 0; mask < 32; mask++) {
    const filled = range(5, i => Boolean(mask & (1 << i)));
    for (let seam = 1; seam < 5; seam++) {
      const before = filled.slice(0, seam).reverse().indexOf(true);
      const after = filled.slice(seam).indexOf(true);
      for (let k = 0; k < 3; k++) for (const sign of [-1, 1]) {
        const g = grid([5, 5, 5], (...xyz) => filled[xyz[k]], 0.125);
        const axis = range(3, i => i === k ? sign : 0);
        const samples = [range(3, i => (i === k ? seam : 0.5) * g.cellM)];
        const [s] = contactPatch(g, {axis, samples}).samples;
        const depths = [before, after].map(d => d < 0 ? null : d * g.cellM);
        assert.deepEqual([s.minusM, s.plusM], sign > 0 ? depths : depths.reverse());
        assert.equal(s.code, before < 0 || after < 0 ? 'open' : before + after ? 'gap' : 'contact');
      }
    }
  }
});
