class_name V5PlazaRuntime
extends RefCounted

## Wave 5 Package V5-08: Greyharbor Plaza & Functional Life Clusters Runtime Materializer.
##
## Consumes the FULL architectural plaza plan from `SeedCityExpansion.compose_plaza_plan(...)`:
##   - `frontage_arcs` (all 3 enclosing arcs materialized with mature reviewed catalog buildings)
##   - `paving_rings`  (all 4 concentric rings materialized as Layout v2 ArrayMesh surfaces
##                      bound to `data/asset_standards/surface_binding.v2.json`)
##   - `life_clusters` (multi-role functional life clusters: merchant stalls, eco_canopy_clusters
##                      tree-pit shade groves, shopfront entrance thresholds, central civic medallion)
##   - `reserved_event_ring` (2.0-4.4m open pedestrian/event ring strictly protected from all obstructions)
##   - `slots`         (integrated with SeedCityDresser without regressing Round 6 budgets)

const SurfaceArrayLoader = preload("res://scripts/seed_surface_array_loader.gd")
const Round5City = preload("res://scripts/seed_round5_city.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const StreetReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")
const COBBLE_SHADER_PATH := "res://shaders/capital_cobble_relief.gdshader"
const SURFACE_BINDING_REL_PATH := "../data/asset_standards/surface_binding.v2.json"

const MAX_GROUNDING_GAP_M: float = 0.01
const RING_SEGMENTS: int = 64
const TREE_PIT_SEGMENTS: int = 16
const FESTOON_MIN_CLEARANCE_M: float = 4.2

const CAPITAL_HERALDIC_PALETTES: Dictionary = {
	"pilot_port_hydro_megacity": {
		"primary": Color(0.11, 0.34, 0.56, 1.0),
		"secondary": Color(0.86, 0.68, 0.22, 1.0),
		"accent": Color(0.94, 0.91, 0.84, 1.0),
		"lantern": Color(1.0, 0.74, 0.36, 1.0),
	},
	"capital_morningstar_dawncrest": {
		"primary": Color(0.88, 0.66, 0.16, 1.0),
		"secondary": Color(0.68, 0.16, 0.18, 1.0),
		"accent": Color(0.96, 0.92, 0.82, 1.0),
		"lantern": Color(1.0, 0.80, 0.42, 1.0),
	},
	"capital_emeraldbough_whitebirch": {
		"primary": Color(0.16, 0.48, 0.28, 1.0),
		"secondary": Color(0.89, 0.91, 0.84, 1.0),
		"accent": Color(0.72, 0.68, 0.34, 1.0),
		"lantern": Color(0.96, 0.88, 0.56, 1.0),
	},
	"capital_copperanvil_ironvein": {
		"primary": Color(0.72, 0.34, 0.15, 1.0),
		"secondary": Color(0.24, 0.22, 0.25, 1.0),
		"accent": Color(0.86, 0.64, 0.24, 1.0),
		"lantern": Color(1.0, 0.62, 0.24, 1.0),
	},
	"capital_ironthorn_frostgate": {
		"primary": Color(0.18, 0.32, 0.54, 1.0),
		"secondary": Color(0.82, 0.88, 0.94, 1.0),
		"accent": Color(0.32, 0.38, 0.46, 1.0),
		"lantern": Color(1.0, 0.76, 0.44, 1.0),
	},
}

const CUSTOM_FORMAT_V2: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
)

const SURFACE_ZONE_IDS := {
	"natural": 0,
	"carriageway": 1,
	"gutter": 2,
	"curb": 3,
	"sidewalk": 4,
	"greenbelt": 5,
	"tree_pit": 6,
	"frontage": 7,
	"plaza": 8,
	"quay": 9,
	"trail": 10,
	"shoulder": 11,
	"crossing": 12,
	"stairs": 13,
	"bridge": 14,
}

static var _shared_loader: RefCounted = null
static var _surface_binding_cache: Dictionary = {}


static func clear_static_cache() -> void:
	if _shared_loader != null:
		_shared_loader.set("surface_albedo", null)
		_shared_loader.set("surface_normal", null)
		_shared_loader.set("surface_ormh", null)
		_shared_loader = null
	_surface_binding_cache.clear()


static func load_surface_binding_v2() -> Dictionary:
	if not _surface_binding_cache.is_empty():
		return _surface_binding_cache
	var abs_path: String = ProjectSettings.globalize_path("res://").path_join(SURFACE_BINDING_REL_PATH).simplify_path()
	if not FileAccess.file_exists(abs_path):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(abs_path))
	if parsed is Dictionary:
		_surface_binding_cache = parsed as Dictionary
	return _surface_binding_cache


static func get_surface_layer_spec(layer_index: int) -> Dictionary:
	var binding := load_surface_binding_v2()
	var layers: Array = binding.get("layers", []) as Array
	if layer_index >= 0 and layer_index < layers.size() and layers[layer_index] is Dictionary:
		return layers[layer_index] as Dictionary
	return {}


static func get_shared_surface_loader() -> RefCounted:
	if _shared_loader == null:
		var loader: RefCounted = SurfaceArrayLoader.new()
		loader.call("load_strict")
		_shared_loader = loader
	return _shared_loader


static func intrudes_reserved_event_ring(
	world_xz: Vector2,
	footprint_radius: float,
	reserved_ring_world: Dictionary
) -> bool:
	if reserved_ring_world.is_empty():
		return false
	var center: Vector2 = reserved_ring_world.get("world_center", Vector2.ZERO) as Vector2
	var inner_r: float = float(reserved_ring_world.get("inner_r", 0.0))
	var outer_r: float = float(reserved_ring_world.get("outer_r", 0.0))
	if outer_r <= inner_r:
		return false
	var dist: float = world_xz.distance_to(center)
	var r: float = maxf(footprint_radius, 0.0)
	return (dist - r) < (outer_r - 0.0001) and (dist + r) > (inner_r + 0.0001)


static func rect_intrudes_reserved_event_ring(
	rect: Dictionary,
	reserved_ring_world: Dictionary
) -> bool:
	if reserved_ring_world.is_empty():
		return false
	var center: Vector2 = reserved_ring_world.get("world_center", Vector2.ZERO) as Vector2
	var inner_r: float = float(reserved_ring_world.get("inner_r", 0.0))
	var outer_r: float = float(reserved_ring_world.get("outer_r", 0.0))
	if outer_r <= inner_r:
		return false
	var x0: float = float(rect.get("x0", 0.0))
	var x1: float = float(rect.get("x1", 0.0))
	var z0: float = float(rect.get("z0", 0.0))
	var z1: float = float(rect.get("z1", 0.0))
	var near_x: float = clampf(center.x, x0, x1)
	var near_z: float = clampf(center.y, z0, z1)
	var min_d: float = center.distance_to(Vector2(near_x, near_z))
	var far_x: float = x0 if absf(center.x - x0) > absf(center.x - x1) else x1
	var far_z: float = z0 if absf(center.y - z0) > absf(center.y - z1) else z1
	var max_d: float = center.distance_to(Vector2(far_x, far_z))
	return min_d < (outer_r - 0.0001) and max_d > (inner_r + 0.0001)


static func _rotated_xz_rect(center_xz: Vector2, size_xz: Vector2, rot_y: float) -> Dictionary:
	var c: float = absf(cos(rot_y))
	var s: float = absf(sin(rot_y))
	var hx: float = size_xz.x * 0.5 * c + size_xz.y * 0.5 * s
	var hz: float = size_xz.x * 0.5 * s + size_xz.y * 0.5 * c
	return {
		"x0": center_xz.x - hx,
		"x1": center_xz.x + hx,
		"z0": center_xz.y - hz,
		"z1": center_xz.y + hz,
	}


static func _rects_overlap(a: Dictionary, b: Dictionary, pad: float = 0.0) -> bool:
	return not (
		float(a.x1) + pad <= float(b.x0)
		or float(a.x0) - pad >= float(b.x1)
		or float(a.z1) + pad <= float(b.z0)
		or float(a.z0) - pad >= float(b.z1)
	)


static func _point_dist_to_rect(pt: Vector2, r: Dictionary) -> float:
	var cx: float = clampf(pt.x, float(r.x0), float(r.x1))
	var cz: float = clampf(pt.y, float(r.z0), float(r.z1))
	return pt.distance_to(Vector2(cx, cz))


static func _clears_spine(point: Vector3, radius: float, spine: Array) -> bool:
	var p := Vector2(point.x, point.z)
	for i: int in range(1, spine.size()):
		var prev_raw: Variant = spine[i - 1]
		var next_raw: Variant = spine[i]
		if not (prev_raw is Dictionary) or not (next_raw is Dictionary):
			continue
		var a: Array = (prev_raw as Dictionary).get("godot_pos", []) as Array
		var b: Array = (next_raw as Dictionary).get("godot_pos", []) as Array
		if a.size() < 3 or b.size() < 3:
			continue
		if point.y < minf(float(a[1]), float(b[1])) - 4.0 or point.y > maxf(float(a[1]), float(b[1])) + 4.0:
			continue
		var nearest := Geometry2D.get_closest_point_to_segment(
			p,
			Vector2(float(a[0]), float(a[2])),
			Vector2(float(b[0]), float(b[2]))
		)
		if p.distance_to(nearest) < radius + 2.0:
			return false
	return true


static func _build_ring_shader_material(world_center_xz: Vector2, apron_outer_r: float) -> ShaderMaterial:
	var mat := ShaderMaterial.new()
	var sh := ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	if sh != null:
		mat.shader = sh
	var loader := get_shared_surface_loader()
	if loader != null and bool(loader.call("is_ready")):
		loader.call("bind_to_material", mat, true, 2)
	mat.set_shader_parameter("surface_plaza_center_xz", world_center_xz)
	mat.set_shader_parameter("surface_plaza_use_world_center", true)
	mat.set_shader_parameter("surface_plaza_apron_radius_m", maxf(apron_outer_r, 8.0))
	mat.set_shader_parameter("surface_plaza_polar_blend", 1.0)
	mat.set_shader_parameter("surface_plaza_radial_scale", 1.0)
	return mat


static func _build_annular_ring_mesh(
	world_center: Vector3,
	inner_r: float,
	outer_r: float,
	kit_primary: int,
	kit_secondary: int,
	surface_zone_id: int,
	blend_weight: float,
	inlay_lift_m: float,
	uv_mode: String,
	segments: int = RING_SEGMENTS
) -> Dictionary:
	var r0: float = maxf(inner_r, 0.0)
	var r1: float = maxf(outer_r, r0 + 0.1)
	var y_top: float = world_center.y + clampf(inlay_lift_m, 0.005, 0.0095)
	var y_base: float = world_center.y + 0.002
	var segs: int = maxi(segments, 12)

	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	var custom0 := PackedFloat32Array()
	var custom1 := PackedFloat32Array()
	var custom2 := PackedFloat32Array()
	var indices := PackedInt32Array()

	var _is_polar: bool = uv_mode == "polar_plaza" or uv_mode == "radial_mosaic"
	var role_uv_y: float = 0.10 if surface_zone_id == 8 else 0.50
	var road_grade_id: float = 1.0 if surface_zone_id == 8 else 2.0

	var push_vert := func(p: Vector3, n: Vector3, s_coord: float, d_coord: float, a_blend: float) -> int:
		var idx := positions.size()
		positions.append(p)
		normals.append(n)
		colors.append(Color(0.96, 0.95, 0.92, clampf(a_blend, 0.0, 1.0)))
		uvs.append(Vector2(2.0, role_uv_y))
		uv2s.append(Vector2(float(kit_primary), float(kit_secondary)))
		custom0.append_array([0.0, 0.0, 0.0, 1.0])
		custom1.append_array([0.0, 0.0, 0.0, 0.0])
		custom2.append_array([s_coord, d_coord, float(surface_zone_id), road_grade_id])
		return idx

	if r0 <= 0.001:
		# Filled medallion disc with radial vertices.
		# Always encode true plaza-relative Cartesian (dx, dz) in CUSTOM2.xy so both Godot GPU
		# and offline CPU PBR replay compute clean polar coordinates without double-polar swirl.
		var c_idx: int = push_vert.call(Vector3(world_center.x, y_top, world_center.z), Vector3.UP, 0.0, 0.0, 0.0)
		var outer_ring_idxs: Array[int] = []
		for i: int in range(segs + 1):
			var th: float = float(i) * TAU / float(segs)
			var dx: float = cos(th) * r1
			var dz: float = sin(th) * r1
			outer_ring_idxs.append(push_vert.call(
				Vector3(world_center.x + dx, y_top, world_center.z + dz),
				Vector3.UP,
				dx,
				dz,
				blend_weight
			))
		for i: int in range(segs):
			indices.append(c_idx)
			indices.append(outer_ring_idxs[i])
			indices.append(outer_ring_idxs[i + 1])
	else:
		# Concentric annular strip with plaza-relative Cartesian (dx, dz) in CUSTOM2.xy
		# so polar shader evaluation is distortion-free and seam-free across all backends.
		var in_idxs: Array[int] = []
		var out_idxs: Array[int] = []
		var skirt_idxs: Array[int] = []
		for i: int in range(segs + 1):
			var th: float = float(i) * TAU / float(segs)
			var ct: float = cos(th)
			var st: float = sin(th)
			var dx0: float = ct * r0
			var dz0: float = st * r0
			var dx1: float = ct * r1
			var dz1: float = st * r1
			in_idxs.append(push_vert.call(Vector3(world_center.x + dx0, y_top, world_center.z + dz0), Vector3.UP, dx0, dz0, blend_weight * 0.5))
			out_idxs.append(push_vert.call(Vector3(world_center.x + dx1, y_top, world_center.z + dz1), Vector3.UP, dx1, dz1, blend_weight))
			skirt_idxs.append(push_vert.call(Vector3(world_center.x + dx1, y_base, world_center.z + dz1), Vector3(ct, 0.25, st).normalized(), dx1, dz1, blend_weight))
		for i: int in range(segs):
			# Upward-facing top quad (CCW from +Y -> normal +Y)
			indices.append(in_idxs[i])
			indices.append(out_idxs[i + 1])
			indices.append(out_idxs[i])
			indices.append(in_idxs[i])
			indices.append(in_idxs[i + 1])
			indices.append(out_idxs[i + 1])
			# Outer chamfer skirt down to terrace datum
			indices.append(out_idxs[i])
			indices.append(out_idxs[i + 1])
			indices.append(skirt_idxs[i + 1])
			indices.append(out_idxs[i])
			indices.append(skirt_idxs[i + 1])
			indices.append(skirt_idxs[i])

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TEX_UV2] = uv2s
	arrays[Mesh.ARRAY_CUSTOM0] = custom0
	arrays[Mesh.ARRAY_CUSTOM1] = custom1
	arrays[Mesh.ARRAY_CUSTOM2] = custom2
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, CUSTOM_FORMAT_V2)
	return {
		"mesh": mesh,
		"triangle_count": indices.size() / 3,
		"vertex_count": positions.size(),
		"area_m2": PI * (r1 * r1 - r0 * r0),
	}


static func _build_tree_pit_mulch_pad_mesh(world_center: Vector3, half_size_m: float = 1.05) -> Dictionary:
	var y_top: float = world_center.y + 0.0085
	var hs: float = maxf(half_size_m, 0.5)
	var positions := PackedVector3Array([
		Vector3(world_center.x - hs, y_top, world_center.z - hs),
		Vector3(world_center.x + hs, y_top, world_center.z - hs),
		Vector3(world_center.x + hs, y_top, world_center.z + hs),
		Vector3(world_center.x - hs, y_top, world_center.z + hs),
	])
	var normals := PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
	var colors := PackedColorArray([
		Color(0.95, 0.94, 0.92, 0.15),
		Color(0.95, 0.94, 0.92, 0.15),
		Color(0.95, 0.94, 0.92, 0.15),
		Color(0.95, 0.94, 0.92, 0.15),
	])
	var uvs := PackedVector2Array([Vector2(2.0, 0.50), Vector2(2.0, 0.50), Vector2(2.0, 0.50), Vector2(2.0, 0.50)])
	# Layer 23 = tree_pit_mulch_soil, Layer 12 = curb_dressed_stone, Zone 6 = tree_pit
	var uv2s := PackedVector2Array([Vector2(23.0, 12.0), Vector2(23.0, 12.0), Vector2(23.0, 12.0), Vector2(23.0, 12.0)])
	var custom0 := PackedFloat32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1])
	var custom1 := PackedFloat32Array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
	var custom2 := PackedFloat32Array([
		-hs, -hs, 6.0, 2.0,
		hs, -hs, 6.0, 2.0,
		hs, hs, 6.0, 2.0,
		-hs, hs, 6.0, 2.0,
	])
	var indices := PackedInt32Array([0, 1, 2, 0, 2, 3])
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TEX_UV2] = uv2s
	arrays[Mesh.ARRAY_CUSTOM0] = custom0
	arrays[Mesh.ARRAY_CUSTOM1] = custom1
	arrays[Mesh.ARRAY_CUSTOM2] = custom2
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, CUSTOM_FORMAT_V2)
	return {"mesh": mesh, "triangle_count": 2, "area_m2": 4.0 * hs * hs}


static func _mount_prototype_mesh_node(
	parent: Node3D,
	node_name: String,
	entry_id: String,
	proto: Dictionary,
	world_pos: Vector3,
	rot_y: float,
	mount_lift: float,
	meta_tags: Dictionary = {}
) -> Node3D:
	var holder := Node3D.new()
	holder.name = node_name
	holder.transform = Transform3D(Basis(Vector3.UP, rot_y), world_pos + Vector3.UP * mount_lift)
	holder.set_meta("entry_id", entry_id)
	holder.set_meta("hydrated_from", str(proto.get("hydrated_from", "catalog")))
	for mk: Variant in meta_tags.keys():
		holder.set_meta(str(mk), meta_tags[mk])
	var parts: Array = proto.get("parts", []) as Array
	for i: int in range(parts.size()):
		var part: Dictionary = parts[i] as Dictionary
		var pmesh: Mesh = part.get("mesh", null) as Mesh
		if pmesh == null:
			continue
		var mi := MeshInstance3D.new()
		mi.name = "Part_%d" % i
		mi.mesh = pmesh
		mi.transform = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
		mi.visibility_range_end = 360.0
		mi.visibility_range_end_margin = 24.0
		mi.set_meta("entry_id", entry_id)
		mi.set_meta("hydrated_from", str(proto.get("hydrated_from", "catalog")))
		holder.add_child(mi)
	parent.add_child(holder)
	return holder


## Materializes the full architectural Greyharbor Plaza plan end-to-end inside `dresser`:
##   1. All 4 concentric paving rings -> real Layout v2 ArrayMesh surfaces bound to `surface_binding.v2.json`.
##   2. All 3 enclosing frontage arcs -> real 3-5 story reviewed baked catalog buildings + Jolt colliders.
##   3. All multi-role functional life clusters -> stalls/shelving/crates/awnings/signage,
##      tree pits + eco_canopy_clusters full multi-voxel canopies + benches/lanterns/planters,
##      shopfront stoops + display stands + waiting alcoves, and central focal medallion + social seating.
##   4. Strict audit proving 0 event-ring intrusions (2.0-4.4m), 0 overlaps, <= 10mm grounding gap.
static func materialize_plaza_for_district(
	dresser: Node3D,
	district: String,
	plaza_plan: Dictionary,
	anchor: Vector3,
	plan: Dictionary,
	terraces: Array,
	hydrator: SeedAssetHydrator,
	ground: Callable,
	plaza_root: Node3D,
	collision_body: StaticBody3D
) -> Dictionary:
	var pool: WorldPool = WorldPool.shared()
	var center_off: Vector2 = plaza_plan.get("plaza_center", Vector2.ZERO) as Vector2
	var world_center := Vector3(anchor.x + center_off.x, anchor.y, anchor.z + center_off.y)
	var center_host: Dictionary = dresser.call("_find_terrace_at", world_center.x, world_center.z, anchor.y, terraces)
	if not center_host.is_empty():
		world_center.y = float(center_host.get("top_y", anchor.y))

	var raw_ring: Dictionary = plaza_plan.get("reserved_event_ring", {}) as Dictionary
	var ring_off: Vector2 = raw_ring.get("center", center_off) as Vector2
	var reserved_ring_world := {
		"world_center": Vector2(anchor.x + ring_off.x, anchor.z + ring_off.y),
		"inner_r": float(raw_ring.get("inner_r", 2.0)),
		"outer_r": float(raw_ring.get("outer_r", 4.4)),
	}

	var report := {
		"ok": true,
		"district": district,
		"world_center": world_center,
		"reserved_event_ring": reserved_ring_world,
		"paving_rings_planned": (plaza_plan.get("paving_rings", []) as Array).size(),
		"paving_rings_realized": 0,
		"paving_rings": [],
		"frontage_arcs_planned": (plaza_plan.get("frontage_arcs", []) as Array).size(),
		"frontage_arcs_realized": 0,
		"frontage_arc_ids_realized": [],
		"frontage_bays_realized": 0,
		"frontage_bays": [],
		"clusters_planned": (plaza_plan.get("life_clusters", []) as Array).size(),
		"clusters_realized": 0,
		"min_roles_per_cluster": 0,
		"life_clusters": [],
		"eco_canopy_count": 0,
		"event_ring_intrusions": 0,
		"building_overlaps": 0,
		"prop_overlaps": 0,
		"max_grounding_gap_m": 0.0,
		"surface_binding_strict_ok": false,
		"rejected": [],
	}

	if center_host.is_empty():
		report.ok = false
		report.rejected.append({"stage": "plaza_center", "reason": "missing_host_terrace"})
		return report

	var district_root: Node3D = null
	var rings_root: Node3D = null
	var arcs_root: Node3D = null
	var canopies_root: Node3D = null
	if plaza_root != null:
		district_root = Node3D.new()
		district_root.name = "Plaza_%s" % district
		plaza_root.add_child(district_root)

		rings_root = Node3D.new()
		rings_root.name = "PavingRings"
		district_root.add_child(rings_root)

		arcs_root = Node3D.new()
		arcs_root.name = "FrontageArcs"
		district_root.add_child(arcs_root)

		canopies_root = Node3D.new()
		canopies_root.name = "EcoCanopyTrees"
		district_root.add_child(canopies_root)

	# ------------------------------------------------------------------------
	# 1. Materialize ALL planned concentric paving rings (surface_binding.v2.json)
	# ------------------------------------------------------------------------
	var paving_rings: Array = plaza_plan.get("paving_rings", []) as Array
	var max_apron_r: float = 14.5
	for ring_raw: Variant in paving_rings:
		if ring_raw is Dictionary:
			max_apron_r = maxf(max_apron_r, float((ring_raw as Dictionary).get("outer_r", 0.0)))
	var ring_material: ShaderMaterial = _build_ring_shader_material(
		Vector2(world_center.x, world_center.z),
		max_apron_r
	)
	var loader := get_shared_surface_loader()
	report.surface_binding_strict_ok = loader != null and bool(loader.get("strict_verified"))

	for ring_raw: Variant in paving_rings:
		if not (ring_raw is Dictionary):
			continue
		var ring: Dictionary = ring_raw as Dictionary
		var ring_id: String = str(ring.get("id", ""))
		var r0: float = float(ring.get("inner_r", 0.0))
		var r1: float = float(ring.get("outer_r", 0.0))
		var uv_mode: String = str(ring.get("uv_mode", "polar_plaza"))
		var zone_name: String = str(ring.get("surface_zone", "plaza"))
		var zone_id: int = int(ring.get("surface_zone_id", SURFACE_ZONE_IDS.get(zone_name, 8)))
		var kit_primary: int = int(ring.get("kit_primary", 15))
		var kit_secondary: int = int(ring.get("kit_secondary", 6))
		var blend_w: float = float(ring.get("blend_weight", 0.25))
		var lift_m: float = float(ring.get("inlay_elevation_m", 0.008))
		if r1 <= r0:
			continue

		var primary_spec: Dictionary = get_surface_layer_spec(kit_primary)
		var secondary_spec: Dictionary = get_surface_layer_spec(kit_secondary)
		var built_ring: Dictionary = _build_annular_ring_mesh(
			world_center,
			r0,
			r1,
			kit_primary,
			kit_secondary,
			zone_id,
			blend_w,
			lift_m,
			uv_mode
		)
		var ring_mesh: ArrayMesh = built_ring["mesh"] as ArrayMesh
		if rings_root != null and ring_mesh != null:
			var mi := MeshInstance3D.new()
			mi.name = "Ring_%s" % ring_id
			mi.mesh = ring_mesh
			mi.material_override = ring_material
			mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			mi.visibility_range_end = 360.0
			mi.set_meta("ring_id", ring_id)
			mi.set_meta("inner_r", r0)
			mi.set_meta("outer_r", r1)
			mi.set_meta("area_m2", float(built_ring["area_m2"]))
			mi.set_meta("uv_mode", uv_mode)
			mi.set_meta("surface_zone", zone_name)
			mi.set_meta("surface_zone_id", zone_id)
			mi.set_meta("kit_primary", kit_primary)
			mi.set_meta("kit_primary_id", str(primary_spec.get("kitId", "")))
			mi.set_meta("kit_secondary", kit_secondary)
			mi.set_meta("kit_secondary_id", str(secondary_spec.get("kitId", "")))
			mi.set_meta("binding_contract", "seed_surface_binding_v2")
			mi.set_meta("triangle_count", int(built_ring["triangle_count"]))
			rings_root.add_child(mi)

		report.paving_rings.append({
			"id": ring_id,
			"inner_r": r0,
			"outer_r": r1,
			"area_m2": float(built_ring["area_m2"]),
			"uv_mode": uv_mode,
			"surface_zone": zone_name,
			"surface_zone_id": zone_id,
			"kit_primary": kit_primary,
			"kit_primary_id": str(primary_spec.get("kitId", "")),
			"kit_secondary": kit_secondary,
			"kit_secondary_id": str(secondary_spec.get("kitId", "")),
			"triangle_count": int(built_ring["triangle_count"]),
			"inlay_elevation_m": lift_m,
		})
		report.paving_rings_realized += 1

	# ------------------------------------------------------------------------
	# 2. Materialize ALL planned enclosing frontage arcs (real catalog buildings)
	# ------------------------------------------------------------------------
	var spine: Array = plan.get("ceremonial_spine_waypoints", []) as Array
	var existing_blds: Array = dresser.get_building_exclusion_rects()
	var realized_arc_set := {}
	var new_arc_rects: Array[Dictionary] = []

	for arc_raw: Variant in (plaza_plan.get("frontage_arcs", []) as Array):
		if not (arc_raw is Dictionary):
			continue
		var arc: Dictionary = arc_raw as Dictionary
		var arc_id: String = str(arc.get("id", ""))
		var bays: Array = arc.get("bays", []) as Array
		var arc_node: Node3D = null
		if arcs_root != null:
			arc_node = Node3D.new()
			arc_node.name = "Arc_%s" % arc_id
			arc_node.set_meta("arc_id", arc_id)
			arc_node.set_meta("story_min", int(arc.get("story_min", 3)))
			arc_node.set_meta("story_max", int(arc.get("story_max", 5)))
			arc_node.set_meta("has_colonnade", bool(arc.get("has_colonnade", true)))
			arcs_root.add_child(arc_node)

		for bay_raw: Variant in bays:
			if not (bay_raw is Dictionary):
				continue
			var bay: Dictionary = bay_raw as Dictionary
			var bay_id: String = str(bay.get("bay_id", ""))
			var eid: String = str(bay.get("entry_id", ""))
			var off: Vector2 = bay.get("offset", Vector2.ZERO) as Vector2
			var yaw: float = float(bay.get("yaw", 0.0))
			var pos := Vector3(anchor.x + off.x, anchor.y, anchor.z + off.y)

			var host: Dictionary = dresser.call("_find_terrace_at", pos.x, pos.z, anchor.y, terraces)
			if host.is_empty() or absf(float(host.get("top_y", anchor.y)) - anchor.y) > MAX_GROUNDING_GAP_M:
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "reason": "missing_deck"})
				continue
			pos.y = float(host.get("top_y", anchor.y))

			if not pool.is_reviewed(eid) or pool.world_mesh_route(eid) != WorldPool.WORLD_MESH:
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "entry_id": eid, "reason": "unreviewed_asset"})
				continue
			var proto: Dictionary = dresser.call("_get_or_extract_glb_prototype", hydrator, eid, true)
			if str(proto.get("hydrated_from", "")) != "catalog" or (proto.get("parts", []) as Array).is_empty():
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "entry_id": eid, "reason": "missing_catalog_glb"})
				continue

			var bounds: AABB = proto.get("bounds", AABB()) as AABB
			var bay_rect := _rotated_xz_rect(Vector2(pos.x, pos.z), Vector2(bounds.size.x, bounds.size.z), yaw)
			var half_diag: float = 0.5 * Vector2(bounds.size.x, bounds.size.z).length()

			# Deck containment and grounding gap <= 10mm
			var gap: float = float(dresser.call("_deck_gap", pos, maxf(bounds.size.x, bounds.size.z) * 0.5, host, ground))
			if not is_finite(gap) or gap > MAX_GROUNDING_GAP_M:
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "reason": "missing_support", "gap": gap})
				continue

			# Reserved event ring protection (2.0-4.4m)
			if rect_intrudes_reserved_event_ring(bay_rect, reserved_ring_world):
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "reason": "event_ring_intrusion"})
				continue

			# Zero overlap with existing Capital buildings or sibling arc bays
			var overlaps_existing := false
			for br: Dictionary in existing_blds:
				if absf(pos.y - float(br.get("y", 0.0))) > 18.0:
					continue
				var raw_r := {
					"x0": float(br.get("raw_x0", br.get("x0", 0.0))),
					"x1": float(br.get("raw_x1", br.get("x1", 0.0))),
					"z0": float(br.get("raw_z0", br.get("z0", 0.0))),
					"z1": float(br.get("raw_z1", br.get("z1", 0.0))),
				}
				if _rects_overlap(bay_rect, raw_r, 0.25):
					overlaps_existing = true
					break
			if not overlaps_existing:
				for prev_r: Dictionary in new_arc_rects:
					if _rects_overlap(bay_rect, prev_r, 0.25):
						overlaps_existing = true
						break
			if overlaps_existing:
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "reason": "building_overlap"})
				continue

			# Clear ceremonial spine
			if not _clears_spine(pos, minf(bounds.size.x, bounds.size.z) * 0.5, spine):
				report.rejected.append({"stage": "frontage_arc", "id": bay_id, "reason": "ceremonial_spine"})
				continue

			# Mount real catalog building geometry (submerged plinth buildings sit at local y=0)
			var mount_lift: float = 0.0 if bool(proto.get("is_building", true)) else -bounds.position.y
			if arc_node != null:
				_mount_prototype_mesh_node(
					arc_node,
					bay_id,
					eid,
					proto,
					pos,
					yaw,
					mount_lift,
					{
						"arc_id": arc_id,
						"bay_id": bay_id,
						"stories": int(bay.get("stories", 3)),
						"has_colonnade": bool(arc.get("has_colonnade", true)),
						"relief_category": "building",
					}
				)
			if collision_body != null:
				var col_rec := {"id": bay_id, "entry_id": eid, "pos": pos, "rot_y": yaw}
				Round5City.add_open_colliders(collision_body, col_rec, proto, mount_lift)

			# Register building exclusion so subsequent passes never overlap this frontage building
			var excl_entry := {
				"id": bay_id,
				"kind": "v5_frontage_arc",
				"raw_x0": bay_rect.x0,
				"raw_x1": bay_rect.x1,
				"raw_z0": bay_rect.z0,
				"raw_z1": bay_rect.z1,
				"x0": bay_rect.x0 - 0.15,
				"x1": bay_rect.x1 + 0.15,
				"z0": bay_rect.z0 - 0.15,
				"z1": bay_rect.z1 + 0.15,
				"y": pos.y,
			}
			dresser._building_exclusions.append(excl_entry)
			new_arc_rects.append(bay_rect)
			realized_arc_set[arc_id] = true
			report.max_grounding_gap_m = maxf(report.max_grounding_gap_m, gap)
			report.frontage_bays.append({
				"bay_id": bay_id,
				"arc_id": arc_id,
				"entry_id": eid,
				"pos": pos,
				"yaw": yaw,
				"bounds_size": bounds.size,
				"rect": bay_rect,
				"stories": int(bay.get("stories", 3)),
				"has_colonnade": bool(arc.get("has_colonnade", true)),
				"support_gap_m": gap,
				"half_diag_m": half_diag,
			})
			report.frontage_bays_realized += 1

	var realized_arc_ids: Array[String] = []
	for aid: Variant in realized_arc_set.keys():
		realized_arc_ids.append(str(aid))
	realized_arc_ids.sort()
	report.frontage_arc_ids_realized = realized_arc_ids
	report.frontage_arcs_realized = realized_arc_ids.size()

	# ------------------------------------------------------------------------
	# 3. Materialize multi-role Functional Life Clusters (>= 6 clusters, >= 3 roles)
	# ------------------------------------------------------------------------
	var placed_cluster_members: Array[Dictionary] = []
	var min_roles: int = 999
	for clu_raw: Variant in (plaza_plan.get("life_clusters", []) as Array):
		if not (clu_raw is Dictionary):
			continue
		var clu: Dictionary = clu_raw as Dictionary
		var cid: String = str(clu.get("id", ""))
		var ckind: String = str(clu.get("kind", ""))
		var carcid: String = str(clu.get("arc_id", ""))
		var members_spec: Array = clu.get("members", []) as Array
		var realized_members: Array[Dictionary] = []
		var distinct_roles := {}

		for m_raw: Variant in members_spec:
			if not (m_raw is Dictionary):
				continue
			var m: Dictionary = m_raw as Dictionary
			var mid: String = str(m.get("id", ""))
			var mrole: String = str(m.get("role", ""))
			var eid: String = str(m.get("entry_id", ""))
			var off: Vector2 = m.get("offset", Vector2.ZERO) as Vector2
			var yaw: float = float(m.get("yaw", 0.0))
			var co_seated: bool = bool(m.get("co_seated", false))
			var shared_focal: bool = bool(m.get("shared_with_focal_slot", false))
			var pos := Vector3(anchor.x + off.x, anchor.y, anchor.z + off.y)

			var host: Dictionary = dresser.call("_find_terrace_at", pos.x, pos.z, anchor.y, terraces)
			if host.is_empty() or absf(float(host.get("top_y", anchor.y)) - anchor.y) > MAX_GROUNDING_GAP_M:
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "reason": "missing_deck"})
				continue
			pos.y = float(host.get("top_y", anchor.y))

			# Central landmark may reuse the focal slot already placed at plaza_center by _plan_expansion
			if shared_focal:
				var focal_rec: Dictionary = {}
				for p_rec: Dictionary in dresser._placed_props:
					if str(p_rec.get("round6_slot", "")) == "m2_market_focal_centerpiece":
						focal_rec = p_rec
						break
				if not focal_rec.is_empty():
					var fpos: Vector3 = focal_rec["pos"] as Vector3
					var frad: float = float(focal_rec.get("footprint_radius", 0.75))
					var fgap: float = float(dresser.call("_deck_gap", fpos, frad, host, ground))
					if is_finite(fgap) and fgap <= MAX_GROUNDING_GAP_M and not intrudes_reserved_event_ring(Vector2(fpos.x, fpos.z), frad, reserved_ring_world):
						distinct_roles[mrole] = true
						var rec_out := {
							"id": mid,
							"cluster_id": cid,
							"role": mrole,
							"entry_id": str(focal_rec.get("entry_id", eid)),
							"pos": fpos,
							"yaw": float(focal_rec.get("rot_y", 0.0)),
							"radius": frad,
							"support_gap_m": fgap,
							"co_seated": false,
							"reused_focal": true,
						}
						realized_members.append(rec_out)
						placed_cluster_members.append(rec_out)
						report.max_grounding_gap_m = maxf(report.max_grounding_gap_m, fgap)
						continue

			if not pool.is_reviewed(eid) or pool.world_mesh_route(eid) != WorldPool.WORLD_MESH:
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "entry_id": eid, "reason": "unreviewed_asset"})
				continue
			var proto: Dictionary = dresser.call("_get_or_extract_glb_prototype", hydrator, eid, true)
			if str(proto.get("hydrated_from", "")) != "catalog" or (proto.get("parts", []) as Array).is_empty():
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "entry_id": eid, "reason": "missing_catalog_glb"})
				continue

			var bounds: AABB = proto.get("bounds", AABB()) as AABB
			var reach := bounds.position.abs().max(bounds.end.abs())
			var measured_r: float = Vector2(reach.x, reach.z).length()
			var effective_r: float = 0.45 if co_seated else measured_r

			# Enforce reserved event ring (2.0-4.4m strictly clear!)
			if intrudes_reserved_event_ring(Vector2(pos.x, pos.z), effective_r, reserved_ring_world):
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "reason": "event_ring_intrusion"})
				continue

			# Enforce grounding gap <= 10mm
			var gap: float = float(dresser.call("_deck_gap", pos, effective_r, host, ground))
			if not is_finite(gap) or gap > MAX_GROUNDING_GAP_M:
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "reason": "missing_support", "gap": gap})
				continue

			# Enforce ceremonial spine clearance
			if not _clears_spine(pos, effective_r, spine):
				report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "reason": "ceremonial_spine"})
				continue

			if co_seated:
				# Multi-voxel eco_canopy_clusters tree seated cleanly inside its tree_pit collar
				var bld_hit := false
				for br: Dictionary in dresser._building_exclusions:
					if absf(pos.y - float(br.get("y", 0.0))) > 18.0:
						continue
					var rr := {
						"x0": float(br.get("raw_x0", br.get("x0", 0.0))),
						"x1": float(br.get("raw_x1", br.get("x1", 0.0))),
						"z0": float(br.get("raw_z0", br.get("z0", 0.0))),
						"z1": float(br.get("raw_z1", br.get("z1", 0.0))),
					}
					if _point_dist_to_rect(Vector2(pos.x, pos.z), rr) < effective_r:
						bld_hit = true
						break
				if bld_hit:
					report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "reason": "building_overlap"})
					continue
				var mount_lift: float = -bounds.position.y
				if canopies_root != null:
					_mount_prototype_mesh_node(
						canopies_root,
						mid,
						eid,
						proto,
						pos,
						yaw,
						mount_lift,
						{
							"cluster_id": cid,
							"cluster_role": mrole,
							"eco_canopy": eid.begins_with("eco_can_"),
							"relief_category": "flora",
						}
					)
				if collision_body != null:
					var cs := CollisionShape3D.new()
					cs.name = "Col_%s" % mid
					var cyl := CylinderShape3D.new()
					cyl.radius = 0.35
					cyl.height = clampf(bounds.size.y * 0.55, 1.8, 3.2)
					cs.shape = cyl
					cs.position = pos + Vector3(0.0, cyl.height * 0.5, 0.0)
					collision_body.add_child(cs)
				if rings_root != null:
					var mulch_built: Dictionary = _build_tree_pit_mulch_pad_mesh(pos, 1.0)
					var mulch_mi := MeshInstance3D.new()
					mulch_mi.name = "TreePitMulch_%s" % mid
					mulch_mi.mesh = mulch_built["mesh"] as ArrayMesh
					mulch_mi.material_override = ring_material
					mulch_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
					mulch_mi.set_meta("surface_zone", "tree_pit")
					mulch_mi.set_meta("surface_zone_id", 6)
					mulch_mi.set_meta("kit_primary", 23)
					mulch_mi.set_meta("kit_primary_id", "tree_pit_mulch_soil")
					mulch_mi.set_meta("cluster_id", cid)
					rings_root.add_child(mulch_mi)
				if eid.begins_with("eco_can_"):
					report.eco_canopy_count += 1
			else:
				var place_mode: String = "interactive" if dresser.INTERACTIVE_PROP_SPECS.has(eid) else "multimesh"
				var ok_place: bool = bool(dresser.call(
					"_try_place_prop",
					eid,
					str(host.get("zone_id", "Zone B")),
					str(host.get("id", "")),
					"v5_cluster_%s" % mrole,
					place_mode,
					pos,
					yaw,
					host,
					terraces,
					1.0,
					effective_r
				))
				if not ok_place:
					report.rejected.append({"stage": "life_cluster", "cluster": cid, "id": mid, "entry_id": eid, "reason": "occupied_or_blocked"})
					continue
				var placed_rec: Dictionary = dresser._placed_props.back()
				placed_rec["id"] = mid
				placed_rec["v5_cluster_id"] = cid
				placed_rec["v5_cluster_role"] = mrole
				placed_rec["v5_plaza_district"] = district
				placed_rec["mount_lift"] = -bounds.position.y

			distinct_roles[mrole] = true
			var m_out := {
				"id": mid,
				"cluster_id": cid,
				"role": mrole,
				"entry_id": eid,
				"pos": pos,
				"yaw": yaw,
				"radius": effective_r,
				"support_gap_m": gap,
				"co_seated": co_seated,
			}
			realized_members.append(m_out)
			placed_cluster_members.append(m_out)
			report.max_grounding_gap_m = maxf(report.max_grounding_gap_m, gap)

		var role_count: int = distinct_roles.size()
		if not realized_members.is_empty():
			min_roles = mini(min_roles, role_count)
			report.life_clusters.append({
				"id": cid,
				"kind": ckind,
				"arc_id": carcid,
				"role_count": role_count,
				"roles": distinct_roles.keys(),
				"member_count": realized_members.size(),
				"members": realized_members,
			})
			report.clusters_realized += 1

	report.min_roles_per_cluster = 0 if report.clusters_realized == 0 else min_roles

	# ------------------------------------------------------------------------
	# 3b. Wave 6 True 3D Stepped Plaza Micro-Relief (Rim Curb, Drainage Gutter,
	#     Radial Cast-Iron Grates, Tactile Rib Dividers, 2-Step Dais, Bollards)
	# ------------------------------------------------------------------------
	if district_root != null:
		var relief_obstacles: Array[Dictionary] = []
		var wc_xz := Vector2(world_center.x, world_center.z)
		var mon_clear_r: float = 1.08
		for p_rec: Dictionary in dresser._placed_props:
			var pp: Vector3 = p_rec["pos"] as Vector3
			if absf(pp.y - world_center.y) > 3.0:
				continue
			var p2 := Vector2(pp.x, pp.z)
			var dist_c: float = p2.distance_to(wc_xz)
			if dist_c <= 1.8:
				mon_clear_r = maxf(mon_clear_r, float(p_rec.get("footprint_radius", 0.85)) + 0.16)
			elif dist_c <= max_apron_r + 3.0:
				relief_obstacles.append({"xz": p2, "r": maxf(float(p_rec.get("footprint_radius", 0.7)), 0.75)})
		for pm: Dictionary in placed_cluster_members:
			var mp_v: Vector3 = pm["pos"] as Vector3
			var p2 := Vector2(mp_v.x, mp_v.z)
			if p2.distance_to(wc_xz) > 1.8:
				relief_obstacles.append({"xz": p2, "r": maxf(float(pm.get("radius", 0.7)), 0.75)})
		for bay: Dictionary in (report.frontage_bays as Array):
			var bpos: Vector3 = bay["pos"] as Vector3
			var bsize: Vector3 = bay["bounds_size"] as Vector3
			var br: float = 0.5 * Vector2(bsize.x, bsize.z).length()
			relief_obstacles.append({"xz": Vector2(bpos.x, bpos.z), "r": br + 1.2})

		var entry_angles: Array[float] = [0.0, PI * 0.5, PI, -PI * 0.5]
		var pr_built: Dictionary = StreetReliefBuilder.build_plaza_relief_buffer(
			world_center,
			max_apron_r,
			mon_clear_r,
			entry_angles,
			relief_obstacles,
			"curbed_above",
			reserved_ring_world
		)
		var pr_buf: StreetReliefBuilder.V2ReliefBuffer = pr_built["buffer"] as StreetReliefBuilder.V2ReliefBuffer
		var pr_metrics: Dictionary = pr_built["metrics"] as Dictionary
		if not pr_buf.idx.is_empty():
			var relief_mat := _build_ring_shader_material(wc_xz, max_apron_r)
			relief_mat.set_shader_parameter("surface_plaza_polar_blend", 0.0)
			relief_mat.set_shader_parameter("surface_plaza_use_world_center", false)
			var pr_mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(pr_buf, relief_mat)
			var pr_mi := MeshInstance3D.new()
			pr_mi.name = "PlazaRelief_%s" % district
			pr_mi.mesh = pr_mesh
			pr_mi.material_override = relief_mat
			pr_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			pr_mi.visibility_range_end = 360.0
			pr_mi.set_meta("mesh_source", "v5_plaza_relief")
			pr_mi.set_meta("surface_zone", "curb")
			pr_mi.set_meta("owner_id", "plaza_relief:%s" % district)
			pr_mi.set_meta("material_layout_version", 2)
			pr_mi.set_meta("has_v2_surface_channels", true)
			pr_mi.set_meta("plaza_relief_metrics", pr_metrics)
			district_root.add_child(pr_mi)
		report["plaza_relief"] = pr_metrics

	# ------------------------------------------------------------------------
	# 3c. Wave 2 (W2-06): Instanced Overhead Lantern Festoon Cables & Banners
	# ------------------------------------------------------------------------
	var festoon_stats: Dictionary = {
		"span_count": 0,
		"cable_segments": 0,
		"lantern_count": 0,
		"banner_count": 0,
		"multimesh_batches": 0,
	}
	if district_root != null and report.frontage_bays.size() >= 2:
		var festoon_spans: Array[Dictionary] = _derive_plaza_festoon_spans(
			world_center,
			report.frontage_bays,
			max_apron_r
		)
		if not festoon_spans.is_empty():
			var festoon_res: Dictionary = build_overhead_festoon_spans(
				district_root,
				festoon_spans,
				"pilot_port_hydro_megacity",
				"PlazaFestoons_%s" % district
			)
			festoon_stats = festoon_res.get("stats", festoon_stats) as Dictionary
	report["overhead_festoons"] = festoon_stats

	# ------------------------------------------------------------------------
	# 4. Independent Final Audit (Event Ring 2.0-4.4m, Overlaps, Grounding)
	# ------------------------------------------------------------------------
	var ring_intrusions: int = 0
	var bld_overlaps: int = 0
	var prop_overlaps: int = 0

	# Check ALL placed props in dresser near this plaza against reserved_event_ring
	for p_rec: Dictionary in dresser._placed_props:
		var p_pos: Vector3 = p_rec["pos"] as Vector3
		if absf(p_pos.y - world_center.y) > 4.0:
			continue
		var p_rad: float = 0.08 if p_rec.has("round5_district") else float(p_rec.get("footprint_radius", 0.6))
		if intrudes_reserved_event_ring(Vector2(p_pos.x, p_pos.z), p_rad, reserved_ring_world):
			ring_intrusions += 1

	# Check materialized frontage arc bays against reserved_event_ring and pairwise overlaps
	for i: int in range(report.frontage_bays.size()):
		var ba: Dictionary = report.frontage_bays[i] as Dictionary
		var ra: Dictionary = ba["rect"] as Dictionary
		if rect_intrudes_reserved_event_ring(ra, reserved_ring_world):
			ring_intrusions += 1
		for j: int in range(i + 1, report.frontage_bays.size()):
			var bb: Dictionary = report.frontage_bays[j] as Dictionary
			var rb: Dictionary = bb["rect"] as Dictionary
			if _rects_overlap(ra, rb, 0.0):
				bld_overlaps += 1

	# Check pairwise prop-to-prop overlaps across all cluster members
	for i: int in range(placed_cluster_members.size()):
		var ma: Dictionary = placed_cluster_members[i]
		var pa: Vector3 = ma["pos"] as Vector3
		var ra_f: float = float(ma["radius"])
		for j: int in range(i + 1, placed_cluster_members.size()):
			var mb: Dictionary = placed_cluster_members[j]
			if str(ma["cluster_id"]) == str(mb["cluster_id"]) and (bool(ma["co_seated"]) or bool(mb["co_seated"])):
				continue
			var pb: Vector3 = mb["pos"] as Vector3
			var rb_f: float = float(mb["radius"])
			if Vector2(pa.x, pa.z).distance_to(Vector2(pb.x, pb.z)) + 0.001 < (ra_f + rb_f):
				prop_overlaps += 1

	var dresser_bld_audit: Dictionary = dresser.call("audit_building_overlaps")
	bld_overlaps += int(dresser_bld_audit.get("overlap_count", 0))

	report.event_ring_intrusions = ring_intrusions
	report.building_overlaps = bld_overlaps
	report.prop_overlaps = prop_overlaps
	report.ok = (
		report.paving_rings_realized >= report.paving_rings_planned
		and report.frontage_arcs_realized >= report.frontage_arcs_planned
		and report.clusters_realized >= 6
		and report.min_roles_per_cluster >= 3
		and ring_intrusions == 0
		and bld_overlaps == 0
		and prop_overlaps == 0
		and report.max_grounding_gap_m <= MAX_GROUNDING_GAP_M
	)
	return report


# ============================================================================
# Wave 2 (W2-06): Instanced Overhead Lantern Festoon Cables & Heraldic Banners
# ============================================================================

static func _derive_plaza_festoon_spans(
	world_center: Vector3,
	frontage_bays: Array,
	max_apron_r: float
) -> Array[Dictionary]:
	var spans: Array[Dictionary] = []
	var anchors: Array[Vector3] = []
	for bay_raw: Variant in frontage_bays:
		if not (bay_raw is Dictionary):
			continue
		var bay: Dictionary = bay_raw as Dictionary
		var bpos: Vector3 = bay.get("pos", world_center) as Vector3
		var bsize: Vector3 = bay.get("bounds_size", Vector3(8.0, 9.0, 8.0)) as Vector3
		var to_c := Vector2(world_center.x - bpos.x, world_center.z - bpos.z)
		if to_c.length_squared() < 1.0:
			continue
		var dir2: Vector2 = to_c.normalized()
		var face_off: float = minf(bsize.x, bsize.z) * 0.48
		var ay: float = bpos.y + clampf(bsize.y * 0.56, 4.9, 6.2)
		anchors.append(Vector3(bpos.x + dir2.x * face_off, ay, bpos.z + dir2.y * face_off))

	var max_span: float = maxf(max_apron_r * 2.35, 34.0)
	var span_idx: int = 0
	for i: int in range(anchors.size()):
		for j: int in range(i + 1, anchors.size()):
			var a: Vector3 = anchors[i]
			var b: Vector3 = anchors[j]
			var d_xz: float = Vector2(b.x - a.x, b.z - a.z).length()
			if d_xz < 7.0 or d_xz > max_span:
				continue
			spans.append({
				"id": "plaza_festoon_%d" % span_idx,
				"a": a,
				"b": b,
				"sag_m": clampf(0.45 + d_xz * 0.024, 0.45, 1.15),
				"lantern_count": clampi(int(floor(d_xz / 3.4)), 2, 7),
				"banner_count": clampi(int(floor(d_xz / 4.2)), 2, 6),
				"kind": "combined",
			})
			span_idx += 1
			if spans.size() >= 6:
				return spans
	return spans


static func _build_voxel_lantern_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	# Compact voxel-craft hanging lantern (cap + warm glass core + base finial, total 0.42m tall)
	_append_colored_box(st, Vector3(0.0, -0.04, 0.0), Vector3(0.18, 0.06, 0.18), Color(0.16, 0.15, 0.17, 1.0))
	_append_colored_box(st, Vector3(0.0, -0.18, 0.0), Vector3(0.22, 0.24, 0.22), Color(1.0, 0.84, 0.46, 1.0))
	_append_colored_box(st, Vector3(0.0, -0.34, 0.0), Vector3(0.16, 0.06, 0.16), Color(0.16, 0.15, 0.17, 1.0))
	st.generate_normals()
	return st.commit()


static func _build_heraldic_banner_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	# Crossbar rod + stepped swallowtail heraldic pennant (0.54m wide x 0.92m tall)
	_append_colored_box(st, Vector3(0.0, -0.02, 0.0), Vector3(0.62, 0.05, 0.05), Color(0.28, 0.22, 0.16, 1.0))
	_append_colored_box(st, Vector3(0.0, -0.34, 0.0), Vector3(0.50, 0.58, 0.04), Color(0.96, 0.96, 0.96, 1.0))
	_append_colored_box(st, Vector3(-0.14, -0.74, 0.0), Vector3(0.18, 0.24, 0.04), Color(0.92, 0.92, 0.92, 1.0))
	_append_colored_box(st, Vector3(0.14, -0.74, 0.0), Vector3(0.18, 0.24, 0.04), Color(0.92, 0.92, 0.92, 1.0))
	st.generate_normals()
	return st.commit()


static func _append_colored_box(st: SurfaceTool, center: Vector3, size: Vector3, col: Color) -> void:
	var hx: float = size.x * 0.5
	var hy: float = size.y * 0.5
	var hz: float = size.z * 0.5
	var c000 := center + Vector3(-hx, -hy, -hz)
	var c100 := center + Vector3(hx, -hy, -hz)
	var c110 := center + Vector3(hx, hy, -hz)
	var c010 := center + Vector3(-hx, hy, -hz)
	var c001 := center + Vector3(-hx, -hy, hz)
	var c101 := center + Vector3(hx, -hy, hz)
	var c111 := center + Vector3(hx, hy, hz)
	var c011 := center + Vector3(-hx, hy, hz)
	var faces := [
		[c001, c101, c111, c011], # +Z
		[c100, c000, c010, c110], # -Z
		[c101, c100, c110, c111], # +X
		[c000, c001, c011, c010], # -X
		[c011, c111, c110, c010], # +Y
		[c000, c100, c101, c001], # -Y
	]
	for f: Array in faces:
		st.set_color(col)
		st.add_vertex(f[0] as Vector3)
		st.set_color(col)
		st.add_vertex(f[1] as Vector3)
		st.set_color(col)
		st.add_vertex(f[2] as Vector3)
		st.set_color(col)
		st.add_vertex(f[0] as Vector3)
		st.set_color(col)
		st.add_vertex(f[2] as Vector3)
		st.set_color(col)
		st.add_vertex(f[3] as Vector3)


static func _expand_aabb_with_xform(acc: AABB, has_any: bool, xf: Transform3D, mesh_aabb: AABB) -> AABB:
	var lo: Vector3 = mesh_aabb.position
	var hi: Vector3 = mesh_aabb.end
	var out: AABB = acc
	for xi: int in range(2):
		var px: float = lo.x if xi == 0 else hi.x
		for yi: int in range(2):
			var py: float = lo.y if yi == 0 else hi.y
			for zi: int in range(2):
				var pz: float = lo.z if zi == 0 else hi.z
				var pt: Vector3 = xf * Vector3(px, py, pz)
				if not has_any and xi == 0 and yi == 0 and zi == 0:
					out = AABB(pt, Vector3.ZERO)
				else:
					out = out.expand(pt)
	return out


static func _build_instanced_festoon_batch(
	node_name: String,
	mesh: Mesh,
	mat: Material,
	xforms: Array[Transform3D],
	colors: Array[Color],
	vis_end_m: float,
	role_tag: String,
	city_id: String
) -> MultiMeshInstance3D:
	if xforms.is_empty():
		return null
	var use_col: bool = colors.size() == xforms.size()
	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = use_col
	mm.mesh = mesh
	mm.instance_count = xforms.size()
	mm.visible_instance_count = xforms.size()
	var mesh_aabb: AABB = mesh.get_aabb()
	var combined := AABB()
	var store_headless: bool = (RenderingServer.get_rendering_device() == null)
	var packed_12 := PackedFloat32Array()
	if store_headless:
		packed_12.resize(xforms.size() * 12)
	for i: int in range(xforms.size()):
		var xf: Transform3D = xforms[i]
		mm.set_instance_transform(i, xf)
		if use_col:
			mm.set_instance_color(i, colors[i])
		combined = _expand_aabb_with_xform(combined, i > 0, xf, mesh_aabb)
		if store_headless:
			var o: int = i * 12
			packed_12[o + 0] = xf.basis.x.x
			packed_12[o + 1] = xf.basis.x.y
			packed_12[o + 2] = xf.basis.x.z
			packed_12[o + 3] = xf.basis.y.x
			packed_12[o + 4] = xf.basis.y.y
			packed_12[o + 5] = xf.basis.y.z
			packed_12[o + 6] = xf.basis.z.x
			packed_12[o + 7] = xf.basis.z.y
			packed_12[o + 8] = xf.basis.z.z
			packed_12[o + 9] = xf.origin.x
			packed_12[o + 10] = xf.origin.y
			packed_12[o + 11] = xf.origin.z
	mm.custom_aabb = combined

	var mmi := MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	mmi.custom_aabb = combined
	mmi.material_override = mat
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mmi.visibility_range_end = vis_end_m
	mmi.visibility_range_end_margin = 16.0
	mmi.set_meta("mesh_source", "w2_overhead_festoon")
	mmi.set_meta("festoon_role", role_tag)
	mmi.set_meta("city_id", city_id)
	mmi.set_meta("instanced_count", xforms.size())
	if store_headless:
		mmi.set_meta("instance_transforms_12", packed_12)
	return mmi


## Builds batched MultiMeshInstance3D overhead lantern festoon cables, wall brackets,
## hanging voxel lanterns, and culturally tinted heraldic street banners (`<= 4` draw calls total).
static func build_overhead_festoon_spans(
	parent: Node3D,
	spans: Array[Dictionary],
	city_id: String = "pilot_port_hydro_megacity",
	root_name: String = "OverheadFestoons"
) -> Dictionary:
	var stats := {
		"span_count": 0,
		"cable_segments": 0,
		"bracket_count": 0,
		"lantern_count": 0,
		"banner_count": 0,
		"multimesh_batches": 0,
	}
	if parent == null or spans.is_empty():
		return {"root": null, "stats": stats, "lantern_material": null}

	var pal: Dictionary = CAPITAL_HERALDIC_PALETTES.get(
		city_id,
		CAPITAL_HERALDIC_PALETTES["pilot_port_hydro_megacity"]
	) as Dictionary
	var col_pri: Color = pal["primary"] as Color
	var col_sec: Color = pal["secondary"] as Color
	var col_acc: Color = pal["accent"] as Color
	var col_lan: Color = pal["lantern"] as Color
	var banner_cycle: Array[Color] = [col_pri, col_sec, col_acc]

	var cable_xforms: Array[Transform3D] = []
	var bracket_xforms: Array[Transform3D] = []
	var lantern_xforms: Array[Transform3D] = []
	var banner_xforms: Array[Transform3D] = []
	var banner_colors: Array[Color] = []

	var cable_segs_per_span: int = 8
	var span_counter: int = 0
	for sp: Dictionary in spans:
		var a: Vector3 = sp.get("a", Vector3.ZERO) as Vector3
		var b: Vector3 = sp.get("b", Vector3.ZERO) as Vector3
		var d_xz: float = Vector2(b.x - a.x, b.z - a.z).length()
		if d_xz < 4.5 or d_xz > 42.0:
			continue
		var sag_m: float = clampf(float(sp.get("sag_m", 0.65)), 0.30, 1.35)
		var kind: String = str(sp.get("kind", "combined"))
		var lantern_n: int = int(sp.get("lantern_count", 4))
		var banner_n: int = int(sp.get("banner_count", 4))
		if kind == "banner":
			lantern_n = 0
		elif kind == "lantern":
			banner_n = 0

		var dir_xz := Vector3(b.x - a.x, 0.0, b.z - a.z).normalized()
		var yaw_span: float = atan2(dir_xz.x, dir_xz.z)
		var bracket_basis_a := Basis(Vector3.UP, yaw_span)
		var bracket_basis_b := Basis(Vector3.UP, yaw_span + PI)
		bracket_xforms.append(Transform3D(bracket_basis_a, a))
		bracket_xforms.append(Transform3D(bracket_basis_b, b))

		# Catenary cable segments
		for s_idx: int in range(cable_segs_per_span):
			var t0: float = float(s_idx) / float(cable_segs_per_span)
			var t1: float = float(s_idx + 1) / float(cable_segs_per_span)
			var p0 := a.lerp(b, t0) - Vector3(0.0, 4.0 * sag_m * t0 * (1.0 - t0), 0.0)
			var p1 := a.lerp(b, t1) - Vector3(0.0, 4.0 * sag_m * t1 * (1.0 - t1), 0.0)
			var seg_v: Vector3 = p1 - p0
			var seg_len: float = seg_v.length()
			if seg_len < 0.05:
				continue
			var seg_dir: Vector3 = seg_v / seg_len
			var up_ref: Vector3 = Vector3.UP if absf(seg_dir.y) < 0.96 else Vector3.RIGHT
			var basis_seg: Basis = Basis.looking_at(seg_dir, up_ref).scaled(Vector3(1.0, 1.0, seg_len))
			cable_xforms.append(Transform3D(basis_seg, (p0 + p1) * 0.5))

		# Hanging lanterns evenly spaced along the catenary
		for li: int in range(lantern_n):
			var t: float = float(li + 1) / float(lantern_n + 1)
			var pt := a.lerp(b, t) - Vector3(0.0, 4.0 * sag_m * t * (1.0 - t), 0.0)
			lantern_xforms.append(Transform3D(Basis(Vector3.UP, yaw_span), pt))

		# Heraldic banners offset by half-phase from lanterns so both read crisply
		for bi: int in range(banner_n):
			var t: float = (float(bi) + 0.5) / float(maxi(banner_n, 1))
			t = clampf(lerpf(0.14, 0.86, t), 0.12, 0.88)
			var pt := a.lerp(b, t) - Vector3(0.0, 4.0 * sag_m * t * (1.0 - t), 0.0)
			# Slight alternating wind flutter pitch for organic medieval street rhythm
			var flutter_rad: float = 0.08 if ((bi + span_counter) % 2 == 0) else -0.06
			var b_basis: Basis = Basis(Vector3.UP, yaw_span + PI * 0.5) * Basis(Vector3.RIGHT, flutter_rad)
			banner_xforms.append(Transform3D(b_basis, pt))
			banner_colors.append(banner_cycle[(bi + span_counter) % banner_cycle.size()])

		span_counter += 1

	if span_counter == 0:
		return {"root": null, "stats": stats, "lantern_material": null}

	var festoon_root := Node3D.new()
	festoon_root.name = root_name
	festoon_root.set_meta("city_id", city_id)
	festoon_root.set_meta("span_count", span_counter)
	parent.add_child(festoon_root)

	var cable_mesh := BoxMesh.new()
	cable_mesh.size = Vector3(0.045, 0.045, 1.0)
	var cable_mat := StandardMaterial3D.new()
	cable_mat.albedo_color = Color(0.16, 0.14, 0.13, 1.0)
	cable_mat.roughness = 0.88
	cable_mat.metallic = 0.25

	var bracket_mesh := BoxMesh.new()
	bracket_mesh.size = Vector3(0.20, 0.24, 0.36)
	var bracket_mat := StandardMaterial3D.new()
	bracket_mat.albedo_color = Color(0.18, 0.18, 0.20, 1.0)
	bracket_mat.roughness = 0.62
	bracket_mat.metallic = 0.72

	var lantern_mesh: ArrayMesh = _build_voxel_lantern_mesh()
	var lantern_mat := StandardMaterial3D.new()
	lantern_mat.vertex_color_use_as_albedo = true
	lantern_mat.roughness = 0.45
	lantern_mat.emission_enabled = true
	lantern_mat.emission = col_lan
	lantern_mat.emission_energy_multiplier = 1.65

	var banner_mesh: ArrayMesh = _build_heraldic_banner_mesh()
	var banner_mat := StandardMaterial3D.new()
	banner_mat.vertex_color_use_as_albedo = true
	banner_mat.roughness = 0.84
	banner_mat.metallic = 0.04
	banner_mat.cull_mode = BaseMaterial3D.CULL_DISABLED

	var batches: int = 0
	var mmi_cables := _build_instanced_festoon_batch(
		"MM_FestoonCables", cable_mesh, cable_mat, cable_xforms, [], 210.0, "festoon_cable", city_id
	)
	if mmi_cables != null:
		festoon_root.add_child(mmi_cables)
		batches += 1
	var mmi_brackets := _build_instanced_festoon_batch(
		"MM_FestoonBrackets", bracket_mesh, bracket_mat, bracket_xforms, [], 180.0, "festoon_bracket", city_id
	)
	if mmi_brackets != null:
		festoon_root.add_child(mmi_brackets)
		batches += 1
	var mmi_lanterns := _build_instanced_festoon_batch(
		"MM_FestoonLanterns", lantern_mesh, lantern_mat, lantern_xforms, [], 220.0, "festoon_lantern", city_id
	)
	if mmi_lanterns != null:
		festoon_root.add_child(mmi_lanterns)
		batches += 1
	var mmi_banners := _build_instanced_festoon_batch(
		"MM_FestoonBanners", banner_mesh, banner_mat, banner_xforms, banner_colors, 220.0, "festoon_banner", city_id
	)
	if mmi_banners != null:
		festoon_root.add_child(mmi_banners)
		batches += 1

	stats["span_count"] = span_counter
	stats["cable_segments"] = cable_xforms.size()
	stats["bracket_count"] = bracket_xforms.size()
	stats["lantern_count"] = lantern_xforms.size()
	stats["banner_count"] = banner_xforms.size()
	stats["multimesh_batches"] = batches
	festoon_root.set_meta("festoon_stats", stats)
	return {
		"root": festoon_root,
		"stats": stats,
		"lantern_material": lantern_mat,
	}
