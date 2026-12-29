extends SceneTree

## Headless Acceptance Test for Track #11 (`WP-HORIZON-BACKDROP-AND-FLAGSHIP-CRAFT`):
##   1. Designed 5-Capital Outer-Ring Backdrops & Architectural Skyline (`megacity_hlod.gd`, `seed_relief_skyline.gd`)
##   2. Procedural Macro Terrain Relief, Distant Horizon Shaders & Forest Belts (`horizon.gd`, `horizon_coordinator.gd`, distant shaders)
##   3. WP-BLD-4 All 10 Grand Flagship Hall Monumental Facade Craft (`seed_grand_flagship_halls.gd`)
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_horizon_backdrop_and_flagships.gd

const HorizonScript = preload("res://scripts/horizon.gd")
const HorizonCoordinatorScript = preload("res://scripts/terrain_services/horizon_coordinator.gd")
const MegacityHlodScript = preload("res://scripts/megacity_hlod.gd")
const SkylineScript = preload("res://scripts/seed_relief_skyline.gd")
const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const MasterplanHydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const FlagshipHalls = preload("res://scripts/seed_grand_flagship_halls.gd")

const WORLD_SEED: int = 20261225
const MAX_HORIZON_TRIS: int = 120000

const CAPITAL_SPECS: Array[Dictionary] = [
	{
		"city_id": "capital_morningstar_dawncrest",
		"blueprint": "../data/worldgen/capitals/morningstar_masterplan.v1.json",
		"anchor": Vector3(4002.0, 34.0, 657.0),
		"cam_pos": Vector3(4026.0, 37.2, 712.0),
		"cam_tgt": Vector3(4002.0, 40.5, 658.0),
		"min_backdrop_tris": 5000,
		"min_flora": 250,
		"min_coverage_pct": 40.0,
		"required_features": ["aqueduct_spans", "terrace_walls", "mesas_crags"],
	},
	{
		"city_id": "pilot_port_hydro_megacity",
		"blueprint": "../data/worldgen/capitals/greyharbor_masterplan.v1.json",
		"anchor": Vector3(170.0, 12.0, -450.0),
		"cam_pos": Vector3(120.0, 22.0, 180.0),
		"cam_tgt": Vector3(450.0, 58.0, -750.0),
		"min_backdrop_tris": 6000,
		"min_flora": 350,
		"min_coverage_pct": 35.0,
		"required_features": ["lighthouses", "windmills", "villas"],
	},
	{
		"city_id": "capital_emeraldbough_whitebirch",
		"blueprint": "../data/worldgen/capitals/emeraldbough_masterplan.v1.json",
		"anchor": Vector3(4279.0, 60.0, -2125.0),
		"cam_pos": Vector3(4242.0, 66.5, -2102.0),
		"cam_tgt": Vector3(4460.0, 72.0, -2142.0),
		"min_backdrop_tris": 5000,
		"min_flora": 300,
		"min_coverage_pct": 25.0,
		"required_features": ["pavilions", "terrace_walls", "aqueduct_spans"],
	},
	{
		"city_id": "capital_copperanvil_ironvein",
		"blueprint": "../data/worldgen/capitals/copperanvil_masterplan.v1.json",
		"anchor": Vector3(-4394.0, 136.0, -1829.0),
		"cam_pos": Vector3(-4346.0, 141.5, -1808.0),
		"cam_tgt": Vector3(-4480.0, 152.0, -1870.0),
		"min_backdrop_tris": 5000,
		"min_flora": 140,
		"min_coverage_pct": 25.0,
		"required_features": ["smokestacks", "viaduct_spans", "terrace_walls"],
	},
	{
		"city_id": "capital_ironthorn_frostgate",
		"blueprint": "../data/worldgen/capitals/ironthorn_masterplan.v1.json",
		"anchor": Vector3(-967.0, 228.0, -5657.0),
		"cam_pos": Vector3(-936.0, 231.5, -5604.0),
		"cam_tgt": Vector3(-966.0, 244.0, -5680.0),
		"min_backdrop_tris": 5500,
		"min_flora": 250,
		"min_coverage_pct": 25.0,
		"required_features": ["terrace_walls", "towers", "mesas_crags"],
	},
]

var _checks: int = 0
var _errors: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_errors += 1
		push_error("HORIZON_BACKDROP_FLAGSHIPS FAIL: " + msg)


func _count_physics_nodes(node: Node) -> int:
	var n: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is PhysicsBody3D or cur is CollisionShape3D or cur is Area3D:
			n += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return n


func _verify_shaders() -> void:
	var shader_paths: Array[String] = [
		"res://shaders/seed_distant_relief.gdshader",
		"res://shaders/seed_distant_forest.gdshader",
		"res://shaders/distance_haze.gdshader",
	]
	for sp: String in shader_paths:
		var sh: Shader = ResourceLoader.load(sp) as Shader
		_check(sh != null and not sh.code.is_empty(), "Loaded shader %s" % sp)
	var inc_text: String = FileAccess.get_file_as_string("res://shaders/seed_horizon_aerial.gdshaderinc")
	for uname: String in SkylineScript.REQUIRED_AERIAL_UNIFORMS:
		_check(inc_text.contains(uname), "seed_horizon_aerial.gdshaderinc retains uniform %s" % uname)
	var relief_text: String = FileAccess.get_file_as_string("res://shaders/seed_distant_relief.gdshader")
	_check(relief_text.contains("seed_eval_horizon_strata_and_forest_separation"), "seed_distant_relief uses layered strata/forest separation helper")
	_check(relief_text.contains("AO_LIGHT_AFFECT = clamp(ao_light_affect, 0.0, 0.24)"), "seed_distant_relief enforces AO_LIGHT_AFFECT <= 0.24")
	var haze_text: String = FileAccess.get_file_as_string("res://shaders/distance_haze.gdshader")
	_check(haze_text.contains("single_pass_compositor_active"), "distance_haze preserves single_pass_compositor_active guard")


func _verify_five_capital_backdrops_and_horizon() -> void:
	for spec: Dictionary in CAPITAL_SPECS:
		var cid: String = str(spec["city_id"])
		var anchor: Vector3 = spec["anchor"] as Vector3
		var detected: String = MegacityHlodScript.detect_capital_id_for_anchor(anchor)
		_check(detected == cid, "%s detected by MegacityHlod.detect_capital_id_for_anchor (got '%s')" % [cid, detected])

		var profile: Dictionary = MegacityHlodScript.get_capital_backdrop_profile(cid)
		_check(not profile.is_empty(), "%s returns non-empty backdrop profile" % cid)

		var stage := Node3D.new()
		stage.name = "Stage_" + cid
		root.add_child(stage)

		var hz: Horizon = HorizonScript.new() as Horizon
		hz.name = "MasterplanHorizon"
		stage.add_child(hz)

		var mp: Dictionary = MasterplanLoader.load_masterplan(str(spec["blueprint"]))
		var bnds: Array = mp.get("masterplanBoundsXZ", [-400.0, -400.0, 400.0, 400.0]) as Array
		var cap_rects: Array = [{
			"x0": float(bnds[0]),
			"x1": float(bnds[2]),
			"z0": float(bnds[1]),
			"z1": float(bnds[3]),
			"y": anchor.y,
		}]

		var coord: HorizonCoordinator = HorizonCoordinatorScript.new()
		var attach_res: Dictionary = hz.attach_to_world(stage, WORLD_SEED, cap_rects, null, anchor, 240.0)
		_check(bool(attach_res.get("ok", false)), "%s Horizon.attach_to_world succeeded" % cid)
		_check(int(attach_res.get("ring_count", 0)) == 3, "%s Horizon mounted 3 rings" % cid)
		_check(int(attach_res.get("total_triangles", 999999)) <= MAX_HORIZON_TRIS, "%s Horizon tris <= 120k (got %d)" % [cid, int(attach_res.get("total_triangles", -1))])
		_check(not bool(attach_res.get("physics_activated", true)), "%s Horizon physics_activated == false" % cid)
		_check(hz.get_horizon_root().get_child_count() == 3, "%s _horizon_root retains exactly 3 ring children (got %d)" % [cid, hz.get_horizon_root().get_child_count()])

		_check(coord.bind_horizon(hz) == OK, "%s HorizonCoordinator bound cleanly" % cid)
		var c_stats: Dictionary = coord.get_adapter_stats()
		_check(bool(c_stats.get("capital_backdrop_active", false)), "%s coordinator reports capital_backdrop_active=true" % cid)
		_check(str(c_stats.get("capital_backdrop_city_id", "")) == cid, "%s coordinator reports capital_backdrop_city_id=%s" % [cid, cid])
		_check(bool(c_stats.get("macro_relief_enabled", false)), "%s coordinator reports macro_relief_enabled=true" % cid)

		# Verify Ring 1..3 TerrainSkirtMesh carries non-zero CUSTOM0/CUSTOM1 semantic attributes and seed_distant_relief
		var r1_node: Node3D = hz.get_horizon_root().get_node_or_null("HorizonRing1_NearCoarse") as Node3D
		_check(r1_node != null, "%s HorizonRing1_NearCoarse mounted" % cid)
		if r1_node != null:
			var tmi: MeshInstance3D = r1_node.get_node_or_null("TerrainSkirtMesh") as MeshInstance3D
			_check(tmi != null and tmi.mesh != null and tmi.mesh.get_surface_count() > 0, "%s Ring 1 TerrainSkirtMesh valid" % cid)
			if tmi != null and tmi.mesh != null and tmi.mesh.get_surface_count() > 0:
				var s_mat: Material = tmi.mesh.surface_get_material(0)
				_check(s_mat is ShaderMaterial and (s_mat as ShaderMaterial).shader != null and (s_mat as ShaderMaterial).shader.resource_path == "res://shaders/seed_distant_relief.gdshader",
					"%s Ring 1 TerrainSkirtMesh binds seed_distant_relief.gdshader" % cid)
				var arrs: Array = tmi.mesh.surface_get_arrays(0)
				var c0: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array
				var c1: PackedFloat32Array = arrs[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
				_check(not c0.is_empty() and not c1.is_empty(), "%s Ring 1 emits CUSTOM0 & CUSTOM1 semantic channels" % cid)
				if c0.size() >= 4:
					_check((c0[0] + c0[1] + c0[2] + c0[3]) >= 0.1, "%s Ring 1 CUSTOM0 sem_sum >= 0.1 (unlocks distant PBR)" % cid)

		# Verify CapitalOuterRingBackdrop mounted OUTSIDE HorizonRing* (clean architectural PBR path)
		var bd_node: Node3D = stage.get_node_or_null("CapitalOuterRingBackdrop_" + cid) as Node3D
		_check(bd_node != null, "%s CapitalOuterRingBackdrop mounted as sibling of ContinuousHorizon4Ring" % cid)
		if bd_node != null:
			_check(_count_physics_nodes(bd_node) == 0, "%s CapitalOuterRingBackdrop has 0 physics bodies" % cid)
			var bsum: Dictionary = bd_node.get_meta("capital_backdrop_summary", {}) as Dictionary
			_check(int(bsum.get("total_mesh_tris", 0)) >= int(spec["min_backdrop_tris"]), "%s backdrop tris >= %d (got %d)" % [cid, int(spec["min_backdrop_tris"]), int(bsum.get("total_mesh_tris", 0))])
			_check(int(bsum.get("total_flora_instances", 0)) >= int(spec["min_flora"]), "%s backdrop flora >= %d (got %d)" % [cid, int(spec["min_flora"]), int(bsum.get("total_flora_instances", 0))])
			_check(int(bsum.get("draw_calls", 99)) <= 6, "%s backdrop draw calls <= 6 (got %d)" % [cid, int(bsum.get("draw_calls", 99))])
			var fcounts: Dictionary = bsum.get("feature_counts", {}) as Dictionary
			for fkey: String in (spec["required_features"] as Array):
				_check(int(fcounts.get(fkey, 0)) >= 1, "%s backdrop built required feature '%s' (count=%d)" % [cid, fkey, int(fcounts.get(fkey, 0))])

			# Verify MultiMesh sidecar metadata for offline snapshot export parity
			var mmi_canopy: MultiMeshInstance3D = bd_node.get_node_or_null("OuterRingCanopyMultiMesh") as MultiMeshInstance3D
			_check(mmi_canopy != null and mmi_canopy.has_meta("instance_transforms") and mmi_canopy.has_meta("instance_colors"),
				"%s OuterRingCanopyMultiMesh exposes instance_transforms & instance_colors metadata" % cid)

		# Verify SeedReliefSkyline detects outer-ring backdrop real mesh coverage!
		var sky_res: Dictionary = SkylineScript.analyze_skyline(stage, {
			"pos": spec["cam_pos"],
			"look_at": spec["cam_tgt"],
			"fov_deg": 66.0,
			"far_m": 4500.0,
		})
		_check(bool(sky_res.get("ok", false)), "%s SeedReliefSkyline.analyze_skyline ok" % cid)
		_check(bool(sky_res.get("has_outer_ring_backdrop", false)), "%s SeedReliefSkyline detects outer-ring backdrop" % cid)
		_check(float(sky_res.get("outer_ring_backdrop_coverage_pct", 0.0)) >= float(spec["min_coverage_pct"]),
			"%s backdrop skyline coverage >= %.1f%% (got %.1f%%)" % [cid, float(spec["min_coverage_pct"]), float(sky_res.get("outer_ring_backdrop_coverage_pct", 0.0))])

		coord.shutdown()
		hz.detach_from_world()
		stage.remove_child(hz)
		hz.free()
		root.remove_child(stage)
		stage.free()
		await process_frame


func _verify_wilderness_procedural_horizon() -> void:
	var wild_anchor := Vector3(2480.0, 56.0, -1320.0)
	_check(MegacityHlodScript.detect_capital_id_for_anchor(wild_anchor).is_empty(), "Open wilderness anchor does not trigger capital backdrop")

	var stage := Node3D.new()
	stage.name = "Stage_Wilderness"
	root.add_child(stage)

	var hz: Horizon = HorizonScript.new() as Horizon
	hz.name = "WildernessHorizon"
	stage.add_child(hz)

	var res: Dictionary = hz.attach_to_world(stage, WORLD_SEED, [], null, wild_anchor, 256.0)
	_check(bool(res.get("ok", false)) and int(res.get("ring_count", 0)) == 3, "Wilderness Horizon.attach_to_world mounted 3 rings")
	_check(int(res.get("total_triangles", 999999)) <= MAX_HORIZON_TRIS, "Wilderness Horizon tris <= 120k (got %d)" % int(res.get("total_triangles", -1)))
	var fb_stats: Dictionary = hz.get_forest_belt_stats()
	_check(int(fb_stats.get("total_cluster_instances", 0)) >= 200, "Wilderness Horizon mounts >= 200 forest belt clusters (got %d)" % int(fb_stats.get("total_cluster_instances", 0)))
	var bd_stats: Dictionary = hz.get_capital_backdrop_stats()
	_check(not bool(bd_stats.get("active", true)), "Wilderness Horizon leaves capital_backdrop_active == false")

	# Verify macro relief yields dramatic elevation range (> 80m vertical relief across Ring 1..3)
	var min_y: float = INF
	var max_y: float = -INF
	var rings_dict: Dictionary = res.get("rings", {}) as Dictionary
	for rinfo_v: Variant in rings_dict.values():
		if rinfo_v is Dictionary:
			min_y = minf(min_y, float((rinfo_v as Dictionary).get("min_y", 0.0)))
			max_y = maxf(max_y, float((rinfo_v as Dictionary).get("max_y", 0.0)))
	if not is_finite(min_y) or not is_finite(max_y):
		min_y = 0.0
		max_y = 0.0
	_check((max_y - min_y) >= 80.0, "Wilderness procedural horizon shows dramatic relief span >= 80m (got %.1fm, range [%.1f..%.1f])" % [max_y - min_y, min_y, max_y])

	hz.detach_from_world()
	stage.remove_child(hz)
	hz.free()
	root.remove_child(stage)
	stage.free()
	await process_frame


func _verify_all_ten_flagship_hall_facades() -> void:
	var has_catalog: bool = FileAccess.file_exists("res://assets/catalog/c4_gh_furn_auctioneer_gavel_rostrum_podium.glb")
	if not has_catalog:
		print("HORIZON_BACKDROP_FLAGSHIPS INFO: catalog GLB symlink absent; testing flagship shell geometry directly via SeedGrandFlagshipHalls")
	var hydrator: RefCounted = MasterplanHydratorScript.new()
	var total_halls: int = 0

	for spec: Dictionary in CAPITAL_SPECS:
		var cid: String = str(spec["city_id"])
		var mp: Dictionary = MasterplanLoader.load_masterplan(str(spec["blueprint"]))
		if has_catalog:
			var hres: Dictionary = hydrator.call("hydrate_masterplan", mp, {
				"with_collision": false,
				"with_flagship_halls": true,
				"with_lighting": true,
				"with_fixture_lights": false,
				"with_horizon": false,
				"with_atmosphere_v2": false,
				"quality_tier": "High",
			}) as Dictionary
			var fh: Dictionary = hres.get("grand_flagship_halls", {}) as Dictionary
			_check(bool(fh.get("ok", false)) and int(fh.get("hall_count", 0)) == 2, "%s hydrated 2 flagship halls" % cid)
			var sroot: Node3D = hres.get("root", null) as Node3D
			var halls_node: Node = sroot.get_node_or_null("GrandFlagshipHalls") if sroot != null else null
			for hm_v: Variant in (fh.get("halls", []) as Array):
				var hm: Dictionary = hm_v as Dictionary
				var hid: String = str(hm.get("id", ""))
				total_halls += 1
				_check(int(hm.get("shell_draw_calls", 99)) <= 2, "%s %s shell_draw_calls <= 2" % [cid, hid])
				_check(int(hm.get("triangles", 0)) >= 18000, "%s %s richly articulated exterior mesh >= 18k tris (got %d)" % [cid, hid, int(hm.get("triangles", 0))])
				_check(int(hm.get("pbr_layers_used_count", 0)) >= 8, "%s %s uses >= 8 PBR layers (got %d)" % [cid, hid, int(hm.get("pbr_layers_used_count", 0))])
				if halls_node != null:
					var hnode: Node3D = halls_node.get_node_or_null(hid) as Node3D
					var smi: MeshInstance3D = hnode.get_node_or_null("HallArchitectureMesh") as MeshInstance3D if hnode != null else null
					_check(smi != null and smi.mesh != null, "%s %s HallArchitectureMesh valid" % [cid, hid])
					if smi != null and smi.mesh != null:
						var arrs: Array = smi.mesh.surface_get_arrays(0)
						var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
						var uv2s: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
						var dims: Array = hm.get("dimensions_m", [20.0, 24.0, 12.5]) as Array
						var half_w: float = float(dims[0]) * 0.5
						var half_d: float = float(dims[1]) * 0.5
						var ext_glass_verts: int = 0
						var max_y_vert: float = 0.0
						for vi: int in range(verts.size()):
							var v: Vector3 = verts[vi]
							if v.y > max_y_vert:
								max_y_vert = v.y
							if int(round(uv2s[vi].y)) == 8: # ROLE_WINDOW_GLASS
								if absf(v.z) > half_d - 0.01 or absf(v.x) > half_w - 0.01:
									ext_glass_verts += 1
						_check(ext_glass_verts >= 64, "%s %s has >= 64 exterior-exposed window glass vertices (got %d)" % [cid, hid, ext_glass_verts])
						_check(max_y_vert >= float(dims[2]) + 3.0, "%s %s has elevated roof cupola/belfry >= ridge+3m (max_y=%.2f vs ridge=%.2f)" % [cid, hid, max_y_vert, float(dims[2])])
			hydrator.call("cleanup")
			await process_frame
		else:
			var holder := Node3D.new()
			root.add_child(holder)
			var fh_only: Dictionary = FlagshipHalls.hydrate_capital_flagship_halls(mp, holder, null, null, {"with_collision": false, "with_lighting": true})
			_check(int(fh_only.get("hall_count", 0)) == 2, "%s built 2 flagship hall shells" % cid)
			for hm_v: Variant in (fh_only.get("halls", []) as Array):
				var hm: Dictionary = hm_v as Dictionary
				var hid: String = str(hm.get("id", ""))
				total_halls += 1
				_check(int(hm.get("triangles", 0)) >= 18000, "%s %s richly articulated exterior mesh >= 18k tris (got %d)" % [cid, hid, int(hm.get("triangles", 0))])
			FlagshipHalls.teardown_flagship_halls(holder)
			root.remove_child(holder)
			holder.free()
			await process_frame

	_check(total_halls == 10, "Verified all 10 flagship halls across 5 capitals (got %d)" % total_halls)
	PlazaRuntime.clear_static_cache()
	hydrator = null


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must run in headless mode")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	_verify_shaders()
	await _verify_five_capital_backdrops_and_horizon()
	await _verify_wilderness_procedural_horizon()
	await _verify_all_ten_flagship_hall_facades()

	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	var rid_delta: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME)) - base_rids
	_check(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)
	_check(rid_delta == 0, "Zero RID leaks (delta=%d)" % rid_delta)

	print("HORIZON_BACKDROP_FLAGSHIPS checks=%d failures=%d orphan_delta=%d rid_delta=%d" % [
		_checks, _errors, orphan_delta, rid_delta
	])
	quit(1 if _errors > 0 else 0)
