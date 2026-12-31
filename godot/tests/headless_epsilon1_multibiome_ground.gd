extends SceneTree

## ORCH-EPSILON-1 Headless Verification Gate:
## Non-Temperate Multi-Biome Terrain Palettes (Terracotta Canyon / Red Mesa / Desert Oasis,
## Volcanic Basalt Gorge / Ash Badlands, Mistfen Marsh / Wetland Fen),
## Sculpted Alpine Snow Sastrugi Relief (< 65m LOD gate), Snow-Altitude Grass Suppression,
## SPIR-V Safety (0 FOG =, 0 pow(<=0), 0 inverted smoothstep), and 1:1 GPU/CPU Parity.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_epsilon1_multibiome_ground.gd

const GROUND_BINDING_SCRIPT = preload("res://scripts/seed_ground_material_binding.gd")
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

var _checks: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		printerr("[FAIL] headless_epsilon1_multibiome_ground: " + msg)


func _strip_comments(code: String) -> String:
	var out_lines := PackedStringArray()
	for raw_line: String in code.split("\n"):
		var slash_idx: int = raw_line.find("//")
		var clean_line: String = raw_line.substr(0, slash_idx) if slash_idx >= 0 else raw_line
		out_lines.append(clean_line)
	return "\n".join(out_lines)


func _has_balanced_delimiters(clean_code: String) -> bool:
	var brace_depth: int = 0
	var paren_depth: int = 0
	for i: int in range(clean_code.length()):
		var ch: String = clean_code.substr(i, 1)
		if ch == "{":
			brace_depth += 1
		elif ch == "}":
			brace_depth -= 1
			if brace_depth < 0:
				return false
		elif ch == "(":
			paren_depth += 1
		elif ch == ")":
			paren_depth -= 1
			if paren_depth < 0:
				return false
	return brace_depth == 0 and paren_depth == 0


func _resolve_repo_root() -> String:
	var godot_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	return godot_abs.get_base_dir()


func _run() -> void:
	await process_frame
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_root_children: int = root.get_child_count()

	var is_headless: bool = OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless"
	_check(is_headless, "Must execute strictly under --headless (got '%s')" % DisplayServer.get_name())

	_verify_terrain_shader_spirv_and_multibiome_spine()
	_verify_round4_cpu_parity()
	_verify_multibiome_ground_binding_and_palettes()
	_verify_distinct_non_emerald_signatures_and_snow_sastrugi()

	await process_frame
	await process_frame

	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	var root_delta: int = root.get_child_count() - baseline_root_children
	_check(orphan_delta == 0, "Zero orphan node leaks after teardown (delta=%d)" % orphan_delta)
	_check(root_delta == 0, "Zero SceneTree root child leaks after teardown (delta=%d)" % root_delta)

	if _failures.is_empty():
		print("PASS headless_epsilon1_multibiome_ground checks=%d orphan_delta=%d root_delta=%d" % [_checks, orphan_delta, root_delta])
		quit(0)
	else:
		printerr("FAIL headless_epsilon1_multibiome_ground passed=%d failed=%d orphan_delta=%d" % [_checks - _failures.size(), _failures.size(), orphan_delta])
		quit(1)


func _verify_terrain_shader_spirv_and_multibiome_spine() -> void:
	var sh: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	_check(sh != null and sh.get_rid().is_valid() and not sh.code.is_empty(), "seed_terrain_triplanar_pbr.gdshader compiles cleanly with valid RID")
	if sh == null:
		return

	var clean: String = _strip_comments(sh.code)
	_check(_has_balanced_delimiters(clean), "seed_terrain_triplanar_pbr.gdshader has balanced delimiters")

	# 1. Strictly ZERO FOG = writes & zero custom FOG tokens
	var fog_write_rx := RegEx.create_from_string("\\bFOG\\s*=")
	var custom_fog_rx := RegEx.create_from_string("\\b(FOG|fog_disabled|seed_eval_post_lighting_aerial_fog|seed_eval_aerial_fog_output)\\b")
	_check(fog_write_rx.search(clean) == null, "ZERO FOG = writes in seed_terrain_triplanar_pbr.gdshader")
	_check(custom_fog_rx.search(clean) == null, "ZERO custom FOG tokens in seed_terrain_triplanar_pbr.gdshader")

	# 2. Strictly ZERO inverted smoothstep(edge0 >= edge1) with numeric literals
	var ss_rx := RegEx.create_from_string("smoothstep\\(\\s*(-?[0-9]+(?:\\.[0-9]+)?)\\s*,\\s*(-?[0-9]+(?:\\.[0-9]+)?)\\s*,")
	var inverted_ss_count: int = 0
	for m: RegExMatch in ss_rx.search_all(clean):
		var e0: float = m.get_string(1).to_float()
		var e1: float = m.get_string(2).to_float()
		if e0 >= e1:
			inverted_ss_count += 1
	_check(inverted_ss_count == 0, "ZERO inverted smoothstep(edge0 >= edge1) SPIR-V UB hazards (found %d)" % inverted_ss_count)

	# 3. Strictly ZERO pow(abs(...)) / pow(<=0, y) triplanar hazards
	var pow_abs_rx := RegEx.create_from_string("\\bpow\\s*\\(\\s*abs\\s*\\(")
	_check(pow_abs_rx.search(clean) == null, "ZERO pow(abs(...)) SPIR-V UB hazards in seed_terrain_triplanar_pbr.gdshader")

	# 4. Lithology enum parity fix + non-temperate multi-biome & sculpted sastrugi helper
	_check(clean.contains("bool is_volcanic = (lith_id == 1);"), "shader maps volcanic basalt to canonical LithologyId 1")
	_check(clean.contains("bool is_terracotta = (lith_id == 4);"), "shader maps terracotta sandstone to canonical LithologyId 4")
	_check(clean.contains("void epsilon1_eval_multibiome_ground_and_snow("), "shader implements epsilon1_eval_multibiome_ground_and_snow")

	# 5. Strict < 65m shader ALU LOD gate inside epsilon1_eval_multibiome_ground_and_snow
	var eps_idx: int = clean.find("void epsilon1_eval_multibiome_ground_and_snow(")
	var eps_gate: int = clean.find("if (cam_dist < 65.0 && micro_lod > 0.001)", eps_idx)
	var eps_rot: int = clean.find("alpha1_rot_grad_noise(", eps_idx)
	_check(eps_idx > 0 and eps_gate > eps_idx and eps_rot > eps_gate, "epsilon1_eval_multibiome_ground_and_snow gates fine noise strictly inside cam_dist < 65m")
	_check(clean.contains("dune_sculpt") and clean.contains("sast_slope_v"), "shader computes asymmetric wind-sculpted snow sastrugi relief")
	_check(clean.contains("float alpine_frost_w = smoothstep(alpine_snowline_m - 18.0, alpine_snowline_m + 10.0, wpos.y)"), "rural track shader suppresses summer grass above alpine snowline")
	_check(clean.contains("bool epsilon1_is_marsh_ground(int lith_id, float wetness_in, float world_y)"), "shader centralizes unified Mistfen marsh predicate (lith=5, wet>=0.72, y<=18m)")
	_check(clean.contains("(lith_id == 5) && (wetness_in >= 0.72) && (world_y <= 18.0)"), "shader marsh predicate isolates lowland Mistfen marsh from upland birch woods (wet>=0.72, y<=18m)")
	_check(clean.contains("bool is_v1_alpine_snow = (v1_lith_id != 1) && (v_world_pos.y >= alpine_snowline_m - 26.0) && (v1_sem_w.w > 0.18) && (v1_soil_depth > 0.08);"), "V1 terrain path routes alpine snow tiles with 1:1 V2 thresholds (152m/0.18/0.08)")


func _verify_round4_cpu_parity() -> void:
	var cpp_path: String = _resolve_repo_root().path_join("scripts/engineering/lib/round4-cpu.cpp")
	_check(FileAccess.file_exists(cpp_path), "round4-cpu.cpp exists for 1:1 GPU/CPU parity")
	if not FileAccess.file_exists(cpp_path):
		return
	var src: String = FileAccess.get_file_as_string(cpp_path)
	_check(src.contains("inline void epsilon1ApplyMultibiomeGroundAndSnowCpu("), "round4-cpu.cpp implements 1:1 epsilon1ApplyMultibiomeGroundAndSnowCpu")
	_check(src.contains("bool is_volcanic = (lith_id == 1);"), "round4-cpu.cpp maps volcanic basalt to canonical LithologyId 1")
	_check(src.contains("bool is_terracotta = (lith_id == 4);"), "round4-cpu.cpp maps terracotta sandstone to canonical LithologyId 4")
	_check(src.contains("float alpine_frost_w = smoothstepF(160.0f, 188.0f, world_pos.y)"), "round4-cpu.cpp suppresses rural track summer grass above alpine snowline")
	_check(src.contains("inline bool epsilon1IsMarshGroundCpu(int lith_id, float wetness_in, float world_y)"), "round4-cpu.cpp centralizes unified Mistfen marsh predicate 1:1 with GLSL")
	_check(src.contains("bool is_v1_alpine_snow = (lith_id != 1) && (world_pos.y >= 152.0f) && (sat(c1.w) > 0.18f) && (sat(c0.w) > 0.08f);"), "round4-cpu.cpp routes V1 alpine snow tiles with 1:1 thresholds matching GLSL")
	_check(not src.contains("smoothstepF(0.34f, 0.10f,"), "round4-cpu.cpp has zero inverted smoothstepF(0.34, 0.10)")
	var eps_cpp_idx: int = src.find("inline void epsilon1ApplyMultibiomeGroundAndSnowCpu(")
	var eps_cpp_gate: int = src.find("if (cam_dist < 65.0f && micro_lod > 0.001f)", eps_cpp_idx)
	var eps_cpp_rot: int = src.find("alpha1RotGradNoiseCpu(", eps_cpp_idx)
	_check(eps_cpp_idx > 0 and eps_cpp_gate > eps_cpp_idx and eps_cpp_rot > eps_cpp_gate, "round4-cpu.cpp gates fine sastrugi & multi-biome noise strictly inside cam_dist < 65m")


func _verify_multibiome_ground_binding_and_palettes() -> void:
	var biome_cases: Array[Dictionary] = [
		{"id": "terracotta_canyon", "expected_profile": "terracotta_canyon", "expected_lith": 4, "emerald": false},
		{"id": "red_mesa", "expected_profile": "terracotta_canyon", "expected_lith": 4, "emerald": false},
		{"id": "amber_canyon_badlands", "expected_profile": "terracotta_canyon", "expected_lith": 4, "emerald": false},
		{"id": "desert_oasis", "expected_profile": "terracotta_canyon", "expected_lith": 4, "emerald": false},
		{"id": "basalt_gorge", "expected_profile": "basalt_gorge", "expected_lith": 1, "emerald": false},
		{"id": "volcanic_ash", "expected_profile": "basalt_gorge", "expected_lith": 1, "emerald": false},
		{"id": "marsh_fen", "expected_profile": "marsh_fen", "expected_lith": 5, "emerald": false},
		{"id": "mistfen", "expected_profile": "marsh_fen", "expected_lith": 5, "emerald": false},
		{"id": "alpine_snowpeak", "expected_profile": "alpine_snowpeak", "expected_lith": 2, "emerald": false},
		{"id": "temperate_meadow", "expected_profile": "wildflower_meadow", "expected_lith": 0, "emerald": true},
	]

	var binder: RefCounted = GROUND_BINDING_SCRIPT.new()
	var terrain_shader: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var mat := ShaderMaterial.new()
	mat.shader = terrain_shader

	for tc: Dictionary in biome_cases:
		var bid: String = String(tc["id"])
		var profile: Dictionary = GROUND_BINDING_SCRIPT.resolve_biome_ground_profile(bid)
		_check(String(profile.get("biome_key", "")) == String(tc["expected_profile"]),
			"Biome '%s' resolves to profile '%s' (got '%s')" % [bid, tc["expected_profile"], profile.get("biome_key", "")])
		_check(int(profile.get("lithology_id", -1)) == int(tc["expected_lith"]),
			"Biome '%s' binds lithology_id=%d (got %d)" % [bid, int(tc["expected_lith"]), int(profile.get("lithology_id", -1))])
		_check(bool(profile.get("allow_emerald_grass", true)) == bool(tc["emerald"]),
			"Biome '%s' emerald grass flag matches expected (%s)" % [bid, str(tc["emerald"])])

		var packet: Dictionary = GROUND_BINDING_SCRIPT.build_biome_ground_packet(bid, GROUND_BINDING_SCRIPT.DEFAULT_PRESET_ID)
		var val: Dictionary = GROUND_BINDING_SCRIPT.validate_packet(packet)
		_check(bool(val.get("ok", false)), "Biome packet '%s' passes validate_packet (%s)" % [bid, str(val.get("reason", ""))])

		var bind_err: Error = binder.bind_ground_cover(mat, packet)
		_check(bind_err == OK, "bind_ground_cover succeeds for biome '%s' (err=%d)" % [bid, int(bind_err)])


func _verify_distinct_non_emerald_signatures_and_snow_sastrugi() -> void:
	# 1. Terracotta Canyon / Red Mesa / Desert Oasis at (-4370, 128, -1790): warm red-ochre dust, ZERO emerald grass
	var terra: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"terracotta_canyon", Vector3(-4370.0, 128.0, -1790.0), Vector3.UP, 0.14, 0.18, 22.0
	)
	var terra_c: Color = terra.get("color_srgb", Color.BLACK)
	_check(not bool(terra.get("is_emerald_grass", true)), "Terracotta canyon ground is NEVER emerald grass")
	_check(terra_c.r > terra_c.g + 0.12 and terra_c.r > terra_c.b + 0.20,
		"Terracotta canyon exhibits warm ochre-terracotta palette (rgb=%.2f,%.2f,%.2f)" % [terra_c.r, terra_c.g, terra_c.b])

	var desert: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"desert_oasis", Vector3(-3900.0, 96.0, -2100.0), Vector3.UP, 0.10, 0.12, 24.0
	)
	var desert_c: Color = desert.get("color_srgb", Color.BLACK)
	_check(not bool(desert.get("is_emerald_grass", true)), "Desert oasis ground is NEVER emerald grass")
	_check(desert_c.r > desert_c.g + 0.10, "Desert oasis exhibits warm sandstone/clay palette (rgb=%.2f,%.2f,%.2f)" % [desert_c.r, desert_c.g, desert_c.b])

	# 2. Volcanic Basalt Gorge / Ash Badlands: dark charcoal-obsidian & cinder ash, snow-resistant, ZERO emerald grass
	var volc: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"basalt_gorge", Vector3(4200.0, 142.0, -3200.0), Vector3.UP, 0.15, 0.18, 22.0
	)
	var volc_c: Color = volc.get("color_srgb", Color.WHITE)
	var volc_luma: float = 0.299 * volc_c.r + 0.587 * volc_c.g + 0.114 * volc_c.b
	_check(not bool(volc.get("is_emerald_grass", true)), "Volcanic basalt gorge is NEVER emerald grass")
	_check(volc_luma < 0.36, "Volcanic basalt gorge reads dark charcoal-obsidian/ash (luma=%.2f)" % volc_luma)
	var volc_high: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"volcanic_ash", Vector3(4250.0, 225.0, -3240.0), Vector3.UP, 0.15, 0.15, 22.0
	)
	_check(float(volc_high.get("alpine_snow_weight", 1.0)) <= 0.01, "Volcanic basalt resists snow cap even above snowline")

	# 3. Mistfen Marsh / Wetland Fen at (1580, 14, -515): dark peat/sedge + wet mire roughness contrast (0.88 vs 0.28), ZERO emerald lawn
	var marsh_min_r: float = 1.0
	var marsh_max_r: float = 0.0
	var marsh_any_emerald: bool = false
	for i: int in range(36):
		var px: float = 1540.0 + float(i % 6) * 19.0
		var pz: float = -560.0 + float(i / 6) * 19.0
		var m_sig: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
			"marsh_fen", Vector3(px, 14.0, pz), Vector3.UP, 0.86, 0.08, 20.0
		)
		if bool(m_sig.get("is_emerald_grass", false)):
			marsh_any_emerald = true
		var mr: float = float(m_sig.get("roughness", 0.5))
		marsh_min_r = minf(marsh_min_r, mr)
		marsh_max_r = maxf(marsh_max_r, mr)
	_check(not marsh_any_emerald, "Mistfen marsh sweep produces ZERO bright emerald lawn samples")
	_check(marsh_max_r >= 0.78 and marsh_min_r <= 0.42 and (marsh_max_r - marsh_min_r) >= 0.40,
		"Mistfen marsh exhibits strong dry peat vs wet glistening mire roughness contrast (min=%.2f max=%.2f)" % [marsh_min_r, marsh_max_r])
	# Temperate wet riverbank / BirchSunlitGrove (y=56m, wet=0.58, Alluvium) must NOT marshify!
	var birch_wet: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"marsh_fen", Vector3(240.0, 56.0, -320.0), Vector3.UP, 0.58, 0.12, 20.0
	)
	_check(float(birch_wet.get("mire_mask", 1.0)) == 0.0, "Temperate wet riverbank (wet=0.58, Alluvium) does NOT trigger marshification")

	# 4. Alpine Snow at town_white_horn (-3150, 264, -10500): high-albedo winter snow, cool-blue trough shadow,
	#    sculpted sastrugi relief (< 65m) that gates off > 65m, dark slate on steep ridges, ZERO summer grass!
	var snow_near_min_luma: float = 1.0
	var snow_near_max_luma: float = 0.0
	var snow_near_max_relief: float = 0.0
	var snow_has_cool_blue_bounce: bool = false
	var snow_any_emerald: bool = false
	for i: int in range(24):
		var sx: float = -3150.0 + float(i) * 1.1
		var sz: float = -10500.0 + float(i) * 1.7
		var s_sig: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
			"alpine_snowpeak", Vector3(sx, 264.0, sz), Vector3.UP, 0.40, 0.14, 18.0
		)
		if bool(s_sig.get("is_emerald_grass", false)):
			snow_any_emerald = true
		var sc: Color = s_sig.get("color_srgb", Color.BLACK)
		var luma: float = 0.299 * sc.r + 0.587 * sc.g + 0.114 * sc.b
		snow_near_min_luma = minf(snow_near_min_luma, luma)
		snow_near_max_luma = maxf(snow_near_max_luma, luma)
		snow_near_max_relief = maxf(snow_near_max_relief, float(s_sig.get("sastrugi_relief", 0.0)))
		if sc.b > sc.r + 0.04:
			snow_has_cool_blue_bounce = true
		_check(float(s_sig.get("alpine_snow_weight", 0.0)) >= 0.85,
			"Alpine flat at y=264m maintains strong snow cover (w=%.2f)" % float(s_sig.get("alpine_snow_weight", 0.0)))
	_check(not snow_any_emerald, "Alpine snowfield at y=264m has ZERO summer green grass")
	_check(snow_near_max_luma >= 0.84 and (snow_near_max_luma - snow_near_min_luma) >= 0.08,
		"Alpine snowfield shows crisp high-albedo sastrugi crest-vs-trough contrast (min=%.2f max=%.2f)" % [snow_near_min_luma, snow_near_max_luma])
	_check(snow_has_cool_blue_bounce, "Alpine snow sastrugi troughs exhibit cool cerulean shadow bounce (b > r)")
	_check(snow_near_max_relief > 0.05, "Alpine snow near < 65m computes active sculpted sastrugi relief (max=%.3f)" % snow_near_max_relief)

	var snow_far: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"alpine_snowpeak", Vector3(-3150.0, 264.0, -10500.0), Vector3.UP, 0.40, 0.14, 78.0
	)
	_check(float(snow_far.get("sastrugi_relief", 1.0)) == 0.0,
		"Alpine snow strictly gates fine sastrugi micro-relief OFF past 65m LOD (got %.3f)" % float(snow_far.get("sastrugi_relief", 1.0)))

	var alpine_cliff: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"alpine_snowpeak", Vector3(-3120.0, 272.0, -10460.0), Vector3.UP, 0.30, 0.78, 24.0
	)
	var cliff_c: Color = alpine_cliff.get("color_srgb", Color.WHITE)
	var cliff_luma: float = 0.299 * cliff_c.r + 0.587 * cliff_c.g + 0.114 * cliff_c.b
	_check(not bool(alpine_cliff.get("is_emerald_grass", true)) and cliff_luma < 0.48 and float(alpine_cliff.get("alpine_snow_weight", 1.0)) < 0.10,
		"Steep alpine ridge at y=272m exposes dark alpine slate rock (luma=%.2f, snow_w=%.2f)" % [cliff_luma, float(alpine_cliff.get("alpine_snow_weight", 1.0))])

	# 5. Inter-biome color separation: terracotta, volcanic, marsh, and alpine are unmistakably distinct
	var marsh_sample: Dictionary = GROUND_BINDING_SCRIPT.evaluate_multibiome_ground_signature(
		"marsh_fen", Vector3(1580.0, 14.0, -515.0), Vector3.UP, 0.86, 0.08, 20.0
	)
	var marsh_c: Color = marsh_sample.get("color_srgb", Color.BLACK)
	var snow_c: Color = snow_far.get("color_srgb", Color.WHITE)
	var d_terra_volc: float = Vector3(terra_c.r - volc_c.r, terra_c.g - volc_c.g, terra_c.b - volc_c.b).length()
	var d_terra_marsh: float = Vector3(terra_c.r - marsh_c.r, terra_c.g - marsh_c.g, terra_c.b - marsh_c.b).length()
	var d_snow_volc: float = Vector3(snow_c.r - volc_c.r, snow_c.g - volc_c.g, snow_c.b - volc_c.b).length()
	_check(d_terra_volc > 0.30 and d_terra_marsh > 0.30 and d_snow_volc > 0.60,
		"Distinct inter-biome chromatic separation (terra-volc=%.2f terra-marsh=%.2f snow-volc=%.2f)" % [d_terra_volc, d_terra_marsh, d_snow_volc])
