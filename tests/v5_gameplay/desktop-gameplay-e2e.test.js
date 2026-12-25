import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { checkGameCompletion } from '../../scripts/engineering/check-game-completion.mjs';
import { writeAuthoredQuestPacksExport } from '../../scripts/export/export-quest-packs.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../', import.meta.url));
const E2E_GDSCRIPT_REL = 'godot/tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd';
const E2E_GDSCRIPT_ABS = path.join(REPO_ROOT, E2E_GDSCRIPT_REL);
const E2E_PACKS_GDSCRIPT_REL = 'godot/tests/v5_gameplay/headless_m4_05b_authored_quest_packs_e2e.gd';
const E2E_PACKS_GDSCRIPT_ABS = path.join(REPO_ROOT, E2E_PACKS_GDSCRIPT_REL);
const E2E_LEGACY_NPC_GDSCRIPT_REL = 'godot/tests/v5_gameplay/headless_m4_05c_legacy_npc_quests_e2e.gd';
const E2E_LEGACY_NPC_GDSCRIPT_ABS = path.join(REPO_ROOT, E2E_LEGACY_NPC_GDSCRIPT_REL);
const QUEST_PACKS_EXPORT_REL = 'godot/data/quest_packs_v1.json';
const QUEST_PACKS_EXPORT_ABS = path.join(REPO_ROOT, QUEST_PACKS_EXPORT_REL);
const LEGACY_NPC_EXPORT_REL = 'godot/data/legacy_npc_quests_v1.json';
const LEGACY_NPC_EXPORT_ABS = path.join(REPO_ROOT, LEGACY_NPC_EXPORT_REL);
const QUEST_PACKS_EXPORTER_REL = 'scripts/export/export-quest-packs.mjs';
const MANIFEST_ABS = path.join(REPO_ROOT, 'data/delivery/content_manifest.v1.json');

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function findNativeGdextLibrary() {
  const candidates = [
    'rust/target/debug/libseed_gdext.dylib',
    'rust/target/release/libseed_gdext.dylib',
    'rust/target/debug/libseed_gdext.so',
    'rust/target/release/libseed_gdext.so',
    'rust/target/debug/seed_gdext.dll',
    'rust/target/release/seed_gdext.dll',
  ];
  for (const rel of candidates) {
    const abs = path.join(REPO_ROOT, rel);
    if (fs.existsSync(abs)) return abs;
  }
  return null;
}

function hasGodotBinary() {
  const probe = spawnSync('godot', ['--version'], { encoding: 'utf8' });
  return probe.status === 0;
}

test('M4-05, M4-05B, and M4-05C desktop gameplay E2E suites, quest exports, and gameplay services satisfy hygiene and structural contracts', async () => {
  assert.ok(fs.existsSync(E2E_GDSCRIPT_ABS), `missing ${E2E_GDSCRIPT_REL}`);
  assert.equal(fs.existsSync(`${E2E_GDSCRIPT_ABS}.uid`), false, 'stray .uid file next to M4-05 E2E script');
  assert.ok(fs.existsSync(E2E_PACKS_GDSCRIPT_ABS), `missing ${E2E_PACKS_GDSCRIPT_REL}`);
  assert.equal(fs.existsSync(`${E2E_PACKS_GDSCRIPT_ABS}.uid`), false, 'stray .uid file next to M4-05B E2E script');
  assert.ok(fs.existsSync(E2E_LEGACY_NPC_GDSCRIPT_ABS), `missing ${E2E_LEGACY_NPC_GDSCRIPT_REL}`);
  assert.equal(fs.existsSync(`${E2E_LEGACY_NPC_GDSCRIPT_ABS}.uid`), false, 'stray .uid file next to M4-05C E2E script');
  assert.ok(fs.existsSync(QUEST_PACKS_EXPORT_ABS), `missing ${QUEST_PACKS_EXPORT_REL}`);
  assert.equal(fs.existsSync(`${QUEST_PACKS_EXPORT_ABS}.uid`), false, 'stray .uid file next to quest_packs_v1.json');
  assert.equal(fs.existsSync(`${QUEST_PACKS_EXPORT_ABS}.import`), false, 'stray .import file next to quest_packs_v1.json');
  assert.ok(fs.existsSync(LEGACY_NPC_EXPORT_ABS), `missing ${LEGACY_NPC_EXPORT_REL}`);
  assert.equal(fs.existsSync(`${LEGACY_NPC_EXPORT_ABS}.uid`), false, 'stray .uid file next to legacy_npc_quests_v1.json');
  assert.equal(fs.existsSync(`${LEGACY_NPC_EXPORT_ABS}.import`), false, 'stray .import file next to legacy_npc_quests_v1.json');

  const filesToAudit = [
    E2E_GDSCRIPT_REL,
    E2E_PACKS_GDSCRIPT_REL,
    E2E_LEGACY_NPC_GDSCRIPT_REL,
    QUEST_PACKS_EXPORTER_REL,
    QUEST_PACKS_EXPORT_REL,
    LEGACY_NPC_EXPORT_REL,
    'godot/scripts/seed_society_dialogue_director.gd',
    'godot/scripts/world_services/world_quest_service.gd',
    'godot/scripts/world_services/world_combat_service.gd',
    'godot/scripts/world_services/world_society_service.gd',
    'godot/scripts/world_services/world_save_service.gd',
  ];
  for (const rel of filesToAudit) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(SPACED_MIDDOT_RE.test(text), false, `${rel} must contain zero spaced middots`);
    assert.equal(EMOJI_RE.test(text), false, `${rel} must contain zero Unicode emoji`);
  }

  // Deterministic export check (running fresh export matches tracked godot/data/quest_packs_v1.json byte-for-byte)
  const exportCheck = await writeAuthoredQuestPacksExport({
    repoRoot: REPO_ROOT,
    outputPath: QUEST_PACKS_EXPORT_ABS,
    checkOnly: true,
  });
  assert.equal(exportCheck.ok, true);
  assert.equal(exportCheck.summary.pack_count, 12);
  assert.equal(exportCheck.summary.quest_count, 49);
  assert.equal(exportCheck.summary.ending_count, 147);
  assert.equal(exportCheck.summary.expiry_outcome_count, 1);
  assert.equal(exportCheck.summary.choice_branch_count, 479);
  assert.equal(exportCheck.summary.check_fail_branch_count, 78);
  assert.equal(exportCheck.summary.combat_branch_count, 2);
  assert.equal(exportCheck.summary.total_directed_branches, 559);

  const e2eSrc = fs.readFileSync(E2E_GDSCRIPT_ABS, 'utf8');
  for (const requiredToken of [
    'res://scenes/seed_world_main.tscn',
    'desktop_quest_closure',
    'desktop_boss_parity',
    'desktop_progression',
    'end_crown_restored',
    'end_free_charter',
    'end_cinder_exile',
    'q_ch3_floor3_apex_boss',
    'start_deepwell_boss_encounter',
    'step_deepwell_boss_exchange',
    'real_time',
    'tactical_turns',
    'dw_floor_3_clear_sigil',
    'cinder_sovereign_core',
    'forge_c6_mhg_shd_mossback_bear_greatshield',
    'cook_c6_feast_braised_meat_platter_bowl',
    'execute_world_market_trade',
    'upgrade_player_estate',
    'orphan_delta == 0',
    'rid_delta == 0',
  ]) {
    assert.ok(e2eSrc.includes(requiredToken), `${E2E_GDSCRIPT_REL} missing required coverage token: ${requiredToken}`);
  }

  const packsE2eSrc = fs.readFileSync(E2E_PACKS_GDSCRIPT_ABS, 'utf8');
  for (const requiredToken of [
    'res://scenes/seed_world_main.tscn',
    'authored_pack_boot_and_manifest',
    'all_49_quests_all_147_endings_and_branches',
    'mechanics_gates_and_edge_cases',
    'f5_f9_save_load_and_idempotency',
    'discover_authored_quests',
    'start_authored_quest',
    'choose_authored_branch',
    'resolve_authored_combat',
    'advance_authored_tick',
    'north_cut',
    'grey_reef_manifest',
    'reef_warrant',
    'reef_white_wake',
    'splitjaw_contract',
    'orphan_delta == 0',
    'rid_delta == 0',
  ]) {
    assert.ok(
      packsE2eSrc.includes(requiredToken),
      `${E2E_PACKS_GDSCRIPT_REL} missing required coverage token: ${requiredToken}`
    );
  }
  const legacyNpcE2eSrc = fs.readFileSync(E2E_LEGACY_NPC_GDSCRIPT_ABS, 'utf8');
  for (const requiredToken of [
    'res://scenes/seed_world_main.tscn',
    'legacy_npc_boot_and_manifest',
    'all_7_quests_all_21_terminal_outcomes',
    'f5_f9_save_load_and_idempotency',
    'quest_hydro_quench_sample',
    'quest_sluice_waterwheel_test',
    'quest_harbor_customs_manifest',
    'quest_frontier_wilds_bounty',
    'quest_harbor_night_lanterns',
    'quest_market_patrol_report',
    'quest_citadel_beacon_check',
    'orphan_delta == 0',
    'rid_delta == 0',
  ]) {
    assert.ok(
      legacyNpcE2eSrc.includes(requiredToken),
      `${E2E_LEGACY_NPC_GDSCRIPT_REL} missing required coverage token: ${requiredToken}`
    );
  }
});

test('game completion ledger honestly closes desktop_quest_playthrough (73/73), legacy_quest_offers (0 unmigrated), desktop_boss_parity, and desktop_progression while preserving open gaps', async () => {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_ABS, 'utf8'));
  const report = await checkGameCompletion(manifest);
  assert.equal(report.ok, true, `checkGameCompletion errors: ${JSON.stringify(report.errors)}`);
  assert.deepEqual(report.errors, []);
  assert.equal(report.releaseReady, false, 'releaseReady must remain false while genuine non-gameplay gaps remain open');

  assert.equal(report.counts.quests, 73);
  assert.equal(report.counts.authoredQuests, 49);
  assert.equal(report.counts.fullWorldQuests, 13);
  assert.equal(report.counts.deepwellCampaignQuests, 4);
  assert.equal(report.counts.legacyNpcQuests, 7);
  assert.equal(report.counts.legacyOffers, 0);
  assert.equal(report.counts.reachableEndings, 187);

  const gaps = new Set(report.openGaps.map(gap => gap.area));
  assert.equal(gaps.has('desktop_quest_playthrough'), false, 'desktop_quest_playthrough should be closed by 73/73 desktop E2E receipts');
  assert.equal(gaps.has('legacy_quest_offers'), false, 'legacy_quest_offers should be closed by M4-05C 7/7 authoritative NPC quest migration');
  assert.equal(gaps.has('desktop_boss_parity'), false, 'desktop_boss_parity should be closed by M4-05 E2E receipts');
  assert.equal(gaps.has('desktop_progression'), false, 'desktop_progression should be closed by M4-05 E2E receipts');

  for (const honestOpenGap of [
    'cloud_deep_polish',
    'wardrobe_clearance',
  ]) {
    assert.ok(gaps.has(honestOpenGap), `expected honest open gap to remain tracked: ${honestOpenGap}`);
  }

  const deepwellBoss = manifest.combatArchetypesAndEncounters.encounters.find(
    row => row.id === 'q_ch3_floor3_apex_boss'
  );
  assert.ok(deepwellBoss, 'q_ch3_floor3_apex_boss encounter entry missing');
  assert.deepEqual(deepwellBoss.modes, ['real_time', 'tactical_turns']);
  assert.equal(deepwellBoss.testRef, E2E_GDSCRIPT_REL);
});

test('headless Godot 4.7 M4-05 desktop gameplay E2E executes cleanly with 0 failures and 0 leaks', t => {
  const gdext = findNativeGdextLibrary();
  if (!hasGodotBinary() || !gdext) {
    t.skip('Skipping live Godot headless run because godot binary or native libseed_gdext library is unavailable');
    return;
  }

  const result = spawnSync(
    'godot',
    ['--headless', '--path', 'godot', '--script', 'res://tests/v5_gameplay/headless_m4_05_desktop_gameplay_e2e.gd'],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 120_000,
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  assert.equal(result.status, 0, `Godot M4-05 E2E failed:\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`);
  const match = result.stdout.match(
    /PASS M4-05 desktop_gameplay_e2e \| checks=(\d+) \| sections=(\{[^\n]+\}) \| orphan_delta=(\d+) \| node_delta=(\d+) \| rid_delta=(\d+)/
  );
  assert.ok(match, `Missing PASS receipt line in stdout:\n${result.stdout}`);

  const checks = Number(match[1]);
  const sections = JSON.parse(match[2]);
  const orphanDelta = Number(match[3]);
  const nodeDelta = Number(match[4]);
  const ridDelta = Number(match[5]);

  assert.ok(checks >= 200, `expected >= 200 live checks, got ${checks}`);
  assert.equal(orphanDelta, 0, `orphan_delta must be 0, got ${orphanDelta}`);
  assert.equal(nodeDelta, 0, `node_delta must be 0, got ${nodeDelta}`);
  assert.equal(ridDelta, 0, `rid_delta must be 0, got ${ridDelta}`);
  for (const name of ['boot_and_native_bridge', 'desktop_quest_closure', 'desktop_boss_parity', 'desktop_progression', 'teardown_and_leaks']) {
    assert.ok(typeof sections[name] === 'string', `missing section ${name}`);
    const [passed, total] = sections[name].split('/').map(Number);
    assert.ok(total > 0 && passed === total, `section ${name} not 100% green: ${sections[name]}`);
  }
});

test('headless Godot 4.7 M4-05B authored quest packs E2E covers all 49/49 quests, 147/147 endings, and 559/559 branches with 0 leaks', t => {
  const gdext = findNativeGdextLibrary();
  if (!hasGodotBinary() || !gdext) {
    t.skip('Skipping live Godot headless run because godot binary or native libseed_gdext library is unavailable');
    return;
  }

  const result = spawnSync(
    'godot',
    ['--headless', '--path', 'godot', '--script', 'res://tests/v5_gameplay/headless_m4_05b_authored_quest_packs_e2e.gd'],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 240_000,
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  assert.equal(result.status, 0, `Godot M4-05B E2E failed:\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`);
  const match = result.stdout.match(
    /PASS M4-05B authored_quest_packs_e2e \| checks=(\d+) \| quests=(\d+)\/49 \| endings=(\d+)\/147 \| choice_branches=(\d+)\/479 \| fail_branches=(\d+)\/78 \| combat_branches=(\d+)\/2 \| expiry=(\d+)\/1 \| sections=(\{[^\n]+\}) \| orphan_delta=(\d+) \| node_delta=(\d+) \| rid_delta=(\d+)/
  );
  assert.ok(match, `Missing PASS M4-05B receipt line in stdout:\n${result.stdout}`);

  const checks = Number(match[1]);
  const quests = Number(match[2]);
  const endings = Number(match[3]);
  const choiceBranches = Number(match[4]);
  const failBranches = Number(match[5]);
  const combatBranches = Number(match[6]);
  const expiry = Number(match[7]);
  const sections = JSON.parse(match[8]);
  const orphanDelta = Number(match[9]);
  const nodeDelta = Number(match[10]);
  const ridDelta = Number(match[11]);

  assert.ok(checks >= 4000, `expected >= 4000 live checks across all 49 quests & 559 branches, got ${checks}`);
  assert.equal(quests, 49);
  assert.equal(endings, 147);
  assert.equal(choiceBranches, 479);
  assert.equal(failBranches, 78);
  assert.equal(combatBranches, 2);
  assert.equal(expiry, 1);
  assert.equal(orphanDelta, 0, `orphan_delta must be 0, got ${orphanDelta}`);
  assert.equal(nodeDelta, 0, `node_delta must be 0, got ${nodeDelta}`);
  assert.equal(ridDelta, 0, `rid_delta must be 0, got ${ridDelta}`);
  for (const name of [
    'authored_pack_boot_and_manifest',
    'all_49_quests_all_147_endings_and_branches',
    'mechanics_gates_and_edge_cases',
    'f5_f9_save_load_and_idempotency',
    'teardown_and_leaks',
  ]) {
    assert.ok(typeof sections[name] === 'string', `missing section ${name}`);
    const [passed, total] = sections[name].split('/').map(Number);
    assert.ok(total > 0 && passed === total, `section ${name} not 100% green: ${sections[name]}`);
  }
});

test('headless Godot 4.7 M4-05C legacy NPC quest migration E2E covers all 7/7 quests and 21/21 terminal outcomes with 0 leaks', t => {
  const gdext = findNativeGdextLibrary();
  if (!hasGodotBinary() || !gdext) {
    t.skip('Skipping live Godot headless run because godot binary or native libseed_gdext library is unavailable');
    return;
  }

  const result = spawnSync(
    'godot',
    ['--headless', '--path', 'godot', '--script', 'res://tests/v5_gameplay/headless_m4_05c_legacy_npc_quests_e2e.gd'],
    {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      timeout: 180_000,
      maxBuffer: 16 * 1024 * 1024,
    }
  );
  assert.equal(result.status, 0, `Godot M4-05C E2E failed:\nSTDOUT:\n${result.stdout}\nSTDERR:\n${result.stderr}`);
  const match = result.stdout.match(
    /PASS M4-05C legacy_npc_quests_e2e \| checks=(\d+) \| quests=(\d+)\/7 \| endings=(\d+)\/14 \| failures=(\d+)\/7 \| outcomes=(\d+)\/21 \| sections=(\{[^\n]+\}) \| orphan_delta=(\d+) \| node_delta=(\d+) \| rid_delta=(\d+)/
  );
  assert.ok(match, `Missing PASS M4-05C receipt line in stdout:\n${result.stdout}`);

  const checks = Number(match[1]);
  const quests = Number(match[2]);
  const endings = Number(match[3]);
  const failures = Number(match[4]);
  const outcomes = Number(match[5]);
  const sections = JSON.parse(match[6]);
  const orphanDelta = Number(match[7]);
  const nodeDelta = Number(match[8]);
  const ridDelta = Number(match[9]);

  assert.ok(checks >= 400, `expected >= 400 live checks across all 7 migrated NPC quests & 21 outcomes, got ${checks}`);
  assert.equal(quests, 7);
  assert.equal(endings, 14);
  assert.equal(failures, 7);
  assert.equal(outcomes, 21);
  assert.equal(orphanDelta, 0, `orphan_delta must be 0, got ${orphanDelta}`);
  assert.equal(nodeDelta, 0, `node_delta must be 0, got ${nodeDelta}`);
  assert.equal(ridDelta, 0, `rid_delta must be 0, got ${ridDelta}`);
  for (const name of [
    'legacy_npc_boot_and_manifest',
    'all_7_quests_all_21_terminal_outcomes',
    'f5_f9_save_load_and_idempotency',
    'teardown_and_leaks',
  ]) {
    assert.ok(typeof sections[name] === 'string', `missing section ${name}`);
    const [passed, total] = sections[name].split('/').map(Number);
    assert.ok(total > 0 && passed === total, `section ${name} not 100% green: ${sections[name]}`);
  }
});
