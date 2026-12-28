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

const TARGET_GDSCRIPT_FILES = [
  'godot/scripts/npc_population/npc_impostor_batch.gd',
  'godot/scripts/megacity_hlod.gd',
  'godot/scripts/seed_terrain_streamer.gd',
  'godot/scripts/seed_ecotone_stream.gd',
  'godot/scripts/seed_asset_hydrator.gd',
  'godot/scripts/seed_world_stream.gd',
  'godot/scripts/world_services/world_streaming_service.gd',
  'godot/scripts/world_services/world_presentation_service.gd',
  'godot/scripts/world_services/world_interaction_service.gd',
];

function extractFunctionBody(src, funcName) {
  const startRe = new RegExp(`^(?:static\\s+)?func\\s+${funcName}\\s*\\(`, 'm');
  const match = startRe.exec(src);
  assert.ok(match, `Expected function ${funcName}() to exist`);
  const rest = src.slice(match.index);
  const nextFnRe = /\n(?:static\s+)?func\s+[A-Za-z0-9_]+\s*\(/;
  const nextMatch = nextFnRe.exec(rest.slice(1));
  return nextMatch ? rest.slice(0, nextMatch.index + 1) : rest;
}

function checkBalancedDelimiters(src, relPath) {
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  const lines = src.split(/\r?\n/);
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    let inSingle = false;
    let inDouble = false;
    let escaped = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === '\\' && (inSingle || inDouble)) {
        escaped = true;
        continue;
      }
      if (!inSingle && !inDouble && ch === '#') {
        break;
      }
      if (ch === '"' && !inSingle) {
        inDouble = !inDouble;
        continue;
      }
      if (ch === "'" && !inDouble) {
        inSingle = !inSingle;
        continue;
      }
      if (inSingle || inDouble) continue;
      if (ch === '(') paren++;
      else if (ch === ')') paren--;
      else if (ch === '[') bracket++;
      else if (ch === ']') bracket--;
      else if (ch === '{') brace++;
      else if (ch === '}') brace--;
      assert.ok(paren >= 0, `${relPath}:${li + 1} unexpected ')'`);
      assert.ok(bracket >= 0, `${relPath}:${li + 1} unexpected ']'`);
      assert.ok(brace >= 0, `${relPath}:${li + 1} unexpected '}'`);
    }
  }
  assert.equal(paren, 0, `${relPath}: unbalanced parentheses (${paren})`);
  assert.equal(bracket, 0, `${relPath}: unbalanced brackets (${bracket})`);
  assert.equal(brace, 0, `${relPath}: unbalanced braces (${brace})`);
}

test('all 9 target GDScript files have valid preloads, balanced delimiters, and clean UI hygiene', () => {
  for (const rel of TARGET_GDSCRIPT_FILES) {
    const src = readText(rel);
    assert.equal(SPACED_MIDDOT_RE.test(src), false, `${rel} must not contain spaced middots`);
    assert.equal(EMOJI_RE.test(src), false, `${rel} must not contain Unicode emoji`);
    checkBalancedDelimiters(src, rel);

    const preloadMatches = [...src.matchAll(/preload\("res:\/\/([^"]+)"\)/g)];
    for (const m of preloadMatches) {
      const resRel = path.join('godot', m[1]);
      assert.ok(
        fs.existsSync(path.join(REPO_ROOT, resRel)),
        `${rel} preload target missing on disk: res://${m[1]} (${resRel})`
      );
    }
  }
});

test('1. NpcImpostorBatch updates custom_aabb dynamically and avoids redundant/tail buffer uploads', () => {
  const src = readText('godot/scripts/npc_population/npc_impostor_batch.gd');
  const publishBody = extractFunctionBody(src, 'publish');

  assert.match(publishBody, /multimesh\.custom_aabb\s*=/, 'publish() must set multimesh.custom_aabb');
  assert.match(src, /AABB_SAFETY_MARGIN_M/, 'must define AABB safety margin constant');
  assert.match(publishBody, /dirty_indices/, 'publish() must track dirty active instances');
  assert.match(publishBody, /_skipped_upload_count/, 'publish() must skip redundant uploads when unchanged');
  assert.match(publishBody, /set_instance_transform\(/, 'publish() must use per-instance updates for partial/sparse active batches');
  assert.match(publishBody, /active == capacity/, 'bulk multimesh.buffer upload must be gated so unused tail buffer is not uploaded');
  assert.match(src, /func get_batch_telemetry\(\)/, 'batch telemetry getter should be exposed');
});

test('2. MegacityHlod gates _process by camera movement/rotation, uses distance_squared_to, defers stats, and swap-removes O(1)', () => {
  const src = readText('godot/scripts/megacity_hlod.gd');
  const processBody = extractFunctionBody(src, '_process');
  const updateBody = extractFunctionBody(src, 'update_for_camera');
  const registerBody = extractFunctionBody(src, 'register_building');
  const unregisterBody = extractFunctionBody(src, 'unregister_building');
  const statsBody = extractFunctionBody(src, 'get_lod_stats');
  const physBody = extractFunctionBody(src, 'should_activate_physics');

  assert.match(processBody, /camera_move_threshold_m/, '_process() must check camera movement threshold');
  assert.match(processBody, /camera_rot_threshold_deg/, '_process() must check camera rotation threshold');
  assert.match(src, /func update_for_camera\(cam_pos: Vector3, force: bool = true\)/, 'update_for_camera() must preserve force=true default for tests');

  assert.match(updateBody, /distance_squared_to\(/, 'update_for_camera() must use distance_squared_to()');
  assert.equal(updateBody.includes('.distance_to('), false, 'update_for_camera() must not call sqrt distance_to()');
  assert.match(physBody, /distance_squared_to\(/, 'should_activate_physics() must use distance_squared_to()');
  assert.equal(physBody.includes('.distance_to('), false, 'should_activate_physics() must not call distance_to() inside loop');

  assert.equal(registerBody.includes('_recompute_stats()'), false, 'register_building() must defer _recompute_stats() via dirty flag');
  assert.match(registerBody, /_stats_dirty\s*=\s*true/, 'register_building() must mark _stats_dirty = true');
  assert.match(statsBody, /if _stats_dirty:\s*\n\s*_recompute_stats\(\)/, 'get_lod_stats() must lazily flush dirty stats');

  assert.match(unregisterBody, /_entry_index_by_id/, 'unregister_building() must use O(1) index map');
  assert.match(unregisterBody, /pop_back\(\)/, 'unregister_building() must swap-remove via pop_back()');
  assert.equal(unregisterBody.includes('for entry:'), false, 'unregister_building() must not linearly scan _entries');
});

test('3. SeedTerrainStreamer, WorldInteractionService, and SeedWorldStream wire M2-11, M3-10 shared edits, and M4-02 governor', () => {
  const tsSrc = readText('godot/scripts/seed_terrain_streamer.gd');
  const interSrc = readText('godot/scripts/world_services/world_interaction_service.gd');
  const wsSrc = readText('godot/scripts/seed_world_stream.gd');
  const streamSvcSrc = readText('godot/scripts/world_services/world_streaming_service.gd');

  // M2-11 SeedChunkJobsNode wiring with fallback
  assert.match(tsSrc, /ClassDB\.class_exists\(&"SeedChunkJobsNode"\)/, 'SeedTerrainStreamer must dynamically probe SeedChunkJobsNode');
  assert.match(tsSrc, /configure_background_worker/, 'SeedTerrainStreamer must configure Rust chunk jobs background worker');
  assert.match(tsSrc, /dispatch_background/, 'SeedTerrainStreamer must dispatch Rust chunk jobs');
  assert.match(tsSrc, /poll_background/, 'SeedTerrainStreamer must poll completed Rust chunk jobs');
  assert.match(tsSrc, /try_commit_job/, 'SeedTerrainStreamer must gate commits through try_commit_job');
  assert.match(tsSrc, /RELIEF_TILE_QUEUE_SCRIPT/, 'SeedTerrainStreamer must retain SeedReliefTileQueue fallback');

  // M3-10 single authoritative SeedTerrainEditsNode (no split-brain)
  assert.match(tsSrc, /func set_shared_terrain_edits_node\(/, 'SeedTerrainStreamer must expose shared SeedTerrainEditsNode setter');
  assert.match(tsSrc, /func notify_external_terrain_edit\(/, 'SeedTerrainStreamer must rebuild/invalidate chunks on external edit commit');
  assert.match(interSrc, /func set_terrain_edits_node\(/, 'WorldInteractionService must expose shared SeedTerrainEditsNode setter');
  assert.match(interSrc, /func bind_terrain_streamer\(/, 'WorldInteractionService must bind terrain streamer to shared edits node');
  assert.match(interSrc, /notify_external_terrain_edit/, 'WorldInteractionService.commit_terrain_edit_token must notify SeedTerrainStreamer');
  assert.match(streamSvcSrc, /_wire_shared_terrain_edits_and_governor\(\)/, 'WorldStreamingService must wire shared SeedTerrainEditsNode and governor');

  // M4-02 SeedStreamingGovernor caps across terrain streaming and post-road relief streaming
  assert.match(tsSrc, /preload\("res:\/\/scripts\/performance\/streaming_governor\.gd"\)/, 'SeedTerrainStreamer must preload SeedStreamingGovernor');
  assert.match(tsSrc, /gov\.begin_frame\(/, 'SeedTerrainStreamer must enforce governor per-frame budget');

  const postroadBody = extractFunctionBody(wsSrc, '_update_wilderness_postroad_relief_streaming');
  assert.match(wsSrc, /POSTROAD_MAX_CHUNKS_PER_FRAME/, 'SeedWorldStream must cap entering post-road builds per frame');
  assert.match(wsSrc, /preload\("res:\/\/scripts\/performance\/streaming_governor\.gd"\)/, 'SeedWorldStream must preload SeedStreamingGovernor');
  assert.match(postroadBody, /_ensure_streaming_governor\(\)/, 'post-road streaming must consult SeedStreamingGovernor');
  assert.match(postroadBody, /_deduplicate_regional_flat_roads\(\)/, 'post-road streaming must deduplicate SeedRegionalStream flat roads');
  assert.equal(postroadBody.includes('.distance_to('), false, 'post-road streaming should use distance_squared_to instead of distance_to');
});

test('4. SeedEcotoneStream reuses MultiMesh batches on LOD change, drops live metadata transform duplication, and removes find_children walks', () => {
  const src = readText('godot/scripts/seed_ecotone_stream.gd');
  const setBatchBody = extractFunctionBody(src, '_set_batch_view');
  const macroBody = extractFunctionBody(src, '_macro_instantiations');
  const telemBody = extractFunctionBody(src, 'get_ecotone_telemetry');

  assert.equal(src.includes('find_children('), false, 'seed_ecotone_stream.gd must have zero recursive find_children() calls');
  assert.match(src, /var _active_batch_nodes: Dictionary/, 'seed_ecotone_stream.gd must maintain explicit active batch node registry');
  assert.match(setBatchBody, /multimesh_reused/, '_set_batch_view() must reuse existing MultiMeshInstance3D nodes across LOD transitions');
  assert.match(setBatchBody, /_store_headless_transform_meta/, '_set_batch_view() must not unconditionally store duplicate Array[Transform3D] metadata on live GPU');
  assert.match(src, /RenderingServer\.get_rendering_device\(\) == null/, 'headless transform metadata must only activate when dummy renderer has no RenderingDevice');
  assert.match(macroBody, /_active_macro_batch_ids/, '_macro_instantiations() must use explicit registry');
  assert.match(telemBody, /_count_active_batch_nodes\(\)/, 'get_ecotone_telemetry() must read explicit active batch registry');
});

test('5. SeedAssetHydrator uses WorkerThreadPool.add_task without throwaway SeedAssetHydrator.new and uses O(1) generation LRU map', () => {
  const src = readText('godot/scripts/seed_asset_hydrator.gd');
  const lruTouchBody = extractFunctionBody(src, '_lru_touch');

  assert.equal(src.includes('Thread.new()'), false, 'seed_asset_hydrator.gd must not spawn per-GLB Thread.new()');
  assert.equal(src.includes('SeedAssetHydrator.new()'), false, 'seed_asset_hydrator.gd worker must not construct throwaway SeedAssetHydrator.new()');
  assert.match(src, /WorkerThreadPool\.add_task\(/, 'prepare_visual_asset() must submit tasks via WorkerThreadPool.add_task()');
  assert.match(src, /WorkerThreadPool\.is_task_completed\(/, '_collect_visual_preparations() must poll WorkerThreadPool.is_task_completed()');
  assert.match(src, /WorkerThreadPool\.wait_for_task_completion\(/, 'must cleanly wait_for_task_completion() on finish and shutdown');

  assert.equal(src.includes('_lru_order'), false, 'O(N) _lru_order array must be completely removed');
  assert.match(src, /var _lru_generation: int/, 'must maintain monotonic _lru_generation counter');
  assert.match(src, /var _lru_timestamps: Dictionary/, 'must maintain O(1) _lru_timestamps cache map');
  assert.equal(lruTouchBody.includes('.find('), false, '_lru_touch() must be O(1) without Array.find()');
  assert.equal(lruTouchBody.includes('.remove_at('), false, '_lru_touch() must be O(1) without Array.remove_at()');
});

test('6. WorldStreamingService integrates optional masterplan + MultiMesh batching, >=2 wilderness radius, real atlas trails, biome-weighted features, and cached extras', () => {
  const src = readText('godot/scripts/world_services/world_streaming_service.gd');
  const applyExtrasBody = extractFunctionBody(src, 'apply_wilderness_extras_quality_tier');
  const hydrateWildBody = extractFunctionBody(src, '_hydrate_single_wilderness_chunk');

  assert.match(src, /preload\("res:\/\/scripts\/v5_capital_masterplan_hydrator\.gd"\)/, 'must preload V5CapitalMasterplanHydrator');
  assert.match(src, /func hydrate_greyharbor_masterplan\(/, 'must expose optional Greyharbor masterplan hydration hook');
  assert.match(src, /func batch_repeated_masterplan_props_to_multimesh\(/, 'must provide MultiMeshInstance3D batching helper for repeated masterplan props');

  const radiusMatch = src.match(/const WILDERNESS_HYDRATE_RADIUS_CHUNKS: int = (\d+)/);
  assert.ok(radiusMatch, 'WILDERNESS_HYDRATE_RADIUS_CHUNKS must be defined');
  assert.ok(Number(radiusMatch[1]) >= 2, `WILDERNESS_HYDRATE_RADIUS_CHUNKS must be >= 2 (got ${radiusMatch[1]})`);
  assert.match(src, /func set_wilderness_hydration_radii\(/, 'wilderness hydration radius must be configurable');

  // Verify fake 44m trail stub is removed and real atlas road clipping is used
  assert.equal(hydrateWildBody.includes('dir_x * 22.0'), false, 'synthetic 44m fake trail stubs must be removed');
  assert.match(hydrateWildBody, /_collect_real_chunk_road_trails\(/, 'must derive wilderness trails from real atlas road corridors');

  // Verify biome-weighted feature selection replaces unconditional identical camphor chest spam
  assert.match(hydrateWildBody, /_select_wilderness_biome_feature\(/, 'must use biome-weighted wilderness feature/chest selector');
  assert.equal(
    hydrateWildBody.includes('hydrate_asset", SURFACE_LOOT_CHEST_ENTRY_ID'),
    false,
    'must not unconditionally hydrate identical SURFACE_LOOT_CHEST_ENTRY_ID on every wilderness chunk'
  );

  // Verify all catalog IDs in WILDERNESS_BIOME_FEATURE_POOLS exist and are reviewed in world_asset_pool_v1.json
  const poolDoc = readJson('godot/data/world_asset_pool_v1.json');
  const poolIds = new Set((poolDoc.entries || poolDoc.items || []).filter(e => !e.previewOnlyMesh).map(e => e.assetId));
  const poolBlockStart = src.indexOf('const WILDERNESS_BIOME_FEATURE_POOLS');
  const poolBlockEnd = src.indexOf('\n\nclass LiveWorldBearingProvider', poolBlockStart);
  assert.ok(poolBlockStart >= 0 && poolBlockEnd > poolBlockStart, 'WILDERNESS_BIOME_FEATURE_POOLS block must be present');
  const poolBlock = src.slice(poolBlockStart, poolBlockEnd);
  const featureIds = [...poolBlock.matchAll(/"id":\s*"([^"]+)"/g)].map(m => m[1]);
  assert.ok(featureIds.length >= 16, `expected >= 16 biome feature entries, got ${featureIds.length}`);
  for (const id of featureIds) {
    assert.ok(poolIds.has(id), `WILDERNESS_BIOME_FEATURE_POOLS assetId '${id}' not found as non-preview entry in world_asset_pool_v1.json`);
  }

  // Verify cached geometry refs replace recursive traversal in apply_wilderness_extras_quality_tier
  assert.equal(applyExtrasBody.includes('set_shadow_and_vis_recursive'), false, 'apply_wilderness_extras_quality_tier() must not recursively traverse tree every 0.25s');
  assert.equal(applyExtrasBody.includes('get_children()'), false, 'apply_wilderness_extras_quality_tier() must iterate cached geometry refs instead of get_children()');
  assert.match(applyExtrasBody, /cached_extra_items/, 'must read cached_extra_items');
  assert.match(applyExtrasBody, /distance_squared_to\(/, 'must use distance_squared_to()');
});

test('7. WorldPresentationService dirty-checks/throttles update_hud_live and wires live M4-02 record_perf_frame + F3 overlay toggle', () => {
  const src = readText('godot/scripts/world_services/world_presentation_service.gd');
  const hudBody = extractFunctionBody(src, 'update_hud_live');
  const keyBody = extractFunctionBody(src, 'handle_key_shortcut');
  const presentBody = extractFunctionBody(src, '_on_present');
  const recBody = extractFunctionBody(src, 'record_perf_frame');

  assert.match(src, /HUD_LIVE_THROTTLE_INTERVAL_USEC/, 'must define HUD live throttle interval');
  assert.match(hudBody, /header_dirty/, 'update_hud_live() must dirty-check header');
  assert.match(hudBody, /vitals_dirty/, 'update_hud_live() must dirty-check vitals');
  assert.match(hudBody, /_hud_last_telemetry_key/, 'update_hud_live() must dirty-check telemetry payload');
  assert.match(hudBody, /_hud_live_updates_skipped/, 'update_hud_live() must skip unchanged/throttled frames');

  assert.match(keyBody, /KEY_F3:\s*\n\s*toggle_perf_debug_overlay\(\)/, 'KEY_F3 must toggle M4-02 perf debug overlay');
  assert.match(src, /set_dev_overlay_enabled/, 'must call SeedPerfDebugOverlay.set_dev_overlay_enabled()');
  assert.match(presentBody, /record_perf_frame\(/, '_on_present() must call live record_perf_frame()');
  assert.match(recBody, /compute_pipelined_frame_ms\(/, 'record_perf_frame() must keep CPU and GPU timings strictly separated via PassBudgetModel');
  assert.match(recBody, /update_perf_debug_overlay\(/, 'record_perf_frame() must refresh opt-in perf debug overlay when enabled');
});
