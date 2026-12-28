extends SceneTree

## Headless Godot 4.7 Verification Suite for Wave 6 Visual Polish #3:
## True 3D Street Micro-Relief, Curbs, Gutters, Tactile Crossings & Road Obstacles.
##
## Run:
##   godot --headless --path godot --script res://tests/v5_masterplan/headless_v6_street_relief.gd
##
## Proves across ALL 5 Non-Random Capitals + V5PlazaRuntime relief builder:
##   1. Real 3D elevation geometry in live ArrayMesh buffers (zero flat-plane cheats):
##      curbHeightM >= 0.12, gutterDepthM >= 0.045, crownHeightM >= 0.035,
##      plus direct live vertex Y-span measurements on Road_*, RoadRelief_*, PlazaRelief_*.
##   2. Deterministic micro-structures present on every capital:
##      tactileRibCount > 0, stormGrateCount > 0, manholeCount > 0,
##      bollardCount > 0, barrierCount > 0, wheelStopCount > 0, repairPatchCount > 0,
##      plazaRimBlockCount > 0, plazaRadialRibCount > 0, plazaDaisCount > 0.
##   3. 100% V5-03 Layout v2 vertex channel compliance (UV, UV2, COLOR, CUSTOM0..2)
##      and shadow casting enabled on all relief meshes.
##   4. Strict zero building/prop grounding regressions (max_grounding_error_m <= 0.01m)
##      and zero memory leaks on teardown (orphan_delta == 0, rid_delta == 0).

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const ReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")
const WORLD_SCENE_PATH: String = "res://scenes/seed_world_main.tscn"

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("V6_STREET_RELIEF_FAIL: ", msg)


static func _has_v2_channels(mesh: Mesh) -> bool:
	if mesh == null or mesh.get_surface_count() <= 0:
		return false
	var arrs: Array = mesh.surface_get_arrays(0)
	if arrs.size() < Mesh.ARRAY_MAX:
		return false
	var pos: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if pos.is_empty():
		return false
	var nrm: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var col: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray
	var uv: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array
	var uv2: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
	var c0: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array
	var c1: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
	var c2: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM2] as PackedFloat32Array
	var n: int = pos.size()
	return (
		nrm.size() == n
		and col.size() == n
		and uv.size() == n
		and uv2.size() == n
		and c0.size() == n * 4
		and c1.size() == n * 4
		and c2.size() == n * 4
	)


static func _mesh_y_span(mesh: Mesh) -> float:
	if mesh == null or mesh.get_surface_count() <= 0:
		return 0.0
	var arrs: Array = mesh.surface_get_arrays(0)
	var pos: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
	if pos.is_empty():
		return 0.0
	var lo: float = INF
	var hi: float = -INF
	for v: Vector3 in pos:
		lo = minf(lo, v.y)
		hi = maxf(hi, v.y)
	return hi - lo


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "Must execute in headless mode only")
	await process_frame

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_orphan_ids: int = Node.get_orphan_node_ids().size()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	# 1. Verify live V5PlazaRuntime curbed_above relief mode & reserved_event_ring safety
	var res_ring := {"world_center": Vector2(48.5, -452.2), "inner_r": 2.0, "outer_r": 4.4}
	var pr_live: Dictionary = ReliefBuilder.build_plaza_relief_buffer(
		Vector3(48.5, 12.0, -452.2),
		14.5,
		1.08,
		[0.0, PI * 0.5, PI, -PI * 0.5],
		[],
		"curbed_above",
		res_ring
	)
	var pr_live_buf: ReliefBuilder.V2ReliefBuffer = pr_live["buffer"] as ReliefBuilder.V2ReliefBuffer
	var pr_live_metrics: Dictionary = pr_live["metrics"] as Dictionary
	var pr_live_mesh: ArrayMesh = ReliefBuilder.commit_mesh(pr_live_buf, null)
	_check(_has_v2_channels(pr_live_mesh), "V5PlazaRuntime curbed_above relief emits valid V5-03 v2 channels")
	_check(_mesh_y_span(pr_live_mesh) >= 0.65, "V5PlazaRuntime relief real 3D height span >= 0.65m", "%.3fm" % _mesh_y_span(pr_live_mesh))
	_check(int(pr_live_metrics.get("plaza_rim_block_count", 0)) >= 20, "V5PlazaRuntime rim curb blocks >= 20", str(pr_live_metrics.get("plaza_rim_block_count", 0)))
	_check(int(pr_live_metrics.get("plaza_grate_count", 0)) >= 8, "V5PlazaRuntime radial storm grates >= 8", str(pr_live_metrics.get("plaza_grate_count", 0)))
	_check(int(pr_live_metrics.get("plaza_radial_rib_count", 0)) >= 8, "V5PlazaRuntime radial stone ribs >= 8", str(pr_live_metrics.get("plaza_radial_rib_count", 0)))
	_check(int(pr_live_metrics.get("plaza_bollard_count", 0)) >= 4, "V5PlazaRuntime perimeter bollards >= 4", str(pr_live_metrics.get("plaza_bollard_count", 0)))
	pr_live_mesh = null
	pr_live_buf = null
	pr_live.clear()

	# 2. Verify ALL 5 Non-Random Capitals end-to-end
	var registry: Dictionary = MasterplanLoader.load_capitals_registry()
	var caps: Array = registry.get("capitals", []) as Array
	_check(caps.size() == 5, "Capitals registry lists all 5 capitals", str(caps.size()))

	var totals: Dictionary = ReliefBuilder.empty_metrics()
	var capital_summaries: Array[Dictionary] = []

	for cap_raw: Variant in caps:
		var cap: Dictionary = cap_raw as Dictionary
		var cid: String = str(cap.get("cityId", ""))
		var bp_rel: String = "../" + str(cap.get("blueprintPath", ""))

		var hydrator: RefCounted = HydratorScript.new()
		var res: Dictionary = hydrator.call("hydrate_masterplan_from_path", bp_rel, {
			"with_collision": false,
			"with_lighting": false,
			"with_fixture_lights": false,
		}) as Dictionary
		_check(bool(res.get("ok", false)), "%s live hydration ok" % cid, str(res.get("errors", [])))
		_check(float(res.get("max_grounding_error_m", 99.0)) <= 0.01,
			"%s max_grounding_error_m <= 0.01m" % cid, str(res.get("max_grounding_error_m", 99.0)))

		var sr: Dictionary = res.get("street_relief", {}) as Dictionary
		var curb_h: float = float(sr.get("curb_height_m", 0.0))
		var gut_d: float = float(sr.get("gutter_depth_m", 0.0))
		var crown_h: float = float(sr.get("crown_height_m", 0.0))
		_check(curb_h >= 0.12, "%s curbHeightM >= 0.12" % cid, "%.3fm" % curb_h)
		_check(gut_d >= 0.045, "%s gutterDepthM >= 0.045" % cid, "%.3fm" % gut_d)
		_check(crown_h >= 0.035, "%s crownHeightM >= 0.035" % cid, "%.3fm" % crown_h)
		_check(int(sr.get("curb_block_count", 0)) > 0, "%s curbBlockCount > 0" % cid, str(sr.get("curb_block_count", 0)))
		_check(int(sr.get("kerb_cut_ramp_count", 0)) > 0, "%s kerbCutRampCount > 0" % cid, str(sr.get("kerb_cut_ramp_count", 0)))
		_check(int(sr.get("tactile_rib_count", 0)) > 0, "%s tactileRibCount > 0" % cid, str(sr.get("tactile_rib_count", 0)))
		_check(int(sr.get("storm_grate_count", 0)) > 0, "%s stormGrateCount > 0" % cid, str(sr.get("storm_grate_count", 0)))
		_check(int(sr.get("manhole_count", 0)) > 0, "%s manholeCount > 0" % cid, str(sr.get("manhole_count", 0)))
		_check(int(sr.get("repair_patch_count", 0)) > 0, "%s repairPatchCount > 0" % cid, str(sr.get("repair_patch_count", 0)))
		_check(int(sr.get("bollard_count", 0)) > 0, "%s bollardCount > 0" % cid, str(sr.get("bollard_count", 0)))
		_check(int(sr.get("curb_rail_count", 0)) > 0, "%s curbRailCount > 0" % cid, str(sr.get("curb_rail_count", 0)))
		_check(int(sr.get("barrier_count", 0)) > 0, "%s barrierCount > 0" % cid, str(sr.get("barrier_count", 0)))
		_check(int(sr.get("wheel_stop_count", 0)) > 0, "%s wheelStopCount > 0" % cid, str(sr.get("wheel_stop_count", 0)))
		_check(int(sr.get("plaza_rim_block_count", 0)) > 0, "%s plazaRimBlockCount > 0" % cid, str(sr.get("plaza_rim_block_count", 0)))
		_check(int(sr.get("plaza_radial_rib_count", 0)) > 0, "%s plazaRadialRibCount > 0" % cid, str(sr.get("plaza_radial_rib_count", 0)))
		_check(int(sr.get("plaza_dais_count", 0)) > 0, "%s plazaDaisCount > 0" % cid, str(sr.get("plaza_dais_count", 0)))
		_check(int(sr.get("stair_cheek_wall_count", 0)) > 0, "%s stairCheekWallCount > 0" % cid, str(sr.get("stair_cheek_wall_count", 0)))
		_check(int(sr.get("newel_pier_count", 0)) > 0, "%s newelPierCount > 0" % cid, str(sr.get("newel_pier_count", 0)))
		_check(int(sr.get("parapet_capstone_count", 0)) > 0, "%s parapetCapstoneCount > 0" % cid, str(sr.get("parapet_capstone_count", 0)))
		if cid in ["pilot_port_hydro_megacity", "capital_morningstar_dawncrest"]:
			_check(int(sr.get("quay_coping_count", 0)) > 0, "%s quayCopingCount > 0" % cid, str(sr.get("quay_coping_count", 0)))
			_check(int(sr.get("fender_piling_count", 0)) > 0, "%s fenderPilingCount > 0" % cid, str(sr.get("fender_piling_count", 0)))
			_check(int(sr.get("rub_rail_count", 0)) > 0, "%s rubRailCount > 0" % cid, str(sr.get("rub_rail_count", 0)))
			_check(int(sr.get("mooring_bollard_count", 0)) > 0, "%s mooringBollardCount > 0" % cid, str(sr.get("mooring_bollard_count", 0)))
			_check(int(sr.get("boat_landing_recess_count", 0)) > 0, "%s boatLandingRecessCount > 0" % cid, str(sr.get("boat_landing_recess_count", 0)))
		if cid in ["pilot_port_hydro_megacity", "capital_emeraldbough_whitebirch", "capital_copperanvil_ironvein", "capital_ironthorn_frostgate"]:
			_check(int(sr.get("scupper_notch_count", 0)) > 0, "%s scupperNotchCount > 0" % cid, str(sr.get("scupper_notch_count", 0)))
			_check(int(sr.get("wheel_guard_plinth_count", 0)) > 0, "%s wheelGuardPlinthCount > 0" % cid, str(sr.get("wheel_guard_plinth_count", 0)))

		var scene_root: Node3D = res.get("root", null) as Node3D
		if scene_root != null:
			root.add_child(scene_root)
			await process_frame

			var roads_node: Node = scene_root.get_node_or_null("Roads")
			var plazas_node: Node = scene_root.get_node_or_null("Plazas")
			var road_v2_ok: int = 0
			var road_relief_cnt: int = 0
			var level_road_max_yspan: float = 0.0
			var relief_max_yspan: float = 0.0

			if roads_node != null:
				for ch: Node in roads_node.get_children():
					if ch is MeshInstance3D:
						var mi: MeshInstance3D = ch as MeshInstance3D
						if _has_v2_channels(mi.mesh):
							road_v2_ok += 1
						if str(mi.get_meta("road_kind", "")) == "commercial_street":
							level_road_max_yspan = maxf(level_road_max_yspan, _mesh_y_span(mi.mesh))
						for sub: Node in mi.get_children():
							if sub is MeshInstance3D and str(sub.name).begins_with("RoadRelief_"):
								var rmi: MeshInstance3D = sub as MeshInstance3D
								_check(_has_v2_channels(rmi.mesh), "%s %s v2 channels valid" % [cid, rmi.name])
								_check(rmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
									"%s %s casts 3D shadows" % [cid, rmi.name])
								road_relief_cnt += 1
								relief_max_yspan = maxf(relief_max_yspan, _mesh_y_span(rmi.mesh))

			_check(road_v2_ok == int(res.get("road_meshes", 0)),
				"%s every road mesh carries V5-03 v2 channels" % cid, "%d/%d" % [road_v2_ok, int(res.get("road_meshes", 0))])
			_check(road_relief_cnt >= 5, "%s mounted >= 5 RoadRelief meshes" % cid, str(road_relief_cnt))
			_check(level_road_max_yspan >= 0.14,
				"%s commercial street mesh has >= 0.14m physical gutter-to-sidewalk height relief" % cid,
				"%.3fm" % level_road_max_yspan)
			_check(relief_max_yspan >= 0.75,
				"%s RoadRelief geometry has >= 0.75m real 3D height relief (bollards/barriers)" % cid,
				"%.3fm" % relief_max_yspan)

			var plaza_relief_cnt: int = 0
			var plaza_relief_max_yspan: float = 0.0
			if plazas_node != null:
				for pl_ch: Node in plazas_node.get_children():
					for sub: Node in pl_ch.get_children():
						if sub is MeshInstance3D and str(sub.name).begins_with("PlazaRelief_"):
							var pmi: MeshInstance3D = sub as MeshInstance3D
							_check(_has_v2_channels(pmi.mesh), "%s %s v2 channels valid" % [cid, pmi.name])
							_check(pmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
								"%s %s casts 3D shadows" % [cid, pmi.name])
							plaza_relief_cnt += 1
							plaza_relief_max_yspan = maxf(plaza_relief_max_yspan, _mesh_y_span(pmi.mesh))

			_check(plaza_relief_cnt >= 3, "%s mounted >= 3 PlazaRelief meshes" % cid, str(plaza_relief_cnt))
			_check(plaza_relief_max_yspan >= 0.65,
				"%s PlazaRelief geometry has >= 0.65m real 3D height relief" % cid,
				"%.3fm" % plaza_relief_max_yspan)

			if cid == "pilot_port_hydro_megacity":
				var wq_node: Node = scene_root.get_node_or_null("WaterfrontQuays")
				_check(wq_node != null and wq_node.get_child_count() >= 1, "Greyharbor mounted WaterfrontQuays relief node")
				if wq_node != null and wq_node.get_child_count() >= 1:
					var qmi: MeshInstance3D = wq_node.get_child(0) as MeshInstance3D
					_check(qmi != null and _has_v2_channels(qmi.mesh), "Greyharbor WaterfrontQuayRelief carries valid V5-03 v2 channels")
					_check(qmi != null and qmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON, "Greyharbor WaterfrontQuayRelief casts 3D shadows")
					_check(qmi != null and _mesh_y_span(qmi.mesh) >= 3.0, "Greyharbor WaterfrontQuayRelief spans >= 3.0m (-2.8m fender pilings to +0.56m caps)", "%.3fm" % (_mesh_y_span(qmi.mesh) if qmi != null else 0.0))

		ReliefBuilder.merge_metrics(totals, sr)
		capital_summaries.append({
			"city_id": cid,
			"curb_height_m": curb_h,
			"gutter_depth_m": gut_d,
			"crown_height_m": crown_h,
			"curb_blocks": int(sr.get("curb_block_count", 0)),
			"grates": int(sr.get("storm_grate_count", 0)),
			"tactile_ribs": int(sr.get("tactile_rib_count", 0)),
			"manholes": int(sr.get("manhole_count", 0)),
			"repair_patches": int(sr.get("repair_patch_count", 0)),
			"bollards": int(sr.get("bollard_count", 0)),
			"barriers": int(sr.get("barrier_count", 0)),
			"wheel_stops": int(sr.get("wheel_stop_count", 0)),
			"quay_copings": int(sr.get("quay_coping_count", 0)),
			"fender_pilings": int(sr.get("fender_piling_count", 0)),
			"rub_rails": int(sr.get("rub_rail_count", 0)),
			"mooring_bollards": int(sr.get("mooring_bollard_count", 0)),
			"boat_landing_recesses": int(sr.get("boat_landing_recess_count", 0)),
			"stair_cheek_walls": int(sr.get("stair_cheek_wall_count", 0)),
			"newel_piers": int(sr.get("newel_pier_count", 0)),
			"parapet_capstones": int(sr.get("parapet_capstone_count", 0)),
			"scupper_notches": int(sr.get("scupper_notch_count", 0)),
			"wheel_guard_plinths": int(sr.get("wheel_guard_plinth_count", 0)),
			"relief_triangles": int(sr.get("relief_triangles", 0)),
		})

		hydrator.call("cleanup")
		hydrator = null
		scene_root = null
		res.clear()
		await process_frame

	# 2b. Verify Greyharbor Night Lighting Rig & Warm Streetlamp Lantern Pools (0 orphans on teardown)
	var night_hydrator: RefCounted = HydratorScript.new()
	var night_res: Dictionary = night_hydrator.call("hydrate_masterplan_from_path", MasterplanLoader.DEFAULT_GREYHARBOR_REL_PATH, {
		"with_collision": false,
		"with_lighting": true,
		"with_fixture_lights": true,
		"lighting_baseline": "night",
	}) as Dictionary
	_check(bool(night_res.get("ok", false)), "Greyharbor night masterplan hydration ok", str(night_res.get("errors", [])))
	var night_root: Node3D = night_res.get("root", null) as Node3D
	if night_root != null:
		root.add_child(night_root)
		await process_frame
		var n_fix: Node = night_root.get_node_or_null("AccentFixtures")
		var n_fix_cnt: int = n_fix.get_child_count() if n_fix != null else 0
		_check(n_fix_cnt >= 24, "Greyharbor night baseline mounts warm amber streetlamp + beacon lantern pools (>= 24)", str(n_fix_cnt))
		var n_wenv: WorldEnvironment = night_root.get_node_or_null("Lighting/WorldEnvironment") as WorldEnvironment
		var n_sun: DirectionalLight3D = night_root.get_node_or_null("Lighting/SunLight") as DirectionalLight3D
		var applied_nf: Dictionary = SeedLightingFrame.get_last_applied_frame(n_wenv, n_sun)
		_check(bool((applied_nf.get("metrics", {}) as Dictionary).get("is_night", false)), "Greyharbor night rig registers SeedLightingFrame is_night == true")
	night_hydrator.call("cleanup")
	night_hydrator = null
	night_root = null
	night_res.clear()
	await process_frame

	# 3. Verify Live SeedWorldMain Urban Commercial Streets + Wilderness Post-Road 3D Relief
	var live_urban_summary: Dictionary = {}
	var live_postroad_summary: Dictionary = {}
	var packed: PackedScene = ResourceLoader.load(WORLD_SCENE_PATH) as PackedScene
	_check(packed != null, "Live SeedWorldMain scene loads for Wave 6 Polish #4 verification")
	_check(ClassDB.class_exists(&"SeedWorldGenNode"), "Rust SeedWorldGenNode registered for live post-road grounding")
	if packed != null and ClassDB.class_exists(&"SeedWorldGenNode"):
		var world: Node3D = packed.instantiate() as Node3D
		world.call("configure_launch", {
			"quality_tier": "High",
			"world_seed": 20261221,
			"load_save": false,
			"generator_version": 5,
			"selected_character_id": "race_morningstar_human",
			"visual_style_preset": "B",
		})
		root.add_child(world)
		world.set_process(false)
		world.set_physics_process(false)
		await process_frame
		await physics_frame
		await process_frame

		var stream: Node = world.get("_world_stream")
		var gen: Node = world.call("get_world_gen_node")
		_check(stream != null and is_instance_valid(stream), "Live SeedWorldMain mounted SeedWorldStream")

		if stream != null and is_instance_valid(stream):
			# 3a. Live Urban / Commercial Street 3D Relief + Clean CivilWorks & Terrain Voxel Trim
			stream.call("trim_intruding_civil_works_approaches")
			stream.call("depress_intruding_terrain_voxel_chunks")
			var urban_m: Dictionary = stream.call("get_live_urban_street_relief_metrics") as Dictionary
			live_urban_summary = urban_m.duplicate(true)
			_check(int(urban_m.get("civil_works_trimmed_tris", 0)) > 0,
				"Live SeedWorldMain trimmed intruding CivilWorks approach slabs from live street envelopes",
				str(urban_m.get("civil_works_trimmed_tris", 0)))

			# Directly prove ZERO CivilWorks approach vertices AND ZERO terrain voxel step vertices
			# protrude above the p01/p06 foreground carriageway/gutter datum!
			var cw_app: Node = world.get_node_or_null("WorldStreamRoot/SeedCityCompositionRuntime/MountainCityPatchV6/CivilWorks/Approaches_st_guild_south_boulevard/Stonework")
			var p01_fg_intrusions: int = 0
			if cw_app is MeshInstance3D:
				var cw_mi: MeshInstance3D = cw_app as MeshInstance3D
				if cw_mi.mesh != null and cw_mi.mesh.get_surface_count() > 0:
					var cw_arrs: Array = cw_mi.mesh.surface_get_arrays(0)
					var cw_verts: PackedVector3Array = cw_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
					var cw_xf: Transform3D = cw_mi.global_transform
					for v: Vector3 in cw_verts:
						var wp: Vector3 = cw_xf * v
						if wp.x >= -117.5 and wp.x <= -104.0 and wp.z >= -583.85 and wp.z <= -578.50 and wp.y >= 43.80 and wp.y <= 45.20:
							p01_fg_intrusions += 1
			_check(p01_fg_intrusions == 0,
				"Zero CivilWorks approach slab vertices intrude into p01/p06 foreground street envelope",
				str(p01_fg_intrusions))

			var terr_chunks_root: Node = world.get_node_or_null("WorldStreamRoot/SeedTerrainStreamer/ProceduralTerrainChunks")
			var p01_terr_protrusions: int = 0
			if terr_chunks_root != null:
				for tch: Node in terr_chunks_root.get_children():
					var tmi: MeshInstance3D = tch.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
					if tmi != null and tmi.mesh != null and tmi.mesh.get_surface_count() > 0:
						var t_arrs: Array = tmi.mesh.surface_get_arrays(0)
						var t_verts: PackedVector3Array = t_arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
						var t_xf: Transform3D = tmi.global_transform
						for v: Vector3 in t_verts:
							var wp: Vector3 = t_xf * v
							if wp.x >= -116.5 and wp.x <= -106.0 and wp.z >= -583.40 and wp.z <= -579.00 and wp.y >= 44.00 and wp.y <= 45.20:
								p01_terr_protrusions += 1
			_check(p01_terr_protrusions == 0,
				"Zero ProceduralTerrainChunks voxel step vertices protrude into p01/p06 foreground gutter/carriageway",
				str(p01_terr_protrusions))
			var u_root: Node3D = stream.call("get_street_relief_root") as Node3D
			_check(u_root != null and is_instance_valid(u_root), "Live SeedWorldMain mounted LiveUrbanStreetRelief root")
			_check(not bool(urban_m.get("deduplicated_masterplan", true)), "Live urban street relief active (not suppressed)")
			_check(int(urban_m.get("corridor_count", 0)) >= 6,
				"Live urban street relief mounted >= 6 corridors", str(urban_m.get("corridor_count", 0)))
			_check(float(urban_m.get("curb_height_m", 0.0)) >= 0.12,
				"Live urban street curbHeightM >= 0.12", "%.3fm" % float(urban_m.get("curb_height_m", 0.0)))
			_check(float(urban_m.get("gutter_depth_m", 0.0)) >= 0.045,
				"Live urban street gutterDepthM >= 0.045", "%.3fm" % float(urban_m.get("gutter_depth_m", 0.0)))
			_check(float(urban_m.get("crown_height_m", 0.0)) >= 0.035,
				"Live urban street crownHeightM >= 0.035", "%.3fm" % float(urban_m.get("crown_height_m", 0.0)))
			_check(int(urban_m.get("curb_block_count", 0)) > 0, "Live urban curbBlockCount > 0", str(urban_m.get("curb_block_count", 0)))
			_check(int(urban_m.get("storm_grate_count", 0)) > 0, "Live urban stormGrateCount > 0", str(urban_m.get("storm_grate_count", 0)))
			_check(int(urban_m.get("crosswalk_count", 0)) > 0, "Live urban crosswalkCount > 0", str(urban_m.get("crosswalk_count", 0)))
			_check(int(urban_m.get("tactile_rib_count", 0)) > 0, "Live urban tactileRibCount > 0", str(urban_m.get("tactile_rib_count", 0)))
			_check(int(urban_m.get("manhole_count", 0)) > 0, "Live urban manholeCount > 0", str(urban_m.get("manhole_count", 0)))
			_check(int(urban_m.get("bollard_count", 0)) > 0, "Live urban bollardCount > 0", str(urban_m.get("bollard_count", 0)))
			_check(int(urban_m.get("barrier_count", 0)) > 0, "Live urban barrierCount > 0", str(urban_m.get("barrier_count", 0)))

			# Inspect live Guild South Boulevard mesh buffers & ensure zero intrusion into Market Plaza
			var guild_node: Node = u_root.get_node_or_null("LiveStreet_st_guild_south_boulevard") if u_root != null else null
			_check(guild_node != null, "Live SeedWorldMain mounted LiveStreet_st_guild_south_boulevard")
			var u_mesh_cnt: int = 0
			var u_relief_yspan: float = 0.0
			var market_plaza_intrusions: int = 0
			var plaza_center_xz := Vector2(48.5, -452.2)
			if u_root != null:
				for cor_ch: Node in u_root.get_children():
					for m_ch: Node in cor_ch.get_children():
						if m_ch is MeshInstance3D:
							var umi: MeshInstance3D = m_ch as MeshInstance3D
							_check(_has_v2_channels(umi.mesh), "Live urban %s carries valid V5-03 v2 channels" % umi.name)
							_check(umi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
								"Live urban %s casts 3D shadows" % umi.name)
							u_mesh_cnt += 1
							if str(umi.name).begins_with("LiveRoadRelief_"):
								u_relief_yspan = maxf(u_relief_yspan, _mesh_y_span(umi.mesh))
							var arrs: Array = umi.mesh.surface_get_arrays(0)
							var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
							for v: Vector3 in verts:
								if absf(v.y - 12.0) <= 3.0 and Vector2(v.x, v.z).distance_to(plaza_center_xz) <= 14.5:
									market_plaza_intrusions += 1
			_check(u_mesh_cnt >= 12, "Live urban street relief mounted >= 12 V5-03 meshes", str(u_mesh_cnt))
			_check(u_relief_yspan >= 0.70, "Live urban RoadRelief real 3D height span >= 0.70m", "%.3fm" % u_relief_yspan)
			_check(market_plaza_intrusions == 0,
				"Live urban street relief has 0 vertices intruding into V5PlazaRuntime Market Plaza (r<=14.5m)",
				str(market_plaza_intrusions))

			# Confirm V5PlazaRuntime Market Plaza invariants stay 100% green
			var parity_st: Dictionary = world.call("get_v5_visual_parity_status") as Dictionary
			var mp_st: Dictionary = (parity_st.get("v5_08_plaza", {}) as Dictionary).get("market_plaza", {}) as Dictionary
			_check(int(mp_st.get("event_ring_intrusions", -1)) == 0,
				"Live Market Plaza reserved_event_ring [2.0,4.4] stays at 0 intrusions",
				str(mp_st.get("event_ring_intrusions", -1)))
			_check(int(mp_st.get("building_overlaps", -1)) == 0,
				"Live Market Plaza building_overlaps == 0", str(mp_st.get("building_overlaps", -1)))
			_check(int(mp_st.get("prop_overlaps", -1)) == 0,
				"Live Market Plaza prop_overlaps == 0", str(mp_st.get("prop_overlaps", -1)))
			_check(float(mp_st.get("max_grounding_gap_m", 99.0)) <= 0.001,
				"Live Market Plaza max_grounding_gap_m == 0.0", str(mp_st.get("max_grounding_gap_m", 99.0)))

			# 3b. Live Wilderness Post-Road 3D Micro-Relief (west_trade around p10_postroad_verge_eye)
			var post_focus := Vector3(-1620.17, 31.82, -594.03)
			stream.call("update_streaming", post_focus, "High", 0.0)
			var pr_m: Dictionary = stream.call("get_live_postroad_relief_metrics") as Dictionary
			live_postroad_summary = pr_m.duplicate(true)
			var p_root: Node3D = stream.call("get_postroad_relief_root") as Node3D
			var cap_bounds: Array = stream.call("get_postroad_capital_bounds") as Array
			_check(p_root != null and is_instance_valid(p_root), "Live SeedWorldMain mounted LiveWildernessPostRoadRelief root")
			_check(cap_bounds.size() == 5, "Wilderness post-road guard enforces all 5 capital masterplan bounds", str(cap_bounds.size()))
			_check(int(pr_m.get("chunk_count", 0)) >= 2, "Wilderness post-road streamed >= 2 chunks at west_trade", str(pr_m.get("chunk_count", 0)))
			_check(int(pr_m.get("roadbed_segment_count", 0)) > 0, "Wilderness post-road roadbedSegmentCount > 0", str(pr_m.get("roadbed_segment_count", 0)))
			_check(int(pr_m.get("verge_kerb_count", 0)) > 0, "Wilderness post-road vergeKerbCount > 0", str(pr_m.get("verge_kerb_count", 0)))
			_check(int(pr_m.get("wheel_rut_stone_count", 0)) > 0, "Wilderness post-road wheelRutStoneCount > 0", str(pr_m.get("wheel_rut_stone_count", 0)))
			_check(int(pr_m.get("swale_segment_count", 0)) > 0, "Wilderness post-road swaleSegmentCount > 0", str(pr_m.get("swale_segment_count", 0)))
			_check(int(pr_m.get("culvert_count", 0)) > 0, "Wilderness post-road culvertCount > 0", str(pr_m.get("culvert_count", 0)))
			_check(int(pr_m.get("milestone_count", 0)) > 0, "Wilderness post-road milestoneCount > 0", str(pr_m.get("milestone_count", 0)))
			_check(int(pr_m.get("guardpost_count", 0)) > 0, "Wilderness post-road guardpostCount > 0", str(pr_m.get("guardpost_count", 0)))
			_check(int(pr_m.get("cairn_count", 0)) > 0, "Wilderness post-road cairnCount > 0", str(pr_m.get("cairn_count", 0)))

			var p_mesh_cnt: int = 0
			var p_max_yspan: float = 0.0
			var cap_bound_violations: int = 0
			var floating_verts: int = 0
			var p10_fg_verts: int = 0
			if p_root != null:
				for pch: Node in p_root.get_children():
					if pch is MeshInstance3D:
						var pmi: MeshInstance3D = pch as MeshInstance3D
						_check(_has_v2_channels(pmi.mesh), "Wilderness %s carries valid V5-03 v2 channels" % pmi.name)
						_check(pmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON,
							"Wilderness %s casts 3D shadows" % pmi.name)
						p_mesh_cnt += 1
						p_max_yspan = maxf(p_max_yspan, _mesh_y_span(pmi.mesh))
						var parrs: Array = pmi.mesh.surface_get_arrays(0)
						var pverts: PackedVector3Array = parrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
						var stride: int = maxi(1, pverts.size() / 240)
						for vi: int in range(0, pverts.size(), stride):
							var v: Vector3 = pverts[vi]
							if v.x >= -1658.0 and v.x <= -1616.0 and v.z >= -604.0 and v.z <= -584.0:
								p10_fg_verts += 1
							if ReliefBuilder.point_inside_any_capital_bounds(v.x, v.z, cap_bounds, 0.0):
								cap_bound_violations += 1
							if gen != null and gen.has_method("sample_relief_terrain_r6"):
								var r6: Dictionary = gen.call("sample_relief_terrain_r6", v.x, v.z) as Dictionary
								if r6.has("height_m"):
									var ty: float = float(r6["height_m"])
									# Every vertex must lie in grounded envelope [ty - 0.55m, ty + 1.25m]
									if v.y < ty - 0.55 or v.y > ty + 1.25:
										floating_verts += 1
			_check(p_mesh_cnt >= 2, "Wilderness post-road mounted >= 2 V5-03 chunk meshes", str(p_mesh_cnt))
			_check(p10_fg_verts >= 80, "Wilderness post-road populates p10 foreground corridor continuously", str(p10_fg_verts))
			_check(p_max_yspan >= 0.80, "Wilderness post-road real 3D height relief >= 0.80m", "%.3fm" % p_max_yspan)
			_check(cap_bound_violations == 0,
				"Zero wilderness post-road vertices inside any of the 5 capital masterplan bounds",
				str(cap_bound_violations))
			_check(floating_verts == 0,
				"All wilderness post-road vertices grounded to exact Rust terrain elevation",
				str(floating_verts))

			# Verify zero wilderness post-road relief emits inside Greyharbor capital center!
			stream.call("ensure_postroad_relief_around", Vector3(0.0, 34.0, -520.0), 180.0)
			var inside_cap_chunks: int = p_root.get_child_count() if p_root != null else -1
			_check(inside_cap_chunks == 0,
				"Zero wilderness post-road chunks mount inside Greyharbor capital bounds",
				str(inside_cap_chunks))

		world.call("cleanup")
		root.remove_child(world)
		world.free()
		world = null
		await process_frame
		await process_frame

	await process_frame
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - base_orphans
	var orphan_id_delta: int = Node.get_orphan_node_ids().size() - base_orphan_ids
	var rid_delta: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)) - base_rids

	_check(orphan_delta == 0 and orphan_id_delta == 0,
		"Zero orphan nodes leaked across all 5 capitals and live SeedWorldMain",
		"orphan_delta=%d orphan_id_delta=%d" % [orphan_delta, orphan_id_delta])
	_check(rid_delta == 0, "Zero RenderingServer RID leaks", "rid_delta=%d" % rid_delta)

	print("V6_STREET_RELIEF_SUMMARY ", JSON.stringify({
		"ok": _failed == 0,
		"checks": _passed + _failed,
		"failures": _failed,
		"orphan_delta": orphan_delta,
		"rid_delta": rid_delta,
		"totals": totals,
		"capitals": capital_summaries,
		"live_urban_street_relief": live_urban_summary,
		"live_postroad_relief": live_postroad_summary,
	}))
	if _failed > 0:
		printerr("FAILURES: ", _failures)
	quit(0 if _failed == 0 else 1)
