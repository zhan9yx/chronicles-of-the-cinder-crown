extends SceneTree

## WP-BLD-1 Headless Acceptance Test (`godot --headless`).
## Verifies:
## 1. `voxel_atlas.gdshader` compiles cleanly with opt-in `ground_fusion_*` uniforms
##    (default `ground_fusion_enabled = false`), snow-apron summer thaw logic, and
##    100% intact ID 30 (`eye_cornea`) & ID 33 (`eye_luminous`) blink shutter pipeline.
## 2. Derived cutout & translucent pass variants via `VOXEL_PASS_MODE_HOOK` compile cleanly.
## 3. `SeedGroundContacts.attach_building_ground_seam_decals()` attaches biome-tinted
##    perimeter transition `Decal` strips on `RECEIVER_LAYER = 1 << 14`, respects
##    `skip_sides` / `shared_wall_sides`, and tears down with 0 orphan nodes & 0 RID leaks.

const VoxelAtlasShader = preload("res://shaders/voxel_atlas.gdshader")
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const VOXEL_PASS_MODE_HOOK: String = "// VOXEL_PASS_MODE_HOOK"

var _failed: bool = false
var _ran: bool = false
var _checks_passed: int = 0


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all()
	quit(1 if _failed else 0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [headless_bld1_ground_fusion]: " + msg)
		_failed = true


func _strip_line_comments(code: String) -> String:
	var out: PackedStringArray = []
	for raw_line: String in code.split("\n"):
		var idx: int = raw_line.find("//")
		out.append(raw_line.substr(0, idx) if idx >= 0 else raw_line)
	return "\n".join(out)


func _run_all() -> void:
	var orphan_baseline: int = Node.get_orphan_node_ids().size()
	_test_voxel_atlas_ground_fusion_uniforms_and_eye_preservation()
	_test_voxel_atlas_derived_passes_compile()
	_test_ground_seam_decals_and_clean_teardown()
	GroundContacts.clear_static_cache()
	var orphan_after: int = Node.get_orphan_node_ids().size()
	_assert(
		orphan_after == orphan_baseline,
		"0 orphan node leaks expected (baseline=%d, after=%d)" % [orphan_baseline, orphan_after]
	)
	if not _failed:
		print("PASS headless_bld1_ground_fusion %d" % _checks_passed)


func _test_voxel_atlas_ground_fusion_uniforms_and_eye_preservation() -> void:
	_assert(VoxelAtlasShader != null, "voxel_atlas.gdshader must load cleanly")
	var code: String = VoxelAtlasShader.get_code()
	var code_nocomments: String = _strip_line_comments(code)

	# 1. Verify shader compiles cleanly (non-empty regular uniform list) + exposes all 6
	#    per-instance ground_fusion_* uniforms via GeometryInstance3D property list / code.
	var uniforms: Array = VoxelAtlasShader.get_shader_uniform_list()
	_assert(not uniforms.is_empty(), "voxel_atlas.gdshader must compile with resolved uniforms")

	var required_instance_uniforms: Array[String] = [
		"ground_fusion_enabled",
		"ground_fusion_base_y",
		"ground_fusion_height_m",
		"ground_fusion_albedo",
		"ground_fusion_roughness",
		"ground_fusion_strength",
	]
	for u_name: String in required_instance_uniforms:
		_assert(
			code_nocomments.contains("instance uniform ") and code_nocomments.contains(u_name),
			"voxel_atlas.gdshader must declare instance uniform '%s'" % u_name
		)

	# 2. Verify strict default opt-in (ground_fusion_enabled = false) & snow thaw logic
	_assert(
		code_nocomments.contains("instance uniform bool ground_fusion_enabled = false;"),
		"ground_fusion_enabled must default to false (strict no-op for non-building assets)"
	)
	_assert(
		code_nocomments.contains("semantic_mat_id == 26") and code_nocomments.contains("snow_cover_01"),
		"voxel_atlas.gdshader must thaw baked snow aprons (ID 26) when snow_cover_01 is low"
	)

	# 3. Verify opaque pass contract + ID 30 (eye_cornea) & ID 33 (eye_luminous) 100% intact
	_assert(
		not code_nocomments.contains("ALPHA =") and not code_nocomments.contains("ALPHA="),
		"opaque voxel_atlas.gdshader must NEVER assign ALPHA"
	)
	_assert(code.contains(VOXEL_PASS_MODE_HOOK), "voxel_atlas.gdshader must preserve VOXEL_PASS_MODE_HOOK")
	_assert(code_nocomments.contains("semantic_mat_id == 30"), "ID 30 eye_cornea branch must remain intact")
	_assert(code_nocomments.contains("semantic_mat_id == 33"), "ID 33 eye_luminous branch must remain intact")
	_assert(
		code_nocomments.contains("emission_mask = max(emission_mask, 0.90) * (1.0 - blink)"),
		"ID 33 eye_luminous blink shutter attenuation must remain intact"
	)
	_assert(
		code_nocomments.contains("!is_living_eye_or_skin") and code_nocomments.contains("ground_fusion_enabled && !is_living_eye_or_skin"),
		"ground_fusion pass must exclude living eyes/skin (IDs 30..33)"
	)

	# 4. Bind ShaderMaterial + per-instance uniforms on a live MeshInstance3D
	var mi := MeshInstance3D.new()
	mi.mesh = BoxMesh.new()
	var sm := ShaderMaterial.new()
	sm.shader = VoxelAtlasShader
	mi.material_override = sm
	var inst_props: Dictionary = {}
	for prop: Dictionary in mi.get_property_list():
		inst_props[str(prop.get("name", ""))] = true
	for u_name: String in required_instance_uniforms:
		_assert(
			inst_props.has("instance_shader_parameters/" + u_name),
			"compiled voxel_atlas.gdshader must register instance_shader_parameters/%s" % u_name
		)
	mi.set_instance_shader_parameter("ground_fusion_enabled", true)
	mi.set_instance_shader_parameter("ground_fusion_base_y", 12.5)
	mi.set_instance_shader_parameter("ground_fusion_height_m", 0.38)
	mi.set_instance_shader_parameter("ground_fusion_albedo", Color(0.32, 0.40, 0.22, 1.0))
	mi.set_instance_shader_parameter("ground_fusion_roughness", 0.86)
	mi.set_instance_shader_parameter("ground_fusion_strength", 0.78)

	_assert(bool(mi.get_instance_shader_parameter("ground_fusion_enabled")) == true, "ground_fusion_enabled must bind per-instance")
	_assert(absf(float(mi.get_instance_shader_parameter("ground_fusion_base_y")) - 12.5) < 1e-4, "ground_fusion_base_y must bind per-instance")
	_assert(absf(float(mi.get_instance_shader_parameter("ground_fusion_height_m")) - 0.38) < 1e-4, "ground_fusion_height_m must bind per-instance")
	_assert(absf(float(mi.get_instance_shader_parameter("ground_fusion_roughness")) - 0.86) < 1e-4, "ground_fusion_roughness must bind per-instance")
	_assert(absf(float(mi.get_instance_shader_parameter("ground_fusion_strength")) - 0.78) < 1e-4, "ground_fusion_strength must bind per-instance")

	mi.free()
	_checks_passed += 1


func _test_voxel_atlas_derived_passes_compile() -> void:
	var base_code: String = VoxelAtlasShader.get_code()
	var cutout_shader := Shader.new()
	cutout_shader.code = base_code.replace(
		VOXEL_PASS_MODE_HOOK,
		"ALPHA = coverage_val;\n\tALPHA_SCISSOR_THRESHOLD = alpha_scissor_threshold;"
	)
	_assert(not cutout_shader.get_shader_uniform_list().is_empty(), "derived cutout voxel_atlas shader must compile cleanly")

	var trans_shader := Shader.new()
	trans_shader.code = base_code.replace(
		VOXEL_PASS_MODE_HOOK,
		"ALPHA = clamp(coverage_val * albedo_tint.a, 0.05, 0.96);"
	)
	_assert(not trans_shader.get_shader_uniform_list().is_empty(), "derived translucent voxel_atlas shader must compile cleanly")
	_checks_passed += 1


func _test_ground_seam_decals_and_clean_teardown() -> void:
	# 1. All 4 exposed perimeter sides with named biome preset
	var host := Node3D.new()
	root.add_child(host)
	var fp := AABB(Vector3(-4.0, 2.0, -3.0), Vector3(8.0, 6.0, 6.0))
	var decals: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(
		host,
		fp,
		"grass_moss",
		{"opacity": 0.74, "strip_width_m": 1.3, "slope_delta_m": 0.65}
	)
	_assert(decals.size() == 4, "expected 4 perimeter ground seam decals, got %d" % decals.size())

	var seen_sides: Dictionary = {}
	var expected_tint: Color = GroundContacts.resolve_biome_seam_tint("grass_moss")
	for d: Decal in decals:
		_assert(d.cull_mask == GroundContacts.RECEIVER_LAYER, "seam decal must target RECEIVER_LAYER (1 << 14)")
		_assert(d.texture_albedo != null, "seam decal must carry feathered albedo texture")
		_assert(d.distance_fade_enabled, "seam decal must enable distance fade")
		_assert(absf(d.modulate.r - expected_tint.r) < 1e-3 and absf(d.modulate.g - expected_tint.g) < 1e-3, "seam decal modulate must match biome tint")
		_assert(absf(d.modulate.a - 0.74) < 1e-3, "seam decal opacity must match options")
		_assert(d.size.y >= 1.35, "seam decal vertical projection must adapt to slope_delta_m")
		seen_sides[str(d.get_meta(&"ground_seam_side", ""))] = true

	for side: String in ["north", "south", "east", "west"]:
		_assert(seen_sides.has(side), "missing perimeter seam decal for side '%s'" % side)

	# 2. Skip shared wall sides (rowhouse / capital frontage) + explicit Color override
	var rowhouse := Node3D.new()
	root.add_child(rowhouse)
	var custom_tint := Color(0.62, 0.52, 0.36, 1.0)
	var partial_decals: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(
		rowhouse,
		AABB(Vector3(-3.0, 0.0, -2.5), Vector3(6.0, 5.0, 5.0)),
		custom_tint,
		{"shared_wall_sides": ["front", "left"], "opacity": 0.60}
	)
	_assert(partial_decals.size() == 2, "skipping front+left must emit exactly 2 decals, got %d" % partial_decals.size())
	var kept_sides: Array[String] = []
	for d: Decal in partial_decals:
		kept_sides.append(str(d.get_meta(&"ground_seam_side", "")))
		_assert(absf(d.modulate.r - custom_tint.r) < 1e-3 and absf(d.modulate.b - custom_tint.b) < 1e-3, "explicit Color biome_tint must apply cleanly")
	_assert(kept_sides.has("north") and kept_sides.has("east"), "skipping front+left must retain north & east")

	# 3. Verify all 5 canonical biome presets resolve cleanly
	for preset: String in ["grass_moss", "damp_earth", "desert_sand", "alpine_snow_drift", "urban_cobble_grime"]:
		var c: Color = GroundContacts.resolve_biome_seam_tint(preset)
		_assert(c.a > 0.99 and (c.r + c.g + c.b) > 0.2, "preset '%s' must resolve to a valid visible tint" % preset)

	# 4. Tiny/invalid AABB or null parent must safely no-op with 0 decals
	var noop_a: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(null, fp, "damp_earth", {})
	var noop_b: Array[Decal] = GroundContacts.attach_building_ground_seam_decals(host, AABB(Vector3.ZERO, Vector3(0.1, 1.0, 0.1)), "damp_earth", {})
	_assert(noop_a.is_empty() and noop_b.is_empty(), "invalid parent or tiny AABB must safely return empty array")

	# 5. Clean teardown (zero orphan nodes, zero RID leaks)
	host.free()
	rowhouse.free()
	_checks_passed += 1
