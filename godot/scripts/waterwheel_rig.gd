class_name WaterwheelRig
extends Node3D

@export var wheel_center_local: Vector3 = Vector3.ZERO
@export var hub_radius: float = 0.32
@export var blade_inner_radius: float = 0.30
@export var blade_outer_radius: float = 1.55
@export var wheel_width: float = 1.10
@export var blade_thickness: float = 0.09
@export var blade_count: int = 8
@export var wheel_mass_kg: float = 42.0
@export var wheel_inertia_kg_m2: float = 18.0
@export var gear_damping_nm_s: float = 6.5
@export var bearing_friction_nm: float = 0.45
@export var millstone_load_torque_nm: float = 0.0
@export var max_angular_speed_rad_s: float = 12.0
@export var shaft_locked: bool = false
@export var stream_connected: bool = true

var axle_anchor: StaticBody3D = null
var wheel_body: RigidBody3D = null
var hinge_joint: HingeJoint3D = null
var _procedural_visual_root: Node3D = null
var _external_visual_root: Node3D = null

var _last_torque_nm: float = 0.0
var _last_reaction_torque_nm: float = 0.0
var _last_dt: float = 1.0 / 60.0
var _step_fluid_impulse_z: float = 0.0
var _received_fluid_impulse_this_step: bool = false
var _total_revolutions: float = 0.0
var _smoothed_power_w: float = 0.0
var _signed_work_j: float = 0.0
var _signed_load_work_j: float = 0.0
var _initial_ke_j: float = 0.0


func _ready() -> void:
	_build_physics_rig()
	reset_work_counters()


func _build_physics_rig() -> void:
	if wheel_body != null:
		return

	# Static axle frame anchored to the ground/riverbank
	axle_anchor = StaticBody3D.new()
	axle_anchor.name = "AxleAnchor"
	add_child(axle_anchor)

	var frame_mat := StandardMaterial3D.new()
	frame_mat.albedo_color = Color(0.28, 0.22, 0.17)
	frame_mat.roughness = 0.85

	for side: float in [-1.0, 1.0]:
		var post_mesh := MeshInstance3D.new()
		var box := BoxMesh.new()
		box.size = Vector3(0.22, 2.55, 0.22)
		post_mesh.mesh = box
		post_mesh.material_override = frame_mat
		post_mesh.position = Vector3(0.0, -1.05, side * (wheel_width * 0.5 + 0.22))
		axle_anchor.add_child(post_mesh)

		var post_col := CollisionShape3D.new()
		var col_box := BoxShape3D.new()
		col_box.size = box.size
		post_col.shape = col_box
		post_col.position = post_mesh.position
		axle_anchor.add_child(post_col)

	# Dynamic Jolt RigidBody3D wheel driven strictly by real incoming fluid impulses
	wheel_body = RigidBody3D.new()
	wheel_body.name = "WaterwheelBody"
	wheel_body.mass = maxf(wheel_mass_kg, 0.1)
	wheel_body.gravity_scale = 0.0
	wheel_body.angular_damp = 0.15
	wheel_body.linear_damp = 5.0
	wheel_body.axis_lock_linear_x = true
	wheel_body.axis_lock_linear_y = true
	wheel_body.axis_lock_linear_z = true
	wheel_body.axis_lock_angular_x = true
	wheel_body.axis_lock_angular_y = true
	wheel_body.axis_lock_angular_z = false
	wheel_body.freeze_mode = RigidBody3D.FREEZE_MODE_STATIC
	wheel_body.freeze = shaft_locked
	wheel_body.can_sleep = false
	add_child(wheel_body)

	# Hub collider
	var hub_col := CollisionShape3D.new()
	var hub_cyl := CylinderShape3D.new()
	hub_cyl.radius = hub_radius
	hub_cyl.height = wheel_width
	hub_col.shape = hub_cyl
	hub_col.rotation_degrees = Vector3(90.0, 0.0, 0.0)
	wheel_body.add_child(hub_col)

	# Procedural visual fallback container (replaced if waterwheel.glb is loaded)
	_procedural_visual_root = Node3D.new()
	_procedural_visual_root.name = "ProceduralVisual"
	wheel_body.add_child(_procedural_visual_root)

	var wood_mat := StandardMaterial3D.new()
	wood_mat.albedo_color = Color(0.46, 0.30, 0.16)
	wood_mat.roughness = 0.78

	var iron_mat := StandardMaterial3D.new()
	iron_mat.albedo_color = Color(0.22, 0.24, 0.26)
	iron_mat.metallic = 0.72
	iron_mat.roughness = 0.42

	var hub_mesh := MeshInstance3D.new()
	var hub_prim := CylinderMesh.new()
	hub_prim.top_radius = hub_radius
	hub_prim.bottom_radius = hub_radius
	hub_prim.height = wheel_width + 0.25
	hub_mesh.mesh = hub_prim
	hub_mesh.material_override = iron_mat
	hub_mesh.rotation_degrees = Vector3(90.0, 0.0, 0.0)
	_procedural_visual_root.add_child(hub_mesh)

	# Side rim rings connecting the paddles
	var rim_radius: float = (blade_inner_radius + blade_outer_radius) * 0.56
	for side: float in [-1.0, 1.0]:
		var rim_mesh := MeshInstance3D.new()
		var torus := TorusMesh.new()
		torus.inner_radius = maxf(rim_radius - 0.06, 0.02)
		torus.outer_radius = rim_radius + 0.06
		rim_mesh.mesh = torus
		rim_mesh.material_override = wood_mat
		rim_mesh.rotation_degrees = Vector3(90.0, 0.0, 0.0)
		rim_mesh.position = Vector3(0.0, 0.0, side * (wheel_width * 0.44))
		_procedural_visual_root.add_child(rim_mesh)

	# Real solid wooden paddles (Jolt BoxShape3D colliders + visual meshes)
	var blade_len: float = maxf(blade_outer_radius - blade_inner_radius, 0.05)
	var blade_mid_r: float = 0.5 * (blade_inner_radius + blade_outer_radius)
	var safe_blade_count: int = maxi(blade_count, 1)

	for i: int in range(safe_blade_count):
		var theta: float = float(i) * (TAU / float(safe_blade_count))
		var dir_xy := Vector3(cos(theta), sin(theta), 0.0)
		var blade_pos: Vector3 = dir_xy * blade_mid_r

		var blade_col := CollisionShape3D.new()
		blade_col.name = "PaddleCollider_%d" % i
		var b_shape := BoxShape3D.new()
		b_shape.size = Vector3(blade_len, blade_thickness, wheel_width)
		blade_col.shape = b_shape
		blade_col.position = blade_pos
		blade_col.rotation = Vector3(0.0, 0.0, theta)
		wheel_body.add_child(blade_col)

		var blade_mesh := MeshInstance3D.new()
		blade_mesh.name = "PaddleMesh_%d" % i
		var b_prim := BoxMesh.new()
		b_prim.size = Vector3(blade_len, blade_thickness, wheel_width)
		blade_mesh.mesh = b_prim
		blade_mesh.material_override = wood_mat
		blade_mesh.position = blade_pos
		blade_mesh.rotation = Vector3(0.0, 0.0, theta)
		_procedural_visual_root.add_child(blade_mesh)

	# HingeJoint3D constraining wheel_body to rotate around Z axis relative to axle_anchor
	hinge_joint = HingeJoint3D.new()
	hinge_joint.name = "WaterwheelHinge"
	hinge_joint.node_a = axle_anchor.get_path()
	hinge_joint.node_b = wheel_body.get_path()
	hinge_joint.set_flag(HingeJoint3D.FLAG_USE_LIMIT, false)
	hinge_joint.set_flag(HingeJoint3D.FLAG_ENABLE_MOTOR, false)
	add_child(hinge_joint)


func attach_external_mesh(mesh_root: Node3D) -> void:
	if wheel_body == null or mesh_root == null:
		return
	if _external_visual_root != null and is_instance_valid(_external_visual_root):
		_external_visual_root.queue_free()
	_external_visual_root = mesh_root
	wheel_body.add_child(_external_visual_root)
	if _procedural_visual_root != null:
		_procedural_visual_root.visible = false


func set_shaft_locked(locked: bool) -> void:
	shaft_locked = locked
	if wheel_body != null:
		wheel_body.axis_lock_angular_z = false
		wheel_body.freeze = shaft_locked
		if shaft_locked:
			wheel_body.angular_velocity = Vector3.ZERO
			_smoothed_power_w = 0.0
		else:
			wheel_body.sleeping = false


func set_millstone_load(load_nm: float) -> void:
	millstone_load_torque_nm = maxf(load_nm, 0.0)


func set_stream_connected(connected: bool) -> void:
	stream_connected = connected
	if not stream_connected:
		_last_torque_nm = 0.0
		_last_reaction_torque_nm = 0.0
		_step_fluid_impulse_z = 0.0
		_received_fluid_impulse_this_step = false


func reset_work_counters() -> void:
	_signed_work_j = 0.0
	_signed_load_work_j = 0.0
	_initial_ke_j = get_rotational_energy_j()


func _effective_inertia() -> float:
	if wheel_inertia_kg_m2 > 1e-4:
		return wheel_inertia_kg_m2
	var r_eff: float = 0.5 * (blade_inner_radius + blade_outer_radius)
	return maxf(0.5 * wheel_mass_kg * r_eff * r_eff, 0.1)


func _physics_process(delta: float) -> void:
	if wheel_body == null or delta <= 0.0:
		return

	_last_dt = delta

	# Resolve torque derived strictly from real fluid impulses received this step.
	if not stream_connected:
		_last_torque_nm = 0.0
		_last_reaction_torque_nm = 0.0
	elif _received_fluid_impulse_this_step:
		_last_torque_nm = _step_fluid_impulse_z / delta
	else:
		_last_torque_nm = 0.0
		_last_reaction_torque_nm = 0.0

	_step_fluid_impulse_z = 0.0
	_received_fluid_impulse_this_step = false

	# Locked shaft invariant: strictly zero angular velocity, zero power, zero work.
	if shaft_locked:
		wheel_body.angular_velocity = Vector3.ZERO
		_smoothed_power_w = 0.0
		return

	var omega: float = wheel_body.angular_velocity.z

	# Apply real gear-load viscous resistance, bearing friction, and millstone load.
	# Never injects driving spin; only resists existing motion.
	if absf(omega) > 1e-4:
		var damping_torque: float = -gear_damping_nm_s * omega
		var friction_torque: float = -signf(omega) * bearing_friction_nm
		var load_torque: float = -signf(omega) * maxf(millstone_load_torque_nm, 0.0)
		var resist_torque: float = damping_torque + friction_torque + load_torque
		var max_stop_torque: float = absf(omega) * _effective_inertia() / delta
		if absf(_last_torque_nm) <= 1e-5 and absf(resist_torque) >= max_stop_torque:
			wheel_body.angular_velocity = Vector3.ZERO
			omega = 0.0
		else:
			wheel_body.apply_torque(Vector3(0.0, 0.0, resist_torque))
	elif absf(_last_torque_nm) <= 1e-5:
		wheel_body.angular_velocity = Vector3.ZERO
		omega = 0.0

	# Safety clamp on runaway angular speed
	if absf(omega) > max_angular_speed_rad_s:
		wheel_body.angular_velocity = Vector3(0.0, 0.0, signf(omega) * max_angular_speed_rad_s)
		omega = wheel_body.angular_velocity.z

	_total_revolutions += absf(omega) * delta / TAU

	# Signed mechanical work accounting: sum(tau * omega * dt)
	if absf(omega) > 1e-6:
		_signed_work_j += _last_torque_nm * omega * delta
		if millstone_load_torque_nm > 0.0:
			_signed_load_work_j += (signf(omega) * millstone_load_torque_nm) * omega * delta

	var instant_power: float = maxf(_last_torque_nm * omega, 0.0) if stream_connected else 0.0
	if absf(omega) <= 1e-5 or not stream_connected:
		_smoothed_power_w = 0.0
	else:
		_smoothed_power_w = lerpf(_smoothed_power_w, instant_power, clampf(delta * 6.0, 0.0, 1.0))


## Apply a real linear fluid impulse `impulse_ns` (N*s) at `contact_world`.
## Returns the equal-and-opposite reaction impulse `-impulse_ns` imparted back to the fluid.
## Ignored completely when `stream_connected == false`.
func apply_fluid_impulse(contact_world: Vector3, impulse_ns: Vector3) -> Vector3:
	if wheel_body == null or not stream_connected:
		return Vector3.ZERO
	if not impulse_ns.is_finite() or impulse_ns.length_squared() <= 1e-12:
		return Vector3.ZERO

	var lever_arm: Vector3 = contact_world - get_wheel_center()
	var angular_impulse: Vector3 = lever_arm.cross(impulse_ns)
	var tau_imp_z: float = clampf(angular_impulse.z, -600.0 * _last_dt, 600.0 * _last_dt)

	_step_fluid_impulse_z += tau_imp_z
	_received_fluid_impulse_this_step = true

	if shaft_locked:
		wheel_body.angular_velocity = Vector3.ZERO
		_last_torque_nm = tau_imp_z / maxf(_last_dt, 1e-4)
		_last_reaction_torque_nm = -_last_torque_nm
		return -impulse_ns

	if absf(tau_imp_z) > 1e-7:
		wheel_body.apply_torque_impulse(Vector3(0.0, 0.0, tau_imp_z))

	return -impulse_ns


## Backward-compatible torque-impulse entry point used by FluidMPMController.
## Strictly respects `stream_connected` and `shaft_locked` with zero fake spin.
func apply_fluid_torque_impulse(torque_nm: float, dt: float) -> void:
	if wheel_body == null or dt <= 0.0 or not stream_connected:
		_last_torque_nm = 0.0
		return
	var clamped_torque: float = clampf(torque_nm, -600.0, 600.0)
	_last_torque_nm = clamped_torque
	_step_fluid_impulse_z += clamped_torque * dt
	_received_fluid_impulse_this_step = true

	if shaft_locked:
		wheel_body.angular_velocity = Vector3.ZERO
		_last_reaction_torque_nm = -clamped_torque
		return

	if absf(clamped_torque) > 1e-5:
		wheel_body.apply_torque_impulse(Vector3(0.0, 0.0, clamped_torque * dt))


## Exact rigid-body blade surface velocity `v_body + omega x r` at `world_point` for MPM readback.
func get_blade_surface_velocity(world_point: Vector3) -> Vector3:
	if wheel_body == null:
		return Vector3.ZERO
	var v_body: Vector3 = wheel_body.linear_velocity
	var omega_vec: Vector3 = wheel_body.angular_velocity
	var r: Vector3 = world_point - get_wheel_center()
	return v_body + omega_vec.cross(r)


## Returns world-space sample points, lever arms, normals, and surface velocities for all blades.
func get_blade_sample_points() -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	if wheel_body == null:
		return result
	var safe_blade_count: int = maxi(blade_count, 1)
	var blade_mid_r: float = 0.5 * (blade_inner_radius + blade_outer_radius)
	var center: Vector3 = get_wheel_center()
	var xform: Transform3D = wheel_body.global_transform

	for i: int in range(safe_blade_count):
		var theta: float = float(i) * (TAU / float(safe_blade_count))
		var local_pos := Vector3(cos(theta) * blade_mid_r, sin(theta) * blade_mid_r, 0.0)
		var local_normal := Vector3(-sin(theta), cos(theta), 0.0)
		var world_pt: Vector3 = xform * local_pos
		var lever_r: Vector3 = world_pt - center
		var normal_world: Vector3 = (xform.basis * local_normal).normalized()
		result.append({
			"blade_index": i,
			"world_point": world_pt,
			"lever_arm_r": lever_r,
			"normal_world": normal_world,
			"surface_velocity": get_blade_surface_velocity(world_pt)
		})
	return result


func get_angular_velocity_rad_s() -> float:
	if wheel_body == null or shaft_locked:
		return 0.0
	return wheel_body.angular_velocity.z


func get_wheel_angle_rad() -> float:
	if wheel_body == null:
		return 0.0
	return wheel_body.rotation.z


func get_total_revolutions() -> float:
	return _total_revolutions


func get_power_watts() -> float:
	if shaft_locked or not stream_connected:
		return 0.0
	return _smoothed_power_w


func get_last_torque_nm() -> float:
	return _last_torque_nm


func get_reaction_torque_nm() -> float:
	return _last_reaction_torque_nm if shaft_locked else 0.0


func get_rotational_energy_j() -> float:
	var omega: float = get_angular_velocity_rad_s()
	return 0.5 * _effective_inertia() * omega * omega


func get_signed_work_j() -> float:
	return _signed_work_j


func get_net_extracted_work_j() -> float:
	var delta_ke: float = get_rotational_energy_j() - _initial_ke_j
	return _signed_load_work_j - delta_ke


func get_wheel_center() -> Vector3:
	if wheel_body != null:
		return wheel_body.global_position
	return global_position


func get_blade_dims() -> Dictionary:
	return {
		"blade_count": blade_count,
		"blade_half_thick": blade_thickness * 0.5,
		"blade_inner_r": blade_inner_radius,
		"blade_outer_r": blade_outer_radius,
		"wheel_half_width": wheel_width * 0.5,
		"hub_radius": hub_radius
	}


func get_telemetry() -> Dictionary:
	return {
		"omega_rad_s": get_angular_velocity_rad_s(),
		"angle_rad": get_wheel_angle_rad(),
		"total_revolutions": _total_revolutions,
		"last_torque_nm": _last_torque_nm,
		"reaction_torque_nm": get_reaction_torque_nm(),
		"power_watts": get_power_watts(),
		"rotational_energy_j": get_rotational_energy_j(),
		"signed_work_j": _signed_work_j,
		"signed_load_work_j": _signed_load_work_j,
		"net_extracted_work_j": get_net_extracted_work_j(),
		"shaft_locked": shaft_locked,
		"stream_connected": stream_connected,
		"millstone_load_torque_nm": millstone_load_torque_nm,
		"blade_count": blade_count
	}
