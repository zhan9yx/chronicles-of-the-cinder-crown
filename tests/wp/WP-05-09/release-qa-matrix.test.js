/**
 * @file tests/wp/WP-05-09/release-qa-matrix.test.js
 * T(05-09) Automated Verification Suite for WP-05-09 (release-qa-matrix):
 *   1. Executes `node scripts/release/run-release-qa.mjs` (exit code 0) and validates
 *      machine-readable `docs/release/release-qa-report.json` schema & 9 dimensions.
 *   2. Enforces strict honesty redlines: on Linux host without macOS/Safari/WKWebView,
 *      `safari` and `macos_wkwebview` MUST be `'NOT_RUN'` or `'BLOCKED'` (immediate
 *      failure if fabricated as `'PASS'`), `gpuMeasured === false`, `gpuTimeMs === null`,
 *      and `--strict-release-gate` exits non-zero when hardware blockers remain.
 *   3. Verifies all 6 locally executable matrix dimensions (`chrome_chromium`,
 *      `viewport_1280x800`, `viewport_1440x900_retina`, `viewport_1920x1080`,
 *      `legacy_saves_v1_v19`, `long_run_soak_60m`) genuinely executed and passed (`PASS`).
 *   4. Verifies V1-V19 save migration fidelity (including 0 GP, empty `[]` inventory,
 *      0 HP, dual-key conflict backup, 8-island/4-vessel mapping, corrupted/V99 rejection).
 *   5. Verifies 60-minute equivalent mixed-gameplay soak zero-leak invariants across all
 *      15 session handle categories and CPU P50/P95/P99 percentile collection.
 *   6. Enforces strict hygiene redlines (0 Unicode Emoji, 0 spaced middle-dots) across
 *      every created script, fixture, report, test, and handoff file.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CONTRACT_VERSION,
  validateTextHygiene,
} from '../../../src/contracts/validators.js';
import {
  RELEASE_MATRIX_DIMENSIONS,
  evaluateApplePlatformGate,
  probeReleaseEnvironment,
} from '../../../scripts/release/EnvironmentProbe.mjs';
import {
  DEFAULT_BLOCKERS_MD_PATH,
  DEFAULT_MATRIX_MD_PATH,
  DEFAULT_REPORT_JSON_PATH,
  I5_SERIAL_FEATURE_ACTIVATION_STAGES,
  runReleaseQaMatrix,
} from '../../../scripts/release/run-release-qa.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const RUNNER_CLI_PATH = path.join(REPO_ROOT, 'scripts', 'release', 'run-release-qa.mjs');

test('T(05-09).1 CLI Execution & Machine-Readable JSON Report Completeness', () => {
  const cliRun = spawnSync(process.execPath, [RUNNER_CLI_PATH], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 240000,
  });

  assert.equal(
    cliRun.status,
    0,
    `run-release-qa.mjs failed with status ${cliRun.status} (signal=${cliRun.signal}, error=${cliRun.error?.message || 'none'}): ${cliRun.stderr || cliRun.stdout}`
  );

  assert.equal(fs.existsSync(DEFAULT_REPORT_JSON_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_MATRIX_MD_PATH), true);
  assert.equal(fs.existsSync(DEFAULT_BLOCKERS_MD_PATH), true);

  const rawJson = fs.readFileSync(DEFAULT_REPORT_JSON_PATH, 'utf8');
  const report = JSON.parse(rawJson);

  assert.equal(report.contractVersion, CONTRACT_VERSION);
  assert.equal(report.workPackage, 'WP-05-09');
  assert.equal(typeof report.generatedAtUtc, 'string');
  assert.ok(!Number.isNaN(Date.parse(report.generatedAtUtc)));

  // Verify all 9 canonical matrix dimensions exist in exact order
  assert.equal(report.matrix.length, 9);
  assert.deepEqual(
    report.matrix.map((m) => m.id),
    RELEASE_MATRIX_DIMENSIONS.map((d) => d.id)
  );

  for (const entry of report.matrix) {
    assert.ok(
      ['PASS', 'FAIL', 'NOT_RUN', 'BLOCKED'].includes(entry.status),
      `Invalid status "${entry.status}" on dimension "${entry.id}"`
    );
  }

  // Verify I5 serial activation stages are included
  assert.equal(report.i5SerialFeatureActivationPlan.length, 7);
  assert.equal(I5_SERIAL_FEATURE_ACTIVATION_STAGES[0].stageId, 'tier0_core_baseline');
  assert.equal(
    I5_SERIAL_FEATURE_ACTIVATION_STAGES[I5_SERIAL_FEATURE_ACTIVATION_STAGES.length - 1].stageId,
    'experimental_multiplayer'
  );
});

test('T(05-09).2 Honesty Redlines: Safari & macOS WKWebView strictly NOT_RUN/BLOCKED on Linux, gpuMeasured === false, and --strict-release-gate blocks final release', () => {
  const report = JSON.parse(fs.readFileSync(DEFAULT_REPORT_JSON_PATH, 'utf8'));
  const byId = Object.fromEntries(report.matrix.map((m) => [m.id, m]));

  // 1. Hardware WebGL2 GPU timer honesty redline
  assert.equal(report.gpuMeasured, false, 'Headless container MUST report gpuMeasured === false');
  assert.equal(report.performanceBenchmarks.gpuMeasured, false);
  assert.equal(report.performanceBenchmarks.gpuTimeMs, null);

  // 2. Apple Safari & macOS WKWebView honesty redline on Linux container
  if (os.platform() !== 'darwin') {
    for (const appleDimId of ['safari', 'macos_wkwebview']) {
      const dim = byId[appleDimId];
      assert.ok(dim, `Missing "${appleDimId}" in matrix`);
      assert.notEqual(
        dim.status,
        'PASS',
        `HONESTY VIOLATION: "${appleDimId}" MUST NEVER be marked PASS on non-macOS host (${os.platform()})!`
      );
      assert.ok(
        dim.status === 'NOT_RUN' || dim.status === 'BLOCKED',
        `Expected "${appleDimId}" to be NOT_RUN or BLOCKED, got "${dim.status}"`
      );
      assert.ok(typeof dim.blockerCode === 'string' && dim.blockerCode.length > 0);
      assert.ok(
        Array.isArray(dim.manualVerificationChecklist) &&
          dim.manualVerificationChecklist.length >= 4
      );
    }

    assert.equal(report.releaseReadiness, 'BLOCKED_PENDING_HARDWARE_GATES');
    assert.ok(
      report.releaseBlockers.some((b) => b.dimensionId === 'safari'),
      'releaseBlockers must list safari'
    );
    assert.ok(
      report.releaseBlockers.some((b) => b.dimensionId === 'macos_wkwebview'),
      'releaseBlockers must list macos_wkwebview'
    );

    // Verify --strict-release-gate refuses to return exit code 0 while hardware gates are BLOCKED/NOT_RUN
    const strictRun = spawnSync(
      process.execPath,
      [RUNNER_CLI_PATH, '--no-write', '--strict-release-gate'],
      {
        cwd: REPO_ROOT,
        encoding: 'utf8',
        timeout: 240000,
      }
    );
    assert.equal(
      strictRun.error,
      undefined,
      `--strict-release-gate errored or timed out: ${strictRun.error?.message || strictRun.error}`
    );
    assert.ok(
      strictRun.status !== null && strictRun.status !== 0 && !strictRun.signal,
      `--strict-release-gate MUST exit non-zero cleanly without timeout/signal (got status=${strictRun.status}, signal=${strictRun.signal})`
    );
  }

  // 3. Direct unit check on EnvironmentProbe with explicit Linux override
  const linuxProbe = probeReleaseEnvironment({
    overridePlatform: 'linux',
    overrideCapabilities: {
      hasSafariRuntime: false,
      hasMacOsWkWebViewRuntime: false,
      hasHardwareWebGl2Gpu: false,
    },
  });
  assert.equal(evaluateApplePlatformGate('safari', linuxProbe).status, 'BLOCKED');
  assert.equal(evaluateApplePlatformGate('macos_wkwebview', linuxProbe).status, 'BLOCKED');
});

test('T(05-09).3 Executable Dimensions All Genuine PASS: Core Journey, 3 Viewports, V1-V19 Save Matrix, and 60-Minute Soak Zero-Leak Audit', async () => {
  const report = JSON.parse(fs.readFileSync(DEFAULT_REPORT_JSON_PATH, 'utf8'));
  const byId = Object.fromEntries(report.matrix.map((m) => [m.id, m]));

  // All 6 locally executable dimensions MUST pass with 0 failures
  const requiredLocalPassIds = [
    'chrome_chromium',
    'viewport_1280x800',
    'viewport_1440x900_retina',
    'viewport_1920x1080',
    'legacy_saves_v1_v19',
    'long_run_soak_60m',
  ];

  for (const id of requiredLocalPassIds) {
    assert.equal(
      byId[id]?.status,
      'PASS',
      `Expected executable dimension "${id}" to PASS, got "${byId[id]?.status}"`
    );
  }
  assert.equal(report.summary.failedCount, 0);

  // Multiplayer dimension must honestly reflect four-client.mjs availability
  const fourClientExists = fs.existsSync(
    path.join(REPO_ROOT, 'scripts', 'network', 'four-client.mjs')
  );
  if (!fourClientExists) {
    assert.equal(byId.multiplayer_four_client.status, 'NOT_RUN');
  } else {
    assert.ok(['PASS', 'BLOCKED'].includes(byId.multiplayer_four_client.status));
  }
  assert.equal(byId.multiplayer_four_client.contractHonestyAuditPassed, true);
  assert.equal(byId.multiplayer_four_client.experimentalDefaultDisabled, true);

  // Verify V1-V19 Save Migration report details
  assert.equal(report.saveMigrationAudit.ok, true);
  assert.equal(report.saveMigrationAudit.passedPositiveSamples, 10);
  assert.equal(report.saveMigrationAudit.passedNegativeSamples, 4);
  assert.equal(report.saveMigrationAudit.zeroGoldAndEmptyInventoryVerified, true);
  assert.equal(report.saveMigrationAudit.conflictBackupVerified, true);
  assert.equal(report.saveMigrationAudit.futureVersionReadOnlyRejectionVerified, true);

  // Verify 60-minute Long-Run Soak metrics & 0 leaks
  assert.equal(report.longRunSoak.ok, true);
  assert.ok(report.longRunSoak.simulatedRealMinutes >= 60);
  assert.equal(report.longRunSoak.measuredFrames, 3600);
  assert.equal(report.longRunSoak.titleWorldTicks, 0);
  assert.equal(report.longRunSoak.leakAudit.zeroLeaksVerified, true);
  assert.equal(report.longRunSoak.leakAudit.totalLeakedHandles, 0);
  assert.ok(report.longRunSoak.performance.cpuFrameStats.p50Ms > 0);
  assert.ok(report.longRunSoak.performance.cpuFrameStats.p95Ms <= 16.7);
  assert.ok(report.longRunSoak.performance.cpuFrameStats.p99Ms <= 25.0);

  // Also test programmatic non-writing invocation with compact frame count
  const quickProgrammatic = await runReleaseQaMatrix({
    writeArtifacts: false,
    targetSimulatedMinutes: 60,
    soakCycles: 3,
    soakMeasuredFrames: 300,
    soakWarmupFrames: 20,
    retinaBenchFrames: 300,
  });
  assert.equal(quickProgrammatic.summary.failedCount, 0);
  assert.equal(quickProgrammatic.longRunSoak.leakAudit.totalLeakedHandles, 0);
});

test('T(05-09).4 Strict Text Hygiene Across All WP-05-09 Files (0 Unicode Emoji, 0 Spaced Middle-Dots)', () => {
  const wpFiles = [
    'scripts/release/EnvironmentProbe.mjs',
    'scripts/release/PerformancePercentileCollector.mjs',
    'scripts/release/SaveMigrationMatrixAuditor.mjs',
    'scripts/release/LongRunSoakHarness.mjs',
    'scripts/release/run-release-qa.mjs',
    'tests/release/fixtures/v1_to_v19_samples.json',
    'tests/release/release-journey.test.js',
    'docs/release/release-qa-report.json',
    'docs/release/RELEASE_QA_MATRIX.md',
    'docs/release/RELEASE_BLOCKERS_AND_GATES.md',
    'tests/wp/WP-05-09/release-qa-matrix.test.js',
  ];

  const handoffRel = 'docs/engineering/handoffs/WP-05-09.md';
  if (fs.existsSync(path.join(REPO_ROOT, handoffRel))) {
    wpFiles.push(handoffRel);
  }

  for (const rel of wpFiles) {
    const abs = path.join(REPO_ROOT, rel);
    assert.equal(fs.existsSync(abs), true, `Expected WP-05-09 file to exist: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    const hygiene = validateTextHygiene(content, rel);
    assert.equal(
      hygiene.ok,
      true,
      `Hygiene violation in ${rel}: ${JSON.stringify(hygiene.errors)}`
    );
    assert.equal(
      content.includes(' \u00b7 '),
      false,
      `Forbidden spaced middle-dot found in ${rel}`
    );
  }
});
