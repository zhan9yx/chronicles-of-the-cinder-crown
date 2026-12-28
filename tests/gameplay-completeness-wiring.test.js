import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

import { professionCatalog } from '../src/domain/professions/ProfessionCatalog.js';

const REPO_ROOT = fileURLToPath(new URL('../', import.meta.url));
const readText = (rel) => fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
const readJson = (rel) => JSON.parse(readText(rel));

const MODIFIED_GDSCRIPTS = [
  'godot/scripts/launch_menu.gd',
  'godot/scripts/seed_studio_sites.gd',
  'godot/scripts/world_services/world_character_service.gd',
  'godot/scripts/seed_station_craft_economy.gd',
  'godot/scripts/seed_rpg_progression_v2.gd',
  'godot/scripts/life_panels.gd',
  'godot/scripts/seed_hud.gd',
  'godot/scripts/seed_dungeon_delve_runtime.gd',
];

const UI_GDSCRIPTS = [
  'godot/scripts/launch_menu.gd',
  'godot/scripts/life_panels.gd',
  'godot/scripts/seed_hud.gd',
];

const LEGACY_6_RACES = [
  'race_morningstar_human',
  'race_shield_dwarf',
  'race_clockwork_gnome',
  'race_rivervale_halfling',
  'race_ironthorn_half_orc',
  'race_dawn_aasimar',
];

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function sliceConstBlock(source, declPattern, openChar, closeChar) {
  const m = source.match(declPattern);
  assert.ok(m, `Could not locate declaration matching ${declPattern}`);
  const start = m.index + m[0].length - 1;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < source.length; i++) {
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
    if (ch === '#') {
      const nl = source.indexOf('\n', i);
      if (nl === -1) break;
      i = nl;
      continue;
    }
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  assert.fail(`Unclosed block for ${declPattern}`);
}

function topLevelDictKeys(dictBlock) {
  const keys = [];
  let depth = 0;
  let inString = false;
  let escaped = false;
  let i = 0;
  while (i < dictBlock.length) {
    const ch = dictBlock[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === '\\') escaped = true;
      else if (ch === '"') inString = false;
      i++;
      continue;
    }
    if (ch === '#') {
      const nl = dictBlock.indexOf('\n', i);
      if (nl === -1) break;
      i = nl + 1;
      continue;
    }
    if (ch === '{' || ch === '[') {
      depth++;
      i++;
      continue;
    }
    if (ch === '}' || ch === ']') {
      depth--;
      i++;
      continue;
    }
    if (depth === 1 && ch === '"') {
      const end = dictBlock.indexOf('"', i + 1);
      const key = dictBlock.slice(i + 1, end);
      let j = end + 1;
      while (j < dictBlock.length && /\s/.test(dictBlock[j])) j++;
      if (dictBlock[j] === ':') keys.push(key);
      i = end + 1;
      continue;
    }
    i++;
  }
  return keys;
}

test('Pillar 1: LaunchMenu and WorldCharacterService expose all 17 canonical races with legacy 6 preserved first', () => {
  const profiles = readJson('data/characters/race_appearance_profiles.json');
  const expectedEntries = [...profiles.raceOrder].sort();
  assert.equal(expectedEntries.length, 17);

  for (const relPath of [
    'godot/scripts/launch_menu.gd',
    'godot/scripts/world_services/world_character_service.gd',
  ]) {
    const src = readText(relPath);
    const block = sliceConstBlock(src, /const PLAYABLE_RACES: Array\[Dictionary\] = \[/, '[', ']');
    const shortIds = [...block.matchAll(/"id":\s*"([^"]+)"/g)].map((m) => m[1]);
    const entryIds = [...block.matchAll(/"entry_id":\s*"([^"]+)"/g)].map((m) => m[1]);

    assert.equal(shortIds.length, 17, `${relPath} must define 17 playable races`);
    assert.deepEqual(shortIds.slice(0, 6), LEGACY_6_RACES, `${relPath} must preserve legacy 6 races at indices 0..5`);
    assert.deepEqual([...new Set(entryIds)].sort(), expectedEntries, `${relPath} entry_ids must match all 17 canonical races`);
    assert.match(src, /"char_cinder":\s*"race_morningstar_human"/, `${relPath} must preserve legacy save alias char_cinder`);
    assert.match(src, /"char_artisan":\s*"race_shield_dwarf"/, `${relPath} must preserve legacy save alias char_artisan`);
    assert.match(src, /"char_ranger":\s*"race_rivervale_halfling"/, `${relPath} must preserve legacy save alias char_ranger`);
  }

  // Verify every upper/cloak garment referenced in WorldCharacterService and SeedStudioSites is valid
  const registry = readJson('godot/data/full_catalog_registry.json');
  const validIds = new Set(registry.entries.map((e) => e.id));
  const steppeOutfits = readJson('data/characters/steppe_outfits.json');
  for (const item of steppeOutfits.items || []) validIds.add(item.id);
  for (const part of Object.values(steppeOutfits.plans || {})) {
    for (const gId of Object.values(part.slots || {})) validIds.add(gId);
  }
  // Steppe modular garment tokens from steppe_outfits.json
  validIds.add('steppe_deel_outer');
  validIds.add('steppe_falconer_halfcape');

  for (const relPath of [
    'godot/scripts/world_services/world_character_service.gd',
    'godot/scripts/seed_studio_sites.gd',
  ]) {
    const src = readText(relPath);
    for (const m of src.matchAll(/"(?:upper_garment|cloak_garment)":\s*"([^"]+)"/g)) {
      assert.ok(validIds.has(m[1]), `${relPath}: unknown garment ID ${m[1]}`);
    }
  }
});

test('Pillar 1: SeedStudioSites maps all 14 world_atlas_v1 settlements, all 17 race homelands, and keeps Greyharbor Hydro-Mill default', () => {
  const atlas = readJson('godot/data/world_atlas_v1.json');
  const profiles = readJson('data/characters/race_appearance_profiles.json');
  const sitesSrc = readText('godot/scripts/seed_studio_sites.gd');
  const wardrobeSrc = readText('godot/scripts/seed_wardrobe_1p_sync.gd');

  const atlasSiteIds = atlas.sites.map((s) => s.id).sort();
  assert.equal(atlasSiteIds.length, 14);
  const capitalIds = atlas.sites.filter((s) => s.kind === 'capital').map((s) => s.id).sort();
  const townIds = atlas.sites.filter((s) => s.kind === 'town').map((s) => s.id).sort();
  assert.equal(capitalIds.length, 5);
  assert.equal(townIds.length, 9);

  const sitesBlock = sliceConstBlock(sitesSrc, /const SETTLEMENT_SITES: Dictionary = \{/, '{', '}');
  const declaredSiteIds = topLevelDictKeys(sitesBlock).sort();
  assert.deepEqual(declaredSiteIds, atlasSiteIds, 'SETTLEMENT_SITES must map all 14 world_atlas_v1 sites');

  const homelandsBlock = sliceConstBlock(sitesSrc, /const RACE_HOMELANDS: Dictionary = \{/, '{', '}');
  const homelandRaceIds = topLevelDictKeys(homelandsBlock).sort();
  assert.deepEqual(homelandRaceIds, [...profiles.raceOrder].sort(), 'RACE_HOMELANDS must map all 17 canonical races');

  const outfitPresetsBlock = sliceConstBlock(wardrobeSrc, /const OUTFIT_PRESETS: Dictionary = \{/, '{', '}');
  const validOutfitPresets = new Set(topLevelDictKeys(outfitPresetsBlock));

  const starterPresetsBlock = sliceConstBlock(sitesSrc, /const STARTER_PRESETS := \{/, '{', '}');
  for (const m of starterPresetsBlock.matchAll(/"([^"]+)":\s*"([^"]+)"/g)) {
    assert.ok(validOutfitPresets.has(m[2]), `STARTER_PRESETS[${m[1]}] points to missing OUTFIT_PRESETS key ${m[2]}`);
  }
  assert.match(starterPresetsBlock, /"harbor":\s*"harbor_mariner"/);
  assert.match(starterPresetsBlock, /"pilgrim":\s*"royal_morningstar"/);
  assert.match(starterPresetsBlock, /"caravan":\s*"steppe_deel_a"/);

  for (const m of homelandsBlock.matchAll(/"homeland_site_id":\s*"([^"]+)"/g)) {
    assert.ok(atlasSiteIds.includes(m[1]), `homeland_site_id ${m[1]} missing from world_atlas_v1.json`);
  }
  for (const m of homelandsBlock.matchAll(/"homeland_capital_id":\s*"([^"]+)"/g)) {
    assert.ok(capitalIds.includes(m[1]), `homeland_capital_id ${m[1]} is not a world_atlas_v1 capital`);
  }
  for (const m of homelandsBlock.matchAll(/"starter_preset":\s*"([^"]+)"/g)) {
    assert.ok(validOutfitPresets.has(m[1]), `RACE_HOMELANDS starter_preset ${m[1]} missing from OUTFIT_PRESETS`);
  }

  // Default Greyharbor Hydro-Mill spawn preserved while supporting optional homeland starts
  assert.match(sitesSrc, /const DEFAULT_START_SITE_ID: String = "pilot_port_hydro_megacity"/);
  assert.match(sitesSrc, /const DEFAULT_START_DISTRICT_ID: String = "hydro_mill"/);
  assert.match(sitesSrc, /static func resolve_origin_spawn\(/);
  assert.match(readText('godot/scripts/launch_menu.gd'), /"use_homeland_spawn":/);
  assert.match(readText('godot/scripts/world_services/world_character_service.gd'), /func get_homeland_spawn_for_race\(/);
});

test('Pillar 2: All 21 canonical professions, 106-recipe trophy registry, and 14-settlement regional economy are wired', () => {
  const canonical21 = Object.keys(professionCatalog.professions).sort();
  assert.equal(canonical21.length, 21);

  const trophyCatalog = readJson('godot/data/trophy_catalog_v1.json');
  assert.equal(trophyCatalog.recipes.length, 106);

  const atlas = readJson('godot/data/world_atlas_v1.json');
  const atlasSiteIds = atlas.sites.map((s) => s.id).sort();
  const atlasRoadIds = atlas.roads.map((r) => r.id).sort();

  // 2A. SeedStationCraftEconomy
  const econSrc = readText('godot/scripts/seed_station_craft_economy.gd');
  const profBlock = sliceConstBlock(econSrc, /const CANONICAL_PROFESSIONS: Dictionary = \{/, '{', '}');
  assert.deepEqual(topLevelDictKeys(profBlock).sort(), canonical21, 'SeedStationCraftEconomy must cover all 21 canonical professions');

  const profRecipesBlock = sliceConstBlock(econSrc, /const PROFESSION_RECIPES: Dictionary = \{/, '{', '}');
  const recipeProfessions = new Set([...profRecipesBlock.matchAll(/"profession":\s*"([^"]+)"/g)].map((m) => m[1]));
  assert.deepEqual([...recipeProfessions].sort(), canonical21, 'Every one of the 21 canonical professions must have at least one non-free recipe');
  for (const m of profRecipesBlock.matchAll(/"inputs":\s*\{([^}]*)\}/g)) {
    assert.ok(m[1].trim().length > 0, 'PROFESSION_RECIPES must never define free empty-input recipes');
  }

  assert.match(econSrc, /const TROPHY_CATALOG_PATH: String = "res:\/\/data\/trophy_catalog_v1\.json"/);
  assert.match(econSrc, /func _ensure_trophy_recipe_registry\(\)/);
  assert.match(econSrc, /func get_trophy_recipe_registry\(\)/);
  assert.match(econSrc, /func get_all_economy_recipes\(\)/);
  assert.match(econSrc, /func open_profession_station\(/);
  assert.match(econSrc, /func populate_regional_stations\(/);
  assert.match(econSrc, /func get_regional_market_board\(/);
  assert.match(econSrc, /func execute_regional_trade\(/);
  assert.match(econSrc, /func get_inter_regional_trade_routes\(/);

  const hubsBlock = sliceConstBlock(econSrc, /const REGIONAL_SETTLEMENT_HUBS: Dictionary = \{/, '{', '}');
  assert.deepEqual(topLevelDictKeys(hubsBlock).sort(), atlasSiteIds, 'REGIONAL_SETTLEMENT_HUBS must cover all 14 world_atlas_v1 settlements');

  const routesBlock = sliceConstBlock(econSrc, /const INTER_REGIONAL_TRADE_ROUTES: Array\[Dictionary\] = \[/, '[', ']');
  const routeRoadIds = [...routesBlock.matchAll(/"road_id":\s*"([^"]+)"/g)].map((m) => m[1]).sort();
  assert.deepEqual(routeRoadIds, atlasRoadIds, 'INTER_REGIONAL_TRADE_ROUTES must cover all 7 surveyed roads in world_atlas_v1.json');

  // 2B. SeedRpgProgressionV2
  const rpgSrc = readText('godot/scripts/seed_rpg_progression_v2.gd');
  const subBlock = sliceConstBlock(rpgSrc, /const SUB_PROFESSIONS: Dictionary = \{/, '{', '}');
  assert.equal(topLevelDictKeys(subBlock).length, 7, 'SeedRpgProgressionV2 must preserve all 7 legacy sub-professions');

  const canonBlock = sliceConstBlock(rpgSrc, /const CANONICAL_PROFESSIONS_21: Dictionary = \{/, '{', '}');
  assert.deepEqual(topLevelDictKeys(canonBlock).sort(), canonical21, 'SeedRpgProgressionV2 must define all 21 canonical professions');
  assert.match(rpgSrc, /func select_profession\(/);
  assert.match(rpgSrc, /func award_profession_xp\(/);
  assert.match(rpgSrc, /func get_all_profession_states\(/);
  assert.match(rpgSrc, /func get_profession_receipt_rows\(/);
  assert.match(rpgSrc, /"prof21_xp":\s*_prof21_xp\.duplicate\(true\)/);
  assert.match(rpgSrc, /"prof21_rank":\s*_prof21_rank\.duplicate\(true\)/);
});

test('Pillar 3: LifePanels is mounted live inside SeedHud with Freeport UI and real companion party sync', () => {
  const lifeSrc = readText('godot/scripts/life_panels.gd');
  const hudSrc = readText('godot/scripts/seed_hud.gd');
  const portraitManifest = readJson('godot/assets/ui/portraits/manifest.json');
  const validPortraits = new Set(Object.keys(portraitManifest.portraits || {}));

  // LifePanels 7-domain contract & live Freeport UI
  const tabsBlock = sliceConstBlock(lifeSrc, /const PANEL_TABS: Array\[String\] = \[/, '[', ']');
  const tabs = [...tabsBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(tabs, [
    'professions',
    'naming_rights',
    'storage',
    'recipes',
    'shops_estates',
    'factions_routes',
    'party_status',
  ]);
  assert.match(lifeSrc, /signal close_requested\(\)/);
  assert.match(lifeSrc, /static func build_live_receipt\(/);
  assert.match(lifeSrc, /func select_tab\(/);
  assert.match(lifeSrc, /func set_viewport_bounds\(/);
  assert.match(lifeSrc, /func get_rendered_row_count\(/);
  assert.match(lifeSrc, /custom_minimum_size = Vector2\(40\.0, 40\.0\)/, 'LifePanels close medallion must be 40x40');

  // SeedHud LifePanels mount & hotkey + real companion party sync
  assert.match(hudSrc, /const LifePanelsScript := preload\("res:\/\/scripts\/life_panels\.gd"\)/);
  assert.match(hudSrc, /func open_life_panels\(/);
  assert.match(hudSrc, /func close_life_panels\(/);
  assert.match(hudSrc, /func toggle_life_panels\(/);
  assert.match(hudSrc, /func sync_life_panels_from_runtime\(/);
  assert.match(hudSrc, /keycode == KEY_L/);
  assert.match(hudSrc, /func update_companion_party\(/);
  assert.match(hudSrc, /func get_party_roster\(/);
  assert.match(hudSrc, /func _rebuild_party_rail_cards\(/);
  assert.match(hudSrc, /func _rebuild_init_ribbon_cards\(/);
  assert.match(hudSrc, /"party": _party_roster\.duplicate\(true\)/, 'HUD snapshot must expose live _party_roster, not frozen defaults');
  assert.doesNotMatch(hudSrc, /"party": PARTY_DEFAULT_ROSTER/, 'HUD snapshot must not hardcode PARTY_DEFAULT_ROSTER');

  // Verify every portrait ID referenced in SeedHud and SeedDungeonDelveRuntime exists in portrait manifest
  for (const relPath of ['godot/scripts/seed_hud.gd', 'godot/scripts/seed_dungeon_delve_runtime.gd']) {
    const src = readText(relPath);
    for (const m of src.matchAll(/"portrait":\s*"([^"]+)"/g)) {
      assert.ok(validPortraits.has(m[1]), `${relPath}: unknown portrait ID ${m[1]}`);
    }
  }
});

test('Pillar 4: Deepwell 100-floor runtime defines all 10 distinct strata, verified catalog creatures, and 10 milestone boss pools', () => {
  const delveSrc = readText('godot/scripts/seed_dungeon_delve_runtime.gd');
  const registry = readJson('godot/data/full_catalog_registry.json');
  const validCatalogIds = new Set(registry.entries.map((e) => e.id));

  assert.match(delveSrc, /const DEEPWELL_TOTAL_FLOORS: int = 100/);
  const strataBlock = sliceConstBlock(delveSrc, /const DEEPWELL_STRATA: Array\[Dictionary\] = \[/, '[', ']');

  const codes = [...strataBlock.matchAll(/"code":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(codes, [
    'F01-10', 'F11-20', 'F21-30', 'F31-40', 'F41-50',
    'F51-60', 'F61-70', 'F71-80', 'F81-90', 'F91-100',
  ]);

  const themes = [...strataBlock.matchAll(/"theme_id":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(themes).size, 10, 'All 10 strata must have unique architectural theme_ids');

  const names = [...strataBlock.matchAll(/"theme_id":\s*"[^"]+",\s*"name_zh":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(names).size, 10, 'All 10 strata must have unique Chinese geological names');

  const floorRanges = [...strataBlock.matchAll(/"floor_min":\s*(\d+),\s*"floor_max":\s*(\d+)/g)].map((m) => [Number(m[1]), Number(m[2])]);
  assert.equal(floorRanges.length, 10);
  for (let i = 0; i < 10; i++) {
    assert.deepEqual(floorRanges[i], [i * 10 + 1, (i + 1) * 10], `Stratum ${i} must span F${i * 10 + 1}..F${(i + 1) * 10}`);
  }

  const allEntryIds = [...strataBlock.matchAll(/"entry_id":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.ok(allEntryIds.length >= 70, `Expected 4 mobs + 3 boss specs x 10 strata = 70 catalog entries, got ${allEntryIds.length}`);
  for (const eid of allEntryIds) {
    assert.ok(validCatalogIds.has(eid), `Deepwell stratum entry_id ${eid} missing from full_catalog_registry.json`);
  }

  const apexBossEntries = [...strataBlock.matchAll(/"apex_boss":\s*\{[^}]*"entry_id":\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(apexBossEntries.length, 10, 'All 10 strata must define an apex milestone boss');
  assert.ok(new Set(apexBossEntries).size >= 8, `Expected >= 8 distinct apex boss species across 10 strata, got ${new Set(apexBossEntries).size}`);
  assert.equal(apexBossEntries[9], 'c2_mon_boss_cinder_crown_chimera_lord', 'Floor 100 apex boss must be Cinder Crown Chimera Lord');

  assert.match(delveSrc, /static func get_stratum_profile\(/);
  assert.match(delveSrc, /static func get_all_strata\(/);
  assert.match(delveSrc, /static func get_boss_spec_for_floor\(/);
  assert.match(delveSrc, /static func get_floor_milestone_summary\(/);
  assert.match(delveSrc, /func _enrich_layout_for_stratum\(/);
  assert.match(delveSrc, /"party_members":\s*_build_companion_member_records\(/);
});

test('Hygiene & Static GDScript Integrity: valid preloads, zero spaced middots, zero emoji, zero blur shaders or monospace fonts', () => {
  for (const relPath of MODIFIED_GDSCRIPTS) {
    const src = readText(relPath);

    // 1. Every preload("res://...") resolves to a real file in godot/
    for (const m of src.matchAll(/preload\("(res:\/\/[^"]+)"\)/g)) {
      const target = path.join(REPO_ROOT, 'godot', m[1].slice('res://'.length));
      assert.ok(fs.existsSync(target), `${relPath}: broken preload ${m[1]}`);
    }

    // 2. Zero spaced middots (' · ') outside explicit sanitizer replace literals
    const withoutSanitizers = src
      .replace(/\.replace\(" \\u00b7 ",\s*"[^"]*"\)/g, '')
      .replace(/\.replace\(" \u00b7 ",\s*"[^"]*"\)/g, '');
    assert.equal(withoutSanitizers.includes(' \u00b7 '), false, `${relPath}: forbidden spaced middot found`);

    // 3. Zero Unicode emoji
    assert.equal(EMOJI_RE.test(src), false, `${relPath}: forbidden Unicode emoji found`);

    // 4. Zero duplicate top-level func definitions
    const funcNames = [...src.matchAll(/^(?:static\s+)?func\s+([A-Za-z_]\w*)\s*\(/gm)].map((m) => m[1]);
    assert.equal(new Set(funcNames).size, funcNames.length, `${relPath}: duplicate top-level func declaration`);
  }

  for (const relPath of UI_GDSCRIPTS) {
    const src = readText(relPath);
    const lower = src.toLowerCase();
    assert.equal(lower.includes('backdrop_filter'), false, `${relPath}: forbidden backdrop_filter`);
    assert.equal(lower.includes('gaussian_blur'), false, `${relPath}: forbidden gaussian_blur`);
    assert.equal(lower.includes('shadermaterial'), false, `${relPath}: forbidden ShaderMaterial in Freeport UI`);
    for (const mono of ['monospace', 'courier', 'consolas', 'jetbrains mono', 'fira code']) {
      assert.equal(lower.includes(mono), false, `${relPath}: forbidden monospace font token ${mono}`);
    }
  }
});
