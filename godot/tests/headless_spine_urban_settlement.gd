extends SceneTree

## Headless Verification Suite for WP-URBAN-SETTLEMENT-V2:
##   1. Zero Road-vs-Circular-Plaza Penetration (`plaza_acropolis_colonnade`, r=16m + all plazas)
##      + tangent-flared throat fillets + human-scale carriageway width tightening.
##   2. Oriented Walled Parcels / Compounds ("小区" residential compounds, sanctuary precincts,
##      market blocks) aligned strictly within <= 5 deg of fronting road tangents, zero road/plaza
##      overlap, tight MultiMesh draw-call budgets.
##   3. Spec-First Scale-Matched Procedural Settlements (`town_caravan_crossing` spawns 0 buildings
##      taller than 10.5m, replacing 14.25m citadel watchtower with rural village hall <= 9.5m)
##      + bounded `CampLair` monster/bandit ring enclosures (<= 6.5m).
##   4. Zone-Aware Botanical Intention Mask (`SeedFloraPolicy.botanical_density_multiplier`)
##      differentiating active roadways/plazas (0.0), urban courtyard parks (>0.3),
##      village fringes, and wilderness across biomes + EcotoneLayout & CityDresser wiring.
##   5. Zero orphan node leaks (`orphan_delta == 0`).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_spine_urban_settlement.gd

const Loader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const HydratorScript = preload("res://scripts/v5_capital_masterplan_hydrator.gd")
const StreetRelief = preload("res://scripts/v6_street_relief_builder.gd")
const TerracePlan = preload("res://scripts/seed_terrace_plan.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const EcotoneLayout = preload("res://scripts/seed_ecotone_layout.gd")
const CityDresser = preload("res://scripts/seed_city_dresser.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")

const TOWN_BUILDING_ROLES: Array[String] = [
	"civic", "market", "housing", "watch", "trade", "stable", "farmhouse",
]

var _checks: int = 0
var _errors: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, msg: String) -> void:
	_checks += 1
	if not ok:
		_errors += 1
		_failures.append(msg)
		push_error("URBAN_SETTLEMENT_V2 FAIL: " + msg)


static func _collect_mesh_instances(node: Node) -> Array[MeshInstance3D]:
	var out: Array[MeshInstance3D] = []
	if node == null:
		return out
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			out.append(cur as MeshInstance3D)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "must execute in headless mode only")
	await process_frame

	var base_orphans: int = Node.get_orphan_node_ids().size()

	# =========================================================================
	# 1. Road-vs-Circular-Plaza Clipping & Human-Scale Cross-Section Audit
	# =========================================================================
	var mp: Dictionary = Loader.load_masterplan(Loader.DEFAULT_GREYHARBOR_REL_PATH)
	_check(not mp.is_empty(), "loaded Greyharbor masterplan")

	# Verify human-scale carriageway tightening preserves total width (`f_out`) while widening sidewalks
	var sample_road: Dictionary = {
		"id": "road_rampart_to_acropolis_ascent",
		"kind": "rampart_approach",
		"isCeremonialAxis": true,
	}
	var sample_cs: Dictionary = {
		"carriagewayWidthM": 9.6,
		"gutterWidthM": 0.4,
		"curbWidthM": 0.3,
		"sidewalkWidthM": 1.5,
		"frontageApronWidthM": 0.0,
	}
	var hs: Dictionary = StreetRelief.resolve_human_scale_cross_section(sample_road, sample_cs)
	_check(float(hs["cw"]) <= 6.81 and float(hs["cw"]) >= 5.5,
		"ceremonial 9.6m carriageway tightened to human-scale <= 6.8m (got %.2fm)" % float(hs["cw"]))
	_check(float(hs["sw"]) > 1.5 + 1.0,
		"freed carriageway width widens raised pedestrian sidewalk (got %.2fm)" % float(hs["sw"]))
	_check(absf(float(hs["f_out"]) - 7.0) < 0.001,
		"total road half-width f_out preserved at 7.00m (got %.3fm)" % float(hs["f_out"]))

	# Hydrate Greyharbor and inspect EVERY road & road-relief vertex against plaza_acropolis_colonnade (r=16m)
	var hydrator: RefCounted = HydratorScript.new()
	var res: Dictionary = hydrator.call("hydrate_masterplan", mp, {
		"with_collision": false,
		"with_lighting": false,
		"with_fixture_lights": false,
		"with_horizon": false,
		"with_atmosphere_v2": false,
	}) as Dictionary
	_check(bool(res.get("ok", false)), "Greyharbor hydrate_masterplan ok=true")
	var scene_root: Node3D = res.get("root", null) as Node3D
	_check(scene_root != null, "Greyharbor scene_root valid")

	var acropolis_center := Vector3(344.0, 136.0, -1086.0)
	var acropolis_r: float = 16.0
	var plazas: Array = mp.get("plazas", []) as Array
	var acropolis_intrusions: int = 0
	var any_plaza_intrusions: int = 0
	var max_pen_m: float = 0.0
	var road_mesh_cnt: int = 0
	var clipped_quads_total: int = 0
	var throat_fillets_total: int = 0
	var oriented_comps: Array = []

	if scene_root != null:
		root.add_child(scene_root)
		await process_frame

		var roads_node: Node = scene_root.get_node_or_null("Roads")
		_check(roads_node != null, "Greyharbor Roads subtree mounted")
		if roads_node != null:
			for mi: MeshInstance3D in _collect_mesh_instances(roads_node):
				if mi.mesh == null:
					continue
				road_mesh_cnt += 1
				var rm: Variant = mi.get_meta("street_relief_metrics", {})
				if rm is Dictionary and not str(mi.name).begins_with("RoadRelief_"):
					clipped_quads_total += int((rm as Dictionary).get("plaza_clipped_quads", 0))
					throat_fillets_total += int((rm as Dictionary).get("plaza_throat_fillets", 0))
				var xform: Transform3D = mi.global_transform
				for si: int in range(mi.mesh.get_surface_count()):
					var arrs: Array = mi.mesh.surface_get_arrays(si)
					var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
					for lv: Vector3 in verts:
						var wv: Vector3 = xform * lv
						if absf(wv.y - acropolis_center.y) <= 2.2:
							var da: float = Vector2(wv.x - acropolis_center.x, wv.z - acropolis_center.z).length()
							if da < acropolis_r - 0.002:
								acropolis_intrusions += 1
								max_pen_m = maxf(max_pen_m, acropolis_r - da)
						for pl_raw: Variant in plazas:
							if not (pl_raw is Dictionary):
								continue
							var pl: Dictionary = pl_raw as Dictionary
							var pc_a: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
							var pc := Vector3(float(pc_a[0]), float(pc_a[1]), float(pc_a[2]))
							var pr: float = float(pl.get("outerRadiusM", 14.0))
							if absf(wv.y - pc.y) <= 2.2:
								var dp: float = Vector2(wv.x - pc.x, wv.z - pc.z).length()
								if dp < pr - 0.002:
									any_plaza_intrusions += 1
									max_pen_m = maxf(max_pen_m, pr - dp)

		_check(road_mesh_cnt > 0, "audited road & relief meshes (%d)" % road_mesh_cnt)
		_check(acropolis_intrusions == 0,
			"ZERO clipped road vertices inside plaza_acropolis_colonnade r=16m (got %d, max_pen=%.3fm)" % [acropolis_intrusions, max_pen_m])
		_check(any_plaza_intrusions == 0,
			"ZERO road vertices inside ANY Greyharbor circular plaza (got %d, max_pen=%.3fm)" % [any_plaza_intrusions, max_pen_m])
		_check(clipped_quads_total > 0,
			"road-plaza clipper actively clipped overlapping road bands (clipped_quads=%d)" % clipped_quads_total)
		_check(throat_fillets_total >= 3,
			"smooth tangent-flared throat fillets emitted for acropolis plaza entries (fillets=%d)" % throat_fillets_total)

		# =========================================================================
		# 2. Oriented Walled Parcels / Compounds ("小区" & Sanctuary Precincts)
		# =========================================================================
		var comp_summary: Dictionary = res.get("precinct_compounds", {}) as Dictionary
		var inf_summary: Dictionary = res.get("terrace_infill", {}) as Dictionary
		_check(int(comp_summary.get("multimesh_batches", 99)) <= 4,
			"PrecinctCompounds MultiMesh batches <= 4 (got %d)" % int(comp_summary.get("multimesh_batches", 99)))
		_check(int(inf_summary.get("multimesh_batches", 99)) <= 8,
			"TerraceInfill MultiMesh batches <= 8 (got %d)" % int(inf_summary.get("multimesh_batches", 99)))

		oriented_comps = inf_summary.get("oriented_compounds", []) as Array
		_check(oriented_comps.size() >= 2,
			"Greyharbor mounts >= 2 oriented walled compounds (got %d)" % oriented_comps.size())
		var has_acropolis_compound: bool = false
		var max_comp_ang_err: float = 0.0
		for oc_v: Variant in oriented_comps:
			var oc: Dictionary = oc_v as Dictionary
			var dist_id: String = str(oc.get("district_id", ""))
			if dist_id.contains("acropolis") or str(oc.get("tier_class", "")) == "citadel":
				has_acropolis_compound = true
			max_comp_ang_err = maxf(max_comp_ang_err, float(oc.get("max_angle_error_deg", 99.0)))
			_check((oc.get("enclosure_bounds_xz", []) as Array).size() == 4,
				"compound %s carries 4-corner walled enclosure bounds" % str(oc.get("compound_id", "")))
			_check(int(oc.get("wall_count", 0)) >= 4,
				"compound %s builds >= 4 enclosure walls/piers (got %d)" % [str(oc.get("compound_id", "")), int(oc.get("wall_count", 0))])
			_check(int(oc.get("wing_count", 0)) >= 1,
				"compound %s builds >= 1 inward-facing building wing (got %d)" % [str(oc.get("compound_id", "")), int(oc.get("wing_count", 0))])
		_check(has_acropolis_compound, "Greyharbor acropolis/citadel terrace mounts oriented walled compound(s)")
		_check(max_comp_ang_err <= 5.0,
			"all Greyharbor oriented compounds align within <= 5.0 deg of fronting road tangent (max=%.2f deg)" % max_comp_ang_err)

		# Teardown Greyharbor cleanly before synthetic checks
		hydrator.call("cleanup")
		await process_frame

	# Direct oblique-road compound alignment & zero-overlap proof (mimicking -32 deg acropolis causeway!)
	var oblique_a := Vector3(360.0, 136.0, -1086.0)
	var oblique_b := Vector3(440.0, 136.0, -1136.0)
	var oblique_tan := Vector2(oblique_b.x - oblique_a.x, oblique_b.z - oblique_a.z).normalized()
	var synth_bands: Array = [
		{
			"id": "acropolis_east_terrace",
			"district_id": "acropolis_citadel",
			"tier_class": "citadel",
			"y": 136.0,
			"bounds_xz": [360.0, -1190.0, 500.0, -1040.0],
		},
		{
			"id": "artisan_residential_terrace",
			"district_id": "artisan_guild_terrace",
			"tier_class": "artisan",
			"y": 42.0,
			"bounds_xz": [120.0, -760.0, 260.0, -640.0],
		},
	]
	var synth_occ: Array = [
		{"kind": "road_segment", "road_id": "oblique_causeway", "a": oblique_a, "b": oblique_b, "half_width_m": 4.2},
		{"kind": "road_segment", "road_id": "artisan_diag", "a": Vector3(120.0, 42.0, -700.0), "b": Vector3(260.0, 42.0, -660.0), "half_width_m": 3.8},
		{"kind": "plaza_ring", "centerXYZ": [344.0, 136.0, -1086.0], "outerRadiusM": 16.0},
	]
	var synth_res := PackedStringArray([
		"sw_conn_highcity_colonnade_link",
		"c7_town_housing_cottage_t1",
		"c10_urb_stone_step_planter_pair",
		"c9_exh_carved_compass_fountain",
		"c10_urb_twinarm_iron_lamppost",
		"c10_urb_stoneslab_alley_bench",
	])
	var synth_comps: Array[Dictionary] = TerracePlan.plan_oriented_compounds(
		synth_bands, synth_occ, synth_res, TerracePlan.ARCHETYPE_MARITIME, 20261221
	)
	_check(synth_comps.size() >= 2, "plan_oriented_compounds generates >= 2 oblique-aligned compounds (got %d)" % synth_comps.size())
	var saw_sanctuary: bool = false
	var saw_residential: bool = false
	var synth_overlaps: int = 0
	var synth_max_ang: float = 0.0
	for sc: Dictionary in synth_comps:
		var ctype: String = str(sc.get("compound_type", ""))
		if ctype == "sanctuary_precinct":
			saw_sanctuary = true
		elif ctype == "residential_compound":
			saw_residential = true
		var rtan_a: Array = sc.get("road_tangent_xz", [1.0, 0.0]) as Array
		var rtan := Vector2(float(rtan_a[0]), float(rtan_a[1]))
		var comp_err: float = TerracePlan.angular_orthogonal_error_deg(float(sc.get("yaw_rad", 0.0)), rtan)
		synth_max_ang = maxf(synth_max_ang, comp_err)
		for pl_v: Variant in (sc.get("placements", []) as Array):
			var pl_d: Dictionary = pl_v as Dictionary
			var xf: Transform3D = pl_d["xform"] as Transform3D
			var pt2 := Vector2(xf.origin.x, xf.origin.z)
			var p_err: float = TerracePlan.angular_orthogonal_error_deg(float(pl_d.get("yaw_rad", 0.0)), rtan)
			synth_max_ang = maxf(synth_max_ang, p_err)
			if absf(xf.origin.y - 136.0) <= 2.5:
				if pt2.distance_to(Vector2(344.0, -1086.0)) < 16.5:
					synth_overlaps += 1
				var d_rd: float = sqrt(TerracePlan._point_dist_to_segment_sq(pt2, Vector2(oblique_a.x, oblique_a.z), Vector2(oblique_b.x, oblique_b.z)))
				if d_rd < 4.5:
					synth_overlaps += 1
	_check(saw_sanctuary and saw_residential,
		"plan_oriented_compounds generates both sanctuary_precinct and residential_compound (sanctuary=%s, res=%s)" % [str(saw_sanctuary), str(saw_residential)])
	_check(synth_max_ang <= 5.0,
		"every oblique compound & wing aligns within <= 5.0 deg of fronting road tangent (max=%.2f deg)" % synth_max_ang)
	_check(synth_overlaps == 0,
		"zero oblique compound placements intrude into roads or circular plazas (got %d)" % synth_overlaps)
	_check(TerracePlan.angular_orthogonal_error_deg(atan2(oblique_tan.x, oblique_tan.y) + PI * 0.5, oblique_tan) < 0.01,
		"angular_orthogonal_error_deg verifies exact perpendicular alignment on -32 deg road")

	# =========================================================================
	# 3. Spec-First Scale-Matched Settlements (`town_caravan_crossing`) + CampLair
	# =========================================================================
	var atlas: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/world_atlas_v1.json")) as Dictionary
	var caravan_site: Dictionary = {}
	for s_v: Variant in (atlas.get("sites", []) as Array):
		if s_v is Dictionary and str((s_v as Dictionary).get("id", "")) == "town_caravan_crossing":
			caravan_site = s_v as Dictionary
			break
	_check(not caravan_site.is_empty(), "located town_caravan_crossing in world_atlas_v1.json")

	var caravan_plan: Dictionary = WildernessPlan.settlement_plan(caravan_site, [], 20261221, true, {})
	var caravan_lots: Array = caravan_plan.get("lots", []) as Array
	var caravan_spec: Dictionary = caravan_plan.get("scale_spec", {}) as Dictionary
	_check(caravan_spec.get("scale_tier", &"") == &"village",
		"town_caravan_crossing resolves to village scale_spec (got %s)" % str(caravan_spec.get("scale_tier", &"")))

	var bld_count: int = 0
	var tall_buildings: int = 0
	var max_caravan_h: float = 0.0
	var watch_entry: String = ""
	var watch_h: float = 0.0
	for lot_v: Variant in caravan_lots:
		if not (lot_v is Dictionary):
			continue
		var lot: Dictionary = lot_v as Dictionary
		var role: String = str(lot.get("role", ""))
		if role in TOWN_BUILDING_ROLES:
			bld_count += 1
			var eid: String = str(lot.get("entry", ""))
			var h: float = WildernessPlan.asset_height_m(eid)
			max_caravan_h = maxf(max_caravan_h, h)
			if h > 10.5 or eid == "c9_blp_renewed_stone_watchtower":
				tall_buildings += 1
			if role == "watch":
				watch_entry = eid
				watch_h = h
	_check(bld_count == 9, "town_caravan_crossing preserves exact 9 buildings (got %d)" % bld_count)
	_check(tall_buildings == 0,
		"town_caravan_crossing spawns ZERO buildings > 10.5m and NO 14.25m watchtower (tall=%d, max_h=%.2fm)" % [tall_buildings, max_caravan_h])
	_check(watch_entry != "c9_blp_renewed_stone_watchtower" and watch_h > 0.0 and watch_h <= 9.5,
		"town_caravan_crossing watch lot uses rural hall/inn <= 9.5m (entry=%s, h=%.2fm)" % [watch_entry, watch_h])

	# Verify Hamlet tier enforces <= 8.5m
	var hamlet_resolved: String = WildernessPlan.resolve_scale_matched_building(
		"c9_blp_renewed_stone_watchtower", "watch", &"hamlet", "wildflower_meadow"
	)
	_check(WildernessPlan.asset_height_m(hamlet_resolved) <= 8.5,
		"hamlet scale filter caps watch building <= 8.5m (got %s @ %.2fm)" % [hamlet_resolved, WildernessPlan.asset_height_m(hamlet_resolved)])

	# Verify CampLair monster/bandit spec generates bounded lair enclosures <= 6.5m
	var lair: Dictionary = WildernessPlan.camp_lair_plan(Vector2(240.0, -320.0), 34.0, "whispering_forest", 20261221, 0.4)
	var lair_spec: Dictionary = lair.get("scale_spec", {}) as Dictionary
	var lair_bounds: Array = lair.get("enclosure_bounds", []) as Array
	var lair_lots: Array = lair.get("lots", []) as Array
	_check(lair_spec.get("scale_tier", &"") == &"camp_lair" and float(lair_spec.get("max_building_height_m", 99.0)) <= 6.5,
		"CampLair spec caps structure height <= 6.5m")
	_check(lair_bounds.size() >= 6, "CampLair generates bounded polygonal enclosure (verts=%d)" % lair_bounds.size())
	var lair_over_h: int = 0
	var lair_has_hearth: bool = false
	var lair_has_palisade: bool = false
	for ll_v: Variant in lair_lots:
		var ll: Dictionary = ll_v as Dictionary
		var lrole: String = str(ll.get("role", ""))
		if lrole == "lair_hearth":
			lair_has_hearth = true
		elif lrole == "lair_palisade":
			lair_has_palisade = true
		var lh: float = WildernessPlan.asset_height_m(str(ll.get("entry", "")))
		if lh > 6.5:
			lair_over_h += 1
	_check(lair_has_hearth and lair_has_palisade and lair_over_h == 0,
		"CampLair builds central hearth + perimeter palisade ring with zero structures > 6.5m")

	# =========================================================================
	# 4. Zone-Aware Botanical Intention Mask (`SeedFloraPolicy` + Consumers)
	# =========================================================================
	for bio: StringName in [&"whispering_forest", &"wildflower_meadow", &"terracotta_canyon", &"basalt_gorge"]:
		_check(FloraPolicy.botanical_density_multiplier(&"active_roadway", bio, &"canopy") == 0.0,
			"active_roadway canopy multiplier == 0.0 in %s" % String(bio))
		_check(FloraPolicy.botanical_density_multiplier(&"market_plaza", bio, &"wild_weeds") == 0.0,
			"market_plaza wild_weeds multiplier == 0.0 in %s" % String(bio))
		var park_canopy: float = FloraPolicy.botanical_density_multiplier(&"urban_courtyard_park", bio, &"canopy")
		var park_under: float = FloraPolicy.botanical_density_multiplier(&"urban_courtyard_park", bio, &"understory")
		var park_weeds: float = FloraPolicy.botanical_density_multiplier(&"urban_courtyard_park", bio, &"wild_weeds")
		_check(park_canopy > 0.30 and park_under > 0.35 and park_weeds <= 0.05,
			"urban_courtyard_park curated ornamental mask in %s (canopy=%.2f under=%.2f weeds=%.2f)" % [String(bio), park_canopy, park_under, park_weeds])

	var sanc_canopy: float = FloraPolicy.botanical_density_multiplier(&"sanctuary_garden", &"whispering_forest", &"canopy")
	var fringe_meadow: float = FloraPolicy.botanical_density_multiplier(&"village_fringe_ruin", &"wildflower_meadow", &"understory")
	var wild_forest: float = FloraPolicy.botanical_density_multiplier(&"wilderness_core", &"whispering_forest", &"canopy")
	var wild_arid: float = FloraPolicy.botanical_density_multiplier(&"wilderness_core", &"terracotta_canyon", &"canopy")
	var wild_volc: float = FloraPolicy.botanical_density_multiplier(&"wilderness_core", &"basalt_gorge", &"canopy")
	_check(sanc_canopy > 0.35, "sanctuary_garden canopy > 0.35 (got %.2f)" % sanc_canopy)
	_check(fringe_meadow >= 0.55 and fringe_meadow <= 0.75, "village_fringe_ruin transitional density ~0.65 (got %.2f)" % fringe_meadow)
	_check(is_equal_approx(wild_forest, 1.0) and is_equal_approx(wild_arid, 0.35) and is_equal_approx(wild_volc, 0.35),
		"wilderness_core biome scaling: lush=%.2f arid=%.2f volcanic=%.2f" % [wild_forest, wild_arid, wild_volc])

	# Verify EcotoneLayout & CityDresser wiring respects the botanical intention mask
	var eco_layout := EcotoneLayout.new()
	eco_layout.configure(atlas, 20261221, Callable())
	var w_forest := PackedFloat32Array([0.0, 1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0])
	var d_road: float = eco_layout.density_for_niche(Vector2(200.0, -400.0), &"canopy", w_forest, 10.0, &"active_roadway")
	var d_park: float = eco_layout.density_for_niche(Vector2(200.0, -400.0), &"canopy", w_forest, 10.0, &"urban_courtyard_park")
	var d_wild: float = eco_layout.density_for_niche(Vector2(200.0, -400.0), &"canopy", w_forest, 300.0, &"wilderness_core")
	_check(d_road == 0.0 and d_park > 0.0 and d_wild > d_park,
		"EcotoneLayout.density_for_niche differentiates roadway=%.3f < park=%.3f < wilderness=%.3f" % [d_road, d_park, d_wild])

	var verge_segs: Array = [{"a": Vector2(0.0, 0.0), "b": Vector2(60.0, 0.0), "width_m": 8.0}]
	var verge_roadway: Array[Dictionary] = CityDresser.plan_urban_road_verge_clusters(
		verge_segs, &"coastal_bay", &"evergreen_temperate", 20261221, &"active_roadway"
	)
	var verge_park: Array[Dictionary] = CityDresser.plan_urban_road_verge_clusters(
		verge_segs, &"coastal_bay", &"evergreen_temperate", 20261221, &"urban_courtyard_park"
	)
	var road_flora_n: int = 0
	for item: Dictionary in verge_roadway:
		if str(item.get("role", "")) in ["urban_verge_tree", "urban_verge_hedge"]:
			road_flora_n += 1
	var park_flora_n: int = 0
	for item: Dictionary in verge_park:
		if str(item.get("role", "")) in ["urban_verge_tree", "urban_verge_hedge"]:
			park_flora_n += 1
	_check(road_flora_n == 0 and park_flora_n > 0,
		"CityDresser road-verge flora suppressed on active_roadway (%d) and active in urban_courtyard_park (%d)" % [road_flora_n, park_flora_n])

	# =========================================================================
	# 5. Clean Teardown & Zero Orphan Nodes
	# =========================================================================
	PlazaRuntime.clear_static_cache()
	EcotoneLayout.clear_static_cache()
	hydrator = null
	await process_frame
	await process_frame

	var orphan_delta: int = Node.get_orphan_node_ids().size() - base_orphans
	_check(orphan_delta == 0, "zero orphan nodes leaked on teardown (delta=%d)" % orphan_delta)

	print("SPINE_URBAN_SETTLEMENT_V2 acropolis_intrusions=%d any_plaza_intrusions=%d clipped_quads=%d throat_fillets=%d oriented_compounds=%d caravan_max_h=%.2fm checks=%d failures=%d orphan_delta=%d" % [
		acropolis_intrusions,
		any_plaza_intrusions,
		clipped_quads_total,
		throat_fillets_total,
		oriented_comps.size(),
		max_caravan_h,
		_checks,
		_errors,
		orphan_delta,
	])
	quit(1 if _errors > 0 else 0)
