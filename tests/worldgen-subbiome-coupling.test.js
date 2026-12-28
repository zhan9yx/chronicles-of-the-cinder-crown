import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO_ROOT = path.resolve(import.meta.dirname, '..');
const RULES_PATH = path.join(REPO_ROOT, 'godot/data/full_catalog_biome_rules.json');
const POOL_PATH = path.join(REPO_ROOT, 'godot/data/world_asset_pool_v1.json');
const ATLAS_PATH = path.join(REPO_ROOT, 'godot/data/world_atlas_v1.json');

const TOUCHED_CODE_FILES = [
  'godot/scripts/seed_atmosphere_weather_v2.gd',
  'godot/scripts/seed_lighting_frame.gd',
  'godot/scripts/world_services/world_presentation_service.gd',
  'godot/shaders/seed_terrain_triplanar_pbr.gdshader',
  'godot/scripts/terrain_services/terrain_mesh_uploader.gd',
  'godot/scripts/seed_ecotone_stream.gd',
];

const EXPECTED_SUB_BIOMES = [
  'birch_sunlit_grove',
  'ancient_dense_pinewood',
  'mistfen_willow_mire',
  'highland_windswept_larch',
  'alpine_frost_ridge',
  'cinder_charred_thicket',
  'coastal_saltmarsh_harbor',
  'steppe_windgrass_plateau',
  'amber_canyon_badlands',
  'dawncrest_alluvial_farmland',
  'underdark_mycelium_cavern',
  'deepwell_salt_karst_darkriver',
];

const REQUIRED_SUB_BIOME_KEYS = [
  'macro_biome',
  'belt_ids',
  'elevation_band_m',
  'patch_scale_m',
  'canopy_density_range',
  'tree_species_weights',
  'ground_material_hint',
  'lighting_mood',
  'regional_buildings',
  'lair_archetypes',
  'danger_tier_band',
  'fauna_and_monsters',
];

const EXPECTED_MACRO_BIOMES = [
  'coastal_harbor',
  'emerald_forest',
  'steppe_grassland',
  'highland_alpine',
  'arid_desert',
  'volcanic_ash',
  'deepwell_subterranean',
  'urban_capital',
];

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function loadJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function stripCommentsAndStringsForBraces(source, isShader) {
  let out = '';
  let i = 0;
  while (i < source.length) {
    const ch = source[i];
    const next = source[i + 1];
    if (isShader && ch === '/' && next === '/') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (isShader && ch === '/' && next === '*') {
      i += 2;
      while (i < source.length && !(source[i] === '*' && source[i + 1] === '/')) i++;
      i += 2;
      continue;
    }
    if (!isShader && ch === '#') {
      while (i < source.length && source[i] !== '\n') i++;
      continue;
    }
    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      while (i < source.length) {
        if (source[i] === '\\') {
          i += 2;
          continue;
        }
        if (source[i] === quote) {
          i++;
          break;
        }
        if (source[i] === '\n') break;
        i++;
      }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

test('full_catalog_biome_rules.json preserves 8 macro biomes and populates steppe_grassland habitat_slots', () => {
  const rules = loadJson(RULES_PATH);
  const pool = loadJson(POOL_PATH);
  const validIds = new Set(pool.entries.map((entry) => entry.assetId));

  assert.ok(rules.biome_aliases && Object.keys(rules.biome_aliases).length > 0);
  for (const macroId of EXPECTED_MACRO_BIOMES) {
    assert.ok(rules.biomes[macroId], `Missing macro biome: ${macroId}`);
  }

  const steppeSlots = rules.biomes.steppe_grassland.habitat_slots;
  assert.ok(steppeSlots && typeof steppeSlots === 'object', 'steppe_grassland.habitat_slots must exist');
  for (const slotKey of ['flora', 'groundcover', 'shrubs', 'rocks', 'wonders', 'wildlife']) {
    assert.ok(Array.isArray(steppeSlots[slotKey]) && steppeSlots[slotKey].length > 0,
      `steppe_grassland.habitat_slots.${slotKey} must be non-empty`);
    for (const id of steppeSlots[slotKey]) {
      assert.ok(validIds.has(id), `Invalid steppe asset ID: ${id}`);
    }
  }
});

test('all 12 sub_biomes exist, cover all 13 atlas belts, and reference 100% real pool asset IDs', () => {
  const rules = loadJson(RULES_PATH);
  const pool = loadJson(POOL_PATH);
  const atlas = loadJson(ATLAS_PATH);
  const validIds = new Set(pool.entries.map((entry) => entry.assetId));

  assert.ok(rules.sub_biomes && typeof rules.sub_biomes === 'object');
  const subKeys = Object.keys(rules.sub_biomes);
  assert.equal(subKeys.length, 12, 'Expected exactly 12 sub_biomes');
  assert.deepEqual([...subKeys].sort(), [...EXPECTED_SUB_BIOMES].sort());

  const coveredBelts = new Set();
  const allWiredIds = new Set();

  for (const sbId of EXPECTED_SUB_BIOMES) {
    const sb = rules.sub_biomes[sbId];
    for (const key of REQUIRED_SUB_BIOME_KEYS) {
      assert.ok(Object.hasOwn(sb, key), `${sbId} missing required field ${key}`);
    }
    assert.ok(rules.biomes[sb.macro_biome], `${sbId} has unknown macro_biome: ${sb.macro_biome}`);
    assert.ok(Array.isArray(sb.belt_ids) && sb.belt_ids.length > 0, `${sbId} must have belt_ids`);
    for (const b of sb.belt_ids) coveredBelts.add(b);

    assert.equal(sb.elevation_band_m.length, 2);
    assert.ok(sb.elevation_band_m[0] < sb.elevation_band_m[1]);
    assert.ok(sb.patch_scale_m > 0);
    assert.equal(sb.canopy_density_range.length, 2);
    assert.ok(sb.canopy_density_range[0] >= 0 && sb.canopy_density_range[1] <= 1);
    assert.ok(sb.canopy_density_range[0] <= sb.canopy_density_range[1]);

    for (const k of ['turf_duff_blend', 'duff_tint', 'moss_boost']) {
      assert.ok(Object.hasOwn(sb.ground_material_hint, k), `${sbId} ground_material_hint missing ${k}`);
    }
    for (const k of ['fog_density_mult', 'sky_tint', 'sky_tint_weight', 'ambient_tint', 'ambient_tint_weight', 'under_canopy_dim']) {
      assert.ok(Object.hasOwn(sb.lighting_mood, k), `${sbId} lighting_mood missing ${k}`);
    }

    assert.equal(sb.danger_tier_band.length, 2);
    assert.ok(sb.danger_tier_band[0] <= sb.danger_tier_band[1]);

    for (const [id, weight] of Object.entries(sb.tree_species_weights)) {
      assert.ok(validIds.has(id), `${sbId}.tree_species_weights unknown asset ID: ${id}`);
      assert.ok(weight > 0, `${sbId}.tree_species_weights weight must be > 0 for ${id}`);
      allWiredIds.add(id);
    }
    for (const listKey of ['regional_buildings', 'lair_archetypes', 'fauna_and_monsters']) {
      assert.ok(Array.isArray(sb[listKey]) && sb[listKey].length > 0, `${sbId}.${listKey} must be non-empty`);
      for (const id of sb[listKey]) {
        assert.ok(validIds.has(id), `${sbId}.${listKey} unknown asset ID: ${id}`);
        allWiredIds.add(id);
      }
    }
  }

  for (const belt of atlas.belts) {
    assert.ok(coveredBelts.has(belt.id), `Atlas belt "${belt.id}" not mapped by any sub_biome`);
  }

  // Verify every asset ID across habitat_slots and wilderness_habitat_profiles is also valid
  for (const [biomeId, biome] of Object.entries(rules.biomes)) {
    for (const slotGroupKey of ['habitat_slots', 'marsh_fen_habitat_slots']) {
      if (!biome[slotGroupKey]) continue;
      for (const [slotName, ids] of Object.entries(biome[slotGroupKey])) {
        for (const id of ids) {
          assert.ok(validIds.has(id), `${biomeId}.${slotGroupKey}.${slotName} unknown asset ID: ${id}`);
        }
      }
    }
  }

  // Verify previously dormant asset packs are actively wired into sub_biomes
  const requiredPrefixes = [
    'c7_homeb_',
    'c9_dws_',
    'c10_udk_',
    'c3_sk_',
    'c4_sk_',
    'c3_mf_',
    'c4_mf_',
    'c3_pi_',
    'c4_pi_',
    'c6_guild_',
    'c10_frm_',
    'c1_rural_',
    'c7_dw_',
    'c1_sub_',
  ];
  for (const prefix of requiredPrefixes) {
    const matched = [...allWiredIds].filter((id) => id.startsWith(prefix));
    assert.ok(matched.length > 0, `Expected dormant pack prefix "${prefix}" to be wired in sub_biomes`);
  }
});

test('touched GDScript and shader files satisfy syntax, preload, hygiene, and coupling contracts', () => {
  for (const relPath of TOUCHED_CODE_FILES) {
    const fullPath = path.join(REPO_ROOT, relPath);
    const content = fs.readFileSync(fullPath, 'utf8');
    const isShader = relPath.endsWith('.gdshader');

    // Hygiene: no spaced middot, no Unicode emoji, no ParticleProcessMaterial, no static Seed*Node types
    assert.equal(content.includes(' · '), false, `${relPath} must not contain spaced middot`);
    assert.equal(EMOJI_RE.test(content), false, `${relPath} must not contain Unicode emoji`);
    if (!isShader) {
      assert.equal(/:\s*ParticleProcessMaterial\b|ParticleProcessMaterial\.new\(/.test(content), false,
        `${relPath} must not use ParticleProcessMaterial`);
      assert.equal(/:\s*Seed[A-Za-z0-9_]*Node\b/.test(content), false,
        `${relPath} must not declare static Seed*Node types`);
    }

    // Balanced delimiters outside comments/strings
    const stripped = stripCommentsAndStringsForBraces(content, isShader);
    const opens = { '(': 0, '{': 0, '[': 0 };
    const closes = { ')': '(', '}': '{', ']': '[' };
    for (const ch of stripped) {
      if (Object.hasOwn(opens, ch)) opens[ch]++;
      else if (Object.hasOwn(closes, ch)) opens[closes[ch]]--;
      for (const k of ['(', '{', '[']) {
        assert.ok(opens[k] >= 0, `${relPath} has unbalanced closing delimiter for "${k}"`);
      }
    }
    assert.equal(opens['('], 0, `${relPath} has unbalanced parentheses`);
    assert.equal(opens['{'], 0, `${relPath} has unbalanced braces`);
    assert.equal(opens['['], 0, `${relPath} has unbalanced brackets`);

    // Verify all res:// preload/load/include targets exist on disk
    const resMatches = content.matchAll(/(?:preload|load|#include)\(\s*"(res:\/\/[^"]+)"\s*\)|#include\s+"(res:\/\/[^"]+)"/g);
    for (const match of resMatches) {
      const resPath = match[1] || match[2];
      const diskPath = path.join(REPO_ROOT, 'godot', resPath.slice('res://'.length));
      assert.ok(fs.existsSync(diskPath), `${relPath} references missing resource: ${resPath}`);
    }
  }

  // Verify Wave 1A coupling entry points across each file
  const atmo = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/seed_atmosphere_weather_v2.gd'), 'utf8');
  assert.match(atmo, /func set_biome_context\(ctx:\s*Dictionary\)/);
  assert.match(atmo, /intent\["biome_atmo"\]\s*=/);

  const lf = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/seed_lighting_frame.gd'), 'utf8');
  assert.match(lf, /func resolve_sub_biome_lighting_mood\(biome_atmo:\s*Dictionary\)/);
  assert.match(lf, /merged\["biome_atmo"\]\s*=/);
  for (const sbId of EXPECTED_SUB_BIOMES) {
    assert.ok(lf.includes(`"${sbId}"`), `seed_lighting_frame.gd missing mood entry for ${sbId}`);
  }

  const pres = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/world_services/world_presentation_service.gd'), 'utf8');
  assert.match(pres, /func sample_biome_atmosphere_context\(pos:\s*Vector3\)/);
  assert.match(pres, /_atmosphere_v2\.call\("set_biome_context"/);
  assert.match(pres, /_sky_biome_alpine/);

  const shader = fs.readFileSync(path.join(REPO_ROOT, 'godot/shaders/seed_terrain_triplanar_pbr.gdshader'), 'utf8');
  assert.match(shader, /uniform float u_canopy_density\s*:\s*hint_range\(0\.0,\s*1\.0\)\s*=\s*0\.0;/);
  assert.match(shader, /uniform float u_ground_duff_strength\s*:\s*hint_range\(0\.0,\s*1\.0\)\s*=\s*0\.0;/);
  assert.match(shader, /uniform vec3 u_sub_biome_tint\s*:\s*source_color\s*=\s*vec3\(1\.0,\s*1\.0,\s*1\.0\);/);

  const uploader = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/terrain_services/terrain_mesh_uploader.gd'), 'utf8');
  assert.match(uploader, /func set_sub_biome_surface_params\(canopy_density:\s*float,\s*duff_strength:\s*float,\s*tint:\s*Color\)/);
  assert.match(uploader, /"u_canopy_density"/);
  assert.match(uploader, /"u_ground_duff_strength"/);
  assert.match(uploader, /"u_sub_biome_tint"/);

  const ecotone = fs.readFileSync(path.join(REPO_ROOT, 'godot/scripts/seed_ecotone_stream.gd'), 'utf8');
  assert.match(ecotone, /RULES_PATH\s*:=\s*"res:\/\/data\/full_catalog_biome_rules\.json"/);
  assert.match(ecotone, /func resolve_sub_biome_id\(/);
  assert.match(ecotone, /tree_species_weights/);
  assert.match(ecotone, /regional_buildings/);
});
