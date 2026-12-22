extends SceneTree

## Strictly Headless Per-Camera Independent Streaming Snapshot & World Dump Exporter (WP-070-E).
##
## Thin CLI and static library wrapper wired directly through `SeedSceneSnapshotExporter`
## (`res://scripts/seed_scene_snapshot_exporter.gd`).
##
## Every camera (`H1`, `H2`, `H3`, `Market`, `V1`-`V7`) is resolved from the single canonical
## `res://data/relief_camera_probes.json` registry, settles streaming & v6/v7 refinement around
## that camera's `stream_focus_pos` via `request_visual_focus()` / `pump_visual_work()` /
## `get_visual_readiness()` + `stream_relief_v6_around()`, and exports honest per-camera v0.7
## fidelity evidence into:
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

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "Ultra"
const DEFAULT_V06_CAMERAS: Array[String] = ["H1", "H2", "H3", "Market"]

var _phase: int = 0
var _frames: int = 0
var _world: Node = null
var _cli_cfg: Dictionary = {}
var _exit_code: int = 0


# ==============================================================================
# Public Static Contract API (Delegated Directly to SeedSceneSnapshotExporter)
# ==============================================================================

static func load_camera_registry(probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	return SnapshotExporter.load_camera_registry(probes_path)


static func get_camera_spec(camera_id: String, probes_path: String = DEFAULT_CAMERA_PROBES_PATH) -> Dictionary:
	return SnapshotExporter.get_camera_spec(camera_id, probes_path)


static func default_v06_camera_out_dir(camera_id: String) -> String:
	return SnapshotExporter.default_v06_camera_out_dir(camera_id)


static func export_camera_snapshot(
	world: Node,
	camera_id: String,
	quality: String = QUALITY_TIER,
	seed: int = WORLD_SEED,
	out_dir: String = "",
	opts: Dictionary = {}
) -> Dictionary:
	return SnapshotExporter.export_camera_snapshot(world, camera_id, quality, seed, out_dir, opts)


static func export_world_dump(root_node: Node, opts: Dictionary = {}) -> Dictionary:
	return SnapshotExporter.export_world_dump(root_node, opts)


# ==============================================================================
# Standalone CLI SceneTree Entrypoint (Per-Camera v0.7/v0.6 + Legacy Single-Shot)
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

	print("[V07-EXPORT] Booted live SeedWorldMain generatorVersion=5 quality=%s seed=%d digest=%s" % [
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
		var opts: Dictionary = {"write_legacy_aliases": (mode == "legacy")}
		var res: Dictionary = SnapshotExporter.export_camera_snapshot(_world, cid, qtier, wseed, target_dir, opts)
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
