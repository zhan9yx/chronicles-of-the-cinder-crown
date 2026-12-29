extends SceneTree

## WP-RTX4060-1 Automated Vulkan Shader, Runtime Hygiene & Dusk Exposure Gate.
##
## Strictly headless regression gate asserting:
##   (a) ZERO `FOG =` writes across all `.gdshader` / `.gdshaderinc` files and `horizon.gd`
##       (prevents NVIDIA Vulkan Forward+ `FOG_USED` unexecuted-branch pure-black corruption
##       and native WorldEnvironment fog suppression), while preserving compatibility uniforms.
##   (b) ZERO unguarded runtime `RenderingServer.global_shader_parameter_get(` calls anywhere
##       under `res://scripts/` (prevents per-frame render-thread stalls and log storms),
##       and `SeedLightingFrame.get_published_sun_direction()` works cleanly at runtime.
##   (c) ZERO `/tmp/` runtime path hardcodes under `res://tests/` (Windows cross-platform safety).
##   (d) Golden dusk (`17.75h` / `sundown_golden` / `18.25h`) produces warm, readable sky/ambient/sun
##       illumination without midnight luminance crush, while `22.5h` night stays nocturnal.
##   (e) Strict `orphan_delta == 0`.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_rtx4060_vulkan_shader_hygiene.gd

const PURGED_SHADERS: Array[Dictionary] = [
	{"path": "res://shaders/voxel_atlas.gdshader", "compat_uniform": "aerial_fog_enabled"},
	{"path": "res://shaders/seed_distant_relief.gdshader", "compat_uniform": "weather_aerial_strength"},
	{"path": "res://shaders/seed_water_surface.gdshader", "compat_uniform": "aerial_fog_enabled"},
	{"path": "res://shaders/seed_water_surface_fast.gdshader", "compat_uniform": "aerial_fog_enabled"},
	{"path": "res://shaders/river_surface.gdshader", "compat_uniform": "aerial_fog_enabled"},
	{"path": "res://shaders/seed_waterfall_volume.gdshader", "compat_uniform": "aerial_fog_enabled"},
	{"path": "res://shaders/seed_surface.gdshader", "compat_uniform": "aerial_fog_enabled"},
]

var _passed: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		var full: String = msg if detail.is_empty() else "%s (%s)" % [msg, detail]
		_failures.append(full)
		printerr("FAIL [rtx4060_vulkan_hygiene]: " + full)


func _collect_files_recursive(dir_path: String, extensions: Array[String], out_paths: Array[String]) -> void:
	var dir := DirAccess.open(dir_path)
	if dir == null:
		return
	dir.list_dir_begin()
	var fname: String = dir.get_next()
	while not fname.is_empty():
		if not fname.begins_with("."):
			var full_path: String = dir_path.path_join(fname)
			if dir.current_is_dir():
				_collect_files_recursive(full_path, extensions, out_paths)
			else:
				for ext: String in extensions:
					if fname.ends_with(ext):
						out_paths.append(full_path)
						break
		fname = dir.get_next()
	dir.list_dir_end()


func _strip_c_style_comments(src: String) -> String:
	var block_re := RegEx.create_from_string("/\\*[\\s\\S]*?\\*/")
	var no_block: String = block_re.sub(src, "", true)
	var line_re := RegEx.create_from_string("//[^\\n]*")
	return line_re.sub(no_block, "", true)


func _strip_gdscript_and_c_comments(src: String) -> String:
	var lines: PackedStringArray = src.split("\n")
	var kept: PackedStringArray = PackedStringArray()
	for raw_line: String in lines:
		var trimmed: String = raw_line.strip_edges()
		if trimmed.begins_with("#") or trimmed.begins_with("//"):
			continue
		kept.append(raw_line)
	return _strip_c_style_comments("\n".join(kept))


func _phase_a_zero_fog_writes() -> void:
	var fog_write_re := RegEx.create_from_string("\\bFOG\\s*=")
	var shader_files: Array[String] = []
	_collect_files_recursive("res://shaders", [".gdshader", ".gdshaderinc"], shader_files)
	shader_files.sort()
	_check(shader_files.size() >= PURGED_SHADERS.size(), "Discovered shader files under res://shaders", "count=%d" % shader_files.size())

	var fog_offenders: Array[String] = []
	for path: String in shader_files:
		var text: String = FileAccess.get_file_as_string(path)
		var clean: String = _strip_c_style_comments(text)
		if fog_write_re.search(clean) != null:
			fog_offenders.append(path)
	_check(fog_offenders.is_empty(), "ZERO FOG = writes across all .gdshader and .gdshaderinc files", "offenders=%s" % str(fog_offenders))

	var horizon_text: String = FileAccess.get_file_as_string("res://scripts/horizon.gd")
	var horizon_clean: String = _strip_gdscript_and_c_comments(horizon_text)
	_check(
		fog_write_re.search(horizon_clean) == null,
		"ZERO FOG = writes in res://scripts/horizon.gd inline fallback shaders"
	)

	# Verify all 7 purged shaders compile cleanly and preserve compatibility uniforms
	for item: Dictionary in PURGED_SHADERS:
		var spath: String = str(item["path"])
		var u_req: String = str(item["compat_uniform"])
		var sh: Shader = ResourceLoader.load(spath) as Shader
		_check(sh != null, "Purged shader loads & compiles cleanly: %s" % spath)
		if sh != null:
			var u_found: bool = false
			for u_v: Variant in sh.get_shader_uniform_list():
				if u_v is Dictionary and str((u_v as Dictionary).get("name", "")) == u_req:
					u_found = true
					break
			_check(u_found, "Purged shader preserves compatibility uniform '%s' (%s)" % [u_req, spath])


func _phase_b_zero_unguarded_global_param_get() -> void:
	var script_files: Array[String] = []
	_collect_files_recursive("res://scripts", [".gd"], script_files)
	script_files.sort()
	_check(script_files.size() >= 10, "Discovered GDScript files under res://scripts", "count=%d" % script_files.size())

	var offenders: Array[String] = []
	for path: String in script_files:
		var lines: PackedStringArray = FileAccess.get_file_as_string(path).split("\n")
		for idx: int in range(lines.size()):
			var raw: String = lines[idx]
			var trimmed: String = raw.strip_edges()
			if trimmed.begins_with("#"):
				continue
			if not trimmed.contains("RenderingServer.global_shader_parameter_get("):
				continue
			var guarded: bool = trimmed.contains("Engine.is_editor_hint()")
			if not guarded:
				var call_indent: int = raw.length() - raw.lstrip("\t ").length()
				for back: int in range(idx - 1, maxi(-1, idx - 8), -1):
					var prev: String = lines[back]
					var prev_trim: String = prev.strip_edges()
					if prev_trim.is_empty() or prev_trim.begins_with("#"):
						continue
					var prev_indent: int = prev.length() - prev.lstrip("\t ").length()
					if prev_indent < call_indent:
						if prev_trim.begins_with("if ") and prev_trim.contains("Engine.is_editor_hint()"):
							guarded = true
						break
			if not guarded:
				offenders.append("%s:%d" % [path, idx + 1])

	_check(
		offenders.is_empty(),
		"ZERO unguarded runtime RenderingServer.global_shader_parameter_get( calls under res://scripts/",
		"offenders=%s" % str(offenders)
	)

	# Runtime smoke check: get_published_sun_direction & sync_effective_atmosphere work cleanly in headless runtime
	_check(not Engine.is_editor_hint(), "Running in non-editor runtime context")
	SeedLightingFrame.reset_diagnostics()
	var fallback_dir: Vector3 = SeedLightingFrame.get_published_sun_direction()
	_check(fallback_dir.is_finite() and fallback_dir.length_squared() > 0.5, "Initial get_published_sun_direction() falls back cleanly from ProjectSettings", str(fallback_dir))

	var stage := Node3D.new()
	stage.name = "Rtx4060SunSyncStage"
	root.add_child(stage)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-18.0, 235.0, 0.0)
	stage.add_child(sun)
	var env := WorldEnvironment.new()
	env.environment = Environment.new()
	stage.add_child(env)
	SeedLightingFrame.enable_native_atmosphere(env)

	var sync_res: Dictionary = SeedLightingFrame.sync_effective_atmosphere(env, sun)
	var published: Vector3 = SeedLightingFrame.get_published_sun_direction()
	var expected: Vector3 = SeedLightingFrame.get_effective_sun_direction(sun)
	_check(published.dot(expected) > 0.9999, "Published sun direction matches DirectionalLight3D without runtime global_shader_parameter_get", "dot=%.6f" % published.dot(expected))
	_check(float(sync_res.get("sun_divergence_deg", 99.0)) < 0.01, "sync_effective_atmosphere sun divergence < 0.01 deg", str(sync_res))

	SeedLightingFrame.clear_target_state(env, sun)
	env.environment = null
	root.remove_child(stage)
	stage.free()
	SeedLightingFrame.reset_diagnostics()


func _phase_c_zero_tmp_runtime_hardcodes() -> void:
	var test_files: Array[String] = []
	_collect_files_recursive("res://tests", [".gd"], test_files)
	test_files.sort()
	_check(test_files.size() >= 10, "Discovered test scripts under res://tests", "count=%d" % test_files.size())

	var tmp_needle: String = "/" + "tmp/"
	var cli_fixture_allow: String = "/" + "tmp/v07_capture"
	var offenders: Array[String] = []
	for path: String in test_files:
		var lines: PackedStringArray = FileAccess.get_file_as_string(path).split("\n")
		for idx: int in range(lines.size()):
			var trimmed: String = lines[idx].strip_edges()
			if trimmed.begins_with("#"):
				continue
			if not trimmed.contains(tmp_needle):
				continue
			# Allow pure CLI flag parser string fixture in headless_v07_native_capture_contract.gd (never touches disk)
			if path.ends_with("headless_v07_native_capture_contract.gd") and trimmed.contains(cli_fixture_allow):
				continue
			offenders.append("%s:%d" % [path, idx + 1])

	_check(
		offenders.is_empty(),
		"ZERO %s runtime path hardcodes across res://tests/**/*.gd" % tmp_needle,
		"offenders=%s" % str(offenders)
	)


func _phase_d_dusk_exposure_not_crushed() -> void:
	var dusk_cases: Array[Dictionary] = [
		{
			"label": "dusk_17_75_clock_only",
			"frame": SeedLightingFrame.resolve_lighting_frame(17.75, {"weather_id": "clear", "cloud_cover": 0.22}, "High", {}),
		},
		{
			"label": "dusk_17_75_explicit_low_solar_elev",
			"frame": SeedLightingFrame.resolve_lighting_frame(
				"High",
				{"time_of_day_h": 17.75, "solar_elevation_rad": 0.0556, "has_explicit_solar_elevation": true},
				{"weather_id": "clear", "cloud_cover": 0.22},
				{},
				{}
			),
		},
		{
			"label": "dusk_17_75_sundown_golden_preset",
			"frame": SeedLightingFrame.resolve_lighting_frame(17.75, {"weather_id": "clear", "cloud_cover": 0.22}, "High", {"preset": "sundown_golden"}),
		},
		{
			"label": "dusk_18_25_late_golden_hour",
			"frame": SeedLightingFrame.resolve_lighting_frame(18.25, {"weather_id": "clear", "cloud_cover": 0.22}, "High", {}),
		},
	]

	for c: Dictionary in dusk_cases:
		var lbl: String = str(c["label"])
		var f: Dictionary = c["frame"] as Dictionary
		var sun_d: Dictionary = f.get("sun", {}) as Dictionary
		var amb_d: Dictionary = f.get("ambient", {}) as Dictionary
		var sky_d: Dictionary = f.get("sky", {}) as Dictionary
		var metrics_d: Dictionary = f.get("metrics", {}) as Dictionary
		var hor_col: Color = sky_d.get("horizon_color", Color.BLACK) as Color

		_check(not bool(metrics_d.get("is_night", true)), "%s stays golden dusk (is_night == false)" % lbl)
		_check(float(sun_d.get("elevation_deg", 0.0)) >= 8.0, "%s sun elevation >= 8.0 deg" % lbl, "got=%.2f" % float(sun_d.get("elevation_deg", 0.0)))
		_check(float(sun_d.get("energy", 0.0)) >= 1.65, "%s sun energy >= 1.65 (not crushed)" % lbl, "got=%.3f" % float(sun_d.get("energy", 0.0)))
		_check(float(amb_d.get("energy", 0.0)) >= 0.30, "%s ambient energy >= 0.30 (readable shadow fill)" % lbl, "got=%.3f" % float(amb_d.get("energy", 0.0)))
		_check(float(sky_d.get("energy_multiplier", 0.0)) >= 0.72, "%s sky energy_multiplier >= 0.72" % lbl, "got=%.3f" % float(sky_d.get("energy_multiplier", 0.0)))
		_check(hor_col.r > hor_col.b + 0.15, "%s sky horizon stays warm golden (r > b + 0.15)" % lbl, "r=%.3f b=%.3f" % [hor_col.r, hor_col.b])
		_check(float(metrics_d.get("daylight_factor", 0.0)) >= 0.40, "%s daylight_factor >= 0.40" % lbl, "got=%.3f" % float(metrics_d.get("daylight_factor", 0.0)))

	# Overcast & rain at 18.08h MUST NOT jump brighter than midday overcast/rain while keeping ambient readable
	var f_ov_noon: Dictionary = SeedLightingFrame.resolve_lighting_frame(13.5, {"weather_id": "overcast", "cloud_cover": 0.78}, "High", {})
	var f_ov_dusk: Dictionary = SeedLightingFrame.resolve_lighting_frame(18.08, {"weather_id": "overcast", "cloud_cover": 0.78}, "High", {})
	var ov_noon_sun: float = float((f_ov_noon.get("sun", {}) as Dictionary).get("energy", 99.0))
	var ov_dusk_sun: float = float((f_ov_dusk.get("sun", {}) as Dictionary).get("energy", 99.0))
	var ov_dusk_amb: float = float((f_ov_dusk.get("ambient", {}) as Dictionary).get("energy", 0.0))
	_check(ov_dusk_sun <= ov_noon_sun + 0.001, "Overcast at 18:05h never jumps brighter than midday overcast", "dusk=%.3f noon=%.3f" % [ov_dusk_sun, ov_noon_sun])
	_check(ov_dusk_amb >= 0.28, "Overcast at 18:05h keeps ambient gently readable (>= 0.28)", "got=%.3f" % ov_dusk_amb)

	var f_rain_noon: Dictionary = SeedLightingFrame.resolve_lighting_frame(14.5, {"weather_id": "rain", "cloud_cover": 0.90, "rain_intensity": 0.80}, "High", {})
	var f_rain_dusk: Dictionary = SeedLightingFrame.resolve_lighting_frame(18.08, {"weather_id": "rain", "cloud_cover": 0.90, "rain_intensity": 0.80}, "High", {})
	var rain_noon_sun: float = float((f_rain_noon.get("sun", {}) as Dictionary).get("energy", 99.0))
	var rain_dusk_sun: float = float((f_rain_dusk.get("sun", {}) as Dictionary).get("energy", 99.0))
	var rain_dusk_amb: float = float((f_rain_dusk.get("ambient", {}) as Dictionary).get("energy", 0.0))
	_check(rain_dusk_sun <= rain_noon_sun + 0.001, "Rain at 18:05h never jumps brighter than midday rain", "dusk=%.3f noon=%.3f" % [rain_dusk_sun, rain_noon_sun])
	_check(rain_dusk_amb >= 0.28, "Rain at 18:05h keeps ambient gently readable (>= 0.28)", "got=%.3f" % rain_dusk_amb)

	# Control check: 22.5h night MUST remain genuinely nocturnal
	var f_night: Dictionary = SeedLightingFrame.resolve_lighting_frame(22.5, {"weather_id": "clear", "cloud_cover": 0.15}, "High", {})
	var night_metrics: Dictionary = f_night.get("metrics", {}) as Dictionary
	var night_sun: Dictionary = f_night.get("sun", {}) as Dictionary
	var night_amb: Dictionary = f_night.get("ambient", {}) as Dictionary
	_check(bool(night_metrics.get("is_night", false)), "Night control (22.5h) keeps is_night == true")
	_check(float(night_sun.get("energy", 99.0)) <= 0.35, "Night control (22.5h) keeps moon energy <= 0.35", "got=%.3f" % float(night_sun.get("energy", 99.0)))
	_check(float(night_amb.get("energy", 99.0)) <= 0.20, "Night control (22.5h) keeps ambient energy <= 0.20", "got=%.3f" % float(night_amb.get("energy", 99.0)))


func _run() -> void:
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)
	await process_frame
	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_phase_a_zero_fog_writes()
	_phase_b_zero_unguarded_global_param_get()
	_phase_c_zero_tmp_runtime_hardcodes()
	_phase_d_dusk_exposure_not_crushed()

	await process_frame
	await process_frame
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_check(orphan_delta == 0, "Zero orphan node leaks", "orphan_delta=%d" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_rtx4060_vulkan_shader_hygiene checks=%d orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	else:
		printerr("FAIL headless_rtx4060_vulkan_shader_hygiene passed=%d failed=%d orphan_delta=%d" % [_passed, _failures.size(), orphan_delta])
		quit(1)


func _initialize() -> void:
	call_deferred("_run")
