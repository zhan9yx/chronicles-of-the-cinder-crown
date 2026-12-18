extends SceneTree

## Headless acceptance test harness for Seat 208A (M2 Wave 208).
## Verifies FluidGpuContract byte offsets and 16B alignment, workgroup tail-item math,
## FluidStepQueue state transitions (free -> submitted -> ready -> consumed),
## single-consumption enforcement, stale-epoch isolation, congestion CPU fallback
## with same-ticket GPU invalidation, quality-tier budgets, and static absence of M0 hacks.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 208a %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 208a %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var ok: bool = true
	if ok:
		ok = _case_contract_offsets_and_packers()
	if ok:
		ok = _case_workgroup_tail_math()
	if ok:
		ok = _case_ring_queue_lifecycle_and_ordering()
	if ok:
		ok = _case_single_consumption_and_stale_epoch()
	if ok:
		ok = _case_congestion_fallback_and_ticket_invalidation()
	if ok:
		ok = _case_controller_quality_tiers_and_static_purge_audit()
	return ok


func _case_contract_offsets_and_packers() -> bool:
	var report: Dictionary = FluidGpuContract.validate_layout_contract()
	if not bool(report.get("ok", false)):
		return _fail("validate_layout_contract_failed:" + str(report.get("errors", [])))

	var report_alias: Dictionary = FluidGpuContract.validate_offsets()
	if not bool(report_alias.get("ok", false)):
		return _fail("validate_offsets_failed")

	# Verify exact UBO offsets against frozen MpmSimParams std140 layout
	var ubo: PackedByteArray = FluidGpuContract.pack_sim_params({
		"domain_origin": Vector3(-5.0, 0.0, -5.0),
		"cell_size_m": 0.125,
		"substep_dt_s": 0.002,
		"gravity_y_m_s2": -9.81,
		"cfl_max": 0.5,
		"rest_density_kg_m3": 1000.0,
		"bulk_modulus_pa": 2500.0,
		"gamma_eos": 7.0,
		"viscosity_pa_s": 0.01,
		"particle_mass_kg": 0.125,
		"max_density_ratio": 2.5,
		"fp_scale": 10000.0,
		"epoch": (2 << 32) | 17,
		"tick": (4 << 32) | 99,
		"seq": 13,
		"substep": 1,
		"inject_target_substep": 0,
		"active_tile_count": 3,
		"particle_capacity": 4096,
		"active_particle_count": 1024,
		"collider_count": 5,
		"boundary_record_count": 5,
		"tile_interior_dim": 16,
		"halo_cells": 3,
		"spawn_range_start": 100,
		"spawn_range_count": 16,
		"collider_range_start": 0,
		"collider_range_count": 5,
		"output_record_capacity": 6,
		"total_grid_cells": 31944,
		"flags_init": FluidGpuContract.FLAG_OK,
		"unit_code": FluidGpuContract.REDUCE_UNIT_CODE_SI,
		"max_fp_abs": 1.0e9,
		"min_j_ratio": 0.4,
		"max_j_ratio": 2.0,
		"wall_friction": 0.08,
		"domain_size": Vector3(10.0, 10.0, 10.0),
		"boundary_margin_cells": 1.0,
	})
	if ubo.size() != 192:
		return _fail("ubo_size_not_192")
	if absf(ubo.decode_float(12) - 0.125) > 1e-6:
		return _fail("ubo_cell_size_offset_12_mismatch")
	if ubo.decode_u32(64) != 17 or ubo.decode_u32(68) != 2:
		return _fail("ubo_epoch_offset_64_mismatch")
	if ubo.decode_u32(72) != 99 or ubo.decode_u32(76) != 4:
		return _fail("ubo_tick_offset_72_mismatch")
	if ubo.decode_u32(80) != 13 or ubo.decode_u32(84) != 1 or ubo.decode_u32(92) != 3:
		return _fail("ubo_step_meta_offset_80_mismatch")
	if ubo.decode_u32(96) != 4096 or ubo.decode_u32(108) != 5:
		return _fail("ubo_counts_offset_96_mismatch")
	if ubo.decode_u32(112) != 16 or ubo.decode_u32(116) != 3 or ubo.decode_u32(120) != 22 or ubo.decode_u32(124) != 10648:
		return _fail("ubo_tile_layout_offset_112_mismatch")
	if ubo.decode_u32(128) != 100 or ubo.decode_u32(132) != 16:
		return _fail("ubo_spawn_range_offset_128_mismatch")
	if ubo.decode_u32(144) != 6 or ubo.decode_u32(156) != 1:
		return _fail("ubo_reduce_meta_offset_144_mismatch")
	if absf(ubo.decode_float(188) - 1.0) > 1e-6:
		return _fail("ubo_boundary_margin_offset_188_mismatch")

	# Verify SSBO packers exact sizes & uvec4 IDs
	var p_buf: PackedByteArray = FluidGpuContract.pack_particle({
		"position": Vector3(1.0, 2.0, 3.0),
		"mass_kg": 0.125,
		"tile_slot": 2,
		"particle_flags": FluidGpuContract.PFLAG_ACTIVE,
	})
	if p_buf.size() != 112 or p_buf.decode_u32(96) != 2 or p_buf.decode_u32(100) != FluidGpuContract.PFLAG_ACTIVE:
		return _fail("pack_particle_layout_mismatch")

	var t_buf: PackedByteArray = FluidGpuContract.pack_tile({
		"origin_cell": Vector3i(-16, 0, 16),
		"tile_id": 7,
		"interior_dim": 16,
		"halo_cells": 3,
	})
	if t_buf.size() != 64 or t_buf.decode_s32(0) != -16 or t_buf.decode_s32(12) != 7 or t_buf.decode_u32(24) != 22:
		return _fail("pack_tile_layout_mismatch")

	var s_buf: PackedByteArray = FluidGpuContract.pack_spawn({
		"position": Vector3(0.5, 1.5, 0.5),
		"mass_kg": 0.125,
		"target_particle_slot": 12,
		"tile_slot": 1,
		"source_boundary_id": 9,
	})
	if s_buf.size() != 48 or s_buf.decode_u32(32) != 12 or s_buf.decode_u32(44) != 9:
		return _fail("pack_spawn_layout_mismatch")

	var col_key: int = (0x00ABCDEF << 32) | 0x13579BDF
	var c_buf: PackedByteArray = FluidGpuContract.pack_collider({
		"body_key": col_key,
		"boundary_id": 42,
		"record_slot": 3,
		"shape_type": FluidGpuContract.SHAPE_BOX,
	})
	if c_buf.size() != 96 or c_buf.decode_u32(0) != 0x13579BDF or c_buf.decode_u32(4) != 0x00ABCDEF or c_buf.decode_u32(16) != FluidGpuContract.SHAPE_BOX:
		return _fail("pack_collider_layout_mismatch")

	var a_buf: PackedByteArray = FluidGpuContract.pack_body_accum({
		"body_key": col_key,
		"boundary_id": 42,
		"contact_count": 4,
	})
	if a_buf.size() != 64 or a_buf.decode_u32(8) != 42 or a_buf.decode_s32(28) != 4:
		return _fail("pack_body_accum_layout_mismatch")

	# Verify ReductionOutput header + record decode (uvec4 IDs, never float IDs)
	var red_bytes: PackedByteArray = FluidGpuContract.pack_reduction_output(
		{"epoch": 8, "tick": 55, "seq": 2, "substep": 1, "count": 10, "flags": FluidGpuContract.FLAG_OK},
		[
			{"body_key": 0, "boundary_id": 0, "crossed_mass_kg": 1.25, "substep_dt_s": 0.002},
			{"body_key": col_key, "boundary_id": 42, "crossed_mass_kg": 0.5, "linear_impulse_ns": Vector3(0.0, -2.5, 0.0), "substep_dt_s": 0.002},
		]
	)
	if red_bytes.size() != 48 + 2 * 64:
		return _fail("reduction_output_byte_size_mismatch")
	var decoded: Dictionary = FluidGpuContract.unpack_reduction_output(red_bytes)
	if not bool(decoded.get("ok", false)):
		return _fail("unpack_reduction_output_failed:" + str(decoded.get("error", "")))
	var hdr: Dictionary = decoded["header"] as Dictionary
	var recs: Array = decoded["records"] as Array
	if int(hdr["layout_ver"]) != 1 or int(hdr["record_stride_bytes"]) != 64 or int(hdr["unit_code"]) != 1 or recs.size() != 2:
		return _fail("unpack_reduction_header_mismatch")
	var rec1: Dictionary = recs[1] as Dictionary
	if int(rec1["body_key"]) != col_key or int(rec1["boundary_id"]) != 42:
		return _fail("unpack_reduction_uvec4_key_mismatch")

	_cases_passed += 1
	return true


func _case_workgroup_tail_math() -> bool:
	var cases: Array[Array] = [
		[0, 0],
		[1, 1],
		[63, 1],
		[64, 1],
		[65, 2],
		[127, 2],
		[128, 2],
		[129, 3],
		[25000, 391],
	]
	for pair: Array in cases:
		var n: int = int(pair[0])
		var expected: int = int(pair[1])
		var got: int = FluidGpuContract.compute_workgroup_count(n, 64)
		if got != expected:
			return _fail("workgroup_tail_mismatch_n_%d_got_%d_exp_%d" % [n, got, expected])

	_cases_passed += 1
	return true


func _case_ring_queue_lifecycle_and_ordering() -> bool:
	var q: FluidStepQueue = FluidStepQueue.new(3, 1)

	var f1: int = q.record_step({"ticket_id": "tk_1", "epoch": 1, "tick": 10, "seq": 1, "substep_count": 2}, [], [])
	var f2: int = q.record_step({"ticket_id": "tk_2", "epoch": 1, "tick": 11, "seq": 2, "substep_count": 2}, [], [])
	if f1 <= 0 or f2 <= f1:
		return _fail("fence_ids_not_monotonic")

	var s1: Dictionary = q.get_slot_by_fence(f1)
	if str(s1.get("state", "")) != FluidStepQueue.STATE_SUBMITTED:
		return _fail("slot_not_submitted")

	# Mark f2 ready BEFORE f1, then mark f1 ready; poll_ready must consume in fence order [f1, f2]
	var dummy_bytes: PackedByteArray = FluidGpuContract.pack_reduction_output({"epoch": 1, "tick": 10, "seq": 1}, [])
	if not q.mark_slot_ready(f2, dummy_bytes, 10):
		return _fail("mark_ready_f2_failed")
	if not q.mark_slot_ready(f1, dummy_bytes, 10):
		return _fail("mark_ready_f1_failed")

	if str(q.get_slot_by_fence(f1).get("state", "")) != FluidStepQueue.STATE_READY:
		return _fail("slot_f1_not_ready")

	var batch: Array[Dictionary] = q.poll_ready(10)
	if batch.size() != 2:
		return _fail("poll_ready_expected_2_got_%d" % batch.size())
	if int(batch[0]["fence_id"]) != f1 or int(batch[1]["fence_id"]) != f2:
		return _fail("poll_ready_out_of_order")
	if str(batch[0]["state"]) != FluidStepQueue.STATE_CONSUMED:
		return _fail("slot_not_marked_consumed")

	# Recycle consumed slots back to FREE
	var recycled: int = q.recycle_retired_slots()
	if recycled != 2:
		return _fail("recycle_expected_2_got_%d" % recycled)

	var stats: Dictionary = q.get_stats()
	var sc: Dictionary = stats["state_counts"] as Dictionary
	if int(sc[FluidStepQueue.STATE_FREE]) != 3:
		return _fail("slots_not_returned_to_free")

	_cases_passed += 1
	return true


func _case_single_consumption_and_stale_epoch() -> bool:
	var q: FluidStepQueue = FluidStepQueue.new(3, 5)
	var f1: int = q.record_step({"ticket_id": "ep5_tk1", "epoch": 5, "tick": 20, "seq": 1}, [], [])
	var payload: PackedByteArray = FluidGpuContract.pack_reduction_output({"epoch": 5, "tick": 20, "seq": 1}, [])
	if not q.mark_slot_ready(f1, payload, 1):
		return _fail("single_consume_mark_ready_failed")

	var first: Dictionary = q.consume_slot(f1)
	if first.is_empty():
		return _fail("first_consume_returned_empty")
	var second: Dictionary = q.consume_slot(f1)
	if not second.is_empty():
		return _fail("double_consumption_allowed")
	var poll_again: Array[Dictionary] = q.poll_ready(1)
	if not poll_again.is_empty():
		return _fail("poll_ready_returned_already_consumed_slot")

	# Stale-epoch isolation
	var f_old: int = q.record_step({"ticket_id": "ep5_tk2", "epoch": 5, "tick": 21, "seq": 2}, [], [])
	if f_old <= 0:
		return _fail("record_old_epoch_step_failed")

	var inv_cnt: int = q.advance_epoch(6)
	if inv_cnt != 1:
		return _fail("advance_epoch_did_not_invalidate_old_slot")

	if q.mark_slot_ready(f_old, payload, 2):
		return _fail("stale_epoch_late_ready_not_rejected")

	var stale_submit: int = q.record_step({"ticket_id": "ep5_late", "epoch": 5, "tick": 22, "seq": 3}, [], [])
	if stale_submit != -1:
		return _fail("stale_epoch_record_step_not_rejected")

	_cases_passed += 1
	return true


func _case_congestion_fallback_and_ticket_invalidation() -> bool:
	var q: FluidStepQueue = FluidStepQueue.new(2, 1)

	# Fill both ring slots so queue is congested
	var f1: int = q.record_step({"ticket_id": "cg_1", "epoch": 1, "tick": 1, "seq": 1}, [], [])
	var f2: int = q.record_step({"ticket_id": "cg_2", "epoch": 1, "tick": 2, "seq": 2}, [], [])
	if f1 <= 0 or f2 <= 0:
		return _fail("congestion_setup_failed")

	# Third step hits congestion -> returns -1, triggers CPU fallback, invalidates cg_3
	var f3: int = q.record_step({"ticket_id": "cg_3", "epoch": 1, "tick": 3, "seq": 3}, [], [])
	if f3 != -1:
		return _fail("congested_record_step_did_not_return_neg1")
	if not q.is_ticket_invalidated("cg_3"):
		return _fail("congested_ticket_not_invalidated")

	var fb_list: Array[Dictionary] = q.drain_fallback_results()
	if fb_list.size() != 1 or not bool(fb_list[0].get("fallback_used", false)):
		return _fail("cpu_fallback_result_missing")

	# Also verify same-ticket congestion invalidates an already in-flight GPU slot
	var f_dup: int = q.record_step({"ticket_id": "cg_1", "epoch": 1, "tick": 1, "seq": 1}, [], [])
	if f_dup != -1:
		return _fail("same_ticket_congestion_did_not_return_neg1")
	var dummy: PackedByteArray = FluidGpuContract.pack_reduction_output({"epoch": 1, "tick": 1, "seq": 1}, [])
	if q.mark_slot_ready(f1, dummy, 5):
		return _fail("invalidated_gpu_slot_allowed_late_ready")

	_cases_passed += 1
	return true


func _case_controller_quality_tiers_and_static_purge_audit() -> bool:
	var ctrl: FluidMPMController = FluidMPMController.new()
	var tiers: Array[String] = ["low", "medium", "high", "ultra"]
	var prev_tiles: int = 0
	for tier_name: String in tiers:
		var cfg: Dictionary = ctrl.set_quality_tier(tier_name)
		var max_tiles: int = int(cfg.get("max_active_tiles", 0))
		if str(cfg.get("quality_tier", "")) != tier_name or max_tiles <= prev_tiles:
			ctrl.free()
			return _fail("quality_tier_budget_invalid:" + tier_name)
		prev_tiles = max_tiles

	# Verify unbudgeted spawn_water_ball is rejected without faking physics
	var tel_before: Dictionary = ctrl.get_telemetry()
	ctrl.spawn_water_ball(Vector3(0.0, 2.0, 0.0), Vector3(1.0, 0.0, 0.0))
	var tel_after: Dictionary = ctrl.get_telemetry()
	if int(tel_after.get("rejected_unbudgeted_spawns", 0)) != int(tel_before.get("rejected_unbudgeted_spawns", 0)) + 1:
		ctrl.free()
		return _fail("unbudgeted_spawn_not_rejected")

	ctrl.cleanup()
	ctrl.free()

	# Static audit of fluid_mpm_controller.gd: zero M0 fake-physics hacks, zero forbidden APIs
	var ctrl_path: String = ProjectSettings.globalize_path("res://scripts/fluid_mpm_controller.gd")
	if not FileAccess.file_exists(ctrl_path):
		return _fail("controller_source_not_found")
	var src: String = FileAccess.get_file_as_string(ctrl_path)
	var forbidden_tokens: Array[String] = [
		"7.5 * source_flow_rate",
		"_step_container_ledger",
		"crate.apply_impulse",
		"blast cone",
		"maxf(bucket_l, particle_bucket_l)",
		"maxf(trough_l, particle_trough_l)",
		"texture_copy",
		"UniformSetCacheRD",
		": SeedFluid",
		"as SeedFluid",
		" \u00b7 ",
	]
	for tok: String in forbidden_tokens:
		if src.find(tok) != -1:
			return _fail("forbidden_m0_hack_or_api_found:" + tok)

	_cases_passed += 1
	return true
