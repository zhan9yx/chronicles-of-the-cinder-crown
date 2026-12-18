extends SceneTree

## Live RenderingDevice acceptance test harness for Seat 208A (M2 Wave 208).
## Supports `-- --case 208a`.
## - Instantiates FluidMPMController with a real RenderingDevice.
## - Dispatches compute passes (clear -> p2g -> grid_update -> g2p -> reduce) with real RD barriers.
## - Verifies zero per-frame full-buffer sync and frozen ReductionOutput decode.
## - Leaves ring slots actively SUBMITTED mid-flight, calls cleanup(), and asserts
##   0 RID leaks via RdLifetime before exiting 0.

var _has_started: bool = false
var _case_name: String = "208a"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_208a()
	if ok:
		print("PASS live_208a case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_208a case=%s reason=%s" % [_case_name, _failure_reason])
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
	return "208a"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_208a() -> bool:
	var local_rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	var owns_local_rd: bool = (local_rd != null)
	var rd: RenderingDevice = local_rd if owns_local_rd else RenderingServer.get_rendering_device()
	if rd == null:
		return _fail("rendering_device_unavailable")

	var ctrl: FluidMPMController = FluidMPMController.new()
	var init_ok: bool = ctrl.initialize_with_rd(rd, {
		"quality_tier": "low",
		"max_particles": 256,
		"tile_interior_dim": 8,
		"halo_cells": 2,
		"tile_slots": 1,
		"max_colliders": 4,
		"max_body_records": 4,
		"max_spawns": 16,
		"cell_size_m": 0.1,
	})
	if not init_ok:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("controller_initialize_with_rd_failed")

	if not ctrl.get_particle_buffer_rid().is_valid():
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("particle_buffer_rid_invalid")

	var counts_after_init: Dictionary = ctrl.get_rd_lifetime_counts()
	var allocated_init: int = int(counts_after_init.get("allocated_total", 0))
	if int(counts_after_init.get("total", 0)) <= 0 or allocated_init <= 0:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("rd_lifetime_not_tracking_resources")

	var tiles: Array = [{
		"origin_cell": Vector3i(0, 0, 0),
		"tile_id": 0,
		"interior_dim": 8,
		"halo_cells": 2,
		"dim_with_halo": 12,
		"grid_cell_offset": 0,
		"particle_range_start": 0,
		"particle_range_count": 4,
		"spawn_range_start": 0,
		"spawn_range_count": 4,
		"collider_range_start": 0,
		"collider_range_count": 1,
	}]

	var bodies: Array = [{
		"body_key": 101,
		"boundary_id": 7,
		"record_slot": 0,
		"shape_type": FluidGpuContract.SHAPE_THIN_SHELL_PLANE,
		"center": Vector3(0.4, 0.2, 0.4),
		"radius": 0.0,
		"half_extents": Vector3(0.0, 1.0, 0.0),
		"half_thickness": 0.0,
		"friction": 0.05,
		"restitution": 0.0,
	}]

	var spawns: Array = [
		{"position": Vector3(0.35, 0.45, 0.35), "mass_kg": 0.125, "velocity": Vector3(0.0, -0.5, 0.0), "target_particle_slot": 0, "tile_slot": 0, "source_boundary_id": 7},
		{"position": Vector3(0.45, 0.45, 0.35), "mass_kg": 0.125, "velocity": Vector3(0.0, -0.5, 0.0), "target_particle_slot": 1, "tile_slot": 0, "source_boundary_id": 7},
		{"position": Vector3(0.35, 0.45, 0.45), "mass_kg": 0.125, "velocity": Vector3(0.0, -0.5, 0.0), "target_particle_slot": 2, "tile_slot": 0, "source_boundary_id": 7},
		{"position": Vector3(0.45, 0.45, 0.45), "mass_kg": 0.125, "velocity": Vector3(0.0, -0.5, 0.0), "target_particle_slot": 3, "tile_slot": 0, "source_boundary_id": 7},
	]

	# Step 1: dispatch with authorized spawns and read back compact reduction buffer
	var f1: int = ctrl.dispatch_step_ticket({
		"ticket_id": "live_208a_step_1",
		"epoch": 1,
		"tick": 1,
		"seq": 1,
		"substep_count": 2,
		"substep_dt_s": 0.002,
		"spawn_range_start": 0,
	}, tiles, bodies, spawns)
	if f1 <= 0:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("dispatch_step_1_failed")

	# Verify zero forced full-buffer sync occurred inside dispatch_step_ticket
	var q: FluidStepQueue = ctrl.get_step_queue()
	var q_stats_mid: Dictionary = q.get_stats()
	if int(q_stats_mid.get("forced_full_sync_count", -1)) != 0:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("forced_full_sync_detected")

	# For local RD verification only, submit and sync once to inspect the compact reduction output
	if owns_local_rd:
		rd.submit()
		rd.sync()
	var slot1: Dictionary = q.get_slot_by_fence(f1)
	var rb1_rid: RID = q.get_slot_buffer_rid(int(slot1.get("slot_id", -1)))
	var raw1: PackedByteArray = rd.buffer_get_data(rb1_rid)
	var decoded1: Dictionary = FluidGpuContract.unpack_reduction_output(raw1)
	if not bool(decoded1.get("ok", false)):
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("reduction_output_decode_failed:" + str(decoded1.get("error", "")))

	var hdr1: Dictionary = decoded1["header"] as Dictionary
	if int(hdr1.get("layout_ver", 0)) != 1 or int(hdr1.get("record_stride_bytes", 0)) != 64 or int(hdr1.get("unit_code", 0)) != 1:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("reduction_header_contract_mismatch")
	if int(hdr1.get("count", 0)) != 4:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("expected_4_active_particles_got_%d" % int(hdr1.get("count", 0)))

	# Complete slot 1 through READY -> CONSUMED -> recycled FREE
	if not q.mark_slot_ready(f1, raw1, 1):
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("mark_slot_1_ready_failed")
	var consumed: Array[Dictionary] = ctrl.poll_completed_steps(1)
	if consumed.size() != 1 or ctrl.get_active_particle_count() != 4:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("poll_completed_steps_mismatch")

	# Step 2 & 3: dispatch two more steps and intentionally leave them SUBMITTED mid-flight
	var f2: int = ctrl.dispatch_step_ticket({
		"ticket_id": "live_208a_step_2",
		"epoch": 1,
		"tick": 2,
		"seq": 2,
		"substep_count": 1,
		"substep_dt_s": 0.002,
	}, tiles, bodies, [])
	var f3: int = ctrl.dispatch_step_ticket({
		"ticket_id": "live_208a_step_3",
		"epoch": 1,
		"tick": 3,
		"seq": 3,
		"substep_count": 1,
		"substep_dt_s": 0.002,
	}, tiles, bodies, [])
	if f2 <= f1 or f3 <= f2:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("midflight_dispatch_failed")

	if q.get_inflight_count() != 2:
		ctrl.cleanup()
		ctrl.free()
		if owns_local_rd:
			rd.free()
		return _fail("expected_2_submitted_slots_before_midflight_exit")

	if owns_local_rd:
		rd.submit()
		rd.sync()

	# Mid-flight teardown while 2 ring slots are still SUBMITTED: must retire cleanly with 0 RID leaks
	ctrl.cleanup()

	var counts_after_cleanup: Dictionary = ctrl.get_rd_lifetime_counts()
	var active_total: int = int(counts_after_cleanup.get("total", -1))
	var freed_total: int = int(counts_after_cleanup.get("freed_total", -1))
	var alloc_total: int = int(counts_after_cleanup.get("allocated_total", -1))
	var q_stats_end: Dictionary = q.get_stats()
	var end_states: Dictionary = q_stats_end.get("state_counts", {}) as Dictionary

	ctrl.free()
	if owns_local_rd:
		rd.free()

	if active_total != 0:
		return _fail("rd_rid_leak_detected_active_%d" % active_total)
	if alloc_total <= 0 or freed_total != alloc_total:
		return _fail("rd_freed_mismatch_alloc_%d_freed_%d" % [alloc_total, freed_total])
	if not bool(q_stats_end.get("is_shutting_down", false)) or int(end_states.get(FluidStepQueue.STATE_SUBMITTED, -1)) != 0:
		return _fail("queue_not_cleanly_drained_on_midflight_exit")

	return true
