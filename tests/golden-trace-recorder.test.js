/**
 * @file tests/golden-trace-recorder.test.js
 * Determinism, schema, preservation, and hygiene verification for Session 0
 * Golden Trace Oracle (`scripts/export/record-golden-traces.mjs`, 12 fixtures).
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
  { file: 'evolution_and_roles.json', module: 'evolution_and_roles' },
  { file: 'profession_roster.json', module: 'profession_roster' },
  { file: 'resident_trade_port.json', module: 'resident_trade_port' },
  { file: 'resident_party_port.json', module: 'resident_party_port' },
  { file: 'status_and_dining.json', module: 'status_and_dining' },
  { file: 'creature_activity_matrix.json', module: 'creature_activity_matrix' },
];

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function runRecorder(outDir, extraArgs = []) {
  const res = spawnSync(process.execPath, [RECORDER_PATH, '--out', outDir, ...extraArgs], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 30000,
  });
  assert.equal(res.status, 0, `recorder failed: ${res.stderr || res.stdout}`);
  return res;
}

test('two independent recorder runs produce 100% byte-identical SHA-256 across all 12 fixtures', () => {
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
      const parsedFresh = JSON.parse(bufA.toString('utf8'));
      const parsedRepo = JSON.parse(repoBuf.toString('utf8'));

      if (parsedRepo.status === 'recorded' && parsedFresh.status === 'skipped') {
        assert.ok(
          parsedRepo.cases.length > 0,
          `Preserved host-recorded fixture ${file} must retain non-empty cases`
        );
      } else {
        assert.equal(
          sha256Buffer(repoBuf),
          hashA,
          `Committed fixture ${file} differs from fresh recorder output`
        );
      }
    }
  } finally {
    fs.rmSync(dirA, { recursive: true, force: true });
    fs.rmSync(dirB, { recursive: true, force: true });
  }
});

test('preserve-recorded protects existing host-recorded launch_policy.json from skipped downgrade', () => {
  const launchPath = path.join(GOLDEN_DIR, 'launch_policy.json');
  const launchRaw = fs.readFileSync(launchPath);
  const launchParsed = JSON.parse(launchRaw.toString('utf8'));
  assert.equal(launchParsed.status, 'recorded');
  assert.equal(launchParsed.cases.length, 3);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'golden-preserve-'));
  try {
    const tmpLaunch = path.join(tmpDir, 'launch_policy.json');
    fs.writeFileSync(tmpLaunch, launchRaw);
    runRecorder(tmpDir);

    const afterRaw = fs.readFileSync(tmpLaunch);
    assert.equal(
      sha256Buffer(afterRaw),
      sha256Buffer(launchRaw),
      'Default --preserve-recorded must not downgrade existing recorded launch_policy.json'
    );
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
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

test('M1-4A pure-JS fixtures record positive and rejection boundary cases', () => {
  const readJson = (file) => JSON.parse(fs.readFileSync(path.join(GOLDEN_DIR, file), 'utf8'));

  const evo = readJson('evolution_and_roles.json');
  assert.equal(evo.status, 'recorded');
  const evoMap = new Map(evo.cases.map((c) => [c.caseId, c]));
  assert.equal(evoMap.get('evolution_dag_cycle_rejected').expected.code, 'cycle');
  assert.equal(evoMap.get('evolution_tx_reject_unauth_and_commit_authorized').expected.authorizedCommit.ok, true);
  assert.equal(evoMap.get('evolution_tx_reject_unauth_and_commit_authorized').expected.authorizedCommit.nextSpeciesId, 'dragonkin');

  const prof = readJson('profession_roster.json');
  assert.equal(prof.status, 'recorded');
  const profMap = new Map(prof.cases.map((c) => [c.caseId, c]));
  assert.equal(profMap.get('roster_activate_cooking_and_switch_fishing').expected.selectFishing.activeProfessionId, 'fishing');
  assert.equal(profMap.get('roster_reject_unsafe_location_and_combat').expected.unsafeLocation.reason, 'unsafe_location');

  const trade = readJson('resident_trade_port.json');
  assert.equal(trade.status, 'recorded');
  const tradeMap = new Map(trade.cases.map((c) => [c.caseId, c]));
  assert.equal(tradeMap.get('trade_last_item_contention_first_wins_second_stale').expected.commitA.ok, true);
  assert.equal(tradeMap.get('trade_last_item_contention_first_wins_second_stale').expected.commitB.code, 'STALE_QUOTE');
  assert.equal(tradeMap.get('trade_lifo_rollback_on_affinity_failure').expected.restoredBalancesCp.guestA, 500);

  const dining = readJson('status_and_dining.json');
  assert.equal(dining.status, 'recorded');
  const diningMap = new Map(dining.cases.map((c) => [c.caseId, c]));
  assert.equal(diningMap.get('status_multi_source_stack_and_selective_remove').expected.bothApplied.coldExposure, 5);
  assert.equal(diningMap.get('serving_commit_idempotent_replay_and_return_plate').expected.replayServe.idempotentReplay, true);

  const matrix = readJson('creature_activity_matrix.json');
  assert.equal(matrix.status, 'recorded');
  const matrixMap = new Map(matrix.cases.map((c) => [c.caseId, c]));
  assert.equal(matrixMap.get('matrix_and_vocabulary_coverage_summary').expected.familyCount, 49);
  assert.equal(matrixMap.get('vocabulary_reject_unknown_action_and_family').expected.isKnownAction, false);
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
