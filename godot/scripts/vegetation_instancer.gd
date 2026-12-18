class_name VegetationInstancer
extends Node3D

const VEGETATION_SHADER_PATH: String = "res://shaders/vegetation_wind.gdshader"
const TRAMPLE_FIELD_RESOLUTION: int = 64

@export var chunk_world_size: float = 8.0
@export var shrub_ratio: float = 0.22
@export var surface_y_offset: float = 0.0
@export var default_wind_direction: Vector2 = Vector2(1.0, 0.35)
@export var default_wind_strength: float = 0.16
@export var default_gust_frequency: float = 1.85

# Wave 212B: Data-texture world-space trample/bend field (>16 simultaneous actor sources, zero slot popping)
@export var trample_field_world_size: float = 32.0
@export var trample_bend_strength: float = 0.72
@export var trample_recovery_rate: float = 1.6
@export var trample_default_radius: float = 1.25

var _chunk_records: Dictionary = {}
var _grass_mesh: ArrayMesh = null
var _shrub_mesh: ArrayMesh = null
var _grass_material: Material = null
var _shrub_material: Material = null

var _trample_image: Image = null
var _trample_texture: ImageTexture = null
var _trample_field_origin: Vector2 = Vector2(-16.0, -16.0)
var _active_source_count: int = 0
var _max_simultaneous_sources: int = 0
var _evicted_source_count: int = 0
var _snow_cover_01: float = 0.0

# Visual bend/trample is strictly decoupled from authoritative harvest leases.
var _harvest_plots: Dictionary = {}


func _ready() -> void:
	_ensure_shared_resources()


func _exit_tree() -> void:
	shutdown()


func shutdown() -> void:
	clear_all()
	_harvest_plots.clear()
	_grass_mesh = null
	_shrub_mesh = null
	_grass_material = null
	_shrub_material = null
	_trample_texture = null
	_trample_image = null
	_active_source_count = 0


func populate_chunk(cx: int, cz: int, origin: Vector3, count: int, seed_val: int) -> void:
	_ensure_shared_resources()
	var key: Vector2i = Vector2i(cx, cz)
	if _chunk_records.has(key):
		clear_chunk(cx, cz)

	var clamped_count: int = maxi(count, 0)
	if clamped_count == 0:
		return

	var shrub_count: int = int(floor(float(clamped_count) * clampf(shrub_ratio, 0.0, 1.0)))
	var grass_count: int = clamped_count - shrub_count

	var container: Node3D = Node3D.new()
	container.name = "VegChunk_%d_%d" % [cx, cz]
	container.position = origin

	if grass_count > 0:
		var grass_mmi: MultiMeshInstance3D = _build_multimesh_layer(
			"GrassLayer",
			_grass_mesh,
			_grass_material,
			grass_count,
			cx,
			cz,
			seed_val,
			false
		)
		container.add_child(grass_mmi)

	if shrub_count > 0:
		var shrub_mmi: MultiMeshInstance3D = _build_multimesh_layer(
			"ShrubLayer",
			_shrub_mesh,
			_shrub_material,
			shrub_count,
			cx,
			cz,
			seed_val ^ 0x5A3C1E7,
			true
		)
		container.add_child(shrub_mmi)

	add_child(container)
	_chunk_records[key] = {
		"node": container,
		"origin": origin,
		"count": clamped_count,
		"grass_count": grass_count,
		"shrub_count": shrub_count,
	}


func clear_chunk(cx: int, cz: int) -> void:
	var key: Vector2i = Vector2i(cx, cz)
	if not _chunk_records.has(key):
		return
	var rec: Dictionary = _chunk_records[key] as Dictionary
	_chunk_records.erase(key)
	var node_val: Variant = rec.get("node", null)
	if node_val is Node and is_instance_valid(node_val):
		var chunk_node: Node = node_val as Node
		if chunk_node.get_parent() != null:
			chunk_node.get_parent().remove_child(chunk_node)
		chunk_node.queue_free()


func clear_all() -> void:
	var keys: Array = _chunk_records.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			clear_chunk(key.x, key.y)
	_chunk_records.clear()


func prune_by_distance(focus_world_pos: Vector3, max_distance: float) -> int:
	var max_dist_sq: float = maxf(max_distance, 0.0) * maxf(max_distance, 0.0)
	var half_span: float = chunk_world_size * 0.5
	var to_remove: Array[Vector2i] = []

	var keys: Array = _chunk_records.keys()
	for raw_key in keys:
		if raw_key is Vector2i:
			var key: Vector2i = raw_key as Vector2i
			var rec: Dictionary = _chunk_records[key] as Dictionary
			var origin_val: Variant = rec.get("origin", Vector3.ZERO)
			var origin: Vector3 = origin_val as Vector3 if origin_val is Vector3 else Vector3.ZERO
			var center: Vector3 = origin + Vector3(half_span, 0.0, half_span)
			var dx: float = center.x - focus_world_pos.x
			var dz: float = center.z - focus_world_pos.z
			if dx * dx + dz * dz > max_dist_sq:
				to_remove.append(key)

	for key in to_remove:
		clear_chunk(key.x, key.y)
	return to_remove.size()


func set_wind_parameters(direction: Vector2, strength: float, gust_frequency: float) -> void:
	_ensure_shared_resources()
	var mats: Array[Material] = [_grass_material, _shrub_material]
	for mat in mats:
		if mat is ShaderMaterial:
			var sm: ShaderMaterial = mat as ShaderMaterial
			sm.set_shader_parameter("wind_direction", direction)
			sm.set_shader_parameter("wind_strength", clampf(strength, 0.0, 2.0))
			sm.set_shader_parameter("gust_frequency", clampf(gust_frequency, 0.1, 10.0))


func apply_weather_frame(wind_vec: Vector3, snow_cover_01: float = 0.0, gust_frequency: float = -1.0) -> void:
	_ensure_shared_resources()
	var horiz: Vector2 = Vector2(wind_vec.x, wind_vec.z)
	var mag: float = horiz.length()
	var dir: Vector2 = horiz / mag if mag > 0.0001 else default_wind_direction
	var strength: float = clampf(mag * 0.04, 0.0, 2.0)
	var gust: float = gust_frequency if gust_frequency > 0.0 else clampf(default_gust_frequency + mag * 0.12, 0.1, 10.0)
	set_wind_parameters(dir, strength, gust)

	_snow_cover_01 = clampf(snow_cover_01, 0.0, 1.0)
	var mats: Array[Material] = [_grass_material, _shrub_material]
	for mat in mats:
		if mat is ShaderMaterial:
			(mat as ShaderMaterial).set_shader_parameter("snow_cover_01", _snow_cover_01)


## Rasterize any number of simultaneous actor interaction sources (e.g., 24, 32, 64+)
## into the 64x64 RGBAF world-space trample/bend field with zero slot limit and zero eviction.
## Visual-only: never mutates authoritative harvest leases.
func update_interaction_sources(sources: Array, dt: float = 0.016, field_center: Vector3 = Vector3.ZERO) -> Dictionary:
	_ensure_shared_resources()
	var span: float = maxf(trample_field_world_size, 1.0)
	var half_span: float = span * 0.5
	_trample_field_origin = Vector2(field_center.x - half_span, field_center.z - half_span)

	var decay: float = exp(-maxf(trample_recovery_rate, 0.0) * maxf(dt, 0.0))
	var res: int = TRAMPLE_FIELD_RESOLUTION
	var cell_size: float = span / float(res)

	# 1. Smoothly relax existing trample field toward upright rest pose.
	for py: int in range(res):
		for px: int in range(res):
			var prev: Color = _trample_image.get_pixel(px, py)
			if prev.b > 0.0001 or prev.a > 0.0001:
				var next_b: float = prev.b * decay
				var next_a: float = prev.a * decay
				if next_b < 0.001 and next_a < 0.001:
					_trample_image.set_pixel(px, py, Color(0.0, 0.0, 0.0, 0.0))
				else:
					_trample_image.set_pixel(px, py, Color(prev.r, prev.g, next_b, next_a))

	# 2. Stamp EVERY interaction source into the spatial data texture (no 16-slot cap).
	var stamped_count: int = 0
	for raw_src in sources:
		var pos: Vector3 = Vector3.ZERO
		var radius: float = trample_default_radius
		var strength: float = 1.0
		var velocity: Vector3 = Vector3.ZERO

		if raw_src is Vector3:
			pos = raw_src as Vector3
		elif raw_src is Dictionary:
			var d: Dictionary = raw_src as Dictionary
			var p_val: Variant = d.get("position", Vector3.ZERO)
			if p_val is Vector3:
				pos = p_val as Vector3
			radius = maxf(float(d.get("radius", trample_default_radius)), 0.1)
			strength = clampf(float(d.get("strength", 1.0)), 0.0, 1.5)
			var v_val: Variant = d.get("velocity", Vector3.ZERO)
			if v_val is Vector3:
				velocity = v_val as Vector3
		else:
			continue

		stamped_count += 1
		var rel_x: float = pos.x - _trample_field_origin.x
		var rel_z: float = pos.z - _trample_field_origin.y
		var min_px: int = clampi(int(floor((rel_x - radius) / cell_size)), 0, res - 1)
		var max_px: int = clampi(int(ceil((rel_x + radius) / cell_size)), 0, res - 1)
		var min_py: int = clampi(int(floor((rel_z - radius) / cell_size)), 0, res - 1)
		var max_py: int = clampi(int(ceil((rel_z + radius) / cell_size)), 0, res - 1)

		var vel_2d: Vector2 = Vector2(velocity.x, velocity.z)
		var vel_dir: Vector2 = vel_2d.normalized() if vel_2d.length_squared() > 0.0001 else Vector2.ZERO

		for py: int in range(min_py, max_py + 1):
			var world_z: float = _trample_field_origin.y + (float(py) + 0.5) * cell_size
			var dz: float = world_z - pos.z
			for px: int in range(min_px, max_px + 1):
				var world_x: float = _trample_field_origin.x + (float(px) + 0.5) * cell_size
				var dx: float = world_x - pos.x
				var dist: float = sqrt(dx * dx + dz * dz)
				if dist >= radius:
					continue

				var norm_t: float = 1.0 - (dist / radius)
				var falloff: float = norm_t * norm_t
				var impulse: float = clampf(falloff * strength, 0.0, 1.0)

				var push_dir: Vector2 = Vector2(dx, dz)
				if push_dir.length_squared() > 0.0001:
					push_dir = push_dir.normalized()
				elif vel_dir.length_squared() > 0.0001:
					push_dir = vel_dir
				else:
					push_dir = Vector2(1.0, 0.0)

				if vel_dir.length_squared() > 0.0001:
					push_dir = (push_dir * 0.7 + vel_dir * 0.3).normalized()

				var existing: Color = _trample_image.get_pixel(px, py)
				var blended_vec: Vector2 = Vector2(existing.r, existing.g) * existing.b + push_dir * impulse
				var blended_dir: Vector2 = blended_vec.normalized() if blended_vec.length_squared() > 0.00001 else push_dir
				var next_intensity: float = clampf(maxf(existing.b, impulse), 0.0, 1.0)
				var next_flatten: float = clampf(maxf(existing.a, impulse * 0.85), 0.0, 0.85)
				_trample_image.set_pixel(px, py, Color(blended_dir.x, blended_dir.y, next_intensity, next_flatten))

	_trample_texture.update(_trample_image)
	_sync_trample_uniforms()

	_active_source_count = stamped_count
	if stamped_count > _max_simultaneous_sources:
		_max_simultaneous_sources = stamped_count

	return {
		"active_source_count": _active_source_count,
		"max_simultaneous_sources": _max_simultaneous_sources,
		"evicted_source_count": _evicted_source_count,
		"field_resolution": TRAMPLE_FIELD_RESOLUTION,
		"field_origin": _trample_field_origin,
		"field_world_size": span,
	}


func sample_trample_field(world_pos: Vector3) -> Color:
	_ensure_shared_resources()
	var span: float = maxf(trample_field_world_size, 1.0)
	var u: float = (world_pos.x - _trample_field_origin.x) / span
	var v: float = (world_pos.z - _trample_field_origin.y) / span
	if u < 0.0 or u > 1.0 or v < 0.0 or v > 1.0:
		return Color(0.0, 0.0, 0.0, 0.0)
	var px: int = clampi(int(floor(u * float(TRAMPLE_FIELD_RESOLUTION))), 0, TRAMPLE_FIELD_RESOLUTION - 1)
	var py: int = clampi(int(floor(v * float(TRAMPLE_FIELD_RESOLUTION))), 0, TRAMPLE_FIELD_RESOLUTION - 1)
	return _trample_image.get_pixel(px, py)


func get_trample_texture() -> ImageTexture:
	_ensure_shared_resources()
	return _trample_texture


func get_trample_field_resolution() -> int:
	return TRAMPLE_FIELD_RESOLUTION


func get_active_source_count() -> int:
	return _active_source_count


func get_evicted_source_count() -> int:
	return _evicted_source_count


func get_grass_material() -> Material:
	_ensure_shared_resources()
	return _grass_material


func get_shrub_material() -> Material:
	_ensure_shared_resources()
	return _shrub_material


## Register a harvestable plant plot for atomic single-claim lease guarding.
func register_harvestable_plot(plot_id: String, yield_units: int = 1, cycle: int = 1) -> void:
	var clean_id: String = plot_id.strip_edges()
	if clean_id.is_empty():
		return
	_harvest_plots[clean_id] = {
		"plot_id": clean_id,
		"stage": "harvestable",
		"harvest_cycle": maxi(cycle, 1),
		"yield_units": maxi(yield_units, 1),
		"claimed": false,
		"lease_id": "",
		"holder_actor_id": "",
	}


## Single-claim atomic harvest lease guard.
## Duplicate or competing actors on the same harvest cycle are strictly rejected with payload_conflict and 0 yield.
func request_harvest_lease(plot_id: String, actor_id: String, lease_id: String = "") -> Dictionary:
	var clean_plot: String = plot_id.strip_edges()
	var clean_actor: String = actor_id.strip_edges()
	if clean_plot.is_empty() or clean_actor.is_empty():
		return {
			"ok": false,
			"code": "invalid_schema",
			"plot_id": clean_plot,
			"actor_id": clean_actor,
			"yield_units": 0,
		}

	if not _harvest_plots.has(clean_plot):
		return {
			"ok": false,
			"code": "unavailable",
			"plot_id": clean_plot,
			"actor_id": clean_actor,
			"yield_units": 0,
		}

	var rec: Dictionary = _harvest_plots[clean_plot] as Dictionary
	if bool(rec.get("claimed", false)):
		return {
			"ok": false,
			"code": "payload_conflict",
			"plot_id": clean_plot,
			"actor_id": clean_actor,
			"holder_actor_id": String(rec.get("holder_actor_id", "")),
			"harvest_cycle": int(rec.get("harvest_cycle", 1)),
			"yield_units": 0,
		}

	if String(rec.get("stage", "")) != "harvestable":
		return {
			"ok": false,
			"code": "unavailable",
			"plot_id": clean_plot,
			"actor_id": clean_actor,
			"yield_units": 0,
		}

	var cycle: int = int(rec.get("harvest_cycle", 1))
	var resolved_lease: String = lease_id.strip_edges()
	if resolved_lease.is_empty():
		resolved_lease = "lease_%s_c%d_%s" % [clean_plot, cycle, clean_actor]

	var granted_yield: int = int(rec.get("yield_units", 1))
	rec["claimed"] = true
	rec["stage"] = "dormant"
	rec["lease_id"] = resolved_lease
	rec["holder_actor_id"] = clean_actor
	_harvest_plots[clean_plot] = rec

	return {
		"ok": true,
		"code": "ok",
		"plot_id": clean_plot,
		"actor_id": clean_actor,
		"lease_id": resolved_lease,
		"harvest_cycle": cycle,
		"yield_units": granted_yield,
		"next_stage": "dormant",
	}


func reset_harvest_plot_cycle(plot_id: String, next_yield_units: int = 1) -> bool:
	var clean_plot: String = plot_id.strip_edges()
	if not _harvest_plots.has(clean_plot):
		return false
	var rec: Dictionary = _harvest_plots[clean_plot] as Dictionary
	rec["harvest_cycle"] = int(rec.get("harvest_cycle", 1)) + 1
	rec["stage"] = "harvestable"
	rec["claimed"] = false
	rec["lease_id"] = ""
	rec["holder_actor_id"] = ""
	rec["yield_units"] = maxi(next_yield_units, 1)
	_harvest_plots[clean_plot] = rec
	return true


func get_harvest_plot_state(plot_id: String) -> Dictionary:
	var clean_plot: String = plot_id.strip_edges()
	if not _harvest_plots.has(clean_plot):
		return {}
	return (_harvest_plots[clean_plot] as Dictionary).duplicate(true)


func has_chunk(cx: int, cz: int) -> bool:
	return _chunk_records.has(Vector2i(cx, cz))


func get_populated_chunk_count() -> int:
	return _chunk_records.size()


func get_total_instance_count() -> int:
	var total: int = 0
	var values: Array = _chunk_records.values()
	for raw_rec in values:
		if raw_rec is Dictionary:
			var rec: Dictionary = raw_rec as Dictionary
			total += int(rec.get("count", 0))
	return total


func _ensure_shared_resources() -> void:
	if _trample_image == null:
		_trample_image = Image.create(TRAMPLE_FIELD_RESOLUTION, TRAMPLE_FIELD_RESOLUTION, false, Image.FORMAT_RGBAF)
		_trample_image.fill(Color(0.0, 0.0, 0.0, 0.0))
	if _trample_texture == null:
		_trample_texture = ImageTexture.create_from_image(_trample_image)
	if _grass_mesh == null:
		_grass_mesh = _create_voxel_grass_tuft_mesh()
	if _shrub_mesh == null:
		_shrub_mesh = _create_voxel_shrub_mesh()
	if _grass_material == null:
		_grass_material = _create_wind_material(
			Color(0.22, 0.47, 0.17, 1.0),
			Color(0.55, 0.74, 0.27, 1.0),
			0.65,
			default_wind_strength
		)
	if _shrub_material == null:
		_shrub_material = _create_wind_material(
			Color(0.16, 0.36, 0.14, 1.0),
			Color(0.38, 0.58, 0.22, 1.0),
			0.85,
			default_wind_strength * 0.55
		)
	_sync_trample_uniforms()


func _sync_trample_uniforms() -> void:
	var mats: Array[Material] = [_grass_material, _shrub_material]
	for mat in mats:
		if mat is ShaderMaterial:
			var sm: ShaderMaterial = mat as ShaderMaterial
			sm.set_shader_parameter("trample_field_tex", _trample_texture)
			sm.set_shader_parameter("trample_field_origin", _trample_field_origin)
			sm.set_shader_parameter("trample_field_world_size", maxf(trample_field_world_size, 1.0))
			sm.set_shader_parameter("trample_bend_strength", clampf(trample_bend_strength, 0.0, 2.0))
			sm.set_shader_parameter("snow_cover_01", _snow_cover_01)


func _build_multimesh_layer(
	layer_name: String,
	mesh: Mesh,
	material: Material,
	instance_count: int,
	cx: int,
	cz: int,
	seed_val: int,
	is_shrub: bool
) -> MultiMeshInstance3D:
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = true
	mm.mesh = mesh
	mm.instance_count = instance_count

	var margin: float = 0.35
	var usable_span: float = maxf(chunk_world_size - margin * 2.0, 0.5)

	for i in range(instance_count):
		var rx: float = _hash_float01(cx, cz, seed_val, i * 4 + 0)
		var rz: float = _hash_float01(cx, cz, seed_val, i * 4 + 1)
		var r_rot: float = _hash_float01(cx, cz, seed_val, i * 4 + 2)
		var r_scale: float = _hash_float01(cx, cz, seed_val, i * 4 + 3)

		var local_x: float = margin + rx * usable_span
		var local_z: float = margin + rz * usable_span
		var yaw: float = r_rot * TAU
		var s_xz: float = lerpf(0.78, 1.28, r_scale) if not is_shrub else lerpf(0.85, 1.35, r_scale)
		var s_y: float = lerpf(0.72, 1.38, _hash_float01(cx, cz, seed_val, i * 4 + 17))

		var xform: Transform3D = Transform3D.IDENTITY
		xform = xform.rotated(Vector3.UP, yaw)
		xform = xform.scaled(Vector3(s_xz, s_y, s_xz))
		xform.origin = Vector3(local_x, surface_y_offset, local_z)
		mm.set_instance_transform(i, xform)

		var tint_shift: float = _hash_float01(cx, cz, seed_val, i * 4 + 31)
		var tint: Color = Color(
			lerpf(0.88, 1.08, tint_shift),
			lerpf(0.90, 1.10, 1.0 - tint_shift * 0.5),
			lerpf(0.85, 1.02, tint_shift),
			1.0
		)
		mm.set_instance_color(i, tint)

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = layer_name
	mmi.multimesh = mm
	mmi.material_override = material
	mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if is_shrub else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return mmi


func _create_wind_material(base_col: Color, tip_col: Color, blade_h: float, wind_str: float) -> Material:
	if ResourceLoader.exists(VEGETATION_SHADER_PATH):
		var shader_res: Resource = load(VEGETATION_SHADER_PATH)
		if shader_res is Shader:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = shader_res as Shader
			sm.set_shader_parameter("albedo_color", base_col)
			sm.set_shader_parameter("tip_color", tip_col)
			sm.set_shader_parameter("blade_height", blade_h)
			sm.set_shader_parameter("wind_direction", default_wind_direction)
			sm.set_shader_parameter("wind_strength", wind_str)
			sm.set_shader_parameter("gust_frequency", default_gust_frequency)
			sm.set_shader_parameter("trample_field_tex", _trample_texture)
			sm.set_shader_parameter("trample_field_origin", _trample_field_origin)
			sm.set_shader_parameter("trample_field_world_size", maxf(trample_field_world_size, 1.0))
			sm.set_shader_parameter("trample_bend_strength", clampf(trample_bend_strength, 0.0, 2.0))
			sm.set_shader_parameter("snow_cover_01", _snow_cover_01)
			return sm

	var fallback: StandardMaterial3D = StandardMaterial3D.new()
	fallback.albedo_color = base_col
	fallback.vertex_color_use_as_albedo = true
	fallback.cull_mode = BaseMaterial3D.CULL_DISABLED
	fallback.roughness = 0.8
	return fallback


func _create_voxel_grass_tuft_mesh() -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# Three crossed vertical grass blades with UV.y = 1.0 at root and 0.0 at tip
	var angles: Array[float] = [0.0, PI / 3.0, (2.0 * PI) / 3.0]
	var half_w: float = 0.14
	var blade_h: float = 0.62

	for angle in angles:
		var dir: Vector3 = Vector3(cos(angle), 0.0, sin(angle)) * half_w
		var b0: Vector3 = -dir
		var b1: Vector3 = dir
		var m0: Vector3 = -dir * 0.72 + Vector3(0.0, blade_h * 0.55, 0.0)
		var m1: Vector3 = dir * 0.72 + Vector3(0.0, blade_h * 0.55, 0.0)
		var tip: Vector3 = Vector3(0.0, blade_h, 0.0)

		_add_uv_tri(st, b0, Vector2(0.0, 1.0), b1, Vector2(1.0, 1.0), m1, Vector2(0.85, 0.45))
		_add_uv_tri(st, b0, Vector2(0.0, 1.0), m1, Vector2(0.85, 0.45), m0, Vector2(0.15, 0.45))
		_add_uv_tri(st, m0, Vector2(0.15, 0.45), m1, Vector2(0.85, 0.45), tip, Vector2(0.5, 0.0))

	st.generate_normals()
	return st.commit()


func _create_voxel_shrub_mesh() -> ArrayMesh:
	var st: SurfaceTool = SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# Compact two-tier voxelized shrub cluster
	_add_voxel_cube(st, Vector3(0.0, 0.24, 0.0), Vector3(0.56, 0.48, 0.56), 0.85)
	_add_voxel_cube(st, Vector3(0.14, 0.52, -0.08), Vector3(0.38, 0.34, 0.38), 0.85)
	_add_voxel_cube(st, Vector3(-0.15, 0.46, 0.11), Vector3(0.34, 0.30, 0.34), 0.85)

	st.generate_normals()
	return st.commit()


func _add_voxel_cube(st: SurfaceTool, center: Vector3, size: Vector3, max_h: float) -> void:
	var h: Vector3 = size * 0.5
	var x0: float = center.x - h.x
	var x1: float = center.x + h.x
	var y0: float = center.y - h.y
	var y1: float = center.y + h.y
	var z0: float = center.z - h.z
	var z1: float = center.z + h.z

	var uv_bot: float = clampf(1.0 - (y0 / maxf(max_h, 0.01)), 0.0, 1.0)
	var uv_top: float = clampf(1.0 - (y1 / maxf(max_h, 0.01)), 0.0, 1.0)

	var p000: Vector3 = Vector3(x0, y0, z0)
	var p100: Vector3 = Vector3(x1, y0, z0)
	var p110: Vector3 = Vector3(x1, y1, z0)
	var p010: Vector3 = Vector3(x0, y1, z0)
	var p001: Vector3 = Vector3(x0, y0, z1)
	var p101: Vector3 = Vector3(x1, y0, z1)
	var p111: Vector3 = Vector3(x1, y1, z1)
	var p011: Vector3 = Vector3(x0, y1, z1)

	# Top
	_add_uv_quad(st, p010, Vector2(0.0, uv_top), p110, Vector2(1.0, uv_top), p111, Vector2(1.0, uv_top), p011, Vector2(0.0, uv_top))
	# Sides
	_add_uv_quad(st, p100, Vector2(0.0, uv_bot), p000, Vector2(1.0, uv_bot), p010, Vector2(1.0, uv_top), p110, Vector2(0.0, uv_top))
	_add_uv_quad(st, p001, Vector2(0.0, uv_bot), p101, Vector2(1.0, uv_bot), p111, Vector2(1.0, uv_top), p011, Vector2(0.0, uv_top))
	_add_uv_quad(st, p000, Vector2(0.0, uv_bot), p001, Vector2(1.0, uv_bot), p011, Vector2(1.0, uv_top), p010, Vector2(0.0, uv_top))
	_add_uv_quad(st, p101, Vector2(0.0, uv_bot), p100, Vector2(1.0, uv_bot), p110, Vector2(1.0, uv_top), p111, Vector2(0.0, uv_top))


func _add_uv_quad(
	st: SurfaceTool,
	a: Vector3,
	uva: Vector2,
	b: Vector3,
	uvb: Vector2,
	c: Vector3,
	uvc: Vector2,
	d: Vector3,
	uvd: Vector2
) -> void:
	_add_uv_tri(st, a, uva, b, uvb, c, uvc)
	_add_uv_tri(st, a, uva, c, uvc, d, uvd)


func _add_uv_tri(st: SurfaceTool, a: Vector3, uva: Vector2, b: Vector3, uvb: Vector2, c: Vector3, uvc: Vector2) -> void:
	st.set_color(Color.WHITE)
	st.set_uv(uva)
	st.add_vertex(a)
	st.set_color(Color.WHITE)
	st.set_uv(uvb)
	st.add_vertex(b)
	st.set_color(Color.WHITE)
	st.set_uv(uvc)
	st.add_vertex(c)


func _hash_float01(cx: int, cz: int, seed_val: int, salt: int) -> float:
	var x: int = (cx * 374761393) ^ (cz * 668265263) ^ (seed_val * 2147483647) ^ (salt * 1274126177)
	x = ((x >> 13) ^ x) * 1274126177
	x = (x >> 16) ^ x
	var masked: int = x & 0x00FFFFFF
	return float(masked) / 16777215.0
