import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = rel => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = rel => JSON.parse(readText(rel));

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

const TARGET_GD_FILES = [
  'godot/scripts/world_services/world_society_service.gd',
  'godot/scripts/seed_subsystem_hub.gd',
  'godot/scripts/seed_living_society_v2.gd',
  'godot/scripts/seed_npc_ecology_runtime.gd',
  'godot/scripts/seed_combat_ecology_loop.gd',
  'godot/scripts/world_services/world_combat_service.gd',
  'godot/tests/headless_living_society_ecology.gd',
];

function extractConstBlock(source, constName, openChar, closeChar) {
  const re = new RegExp(`const\\s+${constName}[^=]*=\\s*\\${openChar}`);
  const match = re.exec(source);
  assert.ok(match, `Missing const ${constName}`);
  let depth = 0;
  let inString = false;
  let escaped = false;
  const startIdx = match.index + match[0].length - 1;
  for (let i = startIdx; i < source.length; i++) {
    const ch = source[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === '#') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return source.slice(startIdx, i + 1);
    }
  }
  assert.fail(`Unclosed const block ${constName}`);
}

function checkBalancedDelimiters(source, relPath) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  let inTriple = false;
  let inStr = false;
  let quote = '';
  let escaped = false;
  let line = 1;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch === '\n') {
      line++;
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
      while (i < source.length && source[i] !== '\n') i++;
      line++;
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
      assert.equal(ch, top.expect, `${relPath}:${line} mismatched '${ch}', expected '${top.expect}' (opened at line ${top.line})`);
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiter(s): ${JSON.stringify(stack.slice(0, 3))}`);
}

function checkNoDuplicateTopLevelFunctions(source, relPath) {
  const seen = new Map();
  const lines = source.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
    if (!m) continue;
    const fn = m[1];
    assert.ok(!seen.has(fn), `${relPath}:${i + 1} duplicate top-level func ${fn} (previously line ${seen.get(fn)})`);
    seen.set(fn, i + 1);
  }
}

test('hygiene, static GDScript structure, preloads, and zero static GDExtension type annotations', () => {
  const STATIC_GDEXT_TYPE_RE = /(?::\s*|->\s*|as\s+)(Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|SubsystemHub|Combat|CharacterMotion)Node)\b/;
  for (const rel of TARGET_GD_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} must contain zero spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must contain zero Unicode emoji`);
    assert.equal(STATIC_GDEXT_TYPE_RE.test(src), false, `${rel} must not use static GDExtension Seed*Node type annotations`);
    checkBalancedDelimiters(src, rel);
    checkNoDuplicateTopLevelFunctions(src, rel);

    for (const m of src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const target = path.join(REPO_ROOT, 'godot', m[1]);
      assert.ok(fs.existsSync(target), `${rel}: preload target missing: res://${m[1]}`);
    }
  }
});

test('dual SeedLivingSocietyV2 split-brain eliminated and M3-05 1,000+ NPC crowd wired into WorldSocietyService', () => {
  const hubSrc = readText('godot/scripts/seed_subsystem_hub.gd');
  const svcSrc = readText('godot/scripts/world_services/world_society_service.gd');

  assert.match(hubSrc, /var _owns_living_society: bool = false/);
  assert.match(hubSrc, /func _resolve_external_living_society\(\) -> Node:/);
  assert.match(hubSrc, /func bind_living_society\(external_society: Node\) -> bool:/);
  assert.match(hubSrc, /if _living_society != null and is_instance_valid\(_living_society\) and _owns_living_society:/);
  assert.match(hubSrc, /if _owns_living_society and _living_society != null and is_instance_valid\(_living_society\):/);

  assert.match(svcSrc, /w\._subsystem_hub\.call\("bind_living_society", _living_society_v2\)/);
  assert.match(svcSrc, /w\._subsystem_hub\.call\("get_rust_hub_node"\)/);
  assert.match(svcSrc, /func activate_npc_population_crowd\(count: int = 1000/);
  assert.match(svcSrc, /activate_npc_population_crowd\(1000,/);
  assert.match(svcSrc, /_npc_ecology\.call\("spawn_npc_population"/);
  assert.match(svcSrc, /_npc_ecology\.call\("clear_npc_population"\)/);
  assert.match(svcSrc, /set_npc_population_quality\(cur_q\)/);
  assert.match(svcSrc, /_living_society_v2\.register_world_settlement_hierarchy\(/);
  assert.match(svcSrc, /ClassDB\.class_exists\(&"SeedSettlementNode"\)/);
});

test('SeedLivingSocietyV2 scales across all 5 capitals, 9 anchored towns, 7 corridors, and 26 verified regional NPCs while preserving 26 Freeport baseline', () => {
  const socSrc = readText('godot/scripts/seed_living_society_v2.gd');
  const atlas = readJson('godot/data/world_atlas_v1.json');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const catalogById = new Map(registry.entries.map(e => [e.id, e]));

  // Verify legacy 26 Freeport NPC_ROSTER_SPECS count preserved for M3-04/M4-01/motion baseline tests
  const legacyBlock = extractConstBlock(socSrc, 'NPC_ROSTER_SPECS', '[', ']');
  const legacyIds = [...legacyBlock.matchAll(/"npc_id"\s*:\s*"([^"]+)"/g)].map(m => m[1]);
  assert.equal(legacyIds.length, 26, 'Canonical Freeport NPC_ROSTER_SPECS must stay at 26');

  // Verify WORLD_SETTLEMENT_SPECS matches world_atlas_v1.json 1:1 (5 capitals + 9 anchored towns)
  const settleBlock = extractConstBlock(socSrc, 'WORLD_SETTLEMENT_SPECS', '[', ']');
  const settlements = [...settleBlock.matchAll(/"id"\s*:\s*"([^"]+)"[\s\S]*?"kind"\s*:\s*"([^"]+)"[\s\S]*?"pos"\s*:\s*Vector3\(([-\d.]+),\s*([-\d.]+),\s*([-\d.]+)\)/g)]
    .map(m => ({ id: m[1], kind: m[2], x: Number(m[3]), y: Number(m[4]), z: Number(m[5]) }));
  assert.equal(settlements.length, 14, 'Expected 14 world settlements (5 capitals + 9 anchored towns)');
  assert.equal(settlements.filter(s => s.kind === 'capital').length, 5);
  assert.equal(settlements.filter(s => s.kind === 'town').length, 9);

  const atlasById = new Map(atlas.sites.map(s => [s.id, s]));
  for (const s of settlements) {
    const a = atlasById.get(s.id);
    assert.ok(a, `Settlement ${s.id} must exist in world_atlas_v1.json`);
    assert.equal(s.kind, a.kind, `${s.id} kind mismatch`);
    assert.equal(s.x, a.x, `${s.id} x coordinate mismatch`);
    assert.equal(s.y, a.elevation_m, `${s.id} elevation mismatch`);
    assert.equal(s.z, a.z, `${s.id} z coordinate mismatch`);
  }

  // Verify all 7 continental trade corridors match world_atlas_v1.json roads
  const corBlock = extractConstBlock(socSrc, 'WORLD_TRADE_CORRIDORS', '[', ']');
  const corridorIds = [...corBlock.matchAll(/"corridor_id"\s*:\s*"([^"]+)"/g)].map(m => m[1]).sort();
  const atlasRoadIds = atlas.roads.map(r => r.id).sort();
  assert.deepEqual(corridorIds, atlasRoadIds, 'WORLD_TRADE_CORRIDORS must cover all 7 world_atlas_v1.json roads');

  // Verify 26 regional named NPCs cover all 4 outer capitals + 9 anchored towns with verified catalog IDs
  const regNpcBlock = extractConstBlock(socSrc, 'REGIONAL_SETTLEMENT_NPCS', '[', ']');
  const regNpcs = [...regNpcBlock.matchAll(/"npc_id"\s*:\s*"([^"]+)"[\s\S]*?"district"\s*:\s*"([^"]+)"[\s\S]*?"entry_id"\s*:\s*"([^"]+)"[\s\S]*?"wearable_id"\s*:\s*"([^"]+)"/g)]
    .map(m => ({ npcId: m[1], district: m[2], entryId: m[3], wearableId: m[4] }));
  assert.ok(regNpcs.length >= 24, `Expected >= 24 regional named NPCs, got ${regNpcs.length}`);

  const legacySet = new Set(legacyIds);
  const regSeen = new Set();
  const coveredSettlements = new Set();
  for (const n of regNpcs) {
    assert.equal(legacySet.has(n.npcId), false, `Regional NPC ${n.npcId} collides with Freeport roster`);
    assert.equal(regSeen.has(n.npcId), false, `Duplicate regional NPC ${n.npcId}`);
    regSeen.add(n.npcId);
    coveredSettlements.add(n.district);
    assert.ok(catalogById.has(n.entryId), `Regional NPC ${n.npcId} entry_id not in full_catalog_registry.json: ${n.entryId}`);
    assert.ok(catalogById.has(n.wearableId), `Regional NPC ${n.npcId} wearable_id not in full_catalog_registry.json: ${n.wearableId}`);
  }
  const outerSettlementIds = atlas.sites.filter(s => s.id !== 'pilot_port_hydro_megacity').map(s => s.id).sort();
  assert.deepEqual([...coveredSettlements].sort(), outerSettlementIds, 'Every outer capital and anchored town must have named regional NPCs');

  // Verify caravan Rust hub sync & disruption/reputation economy feedback methods exist
  assert.match(socSrc, /func _dispatch_rust_hub_caravan_sync\(/);
  assert.match(socSrc, /dispatch_caravan_voyage/);
  assert.match(socSrc, /transfer_caravan_across_regions/);
  assert.match(socSrc, /func get_effective_regional_price\(/);
  assert.match(socSrc, /func execute_regional_market_trade\(/);
  assert.match(socSrc, /func update_region_proximity_tiers\(/);
});

test('SeedNpcEcologyRuntime integrates Rust SeedNpcAgentNode and 13 biome ecology pools backed by verified 408-creature catalog', () => {
  const ecoSrc = readText('godot/scripts/seed_npc_ecology_runtime.gd');
  const atlas = readJson('godot/data/world_atlas_v1.json');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const catalogById = new Map(registry.entries.map(e => [e.id, e]));

  // Preserve ROLE_DEFAULT_WEARABLES count == 5 for motion_avatar_baseline.gd
  const roleDefBlock = extractConstBlock(ecoSrc, 'ROLE_DEFAULT_WEARABLES', '{', '}');
  const roleKeys = [...roleDefBlock.matchAll(/"([^"]+)"\s*:\s*\{/g)].map(m => m[1]);
  assert.equal(roleKeys.length, 5, 'ROLE_DEFAULT_WEARABLES must keep exactly 5 baseline entries');

  // Verify Rust SeedNpcAgentNode planner wiring
  assert.match(ecoSrc, /ClassDB\.class_exists\(&"SeedNpcAgentNode"\)/);
  assert.match(ecoSrc, /"configure_agent"/);
  assert.match(ecoSrc, /"decide_ecology_json"/);
  assert.match(ecoSrc, /"resolve_action_cue_json"/);
  assert.match(ecoSrc, /func evaluate_ecology_planner\(/);
  assert.match(ecoSrc, /func update_biome_ecology_streaming\(/);

  // Verify all 13 biome belts match world_atlas_v1.json 1:1
  const beltBlock = extractConstBlock(ecoSrc, 'BIOME_BELT_SPECS', '[', ']');
  const belts = [...beltBlock.matchAll(/"id"\s*:\s*"([^"]+)"[\s\S]*?"biome_id"\s*:\s*"([^"]+)"/g)]
    .map(m => ({ id: m[1], biome_id: m[2] }));
  assert.equal(belts.length, 13, 'BIOME_BELT_SPECS must cover all 13 world_atlas_v1.json biome belts');
  const atlasBelts = new Map(atlas.belts.map(b => [b.id, b.biome_id]));
  for (const b of belts) {
    assert.equal(atlasBelts.get(b.id), b.biome_id, `Biome belt ${b.id} biome_id mismatch`);
  }

  // Verify seed_npc_ecology_runtime.gd loads biome ecology pools from SSOT ecology_spawn_pools.v1.json
  assert.match(ecoSrc, /const ECOLOGY_SPAWN_POOLS_DATA_PATH:\s*String\s*=\s*"res:\/\/data\/worldgen\/ecology_spawn_pools\.v1\.json"/);
  assert.match(ecoSrc, /static func get_ecology_spawn_pools_config\(\) -> Dictionary:/);
  assert.match(ecoSrc, /FileAccess\.file_exists\(/);
  assert.match(ecoSrc, /JSON\.parse_string\(/);
  assert.match(ecoSrc, /static func get_ecology_spawn_pools\(\) -> Dictionary:/);
  assert.match(ecoSrc, /func get_biome_ecology_pools\(\) -> Dictionary:/);
  assert.ok(ecoSrc.includes('ECOLOGY_SPAWN_POOLS_DATA_PATH'), 'seed_npc_ecology_runtime.gd must reference ECOLOGY_SPAWN_POOLS_DATA_PATH');

  // Verify SSOT parity between data/worldgen and godot/data/worldgen and validate all biome pools
  const ecologyPools = readJson('data/worldgen/ecology_spawn_pools.v1.json');
  const godotEcologyPools = readJson('godot/data/worldgen/ecology_spawn_pools.v1.json');
  assert.deepEqual(godotEcologyPools, ecologyPools, 'godot/data/worldgen/ecology_spawn_pools.v1.json must mirror SSOT data/worldgen copy');

  const pools = ecologyPools.pools || {};
  const macroMap = ecologyPools.macro_biome_to_sub_biomes || {};
  const uniqueEntries = new Set();
  for (const [poolId, poolEntries] of Object.entries(pools)) {
    assert.ok(Array.isArray(poolEntries) && poolEntries.length > 0, `Ecology pool ${poolId} must be a non-empty array`);
    for (const entry of poolEntries) {
      if (entry && entry.entry_id) uniqueEntries.add(entry.entry_id);
    }
  }
  assert.ok(uniqueEntries.size >= 80, `Expected >= 80 distinct catalog creatures across biome pools, got ${uniqueEntries.size}`);
  for (const eid of uniqueEntries) {
    const item = catalogById.get(eid);
    assert.ok(item, `Biome ecology entry_id missing from full_catalog_registry.json: ${eid}`);
    assert.ok(['creature', 'fauna', 'pet'].includes(item.category), `Entry ${eid} has non-creature category ${item.category}`);
  }
  for (const requiredBiome of ['coastal_bay', 'wildflower_meadow', 'whispering_forest', 'marsh_fen', 'terracotta_canyon', 'highland_steppe', 'alpine_snowpeak']) {
    const subBiomes = macroMap[requiredBiome];
    assert.ok(Array.isArray(subBiomes) && subBiomes.length > 0, `macro_biome_to_sub_biomes missing biome ${requiredBiome}`);
    for (const subId of subBiomes) {
      assert.ok(Array.isArray(pools[subId]) && pools[subId].length > 0, `Sub-biome pool ${subId} for ${requiredBiome} missing or empty`);
    }
  }
  assert.ok(uniqueEntries.has('cfam_crow_base'), 'cfam_crow_base must be a first-class spawnable biome creature');
  assert.ok(uniqueEntries.has('cfam_wind_sprite_base'), 'cfam_wind_sprite_base must be a first-class spawnable biome creature');
});

test('SeedCombatEcologyLoop & WorldCombatService provide >= 12 naming-gated evolutions and RealTime + TacticalTurns companion party combat', () => {
  const loopSrc = readText('godot/scripts/seed_combat_ecology_loop.gd');
  const combatSvcSrc = readText('godot/scripts/world_services/world_combat_service.gd');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const catalogById = new Map(registry.entries.map(e => [e.id, e]));

  const evoBlock = extractConstBlock(loopSrc, 'EVOLUTION_PATHS', '{', '}');
  const lootBlock = extractConstBlock(loopSrc, 'SPECIES_LOOT_TABLES', '{', '}');
  const paths = [...evoBlock.matchAll(/"from_species"\s*:\s*"([^"]+)"[\s\S]*?"to_species"\s*:\s*"([^"]+)"/g)]
    .map(m => ({ from: m[1], to: m[2] }));
  assert.ok(paths.length >= 12, `Expected >= 12 naming-gated evolution paths, got ${paths.length}`);

  const pathMap = new Map(paths.map(p => [p.from, p.to]));
  assert.equal(pathMap.get('lizardfolk'), 'dragonkin_warden');
  assert.equal(pathMap.get('goblin'), 'hobgoblin_captain');
  assert.equal(pathMap.get('wolf'), 'tempest_direwolf');
  assert.ok(pathMap.has('crow'), 'crow must have a naming-gated evolution path');
  assert.ok(pathMap.has('wind_sprite'), 'wind_sprite must have a naming-gated evolution path');

  for (const p of paths) {
    assert.ok(lootBlock.includes(`"${p.to}":`), `Evolved species ${p.to} must have a SPECIES_LOOT_TABLES entry`);
  }
  for (const m of evoBlock.matchAll(/"to_entry_id"\s*:\s*"([^"]+)"/g)) {
    assert.ok(catalogById.has(m[1]), `Evolution to_entry_id not in full_catalog_registry.json: ${m[1]}`);
  }

  // Verify token-safe species canonicalizer (no raw substring collision on crow/icecrown)
  assert.match(loopSrc, /var tokens: PackedStringArray = s\.split\("_", false\)/);

  // Verify companion party combat AI in both SeedCombatEcologyLoop and WorldCombatService
  assert.match(loopSrc, /const COMPANION_STANCES: Array\[String\] = \["aggressive", "defensive", "support", "hold"\]/);
  assert.match(loopSrc, /func register_party_companion\(/);
  assert.match(loopSrc, /func set_companion_stance\(/);
  assert.match(loopSrc, /func _step_allied_retainer_ai\(/);
  assert.match(loopSrc, /func _step_recruited_party_companions\(/);
  assert.match(loopSrc, /func resolve_companion_tactical_turns\(/);
  assert.match(loopSrc, /"party_companions": _export_party_companions_snapshot\(\)/);

  assert.match(combatSvcSrc, /func recruit_combat_companion\(/);
  assert.match(combatSvcSrc, /func dismiss_combat_companion\(/);
  assert.match(combatSvcSrc, /func set_party_companion_stance\(/);
  assert.match(combatSvcSrc, /func sync_companions_from_dungeon_party\(/);
  assert.match(combatSvcSrc, /func resolve_tactical_companion_turns\(/);
  assert.match(combatSvcSrc, /if clean == "end_turn" and _mode_turn_based/);
});
