extends SceneTree

## Headless Acceptance Test for WP-060-S:
## Native Rust `gdext` Composition Packet (`build_composition_packet`, `request_refined_tile`),
## `SeedTerrainStreamer` V6 Near-Field Refined Streaming + Zero-Collision-Gap Handover + Cache
## Deduplication + V5 Fallback, and `SeedMountainCity` V6 Composition/HLOD + V5 Fallback.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v06_streaming.gd

const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"
const RELIEF_V5_PATH: String = "res://data/capital_relief_v05.json"

const TEST_SEED: int = 202606
const REFINED_BUDGET_TRIS: int = 48000
const MAX_WALKABLE_DEV_M: float = 0.02
const MAX_COMMIT_P95_MS: float = 2.0

const POS_ARCH_UNDER: Vector3 = Vector3(-324.0, 22.5, -389.0)
const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)
const HERO_TILE_X: int = -11
const HERO_TILE_Z: int = -13
const FAR_TILE_X: int = 60
const FAR_TILE_Z: int = 60


class CountingV6Hydrator:
	extends RefCounted

	var call_counts: Dictionary = {}
	var total_calls: int = 0
	var _stub_mesh: ArrayMesh = null

	func _init() -> void:
		var st := SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var v0 := Vector3(-1.5, 0.0, -1.5)
		var v1 := Vector3(1.5, 0.0, -1.5)
		var v2 := Vector3(1.5, 0.0, 1.5)
		var v3 := Vector3(-1.5, 0.0, 1.5)
		var v4 := Vector3(0.0, 3.2, 0.0)
		var tris: Array = [
			[v0, v1, v4],
			[v1, v2, v4],
			[v2, v3, v4],
			[v3, v0, v4],
		]
		for tri: Variant in tris:
			var t: Array = tri as Array
			var a: Vector3 = t[0] as Vector3
			var b: Vector3 = t[1] as Vector3
			var c: Vector3 = t[2] as Vector3
			var n: Vector3 = (c - a).cross(b - a).normalized()
			st.set_normal(n)
			st.set_color(Color(0.76, 0.42, 0.28, 1.0))
			st.add_vertex(a)
			st.set_normal(n)
			st.set_color(Color(0.76, 0.42, 0.28, 1.0))
			st.add_vertex(b)
			st.set_normal(n)
			st.set_color(Color(0.76, 0.42, 0.28, 1.0))
			st.add_vertex(c)
		_stub_mesh = st.commit()

	func extract_multimesh_parts(entry_id: String, _options: Dictionary = {}) -> Dictionary:
		total_calls += 1
		call_counts[entry_id] = int(call_counts.get(entry_id, 0)) + 1
		return {
			"hydrated_from": "counting_stub",
			"bounds": AABB(Vector3(-1.5, 0.0, -1.5), Vector3(3.0, 3.2, 3.0)),
			"parts": [
				{
					"name": "StubPart",
					"mesh": _stub_mesh,
					"local_xform": Transform3D.IDENTITY,
				}
			],
		}

	func max_calls_per_id() -> int:
		var m: int = 0
		for v: Variant in call_counts.values():
			m = maxi(m, int(v))
		return m


var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _wg: Node = null
var _streamer: SeedTerrainStreamer = null

var _comp_json: String = ""
var _comp_dict: Dictionary = {}
var _v5_plan_json: String = ""
var _v5_plan_dict: Dictionary = {}
var _comp_pkt: Dictionary = {}
var _saved_refined_pkt: Dictionary = {}

# Streaming & physics verification state
var _stream_tick: int = 0
var _jolt_hits: int = 0
var _jolt_misses: int = 0
var _handover_substage: int = 0
var _staging_pump_ticks: int = 0

# Summary metrics
var _packet_hash: String = ""
var _blocks_count: int = 0
var _buildings_count: int = 0
var _arcades_count: int = 0
var _hlod_clusters_count: int = 0
var _refined_tris: int = 0
var _refined_voxel_m: float = 0.0
var _refined_walkable_dev_m: float = 0.0
var _stream_cache_hits: int = 0
var _stream_p95_ms: float = 0.0
var _stream_dup_loads: int = 0
var _stream_gap_frames: int = 0
var _city_v6_batches: int = 0
var _city_v6_dup_loads: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_streaming: " + msg)


func _raycast_vertical(x: float, from_y: float, to_y: float, z: float) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
		Vector3(x, from_y, z),
		Vector3(x, to_y, z)
	)
	q.collide_with_areas = false
	q.collide_with_bodies = true
	return space.intersect_ray(q)


func _count_box_meshes_recursive(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh is BoxMesh:
			count += 1
	elif node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		if mmi.multimesh != null and mmi.multimesh.mesh is BoxMesh:
			count += 1
	for ch: Node in node.get_children():
		count += _count_box_meshes_recursive(ch)
	return count


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_setup_and_composition_packet()
			if _wg == null or not _comp_pkt.get("ok", false):
				_phase = 4
			else:
				_phase = 1
		1:
			_phase_1_refined_tile_bridge()
			_phase = 2
			_wait_frames = 1
		2:
			_phase_2_terrain_streamer_v6_tick()
		3:
			_phase_3_mountain_city_v6_and_v5_fallback()
			_phase = 4
		4:
			_phase_4_teardown()
			_phase = 5
			_wait_frames = 3
		5:
			_phase_5_verify_zero_leaks_and_finish()
			_phase = 6
	return false


func _phase_0_setup_and_composition_packet() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"must execute strictly in headless mode (got %s)" % DisplayServer.get_name()
	)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "SeedWorldGenNode GDExtension class must be registered")
	if not ClassDB.class_exists(&"SeedWorldGenNode"):
		return

	_comp_json = FileAccess.get_file_as_string(COMPOSITION_V6_PATH)
	_check(not _comp_json.is_empty(), "capital_composition_v06.json must exist and be readable")
	var parsed_comp: Variant = JSON.parse_string(_comp_json)
	_check(parsed_comp is Dictionary, "capital_composition_v06.json must parse to Dictionary")
	if parsed_comp is Dictionary:
		_comp_dict = parsed_comp as Dictionary

	_v5_plan_json = FileAccess.get_file_as_string(RELIEF_V5_PATH)
	_check(not _v5_plan_json.is_empty(), "capital_relief_v05.json must exist and be readable")
	var parsed_v5: Variant = JSON.parse_string(_v5_plan_json)
	_check(parsed_v5 is Dictionary, "capital_relief_v05.json must parse to Dictionary")
	if parsed_v5 is Dictionary:
		_v5_plan_dict = parsed_v5 as Dictionary

	_stage = Node3D.new()
	_stage.name = "HeadlessV06StreamingStage"
	root.add_child(_stage)

	_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	_wg.name = "SeedWorldGenV6"
	_stage.add_child(_wg)

	_check(_wg.has_method("build_composition_packet"), "SeedWorldGenNode must expose build_composition_packet()")
	_check(_wg.has_method("request_refined_tile"), "SeedWorldGenNode must expose request_refined_tile()")
	if not _wg.has_method("build_composition_packet") or not _wg.has_method("request_refined_tile"):
		return

	# Verify deterministic v6 composition packet across repeated String and Dictionary inputs
	var pkt_str_1: Dictionary = _wg.call("build_composition_packet", _comp_json, TEST_SEED) as Dictionary
	var pkt_str_2: Dictionary = _wg.call("build_composition_packet", _comp_json, TEST_SEED) as Dictionary
	var pkt_dict: Dictionary = _wg.call("build_composition_packet", _comp_dict, TEST_SEED) as Dictionary
	_comp_pkt = pkt_str_1

	_check(bool(pkt_str_1.get("ok", false)), "build_composition_packet(json) must succeed: %s" % str(pkt_str_1.get("error", "")))
	_check(bool(pkt_str_2.get("ok", false)), "build_composition_packet(json) repeat must succeed")
	_check(bool(pkt_dict.get("ok", false)), "build_composition_packet(dict) must succeed: %s" % str(pkt_dict.get("error", "")))
	_check(int(pkt_str_1.get("schema_version", 0)) == 6, "composition packet schema_version must equal 6")
	_check(bool(pkt_str_1.get("fallback_v5_ready", false)), "composition packet must declare fallback_v5_ready = true")

	var hash1: String = str(pkt_str_1.get("packet_hash", ""))
	var hash2: String = str(pkt_str_2.get("packet_hash", ""))
	var hash3: String = str(pkt_dict.get("packet_hash", ""))
	_packet_hash = hash1
	_check(hash1.length() == 64, "packet_hash must be a 64-hex SHA-256 digest (got len=%d)" % hash1.length())
	_check(hash1 == hash2, "packet_hash must be deterministic across repeated JSON calls")
	_check(hash1 == hash3, "packet_hash must match between JSON String and Dictionary inputs")

	var blocks: Array = pkt_str_1.get("blocks", []) as Array if (pkt_str_1.get("blocks", null) is Array) else []
	var buildings: Array = pkt_str_1.get("buildings", []) as Array if (pkt_str_1.get("buildings", null) is Array) else []
	var streets: Dictionary = pkt_str_1.get("streets", {}) as Dictionary if (pkt_str_1.get("streets", null) is Dictionary) else {}
	var waterfront: Dictionary = pkt_str_1.get("waterfront", {}) as Dictionary if (pkt_str_1.get("waterfront", null) is Dictionary) else {}
	var arcades: Array = pkt_str_1.get("arcades", []) as Array if (pkt_str_1.get("arcades", null) is Array) else []
	var hab_excl: Dictionary = pkt_str_1.get("habitat_exclusions", {}) as Dictionary if (pkt_str_1.get("habitat_exclusions", null) is Dictionary) else {}
	var rock_forms: Dictionary = pkt_str_1.get("rock_formations", {}) as Dictionary if (pkt_str_1.get("rock_formations", null) is Dictionary) else {}
	var hlod_clusters: Array = pkt_str_1.get("hlod_clusters", []) as Array if (pkt_str_1.get("hlod_clusters", null) is Array) else []

	_blocks_count = blocks.size()
	_buildings_count = buildings.size()
	_arcades_count = arcades.size()
	_hlod_clusters_count = hlod_clusters.size()

	_check(_blocks_count >= 20, "v6 packet must contain >= 20 solved urban blocks (got %d)" % _blocks_count)
	_check(_buildings_count >= 100, "v6 packet must contain >= 100 roof-sea buildings (got %d)" % _buildings_count)
	var street_edges: Array = streets.get("edges", []) as Array if (streets.get("edges", null) is Array) else []
	_check(street_edges.size() >= 10, "v6 packet streets must contain >= 10 edges (got %d)" % street_edges.size())

	var wf_bath: Dictionary = waterfront.get("bathymetry", {}) as Dictionary if (waterfront.get("bathymetry", null) is Dictionary) else {}
	var wf_stats: Dictionary = wf_bath.get("stats", {}) as Dictionary if (wf_bath.get("stats", null) is Dictionary) else {}
	var wf_quays: Array = waterfront.get("quays", []) as Array if (waterfront.get("quays", null) is Array) else []
	var wf_bridges: Array = waterfront.get("bridges", []) as Array if (waterfront.get("bridges", null) is Array) else []
	_check(bool(wf_stats.get("is_non_constant", false)), "v6 waterfront bathymetry must be non-constant")
	_check(wf_quays.size() >= 1, "v6 waterfront must solve >= 1 quay (got %d)" % wf_quays.size())
	_check(wf_bridges.size() >= 1, "v6 waterfront must solve >= 1 multi-arch bridge (got %d)" % wf_bridges.size())

	_check(_arcades_count >= 1, "v6 packet must contain >= 1 solved vaulted arcade run (got %d)" % _arcades_count)
	var max_blank_run: float = 0.0
	var backing_violations: int = 0
	for run_v: Variant in arcades:
		if run_v is Dictionary:
			var rm: Dictionary = (run_v as Dictionary).get("metrics", {}) as Dictionary
			max_blank_run = maxf(max_blank_run, float(rm.get("max_contiguous_blank_run_m", 0.0)))
			backing_violations += int(rm.get("passable_backing_violations", 0))
	_check(max_blank_run <= 18.0 + 1e-3, "arcade max_contiguous_blank_run_m must be <= 18.0m (got %.2f)" % max_blank_run)
	_check(backing_violations == 0, "arcade passable_backing_violations must be 0 (got %d)" % backing_violations)

	var excl_list: Array = hab_excl.get("aabb_exclusions_xz", []) as Array if (hab_excl.get("aabb_exclusions_xz", null) is Array) else []
	_check(excl_list.size() >= 1, "v6 habitat_exclusions must contain real-AABB exclusions (got %d)" % excl_list.size())
	_check(int(hab_excl.get("community_count", 0)) >= 1, "v6 habitat communities must be generated")

	var forms_list: Array = rock_forms.get("formations", []) as Array if (rock_forms.get("formations", null) is Array) else []
	_check(forms_list.size() >= 1, "v6 rock_formations must contain >= 1 formation (got %d)" % forms_list.size())
	_check(_hlod_clusters_count >= 20, "v6 hlod_clusters must contain >= 20 clusters (got %d)" % _hlod_clusters_count)


func _phase_1_refined_tile_bridge() -> void:
	# Configure authoritative v0.5 relief runtime on SeedWorldGenNode
	var cfg_v5: Dictionary = _wg.call("configure_relief_v5", TEST_SEED, _v5_plan_json, {"worker_threads": 2}) as Dictionary
	_check(bool(cfg_v5.get("ok", false)), "configure_relief_v5 must succeed: %s" % str(cfg_v5.get("error", "")))

	if _wg.has_method("set_refinement_focus_v6"):
		_wg.call("set_refinement_focus_v6", POS_ARCH_UNDER)

	# 1a. Near-field hero cliff/arch tile (-11, -13) within triangle budget
	var ref_pkt: Dictionary = _wg.call("request_refined_tile", HERO_TILE_X, HERO_TILE_Z, REFINED_BUDGET_TRIS, "High") as Dictionary
	_saved_refined_pkt = ref_pkt
	_check(bool(ref_pkt.get("ok", false)), "request_refined_tile near-field must succeed")
	_check(int(ref_pkt.get("schema_version", 0)) == 6, "request_refined_tile schema_version must be 6")
	_check(bool(ref_pkt.get("refined", false)), "near-field hero tile (-11, -13) must be refined")
	_check(not bool(ref_pkt.get("fallback_used", true)), "near-field hero tile under budget must not fall back")

	_refined_voxel_m = float(ref_pkt.get("finest_voxel_size_m", 1.0))
	_refined_tris = int(ref_pkt.get("output_visual_triangles", 0))
	_refined_walkable_dev_m = float(ref_pkt.get("max_walkable_deviation_m", 99.0))
	var ref_pos: PackedVector3Array = ref_pkt.get("positions", PackedVector3Array()) as PackedVector3Array
	var ref_col: PackedVector3Array = ref_pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array

	_check(
		_refined_voxel_m >= 0.125 - 1e-4 and _refined_voxel_m <= 0.25 + 1e-4,
		"finest_voxel_size_m must be within [0.125, 0.25]m (got %.4f)" % _refined_voxel_m
	)
	_check(
		_refined_tris > 0 and _refined_tris <= REFINED_BUDGET_TRIS,
		"output_visual_triangles (%d) must be in (0, %d]" % [_refined_tris, REFINED_BUDGET_TRIS]
	)
	_check(
		_refined_walkable_dev_m <= MAX_WALKABLE_DEV_M + 1e-5,
		"max_walkable_deviation_m (%.5fm) must be <= %.2fm" % [_refined_walkable_dev_m, MAX_WALKABLE_DEV_M]
	)
	_check(bool(ref_pkt.get("collider_parity_ok", false)), "refined tile collider_parity_ok must be true")
	_check(ref_pos.size() > 0, "refined tile must return non-empty positions")
	_check(ref_col.size() > 0, "refined tile must return intact authoritative collider_tris")

	# 1b. Budget exhausted -> clean graceful fallback with intact collider
	var zero_pkt: Dictionary = _wg.call("request_refined_tile", HERO_TILE_X, HERO_TILE_Z, 0, "High") as Dictionary
	_check(bool(zero_pkt.get("ok", false)), "budget-exhausted request_refined_tile must succeed cleanly")
	_check(not bool(zero_pkt.get("refined", true)), "budget=0 must not refine")
	_check(bool(zero_pkt.get("fallback_used", false)), "budget=0 must set fallback_used = true")
	_check(
		str(zero_pkt.get("fallback_reason", "")) == "budget_exhausted",
		"budget=0 fallback_reason must be budget_exhausted (got %s)" % str(zero_pkt.get("fallback_reason", ""))
	)
	_check(bool(zero_pkt.get("collider_parity_ok", false)), "budget-exhausted fallback must preserve collider parity")
	_check((zero_pkt.get("collider_tris", PackedVector3Array()) as PackedVector3Array).size() > 0, "budget-exhausted fallback must keep collider_tris")

	# 1c. Outside near-field -> graceful fallback without wasting refinement budget
	var far_pkt: Dictionary = _wg.call("request_refined_tile", FAR_TILE_X, FAR_TILE_Z, REFINED_BUDGET_TRIS, "High") as Dictionary
	_check(bool(far_pkt.get("ok", false)), "outside-near-field request_refined_tile must succeed cleanly")
	_check(not bool(far_pkt.get("refined", true)), "tile (60, 60) outside near-field must not refine")
	_check(bool(far_pkt.get("fallback_used", false)), "tile (60, 60) must set fallback_used = true")
	_check(
		str(far_pkt.get("fallback_reason", "")) == "outside_near_field",
		"far tile fallback_reason must be outside_near_field (got %s)" % str(far_pkt.get("fallback_reason", ""))
	)
	_check(float(far_pkt.get("max_walkable_deviation_m", 1.0)) <= MAX_WALKABLE_DEV_M, "far tile deviation must be <= 0.02m")
	_check(bool(far_pkt.get("collider_parity_ok", false)), "far tile collider_parity_ok must be true")

	# Prepare SeedTerrainStreamer for Phase 2
	_streamer = SeedTerrainStreamer.new()
	_streamer.name = "SeedTerrainStreamerV6"
	_stage.add_child(_streamer)

	var cfg_v6: Dictionary = _streamer.configure_relief_v6(
		_wg,
		_v5_plan_dict,
		_comp_pkt,
		null,
		null,
		null,
		{
			"seed": TEST_SEED,
			"plan_json": _v5_plan_json,
			"quality_tier": "High",
			"worker_threads": 2,
			"refined_tile_budget_tris": REFINED_BUDGET_TRIS,
			"near_field_radius_tiles": 2,
		}
	)
	_check(bool(cfg_v6.get("ok", false)), "SeedTerrainStreamer.configure_relief_v6 must succeed")
	_check(bool(cfg_v6.get("v6_active", false)), "configure_relief_v6 must activate v6 refinement")
	_check(int(cfg_v6.get("schema_version", 0)) == 6, "configure_relief_v6 schema_version must be 6")
	_check(_streamer.is_relief_v6_active(), "is_relief_v6_active() must return true")


func _probe_jolt_at(pos: Vector3, tag: String) -> void:
	var hit: Dictionary = _raycast_vertical(pos.x, pos.y + 120.0, pos.y - 120.0, pos.z)
	if hit.is_empty():
		_jolt_misses += 1
		_check(false, "Jolt vertical raycast missed terrain during %s at (%.1f, %.1f)" % [tag, pos.x, pos.z])
	else:
		_jolt_hits += 1


func _phase_2_terrain_streamer_v6_tick() -> void:
	if _stream_tick < 3:
		var focus: Vector3 = POS_ARCH_UNDER if _stream_tick < 2 else POS_HYDRO_MILL
		var st: Dictionary = _streamer.stream_relief_v6_around(focus, 1, MAX_COMMIT_P95_MS)
		_check(bool(st.get("ok", false)), "stream_relief_v6_around tick %d must succeed" % _stream_tick)
		_probe_jolt_at(focus, "stream_tick_%d" % _stream_tick)
		_stream_tick += 1
		return

	if _handover_substage == 0:
		# Step 1: Queue legacy v5 LOD 1 tile packet via time-sliced compat path -> automatic v5 fallback
		var v5_lod1: Dictionary = _wg.call("build_relief_tile_sync", HERO_TILE_X, HERO_TILE_Z, 1) as Dictionary
		var r1: Dictionary = _streamer.install_tile_packet_compat(v5_lod1, true)
		_check(bool(r1.get("ok", false)), "v5 LOD1 compat install must succeed")
		_check(bool(r1.get("fallback_v5_used", false)), "v5 LOD1 compat install must mark fallback_v5_used = true")
		_check(int(r1.get("collision_gap_frames", -1)) == 0, "v5 LOD1 install must have collision_gap_frames == 0")
		_probe_jolt_at(POS_ARCH_UNDER, "after_v5_lod1_begin")
		_staging_pump_ticks = 0
		_handover_substage = 1
		return

	if _handover_substage == 1:
		# Pump time-sliced LOD 1 staging within 2ms budget while verifying live Jolt hits EVERY tick!
		_streamer.pump_v6_staging_budget(POS_ARCH_UNDER, MAX_COMMIT_P95_MS)
		_probe_jolt_at(POS_ARCH_UNDER, "lod1_staging_tick_%d" % _staging_pump_ticks)
		_staging_pump_ticks += 1
		if _streamer.is_tile_staging(HERO_TILE_X, HERO_TILE_Z) and _staging_pump_ticks < 200:
			return
		_check(not _streamer.is_tile_staging(HERO_TILE_X, HERO_TILE_Z), "v5 LOD1 staged handover must complete cleanly")
		# Step 2: Upgrade LOD1 -> v6 refined LOD 0 under budget using time-sliced staging -> P95 <= 2ms & 0 collision gap!
		# Restore POS_ARCH_UNDER focus (tick 2 shifted focus to POS_HYDRO_MILL while tick 0/1 now uses v7 0.0625m path)
		# so Step 2 installs & caches the exact POS_ARCH_UNDER v6 refined tile re-used in Step 5.
		if _wg.has_method("set_refinement_focus_v6"):
			_wg.call("set_refinement_focus_v6", POS_ARCH_UNDER)
		var r2: Dictionary = _streamer.request_and_install_refined_tile_v6(HERO_TILE_X, HERO_TILE_Z, REFINED_BUDGET_TRIS, "High", true)
		_check(bool(r2.get("ok", false)), "LOD1 -> v6 refined staged upgrade must succeed")
		_check(bool(r2.get("refined", false)), "upgraded hero tile must be refined")
		_check(int(r2.get("collision_gap_frames", -1)) == 0, "LOD1 -> v6 refined begin must have collision_gap_frames == 0")
		_check(int(r2.get("duplicate_model_loads", -1)) == 0, "LOD1 -> v6 refined must have duplicate_model_loads == 0")
		_probe_jolt_at(POS_ARCH_UNDER, "after_v6_refined_begin")
		_staging_pump_ticks = 0
		_handover_substage = 2
		return

	if _handover_substage == 2:
		# Pump time-sliced v6 refined LOD 0 staging within 2ms budget while verifying live Jolt hits EVERY tick!
		var p2: Dictionary = _streamer.pump_v6_staging_budget(POS_ARCH_UNDER, MAX_COMMIT_P95_MS)
		_probe_jolt_at(POS_ARCH_UNDER, "v6_staging_tick_%d" % _staging_pump_ticks)
		_staging_pump_ticks += 1
		if _streamer.is_tile_staging(HERO_TILE_X, HERO_TILE_Z) and _staging_pump_ticks < 200:
			return
		_check(not _streamer.is_tile_staging(HERO_TILE_X, HERO_TILE_Z), "v6 refined LOD0 staged handover must complete cleanly")
		_check(int(p2.get("collision_gap_frames", -1)) == 0, "v6 refined LOD0 staged swap must have collision_gap_frames == 0")

		# Step 3: Repeat request on already-refined tile -> instant resident cache hit, 0 duplicate loads
		var r3: Dictionary = _streamer.request_and_install_refined_tile_v6(HERO_TILE_X, HERO_TILE_Z, REFINED_BUDGET_TRIS, "High", true)
		_check(bool(r3.get("ok", false)), "repeat refined request must succeed")
		_check(bool(r3.get("cache_hit", false)), "repeat refined request must hit resident cache")
		_check(int(r3.get("duplicate_model_loads", -1)) == 0, "repeat refined request must keep duplicate_model_loads == 0")
		_probe_jolt_at(POS_ARCH_UNDER, "after_v6_resident_cache_hit")

		# Step 4: Drop back to legacy v5 LOD 0 packet (same collider fast-path, < 1ms!) -> v5 fallback, 0 gap
		var v5_lod0: Dictionary = _wg.call("build_relief_tile_sync", HERO_TILE_X, HERO_TILE_Z, 0) as Dictionary
		var r4: Dictionary = _streamer.install_tile_packet_compat(v5_lod0, true)
		_check(bool(r4.get("ok", false)), "v6 -> v5 LOD0 compat fallback must succeed")
		_check(bool(r4.get("fallback_v5_used", false)), "v6 -> v5 LOD0 must mark fallback_v5_used = true")
		_check(int(r4.get("collision_gap_frames", -1)) == 0, "v6 -> v5 LOD0 swap must have collision_gap_frames == 0")
		_probe_jolt_at(POS_ARCH_UNDER, "after_v5_lod0_fallback")

		# Step 5: Re-install saved v6 refined packet -> hits ArrayMesh cache & fast-path swap (< 1ms!)
		var r5: Dictionary = _streamer.install_tile_packet_compat(_saved_refined_pkt, true)
		_check(bool(r5.get("ok", false)), "cached v6 refined re-install must succeed")
		_check(bool(r5.get("cache_hit", false)), "re-installing previously built v6 refined tile must hit ArrayMesh cache")
		_check(float(r5.get("commit_ms", 99.0)) <= MAX_COMMIT_P95_MS, "cached v6 refined fast-path swap must be <= 2.0ms (got %.3f)" % float(r5.get("commit_ms", 99.0)))
		_check(int(r5.get("collision_gap_frames", -1)) == 0, "cached v6 re-install must have collision_gap_frames == 0")
		_check(int(r5.get("duplicate_model_loads", -1)) == 0, "cached v6 re-install must keep duplicate_model_loads == 0")
		_probe_jolt_at(POS_ARCH_UNDER, "after_v6_cached_reinstall")

		# Step 6: Verify automatic v5 fallback when legacy v5 plan dict is passed into configure_relief_v6
		var fb_streamer := SeedTerrainStreamer.new()
		fb_streamer.name = "SeedTerrainStreamerV5FallbackProbe"
		_stage.add_child(fb_streamer)
		var fb_cfg: Dictionary = fb_streamer.configure_relief_v6(
			_wg,
			_v5_plan_dict,
			_v5_plan_dict,
			null,
			null,
			null,
			{"seed": TEST_SEED, "plan_json": _v5_plan_json, "quality_tier": "Medium", "worker_threads": 1}
		)
		_check(bool(fb_cfg.get("ok", false)), "configure_relief_v6 with legacy v5 dict must succeed via fallback")
		_check(bool(fb_cfg.get("fallback_v5_used", false)), "configure_relief_v6 with legacy v5 dict must set fallback_v5_used = true")
		_check(str(fb_cfg.get("mode", "")) == "v5_fallback", "legacy v5 dict mode must equal v5_fallback")
		fb_streamer.clear_terrain()
		_stage.remove_child(fb_streamer)
		fb_streamer.free()

		var stats: Dictionary = _streamer.get_v6_streaming_stats()
		_stream_cache_hits = int(stats.get("v6_cache_hits", 0))
		_stream_p95_ms = float(stats.get("v6_p95_commit_ms", 0.0))
		_stream_dup_loads = int(stats.get("duplicate_model_loads", -1))
		_stream_gap_frames = int(stats.get("collision_gap_frames", -1))

		_check(_stream_dup_loads == 0, "SeedTerrainStreamer duplicate_model_loads must be 0 (got %d)" % _stream_dup_loads)
		_check(_stream_gap_frames == 0, "SeedTerrainStreamer collision_gap_frames must be 0 (got %d)" % _stream_gap_frames)
		_check(int(stats.get("underfoot_missing_count", -1)) == 0, "underfoot_missing_count must be 0")
		_check(_stream_cache_hits >= 2, "v6_cache_hits must be >= 2 (got %d)" % _stream_cache_hits)
		_check(_stream_p95_ms <= MAX_COMMIT_P95_MS, "v6_p95_commit_ms (%.3f ms) must be <= %.1f ms" % [_stream_p95_ms, MAX_COMMIT_P95_MS])
		_check(int(stats.get("refined_tiles", 0)) >= 1, "at least 1 refined tile must be resident")
		_check(int(stats.get("fallback_v5_tiles", 0)) >= 2, "v5 compat fallback tiles must be counted")
		_check(_jolt_misses == 0, "live Jolt raycast misses during LOD/refinement handover must be 0 (got %d)" % _jolt_misses)

		_handover_substage = 3
		_phase = 3
		return


func _phase_3_mountain_city_v6_and_v5_fallback() -> void:
	SeedMountainCity.clear_v6_asset_cache()
	var hydrator := CountingV6Hydrator.new()

	# 3a. Build v6 composition patch through standard build_city_patch() dispatcher
	_check(SeedMountainCity.is_v6_composition_packet(_comp_pkt), "is_v6_composition_packet must recognize v6 packet")
	var v6_patch_1: Node3D = SeedMountainCity.build_city_patch(
		_comp_pkt,
		hydrator,
		{"node_name": "MountainCityV6Run1"}
	)
	_check(v6_patch_1 != null, "build_city_patch(v6) must return a valid Node3D")
	_stage.add_child(v6_patch_1)

	var st1: Dictionary = v6_patch_1.get_meta("stats", {}) as Dictionary
	_check(int(v6_patch_1.get_meta("schema_version", 0)) == 6, "v6 city patch schema_version must be 6")
	_check(not bool(v6_patch_1.get_meta("fallback_v5_used", true)), "v6 city patch must not mark fallback_v5_used")
	_check(str(v6_patch_1.get_meta("packet_hash", "")) == _packet_hash, "v6 city patch must propagate packet_hash")

	for req_group: String in [
		"Plinths",
		"RetainingWalls",
		"UrbanBlocks",
		"VaultedArcades",
		"WaterfrontConnectors",
		"CitadelCrown",
		"ClimbingStreets",
		"VaultedBridges",
	]:
		_check(v6_patch_1.get_node_or_null(req_group) != null, "v6 city patch must contain child group %s" % req_group)

	_city_v6_batches = int(st1.get("multimesh_batch_count", 0))
	_city_v6_dup_loads = int(st1.get("duplicate_model_loads", -1))

	_check(int(st1.get("block_count", 0)) >= 20, "v6 city patch block_count must be >= 20 (got %d)" % int(st1.get("block_count", 0)))
	_check(int(st1.get("building_count", 0)) >= 100, "v6 city patch building_count must be >= 100 (got %d)" % int(st1.get("building_count", 0)))
	_check(_city_v6_batches >= 20, "v6 city patch multimesh_batch_count must be >= 20 (got %d)" % _city_v6_batches)
	_check(int(st1.get("hlod_cluster_count", 0)) >= 20, "v6 city patch hlod_cluster_count must be >= 20")
	_check(int(st1.get("arcade_run_count", 0)) >= 1, "v6 city patch arcade_run_count must be >= 1")
	_check(int(st1.get("waterfront_quay_count", 0)) >= 1, "v6 city patch waterfront_quay_count must be >= 1")
	_check(int(st1.get("citadel_structure_count", 0)) >= 1, "v6 city patch citadel_structure_count must be >= 1")
	_check(_city_v6_dup_loads == 0, "v6 city patch duplicate_model_loads must be 0 (got %d)" % _city_v6_dup_loads)
	_check(hydrator.max_calls_per_id() == 1, "hydrator must be called at most ONCE per unique entry_id (got max=%d)" % hydrator.max_calls_per_id())
	_check(_count_box_meshes_recursive(v6_patch_1) == 0, "v6 city patch must emit 0 BoxMesh placeholders")

	# 3b. Second build of same v6 packet must hit shared cache with ZERO extra hydrator loads!
	var calls_before_run2: int = hydrator.total_calls
	var v6_patch_2: Node3D = SeedMountainCity.build_v6_composition_patch(
		_comp_pkt,
		hydrator,
		{"node_name": "MountainCityV6Run2"}
	)
	_stage.add_child(v6_patch_2)
	var cache_stats: Dictionary = SeedMountainCity.get_v6_asset_cache_stats()
	_check(
		hydrator.total_calls == calls_before_run2,
		"second v6 build must trigger 0 extra hydrator loads (before=%d after=%d)" % [calls_before_run2, hydrator.total_calls]
	)
	_check(int(cache_stats.get("duplicate_model_loads", -1)) == 0, "shared v6 asset cache duplicate_model_loads must be 0")
	_check(int(cache_stats.get("unique_assets_cached", 0)) >= 5, "shared v6 asset cache must hold deduplicated unique assets")

	# 3c. Legacy v5 solution fallback via BOTH build_city_patch() and build_v6_composition_patch()
	var v5_sol: Dictionary = SeedMountainCity.build_solution_from_plan_dict(_v5_plan_dict)
	_check(not SeedMountainCity.is_v6_composition_packet(v5_sol), "is_v6_composition_packet must return false for legacy v5 solution")

	var v5_patch_compat: Node3D = SeedMountainCity.build_city_patch(
		v5_sol,
		null,
		{"node_name": "MountainCityV5Compat"}
	)
	_stage.add_child(v5_patch_compat)
	var st_v5_compat: Dictionary = v5_patch_compat.get_meta("stats", {}) as Dictionary
	_check(int(v5_patch_compat.get_meta("schema_version", 0)) == 5, "legacy v5 build_city_patch must keep schema_version = 5")
	_check(int(st_v5_compat.get("plinth_count", 0)) >= 1, "legacy v5 patch must build >= 1 plinth")
	_check(int(st_v5_compat.get("street_edge_count", 0)) >= 1, "legacy v5 patch must build >= 1 street edge")
	_check(int(st_v5_compat.get("retaining_wall_count", 0)) >= 1, "legacy v5 patch must build >= 1 retaining wall")

	var v5_patch_fb: Node3D = SeedMountainCity.build_v6_composition_patch(
		v5_sol,
		null,
		{"node_name": "MountainCityV6ToV5Fallback"}
	)
	_stage.add_child(v5_patch_fb)
	var st_v5_fb: Dictionary = v5_patch_fb.get_meta("stats", {}) as Dictionary
	_check(int(v5_patch_fb.get_meta("schema_version", 0)) == 5, "v6->v5 fallback must emit schema_version = 5")
	_check(bool(v5_patch_fb.get_meta("fallback_v5_used", false)), "v6->v5 fallback must set fallback_v5_used = true")
	_check(int(st_v5_fb.get("plinth_count", 0)) >= 1, "v6->v5 fallback must preserve plinths")
	_check(int(st_v5_fb.get("street_edge_count", 0)) >= 1, "v6->v5 fallback must preserve streets")

	# Free city patches cleanly
	for p: Node3D in [v6_patch_1, v6_patch_2, v5_patch_compat, v5_patch_fb]:
		if p != null and is_instance_valid(p):
			if p.get_parent() != null:
				p.get_parent().remove_child(p)
			p.free()


func _phase_4_teardown() -> void:
	if _streamer != null and is_instance_valid(_streamer):
		_streamer.clear_terrain()
	SeedMountainCity.clear_v6_asset_cache()
	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null
	_wg = null
	_streamer = null
	_comp_pkt.clear()
	_saved_refined_pkt.clear()


func _phase_5_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(
		final_orphans == _baseline_orphans,
		"zero orphan node leaks required (baseline=%d final=%d)" % [_baseline_orphans, final_orphans]
	)
	_check(
		active_phys == 0,
		"zero active Jolt physics RIDs required after teardown (got %d)" % active_phys
	)

	if _failures.is_empty():
		print(
			"PASS: headless_v06_streaming (%d/%d checks passed | hash=%s | blocks=%d buildings=%d arcades=%d hlod=%d | refined_tris=%d voxel=%.3fm dev=%.4fm | cache_hits=%d p95_commit=%.3fms dup_loads=%d gap_frames=%d jolt_hits=%d | city_batches=%d city_dup=%d | orphans=%d phys_rids=%d)"
			% [
				_checks,
				_checks,
				_packet_hash.substr(0, 12),
				_blocks_count,
				_buildings_count,
				_arcades_count,
				_hlod_clusters_count,
				_refined_tris,
				_refined_voxel_m,
				_refined_walkable_dev_m,
				_stream_cache_hits,
				_stream_p95_ms,
				_stream_dup_loads,
				_stream_gap_frames,
				_jolt_hits,
				_city_v6_batches,
				_city_v6_dup_loads,
				final_orphans - _baseline_orphans,
				active_phys,
			]
		)
		quit(0)
	else:
		printerr("FAIL: headless_v06_streaming (%d failures out of %d checks):" % [_failures.size(), _checks])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)
