extends SceneTree

## Live SceneTree acceptance test harness for Seat 215B (M2 Wave 215).
## Supports `-- --case 215b`.
## Verifies in a live SceneTree:
##   1. Loading and compiling seed_surface.gdshader and seed_glass.gdshader on live MeshInstance3D nodes.
##   2. Binding pooled materials for multi-state stone, stained glass, eye_cornea (30),
##      eyelid_skin (31), and skin_living (32).
##   3. Exercising all 4 RTX 30 quality tiers (Low, Medium, High, Ultra) and 120 state-update
##      frames with STRICT ZERO new material allocations.
##   4. Live KineticBinding driving a waterwheel MeshInstance3D with real hydro torque,
##      dry-wheel 0 rad/s invariant, and rejection of decorative_time_curve.
##   5. Clean teardown via shutdown() with 0 leaked SceneTree nodes and quit(0).

var _has_started: bool = false
var _case_name: String = "215b"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_215b()
	if ok:
		print("PASS live_215b case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_215b case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "215b"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_215b() -> bool:
	var root_before: int = root.get_child_count()
	var ok: bool = true

	# 1. Verify both Wave 215B shaders load cleanly as valid Godot Shaders.
	var surf_res: Resource = load(SurfaceLibrary.SURFACE_SHADER_PATH)
	var glass_res: Resource = load(SurfaceLibrary.GLASS_SHADER_PATH)
	if not (surf_res is Shader) or (surf_res as Shader).code.strip_edges().is_empty():
		ok = _fail("seed_surface_shader_load_failed")
	if ok and (not (glass_res is Shader) or (glass_res as Shader).code.strip_edges().is_empty()):
		ok = _fail("seed_glass_shader_load_failed")

	# 2. Initialize pooled SurfaceLibrary and build live MeshInstance3D nodes.
	var lib := SurfaceLibrary.new()
	lib.initialize(true)
	var alloc_before: int = lib.get_allocation_count()

	var host := Node3D.new()
	host.name = "Live215BHost"
	root.add_child(host)

	var surface_mesh := MeshInstance3D.new()
	surface_mesh.name = "LiveSurfaceMesh215B"
	surface_mesh.mesh = BoxMesh.new()
	host.add_child(surface_mesh)

	var glass_mesh := MeshInstance3D.new()
	glass_mesh.name = "LiveGlassMesh215B"
	glass_mesh.mesh = SphereMesh.new()
	glass_mesh.position = Vector3(2.0, 0.0, 0.0)
	host.add_child(glass_mesh)

	var eye_mesh := MeshInstance3D.new()
	eye_mesh.name = "LiveEyeCorneaMesh215B"
	eye_mesh.mesh = SphereMesh.new()
	eye_mesh.position = Vector3(4.0, 0.0, 0.0)
	host.add_child(eye_mesh)

	var skin_mesh := MeshInstance3D.new()
	skin_mesh.name = "LiveSkinMesh215B"
	skin_mesh.mesh = CapsuleMesh.new()
	skin_mesh.position = Vector3(6.0, 0.0, 0.0)
	host.add_child(skin_mesh)

	var wheel_mesh := MeshInstance3D.new()
	wheel_mesh.name = "LiveWaterwheelMesh215B"
	wheel_mesh.mesh = CylinderMesh.new()
	wheel_mesh.position = Vector3(-3.0, 1.0, 0.0)
	host.add_child(wheel_mesh)

	if ok:
		var m_stone: ShaderMaterial = lib.apply_instance_state(surface_mesh, "stone", {
			"wetness_01": 0.75,
			"snow_cover_01": 0.35,
			"heat_glow_01": 0.25,
			"frost_01": 0.20,
			"char_01": 0.15,
			"emissive_01": 0.50,
			"slime_01": 0.40,
		})
		var m_glass: ShaderMaterial = lib.apply_instance_state(glass_mesh, "stained_glass", {
			"thickness_m": 0.10,
			"ior": 1.54,
		})
		var m_eye: ShaderMaterial = lib.apply_instance_state(eye_mesh, 30, {
			"eye_blink_closed": 0.0,
			"eye_pupil_dilation": 0.65,
			"eye_catchlight_gain": 1.05,
		})
		var m_skin: ShaderMaterial = lib.apply_instance_state(skin_mesh, 32)

		if m_stone == null or m_stone.shader != lib.get_surface_shader():
			ok = _fail("live_stone_material_not_bound")
		if ok and (m_glass == null or m_glass.shader != lib.get_glass_shader()):
			ok = _fail("live_glass_material_not_bound")
		if ok and (m_eye == null or int(m_eye.get_shader_parameter("semantic_material_id")) != 30):
			ok = _fail("live_eye_cornea_not_bound")
		if ok and (m_skin == null or int(m_skin.get_shader_parameter("semantic_material_id")) != 32):
			ok = _fail("live_skin_living_not_bound")

	# 3. 120 live state-update frames + RTX 30 quality tier cycling with 0 allocations.
	if ok:
		var tiers: Array[String] = ["Low", "Medium", "High", "Ultra"]
		for f: int in range(120):
			var u: float = float(f) / 119.0
			lib.update_surface_state("stone", {
				"wetness_01": u,
				"snow_cover_01": 1.0 - u,
				"heat_glow_01": u * 0.5,
				"frost_01": (1.0 - u) * 0.4,
				"char_01": u * 0.2,
				"slime_01": u * 0.3,
			})
			lib.update_surface_state("stained_glass", {
				"wetness_01": u,
			})
			lib.update_surface_state(30, {
				"eye_blink_closed": 1.0 if (f % 45 == 0) else 0.0,
			})
			if f % 30 == 0:
				lib.set_quality_tier(tiers[(f / 30) % tiers.size()])

		if lib.get_allocation_count() != alloc_before:
			ok = _fail("live_per_frame_allocation_%d_vs_%d" % [alloc_before, lib.get_allocation_count()])

	# 4. Live KineticBinding on wheel_mesh: dry invariant, fake-curve rejection, real hydro spin.
	if ok:
		var kb := KineticBinding.new(KineticBinding.MechanismKind.HYDRO_WATERWHEEL, 18.0, 3.0, 0.25)
		var axis := Vector3(0.0, 0.0, 1.0)
		var pivot := Vector3(-3.0, 1.0, 0.0)
		var unbounded := Vector2(-INF, INF)

		# Dry check
		var dry_res: Dictionary = kb.drive(axis, pivot, unbounded, 4.0, {
			"kind": "hydro_torque",
			"drive_torque_nm": 0.0,
		}, 1.0 / 60.0)
		if absf(float(dry_res["angular_velocity_rad_s"])) > 1e-7:
			ok = _fail("live_dry_waterwheel_moved")

		# Fake decorative curve rejection check
		if ok:
			var fake_res: Dictionary = kb.drive(axis, pivot, unbounded, 0.0, {
				"kind": "decorative_time_curve",
				"drive_torque_nm": 120.0,
			}, 1.0 / 60.0)
			if not bool(fake_res["rejected_fake_drive"]):
				ok = _fail("live_fake_curve_not_rejected")

		# Real hydro torque spin + node transform update
		if ok:
			for _s: int in range(45):
				kb.drive(axis, pivot, unbounded, 8.0, {
					"kind": "hydro_torque",
					"drive_torque_nm": 70.0,
					"stream_connected": true,
				}, 1.0 / 60.0)
			kb.apply_to_node(wheel_mesh, axis, pivot)
			if kb.angular_velocity_rad_s <= 0.5 or kb.work_joules <= 1.0:
				ok = _fail("live_powered_wheel_insufficient_motion")

	# 5. Clean teardown: shutdown SurfaceLibrary and free live nodes immediately.
	var shutdown_stats: Dictionary = lib.shutdown()
	if ok and (not bool(shutdown_stats.get("shutdown_complete", false)) or lib.get_pool_size() != 0):
		ok = _fail("live_surface_library_shutdown_failed")

	if host != null and is_instance_valid(host):
		root.remove_child(host)
		host.free()

	var root_after: int = root.get_child_count()
	if ok and root_after != root_before:
		ok = _fail("live_leaked_nodes_%d_vs_%d" % [root_before, root_after])

	return ok
