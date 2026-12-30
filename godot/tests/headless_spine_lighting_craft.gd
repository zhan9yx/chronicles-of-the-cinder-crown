extends SceneTree

## WP-A7 Headless Verification Suite:
##   1. ProjectSettings PEEPER P0.1 & RTX 4060 occlusion culling guardrails
##   2. SeedLightingFrame single-writer profile ownership (request_profile / withdraw_profile)
##   3. Full PEEPER P0+P1 config bindings across Low / Medium / High / Ultra (outdoor + indoor)
##   4. RTX 4060 MSAA + TAA mutual-exclusion guardrail (msaa_3d == 0 whenever use_taa == true)
##   5. P0.2 Albedo-only native C++ mipmaps (ChunkMeshBuilder + SeedAssetHydrator)
##   6. P0.3/P0.4 Indoor VoxelGI + ReflectionProbe + FogVolume + hearth shadow caster cap (<= 2)
##      + SeedInteriorCellManager profile push/pop
##   7. P0.4 Exterior SeedFixtureLighting tightened shadow params + pooled ellipsoid FogVolumes
##   8. P1.2/P1.3 & perf shader contracts across all 5 modified shaders + Option B eye cornea
##   9. Strict zero-orphan / zero-root-delta hygiene

const FixtureLightingScript = preload("res://scripts/seed_fixture_lighting.gd")
const InteriorShellKitScript = preload("res://scripts/seed_interior_shell_kit.gd")
const InteriorCellManagerScript = preload("res://scripts/seed_interior_cell_manager.gd")
const ChunkMeshBuilderScript = preload("res://scripts/chunk_mesh_builder.gd")

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := "FAIL: %s%s" % [label, (" — " + detail) if not detail.is_empty() else ""]
		_failures.append(msg)
		printerr(msg)


func _approx(a: float, b: float, eps: float = 0.002) -> bool:
	return absf(a - b) <= eps


func _read_text(res_path: String) -> String:
	var f := FileAccess.open(res_path, FileAccess.READ)
	if f == null:
		return ""
	var txt := f.get_as_text()
	f.close()
	return txt


func _initialize() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_before: int = root.get_child_count()

	_test_project_settings()
	_test_quality_profiles_and_rtx4060_aa()
	_test_lighting_frame_peeper_and_profile_stack()
	_test_albedo_only_mipmaps()
	_test_interior_shell_and_cell_manager()
	_test_fixture_lighting_and_fog_volumes()
	_test_shaders_and_cornea_guardrails()

	SeedLightingFrame.reset_diagnostics()
	SeedLightingFrame.clear_static_cache()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_children_after: int = root.get_child_count()
	var orphan_delta: int = orphans_after - orphans_before
	var root_delta: int = root_children_after - root_children_before
	_check(orphan_delta == 0, "zero_orphan_delta", "before=%d after=%d delta=%d" % [orphans_before, orphans_after, orphan_delta])
	_check(root_delta == 0, "zero_root_delta", "before=%d after=%d delta=%d" % [root_children_before, root_children_after, root_delta])

	print("WP-A7 headless_spine_lighting_craft: %d/%d passed (orphan_delta=%d, root_delta=%d)" % [
		_passed, _passed + _failed, orphan_delta, root_delta
	])
	if _failed > 0:
		for fmsg: String in _failures:
			printerr("  * " + fmsg)
		quit(1)
	else:
		quit(0)


func _test_project_settings() -> void:
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	_check(not peeper.is_empty(), "peeper_config_section_loaded")
	_check(not perf.is_empty(), "perf_guardrails_section_loaded")

	var aniso_lvl: int = int(ProjectSettings.get_setting("rendering/textures/default_filters/anisotropic_filtering_level", -1))
	_check(aniso_lvl == int(peeper.get("aniso_project_setting_level", 4)), "project_aniso_level_16x", "got=%d" % aniso_lvl)

	var vf_sz: int = int(ProjectSettings.get_setting("rendering/environment/volumetric_fog/volume_size", -1))
	var vf_dp: int = int(ProjectSettings.get_setting("rendering/environment/volumetric_fog/volume_depth", -1))
	_check(vf_sz == 96 and vf_dp == 96, "project_volumetric_fog_96_froxels", "size=%d depth=%d" % [vf_sz, vf_dp])

	var q0: int = int(ProjectSettings.get_setting("rendering/lights_and_shadows/positional_shadow/atlas_quadrant_0_subdiv", -1))
	var q1: int = int(ProjectSettings.get_setting("rendering/lights_and_shadows/positional_shadow/atlas_quadrant_1_subdiv", -1))
	var q2: int = int(ProjectSettings.get_setting("rendering/lights_and_shadows/positional_shadow/atlas_quadrant_2_subdiv", -1))
	var q3: int = int(ProjectSettings.get_setting("rendering/lights_and_shadows/positional_shadow/atlas_quadrant_3_subdiv", -1))
	_check([q0, q1, q2, q3] == [1, 2, 2, 4], "project_positional_shadow_quads_1_2_2_4", "got=%s" % str([q0, q1, q2, q3]))

	var occ: bool = bool(ProjectSettings.get_setting("rendering/occlusion_culling/use_occlusion_culling", false))
	_check(occ == bool(perf.get("enable_occlusion_culling", true)), "project_occlusion_culling_enabled", "got=%s" % str(occ))


func _test_quality_profiles_and_rtx4060_aa() -> void:
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var low_p: Dictionary = SeedQualityProfile.get_profile("Low")
	var med_p: Dictionary = SeedQualityProfile.get_profile("Medium")
	var high_p: Dictionary = SeedQualityProfile.get_profile("High")
	var ultra_p: Dictionary = SeedQualityProfile.get_profile("Ultra")

	# P0.1 / P0.3 tier overrides (RTX 4060 High caps aniso_level at 8; Ultra keeps 16)
	_check(int(low_p["aniso_level"]) == 4 and not bool(low_p["voxelgi_enabled"]), "low_tier_aniso4_no_voxelgi")
	_check(int(med_p["aniso_level"]) == 8 and not bool(med_p["voxelgi_enabled"]), "med_tier_aniso8_no_voxelgi")
	_check(int(high_p["aniso_level"]) == 8 and bool(high_p["voxelgi_enabled"]), "high_tier_aniso8_voxelgi_on", "got=%s" % str(high_p["aniso_level"]))
	_check(int(ultra_p["aniso_level"]) == 16 and bool(ultra_p["voxelgi_enabled"]), "ultra_tier_aniso16_voxelgi_on")

	# P0.4 High directional shadow crispness (RTX 4060 2-split budget: split_1=0.22, soft_quality=1)
	_check(_approx(float(high_p["shadow_split_1"]), 0.22, 0.001), "high_shadow_split_1", "got=%s" % str(high_p["shadow_split_1"]))
	_check(_approx(float(high_p["shadow_bias"]), float(peeper.get("directional_high_shadow_bias", 0.018)), 0.001), "high_shadow_bias", "got=%s" % str(high_p["shadow_bias"]))
	_check(_approx(float(high_p["shadow_normal_bias"]), float(peeper.get("directional_high_shadow_normal_bias", 0.85)), 0.01), "high_shadow_normal_bias", "got=%s" % str(high_p["shadow_normal_bias"]))
	_check(_approx(float(high_p["shadow_blur"]), float(peeper.get("directional_high_blur", 0.72)), 0.01), "high_shadow_blur", "got=%s" % str(high_p["shadow_blur"]))
	_check(int(high_p["shadow_soft_quality"]) == 1, "high_shadow_soft_quality", "got=%s" % str(high_p["shadow_soft_quality"]))

	# P1.1 Outdoor SSAO contact & light_affect (RTX 4060 High clamps radius/detail and keeps intensity=1.65)
	_check(_approx(float(high_p["ssao_radius"]), 0.55, 0.005), "high_outdoor_ssao_radius", "got=%s" % str(high_p["ssao_radius"]))
	_check(_approx(float(high_p["ssao_intensity"]), 1.65, 0.005), "high_outdoor_ssao_intensity", "got=%s" % str(high_p["ssao_intensity"]))
	_check(_approx(float(high_p["ssao_power"]), float(peeper.get("ssao_power_outdoor", 1.65)), 0.005), "high_outdoor_ssao_power", "got=%s" % str(high_p["ssao_power"]))
	_check(_approx(float(high_p["ssao_detail"]), 0.50, 0.005), "high_outdoor_ssao_detail", "got=%s" % str(high_p["ssao_detail"]))
	_check(_approx(float(high_p["ssao_light_affect"]), float(peeper.get("ssao_light_affect_outdoor", 0.14)), 0.005), "high_outdoor_ssao_light_affect", "got=%s" % str(high_p["ssao_light_affect"]))
	_check(_approx(float(high_p["ssao_ao_channel_affect"]), float(peeper.get("ssao_ao_channel_affect_outdoor", 0.38)), 0.005), "high_outdoor_ssao_ao_channel_affect", "got=%s" % str(high_p["ssao_ao_channel_affect"]))

	# RTX 4060 CRITICAL: Disallow MSAA + TAA stacking on BOTH High AND Ultra!
	var aa_high: Dictionary = SeedQualityProfile.resolve_aa_contract("High", 1.0)
	var aa_ultra: Dictionary = SeedQualityProfile.resolve_aa_contract("Ultra", 1.0)
	var aa_ultra_notaa: Dictionary = SeedQualityProfile.resolve_aa_contract("Ultra", 1.0, {"use_taa": false})
	var aa_ultra_fsr2: Dictionary = SeedQualityProfile.resolve_aa_contract("Ultra", 0.75)

	_check(bool(aa_high["use_taa"]) and int(aa_high["msaa_3d"]) == 0, "rtx4060_high_taa_no_msaa", "got=%s" % str(aa_high))
	_check(bool(aa_ultra["use_taa"]) and int(aa_ultra["msaa_3d"]) == 0, "rtx4060_ultra_taa_no_msaa", "got=%s" % str(aa_ultra))
	_check(int(high_p["msaa_3d"]) == 0 and int(ultra_p["msaa_3d"]) == 0, "rtx4060_profile_msaa_zero_when_taa_on")
	_check((not bool(aa_ultra_notaa["use_taa"])) and int(aa_ultra_notaa["msaa_3d"]) == 2, "rtx4060_ultra_msaa2x_only_when_taa_disabled", "got=%s" % str(aa_ultra_notaa))
	_check(bool(aa_ultra_fsr2["fsr2_enabled"]) and (not bool(aa_ultra_fsr2["use_taa"])) and int(aa_ultra_fsr2["msaa_3d"]) == 0, "rtx4060_fsr2_no_taa_no_msaa")


func _test_lighting_frame_peeper_and_profile_stack() -> void:
	SeedLightingFrame.reset_diagnostics()
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")

	var rig := Node3D.new()
	rig.name = "TestLightingRig"
	var sun := DirectionalLight3D.new()
	sun.name = "TestSun"
	var wenv := WorldEnvironment.new()
	wenv.name = "TestWorldEnv"
	wenv.environment = Environment.new()
	rig.add_child(sun)
	rig.add_child(wenv)
	root.add_child(rig)
	SeedLightingFrame.enable_native_atmosphere(wenv)

	var lf := SeedLightingFrame.new()
	lf.bind_targets(sun, wenv, rig, root)

	# 1. Resolve outdoor noon High frame & apply
	var noon_frame: Dictionary = SeedLightingFrame.resolve_all_conditions_frame(
		"High",
		{"condition_id": "noon_clear", "time_of_day_h": 12.5},
		{"weather_id": "clear", "cloud_cover": 0.2},
		{"biome_id": "temperate_coastal"},
		{"is_indoors": false}
	)
	var apply_noon: Dictionary = SeedLightingFrame.apply_lighting_frame(noon_frame, sun, wenv, rig, root)
	_check(bool(apply_noon.get("ok", false)), "apply_noon_frame_ok")

	var env: Environment = wenv.environment
	# Check P1.1 Glow SCREEN + 5-level curve + day thresholds
	_check(env.glow_blend_mode == Environment.GLOW_BLEND_MODE_SCREEN, "glow_blend_mode_screen", "got=%d" % env.glow_blend_mode)
	_check(_approx(env.glow_hdr_threshold, float(peeper.get("glow_hdr_threshold_day", 1.25)), 0.01), "glow_hdr_threshold_day", "got=%.3f" % env.glow_hdr_threshold)
	_check(_approx(env.glow_bloom, float(peeper.get("glow_bloom_day", 0.03)), 0.005), "glow_bloom_day", "got=%.3f" % env.glow_bloom)
	_check(_approx(env.glow_intensity, float(peeper.get("glow_intensity_day", 0.42)), 0.01), "glow_intensity_day", "got=%.3f" % env.glow_intensity)
	_check(_approx(env.glow_hdr_scale, float(peeper.get("glow_hdr_scale", 1.8)), 0.01), "glow_hdr_scale", "got=%.3f" % env.glow_hdr_scale)
	var want_lvls: Array = peeper.get("glow_levels", [0.0, 0.38, 0.72, 0.48, 0.22, 0.08, 0.0]) as Array
	var lvls_ok: bool = true
	for gi: int in range(mini(want_lvls.size(), 7)):
		if not _approx(env.get_glow_level(gi), float(want_lvls[gi]), 0.005):
			lvls_ok = false
	_check(lvls_ok, "glow_5_level_curve_applied")

	# Check P0.1/P0.4 positional shadow atlas quadrants applied to Viewport
	_check(
		int(root.positional_shadow_atlas_quad_0) == 1
		and int(root.positional_shadow_atlas_quad_1) == 2
		and int(root.positional_shadow_atlas_quad_2) == 2
		and int(root.positional_shadow_atlas_quad_3) == 4,
		"viewport_positional_shadow_quads_applied"
	)
	_check(int(root.msaa_3d) == 0 and root.use_taa, "viewport_rtx4060_taa_no_msaa")

	# Check P1.1 outdoor ssao_light_affect
	_check(_approx(env.ssao_light_affect, float(peeper.get("ssao_light_affect_outdoor", 0.14)), 0.005), "env_outdoor_ssao_light_affect", "got=%.3f" % env.ssao_light_affect)

	# Check P1.3 outdoor figure_ground rim
	var noon_fg: Dictionary = noon_frame.get("figure_ground", {}) as Dictionary
	_check(_approx(float(noon_fg.get("actor_rim_strength", 0.0)), float(peeper.get("actor_rim_strength_outdoor", 0.24)), 0.005), "figure_ground_outdoor_rim")
	_check(_approx(float(noon_fg.get("hero_micro_fill_energy", -1.0)), 0.0, 0.005), "figure_ground_day_outdoor_micro_fill_off")

	# 2. Check night/indoor figure_ground & glow & indoor 28m fog & indoor SSAO
	var indoor_night: Dictionary = SeedLightingFrame.resolve_all_conditions_frame(
		"High",
		{"condition_id": "night", "time_of_day_h": 22.5},
		{"weather_id": "clear"},
		{"biome_id": "temperate_coastal"},
		{"is_indoors": true, "enclosure_01": 1.0}
	)
	var in_fog: Dictionary = indoor_night["fog"] as Dictionary
	var in_fx: Dictionary = indoor_night["post_fx"] as Dictionary
	var in_gl: Dictionary = indoor_night["glow"] as Dictionary
	var in_fg: Dictionary = indoor_night["figure_ground"] as Dictionary
	_check(_approx(float(in_fog["volumetric_fog_length_m"]), float(peeper.get("indoor_fog_length_m", 28.0)), 0.05), "indoor_volumetric_fog_length_28m", "got=%s" % str(in_fog["volumetric_fog_length_m"]))
	_check(_approx(float(in_fx["ssao_light_affect"]), float(peeper.get("ssao_light_affect_indoor", 0.22)), 0.005), "indoor_ssao_light_affect_022", "got=%s" % str(in_fx["ssao_light_affect"]))
	_check(_approx(float(in_gl["hdr_threshold"]), float(peeper.get("glow_hdr_threshold_night_indoor", 1.10)), 0.01), "indoor_night_glow_threshold")
	_check(_approx(float(in_gl["bloom"]), float(peeper.get("glow_bloom_night_indoor", 0.06)), 0.005), "indoor_night_glow_bloom")
	_check(_approx(float(in_gl["intensity"]), float(peeper.get("glow_intensity_night_indoor", 0.58)), 0.01), "indoor_night_glow_intensity")
	_check(_approx(float(in_fg["actor_rim_strength"]), float(peeper.get("actor_rim_strength_indoor_night", 0.38)), 0.005), "indoor_night_actor_rim_038")
	_check(_approx(float(in_fg["hero_micro_fill_energy"]), float(peeper.get("hero_micro_fill_energy_night_indoor", 0.42)), 0.005), "indoor_night_hero_micro_fill_042")
	_check(_approx(float(in_fg["hero_micro_fill_range_m"]), float(peeper.get("hero_micro_fill_range_m", 2.6)), 0.05), "indoor_night_hero_micro_fill_range_26m")

	# 3. Deterministic request_profile / withdraw_profile stacking & exact reversion
	var base_fog_dens: float = env.fog_density
	var base_fog_h: float = env.fog_height
	var base_amb: float = env.ambient_light_energy
	var base_exp: float = env.tonemap_exposure
	var base_vf_len: float = env.volumetric_fog_length

	lf.request_profile(&"biome_mist", {
		"fog_density_mul": 2.0,
		"fog_height_offset_m": 15.0,
		"ambient_mul": 0.90,
		"exposure_bias": -0.05,
		"unknown_illegal_key": 999.0,
	})
	_check(not (lf.get_active_profile_requests()["biome_mist"] as Dictionary).has("unknown_illegal_key"), "profile_rejects_unknown_keys")
	_check(_approx(env.fog_density, base_fog_dens * 2.0, 0.00001), "profile_single_fog_density_mul")
	_check(_approx(env.fog_height, base_fog_h + 15.0, 0.05), "profile_single_fog_height_offset")
	_check(_approx(env.ambient_light_energy, base_amb * 0.90, 0.002), "profile_single_ambient_mul")
	_check(_approx(env.tonemap_exposure, base_exp - 0.05, 0.002), "profile_single_exposure_bias")

	# Stack second owner (interior_cell) on top
	lf.request_profile(&"interior_cell", {
		"fog_density_mul": 0.5,
		"fog_height_offset_m": -100.0,
		"ambient_mul": 0.20,
		"exposure_bias": 0.04,
		"is_indoors": true,
		"enclosure_01": 1.0,
	})
	_check(_approx(env.fog_density, base_fog_dens * 2.0 * 0.5, 0.00001), "profile_stacked_fog_density_mul")
	_check(_approx(env.fog_height, base_fog_h + 15.0 - 100.0, 0.05), "profile_stacked_fog_height_offset")
	_check(_approx(env.ambient_light_energy, maxf(base_amb * 0.90 * 0.20, 0.02), 0.002), "profile_stacked_ambient_mul")
	_check(_approx(env.tonemap_exposure, base_exp - 0.05 + 0.04, 0.002), "profile_stacked_exposure_bias")
	_check(_approx(env.volumetric_fog_length, float(peeper.get("indoor_fog_length_m", 28.0)), 0.05), "profile_stacked_indoor_fog_length_28m")
	_check(_approx(env.ssao_light_affect, float(peeper.get("ssao_light_affect_indoor", 0.22)), 0.005), "profile_stacked_indoor_ssao_light_affect")

	# Single-writer integrity stays 100% green after stacked profile mutations!
	var audit: Dictionary = SeedLightingFrame.audit_single_writer_integrity(sun, wenv)
	_check(bool(audit.get("ok", false)), "profile_single_writer_integrity_ok", "audit=%s" % str(audit))

	# Withdraw interior_cell -> biome_mist remains cleanly
	lf.withdraw_profile(&"interior_cell")
	_check(_approx(env.fog_density, base_fog_dens * 2.0, 0.00001), "profile_pop_one_restores_first_fog_density")
	_check(_approx(env.volumetric_fog_length, base_vf_len, 0.05), "profile_pop_one_restores_outdoor_vf_length")
	_check(_approx(env.ssao_light_affect, float(peeper.get("ssao_light_affect_outdoor", 0.14)), 0.005), "profile_pop_one_restores_outdoor_ssao_la")

	# Withdraw biome_mist -> exact original outdoor base restored!
	lf.withdraw_profile(&"biome_mist")
	_check(lf.get_active_profile_requests().is_empty(), "profile_all_withdrawn_empty")
	_check(_approx(env.fog_density, base_fog_dens, 0.00001), "profile_full_revert_fog_density")
	_check(_approx(env.fog_height, base_fog_h, 0.05), "profile_full_revert_fog_height")
	_check(_approx(env.ambient_light_energy, base_amb, 0.002), "profile_full_revert_ambient")
	_check(_approx(env.tonemap_exposure, base_exp, 0.002), "profile_full_revert_exposure")

	# Verify apply_figure_ground_to_actor updates MeshInstance3D & HeroMicroFillLight cleanly
	var dummy_actor := Node3D.new()
	var dummy_mesh := MeshInstance3D.new()
	dummy_mesh.mesh = BoxMesh.new()
	dummy_actor.add_child(dummy_mesh)
	var hydrator := SeedAssetHydrator.new()
	var micro_fill: OmniLight3D = hydrator.attach_hero_micro_fill(dummy_actor)
	_check(micro_fill != null and not micro_fill.shadow_enabled and _approx(micro_fill.light_volumetric_fog_energy, 0.0, 0.001), "hero_micro_fill_attached_no_shadow")
	var fg_res: Dictionary = SeedLightingFrame.apply_figure_ground_to_actor(dummy_actor, indoor_night)
	_check(bool(fg_res["ok"]) and int(fg_res["meshes_updated"]) == 1 and bool(fg_res["micro_fill_updated"]), "apply_figure_ground_to_actor_ok")
	_check(_approx(micro_fill.light_energy, float(peeper.get("hero_micro_fill_energy_night_indoor", 0.42)), 0.005), "hero_micro_fill_night_energy")
	_check(_approx(float(dummy_mesh.get_instance_shader_parameter("actor_rim_strength")), float(peeper.get("actor_rim_strength_indoor_night", 0.38)), 0.005), "actor_rim_instance_param_updated")

	dummy_actor.free()
	hydrator.clear_cache()
	SeedLightingFrame.clear_target_state(wenv, sun)
	rig.get_parent().remove_child(rig)
	rig.free()


func _test_albedo_only_mipmaps() -> void:
	# 1. SeedAssetHydrator._ensure_albedo_mipmaps_static generates mipmaps natively on albedo_ao
	var img_alb := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	img_alb.fill(Color(0.6, 0.5, 0.4, 1.0))
	var raw_tex := ImageTexture.create_from_image(img_alb)
	_check(not raw_tex.get_image().has_mipmaps(), "raw_albedo_starts_without_mipmaps")
	var mipped_tex: Texture2D = SeedAssetHydrator._ensure_albedo_mipmaps_static(raw_tex)
	_check(mipped_tex is ImageTexture and (mipped_tex as ImageTexture).get_image().has_mipmaps(), "hydrator_albedo_generates_native_mipmaps")

	# 2. ChunkMeshBuilder._create_atlas_material generates mipmaps on albedo_ao_tex ONLY, NEVER mat_id_tex
	var cmb := ChunkMeshBuilderScript.new()
	root.add_child(cmb)
	var px_count: int = 8 * 8 * 4
	var alb_bytes := PackedByteArray()
	alb_bytes.resize(px_count)
	alb_bytes.fill(180)
	var mat_bytes := PackedByteArray()
	mat_bytes.resize(px_count)
	mat_bytes.fill(5)
	var smat: ShaderMaterial = cmb._create_atlas_material(alb_bytes, mat_bytes, 8, 8) as ShaderMaterial
	_check(smat != null, "chunk_mesh_builder_created_shader_material")
	var alb_param: ImageTexture = smat.get_shader_parameter("albedo_ao_tex") as ImageTexture if smat != null else null
	var mat_param: ImageTexture = smat.get_shader_parameter("mat_id_tex") as ImageTexture if smat != null else null
	_check(alb_param != null and alb_param.get_image().has_mipmaps(), "chunk_mesh_builder_albedo_has_mipmaps")
	_check(mat_param != null and not mat_param.get_image().has_mipmaps(), "chunk_mesh_builder_mat_id_has_no_mipmaps")
	cmb.get_parent().remove_child(cmb)
	cmb.free()


func _test_interior_shell_and_cell_manager() -> void:
	var perf: Dictionary = SeedWorldgenConfig.get_section("perf_guardrails")
	var max_hearths: int = int(perf.get("indoor_max_shadow_hearths", 2))
	var kit := InteriorShellKitScript.new()

	# High tier standard room (tavern_inn) -> VoxelGI SUBDIV_64 + ReflectionProbe + FogVolume + hidden planar sunbeam quads
	var high_res: Dictionary = kit.build_interior_shell("tavern_inn", {"quality_tier": "High", "is_indoors": true})
	_check(bool(high_res.get("ok", false)), "interior_shell_high_ok")
	var high_root: Node3D = high_res["shell_root"] as Node3D
	var vgi_high: VoxelGI = high_res.get("voxel_gi", null) as VoxelGI
	var rp_high: ReflectionProbe = high_res.get("reflection_probe", null) as ReflectionProbe
	var fv_high: FogVolume = high_res.get("fog_volume", null) as FogVolume
	_check(vgi_high != null and vgi_high.subdiv == VoxelGI.SUBDIV_64 and vgi_high.data != null and vgi_high.data.interior, "interior_high_voxelgi_subdiv64")
	_check(rp_high != null and rp_high.box_projection and rp_high.interior and rp_high.update_mode == ReflectionProbe.UPDATE_ONCE and rp_high.ambient_mode == ReflectionProbe.AMBIENT_DISABLED, "interior_high_reflection_probe_contract")
	_check(fv_high != null and fv_high.shape == RenderingServer.FOG_VOLUME_SHAPE_BOX, "interior_high_fog_volume_box")
	var sunbeam_node: Node = high_root.get_node_or_null("InteriorSunbeamShafts")
	if sunbeam_node != null:
		_check(not (sunbeam_node as Node3D).visible, "interior_high_hides_planar_sunbeams")
	var chand_high: OmniLight3D = high_root.get_node_or_null("InteriorChandelierWarm") as OmniLight3D
	_check(chand_high != null and chand_high.light_energy <= 1.5 and chand_high.omni_attenuation >= 1.80, "interior_chandelier_carved_pool", "e=%.2f a=%.2f" % [chand_high.light_energy if chand_high else -1.0, chand_high.omni_attenuation if chand_high else -1.0])
	high_root.free()

	# Grand hall (>16m) -> VoxelGI SUBDIV_128
	var hall_res: Dictionary = kit.build_interior_shell("noble_hall", {
		"quality_tier": "High",
		"is_indoors": true,
		"dimensionsM": {"width": 18.0, "depth": 14.0, "eaveHeight": 5.5, "ridgeHeight": 7.0},
	})
	var vgi_hall: VoxelGI = hall_res.get("voxel_gi", null) as VoxelGI
	_check(vgi_hall != null and vgi_hall.subdiv == VoxelGI.SUBDIV_128, "interior_grand_hall_voxelgi_subdiv128")
	(hall_res["shell_root"] as Node3D).free()

	# Low & Medium skip VoxelGI; Low skips FogVolume and keeps planar sunbeams visible
	var med_res: Dictionary = kit.build_interior_shell("tavern_inn", {"quality_tier": "Medium", "is_indoors": true})
	_check(med_res.get("voxel_gi", null) == null and med_res.get("reflection_probe", null) != null and med_res.get("fog_volume", null) != null, "interior_medium_skips_voxelgi_keeps_probe_and_fog")
	(med_res["shell_root"] as Node3D).free()

	var low_res: Dictionary = kit.build_interior_shell("tavern_inn", {"quality_tier": "Low", "is_indoors": true})
	var low_root: Node3D = low_res["shell_root"] as Node3D
	_check(low_res.get("voxel_gi", null) == null and low_res.get("fog_volume", null) == null, "interior_low_skips_voxelgi_and_fog")
	var low_sb: Node = low_root.get_node_or_null("InteriorSunbeamShafts")
	if low_sb != null:
		_check((low_sb as Node3D).visible, "interior_low_keeps_planar_sunbeams_visible")
	low_root.free()

	# RTX 4060 Hearth Shadow Cap stress test: 4 hearths/forges -> strictly <= 2 indoors, 0 outdoors!
	var stress_root := Node3D.new()
	var four_hearths: Array[Dictionary] = [
		{"type": "hearth_fire", "pos": Vector3(-3.0, 0.7, -3.0)},
		{"type": "hearth_fire", "pos": Vector3(3.0, 0.7, -3.0)},
		{"type": "forge_fire", "pos": Vector3(-3.0, 1.0, 3.0)},
		{"type": "forge_fire", "pos": Vector3(3.0, 1.0, 3.0)},
	]
	var indoor_lights: Array[Light3D] = kit._build_interior_lights(stress_root, four_hearths, "warm_hearth_cool_window", 12.0, 10.0, 4.2, Vector3.ZERO, "Ultra", true)
	var shadow_hearths_in: int = 0
	for l: Light3D in indoor_lights:
		if l is OmniLight3D and l.name.begins_with("InteriorHearthLight") and l.shadow_enabled:
			shadow_hearths_in += 1
	_check(shadow_hearths_in == max_hearths and shadow_hearths_in <= 2, "rtx4060_indoor_hearth_shadow_cap_le_2", "got=%d cap=%d" % [shadow_hearths_in, max_hearths])
	stress_root.free()

	var out_root := Node3D.new()
	var outdoor_lights: Array[Light3D] = kit._build_interior_lights(out_root, four_hearths, "warm_hearth_cool_window", 12.0, 10.0, 4.2, Vector3.ZERO, "Ultra", false)
	var shadow_hearths_out: int = 0
	for l2: Light3D in outdoor_lights:
		if l2.shadow_enabled:
			shadow_hearths_out += 1
	_check(shadow_hearths_out == 0, "rtx4060_hearth_shadows_disabled_outdoors", "got=%d" % shadow_hearths_out)
	out_root.free()

	# SeedInteriorCellManager routes indoor exposure through SeedLightingFrame.request_profile / withdraw_profile!
	SeedLightingFrame.reset_diagnostics()
	var env_rig := Node3D.new()
	var sun2 := DirectionalLight3D.new()
	var wenv2 := WorldEnvironment.new()
	wenv2.environment = Environment.new()
	env_rig.add_child(sun2)
	env_rig.add_child(wenv2)
	root.add_child(env_rig)
	SeedLightingFrame.enable_native_atmosphere(wenv2)

	var lf2 := SeedLightingFrame.new()
	lf2.bind_targets(sun2, wenv2, env_rig, root)
	var day_f: Dictionary = SeedLightingFrame.resolve_all_conditions_frame("High", {"condition_id": "noon_clear", "time_of_day_h": 12.5}, {"weather_id": "clear"})
	SeedLightingFrame.apply_lighting_frame(day_f, sun2, wenv2, env_rig, root)
	var outdoor_amb: float = wenv2.environment.ambient_light_energy
	var outdoor_vf_len: float = wenv2.environment.volumetric_fog_length

	var mgr := InteriorCellManagerScript.new()
	root.add_child(mgr)
	mgr.configure(null, null, null, null, lf2)
	mgr.register_door_portal({
		"building_id": "test_tavern_a7",
		"exterior_door_transform": Transform3D(Basis.IDENTITY, Vector3(10.0, 0.0, 10.0)),
		"outward_normal": Vector3.BACK,
		"room_archetype": "tavern_inn",
		"culture": "morningstar",
		"region_id": "test_a7",
		"label_zh": "测试酒馆",
	})
	var enter_res: Dictionary = mgr.enter_building("test_tavern_a7", null, {"quality_tier": "High"})
	_check(bool(enter_res.get("ok", false)), "cell_manager_enter_building_ok")
	_check(bool(enter_res.get("has_voxel_gi", false)) and bool(enter_res.get("has_reflection_probe", false)) and bool(enter_res.get("has_fog_volume", false)), "cell_manager_mounts_peeper_indoor_nodes")
	_check(int(enter_res.get("shadow_hearth_count", 99)) <= max_hearths, "cell_manager_respects_hearth_cap")
	_check(lf2.get_active_profile_requests().has("interior_cell"), "cell_manager_pushed_lighting_profile")
	_check(wenv2.environment.ambient_light_energy < outdoor_amb * 0.35, "cell_manager_lowered_ambient_via_lighting_frame")
	_check(_approx(wenv2.environment.volumetric_fog_length, 28.0, 0.05), "cell_manager_focused_fog_to_28m")
	_check(bool(SeedLightingFrame.audit_single_writer_integrity(sun2, wenv2).get("ok", false)), "cell_manager_preserves_single_writer_integrity")

	var exit_res: Dictionary = mgr.exit_building()
	_check(bool(exit_res.get("ok", false)), "cell_manager_exit_building_ok")
	_check(not lf2.get_active_profile_requests().has("interior_cell"), "cell_manager_withdrew_lighting_profile")
	_check(_approx(wenv2.environment.ambient_light_energy, outdoor_amb, 0.002), "cell_manager_restored_outdoor_ambient")
	_check(_approx(wenv2.environment.volumetric_fog_length, outdoor_vf_len, 0.05), "cell_manager_restored_outdoor_fog_length")

	mgr.cleanup()
	mgr.get_parent().remove_child(mgr)
	mgr.free()
	SeedLightingFrame.clear_target_state(wenv2, sun2)
	env_rig.get_parent().remove_child(env_rig)
	env_rig.free()


func _test_fixture_lighting_and_fog_volumes() -> void:
	var peeper: Dictionary = SeedWorldgenConfig.get_section("lighting_peeper")
	var host := Node3D.new()
	host.name = "FixtureTestHost"
	var fl := FixtureLightingScript.new()
	fl.name = "FixtureLighting"
	host.add_child(fl)
	var owner_node := Node3D.new()
	owner_node.name = "StreetLampCluster"
	host.add_child(owner_node)
	root.add_child(host)

	var sockets: Array[Dictionary] = []
	for i: int in range(5):
		sockets.append({
			"id": "lamp_%d" % i,
			"position": Vector3(float(i) * 4.5, 3.2, 0.0),
			"radius": 11.0,
			"energy": 2.4,
			"kind": "harbor_beacon" if i == 0 else "street_lamp",
		})
	var added: int = fl.register_fixture(owner_node, "test_lamp", "pl_0", Transform3D.IDENTITY, sockets, "harbor")
	_check(added == 5, "fixture_registered_5_lamps", "added=%d" % added)

	# Wet night High -> tightened shadow bias/normal_bias/blur + up to 3 ellipsoid FogVolumes
	fl.update_viewer(Vector3(6.0, 1.7, 0.0), "High", -14.0, {
		"condition_id": "night",
		"weather_id": "rain",
		"rain_intensity_01": 0.85,
		"wetness_01": 0.90,
		"fog_density": 0.0045,
	})
	var st_night: Dictionary = fl.get_stats()
	_check(int(st_night["active_shadow_lights"]) == 2, "fixture_high_active_shadow_lights_2", "got=%s" % str(st_night["active_shadow_lights"]))
	_check(int(st_night["active_fog_volumes"]) == 3, "fixture_high_active_fog_volumes_3", "got=%s" % str(st_night["active_fog_volumes"]))

	var found_shadow_omni: bool = false
	var found_ellipsoid_fv: bool = false
	for ch: Node in fl.get_children():
		if ch is OmniLight3D and (ch as OmniLight3D).visible and (ch as OmniLight3D).shadow_enabled:
			var ol := ch as OmniLight3D
			found_shadow_omni = true
			_check(_approx(ol.shadow_bias, float(peeper.get("exterior_fixture_shadow_bias", 0.035)), 0.001), "fixture_shadow_bias_0035")
			_check(_approx(ol.shadow_normal_bias, float(peeper.get("exterior_fixture_shadow_normal_bias", 0.75)), 0.01), "fixture_shadow_normal_bias_075")
			_check(_approx(ol.shadow_blur, float(peeper.get("exterior_fixture_shadow_blur", 0.75)), 0.01), "fixture_shadow_blur_075")
			break
	for ch2: Node in fl.get_children():
		if ch2 is FogVolume and (ch2 as FogVolume).visible:
			var fv := ch2 as FogVolume
			var fm := fv.material as FogMaterial
			found_ellipsoid_fv = (fv.shape == RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID and fm != null and fm.density > 0.018 and _approx(fm.edge_fade, 0.65, 0.01))
			break
	_check(found_shadow_omni, "fixture_found_shadow_omni")
	_check(found_ellipsoid_fv, "fixture_found_ellipsoid_fog_volume")

	# Low tier -> 0 FogVolumes
	fl.update_viewer(Vector3(6.0, 1.7, 0.0), "Low", -14.0, {"condition_id": "night", "weather_id": "clear"})
	var st_low: Dictionary = fl.get_stats()
	_check(int(st_low["active_fog_volumes"]) == 0, "fixture_low_tier_0_fog_volumes")

	# Clear noon High -> 0 FogVolumes
	fl.update_viewer(Vector3(6.0, 1.7, 0.0), "High", 56.0, {"condition_id": "noon_clear", "weather_id": "clear"})
	var st_noon: Dictionary = fl.get_stats()
	_check(int(st_noon["active_fog_volumes"]) == 0, "fixture_clear_noon_0_fog_volumes")

	var sd: Dictionary = fl.shutdown()
	_check(bool(sd.get("shutdown_complete", false)) and int(sd.get("remaining_children", -1)) == 0, "fixture_shutdown_clears_fog_volumes_and_omnis")
	host.get_parent().remove_child(host)
	host.free()


func _test_shaders_and_cornea_guardrails() -> void:
	var shader_paths: Array[String] = [
		"res://shaders/voxel_atlas.gdshader",
		"res://shaders/seed_interior_surface.gdshader",
		"res://shaders/seed_flora_sprig_wind.gdshader",
	]
	for sp: String in shader_paths:
		var sh: Shader = load(sp) as Shader
		_check(sh != null and not sh.code.is_empty(), "shader_loads_cleanly_%s" % sp.get_file())
		if sh != null:
			var smat := ShaderMaterial.new()
			smat.shader = sh
			var ulist: Array = sh.get_shader_uniform_list()
			_check(ulist.size() > 0, "shader_compiles_with_uniforms_%s" % sp.get_file(), "uniforms=%d" % ulist.size())

	# Verify shared .gdshaderinc files still compile cleanly together with zero collisions
	var probe_shader := Shader.new()
	probe_shader.code = """
shader_type spatial;
#include "res://shaders/seed_regional_material.gdshaderinc"
#include "res://shaders/seed_voxel_response.gdshaderinc"
uniform float probe_gloss_thresh = 0.42;
void fragment() {
	vec2 cal = seed_calibrate_semantic_pbr(5, 0.25, 0.5, 0.0);
	vec3 gp = seed_vr_preserve_authored_gloss(5, 0.25, 0.68, 0.72, probe_gloss_thresh);
	ALBEDO = vec3(cal.x, gp.x, gp.y);
}
"""
	var probe_mat := ShaderMaterial.new()
	probe_mat.shader = probe_shader
	var probe_ulist: Array = probe_shader.get_shader_uniform_list()
	_check(probe_ulist.size() > 0, "shaderinc_combo_compiles_cleanly", "uniforms=%d" % probe_ulist.size())

	var voxel_src: String = _read_text("res://shaders/voxel_atlas.gdshader")
	_check(voxel_src.contains("albedo_ao_tex : source_color, filter_nearest_mipmap_anisotropic, repeat_disable;"), "voxel_atlas_albedo_mipmap_aniso")
	_check(voxel_src.contains("mat_rg8_ba_tex : filter_nearest, repeat_disable;"), "voxel_atlas_mat_rg8_stays_nearest")
	_check(voxel_src.contains("ao4_tex : filter_nearest, repeat_disable;"), "voxel_atlas_ao4_stays_nearest")
	_check(voxel_src.contains("uniform bool enable_eye_cornea = true;"), "voxel_atlas_option_b_cornea_uniform_intact")
	_check(voxel_src.contains("enable_eye_cornea && semantic_mat_id == 30"), "voxel_atlas_option_b_cornea_branch_intact")
	_check(voxel_src.contains("instance uniform float actor_rim_strength"), "voxel_atlas_p13_actor_rim_present")
	_check(voxel_src.contains("seed_vr_preserve_authored_gloss"), "voxel_atlas_p12_gloss_preservation_wired")

	var int_src: String = _read_text("res://shaders/seed_interior_surface.gdshader")
	_check(int_src.contains("layer_idx == 2") and int_src.contains("layer_idx == 4") and int_src.contains("layer_idx == 21"), "interior_shader_selective_clearcoat_layers_2_4_21")
	_check(int_src.contains("CLEARCOAT = clamp(clearcoat") and int_src.contains("1.0 - clamp(ormh.r"), "interior_shader_grout_modulated_clearcoat")

	var flora_src: String = _read_text("res://shaders/seed_flora_sprig_wind.gdshader")
	_check(flora_src.contains("albedo_tex : source_color, filter_nearest_mipmap_anisotropic, repeat_disable;"), "flora_shader_albedo_mipmap_aniso")
	_check(not flora_src.contains("inverse(MODEL_MATRIX)"), "flora_shader_zero_per_vertex_inverse_model_matrix")
	_check(flora_src.contains("BAYER_4X4") and not flora_src.contains("if (idx == 14)"), "flora_shader_branchless_bayer_4x4")
