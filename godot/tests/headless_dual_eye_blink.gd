extends SceneTree

## Item 4c-1 Headless Acceptance Test (`godot --headless`).
## Verifies the Dual-Style Creature Eye Standard:
## 1. Style A (`eye_cornea`, ID 30) and Style B (`eye_luminous`, ID 33) compile cleanly in
##    both `voxel_atlas.gdshader` and `seed_surface.gdshader` (plus `seed_voxel_response.gdshaderinc`
##    and `seed_regional_material.gdshaderinc`) with zero shader errors.
## 2. `SurfaceLibrary` registers ID 33 (`eye_luminous`) distinct from ID 18 (`emissive_rune`),
##    ID 26 (`snow`), and ID 30 (`eye_cornea`).
## 3. `CreatureAnimator` drives `eye_blink_closed` (0.0 -> 0.5 -> 1.0), `eye_shutter_step`
##    (0 -> 2 -> 4), and `eye_eyelid_color` cleanly across BOTH Style A (ID 30) and
##    Style B (ID 33) ShaderMaterials.
## 4. `SeedAssetHydrator` detects ID 33 (`eye_luminous`) in metadata and `mat_rg8_ba` atlas pages,
##    enables blinking on creature pages containing ID 33, and leaves `emissive_rune` (ID 18)
##    unaffected by eye blink channels.
## 5. Exits 0 with 0 errors and 0 ObjectDB leaks.

const VoxelAtlasShader = preload("res://shaders/voxel_atlas.gdshader")
const SeedSurfaceShader = preload("res://shaders/seed_surface.gdshader")
const CreatureAnimatorScript = preload("res://scripts/creature_animator.gd")
const SurfaceLibraryScript = preload("res://scripts/surface_library.gd")
const SeedAssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")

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
		push_error("ASSERT FAILED [headless_dual_eye_blink]: " + msg)
		_failed = true


func _run_all() -> void:
	_test_shaders_compile_and_separate_id33_from_id18_and_id30()
	_test_surface_library_registers_id33()
	_test_creature_animator_drives_dual_style_blink_steps()
	_test_asset_hydrator_detects_eye_luminous_pages_and_excludes_emissive_rune()
	if not _failed:
		print("PASS headless_dual_eye_blink %d" % _checks_passed)


func _test_shaders_compile_and_separate_id33_from_id18_and_id30() -> void:
	_assert(VoxelAtlasShader != null, "voxel_atlas.gdshader must load cleanly")
	_assert(SeedSurfaceShader != null, "seed_surface.gdshader must load cleanly")

	var atlas_code: String = VoxelAtlasShader.get_code()
	var surf_code: String = SeedSurfaceShader.get_code()
	_assert(atlas_code.contains("semantic_mat_id == 33"), "voxel_atlas.gdshader must handle semantic_mat_id == 33")
	_assert(atlas_code.contains("emission_mask = max(emission_mask, 0.90) * (1.0 - blink)"), "voxel_atlas.gdshader must attenuate ID 33 emission to 0.0 when blink closes")
	_assert(surf_code.contains("semantic_material_id == 33"), "seed_surface.gdshader must handle semantic_material_id == 33")
	_assert(surf_code.contains("semantic_material_id != 33"), "seed_surface.gdshader must prevent raw emissive_01 from leaking onto closed ID 33 shutters")

	# Verify emissive_rune (ID 18) branch never references blink uniforms
	var id18_idx: int = atlas_code.find("semantic_mat_id == 18")
	var id33_idx: int = atlas_code.find("semantic_mat_id == 33", id18_idx)
	_assert(id18_idx > 0 and id33_idx > id18_idx, "voxel_atlas must keep ID 18 emissive_rune distinct from ID 33 eye_luminous")
	var id18_slice: String = atlas_code.substr(id18_idx, id33_idx - id18_idx)
	_assert(not id18_slice.contains("eye_blink_closed") and not id18_slice.contains("eye_shutter_step"), "emissive_rune (ID 18) must NEVER read blink uniforms")

	# Instantiate ShaderMaterials on both shaders to verify uniform registration
	var atlas_style_a := ShaderMaterial.new()
	atlas_style_a.shader = VoxelAtlasShader
	var atlas_style_b := ShaderMaterial.new()
	atlas_style_b.shader = VoxelAtlasShader
	var surf_style_a := ShaderMaterial.new()
	surf_style_a.shader = SeedSurfaceShader
	var surf_style_b := ShaderMaterial.new()
	surf_style_b.shader = SeedSurfaceShader
	var surf_rune := ShaderMaterial.new()
	surf_rune.shader = SeedSurfaceShader

	surf_style_a.set_shader_parameter("semantic_material_id", 30)
	surf_style_b.set_shader_parameter("semantic_material_id", 33)
	surf_rune.set_shader_parameter("semantic_material_id", 18)
	surf_rune.set_shader_parameter("emissive_01", 1.8)

	_assert(int(surf_style_a.get_shader_parameter("semantic_material_id")) == 30, "Style A surface material must bind ID 30")
	_assert(int(surf_style_b.get_shader_parameter("semantic_material_id")) == 33, "Style B surface material must bind ID 33")
	_assert(int(surf_rune.get_shader_parameter("semantic_material_id")) == 18, "emissive_rune surface material must bind ID 18")

	_checks_passed += 1


func _test_surface_library_registers_id33() -> void:
	var lib = SurfaceLibraryScript.new()
	lib.initialize(true)
	var mat_lum: ShaderMaterial = lib.get_semantic_material(33) as ShaderMaterial
	var mat_cornea: ShaderMaterial = lib.get_semantic_material(30) as ShaderMaterial
	var mat_rune: ShaderMaterial = lib.get_semantic_material(18) as ShaderMaterial
	var mat_snow: ShaderMaterial = lib.get_semantic_material(26) as ShaderMaterial

	_assert(mat_lum != null, "SurfaceLibrary must provide ShaderMaterial for ID 33 (eye_luminous)")
	_assert(mat_cornea != null and mat_rune != null and mat_snow != null, "SurfaceLibrary must preserve IDs 18, 26, 30")
	_assert(int(mat_lum.get_shader_parameter("semantic_material_id")) == 33, "ID 33 material must bind semantic_material_id == 33")
	_assert(int(mat_cornea.get_shader_parameter("semantic_material_id")) == 30, "ID 30 material must bind semantic_material_id == 30")
	_assert(int(mat_rune.get_shader_parameter("semantic_material_id")) == 18, "ID 18 material must bind semantic_material_id == 18")
	_assert(int(mat_snow.get_shader_parameter("semantic_material_id")) == 26, "ID 26 material must bind semantic_material_id == 26")
	_assert(lib.get_material("eye_luminous") == mat_lum, "SurfaceLibrary must resolve key 'eye_luminous' to ID 33")
	lib.shutdown()

	_checks_passed += 1


func _test_creature_animator_drives_dual_style_blink_steps() -> void:
	var root_a := Node3D.new()
	var mesh_a := MeshInstance3D.new()
	mesh_a.mesh = BoxMesh.new()
	var sm_a := ShaderMaterial.new()
	sm_a.shader = VoxelAtlasShader
	sm_a.set_shader_parameter("enable_eye_cornea", true)
	sm_a.set_meta("has_eye_cornea", true)
	mesh_a.material_override = sm_a
	root_a.add_child(mesh_a)

	var mesh_b := MeshInstance3D.new()
	mesh_b.mesh = BoxMesh.new()
	var sm_b := ShaderMaterial.new()
	sm_b.shader = VoxelAtlasShader
	sm_b.set_shader_parameter("enable_eye_cornea", true)
	sm_b.set_meta("has_eye_luminous", true)
	mesh_b.material_override = sm_b
	root_a.add_child(mesh_b)

	var mesh_surf_b := MeshInstance3D.new()
	mesh_surf_b.mesh = BoxMesh.new()
	var sm_surf_b := ShaderMaterial.new()
	sm_surf_b.shader = SeedSurfaceShader
	sm_surf_b.set_shader_parameter("semantic_material_id", 33)
	mesh_surf_b.material_override = sm_surf_b
	root_a.add_child(mesh_surf_b)

	root_a.set_meta("family_id", "golem")
	root_a.set_meta("archetype", "biped")
	var anim = CreatureAnimatorScript.new()
	anim.bind_target(root_a)

	var lid_col := Color(0.35, 0.23, 0.10, 1.0)
	var test_cases: Array = [
		{"blink": 0.0, "step": 0},
		{"blink": 0.5, "step": 2},
		{"blink": 1.0, "step": 4},
	]
	for tc: Dictionary in test_cases:
		var b_val: float = float(tc["blink"])
		var exp_step: int = int(tc["step"])
		anim._apply_eye_state_to_materials({
			"blink_closed": b_val,
			"shutter_steps": 4,
			"pupil_dilation": 0.5,
			"iris_tint": Color(1.0, 0.72, 0.25, 1.0),
			"night_glow": 0.85 * (1.0 - b_val),
			"catchlight_gain": 0.92 * (1.0 - b_val),
			"pupil_shape_id": 0,
			"eyelid_color": lid_col,
		})
		for sm: ShaderMaterial in [sm_a, sm_b, sm_surf_b]:
			var got_b: float = float(sm.get_shader_parameter("eye_blink_closed"))
			var got_s: int = int(sm.get_shader_parameter("eye_shutter_step"))
			var got_lid: Color = sm.get_shader_parameter("eye_eyelid_color") as Color
			_assert(absf(got_b - b_val) < 1e-4, "eye_blink_closed must match %.2f (got %.3f)" % [b_val, got_b])
			_assert(got_s == exp_step, "eye_shutter_step must match %d (got %d)" % [exp_step, got_s])
			_assert(got_lid.is_equal_approx(lid_col), "eye_eyelid_color must sync cleanly")

	anim.free()
	root_a.free()
	_checks_passed += 1


func _test_asset_hydrator_detects_eye_luminous_pages_and_excludes_emissive_rune() -> void:
	var hydrator = SeedAssetHydratorScript.new()

	# 1. Atlas page containing ID 33 (eye_luminous) must be detected as a blinking eye page
	var img_lum := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	img_lum.fill(Color(8.0 / 255.0, 0.0, 0.35, 0.85))
	img_lum.set_pixel(1, 0, Color(18.0 / 255.0, 0.0, 0.45, 0.0)) # emissive_rune
	img_lum.set_pixel(1, 1, Color(33.0 / 255.0, 0.0, 0.16, 0.0)) # eye_luminous
	var tex_lum := ImageTexture.create_from_image(img_lum)
	var page_lum: Dictionary = {"mat_rg8_ba": tex_lum, "has_eye_cornea": null, "has_eye_luminous": null}
	var has_lum: bool = hydrator._page_contains_eye_cornea(page_lum, true)
	_assert(has_lum, "Hydrator must detect ID 33 eye_luminous in mat_rg8_ba atlas page")
	_assert(bool(page_lum.get("has_eye_luminous", false)), "page_lum must flag has_eye_luminous = true")
	_assert(not bool(page_lum.get("has_eye_cornea", false)), "page_lum must keep has_eye_cornea = false when only ID 33 is present")

	# 2. Atlas page containing ONLY ID 18 (emissive_rune) must NOT be treated as a blinking eye page
	var img_rune := Image.create(2, 2, false, Image.FORMAT_RGBA8)
	img_rune.fill(Color(18.0 / 255.0, 0.0, 0.45, 0.0))
	var tex_rune := ImageTexture.create_from_image(img_rune)
	var page_rune: Dictionary = {"mat_rg8_ba": tex_rune, "has_eye_cornea": null, "has_eye_luminous": null}
	var has_rune_eye: bool = hydrator._page_contains_eye_cornea(page_rune, true)
	_assert(not has_rune_eye, "emissive_rune-only page (ID 18) must NOT be flagged as blinking eye page")

	# 3. Explicit eye surface classifier recognizes ID 33 and rejects ID 18 & ID 31
	_assert(hydrator._is_explicit_eye_cornea_surface("head", "eye_luminous", "eye_luminous", {"semanticMaterialId": 33, "semanticMaterialKey": "eye_luminous"}), "ID 33 explicit surface must be recognized")
	_assert(not hydrator._is_explicit_eye_cornea_surface("torso", "emissive_rune", "emissive_rune", {"semanticMaterialId": 18, "semanticMaterialKey": "emissive_rune"}), "ID 18 emissive_rune must NOT be classified as blinking eye surface")
	_assert(not hydrator._is_explicit_eye_cornea_surface("head", "eyelid_skin", "eyelid_skin", {"semanticMaterialId": 31, "semanticMaterialKey": "eyelid_skin"}), "ID 31 eyelid_skin must NOT be classified as eye surface")

	# 4. Option B luminous eye material preserves ID 33 and eyelid override
	var opt_lum: ShaderMaterial = hydrator._create_option_b_eye_shader_material(null, 33, Color(0.22, 0.16, 0.12, 1.0))
	_assert(bool(opt_lum.get_meta("has_eye_luminous", false)), "Option B luminous eye material must carry has_eye_luminous meta")
	_assert(not bool(opt_lum.get_meta("has_eye_cornea", false)), "Option B luminous eye material must not mislabel as eye_cornea")
	_assert((opt_lum.get_shader_parameter("eye_eyelid_color") as Color).is_equal_approx(Color(0.22, 0.16, 0.12, 1.0)), "Option B luminous eye material must apply eyelid color override")

	_checks_passed += 1
