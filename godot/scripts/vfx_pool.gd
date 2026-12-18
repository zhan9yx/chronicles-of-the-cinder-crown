class_name VfxPool
extends Node3D

const EFFECT_KINDS: Array = [
	"hit_spark",
	"fire_burst",
	"water_splash",
	"lightning_arc",
	"dust_step",
	"heal_mote",
]

@export var pool_size_per_kind: int = 6

var _pools: Dictionary = {}
var _cursors: Dictionary = {}
var _shared_meshes: Dictionary = {}
var _shared_materials: Dictionary = {}
var _initialized: bool = false


func _ready() -> void:
	_ensure_initialized()


func _exit_tree() -> void:
	cleanup()


func spawn_effect(kind: String, world_pos: Vector3, scale_factor: float = 1.0) -> bool:
	_ensure_initialized()
	if not _pools.has(kind):
		return false

	var pool_list: Array = _pools[kind] as Array
	if pool_list.is_empty():
		return false

	var chosen: GPUParticles3D = null
	var count: int = pool_list.size()
	var start_cursor: int = int(_cursors.get(kind, 0)) % count

	for offset in range(count):
		var idx: int = (start_cursor + offset) % count
		var candidate_val: Variant = pool_list[idx]
		if candidate_val is GPUParticles3D and is_instance_valid(candidate_val):
			var candidate: GPUParticles3D = candidate_val as GPUParticles3D
			if not candidate.emitting:
				chosen = candidate
				_cursors[kind] = (idx + 1) % count
				break

	if chosen == null:
		var fallback_val: Variant = pool_list[start_cursor]
		if fallback_val is GPUParticles3D and is_instance_valid(fallback_val):
			chosen = fallback_val as GPUParticles3D
			_cursors[kind] = (start_cursor + 1) % count
		else:
			return false

	var clamped_scale: float = maxf(scale_factor, 0.05)
	if chosen.is_inside_tree():
		chosen.global_position = world_pos
	else:
		chosen.position = world_pos
	chosen.scale = Vector3(clamped_scale, clamped_scale, clamped_scale)
	chosen.restart()
	chosen.emitting = true
	return true


func cleanup() -> void:
	var keys: Array = _pools.keys()
	for raw_kind in keys:
		var pool_val: Variant = _pools[raw_kind]
		if pool_val is Array:
			var pool_list: Array = pool_val as Array
			for item in pool_list:
				if item is GPUParticles3D and is_instance_valid(item):
					var p: GPUParticles3D = item as GPUParticles3D
					p.emitting = false
					p.process_material = null
					p.draw_pass_1 = null
					if p.get_parent() != null:
						p.get_parent().remove_child(p)
					p.free()
	_pools.clear()
	_cursors.clear()
	_shared_meshes.clear()
	_shared_materials.clear()
	_initialized = false


func get_pool_stats() -> Dictionary:
	var active_by_kind: Dictionary = {}
	var total_slots: int = 0
	var total_active: int = 0

	var keys: Array = _pools.keys()
	for raw_kind in keys:
		var kind_str: String = str(raw_kind)
		var pool_list: Array = _pools[raw_kind] as Array
		var active_count: int = 0
		for item in pool_list:
			total_slots += 1
			if item is GPUParticles3D and is_instance_valid(item):
				var p: GPUParticles3D = item as GPUParticles3D
				if p.emitting:
					active_count += 1
					total_active += 1
		active_by_kind[kind_str] = active_count

	return {
		"initialized": _initialized,
		"total_slots": total_slots,
		"total_active": total_active,
		"active_by_kind": active_by_kind,
		"registered_kinds": EFFECT_KINDS,
	}


func _ensure_initialized() -> void:
	if _initialized:
		return
	var slots: int = maxi(pool_size_per_kind, 1)
	for kind in EFFECT_KINDS:
		var spec: Dictionary = _get_effect_spec(kind)
		var draw_mesh: BoxMesh = _create_particle_mesh(spec)
		var proc_mat: ParticleProcessMaterial = _create_process_material(spec)
		_shared_meshes[kind] = draw_mesh
		_shared_materials[kind] = proc_mat

		var list: Array = []
		for i in range(slots):
			var p: GPUParticles3D = GPUParticles3D.new()
			p.name = "Vfx_%s_%d" % [kind, i]
			p.one_shot = true
			p.emitting = false
			p.explosiveness = float(spec["explosiveness"])
			p.amount = int(spec["amount"])
			p.lifetime = float(spec["lifetime"])
			p.process_material = proc_mat
			p.draw_pass_1 = draw_mesh
			p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			add_child(p)
			list.append(p)

		_pools[kind] = list
		_cursors[kind] = 0

	_initialized = true


func _create_particle_mesh(spec: Dictionary) -> BoxMesh:
	var cube_size: float = float(spec["cube_size"])
	var mesh: BoxMesh = BoxMesh.new()
	mesh.size = Vector3(cube_size, cube_size, cube_size)

	var mat: StandardMaterial3D = StandardMaterial3D.new()
	var base_color: Color = spec["color"] as Color
	mat.albedo_color = base_color
	mat.roughness = 0.65
	mat.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED if bool(spec["emissive"]) else BaseMaterial3D.SHADING_MODE_PER_PIXEL
	if bool(spec["emissive"]):
		mat.emission_enabled = true
		mat.emission = base_color
		mat.emission_energy_multiplier = float(spec["emission_energy"])
	mesh.material = mat
	return mesh


func _create_process_material(spec: Dictionary) -> ParticleProcessMaterial:
	var mat: ParticleProcessMaterial = ParticleProcessMaterial.new()
	mat.direction = spec["direction"] as Vector3
	mat.spread = float(spec["spread"])
	mat.initial_velocity_min = float(spec["vel_min"])
	mat.initial_velocity_max = float(spec["vel_max"])
	mat.gravity = spec["gravity"] as Vector3
	mat.scale_min = float(spec["scale_min"])
	mat.scale_max = float(spec["scale_max"])
	mat.damping_min = float(spec["damping"])
	mat.damping_max = float(spec["damping"]) * 1.4
	return mat


func _get_effect_spec(kind: String) -> Dictionary:
	match kind:
		"hit_spark":
			return {
				"amount": 18,
				"lifetime": 0.28,
				"explosiveness": 0.95,
				"cube_size": 0.08,
				"color": Color(1.0, 0.86, 0.35, 1.0),
				"emissive": true,
				"emission_energy": 2.4,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 180.0,
				"vel_min": 3.0,
				"vel_max": 6.5,
				"gravity": Vector3(0.0, -9.8, 0.0),
				"scale_min": 0.5,
				"scale_max": 1.1,
				"damping": 2.5,
			}
		"fire_burst":
			return {
				"amount": 24,
				"lifetime": 0.55,
				"explosiveness": 0.88,
				"cube_size": 0.14,
				"color": Color(1.0, 0.38, 0.08, 1.0),
				"emissive": true,
				"emission_energy": 2.8,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 65.0,
				"vel_min": 1.8,
				"vel_max": 4.4,
				"gravity": Vector3(0.0, 1.6, 0.0),
				"scale_min": 0.7,
				"scale_max": 1.4,
				"damping": 1.4,
			}
		"water_splash":
			return {
				"amount": 22,
				"lifetime": 0.52,
				"explosiveness": 0.92,
				"cube_size": 0.10,
				"color": Color(0.45, 0.82, 1.0, 1.0),
				"emissive": false,
				"emission_energy": 0.0,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 58.0,
				"vel_min": 2.5,
				"vel_max": 5.2,
				"gravity": Vector3(0.0, -12.0, 0.0),
				"scale_min": 0.6,
				"scale_max": 1.2,
				"damping": 0.6,
			}
		"lightning_arc":
			return {
				"amount": 20,
				"lifetime": 0.22,
				"explosiveness": 0.98,
				"cube_size": 0.07,
				"color": Color(0.58, 0.85, 1.0, 1.0),
				"emissive": true,
				"emission_energy": 3.2,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 180.0,
				"vel_min": 4.5,
				"vel_max": 8.5,
				"gravity": Vector3(0.0, -1.0, 0.0),
				"scale_min": 0.5,
				"scale_max": 1.0,
				"damping": 4.0,
			}
		"dust_step":
			return {
				"amount": 12,
				"lifetime": 0.45,
				"explosiveness": 0.85,
				"cube_size": 0.13,
				"color": Color(0.72, 0.66, 0.54, 1.0),
				"emissive": false,
				"emission_energy": 0.0,
				"direction": Vector3(0.0, 0.6, 0.0),
				"spread": 85.0,
				"vel_min": 0.6,
				"vel_max": 1.8,
				"gravity": Vector3(0.0, 0.35, 0.0),
				"scale_min": 0.7,
				"scale_max": 1.3,
				"damping": 1.8,
			}
		_:
			# heal_mote
			return {
				"amount": 16,
				"lifetime": 0.85,
				"explosiveness": 0.55,
				"cube_size": 0.09,
				"color": Color(0.36, 0.96, 0.58, 1.0),
				"emissive": true,
				"emission_energy": 2.2,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 35.0,
				"vel_min": 1.0,
				"vel_max": 2.4,
				"gravity": Vector3(0.0, 0.9, 0.0),
				"scale_min": 0.6,
				"scale_max": 1.15,
				"damping": 0.8,
			}
