import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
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

test('1. npc_agent_node.rs exposes world_event_scheduler JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  assert.ok(
    npcAgentRs.includes('use seed_core::world_event_scheduler;'),
    'npc_agent_node.rs must import seed_core::world_event_scheduler'
  );

  const requiredTokens = [
    'pub fn schedule_regional_world_events_json(',
    'context_json: GString,',
    'max_concurrent: i64,',
    'pub fn advance_world_event_lifecycle_json(',
    'active_events_json: GString,',
    'dt_s: f64,',
    'max_concurrent.clamp(0, 16) as usize',
    'dt_s.is_finite() && dt_s > 0.0',
    'world_event_scheduler::schedule_regional_world_events(&ctx, cap)',
    'world_event_scheduler::advance_world_event_lifecycle(&events, dt)',
    'invalid_regional_event_context',
    'invalid_active_events_input',
    'expected_json_array',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd wires world event scheduler duck-typed with weather overlays and alert escalation', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func schedule_regional_world_events(context: Dictionary, max_concurrent: int = 2) -> Dictionary:',
    'func advance_world_event_lifecycle(dt_s: float) -> Dictionary:',
    'func get_active_world_events() -> Array:',
    'agent.has_method("schedule_regional_world_events_json")',
    'agent.has_method("advance_world_event_lifecycle_json")',
    '"ashfall", "ash":',
    '"is_ashfall": true',
    '"fog", "foggy", "mist", "misty":',
    '"is_foggy": true',
    '"sub_biome_id": sub_biome',
    '"lair_raid_pressure": pressure',
    '"recommended_war_alert"',
    '_active_world_events',
    '_world_event_cooldowns',
    '_world_event_war_alert',
    '_sync_world_event_alert(',
    'notify_warfront_changed(',
    '_fallback_schedule_regional_world_events(',
    '_fallback_advance_world_event_lifecycle(',
    '_world_event_war_alert == "raid"',
    '_active_world_events.clear()',
    '_world_event_cooldowns.clear()',
    'func step_town_social_crowd(',
    'func decide_camp_collective(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socGd), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(socGd.includes('ParticleProcessMaterial'), false, 'world_society_service.gd must not reference ParticleProcessMaterial');
  assert.equal(SPACED_MIDDOT_RE.test(socGd), false, 'world_society_service.gd must not contain spaced middots');
  assert.equal(EMOJI_RE.test(socGd), false, 'world_society_service.gd must not contain Unicode emoji');
});

test('3. REUSE_AND_SSOT_REGISTRY.md links all subsystem guides cleanly and world_life.rs stays unpolluted', () => {
  const registryMd = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');

  const expectedLinks = [
    'worldgen_and_biomes.md',
    'ecology_camps_and_ai.md',
    'npc_social_and_crowd_ai.md',
    'motion_and_weapons.md',
    'character_pipeline.md',
    'streaming_and_lighting.md',
    'world_events_and_encounters.md',
    'content_packs_and_craft_standards.md',
    'combat_vfx_and_audio_pipeline.md',
  ];
  for (const name of expectedLinks) {
    const mdLink = `[${name}](subsystems/${name})`;
    assert.ok(registryMd.includes(mdLink), `REUSE_AND_SSOT_REGISTRY.md missing link ${mdLink}`);
    const fullPath = path.join(ROOT, 'docs/subsystems', name);
    assert.ok(fs.existsSync(fullPath), `linked subsystem guide missing on disk: docs/subsystems/${name}`);
  }

  assert.ok(
    registryMd.includes('schedule_regional_world_events_json'),
    'REUSE_AND_SSOT_REGISTRY.md must list schedule_regional_world_events_json'
  );
  assert.ok(
    registryMd.includes('advance_world_event_lifecycle_json'),
    'REUSE_AND_SSOT_REGISTRY.md must list advance_world_event_lifecycle_json'
  );

  // Verify every markdown link inside docs/REUSE_AND_SSOT_REGISTRY.md resolves to a file on disk.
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
    'schedule_regional_world_events',
    'advance_world_event_lifecycle',
  ]) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});

test('4. world-event-scheduler-bridge.test.js itself obeys hygiene rules', () => {
  const selfSrc = readText('tests/world-event-scheduler-bridge.test.js');
  assert.equal(SPACED_MIDDOT_RE.test(selfSrc), false, 'test file must not contain spaced middots');
  assert.equal(EMOJI_RE.test(selfSrc), false, 'test file must not contain Unicode emoji');
});
