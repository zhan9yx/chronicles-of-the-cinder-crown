import test from 'node:test';
import assert from 'node:assert/strict';
import { Euler, Group, Quaternion, Vector3 } from 'three';
import { featureSpec, KineticAndWaterDriver } from '../src/core/asset_runtime/KineticAndWaterDriver.js';
import { MaterialChannels } from '../src/core/asset_runtime/MaterialChannels.js';
import { inspectSurfaceSpec } from '../src/core/asset_runtime/SurfaceSpec.js';
import { sampleDrive } from '../src/domain/world/ContactRules.js';
import { checkActuatorSweep } from '../src/world/machinery/ActuatorSweep.js';
import { createActuatorProjection } from '../src/world/machinery/ActuatorProjection.js';

const TAU = Math.PI * 2;
const ORIGIN = Object.freeze({ x: 0, y: 0, z: 0 });
const close = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} differs from ${b}`);

function makeDriver(t) {
  const materials = {
    updates: [],
    update(seconds, hour, focus) {
      this.updates.push({ seconds, hour, focus });
    },
  };
  const driver = new KineticAndWaterDriver(materials);
  t.after(() => driver.dispose());
  return { driver, materials };
}

function makeRig(names) {
  const root = new Group();
  const children = {};
  for (const name of names) {
    const child = new Group();
    child.name = name;
    root.add(child);
    children[name] = child;
  }
  return { root, children };
}

test('reference exemplar: bounded sign, multi-turn wheel, counter-rotating gear and authorized gate', (t) => {
  const { driver } = makeDriver(t);
  const { root, children } = makeRig(['sign', 'wheel', 'follower', 'gate']);
  const spec = {
    kineticParts: [
      Object.freeze({ node: 'sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.25, speed: 1.2, phase: 0.1 }),
      Object.freeze({ node: 'wheel', mode: 'rotate', axis: [0, 0, 1], speed: 2.0 }),
      Object.freeze({ node: 'follower', mode: 'gear', axis: [0, 0, 1], source: 'wheel', ratio: -0.5 }),
      Object.freeze({ node: 'gate', mode: 'actuator', travel: 'slide', axis: [0, 1, 0], amplitude: 2.5, speed: 18 }),
    ],
  };
  const binding = driver.bind(root, spec);
  assert.deepEqual(
    binding.surfaceFindings.map((f) => [f.channel, f.index, f.field, f.severity, f.code]),
    [['kineticParts', 0, 'amplitude', 'compat', 'legacy_bounded_rotate']]
  );

  const gateMotion = binding.nodes.get('gate').motion;
  const gateBounds = { min: [-0.5, 0, -0.1], max: [0.5, 0.2, 0.1] };
  assert.equal(checkActuatorSweep(gateMotion, { bounds: gateBounds, from: false, to: true, blocked: () => true }).reason, 'blocked');
  assert.equal(checkActuatorSweep(gateMotion, { bounds: gateBounds, from: false, to: true, blocked: () => false }).ok, true);

  const projection = createActuatorProjection({
    bindings: [{ hostId: 'harbour/gate-1', portId: 'lever', node: 'gate', binding }],
    canSee: () => true,
  });

  // Unauthorized: gate stays closed while sign oscillates and wheel completes > 3 full turns.
  for (let i = 0; i <= 40; i += 1) {
    const s = i * 0.25;
    driver.update(s, 12, ORIGIN);
    const signAngle = binding.nodes.get('sign').angle;
    assert.ok(Math.abs(signAngle) <= 0.25 + 1e-12);
    close(signAngle, 0.25 * Math.sin(0.1 + 1.2 * s), 1e-12);
    close(binding.nodes.get('wheel').angle, 2.0 * s, 1e-12);
    close(binding.nodes.get('follower').angle, -1.0 * s, 1e-12);
    assert.equal(children.gate.position.y, 0);
  }
  assert.ok(binding.nodes.get('wheel').angle > TAU * 3);
  assert.ok(binding.nodes.get('follower').angle < -TAU);

  // Authorized activation opens the gate; reset closes it.
  assert.equal(projection.apply({ hostId: 'harbour/gate-1', portId: 'lever', revision: 1, active: true }).ok, true);
  driver.update(10.25, 12, ORIGIN);
  assert.ok(children.gate.position.y > 2.45);
  assert.equal(projection.apply({ hostId: 'harbour/gate-1', portId: 'lever', revision: 2, active: false }).ok, true);
  driver.update(10.5, 12, ORIGIN);
  assert.ok(children.gate.position.y < 0.05);
});

test('non-wind rotate distinguishes omitted amplitude, explicit zero, pi boundary, wind:false and never infers by name', (t) => {
  const { driver } = makeDriver(t);
  const names = [
    'omitted',
    'undef_amp',
    'zero',
    'neg_zero',
    'tiny',
    'below_pi_5dec',
    'just_below_pi',
    'exact_pi',
    'above_pi_4dec',
    'full_turn_4dec',
    'max_finite',
    'wind_false_bounded',
    'wind_false_cont',
    'windmill_rotor',
    'tavern_sign',
  ];
  const { root } = makeRig(names);
  const spec = {
    kineticParts: [
      { node: 'omitted', mode: 'rotate', axis: [0, 0, 1], speed: 1.5, phase: 0.2 },
      { node: 'undef_amp', mode: 'rotate', axis: [0, 0, 1], amplitude: undefined, speed: 1.5, phase: 0.2 },
      { node: 'zero', mode: 'rotate', axis: [0, 0, 1], amplitude: 0, speed: 3, phase: 1.2 },
      { node: 'neg_zero', mode: 'rotate', axis: [0, 0, 1], amplitude: -0, speed: -3, phase: -0.7 },
      { node: 'tiny', mode: 'rotate', axis: [0, 0, 1], amplitude: 1e-6, speed: 2 },
      { node: 'below_pi_5dec', mode: 'rotate', axis: [0, 0, 1], amplitude: 3.14159, speed: 1 },
      { node: 'just_below_pi', mode: 'rotate', axis: [0, 0, 1], amplitude: Math.PI - 1e-12, speed: 1 },
      { node: 'exact_pi', mode: 'rotate', axis: [0, 0, 1], amplitude: Math.PI, speed: 1, phase: 0.3 },
      { node: 'above_pi_4dec', mode: 'rotate', axis: [0, 1, 0], amplitude: 3.1416, speed: 0.45 },
      { node: 'full_turn_4dec', mode: 'rotate', axis: [0, 0, 1], amplitude: 6.2832, speed: 0.42 },
      { node: 'max_finite', mode: 'rotate', axis: [0, 0, 1], amplitude: Number.MAX_VALUE, speed: 0.5 },
      { node: 'wind_false_bounded', mode: 'rotate', wind: false, axis: [0, 0, 1], amplitude: 0.3, speed: 2 },
      { node: 'wind_false_cont', mode: 'rotate', wind: false, axis: [0, 0, 1], speed: 2 },
      { node: 'windmill_rotor', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.2, speed: 1 },
      { node: 'tavern_sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 6.2832, speed: 2 },
    ],
  };

  const binding = driver.bind(root, spec);
  const s = 9.0;
  driver.update(s, 12, ORIGIN);

  close(binding.nodes.get('omitted').angle, 0.2 + 1.5 * s, 1e-12);
  close(binding.nodes.get('undef_amp').angle, 0.2 + 1.5 * s, 1e-12);
  assert.equal(binding.nodes.get('omitted').amplitude, undefined);

  assert.ok(Object.is(binding.nodes.get('zero').angle, 0));
  assert.ok(Object.is(binding.nodes.get('neg_zero').angle, 0));

  close(binding.nodes.get('tiny').angle, 1e-6 * Math.sin(2 * s), 1e-15);
  close(binding.nodes.get('below_pi_5dec').angle, 3.14159 * Math.sin(s), 1e-12);
  close(binding.nodes.get('just_below_pi').angle, (Math.PI - 1e-12) * Math.sin(s), 1e-12);

  close(binding.nodes.get('exact_pi').angle, 0.3 + s, 1e-12);
  close(binding.nodes.get('above_pi_4dec').angle, 0.45 * s, 1e-12);
  close(binding.nodes.get('full_turn_4dec').angle, 0.42 * s, 1e-12);
  close(binding.nodes.get('max_finite').angle, 0.5 * s, 1e-12);

  close(binding.nodes.get('wind_false_bounded').angle, 0.3 * Math.sin(2 * s), 1e-12);
  close(binding.nodes.get('wind_false_cont').angle, 2 * s, 1e-12);

  // Names never override explicit amplitude rules.
  close(binding.nodes.get('windmill_rotor').angle, 0.2 * Math.sin(s), 1e-12);
  close(binding.nodes.get('tavern_sign').angle, 2 * s, 1e-12);
  assert.ok(binding.nodes.get('tavern_sign').angle > TAU * 2);

  // Diagnostics strictly separate omitted (none), bounded (compat), and >= pi (warning).
  const byIndex = new Map(binding.surfaceFindings.map((f) => [f.index, [f.severity, f.code]]));
  assert.equal(byIndex.has(0), false);
  assert.equal(byIndex.has(1), false);
  assert.equal(byIndex.has(12), false);
  for (const idx of [2, 3, 4, 5, 6, 11, 13]) {
    assert.deepEqual(byIndex.get(idx), ['compat', 'legacy_bounded_rotate']);
  }
  for (const idx of [7, 8, 9, 10, 14]) {
    assert.deepEqual(byIndex.get(idx), ['warning', 'legacy_full_turn_amplitude']);
  }
});

test('periodSec converts only when speed is absent, reports speed/periodSec conflict, and preserves negative speed', (t) => {
  const { driver } = makeDriver(t);
  const { root } = makeRig([
    'bounded_period',
    'undef_speed_period',
    'cont_period',
    'full_turn_period',
    'conflict_pos',
    'conflict_zero',
    'conflict_neg',
    'conflict_equal',
    'default_speed',
    'neg_cont',
    'neg_bounded',
    'osc_period',
    'wind_period',
  ]);
  const binding = driver.bind(root, {
    kineticParts: [
      { node: 'bounded_period', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.3, periodSec: 4 },
      { node: 'undef_speed_period', mode: 'rotate', axis: [0, 0, 1], speed: undefined, amplitude: 0.16, periodSec: 4.4, phase: 0.2 },
      { node: 'cont_period', mode: 'rotate', axis: [0, 0, 1], periodSec: 5 },
      { node: 'full_turn_period', mode: 'rotate', axis: [0, 0, 1], amplitude: 3.1416, periodSec: 4 },
      { node: 'conflict_pos', mode: 'rotate', axis: [0, 0, 1], speed: 3, periodSec: 4 },
      { node: 'conflict_zero', mode: 'rotate', axis: [0, 0, 1], speed: 0, periodSec: 4 },
      { node: 'conflict_neg', mode: 'rotate', axis: [0, 0, 1], speed: -1.5, periodSec: 4 },
      { node: 'conflict_equal', mode: 'rotate', axis: [0, 0, 1], speed: TAU / 4, periodSec: 4 },
      { node: 'default_speed', mode: 'rotate', axis: [0, 0, 1] },
      { node: 'neg_cont', mode: 'rotate', axis: [0, 0, 1], speed: -0.95, phase: 0.4 },
      { node: 'neg_bounded', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.4, speed: -2, phase: 0.3 },
      { node: 'osc_period', mode: 'oscillate', axis: [0, 0, 1], amplitude: 0.2, speed: 1, periodSec: 8 },
      { node: 'wind_period', mode: 'rotate', wind: true, axis: [0, 0, 1], speed: 2, periodSec: 8 },
    ],
  });

  // Full 4-second cycle check for bounded_period.
  const cycle = [0, 1, 2, 3, 4].map((s) => {
    driver.update(s, 12, ORIGIN, 12, { x: 0, z: 0 });
    return binding.nodes.get('bounded_period').angle;
  });
  close(cycle[0], 0, 1e-12);
  close(cycle[1], 0.3, 1e-12);
  close(cycle[2], 0, 1e-12);
  close(cycle[3], -0.3, 1e-12);
  close(cycle[4], 0, 1e-12);

  // At t = 10:
  driver.update(10, 12, ORIGIN, 12, { x: 0, z: 0 });
  close(binding.nodes.get('undef_speed_period').angle, 0.16 * Math.sin(0.2 + (TAU / 4.4) * 10), 1e-12);
  close(binding.nodes.get('cont_period').angle, TAU * 2, 1e-12);
  close(binding.nodes.get('full_turn_period').angle, TAU * 2.5, 1e-12);
  close(binding.nodes.get('conflict_pos').angle, 30, 1e-12);
  close(binding.nodes.get('conflict_zero').angle, 0, 1e-12);
  close(binding.nodes.get('conflict_neg').angle, -15, 1e-12);
  close(binding.nodes.get('conflict_equal').angle, TAU * 2.5, 1e-12);
  close(binding.nodes.get('default_speed').angle, 10, 1e-12);
  close(binding.nodes.get('neg_cont').angle, 0.4 - 0.95 * 10, 1e-12);
  close(binding.nodes.get('neg_bounded').angle, 0.4 * Math.sin(0.3 - 20), 1e-12);
  // Canonical oscillate keeps its speed (1), ignoring periodSec with a warning.
  close(binding.nodes.get('osc_period').angle, 0.2 * Math.sin(10), 1e-12);
  assert.equal(binding.nodes.get('wind_period').angle, 0);

  const codesFor = (index) =>
    binding.surfaceFindings.filter((f) => f.index === index).map((f) => [f.severity, f.code]);
  assert.deepEqual(codesFor(0), [['compat', 'legacy_period_sec'], ['compat', 'legacy_bounded_rotate']]);
  assert.deepEqual(codesFor(1), [['compat', 'legacy_period_sec'], ['compat', 'legacy_bounded_rotate']]);
  assert.deepEqual(codesFor(2), [['compat', 'legacy_period_sec']]);
  assert.deepEqual(codesFor(3), [['compat', 'legacy_period_sec'], ['warning', 'legacy_full_turn_amplitude']]);
  for (const idx of [4, 5, 6, 7]) {
    assert.deepEqual(codesFor(idx), [['warning', 'conflicting_rotation_period']]);
  }
  assert.deepEqual(codesFor(8), []);
  assert.deepEqual(codesFor(11), [['warning', 'unsupported_kinetic_field']]);
  assert.deepEqual(codesFor(12), [['warning', 'unsupported_kinetic_field']]);
});

test('rejects negative amplitude, invalid periodSec, non-finite values and bad shapes without partial mount or mutation', (t) => {
  const materials = new MaterialChannels();
  const driver = new KineticAndWaterDriver(materials);
  t.after(() => {
    driver.dispose();
    materials.dispose();
  });

  const invalidRotateParts = [
    { amplitude: -1e-12, err: RangeError, field: 'amplitude' },
    { amplitude: -0.5, err: RangeError, field: 'amplitude' },
    { amplitude: -Math.PI, err: RangeError, field: 'amplitude' },
    { amplitude: NaN, err: RangeError, field: 'amplitude' },
    { amplitude: Infinity, err: RangeError, field: 'amplitude' },
    { amplitude: -Infinity, err: RangeError, field: 'amplitude' },
    { amplitude: null, err: RangeError, field: 'amplitude' },
    { amplitude: '0.5', err: RangeError, field: 'amplitude' },
    { amplitude: true, err: RangeError, field: 'amplitude' },
    { periodSec: 0, err: RangeError, field: 'periodSec' },
    { periodSec: -0, err: RangeError, field: 'periodSec' },
    { periodSec: -4, err: RangeError, field: 'periodSec' },
    { periodSec: NaN, err: RangeError, field: 'periodSec' },
    { periodSec: Infinity, err: RangeError, field: 'periodSec' },
    { periodSec: -Infinity, err: RangeError, field: 'periodSec' },
    { periodSec: null, err: RangeError, field: 'periodSec' },
    { periodSec: '4', err: RangeError, field: 'periodSec' },
    { periodSec: 1e-320, err: RangeError, field: 'periodSec' },
    { speed: 1, periodSec: 0, err: RangeError, field: 'periodSec' },
    { speed: 1, periodSec: -2, err: RangeError, field: 'periodSec' },
    { speed: NaN, periodSec: 4, err: RangeError, field: 'speed' },
    { speed: NaN, err: RangeError, field: 'speed' },
    { speed: Infinity, err: RangeError, field: 'speed' },
    { speed: -Infinity, err: RangeError, field: 'speed' },
    { speed: null, err: RangeError, field: 'speed' },
    { speed: '1', err: RangeError, field: 'speed' },
    { phase: NaN, err: RangeError, field: 'phase' },
    { phase: Infinity, err: RangeError, field: 'phase' },
    { phase: null, err: RangeError, field: 'phase' },
    { phase: '0', err: RangeError, field: 'phase' },
  ];

  const pane = Object.freeze({ position: Object.freeze([0, 1, 0]), size: Object.freeze([1, 1]) });
  const good = Object.freeze({ node: 'ok', mode: 'rotate', axis: Object.freeze([0, 0, 1]), speed: 1 });

  for (const { err, field, ...badFields } of invalidRotateParts) {
    const { root } = makeRig(['ok', 'bad']);
    const bad = Object.freeze({ node: 'bad', mode: 'rotate', axis: Object.freeze([0, 0, 1]), ...badFields });
    const spec = Object.freeze({ glassPanes: Object.freeze([pane]), kineticParts: Object.freeze([good, bad]) });

    const inspected = inspectSurfaceSpec(spec);
    assert.equal(inspected.normalized.kineticParts[0].node, 'ok');
    assert.equal(inspected.normalized.kineticParts[1], null);
    assert.ok(
      inspected.findings.some((f) => f.channel === 'kineticParts' && f.index === 1 && f.field === field && f.severity === 'error'),
      `expected error on ${field} for ${JSON.stringify(badFields)}`
    );

    assert.throws(() => driver.bind(root, spec), err);
    assert.equal(root.children.length, 2);
    assert.equal(root.getObjectByName('glass_window'), undefined);
    assert.equal(driver.bindings.size, 0);
  }

  // Structural invalid shapes and wind binding rejections.
  const { root } = makeRig(['a', 'b']);
  const sparse = [];
  sparse[1] = { node: 'b', mode: 'rotate', axis: [0, 0, 1] };
  assert.throws(() => driver.bind(root, { kineticParts: 'bad' }), TypeError);
  assert.equal(inspectSurfaceSpec({ kineticParts: 'bad' }).findings[0].code, 'invalid_channel');
  for (const item of [null, undefined, 42, []]) {
    assert.throws(() => driver.bind(root, { kineticParts: [item] }), TypeError);
  }
  assert.throws(() => driver.bind(root, { kineticParts: sparse }), TypeError);
  assert.equal(inspectSurfaceSpec({ kineticParts: sparse }).normalized.kineticParts[0], null);
  assert.throws(() => driver.bind(root, { kineticParts: [{ node: 'a', mode: 'rotate', axis: [0, 0, 1], wind: 'yes', amplitude: -1 }] }), TypeError);
  assert.throws(() => driver.bind(root, { kineticParts: [{ node: 'a', mode: 'oscillate', axis: [0, 0, 1], wind: false }] }), TypeError);
  assert.throws(() => driver.bind(root, { kineticParts: [{ node: 'a', mode: 'oscillate', axis: [0, 0, 1], amplitude: null }] }), RangeError);
  assert.equal(driver.bindings.size, 0);
});

test('inspectSurfaceSpec stays idempotent, preserves legacy surface keys, and leaves omitted kineticParts absent', (t) => {
  const surfaceOnly = inspectSurfaceSpec({
    glassPanes: [{ position: [0, 1, 0], size: [1, 1], rotationY: Math.PI / 2, color: '#ffffff' }],
    clothParts: [{ position: [0, 2, 0], size: [1, 1], pinnedEdge: 'left' }],
    waterFeatures: [{ kind: 'surface', position: [0, 0.5, 0], size: [1, 1], rotation: [-1.5708, 0, 0] }],
  });
  assert.deepEqual(Object.keys(surfaceOnly.normalized).sort(), ['clothParts', 'glassPanes', 'waterFeatures']);
  assert.deepEqual(
    surfaceOnly.findings.map((f) => f.code).sort(),
    ['legacy_color', 'legacy_pinned_edge', 'legacy_rotation_y', 'rounded_water_rotation']
  );

  const frozenInput = Object.freeze({
    kineticParts: Object.freeze([
      Object.freeze({ node: 'sign', mode: 'rotate', wind: false, axis: [0, 0, 1], amplitude: 0.2, periodSec: 4, phase: -0 }),
      Object.freeze({ node: 'wheel', mode: 'rotate', axis: [0, 0, 1], amplitude: 6.2832, speed: -0.5, periodSec: 4 }),
      Object.freeze({ node: 'locked', mode: 'rotate', axis: [0, 0, 1], amplitude: 0 }),
    ]),
  });
  const first = inspectSurfaceSpec(frozenInput);
  assert.equal(frozenInput.kineticParts[0].mode, 'rotate');
  assert.equal(frozenInput.kineticParts[0].periodSec, 4);
  assert.equal(frozenInput.kineticParts[1].amplitude, 6.2832);
  assert.deepEqual(first.normalized.kineticParts, [
    { node: 'sign', mode: 'oscillate', axis: [0, 0, 1], phase: 0, speed: TAU / 4, amplitude: 0.2 },
    { node: 'wheel', mode: 'rotate', axis: [0, 0, 1], speed: -0.5 },
    { node: 'locked', mode: 'oscillate', axis: [0, 0, 1], amplitude: 0 },
  ]);
  const second = inspectSurfaceSpec(first.normalized);
  assert.deepEqual(second.findings, []);
  assert.deepEqual(second.normalized, first.normalized);

  // Explicit empty kineticParts suppresses entry declarations cleanly.
  const suppressed = featureSpec({ kineticParts: [] }, frozenInput);
  assert.deepEqual(suppressed, {});
  assert.deepEqual(inspectSurfaceSpec({ kineticParts: [] }).findings, []);

  // Water, cloth and glass still share materials and mount cleanly alongside normalized kineticParts.
  const materials = new MaterialChannels();
  const driver = new KineticAndWaterDriver(materials);
  t.after(() => {
    driver.dispose();
    materials.dispose();
  });
  const { root } = makeRig(['sign']);
  const binding = driver.bind(root, {
    kineticParts: [{ node: 'sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.2, periodSec: 4 }],
    glassPanes: [{ position: [0, 1, 0], size: [1, 1] }],
    clothParts: [{ position: [0, 2, 0], size: [1, 1], tint: 0x802020 }],
  });
  assert.equal(root.getObjectByName('glass_window').material, materials.get('glass_window'));
  assert.equal(root.getObjectByName('cloth_wind').material, materials.get('cloth_wind'));
  assert.equal(binding.surfaceFindings.every((f) => f.channel === 'kineticParts'), true);
});

test('wind-driven rotate (with or without amplitude), wind stop, clock and negative-amplitude actuator keep original semantics', (t) => {
  const { driver } = makeDriver(t);
  const { root } = makeRig(['wind_rotor', 'nonwind_rotor', 'hour', 'bridge']);
  const binding = driver.bind(root, {
    kineticParts: [
      { node: 'wind_rotor', mode: 'rotate', wind: true, axis: [0, 0, 1], amplitude: 0.1, speed: 2, phase: 0.25 },
      { node: 'nonwind_rotor', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.2, speed: 1 },
      { node: 'hour', mode: 'clock', axis: [0, 0, 1], periodHours: 12 },
      { node: 'bridge', mode: 'actuator', axis: [1, 0, 0], amplitude: -1.1, speed: 12 },
    ],
  });

  // Wind-driven rotate is not clamped by amplitude and ignores non-wind rotate findings.
  assert.deepEqual(
    binding.surfaceFindings.map((f) => [f.index, f.code]),
    [[1, 'legacy_bounded_rotate']]
  );

  let windCalls = 0;
  let currentWind = { x: 0, z: 8 };
  const sampleWind = () => {
    windCalls += 1;
    return currentWind;
  };
  const expectedOmega = sampleDrive({ wind: { x: 0, z: 8 }, axis: [0, 0, 1] });
  driver.update(0, 6, ORIGIN, 3, sampleWind);
  assert.equal(windCalls, 1);
  close(binding.nodes.get('wind_rotor').angle, 0.25);

  driver.update(0.2, 6, ORIGIN, 3, sampleWind);
  assert.equal(windCalls, 2);
  close(binding.nodes.get('wind_rotor').angle, 0.25 + expectedOmega * 2 * 0.2);
  assert.ok(binding.nodes.get('wind_rotor').angle > 1.0);

  // Wind stops -> angularVelocity drops to 0 and angle holds.
  const stoppedAngle = binding.nodes.get('wind_rotor').angle;
  currentWind = { x: 0, z: 0 };
  driver.update(0.4, 6, ORIGIN, 3, sampleWind);
  assert.equal(binding.nodes.get('wind_rotor').angularVelocity, 0);
  close(binding.nodes.get('wind_rotor').angle, stoppedAngle);

  // Crosswind -> still stopped.
  currentWind = { x: 10, z: 0 };
  driver.update(0.6, 6, ORIGIN, 3, sampleWind);
  assert.equal(binding.nodes.get('wind_rotor').angularVelocity, 0);
  close(binding.nodes.get('wind_rotor').angle, stoppedAngle);

  // Clock follows clockHour; negative-amplitude actuator opens to negative angle.
  close(binding.nodes.get('hour').angle, -TAU * (3 / 12));
  binding.setOpen('bridge', true);
  driver.update(0.85, 6, ORIGIN, 6, sampleWind);
  assert.ok(binding.nodes.get('bridge').angle < -0.9);
  close(binding.nodes.get('hour').angle, -TAU * (6 / 12));

  // Non-wind-only binding never invokes wind callback.
  const { root: nwRoot } = makeRig(['sign']);
  driver.bind(nwRoot, {
    kineticParts: [{ node: 'sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.2, periodSec: 4 }],
  });
  let nwCalls = 0;
  binding.dispose();
  driver.update(1.5, 6, ORIGIN, 6, () => {
    nwCalls += 1;
    return { x: 5, z: 5 };
  });
  assert.equal(nwCalls, 0);
});

test('dt splitting, mid/far distance throttling, pivot, rotated parent transform and idempotent disposal', (t) => {
  // dt splitting invariance for continuous, bounded, periodSec and wind-driven rotate.
  const { driver: d1 } = makeDriver(t);
  const { driver: d2 } = makeDriver(t);
  const spec = {
    kineticParts: [
      { node: 'cont', mode: 'rotate', axis: [0, 0, 1], speed: 1.3, phase: 0.5 },
      { node: 'bounded', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.7, speed: 2.1, phase: 0.2 },
      { node: 'periodic', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.4, periodSec: 3.6, phase: 1.1 },
      { node: 'wind', mode: 'rotate', wind: true, axis: [0, 0, 1], speed: 1.5, phase: 0.1 },
    ],
  };
  const b1 = d1.bind(makeRig(['cont', 'bounded', 'periodic', 'wind']).root, spec);
  const b2 = d2.bind(makeRig(['cont', 'bounded', 'periodic', 'wind']).root, spec);
  const wind = { x: 0, z: 6 };

  d1.update(0, 12, ORIGIN, 12, wind);
  for (let i = 1; i <= 20; i += 1) d1.update(i * 0.2, 12, ORIGIN, 12, wind);
  d2.update(0, 12, ORIGIN, 12, wind);
  for (let i = 1; i <= 200; i += 1) d2.update(i * 0.02, 12, ORIGIN, 12, wind);

  for (const name of ['cont', 'bounded', 'periodic', 'wind']) {
    close(b1.nodes.get(name).angle, b2.nodes.get(name).angle, 1e-10);
  }

  // Distance throttling (12 Hz at 35..95 m, paused at >= 95 m) uses absolute clock without drift.
  const { driver: dt } = makeDriver(t);
  const { root: tRoot } = makeRig(['sign', 'wheel']);
  const tb = dt.bind(tRoot, {
    kineticParts: [
      { node: 'sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.5, periodSec: 4 },
      { node: 'wheel', mode: 'rotate', axis: [0, 0, 1], amplitude: 6.2832, speed: 0.8 },
    ],
  });
  dt.update(2.0, 12, { x: 45, y: 0, z: 0 });
  const signAt2 = tb.nodes.get('sign').angle;
  const wheelAt2 = tb.nodes.get('wheel').angle;
  dt.update(2.01, 12, { x: 45, y: 0, z: 0 });
  assert.equal(tb.nodes.get('sign').angle, signAt2);
  assert.equal(tb.nodes.get('wheel').angle, wheelAt2);
  dt.update(2.1, 12, { x: 45, y: 0, z: 0 });
  close(tb.nodes.get('sign').angle, 0.5 * Math.sin((TAU / 4) * 2.1), 1e-12);
  close(tb.nodes.get('wheel').angle, 0.8 * 2.1, 1e-12);
  dt.update(5.0, 12, { x: 95, y: 0, z: 0 });
  close(tb.nodes.get('wheel').angle, 0.8 * 2.1, 1e-12);
  dt.update(5.0, 12, ORIGIN);
  close(tb.nodes.get('wheel').angle, 0.8 * 5.0, 1e-12);

  // Off-centre pivot, non-identity initial bind pose, rotated/translated parent, and clean disposal.
  const materials = new MaterialChannels();
  const dp = new KineticAndWaterDriver(materials);
  t.after(() => {
    dp.dispose();
    materials.dispose();
  });
  const { root: pRoot, children } = makeRig(['arm']);
  pRoot.position.set(10, 2, -4);
  pRoot.quaternion.setFromEuler(new Euler(0, Math.PI / 2, 0));
  const initialPos = new Vector3(1, 0, 0);
  const initialQuat = new Quaternion().setFromEuler(new Euler(0.2, -0.3, 0.4));
  children.arm.position.copy(initialPos);
  children.arm.quaternion.copy(initialQuat);

  const pb = dp.bind(pRoot, {
    kineticParts: [{ node: 'arm', mode: 'rotate', axis: [0, 0, 1], pivot: [0, 0, 0], amplitude: Math.PI / 2, periodSec: 4 }],
  });
  // Focus near pRoot so it is not distance-culled.
  dp.update(1, 12, { x: 10, y: 2, z: -4 });
  pRoot.updateMatrixWorld(true);
  close(children.arm.position.x, 0, 1e-6);
  close(children.arm.position.y, 1, 1e-6);
  const worldPos = children.arm.getWorldPosition(new Vector3());
  close(worldPos.x, 10, 1e-6);
  close(worldPos.y, 3, 1e-6);
  close(worldPos.z, -4, 1e-6);

  pb.dispose();
  pb.dispose();
  assert.equal(dp.bindings.size, 0);
  assert.equal(pb.nodes.size, 0);
  close(children.arm.position.distanceTo(initialPos), 0, 1e-6);
  close(children.arm.quaternion.angleTo(initialQuat), 0, 1e-6);

  // Subsequent updates do not move disposed arm.
  dp.update(3, 12, { x: 10, y: 2, z: -4 });
  close(children.arm.position.distanceTo(initialPos), 0, 1e-6);
  assert.equal(materials.disposed, false);
});

test('multiple KineticAndWaterDriver instances keep independent clocks, winds, bindings and disposal', (t) => {
  const matA = new MaterialChannels();
  const matB = new MaterialChannels();
  const driverA = new KineticAndWaterDriver(matA);
  const driverB = new KineticAndWaterDriver(matB);
  t.after(() => {
    driverA.dispose();
    driverB.dispose();
    matA.dispose();
    matB.dispose();
  });

  const spec = Object.freeze({
    kineticParts: Object.freeze([
      Object.freeze({ node: 'sign', mode: 'rotate', axis: [0, 0, 1], amplitude: 0.3, periodSec: 4 }),
      Object.freeze({ node: 'wheel', mode: 'rotate', axis: [0, 0, 1], speed: 1.5 }),
      Object.freeze({ node: 'rotor', mode: 'rotate', wind: true, axis: [0, 0, 1], speed: 1 }),
    ]),
  });

  const rigA = makeRig(['sign', 'wheel', 'rotor']);
  const rigB = makeRig(['sign', 'wheel', 'rotor']);
  const bindA = driverA.bind(rigA.root, spec, { wind: { x: 0, z: 8 } });
  const bindB = driverB.bind(rigB.root, spec, { wind: { x: 0, z: -8 } });

  driverA.update(0, 12, ORIGIN);
  driverA.update(0.2, 12, ORIGIN);
  driverB.update(0, 20, ORIGIN);
  driverB.update(0.1, 20, ORIGIN);

  close(bindA.nodes.get('wheel').angle, 0.3);
  close(bindB.nodes.get('wheel').angle, 0.15);
  assert.ok(bindA.nodes.get('rotor').angle > 0);
  assert.ok(bindB.nodes.get('rotor').angle < 0);
  assert.notEqual(matA.uniforms.uTime.value, matB.uniforms.uTime.value);

  // Disposing driverA does not affect driverB.
  const bWheelBefore = bindB.nodes.get('wheel').angle;
  driverA.dispose();
  assert.equal(driverA.bindings.size, 0);
  assert.equal(driverB.bindings.size, 1);
  assert.equal(bindB.nodes.get('wheel').angle, bWheelBefore);
  driverB.update(0.2, 20, ORIGIN);
  close(bindB.nodes.get('wheel').angle, 0.3);
});
