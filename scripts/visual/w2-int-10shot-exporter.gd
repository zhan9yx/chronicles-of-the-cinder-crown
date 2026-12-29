extends SceneTree
## Headless W2-INT 10-Shot Full-World V5-03 Snapshot Exporter.
##
## Strictly headless (`godot --headless --path godot --script ../scripts/visual/w2-int-10shot-exporter.gd -- --out-dir /abs/dir [--shots s1,s2]`).
## Exports 10 curated full-world shots covering:
##   01_greyharbor_plaza_and_festoons      - Greyharbor waterfront plaza, vessels, living sky & overhead festoon anchor check
##   02_greyharbor_flagship_hall           - Greyharbor Tier-3 Grand Flagship Hall (WP-BLD-4) exterior/threshold establishing view
##   03_frostgate_citadel_aurora           - Frostgate alpine citadel & flagship hall under W2-02 night aurora + twin moons
##   04_cinder_crown_volcanic_terraces     - Ironvein (Copperanvil) basalt forge terraces & flagship hall under W2-02 volcanic ash sky
##   05_sunspire_oasis_market              - Dawncrest (Morningstar) golden sunlit market plaza, greenery & flagship hall
##   06_silverwood_canopy_terraces         - Whitebirch (Emeraldbough / Silverwoods) canopy halls + W2-05 forest bald-donut closure
##   07_western_postroad_and_modular_bridge- Western Postroad (W2-07 verges/vignettes) + WP-MOD-3 modular river snap-bridge
##   08_wilderness_ecotone_vista           - Live SeedWorldMain broad wilderness ecotone vista (W2-05 dense forest + living sky)
##   09_interior_tavern_dressed            - WP-INT-2 4-layer dressed cozy tavern/hearth interior (sunken pit + 2F loft)
##   10_interior_noble_library_or_guild    - WP-INT-2 4-layer dressed LoftMezzanine library_study interior

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const AssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const AtmosphereWeatherV2Script = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const HorizonScript = preload("res://scripts/horizon.gd")
const HabitatRendererScript = preload("res://scripts/seed_habitat_renderer.gd")
const RegionalStreamScript = preload("res://scripts/seed_regional_stream.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const CellManagerScript = preload("res://scripts/seed_interior_cell_manager.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const MeshUploader = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")

const WORLD_SEED: int = 20261221
const QUALITY_TIER: String = "High"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const RIVER_COPPER_RUN_PT := Vector2(-2400.0, -780.0)
const COPPER_RUN_NORMAL := Vector2(-0.88, -0.47)

const CUSTOM_FORMAT_V2: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
)

const ALL_SHOTS: Array[String] = [
	"01_greyharbor_plaza_and_festoons",
	"02_greyharbor_flagship_hall",
	"03_frostgate_citadel_aurora",
	"04_cinder_crown_volcanic_terraces",
	"05_sunspire_oasis_market",
	"06_silverwood_canopy_terraces",
	"07_western_postroad_and_modular_bridge",
	"08_wilderness_ecotone_vista",
	"09_interior_tavern_dressed",
	"10_interior_noble_library_or_guild",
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
		printerr("W2_INT_GALLERY: Must run strictly with godot --headless")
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
		printerr("W2_INT_GALLERY: Missing --out-dir")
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

	# Shots 01 & 02: Greyharbor (Plaza + Festoons + Vessels; Flagship Hall)
	if _want("01_greyharbor_plaza_and_festoons") or _want("02_greyharbor_flagship_hall"):
		await _export_greyharbor_shots()

	# Shot 03: Frostgate Citadel + W2-02 Night Aurora + Twin Moons
	if _want("03_frostgate_citadel_aurora"):
		await _export_frostgate_shot()

	# Shot 04: Cinder Crown / Ironvein Volcanic Terraces + W2-02 Volcanic Ash Sky
	if _want("04_cinder_crown_volcanic_terraces"):
		await _export_ironvein_cinder_shot()

	# Shot 05: Sunspire / Dawncrest Golden Market Plaza & Flagship Hall
	if _want("05_sunspire_oasis_market"):
		await _export_dawncrest_shot()

	# Shot 06: Silverwood / Whitebirch Canopy Terraces + W2-05 Bald-Donut Closure
	if _want("06_silverwood_canopy_terraces"):
		await _export_whitebirch_shot()

	# Shot 07: Western Postroad (W2-07) + Modular Bridge (WP-MOD-3)
	if _want("07_western_postroad_and_modular_bridge"):
		await _export_postroad_bridge_shot()

	# Shot 08: Live SeedWorldMain Wilderness Ecotone Vista (W2-05 + W2-02)
	if _want("08_wilderness_ecotone_vista"):
		await _export_wilderness_ecotone_shot()

	# Shots 09 & 10: WP-INT-2 Dressed Interiors
	if _want("09_interior_tavern_dressed") or _want("10_interior_noble_library_or_guild"):
		await _export_interior_shots()

	PlazaRuntime.clear_static_cache()
	await process_frame
	await process_frame

	var summary := {
		"schema": "w2_int_10shot_export_summary_v1",
		"ok": _errors.is_empty(),
		"viewport": [_viewport_w, _viewport_h],
		"exported_count": _manifest_shots.size(),
		"errors": _errors,
		"shots": _manifest_shots,
	}
	_write_json(_out_dir.path_join("w2_int_export_summary.json"), summary)
	print("W2_INT_EXPORT_DONE ok=%s shots=%d errors=%d" % [str(_errors.is_empty()), _manifest_shots.size(), _errors.size()])
	quit(0 if _errors.is_empty() else 1)


func _export_shot_from_root(
	shot_id: String,
	scene_root: Node3D,
	eye: Vector3,
	target: Vector3,
	fov_deg: float,
	extra_meta: Dictionary = {},
	far_m: float = 4500.0
) -> bool:
	# Disable any existing MasterplanCameras and mount an explicit GalleryCamera so Exporter uses our exact eye/target/fov!
	var prev_current_cams: Array[Camera3D] = []
	for existing_cam_v: Node in scene_root.find_children("*", "Camera3D", true, false):
		var ec: Camera3D = existing_cam_v as Camera3D
		if ec != null and ec.current:
			prev_current_cams.append(ec)
			ec.current = false

	var cam := Camera3D.new()
	cam.name = "W2IntGalleryCamera"
	cam.fov = fov_deg
	cam.near = 0.1
	cam.far = far_m
	scene_root.add_child(cam)
	cam.global_position = eye
	cam.look_at(target, Vector3.UP)
	cam.current = true
	await process_frame

	# Keep MasterplanHorizon / PostroadHorizon 3-ring relief anchored cleanly to camera eye
	for hz_name: String in ["MasterplanHorizon", "PostroadHorizon"]:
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
	for ec: Camera3D in prev_current_cams:
		if is_instance_valid(ec):
			ec.current = true
	var ok: bool = bool(exp_res.get("ok", false))
	var dump: Dictionary = exp_res.get("world_dump", {}) as Dictionary
	var sky_clouds: Dictionary = (dump.get("scene_environment", {}) as Dictionary).get("sky_clouds", {}) as Dictionary
	if not ok:
		var err_s: String = "%s export failed: %s" % [shot_id, str(exp_res.get("error", "unknown"))]
		_errors.append(err_s)
		printerr("W2_INT_SHOT_FAIL ", err_s)
		return false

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
		"local_lights": ((dump.get("light_state", {}) as Dictionary).get("omni_lights", []) as Array).size(),
		"sky_clouds": {
			"cloud_cover": sky_clouds.get("cloud_cover", 0.0),
			"cirrus_cover": sky_clouds.get("cirrus_cover", 0.0),
			"aurora_strength": sky_clouds.get("aurora_strength", 0.0),
			"ash_plume_strength": sky_clouds.get("ash_plume_strength", 0.0),
			"moon_strength": sky_clouds.get("moon_strength", 0.0),
			"star_strength": sky_clouds.get("star_strength", 0.0),
		},
		"geometry_digest": str(exp_res.get("geometry_digest", "")),
	}
	for k: Variant in extra_meta.keys():
		rec[str(k)] = extra_meta[k]
	_manifest_shots.append(rec)
	print("W2_INT_CAPTURE_OK %s glbs=%d mm=%d arr=%d lights=%d clouds=%.2f aurora=%.2f ash=%.2f" % [
		shot_id,
		int(rec["hydrated_assets"]),
		int(rec["multimeshes"]),
		int(rec["array_meshes"]),
		int(rec["local_lights"]),
		float(sky_clouds.get("cloud_cover", 0.0)),
		float(sky_clouds.get("aurora_strength", 0.0)),
		float(sky_clouds.get("ash_plume_strength", 0.0)),
	])
	return true


func _audit_greyharbor_festoons_live(mp: Dictionary, scene_root: Node3D) -> Dictionary:
	# Collect real hydrated building world AABBs (including flagship halls!)
	var bld_boxes: Array[Dictionary] = []
	for group_name: String in ["Buildings", "GrandFlagshipHalls"]:
		var grp: Node = scene_root.get_node_or_null(group_name)
		if grp == null:
			continue
		for ch: Node in grp.get_children():
			if not (ch is Node3D):
				continue
			var aabb := AABB()
			var has_box: bool = false
			for mi_v: Node in ch.find_children("*", "MeshInstance3D", true, false):
				var mi: MeshInstance3D = mi_v as MeshInstance3D
				if mi == null or mi.mesh == null:
					continue
				var local_aabb: AABB = mi.mesh.get_aabb()
				var corners: Array[Vector3] = [
					Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.position.z),
					Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.position.z),
					Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.position.z),
					Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.position.z),
					Vector3(local_aabb.position.x, local_aabb.position.y, local_aabb.end.z),
					Vector3(local_aabb.end.x, local_aabb.position.y, local_aabb.end.z),
					Vector3(local_aabb.position.x, local_aabb.end.y, local_aabb.end.z),
					Vector3(local_aabb.end.x, local_aabb.end.y, local_aabb.end.z),
				]
				var xf: Transform3D = mi.global_transform
				for c: Vector3 in corners:
					var wc: Vector3 = xf * c
					if not has_box:
						aabb = AABB(wc, Vector3.ZERO)
						has_box = true
					else:
						aabb = aabb.expand(wc)
			if has_box:
				bld_boxes.append({"id": str(ch.name), "aabb": aabb})

	# Read live bracket MultiMesh transforms directly from OverheadFestoons!
	var festoon_root: Node = scene_root.get_node_or_null("OverheadFestoons")
	var bracket_records: Array[Dictionary] = []
	var floating_count: int = 0
	var anchored_count: int = 0
	if festoon_root != null:
		var bracket_mm: MultiMeshInstance3D = festoon_root.get_node_or_null("MM_FestoonBrackets") as MultiMeshInstance3D
		if bracket_mm != null:
			var packed_12: PackedFloat32Array = bracket_mm.get_meta("instance_transforms_12", PackedFloat32Array()) as PackedFloat32Array
			var meta_xfs: Array = bracket_mm.get_meta("instance_transforms", []) as Array
			var inst_n: int = (packed_12.size() / 12) if packed_12.size() >= 12 else (meta_xfs.size() if not meta_xfs.is_empty() else (bracket_mm.multimesh.instance_count if bracket_mm.multimesh != null else 0))
			for bi: int in range(inst_n):
				var local_origin: Vector3 = Vector3.ZERO
				if (bi * 12 + 11) < packed_12.size():
					var o: int = bi * 12
					local_origin = Vector3(packed_12[o + 9], packed_12[o + 10], packed_12[o + 11])
				elif bi < meta_xfs.size():
					local_origin = (meta_xfs[bi] as Transform3D).origin
				elif bracket_mm.multimesh != null:
					local_origin = bracket_mm.multimesh.get_instance_transform(bi).origin
				var pt: Vector3 = bracket_mm.global_transform * local_origin
				var best_dist: float = 99999.0
				var best_xz: float = 99999.0
				var best_id: String = ""
				for bb: Dictionary in bld_boxes:
					var ab: AABB = bb["aabb"] as AABB
					var cx: float = clampf(pt.x, ab.position.x, ab.end.x)
					var cy: float = clampf(pt.y, ab.position.y, ab.end.y)
					var cz: float = clampf(pt.z, ab.position.z, ab.end.z)
					var d3: float = pt.distance_to(Vector3(cx, cy, cz))
					if d3 < best_dist:
						best_dist = d3
						best_xz = Vector2(pt.x - cx, pt.z - cz).length()
						best_id = str(bb["id"])
				var is_floating: bool = best_dist > 0.75
				if is_floating:
					floating_count += 1
				else:
					anchored_count += 1
				bracket_records.append({
					"bracket_index": bi,
					"pos_m": [snappedf(pt.x, 0.01), snappedf(pt.y, 0.01), snappedf(pt.z, 0.01)],
					"nearest_building": best_id,
					"dist_3d_m": snappedf(best_dist, 0.02),
					"dist_xz_m": snappedf(best_xz, 0.02),
					"floating": is_floating,
				})

	var audit := {
		"city_id": str(mp.get("cityId", "pilot_port_hydro_megacity")),
		"building_aabbs_checked": bld_boxes.size(),
		"total_brackets": bracket_records.size(),
		"anchored_brackets": anchored_count,
		"floating_brackets": floating_count,
		"pass": floating_count == 0 and bracket_records.size() > 0,
		"brackets": bracket_records,
	}
	_write_json(_out_dir.path_join("greyharbor_festoon_audit.json"), audit)
	print("W2_INT_FESTOON_AUDIT total=%d anchored=%d floating=%d" % [bracket_records.size(), anchored_count, floating_count])
	return audit


func _export_greyharbor_shots() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan("../data/worldgen/capitals/greyharbor_masterplan.v1.json")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"with_flagship_halls": true,
		"weather_condition": "noon_clear",
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
	}) as Dictionary
	var scene_root: Node3D = res.get("root", null) as Node3D
	if scene_root == null:
		_errors.append("greyharbor hydrate failed")
		return
	root.add_child(scene_root)
	await process_frame

	var wv2: Node = scene_root.get_node_or_null("Lighting/MasterplanAtmosphereV2")
	if wv2 != null and wv2.has_method("step_atmosphere"):
		wv2.call("set_day_phase", 0.37)
		wv2.call("step_atmosphere", 0.05, Vector3(170.0, 4.0, -184.0), false, false)

	var festoon_audit: Dictionary = _audit_greyharbor_festoons_live(mp, scene_root)

	if _want("01_greyharbor_plaza_and_festoons"):
		# Customs Quay waterfront plaza + moored harbor vessels + overhead festoons (explicitly revealing wall-anchor status) + living sky
		var eye1 := Vector3(190.0, 5.2, -162.0)
		var tgt1 := Vector3(148.0, 6.2, -196.0)
		await _export_shot_from_root("01_greyharbor_plaza_and_festoons", scene_root, eye1, tgt1, 66.0, {
			"capital": "Greyharbor (pilot_port_hydro_megacity)",
			"festoon_floating_brackets": int(festoon_audit.get("floating_brackets", -1)),
			"festoon_total_brackets": int(festoon_audit.get("total_brackets", 0)),
		})

	if _want("02_greyharbor_flagship_hall"):
		# Hero exterior/threshold view of Greyharbor Grand Maritime Exchange (pos=[170,2,-226], front portal at z=-214 facing +Z)
		var eye2 := Vector3(165.5, 4.0, -201.5)
		var tgt2 := Vector3(170.2, 5.6, -226.0)
		await _export_shot_from_root("02_greyharbor_flagship_hall", scene_root, eye2, tgt2, 64.0, {
			"capital": "Greyharbor (pilot_port_hydro_megacity)",
			"flagship_hall_id": "gh_grand_maritime_exchange",
		})

	hydrator.call("cleanup")
	await process_frame


func _export_frostgate_shot() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan("../data/worldgen/capitals/ironthorn_masterplan.v1.json")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"with_flagship_halls": true,
		"weather_condition": "night",
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
	}) as Dictionary
	var scene_root: Node3D = res.get("root", null) as Node3D
	if scene_root == null:
		_errors.append("frostgate hydrate failed")
		return
	root.add_child(scene_root)
	await process_frame

	var eye3 := Vector3(-936.0, 231.5, -5604.0)
	var tgt3 := Vector3(-966.0, 244.0, -5657.0)

	var wv2: Node = scene_root.get_node_or_null("Lighting/MasterplanAtmosphereV2")
	if wv2 != null:
		wv2.set("defer_lighting_apply", false)
		if wv2.has_method("set_biome_context"):
			wv2.call("set_biome_context", {
				"biome_id": "alpine_snowpeak",
				"sub_biome_id": "alpine_frost_ridge",
				"belt_id": "frostgate",
				"elevation_m": 228.0,
			})
		if wv2.has_method("apply_condition"):
			wv2.call("apply_condition", "night", true)
		if wv2.has_method("set_moon_phase"):
			wv2.call("set_moon_phase", 0.78)
		if wv2.has_method("step_atmosphere"):
			wv2.call("step_atmosphere", 0.05, eye3, false, true)
	await process_frame

	await _export_shot_from_root("03_frostgate_citadel_aurora", scene_root, eye3, tgt3, 66.0, {
		"capital": "Frostgate (capital_ironthorn_frostgate)",
		"flagship_hall_id": "fg_bastion_assembly_hall",
		"weather_preset": "frostgate_night_aurora",
	})

	hydrator.call("cleanup")
	await process_frame


func _export_ironvein_cinder_shot() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan("../data/worldgen/capitals/copperanvil_masterplan.v1.json")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"with_flagship_halls": true,
		"weather_condition": "dusk",
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
	}) as Dictionary
	var scene_root: Node3D = res.get("root", null) as Node3D
	if scene_root == null:
		_errors.append("ironvein hydrate failed")
		return
	root.add_child(scene_root)
	await process_frame

	# Terraced basalt canyon view framing Veinsilver Assay Guild Hall (pos=[-4394,136,-1829]), Blast Mint Forecourt, Brass-Gear Clocktower & towering volcanic ash sky
	var eye4 := Vector3(-4346.0, 141.5, -1808.0)
	var tgt4 := Vector3(-4394.0, 151.0, -1852.0)

	var wv2: Node = scene_root.get_node_or_null("Lighting/MasterplanAtmosphereV2")
	if wv2 != null:
		wv2.set("defer_lighting_apply", false)
		if wv2.has_method("set_biome_context"):
			wv2.call("set_biome_context", {
				"biome_id": "volcanic_ash",
				"sub_biome_id": "cinder_caldera",
				"belt_id": "cinder_crown",
				"elevation_m": 140.0,
			})
		if wv2.has_method("set_everyday_weather"):
			wv2.call("set_everyday_weather", "ashfall", true)
		if wv2.has_method("set_day_phase"):
			wv2.call("set_day_phase", 0.71)
		if wv2.has_method("step_atmosphere"):
			wv2.call("step_atmosphere", 0.05, eye4, false, false)
	await process_frame

	await _export_shot_from_root("04_cinder_crown_volcanic_terraces", scene_root, eye4, tgt4, 66.0, {
		"capital": "Ironvein / Copperanvil (capital_copperanvil_ironvein, Cinder volcanic ash sky)",
		"flagship_hall_id": "iv_veinsilver_assay_guild_hall",
		"weather_preset": "cinder_volcanic_ashfall",
	})

	hydrator.call("cleanup")
	await process_frame


func _export_dawncrest_shot() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan("../data/worldgen/capitals/morningstar_masterplan.v1.json")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"with_flagship_halls": true,
		"weather_condition": "noon_clear",
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
	}) as Dictionary
	var scene_root: Node3D = res.get("root", null) as Node3D
	if scene_root == null:
		_errors.append("dawncrest hydrate failed")
		return
	root.add_child(scene_root)
	await process_frame

	# Golden sunlit plaza framing Cathedral Sanctuary Parvis, ornate towers, greenery & open front portal of Sun-Terrace Royal Basilica ([4002,34,657], facing +Z)
	var eye5 := Vector3(4026.0, 37.2, 712.0)
	var tgt5 := Vector3(4002.0, 40.5, 658.0)

	var wv2: Node = scene_root.get_node_or_null("Lighting/MasterplanAtmosphereV2")
	if wv2 != null:
		if wv2.has_method("set_day_phase"):
			wv2.call("set_day_phase", 0.65)
		if wv2.has_method("step_atmosphere"):
			wv2.call("step_atmosphere", 0.05, eye5, false, false)
	await process_frame

	await _export_shot_from_root("05_sunspire_oasis_market", scene_root, eye5, tgt5, 66.0, {
		"capital": "Dawncrest / Morningstar (capital_morningstar_dawncrest)",
		"flagship_hall_id": "dc_sun_terrace_royal_basilica",
		"weather_preset": "golden_afternoon_clouds",
	})

	hydrator.call("cleanup")
	await process_frame


func _make_silverwood_sampler(base_y: float) -> Callable:
	return func(wx: float, wz: float) -> Dictionary:
		var h: float = base_y + sin(wx * 0.015) * 4.5 + cos(wz * 0.014) * 4.5
		return {
			"ok": true,
			"height_m": h,
			"normal": Vector3.UP,
			"slope_deg": 5.0,
			"water_surface_y_m": 0.0,
			"biome_id": "whispering_forest",
			"sub_biome_id": "birch_sunlit_grove",
			"in_capital_bounds": false,
			"is_water": false,
		}


func _export_whitebirch_shot() -> void:
	var mp: Dictionary = MasterplanLoader.load_masterplan("../data/worldgen/capitals/emeraldbough_masterplan.v1.json")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"with_horizon": true,
		"with_atmosphere_v2": true,
		"with_flagship_halls": true,
		"weather_condition": "noon_clear",
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
	}) as Dictionary
	var scene_root: Node3D = res.get("root", null) as Node3D
	if scene_root == null:
		_errors.append("whitebirch hydrate failed")
		return
	root.add_child(scene_root)
	await process_frame

	# Mount W2-05 bald-donut closure mid-field canopy band (128..352 m) around Whitebirch respecting capital bounds!
	var hab: Node = HabitatRendererScript.new() as Node
	hab.name = "W205MidfieldForestBand"
	scene_root.add_child(hab)
	hab.call("set_quality_tier", QUALITY_TIER)
	hab.call("configure_midfield_canopy_band", _make_silverwood_sampler(52.0), _atlas, WORLD_SEED, true)

	# Sylvan Lyric Gardens vantage framing dressed gardens, open portal of Great Canopy Conservatory ([4279,60,-2125], yaw=270 facing -X), Grand Library Hall ([4340,68,-2154]) & W2-05 dense Silverwood forest behind
	var eye6 := Vector3(4242.0, 66.5, -2102.0)
	var tgt6 := Vector3(4298.0, 69.5, -2142.0)
	var mf_stats: Dictionary = hab.call("sync_midfield_canopy_band", eye6, QUALITY_TIER) as Dictionary

	var wv2: Node = scene_root.get_node_or_null("Lighting/MasterplanAtmosphereV2")
	if wv2 != null and wv2.has_method("step_atmosphere"):
		wv2.call("set_day_phase", 0.36)
		wv2.call("step_atmosphere", 0.05, eye6, false, false)
	await process_frame

	await _export_shot_from_root("06_silverwood_canopy_terraces", scene_root, eye6, tgt6, 65.0, {
		"capital": "Whitebirch / Emeraldbough (capital_emeraldbough_whitebirch, silverwoods belt)",
		"flagship_hall_id": "wb_great_canopy_conservatory",
		"w2_05_midfield_instances": int(mf_stats.get("instance_count", 0)),
	})

	hab.call("clear_midfield_canopy_band")
	scene_root.remove_child(hab)
	hab.free()
	hydrator.call("cleanup")
	await process_frame


func _sample_postroad_bridge_ground(x: float, z: float) -> Dictionary:
	var p := Vector2(x, z)
	var belt: Dictionary = WildernessPlan.resolve_biome_belt(p, _atlas)
	var biome_id: String = str(belt.get("biome_id", "terracotta_canyon"))
	var nrm: Vector2 = COPPER_RUN_NORMAL.normalized()
	var d_copper: float = absf((p - RIVER_COPPER_RUN_PT).dot(nrm))
	var wave: float = sin(x * 0.015) * 0.65 + cos(z * 0.014) * 0.65
	if p.distance_to(RIVER_COPPER_RUN_PT) < 220.0 and d_copper < 26.0:
		var u_c: float = clampf(d_copper / 26.0, 0.0, 1.0)
		var smooth_u: float = u_c * u_c * (3.0 - 2.0 * u_c)
		var bed_c: float = lerpf(31.0, 42.0 + wave, smooth_u)
		return {
			"ok": true,
			"height_m": bed_c,
			"slope_deg": 20.0,
			"water_surface_y_m": 36.2 if d_copper < 18.0 else 0.0,
			"biome_id": "terracotta_canyon",
			"sub_biome_id": "amber_canyon_badlands",
		}
	# Gently rising canyon hills away from river
	var bank_rise: float = clampf((d_copper - 26.0) * 0.08, 0.0, 11.0)
	return {
		"ok": true,
		"height_m": 42.0 + wave + bank_rise * 0.38,
		"slope_deg": 6.0,
		"water_surface_y_m": 0.0,
		"biome_id": biome_id,
		"sub_biome_id": "amber_canyon_badlands",
	}


func _build_v2_terrain_patch(
	center_xz: Vector2,
	half_extent_m: float,
	step_m: float
) -> MeshInstance3D:
	var nx: int = int(round((half_extent_m * 2.0) / step_m))
	var nz: int = nx
	var origin := Vector2(center_xz.x - half_extent_m, center_xz.y - half_extent_m)
	var heights := PackedFloat32Array()
	var kits := PackedByteArray()
	var mask := PackedByteArray()
	heights.resize(nx * nz)
	kits.resize(nx * nz)
	mask.resize(nx * nz)
	var nrm_riv: Vector2 = COPPER_RUN_NORMAL.normalized()
	for iz: int in range(nz):
		var wz: float = origin.y + (float(iz) + 0.5) * step_m
		for ix: int in range(nx):
			var wx: float = origin.x + (float(ix) + 0.5) * step_m
			var g: Dictionary = _sample_postroad_bridge_ground(wx, wz)
			var hy: float = float(g.get("height_m", 42.0))
			var d_riv: float = absf((Vector2(wx, wz) - RIVER_COPPER_RUN_PT).dot(nrm_riv))
			var gi: int = iz * nx + ix
			heights[gi] = hy
			mask[gi] = 1
			kits[gi] = 2 if d_riv < 22.0 else 0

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
	if am.get_surface_count() == 0:
		# Pre-WP-A1 fallback while build_ground_arrays is the WP-0 stub: real stepped V2 terrain + shared ground shader.
		var v2_res: Dictionary = MeshUploader.build_stepped_voxel_v2_terrain_mesh(
			center_xz,
			half_extent_m,
			step_m,
			Callable(self, "_sample_postroad_bridge_ground"),
			{"height_quantum_m": 0.25, "waterline_y_m": 36.2}
		)
		am = v2_res.get("mesh", ArrayMesh.new()) as ArrayMesh

	var mi := MeshInstance3D.new()
	mi.name = "CopperRunValleyTerrainV2"
	mi.mesh = am
	mi.material_override = mat
	mi.set_meta("mesh_source", "w2_postroad_valley_terrain")
	mi.set_meta("chunk_coord", [int(floor(center_xz.x / 64.0)), int(floor(center_xz.y / 64.0))])
	mi.set_meta("surface_zone", "natural")
	mi.set_meta("surface_zone_id", 0)
	mi.set_meta("owner_id", "terrain_copper_run_valley")
	mi.set_meta("category", "terrain")
	return mi


static func _build_copper_run_river_fallback_mesh(
	center_xz: Vector2,
	axis_across: Vector2,
	axis_along: Vector2,
	half_w: float,
	half_len: float,
	water_y: float,
	bed_sampler: Callable
) -> MeshInstance3D:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	var cols := PackedColorArray()
	var idx := PackedInt32Array()
	var nu: int = 24
	var nv: int = 64
	for iv: int in range(nv + 1):
		var fv: float = float(iv) / float(nv)
		var dv: float = lerpf(-half_len, half_len, fv)
		for iu: int in range(nu + 1):
			var fu: float = float(iu) / float(nu)
			var du: float = lerpf(-half_w, half_w, fu)
			var wp2: Vector2 = center_xz + axis_across * du + axis_along * dv
			var bed_y: float = float(bed_sampler.call(wp2.x, wp2.y))
			var depth_m: float = maxf(water_y - bed_y, 0.02)
			var shore_sdf: float = maxf(half_w - absf(du), 0.0)
			var shore_foam: float = clampf(1.0 - shore_sdf / 2.2, 0.0, 1.0)
			verts.append(Vector3(wp2.x, water_y, wp2.y))
			norms.append(Vector3.UP)
			uvs.append(Vector2(fu * half_w * 0.5, fv * half_len * 0.5))
			uv2s.append(Vector2(depth_m, shore_sdf))
			cols.append(Color(shore_foam, 0.0, 0.0, 1.0))
	var stride: int = nu + 1
	for iv2: int in range(nv):
		for iu2: int in range(nu):
			var a: int = iv2 * stride + iu2
			var b: int = a + 1
			var c: int = a + stride
			var d: int = c + 1
			idx.append(a); idx.append(b); idx.append(d)
			idx.append(a); idx.append(d); idx.append(c)
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TEX_UV2] = uv2s
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	var mi := MeshInstance3D.new()
	mi.name = "CopperRunRiverSheet"
	mi.mesh = am
	mi.material_override = WaterDomainRenderer.water_material(&"river")
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("mesh_source", "w2_postroad_copper_run_river")
	return mi


func _export_postroad_bridge_shot() -> void:
	var stage := Node3D.new()
	stage.name = "W2PostroadBridgeStage"
	root.add_child(stage)

	# 1. Authoritative Ground Spine valley terrain carved with the 38m copper_run river gorge across west_trade
	var terrain_mi: MeshInstance3D = _build_v2_terrain_patch(RIVER_COPPER_RUN_PT, 175.0, 1.75)
	stage.add_child(terrain_mi)

	# 2. Authoritative Water Spine river surface along copper_run gorge at y = 36.2m (zero StandardMaterial3D)
	var nrm_riv: Vector2 = COPPER_RUN_NORMAL.normalized()
	var tang_riv := Vector2(-nrm_riv.y, nrm_riv.x)
	var half_w: float = 18.0
	var half_len: float = 170.0
	var copper_poly := PackedVector2Array([
		RIVER_COPPER_RUN_PT - nrm_riv * half_w - tang_riv * half_len,
		RIVER_COPPER_RUN_PT + nrm_riv * half_w - tang_riv * half_len,
		RIVER_COPPER_RUN_PT + nrm_riv * half_w + tang_riv * half_len,
		RIVER_COPPER_RUN_PT - nrm_riv * half_w + tang_riv * half_len,
	])
	var copper_bed_sampler := func(x: float, z: float) -> float:
		return float(_sample_postroad_bridge_ground(x, z).get("height_m", 31.0))
	var water_node: Node3D = WaterDomainRenderer.mount_body(stage, {
		"id": "CopperRunRiverWater",
		"kind": &"river",
		"polygon": copper_poly,
		"surface_y": 36.2,
		"bed_sampler": copper_bed_sampler,
		"flow_dir": tang_riv,
		"flow_mps": 1.35,
		"shore_style": "canyon_cobble",
	})
	WaterDomainRenderer.drain_pending()
	if water_node != null and water_node.get_child_count() == 0:
		# Pre-WP-A2 fallback while mount_body is the WP-0 stub: real river_surface.gdshader mesh with UV2 shoreline data.
		water_node.add_child(_build_copper_run_river_fallback_mesh(
			RIVER_COPPER_RUN_PT, nrm_riv, tang_riv, half_w, half_len, 36.2, copper_bed_sampler
		))

	# 3. Real SeedAssetHydrator + real SeedRegionalStream -> spawns W2-07 verges, vignettes & WP-MOD-3 modular bridge!
	var hydrator: RefCounted = AssetHydratorScript.new()
	hydrator.call("set_lru_capacity", 512)
	var stream: Node = RegionalStreamScript.new() as Node
	stream.name = "W2PostroadRegionalStream"
	stage.add_child(stream)
	var outside_fn := func(pt: Vector2) -> bool:
		return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
	stream.call(
		"configure",
		_atlas,
		WORLD_SEED,
		hydrator,
		Callable(self, "_sample_postroad_bridge_ground"),
		outside_fn,
		[],
		Callable(),
		Callable(),
		{"use_capital_masterplans": false}
	)
	stream.call("update_viewer", Vector3(RIVER_COPPER_RUN_PT.x, 42.0, RIVER_COPPER_RUN_PT.y), QUALITY_TIER, 1)
	for _p: int in range(1800):
		var st: Dictionary = stream.call("status") as Dictionary
		if int(st.get("pending", 0)) == 0:
			break
		stream.call("pump", true)
	await process_frame

	var st_final: Dictionary = stream.call("status") as Dictionary
	# Locate actual mounted modular bridge & hydrate headless MultiMesh `instance_transforms` metadata
	# from live diagnostics (nav_links + pier_records) since DummyRenderer returns Identity for MultiMesh.get_instance_transform().
	var bridge_center := Vector3(RIVER_COPPER_RUN_PT.x, 42.0, RIVER_COPPER_RUN_PT.y)
	var bridge_dir_xz := Vector2(-0.871, -0.492).normalized()
	var bridge_count: int = int(st_final.get("bridge_spans", 0))
	var verge_props: int = int(st_final.get("verge_props", 0))
	for grp_n: Node in stream.get_children():
		for ch: Node in grp_n.get_children():
			if ch is Node3D and bool(ch.get_meta("modular_bridge", false)):
				var bn: Node3D = ch as Node3D
				var diag: Dictionary = bn.get_meta("diagnostics", {}) as Dictionary
				var nav_links: Array = diag.get("nav_links", []) as Array
				var pier_records: Array = diag.get("pier_records", []) as Array
				if not nav_links.is_empty():
					var p_first: Vector3 = (nav_links[0] as Dictionary)["start"] as Vector3
					var p_last: Vector3 = (nav_links[nav_links.size() - 1] as Dictionary)["end"] as Vector3
					bridge_center = (p_first + p_last) * 0.5
					var dv := Vector2(p_last.x - p_first.x, p_last.z - p_first.z)
					if dv.length() > 0.1:
						bridge_dir_xz = dv.normalized()
					# Reconstruct exact per-module transforms for headless MultiMesh export
					var abut_xfs: Array = []
					var mid_xfs: Array = []
					for nli: int in range(nav_links.size()):
						var nl: Dictionary = nav_links[nli] as Dictionary
						var ns: Vector3 = nl["start"] as Vector3
						var ne: Vector3 = nl["end"] as Vector3
						var mid_p: Vector3 = (ns + ne) * 0.5
						var d3: Vector3 = (ne - ns)
						var yaw_b: float = atan2(-d3.z, d3.x)
						var xf_m := Transform3D(Basis(Vector3.UP, yaw_b), mid_p)
						if nli == 0 or nli == nav_links.size() - 1:
							abut_xfs.append(xf_m)
						else:
							mid_xfs.append(xf_m)
					var yaw_p: float = atan2(-bridge_dir_xz.y, bridge_dir_xz.x)
					var foot_xfs: Array = []
					var shaft_xfs: Array = []
					for pr_v: Variant in pier_records:
						if not (pr_v is Dictionary):
							continue
						var pr: Dictionary = pr_v as Dictionary
						var pxz: Vector2 = pr["pos_xz"] as Vector2
						var bot_y: float = float(pr.get("actual_bottom_y", 30.0))
						var top_y: float = float(pr.get("socket_y", 41.0))
						var sh_cnt: int = int(pr.get("shaft_count", 0))
						foot_xfs.append(Transform3D(Basis(Vector3.UP, yaw_p), Vector3(pxz.x, bot_y, pxz.y)))
						var span_h: float = maxf(top_y - (bot_y + 1.0), 0.5)
						var step_h: float = span_h / float(maxi(sh_cnt, 1))
						for si: int in range(sh_cnt):
							shaft_xfs.append(Transform3D(Basis(Vector3.UP, yaw_p), Vector3(pxz.x, bot_y + 1.0 + float(si) * step_h, pxz.y)))
					for mm_child: Node in bn.find_children("*", "MultiMeshInstance3D", true, false):
						var mmi: MultiMeshInstance3D = mm_child as MultiMeshInstance3D
						if mmi == null or mmi.multimesh == null:
							continue
						var role_s: String = str(mmi.get_meta("piece_role", ""))
						var chosen: Array = []
						if role_s.begins_with("abutment"):
							chosen = abut_xfs
						elif role_s == "mid_span":
							chosen = mid_xfs
						elif role_s == "pier_foot":
							chosen = foot_xfs
						elif role_s == "pier_shaft":
							chosen = shaft_xfs
						if chosen.size() > 0:
							# Match exact multimesh instance_count
							var target_n: int = mmi.multimesh.instance_count
							var final_xfs: Array = chosen.slice(0, target_n) if chosen.size() >= target_n else chosen
							mmi.set_meta("instance_transforms", final_xfs)
							var maabb: AABB = mmi.multimesh.mesh.get_aabb() if mmi.multimesh.mesh != null else AABB(Vector3(-4, -2, -4), Vector3(8, 4, 8))
							var comb := AABB()
							for xi: int in range(final_xfs.size()):
								var xf_i: Transform3D = final_xfs[xi] as Transform3D
								var wa := AABB(xf_i.origin + maabb.position - Vector3(2, 2, 2), maabb.size + Vector3(4, 4, 4))
								comb = wa if xi == 0 else comb.merge(wa)
							mmi.multimesh.custom_aabb = comb
							mmi.custom_aabb = comb
				break

	# 4. Mount W2-05 midfield canopy band + 3-ring Horizon + W2-02 Living Sky
	var hab: Node = HabitatRendererScript.new() as Node
	hab.name = "PostroadCanopyBand"
	stage.add_child(hab)
	hab.call("set_quality_tier", QUALITY_TIER)
	hab.call("configure_midfield_canopy_band", Callable(self, "_sample_postroad_bridge_ground"), _atlas, WORLD_SEED, true)
	hab.call("sync_midfield_canopy_band", bridge_center, QUALITY_TIER)

	var horizon_node: Node = HorizonScript.new() as Node
	horizon_node.name = "PostroadHorizon"
	stage.add_child(horizon_node)
	horizon_node.call("attach_to_world", horizon_node, WORLD_SEED, [], null, bridge_center, 165.0)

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
	wv2.call("set_day_phase", 0.62)
	wv2.call("step_atmosphere", 0.05, bridge_center, false, false)
	await process_frame

	# Dramatic 3/4 oblique riverside view anchored directly to the live bridge_center & strictly above riverbank ground!
	var perp_xz := Vector2(-bridge_dir_xz.y, bridge_dir_xz.x).normalized()
	var eye_xz := Vector2(bridge_center.x, bridge_center.z) - bridge_dir_xz * 26.0 + perp_xz * 24.0
	var eye_ground_y: float = float(_sample_postroad_bridge_ground(eye_xz.x, eye_xz.y).get("height_m", 42.0))
	var eye7 := Vector3(eye_xz.x, maxf(bridge_center.y + 6.0, eye_ground_y + 4.5), eye_xz.y)
	var tgt7 := Vector3(bridge_center.x, bridge_center.y - 0.8, bridge_center.z)
	print("W2_INT_BRIDGE_CAM center=%s eye=%s eye_ground_y=%.2f" % [str(bridge_center), str(eye7), eye_ground_y])
	await _export_shot_from_root("07_western_postroad_and_modular_bridge", stage, eye7, tgt7, 60.0, {
		"route": "west_trade",
		"bridge_spans": bridge_count,
		"verge_props": verge_props,
		"note": "Real SeedRegionalStream + real SeedAssetHydrator GLBs + WP-MOD-3 SeedModularSpanAssembler across 38m copper_run river gorge",
	})

	hab.call("clear_midfield_canopy_band")
	if stream.has_method("clear_town_precincts"):
		stream.call("clear_town_precincts")
	WaterDomainRenderer.drain_pending()
	stage.get_parent().remove_child(stage)
	stage.free()
	GroundMaterial.release()
	await process_frame


func _export_wilderness_ecotone_shot() -> void:
	var scene: PackedScene = load("res://scenes/seed_world_main.tscn") as PackedScene
	if scene == null or not ClassDB.class_exists(&"SeedWorldGenNode"):
		_errors.append("Missing SeedWorldMain or SeedWorldGenNode for shot 08")
		return

	var world: Node3D = scene.instantiate() as Node3D
	world.call("configure_launch", {
		"quality_tier": QUALITY_TIER,
		"world_seed": WORLD_SEED,
		"load_save": false,
		"generator_version": 5,
		"selected_character_id": "race_morningstar_human",
		"visual_style_preset": "B",
	})
	root.add_child(world)
	world.set_process(false)
	world.set_physics_process(false)
	world.get_node("Player").set_physics_process(false)
	world.call("set_camera_perspective_v2", true)
	world.get_node("SeedHud").call("set_clean_hud_hidden", true)
	await process_frame
	await process_frame

	# Scenic wilderness ecotone overlook in Whispering Forest / Silverwoods valley framing dense near forest, W2-05 128-352m bald-donut closure, folded alpine cordillera & living sky clouds
	var gen: Node = world.call("get_world_gen_node")
	var ov_x: float = 2480.0
	var ov_z: float = -1320.0
	var ov_y: float = 44.0
	if is_instance_valid(gen) and gen.has_method("sample_world_atlas"):
		var a: Dictionary = gen.call("sample_world_atlas", WORLD_SEED, ov_x, ov_z) as Dictionary
		if a.has("height_m"):
			ov_y = float(a["height_m"])
	var sup: Dictionary = world.call("sample_relief_support_v5", ov_x, ov_y + 120.0, ov_z, 260.0, 0.1) as Dictionary
	if bool(sup.get("found", false)):
		ov_y = maxf(ov_y, float(sup.get("y_m", ov_y)))

	var eye8 := Vector3(ov_x, ov_y + 16.0, ov_z)
	var tgt8 := Vector3(1750.0, ov_y + 24.0, -2180.0)
	world.call("apply_v5_environment_baseline", "noon_clear", eye8)
	await process_frame

	var spec8 := {
		"ok": true,
		"id": "08_wilderness_ecotone_vista",
		"pos": eye8,
		"look_at": tgt8,
		"stream_focus_pos": eye8,
		"fov_deg": 58.0,
		"far_m": 4500.0,
		"expected_tier": QUALITY_TIER,
	}
	var shot_dir: String = _out_dir.path_join("08_wilderness_ecotone_vista")
	DirAccess.make_dir_recursive_absolute(shot_dir)
	var exp_res: Dictionary = Exporter.export_camera_snapshot(world, "08_wilderness_ecotone_vista", QUALITY_TIER, WORLD_SEED, shot_dir, {
		"camera_spec_override": spec8,
		"viewport_size": Vector2(_viewport_w, _viewport_h),
		"skip_hud": true,
		"require_horizon_rings": true,
		"expected_horizon_rings": 3,
		"require_exported_horizon_meshes": true,
	})
	if not bool(exp_res.get("ok", false)):
		# Retry once after stream settle
		exp_res = Exporter.export_camera_snapshot(world, "08_wilderness_ecotone_vista", QUALITY_TIER, WORLD_SEED, shot_dir, {
			"camera_spec_override": spec8,
			"viewport_size": Vector2(_viewport_w, _viewport_h),
			"skip_hud": true,
			"require_horizon_rings": true,
			"expected_horizon_rings": 3,
			"require_exported_horizon_meshes": true,
		})

	if not bool(exp_res.get("ok", false)):
		_errors.append("08_wilderness_ecotone_vista export failed: %s" % str(exp_res.get("error", "unknown")))
	else:
		_manifest_shots.append({
			"id": "08_wilderness_ecotone_vista",
			"ok": true,
			"eye": [eye8.x, eye8.y, eye8.z],
			"target": [tgt8.x, tgt8.y, tgt8.z],
			"fov_deg": 58.0,
			"geometry_digest": str(exp_res.get("geometry_digest", "")),
			"source": "live_seed_world_main",
		})
		print("W2_INT_CAPTURE_OK 08_wilderness_ecotone_vista live_world digest=%s" % str(exp_res.get("geometry_digest", "")).substr(0, 12))

	world.call("cleanup")
	world.free()
	await process_frame


func _export_interior_shots() -> void:
	var mgr: Node = CellManagerScript.new() as Node
	mgr.name = "W2IntGalleryCellManager"
	root.add_child(mgr)

	var player := Node3D.new()
	player.name = "W2IntGalleryPlayer"
	root.add_child(player)
	var street_pose := Transform3D(Basis(Vector3.UP, 0.35), Vector3(124.5, 18.25, -42.75))
	player.global_transform = street_pose

	var specs: Array[Dictionary] = [
		{
			"id": "09_interior_tavern_dressed",
			"building_id": "bld_w2int_tavern_inn",
			"archetype": "tavern_inn",
			"cam_local": Vector3(-2.45, 2.55, 3.65),
			"look_local": Vector3(0.45, 1.05, -2.75),
			"fov": 68.0,
			"ambient_col": Color(0.32, 0.40, 0.56),
			"ambient_energy": 0.18,
			"exposure": 1.20,
			"seed": 20261228,
		},
		{
			"id": "10_interior_noble_library_or_guild",
			"building_id": "bld_w2int_library_study",
			"archetype": "library_study",
			"cam_local": Vector3(3.25, 2.35, 3.15),
			"look_local": Vector3(-1.35, 1.75, -2.65),
			"fov": 68.0,
			"ambient_col": Color(0.36, 0.44, 0.60),
			"ambient_energy": 0.21,
			"exposure": 1.20,
			"seed": 20261339,
		},
	]

	for ps: Dictionary in specs:
		var sid: String = str(ps["id"])
		if not _want(sid):
			continue
		var bid: String = str(ps["building_id"])
		var arch_id: String = str(ps["archetype"])
		mgr.register_door_portal({
			"building_id": bid,
			"region_id": "greyharbor",
			"room_archetype": arch_id,
			"label_zh": arch_id,
			"exterior_door_transform": street_pose,
			"outward_normal": Vector3(0.0, 0.0, 1.0),
			"seed": int(ps["seed"]),
		})
		mgr.prewarm_building(bid)
		player.global_transform = street_pose
		var ent: Dictionary = mgr.enter_building(bid, player, {
			"include_architectural_props": false,
			"include_woven_rug": true,
		})
		if not bool(ent.get("ok", false)):
			_errors.append("%s enter_building failed" % sid)
			continue

		var info: Dictionary = mgr.get_active_cell_info()
		var cell_root: Node3D = info.get("root", null) as Node3D
		var cell_origin: Vector3 = info["cell_origin"] as Vector3

		var aux := Node3D.new()
		aux.name = "ProofAuxRig"
		cell_root.add_child(aux)

		var env := Environment.new()
		env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
		env.ambient_light_color = ps["ambient_col"] as Color
		env.ambient_light_energy = float(ps["ambient_energy"])
		env.ambient_light_sky_contribution = 0.08
		env.tonemap_exposure = float(ps["exposure"])
		var we := WorldEnvironment.new()
		we.name = "InteriorWorldEnvironment"
		we.environment = env
		aux.add_child(we)

		var sun := DirectionalLight3D.new()
		sun.name = "ExteriorSkylightDim"
		sun.light_color = Color(0.78, 0.88, 1.0)
		sun.light_energy = 0.08
		sun.shadow_enabled = true
		sun.rotation_degrees = Vector3(-42.0, -58.0, 0.0)
		aux.add_child(sun)

		var cam := Camera3D.new()
		cam.name = "ProofCamera"
		cam.fov = float(ps["fov"])
		cam.near = 0.08
		cam.far = 120.0
		aux.add_child(cam)
		cam.global_position = cell_origin + (ps["cam_local"] as Vector3)
		cam.look_at(cell_origin + (ps["look_local"] as Vector3), Vector3.UP)
		cam.current = true
		await process_frame

		var shot_dir: String = _out_dir.path_join(sid)
		DirAccess.make_dir_recursive_absolute(shot_dir)
		var exp_res: Dictionary = Exporter.export_world_dump(cell_root, {
			"camera_id": sid,
			"out_dir": shot_dir,
			"camera_node": cam,
			"viewport_size": Vector2(_viewport_w, _viewport_h),
			"skip_hud": true,
			"disable_frustum_cull": true,
		})

		cell_root.remove_child(aux)
		aux.free()
		mgr.exit_building(player)

		if not bool(exp_res.get("ok", false)):
			_errors.append("%s interior export failed" % sid)
		else:
			_manifest_shots.append({
				"id": sid,
				"ok": true,
				"archetype": arch_id,
				"furnished_count": int(ent.get("furnished_count", 0)),
				"gross_floor_m2": snappedf(float(ent.get("gross_floor_m2", 0.0)), 0.1),
				"density_props_per_m2": snappedf(float(ent.get("density_props_per_m2", 0.0)), 0.001),
				"missing_glb_count": int(ent.get("missing_glb_count", -1)),
				"draw_calls": int(ent.get("draw_calls", 0)),
				"geometry_digest": str(exp_res.get("geometry_digest", "")),
			})
			print("W2_INT_CAPTURE_OK %s arch=%s props=%d density=%.3f/m2 dc=%d" % [
				sid,
				arch_id,
				int(ent.get("furnished_count", 0)),
				float(ent.get("density_props_per_m2", 0.0)),
				int(ent.get("draw_calls", 0)),
			])

	mgr.cleanup()
	root.remove_child(mgr)
	mgr.free()
	root.remove_child(player)
	player.free()
	await process_frame
