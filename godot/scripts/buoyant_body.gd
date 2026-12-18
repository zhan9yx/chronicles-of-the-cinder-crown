class_name BuoyantBody
extends RigidBody3D

## RigidBody3D fluid-rigid buoyancy and hydrodynamic drag exchange using
## mutually exclusive submerged quadrature slices (zero double-counting).

@export var box_extents: Vector3 = Vector3(0.5, 0.5, 0.5)
@export var body_density_kg_m3: float = 600.0
@export var fluid_density_kg_m3: float = 1000.0
@export var fluid_surface_y: float = 0.0
@export var fluid_velocity: Vector3 = Vector3.ZERO
@export var drag_coefficient: float = 1.05
@export var gravity_m_s2: float = 9.81
@export var com_local_offset: Vector3 = Vector3.ZERO
@export var slices_x: int = 2
@export var slices_y: int = 4
@export var slices_z: int = 2
@export var auto_apply_in_physics: bool = true

var _last_exchange: Dictionary = {}


func _ready() -> void:
	_sync_mass_and_com()
	_ensure_collider()


func apply_preset(preset_name: String) -> void:
	match preset_name:
		"wood_crate":
			body_density_kg_m3 = 600.0
			box_extents = Vector3(0.5, 0.5, 0.5)
			com_local_offset = Vector3.ZERO
			drag_coefficient = 1.05
		"stone_block":
			body_density_kg_m3 = 2500.0
			box_extents = Vector3(0.5, 0.5, 0.5)
			com_local_offset = Vector3.ZERO
			drag_coefficient = 1.05
		"half_float":
			body_density_kg_m3 = 500.0
			box_extents = Vector3(0.5, 0.5, 0.5)
			com_local_offset = Vector3.ZERO
			drag_coefficient = 1.05
		"eccentric_boat":
			body_density_kg_m3 = 550.0
			box_extents = Vector3(0.9, 0.35, 0.45)
			com_local_offset = Vector3(0.35, 0.12, 0.0)
			drag_coefficient = 0.75
		_:
			pass
	_sync_mass_and_com()
	_ensure_collider()


func total_volume_m3() -> float:
	return 8.0 * maxf(box_extents.x, 0.0) * maxf(box_extents.y, 0.0) * maxf(box_extents.z, 0.0)


func _sync_mass_and_com() -> void:
	var vol: float = maxf(total_volume_m3(), 1e-4)
	mass = maxf(vol * maxf(body_density_kg_m3, 1.0), 0.01)
	center_of_mass_mode = RigidBody3D.CENTER_OF_MASS_MODE_CUSTOM
	center_of_mass = com_local_offset


func _ensure_collider() -> void:
	var existing: Node = get_node_or_null("BuoyantBoxCollider")
	if existing is CollisionShape3D:
		var col_shape: Shape3D = (existing as CollisionShape3D).shape
		if col_shape is BoxShape3D:
			(col_shape as BoxShape3D).size = box_extents * 2.0
		return
	var col := CollisionShape3D.new()
	col.name = "BuoyantBoxCollider"
	var shape := BoxShape3D.new()
	shape.size = box_extents * 2.0
	col.shape = shape
	add_child(col)


func _hydrostatic_cp_y(y_bot: float, y_top: float, surf_y: float) -> float:
	var d_top: float = maxf(surf_y - y_top, 0.0)
	var d_bot: float = maxf(surf_y - y_bot, d_top)
	var h: float = d_bot - d_top
	if h <= 1e-9:
		return 0.5 * (y_bot + y_top)
	var denom: float = 1.5 * (d_bot + d_top)
	if denom <= 1e-9:
		return 0.5 * (y_bot + y_top)
	var cp_depth: float = (d_bot * d_bot + d_bot * d_top + d_top * d_top) / denom
	return surf_y - cp_depth


## Evaluate mutually exclusive submerged quadrature slices without modifying body state.
## Returns exact submerged volume, center of buoyancy, center of pressure, buoyancy force,
## drag impulse, capsizing torque, body linear/angular impulses (+J, r x J), and equal-and-opposite
## fluid reaction impulse (-J).
func evaluate_fluid_exchange(dt_s: float) -> Dictionary:
	var dt: float = clampf(dt_s, 0.0, 10.0)
	var nx: int = maxi(slices_x, 1)
	var ny: int = maxi(slices_y, 1)
	var nz: int = maxi(slices_z, 1)

	var hx: float = maxf(box_extents.x, 1e-4)
	var hy: float = maxf(box_extents.y, 1e-4)
	var hz: float = maxf(box_extents.z, 1e-4)
	var total_vol: float = 8.0 * hx * hy * hz

	var dx: float = (2.0 * hx) / float(nx)
	var dy: float = (2.0 * hy) / float(ny)
	var dz: float = (2.0 * hz) / float(nz)
	var cell_vol: float = dx * dy * dz
	var cell_area: float = maxf((dx * dy + dy * dz + dx * dz) / 3.0, 1e-6)

	var xform: Transform3D = global_transform
	var b: Basis = xform.basis
	var world_hy: float = maxf(
		absf(b.x.y) * (0.5 * dx) + absf(b.y.y) * (0.5 * dy) + absf(b.z.y) * (0.5 * dz),
		1e-6
	)

	var com_world: Vector3 = xform * com_local_offset
	var rho: float = maxf(fluid_density_kg_m3, 0.0)
	var g: float = maxf(gravity_m_s2, 0.0)
	var cd: float = maxf(drag_coefficient, 0.0)

	var sub_vol_total: float = 0.0
	var cb_weighted := Vector3.ZERO
	var cp_weighted := Vector3.ZERO
	var cp_weight_sum: float = 0.0
	var total_buoyancy_force := Vector3.ZERO
	var total_drag_impulse := Vector3.ZERO
	var total_buoyancy_torque := Vector3.ZERO
	var total_angular_impulse := Vector3.ZERO

	for ix: int in range(nx):
		var lx: float = -hx + (float(ix) + 0.5) * dx
		for iy: int in range(ny):
			var ly: float = -hy + (float(iy) + 0.5) * dy
			for iz: int in range(nz):
				var lz: float = -hz + (float(iz) + 0.5) * dz
				var world_c: Vector3 = xform * Vector3(lx, ly, lz)
				var y_bot: float = world_c.y - world_hy
				var y_top: float = world_c.y + world_hy
				if fluid_surface_y <= y_bot:
					continue

				var y_clip_top: float = minf(fluid_surface_y, y_top)
				var frac: float = clampf((y_clip_top - y_bot) / (2.0 * world_hy), 0.0, 1.0)
				var sub_vol: float = cell_vol * frac
				if sub_vol <= 1e-12:
					continue

				var cb_y: float = 0.5 * (y_bot + y_clip_top)
				var cp_y: float = _hydrostatic_cp_y(y_bot, y_clip_top, fluid_surface_y)
				var cb_world := Vector3(world_c.x, cb_y, world_c.z)
				var cp_world := Vector3(world_c.x, cp_y, world_c.z)

				var lever_buoy: Vector3 = cb_world - com_world
				var lever_cp: Vector3 = cp_world - com_world
				var v_surface: Vector3 = linear_velocity + angular_velocity.cross(lever_cp)
				var v_rel: Vector3 = fluid_velocity - v_surface
				var v_rel_speed: float = v_rel.length()

				var f_buoy := Vector3(0.0, rho * g * sub_vol, 0.0)
				var j_drag := Vector3.ZERO
				if dt > 0.0 and v_rel_speed > 1e-9 and cd > 0.0:
					var eff_area: float = cell_area * frac
					j_drag = v_rel * (0.5 * rho * cd * eff_area * v_rel_speed * dt)

				var j_buoy: Vector3 = f_buoy * dt
				var tau_buoy: Vector3 = lever_buoy.cross(f_buoy)
				var j_ang: Vector3 = lever_buoy.cross(j_buoy) + lever_cp.cross(j_drag)

				sub_vol_total += sub_vol
				cb_weighted += cb_world * sub_vol

				var cp_w: float = f_buoy.length() + (j_drag.length() / dt if dt > 1e-9 else 0.0)
				cp_weighted += cp_world * cp_w
				cp_weight_sum += cp_w

				total_buoyancy_force += f_buoy
				total_drag_impulse += j_drag
				total_buoyancy_torque += tau_buoy
				total_angular_impulse += j_ang

	var sub_frac: float = clampf(sub_vol_total / maxf(total_vol, 1e-9), 0.0, 1.0)
	var center_of_buoyancy: Vector3 = cb_weighted / sub_vol_total if sub_vol_total > 1e-12 else com_world
	var center_of_pressure: Vector3 = cp_weighted / cp_weight_sum if cp_weight_sum > 1e-12 else center_of_buoyancy
	var body_linear_impulse: Vector3 = total_buoyancy_force * dt + total_drag_impulse
	var fluid_reaction_impulse: Vector3 = -body_linear_impulse
	var weight_n: float = mass * g

	return {
		"total_volume_m3": total_vol,
		"submerged_volume_m3": sub_vol_total,
		"submerged_fraction": sub_frac,
		"center_of_buoyancy": center_of_buoyancy,
		"center_of_pressure": center_of_pressure,
		"buoyancy_force_n": total_buoyancy_force,
		"drag_impulse_ns": total_drag_impulse,
		"buoyancy_torque_nm": total_buoyancy_torque,
		"body_linear_impulse_ns": body_linear_impulse,
		"fluid_reaction_impulse_ns": fluid_reaction_impulse,
		"body_angular_impulse_nms": total_angular_impulse,
		"net_vertical_force_n": total_buoyancy_force.y - weight_n
	}


## Applies `+J` linear impulse and `r x J` angular impulse to this RigidBody3D,
## and returns the equal-and-opposite `-J` reaction vector for fluid exchange.
func step_buoyancy_exchange(dt_s: float) -> Vector3:
	_last_exchange = evaluate_fluid_exchange(dt_s)
	var body_lin_imp: Vector3 = _last_exchange["body_linear_impulse_ns"]
	var body_ang_imp: Vector3 = _last_exchange["body_angular_impulse_nms"]
	if body_lin_imp.length_squared() > 1e-12:
		apply_central_impulse(body_lin_imp)
	if body_ang_imp.length_squared() > 1e-12:
		apply_torque_impulse(body_ang_imp)
	return _last_exchange["fluid_reaction_impulse_ns"]


func get_last_exchange() -> Dictionary:
	return _last_exchange


func _physics_process(delta: float) -> void:
	if auto_apply_in_physics and delta > 0.0:
		step_buoyancy_exchange(delta)
