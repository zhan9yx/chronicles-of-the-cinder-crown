extends SceneTree

## Headless Acceptance Test for WP-050-Q (`地形流送与编辑`):
## Real `SeedWorldGenNode` + `SeedMicroLandscapeRuntime` (`SeedMicroLandscapeNode`) +
## `Horizon` + `SeedTerrainStreamer` + `SeedReliefTileQueue` under live Jolt 3D physics.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v05_streaming.gd

const PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const MICRO_RUNTIME_SCRIPT: Script = preload("res://scripts/seed_micro_landscape_runtime.gd")

const TEST_SEED: int = 202604
const MAX_TERRAIN_TRIS: int = 250000
const MAX_HORIZON_TRIS: int = 120000
const MAX_COMMIT_P95_MS: float = 2.0
const BASE_SETTLE_TIMEOUT_MS: int = 90000

const POS_MARKET: Vector3 = Vector3(-180.0, 12.0, -370.0)
const POS_ARCH_UNDER: Vector3 = Vector3(-324.0, 15.0, -389.0)
const POS_HYDRO_MILL: Vector3 = Vector3(-324.0, 34.0, -468.0)
const POS_GUILD_CORNER: Vector3 = Vector3(-196.0, 54.0, -568.0)

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _world_env: WorldEnvironment = null
var _sun: DirectionalLight3D = null
var _wg: Node = null
var _horizon: Horizon = null
var _micro_runtime: Node3D = null
var _hydrator: RefCounted = null
var _streamer: SeedTerrainStreamer = null
var _plan_dict: Dictionary = {}
var _plan_json: String = ""

# Multi-frame streaming & traversal state
var _async_pump_ticks: int = 0
var _async_settle_started_ms: int = 0
var _async_settle_elapsed_ms: int = 0
var _traversal_points: Array[Vector3] = []
var _traversal_idx: int = 0
var _traversal_jolt_hits: int = 0
var _traversal_jolt_misses: int = 0
var _arch_jolt_verified: bool = false

# Edit & atomic swap verification state
var _edit_substage: int = 0
var _edit_pos: Vector3 = Vector3(-440.0, 30.0, -435.0)
var _edit_before_y: float = 0.0
var _edit_jolt_before_y: float = 0.0
var _edit_momentary_drops: int = 0
var _edit_wait_ticks: int = 0

# LRU eviction substate
var _lru_substage: int = 0

# Summary metrics
var _peak_terrain_tris: int = 0
var _steady_p95_commit_ms: float = 0.0
var _steady_last_commit_ms: float = 0.0
var _steady_loaded_tiles: int = 0
var _steady_habitat_tiles: int = 0
var _final_lru_evictions: int = 0
var _final_dropped_stale: int = 0
var _final_underfoot_missing: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v05_streaming: " + msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_configure_and_spawn()
			if not _failures.is_empty() and (_streamer == null or not _streamer.is_relief_v5_active()):
				_phase = 5
			else:
				_phase = 1
				_wait_frames = 1
		1:
			_phase_1_stream_async_rings_tick()
		2:
			_phase_2_rapid_traversal_tick()
		3:
			_phase_3_relief_edits_tick()
		4:
			_phase_4_quality_tier_and_lru_tick()
		5:
			_phase_5_teardown()
			_phase = 6
			_wait_frames = 2
		6:
			_phase_6_verify_zero_leaks_and_finish()
			_phase = 7
	return false


func _raycast_vertical(x: float, from_y: float, to_y: float, z: float) -> Dictionary:
	var space: PhysicsDirectSpaceState3D = root.world_3d.direct_space_state
	var q: PhysicsRayQueryParameters3D = PhysicsRayQueryParameters3D.create(
		Vector3(x, from_y, z),
		Vector3(x, to_y, z)
	)
	q.collide_with_bodies = true
	q.collide_with_areas = false
	return space.intersect_ray(q)


func _resolve_catalog_manifest_path() -> String:
	if FileAccess.file_exists(CATALOG_MANIFEST_PATH):
		return CATALOG_MANIFEST_PATH
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var repo_root: String = godot_abs.get_base_dir()
	var dot_git: String = repo_root.path_join(".git")
	if FileAccess.file_exists(dot_git):
		var txt: String = FileAccess.get_file_as_string(dot_git).strip_edges()
		if txt.begins_with("gitdir:"):
			var gitdir: String = txt.substr(7).strip_edges()
			var wt_idx: int = gitdir.find("/.git/worktrees/")
			if wt_idx > 0:
				var main_repo: String = gitdir.substr(0, wt_idx)
				var shared_manifest: String = main_repo.path_join("godot/assets/catalog/catalog_manifest.json")
				if FileAccess.file_exists(shared_manifest):
					return shared_manifest
	return CATALOG_MANIFEST_PATH


func _phase_0_configure_and_spawn() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "must run strictly --headless (got DisplayServer='%s')" % disp)
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "REAL GDExtension SeedWorldGenNode registered")
	_check(ClassDB.class_exists(&"SeedMicroLandscapeNode"), "REAL GDExtension SeedMicroLandscapeNode registered")
	if not ClassDB.class_exists(&"SeedWorldGenNode") or not ClassDB.class_exists(&"SeedMicroLandscapeNode"):
		return

	_check(FileAccess.file_exists(PLAN_PATH), "capital_relief_v05.json exists at " + PLAN_PATH)
	_plan_json = FileAccess.get_file_as_string(PLAN_PATH)
	var parsed: Variant = JSON.parse_string(_plan_json)
	_check(parsed is Dictionary, "capital_relief_v05.json parses cleanly as Dictionary")
	if not (parsed is Dictionary):
		return
	_plan_dict = parsed as Dictionary

	_stage = Node3D.new()
	_stage.name = "V05StreamingTestStage"
	root.add_child(_stage)

	var env: Environment = Environment.new()
	_world_env = WorldEnvironment.new()
	_world_env.name = "WorldEnvironment"
	_world_env.environment = env
	var old_aerial_compositor := Compositor.new()
	old_aerial_compositor.compositor_effects = [SeedAerialCompositor.new()]
	_world_env.compositor = old_aerial_compositor
	_stage.add_child(_world_env)
	_sun = DirectionalLight3D.new()
	_stage.add_child(_sun)
	SeedLightingFrame.enable_native_atmosphere(_world_env)
	var frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(12.5, {"weather_id": "clear"}, "High", {"preset_id": "B"})
	var lighting: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, _sun, _world_env, _stage)
	_check(bool(lighting.get("ok", false)), "the production native lighting frame applies")

	_wg = ClassDB.instantiate(&"SeedWorldGenNode") as Node
	_wg.name = "LiveSeedWorldGenNode"
	_stage.add_child(_wg)

	_horizon = Horizon.new()
	_horizon.name = "HorizonControllerV5"
	_stage.add_child(_horizon)

	_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	var manifest_path: String = _resolve_catalog_manifest_path()
	if FileAccess.file_exists(manifest_path):
		_hydrator.call("set_catalog_manifest_path", manifest_path)

	_micro_runtime = MICRO_RUNTIME_SCRIPT.new() as Node3D
	_micro_runtime.name = "SeedMicroLandscapeRuntime"
	_stage.add_child(_micro_runtime)

	_streamer = SeedTerrainStreamer.new()
	_streamer.name = "SeedTerrainStreamer"
	_stage.add_child(_streamer)
	_check(not _streamer.is_relief_v5_active(), "is_relief_v5_active() is false before configure_relief_v5")

	var cfg: Dictionary = _streamer.configure_relief_v5(
		_wg,
		_plan_dict,
		_horizon,
		_micro_runtime,
		_hydrator,
		{
			"seed": TEST_SEED,
			"plan_json": _plan_json,
			"quality_tier": "High",
			"worker_threads": 4,
			"env_root": _stage,
			"sun_dir": Vector3(0.32, 0.78, 0.54).normalized(),
			"time_of_day": 12.5,
			"weather_state": {"preset": "clear", "fog_density": 0.0},
		}
	)
	_check(bool(cfg.get("ok", false)), "configure_relief_v5 succeeded: %s" % str(cfg.get("error", "")))
	_check(_streamer.is_relief_v5_active(), "is_relief_v5_active() is true after configure_relief_v5")
	_check(bool(cfg.get("horizon_configured", false)), "configure_relief_v5 configured Horizon in v0.5 mode")
	_check(bool(cfg.get("habitat_configured", false)), "configure_relief_v5 configured SeedMicroLandscapeRuntime habitat v0.5")
	_check(bool(cfg.get("aerial_synced", false)), "near terrain uses the shared sun shader global")
	var atmosphere: Dictionary = SeedLightingFrame.sync_effective_atmosphere(_world_env, _sun)
	_check(bool(atmosphere["ok"]) and bool(atmosphere["native_fog_active"]) and _world_env.environment.fog_aerial_perspective > 0.0, "the native Environment applies distance fog and aerial perspective")
	_check(int(atmosphere["active_fog_passes"]) == 1 and int(atmosphere["double_fog_count"]) == 0 and _world_env.environment.volumetric_fog_density == 0.0, "one atmosphere pass and zero duplicate or global volumetric fog")

	# Both scene meshes receive Environment fog and keep material fog disabled.
	var tmat: Material = _streamer.get_terrain_material()
	var hmat: ShaderMaterial = _horizon.get_aerial_material()
	_check(tmat is ShaderMaterial and hmat != null, "terrain and Horizon both use ShaderMaterial")
	if tmat is ShaderMaterial and hmat != null:
		var tsm: ShaderMaterial = tmat as ShaderMaterial
		_check(tsm.get_shader_parameter("use_relief_semantic_channels") == true, "terrain enables semantic channels")
		_check(tsm.get_shader_parameter("aerial_fog_enabled") != true and hmat.get_shader_parameter("aerial_fog_enabled") != true, "terrain and Horizon leave material fog disabled")
		_check(not tsm.shader.code.contains("fog_disabled") and not hmat.shader.code.contains("fog_disabled"), "both terrain shaders receive native Environment fog")

	# Immediate first spawn at Hydro-Mill (-324, 34, -468) -> player NEVER spawns over void!
	var spawn_res: Dictionary = _streamer.stream_relief_around(POS_HYDRO_MILL, 1, MAX_COMMIT_P95_MS)
	_check(bool(spawn_res.get("ok", false)), "initial stream_relief_around at Hydro-Mill succeeded")
	_check(int(spawn_res.get("loaded_tiles", 0)) >= 9, "immediate 3x3 sync ring installed on first spawn (got %d)" % int(spawn_res.get("loaded_tiles", 0)))
	_check(int(spawn_res.get("underfoot_missing_count", 1)) == 0, "underfoot_missing_count == 0 on spawn frame")
	_check(bool(spawn_res.get("horizon_rebuilt", false)), "Horizon built atomically on first spawn")

	# Prepare 36-step traversal route: Market -> Arch -> Hydro-Mill -> Guild Corner
	_traversal_points.clear()
	var legs: Array[Array] = [
		[POS_MARKET, POS_ARCH_UNDER],
		[POS_ARCH_UNDER, POS_HYDRO_MILL],
		[POS_HYDRO_MILL, POS_GUILD_CORNER],
	]
	for li: int in range(legs.size()):
		var a: Vector3 = legs[li][0] as Vector3
		var b: Vector3 = legs[li][1] as Vector3
		var seg_steps: int = 12
		var start_s: int = 0 if li == 0 else 1
		for s: int in range(start_s, seg_steps + 1):
			var t: float = float(s) / float(seg_steps)
			_traversal_points.append(a.lerp(b, t))


func _phase_1_stream_async_rings_tick() -> void:
	if _async_pump_ticks == 0:
		# Verify real Jolt collider is ALREADY live on spawn frame!
		var spawn_sup: Dictionary = _streamer.sample_support_v5(POS_HYDRO_MILL + Vector3(0.0, 2.0, 0.0), 8.0, 2.0)
		_check(bool(spawn_sup.get("found", false)), "sample_support_v5 finds Hydro-Mill spawn support")
		var sup_y: float = float(spawn_sup.get("y_m", 34.0))
		var hit: Dictionary = _raycast_vertical(POS_HYDRO_MILL.x, sup_y + 4.0, sup_y - 6.0, POS_HYDRO_MILL.z)
		_check(not hit.is_empty(), "live Jolt raycast hits Hydro-Mill spawn collider immediately after spawn")
		if not hit.is_empty():
			var hy: float = (hit["position"] as Vector3).y
			_check(absf(hy - sup_y) <= 0.6, "Hydro-Mill spawn Jolt hit y=%.2f matches sample_support_v5 %.2f" % [hy, sup_y])
		_async_settle_started_ms = Time.get_ticks_msec()

	var res: Dictionary = _streamer.stream_relief_around(POS_HYDRO_MILL, 1, MAX_COMMIT_P95_MS)
	_async_pump_ticks += 1
	_async_settle_elapsed_ms = Time.get_ticks_msec() - _async_settle_started_ms
	var pending: int = int(res.get("pending_tiles", 0))
	var loaded: int = int(res.get("loaded_tiles", 0))
	var tris: int = int(res.get("terrain_tris", 0))
	_peak_terrain_tris = maxi(_peak_terrain_tris, tris)

	if pending > 0 and _async_settle_elapsed_ms < BASE_SETTLE_TIMEOUT_MS:
		# Let native workers run when the main thread has no packet to mount.
		if (
			int(res.get("inflight_tiles", 0)) > 0
			and int(res.get("ready_to_commit", 0)) == 0
			and int(res.get("staging_tiles", 0)) == 0
		):
			OS.delay_msec(2)
		return

	# Async rings settled: run full structural, semantic channel, collider & budget audit!
	var st: Dictionary = _streamer.get_relief_streaming_stats()
	_steady_loaded_tiles = int(st.get("loaded_tiles", 0))
	_steady_habitat_tiles = int(st.get("habitat_tiles", 0))
	_steady_last_commit_ms = float(st.get("last_commit_ms", 0.0))
	_steady_p95_commit_ms = float(st.get("p95_commit_ms", 0.0))
	var lod_counts: Dictionary = st.get("lod_counts", {}) as Dictionary

	# Verify required stat keys exist in get_relief_streaming_stats()
	for req_k: String in [
		"active", "revision", "loaded_tiles", "pending_tiles", "dropped_stale",
		"underfoot_missing_count", "last_commit_ms", "p95_commit_ms",
		"terrain_tris", "habitat_tiles", "lru_evictions",
	]:
		_check(st.has(req_k), "get_relief_streaming_stats() exposes required key '%s'" % req_k)

	_check(
		pending == 0 and loaded == 317,
		"High tier settles all 317 tiles of the 320 m terrain disk (loaded=%d pending=%d queued=%d inflight=%d ready=%d staging=%d pumps=%d elapsed_ms=%d)" % [
			loaded, pending, int(st.get("queued_tiles", 0)), int(st.get("inflight_tiles", 0)),
			int(st.get("ready_to_commit", 0)), int(st.get("staging_tiles", 0)), _async_pump_ticks, _async_settle_elapsed_ms,
		]
	)
	_check(int(lod_counts.get("lod0", 0)) >= 1, "LOD 0 (0.5m) hero tiles active (count=%d)" % int(lod_counts.get("lod0", 0)))
	_check(int(lod_counts.get("lod1", 0)) >= 4, "LOD 1 (1.0m) near ring tiles active (count=%d)" % int(lod_counts.get("lod1", 0)))
	_check(int(lod_counts.get("lod2", 0)) >= 12, "LOD 2 (2.0m) mid ring tiles active (count=%d)" % int(lod_counts.get("lod2", 0)))
	_check(int(lod_counts.get("lod3", 0)) >= 12, "LOD 3 (4.0m) outer ring tiles active (count=%d)" % int(lod_counts.get("lod3", 0)))

	var support_mismatches: Array[Vector2i] = []
	if _wg.has_method("canonical_support_lod"):
		var focus_tile: Vector2i = _streamer.world_to_chunk(POS_HYDRO_MILL)
		for dz: int in range(-2, 3):
			for dx: int in range(-2, 3):
				if dx * dx + dz * dz > 4:
					continue
				var tile := focus_tile + Vector2i(dx, dz)
				var chunk: Node3D = _streamer.get_chunk_node(tile.x, tile.y)
				var required: int = int(_wg.call("canonical_support_lod", tile.x, tile.y))
				if not is_instance_valid(chunk) or int(chunk.get_meta("lod", -1)) != required:
					support_mismatches.append(tile)
	_check(_wg.has_method("canonical_support_lod") and support_mismatches.is_empty(),
		"Near terrain LODs match native arch/overhang/single-span support (mismatches=%s)" % str(support_mismatches))

	# Arch tile (-11, -13) must be resident at LOD 0 (0.5m)
	var arch_node: Node3D = _streamer.get_chunk_node(-11, -13)
	_check(arch_node != null, "South Bluff Arch tile (-11, -13) is resident")
	if arch_node != null:
		_check(int(arch_node.get_meta("lod", -1)) == 0, "South Bluff Arch tile (-11, -13) streamed at LOD 0 (got LOD %d)" % int(arch_node.get_meta("lod", -1)))

	# Audit every loaded mesh and the actual Jolt collision shape attached to it.
	var tiles_audited: int = 0
	var custom_ok_tiles: int = 0
	var collider_ok_tiles: int = 0
	var heightmap_tiles: int = 0
	var concave_tiles: int = 0
	var weight_violations: int = 0
	var chunks_root: Node = _streamer.get_node_or_null("ProceduralTerrainChunks")
	_check(chunks_root != null, "ProceduralTerrainChunks scene root mounted")
	if chunks_root != null:
		for ch: Node in chunks_root.get_children():
			if not (ch is Node3D):
				continue
			tiles_audited += 1
			var mi: MeshInstance3D = ch.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
			if mi != null and mi.mesh is ArrayMesh and mi.mesh.get_surface_count() > 0:
				var am: ArrayMesh = mi.mesh as ArrayMesh
				var fmt: int = am.surface_get_format(0)
				var has_c0: bool = (fmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0
				var has_c1: bool = (fmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0
				var arrs: Array = am.surface_get_arrays(0)
				var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
				var c0: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array if has_c0 else PackedFloat32Array()
				var c1: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array if has_c1 else PackedFloat32Array()
				if has_c0 and has_c1 and c0.size() == verts.size() * 4 and c1.size() == verts.size() * 4:
					custom_ok_tiles += 1
					# Spot-check CUSTOM1 weight normalization on vertices
					var step_v: int = maxi(1, verts.size() / 16)
					var vi: int = 0
					while vi < verts.size():
						var b: int = vi * 4
						var s: float = c1[b] + c1[b + 1] + c1[b + 2] + c1[b + 3]
						if is_nan(s) or is_inf(s) or absf(s - 1.0) > 0.02:
							weight_violations += 1
						vi += step_v
			var body: StaticBody3D = ch.get_node_or_null("TerrainJoltBody") as StaticBody3D
			if body != null and body.is_inside_tree() and body.collision_layer != 0 and body.get_child_count() > 0:
				var all_shapes_valid: bool = true
				var has_heightmap: bool = false
				for c_node: Node in body.get_children():
					var cs: CollisionShape3D = c_node as CollisionShape3D
					if cs == null or cs.disabled:
						all_shapes_valid = false
						break
					if cs.shape is ConcavePolygonShape3D:
						var faces: PackedVector3Array = (cs.shape as ConcavePolygonShape3D).get_faces()
						all_shapes_valid = faces.size() >= 3 and faces.size() % 3 == 0
					elif cs.shape is HeightMapShape3D:
						var heightmap: HeightMapShape3D = cs.shape as HeightMapShape3D
						has_heightmap = true
						all_shapes_valid = body.get_child_count() == 1 and heightmap.map_width > 1 and heightmap.map_width == heightmap.map_depth and heightmap.map_data.size() == heightmap.map_width * heightmap.map_depth
					else:
						all_shapes_valid = false
					if not all_shapes_valid:
						break
				if all_shapes_valid:
					collider_ok_tiles += 1
					if has_heightmap:
						heightmap_tiles += 1
					else:
						concave_tiles += 1

	_check(tiles_audited == loaded and custom_ok_tiles == tiles_audited, "ALL %d streamed tiles carry valid RGBA_FLOAT ARRAY_CUSTOM0 & ARRAY_CUSTOM1 (ok=%d)" % [tiles_audited, custom_ok_tiles])
	_check(weight_violations == 0, "ALL sampled CUSTOM1 semantic weights are finite & normalized (violations=%d)" % weight_violations)
	_check(collider_ok_tiles == tiles_audited and heightmap_tiles > 0 and concave_tiles > 0, "ALL %d streamed tiles carry live Jolt colliders (heightmap=%d concave=%d)" % [tiles_audited, heightmap_tiles, concave_tiles])
	var arch_body: Node = arch_node.get_node_or_null("TerrainJoltBody") if is_instance_valid(arch_node) else null
	var arch_shape: CollisionShape3D = arch_body.get_child(0) as CollisionShape3D if arch_body != null and arch_body.get_child_count() > 0 else null
	_check(arch_shape != null and arch_shape.shape is ConcavePolygonShape3D, "multi-span arch retains exact concave collision")
	_check(tris > 0 and tris <= MAX_TERRAIN_TRIS, "active Ring 0 terrain_tris=%d strictly <= %d budget" % [tris, MAX_TERRAIN_TRIS])
	_check(_steady_p95_commit_ms <= MAX_COMMIT_P95_MS, "main-thread commit budget P95=%.3f ms <= %.1f ms/frame" % [_steady_p95_commit_ms, MAX_COMMIT_P95_MS])
	_check(_steady_habitat_tiles > 0, "matching v0.5 habitat tiles streamed cleanly (count=%d)" % _steady_habitat_tiles)

	var h_stats: Dictionary = _horizon.get_ring_stats()
	_check(int(h_stats.get("ring_count", 0)) == 3, "Horizon mounted 3 adaptive v0.5 rings")
	_check(bool(h_stats["near_residency_enabled"]) and int(h_stats["near_tiles"]) == loaded and is_equal_approx(float(h_stats["ring0_outer_m"]), 320.0), "Horizon near coverage tracks all installed tiles over the 320 m radius")
	_check(int(h_stats.get("total_triangles", 999999)) <= MAX_HORIZON_TRIS, "Horizon triangles=%d <= %d" % [int(h_stats.get("total_triangles", 0)), MAX_HORIZON_TRIS])
	_check(int(st.get("underfoot_missing_count", 1)) == 0, "underfoot_missing_count == 0 after full async settle")

	# Transition to Phase 2: 37-step rapid traversal
	_traversal_idx = 0
	_traversal_jolt_hits = 0
	_traversal_jolt_misses = 0
	_phase = 2


func _phase_2_rapid_traversal_tick() -> void:
	# Verify live Jolt raycast for the PREVIOUS tick's stepped position (physics has stepped once!)
	if _traversal_idx > 0:
		var prev_wp: Vector3 = _traversal_points[_traversal_idx - 1]
		var sup: Dictionary = _streamer.sample_support_v5(prev_wp + Vector3(0.0, 6.0, 0.0), 40.0, 1.5)
		if not bool(sup.get("found", false)):
			sup = _streamer.sample_support_v5(Vector3(prev_wp.x, 120.0, prev_wp.z), 160.0, 1.0)
		var sup_y: float = float(sup.get("y_m", prev_wp.y))
		# Probe from verified air clearance above sample_support_v5 (works under cliff overhangs & arches);
		# if a steep retaining-wall edge on a coarse LOD 2/3 tile sits higher than sup_y + 1.8m, verify
		# watertight solid collider from sky-down so no tile hole can ever pass.
		var hit: Dictionary = _raycast_vertical(prev_wp.x, sup_y + 1.8, sup_y - 4.0, prev_wp.z)
		if hit.is_empty():
			hit = _raycast_vertical(prev_wp.x, 160.0, -20.0, prev_wp.z)
		if not hit.is_empty():
			_traversal_jolt_hits += 1
		else:
			_traversal_jolt_misses += 1
			_failures.append("Jolt raycast missed underfoot terrain at traversal step %d pos=%s (sup_y=%.2f)" % [_traversal_idx - 1, str(prev_wp), sup_y])

		# Special multi-span verification right at South Bluff Arch (-324, 15, -389)
		if not _arch_jolt_verified and prev_wp.distance_to(POS_ARCH_UNDER) < 1.0:
			_arch_jolt_verified = true
			var under: Dictionary = _streamer.sample_support_v5(Vector3(-324.0, 16.8, -389.0), 4.0, 2.0)
			var over: Dictionary = _streamer.sample_support_v5(Vector3(-324.0, 24.5, -389.0), 4.0, 2.0)
			var u_y: float = float(under.get("y_m", -999.0))
			var o_y: float = float(over.get("y_m", -999.0))
			_check(bool(under.get("found", false)) and absf(u_y - 15.0) <= 0.55, "multi-span sample_support_v5 under arch = %.2f m (~15.0 m)" % u_y)
			_check(bool(over.get("found", false)) and absf(o_y - 22.5) <= 0.55, "multi-span sample_support_v5 over arch = %.2f m (~22.5 m)" % o_y)
			_check(o_y - u_y >= 6.0, "arch deck %.2f m sits cleanly above under-arch floor %.2f m" % [o_y, u_y])

			# Verify LIVE Jolt ConcavePolygonShape3D ALSO distinguishes under-arch vs over-arch!
			var j_under: Dictionary = _raycast_vertical(-324.0, 16.8, 12.0, -389.0)
			var j_over: Dictionary = _raycast_vertical(-324.0, 24.5, 20.0, -389.0)
			_check(not j_under.is_empty() and absf((j_under["position"] as Vector3).y - 15.0) <= 0.6, "live Jolt under-arch raycast hits floor ~15.0 m (hit=%s)" % str(j_under.get("position", Vector3.ZERO)))
			_check(not j_over.is_empty() and absf((j_over["position"] as Vector3).y - 22.5) <= 0.6, "live Jolt over-arch raycast hits upper deck ~22.5 m (hit=%s)" % str(j_over.get("position", Vector3.ZERO)))

	if _traversal_idx >= _traversal_points.size():
		var st: Dictionary = _streamer.get_relief_streaming_stats()
		_check(_traversal_jolt_hits == _traversal_points.size() and _traversal_jolt_misses == 0, "live Jolt raycast hit solid underfoot terrain on ALL %d/%d rapid traversal steps (misses=%d)" % [_traversal_jolt_hits, _traversal_points.size(), _traversal_jolt_misses])
		_check(_arch_jolt_verified, "verified multi-span arch under/over during rapid traversal")
		_check(int(st.get("underfoot_missing_count", 1)) == 0, "underfoot_missing_count == 0 across entire 37-step rapid traversal")
		_check(int(st.get("horizon_rebuilds", 0)) >= 2, "Horizon recentered atomically during long traversal (rebuilds=%d)" % int(st.get("horizon_rebuilds", 0)))
		_check(_peak_terrain_tris <= MAX_TERRAIN_TRIS, "peak terrain_tris=%d stayed <= %d across streaming and rapid traversal" % [_peak_terrain_tris, MAX_TERRAIN_TRIS])
		_phase = 3
		_edit_substage = 0
		return

	var wp: Vector3 = _traversal_points[_traversal_idx]
	var step_res: Dictionary = _streamer.stream_relief_around(wp, 1, MAX_COMMIT_P95_MS)
	_peak_terrain_tris = maxi(_peak_terrain_tris, int(step_res.get("terrain_tris", 0)))
	_check(int(step_res.get("underfoot_missing_count", 1)) == 0, "step %d underfoot_missing_count == 0" % _traversal_idx)
	_traversal_idx += 1


func _phase_3_relief_edits_tick() -> void:
	match _edit_substage:
		0:
			# 3a. ProtectedVolume carve inside hydro_main_flume MUST be rejected cleanly!
			var before_loaded: int = int(_streamer.get_relief_streaming_stats().get("loaded_tiles", 0))
			var bad_res: Dictionary = _streamer.apply_relief_edit_v5({
				"op_id": 200,
				"kind": "carve",
				"shape": "sphere",
				"center_xyz": Vector3(-327.0, 32.0, -520.0),
				"radius_m": 2.5,
			})
			_check(not bool(bad_res.get("ok", true)) and bool(bad_res.get("rejected", false)), "ProtectedVolume carve inside hydro_main_flume rejected cleanly")
			var st_bad: Dictionary = _streamer.get_relief_streaming_stats()
			_check(int(st_bad.get("revision", -1)) == 0, "rejected edit keeps revision == 0")
			_check(int(st_bad.get("loaded_tiles", -1)) == before_loaded, "rejected edit does not invalidate resident tiles")

			# Move focus to unprotected hillside (-440, y, -435) [tile (-14, -14)]
			var sup: Dictionary = _streamer.sample_support_v5(Vector3(-440.0, 120.0, -435.0), 140.0, 2.0)
			_check(bool(sup.get("found", false)), "unprotected hillside (-440, -435) has support")
			_edit_before_y = float(sup.get("y_m", 30.0))
			_edit_pos = Vector3(-440.0, _edit_before_y, -435.0)
			_streamer.stream_relief_around(_edit_pos, 1, MAX_COMMIT_P95_MS)
			_edit_substage = 1
			_wait_frames = 1
		1:
			# Record live Jolt pre-edit elevation
			var j_pre: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			_check(not j_pre.is_empty(), "live Jolt hits unprotected hillside tile (-14, -14) before carve")
			if not j_pre.is_empty():
				_edit_jolt_before_y = (j_pre["position"] as Vector3).y

			# Enqueue rev-0 async jobs (fast LOD 3) and wait briefly so worker produces stale packets in channel
			_wg.call("request_relief_tiles", [
				{"tile_x": -14, "tile_z": -14, "lod": 3},
				{"tile_x": -13, "tile_z": -14, "lod": 3},
			])
			OS.delay_msec(120)

			# Apply valid unprotected carve edit
			var good_res: Dictionary = _streamer.apply_relief_edit_v5({
				"op_id": 201,
				"kind": "carve",
				"shape": "sphere",
				"center_xyz": _edit_pos,
				"radius_m": 3.5,
			})
			_check(bool(good_res.get("ok", false)) and not bool(good_res.get("rejected", true)), "valid unprotected carve accepted: %s" % str(good_res.get("error", "")))
			_check(int(_streamer.get_relief_streaming_stats().get("revision", 0)) == 1, "accepted edit bumped revision to 1")

			# IMMEDIATELY before replacement tile arrives: ZERO momentary collision drop!
			var tile_still_live: Node3D = _streamer.get_chunk_node(-14, -14)
			var j_imm: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			_check(tile_still_live != null and tile_still_live.is_inside_tree(), "affected tile (-14, -14) stays mounted in tree while replacement builds (0 holes)")
			_check(not j_imm.is_empty(), "live Jolt raycast has ZERO momentary collision drop immediately after edit")
			if j_imm.is_empty():
				_edit_momentary_drops += 1

			_edit_wait_ticks = 0
			_edit_substage = 2
		2:
			# Pump streaming until tile (-14, -14) atomically swaps to revision 1, verifying Jolt EVERY tick!
			_streamer.stream_relief_around(_edit_pos, 1, MAX_COMMIT_P95_MS)
			var j_mid: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			if j_mid.is_empty():
				_edit_momentary_drops += 1
			var tnode: Node3D = _streamer.get_chunk_node(-14, -14)
			var cur_rev: int = int(tnode.get_meta("revision", 0)) if tnode != null else -1
			_edit_wait_ticks += 1
			if cur_rev < 1 and _edit_wait_ticks < 300:
				var st_e: Dictionary = _streamer.get_relief_streaming_stats()
				if int(st_e.get("ready_to_commit", 0)) == 0 and int(st_e.get("staging_tiles", 0)) == 0:
					OS.delay_msec(30)
				return
			_check(cur_rev == 1, "affected tile (-14, -14) atomically upgraded to revision 1 (got rev=%d)" % cur_rev)
			_edit_substage = 3
			_wait_frames = 1
		3:
			# Verify live Jolt raycast now reflects the carved crater AND zero momentary drops occurred!
			var sup_after: Dictionary = _streamer.sample_support_v5(Vector3(_edit_pos.x, _edit_before_y + 6.0, _edit_pos.z), 20.0, 2.0)
			var after_y: float = float(sup_after.get("y_m", _edit_before_y))
			var j_post: Dictionary = _raycast_vertical(_edit_pos.x, _edit_before_y + 6.0, _edit_before_y - 12.0, _edit_pos.z)
			_check(not j_post.is_empty(), "live Jolt hits atomically swapped carved crater collider")
			if not j_post.is_empty():
				var j_post_y: float = (j_post["position"] as Vector3).y
				_check(j_post_y <= _edit_jolt_before_y - 1.5, "carved crater lowered Jolt surface (before=%.2f after=%.2f sup_after=%.2f)" % [_edit_jolt_before_y, j_post_y, after_y])
			var st: Dictionary = _streamer.get_relief_streaming_stats()
			_check(_edit_momentary_drops == 0, "strictly 0 momentary Jolt collision drops across entire edit/swap lifecycle (got %d)" % _edit_momentary_drops)
			_check(int(st.get("dropped_stale", 0)) >= 1, "stale revision-0 tile packet dropped cleanly (dropped_stale=%d)" % int(st.get("dropped_stale", 0)))
			_check(int(st.get("atomic_swaps", 0)) >= 1, "atomic swap counter incremented (swaps=%d)" % int(st.get("atomic_swaps", 0)))
			_check(int(st.get("underfoot_missing_count", 1)) == 0, "underfoot_missing_count == 0 after edit & atomic swap")

			_phase = 4
			_lru_substage = 0


func _phase_4_quality_tier_and_lru_tick() -> void:
	if _lru_substage == 0:
		# Verify set_relief_quality_tier alters visual tier/draw distance ONLY, never authoritative support
		var ref_arch_u: float = float(_streamer.sample_support_v5(Vector3(-324.0, 16.8, -389.0), 4.0, 2.0).get("y_m", -999.0))
		var ref_arch_o: float = float(_streamer.sample_support_v5(Vector3(-324.0, 24.5, -389.0), 4.0, 2.0).get("y_m", -999.0))
		var ref_mill: float = float(_streamer.sample_support_v5(POS_HYDRO_MILL + Vector3(0.0, 2.0, 0.0), 8.0, 2.0).get("y_m", -999.0))
		for tier: String in ["Low", "Medium", "High", "Ultra"]:
			_streamer.set_relief_quality_tier(tier)
			var u: float = float(_streamer.sample_support_v5(Vector3(-324.0, 16.8, -389.0), 4.0, 2.0).get("y_m", -999.0))
			var o: float = float(_streamer.sample_support_v5(Vector3(-324.0, 24.5, -389.0), 4.0, 2.0).get("y_m", -999.0))
			var m: float = float(_streamer.sample_support_v5(POS_HYDRO_MILL + Vector3(0.0, 2.0, 0.0), 8.0, 2.0).get("y_m", -999.0))
			_check(is_equal_approx(u, ref_arch_u) and is_equal_approx(o, ref_arch_o) and is_equal_approx(m, ref_mill), "quality tier '%s' preserves bit-identical authoritative support" % tier)

		# Switch to Low tier and travel far away to exercise LRU eviction cleanly
		_streamer.set_relief_quality_tier("Low")
		_streamer.stream_relief_around(Vector3(320.0, 40.0, -760.0), 0, MAX_COMMIT_P95_MS)
		_lru_substage = 1
		return

	if _lru_substage == 1:
		_streamer.stream_relief_around(Vector3(760.0, 40.0, -760.0), 0, MAX_COMMIT_P95_MS)
		var st: Dictionary = _streamer.get_relief_streaming_stats()
		_final_lru_evictions = int(st.get("lru_evictions", 0))
		_final_dropped_stale = int(st.get("dropped_stale", 0))
		_final_underfoot_missing = int(st.get("underfoot_missing_count", 0))

		_check(_final_lru_evictions > 0, "LRU eviction cleanly freed distant off-ring tiles (evictions=%d)" % _final_lru_evictions)
		_check(_streamer.get_chunk_node(-14, -14) == null, "distant western tile (-14, -14) evicted after moving > 1 km east")
		_check(_streamer.get_chunk_node(23, -24) != null, "current underfoot tile at (760, -760) remains resident after LRU eviction")
		_check(float(st.get("estimated_memory_mib", 999.0)) <= 512.0, "estimated memory %.2f MiB <= 512 MiB cap" % float(st.get("estimated_memory_mib", 0.0)))
		_check(_final_underfoot_missing == 0, "underfoot_missing_count == 0 after LRU eviction")
		_phase = 5


func _phase_5_teardown() -> void:
	if is_instance_valid(_world_env) and is_instance_valid(_sun):
		SeedLightingFrame.clear_target_state(_world_env, _sun)
	if _streamer != null and is_instance_valid(_streamer):
		_streamer.clear_terrain()
		_check(not _streamer.is_relief_v5_active(), "clear_terrain resets is_relief_v5_active() to false")
		_check(_streamer.get_chunk_count() == 0, "clear_terrain freed all resident v0.5 tiles")
	if _horizon != null and is_instance_valid(_horizon):
		_horizon.detach_from_world()
	if _micro_runtime != null and is_instance_valid(_micro_runtime):
		_micro_runtime.call("clear_world")
	if _hydrator != null:
		if _hydrator.has_method("clear_cache"):
			_hydrator.call("clear_cache")
		_hydrator = null
	if _stage != null and is_instance_valid(_stage):
		if _stage.get_parent() != null:
			_stage.get_parent().remove_child(_stage)
		_stage.free()
	_stage = null
	_world_env = null
	_sun = null
	_wg = null
	_horizon = null
	_micro_runtime = null
	_streamer = null


func _phase_6_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var active_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(final_orphans == _baseline_orphans, "0 orphan node leaks after full teardown (got %d vs baseline %d)" % [final_orphans, _baseline_orphans])
	_check(active_phys == 0, "0 active Jolt physics objects leaked after teardown (got %d)" % active_phys)

	if _failures.is_empty():
		print(
			"PASS headless_v05_streaming checks=%d loaded=%d settle_pumps=%d settle_ms=%d peak_tris=%d p95_commit_ms=%.3f last_commit_ms=%.3f habitat_tiles=%d traversal_jolt=%d/%d underfoot_missing=%d dropped_stale=%d lru_evictions=%d orphans=0"
			% [
				_checks,
				_steady_loaded_tiles,
				_async_pump_ticks,
				_async_settle_elapsed_ms,
				_peak_terrain_tris,
				_steady_p95_commit_ms,
				_steady_last_commit_ms,
				_steady_habitat_tiles,
				_traversal_jolt_hits,
				_traversal_points.size(),
				_final_underfoot_missing,
				_final_dropped_stale,
				_final_lru_evictions,
			]
		)
		quit(0)
	else:
		printerr("FAIL headless_v05_streaming failures=%d checks=%d" % [_failures.size(), _checks])
		for f: String in _failures:
			printerr("  - " + f)
		quit(1)
