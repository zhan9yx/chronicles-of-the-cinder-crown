extends SceneTree

## Headless Acceptance Test for WP-070-N:
## Vegetation Tiers, 5-Band Canopy Continuity, Grass Grounding, Exclusion Masks & Wind Shader.
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v07_canopy_transition.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const FLORA_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"

const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const HABITAT_RENDERER_SCRIPT: Script = preload("res://scripts/seed_habitat_renderer.gd")
const SNAPSHOT_EXPORTER_SCRIPT: Script = preload("res://scripts/seed_scene_snapshot_exporter.gd")

const TEST_SEED: int = 20261222
const TILE_SIZE_M: float = 32.0
const MAX_ADJACENT_CROWN_WIDTH_DELTA: float = 0.12
const MAX_ADJACENT_COLOR_DELTA: float = 0.12

const LAYER_CANOPY_TREE: int = 0
const LAYER_SAPLING: int = 1
const LAYER_SHRUB: int = 2
const LAYER_GRASS_CLUMP: int = 3
const LAYER_BOULDER: int = 4
const LAYER_WILDFLOWER: int = 5

const LOD_0: int = 0
const LOD_1: int = 1
const LOD_2: int = 2
const LOD_CROWN_PROXY: int = 3

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0
var _baseline_root_children: int = 0

var _stage: Node3D = null
var _rust_node: Node = null
var _hydrator: RefCounted = null
var _renderer: Node3D = null
var _mask_renderer: Node3D = null
var _report: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] ", msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_run_suite()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_teardown()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_finish()
			_phase = 3
	return false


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


func _get_shader_uniform_map(shader: Shader) -> Dictionary:
	var out: Dictionary = {}
	if shader == null:
		return out
	for u_v: Variant in shader.get_shader_uniform_list():
		if u_v is Dictionary:
			var uname: String = str((u_v as Dictionary).get("name", ""))
			if not uname.is_empty():
				out[uname] = true
	return out


func _phase_0_run_suite() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_baseline_root_children = root.get_child_count()

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_check(is_headless, "running strictly in --headless mode")

	_stage = Node3D.new()
	_stage.name = "CanopyV07TransitionStage"
	root.add_child(_stage)

	_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	var manifest_path: String = _resolve_catalog_manifest_path()
	var mload: Dictionary = _hydrator.call("set_catalog_manifest_path", manifest_path) as Dictionary
	_check(bool(mload.get("ok", false)), "loaded real catalog_manifest.json (entries=%d)" % int(mload.get("count", 0)))

	_renderer = HABITAT_RENDERER_SCRIPT.new() as Node3D
	_renderer.name = "SeedHabitatRenderer"
	_stage.add_child(_renderer)
	_renderer.call("set_hydrator", _hydrator)
	if not FileAccess.file_exists(CATALOG_MANIFEST_PATH) and FileAccess.file_exists(manifest_path):
		_renderer.call("set_catalog_override_dir", manifest_path.get_base_dir())

	_check(_renderer.has_method("resolve_habitat_lod"), "SeedHabitatRenderer exposes resolve_habitat_lod contract")
	_check(_renderer.has_method("audit_species_lod_continuity"), "SeedHabitatRenderer exposes audit_species_lod_continuity")
	_check(_renderer.has_method("get_asset_defect_diagnostics"), "SeedHabitatRenderer exposes get_asset_defect_diagnostics")
	_check(_renderer.has_method("set_exclusion_masks"), "SeedHabitatRenderer exposes set_exclusion_masks")

	# 1. Shader syntax, required uniforms, alpha-scissor, upward shading & root pinning validation
	_test_flora_wind_shader()

	# 2. Pure contract sweep of resolve_habitat_lod across all 5 Astra 8.2 distance bands
	_test_resolve_habitat_lod_all_bands()

	# 3. Live catalog GLB hydration, <= 12% adjacent crown width delta, color continuity,
	#    grass tuft grounding/cutout/shadow-OFF, WP-070-E tag preservation & Helium diagnostics
	_test_live_habitat_tiles_and_grass_grounding()

	# 4. Real exclusion masks: paved roads, cobblestone plaza, retaining-wall footings & water bodies
	_test_real_exclusion_masks()


func _test_flora_wind_shader() -> void:
	_check(ResourceLoader.exists(FLORA_SHADER_PATH), "seed_flora_sprig_wind.gdshader exists")
	var sh: Shader = ResourceLoader.load(FLORA_SHADER_PATH) as Shader
	_check(sh != null and not sh.code.is_empty(), "seed_flora_sprig_wind.gdshader loaded with non-empty source")
	if sh == null:
		return

	var umap: Dictionary = _get_shader_uniform_map(sh)
	var req_uniforms: Array[String] = [
		"use_albedo_texture",
		"albedo_tex",
		"alpha_scissor",
		"dome_tilt_strength",
		"subsurface_strength",
		"world_wind_vector",
		"wind_gust_strength",
		"wind_turbulence_hz",
		"flutter_amplitude_m",
		"snow_dusting_01",
		"wet_gloss_01",
		"anomalous_tint",
		"sim_time",
		"upward_normal_bias",
		"backface_ambient_lift",
		"lod_harmony_color",
		"lod_harmony_start_m",
		"lod_harmony_end_m",
		"lod_harmony_strength",
		"root_pin_uv_threshold",
	]
	for uname: String in req_uniforms:
		_check(umap.has(uname), "seed_flora_sprig_wind.gdshader exposes uniform '%s'" % uname)

	var code: String = sh.code
	_check(code.contains("ALPHA_SCISSOR_THRESHOLD"), "shader sets ALPHA_SCISSOR_THRESHOLD for crisp cutout")
	_check(code.contains("FRONT_FACING"), "shader handles FRONT_FACING backface lift and upward normal bias")
	_check(code.contains("root_pin_uv_threshold") and code.contains("UV.y"), "shader pins grass roots via UV.y root anchor")
	_check(code.contains("lod_harmony_color") and code.contains("v_cam_dist_m"), "shader blends distance-smooth LOD color harmony")

	# Exercise live ShaderMaterial parameter readback
	var sm := ShaderMaterial.new()
	sm.shader = sh
	sm.set_shader_parameter("alpha_scissor", 0.44)
	sm.set_shader_parameter("upward_normal_bias", 0.78)
	sm.set_shader_parameter("backface_ambient_lift", 0.24)
	sm.set_shader_parameter("lod_harmony_start_m", 35.0)
	sm.set_shader_parameter("lod_harmony_end_m", 120.0)
	sm.set_shader_parameter("lod_harmony_strength", 0.35)
	sm.set_shader_parameter("root_pin_uv_threshold", 0.94)
	_check(is_equal_approx(float(sm.get_shader_parameter("alpha_scissor")), 0.44), "ShaderMaterial alpha_scissor round-trips")
	_check(is_equal_approx(float(sm.get_shader_parameter("upward_normal_bias")), 0.78), "ShaderMaterial upward_normal_bias round-trips")
	_check(is_equal_approx(float(sm.get_shader_parameter("root_pin_uv_threshold")), 0.94), "ShaderMaterial root_pin_uv_threshold round-trips")


func _test_resolve_habitat_lod_all_bands() -> void:
	var near_distances: Array[float] = [0.5, 5.0, 12.0, 18.0, 28.0, 34.9, 35.0]
	var near_crown_proxy_hits: int = 0

	# A. 0-35 m MUST NEVER fall back to crown_proxy across ALL tiers and flora layers
	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		for lyr: int in [LAYER_CANOPY_TREE, LAYER_SAPLING, LAYER_SHRUB, LAYER_BOULDER, LAYER_WILDFLOWER]:
			for d: float in near_distances:
				var inst: Dictionary = {
					"species_id": "c10_alp_cliff_welcome_pine",
					"patch_id": "patch_south_bluff_01",
					"layer": lyr,
					"tier": tier_name,
					"scale": 1.0,
					"crown_radius_m": 3.2,
					"canopy_height_m": 5.43,
				}
				var r: Dictionary = _renderer.call("resolve_habitat_lod", inst, d, 48.0) as Dictionary
				if bool(r.get("is_crown_proxy", true)) or str(r.get("lod_tag", "")) == "crown_proxy":
					near_crown_proxy_hits += 1
				_check(str(r.get("lod_tag", "")) == "lod0" and int(r.get("lod_index", -1)) == LOD_0, "0-35m resolves true lod0 (tier=%s layer=%d d=%.1f got=%s)" % [tier_name, lyr, d, str(r.get("lod_tag", ""))])
				_check(bool(r.get("use_full_glb", false)), "0-35m requires use_full_glb == true (d=%.1f)" % d)
				_check(str(r.get("band_name", "")) == "near_full_glb", "0-35m maps to band near_full_glb")
	_check(near_crown_proxy_hits == 0, "strictly 0 crown_proxy fallbacks inside 0-35 m (got %d)" % near_crown_proxy_hits)

	# B. Same forest patch continuity across all 5 bands: 0-35m, 35-120m, 120-450m, 450-1400m, >1400m
	var patch_inst: Dictionary = {
		"species_id": "c10_alp_cliff_welcome_pine",
		"patch_id": "patch_south_bluff_01",
		"layer": LAYER_CANOPY_TREE,
		"tier": "High",
		"scale": 1.05,
		"crown_radius_m": 3.2,
		"canopy_height_m": 5.7,
	}
	var band_probes: Array[Dictionary] = [
		{"d": 15.0, "px": 260.0, "band": "near_full_glb", "rep": "full_glb_understory", "proxy": false, "tags": ["lod0"]},
		{"d": 55.0, "px": 92.0, "band": "mid_multimesh", "rep": "simplified_multimesh", "proxy": false, "tags": ["lod1"]},
		{"d": 95.0, "px": 50.0, "band": "mid_multimesh", "rep": "simplified_multimesh", "proxy": false, "tags": ["lod2"]},
		{"d": 260.0, "px": 20.0, "band": "cluster_treeline", "rep": "canopy_cluster_treeline", "proxy": true, "tags": ["crown_proxy"]},
		{"d": 880.0, "px": 6.0, "band": "forest_belt", "rep": "forest_belt_geometry", "proxy": true, "tags": ["crown_proxy"]},
		{"d": 1750.0, "px": 3.0, "band": "horizon_shading", "rep": "mountain_horizon_shading", "proxy": true, "tags": ["crown_proxy"]},
	]
	var prev_w: float = -1.0
	var prev_col: Color = Color.BLACK
	var max_w_delta: float = 0.0
	var max_c_delta: float = 0.0
	for i: int in range(band_probes.size()):
		var bp: Dictionary = band_probes[i]
		var res: Dictionary = _renderer.call("resolve_habitat_lod", patch_inst, float(bp["d"]), float(bp["px"])) as Dictionary
		_check(str(res.get("band_name", "")) == str(bp["band"]), "d=%.1f resolves band %s (got %s)" % [float(bp["d"]), str(bp["band"]), str(res.get("band_name", ""))])
		_check(str(res.get("representation", "")) == str(bp["rep"]), "d=%.1f resolves representation %s" % [float(bp["d"]), str(bp["rep"])])
		_check(bool(res.get("is_crown_proxy", false)) == bool(bp["proxy"]), "d=%.1f is_crown_proxy == %s" % [float(bp["d"]), str(bp["proxy"])])
		_check((bp["tags"] as Array).has(str(res.get("lod_tag", ""))), "d=%.1f lod_tag in %s (got %s)" % [float(bp["d"]), str(bp["tags"]), str(res.get("lod_tag", ""))])
		_check(str(res.get("species_id", "")) == "c10_alp_cliff_welcome_pine", "d=%.1f preserves species_id" % float(bp["d"]))
		_check(str(res.get("patch_id", "")) == "patch_south_bluff_01", "d=%.1f preserves patch_id" % float(bp["d"]))
		_check(is_equal_approx(float(res.get("canopy_height_m", 0.0)), 5.7), "d=%.1f preserves canopy_height_m == 5.7" % float(bp["d"]))

		var w: float = float(res.get("crown_width_m", 0.0))
		var col: Color = res.get("albedo_color", Color.WHITE) as Color
		if i > 0:
			var wd: float = maxf(absf(w - prev_w) / maxf(prev_w, 1e-4), absf(prev_w - w) / maxf(w, 1e-4))
			var cd: float = Vector3(col.r - prev_col.r, col.g - prev_col.g, col.b - prev_col.b).length()
			max_w_delta = maxf(max_w_delta, wd)
			max_c_delta = maxf(max_c_delta, cd)
		prev_w = w
		prev_col = col

	_check(max_w_delta <= MAX_ADJACENT_CROWN_WIDTH_DELTA, "adjacent band crown width delta %.4f <= 0.12" % max_w_delta)
	_check(max_c_delta <= MAX_ADJACENT_COLOR_DELTA, "adjacent band color delta %.4f <= 0.12" % max_c_delta)

	# C. Grass card resolution check: cast_shadow == OFF, alpha_scissor == true, lod_tag == grass_card
	var grass_res: Dictionary = _renderer.call(
		"resolve_habitat_lod",
		{"species_id": "c10_bir_clover_wildflower_sward", "layer": LAYER_GRASS_CLUMP, "tier": "High", "scale": 1.0},
		14.0,
		42.0
	) as Dictionary
	_check(str(grass_res.get("lod_tag", "")) == "grass_card", "grass tuft resolves lod_tag == grass_card")
	_check(bool(grass_res.get("is_grass_card", false)), "grass tuft is_grass_card == true")
	_check(not bool(grass_res.get("cast_shadow", true)), "grass tuft cast_shadow == false")
	_check(bool(grass_res.get("alpha_scissor", false)), "grass tuft alpha_scissor == true")
	_check(not bool(grass_res.get("is_crown_proxy", true)), "grass tuft never uses crown_proxy")

	_report["band_max_width_delta"] = snappedf(max_w_delta, 0.0001)
	_report["band_max_color_delta"] = snappedf(max_c_delta, 0.0001)


func _test_live_habitat_tiles_and_grass_grounding() -> void:
	var has_rust: bool = ClassDB.class_exists(&"SeedMicroLandscapeNode")
	_check(has_rust, "GDExtension SeedMicroLandscapeNode registered for live tile verification")
	if not has_rust or not FileAccess.file_exists(RELIEF_PLAN_PATH):
		return

	_rust_node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	_rust_node.name = "SeedMicroLandscapeNodeV7"
	_stage.add_child(_rust_node)

	var plan_json: String = FileAccess.get_file_as_string(RELIEF_PLAN_PATH)
	var cfg: Dictionary = _rust_node.call("configure_habitat_v5", TEST_SEED, plan_json) as Dictionary
	_check(bool(cfg.get("ok", false)), "configure_habitat_v5 succeeded on real capital_relief_v05.json")

	var focus_pos := Vector3(-432.0, 24.0, -368.0)
	_renderer.call("set_quality_tier", "High")
	_renderer.call("update_focus_position", focus_pos, 72.0, 1080.0)

	# Stream dense south bluff forest tiles around focus_pos
	for tz: int in range(-13, -10):
		for tx: int in range(-15, -12):
			var pkt: Dictionary = _rust_node.call("sample_habitat_tile_v5", tx, tz, TILE_SIZE_M, 1) as Dictionary
			_check(bool(pkt.get("ok", false)), "sample_habitat_tile_v5(%d,%d) ok" % [tx, tz])
			var tnode: Variant = _renderer.call("apply_habitat_tile", pkt, 1, _hydrator)
			_check(tnode is Node3D, "apply_habitat_tile(%d,%d) instantiated" % [tx, tz])

	var stats: Dictionary = _renderer.call("get_active_stats") as Dictionary
	_check(int(stats.get("near_35m_crown_proxy_count", -1)) == 0, "live 0-35m band has strictly 0 crown_proxy instances (got %d)" % int(stats.get("near_35m_crown_proxy_count", -1)))
	_check(bool(stats.get("within_triangle_budget", false)), "live scene stays within <= 250k visible foliage triangles (tris=%d)" % int(stats.get("estimated_visible_triangles", 0)))

	# Audit every loaded real catalog species for <= 12% adjacent crown width delta & color continuity
	var sp_sources: Dictionary = stats.get("resolved_species_sources", {}) as Dictionary
	var audited_species: int = 0
	var worst_sp_w_delta: float = 0.0
	var worst_sp_c_delta: float = 0.0
	for sp_v: Variant in sp_sources.keys():
		var sp_id: String = str(sp_v)
		var audit: Dictionary = _renderer.call("audit_species_lod_continuity", sp_id, LAYER_CANOPY_TREE) as Dictionary
		audited_species += 1
		var wd: float = float(audit.get("max_adjacent_crown_width_delta", 1.0))
		var cd: float = float(audit.get("max_adjacent_color_delta", 1.0))
		worst_sp_w_delta = maxf(worst_sp_w_delta, wd)
		worst_sp_c_delta = maxf(worst_sp_c_delta, cd)
		_check(not bool(audit.get("any_near_35m_crown_proxy", true)), "species %s has 0 crown_proxy in 0-35m" % sp_id)
		_check(bool(audit.get("passes_crown_width_gate", false)), "species %s adjacent crown width delta %.4f <= 0.12" % [sp_id, wd])
		_check(bool(audit.get("passes_color_gate", false)), "species %s adjacent color delta %.4f <= 0.12" % [sp_id, cd])
	_check(audited_species >= 8, "audited continuity across >= 8 real catalog species (got %d)" % audited_species)

	# Inspect every live MultiMeshInstance3D: WP-070-E tags + grass card cutout/shadow-OFF/geometry
	var tag_audit: Dictionary = _audit_live_multimeshes(_renderer)
	_check(int(tag_audit["total_mmi"]) > 0, "live MultiMeshInstance3D batches present (%d)" % int(tag_audit["total_mmi"]))
	_check(int(tag_audit["invalid_tags"]) == 0, "100%% of habitat MultiMesh tags preserved & recognized by SeedSceneSnapshotExporter")
	_check(int(tag_audit["grass_batches"]) > 0, "grass card MultiMesh batches active (%d)" % int(tag_audit["grass_batches"]))
	_check(int(tag_audit["grass_shadow_violations"]) == 0, "100%% of grass cards have cast_shadow == SHADOW_CASTING_SETTING_OFF")
	_check(int(tag_audit["grass_shader_violations"]) == 0, "100%% of grass cards use alpha-scissor cutout shader with transparent blade mask")
	_check(int(tag_audit["grass_mesh_violations"]) == 0, "100%% of grass cards use multi-plane bottom-pinned tuft geometry with upward normals")
	_check(int(tag_audit["box_meshes"]) == 0, "0 BoxMesh primitives under SeedHabitatRenderer")

	# Verify grass tuft bases stay grounded cleanly on live terrain surface (0 floating tufts!)
	var support_cb := func(x: float, z: float) -> Dictionary:
		return _rust_node.call("sample_habitat_ground_support_v5", x, z) as Dictionary
	var rg_res: Dictionary = _renderer.call("reground_all_tiles", support_cb) as Dictionary
	_check(bool(rg_res.get("ok", false)), "reground_all_tiles succeeded")
	var floating_grass: int = 0
	var checked_grass: int = 0
	for tk: String in (_renderer.call("get_active_tile_keys") as PackedStringArray):
		var tdata: Dictionary = _renderer.call("get_tile_authoritative_data", tk) as Dictionary
		var lyrs: PackedInt32Array = tdata.get("layers", PackedInt32Array()) as PackedInt32Array
		var pos_arr: PackedVector3Array = tdata.get("positions", PackedVector3Array()) as PackedVector3Array
		for i: int in range(mini(lyrs.size(), 120)):
			if lyrs[i] != LAYER_GRASS_CLUMP:
				continue
			checked_grass += 1
			var p: Vector3 = pos_arr[i]
			var sup: Dictionary = support_cb.call(p.x, p.z) as Dictionary
			if bool(sup.get("ok", false)):
				var embed_m: float = float(sup["y_m"]) - p.y
				if embed_m < 0.075 or embed_m > 0.205:
					floating_grass += 1
	_check(checked_grass > 0, "verified live terrain grounding across %d grass tufts" % checked_grass)
	_check(floating_grass == 0, "strictly 0 floating grass tufts (violations=%d)" % floating_grass)

	# Verify structured Helium asset-defect diagnostic logging (including synthetic missing species)
	var synthetic_missing_pkt: Dictionary = {
		"ok": true,
		"tile_x": 99,
		"tile_z": 99,
		"tile_size_m": 32.0,
		"revision": 1,
		"instance_ids": PackedInt64Array([9999001]),
		"species_ids": PackedStringArray(["v07_nonexistent_flora_probe"]),
		"layers": PackedInt32Array([LAYER_SHRUB]),
		"positions": PackedVector3Array([Vector3(3180.0, 20.0, 3180.0)]),
		"rotations_y": PackedFloat32Array([0.0]),
		"scales": PackedFloat32Array([1.0]),
		"crown_radii": PackedFloat32Array([1.0]),
		"ground_slopes_rad": PackedFloat32Array([0.0]),
	}
	_renderer.call("apply_habitat_tile", synthetic_missing_pkt, 1, _hydrator)
	var defects: Array = _renderer.call("get_asset_defect_diagnostics") as Array
	var found_helium_handoff: bool = false
	for d_v: Variant in defects:
		var d: Dictionary = d_v as Dictionary
		if str(d.get("species_id", "")) == "v07_nonexistent_flora_probe" and str(d.get("handoff_owner", "")) == "helium":
			found_helium_handoff = true
		_check(str(d.get("handoff_owner", "")) == "helium", "asset defect record tags handoff_owner == helium")
	_check(found_helium_handoff, "asset-intrinsic flora defect logged cleanly for Helium handoff (total=%d)" % defects.size())
	_renderer.call("evict_tile", "99_99")

	_report["audited_species"] = audited_species
	_report["worst_species_crown_width_delta"] = snappedf(worst_sp_w_delta, 0.0001)
	_report["worst_species_color_delta"] = snappedf(worst_sp_c_delta, 0.0001)
	_report["checked_grass_grounding"] = checked_grass
	_report["asset_defect_count"] = defects.size()


func _test_real_exclusion_masks() -> void:
	_mask_renderer = HABITAT_RENDERER_SCRIPT.new() as Node3D
	_mask_renderer.name = "ExclusionMaskTestRenderer"
	_stage.add_child(_mask_renderer)
	_mask_renderer.call("set_hydrator", _hydrator)
	var manifest_path: String = _resolve_catalog_manifest_path()
	if not FileAccess.file_exists(CATALOG_MANIFEST_PATH) and FileAccess.file_exists(manifest_path):
		_mask_renderer.call("set_catalog_override_dir", manifest_path.get_base_dir())

	var masks: Dictionary = {
		"water_datum_y_m": 2.0,
		"shore_buffer_m": 0.5,
		"water_polygons": [
			[[20.0, 20.0], [32.0, 20.0], [32.0, 32.0], [20.0, 32.0]],
		],
		"paved_roads": [
			{"polyline_xz": [[0.0, 8.0], [32.0, 8.0]], "half_width_m": 3.0, "curb_margin_m": 0.5},
		],
		"paved_polygons": [
			[[2.0, 20.0], [10.0, 20.0], [10.0, 28.0], [2.0, 28.0]],
		],
		"retaining_walls": [
			{"polyline_xz": [[0.0, 16.0], [32.0, 16.0]], "footing_half_width_m": 1.6, "base_y_m": 0.0, "top_y_m": 24.0},
		],
	}
	_mask_renderer.call("set_exclusion_masks", masks)

	# Direct mask verdict assertions
	var v_road: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(14.0, 10.0, 8.0), 0.3) as Dictionary
	var v_plaza: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(6.0, 10.0, 24.0), 0.3) as Dictionary
	var v_wall: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(14.0, 10.0, 16.0), 0.3) as Dictionary
	var v_water_poly: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(26.0, 10.0, 26.0), 0.3) as Dictionary
	var v_water_datum: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(15.0, 1.5, 2.0), 0.3) as Dictionary
	var v_clear: Dictionary = _mask_renderer.call("is_point_excluded", Vector3(15.0, 12.0, 2.0), 0.3) as Dictionary

	_check(bool(v_road.get("excluded", false)) and str(v_road.get("reason", "")) == "paved_road", "paved road mask excludes cobble street center")
	_check(bool(v_plaza.get("excluded", false)) and str(v_plaza.get("reason", "")) == "cobble_paving", "cobble polygon mask excludes plaza interior")
	_check(bool(v_wall.get("excluded", false)) and str(v_wall.get("reason", "")) == "retaining_wall_footing", "retaining wall mask excludes wall footing")
	_check(bool(v_water_poly.get("excluded", false)) and str(v_water_poly.get("reason", "")) == "water_body", "water polygon mask excludes harbor basin")
	_check(bool(v_water_datum.get("excluded", false)) and str(v_water_datum.get("reason", "")) == "water_body", "water datum mask excludes submerged shoreline")
	_check(not bool(v_clear.get("excluded", true)), "clear dry hillside soil allowed outside all masks")

	# Inject tile with 5 unauthorized placements (road, plaza, wall, water poly, submerged) + 2 valid placements
	var test_pkt: Dictionary = {
		"ok": true,
		"tile_x": 0,
		"tile_z": 0,
		"tile_size_m": 32.0,
		"revision": 1,
		"instance_ids": PackedInt64Array([101, 102, 103, 104, 105, 201, 202]),
		"species_ids": PackedStringArray([
			"c10_bir_clover_wildflower_sward",
			"c10_bir_clover_wildflower_sward",
			"c10_bir_hazelnut_broadleaf_shrub",
			"c10_alp_cliff_welcome_pine",
			"c10_bir_clover_wildflower_sward",
			"c10_alp_cliff_welcome_pine",
			"c10_bir_clover_wildflower_sward",
		]),
		"layers": PackedInt32Array([
			LAYER_GRASS_CLUMP,
			LAYER_GRASS_CLUMP,
			LAYER_SHRUB,
			LAYER_CANOPY_TREE,
			LAYER_GRASS_CLUMP,
			LAYER_CANOPY_TREE,
			LAYER_GRASS_CLUMP,
		]),
		"positions": PackedVector3Array([
			Vector3(14.0, 10.0, 8.0),   # unauthorized: paved road
			Vector3(6.0, 10.0, 24.0),   # unauthorized: cobble plaza
			Vector3(14.0, 10.0, 16.0),  # unauthorized: retaining wall footing
			Vector3(26.0, 10.0, 26.0),  # unauthorized: harbor water polygon
			Vector3(15.0, 1.5, 2.0),    # unauthorized: below water datum
			Vector3(15.0, 12.0, 2.0),   # valid dry soil tree
			Vector3(15.0, 12.0, 24.0),  # valid dry soil grass tuft
		]),
		"rotations_y": PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.5, 1.2]),
		"scales": PackedFloat32Array([1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0]),
		"crown_radii": PackedFloat32Array([0.5, 0.5, 1.1, 3.2, 0.5, 3.2, 0.5]),
		"ground_slopes_rad": PackedFloat32Array([0.0, 0.0, 0.0, 0.0, 0.0, 0.05, 0.05]),
	}
	_mask_renderer.call("update_focus_position", Vector3(15.0, 12.0, 12.0), 72.0, 1080.0)
	_mask_renderer.call("apply_habitat_tile", test_pkt, 1, _hydrator)

	var kept_ids: PackedInt64Array = _mask_renderer.call("get_authoritative_instance_ids") as PackedInt64Array
	var mask_stats: Dictionary = _mask_renderer.call("get_active_stats") as Dictionary
	_check(kept_ids.size() == 2, "exclusion masks kept strictly the 2 authorized instances (got %d)" % kept_ids.size())
	_check(kept_ids.has(201) and kept_ids.has(202), "authorized soil instances 201 and 202 preserved")
	for bad_id: int in [101, 102, 103, 104, 105]:
		_check(not kept_ids.has(bad_id), "unauthorized placement %d blocked by real exclusion mask" % bad_id)
	_check(int(mask_stats.get("excluded_by_mask_count", 0)) == 5, "excluded_by_mask_count == 5 (got %d)" % int(mask_stats.get("excluded_by_mask_count", 0)))


func _audit_live_multimeshes(root_node: Node) -> Dictionary:
	var out: Dictionary = {
		"total_mmi": 0,
		"invalid_tags": 0,
		"grass_batches": 0,
		"grass_shadow_violations": 0,
		"grass_shader_violations": 0,
		"grass_mesh_violations": 0,
		"box_meshes": 0,
	}
	_walk_mmi(root_node, out)
	return out


func _walk_mmi(node: Node, out: Dictionary) -> void:
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		out["box_meshes"] = int(out["box_meshes"]) + 1
	elif node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		var mm: MultiMesh = mmi.multimesh
		if mm != null and mm.mesh is BoxMesh:
			out["box_meshes"] = int(out["box_meshes"]) + 1
		if mm != null and mm.instance_count > 0:
			out["total_mmi"] = int(out["total_mmi"]) + 1
			var raw_tag: String = str(mmi.get_meta("habitat_lod", ""))
			if not (raw_tag in ["lod0", "lod1", "lod2", "crown_proxy", "grass_card"]):
				out["invalid_tags"] = int(out["invalid_tags"]) + 1
			else:
				var norm: Dictionary = SNAPSHOT_EXPORTER_SCRIPT.call("normalize_habitat_lod_tag", raw_tag, mmi, 25.0) as Dictionary
				if str(norm.get("lod_tag", "")) != raw_tag:
					out["invalid_tags"] = int(out["invalid_tags"]) + 1

			if raw_tag == "grass_card":
				out["grass_batches"] = int(out["grass_batches"]) + 1
				if mmi.cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
					out["grass_shadow_violations"] = int(out["grass_shadow_violations"]) + 1

				# Verify ShaderMaterial + alpha_scissor + cutout texture with transparent margins
				var sm: ShaderMaterial = mmi.material_override as ShaderMaterial
				var shader_ok: bool = false
				if sm != null and sm.shader != null:
					var sc_val: float = float(sm.get_shader_parameter("alpha_scissor"))
					var use_tex: bool = bool(sm.get_shader_parameter("use_albedo_texture"))
					var tex: Texture2D = sm.get_shader_parameter("albedo_tex") as Texture2D
					if sc_val > 0.1 and sc_val < 0.9 and use_tex and tex != null:
						var img: Image = tex.get_image()
						if img != null and not img.is_empty():
							var transp: int = 0
							var opaque: int = 0
							for y: int in range(img.get_height()):
								for x: int in range(img.get_width()):
									if img.get_pixel(x, y).a < sc_val:
										transp += 1
									else:
										opaque += 1
							var total_px: int = maxi(1, transp + opaque)
							# Must have substantial transparent cutout area (not a solid rectangular card!)
							shader_ok = (float(transp) / float(total_px)) >= 0.30 and opaque > 0
				if not shader_ok:
					out["grass_shader_violations"] = int(out["grass_shader_violations"]) + 1

				# Verify multi-plane bottom-pinned tuft geometry with upward-biased normals
				var mesh_ok: bool = false
				if mm.mesh != null and mm.mesh.get_surface_count() > 0:
					var arrs: Array = mm.mesh.surface_get_arrays(0)
					if arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array and arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array and arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array:
						var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
						var nrms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
						var uvs: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array
						var min_y: float = INF
						var min_ny: float = INF
						var rooted_verts: int = 0
						for vi: int in range(verts.size()):
							min_y = minf(min_y, verts[vi].y)
							if vi < nrms.size():
								min_ny = minf(min_ny, nrms[vi].y)
							if vi < uvs.size() and uvs[vi].y >= 0.99 and verts[vi].y <= 0.001:
								rooted_verts += 1
						# Multi-plane (>= 12 vertices = >= 3 crossed planes), grounded base, upward normals
						mesh_ok = (verts.size() >= 12 and min_y <= 0.0 and min_ny >= 0.85 and rooted_verts >= 6)
				if not mesh_ok:
					out["grass_mesh_violations"] = int(out["grass_mesh_violations"]) + 1

	for ch: Node in node.get_children():
		_walk_mmi(ch, out)


func _phase_1_teardown() -> void:
	if _mask_renderer != null and is_instance_valid(_mask_renderer):
		_mask_renderer.call("clear_all")
		if _mask_renderer.get_parent() != null:
			_mask_renderer.get_parent().remove_child(_mask_renderer)
		_mask_renderer.free()
		_mask_renderer = null

	if _renderer != null and is_instance_valid(_renderer):
		_renderer.call("clear_all")
		if _renderer.get_parent() != null:
			_renderer.get_parent().remove_child(_renderer)
		_renderer.free()
		_renderer = null

	if _rust_node != null and is_instance_valid(_rust_node):
		if _rust_node.has_method("clear_habitat_v5"):
			_rust_node.call("clear_habitat_v5")
		if _rust_node.get_parent() != null:
			_rust_node.get_parent().remove_child(_rust_node)
		_rust_node.free()
		_rust_node = null

	if _hydrator != null:
		if _hydrator.has_method("clear_cache"):
			_hydrator.call("clear_cache")
		_hydrator = null

	if _stage != null and is_instance_valid(_stage):
		root.remove_child(_stage)
		_stage.free()
		_stage = null


func _phase_2_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	var root_delta: int = root.get_child_count() - _baseline_root_children
	_check(orphan_delta == 0, "strictly 0 orphan node leaks after teardown (orphan_delta=%d)" % orphan_delta)
	_check(root_delta == 0, "strictly 0 root child leaks after teardown (root_delta=%d)" % root_delta)

	if _failures.is_empty():
		print(
			"PASS headless_v07_canopy_transition checks=%d audited_species=%d band_max_w_delta=%.4f band_max_c_delta=%.4f worst_sp_w_delta=%.4f worst_sp_c_delta=%.4f grass_grounded=%d defects_logged=%d orphan_delta=%d"
			% [
				_checks,
				int(_report.get("audited_species", 0)),
				float(_report.get("band_max_width_delta", 0.0)),
				float(_report.get("band_max_color_delta", 0.0)),
				float(_report.get("worst_species_crown_width_delta", 0.0)),
				float(_report.get("worst_species_color_delta", 0.0)),
				int(_report.get("checked_grass_grounding", 0)),
				int(_report.get("asset_defect_count", 0)),
				orphan_delta,
			]
		)
		quit(0)
	else:
		print("DIAGNOSTIC report=%s" % str(_report))
		printerr("FAIL headless_v07_canopy_transition passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)
