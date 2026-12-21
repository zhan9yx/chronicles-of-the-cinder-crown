class_name WaterwheelRig
extends Node3D

## Physical Jolt waterwheel rig with real sculpted catalog waterwheel hydration
## (`c10_rdw_stream_timber_waterwheel.glb`) cleanly separated into a static
## timber/masonry trestle frame (`axle_anchor`) and a rotating paddle-wheel rotor
## (`wheel_body`), with a detailed sculpted spoked-timber `ArrayMesh` fallback
## (strictly zero BoxMesh/CylinderMesh/TorusMesh primitives).

const DEFAULT_CATALOG_WATERWHEEL_ID: String = "c10_rdw_stream_timber_waterwheel"
const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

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
@export var catalog_entry_id: String = DEFAULT_CATALOG_WATERWHEEL_ID
@export var auto_hydrate_catalog: bool = true

var axle_anchor: StaticBody3D = null
var wheel_body: RigidBody3D = null
var hinge_joint: HingeJoint3D = null
var _frame_visual_root: Node3D = null
var _external_frame_root: Node3D = null
var _procedural_visual_root: Node3D = null
var _external_visual_root: Node3D = null

var _visual_mode: String = "uninitialized"
var _catalog_rotor_verts: int = 0
var _catalog_hydrated_id: String = ""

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
	if auto_hydrate_catalog:
		hydrate_catalog_visual(null)
	reset_work_counters()


func _build_physics_rig() -> void:
	if wheel_body != null:
		return

	# Static axle frame anchored to the ground/riverbank
	axle_anchor = StaticBody3D.new()
	axle_anchor.name = "AxleAnchor"
	add_child(axle_anchor)

	var frame_half_z: float = wheel_width * 0.5 + 0.22
	for side: float in [-1.0, 1.0]:
		var post_col := CollisionShape3D.new()
		post_col.name = "TrestlePostCol_%s" % ("S" if side > 0.0 else "N")
		var col_box := BoxShape3D.new()
		col_box.size = Vector3(0.32, 2.55, 0.26)
		post_col.shape = col_box
		post_col.position = Vector3(0.0, -1.05, side * frame_half_z)
		axle_anchor.add_child(post_col)

	# Sculpted static timber A-frame trestle + stepped stone piers + iron journal bearings
	_frame_visual_root = _build_sculpted_timber_trestle_frame()
	axle_anchor.add_child(_frame_visual_root)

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
	hub_col.name = "HubCollider"
	var hub_cyl := CylinderShape3D.new()
	hub_cyl.radius = hub_radius
	hub_cyl.height = wheel_width
	hub_col.shape = hub_cyl
	hub_col.rotation_degrees = Vector3(90.0, 0.0, 0.0)
	wheel_body.add_child(hub_col)

	# Real solid wooden paddles (Jolt BoxShape3D colliders aligned to physical sampling)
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

	# Detailed sculpted spoked-timber paddle wheel ArrayMesh fallback (zero BoxMesh primitives!)
	_procedural_visual_root = _build_sculpted_spoked_wheel_visual()
	wheel_body.add_child(_procedural_visual_root)
	_visual_mode = "sculpted_timber_arraymesh"

	# HingeJoint3D constraining wheel_body to rotate around Z axis relative to axle_anchor
	hinge_joint = HingeJoint3D.new()
	hinge_joint.name = "WaterwheelHinge"
	hinge_joint.node_a = axle_anchor.get_path()
	hinge_joint.node_b = wheel_body.get_path()
	hinge_joint.set_flag(HingeJoint3D.FLAG_USE_LIMIT, false)
	hinge_joint.set_flag(HingeJoint3D.FLAG_ENABLE_MOTOR, false)
	add_child(hinge_joint)


## Hydrate the real sculpted catalog waterwheel (`c10_rdw_stream_timber_waterwheel.glb`)
## and cleanly separate the rotating paddle wheel onto `wheel_body` while keeping
## the static timber trestle frame anchored on `axle_anchor`.
func hydrate_catalog_visual(hydrator: SeedAssetHydrator = null) -> Dictionary:
	_build_physics_rig()
	var target_id: String = catalog_entry_id.strip_edges()
	if target_id.is_empty():
		target_id = DEFAULT_CATALOG_WATERWHEEL_ID

	var glb_path: String = "res://assets/catalog/%s.glb" % target_id
	if not _catalog_file_exists(glb_path):
		return {
			"ok": false,
			"mode": _visual_mode,
			"entry_id": target_id,
			"reason": "catalog_glb_not_present",
		}

	var eff_hydrator: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	var hres: Dictionary = eff_hydrator.hydrate_asset(
		target_id,
		null,
		Transform3D.IDENTITY,
		{"collision": false, "node_name": "WaterwheelCatalogProbe"}
	)
	var hydrated_src: String = str(hres.get("hydrated_from", "fallback"))
	var temp_root: Node3D = hres.get("node", null) as Node3D
	var meta: Dictionary = hres.get("meta", {}) as Dictionary
	if hydrated_src == "fallback" or temp_root == null:
		if temp_root != null and is_instance_valid(temp_root):
			temp_root.free()
		return {
			"ok": false,
			"mode": _visual_mode,
			"entry_id": target_id,
			"reason": "hydration_fallback",
		}

	# 1. Check if the .glb provides a dedicated separable rotor submesh node
	var rotor_node_name: String = ""
	var kps: Variant = meta.get("kineticParts", [])
	if kps is Array and not (kps as Array).is_empty() and (kps as Array)[0] is Dictionary:
		rotor_node_name = str(((kps as Array)[0] as Dictionary).get("node", ""))

	var separable_rotor: Node3D = _find_separable_rotor_node(temp_root, rotor_node_name)
	if separable_rotor != null and separable_rotor != temp_root:
		var rotor_bounds: AABB = _compute_subtree_aabb(separable_rotor)
		var rotor_r: float = maxf(maxf(rotor_bounds.size.x, rotor_bounds.size.y), rotor_bounds.size.z) * 0.5
		var scale_f: float = (blade_outer_radius / maxf(rotor_r, 0.25)) if rotor_r > 0.1 else 1.0
		if separable_rotor.get_parent() != null:
			separable_rotor.get_parent().remove_child(separable_rotor)
		var rotor_holder := Node3D.new()
		rotor_holder.name = "CatalogSeparatedRotor"
		separable_rotor.position = -rotor_bounds.get_center() * scale_f
		separable_rotor.scale = Vector3(scale_f, scale_f, scale_f)
		rotor_holder.add_child(separable_rotor)
		attach_external_mesh(rotor_holder)
		temp_root.free()
		_visual_mode = "catalog_glb_separated"
		_catalog_hydrated_id = target_id
		return {
			"ok": true,
			"mode": _visual_mode,
			"entry_id": target_id,
			"rotor_verts": _catalog_rotor_verts,
		}

	# 2. Single-mesh catalog GLB with hydroRotors metadata: cleanly slice out ONLY the
	#    sculpted voxel paddle-wheel rotor triangles around the hydroRotor pivot so
	#    ONLY the wheel rotates while the static trestle frame stays anchored!
	var rotor_spec: Dictionary = _resolve_hydro_rotor_spec(meta)
	var extracted: Dictionary = _extract_rotor_mesh_from_glb(temp_root, rotor_spec)
	temp_root.free()

	var rotor_mesh: ArrayMesh = extracted.get("mesh", null) as ArrayMesh
	var vert_count: int = int(extracted.get("vertex_count", 0))
	if rotor_mesh != null and vert_count >= 64:
		var holder := Node3D.new()
		holder.name = "CatalogExtractedWaterwheelRotor"
		holder.set_meta("entry_id", target_id)
		holder.set_meta("hydrated_from", hydrated_src)
		var rotor_mi := MeshInstance3D.new()
		rotor_mi.name = "CatalogPaddleWheelMesh"
		rotor_mi.mesh = rotor_mesh
		holder.add_child(rotor_mi)
		# Add forged iron axle spindle caps protruding cleanly into the trestle pillow blocks
		var spindle_mi := MeshInstance3D.new()
		spindle_mi.name = "ForgedAxleSpindle"
		spindle_mi.mesh = _build_forged_axle_spindle_mesh()
		holder.add_child(spindle_mi)
		attach_external_mesh(holder)
		_visual_mode = "catalog_glb_rotor_extracted"
		_catalog_rotor_verts = vert_count
		_catalog_hydrated_id = target_id
		return {
			"ok": true,
			"mode": _visual_mode,
			"entry_id": target_id,
			"rotor_verts": vert_count,
		}

	return {
		"ok": true,
		"mode": _visual_mode,
		"entry_id": target_id,
		"rotor_verts": 0,
		"note": "glb_lacked_separable_rotor_using_sculpted_spoked_arraymesh",
	}


func attach_external_mesh(mesh_root: Node3D) -> void:
	if wheel_body == null or mesh_root == null:
		return
	if _external_visual_root != null and is_instance_valid(_external_visual_root):
		if _external_visual_root.get_parent() != null:
			_external_visual_root.get_parent().remove_child(_external_visual_root)
		_external_visual_root.free()
	_external_visual_root = mesh_root
	wheel_body.add_child(_external_visual_root)
	if _procedural_visual_root != null:
		_procedural_visual_root.visible = false


func attach_external_frame_mesh(frame_root: Node3D) -> void:
	if axle_anchor == null or frame_root == null:
		return
	if _external_frame_root != null and is_instance_valid(_external_frame_root):
		if _external_frame_root.get_parent() != null:
			_external_frame_root.get_parent().remove_child(_external_frame_root)
		_external_frame_root.free()
	_external_frame_root = frame_root
	axle_anchor.add_child(_external_frame_root)
	if _frame_visual_root != null:
		_frame_visual_root.visible = false


func get_visual_diagnostics() -> Dictionary:
	return {
		"visual_mode": _visual_mode,
		"catalog_entry_id": _catalog_hydrated_id,
		"catalog_rotor_verts": _catalog_rotor_verts,
		"has_external_rotor": _external_visual_root != null and is_instance_valid(_external_visual_root),
		"has_static_frame": _frame_visual_root != null and is_instance_valid(_frame_visual_root),
		"box_mesh_count": _count_box_meshes(self),
	}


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
		"blade_count": blade_count,
		"visual_mode": _visual_mode,
		"catalog_entry_id": _catalog_hydrated_id,
	}


# ============================================================================
# Catalog GLB Rotor Extraction & Sculpted ArrayMesh Builders (Zero BoxMesh!)
# ============================================================================

func _catalog_file_exists(res_path: String) -> bool:
	if FileAccess.file_exists(res_path):
		return true
	var abs_p: String = ProjectSettings.globalize_path(res_path)
	return FileAccess.file_exists(abs_p)


func _find_separable_rotor_node(root_node: Node3D, preferred_name: String) -> Node3D:
	var mesh_nodes: Array[MeshInstance3D] = []
	_collect_mesh_nodes(root_node, mesh_nodes)
	if mesh_nodes.size() <= 1:
		return null
	var pref_low: String = preferred_name.strip_edges().to_lower()
	for mi: MeshInstance3D in mesh_nodes:
		var nlow: String = mi.name.to_lower()
		if not pref_low.is_empty() and nlow.contains(pref_low):
			return mi
		if nlow.contains("rotor") or nlow.contains("paddle") or (nlow.contains("wheel") and not nlow.contains("millhouse")):
			return mi
	return null


func _collect_mesh_nodes(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is Node3D and not (node as Node3D).visible:
		return
	if node is MeshInstance3D and (node as MeshInstance3D).mesh != null:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_mesh_nodes(child, out)


func _resolve_hydro_rotor_spec(meta: Dictionary) -> Dictionary:
	var pivot := Vector3(2.9375, 2.6875, -0.3125)
	var axis := Vector3(1.0, 0.0, 0.0)
	var radius_m: float = 1.8125
	var half_width_m: float = 0.56
	var rotors: Variant = meta.get("hydroRotors", [])
	if rotors is Array and not (rotors as Array).is_empty() and (rotors as Array)[0] is Dictionary:
		var hr: Dictionary = (rotors as Array)[0] as Dictionary
		var p_raw: Variant = hr.get("pivot", null)
		if p_raw is Dictionary:
			var pd: Dictionary = p_raw as Dictionary
			pivot = Vector3(float(pd.get("x", 3.0)) - 0.0625, float(pd.get("y", 2.625)) + 0.0625, float(pd.get("z", -0.375)) + 0.0625)
		var a_raw: Variant = hr.get("axis", null)
		if a_raw is Dictionary:
			var ad: Dictionary = a_raw as Dictionary
			var a_v := Vector3(float(ad.get("x", 1.0)), float(ad.get("y", 0.0)), float(ad.get("z", 0.0)))
			if a_v.length_squared() > 1e-4:
				axis = a_v.normalized()
		radius_m = maxf(float(hr.get("bladeRadiusM", 1.8)), 0.5)
	return {
		"pivot": pivot,
		"axis": axis,
		"radius_m": radius_m,
		"half_width_m": half_width_m,
	}


func _extract_rotor_mesh_from_glb(root_node: Node3D, spec: Dictionary) -> Dictionary:
	var pivot: Vector3 = spec["pivot"] as Vector3
	var axis: Vector3 = (spec["axis"] as Vector3).normalized()
	var max_r: float = float(spec["radius_m"]) + 0.09
	var max_axial: float = float(spec["half_width_m"])

	# Rotate rotor spin axis cleanly onto local +Z (determinant +1 preserves winding)
	var rot_to_z: Basis = Basis.IDENTITY
	if absf(axis.x) > 0.7:
		rot_to_z = Basis(Vector3.UP, -PI * 0.5 if axis.x > 0.0 else PI * 0.5)
	elif absf(axis.y) > 0.7:
		rot_to_z = Basis(Vector3.RIGHT, PI * 0.5 if axis.y > 0.0 else -PI * 0.5)

	var r_scale: float = blade_outer_radius / maxf(float(spec["radius_m"]), 0.5)
	var w_scale: float = wheel_width / maxf(max_axial * 1.78, 0.4)

	var out_mesh := ArrayMesh.new()
	var total_verts: int = 0
	var mesh_nodes: Array[MeshInstance3D] = []
	_collect_mesh_nodes(root_node, mesh_nodes)

	for mi: MeshInstance3D in mesh_nodes:
		var src_mesh: Mesh = mi.mesh
		if src_mesh == null:
			continue
		for s_idx: int in range(src_mesh.get_surface_count()):
			var arrs: Array = src_mesh.surface_get_arrays(s_idx)
			if arrs.size() <= Mesh.ARRAY_VERTEX:
				continue
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			if verts.is_empty():
				continue
			var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array if (arrs.size() > Mesh.ARRAY_NORMAL and arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array) else PackedVector3Array()
			var uvs: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array if (arrs.size() > Mesh.ARRAY_TEX_UV and arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array) else PackedVector2Array()
			var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray if (arrs.size() > Mesh.ARRAY_COLOR and arrs[Mesh.ARRAY_COLOR] is PackedColorArray) else PackedColorArray()
			var idxs: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array if (arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array) else PackedInt32Array()

			var out_v := PackedVector3Array()
			var out_n := PackedVector3Array()
			var out_uv := PackedVector2Array()
			var out_c := PackedColorArray()

			var has_n: bool = norms.size() == verts.size()
			var has_uv: bool = uvs.size() == verts.size()
			var has_c: bool = cols.size() == verts.size()

			var tri_total: int = idxs.size() / 3 if not idxs.is_empty() else verts.size() / 3
			for t: int in range(tri_total):
				var i0: int = idxs[t * 3] if not idxs.is_empty() else t * 3
				var i1: int = idxs[t * 3 + 1] if not idxs.is_empty() else t * 3 + 1
				var i2: int = idxs[t * 3 + 2] if not idxs.is_empty() else t * 3 + 2
				var v0: Vector3 = verts[i0]
				var v1: Vector3 = verts[i1]
				var v2: Vector3 = verts[i2]
				var ctr: Vector3 = (v0 + v1 + v2) * (1.0 / 3.0)
				var rel_c: Vector3 = ctr - pivot
				var axial: float = absf(rel_c.dot(axis))
				if axial > max_axial:
					continue
				var radial_vec: Vector3 = rel_c - axis * rel_c.dot(axis)
				if radial_vec.length() > max_r:
					continue

				for vi: int in [i0, i1, i2]:
					var rel: Vector3 = verts[vi] - pivot
					var rot_p: Vector3 = rot_to_z * rel
					out_v.append(Vector3(rot_p.x * r_scale, rot_p.y * r_scale, rot_p.z * w_scale))
					if has_n:
						out_n.append((rot_to_z * norms[vi]).normalized())
					if has_uv:
						out_uv.append(uvs[vi])
					if has_c:
						out_c.append(cols[vi])

			if out_v.size() >= 3:
				var surf_arrs: Array = []
				surf_arrs.resize(Mesh.ARRAY_MAX)
				surf_arrs[Mesh.ARRAY_VERTEX] = out_v
				if has_n:
					surf_arrs[Mesh.ARRAY_NORMAL] = out_n
				if has_uv:
					surf_arrs[Mesh.ARRAY_TEX_UV] = out_uv
				if has_c:
					surf_arrs[Mesh.ARRAY_COLOR] = out_c
				out_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, surf_arrs)
				var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
				if active_mat != null:
					out_mesh.surface_set_material(out_mesh.get_surface_count() - 1, active_mat.duplicate(false) as Material)
				total_verts += out_v.size()

	return {
		"mesh": out_mesh if total_verts > 0 else null,
		"vertex_count": total_verts,
	}


func _build_sculpted_timber_trestle_frame() -> Node3D:
	var frame_root := Node3D.new()
	frame_root.name = "SculptedTimberTrestleFrame"

	var stone_st := SurfaceTool.new()
	stone_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var wood_st := SurfaceTool.new()
	wood_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var iron_st := SurfaceTool.new()
	iron_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var half_z: float = wheel_width * 0.5 + 0.24
	var base_y: float = -2.25
	var oak_dark := Color(0.30, 0.21, 0.13, 1.0)
	var oak_mid := Color(0.41, 0.28, 0.16, 1.0)
	var stone_col := Color(0.46, 0.45, 0.42, 1.0)
	var iron_col := Color(0.20, 0.22, 0.25, 1.0)

	for side: float in [-1.0, 1.0]:
		var zc: float = side * half_z
		# Stepped coursed masonry foundation plinths (2 tiers + chamfered cap)
		_append_chamfered_beam(stone_st, Vector3(0.0, base_y + 0.22, zc), Vector3(1.68, 0.44, 0.62), 0.04, stone_col, Vector2(8.0, 0.50))
		_append_chamfered_beam(stone_st, Vector3(0.0, base_y + 0.56, zc), Vector3(1.38, 0.28, 0.48), 0.03, stone_col.lightened(0.06), Vector2(9.0, 0.50))

		# Timber sill beam resting atop the stone pier
		_append_chamfered_beam(wood_st, Vector3(0.0, base_y + 0.80, zc), Vector3(1.32, 0.20, 0.30), 0.02, oak_dark)

		# Heavy splayed A-frame timber legs meeting under the axle journal block
		var top_pt := Vector3(0.0, -0.14, zc)
		for leg_sgn: float in [-1.0, 1.0]:
			var foot_pt := Vector3(leg_sgn * 0.52, base_y + 0.84, zc)
			_append_strut_between(wood_st, foot_pt, top_pt + Vector3(leg_sgn * 0.10, 0.0, 0.0), 0.18, 0.20, oak_mid)
			# Iron anchor strap pinning foot to sill
			_append_chamfered_beam(iron_st, foot_pt + Vector3(0.0, 0.08, 0.0), Vector3(0.24, 0.10, 0.26), 0.015, iron_col)

		# Horizontal timber collar tie & bolster saddle
		_append_chamfered_beam(wood_st, Vector3(0.0, base_y + 1.48, zc), Vector3(0.84, 0.16, 0.22), 0.02, oak_dark)
		_append_chamfered_beam(wood_st, Vector3(0.0, -0.22, zc), Vector3(0.68, 0.20, 0.32), 0.025, oak_dark)

		# Cast-iron pillow-block journal bearing cradling the spinning axle
		_append_chamfered_beam(iron_st, Vector3(0.0, -0.04, zc), Vector3(0.50, 0.26, 0.28), 0.03, iron_col)
		_append_octagonal_prism_z(iron_st, Vector3(0.0, 0.0, zc), 0.22, 0.32, iron_col.lightened(0.08))

	# Lower stone-and-timber cross tie connecting front and rear trestle plinths beneath wheel
	_append_chamfered_beam(wood_st, Vector3(-0.46, base_y + 0.82, 0.0), Vector3(0.20, 0.18, half_z * 2.0), 0.02, oak_dark)
	_append_chamfered_beam(wood_st, Vector3(0.46, base_y + 0.82, 0.0), Vector3(0.20, 0.18, half_z * 2.0), 0.02, oak_dark)

	# Commit stone piers with capital_cobble_relief masonry shader
	stone_st.generate_normals()
	var stone_mi := MeshInstance3D.new()
	stone_mi.name = "TrestleMasonryPiers"
	stone_mi.mesh = stone_st.commit()
	stone_mi.material_override = _make_masonry_material()
	frame_root.add_child(stone_mi)

	# Commit heavy oak A-frame trestle
	wood_st.generate_normals()
	var wood_mi := MeshInstance3D.new()
	wood_mi.name = "TrestleOakFrame"
	wood_mi.mesh = wood_st.commit()
	var wood_mat := StandardMaterial3D.new()
	wood_mat.vertex_color_use_as_albedo = true
	wood_mat.roughness = 0.82
	wood_mi.material_override = wood_mat
	frame_root.add_child(wood_mi)

	# Commit forged iron pillow blocks & straps
	iron_st.generate_normals()
	var iron_mi := MeshInstance3D.new()
	iron_mi.name = "TrestleIronBearings"
	iron_mi.mesh = iron_st.commit()
	var iron_mat := StandardMaterial3D.new()
	iron_mat.vertex_color_use_as_albedo = true
	iron_mat.metallic = 0.78
	iron_mat.roughness = 0.38
	iron_mi.material_override = iron_mat
	frame_root.add_child(iron_mi)

	return frame_root


func _build_forged_axle_spindle_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var iron_col := Color(0.21, 0.23, 0.26, 1.0)
	_append_octagonal_prism_z(st, Vector3.ZERO, minf(hub_radius * 0.48, 0.14), wheel_width + 0.74, iron_col)
	for side: float in [-1.0, 1.0]:
		_append_octagonal_prism_z(st, Vector3(0.0, 0.0, side * (wheel_width * 0.5 + 0.05)), hub_radius * 0.82, 0.10, iron_col.lightened(0.08))
	st.generate_normals()
	var am: ArrayMesh = st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.metallic = 0.80
	mat.roughness = 0.36
	am.surface_set_material(0, mat)
	return am


func _build_sculpted_spoked_wheel_visual() -> Node3D:
	var root_vis := Node3D.new()
	root_vis.name = "SculptedSpokedWheelVisual"

	var wood_st := SurfaceTool.new()
	wood_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var iron_st := SurfaceTool.new()
	iron_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var oak_hub := Color(0.36, 0.24, 0.14, 1.0)
	var oak_spoke := Color(0.46, 0.31, 0.17, 1.0)
	var oak_blade := Color(0.52, 0.36, 0.20, 1.0)
	var oak_wet := Color(0.33, 0.23, 0.14, 1.0)
	var iron_col := Color(0.21, 0.23, 0.26, 1.0)

	# 1. Chamfered octagonal oak axle hub + iron shaft spindle & hub binding hoops
	_append_octagonal_prism_z(wood_st, Vector3.ZERO, hub_radius, wheel_width + 0.12, oak_hub)
	_append_octagonal_prism_z(iron_st, Vector3.ZERO, hub_radius * 0.46, wheel_width + 0.74, iron_col)
	for side: float in [-1.0, 1.0]:
		_append_ring_band_z(iron_st, side * (wheel_width * 0.44), hub_radius - 0.01, hub_radius + 0.035, 0.09, 12, iron_col)

	# 2. Twin segmented wooden shroud rims (inner + outer cheek rings with iron tire band)
	var rim_in: float = blade_inner_radius + (blade_outer_radius - blade_inner_radius) * 0.46
	var rim_out: float = blade_inner_radius + (blade_outer_radius - blade_inner_radius) * 0.68
	for side: float in [-1.0, 1.0]:
		var rz: float = side * (wheel_width * 0.45)
		_append_ring_band_z(wood_st, rz, rim_in, rim_out, 0.11, 24, oak_spoke)
		_append_ring_band_z(iron_st, rz, rim_out, rim_out + 0.028, 0.08, 24, iron_col)

	# 3. Radial mortised timber spokes + angled overshot bucket paddles
	var safe_blades: int = maxi(blade_count, 8)
	for i: int in range(safe_blades):
		var theta: float = float(i) * (TAU / float(safe_blades))
		var r_dir := Vector3(cos(theta), sin(theta), 0.0)
		var t_dir := Vector3(-sin(theta), cos(theta), 0.0)

		# Twin radial oak spokes flanking wheel width
		for side: float in [-1.0, 1.0]:
			var rz: float = side * (wheel_width * 0.40)
			var p0: Vector3 = r_dir * (hub_radius * 0.82) + Vector3(0.0, 0.0, rz)
			var p1: Vector3 = r_dir * (rim_out * 0.96) + Vector3(0.0, 0.0, rz)
			_append_strut_between(wood_st, p0, p1, 0.11, 0.09, oak_spoke)

		# Bucket paddle: main radial float board + angled spill lip catching falling water
		var mid_r: float = 0.5 * (blade_inner_radius + blade_outer_radius)
		var blade_len: float = maxf(blade_outer_radius - blade_inner_radius, 0.25)
		var b_basis := Basis(r_dir, t_dir, Vector3.BACK)
		var b_xform := Transform3D(b_basis, r_dir * mid_r)
		_append_oriented_chamfered_beam(wood_st, b_xform, Vector3(blade_len, blade_thickness, wheel_width * 0.94), 0.015, oak_blade)

		# Angled outer bucket lip (catches falling jet smoothly)
		var lip_basis := Basis(r_dir, t_dir, Vector3.BACK) * Basis(Vector3.BACK, 0.52)
		var lip_pos: Vector3 = r_dir * (blade_outer_radius - 0.12) + t_dir * 0.11
		_append_oriented_chamfered_beam(wood_st, Transform3D(lip_basis, lip_pos), Vector3(0.28, 0.06, wheel_width * 0.90), 0.01, oak_wet)

		# Iron bracket straps clamping paddle to side rims
		for side: float in [-1.0, 1.0]:
			var strap_pos: Vector3 = r_dir * rim_in + Vector3(0.0, 0.0, side * (wheel_width * 0.45))
			_append_oriented_chamfered_beam(iron_st, Transform3D(b_basis, strap_pos), Vector3(0.22, 0.11, 0.04), 0.008, iron_col)

	wood_st.generate_normals()
	var wood_mi := MeshInstance3D.new()
	wood_mi.name = "SpokedTimberWheelMesh"
	wood_mi.mesh = wood_st.commit()
	var wood_mat := StandardMaterial3D.new()
	wood_mat.vertex_color_use_as_albedo = true
	wood_mat.roughness = 0.78
	wood_mi.material_override = wood_mat
	root_vis.add_child(wood_mi)

	iron_st.generate_normals()
	var iron_mi := MeshInstance3D.new()
	iron_mi.name = "WheelIronHardwareMesh"
	iron_mi.mesh = iron_st.commit()
	var iron_mat := StandardMaterial3D.new()
	iron_mat.vertex_color_use_as_albedo = true
	iron_mat.metallic = 0.78
	iron_mat.roughness = 0.40
	iron_mi.material_override = iron_mat
	root_vis.add_child(iron_mi)

	return root_vis


func _make_masonry_material() -> Material:
	if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
		var sh: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
		if sh is Shader:
			var sm := ShaderMaterial.new()
			sm.shader = sh as Shader
			sm.set_shader_parameter("relief_strength", 1.15)
			sm.set_shader_parameter("mortar_depth", 0.72)
			sm.set_shader_parameter("moss_intensity", 0.90)
			return sm
	var fallback := StandardMaterial3D.new()
	fallback.vertex_color_use_as_albedo = true
	fallback.roughness = 0.88
	return fallback


func _compute_subtree_aabb(node: Node3D) -> AABB:
	var acc := AABB()
	var has_any: bool = false
	var list: Array[MeshInstance3D] = []
	_collect_mesh_nodes(node, list)
	for mi: MeshInstance3D in list:
		var ab: AABB = mi.mesh.get_aabb()
		if not has_any:
			acc = ab
			has_any = true
		else:
			acc = acc.merge(ab)
	return acc


func _count_box_meshes(node: Node) -> int:
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes(child)
	return count


func _append_chamfered_beam(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	_append_oriented_chamfered_beam(st, Transform3D(Basis.IDENTITY, center), size, bevel, col, uv_tag)


func _append_oriented_chamfered_beam(st: SurfaceTool, xform: Transform3D, size: Vector3, bevel: float, col: Color, uv_tag: Vector2 = Vector2.ZERO) -> void:
	var h: Vector3 = size * 0.5
	var b: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x + b, h.y, -h.z + b)
	var p011: Vector3 = xform * Vector3(-h.x + b, h.y, h.z - b)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x - b, h.y, -h.z + b)
	var p111: Vector3 = xform * Vector3(h.x - b, h.y, h.z - b)

	var side_c: Color = col.darkened(0.14)
	var dark_c: Color = col.darkened(0.24)
	_emit_quad(st, p011, p111, p110, p010, col, uv_tag)
	_emit_quad(st, p000, p100, p101, p001, dark_c, uv_tag)
	_emit_quad(st, p001, p101, p111, p011, side_c, uv_tag)
	_emit_quad(st, p100, p000, p010, p110, dark_c, uv_tag)
	_emit_quad(st, p101, p100, p110, p111, side_c.darkened(0.05), uv_tag)
	_emit_quad(st, p000, p001, p011, p010, dark_c, uv_tag)


func _append_strut_between(st: SurfaceTool, p0: Vector3, p1: Vector3, w_u: float, w_v: float, col: Color) -> void:
	var delta: Vector3 = p1 - p0
	var length: float = delta.length()
	if length < 1e-4:
		return
	var y_ax: Vector3 = delta / length
	var ref: Vector3 = Vector3.BACK if absf(y_ax.z) < 0.85 else Vector3.RIGHT
	var x_ax: Vector3 = y_ax.cross(ref).normalized()
	var z_ax: Vector3 = x_ax.cross(y_ax).normalized()
	var xf := Transform3D(Basis(x_ax, y_ax, z_ax), (p0 + p1) * 0.5)
	_append_oriented_chamfered_beam(st, xf, Vector3(w_u, length, w_v), 0.012, col)


func _append_octagonal_prism_z(st: SurfaceTool, center: Vector3, radius: float, length_z: float, col: Color) -> void:
	var sides: int = 8
	var hz: float = length_z * 0.5
	var c_front := center + Vector3(0.0, 0.0, hz)
	var c_back := center + Vector3(0.0, 0.0, -hz)
	var side_c: Color = col.darkened(0.10)
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var r0 := Vector3(cos(a0) * radius, sin(a0) * radius, 0.0)
		var r1 := Vector3(cos(a1) * radius, sin(a1) * radius, 0.0)
		var f0: Vector3 = c_front + r0
		var f1: Vector3 = c_front + r1
		var b0: Vector3 = c_back + r0
		var b1: Vector3 = c_back + r1
		_emit_quad(st, f0, f1, b1, b0, side_c, Vector2.ZERO)
		_emit_tri(st, c_front, f1, f0, col, Vector2.ZERO)
		_emit_tri(st, c_back, b0, b1, col.darkened(0.16), Vector2.ZERO)


func _append_ring_band_z(st: SurfaceTool, z_center: float, r_in: float, r_out: float, thick_z: float, segs: int, col: Color) -> void:
	var hz: float = thick_z * 0.5
	var side_c: Color = col.darkened(0.12)
	for i: int in range(segs):
		var a0: float = float(i) * (TAU / float(segs))
		var a1: float = float((i + 1) % segs) * (TAU / float(segs))
		var c0: float = cos(a0)
		var s0: float = sin(a0)
		var c1: float = cos(a1)
		var s1: float = sin(a1)
		var fi0 := Vector3(c0 * r_in, s0 * r_in, z_center + hz)
		var fi1 := Vector3(c1 * r_in, s1 * r_in, z_center + hz)
		var fo0 := Vector3(c0 * r_out, s0 * r_out, z_center + hz)
		var fo1 := Vector3(c1 * r_out, s1 * r_out, z_center + hz)
		var bi0 := Vector3(c0 * r_in, s0 * r_in, z_center - hz)
		var bi1 := Vector3(c1 * r_in, s1 * r_in, z_center - hz)
		var bo0 := Vector3(c0 * r_out, s0 * r_out, z_center - hz)
		var bo1 := Vector3(c1 * r_out, s1 * r_out, z_center - hz)
		# Front & back faces
		_emit_quad(st, fi0, fo0, fo1, fi1, col, Vector2.ZERO)
		_emit_quad(st, bo0, bi0, bi1, bo1, col.darkened(0.15), Vector2.ZERO)
		# Outer & inner cylindrical walls
		_emit_quad(st, fo0, bo0, bo1, fo1, side_c, Vector2.ZERO)
		_emit_quad(st, bi0, fi0, fi1, bi1, side_c.darkened(0.08), Vector2.ZERO)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2) -> void:
	_emit_tri(st, a, c, b, col, uv_tag)
	_emit_tri(st, a, d, c, col, uv_tag)


func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color, uv_tag: Vector2) -> void:
	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(b)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)
