class_name V5RefinementCoordinator
extends RefCounted

## Single-owner v0.6/v0.7 near-field refinement scheduler coordination, worker
## prefetch/poll pipeline, composition envelope tracking, and tile refinement
## budgeting (extracted from SeedTerrainStreamer in V5-06).

const REFINEMENT_SCHEDULER_SCRIPT = preload("res://scripts/seed_refinement_scheduler.gd")
const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")
const STREAM_BUDGET = preload("res://scripts/seed_terrain_stream_budget.gd")
const TILE_DEMAND_PLANNER = preload("res://scripts/terrain_services/tile_demand_planner.gd")

const DEFAULT_TILE_TRI_BUDGET: int = 48000
const DEFAULT_TOTAL_TRI_BUDGET: int = 250000
const NEAR_FIELD_RADIUS_TILES: Dictionary = TILE_DEMAND_PLANNER.V6_NEAR_FIELD_RADIUS_TILES

var enabled: bool = false
var composition_packet: Dictionary = {}
var tile_tri_budget: int = DEFAULT_TILE_TRI_BUDGET
var total_tri_budget: int = DEFAULT_TOTAL_TRI_BUDGET
var near_field_radius_tiles: int = 3
var near_field_radius_override: int = -1

var scheduler: REFINEMENT_SCHEDULER_SCRIPT = null
var pending_refinement: Dictionary = {}
var worker_results_accepted: int = 0
var last_rust_refine_ms: float = 0.0

var edge_aabbs_xz: Array[Array] = []
var seating_aabbs_xz: Array[Array] = []
var road_aabbs_xz: Array[Array] = []
var shore_aabbs_xz: Array[Array] = []


static func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.v5.refinement.config",
		"terrain.v5.refinement.scheduler",
		"terrain.v5.refinement.worker",
		"terrain.v5.refinement.envelopes",
	])


func ensure_scheduler() -> void:
	if scheduler == null:
		scheduler = REFINEMENT_SCHEDULER_SCRIPT.new()


func configure_base(quality_tier: String, revision: int) -> void:
	ensure_scheduler()
	scheduler.configure({
		"enabled": false,
		"quality_tier": quality_tier,
		"revision": revision,
		"tile_tri_budget": tile_tri_budget,
		"total_tri_budget": total_tri_budget,
	})
	sync_spatial_features()


func configure_v6(
	host,
	composition_spec_or_packet: Variant,
	options: Dictionary,
	base_cfg: Dictionary
) -> Dictionary:
	tile_tri_budget = clampi(int(options.get("refined_tile_budget_tris", DEFAULT_TILE_TRI_BUDGET)), 0, 200000)
	total_tri_budget = clampi(int(options.get("refined_total_budget_tris", DEFAULT_TOTAL_TRI_BUDGET)), 0, 2000000)
	if options.has("near_field_radius_tiles"):
		near_field_radius_override = clampi(int(options["near_field_radius_tiles"]), 1, 6)
		near_field_radius_tiles = near_field_radius_override
	else:
		near_field_radius_override = -1
		near_field_radius_tiles = clampi(int(NEAR_FIELD_RADIUS_TILES.get(host._quality_tier, 3)), 1, 6)

	var wg: Node = host._v5_world_gen_node
	var has_refined_api: bool = (
		wg != null
		and is_instance_valid(wg)
		and (wg.has_method("request_refined_tile") or wg.has_method("request_refined_tile_v7"))
	)

	var fallback_v5_used: bool = false
	var comp_packet: Dictionary = {}
	if composition_spec_or_packet is Dictionary:
		var cd: Dictionary = composition_spec_or_packet as Dictionary
		if int(cd.get("schema_version", 0)) >= 6 and bool(cd.get("ok", true)) and cd.has("blocks"):
			comp_packet = cd
		elif not cd.is_empty() and int(cd.get("generatorVersion", 0)) >= 6:
			if wg != null and wg.has_method("build_composition_packet"):
				var built_v: Variant = wg.call("build_composition_packet", cd, host._world_seed)
				if built_v is Dictionary and bool((built_v as Dictionary).get("ok", false)):
					comp_packet = built_v as Dictionary
				else:
					fallback_v5_used = true
			else:
				fallback_v5_used = true
		elif not cd.is_empty():
			# Legacy v5 plan passed into v6 entry point -> clean automatic v5 fallback
			fallback_v5_used = true
	elif composition_spec_or_packet is String:
		var cstr: String = (composition_spec_or_packet as String).strip_edges()
		if not cstr.is_empty() and wg != null and wg.has_method("build_composition_packet"):
			var built_s: Variant = wg.call("build_composition_packet", cstr, host._world_seed)
			if built_s is Dictionary and bool((built_s as Dictionary).get("ok", false)):
				comp_packet = built_s as Dictionary
			else:
				fallback_v5_used = true

	composition_packet = comp_packet
	enabled = has_refined_api and not fallback_v5_used
	if not comp_packet.is_empty():
		host._extract_v6_near_field_envelopes(comp_packet)

	ensure_scheduler()
	var sched_opts: Dictionary = {
		"enabled": enabled,
		"quality_tier": host._quality_tier,
		"revision": host._v5_revision,
		"tile_tri_budget": tile_tri_budget,
		"total_tri_budget": total_tri_budget,
		"max_retries": int(options.get("refinement_max_retries", REFINEMENT_SCHEDULER_SCRIPT.DEFAULT_MAX_RETRIES)),
		"cooldown_pumps": int(options.get("refinement_cooldown_pumps", REFINEMENT_SCHEDULER_SCRIPT.DEFAULT_COOLDOWN_PUMPS)),
	}
	if near_field_radius_override > 0:
		sched_opts["near_field_radius_tiles"] = near_field_radius_override
	scheduler.configure(sched_opts)
	sync_spatial_features()

	var out: Dictionary = base_cfg.duplicate(true)
	out["schema_version"] = 6 if enabled else 5
	out["mode"] = "relief_v6" if enabled else "v5_fallback"
	out["v6_active"] = enabled
	out["fallback_v5_used"] = fallback_v5_used or not has_refined_api
	out["composition_packet_hash"] = str(comp_packet.get("packet_hash", ""))
	out["refined_tile_budget_tris"] = tile_tri_budget
	out["v6_stats"] = host.get_v6_streaming_stats()
	return out


func set_quality_tier(quality_tier: String) -> void:
	if near_field_radius_override > 0:
		near_field_radius_tiles = near_field_radius_override
	else:
		near_field_radius_tiles = int(NEAR_FIELD_RADIUS_TILES.get(quality_tier, 3))
	if scheduler != null:
		scheduler.set_quality_tier(quality_tier, near_field_radius_override)


func set_revision(revision: int) -> void:
	if scheduler != null:
		scheduler.set_revision(revision)


func assign_envelopes(env: Dictionary) -> void:
	edge_aabbs_xz.assign(env["edge"])
	seating_aabbs_xz.assign(env["seating"])
	road_aabbs_xz.assign(env["road"])
	shore_aabbs_xz.assign(env["shore"])


func append_near_field_envelopes(env: Dictionary) -> void:
	edge_aabbs_xz.append_array(env["edge"])
	seating_aabbs_xz.append_array(env["seating"])
	road_aabbs_xz.append_array(env["road"])
	shore_aabbs_xz.append_array(env["shore"])


func sync_spatial_features() -> void:
	if scheduler != null:
		scheduler.set_spatial_features(
			edge_aabbs_xz,
			seating_aabbs_xz,
			road_aabbs_xz,
			shore_aabbs_xz
		)


func has_current_refinement(
	tx: int,
	tz: int,
	resident_store,
	revision: int,
	quality_tier: String
) -> bool:
	if not enabled or scheduler == null or not scheduler.is_tile_in_active_refinement_zone(tx, tz):
		return false
	var key: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
	var resident: Dictionary = resident_store.resident_tiles.get(key, {})
	if bool(resident.get("refined", false)) and int(resident.get("revision", -1)) == revision and str(resident.get("quality_tier", "")) == quality_tier:
		return true
	var staging: Dictionary = resident_store.staging_tiles.get(key, {})
	return bool(staging.get("refined", false)) and int(staging.get("revision", -1)) == revision


func sync_candidate_window(resident_store, queue, relief_active: bool, ring_backlog_size: int) -> void:
	if scheduler == null or not relief_active or not scheduler.has_focus():
		return
	var staging_counts: Dictionary = resident_store.count_staging_breakdown()
	var base_staging: int = int(staging_counts["base"])
	var pending_base: int = ring_backlog_size
	if queue != null:
		pending_base += queue.get_queued_count() + queue.get_inflight_count() + queue.peek_ready_count()
	scheduler.sync_candidate_window(
		resident_store.resident_tiles,
		resident_store.staging_tiles,
		pending_base + base_staging == 0,
		queue.get_total_terrain_tris() if queue != null else 0,
		pending_base,
		false
	)


func request_and_install_refined_tile(
	host,
	tx: int,
	tz: int,
	budget_tris: int = -1,
	quality_tier: String = "",
	allow_staged: bool = false
) -> Dictionary:
	var store = host._resident_store
	var wg: Node = host._v5_world_gen_node
	if not host._relief_v5_active or wg == null or not is_instance_valid(wg):
		return {
			"ok": false,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": "relief_v5_not_configured",
			"duplicate_model_loads": store.duplicate_model_loads,
			"collision_gap_frames": store.collision_gap_frames,
		}

	var eff_tier: String = host._normalize_quality(quality_tier) if not quality_tier.strip_edges().is_empty() else host._quality_tier
	var eff_budget: int = tile_tri_budget if budget_tris < 0 else maxi(0, budget_tris)
	var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)

	# Cache / resident short-circuit: never double-load an already-refined resident tile at same rev & tier!
	if store.resident_tiles.has(tkey):
		var cur_rec: Dictionary = store.resident_tiles[tkey] as Dictionary
		if (
			bool(cur_rec.get("refined", false))
			and int(cur_rec.get("revision", -1)) == host._v5_revision
			and str(cur_rec.get("quality_tier", "")) == eff_tier
			and eff_budget > 0
		):
			store.cache_hits += 1
			return {
				"ok": true,
				"tile_x": tx,
				"tile_z": tz,
				"schema_version": 6,
				"refined": true,
				"staged": false,
				"cache_hit": true,
				"fallback_used": false,
				"fallback_reason": "",
				"finest_voxel_size_m": float(cur_rec.get("finest_voxel_size_m", 0.25)),
				"max_walkable_deviation_m": float(cur_rec.get("max_walkable_deviation_m", 0.0)),
				"commit_ms": 0.0,
				"duplicate_model_loads": store.duplicate_model_loads,
				"collision_gap_frames": store.collision_gap_frames,
			}

	# Automatic legacy v5 bridge fallback if SeedWorldGenNode lacks request_refined_tile
	if not wg.has_method("request_refined_tile"):
		var fb_lod: int = 0 if host._is_v5_hero_tile(tx, tz) else 1
		var fb_pkt_v: Variant = wg.call("build_relief_tile_sync", tx, tz, fb_lod)
		if fb_pkt_v is Dictionary and bool((fb_pkt_v as Dictionary).get("ok", false)):
			var fb_res: Dictionary = host.install_tile_packet_compat(fb_pkt_v as Dictionary, allow_staged)
			fb_res["fallback_used"] = true
			fb_res["fallback_reason"] = "legacy_v5_bridge"
			store.fallback_v5_tiles += 1
			return fb_res
		return {
			"ok": false,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": "legacy_v5_bridge_failed",
		}

	var t_rust0: int = Time.get_ticks_usec()
	var pkt_v: Variant = wg.call("request_refined_tile", tx, tz, eff_budget, eff_tier)
	last_rust_refine_ms = float(Time.get_ticks_usec() - t_rust0) / 1000.0
	if not (pkt_v is Dictionary) or not bool((pkt_v as Dictionary).get("ok", false)):
		return {
			"ok": false,
			"tile_x": tx,
			"tile_z": tz,
			"refined": false,
			"fallback_used": true,
			"fallback_reason": str((pkt_v as Dictionary).get("error", "request_refined_tile_failed")) if (pkt_v is Dictionary) else "non_dict_response",
			"duplicate_model_loads": store.duplicate_model_loads,
			"collision_gap_frames": store.collision_gap_frames,
		}

	var pkt: Dictionary = pkt_v as Dictionary
	var install_res: Dictionary = host.install_tile_packet_compat(pkt, allow_staged)
	install_res["rust_refine_ms"] = last_rust_refine_ms
	install_res["refined"] = bool(pkt.get("refined", false))
	install_res["fallback_used"] = bool(pkt.get("fallback_used", false))
	install_res["fallback_reason"] = str(pkt.get("fallback_reason", ""))
	install_res["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", 0.5))
	install_res["max_walkable_deviation_m"] = float(pkt.get("max_walkable_deviation_m", 0.0))
	install_res["collider_parity_ok"] = bool(pkt.get("collider_parity_ok", true))
	install_res["output_visual_triangles"] = int(pkt.get("output_visual_triangles", pkt.get("triangle_count", 0)))
	if bool(pkt.get("fallback_used", false)):
		store.fallback_v5_tiles += 1
	return install_res


func pump_refinement_candidates(host, max_ms: float, max_promotions: int, interactive: bool = false) -> Dictionary:
	var stats: Dictionary = {"evaluated": 0, "refined_started": 0, "skipped": 0, "failed": 0}
	var wg: Node = host._v5_world_gen_node
	if not enabled or scheduler == null or not is_instance_valid(wg):
		return stats
	var has_v7_api: bool = wg.has_method("request_refined_tile_v7")
	if not has_v7_api and not wg.has_method("request_refined_tile"):
		return stats
	var use_worker: bool = (
		(interactive or not pending_refinement.is_empty())
		and wg.has_method("enqueue_refined_tile_v7")
		and wg.has_method("poll_refined_tile_v7")
	)

	var store = host._resident_store
	scheduler.advance_cooldowns()
	sync_candidate_window(store, host._v5_queue, host._relief_v5_active, host._v5_ring_backlog_size())

	var t0_usec: int = Time.get_ticks_usec()
	var max_evals: int = maxi(4, max_promotions * 4)
	var max_concurrent_staging: int = 1 if max_ms <= 2.5 else 2
	var polled: bool = false
	while int(stats["evaluated"]) < max_evals and int(stats["refined_started"]) < max_promotions:
		if store.staging_tiles.size() >= max_concurrent_staging:
			break
		if int(stats["evaluated"]) > 0 and STREAM_BUDGET.elapsed_ms(t0_usec) >= max_ms:
			break

		var cand: Dictionary = {}
		var tile_budget: int = 0
		var packet: Variant = null
		var from_worker: bool = false
		if use_worker and not polled:
			polled = true
			var reply: Dictionary = wg.call("poll_refined_tile_v7")
			if not pending_refinement.is_empty():
				if reply.is_empty():
					break
				var pending: Dictionary = pending_refinement
				pending_refinement = {}
				var request_candidate: Dictionary = pending["candidate"]
				var request_key: String = request_candidate["key"]
				if (
					int(reply.get("request_id", -1)) == int(pending["request_id"])
					and not bool(reply.get("stale", false))
					and pending["quality_tier"] == host._quality_tier
					and scheduler.is_pending_candidate(request_key, request_candidate["target_voxel_size_m"])
					and store.resident_tiles.has(request_key)
					and int(store.resident_tiles[request_key]["revision"]) == host._v5_revision
					and not store.staging_tiles.has(request_key)
				):
					cand = request_candidate
					cand["old_tile_tris"] = int(store.resident_tiles[request_key]["triangle_count"])
					tile_budget = int(pending["tile_budget"])
					packet = reply
					last_rust_refine_ms = float(reply.get("build_ms", 0.0))
					from_worker = true

		if cand.is_empty():
			cand = scheduler.pick_next_candidate(store.resident_tiles, store.staging_tiles)
			if not bool(cand.get("ok", false)):
				break

		var tkey: String = cand["key"]
		var tx: int = cand["tile_x"]
		var tz: int = cand["tile_z"]
		var old_tris: int = cand["old_tile_tris"]
		var cur_tris: int = host._v5_queue.get_total_terrain_tris() if host._v5_queue != null else 0
		var pending_base: int = 0
		if host._v5_queue != null:
			pending_base = host._v5_queue.get_queued_count() + host._v5_queue.get_inflight_count() + host._v5_queue.peek_ready_count()
		var budget_state: Dictionary = scheduler.compute_budget_state(
			store.resident_tiles, store.staging_tiles, cur_tris, pending_base, false
		)
		stats["evaluated"] += 1

		if not from_worker:
			var tb: Dictionary = scheduler.compute_tile_budget(tkey, old_tris, budget_state)
			if not bool(tb.get("allowed", false)):
				stats["skipped"] += 1
				scheduler.record_attempt_result(tkey, {
					"status": "terminal_skip",
					"reason": str(tb.get("reason", "budget_exhausted")),
					"tile_x": tx,
					"tile_z": tz,
					"old_tile_tris": old_tris,
					"output_tris": old_tris,
					"budget_tris": 0,
				})
				continue

			tile_budget = int(tb["tile_budget"])
			var t_rust0: int = Time.get_ticks_usec()
			if has_v7_api:
				var focus_spec := worker_focus_spec(cand)
				if use_worker:
					var request_id: int = wg.call(
						"enqueue_refined_tile_v7", tx, tz, tile_budget, host._quality_tier, focus_spec
					)
					if request_id > 0:
						pending_refinement = {
							"request_id": request_id,
							"candidate": cand,
							"tile_budget": tile_budget,
							"quality_tier": host._quality_tier,
						}
						prefetch_candidates(host, tkey, budget_state)
					if request_id >= 0:
						break
					packet = {"ok": false, "error": "refinement_worker_unavailable"}
				else:
					packet = wg.call("request_refined_tile_v7", tx, tz, tile_budget, host._quality_tier, focus_spec)
			else:
				packet = wg.call("request_refined_tile", tx, tz, tile_budget, host._quality_tier)
			last_rust_refine_ms = STREAM_BUDGET.elapsed_ms(t_rust0)

		var result: String = finish_refinement(host, cand, packet, tile_budget, budget_state)
		stats[result] += 1
		if from_worker:
			if result == "refined_started":
				worker_results_accepted += 1
			# Bound main-thread packet conversion and staging to one worker result per pump.
			break

	return stats


func worker_focus_spec(cand: Dictionary) -> Dictionary:
	return {
		"focus_pos": scheduler.get_focus_pos(),
		"camera_forward": scheduler.get_camera_forward(),
		"fov_y_deg": scheduler.get_fov_y_deg(),
		"viewport_size": scheduler.get_viewport_size(),
		"distance_m": cand["distance_m"],
		"target_voxel_size_m": cand["target_voxel_size_m"],
		"in_focus_band": cand["in_focus_band"],
		"priority": cand["priority"],
	}


# The foreground picker still decides the exact order and cost. Only a byte-equivalent
# request (including the recomputed fair budget) can consume a speculative result.
func prefetch_candidates(host, head: String, budget_state: Dictionary) -> void:
	if OS.get_processor_count() < 6:
		return
	var store = host._resident_store
	var excluded: Dictionary = (store.staging_tiles as Dictionary).duplicate()
	excluded[head] = true
	for _index in 3:
		var next: Dictionary = scheduler.pick_next_candidate(store.resident_tiles, excluded, false)
		if not next.get("ok", false):
			return
		var key: String = next.key
		excluded[key] = true
		var budget: Dictionary = scheduler.compute_tile_budget(key, next.old_tile_tris, budget_state)
		if not budget.allowed:
			return
		var spec: Dictionary = worker_focus_spec(next)
		spec["prefetch"] = true
		var job: int = host._v5_world_gen_node.call("enqueue_refined_tile_v7", next.tile_x, next.tile_z, budget.tile_budget, host._quality_tier, spec)
		if job <= 0:
			return


func finish_refinement(host, cand: Dictionary, packet: Variant, tile_budget: int, budget_state: Dictionary) -> String:
	var tkey: String = cand["key"]
	var old_tris: int = cand["old_tile_tris"]
	var outcome: Dictionary = {
		"tile_x": cand["tile_x"],
		"tile_z": cand["tile_z"],
		"old_tile_tris": old_tris,
		"output_tris": old_tris,
		"budget_tris": tile_budget,
	}
	if not (packet is Dictionary) or not bool(packet.get("ok", false)):
		outcome["status"] = "transient_fail"
		outcome["reason"] = str(packet.get("error", "request_refined_tile_failed")) if packet is Dictionary else "non_dict_response"
		scheduler.record_attempt_result(tkey, outcome)
		return "failed"

	var pkt: Dictionary = packet
	var out_tris: int = int(pkt.get("output_visual_triangles", 0))
	if out_tris <= 0 and pkt.get("indices", null) is PackedInt32Array:
		out_tris = (pkt["indices"] as PackedInt32Array).size() / 3
	outcome["output_tris"] = out_tris

	var skip_reason: String = ""
	if not bool(pkt.get("refined", false)):
		skip_reason = str(pkt.get("fallback_reason", ""))
		if skip_reason.is_empty():
			skip_reason = "unrefined_fallback"
		if bool(pkt.get("fallback_used", false)):
			host._resident_store.fallback_v5_tiles += 1
	elif not bool(pkt.get("collider_parity_ok", true)):
		skip_reason = "collider_parity_failed"
	elif not bool(scheduler.validate_net_delta(old_tris, out_tris, budget_state).get("ok", false)):
		skip_reason = "budget_overflow_rejected"
	if not skip_reason.is_empty():
		outcome["status"] = "terminal_skip"
		outcome["reason"] = skip_reason
		scheduler.record_attempt_result(tkey, outcome)
		return "skipped"

	var install_res: Dictionary = host.install_tile_packet_compat(pkt, true)
	if not bool(install_res.get("ok", false)):
		outcome["status"] = "transient_fail"
		outcome["reason"] = str(install_res.get("error", "install_refined_tile_failed"))
		scheduler.record_attempt_result(tkey, outcome)
		return "failed"

	outcome["status"] = "staged" if bool(install_res.get("staged", false)) else "refined"
	outcome["finest_voxel_size_m"] = float(pkt.get("finest_voxel_size_m", cand["target_voxel_size_m"]))
	scheduler.record_attempt_result(tkey, outcome)
	return "refined_started"


func pick_next_v6_candidate(host, focus_tile: Vector2i) -> Vector2i:
	var store = host._resident_store
	if scheduler != null and scheduler.has_focus():
		var cand: Dictionary = scheduler.pick_next_candidate(store.resident_tiles, store.staging_tiles)
		if bool(cand.get("ok", false)):
			return Vector2i(int(cand["tile_x"]), int(cand["tile_z"]))
		return Vector2i(2147483647, 2147483647)
	var max_r: int = near_field_radius_tiles
	var max_r_sq: int = max_r * max_r
	var best_tile: Vector2i = Vector2i(2147483647, 2147483647)
	var best_score: float = INF
	for dz: int in range(-max_r, max_r + 1):
		for dx: int in range(-max_r, max_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 > max_r_sq:
				continue
			var tx: int = focus_tile.x + dx
			var tz: int = focus_tile.y + dz
			var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
			if not store.resident_tiles.has(tkey) or store.staging_tiles.has(tkey):
				continue
			var rec: Dictionary = store.resident_tiles[tkey] as Dictionary
			if bool(rec.get("refined", false)) and int(rec.get("revision", -1)) == host._v5_revision and str(rec.get("quality_tier", "")) == host._quality_tier:
				continue
			var score: float = float(d2) - (2.0 if host._is_v5_hero_tile(tx, tz) else 0.0)
			if score < best_score:
				best_score = score
				best_tile = Vector2i(tx, tz)
	return best_tile


func clear_envelopes() -> void:
	edge_aabbs_xz.clear()
	seating_aabbs_xz.clear()
	road_aabbs_xz.clear()
	shore_aabbs_xz.clear()
	near_field_radius_override = -1


func clear() -> void:
	enabled = false
	composition_packet.clear()
	last_rust_refine_ms = 0.0
	pending_refinement.clear()
	worker_results_accepted = 0
	if scheduler != null:
		scheduler.clear()
		scheduler = null
