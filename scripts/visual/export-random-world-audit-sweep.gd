extends SceneTree
## Randomized Multi-Location World Audit Sweep Exporter (WP-TEMPLATE-BLOCKS-5CAPITALS).
##
## Strictly headless:
##   godot --headless --path godot --script ../scripts/visual/export-random-world-audit-sweep.gd -- \
##     --out-dir /abs/snapshot/dir [--shots s1,s2] [--width 1600] [--height 900]
##
## Exports 8 DIVERSE, NON-OVERFITTED viewpoints spanning all 5 capitals + 2 distinct
## procedural settlements (secondary town + live Rust-streamed procedural village/farmstead):
##   01_greyharbor_acropolis_blocks         - Greyharbor acropolis & sanctuary precinct (proves old empty slab is gone!)
##   02_greyharbor_random_street_compound   - Greyharbor Artisan Guild Terrace street rows & residential compounds
##   03_copperanvil_forge_district          - Copperanvil (Ironvein) terraced volcanic forge compounds & streets
##   04_morningstar_sunstone_plaza_blocks   - Morningstar (Dawncrest) sunstone plaza enclosure & avenue blocks
##   05_emeraldbough_sylvan_compound        - Emeraldbough (Whitebirch) sylvan cloister compound & canal streets
##   06_ironthorn_alpine_bastion_blocks     - Ironthorn (Frostgate) alpine bastion, garrison & residential blocks
##   07_procedural_town_random_a            - Regional secondary town `town_oak_ring` (whispering_forest)
##   08_procedural_village_and_road_b       - Live procedural Rust-streamed village (`hamlet_green_block` + `rural_farmstead_cluster`) + road verge

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const AssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const AtmosphereWeatherV2Script = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const HorizonScript = preload("res://scripts/horizon.gd")
const HabitatRendererScript = preload("res://scripts/seed_habitat_renderer.gd")
const RegionalStreamScript = preload("res://scripts/seed_regional_stream.gd")
const FixturePoolScript = preload("res://scripts/seed_fixture_lighting.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const MeshUploader = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "High"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const ALL_SHOTS: Array[String] = [
	"01_greyharbor_acropolis_blocks",
	"02_greyharbor_random_street_compound",
	"03_copperanvil_forge_district",
	"04_morningstar_sunstone_plaza_blocks",
	"05_emeraldbough_sylvan_compound",
	"06_ironthorn_alpine_bastion_blocks",
	"07_procedural_town_random_a",
	"08_procedural_village_and_road_b",
]

var _out_dir: String = ""
var _selected_shots: Array[String] = []
var _viewport_w: int = 1600
var _viewport_h: int = 900
var _atlas: Dictionary = {}
var _manifest_shots: Array[Dictionary] = []
var _errors: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


static func _write_json(path_str: String, payload: Variant) -> void:
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	if fh == null:
		return
	fh.store_string(JSON.stringify(payload, "  ") + "\n")
	fh.close()


func _want(shot_id: String) -> bool:
	return _selected_shots.has(shot_id)


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		printerr("BLOCK_SWEEP: Must run strictly with godot --headless")
		quit(1)
		return

	var args: PackedStringArray = OS.get_cmdline_user_args()
	var i: int = 0
	while i < args.size():
		var tok: String = str(args[i])
		if (tok == "--out-dir" or tok == "--export-dir") and i + 1 < args.size():
			_out_dir = str(args[i + 1]).strip_edges()
			i += 2
		elif tok == "--shots" and i + 1 < args.size():
			for s: String in str(args[i + 1]).split(",", false):
				var cs: String = s.strip_edges()
				if not cs.is_empty():
					_selected_shots.append(cs)
			i += 2
		elif tok == "--width" and i + 1 < args.size():
			_viewport_w = maxi(320, int(args[i + 1]))
			i += 2
		elif tok == "--height" and i + 1 < args.size():
			_viewport_h = maxi(180, int(args[i + 1]))
			i += 2
		else:
			i += 1

	if _out_dir.is_empty():
		printerr("BLOCK_SWEEP: Missing --out-dir")
		quit(1)
		return
	if _selected_shots.is_empty():
		_selected_shots = ALL_SHOTS.duplicate()

	DirAccess.make_dir_recursive_absolute(_out_dir)
	root.size = Vector2i(_viewport_w, _viewport_h)
	await process_frame

	if not ClassDB.class_exists(&"SeedPropPlacementNode"):
		GDExtensionManager.load_extension("res://seed_gdext.gdextension")

	_atlas = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH)) as Dictionary

	if _want("01_greyharbor_acropolis_blocks") or _want("02_greyharbor_random_street_compound"):
		await _export_greyharbor_shots()

	if _want("03_copperanvil_forge_district"):
		await _export_capital_shot(
			"03_copperanvil_forge_district",
			"../data/worldgen/capitals/copperanvil_masterplan.v1.json",
			Vector3(-4286.0, 172.0, -1688.0),
			Vector3(-4418.0, 136.0, -1815.0),
			66.0,
			"noon_clear",
			0.58
		)

	if _want("04_morningstar_sunstone_plaza_blocks"):
		await _export_capital_shot(
			"04_morningstar_sunstone_plaza_blocks",
			"../data/worldgen/capitals/morningstar_masterplan.v1.json",
			Vector3(3978.0, 56.0, 996.0),
			Vector3(3948.0, 22.0, 845.0),
			66.0,
			"noon_clear",
			0.62
		)

	if _want("05_emeraldbough_sylvan_compound"):
		await _export_capital_shot(
			"05_emeraldbough_sylvan_compound",
			"../data/worldgen/capitals/emeraldbough_masterplan.v1.json",
			Vector3(4212.0, 96.0, -1974.0),
			Vector3(4348.0, 62.0, -2120.0),
			66.0,
			"noon_clear",
			0.60
		)

	if _want("06_ironthorn_alpine_bastion_blocks"):
		await _export_capital_shot(
			"06_ironthorn_alpine_bastion_blocks",
			"../data/worldgen/capitals/ironthorn_masterplan.v1.json",
			Vector3(-848.0, 256.0, -5332.0),
			Vector3(-985.0, 218.0, -5515.0),
			66.0,
			"noon_clear",
			0.58
		)

	if _want("07_procedural_town_random_a"):
		await _export_secondary_town_shot("07_procedural_town_random_a", "town_oak_ring")

	if _want("08_procedural_village_and_road_b"):
		await _export_procedural_village_shot("08_procedural_village_and_road_b")

	PlazaRuntime.clear_static_cache()
	TerracePlan.clear_static_cache()
	await process_frame
	await process_frame

	var summary := {
		"schema": "template_blocks_random_sweep_v1",
		"ok": _errors.is_empty(),
		"viewport": [_viewport_w, _viewport_h],
		"exported_count": _manifest_shots.size(),
		"errors": _errors,
		"shots": _manifest_shots,
	}
	_write_json(_out_dir.path_join("sweep_export_summary.json"), summary)
	print("BLOCK_SWEEP_EXPORT_DONE ok=%s shots=%d errors=%d" % [str(_errors.is_empty()), _manifest_shots.size(), _errors.size()])
	quit(0 if _errors.is_empty() else 1)


func _export_shot_from_root(
	shot_id: String,
	scene_root: Node3D,
	eye: Vector3,
	target: Vector3,
	fov_deg: float,
	extra_meta: Dictionary = {},
	far_m: float = 4200.0
) -> bool:
	var prev_cams: Array[Camera3D] = []
	for ec_v: Node in scene_root.find_children("*", "Camera3D", true, false):
		var ec: Camera3D = ec_v as Camera3D
		if ec != null and ec.current:
			prev_cams.append(ec)
			ec.current = false

	var cam := Camera3D.new()
	cam.name = "SweepAuditCamera"
	cam.fov = fov_deg
	cam.near = 0.1
	cam.far = far_m
	scene_root.add_child(cam)
	cam.global_position = eye
	cam.look_at(target, Vector3.UP)
	cam.current = true
	await process_frame

	for hz_name: String in ["MasterplanHorizon", "TownHorizon"]:
		var hz: Node = scene_root.get_node_or_null(hz_name)
		if hz != null and hz.has_method("rebuild_relief_rings_atomic"):
			hz.call("rebuild_relief_rings_atomic", eye)

	var shot_dir: String = _out_dir.path_join(shot_id)
	DirAccess.make_dir_recursive_absolute(shot_dir)
	var exp_res: Dictionary = Exporter.export_world_dump(scene_root, {
		"camera_id": shot_id,
		"camera_node": cam,
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
		"out_dir": shot_dir,
		"viewport_size": Vector2(_viewport_w, _viewport_h),
		"cam_pos": eye,
		"look_at_pos": target,
		"stream_focus_pos": eye,
		"fov_deg": fov_deg,
		"far_m": far_m,
		"skip_hud": true,
		"enable_frustum_culling": true,
	})
	cam.current = false
	scene_root.remove_child(cam)
	cam.free()
	for ec: Camera3D in prev_cams:
		if is_instance_valid(ec):
			ec.current = true

	var ok: bool = bool(exp_res.get("ok", false))
	if not ok:
		var err_s: String = "%s export failed: %s" % [shot_id, str(exp_res.get("error", "unknown"))]
		_errors.append(err_s)
		printerr("BLOCK_SWEEP_FAIL ", err_s)
		return false

	var dump: Dictionary = exp_res.get("world_dump", {}) as Dictionary
	var rec := {
		"id": shot_id,
		"ok": true,
		"eye": [eye.x, eye.y, eye.z],
		"target": [target.x, target.y, target.z],
		"fov_deg": fov_deg,
		"hydrated_assets": (dump.get("hydrated_assets", []) as Array).size(),
		"instanced_glb_batches": (dump.get("instanced_glb_batches", []) as Array).size(),
		"array_meshes": (dump.get("array_meshes", []) as Array).size(),
		"multimeshes": (dump.get("multimeshes", []) as Array).size(),
		"geometry_digest": str(exp_res.get("geometry_digest", "")),
	}
	for k: Variant in extra_meta.keys():
		rec[str(k)] = extra_meta[k]
	_manifest_shots.append(rec)
	print("BLOCK_SWEEP_OK %s glbs=%d inst_batches=%d mm=%d arr=%d" % [
		shot_id,
		int(rec["hydrated_assets"]),
		int(rec["instanced_glb_batches"]),
		int(rec["multimeshes"]),
		int(rec["array_meshes"]),
	])
	return true


func _export_greyharbor_shots() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan(MasterplanLoader.DEFAULT_GREYHARBOR_REL_PATH)
	if mp.is_empty():
		_errors.append("Failed to load Greyharbor masterplan")
		return
	var hyd := MasterplanHydratorScript.new()
	var res: Dictionary = hyd.hydrate_masterplan(mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"weather_condition": "noon_clear",
		"day_phase": 0.60,
		"quality_tier": QUALITY_TIER,
	})
	var scene_root: Node3D = res.get("root", null) as Node3D
	if not bool(res.get("ok", false)) or scene_root == null:
		_errors.append("Greyharbor hydrate failed: " + str(res.get("errors", [])))
		hyd.cleanup()
		return
	root.add_child(scene_root)
	await process_frame

	var bt_summary: Dictionary = scene_root.get_meta("block_templates_summary", {}) as Dictionary

	if _want("01_greyharbor_acropolis_blocks"):
		# Match the exact acropolis vantage from user critique Shot 01 so improvement is 1:1 comparable!
		await _export_shot_from_root(
			"01_greyharbor_acropolis_blocks",
			scene_root,
			Vector3(294.0, 174.0, -1012.0),
			Vector3(368.0, 138.0, -1108.0),
			64.0,
			{"city_id": "pilot_port_hydro_megacity", "district": "acropolis_citadel", "block_templates": bt_summary}
		)

	if _want("02_greyharbor_random_street_compound"):
		# Different Greyharbor district: Artisan Guild Terrace oblique street & residential courtyard compounds
		await _export_shot_from_root(
			"02_greyharbor_random_street_compound",
			scene_root,
			Vector3(26.0, 68.0, -596.0),
			Vector3(-76.0, 44.0, -692.0),
			64.0,
			{"city_id": "pilot_port_hydro_megacity", "district": "artisan_guild_terrace", "block_templates": bt_summary}
		)

	hyd.cleanup()
	await process_frame


func _export_capital_shot(
	shot_id: String,
	bp_rel: String,
	eye: Vector3,
	target: Vector3,
	fov_deg: float,
	weather: String,
	day_phase: float
) -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan(bp_rel)
	if mp.is_empty():
		_errors.append("Failed to load masterplan: " + bp_rel)
		return
	var hyd := MasterplanHydratorScript.new()
	var res: Dictionary = hyd.hydrate_masterplan(mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"weather_condition": weather,
		"day_phase": day_phase,
		"quality_tier": QUALITY_TIER,
	})
	var scene_root: Node3D = res.get("root", null) as Node3D
	if not bool(res.get("ok", false)) or scene_root == null:
		_errors.append("Hydrate failed for %s: %s" % [shot_id, str(res.get("errors", []))])
		hyd.cleanup()
		return
	root.add_child(scene_root)
	await process_frame

	var bt_summary: Dictionary = scene_root.get_meta("block_templates_summary", {}) as Dictionary
	await _export_shot_from_root(
		shot_id,
		scene_root,
		eye,
		target,
		fov_deg,
		{"city_id": str(mp.get("cityId", "")), "block_templates": bt_summary}
	)

	hyd.cleanup()
	await process_frame


static func _build_v2_town_terrain(
	center_xz: Vector2,
	half_extent_m: float,
	step_m: float,
	ground_fn: Callable,
	kit_id: int
) -> MeshInstance3D:
	var nx: int = int(round((half_extent_m * 2.0) / step_m)) + 1
	var nz: int = nx
	var origin := Vector2(center_xz.x - half_extent_m, center_xz.y - half_extent_m)
	var heights := PackedFloat32Array()
	var mask := PackedByteArray()
	var kits := PackedByteArray()
	heights.resize(nx * nz)
	mask.resize(nx * nz)
	kits.resize(nx * nz)
	for iz: int in range(nz):
		var wz: float = origin.y + float(iz) * step_m
		for ix: int in range(nx):
			var wx: float = origin.x + float(ix) * step_m
			var g: Dictionary = ground_fn.call(wx, wz) as Dictionary
			var gi: int = iz * nx + ix
			heights[gi] = float(g.get("height_m", 40.0))
			mask[gi] = 1
			kits[gi] = kit_id

	var mat: ShaderMaterial = GroundMaterial.shared()
	var arrays: Array = MeshUploader.build_ground_arrays({
		"heights": heights,
		"nx": nx,
		"nz": nz,
		"cell_m": step_m,
		"origin": origin,
		"kits": kits,
		"step_m": 0.25,
		"pre_quantized": false,
		"mask": mask,
		"skirt_m": 1.5,
	})
	var am: ArrayMesh = MeshUploader.upload_ground_arrays(arrays, mat)
	var mi := MeshInstance3D.new()
	mi.name = "RegionalTownTerrainV2"
	mi.mesh = am
	mi.material_override = mat
	mi.set_meta("mesh_source", "regional_town_audit_terrain")
	mi.set_meta("chunk_coord", [int(floor(center_xz.x / 64.0)), int(floor(center_xz.y / 64.0))])
	mi.set_meta("surface_zone", "natural")
	mi.set_meta("surface_zone_id", 0)
	mi.set_meta("owner_id", "terrain_regional_audit")
	mi.set_meta("category", "terrain")
	return mi


func _attach_outdoor_lighting(stage: Node3D, focus_pos: Vector3, day_phase: float = 0.60) -> void:
	var horizon_node: Node = HorizonScript.new() as Node
	horizon_node.name = "TownHorizon"
	stage.add_child(horizon_node)
	horizon_node.call("attach_to_world", horizon_node, WORLD_SEED, [], null, focus_pos, 150.0)

	var lighting := Node3D.new()
	lighting.name = "Lighting"
	stage.add_child(lighting)
	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	sun.shadow_enabled = true
	lighting.add_child(sun)
	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	wenv.environment = Environment.new()
	lighting.add_child(wenv)
	var wv2: Node3D = AtmosphereWeatherV2Script.new() as Node3D
	wv2.name = "MasterplanAtmosphereV2"
	wv2.call("attach_to_world", lighting, sun, wenv, [], [], [])
	wv2.call("apply_condition", "noon_clear", true)
	wv2.call("set_day_phase", day_phase)
	wv2.call("step_atmosphere", 0.05, focus_pos, false, false)


func _export_secondary_town_shot(shot_id: String, town_id: String) -> void:
	var target_site: Dictionary = {}
	for s_v: Variant in (_atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == town_id:
			target_site = s_v as Dictionary
			break
	if target_site.is_empty():
		_errors.append("Missing town in world_atlas_v1.json: " + town_id)
		return

	var cx: float = float(target_site.get("x", 0.0))
	var cz: float = float(target_site.get("z", 0.0))
	var biome_id: String = str(target_site.get("biome_id", "whispering_forest"))
	var base_y: float = 42.0
	var center_xz := Vector2(cx, cz)

	var ground_fn := func(x: float, z: float) -> Dictionary:
		var dx: float = x - cx
		var dz: float = z - cz
		var dist: float = sqrt(dx * dx + dz * dz)
		var ramp: float = clampf((dist - 48.0) / 36.0, 0.0, 1.0)
		var gentle_hill: float = ramp * (sin(dx * 0.018) * 1.8 + cos(dz * 0.016) * 1.5 + maxf(0.0, (dist - 58.0) * 0.06))
		var h: float = base_y + gentle_hill
		return {
			"ok": true,
			"height_m": h,
			"slope_deg": 2.0 + ramp * 3.0,
			"water_surface_y_m": base_y - 30.0,
			"biome_id": biome_id,
		}
	var outside_fn := func(pt: Vector2) -> bool:
		return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
	var climate_fn := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {biome_id: 1.0}}

	var stage := Node3D.new()
	stage.name = "SecondaryTownStage_%s" % town_id
	root.add_child(stage)

	var terrain_mi: MeshInstance3D = _build_v2_town_terrain(center_xz, 180.0, 2.0, ground_fn, 0)
	stage.add_child(terrain_mi)

	var lights: Node = FixturePoolScript.new()
	stage.add_child(lights)

	var hydrator: RefCounted = AssetHydratorScript.new()
	hydrator.call("set_lru_capacity", 512)
	var stream: Node3D = RegionalStreamScript.new() as Node3D
	stream.name = "AuditRegionalStream"
	stage.add_child(stream)
	stream.call("configure", _atlas, WORLD_SEED, hydrator, ground_fn, outside_fn, [], climate_fn)
	stream.call("update_viewer", Vector3(cx, base_y + 4.0, cz), QUALITY_TIER, 1)
	for _p: int in range(3600):
		var st: Dictionary = stream.call("status") as Dictionary
		var eco: Dictionary = st.get("ecology", {}) as Dictionary
		if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
			break
		stream.call("pump", true)
	await process_frame

	var sections: Array[Dictionary] = WildernessPlan.road_sections(_atlas, "roads")
	var axis: Vector2 = WildernessPlan.settlement_axis(center_xz, sections).normalized()
	var perp := Vector2(-axis.y, axis.x)
	var eye_xz: Vector2 = center_xz + axis * 44.0 + perp * 48.0
	var eye_y: float = float((ground_fn.call(eye_xz.x, eye_xz.y) as Dictionary).get("height_m", base_y)) + 34.0
	var tgt_xz: Vector2 = center_xz - perp * 12.0
	var tgt_y: float = float((ground_fn.call(tgt_xz.x, tgt_xz.y) as Dictionary).get("height_m", base_y)) + 3.0

	var hab: Node = HabitatRendererScript.new() as Node
	hab.name = "TownCanopyBand"
	stage.add_child(hab)
	hab.call("set_quality_tier", QUALITY_TIER)
	hab.call("configure_midfield_canopy_band", ground_fn, _atlas, WORLD_SEED, true)
	hab.call("sync_midfield_canopy_band", Vector3(cx, base_y, cz), QUALITY_TIER)

	_attach_outdoor_lighting(stage, Vector3(cx, base_y, cz), 0.60)
	await process_frame

	var town_node: Node = stream.get_node_or_null(town_id)
	var t_summary: Dictionary = town_node.get_meta("town_infra_summary", {}) as Dictionary if town_node != null else {}
	await _export_shot_from_root(
		shot_id,
		stage,
		Vector3(eye_xz.x, eye_y, eye_xz.y),
		Vector3(tgt_xz.x, tgt_y, tgt_xz.y),
		62.0,
		{"town_id": town_id, "biome": biome_id, "town_infra": t_summary}
	)

	hab.call("clear_midfield_canopy_band")
	stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), QUALITY_TIER)
	hydrator.call("clear_cache")
	root.remove_child(stage)
	stage.free()
	GroundMaterial.release()
	await process_frame


func _export_procedural_village_shot(shot_id: String) -> void:
	# Find a REAL procedural village generated by Rust `SeedSettlementNode` (or fallback to an
	# unauthored roadside location on the highland_steppe road) and stream it live via SeedRegionalStream!
	var center_xz := Vector2(-2480.0, -2120.0)
	var biome_id: String = "highland_steppe"
	var chosen_id: String = "procedural_village_steppe_audit"
	var chosen_tier: String = "village"
	var used_rust_settlement: bool = false

	var nearest_road_pt: Vector2 = center_xz + Vector2(0.0, 26.0)
	if ClassDB.class_exists(&"SeedSettlementNode"):
		var snode: Node = ClassDB.instantiate(&"SeedSettlementNode") as Node
		if snode != null:
			var raw_list: String = str(snode.call("resolve_world_settlements", WORLD_SEED, 1))
			var parsed: Variant = JSON.parse_string(raw_list)
			if parsed is Dictionary and bool((parsed as Dictionary).get("ok", false)):
				var sections_p: Array[Dictionary] = WildernessPlan.road_sections(_atlas, "roads")
				var best_score: float = 1.0e9
				for it_v: Variant in ((parsed as Dictionary).get("settlements", []) as Array):
					if not (it_v is Dictionary):
						continue
					var it: Dictionary = it_v as Dictionary
					if str(it.get("tier", "")) != "village":
						continue
					var pt := Vector2(float(it.get("x", 0.0)), float(it.get("z", 0.0)))
					if pt.distance_to(Vector2(0.0, -520.0)) <= 1200.0:
						continue
					# Prefer a real Rust procedural village directly beside an atlas postroad (18..48m)
					# so BOTH the continuous dirt postroad AND branching village footpaths frame cleanly!
					var rd_dist: float = 9999.0
					var best_cp: Vector2 = pt
					for sec: Dictionary in sections_p:
						var cp: Vector2 = Geometry2D.get_closest_point_to_segment(pt, sec.a, sec.b)
						var dd: float = pt.distance_to(cp)
						if dd < rd_dist:
							rd_dist = dd
							best_cp = cp
					var bio_cand: String = str(it.get("biome_id", "wildflower_meadow"))
					var bio_pen: float = 0.0 if bio_cand in ["wildflower_meadow", "whispering_forest"] else 280.0
					var dist_pen: float = absf(rd_dist - 30.0) if rd_dist >= 16.0 else (45.0 - rd_dist) * 3.0
					var sc: float = dist_pen + bio_pen
					if sc < best_score:
						best_score = sc
						center_xz = pt
						nearest_road_pt = best_cp
						biome_id = bio_cand
						chosen_id = str(it.get("id", chosen_id))
						used_rust_settlement = true
			snode.free()

	var base_y: float = 48.0
	var ground_fn := func(x: float, z: float) -> Dictionary:
		var dx: float = x - center_xz.x
		var dz: float = z - center_xz.y
		var dist: float = sqrt(dx * dx + dz * dz)
		var ramp: float = clampf((dist - 48.0) / 40.0, 0.0, 1.0)
		var h: float = base_y + ramp * (sin(dx * 0.015) * 1.4 + cos(dz * 0.014) * 1.2)
		return {
			"ok": true,
			"height_m": h,
			"slope_deg": 2.0 + ramp * 2.5,
			"water_surface_y_m": base_y - 30.0,
			"biome_id": biome_id,
		}
	var outside_fn := func(pt: Vector2) -> bool:
		return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
	var climate_fn := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {biome_id: 1.0}}

	var stage := Node3D.new()
	stage.name = "ProceduralVillageStage"
	root.add_child(stage)

	var kit_id: int = 1 if biome_id == "highland_steppe" else 0
	var terrain_mi: MeshInstance3D = _build_v2_town_terrain(center_xz, 180.0, 2.0, ground_fn, kit_id)
	stage.add_child(terrain_mi)

	var lights: Node = FixturePoolScript.new()
	stage.add_child(lights)

	var hydrator: RefCounted = AssetHydratorScript.new()
	hydrator.call("set_lru_capacity", 512)
	var stream: Node3D = RegionalStreamScript.new() as Node3D
	stream.name = "AuditProceduralVillageStream"
	stage.add_child(stream)
	stream.call("configure", _atlas, WORLD_SEED, hydrator, ground_fn, outside_fn, [], climate_fn)
	stream.call("update_viewer", Vector3(center_xz.x, base_y + 4.0, center_xz.y), QUALITY_TIER, 1)
	for _p: int in range(3600):
		var st: Dictionary = stream.call("status") as Dictionary
		var eco: Dictionary = st.get("ecology", {}) as Dictionary
		if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
			break
		stream.call("pump", true)
	await process_frame

	# If Rust settlement node wasn't near a postroad or yielded 0 lots at this spot, stamp our
	# cohesive `hamlet_green_block` + `rural_farmstead_cluster` directly for visual verification.
	var st_check: Dictionary = stream.call("status") as Dictionary
	var proc_active: int = int(st_check.get("procedural_settlements_active", 0))
	if proc_active == 0:
		var sections2: Array[Dictionary] = WildernessPlan.road_sections(_atlas, "roads")
		var axis2: Vector2 = WildernessPlan.settlement_axis(center_xz, sections2).normalized()
		var yaw2: float = -axis2.angle()
		var green_stamp: Dictionary = WildernessPlan.stamp_rural_block_template("hamlet_green_block", center_xz, yaw2, biome_id, &"village", WORLD_SEED)
		var farm_stamp: Dictionary = WildernessPlan.stamp_rural_block_template("rural_farmstead_cluster", center_xz + Vector2(-axis2.y, axis2.x) * 30.0, yaw2 + PI, biome_id, &"village", WORLD_SEED + 17)
		var fallback_root := Node3D.new()
		fallback_root.name = "StampedProceduralVillage"
		stage.add_child(fallback_root)
		for blk: Dictionary in [green_stamp, farm_stamp]:
			for lot_v: Variant in (blk.get("lots", []) as Array):
				var lot: Dictionary = lot_v as Dictionary
				var eid: String = str(lot.get("entry", ""))
				var pt2: Vector2 = lot.get("point", center_xz) as Vector2
				var gy: float = float((ground_fn.call(pt2.x, pt2.y) as Dictionary).get("height_m", base_y))
				var xf := Transform3D(Basis(Vector3.UP, float(lot.get("yaw", 0.0))), Vector3(pt2.x, gy, pt2.y))
				hydrator.call("hydrate_asset", eid, fallback_root, xf, {"forbid_temp_fallback": true, "allow_registry_fallback": false, "collision": false})

	var hab: Node = HabitatRendererScript.new() as Node
	hab.name = "VillageCanopyBand"
	stage.add_child(hab)
	hab.call("set_quality_tier", QUALITY_TIER)
	hab.call("configure_midfield_canopy_band", ground_fn, _atlas, WORLD_SEED, true)
	hab.call("sync_midfield_canopy_band", Vector3(center_xz.x, base_y, center_xz.y), QUALITY_TIER)

	_attach_outdoor_lighting(stage, Vector3(center_xz.x, base_y, center_xz.y), 0.62)
	await process_frame

	var to_road: Vector2 = (nearest_road_pt - center_xz)
	var rd_dir: Vector2 = to_road.normalized() if to_road.length_squared() > 1.0 else Vector2(0.65, 0.76)
	var rd_side := Vector2(-rd_dir.y, rd_dir.x)
	var eye_p2: Vector2 = center_xz + rd_dir * 46.0 + rd_side * 28.0
	var tgt_p2: Vector2 = center_xz + rd_dir * 4.0
	var eye_v := Vector3(eye_p2.x, base_y + 30.0, eye_p2.y)
	var tgt_v := Vector3(tgt_p2.x, base_y + 2.5, tgt_p2.y)
	await _export_shot_from_root(
		shot_id,
		stage,
		eye_v,
		tgt_v,
		62.0,
		{
			"settlement_id": chosen_id,
			"tier": chosen_tier,
			"biome": biome_id,
			"used_rust_settlement": used_rust_settlement,
			"procedural_settlements_active": proc_active,
		}
	)

	hab.call("clear_midfield_canopy_band")
	stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), QUALITY_TIER)
	hydrator.call("clear_cache")
	root.remove_child(stage)
	stage.free()
	GroundMaterial.release()
	await process_frame
