class_name TerrainDiagnostics
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 8/8: Read-only telemetry aggregator for terrain streaming
## budgets, commit latency, resident tile counts, and collision readiness.
##
## Migrated from seed_terrain_streamer.gd:
## - get_stats, get_relief_streaming_stats, get_v6_streaming_stats (read-only
##   aggregation over the streamer) and CommitWindow, the single owner of the commit
##   latency samples behind _record_v6_commit_ms / _compute_v6_p95_commit_ms.



var _sample_count: int = 0
var _last_commit_ms: float = 0.0
var _budget_overruns: int = 0
var _last_summary: Dictionary = {}


func get_service_id() -> StringName:
	return &"terrain_diagnostics"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.diagnostics.sample_count",
		"terrain.diagnostics.last_commit_ms",
		"terrain.diagnostics.budget_overruns",
	])


func record_step_sample(
	commit_ms: float,
	budget_ms: float,
	resident_count: int,
	uploaded_count: int,
	collision_count: int,
	pending_jobs: int
) -> void:
	_sample_count += 1
	_last_commit_ms = snappedf(maxf(commit_ms, 0.0), 0.001)
	if commit_ms > budget_ms and budget_ms > 0.0:
		_budget_overruns += 1
	_last_summary = {
		"sample_count": _sample_count,
		"last_commit_ms": _last_commit_ms,
		"budget_overruns": _budget_overruns,
		"resident_count": resident_count,
		"uploaded_count": uploaded_count,
		"collision_count": collision_count,
		"pending_jobs": pending_jobs,
	}


func get_summary() -> Dictionary:
	return _last_summary.duplicate(true)


func _on_configure(_context: TerrainServiceContext) -> Error:
	_sample_count = 0
	_last_commit_ms = 0.0
	_budget_overruns = 0
	_last_summary.clear()
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"sample_count": _sample_count,
		"last_commit_ms": snappedf(_last_commit_ms, 0.001),
		"budget_overruns": _budget_overruns,
		"last_summary": _last_summary.duplicate(true),
	}


func _on_restore_state(data: Dictionary) -> Error:
	_sample_count = maxi(0, int(data.get("sample_count", 0)))
	_last_commit_ms = maxf(0.0, float(data.get("last_commit_ms", 0.0)))
	_budget_overruns = maxi(0, int(data.get("budget_overruns", 0)))
	_last_summary = (data.get("last_summary", {}) as Dictionary).duplicate(true)
	return OK


func _on_shutdown() -> void:
	_last_summary.clear()


# ------------------------------------------------------------------------------
# SeedTerrainStreamer diagnostics slice (read-only aggregation)
# ------------------------------------------------------------------------------

## Bounded window of main-thread tile commit timings with a lazily cached P95.
class CommitWindow extends RefCounted:
	const MAX_SAMPLES: int = 256

	var last_ms: float = 0.0
	var _samples: Array[float] = []
	var _p95_ms: float = 0.0
	var _dirty: bool = false

	func record(ms: float) -> void:
		last_ms = ms
		_samples.append(ms)
		if _samples.size() > MAX_SAMPLES:
			_samples.pop_front()
		_dirty = true

	func p95_ms() -> float:
		if _dirty:
			var sorted: Array[float] = _samples.duplicate()
			sorted.sort()
			_p95_ms = sorted[ceili(float(sorted.size()) * 0.95) - 1]
			_dirty = false
		return _p95_ms

	func clear() -> void:
		last_ms = 0.0
		_samples.clear()
		_p95_ms = 0.0
		_dirty = false


## Physics / LOD / geometry totals over the legacy WP-V02-A chunk table.
static func legacy_chunk_counts(chunks: Dictionary) -> Dictionary:
	var counts: Dictionary = {
		"physics": 0,
		"near": 0,
		"mid": 0,
		"vertices": 0,
		"triangles": 0,
		"scatter": 0,
		"ores": 0,
		"overhangs": 0,
	}
	for rec_v: Variant in chunks.values():
		var rec: Dictionary = rec_v as Dictionary
		if bool(rec.get("has_physics", false)):
			counts["physics"] += 1
		if bool(rec.get("is_near_lod", false)):
			counts["near"] += 1
		else:
			counts["mid"] += 1
		counts["vertices"] += int(rec.get("vertex_count", 0))
		counts["triangles"] += int(rec.get("triangle_count", 0))
		counts["scatter"] += int(rec.get("scatter_count", 0))
		counts["ores"] += int(rec.get("ore_count", 0))
		counts["overhangs"] += int(rec.get("overhang_count", 0))
	return counts


## `SeedTerrainStreamer.get_stats()` for the legacy chunk streamer `s`.
static func build_legacy_stats(s) -> Dictionary:
	var counts: Dictionary = legacy_chunk_counts(s._chunks)
	var leg = s._legacy_svc
	var h_stats: Dictionary = s._horizon.get_ring_stats() if (s._horizon != null and is_instance_valid(s._horizon)) else {}
	return {
		"world_seed": s._world_seed,
		"quality_tier": s._quality_tier,
		"rust_world_gen_active": s._rust_world_gen_active,
		"rust_terrain_edits_active": s._rust_terrain_edits_active,
		"chunk_count": s._chunks.size(),
		"near_1m_chunk_count": int(counts["near"]),
		"mid_2m_chunk_count": int(counts["mid"]),
		"physics_chunk_count": int(counts["physics"]),
		"total_chunks_built": leg.total_chunks_built,
		"total_chunks_evicted": leg.total_chunks_evicted,
		"avg_chunk_build_ms": leg.total_build_time_ms / float(maxi(1, leg.total_chunks_built)),
		"max_chunk_build_ms": leg.max_chunk_build_ms,
		"vertex_count": int(counts["vertices"]),
		"triangle_count": int(counts["triangles"]),
		"overhang_count": int(counts["overhangs"]),
		"scatter_instance_count": int(counts["scatter"]),
		"ore_vein_count": int(counts["ores"]),
		"capital_mask_count": leg.capital_masks.size(),
		"edit_count": leg.terrain_edits.size(),
		"edit_revision": leg.edit_revision,
		"horizon_attached": bool(h_stats.get("attached", false)),
		"horizon_ring_count": int(h_stats.get("ring_count", 0)),
		"horizon_total_triangles": int(h_stats.get("total_triangles", 0)),
		"horizon_water_triangles": int(h_stats.get("water_triangles", 0)),
		"terrain_uses_shader_material": s._terrain_material is ShaderMaterial,
		"catalog_scatter_loaded_count": s._scatter_lib.get_catalog_loaded_count(),
	}


## `SeedTerrainStreamer.get_relief_streaming_stats()` for the relief streamer `s`.
static func build_relief_streaming_stats(s) -> Dictionary:
	var store = s._resident_store
	var hab = s._habitat_ctrl
	var ref_ctrl = s._refinement_ctrl
	var rd = s._readiness_tracker
	var qstats: Dictionary = s._v5_queue.get_stats() if s._v5_queue != null else {}
	var total_dropped: int = int(qstats.get("dropped_stale", 0)) + s._v5_rust_dropped_stale
	var hab_tiles: int = hab.loaded_habitat_keys.size()
	if hab.micro_runtime != null and is_instance_valid(hab.micro_runtime) and hab.micro_runtime.has_method("get_habitat_stats"):
		var hst: Dictionary = hab.micro_runtime.call("get_habitat_stats") as Dictionary
		hab_tiles = maxi(hab_tiles, int(hst.get("tile_count", 0)))

	var lod_counts: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "lod3": 0}
	var collider_counts: Dictionary = {"heightmap": 0, "concave": 0}
	var total_collider_tris: int = 0
	var refined_tile_count: int = 0
	for rec_v: Variant in store.resident_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		var lkey: String = "lod%d" % clampi(int(rec.get("lod", 1)), 0, 3)
		lod_counts[lkey] = int(lod_counts.get(lkey, 0)) + 1
		total_collider_tris += int(rec.get("collider_triangle_count", 0))
		if bool(rec.get("refined", false)):
			refined_tile_count += 1
		var body: StaticBody3D = rec.get("body", null) as StaticBody3D
		if is_instance_valid(body):
			var kind: String = str(body.get_meta("collision_kind", "concave"))
			collider_counts[kind] = int(collider_counts.get(kind, 0)) + 1

	var base_pending: int = int(qstats.get("pending_tiles", 0)) + s._v5_ring_backlog_size() + store.pending_evictions.size()
	var ref_pending: int = ref_ctrl.scheduler.get_refinement_pending_count() if (ref_ctrl.enabled and ref_ctrl.scheduler != null) else 0
	var total_pending: int = base_pending + ref_pending

	return {
		"active": s._relief_v5_active,
		"v6_active": ref_ctrl.enabled,
		"revision": s._v5_revision,
		"loaded_tiles": store.resident_tiles.size(),
		"refined_tiles": refined_tile_count,
		"pending_tiles": total_pending,
		"base_pending_tiles": base_pending,
		"refinement_pending_candidates": ref_pending,
		"has_pending_visual_work": s.has_pending_visual_work() if s._relief_v5_active else false,
		"dropped_stale": total_dropped,
		"underfoot_missing_count": store.underfoot_missing_count,
		"collision_gap_frames": store.collision_gap_frames,
		"duplicate_model_loads": store.duplicate_model_loads,
		"last_commit_ms": float(qstats.get("last_commit_ms", 0.0)),
		"p95_commit_ms": float(qstats.get("p95_commit_ms", 0.0)),
		"terrain_tris": int(qstats.get("terrain_tris", 0)),
		"habitat_tiles": hab_tiles,
		"habitat_pending": hab.habitat_candidates.size() + hab.dirty_habitat_keys.size() + hab.pending_habitat_evictions.size(),
		"lru_evictions": int(qstats.get("lru_evictions", 0)),
		"pending_evictions": store.pending_evictions.size(),
		"quality_tier": s._quality_tier,
		"lod_counts": lod_counts,
		"collider_counts": collider_counts,
		"collider_tris": total_collider_tris,
		"ring_request_backlog": s._v5_ring_backlog_size(),
		"ring0_outer_m": s._get_v5_ring0_outer_m(),
		"last_live_pump_ms": rd.last_pump_ms,
		"peak_live_pump_ms": rd.peak_pump_ms,
		"estimated_memory_mib": float(qstats.get("estimated_memory_mib", 0.0)),
		"queued_tiles": int(qstats.get("queued_tiles", 0)),
		"inflight_tiles": int(qstats.get("inflight_tiles", 0)),
		"ready_to_commit": int(qstats.get("ready_to_commit", 0)),
		"staging_tiles": store.staging_tiles.size(),
		"sync_builds": store.sync_builds,
		"async_commits": store.async_commits,
		"atomic_swaps": store.atomic_swaps,
		"horizon_rebuilds": s._v5_horizon_rebuilds,
	}


## `SeedTerrainStreamer.get_v6_streaming_stats()` for the relief streamer `s`.
static func build_v6_streaming_stats(s) -> Dictionary:
	var store = s._resident_store
	var ref_ctrl = s._refinement_ctrl
	var base: Dictionary = s.get_relief_streaming_stats()
	var refined_tris_total: int = 0
	var refined_count: int = 0
	for rec_v: Variant in store.resident_tiles.values():
		var rec: Dictionary = rec_v as Dictionary
		if bool(rec.get("refined", false)):
			refined_count += 1
			refined_tris_total += int(rec.get("triangle_count", 0))
	base["v6_active"] = ref_ctrl.enabled
	base["refined_tiles"] = refined_count
	base["refined_tris_total"] = refined_tris_total
	base["refined_budget_tris"] = ref_ctrl.tile_tri_budget
	base["refined_total_budget_tris"] = ref_ctrl.total_tri_budget
	base["cached_meshes"] = store.mesh_cache.size()
	base["v6_cache_hits"] = store.cache_hits
	base["v6_cache_misses"] = store.cache_misses
	base["duplicate_model_loads"] = store.duplicate_model_loads
	base["collision_gap_frames"] = store.collision_gap_frames
	base["handover_count"] = store.handover_count
	base["refined_swap_count"] = store.refined_swap_count
	base["fallback_v5_tiles"] = store.fallback_v5_tiles
	base["v6_last_commit_ms"] = store.commit_window.last_ms
	base["v6_p95_commit_ms"] = store.commit_window.p95_ms()
	base["v6_last_rust_refine_ms"] = ref_ctrl.last_rust_refine_ms
	base["composition_packet_hash"] = str(ref_ctrl.composition_packet.get("packet_hash", ""))
	if ref_ctrl.scheduler != null:
		var base_p: int = int(base.get("base_pending_tiles", 0))
		var b_state: Dictionary = ref_ctrl.scheduler.compute_budget_state(
			store.resident_tiles,
			store.staging_tiles,
			int(base.get("terrain_tris", 0)),
			base_p
		)
		base["budget_remaining_tris"] = int(b_state.get("remaining_global_tris", 0))
		base["budget_net_refined_delta_tris"] = int(b_state.get("net_refined_delta_tris", 0))
	return base
