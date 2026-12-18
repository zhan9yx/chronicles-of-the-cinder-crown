extends SceneTree

## Live SceneTree verification harness for M2 Wave 208B.
## Verifies WaterwheelRig + BuoyantBody invariants:
## - Still water -> 0 spin, 0 power.
## - Disconnected stream -> 0 spin, 0 power (never fake-spins).
## - Positive & reverse fluid impulses -> matching angular response, exact -J reaction,
##   and blade surface velocity v_body + omega x r.
## - Locked shaft -> 0 omega, 0 power, non-zero reaction torque.
## - BuoyantBody presets: wood floats to 60% draft, stone sinks, 50% equilibrium,
##   eccentric boat capsizing torque, and equal-and-opposite -J fluid reaction.

var _started: bool = false
var _phys_steps: int = 0
var _wheel: WaterwheelRig = null
var _wood: BuoyantBody = null
var _stone: BuoyantBody = null
var _half: BuoyantBody = null
var _boat: BuoyantBody = null
var _telemetry: Dictionary = {}


func _fail(reason: String) -> bool:
	printerr("FAIL live_208b " + reason)
	_cleanup()
	quit(1)
	return false


func _cleanup() -> void:
	for node: Node in [_wheel, _wood, _stone, _half, _boat]:
		if node != null and is_instance_valid(node):
			if node.get_parent() != null:
				node.get_parent().remove_child(node)
			node.queue_free()
	_wheel = null
	_wood = null
	_stone = null
	_half = null
	_boat = null


func _setup_scene() -> bool:
	var wheel_script: Resource = load("res://scripts/waterwheel_rig.gd")
	var buoyant_script: Resource = load("res://scripts/buoyant_body.gd")
	if wheel_script == null or buoyant_script == null:
		return _fail("load_scripts_failed")

	_wheel = WaterwheelRig.new()
	_wheel.name = "TestWaterwheelRig"
	_wheel.position = Vector3(0.0, 2.0, 0.0)
	_wheel.gear_damping_nm_s = 2.0
	_wheel.bearing_friction_nm = 0.25
	root.add_child(_wheel)

	_wood = BuoyantBody.new()
	_wood.name = "WoodCrate"
	_wood.auto_apply_in_physics = false
	_wood.apply_preset("wood_crate")
	_wood.fluid_surface_y = 0.0
	root.add_child(_wood)

	_stone = BuoyantBody.new()
	_stone.name = "StoneBlock"
	_stone.auto_apply_in_physics = false
	_stone.apply_preset("stone_block")
	_stone.fluid_surface_y = 0.0
	root.add_child(_stone)

	_half = BuoyantBody.new()
	_half.name = "HalfFloat"
	_half.auto_apply_in_physics = false
	_half.apply_preset("half_float")
	_half.fluid_surface_y = 0.0
	root.add_child(_half)

	_boat = BuoyantBody.new()
	_boat.name = "EccentricBoat"
	_boat.auto_apply_in_physics = false
	_boat.apply_preset("eccentric_boat")
	_boat.fluid_surface_y = 0.0
	root.add_child(_boat)

	return true


func _verify_buoyancy() -> bool:
	var dt: float = 1.0 / 60.0

	# 1. Wood crate (600 kg/m^3): floats upward when submerged, balanced at 60% draft (y = -0.1).
	_wood.global_position = Vector3(0.0, -1.0, 0.0)
	var wood_sub: Dictionary = _wood.evaluate_fluid_exchange(dt)
	if float(wood_sub["net_vertical_force_n"]) <= 0.0:
		return _fail("wood_crate_must_float_when_submerged")

	_wood.global_position = Vector3(0.0, -0.1, 0.0)
	var wood_eq: Dictionary = _wood.evaluate_fluid_exchange(dt)
	if absf(float(wood_eq["submerged_fraction"]) - 0.6) > 1e-3:
		return _fail("wood_crate_draft_mismatch: " + str(wood_eq["submerged_fraction"]))
	if absf(float(wood_eq["net_vertical_force_n"])) > 1.0:
		return _fail("wood_crate_equilibrium_force_nonzero: " + str(wood_eq["net_vertical_force_n"]))

	# 2. Stone block (2500 kg/m^3): sinks even when fully submerged.
	_stone.global_position = Vector3(2.0, -1.0, 0.0)
	var stone_sub: Dictionary = _stone.evaluate_fluid_exchange(dt)
	if float(stone_sub["net_vertical_force_n"]) >= 0.0:
		return _fail("stone_block_must_sink: " + str(stone_sub["net_vertical_force_n"]))

	# 3. Half-submerged equilibrium (500 kg/m^3 at y = surface_y).
	_half.global_position = Vector3(4.0, 0.0, 0.0)
	var half_eq: Dictionary = _half.evaluate_fluid_exchange(dt)
	if absf(float(half_eq["submerged_fraction"]) - 0.5) > 1e-3:
		return _fail("half_float_submerged_fraction_mismatch: " + str(half_eq["submerged_fraction"]))
	if absf(float(half_eq["net_vertical_force_n"])) > 1.0:
		return _fail("half_float_net_force_nonzero: " + str(half_eq["net_vertical_force_n"]))

	# 4. Eccentric boat: capsizing torque & equal-and-opposite -J fluid reaction.
	_boat.global_position = Vector3(6.0, 0.0, 0.0)
	_boat.fluid_velocity = Vector3(1.5, 0.0, 0.0)
	var boat_ex: Dictionary = _boat.evaluate_fluid_exchange(dt)
	var tau_buoy: Vector3 = boat_ex["buoyancy_torque_nm"]
	var j_body: Vector3 = boat_ex["body_linear_impulse_ns"]
	var j_fluid: Vector3 = boat_ex["fluid_reaction_impulse_ns"]
	if tau_buoy.length() <= 1.0:
		return _fail("eccentric_boat_missing_capsizing_torque: " + str(tau_buoy))
	if (j_body + j_fluid).length() > 1e-4:
		return _fail("buoyant_body_momentum_not_equal_and_opposite")

	_telemetry["wood_eq_submerged_fraction"] = float(wood_eq["submerged_fraction"])
	_telemetry["stone_net_force_n"] = float(stone_sub["net_vertical_force_n"])
	_telemetry["half_eq_net_force_n"] = float(half_eq["net_vertical_force_n"])
	_telemetry["boat_capsizing_torque_nm"] = tau_buoy.length()
	return true


func _physics_process(_delta: float) -> bool:
	if not _started:
		_started = true
		if not _setup_scene():
			return false
		if not _verify_buoyancy():
			return false
		return false

	_phys_steps += 1
	var contact_bottom: Vector3 = _wheel.get_wheel_center() + Vector3(0.0, -1.0, 0.0)

	# Phase 1 (steps 1..10): Still water -> 0 spin, 0 power.
	if _phys_steps == 10:
		var omega_still: float = _wheel.get_angular_velocity_rad_s()
		var power_still: float = _wheel.get_power_watts()
		if absf(omega_still) > 1e-5 or absf(power_still) > 1e-5:
			return _fail("still_water_fake_spin: omega=%s power=%s" % [str(omega_still), str(power_still)])
		_telemetry["still_water_omega"] = omega_still
		_telemetry["still_water_power_w"] = power_still
		_wheel.set_stream_connected(false)

	# Phase 2 (steps 11..20): Disconnected stream -> 0 spin, 0 power even under impulses.
	elif _phys_steps >= 11 and _phys_steps <= 20:
		var rxn_disc: Vector3 = _wheel.apply_fluid_impulse(contact_bottom, Vector3(30.0, 0.0, 0.0))
		if rxn_disc != Vector3.ZERO:
			return _fail("disconnected_stream_returned_nonzero_reaction")
		if _phys_steps == 20:
			var omega_disc: float = _wheel.get_angular_velocity_rad_s()
			var power_disc: float = _wheel.get_power_watts()
			if absf(omega_disc) > 1e-5 or absf(power_disc) > 1e-5:
				return _fail("disconnected_stream_fake_spin: omega=%s power=%s" % [str(omega_disc), str(power_disc)])
			_telemetry["disconnected_omega"] = omega_disc
			_telemetry["disconnected_power_w"] = power_disc
			_wheel.set_stream_connected(true)

	# Phase 3 (steps 21..35): Forward fluid impulse (+X at bottom paddle) -> +omega & exact -J.
	elif _phys_steps >= 21 and _phys_steps <= 35:
		var imp_fwd := Vector3(12.0, 0.0, 0.0)
		var rxn_fwd: Vector3 = _wheel.apply_fluid_impulse(contact_bottom, imp_fwd)
		if (imp_fwd + rxn_fwd).length() > 1e-5:
			return _fail("forward_impulse_reaction_mismatch")
		if _phys_steps == 35:
			var omega_fwd: float = _wheel.get_angular_velocity_rad_s()
			if omega_fwd <= 0.05:
				return _fail("forward_impulse_did_not_spin_positive: omega=" + str(omega_fwd))
			var v_surf: Vector3 = _wheel.get_blade_surface_velocity(contact_bottom)
			var expected_v: Vector3 = Vector3(0.0, 0.0, omega_fwd).cross(contact_bottom - _wheel.get_wheel_center())
			if (v_surf - expected_v).length() > 1e-3:
				return _fail("blade_surface_velocity_mismatch: got=%s expected=%s" % [str(v_surf), str(expected_v)])
			_telemetry["forward_omega_rad_s"] = omega_fwd

	# Phase 4 (steps 36..65): Reverse fluid impulse (-X at bottom paddle) -> -omega.
	elif _phys_steps >= 36 and _phys_steps <= 65:
		_wheel.apply_fluid_impulse(contact_bottom, Vector3(-18.0, 0.0, 0.0))
		if _phys_steps == 65:
			var omega_rev: float = _wheel.get_angular_velocity_rad_s()
			if omega_rev >= -0.05:
				return _fail("reverse_impulse_did_not_reverse_wheel: omega=" + str(omega_rev))
			_telemetry["reverse_omega_rad_s"] = omega_rev
			_wheel.set_shaft_locked(true)

	# Phase 5 (steps 66..75): Locked shaft -> 0 omega, 0 power, non-zero reaction torque.
	elif _phys_steps >= 66 and _phys_steps <= 75:
		_wheel.apply_fluid_impulse(contact_bottom, Vector3(12.0, 0.0, 0.0))
		if _phys_steps == 75:
			var tel: Dictionary = _wheel.get_telemetry()
			var omega_lock: float = float(tel["omega_rad_s"])
			var power_lock: float = float(tel["power_watts"])
			var rxn_tau: float = float(tel["reaction_torque_nm"])
			if absf(omega_lock) > 1e-5 or absf(power_lock) > 1e-5:
				return _fail("locked_shaft_moved_or_generated_power")
			if absf(rxn_tau) <= 1.0:
				return _fail("locked_shaft_missing_reaction_torque: " + str(rxn_tau))
			_telemetry["locked_omega_rad_s"] = omega_lock
			_telemetry["locked_reaction_torque_nm"] = rxn_tau

			print("LIVE_208B_TELEMETRY " + JSON.stringify(_telemetry))
			print("PASS live_208b")
			_cleanup()
			quit(0)

	return false
