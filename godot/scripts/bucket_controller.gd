class_name BucketController
extends AnimatableBody3D

enum BucketMode {
	RESTING_BY_TROUGH,
	UNDER_WATERFALL,
	CARRY_OVER_TROUGH,
	POURING_INTO_TROUGH
}

@export var inner_radius: float = 0.36
@export var wall_thickness: float = 0.06
@export var bucket_height: float = 0.62
@export var move_lerp_speed: float = 6.5
@export var tilt_lerp_speed: float = 5.5

@export var rest_position: Vector3 = Vector3(2.40, 1.38, 1.48)
@export var waterfall_catch_position: Vector3 = Vector3(-0.42, 0.92, 0.0)
@export var carry_over_trough_position: Vector3 = Vector3(2.35, 1.72, 0.98)
@export var pour_tilt_rad: float = -2.02

var current_mode: BucketMode = BucketMode.RESTING_BY_TROUGH
var _target_pos: Vector3 = Vector3.ZERO
var _target_tilt_x: float = 0.0
var _current_tilt_x: float = 0.0

var _prev_pos: Vector3 = Vector3.ZERO
var _linear_vel: Vector3 = Vector3.ZERO
var _angular_vel: Vector3 = Vector3.ZERO
var _prev_tilt_x: float = 0.0

var _procedural_visual: Node3D = null
var _external_visual: Node3D = null


func _ready() -> void:
	sync_to_physics = true
	_target_pos = rest_position
	global_position = rest_position
	_prev_pos = rest_position
	_build_bucket_geometry()


func _build_bucket_geometry() -> void:
	if _procedural_visual != null:
		return

	_procedural_visual = Node3D.new()
	_procedural_visual.name = "ProceduralBucket"
	add_child(_procedural_visual)

	var wood_mat := StandardMaterial3D.new()
	wood_mat.albedo_color = Color(0.55, 0.37, 0.20)
	wood_mat.roughness = 0.72

	var band_mat := StandardMaterial3D.new()
	band_mat.albedo_color = Color(0.24, 0.25, 0.28)
	band_mat.metallic = 0.78
	band_mat.roughness = 0.38

	var r_out: float = inner_radius + wall_thickness

	# Bottom disk visual + collider
	var bottom_mesh := MeshInstance3D.new()
	var bot_cyl := CylinderMesh.new()
	bot_cyl.top_radius = r_out
	bot_cyl.bottom_radius = r_out * 0.92
	bot_cyl.height = wall_thickness
	bottom_mesh.mesh = bot_cyl
	bottom_mesh.material_override = wood_mat
	bottom_mesh.position = Vector3(0.0, -wall_thickness * 0.5, 0.0)
	_procedural_visual.add_child(bottom_mesh)

	var bottom_col := CollisionShape3D.new()
	var bot_shape := CylinderShape3D.new()
	bot_shape.radius = r_out
	bot_shape.height = wall_thickness
	bottom_col.shape = bot_shape
	bottom_col.position = bottom_mesh.position
	add_child(bottom_col)

	# 12 wooden staves forming an open-top hollow cylinder
	var stave_count: int = 12
	var stave_width: float = (TAU * r_out / float(stave_count)) * 1.06
	for i in range(stave_count):
		var ang: float = float(i) * (TAU / float(stave_count))
		var r_mid: float = inner_radius + wall_thickness * 0.5
		var pos := Vector3(cos(ang) * r_mid, bucket_height * 0.5, sin(ang) * r_mid)

		var stave := MeshInstance3D.new()
		var s_box := BoxMesh.new()
		s_box.size = Vector3(wall_thickness, bucket_height, stave_width)
		stave.mesh = s_box
		stave.material_override = wood_mat
		stave.position = pos
		stave.rotation = Vector3(0.0, -ang, 0.0)
		_procedural_visual.add_child(stave)

		var stave_col := CollisionShape3D.new()
		var c_box := BoxShape3D.new()
		c_box.size = s_box.size
		stave_col.shape = c_box
		stave_col.position = pos
		stave_col.rotation = Vector3(0.0, -ang, 0.0)
		add_child(stave_col)

	# Iron hoops
	for h_frac in [0.22, 0.78]:
		var hoop := MeshInstance3D.new()
		var t_mesh := TorusMesh.new()
		t_mesh.inner_radius = r_out - 0.01
		t_mesh.outer_radius = r_out + 0.025
		hoop.mesh = t_mesh
		hoop.material_override = band_mat
		hoop.position = Vector3(0.0, bucket_height * h_frac, 0.0)
		_procedural_visual.add_child(hoop)


func attach_external_mesh(mesh_root: Node3D) -> void:
	if mesh_root == null:
		return
	if _external_visual != null and is_instance_valid(_external_visual):
		_external_visual.queue_free()
	_external_visual = mesh_root
	add_child(_external_visual)
	if _procedural_visual != null:
		_procedural_visual.visible = false


func _unhandled_key_input(event: InputEvent) -> void:
	if not (event is InputEventKey):
		return
	var key_event := event as InputEventKey
	if not key_event.pressed or key_event.echo:
		return

	match key_event.keycode:
		KEY_Q:
			move_under_waterfall()
		KEY_E:
			toggle_carry_or_place()
		KEY_R:
			toggle_pour()


func move_under_waterfall() -> void:
	current_mode = BucketMode.UNDER_WATERFALL
	_target_pos = waterfall_catch_position
	_target_tilt_x = 0.0


func toggle_carry_or_place() -> void:
	if current_mode == BucketMode.CARRY_OVER_TROUGH or current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.RESTING_BY_TROUGH
		_target_pos = rest_position
		_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		_target_pos = carry_over_trough_position
		_target_tilt_x = 0.0


func toggle_pour() -> void:
	if current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		_target_pos = carry_over_trough_position
		_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.POURING_INTO_TROUGH
		_target_pos = carry_over_trough_position
		_target_tilt_x = pour_tilt_rad


func _physics_process(delta: float) -> void:
	if delta <= 0.0:
		return

	var next_pos: Vector3 = global_position.lerp(_target_pos, clampf(delta * move_lerp_speed, 0.0, 1.0))
	var next_tilt: float = lerpf(_current_tilt_x, _target_tilt_x, clampf(delta * tilt_lerp_speed, 0.0, 1.0))

	_linear_vel = (next_pos - _prev_pos) / delta
	var omega_x: float = (next_tilt - _prev_tilt_x) / delta
	_angular_vel = Vector3(omega_x, 0.0, 0.0)

	_prev_pos = next_pos
	_prev_tilt_x = next_tilt
	_current_tilt_x = next_tilt

	global_position = next_pos
	rotation = Vector3(_current_tilt_x, 0.0, 0.0)


func is_pouring() -> bool:
	return current_mode == BucketMode.POURING_INTO_TROUGH and absf(_current_tilt_x) > 1.2


func is_catching() -> bool:
	return current_mode == BucketMode.UNDER_WATERFALL and global_position.distance_to(waterfall_catch_position) < 0.35


func get_bucket_state() -> Dictionary:
	var up_axis: Vector3 = global_transform.basis.y.normalized()
	return {
		"position": global_position,
		"velocity": _linear_vel,
		"up_axis": up_axis,
		"angular_velocity": _angular_vel,
		"inner_radius": inner_radius,
		"wall_thickness": wall_thickness,
		"height": bucket_height,
		"enabled": true,
		"is_pouring": is_pouring(),
		"is_catching": is_catching()
	}


func get_state_label() -> String:
	match current_mode:
		BucketMode.UNDER_WATERFALL:
			return "瀑布下接水 (Q)"
		BucketMode.CARRY_OVER_TROUGH:
			return "提桶悬于石槽上方 (E)"
		BucketMode.POURING_INTO_TROUGH:
			return "倾斜倒水中 (R)"
		_:
			return "石槽旁待命 (E/Q/R)"
