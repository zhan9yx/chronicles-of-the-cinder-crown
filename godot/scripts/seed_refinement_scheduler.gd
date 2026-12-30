class_name SeedRefinementScheduler
extends RefCounted

## Explicit v0.7.0 Terrain Streaming & Refinement Scheduler (WP-070-D).
##
## Pure RefCounted controller (0 scene Nodes, 0 RID leaks) that coordinates:
## - Stationary-safe continuous focus tracking (`request_visual_focus`, `pump_visual_work`,
##   `has_pending_visual_work`, `get_visual_readiness`).
## - Multi-scale distance bands (0-12m focus band targeting 0.0625-0.125m, 12-40m near field
##   targeting 0.125-0.25m, 40-100m mid-near targeting 0.25-0.5m) with Astra Section 5.3
##   screen-space priority scoring:
##     E_px = (f_y * delta_h_m) / max(d_m, 1.0)
##     P    = E_px * (1 + 2*C_edge + 1.5*C_contact + C_road + C_shore) * frustum_w * band_boost
## - Exact net-triangle-delta global budget accounting after tile replacement (zero unbounded
##   triangle floor when budget is exhausted).
## - Per-tile failure / terminal-skip / exponential cooldown tracking so failed or flat tiles
##   never infinitely re-queue or starve valid high-error candidates.
## - Separate telemetry and readiness tracking for all 6 visual subsystems:
##   1. base_requests
##   2. refinement_candidates
##   3. staged_commits
##   4. collision_handoff
##   5. foliage_stability
##   6. horizon_stability

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const StreamingGovernorScript = preload("res://scripts/performance/streaming_governor.gd")

const PRIORITY_NEAR_PLAYER_INTERACTION: int = StreamingGovernorScript.PRIORITY_NEAR_PLAYER_INTERACTION
const PRIORITY_VISIBLE_FOREGROUND: int = StreamingGovernorScript.PRIORITY_VISIBLE_FOREGROUND
const PRIORITY_BACKGROUND_PREWARM: int = StreamingGovernorScript.PRIORITY_BACKGROUND_PREWARM

const CHUNK_SIZE_M: float = 32.0
const FOCUS_BAND_RADIUS_M: float = 12.0
const NEAR_BAND_RADIUS_M: float = 40.0
const MID_BAND_RADIUS_M: float = 100.0

const DEFAULT_TILE_TRI_BUDGET: int = 48000
const DEFAULT_TOTAL_TRI_BUDGET: int = 250000
const DEFAULT_MAX_RETRIES: int = 2
const DEFAULT_COOLDOWN_PUMPS: int = 2
const DEFAULT_RESERVED_TRIS_PER_PENDING_BASE_TILE: int = 1200

const STATE_AWAITING_BASE: String = "awaiting_base"
const STATE_PENDING: String = "pending"
const STATE_STAGING: String = "staging"
const STATE_REFINED: String = "refined"
const STATE_COOLDOWN: String = "cooldown"
const STATE_TERMINAL_SKIPPED: String = "terminal_skipped"

const NEAR_FIELD_RADIUS_M_BY_TIER: Dictionary = {
	"Low": 48.0,
	"Medium": 64.0,
	"High": 96.0,
	"Ultra": 128.0,
}

const NEAR_FIELD_RADIUS_TILES_BY_TIER: Dictionary = {
	"Low": 2,
	"Medium": 2,
	"High": 3,
	"Ultra": 4,
}

var _enabled: bool = false
var _quality_tier: String = "High"
var _revision: int = 0
var _tile_tri_budget: int = DEFAULT_TILE_TRI_BUDGET
var _total_tri_budget: int = DEFAULT_TOTAL_TRI_BUDGET
var _near_field_radius_tiles: int = 3
var _near_field_radius_override: int = -1
var _max_retries: int = DEFAULT_MAX_RETRIES
var _cooldown_pumps: int = DEFAULT_COOLDOWN_PUMPS

# Camera / visual focus state
var _has_focus: bool = false
var _focus_revision: int = 0
var _focus_transform: Transform3D = Transform3D.IDENTITY
var _focus_pos: Vector3 = Vector3.ZERO
var _focus_tile: Vector2i = Vector2i.ZERO
var _camera_forward: Vector3 = Vector3(0.0, 0.0, -1.0)
var _fov_y_deg: float = 72.0
var _viewport_size: Vector2i = Vector2i(1280, 720)
var _focal_y_px: float = 496.0
var _stationary_frames: int = 0
var _pumps_for_focus: int = 0

# Spatial priority envelopes (arrays of [min_x, min_z, max_x, max_z])
var _edge_aabbs_xz: Array[Array] = []
var _seating_aabbs_xz: Array[Array] = []
var _road_aabbs_xz: Array[Array] = []
var _shore_aabbs_xz: Array[Array] = []
var _spatial_feature_revision: int = 0

# Per-tile candidate records for the active window: "tx,tz" -> Dictionary
var _candidates: Dictionary = {}
# Persistent failure/skip audit records for active window: "tx,tz" -> Dictionary
var _failures: Dictionary = {}
# Pre-refinement base triangle counts for refined tiles: "tx,tz" -> int
var _base_tris_before_refine: Dictionary = {}

# Telemetry counters
var _last_attempted_key: String = ""
var _last_failed_key: String = ""
var _starvation_events: int = 0
var _budget_overflow_rejections: int = 0
var _budget_exhausted_count: int = 0
var _total_refinement_attempts: int = 0
var _total_refinement_successes: int = 0
var _total_refinement_failures: int = 0

# M4-02: Deterministic CPU budget, adaptive load throttling, and priority governor
var _governor: StreamingGovernorScript = StreamingGovernorScript.new()
var _adaptive_throttling_enabled: bool = false
var _default_candidate_cost_ms: float = 0.45
var _budget_deferred_picks: int = 0
var _throttle_deferred_picks: int = 0


func configure(options: Dictionary = {}) -> void:
	clear()
	_enabled = bool(options.get("enabled", false))
	_quality_tier = _normalize_quality(str(options.get("quality_tier", "High")))
	_revision = maxi(0, int(options.get("revision", 0)))
	_tile_tri_budget = clampi(int(options.get("tile_tri_budget", DEFAULT_TILE_TRI_BUDGET)), 0, 200000)
	_total_tri_budget = clampi(int(options.get("total_tri_budget", DEFAULT_TOTAL_TRI_BUDGET)), 0, 2000000)
	if options.has("near_field_radius_tiles"):
		_near_field_radius_override = clampi(int(options["near_field_radius_tiles"]), 1, 6)
		_near_field_radius_tiles = _near_field_radius_override
	else:
		_near_field_radius_override = -1
		_near_field_radius_tiles = default_radius_tiles_for_tier(_quality_tier)
	_max_retries = clampi(int(options.get("max_retries", DEFAULT_MAX_RETRIES)), 1, 6)
	_cooldown_pumps = clampi(int(options.get("cooldown_pumps", DEFAULT_COOLDOWN_PUMPS)), 1, 16)
	_adaptive_throttling_enabled = bool(options.get("adaptive_throttling_enabled", false))
	_default_candidate_cost_ms = clampf(float(options.get("candidate_cost_ms", 0.45)), 0.05, 8.0)
	_governor.configure(_quality_tier, float(options.get("frame_cpu_budget_ms", -1.0)))
	_recompute_focal_y_px()


func clear() -> void:
	_enabled = false
	_quality_tier = "High"
	_revision = 0
	_tile_tri_budget = DEFAULT_TILE_TRI_BUDGET
	_total_tri_budget = DEFAULT_TOTAL_TRI_BUDGET
	_near_field_radius_tiles = 3
	_near_field_radius_override = -1
	_max_retries = DEFAULT_MAX_RETRIES
	_cooldown_pumps = DEFAULT_COOLDOWN_PUMPS

	_has_focus = false
	_focus_revision = 0
	_focus_transform = Transform3D.IDENTITY
	_focus_pos = Vector3.ZERO
	_focus_tile = Vector2i.ZERO
	_camera_forward = Vector3(0.0, 0.0, -1.0)
	_fov_y_deg = 72.0
	_viewport_size = Vector2i(1280, 720)
	_focal_y_px = 496.0
	_stationary_frames = 0
	_pumps_for_focus = 0

	_edge_aabbs_xz.clear()
	_seating_aabbs_xz.clear()
	_road_aabbs_xz.clear()
	_shore_aabbs_xz.clear()
	_spatial_feature_revision = 0
	_candidates.clear()
	_failures.clear()
	_base_tris_before_refine.clear()

	_last_attempted_key = ""
	_last_failed_key = ""
	_starvation_events = 0
	_budget_overflow_rejections = 0
	_budget_exhausted_count = 0
	_total_refinement_attempts = 0
	_total_refinement_successes = 0
	_total_refinement_failures = 0
	_adaptive_throttling_enabled = false
	_default_candidate_cost_ms = 0.45
	_budget_deferred_picks = 0
	_throttle_deferred_picks = 0
	if _governor != null:
		_governor.clear()


func set_enabled(enabled: bool) -> void:
	if _enabled != enabled:
		_enabled = enabled
		if not _enabled:
			_candidates.clear()
			_failures.clear()


func set_budgets(tile_tri_budget: int, total_tri_budget: int) -> void:
	var prev_total: int = _total_tri_budget
	_tile_tri_budget = clampi(tile_tri_budget, 0, 200000)
	_total_tri_budget = clampi(total_tri_budget, 0, 2000000)
	if _total_tri_budget > prev_total:
		_reopen_budget_exhausted_candidates()


func set_quality_tier(tier: String, explicit_radius_tiles: int = -1) -> void:
	var norm: String = _normalize_quality(tier)
	var changed: bool = (norm != _quality_tier)
	_quality_tier = norm
	if explicit_radius_tiles > 0:
		_near_field_radius_override = clampi(explicit_radius_tiles, 1, 6)
		_near_field_radius_tiles = _near_field_radius_override
	elif _near_field_radius_override > 0:
		_near_field_radius_tiles = _near_field_radius_override
	else:
		_near_field_radius_tiles = default_radius_tiles_for_tier(_quality_tier)
	if _governor != null:
		_governor.set_quality_tier(_quality_tier)
	if changed:
		_focus_revision += 1
		_pumps_for_focus = 0
		_candidates.clear()
		_failures.clear()
		_last_failed_key = ""


func set_revision(revision: int) -> void:
	var safe_rev: int = maxi(0, revision)
	if safe_rev != _revision:
		_revision = safe_rev
		_focus_revision += 1
		_pumps_for_focus = 0
		_candidates.clear()
		_failures.clear()
		_base_tris_before_refine.clear()
		_last_failed_key = ""


func set_spatial_features(
	edge_aabbs: Array,
	seating_aabbs: Array,
	road_aabbs: Array,
	shore_aabbs: Array
) -> void:
	_edge_aabbs_xz = _copy_aabb_list(edge_aabbs)
	_seating_aabbs_xz = _copy_aabb_list(seating_aabbs)
	_road_aabbs_xz = _copy_aabb_list(road_aabbs)
	_shore_aabbs_xz = _copy_aabb_list(shore_aabbs)
	_spatial_feature_revision += 1


func clear_tile_tracking(tkey: String) -> void:
	_candidates.erase(tkey)
	_failures.erase(tkey)
	_base_tris_before_refine.erase(tkey)


# ------------------------------------------------------------------------------
# Static Helpers (Multi-Scale Resolution Bands & Geometry)
# ------------------------------------------------------------------------------

static func tile_key(tx: int, tz: int) -> String:
	return "%d,%d" % [tx, tz]


static func world_to_tile(world_pos: Vector3) -> Vector2i:
	return Vector2i(
		int(floor(world_pos.x / CHUNK_SIZE_M)),
		int(floor(world_pos.z / CHUNK_SIZE_M))
	)


static func near_field_radius_m_for_tier(tier: String) -> float:
	var norm: String = QualityProfileScript.normalize_quality_tier(tier)
	return float(NEAR_FIELD_RADIUS_M_BY_TIER.get(norm, 96.0))


static func default_radius_tiles_for_tier(tier: String) -> int:
	var norm: String = QualityProfileScript.normalize_quality_tier(tier)
	return int(NEAR_FIELD_RADIUS_TILES_BY_TIER.get(norm, 3))


static func target_voxel_size_for_distance(distance_m: float, quality_tier: String) -> float:
	var norm: String = QualityProfileScript.normalize_quality_tier(quality_tier)
	var is_hi: bool = (norm == "High" or norm == "Ultra")
	if distance_m <= FOCUS_BAND_RADIUS_M:
		return 0.0625 if is_hi else 0.125
	if distance_m <= NEAR_BAND_RADIUS_M:
		return 0.125 if is_hi else 0.25
	if distance_m <= MID_BAND_RADIUS_M:
		return 0.25 if is_hi else 0.5
	return 0.5


static func point_to_tile_distance_xz(pos: Vector3, tx: int, tz: int) -> float:
	var min_x: float = float(tx) * CHUNK_SIZE_M
	var min_z: float = float(tz) * CHUNK_SIZE_M
	var max_x: float = min_x + CHUNK_SIZE_M
	var max_z: float = min_z + CHUNK_SIZE_M
	var dx: float = 0.0
	if pos.x < min_x:
		dx = min_x - pos.x
	elif pos.x > max_x:
		dx = pos.x - max_x
	var dz: float = 0.0
	if pos.z < min_z:
		dz = min_z - pos.z
	elif pos.z > max_z:
		dz = pos.z - max_z
	return sqrt(dx * dx + dz * dz)


static func tile_overlaps_aabb(tx: int, tz: int, aabb: Array) -> bool:
	if aabb.size() < 4:
		return false
	var x0: float = float(tx) * CHUNK_SIZE_M
	var z0: float = float(tz) * CHUNK_SIZE_M
	var x1: float = x0 + CHUNK_SIZE_M
	var z1: float = z0 + CHUNK_SIZE_M
	return x1 >= float(aabb[0]) and x0 <= float(aabb[2]) and z1 >= float(aabb[1]) and z0 <= float(aabb[3])


# ------------------------------------------------------------------------------
# Visual Focus Registration (Stationary-Safe)
# ------------------------------------------------------------------------------

func request_visual_focus(
	camera: Transform3D,
	fov_y: float,
	viewport_size: Vector2i
) -> Dictionary:
	var pos: Vector3 = camera.origin
	if not pos.is_finite():
		pos = Vector3.ZERO
	var fwd: Vector3 = -camera.basis.z
	if not fwd.is_finite() or fwd.length_squared() < 1e-6:
		fwd = Vector3(0.0, 0.0, -1.0)
	else:
		fwd = fwd.normalized()

	var safe_fov: float = clampf(fov_y if (not is_nan(fov_y) and not is_inf(fov_y) and fov_y > 0.0) else 72.0, 20.0, 140.0)
	var safe_vp: Vector2i = Vector2i(
		maxi(16, viewport_size.x if viewport_size.x > 0 else 1280),
		maxi(16, viewport_size.y if viewport_size.y > 0 else 720)
	)

	var moved: bool = (not _has_focus) or (pos.distance_to(_focus_pos) > 0.5)
	var turned: bool = (not _has_focus) or (_camera_forward.dot(fwd) < cos(deg_to_rad(5.0)))
	var proj_changed: bool = (not _has_focus) or (absf(safe_fov - _fov_y_deg) > 0.5) or (safe_vp != _viewport_size)

	_focus_transform = camera
	_focus_pos = pos
	_focus_tile = world_to_tile(pos)
	_camera_forward = fwd
	_fov_y_deg = safe_fov
	_viewport_size = safe_vp
	_recompute_focal_y_px()
	_has_focus = true

	if moved or turned or proj_changed:
		_focus_revision += 1
		_stationary_frames = 0
		_pumps_for_focus = 0
		_reconcile_candidates_on_focus_change(moved)
	else:
		_stationary_frames += 1

	return {
		"focus_revision": _focus_revision,
		"focus_pos": _focus_pos,
		"focus_tile": _focus_tile,
		"camera_forward": _camera_forward,
		"fov_y_deg": _fov_y_deg,
		"viewport_size": _viewport_size,
		"focal_y_px": _focal_y_px,
		"changed": moved or turned or proj_changed,
		"stationary_frames": _stationary_frames,
	}


func sync_focus_position(focus_pos: Vector3, heading_xz: Vector2 = Vector2.ZERO) -> bool:
	if not focus_pos.is_finite():
		return false
	var new_tile: Vector2i = world_to_tile(focus_pos)
	var moved_far: bool = (not _has_focus) or (focus_pos.distance_to(_focus_pos) > 4.0) or (new_tile != _focus_tile)
	if moved_far:
		var fwd: Vector3 = _camera_forward
		if heading_xz.length_squared() > 0.01:
			var h: Vector2 = heading_xz.normalized()
			fwd = Vector3(h.x, 0.0, h.y)
		var xform: Transform3D = Transform3D(Basis.IDENTITY, focus_pos)
		if fwd.length_squared() > 0.01:
			xform = xform.looking_at(focus_pos + fwd * 10.0, Vector3.UP)
		_focus_transform = xform
		_focus_pos = focus_pos
		_focus_tile = new_tile
		_camera_forward = fwd.normalized() if fwd.length_squared() > 1e-6 else Vector3(0.0, 0.0, -1.0)
		_has_focus = true
		_focus_revision += 1
		_stationary_frames = 0
		_pumps_for_focus = 0
		_reconcile_candidates_on_focus_change(true)
		return true

	_focus_pos = focus_pos
	_stationary_frames += 1
	return false


func mark_pump_executed() -> void:
	_pumps_for_focus += 1
	if _has_focus:
		_stationary_frames += 1


func has_focus() -> bool:
	return _has_focus


func get_focus_pos() -> Vector3:
	return _focus_pos


func get_focus_tile() -> Vector2i:
	return _focus_tile


func get_focus_revision() -> int:
	return _focus_revision


func get_fov_y_deg() -> float:
	return _fov_y_deg


func get_viewport_size() -> Vector2i:
	return _viewport_size


func get_camera_forward() -> Vector3:
	return _camera_forward


func get_near_field_radius_tiles() -> int:
	return _near_field_radius_tiles


func is_tile_in_active_refinement_zone(tx: int, tz: int) -> bool:
	if not _enabled or not _has_focus:
		return false
	var dx: int = tx - _focus_tile.x
	var dz: int = tz - _focus_tile.y
	if dx * dx + dz * dz > _near_field_radius_tiles * _near_field_radius_tiles:
		return false
	var near_r_m: float = near_field_radius_m_for_tier(_quality_tier)
	return point_to_tile_distance_xz(_focus_pos, tx, tz) <= near_r_m + 0.01


# ------------------------------------------------------------------------------
# Candidate Window Synchronization & Astra Section 5.3 Priority Scoring
# ------------------------------------------------------------------------------

func sync_candidate_window(
	resident_tiles: Dictionary,
	staging_tiles: Dictionary,
	base_queue_idle: bool,
	total_tris: int,
	pending_base_tiles: int,
	include_refined_delta: bool = true
) -> Dictionary:
	if not _enabled or not _has_focus:
		return compute_budget_state(resident_tiles, staging_tiles, total_tris, pending_base_tiles, include_refined_delta)

	var near_r_m: float = near_field_radius_m_for_tier(_quality_tier)
	var max_r: int = _near_field_radius_tiles
	var max_r_sq: int = max_r * max_r
	var active_keys: Dictionary = {}
	var budget_state: Dictionary = compute_budget_state(resident_tiles, staging_tiles, total_tris, pending_base_tiles, include_refined_delta)
	var remaining_global: int = int(budget_state["remaining_global_tris"])
	var view_forward := Vector2(_camera_forward.x, _camera_forward.z)
	if view_forward.length_squared() > 1e-4:
		view_forward = view_forward.normalized()
	else:
		view_forward = Vector2.ZERO
	var aspect: float = float(maxi(16, _viewport_size.x)) / float(maxi(16, _viewport_size.y))
	var half_fov_x: float = atan(tan(deg_to_rad(_fov_y_deg * 0.5)) * aspect)
	var cos_cone: float = cos(minf(half_fov_x + deg_to_rad(18.0), PI * 0.48))

	for dz: int in range(-max_r, max_r + 1):
		for dx: int in range(-max_r, max_r + 1):
			var d2: int = dx * dx + dz * dz
			if d2 > max_r_sq:
				continue
			var tx: int = _focus_tile.x + dx
			var tz: int = _focus_tile.y + dz
			var dist_m: float = point_to_tile_distance_xz(_focus_pos, tx, tz)
			if dist_m > near_r_m + 0.01:
				continue
			var tkey: String = tile_key(tx, tz)
			active_keys[tkey] = true

			var rec: Dictionary = _candidates[tkey] if _candidates.has(tkey) else {
				"key": tkey,
				"tile_x": tx,
				"tile_z": tz,
				"state": STATE_AWAITING_BASE,
				"attempts": 0,
				"cooldown_remaining": 0,
				"reason": "",
				"terminal": false,
				"last_budget_tris": 0,
				"old_tile_tris": 0,
				"output_tris": 0,
				"net_delta_tris": 0,
				"finest_voxel_size_m": 1.0,
				"focus_revision": _focus_revision,
			}

			if int(rec.get("spatial_feature_revision", -1)) != _spatial_feature_revision:
				rec["is_hero"] = _overlaps_any(tx, tz, _edge_aabbs_xz)
				rec["is_seating"] = _overlaps_any(tx, tz, _seating_aabbs_xz)
				rec["is_road"] = _overlaps_any(tx, tz, _road_aabbs_xz)
				rec["is_shore"] = _overlaps_any(tx, tz, _shore_aabbs_xz)
				rec["spatial_feature_revision"] = _spatial_feature_revision
			var res_rec: Dictionary = resident_tiles[tkey] if resident_tiles.has(tkey) else {}
			rec["distance_m"] = dist_m
			rec["target_voxel_size_m"] = target_voxel_size_for_distance(dist_m, _quality_tier)
			rec["in_focus_band"] = (dist_m <= FOCUS_BAND_RADIUS_M)
			_score_candidate(rec, res_rec, view_forward, cos_cone)

			# Reconcile state with authoritative resident & staging tables
			var is_refined_staging: bool = false
			if staging_tiles.has(tkey):
				var sjob: Dictionary = staging_tiles[tkey] as Dictionary
				if bool(sjob.get("refined", false)) and int(sjob.get("revision", -1)) == _revision:
					is_refined_staging = true
					rec["state"] = STATE_STAGING
					rec["reason"] = "staging_collider"
					rec["terminal"] = false

			if not is_refined_staging:
				if not res_rec.is_empty():
					var res_tris: int = int(res_rec.get("triangle_count", 0))
					var is_res_refined: bool = (
						bool(res_rec.get("refined", false))
						and int(res_rec.get("revision", -1)) == _revision
						and str(res_rec.get("quality_tier", "")) == _quality_tier
					)
					if is_res_refined:
						rec["state"] = STATE_REFINED
						rec["reason"] = ""
						rec["terminal"] = false
						rec["output_tris"] = res_tris
						rec["finest_voxel_size_m"] = float(res_rec.get("finest_voxel_size_m", 0.25))
						if not _base_tris_before_refine.has(tkey):
							_base_tris_before_refine[tkey] = int(rec.get("old_tile_tris", res_tris))
						rec["net_delta_tris"] = res_tris - int(_base_tris_before_refine.get(tkey, res_tris))
						_failures.erase(tkey)
					else:
						rec["old_tile_tris"] = res_tris
						rec["finest_voxel_size_m"] = float(res_rec.get("finest_voxel_size_m", 0.5 * float(1 << int(res_rec.get("lod", 1)))))
						var cur_state: String = str(rec.get("state", STATE_AWAITING_BASE))
						if cur_state == STATE_TERMINAL_SKIPPED:
							# Reopen budget_exhausted ONLY when strictly higher per-tile budget becomes achievable
							if str(rec.get("reason", "")) == "budget_exhausted" and remaining_global > 0:
								# Compare the same weighted grant used at dispatch. A global
								# surplus alone can otherwise retry the same rejected tile forever.
								var achievable_budget: int = int(compute_tile_budget(tkey, res_tris, budget_state)["tile_budget"])
								var prev_budget: int = int(rec.get("last_budget_tris", 0))
								if achievable_budget > res_tris and achievable_budget > prev_budget:
									rec["state"] = STATE_PENDING
									rec["terminal"] = false
									rec["reason"] = ""
									rec["attempts"] = 0
									rec["cooldown_remaining"] = 0
									_failures.erase(tkey)
						elif cur_state == STATE_COOLDOWN:
							pass
						elif cur_state == STATE_STAGING or cur_state == STATE_REFINED or cur_state == STATE_AWAITING_BASE:
							rec["state"] = STATE_PENDING
							rec["reason"] = ""
							rec["terminal"] = false
				else:
					# Tile not resident yet
					if base_queue_idle and _pumps_for_focus > 0:
						rec["state"] = STATE_TERMINAL_SKIPPED
						rec["terminal"] = true
						rec["reason"] = "base_tile_not_resident"
						_store_failure_record(tkey, rec)
					else:
						rec["state"] = STATE_AWAITING_BASE
						rec["reason"] = "awaiting_base_tile"
						rec["terminal"] = false

			_candidates[tkey] = rec

	# Prune candidates outside active near-field window
	var stale_keys: Array[String] = []
	for k: String in _candidates:
		if not active_keys.has(k):
			stale_keys.append(k)
	for k: String in stale_keys:
		_candidates.erase(k)
		_failures.erase(k)

	return budget_state


# ------------------------------------------------------------------------------
# Exact Net-Triangle-Delta Budget Accounting (Fixes :5071-5073)
# ------------------------------------------------------------------------------

func compute_budget_state(
	resident_tiles: Dictionary,
	staging_tiles: Dictionary,
	total_tris: int,
	pending_base_tiles: int,
	include_refined_delta: bool = true
) -> Dictionary:
	var staged_net_delta: int = 0
	for sk: String in staging_tiles:
		var job: Dictionary = staging_tiles[sk] as Dictionary
		var new_tris: int = int(job.get("triangle_count", 0))
		var old_tris: int = 0
		if resident_tiles.has(sk):
			old_tris = int((resident_tiles[sk] as Dictionary).get("triangle_count", 0))
		staged_net_delta += maxi(0, new_tris - old_tris)

	var reserved_base_tris: int = maxi(0, pending_base_tiles) * DEFAULT_RESERVED_TRIS_PER_PENDING_BASE_TILE
	var projected_total: int = maxi(0, total_tris) + staged_net_delta + reserved_base_tris
	var remaining_global: int = maxi(0, _total_tri_budget - projected_total)

	var result: Dictionary = {
		"total_budget_tris": _total_tri_budget,
		"tile_budget_tris": _tile_tri_budget,
		"resident_tris": maxi(0, total_tris),
		"staged_net_delta_tris": staged_net_delta,
		"reserved_base_tris": reserved_base_tris,
		"projected_total_tris": projected_total,
		"remaining_global_tris": remaining_global,
	}
	if include_refined_delta:
		var net_refined_delta: int = 0
		for tkey: String in resident_tiles:
			var rec: Dictionary = resident_tiles[tkey]
			if bool(rec.get("refined", false)):
				var cur_t: int = int(rec.get("triangle_count", 0))
				var base_t: int = int(_base_tris_before_refine.get(tkey, cur_t))
				net_refined_delta += cur_t - base_t
		result["net_refined_delta_tris"] = net_refined_delta
	return result


func compute_tile_budget(
	tkey: String,
	old_tile_tris: int,
	budget_state: Dictionary
) -> Dictionary:
	var remaining_global: int = int(budget_state.get("remaining_global_tris", 0))
	var safe_old: int = maxi(0, old_tile_tris)
	if _tile_tri_budget <= 0 or remaining_global <= 0:
		return {
			"allowed": false,
			"key": tkey,
			"tile_budget": 0,
			"old_tile_tris": safe_old,
			"max_net_delta": 0,
			"reason": "budget_exhausted",
		}

	# Priority-weighted fair per-tile net-delta share so 1-2 early tiles cannot monopolize
	# the entire global refinement budget and starve key seating/hero candidates.
	# Direct underfoot hero cliff/arch tile receives full per-tile budget when global headroom
	# comfortably covers it, preserving canonical hero-tile cache digests.
	var fair_delta: int = remaining_global
	if _candidates.has(tkey):
		var cand_rec: Dictionary = _candidates[tkey] as Dictionary
		var is_underfoot_hero: bool = (
			float(cand_rec.get("distance_m", 999.0)) <= 0.01
			and bool(cand_rec.get("is_hero", false))
		)
		if is_underfoot_hero and remaining_global >= maxi(0, _tile_tri_budget - safe_old):
			fair_delta = remaining_global
		else:
			var my_w: float = _candidate_budget_weight(cand_rec)
			var total_w: float = 0.0
			var pending_n: int = 0
			for key: String in _candidates:
				var rec: Dictionary = _candidates[key]
				var st: String = str(rec.get("state", ""))
				if key == tkey or st == STATE_PENDING or st == STATE_COOLDOWN or st == STATE_AWAITING_BASE:
					total_w += _candidate_budget_weight(rec)
					pending_n += 1
			if pending_n > 1 and total_w > my_w:
				var weighted_share: int = int(ceil(float(remaining_global) * (my_w / total_w)))
				var min_useful_delta: int = 8000 if (bool(cand_rec.get("in_focus_band", false)) or bool(cand_rec.get("is_seating", false)) or bool(cand_rec.get("is_hero", false))) else 4500
				fair_delta = mini(remaining_global, maxi(weighted_share, mini(remaining_global, min_useful_delta)))

	# Replacement tile replaces `safe_old` tris in global accounting:
	# projected_after = projected_total - safe_old + new_tris <= total_tri_budget
	# <=> new_tris <= safe_old + fair_delta <= safe_old + remaining_global
	var net_cap_for_tile: int = safe_old + fair_delta
	var tile_budget: int = mini(_tile_tri_budget, net_cap_for_tile)
	if tile_budget <= safe_old:
		return {
			"allowed": false,
			"key": tkey,
			"tile_budget": 0,
			"old_tile_tris": safe_old,
			"max_net_delta": 0,
			"reason": "budget_exhausted",
		}

	return {
		"allowed": true,
		"key": tkey,
		"tile_budget": tile_budget,
		"old_tile_tris": safe_old,
		"max_net_delta": mini(remaining_global, tile_budget - safe_old),
		"reason": "",
	}


func validate_net_delta(
	old_tile_tris: int,
	output_tris: int,
	budget_state: Dictionary
) -> Dictionary:
	var safe_old: int = maxi(0, old_tile_tris)
	var safe_out: int = maxi(0, output_tris)
	var net_delta: int = safe_out - safe_old
	var projected_total: int = int(budget_state.get("projected_total_tris", 0))
	var projected_after: int = projected_total + net_delta
	if net_delta > 0 and projected_after > _total_tri_budget:
		_budget_overflow_rejections += 1
		return {
			"ok": false,
			"net_delta": net_delta,
			"projected_after": projected_after,
			"reason": "budget_overflow_rejected",
		}
	return {
		"ok": true,
		"net_delta": net_delta,
		"projected_after": projected_after,
		"reason": "",
	}


# ------------------------------------------------------------------------------
# Non-Starving Candidate Selection & Cooldown / Failure Lifecycle
# ------------------------------------------------------------------------------

func advance_cooldowns() -> void:
	for k_v: Variant in _candidates.keys():
		var k: String = str(k_v)
		var rec: Dictionary = _candidates[k] as Dictionary
		if str(rec.get("state", "")) != STATE_COOLDOWN:
			continue
		var rem: int = int(rec.get("cooldown_remaining", 0)) - 1
		rec["cooldown_remaining"] = maxi(0, rem)
		if rem <= 0:
			rec["state"] = STATE_PENDING
			if _failures.has(k):
				(_failures[k] as Dictionary)["cooldown_remaining"] = 0


func pick_next_candidate(
	resident_tiles: Dictionary,
	staging_tiles: Dictionary,
	record_selection: bool = true
) -> Dictionary:
	if not _enabled or not _has_focus:
		return {"ok": false}

	var enforce_governor: bool = _adaptive_throttling_enabled or bool(_governor.get_frame_budget_status().get("active", false))
	if not record_selection and _adaptive_throttling_enabled and not _governor.is_priority_allowed_under_throttle(PRIORITY_BACKGROUND_PREWARM):
		return {"ok": false, "deferred_reason": "prefetch_paused_under_load"}

	var fresh_list: Array[Dictionary] = []
	var retry_list: Array[Dictionary] = []
	var throttled_any: bool = false
	var budget_blocked_any: bool = false
	for k_v: Variant in _candidates.keys():
		var k: String = str(k_v)
		var rec: Dictionary = _candidates[k] as Dictionary
		if str(rec.get("state", "")) != STATE_PENDING:
			continue
		if not resident_tiles.has(k) or staging_tiles.has(k):
			continue
		var res_rec: Dictionary = resident_tiles[k] as Dictionary
		if (
			bool(res_rec.get("refined", false))
			and int(res_rec.get("revision", -1)) == _revision
			and str(res_rec.get("quality_tier", "")) == _quality_tier
		):
			if record_selection:
				rec["state"] = STATE_REFINED
			continue
		var pclass: int = int(rec.get("priority_class", PRIORITY_VISIBLE_FOREGROUND))
		if enforce_governor:
			if not _governor.is_priority_allowed_under_throttle(pclass):
				throttled_any = true
				continue
			var est_ms: float = float(rec.get("estimated_cost_ms", _default_candidate_cost_ms))
			if not _governor.can_spend(pclass, est_ms):
				budget_blocked_any = true
				continue
		if not record_selection:
			rec = rec.duplicate()
		rec["old_tile_tris"] = int(res_rec.get("triangle_count", 0))
		if int(rec.get("attempts", 0)) == 0:
			fresh_list.append(rec)
		else:
			retry_list.append(rec)

	var pool: Array[Dictionary] = []
	if not fresh_list.is_empty():
		pool.assign(fresh_list)
	else:
		pool.assign(retry_list)
	if pool.is_empty():
		if record_selection and budget_blocked_any:
			_budget_deferred_picks += 1
			_governor.record_deferred()
		elif record_selection and throttled_any:
			_throttle_deferred_picks += 1
			_governor.record_deferred()
		return {
			"ok": false,
			"deferred_reason": "frame_cpu_budget_exhausted" if budget_blocked_any else ("adaptive_throttle_active" if throttled_any else ""),
		}

	pool.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pca: int = int(a.get("priority_class", PRIORITY_VISIBLE_FOREGROUND))
		var pcb: int = int(b.get("priority_class", PRIORITY_VISIBLE_FOREGROUND))
		if pca != pcb:
			return pca < pcb
		var pa: float = float(a.get("priority", 0.0))
		var pb: float = float(b.get("priority", 0.0))
		if absf(pa - pb) > 1e-4:
			return pa > pb
		var da: float = float(a.get("distance_m", 0.0))
		var db: float = float(b.get("distance_m", 0.0))
		if absf(da - db) > 1e-4:
			return da < db
		return str(a.get("key", "")) < str(b.get("key", ""))
	)

	var chosen: Dictionary = pool[0]
	# Anti-starvation guard: never pick the exact same failed key back-to-back if another candidate exists
	if not _last_failed_key.is_empty() and str(chosen.get("key", "")) == _last_failed_key and pool.size() > 1:
		chosen = pool[1]
	if record_selection and not _last_failed_key.is_empty() and str(chosen.get("key", "")) == _last_failed_key and not fresh_list.is_empty():
		_starvation_events += 1

	var out: Dictionary = chosen.duplicate(false)
	out["ok"] = true
	return out


func is_pending_candidate(tkey: String, target_voxel_size_m: float) -> bool:
	if not _candidates.has(tkey):
		return false
	var rec: Dictionary = _candidates[tkey]
	return rec["state"] == STATE_PENDING and is_equal_approx(rec["target_voxel_size_m"], target_voxel_size_m)


func record_attempt_result(tkey: String, outcome: Dictionary) -> void:
	_total_refinement_attempts += 1
	_last_attempted_key = tkey

	var rec: Dictionary = _candidates.get(tkey, {
		"key": tkey,
		"tile_x": int(outcome.get("tile_x", 0)),
		"tile_z": int(outcome.get("tile_z", 0)),
		"attempts": 0,
		"cooldown_remaining": 0,
		"priority": 0.0,
		"distance_m": 0.0,
	}) as Dictionary

	var status: String = str(outcome.get("status", "transient_fail"))
	var reason: String = str(outcome.get("reason", ""))
	var old_tris: int = int(outcome.get("old_tile_tris", rec.get("old_tile_tris", 0)))
	var out_tris: int = int(outcome.get("output_tris", 0))
	var budget_tris: int = int(outcome.get("budget_tris", 0))

	rec["old_tile_tris"] = old_tris
	rec["output_tris"] = out_tris
	rec["net_delta_tris"] = out_tris - old_tris
	rec["last_budget_tris"] = budget_tris
	rec["focus_revision"] = _focus_revision

	if status == "refined":
		_total_refinement_successes += 1
		rec["state"] = STATE_REFINED
		rec["terminal"] = false
		rec["reason"] = ""
		rec["cooldown_remaining"] = 0
		rec["finest_voxel_size_m"] = float(outcome.get("finest_voxel_size_m", 0.125))
		_base_tris_before_refine[tkey] = old_tris
		_failures.erase(tkey)
		if _last_failed_key == tkey:
			_last_failed_key = ""
	elif status == "staged":
		_total_refinement_successes += 1
		rec["state"] = STATE_STAGING
		rec["terminal"] = false
		rec["reason"] = "staging_collider"
		rec["cooldown_remaining"] = 0
		rec["finest_voxel_size_m"] = float(outcome.get("finest_voxel_size_m", 0.125))
		_base_tris_before_refine[tkey] = old_tris
		_failures.erase(tkey)
		if _last_failed_key == tkey:
			_last_failed_key = ""
	elif status == "terminal_skip":
		_total_refinement_failures += 1
		var skip_reason: String = reason if not reason.is_empty() else "skipped"
		if skip_reason != "budget_exhausted":
			rec["attempts"] = int(rec.get("attempts", 0)) + 1
		rec["state"] = STATE_TERMINAL_SKIPPED
		rec["terminal"] = true
		rec["reason"] = skip_reason
		rec["cooldown_remaining"] = 0
		if skip_reason == "budget_exhausted":
			rec["last_budget_tris"] = maxi(budget_tris, int(rec.get("largest_rejected_grant", 0)))
			rec["largest_rejected_grant"] = rec["last_budget_tris"]
			_budget_exhausted_count += 1
		_last_failed_key = tkey
		_store_failure_record(tkey, rec)
	else:
		# Transient failure -> bounded exponential cooldown, never starving valid candidates
		_total_refinement_failures += 1
		var attempts: int = int(rec.get("attempts", 0)) + 1
		rec["attempts"] = attempts
		var clean_reason: String = reason if not reason.is_empty() else "transient_refinement_error"
		_last_failed_key = tkey
		if attempts >= _max_retries:
			rec["state"] = STATE_TERMINAL_SKIPPED
			rec["terminal"] = true
			rec["reason"] = "max_retries_exceeded:%s" % clean_reason
			rec["cooldown_remaining"] = 0
		else:
			rec["state"] = STATE_COOLDOWN
			rec["terminal"] = false
			rec["reason"] = clean_reason
			rec["cooldown_remaining"] = _cooldown_pumps * attempts
		_store_failure_record(tkey, rec)

	_candidates[tkey] = rec


func record_staging_finalized(tkey: String, refined: bool, finest_voxel_m: float, tri_count: int) -> void:
	if not _candidates.has(tkey):
		return
	var rec: Dictionary = _candidates[tkey] as Dictionary
	if refined:
		rec["state"] = STATE_REFINED
		rec["terminal"] = false
		rec["reason"] = ""
		rec["finest_voxel_size_m"] = finest_voxel_m
		rec["output_tris"] = tri_count
		rec["net_delta_tris"] = tri_count - int(_base_tris_before_refine.get(tkey, int(rec.get("old_tile_tris", tri_count))))
		_failures.erase(tkey)


func record_staging_aborted(tkey: String, reason: String) -> void:
	if not _candidates.has(tkey):
		return
	var rec: Dictionary = _candidates[tkey] as Dictionary
	if str(rec.get("state", "")) != STATE_STAGING:
		return
	rec["state"] = STATE_TERMINAL_SKIPPED
	rec["terminal"] = true
	rec["reason"] = reason if not reason.is_empty() else "staging_aborted"
	_last_failed_key = tkey
	_store_failure_record(tkey, rec)


# ------------------------------------------------------------------------------
# Separate 6-Category Readiness & Telemetry Reporting
# ------------------------------------------------------------------------------

func get_refinement_pending_count() -> int:
	if not _enabled or not _has_focus:
		return 0
	var count: int = 0
	for key: String in _candidates:
		var st: String = _candidates[key]["state"]
		if st == STATE_PENDING or st == STATE_COOLDOWN or st == STATE_STAGING:
			count += 1
	return count


func build_visual_readiness(snapshot: Dictionary) -> Dictionary:
	var active: bool = bool(snapshot.get("active", false))
	var base_in: Dictionary = snapshot.get("base_requests", {}) as Dictionary
	var staged_in: Dictionary = snapshot.get("staged_commits", {}) as Dictionary
	var col_in: Dictionary = snapshot.get("collision_handoff", {}) as Dictionary
	var fol_in: Dictionary = snapshot.get("foliage_stability", {}) as Dictionary
	var hz_in: Dictionary = snapshot.get("horizon_stability", {}) as Dictionary
	var resident_tiles: Dictionary = snapshot.get("resident_tiles", {}) as Dictionary
	var staging_tiles: Dictionary = snapshot.get("staging_tiles", {}) as Dictionary
	var total_tris: int = int(base_in.get("terrain_tris", 0))
	var pending_base_tiles: int = int(base_in.get("pending_tiles", 0))

	var budget_state: Dictionary = compute_budget_state(resident_tiles, staging_tiles, total_tris, pending_base_tiles)

	# 1. Base requests readiness
	var underfoot_ok: bool = bool(base_in.get("underfoot_resident", false))
	var focus_unpumped: bool = active and _has_focus and (_pumps_for_focus <= 0)
	var base_ready: bool = (not active) or (pending_base_tiles == 0 and underfoot_ok and not focus_unpumped)
	var base_section: Dictionary = {
		"ready": base_ready,
		"loaded_tiles": int(base_in.get("loaded_tiles", 0)),
		"desired_tiles": int(base_in.get("desired_tiles", 0)),
		"queued_tiles": int(base_in.get("queued_tiles", 0)),
		"inflight_tiles": int(base_in.get("inflight_tiles", 0)),
		"ready_to_commit": int(base_in.get("ready_to_commit", 0)),
		"pending_tiles": pending_base_tiles,
		"pending_evictions": int(base_in.get("pending_evictions", 0)),
		"dropped_stale": int(base_in.get("dropped_stale", 0)),
		"underfoot_resident": underfoot_ok,
		"underfoot_missing_count": int(base_in.get("underfoot_missing_count", 0)),
		"terrain_tris": total_tris,
	}

	# 2. Refinement candidates readiness & per-tile audit
	var total_cands: int = _candidates.size()
	var pending_cands: int = 0
	var awaiting_base_cands: int = 0
	var in_progress_cands: int = 0
	var refined_window_cands: int = 0
	var cooldown_cands: int = 0
	var terminal_skipped_cands: int = 0
	var eligible_cands: int = 0
	var focus_band_refined: int = 0
	var seating_eligible: int = 0
	var seating_refined: int = 0
	var finest_voxel: float = 0.0
	var reason_hist: Dictionary = {}
	var per_tile_status: Dictionary = {}

	for k_v: Variant in _candidates.keys():
		var k: String = str(k_v)
		var rec: Dictionary = _candidates[k] as Dictionary
		var st: String = str(rec.get("state", STATE_AWAITING_BASE))
		var reason: String = str(rec.get("reason", ""))
		var is_seating: bool = bool(rec.get("is_seating", false))
		var is_focus_band: bool = bool(rec.get("in_focus_band", false))
		var voxel_m: float = float(rec.get("finest_voxel_size_m", 1.0))

		if st == STATE_PENDING:
			pending_cands += 1
			eligible_cands += 1
			if is_seating:
				seating_eligible += 1
		elif st == STATE_AWAITING_BASE:
			awaiting_base_cands += 1
			eligible_cands += 1
			if is_seating:
				seating_eligible += 1
		elif st == STATE_STAGING:
			in_progress_cands += 1
			eligible_cands += 1
			if is_seating:
				seating_eligible += 1
		elif st == STATE_COOLDOWN:
			cooldown_cands += 1
			eligible_cands += 1
			if is_seating:
				seating_eligible += 1
		elif st == STATE_REFINED:
			refined_window_cands += 1
			eligible_cands += 1
			if is_focus_band:
				focus_band_refined += 1
			if is_seating:
				seating_eligible += 1
				seating_refined += 1
			if voxel_m > 0.0 and (finest_voxel <= 0.0 or voxel_m < finest_voxel):
				finest_voxel = voxel_m
		elif st == STATE_TERMINAL_SKIPPED:
			terminal_skipped_cands += 1
			var rkey: String = reason if not reason.is_empty() else "skipped"
			reason_hist[rkey] = int(reason_hist.get(rkey, 0)) + 1
			# Low-error flat interiors and out-of-range tiles are NOT high-error budget-eligible failures;
			# budget_exhausted and genuine failure reasons do not inflate seating coverage artificially.
			var non_eligible_skip: bool = (
				rkey == "low_error_interior"
				or rkey == "outside_near_field"
				or rkey == "budget_exhausted"
				or rkey == "budget_overflow_rejected"
				or rkey == "base_tile_not_resident"
			)
			if not non_eligible_skip:
				eligible_cands += 1
				if is_seating:
					seating_eligible += 1

		per_tile_status[k] = {
			"tile_x": int(rec.get("tile_x", 0)),
			"tile_z": int(rec.get("tile_z", 0)),
			"state": st,
			"priority": snappedf(float(rec.get("priority", 0.0)), 0.001),
			"priority_class": int(rec.get("priority_class", PRIORITY_VISIBLE_FOREGROUND)),
			"priority_class_name": str(rec.get("priority_class_name", StreamingGovernorScript.get_priority_name(PRIORITY_VISIBLE_FOREGROUND))),
			"distance_m": snappedf(float(rec.get("distance_m", 0.0)), 0.01),
			"target_voxel_size_m": float(rec.get("target_voxel_size_m", 0.25)),
			"finest_voxel_size_m": voxel_m,
			"in_focus_band": is_focus_band,
			"is_seating": is_seating,
			"is_hero": bool(rec.get("is_hero", false)),
			"refined": st == STATE_REFINED,
			"reason": reason,
			"attempts": int(rec.get("attempts", 0)),
			"net_delta_tris": int(rec.get("net_delta_tris", 0)),
		}

	var refined_global_total: int = 0
	for res_v: Variant in resident_tiles.values():
		var rdict: Dictionary = res_v as Dictionary
		if bool(rdict.get("refined", false)):
			refined_global_total += 1
			var rv: float = float(rdict.get("finest_voxel_size_m", 0.0))
			if rv > 0.0 and (finest_voxel <= 0.0 or rv < finest_voxel):
				finest_voxel = rv

	var ref_ready: bool = true
	var worker_pending: bool = bool(snapshot.get("refinement_worker_pending", false))
	if active and _enabled:
		ref_ready = (
			not focus_unpumped
			and not worker_pending
			and pending_cands == 0
			and awaiting_base_cands == 0
			and in_progress_cands == 0
			and cooldown_cands == 0
		)

	var zero_uplift_reason: String = ""
	if refined_window_cands == 0:
		if not active:
			zero_uplift_reason = "relief_streamer_inactive"
		elif not _enabled:
			zero_uplift_reason = "v6_refinement_disabled"
		elif not _has_focus:
			zero_uplift_reason = "no_visual_focus_requested"
		elif not ref_ready:
			zero_uplift_reason = "refinement_in_progress"
		elif total_cands == 0:
			zero_uplift_reason = "no_candidates_in_near_field"
		elif reason_hist.size() == 1:
			zero_uplift_reason = str(reason_hist.keys()[0])
		elif not reason_hist.is_empty():
			var parts: Array[String] = []
			var rkeys: Array = reason_hist.keys()
			rkeys.sort()
			for rk_v: Variant in rkeys:
				var rk: String = str(rk_v)
				parts.append("%s=%d" % [rk, int(reason_hist[rk])])
			zero_uplift_reason = "mixed:%s" % ",".join(parts)
		else:
			zero_uplift_reason = "no_budget_eligible_high_error_candidates"

	var seating_coverage: float = 1.0 if seating_eligible == 0 else (float(seating_refined) / float(seating_eligible))
	var per_tile_failures: Dictionary = {}
	for fk_v: Variant in _failures.keys():
		per_tile_failures[str(fk_v)] = (_failures[fk_v] as Dictionary).duplicate(true)

	var ref_section: Dictionary = {
		"ready": ref_ready,
		"enabled": _enabled,
		"radius_tiles": _near_field_radius_tiles,
		"near_field_radius_m": near_field_radius_m_for_tier(_quality_tier),
		"focus_band_radius_m": FOCUS_BAND_RADIUS_M,
		"total_candidates": total_cands,
		"eligible_candidates": eligible_cands,
		"pending_candidates": pending_cands,
		"awaiting_base_tile": awaiting_base_cands,
		"in_progress_candidates": in_progress_cands,
		"worker_pending": worker_pending,
		"worker_results_accepted": int(snapshot.get("refinement_worker_results_accepted", 0)),
		"refined_tiles": refined_window_cands,
		"refined_tiles_total": refined_global_total,
		"finest_voxel_size_m": finest_voxel,
		"focus_band_refined_tiles": focus_band_refined,
		"seating_eligible_candidates": seating_eligible,
		"seating_refined_candidates": seating_refined,
		"seating_coverage_ratio": seating_coverage,
		"failed_candidates": per_tile_failures.size(),
		"terminal_skipped": terminal_skipped_cands,
		"cooldown_candidates": cooldown_cands,
		"starvation_events": _starvation_events,
		"total_attempts": _total_refinement_attempts,
		"total_successes": _total_refinement_successes,
		"total_failures": _total_refinement_failures,
		"budget_total_tris": int(budget_state["total_budget_tris"]),
		"budget_tile_tris": int(budget_state["tile_budget_tris"]),
		"budget_used_tris": int(budget_state["resident_tris"]),
		"budget_projected_tris": int(budget_state["projected_total_tris"]),
		"budget_net_refined_delta_tris": int(budget_state["net_refined_delta_tris"]),
		"budget_remaining_tris": int(budget_state["remaining_global_tris"]),
		"budget_overflow_rejections": _budget_overflow_rejections,
		"budget_exhausted_count": _budget_exhausted_count,
		"zero_uplift_reason": zero_uplift_reason,
		"failure_reason_counts": reason_hist,
		"per_tile_failures": per_tile_failures,
		"per_tile_status": per_tile_status,
	}

	# 3. Staged & pending commits readiness
	var ready_to_commit: int = int(staged_in.get("ready_to_commit", 0))
	var staging_total: int = int(staged_in.get("staging_tiles", 0))
	var staged_ready: bool = (ready_to_commit == 0 and staging_total == 0)
	var staged_section: Dictionary = {
		"ready": staged_ready,
		"ready_to_commit": ready_to_commit,
		"staging_tiles": staging_total,
		"base_staging_tiles": int(staged_in.get("base_staging_tiles", 0)),
		"refined_staging_tiles": int(staged_in.get("refined_staging_tiles", 0)),
		"last_commit_ms": float(staged_in.get("last_commit_ms", 0.0)),
		"p95_commit_ms": float(staged_in.get("p95_commit_ms", 0.0)),
		"total_commits": int(staged_in.get("total_commits", 0)),
		"duplicate_model_loads": int(staged_in.get("duplicate_model_loads", 0)),
	}

	# 4. Collision handoff readiness
	var missing_col: int = int(col_in.get("missing_collider_tiles", 0))
	var col_ready: bool = (not active) or (underfoot_ok and missing_col == 0 and staging_total == 0 and not focus_unpumped)
	var col_section: Dictionary = {
		"ready": col_ready,
		"underfoot_resident": underfoot_ok,
		"underfoot_missing_count": int(col_in.get("underfoot_missing_count", 0)),
		"collision_gap_frames": int(col_in.get("collision_gap_frames", 0)),
		"handover_count": int(col_in.get("handover_count", 0)),
		"refined_swap_count": int(col_in.get("refined_swap_count", 0)),
		"atomic_swaps": int(col_in.get("atomic_swaps", 0)),
		"active_collider_tiles": int(col_in.get("active_collider_tiles", 0)),
		"missing_collider_tiles": missing_col,
	}

	# 5. Foliage / habitat stability
	var fol_cfg: bool = bool(fol_in.get("configured", false))
	var fol_missing: int = int(fol_in.get("missing_habitat_tiles", 0))
	var fol_dirty: int = int(fol_in.get("dirty_reground_tiles", 0))
	var fol_evicting: int = int(fol_in.get("pending_evictions", 0))
	var fol_worker_pending: bool = bool(fol_in.get("worker_pending", false))
	var fol_install_pending: bool = bool(fol_in.get("install_pending", false))
	var fol_render_pending: bool = bool(fol_in.get("render_pending", false))
	var fol_ready: bool = not active or not fol_cfg or (
		fol_missing == 0 and fol_dirty == 0 and fol_evicting == 0
		and not fol_worker_pending and not fol_install_pending and not fol_render_pending and not focus_unpumped
	)
	var fol_section: Dictionary = {
		"ready": fol_ready,
		"configured": fol_cfg,
		"loaded_habitat_tiles": int(fol_in.get("loaded_habitat_tiles", 0)),
		"desired_habitat_tiles": int(fol_in.get("desired_habitat_tiles", 0)),
		"missing_habitat_tiles": fol_missing,
		"dirty_reground_tiles": fol_dirty,
		"pending_evictions": fol_evicting,
		"stable_frames": int(fol_in.get("stable_frames", 0)),
		"worker_pending": fol_worker_pending,
		"install_pending": fol_install_pending,
		"render_pending": fol_render_pending,
		"worker_results_accepted": int(fol_in.get("worker_results_accepted", 0)),
	}

	# 6. Horizon stability
	var hz_cfg: bool = bool(hz_in.get("configured", false))
	var hz_built: bool = bool(hz_in.get("built", false))
	var hz_needs_rebuild: bool = bool(hz_in.get("needs_rebuild", false))
	var hz_ready: bool = (not active) or (not hz_cfg) or (hz_built and not hz_needs_rebuild and not focus_unpumped)
	var hz_section: Dictionary = {
		"ready": hz_ready,
		"configured": hz_cfg,
		"built": hz_built,
		"ring_count": int(hz_in.get("ring_count", 0)),
		"rebuilds": int(hz_in.get("rebuilds", 0)),
		"drift_from_focus_m": snappedf(float(hz_in.get("drift_from_focus_m", 0.0)), 0.01),
		"recenter_threshold_m": float(hz_in.get("recenter_threshold_m", 96.0)),
		"ring0_outer_m": float(hz_in.get("ring0_outer_m", 224.0)),
		"aerial_synced": bool(hz_in.get("aerial_synced", false)),
		"stable_frames": int(hz_in.get("stable_frames", 0)),
	}

	var blocking: Array[String] = []
	if focus_unpumped:
		blocking.append("focus_unpumped")
	if not base_ready:
		blocking.append("base_requests")
	if not ref_ready:
		blocking.append("refinement_candidates")
	if not staged_ready:
		blocking.append("staged_commits")
	if not col_ready:
		blocking.append("collision_handoff")
	if not fol_ready:
		blocking.append("foliage_stability")
	if not hz_ready:
		blocking.append("horizon_stability")

	var all_ready: bool = blocking.is_empty()
	return {
		"ok": true,
		"ready": all_ready,
		"is_ready": all_ready,
		"has_pending_work": not all_ready,
		"active": active,
		"v6_active": active and _enabled,
		"quality_tier": _quality_tier,
		"revision": _revision,
		"focus_revision": _focus_revision,
		"focus_pos": _focus_pos,
		"focus_tile": _focus_tile,
		"camera_forward": _camera_forward,
		"fov_y_deg": _fov_y_deg,
		"viewport_size": _viewport_size,
		"stationary_frames": _stationary_frames,
		"pumps_for_focus": _pumps_for_focus,
		"blocking_reasons": blocking,
		"loaded_tiles": int(base_section["loaded_tiles"]),
		"refined_tiles": refined_window_cands,
		"refined_tiles_total": refined_global_total,
		"base_requests": base_section,
		"refinement_candidates": ref_section,
		"staged_commits": staged_section,
		"collision_handoff": col_section,
		"foliage_stability": fol_section,
		"horizon_stability": hz_section,
		"governor": {
			"adaptive_throttling_enabled": _adaptive_throttling_enabled,
			"throttle": get_adaptive_throttle_state(),
			"frame_budget": get_frame_budget_status(),
			"budget_deferred_picks": _budget_deferred_picks,
			"throttle_deferred_picks": _throttle_deferred_picks,
			"determinism_invariants": get_determinism_invariants(),
		},
	}


# ------------------------------------------------------------------------------
# M4-02: Per-Frame CPU Budget, Adaptive Throttling, Priority Queue & Determinism
# ------------------------------------------------------------------------------

func get_governor() -> StreamingGovernorScript:
	return _governor


func set_adaptive_throttling_enabled(enabled: bool) -> void:
	_adaptive_throttling_enabled = enabled


func is_adaptive_throttling_enabled() -> bool:
	return _adaptive_throttling_enabled


func begin_frame_budget(cpu_budget_ms: float = -1.0) -> Dictionary:
	return _governor.begin_frame(cpu_budget_ms)


func consume_frame_budget(
	spent_ms: float,
	priority_class: int = PRIORITY_VISIBLE_FOREGROUND
) -> void:
	_governor.record_spend(priority_class, spent_ms)


func has_frame_budget_remaining(
	priority_class: int = PRIORITY_VISIBLE_FOREGROUND,
	estimated_ms: float = 0.0
) -> bool:
	return _governor.can_spend(priority_class, estimated_ms)


func get_frame_budget_status() -> Dictionary:
	return _governor.get_frame_budget_status()


func report_frame_load(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown") -> Dictionary:
	_adaptive_throttling_enabled = true
	return _governor.observe_frame_load(cpu_frame_ms, gpu_frame_ms)


func get_adaptive_throttle_state() -> Dictionary:
	return _governor.get_throttle_state()


func enqueue_streaming_task(task: Dictionary) -> bool:
	return _governor.enqueue_task(task)


func dequeue_streaming_tasks_within_budget(max_tasks: int = 16) -> Array[Dictionary]:
	return _governor.dequeue_runnable_tasks(max_tasks)


func request_threaded_asset_hydration(
	res_path: String,
	type_hint: String = "",
	priority_class: int = PRIORITY_VISIBLE_FOREGROUND
) -> Dictionary:
	return _governor.request_threaded_hydration(res_path, type_hint, priority_class)


func poll_threaded_asset_hydration(max_completions: int = 2) -> Dictionary:
	return _governor.poll_threaded_hydration(max_completions)


static func get_determinism_invariants() -> Dictionary:
	return StreamingGovernorScript.get_determinism_invariants()


static func compute_determinism_digest(world_probe: Dictionary) -> String:
	return StreamingGovernorScript.compute_determinism_digest(world_probe)


static func verify_determinism_invariance(probes_by_label: Dictionary) -> Dictionary:
	return StreamingGovernorScript.verify_cross_tier_determinism(probes_by_label)


# ------------------------------------------------------------------------------
# Internal Helpers
# ------------------------------------------------------------------------------

func _normalize_quality(tier: String) -> String:
	return QualityProfileScript.normalize_quality_tier(tier)


func _recompute_focal_y_px() -> void:
	var half_rad: float = deg_to_rad(clampf(_fov_y_deg, 20.0, 140.0) * 0.5)
	var denom: float = maxf(tan(half_rad), 0.05)
	_focal_y_px = (0.5 * float(maxi(16, _viewport_size.y))) / denom


func _copy_aabb_list(raw_list: Array) -> Array[Array]:
	var out: Array[Array] = []
	for item_v: Variant in raw_list:
		if item_v is Array and (item_v as Array).size() >= 4:
			var a: Array = item_v as Array
			out.append([float(a[0]), float(a[1]), float(a[2]), float(a[3])])
	return out


func _overlaps_any(tx: int, tz: int, aabbs: Array[Array]) -> bool:
	for box: Array in aabbs:
		if tile_overlaps_aabb(tx, tz, box):
			return true
	return false


func _reconcile_candidates_on_focus_change(moved: bool) -> void:
	_last_failed_key = ""
	for k_v: Variant in _candidates.keys():
		var k: String = str(k_v)
		var rec: Dictionary = _candidates[k] as Dictionary
		var st: String = str(rec.get("state", ""))
		if st == STATE_REFINED or st == STATE_STAGING:
			continue
		var reason: String = str(rec.get("reason", ""))
		# If camera moved closer or turned, tiles that previously returned outside_near_field
		# or low_error_interior may now have higher screen-space error and should be re-evaluated.
		if moved and (reason == "outside_near_field" or reason == "low_error_interior" or reason == "base_tile_not_resident"):
			rec["state"] = STATE_PENDING
			rec["terminal"] = false
			rec["reason"] = ""
			rec["attempts"] = 0
			rec["cooldown_remaining"] = 0
			_failures.erase(k)


func _reopen_budget_exhausted_candidates() -> void:
	for k_v: Variant in _candidates.keys():
		var k: String = str(k_v)
		var rec: Dictionary = _candidates[k] as Dictionary
		if str(rec.get("state", "")) == STATE_TERMINAL_SKIPPED and str(rec.get("reason", "")) == "budget_exhausted":
			rec["state"] = STATE_PENDING
			rec["terminal"] = false
			rec["reason"] = ""
			rec["attempts"] = 0
			_failures.erase(k)


func _store_failure_record(tkey: String, rec: Dictionary) -> void:
	_failures[tkey] = {
		"tile_x": int(rec.get("tile_x", 0)),
		"tile_z": int(rec.get("tile_z", 0)),
		"reason": str(rec.get("reason", "unknown")),
		"attempts": int(rec.get("attempts", 0)),
		"terminal": bool(rec.get("terminal", false)),
		"cooldown_remaining": int(rec.get("cooldown_remaining", 0)),
		"last_budget_tris": int(rec.get("last_budget_tris", 0)),
		"old_tile_tris": int(rec.get("old_tile_tris", 0)),
		"output_tris": int(rec.get("output_tris", 0)),
		"net_delta_tris": int(rec.get("net_delta_tris", 0)),
		"priority": snappedf(float(rec.get("priority", 0.0)), 0.001),
		"focus_revision": int(rec.get("focus_revision", _focus_revision)),
	}


func _candidate_budget_weight(rec: Dictionary) -> float:
	var w: float = 0.75
	if bool(rec.get("in_focus_band", false)):
		w = 2.2
	elif float(rec.get("distance_m", 999.0)) <= NEAR_BAND_RADIUS_M:
		w = 1.35
	if bool(rec.get("is_seating", false)):
		w += 0.85
	if bool(rec.get("is_hero", false)):
		w += 0.65
	return w


func _score_candidate(
	rec: Dictionary,
	res_rec: Dictionary,
	view_forward: Vector2,
	cos_cone: float
) -> void:
	# Estimate local relief delta_h from resident mesh vertical extent & feature salience
	var delta_h_m: float = 0.35
	if not res_rec.is_empty():
		var lod: int = int(res_rec.get("lod", 1))
		delta_h_m = maxf(delta_h_m, 0.25 * float(1 << clampi(lod, 0, 2)))
		var mi_v: Variant = res_rec.get("mesh_inst", null)
		if mi_v is MeshInstance3D and is_instance_valid(mi_v):
			var mi: MeshInstance3D = mi_v as MeshInstance3D
			if mi.mesh != null:
				var aabb: AABB = mi.mesh.get_aabb()
				if aabb.size.y > 0.01 and not is_nan(aabb.size.y) and not is_inf(aabb.size.y):
					delta_h_m = maxf(delta_h_m, clampf(aabb.size.y * 0.12, 0.25, 2.4))
		var col_tris: int = int(res_rec.get("collider_triangle_count", 0))
		if col_tris > 2500:
			delta_h_m = maxf(delta_h_m, 1.1)

	var distance_m: float = rec["distance_m"]
	var e_px: float = (_focal_y_px * delta_h_m) / maxf(distance_m, 1.0)
	var c_edge: float = 1.0 if rec["is_hero"] else 0.0
	var c_contact: float = 1.0 if rec["is_seating"] else 0.0
	var c_road: float = 1.0 if rec["is_road"] else 0.0
	var c_shore: float = 1.0 if rec["is_shore"] else 0.0
	var context_mult: float = 1.0 + 2.0 * c_edge + 1.5 * c_contact + c_road + c_shore

	# Frustum weighting: favor tiles visible ahead of camera while keeping underfoot highest
	var tile_center_xz := Vector2((float(rec["tile_x"]) + 0.5) * CHUNK_SIZE_M, (float(rec["tile_z"]) + 0.5) * CHUNK_SIZE_M)
	var focus_xz := Vector2(_focus_pos.x, _focus_pos.z)
	var to_tile_xz: Vector2 = tile_center_xz - focus_xz
	var frustum_w: float = 1.0
	if distance_m <= FOCUS_BAND_RADIUS_M:
		frustum_w = 1.65
	elif to_tile_xz.length_squared() > 1.0 and view_forward != Vector2.ZERO:
		var dot_val: float = view_forward.dot(to_tile_xz.normalized())
		if dot_val >= cos_cone:
			frustum_w = 1.45
		elif dot_val < 0.0:
			frustum_w = 0.55

	var band_boost: float = 1.0
	if distance_m <= FOCUS_BAND_RADIUS_M:
		band_boost = 2.0
	elif distance_m <= NEAR_BAND_RADIUS_M:
		band_boost = 1.35

	rec["priority"] = e_px * context_mult * frustum_w * band_boost
	rec["e_px"] = e_px
	rec["frustum_weight"] = frustum_w

	var pclass: int = PRIORITY_BACKGROUND_PREWARM
	if distance_m <= FOCUS_BAND_RADIUS_M or (distance_m <= 20.0 and (bool(rec.get("is_hero", false)) or bool(rec.get("is_seating", false)))):
		pclass = PRIORITY_NEAR_PLAYER_INTERACTION
	elif frustum_w >= 1.2 and distance_m <= NEAR_BAND_RADIUS_M:
		pclass = PRIORITY_VISIBLE_FOREGROUND
	elif frustum_w >= 1.0 and (bool(rec.get("is_hero", false)) or bool(rec.get("is_seating", false)) or bool(rec.get("is_road", false)) or bool(rec.get("is_shore", false))):
		pclass = PRIORITY_VISIBLE_FOREGROUND
	rec["priority_class"] = pclass
	rec["priority_class_name"] = StreamingGovernorScript.get_priority_name(pclass)
	rec["estimated_cost_ms"] = _default_candidate_cost_ms
