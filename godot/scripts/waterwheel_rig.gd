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
@export var gear_damping_nm_s: float = 6.5
@export var bearing_friction_nm: float = 0.45
@export var max_angular_speed_rad_s: float = 12.0

var axle_anchor: StaticBody3D = null
var wheel_body: RigidBody3D = null
var hinge_joint: HingeJoint3D = null
var _procedural_visual_root: Node3D = null
var _external_visual_root: Node3D = null

var _last_torque_nm: float = 0.0
var _total_revolutions: float = 0.0
var _smoothed_power_w: float = 0.0


func _ready() -> void:
	_build_physics_rig()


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

	for side in [-1.0, 1.0]:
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

	# Dynamic Jolt RigidBody3D wheel driven strictly by fluid torque impulses
	wheel_body = RigidBody3D.new()
	wheel_body.name = "WaterwheelBody"
	wheel_body.mass = wheel_mass_kg
	wheel_body.gravity_scale = 0.0
	wheel_body.angular_damp = 0.15
	wheel_body.linear_damp = 5.0
	wheel_body.axis_lock_linear_x = true
	wheel_body.axis_lock_linear_y = true
	wheel_body.axis_lock_linear_z = true
	wheel_body.axis_lock_angular_x = true
	wheel_body.axis_lock_angular_y = true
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

	# Side rim rings connecting the 8 paddles
	var rim_radius: float = (blade_inner_radius + blade_outer_radius) * 0.56
	for side in [-1.0, 1.0]:
		var rim_mesh := MeshInstance3D.new()
		var torus := TorusMesh.new()
		torus.inner_radius = rim_radius - 0.06
		torus.outer_radius = rim_radius + 0.06
		rim_mesh.mesh = torus
		rim_mesh.material_override = wood_mat
		rim_mesh.rotation_degrees = Vector3(90.0, 0.0, 0.0)
		rim_mesh.position = Vector3(0.0, 0.0, side * (wheel_width * 0.44))
		_procedural_visual_root.add_child(rim_mesh)

	# 8 real solid wooden paddles (real Jolt BoxShape3D colliders + visual meshes)
	var blade_len: float = blade_outer_radius - blade_inner_radius
	var blade_mid_r: float = 0.5 * (blade_inner_radius + blade_outer_radius)

	for i in range(blade_count):
		var theta: float = float(i) * (TAU / float(blade_count))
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


func _physics_process(delta: float) -> void:
	if wheel_body == null:
		return

	var omega: float = wheel_body.angular_velocity.z
	# Apply real gear-load viscous resistance and bearing Coulomb friction
	if absf(omega) > 0.001:
		var damping_torque: float = -gear_damping_nm_s * omega
		var friction_torque: float = -signf(omega) * bearing_friction_nm
		wheel_body.apply_torque(Vector3(0.0, 0.0, damping_torque + friction_torque))

	# Safety clamp on runaway angular speed
	if absf(omega) > max_angular_speed_rad_s:
		wheel_body.angular_velocity = Vector3(0.0, 0.0, signf(omega) * max_angular_speed_rad_s)
		omega = wheel_body.angular_velocity.z

	_total_revolutions += absf(omega) * delta / TAU
	var instant_power: float = absf(_last_torque_nm * omega)
	_smoothed_power_w = lerpf(_smoothed_power_w, instant_power, clampf(delta * 6.0, 0.0, 1.0))


func apply_fluid_torque_impulse(torque_nm: float, dt: float) -> void:
	if wheel_body == null or dt <= 0.0:
		return
	var clamped_torque: float = clampf(torque_nm, -600.0, 600.0)
	_last_torque_nm = clamped_torque
	if absf(clamped_torque) > 1e-5:
		wheel_body.apply_torque_impulse(Vector3(0.0, 0.0, clamped_torque * dt))


func get_angular_velocity_rad_s() -> float:
	if wheel_body == null:
		return 0.0
	return wheel_body.angular_velocity.z


func get_wheel_angle_rad() -> float:
	if wheel_body == null:
		return 0.0
	return wheel_body.rotation.z


func get_total_revolutions() -> float:
	return _total_revolutions


func get_power_watts() -> float:
	return _smoothed_power_w


func get_last_torque_nm() -> float:
	return _last_torque_nm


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
