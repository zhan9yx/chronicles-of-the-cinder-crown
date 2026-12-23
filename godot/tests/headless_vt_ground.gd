extends SceneTree

## Run with godot --headless --path godot --script res://tests/headless_vt_ground.gd
## Checks live material packets and the point-sampled CPU pavement reference.
## This does not measure GPU frame time or replace a Forward+ image review.

const Ground = preload("res://scripts/seed_ground_material_binding.gd")
const CHANNELS := ["height", "seam", "tile_id", "accent", "secondary"]

var _failures: Array[String] = []
var _checks: int = 0


func _check(ok: bool, label: String) -> void:
	_checks += 1
	if not ok and _failures.size() < 12:
		_failures.append(label)


func _initialize() -> void:
	var terrain := ShaderMaterial.new()
	var street := ShaderMaterial.new()
	terrain.shader = load(Ground.TERRAIN_SHADER_PATH) as Shader
	street.shader = load(Ground.COBBLE_SHADER_PATH) as Shader
	var binder := Ground.new()
	var dry := Ground.build_default_packet(Ground.PRESET_A_ID, {"wetness_global": 0.0})
	_check(binder.bind_material_pair(terrain, street, dry) == OK, "Cannot bind both production shaders")
	if _failures.is_empty():
		var before_t := Ground.snapshot_material_uniforms(terrain)
		var before_s := Ground.snapshot_material_uniforms(street)
		for pid: int in Ground.PAVEMENT_PATTERN_IDS:
			var wet := Ground.build_default_packet(Ground.PRESET_B_ID, {
				"ground_cover": {"paving": 0.58, "runoff": 0.61},
				"lighting_frame": {"intent": {"wetness": 0.78}},
				"pavement_pattern": pid,
				"pavement_scale": 1.15,
				"stone_unit_m": 0.72,
			})
			_check(binder.bind_material_pair(terrain, street, wet) == OK, "Wet packet %d" % pid)
			for material: ShaderMaterial in [terrain, street]:
				_check(material.get_shader_parameter("v07_ground_pavement_pattern") == pid, "Pattern %d" % pid)
				_check(is_equal_approx(float(material.get_shader_parameter("wetness_global")), 0.78), "Rain")
				_check(is_equal_approx(float(material.get_shader_parameter("v07_ground_cover_paving")), 0.58), "Paving")
				_check(is_equal_approx(float(material.get_shader_parameter("v07_ground_cover_runoff")), 0.61), "Runoff")
			_test_transition(pid, terrain)
		_check(binder.bind_material_pair(terrain, street, dry) == OK, "Restore dry preset")
		for bad: Dictionary in [{"intent": "rain"}, {"intent": {"wetness": INF}}, {"intent": {"wetness": -0.1}}]:
			var invalid := Ground.build_default_packet(Ground.PRESET_C_ID, {"lighting_frame": bad})
			_check(binder.bind_material_pair(terrain, street, invalid) == ERR_INVALID_PARAMETER, "Invalid weather accepted")
		var partial := ShaderMaterial.new()
		partial.shader = Shader.new()
		partial.shader.code = "shader_type spatial; uniform float v07_ground_stone_unit_m; void fragment(){ROUGHNESS = v07_ground_stone_unit_m;}"
		var different := Ground.build_default_packet(Ground.PRESET_C_ID)
		_check(binder.bind_material_pair(terrain, partial, different) == ERR_INVALID_PARAMETER, "Incomplete shader accepted")
		_check(Ground.compare_uniform_snapshots(before_t, Ground.snapshot_material_uniforms(terrain)).is_empty(), "Terrain state drift")
		_check(Ground.compare_uniform_snapshots(before_s, Ground.snapshot_material_uniforms(street)).is_empty(), "Street state drift")
	_check(not Ground.evaluate_pavement_pattern_sample(Vector2(NAN, 1.0), 0)["ok"], "NaN coordinate accepted")
	_check(not Ground.evaluate_pavement_pattern_sample(Vector2.ZERO, 2, -1.0)["ok"], "Negative distance accepted")
	_check(not Ground.evaluate_pavement_pattern_sample(Vector2.ZERO, 6)["ok"], "Invalid pattern accepted")
	if _failures.is_empty():
		print("PASS headless_vt_ground checks=%d" % _checks)
		quit(0)
	else:
		printerr("FAIL headless_vt_ground ", _failures)
		quit(1)


func _test_transition(pid: int, material: ShaderMaterial) -> void:
	var scale_m := float(material.get_shader_parameter("v07_ground_pavement_scale"))
	var mortar := float(material.get_shader_parameter("v07_ground_mortar_width"))
	var unit := float(material.get_shader_parameter("v07_ground_stone_unit_m"))
	var max_delta := 0.0
	var changed_tiles := 0
	for idx: int in range(48):
		var p := Vector2(idx * 0.41 - 11.7, idx * -0.17 + 5.74)
		# 41.8 m is still inside the fine path, immediately before the cheap early-out.
		var near := Ground.evaluate_pavement_pattern_sample(p, pid, 41.8, scale_m, mortar, unit)
		var far := Ground.evaluate_pavement_pattern_sample(p, pid, 42.0, scale_m, mortar, unit)
		_check(not near["fast_macro_path"] and far["fast_macro_path"], "Wrong LOD %d" % pid)
		for channel: String in CHANNELS:
			var delta := absf(float(near[channel]) - float(far[channel]))
			_check(is_finite(delta), "Nonfinite %d %s" % [pid, channel])
			max_delta = maxf(max_delta, delta)
		var a := Ground.evaluate_pavement_pattern_sample(p, pid, 8.0, scale_m, mortar, unit)
		var b := Ground.evaluate_pavement_pattern_sample(p + Vector2(5.2, 0.0), pid, 8.0, scale_m, mortar, unit)
		_check(a == Ground.evaluate_pavement_pattern_sample(p, pid, 8.0, scale_m, mortar, unit), "Unstable world anchor")
		if absf(float(a["tile_id"]) - float(b["tile_id"])) > 0.04:
			changed_tiles += 1
	_check(max_delta < 0.004, "Pavement %d pops at the 42 m boundary (%f)" % [pid, max_delta])
	_check(changed_tiles > 24, "Pavement %d repeats at the carriage lane period" % pid)
