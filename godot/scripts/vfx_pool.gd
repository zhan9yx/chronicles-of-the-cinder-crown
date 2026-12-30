class_name VfxPool
extends Node3D

## Seat 213B: Forward+ Depth-Soft VFX Particle Pool (Godot 4.7)
## - Backward-compatible with M1 VfxPool (vertical_slice_main.gd).
## - Fixes the known 1-RID leak (DummyShaderE / ParticlesShaderRD) on exit by
##   eliminating built-in process particle materials, using custom ShaderMaterial pipelines
##   (seed_particles.gdshader + seed_soft_particle.gdshader), and executing an
##   idempotent teardown on shutdown(), _exit_tree(), and NOTIFICATION_PREDELETE.
## - Supports priority preemption when full, zero stale trail on slot reuse,
##   and RTX 30-series quality tiers (low/medium/high/ultra).

const SOFT_PARTICLE_SHADER_PATH: String = "res://shaders/seed_soft_particle.gdshader"
const PROCESS_PARTICLE_SHADER_PATH: String = "res://shaders/seed_particles.gdshader"
const CombatVfxActorsScript = preload("res://scripts/combat_vfx_actors.gd")
const CombatBladeRibbonScript = preload("res://scripts/combat_blade_ribbon.gd")

const DEFAULT_ROUTE_PRIORITIES: Dictionary = {
	"hit_impact": 100,
	"spell": 90,
	"lightning_arc": 90,
	"heal_mote": 85,
	"flame": 80,
	"fire_burst": 80,
	"ice_shards": 75,
	"splash": 70,
	"water_splash": 70,
	"sparks": 65,
	"hit_spark": 65,
	"wave_break": 60,
	"steam": 45,
	"mist_spray": 35,
	"foam": 20,
	"rain_snow": 15,
	"dust": 10,
	"dust_step": 10,
}

# M1 backward-compatible legacy effect kinds
const EFFECT_KINDS: Array = [
	"hit_spark",
	"fire_burst",
	"water_splash",
	"lightning_arc",
	"dust_step",
	"heal_mote",
]

# M2 Wave 213 dedicated effect routes
const ROUTE_KINDS: Array = [
	"splash",
	"wave_break",
	"mist_spray",
	"steam",
	"foam",
	"sparks",
	"flame",
	"ice_shards",
	"dust",
	"rain_snow",
	"spell",
	"hit_impact",
]

# RTX 30-series quality tiers -> particle density multiplier
const QUALITY_DENSITY_MULTIPLIERS: Dictionary = {
	"low": 0.35,
	"medium": 0.65,
	"high": 1.0,
	"ultra": 1.4,
}

@export var pool_size_per_kind: int = 6
@export var max_total_slots: int = 48
@export var quality_tier: String = "high"

var _pools: Dictionary = {}
var _cursors: Dictionary = {}
var _slot_records: Dictionary = {}
var _shared_meshes: Dictionary = {}
var _shared_process_materials: Dictionary = {}
var _shared_draw_materials: Dictionary = {}
var _styled_meshes: Dictionary = {}
var _styled_process_materials: Dictionary = {}
var _styled_draw_materials: Dictionary = {}
var _combat_vfx_actors: Node3D = null
var _combat_blade_ribbon: Node3D = null
var _soft_shader: Shader = null
var _process_shader: Shader = null

var _initialized: bool = false
var _is_shut_down: bool = false
var _external_actor_stepping: bool = false
var _next_slot_id: int = 1
var _spawn_seq: int = 0
var _eviction_count: int = 0
var _reuse_count: int = 0


func _ready() -> void:
	_ensure_initialized()


func set_external_actor_stepping(enabled: bool) -> void:
	_external_actor_stepping = enabled


func _process(delta: float) -> void:
	if _external_actor_stepping:
		return
	var active_actors: bool = _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors) and _combat_vfx_actors.has_method("has_active_actors") and bool(_combat_vfx_actors.call("has_active_actors"))
	var active_trails: bool = _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon) and _combat_blade_ribbon.has_method("has_active_trails") and bool(_combat_blade_ribbon.call("has_active_trails"))
	if active_actors or active_trails:
		step_combat_actors(delta)


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


func is_supported_kind(kind: String) -> bool:
	return EFFECT_KINDS.has(kind) or ROUTE_KINDS.has(kind)


func set_quality_tier(tier: String) -> String:
	var normalized: String = tier.strip_edges().to_lower()
	if not QUALITY_DENSITY_MULTIPLIERS.has(normalized):
		normalized = "high"
	quality_tier = normalized
	_rescale_allocated_slots()
	return quality_tier


func get_quality_tier() -> String:
	return quality_tier


func get_density_multiplier(tier: String = "") -> float:
	var key: String = quality_tier if tier.is_empty() else tier.strip_edges().to_lower()
	return float(QUALITY_DENSITY_MULTIPLIERS.get(key, 1.0))


func get_effective_particle_amount(kind: String, energy: float = 1.0) -> int:
	var spec: Dictionary = _get_effect_spec(kind)
	var base_amount: int = int(spec["amount"])
	var energy_scale: float = clampf(0.65 + maxf(energy, 0.0) * 0.35, 0.5, 2.2)
	var density_mult: float = get_density_multiplier()
	return maxi(1, int(round(float(base_amount) * energy_scale * density_mult)))


func prewarm_kind(kind: String, slot_count: int = -1) -> int:
	_ensure_initialized()
	if not is_supported_kind(kind):
		return 0
	var target: int = maxi(pool_size_per_kind, 1) if slot_count <= 0 else slot_count
	var allocated: int = 0
	var list: Array = _get_or_create_kind_list(kind)
	while list.size() < target and _get_total_allocated_slots() < maxi(max_total_slots, 1):
		var slot_id: int = _allocate_slot(kind)
		if slot_id <= 0:
			break
		allocated += 1
	return allocated


## M1 backward-compatible API used by vertical_slice_main.gd and legacy callers.
func spawn_effect(kind: String, world_pos: Vector3, scale_factor: float = 1.0) -> bool:
	if not is_supported_kind(kind):
		return false
	var res: Dictionary = spawn_routed_effect(
		kind,
		world_pos,
		Vector3.UP,
		Vector3.ZERO,
		clampf(scale_factor, 0.2, 4.0),
		50,
		-1,
		0.0
	)
	return bool(res.get("ok", false))


## M2 routed spawn with priority preemption, zero stale trail on reuse, and
## RTX 30-series density scaling.
func spawn_routed_effect(
	kind: String,
	world_pos: Vector3,
	normal: Vector3,
	velocity: Vector3,
	energy: float,
	priority: int,
	event_id: int,
	age: float = 0.0
) -> Dictionary:
	_ensure_initialized()
	if not is_supported_kind(kind):
		return {"ok": false, "reason": "unsupported_kind", "kind": kind}

	var chosen_slot_id: int = -1
	var reused: bool = false
	var evicted: bool = false
	var evicted_route: String = ""

	# 1. Prefer an idle slot already belonging to this kind
	var list: Array = _get_or_create_kind_list(kind)
	if not list.is_empty():
		var count: int = list.size()
		var start_cursor: int = int(_cursors.get(kind, 0)) % count
		for offset in range(count):
			var idx: int = (start_cursor + offset) % count
			var sid: int = int(list[idx])
			if _is_slot_idle(sid):
				chosen_slot_id = sid
				reused = true
				_cursors[kind] = (idx + 1) % count
				break

	# 2. Otherwise allocate a fresh slot if under per-kind and global caps
	var kind_cap: int = maxi(pool_size_per_kind, 1)
	var global_cap: int = maxi(max_total_slots, 1)
	if chosen_slot_id < 0 and list.size() < kind_cap and _get_total_allocated_slots() < global_cap:
		chosen_slot_id = _allocate_slot(kind)

	# 3. Pool is full: try priority preemption across all pools
	if chosen_slot_id < 0:
		var victim: Dictionary = _find_eviction_victim(kind, priority)
		if victim.is_empty():
			return {
				"ok": false,
				"reason": "pool_full_lower_priority",
				"kind": kind,
				"priority": priority,
				"evicted": false,
			}
		chosen_slot_id = int(victim["slot_id"])
		evicted_route = str(victim["kind"])
		evicted = true
		reused = true
		_eviction_count += 1
		if evicted_route != kind:
			_reassign_slot_kind(chosen_slot_id, evicted_route, kind)

	if chosen_slot_id < 0 or not _slot_records.has(chosen_slot_id):
		return {"ok": false, "reason": "slot_allocation_failed", "kind": kind}

	var rec: Dictionary = _slot_records[chosen_slot_id] as Dictionary
	var p_val: Variant = rec.get("node", null)
	if not (p_val is GPUParticles3D) or not is_instance_valid(p_val):
		return {"ok": false, "reason": "invalid_particle_node", "kind": kind}

	var p: GPUParticles3D = p_val as GPUParticles3D
	var particle_amount: int = get_effective_particle_amount(kind, energy)
	var clamped_scale: float = clampf(0.75 + maxf(energy, 0.0) * 0.25, 0.25, 3.0)
	var safe_normal: Vector3 = normal.normalized() if normal.length_squared() > 1e-6 else Vector3.UP

	# Zero stale trail reset: halt emission, restore shared materials if slot was styled, wipe transform, restart()
	p.emitting = false
	if bool(rec.get("is_styled", false)):
		_ensure_kind_resources(kind)
		var base_spec: Dictionary = _get_effect_spec(kind)
		p.lifetime = float(base_spec["lifetime"])
		p.explosiveness = float(base_spec["explosiveness"])
		p.process_material = _shared_process_materials[kind] as Material
		p.draw_pass_1 = _shared_meshes[kind] as Mesh
		rec["is_styled"] = false
	p.transform = Transform3D.IDENTITY
	p.scale = Vector3(clamped_scale, clamped_scale, clamped_scale)
	if p.is_inside_tree():
		p.global_position = world_pos
	else:
		p.position = world_pos
	p.amount = particle_amount
	_apply_event_uniforms(kind, safe_normal, velocity, energy, age)
	p.restart()
	p.emitting = true

	_spawn_seq += 1
	if reused:
		_reuse_count += 1

	rec["kind"] = kind
	rec["active"] = true
	rec["priority"] = priority
	rec["event_id"] = event_id
	rec["spawn_seq"] = _spawn_seq
	rec["position"] = world_pos
	rec["normal"] = safe_normal
	rec["velocity"] = velocity
	rec["energy"] = energy
	rec["age"] = maxf(age, 0.0)
	rec["particle_amount"] = particle_amount
	rec["stale_trail_cleared"] = true
	rec["reuse_count"] = int(rec.get("reuse_count", 0)) + (1 if reused else 0)
	_slot_records[chosen_slot_id] = rec

	return {
		"ok": true,
		"slot_id": chosen_slot_id,
		"kind": kind,
		"particle_amount": particle_amount,
		"quality_tier": quality_tier,
		"density_multiplier": get_density_multiplier(),
		"reused": reused,
		"evicted": evicted,
		"evicted_route": evicted_route,
		"stale_trail_cleared": true,
		"slot_position": world_pos,
		"slot_velocity": velocity,
		"slot_normal": safe_normal,
	}


## Wave C3 locked API: spawns a routed GPUParticles3D burst with custom school/color/physics
## ShaderMaterial overrides (custom shader process pipeline, zero shared-material bleed).
func spawn_styled_effect(
	route_kind: String,
	style_override: Dictionary,
	world_pos: Vector3,
	normal: Vector3 = Vector3.UP,
	velocity: Vector3 = Vector3.ZERO,
	energy: float = 1.0,
	priority: int = -1,
	event_id: int = -1
) -> Dictionary:
	var eff_priority: int = priority if priority >= 0 else int(DEFAULT_ROUTE_PRIORITIES.get(route_kind, 60))
	var age: float = float(style_override.get("age", 0.0))
	var res: Dictionary = spawn_routed_effect(
		route_kind,
		world_pos,
		normal,
		velocity,
		energy,
		eff_priority,
		event_id,
		age
	)
	if not bool(res.get("ok", false)):
		return res
	if style_override.is_empty():
		return res

	var slot_id: int = int(res.get("slot_id", -1))
	if not _slot_records.has(slot_id):
		return res
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	var p_val: Variant = rec.get("node", null)
	if not (p_val is GPUParticles3D) or not is_instance_valid(p_val):
		return res

	var merged_spec: Dictionary = _build_styled_spec(route_kind, style_override)
	var style_key: String = _compute_style_cache_key(route_kind, style_override, merged_spec)
	_ensure_styled_resources(style_key, merged_spec)

	var p: GPUParticles3D = p_val as GPUParticles3D
	var safe_normal: Vector3 = normal.normalized() if normal.length_squared() > 1e-6 else Vector3.UP
	p.emitting = false
	p.lifetime = float(merged_spec["lifetime"])
	p.explosiveness = float(merged_spec["explosiveness"])
	p.process_material = _styled_process_materials[style_key] as Material
	p.draw_pass_1 = _styled_meshes[style_key] as Mesh
	p.draw_passes = 1
	_apply_event_uniforms_to_material(
		_styled_process_materials[style_key],
		merged_spec,
		safe_normal,
		velocity,
		energy,
		age
	)
	p.restart()
	p.emitting = true

	rec["is_styled"] = true
	rec["style_key"] = style_key
	_slot_records[slot_id] = rec
	res["styled"] = true
	res["style_key"] = style_key
	return res


## Wave C3 + Track 14 locked API: spawns a zero-GC pooled procedural 3D weapon-arc or spell VFX actor
## across all 22 actor_kind geometries (owned and torn down by VfxPool.shutdown()).
func spawn_combat_actor(
	actor_kind: String,
	world_pos: Vector3,
	forward: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return {"ok": false, "reason": "combat_vfx_actors_unavailable", "actor_kind": actor_kind}
	return _combat_vfx_actors.call("spawn_actor", actor_kind, world_pos, forward, style_meta) as Dictionary


## Track 14: High-level 4-phase spell choreography (Stage 1 sigil + mana spiral ->
## Stage 2 delivery -> Stage 3 detonation + OmniLight3D flash -> Stage 4 aftermath).
func spawn_spell_choreography(
	school_token: String,
	origin: Vector3,
	target: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return {"ok": false, "reason": "combat_vfx_actors_unavailable", "school": school_token}
	return _combat_vfx_actors.call("spawn_spell_choreography", school_token, origin, target, style_meta) as Dictionary


func spawn_smoke_plume(
	origin: Vector3,
	count: int = 8,
	spread_r: float = 0.45,
	smoke_color: Color = Color(0.14, 0.12, 0.13, 0.90),
	ember_tint: Color = Color(1.0, 0.45, 0.12, 0.92),
	rise_speed: float = 2.4,
	life_range: Vector2 = Vector2(0.55, 1.15),
	scale_base: float = 0.24
) -> int:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return 0
	return int(_combat_vfx_actors.call("spawn_smoke_plume", origin, count, spread_r, smoke_color, ember_tint, rise_speed, life_range, scale_base))


func spawn_mana_spiral(
	origin: Vector3,
	count: int = 12,
	radius_m: float = 1.25,
	color: Color = Color(0.68, 0.46, 1.0, 1.0),
	accent_color: Color = Color(0.96, 0.92, 1.0, 1.0),
	duration_s: float = 0.62,
	rise_m: float = 1.35
) -> int:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return 0
	return int(_combat_vfx_actors.call("spawn_mana_spiral", origin, count, radius_m, color, accent_color, duration_s, rise_m))


func spawn_elemental_particle_swarm(
	school_token: String,
	origin: Vector3,
	count: int = 18,
	tier: int = 2,
	dir: Vector3 = Vector3.UP
) -> int:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return 0
	return int(_combat_vfx_actors.call("spawn_elemental_particle_swarm", school_token, origin, count, tier, dir))


func spawn_mundane_impact(
	impact_material: String,
	world_pos: Vector3,
	normal: Vector3 = Vector3.UP,
	hit_dir: Vector3 = Vector3.FORWARD,
	intensity: float = 1.0
) -> Dictionary:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return {"ok": false, "reason": "combat_vfx_actors_unavailable"}
	return _combat_vfx_actors.call("spawn_mundane_impact", impact_material, world_pos, normal, hit_dir, intensity) as Dictionary


func get_blade_ribbon_state(emitter_id: String) -> Dictionary:
	if _combat_blade_ribbon == null or not is_instance_valid(_combat_blade_ribbon):
		return {"ok": false, "emitter_id": emitter_id}
	return _combat_blade_ribbon.call("get_emitter_visual_state", emitter_id) as Dictionary


func get_vfx_budget_report() -> Dictionary:
	var actor_budget: Dictionary = {}
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors) and _combat_vfx_actors.has_method("get_budget_report"):
		actor_budget = _combat_vfx_actors.call("get_budget_report") as Dictionary
	var particle_process_materials: int = 0
	for rec_v: Variant in _slot_records.values():
		if rec_v is Dictionary:
			var p_val: Variant = (rec_v as Dictionary).get("node", null)
			if p_val is GPUParticles3D and is_instance_valid(p_val):
				var pm: Material = (p_val as GPUParticles3D).process_material
				if pm != null and not (pm is ShaderMaterial):
					particle_process_materials += 1
	return {
		"ok": true,
		"particle_process_materials": particle_process_materials,
		"quality_tier": quality_tier,
		"max_total_slots": max_total_slots,
		"combat_actors_budget": actor_budget,
	}


func has_active_actors() -> bool:
	var active_actors: bool = _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors) and _combat_vfx_actors.has_method("has_active_actors") and bool(_combat_vfx_actors.call("has_active_actors"))
	var active_trails: bool = _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon) and _combat_blade_ribbon.has_method("has_active_trails") and bool(_combat_blade_ribbon.call("has_active_trails"))
	return active_actors or active_trails


## Track 2B: advances active 3D weapon/spell VFX actors, MultiMesh shards, lights,
## hit-flashes, and world-space blade ribbon trails deterministically.
func step_combat_actors(delta: float) -> void:
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		_combat_vfx_actors.call("step", delta)
	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		_combat_blade_ribbon.call("step", delta)


func push_blade_sample(
	emitter_id: String,
	hilt_pos: Vector3,
	tip_pos: Vector3,
	style_meta: Dictionary = {}
) -> Dictionary:
	_ensure_initialized()
	_ensure_combat_blade_ribbon()
	if _combat_blade_ribbon == null or not is_instance_valid(_combat_blade_ribbon):
		return {"ok": false, "reason": "blade_ribbon_unavailable"}
	return _combat_blade_ribbon.call("push_blade_sample", emitter_id, hilt_pos, tip_pos, style_meta) as Dictionary


func stop_blade_ribbon(emitter_id: String) -> void:
	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		_combat_blade_ribbon.call("stop_emitter", emitter_id)


func spawn_shards(
	bank_kind: String,
	origin: Vector3,
	count: int,
	dir: Vector3,
	color: Color,
	speed_range: Vector2 = Vector2(2.4, 6.2),
	life_range: Vector2 = Vector2(0.28, 0.62),
	scale_base: float = 0.12,
	gravity: float = -12.0,
	floor_y: float = -1000.0
) -> int:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return 0
	return int(_combat_vfx_actors.call("spawn_shards", bank_kind, origin, count, dir, color, speed_range, life_range, scale_base, gravity, floor_y))


func spawn_flash_light(
	world_pos: Vector3,
	color: Color,
	energy: float = 3.2,
	radius: float = 6.5,
	duration_s: float = 0.18,
	flicker_hz: float = 0.0
) -> void:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		_combat_vfx_actors.call("spawn_flash_light", world_pos, color, energy, radius, duration_s, flicker_hz)


func flash_target_hit(
	target_node: Node3D,
	color: Color = Color(1.0, 0.94, 0.72, 1.0),
	duration_s: float = 0.09
) -> bool:
	_ensure_initialized()
	_ensure_combat_vfx_actors()
	if _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return false
	return bool(_combat_vfx_actors.call("flash_target_hit", target_node, color, duration_s))


func mark_slot_idle(slot_id: int) -> bool:
	if not _slot_records.has(slot_id):
		return false
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	var p_val: Variant = rec.get("node", null)
	if p_val is GPUParticles3D and is_instance_valid(p_val):
		var p: GPUParticles3D = p_val as GPUParticles3D
		p.emitting = false
		p.restart()
	rec["active"] = false
	_slot_records[slot_id] = rec
	return true


func mark_all_idle() -> void:
	for sid in _slot_records.keys():
		mark_slot_idle(int(sid))


func get_slot_record(slot_id: int) -> Dictionary:
	if not _slot_records.has(slot_id):
		return {}
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	var copy_rec: Dictionary = rec.duplicate()
	copy_rec.erase("node")
	return copy_rec


func get_slot_node(slot_id: int) -> GPUParticles3D:
	if not _slot_records.has(slot_id):
		return null
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	var p_val: Variant = rec.get("node", null)
	if p_val is GPUParticles3D and is_instance_valid(p_val):
		return p_val as GPUParticles3D
	return null


func get_active_rid_holder_count() -> int:
	var count: int = 0
	for sid in _slot_records.keys():
		var rec: Dictionary = _slot_records[sid] as Dictionary
		var p_val: Variant = rec.get("node", null)
		if p_val is GPUParticles3D and is_instance_valid(p_val):
			count += 1
	count += _shared_meshes.size()
	count += _shared_process_materials.size()
	count += _shared_draw_materials.size()
	count += _styled_meshes.size()
	count += _styled_process_materials.size()
	count += _styled_draw_materials.size()
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		count += int(_combat_vfx_actors.call("get_active_rid_holder_count"))
	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		count += int(_combat_blade_ribbon.call("get_active_rid_holder_count"))
	if _soft_shader != null:
		count += 1
	if _process_shader != null:
		count += 1
	return count


## Backward-compatible M1 alias for shutdown().
func cleanup() -> void:
	shutdown()


## Mandatory 1-RID leak fix: idempotently stops and frees every GPUParticles3D
## node, CombatVfxActors pool, and CombatBladeRibbon pool, clears process_material /
## material_override / draw_pass_1, detaches ShaderMaterial shaders and PrimitiveMesh
## materials, and drops all references so 0 RIDs leak.
func shutdown() -> Dictionary:
	if _is_shut_down and _slot_records.is_empty() and _shared_meshes.is_empty() and _shared_process_materials.is_empty() and _shared_draw_materials.is_empty() and _styled_meshes.is_empty() and _styled_process_materials.is_empty() and _styled_draw_materials.is_empty() and _combat_vfx_actors == null and _combat_blade_ribbon == null and _soft_shader == null and _process_shader == null:
		return {
			"active_rid_holders": 0,
			"total_slots": 0,
			"total_active": 0,
		}

	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		_combat_blade_ribbon.call("shutdown")
		if _combat_blade_ribbon.get_parent() != null:
			_combat_blade_ribbon.get_parent().remove_child(_combat_blade_ribbon)
		_combat_blade_ribbon.free()
	_combat_blade_ribbon = null

	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		_combat_vfx_actors.call("shutdown")
		if _combat_vfx_actors.get_parent() != null:
			_combat_vfx_actors.get_parent().remove_child(_combat_vfx_actors)
		_combat_vfx_actors.free()
	_combat_vfx_actors = null

	for sid in _slot_records.keys():
		var rec: Dictionary = _slot_records[sid] as Dictionary
		var p_val: Variant = rec.get("node", null)
		if p_val is GPUParticles3D and is_instance_valid(p_val):
			var p: GPUParticles3D = p_val as GPUParticles3D
			p.emitting = false
			p.restart()
			p.process_material = null
			p.material_override = null
			p.material_overlay = null
			p.draw_pass_1 = null
			if p.get_parent() != null:
				p.get_parent().remove_child(p)
			p.free()
	_slot_records.clear()

	for raw_kind in _shared_process_materials.keys():
		var mat_val: Variant = _shared_process_materials[raw_kind]
		if mat_val is ShaderMaterial:
			(mat_val as ShaderMaterial).shader = null
	_shared_process_materials.clear()

	for raw_kind in _shared_draw_materials.keys():
		var dmat_val: Variant = _shared_draw_materials[raw_kind]
		if dmat_val is ShaderMaterial:
			(dmat_val as ShaderMaterial).shader = null
	_shared_draw_materials.clear()

	for raw_kind in _shared_meshes.keys():
		var mesh_val: Variant = _shared_meshes[raw_kind]
		if mesh_val is PrimitiveMesh:
			(mesh_val as PrimitiveMesh).material = null
	_shared_meshes.clear()

	for raw_skey in _styled_process_materials.keys():
		var smat_val: Variant = _styled_process_materials[raw_skey]
		if smat_val is ShaderMaterial:
			(smat_val as ShaderMaterial).shader = null
	_styled_process_materials.clear()

	for raw_skey in _styled_draw_materials.keys():
		var sdmat_val: Variant = _styled_draw_materials[raw_skey]
		if sdmat_val is ShaderMaterial:
			(sdmat_val as ShaderMaterial).shader = null
	_styled_draw_materials.clear()

	for raw_skey in _styled_meshes.keys():
		var smesh_val: Variant = _styled_meshes[raw_skey]
		if smesh_val is PrimitiveMesh:
			(smesh_val as PrimitiveMesh).material = null
	_styled_meshes.clear()

	_pools.clear()
	_cursors.clear()
	_soft_shader = null
	_process_shader = null
	_initialized = false
	_is_shut_down = true

	return {
		"active_rid_holders": get_active_rid_holder_count(),
		"total_slots": 0,
		"total_active": 0,
	}


func get_pool_stats() -> Dictionary:
	var active_by_kind: Dictionary = {}
	var total_slots: int = 0
	var total_active: int = 0

	for raw_kind in _pools.keys():
		var kind_str: String = str(raw_kind)
		var pool_list: Array = _pools[raw_kind] as Array
		var active_count: int = 0
		for sid_val in pool_list:
			var sid: int = int(sid_val)
			total_slots += 1
			if not _is_slot_idle(sid):
				active_count += 1
				total_active += 1
		active_by_kind[kind_str] = active_count

	var actor_stats: Dictionary = {}
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		actor_stats = _combat_vfx_actors.call("get_actor_stats") as Dictionary
	var ribbon_stats: Dictionary = {}
	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		ribbon_stats = _combat_blade_ribbon.call("get_stats") as Dictionary

	return {
		"initialized": _initialized,
		"total_slots": total_slots,
		"total_active": total_active,
		"active_by_kind": active_by_kind,
		"registered_kinds": EFFECT_KINDS,
		"route_kinds": ROUTE_KINDS,
		"quality_tier": quality_tier,
		"density_multiplier": get_density_multiplier(),
		"active_rid_holders": get_active_rid_holder_count(),
		"has_active_actors": has_active_actors(),
		"eviction_count": _eviction_count,
		"reuse_count": _reuse_count,
		"combat_actor_stats": actor_stats,
		"blade_ribbon_stats": ribbon_stats,
	}


func _ensure_initialized() -> void:
	if _initialized:
		return
	_is_shut_down = false
	_initialized = true


func _ensure_shaders_loaded() -> void:
	if _soft_shader == null and ResourceLoader.exists(SOFT_PARTICLE_SHADER_PATH):
		var res_soft: Resource = load(SOFT_PARTICLE_SHADER_PATH)
		if res_soft is Shader:
			_soft_shader = res_soft as Shader
	if _process_shader == null and ResourceLoader.exists(PROCESS_PARTICLE_SHADER_PATH):
		var res_proc: Resource = load(PROCESS_PARTICLE_SHADER_PATH)
		if res_proc is Shader:
			_process_shader = res_proc as Shader


func _get_or_create_kind_list(kind: String) -> Array:
	if not _pools.has(kind):
		_pools[kind] = []
		_cursors[kind] = 0
	return _pools[kind] as Array


func _get_total_allocated_slots() -> int:
	return _slot_records.size()


func _is_slot_idle(slot_id: int) -> bool:
	if not _slot_records.has(slot_id):
		return true
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	if not bool(rec.get("active", false)):
		return true
	var p_val: Variant = rec.get("node", null)
	if p_val is GPUParticles3D and is_instance_valid(p_val):
		return not (p_val as GPUParticles3D).emitting
	return true


func _ensure_kind_resources(kind: String) -> void:
	_ensure_shaders_loaded()
	var spec: Dictionary = _get_effect_spec(kind)
	if not _shared_draw_materials.has(kind):
		_shared_draw_materials[kind] = _create_draw_material(spec)
	if not _shared_meshes.has(kind):
		_shared_meshes[kind] = _create_particle_mesh(spec, _shared_draw_materials[kind] as Material)
	if not _shared_process_materials.has(kind):
		_shared_process_materials[kind] = _create_process_material(spec)


func _allocate_slot(kind: String) -> int:
	_ensure_kind_resources(kind)
	var spec: Dictionary = _get_effect_spec(kind)
	var slot_id: int = _next_slot_id
	_next_slot_id += 1

	var p: GPUParticles3D = GPUParticles3D.new()
	p.name = "Vfx_%s_%d" % [kind, slot_id]
	p.one_shot = true
	p.emitting = false
	p.explosiveness = float(spec["explosiveness"])
	p.amount = get_effective_particle_amount(kind, 1.0)
	p.lifetime = float(spec["lifetime"])
	p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	p.process_material = _shared_process_materials[kind] as Material
	p.draw_pass_1 = _shared_meshes[kind] as Mesh
	p.draw_passes = 1
	add_child(p)

	var list: Array = _get_or_create_kind_list(kind)
	list.append(slot_id)
	_pools[kind] = list

	_slot_records[slot_id] = {
		"slot_id": slot_id,
		"kind": kind,
		"node": p,
		"active": false,
		"priority": 0,
		"event_id": -1,
		"spawn_seq": 0,
		"position": Vector3.ZERO,
		"normal": Vector3.UP,
		"velocity": Vector3.ZERO,
		"energy": 0.0,
		"age": 0.0,
		"particle_amount": p.amount,
		"stale_trail_cleared": true,
		"reuse_count": 0,
	}
	return slot_id


func _find_eviction_victim(incoming_kind: String, incoming_priority: int) -> Dictionary:
	var best_slot_id: int = -1
	var best_kind: String = ""
	var best_priority: int = 1 << 30
	var best_seq: int = 1 << 30

	# First look for any strictly lower-priority slot across all pools
	for sid in _slot_records.keys():
		var rec: Dictionary = _slot_records[sid] as Dictionary
		var p_prio: int = int(rec.get("priority", 0))
		var p_seq: int = int(rec.get("spawn_seq", 0))
		if p_prio < incoming_priority:
			if p_prio < best_priority or (p_prio == best_priority and p_seq < best_seq):
				best_priority = p_prio
				best_seq = p_seq
				best_slot_id = int(sid)
				best_kind = str(rec.get("kind", ""))

	if best_slot_id >= 0:
		return {"slot_id": best_slot_id, "kind": best_kind, "priority": best_priority}

	# If no lower-priority slot exists, allow oldest same-kind slot reuse
	var same_list: Array = _get_or_create_kind_list(incoming_kind)
	if not same_list.is_empty():
		var oldest_sid: int = -1
		var oldest_seq: int = 1 << 30
		for sid_val in same_list:
			var sid: int = int(sid_val)
			if not _slot_records.has(sid):
				continue
			var rec: Dictionary = _slot_records[sid] as Dictionary
			var p_prio: int = int(rec.get("priority", 0))
			var p_seq: int = int(rec.get("spawn_seq", 0))
			if p_prio <= incoming_priority and p_seq < oldest_seq:
				oldest_seq = p_seq
				oldest_sid = sid
		if oldest_sid >= 0:
			return {"slot_id": oldest_sid, "kind": incoming_kind, "priority": incoming_priority}

	return {}


func _reassign_slot_kind(slot_id: int, old_kind: String, new_kind: String) -> void:
	if _pools.has(old_kind):
		var old_list: Array = _pools[old_kind] as Array
		old_list.erase(slot_id)
		_pools[old_kind] = old_list

	var new_list: Array = _get_or_create_kind_list(new_kind)
	if not new_list.has(slot_id):
		new_list.append(slot_id)
		_pools[new_kind] = new_list

	_ensure_kind_resources(new_kind)
	var spec: Dictionary = _get_effect_spec(new_kind)
	var rec: Dictionary = _slot_records[slot_id] as Dictionary
	var p_val: Variant = rec.get("node", null)
	if p_val is GPUParticles3D and is_instance_valid(p_val):
		var p: GPUParticles3D = p_val as GPUParticles3D
		p.emitting = false
		p.restart()
		p.process_material = null
		p.draw_pass_1 = null
		p.name = "Vfx_%s_%d" % [new_kind, slot_id]
		p.explosiveness = float(spec["explosiveness"])
		p.lifetime = float(spec["lifetime"])
		p.process_material = _shared_process_materials[new_kind] as Material
		p.draw_pass_1 = _shared_meshes[new_kind] as Mesh
		p.draw_passes = 1
	rec["kind"] = new_kind
	rec["is_styled"] = false
	_slot_records[slot_id] = rec


func _rescale_allocated_slots() -> void:
	for sid in _slot_records.keys():
		var rec: Dictionary = _slot_records[sid] as Dictionary
		var kind: String = str(rec.get("kind", "dust"))
		var energy: float = maxf(float(rec.get("energy", 1.0)), 0.1)
		var new_amount: int = get_effective_particle_amount(kind, energy)
		var p_val: Variant = rec.get("node", null)
		if p_val is GPUParticles3D and is_instance_valid(p_val):
			(p_val as GPUParticles3D).amount = new_amount
		rec["particle_amount"] = new_amount
		_slot_records[sid] = rec


func _ensure_combat_vfx_actors() -> void:
	if _combat_vfx_actors != null and is_instance_valid(_combat_vfx_actors):
		return
	var actors: Node3D = CombatVfxActorsScript.new() as Node3D
	actors.name = "CombatVfxActors"
	add_child(actors)
	actors.call("initialize")
	_combat_vfx_actors = actors


func _ensure_combat_blade_ribbon() -> void:
	if _combat_blade_ribbon != null and is_instance_valid(_combat_blade_ribbon):
		return
	var ribbon: Node3D = CombatBladeRibbonScript.new() as Node3D
	ribbon.name = "CombatBladeRibbon"
	add_child(ribbon)
	ribbon.call("initialize")
	if ribbon.has_method("set_tip_spark_callback"):
		ribbon.call("set_tip_spark_callback", Callable(self, "_on_blade_tip_spark"))
	_combat_blade_ribbon = ribbon


func _on_blade_tip_spark(tip_pos: Vector3, tip_dir: Vector3, edge_col: Color, weapon_style: int) -> void:
	if _is_shut_down or _combat_vfx_actors == null or not is_instance_valid(_combat_vfx_actors):
		return
	var is_mundane: bool = edge_col.a <= 0.50
	var spark_count: int = 1 if is_mundane else (3 if weapon_style == 1 else 2)
	var spark_scale: float = 0.045 if is_mundane else (0.10 if weapon_style == 1 else 0.075)
	var speed_rng: Vector2 = Vector2(1.8, 3.6) if is_mundane else Vector2(2.4, 5.8)
	var life_rng: Vector2 = Vector2(0.08, 0.14) if is_mundane else Vector2(0.10, 0.22)
	_combat_vfx_actors.call(
		"spawn_shards",
		"diamond_spark",
		tip_pos,
		spark_count,
		tip_dir,
		edge_col,
		speed_rng,
		life_rng,
		spark_scale,
		-8.0
	)


func _build_styled_spec(route_kind: String, style_override: Dictionary) -> Dictionary:
	var spec: Dictionary = _get_effect_spec(route_kind).duplicate()
	var elem_token: String = str(style_override.get("element", style_override.get("school", ""))).strip_edges().to_lower()
	if not elem_token.is_empty():
		var pal: Dictionary = CombatVfxActorsScript.resolve_school_palette(elem_token)
		spec["color"] = pal["outer"]
		spec["color_end"] = Color((pal["core"] as Color).r * 0.45, (pal["core"] as Color).g * 0.45, (pal["core"] as Color).b * 0.45, 0.0)
		spec["emission_energy"] = float(pal["emission"])
	for k: String in ["color", "color_start", "color_end", "emission_energy", "soft_fade_distance", "velocity_stretch", "max_stretch", "quad_size", "lifetime", "explosiveness", "spread", "vel_min", "vel_max", "gravity", "scale_min", "scale_max", "damping", "collision_bounce", "foam_flow_decay", "foam_decay_rate"]:
		if style_override.has(k):
			if k == "color_start":
				spec["color"] = style_override[k]
			else:
				spec[k] = style_override[k]
	return spec


func _compute_style_cache_key(route_kind: String, style_override: Dictionary, spec: Dictionary) -> String:
	var tag: String = str(style_override.get("style_id", style_override.get("element", style_override.get("school", "")))).strip_edges().to_lower()
	var c: Color = spec["color"] as Color
	var g: Vector3 = spec["gravity"] as Vector3
	return "%s::%s::%02x%02x%02x::%.1f::%.1f" % [
		route_kind,
		tag,
		clampi(int(round(c.r * 255.0)), 0, 255),
		clampi(int(round(c.g * 255.0)), 0, 255),
		clampi(int(round(c.b * 255.0)), 0, 255),
		float(spec.get("emission_energy", 1.0)),
		g.y,
	]


func _ensure_styled_resources(style_key: String, spec: Dictionary) -> void:
	_ensure_shaders_loaded()
	if not _styled_draw_materials.has(style_key):
		_styled_draw_materials[style_key] = _create_draw_material(spec)
	if not _styled_meshes.has(style_key):
		_styled_meshes[style_key] = _create_particle_mesh(spec, _styled_draw_materials[style_key] as Material)
	if not _styled_process_materials.has(style_key):
		_styled_process_materials[style_key] = _create_process_material(spec)


func _apply_event_uniforms(kind: String, normal: Vector3, velocity: Vector3, energy: float, age: float) -> void:
	if not _shared_process_materials.has(kind):
		return
	_apply_event_uniforms_to_material(_shared_process_materials[kind], _get_effect_spec(kind), normal, velocity, energy, age)


func _apply_event_uniforms_to_material(
	mat_val: Variant,
	spec: Dictionary,
	normal: Vector3,
	velocity: Vector3,
	energy: float,
	age: float
) -> void:
	if not (mat_val is ShaderMaterial):
		return
	var smat: ShaderMaterial = mat_val as ShaderMaterial
	var speed_boost: float = clampf(velocity.length() * 0.35 + maxf(energy, 0.0) * 0.4, 0.0, 8.0)
	var emit_dir: Vector3 = normal
	if velocity.length_squared() > 0.04:
		emit_dir = (normal * 0.65 + velocity.normalized() * 0.35).normalized()
	smat.set_shader_parameter("emit_direction", emit_dir)
	smat.set_shader_parameter("initial_velocity_min", float(spec["vel_min"]) + speed_boost * 0.4)
	smat.set_shader_parameter("initial_velocity_max", float(spec["vel_max"]) + speed_boost)
	var decay_rate: float = float(spec.get("foam_decay_rate", 1.4)) + clampf(age * 0.5, 0.0, 2.0)
	smat.set_shader_parameter("foam_decay_rate", decay_rate)


func _create_draw_material(spec: Dictionary) -> Material:
	if _soft_shader != null:
		var smat: ShaderMaterial = ShaderMaterial.new()
		smat.shader = _soft_shader
		var base_color: Color = spec["color"] as Color
		var end_color: Color = spec.get(
			"color_end",
			Color(base_color.r * 0.55, base_color.g * 0.55, base_color.b * 0.55, 0.0)
		) as Color
		smat.set_shader_parameter("soft_fade_distance", float(spec.get("soft_fade_distance", 0.45)))
		smat.set_shader_parameter("velocity_stretch", float(spec.get("velocity_stretch", 0.25)))
		smat.set_shader_parameter("max_stretch", float(spec.get("max_stretch", 3.2)))
		smat.set_shader_parameter("color_start", base_color)
		smat.set_shader_parameter("color_end", end_color)
		smat.set_shader_parameter("emission_energy", float(spec.get("emission_energy", 0.0)))
		smat.set_shader_parameter("foam_flow_decay", float(spec.get("foam_flow_decay", 0.0)))
		return smat

	var fallback: StandardMaterial3D = StandardMaterial3D.new()
	var c: Color = spec["color"] as Color
	fallback.albedo_color = c
	fallback.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	fallback.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA
	return fallback


func _create_particle_mesh(spec: Dictionary, draw_mat: Material) -> QuadMesh:
	var quad_size: float = float(spec["quad_size"])
	var mesh: QuadMesh = QuadMesh.new()
	mesh.size = Vector2(quad_size, quad_size)
	mesh.material = draw_mat
	return mesh


func _create_process_material(spec: Dictionary) -> Material:
	if _process_shader != null:
		var smat: ShaderMaterial = ShaderMaterial.new()
		smat.shader = _process_shader
		smat.set_shader_parameter("emit_direction", spec["direction"] as Vector3)
		smat.set_shader_parameter("spread_rad", deg_to_rad(float(spec["spread"])))
		smat.set_shader_parameter("initial_velocity_min", float(spec["vel_min"]))
		smat.set_shader_parameter("initial_velocity_max", float(spec["vel_max"]))
		smat.set_shader_parameter("gravity", spec["gravity"] as Vector3)
		smat.set_shader_parameter("scale_min", float(spec["scale_min"]))
		smat.set_shader_parameter("scale_max", float(spec["scale_max"]))
		smat.set_shader_parameter("drag", float(spec["damping"]))
		smat.set_shader_parameter("ground_height", float(spec.get("ground_height", 0.0)))
		smat.set_shader_parameter("collision_bounce", float(spec.get("collision_bounce", 0.3)))
		smat.set_shader_parameter("collision_friction", float(spec.get("collision_friction", 0.25)))
		smat.set_shader_parameter("foam_decay_rate", float(spec.get("foam_decay_rate", 1.4)))
		smat.set_shader_parameter("base_color", spec["color"] as Color)
		return smat
	return null


func _get_effect_spec(kind: String) -> Dictionary:
	match kind:
		"splash", "water_splash":
			return {
				"amount": 26,
				"lifetime": 0.55,
				"explosiveness": 0.92,
				"quad_size": 0.22,
				"color": Color(0.56, 0.86, 1.0, 0.88),
				"emission_energy": 0.15,
				"soft_fade_distance": 0.40,
				"velocity_stretch": 0.35,
				"foam_flow_decay": 1.2,
				"foam_decay_rate": 1.5,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 58.0,
				"vel_min": 2.4,
				"vel_max": 5.4,
				"gravity": Vector3(0.0, -11.5, 0.0),
				"scale_min": 0.55,
				"scale_max": 1.25,
				"damping": 0.65,
				"collision_bounce": 0.25,
			}
		"wave_break":
			return {
				"amount": 30,
				"lifetime": 0.72,
				"explosiveness": 0.84,
				"quad_size": 0.32,
				"color": Color(0.78, 0.94, 1.0, 0.85),
				"emission_energy": 0.12,
				"soft_fade_distance": 0.65,
				"velocity_stretch": 0.22,
				"foam_flow_decay": 1.6,
				"foam_decay_rate": 1.8,
				"direction": Vector3(0.0, 0.85, 0.52),
				"spread": 68.0,
				"vel_min": 1.6,
				"vel_max": 4.2,
				"gravity": Vector3(0.0, -8.8, 0.0),
				"scale_min": 0.7,
				"scale_max": 1.5,
				"damping": 1.1,
				"collision_bounce": 0.18,
			}
		"mist_spray":
			return {
				"amount": 20,
				"lifetime": 0.95,
				"explosiveness": 0.65,
				"quad_size": 0.42,
				"color": Color(0.84, 0.93, 0.98, 0.48),
				"emission_energy": 0.05,
				"soft_fade_distance": 0.85,
				"velocity_stretch": 0.10,
				"foam_flow_decay": 1.0,
				"foam_decay_rate": 1.2,
				"direction": Vector3(0.0, 0.75, 0.0),
				"spread": 95.0,
				"vel_min": 0.6,
				"vel_max": 2.0,
				"gravity": Vector3(0.0, -1.2, 0.0),
				"scale_min": 0.85,
				"scale_max": 1.8,
				"damping": 2.2,
				"collision_bounce": 0.05,
			}
		"steam":
			return {
				"amount": 22,
				"lifetime": 1.15,
				"explosiveness": 0.50,
				"quad_size": 0.46,
				"color": Color(0.92, 0.94, 0.96, 0.52),
				"emission_energy": 0.08,
				"soft_fade_distance": 0.90,
				"velocity_stretch": 0.08,
				"foam_flow_decay": 0.9,
				"foam_decay_rate": 1.1,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 42.0,
				"vel_min": 0.8,
				"vel_max": 2.1,
				"gravity": Vector3(0.0, 1.4, 0.0),
				"scale_min": 0.9,
				"scale_max": 1.9,
				"damping": 1.5,
				"collision_bounce": 0.0,
			}
		"foam":
			return {
				"amount": 18,
				"lifetime": 1.30,
				"explosiveness": 0.72,
				"quad_size": 0.36,
				"color": Color(0.90, 0.96, 1.0, 0.68),
				"emission_energy": 0.06,
				"soft_fade_distance": 0.55,
				"velocity_stretch": 0.12,
				"foam_flow_decay": 2.1,
				"foam_decay_rate": 2.0,
				"direction": Vector3(0.0, 0.25, 0.0),
				"spread": 115.0,
				"vel_min": 0.3,
				"vel_max": 1.2,
				"gravity": Vector3(0.0, -2.5, 0.0),
				"scale_min": 0.75,
				"scale_max": 1.45,
				"damping": 2.6,
				"collision_bounce": 0.05,
			}
		"sparks", "hit_spark":
			return {
				"amount": 22,
				"lifetime": 0.32,
				"explosiveness": 0.96,
				"quad_size": 0.14,
				"color": Color(1.0, 0.86, 0.38, 1.0),
				"emission_energy": 2.6,
				"soft_fade_distance": 0.25,
				"velocity_stretch": 0.65,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.5,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 145.0,
				"vel_min": 3.2,
				"vel_max": 7.0,
				"gravity": Vector3(0.0, -9.8, 0.0),
				"scale_min": 0.45,
				"scale_max": 1.05,
				"damping": 2.2,
				"collision_bounce": 0.55,
			}
		"flame", "fire_burst":
			return {
				"amount": 28,
				"lifetime": 0.58,
				"explosiveness": 0.86,
				"quad_size": 0.28,
				"color": Color(1.0, 0.42, 0.10, 0.95),
				"emission_energy": 2.9,
				"soft_fade_distance": 0.55,
				"velocity_stretch": 0.28,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.8,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 62.0,
				"vel_min": 1.8,
				"vel_max": 4.5,
				"gravity": Vector3(0.0, 1.8, 0.0),
				"scale_min": 0.7,
				"scale_max": 1.45,
				"damping": 1.4,
				"collision_bounce": 0.1,
			}
		"ice_shards":
			return {
				"amount": 24,
				"lifetime": 0.48,
				"explosiveness": 0.94,
				"quad_size": 0.18,
				"color": Color(0.68, 0.92, 1.0, 0.94),
				"emission_energy": 1.4,
				"soft_fade_distance": 0.30,
				"velocity_stretch": 0.45,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.7,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 120.0,
				"vel_min": 2.6,
				"vel_max": 6.2,
				"gravity": Vector3(0.0, -11.0, 0.0),
				"scale_min": 0.5,
				"scale_max": 1.15,
				"damping": 0.9,
				"collision_bounce": 0.48,
			}
		"rain_snow":
			return {
				"amount": 32,
				"lifetime": 0.90,
				"explosiveness": 0.25,
				"quad_size": 0.16,
				"color": Color(0.82, 0.90, 0.98, 0.62),
				"emission_energy": 0.05,
				"soft_fade_distance": 0.35,
				"velocity_stretch": 0.55,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.6,
				"direction": Vector3(0.0, -1.0, 0.0),
				"spread": 18.0,
				"vel_min": 3.5,
				"vel_max": 6.5,
				"gravity": Vector3(0.0, -6.5, 0.0),
				"scale_min": 0.45,
				"scale_max": 0.95,
				"damping": 0.4,
				"collision_bounce": 0.05,
			}
		"spell":
			return {
				"amount": 26,
				"lifetime": 0.68,
				"explosiveness": 0.86,
				"quad_size": 0.24,
				"color": Color(0.68, 0.42, 1.0, 0.96),
				"color_end": Color(0.28, 0.14, 0.64, 0.0),
				"emission_energy": 3.4,
				"soft_fade_distance": 0.48,
				"velocity_stretch": 0.38,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.7,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 135.0,
				"vel_min": 2.0,
				"vel_max": 5.4,
				"gravity": Vector3(0.0, 0.9, 0.0),
				"scale_min": 0.58,
				"scale_max": 1.32,
				"damping": 1.7,
				"collision_bounce": 0.22,
			}
		"lightning_arc":
			return {
				"amount": 24,
				"lifetime": 0.26,
				"explosiveness": 0.98,
				"quad_size": 0.16,
				"color": Color(0.76, 0.96, 1.0, 1.0),
				"color_end": Color(0.24, 0.56, 1.0, 0.0),
				"emission_energy": 4.6,
				"soft_fade_distance": 0.22,
				"velocity_stretch": 0.92,
				"max_stretch": 5.5,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.4,
				"direction": Vector3(0.0, 0.6, 0.0),
				"spread": 168.0,
				"vel_min": 4.8,
				"vel_max": 10.5,
				"gravity": Vector3(0.0, 0.0, 0.0),
				"scale_min": 0.42,
				"scale_max": 0.96,
				"damping": 3.6,
				"collision_bounce": 0.62,
			}
		"heal_mote":
			return {
				"amount": 22,
				"lifetime": 1.08,
				"explosiveness": 0.45,
				"quad_size": 0.26,
				"color": Color(0.46, 0.98, 0.68, 0.94),
				"color_end": Color(0.96, 0.94, 0.58, 0.0),
				"emission_energy": 2.4,
				"soft_fade_distance": 0.65,
				"velocity_stretch": 0.16,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.6,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 68.0,
				"vel_min": 0.65,
				"vel_max": 1.95,
				"gravity": Vector3(0.0, 2.2, 0.0),
				"scale_min": 0.62,
				"scale_max": 1.38,
				"damping": 1.4,
				"collision_bounce": 0.05,
			}
		"hit_impact":
			return {
				"amount": 28,
				"lifetime": 0.30,
				"explosiveness": 0.98,
				"quad_size": 0.20,
				"color": Color(1.0, 0.74, 0.26, 1.0),
				"emission_energy": 3.2,
				"soft_fade_distance": 0.32,
				"velocity_stretch": 0.70,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 0.6,
				"direction": Vector3(0.0, 1.0, 0.0),
				"spread": 155.0,
				"vel_min": 3.8,
				"vel_max": 8.0,
				"gravity": Vector3(0.0, -8.5, 0.0),
				"scale_min": 0.55,
				"scale_max": 1.2,
				"damping": 2.8,
				"collision_bounce": 0.45,
			}
		_:
			# dust / dust_step
			return {
				"amount": 16,
				"lifetime": 0.58,
				"explosiveness": 0.82,
				"quad_size": 0.34,
				"color": Color(0.72, 0.66, 0.54, 0.62),
				"emission_energy": 0.0,
				"soft_fade_distance": 0.70,
				"velocity_stretch": 0.08,
				"foam_flow_decay": 0.0,
				"foam_decay_rate": 1.0,
				"direction": Vector3(0.0, 0.65, 0.0),
				"spread": 88.0,
				"vel_min": 0.6,
				"vel_max": 1.9,
				"gravity": Vector3(0.0, 0.25, 0.0),
				"scale_min": 0.75,
				"scale_max": 1.45,
				"damping": 1.9,
				"collision_bounce": 0.05,
			}
