import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  WORLD_QUESTS_AND_DELVES_SOLVERS,
  checkWorldQuestsAndDelvesBridgeCoherence,
  runWorldIntegrationCoherence,
} from '../scripts/engineering/check-world-integration-coherence.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function writeFile(root, rel, content) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content);
}

function stripGdComments(source) {
  return source
    .split('\n')
    .map((line) => {
      let inStr = false;
      let quote = '';
      for (let i = 0; i < line.length; i += 1) {
        const ch = line[i];
        if (inStr) {
          if (ch === '\\') {
            i += 1;
            continue;
          }
          if (ch === quote) inStr = false;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inStr = true;
          quote = ch;
          continue;
        }
        if (ch === '#') return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inTriple = false;
  let inStr = false;
  let quote = '';
  let escaped = false;
  let line = 1;
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '\n') {
      line += 1;
      if (inStr && !inTriple) {
        inStr = false;
        quote = '';
      }
      escaped = false;
      continue;
    }
    if (inTriple) {
      if (source.slice(i, i + 3) === '"""') {
        inTriple = false;
        i += 2;
      }
      continue;
    }
    if (inStr) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === quote) {
        inStr = false;
        quote = '';
      }
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i += 1;
      line += 1;
      continue;
    }
    if (source.slice(i, i + 3) === '"""') {
      inTriple = true;
      i += 2;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ open: ch, expect: pairs[ch], line });
    } else if (ch === ')' || ch === ']' || ch === '}') {
      assert.ok(stack.length > 0, `${relPath}:${line} unexpected closing '${ch}'`);
      const top = stack.pop();
      assert.equal(
        ch,
        top.expect,
        `${relPath}:${line} mismatched '${ch}', expected '${top.expect}' (opened at line ${top.line})`
      );
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function checkNoDuplicateTopLevelFunctions(source, relPath) {
  const seen = new Map();
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i += 1) {
    const m = lines[i].match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!m) continue;
    const fn = m[1];
    assert.ok(!seen.has(fn), `${relPath}:${i + 1} duplicate top-level func ${fn} (previously line ${seen.get(fn)})`);
    seen.set(fn, i + 1);
  }
}

const STATIC_GDEXT_TYPE_RE = /(?::\s*|->\s*|as\s+)Seed[A-Z]\w*Node\b/;
const PANIC_OR_UNSAFE_RE = /\.unwrap\(\)|\.expect\(|\bunsafe\b|\bpanic!\(/;

test('1. npc_agent_node.rs exposes all 3 world_quests_and_delves JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  assert.ok(
    npcAgentRs.includes('use seed_core::world_quests_and_delves;'),
    'npc_agent_node.rs must import seed_core::world_quests_and_delves'
  );

  const requiredTokens = [
    'pub fn generate_dungeon_delve_plan_json(&self, request_json: GString) -> GString',
    'pub fn compose_regional_quest_chain_json(&self, request_json: GString) -> GString',
    'pub fn evaluate_exploration_discovery_json(&self, request_json: GString) -> GString',
    'world_quests_and_delves::generate_dungeon_delve_plan_json(&raw)',
    'world_quests_and_delves::compose_regional_quest_chain_json(&raw)',
    'world_quests_and_delves::evaluate_exploration_discovery_json(&raw)',
    'invalid_delve_plan_input',
    'invalid_quest_chain_input',
    'invalid_discovery_progress_input',
    'wrap_ok_value(serde_json::from_str::<Value>(&json))',
    'error_json(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe/panic!');
  const hygiene = findHygieneIssues(npcAgentRs);
  assert.equal(hygiene.spacedMiddotCount, 0, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(hygiene.emojiCount, 0, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd wires all 3 world quests, delves, and discovery solvers duck-typed with deterministic fallbacks', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  const socCode = stripGdComments(socGd);
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func generate_dungeon_delve_plan(request: Dictionary = {}) -> Dictionary:',
    'func compose_regional_quest_chain(request: Dictionary = {}) -> Dictionary:',
    'func evaluate_exploration_discovery(request: Dictionary = {}) -> Dictionary:',
    'agent.has_method("generate_dungeon_delve_plan_json")',
    'agent.call("generate_dungeon_delve_plan_json"',
    'agent.has_method("compose_regional_quest_chain_json")',
    'agent.call("compose_regional_quest_chain_json"',
    'agent.has_method("evaluate_exploration_discovery_json")',
    'agent.call("evaluate_exploration_discovery_json"',
    'func _fallback_generate_dungeon_delve_plan(',
    'func _fallback_compose_regional_quest_chain(',
    'func _fallback_evaluate_exploration_discovery(',
    'static func _quest_delve_sub_biome_meta() -> Dictionary:',
    'birch_sunlit_grove',
    'ancient_dense_pinewood',
    'mistfen_willow_mire',
    'highland_windswept_larch',
    'alpine_frost_ridge',
    'cinder_charred_thicket',
    'coastal_saltmarsh_harbor',
    'steppe_windgrass_plateau',
    'amber_canyon_badlands',
    'dawncrest_alluvial_farmland',
    'underdark_mycelium_cavern',
    'deepwell_salt_karst_darkriver',
    'func evaluate_polity_diplomacy(',
    'func solve_trade_route_prices(',
    'func generate_bounty_board_contracts(',
    'func resolve_diurnal_lair_shift(',
    'func resolve_predator_prey_encounter(',
    'func step_biome_ecosystem_migration(',
    'func schedule_regional_world_events(',
    'func advance_world_event_lifecycle(',
    'func _on_capture_state() -> Dictionary:',
    'func _on_restore_state(data: Dictionary) -> Error:',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socCode), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(socCode.includes('ParticleProcessMaterial'), false, 'world_society_service.gd must not reference ParticleProcessMaterial');
  const hygiene = findHygieneIssues(socGd);
  assert.equal(hygiene.spacedMiddotCount, 0, 'world_society_service.gd must not contain spaced middots');
  assert.equal(hygiene.emojiCount, 0, 'world_society_service.gd must not contain Unicode emoji');
});

test('3. REUSE_AND_SSOT_REGISTRY.md indexes 16/16 subsystem guides + ARCHITECTURE.md (17 links, 0 broken) and lists all 3 GDExt methods in section 1.4', () => {
  const registryMd = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  const guideMd = readText('docs/subsystems/world_quests_and_delve_progression.md');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');

  const sectionMatch = /^## Subsystem Architecture Guides\s*([\s\S]*?)^---/m.exec(registryMd);
  assert.ok(sectionMatch, 'Missing ## Subsystem Architecture Guides section in docs/REUSE_AND_SSOT_REGISTRY.md');
  const section = sectionMatch[1];
  const guideLinks = [...section.matchAll(/^- \[[^\]]+\]\(([^)]+)\):/gm)].map((m) => m[1]);
  const subsystemLinks = guideLinks.filter((l) => l.startsWith('subsystems/'));
  const subsystemsDir = path.join(ROOT, 'docs/subsystems');
  const subsystemFiles = fs.readdirSync(subsystemsDir).filter((f) => f.endsWith('.md')).sort();

  assert.ok(
    subsystemFiles.length >= 16,
    `Expected at least 16 docs/subsystems/*.md guides on disk, got ${subsystemFiles.length}`
  );
  assert.equal(
    subsystemLinks.length,
    subsystemFiles.length,
    `Expected ${subsystemFiles.length} indexed subsystem guide links, got ${subsystemLinks.length}`
  );
  assert.equal(
    guideLinks.length,
    subsystemFiles.length + 1,
    `Expected ${subsystemFiles.length + 1} total indexed guide links, got ${guideLinks.length}`
  );
  assert.ok(
    guideLinks.includes('subsystems/world_quests_and_delve_progression.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/world_quests_and_delve_progression.md'
  );
  for (const file of subsystemFiles) {
    assert.ok(
      guideLinks.includes(`subsystems/${file}`),
      `Unindexed subsystem guide docs/subsystems/${file} missing from docs/REUSE_AND_SSOT_REGISTRY.md`
    );
  }
  assert.ok(
    guideLinks.includes('../rust/seed_core/ARCHITECTURE.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must retain ../rust/seed_core/ARCHITECTURE.md'
  );

  const sec14Match = /^### 1\.4 Monster Visuals & Ecology AI\s*([\s\S]*?)^### 1\.5/m.exec(registryMd);
  assert.ok(sec14Match, 'Missing section ### 1.4 Monster Visuals & Ecology AI');
  for (const bridgeFn of WORLD_QUESTS_AND_DELVES_SOLVERS.map((fn) => `${fn}_json`)) {
    assert.ok(
      sec14Match[1].includes(bridgeFn),
      `docs/REUSE_AND_SSOT_REGISTRY.md section 1.4 must list ${bridgeFn}`
    );
  }

  const docsDir = path.join(ROOT, 'docs');
  for (const match of registryMd.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)/g)) {
    const target = match[1].trim();
    if (/^https?:\/\//.test(target)) continue;
    const resolved = path.resolve(docsDir, target);
    assert.ok(fs.existsSync(resolved), `broken link in REUSE_AND_SSOT_REGISTRY.md: ${target}`);
  }

  for (const [rel, src] of [
    ['docs/REUSE_AND_SSOT_REGISTRY.md', registryMd],
    ['docs/subsystems/world_quests_and_delve_progression.md', guideMd],
  ]) {
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} must not contain spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} must not contain Unicode emoji`);
  }

  for (const forbidden of WORLD_QUESTS_AND_DELVES_SOLVERS) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});

test('4. Check 13 passes (>= 13) on live repo and CLI --strict exits 0', () => {
  const report = runWorldIntegrationCoherence({ rootDir: ROOT });
  assert.equal(report.ok, true, `Blocking failures: ${JSON.stringify(report.summary.blockingFailures)}`);
  assert.ok(report.summary.total >= 13, `Expected >= 13 checks, got ${report.summary.total}`);
  assert.equal(report.summary.pass, report.summary.total);
  assert.equal(report.summary.warn, 0);
  assert.equal(report.summary.fail, 0);

  const check13 = report.checks.find((c) => c.id === 'world_quests_and_delves_bridge_coherence');
  assert.ok(check13, 'Missing Check 13 world_quests_and_delves_bridge_coherence');
  assert.equal(check13.status, 'pass');
  assert.equal(check13.blocking, true);
  assert.equal(check13.details.expectedSolvers, WORLD_QUESTS_AND_DELVES_SOLVERS.length);
  assert.deepEqual(check13.details.missingRustSolvers, []);
  assert.deepEqual(check13.details.missingRustJsonEntrypoints, []);
  assert.deepEqual(check13.details.rustPanicHits, []);
  assert.deepEqual(check13.details.missingGdextExports, []);
  assert.deepEqual(check13.details.missingSocietyWrappers, []);
  assert.deepEqual(check13.details.missingSocietyDuckChecks, []);
  assert.deepEqual(check13.details.missingSocietyFallbacks, []);
  assert.deepEqual(check13.details.staticNodeAnnotations, []);
  assert.equal(check13.details.registryIndexesGuide, true);

  const cliRun = spawnSync(
    process.execPath,
    ['scripts/engineering/check-world-integration-coherence.mjs', '--strict'],
    { cwd: ROOT, encoding: 'utf8' }
  );
  assert.equal(cliRun.status, 0, cliRun.stderr || cliRun.stdout);
  assert.ok(cliRun.stdout.includes(`${report.summary.total}/${report.summary.total} pass`), cliRun.stdout);
});

test('5. Check 13 negative fixture catches Rust panics, missing JSON entrypoints, missing GDExt exports, missing fallbacks, static Seed*Node, and unindexed docs', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w16b1-qdlv-neg-'));
  try {
    writeFile(
      tmp,
      'rust/seed_core/src/world_quests_and_delves.rs',
      [
        'pub fn generate_dungeon_delve_plan() { let _ = Some(1).unwrap(); }',
        'pub fn compose_regional_quest_chain() { let _ = Some(1).expect("boom"); }',
        'pub fn evaluate_exploration_discovery() { panic!("boom"); }',
        'pub fn generate_dungeon_delve_plan_json() {}',
        'pub fn compose_regional_quest_chain_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      '#[func]\npub fn generate_dungeon_delve_plan_json(&self) {}\n'
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var bad: SeedNpcAgentNode = null',
        'func generate_dungeon_delve_plan():',
        '\tagent.has_method("generate_dungeon_delve_plan_json")',
      ].join('\n')
    );
    writeFile(tmp, 'docs/REUSE_AND_SSOT_REGISTRY.md', '# Registry\n');
    writeFile(tmp, 'docs/subsystems/world_quests_and_delve_progression.md', '# Guide\n');

    const res = checkWorldQuestsAndDelvesBridgeCoherence(tmp);
    assert.equal(res.status, 'fail');
    assert.equal(res.details.rustPanicHits.length, 3);
    assert.deepEqual(res.details.missingRustSolvers, []);
    assert.deepEqual(res.details.missingRustJsonEntrypoints, [
      'evaluate_exploration_discovery_json',
    ]);
    assert.deepEqual(res.details.missingGdextExports, [
      'compose_regional_quest_chain_json',
      'evaluate_exploration_discovery_json',
    ]);
    assert.deepEqual(res.details.missingSocietyWrappers, [
      'compose_regional_quest_chain',
      'evaluate_exploration_discovery',
    ]);
    assert.deepEqual(res.details.missingSocietyDuckChecks, [
      'compose_regional_quest_chain_json',
      'evaluate_exploration_discovery_json',
    ]);
    assert.deepEqual(res.details.missingSocietyFallbacks, [
      '_fallback_generate_dungeon_delve_plan',
      '_fallback_compose_regional_quest_chain',
      '_fallback_evaluate_exploration_discovery',
    ]);
    assert.equal(res.details.staticNodeAnnotations.length, 1);
    assert.equal(res.details.registryIndexesGuide, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('6. Check 13 positive fixture passes when all Rust/GDExt/GDScript/docs contracts are clean', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'w16b1-qdlv-pos-'));
  try {
    writeFile(
      tmp,
      'rust/seed_core/src/world_quests_and_delves.rs',
      [
        '//! Zero unsafe, zero .unwrap(), zero .expect(), zero panic!().',
        'pub fn generate_dungeon_delve_plan() {}',
        'pub fn compose_regional_quest_chain() {}',
        'pub fn evaluate_exploration_discovery() {}',
        'pub fn generate_dungeon_delve_plan_json() {}',
        'pub fn compose_regional_quest_chain_json() {}',
        'pub fn evaluate_exploration_discovery_json() {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'rust/seed_gdext/src/npc_agent_node.rs',
      [
        '#[func]',
        'pub fn generate_dungeon_delve_plan_json(&self) {}',
        '#[func]',
        'pub fn compose_regional_quest_chain_json(&self) {}',
        '#[func]',
        'pub fn evaluate_exploration_discovery_json(&self) {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'godot/scripts/world_services/world_society_service.gd',
      [
        'var _agent: Node = null',
        'func generate_dungeon_delve_plan():',
        '\tif _agent != null and _agent.has_method("generate_dungeon_delve_plan_json"):',
        '\t\treturn {}',
        '\treturn _fallback_generate_dungeon_delve_plan()',
        'func _fallback_generate_dungeon_delve_plan():',
        '\treturn {}',
        'func compose_regional_quest_chain():',
        '\tif _agent != null and _agent.has_method("compose_regional_quest_chain_json"):',
        '\t\treturn {}',
        '\treturn _fallback_compose_regional_quest_chain()',
        'func _fallback_compose_regional_quest_chain():',
        '\treturn {}',
        'func evaluate_exploration_discovery():',
        '\tif _agent != null and _agent.has_method("evaluate_exploration_discovery_json"):',
        '\t\treturn {}',
        '\treturn _fallback_evaluate_exploration_discovery()',
        'func _fallback_evaluate_exploration_discovery():',
        '\treturn {}',
      ].join('\n')
    );
    writeFile(
      tmp,
      'docs/REUSE_AND_SSOT_REGISTRY.md',
      '- [world_quests_and_delve_progression.md](subsystems/world_quests_and_delve_progression.md)\n'
    );
    writeFile(
      tmp,
      'docs/subsystems/world_quests_and_delve_progression.md',
      '# World Quest Chains, Dungeon Delve Layouts, and Exploration Discovery Progression\n'
    );

    const res = checkWorldQuestsAndDelvesBridgeCoherence(tmp);
    assert.equal(res.status, 'pass', res.message);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('7. Wave 16B-1 modified scripts and tests obey hygiene rules', () => {
  for (const rel of [
    'scripts/engineering/check-world-integration-coherence.mjs',
    'tests/world-integration-coherence.test.js',
    'tests/wave15c-faction-coherence.test.js',
    'tests/world-quests-and-delves-bridge.test.js',
  ]) {
    const src = readText(rel);
    const hygiene = findHygieneIssues(src);
    assert.equal(hygiene.spacedMiddotCount, 0, `${rel} contains spaced middots`);
    assert.equal(hygiene.emojiCount, 0, `${rel} contains Unicode emoji`);
  }
});
