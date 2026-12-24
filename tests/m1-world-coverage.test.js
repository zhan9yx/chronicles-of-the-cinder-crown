import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { bakeCatalogBundle } from '../scripts/export/bake-catalog.mjs';
import { parseBatchSpec, sliceBatch } from '../scripts/export/world-bake/batch.mjs';
import { VALID_WORLD_BAKE_ROUTES } from '../scripts/export/world-bake/routes.mjs';
import {
  buildWorldCoverageReport,
  formatHumanCoverageSummary,
} from '../scripts/engineering/check-world-coverage.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const REGISTRY_PATH = path.join(REPO_ROOT, 'godot', 'data', 'full_catalog_registry.json');
const BAKER_CLI = path.join(REPO_ROOT, 'scripts', 'export', 'bake-catalog.mjs');
const COVERAGE_CLI = path.join(REPO_ROOT, 'scripts', 'engineering', 'check-world-coverage.mjs');

const readJson = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const registry = readJson(REGISTRY_PATH);

function makeTempDir(t, prefix = 'm1-world-coverage-') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  return dir;
}

test('5-stage full-catalog coverage sums exactly to 2,934 across all 11 routes', (t) => {
  const emptyCatalogDir = makeTempDir(t);
  const report = buildWorldCoverageReport({ registry, catalogDir: emptyCatalogDir });

  assert.equal(report.ok, true);
  assert.equal(report.complete, false);
  assert.deepEqual(report.errors, []);
  assert.equal(report.entries.length, 2934);
  assert.equal(report.stages.total, 2934);
  assert.equal(report.stages.registered, 2934);
  assert.equal(report.stages.reviewed, 2674);
  assert.equal(report.stages.worldPoolPresent, 2934);
  assert.equal(report.stages.consumptionContractReady, 2934);
  // In an empty catalog dir: 90 landform_recipe + 149 non-physical + 4 calibration_only = 243
  assert.equal(report.stages.compiled, 243);
  assert.equal(report.stages.runtime_resolvable, 243);
  assert.equal(report.stages.composed_or_consumed, 243);

  const expectedRoutes = {
    world_glb: 2691,
    landform_recipe: 90,
    layout: 5,
    polity_ui: 9,
    weather_fx: 18,
    water_weather_fx: 24,
    story_data: 72,
    avatar_expression: 17,
    wardrobe_ui: 4,
    calibration_only: 4,
  };
  for (const route of Object.keys(report.byRoute)) {
    assert.ok(VALID_WORLD_BAKE_ROUTES.includes(route), `unexpected route ${route}`);
  }
  assert.deepEqual(Object.keys(report.byRoute).sort(), Object.keys(expectedRoutes).sort());
  assert.equal(report.byRoute.quality_blocked?.total ?? 0, 0);
  let routeSum = 0;
  for (const [route, expectedTotal] of Object.entries(expectedRoutes)) {
    assert.equal(report.byRoute[route].total, expectedTotal, `route ${route} total mismatch`);
    routeSum += report.byRoute[route].total;
  }
  assert.equal(routeSum, 2934);

  const consumptionSum = Object.values(report.byConsumptionPath).reduce((acc, row) => acc + row.total, 0);
  assert.equal(consumptionSum, 2934);
  assert.equal(report.byConsumptionPath.calibration_exempt.total, 4);
  assert.equal(report.byConsumptionPath.quality_blocked?.total ?? 0, 0);
  assert.equal(report.byConsumptionPath.armory_equip.total, 190);
  assert.equal(report.byConsumptionPath.wardrobe_runtime.total, 287);
  assert.equal(report.byConsumptionPath.dining_recipe.total, 182);

  // Strict mode fails when pending bakes/reviews/blocked entries remain
  const strictReport = buildWorldCoverageReport({ registry, catalogDir: emptyCatalogDir, strict: true });
  assert.equal(strictReport.ok, false);
  assert.equal(strictReport.complete, false);

  // Human summary has no spaced middots or emoji
  const human = formatHumanCoverageSummary(report);
  assert.ok(human.includes('2934 assets'));
  assert.equal(human.includes(' \u00b7 '), false);
});

test('bake-catalog.mjs --dry-run --missing and --batch K/M partition unbaked world_glb entries deterministically', async (t) => {
  const emptyDir = makeTempDir(t);
  const fullMissing = await bakeCatalogBundle({
    registry,
    outDir: emptyDir,
    missing: true,
    dryRun: true,
    quiet: true,
  });
  assert.equal(fullMissing.ok, true);
  assert.equal(fullMissing.missingMode, true);
  assert.equal(fullMissing.eligibleCount, 2691);
  assert.equal(fullMissing.totalPendingBeforeSlice, 2691);
  assert.equal(fullMissing.pendingCount, 2691);
  assert.equal(fullMissing.pendingIds.length, 2691);
  assert.deepEqual(fullMissing.missingIds, []);

  // 4-way batch partition must be disjoint and sum to 2,691
  const seen = new Set();
  for (let k = 1; k <= 4; k += 1) {
    const part = await bakeCatalogBundle({
      registry,
      outDir: emptyDir,
      missing: true,
      batch: `${k}/4`,
      dryRun: true,
      quiet: true,
    });
    assert.equal(part.ok, true);
    assert.equal(part.totalPendingBeforeSlice, 2691);
    assert.equal(part.batch.index, k);
    assert.equal(part.batch.total, 4);
    for (const id of part.pendingIds) {
      assert.equal(seen.has(id), false, `duplicate id ${id} across batch ${k}/4`);
      seen.add(id);
    }
  }
  assert.equal(seen.size, 2691);

  // CLI --missing --dry-run --batch 1/4 --limit 5
  const cliOut = execFileSync(
    process.execPath,
    [BAKER_CLI, '--missing', '--dry-run', '--batch', '1/4', '--limit', '5', '--out', emptyDir, '--quiet'],
    { cwd: REPO_ROOT, encoding: 'utf8' },
  );
  const cliJson = JSON.parse(cliOut);
  assert.equal(cliJson.ok, true);
  assert.equal(cliJson.missingMode, true);
  assert.equal(cliJson.totalPendingBeforeSlice, 2691);
  assert.equal(cliJson.pendingCount, 5);
  assert.equal(cliJson.pendingIds.length, 5);

  // Invalid batch specs fail cleanly
  assert.throws(() => parseBatchSpec('0/4'), /Invalid --batch/);
  assert.throws(() => parseBatchSpec('5/4'), /Invalid --batch/);
  assert.throws(() => parseBatchSpec('abc'), /Invalid --batch/);
  assert.deepEqual(sliceBatch([1, 2, 3, 4, 5], '1/2'), [1, 2, 3]);
  assert.deepEqual(sliceBatch([1, 2, 3, 4, 5], '2/2'), [4, 5]);
});

test('incremental --missing --limit 2 bakes real GLBs to temp dir and updates 5-stage coverage + warm skip', async (t) => {
  const outDir = makeTempDir(t);
  const baked = await bakeCatalogBundle({
    registry,
    outDir,
    ids: ['pi_item_lantern_small', 'pi_item_wooden_bucket'],
    missing: true,
    worldMetadata: true,
    quiet: true,
  });
  assert.equal(baked.ok, true);
  assert.equal(baked.exportedCount, 2);
  assert.equal(baked.failedCount, 0);
  assert.equal(fs.existsSync(path.join(outDir, 'pi_item_lantern_small.glb')), true);
  assert.equal(fs.existsSync(path.join(outDir, 'pi_item_lantern_small.meta.json')), true);
  assert.equal(fs.existsSync(path.join(outDir, 'pi_item_wooden_bucket.glb')), true);
  assert.equal(fs.existsSync(path.join(outDir, 'pi_item_wooden_bucket.meta.json')), true);
  assert.equal(fs.existsSync(path.join(outDir, 'catalog_manifest.json')), true);
  assert.equal(fs.existsSync(path.join(outDir, '.bake_cache.json')), true);

  // Follow-up --missing --dry-run skips the 2 baked entries and leaves 2,689 pending
  const afterDry = await bakeCatalogBundle({
    registry,
    outDir,
    missing: true,
    dryRun: true,
    quiet: true,
  });
  assert.equal(afterDry.ok, true);
  assert.equal(afterDry.skippedCount, 2);
  assert.equal(afterDry.pendingCount, 2689);
  assert.equal(afterDry.pendingIds.includes('pi_item_lantern_small'), false);
  assert.equal(afterDry.pendingIds.includes('pi_item_wooden_bucket'), false);

  // 5-stage coverage reflects the 2 newly compiled + runtime_resolvable + composed_or_consumed assets
  const cov = buildWorldCoverageReport({ registry, catalogDir: outDir });
  assert.equal(cov.ok, true);
  assert.equal(cov.stages.compiled, 245);
  assert.equal(cov.stages.runtime_resolvable, 245);
  assert.equal(cov.stages.composed_or_consumed, 245);
  assert.equal(cov.byRoute.world_glb.compiled, 2);
  const lantern = cov.entries.find(e => e.assetId === 'pi_item_lantern_small');
  assert.equal(lantern.stages.compiled, true);
  assert.equal(lantern.stages.runtime_resolvable, true);
  assert.equal(lantern.stages.composed_or_consumed, true);
  assert.equal(lantern.cacheVerified, true);
});

test('broken-route and invalid-path negative tests fail cleanly even without --strict', (t) => {
  const emptyDir = makeTempDir(t);
  const badRouteRegistry = {
    ...registry,
    entries: registry.entries.map((entry, idx) =>
      idx === 0 ? { ...entry, worldBakeRoute: 'broken_unknown_route' } : entry,
    ),
  };
  const badRouteReport = buildWorldCoverageReport({ registry: badRouteRegistry, catalogDir: emptyDir });
  assert.equal(badRouteReport.ok, false);
  assert.ok(badRouteReport.errors.some(err => err.includes('invalid or unmapped route')));
  assert.equal(badRouteReport.stages.registered, 2933);

  // CLI --out writes valid deterministic JSON and exits non-zero on broken route
  const badRegistryFile = path.join(emptyDir, 'bad_registry.json');
  const outReportFile = path.join(emptyDir, 'coverage_report.json');
  fs.writeFileSync(badRegistryFile, JSON.stringify(badRouteRegistry), 'utf8');
  let exitCode = 0;
  try {
    execFileSync(
      process.execPath,
      [COVERAGE_CLI, '--registry', badRegistryFile, '--catalog-dir', emptyDir, '--out', outReportFile],
      { cwd: REPO_ROOT, encoding: 'utf8', stdio: 'pipe' },
    );
  } catch (err) {
    exitCode = err.status;
  }
  assert.equal(exitCode, 1);
  assert.equal(fs.existsSync(outReportFile), true);
  const written = readJson(outReportFile);
  assert.equal(written.ok, false);
  assert.ok(written.errors.length > 0);
});

test('touched M1-09 scripts contain zero spaced middots', () => {
  const touched = [
    'scripts/engineering/check-world-coverage.mjs',
    'scripts/export/bake-catalog.mjs',
    'scripts/export/world-bake/routes.mjs',
    'scripts/export/world-bake/artifacts.mjs',
    'scripts/export/world-bake/batch.mjs',
    'tests/m1-world-coverage.test.js',
  ];
  for (const rel of touched) {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(content.includes(' \u00b7 '), false, `${rel} contains spaced middot`);
  }
});
