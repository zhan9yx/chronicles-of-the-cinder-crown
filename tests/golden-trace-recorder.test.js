/**
 * @file tests/golden-trace-recorder.test.js
 * Determinism, schema, and hygiene verification for Session 0 M0-2
 * Golden Trace Oracle (`scripts/export/record-golden-traces.mjs`).
 */

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const RECORDER_PATH = path.join(REPO_ROOT, 'scripts', 'export', 'record-golden-traces.mjs');
const GOLDEN_DIR = path.join(REPO_ROOT, 'rust', 'seed_core', 'fixtures', 'golden');
const BASELINE_SHA = '9be5610e20ac4fd4dc69bfbba74590eb731916d0';

const EXPECTED_FIXTURES = [
  { file: 'resident_protocol.json', module: 'resident_protocol' },
  { file: 'launch_policy.json', module: 'launch_policy' },
  { file: 'resident_stream.json', module: 'resident_stream' },
  { file: 'warfront_boundary.json', module: 'warfront_boundary' },
  { file: 'detail_regression.json', module: 'detail_regression' },
  { file: 'fluid_container_ref.json', module: 'fluid_container_ref' },
];

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function runRecorder(outDir) {
  const res = spawnSync(process.execPath, [RECORDER_PATH, '--out', outDir], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(res.status, 0, `recorder failed: ${res.stderr || res.stdout}`);
  return res;
}

test('two independent recorder runs produce 100% byte-identical SHA-256 across all 6 fixtures', () => {
  const dirA = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-trace-a-'));
  const dirB = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-trace-b-'));

  try {
    runRecorder(dirA);
    runRecorder(dirB);

    const filesA = fs.readdirSync(dirA).sort();
    const filesB = fs.readdirSync(dirB).sort();
    const expectedFiles = EXPECTED_FIXTURES.map((f) => f.file).sort();

    assert.deepEqual(filesA, expectedFiles);
    assert.deepEqual(filesB, expectedFiles);

    for (const { file } of EXPECTED_FIXTURES) {
      const bufA = fs.readFileSync(path.join(dirA, file));
      const bufB = fs.readFileSync(path.join(dirB, file));
      const hashA = sha256Buffer(bufA);
      const hashB = sha256Buffer(bufB);

      assert.equal(hashA, hashB, `SHA-256 mismatch between runs for ${file}`);
      assert.equal(Buffer.compare(bufA, bufB), 0, `Byte mismatch between runs for ${file}`);

      const repoFile = path.join(GOLDEN_DIR, file);
      assert.equal(fs.existsSync(repoFile), true, `Missing committed fixture: ${file}`);
      const repoBuf = fs.readFileSync(repoFile);
      assert.equal(
        sha256Buffer(repoBuf),
        hashA,
        `Committed fixture ${file} differs from fresh recorder output`
      );
    }
  } finally {
    fs.rmSync(dirA, { recursive: true, force: true });
    fs.rmSync(dirB, { recursive: true, force: true });
  }
});

test('every fixture satisfies top-level contract and per-case schema', () => {
  for (const { file, module: expectedModule } of EXPECTED_FIXTURES) {
    const raw = fs.readFileSync(path.join(GOLDEN_DIR, file), 'utf8');
    const data = JSON.parse(raw);

    assert.equal(data.module, expectedModule, `${file} module mismatch`);
    assert.equal(data.baselineSha, BASELINE_SHA, `${file} baselineSha mismatch`);
    assert.ok(
      data.status === 'recorded' || data.status === 'skipped',
      `${file} invalid status: ${data.status}`
    );
    assert.equal(Array.isArray(data.cases), true, `${file} cases must be an array`);

    if (data.status === 'recorded') {
      assert.ok(data.cases.length > 0, `${file} recorded fixture must have at least 1 case`);
      const seenIds = new Set();
      for (const entry of data.cases) {
        assert.equal(typeof entry.caseId, 'string', `${file} missing caseId`);
        assert.ok(entry.caseId.length > 0, `${file} empty caseId`);
        assert.equal(seenIds.has(entry.caseId), false, `${file} duplicate caseId: ${entry.caseId}`);
        seenIds.add(entry.caseId);
        assert.notEqual(entry.input, undefined, `${file}:${entry.caseId} missing input`);
        assert.notEqual(entry.expected, undefined, `${file}:${entry.caseId} missing expected`);
      }
    } else {
      assert.equal(data.cases.length, 0, `${file} skipped fixture must not fabricate cases`);
      assert.equal(typeof data.skipReason, 'string', `${file} skipped fixture must record skipReason`);
      assert.ok(data.skipReason.length > 0, `${file} skipReason must be non-empty`);
    }
  }
});

test('fluid_container_ref.json covers all 4 required conservation cases with error < 1e-9', () => {
  const data = JSON.parse(
    fs.readFileSync(path.join(GOLDEN_DIR, 'fluid_container_ref.json'), 'utf8')
  );
  assert.equal(data.status, 'recorded');
  const byId = new Map(data.cases.map((c) => [c.caseId, c]));

  for (const id of [
    'scoop_pour_and_overflow',
    'drain_to_empty',
    'evaporation_and_heat',
    'freeze_and_thaw',
  ]) {
    const entry = byId.get(id);
    assert.ok(entry, `Missing fluid_container_ref case: ${id}`);
    assert.ok(
      entry.expected.massConservationError < 1e-9,
      `${id} massConservationError must be < 1e-9`
    );
  }

  assert.deepEqual(byId.get('scoop_pour_and_overflow').expected.finalVolumes, {
    bucket: 0,
    trough: 60,
  });
  assert.equal(byId.get('scoop_pour_and_overflow').expected.overflowLiters, 5);

  assert.deepEqual(byId.get('drain_to_empty').expected.finalVolumes, { trough: 0 });
  assert.equal(byId.get('drain_to_empty').expected.drainedLiters, 40);

  assert.deepEqual(byId.get('evaporation_and_heat').expected.finalVolumes, { trough: 7.5 });
  assert.equal(byId.get('evaporation_and_heat').expected.evaporatedLiters, 2.5);

  assert.deepEqual(byId.get('freeze_and_thaw').expected.finalVolumes, { trough: 15 });
  assert.equal(byId.get('freeze_and_thaw').expected.frozenLiters, 0);
});

test('new files obey hygiene red lines (zero spaced middle dot, zero emoji, zero Date.now/Math.random/three)', () => {
  const spacedMiddleDot = /\s\u00b7|\u00b7\s/;
  const emojiRe = /(?:\p{Extended_Pictographic}|[\u{1F1E6}-\u{1F1FF}]|\uFE0F|\u20E3)/u;

  const filesToCheck = [
    RECORDER_PATH,
    __filename,
    ...EXPECTED_FIXTURES.map((f) => path.join(GOLDEN_DIR, f.file)),
  ];

  for (const filePath of filesToCheck) {
    const content = fs.readFileSync(filePath, 'utf8');
    assert.equal(spacedMiddleDot.test(content), false, `Spaced middle dot found in ${filePath}`);
    assert.equal(emojiRe.test(content), false, `Emoji found in ${filePath}`);
  }

  const recorderSrc = fs.readFileSync(RECORDER_PATH, 'utf8');
  assert.equal(/\bDate\.now\b/.test(recorderSrc), false, 'Recorder must not call Date.now');
  assert.equal(/\bMath\.random\b/.test(recorderSrc), false, 'Recorder must not call Math.random');
  assert.equal(/\bfrom\s+['"]three['"]/.test(recorderSrc), false, 'Recorder must not import three');
});
