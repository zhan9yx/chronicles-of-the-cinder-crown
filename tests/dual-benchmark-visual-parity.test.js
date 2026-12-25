import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const HYDRATOR_PATH = path.join(REPO_ROOT, 'godot/scripts/v5_capital_masterplan_hydrator.gd');
const LIGHTING_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_lighting_frame.gd');
const VOXEL_RESP_PATH = path.join(REPO_ROOT, 'godot/shaders/seed_voxel_response.gdshaderinc');
const WATER_PATH = path.join(REPO_ROOT, 'godot/scripts/seed_water_domain_renderer.gd');
const LOCAL_STAMPS_PATH = path.join(REPO_ROOT, 'godot/data/local_stamps_v1.json');
const VOXEL_ATLAS_PATH = path.join(REPO_ROOT, 'godot/shaders/voxel_atlas.gdshader');
const SURFACE_ARRAY_PATH = path.join(REPO_ROOT, 'godot/shaders/seed_surface_array.gdshaderinc');

const CAPITAL_FILES = [
  'greyharbor_masterplan.v1.json',
  'ironthorn_masterplan.v1.json',
  'copperanvil_masterplan.v1.json',
  'emeraldbough_masterplan.v1.json',
  'morningstar_masterplan.v1.json',
];

const hydratorSrc = fs.readFileSync(HYDRATOR_PATH, 'utf8');
const lightingSrc = fs.readFileSync(LIGHTING_PATH, 'utf8');
const voxelRespSrc = fs.readFileSync(VOXEL_RESP_PATH, 'utf8');
const waterSrc = fs.readFileSync(WATER_PATH, 'utf8');
const localStamps = JSON.parse(fs.readFileSync(LOCAL_STAMPS_PATH, 'utf8'));

function extractFunctionBody(source, funcName) {
  const re = new RegExp(`(?:static\\s+)?func\\s+${funcName}\\s*\\([\\s\\S]*?\\n(?=\\n*(?:##[^\\n]*\\n)*(?:static\\s+)?func\\s+|class\\s+|$)`);
  const m = source.match(re);
  assert.ok(m, `Expected function ${funcName} to exist`);
  return m[0];
}

function extractConstBlock(source, constName) {
  const start = source.indexOf(`const ${constName}`);
  assert.ok(start >= 0, `Expected const ${constName} to exist`);
  const eqIdx = source.indexOf('=', start);
  assert.ok(eqIdx >= 0, `Expected '=' for const ${constName}`);
  const braceOpen = source.indexOf('{', eqIdx);
  const bracketOpen = source.indexOf('[', eqIdx);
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

function extractDictEntry(block, key) {
  const needle = `"${key}": {`;
  const start = block.indexOf(needle);
  assert.ok(start >= 0, `Expected dictionary entry "${key}"`);
  const openIdx = block.indexOf('{', start);
  let depth = 0;
  let inStr = false;
  for (let i = openIdx; i < block.length; i += 1) {
    const ch = block[i];
    if (ch === '"' && block[i - 1] !== '\\') {
      inStr = !inStr;
      continue;
    }
    if (inStr) continue;
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) return block.slice(start, i + 1);
    }
  }
  assert.fail(`Unclosed dictionary entry "${key}"`);
}

function readNumField(block, fieldName) {
  const m = block.match(new RegExp(`"${fieldName}":\\s*([+-]?\\d+(?:\\.\\d+)?|[A-Z0-9_]+)`));
  assert.ok(m, `Expected numeric field "${fieldName}"`);
  if (/^[A-Z0-9_]+$/.test(m[1])) {
    const constMatch = lightingSrc.match(new RegExp(`const\\s+${m[1]}:\\s*float\\s*=\\s*([+-]?\\d+(?:\\.\\d+)?)`));
    assert.ok(constMatch, `Could not resolve constant ${m[1]} for field ${fieldName}`);
    return Number(constMatch[1]);
  }
  return Number(m[1]);
}

function readColorField(block, fieldName) {
  const m = block.match(new RegExp(`"${fieldName}":\\s*Color\\(\\s*([0-9.]+)\\s*,\\s*([0-9.]+)\\s*,\\s*([0-9.]+)`));
  assert.ok(m, `Expected Color field "${fieldName}"`);
  return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
}

function stripGlslComments(src) {
  return src.split('\n').map((line) => line.replace(/\/\/.*$/, '')).join('\n');
}

test('1. All 5 capital masterplans achieve substantial MultiMesh prop batching draw-call reduction', () => {
  const nonInstancedRolesBlock = extractConstBlock(hydratorSrc, 'NON_INSTANCED_INTERACTIVE_ROLES');
  const blockedRoles = new Set([...nonInstancedRolesBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));

  let totalProps = 0;
  let totalInstancedProps = 0;
  let totalBatches = 0;
  let totalDrawCallsSaved = 0;

  for (const filename of CAPITAL_FILES) {
    const mpPath = path.join(REPO_ROOT, 'data/worldgen/capitals', filename);
    assert.ok(fs.existsSync(mpPath), `Masterplan JSON must exist: ${filename}`);
    const mp = JSON.parse(fs.readFileSync(mpPath, 'utf8'));
    const props = mp.props ?? [];
    assert.ok(props.length >= 120, `${filename} must author >= 120 props (got ${props.length})`);

    const countsByAsset = new Map();
    for (const p of props) {
      const role = String(p.propRole ?? '').toLowerCase();
      if (p.interactive || p.interactable || p.interactableId || blockedRoles.has(role)) continue;
      countsByAsset.set(p.assetId, (countsByAsset.get(p.assetId) ?? 0) + 1);
    }

    let instancedInCity = 0;
    let batchesInCity = 0;
    let savedInCity = 0;
    for (const [, count] of countsByAsset.entries()) {
      if (count >= 2) {
        instancedInCity += count;
        batchesInCity += 1;
        savedInCity += count - 1;
      }
    }

    const instancedRatio = instancedInCity / props.length;
    const drawReductionRatio = savedInCity / props.length;
    assert.ok(
      batchesInCity >= 20,
      `${filename}: expected >= 20 repeated prop MultiMesh batches (got ${batchesInCity})`
    );
    assert.ok(
      instancedRatio >= 0.80,
      `${filename}: expected >= 80% props eligible for MultiMesh batching (got ${(instancedRatio * 100).toFixed(1)}%)`
    );
    assert.ok(
      drawReductionRatio >= 0.65,
      `${filename}: expected >= 65% prop draw-call reduction via MultiMesh (got ${(drawReductionRatio * 100).toFixed(1)}%)`
    );

    totalProps += props.length;
    totalInstancedProps += instancedInCity;
    totalBatches += batchesInCity;
    totalDrawCallsSaved += savedInCity;
  }

  assert.ok(totalProps >= 950, `Expected >= 950 authored props across 5 capitals (got ${totalProps})`);
  assert.ok(totalInstancedProps >= 850, `Expected >= 850 instanced props across 5 capitals (got ${totalInstancedProps})`);
  assert.ok(totalBatches >= 120, `Expected >= 120 MultiMesh batches across 5 capitals (got ${totalBatches})`);
  assert.ok(totalDrawCallsSaved >= 700, `Expected >= 700 draw calls saved across 5 capitals (got ${totalDrawCallsSaved})`);
});

test('2. V5CapitalMasterplanHydrator wires automatic MultiMeshInstance3D prop instancing, custom_aabb, visibility ranges, and all-weather streetlamp hooks', () => {
  assert.match(hydratorSrc, /const LightingFrame = preload\("res:\/\/scripts\/seed_lighting_frame\.gd"\)/);
  assert.match(hydratorSrc, /const DEFAULT_PROP_INSTANCING_ENABLED: bool = true/);
  assert.match(hydratorSrc, /const DEFAULT_PROP_INSTANCING_MIN_COUNT: int = 2/);
  assert.match(hydratorSrc, /var enable_prop_instancing: bool = DEFAULT_PROP_INSTANCING_ENABLED/);

  const instBody = extractFunctionBody(hydratorSrc, '_hydrate_props_with_instancing');
  assert.match(instBody, /MultiMesh\.new\(\)/, 'must build MultiMesh resources for repeated props');
  assert.match(instBody, /MultiMeshInstance3D\.new\(\)/, 'must mount MultiMeshInstance3D batches');
  assert.match(instBody, /mm\.custom_aabb = combined_aabb/, 'must assign exact union custom_aabb on MultiMesh');
  assert.match(instBody, /mmi\.custom_aabb = combined_aabb/, 'must assign exact union custom_aabb on MultiMeshInstance3D');
  assert.match(instBody, /mmi\.visibility_range_end = vis_end_m/, 'must configure role-tuned visibility_range_end');
  assert.match(instBody, /mmi\.visibility_range_end_margin = DEFAULT_PROP_VISIBILITY_MARGIN_M/, 'must configure visibility_range_end_margin');
  assert.match(instBody, /RenderingServer\.get_rendering_device\(\) == null/, 'headless transform sidecar must activate only without RenderingDevice');
  assert.match(instBody, /anchor\.set_meta\("is_snapshot_anchor", true\)/, 'batched prop provenance anchors must mark is_snapshot_anchor for snapshot deduplication');
  assert.match(instBody, /proto\.free\(\)/, 'prototype GLB must be freed synchronously (0 orphan leaks)');
  assert.match(instBody, /"draw_calls_saved": draw_calls_saved/, 'hydration report must surface draw_calls_saved telemetry');

  // Verify role visibility range lookup covers lamps, benches, stalls, planters, bollards, banners
  const visBlock = extractConstBlock(hydratorSrc, 'PROP_ROLE_VISIBILITY_RANGE_M');
  for (const role of ['streetlamp', 'bench', 'market_stall', 'planter', 'bollard', 'banner']) {
    assert.ok(visBlock.includes(`"${role}":`), `PROP_ROLE_VISIBILITY_RANGE_M must define visibility range for "${role}"`);
  }

  // Verify all-weather street-lantern emissive & selective point lighting hooks
  const fixturesBody = extractFunctionBody(hydratorSrc, '_build_accent_fixture_lights');
  assert.match(fixturesBody, /role == "streetlamp"/, 'must wire selective point lighting for streetlamp fixtures');
  assert.match(fixturesBody, /role == "shopfront_display"/, 'must wire warm non-shadowing spill lights for shopfront_display fixtures');
  assert.match(fixturesBody, /fixture_shadow_lights_max/, 'must cap selective shadows via SeedQualityProfile.fixture_shadow_lights_max');
  assert.match(fixturesBody, /SHADOW_DUAL_PARABOLOID/, 'selective fixture shadows must use dual-paraboloid budget mode');

  const applyCondBody = extractFunctionBody(hydratorSrc, 'apply_lighting_condition');
  assert.match(applyCondBody, /LightingFrame\.resolve_dual_benchmark_frame\(/, 'apply_lighting_condition must resolve via SeedLightingFrame');
  assert.match(applyCondBody, /_apply_emissive_and_surface_weather\(/, 'apply_lighting_condition must sync lantern/shopfront emissives & surface wetness');

  const emSyncBody = extractFunctionBody(hydratorSrc, '_apply_emissive_and_surface_weather');
  assert.match(emSyncBody, /overcast_window_emissive_boost/, 'must propagate overcast_window_emissive_boost');
  assert.match(emSyncBody, /seed_vr_wet_roughness_floor/, 'must push non-puddle wet roughness floor to surface shaders');
  assert.match(emSyncBody, /seed_vr_puddle_roughness_floor/, 'must push puddle roughness floor to surface shaders');
  assert.match(emSyncBody, /seed_vr_ao_light_affect_max/, 'must push AO_LIGHT_AFFECT <= 0.24 ceiling to surface shaders');

  const cleanupBody = extractFunctionBody(hydratorSrc, 'cleanup');
  assert.match(cleanupBody, /_emissive_material_pool\.clear\(\)/, 'cleanup() must release pooled emissive materials');
  assert.match(cleanupBody, /_emissive_bindings\.clear\(\)/, 'cleanup() must release emissive bindings');
});

test('3. SeedLightingFrame enforces all 6 dual-benchmark weather presets, wet roughness floors, overcast emissive boost, and legacy contract compatibility', () => {
  // Preserve legacy V5_BASELINE_IDS (4) and CONDITION_PRESET_IDS (6)
  const v5BaseBlock = extractConstBlock(lightingSrc, 'V5_BASELINE_IDS');
  const v5Bases = [...v5BaseBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(v5Bases, ['noon_clear', 'overcast_rain', 'dusk', 'night']);

  const condBlock = extractConstBlock(lightingSrc, 'CONDITION_PRESET_IDS');
  const condIds = [...condBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(condIds, ['dawn_clear', 'noon_clear', 'overcast', 'rain', 'dusk', 'night']);

  // Verify all 6 dual-benchmark weather presets
  const dualIdsBlock = extractConstBlock(lightingSrc, 'DUAL_BENCHMARK_WEATHER_IDS');
  const dualIds = [...dualIdsBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(dualIds, ['noon_clear', 'overcast', 'overcast_rain', 'dusk', 'night', 'wet_night']);

  // Verify wet roughness floors and Teardown AO / jitter constants
  const wetFloor = Number(lightingSrc.match(/const WET_SURFACE_ROUGHNESS_FLOOR:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const puddleFloor = Number(lightingSrc.match(/const PUDDLE_WATER_ROUGHNESS_FLOOR:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const aoMax = Number(lightingSrc.match(/const TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const albMin = Number(lightingSrc.match(/const TEARDOWN_VOXEL_ALBEDO_JITTER_MIN:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const albMax = Number(lightingSrc.match(/const TEARDOWN_VOXEL_ALBEDO_JITTER_MAX:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const roughJit = Number(lightingSrc.match(/const TEARDOWN_VOXEL_ROUGHNESS_JITTER:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const overcastBoost = Number(lightingSrc.match(/const OVERCAST_WINDOW_EMISSIVE_BOOST:\s*float\s*=\s*([0-9.]+)/)?.[1]);
  const wetNightSpec = Number(lightingSrc.match(/const WET_NIGHT_SPECULAR_BALANCE:\s*float\s*=\s*([0-9.]+)/)?.[1]);

  assert.ok(wetFloor >= 0.18, `WET_SURFACE_ROUGHNESS_FLOOR must be >= 0.18 (got ${wetFloor})`);
  assert.ok(puddleFloor >= 0.06, `PUDDLE_WATER_ROUGHNESS_FLOOR must be >= 0.06 (got ${puddleFloor})`);
  assert.ok(aoMax > 0.0 && aoMax <= 0.24, `TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX must be <= 0.24 (got ${aoMax})`);
  assert.ok(albMin >= 0.06 && albMax <= 0.09, `Voxel albedo jitter bounds must be within [0.06, 0.09] (got [${albMin}, ${albMax}])`);
  assert.equal(roughJit, 0.07, 'Voxel roughness jitter must be 0.07');
  assert.ok(overcastBoost >= 0.30 && overcastBoost <= 0.60, `OVERCAST_WINDOW_EMISSIVE_BOOST must be gentle daytime glow lift (got ${overcastBoost})`);
  assert.ok(wetNightSpec >= 1.10 && wetNightSpec <= 1.35, `WET_NIGHT_SPECULAR_BALANCE must stay crisp without glaze (got ${wetNightSpec})`);

  // Inspect all 6 preset configs in PRESET_CONFIGS
  const presetsBlock = extractConstBlock(lightingSrc, 'PRESET_CONFIGS');
  const noon = extractDictEntry(presetsBlock, 'noon_clear');
  const overcast = extractDictEntry(presetsBlock, 'overcast');
  const overcastRain = extractDictEntry(presetsBlock, 'overcast_rain');
  const dusk = extractDictEntry(presetsBlock, 'dusk');
  const night = extractDictEntry(presetsBlock, 'night');
  const wetNight = extractDictEntry(presetsBlock, 'wet_night');

  // Noon stands on its own: high sun, dry, cool cerulean horizon, zero dusk masking
  assert.ok(readNumField(noon, 'default_elevation_deg') >= 45.0, 'noon_clear must have high midday sun >= 45 deg');
  assert.equal(readNumField(noon, 'wetness_default'), 0.0, 'noon_clear must stay strictly dry');
  assert.equal(readNumField(noon, 'overcast_window_emissive_boost'), 0.0, 'noon_clear must have 0.0 overcast_window_emissive_boost');
  assert.match(noon, /"requires_no_dusk_masking":\s*true/);
  const noonHor = readColorField(noon, 'sky_horizon_color');
  assert.ok(noonHor.b > noonHor.r + 0.20, 'noon_clear horizon must be cool daylight blue without dusk masking');

  // Overcast & overcast_rain stand on their own without warm dusk masking + gentle warm window boost
  for (const [label, block] of [['overcast', overcast], ['overcast_rain', overcastRain]]) {
    assert.match(block, /"requires_no_dusk_masking":\s*true/, `${label} must declare requires_no_dusk_masking=true`);
    const sunC = readColorField(block, 'sun_color');
    const horC = readColorField(block, 'sky_horizon_color');
    assert.ok(sunC.b >= sunC.r, `${label} sun must stay cool/neutral without warm dusk masking`);
    assert.ok(horC.b >= horC.r, `${label} horizon must stay cool slate without warm dusk masking`);
    assert.ok(readNumField(block, 'ssao_intensity_scale') > 1.0, `${label} must boost micro-contact SSAO for form definition`);
    assert.ok(readNumField(block, 'overcast_window_emissive_boost') > 0.30, `${label} must lift overcast_window_emissive_boost`);
    assert.ok(readNumField(block, 'shopfront_emissive_boost') > readNumField(noon, 'shopfront_emissive_boost') * 3.0, `${label} shopfronts must clearly exceed noon`);
  }
  assert.ok(
    readNumField(overcastRain, 'overcast_window_emissive_boost') > readNumField(overcast, 'overcast_window_emissive_boost'),
    'overcast_rain must boost warm windows further above dry overcast'
  );
  assert.ok(readNumField(overcastRain, 'wetness_default') >= 0.80, 'overcast_rain must drive high surface wetness');

  // Dusk, night, and wet_night progression & clean glow bounds
  assert.ok(readNumField(dusk, 'lantern_emissive_boost') >= 0.80, 'dusk must pop street lanterns warmly');
  assert.ok(readNumField(night, 'glow_intensity') <= 0.42, 'night glow_intensity must stay <= 0.42');
  assert.equal(readNumField(night, 'glow_bloom'), 0.0, 'night glow_bloom must remain 0.0');
  assert.ok(readNumField(wetNight, 'wetness_default') >= 0.85, 'wet_night must drive high rain wetness');
  assert.ok(readNumField(wetNight, 'glow_intensity') <= 0.42, 'wet_night glow_intensity must stay <= 0.42');
  assert.equal(readNumField(wetNight, 'glow_bloom'), 0.0, 'wet_night glow_bloom must remain 0.0');
  assert.ok(
    readNumField(wetNight, 'lantern_emissive_boost') > readNumField(night, 'lantern_emissive_boost'),
    'wet_night must pop warm street lanterns cleanly against wet surfaces'
  );
  assert.ok(
    readNumField(wetNight, 'specular_scale') > readNumField(night, 'specular_scale') && readNumField(wetNight, 'specular_scale') <= 1.35,
    'wet_night must maintain balanced streetlamp specular reflection'
  );

  // Verify wet_night puddle modulation & API hooks inside resolve_all_conditions_frame
  const resolveBody = extractFunctionBody(lightingSrc, 'resolve_all_conditions_frame');
  assert.match(resolveBody, /preset_id == "wet_night"/, 'resolve_all_conditions_frame must handle wet_night rain/puddle calibration');
  assert.match(resolveBody, /"emissive":\s*emissive_profile/, 'resolved frame must expose emissive boost profile');
  assert.match(resolveBody, /"overcast_window_emissive_boost":\s*overcast_win_boost/, 'resolved frame must expose overcast_window_emissive_boost');
  assert.match(resolveBody, /"ao_light_affect_max":\s*TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX/, 'surface_calibration must declare AO_LIGHT_AFFECT <= 0.24');
  assert.match(lightingSrc, /static func resolve_dual_benchmark_frame\(/);
  assert.match(lightingSrc, /static func get_all_weather_emissive_profile\(/);
});

test('4. seed_voxel_response.gdshaderinc enforces Teardown bevel/jitter/AO <= 0.24 and Shadows of Doubt wet roughness floors with strict seed_vr_* namespace', () => {
  const clean = stripGlslComments(voxelRespSrc);

  // Strict seed_vr_* uniform prefix (required by headless_m1_voxel_response.gd)
  const uniforms = [...clean.matchAll(/\buniform\s+[A-Za-z0-9_]+\s+([A-Za-z0-9_]+)/g)].map((m) => m[1]);
  assert.ok(uniforms.length >= 20, `Expected >= 20 seed_vr_* uniforms (got ${uniforms.length})`);
  const badUniforms = uniforms.filter((u) => !u.startsWith('seed_vr_'));
  assert.deepEqual(badUniforms, [], `All uniforms must use strict seed_vr_* prefix (bad: ${badUniforms.join(', ')})`);

  // Strict function prefix contract (required by headless_m1_voxel_response.gd)
  const fns = [...clean.matchAll(/^(?:void|float|vec2|vec3|vec4|int|bool|SeedSurfaceResponse)\s+([A-Za-z0-9_]+)\s*\(/gm)].map((m) => m[1]);
  assert.ok(fns.includes('seed_surface_response'), 'must expose seed_surface_response(...)');
  const badFns = fns.filter((f) => f !== 'seed_surface_response' && !f.startsWith('seed_vr_'));
  assert.deepEqual(badFns, [], `All functions must be seed_surface_response or seed_vr_* prefixed (bad: ${badFns.join(', ')})`);

  // Teardown micro-voxel bevel + quantized per-voxel albedo (+-6-9%) & roughness (+-0.07) + Nyquist filter
  const albJitter = Number(clean.match(/uniform\s+float\s+seed_vr_albedo_jitter[^=]*=\s*([0-9.]+)/)?.[1]);
  const roughJitter = Number(clean.match(/uniform\s+float\s+seed_vr_roughness_jitter[^=]*=\s*([0-9.]+)/)?.[1]);
  const bevelStrength = Number(clean.match(/uniform\s+float\s+seed_vr_bevel_strength[^=]*=\s*([0-9.]+)/)?.[1]);
  const edgeHighlight = Number(clean.match(/uniform\s+float\s+seed_vr_edge_highlight[^=]*=\s*([0-9.]+)/)?.[1]);
  const wetFloor = Number(clean.match(/uniform\s+float\s+seed_vr_wet_roughness_floor[^=]*=\s*([0-9.]+)/)?.[1]);
  const puddleFloor = Number(clean.match(/uniform\s+float\s+seed_vr_puddle_roughness_floor[^=]*=\s*([0-9.]+)/)?.[1]);
  const aoMax = Number(clean.match(/uniform\s+float\s+seed_vr_ao_light_affect_max[^=]*=\s*([0-9.]+)/)?.[1]);

  assert.ok(albJitter >= 0.06 && albJitter <= 0.09, `seed_vr_albedo_jitter must be in [0.06, 0.09] (got ${albJitter})`);
  assert.equal(roughJitter, 0.07, `seed_vr_roughness_jitter must be 0.07 (got ${roughJitter})`);
  assert.ok(bevelStrength >= 0.15 && bevelStrength <= 0.40, `seed_vr_bevel_strength must be active (got ${bevelStrength})`);
  assert.ok(edgeHighlight >= 0.04 && edgeHighlight <= 0.12, `seed_vr_edge_highlight must be active (got ${edgeHighlight})`);
  assert.ok(wetFloor >= 0.18, `seed_vr_wet_roughness_floor must be >= 0.18 (got ${wetFloor})`);
  assert.ok(puddleFloor >= 0.06, `seed_vr_puddle_roughness_floor must be >= 0.06 (got ${puddleFloor})`);
  assert.ok(aoMax > 0.0 && aoMax <= 0.24, `seed_vr_ao_light_affect_max must be <= 0.24 (got ${aoMax})`);

  assert.match(clean, /floor\(inset_cell\)/, 'per-voxel jitter must key off quantized floor(inset_cell)');
  assert.match(clean, /fwidth\(local_cell\)/, 'micro-voxel bevel must use fwidth(local_cell) Nyquist filter');
  assert.match(clean, /float seed_vr_ao_light_affect\(/, 'must expose seed_vr_ao_light_affect helper capped <= 0.24');
  assert.match(clean, /float seed_vr_resolve_puddle_roughness\(/, 'must expose seed_vr_resolve_puddle_roughness helper');
  assert.match(clean, /bool is_non_liquid_solid/, 'must distinguish solid non-puddle wet surfaces from liquids');
  assert.match(clean, /max\(seed_vr_wet_roughness_floor,\s*0\.18\)/, 'must hard-enforce >= 0.18 wet roughness floor on solid surfaces');
  assert.match(clean, /max\(seed_vr_puddle_roughness_floor,\s*0\.06\)/, 'must hard-enforce >= 0.06 puddle roughness floor');
  assert.match(clean, /wet_night_spec_gain/, 'must balance wet-night streetlamp specular without uniform plastic glare');

  // Verify single-pass AO separation (ao_mul never baked into voxel_albedo_mul or ALBEDO)
  assert.equal(/voxel_albedo_mul\s*\*=\s*[^;]*ao_mul/.test(clean), false, 'ao_mul must NEVER be baked into voxel_albedo_mul');
  const voxelAtlasClean = stripGlslComments(fs.readFileSync(VOXEL_ATLAS_PATH, 'utf8'));
  const surfaceArrayClean = stripGlslComments(fs.readFileSync(SURFACE_ARRAY_PATH, 'utf8'));
  assert.match(voxelAtlasClean, /seed_surface_response\(/, 'voxel_atlas.gdshader must call seed_surface_response');
  assert.match(surfaceArrayClean, /seed_surface_response\(/, 'seed_surface_array.gdshaderinc must call seed_surface_response');
});

test('5. SeedWaterDomainRenderer supports all 6 wilderness water archetypes covering all 24 local_stamps_v1.json entries with pooled ShaderMaterials', () => {
  const archetypesBlock = extractConstBlock(waterSrc, 'WILDERNESS_WATER_ARCHETYPES');
  const archetypes = [...archetypesBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(archetypes, [
    'alpine_hot_spring',
    'desert_oasis_pond',
    'karst_echo_basin',
    'marsh_fen_pool',
    'brook_crossing',
    'waterfall_cascade',
  ]);

  const profilesBlock = extractConstBlock(waterSrc, 'WILDERNESS_WATER_PROFILES');
  for (const arch of archetypes) {
    const entry = extractDictEntry(profilesBlock, arch);
    const dMin = readNumField(entry, 'depth_min_m');
    const dMax = readNumField(entry, 'depth_max_m');
    const ior = readNumField(entry, 'water_ior');
    const nightCap = readNumField(entry, 'night_fresnel_cap');
    const flowNorm = readNumField(entry, 'flow_normal_strength');
    const foamDist = readNumField(entry, 'shore_foam_distance_m');
    assert.ok(dMax - dMin >= 1.0, `${arch} must have non-constant shallow-deep absorption range >= 1.0m (got ${(dMax - dMin).toFixed(2)}m)`);
    assert.ok(ior >= 1.33 && ior <= 1.35, `${arch} must configure physical Fresnel water_ior (got ${ior})`);
    assert.ok(nightCap > 0.0 && nightCap <= 0.25, `${arch} must enforce night-safe Fresnel cap (got ${nightCap})`);
    assert.ok(flowNorm > 0.0, `${arch} must configure animated flow normal strength`);
    assert.ok(foamDist > 0.5, `${arch} must configure shoreline foam distance`);
    assert.match(entry, /"absorption_coeff":\s*Vector3\(/, `${arch} must configure Beer-Lambert absorption_coeff`);
    assert.match(entry, /"shallow_tint":\s*Color\(/, `${arch} must configure shallow_tint`);
    assert.match(entry, /"deep_tint":\s*Color\(/, `${arch} must configure deep_tint`);
  }

  // Exact 24/24 coverage verification against godot/data/local_stamps_v1.json
  const allJsonStampIds = new Set([
    ...Object.keys(localStamps.entries ?? {}),
    ...Object.keys(localStamps.wildernessEntries ?? {}),
  ]);
  assert.equal(allJsonStampIds.size, 24, `Expected 24 local stamps in local_stamps_v1.json (got ${allJsonStampIds.size})`);

  const stampWaterBlock = extractConstBlock(waterSrc, 'WILDERNESS_STAMP_WATER_MAP');
  const waterMappings = new Map();
  for (const m of stampWaterBlock.matchAll(/"([^"]+)":\s*"([^"]+)"/g)) {
    waterMappings.set(m[1], m[2]);
  }
  const nonWaterBlock = extractConstBlock(waterSrc, 'LOCAL_STAMPS_NON_WATER_IDS');
  const nonWaterIds = new Set([...nonWaterBlock.matchAll(/"([^"]+)"/g)].map((m) => m[1]));

  // Every archetype must be backed by at least one local stamp
  const coveredArchetypes = new Set(waterMappings.values());
  for (const arch of archetypes) {
    assert.ok(coveredArchetypes.has(arch), `Wilderness archetype "${arch}" must map to at least one local_stamps_v1.json stamp`);
  }

  // Disjoint exact partition of all 24 local stamps
  for (const sid of allJsonStampIds) {
    const inWater = waterMappings.has(sid);
    const inDry = nonWaterIds.has(sid);
    assert.ok(inWater || inDry, `Stamp "${sid}" from local_stamps_v1.json is unmapped in SeedWaterDomainRenderer`);
    assert.equal(inWater && inDry, false, `Stamp "${sid}" cannot be both water and non-water`);
  }
  for (const sid of [...waterMappings.keys(), ...nonWaterIds]) {
    assert.ok(allJsonStampIds.has(sid), `Mapped stamp "${sid}" does not exist in local_stamps_v1.json`);
  }

  // Verify pooled ShaderMaterial & Shader caching (zero per-tile recompilation)
  const poolFn = extractFunctionBody(waterSrc, 'get_pooled_wilderness_material');
  assert.match(poolFn, /if _wilderness_material_pool\.has\(pool_key\):/, 'must reuse pooled ShaderMaterial by archetype/role key');
  assert.match(poolFn, /_get_or_load_wilderness_shader\(/, 'must cache Shader resources once without per-tile recompilation');
  assert.match(poolFn, /use_vertex_shoreline_data",\s*true/, 'pooled wilderness surface/river materials must use per-vertex shoreline/depth channels');
  assert.match(poolFn, /register_water_material\(mat\)/, 'pooled water materials must sync with SeedLightingFrame');
  assert.match(poolFn, /register_river_material\(mat\)/, 'pooled river materials must sync with SeedLightingFrame');
  assert.match(poolFn, /register_waterfall_material\(mat\)/, 'pooled waterfall materials must sync with SeedLightingFrame');

  // Verify harbor uniform pushes never overwrite wilderness pool uniforms, and shutdown cleans up cleanly
  const pushAllFn = extractFunctionBody(waterSrc, '_push_all_material_uniforms');
  assert.match(pushAllFn, /mat\.has_meta\("wilderness_water_archetype"\)/, 'harbor bathymetry push must not overwrite wilderness water pools');
  assert.match(pushAllFn, /rmat\.has_meta\("wilderness_water_archetype"\)/, 'harbor bathymetry push must not overwrite wilderness river pools');
  const pushWfFn = extractFunctionBody(waterSrc, '_push_waterfall_uniforms_and_visibility');
  assert.match(pushWfFn, /wfmat\.has_meta\("wilderness_water_archetype"\)/, 'harbor sluice state must not clobber wilderness waterfall cascades');

  const shutdownFn = extractFunctionBody(waterSrc, 'shutdown');
  assert.match(shutdownFn, /clear_wilderness_water_domains\(\)/, 'shutdown() must free all mounted wilderness water nodes');
  assert.match(shutdownFn, /_wilderness_material_pool\.clear\(\)/, 'shutdown() must clear pooled wilderness ShaderMaterials');
  assert.match(shutdownFn, /_wilderness_shader_cache\.clear\(\)/, 'shutdown() must clear cached wilderness Shaders');
});

test('6. Hygiene gate: zero spaced middots and zero Unicode emoji across all modified and created files', () => {
  const files = [
    HYDRATOR_PATH,
    LIGHTING_PATH,
    VOXEL_RESP_PATH,
    WATER_PATH,
    __filename,
  ];
  const emojiRe = /\p{Extended_Pictographic}|[\u2600-\u27BF]/u;
  for (const absPath of files) {
    const content = fs.readFileSync(absPath, 'utf8');
    const rel = path.relative(REPO_ROOT, absPath);
    assert.equal(content.includes(' \u00b7 '), false, `${rel} must not contain spaced middot`);
    assert.equal(emojiRe.test(content), false, `${rel} must not contain Unicode emoji`);
  }
});
