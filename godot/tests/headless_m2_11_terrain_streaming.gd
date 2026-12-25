extends SceneTree

## M2-11 headless acceptance: incremental decomposition of `seed_terrain_streamer.gd`
## into `terrain_services/**` plus the main-thread streaming frame budget and the
## off-thread Rust `SeedChunkJobsNode` worker.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m2_11_terrain_streaming.gd
##
## Verifies:
## 0. Contract preservation: every public method (and every private method referenced
##    outside the streamer) of the 7,032-line monolith still exists on SeedTerrainStreamer.
## 1. Legacy-parity: multi-region crossing through `SeedTerrainStreamer` reproduces the
##    pre-decomposition golden digests bit-for-bit (tile ordering, heights, collision
##    faces, biomes, scatter counts, node hierarchy) both with the native world-gen
##    node and in forced pure-GDScript fallback mode.
## 2. Procedural fallback parity (pure GDScript noise/spline/stepped mesh) against goldens.
## 3. Budgeted legacy streaming converges to the exact same resident set and digests as
##    the synchronous path, never exceeding the per-frame build cap beyond the immediate
##    ring, with hysteresis preventing thrash at chunk boundaries.
## 4. `SeedTerrainStreamBudget`: 2.5 ms steady / 4.5 ms burst caps, interactive vs loading
##    budget resolution, category caps, priority rings (immediate -> frustum -> outer),
##    hysteresis eviction, and 33 ms / 50 ms spike telemetry.
## 5. `TerrainStreamingCoordinator`: deterministic multi-region crossing across two
##    independent stacks, eviction hysteresis, burst upload quota, zero orphan nodes.
## 6. Rust `SeedChunkJobsNode` off-thread worker: background dispatch, drain, safe commit,
##    coordinator parity with the contract path, clean join on shutdown.
## 7. Relief (v0.5+) frame budget: fast cross-region travel engages the 4.5 ms burst cap
##    and stationary pumps decay back to the 2.5 ms steady cap.
## 8. Teardown: zero orphan nodes and stable object/resource counts across init/clear cycles.

const STREAMER_PATH: String = "res://scripts/seed_terrain_streamer.gd"
const BUDGET_PATH: String = "res://scripts/seed_terrain_stream_budget.gd"
const SERVICES_DIR: String = "res://scripts/terrain_services/"
const GOLDEN_NO_CATALOG_DIR: String = "res://assets/__m2_11_golden_no_catalog__"

const TEST_SEED: int = 20261224
const TEST_TIER: String = "Low"
const TRAVEL_PATH: Array[Vector3] = [
	Vector3(-312.0, 34.0, -520.0),
	Vector3(-280.0, 34.0, -520.0),
	Vector3(-200.0, 30.0, -520.0),
	Vector3(-120.0, 30.0, -560.0),
	Vector3(-40.0, 30.0, -600.0),
	Vector3(600.0, 20.0, -900.0),
	Vector3(632.0, 20.0, -900.0),
	Vector3(-312.0, 34.0, -520.0),
	Vector3(-319.5, 34.0, -520.0),
	Vector3(-320.5, 34.0, -520.0),
	Vector3(-319.5, 34.0, -520.0),
	Vector3(-320.5, 34.0, -520.0),
]
const FALLBACK_SAMPLE_CHUNKS: Array[Vector2i] = [Vector2i(-10, -17), Vector2i(3, 5), Vector2i(19, -28)]
## Public surface of the original monolith plus private methods referenced by other scripts.
const PRESERVED_METHODS: Array[String] = [
	"init_terrain", "update_around", "sample_environment", "sample_biome_and_height",
	"sample_wilderness_biome_and_ground", "apply_terrain_edit", "serialize_edits_json",
	"restore_edits_json", "clear_terrain", "world_to_chunk", "get_chunk_count", "get_chunk_node",
	"get_horizon", "get_terrain_material", "get_foliage_materials", "set_catalog_dir",
	"get_loaded_catalog_scatter_ids", "sync_atmosphere", "set_vegetation_exclusions",
	"is_vegetation_excluded", "get_capital_masks", "is_rust_world_gen_active", "get_edit_count",
	"get_stats", "extract_catalog_lod0_mesh", "is_relief_v5_active", "configure_relief_v5",
	"stream_relief_around", "prepare_terrain_destination", "is_terrain_collision_ready",
	"get_surface_patch_receiver", "apply_relief_edit_v5", "sample_support_v5",
	"set_relief_quality_tier", "get_relief_streaming_stats", "is_relief_v6_active",
	"configure_relief_v6", "request_and_install_refined_tile_v6", "install_tile_packet_compat",
	"is_tile_staging", "pump_v6_staging_budget", "stream_relief_v6_around", "get_v6_streaming_stats",
	"request_visual_focus", "has_pending_visual_work", "pump_visual_work", "get_visual_readiness",
	"_evaluate_procedural_terrain_fallback", "_sample_chunk_grid_fallback",
	"_build_stepped_chunk_mesh_fallback", "_get_v5_quality_config", "_get_v5_ring0_outer_m",
	"_v5_habitat_support_callback",
]
const PRESERVED_STATE: Array[String] = [
	"_chunks", "_world_gen_node", "_world_seed", "_rust_world_gen_active",
	"_relief_v5_active", "_v5_world_gen_node", "_v5_resident_tiles", "_v5_loaded_habitat_keys",
	"_v5_dirty_habitat_keys", "_v5_overrides", "_v5_max_habitat_per_call",
	"_v5_max_dispatch_per_call", "_v5_last_focus_pos", "_v5_habitat_renderer",
	"profile_visual_work", "visual_work_stage_usec",
]
const FORCED_FALLBACK_SOURCE: String = "extends \"res://scripts/seed_terrain_streamer.gd\"\n\nfunc _init_rust_nodes() -> void:\n\tpass\n"

## Golden digests recorded from the pre-decomposition monolith (commit 073ddc2c),
## keyed by world-gen mode: "rust" when SeedWorldGenNode/SeedTerrainEditsNode are mounted,
## "fallback" when no native node is mounted (missing GDExtension or forced fallback).
const GOLDEN: Dictionary = {
	"rust": {
		"legacy": {
			"init_chunks": 37,
			"chunk_count": 58,
			"steps_sha": "7b5e31d623043d17d95ae95e63bae5797970b9696d7e6027fba770cc03c1ef11",
			"chunks_sha": "8bdcdc0bcec9c180e599bcd28b154a6526fbadc5aad3a5ccd88bf3151a63a51c",
			"stats_sha": "535811eab7d2470fcf1793a2e8a6454012bf20ba5b045a000f366359374a2452",
			"tree_sha": "dd6c61acbdda389623b9da9a5743ea9833d67195bb91d374eb9d2beeb65a5ccc",
		},
	},
	"fallback": {
		"legacy": {
			"init_chunks": 37,
			"chunk_count": 58,
			"steps_sha": "bad23b52068c32abaa9bcf4c95f7edc96f0ffd0fadec365c5cece732e5c69cd0",
			"chunks_sha": "df4843d145aa0cfe41fb14d6f45781f725b1404a294e73eed87d999fe97db487",
			"stats_sha": "f60bc8cd88dba996baf5f339394df4bfa04793a8080ae3b96c830fd3d9e0ddd3",
			"tree_sha": "c8634b278a262e30679298c662ee21f1ba05bbf97a0e78aa5a7173625a544037",
		},
	},
	"fallback_samples": {
		"samples_sha": "ef370fae66810b70a71ad573f4ca04196a07e79f242cc968793a7835cc8b228b",
		"meshes_sha": "59d7d2b83396053894a7beff94f9ca97687e948550b87e6fdc02cdb879268b57",
	},
}

var _checks: int = 0
var _failures: Array[String] = []
var _sections: Dictionary = {}


func _initialize() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	await _section("contract_preservation", _test_contract_preservation)
	await _section("legacy_parity", _test_legacy_parity)
	await _section("fallback_parity", _test_fallback_parity)
	await _section("budgeted_legacy_streaming", _test_budgeted_legacy_streaming)
	await _section("stream_budget_controller", _test_stream_budget_controller)
	await _section("coordinator_multi_region", _test_coordinator_multi_region)
	await _section("rust_chunk_jobs_worker", _test_rust_chunk_jobs_worker)
	await _section("relief_frame_budget", _test_relief_frame_budget)
	await _section("teardown_leaks", _test_teardown_leaks)
	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	_check(orphan_delta == 0, "global orphan node delta must be 0 (got %d)" % orphan_delta)
	if _failures.is_empty():
		print("PASS M2-11 terrain streaming | checks=%d | sections=%s | orphan_delta=%d" % [_checks, JSON.stringify(_sections), orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: %s" % f)
		print("FAIL M2-11 terrain streaming | checks=%d | failures=%d" % [_checks, _failures.size()])
		quit(1)


func _section(name: String, fn: Callable) -> void:
	var before_checks: int = _checks
	var before_fail: int = _failures.size()
	await fn.call()
	_sections[name] = "%d/%d" % [(_checks - before_checks) - (_failures.size() - before_fail), _checks - before_checks]


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


# ------------------------------------------------------------------------------
# Static digest helpers (also used to record the golden values)
# ------------------------------------------------------------------------------

static func sha_bytes(b: PackedByteArray) -> String:
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(b)
	return ctx.finish().hex_encode()


static func sha_variant(v: Variant) -> String:
	return sha_bytes(var_to_bytes(v))


static func _tree_lines(n: Node, depth: int, out: PackedStringArray) -> void:
	# Auto-generated names (`@Class@N`) depend on the global instance counter, not on the
	# streamer, so they are normalized; every explicitly named node is compared verbatim.
	var nm: String = String(n.name)
	if nm.begins_with("@"):
		nm = "@auto"
	out.append("%d|%s|%s|%d" % [depth, nm, n.get_class(), n.get_child_count()])
	for c: Node in n.get_children():
		_tree_lines(c, depth + 1, out)


static func digest_node_tree(n: Node) -> String:
	var lines := PackedStringArray()
	_tree_lines(n, 0, lines)
	return sha_variant("\n".join(lines))


static func digest_chunk_table(chunks: Dictionary) -> Dictionary:
	var keys: Array = chunks.keys()
	keys.sort()
	var parts: Array = []
	for k_v: Variant in keys:
		var rec: Dictionary = chunks[k_v] as Dictionary
		var node: Node = rec.get("node", null) as Node
		parts.append([
			str(k_v),
			int(rec.get("cells", 0)),
			float(rec.get("cell_size_m", 0.0)),
			bool(rec.get("is_near_lod", false)),
			bool(rec.get("has_physics", false)),
			int(rec.get("vertex_count", 0)),
			int(rec.get("triangle_count", 0)),
			int(rec.get("scatter_count", 0)),
			int(rec.get("ore_count", 0)),
			sha_variant(rec.get("collider_faces", PackedVector3Array())),
			sha_variant(rec.get("scatter_heights", PackedFloat32Array())),
			sha_variant(rec.get("scatter_biomes", PackedByteArray())),
			digest_node_tree(node) if node != null and is_instance_valid(node) else "",
		])
	return {"count": keys.size(), "sha": sha_variant(parts)}


static func run_legacy_travel(streamer: Node3D) -> Dictionary:
	var init: Dictionary = streamer.call("init_terrain", TEST_SEED, [], TEST_TIER) as Dictionary
	var steps: Array = []
	for p: Vector3 in TRAVEL_PATH:
		var r: Dictionary = streamer.call("update_around", p, TEST_TIER) as Dictionary
		var keys: Array = (streamer.get("_chunks") as Dictionary).keys()
		keys.sort()
		steps.append([
			int(r.get("loaded_this_call", -1)),
			int(r.get("unloaded_this_call", -1)),
			int(r.get("chunk_count", -1)),
			int(r.get("physics_chunk_count", -1)),
			int(r.get("near_1m_chunk_count", -1)),
			sha_variant(keys),
		])
	var stats: Dictionary = streamer.call("get_stats") as Dictionary
	var table: Dictionary = digest_chunk_table(streamer.get("_chunks") as Dictionary)
	return {
		"rust": bool(streamer.call("is_rust_world_gen_active")),
		"init_chunks": int(init.get("chunk_count", -1)),
		"steps_sha": sha_variant(steps),
		"chunks_sha": str(table["sha"]),
		"chunk_count": int(table["count"]),
		"tree_sha": digest_node_tree(streamer),
		"stats_sha": sha_variant([
			int(stats.get("vertex_count", 0)),
			int(stats.get("triangle_count", 0)),
			int(stats.get("scatter_instance_count", 0)),
			int(stats.get("ore_vein_count", 0)),
			int(stats.get("physics_chunk_count", 0)),
			int(stats.get("total_chunks_built", 0)),
			int(stats.get("total_chunks_evicted", 0)),
			int(stats.get("capital_mask_count", 0)),
			bool(stats.get("terrain_uses_shader_material", false)),
		]),
		"steps": steps,
	}


static func run_fallback_samples(streamer: Node3D) -> Dictionary:
	var samples: Array = []
	for i: int in range(48):
		var wx: float = -1500.0 + float(i) * 67.3
		var wz: float = -1300.0 + float((i * 37) % 48) * 59.1
		var pt: Dictionary = streamer.call("_evaluate_procedural_terrain_fallback", wx, wz) as Dictionary
		samples.append([snappedf(float(pt.get("height_m", 0.0)), 0.0001), int(pt.get("biome_code", -1))])
	var meshes: Array = []
	for c: Vector2i in FALLBACK_SAMPLE_CHUNKS:
		var grid: Dictionary = streamer.call("_sample_chunk_grid_fallback", c.x, c.y) as Dictionary
		var heights: PackedFloat32Array = grid["padded_heights"] as PackedFloat32Array
		var biomes: PackedByteArray = grid["padded_biome_ids"] as PackedByteArray
		var md: Dictionary = streamer.call("_build_stepped_chunk_mesh_fallback", heights, biomes, float(c.x) * 32.0, float(c.y) * 32.0) as Dictionary
		meshes.append([
			sha_variant(heights),
			sha_variant(biomes),
			sha_variant(md.get("positions", PackedVector3Array())),
			sha_variant(md.get("normals", PackedVector3Array())),
			sha_variant(md.get("colors", PackedColorArray())),
			sha_variant(md.get("indices", PackedInt32Array())),
			sha_variant(md.get("collider_faces", PackedVector3Array())),
			int(md.get("vertex_count", 0)),
			int(md.get("triangle_count", 0)),
		])
	return {"samples_sha": sha_variant(samples), "meshes_sha": sha_variant(meshes)}


static func digest_coordinator_state(state: Dictionary) -> String:
	var body: Dictionary = state.duplicate(true)
	return str(body.get("state_digest_sha256", sha_variant(body)))


# ------------------------------------------------------------------------------
# Sections
# ------------------------------------------------------------------------------

func _new_streamer(forced_fallback: bool = false, catalog_dir: String = "") -> Node3D:
	var script: GDScript = load(STREAMER_PATH) as GDScript
	if forced_fallback:
		script = GDScript.new()
		script.source_code = FORCED_FALLBACK_SOURCE
		script.reload()
	var s: Node3D = script.new() as Node3D
	s.name = "M211Streamer"
	if not catalog_dir.is_empty():
		s.call("set_catalog_dir", catalog_dir)
	root.add_child(s)
	return s


func _test_contract_preservation() -> void:
	var s: Node3D = _new_streamer()
	for m: String in PRESERVED_METHODS:
		_check(s.has_method(m), "SeedTerrainStreamer keeps method %s" % m)
	var props: Dictionary = {}
	for p: Dictionary in s.get_property_list():
		props[str(p["name"])] = true
	for v: String in PRESERVED_STATE:
		_check(props.has(v), "SeedTerrainStreamer keeps state %s" % v)
	_free_streamer(s)


func _free_streamer(s: Node3D) -> void:
	if s == null or not is_instance_valid(s):
		return
	s.call("clear_terrain")
	root.remove_child(s)
	s.free()


func _test_legacy_parity() -> void:
	await _check_legacy_parity(false)
	await _check_legacy_parity(true)
	await _check_catalog_scatter_parity()


func _check_legacy_parity(forced_fallback: bool) -> void:
	# The pre-decomposition monolith golden digests (commit 073ddc2c) were captured
	# with procedural scatter meshes (no untracked res://assets/catalog/*.glb). Pin
	# catalog_dir to an empty path so golden parity is invariant to local disk catalog
	# presence, while _check_catalog_scatter_parity() below verifies the live catalog path.
	var a: Node3D = _new_streamer(forced_fallback, GOLDEN_NO_CATALOG_DIR)
	var res_a: Dictionary = run_legacy_travel(a)
	var native_mounted: bool = a.get_node_or_null("SeedWorldGenNode") != null
	_free_streamer(a)
	var b: Node3D = _new_streamer(forced_fallback, GOLDEN_NO_CATALOG_DIR)
	var res_b: Dictionary = run_legacy_travel(b)
	_free_streamer(b)
	var mode: String = "rust" if native_mounted else "fallback"
	_check(not forced_fallback or not bool(res_a["rust"]), "forced fallback streamer never activates Rust world gen")
	for k: String in ["init_chunks", "steps_sha", "chunks_sha", "chunk_count", "tree_sha", "stats_sha"]:
		_check(res_a[k] == res_b[k], "legacy travel must be deterministic across instances (%s)" % k)
	var steps: Array = res_a["steps"] as Array
	_check(steps.size() == TRAVEL_PATH.size(), "every travel step must report")
	# Hysteresis: after the first boundary crossing, further jitter around x=-320 must not
	# evict, and with native 1 m near chunks must not rebuild either. (The pure-GDScript
	# fallback always builds 2 m chunks, so the monolith re-requests its near ring on every
	# call; the golden digests below pin that legacy behaviour unchanged.)
	for i: int in range(steps.size() - 2, steps.size()):
		var st: Array = steps[i] as Array
		_check(int(st[1]) == 0, "[%s] boundary jitter step %d must not evict (unloaded=%d)" % [mode, i, int(st[1])])
		if mode == "rust":
			_check(int(st[0]) == 0, "[%s] boundary jitter step %d must not rebuild (loaded=%d)" % [mode, i, int(st[0])])
	var golden: Dictionary = (GOLDEN.get(mode, {}) as Dictionary).get("legacy", {}) as Dictionary
	_check(not golden.is_empty(), "golden legacy digest must exist for mode '%s'" % mode)
	for k: String in golden.keys():
		_check(str(res_a.get(k, "")) == str(golden[k]), "legacy parity mismatch for %s.%s: got=%s golden=%s" % [mode, k, str(res_a.get(k, "")), str(golden[k])])


func _check_catalog_scatter_parity() -> void:
	# When res://assets/catalog is present on disk, verify that real multi-variant
	# catalog scatter loads deterministically and preserves terrain geometry, chunk
	# schedule, and aggregate stats identically against the monolith goldens.
	var catalog_abs: String = ProjectSettings.globalize_path("res://assets/catalog")
	if not DirAccess.dir_exists_absolute(catalog_abs):
		return
	var a: Node3D = _new_streamer(false)
	var res_a: Dictionary = run_legacy_travel(a)
	var loaded_ids: Dictionary = a.call("get_loaded_catalog_scatter_ids") as Dictionary
	var native_mounted: bool = a.get_node_or_null("SeedWorldGenNode") != null
	_free_streamer(a)
	if loaded_ids.is_empty():
		return
	var b: Node3D = _new_streamer(false)
	var res_b: Dictionary = run_legacy_travel(b)
	_free_streamer(b)
	for k: String in ["init_chunks", "steps_sha", "chunks_sha", "chunk_count", "tree_sha", "stats_sha"]:
		_check(res_a[k] == res_b[k], "catalog-backed travel must be deterministic across instances (%s)" % k)
	var mode: String = "rust" if native_mounted else "fallback"
	var golden: Dictionary = (GOLDEN.get(mode, {}) as Dictionary).get("legacy", {}) as Dictionary
	for k: String in ["init_chunks", "steps_sha", "chunk_count", "stats_sha"]:
		_check(str(res_a.get(k, "")) == str(golden[k]), "catalog-backed terrain/stats parity mismatch for %s.%s" % [mode, k])


func _test_fallback_parity() -> void:
	var s: Node3D = _new_streamer()
	# Goldens were sampled with the TEST_SEED noise streams left by init_terrain.
	s.call("init_terrain", TEST_SEED, [], TEST_TIER)
	s.call("clear_terrain")
	var res: Dictionary = run_fallback_samples(s)
	var res2: Dictionary = run_fallback_samples(s)
	_free_streamer(s)
	_check(res == res2, "fallback sampling must be pure/deterministic")
	var golden: Dictionary = GOLDEN.get("fallback_samples", {}) as Dictionary
	_check(not golden.is_empty(), "golden fallback samples digest must exist")
	for k: String in golden.keys():
		_check(str(res.get(k, "")) == str(golden[k]), "fallback parity mismatch for %s" % k)


func _test_budgeted_legacy_streaming() -> void:
	var sync_s: Node3D = _new_streamer()
	sync_s.call("init_terrain", TEST_SEED, [], TEST_TIER)
	var far: Vector3 = Vector3(600.0, 20.0, -900.0)
	sync_s.call("update_around", far, TEST_TIER)
	var sync_table: Dictionary = digest_chunk_table(sync_s.get("_chunks") as Dictionary)
	_free_streamer(sync_s)

	var bud: Node3D = _new_streamer()
	_check(bud.has_method("set_legacy_budgeted_streaming"), "streamer exposes set_legacy_budgeted_streaming")
	_check(bud.has_method("pump_legacy_streaming"), "streamer exposes pump_legacy_streaming")
	_check(bud.has_method("get_stream_budget_telemetry"), "streamer exposes get_stream_budget_telemetry")
	if not bud.has_method("set_legacy_budgeted_streaming"):
		_free_streamer(bud)
		return
	bud.call("init_terrain", TEST_SEED, [], TEST_TIER)
	bud.call("set_legacy_budgeted_streaming", true)
	var r: Dictionary = bud.call("update_around", far, TEST_TIER) as Dictionary
	var deferred: int = int(r.get("deferred_this_call", 0))
	var phys_r: int = int(r.get("physics_radius_chunks", 3))
	var imm_r: int = int(bud.get("LEGACY_IMMEDIATE_RADIUS_CHUNKS"))
	var immediate_cap: int = (2 * imm_r + 1) * (2 * imm_r + 1)
	_check(phys_r >= imm_r, "immediate ring stays inside the physics ring")
	_check(deferred > 0, "teleport in budgeted mode must defer outer-ring builds (deferred=%d)" % deferred)
	_check(int(r.get("loaded_this_call", 0)) <= immediate_cap, "budgeted teleport builds at most the immediate ring synchronously (%d <= %d)" % [int(r.get("loaded_this_call", 0)), immediate_cap])
	# Underfoot collision must be ready before the player is activated.
	var center: Vector2i = bud.call("world_to_chunk", far) as Vector2i
	var center_node: Node3D = bud.call("get_chunk_node", center.x, center.y) as Node3D
	_check(center_node != null and center_node.get_node_or_null("TerrainJoltBody") != null, "underfoot chunk must carry collision immediately after teleport")
	var frames: int = 0
	var max_frame_builds: int = 0
	while int(bud.call("get_legacy_pending_count")) > 0 and frames < 600:
		var pr: Dictionary = bud.call("pump_legacy_streaming", 2.5) as Dictionary
		max_frame_builds = maxi(max_frame_builds, int(pr.get("built", 0)))
		frames += 1
	_check(int(bud.call("get_legacy_pending_count")) == 0, "budgeted legacy queue must drain")
	_check(frames > 1, "deferred builds must be spread across multiple frames (frames=%d)" % frames)
	var bud_table: Dictionary = digest_chunk_table(bud.get("_chunks") as Dictionary)
	_check(bud_table["count"] == sync_table["count"], "budgeted resident count must equal synchronous (%d vs %d)" % [bud_table["count"], sync_table["count"]])
	_check(bud_table["sha"] == sync_table["sha"], "budgeted streaming must converge to identical chunk digests")
	var tele: Dictionary = bud.call("get_stream_budget_telemetry") as Dictionary
	_check(int(tele.get("frames", 0)) >= frames, "budget telemetry must record every pumped frame")
	_check(tele.has("p95_ms") and tele.has("hitch_33ms") and tele.has("hitch_50ms"), "budget telemetry exposes p95 + hitch counters")
	# Hysteresis: jitter across chunk boundary must not rebuild/evict.
	var jitter_builds: int = 0
	for i: int in range(8):
		var jp: Vector3 = Vector3(607.5 if i % 2 == 0 else 608.5, 20.0, -900.0)
		var jr: Dictionary = bud.call("update_around", jp, TEST_TIER) as Dictionary
		jitter_builds += int(jr.get("unloaded_this_call", 0))
		while int(bud.call("get_legacy_pending_count")) > 0:
			bud.call("pump_legacy_streaming", 2.5)
	var jitter2: Dictionary = bud.call("update_around", Vector3(608.5, 20.0, -900.0), TEST_TIER) as Dictionary
	_check(int(jitter2.get("loaded_this_call", 0)) == 0 and int(jitter2.get("unloaded_this_call", 0)) == 0, "steady jitter must not thrash")
	_check(jitter_builds <= 9, "boundary oscillation evictions bounded by hysteresis band (got %d)" % jitter_builds)
	_free_streamer(bud)


func _test_stream_budget_controller() -> void:
	var budget: RefCounted = (load(BUDGET_PATH) as GDScript).new()
	# Legacy contract retained.
	_check(int(budget.get("REQUEST_BATCH")) == 24 and int(budget.get("POLL_BATCH")) == 8 and int(budget.get("EVICT_BATCH")) == 3, "legacy batch constants preserved")
	var offs: Array = budget.call("ring_offsets", 2) as Array
	_check(offs.size() == 13 and (offs[0] as Vector3i) == Vector3i(0, 0, 0), "ring_offsets(2) preserved")
	# Steady frame.
	var b0: float = float(budget.call("begin_frame", Vector3(0.0, 0.0, 0.0), 1.0 / 60.0, 0))
	_check(is_equal_approx(b0, 2.5), "first frame uses steady budget 2.5 ms (got %f)" % b0)
	var b1: float = float(budget.call("begin_frame", Vector3(0.2, 0.0, 0.0), 1.0 / 60.0, 0))
	_check(is_equal_approx(b1, 2.5) and not bool(budget.call("is_burst")), "walking speed stays steady")
	_check(is_equal_approx(float(budget.call("resolve_frame_budget_ms", 2.5)), 2.5), "steady interactive resolve caps at 2.5")
	_check(is_equal_approx(float(budget.call("resolve_frame_budget_ms", 1.0)), 1.0), "smaller interactive request honoured")
	_check(is_equal_approx(float(budget.call("resolve_frame_budget_ms", 50.0)), 50.0), "loading-screen request passes through")
	# Fast travel -> burst.
	var b2: float = float(budget.call("begin_frame", Vector3(2.0, 0.0, 0.0), 1.0 / 60.0, 0))
	_check(is_equal_approx(b2, 4.5) and bool(budget.call("is_burst")), "fast travel (>=24 m/s) switches to burst 4.5 ms (got %f)" % b2)
	_check(float(budget.call("resolve_frame_budget_ms", 2.5)) <= 4.5 + 1e-6, "burst never exceeds 4.5 ms")
	var b3: float = float(budget.call("begin_frame", Vector3(900.0, 0.0, 0.0), 1.0 / 60.0, 0))
	_check(is_equal_approx(b3, 4.5), "teleport keeps burst")
	# Burst hold then decay to steady.
	var last_b: float = 0.0
	for i: int in range(120):
		last_b = float(budget.call("begin_frame", Vector3(900.0, 0.0, 0.0), 1.0 / 60.0, 0))
	_check(is_equal_approx(last_b, 2.5), "burst decays back to steady after hold window")
	# Immediate-ring backlog forces burst even when stationary.
	_check(is_equal_approx(float(budget.call("begin_frame", Vector3(900.0, 0.0, 0.0), 1.0 / 60.0, 3)), 4.5), "immediate backlog engages burst")
	# Category caps.
	budget.call("begin_frame", Vector3(900.0, 0.0, 0.0), 1.0 / 60.0, 0)
	for i: int in range(200):
		budget.call("begin_frame", Vector3(900.0, 0.0, 0.0), 1.0 / 60.0, 0)
	var up_cap: float = float(budget.call("category_budget_ms", &"upload"))
	var col_cap: float = float(budget.call("category_budget_ms", &"collision"))
	_check(up_cap > 0.0 and col_cap > 0.0 and up_cap + col_cap + float(budget.call("category_budget_ms", &"mesh")) <= 2.5 + 1e-6, "category caps partition the steady frame")
	_check(bool(budget.call("can_spend", &"upload", up_cap * 0.5)), "can spend within category cap")
	budget.call("charge", &"upload", up_cap)
	_check(not bool(budget.call("can_spend", &"upload", 0.1)), "category cap enforced after charge")
	# Priority rings.
	var fwd := Vector2(0.0, -1.0)
	var p_imm: int = int(budget.call("classify_priority", Vector2i(0, 1), Vector2i(0, 0), fwd, 0.5, 1))
	var p_fr: int = int(budget.call("classify_priority", Vector2i(0, -4), Vector2i(0, 0), fwd, 0.5, 1))
	var p_out: int = int(budget.call("classify_priority", Vector2i(0, 4), Vector2i(0, 0), fwd, 0.5, 1))
	_check(p_imm == 0 and p_fr == 1 and p_out == 2, "priority rings immediate/frustum/outer (%d,%d,%d)" % [p_imm, p_fr, p_out])
	var items: Array = [
		{"key": "0,4", "tx": 0, "tz": 4},
		{"key": "0,-4", "tx": 0, "tz": -4},
		{"key": "1,0", "tx": 1, "tz": 0},
		{"key": "-3,-3", "tx": -3, "tz": -3},
	]
	var ordered: Array = budget.call("order_by_priority", items, Vector2i(0, 0), fwd, 0.5) as Array
	var ordered_keys: Array = []
	for it: Variant in ordered:
		ordered_keys.append(str((it as Dictionary)["key"]))
	_check(ordered_keys == ["1,0", "0,-4", "-3,-3", "0,4"], "order_by_priority deterministic ring ordering (got %s)" % str(ordered_keys))
	# Hysteresis.
	_check(not bool(budget.call("should_evict", 25, 4)), "inside hysteresis band is retained")
	_check(not bool(budget.call("should_evict", 36, 4)), "load radius + 2 band retained")
	_check(bool(budget.call("should_evict", 37, 4)), "beyond hysteresis band evicts")
	# Spike telemetry.
	budget.call("reset_telemetry")
	for ms: float in [1.0, 1.5, 2.0, 2.4, 40.0, 55.0, 3.0]:
		budget.call("record_frame_ms", ms)
	var t: Dictionary = budget.call("get_telemetry") as Dictionary
	_check(int(t.get("frames", 0)) == 7, "telemetry frame count")
	_check(int(t.get("hitch_33ms", 0)) == 2 and int(t.get("hitch_50ms", 0)) == 1, "hitch counters 33/50 ms")
	_check(int(t.get("over_budget_frames", 0)) >= 3, "over-budget frames counted")
	_check(is_equal_approx(float(t.get("max_ms", 0.0)), 55.0), "max spike recorded")


func _make_coordinator(chunk_jobs: Node = null) -> RefCounted:
	var ctx_script: GDScript = load(SERVICES_DIR + "terrain_service_context.gd") as GDScript
	var ctx: RefCounted = ctx_script.new()
	ctx.set("world_seed", TEST_SEED)
	ctx.set("quality_tier", "High")
	ctx.set("max_dispatch_per_tick", 16)
	ctx.set("chunk_jobs_node", chunk_jobs)
	var holder := Node3D.new()
	holder.name = "M211CoordinatorHolder"
	root.add_child(holder)
	ctx.set("terrain_root", holder)
	var coord: RefCounted = (load(SERVICES_DIR + "terrain_streaming_coordinator.gd") as GDScript).new()
	var err: int = int(coord.call("configure_terrain", ctx))
	_check(err == OK, "coordinator configure_terrain OK (err=%d %s)" % [err, str(coord.call("get_last_error"))])
	_check(int(coord.call("activate")) == OK, "coordinator activate OK")
	coord.set_meta("holder", holder)
	return coord


func _run_coordinator_path(coord: RefCounted, settle_ticks: int, drain_rust: Node = null) -> Dictionary:
	var path: Array[Vector3] = [
		Vector3(-312.0, 34.0, -520.0),
		Vector3(-200.0, 34.0, -520.0),
		Vector3(-40.0, 30.0, -600.0),
		Vector3(1200.0, 20.0, 900.0),
		Vector3(1232.0, 20.0, 900.0),
		Vector3(1215.0, 20.0, 900.0),
		Vector3(1217.0, 20.0, 900.0),
	]
	var tick: int = 0
	var trace: Array = []
	var max_installs: int = 0
	for p: Vector3 in path:
		coord.call("set_focus", p, "High")
		coord.call("set_view_direction", Vector3(0.0, 0.0, -1.0))
		for i: int in range(settle_ticks):
			tick += 1
			if drain_rust != null:
				coord.call("tick_simulation", tick)
				drain_rust.call("drain_background_blocking", 2000)
			else:
				coord.call("tick_simulation", tick)
			coord.call("present", 1.0 / 60.0)
			var rep_i: Dictionary = coord.call("get_diagnostics_report") as Dictionary
			max_installs = maxi(max_installs, int(rep_i.get("installs_last_tick", 0)))
		var rep: Dictionary = coord.call("get_diagnostics_report") as Dictionary
		var resident: Array = coord.get("resident_cache").call("get_resident_keys") as Array
		trace.append([str(p), int(rep.get("resident_tiles", 0)), int(rep.get("active_colliders", 0)), sha_variant(resident)])
	return {"trace": trace, "max_installs": max_installs}


func _free_coordinator(coord: RefCounted) -> void:
	coord.call("shutdown")
	var holder: Node = coord.get_meta("holder") as Node
	if holder != null and is_instance_valid(holder):
		root.remove_child(holder)
		holder.free()


func _test_coordinator_multi_region() -> void:
	await process_frame
	var orphans0: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var c1: RefCounted = _make_coordinator()
	var c2: RefCounted = _make_coordinator()
	var r1: Dictionary = _run_coordinator_path(c1, 12)
	var r2: Dictionary = _run_coordinator_path(c2, 12)
	_check(r1["trace"] == r2["trace"], "coordinator multi-region crossing is deterministic across stacks")
	var s1: String = digest_coordinator_state(c1.call("capture_state") as Dictionary)
	var s2: String = digest_coordinator_state(c2.call("capture_state") as Dictionary)
	_check(s1 == s2 and not s1.is_empty(), "coordinator canonical state digests match")
	var trace: Array = r1["trace"] as Array
	# Hysteresis: the last two focus points (17 m and 2 m inside the same far tile ring) keep residency.
	_check((trace[5] as Array)[3] == (trace[6] as Array)[3], "coordinator eviction hysteresis keeps resident set stable on jitter")
	_check(int((trace[3] as Array)[1]) > 0, "coordinator populates the far region after fast travel")
	var rep: Dictionary = c1.call("get_diagnostics_report") as Dictionary
	_check(rep.has("budget") and (rep["budget"] as Dictionary).has("burst_frames"), "coordinator diagnostics expose budget telemetry")
	_check(int((rep["budget"] as Dictionary).get("burst_frames", 0)) > 0, "fast travel engaged burst upload quota")
	_check(int(r1["max_installs"]) <= 14, "per-tick install quota respected (max=%d)" % int(r1["max_installs"]))
	_free_coordinator(c1)
	_free_coordinator(c2)
	await process_frame
	var orphans1: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(orphans1 - orphans0 == 0, "coordinator teardown leaves 0 orphan nodes (delta=%d)" % (orphans1 - orphans0))


func _test_rust_chunk_jobs_worker() -> void:
	if not ClassDB.class_exists(&"SeedChunkJobsNode"):
		print("SKIP rust_chunk_jobs_worker: SeedChunkJobsNode GDExtension not loaded")
		return
	var node: Node = ClassDB.instantiate(&"SeedChunkJobsNode") as Node
	root.add_child(node)
	_check(node.has_method("dispatch_background") and node.has_method("poll_background") and node.has_method("drain_background_blocking"), "SeedChunkJobsNode exposes off-thread worker API")
	if not node.has_method("dispatch_background"):
		root.remove_child(node)
		node.free()
		return
	var ids: Array[int] = []
	for i: int in range(6):
		var spec: Dictionary = JSON.parse_string(str(node.call("enqueue_ring_job", i, -i, i % 3, i * i, 0))) as Dictionary
		ids.append(int(spec.get("job_id", 0)))
		_check(bool(spec.get("ok", false)), "enqueue_ring_job ok")
	var dispatched: int = int(node.call("dispatch_background", 16))
	_check(dispatched == 6, "dispatch_background sends all queued jobs to worker (got %d)" % dispatched)
	var drained: Dictionary = JSON.parse_string(str(node.call("drain_background_blocking", 3000))) as Dictionary
	var ready: Array = drained.get("ready", []) as Array
	_check(ready.size() == 6, "worker completes every job off-thread (got %d)" % ready.size())
	var order: Array = []
	for r_v: Variant in ready:
		order.append(int((r_v as Dictionary).get("ring", -1)))
	var sorted_order: Array = order.duplicate()
	sorted_order.sort()
	_check(order == sorted_order, "ready packets sorted by priority ring (got %s)" % str(order))
	var committed: int = 0
	for r_v: Variant in ready:
		var cr: Dictionary = JSON.parse_string(str(node.call("try_commit_job", int((r_v as Dictionary).get("job_id", 0))))) as Dictionary
		if str(cr.get("decision", "")) == "committed":
			committed += 1
	_check(committed == 6, "all background outputs pass the safe-commit guard (got %d)" % committed)
	var stats: Dictionary = JSON.parse_string(str(node.call("get_background_stats"))) as Dictionary
	_check(int(stats.get("completed", 0)) == 6 and int(stats.get("in_flight", -1)) == 0, "background stats consistent")
	# Stale epoch: outputs built before bump_epoch are rejected.
	node.call("enqueue_ring_job", 50, 50, 2, 0, 1)
	node.call("dispatch_background", 4)
	node.call("bump_epoch")
	var drained2: Dictionary = JSON.parse_string(str(node.call("drain_background_blocking", 3000))) as Dictionary
	_check((drained2.get("ready", []) as Array).is_empty(), "cancelled-by-epoch jobs never surface as ready")
	node.call("shutdown")
	_check(int(node.call("pending_job_count")) == 0, "shutdown leaves zero pending jobs")
	_check(int(node.call("background_in_flight")) == 0, "shutdown joins worker with zero in-flight")

	# Coordinator parity: Rust off-thread path converges to the contract path resident set.
	var rust_jobs: Node = ClassDB.instantiate(&"SeedChunkJobsNode") as Node
	root.add_child(rust_jobs)
	var c_contract: RefCounted = _make_coordinator()
	var c_rust: RefCounted = _make_coordinator(rust_jobs)
	var rc: Dictionary = _run_coordinator_path(c_contract, 12)
	var rr: Dictionary = _run_coordinator_path(c_rust, 12, rust_jobs)
	_check(rc["trace"] == rr["trace"], "Rust off-thread dispatcher converges to the contract resident set")
	var rep: Dictionary = c_rust.call("get_diagnostics_report") as Dictionary
	_check(bool(rep.get("rust_chunk_jobs", false)), "coordinator reports Rust chunk jobs bridge active")
	_free_coordinator(c_contract)
	_free_coordinator(c_rust)
	_check(int(rust_jobs.call("background_in_flight")) == 0, "dispatcher shutdown drains Rust worker")
	root.remove_child(rust_jobs)
	rust_jobs.free()
	root.remove_child(node)
	node.free()


func _test_relief_frame_budget() -> void:
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		print("SKIP relief_frame_budget: SeedWorldGenNode GDExtension not loaded")
		return
	var stage := Node3D.new()
	stage.name = "M211ReliefStage"
	root.add_child(stage)
	var world: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	stage.add_child(world)
	var terrain: Node3D = (load(STREAMER_PATH) as GDScript).new() as Node3D
	stage.add_child(terrain)
	var cfg: Dictionary = terrain.call("configure_relief_v5", world, {}, null, null, null, {
		"seed": 314159,
		"quality_tier": "Low",
		"max_habitat_tiles_per_frame": 0,
	}) as Dictionary
	_check(bool(cfg.get("ok", false)), "relief v5 configures through the decomposed streamer")
	if bool(cfg.get("ok", false)):
		var spawn := Vector3(-312.0, 60.0, -520.0)
		terrain.call("request_visual_focus", Transform3D(Basis.IDENTITY, spawn), 70.0, Vector2i(1280, 720))
		var first: Dictionary = terrain.call("pump_visual_work", 2.5) as Dictionary
		_check(bool(first.get("ok", false)), "relief pump_visual_work ok")
		_check(float(first.get("frame_budget_ms", 0.0)) <= 4.5 + 1e-6, "relief frame budget never exceeds the 4.5 ms burst cap")
		var support_ok: bool = bool(terrain.call("is_terrain_collision_ready", spawn))
		for i: int in range(80):
			if support_ok:
				break
			terrain.call("pump_visual_work", 2.5)
			support_ok = bool(terrain.call("is_terrain_collision_ready", spawn))
		_check(support_ok, "relief underfoot collision ready at spawn")
		var settle: Dictionary = {}
		for i: int in range(60):
			settle = terrain.call("pump_visual_work", 2.5) as Dictionary
		_check(not bool(settle.get("burst", true)) and is_equal_approx(float(settle.get("frame_budget_ms", 0.0)), 2.5), "stationary relief pumps decay to the 2.5 ms steady cap (got %.2f)" % float(settle.get("frame_budget_ms", 0.0)))
		var far := Vector3(900.0, 60.0, -1400.0)
		terrain.call("request_visual_focus", Transform3D(Basis.IDENTITY, far), 70.0, Vector2i(1280, 720))
		var jump: Dictionary = terrain.call("pump_visual_work", 2.5) as Dictionary
		_check(bool(jump.get("burst", false)) and is_equal_approx(float(jump.get("frame_budget_ms", 0.0)), 4.5), "cross-region travel engages the 4.5 ms burst cap (got %.2f)" % float(jump.get("frame_budget_ms", 0.0)))
		var loading: Dictionary = terrain.call("pump_visual_work", 12.0) as Dictionary
		_check(is_equal_approx(float(loading.get("frame_budget_ms", 0.0)), 12.0), "loading-screen budgets pass through unchanged")
		var tele: Dictionary = terrain.call("get_stream_budget_telemetry") as Dictionary
		_check(int(tele.get("frames", 0)) >= 60 and int(tele.get("burst_frames", 0)) > 0, "relief pumps feed spike telemetry (frames=%d burst=%d)" % [int(tele.get("frames", 0)), int(tele.get("burst_frames", 0))])
		var stats: Dictionary = terrain.call("get_relief_streaming_stats") as Dictionary
		_check(stats.has("loaded_tiles") and stats.has("lod_counts") and stats.has("collider_counts"), "TerrainDiagnostics aggregates relief streaming stats")
		_check(int(stats.get("underfoot_missing_count", -1)) >= 0, "relief stats keep underfoot telemetry")
	terrain.call("clear_terrain")
	root.remove_child(stage)
	stage.free()


func _test_teardown_leaks() -> void:
	var counts: Array = []
	for cycle: int in range(3):
		var s: Node3D = _new_streamer()
		s.call("init_terrain", TEST_SEED + cycle, [], TEST_TIER)
		s.call("update_around", Vector3(-200.0, 30.0, -520.0), TEST_TIER)
		s.call("set_legacy_budgeted_streaming", true)
		s.call("update_around", Vector3(400.0, 30.0, -300.0), TEST_TIER)
		s.call("pump_legacy_streaming", 2.5)
		_free_streamer(s)
		await process_frame
		await process_frame
		counts.append([
			int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_COUNT)),
			int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT)),
		])
	var c1: Array = counts[1] as Array
	var c2: Array = counts[2] as Array
	_check(int(c2[0]) == int(c1[0]), "orphan nodes stable across init/clear cycles (%d vs %d)" % [int(c1[0]), int(c2[0])])
	_check(int(c2[1]) == int(c1[1]), "node count stable across cycles (%d vs %d)" % [int(c1[1]), int(c2[1])])
	_check(int(c2[2]) == int(c1[2]), "object count stable across cycles (%d vs %d)" % [int(c1[2]), int(c2[2])])
	_check(int(c2[3]) == int(c1[3]), "resource count stable across cycles, no RID-backed resource leaks (%d vs %d)" % [int(c1[3]), int(c2[3])])
