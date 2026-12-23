extends SceneTree

## godot --headless --path godot --script res://tests/headless_vt_city.gd
const HOUSE := "c7_town_housing_rowhouse_t2"
const MIXED := "aldermere_slate_blue_and_terracotta"
var failures: int = 0


func _check(ok: bool, label: String) -> void:
	if not ok:
		failures += 1
		push_error(label)


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	SeedMountainCity.clear_v6_asset_cache()
	_check_city_patch()
	_check_grid_aligned_hlod()
	_check_bastion_hlod()
	_check_roof_variants()
	SeedMountainCity.clear_v6_asset_cache()
	print("headless_vt_city failures=%d" % failures)
	quit(1 if failures else 0)


func _check_city_patch() -> void:
	var houses: Array = []
	for i: int in range(4):
		houses.append({
			"block_id": "terrace", "placement_id": "bay_%d" % i,
			"entry_id": HOUSE if i < 2 else "vt_missing_house",
			"floor_y_m": 1.0, "center_xz": [i * 20.0, 0.0], "yaw_deg": i * 90.0,
			"catalog_bounds_m": [10.0, 9.0, 8.0],
		})
	var packet := {
		"schema_version": 7, "buildings": houses,
		"blocks": [{"block_id": "terrace", "roof_palette": MIXED}],
		"arcades": [{
			"id": "test_arcade", "polyline_xz": [[0.0, 28.0], [48.0, 28.0]],
			"base_elevation_m": 2.0, "top_elevation_m": 20.0, "tier_count": 2,
			"arch_span_m": 8.0, "recess_depth_m": 1.05, "wall_thickness_m": 3.4,
		}],
	}
	var hydrator := SeedAssetHydrator.new()
	var patch := SeedMountainCity.build_v6_composition_patch(packet, hydrator, {
		"surface": SeedMountainCity.create_surface_fixture({"base_y": 0.25}),
	})
	root.add_child(patch)
	var stats := SeedMountainCity.query_patch_stats(patch)
	_check(stats.building_count == 4 and stats.duplicate_model_loads == 0, "One load per entry")
	_check(stats.skipped_rejected_plinths == 0, "Grounded foundations")
	var block := patch.get_node("UrbanBlocks/Block_terrace")
	var baked_count := 0
	var fallback_count := 0
	for child: Node in block.get_children():
		var batch := child as MultiMeshInstance3D
		if batch == null:
			_check(false, "No loose geometry in the urban block")
			continue
		var mm := batch.multimesh
		_check(mm.instance_count == 2 and batch.get_child_count() == 0, "Batch instances, no window nodes")
		var near_mesh := mm.mesh
		var far_mesh := batch.get_meta("hlod_mesh_lod3") as Mesh
		_check(near_mesh == batch.get_meta("hlod_mesh_lod0"), "Original LOD0 in use")
		_check(batch.get_meta("hlod_tris_lod3") <= batch.get_meta("hlod_tris_lod0"), "No distant triangle growth")
		if batch.get_meta("entry_id") == HOUSE:
			baked_count += 1
			_check(mm.use_custom_data, "Hydrated house has per-placement finishes")
			var a := SeedMountainCity._urban_finish("bay_0", MIXED)
			var b := SeedMountainCity._urban_finish("bay_1", MIXED)
			_check(a != b and a == SeedMountainCity._urban_finish("bay_0", MIXED), "Stable variation")
			# The headless dummy renderer discards MultiMesh GPU buffer writes.
			if RenderingServer.get_rendering_device() != null:
				_check(mm.get_instance_custom_data(0).is_equal_approx(a) and mm.get_instance_custom_data(1).is_equal_approx(b), "Live instance data")
			continue
		fallback_count += 1
		_check(not mm.use_custom_data and near_mesh.get_surface_count() == 1, "Single fallback surface")
		_check(near_mesh.get_aabb().is_equal_approx(far_mesh.get_aabb()), "No change in silhouette bounds")
		_check(batch.get_meta("hlod_tris_lod1") <= 30 and batch.get_meta("hlod_tris_lod0") <= 800, "Fallback triangle budget")
		var arrays := near_mesh.surface_get_arrays(0)
		var colors: PackedColorArray = arrays[Mesh.ARRAY_COLOR]
		var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
		var panes := {}
		for i: int in range(vertices.size()):
			if absf(vertices[i].z - (4.0 - 0.1875)) < 0.001:
				panes[colors[i].to_html()] = true
		_check(panes.size() >= 3, "Recess includes glazing, reveals and sill")
	var rec: Dictionary = SeedMountainCity._v6_asset_parts_cache[HOUSE]
	_check(rec.hydrated_from != "procedural_v6" and baked_count == rec.parts.size(), "Baked parts preserved")
	_check(fallback_count == 1, "Only one missing-asset batch")
	var run := patch.get_node("VaultedArcades").get_child(0)
	var diag: Dictionary = run.get_meta("diagnostics")
	var macro := run.get_node("ArcadeRunAshlarMesh") as MeshInstance3D
	_check(diag.keystone_count > 0 and diag.mesh_part_count <= 4, "Arcade original four batch limit")
	_check_arcade_indices(run, diag.triangle_count)
	var data := macro.mesh.surface_get_arrays(0)
	var uv: PackedVector2Array = data[Mesh.ARRAY_TEX_UV]
	var col: PackedColorArray = data[Mesh.ARRAY_COLOR]
	var normals: PackedVector3Array = data[Mesh.ARRAY_NORMAL]
	var dressed := {}
	for i: int in range(uv.size()):
		if is_equal_approx(uv[i].x, 9.0) and normals[i].z > 0.99:
			dressed[col[i].to_html()] = true
	_check(macro.visibility_range_end > 200.0 and dressed.size() >= 3, "Dressed arch stones survive trim culling")
	patch.free()
	hydrator.clear_cache()


func _check_arcade_indices(run: Node, expected_triangles: int) -> void:
	var triangles := 0
	var degenerate := 0
	var reversed := 0
	for child: Node in run.get_children():
		if not child is MeshInstance3D:
			continue
		var mesh: Mesh = (child as MeshInstance3D).mesh
		for surface: int in range(mesh.get_surface_count()):
			var data := mesh.surface_get_arrays(surface)
			var vertices: PackedVector3Array = data[Mesh.ARRAY_VERTEX]
			var normals: PackedVector3Array = data[Mesh.ARRAY_NORMAL]
			var indices: PackedInt32Array = data[Mesh.ARRAY_INDEX]
			_check(indices.size() > 0 and indices.size() % 3 == 0, "Keep indexed arcade batches")
			for i: int in range(0, indices.size(), 3):
				var a := indices[i]
				var b := indices[i + 1]
				var c := indices[i + 2]
				var face := (vertices[c] - vertices[a]).cross(vertices[b] - vertices[a])
				triangles += 1
				if not face.is_finite() or face.length() <= 0.000001:
					degenerate += 1
				elif face.normalized().dot(normals[a]) < 0.98:
					reversed += 1
	print("arcade indexed triangles=%d degenerate=%d reversed=%d" % [triangles, degenerate, reversed])
	_check(triangles == expected_triangles and degenerate == 0 and reversed == 0, "Arcade index buffer and normals agree")


func _check_grid_aligned_hlod() -> void:
	var source := BoxMesh.new()
	source.size = Vector3.ONE * 4.0
	source.subdivide_width = 15
	source.subdivide_height = 15
	source.subdivide_depth = 15
	var data := source.get_mesh_arrays()
	var colors := PackedColorArray()
	for normal: Vector3 in data[Mesh.ARRAY_NORMAL]:
		colors.append(Color.RED if normal.y > 0.9 else Color.BLUE)
	data[Mesh.ARRAY_COLOR] = colors
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	var lod := SeedMountainCity._build_decimated_voxel_hlod_mesh(mesh, 1.0)
	_check(lod != mesh and lod.get_surface_count() == 1 and lod.get_aabb().is_equal_approx(mesh.get_aabb()), "Exact-grid HLOD bounds")
	var reduced := lod.surface_get_arrays(0)
	var verts: PackedVector3Array = reduced[Mesh.ARRAY_VERTEX]
	var norms: PackedVector3Array = reduced[Mesh.ARRAY_NORMAL]
	var cols: PackedColorArray = reduced[Mesh.ARRAY_COLOR]
	var outside := {}
	var leaks := 0
	for i: int in range(verts.size()):
		if absf(verts[i].dot(norms[i]) - 2.0) < 0.001:
			outside[Vector3i(norms[i].round())] = true
			if (norms[i].y > 0.9) != (cols[i].r > 0.9):
				leaks += 1
	_check(outside.size() == 6 and leaks == 0, "Six outer faces, separate roof and masonry colors")


func _check_bastion_hlod() -> void:
	# A five-cell tower with inset corners and full-width faces. A rectangular
	# bounding shell would block diagonal sight lines through the empty corners.
	var source := BoxMesh.new()
	source.size = Vector3.ONE * 8.75
	source.subdivide_width = 15
	source.subdivide_height = 15
	source.subdivide_depth = 15
	var data := source.get_mesh_arrays()
	var vertices: PackedVector3Array = data[Mesh.ARRAY_VERTEX]
	var max_diagonal := 0.0
	for i: int in range(vertices.size()):
		var v := vertices[i]
		var cut: float = 0.08 * minf(absf(v.x), absf(v.z))
		v -= Vector3(signf(v.x) * cut, 0.0, signf(v.z) * cut)
		vertices[i] = v
		max_diagonal = maxf(max_diagonal, absf(v.x) + absf(v.z))
	data[Mesh.ARRAY_VERTEX] = vertices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, data)
	var lod := SeedMountainCity._build_decimated_voxel_hlod_mesh(mesh, 1.75)
	_check(lod != mesh and lod.get_aabb().is_equal_approx(mesh.get_aabb()), "Bastion preserves width and height")
	_check(SeedMountainCity._estimate_mesh_triangles(lod) <= 408, "Bastion stays within the five-cell shell budget")
	var reduced := lod.surface_get_arrays(0)
	var worst := 0.0
	for point: Vector3 in reduced[Mesh.ARRAY_VERTEX]:
		worst = maxf(worst, absf(point.x) + absf(point.z))
	_check(worst <= max_diagonal + 0.001, "Bastion does not fill absent corners")


func _check_roof_variants() -> void:
	var bounds := Vector3(8.0, 12.0, 13.0)
	var profiles := {}
	for style: int in [0, 1, 2]:
		var mesh := SeedMountainCity._build_v6_pitched_building_mesh(bounds, MIXED, "limestone", style)
		var replay := SeedMountainCity._build_v6_pitched_building_mesh(bounds, MIXED, "limestone", style)
		var data := mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = data[Mesh.ARRAY_VERTEX]
		var norms: PackedVector3Array = data[Mesh.ARRAY_NORMAL]
		_check(verts == replay.surface_get_arrays(0)[Mesh.ARRAY_VERTEX], "Deterministic generation")
		_check(is_zero_approx(mesh.get_aabb().position.y), "House stands on the floor")
		for i: int in range(verts.size()):
			if is_equal_approx(verts[i].y, bounds.y) and absf(norms[i].x) > 0.1:
				_check(norms[i].y > 0.0, "Roof winding faces up")
				profiles[absf(verts[i].z)] = true
	_check(profiles.size() >= 2, "Both hipped and gabled ridge lengths")
