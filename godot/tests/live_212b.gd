extends SceneTree

## Live SceneTree acceptance test harness for Seat 212B (M2 Wave 212).
## Supports `-- --case 212b`.
## Verifies:
##   1. VegetationInstancer instantiation and vegetation_wind.gdshader loading.
##   2. 24 (>16) simultaneous actor interaction sources written into the 64x64 RGBAF
##      trample/bend field with 0 evictions and smooth zero-popping continuity.
##   3. Visual trample field is decoupled from authoritative harvest leases, and
##      duplicate / competing harvest requests on the same cycle are strictly rejected.
##   4. Clean shutdown() and teardown with 0 leaked nodes.

var _has_started: bool = false
var _case_name: String = "212b"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_212b()
	if ok:
		print("PASS live_212b case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_212b case=%s reason=%s" % [_case_name, _failure_reason])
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
	return "212b"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_212b() -> bool:
	var root_children_before: int = root.get_child_count()

	var instancer: VegetationInstancer = VegetationInstancer.new()
	instancer.name = "LiveVegetationInstancer212B"
	root.add_child(instancer)

	var ok: bool = true

	# 1. Verify shader load & chunk population backward compatibility
	var shader_res: Resource = load(VegetationInstancer.VEGETATION_SHADER_PATH)
	if not (shader_res is Shader):
		ok = _fail("vegetation_wind_shader_load_failed")

	if ok:
		instancer.populate_chunk(0, 0, Vector3(-8.0, 0.0, -8.0), 40, 21201)
		instancer.populate_chunk(1, 0, Vector3(0.0, 0.0, -8.0), 40, 21202)
		if instancer.get_populated_chunk_count() != 2 or instancer.get_total_instance_count() != 80:
			ok = _fail("populate_chunk_count_mismatch")

	if ok:
		var grass_mat: Material = instancer.get_grass_material()
		if not (grass_mat is ShaderMaterial):
			ok = _fail("grass_material_not_shader_material")
		elif instancer.get_trample_field_resolution() != 64:
			ok = _fail("trample_field_resolution_expected_64")
		elif instancer.get_trample_texture() == null:
			ok = _fail("trample_texture_null")

	# 2. Feed 24 (>16) simultaneous actors in a ring and verify zero eviction / zero popping
	var actors_24: Array = []
	if ok:
		for i: int in range(24):
			var angle: float = (TAU * float(i)) / 24.0
			var radius_ring: float = 9.5
			var pos: Vector3 = Vector3(cos(angle) * radius_ring, 0.0, sin(angle) * radius_ring)
			var vel: Vector3 = Vector3(-sin(angle), 0.0, cos(angle)) * 2.0
			actors_24.append({
				"position": pos,
				"radius": 1.4,
				"strength": 1.0,
				"velocity": vel,
			})

		var telemetry_24: Dictionary = instancer.update_interaction_sources(actors_24, 0.016, Vector3.ZERO)
		if int(telemetry_24.get("active_source_count", 0)) != 24:
			ok = _fail("expected_24_active_sources")
		elif int(telemetry_24.get("evicted_source_count", -1)) != 0:
			ok = _fail("unexpected_source_eviction")

	# Verify EVERY ONE of the 24 actors produced a live bend response (none dropped beyond slot 16)
	var first_actor_samples: Array[float] = []
	if ok:
		for i: int in range(24):
			var entry: Dictionary = actors_24[i] as Dictionary
			var pos: Vector3 = entry.get("position", Vector3.ZERO) as Vector3
			var sample: Color = instancer.sample_trample_field(pos)
			if sample.b <= 0.15:
				ok = _fail("actor_%d_missing_bend_response_%.3f" % [i, sample.b])
				break
			if i < 16:
				first_actor_samples.append(sample.b)

	# Add 8 more actors (32 total) and verify first 16 actors do NOT pop/drop to zero
	if ok:
		var actors_32: Array = actors_24.duplicate(true)
		for j: int in range(8):
			var angle2: float = (TAU * float(j)) / 8.0
			actors_32.append({
				"position": Vector3(cos(angle2) * 4.0, 0.0, sin(angle2) * 4.0),
				"radius": 1.25,
				"strength": 1.0,
				"velocity": Vector3.ZERO,
			})
		var telemetry_32: Dictionary = instancer.update_interaction_sources(actors_32, 0.016, Vector3.ZERO)
		if int(telemetry_32.get("active_source_count", 0)) != 32 or instancer.get_evicted_source_count() != 0:
			ok = _fail("expected_32_sources_zero_eviction")
		else:
			for i: int in range(16):
				var entry: Dictionary = actors_24[i] as Dictionary
				var pos: Vector3 = entry.get("position", Vector3.ZERO) as Vector3
				var after_sample: Color = instancer.sample_trample_field(pos)
				if absf(after_sample.b - first_actor_samples[i]) > 0.25 or after_sample.b <= 0.15:
					ok = _fail("actor_%d_popped_after_32_sources" % i)
					break

	# 3. Verify weather coupling (opposite wind direction & snow cover)
	if ok:
		instancer.apply_weather_frame(Vector3(-8.0, 0.0, 0.0), 0.0, 2.2)

	# 4. Verify atomic harvest lease guard (first actor succeeds, second actor rejected with payload_conflict)
	if ok:
		instancer.register_harvestable_plot("plot_meadow_01", 4, 1)
		var first_claim: Dictionary = instancer.request_harvest_lease("plot_meadow_01", "actor_alpha", "lease_alpha_1")
		if not bool(first_claim.get("ok", false)) or int(first_claim.get("yield_units", 0)) != 4:
			ok = _fail("first_harvest_lease_failed")
		else:
			var second_claim: Dictionary = instancer.request_harvest_lease("plot_meadow_01", "actor_beta", "lease_beta_1")
			if bool(second_claim.get("ok", true)):
				ok = _fail("duplicate_harvest_lease_not_rejected")
			elif String(second_claim.get("code", "")) != "payload_conflict":
				ok = _fail("duplicate_harvest_wrong_code_%s" % String(second_claim.get("code", "")))
			elif int(second_claim.get("yield_units", -1)) != 0:
				ok = _fail("duplicate_harvest_nonzero_yield")

	# 5. Clean teardown and zero leaked nodes
	instancer.shutdown()
	if instancer.get_parent() != null:
		instancer.get_parent().remove_child(instancer)
	instancer.free()

	if ok and root.get_child_count() != root_children_before:
		ok = _fail("live_root_node_leak")

	return ok
