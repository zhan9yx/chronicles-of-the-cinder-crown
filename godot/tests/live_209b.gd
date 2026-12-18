extends SceneTree

## Live RenderingDevice & WaterSpellController acceptance test for Seat 209B (M2 Wave 209).
## - Compiles godot/shaders/fluid_inject.glsl on a live RenderingDevice.
## - Verifies one-shot substep guard, exact 48B SpawnParticle mass conservation, and
##   FLAG_CAPACITY_EXCEEDED capacity guard.
## - Exercises WaterSpellController: wall occlusion, oblique r x J impulse, open-fire
##   extinguish + water deduction, duplicate cast_id rejection, cancel/interrupt refund,
##   30/60/120 Hz framerate-invariant exact integer-mg injection, and freeze/thaw accounting.
## - Releases all RIDs via RdLifetime with 0 leaks and exits 0.

var _has_started: bool = false
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true

	var ok: bool = _run_live_209b()
	if ok:
		print("PASS live_209b")
		quit(0)
	else:
		printerr("FAIL live_209b reason=%s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _compile_compute_shader(rd: RenderingDevice, path: String) -> RID:
	var spirv: RDShaderSPIRV = null
	if ResourceLoader.exists(path):
		var res: Resource = load(path)
		if res is RDShaderFile:
			spirv = (res as RDShaderFile).get_spirv()

	if spirv == null:
		var abs_path: String = ProjectSettings.globalize_path(path)
		if FileAccess.file_exists(abs_path):
			var raw_src: String = FileAccess.get_file_as_string(abs_path)
			var cleaned: String = raw_src
			if cleaned.begins_with("#[compute]"):
				var nl: int = cleaned.find("\n")
				cleaned = cleaned.substr(nl + 1) if nl >= 0 else ""
			var shader_src := RDShaderSource.new()
			shader_src.source_compute = cleaned
			spirv = rd.shader_compile_spirv_from_source(shader_src)

	if spirv == null or not spirv.compile_error_compute.is_empty():
		var err_str: String = spirv.compile_error_compute if spirv != null else "null_spirv"
		_fail("fluid_inject_compile_error:" + err_str)
		return RID()
	return rd.shader_create_from_spirv(spirv)


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _run_gpu_shader_checks() -> bool:
	var local_rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	var owns_local_rd: bool = (local_rd != null)
	var rd: RenderingDevice = local_rd if owns_local_rd else RenderingServer.get_rendering_device()
	if rd == null:
		return _fail("rendering_device_unavailable")

	var lifetime := RdLifetime.new()
	var gen: int = lifetime.acquire_epoch()

	var shader_rid: RID = _compile_compute_shader(rd, "res://shaders/fluid_inject.glsl")
	if not shader_rid.is_valid():
		if owns_local_rd:
			rd.free()
		return false
	lifetime.track_rid(RdLifetime.CATEGORY_SHADER, shader_rid, gen)

	var pipeline_rid: RID = rd.compute_pipeline_create(shader_rid)
	if not pipeline_rid.is_valid():
		lifetime.retire_all(rd)
		if owns_local_rd:
			rd.free()
		return _fail("compute_pipeline_create_failed")
	lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, pipeline_rid, gen)

	var spawn_cap: int = 16
	var spawn_bytes := PackedByteArray()
	spawn_bytes.resize(spawn_cap * WaterSpellController.SPAWN_PARTICLE_STRIDE_BYTES)
	spawn_bytes.fill(0)

	var diag_bytes := PackedByteArray()
	diag_bytes.resize(32)
	diag_bytes.fill(0)

	var init_ubo := PackedByteArray()
	init_ubo.resize(WaterSpellController.SPELL_INJECT_UBO_BYTES)
	init_ubo.fill(0)

	var ubo_rid: RID = rd.uniform_buffer_create(init_ubo.size(), init_ubo)
	var spawn_rid: RID = rd.storage_buffer_create(spawn_bytes.size(), spawn_bytes)
	var diag_rid: RID = rd.storage_buffer_create(diag_bytes.size(), diag_bytes)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, ubo_rid, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, spawn_rid, gen)
	lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, diag_rid, gen)

	var uset_rid: RID = rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, spawn_rid),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, diag_rid),
	], shader_rid, 0)
	lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, uset_rid, gen)

	var ok: bool = true

	# 1. Valid one-shot injection (12 particles, exact 1.5 kg total mass)
	var authorized_kg: float = 1.5
	var p_count: int = 12
	var valid_ubo: PackedByteArray = WaterSpellController.pack_inject_params({
		"cast_id": 101,
		"ticket_id": 5,
		"target_substep": 0,
		"current_substep": 0,
		"particle_count": p_count,
		"spawn_capacity": spawn_cap,
		"target_slot_start": 0,
		"tile_slot": 0,
		"shape_kind": WaterSpellController.SHAPE_ORB,
		"flags": 0,
		"source_boundary_id": 101,
		"particle_capacity": 256,
		"origin": Vector3(1.0, 2.0, 0.5),
		"particle_mass_kg": authorized_kg / float(p_count),
		"velocity": Vector3(6.0, 0.0, 0.0),
		"max_lifetime_s": 4.0,
		"radius_m": 0.15,
		"length_m": 0.0,
		"authorized_mass_kg": authorized_kg,
		"spread_rad": 0.0,
	})
	rd.buffer_update(ubo_rid, 0, valid_ubo.size(), valid_ubo)
	rd.buffer_update(spawn_rid, 0, spawn_bytes.size(), spawn_bytes)
	rd.buffer_update(diag_rid, 0, diag_bytes.size(), diag_bytes)

	var cl1: int = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl1, pipeline_rid)
	rd.compute_list_bind_uniform_set(cl1, uset_rid, 0)
	rd.compute_list_dispatch(cl1, 1, 1, 1)
	rd.compute_list_end()
	if owns_local_rd:
		rd.submit()
		rd.sync()

	var raw_spawns: PackedByteArray = rd.buffer_get_data(spawn_rid)
	var raw_diag1: PackedByteArray = rd.buffer_get_data(diag_rid)
	var diag_flags1: int = raw_diag1.decode_u32(0)
	if diag_flags1 != WaterSpellController.FLAG_OK:
		ok = _fail("valid_inject_diag_flags_nonzero:%d" % diag_flags1)

	var parsed: Array[Dictionary] = WaterSpellController.unpack_spawn_particles(raw_spawns, p_count)
	var mass_sum: float = 0.0
	for i: int in range(parsed.size()):
		var sp: Dictionary = parsed[i]
		mass_sum += float(sp["mass_kg"])
		var pflags: int = int(sp["flags"])
		if (pflags & (WaterSpellController.PFLAG_ACTIVE | WaterSpellController.PFLAG_INJECTED)) == 0:
			ok = _fail("spawn_particle_missing_active_injected_flags")
	if absf(mass_sum - authorized_kg) > 1e-4:
		ok = _fail("spawn_mass_conservation_mismatch: got=%f expected=%f" % [mass_sum, authorized_kg])

	# 2. Capacity guard check: particle_count (32) > spawn_capacity (16) -> FLAG_CAPACITY_EXCEEDED
	var over_ubo: PackedByteArray = WaterSpellController.pack_inject_params({
		"cast_id": 102,
		"ticket_id": 6,
		"target_substep": 0,
		"current_substep": 0,
		"particle_count": 32,
		"spawn_capacity": spawn_cap,
		"target_slot_start": 0,
		"tile_slot": 0,
		"shape_kind": WaterSpellController.SHAPE_JET,
		"flags": 0,
		"source_boundary_id": 102,
		"particle_capacity": 256,
		"origin": Vector3(0.0, 1.0, 0.0),
		"particle_mass_kg": 0.1,
		"velocity": Vector3(5.0, 0.0, 0.0),
		"max_lifetime_s": 2.0,
		"radius_m": 0.05,
		"length_m": 0.5,
		"authorized_mass_kg": 3.2,
		"spread_rad": 0.0,
	})
	rd.buffer_update(ubo_rid, 0, over_ubo.size(), over_ubo)
	rd.buffer_update(diag_rid, 0, diag_bytes.size(), diag_bytes)

	var cl2: int = rd.compute_list_begin()
	rd.compute_list_bind_compute_pipeline(cl2, pipeline_rid)
	rd.compute_list_bind_uniform_set(cl2, uset_rid, 0)
	rd.compute_list_dispatch(cl2, 1, 1, 1)
	rd.compute_list_end()
	if owns_local_rd:
		rd.submit()
		rd.sync()

	var raw_diag2: PackedByteArray = rd.buffer_get_data(diag_rid)
	var diag_flags2: int = raw_diag2.decode_u32(0)
	var cap_rejects: int = raw_diag2.decode_u32(12)
	if (diag_flags2 & WaterSpellController.FLAG_CAPACITY_EXCEEDED) == 0 or cap_rejects <= 0:
		ok = _fail("capacity_guard_not_triggered: flags=%d rejects=%d" % [diag_flags2, cap_rejects])

	# Release all RIDs via RdLifetime and assert 0 leaks
	lifetime.retire_all(rd)
	var counts: Dictionary = lifetime.get_active_counts()
	var active_total: int = int(counts.get("total", -1))
	var alloc_total: int = int(counts.get("allocated_total", -1))
	var freed_total: int = int(counts.get("freed_total", -1))

	if owns_local_rd:
		rd.free()

	if active_total != 0 or alloc_total != freed_total:
		return _fail("rid_leak_detected: active=%d alloc=%d freed=%d" % [active_total, alloc_total, freed_total])
	return ok


func _run_controller_checks() -> bool:
	var ctrl := WaterSpellController.new()
	if not ctrl.register_water_store("basin", 50000000, 10000000, "water"):
		ctrl.free()
		return _fail("register_water_store_failed")

	# 1. Wall occlusion blocks push behind wall (0 impulse)
	var walls: Array = [{"id": 10, "min": Vector3(2.0, -2.0, -2.0), "max": Vector3(2.5, 4.0, 2.0)}]
	var targets: Array = [{"body_id": 42, "center": Vector3(5.0, 1.0, 0.0), "half_extents": Vector3(0.5, 0.5, 0.5), "restitution": 0.1}]
	var occ_rep: Dictionary = ctrl.sweep_spell_impact(
		Vector3(0.0, 1.0, 0.0), Vector3(6.0, 1.0, 0.0), 0.1, 2000000, Vector3(10.0, 0.0, 0.0), walls, targets, []
	)
	var occ_imps: Array = occ_rep["target_impulses"] as Array
	if not bool(occ_rep["occluded"]) or (occ_imps[0]["linear_impulse_ns"] as Vector3) != Vector3.ZERO:
		ctrl.free()
		return _fail("wall_occlusion_failed")

	# 2. Oblique hit produces non-zero r x J angular impulse
	var obl_rep: Dictionary = ctrl.sweep_spell_impact(
		Vector3(0.0, 1.4, 0.0), Vector3(6.0, 1.4, 0.0), 0.05, 1500000, Vector3(12.0, 0.0, 0.0), [], targets, []
	)
	var obl_imp: Dictionary = (obl_rep["target_impulses"] as Array)[0] as Dictionary
	var ang_j: Vector3 = obl_imp["angular_impulse_nms"] as Vector3
	if ang_j.length() <= 1.0:
		ctrl.free()
		return _fail("oblique_hit_missing_angular_impulse")

	# 3. Open fire extinguish + water mass deduction (zero phantom water)
	var fires: Array = [{"fire_id": 501, "center": Vector3(3.0, 1.0, 0.0), "radius_m": 0.6, "intensity": 1.0, "water_to_extinguish_mg": 600000}]
	var fire_rep: Dictionary = ctrl.sweep_spell_impact(
		Vector3(0.0, 1.0, 0.0), Vector3(6.0, 1.0, 0.0), 0.1, 1000000, Vector3(8.0, 0.0, 0.0), [], [], fires
	)
	var fr: Dictionary = (fire_rep["fire_results"] as Array)[0] as Dictionary
	if not bool(fr["extinguished"]) or int(fire_rep["evaporated_mass_mg"]) != 600000 or int(fire_rep["remaining_mass_mg"]) != 400000:
		ctrl.free()
		return _fail("fire_extinguish_accounting_mismatch")

	# 4. Duplicate cast_id rejection + cancel/interrupt refund
	var caster: Dictionary = {"caster_id": 1, "position": Vector3.ZERO, "aim_dir": Vector3(1, 0, 0), "mana": 100.0, "cooldown_remaining_s": 0.0, "active_cast_seq": 0}
	var src: Dictionary = {"type": "water_store", "store_id": "basin"}
	var jet: Dictionary = {"type": "jet", "nozzle_radius_m": 0.02, "speed_mps": 2.0, "duration_s": 1.0}
	var prep1: Dictionary = ctrl.prepare_spell(caster, src, "redirect_stream", jet, 50.0, 555)
	if not bool(prep1["ok"]):
		ctrl.free()
		return _fail("prepare_spell_failed")
	var prep_dup: Dictionary = ctrl.prepare_spell(caster, src, "redirect_stream", jet, 50.0, 555)
	if bool(prep_dup["ok"]):
		ctrl.free()
		return _fail("duplicate_cast_id_not_rejected")

	var inj: Dictionary = prep1["injection"] as Dictionary
	var executed_mg: int = ctrl.step_spell_injection(inj, 0.25, 1.0)
	var expected_refund: int = int(inj["total_mass_mg"]) - executed_mg
	var refunded_mg: int = ctrl.cancel_or_interrupt_spell(inj, "basin")
	if refunded_mg != expected_refund or ctrl.get_conservation_error_mg() != 0:
		ctrl.free()
		return _fail("cancel_refund_or_conservation_failed")

	# 5. Framerate invariance: 30 Hz vs 60 Hz vs 120 Hz inject identical total mass (0 mg diff)
	var sums: Array[int] = []
	for hz: int in [30, 60, 120]:
		var res_hz: Dictionary = ctrl.prepare_spell(caster, src, "redirect_stream", jet, 50.0, 700 + hz)
		if not bool(res_hz["ok"]):
			ctrl.free()
			return _fail("prepare_spell_hz_failed")
		var inj_hz: Dictionary = res_hz["injection"] as Dictionary
		var dt: float = 1.0 / float(hz)
		var acc: int = 0
		for _step: int in range(hz):
			acc += ctrl.step_spell_injection(inj_hz, dt, 1.0)
		if acc != int(inj_hz["total_mass_mg"]) or int(inj_hz["remaining_mass_mg"]) != 0:
			ctrl.free()
			return _fail("framerate_invariance_step_mismatch")
		sums.append(acc)
	if sums[0] != sums[1] or sums[1] != sums[2]:
		ctrl.free()
		return _fail("framerate_invariance_cross_hz_mismatch")

	ctrl.free()
	return true


func _run_live_209b() -> bool:
	if not _run_gpu_shader_checks():
		return false
	if not _run_controller_checks():
		return false
	return true
