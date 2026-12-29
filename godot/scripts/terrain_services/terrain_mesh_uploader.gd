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

const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const CONTACT_DECAL_RECEIVER_LAYER: int = 1 << 14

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
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if t_shader != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = t_shader
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("voxel_grid_size_m", 0.18 if is_rock_scatter else 0.25)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50 if is_rock_scatter else 1.0)
			sm.set_shader_parameter("relief_strength", 1.15 if is_rock_scatter else 1.08)
			sm.set_shader_parameter("strata_contrast", 0.98 if is_rock_scatter else 0.90)
			sm.set_shader_parameter("overhang_lip_shadow", 0.52 if is_rock_scatter else 0.76)
			sm.set_shader_parameter("turf_speckle_strength", 0.70 if is_rock_scatter else 0.92)
			sm.set_shader_parameter("snow_sparkle_strength", 0.88)
			sm.set_shader_parameter("wet_shore_height_m", 2.2)
			sm.set_shader_parameter("surface_bank_stratification_strength", 0.85)
			sm.set_shader_parameter("surface_shore_capillary_height_m", 0.38)
			return sm
	var fb: StandardMaterial3D = StandardMaterial3D.new()
	fb.vertex_color_use_as_albedo = true
	fb.roughness = 0.90
	fb.metallic = 0.0
	return fb


static func create_relief_semantic_material() -> Material:
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var sh: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if sh != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = sh
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("use_relief_semantic_channels", true)
			sm.set_shader_parameter("voxel_grid_size_m", 0.25)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50)
			sm.set_shader_parameter("relief_strength", 1.08)
			sm.set_shader_parameter("strata_contrast", 0.90)
			sm.set_shader_parameter("overhang_lip_shadow", 0.74)
			sm.set_shader_parameter("semantic_strata_scale_m", 2.6)
			sm.set_shader_parameter("semantic_fault_warp", 0.85)
			sm.set_shader_parameter("semantic_moss_strength", 1.0)
			sm.set_shader_parameter("semantic_contact_ao_strength", 0.78)
			sm.set_shader_parameter("alpine_snowline_m", 178.0)
			sm.set_shader_parameter("surface_bank_stratification_strength", 0.85)
			sm.set_shader_parameter("surface_shore_capillary_height_m", 0.38)
			return sm
	var fb: StandardMaterial3D = StandardMaterial3D.new()
	fb.vertex_color_use_as_albedo = true
	fb.roughness = 0.88
	fb.metallic = 0.0
	return fb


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
static func new_legacy_chunk_node(cx: int, cz: int, mesh_data: Dictionary, material: Material) -> Dictionary:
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

	var mesh_inst: MeshInstance3D = MeshInstance3D.new()
	mesh_inst.name = "VoxelSurfaceMesh"
	mesh_inst.mesh = array_mesh
	mesh_inst.layers |= CONTACT_DECAL_RECEIVER_LAYER
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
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
	mesh_inst.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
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
