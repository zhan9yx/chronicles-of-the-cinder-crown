extends SceneTree

## Headless verification suite for WP-A3:
## Biome-Aware Flora Policy (`SeedFloraPolicy`) & Dense Roadside/Urban Verge Ecology.
##
## Run:
##   godot --headless --path godot --script res://tests/headless_spine_flora.gd

const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")
const EcotoneLayout = preload("res://scripts/seed_ecotone_layout.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const MicroLandscape = preload("res://scripts/seed_micro_landscape_runtime.gd")
const HabitatRenderer = preload("res://scripts/seed_habitat_renderer.gd")
const ScatterLibrary = preload("res://scripts/terrain_services/terrain_scatter_library.gd")
const TerrainFallback = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const CityDresser = preload("res://scripts/seed_city_dresser.gd")

var _checks: int = 0
var _errors: int = 0


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String) -> void:
	_checks += 1
	if not cond:
		_errors += 1
		push_error("FAIL [headless_spine_flora]: %s" % label)


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless renderer required")
	_check(WorldgenConfig.is_loaded(), "SeedWorldgenConfig loads worldgen_tuning.v1.json")

	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_policy_admit_and_filter()
	_test_policy_zone_at()
	_test_policy_owner_of_and_scatter_gate()
	_test_wilderness_poi_policy()
	_test_habitat_renderer_policy()
	_test_road_and_urban_verge_ecology()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - baseline_orphans
	_check(orphan_delta == 0, "zero orphan node leaks across mount/unmount/remount (delta=%d)" % orphan_delta)

	print("SPINE_FLORA checks=%d errors=%d orphan_delta=%d" % [_checks, _errors, orphan_delta])
	quit(1 if _errors > 0 else 0)


func _test_policy_admit_and_filter() -> void:
	# 1. Flat-disc saplings & deadwood snags blocked in living canopy across biomes
	for bio: StringName in [&"whispering_forest", &"wildflower_meadow", &"alpine_snowpeak", &"basalt_gorge"]:
		_check(not FloraPolicy.admit(&"eco_can_birch_grove_slender_clump", bio, &"evergreen_temperate", &"canopy"),
			"flat-disc birch sapling blocked in %s canopy" % String(bio))
		_check(not FloraPolicy.admit(&"eco_can_broadleaf_edge_sapling_trio", bio, &"evergreen_temperate", &"canopy"),
			"flat-disc broadleaf sapling blocked in %s canopy" % String(bio))
		_check(not FloraPolicy.admit(&"eco_can_mossy_deadwood_snag_tall", bio, &"evergreen_temperate", &"canopy"),
			"deadwood snag blocked in %s canopy" % String(bio))

	# 2. Volcanic charred snags EXPLICITLY ADMITTED in volcanic/basalt/cinder/obsidian biomes
	for volc_bio: StringName in [&"basalt_gorge", &"cinder_charred_thicket", &"volcanic_ash", &"obsidian", &"cinder"]:
		_check(FloraPolicy.admit(&"c10_dsv_ash_charred_snag_trunk", volc_bio, &"evergreen_temperate", &"canopy"),
			"c10_dsv_ash_charred_snag_trunk admitted in %s" % String(volc_bio))
		_check(FloraPolicy.admit(&"eco_can_volcanic_ash_charred_snag", volc_bio, &"evergreen_temperate", &"canopy"),
			"eco_can_volcanic_ash_charred_snag admitted in %s" % String(volc_bio))

	# 3. Volcanic charred snags BLOCKED in temperate/meadow/forest/alpine/coastal biomes
	for non_volc: StringName in [&"whispering_forest", &"wildflower_meadow", &"coastal_bay", &"alpine_snowpeak", &"marsh_fen"]:
		_check(not FloraPolicy.admit(&"c10_dsv_ash_charred_snag_trunk", non_volc, &"evergreen_temperate", &"canopy"),
			"c10_dsv_ash_charred_snag_trunk blocked in %s" % String(non_volc))
		_check(not FloraPolicy.admit(&"eco_can_volcanic_ash_charred_snag", non_volc, &"evergreen_temperate", &"canopy"),
			"eco_can_volcanic_ash_charred_snag blocked in %s" % String(non_volc))

	# 4. Blossom shrine trees ONLY admitted in blossom_allowed_zones
	for bz: StringName in [&"blossom_shrine", &"silverwood_shrine", &"urban_garden"]:
		_check(FloraPolicy.admit(&"c5_flr_spring_blossom_cherry_tree", &"whispering_forest", bz, &"canopy"),
			"blossom cherry admitted in %s" % String(bz))
	for non_bz: StringName in [&"evergreen_temperate", &"autumn_grove", &"alpine_conifer", &""]:
		_check(not FloraPolicy.admit(&"c5_flr_spring_blossom_cherry_tree", &"wildflower_meadow", non_bz, &"canopy"),
			"blossom cherry blocked in zone '%s'" % String(non_bz))
		_check(not FloraPolicy.admit(&"c10_bir_fruited_wild_cherry_tree", &"wildflower_meadow", non_bz, &"canopy"),
			"wild cherry blocked in zone '%s'" % String(non_bz))

	# 5. Autumn grove trees ONLY admitted in autumn_allowed_zones
	for az: StringName in [&"autumn_grove", &"urban_park"]:
		_check(FloraPolicy.admit(&"c5_flr_autumn_crimson_maple_tree", &"whispering_forest", az, &"canopy"),
			"crimson maple admitted in %s" % String(az))
		_check(FloraPolicy.admit(&"c5_flr_golden_ginkgo_fan_canopy", &"coastal_bay", az, &"urban"),
			"golden ginkgo admitted in %s" % String(az))
	for non_az: StringName in [&"evergreen_temperate", &"silverwood_shrine", &"alpine_conifer", &""]:
		_check(not FloraPolicy.admit(&"c5_flr_autumn_crimson_maple_tree", &"wildflower_meadow", non_az, &"canopy"),
			"crimson maple blocked in zone '%s'" % String(non_az))
		_check(not FloraPolicy.admit(&"c5_flr_golden_ginkgo_fan_canopy", &"wildflower_meadow", non_az, &"canopy"),
			"golden ginkgo blocked in zone '%s'" % String(non_az))

	# 6. Native green canopy admitted in temperate meadow/forest
	_check(FloraPolicy.admit(&"c1_flora_summer_canopy_white_oak", &"wildflower_meadow", &"evergreen_temperate", &"canopy"),
		"native white oak admitted in wildflower_meadow")
	_check(FloraPolicy.admit(&"c10_bir_tiered_canopy_ancient_oak", &"whispering_forest", &"evergreen_temperate", &"canopy"),
		"native ancient oak admitted in whispering_forest")

	# 7. filter_palette guaranteed non-empty biome-valid fallback across ALL biomes
	var hostile_palette: Array = [
		"eco_can_birch_grove_slender_clump",
		"eco_can_broadleaf_edge_sapling_trio",
		"eco_can_mossy_deadwood_snag_tall",
		"c5_flr_spring_blossom_cherry_tree",
		"c5_flr_autumn_crimson_maple_tree",
	]
	for bio_s: String in EcotoneLayout.BIOMES:
		var bio_sn := StringName(bio_s)
		var filtered: Array = FloraPolicy.filter_palette(hostile_palette, bio_sn, &"evergreen_temperate", &"canopy")
		_check(not filtered.is_empty(), "filter_palette returns non-empty fallback for %s" % bio_s)
		for sp_v: Variant in filtered:
			_check(FloraPolicy.admit(StringName(str(sp_v)), bio_sn, &"evergreen_temperate", &"canopy"),
				"fallback species %s is admitted in %s" % [str(sp_v), bio_s])


func _test_policy_zone_at() -> void:
	var shrine_z: StringName = FloraPolicy.zone_at(EcotoneLayout.SILVERWOOD_CAPITAL_CENTER, {"biome": "whispering_forest", "elevation_m": 45.0})
	_check(shrine_z == &"silverwood_shrine", "zone_at Silverwood capital returns silverwood_shrine (got %s)" % String(shrine_z))
	var alpine_z: StringName = FloraPolicy.zone_at(Vector2(0.0, 0.0), {"biome": "alpine_snowpeak", "elevation_m": 160.0})
	_check(alpine_z == &"alpine_conifer", "zone_at alpine elevation returns alpine_conifer (got %s)" % String(alpine_z))
	var guard_pt: Vector2 = (EcotoneLayout.SHOT04_EVERGREEN_GUARD_MIN + EcotoneLayout.SHOT04_EVERGREEN_GUARD_MAX) * 0.5
	var guard_z: StringName = FloraPolicy.zone_at(guard_pt, {"biome": "whispering_forest", "elevation_m": 40.0})
	_check(guard_z == &"evergreen_temperate", "zone_at Shot04 evergreen guard returns evergreen_temperate (got %s)" % String(guard_z))


func _test_policy_owner_of_and_scatter_gate() -> void:
	# Regional ecotone owns all 6 ecotone layers; wilderness owns poi_setpiece
	for lyr: StringName in [&"canopy", &"understory", &"groundcover", &"agrarian", &"lithic", &"local_detail"]:
		_check(FloraPolicy.owner_of(&"regional_ecotone", true, lyr) == &"seed_ecotone_stream",
			"regional_ecotone.%s owned by seed_ecotone_stream" % String(lyr))
	_check(FloraPolicy.owner_of(&"regional_ecotone", true, &"poi_setpiece") == &"seed_wilderness_composition",
		"regional_ecotone.poi_setpiece owned by seed_wilderness_composition")

	# Capital relief near: micro_landscape owns habitat pockets; city_dresser owns urban
	for lyr: StringName in [&"habitat_canopy", &"understory", &"groundcover"]:
		_check(FloraPolicy.owner_of(&"capital_relief_near", true, lyr) == &"seed_micro_landscape_runtime",
			"capital_relief_near.%s owned by seed_micro_landscape_runtime" % String(lyr))
	_check(FloraPolicy.owner_of(&"capital_relief_near", true, &"urban") == &"seed_city_dresser",
		"capital_relief_near.urban owned by seed_city_dresser")

	# Legacy chunk: terrain_scatter_library ONLY when relief_v5_active == false
	_check(FloraPolicy.owner_of(&"legacy_chunk", false, &"default") == &"terrain_scatter_library",
		"legacy_chunk owned by terrain_scatter_library when relief_v5_active == false")
	_check(FloraPolicy.owner_of(&"legacy_chunk", true, &"default") == &"",
		"legacy_chunk disabled when relief_v5_active == true")

	# Live check on TerrainScatterLibrary.build_chunk_scatter()
	var lib := ScatterLibrary.new()
	lib.ensure_scatter_resources(0.0)
	var cells: int = 8
	var stride: int = cells + 2
	var heights := PackedFloat32Array()
	var biomes := PackedByteArray()
	heights.resize(stride * stride)
	biomes.resize(stride * stride)
	heights.fill(24.0)
	biomes.fill(TerrainFallback.BIOME_WHISPERING_FOREST)

	var chunk_v5 := Node3D.new()
	root.add_child(chunk_v5)
	var v5_res: Dictionary = lib.build_chunk_scatter(chunk_v5, heights, biomes, cells, 2.0, 0.0, 0.0, [], 101, 202, null, true)
	_check(int(v5_res.get("total", -1)) == 0 and bool(v5_res.get("skipped_by_policy", false)),
		"TerrainScatterLibrary returns early when relief_v5_active == true")
	_check(chunk_v5.get_child_count() == 0, "no scatter children attached when relief_v5_active == true")
	root.remove_child(chunk_v5)
	chunk_v5.free()

	var chunk_legacy := Node3D.new()
	root.add_child(chunk_legacy)
	var leg_res: Dictionary = lib.build_chunk_scatter(chunk_legacy, heights, biomes, cells, 2.0, 0.0, 0.0, [], 101, 202, null, false)
	_check(int(leg_res.get("total", 0)) > 0 and not bool(leg_res.get("skipped_by_policy", false)),
		"TerrainScatterLibrary populates legacy chunk when relief_v5_active == false (total=%d)" % int(leg_res.get("total", 0)))
	root.remove_child(chunk_legacy)
	chunk_legacy.free()
	lib.clear()


func _test_wilderness_poi_policy() -> void:
	# Scan basalt_gorge cells to confirm volcanic charred snags are preserved
	var found_volcanic_snag: bool = false
	for cx: int in range(-40, 40):
		var lots: Array[Dictionary] = WildernessPlan.wild_cluster(Vector2i(cx, 12), 20261221, "basalt_gorge", "basalt_gorge")
		for lot: Dictionary in lots:
			var eid: String = str(lot.get("entry", ""))
			if FloraPolicy.is_in_group(StringName(eid), &"volcanic_charred_snags"):
				found_volcanic_snag = true
			_check(FloraPolicy.admit(StringName(eid), &"basalt_gorge", &"evergreen_temperate", &"poi_setpiece"),
				"basalt_gorge POI entry %s passes SeedFloraPolicy.admit" % eid)
	_check(found_volcanic_snag, "basalt_gorge POI clusters preserve volcanic charred snags")

	# Scan temperate meadow/forest cells: zero leaked cherries/maples/ginkgos/snags
	var temperate_checked: int = 0
	for belt: String in ["alluvial", "windward_meadows", "eastmere_lowlands", "wildflower_meadow", "eastmere_woods"]:
		for cx: int in range(34, 46):
			var lots: Array[Dictionary] = WildernessPlan.wild_cluster(Vector2i(cx, -16), 20261221, "wildflower_meadow", belt)
			for lot: Dictionary in lots:
				temperate_checked += 1
				var eid: String = str(lot.get("entry", ""))
				var pt: Vector2 = lot.get("point", Vector2.ZERO) as Vector2
				var pzone: StringName = FloraPolicy.zone_at(pt, {"biome": "wildflower_meadow", "elevation_m": 40.0})
				_check(FloraPolicy.admit(StringName(eid), &"wildflower_meadow", pzone, &"poi_setpiece"),
					"temperate %s POI entry %s passes SeedFloraPolicy.admit (zone=%s)" % [belt, eid, String(pzone)])
	_check(temperate_checked > 0, "audited temperate wilderness POI lots (%d)" % temperate_checked)


func _test_habitat_renderer_policy() -> void:
	var hr := HabitatRenderer.new()
	root.add_child(hr)
	var packet: Dictionary = {
		"tile_x": 0,
		"tile_z": 0,
		"tile_size_m": 32.0,
		"revision": 1,
		"biome_id": "wildflower_meadow",
		"instance_ids": PackedInt64Array([1, 2, 3]),
		"species_ids": PackedStringArray([
			"c5_flr_spring_blossom_cherry_tree",
			"eco_can_birch_grove_slender_clump",
			"c1_flora_summer_canopy_white_oak",
		]),
		"layers": PackedInt32Array([0, 0, 0]),
		"positions": PackedVector3Array([
			Vector3(4.0, 24.0, 4.0),
			Vector3(12.0, 24.0, 10.0),
			Vector3(20.0, 24.0, 18.0),
		]),
		"rotations_y": PackedFloat32Array([0.0, 1.0, 2.0]),
		"scales": PackedFloat32Array([1.0, 1.0, 1.0]),
		"crown_radii": PackedFloat32Array([3.0, 3.0, 3.0]),
		"ground_slopes_rad": PackedFloat32Array([0.0, 0.0, 0.0]),
	}
	var tile_node: Node3D = hr.apply_habitat_tile(packet, 1, null, Callable())
	_check(tile_node != null, "SeedHabitatRenderer.apply_habitat_tile mounts HabitatTile_0_0")
	if tile_node != null:
		var seen_mmi: int = 0
		for mmi_v: Variant in tile_node.find_children("*", "MultiMeshInstance3D", true, false):
			seen_mmi += 1
			var mmi: MultiMeshInstance3D = mmi_v as MultiMeshInstance3D
			var sp: String = str(mmi.get_meta("species_id", ""))
			_check(FloraPolicy.admit(StringName(sp), &"wildflower_meadow", &"evergreen_temperate", &"canopy"),
				"HabitatRenderer output species %s passes SeedFloraPolicy.admit" % sp)
		_check(seen_mmi > 0, "HabitatRenderer built >= 1 MultiMesh batch after policy substitution (got %d)" % seen_mmi)
	hr.clear_all()
	root.remove_child(hr)
	hr.free()


func _test_road_and_urban_verge_ecology() -> void:
	var verge_cfg: Dictionary = FloraPolicy.road_verge_config()
	var min_clusters: int = int(verge_cfg.get("min_verge_clusters_per_100m", 8))
	_check(min_clusters >= 8, "road_verge config min_verge_clusters_per_100m >= 8 (got %d)" % min_clusters)

	# 1. Regional post-road + river bridgehead crossing (120m road crossing a river at x=60)
	var roads: Array = [
		{
			"id": "postroad_bridge_test",
			"a": Vector2(0.0, 0.0),
			"b": Vector2(120.0, 0.0),
			"side_a": Vector2(0.0, 3.5),
			"side_b": Vector2(0.0, 3.5),
			"river": false,
		},
	]
	var rivers: Array = [
		{
			"id": "river_test",
			"a": Vector2(60.0, -40.0),
			"b": Vector2(60.0, 40.0),
			"side_a": Vector2(6.0, 0.0),
			"side_b": Vector2(6.0, 0.0),
			"river": true,
		},
	]
	var reg_clusters: Array[Dictionary] = WildernessPlan.plan_road_verge_clusters(roads, rivers, 20261221)
	_check(reg_clusters.size() >= min_clusters * 2,
		"regional road verge emits dense multi-height clusters (>= %d, got %d)" % [min_clusters * 2, reg_clusters.size()])
	var reg_bridgehead_trees: int = 0
	var reg_shrubs: int = 0
	var reg_ground: int = 0
	var reg_carriageway_intrusions: int = 0
	for rec: Dictionary in reg_clusters:
		var eid: String = str(rec["entry_id"])
		var bio: StringName = rec["biome"] as StringName
		var zn: StringName = rec["zone"] as StringName
		var lyr: StringName = rec["layer"] as StringName
		var pt: Vector2 = rec["point"] as Vector2
		_check(FloraPolicy.admit(StringName(eid), bio, zn, lyr),
			"regional verge entry %s admitted by SeedFloraPolicy" % eid)
		if absf(pt.y) < 3.5 + 1.5:
			reg_carriageway_intrusions += 1
		if bool(rec["is_bridgehead"]) and lyr == &"canopy":
			reg_bridgehead_trees += 1
		if lyr == &"understory":
			reg_shrubs += 1
		if lyr == &"groundcover":
			reg_ground += 1
	_check(reg_carriageway_intrusions == 0, "zero regional road verge carriageway intrusions (got %d)" % reg_carriageway_intrusions)
	_check(reg_bridgehead_trees >= 6, "bridgehead approach emits grouped canopy groves (got %d trees)" % reg_bridgehead_trees)
	_check(reg_shrubs >= min_clusters and reg_ground >= min_clusters,
		"regional verge pairs shrubs (%d) and groundcover (%d)" % [reg_shrubs, reg_ground])

	# 2. Mount / Unmount / Remount cycle on SeedMicroLandscapeRuntime.populate_road_verge_ecology
	var micro := MicroLandscape.new()
	root.add_child(micro)
	var flat_ground := func(_x: float, _z: float) -> Dictionary: return {"ok": true, "height_m": 28.0}
	var mount1: Dictionary = micro.populate_road_verge_ecology(roads, rivers, 20261221, &"wildflower_meadow", flat_ground)
	_check(bool(mount1.get("ok", false)) and int(mount1.get("cluster_count", 0)) >= min_clusters * 2,
		"MicroLandscape road verge mount 1 populated (%s)" % str(mount1))
	_check(int(mount1.get("batch_count", 0)) > 0 and int(mount1.get("batch_count", 999)) <= 16,
		"MicroLandscape road verge batched tightly (batches=%d)" % int(mount1.get("batch_count", 0)))
	micro.clear_world()
	var mount2: Dictionary = micro.populate_road_verge_ecology(roads, rivers, 20261221, &"wildflower_meadow", flat_ground)
	_check(int(mount2.get("cluster_count", 0)) == int(mount1.get("cluster_count", -1)),
		"MicroLandscape road verge mount/unmount/remount deterministic (%d vs %d)" % [int(mount2.get("cluster_count", 0)), int(mount1.get("cluster_count", 0))])
	micro.clear_world()
	root.remove_child(micro)
	micro.free()

	# 3. Urban street verge cluster density & policy admission on 100m avenue
	var streets: Array = [
		{"id": "greyharbor_avenue_test", "a": Vector2(0.0, 0.0), "b": Vector2(100.0, 0.0), "width_m": 8.0},
	]
	var urban_evergreen: Array[Dictionary] = CityDresser.plan_urban_road_verge_clusters(streets, &"coastal_bay", &"evergreen_temperate", 20261221)
	_check(urban_evergreen.size() >= min_clusters * 2,
		"urban street verge generates >= %d props/clusters per 100m (got %d)" % [min_clusters * 2, urban_evergreen.size()])
	var u_trees: int = 0
	var u_lanterns: int = 0
	var u_planters_or_hedges: int = 0
	var u_lane_intrusions: int = 0
	for rec: Dictionary in urban_evergreen:
		var eid: String = str(rec["entry_id"])
		var role: String = str(rec["role"])
		var pt: Vector2 = rec["point"] as Vector2
		if absf(pt.y) < 4.0 + 1.0:
			u_lane_intrusions += 1
		if role == "urban_verge_tree":
			u_trees += 1
			_check(FloraPolicy.admit(StringName(eid), &"coastal_bay", &"evergreen_temperate", &"urban"),
				"urban street tree %s admitted in evergreen_temperate" % eid)
		elif role == "urban_verge_lantern":
			u_lanterns += 1
		elif role in ["urban_verge_planter", "urban_verge_hedge"]:
			u_planters_or_hedges += 1
	_check(u_lane_intrusions == 0, "urban street verge keeps travel lane clear (intrusions=%d)" % u_lane_intrusions)
	_check(u_trees >= 4 and u_lanterns >= 2 and u_planters_or_hedges >= 4,
		"urban verge includes trees (%d), lanterns (%d), planters/hedges (%d)" % [u_trees, u_lanterns, u_planters_or_hedges])
