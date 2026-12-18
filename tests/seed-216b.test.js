import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  BASELINE_SHA,
  BENCHMARK_UNITS,
  DEFAULT_OUTPUT_PATH,
  canonicalJson,
  generatePhysicsReference,
  sha256Hex,
} from '../scripts/export/physics-reference.mjs';
import { compareSeries } from '../scripts/engineering/measure-seed-physics.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');
const MEASURE_SCRIPT = path.join(REPO_ROOT, 'scripts', 'engineering', 'measure-seed-physics.mjs');

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function loadCommittedReference() {
  assert.equal(fs.existsSync(DEFAULT_OUTPUT_PATH), true, 'fixtures/native/216b.json must exist');
  return JSON.parse(fs.readFileSync(DEFAULT_OUTPUT_PATH, 'utf8'));
}

test('1. Valid run matching 216b.json passes compareSeries across all 6 benchmarks with deterministic SHA-256', () => {
  const committed = loadCommittedReference();
  const fresh = generatePhysicsReference();

  assert.equal(committed.baselineSha, BASELINE_SHA);
  assert.equal(committed.module, 'physics_reference_216b');
  assert.equal(committed.version, 1);

  const { sha256: declaredSha, ...payload } = committed;
  assert.equal(declaredSha, sha256Hex(canonicalJson(payload)), 'embedded sha256 must match canonical payload');
  assert.equal(declaredSha, fresh.sha256, 'committed 216b.json sha256 must match fresh exporter output');
  assert.equal(Object.keys(committed.benchmarks).length, 6);

  const validRun = cloneJson(committed);
  const report = compareSeries(committed, validRun, BENCHMARK_UNITS);

  assert.equal(report.ok, true);
  assert.equal(report.failures.length, 0);
  assert.equal(report.summary.benchmarkCount, 6);
  assert.ok(report.summary.maxMassRelError <= 0.005);
});

test('2. Missing frame injection fails and pinpoints exact series, tick, and missing_frame boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  run.benchmarks.swe_wave_speed.samples = run.benchmarks.swe_wave_speed.samples.filter(
    (s) => s.tick !== 2
  );

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const hit = report.failures.find(
    (f) => f.series === 'swe_wave_speed' && f.tick === 2 && f.boundary === 'missing_frame'
  );
  assert.ok(hit, 'expected missing_frame failure at swe_wave_speed tick 2');
});

test('3. Unit mismatch injection fails and pinpoints exact series and unit_mismatch boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  run.units.hydrostatic_tank.pressure_pa = 'kPa';
  run.benchmarks.hydrostatic_tank.units.pressure_pa = 'kPa';

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const hit = report.failures.find(
    (f) =>
      f.series === 'hydrostatic_tank' &&
      f.boundary === 'unit_mismatch' &&
      f.expected === 'Pa' &&
      f.actual === 'kPa'
  );
  assert.ok(hit, 'expected unit_mismatch failure on hydrostatic_tank pressure_pa');
});

test('4. Mass conservation error > 0.5% injection fails and pinpoints mass_conservation boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  // Inject +1.0% mass drift on tick 3 of rectangular_weir
  const target = run.benchmarks.rectangular_weir.samples.find((s) => s.tick === 3);
  target.total_mass_mg = Math.round(target.total_mass_mg * 1.01);

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const hit = report.failures.find(
    (f) =>
      f.series === 'rectangular_weir' &&
      f.tick === 3 &&
      f.boundary === 'mass_conservation' &&
      f.relError > 0.005
  );
  assert.ok(hit, 'expected mass_conservation failure at rectangular_weir tick 3');
});

test('5. NaN and Infinity injection fails and pinpoints non_finite boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  run.benchmarks.buoyancy_equilibrium.samples[1].buoyancy_force_n = Number.NaN;
  run.benchmarks.cloth_damping.samples[2].total_energy_j = Number.POSITIVE_INFINITY;

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const nanHit = report.failures.find(
    (f) =>
      f.series === 'buoyancy_equilibrium' &&
      f.tick === 1 &&
      f.boundary === 'non_finite' &&
      f.field === 'buoyancy_force_n'
  );
  const infHit = report.failures.find(
    (f) =>
      f.series === 'cloth_damping' &&
      f.tick === 2 &&
      f.boundary === 'non_finite' &&
      f.field === 'total_energy_j'
  );
  assert.ok(nanHit, 'expected non_finite failure for NaN in buoyancy_equilibrium');
  assert.ok(infHit, 'expected non_finite failure for Infinity in cloth_damping');
});

test('6. Fake dry-waterwheel spin injection fails and pinpoints fake_kinetic_spin boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  // Dry wheel tick 1 has drive_torque_nm == 0, inject fake non-zero angular velocity
  const drySample = run.benchmarks.waterwheel_torque_work.samples.find((s) => s.tick === 1);
  assert.equal(drySample.drive_torque_nm, 0);
  drySample.omega_rad_s = 0.25;

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const hit = report.failures.find(
    (f) =>
      f.series === 'waterwheel_torque_work' &&
      f.tick === 1 &&
      f.boundary === 'fake_kinetic_spin'
  );
  assert.ok(hit, 'expected fake_kinetic_spin failure on dry waterwheel tick 1');
});

test('7. Analytical curve deviation injection fails and pinpoints analytical_tolerance boundary', () => {
  const ref = loadCommittedReference();
  const run = cloneJson(ref);
  // Deviate SWE wave celerity by +15% on tick 3
  const sample = run.benchmarks.swe_wave_speed.samples.find((s) => s.tick === 3);
  sample.wave_celerity_m_s = sample.wave_celerity_m_s * 1.15;

  const report = compareSeries(ref, run, BENCHMARK_UNITS);
  assert.equal(report.ok, false);
  const hit = report.failures.find(
    (f) =>
      f.series === 'swe_wave_speed' &&
      f.tick === 3 &&
      f.boundary === 'analytical_tolerance' &&
      f.field === 'wave_celerity_m_s'
  );
  assert.ok(hit, 'expected analytical_tolerance failure on swe_wave_speed tick 3');
});

test('8. CLI returns exit code 0 on valid run and non-zero (1) on injected failure', () => {
  const ref = loadCommittedReference();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-216b-cli-'));
  try {
    const validRunPath = path.join(tmpDir, 'valid-run.json');
    const badRunPath = path.join(tmpDir, 'bad-run.json');
    fs.writeFileSync(validRunPath, JSON.stringify(ref, null, 2), 'utf8');

    const badRun = cloneJson(ref);
    badRun.benchmarks.waterwheel_torque_work.samples[0].omega_rad_s = 0.5;
    fs.writeFileSync(badRunPath, JSON.stringify(badRun, null, 2), 'utf8');

    const okProc = spawnSync(
      process.execPath,
      [MEASURE_SCRIPT, '--reference', DEFAULT_OUTPUT_PATH, '--run', validRunPath],
      { encoding: 'utf8' }
    );
    assert.equal(okProc.status, 0, `expected CLI exit 0, got ${okProc.status}: ${okProc.stderr}`);
    const okOut = JSON.parse(okProc.stdout);
    assert.equal(okOut.ok, true);

    const failProc = spawnSync(
      process.execPath,
      [MEASURE_SCRIPT, '--reference', DEFAULT_OUTPUT_PATH, '--run', badRunPath],
      { encoding: 'utf8' }
    );
    assert.equal(failProc.status, 1, `expected CLI exit 1, got ${failProc.status}`);
    const failOut = JSON.parse(failProc.stdout);
    assert.equal(failOut.ok, false);
    assert.ok(
      failOut.failures.some((f) => f.boundary === 'fake_kinetic_spin'),
      'CLI failure report must include fake_kinetic_spin'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});
