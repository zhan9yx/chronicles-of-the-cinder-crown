import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  captureBaselineSnapshot,
  compareSnapshots,
  evaluateHardGates,
  formatSnapshotReport,
  formatComparisonReport,
  runRenderBudgetProbe,
  runWarmLightPoolProbe,
  runDirtyShadowProbe,
  runHudLayoutProbe,
} from '../../../scripts/engineering/p0-baseline-benchmark.mjs';
import { scanModules } from '../../../scripts/engineering/scan-modules.mjs';
import { scanSourceForCopyAndIp } from '../../../scripts/engineering/check-copy-and-ip.mjs';
import { validateTextHygiene } from '../../../src/contracts/validators.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '../../..');
const BENCH_SCRIPT = path.join(REPO_ROOT, 'scripts/engineering/p0-baseline-benchmark.mjs');

function cloneSnapshot(snap) {
  return JSON.parse(JSON.stringify(snap));
}

function stripTransientFields(snap) {
  const c = cloneSnapshot(snap);
  delete c.git.capturedAtUtc;
  delete c.engine.warmLightPool.totalCpuMs;
  delete c.engine.warmLightPool.avgFrameUs;
  delete c.engine.warmLightPool.p50FrameUs;
  delete c.engine.warmLightPool.p95FrameUs;
  delete c.engine.warmLightPool.heapDeltaBytes;
  delete c.engine.dirtyShadow.totalCpuMs;
  delete c.engine.dirtyShadow.avgFrameUs;
  delete c.engine.dirtyShadow.p95FrameUs;
  return c;
}

// Capture one shared baseline snapshot in-process for deterministic & comparison tests
let cachedSnapshot = null;
async function getSharedSnapshot() {
  if (!cachedSnapshot) {
    cachedSnapshot = await captureBaselineSnapshot({
      root: REPO_ROOT,
      label: 'test-baseline',
      frames: 300,
      samplePerPack: 3,
    });
  }
  return cachedSnapshot;
}

test('L11-03: Deterministic snapshot generation captures all three tracks & cold-start fan-out', async () => {
  const snapA = await getSharedSnapshot();
  const snapB = await captureBaselineSnapshot({
    root: REPO_ROOT,
    label: 'test-baseline',
    frames: 300,
    samplePerPack: 3,
  });

  // Structural/numeric determinism across independent captures
  assert.deepEqual(stripTransientFields(snapA), stripTransientFields(snapB));

  // Hard gates pass cleanly on current baseline
  assert.equal(snapA.gates.ok, true, `Expected hard gates to pass: ${JSON.stringify(snapA.gates.failures)}`);

  // Git & route metadata
  assert.equal(snapA.schemaVersion, 1);
  assert.ok(snapA.git.shortHead && snapA.git.shortHead.length >= 7);
  assert.ok(typeof snapA.git.capturedAtUtc === 'string');
  assert.equal(snapA.route.seed, 'CINDER-7042-GORGE');
  assert.equal(snapA.route.frames, 300);
  assert.ok(snapA.route.cameraPath.length >= 4);

  // Contracts & packs (reusing check-contracts, validate-asset-packs, check-asset-craft)
  assert.equal(snapA.contracts.ok, true);
  assert.equal(snapA.contracts.contractVersion, 1);
  assert.ok(snapA.contracts.lockedFilesCount >= 19);
  assert.equal(snapA.contracts.verifiedFilesCount, snapA.contracts.lockedFilesCount);

  assert.equal(snapA.packs.validationOk, true);
  assert.ok(snapA.packs.manifestPackCount >= 100);
  assert.ok(snapA.packs.totalAssetEntries >= 2000);
  assert.equal(
    snapA.packs.craft.v2SculptedCount + snapA.packs.craft.v1LegacyCount,
    snapA.packs.craft.entriesSampled
  );

  // Module graph & cold-start audit
  assert.equal(snapA.modules.circularStaticSccCount, 0);
  assert.equal(snapA.modules.unresolvedImportCount, 0);
  assert.ok(snapA.modules.totalJsFiles >= 700);
  assert.ok(snapA.modules.coldStart.mainDirectStaticImportCount > 0);
  assert.ok(snapA.modules.coldStart.topDirectStaticFanOut.length >= 10);
  for (let i = 1; i < snapA.modules.coldStart.topDirectStaticFanOut.length; i += 1) {
    assert.ok(
      snapA.modules.coldStart.topDirectStaticFanOut[i - 1].transitiveBytes >=
        snapA.modules.coldStart.topDirectStaticFanOut[i].transitiveBytes,
      'topDirectStaticFanOut must be sorted descending by transitiveBytes'
    );
  }
  assert.equal(snapA.modules.coldStart.titleIsolation.importsMain, false);
  assert.equal(snapA.modules.coldStart.titleIsolation.importsWorldOrUi, false);
  assert.ok(snapA.modules.coldStart.titleIsolation.transitiveModules <= 5);

  // Headless engine probes
  assert.equal(snapA.engine.environment, 'node-cpu-only');
  assert.equal(snapA.engine.gpuMeasured, false);
  assert.equal(snapA.engine.renderBudget.allWithinPixelCeiling, true);
  assert.equal(snapA.engine.renderBudget.standard1440x900Retina2x.effectiveDpr, 1);
  assert.equal(snapA.engine.renderBudget.standard6016x3384Retina2x.pixelBudgetClamped, true);

  assert.equal(snapA.engine.warmLightPool.frames, 300);
  assert.equal(snapA.engine.warmLightPool.rankingStable, true);
  assert.equal(snapA.engine.warmLightPool.slotChanges, 0);
  assert.equal(snapA.engine.warmLightPool.sameBackingBuffers, true);
  assert.equal(snapA.engine.warmLightPool.warpClearsGain, true);
  assert.equal(snapA.engine.warmLightPool.daytimeClearsGain, true);
  assert.equal(snapA.engine.warmLightPool.coldFilterOk, true);

  assert.equal(snapA.engine.dirtyShadow.frames, 300);
  assert.equal(snapA.engine.dirtyShadow.stationaryCommits, 1);
  assert.equal(snapA.engine.dirtyShadow.stationarySkips, 299);
  assert.equal(snapA.engine.dirtyShadow.slowFrameCoalesceOk, true);
  assert.equal(snapA.engine.dirtyShadow.teleportImmediateOk, true);
  assert.equal(snapA.engine.dirtyShadow.resizeImmediateOk, true);
  assert.equal(snapA.engine.dirtyShadow.manualDirtyImmediateOk, true);

  assert.equal(snapA.engine.hudLayout.allWithinCaps, true);
  assert.equal(snapA.engine.hudLayout.totalOverlapCount, 0);
  assert.equal(snapA.engine.hudLayout.totalCenterOcclusionPx2, 0);
  for (const vpId of ['1280x800', '1440x900', '1920x1080']) {
    const vp = snapA.engine.hudLayout.viewports[vpId];
    assert.ok(vp, `Missing HUD viewport ${vpId}`);
    assert.ok(vp.exploration.unionCoveragePct <= 14);
    assert.ok(vp.combat.unionCoveragePct <= 22);
  }

  // Human report formatting sanity
  const reportText = formatSnapshotReport(snapA);
  assert.match(reportText, /ASTRA P0 THREE-TRACK BASELINE BENCHMARK \[PASS\]/);
  assert.match(reportText, /Top 10 Heaviest Static Direct Imports/);
});

test('L11-03: Standalone micro-probes uphold Astra P0 engine & HUD contracts', () => {
  const rb = runRenderBudgetProbe();
  assert.equal(rb.allWithinPixelCeiling, true);

  const wlp = runWarmLightPoolProbe(300);
  assert.equal(wlp.rankingStable, true);
  assert.equal(wlp.sameBackingBuffers, true);
  assert.equal(wlp.slotChanges, 0);

  const ds = runDirtyShadowProbe(300);
  assert.equal(ds.stationaryCommits, 1);
  assert.equal(ds.stationarySkips, 299);

  const hud = runHudLayoutProbe();
  assert.equal(hud.allWithinCaps, true);
  assert.equal(hud.creator1280x800Ok, true);
});

test('L11-03: Self-comparison passes with zero regressions and positive improvements are highlighted', async () => {
  const base = await getSharedSnapshot();
  const selfComp = compareSnapshots(base, cloneSnapshot(base));
  assert.equal(selfComp.ok, true);
  assert.equal(selfComp.hardRegressions.length, 0);
  assert.equal(selfComp.warnings.length, 0);
  const table = formatComparisonReport(selfComp);
  assert.match(table, /Verdict: PASS \(zero hard regressions\)/);

  // Synthetic Track C R1-R4 + P1 cold-start improvement scenario
  // Anchor from a pre-resculpt synthetic baseline so this assertion remains valid even after R1-R4 reaches 100% v2_sculpted.
  const preResculptBase = cloneSnapshot(base);
  preResculptBase.packs.craft.v2SculptedCount = 0;
  preResculptBase.packs.craft.v1LegacyCount = preResculptBase.packs.craft.entriesSampled;
  preResculptBase.packs.craft.v2SculptedPct = 0;
  preResculptBase.packs.craft.bakedAoCount = 0;
  preResculptBase.packs.craft.bakedAoPct = 0;
  preResculptBase.packs.craft.passingCraftCount = 0;

  const improved = cloneSnapshot(preResculptBase);
  improved.packs.craft.v2SculptedCount = 48;
  improved.packs.craft.v1LegacyCount = improved.packs.craft.entriesSampled - 48;
  improved.packs.craft.v2SculptedPct = Number(((48 / improved.packs.craft.entriesSampled) * 100).toFixed(2));
  improved.packs.craft.bakedAoCount = 48;
  improved.packs.craft.bakedAoPct = improved.packs.craft.v2SculptedPct;
  improved.packs.craft.passingCraftCount = 48;
  improved.modules.staticReachableFromMain = preResculptBase.modules.staticReachableFromMain - 40;
  improved.modules.staticReachableBytesFromMain = preResculptBase.modules.staticReachableBytesFromMain - 5_000_000;

  const impComp = compareSnapshots(preResculptBase, improved);
  assert.equal(impComp.ok, true);
  assert.equal(impComp.hardRegressions.length, 0);
  const impCodes = new Set(impComp.improvements.map((i) => i.code));
  assert.ok(impCodes.has('V2_SCULPTED_GAIN'));
  assert.ok(impCodes.has('BAKED_AO_GAIN'));
  assert.ok(impCodes.has('COLD_START_REDUCTION'));
  assert.match(formatComparisonReport(impComp), /IMPROVED/);
});

test('L11-03: Synthetic hard regressions fail both unit comparison and CLI with non-zero exit code', async () => {
  const base = await getSharedSnapshot();
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'l11-03-bench-'));

  try {
    // Prepare a baseline where v2_sculpted & bakedAO are > 0 so we can test v2_sculpted drop cleanly
    const richBase = cloneSnapshot(base);
    richBase.packs.craft.v2SculptedCount = 30;
    richBase.packs.craft.v1LegacyCount = richBase.packs.craft.entriesSampled - 30;
    richBase.packs.craft.v2SculptedPct = Number(((30 / richBase.packs.craft.entriesSampled) * 100).toFixed(2));
    richBase.packs.craft.bakedAoCount = 30;
    richBase.packs.craft.bakedAoPct = richBase.packs.craft.v2SculptedPct;

    const regressionCases = [
      {
        name: 'static cycle > 0',
        expectedCode: 'STATIC_CYCLE_DETECTED',
        mutate: (cur) => {
          cur.modules.circularStaticSccCount = 1;
        },
      },
      {
        name: 'unresolved import > 0',
        expectedCode: 'UNRESOLVED_IMPORT_DETECTED',
        mutate: (cur) => {
          cur.modules.unresolvedImportCount = 2;
        },
      },
      {
        name: 'HUD occlusion cap violation',
        expectedCode: 'HUD_OCCLUSION_CAP_VIOLATION',
        mutate: (cur) => {
          cur.engine.hudLayout.allWithinCaps = false;
          cur.engine.hudLayout.maxExploreCoveragePct = 17.5;
        },
      },
      {
        name: 'stationary shadow commits > 1',
        expectedCode: 'SHADOW_STATIONARY_COMMIT_REGRESSION',
        mutate: (cur) => {
          cur.engine.dirtyShadow.stationaryCommits = 4;
          cur.engine.dirtyShadow.stationarySkips = 296;
        },
      },
      {
        name: 'v2_sculpted count drop',
        expectedCode: 'V2_SCULPTED_DROP',
        mutate: (cur) => {
          cur.packs.craft.v2SculptedCount = 25;
          cur.packs.craft.v1LegacyCount = cur.packs.craft.entriesSampled - 25;
          cur.packs.craft.v2SculptedPct = Number(((25 / cur.packs.craft.entriesSampled) * 100).toFixed(2));
        },
      },
      {
        name: 'WarmLightPool ranking instability',
        expectedCode: 'WARM_LIGHT_POOL_INVARIANT_FAILED',
        mutate: (cur) => {
          cur.engine.warmLightPool.rankingStable = false;
          cur.engine.warmLightPool.slotChanges = 12;
        },
      },
    ];

    const richBasePath = path.join(tmpDir, 'rich-baseline.json');
    fs.writeFileSync(richBasePath, JSON.stringify(richBase, null, 2), 'utf8');

    for (const tc of regressionCases) {
      const regressed = cloneSnapshot(richBase);
      tc.mutate(regressed);
      regressed.gates = evaluateHardGates(regressed);

      const cmp = compareSnapshots(richBase, regressed);
      assert.equal(cmp.ok, false, `Expected regression failure for ${tc.name}`);
      assert.ok(
        cmp.hardRegressions.some((r) => r.code === tc.expectedCode),
        `Expected code ${tc.expectedCode} for ${tc.name}, got ${JSON.stringify(cmp.hardRegressions)}`
      );

      // Verify CLI exits non-zero (1) on synthetic regression
      const curPath = path.join(tmpDir, `reg-${tc.expectedCode}.json`);
      fs.writeFileSync(curPath, JSON.stringify(regressed, null, 2), 'utf8');
      const run = spawnSync(
        process.execPath,
        [BENCH_SCRIPT, '--compare', richBasePath, '--current', curPath],
        { cwd: REPO_ROOT, encoding: 'utf8' }
      );
      assert.equal(
        run.status,
        1,
        `CLI must exit 1 for ${tc.name} (got ${run.status})\nstdout:\n${run.stdout}\nstderr:\n${run.stderr}`
      );
      assert.match(run.stdout, new RegExp(tc.expectedCode));
      assert.match(run.stdout, /Verdict: FAIL/);
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('L11-03: CLI --out and live --compare self-comparison succeed with exit code 0', () => {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'l11-03-cli-'));
  const baselinePath = path.join(tmpDir, 'p0-baseline.json');

  try {
    const outStdout = execFileSync(
      process.execPath,
      [BENCH_SCRIPT, '--out', baselinePath, '--label', 'cli-baseline'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.ok(fs.existsSync(baselinePath), 'Expected --out to write baseline JSON file');
    assert.match(outStdout, /ASTRA P0 THREE-TRACK BASELINE BENCHMARK \[PASS\]/);

    const written = JSON.parse(fs.readFileSync(baselinePath, 'utf8'));
    assert.equal(written.label, 'cli-baseline');
    assert.equal(written.gates.ok, true);

    const cmpRun = spawnSync(
      process.execPath,
      [BENCH_SCRIPT, '--compare', baselinePath, '--label', 'cli-self-check'],
      { cwd: REPO_ROOT, encoding: 'utf8' }
    );
    assert.equal(
      cmpRun.status,
      0,
      `Live self-comparison CLI must exit 0 (got ${cmpRun.status})\nstderr:\n${cmpRun.stderr}`
    );
    assert.match(cmpRun.stdout, /P0 THREE-TRACK DELTA AUDIT/);
    assert.match(cmpRun.stdout, /Verdict: PASS \(zero hard regressions\)/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('L11-03: Text hygiene, copy/IP hygiene, and zero static module cycles', () => {
  const filesToCheck = [
    'scripts/engineering/p0-baseline-benchmark.mjs',
    'tests/wp/L11-03/p0-baseline-benchmark.test.js',
  ];

  for (const rel of filesToCheck) {
    const source = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    const hygiene = validateTextHygiene(source, rel);
    assert.equal(hygiene.ok, true, `Text hygiene failed for ${rel}: ${JSON.stringify(hygiene.errors)}`);
    const copyIssues = scanSourceForCopyAndIp(source, rel);
    assert.equal(copyIssues.length, 0, `Copy/IP issues in ${rel}: ${JSON.stringify(copyIssues)}`);
  }

  const inv = scanModules({ root: REPO_ROOT });
  assert.equal(inv.summary.circularStaticSccCount, 0);
  assert.equal(inv.summary.unresolvedImportCount, 0);
});
