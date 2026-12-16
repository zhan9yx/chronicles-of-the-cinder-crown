import test from 'node:test';
import assert from 'node:assert/strict';
import { createRegionRngStreams } from '../src/world/generation/WorldRngStreams.js';
import { planWonder } from '../src/world/wonders/WonderPlan.js';
import { sampleWonder } from '../src/world/wonders/WonderField.js';

// R supplies an accepted site. The host supplies the survey and region stream.
function terrain(worldSeed = 'CINDER-7042-GORGE') {
  return createRegionRngStreams({ worldSeed, generatorVersion: 13, regionId: 'west/-2/-1' }).terrain;
}
function site(kind, seed = 1427) {
  return { id: 'wonder_' + kind, kind, center: [-103.75, 3.5, -31.125], extent: [20, 14, 40], seed };
}
function survey(kind) {
  return { downhillXZ: [0, 2], widthM: 40, depthM: 80, waterY: kind === 'mesa' ? null : 3.5 };
}
function build(kind, seed, profile = {}) {
  return planWonder(site(kind, seed), { rng: terrain(), profile: { ...survey(kind), ...profile } });
}
const kinds = ['arch', 'mesa', 'gorge'];
const clone = value => JSON.parse(JSON.stringify(value));
function near(a, b, tolerance = 1e-8) {
  assert.ok(Math.abs(a - b) < tolerance, a + ' differs from ' + b);
}
function at(plan, across, y, along) {
  const [x, , z] = plan.center, [dx, dz] = plan.features.axisXZ;
  return [x + across * dz + along * dx, y, z + along * dz - across * dx];
}
function distance(plan, ...args) {
  return sampleWonder(plan, at(plan, ...args)).distanceM;
}

test('R placement survives as finite, detached, immutable JSON and I gets a world metre field', () => {
  for (const kind of kinds) {
    const input = site(kind, 'region-7/seed:0'), profile = survey(kind);
    const plan = planWonder(input, { rng: terrain(), profile });
    const { channel, features, ...placement } = plan;
    assert.deepEqual(placement, input);
    assert.deepEqual(Object.keys(input).sort(), ['center', 'extent', 'id', 'kind', 'seed']);
    assert.ok(channel.every(p => p.length === 3 && p.every(Number.isFinite)));
    const restored = clone(plan);
    assert.deepEqual(restored, plan);
    input.center[0] = 5;
    input.extent[2] = 6;
    profile.downhillXZ.reverse();
    assert.deepEqual(plan, restored);
    assert.throws(() => features.axisXZ.reverse(), TypeError);
    assert.throws(() => channel.push(plan.center), TypeError);
    const sample = sampleWonder(restored, restored.center);
    assert.deepEqual(Object.keys(sample).sort(), ['blend', 'distanceM', 'material']);
    assert.ok(Number.isFinite(sample.distanceM) && typeof sample.material === 'string');
    assert.equal(sample.blend, 1);
  }
});

test('per-purpose forks neither advance the terrain stream nor depend on other placements or draw order', () => {
  const rng = terrain(), state = rng.getState();
  const make = kind => planWonder(site(kind, 0), { rng, profile: survey(kind) });
  const first = kinds.map(make);
  assert.deepEqual(rng.getState(), state);
  rng.nextFloat();
  rng.fork('unrelated').nextFloat();
  assert.deepEqual(kinds.toReversed().map(make).reverse(), first);
  for (const p of first) {
    const input = site(p.kind, p.seed);
    const other = planWonder(input, { rng: terrain('another-world'), profile: survey(p.kind) });
    assert.notDeepEqual(p.features, other.features);
    assert.notDeepEqual(p.features, build(p.kind, 45678).features);
    input.id += '_next';
    assert.notDeepEqual(p.features, planWonder(input, { rng, profile: survey(p.kind) }).features);
  }
});

test('a person fits through the flooded arch, below a solid roof between two rock piers', () => {
  for (const seed of [0, 1, 45678, 'tide']) {
    const p = build('arch', seed, { downhillXZ: [-3, 4], waterY: 2.75 });
    const { waterY, halfDepthM, halfWidthM, heightM, bedDepthM } = p.features;
    assert.deepEqual(p.channel, []);
    for (let i = -18; i <= 18; i++) {
      const v = halfDepthM * i / 20;
      for (const u of [-0.4, 0, 0.4]) {
        for (const h of [-0.3, 0, 0.9, 1.8]) assert.ok(distance(p, u, waterY + h, v) > 0);
      }
    }
    assert.ok(distance(p, 0, waterY - 1.1 * bedDepthM, 0) < 0);
    assert.ok(distance(p, 0, waterY + 0.84 * heightM, 0) < 0);
    assert.ok(distance(p, 0, waterY + 1.1 * heightM, 0) > 0);
    for (const side of [-1, 1]) {
      for (let h = -bedDepthM; h < 0.78 * heightM; h += 0.2) {
        assert.ok(distance(p, side * 0.6 * halfWidthM, waterY + h, 0) < 0);
      }
    }
  }
});

test('changing seed changes measured aperture, underwater attachment positions, sizes and aspect ratios', () => {
  const a = build('arch', 1), b = build('arch', 45678);
  function opening(p) {
    let u = 0;
    while (u < p.extent[0] && distance(p, u, 4.5, 0) > 0) u += 0.02;
    return u;
  }
  assert.notEqual(opening(a), opening(b));
  assert.notEqual(a.features.riseM / a.features.radiusM, b.features.riseM / b.features.radiusM);
  const [one] = a.features.coral, [two] = b.features.coral;
  assert.notDeepEqual(one.at, two.at);
  assert.notEqual(one.radii[0], two.radii[0]);
  assert.notEqual(one.radii[1] / one.radii[0], two.radii[1] / two.radii[0]);
  for (const p of [a, b, build('arch', 0, { downhillXZ: [4, -3], waterY: 0 })]) {
    const rock = clone(p);
    rock.features.coral = [];
    const sides = new Set();
    for (const { at: point, radii } of p.features.coral) {
      assert.ok(point[1] + radii[1] < p.features.waterY);
      const bare = sampleWonder(rock, point);
      near(bare.distanceM, 0, 1e-5);
      assert.equal(bare.material, 'tidal_limestone');
      const [dx, dz] = p.features.axisXZ;
      const side = Math.sign((point[0] - p.center[0]) * dz - (point[2] - p.center[2]) * dx);
      sides.add(side);
      const r = side * Math.min(...radii) * 0.5;
      const tip = [point[0] - r * dz, point[1], point[2] + r * dx];
      assert.ok(sampleWonder(rock, tip).distanceM > 0);
      const sample = sampleWonder(p, tip);
      assert.ok(sample.distanceM < 0 && sample.blend === 1);
      assert.equal(sample.material, 'coral');
    }
    assert.deepEqual(sides, new Set([-1, 1]));
  }
  assert.deepEqual(build('arch', 1, { waterY: null }).features.coral, []);
});

test('yardang has a recessed upwind neck, a long tapered lee and an independent parallel fin', () => {
  for (const seed of [1, 45678]) {
    const p = build('mesa', seed, { windXZ: [2, 0] });
    const reverse = build('mesa', seed, { windXZ: [-2, 0] });
    assert.deepEqual(p.channel, []);
    const { heightM, halfWidthM, halfDepthM, finSide } = p.features;
    const base = p.center[1];
    function reach(sign, t) {
      let v = 0;
      while (v < halfDepthM && distance(p, 0, base + heightM * t, sign * v) < 0) v += 0.05;
      return v;
    }
    assert.ok(reach(1, 0.3) > reach(-1, 0.3) * 1.4);
    assert.ok(reach(-1, 0.7) > reach(-1, 0.3));
    assert.ok(reach(1, 0.7) < reach(1, 0.3));
    const lee = at(p, 0, base + heightM * 0.2, halfDepthM * 0.55);
    assert.ok(sampleWonder(p, lee).distanceM < 0 && sampleWonder(reverse, lee).distanceM > 0);
    assert.ok(distance(p, halfWidthM * 0.65 * finSide, base + heightM * 0.15, 0) < 0);
    assert.ok(distance(p, halfWidthM * 0.52 * finSide, base + heightM * 0.3, 0) > 0);
    const beds = new Set();
    for (let h = 0.05; h < 0.92 * heightM; h += 0.05) {
      const s = sampleWonder(p, at(p, 0, base + h, 0));
      assert.ok(s.distanceM < 0);
      beds.add(s.material);
    }
    assert.deepEqual(beds, new Set(['ochre', 'sandstone', 'ironstone', 'caprock']));
  }
});

test('gorge connects the measured head to the outlet with downhill reaches and multiple deep plunge pools', () => {
  for (const downhillXZ of [[0, 1], [-3, -4], [1, 0]]) {
    const p = build('gorge', 1, { downhillXZ, waterY: 1.25, dropM: 7 });
    const { channel, features: { sections, axisXZ } } = p;
    assert.equal(channel.length, sections.length);
    assert.equal(channel[0][1], 8.25);
    assert.equal(channel.at(-1)[1], 1.25);
    let drops = 0;
    for (let i = 1; i < channel.length; i++) {
      const a = channel[i - 1], b = channel[i], prev = sections[i - 1], next = sections[i];
      const dx = b[0] - a[0], dz = b[2] - a[2];
      assert.ok(dx * axisXZ[0] + dz * axisXZ[1] > 0 && a[1] > b[1]);
      if ((a[1] - b[1]) / Math.hypot(dx, dz) > 0.22) {
        drops++;
        assert.ok(next.halfWidthM > prev.halfWidthM && next.depthM > prev.depthM);
      }
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const water = a.map((v, k) => v + t * (b[k] - v));
        const depth = prev.depthM + t * (next.depthM - prev.depthM);
        assert.ok(water.every((n, k) => Math.abs(n - p.center[k]) < p.extent[k]));
        const surface = sampleWonder(p, water);
        assert.ok(surface.distanceM > 0 && surface.blend === 1);
        const bed = [water[0], water[1] - depth, water[2]];
        near(sampleWonder(p, bed).distanceM, 0);
        bed[1] -= 0.1;
        assert.ok(sampleWonder(p, bed).distanceM < 0);
      }
      near(distance(p, next.acrossM + next.halfWidthM, next.y, next.alongM), 0);
    }
    assert.ok(drops >= 2);
  }
});

test('dry gorge keeps the eroded bed and continuous banks without emitting water', () => {
  const dry = build('gorge', 0, { waterY: null }), wet = build('gorge', 0);
  assert.deepEqual(dry.channel, []);
  assert.deepEqual(dry.features.sections, wet.features.sections);
  const { sections, halfWidthM } = dry.features;
  assert.ok(sections.at(-1).alongM - sections[0].alongM > 50);
  for (const side of [-1, 1]) {
    let previous;
    for (let i = 0; i + 1 < sections.length; i++) {
      const a = sections[i], b = sections[i + 1];
      for (let j = 0; j < 20; j++) {
        const t = j / 20;
        const u = a.acrossM + (b.acrossM - a.acrossM) * t, v = a.alongM + (b.alongM - a.alongM) * t;
        const y = a.y + (b.y - a.y) * t;
        const bank = u + side * halfWidthM * 0.45;
        const height = y - distance(dry, bank, y, v);
        assert.ok(height > y);
        near(distance(dry, bank, height, v), 0);
        if (previous) assert.ok(Math.abs(height - previous.height) <= (v - previous.v) * 0.35 + 1e-8);
        previous = { height, v };
        assert.equal(sampleWonder(dry, at(dry, u, y, v)).material, 'scree');
        assert.ok(distance(dry, u + side * halfWidthM * 0.75, height, v) < 0);
      }
    }
  }
});

test('a narrow tilted survey fits the reservation and changes the field in metres', () => {
  const large = build('arch', 7);
  const small = build('arch', 7, { widthM: 20, depthM: 40 });
  near(small.features.radiusM * 2, large.features.radiusM);
  near(small.features.thicknessM * 2, large.features.thicknessM);
  assert.equal(sampleWonder(small, at(small, 12, 5, 0)).blend, 0);
  assert.ok(distance(large, 12, 5, 0) < 0);
  for (const kind of kinds) {
    const p = build(kind, 0, { downhillXZ: [-4, 3], widthM: 35, depthM: 98 });
    const { halfWidthM, halfDepthM } = p.features;
    for (const u of [-halfWidthM, halfWidthM]) {
      for (const v of [-halfDepthM, halfDepthM]) {
        const corner = at(p, u, 3.5, v);
        assert.ok(corner.every((n, k) => Math.abs(n - p.center[k]) <= p.extent[k] + 1e-8));
        near(sampleWonder(p, corner).blend, 0);
      }
    }
    assert.deepEqual(p.features.axisXZ, [-0.8, 0.6]);
  }
});

test('field fades smoothly on all six faces and has no influence outside the site', () => {
  for (const kind of kinds) {
    const p = build(kind);
    for (const axis of [0, 1, 2]) {
      for (const sign of [-1, 1]) {
        const sample = t => {
          const point = [...p.center];
          point[axis] += sign * t * p.extent[axis];
          return sampleWonder(p, point);
        };
        near(sample(0.8).blend, 1);
        near(sample(0.9).blend, 0.5);
        assert.ok(sample(0.99).blend > 0 && sample(0.999).blend < sample(0.99).blend * 0.02);
        assert.equal(sample(1).blend, 0);
        assert.equal(sample(1.2).blend, 0);
        assert.ok(sample(1.2).distanceM > 0);
      }
    }
  }
});

test('fractional faces have zero influence and both ends of the gorge survive a JSON round trip exactly', () => {
  const input = { ...site('gorge', 0), center: [-210.08, 33.5, -43.1], extent: [18.42, 6.3, 38.1] };
  const profile = { ...survey('gorge'), widthM: 36.84, depthM: 76.2, waterY: 32.1 };
  const p = planWonder(input, { rng: terrain(), profile });
  assert.deepEqual(clone(p), p);
  assert.equal(p.features.sections[0].acrossM, 0);
  assert.equal(p.features.sections.at(-1).acrossM, 0);
  for (const i of [0, 1, 2]) {
    for (const sign of [-1, 1]) {
      const face = [...p.center];
      face[i] += sign * p.extent[i];
      assert.equal(sampleWonder(p, face).blend, 0);
    }
  }
});

test('independent chunk probes agree at shared world points after reverse traversal, restore and resampling', () => {
  for (const kind of kinds) {
    const p = build(kind, 0, { downhillXZ: [3, -4] });
    const restored = clone(p);
    const points = [];
    for (let y = -6; y <= 12; y += 0.5) {
      for (const x of [-112, -104, -96]) {
        for (const z of [-36, -32, -28]) points.push([x, y, z]);
      }
    }
    const fine = points.map(point => sampleWonder(p, point));
    const coarse = points.filter((_, i) => i % 2 === 0).reverse();
    const reversed = coarse.map(point => sampleWonder(restored, point)).reverse();
    assert.deepEqual(reversed, fine.filter((_, i) => i % 2 === 0));
    assert.deepEqual(restored, p);
    assert.ok(fine.every(s => Number.isFinite(s.distanceM) && s.blend >= 0 && s.blend <= 1));
    assert.ok(fine.some(s => s.distanceM < 0) && fine.some(s => s.distanceM > 0));
  }
});

test('minimum arch envelope preserves shoulder and head clearance across 100 placements', () => {
  const rng = terrain();
  const profile = { ...survey('arch'), widthM: 7, depthM: 8, waterY: 4.5 };
  for (let seed = 0; seed < 100; seed++) {
    const input = { ...site('arch', seed), center: [-87.5, 4.5, 0], extent: [3.5, 5, 4] };
    const p = planWonder(input, { rng, profile });
    for (let i = -19; i <= 19; i++) {
      for (const u of [-0.4, 0.4]) assert.ok(distance(p, u, 6.3, i / 5) > 0, 'blocked seed ' + seed);
    }
  }
});

test('malformed placements, survey data and embedded callbacks fail before any random draw', () => {
  const rng = { fork() { assert.fail('unexpected random draw'); } };
  const input = site('arch'), profile = survey('arch');
  for (const patch of [{ id: ' ' }, { kind: 'volcano' }, { seed: 1.5 }, { seed: NaN }, { seed: '' },
    { center: [1, 2] }, { center: [1, , 3] }, { center: [0, Infinity, 1] }, { extent: [10, 0, 3] },
    { extent: [4, -1, 8] }, { extent: [4, 8, 2e20] }, { sample: () => 0 }]) {
    assert.throws(() => planWonder({ ...input, ...patch }, { rng, profile }), /Wonder plan/);
  }
  for (const patch of [{ downhillXZ: [0, 0] }, { downhillXZ: [1, NaN] }, { windXZ: [0] },
    { waterY: undefined }, { waterY: '0' }, { widthM: 0 }, { depthM: Infinity }, { dropM: -1 },
    { rule: () => true }]) {
    assert.throws(() => planWonder(input, { rng, profile: { ...profile, ...patch } }), /Wonder plan/);
  }
  const accessor = { ...profile, get waterY() { assert.fail('getter executed'); } };
  assert.throws(() => planWonder(input, { rng, profile: accessor }), /profile/);
  assert.throws(() => planWonder(input, { rng, profile: null }), /profile/);
});

test('broken RNG providers fail without returning a partial plan or changing the parent stream', () => {
  const input = site('arch'), profile = survey('arch');
  const plan = rng => planWonder(input, { rng, profile });
  for (const rng of [null, {}, { fork: () => null }, { fork: () => ({}) }]) {
    assert.throws(() => plan(rng), /rng/);
  }
  for (const draw of [NaN, Infinity, -0.1, 1, '0.5']) {
    assert.throws(() => plan({ fork: () => ({ nextFloat: () => draw }) }), /rng draw/);
  }
  const rng = terrain(), before = rng.getState();
  const broken = { fork(label) {
    if (JSON.parse(label).at(-1) === 'coral') throw new Error('fork unavailable');
    return rng.fork(label);
  } };
  assert.throws(() => plan(broken), /fork unavailable/);
  assert.deepEqual(rng.getState(), before);
  assert.deepEqual(plan(rng), build('arch'));
});

test('unsuitable space, out-of-bounds water and unrepresentable falls refuse the whole placement', () => {
  for (const [kind, patch, reason] of [
    ['arch', { widthM: 6, depthM: 6 }, 'insufficient_space'],
    ['gorge', { depthM: 6 }, 'insufficient_space'],
    ['arch', { waterY: 100 }, 'water_level'],
    ['arch', { waterY: 12 }, 'arch_clearance'],
    ['gorge', { waterY: -7.6 }, 'gorge_clearance'],
    ['gorge', { dropM: 30 }, 'gorge_clearance'],
    ['gorge', { dropM: Number.MIN_VALUE }, 'unresolved_drop'],
  ]) assert.deepEqual(build(kind, 1, patch), { ok: false, reason });
});

test('invalid query points or corrupt field parameters never produce a partial density sample', () => {
  const p = build('arch');
  for (const point of [null, {}, [1, 2], [0, NaN, 1], [0, 1, ,], [Infinity, 0, 1], [1, '2', 3]]) {
    assert.deepEqual(sampleWonder(p, point), { ok: false, reason: 'invalid_point' });
  }
  for (const plan of [null, {}, { ...p, kind: 'invalid' }, { ...p, extent: [0, 1, 2] },
    { ...p, features: { ...p.features, axisXZ: [0, 0] } },
    { ...p, features: { ...p.features, radiusM: NaN } },
    { ...p, features: { ...p.features, layerM: Infinity } },
    { ...p, features: { ...p.features, coral: null } },
    { ...p, kind: 'gorge' }, { ...p, kind: 'mesa' }]) {
    assert.deepEqual(sampleWonder(plan, p.center), { ok: false, reason: 'invalid_plan' });
  }
});
