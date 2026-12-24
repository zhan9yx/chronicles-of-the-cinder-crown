extends SceneTree

const Streamer = preload("res://scripts/seed_surface_patch_streamer.gd")

var _checks: int = 0
var _failures: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	_check(DisplayServer.get_name() == "headless", "runs strictly headless")

	var stage := Node3D.new()
	root.add_child(stage)
	var streamer: Node3D = Streamer.new()
	streamer.name = "SeedSurfacePatchStreamer"
	stage.add_child(streamer)

	# 1. Verify frozen M1-05 ABI constants, version accessor, and High 9-tile 56k cap.
	_check(int(Streamer.MATERIAL_LAYOUT_VERSION) == 2, "MATERIAL_LAYOUT_VERSION frozen at 2")
	_check(int(streamer.get_material_layout_version()) == 2, "get_material_layout_version() returns 2")
	var expected_c2_bits: int = Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT
	_check((int(Streamer.CUSTOM_FORMAT) & expected_c2_bits) == expected_c2_bits, "CUSTOM_FORMAT includes ARRAY_CUSTOM_RGBA_FLOAT at CUSTOM2 shift")
	var high_cfg: Dictionary = Streamer.QUALITY["High"]
	var near_cap: int = int((high_cfg["near"] as Array)[1])
	var outer_cap: int = int((high_cfg["outer"] as Array)[1])
	_check(int(high_cfg["tiles"]) == 9 and near_cap + 8 * outer_cap == 56000, "High-tier 9-tile triangle cap equals 56,000")

	# 2. Build a realistic v2 packet with real 140 mm curb, -75 mm gutter, -60 mm wheel rut,
	#    split zone-seam vertices, continuous (s, d) in CUSTOM2.xy, zone/grade in CUSTOM2.zw,
	#    deterministic 0..23 surface_kits in UV2, blend_01 in COLOR.a, and structural collision boxes.
	var v2_packet: Dictionary = _make_v2_street_packet(10.0)
	var record: Dictionary = streamer.install_packet(Vector2i(0, 0), v2_packet, null, high_cfg["near"] as Array)
	_check(bool(record.get("ok", false)), "install_packet accepts v2 surface patch packet")
	_check(int(record.get("material_layout_version", 0)) == 2, "record exposes material_layout_version == 2")
	_check(int(record.get("collision_slab_count", 0)) == 4, "record exposes 4 structural collision slabs")
	_check(str(record.get("collision_mode", "")) == "box_slabs", "<= 128 slabs use BoxShape3D slabs")

	# 3. Read back ArrayMesh surface format and vertex arrays (ARRAY_CUSTOM2, ARRAY_TEX_UV2, ARRAY_COLOR).
	var tile_root: Node3D = record.get("root") as Node3D
	_check(is_instance_valid(tile_root), "tile root Node3D installed")
	var surface_node: MeshInstance3D = tile_root.get_node_or_null("SurfaceRelief") as MeshInstance3D
	_check(is_instance_valid(surface_node) and surface_node.mesh is ArrayMesh, "SurfaceRelief ArrayMesh installed")
	var mesh: ArrayMesh = surface_node.mesh as ArrayMesh
	var fmt: int = mesh.surface_get_format(0)
	_check((fmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0, "ArrayMesh format enables CUSTOM0")
	_check((fmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0, "ArrayMesh format enables CUSTOM1")
	_check((fmt & Mesh.ARRAY_FORMAT_CUSTOM2) != 0, "ArrayMesh format enables CUSTOM2")
	_check((fmt & Mesh.ARRAY_FORMAT_TEX_UV2) != 0, "ArrayMesh format enables TEX_UV2")
	var c2_mode: int = (fmt >> Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT) & Mesh.ARRAY_FORMAT_CUSTOM_MASK
	_check(c2_mode == Mesh.ARRAY_CUSTOM_RGBA_FLOAT, "ArrayMesh CUSTOM2 format is ARRAY_CUSTOM_RGBA_FLOAT")

	var arrays: Array = mesh.surface_get_arrays(0)
	var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX]
	var colors: PackedColorArray = arrays[Mesh.ARRAY_COLOR]
	var c0: PackedFloat32Array = arrays[Mesh.ARRAY_CUSTOM0]
	var c1: PackedFloat32Array = arrays[Mesh.ARRAY_CUSTOM1]
	var c2: PackedFloat32Array = arrays[Mesh.ARRAY_CUSTOM2]
	var uv2: PackedVector2Array = arrays[Mesh.ARRAY_TEX_UV2]
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX]

	_check(verts.size() == 16, "4 split quads produce 16 unshared vertices")
	_check(c0.size() == verts.size() * 4 and c1.size() == verts.size() * 4, "CUSTOM0/1 preserved at 4 floats/vert")
	_check(c2.size() == verts.size() * 4, "CUSTOM2 readback has 4 floats/vert")
	_check(uv2.size() == verts.size(), "UV2 readback has 1 Vector2/vert")
	_check(colors.size() == verts.size(), "COLOR readback matches vertex count")

	# Verify real curb (+140 mm), gutter (-75 mm), and rut (-60 mm) heights are NOT squashed to 1-14 mm.
	var min_y: float = INF
	var max_y: float = -INF
	for p: Vector3 in verts:
		min_y = minf(min_y, p.y)
		max_y = maxf(max_y, p.y)
	_check(is_equal_approx(max_y - 10.0, 0.140), "curb vertex height preserves exact +140 mm")
	_check(is_equal_approx(min_y - 10.0, -0.075), "gutter vertex height preserves exact -75 mm")
	_check((max_y - min_y) >= 0.214, "real vertical relief span >= 215 mm (not squashed)")

	# Verify exact CUSTOM2 (s, d, zone, grade), UV2 (kit_primary, kit_secondary), COLOR.a blend,
	# and zero zone/grade/kit smearing across any triangle.
	var no_smear: bool = true
	for t: int in range(0, indices.size(), 3):
		var i0: int = indices[t]
		var i1: int = indices[t + 1]
		var i2: int = indices[t + 2]
		var z0: float = c2[i0 * 4 + 2]
		var g0: float = c2[i0 * 4 + 3]
		var k0: Vector2 = uv2[i0]
		for ix: int in [i1, i2]:
			if c2[ix * 4 + 2] != z0 or c2[ix * 4 + 3] != g0 or uv2[ix] != k0:
				no_smear = false
	_check(no_smear, "zero zone/grade/kit smearing across all triangles")

	# Quad 0: Carriageway rut (-60 mm), zone=1, grade=3 (Post), UV2=(9, 20), blend=0.40
	_check(is_equal_approx(c2[0], 0.0) and is_equal_approx(c2[4], 4.0), "CUSTOM2.x carries continuous roadS_m along quad")
	_check(is_equal_approx(c2[2], 1.0) and is_equal_approx(c2[3], 3.0), "CUSTOM2.zw carries Carriageway (1) and Post (3)")
	_check(uv2[0] == Vector2(9.0, 20.0), "UV2 carries (KIT_COBBLE_POST_ROAD=9, KIT_RUTTED_EARTH_TRACK=20)")
	_check(absf(colors[0].a - 0.40) < 0.01, "COLOR.a carries secondary kit blend_01")

	# Quad 2: Curb (+140 mm), zone=3, grade=0 (Ceremonial), UV2=(12, 13)
	var curb_v: int = 8
	_check(is_equal_approx(c2[curb_v * 4 + 2], 3.0) and is_equal_approx(c2[curb_v * 4 + 3], 0.0), "Curb CUSTOM2.zw carries zone=3 grade=0")
	_check(uv2[curb_v] == Vector2(12.0, 13.0), "Curb UV2 carries (KIT_CURB_DRESSED_STONE=12, KIT_SIDEWALK_FLAGSTONE=13)")

	# 4. Verify installed StaticBody3D structural collision slabs match rendered curb/gutter heights.
	var col_body: StaticBody3D = tile_root.get_node_or_null("SurfaceCollision") as StaticBody3D
	_check(is_instance_valid(col_body), "SurfaceCollision StaticBody3D installed")
	_check(col_body.get_child_count() == 4, "SurfaceCollision installs 4 BoxShape3D CollisionShape3D children")
	var curb_shape_node: CollisionShape3D = col_body.get_child(2) as CollisionShape3D
	var curb_box: BoxShape3D = curb_shape_node.shape as BoxShape3D
	var curb_col_top: float = curb_shape_node.position.y + curb_box.size.y * 0.5
	_check(is_equal_approx(curb_col_top, 10.140), "Curb BoxShape3D top matches authoritative +140 mm height")

	# Verify > 128 slabs cleanly consolidate into a single ConcavePolygonShape3D.
	var many_boxes := PackedFloat32Array()
	var many_count: int = 140
	many_boxes.resize(many_count * Streamer.COLLISION_BOX_FLOATS)
	for i: int in range(many_count):
		var b: int = i * Streamer.COLLISION_BOX_FLOATS
		many_boxes[b] = float(i % 14) * 0.5 + 0.25
		many_boxes[b + 1] = 10.0
		many_boxes[b + 2] = float(i / 14) * 0.5 + 0.25
		many_boxes[b + 3] = 0.5
		many_boxes[b + 4] = 0.25
		many_boxes[b + 5] = 0.5
		many_boxes[b + 6] = 1.0
		many_boxes[b + 7] = 0.0
	var dense_col: Dictionary = Streamer.build_collision_body(many_boxes, many_count)
	var dense_body: StaticBody3D = dense_col.get("body") as StaticBody3D
	_check(str(dense_col.get("mode", "")) == "concave_slabs" and is_instance_valid(dense_body), "> 128 slabs build concave_slabs body")
	_check(dense_body.get_child_count() == 1 and (dense_body.get_child(0) as CollisionShape3D).shape is ConcavePolygonShape3D, "dense collision consolidates into one ConcavePolygonShape3D")
	dense_body.free()

	# 5. Verify get_patch_at() & get_stats() expose material_layout_version, zone_counts, and real height span.
	var queried: Dictionary = streamer.get_patch_at(Vector3(2.0, 10.0, 2.0))
	_check(bool(queried.get("ok", false)), "get_patch_at finds installed tile")
	_check(int(queried.get("material_layout_version", 0)) == 2, "get_patch_at exposes material_layout_version == 2")
	var q_zones: Dictionary = queried.get("zone_counts", {}) as Dictionary
	_check(int(q_zones.get("curb", 0)) == 120 and int(q_zones.get("gutter", 0)) == 240, "get_patch_at exposes exact zone_counts")
	_check(absf(float(queried.get("height_span_m", 0.0)) - 0.215) < 0.002, "get_patch_at exposes real height_span_m")

	var stats: Dictionary = streamer.get_stats()
	_check(int(stats.get("material_layout_version", 0)) == 2, "get_stats exposes material_layout_version == 2")
	_check(int(stats.get("collision_slabs", 0)) == 4, "get_stats exposes collision_slabs count")
	var s_zones: Dictionary = stats.get("zone_counts", {}) as Dictionary
	_check(int(s_zones.get("curb", 0)) == 120 and int(s_zones.get("carriageway", 0)) == 600, "get_stats aggregates zone_counts")
	_check(absf(float(stats.get("height_span_m", 0.0)) - 0.215) < 0.002, "get_stats exposes real height_span_m")
	_check(int(stats.get("structural_relief_span_mm", 0)) == 215, "get_stats exposes structural_relief_span_mm")

	# 6. Verify backward compatibility with legacy v1 packets (no custom2 / uv2).
	var v1_packet: Dictionary = v2_packet.duplicate(true)
	v1_packet.erase("custom2")
	v1_packet.erase("uv2")
	v1_packet.erase("material_layout_version")
	var v1_rec: Dictionary = streamer.install_packet(Vector2i(1, 0), v1_packet, null, high_cfg["outer"] as Array)
	_check(bool(v1_rec.get("ok", false)) and int(v1_rec.get("material_layout_version", 0)) == 1, "legacy v1 packet remains backward compatible")
	var v1_mesh: ArrayMesh = ((v1_rec["root"] as Node3D).get_node("SurfaceRelief") as MeshInstance3D).mesh as ArrayMesh
	_check((v1_mesh.surface_get_format(0) & Mesh.ARRAY_FORMAT_CUSTOM2) == 0, "legacy v1 mesh omits CUSTOM2 cleanly")

	# 7. Native GDExtension check (runs live v2 check once dylib is rebuilt by serial integrator).
	if ClassDB.class_exists("SeedSurfacePatchNode"):
		var native_node: Node = ClassDB.instantiate("SeedSurfacePatchNode") as Node
		if native_node.has_method("material_layout_version"):
			_check(int(native_node.call("material_layout_version")) == 2, "native SeedSurfacePatchNode reports material_layout_version == 2")
		else:
			print("M1_SURFACE_ABI note: native dylib on disk is pre-M1-05 rebuild; skipping dylib symbol probe")
		native_node.free()

	stage.free()
	_finish()


func _make_v2_street_packet(base_y: float) -> Dictionary:
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var custom0 := PackedFloat32Array()
	var custom1 := PackedFloat32Array()
	var custom2 := PackedFloat32Array()
	var uv2 := PackedVector2Array()
	var indices := PackedInt32Array()

	# Quad 0: Carriageway rut (-60 mm), zone=1, grade=3 (Post), UV2=(9, 20), blend=0.40
	_append_quad(
		positions, normals, colors, custom0, custom1, custom2, uv2, indices,
		0.0, 4.0, 0.0, 2.0, base_y - 0.060,
		0.0, 4.0, 0.0, 2.0, 1.0, 3.0,
		Vector2(9.0, 20.0), Color(0.50, 0.49, 0.47, 0.40),
		[0.0, 0.0, 0.25, 0.75]
	)
	# Quad 1: Open Gutter (-75 mm), zone=2, grade=0 (Ceremonial), UV2=(10, 7), blend=0.14
	_append_quad(
		positions, normals, colors, custom0, custom1, custom2, uv2, indices,
		0.0, 4.0, 2.0, 2.35, base_y - 0.075,
		0.0, 4.0, 2.0, 2.35, 2.0, 0.0,
		Vector2(10.0, 7.0), Color(0.38, 0.42, 0.45, 0.14),
		[0.0, 0.20, 0.10, 0.70]
	)
	# Quad 2: Raised Curb (+140 mm), zone=3, grade=0 (Ceremonial), UV2=(12, 13), blend=0.07
	_append_quad(
		positions, normals, colors, custom0, custom1, custom2, uv2, indices,
		0.0, 4.0, 2.35, 2.50, base_y + 0.140,
		0.0, 4.0, 2.35, 2.50, 3.0, 0.0,
		Vector2(12.0, 13.0), Color(0.60, 0.58, 0.54, 0.07),
		[0.0, 0.10, 0.0, 0.90]
	)
	# Quad 3: Raised Sidewalk (+140 mm), zone=4, grade=0 (Ceremonial), UV2=(13, 6), blend=0.09
	_append_quad(
		positions, normals, colors, custom0, custom1, custom2, uv2, indices,
		0.0, 4.0, 2.50, 4.90, base_y + 0.140,
		0.0, 4.0, 2.50, 4.90, 4.0, 0.0,
		Vector2(13.0, 6.0), Color(0.60, 0.58, 0.54, 0.09),
		[0.0, 0.10, 0.0, 0.90]
	)

	var collision_boxes := PackedFloat32Array([
		# cx, cy, cz, sx, sy, sz, zone_id, mode_id
		2.0, base_y - 0.060 - 0.125, 1.0, 4.0, 0.25, 2.0, 1.0, 0.0,
		2.0, base_y - 0.075 - 0.125, 2.175, 4.0, 0.25, 0.35, 2.0, 2.0,
		2.0, base_y + 0.140 - 0.125, 2.425, 4.0, 0.25, 0.15, 3.0, 1.0,
		2.0, base_y + 0.140 - 0.125, 3.70, 4.0, 0.25, 2.40, 4.0, 0.0,
	])

	var zone_counts := PackedInt32Array()
	zone_counts.resize(Streamer.SURFACE_ZONE_NAMES.size())
	zone_counts.fill(0)
	zone_counts[1] = 600
	zone_counts[2] = 240
	zone_counts[3] = 120
	zone_counts[4] = 800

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
		"collision_boxes": collision_boxes,
		"collision_box_count": 4,
		"collision_box_stride": 8,
		"zone_counts": zone_counts,
		"min_height_m": base_y - 0.075,
		"max_height_m": base_y + 0.140,
		"height_span_m": 0.215,
		"min_structural_delta_mm": -75,
		"max_structural_delta_mm": 140,
		"structural_relief_span_mm": 215,
		"max_curb_step_up_mm": 140,
		"all_curb_steps_walkable": true,
		"road_cells": 1760,
		"paved_cells": 1760,
		"protected_cells": 0,
		"stamp_cells": 0,
		"road_grade_mask": 1 | (1 << 3),
		"grass_instances": 0,
		"gravel_instances": 0,
	}


func _append_quad(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	custom0: PackedFloat32Array,
	custom1: PackedFloat32Array,
	custom2: PackedFloat32Array,
	uv2: PackedVector2Array,
	indices: PackedInt32Array,
	x0: float, x1: float, z0: float, z1: float, y: float,
	s0: float, s1: float, d0: float, d1: float, zone_id: float, grade_id: float,
	kits: Vector2, color: Color, weights: Array
) -> void:
	var start: int = positions.size()
	var corners: Array[Vector3] = [
		Vector3(x0, y, z0),
		Vector3(x1, y, z0),
		Vector3(x1, y, z1),
		Vector3(x0, y, z1),
	]
	var sds: Array[Vector2] = [
		Vector2(s0, d0),
		Vector2(s1, d0),
		Vector2(s1, d1),
		Vector2(s0, d1),
	]
	for i: int in range(4):
		positions.append(corners[i])
		normals.append(Vector3.UP)
		colors.append(color)
		custom0.append_array(PackedFloat32Array([0.14, 0.25, 0.0, 0.10]))
		custom1.append_array(PackedFloat32Array([
			float(weights[0]),
			float(weights[1]),
			float(weights[2]),
			float(weights[3]),
		]))
		custom2.append_array(PackedFloat32Array([sds[i].x, sds[i].y, zone_id, grade_id]))
		uv2.append(kits)
	indices.append_array(PackedInt32Array([start, start + 1, start + 2, start, start + 2, start + 3]))


func _check(condition: bool, label: String) -> bool:
	_checks += 1
	if not condition:
		_failures += 1
		printerr("M1_SURFACE_ABI FAIL: " + label)
	return condition


func _finish() -> void:
	print("M1_SURFACE_ABI checks=%d failures=%d" % [_checks, _failures])
	quit(0 if _failures == 0 else 1)
