extends SceneTree

## Headless Contract Test — WP-A1 Ground Spine & Riser Craft
## Verifies:
##  1. SeedGroundMaterial singleton (`shared()`, `street()`, `release()`) with single
##     shared SeedSurfaceArrayLoader decode, config-driven uniforms, and mount -> unmount
##     -> release -> remount lifecycle (`orphan_delta == 0`, `root_delta == 0`).
##  2. TerrainMeshUploader.build_ground_arrays() & upload_ground_arrays():
##     - 2D greedy coplanar top-quad merging (flat uniform -> 1 quad; two-kit -> 2 quads)
##     - 1D merged vertical risers + config riser kits (Kit 1/14 natural, Kit 6/12 retaining)
##     - pre_quantized=false across config LOD rings with |visual_y - raw_y| <= step_m/2 + 0.01
##     - pre_quantized=true preserves exact non-step-aligned Rust heights (zero double-quantize)
##     - Masking + perimeter skirt emission
##     - Pure worker-thread execution via WorkerThreadPool + main-thread ArrayMesh upload
##  3. Rust Relief V5/V6 fast path (`build_relief_array_mesh`) & frozen wrappers intact.
##  4. Ground shaders compile cleanly with config-driven riser thresholds, global pri_k==7
##     retaining masonry, natural root-loam/strata risers, and 18/29/48m macro sweep.

const GroundMaterialScript = preload("res://scripts/seed_ground_material.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const TerrainMeshUploaderScript = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const WorldgenConfigScript = preload("res://scripts/seed_worldgen_config.gd")

var _checks_passed: int = 0
var _checks_failed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _ok(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_checks_failed += 1
		_failures.append(msg)
		push_error("FAIL: %s" % msg)


func _approx(a: float, b: float, eps: float = 0.001) -> bool:
	return absf(a - b) <= eps


func _extract_uniform_names(shader: Shader) -> Dictionary:
	var names: Dictionary = {}
	if shader == null:
		return names
	for u: Variant in shader.get_shader_uniform_list(true):
		if u is Dictionary:
			names[str((u as Dictionary).get("name", ""))] = true
	return names


func _test_singleton_and_lifecycle() -> void:
	GroundMaterialScript.release()
	SurfaceArrayLoaderScript.reset_shared_decode_count()
	_ok(not SurfaceArrayLoaderScript.has_shared_strict(), "release() clears shared SeedSurfaceArrayLoader")

	var t0_us: int = Time.get_ticks_usec()
	var mat_a: ShaderMaterial = GroundMaterialScript.shared()
	var t1_us: int = Time.get_ticks_usec()
	var mat_b: ShaderMaterial = GroundMaterialScript.shared()
	var street_a: ShaderMaterial = GroundMaterialScript.street()
	var street_b: ShaderMaterial = GroundMaterialScript.street()

	_ok(mat_a != null and mat_a is ShaderMaterial, "SeedGroundMaterial.shared() returns ShaderMaterial")
	_ok(mat_a == mat_b, "SeedGroundMaterial.shared() returns exact singleton instance")
	_ok(street_a != null and street_a is ShaderMaterial, "SeedGroundMaterial.street() returns ShaderMaterial")
	_ok(street_a == street_b, "SeedGroundMaterial.street() returns exact singleton instance")
	_ok(mat_a != street_a, "shared() terrain and street() cobble are distinct ShaderMaterials")
	_ok(
		str(mat_a.shader.resource_path).ends_with("seed_terrain_triplanar_pbr.gdshader"),
		"shared() uses seed_terrain_triplanar_pbr.gdshader"
	)
	_ok(
		str(street_a.shader.resource_path).ends_with("capital_cobble_relief.gdshader"),
		"street() uses capital_cobble_relief.gdshader"
	)

	var decode_count: int = SurfaceArrayLoaderScript.get_shared_decode_count()
	_ok(decode_count == 1, "shared() + street() decode 24-layer PNG arrays exactly once (got %d)" % decode_count)
	_ok(str(mat_a.get_meta("material_source", "")) == "real_array", "shared() binds strict real_array")
	_ok(str(street_a.get_meta("material_source", "")) == "real_array", "street() binds strict real_array")

	var terrain_albedo: Variant = mat_a.get_shader_parameter("surface_albedo_arr")
	var street_albedo: Variant = street_a.get_shader_parameter("surface_albedo_arr")
	_ok(terrain_albedo is Texture2DArray, "shared() surface_albedo_arr is Texture2DArray")
	_ok(terrain_albedo == street_albedo, "shared() and street() reuse identical Texture2DArray instance")
	if terrain_albedo is Texture2DArray:
		_ok((terrain_albedo as Texture2DArray).get_layers() == 24, "surface_albedo_arr has 24 layers")

	var ground_cfg: Dictionary = WorldgenConfigScript.get_section("ground")
	var exp_riser_thr: float = float(ground_cfg.get("riser_normal_y_threshold", 0.55))
	var exp_waves: Array = ground_cfg.get("macro_sweep_wavelengths_m", [18.0, 29.0, 48.0]) as Array
	var exp_wave_vec := Vector3(float(exp_waves[0]), float(exp_waves[1]), float(exp_waves[2]))
	for label: String in ["shared", "street"]:
		var m: ShaderMaterial = mat_a if label == "shared" else street_a
		_ok(bool(m.get_shader_parameter("use_surface_array")), "%s enables use_surface_array" % label)
		_ok(int(m.get_shader_parameter("material_layout_version")) == 2, "%s sets material_layout_version=2" % label)
		_ok(
			_approx(float(m.get_shader_parameter("ground_riser_normal_y_threshold")), exp_riser_thr, 0.0005),
			"%s binds config ground_riser_normal_y_threshold" % label
		)
		var got_waves: Vector3 = m.get_shader_parameter("ground_macro_sweep_wavelengths_m") as Vector3
		_ok(
			got_waves.distance_to(exp_wave_vec) < 0.001,
			"%s binds config ground_macro_sweep_wavelengths_m=%s" % [label, str(got_waves)]
		)
		_ok(int(m.get_shader_parameter("ground_riser_root_loam_kit")) == 14, "%s root_loam_kit == 14" % label)
		_ok(int(m.get_shader_parameter("ground_riser_strata_kit")) == 1, "%s strata_kit == 1" % label)
		_ok(int(m.get_shader_parameter("ground_retaining_masonry_pri_kit")) == 6, "%s retaining pri == 6" % label)
		_ok(int(m.get_shader_parameter("ground_retaining_masonry_sec_kit")) == 12, "%s retaining sec == 12" % label)
		_ok(int(m.get_shader_parameter("ground_retaining_masonry_trigger_kit")) == 7, "%s retaining trigger == 7" % label)

	var decode_ms: float = float(t1_us - t0_us) / 1000.0
	print("INFO: SeedGroundMaterial first strict load = %.1f ms (decodes=%d)" % [decode_ms, decode_count])

	# Mount -> unmount -> release -> remount -> unmount -> release lifecycle check
	var root_before: int = root.get_child_count()
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	for cycle: int in range(2):
		var m_terrain: ShaderMaterial = GroundMaterialScript.shared()
		var m_street: ShaderMaterial = GroundMaterialScript.street()
		var host := Node3D.new()
		host.name = "GroundLifecycleCycle_%d" % cycle
		root.add_child(host)

		var mi1 := MeshInstance3D.new()
		mi1.mesh = BoxMesh.new()
		mi1.material_override = m_terrain
		host.add_child(mi1)

		var mi2 := MeshInstance3D.new()
		mi2.mesh = BoxMesh.new()
		mi2.material_override = m_street
		host.add_child(mi2)

		root.remove_child(host)
		host.free()
		m_terrain = null
		m_street = null
		GroundMaterialScript.release()
		_ok(not SurfaceArrayLoaderScript.has_shared_strict(), "cycle %d release() drops shared loader" % cycle)

	var root_after: int = root.get_child_count()
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_ok(root_after == root_before, "lifecycle mount/unmount root_delta == 0 (%d -> %d)" % [root_before, root_after])
	_ok(
		orphans_after == orphans_before,
		"lifecycle mount/unmount/release orphan_delta == 0 (%d -> %d)" % [orphans_before, orphans_after]
	)


func _test_greedy_merging_and_v2_layout() -> void:
	# 1. Flat 16x16 uniform grid with skirt=0 -> exact 1 coplanar quad (4 verts, 2 tris)
	var nx: int = 16
	var nz: int = 16
	var flat_h := PackedFloat32Array()
	flat_h.resize(nx * nz)
	flat_h.fill(10.0)
	var flat_kits := PackedByteArray()
	flat_kits.resize(nx * nz)
	flat_kits.fill(0)

	var flat_arr: Array = TerrainMeshUploaderScript.build_ground_arrays({
		"heights": flat_h,
		"kits": flat_kits,
		"nx": nx,
		"nz": nz,
		"cell_m": 1.0,
		"origin": Vector2(4.0, -8.0),
		"step_m": 0.5,
		"pre_quantized": false,
		"skirt_m": 0.0,
	})
	var f_verts: PackedVector3Array = flat_arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var f_norms: PackedVector3Array = flat_arr[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var f_uv2: PackedVector2Array = flat_arr[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
	var f_c0: PackedFloat32Array = flat_arr[Mesh.ARRAY_CUSTOM0] as PackedFloat32Array
	var f_c1: PackedFloat32Array = flat_arr[Mesh.ARRAY_CUSTOM1] as PackedFloat32Array
	var f_c2: PackedFloat32Array = flat_arr[Mesh.ARRAY_CUSTOM2] as PackedFloat32Array
	var f_idx: PackedInt32Array = flat_arr[Mesh.ARRAY_INDEX] as PackedInt32Array

	_ok(f_verts.size() == 4, "flat 16x16 greedy merges to 1 quad / 4 verts (got %d)" % f_verts.size())
	_ok(f_idx.size() == 6, "flat 16x16 greedy merges to 2 tris / 6 indices (got %d)" % f_idx.size())
	_ok(f_uv2.size() == 4, "V2 emits UV2 for all vertices")
	_ok(f_c0.size() == 16 and f_c1.size() == 16 and f_c2.size() == 16, "V2 emits RGBA_FLOAT CUSTOM0/1/2")
	_ok(f_norms.size() == 4 and f_norms[0].is_equal_approx(Vector3.UP), "flat top quad normal is UP")
	_ok(_approx(f_c2[3], 1.0, 0.001), "V2 CUSTOM2.w carries grade_id >= 1.0")

	# 2. Two-kit flat 16x16 grid (left half kit 0, right half kit 7, skirt=0) -> 2 quads
	var split_kits := PackedByteArray()
	split_kits.resize(nx * nz)
	for iz: int in range(nz):
		for ix: int in range(nx):
			split_kits[iz * nx + ix] = 0 if ix < 8 else 7
	var split_arr: Array = TerrainMeshUploaderScript.build_ground_arrays({
		"heights": flat_h,
		"kits": split_kits,
		"nx": nx,
		"nz": nz,
		"cell_m": 1.0,
		"origin": Vector2.ZERO,
		"step_m": 0.5,
		"skirt_m": 0.0,
	})
	var s_verts: PackedVector3Array = split_arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var s_uv2: PackedVector2Array = split_arr[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
	_ok(s_verts.size() == 8, "two-kit flat 16x16 greedy merges to 2 quads / 8 verts (got %d)" % s_verts.size())
	var seen_k0: bool = false
	var seen_k7: bool = false
	for u: Vector2 in s_uv2:
		if int(round(u.x)) == 0:
			seen_k0 = true
		elif int(round(u.x)) == 7:
			seen_k7 = true
	_ok(seen_k0 and seen_k7, "two-kit greedy quads preserve both kit 0 and kit 7 in UV2")

	# 3. Masking + perimeter skirt test
	var mask := PackedByteArray()
	mask.resize(9)
	mask.fill(1)
	mask[4] = 0 # center hole in 3x3 grid
	var m_h := PackedFloat32Array()
	m_h.resize(9)
	m_h.fill(5.0)
	var m_arr: Array = TerrainMeshUploaderScript.build_ground_arrays({
		"heights": m_h,
		"mask": mask,
		"nx": 3,
		"nz": 3,
		"cell_m": 1.0,
		"origin": Vector2.ZERO,
		"step_m": 0.5,
		"skirt_m": 1.5,
	})
	var m_verts: PackedVector3Array = m_arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var m_norms: PackedVector3Array = m_arr[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var m_tops: int = 0
	var m_skirts: int = 0
	var skirt_height_ok: bool = true
	for qi: int in range(m_verts.size() / 4):
		if m_norms[qi * 4].y > 0.5:
			m_tops += 1
		else:
			m_skirts += 1
			var dy: float = absf(m_verts[qi * 4].y - m_verts[qi * 4 + 2].y)
			if not _approx(dy, 1.5, 0.001):
				skirt_height_ok = false
	_ok(m_tops == 4, "3x3 masked ring greedy merges to 4 top quads (got %d)" % m_tops)
	_ok(m_skirts == 8, "3x3 masked ring emits 4 outer + 4 inner merged skirt quads (got %d)" % m_skirts)
	_ok(skirt_height_ok, "skirt vertical drop equals requested skirt_m=1.5m")


func _test_lod_quantization_collider_divergence_and_risers() -> void:
	# Verify config-driven LOD step resolution
	_ok(_approx(TerrainMeshUploaderScript.resolve_lod_step_m("walk_corridor"), 0.25), "LOD walk_corridor == 0.25m")
	_ok(_approx(TerrainMeshUploaderScript.resolve_lod_step_m("near"), 0.50), "LOD near == 0.50m")
	_ok(_approx(TerrainMeshUploaderScript.resolve_lod_step_m("mid"), 1.00), "LOD mid == 1.00m")
	_ok(_approx(TerrainMeshUploaderScript.resolve_lod_step_m("far"), 2.00), "LOD far == 2.00m")

	# Sloped grid across every LOD ring: check |visual_y - raw_y| <= step_m / 2 + 0.01 & risers
	var nx: int = 24
	var nz: int = 16
	var cell_m: float = 1.0
	var origin := Vector2(-12.0, -8.0)
	var raw_h := PackedFloat32Array()
	raw_h.resize(nx * nz)
	var kits := PackedByteArray()
	kits.resize(nx * nz)
	for iz: int in range(nz):
		for ix: int in range(nx):
			var wx: float = origin.x + (float(ix) + 0.5) * cell_m
			var wz: float = origin.y + (float(iz) + 0.5) * cell_m
			raw_h[iz * nx + ix] = 4.0 + float(ix) * 0.23 + sin(wz * 0.25) * 0.65
			kits[iz * nx + ix] = 0 if iz < 8 else 7

	for ring: String in ["walk_corridor", "near", "mid", "far"]:
		var step_m: float = TerrainMeshUploaderScript.resolve_lod_step_m(ring)
		var arr: Array = TerrainMeshUploaderScript.build_ground_arrays({
			"heights": raw_h,
			"kits": kits,
			"nx": nx,
			"nz": nz,
			"cell_m": cell_m,
			"origin": origin,
			"lod_ring": ring,
			"pre_quantized": false,
			"skirt_m": 0.0,
		})
		var verts: PackedVector3Array = arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var norms: PackedVector3Array = arr[Mesh.ARRAY_NORMAL] as PackedVector3Array
		var uv2s: PackedVector2Array = arr[Mesh.ARRAY_TEX_UV2] as PackedVector2Array
		var max_div: float = 0.0
		var top_quads: int = 0
		var riser_quads: int = 0
		var saw_natural_riser: bool = false
		var saw_retaining_riser: bool = false

		for qi: int in range(verts.size() / 4):
			var n: Vector3 = norms[qi * 4]
			if n.y > 0.5:
				top_quads += 1
				var x0: float = verts[qi * 4].x
				var x1: float = verts[qi * 4 + 1].x
				var z0: float = verts[qi * 4].z
				var z1: float = verts[qi * 4 + 2].z
				var vis_y: float = verts[qi * 4].y
				var ix0: int = clampi(int(round((x0 - origin.x) / cell_m)), 0, nx - 1)
				var ix1: int = clampi(int(round((x1 - origin.x) / cell_m)), 1, nx)
				var iz0: int = clampi(int(round((z0 - origin.y) / cell_m)), 0, nz - 1)
				var iz1: int = clampi(int(round((z1 - origin.y) / cell_m)), 1, nz)
				for cz: int in range(iz0, iz1):
					for cx: int in range(ix0, ix1):
						var div: float = absf(vis_y - raw_h[cz * nx + cx])
						if div > max_div:
							max_div = div
			else:
				riser_quads += 1
				var r_pri: int = int(round(uv2s[qi * 4].x))
				var r_sec: int = int(round(uv2s[qi * 4].y))
				if r_pri == 1 and r_sec == 14:
					saw_natural_riser = true
				elif r_pri == 6 and r_sec == 12:
					saw_retaining_riser = true

		var bound: float = step_m * 0.5 + 0.01
		_ok(
			max_div <= bound,
			"ring=%s max |visual - collider| %.4f <= %.4f" % [ring, max_div, bound]
		)
		_ok(top_quads > 0 and top_quads < nx * nz, "ring=%s greedy merges top quads (%d < %d)" % [ring, top_quads, nx * nz])
		_ok(riser_quads > 0, "ring=%s emits vertical riser quads (got %d)" % [ring, riser_quads])
		_ok(saw_natural_riser, "ring=%s natural risers use strata/root-loam kits (1/14)" % ring)
		_ok(saw_retaining_riser, "ring=%s pri_k==7 risers use retaining masonry kits (6/12)" % ring)

	# 4. pre_quantized=true must NEVER double-quantize non-step-aligned heights!
	var pq_nx: int = 8
	var pq_nz: int = 8
	var pq_h := PackedFloat32Array()
	pq_h.resize(pq_nx * pq_nz)
	for iz: int in range(pq_nz):
		for ix: int in range(pq_nx):
			pq_h[iz * pq_nx + ix] = 10.13 if ix < 4 else 12.67
	var pq_arr: Array = TerrainMeshUploaderScript.build_ground_arrays({
		"heights": pq_h,
		"nx": pq_nx,
		"nz": pq_nz,
		"cell_m": 0.5,
		"origin": Vector2.ZERO,
		"step_m": 0.5,
		"pre_quantized": true,
		"skirt_m": 0.0,
	})
	var pq_verts: PackedVector3Array = pq_arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
	var pq_norms: PackedVector3Array = pq_arr[Mesh.ARRAY_NORMAL] as PackedVector3Array
	var pq_tops: int = 0
	var pq_risers: int = 0
	var exact_low: bool = false
	var exact_high: bool = false
	var riser_span_ok: bool = false
	for qi: int in range(pq_verts.size() / 4):
		var n: Vector3 = pq_norms[qi * 4]
		if n.y > 0.5:
			pq_tops += 1
			var yv: float = pq_verts[qi * 4].y
			if _approx(yv, 10.13, 0.0001):
				exact_low = true
			elif _approx(yv, 12.67, 0.0001):
				exact_high = true
			else:
				_ok(false, "pre_quantized=true altered height to %.5f" % yv)
		else:
			pq_risers += 1
			var y_hi: float = pq_verts[qi * 4].y
			var y_lo: float = pq_verts[qi * 4 + 2].y
			if _approx(y_hi, 12.67, 0.0001) and _approx(y_lo, 10.13, 0.0001):
				riser_span_ok = true
	_ok(pq_tops == 2, "pre_quantized=true two-shelf grid merges to 2 top quads (got %d)" % pq_tops)
	_ok(pq_risers == 1, "pre_quantized=true step edge merges to 1 vertical riser quad (got %d)" % pq_risers)
	_ok(exact_low and exact_high, "pre_quantized=true preserves exact 10.13m and 12.67m heights")
	_ok(riser_span_ok, "pre_quantized=true riser bridges exact 12.67m -> 10.13m")


func _test_worker_thread_and_upload_and_fast_path() -> void:
	# Execute build_ground_arrays strictly inside WorkerThreadPool
	var nx: int = 12
	var nz: int = 12
	var h := PackedFloat32Array()
	h.resize(nx * nz)
	for iz: int in range(nz):
		for ix: int in range(nx):
			h[iz * nx + ix] = 2.0 + float(ix / 3) * 0.5
	var req: Dictionary = {
		"heights": h,
		"nx": nx,
		"nz": nz,
		"cell_m": 0.5,
		"origin": Vector2(10.0, 20.0),
		"step_m": 0.25,
		"pre_quantized": false,
		"skirt_m": 1.0,
		"ground_config": WorldgenConfigScript.get_section("ground"),
	}
	var out_box: Array = [[]]
	var task_id: int = WorkerThreadPool.add_task(func() -> void:
		out_box[0] = TerrainMeshUploaderScript.build_ground_arrays(req)
	)
	WorkerThreadPool.wait_for_task_completion(task_id)

	var worker_arrays: Array = out_box[0] as Array
	_ok(worker_arrays.size() == Mesh.ARRAY_MAX, "worker build_ground_arrays returned full ARRAY_MAX")
	var mat: ShaderMaterial = GroundMaterialScript.shared()
	var uploaded: ArrayMesh = TerrainMeshUploaderScript.upload_ground_arrays(worker_arrays, mat)
	_ok(uploaded != null and uploaded.get_surface_count() == 1, "upload_ground_arrays creates 1-surface ArrayMesh")
	if uploaded != null and uploaded.get_surface_count() == 1:
		var fmt: int = uploaded.surface_get_format(0)
		_ok((fmt & Mesh.ARRAY_FORMAT_TEX_UV2) != 0, "uploaded V2 mesh has ARRAY_FORMAT_TEX_UV2")
		_ok((fmt & Mesh.ARRAY_FORMAT_CUSTOM0) != 0, "uploaded V2 mesh has ARRAY_FORMAT_CUSTOM0")
		_ok((fmt & Mesh.ARRAY_FORMAT_CUSTOM1) != 0, "uploaded V2 mesh has ARRAY_FORMAT_CUSTOM1")
		_ok((fmt & Mesh.ARRAY_FORMAT_CUSTOM2) != 0, "uploaded V2 mesh has ARRAY_FORMAT_CUSTOM2")
		_ok(uploaded.surface_get_material(0) == mat, "uploaded mesh binds SeedGroundMaterial.shared()")

	# Verify Rust Relief V5/V6 fast path (build_relief_array_mesh) remains untouched & zero re-mesh
	var v1_pkt: Dictionary = {
		"positions": PackedVector3Array([
			Vector3(0, 1, 0), Vector3(1, 1, 0), Vector3(1, 1, 1), Vector3(0, 1, 1)
		]),
		"normals": PackedVector3Array([Vector3.UP, Vector3.UP, Vector3.UP, Vector3.UP]),
		"uvs": PackedVector2Array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)]),
		"colors": PackedColorArray([Color(1, 1, 1, 0.9), Color(1, 1, 1, 0.9), Color(1, 1, 1, 0.9), Color(1, 1, 1, 0.9)]),
		"custom0": PackedFloat32Array([
			0.1, 0.0, 0.0, 0.6,
			0.1, 0.0, 0.0, 0.6,
			0.1, 0.0, 0.0, 0.6,
			0.1, 0.0, 0.0, 0.6,
		]),
		"custom1": PackedFloat32Array([
			1.0, 0.0, 0.0, 0.0,
			1.0, 0.0, 0.0, 0.0,
			1.0, 0.0, 0.0, 0.0,
			1.0, 0.0, 0.0, 0.0,
		]),
		"indices": PackedInt32Array([0, 1, 2, 0, 2, 3]),
	}
	var relief_res: Dictionary = TerrainMeshUploaderScript.build_relief_array_mesh(v1_pkt, mat)
	var relief_mesh: ArrayMesh = relief_res.get("mesh", null) as ArrayMesh
	_ok(relief_mesh != null and relief_mesh.get_surface_count() == 1, "build_relief_array_mesh preserves Rust V1 fast path")
	_ok(int(relief_res.get("vertex_count", 0)) == 4, "build_relief_array_mesh preserves exact Rust vertex_count")
	_ok(int(relief_res.get("triangle_count", 0)) == 2, "build_relief_array_mesh preserves exact Rust triangle_count")

	# Frozen wrappers remain functional
	var v2_wrap: Dictionary = TerrainMeshUploaderScript.build_stepped_voxel_v2_terrain_mesh(
		Vector2.ZERO,
		4.0,
		1.0,
		func(wx: float, _wz: float) -> Dictionary:
			return {"height_m": 2.0 + wx * 0.4},
		{"height_quantum_m": 0.25}
	)
	_ok(bool(v2_wrap.get("ok", false)) and int(v2_wrap.get("riser_quad_count", 0)) > 0, "frozen build_stepped_voxel_v2_terrain_mesh wrapper intact")

	var stride: int = 18 # FALLBACK.CHUNK_CELLS (16) + 2
	var fb_heights := PackedFloat32Array()
	fb_heights.resize(stride * stride)
	fb_heights.fill(4.0)
	var fb_biomes := PackedByteArray()
	fb_biomes.resize(stride * stride)
	fb_biomes.fill(0)
	var fb_wrap: Dictionary = TerrainMeshUploaderScript.build_stepped_chunk_mesh_fallback(
		12345, 67890, fb_heights, fb_biomes, 0.0, 0.0
	)
	_ok(bool(fb_wrap.get("ok", false)) and int(fb_wrap.get("triangle_count", 0)) > 0, "frozen build_stepped_chunk_mesh_fallback intact")

	uploaded = null
	relief_mesh = null
	mat = null


func _test_shaders_riser_craft_and_macro_sweep() -> void:
	var terrain_shader: Shader = load("res://shaders/seed_terrain_triplanar_pbr.gdshader") as Shader
	var cobble_shader: Shader = load("res://shaders/capital_cobble_relief.gdshader") as Shader
	_ok(terrain_shader != null and terrain_shader.get_rid().is_valid(), "seed_terrain_triplanar_pbr.gdshader compiles cleanly")
	_ok(cobble_shader != null and cobble_shader.get_rid().is_valid(), "capital_cobble_relief.gdshader compiles cleanly")

	var required_uniforms: Array[String] = [
		"ground_riser_normal_y_threshold",
		"ground_macro_sweep_wavelengths_m",
		"ground_riser_root_loam_kit",
		"ground_riser_strata_kit",
		"ground_retaining_masonry_pri_kit",
		"ground_retaining_masonry_sec_kit",
		"ground_retaining_masonry_trigger_kit",
	]
	var terrain_u: Dictionary = _extract_uniform_names(terrain_shader)
	var cobble_u: Dictionary = _extract_uniform_names(cobble_shader)
	for uname: String in required_uniforms:
		_ok(terrain_u.has(uname), "terrain shader exposes uniform %s" % uname)
		_ok(cobble_u.has(uname), "cobble shader exposes uniform %s" % uname)

	var sa_inc: String = FileAccess.get_file_as_string("res://shaders/seed_surface_array.gdshaderinc")
	var v07_inc: String = FileAccess.get_file_as_string("res://shaders/seed_ground_material_v07.gdshaderinc")
	var terrain_src: String = FileAccess.get_file_as_string("res://shaders/seed_terrain_triplanar_pbr.gdshader")
	var cobble_src: String = FileAccess.get_file_as_string("res://shaders/capital_cobble_relief.gdshader")

	_ok(sa_inc.contains("ground_riser_normal_y_threshold"), "seed_surface_array.gdshaderinc uses ground_riser_normal_y_threshold")
	_ok(sa_inc.contains("ground_retaining_masonry_trigger_kit"), "seed_surface_array.gdshaderinc maps pri_k==7 globally")
	_ok(sa_inc.contains("ground_riser_strata_kit") and sa_inc.contains("ground_riser_root_loam_kit"), "seed_surface_array.gdshaderinc maps natural risers to strata/root-loam")
	_ok(not sa_inc.contains("bank_moss"), "seed_surface_array.gdshaderinc has no dark bank_moss riser stripes")
	_ok(v07_inc.contains("ground_macro_sweep_wavelengths_m"), "seed_ground_material_v07.gdshaderinc uses 18/29/48m macro sweep uniform")
	var macro_fn_idx: int = v07_inc.find("seed_gnd_eval_3freq_field(")
	_ok(macro_fn_idx >= 0, "seed_ground_material_v07.gdshaderinc defines seed_gnd_eval_3freq_field")
	if macro_fn_idx >= 0:
		var macro_tail: String = v07_inc.substr(macro_fn_idx)
		_ok(not macro_tail.contains("seed_gnd_fbm3("), "3-freq & meadow craft evaluators avoid seed_gnd_fbm3")
	var frag_idx: int = terrain_src.find("void fragment()")
	_ok(frag_idx >= 0 and not terrain_src.substr(frag_idx).contains("fbm3("), "seed_terrain_triplanar_pbr.gdshader fragment() avoids fbm3")
	_ok(not cobble_src.contains("fbm3("), "capital_cobble_relief.gdshader avoids fbm3")
	_ok(terrain_src.contains("seed_voxel_response.gdshaderinc"), "terrain shader keeps seed_voxel_response include")
	_ok(terrain_src.contains("seed_regional_material.gdshaderinc"), "terrain shader keeps seed_regional_material include")
	_ok(cobble_src.contains("seed_voxel_response.gdshaderinc"), "cobble shader keeps seed_voxel_response include")
	_ok(cobble_src.contains("seed_regional_material.gdshaderinc"), "cobble shader keeps seed_regional_material include")


func _init() -> void:
	var disp: String = DisplayServer.get_name().to_lower()
	_ok(disp == "headless", "running under headless DisplayServer (got %s)" % disp)

	var orphans_start: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_start: int = root.get_child_count()

	_test_singleton_and_lifecycle()
	_test_greedy_merging_and_v2_layout()
	_test_lod_quantization_collider_divergence_and_risers()
	_test_worker_thread_and_upload_and_fast_path()
	_test_shaders_riser_craft_and_macro_sweep()

	GroundMaterialScript.release()
	WorldgenConfigScript.release()

	var orphans_end: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var root_end: int = root.get_child_count()
	_ok(orphans_end - orphans_start == 0, "final orphan_delta == 0 (%d -> %d)" % [orphans_start, orphans_end])
	_ok(root_end - root_start == 0, "final root_delta == 0 (%d -> %d)" % [root_start, root_end])

	var status: String = "PASS" if _checks_failed == 0 else "FAIL"
	print(
		"%s: headless_spine_ground checks=%d failed=%d orphan_delta=%d"
		% [status, _checks_passed, _checks_failed, orphans_end - orphans_start]
	)
	if _checks_failed > 0:
		for f: String in _failures:
			print("  - %s" % f)
		quit(1)
	else:
		quit(0)
