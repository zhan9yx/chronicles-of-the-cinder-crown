extends Node3D

## VIS_IMPOSTOR_BATCH: one MultiMeshInstance3D draws every distant visible resident
## as a proportional V7 Teardown multi-voxel silhouette with distinct color zones
## (dark boots, darker trouser/skirt legs, belt/collar trim, culture primary torso
## & tapered shoulders, natural race skin head/neck/hands, and contrasting fuller
## hair crown/nape) - zero monolithic monochrome 6-box pillars, 1 draw call.
const SHADER_CODE := """
shader_type spatial;
render_mode cull_back, specular_disabled;
varying vec3 tint;
void vertex() {
	float shade = max(UV2.x, 0.65);
	vec3 raw_dye = COLOR.rgb / shade;
	vec3 skin = INSTANCE_CUSTOM.rgb;
	vec3 base_col;
	if (UV.y > 0.5) {
		vec3 hair = mix(skin * 0.30, raw_dye * 0.38, 0.45) + vec3(0.03, 0.022, 0.016);
		base_col = mix(skin, hair, UV.x);
	} else if (UV.x < 0.16) {
		base_col = mix(vec3(0.15, 0.11, 0.085), raw_dye * 0.28, 0.35);
	} else if (UV.x < 0.50) {
		base_col = raw_dye * 0.54 + vec3(0.035, 0.03, 0.025);
	} else if (UV.x < 0.84) {
		base_col = mix(raw_dye * 0.42, vec3(0.30, 0.22, 0.14), 0.55);
	} else {
		base_col = raw_dye;
	}
	tint = base_col * shade;
}
void fragment() {
	ALBEDO = tint;
	ROUGHNESS = 0.88;
}
"""
## Proportional 21-segment V7 Teardown voxel silhouette in a 1 m tall frame:
## [center_norm, size_norm, shade_mul, uv_zone]
## uv_zone:
##   (0.00, 0.0) boots/footwear   (0.33, 0.0) legs/trousers
##   (0.66, 0.0) belt/collar trim (1.00, 0.0) torso/shoulders/arms
##   (0.00, 1.0) neck/face/hands  (1.00, 1.0) hair crown/nape
const V7_SEGMENTS := [
	# Bilateral 4W chunky boots + ankles
	[Vector3(-0.056, 0.036, 0.014), Vector3(0.074, 0.072, 0.118), 0.78, Vector2(0.00, 0.0)],
	[Vector3(0.056, 0.036, 0.014), Vector3(0.074, 0.072, 0.118), 0.78, Vector2(0.00, 0.0)],
	# 3x3 shins (continuous contact into boots - zero air gap)
	[Vector3(-0.056, 0.172, 0.0), Vector3(0.056, 0.204, 0.060), 0.84, Vector2(0.33, 0.0)],
	[Vector3(0.056, 0.172, 0.0), Vector3(0.056, 0.204, 0.060), 0.84, Vector2(0.33, 0.0)],
	# 4x4 thighs
	[Vector3(-0.058, 0.372, 0.0), Vector3(0.076, 0.212, 0.078), 0.90, Vector2(0.33, 0.0)],
	[Vector3(0.058, 0.372, 0.0), Vector3(0.076, 0.212, 0.078), 0.90, Vector2(0.33, 0.0)],
	# Pelvis & distinct waist belt trim
	[Vector3(0.0, 0.515, 0.0), Vector3(0.180, 0.096, 0.114), 0.90, Vector2(0.33, 0.0)],
	[Vector3(0.0, 0.576, 0.0), Vector3(0.184, 0.038, 0.118), 0.92, Vector2(0.66, 0.0)],
	# Tapered 9W waist, chest & collar trim
	[Vector3(0.0, 0.635, 0.0), Vector3(0.164, 0.096, 0.106), 0.95, Vector2(1.00, 0.0)],
	[Vector3(0.0, 0.745, 0.0), Vector3(0.208, 0.148, 0.124), 1.00, Vector2(1.00, 0.0)],
	[Vector3(0.0, 0.822, 0.002), Vector3(0.118, 0.026, 0.094), 0.90, Vector2(0.66, 0.0)],
	# Bilateral tapered shoulders, 3x3 arms & C-grip hands
	[Vector3(-0.136, 0.786, 0.0), Vector3(0.070, 0.070, 0.070), 0.96, Vector2(1.00, 0.0)],
	[Vector3(0.136, 0.786, 0.0), Vector3(0.070, 0.070, 0.070), 0.96, Vector2(1.00, 0.0)],
	[Vector3(-0.146, 0.648, 0.008), Vector3(0.054, 0.218, 0.056), 0.89, Vector2(1.00, 0.0)],
	[Vector3(0.146, 0.648, 0.008), Vector3(0.054, 0.218, 0.056), 0.89, Vector2(1.00, 0.0)],
	[Vector3(-0.147, 0.514, 0.018), Vector3(0.044, 0.062, 0.052), 0.93, Vector2(0.00, 1.0)],
	[Vector3(0.147, 0.514, 0.018), Vector3(0.044, 0.062, 0.052), 0.93, Vector2(0.00, 1.0)],
	# Chamfered neck + Option-3 1.25cm head envelope + contrasting Option-A hair crown & nape
	[Vector3(0.0, 0.848, 0.002), Vector3(0.058, 0.048, 0.058), 0.84, Vector2(0.00, 1.0)],
	[Vector3(0.0, 0.916, 0.008), Vector3(0.120, 0.122, 0.120), 0.98, Vector2(0.00, 1.0)],
	[Vector3(0.0, 0.960, -0.004), Vector3(0.144, 0.076, 0.142), 0.86, Vector2(1.00, 1.0)],
	[Vector3(0.0, 0.908, -0.052), Vector3(0.132, 0.088, 0.044), 0.80, Vector2(1.00, 1.0)],
]
const V7_FACES := [
	[Vector3(1, 0, 0), 0.92, [Vector3(1, -1, 1), Vector3(1, -1, -1), Vector3(1, 1, -1), Vector3(1, 1, 1)]],
	[Vector3(-1, 0, 0), 0.86, [Vector3(-1, -1, -1), Vector3(-1, -1, 1), Vector3(-1, 1, 1), Vector3(-1, 1, -1)]],
	[Vector3(0, 1, 0), 1.00, [Vector3(-1, 1, 1), Vector3(1, 1, 1), Vector3(1, 1, -1), Vector3(-1, 1, -1)]],
	[Vector3(0, -1, 0), 0.78, [Vector3(-1, -1, -1), Vector3(1, -1, -1), Vector3(1, -1, 1), Vector3(-1, -1, 1)]],
	[Vector3(0, 0, 1), 0.96, [Vector3(-1, -1, 1), Vector3(1, -1, 1), Vector3(1, 1, 1), Vector3(-1, 1, 1)]],
	[Vector3(0, 0, -1), 0.82, [Vector3(1, -1, -1), Vector3(-1, -1, -1), Vector3(-1, 1, -1), Vector3(1, 1, -1)]],
]
const FLOATS_PER_INSTANCE := 20
const AABB_SAFETY_MARGIN_M := 2.0
const BUFFER_EPSILON := 1e-4
const BULK_UPLOAD_DIRTY_RATIO := 0.50

var multimesh: MultiMesh
var capacity := 0
var active := 0
var _instance: MultiMeshInstance3D
var _buffer := PackedFloat32Array()
var _last_active := -1
var _last_custom_aabb := AABB()
var _upload_count := 0
var _skipped_upload_count := 0
var _partial_update_count := 0
var _last_uploaded_floats := 0


func configure(max_instances: int) -> void:
	if _instance == null:
		multimesh = MultiMesh.new()
		multimesh.transform_format = MultiMesh.TRANSFORM_3D
		multimesh.use_colors = true
		multimesh.use_custom_data = true
		multimesh.mesh = _build_mesh()
		_instance = MultiMeshInstance3D.new()
		_instance.name = "NpcImpostorBatch"
		_instance.multimesh = multimesh
		_instance.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		add_child(_instance)
	if max_instances != capacity:
		capacity = maxi(max_instances, 0)
		multimesh.instance_count = capacity
		_buffer.resize(capacity * FLOATS_PER_INSTANCE)
		_buffer.fill(0.0)
	active = 0
	_last_active = 0
	_last_custom_aabb = AABB()
	_upload_count = 0
	_skipped_upload_count = 0
	_partial_update_count = 0
	_last_uploaded_floats = 0
	multimesh.custom_aabb = AABB()
	multimesh.visible_instance_count = 0


## Writes the first `n` entries of the packed columns as visible instances.
func publish(n: int, positions: PackedVector3Array, yaws: PackedFloat32Array, heights: PackedFloat32Array,
		dyes: PackedColorArray, tints: PackedColorArray) -> void:
	if multimesh == null:
		return
	var prev_active := _last_active
	var max_n := mini(mini(n, capacity), positions.size())
	active = maxi(max_n, 0)
	if active == 0:
		if prev_active != 0:
			multimesh.visible_instance_count = 0
			multimesh.custom_aabb = AABB()
			_last_custom_aabb = AABB()
			_last_active = 0
			_last_uploaded_floats = 0
		else:
			_skipped_upload_count += 1
		return

	var min_x := INF
	var min_y := INF
	var min_z := INF
	var max_x := -INF
	var max_y := -INF
	var max_z := -INF
	var dirty_indices := PackedInt32Array()

	for i: int in active:
		var height := heights[i]
		var width := height * 0.85
		var half_w := maxf(width * 0.5, 0.45)
		var origin := positions[i]
		if origin.x - half_w < min_x:
			min_x = origin.x - half_w
		if origin.y < min_y:
			min_y = origin.y
		if origin.z - half_w < min_z:
			min_z = origin.z - half_w
		if origin.x + half_w > max_x:
			max_x = origin.x + half_w
		if origin.y + maxf(height, 1.0) > max_y:
			max_y = origin.y + maxf(height, 1.0)
		if origin.z + half_w > max_z:
			max_z = origin.z + half_w

		var basis := Basis(Vector3.UP, yaws[i]).scaled(Vector3(width, height, width))
		var dye := dyes[i]
		var tint := tints[i]
		var o := i * FLOATS_PER_INSTANCE
		var is_dirty := (i >= prev_active)
		if not is_dirty:
			is_dirty = (
				absf(_buffer[o] - basis.x.x) > BUFFER_EPSILON
				or absf(_buffer[o + 1] - basis.y.x) > BUFFER_EPSILON
				or absf(_buffer[o + 2] - basis.z.x) > BUFFER_EPSILON
				or absf(_buffer[o + 3] - origin.x) > BUFFER_EPSILON
				or absf(_buffer[o + 4] - basis.x.y) > BUFFER_EPSILON
				or absf(_buffer[o + 5] - basis.y.y) > BUFFER_EPSILON
				or absf(_buffer[o + 6] - basis.z.y) > BUFFER_EPSILON
				or absf(_buffer[o + 7] - origin.y) > BUFFER_EPSILON
				or absf(_buffer[o + 8] - basis.x.z) > BUFFER_EPSILON
				or absf(_buffer[o + 9] - basis.y.z) > BUFFER_EPSILON
				or absf(_buffer[o + 10] - basis.z.z) > BUFFER_EPSILON
				or absf(_buffer[o + 11] - origin.z) > BUFFER_EPSILON
				or absf(_buffer[o + 12] - dye.r) > BUFFER_EPSILON
				or absf(_buffer[o + 13] - dye.g) > BUFFER_EPSILON
				or absf(_buffer[o + 14] - dye.b) > BUFFER_EPSILON
				or absf(_buffer[o + 16] - tint.r) > BUFFER_EPSILON
				or absf(_buffer[o + 17] - tint.g) > BUFFER_EPSILON
				or absf(_buffer[o + 18] - tint.b) > BUFFER_EPSILON
			)
		if is_dirty:
			_buffer[o] = basis.x.x
			_buffer[o + 1] = basis.y.x
			_buffer[o + 2] = basis.z.x
			_buffer[o + 3] = origin.x
			_buffer[o + 4] = basis.x.y
			_buffer[o + 5] = basis.y.y
			_buffer[o + 6] = basis.z.y
			_buffer[o + 7] = origin.y
			_buffer[o + 8] = basis.x.z
			_buffer[o + 9] = basis.y.z
			_buffer[o + 10] = basis.z.z
			_buffer[o + 11] = origin.z
			_buffer[o + 12] = dye.r
			_buffer[o + 13] = dye.g
			_buffer[o + 14] = dye.b
			_buffer[o + 15] = 1.0
			_buffer[o + 16] = tint.r
			_buffer[o + 17] = tint.g
			_buffer[o + 18] = tint.b
			_buffer[o + 19] = 1.0
			dirty_indices.append(i)

	var margin := Vector3(AABB_SAFETY_MARGIN_M, AABB_SAFETY_MARGIN_M, AABB_SAFETY_MARGIN_M)
	var min_v := Vector3(min_x, min_y, min_z) - margin
	var size_v := Vector3(max_x - min_x, max_y - min_y, max_z - min_z) + margin * 2.0
	var dynamic_aabb := AABB(min_v, size_v)
	if not dynamic_aabb.is_equal_approx(_last_custom_aabb):
		multimesh.custom_aabb = dynamic_aabb
		_last_custom_aabb = dynamic_aabb

	if dirty_indices.is_empty() and active == prev_active:
		_skipped_upload_count += 1
		_last_uploaded_floats = 0
		return

	if not dirty_indices.is_empty() and capacity > 0:
		# Avoid uploading unused tail regions [active..capacity-1]; use full bulk buffer
		# upload only when the buffer is fully populated and heavily mutated.
		var use_bulk_upload := (
			active == capacity
			and float(dirty_indices.size()) >= float(capacity) * BULK_UPLOAD_DIRTY_RATIO
		)
		if use_bulk_upload:
			multimesh.buffer = _buffer
			_last_uploaded_floats = capacity * FLOATS_PER_INSTANCE
		else:
			for idx: int in dirty_indices:
				var o := idx * FLOATS_PER_INSTANCE
				var xform := Transform3D(
					Basis(
						Vector3(_buffer[o], _buffer[o + 4], _buffer[o + 8]),
						Vector3(_buffer[o + 1], _buffer[o + 5], _buffer[o + 9]),
						Vector3(_buffer[o + 2], _buffer[o + 6], _buffer[o + 10])
					),
					Vector3(_buffer[o + 3], _buffer[o + 7], _buffer[o + 11])
				)
				multimesh.set_instance_transform(idx, xform)
				multimesh.set_instance_color(idx, Color(_buffer[o + 12], _buffer[o + 13], _buffer[o + 14], _buffer[o + 15]))
				multimesh.set_instance_custom_data(idx, Color(_buffer[o + 16], _buffer[o + 17], _buffer[o + 18], _buffer[o + 19]))
			_partial_update_count += 1
			_last_uploaded_floats = dirty_indices.size() * FLOATS_PER_INSTANCE
		_upload_count += 1
	else:
		_last_uploaded_floats = 0

	if active != prev_active or multimesh.visible_instance_count != active:
		multimesh.visible_instance_count = active
	_last_active = active


## Reads back the published buffer (the dummy headless renderer keeps none).
func instance_color(i: int) -> Color:
	var o := i * FLOATS_PER_INSTANCE + 12
	return Color(_buffer[o], _buffer[o + 1], _buffer[o + 2], _buffer[o + 3])


func get_batch_telemetry() -> Dictionary:
	return {
		"capacity": capacity,
		"active": active,
		"custom_aabb": _last_custom_aabb,
		"upload_count": _upload_count,
		"skipped_upload_count": _skipped_upload_count,
		"partial_update_count": _partial_update_count,
		"last_uploaded_floats": _last_uploaded_floats,
	}


func teardown() -> void:
	if _instance != null:
		remove_child(_instance)
		_instance.free()
	_instance = null
	multimesh = null
	capacity = 0
	active = 0
	_last_active = -1
	_last_custom_aabb = AABB()
	_upload_count = 0
	_skipped_upload_count = 0
	_partial_update_count = 0
	_last_uploaded_floats = 0
	_buffer = PackedFloat32Array()


func _build_mesh() -> ArrayMesh:
	return build_v7_silhouette_mesh()


static func build_v7_silhouette_mesh(existing_mat: Material = null) -> ArrayMesh:
	var verts := PackedVector3Array()
	var norms := PackedVector3Array()
	var cols := PackedColorArray()
	var uvs := PackedVector2Array()
	var uv2s := PackedVector2Array()
	for seg: Array in V7_SEGMENTS:
		var c: Vector3 = seg[0]
		var half: Vector3 = (seg[1] as Vector3) * 0.5
		var shade_base: float = float(seg[2])
		var uv_z: Vector2 = seg[3]
		for f: Array in V7_FACES:
			var nrm: Vector3 = f[0]
			var s: float = maxf(shade_base * float(f[1]), 0.65)
			var col := Color(s, s, s, 1.0)
			var shade_uv := Vector2(s, 0.0)
			var q: Array = f[2]
			var p0 := c + Vector3((q[0] as Vector3).x * half.x, (q[0] as Vector3).y * half.y, (q[0] as Vector3).z * half.z)
			var p1 := c + Vector3((q[1] as Vector3).x * half.x, (q[1] as Vector3).y * half.y, (q[1] as Vector3).z * half.z)
			var p2 := c + Vector3((q[2] as Vector3).x * half.x, (q[2] as Vector3).y * half.y, (q[2] as Vector3).z * half.z)
			var p3 := c + Vector3((q[3] as Vector3).x * half.x, (q[3] as Vector3).y * half.y, (q[3] as Vector3).z * half.z)
			# Godot 4 clockwise front-face winding under cull_back: (v1 - v0).cross(v2 - v0).dot(nrm) < 0.
			verts.append(p0); verts.append(p2); verts.append(p1)
			verts.append(p0); verts.append(p3); verts.append(p2)
			for _k: int in range(6):
				norms.append(nrm)
				cols.append(col)
				uvs.append(uv_z)
				uv2s.append(shade_uv)
	var arr := []
	arr.resize(Mesh.ARRAY_MAX)
	arr[Mesh.ARRAY_VERTEX] = verts
	arr[Mesh.ARRAY_NORMAL] = norms
	arr[Mesh.ARRAY_COLOR] = cols
	arr[Mesh.ARRAY_TEX_UV] = uvs
	arr[Mesh.ARRAY_TEX_UV2] = uv2s
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arr)
	if existing_mat != null:
		mesh.surface_set_material(0, existing_mat)
	else:
		var material := ShaderMaterial.new()
		var shader := Shader.new()
		shader.code = SHADER_CODE
		material.shader = shader
		mesh.surface_set_material(0, material)
	return mesh
