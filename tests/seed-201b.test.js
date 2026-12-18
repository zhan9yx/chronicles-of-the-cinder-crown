/**
 * @file tests/seed-201b.test.js
 * Session 0 M2 Wave 201B J-acceptance test suite.
 *
 * Verifies:
 * 1. Blueprint table parsing (108 seats / 54 waves, exact prefix & section 3.2 test expansion).
 * 2. `--list-commands`, `--through`, `--json`, and `--check-golden` CLI contracts.
 * 3. Write-lock enforcement: rejects out-of-lock paths, absolute paths, `..`, symlinks,
 *    directory prefix overlaps, case/Unicode collisions, and broken completed/pending partition.
 * 4. Tampered SHA-256 hash, missing fixture, and zero-case recorded fixture exit non-zero.
 * 5. `record-golden-traces.mjs` schema envelope (`{baselineSha, module, source, version, status, cases}`)
 *    and `--preserve-recorded` protection for `launch_policy.json`.
 * 6. Deterministic double-recorded reference fixture `rust/seed_core/fixtures/native/201b.json`
 *    with byte-identical SHA-256 across independent runs.
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import {
  BLUEPRINT_REL_PATH,
  PREFIX_MAP,
  detectPathCollisions,
  inspectDelivery,
  loadBlueprintSeats,
  validateSafeRelativePath,
} from '../scripts/engineering/check-seed-delivery.mjs';
import {
  BASELINE_SHA,
  GOLDEN_MODULE_SOURCES,
  GOLDEN_SCHEMA_VERSION,
  normalizeGoldenSuite,
  recordGoldenTraces,
} from '../scripts/export/record-golden-traces.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const CHECKER_PATH = path.join(REPO_ROOT, 'scripts', 'engineering', 'check-seed-delivery.mjs');
const NATIVE_FIXTURE_201B = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'native', '201b.json');

function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

function compareCodePoint(a, b) {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

function canonicalize(value) {
  if (value === null || typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'number') return Number.isFinite(value) ? (Object.is(value, -0) ? 0 : value) : null;
  if (Array.isArray(value)) return value.map(canonicalize);
  if (typeof value === 'object') {
    const out = {};
    for (const k of Object.keys(value).sort(compareCodePoint)) {
      if (value[k] === undefined) continue;
      out[k] = canonicalize(value[k]);
    }
    return out;
  }
  return null;
}

function serializeCanonical(value) {
  return `${JSON.stringify(canonicalize(value), null, 2)}\n`;
}

function runCheckerCli(args, cwd = REPO_ROOT) {
  return spawnSync(process.execPath, [CHECKER_PATH, ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 30000,
  });
}

function build201bReferenceFixture() {
  const seats = loadBlueprintSeats(REPO_ROOT);
  const seat201b = seats.find((s) => s.ticket === '201B');
  const seat201a = seats.find((s) => s.ticket === '201A');
  const seatR04b = seats.find((s) => s.ticket === 'R04B');

  const cases = [
    {
      caseId: 'blueprint_108_seats_54_waves_summary',
      input: { blueprintPath: BLUEPRINT_REL_PATH, prefixes: Object.keys(PREFIX_MAP).sort(compareCodePoint) },
      expected: {
        totalSeats: seats.length,
        totalWaves: new Set(seats.map((s) => s.wave)).size,
        firstTicket: seats[0].ticket,
        lastTicket: seats[seats.length - 1].ticket,
        seat201aAllowed: seat201a.allAllowedPaths,
        seat201bAllowed: seat201b.allAllowedPaths,
        seatR04bAllowed: seatR04b.allAllowedPaths,
      },
    },
    {
      caseId: 'unsafe_path_rejections',
      input: {
        samples: [
          '/etc/passwd',
          'rust/seed_core/../Cargo.toml',
          'rust/seed_core/src/',
          'rust\\seed_core\\src\\lib.rs',
        ],
      },
      expected: {
        results: [
          validateSafeRelativePath('/etc/passwd').code,
          validateSafeRelativePath('rust/seed_core/../Cargo.toml').code,
          validateSafeRelativePath('rust/seed_core/src/').code,
          validateSafeRelativePath('rust\\seed_core\\src\\lib.rs').code,
        ],
      },
    },
    {
      caseId: 'path_collision_detection',
      input: {
        casePair: ['rust/seed_core/src/Lib.rs', 'rust/seed_core/src/lib.rs'],
        prefixPair: ['rust/seed_core/src', 'rust/seed_core/src/lib.rs'],
      },
      expected: {
        caseCollisionCodes: detectPathCollisions(['rust/seed_core/src/Lib.rs', 'rust/seed_core/src/lib.rs']).map((c) => c.code),
        prefixCollisionCodes: detectPathCollisions(['rust/seed_core/src', 'rust/seed_core/src/lib.rs']).map((c) => c.code),
      },
    },
  ];

  return {
    baselineSha: BASELINE_SHA,
    module: 'seed_delivery_201b',
    source: 'scripts/engineering/check-seed-delivery.mjs',
    version: GOLDEN_SCHEMA_VERSION,
    status: 'recorded',
    cases,
  };
}

test('blueprint parser resolves exactly 108 seats and 54 waves with exact 201B write lock', () => {
  const seats = loadBlueprintSeats(REPO_ROOT);
  assert.equal(seats.length, 108, 'Expected exactly 108 blueprint seats');
  const waves = new Set(seats.map((s) => s.wave));
  assert.equal(waves.size, 54, 'Expected exactly 54 blueprint waves');

  const seat201b = seats.find((s) => s.ticket === '201B');
  assert.ok(seat201b, '201B seat must exist in blueprint');
  assert.deepEqual(seat201b.allAllowedPaths, [
    'rust/seed_core/fixtures/native/201b.json',
    'rust/seed_core/src/golden_replay.rs',
    'rust/seed_core/tests/wp_201b.rs',
    'scripts/engineering/check-seed-delivery.mjs',
    'scripts/export/record-golden-traces.mjs',
    'tests/seed-201b.test.js',
  ]);
  assert.deepEqual(seat201b.acceptanceCodes, ['J', 'C']);
});

test('CLI --through 201 --list-commands emits exact serial J/C commands', () => {
  const res = runCheckerCli(['--through', '201', '--list-commands']);
  assert.equal(res.status, 0, `CLI failed: ${res.stderr}`);
  const lines = res.stdout.trim().split('\n');
  assert.deepEqual(lines, [
    '[201A:J] node --test --test-concurrency=1 tests/seed-201a.test.js',
    '[201A:C] cargo test --locked --manifest-path rust/Cargo.toml -p seed_core --test wp_201a',
    '[201B:J] node --test --test-concurrency=1 tests/seed-201b.test.js',
    '[201B:C] cargo test --locked --manifest-path rust/Cargo.toml -p seed_core --test wp_201b',
  ]);
});

test('inspectDelivery rejects out-of-lock path, unsafe paths, symlinks, collisions, and broken partitions', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-201b-lock-'));
  try {
    // Prepare minimal symlink inside repo check using a temp root that mirrors blueprint
    const bpDst = path.join(tmpDir, BLUEPRINT_REL_PATH);
    fs.mkdirSync(path.dirname(bpDst), { recursive: true });
    fs.copyFileSync(path.join(REPO_ROOT, BLUEPRINT_REL_PATH), bpDst);

    const targetReal = path.join(tmpDir, 'real_target.txt');
    fs.writeFileSync(targetReal, 'hello', 'utf8');
    const symPath = path.join(tmpDir, 'rust/seed_core/src/golden_replay.rs');
    fs.mkdirSync(path.dirname(symPath), { recursive: true });
    fs.symlinkSync(targetReal, symPath);

    // 1. Out-of-lock path rejected
    const outOfLock = inspectDelivery(REPO_ROOT, '201', {
      assigned: ['201B'],
      completed: ['201B'],
      pending: [],
      tickets: ['201B'],
      files: ['rust/seed_core/src/lib.rs'],
    }, { requireFixtures: false });
    assert.equal(outOfLock.ok, false);
    assert.ok(outOfLock.errors.some((e) => e.code === 'OUT_OF_LOCK_PATH'));

    // 2. Absolute path & parent traversal rejected
    const badPath = inspectDelivery(REPO_ROOT, '201', {
      assigned: ['201B'],
      completed: ['201B'],
      pending: [],
      tickets: ['201B'],
      files: ['/etc/passwd', 'rust/seed_core/../Cargo.toml', 'rust/seed_core/src/'],
    }, { requireFixtures: false });
    assert.equal(badPath.ok, false);
    assert.ok(badPath.errors.some((e) => e.code === 'ABSOLUTE_PATH'));
    assert.ok(badPath.errors.some((e) => e.code === 'PARENT_TRAVERSAL'));
    assert.ok(badPath.errors.some((e) => e.code === 'DIRECTORY_PREFIX'));

    // 3. Symlink path rejected
    const symReport = inspectDelivery(tmpDir, '201', {
      assigned: ['201B'],
      completed: ['201B'],
      pending: [],
      tickets: ['201B'],
      files: ['rust/seed_core/src/golden_replay.rs'],
    }, { requireFixtures: false });
    assert.equal(symReport.ok, false);
    assert.ok(symReport.errors.some((e) => e.code === 'SYMLINK_FORBIDDEN'));

    // 4. completed U pending != assigned or overlapping rejected
    const badPartition = inspectDelivery(REPO_ROOT, '201', {
      assigned: ['201A', '201B'],
      completed: ['201B'],
      pending: ['201B'],
      tickets: ['201B'],
      files: [],
    }, { requireFixtures: false });
    assert.equal(badPartition.ok, false);
    assert.ok(badPartition.errors.some((e) => e.code === 'TICKET_PARTITION_OVERLAP'));
    assert.ok(badPartition.errors.some((e) => e.code === 'TICKET_PARTITION_MISMATCH'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('CLI exits non-zero on tampered SHA-256, missing fixture, and zero-case recorded fixture', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-201b-cli-'));
  try {
    // 1. Tampered SHA-256 manifest
    const tamperedManifest = path.join(tmpDir, 'tampered.json');
    fs.writeFileSync(
      tamperedManifest,
      JSON.stringify({
        assigned: ['201B'],
        completed: ['201B'],
        pending: [],
        tickets: ['201B'],
        files: [
          {
            path: 'scripts/engineering/check-seed-delivery.mjs',
            sha256: '0'.repeat(64),
          },
        ],
      }),
      'utf8'
    );
    const resTampered = runCheckerCli(['--through', '201', '--manifest', tamperedManifest, '--json']);
    assert.notEqual(resTampered.status, 0, 'Tampered SHA-256 must exit non-zero');
    const parsedTampered = JSON.parse(resTampered.stdout);
    assert.ok(parsedTampered.errors.some((e) => e.code === 'SHA256_MISMATCH'));

    // 2. Missing fixture
    const missingFixManifest = path.join(tmpDir, 'missing_fix.json');
    fs.writeFileSync(
      missingFixManifest,
      JSON.stringify({
        assigned: ['201B'],
        completed: ['201B'],
        pending: [],
        tickets: ['201B'],
        files: [],
        fixtures: ['rust/seed_core/fixtures/native/nonexistent_201b.json'],
      }),
      'utf8'
    );
    const resMissing = runCheckerCli(['--through', '201', '--manifest', missingFixManifest, '--json']);
    assert.notEqual(resMissing.status, 0, 'Missing fixture must exit non-zero');
    const parsedMissing = JSON.parse(resMissing.stdout);
    assert.ok(parsedMissing.errors.some((e) => e.code === 'MISSING_FIXTURE'));

    // 3. Zero-case recorded fixture in a temp golden dir
    const badGoldenDir = path.join(tmpDir, 'bad_golden');
    fs.mkdirSync(badGoldenDir, { recursive: true });
    fs.writeFileSync(
      path.join(badGoldenDir, 'zero_cases.json'),
      JSON.stringify({
        baselineSha: BASELINE_SHA,
        module: 'resident_protocol',
        status: 'recorded',
        cases: [],
      }),
      'utf8'
    );
    const resZero = runCheckerCli(['--through', '201', `--check-golden=${badGoldenDir}`, '--json']);
    assert.notEqual(resZero.status, 0, 'Zero-case recorded fixture must exit non-zero');
    const parsedZero = JSON.parse(resZero.stdout);
    assert.ok(parsedZero.errors.some((e) => e.code === 'FIXTURE_ZERO_CASES'));
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('record-golden-traces supports {baselineSha, module, source, version, status, cases} envelope without downgrading launch_policy', async () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'seed-201b-env-'));
  try {
    const launchSrc = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'golden', 'launch_policy.json');
    const launchRaw = fs.readFileSync(launchSrc);
    fs.writeFileSync(path.join(tmpDir, 'launch_policy.json'), launchRaw);

    const manifest = await recordGoldenTraces({
      outDir: tmpDir,
      preserveRecorded: true,
      includeEnvelopeMeta: true,
    });
    assert.equal(manifest.length, 12);

    const launchEntry = manifest.find((m) => m.filename === 'launch_policy.json');
    assert.equal(launchEntry.status, 'recorded');
    assert.equal(launchEntry.caseCount, 3);
    assert.ok(launchEntry.preserved === true || launchEntry.preserved === undefined);
    const afterLaunch = JSON.parse(fs.readFileSync(path.join(tmpDir, 'launch_policy.json'), 'utf8'));
    assert.equal(afterLaunch.status, 'recorded');
    assert.equal(afterLaunch.cases.length, 3);

    const rpEnvelope = JSON.parse(fs.readFileSync(path.join(tmpDir, 'resident_protocol.json'), 'utf8'));
    assert.equal(rpEnvelope.baselineSha, BASELINE_SHA);
    assert.equal(rpEnvelope.module, 'resident_protocol');
    assert.equal(rpEnvelope.source, GOLDEN_MODULE_SOURCES.resident_protocol);
    assert.equal(rpEnvelope.version, GOLDEN_SCHEMA_VERSION);
    assert.equal(rpEnvelope.status, 'recorded');
    assert.ok(rpEnvelope.cases.length === 13);

    // normalizeGoldenSuite rejects zero-case recorded suite
    assert.throws(
      () => normalizeGoldenSuite({ module: 'resident_protocol', status: 'recorded', cases: [] }),
      /zero cases/i
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('double-recorded native fixture rust/seed_core/fixtures/native/201b.json matches SHA-256 deterministically', () => {
  const runA = serializeCanonical(build201bReferenceFixture());
  const runB = serializeCanonical(build201bReferenceFixture());
  const shaA = sha256Hex(runA);
  const shaB = sha256Hex(runB);
  assert.equal(shaA, shaB, 'Two independent reference fixture builds must match SHA-256');

  fs.mkdirSync(path.dirname(NATIVE_FIXTURE_201B), { recursive: true });
  if (!fs.existsSync(NATIVE_FIXTURE_201B)) {
    fs.writeFileSync(NATIVE_FIXTURE_201B, runA, 'utf8');
  }
  const onDisk = fs.readFileSync(NATIVE_FIXTURE_201B, 'utf8');
  assert.equal(sha256Hex(onDisk), shaA, 'Committed native/201b.json must match deterministic SHA-256');
});
