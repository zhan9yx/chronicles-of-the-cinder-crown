import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { buildLiveInventory, verifyQuestGraph } from '../scripts/engineering/check-game-completion.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const cli = path.join(root, 'scripts/engineering/check-game-completion.mjs');
const manifest = JSON.parse(readFileSync(path.join(root, 'data/delivery/content_manifest.v1.json'), 'utf8'));
const { questsAndStorylines: story, catalogAndWardrobeAccounting: catalog } = manifest;
const run = (...args) => spawnSync(process.execPath, [cli, ...args], { cwd: tmpdir(), encoding: 'utf8' });

function quest(ledger, id) {
  const row = ledger.questsAndStorylines.quests.find(entry => entry.id === id);
  assert.ok(row, id);
  return row;
}

function checkRejected(t, mutate, pattern) {
  const dir = mkdtempSync(path.join(tmpdir(), 'dod-game-completion-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const variant = structuredClone(manifest);
  mutate(variant);
  const file = path.join(dir, 'manifest.json');
  writeFileSync(file, JSON.stringify(variant));
  const result = run('--strict', '--json', '--manifest', file);
  assert.equal(result.status, 1, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.ok, false);
  assert.equal(report.releaseReady, false);
  assert.match(report.errors.join('\n'), pattern);
}

test('v1 ledger matches the real inventory and has resolvable source and test paths', async () => {
  const live = await buildLiveInventory();
  assert.deepEqual(manifest, live.manifest);
  assert.equal(manifest.schemaVersion, 1);
  assert.equal(manifest.workPackage, 'M3-14');
  const { capitals, anchoredTowns, macroLandformFamilies, areaKm2 } = manifest.regionsAndSettlements;
  assert.deepEqual([capitals.length, anchoredTowns.length, macroLandformFamilies.length, areaKm2], [5, 9, 7, 315]);
  assert.equal(story.packs.length, 12);
  assert.equal(manifest.combatArchetypesAndEncounters.archetypes.length, 8);
  assert.deepEqual(manifest.combatArchetypesAndEncounters.modes, ['real_time', 'tactical_turns']);
  for (const row of [...story.quests, ...story.legacyOffers]) {
    assert.equal(typeof row.id, 'string');
    assert.equal(typeof row.kind, 'string');
    assert.equal(typeof row.reachabilityVerified, 'boolean');
    for (const field of ['region', 'prerequisites', 'actors', 'rewards', 'branchesAndEndings']) {
      assert.ok(Array.isArray(row[field]), row.id + ' ' + field);
    }
    if (row.reachabilityVerified) assert.ok(row.branchesAndEndings.some(outcome => outcome.type === 'ending'), row.id);
  }
  assert.equal(story.legacyOffers.length, 0, 'all 7 legacy NPC offers are migrated into authoritative graph quests');
  for (const migratedId of [
    'quest_hydro_quench_sample',
    'quest_sluice_waterwheel_test',
    'quest_harbor_customs_manifest',
    'quest_frontier_wilds_bounty',
    'quest_harbor_night_lanterns',
    'quest_market_patrol_report',
    'quest_citadel_beacon_check',
  ]) {
    const row = quest(manifest, migratedId);
    assert.equal(row.reachabilityVerified, true, migratedId);
    assert.ok(row.branchesAndEndings.filter(outcome => outcome.type === 'ending').length >= 2, migratedId);
    assert.ok(row.branchesAndEndings.some(outcome => outcome.type === 'failure'), migratedId);
  }
  assert.deepEqual([catalog.totalEntries, catalog.reviewedTags, catalog.creatures, catalog.garments], [3092, 3092, 408, 287]);
  assert.equal(catalog.wardrobe.admittedItems + catalog.wardrobe.noRuntimeAdmission.length, 287);
  assert.deepEqual(manifest.economyAndProgression.trophies.recipesByKind, { armor: 32, dish: 10, weapon: 64 });
});

test('strict JSON passes from another working directory and reports release evidence gaps', () => {
  const result = run('--strict', '--json');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(result.stderr, '');
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.errors, []);
  assert.equal(report.ok, true);
  assert.equal(report.releaseReady, false);
  assert.ok(report.references.declarations >= report.references.uniqueFiles && report.references.uniqueFiles > 0);
  assert.equal(report.counts.quests, story.quests.length);
  assert.equal(report.counts.reachableEndings, story.quests.flatMap(row =>
    row.branchesAndEndings.filter(ending => ending.type === 'ending')).length);
  assert.equal(report.counts.worldEndings, 3);
  assert.equal(report.worldCoverage.registered, catalog.totalEntries);
  assert.equal(report.worldCoverage.reviewed, catalog.reviewedTags);
  assert.ok(report.worldCoverage.composed_or_consumed <= report.worldCoverage.runtime_resolvable);
  assert.ok(report.worldCoverage.runtime_resolvable <= report.worldCoverage.compiled);
  const gaps = new Set(report.openGaps.map(gap => gap.area));
  assert.equal(gaps.has('desktop_quest_playthrough'), false, 'desktop_quest_playthrough is closed by 73/73 desktop E2E receipts');
  assert.equal(gaps.has('legacy_quest_offers'), false, 'legacy_quest_offers is closed by M4-05C 7/7 authoritative NPC quest graph migration');
  for (const area of ['cloud_deep_polish', 'wardrobe_clearance']) {
    assert.ok(gaps.has(area), area);
  }
});

test('strict summary prints coverage and open trackers', () => {
  const result = run('--strict', '--summary');
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.match(result.stdout, /ledger PASS \| releaseReady=false \| errors=0/);
  assert.match(result.stdout, /World stages: 3092 registered, 3092 reviewed/);
  assert.match(result.stdout, /Open cloud_deep_polish:/);
});

test('strict rejects a missing quest prerequisite', t => {
  checkRejected(t, variant => {
    quest(variant, 'q_main_02_harbor_convoy').prerequisites.push({ questId: 'missing_quest' });
  }, /broken prerequisite missing_quest/);
});

test('strict rejects an orphan dependency cycle between real quest IDs', t => {
  checkRejected(t, variant => {
    quest(variant, 'q_main_01_cinder_ledger').prerequisites.push({ questId: 'q_main_02_harbor_convoy' });
  }, /unreachable quest.*cyclic/);
});

test('strict rejects an ending without a path from the live start', t => {
  checkRejected(t, variant => {
    const finale = quest(variant, 'q_main_03_crown_reckoning');
    finale.branchesAndEndings[0].id = 'end_smuggler_recovered';
  }, /declared endings vs. reachable terminal stages/);
});

test('strict rejects a hook and an ending that require mutually exclusive outcomes', t => {
  checkRejected(t, variant => {
    const child = quest(variant, 'reef_warrant');
    const sibling = quest(variant, 'reef_white_wake');
    child.afterHook = sibling.afterHook;
  }, /reef_warrant: unreachable quest.*incompatible/);
});

test('strict rejects nonexistent source and test files', t => {
  checkRejected(t, variant => {
    const row = quest(variant, 'q_main_01_cinder_ledger');
    row.sourceFile = 'rust/seed_core/src/no_such_quest.rs';
    row.testRef = 'tests/no_such_quest.test.js';
  }, /missing sourceFile[^\n]+\n[^\n]+missing testRef/);
});

test('strict rejects a missing combat archetype', t => {
  checkRejected(t, variant => {
    variant.combatArchetypesAndEncounters.archetypes.pop();
  }, /combatArchetypesAndEncounters\.archetypes\.apex_boss: missing from ledger/);
});

test('strict rejects stale counts and missing frozen geography', t => {
  checkRejected(t, variant => {
    variant.catalogAndWardrobeAccounting.reviewedTags--;
    variant.regionsAndSettlements.capitals.shift();
    variant.regionsAndSettlements.macroLandformFamilies.pop();
  }, /capitals\.pilot_port_hydro_megacity: missing from ledger[\s\S]*macroLandformFamilies\.hydrothermal: missing from ledger[\s\S]*reviewedTags: differs from live source/);
});

test('live graph traversal rejects disconnected endings and branches trapped in a loop', async () => {
  const { graphs } = await buildLiveInventory();
  const base = graphs[1].find(({ row }) => row.id === 'q_hydro_mill');
  const brokenEnding = structuredClone(base);
  brokenEnding.stages.find(stage => stage.id === brokenEnding.start).next.pop();
  assert.throws(() => verifyQuestGraph([brokenEnding]), /unreachable stage or ending/);

  const brokenLoop = structuredClone(base);
  brokenLoop.stages.find(stage => stage.id === brokenLoop.start).next.push('isolated_loop');
  brokenLoop.stages.push({ id: 'isolated_loop', next: ['isolated_loop'], ending: false });
  assert.throws(() => verifyQuestGraph([brokenLoop]), /dead-end stage isolated_loop/);
});
