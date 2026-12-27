import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const ROOT = process.cwd();

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function checkBalancedDelimiters(src, label) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = new Set(Object.values(pairs));
  let inSingle = false;
  let inDouble = false;
  let inLineComment = false;
  let escaped = false;

  for (let i = 0; i < src.length; i += 1) {
    const ch = src[i];
    if (inLineComment) {
      if (ch === '\n') inLineComment = false;
      continue;
    }
    if (escaped) {
      escaped = false;
      continue;
    }
    if (inSingle) {
      if (ch === '\\') escaped = true;
      else if (ch === "'") inSingle = false;
      continue;
    }
    if (inDouble) {
      if (ch === '\\') escaped = true;
      else if (ch === '"') inDouble = false;
      continue;
    }
    if (ch === '#') {
      inLineComment = true;
      continue;
    }
    if (ch === "'") {
      inSingle = true;
      continue;
    }
    if (ch === '"') {
      inDouble = true;
      continue;
    }
    if (pairs[ch]) {
      stack.push({ ch, idx: i });
    } else if (closers.has(ch)) {
      const top = stack.pop();
      assert.ok(top && pairs[top.ch] === ch, `${label}: unmatched delimiter '${ch}' at index ${i}`);
    }
  }
  assert.equal(inSingle, false, `${label}: unterminated single-quoted string`);
  assert.equal(inDouble, false, `${label}: unterminated double-quoted string`);
  assert.equal(stack.length, 0, `${label}: unclosed delimiters remaining (${stack.length})`);
}

const SPACED_MIDDOT_RE = / \u00b7 /;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_TYPE_RE = /:\s*Seed[A-Z]\w*Node\b|\bas\s+Seed[A-Z]\w*Node\b/;

test('1. ecology_ai.rs exports collective monster camp coordination API without world_life.rs pollution', () => {
  const ecoRs = readText('rust/seed_core/src/ecology_ai.rs');
  const worldLifeRs = readText('rust/seed_core/src/world_life.rs');

  for (const sym of [
    'pub struct CampMemberSnapshot',
    'pub struct CollectiveCampInput',
    'pub struct CampMemberOrder',
    'pub struct CollectiveCampDecision',
    'pub fn decide_collective_camp_behavior(',
    'impl CampState',
    'pub fn from_id(',
  ]) {
    assert.ok(ecoRs.includes(sym), `ecology_ai.rs missing ${sym}`);
  }

  for (const forbidden of [
    'CollectiveCampInput',
    'CollectiveCampDecision',
    'decide_collective_camp_behavior',
    'WildMonsterSpecies',
    'SPECIES_AI_DOCTRINES',
  ]) {
    assert.equal(worldLifeRs.includes(forbidden), false, `world_life.rs must not contain ${forbidden}`);
  }

  assert.equal(SPACED_MIDDOT_RE.test(ecoRs), false, 'ecology_ai.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(ecoRs), false, 'ecology_ai.rs must not contain Unicode emoji');
});

test('2. npc_agent_node.rs exposes all 4 Wave 1C JSON bridge methods with zero unwrap/expect/unsafe in new code', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');

  for (const fn of [
    'pub fn decide_camp_collective_json(&self, input_json: GString) -> GString',
    'pub fn choreograph_npc_daily_json(&self, input_json: GString) -> GString',
    'pub fn compute_formation_slots_json(&self, input_json: GString) -> GString',
    'pub fn plan_squad_tactics_json(&self, input_json: GString) -> GString',
  ]) {
    assert.ok(npcAgentRs.includes(fn), `npc_agent_node.rs missing ${fn}`);
  }

  for (const modCall of [
    'decide_collective_camp_behavior(',
    'choreograph_npc_action(',
    'daily_activity(',
    'compute_squad_formation(',
    'plan_four_squad_raid(',
    'TacticsPlanner::plan_at_tick(',
  ]) {
    assert.ok(npcAgentRs.includes(modCall), `npc_agent_node.rs must delegate to ${modCall}`);
  }

  assert.equal(/\.unwrap\(\)|\.expect\(|\bunsafe\b/.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain spaced middots');
  assert.equal(EMOJI_RE.test(npcAgentRs), false, 'npc_agent_node.rs must not contain Unicode emoji');
});

test('3. world_society_service.gd cleanly delegates collective camp, civic daily jobs, and guard raid intercept to Rust', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  checkBalancedDelimiters(socGd, 'world_society_service.gd');

  for (const tok of [
    'func decide_camp_collective(',
    'func resolve_civic_npc_cluster_step(',
    'func resolve_guard_raid_intercept(',
    'func get_last_guard_intercept_plan(',
    'decide_camp_collective_json',
    'choreograph_npc_daily_json',
    'compute_formation_slots_json',
    'plan_squad_tactics_json',
    'society.camp_burrow_reinforcement',
    'apply_creature_state_override',
    'trigger_camp_intruder_sighting(',
    'if _world() == null:',
  ]) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socGd), false, 'world_society_service.gd must not use static Seed*Node types');
  assert.equal(SPACED_MIDDOT_RE.test(socGd), false, 'world_society_service.gd must not contain spaced middots');
  assert.equal(EMOJI_RE.test(socGd), false, 'world_society_service.gd must not contain Unicode emoji');
});

test('4. new collective ecology Rust test file obeys hygiene and zero-panic guardrails', () => {
  const testRs = readText('rust/seed_core/tests/w15_collective_ecology_and_civic_ai.rs');
  assert.equal(/\.unwrap\(\)|\.expect\(|\bunsafe\b/.test(testRs), false, 'w15 test must avoid unwrap/expect/unsafe');
  assert.equal(SPACED_MIDDOT_RE.test(testRs), false, 'w15 test must not contain spaced middots');
  assert.equal(EMOJI_RE.test(testRs), false, 'w15 test must not contain Unicode emoji');
});
