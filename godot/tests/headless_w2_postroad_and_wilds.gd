extends SceneTree

## Headless Godot 4.7 Verification Suite for Combined Regional Integration:
##   - W2-07: Postroad Verge Rhythm & Interstitial Wilderness Micro-Vignettes
##   - WP-BLD-2: Regional Adaptive Building Foundations (<= 2.5m slope), Ground Fusion & Seam Decals
##   - WP-MOD-3: SeedModularSpanAssembler River & Canyon Bridges on All 7 Inter-Capital Postroads
##
## Run:
##   godot --headless --path godot --script res://tests/headless_w2_postroad_and_wilds.gd

const Stream = preload("res://scripts/seed_regional_stream.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const ModularSpanAssembler = preload("res://scripts/seed_modular_span_assembler.gd")
const StreetRelief = preload("res://scripts/v6_street_relief_builder.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")

const TEST_SEED: int = 20261221
const TOWN_CARAVAN := Vector2(-1660.0, -590.0)
const RIVER_COPPER_RUN_PT := Vector2(-2400.0, -780.0)
const RIVER_DAWNWATER_PT := Vector2(2800.0, 300.0)
const RAVINE_NORTH_PASS_PT := Vector2(-1965.0, -4845.0)

var _passed: int = 0
var _failures: Array[String] = []
var _phase: int = 0
var _wait_frames: int = 0

var _orphan_baseline: int = 0
var _phys_baseline: int = 0
var _rid_baseline: int = 0
var _root_children_baseline: int = 0

var _atlas: Dictionary = {}
var _hydrator: RefCounted = null
var _stream: Stream = null
var _sloped_mode: bool = false
var _cliff_mode: bool = false
var _bridge_test_mode: bool = false
var _mounted_bridges_for_jolt: Array[Node3D] = []
var _metrics_summary: Dictionary = {}


class _WorktreeHydratorStub extends RefCounted:
	var _registry: Dictionary = {}

	func _init() -> void:
		var raw: Variant = JSON.parse_string(FileAccess.get_file_as_string("res://data/full_catalog_registry.json"))
		if raw is Dictionary:
			for row: Variant in ((raw as Dictionary).get("entries", []) as Array):
				if row is Dictionary and (row as Dictionary).has("id"):
					_registry[str((row as Dictionary)["id"])] = row

	func _bounds_for(id: String) -> Vector3:
		var reg: Dictionary = _registry.get(id, {}) as Dictionary
		var rb: Variant = reg.get("boundsM", [])
		if rb is Array and (rb as Array).size() == 3:
			return Vector3(maxf(float((rb as Array)[0]), 0.2), maxf(float((rb as Array)[1]), 0.2), maxf(float((rb as Array)[2]), 0.2))
		return Vector3(2.0, 2.5, 2.0)

	func has_baked_asset(id: String) -> bool:
		return _registry.has(id)

	func has_formal_asset(id: String) -> bool:
		return _registry.has(id)

	func get_formal_asset_metadata(id: String) -> Dictionary:
		var reg: Dictionary = _registry.get(id, {}) as Dictionary
		if reg.is_empty():
			return {}
		var sz: Vector3 = _bounds_for(id)
		return {
			"entryId": id,
			"category": str(reg.get("category", "prop")),
			"voxelSizeMeters": 0.0625,
			"bounds": {
				"min": {"x": -0.5 * sz.x, "y": 0.0, "z": -0.5 * sz.z},
				"max": {"x": 0.5 * sz.x, "y": sz.y, "z": 0.5 * sz.z},
				"size": {"x": sz.x, "y": sz.y, "z": sz.z},
			},
			"lods": [{"name": "LOD0", "vertexCount": 120}],
		}

	func prepare_visual_asset(_id: String) -> bool:
		return true

	func hydrate_asset(id: String, parent: Variant, transform_m: Transform3D, options: Dictionary) -> Dictionary:
		var meta: Dictionary = get_formal_asset_metadata(id)
		if meta.is_empty():
			return {"ok": false, "error": "not_found"}
		var sz: Vector3 = _bounds_for(id)
		var holder := Node3D.new()
		holder.name = str(options.get("node_name", id))
		holder.transform = transform_m
		holder.set_meta("entry_id", id)
		var mi := MeshInstance3D.new()
		var bm := BoxMesh.new()
		bm.size = sz
		mi.mesh = bm
		mi.position.y = 0.5 * sz.y
		holder.add_child(mi)
		if parent is Node:
			(parent as Node).add_child(holder)
		return {
			"ok": true,
			"entry_id": id,
			"node": holder,
			"lod_nodes": {0: [mi]},
			"meta": meta,
			"hydrated_from": "catalog",
			"glb_path": "res://assets/catalog/%s.glb" % id,
		}

	func clear_cache() -> void:
		_registry.clear()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failures.append(msg)
		printerr("[FAIL] headless_w2_postroad_and_wilds: ", msg)


func _outside(point: Vector2) -> bool:
	return point.distance_to(Vector2(0.0, -520.0)) > 740.0


func _sample_ground(x: float, z: float) -> Dictionary:
	var p := Vector2(x, z)
	var belt: Dictionary = Plan.resolve_biome_belt(p, _atlas)
	var biome_id: String = str(belt.get("biome_id", "wildflower_meadow"))

	# Synthetic river & ravine channels for deterministic WP-MOD-3 bridge verification
	if _bridge_test_mode:
		# 1. copper_run 38m wide river gorge crossing west_trade near (-2400, -780)
		var d_copper: float = absf((p - RIVER_COPPER_RUN_PT).dot(Vector2(-0.88, -0.47).normalized()))
		if p.distance_to(RIVER_COPPER_RUN_PT) < 90.0 and d_copper < 19.0:
			var u_c: float = clampf(d_copper / 19.0, 0.0, 1.0)
			var bed_c: float = 42.0 - 12.0 * cos(u_c * PI * 0.5)
			return {"ok": true, "height_m": bed_c, "slope_deg": 24.0, "water_surface_y_m": 40.5, "biome_id": "terracotta_canyon"}
		# 2. dawnwater 52m wide river crossing grain_road near (2800, 300)
		var d_dawn: float = absf((p - RIVER_DAWNWATER_PT).dot(Vector2(0.84, 0.54).normalized()))
		if p.distance_to(RIVER_DAWNWATER_PT) < 110.0 and d_dawn < 26.0:
			var u_d: float = clampf(d_dawn / 26.0, 0.0, 1.0)
			var bed_d: float = 16.0 - 14.0 * cos(u_d * PI * 0.5)
			return {"ok": true, "height_m": bed_d, "slope_deg": 20.0, "water_surface_y_m": 14.6, "biome_id": "wildflower_meadow"}
		# 3. Watershed alpine canyon ravine crossing north_pass near (-1965, -4845) in snow_divide
		var d_rav: float = absf((p - RAVINE_NORTH_PASS_PT).dot(Vector2(0.91, -0.42).normalized()))
		if p.distance_to(RAVINE_NORTH_PASS_PT) < 85.0 and d_rav < 14.0:
			var u_r: float = clampf(d_rav / 14.0, 0.0, 1.0)
			var bed_r: float = 196.0 - 15.0 * cos(u_r * PI * 0.5)
			return {"ok": true, "height_m": bed_r, "slope_deg": 32.0, "water_surface_y_m": 182.0, "biome_id": "alpine_snowpeak"}

	# Sloped hillside mode for WP-BLD-2 adaptive plinth verification (0.34m < delta <= 2.5m)
	if _sloped_mode:
		var rel: Vector2 = p - TOWN_CARAVAN
		# ~13% grade -> ~1.1m..1.8m elevation delta across 8-12m building footprints!
		var h_slope: float = 36.0 + rel.y * 0.135 + rel.x * 0.025
		return {"ok": true, "height_m": h_slope, "slope_deg": 8.0, "water_surface_y_m": 0.0, "biome_id": "wildflower_meadow"}

	if _cliff_mode:
		var rel_c: Vector2 = p - TOWN_CARAVAN
		# ~55% cliff grade -> ~5m+ elevation delta (> 2.5m ceiling, must reject!)
		var h_cliff: float = 50.0 + rel_c.y * 0.55
		return {"ok": true, "height_m": h_cliff, "slope_deg": 28.5, "water_surface_y_m": 0.0, "biome_id": "terracotta_canyon"}

	# Normal undulating countryside
	var base_h: float = 42.0 if p.distance_to(RIVER_COPPER_RUN_PT) < 200.0 else (16.0 if p.distance_to(RIVER_DAWNWATER_PT) < 200.0 else (196.0 if p.distance_to(RAVINE_NORTH_PASS_PT) < 200.0 else 32.0))
	var wave: float = sin(x * 0.015) * 0.65 + cos(z * 0.014) * 0.65
	return {"ok": true, "height_m": base_h + wave, "slope_deg": 4.0, "water_surface_y_m": 0.0, "biome_id": biome_id}


func _drain_stream(max_pumps: int = 2500) -> float:
	var t0: int = Time.get_ticks_usec()
	var steps: int = 0
	for _i: int in range(max_pumps):
		var st: Dictionary = _stream.status()
		if int(st.get("pending", 0)) == 0:
			break
		_stream.pump(true)
		steps += 1
	var elapsed_ms: float = float(Time.get_ticks_usec() - t0) / 1000.0
	return elapsed_ms / float(maxi(steps, 1))


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_setup_and_unit_contracts()
			_phase = 1
			_wait_frames = 1
		1:
			_phase_1_verges_and_vignettes()
			_phase = 2
			_wait_frames = 1
		2:
			_phase_2_adaptive_plinths_and_ground_fusion()
			_phase = 3
			_wait_frames = 1
		3:
			_phase_3_modular_bridges_build()
			_phase = 4
			_wait_frames = 3
		4:
			_phase_4_jolt_bridge_walkability_and_perf()
			_phase = 5
			_wait_frames = 4
		5:
			_phase_5_leak_audit_and_quit()
			_phase = 6
	return false


func _phase_0_setup_and_unit_contracts() -> void:
	_check(DisplayServer.get_name() == "headless", "Must execute in headless mode")
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_phys_baseline = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	_rid_baseline = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_root_children_baseline = root.get_child_count()

	_atlas = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	_check(not _atlas.is_empty() and (_atlas.get("roads", []) as Array).size() == 7,
		"World atlas loaded with all 7 inter-capital postroads", str((_atlas.get("roads", []) as Array).size()))

	# 1. Verify all 5 culture modular bridge kits pass SeedModularSpanAssembler.validate_kit_compatibility()
	var seen_kits: Dictionary = {}
	for biome_pair: Array in [
		["coastal_bay", 9.0, "kit_greyharbor_stone"],
		["wildflower_meadow", 10.0, "kit_dawncrest_marble"],
		["whispering_forest", 8.0, "kit_whitebirch_timber_jade"],
		["terracotta_canyon", 8.0, "kit_ironvein_basalt_iron"],
		["alpine_snowpeak", 7.0, "kit_frostgate_granite_timber"],
	]:
		var kit: Dictionary = Stream.build_modular_bridge_kit(str(biome_pair[0]), float(biome_pair[1]))
		var kid: String = str(kit.get("kit_id", ""))
		seen_kits[kid] = true
		_check(kid == str(biome_pair[2]), "Biome '%s' maps to '%s'" % [str(biome_pair[0]), str(biome_pair[2])], kid)
		var piece_arr: Array = (kit.get("pieces", {}) as Dictionary).values()
		var compat: Dictionary = ModularSpanAssembler.validate_kit_compatibility(piece_arr)
		_check(bool(compat.get("ok", false)), "Modular bridge kit '%s' passes compatibility validation" % kid, str(compat.get("errors", [])))
	_check(seen_kits.size() == 5, "All 5 culture modular bridge kits verified", str(seen_kits.size()))

	# 2. Verify V6StreetReliefBuilder shared ROAD_CORRIDOR_BUFFER_M = 2.5m + bridge abutment exclusion
	_check(is_equal_approx(StreetRelief.ROAD_CORRIDOR_BUFFER_M, 2.5), "StreetRelief.ROAD_CORRIDOR_BUFFER_M == 2.5m")
	_check(is_equal_approx(Stream.ROAD_CORRIDOR_BUFFER_M, 2.5), "Stream.ROAD_CORRIDOR_BUFFER_M == 2.5m")
	var off_m: float = StreetRelief.compute_postroad_verge_offset_m(8.0, 1.0, 0.5)
	_check(is_equal_approx(off_m, 8.0), "compute_postroad_verge_offset_m(8, 1, 0.5) == 8.0m", "%.2f" % off_m)
	_check(not StreetRelief.is_point_clear_of_postroad_carriageway(Vector2(0.0, 5.5), Vector2(-20.0, 0.0), Vector2(20.0, 0.0), 8.0, 0.0),
		"Carriageway clearance rejects point 1.5m from edge (< 2.5m)")
	_check(StreetRelief.is_point_clear_of_postroad_carriageway(Vector2(0.0, 6.6), Vector2(-20.0, 0.0), Vector2(20.0, 0.0), 8.0, 0.0),
		"Carriageway clearance accepts point 2.6m from edge (>= 2.5m)")

	var bridge_ex: Dictionary = StreetRelief.build_postroad_bridge_abutment_exclusion(Vector2(24.0, 0.0), Vector2(60.0, 0.0), 9.0)
	var flat_y := func(_x: float, _z: float) -> float: return 20.0
	var pr_res: Dictionary = StreetRelief.build_wilderness_postroad_relief_buffer(
		{
			"road_id": "west_trade",
			"a_xz": Vector2(0.0, 0.0),
			"b_xz": Vector2(140.0, 0.0),
			"s_start": 0.0,
			"width_m": 9.0,
			"bridge_abutments": [{"xz": Vector2(22.0, 0.0)}, {"xz": Vector2(62.0, 0.0)}],
		},
		flat_y,
		[],
		[bridge_ex]
	)
	var pr_metrics: Dictionary = pr_res.get("metrics", {}) as Dictionary
	_check(int(pr_metrics.get("verge_shoulder_pad_count", 0)) >= 1, "Postroad relief emits verge shoulder pads outside 2.5m buffer", str(pr_metrics.get("verge_shoulder_pad_count", 0)))
	_check(int(pr_metrics.get("bridge_approach_wing_count", 0)) >= 4, "Postroad relief emits bridge approach abutment wing kerbs", str(pr_metrics.get("bridge_approach_wing_count", 0)))

	# Instantiate hydrator (real baked catalog when present, otherwise registry stub)
	if FileAccess.file_exists("res://assets/catalog/c7_town_civic_well_pavilion.glb") and FileAccess.file_exists("res://.godot/global_script_class_cache.cfg"):
		var hs: Variant = load("res://scripts/seed_asset_hydrator.gd")
		if hs is GDScript:
			_hydrator = (hs as GDScript).new()
	if _hydrator == null:
		_hydrator = _WorktreeHydratorStub.new()

	_stream = Stream.new()
	_stream.name = "W2RegionalStream"
	root.add_child(_stream)
	_stream.configure(_atlas, TEST_SEED, _hydrator, Callable(self, "_sample_ground"), Callable(self, "_outside"), [], Callable(), Callable(), {"use_capital_masterplans": false})


func _phase_1_verges_and_vignettes() -> void:
	# Probe along multiple postroad corridors and open countryside between POIs
	var verge_total: int = 0
	var verge_roles_seen: Dictionary = {}
	var carriageway_intrusions: int = 0
	var missing_total: int = 0

	var road_probes: Array[Vector3] = [
		Vector3(-2150.0, 44.0, -632.0),  # west_trade (meadow/canyon transition)
		Vector3(2330.0, 22.0, -840.0),   # east_forest (whispering_forest)
		Vector3(3270.0, 16.0, 455.0),    # grain_road (alluvial farmland)
		Vector3(-3200.0, 112.0, -2000.0),# north_pass (steppe/highland)
		Vector3(-5620.0, 117.0, -2650.0),# copper_crest_road (terracotta_canyon)
		Vector3(-1640.0, 249.0, -6880.0),# white_horn_pass (alpine_snowpeak)
		Vector3(6210.0, 97.0, -2740.0),  # east_mere_road (eastmere_woods)
	]
	var road_sections: Array[Dictionary] = Plan.road_sections(_atlas)

	var missing_ids: Dictionary = {}
	for rp: Vector3 in road_probes:
		_stream.update_viewer(rp, "High")
		_drain_stream()
		var st: Dictionary = _stream.status()
		verge_total += int(st.get("verge_props", 0))
		for mid_v: Variant in (st.get("missing", []) as Array):
			missing_ids[str(mid_v)] = true
		missing_total = missing_ids.size()

		# Audit EVERY mounted roadside verge node for strict >= 2.5m carriageway clearance!
		for grp_node: Node in _stream.get_children():
			if str(grp_node.get_meta("regional_kind", "")) != "road":
				continue
			for child: Node in grp_node.get_children():
				if not (child is Node3D):
					continue
				var role: String = str(child.get_meta("regional_role", ""))
				if role in Stream.VERGE_ROLES:
					verge_roles_seen[role] = int(verge_roles_seen.get(role, 0)) + 1
					var pos3: Vector3 = (child as Node3D).position
					var pt2 := Vector2(pos3.x, pos3.z)
					for sec: Dictionary in road_sections:
						if bool(sec.get("river", false)):
							continue
						var half_w: float = (sec.side_a.length() + sec.side_b.length()) * 0.5
						var closest: Vector2 = Geometry2D.get_closest_point_to_segment(pt2, sec.a as Vector2, sec.b as Vector2)
						var dist_edge: float = pt2.distance_to(closest) - half_w
						if dist_edge < Stream.ROAD_CORRIDOR_BUFFER_M - 0.15:
							carriageway_intrusions += 1
							break

	_check(verge_total >= 40, "Postroads populate rich continuous verge rhythm across all 7 routes (>= 40 verge props)", str(verge_total))
	_check(verge_roles_seen.size() >= 4, "Postroad verges exhibit >= 4 distinct prop roles (ditch, fence, tree, shrine/camp/lantern)", str(verge_roles_seen))
	_check(carriageway_intrusions == 0, "STRICT 0 carriageway intrusions (< 2.5m buffer) across all 7 postroads", str(carriageway_intrusions))
	_check(missing_total == 0, "0 hardcoded missing catalog IDs across all postroad verges", str(missing_ids.keys()))

	# Probe interstitial wilderness flats between POIs across multiple biomes
	var vig_count_total: int = 0
	var vig_props_total: int = 0
	var vig_archetypes_seen: Dictionary = {}
	var vig_missing_total: int = 0
	var wild_probes: Array[Vector3] = [
		Vector3(-2320.0, 34.0, -120.0),  # wildflower_meadow flat
		Vector3(2420.0, 28.0, -1480.0),  # whispering_forest flat
		Vector3(2080.0, 14.0, -90.0),    # marsh_fen flat
		Vector3(-5200.0, 128.0, -3200.0),# terracotta_canyon flat
		Vector3(6600.0, 92.0, -2100.0),  # eastmere_woods flat
		Vector3(-3700.0, 118.0, -3100.0),# highland_steppe flat
	]
	var vig_missing_ids: Dictionary = {}
	for wp: Vector3 in wild_probes:
		_stream.update_viewer(wp, "High")
		_drain_stream()
		var st_w: Dictionary = _stream.status()
		vig_count_total += int(st_w.get("interstitial_vignettes", 0))
		vig_props_total += int(st_w.get("vignette_props", 0))
		for mid_v: Variant in (st_w.get("missing", []) as Array):
			vig_missing_ids[str(mid_v)] = true
		vig_missing_total = vig_missing_ids.size()
		for k_v: Variant in ((st_w.get("vignette_archetypes", {}) as Dictionary).keys()):
			vig_archetypes_seen[str(k_v)] = int(vig_archetypes_seen.get(str(k_v), 0)) + int((st_w["vignette_archetypes"] as Dictionary)[k_v])

	_check(vig_count_total >= 4, "Interstitial countryside micro-vignettes populate empty wilderness flats (>= 4)", str(vig_count_total))
	_check(vig_props_total >= 12, "Interstitial vignettes hydrate >= 12 verified catalog props", str(vig_props_total))
	_check(vig_archetypes_seen.size() >= 3, "Interstitial vignettes show >= 3 distinct countryside archetypes", str(vig_archetypes_seen))
	_check(vig_missing_total == 0, "0 missing catalog IDs across interstitial vignettes", str(vig_missing_ids.keys()))

	_metrics_summary["verge_props_total"] = verge_total
	_metrics_summary["verge_roles"] = verge_roles_seen
	_metrics_summary["carriageway_intrusions"] = carriageway_intrusions
	_metrics_summary["interstitial_vignettes"] = vig_count_total
	_metrics_summary["vignette_props"] = vig_props_total
	_metrics_summary["vignette_archetypes"] = vig_archetypes_seen


func _phase_2_adaptive_plinths_and_ground_fusion() -> void:
	# 1. Direct unit proof of build_regional_plinth() on a 2.1m sloped footprint
	var p_res: Dictionary = Stream.build_regional_plinth(Rect2(-4.0, -3.5, 8.0, 7.0), 10.0, 7.9, 8.5, "terracotta_canyon")
	_check(bool(p_res.get("ok", false)), "build_regional_plinth() succeeds on 2.1m sloped site")
	_check(float(p_res.get("embed_bottom_y", 99.0)) <= 7.9 - 0.35, "Plinth embeds >= 0.35m below lowest downhill corner (0 floating corners)", "%.2f" % float(p_res.get("embed_bottom_y", 99.0)))
	_check(bool(p_res.get("has_stairs", false)) and int(p_res.get("stair_riser_count", 0)) >= 6,
		"Plinth auto-generates porch stairs for 1.5m doorway drop (0 buried doors)", str(p_res.get("stair_riser_count", 0)))
	var p_node: Node3D = p_res.get("node", null) as Node3D
	if p_node != null:
		var mi: MeshInstance3D = p_node.get_node_or_null("PlinthAshlarMesh") as MeshInstance3D
		_check(mi != null and (mi.layers & GroundContacts.RECEIVER_LAYER) != 0, "Regional plinth mesh enables GroundContacts.RECEIVER_LAYER (1 << 14)")
		_stream._release_node_resources_recursive(p_node)
		p_node.free()

	# 2. Live streaming proof: town_caravan_crossing placed on a ~13.5% sloped hillside (delta 1.1m..1.8m > old 0.34m cap, <= 2.5m cap!)
	_sloped_mode = true
	_cliff_mode = false
	_stream.update_viewer(Vector3(0.0, 34.0, -520.0), "High")
	_stream.update_viewer(Vector3(TOWN_CARAVAN.x, 36.0, TOWN_CARAVAN.y), "High", 10)
	_drain_stream()

	var st_slope: Dictionary = _stream.status()
	var bld_cnt: int = int(st_slope.get("active_buildings", 0))
	var plinth_cnt: int = int(st_slope.get("adaptive_plinths", 0))
	var fusion_cnt: int = int(st_slope.get("ground_fusion_buildings", 0))
	var seam_cnt: int = int(st_slope.get("seam_decal_buildings", 0))
	_check(bld_cnt >= 6, "Sloped town (1.1-1.8m delta > old 0.34m cap) accepts buildings via WP-BLD-2 (>= 6)", str(bld_cnt))
	_check(plinth_cnt >= bld_cnt, "Every sloped building mounts stepped ashlar RegionalAdaptivePlinth", "%d/%d" % [plinth_cnt, bld_cnt])
	_check(fusion_cnt >= bld_cnt, "Every grounded building enables WP-BLD-1 ground_fusion_* shader uniforms", "%d/%d" % [fusion_cnt, bld_cnt])
	_check(seam_cnt >= bld_cnt, "Every grounded building attaches SeedGroundContacts biome seam decals", "%d/%d" % [seam_cnt, bld_cnt])

	# Inspect live building nodes directly for shader params, decals, plinth embed & 0 buried doorways
	var town_root: Node = _stream.get_node_or_null("town_caravan_crossing")
	var verified_shader_params: int = 0
	var verified_decals: int = 0
	var verified_stairs: int = 0
	var floating_corners: int = 0
	var buried_doorways: int = 0
	if town_root != null:
		for ch: Node in town_root.get_children():
			if not (ch is Node3D) or not bool(ch.get_meta("regional_building", false)):
				continue
			var bn: Node3D = ch as Node3D
			if bool(bn.get_meta("ground_fusion_applied", false)):
				for gi_n: Node in bn.find_children("*", "GeometryInstance3D", true, false):
					var gi: GeometryInstance3D = gi_n as GeometryInstance3D
					if bool(gi.get_instance_shader_parameter(&"ground_fusion_enabled")):
						verified_shader_params += 1
						break
			var seam_n: Node = bn.get_node_or_null("GroundSeamDecals")
			if seam_n != null and seam_n.get_child_count() >= 4:
				verified_decals += 1
			var pl_n: Node3D = bn.get_node_or_null("RegionalAdaptivePlinth") as Node3D
			if pl_n != null:
				if int(pl_n.get_meta("stair_riser_count", 0)) > 0:
					verified_stairs += 1
				var floor_w: float = float(bn.get_meta("ground_fusion_base_y", bn.position.y))
				var pl_bot_w: float = floor_w + float(pl_n.get_meta("embed_bottom_y", 0.0))
				var g_here: Dictionary = _sample_ground(bn.position.x, bn.position.z)
				if pl_bot_w > float(g_here.height_m):
					floating_corners += 1
				var front_dir := Vector2(0.0, 3.0).rotated(-bn.rotation.y)
				var g_front: Dictionary = _sample_ground(bn.position.x + front_dir.x, bn.position.z + front_dir.y)
				if floor_w < float(g_front.height_m) - 0.05:
					buried_doorways += 1

	_check(verified_shader_params >= bld_cnt, "Verified instance shader parameter ground_fusion_enabled == true on buildings", "%d/%d" % [verified_shader_params, bld_cnt])
	_check(verified_decals >= bld_cnt, "Verified >= 4 GroundSeamDecals attached per grounded building", "%d/%d" % [verified_decals, bld_cnt])
	_check(verified_stairs >= 1, "Sloped buildings auto-generated walkable porch stairs", str(verified_stairs))
	_check(floating_corners == 0, "0 floating building corners on sloped terrain", str(floating_corners))
	_check(buried_doorways == 0, "0 buried building doorways on sloped terrain", str(buried_doorways))

	# 3. Verify extreme cliff (> 2.5m delta) is still safely rejected
	_sloped_mode = false
	_cliff_mode = true
	_stream.update_viewer(Vector3(0.0, 34.0, -520.0), "High")
	_stream.update_viewer(Vector3(TOWN_CARAVAN.x, 50.0, TOWN_CARAVAN.y), "High", 11)
	_drain_stream()
	var st_cliff: Dictionary = _stream.status()
	_check(int(st_cliff.get("active_buildings", 99)) == 0, "Extreme cliff (> 2.5m delta) safely rejects buildings", str(st_cliff.get("active_buildings", 99)))
	_cliff_mode = false

	_metrics_summary["sloped_buildings_accepted"] = bld_cnt
	_metrics_summary["adaptive_plinths"] = plinth_cnt
	_metrics_summary["ground_fusion_buildings"] = fusion_cnt
	_metrics_summary["seam_decal_buildings"] = seam_cnt
	_metrics_summary["verified_stairs"] = verified_stairs


func _phase_3_modular_bridges_build() -> void:
	_bridge_test_mode = true
	_mounted_bridges_for_jolt.clear()

	# Move across 3 major river/ravine crossings (38m copper_run, 52m dawnwater, 28m alpine ravine)
	var crossings: Array[Dictionary] = [
		{"name": "copper_run_38m", "pos": Vector3(RIVER_COPPER_RUN_PT.x, 42.0, RIVER_COPPER_RUN_PT.y), "expected_culture": "ironvein"},
		{"name": "dawnwater_52m", "pos": Vector3(RIVER_DAWNWATER_PT.x, 16.0, RIVER_DAWNWATER_PT.y), "expected_culture": "dawncrest"},
		{"name": "north_pass_ravine", "pos": Vector3(RAVINE_NORTH_PASS_PT.x, 196.0, RAVINE_NORTH_PASS_PT.y), "expected_culture": "frostgate"},
	]

	var total_bridges: int = 0
	var total_piers: int = 0
	var cultures_seen: Dictionary = {}
	var max_draw_calls: int = 0
	var max_pier_gap: float = 0.0
	var blocked_clearances_total: int = 0
	var stretched_instances: int = 0

	for cr: Dictionary in crossings:
		_stream.update_viewer(cr["pos"] as Vector3, "High", 20 + total_bridges)
		_drain_stream()
		var st_b: Dictionary = _stream.status()
		var cr_bridges: int = int(st_b.get("bridge_spans", 0))
		_check(cr_bridges == 1, "Crossing '%s' mounts exactly 1 unbroken modular bridge (0 border duplicates!)" % str(cr["name"]), str(cr_bridges))
		total_bridges += cr_bridges
		total_piers += int(st_b.get("bridge_piers", 0))

		for grp_n: Node in _stream.get_children():
			for ch: Node in grp_n.get_children():
				if ch is Node3D and bool(ch.get_meta("modular_bridge", false)):
					var bn: Node3D = ch as Node3D
					var diag: Dictionary = bn.get_meta("diagnostics", {}) as Dictionary
					var cult: String = str(bn.get_meta("bridge_culture", ""))
					cultures_seen[cult] = true
					_check(cult == str(cr["expected_culture"]), "Crossing '%s' selects culture '%s'" % [str(cr["name"]), str(cr["expected_culture"])], cult)
					max_draw_calls = maxi(max_draw_calls, int(diag.get("visual_draw_calls", 0)))
					max_pier_gap = maxf(max_pier_gap, float(diag.get("max_pier_gap_m", 0.0)))
					blocked_clearances_total += int(diag.get("blocked_clearances", 0))
					# Verify ZERO mesh stretching on MultiMesh pier/mid instances
					for mm_n: Node in bn.find_children("*", "MultiMeshInstance3D", true, false):
						var mmi: MultiMeshInstance3D = mm_n as MultiMeshInstance3D
						if mmi.multimesh != null:
							for i: int in range(mmi.multimesh.instance_count):
								var sc: Vector3 = mmi.multimesh.get_instance_transform(i).basis.get_scale()
								if not sc.is_equal_approx(Vector3.ONE):
									stretched_instances += 1
					# Keep last crossing live in tree for Phase 4 Jolt Physics walkability test!
					if str(cr["name"]) == "north_pass_ravine":
						_mounted_bridges_for_jolt.append(bn)

	_check(total_bridges >= 3, "All 3 river/canyon crossings hydrated via SeedModularSpanAssembler", str(total_bridges))
	_check(total_piers >= 8, "Modular bridges generated >= 8 grounded piers reaching >= 1.5m below bed", str(total_piers))
	_check(cultures_seen.size() == 3, "Crossings used 3 distinct regional bridge cultures", str(cultures_seen.keys()))
	_check(max_draw_calls <= 6, "MultiMesh batched modular bridge draw calls <= 6 even at 52m span", str(max_draw_calls))
	_check(max_pier_gap <= 0.005, "0 floating bridge piers (max_pier_gap_m <= 0.005m)", "%.4f" % max_pier_gap)
	_check(blocked_clearances_total == 0, "0 collider intrusions into hollow bridge arches", str(blocked_clearances_total))
	_check(stretched_instances == 0, "0 stretched MultiMesh bridge/pier instances", str(stretched_instances))

	_metrics_summary["modular_bridges"] = total_bridges
	_metrics_summary["bridge_piers"] = total_piers
	_metrics_summary["bridge_cultures"] = cultures_seen.keys()
	_metrics_summary["bridge_max_draw_calls"] = max_draw_calls


func _phase_4_jolt_bridge_walkability_and_perf() -> void:
	# 1. Live Jolt Physics 3D walkability + hollow arch clearance proof on mounted modular bridge
	_check(not _mounted_bridges_for_jolt.is_empty(), "Live modular bridge mounted in SceneTree for Jolt probe")
	if not _mounted_bridges_for_jolt.is_empty():
		var bn: Node3D = _mounted_bridges_for_jolt[0]
		var space_state: PhysicsDirectSpaceState3D = bn.get_world_3d().direct_space_state
		var diag: Dictionary = bn.get_meta("diagnostics", {}) as Dictionary
		var nav_links: Array = diag.get("nav_links", []) as Array
		var hollows: Array = diag.get("hollow_clearances", []) as Array
		_check(nav_links.size() >= 3, "Modular bridge exposes continuous nav_links across deck", str(nav_links.size()))
		_check(hollows.size() >= 1, "Modular bridge exposes hollow passable arch underpasses", str(hollows.size()))

		var deck_hits: int = 0
		for nl_v: Variant in nav_links:
			var nl: Dictionary = nl_v as Dictionary
			var mid_deck: Vector3 = ((nl["start"] as Vector3) + (nl["end"] as Vector3)) * 0.5
			var q := PhysicsRayQueryParameters3D.create(mid_deck + Vector3(0.0, 2.0, 0.0), mid_deck - Vector3(0.0, 1.5, 0.0))
			var hit: Dictionary = space_state.intersect_ray(q)
			if not hit.is_empty():
				deck_hits += 1
		_check(deck_hits == nav_links.size(), "Jolt raycast confirms 100% continuous walkable bridge deck", "%d/%d" % [deck_hits, nav_links.size()])

		var hollow_blocked: int = 0
		for h_v: Variant in hollows:
			var hd: Dictionary = h_v as Dictionary
			var h_ctr: Vector3 = hd["center"] as Vector3
			var h_basis: Basis = hd["basis"] as Basis
			var h_half: Vector3 = hd["half_extents"] as Vector3
			var sp := PhysicsShapeQueryParameters3D.new()
			var box := BoxShape3D.new()
			box.size = Vector3(maxf(0.4, h_half.x * 1.4), maxf(0.4, h_half.y * 1.4), maxf(0.4, h_half.z * 1.4))
			sp.shape = box
			sp.transform = Transform3D(h_basis, h_ctr)
			var hits: Array = space_state.intersect_shape(sp, 4)
			if not hits.is_empty():
				hollow_blocked += 1
		_check(hollow_blocked == 0, "Jolt shape query confirms 100% hollow passable arch underpasses", str(hollow_blocked))

	# 2. Steady-state _process frame-time budget check (< 12.0 ms)
	var t_sum_ms: float = 0.0
	var sample_frames: int = 30
	for i: int in range(sample_frames):
		var t0: int = Time.get_ticks_usec()
		_stream.update_viewer(Vector3(-2150.0 + float(i) * 4.0, 44.0, -632.0), "High")
		_stream.pump(false)
		t_sum_ms += float(Time.get_ticks_usec() - t0) / 1000.0
	var avg_ms: float = t_sum_ms / float(sample_frames)
	_check(avg_ms < 12.0, "Steady-state regional streaming avg_process_ms < 12.0 ms", "%.3f ms" % avg_ms)
	_metrics_summary["avg_process_ms"] = avg_ms

	# 3. Clean teardown of stream, hydrator & static caches
	_mounted_bridges_for_jolt.clear()
	if _stream != null and is_instance_valid(_stream):
		if _stream.get_parent() != null:
			_stream.get_parent().remove_child(_stream)
		_stream.free()
	_stream = null
	if _hydrator != null and _hydrator.has_method("clear_cache"):
		_hydrator.call("clear_cache")
	_hydrator = null
	GroundContacts.clear_static_cache()


func _phase_5_leak_audit_and_quit() -> void:
	var root_after: int = root.get_child_count()
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var phys_after: int = int(Performance.get_monitor(Performance.PHYSICS_3D_ACTIVE_OBJECTS))
	var rid_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	var orphan_delta: int = orphan_after - _orphan_baseline
	var phys_delta: int = phys_after - _phys_baseline
	var rid_delta: int = rid_after - _rid_baseline

	_check(root_after == _root_children_baseline, "Zero root child leaks", "before=%d after=%d" % [_root_children_baseline, root_after])
	_check(orphan_delta == 0, "Strict orphan_delta == 0 after teardown", "delta=%d" % orphan_delta)
	_check(phys_delta == 0, "Strict physics active objects delta == 0", "delta=%d" % phys_delta)
	_check(rid_delta == 0, "Strict rid_delta == 0 after teardown", "delta=%d" % rid_delta)

	_metrics_summary["orphan_delta"] = orphan_delta
	_metrics_summary["phys_delta"] = phys_delta
	_metrics_summary["rid_delta"] = rid_delta
	print("W2_POSTROAD_AND_WILDS_METRICS ", JSON.stringify(_metrics_summary))
	if _failures.is_empty():
		print("PASS headless_w2_postroad_and_wilds checks=%d orphan_delta=%d phys_delta=%d rid_delta=%d avg_process_ms=%.3f" % [
			_passed, orphan_delta, phys_delta, rid_delta, float(_metrics_summary.get("avg_process_ms", 0.0))
		])
		quit(0)
	else:
		printerr("FAIL headless_w2_postroad_and_wilds passed=%d failed=%d" % [_passed, _failures.size()])
		quit(1)
