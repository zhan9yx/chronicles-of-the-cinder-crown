extends SceneTree

const Terrain = preload("res://scripts/seed_terrain_streamer.gd")
const Patches = preload("res://scripts/seed_surface_patch_streamer.gd")
const ROAD_PROBE := Vector3(-169.25, 12.0, -351.25)

var _checks: int = 0
var _failures: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "headless renderer")
	if not _check(ClassDB.class_exists("SeedSurfacePatchNode") and ClassDB.class_exists("SeedWorldGenNode"), "native extension provides both nodes"):
		_finish()
		return
	var stage := Node3D.new()
	root.add_child(stage)
	var world: Node = ClassDB.instantiate("SeedWorldGenNode") as Node
	var terrain := Terrain.new()
	var patches := Patches.new()
	stage.add_child(world)
	stage.add_child(terrain)
	stage.add_child(patches)
	var configured: Dictionary = terrain.configure_relief_v5(world, {}, null, null, null, {
		"seed": 314159,
		"quality_tier": "High",
		"max_habitat_tiles_per_frame": 0,
	})
	if not _check(bool(configured.get("ok", false)) and patches.configure(world, terrain), "live patch worker binds the shipped relief terrain"):
		stage.free()
		_finish()
		return
	patches.update_focus(ROAD_PROBE, "High")
	_check(int(patches.get_stats()["jobs_requested"]) == 0, "a cold receiver does not install or synchronously build patches")
	var record: Dictionary = await _stream(terrain, patches, ROAD_PROBE, "High")
	if _check(bool(record.get("ok", false)), "live worker returns a visible native road patch: %s" % str(patches.get_stats())):
		var rings: Dictionary = patches.get_stats()["rings"]
		print("R6 near road pitch_mm=%d stride=%d triangles=%d" % [record["pitch_mm"], record["stride"], record["triangles"]])
		_check(int(record["pitch_mm"]) == 50 and int(record["stride"]) == 1, "near road uses the 50 mm mesh grid")
		_check(int(record["road_cells"]) > 0 and (int(record["road_grade_mask"]) & 1) != 0, "authored ceremonial road selects wear data along its solved corridor")
		_check(int(record["paved_cells"]) > 0, "road packet includes actual paving cells")
		_check(int(record["triangles"]) <= 18000 and int(rings["near"]["cap"]) + int(rings["outer"]["cap"]) == 56000, "High reserves 18000 triangles near and caps the whole window at 56000")
		_check_contacts(terrain, record)
		var tile: Node3D = record["root"] as Node3D
		if RenderingServer.get_current_rendering_method() != "gl_compatibility":
			_check(tile.get_node_or_null("TreadDecal") is Decal, "road receives a native contact decal")
		var low: Dictionary = await _stream(terrain, patches, ROAD_PROBE, "Low")
		_check(bool(low.get("ok", false)) and int(low.get("stride", 0)) >= 5, "Low streams a coarser mesh at the same support datum")
		_check(int(patches.get_stats()["mesh_triangles"]) <= 6000 and int(patches.get_stats()["resident"]) <= 3, "Low caps whole window residency and triangles")
		var old_epoch: int = int(patches.get_stats()["source_epoch"])
		_check(patches.set_stamps([_stamp_at(ROAD_PROBE)]), "local stamp is accepted by the live patch worker")
		patches.update_focus(ROAD_PROBE, "High")
		_check(int(patches.get_stats()["source_epoch"]) > old_epoch and not bool(patches.get_patch_at(ROAD_PROBE).get("ok", false)), "stamp change evicts old receiver packets before publication")
		var stamped: Dictionary = await _stream(terrain, patches, ROAD_PROBE, "High")
		_check(int(stamped.get("stamp_cells", 0)) > 0, "native streamed patch uses the Phase 1 stamp")
		var focus_far: Vector3 = ROAD_PROBE + Vector3(64.0, 0.0, 0.0)
		patches.update_focus(focus_far, "High")
		_check(not bool(patches.get_patch_at(ROAD_PROBE).get("ok", false)), "moving the window evicts the old patch")
	print("R6 surface patch metrics %s" % str(patches.get_stats()))
	stage.free()
	_finish()


func _stream(terrain: Node3D, patches: Node3D, focus: Vector3, quality: String) -> Dictionary:
	terrain.request_visual_focus(Transform3D(Basis.IDENTITY, focus), 70.0, Vector2i(1280, 720))
	var deadline: int = Time.get_ticks_msec() + 12_000
	while Time.get_ticks_msec() < deadline:
		terrain.pump_visual_work(2.5)
		patches.update_focus(focus, quality)
		var record: Dictionary = patches.get_patch_at(focus)
		if bool(record.get("ok", false)):
			return record
		await create_timer(0.008).timeout
	return {}


func _check_contacts(terrain: Node3D, record: Dictionary) -> void:
	var tile: Node3D = record["root"] as Node3D
	var surface := tile.get_node_or_null("SurfaceRelief") as MeshInstance3D
	if not _check(is_instance_valid(surface) and surface.mesh is ArrayMesh, "real ArrayMesh is mounted on the terrain receiver"):
		return
	var arrays: Array = surface.mesh.surface_get_arrays(0)
	var vertices: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var normals: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL]
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]
	var min_delta_m: float = minf(0.0, float(record.get("min_structural_delta_mm", 0)) * 0.001) - 0.0161
	var max_delta_m: float = maxf(0.0, float(record.get("max_structural_delta_mm", 0)) * 0.001) + 0.0161
	var measured: int = 0
	var within_tolerance: bool = true
	var has_side: bool = false
	for i: int in range(0, indices.size(), 3):
		if normals[indices[i]].y < 0.5:
			has_side = true
			continue
		if measured >= 30:
			continue
		var point: Vector3 = surface.to_global((vertices[indices[i]] + vertices[indices[i + 1]] + vertices[indices[i + 2]]) / 3.0)
		var support: Dictionary = terrain.sample_support_v5(point + Vector3.UP, 2.0, 0.0)
		var dy: float = point.y - float(support.get("y_m", -1000.0))
		within_tolerance = within_tolerance and bool(support.get("found", false)) and dy >= min_delta_m and dy <= max_delta_m and absf(dy) <= 0.25
		measured += 1
	_check(has_side, "surface retains physical side faces in its visual mesh")
	_check(measured > 0 and within_tolerance, "sampled micro faces stay within authoritative M1-05 structural relief envelope (%.3f..%.3f m)" % [min_delta_m, max_delta_m])
	var mat: Material = surface.mesh.surface_get_material(0)
	if mat is ShaderMaterial:
		var smat := mat as ShaderMaterial
		_check(bool(smat.get_shader_parameter("use_surface_array")), "live surface receiver binds 24-layer Texture2DArray (use_surface_array=true)")
		_check(int(smat.get_shader_parameter("material_layout_version")) == 2, "live surface receiver sets material_layout_version=2")
		_check(smat.get_shader_parameter("surface_albedo_arr") is Texture2DArray, "live surface receiver binds surface_albedo_arr Texture2DArray")
	var grass: MultiMeshInstance3D = tile.get_node_or_null("Grass") as MultiMeshInstance3D
	var gravel: MultiMeshInstance3D = tile.get_node_or_null("Gravel") as MultiMeshInstance3D
	_check(not is_instance_valid(grass) or grass.multimesh.instance_count == int(record["grass_instances"]), "grass instances match the Rust buffer")
	_check(not is_instance_valid(gravel) or gravel.multimesh.instance_count == int(record["gravel_instances"]), "gravel instances match the Rust buffer")


func _stamp_at(pos: Vector3) -> Dictionary:
	var heights: Array[int] = []
	var mask: Array[int] = []
	var material: Array[int] = []
	heights.resize(400)
	mask.resize(400)
	material.resize(400)
	heights.fill(55)
	mask.fill(1)
	material.fill(3)
	var json: String = JSON.stringify({
		"schemaVersion": 1,
		"sourceAssetId": "surface_patch_headless_fixture",
		"scaleSemantic": "world_scale",
		"previewOnlyMesh": false,
		"axisXZ": [0.0, 1.0],
		"referenceYM": 0.0,
		"grid": {"originXM": -0.5, "originZM": -0.5, "cellSizeM": 0.05, "width": 20, "depth": 20},
		"heightDeltaMm": heights,
		"coverage": mask,
		"semanticMaterialIds": material,
	})
	return {"origin_xz": Vector2(pos.x, pos.z), "stamp_json": json}


func _check(condition: bool, label: String) -> bool:
	_checks += 1
	if not condition:
		_failures += 1
		printerr("R6 surface patch: " + label)
	return condition


func _finish() -> void:
	print("R6_SURFACE_PATCH checks=%d failures=%d" % [_checks, _failures])
	quit(0 if _failures == 0 else 1)
