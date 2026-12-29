extends SceneTree

## WP-A5 Single-Spine Regional Host, Rust Terraced Villages, Verge Density & Crossing Perf Gate.
##
## Verifies:
##   1. SeedSettlementNode.sample_terraced_elevation_grid bit-exact f32 parity against
##      scalar sample_terraced_elevation + edge-case safety (empty grid, short array, NaN).
##   2. SeedLivingSocietyV2 caches Rust terrace plans without altering capture_society_state()
##      serialized schema/digest.
##   3. Regional town mount (town_oak_ring on sloped hillside):
##      - 0 StandardMaterial3D / ORMMaterial3D on procedural ground/infra/plinth/gate/
##        market/footpath/yard/crop/verge/road/river meshes.
##      - V2 ShaderMaterial + UV2 + CUSTOM0/1/2 surface channels on all migrated ground/infra meshes.
##      - Carbon Patch 9 contracts intact: RegionalAdaptivePlinth (embed >= 0.45m, gap <= 0.02m),
##        regional_town_gate (clear_height >= 4.6m, road_aligned), PerimeterFences, GradedRoad
##        (Stream.ROAD_SHADER & UV[0].x == 7.0), town_infra_summary (market=1, footpaths>=7,
##        yards>=4, crops>=3).
##      - User visual mandate: TownRoadVergeClusters mounted with clusters/100m >= tuning
##        min_verge_clusters_per_100m, wall+hedge ratio >= hedgerow_and_low_wall_ratio,
##        and MultiMesh-batched catalog clusters + V2 VergeLowWalls.
##   4. Procedural Rust terraced village mount (SettlementTerraceGround) uses
##      TerrainMeshUploader.build_ground_arrays / upload_ground_arrays + SeedGroundMaterial.shared()
##      with pre_quantized=true and V2 channels.
##   5. Bridge crossings route unconditionally through SeedModularSpanAssembler.assemble(...)
##      with NO 16m ceiling (tested at 12m, 24m, 44m), and crossing props use simplified box/deck
##      colliders (0 ConcavePolygonShape3D trimesh colliders).
##   6. V5CapitalMasterplanHydrator.mount_once idempotency.
##   7. RTX 4060 shadow cutoffs clamp cast_shadow=OFF beyond 140m (buildings) and 95m
##      (props / backdrop trees).
##   8. Full unmount/teardown lifecycle with orphan_delta == 0 and rid_delta == 0.

const RegionalStream = preload("res://scripts/seed_regional_stream.gd")
const LivingSociety = preload("res://scripts/seed_living_society_v2.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")
const ModularSpanAssembler = preload("res://scripts/seed_modular_span_assembler.gd")
const MasterplanHydrator = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")

const TEST_SEED: int = 20261221

var _checks: int = 0
var _failures: int = 0
var _failure_msgs: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		_failures += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failure_msgs.append(msg)
		printerr("SPINE_REGIONAL_FAIL: ", msg)


func _drain_stream(stream: Node3D, max_pumps: int = 4000) -> void:
	for _i: int in range(max_pumps):
		var st: Dictionary = stream.call("status") as Dictionary
		var eco: Dictionary = st.get("ecology", {}) as Dictionary
		if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
			return
		stream.call("pump", true)


func _has_v2_channels(mesh: Mesh) -> bool:
	if mesh == null or mesh.get_surface_count() <= 0:
		return false
	var arr: Array = mesh.surface_get_arrays(0)
	if arr.size() < Mesh.ARRAY_MAX:
		return false
	var uv2: Variant = arr[Mesh.ARRAY_TEX_UV2]
	var c0: Variant = arr[Mesh.ARRAY_CUSTOM0]
	var c1: Variant = arr[Mesh.ARRAY_CUSTOM1]
	var c2: Variant = arr[Mesh.ARRAY_CUSTOM2]
	return (uv2 is PackedVector2Array and not (uv2 as PackedVector2Array).is_empty()) \
		and (c0 is PackedFloat32Array and not (c0 as PackedFloat32Array).is_empty()) \
		and (c1 is PackedFloat32Array and not (c1 as PackedFloat32Array).is_empty()) \
		and (c2 is PackedFloat32Array and not (c2 as PackedFloat32Array).is_empty())


func _surface_material(mi: MeshInstance3D) -> Material:
	if mi.material_override != null:
		return mi.material_override
	if mi.mesh != null and mi.mesh.get_surface_count() > 0:
		var override_m: Material = mi.get_surface_override_material(0)
		if override_m != null:
			return override_m
		return mi.mesh.surface_get_material(0)
	return null


func _verify_rust_terrace_grid_and_society() -> Dictionary:
	var out: Dictionary = {"settlement_id": "", "x": 0.0, "z": 0.0, "biome_id": "wildflower_meadow", "elevation_m": 40.0}
	_check(ClassDB.class_exists(&"SeedSettlementNode"), "SeedSettlementNode GDExtension class exists")
	if not ClassDB.class_exists(&"SeedSettlementNode"):
		return out

	var snode: Node = ClassDB.instantiate(&"SeedSettlementNode") as Node
	_check(snode != null, "Instantiated SeedSettlementNode")
	if snode == null:
		return out

	var res_raw: String = str(snode.call("resolve_world_settlements", TEST_SEED, 1))
	var res_parsed: Variant = JSON.parse_string(res_raw)
	_check(res_parsed is Dictionary and bool((res_parsed as Dictionary).get("ok", false)),
		"resolve_world_settlements succeeded")

	var target_sid: String = ""
	var target_bands: Array[Dictionary] = []
	var target_x: float = 0.0
	var target_z: float = 0.0
	var target_elev: float = 40.0
	var target_biome: String = "wildflower_meadow"
	var settlements: Array = (res_parsed as Dictionary).get("settlements", []) as Array if (res_parsed is Dictionary) else []
	for s_v: Variant in settlements:
		if not (s_v is Dictionary):
			continue
		var sd: Dictionary = s_v as Dictionary
		if str(sd.get("tier", "")) != "village":
			continue
		var sid: String = str(sd.get("id", ""))
		if sid.is_empty():
			continue
		var tj: String = str(snode.call("get_settlement_terrace_json", sid))
		var bands: Array[Dictionary] = TerracePlan.bands_from_settlement(tj)
		if bands.size() >= 2:
			target_sid = sid
			target_bands = bands
			target_x = float(sd.get("x", 0.0))
			target_z = float(sd.get("z", 0.0))
			target_elev = float(sd.get("elevation_m", 40.0))
			target_biome = str(sd.get("biome_id", "wildflower_meadow"))
			break

	_check(not target_sid.is_empty() and target_bands.size() >= 2,
		"Located Rust terraced village with >= 2 terrace pads",
		"sid=%s bands=%d" % [target_sid, target_bands.size()])

	if not target_sid.is_empty():
		out["settlement_id"] = target_sid
		out["x"] = target_x
		out["z"] = target_z
		out["biome_id"] = target_biome
		out["elevation_m"] = target_elev

		# 1A. Bit-exact parity between batch sample_terraced_elevation_grid and scalar sample_terraced_elevation
		var nx: int = 17
		var nz: int = 17
		var step: float = 4.0
		var ox: float = target_x - float(nx - 1) * step * 0.5
		var oz: float = target_z - float(nz - 1) * step * 0.5
		var nat := PackedFloat32Array()
		nat.resize(nx * nz)
		for iz: int in range(nz):
			for ix: int in range(nx):
				var wx: float = ox + float(ix) * step
				var wz: float = oz + float(iz) * step
				nat[iz * nx + ix] = target_elev + (wx - target_x) * 0.08 + (wz - target_z) * 0.06 + sin(wx * 0.05) * 0.4

		var grid: PackedFloat32Array = snode.call("sample_terraced_elevation_grid", ox, oz, step, nx, nz, nat) as PackedFloat32Array
		_check(grid.size() == nx * nz, "sample_terraced_elevation_grid returned exact nx*nz length", str(grid.size()))
		var max_diff: float = 0.0
		var terraced_cells: int = 0
		var untouched_outer: int = 0
		var f32_box := PackedFloat32Array([0.0])
		for iz: int in range(nz):
			for ix: int in range(nx):
				var idx: int = iz * nx + ix
				var wx: float = ox + float(ix) * step
				var wz: float = oz + float(iz) * step
				var scalar_f64: float = float(snode.call("sample_terraced_elevation", wx, wz, float(nat[idx])))
				f32_box[0] = scalar_f64
				var scalar_f32: float = f32_box[0]
				var d: float = absf(grid[idx] - scalar_f32)
				if d > max_diff:
					max_diff = d
				if absf(grid[idx] - nat[idx]) > 0.01:
					terraced_cells += 1
				elif ix == 0 or ix == nx - 1 or iz == 0 or iz == nz - 1:
					untouched_outer += 1
		_check(max_diff == 0.0, "sample_terraced_elevation_grid bit-exact f32 parity vs scalar", "max_diff=%f" % max_diff)
		_check(terraced_cells > 0, "Rust terrace pads modify heights inside settlement", "terraced_cells=%d" % terraced_cells)
		_check(untouched_outer > 0, "Outer rim blends seamlessly to natural_heights", "untouched_outer=%d" % untouched_outer)

		# 1B. Edge-case safety checks on sample_terraced_elevation_grid
		var empty_a: PackedFloat32Array = snode.call("sample_terraced_elevation_grid", ox, oz, step, 0, 4, nat) as PackedFloat32Array
		var empty_b: PackedFloat32Array = snode.call("sample_terraced_elevation_grid", ox, oz, -1.0, 4, 4, nat) as PackedFloat32Array
		var short_g: PackedFloat32Array = snode.call("sample_terraced_elevation_grid", ox, oz, step, 3, 3, PackedFloat32Array([12.0])) as PackedFloat32Array
		var nan_g: PackedFloat32Array = snode.call("sample_terraced_elevation_grid", ox, oz, step, 2, 1, PackedFloat32Array([NAN, 10.0])) as PackedFloat32Array
		_check(empty_a.is_empty() and empty_b.is_empty(), "Grid rejects invalid nx<=0 and step<=0 cleanly")
		_check(short_g.size() == 9, "Grid safely handles short natural_heights buffer", str(short_g.size()))
		_check(nan_g.size() == 2 and is_nan(nan_g[0]) and is_finite(nan_g[1]), "Grid preserves NaN input safely")

		# 2. SeedLivingSocietyV2 terrace plan caching without changing serialized capture_society_state()
		var society: Node = LivingSociety.new()
		var reg_rep: Dictionary = society.call("register_world_settlement_hierarchy", snode, TEST_SEED, 1) as Dictionary
		_check(bool(reg_rep.get("ok", false)), "SeedLivingSocietyV2 registered world settlement hierarchy")
		_check(int(society.call("get_settlement_terrace_plan_count")) > 0,
			"SeedLivingSocietyV2 cached Rust terrace plans",
			str(society.call("get_settlement_terrace_plan_count")))
		var cached_bands: Array = society.call("get_settlement_terrace_bands", target_sid) as Array
		_check(cached_bands.size() == target_bands.size(),
			"SeedLivingSocietyV2 terrace band count matches Rust",
			"%d vs %d" % [cached_bands.size(), target_bands.size()])
		var soc_grid: PackedFloat32Array = society.call("sample_settlement_terraced_elevation_grid", ox, oz, step, nx, nz, nat) as PackedFloat32Array
		_check(soc_grid == grid, "SeedLivingSocietyV2 grid sampling matches Rust bit-for-bit")
		var captured: Dictionary = society.call("capture_society_state") as Dictionary
		_check(not captured.has("_settlement_terrace_plans") and not captured.has("settlement_terrace_plans"),
			"capture_society_state() schema unchanged (transient terrace cache excluded)")
		society.call("cleanup")
		_check(int(society.call("get_settlement_terrace_plan_count")) == 0, "SeedLivingSocietyV2 cleanup clears terrace plans")
		society.free()

	snode.free()
	return out


func _verify_regional_town_verge_bridges_and_shadows(rust_village: Dictionary) -> void:
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	_check(not atlas.is_empty(), "Loaded world_atlas_v1.json")

	var oak_site: Dictionary = {}
	for s_v: Variant in (atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == "town_oak_ring":
			oak_site = s_v as Dictionary
			break
	_check(not oak_site.is_empty(), "Atlas contains town_oak_ring")

	var cx: float = float(oak_site.get("x", 0.0))
	var cz: float = float(oak_site.get("z", 0.0))
	var base_y: float = float(oak_site.get("elevation_m", 40.0))
	var biome_id: String = str(oak_site.get("biome_id", oak_site.get("biome", "whispering_forest")))

	var sloped_ground := func(x: float, z: float) -> Dictionary:
		var dx: float = x - cx
		var dz: float = z - cz
		var h: float = base_y + clampf(dx * 0.06 + dz * 0.05, -18.0, 18.0) + sin(x * 0.04) * 0.30
		return {
			"ok": true,
			"height_m": h,
			"slope_deg": 4.5,
			"water_surface_y_m": base_y - 40.0,
			"biome_id": biome_id,
		}
	var outside_fn := func(pt: Vector2) -> bool:
		return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
	var climate_fn := func(_x: float, _z: float) -> Dictionary:
		return {"biome_weights": {biome_id: 1.0}}

	var hydrator: RefCounted = SeedAssetHydrator.new()
	var lights: Node = FixturePool.new()
	root.add_child(lights)

	var stream: Node3D = RegionalStream.new()
	root.add_child(stream)
	stream.call("configure", atlas, TEST_SEED, hydrator, sloped_ground, outside_fn, [], climate_fn)
	stream.call("update_viewer", Vector3(cx, base_y + 4.0, cz), "High")
	_drain_stream(stream, 4000)

	var town_node: Node3D = stream.get_node_or_null("town_oak_ring") as Node3D
	_check(town_node != null, "Mounted town_oak_ring regional town")

	if town_node != null:
		# 3A. Zero StandardMaterial3D / ORMMaterial3D on ALL procedural ground/infra/plinth/gate/market/footpath/yard/crop/verge meshes
		var std_mat_hits: Array[String] = []
		var v2_checked: int = 0
		var v2_missing_channels: Array[String] = []
		var procedural_sources: Array[String] = [
			"regional_town_gate",
			"town_door_footpath",
			"town_cottage_yard_enclosure",
			"town_agricultural_belt",
			"town_road_verge_low_walls",
			"rust_settlement_terrace_ground",
		]
		for mi: MeshInstance3D in town_node.find_children("*", "MeshInstance3D", true, false):
			var msrc: String = str(mi.get_meta("mesh_source", ""))
			var is_proc_mesh: bool = msrc in procedural_sources \
				or mi.name == "PlinthAshlarMesh" \
				or mi.name == "MarketSquareCobbleMesh" \
				or bool(mi.get_meta("market_square_relief", false))
			if not is_proc_mesh:
				continue
			var mat: Material = _surface_material(mi)
			if mat == null or mat is StandardMaterial3D or mat is ORMMaterial3D:
				std_mat_hits.append("%s(%s)" % [mi.name, str(mat)])
			else:
				v2_checked += 1
				if not (mat is ShaderMaterial) or not _has_v2_channels(mi.mesh):
					v2_missing_channels.append(mi.name)
		_check(std_mat_hits.is_empty(), "Zero StandardMaterial3D/ORMMaterial3D on regional town ground & infra meshes", str(std_mat_hits))
		_check(v2_checked >= 6 and v2_missing_channels.is_empty(),
			"All regional town procedural meshes use V2 ShaderMaterial + UV2 + CUSTOM0/1/2",
			"checked=%d missing=%s" % [v2_checked, str(v2_missing_channels)])

		# 3B. Carbon Patch 9 Contracts
		var summary: Dictionary = town_node.get_meta("town_infra_summary", {}) as Dictionary
		var bld_n: int = int(summary.get("buildings", 0))
		_check(int(summary.get("town_market_squares", 0)) == 1, "Carbon Patch 9: town_market_squares == 1", str(summary.get("town_market_squares", 0)))
		_check(int(summary.get("town_door_footpaths", 0)) >= 7, "Carbon Patch 9: town_door_footpaths >= 7", str(summary.get("town_door_footpaths", 0)))
		_check(int(summary.get("town_cottage_yards", 0)) >= 4, "Carbon Patch 9: town_cottage_yards >= 4", str(summary.get("town_cottage_yards", 0)))
		_check(int(summary.get("town_agricultural_beds", 0)) >= 3, "Carbon Patch 9: town_agricultural_beds >= 3", str(summary.get("town_agricultural_beds", 0)))

		var verified_plinths: int = 0
		var bad_plinths: int = 0
		for pnode: Node in town_node.find_children("RegionalAdaptivePlinth", "Node3D", true, false):
			verified_plinths += 1
			if float(pnode.get_meta("embed_depth_m", 0.0)) < 0.45 or float(pnode.get_meta("max_corner_gap_m", 9.9)) > 0.02:
				bad_plinths += 1
		_check(verified_plinths >= bld_n and bld_n >= 8 and bad_plinths == 0,
			"Carbon Patch 9: RegionalAdaptivePlinth contracts intact",
			"verified=%d bld=%d bad=%d" % [verified_plinths, bld_n, bad_plinths])

		var verified_gates: int = 0
		for gnode: Node in town_node.find_children("*", "Node3D", true, false):
			if str(gnode.get_meta("mesh_source", "")) == "regional_town_gate" and not (gnode is MeshInstance3D):
				verified_gates += 1
				_check(float(gnode.get_meta("clear_height_m", 0.0)) >= 4.6 and bool(gnode.get_meta("road_aligned", false)),
					"Carbon Patch 9: regional_town_gate clear_height >= 4.6m & road_aligned")
		_check(verified_gates >= 1, "Carbon Patch 9: >= 1 regional_town_gate mounted", str(verified_gates))

		var pf_node: Node = town_node.get_node_or_null("PerimeterFences")
		_check(pf_node != null and int(pf_node.get_meta("span_count", 0)) >= 2,
			"Carbon Patch 9: PerimeterFences mounted",
			str(pf_node.get_meta("span_count", 0) if pf_node != null else -1))

		# Verify GradedRoad binding Stream.ROAD_SHADER + UV[0].x == 7.0
		var graded_found: int = 0
		var graded_ok: int = 0
		for rmi: MeshInstance3D in stream.find_children("GradedRoad", "MeshInstance3D", true, false):
			graded_found += 1
			var rmat: Material = _surface_material(rmi)
			var rarr: Array = rmi.mesh.surface_get_arrays(0) if (rmi.mesh != null and rmi.mesh.get_surface_count() > 0) else []
			var ruv: PackedVector2Array = rarr[Mesh.ARRAY_TEX_UV] as PackedVector2Array if (rarr.size() > Mesh.ARRAY_TEX_UV and rarr[Mesh.ARRAY_TEX_UV] is PackedVector2Array) else PackedVector2Array()
			if rmat is ShaderMaterial and (rmat as ShaderMaterial).shader == RegionalStream.ROAD_SHADER \
					and not ruv.is_empty() and is_equal_approx(ruv[0].x, 7.0):
				graded_ok += 1
		_check(graded_found >= 1 and graded_ok == graded_found,
			"Carbon Patch 9: GradedRoad binds Stream.ROAD_SHADER with UV[0].x == 7.0",
			"%d/%d" % [graded_ok, graded_found])

		# 3C. Road-verge densification mandate driven by worldgen_tuning.v1.json
		var verge_cfg: Dictionary = WorldgenConfig.get_section("terraces").get("road_verge", {}) as Dictionary
		var req_min_100m: float = float(verge_cfg.get("min_verge_clusters_per_100m", 8.0))
		var req_wall_ratio: float = float(verge_cfg.get("hedgerow_and_low_wall_ratio", 0.55))
		var verge_root: Node = town_node.get_node_or_null("TownRoadVergeClusters")
		_check(verge_root != null, "TownRoadVergeClusters mounted on regional town")
		if verge_root != null:
			var per_100m: float = float(verge_root.get_meta("verge_clusters_per_100m", 0.0))
			var wh_ratio: float = float(verge_root.get_meta("verge_wall_hedge_ratio", 0.0))
			var mm_batches: int = int(verge_root.get_meta("verge_multimesh_batches", 0))
			var low_walls: Node = verge_root.get_node_or_null("VergeLowWalls")
			_check(per_100m >= req_min_100m,
				"Verge density meets road_verge.min_verge_clusters_per_100m",
				"%.2f >= %.2f" % [per_100m, req_min_100m])
			_check(wh_ratio >= req_wall_ratio,
				"Verge wall+hedgerow ratio meets road_verge.hedgerow_and_low_wall_ratio",
				"%.2f >= %.2f" % [wh_ratio, req_wall_ratio])
			_check(low_walls is MeshInstance3D and _has_v2_channels((low_walls as MeshInstance3D).mesh),
				"VergeLowWalls mounted as merged V2 mesh")
			_check(mm_batches >= 1, "Verge clusters batched via MultiMeshInstance3D", "batches=%d" % mm_batches)

		# 7. RTX 4060 shadow cutoffs (building=140m, prop/backdrop_tree=95m)
		var bld_shadows_near: int = 0
		for ch: Node in town_node.get_children():
			if bool(ch.get_meta("regional_building", false)):
				for gi: GeometryInstance3D in ch.find_children("*", "GeometryInstance3D", true, false):
					if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
						bld_shadows_near += 1
						break
		_check(bld_shadows_near > 0, "Buildings cast shadows within 140m cutoff", str(bld_shadows_near))

		# Move viewer 118m away (>95m prop/backdrop cutoff, <140m building cutoff)
		stream.call("update_viewer", Vector3(cx + 118.0, base_y + 4.0, cz), "High")
		var far_backdrop_on: int = 0
		var fol_node: Node = town_node.get_node_or_null("VillageBackdropFoliage")
		if fol_node != null:
			for mmi: MultiMeshInstance3D in fol_node.find_children("*", "MultiMeshInstance3D", true, false):
				var mcenter: Vector3 = mmi.custom_aabb.get_center()
				var dist_m: float = Vector2(mcenter.x, mcenter.z).distance_to(Vector2(cx + 118.0, cz))
				if dist_m > 95.0 and mmi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
					far_backdrop_on += 1
		_check(far_backdrop_on == 0, "Backdrop trees past 95m clamp cast_shadow=OFF", str(far_backdrop_on))

		# Move viewer 175m away (>140m building cutoff, still inside SITE_LEAVE_M=310m)
		stream.call("update_viewer", Vector3(cx + 175.0, base_y + 4.0, cz), "High")
		var far_bld_on: int = 0
		for ch: Node in town_node.get_children():
			if bool(ch.get_meta("regional_building", false)):
				var bpos3: Vector3 = (ch as Node3D).global_position
				if Vector2(bpos3.x, bpos3.z).distance_to(Vector2(cx + 175.0, cz)) > 140.0:
					for gi: GeometryInstance3D in ch.find_children("*", "GeometryInstance3D", true, false):
						if gi.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON:
							far_bld_on += 1
							break
		_check(far_bld_on == 0, "Buildings past 140m clamp cast_shadow=OFF", str(far_bld_on))

	# 4. Rust Terraced Village Ground build (SettlementTerraceGround)
	var rsid: String = str(rust_village.get("settlement_id", ""))
	if not rsid.is_empty():
		var rx: float = float(rust_village.get("x", 0.0))
		var rz: float = float(rust_village.get("z", 0.0))
		var re: float = float(rust_village.get("elevation_m", 40.0))
		var rb: String = str(rust_village.get("biome_id", "wildflower_meadow"))
		var vil_ground := func(x: float, z: float) -> Dictionary:
			return {
				"ok": true,
				"height_m": re + (x - rx) * 0.05 + (z - rz) * 0.04,
				"slope_deg": 4.0,
				"water_surface_y_m": re - 40.0,
				"biome_id": rb,
			}
		var tres: Dictionary = stream.call("build_settlement_terrace_ground", rsid, Vector2(rx, rz), rb, vil_ground, []) as Dictionary
		var tnode: MeshInstance3D = tres.get("node", null) as MeshInstance3D
		_check(tnode != null, "build_settlement_terrace_ground produced SettlementTerraceGround MeshInstance3D")
		if tnode != null:
			var tmat: Material = _surface_material(tnode)
			_check(tmat is ShaderMaterial and tmat == GroundMaterial.shared(),
				"SettlementTerraceGround binds SeedGroundMaterial.shared()")
			_check(_has_v2_channels(tnode.mesh), "SettlementTerraceGround mesh carries V2 UV2 + CUSTOM0/1/2")
			_check(bool(tnode.get_meta("pre_quantized", false)) and int(tnode.get_meta("terrace_band_count", 0)) >= 2,
				"SettlementTerraceGround metadata records pre_quantized=true & band count")
			tnode.mesh = null
			tnode.free()

	# 5A. Unbounded Bridge Span via SeedModularSpanAssembler.assemble (NO 16m ceiling!)
	var test_sec: Dictionary = {"route": "postroad_spine_test"}
	for span_m: float in [12.0, 24.0, 44.0]:
		var span_a := Vector2(cx + 120.0, cz + 120.0)
		var span_b := Vector2(cx + 120.0 + span_m, cz + 120.0)
		var b_node: Node3D = stream.call("_build_bridge_span", test_sec, span_a, span_b,
			base_y + 2.0, base_y + 2.0, base_y - 2.0, base_y - 5.0, 4.2, int(span_m), sloped_ground, "") as Node3D
		_check(b_node != null, "Bridge span assembled cleanly at %.0fm (no 16m cap)" % span_m)
		if b_node != null:
			_check(str(b_node.get_meta("assembled_via", "")) == "SeedModularSpanAssembler.assemble",
				"Bridge %.0fm routed via SeedModularSpanAssembler.assemble" % span_m)
			var splan: Dictionary = b_node.get_meta("span_plan", {}) as Dictionary
			_check(int(splan.get("bays", 0)) >= 1,
				"Bridge %.0fm carries valid span_plan metadata" % span_m, str(splan))
			ModularSpanAssembler.teardown_span(b_node)

	# 5B. Crossing simplified box/deck collider (zero ConcavePolygonShape3D trimesh!)
	var crossing_dummy := Node3D.new()
	crossing_dummy.name = "CrossingDummy"
	var dummy_body: StaticBody3D = stream.call("_attach_crossing_box_collision", crossing_dummy,
		Rect2(-3.0, -6.0, 6.0, 12.0), {"height_m": 2.4}) as StaticBody3D
	var box_shapes: int = 0
	var trimesh_shapes: int = 0
	for cs: CollisionShape3D in crossing_dummy.find_children("*", "CollisionShape3D", true, false):
		if cs.shape is BoxShape3D:
			box_shapes += 1
		elif cs.shape is ConcavePolygonShape3D:
			trimesh_shapes += 1
	_check(dummy_body != null and str(crossing_dummy.get_meta("crossing_collider_mode", "")) == "simplified_box_deck" \
		and box_shapes == 3 and trimesh_shapes == 0,
		"Crossing prop uses simplified box/deck collision with 0 trimeshes",
		"boxes=%d trimeshes=%d" % [box_shapes, trimesh_shapes])
	for cs: CollisionShape3D in crossing_dummy.find_children("*", "CollisionShape3D", true, false):
		cs.shape = null
	crossing_dummy.free()

	# 6. Capital Masterplan mount_once idempotency
	var cap_holder := Node3D.new()
	cap_holder.name = "CapMountTest"
	root.add_child(cap_holder)
	var m1: Node3D = MasterplanHydrator.mount_once(cap_holder, &"capital_ironthorn_frostgate")
	var m2: Node3D = MasterplanHydrator.mount_once(cap_holder, &"capital_ironthorn_frostgate")
	_check(m1 != null and m1 == m2 and cap_holder.get_child_count() == 1 \
		and str(m1.get_meta("v5_capital_mount_key", "")) == "capital_ironthorn_frostgate",
		"V5CapitalMasterplanHydrator.mount_once is strictly idempotent")
	root.remove_child(cap_holder)
	cap_holder.free()

	# 8. Unmount + full teardown leak hygiene (orphan_delta == 0, rid_delta == 0)
	stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), "High")
	stream.free()
	lights.free()
	hydrator.call("clear_cache")
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(end_orphans - base_orphans == 0, "Regional spine teardown orphan_delta == 0", str(end_orphans - base_orphans))
	_check(end_rids - base_rids == 0, "Regional spine teardown rid_delta == 0", str(end_rids - base_rids))


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		printerr("SPINE_REGIONAL_FAIL: Must run strictly with godot --headless")
		quit(1)
		return

	var rust_village: Dictionary = _verify_rust_terrace_grid_and_society()
	await _verify_regional_town_verge_bridges_and_shadows(rust_village)

	if _failures > 0:
		printerr("FAIL headless_spine_regional | checks=%d | failures=%d" % [_checks, _failures])
		for msg: String in _failure_msgs:
			printerr("  - ", msg)
		quit(1)
		return

	print("PASS headless_spine_regional | checks=%d | failures=0" % _checks)
	quit(0)
