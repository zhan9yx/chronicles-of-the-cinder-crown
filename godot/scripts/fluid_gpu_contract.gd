class_name FluidGpuContract
extends RefCounted

## Authoritative GDScript encoder/decoder for the frozen 207A/207B M2 binary contract.
## Matches std140/std430 layouts in mpm_clear_grid.glsl, mpm_p2g.glsl,
## mpm_grid_update.glsl, mpm_g2p.glsl, mpm_reduce.glsl, and seed_core::fluid_exchange.

const WORKGROUP_SIZE: int = 64

# Frozen struct byte sizes (all 16-byte aligned)
const SIM_PARAMS_BYTES: int = 192
const PARTICLE_BYTES: int = 112
const TILE_DESCRIPTOR_BYTES: int = 64
const SPAWN_PARTICLE_BYTES: int = 48
const COLLIDER_DESC_BYTES: int = 96
const BODY_IMPULSE_ACCUM_BYTES: int = 64
const DIAGNOSTICS_BYTES: int = 32
const REDUCE_HEADER_BYTES: int = 48
const REDUCE_RECORD_BYTES: int = 64

# Frozen reduction header constants
const REDUCE_LAYOUT_VER: int = 1
const REDUCE_RECORD_STRIDE_BYTES: int = 64
const REDUCE_UNIT_CODE_SI: int = 1

# Diagnostic flag bitmask (Frozen M2 Contract)
const FLAG_OK: int = 0
const FLAG_DENSITY_OVERFLOW_SUBDIVIDE: int = 1 << 0
const FLAG_VELOCITY_CFL_REJECT: int = 1 << 1
const FLAG_CAPACITY_EXCEEDED: int = 1 << 2
const FLAG_NAN_REJECT: int = 1 << 3

# Particle flag bits
const PFLAG_ACTIVE: int = 1 << 0
const PFLAG_INJECTED: int = 1 << 1
const PFLAG_TILE_CROSSED: int = 1 << 2

# Collider shape types (mpm_grid_update.glsl)
const SHAPE_THIN_SHELL_PLANE: int = 0
const SHAPE_BOX: int = 1
const SHAPE_SPHERE: int = 2
const SHAPE_HOLLOW_CYLINDER: int = 3
const SHAPE_BOUNDARY_CROSSING_PLANE: int = 4

# Frozen MpmSimParams std140 UBO field byte offsets
const UBO_OFFSETS: Dictionary = {
	"domain_origin_dx": 0,
	"domain_origin_x": 0,
	"domain_origin_y": 4,
	"domain_origin_z": 8,
	"cell_size_m": 12,
	"step_phys": 16,
	"substep_dt_s": 16,
	"inv_cell_size_m": 20,
	"gravity_y_m_s2": 24,
	"cfl_max": 28,
	"fluid_eos": 32,
	"rest_density_kg_m3": 32,
	"bulk_modulus_pa": 36,
	"gamma_eos": 40,
	"viscosity_pa_s": 44,
	"particle_si": 48,
	"particle_mass_kg": 48,
	"particle_volume_m3": 52,
	"max_density_ratio": 56,
	"fp_scale": 60,
	"epoch_tick": 64,
	"epoch_lo": 64,
	"epoch_hi": 68,
	"tick_lo": 72,
	"tick_hi": 76,
	"step_meta": 80,
	"seq": 80,
	"substep": 84,
	"inject_target_substep": 88,
	"active_tile_count": 92,
	"counts": 96,
	"particle_capacity": 96,
	"active_particle_count": 100,
	"collider_count": 104,
	"boundary_record_count": 108,
	"tile_layout": 112,
	"tile_interior_dim": 112,
	"halo_cells": 116,
	"tile_dim_with_halo": 120,
	"cells_per_tile": 124,
	"spawn_and_collider_range": 128,
	"spawn_range_start": 128,
	"spawn_range_count": 132,
	"collider_range_start": 136,
	"collider_range_count": 140,
	"reduce_meta": 144,
	"output_record_capacity": 144,
	"total_grid_cells": 148,
	"flags_init": 152,
	"unit_code": 156,
	"solver_limits": 160,
	"max_fp_abs": 160,
	"min_j_ratio": 164,
	"max_j_ratio": 168,
	"wall_friction": 172,
	"domain_extent_pad": 176,
	"domain_size_x": 176,
	"domain_size_y": 180,
	"domain_size_z": 184,
	"boundary_margin_cells": 188,
}

# Frozen SSBO struct member offsets
const PARTICLE_OFFSETS: Dictionary = {
	"pos_mass": 0,
	"vel_foam": 16,
	"c0": 32,
	"c1": 48,
	"c2": 64,
	"thermo": 80,
	"ids_and_flags": 96,
}

const TILE_OFFSETS: Dictionary = {
	"origin_cell_and_id": 0,
	"dims_and_halo": 16,
	"particle_and_spawn": 32,
	"collider_and_flags": 48,
}

const SPAWN_OFFSETS: Dictionary = {
	"pos_mass": 0,
	"vel_lifetime": 16,
	"target_and_id": 32,
}

const COLLIDER_OFFSETS: Dictionary = {
	"body_key_and_meta": 0,
	"shape_and_flags": 16,
	"center_radius": 32,
	"half_extents_thick": 48,
	"vel_friction": 64,
	"angvel_restitution": 80,
}

const BODY_ACCUM_OFFSETS: Dictionary = {
	"key_and_flags": 0,
	"impulse_and_cnt": 16,
	"ang_and_mass": 32,
	"contact_energy": 48,
}

const DIAGNOSTICS_OFFSETS: Dictionary = {
	"flags": 0,
	"density_overflow_count": 4,
	"cfl_reject_count": 8,
	"capacity_reject_count": 12,
	"nan_reject_count": 16,
	"active_particle_count": 20,
	"tile_crossing_count": 24,
	"max_speed_fp": 28,
}

const REDUCE_HEADER_OFFSETS: Dictionary = {
	"hdr0": 0,
	"layout_ver": 0,
	"epoch_lo": 4,
	"epoch_hi": 8,
	"tick_lo": 12,
	"hdr1": 16,
	"tick_hi": 16,
	"seq": 20,
	"substep": 24,
	"count": 28,
	"hdr2": 32,
	"record_stride_bytes": 32,
	"record_count": 36,
	"flags": 40,
	"unit_code": 44,
	"records_base": 48,
}

const REDUCE_RECORD_OFFSETS: Dictionary = {
	"key_and_flags": 0,
	"body_key_lo": 0,
	"body_key_hi": 4,
	"boundary_id": 8,
	"flags": 12,
	"contact_and_mass": 16,
	"linear_impulse_and_dt": 32,
	"angular_impulse_and_energy": 48,
}


static func compute_workgroup_count(item_count: int, local_size: int = WORKGROUP_SIZE) -> int:
	if item_count <= 0:
		return 0
	var wg: int = maxi(local_size, 1)
	return int((item_count + wg - 1) / wg)


static func split_u64(value: int) -> Vector2i:
	var lo: int = value & 0xFFFFFFFF
	var hi: int = (value >> 32) & 0xFFFFFFFF
	return Vector2i(lo, hi)


static func join_u64(lo: int, hi: int) -> int:
	return ((hi & 0xFFFFFFFF) << 32) | (lo & 0xFFFFFFFF)


static func pack_sim_params(params: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(SIM_PARAMS_BYTES)

	var domain_origin: Vector3 = params.get("domain_origin", Vector3.ZERO) as Vector3
	var cell_size_m: float = float(params.get("cell_size_m", 0.1))
	var inv_cell_size_m: float = float(params.get("inv_cell_size_m", 1.0 / maxf(cell_size_m, 1e-6)))

	var substep_dt_s: float = float(params.get("substep_dt_s", 0.002))
	var gravity_y_m_s2: float = float(params.get("gravity_y_m_s2", -9.81))
	var cfl_max: float = float(params.get("cfl_max", 0.5))

	var rest_density_kg_m3: float = float(params.get("rest_density_kg_m3", 1000.0))
	var bulk_modulus_pa: float = float(params.get("bulk_modulus_pa", 2500.0))
	var gamma_eos: float = float(params.get("gamma_eos", 7.0))
	var viscosity_pa_s: float = float(params.get("viscosity_pa_s", 0.01))

	var particle_mass_kg: float = float(params.get("particle_mass_kg", 0.125))
	var particle_volume_m3: float = float(params.get("particle_volume_m3", particle_mass_kg / maxf(rest_density_kg_m3, 1e-3)))
	var max_density_ratio: float = float(params.get("max_density_ratio", 2.5))
	var fp_scale: float = float(params.get("fp_scale", 10000.0))

	var epoch_val: int = int(params.get("epoch", 0))
	var epoch_parts: Vector2i = split_u64(epoch_val)
	var epoch_lo: int = int(params.get("epoch_lo", epoch_parts.x))
	var epoch_hi: int = int(params.get("epoch_hi", epoch_parts.y))

	var tick_val: int = int(params.get("tick", 0))
	var tick_parts: Vector2i = split_u64(tick_val)
	var tick_lo: int = int(params.get("tick_lo", tick_parts.x))
	var tick_hi: int = int(params.get("tick_hi", tick_parts.y))

	var seq: int = int(params.get("seq", 0))
	var substep: int = int(params.get("substep", 0))
	var inject_target_substep: int = int(params.get("inject_target_substep", 0))
	var active_tile_count: int = int(params.get("active_tile_count", 0))

	var particle_capacity: int = int(params.get("particle_capacity", 0))
	var active_particle_count: int = int(params.get("active_particle_count", 0))
	var collider_count: int = int(params.get("collider_count", 0))
	var boundary_record_count: int = int(params.get("boundary_record_count", 0))

	var tile_interior_dim: int = int(params.get("tile_interior_dim", 16))
	var halo_cells: int = int(params.get("halo_cells", 3))
	var tile_dim_with_halo: int = int(params.get("tile_dim_with_halo", tile_interior_dim + 2 * halo_cells))
	var cells_per_tile: int = int(params.get("cells_per_tile", tile_dim_with_halo * tile_dim_with_halo * tile_dim_with_halo))

	var spawn_range_start: int = int(params.get("spawn_range_start", 0))
	var spawn_range_count: int = int(params.get("spawn_range_count", 0))
	var collider_range_start: int = int(params.get("collider_range_start", 0))
	var collider_range_count: int = int(params.get("collider_range_count", collider_count))

	var output_record_capacity: int = int(params.get("output_record_capacity", boundary_record_count + 1))
	var total_grid_cells: int = int(params.get("total_grid_cells", maxi(active_tile_count, 1) * cells_per_tile))
	var flags_init: int = int(params.get("flags_init", FLAG_OK))
	var unit_code: int = int(params.get("unit_code", REDUCE_UNIT_CODE_SI))

	var max_fp_abs: float = float(params.get("max_fp_abs", 1.0e9))
	var min_j_ratio: float = float(params.get("min_j_ratio", 0.4))
	var max_j_ratio: float = float(params.get("max_j_ratio", 2.0))
	var wall_friction: float = float(params.get("wall_friction", 0.08))

	var domain_size: Vector3 = params.get("domain_size", Vector3(10.0, 10.0, 10.0)) as Vector3
	var boundary_margin_cells: float = float(params.get("boundary_margin_cells", 1.0))

	# 0: domain_origin_dx (0..15)
	buf.encode_float(0, domain_origin.x)
	buf.encode_float(4, domain_origin.y)
	buf.encode_float(8, domain_origin.z)
	buf.encode_float(12, cell_size_m)

	# 1: step_phys (16..31)
	buf.encode_float(16, substep_dt_s)
	buf.encode_float(20, inv_cell_size_m)
	buf.encode_float(24, gravity_y_m_s2)
	buf.encode_float(28, cfl_max)

	# 2: fluid_eos (32..47)
	buf.encode_float(32, rest_density_kg_m3)
	buf.encode_float(36, bulk_modulus_pa)
	buf.encode_float(40, gamma_eos)
	buf.encode_float(44, viscosity_pa_s)

	# 3: particle_si (48..63)
	buf.encode_float(48, particle_mass_kg)
	buf.encode_float(52, particle_volume_m3)
	buf.encode_float(56, max_density_ratio)
	buf.encode_float(60, fp_scale)

	# 4: epoch_tick (64..79)
	buf.encode_u32(64, epoch_lo)
	buf.encode_u32(68, epoch_hi)
	buf.encode_u32(72, tick_lo)
	buf.encode_u32(76, tick_hi)

	# 5: step_meta (80..95)
	buf.encode_u32(80, seq)
	buf.encode_u32(84, substep)
	buf.encode_u32(88, inject_target_substep)
	buf.encode_u32(92, active_tile_count)

	# 6: counts (96..111)
	buf.encode_u32(96, particle_capacity)
	buf.encode_u32(100, active_particle_count)
	buf.encode_u32(104, collider_count)
	buf.encode_u32(108, boundary_record_count)

	# 7: tile_layout (112..127)
	buf.encode_u32(112, tile_interior_dim)
	buf.encode_u32(116, halo_cells)
	buf.encode_u32(120, tile_dim_with_halo)
	buf.encode_u32(124, cells_per_tile)

	# 8: spawn_and_collider_range (128..143)
	buf.encode_u32(128, spawn_range_start)
	buf.encode_u32(132, spawn_range_count)
	buf.encode_u32(136, collider_range_start)
	buf.encode_u32(140, collider_range_count)

	# 9: reduce_meta (144..159)
	buf.encode_u32(144, output_record_capacity)
	buf.encode_u32(148, total_grid_cells)
	buf.encode_u32(152, flags_init)
	buf.encode_u32(156, unit_code)

	# 10: solver_limits (160..175)
	buf.encode_float(160, max_fp_abs)
	buf.encode_float(164, min_j_ratio)
	buf.encode_float(168, max_j_ratio)
	buf.encode_float(172, wall_friction)

	# 11: domain_extent_pad (176..191)
	buf.encode_float(176, domain_size.x)
	buf.encode_float(180, domain_size.y)
	buf.encode_float(184, domain_size.z)
	buf.encode_float(188, boundary_margin_cells)

	return buf


static func pack_particle(p: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(PARTICLE_BYTES)
	var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
	var mass_kg: float = float(p.get("mass_kg", 0.0))
	var vel: Vector3 = p.get("velocity", Vector3.ZERO) as Vector3
	var foam: float = float(p.get("foam", 0.0))
	var c0_xyz: Vector3 = p.get("c0", Vector3.ZERO) as Vector3
	var vorticity: float = float(p.get("vorticity", 0.0))
	var c1_xyz: Vector3 = p.get("c1", Vector3.ZERO) as Vector3
	var j_ratio: float = float(p.get("j_ratio", 1.0))
	var c2_xyz: Vector3 = p.get("c2", Vector3.ZERO) as Vector3
	var age_s: float = float(p.get("age_s", 0.0))
	var density: float = float(p.get("density_kg_m3", 1000.0))
	var pressure: float = float(p.get("pressure_pa", 0.0))
	var ke_j: float = float(p.get("kinetic_energy_j", 0.5 * mass_kg * vel.length_squared()))
	var max_life: float = float(p.get("max_lifetime_s", 0.0))
	var tile_slot: int = int(p.get("tile_slot", 0))
	var particle_flags: int = int(p.get("particle_flags", PFLAG_ACTIVE if mass_kg > 0.0 else 0))
	var body_or_container_id: int = int(p.get("body_or_container_id", 0))
	var crossed_boundary_id: int = int(p.get("crossed_boundary_id", 0))

	# pos_mass (0..15)
	buf.encode_float(0, pos.x)
	buf.encode_float(4, pos.y)
	buf.encode_float(8, pos.z)
	buf.encode_float(12, mass_kg)
	# vel_foam (16..31)
	buf.encode_float(16, vel.x)
	buf.encode_float(20, vel.y)
	buf.encode_float(24, vel.z)
	buf.encode_float(28, foam)
	# c0 (32..47)
	buf.encode_float(32, c0_xyz.x)
	buf.encode_float(36, c0_xyz.y)
	buf.encode_float(40, c0_xyz.z)
	buf.encode_float(44, vorticity)
	# c1 (48..63)
	buf.encode_float(48, c1_xyz.x)
	buf.encode_float(52, c1_xyz.y)
	buf.encode_float(56, c1_xyz.z)
	buf.encode_float(60, j_ratio)
	# c2 (64..79)
	buf.encode_float(64, c2_xyz.x)
	buf.encode_float(68, c2_xyz.y)
	buf.encode_float(72, c2_xyz.z)
	buf.encode_float(76, age_s)
	# thermo (80..95)
	buf.encode_float(80, density)
	buf.encode_float(84, pressure)
	buf.encode_float(88, ke_j)
	buf.encode_float(92, max_life)
	# ids_and_flags (96..111) - strictly uvec4
	buf.encode_u32(96, tile_slot)
	buf.encode_u32(100, particle_flags)
	buf.encode_u32(104, body_or_container_id)
	buf.encode_u32(108, crossed_boundary_id)
	return buf


static func pack_tile(tile: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(TILE_DESCRIPTOR_BYTES)
	var origin_cell: Vector3i = tile.get("origin_cell", Vector3i.ZERO) as Vector3i
	var tile_id: int = int(tile.get("tile_id", 0))
	var interior_dim: int = int(tile.get("interior_dim", 16))
	var halo_cells: int = int(tile.get("halo_cells", 3))
	var dim_with_halo: int = int(tile.get("dim_with_halo", interior_dim + 2 * halo_cells))
	var grid_cell_offset: int = int(tile.get("grid_cell_offset", 0))
	var particle_range_start: int = int(tile.get("particle_range_start", 0))
	var particle_range_count: int = int(tile.get("particle_range_count", 0))
	var spawn_range_start: int = int(tile.get("spawn_range_start", 0))
	var spawn_range_count: int = int(tile.get("spawn_range_count", 0))
	var collider_range_start: int = int(tile.get("collider_range_start", 0))
	var collider_range_count: int = int(tile.get("collider_range_count", 0))
	var neighbor_mask: int = int(tile.get("neighbor_mask", 0))
	var tile_flags: int = int(tile.get("tile_flags", 0))

	# origin_cell_and_id (0..15) - ivec4
	buf.encode_s32(0, origin_cell.x)
	buf.encode_s32(4, origin_cell.y)
	buf.encode_s32(8, origin_cell.z)
	buf.encode_s32(12, tile_id)
	# dims_and_halo (16..31) - uvec4
	buf.encode_u32(16, interior_dim)
	buf.encode_u32(20, halo_cells)
	buf.encode_u32(24, dim_with_halo)
	buf.encode_u32(28, grid_cell_offset)
	# particle_and_spawn (32..47) - uvec4
	buf.encode_u32(32, particle_range_start)
	buf.encode_u32(36, particle_range_count)
	buf.encode_u32(40, spawn_range_start)
	buf.encode_u32(44, spawn_range_count)
	# collider_and_flags (48..63) - uvec4
	buf.encode_u32(48, collider_range_start)
	buf.encode_u32(52, collider_range_count)
	buf.encode_u32(56, neighbor_mask)
	buf.encode_u32(60, tile_flags)
	return buf


static func pack_spawn(spawn: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(SPAWN_PARTICLE_BYTES)
	var pos: Vector3 = spawn.get("position", Vector3.ZERO) as Vector3
	var mass_kg: float = float(spawn.get("mass_kg", 0.125))
	var vel: Vector3 = spawn.get("velocity", Vector3.ZERO) as Vector3
	var max_lifetime_s: float = float(spawn.get("max_lifetime_s", 0.0))
	var target_particle_slot: int = int(spawn.get("target_particle_slot", 0))
	var tile_slot: int = int(spawn.get("tile_slot", 0))
	var flags: int = int(spawn.get("flags", PFLAG_ACTIVE))
	var source_boundary_id: int = int(spawn.get("source_boundary_id", 0))

	# pos_mass (0..15)
	buf.encode_float(0, pos.x)
	buf.encode_float(4, pos.y)
	buf.encode_float(8, pos.z)
	buf.encode_float(12, mass_kg)
	# vel_lifetime (16..31)
	buf.encode_float(16, vel.x)
	buf.encode_float(20, vel.y)
	buf.encode_float(24, vel.z)
	buf.encode_float(28, max_lifetime_s)
	# target_and_id (32..47) - uvec4
	buf.encode_u32(32, target_particle_slot)
	buf.encode_u32(36, tile_slot)
	buf.encode_u32(40, flags)
	buf.encode_u32(44, source_boundary_id)
	return buf


static func pack_collider(col: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(COLLIDER_DESC_BYTES)
	var body_key: int = int(col.get("body_key", 0))
	var key_parts: Vector2i = split_u64(body_key)
	var body_key_lo: int = int(col.get("body_key_lo", key_parts.x))
	var body_key_hi: int = int(col.get("body_key_hi", key_parts.y))
	var boundary_id: int = int(col.get("boundary_id", 0))
	var record_slot: int = int(col.get("record_slot", 0))

	var shape_type: int = int(col.get("shape_type", SHAPE_THIN_SHELL_PLANE))
	var collider_flags: int = int(col.get("collider_flags", 0))
	var pad0: int = int(col.get("pad0", 0))
	var pad1: int = int(col.get("pad1", 0))

	var center: Vector3 = col.get("center", Vector3.ZERO) as Vector3
	var radius: float = float(col.get("radius", 0.0))
	var half_extents: Vector3 = col.get("half_extents", Vector3(0.0, 1.0, 0.0)) as Vector3
	var half_thickness: float = float(col.get("half_thickness", 0.0))
	var velocity: Vector3 = col.get("velocity", Vector3.ZERO) as Vector3
	var friction: float = float(col.get("friction", 0.05))
	var angular_velocity: Vector3 = col.get("angular_velocity", Vector3.ZERO) as Vector3
	var restitution: float = float(col.get("restitution", 0.0))

	# body_key_and_meta (0..15) - uvec4
	buf.encode_u32(0, body_key_lo)
	buf.encode_u32(4, body_key_hi)
	buf.encode_u32(8, boundary_id)
	buf.encode_u32(12, record_slot)
	# shape_and_flags (16..31) - uvec4
	buf.encode_u32(16, shape_type)
	buf.encode_u32(20, collider_flags)
	buf.encode_u32(24, pad0)
	buf.encode_u32(28, pad1)
	# center_radius (32..47) - vec4
	buf.encode_float(32, center.x)
	buf.encode_float(36, center.y)
	buf.encode_float(40, center.z)
	buf.encode_float(44, radius)
	# half_extents_thick (48..63) - vec4
	buf.encode_float(48, half_extents.x)
	buf.encode_float(52, half_extents.y)
	buf.encode_float(56, half_extents.z)
	buf.encode_float(60, half_thickness)
	# vel_friction (64..79) - vec4
	buf.encode_float(64, velocity.x)
	buf.encode_float(68, velocity.y)
	buf.encode_float(72, velocity.z)
	buf.encode_float(76, friction)
	# angvel_restitution (80..95) - vec4
	buf.encode_float(80, angular_velocity.x)
	buf.encode_float(84, angular_velocity.y)
	buf.encode_float(88, angular_velocity.z)
	buf.encode_float(92, restitution)
	return buf


static func pack_body_accum(accum: Dictionary) -> PackedByteArray:
	var buf := PackedByteArray()
	buf.resize(BODY_IMPULSE_ACCUM_BYTES)
	var body_key: int = int(accum.get("body_key", 0))
	var key_parts: Vector2i = split_u64(body_key)
	var body_key_lo: int = int(accum.get("body_key_lo", key_parts.x))
	var body_key_hi: int = int(accum.get("body_key_hi", key_parts.y))
	var boundary_id: int = int(accum.get("boundary_id", 0))
	var flags: int = int(accum.get("flags", FLAG_OK))

	var impulse_fp: Vector3i = accum.get("impulse_fp", Vector3i.ZERO) as Vector3i
	var contact_count: int = int(accum.get("contact_count", 0))
	var ang_impulse_fp: Vector3i = accum.get("ang_impulse_fp", Vector3i.ZERO) as Vector3i
	var crossed_mass_fp: int = int(accum.get("crossed_mass_fp", 0))
	var contact_sum_fp: Vector3i = accum.get("contact_sum_fp", Vector3i.ZERO) as Vector3i
	var energy_fp: int = int(accum.get("energy_fp", 0))

	# key_and_flags (0..15) - uvec4
	buf.encode_u32(0, body_key_lo)
	buf.encode_u32(4, body_key_hi)
	buf.encode_u32(8, boundary_id)
	buf.encode_u32(12, flags)
	# impulse_and_cnt (16..31) - ivec4
	buf.encode_s32(16, impulse_fp.x)
	buf.encode_s32(20, impulse_fp.y)
	buf.encode_s32(24, impulse_fp.z)
	buf.encode_s32(28, contact_count)
	# ang_and_mass (32..47) - ivec4
	buf.encode_s32(32, ang_impulse_fp.x)
	buf.encode_s32(36, ang_impulse_fp.y)
	buf.encode_s32(40, ang_impulse_fp.z)
	buf.encode_s32(44, crossed_mass_fp)
	# contact_energy (48..63) - ivec4
	buf.encode_s32(48, contact_sum_fp.x)
	buf.encode_s32(52, contact_sum_fp.y)
	buf.encode_s32(56, contact_sum_fp.z)
	buf.encode_s32(60, energy_fp)
	return buf


static func pack_reduction_output(header: Dictionary, records: Array) -> PackedByteArray:
	var rec_count: int = records.size()
	var total_bytes: int = REDUCE_HEADER_BYTES + rec_count * REDUCE_RECORD_BYTES
	var buf := PackedByteArray()
	buf.resize(total_bytes)

	var layout_ver: int = int(header.get("layout_ver", REDUCE_LAYOUT_VER))
	var epoch_val: int = int(header.get("epoch", 0))
	var epoch_parts: Vector2i = split_u64(epoch_val)
	var epoch_lo: int = int(header.get("epoch_lo", epoch_parts.x))
	var epoch_hi: int = int(header.get("epoch_hi", epoch_parts.y))

	var tick_val: int = int(header.get("tick", 0))
	var tick_parts: Vector2i = split_u64(tick_val)
	var tick_lo: int = int(header.get("tick_lo", tick_parts.x))
	var tick_hi: int = int(header.get("tick_hi", tick_parts.y))

	var seq: int = int(header.get("seq", 0))
	var substep: int = int(header.get("substep", 0))
	var count: int = int(header.get("count", rec_count))
	var stride_bytes: int = int(header.get("record_stride_bytes", REDUCE_RECORD_STRIDE_BYTES))
	var flags: int = int(header.get("flags", FLAG_OK))
	var unit_code: int = int(header.get("unit_code", REDUCE_UNIT_CODE_SI))

	# hdr0 (0..15)
	buf.encode_u32(0, layout_ver)
	buf.encode_u32(4, epoch_lo)
	buf.encode_u32(8, epoch_hi)
	buf.encode_u32(12, tick_lo)
	# hdr1 (16..31)
	buf.encode_u32(16, tick_hi)
	buf.encode_u32(20, seq)
	buf.encode_u32(24, substep)
	buf.encode_u32(28, count)
	# hdr2 (32..47)
	buf.encode_u32(32, stride_bytes)
	buf.encode_u32(36, rec_count)
	buf.encode_u32(40, flags)
	buf.encode_u32(44, unit_code)

	for i: int in range(rec_count):
		var rec: Dictionary = records[i] as Dictionary
		var off: int = REDUCE_HEADER_BYTES + i * REDUCE_RECORD_BYTES
		var body_key: int = int(rec.get("body_key", 0))
		var key_parts: Vector2i = split_u64(body_key)
		var body_key_lo: int = int(rec.get("body_key_lo", key_parts.x))
		var body_key_hi: int = int(rec.get("body_key_hi", key_parts.y))
		var boundary_id: int = int(rec.get("boundary_id", 0))
		var rec_flags: int = int(rec.get("flags", FLAG_OK))

		var contact_m: Vector3 = rec.get("contact_m", Vector3.ZERO) as Vector3
		var crossed_mass_kg: float = float(rec.get("crossed_mass_kg", 0.0))
		var linear_impulse_ns: Vector3 = rec.get("linear_impulse_ns", Vector3.ZERO) as Vector3
		var substep_dt_s: float = float(rec.get("substep_dt_s", 0.0))
		var angular_impulse_nms: Vector3 = rec.get("angular_impulse_nms", Vector3.ZERO) as Vector3
		var energy_j: float = float(rec.get("energy_j", 0.0))

		# key_and_flags (uvec4)
		buf.encode_u32(off + 0, body_key_lo)
		buf.encode_u32(off + 4, body_key_hi)
		buf.encode_u32(off + 8, boundary_id)
		buf.encode_u32(off + 12, rec_flags)
		# contact_and_mass (vec4)
		buf.encode_float(off + 16, contact_m.x)
		buf.encode_float(off + 20, contact_m.y)
		buf.encode_float(off + 24, contact_m.z)
		buf.encode_float(off + 28, crossed_mass_kg)
		# linear_impulse_and_dt (vec4)
		buf.encode_float(off + 32, linear_impulse_ns.x)
		buf.encode_float(off + 36, linear_impulse_ns.y)
		buf.encode_float(off + 40, linear_impulse_ns.z)
		buf.encode_float(off + 44, substep_dt_s)
		# angular_impulse_and_energy (vec4)
		buf.encode_float(off + 48, angular_impulse_nms.x)
		buf.encode_float(off + 52, angular_impulse_nms.y)
		buf.encode_float(off + 56, angular_impulse_nms.z)
		buf.encode_float(off + 60, energy_j)

	return buf


static func unpack_diagnostics(bytes: PackedByteArray) -> Dictionary:
	if bytes.size() < DIAGNOSTICS_BYTES:
		return {
			"ok": false,
			"error": "diagnostics_buffer_too_small",
			"size": bytes.size(),
		}
	return {
		"ok": true,
		"flags": bytes.decode_u32(0),
		"density_overflow_count": bytes.decode_u32(4),
		"cfl_reject_count": bytes.decode_u32(8),
		"capacity_reject_count": bytes.decode_u32(12),
		"nan_reject_count": bytes.decode_u32(16),
		"active_particle_count": bytes.decode_u32(20),
		"tile_crossing_count": bytes.decode_u32(24),
		"max_speed_fp": bytes.decode_s32(28),
	}


static func unpack_reduction_output(bytes: PackedByteArray) -> Dictionary:
	if bytes.size() < REDUCE_HEADER_BYTES:
		return {
			"ok": false,
			"error": "reduction_buffer_smaller_than_header",
			"byte_size": bytes.size(),
			"header": {},
			"records": [],
		}

	var layout_ver: int = bytes.decode_u32(0)
	var epoch_lo: int = bytes.decode_u32(4)
	var epoch_hi: int = bytes.decode_u32(8)
	var tick_lo: int = bytes.decode_u32(12)

	var tick_hi: int = bytes.decode_u32(16)
	var seq: int = bytes.decode_u32(20)
	var substep: int = bytes.decode_u32(24)
	var count: int = bytes.decode_u32(28)

	var record_stride_bytes: int = bytes.decode_u32(32)
	var record_count: int = bytes.decode_u32(36)
	var flags: int = bytes.decode_u32(40)
	var unit_code: int = bytes.decode_u32(44)

	var header: Dictionary = {
		"layout_ver": layout_ver,
		"epoch_lo": epoch_lo,
		"epoch_hi": epoch_hi,
		"epoch": join_u64(epoch_lo, epoch_hi),
		"tick_lo": tick_lo,
		"tick_hi": tick_hi,
		"tick": join_u64(tick_lo, tick_hi),
		"seq": seq,
		"substep": substep,
		"count": count,
		"record_stride_bytes": record_stride_bytes,
		"record_count": record_count,
		"flags": flags,
		"unit_code": unit_code,
	}

	if layout_ver != REDUCE_LAYOUT_VER:
		return {
			"ok": false,
			"error": "unsupported_layout_ver",
			"header": header,
			"records": [],
		}
	if record_stride_bytes != REDUCE_RECORD_STRIDE_BYTES:
		return {
			"ok": false,
			"error": "invalid_record_stride_bytes",
			"header": header,
			"records": [],
		}
	if unit_code != REDUCE_UNIT_CODE_SI:
		return {
			"ok": false,
			"error": "invalid_unit_code",
			"header": header,
			"records": [],
		}

	var required_bytes: int = REDUCE_HEADER_BYTES + record_count * REDUCE_RECORD_STRIDE_BYTES
	if bytes.size() < required_bytes:
		return {
			"ok": false,
			"error": "reduction_buffer_truncated",
			"required_bytes": required_bytes,
			"byte_size": bytes.size(),
			"header": header,
			"records": [],
		}

	var records: Array[Dictionary] = []
	for i: int in range(record_count):
		var off: int = REDUCE_HEADER_BYTES + i * REDUCE_RECORD_STRIDE_BYTES
		var body_key_lo: int = bytes.decode_u32(off + 0)
		var body_key_hi: int = bytes.decode_u32(off + 4)
		var boundary_id: int = bytes.decode_u32(off + 8)
		var rec_flags: int = bytes.decode_u32(off + 12)

		var contact_m: Vector3 = Vector3(
			bytes.decode_float(off + 16),
			bytes.decode_float(off + 20),
			bytes.decode_float(off + 24)
		)
		var crossed_mass_kg: float = bytes.decode_float(off + 28)

		var linear_impulse_ns: Vector3 = Vector3(
			bytes.decode_float(off + 32),
			bytes.decode_float(off + 36),
			bytes.decode_float(off + 40)
		)
		var substep_dt_s: float = bytes.decode_float(off + 44)

		var angular_impulse_nms: Vector3 = Vector3(
			bytes.decode_float(off + 48),
			bytes.decode_float(off + 52),
			bytes.decode_float(off + 56)
		)
		var energy_j: float = bytes.decode_float(off + 60)

		var has_nonfinite: bool = (
			not is_finite(contact_m.x) or not is_finite(contact_m.y) or not is_finite(contact_m.z)
			or not is_finite(crossed_mass_kg)
			or not is_finite(linear_impulse_ns.x) or not is_finite(linear_impulse_ns.y) or not is_finite(linear_impulse_ns.z)
			or not is_finite(substep_dt_s)
			or not is_finite(angular_impulse_nms.x) or not is_finite(angular_impulse_nms.y) or not is_finite(angular_impulse_nms.z)
			or not is_finite(energy_j)
		)
		if has_nonfinite:
			return {
				"ok": false,
				"error": "nonfinite_record_float",
				"record_index": i,
				"header": header,
				"records": records,
			}

		records.append({
			"body_key_lo": body_key_lo,
			"body_key_hi": body_key_hi,
			"body_key": join_u64(body_key_lo, body_key_hi),
			"boundary_id": boundary_id,
			"flags": rec_flags,
			"contact_m": contact_m,
			"crossed_mass_kg": crossed_mass_kg,
			"linear_impulse_ns": linear_impulse_ns,
			"substep_dt_s": substep_dt_s,
			"angular_impulse_nms": angular_impulse_nms,
			"energy_j": energy_j,
		})

	return {
		"ok": true,
		"error": "",
		"header": header,
		"records": records,
	}


static func validate_offsets() -> Dictionary:
	return validate_layout_contract()


static func validate_layout_contract() -> Dictionary:
	var errors: Array[String] = []

	var struct_sizes: Dictionary = {
		"MpmSimParams": SIM_PARAMS_BYTES,
		"Particle": PARTICLE_BYTES,
		"TileDescriptor": TILE_DESCRIPTOR_BYTES,
		"SpawnParticle": SPAWN_PARTICLE_BYTES,
		"ColliderDesc": COLLIDER_DESC_BYTES,
		"BodyImpulseAccum": BODY_IMPULSE_ACCUM_BYTES,
		"DiagnosticsBuffer": DIAGNOSTICS_BYTES,
		"ReductionHeader": REDUCE_HEADER_BYTES,
		"ReduceRecord": REDUCE_RECORD_BYTES,
	}

	var expected_sizes: Dictionary = {
		"MpmSimParams": 192,
		"Particle": 112,
		"TileDescriptor": 64,
		"SpawnParticle": 48,
		"ColliderDesc": 96,
		"BodyImpulseAccum": 64,
		"DiagnosticsBuffer": 32,
		"ReductionHeader": 48,
		"ReduceRecord": 64,
	}

	for name_key: Variant in expected_sizes.keys():
		var name_str: String = str(name_key)
		var sz: int = int(struct_sizes.get(name_str, -1))
		var exp_sz: int = int(expected_sizes[name_str])
		if sz != exp_sz:
			errors.append("size_mismatch:" + name_str)
		if sz <= 0 or (sz % 16) != 0:
			errors.append("alignment_16b_violation:" + name_str)

	# Verify every std140 vec4/uvec4 block in MpmSimParams is 16-byte aligned
	var ubo_vec4_blocks: Array[String] = [
		"domain_origin_dx",
		"step_phys",
		"fluid_eos",
		"particle_si",
		"epoch_tick",
		"step_meta",
		"counts",
		"tile_layout",
		"spawn_and_collider_range",
		"reduce_meta",
		"solver_limits",
		"domain_extent_pad",
	]
	for idx: int in range(ubo_vec4_blocks.size()):
		var field_name: String = ubo_vec4_blocks[idx]
		var expected_off: int = idx * 16
		var actual_off: int = int(UBO_OFFSETS.get(field_name, -1))
		if actual_off != expected_off or (actual_off % 16) != 0:
			errors.append("ubo_block_offset_mismatch:" + field_name)

	# Verify SSBO vec4/uvec4/ivec4 member offsets
	_check_16b_fields(PARTICLE_OFFSETS, ["pos_mass", "vel_foam", "c0", "c1", "c2", "thermo", "ids_and_flags"], "Particle", errors)
	_check_16b_fields(TILE_OFFSETS, ["origin_cell_and_id", "dims_and_halo", "particle_and_spawn", "collider_and_flags"], "TileDescriptor", errors)
	_check_16b_fields(SPAWN_OFFSETS, ["pos_mass", "vel_lifetime", "target_and_id"], "SpawnParticle", errors)
	_check_16b_fields(COLLIDER_OFFSETS, ["body_key_and_meta", "shape_and_flags", "center_radius", "half_extents_thick", "vel_friction", "angvel_restitution"], "ColliderDesc", errors)
	_check_16b_fields(BODY_ACCUM_OFFSETS, ["key_and_flags", "impulse_and_cnt", "ang_and_mass", "contact_energy"], "BodyImpulseAccum", errors)
	_check_16b_fields(REDUCE_HEADER_OFFSETS, ["hdr0", "hdr1", "hdr2", "records_base"], "ReductionHeader", errors)
	_check_16b_fields(REDUCE_RECORD_OFFSETS, ["key_and_flags", "contact_and_mass", "linear_impulse_and_dt", "angular_impulse_and_energy"], "ReduceRecord", errors)

	# Verify DiagnosticsBuffer 4-byte scalar offsets
	var diag_fields: Array[String] = [
		"flags",
		"density_overflow_count",
		"cfl_reject_count",
		"capacity_reject_count",
		"nan_reject_count",
		"active_particle_count",
		"tile_crossing_count",
		"max_speed_fp",
	]
	for d_idx: int in range(diag_fields.size()):
		var d_name: String = diag_fields[d_idx]
		if int(DIAGNOSTICS_OFFSETS.get(d_name, -1)) != d_idx * 4:
			errors.append("diag_offset_mismatch:" + d_name)

	# Round-trip pack/unpack self-check with 64-bit integer IDs (never floats)
	var test_ubo: PackedByteArray = pack_sim_params({
		"epoch": (3 << 32) | 42,
		"tick": (5 << 32) | 99,
		"seq": 7,
		"substep": 1,
		"active_tile_count": 2,
		"particle_capacity": 256,
		"unit_code": REDUCE_UNIT_CODE_SI,
	})
	if test_ubo.size() != SIM_PARAMS_BYTES:
		errors.append("pack_sim_params_size_mismatch")
	elif test_ubo.decode_u32(64) != 42 or test_ubo.decode_u32(68) != 3 or test_ubo.decode_u32(72) != 99 or test_ubo.decode_u32(76) != 5:
		errors.append("pack_sim_params_epoch_tick_encoding_mismatch")

	var test_body_key: int = (0x12345678 << 32) | 0x9ABCDEF0
	var test_red_bytes: PackedByteArray = pack_reduction_output(
		{"epoch": 11, "tick": 22, "seq": 3, "substep": 0, "flags": FLAG_OK},
		[{
			"body_key": test_body_key,
			"boundary_id": 77,
			"flags": FLAG_OK,
			"contact_m": Vector3(1.0, 2.0, 3.0),
			"crossed_mass_kg": 4.5,
			"linear_impulse_ns": Vector3(0.5, -1.5, 0.25),
			"substep_dt_s": 0.002,
			"angular_impulse_nms": Vector3(0.1, 0.2, 0.3),
			"energy_j": 1.25,
		}]
	)
	var unpacked: Dictionary = unpack_reduction_output(test_red_bytes)
	if not bool(unpacked.get("ok", false)):
		errors.append("reduction_roundtrip_failed:" + str(unpacked.get("error", "")))
	else:
		var recs: Array = unpacked.get("records", []) as Array
		if recs.size() != 1:
			errors.append("reduction_roundtrip_record_count_mismatch")
		else:
			var rec0: Dictionary = recs[0] as Dictionary
			if int(rec0.get("body_key", -1)) != test_body_key or int(rec0.get("boundary_id", -1)) != 77:
				errors.append("reduction_roundtrip_uvec4_id_mismatch")

	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"struct_sizes": struct_sizes,
		"ubo_offsets": UBO_OFFSETS.duplicate(true),
		"reduce_layout_ver": REDUCE_LAYOUT_VER,
		"reduce_record_stride_bytes": REDUCE_RECORD_STRIDE_BYTES,
		"reduce_unit_code_si": REDUCE_UNIT_CODE_SI,
	}


static func _check_16b_fields(
	offset_map: Dictionary,
	ordered_names: Array[String],
	struct_label: String,
	errors: Array[String]
) -> void:
	for i: int in range(ordered_names.size()):
		var fname: String = ordered_names[i]
		var actual: int = int(offset_map.get(fname, -1))
		var expected: int = i * 16
		if actual != expected or (actual % 16) != 0:
			errors.append(struct_label + "_offset_mismatch:" + fname)
