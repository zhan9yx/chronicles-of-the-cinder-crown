import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { checkGameCompletion } from '../../scripts/engineering/check-game-completion.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const readText = rel => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = rel => JSON.parse(readText(rel));

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function runNodeJson(scriptRel, args = []) {
  const stdout = execFileSync(process.execPath, [path.join(REPO_ROOT, scriptRel), ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 16 * 1024 * 1024,
  });
  return JSON.parse(stdout);
}

test('content_manifest.v1.json matches live game completion ledger under --strict', async () => {
  const raw = readText('data/delivery/content_manifest.v1.json');
  assert.equal(SPACED_MIDDOT_RE.test(raw), false, 'manifest must contain zero spaced middots');
  assert.equal(EMOJI_RE.test(raw), false, 'manifest must contain zero emoji');

  const manifest = JSON.parse(raw);
  assert.equal(manifest.schemaVersion, 1);

  const report = await checkGameCompletion(manifest);
  assert.equal(report.ok, true, `checkGameCompletion errors: ${JSON.stringify(report.errors)}`);
  assert.deepEqual(report.errors, []);

  assert.equal(report.counts.areaKm2, 315);
  assert.equal(report.counts.capitals, 5);
  assert.equal(report.counts.anchoredTowns, 9);
  assert.equal(report.counts.macroLandformFamilies, 7);
  assert.equal(report.counts.combatArchetypes, 8);
  assert.equal(report.counts.combatModes, 2);
  assert.ok(report.counts.quests >= 66, `expected >= 66 graph quests, got ${report.counts.quests}`);
  assert.ok(report.counts.worldEndings >= 3, `expected >= 3 world endings, got ${report.counts.worldEndings}`);
  assert.equal(report.counts.reviewedTags, report.counts.catalogEntries);
  assert.equal(report.worldCoverage.registered, report.counts.catalogEntries);
  assert.equal(report.worldCoverage.reviewed, report.counts.catalogEntries);

  const cliReport = runNodeJson('scripts/engineering/check-game-completion.mjs', ['--strict', '--json']);
  assert.equal(cliReport.ok, true);
  assert.deepEqual(cliReport.errors, []);
  assert.deepEqual(cliReport.counts, report.counts);
});

test('check-world-semantics.mjs passes strictly with zero violations across all 3,092 assets', () => {
  const report = runNodeJson('scripts/engineering/check-world-semantics.mjs', ['--strict', '--json']);
  assert.equal(report.ok, true);
  assert.equal(report.strict, true);
  assert.equal(report.totalScanned, 3092);
  assert.equal(report.affectedAssetCount, 0);
  assert.equal(report.errorAssetCount, 0);
  assert.equal(report.violationCount, 0);
  assert.equal(report.errorCount, 0);
  assert.equal(report.warningCount, 0);
  assert.deepEqual(report.violations, []);
});

test('wardrobe index, runtime admission, and cloth motion verdicts stay intact with schemaFailedWearables === 0', () => {
  const registry = readJson('godot/data/full_catalog_registry.json');
  const wardrobeIndex = readJson('godot/data/wardrobe_index_v1.json');
  const wardrobeRuntime = readJson('godot/data/wardrobe_runtime_v1.json');
  const clothVerdicts = readJson('godot/scripts/wardrobe_motion/cloth_motion_verdicts_v1.json');

  const garmentIds = registry.entries
    .filter(entry => entry.category === 'garment')
    .map(entry => entry.id)
    .sort();
  assert.equal(garmentIds.length, 287);

  assert.equal(wardrobeIndex.summary.schemaFailedWearables, 0);
  assert.equal(wardrobeIndex.summary.byStatus.schema_failed, 0);
  assert.equal(wardrobeIndex.summary.wearableBuilds, garmentIds.length);
  assert.equal(wardrobeIndex.summary.standaloneBuilds, 17);

  const indexedIds = wardrobeIndex.wearables.map(item => item.id).sort();
  const runtimeIds = Object.keys(wardrobeRuntime.items).sort();
  assert.deepEqual(indexedIds, garmentIds);
  assert.deepEqual(runtimeIds, garmentIds);

  const raceIds = Object.keys(wardrobeRuntime.races).sort();
  assert.deepEqual(wardrobeIndex.races.map(r => r.id).sort(), raceIds);
  assert.equal(raceIds.length, 17);

  let measuredPairs = 0;
  for (const item of wardrobeIndex.wearables) {
    assert.equal(item.schema.status, 'passed', `${item.id}: schema must pass`);
    assert.deepEqual(
      item.compatibility.map(row => row.raceId).sort(),
      raceIds,
      `${item.id}: expected compatibility rows for all 17 races`
    );
    measuredPairs += item.compatibility.length;
  }
  assert.equal(measuredPairs, wardrobeIndex.summary.measuredPairs);

  const allowedFitStatuses = new Set([
    'native_fit',
    'adapted_fit',
    'verified_layered_fit',
    'native_fit_separated_head_feature',
  ]);
  let admittedItems = 0;
  let admittedPairs = 0;
  for (const [id, item] of Object.entries(wardrobeRuntime.items)) {
    const pairEntries = Object.entries(item.pairs);
    let itemHasAdmitted = false;
    for (const [raceId, pair] of pairEntries) {
      assert.ok(Object.hasOwn(wardrobeRuntime.races, raceId), `${id}: unknown race ${raceId}`);
      assert.equal(typeof pair.ok, 'boolean');
      if (pair.ok) {
        assert.ok(allowedFitStatuses.has(pair.status), `${id}/${raceId}: unexpected fit status ${pair.status}`);
        admittedPairs++;
        itemHasAdmitted = true;
      } else {
        assert.ok(typeof pair.reason === 'string' && pair.reason.length > 0, `${id}/${raceId}: missing reject reason`);
      }
    }
    if (itemHasAdmitted) admittedItems++;
  }
  assert.ok(admittedItems >= 150, `expected >= 150 admitted wearable items, got ${admittedItems}`);
  assert.ok(admittedPairs >= 1500, `expected >= 1500 admitted wearable pairs, got ${admittedPairs}`);

  for (const [id, row] of Object.entries(clothVerdicts.items)) {
    assert.ok(Object.hasOwn(wardrobeRuntime.items, id), `unknown cape verdict item ${id}`);
    const passed = row.verified_races;
    const failed = Object.keys(row.fail);
    const seen = [...passed, ...failed];
    assert.equal(new Set(seen).size, seen.length, `${id}: overlapping verified/failed races`);
    for (const raceId of seen) {
      assert.ok(Object.hasOwn(wardrobeRuntime.races, raceId), `${id}: unknown verdict race ${raceId}`);
    }
    const expected = !seen.length
      ? 'motion_unevaluated'
      : !failed.length
        ? 'motion_verified_pass'
        : !passed.length
          ? 'motion_clip_fail'
          : 'motion_partial_pass';
    assert.equal(row.verdict, expected, `${id}: stale cape motion verdict`);
  }
});

test('single-version naming gate passes with zero errors and zero pending dual-variant merges', () => {
  const pending = readJson('data/asset_standards/single_version_merge_traits_pending.json');
  assert.deepEqual(pending.mergeTraitsPending, []);

  const report = runNodeJson('scripts/engineering/check-single-version-naming.mjs', ['--json']);
  assert.equal(report.ok, true, `naming errors: ${JSON.stringify(report.errors)}`);
  assert.equal(report.errorCount, 0);
  assert.equal(report.allowlistedPendingDualCount, 0);
  assert.equal(report.allowlistedPendingDualExpected, 0);
  const registry = readJson('godot/data/full_catalog_registry.json');
  const expansion = readJson('godot/data/wave_expansion_biome_catalog_v1.json');
  const expectedTotal = registry.totalEntries + Object.keys(expansion.assets || {}).length;
  assert.equal(report.totalEntries, expectedTotal);
  assert.deepEqual(report.errors, []);
});
