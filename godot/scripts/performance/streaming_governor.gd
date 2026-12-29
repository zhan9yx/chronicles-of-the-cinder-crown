class_name SeedStreamingGovernor
extends RefCounted

## M4-02: Deterministic Per-Frame CPU Budget, Adaptive Load Throttling & Priority Governor.
##
## Coordinates refinement, LOD bias, and threaded asset hydration without EVER altering:
## - authoritative terrain heights
## - collision meshes / collider shapes
## - placement seeds
## - simulation ticks
## - save checksums
##
## Priority Hierarchy (strictly ordered):
##   0: PRIORITY_NEAR_PLAYER_INTERACTION (underfoot, 0-12m focus, active interaction)
##   1: PRIORITY_VISIBLE_FOREGROUND      (in-frustum near-field 12-40m terrain/props/NPCs)
##   2: PRIORITY_BACKGROUND_PREWARM      (off-frustum or outer prewarm / prefetch)
##
## Pure `RefCounted`: allocates 0 Nodes and 0 RIDs.

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")

const SCHEMA_VERSION: String = "seed_streaming_governor_m4_02_v1"

const PRIORITY_NEAR_PLAYER_INTERACTION: int = 0
const PRIORITY_VISIBLE_FOREGROUND: int = 1
const PRIORITY_BACKGROUND_PREWARM: int = 2

const PRIORITY_NAMES: Dictionary = {
	PRIORITY_NEAR_PLAYER_INTERACTION: "near_player_interaction",
	PRIORITY_VISIBLE_FOREGROUND: "visible_foreground",
	PRIORITY_BACKGROUND_PREWARM: "background_prewarm",
}

const THROTTLE_NONE: int = 0
const THROTTLE_SOFT: int = 1
const THROTTLE_HARD: int = 2

const THROTTLE_NAMES: Dictionary = {
	THROTTLE_NONE: "none",
	THROTTLE_SOFT: "soft",
	THROTTLE_HARD: "hard",
}

const RECOVERY_HYSTERESIS_FRAMES: int = 6
const NEAR_PLAYER_RESERVE_FLOOR_MS: float = 0.50
const MIN_COMMITS_PER_FRAME: int = 1

## Structural and gameplay determinism guarantees that MUST remain 100% invariant
## across Low / Medium / High / Ultra quality presets and under all throttle states.
const DETERMINISM_INVARIANTS: Dictionary = {
	"terrain_heights_invariant": true,
	"collision_meshes_invariant": true,
	"placement_seeds_invariant": true,
	"simulation_ticks_invariant": true,
	"save_checksums_invariant": true,
}

const TIER_THREADED_CONCURRENCY: Dictionary = {
	"Low": 2,
	"Medium": 3,
	"High": 4,
	"Ultra": 6,
}

var _quality_tier: String = "High"
var _throttle_level: int = THROTTLE_NONE
var _healthy_streak: int = 0
var _frame_index: int = 0

# Active per-frame CPU budget window
var _frame_budget_active: bool = false
var _frame_start_usec: int = 0
var _frame_base_budget_ms: float = 2.0
var _frame_effective_budget_ms: float = 2.0
var _frame_spent_ms: float = 0.0
var _frame_spent_by_priority: Dictionary = {0: 0.0, 1: 0.0, 2: 0.0}
var _frame_deferred_count: int = 0
var _total_budget_enforcements: int = 0
var _total_tasks_dispatched: int = 0
var _total_tasks_deferred: int = 0

# Generalized deterministic priority task queue (task_id -> Dictionary)
var _queued_tasks: Dictionary = {}
var _enqueue_seq: int = 0

# Native ResourceLoader.load_threaded_request bounded hydration tracker
var _threaded_inflight: Dictionary = {} # path -> Dictionary
var _threaded_pending: Array[Dictionary] = []
var _threaded_completed_count: int = 0
var _threaded_failed_count: int = 0


func configure(tier: String = "High", base_cpu_budget_ms: float = -1.0) -> void:
	clear()
	_quality_tier = QualityProfileScript.normalize_quality_tier(tier)
	if base_cpu_budget_ms > 0.0:
		_frame_base_budget_ms = clampf(base_cpu_budget_ms, 0.25, 16.0)
	else:
		var tb: Dictionary = PassBudgetModelScript.get_tier_budget(_quality_tier)
		_frame_base_budget_ms = float(tb["refinement_cpu_budget_ms"])
	_frame_effective_budget_ms = _frame_base_budget_ms


func clear() -> void:
	_quality_tier = "High"
	_throttle_level = THROTTLE_NONE
	_healthy_streak = 0
	_frame_index = 0
	_frame_budget_active = false
	_frame_start_usec = 0
	_frame_base_budget_ms = 2.0
	_frame_effective_budget_ms = 2.0
	_frame_spent_ms = 0.0
	_frame_spent_by_priority = {0: 0.0, 1: 0.0, 2: 0.0}
	_frame_deferred_count = 0
	_total_budget_enforcements = 0
	_total_tasks_dispatched = 0
	_total_tasks_deferred = 0
	_queued_tasks.clear()
	_enqueue_seq = 0
	_threaded_inflight.clear()
	_threaded_pending.clear()
	_threaded_completed_count = 0
	_threaded_failed_count = 0


func set_quality_tier(tier: String) -> String:
	_quality_tier = QualityProfileScript.normalize_quality_tier(tier)
	var tb: Dictionary = PassBudgetModelScript.get_tier_budget(_quality_tier)
	_frame_base_budget_ms = float(tb["refinement_cpu_budget_ms"])
	return _quality_tier


func get_quality_tier() -> String:
	return _quality_tier


func get_throttle_level() -> int:
	return _throttle_level


func get_throttle_name() -> String:
	return str(THROTTLE_NAMES.get(_throttle_level, "none"))


static func get_priority_name(priority_class: int) -> String:
	return str(PRIORITY_NAMES.get(priority_class, "background_prewarm"))


static func get_determinism_invariants() -> Dictionary:
	return DETERMINISM_INVARIANTS.duplicate(true)


## Adaptive throttling evaluation from strictly separate CPU and GPU frame timings.
## NEVER sums CPU + GPU; NEVER alters simulation or placement determinism.
func observe_frame_load(cpu_frame_ms: float, gpu_frame_ms: Variant = "unknown") -> Dictionary:
	_frame_index += 1
	var tb: Dictionary = PassBudgetModelScript.get_tier_budget(_quality_tier)
	var cpu_limit: float = float(tb["cpu_process_p95_target_ms"])
	var frame_p95_limit: float = float(tb["frame_p95_target_ms"])
	var steady_p99_limit: float = float(tb["steady_p99_target_ms"])

	var pipelined: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(cpu_frame_ms, gpu_frame_ms)
	var eff_ms: float = float(pipelined["effective_frame_ms"])
	var safe_cpu: float = float(pipelined["cpu_ms"])
	var gpu_known: bool = bool(pipelined["gpu_known"])
	var safe_gpu: float = float(pipelined["gpu_ms"]) if gpu_known else 0.0

	var trigger_hard: bool = (
		eff_ms > 33.0
		or safe_cpu > cpu_limit * 1.15
		or (gpu_known and safe_gpu > steady_p99_limit)
	)
	var trigger_soft: bool = (
		eff_ms > frame_p95_limit
		or safe_cpu > cpu_limit * 0.78
		or (gpu_known and safe_gpu > frame_p95_limit)
	)

	if trigger_hard:
		_throttle_level = THROTTLE_HARD
		_healthy_streak = 0
	elif trigger_soft:
		if _throttle_level < THROTTLE_SOFT:
			_throttle_level = THROTTLE_SOFT
		_healthy_streak = 0
	else:
		if _throttle_level > THROTTLE_NONE:
			_healthy_streak += 1
			if _healthy_streak >= RECOVERY_HYSTERESIS_FRAMES:
				_throttle_level = maxi(THROTTLE_NONE, _throttle_level - 1)
				_healthy_streak = 0
		else:
			_healthy_streak = 0

	return get_throttle_state()


func get_throttle_state() -> Dictionary:
	var budget_scale: float = 1.0
	var lod_bias_scale: float = 1.0
	var allow_foreground: bool = true
	var allow_prewarm: bool = true
	var base_conc: int = int(TIER_THREADED_CONCURRENCY.get(_quality_tier, 4))
	var max_conc: int = base_conc
	var max_promotions: int = 2

	if _throttle_level == THROTTLE_SOFT:
		budget_scale = 0.55
		lod_bias_scale = 0.85
		allow_foreground = true
		allow_prewarm = false
		max_conc = maxi(1, base_conc / 2)
		max_promotions = 1
	elif _throttle_level == THROTTLE_HARD:
		budget_scale = 0.30
		lod_bias_scale = 0.65
		allow_foreground = false
		allow_prewarm = false
		max_conc = 1
		max_promotions = 1

	var eff_budget_ms: float = maxf(NEAR_PLAYER_RESERVE_FLOOR_MS, _frame_base_budget_ms * budget_scale)
	return {
		"schema_version": SCHEMA_VERSION,
		"quality_tier": _quality_tier,
		"throttle_level": _throttle_level,
		"throttle_name": get_throttle_name(),
		"healthy_streak": _healthy_streak,
		"base_cpu_budget_ms": snappedf(_frame_base_budget_ms, 0.001),
		"effective_cpu_budget_ms": snappedf(eff_budget_ms, 0.001),
		"budget_scale": budget_scale,
		"visual_lod_bias_scale": lod_bias_scale,
		"allow_near_player": true,
		"allow_visible_foreground": allow_foreground,
		"allow_background_prewarm": allow_prewarm,
		"max_promotions_per_frame": max_promotions,
		"min_commits_per_frame": MIN_COMMITS_PER_FRAME,
		"max_threaded_loads": max_conc,
		"determinism_invariants": DETERMINISM_INVARIANTS.duplicate(true),
	}


func get_min_commits_per_frame() -> int:
	return MIN_COMMITS_PER_FRAME


## Forward-progress commit floor: even under THROTTLE_HARD, callers committing
## already-built ready packets are guaranteed at least MIN_COMMITS_PER_FRAME (>= 1)
## commit per frame so bounded streaming queues can never deadlock. Subsequent commits
## on the same frame still strictly obey the throttle-scaled effective CPU budget.
func can_commit_ready_unit(committed_this_frame: int, estimated_ms: float = 0.0) -> bool:
	if committed_this_frame < MIN_COMMITS_PER_FRAME:
		return true
	if not _frame_budget_active:
		return true
	var safe_est: float = maxf(0.0, estimated_ms)
	return (_frame_spent_ms + safe_est) <= (_frame_effective_budget_ms + 0.0001)


func is_priority_allowed_under_throttle(priority_class: int) -> bool:
	if priority_class <= PRIORITY_NEAR_PLAYER_INTERACTION:
		return true
	if priority_class == PRIORITY_VISIBLE_FOREGROUND:
		return _throttle_level < THROTTLE_HARD
	return _throttle_level == THROTTLE_NONE


## Starts a deterministic per-frame CPU budget enforcement window.
func begin_frame(override_budget_ms: float = -1.0) -> Dictionary:
	var state: Dictionary = get_throttle_state()
	var target_ms: float = float(state["effective_cpu_budget_ms"])
	if override_budget_ms > 0.0:
		target_ms = maxf(NEAR_PLAYER_RESERVE_FLOOR_MS, override_budget_ms * float(state["budget_scale"]))
	_frame_budget_active = true
	_frame_start_usec = Time.get_ticks_usec()
	_frame_effective_budget_ms = target_ms
	_frame_spent_ms = 0.0
	_frame_spent_by_priority = {0: 0.0, 1: 0.0, 2: 0.0}
	_frame_deferred_count = 0
	return get_frame_budget_status()


func get_remaining_budget_ms() -> float:
	if not _frame_budget_active:
		return float(get_throttle_state()["effective_cpu_budget_ms"])
	return maxf(0.0, _frame_effective_budget_ms - _frame_spent_ms)


func can_spend(priority_class: int, estimated_ms: float = 0.0) -> bool:
	if not is_priority_allowed_under_throttle(priority_class):
		return false
	if not _frame_budget_active:
		return true
	var safe_est: float = maxf(0.0, estimated_ms)
	# Always guarantee at least one near-player interaction unit if nothing was spent yet.
	if priority_class <= PRIORITY_NEAR_PLAYER_INTERACTION and _frame_spent_ms <= 0.0001:
		return true
	return (_frame_spent_ms + safe_est) <= (_frame_effective_budget_ms + 0.0001)


func record_spend(priority_class: int, spent_ms: float) -> void:
	var safe_ms: float = maxf(0.0, spent_ms) if is_finite(spent_ms) else 0.0
	var pkey: int = clampi(priority_class, PRIORITY_NEAR_PLAYER_INTERACTION, PRIORITY_BACKGROUND_PREWARM)
	_frame_spent_ms += safe_ms
	_frame_spent_by_priority[pkey] = float(_frame_spent_by_priority.get(pkey, 0.0)) + safe_ms
	_total_tasks_dispatched += 1


func record_deferred() -> void:
	_frame_deferred_count += 1
	_total_tasks_deferred += 1
	_total_budget_enforcements += 1


func get_frame_budget_status() -> Dictionary:
	var wall_ms: float = 0.0
	if _frame_budget_active and _frame_start_usec > 0:
		wall_ms = float(maxi(0, Time.get_ticks_usec() - _frame_start_usec)) / 1000.0
	return {
		"active": _frame_budget_active,
		"quality_tier": _quality_tier,
		"throttle_level": _throttle_level,
		"throttle_name": get_throttle_name(),
		"effective_budget_ms": snappedf(_frame_effective_budget_ms, 0.001),
		"min_commits_per_frame": MIN_COMMITS_PER_FRAME,
		"spent_ms": snappedf(_frame_spent_ms, 0.001),
		"remaining_ms": snappedf(get_remaining_budget_ms(), 0.001),
		"wall_elapsed_ms": snappedf(wall_ms, 0.001),
		"spent_by_priority_ms": {
			"near_player_interaction": snappedf(float(_frame_spent_by_priority.get(0, 0.0)), 0.001),
			"visible_foreground": snappedf(float(_frame_spent_by_priority.get(1, 0.0)), 0.001),
			"background_prewarm": snappedf(float(_frame_spent_by_priority.get(2, 0.0)), 0.001),
		},
		"deferred_this_frame": _frame_deferred_count,
		"queued_tasks": _queued_tasks.size(),
		"threaded_inflight": _threaded_inflight.size(),
		"threaded_pending": _threaded_pending.size(),
		"total_budget_enforcements": _total_budget_enforcements,
		"total_tasks_dispatched": _total_tasks_dispatched,
		"total_tasks_deferred": _total_tasks_deferred,
	}


# ============================================================================
# Generalized Priority Work Queue (Near-Player > Foreground > Prewarm)
# ============================================================================

func enqueue_task(task: Dictionary) -> bool:
	var task_id: String = str(task.get("id", "")).strip_edges()
	if task_id.is_empty():
		return false
	_enqueue_seq += 1
	var pclass: int = clampi(
		int(task.get("priority_class", PRIORITY_VISIBLE_FOREGROUND)),
		PRIORITY_NEAR_PLAYER_INTERACTION,
		PRIORITY_BACKGROUND_PREWARM
	)
	var rec: Dictionary = task.duplicate(true)
	rec["id"] = task_id
	rec["priority_class"] = pclass
	rec["priority_name"] = get_priority_name(pclass)
	rec["score"] = float(task.get("score", 0.0))
	rec["distance_m"] = maxf(0.0, float(task.get("distance_m", 0.0)))
	rec["estimated_ms"] = maxf(0.05, float(task.get("estimated_ms", 0.25)))
	rec["subsystem"] = str(task.get("subsystem", "terrain_chunk_upload"))
	rec["seq"] = _enqueue_seq
	_queued_tasks[task_id] = rec
	return true


func dequeue_runnable_tasks(max_tasks: int = 16) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if _queued_tasks.is_empty():
		return out

	var sorted_list: Array[Dictionary] = []
	for k_v: Variant in _queued_tasks.keys():
		sorted_list.append(_queued_tasks[k_v] as Dictionary)

	sorted_list.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a["priority_class"])
		var pb: int = int(b["priority_class"])
		if pa != pb:
			return pa < pb
		var sa: float = float(a["score"])
		var sb: float = float(b["score"])
		if absf(sa - sb) > 1e-4:
			return sa > sb
		var da: float = float(a["distance_m"])
		var db: float = float(b["distance_m"])
		if absf(da - db) > 1e-4:
			return da < db
		return str(a["id"]) < str(b["id"])
	)

	var limit: int = maxi(1, max_tasks)
	for rec: Dictionary in sorted_list:
		if out.size() >= limit:
			break
		var pclass: int = int(rec["priority_class"])
		var est_ms: float = float(rec["estimated_ms"])
		if not can_spend(pclass, est_ms):
			record_deferred()
			continue
		record_spend(pclass, est_ms)
		_queued_tasks.erase(str(rec["id"]))
		out.append(rec.duplicate(true))
	return out


func get_queued_task_count() -> int:
	return _queued_tasks.size()


# ============================================================================
# Native Godot ResourceLoader.load_threaded_request Bounded Hydration Queue
# ============================================================================

func request_threaded_hydration(
	res_path: String,
	type_hint: String = "",
	priority_class: int = PRIORITY_VISIBLE_FOREGROUND
) -> Dictionary:
	var clean_path: String = res_path.strip_edges()
	if clean_path.is_empty():
		return {"ok": false, "status": "empty_path"}
	if _threaded_inflight.has(clean_path):
		return {"ok": true, "status": "already_inflight", "path": clean_path}

	var pclass: int = clampi(priority_class, PRIORITY_NEAR_PLAYER_INTERACTION, PRIORITY_BACKGROUND_PREWARM)
	if not is_priority_allowed_under_throttle(pclass):
		_threaded_pending.append({"path": clean_path, "type_hint": type_hint, "priority_class": pclass})
		record_deferred()
		return {"ok": true, "status": "deferred_by_throttle", "path": clean_path}

	var max_conc: int = int(get_throttle_state()["max_threaded_loads"])
	if _threaded_inflight.size() >= max_conc:
		_threaded_pending.append({"path": clean_path, "type_hint": type_hint, "priority_class": pclass})
		return {"ok": true, "status": "queued_concurrency_cap", "path": clean_path}

	return _start_threaded_load(clean_path, type_hint, pclass)


func poll_threaded_hydration(max_completions: int = 2) -> Dictionary:
	var completed: Array[Dictionary] = []
	var failed: Array[Dictionary] = []
	var take_limit: int = maxi(1, max_completions)

	var keys: Array = _threaded_inflight.keys()
	keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for k_v: Variant in keys:
		if completed.size() >= take_limit:
			break
		var path: String = str(k_v)
		var meta: Dictionary = _threaded_inflight[path] as Dictionary
		var status: int = ResourceLoader.load_threaded_get_status(path)
		if status == ResourceLoader.THREAD_LOAD_LOADED:
			var res: Resource = ResourceLoader.load_threaded_get(path)
			_threaded_inflight.erase(path)
			_threaded_completed_count += 1
			completed.append({
				"path": path,
				"priority_class": int(meta["priority_class"]),
				"resource": res,
			})
		elif status == ResourceLoader.THREAD_LOAD_FAILED or status == ResourceLoader.THREAD_LOAD_INVALID_RESOURCE:
			_threaded_inflight.erase(path)
			_threaded_failed_count += 1
			failed.append({"path": path, "status": status})

	# Promote queued items in strict priority order when capacity opens
	_threaded_pending.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a["priority_class"])
		var pb: int = int(b["priority_class"])
		if pa != pb:
			return pa < pb
		return str(a["path"]) < str(b["path"])
	)
	var max_conc: int = int(get_throttle_state()["max_threaded_loads"])
	var still_pending: Array[Dictionary] = []
	for item: Dictionary in _threaded_pending:
		var pclass: int = int(item["priority_class"])
		if _threaded_inflight.size() < max_conc and is_priority_allowed_under_throttle(pclass):
			_start_threaded_load(str(item["path"]), str(item["type_hint"]), pclass)
		else:
			still_pending.append(item)
	_threaded_pending = still_pending

	return {
		"completed": completed,
		"failed": failed,
		"inflight_count": _threaded_inflight.size(),
		"pending_count": _threaded_pending.size(),
		"total_completed": _threaded_completed_count,
		"total_failed": _threaded_failed_count,
	}


func _start_threaded_load(path: String, type_hint: String, pclass: int) -> Dictionary:
	if not ResourceLoader.exists(path):
		_threaded_failed_count += 1
		return {"ok": false, "status": "missing_resource", "path": path}
	var err: Error = ResourceLoader.load_threaded_request(path, type_hint)
	if err != OK:
		_threaded_failed_count += 1
		return {"ok": false, "status": "threaded_request_error:%d" % int(err), "path": path}
	_threaded_inflight[path] = {
		"path": path,
		"type_hint": type_hint,
		"priority_class": pclass,
		"requested_usec": Time.get_ticks_usec(),
	}
	return {"ok": true, "status": "started", "path": path}


# ============================================================================
# Strict Determinism Invariance Digest & Verification
# ============================================================================

## Computes a canonical SHA-256 over strictly authoritative world simulation state:
## terrain heights, collision mesh digests, placement seeds, simulation ticks, and save checksums.
## Explicitly EXCLUDES quality_tier, throttle_level, visual LOD bias, and scheduling latency.
static func compute_determinism_digest(world_probe: Dictionary) -> String:
	var canonical: Dictionary = {
		"schema": "seed_determinism_invariance_m4_02_v1",
		"terrain_heights": world_probe.get("terrain_heights", []),
		"collision_mesh_digests": world_probe.get("collision_mesh_digests", []),
		"placement_seeds": world_probe.get("placement_seeds", []),
		"simulation_tick": int(world_probe.get("simulation_tick", 0)),
		"save_checksum": str(world_probe.get("save_checksum", "")),
		"invariants": DETERMINISM_INVARIANTS,
	}
	return _sha256_canonical(canonical)


static func verify_cross_tier_determinism(probes_by_label: Dictionary) -> Dictionary:
	var digests: Dictionary = {}
	var baseline_label: String = ""
	var baseline_digest: String = ""
	var mismatches: Array[String] = []

	var labels: Array = probes_by_label.keys()
	labels.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
	for lbl_v: Variant in labels:
		var lbl: String = str(lbl_v)
		var probe: Dictionary = probes_by_label[lbl_v] as Dictionary
		var d: String = compute_determinism_digest(probe)
		digests[lbl] = d
		if baseline_digest.is_empty():
			baseline_label = lbl
			baseline_digest = d
		elif d != baseline_digest:
			mismatches.append("%s!=%s" % [lbl, baseline_label])

	return {
		"ok": mismatches.is_empty() and not baseline_digest.is_empty(),
		"baseline_label": baseline_label,
		"baseline_digest": baseline_digest,
		"digests": digests,
		"mismatches": mismatches,
		"invariants": DETERMINISM_INVARIANTS.duplicate(true),
	}


static func _sha256_canonical(v: Variant) -> String:
	var encoded: String = _canonical_encode(v)
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(encoded.to_utf8_buffer())
	return ctx.finish().hex_encode()


static func _canonical_encode(v: Variant) -> String:
	if v == null:
		return "null"
	if v is bool:
		return "true" if bool(v) else "false"
	if v is int:
		return str(int(v))
	if v is float:
		var fv: float = float(v)
		if not is_finite(fv) or absf(fv) < 1e-12:
			fv = 0.0
		return "%.6f" % fv
	if v is String or v is StringName:
		return JSON.stringify(str(v))
	if v is Array:
		var parts: PackedStringArray = PackedStringArray()
		for item: Variant in (v as Array):
			parts.append(_canonical_encode(item))
		return "[" + ",".join(parts) + "]"
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var keys: Array = d.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var parts: PackedStringArray = PackedStringArray()
		for k: Variant in keys:
			parts.append("%s:%s" % [JSON.stringify(str(k)), _canonical_encode(d[k])])
		return "{" + ",".join(parts) + "}"
	return JSON.stringify(str(v))
