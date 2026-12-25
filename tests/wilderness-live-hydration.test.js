import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const REGIONAL_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_regional_stream.gd');
const COMP_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_wilderness_composition.gd');
const SCATTER_PATH = path.join(REPO_ROOT, 'godot/scripts/terrain_services/terrain_scatter_library.gd');
const REGISTRY_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_registry.json');
const ATLAS_PATH = path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json');

const regionalSrc = fs.readFileSync(REGIONAL_PATH, 'utf8');
const compSrc = fs.readFileSync(COMP_PATH, 'utf8');
const scatterSrc = fs.readFileSync(SCATTER_PATH, 'utf8');
const registry = JSON.parse(fs.readFileSync(REGISTRY_PATH, 'utf8'));
const atlas = JSON.parse(fs.readFileSync(ATLAS_PATH, 'utf8'));

const catalogById = new Map((registry.entries ?? []).map(entry => [entry.id, entry]));

const CATALOG_ID_PATTERN = /\b(?:c\d+_[a-z0-9_]+|mc\d*_[a-z0-9_]+|eco_[a-z0-9_]+|lf_[a-z0-9_]+|fnd_[a-z0-9_]+|u_sec_[a-z0-9_]+|pi_item_[a-z0-9_]+)\b/g;
const EMOJI_PATTERN = /\p{Extended_Pictographic}/u;

function extractFunctionBody(source, funcName) {
  const re = new RegExp(`(?:static\\s+)?func\\s+${funcName}\\s*\\([\\s\\S]*?\\n(?=\\n*(?:static\\s+)?func\\s+|class\\s+|$)`);
  const m = source.match(re);
  assert.ok(m, `Expected function ${funcName} to exist`);
  return m[0];
}

function extractConstBlock(source, constName) {
  const start = source.indexOf(`const ${constName}`);
  assert.ok(start >= 0, `Expected const ${constName} to exist`);
  const braceOpen = source.indexOf('{', start);
  const bracketOpen = source.indexOf('[', start);
  const openIdx = (braceOpen >= 0 && (bracketOpen < 0 || braceOpen < bracketOpen)) ? braceOpen : bracketOpen;
  assert.ok(openIdx >= 0, `Expected opening delimiter for const ${constName}`);
  const openChar = source[openIdx];
  const closeChar = openChar === '{' ? '}' : ']';
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '"' && source[i - 1] !== '\\') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === openChar) depth += 1;
    else if (ch === closeChar) {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  assert.fail(`Unclosed const ${constName}`);
}

function extractQuotedStrings(block) {
  const out = [];
  for (const m of block.matchAll(/"([^"]+)"/g)) {
    out.push(m[1]);
  }
  return out;
}

function extractCatalogIdsFromCode(source) {
  const ids = new Set();
  for (const line of source.split('\n')) {
    const code = line.replace(/#.*$/, '');
    for (const m of code.matchAll(/"([^"]+)"/g)) {
      const s = m[1];
      if (/^(?:c\d+_|mc\d*_|eco_|lf_|fnd_|u_sec_|pi_item_)[a-z0-9_]+$/.test(s)) {
        ids.add(s);
      }
    }
  }
  return [...ids];
}

test('1. M2-08 live town precinct dressing bug is fixed cleanly', () => {
  const procBody = extractFunctionBody(regionalSrc, '_process');
  assert.match(procBody, /_town_precinct_dirty/, '_process() must wake pump(false) when _town_precinct_dirty is true');
  assert.match(procBody, /_town_precinct_pending_ids/, '_process() must wake pump(false) while incremental town dressing is pending');

  const pumpBody = extractFunctionBody(regionalSrc, 'pump');
  assert.ok(
    !/_town_precinct_dirty\s*=\s*false[\s\S]{0,80}_sync_active_town_precincts/.test(pumpBody),
    'pump() must NOT clear _town_precinct_dirty before _sync_active_town_precincts completes'
  );
  assert.match(
    pumpBody,
    /if\s+_sync_active_town_precincts\(allow_blocking[\s\S]*?\):\s*\n\s*_town_precinct_dirty\s*=\s*false/,
    'pump() must only clear _town_precinct_dirty when _sync_active_town_precincts returns true'
  );

  const syncBody = extractFunctionBody(regionalSrc, '_sync_active_town_precincts');
  assert.ok(
    !/if\s+not\s+allow_blocking:\s*\n\s*return\b/.test(syncBody),
    '_sync_active_town_precincts must NOT return early on live allow_blocking=false'
  );
  assert.match(syncBody, /if\s+allow_blocking:\s*\n\s*dress_town_precincts\(/, 'blocking mode preserves full dress_town_precincts()');
  assert.match(syncBody, /Time\.get_ticks_usec\(\)\s*>=\s*deadline_usec/, 'live incremental mode respects frame deadline budget');
  assert.match(syncBody, /plan_district_precinct/, 'live incremental mode plans precinct sockets before mounting');
  assert.match(syncBody, /prepare_visual_asset/, 'live incremental mode prepares socket assets asynchronously');
  assert.match(syncBody, /dress_district_precinct/, 'live incremental mode mounts one town precinct per step');
});

test('2. All 4 non-pilot capitals are wired via V5CapitalMasterplanLoader + V5CapitalMasterplanHydrator with valid blueprints', () => {
  assert.match(regionalSrc, /const MasterplanLoader\s*=\s*preload\("res:\/\/scripts\/v5_capital_masterplan_loader\.gd"\)/);
  assert.match(regionalSrc, /const MasterplanHydrator\s*=\s*preload\("res:\/\/scripts\/v5_capital_masterplan_hydrator\.gd"\)/);

  const expectedCapitals = [
    ['capital_copperanvil_ironvein', 'data/worldgen/capitals/copperanvil_masterplan.v1.json'],
    ['capital_emeraldbough_whitebirch', 'data/worldgen/capitals/emeraldbough_masterplan.v1.json'],
    ['capital_ironthorn_frostgate', 'data/worldgen/capitals/ironthorn_masterplan.v1.json'],
    ['capital_morningstar_dawncrest', 'data/worldgen/capitals/morningstar_masterplan.v1.json'],
  ];

  const pathsBlock = extractConstBlock(regionalSrc, 'CAPITAL_MASTERPLAN_PATHS');
  for (const [cityId, relPath] of expectedCapitals) {
    assert.ok(pathsBlock.includes(`"${cityId}"`), `CAPITAL_MASTERPLAN_PATHS must include ${cityId}`);
    assert.ok(pathsBlock.includes(`"../${relPath}"`), `CAPITAL_MASTERPLAN_PATHS must point to ../${relPath}`);

    const absPath = path.join(REPO_ROOT, relPath);
    assert.ok(fs.existsSync(absPath), `Masterplan file must exist: ${relPath}`);
    const mp = JSON.parse(fs.readFileSync(absPath, 'utf8'));
    assert.equal(mp.cityId, cityId, `Blueprint cityId mismatch in ${relPath}`);
    assert.equal(mp.proceduralFallbackAllowed, false, `${cityId} must forbid proceduralFallbackAllowed`);
    assert.equal(mp.randomScatterAllowed, false, `${cityId} must forbid randomScatterAllowed`);
    assert.ok((mp.buildings?.length ?? 0) >= 60, `${cityId} must author >= 60 buildings`);
    assert.ok((mp.props?.length ?? 0) >= 120, `${cityId} must author >= 120 props`);
  }

  const mountBody = extractFunctionBody(regionalSrc, '_mount_capital_masterplan');
  assert.match(mountBody, /hydrate_masterplan/, '_mount_capital_masterplan must invoke V5CapitalMasterplanHydrator.hydrate_masterplan');
  assert.match(mountBody, /_enqueue_capital_fallback/, 'graceful Plan.settlement() fallback must remain wired if blueprint fails');
  assert.match(mountBody, /"with_lighting":\s*false/, 'regional masterplan hydration must not spawn duplicate world lights');

  const configureBody = extractFunctionBody(regionalSrc, 'configure');
  assert.match(
    configureBody,
    /_use_capital_masterplans\s*=\s*climate\.is_valid\(\)\s+or\s+streamed_ground\.is_valid\(\)/,
    'live streaming enables capital masterplans while preserving 6-arg headless_regional_stream.gd legacy pad contract'
  );
  assert.match(regionalSrc, /MasterplanHydrator\.teardown_scene/, 'teardown must cleanly free mounted masterplan roots');
});

test('3. M2-05 SeedSettlementNode is wired safely for procedural villages, post-stations, and camps', () => {
  const initBody = extractFunctionBody(regionalSrc, '_init_procedural_settlements');
  assert.match(initBody, /ClassDB\.class_exists\(&"SeedSettlementNode"\)/, 'must guard with ClassDB.class_exists for safe no-gdext fallback');
  assert.match(initBody, /ClassDB\.instantiate\(&"SeedSettlementNode"\)/, 'must instantiate SeedSettlementNode dynamically via ClassDB');
  assert.match(initBody, /resolve_world_settlements/, 'must resolve deterministic world settlements');
  assert.match(initBody, /"village",\s*"post_station",\s*"camp"/, 'must stream village, post_station, and camp tiers');

  const streamBody = extractFunctionBody(regionalSrc, '_stream_nearby_procedural_settlements');
  assert.match(streamBody, /list_settlements_in_region/, 'must query SeedSettlementNode spatial region API');
  assert.match(streamBody, /get_settlement_json/, 'must hydrate detailed layout from SeedSettlementNode');

  const exitBody = extractFunctionBody(regionalSrc, '_exit_tree');
  assert.match(exitBody, /_cleanup_settlement_node/, '_exit_tree must free SeedSettlementNode without orphan leaks');
});

test('4. Bridges, V6 PostRoadRelief deduplication, enriched roadside lots, and shared river material are wired', () => {
  const paveBody = extractFunctionBody(regionalSrc, '_pave');
  assert.match(paveBody, /is_postroad_relief_owned\(/, '_pave() must coordinate with V6 PostRoadRelief ownership');
  assert.match(paveBody, /_point_in_capital_masterplan\(/, '_pave() must skip flat GradedRoad inside authored capital masterplan bounds');
  assert.match(paveBody, /_build_bridge_span\(/, '_pave() must build arched bridges across river/ravine gaps');
  assert.match(paveBody, /_probe_bridge_bank\(/, '_pave() must verify dry banks on both sides so global floods are never bridged');
  assert.match(regionalSrc, /func set_postroad_relief_owned\(/, 'must expose explicit PostRoadRelief coordination toggle');
  assert.match(regionalSrc, /LiveWildernessPostRoadRelief/, 'must auto-detect live V6 PostRoadRelief sibling to prevent Z-fighting');

  const bridgeBody = extractFunctionBody(regionalSrc, '_build_bridge_span');
  assert.match(bridgeBody, /BridgeSpan_/, 'bridge nodes must be named BridgeSpan_*');
  assert.match(bridgeBody, /BRIDGE_PARAPET_HEIGHT_M/, 'bridge must construct raised parapets');
  assert.match(bridgeBody, /create_trimesh_shape\(\)/, 'bridge must generate walkable trimesh collision');
  assert.match(bridgeBody, /masonry_arch/, 'bridge must support masonry arch styling');
  assert.match(bridgeBody, /timber_arch/, 'bridge must support timber arch styling');

  const roadsideBody = extractFunctionBody(regionalSrc, '_roadside_lots');
  assert.match(roadsideBody, /mc_wild_crossroads_notice_board_lamp/, 'must preserve Round 5 crossroads notice board override');
  assert.match(roadsideBody, /mc_wild_wayside_timber_mile_shrine/, 'must preserve Round 5 wayside mile shrine override');
  assert.match(roadsideBody, /ROADSIDE_BIOME_MARKERS/, 'must select biome-matched roadside shrines, waystations, campfires, signposts');
  assert.match(roadsideBody, /ROADSIDE_HIGHWAY_WATCHTOWERS/, 'must include highway ruined watchtowers/lookouts');
  assert.match(roadsideBody, /"road_lantern"/, 'must retain road_lantern role for live night lighting pool');

  const riverBody = extractFunctionBody(regionalSrc, '_stream_river');
  assert.match(riverBody, /_ensure_river_material\(\)/, '_stream_river() must reuse shared river ShaderMaterial');
  assert.ok(!/ShaderMaterial\.new\(\)/.test(riverBody), '_stream_river() must NOT allocate a new ShaderMaterial per 32m segment');
  assert.ok(!/_uniform_field\(/.test(riverBody), '_stream_river() must NOT allocate new 1x1 ImageTextures per 32m segment');

  const ensureRiverBody = extractFunctionBody(regionalSrc, '_ensure_river_material');
  assert.match(ensureRiverBody, /_river_vel_tex\s*=\s*_uniform_field\(/, 'shared 1x1 default velocity texture created once');
  assert.match(ensureRiverBody, /_river_height_tex\s*=\s*_uniform_field\(/, 'shared 1x1 default height texture created once');
});

test('5. wild_cluster() covers all 13 biome belts + 7 POI archetypes with ZERO static deer/creatures', () => {
  const atlasBeltIds = (atlas.belts ?? []).map(b => b.id);
  assert.equal(atlasBeltIds.length, 13, 'world_atlas_v1.json should define 13 biome belts');

  const templatesBlock = extractConstBlock(compSrc, 'WILD_POI_TEMPLATES');
  for (const beltId of atlasBeltIds) {
    assert.ok(
      templatesBlock.includes(`"${beltId}":`),
      `WILD_POI_TEMPLATES must cover atlas biome belt "${beltId}"`
    );
  }

  const requiredArchetypes = [
    'ruined_watchtower',
    'abandoned_camp',
    'wayshrine',
    'rocky_cairn',
    'herb_glade',
    'standing_stones',
    'weathered_ruins',
  ];
  for (const arch of requiredArchetypes) {
    assert.ok(
      templatesBlock.includes(`"archetype": "${arch}"`),
      `WILD_POI_TEMPLATES must include POI archetype "${arch}"`
    );
  }

  // Static creature/deer props must be completely absent from wild_cluster & templates
  assert.ok(!compSrc.includes('c4_wildlife_deer'), 'c4_wildlife_deer must be removed from seed_wilderness_composition.gd');
  assert.ok(!compSrc.includes('c2_fauna_forest_sika_deer'), 'c2_fauna_forest_sika_deer must be removed from seed_wilderness_composition.gd');
  assert.ok(!regionalSrc.includes('c4_wildlife_deer'), 'c4_wildlife_deer must be removed from seed_regional_stream.gd');
  assert.ok(!regionalSrc.includes('c2_fauna_forest_sika_deer'), 'c2_fauna_forest_sika_deer must be removed from seed_regional_stream.gd');

  const templateAssetIds = extractCatalogIdsFromCode(templatesBlock);
  assert.ok(templateAssetIds.length >= 60, `Expected rich POI asset diversity (>= 60 unique IDs), got ${templateAssetIds.length}`);
  for (const id of templateAssetIds) {
    const entry = catalogById.get(id);
    assert.ok(entry, `WILD_POI_TEMPLATES asset "${id}" must exist in full_catalog_registry.json`);
    assert.ok(
      !['creature', 'fauna', 'pet'].includes(entry.category),
      `WILD_POI_TEMPLATES asset "${id}" must NOT be static wildlife (category=${entry.category})`
    );
  }

  // Verify M2-09 parity digests remain untouched
  assert.match(compSrc, /1b369906e063e26a4e9d6db1fac57e969c7a2dd6613323396cbf1d271a2eb2eb/);
  assert.match(compSrc, /7a07fc0717cd02d5c6d575d63416f95038ba28732fdda8b2aa4e20a0cafbaf6f/);
});

test('6. terrain_scatter_library.gd expands CATALOG_SCATTER_POOLS to 40+ verified IDs and caches LOD0 meshes per asset ID', () => {
  const poolBlock = extractConstBlock(scatterSrc, 'CATALOG_SCATTER_POOLS');
  const poolIds = extractCatalogIdsFromCode(poolBlock);
  assert.ok(
    poolIds.length >= 40,
    `CATALOG_SCATTER_POOLS must contain >= 40 unique verified IDs (got ${poolIds.length})`
  );

  // Preserve required IDs checked by headless_v03_terrain_pbr.gd
  for (const requiredId of [
    'c1_flora_summer_canopy_white_oak',
    'c10_bir_tiered_canopy_ancient_oak',
    'c1_flora_dawn_briar_rose_bush',
    'c10_bir_hydrangea_bloom_shrub',
    'c10_alp_red_moss_boulder_pile',
    'c8_lnd_boulder_windbreak_hollow',
  ]) {
    assert.ok(poolIds.includes(requiredId), `CATALOG_SCATTER_POOLS must preserve ${requiredId}`);
  }

  for (const id of poolIds) {
    const entry = catalogById.get(id);
    assert.ok(entry, `Scatter pool asset "${id}" must exist in full_catalog_registry.json`);
    assert.equal(entry.worldBakeRoute, 'world_glb', `Scatter pool asset "${id}" must have worldBakeRoute=world_glb`);
    assert.ok(typeof entry.glbRelPath === 'string' && entry.glbRelPath.length > 0, `Scatter pool asset "${id}" must have non-empty glbRelPath`);
  }

  // Verify static per-asset-ID LOD0 cache checked BEFORE GLTFDocument.append_from_buffer()
  const extractBody = extractFunctionBody(scatterSrc, 'extract_catalog_lod0_mesh');
  const cacheCheckIdx = extractBody.indexOf('_lod0_asset_mesh_cache.has(cache_id)');
  const appendIdx = extractBody.indexOf('append_from_buffer');
  assert.ok(cacheCheckIdx >= 0, 'extract_catalog_lod0_mesh must check _lod0_asset_mesh_cache by asset ID');
  assert.ok(appendIdx > cacheCheckIdx, 'LOD0 cache lookup must execute BEFORE GLTFDocument.append_from_buffer()');
  assert.match(extractBody, /_lod0_asset_mesh_cache\[cache_id\]\s*=\s*ok_res/, 'extracted LOD0 mesh must be stored in _lod0_asset_mesh_cache');
});

test('7. Every catalog asset ID across all 3 edited GDScript files is verified in full_catalog_registry.json with valid GLB', () => {
  const files = [
    ['seed_regional_stream.gd', regionalSrc],
    ['seed_wilderness_composition.gd', compSrc],
    ['terrain_scatter_library.gd', scatterSrc],
  ];
  const invalid = [];
  let totalChecked = 0;

  for (const [label, src] of files) {
    const ids = extractCatalogIdsFromCode(src);
    for (const id of ids) {
      totalChecked += 1;
      const entry = catalogById.get(id);
      if (!entry) {
        invalid.push(`${label}: ${id} (missing from full_catalog_registry.json)`);
        continue;
      }
      if (entry.worldBakeRoute !== 'world_glb' || !entry.glbRelPath) {
        invalid.push(`${label}: ${id} (route=${entry.worldBakeRoute}, glbRelPath="${entry.glbRelPath}")`);
      }
    }
  }

  assert.ok(totalChecked >= 120, `Expected >= 120 catalog ID references verified, got ${totalChecked}`);
  assert.deepEqual(invalid, [], `Invalid or non-GLB catalog IDs found:\n${invalid.join('\n')}`);
});

test('8. GDScript structural sanity, preloads, and hygiene (zero spaced middots, zero Unicode emoji)', () => {
  const files = [
    ['godot/scripts/seed_regional_stream.gd', regionalSrc],
    ['godot/scripts/seed_wilderness_composition.gd', compSrc],
    ['godot/scripts/terrain_services/terrain_scatter_library.gd', scatterSrc],
    ['tests/wilderness-live-hydration.test.js', fs.readFileSync(__filename, 'utf8')],
  ];

  for (const [relPath, text] of files) {
    assert.ok(!text.includes(' \u00b7 '), `${relPath} must not contain spaced middot separator`);
    assert.ok(!EMOJI_PATTERN.test(text), `${relPath} must not contain Unicode emoji`);
  }

  // Verify every preload("res://...") in the 3 GDScript files resolves to an existing file
  for (const [label, src] of [
    ['seed_regional_stream.gd', regionalSrc],
    ['seed_wilderness_composition.gd', compSrc],
    ['terrain_scatter_library.gd', scatterSrc],
  ]) {
    for (const m of src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)) {
      const target = path.join(REPO_ROOT, 'godot', m[1]);
      assert.ok(fs.existsSync(target), `${label} preload target missing: res://${m[1]}`);
    }

    // Verify no duplicate top-level function definitions
    const seenFuncs = new Set();
    for (const m of src.matchAll(/^(?:static\s+)?func\s+([a-zA-Z0-9_]+)\s*\(/gm)) {
      const fn = m[1];
      assert.ok(!seenFuncs.has(fn), `${label} has duplicate function definition: ${fn}`);
      seenFuncs.add(fn);
    }
  }
});
