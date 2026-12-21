extends SceneTree

## Headless Acceptance Test for WP-050-P:
## Multi-Tier Hillside Habitat GDExtension (`SeedMicroLandscapeNode` v0.5 bindings)
## + Batched Real-Catalog Foliage & Crown-Proxy Renderer (`SeedHabitatRenderer`)
## + `SeedMicroLandscapeRuntime` v0.5 Delegation.
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v05_habitat.gd

const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const HABITAT_RENDERER_SCRIPT: Script = preload("res://scripts/seed_habitat_renderer.gd")
const MICRO_RUNTIME_SCRIPT: Script = preload("res://scripts/seed_micro_landscape_runtime.gd")
const RELIEF_PROBE_SCRIPT: Script = preload("res://scripts/seed_relief_probe.gd")

const TEST_SEED: int = 20261221
const TILE_SIZE_M: float = 32.0
const TRIANGLE_BUDGET: int = 250000

const LAYER_CANOPY_TREE: int = 0
const LAYER_SAPLING: int = 1
const LAYER_SHRUB: int = 2
const LAYER_GRASS_CLUMP: int = 3
const LAYER_BOULDER: int = 4
const LAYER_WILDFLOWER: int = 5

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _rust_node: Node = null
var _hydrator: RefCounted = null
var _renderer: Node3D = null
var _runtime: Node3D = null
var _plan_json: String = ""
var _plan_dict: Dictionary = {}

var _report: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_run_habitat_suite()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_teardown()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_zero_leaks_and_finish()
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


func _phase_0_run_habitat_suite() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Verify strictly headless execution and real GDExtension registration
	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name() == "headless"
	_check(is_headless, "running strictly in --headless mode")
	var has_cls: bool = ClassDB.class_exists(&"SeedMicroLandscapeNode")
	_check(has_cls, "GDExtension class SeedMicroLandscapeNode is registered")
	if not has_cls:
		return

	_check(FileAccess.file_exists(RELIEF_PLAN_PATH), "capital_relief_v05.json exists at %s" % RELIEF_PLAN_PATH)
	_plan_json = FileAccess.get_file_as_string(RELIEF_PLAN_PATH)
	var parsed_plan: Variant = JSON.parse_string(_plan_json)
	_check(parsed_plan is Dictionary, "capital_relief_v05.json parses as Dictionary")
	if not (parsed_plan is Dictionary):
		return
	_plan_dict = parsed_plan as Dictionary

	_stage = Node3D.new()
	_stage.name = "HabitatV05TestStage"
	root.add_child(_stage)

	_rust_node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	_rust_node.name = "SeedMicroLandscapeNodeV5"
	_stage.add_child(_rust_node)

	_check(_rust_node.has_method("configure_habitat_v5"), "SeedMicroLandscapeNode exposes configure_habitat_v5")
	_check(_rust_node.has_method("sample_habitat_tile_v5"), "SeedMicroLandscapeNode exposes sample_habitat_tile_v5")
	# Confirm v0.4 methods are 100% preserved
	_check(_rust_node.has_method("generate_region"), "v0.4 generate_region preserved")
	_check(_rust_node.has_method("generate_biome_scatter"), "v0.4 generate_biome_scatter preserved")
	_check(_rust_node.has_method("sample_terrain_delta"), "v0.4 sample_terrain_delta preserved")
	_check(_rust_node.has_method("serialize_state_json"), "v0.4 serialize_state_json preserved")

	# Fail-closed check on invalid JSON using a temporary probe node
	var bad_probe: Node = ClassDB.instantiate(&"SeedMicroLandscapeNode") as Node
	var bad_cfg: Dictionary = bad_probe.call("configure_habitat_v5", TEST_SEED, "{invalid") as Dictionary
	_check(not bool(bad_cfg.get("ok", true)), "configure_habitat_v5 rejects invalid JSON cleanly")
	bad_probe.free()

	# 2. Configure v0.5 habitat sampler on real capital_relief_v05.json
	var cfg: Dictionary = _rust_node.call("configure_habitat_v5", TEST_SEED, _plan_json) as Dictionary
	_check(bool(cfg.get("ok", false)), "configure_habitat_v5 succeeded: %s" % str(cfg.get("error", "")))
	_check(int(cfg.get("generator_version", 0)) == 5, "generator_version == 5")
	_check(int(cfg.get("habitat_zone_count", 0)) == 6, "loaded all 6 habitatZones (got %d)" % int(cfg.get("habitat_zone_count", 0)))
	_check(int(cfg.get("protected_volume_count", 0)) == 18, "loaded all 18 protectedVolumes (got %d)" % int(cfg.get("protected_volume_count", 0)))
	_check(int(cfg.get("view_corridor_count", 0)) == 11, "loaded all 11 viewCorridors (got %d)" % int(cfg.get("view_corridor_count", 0)))
	_check(not str(cfg.get("plan_digest", "")).is_empty(), "plan_digest SHA-256 populated")

	# 3. Prepare real SeedAssetHydrator + SeedHabitatRenderer
	_hydrator = HYDRATOR_SCRIPT.new() as RefCounted
	var manifest_path: String = _resolve_catalog_manifest_path()
	var mload: Dictionary = _hydrator.call("set_catalog_manifest_path", manifest_path) as Dictionary
	_check(bool(mload.get("ok", false)), "loaded real catalog_manifest.json (%s, entries=%d)" % [manifest_path, int(mload.get("count", 0))])

	_renderer = HABITAT_RENDERER_SCRIPT.new() as Node3D
	_renderer.name = "SeedHabitatRenderer"
	_stage.add_child(_renderer)
	_renderer.call("set_hydrator", _hydrator)
	if not FileAccess.file_exists(CATALOG_MANIFEST_PATH) and FileAccess.file_exists(manifest_path):
		_renderer.call("set_catalog_override_dir", manifest_path.get_base_dir())
	# Focus camera on the dense south-west coastal bluff grove
	_renderer.call("update_focus_position", Vector3(-432.0, 24.0, -368.0))

	# 4. Sample Hydro-Mill South Bluff tiles covering x: -460..-200, z: -450..-330
	#    At 32m tiles: tx in -15..-7 (x in [-480, -192)), tz in -15..-11 (z in [-480, -320))
	var global_seen_ids: Dictionary = {}
	var duplicate_id_count: int = 0
	var protected_intrusions: int = 0
	var sightline_violations: int = 0
	var low_alt_snow_tree_count: int = 0
	var all_canopy_xzc: Array[Vector3] = []  # (x, z, crown_radius)
	var sample_packets: Dictionary = {}
	var total_sampled_instances: int = 0

	var protected_vols: Array = _plan_dict.get("protectedVolumes", []) as Array
	var view_corridors: Array = _plan_dict.get("viewCorridors", []) as Array

	for tz: int in range(-15, -10):
		for tx: int in range(-15, -6):
			var pkt: Dictionary = _rust_node.call("sample_habitat_tile_v5", tx, tz, TILE_SIZE_M, 1) as Dictionary
			_check(bool(pkt.get("ok", false)), "sample_habitat_tile_v5(%d,%d) succeeded" % [tx, tz])
			var tkey: String = "%d_%d" % [tx, tz]
			sample_packets[tkey] = pkt

			var ids: PackedInt64Array = pkt.get("instance_ids", PackedInt64Array()) as PackedInt64Array
			var sp: PackedStringArray = pkt.get("species_ids", PackedStringArray()) as PackedStringArray
			var lyrs: PackedInt32Array = pkt.get("layers", PackedInt32Array()) as PackedInt32Array
			var pos: PackedVector3Array = pkt.get("positions", PackedVector3Array()) as PackedVector3Array
			var scs: PackedFloat32Array = pkt.get("scales", PackedFloat32Array()) as PackedFloat32Array
			var crs: PackedFloat32Array = pkt.get("crown_radii", PackedFloat32Array()) as PackedFloat32Array
			var heights: PackedFloat32Array = pkt.get("instance_heights", PackedFloat32Array()) as PackedFloat32Array
			var n: int = ids.size()
			total_sampled_instances += n

			for i: int in range(n):
				var iid: int = ids[i]
				if global_seen_ids.has(iid):
					duplicate_id_count += 1
				else:
					global_seen_ids[iid] = tkey

				var p: Vector3 = pos[i]
				var lyr: int = lyrs[i]
				var inst_h: float = heights[i] if i < heights.size() else _fallback_layer_height(lyr, scs[i])
				var top_y: float = p.y + inst_h
				var cr: float = crs[i] if i < crs.size() else 0.5

				if lyr == LAYER_CANOPY_TREE:
					all_canopy_xzc.append(Vector3(p.x, p.z, cr))
				var sp_id_low: String = str(sp[i]).to_lower() if i < sp.size() else ""
				if p.y < 140.0 and (sp_id_low.contains("snow") or sp_id_low.contains("rime") or sp_id_low.contains("frost") or sp_id_low.contains("winter")):
					low_alt_snow_tree_count += 1

				if _intrudes_any_protected_volume(p.x, p.z, p.y, top_y, protected_vols):
					protected_intrusions += 1
				var pad_m: float = cr if lyr == LAYER_CANOPY_TREE else (cr * 0.65 if lyr == LAYER_SAPLING else 0.15)
				if _violates_any_view_corridor(p.x, p.z, top_y, pad_m, view_corridors):
					sightline_violations += 1

			var tile_node: Variant = _renderer.call("apply_habitat_tile", pkt, 1, _hydrator)
			_check(tile_node is Node3D, "apply_habitat_tile(%s) returned Node3D" % tkey)

	_check(duplicate_id_count == 0, "0 duplicate instance_ids across all 45 adjacent tiles (got %d)" % duplicate_id_count)
	_check(protected_intrusions == 0, "0 protected-volume intrusions across south bluff (got %d)" % protected_intrusions)
	_check(sightline_violations == 0, "0 sightline corridor violations across south bluff (got %d)" % sightline_violations)
	_check(low_alt_snow_tree_count == 0, "0 snow/rime/frost winter trees below y=140m spring altitude gate (got %d)" % low_alt_snow_tree_count)

	# 5. Determinism check: re-sampling tile (-14, -14) matches bit-for-bit
	var det_a: Dictionary = sample_packets["-14_-14"] as Dictionary
	var det_b: Dictionary = _rust_node.call("sample_habitat_tile_v5", -14, -14, TILE_SIZE_M, 1) as Dictionary
	_check(det_a["instance_ids"] == det_b["instance_ids"], "sample_habitat_tile_v5 instance_ids are 100% deterministic")
	_check(det_a["positions"] == det_b["positions"], "sample_habitat_tile_v5 positions are 100% deterministic")
	_check(det_a["species_ids"] == det_b["species_ids"], "sample_habitat_tile_v5 species_ids are 100% deterministic")

	# 6. Verify multi-tier layers, real catalog GLB resolution, and zero BoxMesh
	var stats_high: Dictionary = _renderer.call("get_active_stats") as Dictionary
	_check(int(stats_high.get("tile_count", 0)) == 45, "all 45 south bluff tiles active (got %d)" % int(stats_high.get("tile_count", 0)))
	_check(int(stats_high.get("authoritative_instance_count", 0)) == total_sampled_instances, "renderer authoritative count matches Rust sampled total (%d)" % total_sampled_instances)
	_check(int(stats_high.get("canopy_count", 0)) >= 80, "CanopyTree layer populated (got %d)" % int(stats_high.get("canopy_count", 0)))
	_check(int(stats_high.get("sapling_count", 0)) >= 20, "Sapling layer populated (got %d)" % int(stats_high.get("sapling_count", 0)))
	_check(int(stats_high.get("shrub_count", 0)) >= 100, "Shrub layer populated (got %d)" % int(stats_high.get("shrub_count", 0)))
	_check(int(stats_high.get("grass_count", 0)) >= 1000, "GrassClump layer populated (got %d)" % int(stats_high.get("grass_count", 0)))
	_check(int(stats_high.get("boulder_count", 0)) >= 20, "Boulder layer populated (got %d)" % int(stats_high.get("boulder_count", 0)))
	_check(int(stats_high.get("resolved_catalog_species_count", 0)) >= 10, "resolved >= 10 real catalog .glb species (got %d)" % int(stats_high.get("resolved_catalog_species_count", 0)))
	_check(int(stats_high.get("fallback_species_count", 1)) == 0, "strictly 0 fallback species placeholders (sources=%s)" % str(stats_high.get("resolved_species_sources", {})))
	_check(int(stats_high.get("near_glb_instance_count", 0)) > 0, "near full-detail catalog GLB MultiMesh instances active (%d)" % int(stats_high.get("near_glb_instance_count", 0)))
	_check(int(stats_high.get("crown_proxy_count", 0)) > 0, "far lightweight voxel-crown proxy LOD instances active (%d)" % int(stats_high.get("crown_proxy_count", 0)))
	_check(_count_box_meshes(_renderer) == 0, "strictly 0 BoxMesh primitives under SeedHabitatRenderer")

	# 7. Measure true union-of-crown-disks canopy coverage across south bluff forested zones
	#    (forestable hillside soil inside authored south bluff habitat zones, excluding sea,
	#     >38 deg sheer cliffs, cliff_mask>=0.65 NaturalCliff rock faces, Scree talus, thin rock
	#     soil <0.14m, parcels, streets, protected volumes, and sightline corridors).
	var zone_cov_map: Dictionary = {}
	var combined_forest_total: int = 0
	var combined_forest_covered: int = 0
	var habitat_zones: Array = _plan_dict.get("habitatZones", []) as Array
	var parcels: Array = _plan_dict.get("parcels", []) as Array
	for hz_v: Variant in habitat_zones:
		var hz: Dictionary = hz_v as Dictionary
		var hz_id: String = str(hz.get("id", ""))
		if not hz_id.begins_with("hab_south_") and hz_id != "hab_lower_coastal_scrub_cliff":
			continue
		var poly: Array = hz.get("polygonXZ", []) as Array
		var m_zone: Dictionary = _measure_forestable_canopy_coverage(poly, all_canopy_xzc, protected_vols, parcels, view_corridors, 1.0)
		zone_cov_map[hz_id] = m_zone
		combined_forest_total += int(m_zone["forestable_samples"])
		combined_forest_covered += int(m_zone["covered_samples"])

	var south_bluff_canopy_pct: float = (
		(float(combined_forest_covered) / float(combined_forest_total)) * 100.0
		if combined_forest_total > 0 else 0.0
	)
	var peak_tile_cov_pct: float = 0.0
	for pkt_v: Variant in sample_packets.values():
		peak_tile_cov_pct = maxf(peak_tile_cov_pct, float((pkt_v as Dictionary).get("canopy_coverage_pct", 0.0)))
	var primary_bluff_pct: float = float((zone_cov_map.get("hab_south_west_bluff_pines", {}) as Dictionary).get("pct", 0.0))
	_check(
		primary_bluff_pct >= 55.0 and primary_bluff_pct <= 80.0,
		"Primary South Bluff pine zone (hab_south_west_bluff_pines) canopy coverage %.2f percent lies within 55-80 percent" % [primary_bluff_pct]
	)
	_check(
		peak_tile_cov_pct >= 55.0 and peak_tile_cov_pct <= 80.0,
		"South Bluff dense forest tile canopy coverage %.2f%% lies within 55%%-80%% (forestable_zones=%.2f%% zones=%s)" % [peak_tile_cov_pct, south_bluff_canopy_pct, str(zone_cov_map)]
	)

	# 8. Headless MultiMesh sidecar & SeedReliefProbe transform recovery audit
	var sidecar_audit: Dictionary = _audit_multimesh_sidecars(_renderer)
	_check(int(sidecar_audit["mmi_count"]) > 0, "instantiated MultiMeshInstance3D batches (%d)" % int(sidecar_audit["mmi_count"]))
	_check(int(sidecar_audit["missing_meta_count"]) == 0, "every MultiMeshInstance3D stores instance_transforms, instance_transforms_12, and authoritative_instance_ids")
	_check(int(sidecar_audit["identity_origin_batches"]) == 0, "zero dummy identity-only transform sidecars")

	var probe_cams: Array = [{
		"id": "H2_test",
		"pos": [-321.0, 35.62, -452.0],
		"look_at": [-380.0, 24.0, -395.0],
		"fov_deg": 60.0,
		"far_m": 600.0,
	}]
	var probe_metrics: Dictionary = RELIEF_PROBE_SCRIPT.call("capture_geometry_metrics", _stage, probe_cams, {}) as Dictionary
	var mm_probe: Dictionary = (probe_metrics.get("scene_geometry", {}) as Dictionary).get("multimesh", {}) as Dictionary
	_check(int(mm_probe.get("unrecovered_dummy_instances", 1)) == 0, "SeedReliefProbe recovers 100 percent of habitat MultiMesh transforms under --headless (unrecovered=%d)" % int(mm_probe.get("unrecovered_dummy_instances", -1)))
	_check(int(mm_probe.get("recovered_instances", 0)) > 0, "SeedReliefProbe recovered %d real MultiMesh instances" % int(mm_probe.get("recovered_instances", 0)))

	# 9. Quality-Tier Matrix: Low -> Medium -> High -> Ultra
	#    Assert 100% identical authoritative instance_id set, 0 collider drift, and <= 250k visible triangles!
	var baseline_auth_ids: PackedInt64Array = _renderer.call("get_authoritative_instance_ids") as PackedInt64Array
	var baseline_trunks: int = int(stats_high.get("collision_trunk_count", 0))
	var baseline_tile_data: Dictionary = _renderer.call("get_tile_authoritative_data", "-14_-14") as Dictionary
	var baseline_positions: PackedVector3Array = baseline_tile_data.get("positions", PackedVector3Array()) as PackedVector3Array

	var tier_tris: Dictionary = {}
	var tier_grass_vis: Dictionary = {}
	var tier_proxies: Dictionary = {}

	for tier_name: String in ["Low", "Medium", "High", "Ultra"]:
		_renderer.call("set_quality_tier", tier_name)
		var tst: Dictionary = _renderer.call("get_active_stats") as Dictionary
		var cur_ids: PackedInt64Array = _renderer.call("get_authoritative_instance_ids") as PackedInt64Array
		var cur_trunks: int = int(tst.get("collision_trunk_count", -1))
		var cur_tile: Dictionary = _renderer.call("get_tile_authoritative_data", "-14_-14") as Dictionary
		var cur_pos: PackedVector3Array = cur_tile.get("positions", PackedVector3Array()) as PackedVector3Array
		var vis_tris: int = int(tst.get("estimated_visible_triangles", 999999))

		_check(cur_ids == baseline_auth_ids, "quality tier %s preserves 100 percent identical authoritative instance_id set (0 drift)" % tier_name)
		_check(cur_trunks == baseline_trunks, "quality tier %s preserves 100 percent identical collision trunk count (%d)" % [tier_name, cur_trunks])
		_check(cur_pos == baseline_positions, "quality tier %s preserves 100 percent identical authoritative positions" % tier_name)
		_check(vis_tris > 0 and vis_tris <= TRIANGLE_BUDGET, "quality tier %s visible vegetation triangles %d <= %d budget" % [tier_name, vis_tris, TRIANGLE_BUDGET])
		_check(bool(tst.get("within_triangle_budget", false)), "quality tier %s within_triangle_budget == true" % tier_name)

		tier_tris[tier_name] = vis_tris
		tier_grass_vis[tier_name] = int(tst.get("visible_grass_instance_count", 0))
		tier_proxies[tier_name] = int(tst.get("crown_proxy_count", 0))

	_check(
		int(tier_grass_vis["Low"]) <= int(tier_grass_vis["Medium"])
		and int(tier_grass_vis["Medium"]) <= int(tier_grass_vis["High"])
		and int(tier_grass_vis["High"]) <= int(tier_grass_vis["Ultra"]),
		"visual grass density scales monotonically Low <= Medium <= High <= Ultra (%s)" % str(tier_grass_vis)
	)

	# 10. Live Root Re-Sampling Callback (`support_fn`) Verification
	#     Shift ground elevation synthetically by +1.50 m via support_fn and assert roots embed
	#     strictly within [0.08..0.20 m] with zero floating trunks!
	var reground_target_key: String = "-14_-14"
	var support_offset_m: float = 1.50
	var shifted_support := func(x: float, z: float) -> Dictionary:
		var base_sup: Dictionary = _rust_node.call("sample_habitat_ground_support_v5", x, z) as Dictionary
		if not bool(base_sup.get("ok", false)):
			return {"ok": false}
		return {
			"ok": true,
			"y_m": float(base_sup["y_m"]) + support_offset_m,
			"slope_rad": float(base_sup.get("slope_rad", 0.0)),
		}
	var rg_res: Dictionary = _renderer.call("reground_tile", reground_target_key, shifted_support) as Dictionary
	_check(bool(rg_res.get("ok", false)), "reground_tile(%s) succeeded" % reground_target_key)
	_check(int(rg_res.get("updated_count", 0)) > 0, "reground_tile updated %d live roots" % int(rg_res.get("updated_count", 0)))
	_check(
		float(rg_res.get("min_embed_m", 0.0)) >= 0.079 and float(rg_res.get("max_embed_m", 1.0)) <= 0.201,
		"live root re-sampling keeps embedment strictly in [0.08..0.20 m] (got %.4f..%.4f)" % [float(rg_res.get("min_embed_m", 0.0)), float(rg_res.get("max_embed_m", 0.0))]
	)

	var after_rg: Dictionary = _renderer.call("get_tile_authoritative_data", reground_target_key) as Dictionary
	var rg_positions: PackedVector3Array = after_rg.get("positions", PackedVector3Array()) as PackedVector3Array
	var floating_after_rg: int = 0
	for i: int in range(mini(rg_positions.size(), 64)):
		var p: Vector3 = rg_positions[i]
		var s_live: Dictionary = shifted_support.call(p.x, p.z) as Dictionary
		if bool(s_live.get("ok", false)):
			var delta: float = float(s_live["y_m"]) - p.y
			if delta < 0.079 or delta > 0.201:
				floating_after_rg += 1
	_check(floating_after_rg == 0, "zero floating trunks after live support_fn re-grounding (violations=%d)" % floating_after_rg)

	# 11. Stale Revision Rejection Verification
	var rev2_pkt: Dictionary = _rust_node.call("sample_habitat_tile_v5", -14, -14, TILE_SIZE_M, 2) as Dictionary
	var rev2_node: Variant = _renderer.call("apply_habitat_tile", rev2_pkt, 2, _hydrator)
	_check(rev2_node is Node3D, "apply_habitat_tile accepts newer revision=2")
	_check(int(_renderer.call("get_current_revision")) == 2, "current_revision advanced to 2")

	var stale_pkt: Dictionary = _rust_node.call("sample_habitat_tile_v5", -14, -14, TILE_SIZE_M, 1) as Dictionary
	var stale_node: Variant = _renderer.call("apply_habitat_tile", stale_pkt, 1, _hydrator)
	_check(stale_node == null, "stale revision=1 packet rejected cleanly (returned null)")
	var post_stale_stats: Dictionary = _renderer.call("get_active_stats") as Dictionary
	_check(int(post_stale_stats.get("rejected_stale_packets", 0)) >= 1, "rejected_stale_packets counter incremented (%d)" % int(post_stale_stats.get("rejected_stale_packets", 0)))
	var tile_rev_after: int = int((_renderer.call("get_tile_authoritative_data", "-14_-14") as Dictionary).get("revision", 0))
	_check(tile_rev_after == 2, "tile revision remained 2 after stale packet rejection")

	# Eviction check
	_renderer.call("evict_tile", "-14_-14")
	_check(not bool(_renderer.call("has_tile", "-14_-14")), "evict_tile removed tile -14_-14 cleanly")
	_check(int((_renderer.call("get_active_stats") as Dictionary).get("tile_count", 0)) == 44, "tile_count decremented to 44 after eviction")

	# 12. SeedMicroLandscapeRuntime v0.5 Delegation Check
	_runtime = MICRO_RUNTIME_SCRIPT.new() as Node3D
	_runtime.name = "SeedMicroLandscapeRuntimeV5Check"
	_stage.add_child(_runtime)
	var rt_cfg: Dictionary = _runtime.call("configure_habitat_v5", TEST_SEED, _plan_json, _hydrator) as Dictionary
	_check(bool(rt_cfg.get("ok", false)), "SeedMicroLandscapeRuntime.configure_habitat_v5 succeeded")
	if not FileAccess.file_exists(CATALOG_MANIFEST_PATH) and FileAccess.file_exists(manifest_path):
		var rt_hr: Node3D = _runtime.call("get_habitat_renderer") as Node3D
		if rt_hr != null:
			rt_hr.call("set_catalog_override_dir", manifest_path.get_base_dir())
	var rt_tile: Variant = _runtime.call("stream_habitat_tile_v5", -14, -14, TILE_SIZE_M, 1, _hydrator)
	_check(rt_tile is Node3D, "SeedMicroLandscapeRuntime.stream_habitat_tile_v5 instantiated tile")
	_runtime.call("set_habitat_quality_tier", "Medium")
	var rt_stats: Dictionary = _runtime.call("get_habitat_stats") as Dictionary
	_check(int(rt_stats.get("tile_count", 0)) == 1 and int(rt_stats.get("authoritative_instance_count", 0)) > 0, "SeedMicroLandscapeRuntime delegates habitat stats cleanly (instances=%d)" % int(rt_stats.get("authoritative_instance_count", 0)))
	_runtime.call("evict_habitat_tile_v5", "-14_-14")
	_check(int((_runtime.call("get_habitat_stats") as Dictionary).get("tile_count", 1)) == 0, "SeedMicroLandscapeRuntime.evict_habitat_tile_v5 cleared tile")

	_report = {
		"tiles": 45,
		"total_instances": total_sampled_instances,
		"canopy": int(stats_high.get("canopy_count", 0)),
		"sapling": int(stats_high.get("sapling_count", 0)),
		"shrub": int(stats_high.get("shrub_count", 0)),
		"grass": int(stats_high.get("grass_count", 0)),
		"wildflower": int(stats_high.get("wildflower_count", 0)),
		"boulder": int(stats_high.get("boulder_count", 0)),
		"south_bluff_canopy_pct": snappedf(south_bluff_canopy_pct, 0.01),
		"peak_forest_tile_canopy_pct": snappedf(peak_tile_cov_pct, 0.01),
		"zone_canopy": zone_cov_map,
		"tier_tris": tier_tris,
		"tier_proxies": tier_proxies,
		"tier_grass_vis": tier_grass_vis,
		"catalog_species": int(stats_high.get("resolved_catalog_species_count", 0)),
		"fallback_species": int(stats_high.get("fallback_species_count", 0)),
		"probe_recovered_mm": int(mm_probe.get("recovered_instances", 0)),
	}


func _phase_1_teardown() -> void:
	if _runtime != null and is_instance_valid(_runtime):
		_runtime.call("clear_world")
		if _runtime.get_parent() != null:
			_runtime.get_parent().remove_child(_runtime)
		_runtime.free()
		_runtime = null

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


func _phase_2_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans <= _baseline_orphans, "0 orphan node leaks after teardown (baseline=%d final=%d)" % [_baseline_orphans, final_orphans])

	if _failures.is_empty():
		print(
			"PASS headless_v05_habitat checks=%d tiles=%d instances=%d (canopy=%d sapling=%d shrub=%d grass=%d wildflower=%d boulder=%d) peak_forest_tile_canopy=%.2f%% forestable_zones_canopy=%.2f%% catalog_species=%d fallback=%d tier_tris=%s tier_proxies=%s tier_grass_vis=%s probe_mm=%d orphans=%d"
			% [
				_checks,
				int(_report.get("tiles", 0)),
				int(_report.get("total_instances", 0)),
				int(_report.get("canopy", 0)),
				int(_report.get("sapling", 0)),
				int(_report.get("shrub", 0)),
				int(_report.get("grass", 0)),
				int(_report.get("wildflower", 0)),
				int(_report.get("boulder", 0)),
				float(_report.get("peak_forest_tile_canopy_pct", 0.0)),
				float(_report.get("south_bluff_canopy_pct", 0.0)),
				int(_report.get("catalog_species", 0)),
				int(_report.get("fallback_species", 0)),
				str(_report.get("tier_tris", {})),
				str(_report.get("tier_proxies", {})),
				str(_report.get("tier_grass_vis", {})),
				int(_report.get("probe_recovered_mm", 0)),
				final_orphans - _baseline_orphans,
			]
		)
		quit(0)
	else:
		print("DIAGNOSTIC report=%s" % str(_report))
		for f: String in _failures:
			push_error("FAIL headless_v05_habitat: " + f)
		quit(1)


# ==============================================================================
# Independent Geometry, Protected Volume, Sightline & Canopy Auditors
# ==============================================================================

func _measure_forestable_canopy_coverage(
	poly: Array,
	canopy_xzc: Array[Vector3],
	protected_vols: Array,
	parcels: Array,
	view_corridors: Array,
	step_m: float
) -> Dictionary:
	if poly.size() < 3:
		return {"forestable_samples": 0, "covered_samples": 0, "pct": 0.0}
	var min_x: float = INF
	var max_x: float = -INF
	var min_z: float = INF
	var max_z: float = -INF
	for pt_v: Variant in poly:
		var pt: Array = pt_v as Array
		var px: float = float(pt[0])
		var pz: float = float(pt[1])
		min_x = minf(min_x, px)
		max_x = maxf(max_x, px)
		min_z = minf(min_z, pz)
		max_z = maxf(max_z, pz)

	var nx: int = maxi(1, int(ceil((max_x - min_x) / step_m)))
	var nz: int = maxi(1, int(ceil((max_z - min_z) / step_m)))
	var forestable: int = 0
	var covered: int = 0
	var raw_inside: int = 0
	var raw_covered: int = 0

	for iz: int in range(nz):
		var z: float = min_z + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var x: float = min_x + (float(ix) + 0.5) * step_m
			if not _point_in_poly_xz(x, z, poly):
				continue
			raw_inside += 1
			var hit_crown: bool = false
			for c: Vector3 in canopy_xzc:
				var dx: float = x - c.x
				var dz: float = z - c.y
				if dx * dx + dz * dz <= c.z * c.z:
					hit_crown = true
					break
			if hit_crown:
				raw_covered += 1

			# Evaluate whether (x, z) is truly forestable soil according to habitat.rs ecology
			# (above sea level, slope <= 38 deg, non-scree, non-cliff-face, soil >= 0.14m,
			#  outside protected volumes, parcels, and sightline corridors).
			var sup: Dictionary = _rust_node.call("sample_habitat_ground_support_v5", x, z) as Dictionary
			if not bool(sup.get("ok", false)) or not bool(sup.get("canopy_suitable", false)):
				continue
			var sy: float = float(sup["y_m"])
			if _intrudes_any_protected_volume(x, z, sy - 0.15, sy + 10.0, protected_vols):
				continue
			if _point_in_any_parcel(x, z, parcels):
				continue
			if _violates_any_view_corridor(x, z, sy + 10.0, 3.25, view_corridors):
				continue

			forestable += 1
			if hit_crown:
				covered += 1

	return {
		"forestable_samples": forestable,
		"covered_samples": covered,
		"pct": snappedf((float(covered) / float(forestable)) * 100.0, 0.01) if forestable > 0 else 0.0,
		"raw_pct": snappedf((float(raw_covered) / float(raw_inside)) * 100.0, 0.01) if raw_inside > 0 else 0.0,
	}


func _point_in_any_parcel(x: float, z: float, parcels: Array) -> bool:
	for pv: Variant in parcels:
		var pd: Dictionary = pv as Dictionary
		var poly: Array = pd.get("polygonXZ", []) as Array
		if _point_in_poly_xz(x, z, poly):
			return true
	return false


func _intrudes_any_protected_volume(
	x: float,
	z: float,
	y_min: float,
	y_max: float,
	vols: Array
) -> bool:
	for v_raw: Variant in vols:
		var v: Dictionary = v_raw as Dictionary
		var min_y: float = float(v.get("minY", -1e6))
		var max_y: float = float(v.get("maxY", 1e6))
		var pad: float = maxf(float(v.get("clearanceM", 0.0)), 0.0)
		if y_max < min_y - pad or y_min > max_y + pad:
			continue
		var geom: Dictionary = v.get("geometry", {}) as Dictionary
		var shape: String = str(geom.get("shape", "")).to_lower()
		match shape:
			"aabb_xz", "aabb":
				var mn: Array = geom.get("minXZ", [0.0, 0.0]) as Array
				var mx: Array = geom.get("maxXZ", [0.0, 0.0]) as Array
				if x >= float(mn[0]) - pad and x <= float(mx[0]) + pad and z >= float(mn[1]) - pad and z <= float(mx[1]) + pad:
					return true
			"cylinder_xz", "cylinder":
				var c: Array = geom.get("centerXZ", [0.0, 0.0]) as Array
				var r: float = float(geom.get("radiusM", 0.0)) + pad
				var dx: float = x - float(c[0])
				var dz: float = z - float(c[1])
				if dx * dx + dz * dz <= r * r:
					return true
			"corridor_xz":
				var pts: Array = geom.get("polylineXZ", []) as Array
				var hw: float = float(geom.get("halfWidthM", 2.0)) + pad
				for i: int in range(pts.size() - 1):
					var a: Array = pts[i] as Array
					var b: Array = pts[i + 1] as Array
					if _point_to_seg_dist_2d(x, z, float(a[0]), float(a[1]), float(b[0]), float(b[1])) <= hw:
						return true
	return false


func _violates_any_view_corridor(
	x: float,
	z: float,
	top_y: float,
	horizontal_pad_m: float,
	corridors: Array
) -> bool:
	for c_raw: Variant in corridors:
		var c: Dictionary = c_raw as Dictionary
		var cam_v: Variant = c.get("camera", null)
		var cam_arr: Array = []
		if cam_v is Array:
			cam_arr = cam_v as Array
		elif cam_v is Dictionary:
			cam_arr = (cam_v as Dictionary).get("posXYZ", []) as Array
		var tgt_arr: Array = c.get("targetPeakXYZ", []) as Array
		if cam_arr.size() < 3 or tgt_arr.size() < 3:
			continue
		var cx: float = float(cam_arr[0])
		var cy: float = float(cam_arr[1])
		var cz: float = float(cam_arr[2])
		var tx: float = float(tgt_arr[0])
		var ty: float = float(tgt_arr[1])
		var tz: float = float(tgt_arr[2])
		var dx: float = tx - cx
		var dz: float = tz - cz
		var dist_h: float = sqrt(dx * dx + dz * dz)
		if dist_h < 1e-3:
			continue
		var dir_x: float = dx / dist_h
		var dir_z: float = dz / dist_h
		var px: float = x - cx
		var pz: float = z - cz
		var s: float = px * dir_x + pz * dir_z
		if s <= 0.0 or s > dist_h:
			continue
		var perp: float = absf(px * dir_z - pz * dir_x)
		var half_deg: float = float(c.get("halfAngleDeg", 12.0))
		var cone_hw: float = maxf(s * tan(deg_to_rad(half_deg)), 1.5)
		if perp > cone_hw + horizontal_pad_m:
			continue
		var clearance_m: float = maxf(float(c.get("clearanceM", 2.0)), 0.0)
		var h_clear: float = cy + (s / dist_h) * (ty - cy) - clearance_m
		if top_y > h_clear + 1e-3:
			return true
	return false


func _point_in_poly_xz(x: float, z: float, poly: Array) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var a: Array = poly[j] as Array
		var b: Array = poly[i] as Array
		var ax: float = float(a[0])
		var az: float = float(a[1])
		var bx: float = float(b[0])
		var bz: float = float(b[1])
		if ((bz > z) != (az > z)) and (x < (ax - bx) * (z - bz) / (az - bz) + bx):
			inside = not inside
		j = i
	return inside


func _point_to_seg_dist_2d(px: float, pz: float, ax: float, az: float, bx: float, bz: float) -> float:
	var vx: float = bx - ax
	var vz: float = bz - az
	var len_sq: float = vx * vx + vz * vz
	if len_sq <= 1e-9:
		return Vector2(px - ax, pz - az).length()
	var t: float = clampf(((px - ax) * vx + (pz - az) * vz) / len_sq, 0.0, 1.0)
	return Vector2(px - (ax + t * vx), pz - (az + t * vz)).length()


func _fallback_layer_height(layer: int, sc: float) -> float:
	match layer:
		LAYER_CANOPY_TREE:
			return 9.8 * sc
		LAYER_SAPLING:
			return 4.2 * sc
		LAYER_SHRUB:
			return 1.35 * sc
		LAYER_BOULDER:
			return 1.45 * sc
		_:
			return 0.48 * sc


func _audit_multimesh_sidecars(root_node: Node) -> Dictionary:
	var out: Dictionary = {
		"mmi_count": 0,
		"missing_meta_count": 0,
		"identity_origin_batches": 0,
	}
	_walk_mmi_audit(root_node, out)
	return out


func _walk_mmi_audit(node: Node, out: Dictionary) -> void:
	if node is MultiMeshInstance3D:
		var mmi: MultiMeshInstance3D = node as MultiMeshInstance3D
		var mm: MultiMesh = mmi.multimesh
		if mm != null and mm.instance_count > 0:
			out["mmi_count"] = int(out["mmi_count"]) + 1
			var ic: int = mm.instance_count
			var ok_xfs: bool = mmi.has_meta("instance_transforms") and (mmi.get_meta("instance_transforms") is Array) and (mmi.get_meta("instance_transforms") as Array).size() == ic
			var ok_12: bool = mmi.has_meta("instance_transforms_12") and (mmi.get_meta("instance_transforms_12") is PackedFloat32Array) and (mmi.get_meta("instance_transforms_12") as PackedFloat32Array).size() == ic * 12
			var ok_ids: bool = mmi.has_meta("authoritative_instance_ids") and (mmi.get_meta("authoritative_instance_ids") is PackedInt64Array) and (mmi.get_meta("authoritative_instance_ids") as PackedInt64Array).size() == ic
			if not (ok_xfs and ok_12 and ok_ids):
				out["missing_meta_count"] = int(out["missing_meta_count"]) + 1
			else:
				var arr: Array = mmi.get_meta("instance_transforms") as Array
				var any_non_origin: bool = false
				for k: int in range(mini(ic, 8)):
					var xf: Transform3D = arr[k] as Transform3D
					if xf.origin.length_squared() > 1.0:
						any_non_origin = true
						break
				if not any_non_origin:
					out["identity_origin_batches"] = int(out["identity_origin_batches"]) + 1
	for ch: Node in node.get_children():
		_walk_mmi_audit(ch, out)


func _count_box_meshes(node: Node) -> int:
	var c: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		c += 1
	elif node is MultiMeshInstance3D:
		var mm: MultiMesh = (node as MultiMeshInstance3D).multimesh
		if mm != null and mm.mesh is BoxMesh:
			c += 1
	for ch: Node in node.get_children():
		c += _count_box_meshes(ch)
	return c
