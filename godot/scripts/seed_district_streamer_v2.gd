class_name SeedDistrictStreamerV2
extends Node3D

## Seamless Multi-District Hysteresis Streamer (`V03-W` / `V04-STREAMING-DISTRICTS`).
##
## Drives smooth hysteresis-buffered residency across all 7 Capital & Wilds zones:
##   - Zone A: Harbor Bay, Sea Gate & West Ship Locks
##   - Zone B: Port Market & Customs Quays
##   - Zone C: Hydro-Mill Terrace & Twin Aqueducts
##   - Zone D: Terraced Artisan & Guild Town
##   - Zone E: Inner Rampart & Merchant Upper Terrace
##   - Zone F: Acropolis Plaza & Citadel Crown (+184m skyline)
##   - Zone W: Outer Wilderness Meadow & Frontier Ruins
##
## Residency Bands (with 35m outward hysteresis band preventing boundary thrashing):
##   - ACTIVE   (0..180m, demotes > 215m): full LOD0 buildings + interactive street props
##     + animated decorative fixtures + Jolt colliders enabled.
##   - ADJACENT (180..360m, promotes <= 180m, demotes > 395m): seamless mid-detail LOD1
##     buildings + real silhouettes + border street transition props + structural colliders.
##   - HORIZON  (360..horizon_max_m: 950m Low / 1300m Medium / 1650m High / 2200m Ultra):
##     crisp Citadel & monumental landmarks (L01..L20, MC-15..MC-19) at LOD2 with zero
##     pop-in holes; non-monumental buildings, clutter & distant colliders culled.
##   - DORMANT  (> horizon_max_m + 35m): fully culled with colliders disabled.
##
## Strictly enforces:
##   - Zero simultaneous multi-LOD visibility (`lod_multi_vis == 0`).
##   - Zero boundary thrashing (`thrash_count == 0` under +/-17m oscillation).
##   - Zero orphan node leaks on `detach_and_clear()` / `_exit_tree()`.

const ALL_ZONE_IDS: Array[String] = [
	"Zone A",
	"Zone B",
	"Zone C",
	"Zone D",
	"Zone E",
	"Zone F",
	"Zone W",
]

const RESIDENCY_ACTIVE: int = 0
const RESIDENCY_ADJACENT: int = 1
const RESIDENCY_HORIZON: int = 2
const RESIDENCY_DORMANT: int = 3

const RESIDENCY_NAMES: Array[String] = [
	"active",
	"adjacent",
	"horizon",
	"dormant",
]

const ACTIVE_RADIUS_M: float = 180.0
const ADJACENT_RADIUS_M: float = 360.0
const HYSTERESIS_BAND_M: float = 35.0
const THRASH_REVERSAL_WINDOW_S: float = 2.5
const HORIZON_DETAIL_CULL_EXTENT_M: float = 6.5
const HORIZON_SILHOUETTE_MIN_PARTS: int = 3
const HORIZON_SILHOUETTE_MAX_PARTS: int = 5
const SKYLINE_PROTECTED_HORIZON_M: float = 2600.0
const STREAM_EVAL_MOVE_THRESHOLD_SQ: float = 1.0
const TELEPORT_WARMUP_DIST_M: float = 120.0
const WARMUP_FRAMES_ON_TELEPORT: int = 4
const WARMUP_COMMIT_BUDGET_MULTIPLIER: float = 2.5
const MIN_COMMITS_PER_FRAME: int = 8
const CAMERA_FACING_DOT_THRESHOLD: float = 0.15

const QUALITY_COMMIT_BUDGET_MS: Dictionary = {
	"Low": 1.5,
	"Medium": 2.0,
	"High": 2.5,
	"Ultra": 3.5,
}

const QUALITY_HORIZON_MAX_M: Dictionary = {
	"Low": 650.0,
	"Medium": 1300.0,
	"High": 1650.0,
	"Ultra": 2200.0,
}

const QUALITY_DRAW_CALL_BUDGET: Dictionary = {
	"Low": 650,
	"Medium": 950,
	"High": 1400,
	"Ultra": 2200,
}

# Fallback canonical bounds matching godot/data/capital_site_plan.json if plan metadata is absent.
const DEFAULT_ZONE_BOUNDS: Dictionary = {
	"Zone A": {"x_min": -750.0, "x_max": 550.0, "z_min": -320.0, "z_max": 0.0, "y_min": 0.0, "y_max": 6.0},
	"Zone B": {"x_min": -220.0, "x_max": 780.0, "z_min": -520.0, "z_max": -300.0, "y_min": 10.0, "y_max": 24.0},
	"Zone C": {"x_min": -800.0, "x_max": -220.0, "z_min": -1050.0, "z_max": -260.0, "y_min": 10.0, "y_max": 58.0},
	"Zone D": {"x_min": -220.0, "x_max": 780.0, "z_min": -800.0, "z_max": -520.0, "y_min": 32.0, "y_max": 58.0},
	"Zone E": {"x_min": -220.0, "x_max": 780.0, "z_min": -1150.0, "z_max": -800.0, "y_min": 74.0, "y_max": 108.0},
	"Zone F": {"x_min": 80.0, "x_max": 660.0, "z_min": -1380.0, "z_max": -950.0, "y_min": 132.0, "y_max": 184.0},
	"Zone W": {"x_min": -980.0, "x_max": -680.0, "z_min": -930.0, "z_max": -460.0, "y_min": 34.0, "y_max": 38.0},
}

var _world_root: Node3D = null
var _world_stream: Node = null
var _hydrator: RefCounted = null
var _attached: bool = false
var _initialized_pass: bool = false
var _quality_tier: String = "High"
var _tier_just_changed: bool = false
var _horizon_max_m: float = 1650.0
var _sim_clock_s: float = 0.0
var _last_camera_pos: Vector3 = Vector3.ZERO
var _last_eval_camera_pos: Vector3 = Vector3(INF, INF, INF)
var _last_eval_tier: String = ""
var _dirty_version: int = 1
var _last_eval_dirty_version: int = 0
var _last_eval_building_count: int = -1
var _last_eval_prop_count: int = -1
var _last_eval_multimesh_count: int = -1
var _streaming_dirty: bool = true
var _primary_zone: String = "Zone C"

# Per-zone definitions & hysteresis residency state: zone_id -> Dictionary
var _zones: Dictionary = {}

# Indexed scene records for fast O(N) visibility, LOD, collider & draw-call management
var _building_records: Array[Dictionary] = []
var _prop_records: Array[Dictionary] = []
var _multimesh_records: Array[Dictionary] = []
var _fixture_zone_map: Dictionary = {}

# Live telemetry metrics
var _active_zones: Array[String] = []
var _adjacent_zones: Array[String] = []
var _horizon_zones: Array[String] = []
var _dormant_zones: Array[String] = []
var _loaded_buildings: int = 0
var _loaded_props: int = 0
var _active_colliders: int = 0
var _active_fixtures: int = 0
var _monumental_visible: int = 0
var _skyline_protected_total: int = 0
var _skyline_protected_visible: int = 0
var _skyline_protected_ids: Array[String] = []
var _stream_switches: int = 0
var _thrash_count: int = 0
var _current_draw_calls: int = 0
var _peak_draw_calls: int = 0
var _last_draw_call_breakdown: Dictionary = {}
var _switch_history: Array[Dictionary] = []
var _terraces_ref: Array = []

# Frame-budgeted commit pacing & camera-facing priority state (ORCH-GAMMA-4)
var _commit_budget_override_ms: float = -1.0
var _effective_commit_budget_ms: float = 2.5
var _warmup_frames_remaining: int = 0
var _pending_commit_queue: Array[Dictionary] = []
var _last_commit_order: Array[Dictionary] = []
var _last_frame_committed: int = 0
var _budget_deferred_frames: int = 0
var _last_update_ms: float = 0.0
var _peak_update_ms: float = 0.0
var _explicit_camera_forward: Vector3 = Vector3.ZERO
var _last_camera_forward: Vector3 = Vector3.ZERO


func _exit_tree() -> void:
	detach_and_clear()


func mark_dirty() -> void:
	_dirty_version += 1
	_streaming_dirty = true


func detach_world_stream() -> void:
	_world_stream = null
	_hydrator = null
	_building_records.clear()
	_prop_records.clear()
	_multimesh_records.clear()
	_fixture_zone_map.clear()
	_attached = false
	_last_eval_camera_pos = Vector3(INF, INF, INF)
	_last_eval_tier = ""
	_last_eval_building_count = -1
	_last_eval_prop_count = -1
	_last_eval_multimesh_count = -1
	_pending_commit_queue.clear()
	_last_commit_order.clear()
	_last_frame_committed = 0
	mark_dirty()


func detach_and_clear() -> void:
	if _world_stream != null and is_instance_valid(_world_stream):
		if _world_stream.has_method("unbind_district_streamer"):
			_world_stream.call("unbind_district_streamer", self)
	_world_root = null
	_world_stream = null
	_hydrator = null
	_attached = false
	_initialized_pass = false
	_tier_just_changed = false
	_sim_clock_s = 0.0
	_last_camera_pos = Vector3.ZERO
	_last_eval_camera_pos = Vector3(INF, INF, INF)
	_last_eval_tier = ""
	_dirty_version = 1
	_last_eval_dirty_version = 0
	_last_eval_building_count = -1
	_last_eval_prop_count = -1
	_last_eval_multimesh_count = -1
	_streaming_dirty = true
	_primary_zone = "Zone C"
	_zones.clear()
	_building_records.clear()
	_prop_records.clear()
	_multimesh_records.clear()
	_fixture_zone_map.clear()
	_active_zones.clear()
	_adjacent_zones.clear()
	_horizon_zones.clear()
	_dormant_zones.clear()
	_loaded_buildings = 0
	_loaded_props = 0
	_active_colliders = 0
	_active_fixtures = 0
	_monumental_visible = 0
	_skyline_protected_total = 0
	_skyline_protected_visible = 0
	_skyline_protected_ids.clear()
	_stream_switches = 0
	_thrash_count = 0
	_current_draw_calls = 0
	_peak_draw_calls = 0
	_last_draw_call_breakdown.clear()
	_switch_history.clear()
	_terraces_ref.clear()
	_commit_budget_override_ms = -1.0
	_effective_commit_budget_ms = float(QUALITY_COMMIT_BUDGET_MS.get(_quality_tier, 2.5))
	_warmup_frames_remaining = 0
	_pending_commit_queue.clear()
	_last_commit_order.clear()
	_last_frame_committed = 0
	_budget_deferred_frames = 0
	_last_update_ms = 0.0
	_peak_update_ms = 0.0
	_explicit_camera_forward = Vector3.ZERO
	_last_camera_forward = Vector3.ZERO


func attach_to_world(
	world_root: Node3D,
	world_stream: Node,
	hydrator: RefCounted = null,
	quality_tier: String = ""
) -> Dictionary:
	detach_and_clear()

	if world_stream == null or not is_instance_valid(world_stream):
		return {
			"ok": false,
			"error": "null_world_stream",
		}

	_world_root = world_root if (world_root != null and is_instance_valid(world_root)) else (world_stream as Node3D)
	_world_stream = world_stream
	_hydrator = hydrator

	if _world_root != null and get_parent() != _world_root:
		if get_parent() != null:
			get_parent().remove_child(self)
		if name.is_empty():
			name = "SeedDistrictStreamerV2"
		_world_root.add_child(self)

	var eff_tier: String = quality_tier.strip_edges()
	if eff_tier.is_empty():
		var raw_tier: Variant = _world_stream.get("_active_quality_tier")
		if raw_tier != null and not str(raw_tier).strip_edges().is_empty():
			eff_tier = str(raw_tier)
		else:
			eff_tier = "High"
	_apply_quality_tier(eff_tier)

	_init_zone_table_from_world_stream()
	_index_world_stream_scene_graph()

	if _world_stream.has_method("bind_district_streamer"):
		_world_stream.call("bind_district_streamer", self)

	_attached = true

	var init_pos: Vector3 = Vector3(-324.0, 34.0, -468.0)
	if _world_stream.has_method("get_district_spawn"):
		var raw_sp: Variant = _world_stream.call("get_district_spawn", "hydro_mill")
		if raw_sp is Vector3:
			init_pos = raw_sp as Vector3
	update_streaming(init_pos, _quality_tier, 0.0, false)

	return {
		"ok": true,
		"zone_count": _zones.size(),
		"indexed_buildings": _building_records.size(),
		"indexed_props": _prop_records.size(),
		"indexed_multimeshes": _multimesh_records.size(),
		"quality_tier": _quality_tier,
		"horizon_max_m": _horizon_max_m,
		"metrics": get_metrics(),
	}


func set_quality_tier(quality_tier: String) -> String:
	var prev_tier: String = _quality_tier
	_apply_quality_tier(quality_tier)
	if _quality_tier != prev_tier:
		_tier_just_changed = true
		mark_dirty()
	if _attached and _initialized_pass:
		update_streaming(_last_camera_pos, _quality_tier, 0.0, false, _quality_tier != prev_tier)
	return _quality_tier


func set_commit_budget_ms(budget_ms: float) -> float:
	if budget_ms <= 0.0:
		_commit_budget_override_ms = -1.0
	else:
		_commit_budget_override_ms = clampf(budget_ms, 0.1, 32.0)
	_effective_commit_budget_ms = get_commit_budget_ms()
	return _effective_commit_budget_ms


func get_commit_budget_ms() -> float:
	if _commit_budget_override_ms > 0.0:
		return _commit_budget_override_ms
	return float(QUALITY_COMMIT_BUDGET_MS.get(_quality_tier, 2.5))


func set_camera_forward(forward: Vector3) -> void:
	if forward.is_finite() and forward.length_squared() > 1e-6:
		var flat := Vector3(forward.x, 0.0, forward.z)
		_explicit_camera_forward = flat.normalized() if flat.length_squared() > 1e-6 else forward.normalized()
	else:
		_explicit_camera_forward = Vector3.ZERO


func trigger_warmup(frames: int = WARMUP_FRAMES_ON_TELEPORT) -> void:
	_warmup_frames_remaining = maxi(_warmup_frames_remaining, maxi(0, frames))


func get_ready_to_commit_count() -> int:
	return _pending_commit_queue.size()


func get_last_commit_order() -> Array[Dictionary]:
	return _last_commit_order.duplicate(true)


func is_zone_active(zone_id: String) -> bool:
	if not _zones.has(zone_id):
		return true
	return int((_zones[zone_id] as Dictionary).get("residency", RESIDENCY_ACTIVE)) == RESIDENCY_ACTIVE


func get_zone_residency(zone_id: String) -> int:
	if not _zones.has(zone_id):
		return RESIDENCY_HORIZON
	return int((_zones[zone_id] as Dictionary).get("residency", RESIDENCY_HORIZON))


func get_zone_state(zone_id: String) -> Dictionary:
	if not _zones.has(zone_id):
		return {}
	return (_zones[zone_id] as Dictionary).duplicate(true)


func get_switch_history() -> Array[Dictionary]:
	return _switch_history.duplicate(true)


## Audits all Citadel skyline-protected landmarks (L17-L20, twin bell spires, crown towers,
## outer keep silhouettes) and their protected spire/tower sub-meshes in the live scene tree.
func get_skyline_protected_audit() -> Dictionary:
	var records_out: Array[Dictionary] = []
	var total_landmarks: int = 0
	var visible_landmarks: int = 0
	var protected_meshes_total: int = 0
	var protected_meshes_visible: int = 0
	var missing_ids: Array[String] = []

	for rec: Dictionary in _building_records:
		if not bool(rec.get("is_skyline_protected", false)):
			continue
		var bnode_var: Variant = rec.get("node", null)
		if bnode_var == null or not is_instance_valid(bnode_var):
			continue
		var bnode: Node3D = bnode_var as Node3D
		var lid: String = str(rec.get("landmark_id", ""))
		total_landmarks += 1
		var is_vis: bool = bnode.visible
		if is_vis:
			visible_landmarks += 1
		else:
			missing_ids.append(lid if not lid.is_empty() else str(bnode.name))

		var chosen_tier: int = int(rec.get("active_tier", 0))
		var part_dict: Dictionary = {}
		if bool(rec.get("has_explicit_lods", false)):
			var dmap: Dictionary = rec.get("detail_by_tier", {}) as Dictionary
			part_dict = dmap.get(chosen_tier, {}) as Dictionary
		else:
			part_dict = rec.get("fallback_detail", {}) as Dictionary

		var pnodes: Array = part_dict.get("protected_nodes", []) as Array
		var lm_pm_total: int = 0
		var lm_pm_vis: int = 0
		for pm_raw: Variant in pnodes:
			if pm_raw is MeshInstance3D and is_instance_valid(pm_raw):
				lm_pm_total += 1
				protected_meshes_total += 1
				if (pm_raw as MeshInstance3D).visible and is_vis:
					lm_pm_vis += 1
					protected_meshes_visible += 1

		records_out.append({
			"name": str(bnode.name),
			"landmark_id": lid,
			"zone_id": str(rec.get("zone_id", "")),
			"visible": is_vis,
			"active_tier": chosen_tier,
			"protected_meshes_total": lm_pm_total,
			"protected_meshes_visible": lm_pm_vis,
		})

	return {
		"total_landmarks": total_landmarks,
		"visible_landmarks": visible_landmarks,
		"all_landmarks_visible": total_landmarks > 0 and visible_landmarks == total_landmarks,
		"protected_meshes_total": protected_meshes_total,
		"protected_meshes_visible": protected_meshes_visible,
		"all_protected_meshes_visible": protected_meshes_total == protected_meshes_visible,
		"missing_ids": missing_ids,
		"records": records_out,
	}


func get_metrics() -> Dictionary:
	var zone_states_out: Dictionary = {}
	for zid: String in ALL_ZONE_IDS:
		if not _zones.has(zid):
			continue
		var z: Dictionary = _zones[zid] as Dictionary
		var res_i: int = int(z.get("residency", RESIDENCY_HORIZON))
		zone_states_out[zid] = {
			"residency": res_i,
			"residency_name": RESIDENCY_NAMES[clampi(res_i, 0, RESIDENCY_NAMES.size() - 1)],
			"distance_m": snappedf(float(z.get("distance_m", 0.0)), 0.1),
			"buildings_total": int(z.get("buildings_total", 0)),
			"buildings_visible": int(z.get("buildings_visible", 0)),
			"props_total": int(z.get("props_total", 0)),
			"props_visible": int(z.get("props_visible", 0)),
			"colliders_active": int(z.get("colliders_active", 0)),
			"monumental_visible": int(z.get("monumental_visible", 0)),
			"switch_count": int(z.get("switch_count", 0)),
		}

	return {
		"attached": _attached,
		"quality_tier": _quality_tier,
		"primary_zone": _primary_zone,
		"active_zones": _active_zones.duplicate(),
		"adjacent_zones": _adjacent_zones.duplicate(),
		"horizon_zones": _horizon_zones.duplicate(),
		"dormant_zones": _dormant_zones.duplicate(),
		"loaded_buildings": _loaded_buildings,
		"loaded_props": _loaded_props,
		"active_colliders": _active_colliders,
		"active_fixtures": _active_fixtures,
		"monumental_visible": _monumental_visible,
		"skyline_protected_total": _skyline_protected_total,
		"skyline_protected_visible": _skyline_protected_visible,
		"skyline_protected_ids": _skyline_protected_ids.duplicate(),
		"stream_switches": _stream_switches,
		"thrash_count": _thrash_count,
		"current_draw_calls": _current_draw_calls,
		"peak_draw_calls": _peak_draw_calls,
		"draw_call_breakdown": _last_draw_call_breakdown.duplicate(true),
		"draw_call_budget": int(QUALITY_DRAW_CALL_BUDGET.get(_quality_tier, 1400)),
		"active_radius_m": ACTIVE_RADIUS_M,
		"adjacent_radius_m": ADJACENT_RADIUS_M,
		"hysteresis_band_m": HYSTERESIS_BAND_M,
		"horizon_max_m": _horizon_max_m,
		"ready_to_commit": _pending_commit_queue.size(),
		"committed_last_frame": _last_frame_committed,
		"budget_deferred_frames": _budget_deferred_frames,
		"commit_budget_ms": snappedf(_effective_commit_budget_ms, 0.01),
		"last_update_ms": snappedf(_last_update_ms, 0.001),
		"peak_update_ms": snappedf(_peak_update_ms, 0.001),
		"warmup_active": _warmup_frames_remaining > 0,
		"camera_facing_prioritized": _last_camera_forward.length_squared() > 0.01,
		"zone_states": zone_states_out,
	}


func resolve_zone_for_position(world_pos: Vector3) -> String:
	# First prefer exact walkable terrace containment (disambiguates overlapping district bounding boxes like Zone C vs Zone W or Zone E vs Zone F).
	var best_terrace_zone: String = ""
	var best_terrace_dy: float = INF
	for t_raw: Variant in _terraces_ref:
		if not (t_raw is Dictionary):
			continue
		var t: Dictionary = t_raw as Dictionary
		var tid: String = str(t.get("id", ""))
		if tid == "seabed_harbor_basin":
			continue
		if (
			world_pos.x >= float(t["x_min"]) - 2.0
			and world_pos.x <= float(t["x_max"]) + 2.0
			and world_pos.z >= float(t["z_min"]) - 2.0
			and world_pos.z <= float(t["z_max"]) + 2.0
		):
			var dy: float = absf(world_pos.y - float(t["top_y"]))
			if dy < best_terrace_dy and dy <= 18.0:
				var tz: String = str(t.get("zone_id", ""))
				if _zones.has(tz):
					best_terrace_dy = dy
					best_terrace_zone = tz
	if not best_terrace_zone.is_empty():
		return best_terrace_zone

	var best_zone: String = "Zone C"
	var best_dist: float = INF
	var best_center_dist: float = INF
	for zid: String in ALL_ZONE_IDS:
		if not _zones.has(zid):
			continue
		var z: Dictionary = _zones[zid] as Dictionary
		var d: float = _distance_to_zone_bounds(world_pos, z)
		var cx: float = (float(z["x_min"]) + float(z["x_max"])) * 0.5
		var cz: float = (float(z["z_min"]) + float(z["z_max"])) * 0.5
		var cd: float = Vector2(world_pos.x - cx, world_pos.z - cz).length()
		if d < best_dist - 0.01 or (absf(d - best_dist) <= 0.01 and cd < best_center_dist):
			best_dist = d
			best_center_dist = cd
			best_zone = zid
	return best_zone


func update_streaming(
	camera_pos: Vector3,
	quality_tier: String = "",
	delta: float = 0.0,
	include_report: bool = true,
	force: bool = false,
	camera_forward: Vector3 = Vector3.ZERO
) -> Dictionary:
	if not _attached or _world_stream == null or not is_instance_valid(_world_stream):
		return get_metrics() if include_report else {}

	var frame_t0_usec: int = Time.get_ticks_usec()
	var clean_tier: String = quality_tier.strip_edges()
	var tier_changed: bool = _tier_just_changed
	if not clean_tier.is_empty() and clean_tier != _quality_tier:
		_apply_quality_tier(clean_tier)
		tier_changed = true
		mark_dirty()
	_tier_just_changed = false

	var dt: float = clampf(delta, 0.0, 0.25)
	_sim_clock_s += dt

	var b_count: int = _building_records.size()
	var p_count: int = _prop_records.size()
	var m_count: int = _multimesh_records.size()
	var need_spatial_eval: bool = (
		force
		or not _initialized_pass
		or _streaming_dirty
		or tier_changed
		or _quality_tier != _last_eval_tier
		or _dirty_version != _last_eval_dirty_version
		or b_count != _last_eval_building_count
		or p_count != _last_eval_prop_count
		or m_count != _last_eval_multimesh_count
		or not _last_eval_camera_pos.is_finite()
		or camera_pos.distance_squared_to(_last_eval_camera_pos) >= STREAM_EVAL_MOVE_THRESHOLD_SQ
	)
	if not need_spatial_eval and _pending_commit_queue.is_empty():
		_last_frame_committed = 0
		_last_update_ms = float(Time.get_ticks_usec() - frame_t0_usec) / 1000.0
		return get_metrics() if include_report else {}

	var was_initialized: bool = _initialized_pass
	var step_travel_xz: float = 0.0
	var travel_vec_xz := Vector3.ZERO
	if was_initialized:
		travel_vec_xz = Vector3(
			camera_pos.x - _last_camera_pos.x,
			0.0,
			camera_pos.z - _last_camera_pos.z
		)
		step_travel_xz = travel_vec_xz.length()
	if not was_initialized or step_travel_xz >= TELEPORT_WARMUP_DIST_M:
		_warmup_frames_remaining = maxi(_warmup_frames_remaining, WARMUP_FRAMES_ON_TELEPORT)

	var cam_fwd: Vector3 = _resolve_camera_forward(camera_forward, travel_vec_xz, step_travel_xz)
	_last_camera_forward = cam_fwd
	var has_cam_fwd: bool = cam_fwd.length_squared() > 0.01

	if need_spatial_eval:
		_last_camera_pos = camera_pos
		_last_eval_camera_pos = camera_pos
		_last_eval_tier = _quality_tier
		_last_eval_dirty_version = _dirty_version
		_last_eval_building_count = b_count
		_last_eval_prop_count = p_count
		_last_eval_multimesh_count = m_count
		_streaming_dirty = false

		# 1. Evaluate hysteresis-buffered residency across all 7 zones (always immediate, <0.05ms)
		_active_zones.clear()
		_adjacent_zones.clear()
		_horizon_zones.clear()
		_dormant_zones.clear()

		for zid: String in ALL_ZONE_IDS:
			if not _zones.has(zid):
				continue
			var z: Dictionary = _zones[zid] as Dictionary
			var dist_m: float = _distance_to_zone_bounds(camera_pos, z)
			z["distance_m"] = dist_m
			z["path_travel_since_switch_m"] = float(z.get("path_travel_since_switch_m", 0.0)) + step_travel_xz

			var prev_res: int = int(z.get("residency", -1))
			var next_res: int = _evaluate_zone_residency_with_hysteresis(prev_res, dist_m)

			if not was_initialized or prev_res < 0:
				z["residency"] = next_res
				z["last_switch_time_s"] = -1000.0
				z["last_switch_dir"] = 0
				z["last_switch_pos"] = camera_pos
				z["path_travel_since_switch_m"] = 9999.0
			elif next_res != prev_res:
				var new_dir: int = 1 if next_res > prev_res else -1
				var prev_dir: int = int(z.get("last_switch_dir", 0))
				var path_travel_m: float = float(z.get("path_travel_since_switch_m", 0.0))

				# Boundary thrashing = reversing residency direction on the same zone without
				# traveling at least the 35m hysteresis band distance since the prior switch.
				# User-initiated quality tier changes alter _horizon_max_m and are NOT spatial thrashing.
				if not tier_changed and prev_dir != 0 and new_dir == -prev_dir and path_travel_m < HYSTERESIS_BAND_M - 0.5:
					_thrash_count += 1

				z["residency"] = next_res
				z["last_switch_time_s"] = _sim_clock_s
				z["last_switch_dir"] = 0 if tier_changed else new_dir
				z["last_switch_pos"] = camera_pos
				z["path_travel_since_switch_m"] = 0.0
				z["switch_count"] = int(z.get("switch_count", 0)) + 1
				_stream_switches += 1
				_switch_history.append({
					"zone_id": zid,
					"from": RESIDENCY_NAMES[prev_res],
					"to": RESIDENCY_NAMES[next_res],
					"distance_m": snappedf(dist_m, 0.1),
					"time_s": snappedf(_sim_clock_s, 0.01),
				})

			match int(z["residency"]):
				RESIDENCY_ACTIVE:
					_active_zones.append(zid)
				RESIDENCY_ADJACENT:
					_adjacent_zones.append(zid)
				RESIDENCY_HORIZON:
					_horizon_zones.append(zid)
				_:
					_dormant_zones.append(zid)

		_primary_zone = resolve_zone_for_position(camera_pos)
		_initialized_pass = true

		# 2. Compute desired building/prop states (squared-distance fast path, zero sqrt)
		#    Monumental/skyline landmarks commit immediately; non-monumental state deltas
		#    enter the camera-facing priority queue (pruning any stale pre-teleport work!).
		_pending_commit_queue.clear()
		var active_r_sq: float = ACTIVE_RADIUS_M * ACTIVE_RADIUS_M
		var active_exit_m: float = ACTIVE_RADIUS_M + HYSTERESIS_BAND_M
		var active_exit_sq: float = active_exit_m * active_exit_m
		var adj_r_sq: float = ADJACENT_RADIUS_M * ADJACENT_RADIUS_M
		var adj_exit_m: float = ADJACENT_RADIUS_M + HYSTERESIS_BAND_M
		var adj_exit_sq: float = adj_exit_m * adj_exit_m
		var horizon_max_sq: float = _horizon_max_m * _horizon_max_m
		var horizon_exit_m: float = _horizon_max_m + HYSTERESIS_BAND_M
		var horizon_exit_sq: float = horizon_exit_m * horizon_exit_m
		var skyline_limit_m: float = maxf(horizon_exit_m, SKYLINE_PROTECTED_HORIZON_M)
		var skyline_limit_sq: float = skyline_limit_m * skyline_limit_m
		var prop_vis_radius_m: float = _prop_visibility_radius_for_tier(_quality_tier)
		var prop_vis_r_sq: float = prop_vis_radius_m * prop_vis_radius_m

		for bi: int in range(b_count):
			var rec: Dictionary = _building_records[bi]
			var bnode_ref: Variant = rec["node"]
			if not is_instance_valid(bnode_ref):
				continue
			var z: Dictionary = rec["zone"]
			var z_res: int = int(z.get("residency", RESIDENCY_HORIZON))
			var is_mon: bool = rec["is_monumental"]
			var is_skyline: bool = rec["is_skyline_protected"]
			var bpos: Vector3 = rec["pos"]
			var dist_sq: float = camera_pos.distance_squared_to(bpos)

			var target_lod: int = -1
			var enable_col: bool = false
			var silhouette_only: bool = false

			match z_res:
				RESIDENCY_ACTIVE:
					if dist_sq <= active_r_sq:
						target_lod = 0
						enable_col = true
					elif dist_sq <= adj_r_sq:
						target_lod = 1
						silhouette_only = true
						enable_col = dist_sq <= active_exit_sq
					elif (is_mon and dist_sq <= horizon_exit_sq) or (is_skyline and dist_sq <= skyline_limit_sq):
						target_lod = 2
						silhouette_only = true
						enable_col = false
					else:
						target_lod = -1
						enable_col = false
				RESIDENCY_ADJACENT:
					if dist_sq <= adj_exit_sq:
						target_lod = 1
						silhouette_only = dist_sq > active_r_sq
						enable_col = dist_sq <= active_exit_sq
					elif (is_mon and dist_sq <= horizon_exit_sq) or (is_skyline and dist_sq <= skyline_limit_sq):
						target_lod = 2
						silhouette_only = true
						enable_col = false
					else:
						target_lod = -1
						enable_col = false
				RESIDENCY_HORIZON:
					if (is_mon and dist_sq <= horizon_exit_sq) or (is_skyline and dist_sq <= skyline_limit_sq):
						target_lod = 2
						silhouette_only = true
					else:
						target_lod = -1
					enable_col = false
				_:
					if (is_mon and dist_sq <= horizon_max_sq) or (is_skyline and dist_sq <= skyline_limit_sq):
						target_lod = 2
						silhouette_only = true
					else:
						target_lod = -1
					enable_col = false

			rec["desired_tier"] = target_lod
			rec["desired_silhouette"] = silhouette_only
			rec["desired_col"] = enable_col

			if is_mon or is_skyline:
				_commit_building_record(rec)
			else:
				var want_col_i: int = 1 if enable_col else 0
				if (
					int(rec["applied_desired_tier"]) != target_lod
					or bool(rec["silhouette_only"]) != silhouette_only
					or int(rec["colliders_enabled"]) != want_col_i
				):
					var is_facing: bool = _is_position_camera_facing(camera_pos, bpos, cam_fwd, has_cam_fwd)
					var is_promote: bool = target_lod >= 0
					var prio_band: int = _classify_commit_priority(is_promote, dist_sq <= active_r_sq, is_facing)
					_pending_commit_queue.append({
						"kind": 0,
						"idx": bi,
						"band": prio_band,
						"dist_sq": dist_sq,
						"facing": is_facing,
						"promote": is_promote,
					})

		for pi: int in range(p_count):
			var prec: Dictionary = _prop_records[pi]
			var pnode_ref: Variant = prec["node"]
			if not is_instance_valid(pnode_ref):
				continue
			var z: Dictionary = prec["zone"]
			var z_res: int = int(z.get("residency", RESIDENCY_HORIZON))
			var is_border: bool = prec["is_border_transition"]
			var ppos: Vector3 = prec["pos"]
			var dist_sq: float = camera_pos.distance_squared_to(ppos)

			var want_vis: bool = false
			var want_col: bool = false

			match z_res:
				RESIDENCY_ACTIVE:
					want_vis = (dist_sq <= prop_vis_r_sq) or (is_border and dist_sq <= adj_r_sq)
					want_col = dist_sq <= active_exit_sq
				RESIDENCY_ADJACENT:
					want_vis = is_border and dist_sq <= adj_exit_sq
					want_col = false
				_:
					want_vis = false
					want_col = false

			prec["desired_vis"] = want_vis
			prec["desired_col"] = want_col

			var want_vis_i: int = 1 if want_vis else 0
			var want_col_i: int = 1 if want_col else 0
			if (
				int(prec["visible_state"]) != want_vis_i
				or int(prec["colliders_enabled"]) != want_col_i
				or (want_vis and bool(prec["has_explicit_lods"]) and not bool(prec["lod_enforced"]))
			):
				var is_facing: bool = _is_position_camera_facing(camera_pos, ppos, cam_fwd, has_cam_fwd)
				var prio_band: int = _classify_commit_priority(want_vis, dist_sq <= active_r_sq, is_facing)
				_pending_commit_queue.append({
					"kind": 1,
					"idx": pi,
					"band": prio_band,
					"dist_sq": dist_sq,
					"facing": is_facing,
					"promote": want_vis,
				})

		if _pending_commit_queue.size() > 1:
			_pending_commit_queue.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
				var ba: int = int(a["band"])
				var bb: int = int(b["band"])
				if ba != bb:
					return ba < bb
				return float(a["dist_sq"]) < float(b["dist_sq"])
			)

	# 3. Drain pending commits within strict wall-clock frame budget (with forward-progress floor)
	var base_budget_ms: float = get_commit_budget_ms()
	var is_warmup: bool = _warmup_frames_remaining > 0
	_effective_commit_budget_ms = base_budget_ms * (WARMUP_COMMIT_BUDGET_MULTIPLIER if is_warmup else 1.0)
	var flush_all: bool = force or not was_initialized or tier_changed or delta <= 0.0
	var budget_usec: int = int(_effective_commit_budget_ms * 1000.0)
	var committed_now: int = 0
	var q_size: int = _pending_commit_queue.size()
	_last_commit_order.clear()

	if q_size > 0:
		var q_cursor: int = 0
		while q_cursor < q_size:
			if not flush_all and committed_now >= MIN_COMMITS_PER_FRAME:
				if (Time.get_ticks_usec() - frame_t0_usec) >= budget_usec:
					break
			var item: Dictionary = _pending_commit_queue[q_cursor]
			var kind: int = int(item["kind"])
			var rec_idx: int = int(item["idx"])
			if kind == 0:
				if rec_idx >= 0 and rec_idx < b_count:
					_commit_building_record(_building_records[rec_idx])
			else:
				if rec_idx >= 0 and rec_idx < p_count:
					_commit_prop_record(_prop_records[rec_idx])
			if _last_commit_order.size() < 64:
				_last_commit_order.append({
					"kind": "building" if kind == 0 else "prop",
					"idx": rec_idx,
					"band": int(item["band"]),
					"dist_m": snappedf(sqrt(float(item["dist_sq"])), 0.1),
					"facing": bool(item["facing"]),
					"promote": bool(item["promote"]),
				})
			q_cursor += 1
			committed_now += 1

		if q_cursor >= q_size:
			_pending_commit_queue.clear()
		else:
			_pending_commit_queue = _pending_commit_queue.slice(q_cursor)
			_budget_deferred_frames += 1

	_last_frame_committed = committed_now
	if _warmup_frames_remaining > 0 and not flush_all:
		_warmup_frames_remaining -= 1

	# 4. Apply zone residency to MultiMesh batches & tally crisp telemetry from applied state
	_refresh_multimeshes_and_metrics()

	var elapsed_ms: float = float(Time.get_ticks_usec() - frame_t0_usec) / 1000.0
	_last_update_ms = elapsed_ms
	if elapsed_ms > _peak_update_ms:
		_peak_update_ms = elapsed_ms

	return get_metrics() if include_report else {}


func _resolve_camera_forward(explicit_arg: Vector3, travel_vec_xz: Vector3, step_travel_xz: float) -> Vector3:
	if explicit_arg.is_finite() and explicit_arg.length_squared() > 1e-6:
		var flat_arg := Vector3(explicit_arg.x, 0.0, explicit_arg.z)
		return flat_arg.normalized() if flat_arg.length_squared() > 1e-6 else explicit_arg.normalized()
	if _explicit_camera_forward.length_squared() > 0.01:
		return _explicit_camera_forward
	if is_inside_tree():
		var vp: Viewport = get_viewport()
		if vp != null:
			var cam: Camera3D = vp.get_camera_3d()
			if cam != null and is_instance_valid(cam):
				var cf: Vector3 = -cam.global_transform.basis.z
				var flat_cf := Vector3(cf.x, 0.0, cf.z)
				if flat_cf.length_squared() > 1e-6:
					return flat_cf.normalized()
	if step_travel_xz > 0.25:
		return travel_vec_xz / step_travel_xz
	return _last_camera_forward


static func _is_position_camera_facing(
	camera_pos: Vector3,
	target_pos: Vector3,
	cam_fwd: Vector3,
	has_cam_fwd: bool
) -> bool:
	if not has_cam_fwd:
		return true
	var dx: float = target_pos.x - camera_pos.x
	var dz: float = target_pos.z - camera_pos.z
	var d2: float = dx * dx + dz * dz
	if d2 <= 25.0:
		return true
	var dot_val: float = (dx * cam_fwd.x + dz * cam_fwd.z) / sqrt(d2)
	return dot_val >= CAMERA_FACING_DOT_THRESHOLD


static func _classify_commit_priority(is_promote: bool, is_near: bool, is_facing: bool) -> int:
	if is_promote and is_near and is_facing:
		return 0
	if is_promote and is_near:
		return 1
	if not is_promote:
		return 2
	if is_facing:
		return 3
	return 4


func _commit_building_record(rec: Dictionary) -> void:
	var bnode_ref: Variant = rec["node"]
	if not is_instance_valid(bnode_ref):
		return
	var bnode: Node3D = bnode_ref
	var target_lod: int = int(rec["desired_tier"])
	var silhouette_only: bool = bool(rec["desired_silhouette"])
	var enable_col: bool = bool(rec["desired_col"])
	var chosen_tier: int = _apply_single_lod_to_record(rec, bnode, target_lod, silhouette_only)
	rec["applied_desired_tier"] = target_lod
	rec["applied_cols"] = _set_record_colliders_enabled(rec, enable_col)
	rec["applied_dc"] = _estimate_building_draw_calls(rec, chosen_tier, silhouette_only) if chosen_tier >= 0 else 0


func _commit_prop_record(prec: Dictionary) -> void:
	var pnode_ref: Variant = prec["node"]
	if not is_instance_valid(pnode_ref):
		return
	var pnode: Node3D = pnode_ref
	var want_vis: bool = bool(prec["desired_vis"])
	var want_col: bool = bool(prec["desired_col"])
	if pnode.visible != want_vis:
		pnode.visible = want_vis
	prec["visible_state"] = 1 if want_vis else 0
	if want_vis and bool(prec["has_explicit_lods"]) and not bool(prec["lod_enforced"]):
		_ensure_single_lod_on_node(prec, pnode)
		prec["lod_enforced"] = true
	prec["applied_cols"] = _set_record_colliders_enabled(prec, want_col)


func _refresh_multimeshes_and_metrics() -> void:
	for zid: String in ALL_ZONE_IDS:
		if not _zones.has(zid):
			continue
		var z: Dictionary = _zones[zid] as Dictionary
		z["buildings_visible"] = 0
		z["props_visible"] = 0
		z["colliders_active"] = 0
		z["monumental_visible"] = 0

	var vis_buildings: int = 0
	var vis_monumental: int = 0
	var vis_skyline_protected: int = 0
	var active_cols: int = 0
	var dc_terrain: int = 1 # CapitalTerraceMesh is strictly 1 batched draw call
	var dc_buildings: int = 0
	var dc_props: int = 0
	var dc_multimesh: int = 0

	for rec: Dictionary in _building_records:
		var z: Dictionary = rec["zone"]
		var chosen_tier: int = int(rec["active_tier"])
		var cols_now: int = int(rec["applied_cols"])
		active_cols += cols_now
		if chosen_tier >= 0:
			vis_buildings += 1
			if rec["is_monumental"]:
				vis_monumental += 1
				z["monumental_visible"] = int(z.get("monumental_visible", 0)) + 1
			if rec["is_skyline_protected"]:
				vis_skyline_protected += 1
			z["buildings_visible"] = int(z.get("buildings_visible", 0)) + 1
			dc_buildings += int(rec["applied_dc"])
		z["colliders_active"] = int(z.get("colliders_active", 0)) + cols_now

	var vis_props: int = 0
	for prec: Dictionary in _prop_records:
		var z: Dictionary = prec["zone"]
		var pcols: int = int(prec["applied_cols"])
		active_cols += pcols
		z["colliders_active"] = int(z.get("colliders_active", 0)) + pcols
		if int(prec["visible_state"]) == 1:
			vis_props += 1
			z["props_visible"] = int(z.get("props_visible", 0)) + 1
			dc_props += int(prec["draw_calls"])

	var active_fraction: float = _active_zone_fraction()
	for mrec: Dictionary in _multimesh_records:
		var mmi_ref: Variant = mrec["node"]
		if not is_instance_valid(mmi_ref):
			continue
		var mmi: MultiMeshInstance3D = mmi_ref
		var z: Dictionary = mrec["zone"]
		var inst_cnt: int = mrec["instance_count"]
		var is_border_mm: bool = mrec["is_border_transition"]

		if not z.is_empty():
			var z_res: int = int(z.get("residency", RESIDENCY_HORIZON))
			var want_vis: bool = (z_res == RESIDENCY_ACTIVE or z_res == RESIDENCY_ADJACENT) if is_border_mm else (z_res == RESIDENCY_ACTIVE)
			if mmi.visible != want_vis:
				mmi.visible = want_vis
			if want_vis:
				vis_props += inst_cnt
				z["props_visible"] = int(z.get("props_visible", 0)) + inst_cnt
				dc_multimesh += 1
		else:
			if mmi.visible:
				vis_props += mini(inst_cnt, roundi(float(inst_cnt) * active_fraction))
				dc_multimesh += 1

	var active_fix: int = 0
	for zid: String in _fixture_zone_map:
		if is_zone_active(zid):
			active_fix += int(_fixture_zone_map[zid])

	var est_draw_calls: int = dc_terrain + dc_buildings + dc_props + dc_multimesh
	_loaded_buildings = vis_buildings
	_loaded_props = vis_props
	_active_colliders = active_cols
	_active_fixtures = active_fix
	_monumental_visible = vis_monumental
	_skyline_protected_visible = vis_skyline_protected
	_current_draw_calls = est_draw_calls
	_last_draw_call_breakdown["terrain"] = dc_terrain
	_last_draw_call_breakdown["buildings"] = dc_buildings
	_last_draw_call_breakdown["interactive_props"] = dc_props
	_last_draw_call_breakdown["multimeshes"] = dc_multimesh
	if _current_draw_calls > _peak_draw_calls:
		_peak_draw_calls = _current_draw_calls


# ============================================================================
# Hysteresis State Machine & Zone Distance Math
# ============================================================================

func _evaluate_zone_residency_with_hysteresis(current_res: int, dist_m: float) -> int:
	# Initial classification on first pass (no prior state)
	if current_res < 0:
		if dist_m <= ACTIVE_RADIUS_M:
			return RESIDENCY_ACTIVE
		if dist_m <= ADJACENT_RADIUS_M:
			return RESIDENCY_ADJACENT
		if dist_m <= _horizon_max_m:
			return RESIDENCY_HORIZON
		return RESIDENCY_DORMANT

	var active_exit_m: float = ACTIVE_RADIUS_M + HYSTERESIS_BAND_M
	var adjacent_exit_m: float = ADJACENT_RADIUS_M + HYSTERESIS_BAND_M
	var horizon_exit_m: float = _horizon_max_m + HYSTERESIS_BAND_M

	match current_res:
		RESIDENCY_ACTIVE:
			if dist_m > horizon_exit_m:
				return RESIDENCY_DORMANT
			if dist_m > adjacent_exit_m:
				return RESIDENCY_HORIZON
			if dist_m > active_exit_m:
				return RESIDENCY_ADJACENT
			return RESIDENCY_ACTIVE

		RESIDENCY_ADJACENT:
			if dist_m <= ACTIVE_RADIUS_M:
				return RESIDENCY_ACTIVE
			if dist_m > horizon_exit_m:
				return RESIDENCY_DORMANT
			if dist_m > adjacent_exit_m:
				return RESIDENCY_HORIZON
			return RESIDENCY_ADJACENT

		RESIDENCY_HORIZON:
			if dist_m <= ACTIVE_RADIUS_M:
				return RESIDENCY_ACTIVE
			if dist_m <= ADJACENT_RADIUS_M:
				return RESIDENCY_ADJACENT
			if dist_m > horizon_exit_m:
				return RESIDENCY_DORMANT
			return RESIDENCY_HORIZON

		_:
			if dist_m <= ACTIVE_RADIUS_M:
				return RESIDENCY_ACTIVE
			if dist_m <= ADJACENT_RADIUS_M:
				return RESIDENCY_ADJACENT
			if dist_m <= _horizon_max_m:
				return RESIDENCY_HORIZON
			return RESIDENCY_DORMANT


func _distance_to_zone_bounds(pos: Vector3, z: Dictionary) -> float:
	var x_min: float = float(z.get("x_min", 0.0))
	var x_max: float = float(z.get("x_max", 0.0))
	var z_min: float = float(z.get("z_min", 0.0))
	var z_max: float = float(z.get("z_max", 0.0))
	var y_min: float = float(z.get("y_min", 0.0))
	var y_max: float = float(z.get("y_max", 60.0))

	var dx: float = 0.0
	if pos.x < x_min:
		dx = x_min - pos.x
	elif pos.x > x_max:
		dx = pos.x - x_max

	var dz: float = 0.0
	if pos.z < z_min:
		dz = z_min - pos.z
	elif pos.z > z_max:
		dz = pos.z - z_max

	var dy: float = 0.0
	if pos.y < y_min:
		dy = maxf(0.0, (y_min - pos.y) - 42.0) * 0.35
	elif pos.y > y_max:
		dy = maxf(0.0, (pos.y - y_max) - 42.0) * 0.35

	return sqrt(dx * dx + dz * dz + dy * dy)


func _apply_quality_tier(quality_tier: String) -> void:
	var norm: String = quality_tier.strip_edges()
	if not QUALITY_HORIZON_MAX_M.has(norm):
		norm = "High"
	_quality_tier = norm
	_horizon_max_m = float(QUALITY_HORIZON_MAX_M[norm])


func _prop_visibility_radius_for_tier(tier: String) -> float:
	match tier:
		"Low":
			return 120.0
		"Medium":
			return 150.0
		"Ultra":
			return 240.0
		_:
			return ACTIVE_RADIUS_M


func _active_zone_fraction() -> float:
	var total: int = maxi(_zones.size(), 1)
	return clampf(float(_active_zones.size()) / float(total), 0.15, 1.0)


# ============================================================================
# Scene Graph Indexing (7 Zones, Buildings, Props, MultiMeshes, Colliders)
# ============================================================================

func _init_zone_table_from_world_stream() -> void:
	_zones.clear()
	var t_var: Variant = _world_stream.get("_terraces_cache")
	_terraces_ref = (t_var as Array).duplicate(true) if (t_var is Array) else []
	var districts_map_var: Variant = _world_stream.get("_districts_map")
	var districts_map: Dictionary = districts_map_var as Dictionary if (districts_map_var is Dictionary) else {}

	for zid: String in ALL_ZONE_IDS:
		var def_b: Dictionary = DEFAULT_ZONE_BOUNDS.get(zid, {}) as Dictionary
		var x_min: float = float(def_b.get("x_min", 0.0))
		var x_max: float = float(def_b.get("x_max", 0.0))
		var z_min: float = float(def_b.get("z_min", 0.0))
		var z_max: float = float(def_b.get("z_max", 0.0))
		var y_min: float = float(def_b.get("y_min", 0.0))
		var y_max: float = float(def_b.get("y_max", 60.0))
		var name_en: String = zid

		if districts_map.has(zid) and districts_map[zid] is Dictionary:
			var d: Dictionary = districts_map[zid] as Dictionary
			name_en = str(d.get("name_en", zid))
			var bg_raw: Variant = d.get("bounds_godot", null)
			if bg_raw is Dictionary:
				var bg: Dictionary = bg_raw as Dictionary
				x_min = float(bg.get("x_min", x_min))
				x_max = float(bg.get("x_max", x_max))
				z_min = float(bg.get("z_min", z_min))
				z_max = float(bg.get("z_max", z_max))
			var eb_raw: Variant = d.get("elevation_band_m", null)
			if eb_raw is Array and (eb_raw as Array).size() >= 2:
				var eb: Array = eb_raw as Array
				y_min = float(eb[0])
				y_max = float(eb[1])

		_zones[zid] = {
			"zone_id": zid,
			"name_en": name_en,
			"x_min": x_min,
			"x_max": x_max,
			"z_min": z_min,
			"z_max": z_max,
			"y_min": y_min,
			"y_max": y_max,
			"residency": -1,
			"distance_m": 0.0,
			"last_switch_time_s": -1000.0,
			"last_switch_dir": 0,
			"last_switch_pos": Vector3.ZERO,
			"buildings_total": 0,
			"buildings_visible": 0,
			"props_total": 0,
			"props_visible": 0,
			"colliders_active": 0,
			"monumental_visible": 0,
			"switch_count": 0,
		}


func _index_world_stream_scene_graph() -> void:
	_building_records.clear()
	_prop_records.clear()
	_multimesh_records.clear()
	_fixture_zone_map.clear()
	_skyline_protected_total = 0
	_skyline_protected_visible = 0
	_skyline_protected_ids.clear()
	mark_dirty()

	# 1. Hero Landmarks (L01..L20) — all monumental skyline silhouettes!
	var landmarks_root: Node = _world_stream.get_node_or_null("HeroLandmarks")
	if landmarks_root != null:
		for ch: Node in landmarks_root.get_children():
			if ch is Node3D:
				_register_building_node(ch as Node3D, true)

	# 2. Megacity Architectural Kit Modules (MC-01..MC-20; MC-15..MC-19 monumental)
	var kit_root: Node = _world_stream.get_node_or_null("MegacityKitModules")
	if kit_root != null:
		for ch: Node in kit_root.get_children():
			if ch is Node3D:
				var kn: Node3D = ch as Node3D
				var is_mon: bool = bool(kn.get_meta("hlod_monumental", false))
				_register_building_node(kn, is_mon)

	# 3. V1 District Buildings
	var bld_root: Node = _world_stream.get_node_or_null("DistrictBuildingsV1")
	if bld_root != null:
		for ch: Node in bld_root.get_children():
			if ch is Node3D:
				_register_building_node(ch as Node3D, false)

	# 4. Hydro-Mill Vertical Slice framing cottages, curated props & sculpted trees (Zone C)
	var slice_root: Node = _world_stream.get_node_or_null("HydromillVerticalSlice")
	if slice_root != null:
		var cottages: Node = slice_root.get_node_or_null("SliceFramingCottages")
		if cottages != null:
			for ch: Node in cottages.get_children():
				if ch is Node3D:
					_register_building_node(ch as Node3D, false, "Zone C")
		var curated: Node = slice_root.get_node_or_null("SliceCuratedProps")
		if curated != null:
			for ch: Node in curated.get_children():
				if ch is Node3D:
					_register_prop_node(ch as Node3D, "Zone C", false)
		var slice_flora: Node = slice_root.get_node_or_null("SliceSculptedTreesAndFlora")
		if slice_flora != null:
			for ch: Node in slice_flora.get_children():
				if ch is Node3D:
					_register_prop_node(ch as Node3D, "Zone C", true)

	# 5. Fluid & Atomic Hero Props
	var props_root: Node = _world_stream.get_node_or_null("FluidAndAtomicProps")
	if props_root != null:
		for ch: Node in props_root.get_children():
			if ch is Node3D:
				_register_prop_node(ch as Node3D, "", false)

	# 6. Border & Walking Corridor Enrichments (zone-batched MultiMeshes + interactive cranes/arches/signposts)
	var borders_root: Node = _world_stream.get_node_or_null("BorderCorridorProps")
	if borders_root != null:
		for ch: Node in borders_root.get_children():
			if ch is MultiMeshInstance3D:
				_register_multimesh_node(ch as MultiMeshInstance3D, true)
			elif ch is Node3D:
				_register_prop_node(ch as Node3D, "", true)

	# 7. Capital City Dresser (Interactive Node3Ds tagged with district_zone + Static MultiMeshes)
	var dresser_root: Node = _world_stream.get_node_or_null("CapitalCityDresser")
	if dresser_root != null:
		var inter_root: Node = dresser_root.get_node_or_null("DressedInteractiveProps")
		if inter_root != null:
			for ch: Node in inter_root.get_children():
				if ch is Node3D:
					var cn: Node3D = ch as Node3D
					var role_s: String = str(cn.get_meta("street_role", ""))
					var is_border_role: bool = (role_s == "stair_portal" or role_s == "terrace_edge" or role_s == "quay_detail")
					_register_prop_node(cn, "", is_border_role)
		var mm_root: Node = dresser_root.get_node_or_null("DressedStaticMultiMeshes")
		if mm_root != null:
			for ch: Node in mm_root.get_children():
				if ch is MultiMeshInstance3D:
					_register_multimesh_node(ch as MultiMeshInstance3D, false)

	# 8. Decorative kinetic fixtures indexed by district zone
	var kps_var: Variant = _world_stream.get("_kinetic_parts")
	if kps_var is Array:
		for kp_raw: Variant in (kps_var as Array):
			if not (kp_raw is Dictionary):
				continue
			var kp: Dictionary = kp_raw as Dictionary
			if bool(kp.get("is_physical", false)):
				continue
			var kp_node_var: Variant = kp.get("node", null)
			var zid: String = str(kp.get("zone_id", ""))
			if zid.is_empty() and kp_node_var is Node3D and is_instance_valid(kp_node_var):
				var kn: Node3D = kp_node_var as Node3D
				var kp_pos: Vector3 = kn.global_position if kn.is_inside_tree() else kn.position
				zid = resolve_zone_for_position(kp_pos)
			if zid.is_empty():
				zid = "Zone C"
			_fixture_zone_map[zid] = int(_fixture_zone_map.get(zid, 0)) + 1


func _register_building_node(bnode: Node3D, is_monumental: bool, zone_override: String = "") -> void:
	var pos: Vector3 = bnode.position
	var zid: String = zone_override
	if zid.is_empty() and bnode.has_meta("district_zone"):
		zid = str(bnode.get_meta("district_zone"))
	if zid.is_empty() or not _zones.has(zid):
		zid = resolve_zone_for_position(pos)

	var landmark_id: String = MegacityHlod.extract_landmark_id(bnode)
	var is_skyline_protected: bool = MegacityHlod.is_skyline_protected_landmark(bnode)
	if is_skyline_protected:
		MegacityHlod.tag_skyline_protected_node(bnode, landmark_id)
		is_monumental = true
		_skyline_protected_total += 1
		var tag_id: String = landmark_id if not landmark_id.is_empty() else str(bnode.name)
		if not _skyline_protected_ids.has(tag_id):
			_skyline_protected_ids.append(tag_id)

	var lod_map: Dictionary = _extract_lod_groups(bnode)
	var has_explicit_lods: bool = (
		not (lod_map[0] as Array).is_empty()
		or not (lod_map[1] as Array).is_empty()
		or not (lod_map[2] as Array).is_empty()
	)
	var colliders: Array[CollisionShape3D] = []
	_collect_collision_shapes(bnode, colliders)

	var dc_by_tier: Dictionary = {
		0: _count_mesh_draw_calls_in_group(lod_map[0] as Array),
		1: _count_mesh_draw_calls_in_group(lod_map[1] as Array),
		2: _count_mesh_draw_calls_in_group(lod_map[2] as Array),
	}
	var fallback_dc: int = maxi(_count_mesh_draw_calls_recursive(bnode), 1)
	var detail_meshes_by_tier: Dictionary = {
		0: _partition_horizon_detail_meshes(lod_map[0] as Array, is_skyline_protected),
		1: _partition_horizon_detail_meshes(lod_map[1] as Array, is_skyline_protected),
		2: _partition_horizon_detail_meshes(lod_map[2] as Array, is_skyline_protected),
	}
	var fallback_detail: Dictionary = _partition_horizon_detail_meshes([bnode], is_skyline_protected)

	_building_records.append({
		"node": bnode,
		"zone_id": zid,
		"zone": _zones.get(zid, {}),
		"pos": pos,
		"is_monumental": is_monumental,
		"is_skyline_protected": is_skyline_protected,
		"landmark_id": landmark_id,
		"lod0": lod_map[0],
		"lod1": lod_map[1],
		"lod2": lod_map[2],
		"has_explicit_lods": has_explicit_lods,
		"colliders": colliders,
		"colliders_enabled": -1,
		"applied_cols": 0,
		"dc_by_tier": dc_by_tier,
		"fallback_dc": fallback_dc,
		"detail_by_tier": detail_meshes_by_tier,
		"fallback_detail": fallback_detail,
		"active_tier": -2,
		"applied_desired_tier": -2,
		"silhouette_only": false,
		"applied_dc": 0,
		"desired_tier": -2,
		"desired_silhouette": false,
		"desired_col": false,
	})
	if _zones.has(zid):
		var z: Dictionary = _zones[zid] as Dictionary
		z["buildings_total"] = int(z.get("buildings_total", 0)) + 1
	mark_dirty()


func _register_prop_node(pnode: Node3D, zone_override: String = "", is_border_transition: bool = false) -> void:
	var pos: Vector3 = pnode.position
	var zid: String = zone_override
	if zid.is_empty() and pnode.has_meta("district_zone"):
		zid = str(pnode.get_meta("district_zone"))
	if zid.is_empty() or not _zones.has(zid):
		zid = resolve_zone_for_position(pos)

	var is_border: bool = is_border_transition or bool(pnode.get_meta("is_border_transition", false))
	var lod_map: Dictionary = _extract_lod_groups(pnode)
	var has_explicit_lods: bool = (
		not (lod_map[0] as Array).is_empty()
		or not (lod_map[1] as Array).is_empty()
		or not (lod_map[2] as Array).is_empty()
	)
	var colliders: Array[CollisionShape3D] = []
	_collect_collision_shapes(pnode, colliders)
	var dc: int = maxi(_count_mesh_draw_calls_recursive(pnode), 1)
	if has_explicit_lods:
		var lod0_dc: int = _count_mesh_draw_calls_in_group(lod_map[0] as Array)
		if lod0_dc > 0:
			dc = lod0_dc

	_prop_records.append({
		"node": pnode,
		"zone_id": zid,
		"zone": _zones.get(zid, {}),
		"pos": pos,
		"is_border_transition": is_border,
		"lod0": lod_map[0],
		"lod1": lod_map[1],
		"lod2": lod_map[2],
		"has_explicit_lods": has_explicit_lods,
		"colliders": colliders,
		"colliders_enabled": -1,
		"applied_cols": 0,
		"visible_state": -1,
		"lod_enforced": false,
		"desired_vis": false,
		"desired_col": false,
		"draw_calls": dc,
	})
	if _zones.has(zid):
		var z: Dictionary = _zones[zid] as Dictionary
		z["props_total"] = int(z.get("props_total", 0)) + 1
	mark_dirty()


func _register_multimesh_node(mmi: MultiMeshInstance3D, is_border_transition: bool) -> void:
	var zid: String = str(mmi.get_meta("district_zone", "")) if mmi.has_meta("district_zone") else ""
	var inst_cnt: int = int(mmi.get_meta("instance_count", 0))
	if inst_cnt <= 0 and mmi.multimesh != null:
		inst_cnt = mmi.multimesh.instance_count
	var is_border: bool = is_border_transition or bool(mmi.get_meta("is_border_transition", false))
	_multimesh_records.append({
		"node": mmi,
		"zone_id": zid,
		"zone": _zones.get(zid, {}),
		"instance_count": inst_cnt,
		"is_border_transition": is_border,
	})
	if not zid.is_empty() and _zones.has(zid):
		var z: Dictionary = _zones[zid] as Dictionary
		z["props_total"] = int(z.get("props_total", 0)) + inst_cnt
	mark_dirty()


# ============================================================================
# Single-LOD Enforcement (Zero Multi-LOD Double-Vis) & Collider Gating
# ============================================================================

func _extract_lod_groups(root_node: Node3D) -> Dictionary:
	var lod0: Array[Node3D] = []
	var lod1: Array[Node3D] = []
	var lod2: Array[Node3D] = []

	if root_node.has_meta("lod_nodes"):
		var raw: Variant = root_node.get_meta("lod_nodes")
		if raw is Dictionary:
			var dm: Dictionary = raw as Dictionary
			for n0: Variant in (dm.get(0, []) as Array):
				if n0 is Node3D and is_instance_valid(n0):
					lod0.append(n0 as Node3D)
			for n1: Variant in (dm.get(1, []) as Array):
				if n1 is Node3D and is_instance_valid(n1):
					lod1.append(n1 as Node3D)
			for n2: Variant in (dm.get(2, []) as Array):
				if n2 is Node3D and is_instance_valid(n2):
					lod2.append(n2 as Node3D)
	if lod0.is_empty() and lod1.is_empty() and lod2.is_empty():
		_scan_lod_children(root_node, lod0, lod1, lod2)

	return {0: lod0, 1: lod1, 2: lod2}


func _scan_lod_children(
	node: Node,
	lod0: Array[Node3D],
	lod1: Array[Node3D],
	lod2: Array[Node3D]
) -> void:
	for child: Node in node.get_children():
		var matched: bool = false
		if child is Node3D:
			var n3: Node3D = child as Node3D
			var up: String = n3.name.to_upper()
			if up == "LOD0" or up == "LOD_0" or up.ends_with("_LOD0") or up.ends_with("-LOD0"):
				lod0.append(n3)
				matched = true
			elif up == "LOD1" or up == "LOD_1" or up.ends_with("_LOD1") or up.ends_with("-LOD1"):
				lod1.append(n3)
				matched = true
			elif up == "LOD2" or up == "LOD_2" or up.ends_with("_LOD2") or up.ends_with("-LOD2"):
				lod2.append(n3)
				matched = true
		if not matched:
			_scan_lod_children(child, lod0, lod1, lod2)


func _apply_single_lod_to_record(rec: Dictionary, bnode: Node3D, desired_tier: int, silhouette_only: bool = false) -> int:
	var has_explicit: bool = rec["has_explicit_lods"]
	if not has_explicit:
		var vis: bool = desired_tier >= 0
		var next_tier: int = 0 if vis else -1
		if int(rec["active_tier"]) == next_tier and bool(rec["silhouette_only"]) == silhouette_only and bnode.visible == vis:
			return next_tier
		if bnode.visible != vis:
			bnode.visible = vis
		if vis:
			_apply_detail_mesh_cull(rec["fallback_detail"], silhouette_only)
		rec["active_tier"] = next_tier
		rec["silhouette_only"] = silhouette_only
		return next_tier

	var lod0: Array = rec["lod0"] as Array
	var lod1: Array = rec["lod1"] as Array
	var lod2: Array = rec["lod2"] as Array

	var chosen: int = -1
	if desired_tier == 0:
		if not lod0.is_empty():
			chosen = 0
		elif not lod1.is_empty():
			chosen = 1
		elif not lod2.is_empty():
			chosen = 2
	elif desired_tier == 1:
		if not lod1.is_empty():
			chosen = 1
		elif not lod2.is_empty():
			chosen = 2
		elif not lod0.is_empty():
			chosen = 0
	elif desired_tier == 2:
		if not lod2.is_empty():
			chosen = 2
		elif not lod1.is_empty():
			chosen = 1
		elif not lod0.is_empty():
			chosen = 0

	var want_root_vis: bool = chosen >= 0
	if int(rec["active_tier"]) == chosen and bool(rec["silhouette_only"]) == silhouette_only and bnode.visible == want_root_vis:
		return chosen

	_set_group_visible(lod0, chosen == 0)
	_set_group_visible(lod1, chosen == 1)
	_set_group_visible(lod2, chosen == 2)
	if bnode.visible != want_root_vis:
		bnode.visible = want_root_vis
	if chosen >= 0:
		var detail_map: Dictionary = rec["detail_by_tier"]
		_apply_detail_mesh_cull(detail_map[chosen], silhouette_only)
	rec["active_tier"] = chosen
	rec["silhouette_only"] = silhouette_only
	return chosen


func _ensure_single_lod_on_node(rec: Dictionary, pnode: Node3D) -> void:
	if not bool(rec.get("has_explicit_lods", false)):
		return
	var lod0: Array = rec["lod0"] as Array
	var lod1: Array = rec["lod1"] as Array
	var lod2: Array = rec["lod2"] as Array
	var chosen: int = 0 if not lod0.is_empty() else (1 if not lod1.is_empty() else (2 if not lod2.is_empty() else -1))
	_set_group_visible(lod0, chosen == 0)
	_set_group_visible(lod1, chosen == 1)
	_set_group_visible(lod2, chosen == 2)
	if chosen < 0:
		pnode.visible = false


func _set_group_visible(nodes: Array, is_vis: bool) -> void:
	for n_raw: Variant in nodes:
		if n_raw is Node3D and is_instance_valid(n_raw):
			var n3: Node3D = n_raw as Node3D
			if n3.visible != is_vis:
				n3.visible = is_vis


func _collect_collision_shapes(node: Node, out_shapes: Array[CollisionShape3D]) -> void:
	if node is CollisionShape3D:
		out_shapes.append(node as CollisionShape3D)
	for child: Node in node.get_children():
		_collect_collision_shapes(child, out_shapes)


func _set_record_colliders_enabled(rec: Dictionary, enable_col: bool) -> int:
	var want_state: int = 1 if enable_col else 0
	if int(rec.get("colliders_enabled", -1)) == want_state:
		return int(rec.get("applied_cols", 0)) if enable_col else 0
	var cols: Array[CollisionShape3D] = rec["colliders"]
	var enabled_count: int = 0
	for col_ref: Variant in cols:
		if not is_instance_valid(col_ref):
			continue
		var cs: CollisionShape3D = col_ref
		if cs.disabled == enable_col:
			cs.disabled = not enable_col
		if enable_col:
			enabled_count += 1
	rec["colliders_enabled"] = want_state
	rec["applied_cols"] = enabled_count
	return enabled_count


func _count_mesh_draw_calls_in_group(group: Array) -> int:
	var total: int = 0
	for n_raw: Variant in group:
		if n_raw is Node and is_instance_valid(n_raw):
			total += _count_mesh_draw_calls_recursive(n_raw as Node)
	return total


func _count_mesh_draw_calls_recursive(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			count += maxi(mi.mesh.get_surface_count(), 1)
	for child: Node in node.get_children():
		count += _count_mesh_draw_calls_recursive(child)
	return count


func _estimate_building_draw_calls(rec: Dictionary, chosen_tier: int, silhouette_only: bool = false) -> int:
	if bool(rec.get("has_explicit_lods", false)):
		if silhouette_only:
			var detail_map: Dictionary = rec["detail_by_tier"]
			var sil_dc: int = int((detail_map[chosen_tier] as Dictionary)["silhouette_dc"])
			if sil_dc > 0:
				return sil_dc
		var dc_map: Dictionary = rec["dc_by_tier"]
		var dc: int = dc_map[chosen_tier]
		if dc > 0:
			return dc
	elif silhouette_only:
		var fb_sil: int = int((rec["fallback_detail"] as Dictionary)["silhouette_dc"])
		if fb_sil > 0:
			return fb_sil
	return int(rec.get("fallback_dc", 1))


func _partition_horizon_detail_meshes(roots: Array, is_skyline_protected: bool = false) -> Dictionary:
	var all_meshes: Array[Dictionary] = []
	for r_raw: Variant in roots:
		if r_raw is Node and is_instance_valid(r_raw):
			_collect_mesh_extent_entries(r_raw as Node, all_meshes)

	var max_top_y: float = 0.0
	for entry: Dictionary in all_meshes:
		var ty: float = float(entry.get("top_y", 0.0))
		if ty > max_top_y:
			max_top_y = ty

	var protected_nodes: Array[MeshInstance3D] = []
	for entry: Dictionary in all_meshes:
		var mi: MeshInstance3D = entry["node"] as MeshInstance3D
		var is_prot: bool = (
			bool(mi.get_meta("skyline_silhouette_protected", false))
			or bool(mi.get_meta("citadel_spire_protected", false))
			or (is_skyline_protected and MegacityHlod.is_skyline_critical_mesh(mi, true, max_top_y))
		)
		entry["skyline_protected"] = is_prot
		if is_prot:
			protected_nodes.append(mi)

	if all_meshes.size() <= HORIZON_SILHOUETTE_MIN_PARTS:
		var total_dc: int = 0
		for entry: Dictionary in all_meshes:
			total_dc += int(entry["surfaces"])
		return {
			"detail_nodes": [],
			"protected_nodes": protected_nodes,
			"silhouette_dc": maxi(total_dc, 1 if not all_meshes.is_empty() else 0),
		}

	# Sort descending by bounding-box extent so macro architectural shells always remain visible in horizon skyline
	all_meshes.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return float(a["extent"]) > float(b["extent"])
	)
	var detail_nodes: Array[MeshInstance3D] = []
	var sil_dc: int = 0
	for idx: int in range(all_meshes.size()):
		var entry: Dictionary = all_meshes[idx]
		var mi: MeshInstance3D = entry["node"] as MeshInstance3D
		var ext: float = float(entry["extent"])
		var surf_c: int = int(entry["surfaces"])
		var keep_skyline: bool = bool(entry.get("skyline_protected", false))
		if keep_skyline or idx < HORIZON_SILHOUETTE_MIN_PARTS or (idx < HORIZON_SILHOUETTE_MAX_PARTS and ext >= HORIZON_DETAIL_CULL_EXTENT_M):
			sil_dc += surf_c
		else:
			detail_nodes.append(mi)

	return {
		"detail_nodes": detail_nodes,
		"protected_nodes": protected_nodes,
		"silhouette_dc": maxi(sil_dc, 1),
	}


func _collect_mesh_extent_entries(node: Node, out: Array[Dictionary]) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null:
			var aabb: AABB = mi.mesh.get_aabb()
			var sz: Vector3 = aabb.size
			var ext: float = maxf(sz.x, maxf(sz.y, sz.z))
			out.append({
				"node": mi,
				"extent": ext,
				"top_y": mi.position.y + aabb.end.y,
				"surfaces": maxi(mi.mesh.get_surface_count(), 1),
			})
	for child: Node in node.get_children():
		_collect_mesh_extent_entries(child, out)


func _apply_detail_mesh_cull(partition: Dictionary, hide_detail: bool) -> void:
	var want_vis: bool = not hide_detail
	for detail_ref: Variant in partition["detail_nodes"]:
		if is_instance_valid(detail_ref):
			var detail: MeshInstance3D = detail_ref
			if detail.visible != want_vis:
				detail.visible = want_vis
	for protected_ref: Variant in partition["protected_nodes"]:
		if is_instance_valid(protected_ref):
			var protected: MeshInstance3D = protected_ref
			if not protected.visible:
				protected.visible = true
