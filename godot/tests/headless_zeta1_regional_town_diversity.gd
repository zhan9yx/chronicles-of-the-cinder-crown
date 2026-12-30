extends SceneTree

## ORCH-ZETA-1 Regression Gate: Regional Town Anti-Homogenization, Snow-Town Frost Paving,
## Mistfen Wetland Water + Boardwalks + Stilt Plinths, Cultural Purity, and Anchored Gates.
##
## Usage:
##   godot --headless --path godot --script res://tests/headless_zeta1_regional_town_diversity.gd

const RegionalStream = preload("res://scripts/seed_regional_stream.gd")
const FixturePool = preload("res://scripts/seed_fixture_lighting.gd")
const SnapshotExporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const LayoutLib = preload("res://scripts/seed_layout_template_library.gd")

const TEST_SEED: int = 20260417
const FORBIDDEN_SUMMER_GREEN_KITS: Array[int] = [0, 4, 20, 21, 22]
const FORBIDDEN_OBSERVATORY_IDS: Array[String] = [
	"mc_imperial_library_observatory",
	"c3_as_bld_alabaster_zenith_observatory",
	"c4_as_bld_celestial_sundial_scriptorium",
	"c3_ms_bld_abbey_meadery_cloister",
	"c4_cw_bld_grand_brass_orrery_rotunda",
	"c1_civic_astral_orrery_alchemical_spire",
	"c3_sk_bld_golden_horn_council_pavilion",
	"mc_cathedral_rotunda_sanctum",
	"mc17_twin_belfry_observatory_spire",
	"c9_cap_dc_sundial_obelisk_fountain",
]
const SUNSTONE_FORBIDDEN_SPIRES: Array[String] = [
	"mc17_twin_belfry_observatory_spire",
	"c1_civic_astral_orrery_alchemical_spire",
	"c9_cap_dc_sundial_obelisk_fountain",
]

var _checks: int = 0
var _failures: int = 0


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		_failures += 1
		var msg := "ZETA1_FAIL: %s%s" % [label, "" if detail.is_empty() else (" | " + detail)]
		push_error(msg)
		print(msg)


func _initialize() -> void:
	call_deferred("_run")


func _load_json(path: String) -> Dictionary:
	var f := FileAccess.open(path, FileAccess.READ)
	if f == null:
		return {}
	var parsed: Variant = JSON.parse_string(f.get_as_text())
	return parsed as Dictionary if parsed is Dictionary else {}


func _inspect_mesh_forbidden_kits(mesh: Mesh, forbidden: Array[int]) -> Dictionary:
	var hits: Dictionary = {}
	var total_verts: int = 0
	if mesh == null:
		return {"total_verts": 0, "forbidden_verts": 0, "hits": hits}
	var bad_verts: int = 0
	for si: int in range(mesh.get_surface_count()):
		var arrays: Array = mesh.surface_get_arrays(si)
		if arrays.size() <= Mesh.ARRAY_TEX_UV2:
			continue
		var uv2_v: Variant = arrays[Mesh.ARRAY_TEX_UV2]
		if not (uv2_v is PackedVector2Array):
			continue
		var uv2s: PackedVector2Array = uv2_v as PackedVector2Array
		total_verts += uv2s.size()
		for uv2: Vector2 in uv2s:
			var k0: int = int(round(uv2.x))
			var k1: int = int(round(uv2.y))
			if forbidden.has(k0) or forbidden.has(k1):
				bad_verts += 1
				var key: String = "%d/%d" % [k0, k1]
				hits[key] = int(hits.get(key, 0)) + 1
	return {"total_verts": total_verts, "forbidden_verts": bad_verts, "hits": hits}


func _run() -> void:
	print("=== ORCH-ZETA-1 Regional Town Diversity, Frost Paving & Mistfen Water Gate ===")
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var base_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	# 1. Verify SSOT byte-parity of settlement_layout_variants.v1.json and template metadata
	var root_bytes: PackedByteArray = FileAccess.get_file_as_bytes("../data/worldgen/settlement_layout_variants.v1.json")
	var godot_bytes: PackedByteArray = FileAccess.get_file_as_bytes("res://data/worldgen/settlement_layout_variants.v1.json")
	_check(not root_bytes.is_empty() and root_bytes == godot_bytes,
		"SSOT byte-parity: data/worldgen/settlement_layout_variants.v1.json == godot/data/worldgen/settlement_layout_variants.v1.json",
		"root=%d godot=%d" % [root_bytes.size(), godot_bytes.size()])

	var variants_doc: Dictionary = _load_json("res://data/worldgen/settlement_layout_variants.v1.json")
	var templates: Array = variants_doc.get("templates", []) as Array
	var missing_topo_tpls: int = 0
	var bad_obs_tpls: Array[String] = []
	var bad_sunstone_spires: Array[String] = []
	var seen_tpl_topologies: Dictionary = {}
	for tv: Variant in templates:
		if not (tv is Dictionary):
			continue
		var td: Dictionary = tv as Dictionary
		var tid: String = str(td.get("template_id", ""))
		var ptopo: String = str(td.get("plaza_topology", ""))
		if ptopo.is_empty():
			missing_topo_tpls += 1
		else:
			seen_tpl_topologies[ptopo] = true
		var bio: String = str(td.get("primary_biome", td.get("region_biome", "")))
		var cul: String = str(td.get("faction_culture", ""))
		var is_sunstone: bool = LayoutLib.normalize_region_biome(bio) == "sunstone_steppe" or LayoutLib.normalize_faction_culture(cul) == "sunstone_order"
		for sv: Variant in (td.get("slots", []) as Array):
			if not (sv is Dictionary):
				continue
			var sd: Dictionary = sv as Dictionary
			var aid: String = str(sd.get("asset_id", ""))
			if LayoutLib.is_asset_forbidden_for_culture(aid, bio, cul):
				bad_obs_tpls.append("%s:%s" % [tid, aid])
			if is_sunstone:
				var slot_ids: Array[String] = [aid]
				var fbs_v: Variant = sd.get("fallback_asset_ids", [])
				if fbs_v is Array:
					for fb_v: Variant in (fbs_v as Array):
						slot_ids.append(str(fb_v))
				for cid: String in slot_ids:
					var low_id: String = cid.strip_edges().to_lower()
					if SUNSTONE_FORBIDDEN_SPIRES.has(low_id) or low_id.contains("observatory") or low_id.contains("orrery") or low_id.contains("armillary") or low_id.contains("sundial") or low_id.begins_with("c9_cap_dc_"):
						bad_sunstone_spires.append("%s:%s" % [tid, cid])
	_check(missing_topo_tpls == 0, "All layout variant templates declare plaza_topology", "missing=%d" % missing_topo_tpls)
	_check(seen_tpl_topologies.size() >= 5, "Layout variants span >= 5 distinct plaza topologies", str(seen_tpl_topologies.keys()))
	_check(bad_obs_tpls.is_empty(), "Zero misplaced observatory/cathedral slots in non-Dawncrest templates", str(bad_obs_tpls))
	_check(bad_sunstone_spires.is_empty(), "Zero observatory/orrery/Dawncrest-sundial spires in sunstone_steppe templates", str(bad_sunstone_spires))

	# 2. Stream all 5 biome/culture regional town archetypes live through SeedRegionalStream
	var atlas: Dictionary = _load_json("res://data/world_atlas_v1.json")
	_check(not atlas.is_empty(), "Loaded world_atlas_v1.json")

	var site_by_id: Dictionary = {}
	for sv: Variant in (atlas.get("sites", []) as Array):
		if sv is Dictionary:
			site_by_id[str((sv as Dictionary).get("id", ""))] = sv as Dictionary

	var target_towns: Array[Dictionary] = [
		{
			"id": "town_white_horn",
			"expected_topology": "alpine_bastion_crossroads",
			"expected_plaza": "octagonal_bastion_terrace",
			"expect_frost": true,
			"expect_water": false,
		},
		{
			"id": "town_mistfen",
			"expected_topology": "wetland_boardwalk_spine",
			"expected_plaza": "linear_boardwalk_deck",
			"expect_frost": false,
			"expect_water": true,
		},
		{
			"id": "town_silver_claim",
			"expected_topology": "canyon_caravanserai_court",
			"expected_plaza": "rectilinear_caravanserai_court",
			"expect_frost": false,
			"expect_water": false,
		},
		{
			"id": "town_copper_springs",
			"expected_topology": "volcanic_foundry_yard",
			"expected_plaza": "hexagonal_slag_terrace",
			"expect_frost": false,
			"expect_water": false,
		},
		{
			"id": "town_oak_ring",
			"expected_topology": "temperate_crossroad_green",
			"expected_plaza": "organic_crossroads_green",
			"expect_frost": false,
			"expect_water": false,
		},
	]

	var hydrator: RefCounted = SeedAssetHydrator.new()
	var lights: Node = FixturePool.new()
	lights.name = "Zeta1Lights"
	root.add_child(lights)

	var seen_topologies: Dictionary = {}
	var seen_plaza_shapes: Dictionary = {}
	var town_building_sigs: Dictionary = {} # town_id -> Array[Vector2]

	for tspec: Dictionary in target_towns:
		var tid: String = str(tspec["id"])
		var srec: Dictionary = site_by_id.get(tid, {}) as Dictionary
		_check(not srec.is_empty(), "Found atlas site: " + tid)
		if srec.is_empty():
			continue
		var cx: float = float(srec.get("x", 0.0))
		var cz: float = float(srec.get("z", 0.0))
		var base_y: float = float(srec.get("elevation_m", srec.get("y", 48.0)))
		var biome_id: String = str(srec.get("biome_id", srec.get("biome", "wildflower_meadow")))

		var sloped_ground := func(x: float, z: float) -> Dictionary:
			var dx: float = x - cx
			var dz: float = z - cz
			var h: float = base_y + dx * 0.065 + dz * 0.055 + sin(x * 0.04) * 0.25
			return {
				"ok": true,
				"height_m": h,
				"slope_deg": 5.2,
				"water_surface_y_m": base_y - 40.0,
				"biome_id": biome_id,
			}
		var outside_fn := func(pt: Vector2) -> bool:
			return pt.distance_to(Vector2(0.0, -520.0)) > 740.0
		var climate_fn := func(_x: float, _z: float) -> Dictionary:
			return {"biome_weights": {biome_id: 1.0}}

		var stream: Node3D = RegionalStream.new()
		root.add_child(stream)
		stream.call("configure", atlas, TEST_SEED, hydrator, sloped_ground, outside_fn, [], climate_fn)
		stream.call("update_viewer", Vector3(cx, base_y + 4.0, cz), "High")

		for _step: int in range(4000):
			var st: Dictionary = stream.call("status") as Dictionary
			var eco: Dictionary = st.get("ecology", {}) as Dictionary
			if int(st.get("pending", 0)) == 0 and int(eco.get("pending_patches", 0)) == 0:
				break
			stream.call("pump", true)

		var town_node: Node3D = stream.get_node_or_null(tid) as Node3D
		_check(town_node != null, "Streamed town node: " + tid)
		var st_final: Dictionary = stream.call("status") as Dictionary
		var missing_arr: Array = st_final.get("missing", []) as Array
		_check(missing_arr.is_empty(), "Zero missing catalog GLBs in " + tid, str(missing_arr))

		if town_node != null:
			var summary: Dictionary = town_node.get_meta("town_infra_summary", {}) as Dictionary
			var actual_topo: String = str(summary.get("town_topology", ""))
			var actual_plaza: String = str(summary.get("plaza_shape", ""))
			_check(actual_topo == str(tspec["expected_topology"]),
				"Town topology matches biome/culture for " + tid,
				"got=%s expected=%s" % [actual_topo, str(tspec["expected_topology"])])
			_check(actual_plaza == str(tspec["expected_plaza"]),
				"Plaza shape matches topology for " + tid,
				"got=%s expected=%s" % [actual_plaza, str(tspec["expected_plaza"])])
			seen_topologies[actual_topo] = true
			seen_plaza_shapes[actual_plaza] = true

			# Collect local building positions & inspect cultural purity (ZERO misplaced observatories!)
			var local_blds: Array[Vector2] = []
			var forbidden_assets_found: Array[String] = []
			var gate_count: int = 0
			var detached_gate_count: int = 0
			var unbuttressed_gate_count: int = 0
			var bad_wing_gate_count: int = 0
			var bad_wing_detail: Array[String] = []
			var stilt_plinths: int = 0
			var total_plinths: int = 0
			var water_mesh_count: int = 0
			var water_fog_hits: int = 0

			for ch: Node in town_node.find_children("*", "Node3D", true, false):
				var eid: String = str(ch.get_meta("entry_id", ""))
				if not eid.is_empty() and FORBIDDEN_OBSERVATORY_IDS.has(eid):
					forbidden_assets_found.append(eid)
				var mrole: String = str(ch.get_meta("regional_role", ""))
				if mrole in ["civic", "market", "housing", "watch", "trade", "stable", "farmhouse"] and ch.get_parent() == town_node:
					var n3: Node3D = ch as Node3D
					local_blds.append(Vector2(n3.position.x - cx, n3.position.z - cz))
				if str(ch.get_meta("mesh_source", "")) == "regional_town_gate" and not (ch is MeshInstance3D):
					gate_count += 1
					if bool(ch.get_meta("detached_gate", true)) or not bool(ch.get_meta("wing_anchored", false)):
						detached_gate_count += 1
					if not bool(ch.get_meta("has_guard_buttress", false)):
						unbuttressed_gate_count += 1
					if float(ch.get_meta("wing_anchor_total_m", 0.0)) < 16.0:
						bad_wing_gate_count += 1
						bad_wing_detail.append("%s(tot=%.2f,L=%.2f,R=%.2f)" % [
							str(ch.name),
							float(ch.get_meta("wing_anchor_total_m", 0.0)),
							float(ch.get_meta("wing_anchor_left_m", 0.0)),
							float(ch.get_meta("wing_anchor_right_m", 0.0)),
						])
				if ch.name == "RegionalAdaptivePlinth":
					total_plinths += 1
					if bool(ch.get_meta("stilt_supported", false)):
						stilt_plinths += 1
				if ch is MeshInstance3D:
					var mi: MeshInstance3D = ch as MeshInstance3D
					var mat: Material = mi.material_override
					if mat == null and mi.mesh != null and mi.mesh.get_surface_count() > 0:
						mat = mi.mesh.surface_get_material(0)
					if mat is ShaderMaterial:
						var sh: Shader = (mat as ShaderMaterial).shader
						if sh != null and SnapshotExporter.is_canonical_water_shader_path(sh.resource_path):
							water_mesh_count += 1
							if sh.code.find("FOG =") >= 0 or sh.code.find("FOG=") >= 0:
								water_fog_hits += 1

			town_building_sigs[tid] = local_blds
			_check(forbidden_assets_found.is_empty(),
				"Zero misplaced white-marble Morningstar/Dawncrest observatories in " + tid,
				str(forbidden_assets_found))
			_check(gate_count >= 1, "Town mounts >= 1 anchored gate: " + tid, str(gate_count))
			_check(detached_gate_count == 0, "Zero detached floating gates in " + tid, str(detached_gate_count))
			_check(unbuttressed_gate_count == 0, "All gates have flanking guard buttresses in " + tid, str(unbuttressed_gate_count))
			_check(bad_wing_gate_count == 0, "All gates have >= 16m wing anchors in " + tid, "%d %s" % [bad_wing_gate_count, str(bad_wing_detail)])
			_check(int(summary.get("town_perimeter_fences", 0)) >= 2,
				"Town mounts >= 2 perimeter fence spans at unified radius: " + tid,
				str(summary.get("town_perimeter_fences", 0)))

			# Mistfen Wetland Water + Timber Boardwalks + Stilt Plinths assertions
			if bool(tspec["expect_water"]):
				_check(water_mesh_count >= 3,
					"Mistfen renders >= 3 real canonical water meshes (water_meshes > 0)",
					"water_meshes=%d" % water_mesh_count)
				_check(water_fog_hits == 0, "Mistfen water shaders contain strictly 0 FOG =", str(water_fog_hits))
				_check(int(summary.get("wetland_water_bodies", 0)) >= 3,
					"Mistfen summary records >= 3 wetland_water_bodies",
					str(summary.get("wetland_water_bodies", 0)))
				_check(bool(summary.get("wetland_boardwalk_mounted", false)),
					"Mistfen mounts raised timber boardwalk spine")
				var msq_node: Node = town_node.get_node_or_null("MarketSquareRelief")
				_check(msq_node != null and bool(msq_node.get_meta("has_boardwalk_deck", false)) and int(msq_node.get_meta("dock_pier_count", 0)) >= 3,
					"Mistfen boardwalk has >= 3 projecting wooden dock piers over marsh water",
					"dock_piers=%s" % str(msq_node.get_meta("dock_pier_count", 0) if msq_node != null else -1))
				var fp_node: Node = town_node.get_node_or_null("TownDoorFootpaths")
				_check(fp_node != null and bool(fp_node.get_meta("is_timber_boardwalk", false)),
					"Mistfen door footpaths are raised timber boardwalk walkways")
				_check(total_plinths >= 8 and stilt_plinths == total_plinths,
					"100% of Mistfen building plinths are timber stilt-supported",
					"%d/%d" % [stilt_plinths, total_plinths])

			# Snow-Town Frost Paving assertions (y = 264m >= 178m)
			if bool(tspec["expect_frost"]):
				_check(bool(summary.get("frost_paved", false)), "Snow-town summary records frost_paved = true: " + tid)
				_check(int(summary.get("town_summer_crop_beds", -1)) == 0,
					"Snow-town has 0 summer crop beds above snowline: " + tid,
					str(summary.get("town_summer_crop_beds", -1)))
				_check(int(summary.get("town_agricultural_beds", 0)) >= 3,
					"Snow-town preserves >= 3 winter cold-frame stone terraces: " + tid,
					str(summary.get("town_agricultural_beds", 0)))
				for mesh_name: String in ["MarketSquareCobbleMesh", "TownDoorFootpaths", "TownAgriculturalBelt"]:
					var mn: Node = town_node.find_child(mesh_name, true, false)
					_check(mn is MeshInstance3D, "Snow-town mounts " + mesh_name)
					if mn is MeshInstance3D:
						var kit_rep: Dictionary = _inspect_mesh_forbidden_kits((mn as MeshInstance3D).mesh, FORBIDDEN_SUMMER_GREEN_KITS)
						_check(int(kit_rep["total_verts"]) > 0 and int(kit_rep["forbidden_verts"]) == 0,
							"Snow-town %s uses 0 summer-green V2 kits (0/4/20/21/22)" % mesh_name,
							str(kit_rep))
				# Also inspect any streamed GradedRoad meshes within 120m of snow-town!
				var checked_snow_roads: int = 0
				for grp_ch: Node in stream.get_children():
					var gr: Node = grp_ch.get_node_or_null("GradedRoad")
					if gr is MeshInstance3D:
						var gmi: MeshInstance3D = gr as MeshInstance3D
						if gmi.mesh != null and gmi.mesh.get_aabb().get_center().distance_to(Vector3(cx, base_y, cz)) < 140.0:
							checked_snow_roads += 1
							var r_rep: Dictionary = _inspect_mesh_forbidden_kits(gmi.mesh, [0, 1, 2, 3, 4, 5, 20, 21, 22])
							_check(int(r_rep["forbidden_verts"]) == 0,
								"Snow-town GradedRoad uses strictly stone kits (6..19) so rural-track grass stays off",
								str(r_rep))
				_check(checked_snow_roads >= 1, "Inspected >= 1 GradedRoad mesh near snow-town", str(checked_snow_roads))

			print("  ZETA1_TOWN_OK %s topo=%s plaza=%s water_meshes=%d frost=%s summer_crops=%d gates=%d detached=%d fences=%d blds=%d" % [
				tid, actual_topo, actual_plaza, water_mesh_count,
				str(summary.get("frost_paved", false)),
				int(summary.get("town_summer_crop_beds", 0)),
				gate_count, detached_gate_count,
				int(summary.get("town_perimeter_fences", 0)),
				local_blds.size()
			])

		stream.call("update_viewer", Vector3(0.0, 34.0, -520.0), "High")
		stream.free()
		await process_frame

	# 3. Cross-town anti-homogenization assertions
	_check(seen_topologies.size() == 5, "All 5 regional biome archetypes resolve 5 distinct town topologies", str(seen_topologies.keys()))
	_check(seen_plaza_shapes.size() == 5, "All 5 regional biome archetypes resolve 5 distinct plaza shapes", str(seen_plaza_shapes.keys()))

	var sig_keys: Array = town_building_sigs.keys()
	var identical_layout_pairs: Array[String] = []
	for i: int in range(sig_keys.size()):
		for j: int in range(i + 1, sig_keys.size()):
			var ka: String = str(sig_keys[i])
			var kb: String = str(sig_keys[j])
			var va: Array = town_building_sigs[ka] as Array
			var vb: Array = town_building_sigs[kb] as Array
			if va.size() == vb.size() and not va.is_empty():
				var max_diff: float = 0.0
				for k: int in range(va.size()):
					max_diff = maxf(max_diff, (va[k] as Vector2).distance_to(vb[k] as Vector2))
				if max_diff < 2.0:
					identical_layout_pairs.append("%s==%s(max_diff=%.2f)" % [ka, kb, max_diff])
	_check(identical_layout_pairs.is_empty(),
		"Zero homogenized identical building layouts across all 5 biome towns",
		str(identical_layout_pairs))

	lights.free()
	hydrator.call("clear_cache")
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var end_rids: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	_check(end_orphans - base_orphans == 0, "Teardown orphan_delta == 0", str(end_orphans - base_orphans))
	_check(end_rids - base_rids == 0, "Teardown rid_delta == 0", str(end_rids - base_rids))

	print("ZETA1_GATE_SUMMARY checks=%d failures=%d orphan_delta=%d rid_delta=%d" % [
		_checks, _failures, end_orphans - base_orphans, end_rids - base_rids
	])
	quit(0 if _failures == 0 else 1)
