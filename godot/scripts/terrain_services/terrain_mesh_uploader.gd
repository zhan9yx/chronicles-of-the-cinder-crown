class_name TerrainMeshUploader
extends "res://scripts/terrain_services/terrain_service_base.gd"

## Terrain Service 4/8: Main-thread budgeted GPU/scene mesh installation, atomic
## LOD swap, and zero-orphan node disposal.
##
## Migrated from seed_terrain_streamer.gd (static, consumed by SeedTerrainStreamer):
## - terrain PBR / relief semantic materials, legacy chunk node mounting, stepped
##   fallback chunk mesh, relief tile node + ArrayMesh (CUSTOM0/1) construction shared by
##   _build_v5_tile_mesh_node and _get_or_build_v6_array_mesh, mesh cache keys.
## - TerrainScatterLibrary (terrain_scatter_library.gd) owns all scatter resources.

const FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const SEED_GROUND_MATERIAL = preload("res://scripts/seed_ground_material.gd")
const WORLDGEN_CONFIG = preload("res://scripts/seed_worldgen_config.gd")

const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const CONTACT_DECAL_RECEIVER_LAYER: int = 1 << 14
const GROUND_RISER_MIN_STEP_M: float = 0.02

var _mesh_root: Node3D = null
var _uploaded_meta: Dictionary = {}   # tile_key -> Dictionary{lod, triangle_count, edit_revision}
var _tile_nodes: Dictionary = {}      # tile_key -> Node3D (transient scene nodes; rebuilt on restore)
var _total_triangles: int = 0
var _commit_count: int = 0
var _sub_biome_canopy_density: float = 0.0
var _sub_biome_duff_strength: float = 0.0
var _sub_biome_tint: Color = Color(1.0, 1.0, 1.0, 1.0)
var _managed_terrain_materials: Array[WeakRef] = []


func get_service_id() -> StringName:
	return &"terrain_mesh_uploader"


func get_state_owner_keys() -> PackedStringArray:
	return PackedStringArray([
		"terrain.mesh.uploaded_keys",
		"terrain.mesh.total_triangles",
		"terrain.mesh.commit_count",
	])


func install_tile_mesh(tile_key: String, packet: Dictionary) -> Dictionary:
	if tile_key.is_empty():
		return {"ok": false, "reason": "empty_tile_key"}
	if _uploaded_meta.has(tile_key):
		var old_meta: Dictionary = _uploaded_meta[tile_key] as Dictionary
		_total_triangles = maxi(0, _total_triangles - int(old_meta.get("triangle_count", 0)))

	var tri_count: int = maxi(0, int(packet.get("triangle_count", 0)))
	var lod: int = int(packet.get("lod", 0))
	var rev: int = int(packet.get("edit_revision", 0))
	_uploaded_meta[tile_key] = {
		"lod": lod,
		"triangle_count": tri_count,
		"edit_revision": rev,
	}
	_total_triangles += tri_count
	_commit_count += 1

	if _mesh_root != null and is_instance_valid(_mesh_root):
		_replace_tile_node(tile_key, int(packet.get("tx", 0)), int(packet.get("tz", 0)))

	return {
		"ok": true,
		"tile_key": tile_key,
		"triangle_count": tri_count,
		"commit_count": _commit_count,
	}


func evict_tile_mesh(tile_key: String) -> bool:
	if not _uploaded_meta.has(tile_key):
		return false
	var old_meta: Dictionary = _uploaded_meta[tile_key] as Dictionary
	_total_triangles = maxi(0, _total_triangles - int(old_meta.get("triangle_count", 0)))
	_uploaded_meta.erase(tile_key)
	_free_tile_node(tile_key)
	return true


func get_uploaded_tile_count() -> int:
	return _uploaded_meta.size()


func get_total_triangles() -> int:
	return _total_triangles


func get_commit_count() -> int:
	return _commit_count


func register_terrain_material(mat: Material) -> void:
	if not (mat is ShaderMaterial):
		return
	var sm: ShaderMaterial = mat as ShaderMaterial
	var target_id: int = sm.get_instance_id()
	for ref: WeakRef in _managed_terrain_materials:
		var obj: Object = ref.get_ref()
		if obj != null and obj.get_instance_id() == target_id:
			apply_sub_biome_params_to_material(sm, _sub_biome_canopy_density, _sub_biome_duff_strength, _sub_biome_tint)
			return
	_managed_terrain_materials.append(weakref(sm))
	apply_sub_biome_params_to_material(sm, _sub_biome_canopy_density, _sub_biome_duff_strength, _sub_biome_tint)


## Apply live canopy density, ground leaf-litter/duff blend, and sub-biome tint
## to all registered and mounted terrain ShaderMaterials.
func set_sub_biome_surface_params(canopy_density: float, duff_strength: float, tint: Color) -> void:
	_sub_biome_canopy_density = clampf(canopy_density, 0.0, 1.0) if is_finite(canopy_density) else 0.0
	_sub_biome_duff_strength = clampf(duff_strength, 0.0, 1.0) if is_finite(duff_strength) else 0.0
	_sub_biome_tint = tint

	var alive_refs: Array[WeakRef] = []
	var seen_ids: Dictionary = {}
	for ref: WeakRef in _managed_terrain_materials:
		var obj: Object = ref.get_ref()
		if obj is ShaderMaterial:
			var sm: ShaderMaterial = obj as ShaderMaterial
			seen_ids[sm.get_instance_id()] = true
			apply_sub_biome_params_to_material(sm, _sub_biome_canopy_density, _sub_biome_duff_strength, _sub_biome_tint)
			alive_refs.append(ref)
	_managed_terrain_materials = alive_refs

	if _mesh_root != null and is_instance_valid(_mesh_root):
		_apply_sub_biome_params_recursive(_mesh_root, seen_ids)


static func apply_sub_biome_params_to_material(
	mat: Material,
	canopy_density: float,
	duff_strength: float,
	tint: Color
) -> void:
	if not (mat is ShaderMaterial):
		return
	var sm: ShaderMaterial = mat as ShaderMaterial
	if sm.shader == null:
		return
	sm.set_shader_parameter("u_canopy_density", clampf(canopy_density, 0.0, 1.0) if is_finite(canopy_density) else 0.0)
	sm.set_shader_parameter("u_ground_duff_strength", clampf(duff_strength, 0.0, 1.0) if is_finite(duff_strength) else 0.0)
	sm.set_shader_parameter("u_sub_biome_tint", tint)


func _apply_sub_biome_params_recursive(node: Node, seen_ids: Dictionary) -> void:
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.material_override is ShaderMaterial:
			var ov_id: int = mi.material_override.get_instance_id()
			if not seen_ids.has(ov_id):
				seen_ids[ov_id] = true
				apply_sub_biome_params_to_material(mi.material_override, _sub_biome_canopy_density, _sub_biome_duff_strength, _sub_biome_tint)
		if mi.mesh != null:
			for s_idx: int in range(mi.mesh.get_surface_count()):
				var smat: Material = mi.get_active_material(s_idx)
				if smat is ShaderMaterial:
					var sid: int = smat.get_instance_id()
					if not seen_ids.has(sid):
						seen_ids[sid] = true
						apply_sub_biome_params_to_material(smat, _sub_biome_canopy_density, _sub_biome_duff_strength, _sub_biome_tint)
	for child: Node in node.get_children():
		_apply_sub_biome_params_recursive(child, seen_ids)


func _replace_tile_node(tile_key: String, tx: int, tz: int) -> void:
	_free_tile_node(tile_key)
	var tile_node := Node3D.new()
	tile_node.name = "TileMesh_%s" % tile_key.replace(",", "_")
	var tile_sz: float = _context.tile_size_m if _context != null else 32.0
	tile_node.position = Vector3(float(tx) * tile_sz, 0.0, float(tz) * tile_sz)
	_mesh_root.add_child(tile_node)
	_tile_nodes[tile_key] = tile_node


func _free_tile_node(tile_key: String) -> void:
	if not _tile_nodes.has(tile_key):
		return
	var node: Node = _tile_nodes[tile_key] as Node
	_tile_nodes.erase(tile_key)
	if node != null and is_instance_valid(node):
		var p: Node = node.get_parent()
		if p != null and is_instance_valid(p):
			p.remove_child(node)
		node.free()


func _clear_all_tile_nodes() -> void:
	for key_v: Variant in _tile_nodes.keys():
		_free_tile_node(str(key_v))
	_tile_nodes.clear()


func _on_configure(context: TerrainServiceContext) -> Error:
	_uploaded_meta.clear()
	_clear_all_tile_nodes()
	_total_triangles = 0
	_commit_count = 0
	if context.terrain_root != null and is_instance_valid(context.terrain_root):
		_mesh_root = Node3D.new()
		_mesh_root.name = "TerrainMeshRoot"
		attach_owned_node(_mesh_root, context.terrain_root)
	return OK


func _on_capture_state() -> Dictionary:
	return {
		"uploaded_meta": _uploaded_meta.duplicate(true),
		"total_triangles": _total_triangles,
		"commit_count": _commit_count,
	}


func _on_restore_state(data: Dictionary) -> Error:
	_clear_all_tile_nodes()
	_uploaded_meta = (data.get("uploaded_meta", {}) as Dictionary).duplicate(true)
	_total_triangles = maxi(0, int(data.get("total_triangles", 0)))
	_commit_count = maxi(0, int(data.get("commit_count", 0)))
	if _mesh_root != null and is_instance_valid(_mesh_root):
		var keys: Array = _uploaded_meta.keys()
		keys.sort()
		for key_v: Variant in keys:
			var key: String = str(key_v)
			var parts: PackedStringArray = key.split(",")
			if parts.size() == 2:
				_replace_tile_node(key, int(parts[0]), int(parts[1]))
	return OK


func _on_shutdown() -> void:
	_clear_all_tile_nodes()
	_uploaded_meta.clear()
	_managed_terrain_materials.clear()
	_sub_biome_canopy_density = 0.0
	_sub_biome_duff_strength = 0.0
	_sub_biome_tint = Color(1.0, 1.0, 1.0, 1.0)
	_mesh_root = null


# ------------------------------------------------------------------------------
# SeedTerrainStreamer mesh build slice (static, state-free)
# ------------------------------------------------------------------------------

static func create_terrain_pbr_material(is_rock_scatter: bool = false) -> Material:
	if not is_rock_scatter:
		var shared_mat: ShaderMaterial = SEED_GROUND_MATERIAL.shared()
		if shared_mat != null:
			return shared_mat
		push_error("TerrainMeshUploader.create_terrain_pbr_material(): SeedGroundMaterial.shared() failed (%s)" % TERRAIN_PBR_SHADER_PATH)
		return null
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if t_shader != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = t_shader
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("voxel_grid_size_m", 0.18)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50)
			sm.set_shader_parameter("relief_strength", 1.15)
			sm.set_shader_parameter("strata_contrast", 0.98)
			sm.set_shader_parameter("overhang_lip_shadow", 0.52)
			sm.set_shader_parameter("turf_speckle_strength", 0.70)
			sm.set_shader_parameter("snow_sparkle_strength", 0.88)
			sm.set_shader_parameter("wet_shore_height_m", 2.2)
			sm.set_shader_parameter("surface_bank_stratification_strength", 0.85)
			sm.set_shader_parameter("surface_shore_capillary_height_m", 0.38)
			return sm
	push_error("TerrainMeshUploader.create_terrain_pbr_material(rock_scatter): missing terrain shader %s" % TERRAIN_PBR_SHADER_PATH)
	return null


static func create_relief_semantic_material() -> Material:
	var shared_mat: ShaderMaterial = SEED_GROUND_MATERIAL.shared()
	if shared_mat != null:
		shared_mat.set_shader_parameter("use_relief_semantic_channels", true)
		return shared_mat
	push_error("TerrainMeshUploader.create_relief_semantic_material(): SeedGroundMaterial.shared() failed (%s)" % TERRAIN_PBR_SHADER_PATH)
	return null


static func make_tile_mesh_cache_key(
	tx: int,
	tz: int,
	lod: int,
	pkt_rev: int,
	is_refined: bool,
	digest_str: String
) -> String:
	return "%d,%d|L%d|R%d|V%d|%s" % [tx, tz, lod, pkt_rev, 6 if is_refined else 5, digest_str]


static func build_stepped_chunk_mesh_fallback(
	s_lo: int,
	s_hi: int,
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	origin_x: float,
	origin_z: float
) -> Dictionary:
	var stride: int = FALLBACK.CHUNK_CELLS + 2
	var positions: PackedVector3Array = PackedVector3Array()
	var normals: PackedVector3Array = PackedVector3Array()
	var colors: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var collider_faces: PackedVector3Array = PackedVector3Array()
	var min_y: float = INF
	var max_y: float = -INF

	for lz: int in range(FALLBACK.CHUNK_CELLS):
		var pz: int = lz + 1
		var z0: float = float(lz) * FALLBACK.CELL_SIZE_M
		var z1: float = z0 + FALLBACK.CELL_SIZE_M
		var wz_cell: int = int(floor((origin_z + z0) / FALLBACK.CELL_SIZE_M))
		for lx: int in range(FALLBACK.CHUNK_CELLS):
			var px: int = lx + 1
			var idx: int = pz * stride + px
			var y_top: float = padded_heights[idx]
			var biome: int = int(padded_biomes[idx])
			var x0: float = float(lx) * FALLBACK.CELL_SIZE_M
			var x1: float = x0 + FALLBACK.CELL_SIZE_M
			var wx_cell: int = int(floor((origin_x + x0) / FALLBACK.CELL_SIZE_M))
			min_y = minf(min_y, y_top)
			max_y = maxf(max_y, y_top)

			var h_w: float = padded_heights[idx - 1]
			var h_e: float = padded_heights[idx + 1]
			var h_n: float = padded_heights[idx - stride]
			var h_s: float = padded_heights[idx + stride]
			var max_step: float = maxf(maxf(absf(y_top - h_w), absf(y_top - h_e)), maxf(absf(y_top - h_n), absf(y_top - h_s)))
			var jitter: float = FALLBACK.hash_2d(s_lo, s_hi, wx_cell, wz_cell, 71)
			var wx_m: float = origin_x + x0 + FALLBACK.CELL_SIZE_M * 0.5
			var wz_m: float = origin_z + z0 + FALLBACK.CELL_SIZE_M * 0.5
			var patch_var: float = FALLBACK.vnoise_2d(s_lo, s_hi, wx_m, wz_m, 14.0, 179)
			var top_col: Color = _fb_top_color(biome, y_top, max_step, jitter, patch_var)

			var v0: Vector3 = Vector3(x0, y_top, z0)
			var v1: Vector3 = Vector3(x1, y_top, z0)
			var v2: Vector3 = Vector3(x1, y_top, z1)
			var v3: Vector3 = Vector3(x0, y_top, z1)
			_fb_push_quad(positions, normals, colors, indices, collider_faces, v0, v1, v2, v3, Vector3.UP, top_col, top_col)

			if y_top > h_w + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x0, 0.0, z0), Vector3(x0, 0.0, z1), y_top, h_w, Vector3.LEFT, biome, top_col)
				min_y = minf(min_y, h_w)
			if y_top > h_e + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x1, 0.0, z1), Vector3(x1, 0.0, z0), y_top, h_e, Vector3.RIGHT, biome, top_col)
				min_y = minf(min_y, h_e)
			if y_top > h_n + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x1, 0.0, z0), Vector3(x0, 0.0, z0), y_top, h_n, Vector3.FORWARD, biome, top_col)
				min_y = minf(min_y, h_n)
			if y_top > h_s + 0.04:
				_fb_push_riser(positions, normals, colors, indices, collider_faces, Vector3(x0, 0.0, z1), Vector3(x1, 0.0, z1), y_top, h_s, Vector3.BACK, biome, top_col)
				min_y = minf(min_y, h_s)

	return {
		"ok": true,
		"positions": positions,
		"normals": normals,
		"colors": colors,
		"indices": indices,
		"collider_faces": collider_faces,
		"min_y": min_y if min_y < INF else 0.0,
		"max_y": max_y if max_y > -INF else 0.0,
		"vertex_count": positions.size(),
		"triangle_count": indices.size() / 3,
		"overhang_count": 0,
	}


static func _fb_top_color(biome: int, y: float, max_step: float, jitter: float, patch_var: float = 0.5) -> Color:
	var tj: float = (jitter - 0.5) * 0.055
	var pv: float = clampf(patch_var, 0.0, 1.0)
	var warp_y: float = y + (pv - 0.5) * 0.65
	if y >= 158.0:
		return Color(clampf(0.90 + tj * 0.4, 0.0, 1.0), clampf(0.93 + tj * 0.4, 0.0, 1.0), clampf(0.97 + tj * 0.3, 0.0, 1.0), 1.0)
	if y <= 0.2:
		return Color(0.22, 0.27, 0.31, 1.0)
	# Organic shoreline pebble/silt wet toe -> warm river sand/gravel bank
	if warp_y <= 1.35 and biome != FALLBACK.BIOME_BASALT_GORGE and biome != FALLBACK.BIOME_MARSH_FEN:
		var toe_pebble := Color(0.37, 0.35, 0.31, 1.0)
		var wet_silt := Color(0.45, 0.40, 0.32, 1.0)
		var c_toe: Color = toe_pebble.lerp(wet_silt, pv)
		return Color(clampf(c_toe.r + tj, 0.0, 1.0), clampf(c_toe.g + tj, 0.0, 1.0), clampf(c_toe.b + tj, 0.0, 1.0), 1.0)
	if warp_y <= 2.9 and biome != FALLBACK.BIOME_BASALT_GORGE and biome != FALLBACK.BIOME_MARSH_FEN:
		var bank_sand := Color(0.71, 0.64, 0.47, 1.0)
		var bank_gravel := Color(0.56, 0.51, 0.41, 1.0)
		var c_bank: Color = bank_gravel.lerp(bank_sand, pv)
		return Color(clampf(c_bank.r + tj, 0.0, 1.0), clampf(c_bank.g + tj, 0.0, 1.0), clampf(c_bank.b + tj, 0.0, 1.0), 1.0)
	if max_step >= 2.2 and biome != FALLBACK.BIOME_TERRACOTTA_CANYON:
		return FALLBACK.rock_color(biome)
	# Moderate bank slopes expose warm bank earth/loam transitioning cleanly between turf and rock
	if max_step >= 1.15 and biome != FALLBACK.BIOME_TERRACOTTA_CANYON and biome != FALLBACK.BIOME_ALPINE_SNOWPEAK:
		var loam_t: float = clampf((max_step - 1.15) / 1.05 + (pv - 0.5) * 0.25, 0.0, 1.0)
		var warm_loam := Color(0.39 + tj, 0.32 + tj, 0.23 + tj, 1.0)
		var rock_c: Color = FALLBACK.rock_color(biome)
		var c_slope: Color = warm_loam.lerp(rock_c, loam_t * 0.55)
		return Color(clampf(c_slope.r, 0.0, 1.0), clampf(c_slope.g, 0.0, 1.0), clampf(c_slope.b, 0.0, 1.0), 1.0)
	match biome:
		FALLBACK.BIOME_COASTAL_BAY:
			return Color(clampf(0.32 + tj, 0.0, 1.0), clampf(0.38 + tj, 0.0, 1.0), clampf(0.35 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_WHISPERING_FOREST:
			return Color(clampf(0.19 + tj + (pv - 0.5) * 0.05, 0.0, 1.0), clampf(0.38 + tj + (pv - 0.5) * 0.06, 0.0, 1.0), clampf(0.21 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_TERRACOTTA_CANYON:
			return Color(clampf(0.74 + tj, 0.0, 1.0), clampf(0.43 + tj, 0.0, 1.0), clampf(0.25 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_HIGHLAND_STEPPE:
			return Color(clampf(0.46 + tj + (pv - 0.5) * 0.06, 0.0, 1.0), clampf(0.50 + tj + (pv - 0.5) * 0.04, 0.0, 1.0), clampf(0.29 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_BASALT_GORGE:
			return Color(clampf(0.26 + tj, 0.0, 1.0), clampf(0.35 + tj, 0.0, 1.0), clampf(0.32 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return Color(clampf(0.78 + tj, 0.0, 1.0), clampf(0.83 + tj, 0.0, 1.0), clampf(0.88 + tj, 0.0, 1.0), 1.0)
		FALLBACK.BIOME_MARSH_FEN:
			return Color(clampf(0.24 + tj, 0.0, 1.0), clampf(0.41 + tj, 0.0, 1.0), clampf(0.29 + tj, 0.0, 1.0), 1.0)
		_:
			# Lush varied olive-emerald meadow turf with clover & sunlit dry-grass upland swells
			var deep_turf := Color(0.25, 0.45, 0.21, 1.0)
			var sunlit_turf := Color(0.39, 0.53, 0.25, 1.0)
			var c_meadow: Color = deep_turf.lerp(sunlit_turf, pv)
			return Color(clampf(c_meadow.r + tj, 0.0, 1.0), clampf(c_meadow.g + tj, 0.0, 1.0), clampf(c_meadow.b + tj, 0.0, 1.0), 1.0)


static func _fb_push_quad(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	indices: PackedInt32Array,
	collider_faces: PackedVector3Array,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	v3: Vector3,
	n: Vector3,
	c_top: Color,
	c_bot: Color
) -> void:
	var base: int = positions.size()
	positions.append(v0)
	positions.append(v1)
	positions.append(v2)
	positions.append(v3)
	normals.append(n)
	normals.append(n)
	normals.append(n)
	normals.append(n)
	colors.append(c_top)
	colors.append(c_top)
	colors.append(c_bot)
	colors.append(c_bot)
	indices.append(base)
	indices.append(base + 1)
	indices.append(base + 2)
	indices.append(base)
	indices.append(base + 2)
	indices.append(base + 3)

	collider_faces.append(v0)
	collider_faces.append(v1)
	collider_faces.append(v2)
	collider_faces.append(v0)
	collider_faces.append(v2)
	collider_faces.append(v3)


static func _fb_push_riser(
	positions: PackedVector3Array,
	normals: PackedVector3Array,
	colors: PackedColorArray,
	indices: PackedInt32Array,
	collider_faces: PackedVector3Array,
	pa: Vector3,
	pb: Vector3,
	y_hi: float,
	y_lo: float,
	n: Vector3,
	biome: int,
	top_col: Color
) -> void:
	var rock_col: Color = FALLBACK.rock_color(biome).darkened(0.14)
	_fb_push_quad(
		positions,
		normals,
		colors,
		indices,
		collider_faces,
		Vector3(pa.x, y_hi, pa.z),
		Vector3(pb.x, y_hi, pb.z),
		Vector3(pb.x, y_lo, pb.z),
		Vector3(pa.x, y_lo, pa.z),
		n,
		top_col.darkened(0.12),
		rock_col
	)


## Mounts a legacy WP-V02-A chunk surface (stepped ArrayMesh + receiver layer) off-tree.
static func new_legacy_chunk_node(
	cx: int,
	cz: int,
	mesh_data: Dictionary,
	material: Material,
	lod: int = 0,
	cast_shadows: bool = true
) -> Dictionary:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = mesh_data["positions"] as PackedVector3Array
	arrays[Mesh.ARRAY_NORMAL] = mesh_data["normals"] as PackedVector3Array
	arrays[Mesh.ARRAY_COLOR] = mesh_data["colors"] as PackedColorArray
	arrays[Mesh.ARRAY_INDEX] = mesh_data["indices"] as PackedInt32Array

	var array_mesh: ArrayMesh = ArrayMesh.new()
	array_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	array_mesh.surface_set_material(0, material)

	var chunk_node: Node3D = Node3D.new()
	chunk_node.name = "TerrainChunk_%d_%d" % [cx, cz]
	chunk_node.position = Vector3(float(cx) * FALLBACK.CHUNK_SIZE_M, 0.0, float(cz) * FALLBACK.CHUNK_SIZE_M)

	var eff_lod: int = int(mesh_data.get("lod", lod))
	var allow_shadow: bool = (
		cast_shadows
		and bool(mesh_data.get("cast_shadow", true))
		and not bool(mesh_data.get("is_far_chunk", false))
		and eff_lod < 2
	)
	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "VoxelSurfaceMesh"
	mesh_inst.mesh = array_mesh
	mesh_inst.layers |= CONTACT_DECAL_RECEIVER_LAYER
	mesh_inst.cast_shadow = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if allow_shadow
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	)
	chunk_node.add_child(mesh_inst)
	return {"node": chunk_node, "mesh_inst": mesh_inst}


## Creates the relief tile root (with probe/skyline metadata) and its empty surface instance.
static func new_relief_tile_node(pkt: Dictionary, tx: int, tz: int, lod: int, pkt_rev: int) -> Dictionary:
	var tile_node: Node3D = Node3D.new()
	tile_node.name = "TerrainChunk_%d_%d" % [tx, tz]
	tile_node.position = Vector3(float(tx) * FALLBACK.CHUNK_SIZE_M, 0.0, float(tz) * FALLBACK.CHUNK_SIZE_M)
	tile_node.set_meta("relief_category", "terrain")
	tile_node.set_meta("tile_x", tx)
	tile_node.set_meta("tile_z", tz)
	tile_node.set_meta("lod", lod)
	tile_node.set_meta("revision", pkt_rev)
	tile_node.set_meta("digest", str(pkt.get("digest", "")))
	tile_node.set_meta("schema_version", int(pkt.get("schema_version", 5)))
	tile_node.set_meta("refined", bool(pkt.get("refined", false)))
	if pkt.has("finest_voxel_size_m"):
		tile_node.set_meta("finest_voxel_size_m", float(pkt.get("finest_voxel_size_m", 0.5 * float(1 << lod))))
	if pkt.has("max_walkable_deviation_m"):
		tile_node.set_meta("max_walkable_deviation_m", float(pkt.get("max_walkable_deviation_m", 0.0)))

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "VoxelSurfaceMesh"
	mesh_inst.set_meta("relief_category", "terrain")
	mesh_inst.layers |= CONTACT_DECAL_RECEIVER_LAYER
	# Coarse distant terrain LOD chunks (lod >= 2) skip shadow-cascade rasterization.
	mesh_inst.cast_shadow = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if lod < 2
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	)
	return {"tile_node": tile_node, "mesh_inst": mesh_inst}


## Builds the relief surface ArrayMesh (ARRAY_CUSTOM0/1 RGBA_FLOAT semantic channels when
## present). Returns a null mesh for empty packets.
static func build_relief_array_mesh(pkt: Dictionary, material: Material) -> Dictionary:
	var positions: PackedVector3Array = pkt.get("positions", PackedVector3Array()) as PackedVector3Array
	var normals: PackedVector3Array = pkt.get("normals", PackedVector3Array()) as PackedVector3Array
	var uvs: PackedVector2Array = pkt.get("uvs", PackedVector2Array()) as PackedVector2Array
	var colors: PackedColorArray = pkt.get("colors", PackedColorArray()) as PackedColorArray
	var custom0: PackedFloat32Array = pkt.get("custom0", PackedFloat32Array()) as PackedFloat32Array
	var custom1: PackedFloat32Array = pkt.get("custom1", PackedFloat32Array()) as PackedFloat32Array
	var indices: PackedInt32Array = pkt.get("indices", PackedInt32Array()) as PackedInt32Array
	var vcount: int = positions.size()
	var tri_count: int = indices.size() / 3
	if vcount <= 0 or indices.size() < 3:
		return {"mesh": null, "vertex_count": vcount, "triangle_count": tri_count}

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_INDEX] = indices
	var surface_flags: int = 0
	if custom0.size() == vcount * 4 and custom1.size() == vcount * 4:
		arrays[Mesh.ARRAY_CUSTOM0] = custom0
		arrays[Mesh.ARRAY_CUSTOM1] = custom1
		surface_flags = (
			(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
			| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
		)
	var amesh: ArrayMesh = ArrayMesh.new()
	amesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
	if material != null:
		amesh.surface_set_material(0, material)
	return {"mesh": amesh, "vertex_count": vcount, "triangle_count": tri_count}


## Quantizes continuous terrain elevation onto crisp micro-voxel terrace steps (0.25m-0.50m).
static func quantize_terrace_height_m(raw_y: float, height_quantum_m: float = 0.25) -> float:
	var q: float = clampf(height_quantum_m, 0.0625, 1.0)
	return floor(raw_y / q + 0.5) * q


## Builds a true stepped micro-voxel V2 `ArrayMesh` (full `UV2` + `CUSTOM0/1/2` RGBA_FLOAT
## contract for `seed_terrain_triplanar_pbr.gdshader` and V5-03 CPU PBR replay) with crisp
## quantized horizontal terraces and real vertical riser walls.
## Frozen as a thin deterministic wrapper over `build_ground_arrays` + `upload_ground_arrays`
## so existing tests (`headless_water_shore_ground_craft.gd`) stay 100% green.
static func build_stepped_voxel_v2_terrain_mesh(
	center_xz: Vector2,
	half_extent_m: float,
	cell_size_m: float,
	sampler: Callable,
	options: Dictionary = {}
) -> Dictionary:
	var cs: float = maxf(cell_size_m, 0.25)
	var default_step: float = resolve_lod_step_m("walk_corridor")
	var h_quantum: float = clampf(float(options.get("height_quantum_m", default_step)), 0.0625, 2.0)
	var waterline_y: float = float(options.get("waterline_y_m", -999.0))
	var nx: int = clampi(int(round((half_extent_m * 2.0) / cs)), 2, 512)
	var nz: int = nx
	var origin_x: float = center_xz.x - float(nx) * cs * 0.5
	var origin_z: float = center_xz.y - float(nz) * cs * 0.5

	var heights := PackedFloat32Array()
	heights.resize(nx * nz)
	for iz: int in range(nz):
		var wz: float = origin_z + (float(iz) + 0.5) * cs
		for ix: int in range(nx):
			var wx: float = origin_x + (float(ix) + 0.5) * cs
			var g: Dictionary = sampler.call(wx, wz) as Dictionary
			heights[iz * nx + ix] = float(g.get("height_m", 0.0))

	var arrays: Array = build_ground_arrays({
		"heights": heights,
		"nx": nx,
		"nz": nz,
		"cell_m": cs,
		"origin": Vector2(origin_x, origin_z),
		"step_m": h_quantum,
		"pre_quantized": bool(options.get("pre_quantized", false)),
		"waterline_y_m": waterline_y,
		"skirt_m": float(options.get("skirt_m", 0.0)),
	})
	var am: ArrayMesh = upload_ground_arrays(arrays)
	var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array if arrays[Mesh.ARRAY_VERTEX] is PackedVector3Array else PackedVector3Array()
	var norms: PackedVector3Array = arrays[Mesh.ARRAY_NORMAL] as PackedVector3Array if arrays[Mesh.ARRAY_NORMAL] is PackedVector3Array else PackedVector3Array()
	var indices: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array if arrays[Mesh.ARRAY_INDEX] is PackedInt32Array else PackedInt32Array()
	var top_quad_count: int = 0
	var riser_quad_count: int = 0
	var q_count: int = verts.size() / 4
	for qi: int in range(q_count):
		var n: Vector3 = norms[qi * 4]
		if n.y >= 0.55:
			top_quad_count += 1
		else:
			riser_quad_count += 1
	return {
		"ok": true,
		"mesh": am,
		"vertex_count": verts.size(),
		"triangle_count": indices.size() / 3,
		"top_quad_count": top_quad_count,
		"riser_quad_count": riser_quad_count,
		"height_quantum_m": h_quantum,
		"cell_size_m": cs,
	}


## Resolves LOD quantization step (meters) from canonical `worldgen_tuning.v1.json` (`ground.lod_step_m`).
static func resolve_lod_step_m(lod_or_ring: Variant = "near", ground_cfg_override: Dictionary = {}) -> float:
	var gcfg: Dictionary = ground_cfg_override if not ground_cfg_override.is_empty() else WORLDGEN_CONFIG.get_section("ground")
	var lod_map: Dictionary = gcfg.get("lod_step_m", {}) as Dictionary
	var ring_key: String = "near"
	if lod_or_ring is int:
		match int(lod_or_ring):
			0:
				ring_key = "walk_corridor"
			1:
				ring_key = "near"
			2:
				ring_key = "mid"
			_:
				ring_key = "far"
	elif lod_or_ring is String or lod_or_ring is StringName:
		var raw: String = str(lod_or_ring).strip_edges().to_lower()
		if lod_map.has(raw):
			ring_key = raw
		elif raw == "0" or raw == "corridor":
			ring_key = "walk_corridor"
		elif raw == "2":
			ring_key = "mid"
		elif raw == "3":
			ring_key = "far"
		else:
			ring_key = "near"
	var fallback_step: float = 0.5
	match ring_key:
		"walk_corridor":
			fallback_step = 0.25
		"near":
			fallback_step = 0.5
		"mid":
			fallback_step = 1.0
		"far":
			fallback_step = 2.0
	return maxf(float(lod_map.get(ring_key, fallback_step)), 0.0625)


## WP-0 Frozen Contract: pure round-to-nearest stepped elevation quantizer.
static func visual_height(y: float, step_m: float) -> float:
	if step_m <= 0.0:
		return y
	var q: float = maxf(step_m, 0.0625)
	return floor(y / q + 0.5) * q


static func _semantic_weights_for_kit(kit_id: int) -> Vector4:
	if kit_id == 0:
		return Vector4(1.0, 0.0, 0.0, 0.0) # natural_meadow -> grass_turf
	if kit_id == 2 or kit_id == 3 or kit_id == 21:
		return Vector4(0.0, 1.0, 0.0, 0.0) # scree / rock / gravel -> rock_strata
	if kit_id == 1 or kit_id == 4 or kit_id == 20 or kit_id == 22 or kit_id == 23:
		return Vector4(0.0, 0.0, 1.0, 0.0) # soil / forest_duff / track / mulch -> damp_earth_moss
	return Vector4(0.0, 0.0, 0.0, 1.0) # sand / ashlar / cobble / curb / plaza / quay / stair / bridge -> special


static func _resolve_riser_kits(
	top_kit: int,
	has_water: bool,
	y_hi: float,
	waterline_y: float,
	has_override: bool,
	override_pri: int,
	override_sec: int,
	root_loam_k: int,
	strata_k: int,
	ret_pri_k: int,
	ret_sec_k: int,
	ret_trigger_k: int
) -> int:
	var pri: int = strata_k
	var sec: int = root_loam_k
	if has_override:
		pri = clampi(override_pri, 0, 23)
		sec = clampi(override_sec, 0, 23)
	elif top_kit == ret_trigger_k or (top_kit >= 6 and top_kit <= 19):
		pri = ret_pri_k
		sec = ret_sec_k
	elif has_water and (y_hi - waterline_y) <= 0.72:
		pri = 2 # natural_scree wet river cobble bank
		sec = 3 # natural_rock
	elif top_kit == 2 or top_kit == 3:
		pri = 3 # natural_rock
		sec = strata_k
	else:
		pri = strata_k
		sec = root_loam_k
	return (pri << 8) | sec


## WP-A1 Ground Spine (pure, worker-safe): builds greedy-merged stepped V2 ground surface
## arrays (`UV2` + `CUSTOM0/1/2` RGBA_FLOAT) from a pre-sampled height/kit grid request.
## Uses 2D greedy coplanar top-quad merging (shared quantized `y` & kit), 1D merged vertical
## risers across all 4 faces + optional perimeter skirt, `pre_quantized: bool` (never
## double-quantizes Rust terraced grids), config-driven LOD `step_m`, and pre-sized
## `Packed*Array` writes with zero per-vertex reallocation.
## req: {heights: PackedFloat32Array, nx, nz, cell_m, origin: Vector2,
##       kits: PackedByteArray, step_m, lod_ring, pre_quantized: bool,
##       mask: PackedByteArray, skirt_m, waterline_y_m}
static func build_ground_arrays(req: Dictionary) -> Array:
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	if req.is_empty():
		return arrays

	var heights: PackedFloat32Array = req.get("heights", PackedFloat32Array()) as PackedFloat32Array
	var nx: int = int(req.get("nx", 0))
	var nz: int = int(req.get("nz", 0))
	var total_cells: int = nx * nz
	if nx <= 0 or nz <= 0 or heights.size() < total_cells:
		return arrays

	var gcfg: Dictionary = req.get("ground_config", {}) as Dictionary
	if gcfg.is_empty():
		gcfg = WORLDGEN_CONFIG.get_section("ground")

	var cell_m: float = maxf(float(req.get("cell_m", float(gcfg.get("default_cell_m", 1.0)))), 0.125)
	var origin: Vector2 = req.get("origin", Vector2.ZERO) as Vector2
	var pre_quantized: bool = bool(req.get("pre_quantized", false))
	var step_m: float = 0.0
	if req.has("step_m"):
		step_m = maxf(float(req["step_m"]), 0.0625)
	elif req.has("lod_ring"):
		step_m = resolve_lod_step_m(req["lod_ring"], gcfg)
	elif req.has("lod"):
		step_m = resolve_lod_step_m(int(req["lod"]), gcfg)
	else:
		step_m = resolve_lod_step_m("near", gcfg)

	var skirt_m: float = maxf(
		float(req["skirt_m"]) if req.has("skirt_m") else float(gcfg.get("default_skirt_m", 1.5)),
		0.0
	)
	var waterline_y: float = float(req.get("waterline_y_m", -999.0))
	var has_water: bool = waterline_y > -500.0
	var zone_id: int = clampi(int(req.get("zone_id", 0)), 0, 14)
	var grade_id: int = maxi(int(req.get("grade_id", 1)), 1)
	var lith_norm: float = float(clampi(int(req.get("lithology_id", 0)), 0, 7)) / 7.0

	var kit_cfg: Dictionary = gcfg.get("triplanar_riser_kit_indices", {}) as Dictionary
	var root_loam_k: int = clampi(int(kit_cfg.get("root_loam", 14)), 0, 23)
	var strata_k: int = clampi(int(kit_cfg.get("bedrock_strata", 1)), 0, 23)
	var ret_pri_k: int = clampi(int(kit_cfg.get("retaining_masonry_primary", 6)), 0, 23)
	var ret_sec_k: int = clampi(int(kit_cfg.get("retaining_masonry_secondary", 12)), 0, 23)
	var ret_trigger_k: int = clampi(int(gcfg.get("retaining_masonry_priority_kit", 7)), 0, 23)
	var has_riser_override: bool = req.has("riser_kit")
	var override_riser_pri: int = clampi(int(req.get("riser_kit", strata_k)), 0, 23)
	var override_riser_sec: int = clampi(int(req.get("riser_sec_kit", root_loam_k)), 0, 23)

	var kits_in: PackedByteArray = req.get("kits", PackedByteArray()) as PackedByteArray
	var has_kits: bool = kits_in.size() >= total_cells
	var sec_kits_in: PackedByteArray = req.get("secondary_kits", PackedByteArray()) as PackedByteArray
	var has_sec_kits: bool = sec_kits_in.size() >= total_cells
	var sec_blends_in: PackedFloat32Array = req.get("secondary_blends", PackedFloat32Array()) as PackedFloat32Array
	var has_sec_blends: bool = sec_blends_in.size() >= total_cells
	var wet_in: PackedFloat32Array = req.get("wetness", PackedFloat32Array()) as PackedFloat32Array
	var has_wet_in: bool = wet_in.size() >= total_cells
	var mask_in: PackedByteArray = req.get("mask", PackedByteArray()) as PackedByteArray
	var has_mask: bool = mask_in.size() >= total_cells

	# Phase 1: Precompute flat per-cell height, kit, wetness, and 64-bit merge signature arrays
	var active := PackedByteArray()
	active.resize(total_cells)
	var y_grid := PackedFloat32Array()
	y_grid.resize(total_cells)
	var y_key := PackedInt32Array()
	y_key.resize(total_cells)
	var kit_pri := PackedByteArray()
	kit_pri.resize(total_cells)
	var kit_sec := PackedByteArray()
	kit_sec.resize(total_cells)
	var wet_grid := PackedFloat32Array()
	wet_grid.resize(total_cells)
	var wet_q_grid := PackedByteArray()
	wet_q_grid.resize(total_cells)
	var sec_blend_grid := PackedFloat32Array()
	sec_blend_grid.resize(total_cells)
	var merge_sig := PackedInt64Array()
	merge_sig.resize(total_cells)

	var active_count: int = 0
	for i: int in range(total_cells):
		if has_mask and mask_in[i] == 0:
			active[i] = 0
			continue
		active[i] = 1
		active_count += 1
		var raw_y: float = heights[i]
		var yv: float = raw_y if pre_quantized else visual_height(raw_y, step_m)
		y_grid[i] = yv
		var yk: int = int(round(yv * 1000.0))
		y_key[i] = yk

		var kp: int = clampi(int(kits_in[i]), 0, 23) if has_kits else 0
		kit_pri[i] = kp
		var ks: int = clampi(int(sec_kits_in[i]), 0, 23) if has_sec_kits else (2 if (kp == 0 and has_water) else kp)
		kit_sec[i] = ks

		var wv: float = 0.0
		if has_wet_in:
			wv = clampf(wet_in[i], 0.0, 1.0)
		elif has_water:
			wv = clampf(1.0 - maxf(yv - waterline_y, 0.0) / 1.15, 0.0, 0.96)
		wet_grid[i] = wv
		var wq: int = clampi(int(round(wv * 16.0)), 0, 16)
		wet_q_grid[i] = wq

		var sb: float = 0.0
		if has_sec_blends:
			sb = clampf(sec_blends_in[i], 0.0, 1.0)
		elif has_water and kp == 0:
			sb = clampf(1.0 - maxf(yv - waterline_y, 0.0) / 1.25, 0.0, 1.0)
		sec_blend_grid[i] = sb
		var bq: int = clampi(int(round(sb * 16.0)), 0, 16)

		merge_sig[i] = (yk << 20) | (kp << 15) | (ks << 10) | (wq << 5) | bq

	if active_count == 0:
		return arrays

	# Phase 2: 2D Greedy Coplanar Top-Quad Merging (shared quantized y, kit pair, wetness & blend)
	var visited := PackedByteArray()
	visited.resize(total_cells)
	var top_quads := PackedInt32Array()
	top_quads.resize(active_count * 5)
	var top_count: int = 0

	for iz: int in range(nz):
		var row_off: int = iz * nx
		for ix: int in range(nx):
			var idx: int = row_off + ix
			if active[idx] == 0 or visited[idx] != 0:
				continue
			var sig: int = merge_sig[idx]
			var w: int = 1
			while ix + w < nx:
				var nidx: int = idx + w
				if active[nidx] == 0 or visited[nidx] != 0 or merge_sig[nidx] != sig:
					break
				w += 1
			var h: int = 1
			while iz + h < nz:
				var next_row: int = (iz + h) * nx + ix
				var row_ok: bool = true
				for kx: int in range(w):
					var cidx: int = next_row + kx
					if active[cidx] == 0 or visited[cidx] != 0 or merge_sig[cidx] != sig:
						row_ok = false
						break
				if not row_ok:
					break
				h += 1
			for kz: int in range(h):
				var vrow: int = (iz + kz) * nx + ix
				for kx: int in range(w):
					visited[vrow + kx] = 1
			var toff: int = top_count * 5
			top_quads[toff] = ix
			top_quads[toff + 1] = iz
			top_quads[toff + 2] = w
			top_quads[toff + 3] = h
			top_quads[toff + 4] = idx
			top_count += 1

	# Phase 3: 1D Merged Vertical Risers across all 4 cardinal directions (-X, +X, -Z, +Z)
	var max_risers: int = active_count * 4
	var riser_i := PackedInt32Array()
	riser_i.resize(max_risers * 6) # [dir, fixed_idx, span_start, span_len, rep_idx, kits_packed]
	var riser_y := PackedFloat32Array()
	riser_y.resize(max_risers * 2) # [y_hi, y_lo]
	var riser_count: int = 0

	# West (dir=0) and East (dir=1): scan columns ix, merge runs along iz
	for dir_x: int in range(2):
		var nb_dx: int = -1 if dir_x == 0 else 1
		for ix: int in range(nx):
			var nb_ix: int = ix + nb_dx
			var nb_in_bounds: bool = nb_ix >= 0 and nb_ix < nx
			var run_open: bool = false
			var run_start: int = 0
			var run_len: int = 0
			var run_y_hi_k: int = 0
			var run_y_lo_k: int = 0
			var run_y_hi: float = 0.0
			var run_y_lo: float = 0.0
			var run_kits: int = 0
			var run_wq: int = 0
			var run_rep: int = 0

			for iz: int in range(nz):
				var idx: int = iz * nx + ix
				var emits: bool = false
				var y_hi: float = 0.0
				var y_lo: float = 0.0
				var y_hi_k: int = 0
				var y_lo_k: int = 0
				var r_kits: int = 0
				var wq: int = 0
				if active[idx] != 0:
					y_hi = y_grid[idx]
					var has_nb: bool = nb_in_bounds and active[iz * nx + nb_ix] != 0
					if has_nb:
						y_lo = y_grid[iz * nx + nb_ix]
						if y_hi > y_lo + GROUND_RISER_MIN_STEP_M:
							emits = true
					elif skirt_m > GROUND_RISER_MIN_STEP_M:
						y_lo = y_hi - skirt_m
						emits = true
					if emits:
						y_hi_k = y_key[idx]
						y_lo_k = int(round(y_lo * 1000.0))
						wq = int(wet_q_grid[idx])
						r_kits = _resolve_riser_kits(
							int(kit_pri[idx]), has_water, y_hi, waterline_y,
							has_riser_override, override_riser_pri, override_riser_sec,
							root_loam_k, strata_k, ret_pri_k, ret_sec_k, ret_trigger_k
						)

				if emits:
					if run_open and y_hi_k == run_y_hi_k and y_lo_k == run_y_lo_k and r_kits == run_kits and wq == run_wq:
						run_len += 1
					else:
						if run_open:
							var roff: int = riser_count * 6
							riser_i[roff] = dir_x
							riser_i[roff + 1] = ix
							riser_i[roff + 2] = run_start
							riser_i[roff + 3] = run_len
							riser_i[roff + 4] = run_rep
							riser_i[roff + 5] = run_kits
							var ryoff: int = riser_count * 2
							riser_y[ryoff] = run_y_hi
							riser_y[ryoff + 1] = run_y_lo
							riser_count += 1
						run_open = true
						run_start = iz
						run_len = 1
						run_y_hi_k = y_hi_k
						run_y_lo_k = y_lo_k
						run_y_hi = y_hi
						run_y_lo = y_lo
						run_kits = r_kits
						run_wq = wq
						run_rep = idx
				elif run_open:
					var roff2: int = riser_count * 6
					riser_i[roff2] = dir_x
					riser_i[roff2 + 1] = ix
					riser_i[roff2 + 2] = run_start
					riser_i[roff2 + 3] = run_len
					riser_i[roff2 + 4] = run_rep
					riser_i[roff2 + 5] = run_kits
					var ryoff2: int = riser_count * 2
					riser_y[ryoff2] = run_y_hi
					riser_y[ryoff2 + 1] = run_y_lo
					riser_count += 1
					run_open = false

			if run_open:
				var roff3: int = riser_count * 6
				riser_i[roff3] = dir_x
				riser_i[roff3 + 1] = ix
				riser_i[roff3 + 2] = run_start
				riser_i[roff3 + 3] = run_len
				riser_i[roff3 + 4] = run_rep
				riser_i[roff3 + 5] = run_kits
				var ryoff3: int = riser_count * 2
				riser_y[ryoff3] = run_y_hi
				riser_y[ryoff3 + 1] = run_y_lo
				riser_count += 1

	# North (dir=2) and South (dir=3): scan rows iz, merge runs along ix
	for dir_z_off: int in range(2):
		var dir_z: int = 2 + dir_z_off
		var nb_dz: int = -1 if dir_z_off == 0 else 1
		for iz: int in range(nz):
			var nb_iz: int = iz + nb_dz
			var nb_in_bounds: bool = nb_iz >= 0 and nb_iz < nz
			var run_open: bool = false
			var run_start: int = 0
			var run_len: int = 0
			var run_y_hi_k: int = 0
			var run_y_lo_k: int = 0
			var run_y_hi: float = 0.0
			var run_y_lo: float = 0.0
			var run_kits: int = 0
			var run_wq: int = 0
			var run_rep: int = 0

			for ix: int in range(nx):
				var idx: int = iz * nx + ix
				var emits: bool = false
				var y_hi: float = 0.0
				var y_lo: float = 0.0
				var y_hi_k: int = 0
				var y_lo_k: int = 0
				var r_kits: int = 0
				var wq: int = 0
				if active[idx] != 0:
					y_hi = y_grid[idx]
					var has_nb: bool = nb_in_bounds and active[nb_iz * nx + ix] != 0
					if has_nb:
						y_lo = y_grid[nb_iz * nx + ix]
						if y_hi > y_lo + GROUND_RISER_MIN_STEP_M:
							emits = true
					elif skirt_m > GROUND_RISER_MIN_STEP_M:
						y_lo = y_hi - skirt_m
						emits = true
					if emits:
						y_hi_k = y_key[idx]
						y_lo_k = int(round(y_lo * 1000.0))
						wq = int(wet_q_grid[idx])
						r_kits = _resolve_riser_kits(
							int(kit_pri[idx]), has_water, y_hi, waterline_y,
							has_riser_override, override_riser_pri, override_riser_sec,
							root_loam_k, strata_k, ret_pri_k, ret_sec_k, ret_trigger_k
						)

				if emits:
					if run_open and y_hi_k == run_y_hi_k and y_lo_k == run_y_lo_k and r_kits == run_kits and wq == run_wq:
						run_len += 1
					else:
						if run_open:
							var roff: int = riser_count * 6
							riser_i[roff] = dir_z
							riser_i[roff + 1] = iz
							riser_i[roff + 2] = run_start
							riser_i[roff + 3] = run_len
							riser_i[roff + 4] = run_rep
							riser_i[roff + 5] = run_kits
							var ryoff: int = riser_count * 2
							riser_y[ryoff] = run_y_hi
							riser_y[ryoff + 1] = run_y_lo
							riser_count += 1
						run_open = true
						run_start = ix
						run_len = 1
						run_y_hi_k = y_hi_k
						run_y_lo_k = y_lo_k
						run_y_hi = y_hi
						run_y_lo = y_lo
						run_kits = r_kits
						run_wq = wq
						run_rep = idx
				elif run_open:
					var roff2: int = riser_count * 6
					riser_i[roff2] = dir_z
					riser_i[roff2 + 1] = iz
					riser_i[roff2 + 2] = run_start
					riser_i[roff2 + 3] = run_len
					riser_i[roff2 + 4] = run_rep
					riser_i[roff2 + 5] = run_kits
					var ryoff2: int = riser_count * 2
					riser_y[ryoff2] = run_y_hi
					riser_y[ryoff2 + 1] = run_y_lo
					riser_count += 1
					run_open = false

			if run_open:
				var roff3: int = riser_count * 6
				riser_i[roff3] = dir_z
				riser_i[roff3 + 1] = iz
				riser_i[roff3 + 2] = run_start
				riser_i[roff3 + 3] = run_len
				riser_i[roff3 + 4] = run_rep
				riser_i[roff3 + 5] = run_kits
				var ryoff3: int = riser_count * 2
				riser_y[ryoff3] = run_y_hi
				riser_y[ryoff3 + 1] = run_y_lo
				riser_count += 1

	# Phase 4: Pre-size ALL output Packed*Arrays ONCE (zero .append() reallocations!)
	var total_quads: int = top_count + riser_count
	if total_quads <= 0:
		return arrays
	var total_verts: int = total_quads * 4
	var total_indices: int = total_quads * 6

	var verts := PackedVector3Array()
	verts.resize(total_verts)
	var norms := PackedVector3Array()
	norms.resize(total_verts)
	var uvs := PackedVector2Array()
	uvs.resize(total_verts)
	var uv2s := PackedVector2Array()
	uv2s.resize(total_verts)
	var cols := PackedColorArray()
	cols.resize(total_verts)
	var c0 := PackedFloat32Array()
	c0.resize(total_verts * 4)
	var c1 := PackedFloat32Array()
	c1.resize(total_verts * 4)
	var c2 := PackedFloat32Array()
	c2.resize(total_verts * 4)
	var indices := PackedInt32Array()
	indices.resize(total_indices)

	var v_cursor: int = 0
	var i_cursor: int = 0
	var zone_f: float = float(zone_id)
	var grade_f: float = float(grade_id)

	# Emit greedy-merged coplanar top quads
	for qi: int in range(top_count):
		var toff: int = qi * 5
		var qx: int = top_quads[toff]
		var qz: int = top_quads[toff + 1]
		var qw: int = top_quads[toff + 2]
		var qh: int = top_quads[toff + 3]
		var rep: int = top_quads[toff + 4]

		var x0: float = origin.x + float(qx) * cell_m
		var x1: float = origin.x + float(qx + qw) * cell_m
		var z0: float = origin.y + float(qz) * cell_m
		var z1: float = origin.y + float(qz + qh) * cell_m
		var yt: float = y_grid[rep]
		var kp: int = int(kit_pri[rep])
		var ks: int = int(kit_sec[rep])
		var wet: float = wet_grid[rep]
		var sb: float = sec_blend_grid[rep]
		var kit_pair := Vector2(float(kp), float(ks))
		var tcol := Color(0.98, 0.97, 0.94, sb)
		var sem_w: Vector4 = _semantic_weights_for_kit(kp)

		verts[v_cursor] = Vector3(x0, yt, z0)
		verts[v_cursor + 1] = Vector3(x1, yt, z0)
		verts[v_cursor + 2] = Vector3(x1, yt, z1)
		verts[v_cursor + 3] = Vector3(x0, yt, z1)

		norms[v_cursor] = Vector3.UP
		norms[v_cursor + 1] = Vector3.UP
		norms[v_cursor + 2] = Vector3.UP
		norms[v_cursor + 3] = Vector3.UP

		uvs[v_cursor] = Vector2(x0 * 0.25, z0 * 0.25)
		uvs[v_cursor + 1] = Vector2(x1 * 0.25, z0 * 0.25)
		uvs[v_cursor + 2] = Vector2(x1 * 0.25, z1 * 0.25)
		uvs[v_cursor + 3] = Vector2(x0 * 0.25, z1 * 0.25)

		uv2s[v_cursor] = kit_pair
		uv2s[v_cursor + 1] = kit_pair
		uv2s[v_cursor + 2] = kit_pair
		uv2s[v_cursor + 3] = kit_pair

		cols[v_cursor] = tcol
		cols[v_cursor + 1] = tcol
		cols[v_cursor + 2] = tcol
		cols[v_cursor + 3] = tcol

		var c_base: int = v_cursor * 4
		for vi: int in range(4):
			var co: int = c_base + vi * 4
			c0[co] = lith_norm
			c0[co + 1] = wet
			c0[co + 2] = 0.0
			c0[co + 3] = 0.65
			c1[co] = sem_w.x
			c1[co + 1] = sem_w.y
			c1[co + 2] = sem_w.z
			c1[co + 3] = sem_w.w
			c2[co] = 0.0
			c2[co + 1] = 0.0
			c2[co + 2] = zone_f
			c2[co + 3] = grade_f

		indices[i_cursor] = v_cursor
		indices[i_cursor + 1] = v_cursor + 1
		indices[i_cursor + 2] = v_cursor + 2
		indices[i_cursor + 3] = v_cursor
		indices[i_cursor + 4] = v_cursor + 2
		indices[i_cursor + 5] = v_cursor + 3
		v_cursor += 4
		i_cursor += 6

	# Emit 1D merged vertical risers
	for ri: int in range(riser_count):
		var roff: int = ri * 6
		var rdir: int = riser_i[roff]
		var fixed_idx: int = riser_i[roff + 1]
		var span_start: int = riser_i[roff + 2]
		var span_len: int = riser_i[roff + 3]
		var rep: int = riser_i[roff + 4]
		var kits_p: int = riser_i[roff + 5]
		var ryoff: int = ri * 2
		var y_hi: float = riser_y[ryoff]
		var y_lo: float = riser_y[ryoff + 1]

		var r_pri: int = (kits_p >> 8) & 0xFF
		var r_sec: int = kits_p & 0xFF
		var wet: float = wet_grid[rep]
		var r_blend: float = clampf(0.28 + wet * 0.24, 0.24, 0.60)
		var kit_pair := Vector2(float(r_pri), float(r_sec))
		var r_top_col := Color(1.0, 0.99, 0.96, r_blend)
		var r_bot_col := Color(0.94, 0.92, 0.88, r_blend)
		var sem_w: Vector4 = _semantic_weights_for_kit(r_pri)

		var v0: Vector3
		var v1: Vector3
		var v2: Vector3
		var v3: Vector3
		var n: Vector3
		var uv0: Vector2
		var uv1: Vector2
		var uv2_v: Vector2
		var uv3: Vector2

		if rdir == 0: # West (-X)
			var fx: float = origin.x + float(fixed_idx) * cell_m
			var za: float = origin.y + float(span_start) * cell_m
			var zb: float = origin.y + float(span_start + span_len) * cell_m
			v0 = Vector3(fx, y_hi, za)
			v1 = Vector3(fx, y_hi, zb)
			v2 = Vector3(fx, y_lo, zb)
			v3 = Vector3(fx, y_lo, za)
			n = Vector3.LEFT
			uv0 = Vector2(za * 0.25, y_hi * 0.25)
			uv1 = Vector2(zb * 0.25, y_hi * 0.25)
			uv2_v = Vector2(zb * 0.25, y_lo * 0.25)
			uv3 = Vector2(za * 0.25, y_lo * 0.25)
		elif rdir == 1: # East (+X)
			var fx: float = origin.x + float(fixed_idx + 1) * cell_m
			var za: float = origin.y + float(span_start) * cell_m
			var zb: float = origin.y + float(span_start + span_len) * cell_m
			v0 = Vector3(fx, y_hi, zb)
			v1 = Vector3(fx, y_hi, za)
			v2 = Vector3(fx, y_lo, za)
			v3 = Vector3(fx, y_lo, zb)
			n = Vector3.RIGHT
			uv0 = Vector2(zb * 0.25, y_hi * 0.25)
			uv1 = Vector2(za * 0.25, y_hi * 0.25)
			uv2_v = Vector2(za * 0.25, y_lo * 0.25)
			uv3 = Vector2(zb * 0.25, y_lo * 0.25)
		elif rdir == 2: # North (-Z)
			var fz: float = origin.y + float(fixed_idx) * cell_m
			var xa: float = origin.x + float(span_start) * cell_m
			var xb: float = origin.x + float(span_start + span_len) * cell_m
			v0 = Vector3(xb, y_hi, fz)
			v1 = Vector3(xa, y_hi, fz)
			v2 = Vector3(xa, y_lo, fz)
			v3 = Vector3(xb, y_lo, fz)
			n = Vector3.FORWARD
			uv0 = Vector2(xb * 0.25, y_hi * 0.25)
			uv1 = Vector2(xa * 0.25, y_hi * 0.25)
			uv2_v = Vector2(xa * 0.25, y_lo * 0.25)
			uv3 = Vector2(xb * 0.25, y_lo * 0.25)
		else: # South (+Z)
			var fz: float = origin.y + float(fixed_idx + 1) * cell_m
			var xa: float = origin.x + float(span_start) * cell_m
			var xb: float = origin.x + float(span_start + span_len) * cell_m
			v0 = Vector3(xa, y_hi, fz)
			v1 = Vector3(xb, y_hi, fz)
			v2 = Vector3(xb, y_lo, fz)
			v3 = Vector3(xa, y_lo, fz)
			n = Vector3.BACK
			uv0 = Vector2(xa * 0.25, y_hi * 0.25)
			uv1 = Vector2(xb * 0.25, y_hi * 0.25)
			uv2_v = Vector2(xb * 0.25, y_lo * 0.25)
			uv3 = Vector2(xa * 0.25, y_lo * 0.25)

		verts[v_cursor] = v0
		verts[v_cursor + 1] = v1
		verts[v_cursor + 2] = v2
		verts[v_cursor + 3] = v3

		norms[v_cursor] = n
		norms[v_cursor + 1] = n
		norms[v_cursor + 2] = n
		norms[v_cursor + 3] = n

		uvs[v_cursor] = uv0
		uvs[v_cursor + 1] = uv1
		uvs[v_cursor + 2] = uv2_v
		uvs[v_cursor + 3] = uv3

		uv2s[v_cursor] = kit_pair
		uv2s[v_cursor + 1] = kit_pair
		uv2s[v_cursor + 2] = kit_pair
		uv2s[v_cursor + 3] = kit_pair

		cols[v_cursor] = r_top_col
		cols[v_cursor + 1] = r_top_col
		cols[v_cursor + 2] = r_bot_col
		cols[v_cursor + 3] = r_bot_col

		var c_base: int = v_cursor * 4
		for vi: int in range(4):
			var co: int = c_base + vi * 4
			c0[co] = lith_norm
			c0[co + 1] = wet
			c0[co + 2] = 1.0
			c0[co + 3] = 0.55
			c1[co] = sem_w.x
			c1[co + 1] = sem_w.y
			c1[co + 2] = sem_w.z
			c1[co + 3] = sem_w.w
			c2[co] = 0.0
			c2[co + 1] = 0.0
			c2[co + 2] = zone_f
			c2[co + 3] = grade_f

		indices[i_cursor] = v_cursor
		indices[i_cursor + 1] = v_cursor + 1
		indices[i_cursor + 2] = v_cursor + 2
		indices[i_cursor + 3] = v_cursor
		indices[i_cursor + 4] = v_cursor + 2
		indices[i_cursor + 5] = v_cursor + 3
		v_cursor += 4
		i_cursor += 6

	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_TEX_UV2] = uv2s
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_CUSTOM0] = c0
	arrays[Mesh.ARRAY_CUSTOM1] = c1
	arrays[Mesh.ARRAY_CUSTOM2] = c2
	arrays[Mesh.ARRAY_INDEX] = indices
	return arrays


## WP-0 Frozen Contract (main thread only): uploads V2 ground surface arrays into an ArrayMesh.
static func upload_ground_arrays(arrays: Array, material: Material = null) -> ArrayMesh:
	var am := ArrayMesh.new()
	if arrays.size() < Mesh.ARRAY_MAX:
		return am
	var verts: Variant = arrays[Mesh.ARRAY_VERTEX]
	if not (verts is PackedVector3Array) or (verts as PackedVector3Array).is_empty():
		return am
	var surface_flags: int = 0
	if arrays[Mesh.ARRAY_CUSTOM0] is PackedFloat32Array and not (arrays[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array).is_empty():
		surface_flags |= (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	if arrays[Mesh.ARRAY_CUSTOM1] is PackedFloat32Array and not (arrays[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array).is_empty():
		surface_flags |= (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	if arrays[Mesh.ARRAY_CUSTOM2] is PackedFloat32Array and not (arrays[Mesh.ARRAY_CUSTOM2] as PackedFloat32Array).is_empty():
		surface_flags |= (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, surface_flags)
	if material != null:
		am.surface_set_material(0, material)
	return am
