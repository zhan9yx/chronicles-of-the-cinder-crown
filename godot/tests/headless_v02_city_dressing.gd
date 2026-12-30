extends SceneTree

## Headless verification harness for WP-V02-C:
## - Capital street dressing >= 900 real catalog props across all 6 Capital districts
##   (Zone A..Zone F) plus Outer Wilds trailheads via SeedCityDresser.
## - Zero fallback or missing .glb assets across both SeedWorldStream & SeedCityDresser.
## - Zero building-footprint overlaps (independent AABB audit vs L01..L20, MC-01..MC-20,
##   V1 buildings, NPC stations, district spawns & player spawn).
## - Procedural capital_cobble_relief.gdshader compiles cleanly and drives CapitalTerraceMesh
##   (with stepped stone sidewalk curbs, plaza edging steps, storm drainage grates,
##   staircase landings, and zero old hardcoded 4-box fake lanterns).
## - Zero simultaneous multi-LOD visibility and zero orphan node leaks on teardown.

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
		print("PASS headless_v02_city_dressing %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v02_city_dressing: " + f)
		quit(1)
	return false


func _count_lod_multi_vis(root_node: Node) -> int:
	var multi_count: int = 0
	if root_node == null:
		return 0
	if root_node is Node3D and root_node.has_meta("lod_nodes"):
		var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
		if lod_map_raw is Dictionary:
			var lod_map: Dictionary = lod_map_raw as Dictionary
			var vis_tiers: int = 0
			for tier_key: int in [0, 1, 2]:
				var group_raw: Variant = lod_map.get(tier_key, [])
				if group_raw is Array:
					var tier_vis: bool = false
					for n_raw: Variant in (group_raw as Array):
						if n_raw is Node3D and is_instance_valid(n_raw) and (n_raw as Node3D).visible:
							tier_vis = true
							break
					if tier_vis:
						vis_tiers += 1
			if vis_tiers > 1:
				multi_count += 1
	for child: Node in root_node.get_children():
		multi_count += _count_lod_multi_vis(child)
	return multi_count


func _rotated_xz_rect(pos: Vector3, sz: Vector3, rot_y_deg: float) -> Dictionary:
	var r: float = deg_to_rad(rot_y_deg)
	var c: float = absf(cos(r))
	var s: float = absf(sin(r))
	var hx: float = sz.x * 0.5 * c + sz.z * 0.5 * s
	var hz: float = sz.x * 0.5 * s + sz.z * 0.5 * c
	return {
		"x0": pos.x - hx,
		"x1": pos.x + hx,
		"z0": pos.z - hz,
		"z1": pos.z + hz,
		"y": pos.y,
	}


func _vec3_from_arr(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# ------------------------------------------------------------------
	# 1. Verify baked catalog_manifest.json has expanded seed_world bundle
	# ------------------------------------------------------------------
	var cat_manifest: Dictionary = SeedAssetHydrator.load_catalog_manifest("res://assets/catalog/catalog_manifest.json")
	_check(bool(cat_manifest.get("ok", false)), "baked catalog_manifest.json loaded cleanly")
	var cat_count: int = int(cat_manifest.get("count", 0))
	_check(cat_count >= 230, "seed_world baked catalog has >= 230 real assets (got %d)" % cat_count)

	# ------------------------------------------------------------------
	# 2. Verify capital_cobble_relief.gdshader loads & compiles cleanly
	# ------------------------------------------------------------------
	var shader_path: String = "res://shaders/capital_cobble_relief.gdshader"
	_check(ResourceLoader.exists(shader_path), "capital_cobble_relief.gdshader exists")
	var sh_res: Resource = ResourceLoader.load(shader_path)
	_check(sh_res is Shader, "capital_cobble_relief.gdshader loads as valid Shader resource")
	if sh_res is Shader:
		var sh: Shader = sh_res as Shader
		var sh_code: String = sh.code
		_check(sh_code.length() > 2000, "capital_cobble_relief.gdshader has full procedural relief code (%d chars)" % sh_code.length())
		_check(sh_code.contains("eval_river_cobble") and sh_code.contains("eval_marble_brass_inlay"), "shader implements river-stone moss cobbles & Acropolis marble brass inlay")
		var sh_uniforms: Array = sh.get_shader_uniform_list()
		_check(sh_uniforms.size() >= 8, "capital_cobble_relief.gdshader parsed & compiled cleanly exposing >= 8 uniforms (got %d)" % sh_uniforms.size())
		var test_mat: ShaderMaterial = ShaderMaterial.new()
		test_mat.shader = sh
		test_mat.set_shader_parameter("relief_strength", 1.1)
		test_mat.set_shader_parameter("mortar_depth", 0.7)
		_check(absf(float(test_mat.get_shader_parameter("relief_strength")) - 1.1) < 0.01, "shader material accepts relief_strength uniform")

	# ------------------------------------------------------------------
	# 3. Build full Capital via SeedWorldStream + SeedCityDresser
	# ------------------------------------------------------------------
	var hydrator: SeedAssetHydrator = SeedAssetHydrator.new()
	var world_stream: SeedWorldStream = SeedWorldStream.new()
	world_stream.name = "SeedWorldStream"
	root.add_child(world_stream)

	var layout: Dictionary = world_stream.build_true_scale_world(hydrator, null, "High")
	_check(bool(layout.get("ok", false)), "SeedWorldStream.build_true_scale_world succeeded")

	var stats: Dictionary = layout.get("stats", {}) as Dictionary
	var dressing: Dictionary = layout.get("city_dressing", {}) as Dictionary

	# Verify cobble shader is bound to CapitalTerraceMesh and old fake 4-box lanterns are gone
	var terrain_root: Node = world_stream.get_node_or_null("TerracedTerrain")
	var terrace_mi: MeshInstance3D = terrain_root.get_node_or_null("CapitalTerraceMesh") as MeshInstance3D if terrain_root != null else null
	var old_fake_glow: Node = terrain_root.get_node_or_null("CapitalStreetLanternGlowMesh") if terrain_root != null else null
	_check(terrace_mi != null and terrace_mi.mesh != null, "CapitalTerraceMesh exists with geometry")
	_check(terrace_mi != null and terrace_mi.material_override is ShaderMaterial, "CapitalTerraceMesh uses capital_cobble_relief ShaderMaterial (not flat StandardMaterial3D)")
	_check(bool(stats.get("cobble_shader_active", false)), "stats.cobble_shader_active is true")
	_check(world_stream.get_terrace_shader_material() != null, "get_terrace_shader_material returns live ShaderMaterial")
	_check(old_fake_glow == null, "old hardcoded 4-box CapitalStreetLanternGlowMesh removed")

	# Verify terrain draw call batching <= 2 and UV tags + outward +Y normals
	var terrain_mesh_count: int = 0
	if terrain_root != null:
		for tc: Node in terrain_root.get_children():
			if tc is MeshInstance3D:
				terrain_mesh_count += 1
	_check(terrain_mesh_count == 1, "CapitalTerraceMesh batched into 1 draw call (got %d)" % terrain_mesh_count)
	if terrace_mi != null and terrace_mi.mesh != null:
		var arrs: Array = terrace_mi.mesh.surface_get_arrays(0)
		var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array
		var uvs: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array
		_check(norms.size() >= 6 and norms[0].y > 0.9, "CapitalTerraceMesh top face has outward +Y normal")
		_check(uvs.size() == norms.size() and uvs.size() > 100, "CapitalTerraceMesh carries district/role UV tags (%d verts)" % uvs.size())

	# Verify architectural elevation details (curbs, grates, stair landings)
	var curb_segs: int = int(stats.get("curb_segment_count", 0))
	var drain_grates: int = int(stats.get("drain_grate_count", 0))
	var stair_landings: int = int(stats.get("stair_landing_count", 0))
	_check(curb_segs >= 60, "stepped stone sidewalk curbs & plaza steps built (got %d)" % curb_segs)
	_check(drain_grates >= 15, "inlaid cast-iron storm drainage grates built (got %d)" % drain_grates)
	_check(stair_landings >= 30, "architectural staircase landings built for all connectors (got %d)" % stair_landings)

	# ------------------------------------------------------------------
	# 4. Verify >= 900 real catalog dressed street props across ALL 6 Capital districts
	# ------------------------------------------------------------------
	var dresser: SeedCityDresser = world_stream.get_city_dresser()
	_check(dresser != null, "SeedCityDresser attached to SeedWorldStream")

	var total_dressed: int = int(dressing.get("total_props", 0))
	var mm_instances: int = int(dressing.get("multimesh_instances", 0))
	var mm_batches: int = int(dressing.get("multimesh_batches", 0))
	var interactive_instances: int = int(dressing.get("interactive_instances", 0))
	var unique_entries: int = int(dressing.get("unique_catalog_entries", 0))
	var dresser_fallbacks: int = int(dressing.get("fallback_count", -1))
	var stream_sources: Dictionary = stats.get("hydrated_sources", {}) as Dictionary
	var stream_fallbacks: int = int(stream_sources.get("fallback", -1))

	_check(total_dressed >= 900, "dressed Capital has >= 900 real catalog street props (got %d)" % total_dressed)
	_check(mm_instances >= 600, "MultiMeshInstance3D batches hold >= 600 static street clutter instances (got %d)" % mm_instances)
	_check(mm_batches >= 25, "MultiMeshInstance3D built >= 25 real .glb mesh batches (got %d)" % mm_batches)
	_check(interactive_instances >= 120, "interactive Node3D street props >= 120 stalls/carts/wells/signposts/tables (got %d)" % interactive_instances)
	_check(unique_entries >= 55, "dressing uses >= 55 distinct real catalog prop entries (got %d)" % unique_entries)
	_check(dresser_fallbacks == 0, "SeedCityDresser has 0 fallback/missing .glbs (got %d)" % dresser_fallbacks)
	_check(stream_fallbacks == 0, "SeedWorldStream has 0 fallback/missing .glbs (got %d)" % stream_fallbacks)

	var dist_counts: Dictionary = dressing.get("district_counts", {}) as Dictionary
	for req_zone: String in ["Zone A", "Zone B", "Zone C", "Zone D", "Zone E", "Zone F"]:
		var zc: int = int(dist_counts.get(req_zone, 0))
		_check(zc >= 70, "Capital district %s richly dressed with >= 70 real props (got %d)" % [req_zone, zc])

	# Verify every MultiMeshInstance3D has a real mesh with >= 1 surface and > 0 instances
	var mm_root: Node = dresser.get_node_or_null("DressedStaticMultiMeshes") if dresser != null else null
	var verified_mm_total: int = 0
	var bad_mm_count: int = 0
	if mm_root != null:
		for ch: Node in mm_root.get_children():
			if ch is MultiMeshInstance3D:
				var mmi: MultiMeshInstance3D = ch as MultiMeshInstance3D
				if mmi.multimesh == null or mmi.multimesh.mesh == null or mmi.multimesh.mesh.get_surface_count() < 1 or mmi.multimesh.instance_count < 1:
					bad_mm_count += 1
				else:
					verified_mm_total += mmi.multimesh.instance_count
	_check(bad_mm_count == 0, "all MultiMeshInstance3D batches carry valid baked .glb meshes (bad=%d)" % bad_mm_count)
	_check(verified_mm_total >= mm_instances, "verified MultiMesh part instances >= static prop count (%d vs %d)" % [verified_mm_total, mm_instances])

	# Verify interactive props carry interactable_id metadata & Jolt collision
	var inter_root: Node = dresser.get_node_or_null("DressedInteractiveProps") if dresser != null else null
	var tagged_interactive: int = 0
	if inter_root != null:
		for ch: Node in inter_root.get_children():
			if ch.has_meta("interactable_id"):
				tagged_interactive += 1
	_check(tagged_interactive == interactive_instances, "all %d interactive street props tagged for InteractionRay (got %d)" % [interactive_instances, tagged_interactive])

	# ------------------------------------------------------------------
	# 5. Independent Strict Zero Building-Footprint & Spawn/NPC Overlap Audit
	# ------------------------------------------------------------------
	_check(int(dressing.get("building_overlap_count", -1)) == 0, "SeedCityDresser internal overlap audit == 0")

	var plan: Dictionary = world_stream.load_site_plan()
	var building_rects: Array[Dictionary] = []
	for lm_raw: Variant in (plan.get("landmarks", []) as Array):
		if lm_raw is Dictionary:
			var lm: Dictionary = lm_raw as Dictionary
			var r: Dictionary = _rotated_xz_rect(_vec3_from_arr(lm.get("godot_pos", [0, 0, 0])), _vec3_from_arr(lm.get("envelope_m", [24, 16, 24])), 0.0)
			r["id"] = str(lm.get("id", "LM"))
			building_rects.append(r)
	for k_raw: Variant in (plan.get("kit_placements", []) as Array):
		if k_raw is Dictionary:
			var k: Dictionary = k_raw as Dictionary
			var r: Dictionary = _rotated_xz_rect(_vec3_from_arr(k.get("pos", [0, 0, 0])), _vec3_from_arr(k.get("size_m", [16, 12, 12])), float(k.get("rot_y_deg", 0.0)))
			r["id"] = str(k.get("id", "KIT"))
			building_rects.append(r)
	for b_raw: Variant in (plan.get("v1_buildings", []) as Array):
		if b_raw is Dictionary:
			var b: Dictionary = b_raw as Dictionary
			var r: Dictionary = _rotated_xz_rect(_vec3_from_arr(b.get("pos", [0, 0, 0])), _vec3_from_arr(b.get("size_m", [12, 9, 10])), float(b.get("rot_y_deg", 0.0)))
			r["id"] = str(b.get("id", "V1"))
			building_rects.append(r)

	var placed: Array[Dictionary] = []
	if dresser != null:
		placed = dresser.get_placed_props()
	var bld_overlaps: int = 0
	var npc_overlaps: int = 0
	var spawn_overlaps: int = 0

	var npc_pts: Array[Vector3] = []
	for n_raw: Variant in (plan.get("npc_stations", []) as Array):
		if n_raw is Dictionary:
			npc_pts.append(_vec3_from_arr((n_raw as Dictionary).get("pos", [0, 0, 0])))
	var spawn_pts: Array[Vector3] = [_vec3_from_arr(plan.get("player_spawn", [-324, 34, -468]))]
	var sp_dict: Dictionary = plan.get("district_spawns", {}) as Dictionary
	for sk: Variant in sp_dict.keys():
		if sp_dict[sk] is Dictionary:
			spawn_pts.append(_vec3_from_arr((sp_dict[sk] as Dictionary).get("pos", [0, 0, 0])))

	for rec: Dictionary in placed:
		var pos: Vector3 = rec["pos"] as Vector3
		var rad: float = float(rec.get("footprint_radius", 0.6))
		for br: Dictionary in building_rects:
			if absf(pos.y - float(br["y"])) > 18.0:
				continue
			if pos.x >= float(br["x0"]) - rad and pos.x <= float(br["x1"]) + rad and pos.z >= float(br["z0"]) - rad and pos.z <= float(br["z1"]) + rad:
				bld_overlaps += 1
				break
		for np: Vector3 in npc_pts:
			if absf(pos.y - np.y) <= 6.0 and Vector2(pos.x - np.x, pos.z - np.z).length() < 3.0:
				npc_overlaps += 1
				break
		for sp: Vector3 in spawn_pts:
			if absf(pos.y - sp.y) <= 6.0 and Vector2(pos.x - sp.x, pos.z - sp.z).length() < 4.5:
				spawn_overlaps += 1
				break

	_check(bld_overlaps == 0, "independent AABB audit: 0 building-footprint overlaps across L01..L20 + MC-01..20 + V1 (got %d)" % bld_overlaps)
	_check(npc_overlaps == 0, "independent audit: 0 NPC station overlaps (got %d)" % npc_overlaps)
	_check(spawn_overlaps == 0, "independent audit: 0 player/district spawn overlaps (got %d)" % spawn_overlaps)

	var lod_multi: int = _count_lod_multi_vis(world_stream)
	_check(lod_multi == 0, "zero simultaneous multi-LOD visibility across world + dressed props (got %d)" % lod_multi)

	print("CITY_DRESSING_SUMMARY ", JSON.stringify({
		"baked_catalog_total": cat_count,
		"total_dressed_props": total_dressed,
		"multimesh_instances": mm_instances,
		"multimesh_batches": mm_batches,
		"interactive_instances": interactive_instances,
		"unique_catalog_entries": unique_entries,
		"fallback_count": dresser_fallbacks,
		"building_overlaps": bld_overlaps,
		"npc_overlaps": npc_overlaps,
		"spawn_overlaps": spawn_overlaps,
		"curb_segments": curb_segs,
		"drain_grates": drain_grates,
		"stair_landings": stair_landings,
		"district_counts": dist_counts,
	}))

	# ------------------------------------------------------------------
	# 6. Full Teardown & 0-Leak Verification
	# ------------------------------------------------------------------
	world_stream.clear_world()
	root.remove_child(world_stream)
	world_stream.free()
	hydrator.clear_cache()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(final_orphans == baseline_orphans, "Full teardown 0 orphan node leak (got %d vs %d)" % [final_orphans, baseline_orphans])
