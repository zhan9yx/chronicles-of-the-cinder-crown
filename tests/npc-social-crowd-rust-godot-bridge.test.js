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

test('1. npc_agent_node.rs exposes all 5 npc_social_group JSON bridge methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  assert.ok(npcAgentRs.includes('use seed_core::npc_social_group;'), 'npc_agent_node.rs must import seed_core::npc_social_group');

  const requiredFns = [
    'pub fn evaluate_social_clusters_json(&self, input_json: GString) -> GString',
    'pub fn assign_tavern_hearth_seats_json(&self, input_json: GString) -> GString',
    'pub fn compute_shelter_migration_json(&self, input_json: GString) -> GString',
    'pub fn compute_raid_civilian_response_json(&self, input_json: GString) -> GString',
    'pub fn compute_caravan_convoy_slots_json(&self, input_json: GString) -> GString',
  ];
  for (const sig of requiredFns) {
    assert.ok(npcAgentRs.includes(sig), `npc_agent_node.rs missing ${sig}`);
  }

  const requiredCalls = [
    'npc_social_group::evaluate_social_clusters(&input)',
    'npc_social_group::assign_tavern_hearth_seats(&input)',
    'npc_social_group::compute_shelter_migration(&input)',
    'npc_social_group::compute_raid_civilian_response(&input)',
    'npc_social_group::compute_caravan_convoy_slots(&input)',
  ];
  for (const callExpr of requiredCalls) {
    assert.ok(npcAgentRs.includes(callExpr), `npc_agent_node.rs must delegate to ${callExpr}`);
  }

  const errorTags = [
    'invalid_social_cluster_input',
    'invalid_tavern_gathering_input',
    'invalid_shelter_migration_input',
    'invalid_raid_response_input',
    'invalid_caravan_convoy_input',
  ];
  for (const tag of errorTags) {
    assert.ok(npcAgentRs.includes(tag), `npc_agent_node.rs missing structured error tag ${tag}`);
  }

  assert.equal(npcAgentRs.includes('fn wrap_ok_value('), true, 'npc_agent_node.rs must wrap ok:true JSON payloads');
  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('2. world_society_service.gd cleanly delegates all 5 town crowd and caravan solvers without static Seed*Node types', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func step_town_social_crowd(',
    'func compute_corridor_caravan_convoy(',
    'func get_last_town_crowd_snapshot(',
    'evaluate_social_clusters_json',
    'assign_tavern_hearth_seats_json',
    'compute_shelter_migration_json',
    'compute_raid_civilian_response_json',
    'compute_caravan_convoy_slots_json',
    'var agent = _ensure_rust_npc_agent()',
    'if agent != null and agent.has_method(solver_method):',
    'if agent != null and agent.has_method("compute_caravan_convoy_slots_json"):',
    '_town_crowd_sim_accum += delta',
    'if not NpcSchedule.SETTLEMENT_SCHEDULE_PROFILES.has(active_settlement):',
    'active_settlement = "freeport"',
    'crowd_anchors = build_settlement_social_anchors(active_settlement)',
    'step_town_social_crowd(active_settlement, crowd_phase, w_id, crowd_alert, crowd_actors, crowd_anchors,',
    '_last_town_crowd_snapshots.clear()',
    '_last_caravan_convoy_layouts.clear()',
    'func decide_camp_collective(',
    'func resolve_guard_raid_intercept(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socGd), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(socGd.includes('ParticleProcessMaterial'), false, 'world_society_service.gd must not reference ParticleProcessMaterial');
  assert.equal(SPACED_MIDDOT_RE.test(socGd), false, 'world_society_service.gd must not contain spaced middots');
  assert.equal(EMOJI_RE.test(socGd), false, 'world_society_service.gd must not contain Unicode emoji');
});

test('3. REUSE_AND_SSOT_REGISTRY.md indexes npc_social_and_crowd_ai.md and world_life.rs stays unpolluted', () => {
  const registryMd = readText('docs/REUSE_AND_SSOT_REGISTRY.md');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');
  const docPath = path.join(ROOT, 'docs/subsystems/npc_social_and_crowd_ai.md');

  assert.ok(fs.existsSync(docPath), 'docs/subsystems/npc_social_and_crowd_ai.md must exist');
  assert.ok(
    registryMd.includes('[npc_social_and_crowd_ai.md](subsystems/npc_social_and_crowd_ai.md)'),
    'REUSE_AND_SSOT_REGISTRY.md must link subsystems/npc_social_and_crowd_ai.md'
  );
  assert.equal(SPACED_MIDDOT_RE.test(registryMd), false, 'REUSE_AND_SSOT_REGISTRY.md must not contain spaced middots');
  assert.equal(EMOJI_RE.test(registryMd), false, 'REUSE_AND_SSOT_REGISTRY.md must not contain Unicode emoji');

  for (const forbidden of [
    'evaluate_social_clusters',
    'assign_tavern_hearth_seats',
    'compute_shelter_migration',
    'compute_raid_civilian_response',
    'compute_caravan_convoy_slots',
  ]) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }
});
