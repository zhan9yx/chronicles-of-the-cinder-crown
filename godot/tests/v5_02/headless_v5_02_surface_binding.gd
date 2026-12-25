extends SceneTree
## Headless V5-02: 24-Layer PBR Surface Material Contract Realignment Verification
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/v5_02/headless_v5_02_surface_binding.gd
##
## Validates:
## 1. Authoritative 24-layer `surface_kit_array_manifest.json` + `surface_binding.v2.json`
##    load strictly with `verdict == "STRICT_OK"`, `strict_verified == true`,
##    `fallback_active == false`, 24/24 layers, 72/72 SHA-256 verified PNGs, 160x160, 8 mips.
## 2. Formal/strict mode (`load_or_generate()` default and `load_strict()`) FORBIDS silent
##    procedural fallback when manifest is missing, malformed, partial, or schemaVersion=1.
## 3. Explicit dev-only fallback (`allow_dev_fallback = true`) succeeds ONLY when requested
##    and prominently marks `fallback_active = true`, `verdict = "DEV_FALLBACK_RED"`.
## 4. Negative tamper checks HARD-REJECT swapping volcanic obsidian into Layer 11
##    (`gutter_iron_grate`), corrupted PNG hashes, missing layers, and wrong orientations.
## 5. Production shaders (`seed_terrain_triplanar_pbr.gdshader` and `capital_cobble_relief.gdshader`)
##    compile cleanly with updated `seed_surface_array.gdshaderinc` (24 `SEED_SA_KIT_*` constants)
##    and bind with zero orphan node delta.

const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const DEFAULT_MANIFEST_PATH: String = "res://assets/surface_kits/surface_kit_array_manifest.json"

var _passed: int = 0
var _failed: int = 0
var _baseline_orphans: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
		print("PASS: %s" % msg)
	else:
		_failed += 1
		printerr("FAIL: %s" % msg)


func _rm_dir_recursive(abs_dir: String) -> void:
	var dir := DirAccess.open(abs_dir)
	if dir == null:
		return
	dir.list_dir_begin()
	var fname: String = dir.get_next()
	while not fname.is_empty():
		if fname != "." and fname != "..":
			var full: String = abs_dir.path_join(fname)
			if dir.current_is_dir():
				_rm_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fname = dir.get_next()
	dir.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _test_strict_production_load() -> void:
	var loader := SurfaceArrayLoaderScript.new()
	var ok_default: bool = loader.load_or_generate()
	var summary: Dictionary = loader.get_summary()
	_check(
		ok_default
		and loader.is_ready()
		and loader.loaded_from_manifest
		and loader.strict_verified
		and (not loader.fallback_active)
		and loader.verdict == "STRICT_OK",
		"Production load_or_generate() passes STRICT_OK without fallback (%s)" % str(summary)
	)
	_check(
		loader.layer_count == 24
		and loader.surface_albedo.get_layers() == 24
		and loader.surface_normal.get_layers() == 24
		and loader.surface_ormh.get_layers() == 24
		and loader.resolution == 160
		and loader.mip_count == 8,
		"All 3 Texture2DArray resources have 24 layers @ 160x160 with 8 mips"
	)
	_check(
		loader.verified_layer_hashes.size() == 24 and not loader.binding_sha256.is_empty(),
		"All 24 layer SHA-256 triplets (72 textures) and bindingSha256 verified"
	)

	# Verify exact Layer 11 contract in loaded manifest_data
	var layers_arr: Array = loader.manifest_data.get("layers", []) as Array
	var l11: Dictionary = layers_arr[11] as Dictionary
	var l11_mats: Array = l11.get("detectedMaterials", []) as Array
	_check(
		str(l11.get("kitId", "")) == "gutter_iron_grate"
		and int(l11.get("semanticId", -1)) == 11
		and str(l11.get("orientation", "")) == "road_sd"
		and l11_mats.has("iron")
		and not l11_mats.has("glaze"),
		"Layer 11 locked to gutter_iron_grate (semanticId=11, iron present, zero glaze)"
	)

	# Verify Layer 1, 4, 12, 19 realigned identities
	_check(str((layers_arr[1] as Dictionary).get("kitId", "")) == "natural_soil", "Layer 1 locked to natural_soil")
	_check(str((layers_arr[4] as Dictionary).get("kitId", "")) == "natural_forest_duff", "Layer 4 locked to natural_forest_duff")
	_check(str((layers_arr[12] as Dictionary).get("kitId", "")) == "curb_dressed_stone", "Layer 12 locked to curb_dressed_stone")
	_check(str((layers_arr[19] as Dictionary).get("kitId", "")) == "bridge_deck_masonry", "Layer 19 locked to bridge_deck_masonry")

	# Verify binding to both production shaders
	var sh_terrain: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	var sh_cobble: Shader = ResourceLoader.load(COBBLE_SHADER_PATH) as Shader
	_check(sh_terrain != null and sh_cobble != null, "Both production ground shaders compile with V5-02 seed_surface_array.gdshaderinc")
	if sh_terrain != null and sh_cobble != null:
		var mat_t := ShaderMaterial.new()
		mat_t.shader = sh_terrain
		var mat_c := ShaderMaterial.new()
		mat_c.shader = sh_cobble
		_check(
			loader.bind_to_material(mat_t, true, 2) and loader.bind_to_material(mat_c, true, 2),
			"Strict 24-layer Texture2DArray binds cleanly to terrain and cobble ShaderMaterials"
		)


func _test_forbid_silent_fallback_and_dev_flag() -> void:
	var missing_path: String = "user://v5_02_does_not_exist/surface_kit_array_manifest.json"

	# 1. Default formal/strict load_or_generate() MUST refuse silent fallback
	var strict_loader := SurfaceArrayLoaderScript.new()
	var ok_strict: bool = strict_loader.load_or_generate(missing_path)
	_check(
		(not ok_strict)
		and (not strict_loader.is_ready())
		and (not strict_loader.fallback_active)
		and strict_loader.verdict == "FAILED_STRICT",
		"Formal load_or_generate(missing) FORBIDS silent procedural fallback (verdict=%s)" % strict_loader.verdict
	)

	# 2. Explicit dev-only fallback flag marks fallback_active=true & verdict=DEV_FALLBACK_RED
	var dev_loader := SurfaceArrayLoaderScript.new()
	var ok_dev: bool = dev_loader.load_or_generate(missing_path, 160, true)
	_check(
		ok_dev
		and dev_loader.is_ready()
		and (not dev_loader.loaded_from_manifest)
		and (not dev_loader.strict_verified)
		and dev_loader.fallback_active
		and dev_loader.verdict == "DEV_FALLBACK_RED",
		"Explicit allow_dev_fallback=true sets fallback_active=true & verdict=DEV_FALLBACK_RED"
	)


func _test_negative_tamper_rejections() -> void:
	var tmp_root: String = "user://v5_02_tamper_suite"
	var tmp_abs: String = ProjectSettings.globalize_path(tmp_root)
	_rm_dir_recursive(tmp_abs)
	DirAccess.make_dir_recursive_absolute(tmp_abs.path_join("layers"))

	var prod_manifest_raw: String = FileAccess.get_file_as_string(DEFAULT_MANIFEST_PATH)
	var prod_manifest: Dictionary = JSON.parse_string(prod_manifest_raw) as Dictionary
	var prod_base_dir: String = DEFAULT_MANIFEST_PATH.get_base_dir()

	# Copy all 72 real PNGs into tmp_root/layers so only the tampered field fails
	var prod_layers: Array = prod_manifest.get("layers", []) as Array
	for idx: int in range(prod_layers.size()):
		var l: Dictionary = prod_layers[idx] as Dictionary
		var tex: Dictionary = l.get("textures", {}) as Dictionary
		for ch: String in ["albedo", "normal", "ormh"]:
			var rel: String = str((tex.get(ch, {}) as Dictionary).get("file", ""))
			var src_bytes: PackedByteArray = FileAccess.get_file_as_bytes(prod_base_dir.path_join(rel))
			var f := FileAccess.open(tmp_root.path_join(rel), FileAccess.WRITE)
			if f != null:
				f.store_buffer(src_bytes)
				f.close()

	# Control check: clean copied manifest loads STRICT_OK
	var clean_manifest_path: String = tmp_root.path_join("clean_manifest.json")
	var fc := FileAccess.open(clean_manifest_path, FileAccess.WRITE)
	fc.store_string(JSON.stringify(prod_manifest))
	fc.close()
	var clean_loader := SurfaceArrayLoaderScript.new()
	_check(
		clean_loader.load_strict(clean_manifest_path) and clean_loader.verdict == "STRICT_OK",
		"Control check: unmodified copied 24-layer manifest passes load_strict()"
	)

	# Tamper 1: Swap Layer 11 (gutter_iron_grate -> volcanic obsidian fissure)
	var tamper1: Dictionary = prod_manifest.duplicate(true)
	var t1_layers: Array = tamper1["layers"] as Array
	var t1_l11: Dictionary = t1_layers[11] as Dictionary
	t1_l11["id"] = "surf_volcanic_caldera_obsidian_fissure"
	t1_l11["kitId"] = "surf_volcanic_caldera_obsidian_fissure"
	t1_l11["semanticId"] = 27
	t1_l11["orientation"] = "world_xz"
	t1_l11["detectedMaterials"] = ["glaze", "soil", "stone"]
	var t1_path: String = tmp_root.path_join("tamper_layer11_obsidian.json")
	var f1 := FileAccess.open(t1_path, FileAccess.WRITE)
	f1.store_string(JSON.stringify(tamper1))
	f1.close()

	var l_t1 := SurfaceArrayLoaderScript.new()
	var ok_t1: bool = l_t1.load_or_generate(t1_path)
	_check(
		(not ok_t1) and l_t1.verdict == "FAILED_STRICT" and (not l_t1.fallback_active) and l_t1.last_error.contains("layer 11"),
		"TAMPER 1 REJECTED: swapping obsidian into Layer 11 hard-fails (%s)" % l_t1.last_error
	)

	# Tamper 2: Forge Layer 11 kitId=gutter_iron_grate & semanticId=11, but inject glaze material
	var tamper2: Dictionary = prod_manifest.duplicate(true)
	var t2_l11: Dictionary = (tamper2["layers"] as Array)[11] as Dictionary
	t2_l11["detectedMaterials"] = ["glaze", "soil", "stone"]
	var t2_path: String = tmp_root.path_join("tamper_layer11_glaze_material.json")
	var f2 := FileAccess.open(t2_path, FileAccess.WRITE)
	f2.store_string(JSON.stringify(tamper2))
	f2.close()

	var l_t2 := SurfaceArrayLoaderScript.new()
	var ok_t2: bool = l_t2.load_strict(t2_path)
	_check(
		(not ok_t2) and l_t2.verdict == "FAILED_STRICT" and l_t2.last_error.contains("iron"),
		"TAMPER 2 REJECTED: forged Layer 11 without iron material hard-fails (%s)" % l_t2.last_error
	)

	# Tamper 3: Missing layer (23 layers instead of 24)
	var tamper3: Dictionary = prod_manifest.duplicate(true)
	(tamper3["layers"] as Array).pop_back()
	((tamper3["textureArrays"] as Dictionary)["surface_albedo"]["layers"] as Array).pop_back()
	((tamper3["textureArrays"] as Dictionary)["surface_normal"]["layers"] as Array).pop_back()
	((tamper3["textureArrays"] as Dictionary)["surface_ormh"]["layers"] as Array).pop_back()
	var t3_path: String = tmp_root.path_join("tamper_23_layers.json")
	var f3 := FileAccess.open(t3_path, FileAccess.WRITE)
	f3.store_string(JSON.stringify(tamper3))
	f3.close()

	var l_t3 := SurfaceArrayLoaderScript.new()
	_check(
		(not l_t3.load_strict(t3_path)) and l_t3.verdict == "FAILED_STRICT",
		"TAMPER 3 REJECTED: 23-layer manifest hard-fails (%s)" % l_t3.last_error
	)

	# Tamper 4: Legacy schemaVersion=1 manifest rejected by load_strict() and load_or_generate()
	var tamper4 := {
		"schemaVersion": 1,
		"resolution": 160,
		"textureArrays": {
			"surface_albedo": {"layers": [str((prod_layers[0] as Dictionary)["textures"]["albedo"]["file"])]},
			"surface_normal": {"layers": [str((prod_layers[0] as Dictionary)["textures"]["normal"]["file"])]},
			"surface_ormh": {"layers": [str((prod_layers[0] as Dictionary)["textures"]["ormh"]["file"])]},
		},
	}
	var t4_path: String = tmp_root.path_join("tamper_v1_partial.json")
	var f4 := FileAccess.open(t4_path, FileAccess.WRITE)
	f4.store_string(JSON.stringify(tamper4))
	f4.close()

	var l_t4 := SurfaceArrayLoaderScript.new()
	_check(
		(not l_t4.load_or_generate(t4_path)) and l_t4.verdict == "FAILED_STRICT",
		"TAMPER 4 REJECTED: schemaVersion=1 partial manifest rejected in formal mode (%s)" % l_t4.last_error
	)

	# Tamper 5: Corrupt 1 byte of Layer 11 albedo PNG on disk -> SHA-256 hash mismatch
	var l11_alb_rel: String = str((prod_layers[11] as Dictionary)["textures"]["albedo"]["file"])
	var l11_alb_path: String = tmp_root.path_join(l11_alb_rel)
	var orig_bytes: PackedByteArray = FileAccess.get_file_as_bytes(l11_alb_path)
	var bad_bytes: PackedByteArray = orig_bytes.duplicate()
	bad_bytes[bad_bytes.size() - 1] = bad_bytes[bad_bytes.size() - 1] ^ 0xFF
	var fb := FileAccess.open(l11_alb_path, FileAccess.WRITE)
	fb.store_buffer(bad_bytes)
	fb.close()

	var l_t5 := SurfaceArrayLoaderScript.new()
	var ok_t5: bool = l_t5.load_strict(clean_manifest_path)
	_check(
		(not ok_t5) and l_t5.verdict == "FAILED_STRICT" and l_t5.last_error.contains("SHA-256 mismatch"),
		"TAMPER 5 REJECTED: corrupted Layer 11 PNG byte hard-fails SHA-256 verification (%s)" % l_t5.last_error
	)

	_rm_dir_recursive(tmp_abs)


func _initialize() -> void:
	call_deferred("_run_all")


func _run_all() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)
	_test_strict_production_load()
	_test_forbid_silent_fallback_and_dev_flag()
	_test_negative_tamper_rejections()
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - _baseline_orphans
	_check(
		orphan_delta == 0,
		"Zero leaked orphan nodes (baseline=%d final=%d orphan_delta=%d)" % [_baseline_orphans, final_orphans, orphan_delta]
	)
	print("============================================================")
	print("V5-02 HEADLESS SURFACE BINDING SUMMARY: %d passed, %d failed (orphan_delta=%d)" % [_passed, _failed, orphan_delta])
	print("============================================================")
	quit(0 if _failed == 0 else 1)
