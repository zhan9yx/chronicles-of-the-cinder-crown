extends SceneTree

## Live RenderingDevice verification harness for Seat 207B (M2 Wave 207).
## Supports `-- --case 207b`.
## - Compiles all 5 M2 compute shaders via RDShaderFile / shader_create_from_spirv.
## - Verifies 16B UBO/SSBO alignment and the frozen 48B Header + 64B*N reduction layout.
## - Dispatches an analytical hydrostatic tank (with one-shot injection and floor impulse).
## - Dispatches an over-dense + overspeed diagnostic probe verifying FLAG_DENSITY_OVERFLOW_SUBDIVIDE
##   and FLAG_VELOCITY_CFL_REJECT without silent clamping.
## - Frees all owned RIDs in reverse dependency order via RdLifetime and exits 0 cleanly.

const FLAG_OK: int = 0
const FLAG_DENSITY_OVERFLOW_SUBDIVIDE: int = 1 << 0
const FLAG_VELOCITY_CFL_REJECT: int = 1 << 1
const FLAG_CAPACITY_EXCEEDED: int = 1 << 2
const FLAG_NAN_REJECT: int = 1 << 3

const UBO_BYTES: int = 192
const PARTICLE_STRIDE_BYTES: int = 112
const TILE_DESC_BYTES: int = 64
const SPAWN_STRIDE_BYTES: int = 48
const COLLIDER_STRIDE_BYTES: int = 96
const BODY_ACCUM_STRIDE_BYTES: int = 64
const DIAG_BYTES: int = 32
const REDUCE_HEADER_BYTES: int = 48
const REDUCE_RECORD_STRIDE_BYTES: int = 64

const SHADER_PATHS: Dictionary = {
	"clear": "res://shaders/mpm_clear_grid.glsl",
	"p2g": "res://shaders/mpm_p2g.glsl",
	"grid_update": "res://shaders/mpm_grid_update.glsl",
	"g2p": "res://shaders/mpm_g2p.glsl",
	"reduce": "res://shaders/mpm_reduce.glsl",
}

var _has_started: bool = false
var _case_name: String = "207b"


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_207b()
	quit(0 if ok else 1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "207b"


func _verify_alignment_contract() -> bool:
	var sizes: Dictionary = {
		"ubo": UBO_BYTES,
		"particle": PARTICLE_STRIDE_BYTES,
		"tile_desc": TILE_DESC_BYTES,
		"spawn": SPAWN_STRIDE_BYTES,
		"collider": COLLIDER_STRIDE_BYTES,
		"body_accum": BODY_ACCUM_STRIDE_BYTES,
		"diag": DIAG_BYTES,
		"reduce_header": REDUCE_HEADER_BYTES,
		"reduce_record": REDUCE_RECORD_STRIDE_BYTES,
	}
	for k: String in sizes.keys():
		var sz: int = int(sizes[k])
		if sz <= 0 or (sz % 16) != 0:
			printerr("FAIL live_207b alignment_error field=" + k + " bytes=" + str(sz))
			return false
	return true


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _compile_shader(rd: RenderingDevice, lifetime: RdLifetime, gen: int, path: String) -> RID:
	var res: Resource = load(path)
	if res == null or not (res is RDShaderFile):
		printerr("FAIL live_207b load_shader_failed path=" + path)
		return RID()
	var spirv: RDShaderSPIRV = (res as RDShaderFile).get_spirv()
	if spirv == null or not spirv.compile_error_compute.is_empty():
		var err_msg: String = spirv.compile_error_compute if spirv != null else "null_spirv"
		printerr("FAIL live_207b compile_shader_failed path=" + path + " error=" + err_msg)
		return RID()
	var shader_rid: RID = rd.shader_create_from_spirv(spirv)
	if not shader_rid.is_valid():
		printerr("FAIL live_207b shader_create_from_spirv_failed path=" + path)
		return RID()
	lifetime.track_rid(RdLifetime.CATEGORY_SHADER, shader_rid, gen)
	return shader_rid


func _pack_ubo(
	substep: int,
	inject_target_substep: int,
	seq: int,
	particle_cap: int,
	active_count: int,
	spawn_start: int,
	spawn_count: int,
	collider_count: int,
	body_record_count: int,
	out_rec_cap: int,
	interior_dim: int,
	halo_cells: int,
	dt_s: float,
	dx_m: float,
	gravity_y: float,
	cfl_max: float
) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(UBO_BYTES)
	var dim_halo: int = interior_dim + 2 * halo_cells
	var cells_per_tile: int = dim_halo * dim_halo * dim_halo
	var rest_density: float = 1000.0
	var particle_mass: float = 0.125
	var particle_vol: float = particle_mass / rest_density

	# 0: domain_origin_dx (0..15)
	buf.encode_float(0, 0.0)
	buf.encode_float(4, 0.0)
	buf.encode_float(8, 0.0)
	buf.encode_float(12, dx_m)

	# 1: step_phys (16..31)
	buf.encode_float(16, dt_s)
	buf.encode_float(20, 1.0 / dx_m)
	buf.encode_float(24, gravity_y)
	buf.encode_float(28, cfl_max)

	# 2: fluid_eos (32..47)
	buf.encode_float(32, rest_density)
	buf.encode_float(36, 2500.0) # bulk_modulus_pa
	buf.encode_float(40, 7.0)    # gamma_eos
	buf.encode_float(44, 0.01)   # viscosity_pa_s

	# 3: particle_si (48..63)
	buf.encode_float(48, particle_mass)
	buf.encode_float(52, particle_vol)
	buf.encode_float(56, 2.5)     # max_density_ratio
	buf.encode_float(60, 10000.0) # fp_scale

	# 4: epoch_tick (64..79)
	buf.encode_u32(64, 207) # epochLo
	buf.encode_u32(68, 0)   # epochHi
	buf.encode_u32(72, 42)  # tickLo
	buf.encode_u32(76, 0)   # tickHi

	# 5: step_meta (80..95)
	buf.encode_u32(80, seq)
	buf.encode_u32(84, substep)
	buf.encode_u32(88, inject_target_substep)
	buf.encode_u32(92, 1) # active_tile_count

	# 6: counts (96..111)
	buf.encode_u32(96, particle_cap)
	buf.encode_u32(100, active_count)
	buf.encode_u32(104, collider_count)
	buf.encode_u32(108, body_record_count)

	# 7: tile_layout (112..127)
	buf.encode_u32(112, interior_dim)
	buf.encode_u32(116, halo_cells)
	buf.encode_u32(120, dim_halo)
	buf.encode_u32(124, cells_per_tile)

	# 8: spawn_and_collider_range (128..143)
	buf.encode_u32(128, spawn_start)
	buf.encode_u32(132, spawn_count)
	buf.encode_u32(136, 0)
	buf.encode_u32(140, collider_count)

	# 9: reduce_meta (144..159)
	buf.encode_u32(144, out_rec_cap)
	buf.encode_u32(148, cells_per_tile)
	buf.encode_u32(152, FLAG_OK)
	buf.encode_u32(156, 1) # unitCode = 1u (SI)

	# 10: solver_limits (160..175)
	buf.encode_float(160, 1.0e9) # max_fp_abs
	buf.encode_float(164, 0.4)   # min_j_ratio
	buf.encode_float(168, 2.0)   # max_j_ratio
	buf.encode_float(172, 0.08)  # wall_friction

	# 11: domain_extent_pad (176..191)
	buf.encode_float(176, 1.6)
	buf.encode_float(180, 1.6)
	buf.encode_float(184, 1.6)
	buf.encode_float(188, 1.0)
	return buf


func _write_particle(
	buf: PackedByteArray,
	idx: int,
	pos: Vector3,
	mass_kg: float,
	vel: Vector3,
	j_ratio: float,
	rho_kg_m3: float,
	tile_slot: int,
	p_flags: int
) -> void:
	var off: int = idx * PARTICLE_STRIDE_BYTES
	# pos_mass (0..15)
	buf.encode_float(off + 0, pos.x)
	buf.encode_float(off + 4, pos.y)
	buf.encode_float(off + 8, pos.z)
	buf.encode_float(off + 12, mass_kg)
	# vel_foam (16..31)
	buf.encode_float(off + 16, vel.x)
	buf.encode_float(off + 20, vel.y)
	buf.encode_float(off + 24, vel.z)
	buf.encode_float(off + 28, 0.0)
	# c0 (32..47), c1 (48..63), c2 (64..79)
	buf.encode_float(off + 60, j_ratio)
	# thermo (80..95)
	buf.encode_float(off + 80, rho_kg_m3)
	buf.encode_float(off + 84, 0.0)
	buf.encode_float(off + 88, 0.5 * mass_kg * vel.length_squared())
	buf.encode_float(off + 92, 0.0) # infinite lifetime
	# ids_and_flags (96..111)
	buf.encode_u32(off + 96, tile_slot)
	buf.encode_u32(off + 100, p_flags)
	buf.encode_u32(off + 104, 0)
	buf.encode_u32(off + 108, 0)


func _write_spawn(
	buf: PackedByteArray,
	idx: int,
	pos: Vector3,
	mass_kg: float,
	vel: Vector3,
	target_slot: int,
	tile_slot: int
) -> void:
	var off: int = idx * SPAWN_STRIDE_BYTES
	buf.encode_float(off + 0, pos.x)
	buf.encode_float(off + 4, pos.y)
	buf.encode_float(off + 8, pos.z)
	buf.encode_float(off + 12, mass_kg)
	buf.encode_float(off + 16, vel.x)
	buf.encode_float(off + 20, vel.y)
	buf.encode_float(off + 24, vel.z)
	buf.encode_float(off + 28, 0.0)
	buf.encode_u32(off + 32, target_slot)
	buf.encode_u32(off + 36, tile_slot)
	buf.encode_u32(off + 40, 1)
	buf.encode_u32(off + 44, 7)


func _build_tile_buffer(interior_dim: int, halo_cells: int, collider_count: int) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(TILE_DESC_BYTES)
	var dim_halo: int = interior_dim + 2 * halo_cells
	# origin_cell_and_id (0..15)
	buf.encode_s32(0, 0)
	buf.encode_s32(4, 0)
	buf.encode_s32(8, 0)
	buf.encode_s32(12, 0)
	# dims_and_halo (16..31)
	buf.encode_u32(16, interior_dim)
	buf.encode_u32(20, halo_cells)
	buf.encode_u32(24, dim_halo)
	buf.encode_u32(28, 0) # grid_cell_offset
	# particle_and_spawn (32..47)
	buf.encode_u32(32, 0)
	buf.encode_u32(36, 16)
	buf.encode_u32(40, 8)
	buf.encode_u32(44, 2)
	# collider_and_flags (48..63)
	buf.encode_u32(48, 0)
	buf.encode_u32(52, collider_count)
	buf.encode_u32(56, 0)
	buf.encode_u32(60, 0)
	return buf


func _build_floor_collider_buffer() -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(COLLIDER_STRIDE_BYTES)
	# body_key_and_meta: bodyKeyLo=101, bodyKeyHi=0, boundaryId=7, record_slot=0
	buf.encode_u32(0, 101)
	buf.encode_u32(4, 0)
	buf.encode_u32(8, 7)
	buf.encode_u32(12, 0)
	# shape_and_flags: SHAPE_THIN_SHELL_PLANE = 0
	buf.encode_u32(16, 0)
	buf.encode_u32(20, 0)
	buf.encode_u32(24, 0)
	buf.encode_u32(28, 0)
	# center_radius: floor plane at y = 0.25m, radius = 0 (infinite)
	buf.encode_float(32, 0.4)
	buf.encode_float(36, 0.25)
	buf.encode_float(40, 0.4)
	buf.encode_float(44, 0.0)
	# half_extents_thick: unit normal (0, 1, 0), half_thickness = 0.0 (half-space solid below y=0.25)
	buf.encode_float(48, 0.0)
	buf.encode_float(52, 1.0)
	buf.encode_float(56, 0.0)
	buf.encode_float(60, 0.0)
	# vel_friction: static floor, friction = 0.05
	buf.encode_float(64, 0.0)
	buf.encode_float(68, 0.0)
	buf.encode_float(72, 0.0)
	buf.encode_float(76, 0.05)
	# angvel_restitution: static, restitution = 0.0
	buf.encode_float(80, 0.0)
	buf.encode_float(84, 0.0)
	buf.encode_float(88, 0.0)
	buf.encode_float(92, 0.0)
	return buf


func _build_body_accum_buffer() -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(BODY_ACCUM_STRIDE_BYTES)
	buf.encode_u32(0, 101)
	buf.encode_u32(4, 0)
	buf.encode_u32(8, 7)
	buf.encode_u32(12, 0)
	return buf


func _dispatch_step(
	rd: RenderingDevice,
	pipelines: Dictionary,
	sets: Dictionary,
	total_cells: int,
	particle_cap: int
) -> void:
	var cell_groups: int = maxi((total_cells + 63) / 64, 1)
	var particle_groups: int = maxi((particle_cap + 63) / 64, 1)

	var cl: int = rd.compute_list_begin()

	rd.compute_list_bind_compute_pipeline(cl, pipelines["clear"])
	rd.compute_list_bind_uniform_set(cl, sets["clear"], 0)
	rd.compute_list_dispatch(cl, cell_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, pipelines["p2g"])
	rd.compute_list_bind_uniform_set(cl, sets["p2g"], 0)
	rd.compute_list_dispatch(cl, particle_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, pipelines["grid_update"])
	rd.compute_list_bind_uniform_set(cl, sets["grid_update"], 0)
	rd.compute_list_dispatch(cl, cell_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, pipelines["g2p"])
	rd.compute_list_bind_uniform_set(cl, sets["g2p"], 0)
	rd.compute_list_dispatch(cl, particle_groups, 1, 1)
	rd.compute_list_add_barrier(cl)

	rd.compute_list_bind_compute_pipeline(cl, pipelines["reduce"])
	rd.compute_list_bind_uniform_set(cl, sets["reduce"], 0)
	rd.compute_list_dispatch(cl, 1, 1, 1)

	rd.compute_list_end()
	rd.submit()
	rd.sync()


func _run_live_207b() -> bool:
	if not _verify_alignment_contract():
		return false

	var rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	if rd == null:
		printerr("FAIL live_207b local_rendering_device_unavailable")
		return false

	var lifetime := RdLifetime.new()
	var gen: int = lifetime.acquire_epoch()
	var passed: bool = false
	var telemetry: Dictionary = {
		"case": _case_name,
		"shaders_compiled": 0,
		"ubo_bytes": UBO_BYTES,
		"reduce_header_bytes": REDUCE_HEADER_BYTES,
		"reduce_record_stride_bytes": REDUCE_RECORD_STRIDE_BYTES,
	}

	var shaders: Dictionary = {}
	var pipelines: Dictionary = {}
	var compile_ok: bool = true
	for key: String in SHADER_PATHS.keys():
		var sh: RID = _compile_shader(rd, lifetime, gen, str(SHADER_PATHS[key]))
		if not sh.is_valid():
			compile_ok = false
			break
		shaders[key] = sh
		var pipe: RID = rd.compute_pipeline_create(sh)
		if not pipe.is_valid():
			printerr("FAIL live_207b pipeline_create_failed shader=" + key)
			compile_ok = false
			break
		lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, pipe, gen)
		pipelines[key] = pipe

	telemetry["shaders_compiled"] = shaders.size()

	if compile_ok:
		var interior_dim: int = 8
		var halo_cells: int = 2
		var dim_halo: int = interior_dim + 2 * halo_cells
		var total_cells: int = dim_halo * dim_halo * dim_halo
		var particle_cap: int = 16
		var collider_count: int = 1
		var body_record_count: int = 1
		var out_rec_cap: int = 2
		var dt_s: float = 0.002
		var dx_m: float = 0.1

		# Allocate buffers
		var ubo_bytes: PackedByteArray = _pack_ubo(
			0, 0, 1, particle_cap, 8, 8, 2, collider_count, body_record_count,
			out_rec_cap, interior_dim, halo_cells, dt_s, dx_m, -9.81, 0.5
		)
		var ubo_rid: RID = rd.uniform_buffer_create(ubo_bytes.size(), ubo_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, ubo_rid, gen)

		var p_bytes := PackedByteArray()
		p_bytes.resize(particle_cap * PARTICLE_STRIDE_BYTES)
		# 2x2x2 hydrostatic block resting near floor y = 0.25m
		var pidx: int = 0
		for ix: int in range(2):
			for iy: int in range(2):
				for iz: int in range(2):
					var pos := Vector3(0.32 + float(ix) * 0.05, 0.27 + float(iy) * 0.05, 0.32 + float(iz) * 0.05)
					_write_particle(p_bytes, pidx, pos, 0.125, Vector3(0.0, -0.4, 0.0), 0.98, 1020.4, 0, 1)
					pidx += 1
		var particle_rid: RID = rd.storage_buffer_create(p_bytes.size(), p_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, particle_rid, gen)

		var grid_fixed_bytes := PackedByteArray()
		grid_fixed_bytes.resize(total_cells * 16)
		var grid_fixed_rid: RID = rd.storage_buffer_create(grid_fixed_bytes.size(), grid_fixed_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, grid_fixed_rid, gen)

		var grid_float_bytes := PackedByteArray()
		grid_float_bytes.resize(total_cells * 16)
		var grid_float_rid: RID = rd.storage_buffer_create(grid_float_bytes.size(), grid_float_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, grid_float_rid, gen)

		var tile_bytes: PackedByteArray = _build_tile_buffer(interior_dim, halo_cells, collider_count)
		var tile_rid: RID = rd.storage_buffer_create(tile_bytes.size(), tile_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, tile_rid, gen)

		var spawn_bytes := PackedByteArray()
		spawn_bytes.resize(2 * SPAWN_STRIDE_BYTES)
		_write_spawn(spawn_bytes, 0, Vector3(0.45, 0.30, 0.45), 0.125, Vector3(0.0, -0.2, 0.0), 8, 0)
		_write_spawn(spawn_bytes, 1, Vector3(0.50, 0.30, 0.45), 0.125, Vector3(0.0, -0.2, 0.0), 9, 0)
		var spawn_rid: RID = rd.storage_buffer_create(spawn_bytes.size(), spawn_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, spawn_rid, gen)

		var collider_bytes: PackedByteArray = _build_floor_collider_buffer()
		var collider_rid: RID = rd.storage_buffer_create(collider_bytes.size(), collider_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, collider_rid, gen)

		var body_accum_bytes: PackedByteArray = _build_body_accum_buffer()
		var body_accum_rid: RID = rd.storage_buffer_create(body_accum_bytes.size(), body_accum_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, body_accum_rid, gen)

		var diag_bytes := PackedByteArray()
		diag_bytes.resize(DIAG_BYTES)
		var diag_rid: RID = rd.storage_buffer_create(diag_bytes.size(), diag_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, diag_rid, gen)

		var reduce_out_bytes := PackedByteArray()
		reduce_out_bytes.resize(REDUCE_HEADER_BYTES + out_rec_cap * REDUCE_RECORD_STRIDE_BYTES)
		var reduce_out_rid: RID = rd.storage_buffer_create(reduce_out_bytes.size(), reduce_out_bytes)
		lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, reduce_out_rid, gen)

		# Create UniformSets
		var set_clear: RID = rd.uniform_set_create([
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, grid_fixed_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, grid_float_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, body_accum_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, diag_rid),
		], shaders["clear"], 0)
		lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_clear, gen)

		var set_p2g: RID = rd.uniform_set_create([
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, particle_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, grid_fixed_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, tile_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, spawn_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 5, diag_rid),
		], shaders["p2g"], 0)
		lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_p2g, gen)

		var set_grid: RID = rd.uniform_set_create([
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, grid_fixed_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, grid_float_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, tile_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, collider_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 5, body_accum_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 6, diag_rid),
		], shaders["grid_update"], 0)
		lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_grid, gen)

		var set_g2p: RID = rd.uniform_set_create([
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, particle_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, grid_float_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, tile_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, diag_rid),
		], shaders["g2p"], 0)
		lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_g2p, gen)

		var set_reduce: RID = rd.uniform_set_create([
			_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, ubo_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, particle_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, body_accum_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, diag_rid),
			_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, reduce_out_rid),
		], shaders["reduce"], 0)
		lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_reduce, gen)

		var sets: Dictionary = {
			"clear": set_clear,
			"p2g": set_p2g,
			"grid_update": set_grid,
			"g2p": set_g2p,
			"reduce": set_reduce,
		}

		# --- Case 1: Hydrostatic tank (substep 0 injects 2 particles; substep 1 must NOT re-inject or clear body accum) ---
		_dispatch_step(rd, pipelines, sets, total_cells, particle_cap)

		var ubo_sub1: PackedByteArray = _pack_ubo(
			1, 0, 1, particle_cap, 10, 8, 2, collider_count, body_record_count,
			out_rec_cap, interior_dim, halo_cells, dt_s, dx_m, -9.81, 0.5
		)
		rd.buffer_update(ubo_rid, 0, ubo_sub1.size(), ubo_sub1)
		_dispatch_step(rd, pipelines, sets, total_cells, particle_cap)

		var out_data: PackedByteArray = rd.buffer_get_data(reduce_out_rid)
		var layout_ver: int = out_data.decode_u32(0)
		var epoch_lo: int = out_data.decode_u32(4)
		var tick_lo: int = out_data.decode_u32(12)
		var substep_out: int = out_data.decode_u32(24)
		var active_out: int = out_data.decode_u32(28)
		var stride_out: int = out_data.decode_u32(32)
		var rec_count_out: int = out_data.decode_u32(36)
		var flags_out: int = out_data.decode_u32(40)
		var unit_code_out: int = out_data.decode_u32(44)

		# Record 0: global fluid summary (offset 48)
		var total_mass_kg: float = out_data.decode_float(48 + 28)
		var total_mom_y: float = out_data.decode_float(48 + 36)
		var dt_out: float = out_data.decode_float(48 + 44)

		# Record 1: floor collider impulse (offset 112)
		var body_key_lo: int = out_data.decode_u32(112 + 0)
		var body_key_hi: int = out_data.decode_u32(112 + 4)
		var boundary_id: int = out_data.decode_u32(112 + 8)
		var floor_impulse_y: float = out_data.decode_float(112 + 36)

		# Particle 0 hydrostatic pressure check
		var p_readback: PackedByteArray = rd.buffer_get_data(particle_rid)
		var p0_pressure: float = p_readback.decode_float(84)

		var hydrostatic_ok: bool = (
			layout_ver == 1
			and epoch_lo == 207
			and tick_lo == 42
			and substep_out == 1
			and active_out == 10
			and stride_out == 64
			and rec_count_out == 2
			and flags_out == FLAG_OK
			and unit_code_out == 1
			and absf(total_mass_kg - 1.25) < 1e-3
			and absf(dt_out - dt_s) < 1e-6
			and body_key_lo == 101
			and body_key_hi == 0
			and boundary_id == 7
			and floor_impulse_y < 0.0
			and p0_pressure > 0.0
			and not is_nan(total_mom_y)
		)

		telemetry["hydrostatic_ok"] = hydrostatic_ok
		telemetry["hydrostatic_active_count"] = active_out
		telemetry["hydrostatic_total_mass_kg"] = total_mass_kg
		telemetry["hydrostatic_floor_impulse_y_ns"] = floor_impulse_y
		telemetry["hydrostatic_p0_pressure_pa"] = p0_pressure
		telemetry["hydrostatic_flags"] = flags_out

		# --- Case 2: Diagnostic flag rejection (over-dense + overspeed) ---
		var bad_p_bytes := PackedByteArray()
		bad_p_bytes.resize(particle_cap * PARTICLE_STRIDE_BYTES)
		# Particle 0: over-dense (J = 0.25 -> rho = 4000 kg/m^3 > 2.5 * 1000)
		_write_particle(bad_p_bytes, 0, Vector3(0.4, 0.4, 0.4), 0.125, Vector3(0.0, 0.0, 0.0), 0.25, 4000.0, 0, 1)
		# Particle 1: overspeed (vx = 120 m/s -> |v|*dt = 0.24m > 0.5*0.1m)
		_write_particle(bad_p_bytes, 1, Vector3(0.45, 0.45, 0.45), 0.125, Vector3(120.0, 0.0, 0.0), 1.0, 1000.0, 0, 1)
		rd.buffer_update(particle_rid, 0, bad_p_bytes.size(), bad_p_bytes)

		var ubo_diag: PackedByteArray = _pack_ubo(
			0, 99, 2, particle_cap, 2, 0, 0, collider_count, body_record_count,
			out_rec_cap, interior_dim, halo_cells, dt_s, dx_m, -9.81, 0.5
		)
		rd.buffer_update(ubo_rid, 0, ubo_diag.size(), ubo_diag)
		_dispatch_step(rd, pipelines, sets, total_cells, particle_cap)

		var diag_out: PackedByteArray = rd.buffer_get_data(reduce_out_rid)
		var diag_flags: int = diag_out.decode_u32(40)
		var diag_ok: bool = (
			(diag_flags & FLAG_DENSITY_OVERFLOW_SUBDIVIDE) != 0
			and (diag_flags & FLAG_VELOCITY_CFL_REJECT) != 0
		)
		telemetry["diagnostic_probe_ok"] = diag_ok
		telemetry["diagnostic_flags"] = diag_flags

		passed = hydrostatic_ok and diag_ok

	# Reverse dependency order release via RdLifetime
	var retire_info: Dictionary = lifetime.retire_all(rd)
	var final_counts: Dictionary = lifetime.get_active_counts()
	var zero_leaks: bool = int(final_counts.get("total", -1)) == 0
	telemetry["release_order"] = retire_info.get("release_order", [])
	telemetry["freed_total"] = int(retire_info.get("freed_total", 0))
	telemetry["baseline_zero_verified"] = zero_leaks

	rd.free()

	if not zero_leaks:
		printerr("FAIL live_207b rid_leak_detected: " + JSON.stringify(final_counts))
		return false

	print("LIVE_207B_TELEMETRY " + JSON.stringify(telemetry))
	if passed:
		print("PASS live_207b case=" + _case_name)
		return true
	printerr("FAIL live_207b assertions_failed telemetry=" + JSON.stringify(telemetry))
	return false
