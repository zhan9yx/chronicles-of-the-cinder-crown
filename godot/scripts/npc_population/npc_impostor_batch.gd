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

var multimesh: MultiMesh
var capacity := 0
var active := 0
var _instance: MultiMeshInstance3D
var _buffer := PackedFloat32Array()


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
	multimesh.visible_instance_count = 0


## Writes the first `n` entries of the packed columns as visible instances.
func publish(n: int, positions: PackedVector3Array, yaws: PackedFloat32Array, heights: PackedFloat32Array,
		dyes: PackedColorArray, tints: PackedColorArray) -> void:
	active = mini(n, capacity)
	for i: int in active:
		var height := heights[i]
		var width := height * 0.85
		var basis := Basis(Vector3.UP, yaws[i]).scaled(Vector3(width, height, width))
		var origin := positions[i]
		var dye := dyes[i]
		var tint := tints[i]
		var o := i * FLOATS_PER_INSTANCE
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
	if capacity > 0:
		multimesh.buffer = _buffer
	multimesh.visible_instance_count = active


## Reads back the published buffer (the dummy headless renderer keeps none).
func instance_color(i: int) -> Color:
	var o := i * FLOATS_PER_INSTANCE + 12
	return Color(_buffer[o], _buffer[o + 1], _buffer[o + 2], _buffer[o + 3])


func teardown() -> void:
	if _instance != null:
		remove_child(_instance)
		_instance.free()
	_instance = null
	multimesh = null
	capacity = 0
	active = 0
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
