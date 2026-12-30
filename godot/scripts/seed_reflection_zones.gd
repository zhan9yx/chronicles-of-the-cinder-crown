class_name SeedReflectionZones
extends Node3D

## M1-03 Zoned Native ReflectionProbe Manager.
##
## Uses Godot 4.7 built-in `ReflectionProbe` nodes placed cleanly for Harbor, Plaza,
## Canal, and Interior zones with strict `UPDATE_ONCE` mode and throttled rebakes on
## major time-of-day or weather shifts (zero per-frame reflection rebake stalls).
## Provides seamless specular/sky/architecture fallback reflections whenever SSR
## misses off-screen geometry.

const GROUP := &"seed_reflection_zones"

const KIND_HARBOR := "harbor"
const KIND_PLAZA := "plaza"
const KIND_CANAL := "canal"
const KIND_INTERIOR := "interior"

const VALID_KINDS := [
	KIND_HARBOR,
	KIND_PLAZA,
	KIND_CANAL,
	KIND_INTERIOR,
]

const TIME_SHIFT_THRESHOLD_01 := 0.04
const WETNESS_SHIFT_THRESHOLD := 0.25
const OVERCAST_SHIFT_THRESHOLD := 0.28
const PROBE_CULL_MASK_EXTERIOR := 0x7FFFF # Exclude layer 20 far-plane sky quad from probe capture

const ZONE_KIND_DEFAULTS := {
	KIND_HARBOR: {
		"size": Vector3(140.0, 34.0, 140.0),
		"box_projection": false,
		"interior": false,
		"blend_distance": 10.0,
		"max_distance": 160.0,
		"base_intensity": 1.0,
		"wet_intensity_boost": 0.14,
		"ambient_mode": ReflectionProbe.AMBIENT_ENVIRONMENT,
		"ambient_color": Color(0.55, 0.66, 0.78, 1.0),
		"ambient_color_energy": 0.45,
		"priority": 1,
	},
	KIND_PLAZA: {
		"size": Vector3(68.0, 24.0, 68.0),
		"box_projection": true,
		"interior": false,
		"blend_distance": 6.0,
		"max_distance": 80.0,
		"base_intensity": 0.96,
		"wet_intensity_boost": 0.16,
		"ambient_mode": ReflectionProbe.AMBIENT_ENVIRONMENT,
		"ambient_color": Color(0.72, 0.68, 0.62, 1.0),
		"ambient_color_energy": 0.42,
		"priority": 2,
	},
	KIND_CANAL: {
		"size": Vector3(84.0, 18.0, 32.0),
		"box_projection": true,
		"interior": false,
		"blend_distance": 4.5,
		"max_distance": 64.0,
		"base_intensity": 1.05,
		"wet_intensity_boost": 0.18,
		"ambient_mode": ReflectionProbe.AMBIENT_ENVIRONMENT,
		"ambient_color": Color(0.52, 0.62, 0.70, 1.0),
		"ambient_color_energy": 0.40,
		"priority": 3,
	},
	KIND_INTERIOR: {
		"size": Vector3(20.0, 9.0, 20.0),
		"box_projection": true,
		"interior": true,
		"blend_distance": 1.5,
		"max_distance": 28.0,
		"base_intensity": 0.88,
		"wet_intensity_boost": 0.0,
		"ambient_mode": ReflectionProbe.AMBIENT_COLOR,
		"ambient_color": Color(0.92, 0.76, 0.56, 1.0),
		"ambient_color_energy": 0.52,
		"priority": 4,
	},
}

const TIER_POLICY := {
	"Low": {
		"max_active_probes": 2,
		"enable_shadows": false,
		"min_rebake_interval_s": 12.0,
		"max_rebakes_per_tick": 1,
		"intensity_scale": 0.85,
	},
	"Medium": {
		"max_active_probes": 4,
		"enable_shadows": false,
		"min_rebake_interval_s": 8.0,
		"max_rebakes_per_tick": 1,
		"intensity_scale": 0.95,
	},
	"High": {
		"max_active_probes": 6,
		"enable_shadows": true,
		"min_rebake_interval_s": 5.0,
		"max_rebakes_per_tick": 1,
		"intensity_scale": 1.0,
	},
	"Ultra": {
		"max_active_probes": 8,
		"enable_shadows": true,
		"min_rebake_interval_s": 3.0,
		"max_rebakes_per_tick": 2,
		"intensity_scale": 1.05,
	},
}

var _zones: Dictionary = {}
var _tier := "High"
var _policy: Dictionary = TIER_POLICY.High
var _probes_enabled: bool = true
var _last_sim_time_s: float = -1000.0
var _last_condition_id: String = "noon_clear"
var _last_weather_id: String = "clear"
var _last_day_phase01: float = 0.5
var _last_wetness_01: float = 0.0
var _last_overcast_01: float = 0.1
var _last_daylight_factor: float = 1.0
var _total_rebakes: int = 0
var _skipped_throttled_checks: int = 0
var _is_shut_down: bool = false


func _ready() -> void:
	add_to_group(GROUP)


func _exit_tree() -> void:
	shutdown()


func _notification(what: int) -> void:
	if what == NOTIFICATION_PREDELETE:
		shutdown()


static func normalize_kind(kind: String) -> String:
	var k := kind.strip_edges().to_lower()
	if k in VALID_KINDS:
		return k
	match k:
		"dock", "bay", "port", "waterfront", "quay":
			return KIND_HARBOR
		"square", "market", "courtyard", "civic":
			return KIND_PLAZA
		"waterway", "river", "channel", "sluice":
			return KIND_CANAL
		"indoor", "tavern", "shop", "hall", "room", "building":
			return KIND_INTERIOR
		_:
			return KIND_PLAZA


static func normalize_tier(tier: String) -> String:
	var t := tier.strip_edges().to_lower()
	match t:
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"


func set_quality_tier(tier: String) -> Dictionary:
	_tier = normalize_tier(tier)
	_policy = TIER_POLICY[_tier]
	var allow_shadows: bool = bool(_policy["enable_shadows"])
	for rec: Dictionary in _zones.values():
		var probe: ReflectionProbe = rec["probe"]
		if probe != null and is_instance_valid(probe):
			probe.enable_shadows = allow_shadows and not bool(rec["disable_shadows"])
			probe.update_mode = ReflectionProbe.UPDATE_ONCE
			_apply_probe_intensity(rec)
	_apply_active_probe_budget(Vector3.ZERO)
	return _policy.duplicate(true)


func get_quality_tier() -> String:
	return _tier


func set_probes_enabled(enabled: bool) -> Dictionary:
	_probes_enabled = enabled
	_apply_active_probe_budget(Vector3.ZERO)
	return {
		"probes_enabled": _probes_enabled,
		"quality_tier": _tier,
		"active_probes": get_active_probe_count(),
	}


func is_probes_enabled() -> bool:
	return _probes_enabled


func get_active_probe_count() -> int:
	if not _probes_enabled:
		return 0
	var count: int = 0
	for rec: Dictionary in _zones.values():
		var probe: ReflectionProbe = rec.get("probe")
		if probe != null and is_instance_valid(probe) and probe.visible:
			count += 1
	return count


func register_zone(
	zone_id: String,
	zone_kind: String,
	center: Vector3,
	size: Vector3 = Vector3.ZERO,
	overrides: Dictionary = {}
) -> ReflectionProbe:
	_is_shut_down = false
	var clean_id := zone_id.strip_edges()
	if clean_id.is_empty() or not center.is_finite():
		return null

	var kind := normalize_kind(zone_kind)
	var defaults: Dictionary = ZONE_KIND_DEFAULTS[kind]
	var resolved_size: Vector3 = size if (size.is_finite() and size.x > 0.5 and size.y > 0.5 and size.z > 0.5) else (defaults["size"] as Vector3)

	var probe: ReflectionProbe = null
	var existing: Dictionary = _zones.get(clean_id, {})
	if not existing.is_empty() and is_instance_valid(existing.get("probe")):
		probe = existing["probe"] as ReflectionProbe
	else:
		probe = ReflectionProbe.new()
		probe.name = "ReflectionZone_%s" % clean_id
		add_child(probe)

	var is_interior: bool = bool(overrides.get("interior", defaults["interior"]))
	var box_proj: bool = bool(overrides.get("box_projection", defaults["box_projection"]))
	var blend_dist: float = maxf(0.0, float(overrides.get("blend_distance", defaults["blend_distance"])))
	var max_dist: float = maxf(1.0, float(overrides.get("max_distance", defaults["max_distance"])))
	var base_intensity: float = clampf(float(overrides.get("intensity", defaults["base_intensity"])), 0.1, 2.0)
	var wet_boost: float = clampf(float(overrides.get("wet_intensity_boost", defaults["wet_intensity_boost"])), 0.0, 0.5)
	var priority: int = int(overrides.get("priority", defaults["priority"]))
	var disable_shadows: bool = bool(overrides.get("disable_shadows", false))
	var origin_offset: Vector3 = overrides.get("origin_offset", Vector3.ZERO) as Vector3
	if not origin_offset.is_finite():
		origin_offset = Vector3.ZERO

	probe.position = center
	probe.size = resolved_size
	probe.origin_offset = origin_offset
	probe.update_mode = ReflectionProbe.UPDATE_ONCE
	probe.box_projection = box_proj
	probe.interior = is_interior
	probe.blend_distance = blend_dist
	probe.max_distance = max_dist
	probe.enable_shadows = bool(_policy["enable_shadows"]) and not disable_shadows
	probe.cull_mask = int(overrides.get("cull_mask", PROBE_CULL_MASK_EXTERIOR))
	probe.ambient_mode = int(overrides.get("ambient_mode", defaults["ambient_mode"])) as ReflectionProbe.AmbientMode
	probe.ambient_color = overrides.get("ambient_color", defaults["ambient_color"]) as Color
	probe.ambient_color_energy = float(overrides.get("ambient_color_energy", defaults["ambient_color_energy"]))

	var bounds := AABB(center - resolved_size * 0.5, resolved_size)
	var rec := {
		"zone_id": clean_id,
		"kind": kind,
		"center": center,
		"size": resolved_size,
		"bounds": bounds,
		"priority": priority,
		"base_intensity": base_intensity,
		"wet_intensity_boost": wet_boost,
		"disable_shadows": disable_shadows,
		"base_origin_offset": origin_offset,
		"offset_toggle": false,
		"probe": probe,
		"dirty": false,
		"bake_count": 1,
		"last_baked_time_s": _last_sim_time_s if _last_sim_time_s > -900.0 else 0.0,
		"last_baked_day_phase01": _last_day_phase01,
		"last_baked_weather_id": _last_weather_id,
		"last_baked_condition_id": _last_condition_id,
		"last_baked_wetness_01": _last_wetness_01,
		"last_baked_overcast_01": _last_overcast_01,
	}
	_zones[clean_id] = rec
	_apply_probe_intensity(rec)
	_apply_active_probe_budget(center)
	return probe


func register_default_city_zones(anchor_origin: Vector3 = Vector3.ZERO) -> Dictionary:
	var harbor := register_zone(
		"harbor_basin",
		KIND_HARBOR,
		anchor_origin + Vector3(0.0, 10.0, -90.0),
		Vector3(150.0, 34.0, 120.0)
	)
	var plaza := register_zone(
		"civic_plaza",
		KIND_PLAZA,
		anchor_origin + Vector3(0.0, 12.0, 0.0),
		Vector3(72.0, 24.0, 72.0)
	)
	var canal := register_zone(
		"merchant_canal",
		KIND_CANAL,
		anchor_origin + Vector3(-56.0, 8.0, -18.0),
		Vector3(34.0, 18.0, 96.0)
	)
	var interior := register_zone(
		"tavern_interior",
		KIND_INTERIOR,
		anchor_origin + Vector3(28.0, 4.5, 16.0),
		Vector3(20.0, 9.0, 18.0)
	)
	return {
		"ok": harbor != null and plaza != null and canal != null and interior != null,
		"registered_count": _zones.size(),
		"zone_ids": ["harbor_basin", "civic_plaza", "merchant_canal", "tavern_interior"],
	}


## Registers bounded native UPDATE_ONCE ReflectionProbe zones anchored to the
## capital layout (Harbor Bay, Port Market Plaza, Merchant Canal, Acropolis
## Civic Plaza, and Cathedral/Market Interior).
func register_capital_zones(anchor_origin: Vector3 = Vector3.ZERO) -> Dictionary:
	var harbor := register_zone(
		"harbor_basin",
		KIND_HARBOR,
		anchor_origin + Vector3(0.0, 12.0, -90.0),
		Vector3(150.0, 34.0, 120.0)
	)
	var market_plaza := register_zone(
		"port_market_plaza",
		KIND_PLAZA,
		anchor_origin + Vector3(48.0, 18.0, -424.0),
		Vector3(76.0, 24.0, 76.0)
	)
	var canal := register_zone(
		"merchant_canal",
		KIND_CANAL,
		anchor_origin + Vector3(-56.0, 10.0, -18.0),
		Vector3(34.0, 18.0, 96.0)
	)
	var acropolis_plaza := register_zone(
		"civic_plaza",
		KIND_PLAZA,
		anchor_origin + Vector3(344.0, 148.0, -1120.0),
		Vector3(84.0, 28.0, 84.0)
	)
	var cathedral_interior := register_zone(
		"cathedral_market_interior",
		KIND_INTERIOR,
		anchor_origin + Vector3(216.0, 18.0, -384.0),
		Vector3(28.0, 12.0, 28.0)
	)
	return {
		"ok": (
			harbor != null
			and market_plaza != null
			and canal != null
			and acropolis_plaza != null
			and cathedral_interior != null
		),
		"registered_count": _zones.size(),
		"zone_ids": [
			"harbor_basin",
			"port_market_plaza",
			"merchant_canal",
			"civic_plaza",
			"cathedral_market_interior",
		],
	}


func unregister_zone(zone_id: String) -> bool:
	if not _zones.has(zone_id):
		return false
	var rec: Dictionary = _zones[zone_id]
	var probe: ReflectionProbe = rec.get("probe")
	if probe != null and is_instance_valid(probe):
		if probe.get_parent() != null:
			probe.get_parent().remove_child(probe)
		probe.free()
	_zones.erase(zone_id)
	return true


func get_probe(zone_id: String) -> ReflectionProbe:
	if not _zones.has(zone_id):
		return null
	var probe: Variant = _zones[zone_id].get("probe")
	return probe as ReflectionProbe if (probe is ReflectionProbe and is_instance_valid(probe)) else null


func query_zone_at(world_pos: Vector3) -> Dictionary:
	if _zones.is_empty() or not world_pos.is_finite():
		return {"found": false, "zone_id": "", "kind": "none", "inside": false}
	var best_inside: Dictionary = {}
	var best_inside_prio: int = -1
	var best_inside_dist_sq: float = INF
	var nearest: Dictionary = {}
	var nearest_dist_sq: float = INF

	for rec: Dictionary in _zones.values():
		var bounds: AABB = rec["bounds"]
		var center: Vector3 = rec["center"]
		var dist_sq: float = world_pos.distance_squared_to(center)
		if dist_sq < nearest_dist_sq:
			nearest_dist_sq = dist_sq
			nearest = rec
		if bounds.has_point(world_pos):
			var prio: int = int(rec["priority"])
			if prio > best_inside_prio or (prio == best_inside_prio and dist_sq < best_inside_dist_sq):
				best_inside_prio = prio
				best_inside_dist_sq = dist_sq
				best_inside = rec

	if not best_inside.is_empty():
		return {
			"found": true,
			"inside": true,
			"zone_id": best_inside["zone_id"],
			"kind": best_inside["kind"],
			"priority": best_inside["priority"],
			"distance_m": sqrt(best_inside_dist_sq),
		}
	return {
		"found": true,
		"inside": false,
		"zone_id": nearest["zone_id"],
		"kind": nearest["kind"],
		"priority": nearest["priority"],
		"distance_m": sqrt(nearest_dist_sq),
	}


## Evaluates whether a major time-of-day or weather shift requires a throttled
## UPDATE_ONCE probe refresh. Never enables UPDATE_ALWAYS and enforces per-tick
## and cooldown budgets so reflection updates never cause frame stalls.
func notify_environment_state(
	sim_time_s: float,
	weather_telemetry: Dictionary,
	viewer_pos: Vector3 = Vector3.INF
) -> Dictionary:
	if not is_finite(sim_time_s):
		sim_time_s = maxf(0.0, _last_sim_time_s)
	_last_sim_time_s = sim_time_s

	var day_phase01: float = fposmod(float(weather_telemetry.get("day_phase01", _last_day_phase01)), 1.0)
	var weather_id: String = str(weather_telemetry.get("everyday_weather", weather_telemetry.get("weather_id", _last_weather_id))).strip_edges().to_lower()
	var condition_id: String = str(weather_telemetry.get("condition_id", _last_condition_id)).strip_edges().to_lower()
	var wetness_01: float = clampf(float(weather_telemetry.get("wetness_01", weather_telemetry.get("wet_gloss_01", _last_wetness_01))), 0.0, 1.0)
	var overcast_01: float = clampf(float(weather_telemetry.get("sky_overcast_01", _last_overcast_01)), 0.0, 1.0)
	var daylight_factor: float = clampf(float(weather_telemetry.get("daylight_factor", _last_daylight_factor)), 0.0, 1.0)

	_last_day_phase01 = day_phase01
	_last_weather_id = weather_id
	_last_condition_id = condition_id
	_last_wetness_01 = wetness_01
	_last_overcast_01 = overcast_01
	_last_daylight_factor = daylight_factor

	var ref_pos: Vector3 = viewer_pos if viewer_pos.is_finite() else Vector3.ZERO
	_apply_active_probe_budget(ref_pos)
	if not _probes_enabled:
		return {
			"probes_enabled": false,
			"rebaked_this_tick": 0,
			"rebaked_zone_ids": [],
			"pending_rebakes": 0,
			"total_rebakes": _total_rebakes,
			"all_update_once": _all_probes_update_once(),
		}

	var min_interval: float = float(_policy["min_rebake_interval_s"])
	var max_per_tick: int = int(_policy["max_rebakes_per_tick"])
	var dirty_candidates: Array[Dictionary] = []

	for rec: Dictionary in _zones.values():
		var probe: ReflectionProbe = rec.get("probe")
		if probe == null or not is_instance_valid(probe):
			continue
		probe.update_mode = ReflectionProbe.UPDATE_ONCE
		_apply_probe_intensity(rec)
		if not probe.visible:
			continue

		var needs_rebake: bool = bool(rec["dirty"]) or _is_major_shift(rec, day_phase01, weather_id, condition_id, wetness_01, overcast_01)
		if needs_rebake:
			rec["dirty"] = true
			var elapsed: float = sim_time_s - float(rec["last_baked_time_s"])
			if elapsed >= min_interval:
				dirty_candidates.append({
					"rec": rec,
					"distance_sq": ref_pos.distance_squared_to(rec["center"] as Vector3),
				})
			else:
				_skipped_throttled_checks += 1

	dirty_candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if a["distance_sq"] != b["distance_sq"]:
			return a["distance_sq"] < b["distance_sq"]
		return str(a["rec"]["zone_id"]) < str(b["rec"]["zone_id"])
	)

	var rebaked_ids: Array[String] = []
	for i in mini(dirty_candidates.size(), max_per_tick):
		var rec: Dictionary = dirty_candidates[i]["rec"]
		_trigger_single_probe_rebake(rec, sim_time_s, day_phase01, weather_id, condition_id, wetness_01, overcast_01)
		rebaked_ids.append(str(rec["zone_id"]))

	var pending_count: int = 0
	for rec: Dictionary in _zones.values():
		if bool(rec["dirty"]):
			pending_count += 1

	return {
		"probes_enabled": true,
		"rebaked_this_tick": rebaked_ids.size(),
		"rebaked_zone_ids": rebaked_ids,
		"pending_rebakes": pending_count,
		"total_rebakes": _total_rebakes,
		"all_update_once": _all_probes_update_once(),
	}


func force_mark_all_dirty() -> void:
	for rec: Dictionary in _zones.values():
		rec["dirty"] = true


func get_stats() -> Dictionary:
	var by_kind: Dictionary = {}
	var active_count: int = 0
	var pending_count: int = 0
	var zone_summaries: Array[Dictionary] = []
	for zone_id: String in _zones.keys():
		var rec: Dictionary = _zones[zone_id]
		var kind: String = str(rec["kind"])
		by_kind[kind] = int(by_kind.get(kind, 0)) + 1
		var probe: ReflectionProbe = rec.get("probe")
		var vis: bool = probe != null and is_instance_valid(probe) and probe.visible
		if vis:
			active_count += 1
		if bool(rec["dirty"]):
			pending_count += 1
		zone_summaries.append({
			"zone_id": zone_id,
			"kind": kind,
			"visible": vis,
			"interior": probe.interior if (probe != null and is_instance_valid(probe)) else false,
			"box_projection": probe.box_projection if (probe != null and is_instance_valid(probe)) else false,
			"update_mode": int(probe.update_mode) if (probe != null and is_instance_valid(probe)) else -1,
			"intensity": probe.intensity if (probe != null and is_instance_valid(probe)) else 0.0,
			"bake_count": int(rec["bake_count"]),
			"dirty": bool(rec["dirty"]),
		})
	return {
		"quality_tier": _tier,
		"probes_enabled": _probes_enabled,
		"max_active_probes": int(_policy["max_active_probes"]),
		"effective_max_active_probes": 0 if not _probes_enabled else int(_policy["max_active_probes"]),
		"min_rebake_interval_s": float(_policy["min_rebake_interval_s"]),
		"max_rebakes_per_tick": int(_policy["max_rebakes_per_tick"]),
		"registered_zones": _zones.size(),
		"active_probes": active_count,
		"zones_by_kind": by_kind,
		"all_update_once": _all_probes_update_once(),
		"total_rebakes": _total_rebakes,
		"pending_rebakes": pending_count,
		"skipped_throttled_checks": _skipped_throttled_checks,
		"last_condition_id": _last_condition_id,
		"zones": zone_summaries,
	}


func shutdown() -> Dictionary:
	if _is_shut_down and _zones.is_empty():
		return {"shutdown_complete": true, "remaining_children": get_child_count()}
	var ids: Array = _zones.keys()
	for zone_id: Variant in ids:
		unregister_zone(str(zone_id))
	_zones.clear()
	_total_rebakes = 0
	_skipped_throttled_checks = 0
	_is_shut_down = true
	return {
		"shutdown_complete": true,
		"remaining_children": get_child_count(),
	}


func _is_major_shift(
	rec: Dictionary,
	day_phase01: float,
	weather_id: String,
	condition_id: String,
	wetness_01: float,
	overcast_01: float
) -> bool:
	var prev_phase: float = float(rec["last_baked_day_phase01"])
	var phase_delta: float = absf(day_phase01 - prev_phase)
	phase_delta = minf(phase_delta, 1.0 - phase_delta)
	if phase_delta >= TIME_SHIFT_THRESHOLD_01:
		return true
	if str(rec["last_baked_weather_id"]) != weather_id:
		return true
	if str(rec["last_baked_condition_id"]) != condition_id:
		return true
	# Interiors are insulated from rain wetness swings; exteriors respond to wet reflections
	if str(rec["kind"]) != KIND_INTERIOR:
		if absf(wetness_01 - float(rec["last_baked_wetness_01"])) >= WETNESS_SHIFT_THRESHOLD:
			return true
		if absf(overcast_01 - float(rec["last_baked_overcast_01"])) >= OVERCAST_SHIFT_THRESHOLD:
			return true
	return false


func _trigger_single_probe_rebake(
	rec: Dictionary,
	sim_time_s: float,
	day_phase01: float,
	weather_id: String,
	condition_id: String,
	wetness_01: float,
	overcast_01: float
) -> void:
	var probe: ReflectionProbe = rec.get("probe")
	if probe == null or not is_instance_valid(probe):
		return
	# Keep strict UPDATE_ONCE and nudge origin_offset by 0.1mm so RenderingServer
	# marks the probe for a single capture pass without ever using UPDATE_ALWAYS.
	probe.update_mode = ReflectionProbe.UPDATE_ONCE
	var toggled: bool = not bool(rec["offset_toggle"])
	rec["offset_toggle"] = toggled
	var base_off: Vector3 = rec["base_origin_offset"]
	probe.origin_offset = base_off + Vector3(0.0, 0.0001 if toggled else 0.0, 0.0)
	rec["dirty"] = false
	rec["last_baked_time_s"] = sim_time_s
	rec["last_baked_day_phase01"] = day_phase01
	rec["last_baked_weather_id"] = weather_id
	rec["last_baked_condition_id"] = condition_id
	rec["last_baked_wetness_01"] = wetness_01
	rec["last_baked_overcast_01"] = overcast_01
	rec["bake_count"] = int(rec["bake_count"]) + 1
	_total_rebakes += 1


func _apply_probe_intensity(rec: Dictionary) -> void:
	var probe: ReflectionProbe = rec.get("probe")
	if probe == null or not is_instance_valid(probe):
		return
	var base_int: float = float(rec["base_intensity"])
	var wet_boost: float = float(rec["wet_intensity_boost"]) * _last_wetness_01
	var tier_scale: float = float(_policy["intensity_scale"])
	var night_damp: float = 1.0 if str(rec["kind"]) == KIND_INTERIOR else lerpf(0.76, 1.0, _last_daylight_factor)
	probe.intensity = clampf((base_int + wet_boost) * tier_scale * night_damp, 0.25, 1.5)


func _apply_active_probe_budget(viewer_pos: Vector3) -> void:
	if not _probes_enabled:
		for rec: Dictionary in _zones.values():
			var probe: ReflectionProbe = rec.get("probe")
			if probe != null and is_instance_valid(probe):
				probe.visible = false
		return
	var max_active: int = int(_policy["max_active_probes"])
	if _zones.size() <= max_active:
		for rec: Dictionary in _zones.values():
			var probe: ReflectionProbe = rec.get("probe")
			if probe != null and is_instance_valid(probe):
				probe.visible = true
		return
	var ordered: Array[Dictionary] = []
	for rec: Dictionary in _zones.values():
		var bounds: AABB = rec["bounds"]
		var inside: bool = bounds.has_point(viewer_pos)
		ordered.append({
			"rec": rec,
			"inside": inside,
			"priority": int(rec["priority"]),
			"distance_sq": viewer_pos.distance_squared_to(rec["center"] as Vector3),
		})
	ordered.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		if a["inside"] != b["inside"]:
			return a["inside"]
		if a["inside"] and a["priority"] != b["priority"]:
			return a["priority"] > b["priority"]
		if a["distance_sq"] != b["distance_sq"]:
			return a["distance_sq"] < b["distance_sq"]
		return str(a["rec"]["zone_id"]) < str(b["rec"]["zone_id"])
	)
	for i in ordered.size():
		var probe: ReflectionProbe = ordered[i]["rec"].get("probe")
		if probe != null and is_instance_valid(probe):
			probe.visible = i < max_active


func _all_probes_update_once() -> bool:
	for rec: Dictionary in _zones.values():
		var probe: ReflectionProbe = rec.get("probe")
		if probe != null and is_instance_valid(probe) and probe.update_mode != ReflectionProbe.UPDATE_ONCE:
			return false
	return true
