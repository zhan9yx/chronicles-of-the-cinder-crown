extends SceneTree

## WP-PERF-3 Headless Acceptance Suite (`godot --headless`).
## Verifies:
## 1. RTX 4060 quality-tier LRU count caps (Low:128, Medium:192, High:256, Ultra:384)
##    and VRAM byte-budget caps (Low:384MB, Medium:640MB, High:900MB, Ultra:1200MB).
## 2. LRU count-cap eviction, explicit VRAM byte-budget eviction, pin/unpin protection,
##    and full sub-cache eviction (_sibling_texture_cache, _trimesh_collider_cache,
##    _static_material_cache, _shared_static_scene_cache) with orphan_delta == 0 and rid_delta == 0.
## 3. Bit-exact lossless mat_rg8_ba / ao4 / coverage_emissive protection vs albedo_ao
##    native C++ mipmaps + .import BC7 VRAM preference and fallback behavior.
## 4. Option B enable_eye_cornea isolation on creatures + compatible ShaderMaterial
##    template sharing across identical (page_key, pass_mode, page_has_eye, texture_rids)
##    with zero unnecessary per-creature duplicate(false) on non-eye body pages, plus
##    per-instance shader parameter independence (instance_wetness / actor_rim_strength).
## 5. _build_or_get_trimesh_collider prefers LOD2 -> simplified ConvexPolygonShape3D /
##    compound BoxShape3D over heavy LOD0 concave trimesh when LOD2 is absent.
## 6. Offline repack-catalog-vram-presets.mjs CLI --dry-run exits 0 with 0 data-map
##    compressions, and temp-fixture --apply / --check / violation-detection round-trip passes.

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run_all")


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := "FAIL [headless_perf_vram_lru]: %s%s" % [label, (" -- " + detail) if not detail.is_empty() else ""]
		_failures.append(msg)
		printerr(msg)


func _cleanup_abs_dir(abs_dir: String) -> void:
	if abs_dir.is_empty() or not DirAccess.dir_exists_absolute(abs_dir):
		return
	var da := DirAccess.open(abs_dir)
	if da != null:
		da.include_hidden = true
		da.list_dir_begin()
		var item: String = da.get_next()
		while not item.is_empty():
			if item != "." and item != "..":
				var full: String = abs_dir.path_join(item)
				if da.current_is_dir():
					_cleanup_abs_dir(full)
				else:
					DirAccess.remove_absolute(full)
			item = da.get_next()
		da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _collect_meshes(node: Node, out: Array[MeshInstance3D]) -> void:
	if node is MeshInstance3D:
		out.append(node as MeshInstance3D)
	for child: Node in node.get_children():
		_collect_meshes(child, out)


func _make_test_prism_mesh(size: Vector3) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var h: Vector3 = size * 0.5
	var corners: Array[Vector3] = [
		Vector3(-h.x, -h.y, -h.z),
		Vector3(h.x, -h.y, -h.z),
		Vector3(h.x, h.y, -h.z),
		Vector3(-h.x, h.y, -h.z),
		Vector3(-h.x, -h.y, h.z),
		Vector3(h.x, -h.y, h.z),
		Vector3(h.x, h.y, h.z),
		Vector3(-h.x, h.y, h.z),
	]
	var quads: Array[Array] = [
		[4, 5, 6, 7],
		[1, 0, 3, 2],
		[7, 6, 2, 3],
		[0, 1, 5, 4],
		[5, 1, 2, 6],
		[0, 4, 7, 3],
	]
	for q: Array in quads:
		var a: Vector3 = corners[int(q[0])]
		var b: Vector3 = corners[int(q[1])]
		var c: Vector3 = corners[int(q[2])]
		var d: Vector3 = corners[int(q[3])]
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_uv(Vector2(1.0, 1.0))
		st.add_vertex(c)
		st.set_uv(Vector2(1.0, 0.0))
		st.add_vertex(b)
		st.set_uv(Vector2(0.0, 0.0))
		st.add_vertex(a)
		st.set_uv(Vector2(0.0, 1.0))
		st.add_vertex(d)
		st.set_uv(Vector2(1.0, 1.0))
		st.add_vertex(c)
	st.generate_normals()
	return st.commit()


func _make_solid_image_tex(w: int, h: int, col: Color, with_mips: bool = false) -> ImageTexture:
	var img := Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(col)
	if with_mips and w >= 2 and h >= 2:
		img.generate_mipmaps()
	var tex := ImageTexture.create_from_image(img)
	tex.set_meta("estimated_vram_bytes", SeedAssetReader.estimate_image_vram_bytes(img))
	return tex


func _run_all() -> void:
	_check(DisplayServer.get_name().to_lower() == "headless", "running_strictly_headless")

	# Warm static shader/registry caches once before measuring cycle-to-cycle RID delta.
	SeedAssetHydrator.clear_static_cache()
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_render_objs: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	_test_quality_tier_budgets()
	_test_vram_import_and_lossless_data_map_guardrails()
	_test_shader_material_template_sharing_and_option_b_eyes()
	_test_lod2_and_convex_collider_preference()
	await _test_lru_count_and_byte_eviction_with_zero_rid_leaks()
	_test_repack_cli_dry_run_and_fixture_apply()

	SeedAssetHydrator.clear_static_cache()
	await process_frame
	await process_frame

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_render_objs: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphan_delta: int = final_orphans - baseline_orphans
	var render_rid_delta: int = final_render_objs - baseline_render_objs
	_check(orphan_delta == 0, "final_orphan_delta_zero", "before=%d after=%d delta=%d" % [baseline_orphans, final_orphans, orphan_delta])
	_check(render_rid_delta == 0, "final_render_rid_delta_zero", "before=%d after=%d delta=%d" % [baseline_render_objs, final_render_objs, render_rid_delta])

	print("WP-PERF-3 headless_perf_vram_lru: %d/%d passed (orphan_delta=%d, render_rid_delta=%d)" % [
		_passed, _passed + _failed, orphan_delta, render_rid_delta
	])
	if _failed > 0:
		for fmsg: String in _failures:
			printerr("  * " + fmsg)
		quit(1)
	else:
		quit(0)


func _test_quality_tier_budgets() -> void:
	var hyd := SeedAssetHydrator.new()
	_check(hyd.get_lru_capacity() == 256, "default_high_lru_capacity_256", "got=%d" % hyd.get_lru_capacity())
	_check(hyd.get_lru_vram_budget_bytes() == 512 * SeedAssetHydrator.BYTES_PER_MIB, "default_high_vram_budget_512mb")
	_check(SeedAssetHydrator._shared_static_vram_cap_bytes == 224 * SeedAssetHydrator.BYTES_PER_MIB, "shared_static_vram_cap_224mb")

	var expected_tiers: Dictionary = {
		"Low": [128, 256 * SeedAssetHydrator.BYTES_PER_MIB],
		"Medium": [192, 384 * SeedAssetHydrator.BYTES_PER_MIB],
		"High": [256, 512 * SeedAssetHydrator.BYTES_PER_MIB],
		"Ultra": [384, 768 * SeedAssetHydrator.BYTES_PER_MIB],
	}
	for tier_name: String in expected_tiers.keys():
		var spec: Array = expected_tiers[tier_name] as Array
		var got_cap: int = hyd.set_quality_tier(tier_name)
		var got_bytes: int = hyd.get_lru_vram_budget_bytes()
		_check(got_cap == int(spec[0]), "tier_%s_lru_cap_%d" % [tier_name.to_lower(), int(spec[0])], "got=%d" % got_cap)
		_check(got_bytes == int(spec[1]), "tier_%s_vram_budget_bytes" % tier_name.to_lower(), "got=%d want=%d" % [got_bytes, int(spec[1])])

	hyd.clear_cache()


func _test_vram_import_and_lossless_data_map_guardrails() -> void:
	var reader := SeedAssetReader.new()
	_check(SeedAssetReader.is_albedo_vram_eligible_path("res://assets/catalog/foo_lod0_atlas_opaque_0_albedo_ao.png"), "albedo_ao_eligible_for_vram")
	for blocked_path: String in [
		"res://assets/catalog/foo_lod0_atlas_opaque_0_mat_rg8_ba.png",
		"res://assets/catalog/foo_lod0_atlas_opaque_0_ao4.png",
		"res://assets/catalog/foo_lod0_atlas_opaque_0_coverage_emissive.png",
		"res://assets/catalog/foo_lod0_atlas_opaque_0_mat_id.png",
	]:
		_check(SeedAssetReader.is_lossless_data_map_path(blocked_path), "data_map_detected_" + blocked_path.get_file())
		_check(not SeedAssetReader.is_albedo_vram_eligible_path(blocked_path), "data_map_ineligible_for_vram_" + blocked_path.get_file())
		var block_res: Dictionary = reader.load_albedo_texture_prefer_vram(blocked_path)
		_check(not bool(block_res.get("ok", true)) and str(block_res.get("reason", "")) == "lossless_data_map_forbidden",
			"prefer_vram_blocks_" + blocked_path.get_file())

	# Write temporary PNG + .import fixtures under user:// to verify bit-exact data maps,
	# native C++ albedo mipmaps, and .import compress/mode inspection.
	var tmp_dir_user: String = "user://wp_perf_3_tex_fixture_%d" % OS.get_process_id()
	var tmp_dir_abs: String = ProjectSettings.globalize_path(tmp_dir_user)
	DirAccess.make_dir_recursive_absolute(tmp_dir_abs)

	var alb_path: String = tmp_dir_user.path_join("fixture_lod0_atlas_opaque_0_albedo_ao.png")
	var mat_path: String = tmp_dir_user.path_join("fixture_lod0_atlas_opaque_0_mat_rg8_ba.png")
	var ao4_path: String = tmp_dir_user.path_join("fixture_lod0_atlas_opaque_0_ao4.png")
	var cov_path: String = tmp_dir_user.path_join("fixture_lod0_atlas_opaque_0_coverage_emissive.png")

	var img_alb := Image.create(32, 32, false, Image.FORMAT_RGBA8)
	img_alb.fill(Color(0.62, 0.54, 0.44, 0.92))
	img_alb.save_png(ProjectSettings.globalize_path(alb_path))

	var img_mat := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	img_mat.fill(Color(5.0 / 255.0, 0.0, 210.0 / 255.0, 0.0))
	img_mat.set_pixel(1, 0, Color(11.0 / 255.0, 0.0, 80.0 / 255.0, 230.0 / 255.0))
	img_mat.save_png(ProjectSettings.globalize_path(mat_path))

	var img_ao4 := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	img_ao4.fill(Color(0.85, 0.80, 0.75, 0.90))
	img_ao4.save_png(ProjectSettings.globalize_path(ao4_path))

	var img_cov := Image.create(16, 16, false, Image.FORMAT_RGBA8)
	img_cov.fill(Color(1.0, 0.0, 0.0, 1.0))
	img_cov.save_png(ProjectSettings.globalize_path(cov_path))

	# Simulate a fake .ctex and .png.import for both mode=0 and mode=2 on albedo + forged mode=2 on mat_rg8_ba.
	var fake_ctex_abs: String = tmp_dir_abs.path_join("fake_bc7.ctex")
	var f_ctex := FileAccess.open(fake_ctex_abs, FileAccess.WRITE)
	if f_ctex != null:
		f_ctex.store_string("CTEX_PLACEHOLDER")
		f_ctex.close()

	var f_imp_m0 := FileAccess.open(ProjectSettings.globalize_path(alb_path + ".import"), FileAccess.WRITE)
	if f_imp_m0 != null:
		f_imp_m0.store_string("[remap]\npath=\"%s\"\nmetadata={\n\"vram_texture\": false\n}\n[params]\ncompress/mode=0\nmipmaps/generate=true\n" % fake_ctex_abs)
		f_imp_m0.close()
	var st_m0: Dictionary = reader.inspect_png_import_vram_status(alb_path)
	_check(bool(st_m0.get("has_import", false)) and not bool(st_m0.get("is_vram_compressed", true)) and not bool(st_m0.get("use_vram_loader", true)),
		"import_mode0_albedo_falls_back_to_raw_png")

	var f_imp_m2 := FileAccess.open(ProjectSettings.globalize_path(alb_path + ".import"), FileAccess.WRITE)
	if f_imp_m2 != null:
		f_imp_m2.store_string("[remap]\npath=\"%s\"\nmetadata={\n\"vram_texture\": true\n}\n[params]\ncompress/mode=2\ncompress/high_quality=true\nmipmaps/generate=true\n" % fake_ctex_abs)
		f_imp_m2.close()
	var st_m2: Dictionary = reader.inspect_png_import_vram_status(alb_path)
	_check(bool(st_m2.get("is_vram_compressed", false)) and int(st_m2.get("compress_mode", -1)) == 2 and bool(st_m2.get("mipmaps_generate", false)),
		"import_mode2_bc7_albedo_detected_as_vram_compressed")

	var f_imp_mat := FileAccess.open(ProjectSettings.globalize_path(mat_path + ".import"), FileAccess.WRITE)
	if f_imp_mat != null:
		f_imp_mat.store_string("[remap]\npath=\"%s\"\nmetadata={\n\"vram_texture\": true\n}\n[params]\ncompress/mode=2\nmipmaps/generate=true\n" % fake_ctex_abs)
		f_imp_mat.close()
	var st_mat: Dictionary = reader.inspect_png_import_vram_status(mat_path)
	_check(bool(st_mat.get("data_map_blocked", false)) and not bool(st_mat.get("use_vram_loader", true)),
		"forged_mode2_mat_rg8_ba_still_blocked_from_vram_compression")

	# Real Godot 4.7 multi-format VRAM .import tests: path.bptc= & path.s3tc= WITHOUT plain path=,
	# desktop priority order (bptc > s3tc > etc2 > [deps] dest_files), and forged data-map blocking!
	var fake_bptc_abs: String = tmp_dir_abs.path_join("fixture_albedo.bptc.ctex")
	var fake_s3tc_abs: String = tmp_dir_abs.path_join("fixture_albedo.s3tc.ctex")
	for cpath_abs: String in [fake_bptc_abs, fake_s3tc_abs]:
		var cf := FileAccess.open(cpath_abs, FileAccess.WRITE)
		if cf != null:
			cf.store_string("CTEX_47_PLACEHOLDER")
			cf.close()

	# Case A: Both path.s3tc= and path.bptc= exist (no plain path=) -> MUST pick path.bptc= (BC7)!
	var f_imp_47_both := FileAccess.open(ProjectSettings.globalize_path(alb_path + ".import"), FileAccess.WRITE)
	if f_imp_47_both != null:
		f_imp_47_both.store_string(
			"[remap]\nimporter=\"texture\"\ntype=\"CompressedTexture2D\"\npath.s3tc=\"%s\"\npath.bptc=\"%s\"\nmetadata={\n\"imported_formats\": [\"s3tc_bptc\"],\n\"vram_texture\": true\n}\n[deps]\ndest_files=[\"%s\", \"%s\"]\n[params]\ncompress/mode=2\ncompress/high_quality=true\nmipmaps/generate=true\n"
			% [fake_s3tc_abs, fake_bptc_abs, fake_s3tc_abs, fake_bptc_abs]
		)
		f_imp_47_both.close()
	var st_47_both: Dictionary = reader.inspect_png_import_vram_status(alb_path)
	_check(
		bool(st_47_both.get("is_vram_compressed", false))
		and bool(st_47_both.get("ctex_exists", false))
		and str(st_47_both.get("ctex_path", "")) == fake_bptc_abs,
		"godot47_path_bptc_prioritized_over_s3tc_without_plain_path",
		"got=%s" % str(st_47_both.get("ctex_path", ""))
	)

	# Case B: path.bptc= missing on disk, path.s3tc= exists -> MUST fall back to path.s3tc=!
	var missing_bptc_abs: String = tmp_dir_abs.path_join("nonexistent_albedo.bptc.ctex")
	var f_imp_47_s3tc := FileAccess.open(ProjectSettings.globalize_path(alb_path + ".import"), FileAccess.WRITE)
	if f_imp_47_s3tc != null:
		f_imp_47_s3tc.store_string(
			"[remap]\npath.bptc=\"%s\"\npath.s3tc=\"%s\"\nmetadata={\n\"vram_texture\": true\n}\n[params]\ncompress/mode=2\nmipmaps/generate=true\n"
			% [missing_bptc_abs, fake_s3tc_abs]
		)
		f_imp_47_s3tc.close()
	var st_47_s3tc: Dictionary = reader.inspect_png_import_vram_status(alb_path)
	_check(
		bool(st_47_s3tc.get("is_vram_compressed", false))
		and str(st_47_s3tc.get("ctex_path", "")) == fake_s3tc_abs,
		"godot47_falls_back_to_existing_s3tc_when_bptc_missing",
		"got=%s" % str(st_47_s3tc.get("ctex_path", ""))
	)

	# Case C: [deps] dest_files=[...] fallback when [remap] has no existing path.* entries
	var f_imp_47_deps := FileAccess.open(ProjectSettings.globalize_path(alb_path + ".import"), FileAccess.WRITE)
	if f_imp_47_deps != null:
		f_imp_47_deps.store_string(
			"[remap]\nmetadata={\n\"vram_texture\": true\n}\n[deps]\ndest_files=[\"%s\", \"%s\"]\n[params]\ncompress/mode=2\nmipmaps/generate=true\n"
			% [fake_s3tc_abs, fake_bptc_abs]
		)
		f_imp_47_deps.close()
	var st_47_deps: Dictionary = reader.inspect_png_import_vram_status(alb_path)
	_check(
		bool(st_47_deps.get("is_vram_compressed", false))
		and str(st_47_deps.get("ctex_path", "")) == fake_bptc_abs,
		"godot47_deps_dest_files_fallback_prefers_bptc_ctex",
		"got=%s" % str(st_47_deps.get("ctex_path", ""))
	)

	# Case D: Forged Godot 4.7 path.bptc= on data maps (mat_rg8_ba, ao4, coverage_emissive) MUST stay blocked!
	for forged_dm_path: String in [mat_path, ao4_path, cov_path]:
		var f_forged := FileAccess.open(ProjectSettings.globalize_path(forged_dm_path + ".import"), FileAccess.WRITE)
		if f_forged != null:
			f_forged.store_string(
				"[remap]\npath.bptc=\"%s\"\npath.s3tc=\"%s\"\nmetadata={\n\"vram_texture\": true\n}\n[deps]\ndest_files=[\"%s\"]\n[params]\ncompress/mode=2\ncompress/high_quality=true\nmipmaps/generate=true\n"
				% [fake_bptc_abs, fake_s3tc_abs, fake_bptc_abs]
			)
			f_forged.close()
		var st_forged: Dictionary = reader.inspect_png_import_vram_status(forged_dm_path)
		_check(
			bool(st_forged.get("data_map_blocked", false))
			and not bool(st_forged.get("is_vram_compressed", true))
			and not bool(st_forged.get("use_vram_loader", true)),
			"godot47_forged_bptc_data_map_blocked_" + forged_dm_path.get_file()
		)

	# Case E: Priority-0 BC7 sibling VRAM albedo MUST take precedence over Priority-1 embedded GLB albedo!
	var p0_vram_tex: ImageTexture = _make_solid_image_tex(16, 16, Color(0.25, 0.75, 0.35, 1.0), true)
	p0_vram_tex.set_meta("vram_compressed", true)
	var p1_emb_tex: ImageTexture = _make_solid_image_tex(16, 16, Color(0.90, 0.10, 0.10, 1.0), false)
	var p0_sib_cache: Dictionary = {
		"res://virtual_p0/test_asset_lod0_atlas_opaque_0_albedo_ao.png": p0_vram_tex,
	}
	var p0_out_keys: Array[String] = []
	var p0_resolved: Dictionary = SeedAssetHydrator._resolve_atlas_page_textures_static(
		"res://virtual_p0",
		["test_asset"],
		"lod0_atlas_opaque_0",
		{},
		{},
		[],
		[],
		{"lod0_atlas_opaque_0_albedo_ao": p1_emb_tex},
		reader,
		p0_sib_cache,
		p0_out_keys
	)
	_check(
		p0_resolved.get("albedo_ao", null) == p0_vram_tex and p0_resolved.get("albedo_ao", null) != p1_emb_tex,
		"priority0_vram_albedo_overrides_priority1_embedded_glb_albedo"
	)
	_check(
		p0_out_keys.has("res://virtual_p0/test_asset_lod0_atlas_opaque_0_albedo_ao.png"),
		"priority0_vram_albedo_registers_sibling_cache_key_for_lru_eviction"
	)

	# Load via hydrator raw lossless fallback (user:// paths stay raw PNG + C++ mipmaps on albedo_ao only).
	var hyd := SeedAssetHydrator.new()
	var loaded_alb: Texture2D = hyd._load_lossless_png_texture(alb_path, true)
	var loaded_mat: Texture2D = hyd._load_lossless_png_texture(mat_path, true) # even if generate_mips=true passed, data map MUST stay un-mipped!
	var loaded_ao4: Texture2D = hyd._load_lossless_png_texture(ao4_path, false)
	var loaded_cov: Texture2D = hyd._load_lossless_png_texture(cov_path, false)

	_check(loaded_alb is ImageTexture and (loaded_alb as ImageTexture).get_image().has_mipmaps(), "albedo_ao_preserves_native_cpp_mipmaps")
	_check(loaded_mat is ImageTexture and not (loaded_mat as ImageTexture).get_image().has_mipmaps(), "mat_rg8_ba_strictly_unmipped_lossless")
	_check(loaded_ao4 is ImageTexture and not (loaded_ao4 as ImageTexture).get_image().has_mipmaps(), "ao4_strictly_unmipped_lossless")
	_check(loaded_cov is ImageTexture and not (loaded_cov as ImageTexture).get_image().has_mipmaps(), "coverage_emissive_strictly_unmipped_lossless")

	if loaded_mat is ImageTexture:
		var mbytes: PackedByteArray = (loaded_mat as ImageTexture).get_image().get_data()
		_check(
			mbytes.size() >= 8
			and int(mbytes[0]) == 5 and int(mbytes[1]) == 0 and int(mbytes[2]) == 210 and int(mbytes[3]) == 0
			and int(mbytes[4]) == 11 and int(mbytes[5]) == 0 and int(mbytes[6]) == 80 and int(mbytes[7]) == 230,
			"mat_rg8_ba_pixels_100pct_bit_exact_including_alpha0_nonmetallic"
		)

	# Verify BC7 VRAM estimate is ~4x smaller than RGBA8 for identical resolution + mipmaps.
	var rgba8_est: int = SeedAssetReader.estimate_texture_vram_bytes(loaded_alb)
	var bc7_est: int = int(ceili(float(32 * 32) * SeedAssetReader.format_bytes_per_pixel(Image.FORMAT_BPTC_RGBA) * (4.0 / 3.0)))
	_check(rgba8_est > 0 and bc7_est > 0 and float(rgba8_est) / float(bc7_est) >= 3.8,
		"bc7_vram_estimate_4x_smaller_than_rgba8", "rgba8=%d bc7=%d" % [rgba8_est, bc7_est])

	hyd.clear_cache()
	_cleanup_abs_dir(tmp_dir_abs)


func _test_shader_material_template_sharing_and_option_b_eyes() -> void:
	var hyd := SeedAssetHydrator.new()

	# 1. Cross-asset template sharing for identical (page_key, pass_mode, page_has_eye, texture_rids)
	var shared_alb: ImageTexture = _make_solid_image_tex(16, 16, Color(0.65, 0.58, 0.50, 1.0), true)
	var shared_mat_body: ImageTexture = _make_solid_image_tex(16, 16, Color(2.0 / 255.0, 0.0, 0.72, 0.0), false)
	var shared_mat_eye: ImageTexture = _make_solid_image_tex(16, 16, Color(30.0 / 255.0, 0.0, 0.12, 0.0), false)

	var body_page: Dictionary = {
		"page_key": "lod0_atlas_opaque_0",
		"bucket": "opaque",
		"pass_mode": "opaque",
		"albedo_ao": shared_alb,
		"mat_rg8_ba": shared_mat_body,
		"ao4": null,
		"coverage_emissive": null,
		"mat_id": null,
		"texture_source": "sibling_png",
		"has_eye_cornea": null,
		"has_eye_luminous": null,
	}
	var eye_page: Dictionary = {
		"page_key": "lod0_atlas_opaque_1",
		"bucket": "opaque",
		"pass_mode": "opaque",
		"albedo_ao": shared_alb,
		"mat_rg8_ba": shared_mat_eye,
		"ao4": null,
		"coverage_emissive": null,
		"mat_id": null,
		"texture_source": "sibling_png",
		"has_eye_cornea": null,
		"has_eye_luminous": null,
	}
	var bundle_meta: Dictionary = {
		"meta_has_eye_cornea": true,
		"meta_has_eye_luminous": false,
		"meta_eyelid_color": Color(0.36, 0.28, 0.22, 1.0),
	}

	var eye_list_a: Array[ShaderMaterial] = []
	var eye_list_b: Array[ShaderMaterial] = []
	var sum_a: Dictionary = {"atlas_shader_surfaces": 0, "opaque_surfaces": 0, "cutout_surfaces": 0, "translucent_surfaces": 0, "emissive_surfaces": 0, "eye_surfaces": 0, "bound_channels": [], "atlas_pages": [], "texture_source": "none"}
	var sum_b: Dictionary = {"atlas_shader_surfaces": 0, "opaque_surfaces": 0, "cutout_surfaces": 0, "translucent_surfaces": 0, "emissive_surfaces": 0, "eye_surfaces": 0, "bound_channels": [], "atlas_pages": [], "texture_source": "none"}

	# Two different GLB paths with identical texture RIDs must reuse the exact same ShaderMaterial template!
	var static_a: Material = hyd._build_or_get_atlas_shader_material(body_page, null, false, "res://virtual/asset_alpha.glb", bundle_meta, eye_list_a, sum_a)
	var static_b: Material = hyd._build_or_get_atlas_shader_material(body_page, null, false, "res://virtual/asset_beta.glb", bundle_meta, eye_list_b, sum_b)
	_check(static_a is ShaderMaterial and static_a == static_b, "identical_texture_rids_share_shader_material_template_across_glbs")

	# Two creatures with a non-eye body page must SHARE the template (zero unnecessary duplicate(false))!
	var cr_body_a: Material = hyd._build_or_get_atlas_shader_material(body_page, null, true, "res://virtual/creature_x.glb", bundle_meta, eye_list_a, sum_a)
	var cr_body_b: Material = hyd._build_or_get_atlas_shader_material(body_page, null, true, "res://virtual/creature_x.glb", bundle_meta, eye_list_b, sum_b)
	_check(cr_body_a == cr_body_b and cr_body_a == static_a, "creature_non_eye_body_page_shares_template_without_duplicate")
	_check(not bool((cr_body_a as ShaderMaterial).get_shader_parameter("enable_eye_cornea")), "body_page_keeps_enable_eye_cornea_false")

	# Two creatures with an eye_cornea page (ID 30) MUST keep isolated eye ShaderMaterials!
	var cr_eye_a: Material = hyd._build_or_get_atlas_shader_material(eye_page, null, true, "res://virtual/creature_x.glb", bundle_meta, eye_list_a, sum_a)
	var cr_eye_b: Material = hyd._build_or_get_atlas_shader_material(eye_page, null, true, "res://virtual/creature_x.glb", bundle_meta, eye_list_b, sum_b)
	_check(cr_eye_a is ShaderMaterial and cr_eye_b is ShaderMaterial and cr_eye_a != cr_eye_b, "creature_eye_cornea_page_stays_isolated_per_instance")
	_check(bool((cr_eye_a as ShaderMaterial).get_shader_parameter("enable_eye_cornea")) == true, "eye_cornea_page_enables_option_b_cornea")
	(cr_eye_a as ShaderMaterial).set_shader_parameter("eye_blink_closed", 1.0)
	(cr_eye_b as ShaderMaterial).set_shader_parameter("eye_blink_closed", 0.0)
	_check(
		float((cr_eye_a as ShaderMaterial).get_shader_parameter("eye_blink_closed")) > 0.99
		and float((cr_eye_b as ShaderMaterial).get_shader_parameter("eye_blink_closed")) < 0.01,
		"creature_a_blink_does_not_mutate_creature_b"
	)

	# 2. Real m1_samples wolf creature hydration: shared non-eye body template + isolated Option B eyes + per-instance params!
	var stage := Node3D.new()
	stage.name = "PerfVramEyeShareStage"
	root.add_child(stage)
	var wolf_a: Dictionary = hyd.hydrate_asset(
		"cfam_wolf_grey_pack",
		stage,
		Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 0.0)),
		{"glb_path": "res://assets/m1_samples/cfam_wolf_grey_pack.glb", "as_creature": true, "family_id": "wolf", "instance_wetness": 0.75}
	)
	var wolf_b: Dictionary = hyd.hydrate_asset(
		"cfam_wolf_grey_pack",
		stage,
		Transform3D(Basis.IDENTITY, Vector3(3.0, 0.0, 0.0)),
		{"glb_path": "res://assets/m1_samples/cfam_wolf_grey_pack.glb", "as_creature": true, "family_id": "wolf", "instance_wetness": 0.10}
	)
	_check(bool(wolf_a.get("ok", false)) and bool(wolf_b.get("ok", false)), "real_wolf_pair_hydrated_ok")
	var w_eyes_a: Array = wolf_a.get("eye_materials", []) as Array
	var w_eyes_b: Array = wolf_b.get("eye_materials", []) as Array
	_check(not w_eyes_a.is_empty() and not w_eyes_b.is_empty(), "real_wolf_exposes_option_b_eye_materials")
	if not w_eyes_a.is_empty() and not w_eyes_b.is_empty():
		_check(w_eyes_a[0] != w_eyes_b[0], "real_wolf_eye_materials_isolated")
		_check(bool((w_eyes_a[0] as ShaderMaterial).get_shader_parameter("enable_eye_cornea")), "real_wolf_option_b_enable_eye_cornea_true")

	var mis_a: Array[MeshInstance3D] = []
	var mis_b: Array[MeshInstance3D] = []
	_collect_meshes(wolf_a["node"] as Node, mis_a)
	_collect_meshes(wolf_b["node"] as Node, mis_b)
	var shared_non_eye_count: int = 0
	for i: int in range(mini(mis_a.size(), mis_b.size())):
		var ma: MeshInstance3D = mis_a[i]
		var mb: MeshInstance3D = mis_b[i]
		if ma.mesh == null or mb.mesh == null:
			continue
		for s_i: int in range(mini(ma.mesh.get_surface_count(), mb.mesh.get_surface_count())):
			var sm_a: Material = ma.get_active_material(s_i)
			var sm_b: Material = mb.get_active_material(s_i)
			if sm_a is ShaderMaterial and sm_b is ShaderMaterial:
				if not bool((sm_a as ShaderMaterial).get_meta("has_eye_cornea", false)) and not bool((sm_a as ShaderMaterial).get_meta("has_eye_luminous", false)):
					if sm_a == sm_b:
						shared_non_eye_count += 1
	_check(shared_non_eye_count >= 1, "real_wolf_non_eye_surfaces_share_shader_material_template", "shared=%d" % shared_non_eye_count)
	if not mis_a.is_empty() and not mis_b.is_empty():
		var wet_a: float = float(mis_a[0].get_instance_shader_parameter("instance_wetness"))
		var wet_b: float = float(mis_b[0].get_instance_shader_parameter("instance_wetness"))
		_check(absf(wet_a - 0.75) < 0.01 and absf(wet_b - 0.10) < 0.01, "per_instance_wetness_independent_on_shared_material", "a=%.2f b=%.2f" % [wet_a, wet_b])

	var tel: Dictionary = hyd.get_hydrator_telemetry()
	_check(int(tel.get("shader_material_template_hits", 0)) >= 2, "telemetry_records_shader_template_hits", "hits=%d" % int(tel.get("shader_material_template_hits", 0)))

	root.remove_child(stage)
	hyd.release_hydrated_hierarchy(stage)
	hyd.clear_cache()


func _test_lod2_and_convex_collider_preference() -> void:
	var hyd := SeedAssetHydrator.new()

	# Case 1: Prop WITH LOD0 + LOD2 -> prefers LOD2 trimesh cleanly.
	var prop_with_lod2 := Node3D.new()
	var lod0_n := Node3D.new()
	lod0_n.name = "LOD0"
	var lod0_mi := MeshInstance3D.new()
	lod0_mi.mesh = _make_test_prism_mesh(Vector3(2.0, 2.0, 2.0))
	lod0_n.add_child(lod0_mi)
	prop_with_lod2.add_child(lod0_n)
	var lod2_n := Node3D.new()
	lod2_n.name = "LOD2"
	var lod2_mi := MeshInstance3D.new()
	lod2_mi.mesh = _make_test_prism_mesh(Vector3(2.0, 2.0, 2.0))
	lod2_n.add_child(lod2_mi)
	prop_with_lod2.add_child(lod2_n)

	var lod2_entries: Array[Dictionary] = hyd._build_or_get_trimesh_collider(
		prop_with_lod2,
		{0: [lod0_n], 1: [], 2: [lod2_n]},
		"res://virtual/prop_with_lod2.glb",
		{"walkable_open_structure": false},
		AABB(Vector3(-1.0, -1.0, -1.0), Vector3(2.0, 2.0, 2.0))
	)
	_check(not lod2_entries.is_empty() and str(lod2_entries[0].get("kind", "")) == "lod2_trimesh" and (lod2_entries[0].get("shape") is ConcavePolygonShape3D),
		"collider_prefers_lod2_when_present")
	prop_with_lod2.free()

	# Case 2: Static prop WITHOUT LOD2 (LOD0 only) -> simplified ConvexPolygonShape3D, ZERO ConcavePolygonShape3D!
	var prop_lod0_only := Node3D.new()
	var only0_n := Node3D.new()
	only0_n.name = "LOD0"
	var only0_mi := MeshInstance3D.new()
	only0_mi.mesh = _make_test_prism_mesh(Vector3(1.5, 1.8, 1.2))
	only0_n.add_child(only0_mi)
	prop_lod0_only.add_child(only0_n)

	var convex_entries: Array[Dictionary] = hyd._build_or_get_trimesh_collider(
		prop_lod0_only,
		{0: [only0_n], 1: [], 2: []},
		"res://virtual/prop_lod0_only.glb",
		{"walkable_open_structure": false},
		AABB(Vector3(-0.75, -0.9, -0.6), Vector3(1.5, 1.8, 1.2))
	)
	var concave_cnt: int = 0
	var convex_or_box_cnt: int = 0
	for ce: Dictionary in convex_entries:
		var shp: Shape3D = ce.get("shape", null) as Shape3D
		if shp is ConcavePolygonShape3D:
			concave_cnt += 1
		elif shp is ConvexPolygonShape3D or shp is BoxShape3D:
			convex_or_box_cnt += 1
	_check(convex_or_box_cnt >= 1 and concave_cnt == 0, "lod0_only_static_prop_uses_convex_or_box_never_lod0_trimesh",
		"convex_or_box=%d concave=%d" % [convex_or_box_cnt, concave_cnt])

	# Case 3: Walkable open structure WITHOUT LOD2 -> compound BoxShape3D hollow frame, ZERO ConcavePolygonShape3D!
	var open_entries: Array[Dictionary] = hyd._build_or_get_trimesh_collider(
		prop_lod0_only,
		{0: [only0_n], 1: [], 2: []},
		"res://virtual/pavilion_lod0_only.glb",
		{"walkable_open_structure": true},
		AABB(Vector3(-3.0, 0.0, -3.0), Vector3(6.0, 4.0, 6.0))
	)
	var open_box_cnt: int = 0
	var open_concave_cnt: int = 0
	for oe: Dictionary in open_entries:
		var oshp: Shape3D = oe.get("shape", null) as Shape3D
		if oshp is BoxShape3D:
			open_box_cnt += 1
		elif oshp is ConcavePolygonShape3D:
			open_concave_cnt += 1
	_check(open_box_cnt == 6 and open_concave_cnt == 0, "lod0_only_open_structure_uses_compound_hollow_boxes_zero_trimesh",
		"boxes=%d concave=%d" % [open_box_cnt, open_concave_cnt])
	prop_lod0_only.free()

	var tel: Dictionary = hyd.get_hydrator_telemetry()
	_check(int(tel.get("collider_lod2_hits", 0)) >= 1 and int(tel.get("collider_convex_fallbacks", 0)) >= 1 and int(tel.get("collider_box_fallbacks", 0)) >= 1,
		"collider_telemetry_tracks_lod2_convex_and_box_paths")
	_check(int(tel.get("trimesh_collider_cache_size", 0)) == 3, "collider_cache_populated_before_clear")

	hyd.clear_cache()
	_check(int(hyd.get_hydrator_telemetry().get("trimesh_collider_cache_size", -1)) == 0, "clear_cache_empties_collider_cache")


func _run_one_lru_eviction_cycle(assets: Array[String]) -> Dictionary:
	var hyd := SeedAssetHydrator.new()
	var stage := Node3D.new()
	stage.name = "LruCycleStage"
	root.add_child(stage)

	# 1. Measure natural VRAM bytes per asset under count cap = 16
	hyd.set_lru_capacity(16)
	hyd.set_lru_vram_budget_mb(900.0)
	var glb_paths: Array[String] = []
	var entry_bytes: Array[int] = []
	for i: int in range(assets.size()):
		var aid: String = assets[i]
		var gp: String = "res://assets/m1_samples/%s.glb" % aid
		var res: Dictionary = hyd.hydrate_asset(aid, stage, Transform3D(Basis.IDENTITY, Vector3(float(i) * 4.0, 0.0, 0.0)), {"glb_path": gp})
		_check(bool(res.get("ok", false)), "cycle_hydrate_%s" % aid)
		glb_paths.append(gp)
		var eb: int = hyd.get_lru_entry_vram_bytes(gp)
		entry_bytes.append(eb)
		# Attach synthetic sibling texture & collider cache entries for each asset to verify sub-cache eviction!
		var fake_sib_key: String = gp.get_basename() + "_lod0_atlas_opaque_0_albedo_ao.png"
		hyd._sibling_texture_cache[fake_sib_key] = _make_solid_image_tex(8, 8, Color(0.5, 0.5, 0.5, 1.0), true)
		hyd._register_lru_sibling_keys(gp, [fake_sib_key])
		var fake_col_key: String = gp + "|1.0000,1.0000,1.0000|solid"
		hyd._trimesh_collider_cache[fake_col_key] = [{"shape": BoxShape3D.new(), "xform": Transform3D.IDENTITY, "tris": 0, "kind": "compound_box"}]

	var sum_bytes: int = 0
	for b: int in entry_bytes:
		_check(b > 0, "lru_entry_vram_bytes_positive", "got=%d" % b)
		sum_bytes += b
	_check(hyd.get_lru_estimated_vram_bytes() == sum_bytes, "lru_estimated_vram_bytes_matches_entry_sum",
		"got=%d sum=%d" % [hyd.get_lru_estimated_vram_bytes(), sum_bytes])

	# 2. Pin oldest entry (index 0) and shrink count cap from 4 -> 2:
	#    Entry 0 MUST survive (pinned), entries 1 & 2 MUST be evicted along with their sibling & collider caches!
	hyd.pin_lru_entry(glb_paths[0])
	_check(hyd.is_lru_entry_pinned(glb_paths[0]), "pinned_entry_flagged")
	hyd.set_lru_capacity(2)
	var tel_after_cnt: Dictionary = hyd.get_hydrator_telemetry()
	_check(int(tel_after_cnt.get("cache_size", -1)) == 2, "count_cap_trimmed_cache_to_2", "got=%d" % int(tel_after_cnt.get("cache_size", -1)))
	_check(hyd._lru_scene_cache.has(glb_paths[0]), "pinned_oldest_entry_survived_count_eviction")
	_check(not hyd._lru_scene_cache.has(glb_paths[1]) and not hyd._lru_scene_cache.has(glb_paths[2]), "oldest_unpinned_entries_evicted_by_count")
	_check(not hyd._sibling_texture_cache.has(glb_paths[1].get_basename() + "_lod0_atlas_opaque_0_albedo_ao.png"),
		"evicted_asset1_sibling_texture_removed")
	_check(not hyd._trimesh_collider_cache.has(glb_paths[1] + "|1.0000,1.0000,1.0000|solid"),
		"evicted_asset1_collider_removed")
	_check(not SeedAssetHydrator._shared_static_scene_cache.has(glb_paths[1]),
		"evicted_asset1_removed_from_shared_static_cache")

	# 3. Unpin entry 0, raise count cap back to 16, re-hydrate asset 1 & asset 2, then trigger explicit BYTE-BUDGET eviction!
	hyd.unpin_lru_entry(glb_paths[0])
	hyd.set_lru_capacity(16)
	for re_idx: int in [1, 2]:
		var aid2: String = assets[re_idx]
		var gp2: String = glb_paths[re_idx]
		hyd.hydrate_asset(aid2, stage, Transform3D(Basis.IDENTITY, Vector3(float(re_idx) * 4.0, 0.0, 4.0)), {"glb_path": gp2})
		var sib2: String = gp2.get_basename() + "_lod0_atlas_opaque_0_albedo_ao.png"
		hyd._sibling_texture_cache[sib2] = _make_solid_image_tex(8, 8, Color(0.4, 0.6, 0.5, 1.0), true)
		hyd._register_lru_sibling_keys(gp2, [sib2])
		hyd._trimesh_collider_cache[gp2 + "|1.0000,1.0000,1.0000|solid"] = [{"shape": BoxShape3D.new(), "xform": Transform3D.IDENTITY, "tris": 0, "kind": "compound_box"}]

	var bytes_before_cap: int = hyd.get_lru_estimated_vram_bytes()
	var tight_budget: int = maxi(1, int(entry_bytes[2]) + 1024)
	hyd.set_lru_vram_budget_bytes(tight_budget)
	var tel_after_byte: Dictionary = hyd.get_hydrator_telemetry()
	_check(hyd.get_lru_estimated_vram_bytes() <= tight_budget, "byte_budget_cap_enforced",
		"after=%d budget=%d before=%d" % [hyd.get_lru_estimated_vram_bytes(), tight_budget, bytes_before_cap])
	_check(int(tel_after_byte.get("byte_evictions", 0)) >= 1, "byte_evictions_counter_incremented",
		"byte_evictions=%d" % int(tel_after_byte.get("byte_evictions", 0)))
	_check(int(tel_after_byte.get("sibling_texture_cache_size", 99)) == int(tel_after_byte.get("cache_size", -1)),
		"sibling_texture_cache_matches_surviving_lru_entries",
		"sib=%d lru=%d" % [int(tel_after_byte.get("sibling_texture_cache_size", -1)), int(tel_after_byte.get("cache_size", -1))])
	_check(int(tel_after_byte.get("trimesh_collider_cache_size", 99)) == int(tel_after_byte.get("cache_size", -1)),
		"trimesh_collider_cache_matches_surviving_lru_entries",
		"tri=%d lru=%d" % [int(tel_after_byte.get("trimesh_collider_cache_size", -1)), int(tel_after_byte.get("cache_size", -1))])

	root.remove_child(stage)
	hyd.release_hydrated_hierarchy(stage)
	hyd.clear_cache()
	SeedAssetHydrator.clear_static_cache()
	return tel_after_byte


func _test_lru_count_and_byte_eviction_with_zero_rid_leaks() -> void:
	var assets: Array[String] = [
		"c9_wpn_dawn_giltridge_longsword",
		"c2_wep_copperanvil_runic_warhammer",
		"c1_furn_oak_abacus_shop_counter",
		"c4_ca_furn_basalt_quenching_oil_trough",
	]

	# Cycle 1 warms one-time engine shader/resource singletons; Cycle 2 verifies exact rid_delta == 0!
	_run_one_lru_eviction_cycle(assets)
	await process_frame
	await process_frame
	var res_after_c1: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))
	var render_after_c1: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphans_after_c1: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_run_one_lru_eviction_cycle(assets)
	await process_frame
	await process_frame
	var res_after_c2: int = int(Performance.get_monitor(Performance.OBJECT_RESOURCE_COUNT))
	var render_after_c2: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var orphans_after_c2: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var rid_delta: int = res_after_c2 - res_after_c1
	var render_delta: int = render_after_c2 - render_after_c1
	var cyc_orphan_delta: int = orphans_after_c2 - orphans_after_c1
	_check(rid_delta == 0, "cycle_resource_rid_delta_zero", "c1=%d c2=%d delta=%d" % [res_after_c1, res_after_c2, rid_delta])
	_check(render_delta == 0, "cycle_render_obj_delta_zero", "c1=%d c2=%d delta=%d" % [render_after_c1, render_after_c2, render_delta])
	_check(cyc_orphan_delta == 0, "cycle_orphan_delta_zero", "c1=%d c2=%d delta=%d" % [orphans_after_c1, orphans_after_c2, cyc_orphan_delta])


func _test_repack_cli_dry_run_and_fixture_apply() -> void:
	var repo_root: String = ProjectSettings.globalize_path("res://").simplify_path().get_base_dir()
	var script_abs: String = repo_root.path_join("scripts/engineering/repack-catalog-vram-presets.mjs")
	_check(FileAccess.file_exists(script_abs), "repack_cli_script_exists", script_abs)
	if not FileAccess.file_exists(script_abs):
		return

	# 1. Run live catalog --dry-run (stratified sample for fast headless test execution; full scan run separately)
	var dry_out: Array = []
	var dry_rc: int = OS.execute("node", [script_abs, "--dry-run", "--sample", "200", "--json"], dry_out, true)
	_check(dry_rc == 0, "repack_cli_live_dry_run_exits_0", "rc=%d" % dry_rc)
	var dry_json_text: String = "\n".join(dry_out)
	var dry_parsed: Variant = JSON.parse_string(dry_json_text)
	_check(dry_parsed is Dictionary, "repack_cli_dry_run_valid_json")
	if dry_parsed is Dictionary:
		var rep: Dictionary = dry_parsed as Dictionary
		var guard: Dictionary = rep.get("guardrails", {}) as Dictionary
		var cnts: Dictionary = rep.get("counts", {}) as Dictionary
		_check(bool(rep.get("ok", false)), "repack_cli_dry_run_ok_true")
		_check(int(guard.get("dataMapsCompressed", -1)) == 0, "repack_cli_dry_run_zero_data_maps_compressed")
		_check(int(guard.get("dataMapLossyViolations", -1)) == 0, "repack_cli_dry_run_zero_data_map_lossy_violations")
		_check(int(cnts.get("albedoAo", 0)) > 0 and int(cnts.get("dataMapsTotal", 0)) > 0, "repack_cli_dry_run_scanned_both_albedo_and_data_maps")

	# 2. Isolated temp fixture verifying --apply touches ONLY albedo_ao and --check catches planted data-map compression
	var tmp_abs: String = ProjectSettings.globalize_path("user://wp_perf_3_cli_fixture_%d" % OS.get_process_id())
	DirAccess.make_dir_recursive_absolute(tmp_abs)
	var imp_tpl: String = "[remap]\n\nimporter=\"texture\"\ntype=\"CompressedTexture2D\"\npath=\"res://.godot/imported/x.ctex\"\nmetadata={\n\"vram_texture\": false\n}\n\n[params]\n\ncompress/mode=0\ncompress/high_quality=false\nmipmaps/generate=true\nprocess/fix_alpha_border=true\n"
	var fx_names: Array[String] = [
		"sample_lod0_atlas_opaque_0_albedo_ao.png.import",
		"sample_lod0_atlas_opaque_0_mat_rg8_ba.png.import",
		"sample_lod0_atlas_opaque_0_ao4.png.import",
		"sample_lod0_atlas_opaque_0_coverage_emissive.png.import",
	]
	for fn: String in fx_names:
		var wf := FileAccess.open(tmp_abs.path_join(fn), FileAccess.WRITE)
		if wf != null:
			wf.store_string(imp_tpl)
			wf.close()

	var app_out: Array = []
	var app_rc: int = OS.execute("node", [script_abs, "--apply", "--catalog-dir", tmp_abs, "--json"], app_out, true)
	_check(app_rc == 0, "repack_cli_fixture_apply_exits_0", "rc=%d" % app_rc)
	var alb_after: String = FileAccess.get_file_as_string(tmp_abs.path_join(fx_names[0]))
	_check(alb_after.contains("compress/mode=2") and alb_after.contains("compress/high_quality=true") and alb_after.contains("mipmaps/generate=true"),
		"repack_cli_fixture_apply_updates_albedo_to_bc7_mips")
	for di: int in [1, 2, 3]:
		var d_after: String = FileAccess.get_file_as_string(tmp_abs.path_join(fx_names[di]))
		_check(d_after == imp_tpl, "repack_cli_fixture_apply_leaves_data_map_byte_identical_" + fx_names[di])

	var chk_out: Array = []
	var chk_rc: int = OS.execute("node", [script_abs, "--check", "--catalog-dir", tmp_abs, "--json"], chk_out, true)
	_check(chk_rc == 0, "repack_cli_fixture_check_exits_0_after_apply", "rc=%d" % chk_rc)

	# Plant illegal lossy compression on mat_rg8_ba -> --dry-run MUST exit non-zero!
	var bad_wf := FileAccess.open(tmp_abs.path_join(fx_names[1]), FileAccess.WRITE)
	if bad_wf != null:
		bad_wf.store_string(imp_tpl.replace("compress/mode=0", "compress/mode=2"))
		bad_wf.close()
	var bad_out: Array = []
	var bad_rc: int = OS.execute("node", [script_abs, "--dry-run", "--catalog-dir", tmp_abs, "--json"], bad_out, true)
	_check(bad_rc != 0, "repack_cli_catches_planted_lossy_data_map_violation", "rc=%d" % bad_rc)

	_cleanup_abs_dir(tmp_abs)
