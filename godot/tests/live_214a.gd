extends SceneTree

## Live RenderingDevice acceptance test harness for Seat 214A (M2 Wave 214).
## Supports `-- --case 214a`.
## Verifies:
##   1. Compiling res://shaders/cloth_constraints.glsl on a live RenderingDevice.
##   2. Dispatching XPBD distance-constraint, capsule-collision, and pin-lock compute passes.
##   3. GPU readback confirming exact 0.0 pin drift on pinned vertices (inv_mass == 0.0)
##      and strict capsule anti-penetration on unpinned vertices.
##   4. Exercising ClothRig CPU/LOD transitions, wetness/frozen modulation, and teleport_reset.
##   5. Calling ClothRig.unequip_and_release(rd, lifetime) and verifying 0 RID leaks via RdLifetime.

var _has_started: bool = false
var _case_name: String = "214a"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_214a()
	if ok:
		print("PASS live_214a case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_214a case=%s reason=%s" % [_case_name, _failure_reason])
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
	return "214a"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_214a() -> bool:
	var root_children_before: int = root.get_child_count()
	var rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	if rd == null:
		return _fail("create_local_rendering_device_returned_null")

	var lifetime := RdLifetime.new()
	var rig := ClothRig.new()
	rig.name = "LiveClothRig214A"
	root.add_child(rig)

	var pose := Transform3D(Basis.IDENTITY, Vector3(2.0, 0.0, -1.5))
	rig.setup_cape_benchmark(pose)

	var ok: bool = true

	# 1. Compile cloth_constraints.glsl and initialize GPU buffers tracked in RdLifetime
	if not rig.init_gpu_resources(rd, lifetime, ClothRig.CLOTH_SHADER_PATH):
		ok = _fail("init_gpu_resources_failed")

	# 2. Place an unpinned vertex inside a torso capsule and verify GPU collision + 0 pin drift
	var torso_a: Vector3 = pose * Vector3(0.0, 0.72, 0.0)
	var torso_b: Vector3 = pose * Vector3(0.0, 1.32, 0.0)
	var capsule_radius: float = 0.22
	var colliders: Array = [
		{
			"kind": "capsule",
			"a": torso_a,
			"b": torso_b,
			"radius": capsule_radius,
		},
		{
			"kind": "neck_keepout",
			"center": pose * Vector3(0.0, 1.46, 0.02),
			"radius": 0.11,
		},
	]

	var pin_indices: PackedInt32Array = rig.get_pin_indices()
	var expected_pins: Array[Vector3] = []
	var initial_positions: PackedVector3Array = rig.get_positions()
	for p_idx: int in pin_indices:
		expected_pins.append(initial_positions[p_idx])

	# Force an unpinned mid-cape vertex directly inside the torso capsule
	var probe_idx: int = 24
	if ok and probe_idx < rig.get_vertex_count():
		rig.set_vertex_position_for_test(probe_idx, pose * Vector3(0.0, 1.0, 0.0))
		if not rig.sync_gpu_buffers(rd, pose, colliders):
			ok = _fail("sync_gpu_buffers_failed")
		if ok and not rig.dispatch_gpu_pass(rd, ClothRig.GPU_MODE_CONSTRAINTS, 1.0 / 60.0):
			ok = _fail("dispatch_gpu_constraints_failed")
		if ok and not rig.dispatch_gpu_pass(rd, ClothRig.GPU_MODE_COLLIDERS, 1.0 / 60.0):
			ok = _fail("dispatch_gpu_colliders_failed")
		if ok and not rig.dispatch_gpu_pass(rd, ClothRig.GPU_MODE_PIN_LOCK, 1.0 / 60.0):
			ok = _fail("dispatch_gpu_pin_lock_failed")

	var gpu_pin_drift: float = 0.0
	var gpu_probe_dist: float = 0.0
	if ok:
		var readback: PackedVector3Array = rig.readback_gpu_positions(rd)
		if readback.size() != rig.get_vertex_count():
			ok = _fail("gpu_readback_size_mismatch")
		else:
			for i: int in range(pin_indices.size()):
				var idx: int = pin_indices[i]
				gpu_pin_drift = maxf(gpu_pin_drift, readback[idx].distance_to(expected_pins[i]))
			if gpu_pin_drift > 1e-6:
				ok = _fail("gpu_pin_drift_nonzero:%f" % gpu_pin_drift)

			var probe_pos: Vector3 = readback[probe_idx]
			var seg_closest: Vector3 = _closest_on_seg(probe_pos, torso_a, torso_b)
			gpu_probe_dist = probe_pos.distance_to(seg_closest)
			if gpu_probe_dist < capsule_radius - 1e-4:
				ok = _fail("gpu_capsule_penetration:%f" % gpu_probe_dist)

	# 3. Exercise CPU advance, wetness/frozen, LOD switch, and teleport_reset
	if ok:
		rig.set_wetness_frozen(0.6, 0.4)
		var diag_near: Dictionary = rig.advance(pose, Vector3(1.5, 0.0, 3.0), colliders, 1.0 / 60.0)
		if float(diag_near.get("pin_drift_m", 1.0)) > 1e-6:
			ok = _fail("cpu_near_pin_drift")
		if int(diag_near.get("neck_penetrations", 1)) != 0:
			ok = _fail("cpu_near_neck_penetration")

		rig.set_lod_mode(ClothRig.LOD_FAR_BONE_WIND, pose)
		var diag_far: Dictionary = rig.advance(pose, Vector3(1.5, 0.0, 3.0), colliders, 1.0 / 60.0)
		if float(diag_far.get("pin_drift_m", 1.0)) > 1e-6:
			ok = _fail("cpu_far_pin_drift")

		var tele_pose := Transform3D(Basis.IDENTITY, Vector3(450.0, 12.0, -220.0))
		rig.set_lod_mode(ClothRig.LOD_NEAR_XPBD, tele_pose)
		rig.teleport_reset(tele_pose)
		var diag_tele: Dictionary = rig.advance(tele_pose, Vector3.ZERO, [], 1.0 / 60.0)
		if float(diag_tele.get("pin_drift_m", 1.0)) > 1e-6:
			ok = _fail("cpu_teleport_pin_drift")

	# 4. Unequip and release all GPU RIDs + mesh; verify 0 RID leaks via RdLifetime
	var rel_report: Dictionary = rig.unequip_and_release(rd, lifetime)
	var active_counts: Dictionary = lifetime.get_active_counts()

	if rig.get_parent() != null:
		rig.get_parent().remove_child(rig)
	rig.free()
	rd.free()

	if ok and int(rel_report.get("freed_rids", 0)) < 7:
		ok = _fail("unexpected_freed_rid_count:%d" % int(rel_report.get("freed_rids", 0)))
	if ok and int(active_counts.get("total", -1)) != 0:
		ok = _fail("rid_leak_detected:%s" % JSON.stringify(active_counts))
	if ok and root.get_child_count() != root_children_before:
		ok = _fail("scene_tree_node_leak")

	if ok:
		var telemetry: Dictionary = {
			"case": _case_name,
			"gpu_pin_drift_m": gpu_pin_drift,
			"gpu_probe_capsule_dist_m": gpu_probe_dist,
			"freed_rids": int(rel_report.get("freed_rids", 0)),
			"active_rids_after_unequip": int(active_counts.get("total", -1)),
		}
		print("LIVE_214A_TELEMETRY " + JSON.stringify(telemetry))

	return ok


func _closest_on_seg(p: Vector3, a: Vector3, b: Vector3) -> Vector3:
	var ab: Vector3 = b - a
	var d2: float = ab.length_squared()
	if d2 <= 1e-12:
		return a
	return a + ab * clampf((p - a).dot(ab) / d2, 0.0, 1.0)
