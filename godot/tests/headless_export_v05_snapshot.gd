extends SceneTree

## Strictly Headless Per-Camera Independent Streaming Snapshot & World Dump Exporter (WP-060-A).
##
## Eliminates the v0.5 single-center `PILOT_CENTER` bug where H3 fell back to 4 m LOD3 terrain
## and missed active habitat tiles. Every camera (`H1`, `H2`, `H3`, `Market`, `V1`-`V7`) is
## resolved from the single canonical `res://data/relief_camera_probes.json` registry, streams
## `SeedTerrainStreamer`, `SeedHabitatRenderer`, `SeedDistrictStreamerV2`, `MegacityHlod`, AND
## `Horizon.rebuild_relief_rings_atomic(cam_pos)` directly around that camera's `stream_focus_pos`
## (`focus_drift_m <= 0.1 m`), and exports honest per-camera evidence into:
##   `scratch/v06_scene_snapshots/<camera_id>/snapshot.json`
##   `scratch/v06_scene_snapshots/<camera_id>/world_dump.json`
##   `scratch/v06_scene_snapshots/<camera_id>/world_dump.bin`
##   `scratch/v06_scene_snapshots/<camera_id>/capture_provenance.json`
##
## Callable directly as a library from headless tests:
##   const SnapshotCapture = preload("res://tests/headless_export_v05_snapshot.gd")
##   var res: Dictionary = SnapshotCapture.export_camera_snapshot(world, "H3", "Ultra", 20261221, out_dir)
##
## CLI usage (strictly --headless, macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_export_v05_snapshot.gd -- --cameras H1,H2,H3,Market
##   godot --headless --path godot --script res://tests/headless_export_v05_snapshot.gd -- --camera H3
##   godot --headless --path godot --script res://tests/headless_export_v05_snapshot.gd  # legacy single-camera H1 compat

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const DEFAULT_CAMERA_PROBES_PATH: String = "res://data/relief_camera_probes.json"
const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const RELIEF_TILE_QUEUE_SCRIPT = preload("res://scripts/seed_relief_tile_queue.gd")

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "Ultra"
const MAX_STREAM_TICKS: int = 450
const DEFAULT_V06_CAMERAS: Array[String] = ["H1", "H2", "H3", "Market"]
const LOD_VOXEL_SIZES_M: Array[float] = [0.5, 1.0, 2.0, 4.0]

var _phase: int = 0
var _frames: int = 0
var _world: Node = null
var _cli_cfg: Dictionary = {}
var _exit_code: int = 0


# ==============================================================================
# Public Static Contract API (WP-060-A)
# ==============================================================================

static func load_camera_registry(probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	if not FileAccess.file_exists(probes_path):
		return {"ok": false, "error": "probes_file_not_found:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var raw_text: String = FileAccess.get_file_as_string(probes_path)
	if raw_text.strip_edges().is_empty():
		return {"ok": false, "error": "probes_file_empty:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var parsed: Variant = JSON.parse_string(raw_text)
	if not (parsed is Dictionary):
		return {"ok": false, "error": "probes_invalid_json:" + probes_path, "cameras": [], "cameras_by_id": {}}
	var doc: Dictionary = parsed as Dictionary
	var cams_raw: Variant = doc.get("cameras", [])
	var cams: Array = cams_raw as Array if (cams_raw is Array) else []
	var by_id: Dictionary = {}
	var dupes: Array[String] = []
	for c_v: Variant in cams:
		if not (c_v is Dictionary):
			continue
		var cd: Dictionary = c_v as Dictionary
		var cid: String = str(cd.get("id", "")).strip_edges()
		if cid.is_empty():
			continue
		if by_id.has(cid):
			dupes.append(cid)
		by_id[cid] = cd
	return {
		"ok": dupes.is_empty() and not cams.is_empty(),
		"error": "" if dupes.is_empty() else ("duplicate_camera_ids:" + ",".join(dupes)),
		"schema_version": int(doc.get("schema_version", 1)),
		"doc": doc,
		"cameras": cams,
		"cameras_by_id": by_id,
		"duplicate_ids": dupes,
	}


static func get_camera_spec(camera_id: String, probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	var reg: Dictionary = load_camera_registry(probes_path)
	if not bool(reg.get("ok", false)):
		return {"ok": false, "error": str(reg.get("error", "registry_load_failed"))}
	var by_id: Dictionary = reg.get("cameras_by_id", {}) as Dictionary
	var clean_id: String = camera_id.strip_edges()
	if by_id.has(clean_id):
		var found: Dictionary = (by_id[clean_id] as Dictionary).duplicate(true)
		found["ok"] = true
		return found
	var low_target: String = clean_id.to_lower()
	for k_v: Variant in by_id.keys():
		var k: String = str(k_v)
		if k.to_lower() == low_target:
			var found_ci: Dictionary = (by_id[k] as Dictionary).duplicate(true)
			found_ci["ok"] = true
			return found_ci
	return {"ok": false, "error": "unknown_camera_id:" + clean_id}


static func default_v06_camera_out_dir(camera_id: String) -> String:
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	return godot_abs.get_base_dir().path_join("scratch/v06_scene_snapshots").path_join(camera_id)


static func export_camera_snapshot(
	world: Node,
	camera_id: String,
	quality: String = QUALITY_TIER,
	seed: int = WORLD_SEED,
	out_dir: String = ""
) -> Dictionary:
	var runner: _CaptureRunner = _CaptureRunner.new()
	return runner.run_camera_export(world, camera_id, quality, seed, out_dir, {})


# ==============================================================================
# Standalone CLI SceneTree Entrypoint (Per-Camera v0.6 + Legacy Single-Shot)
# ==============================================================================

func _process(_delta: float) -> bool:
	match _phase:
		0:
			_cli_cfg = _parse_cli_config()
			if not _boot_live_world():
				_exit_code = 1
				quit(1)
				_phase = 99
				return false
			_phase = 1
			_frames = 0
		1:
			_frames += 1
			if _frames >= 2:
				_run_cli_exports_and_cleanup()
				_phase = 2
				_frames = 0
		2:
			_frames += 1
			if _frames >= 2:
				quit(_exit_code)
				_phase = 3
	return false


func _parse_cli_config() -> Dictionary:
	var cfg: Dictionary = {
		"mode": "legacy",
		"cameras": [],
		"quality": QUALITY_TIER,
		"seed": WORLD_SEED,
		"out_root": "",
		"legacy_dir": "",
	}
	var env_cams: String = OS.get_environment("V06_CAMERAS").strip_edges()
	var env_v06_root: String = OS.get_environment("V06_SNAPSHOT_ROOT").strip_edges()
	var env_legacy_dir: String = OS.get_environment("V05_SNAPSHOT_DIR").strip_edges()
	var env_legacy_cam: String = OS.get_environment("V05_CAMERA_ID").strip_edges()

	if not env_v06_root.is_empty():
		cfg["out_root"] = env_v06_root
	if not env_legacy_dir.is_empty():
		cfg["legacy_dir"] = env_legacy_dir
	if not env_cams.is_empty():
		cfg["mode"] = "v06_per_camera"
		var parsed_env: Array[String] = []
		for part: String in env_cams.split(",", false):
			var clean_p: String = part.strip_edges()
			if not clean_p.is_empty():
				parsed_env.append(clean_p)
		cfg["cameras"] = parsed_env

	var uargs: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < uargs.size():
		var tok: String = str(uargs[i]).strip_edges()
		if tok == "--all-v06":
			cfg["mode"] = "v06_per_camera"
			cfg["cameras"] = DEFAULT_V06_CAMERAS.duplicate()
		elif tok == "--camera" and i + 1 < uargs.size():
			i += 1
			cfg["mode"] = "v06_per_camera"
			var cur_cams: Array = cfg["cameras"] as Array
			cur_cams.append(str(uargs[i]).strip_edges())
			cfg["cameras"] = cur_cams
		elif tok == "--cameras" and i + 1 < uargs.size():
			i += 1
			cfg["mode"] = "v06_per_camera"
			var list_cams: Array[String] = []
			for part: String in str(uargs[i]).split(",", false):
				var clean_p2: String = part.strip_edges()
				if not clean_p2.is_empty():
					list_cams.append(clean_p2)
			cfg["cameras"] = list_cams
		elif tok == "--quality" and i + 1 < uargs.size():
			i += 1
			cfg["quality"] = str(uargs[i]).strip_edges()
		elif tok == "--seed" and i + 1 < uargs.size():
			i += 1
			cfg["seed"] = int(str(uargs[i]).strip_edges())
		elif tok == "--out-dir" and i + 1 < uargs.size():
			i += 1
			cfg["out_root"] = str(uargs[i]).strip_edges()
		i += 1

	if str(cfg["mode"]) == "legacy":
		var legacy_cam: String = env_legacy_cam if not env_legacy_cam.is_empty() else "H1"
		cfg["cameras"] = [legacy_cam]
	elif (cfg["cameras"] as Array).is_empty():
		cfg["cameras"] = DEFAULT_V06_CAMERAS.duplicate()

	return cfg


func _boot_live_world() -> bool:
	var disp: String = DisplayServer.get_name().to_lower()
	if disp != "headless":
		printerr("FAIL headless_export_v05_snapshot: Must run strictly --headless (got '%s')" % disp)
		return false
	if not ClassDB.class_exists(&"SeedWorldGenNode") or not ClassDB.class_exists(&"SeedRuntimeNode"):
		printerr("FAIL headless_export_v05_snapshot: Compiled Rust GDExtension (SeedWorldGenNode/SeedRuntimeNode) missing!")
		return false

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	if packed == null:
		printerr("FAIL headless_export_v05_snapshot: Failed to load %s" % WORLD_SCENE_PATH)
		return false

	_world = packed.instantiate()
	if _world == null:
		printerr("FAIL headless_export_v05_snapshot: Failed to instantiate SeedWorldMain")
		return false

	var qtier: String = str(_cli_cfg.get("quality", QUALITY_TIER))
	var wseed: int = int(_cli_cfg.get("seed", WORLD_SEED))
	_world.call("configure_launch", {
		"quality_tier": qtier,
		"world_seed": wseed,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
	})
	root.add_child(_world)

	var v5_st: Dictionary = _world.call("get_v5_relief_status") as Dictionary
	if int(v5_st.get("generatorVersion", 0)) != 5 or not bool(v5_st.get("v5_relief_active", false)):
		printerr("FAIL headless_export_v05_snapshot: SeedWorldMain did not boot in v0.5 relief mode: %s" % str(v5_st))
		return false

	# Drive real authoritative Rust Hydro-Mill state so waterfall, spinning wheel,
	# milled flour, stone trough water, and filled wooden bucket are live.
	_world.call("mill_accept_contract")
	_world.call("set_sluice_open", true)
	for _i: int in range(25):
		_world.call("mill_step_authoritative", 0.1)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)

	_world.set_process(false)
	_world.set_physics_process(false)

	print("[V06-EXPORT] Booted live SeedWorldMain generatorVersion=5 quality=%s seed=%d digest=%s" % [
		qtier,
		wseed,
		str(v5_st.get("terrainPlanDigest", "")).left(16),
	])
	return true


func _run_cli_exports_and_cleanup() -> void:
	var mode: String = str(_cli_cfg.get("mode", "legacy"))
	var cam_ids: Array = _cli_cfg.get("cameras", DEFAULT_V06_CAMERAS) as Array
	var qtier: String = str(_cli_cfg.get("quality", QUALITY_TIER))
	var wseed: int = int(_cli_cfg.get("seed", WORLD_SEED))
	var out_root: String = str(_cli_cfg.get("out_root", "")).strip_edges()
	var legacy_dir: String = str(_cli_cfg.get("legacy_dir", "")).strip_edges()

	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var repo_root: String = godot_abs.get_base_dir()
	if out_root.is_empty():
		out_root = repo_root.path_join("scratch/v06_scene_snapshots")
	if legacy_dir.is_empty():
		legacy_dir = repo_root.path_join("scratch/v05_scene_snapshot")

	var all_ok: bool = true
	for cid_v: Variant in cam_ids:
		var cid: String = str(cid_v).strip_edges()
		if cid.is_empty():
			continue
		var target_dir: String = legacy_dir if mode == "legacy" else out_root.path_join(cid)
		var runner: _CaptureRunner = _CaptureRunner.new()
		var opts: Dictionary = {"write_legacy_aliases": (mode == "legacy")}
		var res: Dictionary = runner.run_camera_export(_world, cid, qtier, wseed, target_dir, opts)
		if not bool(res.get("ok", false)):
			printerr("FAIL headless_export_v05_snapshot camera=%s error=%s" % [cid, str(res.get("error", ""))])
			all_ok = false
			continue
		var prov: Dictionary = res.get("capture_provenance", {}) as Dictionary
		if int(prov.get("relocated_buildings", 0)) != 0 or int(prov.get("missing_assets", 0)) != 0 or float(prov.get("focus_drift_m", 999.0)) > 0.1:
			printerr("FAIL headless_export_v05_snapshot contract violation camera=%s drift=%.4f reloc=%d missing=%d" % [
				cid,
				float(prov.get("focus_drift_m", 999.0)),
				int(prov.get("relocated_buildings", 0)),
				int(prov.get("missing_assets", 0)),
			])
			all_ok = false

	_exit_code = 0 if all_ok else 1

	if _world != null and is_instance_valid(_world):
		_world.call("cleanup")
		if _world.get_parent() == root:
			root.remove_child(_world)
		_world.free()
		_world = null


# ==============================================================================
# Pure RefCounted Per-Camera Capture Runner (Zero Orphan Leaks)
# ==============================================================================

class _CaptureRunner extends RefCounted:
	var _world: Node = null
	var _bin_bytes: PackedByteArray = PackedByteArray()

	func run_camera_export(
		world: Node,
		camera_id: String,
		quality: String,
		seed: int,
		out_dir: String,
		opts: Dictionary = {}
	) -> Dictionary:
		if world == null or not is_instance_valid(world):
			return {"ok": false, "error": "invalid_world_node"}

		var cam_spec: Dictionary = _resolve_camera_spec(camera_id)
		if not bool(cam_spec.get("ok", false)):
			return {"ok": false, "error": str(cam_spec.get("error", "camera_not_found"))}

		_world = world
		_bin_bytes = PackedByteArray()

		var cid: String = str(cam_spec.get("id", camera_id))
		var eff_quality: String = quality.strip_edges()
		if eff_quality.is_empty():
			eff_quality = str(cam_spec.get("expected_tier", QUALITY_TIER)).strip_edges()
		if eff_quality.is_empty():
			eff_quality = QUALITY_TIER

		var cam_pos: Vector3 = _parse_vec3(cam_spec.get("pos", []), Vector3(-324.0, 35.62, -468.0))
		var stream_focus_pos: Vector3 = _parse_vec3(cam_spec.get("stream_focus_pos", cam_spec.get("pos", [])), cam_pos)
		var look_at_pos: Vector3 = _parse_vec3(cam_spec.get("look_at", []), cam_pos + Vector3(0.0, 0.0, -50.0))
		var fov_deg: float = float(cam_spec.get("fov_deg", 72.0))
		var far_m: float = float(cam_spec.get("far_m", 4500.0))

		var target_dir: String = out_dir.strip_edges()
		if target_dir.is_empty():
			var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
			target_dir = godot_abs.get_base_dir().path_join("scratch/v06_scene_snapshots").path_join(cid)
		elif target_dir.begins_with("res://") or target_dir.begins_with("user://"):
			target_dir = ProjectSettings.globalize_path(target_dir)
		DirAccess.make_dir_recursive_absolute(target_dir)

		# Freeze per-frame autonomous loops so capture focus cannot drift during streaming settle.
		_world.set_process(false)
		_world.set_physics_process(false)

		# 1. Position Player & Camera3D directly to canonical camera pose & stream_focus_pos
		var cam_basis_info: Dictionary = _apply_camera_and_player_pose(cam_pos, stream_focus_pos, look_at_pos, fov_deg, far_m)

		# 2. Independently stream terrain (LOD0/1 near camera), habitat tiles, districts, HLOD, and Horizon rings
		var settle_info: Dictionary = _settle_all_subsystems_for_camera(stream_focus_pos, cam_pos, eff_quality)

		# 3. Verify exact post-settle focus positions across ALL streaming subsystems
		var focus_audit: Dictionary = _audit_subsystem_focus_drift(stream_focus_pos, cam_pos)

		# 4. Collect honest terrain & habitat LOD telemetry around THIS specific camera
		var terrain_lods: Dictionary = _collect_active_terrain_lods(stream_focus_pos)
		var habitat_lods: Dictionary = _collect_active_habitat_lods(stream_focus_pos)
		var district_metrics: Dictionary = _collect_district_streaming_metrics()

		# 5. Export authoritative SeedSceneSnapshotExporter JSON with exact camera override
		var snap_path: String = target_dir.path_join("snapshot.json")
		var dump_json_path: String = target_dir.path_join("world_dump.json")
		var dump_bin_path: String = target_dir.path_join("world_dump.bin")
		var prov_json_path: String = target_dir.path_join("capture_provenance.json")

		var snap_opts: Dictionary = {
			"pretty_json": false,
			"quality_tier": eff_quality,
			"world_seed": seed,
			"camera_override": {
				"position": _vec3_arr(cam_pos),
				"forward": _vec3_arr(cam_basis_info["forward"] as Vector3),
				"up": _vec3_arr(cam_basis_info["up"] as Vector3),
				"fov_deg": fov_deg,
				"far": far_m,
			},
		}
		var snap_parsed: Dictionary = SnapshotExporter.export_scene_snapshot(_world, snap_opts)
		if not bool(snap_parsed.get("ok", false)):
			return {"ok": false, "error": "snapshot_exporter_failed:" + str(snap_parsed.get("error", ""))}

		# 6. Collect binary world geometry, hydrated GLBs, and instanced habitat/prop batches honestly
		var array_meshes: Array[Dictionary] = []
		var multimeshes: Array[Dictionary] = []
		var hydrated_assets: Array[Dictionary] = []
		var instanced_glb_batches: Array[Dictionary] = []

		var tri_telemetry: Dictionary = {
			"terrain": 0,
			"horizon": 0,
			"masonry": 0,
			"water": 0,
			"foliage_cards": 0,
			"props_arraymesh": 0,
			"capital_outer": 0,
			"other": 0,
		}
		var mesh_counts: Dictionary = {
			"terrain_chunks": 0,
			"terrain_semantic_chunks": 0,
			"horizon_rings": 0,
			"masonry_meshes": 0,
			"pilot_buildings": 0,
			"hero_landmarks": 0,
			"other_glbs": 0,
			"habitat_species_batches": 0,
			"habitat_tree_instances": 0,
			"habitat_shrub_boulder_instances": 0,
			"habitat_grass_card_instances": 0,
			"street_prop_instances": 0,
		}

		var exported_asset_id_set: Dictionary = {}
		var relocated_building_details: Array[Dictionary] = []
		var missing_asset_details: Array[Dictionary] = []
		var habitat_export_lod_counts: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0}
		var habitat_mode_counts: Dictionary = {"near_glb": 0, "far_crown_proxy": 0, "grass_card": 0, "culled": 0}

		# 6a. Walk live SeedWorldMain for non-GLB ArrayMesh/PlaneMesh surfaces
		_collect_world_meshes(_world, "", false, array_meshes, tri_telemetry, mesh_counts)

		# 6b. Export real hydrated .glb assets honestly (ZERO silent origin relocation, ZERO silent missing skips)
		var glb_list: Array = snap_parsed.get("glb_instances", []) as Array
		var glb_path_set: Dictionary = {}
		for g_scan: Variant in glb_list:
			if g_scan is Dictionary:
				var np_s: String = str((g_scan as Dictionary).get("node_path", ""))
				if not np_s.is_empty():
					glb_path_set[np_s] = str((g_scan as Dictionary).get("asset_id", ""))
		var dedup_pos_keys: Dictionary = {}

		for g_raw: Variant in glb_list:
			if not (g_raw is Dictionary):
				continue
			var g: Dictionary = g_raw as Dictionary
			var np: String = str(g.get("node_path", ""))
			if np.contains("/Player/") or np.ends_with("/Player") or np.contains("FirstPersonViewmodelRoot") or np.contains("CatalogExtractedWaterwheelRotor"):
				continue
			var is_landmark: bool = np.contains("/HeroLandmarks/")
			var is_pilot_v5_bld: bool = np.contains("/PilotV5_")
			var is_pilot_bld: bool = is_pilot_v5_bld or np.contains("PilotBuildings") or np.contains("PilotBld_") or np.contains("MountainCityPatch")
			var cat: String = str(g.get("category_hint", ""))
			if not bool(g.get("visible_in_tree", true)) and not is_landmark and not is_pilot_bld:
				continue

			var eid: String = str(g.get("asset_id", ""))
			var has_same_child: bool = false
			var np_prefix: String = np + "/"
			for other_np: Variant in glb_path_set.keys():
				var onp: String = str(other_np)
				if onp.begins_with(np_prefix) and str(glb_path_set[other_np]) == eid:
					has_same_child = true
					break
			if has_same_child:
				continue

			var raw_glb_path: String = str(g.get("glb_path", ""))
			var abs_glb: String = ProjectSettings.globalize_path(raw_glb_path) if not raw_glb_path.is_empty() else ""
			if abs_glb.is_empty() or not FileAccess.file_exists(abs_glb):
				missing_asset_details.append({
					"asset_id": eid,
					"node_path": np,
					"glb_path": raw_glb_path,
					"source": "glb_instance",
					"reason": "glb_file_missing_on_disk" if not abs_glb.is_empty() else "empty_glb_path",
				})
				continue

			var m4_raw: Array = g.get("world_transform_4x4", []) as Array
			if m4_raw.size() != 16:
				missing_asset_details.append({
					"asset_id": eid,
					"node_path": np,
					"glb_path": raw_glb_path,
					"source": "glb_instance",
					"reason": "invalid_world_transform_4x4",
				})
				continue
			var m4: Array = m4_raw.duplicate()
			var px: float = float(m4[12])
			var py: float = float(m4[13])
			var pz: float = float(m4[14])

			# NEVER silently fix origin-stuck PilotV5 buildings in the exporter; record honestly!
			if is_pilot_v5_bld and absf(px) < 0.05 and absf(pz) < 0.05:
				relocated_building_details.append({
					"asset_id": eid,
					"node_path": np,
					"world_pos": [px, py, pz],
					"reason": "pilot_v5_building_at_origin_xz",
				})

			var dist: float = Vector3(px, py, pz).distance_to(cam_pos)
			var in_slice: bool = bool(g.get("in_vertical_slice", false))
			var keep_glb: bool = is_landmark or is_pilot_bld or in_slice or cat == "vessel" or cat == "npc" or cat == "creature" or dist <= 1250.0
			if not keep_glb:
				continue

			var pkey: String = "%s@%d,%d,%d" % [eid, int(round(px * 4.0)), int(round(py * 4.0)), int(round(pz * 4.0))]
			if dedup_pos_keys.has(pkey):
				continue
			dedup_pos_keys[pkey] = true

			# Preserve honest runtime active LOD reported by the live Godot scene tree!
			var runtime_lod: int = clampi(int(g.get("lod_level", 0)), 0, 2)
			if is_landmark:
				mesh_counts["hero_landmarks"] = int(mesh_counts["hero_landmarks"]) + 1
			elif is_pilot_bld:
				mesh_counts["pilot_buildings"] = int(mesh_counts["pilot_buildings"]) + 1
			else:
				mesh_counts["other_glbs"] = int(mesh_counts["other_glbs"]) + 1

			if not eid.is_empty():
				exported_asset_id_set[eid] = true

			hydrated_assets.append({
				"asset_id": eid,
				"node_path": np,
				"category": "landmark" if is_landmark else ("pilot_building_v5" if is_pilot_v5_bld else ("pilot_building" if is_pilot_bld else cat)),
				"glb_abs_path": abs_glb,
				"mat4": m4,
				"lod": runtime_lod,
				"runtime_lod": runtime_lod,
				"distance_to_camera_m": snappedf(dist, 0.01),
			})

		# Audit any visible fallback catalog instances reported by SeedSceneSnapshotExporter
		for fb_raw: Variant in (snap_parsed.get("fallback_instances", []) as Array):
			if not (fb_raw is Dictionary):
				continue
			var fb: Dictionary = fb_raw as Dictionary
			if not bool(fb.get("visible_in_tree", true)):
				continue
			var fb_np: String = str(fb.get("node_path", ""))
			if fb_np.contains("/Player/") or fb_np.contains("FirstPersonViewmodelRoot"):
				continue
			missing_asset_details.append({
				"asset_id": str(fb.get("asset_id", "")),
				"node_path": fb_np,
				"glb_path": "",
				"source": "fallback_instance",
				"reason": "runtime_hydrated_from_fallback",
			})

		mesh_counts["pilot_v5_relocated_from_origin_bug"] = relocated_building_details.size()

		# 6c. Export SeedHabitatRenderer batches honestly (NO forced LOD2 on near trees, NO silent skips, NO grass subsampling)
		var glb_inst_groups: Dictionary = {}
		var seen_hab_keys: Dictionary = {}
		var hab_renderer: Node = _find_node_by_name(_world, "SeedHabitatRenderer")
		if hab_renderer != null and is_instance_valid(hab_renderer):
			_collect_habitat_batches(
				hab_renderer,
				cam_pos,
				glb_inst_groups,
				seen_hab_keys,
				multimeshes,
				tri_telemetry,
				mesh_counts,
				exported_asset_id_set,
				missing_asset_details,
				habitat_export_lod_counts,
				habitat_mode_counts
			)

		# 6d. Export CapitalCityDresser & SeedMicroLandscapeRuntime MultiMesh batches around cam_pos
		var mm_list: Array = snap_parsed.get("multimesh_batches", []) as Array
		for b_raw: Variant in mm_list:
			if not (b_raw is Dictionary):
				continue
			var b: Dictionary = b_raw as Dictionary
			var b_np: String = str(b.get("node_path", ""))
			if b_np.contains("SeedHabitatRenderer"):
				continue
			var hsrc: String = str(b.get("hydrated_from", ""))
			var glb_p: String = str(b.get("glb_path", ""))
			if hsrc in ["procedural_array_mesh", "primitive_mesh"]:
				continue
			if b_np.contains("_p") and not b_np.ends_with("_p0"):
				continue
			var eid: String = str(b.get("asset_id", ""))
			if hsrc == "fallback":
				missing_asset_details.append({
					"asset_id": eid,
					"node_path": b_np,
					"glb_path": glb_p,
					"source": "multimesh_batch",
					"reason": "multimesh_hydrated_from_fallback",
				})
				continue
			if glb_p.is_empty():
				continue
			var abs_glb: String = ProjectSettings.globalize_path(glb_p)
			if not FileAccess.file_exists(abs_glb):
				missing_asset_details.append({
					"asset_id": eid,
					"node_path": b_np,
					"glb_path": glb_p,
					"source": "multimesh_batch",
					"reason": "multimesh_glb_missing_on_disk",
				})
				continue
			var t12: Array = b.get("transforms_12", []) as Array
			var cnt: int = t12.size() / 12
			var cat_h: String = str(b.get("category_hint", "prop"))
			var max_r: float = 420.0 if (cat_h == "flora" or cat_h == "tree") else 260.0
			var mm_lod: int = clampi(int(b.get("lod_level", 0)), 0, 2)
			var gkey: String = "prop::L%d::%s" % [mm_lod, eid]
			for i: int in range(cnt):
				var off: int = i * 12
				var ox: float = float(t12[off + 9])
				var oy: float = float(t12[off + 10])
				var oz: float = float(t12[off + 11])
				if Vector3(ox, oy, oz).distance_to(cam_pos) > max_r:
					continue
				var pkey2: String = "%s@%d,%d,%d" % [eid, int(round(ox * 4.0)), int(round(oy * 4.0)), int(round(oz * 4.0))]
				if dedup_pos_keys.has(pkey2):
					continue
				dedup_pos_keys[pkey2] = true
				if not glb_inst_groups.has(gkey):
					glb_inst_groups[gkey] = {
						"asset_id": eid,
						"glb_abs_path": abs_glb,
						"layer": -1,
						"lod": mm_lod,
						"habitat_mode": "street_prop",
						"category": "foliage" if (cat_h == "flora" or cat_h == "tree") else "street_prop",
						"xforms": PackedFloat32Array(),
					}
				var xarr: PackedFloat32Array = (glb_inst_groups[gkey] as Dictionary)["xforms"] as PackedFloat32Array
				for k: int in range(12):
					xarr.append(float(t12[off + k]))
				(glb_inst_groups[gkey] as Dictionary)["xforms"] = xarr
				if not eid.is_empty():
					exported_asset_id_set[eid] = true
				mesh_counts["street_prop_instances"] = int(mesh_counts["street_prop_instances"]) + 1

		# Pack all instanced_glb_batches into _bin_bytes
		var gkeys: Array = glb_inst_groups.keys()
		gkeys.sort()
		for gk_v: Variant in gkeys:
			var rec: Dictionary = glb_inst_groups[gk_v] as Dictionary
			var xarr: PackedFloat32Array = rec["xforms"] as PackedFloat32Array
			var icnt: int = xarr.size() / 12
			if icnt <= 0:
				continue
			var xf_ref: Dictionary = _append_f32_array(xarr)
			instanced_glb_batches.append({
				"asset_id": str(rec["asset_id"]),
				"glb_abs_path": str(rec["glb_abs_path"]),
				"layer": int(rec["layer"]),
				"lod": int(rec["lod"]),
				"habitat_mode": str(rec.get("habitat_mode", "")),
				"category": str(rec["category"]),
				"count": icnt,
				"xforms": xf_ref,
			})

		habitat_lods["by_export_lod"] = habitat_export_lod_counts
		habitat_lods["by_mode"] = habitat_mode_counts

		# 7. Assemble authoritative lighting_frame, sun_dir, exported_asset_ids, and capture_provenance
		var aerial_uniforms: Dictionary = _extract_aerial_uniforms()
		var lighting_frame: Dictionary = _build_lighting_frame(snap_parsed, aerial_uniforms)
		var sun_dir: Array = lighting_frame.get("sun_dir", [0.4132, 0.7660, 0.4924]) as Array

		var exported_asset_ids: Array[String] = []
		for aid_v: Variant in exported_asset_id_set.keys():
			exported_asset_ids.append(str(aid_v))
		exported_asset_ids.sort()

		var ts_stats: Dictionary = {}
		var ts_n: Node = _world.get("_terrain_streamer") as Node
		if ts_n != null and is_instance_valid(ts_n) and ts_n.has_method("get_relief_streaming_stats"):
			ts_stats = ts_n.call("get_relief_streaming_stats") as Dictionary
		var city_stats: Dictionary = {}
		var ws: Node = _world.get("_world_stream") as Node
		if ws != null and is_instance_valid(ws) and ws.has_method("get_relief_v5_city_stats"):
			city_stats = ws.call("get_relief_v5_city_stats") as Dictionary
		var live_mill: Dictionary = _world.call("get_authoritative_mill_state") as Dictionary

		var capture_provenance: Dictionary = {
			"schema": "seed_v06_capture_provenance_v1",
			"camera_id": cid,
			"expected_tier": str(cam_spec.get("expected_tier", eff_quality)),
			"quality_tier": eff_quality,
			"world_seed": seed,
			"stream_focus_pos": _vec3_arr(stream_focus_pos),
			"actual_focus_pos": focus_audit.get("actual_focus_pos", _vec3_arr(stream_focus_pos)),
			"focus_drift_m": float(focus_audit.get("focus_drift_m", 0.0)),
			"subsystem_focus_audit": focus_audit.get("subsystems", {}),
			"camera_pos": _vec3_arr(cam_pos),
			"look_at": _vec3_arr(look_at_pos),
			"fov_deg": _r4(fov_deg),
			"far_m": _r4(far_m),
			"purpose": str(cam_spec.get("purpose", "")),
			"active_terrain_lods": terrain_lods,
			"active_habitat_lods": habitat_lods,
			"district_streaming": district_metrics,
			"sun_dir": sun_dir,
			"lighting_frame": lighting_frame,
			"exported_asset_ids": exported_asset_ids,
			"exported_asset_count": exported_asset_ids.size(),
			"relocated_buildings": relocated_building_details.size(),
			"relocated_building_details": relocated_building_details,
			"missing_assets": missing_asset_details.size(),
			"missing_asset_details": missing_asset_details,
			"stream_settle": settle_info,
			"files": {
				"snapshot_json": snap_path,
				"world_dump_json": dump_json_path,
				"world_dump_bin": dump_bin_path,
				"capture_provenance_json": prov_json_path,
				"bin_bytes": _bin_bytes.size(),
			},
		}

		# 8. Persist snapshot.json, world_dump.bin, world_dump.json, and capture_provenance.json
		snap_parsed["capture_provenance"] = capture_provenance
		var snap_str: String = JSON.stringify(snap_parsed)
		if not _write_text_file(snap_path, snap_str):
			return {"ok": false, "error": "write_failed:" + snap_path}

		if not _write_bytes_file(dump_bin_path, _bin_bytes):
			return {"ok": false, "error": "write_failed:" + dump_bin_path}

		var dump_payload: Dictionary = {
			"schema": "seed_v06_camera_world_dump_v1",
			"camera": {
				"id": cid,
				"stream_focus_pos": _vec3_arr(stream_focus_pos),
				"pos": _vec3_arr(cam_pos),
				"look_at": _vec3_arr(look_at_pos),
				"fov_deg": _r4(fov_deg),
				"far_m": _r4(far_m),
				"expected_tier": str(cam_spec.get("expected_tier", eff_quality)),
			},
			"provenance": snap_parsed.get("provenance", {}),
			"capture_provenance": capture_provenance,
			"sun_dir": sun_dir,
			"lighting_frame": lighting_frame,
			"aerial_uniforms": aerial_uniforms,
			"authoritative_mill": live_mill,
			"relief_streaming_stats": ts_stats,
			"relief_city_stats": city_stats,
			"triangle_telemetry": tri_telemetry,
			"mesh_counts": mesh_counts,
			"exported_asset_ids": exported_asset_ids,
			"relocated_buildings": relocated_building_details.size(),
			"missing_assets": missing_asset_details.size(),
			"missing_asset_details": missing_asset_details,
			"array_meshes": array_meshes,
			"multimeshes": multimeshes,
			"hydrated_assets": hydrated_assets,
			"instanced_glb_batches": instanced_glb_batches,
			"hud_snapshot": snap_parsed.get("hud_snapshot", {}),
		}
		var dump_str: String = JSON.stringify(dump_payload)
		if not _write_text_file(dump_json_path, dump_str):
			return {"ok": false, "error": "write_failed:" + dump_json_path}

		var prov_str: String = JSON.stringify(capture_provenance, "  ")
		if not _write_text_file(prov_json_path, prov_str):
			return {"ok": false, "error": "write_failed:" + prov_json_path}

		# Optional legacy single-snapshot filename aliases when invoked with no CLI args
		if bool(opts.get("write_legacy_aliases", false)):
			_write_text_file(target_dir.path_join("v05_scene_snapshot.json"), snap_str)
			_write_text_file(target_dir.path_join("v05_world_dump.json"), dump_str)
			_write_bytes_file(target_dir.path_join("v05_world_dump.bin"), _bin_bytes)

		print("V06_CAPTURE_OK cam=%s dir=%s drift=%.4fm ticks=%d bin_mb=%.2f near_lod01=%d near_coarse=%d underfoot_lod=%d hab_tiles=%d(near=%d) assets=%d reloc=%d missing=%d" % [
			cid,
			target_dir,
			float(capture_provenance["focus_drift_m"]),
			int(settle_info.get("ticks", 0)),
			float(_bin_bytes.size()) / (1024.0 * 1024.0),
			int(terrain_lods.get("near_field_lod01_count", 0)),
			int(terrain_lods.get("near_field_coarse_count", 0)),
			int(terrain_lods.get("underfoot_lod", -1)),
			int(habitat_lods.get("tile_count", 0)),
			int(habitat_lods.get("tiles_near_camera_count", 0)),
			exported_asset_ids.size(),
			relocated_building_details.size(),
			missing_asset_details.size(),
		])

		_world = null
		_bin_bytes = PackedByteArray()
		return {
			"ok": true,
			"camera_id": cid,
			"out_dir": target_dir,
			"snapshot_path": snap_path,
			"world_dump_json_path": dump_json_path,
			"world_dump_bin_path": dump_bin_path,
			"capture_provenance_path": prov_json_path,
			"capture_provenance": capture_provenance,
		}


	func _resolve_camera_spec(camera_id: String) -> Dictionary:
		var reg: Dictionary = _load_registry_local(DEFAULT_CAMERA_PROBES_PATH)
		if not bool(reg.get("ok", false)):
			return {"ok": false, "error": str(reg.get("error", "registry_load_failed"))}
		var by_id: Dictionary = reg.get("cameras_by_id", {}) as Dictionary
		var clean_id: String = camera_id.strip_edges()
		if by_id.has(clean_id):
			var d: Dictionary = (by_id[clean_id] as Dictionary).duplicate(true)
			d["ok"] = true
			return d
		var low: String = clean_id.to_lower()
		for k_v: Variant in by_id.keys():
			if str(k_v).to_lower() == low:
				var d2: Dictionary = (by_id[k_v] as Dictionary).duplicate(true)
				d2["ok"] = true
				return d2
		return {"ok": false, "error": "unknown_camera_id:" + clean_id}


	func _load_registry_local(probes_path: String) -> Dictionary:
		if not FileAccess.file_exists(probes_path):
			return {"ok": false, "error": "probes_file_not_found:" + probes_path}
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(probes_path))
		if not (parsed is Dictionary):
			return {"ok": false, "error": "probes_invalid_json:" + probes_path}
		var doc: Dictionary = parsed as Dictionary
		var by_id: Dictionary = {}
		for c_v: Variant in (doc.get("cameras", []) as Array):
			if c_v is Dictionary:
				var cid: String = str((c_v as Dictionary).get("id", "")).strip_edges()
				if not cid.is_empty():
					by_id[cid] = c_v
		return {"ok": not by_id.is_empty(), "cameras_by_id": by_id}


	func _apply_camera_and_player_pose(
		cam_pos: Vector3,
		stream_focus_pos: Vector3,
		look_at_pos: Vector3,
		fov_deg: float,
		far_m: float
	) -> Dictionary:
		var fwd: Vector3 = (look_at_pos - cam_pos)
		if fwd.length_squared() < 1e-6:
			fwd = Vector3(0.0, 0.0, -1.0)
		else:
			fwd = fwd.normalized()
		var ref_up: Vector3 = Vector3.UP if absf(fwd.dot(Vector3.UP)) < 0.995 else Vector3(0.0, 0.0, -1.0)
		var right_v: Vector3 = fwd.cross(ref_up).normalized()
		var up_v: Vector3 = right_v.cross(fwd).normalized()
		var cam_basis: Basis = Basis(right_v, up_v, -fwd)

		var player_node: Node = _world.get_node_or_null("Player")
		if player_node is Node3D and is_instance_valid(player_node):
			var p3: Node3D = player_node as Node3D
			var eye_h: float = 1.62
			if player_node.has_method("get_eye_height"):
				eye_h = float(player_node.call("get_eye_height"))
			p3.global_position = Vector3(stream_focus_pos.x, stream_focus_pos.y - eye_h, stream_focus_pos.z)
			if player_node.has_method("set_camera_orbit"):
				var yaw_deg: float = rad_to_deg(atan2(-fwd.x, -fwd.z))
				var pitch_deg: float = rad_to_deg(asin(clampf(fwd.y, -0.99, 0.99)))
				player_node.call("set_camera_orbit", yaw_deg, pitch_deg, 0.0)

		var cam: Camera3D = _find_active_camera(_world, player_node)
		if cam != null and is_instance_valid(cam):
			cam.fov = fov_deg
			cam.far = far_m
			cam.global_transform = Transform3D(cam_basis, cam_pos)

		return {"forward": fwd, "up": up_v, "right": right_v, "basis": cam_basis}


	func _settle_all_subsystems_for_camera(
		stream_focus_pos: Vector3,
		cam_pos: Vector3,
		eff_quality: String
	) -> Dictionary:
		var t0_usec: int = Time.get_ticks_usec()
		var ts: Node = _world.get("_terrain_streamer") as Node
		var ml: Node = _world.get("_micro_landscape") as Node
		var ws: Node = _world.get("_world_stream") as Node
		var hz: Node = _resolve_horizon_node(ts)
		var hab_renderer: Node = _find_node_by_name(_world, "SeedHabitatRenderer")

		if ts != null and is_instance_valid(ts):
			# Clear any stale pilot overrides and use the true tier radii centered on THIS camera.
			ts.set("_v5_overrides", {})
			if ts.has_method("set_relief_quality_tier"):
				ts.call("set_relief_quality_tier", eff_quality)
			ts.set("_v5_max_dispatch_per_call", 32)
			ts.set("_v5_max_habitat_per_call", 12)
			ts.set("_v5_horizon_recenter_m", 256.0)

		if ml != null and is_instance_valid(ml):
			if ml.has_method("set_habitat_quality_tier"):
				ml.call("set_habitat_quality_tier", eff_quality)
			if ml.has_method("set_habitat_focus_position"):
				ml.call("set_habitat_focus_position", stream_focus_pos)
		if hab_renderer != null and is_instance_valid(hab_renderer):
			if hab_renderer.has_method("set_quality_tier"):
				hab_renderer.call("set_quality_tier", eff_quality)
			if hab_renderer.has_method("update_focus_position"):
				hab_renderer.call("update_focus_position", stream_focus_pos)

		var ticks: int = 0
		var clean_idle_streak: int = 0
		var settled: bool = false
		var last_res: Dictionary = {}

		if ts != null and is_instance_valid(ts) and ts.has_method("stream_relief_around"):
			var focus_tile: Vector2i = ts.call("world_to_chunk", stream_focus_pos) as Vector2i
			var qcfg: Dictionary = ts.call("_get_v5_quality_config") as Dictionary if ts.has_method("_get_v5_quality_config") else {"lod1_radius": 2, "habitat_radius": 4}
			var lod1_r: int = int(qcfg.get("lod1_radius", 2))
			var hab_r: int = int(qcfg.get("habitat_radius", 4))
			# Evict stale habitat tiles outside THIS camera's habitat_radius so captures are 100% order-independent
			# and previous cameras' distant tiles never starve near-camera habitat triangle budgets.
			_evict_habitat_outside_radius(ts, ml, hab_renderer, focus_tile, hab_r)

			while ticks < MAX_STREAM_TICKS:
				last_res = ts.call("stream_relief_around", stream_focus_pos, 1, 50.0) as Dictionary
				ticks += 1

				var pending: int = int(last_res.get("pending_tiles", 0))
				var queued: int = int(last_res.get("queued_tiles", 0))
				var inflight: int = int(last_res.get("inflight_tiles", 0))
				var staging: int = int(last_res.get("staging_tiles", 0))
				var ready_q: int = int(last_res.get("ready_to_commit", 0))
				var hab_streamed: int = int(last_res.get("habitat_streamed", 0))
				var sync_built: int = int(last_res.get("sync_built", 0))
				var hz_rebuilt: bool = bool(last_res.get("horizon_rebuilt", false))

				var near_terrain_ok: bool = _check_near_terrain_lods_settled(ts, focus_tile, lod1_r)
				var near_hab_ok: bool = _check_near_habitat_settled(ts, focus_tile, hab_r)

				var idle_now: bool = (
					pending == 0
					and queued == 0
					and inflight == 0
					and staging == 0
					and ready_q == 0
					and hab_streamed == 0
					and sync_built == 0
					and not hz_rebuilt
					and near_terrain_ok
					and near_hab_ok
				)
				if idle_now:
					clean_idle_streak += 1
					if clean_idle_streak >= 3:
						settled = true
						break
				else:
					clean_idle_streak = 0
					if ready_q == 0 and staging == 0 and hab_streamed == 0 and (pending > 0 or inflight > 0):
						OS.delay_msec(15)

		# Explicitly re-sync habitat focus (even for < 2.0 m camera moves!)
		if ml != null and is_instance_valid(ml):
			if ml.has_method("set_habitat_quality_tier"):
				ml.call("set_habitat_quality_tier", eff_quality)
			if ml.has_method("set_habitat_focus_position"):
				ml.call("set_habitat_focus_position", stream_focus_pos)
		if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("update_focus_position"):
			hab_renderer.call("update_focus_position", stream_focus_pos)
		if ts != null and is_instance_valid(ts):
			ts.set("_v5_last_habitat_focus_pos", stream_focus_pos)

		# Pump SeedWorldStream + SeedDistrictStreamerV2 + MegacityHlod at THIS camera focus
		if ws != null and is_instance_valid(ws):
			if ws.has_method("update_streaming"):
				ws.call("update_streaming", stream_focus_pos, eff_quality, 0.05)
				ws.call("update_streaming", stream_focus_pos, eff_quality, 0.0)
			if ws.has_method("get_district_streamer"):
				var ds_v: Variant = ws.call("get_district_streamer")
				if ds_v is Node and is_instance_valid(ds_v) and (ds_v as Node).has_method("update_streaming"):
					(ds_v as Node).call("update_streaming", stream_focus_pos, eff_quality, 0.0)
			if ws.has_method("get_hlod"):
				var hlod_v: Variant = ws.call("get_hlod")
				if hlod_v is Node and is_instance_valid(hlod_v) and (hlod_v as Node).has_method("update_for_camera"):
					(hlod_v as Node).call("update_for_camera", stream_focus_pos)

		# Explicitly rebuild Horizon rings atomically around cam_pos (0.000 m Horizon drift!)
		var hz_tris: int = 0
		var hz_rings: int = 0
		if hz != null and is_instance_valid(hz) and hz.has_method("rebuild_relief_rings_atomic"):
			var ring0_outer: float = 256.0
			if ts != null and is_instance_valid(ts) and ts.has_method("_get_v5_ring0_outer_m"):
				ring0_outer = float(ts.call("_get_v5_ring0_outer_m"))
			var hz_res_v: Variant = hz.call("rebuild_relief_rings_atomic", cam_pos, ring0_outer)
			if hz_res_v is Dictionary:
				hz_tris = int((hz_res_v as Dictionary).get("total_triangles", 0))
				hz_rings = int((hz_res_v as Dictionary).get("ring_count", 0))
			if ts != null and is_instance_valid(ts):
				ts.set("_v5_horizon_built", true)
				ts.set("_v5_horizon_anchor_xz", Vector2(cam_pos.x, cam_pos.z))
				ts.set("_v5_horizon_last_ring0_m", ring0_outer)
				if ts.has_method("_sync_v5_aerial_uniforms"):
					ts.call("_sync_v5_aerial_uniforms")
		elif hz != null and is_instance_valid(hz) and hz.has_method("get_ring_stats"):
			var rstats: Dictionary = hz.call("get_ring_stats") as Dictionary
			hz_tris = int(rstats.get("total_triangles", 0))
			hz_rings = int(rstats.get("ring_count", 0))

		var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
		return {
			"ticks": ticks,
			"settled": settled,
			"elapsed_ms": snappedf(elapsed_ms, 0.1),
			"loaded_tiles": int(last_res.get("loaded_tiles", 0)),
			"habitat_tiles": int(last_res.get("habitat_tiles", 0)),
			"terrain_tris": int(last_res.get("terrain_tris", 0)),
			"horizon_tris": hz_tris,
			"horizon_rings": hz_rings,
		}


	func _evict_habitat_outside_radius(
		ts: Node,
		ml: Node,
		hab_renderer: Node,
		focus_tile: Vector2i,
		hab_r: int
	) -> void:
		var r2: int = hab_r * hab_r
		var loaded_v: Variant = ts.get("_v5_loaded_habitat_keys")
		if loaded_v is Dictionary:
			var loaded_hab: Dictionary = loaded_v as Dictionary
			var dirty_v: Variant = ts.get("_v5_dirty_habitat_keys")
			var dirty_hab: Dictionary = dirty_v as Dictionary if (dirty_v is Dictionary) else {}
			var to_drop: Array[String] = []
			for hk_v: Variant in loaded_hab.keys():
				var hk: String = str(hk_v)
				var tc: Vector2i = loaded_hab[hk] as Vector2i
				var dx: int = tc.x - focus_tile.x
				var dz: int = tc.y - focus_tile.y
				if dx * dx + dz * dz > r2:
					to_drop.append(hk)
			for hk: String in to_drop:
				loaded_hab.erase(hk)
				dirty_hab.erase(hk)
				if ml != null and is_instance_valid(ml) and ml.has_method("evict_habitat_tile_v5"):
					ml.call("evict_habitat_tile_v5", hk)
		if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("evict_tile"):
			var tiles_v: Variant = hab_renderer.get("_tiles")
			if tiles_v is Dictionary:
				var extra_drop: Array[String] = []
				for tk_v: Variant in (tiles_v as Dictionary).keys():
					var tk: String = str(tk_v)
					var parts: PackedStringArray = tk.split("_")
					if parts.size() == 2:
						var dx: int = int(parts[0]) - focus_tile.x
						var dz: int = int(parts[1]) - focus_tile.y
						if dx * dx + dz * dz > r2:
							extra_drop.append(tk)
				for tk: String in extra_drop:
					hab_renderer.call("evict_tile", tk)


	func _check_near_terrain_lods_settled(ts: Node, focus_tile: Vector2i, lod1_r: int) -> bool:
		var res_v: Variant = ts.get("_v5_resident_tiles")
		if not (res_v is Dictionary):
			return false
		var resident: Dictionary = res_v as Dictionary
		var r2: int = lod1_r * lod1_r
		for dz: int in range(-lod1_r, lod1_r + 1):
			for dx: int in range(-lod1_r, lod1_r + 1):
				if dx * dx + dz * dz > r2:
					continue
				var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x + dx, focus_tile.y + dz)
				if not resident.has(tkey):
					return false
				var rec: Dictionary = resident[tkey] as Dictionary
				if int(rec.get("lod", 99)) > 1:
					return false
		return true


	func _check_near_habitat_settled(ts: Node, focus_tile: Vector2i, hab_r: int) -> bool:
		var res_v: Variant = ts.get("_v5_resident_tiles")
		var hab_v: Variant = ts.get("_v5_loaded_habitat_keys")
		if not (res_v is Dictionary) or not (hab_v is Dictionary):
			return true
		var resident: Dictionary = res_v as Dictionary
		var loaded_hab: Dictionary = hab_v as Dictionary
		var r2: int = hab_r * hab_r
		for dz: int in range(-hab_r, hab_r + 1):
			for dx: int in range(-hab_r, hab_r + 1):
				if dx * dx + dz * dz > r2:
					continue
				var tx: int = focus_tile.x + dx
				var tz: int = focus_tile.y + dz
				var tkey: String = RELIEF_TILE_QUEUE_SCRIPT.tile_key(tx, tz)
				if not resident.has(tkey):
					continue
				var hkey: String = RELIEF_TILE_QUEUE_SCRIPT.habitat_key(tx, tz)
				if not loaded_hab.has(hkey):
					return false
		return true


	func _audit_subsystem_focus_drift(stream_focus_pos: Vector3, cam_pos: Vector3) -> Dictionary:
		var ts: Node = _world.get("_terrain_streamer") as Node
		var ws: Node = _world.get("_world_stream") as Node
		var hz: Node = _resolve_horizon_node(ts)
		var hab_renderer: Node = _find_node_by_name(_world, "SeedHabitatRenderer")
		var player_node: Node = _world.get_node_or_null("Player")
		var cam: Camera3D = _find_active_camera(_world, player_node)

		var subsystems: Dictionary = {}
		var max_drift: float = 0.0
		var primary_actual: Vector3 = stream_focus_pos

		if ts != null and is_instance_valid(ts):
			var tf_v: Variant = ts.get("_v5_last_focus_pos")
			var tf: Vector3 = tf_v as Vector3 if (tf_v is Vector3) else stream_focus_pos
			var td: float = tf.distance_to(stream_focus_pos)
			primary_actual = tf
			max_drift = maxf(max_drift, td)
			subsystems["terrain_streamer"] = {"pos": _vec3_arr(tf), "drift_m": _r4(td)}

		if hab_renderer != null and is_instance_valid(hab_renderer) and hab_renderer.has_method("get_active_stats"):
			var hst: Dictionary = hab_renderer.call("get_active_stats") as Dictionary
			var hf_v: Variant = hst.get("focus_position", stream_focus_pos)
			var hf: Vector3 = hf_v as Vector3 if (hf_v is Vector3) else stream_focus_pos
			var hd: float = hf.distance_to(stream_focus_pos)
			max_drift = maxf(max_drift, hd)
			subsystems["habitat_renderer"] = {"pos": _vec3_arr(hf), "drift_m": _r4(hd)}

		if ws != null and is_instance_valid(ws) and ws.has_method("get_district_streamer"):
			var ds_v: Variant = ws.call("get_district_streamer")
			if ds_v is Node and is_instance_valid(ds_v):
				var df_v: Variant = (ds_v as Node).get("_last_camera_pos")
				var df: Vector3 = df_v as Vector3 if (df_v is Vector3) else stream_focus_pos
				var dd: float = df.distance_to(stream_focus_pos)
				max_drift = maxf(max_drift, dd)
				subsystems["district_streamer"] = {"pos": _vec3_arr(df), "drift_m": _r4(dd)}

		if hz != null and is_instance_valid(hz):
			var hzf_v: Variant = hz.get("_last_camera_pos")
			var hzf: Vector3 = hzf_v as Vector3 if (hzf_v is Vector3) else cam_pos
			var hzd: float = hzf.distance_to(cam_pos)
			max_drift = maxf(max_drift, hzd)
			subsystems["horizon"] = {"pos": _vec3_arr(hzf), "drift_m": _r4(hzd)}

		if cam != null and is_instance_valid(cam):
			var cf: Vector3 = cam.global_position
			var cd: float = cf.distance_to(cam_pos)
			max_drift = maxf(max_drift, cd)
			subsystems["camera_3d"] = {"pos": _vec3_arr(cf), "drift_m": _r4(cd)}

		return {
			"actual_focus_pos": _vec3_arr(primary_actual),
			"focus_drift_m": _r4(max_drift),
			"subsystems": subsystems,
		}


	func _collect_active_terrain_lods(stream_focus_pos: Vector3) -> Dictionary:
		var ts: Node = _world.get("_terrain_streamer") as Node
		var hz: Node = _resolve_horizon_node(ts)
		var counts_by_lod: Dictionary = {"lod0": 0, "lod1": 0, "lod2": 0, "lod3": 0}
		var near_tiles: Array[Dictionary] = []
		var focus_tile := Vector2i.ZERO
		var lod1_r: int = 2
		var underfoot_key: String = ""
		var underfoot_lod: int = -1
		var near_lod0: int = 0
		var near_lod1: int = 0
		var near_coarse: int = 0
		var near_max_lod: int = -1
		var total_resident: int = 0

		if ts != null and is_instance_valid(ts):
			if ts.has_method("world_to_chunk"):
				focus_tile = ts.call("world_to_chunk", stream_focus_pos) as Vector2i
			if ts.has_method("_get_v5_quality_config"):
				var qcfg: Dictionary = ts.call("_get_v5_quality_config") as Dictionary
				lod1_r = int(qcfg.get("lod1_radius", 2))
			underfoot_key = RELIEF_TILE_QUEUE_SCRIPT.tile_key(focus_tile.x, focus_tile.y)
			var res_v: Variant = ts.get("_v5_resident_tiles")
			if res_v is Dictionary:
				var resident: Dictionary = res_v as Dictionary
				total_resident = resident.size()
				var r2: int = lod1_r * lod1_r
				var keys: Array = resident.keys()
				keys.sort()
				for k_v: Variant in keys:
					var rec: Dictionary = resident[k_v] as Dictionary
					var lod_i: int = clampi(int(rec.get("lod", 3)), 0, 3)
					var lkey: String = "lod%d" % lod_i
					counts_by_lod[lkey] = int(counts_by_lod.get(lkey, 0)) + 1
					var tx: int = int(rec.get("tile_x", 0))
					var tz: int = int(rec.get("tile_z", 0))
					if str(k_v) == underfoot_key:
						underfoot_lod = lod_i
					var dx: int = tx - focus_tile.x
					var dz: int = tz - focus_tile.y
					if dx * dx + dz * dz <= r2:
						if lod_i == 0:
							near_lod0 += 1
						elif lod_i == 1:
							near_lod1 += 1
						else:
							near_coarse += 1
						near_max_lod = maxi(near_max_lod, lod_i)
						near_tiles.append({
							"key": str(k_v),
							"tile_x": tx,
							"tile_z": tz,
							"lod": lod_i,
							"voxel_size_m": LOD_VOXEL_SIZES_M[lod_i],
							"triangle_count": int(rec.get("triangle_count", 0)),
						})

		var hz_rings: int = 0
		var hz_tris: int = 0
		var hz_anchor: Array = [0.0, 0.0]
		if hz != null and is_instance_valid(hz):
			if hz.has_method("get_ring_stats"):
				var rstats: Dictionary = hz.call("get_ring_stats") as Dictionary
				hz_rings = int(rstats.get("ring_count", 0))
				hz_tris = int(rstats.get("total_triangles", 0))
			var lc_v: Variant = hz.get("_last_camera_pos")
			if lc_v is Vector3:
				var lc: Vector3 = lc_v as Vector3
				hz_anchor = [_r4(lc.x), _r4(lc.z)]

		return {
			"focus_tile": [focus_tile.x, focus_tile.y],
			"total_resident_tiles": total_resident,
			"counts_by_lod": counts_by_lod,
			"underfoot_tile_key": underfoot_key,
			"underfoot_lod": underfoot_lod,
			"underfoot_voxel_size_m": LOD_VOXEL_SIZES_M[underfoot_lod] if (underfoot_lod >= 0 and underfoot_lod <= 3) else -1.0,
			"near_field_radius_tiles": lod1_r,
			"near_field_tile_count": near_tiles.size(),
			"near_field_lod0_count": near_lod0,
			"near_field_lod1_count": near_lod1,
			"near_field_lod01_count": near_lod0 + near_lod1,
			"near_field_coarse_count": near_coarse,
			"near_field_max_lod": near_max_lod,
			"near_field_tiles": near_tiles,
			"horizon_ring_count": hz_rings,
			"horizon_triangles": hz_tris,
			"horizon_anchor_xz": hz_anchor,
		}


	func _collect_active_habitat_lods(stream_focus_pos: Vector3) -> Dictionary:
		var hab_renderer: Node = _find_node_by_name(_world, "SeedHabitatRenderer")
		var out: Dictionary = {
			"tile_count": 0,
			"tiles_near_camera_count": 0,
			"tiles_near_camera_keys": [],
			"focus_position": _vec3_arr(stream_focus_pos),
			"near_glb_batch_count": 0,
			"near_glb_instance_count": 0,
			"crown_proxy_batch_count": 0,
			"crown_proxy_count": 0,
			"visible_grass_instance_count": 0,
			"resolved_catalog_species_count": 0,
			"fallback_species_count": 0,
			"by_mode": {},
			"by_export_lod": {},
		}
		if hab_renderer == null or not is_instance_valid(hab_renderer):
			return out

		if hab_renderer.has_method("get_active_stats"):
			var hst: Dictionary = hab_renderer.call("get_active_stats") as Dictionary
			out["tile_count"] = int(hst.get("tile_count", 0))
			var fp_v: Variant = hst.get("focus_position", stream_focus_pos)
			if fp_v is Vector3:
				out["focus_position"] = _vec3_arr(fp_v as Vector3)
			out["near_glb_batch_count"] = int(hst.get("near_glb_batch_count", 0))
			out["near_glb_instance_count"] = int(hst.get("near_glb_instance_count", 0))
			out["crown_proxy_batch_count"] = int(hst.get("crown_proxy_batch_count", 0))
			out["crown_proxy_count"] = int(hst.get("crown_proxy_count", 0))
			out["visible_grass_instance_count"] = int(hst.get("visible_grass_instance_count", 0))
			out["resolved_catalog_species_count"] = int(hst.get("resolved_catalog_species_count", 0))
			out["fallback_species_count"] = int(hst.get("fallback_species_count", 0))

		var near_keys: Array[String] = []
		var tiles_v: Variant = hab_renderer.get("_tiles")
		if tiles_v is Dictionary:
			var tmap: Dictionary = tiles_v as Dictionary
			for tk_v: Variant in tmap.keys():
				var rec: Dictionary = tmap[tk_v] as Dictionary
				var cpos: Vector3 = rec.get("center_pos", Vector3.ZERO) as Vector3
				var d_xz: float = Vector2(cpos.x - stream_focus_pos.x, cpos.z - stream_focus_pos.z).length()
				if d_xz <= 96.0:
					near_keys.append(str(tk_v))
		near_keys.sort()
		out["tiles_near_camera_count"] = near_keys.size()
		out["tiles_near_camera_keys"] = near_keys
		return out


	func _collect_district_streaming_metrics() -> Dictionary:
		var ws: Node = _world.get("_world_stream") as Node
		if ws != null and is_instance_valid(ws) and ws.has_method("get_district_streamer"):
			var ds_v: Variant = ws.call("get_district_streamer")
			if ds_v is Node and is_instance_valid(ds_v) and (ds_v as Node).has_method("get_metrics"):
				var dm: Dictionary = (ds_v as Node).call("get_metrics") as Dictionary
				return {
					"primary_zone": str(dm.get("primary_zone", "")),
					"active_zones": dm.get("active_zones", []),
					"adjacent_zones": dm.get("adjacent_zones", []),
					"loaded_buildings": int(dm.get("loaded_buildings", 0)),
					"monumental_visible": int(dm.get("monumental_visible", 0)),
					"skyline_protected_visible": int(dm.get("skyline_protected_visible", 0)),
					"current_draw_calls": int(dm.get("current_draw_calls", 0)),
				}
		return {}


	func _build_lighting_frame(snap_parsed: Dictionary, aerial_uniforms: Dictionary) -> Dictionary:
		# Forward-compatible hook for WP-060-D unified lighting frame if available
		if _world.has_method("get_active_lighting_frame"):
			var lf_v: Variant = _world.call("get_active_lighting_frame")
			if lf_v is Dictionary and not (lf_v as Dictionary).is_empty():
				var lf_out: Dictionary = (lf_v as Dictionary).duplicate(true)
				lf_out["aerial_uniforms"] = aerial_uniforms
				return lf_out

		var la: Dictionary = (snap_parsed.get("lighting_and_atmosphere", {}) as Dictionary).duplicate(true)
		var sun_light: DirectionalLight3D = _world.get_node_or_null("SunLight") as DirectionalLight3D
		var world_env: WorldEnvironment = _world.get_node_or_null("WorldEnvironment") as WorldEnvironment

		if sun_light != null and is_instance_valid(sun_light):
			la["sun_shadow_max_distance_m"] = _r4(sun_light.directional_shadow_max_distance)
			la["sun_shadow_mode"] = int(sun_light.directional_shadow_mode)
		if world_env != null and is_instance_valid(world_env) and world_env.environment != null:
			var env: Environment = world_env.environment
			la["tonemap_exposure"] = _r4(env.tonemap_exposure)
			la["volumetric_fog_enabled"] = env.volumetric_fog_enabled
			la["volumetric_fog_length_m"] = _r4(env.volumetric_fog_length)
			la["ssao_enabled"] = env.ssao_enabled
			la["ssil_enabled"] = env.ssil_enabled
			la["sdfgi_enabled"] = env.sdfgi_enabled

		var cov: Dictionary = snap_parsed.get("coverage_metrics", {}) as Dictionary
		la["effective_materials"] = {
			"material_coverage": cov.get("material_coverage", {}),
			"shader_role_counts": cov.get("shader_role_counts", {}),
		}
		la["aerial_uniforms"] = aerial_uniforms
		return la


	func _collect_habitat_batches(
		hab_renderer: Node,
		cam_pos: Vector3,
		glb_inst_groups: Dictionary,
		seen_hab_keys: Dictionary,
		out_multimeshes: Array[Dictionary],
		tri_telemetry: Dictionary,
		mesh_counts: Dictionary,
		exported_asset_id_set: Dictionary,
		missing_asset_details: Array[Dictionary],
		habitat_export_lod_counts: Dictionary,
		habitat_mode_counts: Dictionary
	) -> void:
		var tiles_map: Dictionary = {}
		var tiles_v: Variant = hab_renderer.get("_tiles")
		if tiles_v is Dictionary:
			tiles_map = tiles_v as Dictionary

		var stack: Array[Node] = [hab_renderer]
		var candidates: Array[MultiMeshInstance3D] = []
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is MultiMeshInstance3D:
				candidates.append(cur as MultiMeshInstance3D)
			for ch: Node in cur.get_children():
				stack.append(ch)

		# Sort visible active LOD nodes first so we record the exact live runtime LOD state!
		candidates.sort_custom(func(a: MultiMeshInstance3D, b: MultiMeshInstance3D) -> bool:
			if a.visible != b.visible:
				return a.visible
			var la: String = str(a.get_meta("habitat_lod", ""))
			var lb: String = str(b.get_meta("habitat_lod", ""))
			var pa: int = 0 if la == "near_glb" else (1 if la == "grass_card" else 2)
			var pb: int = 0 if lb == "near_glb" else (1 if lb == "grass_card" else 2)
			if pa != pb:
				return pa < pb
			return str(a.name) < str(b.name)
		)

		var seen_species: Dictionary = {}
		for mmi: MultiMeshInstance3D in candidates:
			if mmi.multimesh == null or mmi.multimesh.instance_count <= 0:
				continue
			var tile_key: String = str(mmi.get_meta("habitat_tile_key", ""))
			var layer: int = int(mmi.get_meta("habitat_layer", -1))
			var species_id: String = str(mmi.get_meta("species_id", mmi.get_meta("entry_id", "")))
			var lod_tag: String = str(mmi.get_meta("habitat_lod", ""))
			var dedup_k: String = "%s::%d::%s" % [tile_key, layer, species_id]
			if seen_hab_keys.has(dedup_k):
				continue
			if str(mmi.name).contains("_Near_P") and not str(mmi.name).ends_with("_Near_P0"):
				continue

			var packed12: PackedFloat32Array = PackedFloat32Array()
			if mmi.has_meta("instance_transforms_12"):
				var raw12: Variant = mmi.get_meta("instance_transforms_12")
				if raw12 is PackedFloat32Array:
					packed12 = raw12 as PackedFloat32Array
				elif raw12 is Array:
					packed12 = PackedFloat32Array(raw12 as Array)
			if packed12.size() < 12:
				continue
			var inst_cnt: int = packed12.size() / 12

			var glb_res_path: String = str(mmi.get_meta("glb_path", ""))
			var abs_glb: String = ProjectSettings.globalize_path(glb_res_path) if not glb_res_path.is_empty() else ""

			if layer in [0, 1, 2, 4]:
				if abs_glb.is_empty() or not FileAccess.file_exists(abs_glb):
					seen_hab_keys[dedup_k] = true
					missing_asset_details.append({
						"asset_id": species_id,
						"node_path": str(mmi.name),
						"glb_path": glb_res_path,
						"source": "habitat_renderer",
						"layer": layer,
						"tile_key": tile_key,
						"reason": "habitat_species_glb_missing" if not abs_glb.is_empty() else "habitat_species_empty_glb_path",
					})
					continue

				seen_hab_keys[dedup_k] = true
				seen_species[species_id] = true
				var world_xf: Transform3D = mmi.global_transform
				var clean_xforms: PackedFloat32Array = _extract_clean_habitat_xforms(hab_renderer, tile_key, layer, species_id, world_xf, packed12)
				var clean_cnt: int = clean_xforms.size() / 12
				if clean_cnt <= 0:
					continue

				# Determine honest LOD based on live runtime metadata or true distance to THIS camera
				# (NEVER silently force LOD2 on near trees!).
				var tile_dist_m: float = 0.0
				if tiles_map.has(tile_key):
					var trec: Dictionary = tiles_map[tile_key] as Dictionary
					var cpos: Vector3 = trec.get("center_pos", Vector3.ZERO) as Vector3
					tile_dist_m = Vector2(cpos.x - cam_pos.x, cpos.z - cam_pos.z).length()
				else:
					tile_dist_m = Vector2(clean_xforms[9] - cam_pos.x, clean_xforms[11] - cam_pos.z).length()

				var honest_lod: int = 2
				if mmi.has_meta("glb_lod_level"):
					honest_lod = clampi(int(mmi.get_meta("glb_lod_level", 0)), 0, 2)
				elif tile_dist_m <= 36.0:
					honest_lod = 0
				elif tile_dist_m <= 76.0:
					honest_lod = 1
				else:
					honest_lod = 2

				var mode_key: String = "culled"
				if mmi.visible:
					mode_key = "near_glb" if lod_tag == "near_glb" else "far_crown_proxy"
				habitat_mode_counts[mode_key] = int(habitat_mode_counts.get(mode_key, 0)) + clean_cnt
				var lod_key: String = "lod%d" % honest_lod
				habitat_export_lod_counts[lod_key] = int(habitat_export_lod_counts.get(lod_key, 0)) + clean_cnt

				var gkey: String = "hab::L%d::LOD%d::%s::%s" % [layer, honest_lod, mode_key, species_id]
				if not glb_inst_groups.has(gkey):
					glb_inst_groups[gkey] = {
						"asset_id": species_id,
						"glb_abs_path": abs_glb,
						"layer": layer,
						"lod": honest_lod,
						"habitat_mode": mode_key,
						"category": "foliage",
						"xforms": PackedFloat32Array(),
					}
				var dst: PackedFloat32Array = (glb_inst_groups[gkey] as Dictionary)["xforms"] as PackedFloat32Array
				dst.append_array(clean_xforms)
				(glb_inst_groups[gkey] as Dictionary)["xforms"] = dst

				if not species_id.is_empty():
					exported_asset_id_set[species_id] = true

				if layer == 0 or layer == 1:
					mesh_counts["habitat_tree_instances"] = int(mesh_counts["habitat_tree_instances"]) + clean_cnt
				else:
					mesh_counts["habitat_shrub_boulder_instances"] = int(mesh_counts["habitat_shrub_boulder_instances"]) + clean_cnt
			elif layer == 3 or layer == 5:
				if not mmi.visible:
					continue
				seen_hab_keys[dedup_k] = true
				var vis_cnt: int = mini(inst_cnt, mmi.multimesh.visible_instance_count if mmi.multimesh.visible_instance_count >= 0 else inst_cnt)
				if vis_cnt <= 0:
					continue
				# Export ALL visible grass/wildflower card instances honestly (stride_step = 1, zero silent dropping).
				var sub_xfs := PackedFloat32Array()
				var sub_cols := PackedFloat32Array()
				var base_tint: Color = Color(0.24, 0.39, 0.16) if layer == 3 else Color(0.84, 0.78, 0.36)
				var wxf: Transform3D = mmi.global_transform
				var kept: int = 0
				for i: int in range(vis_cnt):
					var b: int = i * 12
					var lxf := Transform3D(
						Basis(
							Vector3(packed12[b + 0], packed12[b + 1], packed12[b + 2]),
							Vector3(packed12[b + 3], packed12[b + 4], packed12[b + 5]),
							Vector3(packed12[b + 6], packed12[b + 7], packed12[b + 8])
						),
						Vector3(packed12[b + 9], packed12[b + 10], packed12[b + 11])
					)
					var gxf: Transform3D = wxf * lxf
					sub_xfs.append_array([
						gxf.basis.x.x, gxf.basis.x.y, gxf.basis.x.z,
						gxf.basis.y.x, gxf.basis.y.y, gxf.basis.y.z,
						gxf.basis.z.x, gxf.basis.z.y, gxf.basis.z.z,
						gxf.origin.x, gxf.origin.y, gxf.origin.z,
					])
					var shade: float = 0.86 + 0.24 * float((i * 73) % 17) / 16.0
					sub_cols.append_array([
						clampf(base_tint.r * shade, 0.0, 1.0),
						clampf(base_tint.g * shade, 0.0, 1.0),
						clampf(base_tint.b * shade, 0.0, 1.0),
					])
					kept += 1
				if kept > 0 and mmi.multimesh.mesh != null:
					var surfs: Array[Dictionary] = _serialize_mesh_surfaces(mmi.multimesh.mesh, mmi.material_override, null, str(mmi.name), "SeedHabitatRenderer", Transform3D.IDENTITY, false)
					if not surfs.is_empty():
						var tpi: int = 0
						for sf: Dictionary in surfs:
							var idx_d: Dictionary = sf.get("idx", {}) as Dictionary
							tpi += int(idx_d.get("count", 0)) / 3
						tri_telemetry["foliage_cards"] = int(tri_telemetry["foliage_cards"]) + tpi * kept
						mesh_counts["habitat_grass_card_instances"] = int(mesh_counts["habitat_grass_card_instances"]) + kept
						habitat_mode_counts["grass_card"] = int(habitat_mode_counts.get("grass_card", 0)) + kept
						out_multimeshes.append({
							"name": str(mmi.name),
							"tag": "foliage_card",
							"layer": layer,
							"count": kept,
							"stride_step": 1,
							"xforms": _append_f32_array(sub_xfs),
							"cols": _append_f32_array(sub_cols),
							"surfaces": surfs,
						})
		mesh_counts["habitat_species_batches"] = seen_species.size()


	func _extract_clean_habitat_xforms(
		hab_renderer: Node,
		tile_key: String,
		layer: int,
		species_id: String,
		world_xf: Transform3D,
		fallback_packed12: PackedFloat32Array
	) -> PackedFloat32Array:
		var tiles_v: Variant = hab_renderer.get("_tiles")
		if tiles_v is Dictionary and (tiles_v as Dictionary).has(tile_key):
			var rec: Dictionary = (tiles_v as Dictionary)[tile_key] as Dictionary
			var batches: Array = rec.get("batches", []) as Array
			for b_v: Variant in batches:
				if not (b_v is Dictionary):
					continue
				var b: Dictionary = b_v as Dictionary
				if int(b.get("layer", -1)) == layer and str(b.get("species_id", "")) == species_id:
					var xfs: Array = b.get("transforms", []) as Array
					if not xfs.is_empty():
						var out := PackedFloat32Array()
						out.resize(xfs.size() * 12)
						for i: int in range(xfs.size()):
							var gxf: Transform3D = world_xf * (xfs[i] as Transform3D)
							var off: int = i * 12
							out[off + 0] = gxf.basis.x.x
							out[off + 1] = gxf.basis.x.y
							out[off + 2] = gxf.basis.x.z
							out[off + 3] = gxf.basis.y.x
							out[off + 4] = gxf.basis.y.y
							out[off + 5] = gxf.basis.y.z
							out[off + 6] = gxf.basis.z.x
							out[off + 7] = gxf.basis.z.y
							out[off + 8] = gxf.basis.z.z
							out[off + 9] = gxf.origin.x
							out[off + 10] = gxf.origin.y
							out[off + 11] = gxf.origin.z
						return out
		var cnt: int = fallback_packed12.size() / 12
		var fb := PackedFloat32Array()
		fb.resize(cnt * 12)
		for i: int in range(cnt):
			var off: int = i * 12
			var lxf := Transform3D(
				Basis(
					Vector3(fallback_packed12[off + 0], fallback_packed12[off + 1], fallback_packed12[off + 2]),
					Vector3(fallback_packed12[off + 3], fallback_packed12[off + 4], fallback_packed12[off + 5]),
					Vector3(fallback_packed12[off + 6], fallback_packed12[off + 7], fallback_packed12[off + 8])
				),
				Vector3(fallback_packed12[off + 9], fallback_packed12[off + 10], fallback_packed12[off + 11])
			)
			var gxf: Transform3D = world_xf * lxf
			fb[off + 0] = gxf.basis.x.x
			fb[off + 1] = gxf.basis.x.y
			fb[off + 2] = gxf.basis.x.z
			fb[off + 3] = gxf.basis.y.x
			fb[off + 4] = gxf.basis.y.y
			fb[off + 5] = gxf.basis.y.z
			fb[off + 6] = gxf.basis.z.x
			fb[off + 7] = gxf.basis.z.y
			fb[off + 8] = gxf.basis.z.z
			fb[off + 9] = gxf.origin.x
			fb[off + 10] = gxf.origin.y
			fb[off + 11] = gxf.origin.z
		return fb


	func _collect_world_meshes(
		node: Node,
		parent_path: String,
		inside_glb: bool,
		out_list: Array[Dictionary],
		tri_telemetry: Dictionary,
		mesh_counts: Dictionary
	) -> void:
		if node == null or not is_instance_valid(node):
			return
		var nname: String = str(node.name)
		if nname in [
			"FirstPersonViewmodelRoot",
			"InstantCombatFx",
			"InteractFocusRing",
			"Player",
			"_StagingReliefTiles",
			"SeedHabitatRenderer",
		] or nname.begins_with("_RetiringHorizonRing_"):
			return
		if node is Node3D and not (node as Node3D).visible:
			return

		var node_path: String = nname if parent_path.is_empty() else ("%s/%s" % [parent_path, nname])
		var is_extracted_rotor: bool = (nname == "CatalogExtractedWaterwheelRotor")
		var is_glb_root: bool = inside_glb or (
			(not is_extracted_rotor)
			and (
				(node.has_meta("glb_path") and not str(node.get_meta("glb_path", "")).is_empty())
				or (node.has_meta("entry_id") and str(node.get_meta("hydrated_from", "")) in ["catalog", "m1_samples", "spike"])
			)
		)
		if is_glb_root:
			return

		if node is MeshInstance3D:
			var mi: MeshInstance3D = node as MeshInstance3D
			if mi.mesh != null and mi.mesh.get_surface_count() > 0:
				var rec: Dictionary = _serialize_mesh_instance(mi, node_path, tri_telemetry, mesh_counts)
				if not rec.is_empty():
					out_list.append(rec)

		for ch: Node in node.get_children():
			_collect_world_meshes(ch, node_path, false, out_list, tri_telemetry, mesh_counts)


	func _serialize_mesh_instance(
		mi: MeshInstance3D,
		node_path: String,
		tri_telemetry: Dictionary,
		mesh_counts: Dictionary
	) -> Dictionary:
		var mesh: Mesh = mi.mesh
		var xf: Transform3D = mi.global_transform
		var nname: String = str(mi.name)
		var parent_n: Node = mi.get_parent()
		var parent_name: String = str(parent_n.name) if parent_n != null else ""
		var path_lower: String = node_path.to_lower()

		var is_v5_terrain: bool = path_lower.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh"
		var is_horizon_terrain: bool = (nname == "TerrainSkirtMesh" or (path_lower.contains("horizonring") and not path_lower.contains("water")))
		var is_masonry: bool = path_lower.contains("mountaincitypatch")
		var is_water: bool = path_lower.contains("water") and not path_lower.contains("waterfall") and not path_lower.contains("waterwheel")
		var is_waterfall: bool = path_lower.contains("waterfall")

		var surfaces: Array[Dictionary] = _serialize_mesh_surfaces(mesh, mi.material_override, mi, nname, parent_name, xf, is_v5_terrain or is_horizon_terrain)
		if surfaces.is_empty():
			return {}

		var tris: int = 0
		var has_sem: bool = false
		for sf: Dictionary in surfaces:
			var idxd: Dictionary = sf.get("idx", {}) as Dictionary
			var posd: Dictionary = sf.get("pos", {}) as Dictionary
			var ic: int = int(idxd.get("count", 0))
			tris += (ic / 3) if ic > 0 else (int(posd.get("count", 0)) / 9)
			if bool(sf.get("has_semantic_channels", false)):
				has_sem = true

		var category: String = "other"
		if is_v5_terrain:
			category = "terrain"
			tri_telemetry["terrain"] = int(tri_telemetry["terrain"]) + tris
			mesh_counts["terrain_chunks"] = int(mesh_counts["terrain_chunks"]) + 1
			if has_sem:
				mesh_counts["terrain_semantic_chunks"] = int(mesh_counts["terrain_semantic_chunks"]) + 1
		elif is_horizon_terrain:
			category = "horizon"
			tri_telemetry["horizon"] = int(tri_telemetry["horizon"]) + tris
			mesh_counts["horizon_rings"] = int(mesh_counts["horizon_rings"]) + 1
		elif is_masonry:
			category = "masonry"
			tri_telemetry["masonry"] = int(tri_telemetry["masonry"]) + tris
			mesh_counts["masonry_meshes"] = int(mesh_counts["masonry_meshes"]) + 1
		elif is_water or is_waterfall:
			category = "water"
			tri_telemetry["water"] = int(tri_telemetry["water"]) + tris
		elif path_lower.contains("capitalterrace"):
			category = "capital_outer"
			tri_telemetry["capital_outer"] = int(tri_telemetry["capital_outer"]) + tris
		else:
			category = "props_arraymesh"
			tri_telemetry["props_arraymesh"] = int(tri_telemetry["props_arraymesh"]) + tris

		var tag: String = _infer_tag(nname, parent_name, path_lower)
		var ring_idx: int = int(mi.get_meta("horizon_ring_index", parent_n.get_meta("horizon_ring_index", 0) if parent_n != null else 0))

		return {
			"tag": tag,
			"category": category,
			"name": nname,
			"node_path": node_path,
			"horizon_ring_index": ring_idx,
			"xform": [
				xf.basis.x.x, xf.basis.x.y, xf.basis.x.z,
				xf.basis.y.x, xf.basis.y.y, xf.basis.y.z,
				xf.basis.z.x, xf.basis.z.y, xf.basis.z.z,
				xf.origin.x, xf.origin.y, xf.origin.z,
			],
			"surfaces": surfaces,
		}


	func _serialize_mesh_surfaces(
		mesh: Mesh,
		mat_override: Material,
		mi: MeshInstance3D,
		nname: String,
		parent_name: String,
		world_xf: Transform3D,
		export_semantic: bool
	) -> Array[Dictionary]:
		var surfaces: Array[Dictionary] = []
		for si: int in range(mesh.get_surface_count()):
			var arrays: Array = mesh.surface_get_arrays(si)
			if arrays.size() <= Mesh.ARRAY_VERTEX:
				continue
			var verts_raw: Variant = arrays[Mesh.ARRAY_VERTEX]
			if not (verts_raw is PackedVector3Array) or (verts_raw as PackedVector3Array).is_empty():
				continue
			var verts: PackedVector3Array = verts_raw as PackedVector3Array
			var pos_ref: Dictionary = _append_vec3_array(verts)

			var norms := PackedVector3Array()
			var nrm_ref: Dictionary = {"off": -1, "count": 0}
			if arrays.size() > Mesh.ARRAY_NORMAL and arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array and not (arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array).is_empty():
				norms = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array
				nrm_ref = _append_vec3_array(norms)

			var uv_ref: Dictionary = {"off": -1, "count": 0}
			if arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and not (arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array).is_empty():
				uv_ref = _append_vec2_array(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array)

			var raw_cols := PackedColorArray()
			if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray and not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty():
				raw_cols = arrays[Mesh.ARRAY_COLOR] as PackedColorArray

			var custom0_ref: Dictionary = {"off": -1, "count": 0}
			var custom1_ref: Dictionary = {"off": -1, "count": 0}
			var c0_arr := PackedFloat32Array()
			var c1_arr := PackedFloat32Array()
			var has_sem: bool = false
			if export_semantic and arrays.size() > Mesh.ARRAY_CUSTOM1:
				c0_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM0])
				c1_arr = _as_f32_custom(arrays[Mesh.ARRAY_CUSTOM1])
				if c0_arr.size() == verts.size() * 4 and c1_arr.size() == verts.size() * 4:
					custom0_ref = _append_f32_array(c0_arr)
					custom1_ref = _append_f32_array(c1_arr)
					has_sem = true

			var col4_ref: Dictionary = {"off": -1, "count": 0}
			var col_ref: Dictionary = {"off": -1, "count": 0}
			if not raw_cols.is_empty():
				if export_semantic:
					col4_ref = _append_color_rgba_array(raw_cols)
				if has_sem:
					var eval_cols: PackedColorArray = SnapshotExporter.evaluate_v5_semantic_vertex_colors(
						verts, norms, raw_cols, c0_arr, c1_arr, world_xf
					)
					col_ref = _append_color_rgb_array(eval_cols)
				else:
					col_ref = _append_color_rgb_array(raw_cols)
			elif has_sem:
				var eval_cols2: PackedColorArray = SnapshotExporter.evaluate_v5_semantic_vertex_colors(
					verts, norms, PackedColorArray(), c0_arr, c1_arr, world_xf
				)
				col_ref = _append_color_rgb_array(eval_cols2)
				col4_ref = _append_color_rgba_array(eval_cols2)

			var idx_ref: Dictionary = {"off": -1, "count": 0}
			if arrays.size() > Mesh.ARRAY_INDEX and arrays[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrays[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
				idx_ref = _append_u32_array(arrays[Mesh.ARRAY_INDEX] as PackedInt32Array)

			var mat_res: Material = mat_override
			if mat_res == null and mi != null:
				mat_res = mi.get_surface_override_material(si)
			if mat_res == null:
				mat_res = mesh.surface_get_material(si)

			if col_ref["count"] == 0 and arrays.size() > Mesh.ARRAY_TEX_UV and arrays[Mesh.ARRAY_TEX_UV] is PackedVector2Array and mat_res != null:
				var baked_cols: PackedColorArray = _bake_uv_albedo_colors(arrays[Mesh.ARRAY_TEX_UV] as PackedVector2Array, mat_res)
				if not baked_cols.is_empty():
					col_ref = _append_color_rgb_array(baked_cols)

			var mat_hint: Dictionary = _extract_material_hint(mat_res, nname, parent_name, col_ref["count"] > 0, has_sem)
			surfaces.append({
				"pos": pos_ref,
				"nrm": nrm_ref,
				"uv": uv_ref,
				"col": col_ref,
				"col4": col4_ref,
				"custom0": custom0_ref,
				"custom1": custom1_ref,
				"idx": idx_ref,
				"has_semantic_channels": has_sem,
				"mat": mat_hint,
			})
		return surfaces


	func _as_f32_custom(v: Variant) -> PackedFloat32Array:
		if v is PackedFloat32Array:
			return v as PackedFloat32Array
		if v is PackedByteArray:
			var pb: PackedByteArray = v as PackedByteArray
			if pb.size() >= 16 and (pb.size() % 4) == 0:
				return pb.to_float32_array()
		return PackedFloat32Array()


	func _infer_tag(nname: String, parent_name: String, path_lower: String) -> String:
		var s: String = (nname + " " + parent_name + " " + path_lower).to_lower()
		if s.contains("paddlewheel") or s.contains("waterwheel") or s.contains("trough") or s.contains("bucket"):
			if s.contains("waterdisc") or s.contains("watersurface"):
				return "water"
			return "prop"
		if s.contains("waterfall"):
			return "waterfall"
		if s.contains("horizonbaywater") or s.contains("harborbaywater") or s.contains("outersea") or s.contains("watersurface") or s.contains("canalwater"):
			return "water"
		if s.contains("horizonring") or nname == "TerrainSkirtMesh":
			return "horizon"
		if s.contains("proceduralterrainchunks") or nname == "VoxelSurfaceMesh":
			return "terrain"
		if s.contains("mountaincitypatch") or s.contains("plinth") or s.contains("retaining") or s.contains("climbingstreet") or s.contains("vaultedbridge"):
			return "masonry"
		if s.contains("cobble") or s.contains("terrace") or s.contains("flume") or s.contains("balustrade") or s.contains("buttress") or s.contains("apron") or s.contains("sluicearchway"):
			return "capital"
		return "prop"


	func _extract_material_hint(mat: Material, nname: String, parent_name: String, has_vcol: bool, has_sem: bool) -> Dictionary:
		var out: Dictionary = {
			"color": [0.68, 0.66, 0.62, 1.0],
			"use_vcol": has_vcol,
			"translucent": false,
			"double_sided": false,
			"roughness": 0.82,
			"metalness": 0.04,
		}
		var low: String = (nname + " " + parent_name).to_lower()
		if mat is ShaderMaterial:
			var sm: ShaderMaterial = mat as ShaderMaterial
			var spath: String = sm.shader.resource_path.to_lower() if sm.shader != null else ""
			var scode: String = sm.shader.code if sm.shader != null else ""
			if spath.contains("waterfall"):
				out["shaderKind"] = "waterfall"
				out["translucent"] = true
				out["double_sided"] = true
			elif spath.contains("water"):
				out["shaderKind"] = "water"
				out["translucent"] = true
				out["double_sided"] = true
			elif spath.contains("cobble"):
				out["shaderKind"] = "cobble"
				out["matId"] = 2 if (low.contains("street") or low.contains("stair") or low.contains("terrace")) else 3
				out["role"] = 0.25 if (low.contains("street") or low.contains("stair")) else 0.0
			elif scode.contains("seed_horizon_aerial") or nname == "TerrainSkirtMesh":
				out["shaderKind"] = "horizon_v5"
				out["use_vcol"] = true
			elif spath.contains("terrain") or has_sem:
				out["shaderKind"] = "terrain_v5" if has_sem else "terrain"
				out["use_vcol"] = true
			elif spath.contains("flora"):
				out["shaderKind"] = "foliage_card"
				out["double_sided"] = true
		elif mat is StandardMaterial3D:
			var sm2: StandardMaterial3D = mat as StandardMaterial3D
			out["color"] = [sm2.albedo_color.r, sm2.albedo_color.g, sm2.albedo_color.b, sm2.albedo_color.a]
			out["use_vcol"] = sm2.vertex_color_use_as_albedo and has_vcol
			out["roughness"] = sm2.roughness
			out["metalness"] = sm2.metallic
			out["translucent"] = sm2.transparency != BaseMaterial3D.TRANSPARENCY_DISABLED
			out["alpha"] = sm2.albedo_color.a
			out["double_sided"] = sm2.cull_mode == BaseMaterial3D.CULL_DISABLED
			if sm2.emission_enabled:
				out["emission"] = [
					sm2.emission.r * sm2.emission_energy_multiplier,
					sm2.emission.g * sm2.emission_energy_multiplier,
					sm2.emission.b * sm2.emission_energy_multiplier,
				]
		if nname == "CatalogPaddleWheelMesh":
			out["color"] = [1.0, 1.0, 1.0, 1.0]
			out["use_vcol"] = has_vcol
			out["double_sided"] = true
			out["roughness"] = 0.78
			out["metalness"] = 0.08
		return out


	func _extract_aerial_uniforms() -> Dictionary:
		var out: Dictionary = {
			"aerial_fog_enabled": true,
			"aerial_beta0": 0.00038,
			"aerial_scale_height_m": 320.0,
			"aerial_near_start_m": 180.0,
			"aerial_sun_dir": [0.46, 0.44, -0.77],
			"aerial_air_color": [0.60, 0.74, 0.89],
			"aerial_sun_inscatter_color": [0.99, 0.84, 0.62],
		}
		var ts: Node = _world.get("_terrain_streamer") as Node
		var hz: Node = _resolve_horizon_node(ts)
		if hz != null and is_instance_valid(hz) and hz.has_method("get_aerial_material"):
			var mat_v: Variant = hz.call("get_aerial_material")
			if mat_v is ShaderMaterial:
				var sm: ShaderMaterial = mat_v as ShaderMaterial
				for k: String in ["aerial_fog_enabled", "aerial_beta0", "aerial_scale_height_m", "aerial_near_start_m", "aerial_sun_dir", "aerial_air_color", "aerial_sun_inscatter_color"]:
					var val: Variant = sm.get_shader_parameter(k)
					if val is Vector3:
						var v3: Vector3 = val as Vector3
						out[k] = [v3.x, v3.y, v3.z]
					elif val is Color:
						var c: Color = val as Color
						out[k] = [c.r, c.g, c.b]
					elif val != null:
						out[k] = val
		return out


	func _resolve_horizon_node(ts: Node) -> Node:
		var hz: Node = _world.get("_v5_horizon") as Node
		if hz != null and is_instance_valid(hz):
			return hz
		if ts != null and is_instance_valid(ts):
			var tshz: Variant = ts.get("_v5_horizon_node")
			if tshz is Node and is_instance_valid(tshz):
				return tshz as Node
		return _find_node_by_name(_world, "HorizonV5Controller")


	func _find_active_camera(root_node: Node, player_node: Node) -> Camera3D:
		if player_node != null and is_instance_valid(player_node):
			var pcam: Variant = player_node.get("camera")
			if pcam is Camera3D and is_instance_valid(pcam):
				return pcam as Camera3D
			var nested: Node = player_node.get_node_or_null("SpringArm3D/Camera3D")
			if nested is Camera3D:
				return nested as Camera3D
		var stack: Array[Node] = [root_node]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if cur is Camera3D:
				return cur as Camera3D
			for ch: Node in cur.get_children():
				stack.append(ch)
		return null


	func _find_node_by_name(root_n: Node, target: String) -> Node:
		var stack: Array[Node] = [root_n]
		while not stack.is_empty():
			var cur: Node = stack.pop_back()
			if str(cur.name) == target:
				return cur
			for ch: Node in cur.get_children():
				stack.append(ch)
		return null


	func _write_text_file(abs_path: String, text: String) -> bool:
		var f: FileAccess = FileAccess.open(abs_path, FileAccess.WRITE)
		if f == null:
			return false
		f.store_string(text)
		f.flush()
		f.close()
		return true


	func _write_bytes_file(abs_path: String, data: PackedByteArray) -> bool:
		var f: FileAccess = FileAccess.open(abs_path, FileAccess.WRITE)
		if f == null:
			return false
		f.store_buffer(data)
		f.flush()
		f.close()
		return true


	func _parse_vec3(v: Variant, fallback: Vector3) -> Vector3:
		if v is Vector3:
			return v as Vector3
		if v is Array and (v as Array).size() >= 3:
			var a: Array = v as Array
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
		return fallback


	func _vec3_arr(v: Vector3) -> Array[float]:
		return [_r4(v.x), _r4(v.y), _r4(v.z)]


	func _r4(val: float) -> float:
		return snappedf(val, 0.0001)


	func _align4() -> void:
		var rem: int = _bin_bytes.size() % 4
		if rem != 0:
			for _i: int in range(4 - rem):
				_bin_bytes.append(0)


	func _append_f32_array(arr: PackedFloat32Array) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		_bin_bytes.append_array(arr.to_byte_array())
		return {"off": off, "count": arr.size()}


	func _append_vec3_array(arr: PackedVector3Array) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		var f32 := PackedFloat32Array()
		f32.resize(arr.size() * 3)
		for i: int in range(arr.size()):
			var v: Vector3 = arr[i]
			f32[i * 3 + 0] = v.x
			f32[i * 3 + 1] = v.y
			f32[i * 3 + 2] = v.z
		_bin_bytes.append_array(f32.to_byte_array())
		return {"off": off, "count": f32.size()}


	func _append_vec2_array(arr: PackedVector2Array) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		var f32 := PackedFloat32Array()
		f32.resize(arr.size() * 2)
		for i: int in range(arr.size()):
			var v: Vector2 = arr[i]
			f32[i * 2 + 0] = v.x
			f32[i * 2 + 1] = v.y
		_bin_bytes.append_array(f32.to_byte_array())
		return {"off": off, "count": f32.size()}


	func _append_color_rgb_array(arr: PackedColorArray) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		var f32 := PackedFloat32Array()
		f32.resize(arr.size() * 3)
		for i: int in range(arr.size()):
			var c: Color = arr[i]
			f32[i * 3 + 0] = c.r
			f32[i * 3 + 1] = c.g
			f32[i * 3 + 2] = c.b
		_bin_bytes.append_array(f32.to_byte_array())
		return {"off": off, "count": f32.size()}


	func _append_color_rgba_array(arr: PackedColorArray) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		var f32 := PackedFloat32Array()
		f32.resize(arr.size() * 4)
		for i: int in range(arr.size()):
			var c: Color = arr[i]
			f32[i * 4 + 0] = c.r
			f32[i * 4 + 1] = c.g
			f32[i * 4 + 2] = c.b
			f32[i * 4 + 3] = c.a
		_bin_bytes.append_array(f32.to_byte_array())
		return {"off": off, "count": f32.size()}


	func _append_u32_array(arr: PackedInt32Array) -> Dictionary:
		_align4()
		var off: int = _bin_bytes.size()
		_bin_bytes.append_array(arr.to_byte_array())
		return {"off": off, "count": arr.size()}


	func _bake_uv_albedo_colors(uvs: PackedVector2Array, mat_res: Material) -> PackedColorArray:
		var tex: Texture2D = null
		if mat_res is BaseMaterial3D:
			tex = (mat_res as BaseMaterial3D).albedo_texture
		elif mat_res is ShaderMaterial:
			var sm: ShaderMaterial = mat_res as ShaderMaterial
			for param_name: String in ["albedo_ao_tex", "albedo_tex", "texture_albedo", "albedo_texture"]:
				var v: Variant = sm.get_shader_parameter(param_name)
				if v is Texture2D:
					tex = v as Texture2D
					break
		if tex == null:
			return PackedColorArray()
		var img: Image = tex.get_image()
		if img == null or img.is_empty():
			return PackedColorArray()
		var w: int = img.get_width()
		var h: int = img.get_height()
		if w <= 0 or h <= 0:
			return PackedColorArray()
		var cols := PackedColorArray()
		cols.resize(uvs.size())
		for i: int in range(uvs.size()):
			var u: float = clampf(fposmod(uvs[i].x, 1.0), 0.0, 0.9999)
			var v: float = clampf(fposmod(uvs[i].y, 1.0), 0.0, 0.9999)
			var px: int = clampi(int(floor(u * float(w))), 0, w - 1)
			var py: int = clampi(int(floor(v * float(h))), 0, h - 1)
			var c: Color = img.get_pixel(px, py)
			var ao: float = lerpf(1.0, clampf(c.a, 0.35, 1.0), 0.55)
			cols[i] = Color(c.r * ao, c.g * ao, c.b * ao, 1.0)
		return cols
