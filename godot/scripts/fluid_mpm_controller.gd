class_name FluidMPMController
extends Node

# Graceful GDScript volume-conservation ledger used when Rust SeedFluidLedgerNode is not compiled
class FallbackFluidLedger:
	extends RefCounted

	var bucket_capacity_l: float = 28.0
	var trough_capacity_l: float = 180.0
	var bucket_volume_l: float = 0.0
	var trough_volume_l: float = 0.0
	var overflow_volume_l: float = 0.0
	var total_injected_l: float = 0.0

	func reset() -> void:
		bucket_volume_l = 0.0
		trough_volume_l = 0.0
		overflow_volume_l = 0.0
		total_injected_l = 0.0

	func catch_in_bucket(liters: float) -> float:
		var incoming: float = maxf(liters, 0.0)
		total_injected_l += incoming
		var room: float = maxf(bucket_capacity_l - bucket_volume_l, 0.0)
		var accepted: float = minf(incoming, room)
		bucket_volume_l += accepted
		var spill: float = incoming - accepted
		overflow_volume_l += spill
		return accepted

	func pour_bucket_to_trough(liters: float) -> float:
		var transfer: float = minf(maxf(liters, 0.0), bucket_volume_l)
		bucket_volume_l -= transfer
		var room: float = maxf(trough_capacity_l - trough_volume_l, 0.0)
		var accepted: float = minf(transfer, room)
		trough_volume_l += accepted
		var spill: float = transfer - accepted
		overflow_volume_l += spill
		return transfer

	func inject_to_trough(liters: float) -> float:
		var incoming: float = maxf(liters, 0.0)
		total_injected_l += incoming
		var room: float = maxf(trough_capacity_l - trough_volume_l, 0.0)
		var accepted: float = minf(incoming, room)
		trough_volume_l += accepted
		var spill: float = incoming - accepted
		overflow_volume_l += spill
		return accepted

	func get_total_accounted_l() -> float:
		return bucket_volume_l + trough_volume_l + overflow_volume_l

	func get_conservation_error() -> float:
		return absf(total_injected_l - get_total_accounted_l())


const GRID_DIM: int = 64
const GRID_TOTAL: int = GRID_DIM * GRID_DIM * GRID_DIM
const PARTICLE_STRIDE_BYTES: int = 96  # 6 x vec4
const UBO_SIZE_BYTES: int = 288        # 18 x vec4/uvec4
const READBACK_SIZE_BYTES: int = 32    # 8 x int32
const FP_INV_SCALE: float = 0.0001
const LITERS_PER_PARTICLE: float = 0.14

@export var max_particles: int = 24576
@export var domain_min: Vector3 = Vector3(-5.0, 0.0, -5.0)
@export var domain_size: Vector3 = Vector3(10.0, 10.0, 10.0)
@export var gravity_y: float = -9.81
@export var bulk_modulus: float = 42.0
@export var viscosity: float = 0.018
@export var rest_density: float = 1000.0
@export var gamma_eos: float = 7.0
@export var source_position: Vector3 = Vector3(-3.85, 6.42, 0.0)
@export var source_velocity: Vector3 = Vector3(2.45, -0.15, 0.0)
@export var source_radius: float = 0.34
@export var source_flow_rate: float = 1.0
@export var sluice_open: bool = true
@export var substeps_per_tick: int = 2

var waterwheel_rig: WaterwheelRig = null
var bucket_controller: BucketController = null
var compositor_effect: FluidCompositorEffect = null
var dynamic_crates: Array[RigidBody3D] = []

var _rd: RenderingDevice = null
var _gpu_ready: bool = false
var _frame_index: int = 0
var _sim_time: float = 0.0

var _clear_shader: RID = RID()
var _clear_pipeline: RID = RID()
var _p2g_shader: RID = RID()
var _p2g_pipeline: RID = RID()
var _grid_shader: RID = RID()
var _grid_pipeline: RID = RID()
var _g2p_shader: RID = RID()
var _g2p_pipeline: RID = RID()

var _ubo_buffer: RID = RID()
var _particle_buffer: RID = RID()
var _grid_fixed_buffer: RID = RID()
var _grid_float_buffer: RID = RID()
var _solid_buffer: RID = RID()
var _torque_buffer: RID = RID()
var _readback_buffers: Array[RID] = []
var _readback_write_idx: int = 0
var _readback_primed: bool = false

var _clear_set: RID = RID()
var _p2g_set: RID = RID()
var _grid_set: RID = RID()
var _g2p_set: RID = RID()

# Pending water magic burst state
var _pending_magic_trigger: bool = false
var _pending_magic_origin: Vector3 = Vector3.ZERO
var _pending_magic_vel: Vector3 = Vector3.ZERO
var _pending_magic_radius: float = 0.42

# Cached telemetry updated from async GPU readback
var _last_torque_nm: float = 0.0
var _last_impact_cells: int = 0
var _last_bucket_particles: int = 0
var _last_trough_particles: int = 0
var _last_active_particles: int = 0
var _last_overflow_particles: int = 0
var _last_dt: float = 1.0 / 60.0

# Ledger backend (Rust SeedFluidLedgerNode if available, otherwise GDScript fallback)
var _gdext_ledger: Object = null
var _fallback_ledger: FallbackFluidLedger = FallbackFluidLedger.new()
var _using_gdext_ledger: bool = false


func _ready() -> void:
	_init_ledger_backend()
	if DisplayServer.get_name() != "headless":
		RenderingServer.call_on_render_thread(_init_gpu_resources)


func _init_ledger_backend() -> void:
	if ClassDB.class_exists(&"SeedFluidLedgerNode"):
		var inst: Object = ClassDB.instantiate(&"SeedFluidLedgerNode")
		if inst != null:
			_gdext_ledger = inst
			if inst is Node:
				add_child(inst as Node)
			if _gdext_ledger.has_method("register_container"):
				_gdext_ledger.call("register_container", "bucket", 28.0, 0.0)
				_gdext_ledger.call("register_container", "trough", 180.0, 0.0)
			_using_gdext_ledger = true
			return
	_using_gdext_ledger = false
	_fallback_ledger.reset()


func bind_scene_actors(
	p_wheel: WaterwheelRig,
	p_bucket: BucketController,
	p_effect: FluidCompositorEffect,
	p_crates: Array[RigidBody3D]
) -> void:
	waterwheel_rig = p_wheel
	bucket_controller = p_bucket
	compositor_effect = p_effect
	dynamic_crates = p_crates
	if _gpu_ready and compositor_effect != null and _particle_buffer.is_valid():
		compositor_effect.set_particle_buffer(_particle_buffer, max_particles)


func _compile_compute(path: String) -> RID:
	var shader_file: Resource = load(path)
	if shader_file == null or not (shader_file is RDShaderFile):
		push_error("FluidMPMController: Failed to load RDShaderFile at " + path)
		return RID()
	var spirv: RDShaderSPIRV = (shader_file as RDShaderFile).get_spirv()
	if spirv == null or not spirv.compile_error_compute.is_empty():
		push_error("FluidMPMController: Shader error in " + path + ": " + (spirv.compile_error_compute if spirv != null else "null"))
		return RID()
	return _rd.shader_create_from_spirv(spirv)


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _build_solid_voxel_occupancy() -> PackedByteArray:
	var voxels := PackedInt32Array()
	voxels.resize(GRID_DIM * GRID_DIM * GRID_DIM)
	var dx: float = domain_size.x / float(GRID_DIM)

	for gz in range(GRID_DIM):
		var wz: float = domain_min.z + (float(gz) + 0.5) * dx
		for gy in range(GRID_DIM):
			var wy: float = domain_min.y + (float(gy) + 0.5) * dx
			for gx in range(GRID_DIM):
				var wx: float = domain_min.x + (float(gx) + 0.5) * dx
				var idx: int = (gz * GRID_DIM + gy) * GRID_DIM + gx
				var cell_type: int = 0

				# Ground floor slab
				if wy < 0.22:
					cell_type = 1

				# 6m Cliff platform on left side: x in [-5.0, -1.2], y in [0.0, 6.0], z in [-3.5, 3.5]
				if wx >= -5.0 and wx <= -1.2 and wy <= 6.0 and absf(wz) <= 3.5:
					cell_type = 1

				# Sluice channel retaining side walls atop cliff (z in [-1.15, -0.72] and [0.72, 1.15])
				if wx >= -4.6 and wx <= -1.15 and wy > 6.0 and wy <= 7.05:
					if (wz >= -1.15 and wz <= -0.72) or (wz >= 0.72 and wz <= 1.15):
						cell_type = 1
					# Back wall behind spring source
					if wx <= -4.35 and absf(wz) <= 1.15:
						cell_type = 1

				# Movable sluice gate zone (tag = 2, solid when sluice_open == false)
				if wx >= -1.48 and wx <= -1.18 and wy > 6.0 and wy <= 7.10 and absf(wz) <= 0.74:
					cell_type = 2

				# Downstream stone trough: outer [1.2, 3.6] x [0.0, 1.15] x [-1.0, 1.0]
				# Hollow interior: [1.45, 3.35] x [0.25, 1.15] x [-0.75, 0.75]
				# Right-wall overflow notch: x in [3.35, 3.6], z in [-0.28, 0.28], y in [0.95, 1.15]
				if wx >= 1.2 and wx <= 3.6 and wy <= 1.15 and absf(wz) <= 1.0:
					var inside_hollow: bool = (wx > 1.45 and wx < 3.35 and wy > 0.25 and absf(wz) < 0.75)
					var in_overflow_notch: bool = (wx >= 3.35 and wy >= 0.95 and absf(wz) <= 0.28)
					if not inside_hollow and not in_overflow_notch:
						cell_type = 1

				voxels[idx] = cell_type

	return voxels.to_byte_array()


func _init_gpu_resources() -> void:
	if _gpu_ready:
		return
	_rd = RenderingServer.get_rendering_device()
	if _rd == null:
		return

	_clear_shader = _compile_compute("res://shaders/mpm_clear_grid.glsl")
	_p2g_shader = _compile_compute("res://shaders/mpm_p2g.glsl")
	_grid_shader = _compile_compute("res://shaders/mpm_grid_update.glsl")
	_g2p_shader = _compile_compute("res://shaders/mpm_g2p.glsl")

	if not (_clear_shader.is_valid() and _p2g_shader.is_valid() and _grid_shader.is_valid() and _g2p_shader.is_valid()):
		push_error("FluidMPMController: Failed to compile MLS-MPM compute shaders.")
		return

	_clear_pipeline = _rd.compute_pipeline_create(_clear_shader)
	_p2g_pipeline = _rd.compute_pipeline_create(_p2g_shader)
	_grid_pipeline = _rd.compute_pipeline_create(_grid_shader)
	_g2p_pipeline = _rd.compute_pipeline_create(_g2p_shader)

	var init_ubo := PackedByteArray()
	init_ubo.resize(UBO_SIZE_BYTES)
	_ubo_buffer = _rd.uniform_buffer_create(UBO_SIZE_BYTES, init_ubo)

	# All particles start zero-initialized (mass = 0.0 -> trough & bucket initial water = 0.0)
	var particle_bytes := PackedByteArray()
	particle_bytes.resize(max_particles * PARTICLE_STRIDE_BYTES)
	_particle_buffer = _rd.storage_buffer_create(particle_bytes.size(), particle_bytes)

	var grid_fixed_bytes: int = GRID_TOTAL * 16
	_grid_fixed_buffer = _rd.storage_buffer_create(grid_fixed_bytes)

	var grid_float_bytes: int = GRID_TOTAL * 16
	_grid_float_buffer = _rd.storage_buffer_create(grid_float_bytes)

	var solid_bytes: PackedByteArray = _build_solid_voxel_occupancy()
	_solid_buffer = _rd.storage_buffer_create(solid_bytes.size(), solid_bytes)

	var zero_rb := PackedByteArray()
	zero_rb.resize(READBACK_SIZE_BYTES)
	_torque_buffer = _rd.storage_buffer_create(READBACK_SIZE_BYTES, zero_rb)
	_readback_buffers = [
		_rd.storage_buffer_create(READBACK_SIZE_BYTES, zero_rb),
		_rd.storage_buffer_create(READBACK_SIZE_BYTES, zero_rb)
	]

	_clear_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _grid_fixed_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _torque_buffer)
	], _clear_shader, 0)

	_p2g_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _particle_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_fixed_buffer)
	], _p2g_shader, 0)

	_grid_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _grid_fixed_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _solid_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _torque_buffer)
	], _grid_shader, 0)

	_g2p_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _particle_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _torque_buffer)
	], _g2p_shader, 0)

	_gpu_ready = true
	if compositor_effect != null:
		compositor_effect.set_particle_buffer(_particle_buffer, max_particles)


func _pack_sim_ubo(sub_dt: float, trigger_magic: bool) -> PackedByteArray:
	var dx: float = domain_size.x / float(GRID_DIM)
	var inv_dx: float = 1.0 / dx
	var particle_vol: float = pow(dx * 0.5, 3.0)

	var w_center: Vector3 = Vector3(0.45, 2.25, 0.0)
	var w_angle: float = 0.0
	var w_omega: float = 0.0
	var w_dims: Dictionary = {
		"blade_count": 8,
		"blade_half_thick": 0.045,
		"blade_inner_r": 0.30,
		"blade_outer_r": 1.55,
		"wheel_half_width": 0.55,
		"hub_radius": 0.32
	}
	if waterwheel_rig != null:
		w_center = waterwheel_rig.get_wheel_center()
		w_angle = waterwheel_rig.get_wheel_angle_rad()
		w_omega = waterwheel_rig.get_angular_velocity_rad_s()
		w_dims = waterwheel_rig.get_blade_dims()

	var b_pos := Vector3(2.4, 1.38, 1.48)
	var b_vel := Vector3.ZERO
	var b_up := Vector3.UP
	var b_angvel := Vector3.ZERO
	var b_r_in: float = 0.36
	var b_wall: float = 0.06
	var b_h: float = 0.62
	var b_enabled: float = 0.0
	if bucket_controller != null:
		var bs: Dictionary = bucket_controller.get_bucket_state()
		b_pos = bs["position"]
		b_vel = bs["velocity"]
		b_up = bs["up_axis"]
		b_angvel = bs["angular_velocity"]
		b_r_in = bs["inner_radius"]
		b_wall = bs["wall_thickness"]
		b_h = bs["height"]
		b_enabled = 1.0 if bs["enabled"] else 0.0

	var bytes := PackedByteArray()
	bytes.resize(UBO_SIZE_BYTES)
	var off: int = 0

	# 0: domain_min_dx
	bytes.encode_float(off, domain_min.x); off += 4
	bytes.encode_float(off, domain_min.y); off += 4
	bytes.encode_float(off, domain_min.z); off += 4
	bytes.encode_float(off, dx); off += 4

	# 1: domain_size_invdx
	bytes.encode_float(off, domain_size.x); off += 4
	bytes.encode_float(off, domain_size.y); off += 4
	bytes.encode_float(off, domain_size.z); off += 4
	bytes.encode_float(off, inv_dx); off += 4

	# 2: sim_params
	bytes.encode_float(off, sub_dt); off += 4
	bytes.encode_float(off, gravity_y); off += 4
	bytes.encode_float(off, bulk_modulus); off += 4
	bytes.encode_float(off, viscosity); off += 4

	# 3: rest_params
	bytes.encode_float(off, rest_density); off += 4
	bytes.encode_float(off, particle_vol); off += 4
	bytes.encode_float(off, gamma_eos); off += 4
	bytes.encode_float(off, _sim_time); off += 4

	# 4: counts (uvec4)
	bytes.encode_u32(off, max_particles); off += 4
	bytes.encode_u32(off, GRID_DIM); off += 4
	bytes.encode_u32(off, 1 if sluice_open else 0); off += 4
	bytes.encode_u32(off, _frame_index); off += 4

	# 5: source_pos_rate
	bytes.encode_float(off, source_position.x); off += 4
	bytes.encode_float(off, source_position.y); off += 4
	bytes.encode_float(off, source_position.z); off += 4
	bytes.encode_float(off, source_flow_rate if sluice_open else 0.0); off += 4

	# 6: source_vel_radius
	bytes.encode_float(off, source_velocity.x); off += 4
	bytes.encode_float(off, source_velocity.y); off += 4
	bytes.encode_float(off, source_velocity.z); off += 4
	bytes.encode_float(off, source_radius); off += 4

	# 7: wheel_center_radius
	bytes.encode_float(off, w_center.x); off += 4
	bytes.encode_float(off, w_center.y); off += 4
	bytes.encode_float(off, w_center.z); off += 4
	bytes.encode_float(off, float(w_dims["blade_outer_r"])); off += 4

	# 8: wheel_state
	bytes.encode_float(off, w_angle); off += 4
	bytes.encode_float(off, w_omega); off += 4
	bytes.encode_float(off, float(w_dims["wheel_half_width"])); off += 4
	bytes.encode_float(off, float(w_dims["hub_radius"])); off += 4

	# 9: wheel_blade_dims
	bytes.encode_float(off, float(w_dims["blade_count"])); off += 4
	bytes.encode_float(off, float(w_dims["blade_half_thick"])); off += 4
	bytes.encode_float(off, float(w_dims["blade_inner_r"])); off += 4
	bytes.encode_float(off, float(w_dims["blade_outer_r"])); off += 4

	# 10: bucket_pos_radius
	bytes.encode_float(off, b_pos.x); off += 4
	bytes.encode_float(off, b_pos.y); off += 4
	bytes.encode_float(off, b_pos.z); off += 4
	bytes.encode_float(off, b_r_in); off += 4

	# 11: bucket_vel_height
	bytes.encode_float(off, b_vel.x); off += 4
	bytes.encode_float(off, b_vel.y); off += 4
	bytes.encode_float(off, b_vel.z); off += 4
	bytes.encode_float(off, b_h); off += 4

	# 12: bucket_axis_wall
	bytes.encode_float(off, b_up.x); off += 4
	bytes.encode_float(off, b_up.y); off += 4
	bytes.encode_float(off, b_up.z); off += 4
	bytes.encode_float(off, b_wall); off += 4

	# 13: bucket_angvel_pad
	bytes.encode_float(off, b_angvel.x); off += 4
	bytes.encode_float(off, b_angvel.y); off += 4
	bytes.encode_float(off, b_angvel.z); off += 4
	bytes.encode_float(off, b_enabled); off += 4

	# 14: magic_origin_radius
	bytes.encode_float(off, _pending_magic_origin.x); off += 4
	bytes.encode_float(off, _pending_magic_origin.y); off += 4
	bytes.encode_float(off, _pending_magic_origin.z); off += 4
	bytes.encode_float(off, _pending_magic_radius); off += 4

	# 15: magic_vel_active
	bytes.encode_float(off, _pending_magic_vel.x); off += 4
	bytes.encode_float(off, _pending_magic_vel.y); off += 4
	bytes.encode_float(off, _pending_magic_vel.z); off += 4
	bytes.encode_float(off, 1.0 if trigger_magic else 0.0); off += 4

	# 16: trough_min (xyz = hollow inner min, w = overflow notch y)
	bytes.encode_float(off, 1.45); off += 4
	bytes.encode_float(off, 0.25); off += 4
	bytes.encode_float(off, -0.75); off += 4
	bytes.encode_float(off, 0.95); off += 4

	# 17: trough_max (xyz = hollow inner max, w = drain_enabled)
	bytes.encode_float(off, 3.35); off += 4
	bytes.encode_float(off, 1.15); off += 4
	bytes.encode_float(off, 0.75); off += 4
	bytes.encode_float(off, 1.0); off += 4

	return bytes


func _physics_process(delta: float) -> void:
	_last_dt = delta
	_sim_time += delta
	_frame_index += 1

	# Advance ledger from real bucket catching/pouring interactions
	_step_container_ledger(delta)

	if not _gpu_ready:
		return

	var sub_count: int = maxi(substeps_per_tick, 1)
	var sub_dt: float = minf(delta / float(sub_count), 0.0085)
	var trigger_magic: bool = _pending_magic_trigger
	_pending_magic_trigger = false

	var ubo_bytes: PackedByteArray = _pack_sim_ubo(sub_dt, trigger_magic)
	RenderingServer.call_on_render_thread(_dispatch_mpm_step.bind(ubo_bytes, sub_count))


func _step_container_ledger(delta: float) -> void:
	if bucket_controller == null:
		return
	var bs: Dictionary = bucket_controller.get_bucket_state()
	if bs["is_catching"] and sluice_open and source_flow_rate > 0.0:
		var catch_liters: float = 7.5 * source_flow_rate * delta
		if _using_gdext_ledger and _gdext_ledger != null and _gdext_ledger.has_method("fill_water"):
			_gdext_ledger.call("fill_water", "bucket", catch_liters)
		else:
			_fallback_ledger.catch_in_bucket(catch_liters)
	elif bs["is_pouring"]:
		var pour_liters: float = 12.0 * delta
		if _using_gdext_ledger and _gdext_ledger != null and _gdext_ledger.has_method("pour_water"):
			_gdext_ledger.call("pour_water", "bucket", "trough", pour_liters)
		else:
			_fallback_ledger.pour_bucket_to_trough(pour_liters)


func _dispatch_mpm_step(ubo_bytes: PackedByteArray, sub_count: int) -> void:
	if not _gpu_ready or _rd == null:
		return

	_rd.buffer_update(_ubo_buffer, 0, ubo_bytes.size(), ubo_bytes)

	var grid_groups: int = int(ceil(float(GRID_TOTAL) / 64.0))
	var particle_groups: int = int(ceil(float(max_particles) / 64.0))

	var cl: int = _rd.compute_list_begin()
	for _s in range(sub_count):
		# 1. Clear fixed/float grids and torque accumulator
		_rd.compute_list_bind_compute_pipeline(cl, _clear_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _clear_set, 0)
		_rd.compute_list_dispatch(cl, grid_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		# 2. Particle-to-Grid (B-spline + APIC C + Tait EOS + fixed-point atomicAdd)
		_rd.compute_list_bind_compute_pipeline(cl, _p2g_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _p2g_set, 0)
		_rd.compute_list_dispatch(cl, particle_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		# 3. Grid Update (gravity + voxel solid + bucket SDF + 8-blade wheel OBB torque)
		_rd.compute_list_bind_compute_pipeline(cl, _grid_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _grid_set, 0)
		_rd.compute_list_dispatch(cl, grid_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		# 4. Grid-to-Particle (APIC update + Euler advect + spring/magic spawn + foam/vorticity)
		_rd.compute_list_bind_compute_pipeline(cl, _g2p_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _g2p_set, 0)
		_rd.compute_list_dispatch(cl, particle_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

	_rd.compute_list_end()

	# Double-buffered async readback of TorqueReadback (32 bytes)
	var write_buf: RID = _readback_buffers[_readback_write_idx]
	var read_idx: int = 1 - _readback_write_idx
	var read_buf: RID = _readback_buffers[read_idx]
	_rd.buffer_copy(_torque_buffer, write_buf, 0, 0, READBACK_SIZE_BYTES)
	_readback_write_idx = read_idx

	if _readback_primed:
		if _rd.has_method("buffer_get_data_async"):
			_rd.call("buffer_get_data_async", read_buf, _on_torque_readback_async, 0, READBACK_SIZE_BYTES)
		else:
			var raw: PackedByteArray = _rd.buffer_get_data(read_buf, 0, READBACK_SIZE_BYTES)
			_on_torque_readback_async(raw)
	else:
		_readback_primed = true


func _on_torque_readback_async(raw: PackedByteArray) -> void:
	if raw.size() < READBACK_SIZE_BYTES:
		return
	var torque_fp: int = raw.decode_s32(0)
	var impacts: int = raw.decode_s32(4)
	var bucket_cnt: int = raw.decode_s32(8)
	var trough_cnt: int = raw.decode_s32(12)
	var active_cnt: int = raw.decode_s32(16)
	var overflow_cnt: int = raw.decode_s32(20)

	var torque_nm: float = float(torque_fp) * FP_INV_SCALE
	call_deferred("_apply_readback_on_main_thread", torque_nm, impacts, bucket_cnt, trough_cnt, active_cnt, overflow_cnt)


func _apply_readback_on_main_thread(
	torque_nm: float,
	impacts: int,
	bucket_cnt: int,
	trough_cnt: int,
	active_cnt: int,
	overflow_cnt: int
) -> void:
	_last_torque_nm = torque_nm
	_last_impact_cells = impacts
	_last_bucket_particles = bucket_cnt
	_last_trough_particles = trough_cnt
	_last_active_particles = active_cnt
	_last_overflow_particles = overflow_cnt

	if waterwheel_rig != null and absf(torque_nm) > 1e-5:
		waterwheel_rig.apply_fluid_torque_impulse(torque_nm, _last_dt)


func spawn_water_ball(origin: Vector3, dir: Vector3) -> void:
	var n_dir: Vector3 = dir.normalized()
	if n_dir.length_squared() < 0.01:
		n_dir = Vector3(1.0, -0.1, 0.0).normalized()

	# Keep spawn inside domain bounds
	var clamped_origin := Vector3(
		clampf(origin.x, domain_min.x + 0.6, domain_min.x + domain_size.x - 0.6),
		clampf(origin.y, domain_min.y + 0.6, domain_min.y + domain_size.y - 0.6),
		clampf(origin.z, domain_min.z + 0.6, domain_min.z + domain_size.z - 0.6)
	)
	_pending_magic_origin = clamped_origin
	_pending_magic_vel = n_dir * 11.5
	_pending_magic_radius = 0.44
	_pending_magic_trigger = true

	# Couple water-ball momentum directly into any Jolt dynamic crates along the blast cone
	for crate in dynamic_crates:
		if crate == null or not is_instance_valid(crate):
			continue
		var to_crate: Vector3 = crate.global_position - clamped_origin
		var along: float = to_crate.dot(n_dir)
		if along > 0.2 and along < 12.0:
			var perp_dist: float = (to_crate - n_dir * along).length()
			if perp_dist < 1.35:
				var falloff: float = clampf(1.0 - perp_dist / 1.35, 0.2, 1.0)
				var impact_impulse: Vector3 = (n_dir * 18.0 + Vector3(0.0, 3.2, 0.0)) * falloff
				var hit_offset := Vector3(0.0, 0.22, 0.0)
				crate.apply_impulse(impact_impulse, hit_offset)


func set_source_flow_rate(rate: float) -> void:
	source_flow_rate = clampf(rate, 0.0, 3.0)


func set_sluice_open(is_open: bool) -> void:
	sluice_open = is_open


func get_particle_buffer_rid() -> RID:
	return _particle_buffer


func get_particle_count() -> int:
	return max_particles


func get_ledger() -> Object:
	if _using_gdext_ledger and _gdext_ledger != null:
		return _gdext_ledger
	return _fallback_ledger


func get_telemetry() -> Dictionary:
	var wheel_omega: float = waterwheel_rig.get_angular_velocity_rad_s() if waterwheel_rig != null else 0.0
	var wheel_revs: float = waterwheel_rig.get_total_revolutions() if waterwheel_rig != null else 0.0
	var wheel_power: float = waterwheel_rig.get_power_watts() if waterwheel_rig != null else 0.0

	var bucket_l: float = _fallback_ledger.bucket_volume_l
	var trough_l: float = _fallback_ledger.trough_volume_l
	var overflow_l: float = _fallback_ledger.overflow_volume_l
	if _using_gdext_ledger and _gdext_ledger != null and _gdext_ledger.has_method("get_container_volume"):
		bucket_l = maxf(float(_gdext_ledger.call("get_container_volume", "bucket")), 0.0)
		trough_l = maxf(float(_gdext_ledger.call("get_container_volume", "trough")), 0.0)
		overflow_l = maxf(float(_gdext_ledger.call("get_overflow_liters")), 0.0)

	# Blend particle-counted fluid volume with ledger volume for live HUD telemetry
	var particle_trough_l: float = float(_last_trough_particles) * LITERS_PER_PARTICLE
	var particle_bucket_l: float = float(_last_bucket_particles) * LITERS_PER_PARTICLE

	return {
		"active_particles": _last_active_particles,
		"max_particles": max_particles,
		"wheel_torque_nm": _last_torque_nm,
		"wheel_impact_cells": _last_impact_cells,
		"wheel_omega_rad_s": wheel_omega,
		"wheel_revolutions": wheel_revs,
		"wheel_power_w": wheel_power,
		"bucket_particles": _last_bucket_particles,
		"trough_particles": _last_trough_particles,
		"overflow_particles": _last_overflow_particles,
		"bucket_volume_l": maxf(bucket_l, particle_bucket_l),
		"trough_volume_l": maxf(trough_l, particle_trough_l),
		"overflow_volume_l": overflow_l,
		"sluice_open": sluice_open,
		"source_flow_rate": source_flow_rate,
		"using_gdext_ledger": _using_gdext_ledger,
		"ledger_status": "Rust gdext SeedFluidLedgerNode" if _using_gdext_ledger else "GDScript 回退模式 (运行 cargo build 启用 Rust gdext)"
	}


func _exit_tree() -> void:
	if _gpu_ready:
		RenderingServer.call_on_render_thread(_free_gpu_resources)


func _free_gpu_resources() -> void:
	if _rd == null:
		return
	for rid in [
		_clear_set, _p2g_set, _grid_set, _g2p_set,
		_clear_pipeline, _p2g_pipeline, _grid_pipeline, _g2p_pipeline,
		_clear_shader, _p2g_shader, _grid_shader, _g2p_shader,
		_ubo_buffer, _particle_buffer, _grid_fixed_buffer, _grid_float_buffer,
		_solid_buffer, _torque_buffer
	]:
		if rid.is_valid():
			_rd.free_rid(rid)
	for rb in _readback_buffers:
		if rb.is_valid():
			_rd.free_rid(rb)
	_readback_buffers.clear()
	_gpu_ready = false
