import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { findHygieneIssues } from '../scripts/engineering/check-repo-ssot-governance.mjs';
import {
  CRAFTING_AND_ENCHANTING_SOLVERS,
  checkCraftingAndEnchantingBridgeCoherence,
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

const CANONICAL_RECIPE_IDS = [
  'forge_ironthorn_longsword',
  'forge_mithril_bastion_blade',
  'alch_hearthfire_salve',
  'alch_mycelium_antidote',
  'ench_astral_ward_glyph',
  'ench_cinder_rune_scroll',
  'bow_heartwood_longbow',
  'bow_windblade_greatbow',
  'jwl_copperanvil_signet',
  'jwl_starfall_astrolabe_amulet',
  'cook_harbor_spiced_chowder',
  'cook_frostmarch_hearth_stew',
];

const CANONICAL_REAGENT_IDS = [
  'sunleaf_blossom',
  'resinous_pine_sap',
  'willow_mire_reed',
  'windlarch_lichen',
  'frost_edelweiss',
  'ember_cinder_cap',
  'sea_salt_kelp',
  'steppe_sage_root',
  'amber_cactus_dew',
  'dawncrest_golden_wheat',
  'luminous_mycelium_spore',
  'karst_brine_crystal',
];

test('1. npc_agent_node.rs exposes all 3 crafting_and_enchanting JSON bridge #[func] methods with zero panic/unsafe', () => {
  const npcAgentRs = readText('rust/seed_gdext/src/npc_agent_node.rs');
  const libRs = readText('rust/seed_core/src/lib.rs');

  assert.match(libRs, /\bpub\s+mod\s+crafting_and_enchanting\s*;/, 'seed_core/src/lib.rs must export crafting_and_enchanting');
  assert.ok(
    npcAgentRs.includes('use seed_core::crafting_and_enchanting;'),
    'npc_agent_node.rs must import seed_core::crafting_and_enchanting'
  );

  const requiredTokens = [
    'pub fn resolve_crafting_recipe_json(&self, request_json: GString) -> GString',
    'pub fn brew_alchemy_tonic_json(&self, request_json: GString) -> GString',
    'pub fn temper_and_enchant_equipment_json(&self, request_json: GString) -> GString',
    'crafting_and_enchanting::resolve_crafting_recipe_json(&raw)',
    'crafting_and_enchanting::brew_alchemy_tonic_json(&raw)',
    'crafting_and_enchanting::temper_and_enchant_equipment_json(&raw)',
    'invalid_crafting_recipe_input',
    'invalid_alchemy_brew_input',
    'invalid_equipment_temper_input',
    'wrap_ok_value(serde_json::from_str::<Value>(&json))',
    'error_json(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(npcAgentRs.includes(tok), `npc_agent_node.rs missing ${tok}`);
  }

  assert.equal(PANIC_OR_UNSAFE_RE.test(npcAgentRs), false, 'npc_agent_node.rs must have zero unwrap/expect/unsafe/panic!');
  const hygiene = findHygieneIssues(npcAgentRs);
  assert.equal(hygiene.spacedMiddotCount, 0);
  assert.equal(hygiene.emojiCount, 0);
});

test('2. world_society_service.gd wires all 3 crafting/enchanting solvers duck-typed with deterministic fallbacks', () => {
  const socGd = readText('godot/scripts/world_services/world_society_service.gd');
  const socCode = stripGdComments(socGd);
  checkBalancedDelimiters(socGd, 'world_society_service.gd');
  checkNoDuplicateTopLevelFunctions(socGd, 'world_society_service.gd');

  const requiredTokens = [
    'func resolve_crafting_recipe(request: Dictionary = {}) -> Dictionary:',
    'func brew_alchemy_tonic(request: Dictionary = {}) -> Dictionary:',
    'func temper_and_enchant_equipment(request: Dictionary = {}) -> Dictionary:',
    'agent.has_method("resolve_crafting_recipe_json")',
    'agent.call("resolve_crafting_recipe_json"',
    'agent.has_method("brew_alchemy_tonic_json")',
    'agent.call("brew_alchemy_tonic_json"',
    'agent.has_method("temper_and_enchant_equipment_json")',
    'agent.call("temper_and_enchant_equipment_json"',
    'func _fallback_resolve_crafting_recipe(',
    'func _fallback_brew_alchemy_tonic(',
    'func _fallback_temper_and_enchant_equipment(',
  ];
  for (const tok of requiredTokens) {
    assert.ok(socGd.includes(tok), `world_society_service.gd missing ${tok}`);
  }

  for (const recipeId of CANONICAL_RECIPE_IDS) {
    assert.ok(socCode.includes(`"${recipeId}"`), `world_society_service.gd missing canonical recipe ${recipeId}`);
  }
  for (const reagentId of CANONICAL_REAGENT_IDS) {
    assert.ok(socCode.includes(`"${reagentId}"`), `world_society_service.gd missing canonical reagent ${reagentId}`);
  }

  assert.equal(STATIC_GDEXT_TYPE_RE.test(socCode), false, 'world_society_service.gd must not use static Seed*Node types');
});

test('3. Check 15 passes on repo and catches regressions on negative fixture', () => {
  const check = checkCraftingAndEnchantingBridgeCoherence(ROOT);
  assert.equal(check.status, 'pass', check.message);
  assert.equal(check.details.expectedSolvers, CRAFTING_AND_ENCHANTING_SOLVERS.length);
  assert.equal(check.details.libExportsModule, true);
  assert.deepEqual(check.details.missingRustSolvers, []);
  assert.deepEqual(check.details.missingRustJsonEntrypoints, []);
  assert.deepEqual(check.details.rustPanicHits, []);
  assert.deepEqual(check.details.missingGdextExports, []);
  assert.deepEqual(check.details.missingSocietyWrappers, []);
  assert.deepEqual(check.details.missingSocietyDuckChecks, []);
  assert.deepEqual(check.details.missingSocietyFallbacks, []);
  assert.deepEqual(check.details.staticNodeAnnotations, []);
  assert.equal(check.details.registryIndexesGuide, true);

  const full = runWorldIntegrationCoherence({ rootDir: ROOT });
  assert.equal(full.ok, true);
  assert.equal(full.summary.total, 15);
  assert.equal(full.summary.pass, 15);

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'crafting-bridge-'));
  try {
    writeFile(tmp, 'rust/seed_core/src/lib.rs', '// missing mod export\n');
    writeFile(
      tmp,
      'rust/seed_core/src/crafting_and_enchanting.rs',
      'pub fn resolve_crafting_recipe() { let _ = Some(1).unwrap(); }\n'
    );
    writeFile(tmp, 'rust/seed_gdext/src/npc_agent_node.rs', '// empty\n');
    writeFile(tmp, 'godot/scripts/world_services/world_society_service.gd', 'var x: SeedNpcAgentNode = null\n');
    writeFile(tmp, 'docs/REUSE_AND_SSOT_REGISTRY.md', '# Registry\n');
    writeFile(tmp, 'docs/subsystems/crafting_and_enchanting.md', '# Crafting\n');

    const bad = checkCraftingAndEnchantingBridgeCoherence(tmp);
    assert.equal(bad.status, 'fail');
    assert.equal(bad.details.libExportsModule, false);
    assert.ok(bad.details.rustPanicHits.length >= 1);
    assert.equal(bad.details.missingGdextExports.length, 3);
    assert.equal(bad.details.missingSocietyWrappers.length, 3);
    assert.equal(bad.details.staticNodeAnnotations.length, 1);
    assert.equal(bad.details.registryIndexesGuide, false);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
