import test from 'node:test';
import assert from 'node:assert/strict';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { samplePlantHabit } from '../src/world/botany/PlantHabit.js';
import { buildBranchSkeleton } from '../src/world/botany/BranchSkeleton.js';

const ecology = (worldSeed = 'spring', regionId = 'north', generatorVersion = 13) =>
  createRegionRngStreams({ worldSeed, regionId, generatorVersion }).ecology;
const stage = (heightM, radiusM, branchCount, extra = {}) => ({
  minAge: 0, heightM, radiusM, branchCount, leafDensity: [0.55, 0.95], flex: [0.1, 0.4], ...extra,
});
const maple = { form: 'tree', stages: [
  stage([1, 2], [0.4, 0.65], [1, 3], { firstBranchM: [0.28, 0.55], flex: [0.6, 0.9] }),
  stage([8, 12], [3.6, 4.6], [6, 15], { minAge: 12, firstBranchM: [2.4, 4.8] }),
  stage([13, 16], [5, 6], [12, 20], { minAge: 80, firstBranchM: [3, 6] }),
] };
const cedar = { form: 'tree', stages: [
  stage([11.5, 15], [1.7, 2.1], [24, 36], { firstBranchM: [0.55, 4.2], leafDensity: [0.8, 1] }),
] };
const shrub = { form: 'shrub', stages: [stage([0.7, 1.6], [0.6, 1.2], [6, 11])] };
const reed = { form: 'reed', stages: [stage([1.5, 2.2], [0.7, 1.4], [12, 26], { flex: [0.8, 1] })] };
const floating = { form: 'floating', stages: [stage([0.15, 0.3], [0.65, 1.3], [9, 19])] };
const log = { form: 'log', stages: [stage([0.58, 0.83], [1.5, 2.6], [5, 8], { flex: [0, 0] })] };
const stump = { form: 'stump', stages: [stage([0.68, 1.2], [0.38, 0.65], [3, 6], { flex: [0, 0] })] };
const profiles = [maple, cedar, shrub, reed, floating, log, stump];
const forest = { competition: 0.9, moisture: 0.64, exposure: 0.1 };

function sample(profile = maple, options = {}) {
  return samplePlantHabit(profile, { id: 'plot:3', age: 25, rng: ecology(), ...options });
}

const keys = (obj, names) => assert.deepEqual(Object.keys(obj).sort(), names.split(' ').sort());
function vector(v) {
  assert.ok(Array.isArray(v) && v.length === 3 && Array.from(v).every(Number.isFinite));
}

// Consume only the E -> F/G wire shapes. No renderer or neighbouring seat.
function verify(habit, skeleton) {
  keys(habit, 'id form heightM radiusM firstBranchM rootOffsets branchCount leafDensity flex');
  keys(skeleton, 'segments clusters');
  assert.deepEqual(JSON.parse(JSON.stringify([habit, skeleton])), [habit, skeleton]);
  habit.rootOffsets.forEach(vector);
  const index = new Map();
  for (const s of skeleton.segments) {
    keys(s, 'id parentId from to radiusM');
    assert.ok(typeof s.id === 'string' && s.id && !index.has(s.id));
    assert.ok(Number.isFinite(s.radiusM) && s.radiusM > 0);
    vector(s.from);
    vector(s.to);
    assert.notDeepEqual(s.from, s.to);
    if (s.parentId !== null) {
      const parent = index.get(s.parentId);
      assert.ok(parent, s.id);
      assert.deepEqual(s.from, parent.to);
      assert.notEqual(s.from, parent.to);
    }
    index.set(s.id, s);
  }
  assert.ok(index.size);
  for (const c of skeleton.clusters) {
    keys(c, 'at radii segmentId');
    vector(c.at);
    vector(c.radii);
    assert.ok(c.radii.every(r => r > 0));
    assert.deepEqual(c.at, index.get(c.segmentId).to);
  }
  return index;
}

test('age thresholds select the authored stage at equality, including the last open-ended stage', () => {
  for (const [age, index] of [[0, 0], [11.99, 0], [12, 1], [79.99, 1], [80, 2], [400, 2]]) {
    const h = sample(maple, { age });
    for (const field of ['heightM', 'radiusM', 'firstBranchM', 'branchCount', 'leafDensity', 'flex']) {
      const [lo, hi] = maple.stages[index][field];
      assert.ok(h[field] >= lo && h[field] <= hi, field);
    }
    assert.ok(Number.isInteger(h.branchCount));
  }
  assert.ok(sample(maple, { age: 0 }).firstBranchM < 1);
});

test('competition lifts the crown within its range, while exposure and moisture change vigour', () => {
  const open = sample(cedar);
  const crowded = sample(cedar, { habitat: { competition: 1 } });
  assert.ok(open.firstBranchM < 1 && crowded.firstBranchM > 1.8);
  assert.ok(crowded.radiusM < open.radiusM && crowded.leafDensity < open.leafDensity);
  const dry = sample(reed, { habitat: { moisture: 0, exposure: 1 } });
  const wet = sample(reed, { habitat: { moisture: 1, exposure: 0 } });
  assert.ok(wet.heightM > dry.heightM && wet.leafDensity > dry.leafDensity);
  assert.ok(wet.branchCount >= dry.branchCount);
});

test('mature forest maple clears a 1.8 m walker and has ascending, tapered, branching limbs', () => {
  const h = sample(maple, { habitat: forest });
  const tree = buildBranchSkeleton(h, { rng: ecology() });
  const index = verify(h, tree);
  const arms = tree.segments.filter(s => /^branch:\d+$/.test(s.id));
  assert.equal(arms.length, h.branchCount);
  assert.equal(arms[0].from[1], h.firstBranchM);
  assert.ok(arms.every(s => s.to[1] > s.from[1] && s.from[1] - s.radiusM > 1.8));
  assert.ok(tree.clusters.every(c => c.at[1] - c.radii[1] > 1.8));
  assert.ok(tree.segments.some(s => s.id.includes('/fork:')));
  assert.equal(index.get('leader').to[1], h.heightM);
  assert.ok(index.get('leader').radiusM < index.get('trunk:0').radiusM);
  assert.ok(tree.clusters.some(c => c.radii[0] !== c.radii[1]));
});

test('a low-skirt cedar has drooping whorls and shorter upper branches without clipping the ground', () => {
  const h = sample(cedar);
  const tree = buildBranchSkeleton(h, { rng: ecology() });
  const index = verify(h, tree);
  const first = index.get('branch:0'), last = index.get('branch:' + (h.branchCount - 1));
  assert.equal(first.parentId, index.get('branch:1').parentId);
  assert.equal(first.from[1], h.firstBranchM);
  assert.ok(first.to[1] < first.from[1]);
  const reach = s => Math.hypot(s.to[0] - s.from[0], s.to[2] - s.from[2]);
  assert.ok(reach(first) > reach(last));
  const bottoms = tree.clusters.map(c => c.at[1] - c.radii[1]);
  assert.ok(Math.min(...bottoms) > 0 && Math.min(...bottoms) < 1);
});

test('different seeds vary actual fork geometry, girth, branch topology and leaf cover', () => {
  const rows = Array.from({ length: 12 }, (_, i) => {
    const rng = ecology('stand-' + i);
    const h = sample(maple, { rng, habitat: forest });
    const { segments, clusters } = buildBranchSkeleton(h, { rng });
    const arm = segments.find(s => s.id === 'branch:0');
    return [h.heightM, h.radiusM, h.branchCount, h.leafDensity, segments[0].radiusM,
      Math.atan2(arm.to[2] - arm.from[2], arm.to[0] - arm.from[0]),
      segments.filter(s => s.id.endsWith('/fork:0')).length, clusters.length];
  });
  for (let j = 0; j < rows[0].length; j++) assert.ok(new Set(rows.map(row => row[j])).size > 1);
});

test('world, generation, region and placement isolate plants from call order and unrelated draws', () => {
  const rng = ecology();
  const grow = (id, source = rng) => {
    const h = sample(maple, { id, rng: source });
    return [h, buildBranchSkeleton(h, { rng: source })];
  };
  const a = grow('a'), b = grow('b');
  assert.equal(rng.drawCount, 0);
  rng.nextFloat();
  assert.deepEqual(grow('b'), b);
  assert.deepEqual(grow('a'), a);
  assert.equal(rng.drawCount, 1);
  for (const other of [b, grow('a', ecology('winter')), grow('a', ecology('spring', 'west')),
    grow('a', ecology('spring', 'north', 14))]) {
    assert.notDeepEqual(other[0].rootOffsets, a[0].rootOffsets);
    assert.notDeepEqual(other[1].segments, a[1].segments);
  }
});

test('all six forms retain the complete far skeleton, growth sites and cluster anchors at close range', () => {
  for (const profile of profiles) {
    const rng = ecology();
    const h = sample(profile, { rng });
    const snapshot = structuredClone(h);
    const far = buildBranchSkeleton(h, { rng, lod: 1 });
    const near = buildBranchSkeleton(JSON.parse(JSON.stringify(h)), { rng, lod: 0 });
    const distant = verify(h, far);
    const close = verify(h, near);
    for (const [id, segment] of distant) assert.deepEqual(close.get(id), segment);
    assert.deepEqual(near.clusters.filter(c => distant.has(c.segmentId)), far.clusters);
    assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 'near' }), near);
    assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 'far' }), far);
    assert.deepEqual(buildBranchSkeleton(h, { rng, lod: 2 }), far);
    assert.deepEqual(h, snapshot);
    assert.equal(rng.drawCount, 0);
    if (['tree', 'shrub', 'reed'].includes(h.form)) assert.ok(near.segments.length > far.segments.length);
    if (['tree', 'stump'].includes(h.form)) {
      assert.ok(h.rootOffsets.length >= 3);
      h.rootOffsets.forEach((p, i) => {
        const root = close.get('root:' + i);
        assert.deepEqual(root.to, p);
        assert.equal(root.parentId, 'trunk:0');
      });
    }
  }
});

test('shrub canes fork from basal shoots, reed blades rise from joints at varied heights', () => {
  for (const profile of [shrub, reed]) {
    const h = sample(profile);
    const s = buildBranchSkeleton(h, { rng: ecology() });
    const stems = s.segments.filter(seg => seg.parentId === null);
    assert.equal(stems.length, h.branchCount);
    assert.deepEqual(stems.map(seg => seg.from), h.rootOffsets);
    const tips = s.segments.filter(seg => seg.id.endsWith('/tip'));
    assert.equal(new Set(tips.map(seg => seg.to[1])).size, h.branchCount);
    assert.ok(Math.abs(Math.max(...tips.map(seg => seg.to[1])) - h.heightM) < 1e-10);
    if (h.form === 'shrub') {
      assert.equal(s.segments.filter(seg => seg.id.endsWith('/spur')).length, h.branchCount);
    } else {
      assert.ok(s.segments.some(seg => seg.id.includes('/blade:')));
      assert.ok(s.clusters.every(c => c.radii[1] > c.radii[0]));
    }
  }
});

test('floating pads lie at local still water, with blossoms borne above it and no water slab', () => {
  const h = sample(floating);
  const { segments, clusters } = buildBranchSkeleton(h, { rng: ecology() });
  assert.deepEqual(segments.filter(s => s.parentId === null).map(s => s.from), h.rootOffsets);
  const pads = clusters.filter(c => c.at[1] === 0);
  assert.ok(pads.length > 1 && pads.length < clusters.length);
  assert.ok(pads.every(c => c.radii[1] < c.radii[0] * 0.1 && c.radii[0] < h.radiusM));
  assert.ok(clusters.filter(c => c.at[1] > 0).every(c => c.segmentId.endsWith('/bloom')));
});

test('log supports bound a horizontal trunk, stump buttresses flare and shelves meet the bark', () => {
  for (const profile of [log, stump]) {
    const h = sample(profile);
    const s = buildBranchSkeleton(h, { rng: ecology() });
    const wood = s.segments.filter(seg => seg.id.startsWith('wood:'));
    const shelves = s.segments.filter(seg => /^shelf:\d+$/.test(seg.id));
    assert.ok(shelves.length > 0);
    for (const shelf of shelves) {
      const parent = wood.find(row => row.id === shelf.parentId);
      const distance = Math.hypot(...shelf.to.map((v, i) => v - shelf.from[i]));
      assert.ok(Math.abs(distance - parent.radiusM) < 1e-12);
      assert.ok(s.clusters.some(c => c.segmentId === shelf.id && c.radii[1] < c.radii[0]));
    }
    if (h.form === 'log') {
      assert.ok(wood.every(seg => seg.from[1] === seg.radiusM && seg.to[1] === seg.radiusM));
      assert.deepEqual([wood[0].from, wood.at(-1).to].map(([x, , z]) => [x, 0, z]), h.rootOffsets);
    } else {
      assert.deepEqual(wood.at(-1).to, [0, h.heightM, 0]);
      assert.ok(h.rootOffsets.every(([x, , z]) => Math.hypot(x, z) > h.radiusM));
    }
  }
});

test('zero cover suppresses all leaf and fungal clusters, including near detail', () => {
  for (const profile of profiles) {
    const h = { ...sample(profile), leafDensity: 0 };
    const bare = buildBranchSkeleton(h, { rng: ecology() });
    assert.deepEqual(bare.clusters, []);
    assert.deepEqual(bare, buildBranchSkeleton(h, { rng: ecology(), lod: 1 }));
    assert.ok(bare.segments.length > 0);
  }
  const snag = { ...sample(), branchCount: 0, leafDensity: 0 };
  const s = buildBranchSkeleton(snag, { rng: ecology() });
  assert.equal(s.segments.length, snag.rootOffsets.length + 2);
  verify(snag, s);
});

test('a fixed habit still branches differently with a new seed, density changes leave the limbs intact', () => {
  const h = sample();
  const branch = (seed, leafDensity) =>
    buildBranchSkeleton({ ...h, leafDensity }, { rng: ecology(seed), lod: 1 });
  const sparse = branch('ridge', 0.15), dense = branch('ridge', 1);
  assert.deepEqual(sparse.segments, dense.segments);
  assert.ok(sparse.clusters.length < dense.clusters.length);
  assert.notDeepEqual(branch('forest', 1).segments, dense.segments);
});

test('invalid profiles fail before drawing, including corrupt older stages and impossible crowns', () => {
  let forks = 0;
  const rng = { fork() { forks++; return ecology(); } };
  const reject = profile => assert.throws(() => sample(profile, { rng, age: 0 }), /Plant habit/);
  for (const profile of [null, {}, { ...maple, form: 'vine' }, { ...maple, stages: [] },
    { ...maple, callback() {} }, { ...maple, stages: maple.stages.slice(1) },
    { ...maple, stages: [maple.stages[0], , maple.stages[2]] }]) reject(profile);
  for (const invalid of [{ heightM: [1, 0] }, { heightM: [1, Infinity] }, { radiusM: [-1, 0] },
    { radiusM: [1, ,] }, { radiusM: ['1', 2] }, { branchCount: [1.5, 2] }, { branchCount: [1, 1e8] },
    { minAge: 0 }, { minAge: -2 }, { minAge: NaN }, { flex: [0, 2] }, { leafDensity: [0, NaN] },
    { firstBranchM: [0.5, 8] }, { firstBranchM: [-1, 1] }, { firstBranchM: null }]) {
    reject({ ...maple, stages: [maple.stages[0], { ...maple.stages[1], ...invalid }] });
  }
  reject({ ...shrub, stages: [{ ...shrub.stages[0], branchCount: [0, 1] }] });
  assert.equal(forks, 0);
});

test('reject malformed sampling arguments and foreign or inconsistent skeleton data', () => {
  for (const options of [{ id: '' }, { id: ' a' }, { id: 2 }, { age: NaN }, { age: -1 }, { age: '4' },
    { rng: {} }, { habitat: null }, { habitat: { moisture: -1 } }, { habitat: { competition: 2 } },
    { habitat: { exposure: 'high' } }]) assert.throws(() => sample(maple, options), /Plant habit/);
  const h = sample();
  const rng = ecology();
  for (const patch of [{ id: '' }, { form: 'grass' }, { heightM: 0 }, { radiusM: Infinity },
    { firstBranchM: h.heightM }, { flex: NaN }, { leafDensity: 2 }, { branchCount: -1 },
    { branchCount: 1.5 }, { branchCount: 1e9 }, { rootOffsets: [] }, { rootOffsets: [[1, 0]] },
    { rootOffsets: [[0, 0, NaN]] }, { rootOffsets: [[1, 0, 1], [1, 0, 1]] }, { rootOffsets: Array(2) }]) {
    assert.throws(() => buildBranchSkeleton({ ...h, ...patch }, { rng }), /Branch skeleton/);
  }
  assert.throws(() => buildBranchSkeleton({ ...sample(reed), rootOffsets: [[0, 0, 0]] }, { rng }), /growth/);
  assert.throws(() => buildBranchSkeleton(h, { rng, lod: -1 }), /lod/);
  assert.throws(() => buildBranchSkeleton(h, { rng: {} }), /rng/);
});

test('failed forks, invalid draws and mid-growth exceptions publish no partial data and retry cleanly', () => {
  const h = sample();
  const original = structuredClone(h);
  const expected = buildBranchSkeleton(h, { rng: ecology() });
  for (const value of [NaN, Infinity, 1, -0.01, null, '0.5']) {
    const rng = { fork: () => ({ nextFloat: () => value }) };
    assert.deepEqual(sample(maple, { rng }), { ok: false, reason: 'habit_rng' });
    assert.deepEqual(buildBranchSkeleton(h, { rng }), { ok: false, reason: 'skeleton_rng' });
  }
  const broken = { fork() { throw new Error('unavailable'); } };
  assert.equal(sample(maple, { rng: broken }).ok, false);
  const source = ecology();
  const interrupted = { fork(label) {
    const child = source.fork(label);
    return { nextFloat() {
      if (child.drawCount === 3) throw new Error('interrupted');
      return child.nextFloat();
    } };
  } };
  assert.deepEqual(sample(maple, { rng: interrupted }), { ok: false, reason: 'habit_rng' });
  assert.deepEqual(buildBranchSkeleton(h, { rng: interrupted }), { ok: false, reason: 'skeleton_rng' });
  assert.deepEqual(h, original);
  assert.deepEqual(sample(maple, { rng: source }), h);
  assert.deepEqual(buildBranchSkeleton(h, { rng: source }), expected);
  assert.equal(source.drawCount, 0);
});

test('range, stage, habit and contact accessors cannot execute during validation', () => {
  let reads = 0;
  function accessor(obj, key) {
    const value = obj[key];
    Object.defineProperty(obj, key, { enumerable: true, get() { reads++; return value; } });
  }
  const profile = structuredClone(maple);
  accessor(profile.stages[1].radiusM, 0);
  assert.throws(() => sample(profile), /radiusM/);
  accessor(profile.stages, 1);
  assert.throws(() => sample(profile), /stages/);
  const h = sample();
  accessor(h.rootOffsets[0], 2);
  assert.throws(() => buildBranchSkeleton(h, { rng: ecology() }), /root coordinate/);
  accessor(h, 'form');
  assert.throws(() => buildBranchSkeleton(h, { rng: ecology() }), /habit/);
  assert.equal(reads, 0);
});

test('sub-resolution crowns and log axes fail before a segment can collapse', () => {
  const tiny = 1 - Number.EPSILON;
  const short = stage([1, 1], [1, 1], [256, 256], { firstBranchM: [tiny, tiny] });
  assert.throws(() => sample({ form: 'tree', stages: [short] }), /firstBranchM/);
  const tree = { ...sample(), heightM: 1, firstBranchM: tiny };
  assert.throws(() => buildBranchSkeleton(tree, { rng: ecology() }), /firstBranchM/);
  const wood = { ...sample(log), rootOffsets: [[0, 0, 0], [Number.EPSILON, 0, 0]] };
  assert.throws(() => buildBranchSkeleton(wood, { rng: ecology() }), /log length/);
});

test('unit interval limits keep maximum shoot count finite and an aliased fork cannot consume its parent', () => {
  for (const value of [0, 1 - Number.EPSILON]) {
    const rng = { fork: () => ({ nextFloat: () => value }) };
    const limit = stage([0.01, 1], [0.01, 1], [256, 256], { leafDensity: [1, 1] });
    const h = sample({ form: 'reed', stages: [limit] }, { rng });
    assert.equal(h.rootOffsets.length, 256);
    const s = buildBranchSkeleton(h, { rng });
    verify(h, s);
    assert.ok(s.segments.length <= 5 * h.branchCount);
  }
  let draws = 0;
  const rng = { fork() { return this; }, nextFloat() { draws++; return 0; } };
  assert.equal(sample(maple, { rng }).reason, 'habit_rng');
  assert.equal(buildBranchSkeleton(sample(), { rng }).reason, 'skeleton_rng');
  assert.equal(draws, 0);
});
