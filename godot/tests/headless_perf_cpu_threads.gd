extends SceneTree

## Headless verification for WP-PERF-5 (RTX 4060 CPU Frame Budget):
## 1) Creature AI distance-banded cadence (<30m 60Hz, 30..80m ~15Hz staggered, >80m ~2Hz)
##    + zero behavior loss for engaged/targeted combat creatures + reused scratch AI context Dict
## 2) Living Society navigation LRU path cache & <=2 sync find_path_m2_07() calls/frame cap
##    + byte-exact capture_society_state() schema preservation
## 3) WorldBootstrap zero-alloc reused runtime state Dict + zero JSON.parse_string reparse on quiet ticks
## 4) SeedRuntimeNode.step_sim_ms quiet-tick fast path (skips serde_json::Map delta & caches telemetry)
## 5) Unified bounded Rust worker thread pools across SeedWorldGenNode, SeedChunkJobsNode,
##    and SeedMicroLandscapeNode (total <= 6 on 12T hosts, pooled habitat worker, pooled horizon ring)
## 6) Strict orphan_delta == 0 teardown hygiene.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_perf_cpu_threads.gd

const EcologyRuntimeScript = preload("res://scripts/seed_npc_ecology_runtime.gd")
const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const LivingSocietyScript = preload("res://scripts/seed_living_society_v2.gd")
const WorldBootstrapScript = preload("res://scripts/world_services/world_bootstrap.gd")
const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const TEST_SEED: int = 20261221

var _checks: int = 0
var _failures: Array[String] = []


class MockCountingNav extends RefCounted:
	var total_calls: int = 0
	var frame_calls: int = 0

	func is_bearing_navigation_ready_m2_07() -> bool:
		return true

	func find_path_m2_07(from_pos: Vector3, to_pos: Vector3) -> PackedVector3Array:
		total_calls += 1
		frame_calls += 1
		var mid: Vector3 = (from_pos + to_pos) * 0.5
		return PackedVector3Array([from_pos, mid, to_pos])


class MockLegacyJsonRuntime extends Node:
	var json_calls: int = 0
	var payload_tick: int = 7

	func get_world_state_json() -> String:
		json_calls += 1
		return JSON.stringify({"tick": payload_tick, "rev": json_calls, "weather": "clear"})


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("FAIL perf_cpu_threads: " + msg)


func _make_mock_creature_rig(rig_name: String) -> Node3D:
	var root_n := Node3D.new()
	root_n.name = rig_name
	var pelvis := Node3D.new()
	pelvis.name = "pelvis"
	root_n.add_child(pelvis)
	var torso := Node3D.new()
	torso.name = "torso"
	pelvis.add_child(torso)
	var head := Node3D.new()
	head.name = "head"
	torso.add_child(head)
	return root_n


func _add_mock_creature(
	eco: Node,
	cid: String,
	pos: Vector3,
	disp: String,
	extra: Dictionary = {}
) -> Dictionary:
	var rig := _make_mock_creature_rig(cid)
	rig.position = pos
	eco.add_child(rig)
	var anim := CreatureAnimatorScript.new()
	anim.name = "CreatureAnimator"
	rig.add_child(anim)
	anim.bind_target(rig)
	anim.set_archetype_context("pack_hostile" if disp == "hostile" else "herbivore")
	var rec: Dictionary = {
		"id": cid,
		"asset_id": "cfam_grey_wolf" if disp == "hostile" else "cfam_meadow_sheep",
		"family_id": "wolf" if disp == "hostile" else "sheep",
		"species_id": "wolf" if disp == "hostile" else "sheep",
		"disposition": disp,
		"node": rig,
		"animator": anim,
		"home_pos": pos,
		"world_pos": pos,
		"roam_radius": 8.0,
		"move_speed": 2.4,
		"aggro_radius": 16.0,
		"attack_range": 2.4,
		"hp": 100.0,
		"max_hp": 100.0,
		"alive": true,
		"seed": cid.hash() & 0x7FFF,
		"eco_primitives": ["idle", "walk"],
		"active_primitive": "idle",
		"ecology_habit": "patrol",
	}
	rec.merge(extra, true)
	eco._creatures.append(rec)
	eco._creature_index[cid] = rec
	return rec


func _test_creature_distance_cadence_and_scratch_reuse() -> void:
	var eco := EcologyRuntimeScript.new()
	eco.name = "PerfCreatureCadenceEco"
	root.add_child(eco)

	var near_list: Array[Dictionary] = []
	var mid_list: Array[Dictionary] = []
	var far_list: Array[Dictionary] = []
	var engaged_list: Array[Dictionary] = []

	# 4 Near creatures (< 30m) -> 60 Hz
	for i: int in range(4):
		near_list.append(_add_mock_creature(eco, "near_wolf_%d" % i, Vector3(10.0 + float(i) * 2.0, 0.0, 4.0), "hostile"))
	# 8 Mid creatures (30..80m, unengaged) -> 15 Hz staggered across 4 slots
	for i: int in range(8):
		mid_list.append(_add_mock_creature(eco, "mid_wolf_%d" % i, Vector3(45.0 + float(i) * 2.0, 0.0, 12.0), "hostile"))
	# 6 Far creatures (> 80m, unengaged) -> 2 Hz staggered
	for i: int in range(6):
		far_list.append(_add_mock_creature(eco, "far_sheep_%d" % i, Vector3(105.0 + float(i) * 4.0, 0.0, 20.0), "passive"))
	# 2 Engaged combat / targeted creatures beyond 30m -> MUST stay at 60 Hz (zero behavior loss!)
	engaged_list.append(_add_mock_creature(eco, "engaged_mid_targeted", Vector3(52.0, 0.0, -8.0), "hostile", {
		"is_targeted": true,
		"in_combat": true,
	}))
	engaged_list.append(_add_mock_creature(eco, "engaged_far_combat", Vector3(95.0, 0.0, -15.0), "hostile", {
		"in_combat": true,
		"override_ai_ttl_s": 5.0,
		"override_velocity": Vector3(-1.0, 0.0, 0.0),
	}))

	var player_pos := Vector3.ZERO
	var sim_state := {"hour": 13.0, "weather": "clear", "enable_guild_ai": false}
	var dt := 1.0 / 60.0

	# Frame 0: initial pose/state warmup
	eco.step_visuals(dt, sim_state, player_pos)
	for c: Dictionary in eco._creatures:
		c["_ai_step_count"] = 0
	eco.reset_creature_cadence_stats()

	# Step 60 frames (= 1.0s simulated time) and observe per-frame mid-band staggering
	var prev_mid_steps: int = 0
	var max_mid_steps_per_frame: int = 0
	for _f: int in range(60):
		eco.step_visuals(dt, sim_state, player_pos)
		var st_now: Dictionary = eco.get_creature_cadence_stats()
		var cur_mid: int = int(st_now.get("mid_steps", 0))
		var frame_mid_delta: int = cur_mid - prev_mid_steps
		if frame_mid_delta > max_mid_steps_per_frame:
			max_mid_steps_per_frame = frame_mid_delta
		prev_mid_steps = cur_mid

	for c: Dictionary in near_list:
		var steps: int = int(c.get("_ai_step_count", 0))
		_check(steps == 60, "Near creature %s (<30m) must run every frame (60/60, got %d)" % [str(c["id"]), steps])
	for c: Dictionary in engaged_list:
		var steps: int = int(c.get("_ai_step_count", 0))
		_check(steps == 60, "Combat/targeted creature %s must stay 60 Hz even beyond 30m (got %d)" % [str(c["id"]), steps])
	for c: Dictionary in mid_list:
		var steps: int = int(c.get("_ai_step_count", 0))
		_check(steps >= 14 and steps <= 16, "Mid creature %s (30..80m) must throttle to ~15 Hz (got %d/60)" % [str(c["id"]), steps])
	_check(max_mid_steps_per_frame <= 3, "8 Mid creatures must stagger smoothly without burst frames (max/frame=%d)" % max_mid_steps_per_frame)
	for c: Dictionary in far_list:
		var steps: int = int(c.get("_ai_step_count", 0))
		_check(steps >= 1 and steps <= 3, "Far creature %s (>80m) must throttle to ~2 Hz (got %d/60)" % [str(c["id"]), steps])

	var stats: Dictionary = eco.get_creature_cadence_stats()
	_check(int(stats.get("mid_skipped", 0)) >= 300, "Mid band skipped ticks >= 300 (got %d)" % int(stats.get("mid_skipped", 0)))
	_check(int(stats.get("far_skipped", 0)) >= 320, "Far band skipped ticks >= 320 (got %d)" % int(stats.get("far_skipped", 0)))
	_check(int(stats.get("scratch_ctx_reuses", 0)) >= 240, "Hostile creatures reused pre-allocated scratch AI context Dict (reuses=%d)" % int(stats.get("scratch_ctx_reuses", 0)))

	eco.clear_actors()
	root.remove_child(eco)
	eco.free()


func _test_society_path_cache_and_throttle() -> void:
	var soc := LivingSocietyScript.new()
	soc.name = "PerfSocietyPathCache"
	root.add_child(soc)
	soc.initialize(null, null)

	var nav := MockCountingNav.new()
	soc.bind_society_navigation(nav)

	# Ensure all Freeport regions are active ("near") so resident views run every frame
	for dist_id: String in LivingSocietyScript.DISTRICTS:
		soc.set_society_region_tier(dist_id, "near")

	# Force all 26 resident nodes to request distinct fresh routes on the same frame
	var idx: int = 0
	for id: String in soc._npc_nodes:
		var st: Dictionary = soc._npc_states[id]
		st["pos"] = Vector3(float(idx) * 6.0, 0.0, 0.0)
		st["target_pos"] = Vector3(float(idx) * 6.0 + 25.0, 0.0, 30.0)
		idx += 1
	soc._waypoints.clear()

	# Frame 1: sync find_path_m2_07 calls MUST be capped at <= 2
	nav.frame_calls = 0
	soc._step_resident_views(1.0 / 60.0)
	var st1: Dictionary = soc.get_navigation_path_cache_stats()
	_check(nav.frame_calls <= 2, "Society frame 1 sync pathfinding capped <= 2 (got %d)" % nav.frame_calls)
	_check(int(st1.get("sync_calls_last_frame", 99)) <= 2, "Stats report sync_calls_last_frame <= 2")
	_check(int(st1.get("deferred_total", 0)) >= 20, "Excess resident path changes deferred to subsequent frames (deferred=%d)" % int(st1.get("deferred_total", 0)))

	# Step 15 more frames; no single frame may ever exceed 2 sync path calls
	var max_frame_calls: int = nav.frame_calls
	for _f: int in range(15):
		nav.frame_calls = 0
		soc._step_resident_views(1.0 / 60.0)
		if nav.frame_calls > max_frame_calls:
			max_frame_calls = nav.frame_calls
	_check(max_frame_calls <= 2, "Per-frame sync path cap <= 2 holds across 16 frames (max=%d)" % max_frame_calls)

	# Cache hit test: 6 residents sharing the same (origin_cell, target_cell) hit LRU cache
	var shared_origin := Vector3(100.0, 0.0, 100.0)
	var shared_target := Vector3(140.0, 0.0, 160.0)
	var shared_ids: Array[String] = []
	for id: String in soc._npc_nodes:
		shared_ids.append(id)
		if shared_ids.size() >= 6:
			break
	for j: int in range(shared_ids.size()):
		var rid: String = shared_ids[j]
		var rst: Dictionary = soc._npc_states[rid]
		# Small jitter within 2.0m cell quantization -> identical cache key
		rst["pos"] = shared_origin + Vector3(0.2 * float(j % 3), 0.0, 0.1)
		rst["target_pos"] = shared_target + Vector3(0.15 * float(j % 2), 0.0, 0.2)
		soc._waypoints.erase(rid)
	var hits_before: int = int(soc.get_navigation_path_cache_stats().get("hits", 0))
	nav.frame_calls = 0
	soc._step_resident_views(1.0 / 60.0)
	var st_hit: Dictionary = soc.get_navigation_path_cache_stats()
	var hits_delta: int = int(st_hit.get("hits", 0)) - hits_before
	_check(nav.frame_calls <= 1, "6 residents sharing cell pair trigger <= 1 sync find_path_m2_07 call (got %d)" % nav.frame_calls)
	_check(hits_delta >= 5, "Remaining 5 residents served from LRU path cache (hits_delta=%d)" % hits_delta)

	# LRU bound eviction test (>256 unique keys stays bounded <= 256)
	for k: int in range(300):
		var key: String = LivingSocietyScript._nav_path_cache_key(Vector3(float(k) * 5.0, 0.0, 0.0), Vector3(0.0, 0.0, float(k) * 5.0))
		soc._put_cached_nav_path(key, PackedVector3Array([Vector3.ZERO, Vector3.ONE]))
	var st_lru: Dictionary = soc.get_navigation_path_cache_stats()
	_check(int(st_lru.get("cache_size", 999)) <= LivingSocietyScript.PATH_CACHE_MAX_ENTRIES,
		"LRU path cache stays bounded <= %d (got %d)" % [LivingSocietyScript.PATH_CACHE_MAX_ENTRIES, int(st_lru.get("cache_size", -1))])
	_check(int(st_lru.get("evictions_total", 0)) >= 40, "LRU evictions fire once cap reached (evictions=%d)" % int(st_lru.get("evictions_total", 0)))

	# Preserve capture_society_state() schema & byte-exact digest
	var snap_a: Dictionary = soc.capture_society_state()
	_check(not snap_a.has("nav_path_cache") and not snap_a.has("_nav_path_cache"),
		"Transient path cache never leaks into capture_society_state()")
	var sha_a: String = JSON.stringify(snap_a, "", true, true).sha256_text()
	_check(soc.restore_society_state(snap_a), "restore_society_state succeeds cleanly")
	var sha_b: String = JSON.stringify(soc.capture_society_state(), "", true, true).sha256_text()
	_check(sha_a == sha_b, "Society capture->restore->capture SHA-256 remains 100% byte-exact")

	soc.cleanup()
	root.remove_child(soc)
	soc.free()


func _test_world_bootstrap_zero_json_reparse() -> void:
	var boot := WorldBootstrapScript.new()
	var legacy_rt := MockLegacyJsonRuntime.new()
	legacy_rt.name = "MockLegacyJsonRuntime"
	root.add_child(legacy_rt)
	boot._runtime_node = legacy_rt

	var first_dict: Dictionary = boot.query_runtime_state()
	_check(int(first_dict.get("tick", -1)) == 7, "Legacy JSON fallback parses initial state accurately")
	first_dict["_reuse_probe"] = 4242
	for _i: int in range(59):
		var d: Dictionary = boot.query_runtime_state()
		if int(d.get("_reuse_probe", 0)) != 4242:
			_check(false, "query_runtime_state must reuse pre-allocated Dictionary without realloc")
			break
	var st_quiet: Dictionary = boot.get_runtime_state_query_stats()
	_check(legacy_rt.json_calls == 1, "60 quiet-tick queries call get_world_state_json() only ONCE (got %d)" % legacy_rt.json_calls)
	_check(int(st_quiet.get("json_fallback_parse_count", -1)) == 1,
		"JSON.parse_string called only ONCE across 60 quiet ticks (got %d)" % int(st_quiet.get("json_fallback_parse_count", -1)))

	# Revision/cmd_seq change invalidates JSON cache cleanly
	boot._cmd_seq += 1
	legacy_rt.payload_tick = 8
	var updated_dict: Dictionary = boot.query_runtime_state()
	_check(legacy_rt.json_calls == 2 and int(updated_dict.get("tick", -1)) == 8,
		"Legacy JSON cache refreshes cleanly when revision/cmd_seq changes (calls=%d, tick=%d)" % [legacy_rt.json_calls, int(updated_dict.get("tick", -1))])

	# Fast native path reuse check (0 JSON parses)
	if ClassDB.class_exists(&"SeedRuntimeNode"):
		var native_rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
		root.add_child(native_rt)
		native_rt.call("open_world", TEST_SEED, "{}")
		boot._runtime_node = native_rt
		boot._invalidate_runtime_state_cache()
		var parses_before: int = int(boot.get_runtime_state_query_stats().get("json_fallback_parse_count", 0))
		var nd0: Dictionary = boot.query_runtime_state()
		nd0["_native_probe"] = 999
		var reused_all: bool = true
		for _i: int in range(59):
			var nd: Dictionary = boot.query_runtime_state()
			if int(nd.get("_native_probe", 0)) != 999:
				reused_all = false
				break
		var parses_after: int = int(boot.get_runtime_state_query_stats().get("json_fallback_parse_count", 0))
		_check(reused_all, "Native fast path reuses pre-allocated state Dictionary across 60 frames")
		_check(parses_after == parses_before, "Native fast path triggers 0 JSON parses")
		root.remove_child(native_rt)
		native_rt.free()

	root.remove_child(legacy_rt)
	legacy_rt.free()


func _test_rust_runtime_quiet_tick_and_bounded_workers() -> void:
	_check(ClassDB.class_exists(&"SeedRuntimeNode"), "SeedRuntimeNode GDExtension available")
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "SeedWorldGenNode GDExtension available")
	_check(ClassDB.class_exists(&"SeedChunkJobsNode"), "SeedChunkJobsNode GDExtension available")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "SeedMicroLandscapeNode GDExtension available")
	if not (
		ClassDB.class_exists(&"SeedRuntimeNode")
		and ClassDB.class_exists(&"SeedWorldGenNode")
		and ClassDB.class_exists(&"SeedChunkJobsNode")
		and ClassDB.class_exists(&"SeedMicroLandscapeNode")
	):
		return

	# 1. SeedRuntimeNode.step_sim_ms quiet-tick fast path & exact FFI return contract
	var rt: Node = ClassDB.instantiate(&"SeedRuntimeNode") as Node
	root.add_child(rt)
	_check(bool(rt.call("open_world", TEST_SEED, "{}")), "SeedRuntimeNode.open_world succeeds")
	var contract_ok: bool = true
	for _i: int in range(60):
		var step_d: Dictionary = rt.call("step_sim_ms", 16.0) as Dictionary
		if not (
			bool(step_d.get("ok", false))
			and step_d.has("tick")
			and step_d.has("revision")
			and step_d.has("weather")
			and step_d.has("last_events")
			and step_d.has("npc_schedules")
			and step_d.has("ecology_states")
			and step_d.has("professions")
		):
			contract_ok = false
			break
	_check(contract_ok, "step_sim_ms preserves exact FFI return contract across 60 frames")
	var cache_st: Dictionary = rt.call("get_step_cache_stats") as Dictionary
	_check(int(cache_st.get("quiet_fast_path_hits", 0)) >= 30,
		"step_sim_ms hits cached VarDictionary fast path on zero-tick frames (hits=%d)" % int(cache_st.get("quiet_fast_path_hits", 0)))
	_check(int(cache_st.get("quiet_delta_skips", 0)) >= 10,
		"step_sim_ms skips serde_json::Map delta allocation on quiet ticks (skips=%d)" % int(cache_st.get("quiet_delta_skips", 0)))
	_check(int(cache_st.get("living_cache_reuses", 0)) >= 10,
		"step_sim_ms reuses cached living-world Variant entries on quiet matured ticks (reuses=%d)" % int(cache_st.get("living_cache_reuses", 0)))
	root.remove_child(rt)
	rt.free()

	# 2. Unified bounded Rust worker budget across all pools
	var env_override_str: String = OS.get_environment("SEED_MAX_WORKERS").strip_edges()
	var expected_budget: int = clampi(OS.get_processor_count() - 2, 2, 6)
	if env_override_str.is_valid_int() and int(env_override_str) >= 1:
		expected_budget = clampi(int(env_override_str), 1, 16)

	var plan_json: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH)
	_check(plan_json.length() > 1000, "Loaded capital_relief_v05.json for Rust worker checks")

	# 2a. SeedWorldGenNode ReliefWorkerPool + pooled HorizonRing
	var wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	root.add_child(wg)
	var wg_cfg: Dictionary = wg.call("configure_relief_v5", TEST_SEED, plan_json, {"worker_threads": 16}) as Dictionary
	_check(bool(wg_cfg.get("ok", false)), "SeedWorldGenNode.configure_relief_v5 succeeds")
	var wg_stats: Dictionary = wg.call("get_worker_pool_stats") as Dictionary
	var relief_workers: int = int(wg_stats.get("relief_workers", 0))
	var relief_cap: int = int(wg_stats.get("relief_cap", 0))
	_check(int(wg_stats.get("unified_budget", 0)) == expected_budget,
		"SeedWorldGenNode unified_budget matches formula (%d vs expected %d)" % [int(wg_stats.get("unified_budget", 0)), expected_budget])
	_check(relief_workers >= 1 and relief_workers <= relief_cap,
		"Requesting 16 workers clamps cleanly to relief_cap (%d <= %d)" % [relief_workers, relief_cap])

	# Verify pooled HorizonRing executes cleanly without spawning ad-hoc threads
	var hz_gen: int = int(wg.call("request_relief_horizon", 1, Vector3(-324.0, 34.0, -468.0), {}))
	_check(hz_gen > 0, "request_relief_horizon enqueues cleanly onto ReliefWorkerPool (gen=%d)" % hz_gen)
	var hz_res: Dictionary = {}
	var hz_deadline: int = Time.get_ticks_msec() + 15000
	while Time.get_ticks_msec() < hz_deadline:
		hz_res = wg.call("poll_relief_horizon", hz_gen) as Dictionary
		if bool(hz_res.get("ok", false)):
			break
		OS.delay_msec(10)
	_check(bool(hz_res.get("ok", false)), "Pooled horizon ring completes cleanly with ok=true")

	# 2b. SeedChunkJobsNode bounded BackgroundWorkers
	var cj: Node = ClassDB.instantiate(&"SeedChunkJobsNode") as Node
	root.add_child(cj)
	_check(bool(cj.call("configure_background_worker", TEST_SEED, 32.0)), "SeedChunkJobsNode configures bounded pool")
	for i: int in range(4):
		cj.call("enqueue_ring_job", i, i, 0, i, 0)
	_check(int(cj.call("dispatch_background", 4)) == 4, "SeedChunkJobsNode dispatches 4 jobs")
	var cj_drain: Dictionary = JSON.parse_string(str(cj.call("drain_background_blocking", 5000))) as Dictionary
	_check((cj_drain.get("ready", []) as Array).size() == 4, "SeedChunkJobsNode completes all 4 jobs")
	var cj_stats: Dictionary = JSON.parse_string(str(cj.call("get_background_stats"))) as Dictionary
	var chunk_workers: int = int(cj_stats.get("workers", 0))
	var chunk_cap: int = int(cj_stats.get("worker_cap", 0))
	_check(chunk_workers >= 1 and chunk_workers <= chunk_cap,
		"SeedChunkJobsNode workers bounded (%d <= %d)" % [chunk_workers, chunk_cap])

	# 2c. SeedMicroLandscapeNode bounded HabitatWorkerPool (1..2 persistent threads, no per-tile spawn)
	var ml: Node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	root.add_child(ml)
	var ml_cfg: Dictionary = ml.call("configure_habitat_v5", TEST_SEED, plan_json) as Dictionary
	_check(bool(ml_cfg.get("ok", false)), "SeedMicroLandscapeNode.configure_habitat_v5 succeeds")
	for t_idx: int in range(3):
		var enq: bool = bool(ml.call("enqueue_habitat_tile_v5", -14 + t_idx, -14, 32.0, 1))
		_check(enq, "enqueue_habitat_tile_v5(%d) succeeds on bounded pool" % t_idx)
		var pkt: Dictionary = {}
		var ml_deadline: int = Time.get_ticks_msec() + 15000
		while Time.get_ticks_msec() < ml_deadline:
			pkt = ml.call("poll_habitat_tile_v5") as Dictionary
			if not bool(pkt.get("pending", false)):
				break
			OS.delay_msec(10)
		_check(bool(pkt.get("ok", false)), "poll_habitat_tile_v5(%d) returns ok=true" % t_idx)
	var ml_stats: Dictionary = ml.call("get_habitat_worker_stats") as Dictionary
	var hab_workers: int = int(ml_stats.get("worker_count", 0))
	_check(bool(ml_stats.get("pooled", false)) and hab_workers >= 1 and hab_workers <= 2,
		"SeedMicroLandscapeNode uses bounded persistent pool of 1..2 threads (got %d)" % hab_workers)
	_check(int(ml_stats.get("jobs_completed", 0)) == 3,
		"Habitat worker pool completed all 3 tiles on reused worker(s) (got %d)" % int(ml_stats.get("jobs_completed", 0)))

	# 2d. Combined concurrent persistent Rust workers across all pools stays bounded
	var combined_workers: int = relief_workers + 1 + chunk_workers + hab_workers # +1 for lazy SupportTileWorker
	var combined_limit: int = maxi(expected_budget, 4)
	_check(combined_workers <= combined_limit,
		"Combined persistent Rust worker threads bounded (%d <= %d; relief=%d, support=1, chunk=%d, habitat=%d)"
		% [combined_workers, combined_limit, relief_workers, chunk_workers, hab_workers])

	ml.call("clear_habitat_v5")
	cj.call("shutdown")
	root.remove_child(ml)
	ml.free()
	root.remove_child(cj)
	cj.free()
	root.remove_child(wg)
	wg.free()


func _run() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_creature_distance_cadence_and_scratch_reuse()
	_test_society_path_cache_and_throttle()
	_test_world_bootstrap_zero_json_reparse()
	_test_rust_runtime_quiet_tick_and_bounded_workers()

	await process_frame
	await physics_frame
	await process_frame

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	_check(orphan_delta == 0, "Teardown orphan_delta == 0 (before=%d, after=%d, delta=%d)" % [orphans_before, orphans_after, orphan_delta])

	if _failures.is_empty():
		print("PASS headless_perf_cpu_threads: %d/%d checks passed (orphan_delta=%d)" % [_checks, _checks, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_perf_cpu_threads: %d failures out of %d checks" % [_failures.size(), _checks])
		quit(1)
