extends Node3D

## VIS_IMPOSTOR_BATCH: one MultiMeshInstance3D draws every far visible resident
## as a stylized voxel silhouette. Torso carries the culture dye, the head the
## race tint, legs a darker dye, so each resident keeps its color signature.
const SHADER_CODE := """
shader_type spatial;
render_mode cull_back, specular_disabled;
varying vec3 tint;
void vertex() {
	vec3 dye = COLOR.rgb;
	tint = mix(mix(dye * 0.55, dye, UV.x), INSTANCE_CUSTOM.rgb, UV.y);
}
void fragment() {
	ALBEDO = tint;
	ROUGHNESS = 0.9;
}
"""
## Box list in a 1 m tall frame: center, size, uv (x = torso, y = head).
const VOXELS := [
	[Vector3(-0.09, 0.22, 0.0), Vector3(0.14, 0.44, 0.16), Vector2(0, 0)],
	[Vector3(0.09, 0.22, 0.0), Vector3(0.14, 0.44, 0.16), Vector2(0, 0)],
	[Vector3(0.0, 0.6, 0.0), Vector3(0.36, 0.34, 0.2), Vector2(1, 0)],
	[Vector3(-0.23, 0.58, 0.0), Vector3(0.09, 0.3, 0.1), Vector2(1, 0)],
	[Vector3(0.23, 0.58, 0.0), Vector3(0.09, 0.3, 0.1), Vector2(1, 0)],
	[Vector3(0.0, 0.87, 0.0), Vector3(0.2, 0.2, 0.2), Vector2(0, 1)],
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
	var tool := SurfaceTool.new()
	tool.begin(Mesh.PRIMITIVE_TRIANGLES)
	tool.set_color(Color.WHITE)
	for voxel: Array in VOXELS:
		var c: Vector3 = voxel[0]
		var h: Vector3 = voxel[1] * 0.5
		tool.set_uv(voxel[2])
		for axis: int in 3:
			for side: float in [-1.0, 1.0]:
				var n := Vector3.ZERO
				n[axis] = side
				var u := Vector3.ZERO
				u[(axis + 1) % 3] = 1.0
				var v := n.cross(u)
				tool.set_normal(n)
				var corners := [c + (n - u - v) * h, c + (n + u - v) * h, c + (n + u + v) * h, c + (n - u + v) * h]
				for k: int in [0, 2, 1, 0, 3, 2]:
					tool.add_vertex(corners[k])
	var mesh := tool.commit()
	var material := ShaderMaterial.new()
	var shader := Shader.new()
	shader.code = SHADER_CODE
	material.shader = shader
	mesh.surface_set_material(0, material)
	return mesh
