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
    .map((line) => line.replace(/#.*$/, ''))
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

test('1. npc_agent_node.rs exposes all 3 ecosystem_migration JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  assert.ok(
    npcAgentRs.includes('use seed_core::ecosystem_migration;'),
    'npc_agent_node.rs must import seed_core::ecosystem_migration'
  );

  const requiredTokens = [
    'pub fn resolve_diurnal_lair_shift_json(&self, request_json: GString) -> GString',
    'pub fn resolve_predator_prey_encounter_json(&self, request_json: GString) -> GString',
    'pub fn step_biome_ecosystem_migration_json(&self, request_json: GString) -> GString',
    'ecosystem_migration::resolve_diurnal_lair_shift(',
    'ecosystem_migration::resolve_predator_prey_encounter(',
    'ecosystem_migration::step_biome_ecosystem_migration(',
    'struct DiurnalLairShiftRequest',
    'struct PredatorPreyEncounterRequest',
    'struct BiomeEcosystemMigrationRequest',
    'invalid_diurnal_lair_shift_input',
    'invalid_predator_prey_encounter_input',
    'invalid_ecosystem_migration_input',
    'wrap_ok_value(',
    'error_json(',
    'serde_json::from_value::<ecosystem_migration::EcologicalTrophicTier>',
    'serde_json::from_value::<NpcSchedulePhase>',
    'serde_json::from_value::<SocietyWeather>',
    'serde_json::from_value::<world_event_scheduler::WorldEventKind>',
    'serde_json::from_value::<WildMonsterSpecies>',
    'parse_optional_bool_field(map, "is_ashfall", false)',
    'parse_optional_world_event_field(map, "active_event")',
    'parse_optional_u64_field(map, "day_index", 0)',
    'parse_optional_u64_field(map, "seed", 0)',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd wires all 3 ecosystem migration solvers duck-typed with deterministic fallbacks', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  const socCode = stripGdComments(socGd);
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func resolve_diurnal_lair_shift(request: Dictionary) -> Dictionary:',
    'func resolve_predator_prey_encounter(request: Dictionary) -> Dictionary:',
    'func step_biome_ecosystem_migration(populations: Array, context: Dictionary = {}) -> Dictionary:',
    'agent.has_method("resolve_diurnal_lair_shift_json")',
    'agent.call("resolve_diurnal_lair_shift_json"',
    'agent.has_method("resolve_predator_prey_encounter_json")',
    'agent.call("resolve_predator_prey_encounter_json"',
    'agent.has_method("step_biome_ecosystem_migration_json")',
    'agent.call("step_biome_ecosystem_migration_json"',
    '_fallback_resolve_diurnal_lair_shift(',
    '_fallback_resolve_predator_prey_encounter(',
    '_fallback_step_biome_ecosystem_migration(',
    '_ecosystem_sub_biome_profiles()',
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

test('3. REUSE_AND_SSOT_REGISTRY.md indexes all subsystem guides with 0 broken links and world_life.rs stays unpolluted', () => {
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
    guideLinks.includes('subsystems/ecosystem_foodchain_and_migration_ai.md'),
    'docs/REUSE_AND_SSOT_REGISTRY.md must index subsystems/ecosystem_foodchain_and_migration_ai.md'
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
    'resolve_diurnal_lair_shift_json',
    'resolve_predator_prey_encounter_json',
    'step_biome_ecosystem_migration_json',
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
    'resolve_diurnal_lair_shift',
    'resolve_predator_prey_encounter',
    'step_biome_ecosystem_migration',
  ]) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});

test('4. ecosystem-migration-bridge.test.js itself obeys hygiene rules', () => {
  const selfSrc = readText('tests/ecosystem-migration-bridge.test.js');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middots');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
