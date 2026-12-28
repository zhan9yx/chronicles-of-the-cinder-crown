import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  FACTION_ECONOMY_SOLVERS,
  checkFactionEconomyBridgeCoherence,
  runWorldIntegrationCoherence,
} from '../scripts/engineering/check-world-integration-coherence.mjs';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

test('1. check-world-integration-coherence passes all checks (>= 12) including Check 12 faction_economy_bridge_coherence', () => {
  const report = runWorldIntegrationCoherence({ rootDir: REPO_ROOT });
  assert.equal(report.ok, true, `Blocking failures: ${JSON.stringify(report.summary.blockingFailures)}`);
  assert.ok(report.summary.total >= 12, `Expected >= 12 checks, got ${report.summary.total}`);
  assert.equal(report.summary.pass, report.summary.total);
  assert.equal(report.summary.fail, 0);
  assert.equal(report.summary.warn, 0);

  const check12 = report.checks.find((c) => c.id === 'faction_economy_bridge_coherence');
  assert.ok(check12, 'Missing Check 12 faction_economy_bridge_coherence');
  assert.equal(check12.status, 'pass');
  assert.equal(check12.blocking, true);
  assert.equal(check12.details.expectedSolvers, FACTION_ECONOMY_SOLVERS.length);
  assert.deepEqual(check12.details.missingRustSolvers, []);
  assert.deepEqual(check12.details.missingRustJsonEntrypoints, []);
  assert.deepEqual(check12.details.rustPanicHits, []);
  assert.deepEqual(check12.details.missingGdextExports, []);
  assert.deepEqual(check12.details.missingSocietyWrappers, []);
  assert.deepEqual(check12.details.missingSocietyDuckChecks, []);
  assert.deepEqual(check12.details.missingSocietyFallbacks, []);
  assert.deepEqual(check12.details.staticNodeAnnotations, []);
  assert.equal(check12.details.registryIndexesGuide, true);
  assert.equal(check12.details.registryHygiene.spacedMiddotCount, 0);
  assert.equal(check12.details.registryHygiene.emojiCount, 0);
  assert.equal(check12.details.guideHygiene.spacedMiddotCount, 0);
  assert.equal(check12.details.guideHygiene.emojiCount, 0);

  const cliRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(cliRun.status, 0, cliRun.stderr || cliRun.stdout);
  assert.ok(cliRun.stdout.includes(`${report.summary.total}/${report.summary.total} pass`), cliRun.stdout);

  const jsonRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--json', '--strict'],
    { cwd: REPO_ROOT, encoding: 'utf8' }
  );
  assert.equal(jsonRun.status, 0, jsonRun.stderr || jsonRun.stdout);
  const parsed = JSON.parse(jsonRun.stdout);
  assert.ok(parsed.summary.total >= 12, `Expected >= 12 checks, got ${parsed.summary.total}`);
  assert.equal(parsed.summary.pass, parsed.summary.total);
  assert.equal(parsed.summary.fail, 0);
});

test('2. Check 12 negative fixtures catch Rust panics, missing JSON entrypoints, missing GDExt exports, missing fallbacks, static Seed*Node, and unindexed docs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wave15c-fac-'));
  try {
    writeFile(
      tmp,
      'rust/seed_core/src/faction_economy_contracts.rs',
      [
        'pub fn evaluate_polity_diplomacy() { let _ = Some(1).unwrap(); }',
        'pub fn solve_trade_route_prices() { let _ = Some(1).expect("boom"); }',
        'pub fn generate_bounty_board_contracts() { panic!("boom"); }',
        'pub fn evaluate_polity_diplomacy_json() {}',
        'pub fn solve_trade_route_prices_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      '#[func]\npub fn evaluate_polity_diplomacy_json(&self) {}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var bad: SeedNpcAgentNode = null',
        'func evaluate_polity_diplomacy():',
        '\tagent.has_method("evaluate_polity_diplomacy_json")',
      ].join('\n')
    );
    writeFile(tmp, 'docs/REUSE_AND_SSOT_REGISTRY.md', '# Registry\n');
    writeFile(tmp, 'docs/subsystems/faction_economy_and_bounty_contracts.md', '# Guide\n');

    const res = checkFactionEconomyBridgeCoherence(tmp);
    assert.equal(res.status, 'fail');
    assert.equal(res.details.rustPanicHits.length, 3);
    assert.deepEqual(res.details.missingRustSolvers, []);
    assert.deepEqual(res.details.missingRustJsonEntrypoints, [
      'generate_bounty_board_contracts_json',
    ]);
    assert.deepEqual(res.details.missingGdextExports, [
      'solve_trade_route_prices_json',
      'generate_bounty_board_contracts_json',
    ]);
    assert.deepEqual(res.details.missingSocietyWrappers, [
      'solve_trade_route_prices',
      'generate_bounty_board_contracts',
    ]);
    assert.deepEqual(res.details.missingSocietyDuckChecks, [
      'solve_trade_route_prices_json',
      'generate_bounty_board_contracts_json',
    ]);
    assert.deepEqual(res.details.missingSocietyFallbacks, [
      '_fallback_evaluate_polity_diplomacy',
      '_fallback_solve_trade_route_prices',
      '_fallback_generate_bounty_board_contracts',
    ]);
    assert.equal(res.details.staticNodeAnnotations.length, 1);
    assert.equal(res.details.registryIndexesGuide, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('3. Check 12 positive fixture passes when all Rust/GDExt/GDScript/docs contracts are clean', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wave15c-fac-ok-'));
  try {
    writeFile(
      tmp,
      'rust/seed_core/src/faction_economy_contracts.rs',
      [
        '//! Zero unsafe, zero .unwrap(), zero .expect(), zero panic!().',
        'pub fn evaluate_polity_diplomacy() {}',
        'pub fn solve_trade_route_prices() {}',
        'pub fn generate_bounty_board_contracts() {}',
        'pub fn evaluate_polity_diplomacy_json() {}',
        'pub fn solve_trade_route_prices_json() {}',
        'pub fn generate_bounty_board_contracts_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      [
        '#[func]',
        'pub fn evaluate_polity_diplomacy_json(&self) {}',
        '#[func]',
        'pub fn solve_trade_route_prices_json(&self) {}',
        '#[func]',
        'pub fn generate_bounty_board_contracts_json(&self) {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var _agent: Node = null',
        'func evaluate_polity_diplomacy():',
        '\tif _agent != null and _agent.has_method("evaluate_polity_diplomacy_json"):',
        '\t\treturn {}',
        '\treturn _fallback_evaluate_polity_diplomacy()',
        'func _fallback_evaluate_polity_diplomacy():',
        '\treturn {}',
        'func solve_trade_route_prices():',
        '\tif _agent != null and _agent.has_method("solve_trade_route_prices_json"):',
        '\t\treturn {}',
        '\treturn _fallback_solve_trade_route_prices()',
        'func _fallback_solve_trade_route_prices():',
        '\treturn {}',
        'func generate_bounty_board_contracts():',
        '\tif _agent != null and _agent.has_method("generate_bounty_board_contracts_json"):',
        '\t\treturn {}',
        '\treturn _fallback_generate_bounty_board_contracts()',
        'func _fallback_generate_bounty_board_contracts():',
        '\treturn {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'docs/REUSE_AND_SSOT_REGISTRY.md',
      '- [faction_economy_and_bounty_contracts.md](subsystems/faction_economy_and_bounty_contracts.md)\n'
    );
    writeFile(
      tmp,
      'docs/subsystems/faction_economy_and_bounty_contracts.md',
      '# Faction Economy and Bounty Contracts\n'
    );

    const res = checkFactionEconomyBridgeCoherence(tmp);
    assert.equal(res.status, 'pass', res.message);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('4. Wave 15C touched scripts and tests contain zero spaced middots and zero Unicode emoji', () => {
  for (const rel of [
    'scripts/engineering/check-world-integration-coherence.mjs',
    'tests/world-integration-coherence.test.js',
    'tests/wave13e-armory-and-coherence.test.js',
    'tests/wave15c-faction-coherence.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
