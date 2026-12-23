extends SceneTree

## Headless Acceptance Test for WP-050-L:
## Geological Strata & Triplanar PBR Terrain Shader (v0.5.0 Semantic CUSTOM0/CUSTOM1
## Channels, Backward-Compatible Legacy v0.4 Mesh Support, and Native Atmosphere).
##
## Run strictly headless (macOS zero-window redline):
##   godot --headless --path godot --script res://tests/headless_v05_material.gd
##
## Verifies:
## 1. Strictly headless execution (0 windows).
## 2. `res://shaders/seed_terrain_triplanar_pbr.gdshader` loads and exposes the expected
##    legacy, semantic, and tooling compatibility uniforms.
## 3. Shader binds cleanly to a legacy v0.4 `ArrayMesh` (NO `CUSTOM0`/`CUSTOM1` channels).
## 4. Shader binds cleanly to a v0.5 semantic `ArrayMesh` (WITH RGBA_FLOAT `CUSTOM0` &
##    `CUSTOM1` channels covering steep coastal cliff top, gentle meadow, wet mossy basalt
##    wall, alpine north-slope granite snow, and stone bridge cobble) in BOTH auto-detect
##    mode and explicit semantic mode.
## 5. WorldEnvironment applies native fog and terrain samples the shared sun elevation.
## 6. Strictly 0 orphan node leaks and 0 active physics leaks after teardown.

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

const REQUIRED_SEMANTIC_UNIFORMS: Array[String] = [
	"use_relief_semantic_channels",
	"semantic_strata_scale_m",
	"semantic_fault_warp",
	"semantic_moss_strength",
	"semantic_contact_ao_strength",
	"alpine_snowline_m",
]

const LEGACY_AERIAL_UNIFORMS: Array[String] = [
	"aerial_fog_enabled",
	"aerial_beta0",
	"aerial_scale_height_m",
	"aerial_near_start_m",
	"aerial_sun_dir",
	"aerial_air_color",
	"aerial_sun_inscatter_color",
]

const REQUIRED_LEGACY_UNIFORMS: Array[String] = [
	"voxel_grid_size_m",
	"voxel_step_edge_m",
	"relief_strength",
	"strata_contrast",
	"overhang_lip_shadow",
	"turf_speckle_strength",
	"wildflower_density",
	"snow_sparkle_strength",
	"wet_shore_height_m",
	"wetness_global",
	"detail_fade_start_m",
	"detail_fade_end_m",
	"aerial_haze_start_m",
	"aerial_haze_end_m",
	"aerial_haze_strength",
	"horizon_sky_color",
	"night_sky_color",
	"sun_haze_color",
	"sun_direction",
	"daylight_factor",
	"is_horizon_ring",
]

var _phase: int = 0
var _wait_frames: int = 0
var _checks: int = 0
var _failures: Array[String] = []
var _baseline_orphans: int = 0

var _stage: Node3D = null
var _legacy_mesh_inst: MeshInstance3D = null
var _semantic_auto_inst: MeshInstance3D = null
var _semantic_explicit_inst: MeshInstance3D = null
var _uniform_count: int = 0
var _semantic_quad_count: int = 0


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _physics_process(_delta: float) -> bool:
	if _wait_frames > 0:
		_wait_frames -= 1
		return false

	match _phase:
		0:
			_phase_0_compile_and_bind_meshes()
			_phase = 1
			_wait_frames = 2
		1:
			_phase_1_teardown()
			_phase = 2
			_wait_frames = 2
		2:
			_phase_2_verify_zero_leaks_and_finish()
			_phase = 3
	return false


func _append_quad(
	verts: PackedVector3Array,
	norms: PackedVector3Array,
	uvs: PackedVector2Array,
	cols: PackedColorArray,
	indices: PackedInt32Array,
	p0: Vector3,
	p1: Vector3,
	p2: Vector3,
	p3: Vector3,
	normal: Vector3,
	col: Color
) -> void:
	var base: int = verts.size()
	verts.append(p0)
	verts.append(p1)
	verts.append(p2)
	verts.append(p3)
	for _i: int in range(4):
		norms.append(normal)
		cols.append(col)
	uvs.append(Vector2(0.0, 0.0))
	uvs.append(Vector2(1.0, 0.0))
	uvs.append(Vector2(1.0, 1.0))
	uvs.append(Vector2(0.0, 1.0))
	indices.append(base)
	indices.append(base + 1)
	indices.append(base + 2)
	indices.append(base)
	indices.append(base + 2)
	indices.append(base + 3)


func _append_custom4_quad(buf: PackedFloat32Array, c: Vector4) -> void:
	for _i: int in range(4):
		buf.append(c.x)
		buf.append(c.y)
		buf.append(c.z)
		buf.append(c.w)


func _build_legacy_v04_mesh() -> ArrayMesh:
	var verts: PackedVector3Array = PackedVector3Array()
	var norms: PackedVector3Array = PackedVector3Array()
	var uvs: PackedVector2Array = PackedVector2Array()
	var cols: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()

	# Legacy meadow top + limestone vertical wall (strictly NO CUSTOM0 / CUSTOM1).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(0.0, 12.0, 0.0),
		Vector3(4.0, 12.0, 0.0),
		Vector3(4.0, 12.0, 4.0),
		Vector3(0.0, 12.0, 4.0),
		Vector3.UP,
		Color(0.36, 0.50, 0.27, 1.0)
	)
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(0.0, 12.0, 4.0),
		Vector3(4.0, 12.0, 4.0),
		Vector3(4.0, 4.0, 4.0),
		Vector3(0.0, 4.0, 4.0),
		Vector3.BACK,
		Color(0.55, 0.53, 0.48, 1.0)
	)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _build_semantic_v05_mesh() -> ArrayMesh:
	var verts: PackedVector3Array = PackedVector3Array()
	var norms: PackedVector3Array = PackedVector3Array()
	var uvs: PackedVector2Array = PackedVector2Array()
	var cols: PackedColorArray = PackedColorArray()
	var custom0: PackedFloat32Array = PackedFloat32Array()
	var custom1: PackedFloat32Array = PackedFloat32Array()
	var indices: PackedInt32Array = PackedInt32Array()

	# Quad 1: Steep CoastalCliff horizontal ledge (UP normal, green vertex tint trap,
	# but CUSTOM0 macro_slope=0.58 (>45 deg) and CUSTOM1=[0.0, 0.90, 0.10, 0.0] -> bare rock!).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-380.0, 34.0, -424.0),
		Vector3(-376.0, 34.0, -424.0),
		Vector3(-376.0, 34.0, -420.0),
		Vector3(-380.0, 34.0, -420.0),
		Vector3.UP,
		Color(0.32, 0.48, 0.25, 0.84) # AO=0.84 in alpha
	)
	_append_custom4_quad(custom0, Vector4(7.0 / 7.0, 0.42, 0.58, 0.02))
	_append_custom4_quad(custom1, Vector4(0.0, 0.90, 0.10, 0.0))

	# Quad 2: Gentle valley meadow (Limestone bedrock underneath deep soil, strong grass turf).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-260.0, 22.0, -510.0),
		Vector3(-256.0, 22.0, -510.0),
		Vector3(-256.0, 22.0, -506.0),
		Vector3(-260.0, 22.0, -506.0),
		Vector3.UP,
		Color(0.36, 0.49, 0.28, 1.0)
	)
	_append_custom4_quad(custom0, Vector4(0.0 / 7.0, 0.24, 0.09, 0.72))
	_append_custom4_quad(custom1, Vector4(0.80, 0.05, 0.15, 0.0))

	# Quad 3: Wet mossy Basalt ravine wall (high wetness=0.90 lowers roughness 0.85->0.22).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-336.0, 34.0, -504.0),
		Vector3(-336.0, 34.0, -500.0),
		Vector3(-336.0, 26.0, -500.0),
		Vector3(-336.0, 26.0, -504.0),
		Vector3.RIGHT,
		Color(0.24, 0.26, 0.29, 0.68)
	)
	_append_custom4_quad(custom0, Vector4(1.0 / 7.0, 0.90, 0.95, 0.01))
	_append_custom4_quad(custom1, Vector4(0.0, 0.62, 0.38, 0.0))

	# Quad 4: High alpine north-facing Granite snow slope (y=230m, -Z North aspect).
	var north_n: Vector3 = Vector3(0.0, 0.85, -0.5268).normalized()
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-290.0, 230.0, -2700.0),
		Vector3(-286.0, 230.0, -2700.0),
		Vector3(-286.0, 232.0, -2696.0),
		Vector3(-290.0, 232.0, -2696.0),
		north_n,
		Color(0.86, 0.89, 0.94, 0.95)
	)
	_append_custom4_quad(custom0, Vector4(2.0 / 7.0, 0.18, 0.32, 0.30))
	_append_custom4_quad(custom1, Vector4(0.0, 0.25, 0.0, 0.75))

	# Quad 5: Stone bridge cobble masonry deck (zero soil depth -> cobble, NOT sand/snow).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-320.0, 34.0, -470.0),
		Vector3(-316.0, 34.0, -470.0),
		Vector3(-316.0, 34.0, -466.0),
		Vector3(-320.0, 34.0, -466.0),
		Vector3.UP,
		Color(0.56, 0.54, 0.50, 0.92)
	)
	_append_custom4_quad(custom0, Vector4(0.0 / 7.0, 0.12, 0.0, 0.0))
	_append_custom4_quad(custom1, Vector4(0.0, 0.09, 0.03, 0.88))

	# Quad 6: Shale/Slate overhanging cliff ceiling (`-Y` underside with damp seepage).
	_append_quad(
		verts, norms, uvs, cols, indices,
		Vector3(-390.0, 18.0, -420.0),
		Vector3(-390.0, 18.0, -416.0),
		Vector3(-386.0, 18.0, -416.0),
		Vector3(-386.0, 18.0, -420.0),
		Vector3.DOWN,
		Color(0.30, 0.31, 0.33, 0.56)
	)
	_append_custom4_quad(custom0, Vector4(3.0 / 7.0, 0.66, 0.92, 0.01))
	_append_custom4_quad(custom1, Vector4(0.0, 0.76, 0.24, 0.0))

	_semantic_quad_count = 6

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_CUSTOM0] = custom0
	arrays[Mesh.ARRAY_CUSTOM1] = custom1
	arrays[Mesh.ARRAY_INDEX] = indices

	var flags: int = (
		(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
		| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, flags)
	return mesh


func _phase_0_compile_and_bind_meshes() -> void:
	_baseline_orphans = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# 1. Strict headless check (macOS zero-window privacy redline)
	_check(
		DisplayServer.get_name().to_lower() == "headless",
		"Running strictly headless (display=%s)" % DisplayServer.get_name()
	)

	# 2. Load and inspect `seed_terrain_triplanar_pbr.gdshader`
	_check(ResourceLoader.exists(TERRAIN_SHADER_PATH), "seed_terrain_triplanar_pbr.gdshader exists")
	var shader: Shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
	_check(shader != null, "seed_terrain_triplanar_pbr.gdshader compiled cleanly with 0 errors")
	if shader == null:
		return

	var code: String = shader.code
	_check(code.length() > 8000, "v0.5 triplanar PBR shader has substantial semantic material code (%d chars)" % code.length())
	_check(not code.contains(" \u00b7 "), "shader satisfies character hygiene (zero spaced middle dot)")
	_check(code.contains("CUSTOM0") and code.contains("CUSTOM1"), "shader reads vertex CUSTOM0 and CUSTOM1 semantic channels")
	_check(code.contains("decode_lithology_palette"), "shader implements 8-lithology geological palette decoding")
	_check(code.contains("global uniform vec3 seed_sun_dir") and code.contains("seed_sun_dir.y"), "Terrain shading consumes the shared sun elevation")
	_check(not code.contains("fog_disabled") and not code.contains("eval_aerial_perspective"), "Terrain surfaces receive native fog without an additional aerial integral")
	_check(code.contains("eval_top_relief_height") and code.contains("eval_cliff_strata_height"), "shader preserves v0.4 relief/strata helpers")

	# 3. Verify semantic controls and compatibility readback uniforms.
	var uniform_list: Array = shader.get_shader_uniform_list()
	_uniform_count = uniform_list.size()
	var uniform_names: Dictionary = {}
	for u_v: Variant in uniform_list:
		if u_v is Dictionary:
			var uname: String = str((u_v as Dictionary).get("name", ""))
			if not uname.is_empty():
				uniform_names[uname] = true

	_check(
		_uniform_count >= 34,
		"GDShader parser registered at least 34 uniforms (got %d)" % _uniform_count
	)

	for u: String in REQUIRED_SEMANTIC_UNIFORMS:
		_check(uniform_names.has(u), "semantic uniform '%s' declared and parsed" % u)
	for u: String in LEGACY_AERIAL_UNIFORMS:
		_check(uniform_names.has(u), "legacy aerial readback uniform '%s' declared and parsed" % u)
	for u: String in REQUIRED_LEGACY_UNIFORMS:
		_check(uniform_names.has(u), "legacy v0.4 uniform '%s' preserved" % u)

	# 4. Build Stage and bind BOTH legacy v0.4 mesh and v0.5 semantic mesh
	_stage = Node3D.new()
	_stage.name = "V05MaterialTestStage"
	root.add_child(_stage)

	# 4a. Legacy v0.4 mesh (NO CUSTOM0/1)
	var legacy_mesh: ArrayMesh = _build_legacy_v04_mesh()
	var legacy_fmt: int = legacy_mesh.surface_get_format(0)
	_check((legacy_fmt & Mesh.ARRAY_FORMAT_CUSTOM0) == 0, "legacy v0.4 mesh omits ARRAY_FORMAT_CUSTOM0")
	_check((legacy_fmt & Mesh.ARRAY_FORMAT_CUSTOM1) == 0, "legacy v0.4 mesh omits ARRAY_FORMAT_CUSTOM1")

	var legacy_mat: ShaderMaterial = ShaderMaterial.new()
	legacy_mat.shader = shader
	legacy_mat.set_shader_parameter("use_relief_semantic_channels", false)
	legacy_mat.set_shader_parameter("aerial_fog_enabled", false)
	legacy_mat.set_shader_parameter("aerial_haze_start_m", 360.0)
	legacy_mat.set_shader_parameter("aerial_haze_strength", 0.62)
	_check(not bool(legacy_mat.get_shader_parameter("use_relief_semantic_channels")), "legacy material keeps use_relief_semantic_channels=false")
	_check(not bool(legacy_mat.get_shader_parameter("aerial_fog_enabled")), "legacy material keeps aerial_fog_enabled=false")
	legacy_mesh.surface_set_material(0, legacy_mat)

	_legacy_mesh_inst = MeshInstance3D.new()
	_legacy_mesh_inst.name = "LegacyV04TerrainMesh"
	_legacy_mesh_inst.mesh = legacy_mesh
	_stage.add_child(_legacy_mesh_inst)

	# 4b. Semantic v0.5 mesh (WITH RGBA_FLOAT CUSTOM0 & CUSTOM1)
	var sem_mesh: ArrayMesh = _build_semantic_v05_mesh()
	var sem_fmt: int = sem_mesh.surface_get_format(0)
	_check((sem_fmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0, "v0.5 semantic mesh carries ARRAY_FORMAT_CUSTOM0")
	_check((sem_fmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0, "v0.5 semantic mesh carries ARRAY_FORMAT_CUSTOM1")

	# Verify stored CUSTOM1 weights round-trip from ArrayMesh normalized to 1.0 +/- 1e-5
	var sem_arrays: Array = sem_mesh.surface_get_arrays(0)
	var c0_arr: PackedFloat32Array = sem_arrays[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array
	var c1_arr: PackedFloat32Array = sem_arrays[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
	var v_count: int = (sem_arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
	_check(v_count == _semantic_quad_count * 4, "semantic mesh has expected %d vertices (got %d)" % [_semantic_quad_count * 4, v_count])
	_check(c0_arr.size() == v_count * 4, "CUSTOM0 packed buffer has 4 floats/vertex (%d)" % c0_arr.size())
	_check(c1_arr.size() == v_count * 4, "CUSTOM1 packed buffer has 4 floats/vertex (%d)" % c1_arr.size())

	var weights_ok: bool = true
	for vi: int in range(v_count):
		var base: int = vi * 4
		var w0: float = c1_arr[base]
		var w1: float = c1_arr[base + 1]
		var w2: float = c1_arr[base + 2]
		var w3: float = c1_arr[base + 3]
		var s: float = w0 + w1 + w2 + w3
		if is_nan(s) or is_inf(s) or w0 < 0.0 or w1 < 0.0 or w2 < 0.0 or w3 < 0.0 or absf(s - 1.0) > 1e-5:
			weights_ok = false
			break
	_check(weights_ok, "all v0.5 semantic mesh CUSTOM1 weights are finite, non-negative, and sum to 1.0 +/- 1e-5")

	# Bind auto-detect semantic material (`use_relief_semantic_channels=false`, triggers via dot(CUSTOM1, 1) > 0.01)
	var sem_auto_mat: ShaderMaterial = ShaderMaterial.new()
	sem_auto_mat.shader = shader
	sem_auto_mat.set_shader_parameter("use_relief_semantic_channels", false)
	sem_auto_mat.set_shader_parameter("aerial_fog_enabled", false)
	sem_mesh.surface_set_material(0, sem_auto_mat)

	_semantic_auto_inst = MeshInstance3D.new()
	_semantic_auto_inst.name = "SemanticV05AutoMesh"
	_semantic_auto_inst.mesh = sem_mesh
	_stage.add_child(_semantic_auto_inst)

	# Bind explicit semantic material and exercise the older snapshot readback parameters.
	var sem_explicit_mat: ShaderMaterial = ShaderMaterial.new()
	sem_explicit_mat.shader = shader
	sem_explicit_mat.set_shader_parameter("use_relief_semantic_channels", true)
	sem_explicit_mat.set_shader_parameter("semantic_strata_scale_m", 2.8)
	sem_explicit_mat.set_shader_parameter("semantic_fault_warp", 0.90)
	sem_explicit_mat.set_shader_parameter("semantic_moss_strength", 1.05)
	sem_explicit_mat.set_shader_parameter("semantic_contact_ao_strength", 0.80)
	sem_explicit_mat.set_shader_parameter("alpine_snowline_m", 178.0)
	sem_explicit_mat.set_shader_parameter("aerial_fog_enabled", true)
	sem_explicit_mat.set_shader_parameter("aerial_beta0", 0.00045)
	sem_explicit_mat.set_shader_parameter("aerial_scale_height_m", 340.0)
	sem_explicit_mat.set_shader_parameter("aerial_near_start_m", 180.0)
	sem_explicit_mat.set_shader_parameter("aerial_sun_dir", Vector3(0.32, 0.78, 0.54).normalized())
	sem_explicit_mat.set_shader_parameter("aerial_air_color", Color(0.60, 0.73, 0.88))
	sem_explicit_mat.set_shader_parameter("aerial_sun_inscatter_color", Color(0.98, 0.86, 0.68))

	_check(bool(sem_explicit_mat.get_shader_parameter("use_relief_semantic_channels")), "explicit semantic flag round-trip succeeded")
	_check(bool(sem_explicit_mat.get_shader_parameter("aerial_fog_enabled")), "aerial_fog_enabled round-trip succeeded")
	_check(is_equal_approx(float(sem_explicit_mat.get_shader_parameter("aerial_beta0")), 0.00045), "aerial_beta0 round-trip succeeded")
	_check(is_equal_approx(float(sem_explicit_mat.get_shader_parameter("aerial_scale_height_m")), 340.0), "aerial_scale_height_m round-trip succeeded")
	_check(is_equal_approx(float(sem_explicit_mat.get_shader_parameter("aerial_near_start_m")), 180.0), "aerial_near_start_m round-trip succeeded")
	var rt_sun: Vector3 = sem_explicit_mat.get_shader_parameter("aerial_sun_dir") as Vector3
	_check(rt_sun.is_equal_approx(Vector3(0.32, 0.78, 0.54).normalized()), "aerial_sun_dir round-trip succeeded")
	var rt_air: Color = sem_explicit_mat.get_shader_parameter("aerial_air_color") as Color
	_check(is_equal_approx(rt_air.r, 0.60) and is_equal_approx(rt_air.b, 0.88), "aerial_air_color round-trip succeeded")
	var rt_ins: Color = sem_explicit_mat.get_shader_parameter("aerial_sun_inscatter_color") as Color
	_check(is_equal_approx(rt_ins.r, 0.98) and is_equal_approx(rt_ins.b, 0.68), "aerial_sun_inscatter_color round-trip succeeded")

	_semantic_explicit_inst = MeshInstance3D.new()
	_semantic_explicit_inst.name = "SemanticV05ExplicitMesh"
	_semantic_explicit_inst.mesh = sem_mesh
	_semantic_explicit_inst.material_override = sem_explicit_mat
	_stage.add_child(_semantic_explicit_inst)

	_check(_stage.get_child_count() == 3, "Mounted legacy v0.4, auto semantic, and explicit semantic meshes")
	_check_native_atmosphere()


func _check_native_atmosphere() -> void:
	var world_env := WorldEnvironment.new()
	world_env.environment = Environment.new()
	_stage.add_child(world_env)
	var sun := DirectionalLight3D.new()
	_stage.add_child(sun)
	SeedLightingFrame.enable_native_atmosphere(world_env)
	var frame: Dictionary = SeedLightingFrame.resolve_calibrated_frame(-1.0, {"weather_id": "clear"}, "Medium", {"preset_id": "B"})
	var applied: Dictionary = SeedLightingFrame.apply_lighting_frame(frame, sun, world_env, _stage)
	var atmosphere: Dictionary = applied.get("aerial_report", {}) as Dictionary
	_check(bool(applied.get("ok", false)) and bool(atmosphere.get("native_fog_active", false)), "Native Environment fog is active for all terrain meshes")
	_check(int(atmosphere.get("active_fog_passes", 0)) == 1 and int(atmosphere.get("double_fog_count", -1)) == 0, "One native fog owner with legacy material readback values present")
	var published_sun: Vector3 = atmosphere.get("shader_global_sun_direction", Vector3.ZERO)
	_check(published_sun.is_equal_approx(sun.global_basis.z.normalized()), "Terrain sun global follows the scene light")
	SeedLightingFrame.clear_target_state(world_env, sun)


func _phase_1_teardown() -> void:
	if _legacy_mesh_inst != null and is_instance_valid(_legacy_mesh_inst):
		_legacy_mesh_inst.mesh = null
		_legacy_mesh_inst.material_override = null
		_legacy_mesh_inst = null
	if _semantic_auto_inst != null and is_instance_valid(_semantic_auto_inst):
		_semantic_auto_inst.mesh = null
		_semantic_auto_inst.material_override = null
		_semantic_auto_inst = null
	if _semantic_explicit_inst != null and is_instance_valid(_semantic_explicit_inst):
		_semantic_explicit_inst.mesh = null
		_semantic_explicit_inst.material_override = null
		_semantic_explicit_inst = null
	if _stage != null and is_instance_valid(_stage):
		root.remove_child(_stage)
		_stage.free()
		_stage = null


func _phase_2_verify_zero_leaks_and_finish() -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var final_phys: int = PhysicsServer3D.get_process_info(PhysicsServer3D.INFO_ACTIVE_OBJECTS)
	_check(
		final_orphans <= _baseline_orphans,
		"0 orphan node leaks after teardown (baseline=%d final=%d)" % [_baseline_orphans, final_orphans]
	)
	_check(final_phys == 0, "0 active physics bodies after teardown (got %d)" % final_phys)

	if _failures.is_empty():
		print(
			"PASS headless_v05_material checks=%d uniforms=%d semantic_quads=%d orphans=%d"
			% [_checks, _uniform_count, _semantic_quad_count, final_orphans - _baseline_orphans]
		)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_v05_material: " + f)
		quit(1)
