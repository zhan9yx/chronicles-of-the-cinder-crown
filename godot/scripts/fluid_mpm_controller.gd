class_name FluidMPMController
extends Node

## M2 Forward+ MLS-MPM Fluid Controller built on FluidGpuContract, FluidStepQueue,
## FluidTilePool, and RdLifetime.
## Enforces strict ticketed conservation (zero synthetic key-press water addition,
## zero fake crate blast-cone impulses, zero max() telemetry inflation), async
## ring-buffered readback with zero per-frame full-buffer sync, and 0-RID-leak
## teardown even with in-flight SUBMITTED ring slots.

# Pure conservation accounting helper used when Rust SeedFluidLedgerNode is not loaded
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


const SHADER_PATHS: Dictionary = {
	"clear": "res://shaders/mpm_clear_grid.glsl",
	"p2g": "res://shaders/mpm_p2g.glsl",
	"grid_update": "res://shaders/mpm_grid_update.glsl",
	"g2p": "res://shaders/mpm_g2p.glsl",
	"reduce": "res://shaders/mpm_reduce.glsl",
}

const DEFAULT_READBACK_SLOTS: int = 3
const DEFAULT_MAX_COLLIDERS: int = 64
const DEFAULT_MAX_BODY_RECORDS: int = 64
const DEFAULT_MAX_SPAWNS_PER_STEP: int = 512

@export var max_particles: int = 16384
@export var quality_tier: String = "medium"
@export var tile_interior_dim: int = 16
@export var halo_cells: int = 3
@export var domain_min: Vector3 = Vector3(-5.0, 0.0, -5.0)
@export var domain_size: Vector3 = Vector3(10.0, 10.0, 10.0)
@export var cell_size_m: float = 0.125
@export var gravity_y: float = -9.81
@export var bulk_modulus: float = 2500.0
@export var viscosity: float = 0.01
@export var rest_density: float = 1000.0
@export var gamma_eos: float = 7.0
@export var cfl_max: float = 0.5
@export var particle_mass_kg: float = 0.125
@export var source_position: Vector3 = Vector3(-3.85, 6.42, 0.0)
@export var source_velocity: Vector3 = Vector3(2.80, -0.15, 0.0)
@export var source_radius: float = 0.36
@export var source_flow_rate: float = 1.35
@export var sluice_open: bool = true
@export var substeps_per_tick: int = 2

var waterwheel_rig: WaterwheelRig = null
var bucket_controller: BucketController = null
var compositor_effect: FluidCompositorEffect = null
var dynamic_crates: Array[RigidBody3D] = []

var _rd: RenderingDevice = null
var _direct_rd_mode: bool = false
var _lifetime: RdLifetime = RdLifetime.new()
var _tile_pool: FluidTilePool = FluidTilePool.new("medium", 16)
var _step_queue: FluidStepQueue = FluidStepQueue.new(DEFAULT_READBACK_SLOTS, 1)

var _static_generation: int = 0
var _gpu_ready: bool = false
var _is_cleaned_up: bool = false
var _frame_index: int = 0
var _sim_time: float = 0.0
var _sim_tick: int = 0
var _sim_seq: int = 0

var _clear_shader: RID = RID()
var _p2g_shader: RID = RID()
var _grid_shader: RID = RID()
var _g2p_shader: RID = RID()
var _reduce_shader: RID = RID()

var _clear_pipeline: RID = RID()
var _p2g_pipeline: RID = RID()
var _grid_pipeline: RID = RID()
var _g2p_pipeline: RID = RID()
var _reduce_pipeline: RID = RID()

var _ubo_buffer: RID = RID()
var _particle_buffer: RID = RID()
var _grid_fixed_buffer: RID = RID()
var _grid_float_buffer: RID = RID()
var _tile_buffer: RID = RID()
var _spawn_buffer: RID = RID()
var _collider_buffer: RID = RID()
var _body_accum_buffer: RID = RID()
var _diag_buffer: RID = RID()
var _reduce_output_buffer: RID = RID()

var _clear_set: RID = RID()
var _p2g_set: RID = RID()
var _grid_set: RID = RID()
var _g2p_set: RID = RID()
var _reduce_set: RID = RID()

var _allocated_tile_slots: int = 1
var _allocated_cells_per_tile: int = 0
var _allocated_total_cells: int = 0
var _allocated_max_colliders: int = DEFAULT_MAX_COLLIDERS
var _allocated_max_body_records: int = DEFAULT_MAX_BODY_RECORDS
var _allocated_max_spawns: int = DEFAULT_MAX_SPAWNS_PER_STEP
var _reduce_output_bytes: int = 0

# Pending authorized spawn queue (strictly requires a real WaterStore/WaterBudgetLedger ticket)
var _authorized_spawn_queue: Array[Dictionary] = []
var _rejected_unbudgeted_spawns: int = 0

# Cached honest telemetry updated strictly from consumed GPU/CPU reduction readbacks
var _last_sim_params: Dictionary = {}
var _last_reduction_header: Dictionary = {}
var _last_reduction_flags: int = FluidGpuContract.FLAG_OK
var _last_total_mass_kg: float = 0.0
var _last_torque_nm: float = 0.0
var _last_impact_cells: int = 0
var _last_bucket_particles: int = 0
var _last_trough_particles: int = 0
var _last_active_particles: int = 0
var _last_overflow_particles: int = 0
var _last_dt: float = 1.0 / 60.0
var _max_written_particle_slot: int = 0
var _pending_spawn_particles: int = 0

# Dynamic GDExtension handles (NEVER statically typed as Seed*Node)
var _gdext_ledger: Object = null
var _gdext_exchange: Object = null
var _fallback_ledger: FallbackFluidLedger = FallbackFluidLedger.new()
var _using_gdext_ledger: bool = false
var _using_gdext_exchange: bool = false


func _ready() -> void:
	_tile_pool = FluidTilePool.new(quality_tier, tile_interior_dim)
	_tile_pool.set_halo_cells(halo_cells)
	_step_queue.set_cpu_fallback_handler(Callable(self, "_handle_cpu_reference_fallback"))
	_init_gdext_backends()
	if DisplayServer.get_name() != "headless":
		RenderingServer.call_on_render_thread(_init_gpu_resources_render_thread)


func _init_gdext_backends() -> void:
	if ClassDB.class_exists(&"SeedFluidLedgerNode"):
		var ledger_inst: Object = ClassDB.instantiate(&"SeedFluidLedgerNode")
		if ledger_inst != null:
			_gdext_ledger = ledger_inst
			if ledger_inst is Node:
				add_child(ledger_inst as Node)
			if _gdext_ledger.has_method("register_container"):
				_gdext_ledger.call("register_container", "bucket", 28.0, 0.0)
				_gdext_ledger.call("register_container", "trough", 180.0, 0.0)
			_using_gdext_ledger = true
	if not _using_gdext_ledger:
		_fallback_ledger.reset()

	if ClassDB.class_exists(&"SeedFluidExchangeNode"):
		var ex_inst: Object = ClassDB.instantiate(&"SeedFluidExchangeNode")
		if ex_inst != null:
			_gdext_exchange = ex_inst
			if ex_inst is Node:
				add_child(ex_inst as Node)
			_using_gdext_exchange = true


func set_quality_tier(tier: String) -> Dictionary:
	var cfg: Dictionary = _tile_pool.configure_quality_tier(tier)
	quality_tier = str(cfg.get("quality_tier", "medium"))
	return cfg


func get_tile_pool() -> FluidTilePool:
	return _tile_pool


func get_step_queue() -> FluidStepQueue:
	return _step_queue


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
	_sync_compositor_particle_state()


func _sync_compositor_particle_state() -> void:
	if _is_cleaned_up or compositor_effect == null:
		return
	if not _gpu_ready or not _particle_buffer.is_valid():
		compositor_effect.set_particle_buffer(RID(), 0, 0)
		return
	var live_active: int = maxi(_last_active_particles, _pending_spawn_particles)
	var scan_limit: int = 0
	if live_active > 0:
		scan_limit = mini(maxi(_max_written_particle_slot, live_active), max_particles)
	compositor_effect.set_particle_buffer(_particle_buffer, live_active, scan_limit)


func initialize_with_rd(rd: RenderingDevice, config: Dictionary = {}) -> bool:
	if _is_cleaned_up or rd == null:
		return false
	if _gpu_ready:
		return true
	_direct_rd_mode = true
	_rd = rd

	if config.has("quality_tier"):
		set_quality_tier(str(config["quality_tier"]))
	if config.has("max_particles"):
		max_particles = maxi(int(config["max_particles"]), 64)
	if config.has("tile_interior_dim"):
		tile_interior_dim = maxi(int(config["tile_interior_dim"]), 4)
	if config.has("halo_cells"):
		halo_cells = maxi(int(config["halo_cells"]), 2)
	if config.has("tile_slots"):
		_allocated_tile_slots = maxi(int(config["tile_slots"]), 1)
	if config.has("max_colliders"):
		_allocated_max_colliders = maxi(int(config["max_colliders"]), 1)
	if config.has("max_body_records"):
		_allocated_max_body_records = maxi(int(config["max_body_records"]), 1)
	if config.has("max_spawns"):
		_allocated_max_spawns = maxi(int(config["max_spawns"]), 1)
	if config.has("cell_size_m"):
		cell_size_m = maxf(float(config["cell_size_m"]), 0.01)

	_tile_pool = FluidTilePool.new(quality_tier, tile_interior_dim)
	_tile_pool.set_halo_cells(halo_cells)
	_step_queue.set_cpu_fallback_handler(Callable(self, "_handle_cpu_reference_fallback"))
	return _allocate_gpu_resources()


func _init_gpu_resources_render_thread() -> void:
	if _is_cleaned_up or _gpu_ready:
		return
	_direct_rd_mode = false
	_rd = RenderingServer.get_rendering_device()
	if _rd == null:
		return
	_allocate_gpu_resources()


func _compile_compute_shader(path: String) -> RID:
	if _rd == null:
		return RID()
	var spirv: RDShaderSPIRV = null
	var res: Resource = load(path)
	if res != null and res is RDShaderFile:
		spirv = (res as RDShaderFile).get_spirv()
	else:
		var abs_path: String = ProjectSettings.globalize_path(path)
		if FileAccess.file_exists(abs_path):
			var raw_src: String = FileAccess.get_file_as_string(abs_path)
			var cleaned: String = raw_src
			if cleaned.begins_with("#[compute]"):
				var nl: int = cleaned.find("\n")
				cleaned = cleaned.substr(nl + 1) if nl >= 0 else ""
			var shader_src := RDShaderSource.new()
			shader_src.source_compute = cleaned
			spirv = _rd.shader_compile_spirv_from_source(shader_src)

	if spirv == null or not spirv.compile_error_compute.is_empty():
		var err_str: String = spirv.compile_error_compute if spirv != null else "null_spirv"
		push_error("FluidMPMController: Shader compile error in " + path + ": " + err_str)
		return RID()
	return _rd.shader_create_from_spirv(spirv)


func _make_uniform(u_type: RenderingDevice.UniformType, binding: int, rid: RID) -> RDUniform:
	var u := RDUniform.new()
	u.uniform_type = u_type
	u.binding = binding
	u.add_id(rid)
	return u


func _allocate_gpu_resources() -> bool:
	if _rd == null or _is_cleaned_up:
		return false

	_static_generation = _lifetime.acquire_epoch()

	_clear_shader = _compile_compute_shader(str(SHADER_PATHS["clear"]))
	_p2g_shader = _compile_compute_shader(str(SHADER_PATHS["p2g"]))
	_grid_shader = _compile_compute_shader(str(SHADER_PATHS["grid_update"]))
	_g2p_shader = _compile_compute_shader(str(SHADER_PATHS["g2p"]))
	_reduce_shader = _compile_compute_shader(str(SHADER_PATHS["reduce"]))

	for sh_rid: RID in [_clear_shader, _p2g_shader, _grid_shader, _g2p_shader, _reduce_shader]:
		if sh_rid.is_valid():
			_lifetime.track_rid(RdLifetime.CATEGORY_SHADER, sh_rid, _static_generation)

	if not (
		_clear_shader.is_valid()
		and _p2g_shader.is_valid()
		and _grid_shader.is_valid()
		and _g2p_shader.is_valid()
		and _reduce_shader.is_valid()
	):
		_lifetime.retire(_rd, _static_generation)
		_clear_local_handles()
		_static_generation = 0
		return false

	_clear_pipeline = _rd.compute_pipeline_create(_clear_shader)
	_p2g_pipeline = _rd.compute_pipeline_create(_p2g_shader)
	_grid_pipeline = _rd.compute_pipeline_create(_grid_shader)
	_g2p_pipeline = _rd.compute_pipeline_create(_g2p_shader)
	_reduce_pipeline = _rd.compute_pipeline_create(_reduce_shader)

	for pipe_rid: RID in [_clear_pipeline, _p2g_pipeline, _grid_pipeline, _g2p_pipeline, _reduce_pipeline]:
		_lifetime.track_rid(RdLifetime.CATEGORY_PIPELINE, pipe_rid, _static_generation)

	var dim_halo: int = tile_interior_dim + 2 * halo_cells
	_allocated_cells_per_tile = dim_halo * dim_halo * dim_halo
	_allocated_total_cells = maxi(_allocated_tile_slots, 1) * _allocated_cells_per_tile
	var out_record_cap: int = _allocated_max_body_records + 1
	_reduce_output_bytes = FluidGpuContract.REDUCE_HEADER_BYTES + out_record_cap * FluidGpuContract.REDUCE_RECORD_BYTES

	var init_ubo := PackedByteArray()
	init_ubo.resize(FluidGpuContract.SIM_PARAMS_BYTES)
	_ubo_buffer = _rd.uniform_buffer_create(FluidGpuContract.SIM_PARAMS_BYTES, init_ubo)

	var particle_bytes := PackedByteArray()
	particle_bytes.resize(max_particles * FluidGpuContract.PARTICLE_BYTES)
	_particle_buffer = _rd.storage_buffer_create(particle_bytes.size(), particle_bytes)

	var grid_fixed_bytes: int = _allocated_total_cells * 16
	_grid_fixed_buffer = _rd.storage_buffer_create(grid_fixed_bytes)

	var grid_float_bytes: int = _allocated_total_cells * 16
	_grid_float_buffer = _rd.storage_buffer_create(grid_float_bytes)

	var default_tile: PackedByteArray = FluidGpuContract.pack_tile({
		"origin_cell": Vector3i.ZERO,
		"tile_id": 0,
		"interior_dim": tile_interior_dim,
		"halo_cells": halo_cells,
		"dim_with_halo": dim_halo,
		"grid_cell_offset": 0,
	})
	var tile_bytes := PackedByteArray()
	tile_bytes.resize(maxi(_allocated_tile_slots, 1) * FluidGpuContract.TILE_DESCRIPTOR_BYTES)
	for b_i: int in range(default_tile.size()):
		tile_bytes[b_i] = default_tile[b_i]
	_tile_buffer = _rd.storage_buffer_create(tile_bytes.size(), tile_bytes)

	var spawn_bytes := PackedByteArray()
	spawn_bytes.resize(_allocated_max_spawns * FluidGpuContract.SPAWN_PARTICLE_BYTES)
	_spawn_buffer = _rd.storage_buffer_create(spawn_bytes.size(), spawn_bytes)

	var col_bytes := PackedByteArray()
	col_bytes.resize(_allocated_max_colliders * FluidGpuContract.COLLIDER_DESC_BYTES)
	_collider_buffer = _rd.storage_buffer_create(col_bytes.size(), col_bytes)

	var accum_bytes := PackedByteArray()
	accum_bytes.resize(_allocated_max_body_records * FluidGpuContract.BODY_IMPULSE_ACCUM_BYTES)
	_body_accum_buffer = _rd.storage_buffer_create(accum_bytes.size(), accum_bytes)

	var diag_bytes := PackedByteArray()
	diag_bytes.resize(FluidGpuContract.DIAGNOSTICS_BYTES)
	_diag_buffer = _rd.storage_buffer_create(diag_bytes.size(), diag_bytes)

	var reduce_bytes := PackedByteArray()
	reduce_bytes.resize(_reduce_output_bytes)
	_reduce_output_buffer = _rd.storage_buffer_create(reduce_bytes.size(), reduce_bytes)

	for buf_rid: RID in [
		_ubo_buffer,
		_particle_buffer,
		_grid_fixed_buffer,
		_grid_float_buffer,
		_tile_buffer,
		_spawn_buffer,
		_collider_buffer,
		_body_accum_buffer,
		_diag_buffer,
		_reduce_output_buffer,
	]:
		_lifetime.track_rid(RdLifetime.CATEGORY_BUFFER, buf_rid, _static_generation)

	# Allocate ring-buffered readback storage buffers inside FluidStepQueue
	if not _step_queue.allocate_rd_buffers(_rd, _lifetime, _reduce_output_bytes):
		_lifetime.retire(_rd, _static_generation)
		_clear_local_handles()
		_static_generation = 0
		return false

	# Bind exact frozen shader binding indices (set = 0)
	_clear_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _grid_fixed_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _body_accum_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _diag_buffer),
	], _clear_shader, 0)

	_p2g_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _particle_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_fixed_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _tile_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _spawn_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 5, _diag_buffer),
	], _p2g_shader, 0)

	_grid_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _grid_fixed_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _tile_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _collider_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 5, _body_accum_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 6, _diag_buffer),
	], _grid_shader, 0)

	_g2p_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _particle_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _grid_float_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _tile_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _diag_buffer),
	], _g2p_shader, 0)

	_reduce_set = _rd.uniform_set_create([
		_make_uniform(RenderingDevice.UNIFORM_TYPE_UNIFORM_BUFFER, 0, _ubo_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 1, _particle_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 2, _body_accum_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 3, _diag_buffer),
		_make_uniform(RenderingDevice.UNIFORM_TYPE_STORAGE_BUFFER, 4, _reduce_output_buffer),
	], _reduce_shader, 0)

	for set_rid: RID in [_clear_set, _p2g_set, _grid_set, _g2p_set, _reduce_set]:
		_lifetime.track_rid(RdLifetime.CATEGORY_UNIFORM_SET, set_rid, _static_generation)

	_gpu_ready = true
	_sync_compositor_particle_state()
	return true


func submit_authorized_spawn_ticket(ticket: Dictionary, spawns: Array) -> bool:
	var authorized: bool = bool(ticket.get("authorized", false))
	var budget_mass_mg: int = int(ticket.get("budget_mass_mg", 0))
	if not authorized or budget_mass_mg <= 0 or spawns.is_empty():
		_rejected_unbudgeted_spawns += 1
		return false
	_authorized_spawn_queue.append({
		"ticket": ticket.duplicate(true),
		"spawns": spawns.duplicate(true),
	})
	return true


func spawn_water_ball(_origin: Vector3, _dir: Vector3) -> void:
	# M2 Zero-Fake-Physics policy: unbudgeted water injection and synthetic crate
	# impulses are prohibited. Water injection requires an authorized WaterStore /
	# WaterBudgetLedger ticket submitted via submit_authorized_spawn_ticket().
	_rejected_unbudgeted_spawns += 1


func dispatch_step_ticket(
	ticket: Dictionary,
	tiles: Array = [],
	bodies: Array = [],
	spawns: Array = []
) -> int:
	if _is_cleaned_up or not _gpu_ready or _rd == null:
		return -1

	var fence_id: int = _step_queue.record_step(ticket, tiles, bodies)
	if fence_id < 0:
		# Queue congested -> CPU fallback already executed & ticket invalidated
		_consume_fallback_results()
		return -1

	var slot: Dictionary = _step_queue.get_slot_by_fence(fence_id)
	var slot_id: int = int(slot.get("slot_id", -1))
	var rb_buf: RID = _step_queue.get_slot_buffer_rid(slot_id)
	var sub_count: int = maxi(int(ticket.get("substep_count", substeps_per_tick)), 1)
	var sub_dt: float = float(ticket.get("substep_dt_s", minf(_last_dt / float(sub_count), 0.0085)))

	# Upload optional tile, collider, body-accumulator, and authorized spawn buffers
	var active_tiles: int = _upload_tiles(tiles)
	var collider_count: int = _upload_colliders_and_accums(bodies)
	var spawn_start: int = int(ticket.get("spawn_range_start", 0))
	var spawn_count: int = _upload_spawns(spawns)
	if spawn_count > 0:
		_pending_spawn_particles = mini(_pending_spawn_particles + spawn_count, max_particles)
		_sync_compositor_particle_state()

	var dim_halo: int = tile_interior_dim + 2 * halo_cells
	var cells_per_tile: int = dim_halo * dim_halo * dim_halo
	var total_cells: int = mini(active_tiles * cells_per_tile, _allocated_total_cells)
	var out_rec_cap: int = _allocated_max_body_records + 1

	var cell_groups: int = maxi(FluidGpuContract.compute_workgroup_count(total_cells), 1)
	var particle_groups: int = maxi(FluidGpuContract.compute_workgroup_count(max_particles), 1)

	for s: int in range(sub_count):
		var params: Dictionary = {
			"domain_origin": domain_min,
			"cell_size_m": cell_size_m,
			"inv_cell_size_m": 1.0 / maxf(cell_size_m, 1e-6),
			"substep_dt_s": sub_dt,
			"gravity_y_m_s2": gravity_y,
			"cfl_max": cfl_max,
			"rest_density_kg_m3": rest_density,
			"bulk_modulus_pa": bulk_modulus,
			"gamma_eos": gamma_eos,
			"viscosity_pa_s": viscosity,
			"particle_mass_kg": particle_mass_kg,
			"particle_volume_m3": particle_mass_kg / maxf(rest_density, 1e-3),
			"max_density_ratio": 2.5,
			"fp_scale": 10000.0,
			"epoch": int(slot.get("epoch", _step_queue.get_active_epoch())),
			"tick": int(slot.get("tick", _sim_tick)),
			"seq": int(slot.get("seq", _sim_seq)),
			"substep": s,
			"inject_target_substep": 0,
			"active_tile_count": active_tiles,
			"particle_capacity": max_particles,
			"active_particle_count": _last_active_particles,
			"collider_count": collider_count,
			"boundary_record_count": mini(collider_count, _allocated_max_body_records),
			"tile_interior_dim": tile_interior_dim,
			"halo_cells": halo_cells,
			"tile_dim_with_halo": dim_halo,
			"cells_per_tile": cells_per_tile,
			"spawn_range_start": spawn_start,
			"spawn_range_count": spawn_count if s == 0 else 0,
			"collider_range_start": 0,
			"collider_range_count": collider_count,
			"output_record_capacity": out_rec_cap,
			"total_grid_cells": total_cells,
			"flags_init": FluidGpuContract.FLAG_OK,
			"unit_code": FluidGpuContract.REDUCE_UNIT_CODE_SI,
			"max_fp_abs": 1.0e9,
			"min_j_ratio": 0.4,
			"max_j_ratio": 2.0,
			"wall_friction": 0.08,
			"domain_size": domain_size,
			"boundary_margin_cells": 1.0,
		}
		_last_sim_params = params.duplicate(true)
		var ubo_bytes: PackedByteArray = FluidGpuContract.pack_sim_params(params)
		_rd.buffer_update(_ubo_buffer, 0, ubo_bytes.size(), ubo_bytes)

		var cl: int = _rd.compute_list_begin()

		_rd.compute_list_bind_compute_pipeline(cl, _clear_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _clear_set, 0)
		_rd.compute_list_dispatch(cl, cell_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		_rd.compute_list_bind_compute_pipeline(cl, _p2g_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _p2g_set, 0)
		_rd.compute_list_dispatch(cl, particle_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		_rd.compute_list_bind_compute_pipeline(cl, _grid_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _grid_set, 0)
		_rd.compute_list_dispatch(cl, cell_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		_rd.compute_list_bind_compute_pipeline(cl, _g2p_pipeline)
		_rd.compute_list_bind_uniform_set(cl, _g2p_set, 0)
		_rd.compute_list_dispatch(cl, particle_groups, 1, 1)
		_rd.compute_list_add_barrier(cl)

		if s == sub_count - 1:
			_rd.compute_list_bind_compute_pipeline(cl, _reduce_pipeline)
			_rd.compute_list_bind_uniform_set(cl, _reduce_set, 0)
			_rd.compute_list_dispatch(cl, 1, 1, 1)
			_rd.compute_list_add_barrier(cl)

		_rd.compute_list_end()

	# Copy compact reduction output into this slot's ring readback buffer (NO full-buffer sync!)
	if rb_buf.is_valid():
		_rd.buffer_copy(_reduce_output_buffer, rb_buf, 0, 0, _reduce_output_bytes)
		if not _direct_rd_mode and _rd.has_method("buffer_get_data_async"):
			_rd.call(
				"buffer_get_data_async",
				rb_buf,
				Callable(self, "_on_slot_readback_async").bind(fence_id),
				0,
				_reduce_output_bytes
			)

	return fence_id


func _on_slot_readback_async(raw: PackedByteArray, fence_id: int) -> void:
	if _is_cleaned_up or not is_instance_valid(self):
		return
	_step_queue.mark_slot_ready(fence_id, raw, _frame_index)


func poll_completed_steps(current_frame: int = -1) -> Array[Dictionary]:
	if _is_cleaned_up:
		return []
	var consumed: Array[Dictionary] = _step_queue.poll_ready(current_frame)
	for slot: Dictionary in consumed:
		var raw: PackedByteArray = slot.get("readback_bytes", PackedByteArray()) as PackedByteArray
		_apply_reduction_bytes(raw, int(slot.get("epoch", 0)), int(slot.get("tick", 0)))
	_step_queue.recycle_retired_slots()
	return consumed


func _consume_fallback_results() -> void:
	var fallbacks: Array[Dictionary] = _step_queue.drain_fallback_results()
	for fb: Dictionary in fallbacks:
		var raw: PackedByteArray = fb.get("readback_bytes", PackedByteArray()) as PackedByteArray
		_apply_reduction_bytes(raw, int(fb.get("epoch", 0)), int(fb.get("tick", 0)))


func _apply_reduction_bytes(raw: PackedByteArray, expected_epoch: int, expected_tick: int) -> void:
	if raw.is_empty():
		return
	var unpacked: Dictionary = FluidGpuContract.unpack_reduction_output(raw)
	if not bool(unpacked.get("ok", false)):
		return
	var hdr: Dictionary = unpacked.get("header", {}) as Dictionary
	var recs: Array = unpacked.get("records", []) as Array
	_last_reduction_header = hdr.duplicate(true)
	_last_reduction_flags = int(hdr.get("flags", FluidGpuContract.FLAG_OK))
	_last_active_particles = maxi(int(hdr.get("count", _last_active_particles)), 0)
	_pending_spawn_particles = 0
	if _last_active_particles <= 0:
		_max_written_particle_slot = 0
	_sync_compositor_particle_state()

	if not recs.is_empty():
		var summary: Dictionary = recs[0] as Dictionary
		_last_total_mass_kg = float(summary.get("crossed_mass_kg", 0.0))

	if _using_gdext_exchange and _gdext_exchange != null and _gdext_exchange.has_method("ingest_gpu_readback_bytes"):
		_gdext_exchange.call("ingest_gpu_readback_bytes", raw, expected_epoch, expected_tick)


func _handle_cpu_reference_fallback(ticket: Dictionary, _tiles: Array, _bodies: Array) -> Dictionary:
	if _using_gdext_exchange and _gdext_exchange != null and _gdext_exchange.has_method("step_reference_json"):
		var spec: Dictionary = {
			"epoch": int(ticket.get("epoch", _step_queue.get_active_epoch())),
			"tick": int(ticket.get("tick", _sim_tick)),
			"seq": int(ticket.get("seq", _sim_seq)),
			"substep": 0,
			"dtS": float(ticket.get("substep_dt_s", 0.002)),
			"channels": ticket.get("channels", []),
		}
		var out_str: String = str(_gdext_exchange.call("step_reference_json", JSON.stringify(spec)))
		var parsed: Variant = JSON.parse_string(out_str)
		if parsed is Dictionary:
			var d: Dictionary = parsed as Dictionary
			var arr: Variant = d.get("readbackBytes", [])
			if arr is Array:
				var raw_arr: Array = arr as Array
				var packed := PackedByteArray()
				packed.resize(raw_arr.size())
				for i: int in range(raw_arr.size()):
					packed[i] = int(raw_arr[i]) & 0xFF
				return {"readback_bytes": packed, "source": "gdext_cpu_reference"}
	return {"source": "gdscript_cpu_reference"}


func _upload_tiles(tiles: Array) -> int:
	if tiles.is_empty():
		return 1
	var count: int = mini(tiles.size(), _allocated_tile_slots)
	var bytes := PackedByteArray()
	bytes.resize(count * FluidGpuContract.TILE_DESCRIPTOR_BYTES)
	for i: int in range(count):
		var packed: PackedByteArray = FluidGpuContract.pack_tile(tiles[i] as Dictionary)
		var off: int = i * FluidGpuContract.TILE_DESCRIPTOR_BYTES
		for b: int in range(packed.size()):
			bytes[off + b] = packed[b]
	_rd.buffer_update(_tile_buffer, 0, bytes.size(), bytes)
	return count


func _upload_colliders_and_accums(bodies: Array) -> int:
	if bodies.is_empty():
		return 0
	var count: int = mini(bodies.size(), _allocated_max_colliders)
	var col_bytes := PackedByteArray()
	col_bytes.resize(count * FluidGpuContract.COLLIDER_DESC_BYTES)
	var accum_count: int = mini(count, _allocated_max_body_records)
	var accum_bytes := PackedByteArray()
	accum_bytes.resize(accum_count * FluidGpuContract.BODY_IMPULSE_ACCUM_BYTES)

	for i: int in range(count):
		var bd: Dictionary = bodies[i] as Dictionary
		var c_packed: PackedByteArray = FluidGpuContract.pack_collider(bd)
		var c_off: int = i * FluidGpuContract.COLLIDER_DESC_BYTES
		for b: int in range(c_packed.size()):
			col_bytes[c_off + b] = c_packed[b]
		if i < accum_count:
			var a_packed: PackedByteArray = FluidGpuContract.pack_body_accum(bd)
			var a_off: int = i * FluidGpuContract.BODY_IMPULSE_ACCUM_BYTES
			for b: int in range(a_packed.size()):
				accum_bytes[a_off + b] = a_packed[b]

	_rd.buffer_update(_collider_buffer, 0, col_bytes.size(), col_bytes)
	if accum_count > 0:
		_rd.buffer_update(_body_accum_buffer, 0, accum_bytes.size(), accum_bytes)
	return count


func _upload_spawns(spawns: Array) -> int:
	if spawns.is_empty():
		return 0
	var count: int = mini(spawns.size(), _allocated_max_spawns)
	var bytes := PackedByteArray()
	bytes.resize(count * FluidGpuContract.SPAWN_PARTICLE_BYTES)
	for i: int in range(count):
		var sp_dict: Dictionary = spawns[i] as Dictionary
		var target_slot: int = int(sp_dict.get("target_particle_slot", 0))
		if target_slot >= 0:
			_max_written_particle_slot = mini(maxi(_max_written_particle_slot, target_slot + 1), max_particles)
		var packed: PackedByteArray = FluidGpuContract.pack_spawn(sp_dict)
		var off: int = i * FluidGpuContract.SPAWN_PARTICLE_BYTES
		for b: int in range(packed.size()):
			bytes[off + b] = packed[b]
	_rd.buffer_update(_spawn_buffer, 0, bytes.size(), bytes)
	return count


func _physics_process(delta: float) -> void:
	if _is_cleaned_up:
		return
	_last_dt = delta
	_sim_time += delta
	_frame_index += 1
	_sim_tick += 1

	poll_completed_steps(_frame_index)

	if not _gpu_ready or _direct_rd_mode:
		return

	# Skip idle 60Hz MPM GPU compute ticks when 0 particles are live and no spawns are queued/in-flight
	if (
		_last_active_particles <= 0
		and _pending_spawn_particles <= 0
		and _authorized_spawn_queue.is_empty()
		and _step_queue.get_inflight_count() == 0
	):
		return

	_sim_seq += 1
	var sub_count: int = maxi(substeps_per_tick, 1)
	var sub_dt: float = minf(delta / float(sub_count), 0.0085)
	var spawns_for_step: Array = []
	if not _authorized_spawn_queue.is_empty():
		var next_entry: Dictionary = _authorized_spawn_queue.pop_front() as Dictionary
		spawns_for_step = next_entry.get("spawns", []) as Array

	var ticket: Dictionary = {
		"ticket_id": "tick_%d_seq_%d" % [_sim_tick, _sim_seq],
		"epoch": _step_queue.get_active_epoch(),
		"tick": _sim_tick,
		"seq": _sim_seq,
		"substep_count": sub_count,
		"substep_dt_s": sub_dt,
		"body_generation": _step_queue.get_body_generation(),
	}
	RenderingServer.call_on_render_thread(dispatch_step_ticket.bind(ticket, [], [], spawns_for_step))


func set_source_flow_rate(rate: float) -> void:
	source_flow_rate = clampf(rate, 0.0, 3.0)


func set_sluice_open(is_open: bool) -> void:
	sluice_open = is_open


func get_particle_buffer_rid() -> RID:
	return _particle_buffer


func get_active_particle_count() -> int:
	return _last_active_particles


func get_particle_count() -> int:
	return max_particles


func get_sim_params_snapshot() -> Dictionary:
	return _last_sim_params.duplicate(true)


func get_rd_lifetime_counts() -> Dictionary:
	return _lifetime.get_active_counts()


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
		bucket_l = float(_gdext_ledger.call("get_container_volume", "bucket"))
		trough_l = float(_gdext_ledger.call("get_container_volume", "trough"))
		overflow_l = float(_gdext_ledger.call("get_overflow_liters"))

	return {
		"active_particles": _last_active_particles,
		"max_particles": max_particles,
		"total_mass_kg": _last_total_mass_kg,
		"reduction_flags": _last_reduction_flags,
		"wheel_torque_nm": _last_torque_nm,
		"wheel_impact_cells": _last_impact_cells,
		"wheel_omega_rad_s": wheel_omega,
		"wheel_revolutions": wheel_revs,
		"wheel_power_w": wheel_power,
		"bucket_particles": _last_bucket_particles,
		"trough_particles": _last_trough_particles,
		"overflow_particles": _last_overflow_particles,
		"bucket_volume_l": bucket_l,
		"trough_volume_l": trough_l,
		"overflow_volume_l": overflow_l,
		"sluice_open": sluice_open,
		"source_flow_rate": source_flow_rate,
		"quality_tier": quality_tier,
		"rejected_unbudgeted_spawns": _rejected_unbudgeted_spawns,
		"queue_stats": _step_queue.get_stats(),
		"tile_pool_stats": _tile_pool.get_pool_stats(),
		"rd_lifetime_counts": _lifetime.get_active_counts(),
		"using_gdext_ledger": _using_gdext_ledger,
		"using_gdext_exchange": _using_gdext_exchange,
		"ledger_status": "Rust gdext SeedFluidLedgerNode" if _using_gdext_ledger else "GDScript FallbackFluidLedger",
	}


func _clear_local_handles() -> void:
	_clear_set = RID()
	_p2g_set = RID()
	_grid_set = RID()
	_g2p_set = RID()
	_reduce_set = RID()
	_clear_pipeline = RID()
	_p2g_pipeline = RID()
	_grid_pipeline = RID()
	_g2p_pipeline = RID()
	_reduce_pipeline = RID()
	_ubo_buffer = RID()
	_particle_buffer = RID()
	_grid_fixed_buffer = RID()
	_grid_float_buffer = RID()
	_tile_buffer = RID()
	_spawn_buffer = RID()
	_collider_buffer = RID()
	_body_accum_buffer = RID()
	_diag_buffer = RID()
	_reduce_output_buffer = RID()
	_clear_shader = RID()
	_p2g_shader = RID()
	_grid_shader = RID()
	_g2p_shader = RID()
	_reduce_shader = RID()


func cleanup() -> void:
	if _is_cleaned_up:
		return
	_is_cleaned_up = true
	_gpu_ready = false

	if compositor_effect != null:
		compositor_effect.set_particle_buffer(RID(), 0)
		compositor_effect = null

	var rd_ref: RenderingDevice = _rd
	_rd = null

	# Retire in-flight SUBMITTED/READY ring slots and free all RD resources in
	# dependency-reverse order via RdLifetime (0 RID leaks).
	if _direct_rd_mode:
		_step_queue.shutdown_and_drain(rd_ref, _lifetime)
		if _static_generation > 0:
			_lifetime.retire(rd_ref, _static_generation)
			_static_generation = 0
		_lifetime.retire_all(rd_ref)
	else:
		_step_queue.shutdown_and_drain(null, null)
		if rd_ref != null:
			_lifetime.retire_on_render_thread(rd_ref, -1)
		else:
			_lifetime.retire_all(null)
		_static_generation = 0

	_clear_local_handles()
	_authorized_spawn_queue.clear()
	_last_active_particles = 0
	_pending_spawn_particles = 0
	_max_written_particle_slot = 0


func _exit_tree() -> void:
	cleanup()
