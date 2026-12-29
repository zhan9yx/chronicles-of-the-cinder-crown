extends SceneTree

## WP-A8 Headless Spine Test: CPU Replay Parity & Proof Honesty (`headless_spine_replay_parity.gd`).
##
## Verifies:
##   1. Canonical 3-shader water classification in `SeedSceneSnapshotExporter`:
##      - `res://shaders/seed_water_surface.gdshader` -> classified as water
##      - `res://shaders/river_surface.gdshader`      -> classified as water (even without "water" in node name!)
##      - `res://shaders/seed_waterfall_volume.gdshader` -> classified as water/waterfall
##      - Plain PBR material on node named `"Water_HarborBasin"` (even with `is_water_surface` meta) -> NOT water!
##   2. Sidecar JSON (`world_dump.json` + `capture_provenance.json`) emits deterministic `shader_path`
##      and `uniform_hash` per exported surface, sensitive to shader uniform changes.
##   3. `scripts/engineering/lib/round4-cpu.cpp` compiles cleanly (`-Wall -Wextra -Werror`) and passes:
##      - 10,000-point `WaterTriGrid` CSR vs brute-force barycentric UV2 parity (`mismatches=0`)
##      - Nyquist pixel-footprint wave attenuation + roughness monotonicity check
##      - `--strict-water` CLI negative (missing UV2 -> non-zero exit 19) & positive (valid UV2 -> exit 0) checks
##   4. Strict teardown hygiene (`orphan_delta == 0`).

const Exporter = preload("res://scripts/seed_scene_snapshot_exporter.gd")
const WaterDomainRenderer = preload("res://scripts/seed_water_domain_renderer.gd")
const GroundMaterial = preload("res://scripts/seed_ground_material.gd")

const WATER_SURFACE_SHADER_PATH: String = "res://shaders/seed_water_surface.gdshader"
const RIVER_SURFACE_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const WATERFALL_SHADER_PATH: String = "res://shaders/seed_waterfall_volume.gdshader"
const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"

var _checks: int = 0
var _failures: int = 0
var _failure_msgs: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _check(cond: bool, label: String, detail: String = "") -> void:
	_checks += 1
	if not cond:
		_failures += 1
		var msg: String = label if detail.is_empty() else ("%s (%s)" % [label, detail])
		_failure_msgs.append(msg)
		printerr("SPINE_REPLAY_PARITY_FAIL: ", msg)


func _run() -> void:
	if DisplayServer.get_name().to_lower() != "headless":
		printerr("SPINE_REPLAY_PARITY_FAIL: Must run strictly with godot --headless")
		quit(1)
		return

	root.size = Vector2i(1280, 720)
	await process_frame

	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var tmp_dir: String = ProjectSettings.globalize_path("user://test_tmp/wp_a8_spine_replay_parity_%d" % OS.get_process_id())
	_rm_dir_recursive(tmp_dir)
	DirAccess.make_dir_recursive_absolute(tmp_dir)

	_test_1_canonical_shader_classifier()
	await _test_2_snapshot_exporter_honesty_and_sidecar(tmp_dir)
	_test_3_round4_cpu_build_parity_and_strict_water(tmp_dir)

	_rm_dir_recursive(tmp_dir)
	WaterDomainRenderer.drain_pending()
	GroundMaterial.release()
	await process_frame
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = end_orphans - base_orphans
	_check(orphan_delta == 0, "Zero orphan nodes after replay parity test", "baseline=%d end=%d delta=%d" % [base_orphans, end_orphans, orphan_delta])

	print("SPINE_REPLAY_PARITY checks=%d failures=%d orphan_delta=%d" % [_checks, _failures, orphan_delta])
	if _failures > 0:
		for m: String in _failure_msgs:
			printerr("  - ", m)
		quit(1)
		return
	print("PASS headless_spine_replay_parity: %d/%d checks passed (orphan_delta=0)" % [_checks, _checks])
	quit(0)


func _test_1_canonical_shader_classifier() -> void:
	_check(Exporter.is_canonical_water_shader_path(WATER_SURFACE_SHADER_PATH), "Canonical classifier accepts seed_water_surface.gdshader")
	_check(Exporter.is_canonical_water_shader_path(RIVER_SURFACE_SHADER_PATH), "Canonical classifier accepts river_surface.gdshader (no 'water' substring!)")
	_check(Exporter.is_canonical_water_shader_path(WATERFALL_SHADER_PATH), "Canonical classifier accepts seed_waterfall_volume.gdshader")
	_check(not Exporter.is_canonical_water_shader_path(TERRAIN_SHADER_PATH), "Canonical classifier rejects seed_terrain_triplanar_pbr.gdshader")
	_check(not Exporter.is_canonical_water_shader_path(""), "Canonical classifier rejects empty shader path")
	_check(not Exporter.is_canonical_water_shader_path("res://shaders/fake_custom_water_plane.gdshader"), "Canonical classifier rejects non-canonical shader containing 'water'")


func _test_2_snapshot_exporter_honesty_and_sidecar(tmp_dir: String) -> void:
	var stage := Node3D.new()
	stage.name = "ReplayParityStage"
	root.add_child(stage)

	var cam := Camera3D.new()
	cam.name = "ParityCamera"
	cam.fov = 60.0
	cam.far = 500.0
	stage.add_child(cam)
	cam.global_position = Vector3(0.0, 14.0, 26.0)
	cam.look_at(Vector3(0.0, 0.0, -8.0), Vector3.UP)
	cam.current = true

	# 1. Canonical seed_water_surface.gdshader
	var bay_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"harbor")
	var bay_mi := MeshInstance3D.new()
	bay_mi.name = "BaySheet"
	bay_mi.mesh = _make_quad_mesh(4.0, true)
	bay_mi.material_override = bay_mat
	bay_mi.position = Vector3(-10.0, 0.0, -8.0)
	stage.add_child(bay_mi)

	# 2. Canonical river_surface.gdshader on node whose name intentionally omits "water"!
	var river_mat: ShaderMaterial = WaterDomainRenderer.water_material(&"river")
	var river_mi := MeshInstance3D.new()
	river_mi.name = "CopperRunChannel"
	river_mi.mesh = _make_quad_mesh(4.0, true)
	river_mi.material_override = river_mat
	river_mi.position = Vector3(-5.0, 0.0, -8.0)
	stage.add_child(river_mi)

	# 3. Canonical seed_waterfall_volume.gdshader
	var wf_mat := ShaderMaterial.new()
	wf_mat.shader = ResourceLoader.load(WATERFALL_SHADER_PATH) as Shader
	var wf_mi := MeshInstance3D.new()
	wf_mi.name = "CascadeCurtain"
	wf_mi.mesh = _make_quad_mesh(4.0, false)
	wf_mi.material_override = wf_mat
	wf_mi.position = Vector3(0.0, 0.0, -8.0)
	stage.add_child(wf_mi)

	# 4. Deceptive node named "Water_HarborBasin" with plain non-shader PBR material + fake water meta
	var fake_mat: Material = _make_plain_pbr_fixture_material()
	var fake_mi := MeshInstance3D.new()
	fake_mi.name = "Water_HarborBasin"
	fake_mi.mesh = _make_quad_mesh(4.0, false)
	fake_mi.material_override = fake_mat
	fake_mi.set_meta("is_water_surface", true)
	fake_mi.set_meta("water_domain", "harbor_bay")
	fake_mi.position = Vector3(5.0, 0.0, -8.0)
	stage.add_child(fake_mi)

	# 5. Ground spine surface with SeedGroundMaterial.shared()
	var gnd_mat: ShaderMaterial = GroundMaterial.shared()
	var gnd_mi := MeshInstance3D.new()
	gnd_mi.name = "ValleyPatch"
	gnd_mi.mesh = _make_quad_mesh(4.0, false)
	gnd_mi.material_override = gnd_mat
	gnd_mi.position = Vector3(10.0, 0.0, -8.0)
	stage.add_child(gnd_mi)

	await process_frame

	var snap_dir: String = tmp_dir.path_join("snapshot_honesty")
	var exp_res: Dictionary = Exporter.export_world_dump(stage, {
		"camera_id": "parity_honesty_cam",
		"quality_tier": "High",
		"world_seed": 20261221,
		"out_dir": snap_dir,
		"viewport_size": Vector2(1280, 720),
		"cam_pos": cam.global_position,
		"look_at_pos": Vector3(0.0, 0.0, -8.0),
		"stream_focus_pos": cam.global_position,
		"fov_deg": 60.0,
		"far_m": 500.0,
		"skip_hud": true,
		"enable_frustum_culling": true,
	})
	_check(bool(exp_res.get("ok", false)), "Exporter.export_world_dump succeeded on parity fixture", str(exp_res.get("error", "")))

	var dump_path: String = snap_dir.path_join("world_dump.json")
	var prov_path: String = snap_dir.path_join("capture_provenance.json")
	_check(FileAccess.file_exists(dump_path), "world_dump.json written to disk")
	_check(FileAccess.file_exists(prov_path), "capture_provenance.json sidecar written to disk")

	var dump: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(dump_path)) as Dictionary
	var prov: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(prov_path)) as Dictionary

	var am_by_name: Dictionary = {}
	for am_v: Variant in (dump.get("array_meshes", []) as Array):
		var am: Dictionary = am_v as Dictionary
		am_by_name[str(am.get("name", ""))] = am

	# Verify BaySheet (seed_water_surface.gdshader)
	var bay_rec: Dictionary = am_by_name.get("BaySheet", {}) as Dictionary
	_check(not bay_rec.is_empty(), "BaySheet exported in array_meshes")
	_check(bool(bay_rec.get("is_water_surface", false)), "BaySheet classified as is_water_surface=true")
	_check(str(bay_rec.get("category", "")) == "water", "BaySheet category == 'water'", str(bay_rec.get("category", "")))
	_check(str(bay_rec.get("tag", "")) == "water", "BaySheet tag == 'water'", str(bay_rec.get("tag", "")))
	_check(str(bay_rec.get("shader_path", "")) == WATER_SURFACE_SHADER_PATH, "BaySheet shader_path exact match", str(bay_rec.get("shader_path", "")))
	_check(str(bay_rec.get("uniform_hash", "")).length() == 64, "BaySheet uniform_hash is 64-hex SHA-256")

	# Verify CopperRunChannel (river_surface.gdshader, no 'water' in name)
	var riv_rec: Dictionary = am_by_name.get("CopperRunChannel", {}) as Dictionary
	_check(not riv_rec.is_empty(), "CopperRunChannel exported in array_meshes")
	_check(bool(riv_rec.get("is_water_surface", false)), "CopperRunChannel classified as is_water_surface=true via river_surface.gdshader")
	_check(str(riv_rec.get("category", "")) == "water", "CopperRunChannel category == 'water'", str(riv_rec.get("category", "")))
	_check(str(riv_rec.get("tag", "")) == "water", "CopperRunChannel tag == 'water'", str(riv_rec.get("tag", "")))
	_check(str(riv_rec.get("shader_path", "")) == RIVER_SURFACE_SHADER_PATH, "CopperRunChannel shader_path exact match", str(riv_rec.get("shader_path", "")))
	_check(str(riv_rec.get("uniform_hash", "")).length() == 64, "CopperRunChannel uniform_hash is 64-hex SHA-256")
	var riv_surfs: Array = riv_rec.get("surfaces", []) as Array
	_check(riv_surfs.size() == 1 and str(((riv_surfs[0] as Dictionary).get("mat", {}) as Dictionary).get("shaderKind", "")) == "water", "CopperRunChannel mat.shaderKind == 'water'")

	# Verify CascadeCurtain (seed_waterfall_volume.gdshader)
	var wf_rec: Dictionary = am_by_name.get("CascadeCurtain", {}) as Dictionary
	_check(not wf_rec.is_empty(), "CascadeCurtain exported in array_meshes")
	_check(bool(wf_rec.get("is_water_surface", false)), "CascadeCurtain classified as is_water_surface=true via seed_waterfall_volume.gdshader")
	_check(str(wf_rec.get("category", "")) == "water", "CascadeCurtain category == 'water'", str(wf_rec.get("category", "")))
	_check(str(wf_rec.get("tag", "")) == "waterfall", "CascadeCurtain tag == 'waterfall'", str(wf_rec.get("tag", "")))
	_check(str(wf_rec.get("shader_path", "")) == WATERFALL_SHADER_PATH, "CascadeCurtain shader_path exact match")
	_check(str(wf_rec.get("uniform_hash", "")).length() == 64, "CascadeCurtain uniform_hash is 64-hex SHA-256")

	# Verify Water_HarborBasin (plain PBR material named Water_HarborBasin + fake meta -> MUST NOT be water!)
	var fake_rec: Dictionary = am_by_name.get("Water_HarborBasin", {}) as Dictionary
	_check(not fake_rec.is_empty(), "Water_HarborBasin exported in array_meshes")
	_check(not bool(fake_rec.get("is_water_surface", true)), "Water_HarborBasin (plain PBR) NOT falsely classified as water")
	_check(str(fake_rec.get("category", "")) != "water", "Water_HarborBasin (plain PBR) category != 'water'", str(fake_rec.get("category", "")))
	_check(str(fake_rec.get("tag", "")) != "water", "Water_HarborBasin (plain PBR) tag != 'water'", str(fake_rec.get("tag", "")))
	_check(str(fake_rec.get("shader_path", "")) == "", "Water_HarborBasin (plain PBR) shader_path == ''", str(fake_rec.get("shader_path", "")))
	_check(str(fake_rec.get("uniform_hash", "")).length() == 64, "Water_HarborBasin uniform_hash is 64-hex SHA-256")
	var fake_surfs: Array = fake_rec.get("surfaces", []) as Array
	_check(fake_surfs.size() == 1 and str((fake_surfs[0] as Dictionary).get("water_domain", "")) == "", "Water_HarborBasin surface water_domain == ''")

	# Verify ValleyPatch (SeedGroundMaterial.shared)
	var gnd_rec: Dictionary = am_by_name.get("ValleyPatch", {}) as Dictionary
	_check(not gnd_rec.is_empty(), "ValleyPatch exported in array_meshes")
	_check(not bool(gnd_rec.get("is_water_surface", true)), "ValleyPatch NOT classified as water")
	_check(str(gnd_rec.get("shader_path", "")) == TERRAIN_SHADER_PATH, "ValleyPatch shader_path == seed_terrain_triplanar_pbr.gdshader", str(gnd_rec.get("shader_path", "")))
	_check(str(gnd_rec.get("uniform_hash", "")).length() == 64, "ValleyPatch uniform_hash is 64-hex SHA-256")

	# Verify capture_provenance.json sidecar exported_surfaces metadata matches all 5 surfaces
	var sidecar_surfs: Array = prov.get("exported_surfaces", []) as Array
	_check(sidecar_surfs.size() >= 5, "capture_provenance.json exported_surfaces sidecar lists all 5 surfaces", str(sidecar_surfs.size()))
	var sidecar_by_path: Dictionary = {}
	for ss_v: Variant in sidecar_surfs:
		var ss: Dictionary = ss_v as Dictionary
		sidecar_by_path[str(ss.get("node_path", ""))] = ss
	var sc_riv: Dictionary = sidecar_by_path.get("ReplayParityStage/CopperRunChannel", {}) as Dictionary
	_check(str(sc_riv.get("shader_path", "")) == RIVER_SURFACE_SHADER_PATH and str(sc_riv.get("uniform_hash", "")).length() == 64 and bool(sc_riv.get("is_water_surface", false)),
		"Sidecar JSON records shader_path + uniform_hash + is_water_surface for CopperRunChannel", str(sc_riv))
	var sc_fake: Dictionary = sidecar_by_path.get("ReplayParityStage/Water_HarborBasin", {}) as Dictionary
	_check(str(sc_fake.get("shader_path", "")) == "" and str(sc_fake.get("uniform_hash", "")).length() == 64 and (not bool(sc_fake.get("is_water_surface", true))),
		"Sidecar JSON rejects fake PBR Water_HarborBasin while emitting uniform_hash", str(sc_fake))

	# Verify uniform_hash sensitivity & determinism
	var fid_a: Dictionary = Exporter.inspect_material_fidelity(bay_mat, bay_mi, bay_mi.mesh, 0, "ReplayParityStage/BaySheet")
	var hash_a: String = str(fid_a.get("uniform_hash", ""))
	var orig_amp: Variant = bay_mat.get_shader_parameter("wave_amplitude_m")
	bay_mat.set_shader_parameter("wave_amplitude_m", 0.1234)
	var fid_b: Dictionary = Exporter.inspect_material_fidelity(bay_mat, bay_mi, bay_mi.mesh, 0, "ReplayParityStage/BaySheet")
	var hash_b: String = str(fid_b.get("uniform_hash", ""))
	bay_mat.set_shader_parameter("wave_amplitude_m", orig_amp)
	var fid_c: Dictionary = Exporter.inspect_material_fidelity(bay_mat, bay_mi, bay_mi.mesh, 0, "ReplayParityStage/BaySheet")
	var hash_c: String = str(fid_c.get("uniform_hash", ""))
	_check(hash_a != hash_b, "uniform_hash mutates when shader uniform changes", "%s vs %s" % [hash_a.left(12), hash_b.left(12)])
	_check(hash_a == hash_c, "uniform_hash is deterministic when uniform restored", "%s vs %s" % [hash_a.left(12), hash_c.left(12)])

	stage.get_parent().remove_child(stage)
	stage.free()
	await process_frame


func _test_3_round4_cpu_build_parity_and_strict_water(tmp_dir: String) -> void:
	var godot_dir: String = ProjectSettings.globalize_path("res://").trim_suffix("/")
	var repo_root: String = godot_dir.get_base_dir()
	var cpp_path: String = repo_root.path_join("scripts/engineering/lib/round4-cpu.cpp")
	var exe_path: String = tmp_dir.path_join("round4-cpu-parity-test")

	# 1. Compile round4-cpu.cpp with strict warnings-as-errors
	var compile_out: Array = []
	var compile_rc: int = OS.execute("c++", [
		"-std=c++17", "-O3", "-DNDEBUG", "-Wall", "-Wextra", "-Werror", "-pthread",
		cpp_path, "-o", exe_path,
	], compile_out, true)
	_check(compile_rc == 0, "round4-cpu.cpp compiles cleanly (-Wall -Wextra -Werror)", "\n".join(compile_out))
	if compile_rc != 0:
		return

	# 2. Run 10,000-point WaterTriGrid CSR vs brute-force parity + Nyquist wave self-test
	var st_out: Array = []
	var st_rc: int = OS.execute(exe_path, ["--self-test"], st_out, true)
	var st_txt: String = "\n".join(st_out)
	_check(st_rc == 0, "round4-cpu --self-test exited 0", st_txt)
	_check(st_txt.contains("WATER_TRI_GRID_PARITY_OK points=10000") and st_txt.contains("mismatches=0"),
		"10k-point WaterTriGrid CSR vs brute-force parity verified (0 mismatches)", st_txt)
	_check(st_txt.contains("NYQUIST_WAVES_OK"), "Nyquist pixel-footprint wave roughness & swell parity verified", st_txt)

	# 3. Verify --strict-water CLI flag: reject missing-UV2 water (exit 19) and accept valid-UV2 water (exit 0)
	var tex_path: String = tmp_dir.path_join("tiny_kits.bin")
	_write_minimal_texpack(tex_path)
	var tri_missing_path: String = tmp_dir.path_join("water_missing_uv2.tri")
	var tri_valid_path: String = tmp_dir.path_join("water_valid_uv2.tri")
	_write_single_water_tri(tri_missing_path, false)
	_write_single_water_tri(tri_valid_path, true)

	var stdin_cfg: String = _build_minimal_v5_stdin_cfg()
	var cfg_path: String = tmp_dir.path_join("v5_stdin.txt")
	var cf := FileAccess.open(cfg_path, FileAccess.WRITE)
	cf.store_string(stdin_cfg)
	cf.close()

	var q := func(p: String) -> String:
		return "'" + p.replace("'", "'\\''") + "'"
	var miss_out: Array = []
	var miss_prefix: String = tmp_dir.path_join("out_miss")
	var miss_rc: int = OS.execute("sh", [
		"-c",
		"%s --v5 %s %s %s --strict-water < %s" % [q.call(exe_path), q.call(tri_missing_path), q.call(tex_path), q.call(miss_prefix), q.call(cfg_path)],
	], miss_out, true)
	var miss_txt: String = "\n".join(miss_out)
	_check(miss_rc != 0 and miss_txt.contains("water_missing_shore="),
		"--strict-water exits non-zero when shaded water lacks UV2 shoreline data", "rc=%d out=%s" % [miss_rc, miss_txt])

	var ok_out: Array = []
	var ok_prefix: String = tmp_dir.path_join("out_ok")
	var ok_rc: int = OS.execute("sh", [
		"-c",
		"%s --v5 %s %s %s --strict-water < %s" % [q.call(exe_path), q.call(tri_valid_path), q.call(tex_path), q.call(ok_prefix), q.call(cfg_path)],
	], ok_out, true)
	var ok_txt: String = "\n".join(ok_out)
	_check(ok_rc == 0 and not ok_txt.contains("water_missing_shore="),
		"--strict-water exits 0 when shaded water carries valid UV2 shoreline data", "rc=%d out=%s" % [ok_rc, ok_txt])


static func _make_quad_mesh(size_m: float, with_uv2: bool) -> ArrayMesh:
	var h: float = size_m * 0.5
	var verts := PackedVector3Array([
		Vector3(-h, 0.0, -h),
		Vector3(h, 0.0, -h),
		Vector3(h, 0.0, h),
		Vector3(-h, 0.0, h),
	])
	var norms := PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP])
	var uvs := PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
	var cols := PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE, Color.WHITE])
	var idx := PackedInt32Array([0, 1, 2, 0, 2, 3])
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = verts
	arrays[Mesh.ARRAY_NORMAL] = norms
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	if with_uv2:
		arrays[Mesh.ARRAY_TEX_UV2] = PackedVector2Array([
			Vector2(1.2, 0.5), Vector2(2.4, 1.5), Vector2(2.6, 2.5), Vector2(1.4, 1.0),
		])
	arrays[Mesh.ARRAY_COLOR] = cols
	arrays[Mesh.ARRAY_INDEX] = idx
	var am := ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return am


static func _write_minimal_texpack(path_str: String) -> void:
	# V5TXPK01 header: 8B magic + 6*u32 (layer_count=1, mip_count=1, base_res=2, channels=3, r0=0, r1=0)
	# + 2*u32 mip dims (2, 2) + 3 channels * 2*2*4 bytes = 48 bytes pixels
	var buf := StreamPeerBuffer.new()
	buf.big_endian = false
	buf.put_data("V5TXPK01".to_ascii_buffer())
	buf.put_u32(1) # layer_count
	buf.put_u32(1) # mip_count
	buf.put_u32(2) # base_res
	buf.put_u32(3) # channels
	buf.put_u32(0)
	buf.put_u32(0)
	buf.put_u32(2) # mip_w[0]
	buf.put_u32(2) # mip_h[0]
	for _c: int in range(3):
		for _p: int in range(4):
			buf.put_u8(128)
			buf.put_u8(128)
			buf.put_u8(255)
			buf.put_u8(255)
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	fh.store_buffer(buf.data_array)
	fh.close()


static func _write_single_water_tri(path_str: String, with_uv2: bool) -> void:
	# V5Triangle = 3 * V5Vertex (104 bytes each = 312B) + 56B tail = 368 bytes
	var buf := StreamPeerBuffer.new()
	buf.big_endian = false
	var pts: Array[Vector3] = [
		Vector3(-6.0, 0.0, -6.0),
		Vector3(6.0, 0.0, -6.0),
		Vector3(0.0, 0.0, 6.0),
	]
	for i: int in range(3):
		var p: Vector3 = pts[i]
		buf.put_float(p.x); buf.put_float(p.y); buf.put_float(p.z) # p[3]
		buf.put_float(0.0); buf.put_float(1.0); buf.put_float(0.0) # n[3]
		buf.put_float(0.0); buf.put_float(0.0)                     # uv[2]
		if with_uv2:
			buf.put_float(2.4); buf.put_float(3.5)                 # uv2[2] valid shoreline depth/sdf
		else:
			buf.put_float(0.0); buf.put_float(0.0)                 # uv2[2] missing
		for _c0: int in range(4): buf.put_float(0.0)               # c0[4]
		for _c1: int in range(4): buf.put_float(0.0)               # c1[4]
		for _c2: int in range(4): buf.put_float(0.0)               # c2[4]
		buf.put_float(0.1); buf.put_float(0.3); buf.put_float(0.4); buf.put_float(1.0) # col4[4]
	buf.put_float(0.0)   # emission
	buf.put_float(0.1)   # base_roughness
	buf.put_float(0.0)   # base_metallic
	buf.put_float(1.0)   # base_ao
	buf.put_u32(1)       # category == 1 (water)
	buf.put_u32(0)       # mat_flags
	buf.put_u32(0)       # binding_idx
	buf.put_u32(42)      # owner_num_id
	buf.put_32(-1)       # flat_zone_id
	buf.put_32(0)        # flat_grade_id
	buf.put_32(-1)       # flat_kit_pri
	buf.put_32(-1)       # flat_kit_sec
	buf.put_u32(0)       # surface_src
	buf.put_u32(0)       # reserved
	var fh := FileAccess.open(path_str, FileAccess.WRITE)
	fh.store_buffer(buf.data_array)
	fh.close()


static func _build_minimal_v5_stdin_cfg() -> String:
	var tokens: Array = [
		32, 32, 1,                             # W, H, aov_mask (beauty only)
		0.0, 6.0, 6.0,                         # eye
		0.0, -0.7071, -0.7071,                 # fwd
		0.0, 1.0, 0.0,                         # up
		60.0, 0.1, 200.0,                      # fov, nearZ, farZ
		0.4, 0.8, 0.4,                         # sun_dir
		1.0, 0.96, 0.9, 1.2, 0.53, 0, 200.0,   # sun_col, energy, ang, shadow_flag=0, max_dist
		0.3, 0.55, 0.85,                       # sky_top
		0.7, 0.82, 0.92,                       # sky_hor
		0.3, 0.32, 0.28,                       # gnd_hor
		0.5, 0.55, 0.6,                        # amb_col
		0.65, 0.72, 1.0, 0,                    # amb_energy, sky_contrib, daylight, night_flag
		0.0, 0.0, 0.0, 0.0,                    # wetness, rain, snow, puddle
		4.0, 1.0, 1.0,                         # tile_m, blend_strength, normal_strength
		36.0, 48.0, 0.70,                      # lod_start, lod_end, triplanar_ny
		0.0, 0.0, 0,                           # plaza_center, plaza_world_flag
		1.0, 18.0, 0.88,                       # plaza radial/apron/blend
		0, 0.0, 320.0, 180.0,                  # aerial_flag, beta0, scale_h, near_start
		0.6, 0.74, 0.88,                       # air_srgb
		0.8, 0.86, 0.92,                       # insc_srgb
		1.0, 6.0, 1.0, 1.0,                    # exposure, white, contrast, saturation
		0.0, 0.0, 0.0,                         # tile_size, ox, oz
		0,                                     # res_count
		0,                                     # light_count
	]
	var parts: PackedStringArray = PackedStringArray()
	for t: Variant in tokens:
		parts.append(str(t))
	return " ".join(parts) + "\n"


static func _rm_dir_recursive(dir_path: String) -> void:
	if not DirAccess.dir_exists_absolute(dir_path):
		return
	var da := DirAccess.open(dir_path)
	if da == null:
		return
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if fname != "." and fname != "..":
			var full: String = dir_path.path_join(fname)
			if da.current_is_dir():
				_rm_dir_recursive(full)
			else:
				DirAccess.remove_absolute(full)
		fname = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(dir_path)


static func _noop_padding_line_a() -> int:
	return 1


static func _noop_padding_line_b() -> int:
	return 2


static func _noop_padding_line_c() -> int:
	return 3


static func _noop_padding_line_d() -> int:
	return 4


# Isolated negative-test fixture factory (verifies exporter rejects non-shader PBR materials).
static func _make_plain_pbr_fixture_material() -> Material:
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.18, 0.42, 0.56, 1.0)
	mat.roughness = 0.25
	mat.metallic = 0.0
	return mat
