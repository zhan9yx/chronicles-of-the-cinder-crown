extends SceneTree

## V5-06 headless acceptance: residual decomposition of `seed_terrain_streamer.gd`
## (4,676 -> <= 3,000 lines) into single-owner `terrain_services/v5_*.gd` modules.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/v5_06/headless_v5_06_terrain_split.gd

const STREAMER_PATH: String = "res://scripts/seed_terrain_streamer.gd"
const SERVICES_DIR: String = "res://scripts/terrain_services/"
const GOLDEN_NO_CATALOG_DIR: String = "res://assets/__v5_06_no_catalog__"
const MAX_STREAMER_LINES: int = 3000

const COORDINATOR_SCRIPT = preload("res://scripts/terrain_services/terrain_streaming_coordinator.gd")
const V5_RESIDENT_STORE = preload("res://scripts/terrain_services/v5_terrain_resident_store.gd")
const V5_HABITAT_CTRL = preload("res://scripts/terrain_services/v5_habitat_stream_controller.gd")
const V5_REFINEMENT_CTRL = preload("res://scripts/terrain_services/v5_refinement_coordinator.gd")
const V5_READINESS_TRACKER = preload("res://scripts/terrain_services/v5_visual_readiness_tracker.gd")
const V5_LEGACY_SVC = preload("res://scripts/terrain_services/v5_legacy_terrain_service.gd")

const TEST_SEED: int = 20261224
const TEST_TIER: String = "Low"
const TRAVEL_PATH: Array[Vector3] = [
	Vector3(-312.0, 34.0, -520.0),
	Vector3(-280.0, 34.0, -520.0),
	Vector3(-120.0, 30.0, -560.0),
	Vector3(600.0, 20.0, -900.0),
	Vector3(-312.0, 34.0, -520.0),
]

var _checks: int = 0
var _failures: Array[String] = []
var _sections: Dictionary = {}


func _initialize() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	await _section("line_budget", _test_line_budget)
	await _section("single_owner_state_keys", _test_single_owner_state_keys)
	await _section("zero_duplicate_state_forwarding", _test_zero_duplicate_state_forwarding)
	await _section("acyclic_preloads", _test_acyclic_preloads)
	await _section("legacy_parity_and_edits", _test_legacy_parity_and_edits)
	await _section("relief_v5_v6_parity", _test_relief_v5_v6_parity)
	await _section("teardown_and_rid_stability", _test_teardown_and_rid_stability)
	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	_check(orphan_delta == 0, "global orphan node delta must be 0 (got %d)" % orphan_delta)
	if _failures.is_empty():
		print("PASS V5-06 terrain split | checks=%d | sections=%s | orphan_delta=%d" % [
			_checks, JSON.stringify(_sections), orphan_delta
		])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: %s" % f)
		print("FAIL V5-06 terrain split | checks=%d | failures=%d" % [_checks, _failures.size()])
		quit(1)


func _section(sec_name: String, fn: Callable) -> void:
	var c0: int = _checks
	var f0: int = _failures.size()
	await fn.call()
	var total: int = _checks - c0
	var failed: int = _failures.size() - f0
	_sections[sec_name] = "%d/%d" % [total - failed, total]


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


static func _sha_variant(v: Variant) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(var_to_bytes(v))
	return ctx.finish().hex_encode()


func _new_streamer(catalog_dir: String = GOLDEN_NO_CATALOG_DIR) -> Node3D:
	var script: GDScript = load(STREAMER_PATH) as GDScript
	var s: Node3D = script.new() as Node3D
	s.name = "V506Streamer"
	if not catalog_dir.is_empty():
		s.call("set_catalog_dir", catalog_dir)
	root.add_child(s)
	return s


func _free_streamer(s: Node3D) -> void:
	if s == null or not is_instance_valid(s):
		return
	s.call("clear_terrain")
	root.remove_child(s)
	s.free()


# ------------------------------------------------------------------------------
# 1. Line Budget
# ------------------------------------------------------------------------------

func _test_line_budget() -> void:
	var src: String = FileAccess.get_file_as_string(STREAMER_PATH)
	_check(not src.is_empty(), "seed_terrain_streamer.gd must be readable")
	var line_count: int = src.split("\n").size()
	if src.ends_with("\n"):
		line_count -= 1
	_check(line_count <= MAX_STREAMER_LINES, "seed_terrain_streamer.gd must be <= %d lines (got %d)" % [MAX_STREAMER_LINES, line_count])
	_check(line_count > 500, "seed_terrain_streamer.gd must remain a valid composition adapter (got %d lines)" % line_count)


# ------------------------------------------------------------------------------
# 2. Single-Owner State Keys Across All 13 Terrain Services
# ------------------------------------------------------------------------------

func _test_single_owner_state_keys() -> void:
	var all_owners: Dictionary = {}
	var dup_keys: Array[String] = []

	# 8 canonical coordinator services
	var coord: RefCounted = COORDINATOR_SCRIPT.new()
	var coord_services: Array = [
		coord.get("demand_planner"),
		coord.get("job_dispatcher"),
		coord.get("resident_cache"),
		coord.get("mesh_uploader"),
		coord.get("collision_service"),
		coord.get("surface_patch_streamer"),
		coord.get("horizon_coordinator"),
		coord.get("diagnostics"),
	]
	for svc: Variant in coord_services:
		var sid: String = String(svc.call("get_service_id"))
		var keys: PackedStringArray = svc.call("get_state_owner_keys") as PackedStringArray
		_check(keys.size() > 0, "coordinator service '%s' must declare state_owner_keys" % sid)
		for k: String in keys:
			if all_owners.has(k):
				dup_keys.append("%s (%s vs %s)" % [k, str(all_owners[k]), sid])
			else:
				all_owners[k] = sid

	# 5 V5-06 single-owner services
	var v5_specs: Array = [
		["v5_terrain_resident_store", V5_RESIDENT_STORE.get_state_owner_keys()],
		["v5_habitat_stream_controller", V5_HABITAT_CTRL.get_state_owner_keys()],
		["v5_refinement_coordinator", V5_REFINEMENT_CTRL.get_state_owner_keys()],
		["v5_visual_readiness_tracker", V5_READINESS_TRACKER.get_state_owner_keys()],
		["v5_legacy_terrain_service", V5_LEGACY_SVC.get_state_owner_keys()],
	]
	var v5_expected_count: int = 0
	for spec: Array in v5_specs:
		var sid: String = str(spec[0])
		var keys: PackedStringArray = spec[1] as PackedStringArray
		_check(keys.size() > 0, "V5-06 service '%s' must declare state_owner_keys" % sid)
		v5_expected_count += keys.size()
		for k: String in keys:
			if all_owners.has(k):
				dup_keys.append("%s (%s vs %s)" % [k, str(all_owners[k]), sid])
			else:
				all_owners[k] = sid

	_check(dup_keys.is_empty(), "zero duplicate state_owner_keys across all 13 terrain services (dups=%s)" % str(dup_keys))

	var s: Node3D = _new_streamer()
	var reported: Dictionary = s.call("get_v5_service_state_owners") as Dictionary
	_check(reported.size() == v5_expected_count, "SeedTerrainStreamer.get_v5_service_state_owners reports every V5 key (%d vs %d)" % [reported.size(), v5_expected_count])
	_free_streamer(s)


# ------------------------------------------------------------------------------
# 3. Zero Duplicate Mutable State Ownership (Forwarding Property Reference Identity)
# ------------------------------------------------------------------------------

func _test_zero_duplicate_state_forwarding() -> void:
	var s: Node3D = _new_streamer()
	var store: RefCounted = s.get("_resident_store") as RefCounted
	var hab: RefCounted = s.get("_habitat_ctrl") as RefCounted
	var rd: RefCounted = s.get("_readiness_tracker") as RefCounted
	var leg: RefCounted = s.get("_legacy_svc") as RefCounted

	# Dictionary/Array reference identity checks (mutation through streamer hits exact service backing store)
	(s.get("_v5_resident_tiles") as Dictionary)["__probe__"] = true
	_check((store.get("resident_tiles") as Dictionary).has("__probe__"), "_v5_resident_tiles aliases _resident_store.resident_tiles without copy")
	(store.get("resident_tiles") as Dictionary).erase("__probe__")
	_check(not (s.get("_v5_resident_tiles") as Dictionary).has("__probe__"), "erasing from _resident_store.resident_tiles reflects immediately")

	(s.get("_v5_loaded_habitat_keys") as Dictionary)["__hab__"] = Vector2i.ZERO
	_check((hab.get("loaded_habitat_keys") as Dictionary).has("__hab__"), "_v5_loaded_habitat_keys aliases _habitat_ctrl.loaded_habitat_keys")
	(hab.get("loaded_habitat_keys") as Dictionary).erase("__hab__")

	(s.get("_v5_dirty_habitat_keys") as Dictionary)["__dirty__"] = true
	_check((hab.get("dirty_habitat_keys") as Dictionary).has("__dirty__"), "_v5_dirty_habitat_keys aliases _habitat_ctrl.dirty_habitat_keys")
	(hab.get("dirty_habitat_keys") as Dictionary).erase("__dirty__")

	(s.get("visual_work_stage_usec") as Dictionary)["__stage__"] = 123
	_check(int((rd.get("visual_work_stage_usec") as Dictionary).get("__stage__", 0)) == 123, "visual_work_stage_usec aliases _readiness_tracker.visual_work_stage_usec")
	(rd.get("visual_work_stage_usec") as Dictionary).erase("__stage__")

	# Scalar setter/getter forwarding checks
	s.set("_v5_max_habitat_per_call", 7)
	_check(int(hab.get("max_habitat_per_call")) == 7, "_v5_max_habitat_per_call setter updates _habitat_ctrl directly")
	s.set("profile_visual_work", true)
	_check(bool(rd.get("profile_visual_work")), "profile_visual_work setter updates _readiness_tracker directly")
	s.set("_v5_last_habitat_focus_pos", Vector3(11.0, 22.0, 33.0))
	_check((hab.get("last_habitat_focus_pos") as Vector3) == Vector3(11.0, 22.0, 33.0), "_v5_last_habitat_focus_pos setter updates _habitat_ctrl directly")

	# Legacy service backing identity
	(s.get("_capital_masks") as Array).append({"id": "__probe_mask__"})
	_check((leg.get("capital_masks") as Array).size() == 1, "_capital_masks aliases _legacy_svc.capital_masks")
	(leg.get("capital_masks") as Array).clear()

	_free_streamer(s)


# ------------------------------------------------------------------------------
# 4. Zero Circular preload() Dependencies
# ------------------------------------------------------------------------------

func _test_acyclic_preloads() -> void:
	var files: Array[String] = [STREAMER_PATH]
	var dir: DirAccess = DirAccess.open(SERVICES_DIR)
	_check(dir != null, "terrain_services directory must open cleanly")
	if dir != null:
		dir.list_dir_begin()
		var fname: String = dir.get_next()
		while not fname.is_empty():
			if not dir.current_is_dir() and fname.ends_with(".gd"):
				files.append(SERVICES_DIR + fname)
			fname = dir.get_next()
		dir.list_dir_end()

	var re := RegEx.new()
	re.compile("preload\\(\"([^\"]+)\"\\)")
	var graph: Dictionary = {}
	var reverse_streamer_refs: Array[String] = []
	for fpath: String in files:
		var text: String = FileAccess.get_file_as_string(fpath)
		var deps: Array[String] = []
		for m: RegExMatch in re.search_all(text):
			var target: String = m.get_string(1)
			deps.append(target)
			if fpath != STREAMER_PATH and target == STREAMER_PATH:
				reverse_streamer_refs.append(fpath)
		graph[fpath] = deps

	_check(reverse_streamer_refs.is_empty(), "no terrain_services/*.gd may preload seed_terrain_streamer.gd (found=%s)" % str(reverse_streamer_refs))

	# DFS cycle check across the entire preload graph
	var color: Dictionary = {} # 0=unvisited, 1=visiting, 2=done
	var cycles: Array[String] = []
	for node_path: String in graph.keys():
		if int(color.get(node_path, 0)) == 0:
			_dfs_preload(node_path, graph, color, [], cycles)
	_check(cycles.is_empty(), "zero circular preload() dependencies in terrain streamer & services (cycles=%s)" % str(cycles))


func _dfs_preload(u: String, graph: Dictionary, color: Dictionary, stack: Array[String], cycles: Array[String]) -> void:
	color[u] = 1
	stack.append(u)
	for v: String in (graph.get(u, []) as Array):
		if not graph.has(v):
			continue
		var c: int = int(color.get(v, 0))
		if c == 1:
			cycles.append("%s -> %s" % [u, v])
		elif c == 0:
			_dfs_preload(v, graph, color, stack, cycles)
	stack.pop_back()
	color[u] = 2


# ------------------------------------------------------------------------------
# 5. Deterministic Legacy Travel, Collision & Edit Persistence Parity
# ------------------------------------------------------------------------------

func _run_legacy_digest(s: Node3D) -> Dictionary:
	s.call("init_terrain", TEST_SEED, [], TEST_TIER)
	for p: Vector3 in TRAVEL_PATH:
		s.call("update_around", p, TEST_TIER)
	var edit_res: Dictionary = s.call("apply_terrain_edit", Vector3(-312.0, 34.0, -520.0), 8.0, -2.5) as Dictionary
	var edits_json: String = str(s.call("serialize_edits_json"))
	var restored_ok: bool = bool(s.call("restore_edits_json", edits_json))
	var chunks: Dictionary = s.get("_chunks") as Dictionary
	var keys: Array = chunks.keys()
	keys.sort()
	var col_digests: Array = []
	for k_v: Variant in keys:
		var rec: Dictionary = chunks[k_v] as Dictionary
		col_digests.append([
			str(k_v),
			bool(rec.get("has_physics", false)),
			int(rec.get("triangle_count", 0)),
			_sha_variant(rec.get("collider_faces", PackedVector3Array())),
		])
	var sample: Dictionary = s.call("sample_biome_and_height", Vector3(-312.0, 34.0, -520.0)) as Dictionary
	return {
		"edit_ok": bool(edit_res.get("ok", false)),
		"restored_ok": restored_ok,
		"keys_sha": _sha_variant(keys),
		"col_sha": _sha_variant(col_digests),
		"edits_sha": _sha_variant(edits_json),
		"sample_h": snappedf(float(sample.get("height_m", 0.0)), 0.0001),
		"chunk_count": keys.size(),
	}


func _test_legacy_parity_and_edits() -> void:
	var a: Node3D = _new_streamer()
	var ra: Dictionary = _run_legacy_digest(a)
	_free_streamer(a)
	var b: Node3D = _new_streamer()
	var rb: Dictionary = _run_legacy_digest(b)
	_free_streamer(b)
	_check(bool(ra["edit_ok"]) and bool(ra["restored_ok"]), "legacy edit apply + JSON restore succeeds through V5LegacyTerrainService")
	_check(int(ra["chunk_count"]) > 0, "legacy resident set is non-empty")
	_check(ra == rb, "two independent streamers produce identical legacy resident sets, collisions, edits and height samples")


# ------------------------------------------------------------------------------
# 6. Relief v5/v6 Resident Set, Collision Readiness & Readiness Determinism
# ------------------------------------------------------------------------------

func _run_relief_digest() -> Dictionary:
	var stage := Node3D.new()
	stage.name = "V506ReliefStage"
	root.add_child(stage)
	var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	stage.add_child(wg)
	var s: Node3D = (load(STREAMER_PATH) as GDScript).new() as Node3D
	stage.add_child(s)
	var cfg: Dictionary = s.call("configure_relief_v5", wg, {}, null, null, null, {
		"seed": 314159,
		"quality_tier": "Low",
		"max_habitat_tiles_per_frame": 0,
	}) as Dictionary
	var spawn := Vector3(-312.0, 60.0, -520.0)
	s.call("request_visual_focus", Transform3D(Basis.IDENTITY, spawn), 70.0, Vector2i(1280, 720))
	for _i: int in range(60):
		s.call("pump_visual_work", 4.0)
	var res_tiles: Dictionary = s.get("_v5_resident_tiles") as Dictionary
	var keys: Array = res_tiles.keys()
	keys.sort()
	var tile_sig: Array = []
	for k_v: Variant in keys:
		var rec: Dictionary = res_tiles[k_v] as Dictionary
		tile_sig.append([str(k_v), int(rec.get("lod", -1)), int(rec.get("triangle_count", 0)), int(rec.get("collider_triangle_count", 0)), str(rec.get("digest", ""))])
	var ready_col: bool = bool(s.call("is_terrain_collision_ready", spawn))
	var stats: Dictionary = s.call("get_relief_streaming_stats") as Dictionary
	var v6_stats: Dictionary = s.call("get_v6_streaming_stats") as Dictionary
	var readiness: Dictionary = s.call("get_visual_readiness") as Dictionary
	s.call("clear_terrain")
	root.remove_child(stage)
	stage.free()
	return {
		"ok": bool(cfg.get("ok", false)),
		"ready_col": ready_col,
		"loaded_tiles": int(stats.get("loaded_tiles", 0)),
		"underfoot_missing": int(stats.get("underfoot_missing_count", -1)),
		"has_v6_keys": v6_stats.has("cached_meshes") and v6_stats.has("handover_count"),
		"readiness_ok": readiness.has("base_requests") and readiness.has("collision_handoff") and readiness.has("foliage_stability") and readiness.has("horizon_stability"),
		"tiles_sha": _sha_variant(tile_sig),
	}


func _test_relief_v5_v6_parity() -> void:
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		print("SKIP relief_v5_v6_parity: SeedWorldGenNode not loaded")
		return
	var r1: Dictionary = _run_relief_digest()
	var r2: Dictionary = _run_relief_digest()
	_check(bool(r1["ok"]), "relief v5 configures cleanly")
	_check(bool(r1["ready_col"]), "underfoot collision is ready after relief pumps")
	_check(int(r1["loaded_tiles"]) > 0, "relief resident set is populated (tiles=%d)" % int(r1["loaded_tiles"]))
	_check(int(r1["underfoot_missing"]) == 0, "zero underfoot missing frames")
	_check(bool(r1["has_v6_keys"]), "v6 streaming stats report cache and handover telemetry")
	_check(bool(r1["readiness_ok"]), "visual readiness reports all required categories")
	_check(r1["tiles_sha"] == r2["tiles_sha"], "two independent relief streamers converge to bit-identical resident sets and tile digests")


# ------------------------------------------------------------------------------
# 7. Zero Orphan & RID Stability Across Repeated Teardown Cycles
# ------------------------------------------------------------------------------

func _test_teardown_and_rid_stability() -> void:
	var snapshots: Array = []
	for cycle: int in range(3):
		var s: Node3D = _new_streamer()
		s.call("init_terrain", TEST_SEED + cycle, [], TEST_TIER)
		s.call("update_around", Vector3(-200.0, 30.0, -520.0), TEST_TIER)
		_free_streamer(s)
		await process_frame
		await process_frame
		snapshots.append([
			int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT)),
		])
	var s1: Array = snapshots[1] as Array
	var s2: Array = snapshots[2] as Array
	_check(int(s2[0]) == int(s1[0]), "orphan node count stable across cycles (%d vs %d)" % [int(s1[0]), int(s2[0])])
	_check(int(s2[1]) == int(s1[1]), "node count stable across cycles (%d vs %d)" % [int(s1[1]), int(s2[1])])
	_check(int(s2[2]) == int(s1[2]), "object count stable across cycles (%d vs %d)" % [int(s1[2]), int(s2[2])])
	_check(int(s2[3]) == int(s1[3]), "resource/RID count stable across cycles (%d vs %d)" % [int(s1[3]), int(s2[3])])
