extends SceneTree
## Headless Wave 5 V5-10 verification:
## Commercial Street, Post Road & Natural Shoulder Ownership (Godot runtime).
##
## Uses direct `preload()` so it runs cleanly on cold worktrees without `.godot/`.

const SurfacePatchStreamerScript = preload("res://scripts/seed_surface_patch_streamer.gd")
const StreetBuilderScript = preload("res://scripts/seed_street_builder.gd")

var _passed: int = 0
var _failed: int = 0


func _assert(cond: bool, label: String) -> void:
	if cond:
		_passed += 1
		print("[PASS] %s" % label)
	else:
		_failed += 1
		printerr("[FAIL] %s" % label)


class MockTerrainStreamer:
	extends Node3D
	const CHUNK_SIZE_M: float = 32.0
	var _chunks: Dictionary = {}

	func add_chunk(cx: int, cz: int, mesh: ArrayMesh) -> MeshInstance3D:
		var chunk_node := Node3D.new()
		chunk_node.name = "TerrainChunk_%d_%d" % [cx, cz]
		chunk_node.position = Vector3(float(cx) * CHUNK_SIZE_M, 0.0, float(cz) * CHUNK_SIZE_M)
		var mi := MeshInstance3D.new()
		mi.name = "VoxelSurfaceMesh"
		mi.mesh = mesh
		chunk_node.add_child(mi)
		add_child(chunk_node)
		_chunks[Vector2i(cx, cz)] = chunk_node
		return mi

	func get_chunk_node(cx: int, cz: int) -> Node3D:
		return _chunks.get(Vector2i(cx, cz), null) as Node3D

	func get_surface_patch_receiver(_world_pos: Vector3, _expected_rev: int) -> Material:
		var chunk: Node3D = _chunks.get(Vector2i(0, 0), null) as Node3D
		if chunk == null:
			return null
		var mi: MeshInstance3D = chunk.get_node_or_null("VoxelSurfaceMesh") as MeshInstance3D
		return mi.get_active_material(0) if mi != null else null


func _make_base_terrain_chunk_mesh(ground_y: float, base_mat: Material) -> ArrayMesh:
	# 32 m x 32 m flat green base terrain grid (1 m cells -> 2048 ground triangles)
	# + 1 elevated overpass triangle at ground_y + 5.0 m + 1 vertical cliff face!
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var base_green := Color(0.24, 0.41, 0.21, 1.0)
	for iz: int in range(32):
		for ix: int in range(32):
			var x0: float = float(ix)
			var z0: float = float(iz)
			var p00 := Vector3(x0, ground_y, z0)
			var p10 := Vector3(x0 + 1.0, ground_y, z0)
			var p11 := Vector3(x0 + 1.0, ground_y, z0 + 1.0)
			var p01 := Vector3(x0, ground_y, z0 + 1.0)
			for tri_p: Vector3 in [p00, p10, p11, p00, p11, p01]:
				st.set_normal(Vector3.UP)
				st.set_color(base_green)
				st.add_vertex(tri_p)
	# Overpass bridge triangle well above vertical clip band (must survive!)
	for op: Vector3 in [
		Vector3(2.0, ground_y + 5.0, 2.0),
		Vector3(6.0, ground_y + 5.0, 2.0),
		Vector3(4.0, ground_y + 5.0, 6.0),
	]:
		st.set_normal(Vector3.UP)
		st.set_color(Color(0.65, 0.62, 0.56, 1.0))
		st.add_vertex(op)
	# Vertical cliff wall triangle (normal.y == 0.0 -> must survive!)
	for cp: Vector3 in [
		Vector3(3.0, ground_y - 1.0, 3.0),
		Vector3(5.0, ground_y - 1.0, 3.0),
		Vector3(4.0, ground_y + 0.5, 3.0),
	]:
		st.set_normal(Vector3(0.0, 0.0, 1.0))
		st.set_color(Color(0.45, 0.42, 0.38, 1.0))
		st.add_vertex(cp)

	var mesh: ArrayMesh = st.commit()
	mesh.surface_set_material(0, base_mat)
	return mesh


func _make_commercial_patch_packet(ground_y: float) -> Dictionary:
	# Synthesizes a valid v2 50 mm commercial cross-section SurfacePatch packet covering [0..8, 0..8]:
	# z in [0.0, 3.5] carriageway (zone=1, kit=7)
	# z in [3.5, 3.8] gutter (zone=2, kit=10, y - 0.070)
	# z in [3.8, 3.95] curb (zone=3, kit=12, y + 0.130)
	# z in [3.95, 5.15] sidewalk (zone=4, kit=13, y + 0.135)
	# z in [5.15, 6.15] frontage (zone=7, kit=14, y + 0.140)
	# z in [6.15, 8.0] natural margin (zone=0, kit=0, y)
	var bands: Array[Dictionary] = [
		{"z0": 0.0, "z1": 3.5, "y": ground_y + 0.04, "zone": 1.0, "grade": 1.0, "kp": 7.0, "ks": 10.0},
		{"z0": 3.5, "z1": 3.8, "y": ground_y - 0.070, "zone": 2.0, "grade": 1.0, "kp": 10.0, "ks": 11.0},
		{"z0": 3.8, "z1": 3.95, "y": ground_y + 0.130, "zone": 3.0, "grade": 1.0, "kp": 12.0, "ks": 13.0},
		{"z0": 3.95, "z1": 5.15, "y": ground_y + 0.135, "zone": 4.0, "grade": 1.0, "kp": 13.0, "ks": 14.0},
		{"z0": 5.15, "z1": 6.15, "y": ground_y + 0.140, "zone": 7.0, "grade": 1.0, "kp": 14.0, "ks": 13.0},
		{"z0": 6.15, "z1": 8.0, "y": ground_y, "zone": 0.0, "grade": 255.0, "kp": 0.0, "ks": 1.0},
	]
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var custom0 := PackedFloat32Array()
	var custom1 := PackedFloat32Array()
	var custom2 := PackedFloat32Array()
	var uv2 := PackedVector2Array()
	var indices := PackedInt32Array()

	for b: Dictionary in bands:
		var base_v: int = positions.size()
		var y: float = float(b["y"])
		var z0: float = float(b["z0"])
		var z1: float = float(b["z1"])
		var quad: Array[Vector3] = [
			Vector3(0.0, y, z0),
			Vector3(8.0, y, z0),
			Vector3(8.0, y, z1),
			Vector3(0.0, y, z1),
		]
		for p: Vector3 in quad:
			positions.append(p)
			normals.append(Vector3.UP)
			colors.append(Color(0.60, 0.57, 0.52, 0.15))
			custom0.append_array([0.8, 0.0, 0.2, 0.0])
			custom1.append_array([0.0, 0.1, 0.2, 0.0])
			custom2.append_array([p.x, p.z, float(b["zone"]), float(b["grade"])])
			uv2.append(Vector2(float(b["kp"]), float(b["ks"])))
		indices.append_array([base_v, base_v + 1, base_v + 2, base_v, base_v + 2, base_v + 3])

	var zone_counts := PackedInt32Array()
	zone_counts.resize(15)
	zone_counts.fill(0)
	zone_counts[1] = 11200
	zone_counts[2] = 960
	zone_counts[3] = 480
	zone_counts[4] = 3840
	zone_counts[7] = 3200
	zone_counts[0] = 5920

	# Pack 2 sample grass tufts and 2 sample pebbles to verify MultiMesh mesh types too.
	var grass_buf := PackedFloat32Array([
		0.05, 0.0, 0.0, 2.0,  0.0, 0.10, 0.0, ground_y + 0.05,  0.0, 0.0, 0.04, 7.0,  0.30, 0.42, 0.20, 1.0,
		0.05, 0.0, 0.0, 6.0,  0.0, 0.12, 0.0, ground_y + 0.06,  0.0, 0.0, 0.04, 7.4,  0.32, 0.44, 0.21, 1.0,
	])
	var gravel_buf := PackedFloat32Array([
		0.05, 0.0, 0.0, 1.5,  0.0, 0.02, 0.0, ground_y + 0.003, 0.0, 0.0, 0.04, 6.6,  0.46, 0.42, 0.36, 1.0,
		0.03, 0.0, 0.0, 1.6,  0.0, 0.012, 0.0, ground_y + 0.002, 0.0, 0.0, 0.025, 6.7, 0.44, 0.40, 0.34, 1.0,
	])

	return {
		"ok": true,
		"material_layout_version": 2,
		"pitch_mm": 50,
		"stride": 1,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"custom0": custom0,
		"custom1": custom1,
		"custom2": custom2,
		"uv2": uv2,
		"indices": indices,
		"zone_counts": zone_counts,
		"grass": grass_buf,
		"grass_instances": 2,
		"gravel": gravel_buf,
		"gravel_instances": 2,
		"min_height_m": ground_y - 0.070,
		"max_height_m": ground_y + 0.140,
		"height_span_m": 0.210,
		"min_structural_delta_mm": -70,
		"max_structural_delta_mm": 140,
		"structural_relief_span_mm": 210,
		"max_curb_step_up_mm": 130,
		"all_curb_steps_walkable": true,
	}


func _test_v5_02_binding_alignment() -> void:
	var binding_path: String = ProjectSettings.globalize_path("res://../data/asset_standards/surface_binding.v2.json")
	_assert(FileAccess.file_exists(binding_path), "surface_binding.v2.json exists")
	if not FileAccess.file_exists(binding_path):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(binding_path))
	_assert(parsed is Dictionary, "surface_binding.v2.json parses cleanly")
	var layers: Array = (parsed as Dictionary).get("layers", []) as Array
	_assert(layers.size() == 24, "surface_binding.v2.json declares 24 layers")
	for entry_v: Variant in layers:
		var entry: Dictionary = entry_v as Dictionary
		var id_name: String = str(entry["kitId"])
		var idx: int = int(entry["layerIndex"])
		_assert(
			StreetBuilderScript.SURFACE_KIT_IDS.has(id_name)
			and int(StreetBuilderScript.SURFACE_KIT_IDS[id_name]) == idx,
			"StreetBuilder kit '%s' matches V5-02 index %d" % [id_name, idx]
		)


func _test_surface_patch_streamer_ownership_and_clipping() -> void:
	var host := Node3D.new()
	root.add_child(host)

	var base_mat: Material = SeedGroundMaterial.shared()
	var terrain := MockTerrainStreamer.new()
	host.add_child(terrain)
	var orig_mesh: ArrayMesh = _make_base_terrain_chunk_mesh(12.0, base_mat)
	var chunk_mi: MeshInstance3D = terrain.add_chunk(0, 0, orig_mesh)
	var orig_tri_count: int = orig_mesh.surface_get_arrays(0)[Mesh.ARRAY_VERTEX].size() / 3
	_assert(orig_tri_count == 2050, "mock base terrain chunk starts with 2050 triangles")

	var streamer: Node3D = SurfacePatchStreamerScript.new() as Node3D
	host.add_child(streamer)
	streamer.call("set_terrain_streamer", terrain)

	var pkt: Dictionary = _make_commercial_patch_packet(12.0)
	var rec: Dictionary = streamer.call("install_packet", Vector2i(0, 0), pkt, base_mat, [1, 18000, 192, 128, true]) as Dictionary

	_assert(bool(rec.get("ok", false)), "commercial SurfacePatch packet installs cleanly")
	_assert(int(rec.get("pitch_mm", 0)) == 50, "installed packet preserves pitch_mm = 50")
	_assert(int(rec.get("stride", 0)) == 1, "installed packet preserves stride = 1")
	_assert(int(rec.get("owned_cells", 0)) == 25600, "all 25600 patch cells are explicitly owned")
	_assert(int(rec.get("unowned_cells", -1)) == 0, "unowned_cells == 0")
	_assert(int(rec.get("unintended_base_exposure_cells", -1)) == 0, "unintended_base_exposure_cells == 0")

	var own_stats: Dictionary = streamer.call("get_ownership_stats") as Dictionary
	_assert(int(own_stats.get("clipped_terrain_chunks", 0)) == 1, "overlapping base terrain chunk was clipped")
	_assert(int(own_stats.get("clipped_base_triangles", 0)) == 128, "exact 8x8 m covered slab (128 tris) clipped from 32x32 m base chunk")
	_assert(int(own_stats.get("kept_base_triangles", 0)) == 2050 - 128, "uncovered terrain + overpass + vertical cliff preserved (1922 tris)")
	_assert(int(own_stats.get("exposed_covered_triangles", -1)) == 0, "zero covered base triangles remain exposed after clipping")
	_assert(chunk_mi.mesh != orig_mesh, "original cached ArrayMesh was NOT mutated in place")
	_assert(chunk_mi.get_active_material(0) == base_mat, "clipped terrain chunk preserves receiver Material 0")

	# Verify non-box sculpted pebble mesh & multi-blade grass tuft mesh
	var tile_root: Node3D = rec.get("root") as Node3D
	var gravel_mm: MultiMeshInstance3D = tile_root.get_node_or_null("Gravel") as MultiMeshInstance3D
	var grass_mm: MultiMeshInstance3D = tile_root.get_node_or_null("Grass") as MultiMeshInstance3D
	_assert(gravel_mm != null and gravel_mm.multimesh != null, "Gravel MultiMesh mounted")
	_assert(not (gravel_mm.multimesh.mesh is BoxMesh), "gravel scatter uses sculpted pebble ArrayMesh, NOT BoxMesh cubes")
	_assert(gravel_mm.multimesh.mesh is ArrayMesh, "gravel scatter mesh is ArrayMesh")
	var pebble_verts: PackedVector3Array = (gravel_mm.multimesh.mesh as ArrayMesh).surface_get_arrays(0)[Mesh.ARRAY_VERTEX] as PackedVector3Array
	_assert(pebble_verts.size() / 3 >= 12, "sculpted pebble has >= 12 faceted faces (%d)" % (pebble_verts.size() / 3))
	_assert(grass_mm != null and grass_mm.multimesh.mesh is ArrayMesh and not (grass_mm.multimesh.mesh is PrismMesh), "grass scatter uses multi-blade ArrayMesh tuft")

	# Evicting resident patch must restore the exact original ArrayMesh reference!
	streamer.call("_clear_resident")
	_assert(chunk_mi.mesh == orig_mesh, "evicting SurfacePatch restores exact original base ArrayMesh")
	var post_stats: Dictionary = streamer.call("get_ownership_stats") as Dictionary
	_assert(int(post_stats.get("clipped_terrain_chunks", -1)) == 0, "clipped terrain chunk map clean after eviction")

	root.remove_child(host)
	host.free()


func _test_street_builder_cross_section_and_junction_ownership() -> void:
	# 1. Verify cross-section contracts across main_axis, normal_street (commercial), and steep_street
	for case_d: Dictionary in [
		{"kind": "main_axis", "w": 15.0, "profile": "inner_city"},
		{"kind": "normal_street", "w": 10.5, "profile": "commercial"},
		{"kind": "steep_street", "w": 7.5, "profile": "guild"},
	]:
		var sec: Dictionary = StreetBuilderScript.resolve_street_cross_section(
			str(case_d["kind"]),
			float(case_d["w"]),
			str(case_d["profile"]),
			false
		)
		var ch: float = float(sec["curb_h"])
		var gd: float = float(sec["gutter_depth_m"])
		_assert(ch >= 0.10 and ch <= 0.15, "%s curb height %.3f m in [0.10, 0.15]" % [case_d["kind"], ch])
		_assert(gd <= -0.05 and gd >= -0.10, "%s gutter depth %.3f m in [-0.10, -0.05]" % [case_d["kind"], gd])
		for band: Dictionary in sec["bands"]:
			var kp: int = int(band.get("kit_primary", -1))
			var ks: int = int(band.get("kit_secondary", -1))
			_assert(kp >= 0 and kp < 24 and ks >= 0 and ks < 24, "%s band '%s' uses valid 0..23 V5-02 kits" % [case_d["kind"], band["zone"]])

	# 2. Build a real commercial street intersection network (MainAxis E-W + Commercial N-S + StairStreet)
	var graph: Dictionary = {
		"nodes": [
			{"id": "n_w", "position_xyz": [-24.0, 12.0, 0.0]},
			{"id": "n_e", "position_xyz": [24.0, 12.0, 0.0]},
			{"id": "n_n", "position_xyz": [0.0, 12.0, -24.0]},
			{"id": "n_s", "position_xyz": [0.0, 12.0, 24.0]},
			{"id": "n_st0", "position_xyz": [28.0, 12.0, 0.0]},
			{"id": "n_st1", "position_xyz": [38.0, 14.25, 0.0]},
		],
		"edges": [
			{
				"id": "e_axis_l05_to_market",
				"kind": "main_axis",
				"from": "n_w",
				"to": "n_e",
				"width_m": 14.5,
				"layer": 0,
				"district_profile": "market",
			},
			{
				"id": "e_mkt_lane_west_promenade",
				"kind": "normal_street",
				"from": "n_n",
				"to": "n_s",
				"width_m": 10.5,
				"layer": 0,
				"district_profile": "commercial",
			},
			{
				"id": "e_market_steps",
				"kind": "stair_street",
				"from": "n_st0",
				"to": "n_st1",
				"width_m": 4.5,
				"layer": 0,
			},
		],
	}
	var net: Node3D = StreetBuilderScript.build_street_network(graph, null)
	_assert(net != null, "StreetNetwork builds cleanly")
	var net_stats: Dictionary = net.get_meta("stats", {}) as Dictionary
	var own: Dictionary = StreetBuilderScript.build_street_owner_mask(net)

	_assert(int(own.get("owner_count", 0)) == 3, "all 3 ground-level street edges registered in owner mask")
	_assert(is_zero_approx(float(own.get("unowned_area_m2", 1.0))), "street network unowned_area_m2 == 0.0")
	_assert(int(own.get("unintended_base_exposure", -1)) == 0, "street network unintended_base_exposure == 0")
	_assert(int(own.get("junction_clips", 0)) > 0, "secondary intersecting street clipped cleanly at junction (%d clips)" % int(own.get("junction_clips", 0)))
	_assert(int(own.get("curb_openings", 0)) > 0, "primary street opens flush curb mouth for side street (%d openings)" % int(own.get("curb_openings", 0)))
	_assert(int(net_stats.get("triangle_count", 0)) > 100, "street network emitted real geometry")
	_assert(int(net_stats.get("collider_count", 0)) >= 3, "street network emitted walkable colliders")

	# Verify ZERO raw dark-green greenbelt flat slab color (Color(0.32, 0.42, 0.26)) leaked onto StreetDeckPlinthMesh
	var raw_green_verts: int = 0
	var streets_group: Node3D = net.get_node("ClimbingStreets") as Node3D
	var saw_grates: bool = false
	var stair_compliant: bool = false
	for child: Node in streets_group.get_children():
		var deck: MeshInstance3D = child.get_node_or_null("StreetDeckPlinthMesh") as MeshInstance3D
		if deck != null and deck.mesh is ArrayMesh and deck.mesh.get_surface_count() > 0:
			var cols: Variant = deck.mesh.surface_get_arrays(0)[Mesh.ARRAY_COLOR]
			if cols is PackedColorArray:
				for c: Color in (cols as PackedColorArray):
					if c.g > c.r + 0.05 and c.g > c.b + 0.05:
						raw_green_verts += 1
		if child.get_node_or_null("StreetDrainGratePlinthMesh") != null:
			saw_grates = true
		if child.has_meta("stair_metrics"):
			var sm: Dictionary = child.get_meta("stair_metrics") as Dictionary
			stair_compliant = bool(sm.get("avatar_step_compliant", false)) and float(sm.get("riser_m", 1.0)) <= 0.30
	_assert(raw_green_verts == 0, "zero unframed green base-slab vertices on StreetDeckPlinthMesh")
	_assert(saw_grates, "commercial streets include cast-iron storm grates (StreetDrainGratePlinthMesh)")
	_assert(stair_compliant, "stair street riser height stays walkable (<= 0.30 m)")

	# Verify base-slab triangle clipping against street owner mask
	var base_tris: Array = [
		# Directly under MainAxis carriageway -> MUST clip
		{"positions": [Vector3(-10.0, 12.0, -1.0), Vector3(-9.0, 12.0, -1.0), Vector3(-9.5, 12.0, 1.0)], "normal": Vector3.UP},
		# Directly under intersection hub -> MUST clip
		{"positions": [Vector3(-1.0, 12.0, -1.0), Vector3(1.0, 12.0, -1.0), Vector3(0.0, 12.0, 1.0)], "normal": Vector3.UP},
		# Far outside street corridors -> MUST keep
		{"positions": [Vector3(-18.0, 12.0, 18.0), Vector3(-17.0, 12.0, 18.0), Vector3(-17.5, 12.0, 19.0)], "normal": Vector3.UP},
		# Elevated bridge overpass above MainAxis -> MUST keep
		{"positions": [Vector3(-5.0, 17.5, -1.0), Vector3(-4.0, 17.5, -1.0), Vector3(-4.5, 17.5, 1.0)], "normal": Vector3.UP},
	]
	var clip_res: Dictionary = StreetBuilderScript.clip_base_slab_triangles_against_streets(base_tris, own)
	_assert(int(clip_res.get("clipped_count", 0)) == 2, "clipped 2 covered base triangles beneath streets")
	_assert((clip_res.get("kept_triangles", []) as Array).size() == 2, "kept outside + overpass triangles")
	_assert(int(clip_res.get("covered_exposed_count", -1)) == 0, "zero covered triangles exposed beneath streets")

	net.free()


func _initialize() -> void:
	_test_v5_02_binding_alignment()
	_test_surface_patch_streamer_ownership_and_clipping()
	_test_street_builder_cross_section_and_junction_ownership()
	print("V5-10 Headless Summary: %d passed, %d failed" % [_passed, _failed])
	quit(0 if _failed == 0 else 1)
