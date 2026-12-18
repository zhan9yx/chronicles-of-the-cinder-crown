class_name BucketController
extends AnimatableBody3D

## M2 Wave 209A Bucket Controller with real opening pose, gravity-lowest rim spill lip,
## zero-fake-fill enforcement, dynamic mass & arm load torque, liquid UID, and
## authoritative ledger receipt exposure for HUD parity.

enum BucketMode {
	RESTING_BY_TROUGH,
	UNDER_WATERFALL,
	CARRY_OVER_TROUGH,
	POURING_INTO_TROUGH
}

enum ContainerState {
	EMPTY,
	CONTACT,
	CARRYING,
	POURING,
	DRAINED
}

const GRAVITY_M_S2: float = 9.81
const INVERTED_NORMAL_Y_THRESHOLD: float = -0.1

@export var store_id: String = "bucket"
@export var inner_radius: float = 0.36
@export var wall_thickness: float = 0.06
@export var bucket_height: float = 0.62
@export var dry_mass_kg: float = 2.4
@export var arm_lever_m: float = 0.65
@export var capacity_liters: float = 28.0
@export var lid_closed: bool = false
@export var breach_area_m2: float = 0.0
@export var move_lerp_speed: float = 6.5
@export var tilt_lerp_speed: float = 5.5

@export var rest_position: Vector3 = Vector3(2.40, 1.38, 1.48)
@export var waterfall_catch_position: Vector3 = Vector3(-0.42, 0.92, 0.0)
@export var carry_over_trough_position: Vector3 = Vector3(2.35, 1.72, 0.98)
@export var pour_tilt_rad: float = -2.02

var current_mode: BucketMode = BucketMode.RESTING_BY_TROUGH
var container_state: ContainerState = ContainerState.EMPTY

var _target_pos: Vector3 = Vector3.ZERO
var _target_tilt_x: float = 0.0
var _current_tilt_x: float = 0.0
var _manual_pose_override: bool = false

var _prev_pos: Vector3 = Vector3.ZERO
var _linear_vel: Vector3 = Vector3.ZERO
var _angular_vel: Vector3 = Vector3.ZERO
var _prev_tilt_x: float = 0.0

var _procedural_visual: Node3D = null
var _external_visual: Node3D = null
var _fluid_interaction: Node = null

var _liquid_kind: String = "water"
var _liquid_mass_mg: int = 0
var _capacity_mg: int = 28000000
var _liquid_uid: int = 0
var _last_receipt: Dictionary = {}


func _ready() -> void:
	_capacity_mg = maxi(int(round(capacity_liters * 1000000.0)), 1)
	if not _manual_pose_override:
		_target_pos = rest_position
		global_position = rest_position
		_prev_pos = rest_position
	if get_rid().is_valid():
		PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
	sync_to_physics = true
	_init_empty_receipt()
	_build_bucket_geometry()


func _init_empty_receipt() -> void:
	_last_receipt = {
		"container_id": store_id,
		"store_id": store_id,
		"state": get_container_state_name(),
		"liquid_kind": _liquid_kind,
		"liquid_uid": _liquid_uid,
		"liquid_mass_mg": _liquid_mass_mg,
		"capacity_mg": _capacity_mg,
		"volume_l": get_volume_liters(),
		"dry_mass_kg": dry_mass_kg,
		"liquid_mass_kg": float(_liquid_mass_mg) * 1.0e-6,
		"total_mass_kg": get_total_mass_kg(),
		"arm_load_force_n": get_arm_load_force_n(),
		"arm_load_torque_nm": get_arm_load_torque_nm(),
		"inflow_mg": 0,
		"outflow_to_receivers_mg": 0,
		"ground_spill_mg": 0,
		"receiver_deltas_mg": {},
		"crossings": [],
		"conservation_error_mg": 0,
		"lid_closed": lid_closed,
		"breach_area_m2": breach_area_m2,
	}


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
	for i: int in range(stave_count):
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
	for h_frac: float in [0.22, 0.78]:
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


func bind_fluid_interaction(interaction: Node) -> void:
	_fluid_interaction = interaction


func set_lid_closed(closed: bool) -> void:
	lid_closed = closed
	_last_receipt["lid_closed"] = lid_closed


func set_breach_area_m2(area_m2: float) -> void:
	breach_area_m2 = maxf(area_m2, 0.0)
	_last_receipt["breach_area_m2"] = breach_area_m2


func set_pose_immediate(pos: Vector3, euler_rot: Vector3 = Vector3.ZERO, lin_vel: Vector3 = Vector3.ZERO, ang_vel: Vector3 = Vector3.ZERO) -> void:
	_manual_pose_override = true
	var was_synced: bool = sync_to_physics
	if was_synced:
		sync_to_physics = false
	if is_inside_tree():
		global_position = pos
	else:
		position = pos
	rotation = euler_rot
	if is_inside_tree() and get_rid().is_valid():
		PhysicsServer3D.body_set_state(get_rid(), PhysicsServer3D.BODY_STATE_TRANSFORM, global_transform)
	if was_synced:
		sync_to_physics = true
	_target_pos = pos
	_target_tilt_x = euler_rot.x
	_current_tilt_x = euler_rot.x
	_prev_pos = pos
	_prev_tilt_x = euler_rot.x
	_linear_vel = lin_vel
	_angular_vel = ang_vel


func release_manual_pose_override() -> void:
	_manual_pose_override = false


func _unhandled_key_input(event: InputEvent) -> void:
	if not (event is InputEventKey):
		return
	var key_event: InputEventKey = event as InputEventKey
	if not key_event.pressed or key_event.echo:
		return

	match key_event.keycode:
		KEY_Q:
			press_fill_action()
		KEY_E:
			toggle_carry_or_place()
		KEY_R:
			press_pour_action()


## Zero-fake-fill action trigger: requests a physical dip/fill pose or steps through
## FluidInteraction if bound. NEVER adds water directly; if moved away from stream,
## inverted, or lid-closed, adds strictly 0.0 L.
func press_fill_action(dt_s: float = 0.0) -> Dictionary:
	if not _manual_pose_override:
		move_under_waterfall()
	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket") and dt_s > 0.0:
		var receipt: Dictionary = _fluid_interaction.call("step_bucket", self, dt_s) as Dictionary
		return receipt
	return get_ledger_receipt()


func press_pour_action(dt_s: float = 0.0) -> Dictionary:
	if not _manual_pose_override:
		toggle_pour()
	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket") and dt_s > 0.0:
		var receipt: Dictionary = _fluid_interaction.call("step_bucket", self, dt_s) as Dictionary
		return receipt
	return get_ledger_receipt()


func move_under_waterfall() -> void:
	current_mode = BucketMode.UNDER_WATERFALL
	if not _manual_pose_override:
		_target_pos = waterfall_catch_position
		_target_tilt_x = 0.0


func toggle_carry_or_place() -> void:
	if current_mode == BucketMode.CARRY_OVER_TROUGH or current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.RESTING_BY_TROUGH
		if not _manual_pose_override:
			_target_pos = rest_position
			_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = 0.0


func toggle_pour() -> void:
	if current_mode == BucketMode.POURING_INTO_TROUGH:
		current_mode = BucketMode.CARRY_OVER_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = 0.0
	else:
		current_mode = BucketMode.POURING_INTO_TROUGH
		if not _manual_pose_override:
			_target_pos = carry_over_trough_position
			_target_tilt_x = pour_tilt_rad


func _physics_process(delta: float) -> void:
	if delta <= 0.0:
		return

	if not _manual_pose_override:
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

	if _fluid_interaction != null and _fluid_interaction.has_method("step_bucket"):
		_fluid_interaction.call("step_bucket", self, delta)


func get_rim_center_world() -> Vector3:
	return global_transform * Vector3(0.0, bucket_height, 0.0)


func get_rim_normal_world() -> Vector3:
	var n: Vector3 = global_transform.basis.y
	if n.length_squared() < 1.0e-12:
		return Vector3.UP
	return n.normalized()


func get_lowest_spill_point_world() -> Vector3:
	var rim_center: Vector3 = get_rim_center_world()
	var n: Vector3 = get_rim_normal_world()
	var down: Vector3 = Vector3.DOWN
	var proj: Vector3 = down - n * down.dot(n)
	var dir: Vector3 = Vector3.RIGHT
	if proj.length_squared() > 1.0e-12:
		dir = proj.normalized()
	else:
		var fallback: Vector3 = global_transform.basis.x
		var tangent: Vector3 = fallback - n * fallback.dot(n)
		dir = tangent.normalized() if tangent.length_squared() > 1.0e-12 else Vector3.RIGHT
	return rim_center + dir * inner_radius


func get_breach_point_world() -> Vector3:
	return global_position


func get_point_velocity(world_point: Vector3) -> Vector3:
	var r: Vector3 = world_point - global_position
	return _linear_vel + _angular_vel.cross(r)


func apply_ledger_receipt(receipt: Dictionary) -> void:
	if receipt.is_empty():
		return
	_last_receipt = receipt.duplicate(true)
	_liquid_mass_mg = int(receipt.get("liquid_mass_mg", _liquid_mass_mg))
	_capacity_mg = maxi(int(receipt.get("capacity_mg", _capacity_mg)), 1)
	_liquid_kind = str(receipt.get("liquid_kind", _liquid_kind))
	_liquid_uid = int(receipt.get("liquid_uid", _liquid_uid))
	var state_str: String = str(receipt.get("state", "empty"))
	container_state = _parse_state_string(state_str)


func get_ledger_receipt() -> Dictionary:
	return _last_receipt.duplicate(true)


func get_container_state_name() -> String:
	match container_state:
		ContainerState.CONTACT:
			return "contact"
		ContainerState.CARRYING:
			return "carrying"
		ContainerState.POURING:
			return "pouring"
		ContainerState.DRAINED:
			return "drained"
		_:
			return "empty"


func _parse_state_string(state_str: String) -> ContainerState:
	match state_str.to_lower():
		"contact":
			return ContainerState.CONTACT
		"carrying":
			return ContainerState.CARRYING
		"pouring":
			return ContainerState.POURING
		"drained":
			return ContainerState.DRAINED
		_:
			return ContainerState.EMPTY


func get_liquid_mass_mg() -> int:
	return _liquid_mass_mg


func get_liquid_mass_kg() -> float:
	return float(_liquid_mass_mg) * 1.0e-6


func get_total_mass_kg() -> float:
	return maxf(dry_mass_kg, 0.05) + get_liquid_mass_kg()


func get_arm_load_force_n() -> float:
	return get_total_mass_kg() * GRAVITY_M_S2


func get_arm_load_torque_nm() -> float:
	return get_arm_load_force_n() * maxf(arm_lever_m, 0.0)


func get_liquid_uid() -> int:
	return _liquid_uid


func get_volume_liters() -> float:
	return float(_liquid_mass_mg) / (_density_for_kind(_liquid_kind) * 1000.0)


func _density_for_kind(kind: String) -> float:
	match kind.to_lower():
		"oil":
			return 850.0
		"brine", "dye":
			return 1120.0
		"molten", "magma", "lava":
			return 2600.0
		_:
			return 1000.0


func is_pouring() -> bool:
	if container_state == ContainerState.POURING:
		return true
	return not lid_closed and _liquid_mass_mg > 0 and get_rim_normal_world().y < 0.65


func is_catching() -> bool:
	if container_state == ContainerState.CONTACT:
		return true
	if lid_closed or get_rim_normal_world().y < INVERTED_NORMAL_Y_THRESHOLD:
		return false
	return current_mode == BucketMode.UNDER_WATERFALL and global_position.distance_to(waterfall_catch_position) < 0.35


func get_bucket_state() -> Dictionary:
	var up_axis: Vector3 = get_rim_normal_world()
	return {
		"store_id": store_id,
		"position": global_position,
		"velocity": _linear_vel,
		"up_axis": up_axis,
		"angular_velocity": _angular_vel,
		"inner_radius": inner_radius,
		"wall_thickness": wall_thickness,
		"height": bucket_height,
		"rim_center": get_rim_center_world(),
		"lowest_spill_point": get_lowest_spill_point_world(),
		"lid_closed": lid_closed,
		"breach_area_m2": breach_area_m2,
		"container_state": get_container_state_name(),
		"liquid_mass_mg": _liquid_mass_mg,
		"liquid_uid": _liquid_uid,
		"dry_mass_kg": dry_mass_kg,
		"total_mass_kg": get_total_mass_kg(),
		"arm_load_torque_nm": get_arm_load_torque_nm(),
		"enabled": true,
		"is_pouring": is_pouring(),
		"is_catching": is_catching(),
	}


func get_state_label() -> String:
	match container_state:
		ContainerState.CONTACT:
			return "接水接触中 (%.2f L)" % get_volume_liters()
		ContainerState.CARRYING:
			return "提桶携水中 (%.2f L | %.1f kg)" % [get_volume_liters(), get_total_mass_kg()]
		ContainerState.POURING:
			return "倾斜倒水中 (%.2f L)" % get_volume_liters()
		ContainerState.DRAINED:
			return "已倒空 (0.00 L)"
		_:
			return "空桶待命 (0.00 L)"
