class_name EffectRoutes
extends Node3D

## Seat 213B: Effect Routing, Idempotent Deduplication, Priority Eviction,
## and RTX 30-Series Quality Tier Scaling (Gameplay & Water Mass Invariant).

const ROUTE_CATEGORIES: Array = [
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

# Higher number = higher priority when pool is full.
# Critical combat/interaction routes preempt ambient pools (dust, rain_snow, foam).
const ROUTE_PRIORITIES: Dictionary = {
	"hit_impact": 100,
	"spell": 90,
	"flame": 80,
	"ice_shards": 75,
	"splash": 70,
	"sparks": 65,
	"wave_break": 60,
	"steam": 45,
	"mist_spray": 35,
	"foam": 20,
	"rain_snow": 15,
	"dust": 10,
}

const QUALITY_DENSITY_SCALES: Dictionary = {
	"low": 0.35,
	"medium": 0.65,
	"high": 1.0,
	"ultra": 1.4,
}

const MAX_EVENT_HISTORY: int = 4096

var _vfx_pool: VfxPool = null
var _owns_vfx_pool: bool = false
var _quality_tier: String = "high"

var _seen_event_ids: Dictionary = {}
var _seen_event_order: Array = []

var _emitted_count: int = 0
var _deduplicated_count: int = 0
var _evicted_count: int = 0
var _rejected_count: int = 0
var _route_counts: Dictionary = {}


func _ready() -> void:
	_ensure_pool()


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


func bind_vfx_pool(pool: VfxPool, take_ownership: bool = false) -> void:
	if _vfx_pool != null and _owns_vfx_pool and _vfx_pool != pool and is_instance_valid(_vfx_pool):
		_vfx_pool.shutdown()
		if _vfx_pool.get_parent() != null:
			_vfx_pool.get_parent().remove_child(_vfx_pool)
		_vfx_pool.free()
	_vfx_pool = pool
	_owns_vfx_pool = take_ownership
	if _vfx_pool != null:
		_vfx_pool.set_quality_tier(_quality_tier)


func get_vfx_pool() -> VfxPool:
	_ensure_pool()
	return _vfx_pool


func set_quality_tier(tier: String) -> String:
	var normalized: String = tier.strip_edges().to_lower()
	if not QUALITY_DENSITY_SCALES.has(normalized):
		normalized = "high"
	_quality_tier = normalized
	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		_vfx_pool.set_quality_tier(_quality_tier)
	return _quality_tier


func get_quality_tier() -> String:
	return _quality_tier


func get_density_scale(tier: String = "") -> float:
	var key: String = _quality_tier if tier.is_empty() else tier.strip_edges().to_lower()
	return float(QUALITY_DENSITY_SCALES.get(key, 1.0))


func get_route_priority(route: String) -> int:
	return int(ROUTE_PRIORITIES.get(route, 10))


func resolve_route(material: String, energy: float = 1.0, age: float = 0.0) -> String:
	var token: String = material.strip_edges().to_lower()
	if ROUTE_PRIORITIES.has(token):
		return token

	match token:
		"water", "river", "lake", "puddle", "water_splash":
			if energy >= 4.0:
				return "wave_break"
			if energy < 0.35 or age > 1.2:
				return "mist_spray"
			return "splash"
		"surf", "breaker", "crest":
			return "wave_break"
		"mist", "spray", "aerosol":
			return "mist_spray"
		"boiling", "quench", "vapor":
			return "steam"
		"wake", "froth":
			return "foam"
		"metal", "steel", "iron", "flint", "spark", "hit_spark", "parry":
			return "sparks"
		"fire", "ember", "magma", "cinder", "fire_burst":
			return "flame"
		"ice", "frost", "crystal", "glacier":
			return "ice_shards"
		"rain", "snow", "sleet", "weather":
			return "rain_snow"
		"arcane", "magic", "lightning", "lightning_arc", "heal_mote", "mana", "shadow", "necrotic", "holy", "radiant", "nature", "heal", "poison", "venom", "acid", "force", "earth", "wind", "gale":
			return "spell"
		"impact", "hit", "combat", "slash", "crit", "strike", "shockwave":
			return "hit_impact"
		_:
			return "dust"


## Authoritative gameplay/physics invariants computed strictly from (energy, material).
## 100% independent of quality_tier and visual particle density.
func evaluate_gameplay_invariants(energy: float, material: String) -> Dictionary:
	var safe_energy: float = maxf(energy, 0.0)
	var route: String = resolve_route(material, safe_energy, 0.0)
	var damage_mult: float = 0.0
	var water_mass_mult: float = 0.0

	match route:
		"hit_impact":
			damage_mult = 12.0
		"spell":
			damage_mult = 10.5
		"flame":
			damage_mult = 8.0
		"ice_shards":
			damage_mult = 7.5
		"sparks":
			damage_mult = 3.0
		"splash":
			water_mass_mult = 4.5
		"wave_break":
			water_mass_mult = 9.0
		"mist_spray":
			water_mass_mult = 0.75
		"steam":
			water_mass_mult = 0.40
		"foam":
			water_mass_mult = 0.60
		_:
			damage_mult = 0.0
			water_mass_mult = 0.0

	return {
		"route": route,
		"damage_value": safe_energy * damage_mult,
		"water_mass_kg": safe_energy * water_mass_mult,
		"impulse_ns": safe_energy * 2.5,
	}


## Idempotent VFX event entry point.
## Same event_id emits strictly once; priority preemption protects high-priority
## events when pools are full; quality tier scales only particle count while
## leaving damage, water mass, and physics 100% invariant.
func emit_event(
	event_id: int,
	material: String,
	energy: float,
	normal: Vector3,
	velocity: Vector3,
	age: float,
	world_pos: Vector3 = Vector3.ZERO,
	style_override: Dictionary = {}
) -> Dictionary:
	_ensure_pool()

	var route: String = resolve_route(material, energy, age)
	var priority: int = get_route_priority(route)
	var invariants: Dictionary = evaluate_gameplay_invariants(energy, material)

	# 1. Idempotent deduplication by event_id
	if event_id >= 0 and _seen_event_ids.has(event_id):
		_deduplicated_count += 1
		return {
			"ok": true,
			"emitted": false,
			"deduplicated": true,
			"event_id": event_id,
			"route": str(_seen_event_ids[event_id]),
			"priority": priority,
			"particle_count": 0,
			"quality_tier": _quality_tier,
			"density_scale": get_density_scale(),
			"damage_value": float(invariants["damage_value"]),
			"water_mass_kg": float(invariants["water_mass_kg"]),
			"impulse_ns": float(invariants["impulse_ns"]),
			"evicted": false,
			"evicted_route": "",
			"stale_trail_cleared": false,
		}

	# Record event_id before emitting so concurrent/re-entrant duplicates are blocked
	if event_id >= 0:
		_record_event_id(event_id, route)

	var spawn_res: Dictionary = {}
	if not style_override.is_empty() and _vfx_pool.has_method("spawn_styled_effect"):
		spawn_res = _vfx_pool.call(
			"spawn_styled_effect",
			route,
			style_override,
			world_pos,
			normal,
			velocity,
			energy,
			priority,
			event_id
		) as Dictionary
	else:
		spawn_res = _vfx_pool.spawn_routed_effect(
			route,
			world_pos,
			normal,
			velocity,
			energy,
			priority,
			event_id,
			age
		)

	var emitted_ok: bool = bool(spawn_res.get("ok", false))
	var did_evict: bool = bool(spawn_res.get("evicted", false))
	var evicted_route: String = str(spawn_res.get("evicted_route", ""))

	if emitted_ok:
		_emitted_count += 1
		_route_counts[route] = int(_route_counts.get(route, 0)) + 1
		if did_evict:
			_evicted_count += 1
	else:
		_rejected_count += 1

	return {
		"ok": emitted_ok,
		"emitted": emitted_ok,
		"deduplicated": false,
		"event_id": event_id,
		"route": route,
		"priority": priority,
		"slot_id": int(spawn_res.get("slot_id", -1)),
		"particle_count": int(spawn_res.get("particle_amount", 0)),
		"quality_tier": _quality_tier,
		"density_scale": get_density_scale(),
		"damage_value": float(invariants["damage_value"]),
		"water_mass_kg": float(invariants["water_mass_kg"]),
		"impulse_ns": float(invariants["impulse_ns"]),
		"reused": bool(spawn_res.get("reused", false)),
		"evicted": did_evict,
		"evicted_route": evicted_route,
		"stale_trail_cleared": bool(spawn_res.get("stale_trail_cleared", false)),
		"slot_position": spawn_res.get("slot_position", world_pos),
		"slot_velocity": spawn_res.get("slot_velocity", velocity),
		"reason": str(spawn_res.get("reason", "")),
	}


func clear_event_history() -> void:
	_seen_event_ids.clear()
	_seen_event_order.clear()


func has_seen_event(event_id: int) -> bool:
	return _seen_event_ids.has(event_id)


func get_route_stats() -> Dictionary:
	var pool_stats: Dictionary = {}
	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		pool_stats = _vfx_pool.get_pool_stats()
	return {
		"quality_tier": _quality_tier,
		"density_scale": get_density_scale(),
		"emitted_count": _emitted_count,
		"deduplicated_count": _deduplicated_count,
		"evicted_count": _evicted_count,
		"rejected_count": _rejected_count,
		"seen_event_count": _seen_event_ids.size(),
		"route_counts": _route_counts.duplicate(),
		"registered_routes": ROUTE_CATEGORIES,
		"pool_stats": pool_stats,
	}


func shutdown() -> Dictionary:
	clear_event_history()
	_route_counts.clear()
	var pool_shutdown: Dictionary = {
		"active_rid_holders": 0,
		"total_slots": 0,
		"total_active": 0,
	}
	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		pool_shutdown = _vfx_pool.shutdown()
		if _owns_vfx_pool:
			if _vfx_pool.get_parent() != null:
				_vfx_pool.get_parent().remove_child(_vfx_pool)
			_vfx_pool.free()
	_vfx_pool = null
	_owns_vfx_pool = false
	return pool_shutdown


func _ensure_pool() -> void:
	if _vfx_pool != null and is_instance_valid(_vfx_pool):
		return
	var pool: VfxPool = VfxPool.new()
	pool.name = "OwnedVfxPool"
	pool.set_quality_tier(_quality_tier)
	add_child(pool)
	_vfx_pool = pool
	_owns_vfx_pool = true


func _record_event_id(event_id: int, route: String) -> void:
	_seen_event_ids[event_id] = route
	_seen_event_order.append(event_id)
	if _seen_event_order.size() > MAX_EVENT_HISTORY:
		var oldest: int = int(_seen_event_order.pop_front())
		_seen_event_ids.erase(oldest)
