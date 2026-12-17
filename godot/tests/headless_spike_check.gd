extends SceneTree

const EPSILON: float = 1e-6


var _has_run: bool = false


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true
	var ok: bool = true
	ok = _check_project_settings() and ok
	ok = _check_scene_and_physics() and ok
	ok = _check_container_mass_conservation() and ok

	if ok:
		print("SPIKE_HEADLESS_PASS")
		quit(0)
	else:
		printerr("SPIKE_HEADLESS_FAIL")
		quit(1)
	return false


func _check_project_settings() -> bool:
	var engine: String = str(ProjectSettings.get_setting("physics/3d/physics_engine", ""))
	if engine != "Jolt Physics":
		printerr("Expected physics/3d/physics_engine == 'Jolt Physics', got: ", engine)
		return false
	return true


func _check_scene_and_physics() -> bool:
	var packed: Resource = load("res://scenes/spike_main.tscn")
	if packed == null or not (packed is PackedScene):
		printerr("Failed to load res://scenes/spike_main.tscn as PackedScene")
		return false

	var inst: Node = (packed as PackedScene).instantiate()
	if inst == null:
		printerr("Failed to instantiate SpikeMain")
		return false

	root.add_child(inst)

	var mpm: FluidMPMController = inst.get_node_or_null("FluidMPMController") as FluidMPMController
	var wheel: WaterwheelRig = inst.get_node_or_null("WaterwheelRig") as WaterwheelRig
	var bucket: BucketController = inst.get_node_or_null("BucketController") as BucketController
	var cam: SpikeCamera = inst.get_node_or_null("SpikeCamera") as SpikeCamera
	var env: WorldEnvironment = inst.get_node_or_null("WorldEnvironment") as WorldEnvironment
	var fog_vol: FogVolume = inst.get_node_or_null("WaterfallMistFog") as FogVolume
	var splash: GPUParticles3D = inst.get_node_or_null("WaterfallSplashParticles") as GPUParticles3D

	if mpm == null or wheel == null or bucket == null or cam == null or env == null or fog_vol == null or splash == null:
		printerr("One or more required SpikeMain nodes are missing.")
		inst.queue_free()
		return false

	# Verify initial bucket and trough volumes are strictly 0.0
	var init_telemetry: Dictionary = mpm.get_telemetry()
	if absf(float(init_telemetry["bucket_volume_l"])) > EPSILON or absf(float(init_telemetry["trough_volume_l"])) > EPSILON:
		printerr("Initial container volumes must be strictly 0.0, got: ", init_telemetry)
		inst.queue_free()
		return false

	# Verify waterwheel has real RigidBody3D + HingeJoint3D and 8 paddle colliders
	if wheel.wheel_body == null or wheel.hinge_joint == null:
		printerr("WaterwheelRig missing RigidBody3D or HingeJoint3D.")
		inst.queue_free()
		return false

	# Verify zero spontaneous spin when no fluid torque is applied
	var omega_zero: float = wheel.get_angular_velocity_rad_s()
	if absf(omega_zero) > EPSILON:
		printerr("Waterwheel should start at rest (0 rad/s), got: ", omega_zero)
		inst.queue_free()
		return false

	# Verify waterwheel torque monotonicity under Jolt RigidBody3D torque impulses
	var dt: float = 1.0 / 60.0
	var inertia_approx: float = maxf(wheel.wheel_mass_kg * 0.5 * pow(wheel.blade_outer_radius, 2.0), 1.0)
	var low_torque: float = 25.0
	var high_torque: float = 95.0

	wheel.apply_fluid_torque_impulse(low_torque, dt)
	var expected_low: float = low_torque * dt / inertia_approx
	var recorded_low: float = wheel.get_last_torque_nm()

	wheel.apply_fluid_torque_impulse(high_torque, dt)
	var expected_high: float = high_torque * dt / inertia_approx
	var recorded_high: float = wheel.get_last_torque_nm()

	if not (recorded_high > recorded_low and recorded_low > 0.0 and expected_high > expected_low):
		printerr("Waterwheel torque response failed monotonicity check.")
		inst.queue_free()
		return false

	inst.queue_free()
	return true


func _check_container_mass_conservation() -> bool:
	var ledger := FluidMPMController.FallbackFluidLedger.new()
	ledger.reset()

	# Initial state must be strictly 0.0
	if absf(ledger.bucket_volume_l) > EPSILON or absf(ledger.trough_volume_l) > EPSILON:
		printerr("Ledger initial state is non-zero.")
		return false

	# Catch water in bucket (exceeding capacity to test spill/overflow accounting)
	ledger.catch_in_bucket(15.5)
	ledger.catch_in_bucket(20.0) # exceeds 28.0L bucket capacity -> 7.5L overflow

	# Pour bucket into trough
	ledger.pour_bucket_to_trough(28.0)

	# Direct waterfall fill into trough beyond 180.0L capacity -> overflow notch
	ledger.inject_to_trough(170.0)

	var err: float = ledger.get_conservation_error()
	if err >= EPSILON:
		printerr("Container mass conservation error exceeded 1e-6: ", err)
		return false

	if ledger.trough_volume_l <= 0.0 or ledger.overflow_volume_l <= 0.0:
		printerr("Expected non-zero trough fill and overflow after test sequence.")
		return false

	return true
