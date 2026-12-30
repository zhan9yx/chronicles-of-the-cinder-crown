import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const GODOT_ROOT = path.join(REPO_ROOT, 'godot');

const WAVE2_GDSCRIPT_FILES = [
  'godot/scripts/seed_world_main.gd',
  'godot/scripts/world_services/world_bootstrap.gd',
  'godot/scripts/world_services/world_save_service.gd',
  'godot/scripts/world_services/world_quest_service.gd',
  'godot/tests/headless_world_integration_wave2.gd',
];

const SPACED_MIDDOT_RE = /\s\u00b7|\u00b7\s/;
const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const STATIC_GDEXT_ANNOTATION_RE =
  /:\s*(?:Seed(?:Runtime|WorldGen|Save|QuestRuntime|FluidExchange|TerrainEdits|Settlement|NpcAgent|PropPlacement|WorldDirector|SubsystemHub|ChunkJobs|LocalDetail)Node)\b/;

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

function stripGdCommentsAndStrings(src) {
  let out = '';
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '#') {
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (src.slice(i, i + 3) === '"""' || src.slice(i, i + 3) === "'''") {
      const q = src.slice(i, i + 3);
      i += 3;
      while (i < src.length && src.slice(i, i + 3) !== q) {
        if (src[i] === '\n') out += '\n';
        i += 1;
      }
      i += 3;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const q = ch;
      i += 1;
      while (i < src.length && src[i] !== q) {
        if (src[i] === '\\') i += 2;
        else i += 1;
      }
      i += 1;
      continue;
    }
    out += ch;
    i += 1;
  }
  return out;
}

function checkBalancedDelimiters(relPath, src) {
  const cleaned = stripGdCommentsAndStrings(src);
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = new Set([')', ']', '}']);
  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    if (pairs[ch]) {
      stack.push(pairs[ch]);
    } else if (closers.has(ch)) {
      const expected = stack.pop();
      assert.equal(ch, expected, `${relPath}: unbalanced delimiter '${ch}', expected '${expected ?? 'none'}'`);
    }
  }
  assert.equal(stack.length, 0, `${relPath}: unclosed delimiters remaining: ${stack.join(', ')}`);
}

function extractConstBlock(src, startPattern, openChar, closeChar) {
  const m = src.match(startPattern);
  assert.ok(m, `Could not find block matching ${startPattern}`);
  const startIdx = m.index + m[0].length - 1;
  let depth = 0;
  let inString = false;
  let quote = '';
  for (let i = startIdx; i < src.length; i += 1) {
    const ch = src[i];
    if (inString) {
      if (ch === '\\') {
        i += 1;
        continue;
      }
      if (ch === quote) inString = false;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inString = true;
      quote = ch;
      continue;
    }
    if (ch === '#') {
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return src.slice(startIdx, i + 1);
    }
  }
  throw new Error(`Unclosed block for ${startPattern}`);
}

function parseGdDictAsJson(gdBlock) {
  const noComments = gdBlock.replace(/(^|\s)#[^\n]*/g, '$1');
  const noTrailingCommas = noComments.replace(/,(\s*[}\]])/g, '$1');
  return JSON.parse(noTrailingCommas);
}

test('1. Wave 2 GDScript files satisfy hygiene, valid preloads, balanced delimiters, unique top-level functions, and untyped GDExtension rules', () => {
  for (const relPath of WAVE2_GDSCRIPT_FILES) {
    const absPath = path.join(REPO_ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Missing expected Wave 2 GDScript file: ${relPath}`);
    const src = readRepoFile(relPath);

    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${relPath} must contain zero spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${relPath} must contain zero Unicode emoji`);
    const cleaned = stripGdCommentsAndStrings(src);
    assert.equal(
      STATIC_GDEXT_ANNOTATION_RE.test(cleaned),
      false,
      `${relPath} must not contain static GDExtension Seed*Node type annotations`
    );

    checkBalancedDelimiters(relPath, src);

    const preloadMatches = [...src.matchAll(/preload\(\s*"res:\/\/([^"]+)"\s*\)/g)];
    for (const pm of preloadMatches) {
      const target = path.join(GODOT_ROOT, pm[1]);
      assert.ok(fs.existsSync(target), `${relPath}: broken preload res://${pm[1]}`);
    }

    const seenTopLevelFuncs = new Set();
    for (const line of src.split('\n')) {
      const fm = line.match(/^(?:static\s+)?func\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/);
      if (fm) {
        const fn = fm[1];
        assert.equal(seenTopLevelFuncs.has(fn), false, `${relPath}: duplicate top-level func '${fn}'`);
        seenTopLevelFuncs.add(fn);
      }
    }
  }
});

test('2. Boot & Lifecycle Integration: WorldBootstrap and SeedWorldMain wire all Wave 1 subsystems without breaking default Greyharbor Hydro-Mill boot', () => {
  const bootstrapSrc = readRepoFile('godot/scripts/world_services/world_bootstrap.gd');
  const worldMainSrc = readRepoFile('godot/scripts/seed_world_main.gd');
  const charSvcSrc = readRepoFile('godot/scripts/world_services/world_character_service.gd');
  const raceProfiles = JSON.parse(readRepoFile('data/characters/race_appearance_profiles.json'));

  // 17 canonical races parity across SeedWorldMain, WorldCharacterService, and canonical data
  assert.match(
    worldMainSrc,
    /const PLAYABLE_RACES:\s*Array\[Dictionary\]\s*=\s*WorldCharacterServiceScript\.PLAYABLE_RACES/,
    'SeedWorldMain.PLAYABLE_RACES must alias WorldCharacterServiceScript.PLAYABLE_RACES (all 17 canonical races)'
  );
  assert.match(
    worldMainSrc,
    /const LEGACY_CHARACTER_RACE_MAP:\s*Dictionary\s*=\s*WorldCharacterServiceScript\.LEGACY_CHARACTER_RACE_MAP/,
    'SeedWorldMain.LEGACY_CHARACTER_RACE_MAP must alias WorldCharacterServiceScript.LEGACY_CHARACTER_RACE_MAP'
  );
  const raceEntries = [...charSvcSrc.matchAll(/"entry_id":\s*"(c2_rc_race_[a-z0-9_]+)"/g)].map((m) => m[1]);
  assert.equal(raceEntries.length, 17, `Expected 17 canonical playable races in WorldCharacterService, got ${raceEntries.length}`);
  const profileIds = new Set(Object.keys(raceProfiles.races || raceProfiles.profiles || raceProfiles));
  for (const eid of raceEntries) {
    assert.ok(profileIds.has(eid) || JSON.stringify(raceProfiles).includes(eid), `Race ${eid} missing in race_appearance_profiles.json`);
  }

  // WorldBootstrap.wire_wave1_world_subsystems() covers every Wave 1 seam
  for (const token of [
    'func wire_wave1_world_subsystems()',
    'bind_living_society',
    'bind_subsystem_hub',
    'register_world_settlement_hierarchy',
    'bind_npc_ecology_runtime',
    'activate_npc_population_crowd',
    'populate_regional_stations',
    '_wire_shared_terrain_edits_and_governor',
    'bind_terrain_streamer',
    'bind_regional_stream',
    'sync_companions_from_dungeon_party',
    'func apply_initial_spawn_placement()',
    'mode": "default_hydro_mill"',
    'mode": "homeland"',
  ]) {
    assert.ok(bootstrapSrc.includes(token), `world_bootstrap.gd missing required Wave 2 wiring token: ${token}`);
  }
  assert.match(
    bootstrapSrc,
    /init_v02_world_pack_sdk\(\)\r?\n(?:\tvar\s+[A-Za-z_][A-Za-z0-9_]*:\s*Dictionary\s*=\s*start_boot_phase\(\)\r?\n)?\twire_wave1_world_subsystems\(\)/,
    'world_bootstrap.gd must invoke wire_wave1_world_subsystems() immediately after init_v02_world_pack_sdk() (optionally wrapped in start_boot_phase())'
  );

  // SeedWorldMain fixes homeland spawn overwrite, wires LifePanels/party sync, and wires SeedLocalDetail 24-stamp wilderness lifecycle
  assert.ok(
    worldMainSrc.includes('_svc_bootstrap.apply_initial_spawn_placement()'),
    'SeedWorldMain._ready() must delegate initial placement to _svc_bootstrap.apply_initial_spawn_placement()'
  );
  for (const token of [
    'func sync_life_panels_and_party()',
    'sync_life_panels_from_runtime',
    'func _sync_wilderness_local_detail_stamps(',
    'mount_wilderness_chunk_stamps',
    'unmount_wilderness_chunk_stamps',
    'clear_wilderness_stamps',
    'func get_wilderness_local_detail_summary()',
    'func get_living_society_v2()',
    'func get_world_settlement_summary()',
    'func get_npc_population_summary()',
    'func get_streaming_governor()',
    'func get_active_origin_spawn()',
    'func recruit_combat_companion(',
    'func get_regional_quest_board(',
    'func get_wave2_integration_status()',
  ]) {
    assert.ok(worldMainSrc.includes(token), `seed_world_main.gd missing required Wave 2 integration token: ${token}`);
  }
});

test('3. Save/Load Parity: WorldSaveService captures, validates, and restores all Wave 1/2 domains with backward compatibility and rollback safety', () => {
  const saveSrc = readRepoFile('godot/scripts/world_services/world_save_service.gd');

  for (const token of [
    '"world_society_state": world_society_state',
    '"world_combat_state": world_combat_state',
    '"world_interaction_state": world_interaction_state',
    '"origin_spawn_state": origin_spawn_state',
    'world_society_state.erase("living_society_v2")',
    'clampi(int(env.get("dungeon_floor", 1)), 1, 100)',
    'soc_restore_copy.erase("living_society_v2")',
    'world_society_restore_failed',
    '_encode_origin_spawn_state',
    '_decode_origin_spawn_state',
    'invalid_dungeon_floor',
    'invalid_world_society_state',
    'invalid_npc_population_snapshot',
    'invalid_world_combat_state',
    'invalid_companion_stances',
    'invalid_origin_spawn_state',
    'invalid_origin_spawn_pos',
    'corrupt_station_economy_json',
    '_wire_shared_terrain_edits_and_governor()',
    'bind_terrain_streamer',
    'update_region_proximity_tiers',
    '"npc_population_count"',
    '"companion_count"',
    '"origin_site_id"',
  ]) {
    assert.ok(saveSrc.includes(token), `world_save_service.gd missing Wave 2 save/load token: ${token}`);
  }
});

test('4. Quest Coverage & Society Aftermath: WorldQuestService covers all 14 atlas settlements, all 49 authored quests (147 endings), all 7 legacy NPC quests, and wires aftermath into WorldSocietyService', () => {
  const questSrc = readRepoFile('godot/scripts/world_services/world_quest_service.gd');
  const atlas = JSON.parse(readRepoFile('godot/data/world_atlas_v1.json'));
  const authoredPacks = JSON.parse(readRepoFile('godot/data/quest_packs_v1.json'));
  const legacyNpc = JSON.parse(readRepoFile('godot/data/legacy_npc_quests_v1.json'));

  const mapBlock = extractConstBlock(questSrc, /const REGIONAL_SETTLEMENT_QUEST_MAP:\s*Dictionary\s*=\s*\{/, '{', '}');
  const settlementMap = parseGdDictAsJson(mapBlock);
  const factionBlock = extractConstBlock(questSrc, /const AUTHORED_FACTION_TO_LIVING_FACTION:\s*Dictionary\s*=\s*\{/, '{', '}');
  const factionMap = parseGdDictAsJson(factionBlock);

  // 1:1 bijection between world_atlas_v1.json (5 capitals + 9 anchored towns) and REGIONAL_SETTLEMENT_QUEST_MAP
  const atlasSites = atlas.sites || [];
  assert.equal(atlasSites.length, 14, `Expected 14 atlas sites, got ${atlasSites.length}`);
  assert.equal(Object.keys(settlementMap).length, 14, 'REGIONAL_SETTLEMENT_QUEST_MAP must contain all 14 atlas sites');
  let capitalCount = 0;
  let townCount = 0;
  for (const site of atlasSites) {
    assert.ok(settlementMap[site.id], `Atlas site ${site.id} missing from REGIONAL_SETTLEMENT_QUEST_MAP`);
    assert.equal(settlementMap[site.id].kind, site.kind, `Kind mismatch for ${site.id}`);
    if (site.kind === 'capital') capitalCount += 1;
    else if (site.kind === 'town') townCount += 1;
  }
  assert.equal(capitalCount, 5, 'Expected 5 capitals');
  assert.equal(townCount, 9, 'Expected 9 anchored towns');

  // Verify ALL 49 authored quests (147 endings) are reachable from the 14 settlements, and every settlement has >= 1 quest
  const quests = Object.entries(authoredPacks.quests || {});
  assert.equal(quests.length, 49, `Expected 49 authored quests, got ${quests.length}`);
  let endingCount = 0;
  for (const [, q] of quests) {
    for (const st of q.stages || []) {
      if (st.kind === 'ending') endingCount += 1;
    }
  }
  assert.equal(endingCount, 147, `Expected 147 authored endings, got ${endingCount}`);

  const reachableQuests = new Set();
  for (const [siteId, prof] of Object.entries(settlementMap)) {
    const regions = [prof.primary_quest_region, ...(prof.secondary_quest_regions || [])];
    const qBiome = prof.quest_biome;
    let siteMatches = 0;
    for (const [qid, q] of quests) {
      const allocRegs = q.allocation?.regions || [];
      const trigRegs = q.trigger?.regions || [];
      if (allocRegs.length && !regions.some((r) => allocRegs.includes(r))) continue;
      if (trigRegs.length && !regions.some((r) => trigRegs.includes(r))) continue;
      const trigBiomes = q.trigger?.biomes || [];
      if (trigBiomes.length && qBiome && !trigBiomes.includes(qBiome)) continue;
      siteMatches += 1;
      reachableQuests.add(qid);
    }
    assert.ok(siteMatches >= 1, `Settlement ${siteId} must match >= 1 authored quest`);
  }
  assert.equal(
    reachableQuests.size,
    49,
    `All 49 authored quests must be reachable across the 14 settlements (got ${reachableQuests.size})`
  );

  // All 7 migrated legacy NPC quests remain present and mapped to Freeport
  const legacyQuests = Object.keys(legacyNpc.quests || {});
  assert.equal(legacyQuests.length, 7, `Expected 7 legacy NPC quests, got ${legacyQuests.length}`);
  assert.equal(settlementMap.pilot_port_hydro_megacity.includes_legacy_npc_quests, true);

  // Every authored aftermath faction_id maps cleanly to one of the 4 SeedLivingSocietyV2 factions
  const livingFactions = new Set(['harbor_merchants', 'morningstar_guild', 'iron_anvil_guild', 'cinder_garrison']);
  for (const [, q] of quests) {
    for (const st of q.stages || []) {
      const fid = st.aftermath?.faction_id;
      if (fid) {
        const mapped = factionMap[fid];
        assert.ok(livingFactions.has(mapped), `Authored aftermath faction '${fid}' must map to a living society faction (got '${mapped}')`);
      }
    }
  }

  // Verify regional aftermath callback wiring into WorldSocietyService
  for (const token of [
    'func apply_regional_society_aftermath(',
    'notify_quest_flag_changed',
    'adjust_faction_reputation',
    'apply_market_disruption',
    'seed_rumor',
    'quest.regional_aftermath_applied',
    'func discover_regional_settlement_quests(',
    'func get_regional_quest_board(',
    'func resolve_quest_region_candidates(',
    'func resolve_quest_biome(',
  ]) {
    assert.ok(questSrc.includes(token), `world_quest_service.gd missing required Wave 2 token: ${token}`);
  }
});

test('5. Headless Wave 2 E2E script covers all required runtime scenarios and leak assertions (and executes if Godot + gdext exist)', (t) => {
  const gdTestSrc = readRepoFile('godot/tests/headless_world_integration_wave2.gd');
  for (const token of [
    'res://scenes/seed_world_main.tscn',
    '_test_standalone_regional_quests_and_aftermath',
    '_test_live_world_default_and_save_parity',
    '_test_homeland_origin_spawn_and_reload',
    'get_wave2_integration_status',
    'apply_regional_society_aftermath',
    'sync_life_panels_and_party',
    'use_homeland_spawn',
    'capital_copperanvil_ironvein',
    'orphan_delta == 0',
    'node_delta == 0',
    'nav_delta == 0',
  ]) {
    assert.ok(gdTestSrc.includes(token), `headless_world_integration_wave2.gd missing token: ${token}`);
  }

  const gdProbe = spawnSync('godot', ['--version'], { encoding: 'utf8' });
  const gdextCandidates = [
    'rust/target/debug/libseed_gdext.so',
    'rust/target/release/libseed_gdext.so',
    'rust/target/debug/libseed_gdext.dylib',
    'rust/target/release/libseed_gdext.dylib',
  ];
  const hasGdext = gdextCandidates.some((rel) => fs.existsSync(path.join(REPO_ROOT, rel)));
  if (gdProbe.status !== 0 || !hasGdext) {
    t.diagnostic('Live Godot headless execution skipped in this environment (godot binary or libseed_gdext unavailable)');
    return;
  }

  const run = spawnSync(
    'godot',
    ['--headless', '--path', 'godot', '--script', 'res://tests/headless_world_integration_wave2.gd'],
    { cwd: REPO_ROOT, encoding: 'utf8', timeout: 180_000, maxBuffer: 16 * 1024 * 1024 }
  );
  assert.equal(run.status, 0, `Godot Wave 2 E2E failed:\nSTDOUT:\n${run.stdout}\nSTDERR:\n${run.stderr}`);
  assert.match(run.stdout, /PASS headless_world_integration_wave2 \| checks=\d+ \| failures=0 \| orphan_delta=0 \| node_delta=0 \| nav_delta=0/);
});
