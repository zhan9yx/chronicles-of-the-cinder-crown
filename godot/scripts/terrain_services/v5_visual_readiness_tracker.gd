class_name V5VisualReadinessTracker
extends RefCounted

## Single-owner visual work queue pump, 6-category readiness/settlement tracker,
## collider audit cache, and stage timing profiler (extracted from
## SeedTerrainStreamer in V5-06).

const STREAM_BUDGET = preload("res://scripts/seed_terrain_stream_budget.gd")
const TERRAIN_COLLISION_SERVICE = preload("res://scripts/terrain_services/terrain_collision_service.gd")

var profile_visual_work: bool = false
var visual_work_stage_usec: Dictionary = {}
var last_pump_ms: float = 0.0
var peak_pump_ms: float = 0.0

var horizon_stable_frames: int = 0
var foliage_stable_frames: int = 0
var aerial_synced: bool = false

var cached_desired_base_r: int = -1
var cached_desired_base_cnt: int = 0
var cached_col_commits: int = -1
var cached_col_res_sz: int = -1
var cached_col_in_tree: bool = false
var cached_active_col_tiles: int = 0
var cached_missing_col_tiles: int = 0
var last_readiness_cache_valid: bool = false
var last_readiness_has_pending: bool = true


static func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.v5.readiness.profiling",
		"terrain.v5.readiness.stability",
		"terrain.v5.readiness.caches",
	])


func invalidate() -> void:
	last_readiness_cache_valid = false


func record_stage(stage: String, start_usec: int) -> int:
	var now: int = Time.get_ticks_usec()
	visual_work_stage_usec[stage] = now - start_usec
	return now


func has_pending_visual_work(host) -> bool:
	if not host._relief_v5_active:
		return false
	var store = host._resident_store
	var hab = host._habitat_ctrl
	var ref_ctrl = host._refinement_ctrl
	# O(1) fast path: check active queues/staging/dirty/focus before falling back to full readiness scan
	if not store.staging_tiles.is_empty() or not hab.dirty_habitat_keys.is_empty():
		return true
	if not host._v5_enqueued_ring_valid or host._v5_ring_backlog_size() > 0 or not store.pending_evictions.is_empty():
		return true
	if hab.has_pending_work():
		return true
	if host._v5_queue != null and host._v5_queue.get_pending_count() > 0:
		return true
	if host._last_center_chunk != host._v5_last_enqueued_focus_tile:
		return true
	if ref_ctrl.scheduler != null and ref_ctrl.scheduler.has_focus() and ref_ctrl.scheduler._pumps_for_focus <= 0:
		return true
	if ref_ctrl.enabled and ref_ctrl.scheduler != null and ref_ctrl.scheduler.get_refinement_pending_count() > 0:
		return true
	if host._v5_horizon_node != null and is_instance_valid(host._v5_horizon_node) and host._v5_horizon_node.has_method("rebuild_relief_rings_atomic"):
		if not host._v5_horizon_built or host._v5_horizon_has_pending_job():
			return true
		var fp_hz: Vector3 = ref_ctrl.scheduler.get_focus_pos() if (ref_ctrl.scheduler != null and ref_ctrl.scheduler.has_focus()) else (host._v5_last_focus_pos if host._v5_has_focus else host._last_camera_pos)
		var hz_d: float = maxf(absf(fp_hz.x - host._v5_horizon_anchor_xz.x), absf(fp_hz.z - host._v5_horizon_anchor_xz.y))
		if hz_d >= host._v5_horizon_recenter_m or absf(host._get_v5_ring0_outer_m() - host._v5_horizon_last_ring0_m) > 8.0:
			return true
	if last_readiness_cache_valid:
		return last_readiness_has_pending
	var readiness: Dictionary = build_visual_readiness(host)
	return bool(readiness.get("has_pending_work", false))


func pump_visual_work(host, max_commit_ms: float) -> Dictionary:
	if not host._relief_v5_active:
		return {
			"ok": false,
			"error": "relief_v5_not_configured",
			"ready": true,
			"has_pending_work": false,
		}

	var ref_ctrl = host._refinement_ctrl
	var store = host._resident_store
	var hab = host._habitat_ctrl
	ref_ctrl.ensure_scheduler()
	var interactive_mode: bool = maxf(max_commit_ms, 0.25) <= 3.0
	var t0_usec: int = Time.get_ticks_usec()
	if profile_visual_work:
		visual_work_stage_usec.clear()

	if not ref_ctrl.scheduler.has_focus():
		var fallback_pos: Vector3 = host._v5_last_focus_pos if host._v5_has_focus else host._last_camera_pos
		ref_ctrl.scheduler.sync_focus_position(fallback_pos, host._v5_last_heading_xz)

	var focus_pos: Vector3 = ref_ctrl.scheduler.get_focus_pos()
	var budget_ms: float = host._begin_relief_frame(focus_pos, max_commit_ms)
	if host._v5_world_gen_node != null and is_instance_valid(host._v5_world_gen_node) and host._v5_world_gen_node.has_method("set_refinement_focus_v6"):
		host._v5_world_gen_node.call("set_refinement_focus_v6", focus_pos)

	# 1. Guarantee the exact underfoot collider synchronously. Adjacent tiles
	# receive urgent worker requests during interactive movement and teleports.
	var focus_tile: Vector2i = host.world_to_chunk(focus_pos)
	var base_res: Dictionary = host._stream_relief_around_core(focus_pos, 0, budget_ms, t0_usec, false, 1 if interactive_mode else 0)
	if not bool(base_res.get("ok", false)):
		return base_res

	var base_committed: int = int(base_res.get("committed_this_call", 0))
	var base_work_units: int = int(base_res.get("commit_work_units", 0))
	var base_pending_now: int = int(base_res.get("pending_tiles", 0))
	var habitat_streamed: int = int(base_res.get("habitat_streamed", 0))
	var horizon_rebuilt: bool = bool(base_res.get("horizon_rebuilt", false))
	var stage_start: int = Time.get_ticks_usec() if profile_visual_work else 0

	# 2. Additional staging budget step ONLY if wall-clock budget remains
	var staging_finalized: int = 0
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if not store.staging_tiles.is_empty() and elapsed_ms < budget_ms * (0.65 if interactive_mode else 0.85):
		if not interactive_mode or base_work_units == 0:
			var st_out: Dictionary = store.pump_staging_budget(host, focus_pos, maxf(0.25, budget_ms - elapsed_ms))
			staging_finalized += int(st_out.get("finalized", 0))
			if int(st_out.get("advanced", 0)) > 0:
				invalidate()

	# 4. Ensure Foliage / Habitat stability & dirty reground flush within wall-clock budget
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var qcfg: Dictionary = host._get_v5_quality_config()
	var did_work_so_far: bool = (base_work_units > 0 or base_committed > 0 or staging_finalized > 0 or horizon_rebuilt)
	var allow_extra_hab: bool = (
		habitat_streamed == 0
		and (
			(not interactive_mode and (elapsed_ms < budget_ms * 0.80 or (base_pending_now == 0 and elapsed_ms < budget_ms)))
			or (interactive_mode and elapsed_ms < budget_ms * 0.55 and (not did_work_so_far or base_pending_now == 0))
		)
	)
	if allow_extra_hab:
		var extra_hab: int = hab.stream_around(host, focus_pos, focus_tile, qcfg, t0_usec, budget_ms, -1, interactive_mode)
		if extra_hab > 0:
			habitat_streamed += extra_hab
			foliage_stable_frames = 0
			invalidate()
			did_work_so_far = true

	# 5. Advance near-field refinement candidates (works on 100% stationary cameras!)
	if profile_visual_work:
		stage_start = record_stage("terrain_staging_and_extra_habitat", stage_start)
	# Wait until base ring requests finish streaming and strictly respect wall-clock budget.
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var ref_step: Dictionary = {"evaluated": 0, "refined_started": 0, "skipped": 0, "failed": 0}
	if base_pending_now == 0 and (elapsed_ms < budget_ms * 0.80 or not did_work_so_far):
		var rem_ms: float = maxf(0.25, budget_ms - elapsed_ms)
		var max_ref_promotions: int = 1 if interactive_mode else clampi(int(budget_ms / 2.0), 1, 6)
		ref_step = ref_ctrl.pump_refinement_candidates(host, rem_ms, max_ref_promotions, interactive_mode)
		if int(ref_step.get("evaluated", 0)) > 0:
			invalidate()

	# 6. If a newly staged refined tile fits in remaining time budget, step it immediately
	if profile_visual_work:
		stage_start = record_stage("terrain_refinement", stage_start)
	elapsed_ms = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	if not store.staging_tiles.is_empty() and elapsed_ms < budget_ms * (0.75 if interactive_mode else 0.88):
		var st_out2: Dictionary = store.pump_staging_budget(host, focus_pos, maxf(0.25, budget_ms - elapsed_ms))
		staging_finalized += int(st_out2.get("finalized", 0))
		if int(st_out2.get("advanced", 0)) > 0:
			invalidate()

	ref_ctrl.scheduler.mark_pump_executed()
	if is_instance_valid(host._v5_horizon_node) and host._v5_horizon_node.has_method("flush_near_tile_residency"):
		host._v5_horizon_node.call("flush_near_tile_residency")

	# Fast interactive readiness summary when base tiles are still actively draining; full audit when settled or non-interactive
	var readiness: Dictionary = {}
	var is_ready_out: bool = false
	var has_pend_out: bool = true
	if interactive_mode and base_pending_now > 0:
		readiness = {
			"ok": true,
			"ready": false,
			"has_pending_work": true,
			"collision_handoff": {
				"missing_collider_tiles": cached_missing_col_tiles if cached_col_commits == store.total_commits else 0,
			},
		}
		is_ready_out = false
		has_pend_out = true
		invalidate()
	else:
		readiness = build_visual_readiness(host)
		is_ready_out = bool(readiness.get("ready", false))
		has_pend_out = bool(readiness.get("has_pending_work", false))
	if profile_visual_work:
		record_stage("terrain_finalize_and_readiness", stage_start)
	last_pump_ms = STREAM_BUDGET.elapsed_ms(t0_usec)
	peak_pump_ms = maxf(peak_pump_ms, last_pump_ms)
	host._stream_budget.record_frame_ms(last_pump_ms)
	return {
		"ok": true,
		"elapsed_ms": last_pump_ms,
		"base_committed": base_committed,
		"staging_finalized": staging_finalized,
		"refined_this_pump": int(ref_step.get("refined_started", 0)),
		"evaluated_candidates": int(ref_step.get("evaluated", 0)),
		"habitat_streamed": habitat_streamed,
		"horizon_rebuilt": horizon_rebuilt,
		"ready": is_ready_out,
		"has_pending_work": has_pend_out,
		"readiness": readiness,
		"frame_budget_ms": budget_ms,
		"burst": host._stream_budget.is_burst(),
	}


func build_visual_readiness(host) -> Dictionary:
	var ref_ctrl = host._refinement_ctrl
	var store = host._resident_store
	var hab = host._habitat_ctrl
	ref_ctrl.ensure_scheduler()
	var focus_pos: Vector3 = ref_ctrl.scheduler.get_focus_pos() if ref_ctrl.scheduler.has_focus() else (host._v5_last_focus_pos if host._v5_has_focus else host._last_camera_pos)
	var focus_tile: Vector2i = host.world_to_chunk(focus_pos)
	var qcfg: Dictionary = host._get_v5_quality_config()

	var st_counts: Dictionary = store.count_staging_breakdown()
	var base_staging: int = int(st_counts["base"])
	var refined_staging: int = int(st_counts["refined"])

	var queued_tiles: int = host._v5_queue.get_queued_count() if host._v5_queue != null else 0
	var inflight_tiles: int = host._v5_queue.get_inflight_count() if host._v5_queue != null else 0
	var ready_to_commit: int = host._v5_queue.peek_ready_count() if host._v5_queue != null else 0
	var ring_backlog: int = host._v5_ring_backlog_size()
	var base_pending: int = queued_tiles + inflight_tiles + ready_to_commit + base_staging + ring_backlog + store.pending_evictions.size()
	var total_tris: int = host._v5_queue.get_total_terrain_tris() if host._v5_queue != null else 0

	if host._relief_v5_active and ref_ctrl.scheduler.has_focus():
		ref_ctrl.scheduler.sync_candidate_window(
			store.resident_tiles,
			store.staging_tiles,
			base_pending == 0,
			total_tris,
			queued_tiles + inflight_tiles + ready_to_commit + ring_backlog,
			false
		)

	# Compute desired base tile count in active ring (cached by outer_r)
	var outer_r: int = int(qcfg.get("lod3_radius", 6))
	var desired_base: int = cached_desired_base_cnt
	if outer_r != cached_desired_base_r:
		var outer_r_sq: int = outer_r * outer_r
		desired_base = 0
		for dz: int in range(-outer_r, outer_r + 1):
			for dx: int in range(-outer_r, outer_r + 1):
				if dx * dx + dz * dz <= outer_r_sq:
					desired_base += 1
		cached_desired_base_r = outer_r
		cached_desired_base_cnt = desired_base

	var underfoot_ok: bool = store.verify_underfoot_resident(focus_tile, host.is_inside_tree()) if host._relief_v5_active else false

	# Audit active colliders across resident tiles (cached while commit/resident count & tree state unchanged)
	var in_tree_now: bool = host.is_inside_tree()
	var active_col_tiles: int = cached_active_col_tiles
	var missing_col_tiles: int = cached_missing_col_tiles
	if (
		cached_col_commits != store.total_commits
		or cached_col_res_sz != store.resident_tiles.size()
		or cached_col_in_tree != in_tree_now
	):
		active_col_tiles = 0
		missing_col_tiles = 0
		for rec_v: Variant in store.resident_tiles.values():
			var rec: Dictionary = rec_v as Dictionary
			var body: StaticBody3D = rec.get("body", null) as StaticBody3D
			if TERRAIN_COLLISION_SERVICE.is_body_collider_active(body, in_tree_now):
				active_col_tiles += 1
			elif bool(rec.get("has_physics", false)) or int(rec.get("collider_triangle_count", 0)) > 0:
				missing_col_tiles += 1
		cached_col_commits = store.total_commits
		cached_col_res_sz = store.resident_tiles.size()
		cached_col_in_tree = in_tree_now
		cached_active_col_tiles = active_col_tiles
		cached_missing_col_tiles = missing_col_tiles

	# Foliage / habitat stability telemetry
	var foliage_metrics: Dictionary = hab.compute_readiness_metrics(
		host._relief_v5_active,
		focus_tile,
		qcfg,
		host._v5_revision,
		store.resident_tiles,
		base_pending,
		foliage_stable_frames
	)

	# Horizon stability telemetry
	var hz_configured: bool = (
		host._v5_horizon_node != null
		and is_instance_valid(host._v5_horizon_node)
		and host._v5_horizon_node.has_method("rebuild_relief_rings_atomic")
	)
	var hz_ring_count: int = 0
	if hz_configured and host._v5_horizon_node.has_method("get_ring_stats"):
		var hz_st_v: Variant = host._v5_horizon_node.call("get_ring_stats")
		if hz_st_v is Dictionary:
			hz_ring_count = int((hz_st_v as Dictionary).get("ring_count", 0))
	var eff_r0: float = host._get_v5_ring0_outer_m()
	var hz_drift: float = maxf(absf(focus_pos.x - host._v5_horizon_anchor_xz.x), absf(focus_pos.z - host._v5_horizon_anchor_xz.y)) if host._v5_horizon_built else INF
	var hz_needs_rebuild: bool = hz_configured and (
		not host._v5_horizon_built
		or hz_drift >= host._v5_horizon_recenter_m
		or absf(eff_r0 - host._v5_horizon_last_ring0_m) > 8.0
		or host._v5_horizon_has_pending_job()
	)

	var snapshot: Dictionary = {
		"active": host._relief_v5_active,
		"resident_tiles": store.resident_tiles,
		"staging_tiles": store.staging_tiles,
		"refinement_worker_pending": not ref_ctrl.pending_refinement.is_empty(),
		"refinement_worker_results_accepted": ref_ctrl.worker_results_accepted,
		"base_requests": {
			"loaded_tiles": store.resident_tiles.size(),
			"desired_tiles": desired_base,
			"queued_tiles": queued_tiles,
			"inflight_tiles": inflight_tiles,
			"ready_to_commit": ready_to_commit,
			"pending_tiles": base_pending,
			"pending_evictions": store.pending_evictions.size(),
			"dropped_stale": (host._v5_queue.get_dropped_stale_count() if host._v5_queue != null else 0) + host._v5_rust_dropped_stale,
			"underfoot_resident": underfoot_ok,
			"underfoot_missing_count": store.underfoot_missing_count,
			"terrain_tris": total_tris,
		},
		"staged_commits": {
			"ready_to_commit": ready_to_commit,
			"staging_tiles": store.staging_tiles.size(),
			"base_staging_tiles": base_staging,
			"refined_staging_tiles": refined_staging,
			"last_commit_ms": maxf(store.commit_window.last_ms, host._v5_queue.get_last_commit_ms() if host._v5_queue != null else 0.0),
			"p95_commit_ms": maxf(store.commit_window.p95_ms(), host._v5_queue.get_p95_commit_ms() if host._v5_queue != null else 0.0),
			"total_commits": store.total_commits,
			"duplicate_model_loads": store.duplicate_model_loads,
		},
		"collision_handoff": {
			"underfoot_missing_count": store.underfoot_missing_count,
			"collision_gap_frames": store.collision_gap_frames,
			"handover_count": store.handover_count,
			"refined_swap_count": store.refined_swap_count,
			"atomic_swaps": store.atomic_swaps,
			"active_collider_tiles": active_col_tiles,
			"missing_collider_tiles": missing_col_tiles,
		},
		"foliage_stability": foliage_metrics,
		"horizon_stability": {
			"configured": hz_configured,
			"built": host._v5_horizon_built,
			"needs_rebuild": hz_needs_rebuild,
			"ring_count": hz_ring_count,
			"rebuilds": host._v5_horizon_rebuilds,
			"drift_from_focus_m": hz_drift if is_finite(hz_drift) else -1.0,
			"recenter_threshold_m": host._v5_horizon_recenter_m,
			"ring0_outer_m": eff_r0,
			"aerial_synced": aerial_synced,
			"stable_frames": horizon_stable_frames,
		},
	}
	var rd_out: Dictionary = ref_ctrl.scheduler.build_visual_readiness(snapshot)
	last_readiness_has_pending = bool(rd_out.get("has_pending_work", false))
	last_readiness_cache_valid = true
	return rd_out


func clear() -> void:
	horizon_stable_frames = 0
	foliage_stable_frames = 0
	aerial_synced = false
	last_pump_ms = 0.0
	peak_pump_ms = 0.0
	cached_desired_base_r = -1
	cached_desired_base_cnt = 0
	cached_col_commits = -1
	cached_col_res_sz = -1
	cached_col_in_tree = false
	cached_active_col_tiles = 0
	cached_missing_col_tiles = 0
	last_readiness_cache_valid = false
	last_readiness_has_pending = true
