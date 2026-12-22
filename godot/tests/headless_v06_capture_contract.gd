extends SceneTree

## Strictly Headless WP-060-A Per-Camera Streaming & Snapshot Capture Contract Test.
##
## Verifies:
##   1. Unified canonical `res://data/relief_camera_probes.json` registry covering
##      H1, H2, H3 (single canonical pose eliminating the 54 m drift), Market, and V1-V7,
##      with explicit `stream_focus_pos`, `pos`, `look_at`, `fov_deg`, `far_m`,
##      `expected_tier`, `purpose`, and `>= 1.5 m` eye clearance above live ground.
##   2. Independent per-camera streaming capture for H1, H2, H3, and Market via
##      `export_camera_snapshot(world, camera_id, quality, seed, out_dir)` emitting
##      `scratch/v06_scene_snapshots/<camera_id>/{snapshot.json, world_dump.json, world_dump.bin, capture_provenance.json}`.
##   3. Strict assertions per camera:
##      - `focus_drift_m <= 0.1` across terrain streamer, habitat renderer, district streamer, Horizon, and Camera3D,
##      - `relocated_buildings == 0` and `missing_assets == 0`,
##      - Real near-field LOD0/1 terrain chunks around EVERY camera (specifically H3 NEVER degrades to 4 m LOD3),
##      - Active habitat tiles around EVERY camera including H3 and Market,
##      - Non-empty valid `snapshot.json`, `world_dump.json`, `world_dump.bin`, and full provenance JSON,
##      - Clean teardown with 0 script errors and 0 orphan leaks.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/headless_v06_capture_contract.gd

const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"
const PROBES_JSON_PATH: String = "res://data/relief_camera_probes.json"
const SnapshotCapture = preload("res://tests/headless_export_v05_snapshot.gd")

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "Ultra"
const REQUIRED_REGISTRY_CAMERAS: Array[String] = ["H1", "H2", "H3", "Market", "V1", "V2", "V3", "V4", "V5", "V6", "V7"]
const CAPTURE_CAMERAS: Array[String] = ["H1", "H2", "H3", "Market"]
const REQUIRED_PROVENANCE_KEYS: Array[String] = [
	"camera_id",
	"stream_focus_pos",
	"actual_focus_pos",
	"focus_drift_m",
	"camera_pos",
	"look_at",
	"fov_deg",
	"far_m",
	"active_terrain_lods",
	"active_habitat_lods",
	"sun_dir",
	"lighting_frame",
	"exported_asset_ids",
	"relocated_buildings",
	"missing_assets",
]

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0
var _world: Node = null
var _per_cam_summary: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_v06_capture_contract: " + msg)


func _process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_validate_registry_and_boot()
			if _world == null:
				_phase = 3
			else:
				_phase = 1
				_wait_frames = 2
		1:
			_phase_1_capture_and_verify_all_cameras()
			_phase = 2
			_wait_frames = 3
		2:
			_phase_2_verify_zero_leaks_and_report()
			_phase = 3
		3:
			quit(0 if _failures.is_empty() else 1)
			_phase = 4
	return false


func _phase_0_validate_registry_and_boot() -> void:
	var disp: String = DisplayServer.get_name().to_lower()
	_check(disp == "headless", "Must run strictly --headless (got '%s')" % disp)
	_check(
		ClassDB.class_exists(&"SeedWorldGenNode") and ClassDB.class_exists(&"SeedRuntimeNode"),
		"Compiled Rust GDExtension (SeedWorldGenNode/SeedRuntimeNode) present"
	)

	# 1. Validate canonical camera probe registry
	var raw_probes_text: String = FileAccess.get_file_as_string(PROBES_JSON_PATH)
	_check(not raw_probes_text.contains(" \u00b7 "), "relief_camera_probes.json contains zero space-middot sequences")

	var reg: Dictionary = SnapshotCapture.load_camera_registry(PROBES_JSON_PATH)
	_check(bool(reg.get("ok", false)), "Loaded canonical camera probe registry cleanly (err=%s)" % str(reg.get("error", "")))
	var by_id: Dictionary = reg.get("cameras_by_id", {}) as Dictionary
	var dupes: Array = reg.get("duplicate_ids", []) as Array
	_check(dupes.is_empty(), "Zero duplicate camera IDs in canonical registry (dupes=%s)" % str(dupes))
	_check(by_id.size() >= REQUIRED_REGISTRY_CAMERAS.size(), "Registry has >= %d canonical cameras (got %d)" % [REQUIRED_REGISTRY_CAMERAS.size(), by_id.size()])

	for cid: String in REQUIRED_REGISTRY_CAMERAS:
		_check(by_id.has(cid), "Canonical camera present in registry: %s" % cid)
		if not by_id.has(cid):
			continue
		var c: Dictionary = by_id[cid] as Dictionary
		for req_k: String in ["stream_focus_pos", "pos", "look_at", "fov_deg", "far_m", "expected_tier", "purpose"]:
			_check(c.has(req_k), "Camera %s has explicit field '%s'" % [cid, req_k])
		var pos_a: Array = c.get("pos", []) as Array
		var focus_a: Array = c.get("stream_focus_pos", []) as Array
		var look_a: Array = c.get("look_at", []) as Array
		_check(pos_a.size() == 3 and focus_a.size() == 3 and look_a.size() == 3, "Camera %s pos/stream_focus_pos/look_at are 3D vectors" % cid)
		_check(float(c.get("fov_deg", 0.0)) >= 40.0 and float(c.get("fov_deg", 0.0)) <= 100.0, "Camera %s fov_deg valid (got %.2f)" % [cid, float(c.get("fov_deg", 0.0))])
		_check(float(c.get("far_m", 0.0)) >= 1500.0, "Camera %s far_m >= 1500m (got %.1f)" % [cid, float(c.get("far_m", 0.0))])
		_check(not str(c.get("purpose", "")).strip_edges().is_empty(), "Camera %s has non-empty purpose" % cid)
		_check(float(c.get("verified_eye_clearance_m", 0.0)) >= 1.5, "Camera %s verified_eye_clearance_m >= 1.5m (got %.2f)" % [cid, float(c.get("verified_eye_clearance_m", 0.0))])

	# Confirm single canonical H3 coordinate (-184, 60.12, -584) eliminating old 54 m drift
	if by_id.has("H3"):
		var h3c: Dictionary = by_id["H3"] as Dictionary
		var h3p: Array = h3c.get("pos", [0.0, 0.0, 0.0]) as Array
		var h3_v := Vector3(float(h3p[0]), float(h3p[1]), float(h3p[2]))
		_check(h3_v.distance_to(Vector3(-184.0, 60.12, -584.0)) <= 0.01, "H3 locked to single canonical pose (-184, 60.12, -584), got %s" % str(h3_v))

	if not _failures.is_empty():
		return

	# 2. Record orphan baseline BEFORE instantiating SeedWorldMain
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Loaded %s" % WORLD_SCENE_PATH)
	if packed == null:
		return

	_world = packed.instantiate()
	_check(_world != null, "Instantiated SeedWorldMain")
	if _world == null:
		return

	_world.call("configure_launch", {
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
		"selected_character_id": "race_morningstar_human",
		"generator_version": 5,
	})
	root.add_child(_world)

	var v5_st: Dictionary = _world.call("get_v5_relief_status") as Dictionary
	_check(int(v5_st.get("generatorVersion", 0)) == 5 and bool(v5_st.get("v5_relief_active", false)), "SeedWorldMain active in generatorVersion=5 relief mode")

	# Drive real authoritative Rust Hydro-Mill state before capture
	_world.call("mill_accept_contract")
	_world.call("set_sluice_open", true)
	for _i: int in range(20):
		_world.call("mill_step_authoritative", 0.1)
	_world.call("mill_scoop_water", 6.0)
	_world.call("mill_pour_trough", 6.0)
	_world.call("mill_scoop_water", 6.0)

	_world.set_process(false)
	_world.set_physics_process(false)


func _phase_1_capture_and_verify_all_cameras() -> void:
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var out_root: String = godot_abs.get_base_dir().path_join("scratch/v06_scene_snapshots")
	var ts: Node = _world.get("_terrain_streamer") as Node

	for cid: String in CAPTURE_CAMERAS:
		var out_dir: String = out_root.path_join(cid)
		var res: Dictionary = SnapshotCapture.export_camera_snapshot(_world, cid, QUALITY_TIER, WORLD_SEED, out_dir)
		_check(bool(res.get("ok", false)), "[%s] export_camera_snapshot succeeded (err=%s)" % [cid, str(res.get("error", ""))])
		if not bool(res.get("ok", false)):
			continue

		var snap_path: String = str(res.get("snapshot_path", ""))
		var dump_json_path: String = str(res.get("world_dump_json_path", ""))
		var dump_bin_path: String = str(res.get("world_dump_bin_path", ""))
		var prov_path: String = str(res.get("capture_provenance_path", ""))

		_check(FileAccess.file_exists(snap_path) and _file_size(snap_path) > 1024, "[%s] non-empty snapshot.json emitted (%d bytes)" % [cid, _file_size(snap_path)])
		_check(FileAccess.file_exists(dump_json_path) and _file_size(dump_json_path) > 1024, "[%s] non-empty world_dump.json emitted (%d bytes)" % [cid, _file_size(dump_json_path)])
		_check(FileAccess.file_exists(dump_bin_path) and _file_size(dump_bin_path) > 1024, "[%s] non-empty world_dump.bin emitted (%d bytes)" % [cid, _file_size(dump_bin_path)])
		_check(FileAccess.file_exists(prov_path) and _file_size(prov_path) > 256, "[%s] non-empty capture_provenance.json emitted (%d bytes)" % [cid, _file_size(prov_path)])

		# Verify JSON round-trip of emitted files
		var snap_disk: Variant = JSON.parse_string(FileAccess.get_file_as_string(snap_path))
		var dump_disk: Variant = JSON.parse_string(FileAccess.get_file_as_string(dump_json_path))
		var prov_disk: Variant = JSON.parse_string(FileAccess.get_file_as_string(prov_path))
		_check(snap_disk is Dictionary and bool((snap_disk as Dictionary).get("ok", false)), "[%s] snapshot.json parses cleanly with ok=true" % cid)
		_check(dump_disk is Dictionary and not ((dump_disk as Dictionary).get("array_meshes", []) as Array).is_empty(), "[%s] world_dump.json parses cleanly with real array_meshes" % cid)
		_check(prov_disk is Dictionary, "[%s] capture_provenance.json parses cleanly" % cid)
		if not (prov_disk is Dictionary):
			continue

		var prov: Dictionary = prov_disk as Dictionary
		for rk: String in REQUIRED_PROVENANCE_KEYS:
			_check(prov.has(rk), "[%s] capture_provenance includes '%s'" % [cid, rk])
		_check(str(prov.get("camera_id", "")) == cid, "[%s] provenance camera_id matches" % cid)

		# Verify focus drift <= 0.1 m across ALL streaming subsystems
		var drift_m: float = float(prov.get("focus_drift_m", 999.0))
		_check(drift_m <= 0.1, "[%s] focus_drift_m <= 0.1 m (got %.4f m)" % [cid, drift_m])
		var sub_audit: Dictionary = prov.get("subsystem_focus_audit", {}) as Dictionary
		for sub_name_v: Variant in sub_audit.keys():
			var sd: Dictionary = sub_audit[sub_name_v] as Dictionary
			var sd_m: float = float(sd.get("drift_m", 999.0))
			_check(sd_m <= 0.1, "[%s] subsystem '%s' focus drift <= 0.1 m (got %.4f m)" % [cid, str(sub_name_v), sd_m])

		# Verify live ground clearance >= 1.5 m at this camera pose
		if ts != null and is_instance_valid(ts) and ts.has_method("sample_support_v5"):
			var cp_a: Array = prov.get("camera_pos", [0.0, 0.0, 0.0]) as Array
			var cpos := Vector3(float(cp_a[0]), float(cp_a[1]), float(cp_a[2]))
			var sup: Dictionary = ts.call("sample_support_v5", Vector3(cpos.x, cpos.y + 4.0, cpos.z), 48.0, 0.5) as Dictionary
			if bool(sup.get("found", false)):
				var gy: float = float(sup.get("y_m", 0.0))
				var clr: float = cpos.y - gy
				_check(clr >= 1.5, "[%s] live eye clearance >= 1.5 m above v0.5/v0.6 ground (cam_y=%.2f, ground_y=%.2f, clr=%.2f m)" % [cid, cpos.y, gy, clr])

		# Verify 0 relocated buildings & 0 missing assets
		var reloc: int = int(prov.get("relocated_buildings", -1))
		var missing: int = int(prov.get("missing_assets", -1))
		_check(reloc == 0, "[%s] relocated_buildings == 0 (got %d, details=%s)" % [cid, reloc, str(prov.get("relocated_building_details", []))])
		_check(missing == 0, "[%s] missing_assets == 0 (got %d, details=%s)" % [cid, missing, str(prov.get("missing_asset_details", []))])

		# Verify terrain near-field LOD0/1 chunks settled around THIS camera (NEVER 4 m LOD3!)
		var tlods: Dictionary = prov.get("active_terrain_lods", {}) as Dictionary
		var uf_lod: int = int(tlods.get("underfoot_lod", 99))
		var near_01: int = int(tlods.get("near_field_lod01_count", 0))
		var near_coarse: int = int(tlods.get("near_field_coarse_count", 99))
		var near_max: int = int(tlods.get("near_field_max_lod", 99))
		_check(uf_lod >= 0 and uf_lod <= 1, "[%s] underfoot terrain chunk is LOD0/1, NOT 4 m chunky LOD3 (got LOD%d)" % [cid, uf_lod])
		_check(near_01 >= 9, "[%s] near-field LOD0/1 terrain chunks >= 9 around camera (got %d)" % [cid, near_01])
		_check(near_coarse == 0 and near_max <= 1, "[%s] zero coarse LOD2/3 terrain chunks inside near ring (coarse=%d, max_lod=%d)" % [cid, near_coarse, near_max])
		_check(int(tlods.get("horizon_ring_count", 0)) == 3 and int(tlods.get("horizon_triangles", 0)) > 10000, "[%s] 3 Horizon rings rebuilt around camera (rings=%d, tris=%d)" % [cid, int(tlods.get("horizon_ring_count", 0)), int(tlods.get("horizon_triangles", 0))])

		# Verify active habitat tiles around THIS camera & honest non-forced-LOD2 reporting
		var hlods: Dictionary = prov.get("active_habitat_lods", {}) as Dictionary
		var h_total: int = int(hlods.get("tile_count", 0))
		var h_near: int = int(hlods.get("tiles_near_camera_count", 0))
		var h_by_lod: Dictionary = hlods.get("by_export_lod", {}) as Dictionary
		_check(h_total > 0 and h_total <= 55 and h_near > 0, "[%s] clean isolated active habitat tiles around camera (total=%d <= 55, near_96m=%d)" % [cid, h_total, h_near])
		var near_lod01_hab: int = int(h_by_lod.get("lod0", 0)) + int(h_by_lod.get("lod1", 0))
		_check(near_lod01_hab > 0, "[%s] near habitat instances are NOT silently forced to LOD2 (lod0=%d, lod1=%d, lod2=%d)" % [cid, int(h_by_lod.get("lod0", 0)), int(h_by_lod.get("lod1", 0)), int(h_by_lod.get("lod2", 0))])

		# Verify lighting_frame, sun_dir, effective materials, and exported_asset_ids
		var sdir_a: Array = prov.get("sun_dir", []) as Array
		_check(sdir_a.size() == 3, "[%s] sun_dir is a 3D vector" % cid)
		if sdir_a.size() == 3:
			var sdir_len: float = Vector3(float(sdir_a[0]), float(sdir_a[1]), float(sdir_a[2])).length()
			_check(absf(sdir_len - 1.0) <= 0.05, "[%s] sun_dir normalized (len=%.4f)" % [cid, sdir_len])
		var lframe: Dictionary = prov.get("lighting_frame", {}) as Dictionary
		var eff_mat: Dictionary = lframe.get("effective_materials", {}) as Dictionary
		_check(lframe.has("sun_energy") and lframe.has("aerial_uniforms") and not (eff_mat.get("material_coverage", {}) as Dictionary).is_empty(), "[%s] lighting_frame carries sun, aerial, and non-empty material_coverage" % cid)
		var aids: Array = prov.get("exported_asset_ids", []) as Array
		_check(aids.size() >= 25, "[%s] exported_asset_ids populated with real catalog assets (got %d)" % [cid, aids.size()])

		_per_cam_summary[cid] = {
			"focus": prov.get("actual_focus_pos", []),
			"drift_m": drift_m,
			"underfoot_lod": uf_lod,
			"near_lod01": near_01,
			"near_coarse": near_coarse,
			"hab_total": h_total,
			"hab_near": h_near,
			"hab_lod0": int(h_by_lod.get("lod0", 0)),
			"hab_lod1": int(h_by_lod.get("lod1", 0)),
			"hab_lod2": int(h_by_lod.get("lod2", 0)),
			"assets": aids.size(),
			"reloc": reloc,
			"missing": missing,
			"bin_mb": snappedf(float(_file_size(dump_bin_path)) / (1024.0 * 1024.0), 0.01),
		}

	# Cross-camera independence assertions (proving single PILOT_CENTER is dead!)
	if _per_cam_summary.has("H1") and _per_cam_summary.has("H3"):
		var f1: Array = (_per_cam_summary["H1"] as Dictionary).get("focus", [0, 0, 0]) as Array
		var f3: Array = (_per_cam_summary["H3"] as Dictionary).get("focus", [0, 0, 0]) as Array
		var sep_m: float = Vector3(float(f1[0]), float(f1[1]), float(f1[2])).distance_to(Vector3(float(f3[0]), float(f3[1]), float(f3[2])))
		_check(sep_m >= 150.0, "H1 and H3 streamed independently at distinct focus centers (sep=%.2f m >= 150 m)" % sep_m)

	if _per_cam_summary.has("H3"):
		var h3s: Dictionary = _per_cam_summary["H3"] as Dictionary
		_check(int(h3s.get("underfoot_lod", 99)) <= 1 and int(h3s.get("near_lod01", 0)) >= 12 and int(h3s.get("hab_near", 0)) >= 5, "H3 has true near-field LOD0/1 terrain AND dense active habitat around H3 (uf=LOD%d, near01=%d, hab_near=%d)" % [int(h3s.get("underfoot_lod", -1)), int(h3s.get("near_lod01", 0)), int(h3s.get("hab_near", 0))])

	# Clean teardown of SeedWorldMain
	if _world != null and is_instance_valid(_world):
		_world.call("cleanup")
		if _world.get_parent() == root:
			root.remove_child(_world)
		_world.free()
		_world = null


func _phase_2_verify_zero_leaks_and_report() -> void:
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, orphans_after - _baseline_orphans)
	var root_children_after: int = root.get_child_count()
	_check(leaked_orphans == 0, "Zero orphan node leaks after 4-camera streaming capture & teardown (before=%d after=%d leaked=%d)" % [_baseline_orphans, orphans_after, leaked_orphans])
	_check(root_children_after == _baseline_root_children, "Zero lingering root children (before=%d after=%d)" % [_baseline_root_children, root_children_after])

	print("=== WP-060-A PER-CAMERA CAPTURE TELEMETRY ===")
	for cid: String in CAPTURE_CAMERAS:
		if _per_cam_summary.has(cid):
			var s: Dictionary = _per_cam_summary[cid] as Dictionary
			print("CAM %-6s focus=%s drift=%.4fm uf=LOD%d near01=%d coarse=%d hab=%d(near=%d,L0=%d,L1=%d,L2=%d) assets=%d reloc=%d missing=%d bin=%.2fMB" % [
				cid,
				str(s["focus"]),
				float(s["drift_m"]),
				int(s["underfoot_lod"]),
				int(s["near_lod01"]),
				int(s["near_coarse"]),
				int(s["hab_total"]),
				int(s["hab_near"]),
				int(s["hab_lod0"]),
				int(s["hab_lod1"]),
				int(s["hab_lod2"]),
				int(s["assets"]),
				int(s["reloc"]),
				int(s["missing"]),
				float(s["bin_mb"]),
			])

	if _failures.is_empty():
		print("PASS headless_v06_capture_contract checks=%d failures=0 orphans=0" % _checks)
	else:
		printerr("FAIL headless_v06_capture_contract checks=%d failures=%d orphans=%d" % [_checks, _failures.size(), leaked_orphans])


func _file_size(abs_path: String) -> int:
	var f: FileAccess = FileAccess.open(abs_path, FileAccess.READ)
	if f == null:
		return 0
	var sz: int = f.get_length()
	f.close()
	return sz
