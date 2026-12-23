extends SceneTree

## Comprehensive strictly-headless acceptance suite for WP-PROP-03:
##   1. Real production `prop_placement_rules.json` (14 archetypes, 13 templates) +
##      `prop_surface_index.json` (full registry ID set) loaded via live `SeedPropPlacementNode`.
##   2. All 14 room archetypes solve & mount with 0 OBB overlaps, 0 doorway/window-cone/A*
##      reachability violations, 0 Layer 3 surface overhangs/overlaps, 0 dry-fluid violations,
##      0 box placeholders, and 0 double-chair spawns on `integrated_seating` tables.
##   3. Non-enterable `Shell` building refusal (`0` interior placements).
##   4. Exterior districts (Zones A..F) & wilderness chunk (Zone W) solve, snap via batched
##      `query_bearing_v7` (`<= 10 mm` gap, steep cliff slope rejected), enforce 0 carriageway
##      and 0 harbor haul-lane blocks, batch into strictly `<= 5` static draw calls/district
##      (<= 4 MultiMeshInstance3D + 1 merged StaticDistrictClutterMesh), and enforce
##      `cast_shadow = OFF` beyond `25.0 m` on small props (`max(bounds) < 1.5 m`).
##   5. Interior hydration hysteresis (`40 m` dormant -> `20 m` hydrated -> `31 m` stays
##      hydrated -> `38 m` dehydrated with 0 orphans & 0 lost RoomStream item UIDs).
##   6. Bit-exact `layout_digest_sha256` invariance across `Low / Medium / High / Ultra`
##      tiers AND F5/F9 JSON snapshot export/import round-trips.
##   7. Opt-in `SeedCityDresser` + `RoomStream` hooks verified with `orphan_delta = 0`.

const CANONICAL_14_ARCHETYPES: Array[String] = [
	"tavern_inn",
	"blacksmith_forge",
	"alchemist_apothecary",
	"library_study",
	"noble_hall",
	"peasant_home",
	"kitchen_bakery",
	"shop_market_interior",
	"temple_shrine",
	"guardhouse_barracks",
	"warehouse_cellar",
	"bathhouse_courtyard",
	"guild_hall",
	"harbor_customs_dock",
]

const INTEGRATED_SEATING_IDS: Dictionary = {
	"c10_urb_cobbler_repair_kitbox": true,
	"c3_it_furn_ironbound_pine_feast_bench_table": true,
	"c3_sk_furn_madder_carpet_low_feast_table": true,
	"c6_home_net_drying_rack": true,
	"c6_home_patio_tea_table": true,
	"c8_str_cobbler_tinker_rig": true,
	"c9_exh_parasol_cafe_table_set": true,
}

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_suite()
	if _failures.is_empty():
		print("PASS headless_prop_placement_acceptance %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_prop_placement_acceptance: " + f)
		quit(1)
	return false


func _make_rect_verts(cx: float, cz: float, hx: float, hz: float) -> Array:
	return [
		{"x": cx - hx, "z": cz - hz},
		{"x": cx + hx, "z": cz - hz},
		{"x": cx + hx, "z": cz + hz},
		{"x": cx - hx, "z": cz + hz},
	]


func _make_room_request(
	archetype_id: String,
	world_seed: int,
	hx: float = 5.5,
	hz: float = 4.5,
	building_id: String = "",
	room_id: String = ""
) -> Dictionary:
	var bid: String = building_id if not building_id.is_empty() else "bldg_%s" % archetype_id
	var rid: String = room_id if not room_id.is_empty() else "room_%s" % archetype_id
	return {
		"world_seed": world_seed,
		"site_revision": 7,
		"building_id": bid,
		"building_stratum": "Enterable",
		"room": {
			"room_id": rid,
			"floor_id": 0,
			"kind": archetype_id,
			"vertices": _make_rect_verts(0.0, 0.0, hx, hz),
			"work_surfaces": [],
		},
		"all_rooms": [],
		"floor_slab": {
			"floor_id": 0,
			"elevation_m": 0.25,
			"ceiling_m": 3.3,
			"thickness_m": 0.2,
		},
		"openings": [
			{
				"id": "door_south",
				"kind": "Door",
				"floor_id": 0,
				"room_a": rid,
				"room_b": null,
				"is_entrance": true,
				"center": {"x": 0.0, "z": hz},
				"width_m": 1.25,
				"height_m": 2.2,
				"clear_samples": 4,
				"total_samples": 4,
				"infill": null,
				"has_glass_pane": false,
				"swing_inward": true,
			},
			{
				"id": "win_north",
				"kind": "Window",
				"floor_id": 0,
				"room_a": rid,
				"room_b": null,
				"is_entrance": false,
				"center": {"x": 0.0, "z": -hz},
				"width_m": 1.4,
				"height_m": 1.2,
				"clear_samples": 4,
				"total_samples": 4,
				"infill": "Glass",
				"has_glass_pane": false,
				"swing_inward": false,
			},
		],
		"stairs": [],
		"obstacles": [],
		"archetype_hint": archetype_id,
		"prefer_baked": true,
	}


func _make_multi_room_building_request(building_id: String, stratum: String, world_seed: int) -> Dictionary:
	return {
		"world_seed": world_seed,
		"site_revision": 7,
		"building_id": building_id,
		"building_stratum": stratum,
		"part_graph": {
			"floors": {
				"Measured": [
					{
						"floor_id": 0,
						"elevation_m": 0.25,
						"ceiling_m": 3.4,
						"thickness_m": 0.2,
					}
				]
			},
			"rooms": [
				{
					"room_id": "hall_ground",
					"floor_id": 0,
					"kind": "tavern_inn",
					"vertices": _make_rect_verts(-5.5, 0.0, 5.5, 4.5),
					"work_surfaces": [],
				},
				{
					"room_id": "kitchen_rear",
					"floor_id": 0,
					"kind": "kitchen_bakery",
					"vertices": _make_rect_verts(5.0, 0.0, 5.0, 4.5),
					"work_surfaces": [],
				},
			],
			"openings": [
				{
					"id": "door_entry_south",
					"kind": "Door",
					"floor_id": 0,
					"room_a": "hall_ground",
					"room_b": null,
					"is_entrance": true,
					"center": {"x": -5.5, "z": 4.5},
					"width_m": 1.3,
					"height_m": 2.2,
					"clear_samples": 4,
					"total_samples": 4,
					"infill": null,
					"has_glass_pane": false,
					"swing_inward": true,
				},
				{
					"id": "door_hall_to_kitchen",
					"kind": "Door",
					"floor_id": 0,
					"room_a": "hall_ground",
					"room_b": "kitchen_rear",
					"is_entrance": false,
					"center": {"x": 0.0, "z": 0.0},
					"width_m": 1.15,
					"height_m": 2.1,
					"clear_samples": 4,
					"total_samples": 4,
					"infill": null,
					"has_glass_pane": false,
					"swing_inward": true,
				},
				{
					"id": "win_hall_north",
					"kind": "Window",
					"floor_id": 0,
					"room_a": "hall_ground",
					"room_b": null,
					"is_entrance": false,
					"center": {"x": -5.5, "z": -4.5},
					"width_m": 1.4,
					"height_m": 1.2,
					"clear_samples": 4,
					"total_samples": 4,
					"infill": "Glass",
					"has_glass_pane": false,
					"swing_inward": false,
				},
			],
			"stairs": [],
			"obstacles": [],
		},
		"room_archetype_overrides": {
			"hall_ground": "tavern_inn",
			"kitchen_rear": "kitchen_bakery",
		},
		"prefer_baked": true,
	}


func _make_exterior_district_request(
	district_id: String,
	world_seed: int,
	base_x: float,
	base_z: float,
	deck_y: float,
	include_harbor: bool = false
) -> Dictionary:
	var streets: Array = [
		{
			"id": "%s_main_ave" % district_id,
			"pts": [
				[base_x - 36.0, deck_y, base_z],
				[base_x + 36.0, deck_y, base_z],
			],
			"width_m": 7.2,
			"kind": "boulevard",
			"grade": 0.0,
			"layer": 0,
		},
		{
			"id": "%s_side_lane" % district_id,
			"pts": [
				[base_x - 30.0, deck_y, base_z + 24.0],
				[base_x + 30.0, deck_y, base_z + 24.0],
			],
			"width_m": 5.6,
			"kind": "street",
			"grade": 0.0,
			"layer": 0,
		},
	]
	var buildings: Array = [
		{
			"building_id": "%s_tavern_01" % district_id,
			"center_xz": [base_x - 16.0, base_z - 14.0],
			"half_extents_xz": [5.5, 4.5],
			"yaw_rad": 0.0,
			"floor_y_m": deck_y,
			"role": "tavern",
			"exterior_doors": [
				{
					"pos_xz": [base_x - 16.0, base_z - 9.5],
					"width_m": 1.3,
					"outward_normal_xz": [0.0, 1.0],
				}
			],
		},
		{
			"building_id": "%s_smithy_01" % district_id,
			"center_xz": [base_x + 16.0, base_z - 14.0],
			"half_extents_xz": [5.0, 4.0],
			"yaw_rad": 0.0,
			"floor_y_m": deck_y,
			"role": "smithy",
			"exterior_doors": [
				{
					"pos_xz": [base_x + 16.0, base_z - 10.0],
					"width_m": 1.3,
					"outward_normal_xz": [0.0, 1.0],
				}
			],
		},
		{
			"building_id": "%s_shop_01" % district_id,
			"center_xz": [base_x - 16.0, base_z + 12.0],
			"half_extents_xz": [5.0, 4.0],
			"yaw_rad": PI,
			"floor_y_m": deck_y,
			"role": "shop",
			"exterior_doors": [
				{
					"pos_xz": [base_x - 16.0, base_z + 8.0],
					"width_m": 1.2,
					"outward_normal_xz": [0.0, -1.0],
				}
			],
		},
	]
	var plazas: Array = [
		{
			"plaza_id": "%s_civic_plaza" % district_id,
			"center_xz": [base_x, base_z + 52.0],
			"radius_m": 19.0,
			"elevation_y_m": deck_y,
			"incoming_street_angles_rad": [0.0, PI * 0.5, PI, PI * 1.5],
			"tavern_bakery_angles_rad": [PI * 0.25],
		}
	]
	var piers: Array = []
	if include_harbor:
		piers.append({
			"pier_id": "%s_main_quay" % district_id,
			"edge_start_xz": [base_x - 28.0, base_z - 36.0],
			"edge_end_xz": [base_x + 28.0, base_z - 36.0],
			"inland_normal_xz": [0.0, -1.0],
			"deck_depth_m": 12.0,
			"deck_y_m": deck_y,
			"water_level_y_m": deck_y - 2.2,
			"is_industrial": (district_id == "hydro_mill"),
		})

	return {
		"world_seed": world_seed,
		"site_revision": 7,
		"district_id": district_id,
		"chunk_x": 0,
		"chunk_z": 0,
		"streets": streets,
		"buildings": buildings,
		"plazas": plazas,
		"harbor_piers": piers,
		"exclusions": [],
		"prefer_baked": true,
	}


func _make_wilderness_request(world_seed: int) -> Dictionary:
	return {
		"world_seed": world_seed,
		"site_revision": 7,
		"region_id": "wilds_north_01",
		"chunk_x": 12,
		"chunk_z": -9,
		"chunk_size_m": 64.0,
		"biome": "temperate_woodland",
		"trail_polylines": [
			[[640.0, 12.0, -560.0], [700.0, 12.0, -560.0]],
		],
		"trail_forks": [
			[672.0, 12.0, -560.0],
		],
		"mature_tree_trunks": [
			{"id": "oak_01", "pos": [654.0, 12.0, -542.0], "trunk_radius_m": 0.42, "slope_deg": 4.0},
			{"id": "oak_02", "pos": [686.0, 12.0, -540.0], "trunk_radius_m": 0.38, "slope_deg": 5.0},
		],
		"capital_mask_rects": [
			[-500.0, -700.0, 200.0, 200.0],
		],
		"diorama_clearings": [],
		"prefer_baked": true,
	}


func _audit_district_static_draw_calls(dist_root: Node) -> Dictionary:
	var static_root: Node = dist_root.get_node_or_null("StaticBatches")
	if static_root == null:
		return {"draw_calls": 0, "mm_nodes": 0, "merged_nodes": 0, "valid_meshes": true}
	var dc: int = 0
	var mm_nodes: int = 0
	var merged_nodes: int = 0
	var valid_meshes: bool = true
	for ch: Node in static_root.get_children():
		if ch is MultiMeshInstance3D:
			mm_nodes += 1
			var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
			if mmi.multimesh == null or mmi.multimesh.mesh == null or mmi.multimesh.instance_count < 1:
				valid_meshes = false
			else:
				var sc: int = mmi.multimesh.mesh.get_surface_count()
				dc += sc
				if sc != 1:
					valid_meshes = false
		elif ch is MeshInstance3D:
			merged_nodes += 1
			var mi: MeshInstance3D = ch as MeshInstance3D
			if mi.mesh == null or mi.mesh.get_surface_count() != 1:
				valid_meshes = false
			else:
				dc += mi.mesh.get_surface_count()
	return {
		"draw_calls": dc,
		"mm_nodes": mm_nodes,
		"merged_nodes": merged_nodes,
		"valid_meshes": valid_meshes,
	}


func _check_all_small_prop_shadows_off(dist_root: Node) -> Dictionary:
	var small_checked: int = 0
	var small_still_on: int = 0
	var static_root: Node = dist_root.get_node_or_null("StaticBatches")
	if static_root != null:
		for ch: Node in static_root.get_children():
			if ch is GeometryInstance3D and bool(ch.get_meta("is_small_prop", false)):
				small_checked += 1
				if (ch as GeometryInstance3D).cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
					small_still_on += 1
	var inter_root: Node = dist_root.get_node_or_null("InteractiveProps")
	if inter_root != null:
		for ch: Node in inter_root.get_children():
			if bool(ch.get_meta("is_small_prop", false)):
				small_checked += 1
				if _any_geometry_casts_shadow(ch):
					small_still_on += 1
	return {"checked": small_checked, "still_on": small_still_on}


func _any_geometry_casts_shadow(node: Node) -> bool:
	if node is GeometryInstance3D:
		if (node as GeometryInstance3D).cast_shadow != GeometryInstance3D.SHADOW_CASTING_SETTING_OFF:
			return true
	for ch: Node in node.get_children():
		if _any_geometry_casts_shadow(ch):
			return true
	return false


func _count_integrated_seating_double_chairs(placements: Array) -> int:
	var integrated_vignettes: Dictionary = {}
	for p_raw: Variant in placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var eid: String = str(p.get("entry_id", ""))
		var vid: String = str(p.get("vignette_id", ""))
		if not vid.is_empty() and INTEGRATED_SEATING_IDS.has(eid) and str(p.get("layer", "")) == "layer2_vignette_root":
			integrated_vignettes[vid] = eid
	var double_chairs: int = 0
	for p_raw: Variant in placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var vid: String = str(p.get("vignette_id", ""))
		if integrated_vignettes.has(vid) and str(p.get("layer", "")) == "layer2_vignette_child":
			var role_l: String = str(p.get("role", "")).to_lower()
			if role_l.contains("seat") or role_l.contains("chair") or role_l.contains("bench"):
				double_chairs += 1
	return double_chairs


func _check_indexed_clutter(dresser: SeedPropDresser) -> void:
	var quad := ArrayMesh.new()
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array([Vector3.ZERO, Vector3.RIGHT, Vector3.ONE, Vector3.UP])
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array([0, 1, 2, 2, 3, 0])
	for tint: Color in [Color.RED, Color.BLUE]:
		quad.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		var material := StandardMaterial3D.new()
		material.albedo_color = tint
		quad.surface_set_material(quad.get_surface_count() - 1, material)
	var xf := Transform3D(Basis(Vector3.UP, 0.3), Vector3(3, 2, 1))
	var baked := dresser._extract_baked_tris_from_parts([{"mesh": quad, "local_xform": xf}], false)
	var combined := dresser._build_single_surface_mesh_from_tris(baked)
	_check(combined.surface_get_array_len(0) == 8 and combined.surface_get_array_index_len(0) == 12,
		"Indexed props retain shared vertices within each material and keep surface seams")
	_check(baked.indices == PackedInt32Array([0, 1, 2, 2, 3, 0, 4, 5, 6, 6, 7, 4]) and
		baked.cols[0].r > 0.99 and baked.cols[4].b > 0.99, "Material indices and colors survive batching")
	var tail := SurfaceTool.new()
	tail.begin(Mesh.PRIMITIVE_TRIANGLES)
	var placement := Transform3D(Basis.IDENTITY, Vector3(4, 5, 6))
	_check(dresser._append_baked_tris_to_surface_tool(tail, baked, placement) == 4, "Clutter keeps four triangles")
	var faces := tail.commit().get_faces()
	_check(faces.size() == 12 and faces[2].is_equal_approx(placement * (xf * Vector3.ONE)) and
		faces[11].is_equal_approx(placement * xf.origin), "Clutter applies both transforms exactly once")


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. Production Rules & Surface Index Load via SeedPropPlacementNode
	# ------------------------------------------------------------------
	_check(ClassDB.class_exists(&"SeedPropPlacementNode"), "SeedPropPlacementNode GDExtension class registered")

	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var dresser: SeedPropDresser = SeedPropDresser.new()
	dresser.name = "SeedPropDresserAcceptance"
	root.add_child(dresser)

	var cfg: Dictionary = dresser.configure(hydrator, null, "High")
	_check_indexed_clutter(dresser)
	_check(bool(cfg.get("ok", false)), "SeedPropDresser.configure loaded production JSON files (%s)" % str(cfg.get("error", "")))
	_check(bool(cfg.get("rules_loaded_from_json", false)), "rules_loaded_from_json == true")
	_check(bool(cfg.get("index_loaded_from_json", false)), "index_loaded_from_json == true")
	_check(int(cfg.get("archetype_count", 0)) == 14, "prop_placement_rules.json has 14 room archetypes (got %d)" % int(cfg.get("archetype_count", 0)))
	_check(int(cfg.get("template_count", 0)) == 13, "prop_placement_rules.json has 13 vignette templates (got %d)" % int(cfg.get("template_count", 0)))
	var registry: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/full_catalog_registry.json"))
	var surface_index: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://data/prop_surface_index.json"))
	var expected_ids := {}
	for entry: Dictionary in registry.entries:
		expected_ids[entry.id] = true
	_check(expected_ids.size() >= 2902 and expected_ids.size() == registry.entries.size() and
		expected_ids.size() == int(registry.totalEntries), "Full catalog has unique IDs and includes Round 5 additions")
	_check(surface_index.source_registry_sha256 == registry.contentSha256 and
		surface_index.entries.size() == expected_ids.size() and surface_index.entries.has_all(expected_ids.keys()),
		"Surface index matches the registry revision and exact ID set")
	_check(int(cfg.get("surface_entry_count", 0)) == expected_ids.size(), "Native solver loaded every registered surface entry")

	# ------------------------------------------------------------------
	# 2. All 14 Room Archetypes Solve, Mount & Pass All Hard Invariants
	# ------------------------------------------------------------------
	var total_archetype_placements: int = 0
	var total_archetype_mounted: int = 0
	var total_layer3_bound: int = 0
	var total_double_chairs: int = 0
	var archetype_digests: Dictionary = {}

	for idx: int in range(CANONICAL_14_ARCHETYPES.size()):
		var arch: String = CANONICAL_14_ARCHETYPES[idx]
		var req: Dictionary = _make_room_request(arch, 20261222 + idx * 17)
		var rres: Dictionary = dresser.hydrate_standalone_room(req, true)
		_check(bool(rres.get("ok", false)), "archetype '%s' solved & mounted cleanly" % arch)
		var pcount: int = int(rres.get("placement_count", 0))
		var mcount: int = int(rres.get("mounted_count", 0))
		_check(pcount > 0, "archetype '%s' placed > 0 props (got %d)" % [arch, pcount])
		_check(mcount > 0, "archetype '%s' mounted > 0 real baked props (got %d)" % [arch, mcount])

		var inv_rep: Dictionary = dresser.verify_layout_invariants(str(rres.get("result_json", "")), JSON.stringify(req))
		_check(bool(inv_rep.get("ok", false)) and bool(inv_rep.get("passed", false)), "archetype '%s' passed all invariants (%s)" % [arch, str(inv_rep.get("violations", []))])
		_check(int(inv_rep.get("obb_overlap_count", -1)) == 0, "archetype '%s' has 0 OBB overlaps" % arch)
		_check(int(inv_rep.get("doorway_violations", -1)) == 0, "archetype '%s' has 0 doorway violations" % arch)
		_check(int(inv_rep.get("window_cone_violations", -1)) == 0, "archetype '%s' has 0 window-cone violations" % arch)
		_check(bool(inv_rep.get("nav_reachable", false)), "archetype '%s' is A* nav_reachable" % arch)
		_check(int(inv_rep.get("surface_overhang_count", -1)) == 0, "archetype '%s' has 0 Layer 3 surface overhangs" % arch)
		_check(int(inv_rep.get("surface_overlap_count", -1)) == 0, "archetype '%s' has 0 Layer 3 surface overlaps" % arch)
		_check(int(inv_rep.get("dry_fluid_violations", -1)) == 0, "archetype '%s' has 0 dry-fluid violations" % arch)
		_check(bool(inv_rep.get("digest_matches", false)), "archetype '%s' SHA-256 digest verified" % arch)

		var pls: Array = rres.get("placements", []) as Array
		var dbl: int = _count_integrated_seating_double_chairs(pls)
		total_double_chairs += dbl
		_check(dbl == 0, "archetype '%s' has 0 double-chair spawns on integrated_seating (got %d)" % [arch, dbl])

		# Verify every Layer 3 placement references a valid parent placement & non-empty atomic_port_id
		var pid_set: Dictionary = {}
		for p_raw: Variant in pls:
			if p_raw is Dictionary:
				pid_set[str((p_raw as Dictionary).get("placement_id", ""))] = true
		for p_raw: Variant in pls:
			if p_raw is Dictionary and str((p_raw as Dictionary).get("layer", "")) == "layer3_surface_clutter":
				var ppid: String = str((p_raw as Dictionary).get("parent_placement_id", ""))
				var aport: String = str((p_raw as Dictionary).get("atomic_port_id", ""))
				_check(pid_set.has(ppid) and not aport.is_empty(), "archetype '%s' Layer 3 item bound to valid parent '%s' port '%s'" % [arch, ppid, aport])

		total_archetype_placements += pcount
		total_archetype_mounted += mcount
		total_layer3_bound += int(rres.get("parent_binding_count", 0))
		archetype_digests[arch] = str(rres.get("layout_digest_sha256", ""))

	# Verify multiple tavern seeds for integrated_seating double-chair guard (covering bench_table picks)
	for s_i: int in range(8):
		var t_req: Dictionary = _make_room_request("tavern_inn", 99001 + s_i * 31, 6.0, 5.0, "bldg_tav_chk_%d" % s_i, "room_tav_chk_%d" % s_i)
		var t_data: Dictionary = dresser.solve_interior_room_data(t_req)
		_check(bool(t_data.get("ok", false)), "tavern seed %d solved cleanly" % s_i)
		var t_dbl: int = _count_integrated_seating_double_chairs(t_data.get("placements", []) as Array)
		total_double_chairs += t_dbl
		_check(t_dbl == 0, "tavern seed %d has 0 double-chair spawns on integrated_seating" % s_i)

	# Verify non-enterable Shell building refusal
	var shell_req: Dictionary = _make_multi_room_building_request("bldg_shell_refused", "Shell", 20261222)
	var shell_res: Dictionary = dresser.solve_building_interiors_data(shell_req)
	_check(bool(shell_res.get("ok", false)), "Shell building query returned cleanly")
	_check(int(shell_res.get("total_placements", -1)) == 0, "Shell building strictly receives 0 interior placements")
	_check(str(shell_res.get("rejected_building_reason", "")) == "non_enterable_building", "Shell building reports non_enterable_building")

	# Clean up standalone archetype rooms before exterior tests (keep one tavern room for tier/save checks)
	for arch: String in CANONICAL_14_ARCHETYPES:
		if arch != "tavern_inn":
			dresser.dehydrate_standalone_room("bldg_%s" % arch, "room_%s" % arch)

	# ------------------------------------------------------------------
	# 3. Exterior Districts (Zones A..F) & Wilderness (Zone W) +
	#    query_bearing_v7 + <= 5 Static Draw Calls + > 25m Shadow Cutoff
	# ------------------------------------------------------------------
	var bearing_fixture := SeedMountainCity.BearingSurfaceFixture.new({
		"base_y": 14.0,
		"slope_x": 0.015,
		"slope_z": 0.010,
		"origin_xz": [0.0, 0.0],
		"hit_source": "engineered_column",
		"layer": "bearing",
		"regions": [
			# Wilderness chunk plateau matching wilds_north_01 trail elevation
			{
				"min_x": 600.0,
				"max_x": 760.0,
				"min_z": -620.0,
				"max_z": -500.0,
				"y_m": 12.0,
				"slope_x": 0.01,
				"slope_z": 0.008,
				"hit_source": "relief_columns",
				"layer": "bearing",
			},
			# Steep unbuildable cliff strip to verify > max_slope_delta rejection
			{
				"min_x": 2000.0,
				"max_x": 2100.0,
				"min_z": 2000.0,
				"max_z": 2100.0,
				"y_m": 20.0,
				"slope_x": 0.85,
				"slope_z": 0.0,
				"hit_source": "relief_columns",
				"layer": "bearing",
			},
		],
	})
	dresser.set_bearing_provider(bearing_fixture)

	var district_specs: Array = [
		{"id": "harbor", "x": 0.0, "z": 0.0, "y": 14.0, "harbor": true},
		{"id": "market", "x": 140.0, "z": 0.0, "y": 16.0, "harbor": false},
		{"id": "hydro_mill", "x": 280.0, "z": 0.0, "y": 18.0, "harbor": true},
		{"id": "guild", "x": 0.0, "z": 160.0, "y": 15.5, "harbor": false},
		{"id": "inner_city", "x": 140.0, "z": 160.0, "y": 17.5, "harbor": false},
		{"id": "citadel", "x": 280.0, "z": 160.0, "y": 19.5, "harbor": false},
	]

	var max_observed_dc: int = 0
	var any_merged_clutter_active: bool = false
	var total_exterior_placements: int = 0
	var max_observed_gap_mm: float = 0.0
	var district_dc_summary: Dictionary = {}

	for dspec_raw: Variant in district_specs:
		var ds: Dictionary = dspec_raw as Dictionary
		var did: String = str(ds["id"])
		var dreq: Dictionary = _make_exterior_district_request(
			did,
			20261222,
			float(ds["x"]),
			float(ds["z"]),
			float(ds["y"]),
			bool(ds["harbor"])
		)
		var dres: Dictionary = dresser.dress_exterior_district(dreq, bearing_fixture, true)
		_check(bool(dres.get("ok", false)), "exterior district '%s' dressed cleanly" % did)
		_check(bool(dres.get("bearing_applied", false)), "exterior district '%s' snapped via query_bearing_v7" % did)

		var pcnt: int = int(dres.get("placement_count", 0))
		_check(pcnt >= 15, "exterior district '%s' placed >= 15 props (got %d)" % [did, pcnt])
		total_exterior_placements += pcnt

		var gstats: Dictionary = dres.get("grounding_stats", {}) as Dictionary
		var gap_mm: float = float(gstats.get("max_grounding_gap_mm", 999.0))
		max_observed_gap_mm = maxf(max_observed_gap_mm, gap_mm)
		_check(int(gstats.get("snapped_count", 0)) > 0, "district '%s' bearing-snapped > 0 props" % did)
		_check(gap_mm <= 10.0, "district '%s' grounding gap <= 10.0 mm (got %.3f mm)" % [did, gap_mm])

		var dinv: Dictionary = dres.get("invariants", {}) as Dictionary
		_check(bool(dinv.get("passed", false)), "district '%s' exterior invariants passed (%s)" % [did, str(dinv.get("violations", []))])
		_check(int(dinv.get("obb_overlap_count", -1)) == 0, "district '%s' has 0 OBB overlaps" % did)
		_check(int(dinv.get("doorway_violations", -1)) == 0, "district '%s' has 0 exterior door keepout violations" % did)
		_check(int(dinv.get("carriageway_violations", -1)) == 0, "district '%s' has 0 carriageway/haul-lane blocks" % did)
		_check(int(dinv.get("dry_fluid_violations", -1)) == 0, "district '%s' has 0 dry-fluid violations" % did)

		# Live SceneTree verification of <= 5 static draw calls per district!
		var drec: Dictionary = dresser.get_district_record(did)
		var droot: Node = drec.get("root", null) as Node
		_check(droot != null, "district '%s' mounted in SceneTree" % did)
		var dc_audit: Dictionary = _audit_district_static_draw_calls(droot)
		var dc_val: int = int(dc_audit["draw_calls"])
		district_dc_summary[did] = dc_val
		max_observed_dc = maxi(max_observed_dc, dc_val)
		_check(bool(dc_audit["valid_meshes"]), "district '%s' all static MultiMesh/ArrayMesh batches have valid single-surface geometry" % did)
		_check(dc_val >= 1 and dc_val <= 5, "district '%s' strictly <= 5 static draw calls (got %d, mm=%d, merged=%d)" % [did, dc_val, int(dc_audit["mm_nodes"]), int(dc_audit["merged_nodes"])])
		_check(int(dc_audit["mm_nodes"]) <= 4, "district '%s' uses <= 4 MultiMeshInstance3D batches (got %d)" % [did, int(dc_audit["mm_nodes"])])
		_check(int(dc_audit["merged_nodes"]) <= 1, "district '%s' uses <= 1 merged StaticDistrictClutterMesh (got %d)" % [did, int(dc_audit["merged_nodes"])])
		if int(dc_audit["merged_nodes"]) == 1:
			any_merged_clutter_active = true

	_check(any_merged_clutter_active, "StaticDistrictClutterMesh long-tail merger exercised on >= 1 district")

	# Wilderness chunk (Zone W) test
	var wild_req: Dictionary = _make_wilderness_request(20261222)
	var wild_res: Dictionary = dresser.dress_wilderness_chunk(wild_req, bearing_fixture, true)
	_check(bool(wild_res.get("ok", false)), "wilderness chunk solved & dressed cleanly")
	_check(bool(wild_res.get("bearing_applied", false)), "wilderness chunk snapped via query_bearing_v7")
	_check(int(wild_res.get("placement_count", 0)) >= 5, "wilderness chunk placed >= 5 camp/fork/woodland props (got %d)" % int(wild_res.get("placement_count", 0)))
	var wild_gstats: Dictionary = wild_res.get("grounding_stats", {}) as Dictionary
	_check(float(wild_gstats.get("max_grounding_gap_mm", 999.0)) <= 10.0, "wilderness chunk grounding gap <= 10.0 mm (got %.3f mm)" % float(wild_gstats.get("max_grounding_gap_mm", 999.0)))
	_check(int(wild_res.get("static_draw_calls", 99)) <= 5, "wilderness chunk <= 5 static draw calls (got %d)" % int(wild_res.get("static_draw_calls", 99)))

	# Steep cliff overhang rejection check via query_bearing_v7
	var cliff_req: Dictionary = _make_exterior_district_request("cliff_guard", 20261222, 2050.0, 2050.0, 20.0, false)
	var cliff_res: Dictionary = dresser.dress_exterior_district(cliff_req, bearing_fixture, false)
	_check(bool(cliff_res.get("ok", false)), "steep cliff district processed cleanly")
	_check(int(cliff_res.get("placement_count", -1)) == 0 and int(cliff_res.get("rejected_count", 0)) > 0, "steep cliff slope (> max_slope_delta) rejected overhanging exterior props cleanly")
	dresser.undress_district("cliff_guard")

	# Live Rust SeedWorldGenNode.query_bearing_v7 integration proof (real Dictionary wire format)
	if ClassDB.class_exists(&"SeedWorldGenNode") and FileAccess.file_exists("res://data/capital_relief_v05.json"):
		var live_wg: Node = ClassDB.instantiate(&"SeedWorldGenNode") as Node
		if live_wg != null and live_wg.has_method("configure_relief_v5") and live_wg.has_method("query_bearing_v7"):
			var plan_json: String = FileAccess.get_file_as_string("res://data/capital_relief_v05.json")
			var wg_cfg: Variant = live_wg.call("configure_relief_v5", 20261221, plan_json, {"worker_threads": 2})
			if wg_cfg is Dictionary and bool((wg_cfg as Dictionary).get("ok", false)):
				var live_req: Dictionary = {
					"world_seed": 20261222,
					"site_revision": 7,
					"district_id": "hydro_mill_live_bearing",
					"chunk_x": 0,
					"chunk_z": 0,
					"streets": [
						{
							"id": "live_hydromill_ave",
							"pts": [[-334.0, 34.0, -476.0], [-306.0, 34.0, -476.0]],
							"width_m": 6.4,
							"kind": "street",
							"grade": 0.0,
							"layer": 0,
						}
					],
					"buildings": [],
					"plazas": [],
					"harbor_piers": [],
					"exclusions": [],
					"prefer_baked": true,
				}
				var live_res: Dictionary = dresser.dress_exterior_district(live_req, live_wg, true)
				_check(bool(live_res.get("ok", false)) and bool(live_res.get("bearing_applied", false)), "live Rust SeedWorldGenNode.query_bearing_v7 snapped exterior street cleanly")
				var live_gstats: Dictionary = live_res.get("grounding_stats", {}) as Dictionary
				_check(int(live_gstats.get("verified_probe_count", 0)) > 0, "live Rust SeedWorldGenNode verified > 0 bearing probes (got %d)" % int(live_gstats.get("verified_probe_count", 0)))
				_check(float(live_gstats.get("max_grounding_gap_mm", 999.0)) <= 10.0, "live Rust SeedWorldGenNode grounding gap <= 10.0 mm (got %.3f mm)" % float(live_gstats.get("max_grounding_gap_mm", 999.0)))
				_check(int(live_res.get("static_draw_calls", 99)) <= 5, "live Rust bearing district <= 5 static draw calls (got %d)" % int(live_res.get("static_draw_calls", 99)))
				dresser.undress_district("hydro_mill_live_bearing")
			live_wg.free()

	# Small-prop shadow cutoff test: near (<= 20m -> ON) vs far (> 25m -> OFF) on harbor district
	var harbor_rec: Dictionary = dresser.get_district_record("harbor")
	var harbor_root: Node = harbor_rec.get("root", null) as Node
	var shadow_near: Dictionary = dresser.update_shadow_governor(Vector3(0.0, 14.0, 0.0))
	_check(int(shadow_near.get("small_props_on", 0)) > 0, "small props cast shadows when viewer is within <= 25 m (on=%d)" % int(shadow_near.get("small_props_on", 0)))
	var shadow_far: Dictionary = dresser.update_shadow_governor(Vector3(-600.0, 14.0, -600.0))
	var harbor_far_chk: Dictionary = _check_all_small_prop_shadows_off(harbor_root)
	_check(int(harbor_far_chk["checked"]) > 0, "harbor district contains verified small props (< 1.5 m) (checked=%d)" % int(harbor_far_chk["checked"]))
	_check(int(harbor_far_chk["still_on"]) == 0, "100%% of small props have cast_shadow = OFF beyond 25.0 m (still_on=%d)" % int(harbor_far_chk["still_on"]))
	_check(int(shadow_far.get("small_props_on", -1)) == 0 and int(shadow_far.get("small_props_off", 0)) > 0, "global shadow governor reports 0 small props ON when far > 25 m (on=%d, off=%d)" % [int(shadow_far.get("small_props_on", -1)), int(shadow_far.get("small_props_off", 0))])

	# ------------------------------------------------------------------
	# 4. Interior Hydration Hysteresis (<= 28 m / 31 m / > 34 m) +
	#    RoomStream Sync + 0 Orphan Leaks
	# ------------------------------------------------------------------
	var room_stream: RoomStream = RoomStream.new()
	room_stream.name = "AcceptanceRoomStream"
	root.add_child(room_stream)
	room_stream.attach_prop_dresser(dresser)

	var bldg_req: Dictionary = _make_multi_room_building_request("bldg_hysteresis_inn", "Enterable", 20261222)
	var reg_b: Dictionary = dresser.register_building({
		"building_id": "bldg_hysteresis_inn",
		"center": Vector3(0.0, 0.25, 0.0),
		"half_extents": Vector3(11.0, 3.4, 4.5),
		"yaw_rad": 0.0,
		"world_transform": Transform3D.IDENTITY,
		"solve_request": bldg_req,
	})
	_check(bool(reg_b.get("ok", false)) and not dresser.is_building_hydrated("bldg_hysteresis_inn"), "registered building starts dormant")

	var pre_hydrate_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# Step A: 40m from OBB (+Z edge at z=4.5 -> viewer at z=44.5): stays dormant!
	room_stream.update_proximity_hydration(Vector3(0.0, 1.8, 44.5))
	_check(not dresser.is_building_hydrated("bldg_hysteresis_inn"), "building stays dormant at 40.0 m (> 28 m)")

	# Step B: 20m from OBB (z=24.5 <= 28m): hydrates cleanly!
	var s_in: Dictionary = room_stream.update_proximity_hydration(Vector3(0.0, 1.8, 24.5))
	_check(dresser.is_building_hydrated("bldg_hysteresis_inn"), "building hydrates at 20.0 m (<= 28 m)")
	_check(int(s_in.get("hydrated_count", 0)) == 1, "exactly 1 building hydrated at 20.0 m")
	var digest_before_dehydrate: String = dresser.get_building_digest("bldg_hysteresis_inn")
	var room_digest_before: String = dresser.get_room_digest("bldg_hysteresis_inn", "hall_ground")
	_check(digest_before_dehydrate.length() == 64 and room_digest_before.length() == 64, "building & room SHA-256 digests populated")

	# Inject persistent item UID into RoomStream cabinet_items while hydrated
	var stream_hall_id: String = "bldg_hysteresis_inn::hall_ground"
	_check(room_stream.is_room_hydrated(stream_hall_id), "RoomStream hydrated synced room '%s'" % stream_hall_id)
	var live_hall: Dictionary = room_stream.get_room(stream_hall_id)
	live_hall["cabinet_items"] = {"cellar_chest_01": [{"item_uid": "uid_vintage_cider_01"}, {"item_uid": "uid_ledger_key_02"}]}

	# Step C: 31m from OBB (z=35.5, inside 28m..34m hysteresis band): MUST STAY hydrated!
	room_stream.update_proximity_hydration(Vector3(0.0, 1.8, 35.5))
	_check(dresser.is_building_hydrated("bldg_hysteresis_inn"), "building stays hydrated at 31.0 m (inside 28 m..34 m hysteresis band)")

	# Step D: 38m from OBB (z=42.5 > 34m): MUST DEHYDRATE cleanly with 0 orphans!
	room_stream.update_proximity_hydration(Vector3(0.0, 1.8, 42.5))
	_check(not dresser.is_building_hydrated("bldg_hysteresis_inn"), "building dehydrates cleanly at 38.0 m (> 34 m)")
	_check(not room_stream.is_room_hydrated(stream_hall_id), "RoomStream dehydrated synced room cleanly")
	var post_dehydrate_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(post_dehydrate_orphans == pre_hydrate_orphans, "interior hydrate -> dehydrate leaks 0 orphan nodes (delta=%d)" % (post_dehydrate_orphans - pre_hydrate_orphans))

	# Step E: Re-enter at 20m -> bit-exact digest AND preserved RoomStream cabinet item UIDs!
	room_stream.update_proximity_hydration(Vector3(0.0, 1.8, 24.5))
	_check(dresser.is_building_hydrated("bldg_hysteresis_inn"), "building re-hydrates at 20.0 m")
	_check(dresser.get_building_digest("bldg_hysteresis_inn") == digest_before_dehydrate, "re-hydrated building digest is bit-exact identical")
	var re_hall: Dictionary = room_stream.get_room(stream_hall_id)
	var re_cab: Dictionary = re_hall.get("cabinet_items", {}) as Dictionary
	var re_entries: Array = re_cab.get("cellar_chest_01", []) as Array
	_check(re_entries.size() == 2, "RoomStream preserved all 2 cabinet item UIDs across dehydrate -> rehydrate (got %d)" % re_entries.size())

	# ------------------------------------------------------------------
	# 5. Bit-Exact Determinism Across Low/Medium/High/Ultra & F5/F9 Save/Load
	# ------------------------------------------------------------------
	var baseline_harbor_digest: String = dresser.get_district_digest("harbor")
	var baseline_market_digest: String = dresser.get_district_digest("market")
	var baseline_bldg_digest: String = dresser.get_building_digest("bldg_hysteresis_inn")
	var baseline_room_digest: String = dresser.get_room_digest("bldg_tavern_inn", "room_tavern_inn")
	var baseline_combined_digest: String = dresser.get_combined_digest()

	var tier_cutoffs: Dictionary = {}
	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		var tres: Dictionary = dresser.set_quality_tier(tier)
		_check(bool(tres.get("ok", false)), "set_quality_tier('%s') succeeded" % tier)
		tier_cutoffs[tier] = dresser.get_effective_small_prop_shadow_cutoff_m()
		_check(dresser.get_district_digest("harbor") == baseline_harbor_digest, "harbor digest bit-exact invariant under tier '%s'" % tier)
		_check(dresser.get_district_digest("market") == baseline_market_digest, "market digest bit-exact invariant under tier '%s'" % tier)
		_check(dresser.get_building_digest("bldg_hysteresis_inn") == baseline_bldg_digest, "building digest bit-exact invariant under tier '%s'" % tier)
		_check(dresser.get_room_digest("bldg_tavern_inn", "room_tavern_inn") == baseline_room_digest, "room digest bit-exact invariant under tier '%s'" % tier)
		_check(dresser.get_combined_digest() == baseline_combined_digest, "combined digest bit-exact invariant under tier '%s'" % tier)

	_check(is_equal_approx(float(tier_cutoffs["Low"]), 15.0) and is_equal_approx(float(tier_cutoffs["Medium"]), 20.0) and is_equal_approx(float(tier_cutoffs["High"]), 25.0) and is_equal_approx(float(tier_cutoffs["Ultra"]), 35.0), "quality tiers scale visual shadow cutoff (15/20/25/35 m) without altering placements")
	dresser.set_quality_tier("High")

	# F5 / F9 JSON Snapshot Round-Trip into a brand-new SeedPropDresser
	dresser.record_delta_op("bldg_hysteresis_inn::hall_ground", {
		"kind": "pickup",
		"placement_id": "delta_test_mug_01",
	})
	var f5_snapshot_raw: Dictionary = room_stream.export_prop_snapshot()
	var f5_json: String = JSON.stringify(f5_snapshot_raw)
	var f9_parsed: Variant = JSON.parse_string(f5_json)
	_check(f9_parsed is Dictionary, "F5 snapshot round-tripped cleanly through JSON")

	var dresser_f9: SeedPropDresser = SeedPropDresser.new()
	dresser_f9.name = "SeedPropDresserF9Restore"
	root.add_child(dresser_f9)
	dresser_f9.configure(hydrator, bearing_fixture, "High")

	var room_stream_f9: RoomStream = RoomStream.new()
	room_stream_f9.name = "RoomStreamF9Restore"
	root.add_child(room_stream_f9)
	room_stream_f9.attach_prop_dresser(dresser_f9)

	var f9_res: Dictionary = room_stream_f9.import_prop_snapshot(f9_parsed as Dictionary, true)
	_check(bool(f9_res.get("ok", false)) and bool(f9_res.get("digest_parity_ok", false)), "F9 import_prop_snapshot proved bit-exact digest parity (%s)" % JSON.stringify(f9_res.get("dresser_import", {})))
	_check(dresser_f9.get_district_digest("harbor") == baseline_harbor_digest, "F9 restored harbor digest matches F5 bit-for-bit")
	_check(dresser_f9.get_district_digest("market") == baseline_market_digest, "F9 restored market digest matches F5 bit-for-bit")
	_check(dresser_f9.get_building_digest("bldg_hysteresis_inn") == baseline_bldg_digest, "F9 restored building digest matches F5 bit-for-bit")
	_check(dresser_f9.get_room_digest("bldg_tavern_inn", "room_tavern_inn") == baseline_room_digest, "F9 restored standalone room digest matches F5 bit-for-bit")
	_check(dresser_f9.get_combined_digest() == baseline_combined_digest, "F9 restored combined digest matches F5 bit-for-bit")
	var f9_deltas: Array = dresser_f9.get_delta_ops("bldg_hysteresis_inn::hall_ground") as Array
	_check(f9_deltas.size() == 1 and str((f9_deltas[0] as Dictionary).get("placement_id", "")) == "delta_test_mug_01", "F9 preserved player delta_ops across save/load")

	# ------------------------------------------------------------------
	# 6. Opt-In SeedCityDresser v0.7 Delegation Smoke Check
	# ------------------------------------------------------------------
	var city_dresser: SeedCityDresser = SeedCityDresser.new()
	city_dresser.name = "OptInCityDresserV7"
	root.add_child(city_dresser)
	_check(not city_dresser.is_prop_placement_v7_active(), "SeedCityDresser v0.7 mode is OFF by default (100% backward compatible)")
	var cd_res: Dictionary = city_dresser.dress_district_v7(
		_make_exterior_district_request("market", 20261222, 140.0, 0.0, 16.0, false),
		bearing_fixture,
		hydrator
	)
	_check(bool(cd_res.get("ok", false)) and city_dresser.is_prop_placement_v7_active(), "SeedCityDresser.dress_district_v7 opt-in delegation works cleanly")
	_check(int(cd_res.get("static_draw_calls", 99)) <= 5, "SeedCityDresser.dress_district_v7 enforces <= 5 static draw calls (got %d)" % int(cd_res.get("static_draw_calls", 99)))
	_check(str(cd_res.get("layout_digest_sha256", "")) == baseline_market_digest, "SeedCityDresser.dress_district_v7 digest matches SeedPropDresser bit-for-bit")

	# Verify telemetry & zero box placeholders
	var final_stats: Dictionary = dresser.get_dresser_stats()
	_check(int(final_stats.get("fallback_box_count", -1)) == 0, "SeedPropDresser spawned strictly 0 box placeholders")
	_check(int(final_stats.get("dry_fluid_violations", -1)) == 0, "SeedPropDresser reports strictly 0 dry-fluid violations")
	_check(int(final_stats.get("max_district_static_draw_calls", 99)) <= 5, "telemetry max_district_static_draw_calls <= 5 (got %d)" % int(final_stats.get("max_district_static_draw_calls", 99)))

	print("PROP_PLACEMENT_ACCEPTANCE_SUMMARY ", JSON.stringify({
		"archetypes_verified": CANONICAL_14_ARCHETYPES.size(),
		"total_archetype_placements": total_archetype_placements,
		"total_archetype_mounted": total_archetype_mounted,
		"total_layer3_bound": total_layer3_bound,
		"double_chair_violations": total_double_chairs,
		"exterior_districts_verified": district_specs.size(),
		"total_exterior_placements": total_exterior_placements,
		"draw_calls_per_district": district_dc_summary,
		"max_static_draw_calls": max_observed_dc,
		"merged_clutter_exercised": any_merged_clutter_active,
		"max_grounding_gap_mm": max_observed_gap_mm,
		"dry_fluid_containers": int(final_stats.get("dry_fluid_containers_count", 0)),
		"fallback_box_count": int(final_stats.get("fallback_box_count", 0)),
		"combined_digest_sha256": baseline_combined_digest,
	}))

	# ------------------------------------------------------------------
	# 7. Full Teardown & Strict 0 Orphan Node Verification
	# ------------------------------------------------------------------
	city_dresser.clear_dressing(true)
	root.remove_child(city_dresser)
	city_dresser.free()

	room_stream.detach_prop_dresser()
	root.remove_child(room_stream)
	room_stream.free()

	room_stream_f9.detach_prop_dresser()
	root.remove_child(room_stream_f9)
	room_stream_f9.free()

	dresser.cleanup()
	root.remove_child(dresser)
	dresser.free()

	dresser_f9.cleanup()
	root.remove_child(dresser_f9)
	dresser_f9.free()

	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs baseline %d)" % [final_orphans, baseline_orphans])
