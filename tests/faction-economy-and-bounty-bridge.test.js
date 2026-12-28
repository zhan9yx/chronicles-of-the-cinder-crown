import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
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

const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE = /(?::\s*|->\s*|as\s+)Seed[A-Z]\w*Node\b/;
const PANIC_OR_UNSAFE_RE = /\.unwrap\(\)|\.expect\(|\bunsafe\b/;

test('1. npc_agent_node.rs exposes all 3 faction_economy_contracts JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  assert.ok(
    npcAgentRs.includes('use seed_core::faction_economy_contracts;'),
    'npc_agent_node.rs must import seed_core::faction_economy_contracts'
  );

  const requiredTokens = [
    'pub fn evaluate_polity_diplomacy_json(&self, request_json: GString) -> GString',
    'pub fn solve_trade_route_prices_json(&self, request_json: GString) -> GString',
    'pub fn generate_bounty_board_contracts_json(&self, request_json: GString) -> GString',
    'faction_economy_contracts::evaluate_polity_diplomacy_json(&raw)',
    'faction_economy_contracts::solve_trade_route_prices_json(&raw)',
    'faction_economy_contracts::generate_bounty_board_contracts_json(&raw)',
    'invalid_diplomacy_input',
    'invalid_trade_route_input',
    'invalid_bounty_board_input',
    'wrap_ok_value(serde_json::from_str::<Value>(&json))',
    'error_json(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd wires all 3 faction economy and bounty solvers duck-typed with deterministic fallbacks', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  const socCode = stripGdComments(socGd);
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func evaluate_polity_diplomacy(request: Dictionary = {}) -> Dictionary:',
    'func solve_trade_route_prices(request: Dictionary = {}) -> Dictionary:',
    'func generate_bounty_board_contracts(request: Dictionary = {}) -> Dictionary:',
    'agent.has_method("evaluate_polity_diplomacy_json")',
    'agent.call("evaluate_polity_diplomacy_json"',
    'agent.has_method("solve_trade_route_prices_json")',
    'agent.call("solve_trade_route_prices_json"',
    'agent.has_method("generate_bounty_board_contracts_json")',
    'agent.call("generate_bounty_board_contracts_json"',
    '_fallback_evaluate_polity_diplomacy(',
    '_fallback_solve_trade_route_prices(',
    '_fallback_generate_bounty_board_contracts(',
    'static func _faction_economy_polities() -> Dictionary:',
    'static func _faction_economy_commodities() -> Dictionary:',
    'static func _faction_economy_corridors() -> Array:',
    'commonwealth_copperanvil',
    'concord_emerald_bough',
    'kingdom_greyharbor_south',
    'kingdom_morningstar',
    'marches_ironthorn',
    'neutral_steppe_nomad_khanate',
    'func resolve_diurnal_lair_shift(',
    'func resolve_predator_prey_encounter(',
    'func step_biome_ecosystem_migration(',
    'func schedule_regional_world_events(',
    'func advance_world_event_lifecycle(',
    'func step_town_social_crowd(',
    'func decide_camp_collective(',
    'func _on_capture_state() -> Dictionary:',
    'func _on_restore_state(data: Dictionary) -> Error:',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socCode), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(socCode.includes('ParticleProcessMaterial'), false, 'world_society_service.gd must not reference ParticleProcessMaterial');
  assert.equal(SPACED_MIDDOT_RE.test(socGd), false, 'world_society_service.gd must not contain spaced middots');
  assert.equal(EMOJI_RE.test(socGd), false, 'world_society_service.gd must not contain Unicode emoji');
});

test('3. REUSE_AND_SSOT_REGISTRY.md indexes 15/15 subsystem guides + ARCHITECTURE.md (16 links, 0 broken) and lists all 3 GDExt methods in section 1.4', () => {
  const registryMd = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');

  const sectionMatch = /^## Subsystem Architecture Guides\s*([\s\S]*?)^---/m.exec(registryMd);
  assert.ok(sectionMatch, 'Missing ## Subsystem Architecture Guides section in docs/REUSE_AND_SSOT_REGISTRY.md');
  const section = sectionMatch[1];
  const guideLinks = [...section.matchAll(/^- \[[^\]]+\]\(([^)]+)\):/gm)].map((m) => m[1]);
  const subsystemLinks = guideLinks.filter((l) => l.startsWith('subsystems/'));
  const subsystemsDir = path.join(ROOT, 'docs/subsystems');
  const subsystemFiles = fs.readdirSync(subsystemsDir).filter((f) => f.endsWith('.md')).sort();

  assert.ok(
    subsystemFiles.length >= 15,
    `Expected at least 15 docs/subsystems/*.md guides on disk, got ${subsystemFiles.length}`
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
    guideLinks.includes('subsystems/faction_economy_and_bounty_contracts.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/faction_economy_and_bounty_contracts.md'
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
  for (const bridgeFn of [
    'evaluate_polity_diplomacy_json',
    'solve_trade_route_prices_json',
    'generate_bounty_board_contracts_json',
  ]) {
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

  assert.equal(SPACED_MIDDOT_RE.test(registryMd), false, 'REUSE_AND_SSOT_REGISTRY.md must not contain spaced middots');
  assert.equal(EMOJI_RE.test(registryMd), false, 'REUSE_AND_SSOT_REGISTRY.md must not contain Unicode emoji');

  for (const forbidden of [
    'evaluate_polity_diplomacy',
    'solve_trade_route_prices',
    'generate_bounty_board_contracts',
  ]) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});

test('4. faction-economy-and-bounty-bridge.test.js itself obeys hygiene rules', () => {
  const selfSrc = readText('tests/faction-economy-and-bounty-bridge.test.js');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middots');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
