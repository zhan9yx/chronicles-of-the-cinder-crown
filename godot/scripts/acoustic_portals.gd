class_name AcousticPortals
extends RefCounted

## Seat 214B: Spatial Acoustics Portal Graph & Parameter Smoother (Godot mirror of seed_core::acoustics).
## - Mirrors PortalGraph in Godot: rooms (with floor index, reverb, medium), doors/portals
##   (open/close state, material loss, aperture area), and thick separating walls.
## - Integrates cleanly with Wave 210B SubmersionController waterline/submersion states.
## - Computes deterministic shortest-attenuation propagation paths and smoothed low-pass,
##   reverb, and occlusion targets without touching any audio-device or mute state.

const MEDIUM_AIR: int = 0
const MEDIUM_WATER: int = 1

const DEFAULT_WATERLINE_LOSS_DB: float = 18.0
const DEFAULT_FLOOR_SLAB_LOSS_DB: float = 14.0
const UNCONNECTED_ROOM_LOSS_DB: float = 36.0

const OPEN_AIR_LOWPASS_HZ: float = 20500.0
const WATERLINE_LOWPASS_HZ: float = 650.0
const UNDERWATER_LOWPASS_HZ: float = 1800.0
const MIN_LOWPASS_HZ: float = 250.0
const DEFAULT_SMOOTH_RATE: float = 12.0

var floor_slab_loss_db: float = DEFAULT_FLOOR_SLAB_LOSS_DB
var waterline_loss_db: float = DEFAULT_WATERLINE_LOSS_DB

var _rooms: Dictionary = {}
var _portals: Array[Dictionary] = []
var _walls: Array[Dictionary] = []
var _smoothed_states: Dictionary = {}


func clear() -> void:
	_rooms.clear()
	_portals.clear()
	_walls.clear()
	_smoothed_states.clear()


func reset_smoothing() -> void:
	_smoothed_states.clear()


func add_room(
	room_id: int,
	floor_index: int = 0,
	reverb_wet_01: float = 0.15,
	medium: int = MEDIUM_AIR
) -> void:
	_rooms[room_id] = {
		"room_id": room_id,
		"floor_index": floor_index,
		"reverb_wet_01": clampf(reverb_wet_01, 0.0, 1.0),
		"medium": MEDIUM_WATER if medium == MEDIUM_WATER else MEDIUM_AIR,
	}


func set_room_medium(room_id: int, medium: int) -> void:
	if not _rooms.has(room_id):
		add_room(room_id, 0, 0.15, medium)
		return
	var room: Dictionary = _rooms[room_id] as Dictionary
	room["medium"] = MEDIUM_WATER if medium == MEDIUM_WATER else MEDIUM_AIR
	_rooms[room_id] = room


func add_portal(
	portal_id: int,
	room_a: int,
	room_b: int,
	position: Vector3,
	open_01: float = 1.0,
	material_loss_db: float = 20.0,
	area_m2: float = 2.0
) -> void:
	_portals.append({
		"portal_id": portal_id,
		"room_a": room_a,
		"room_b": room_b,
		"position": position,
		"open_01": clampf(open_01, 0.0, 1.0),
		"material_loss_db": maxf(material_loss_db, 0.0),
		"area_m2": maxf(area_m2, 0.05),
	})


func set_portal_open(portal_id: int, open_01: float) -> bool:
	var clamped: float = clampf(open_01, 0.0, 1.0)
	for i: int in range(_portals.size()):
		var p: Dictionary = _portals[i]
		if int(p["portal_id"]) == portal_id:
			p["open_01"] = clamped
			_portals[i] = p
			return true
	return false


func get_portal_open(portal_id: int) -> float:
	for p: Dictionary in _portals:
		if int(p["portal_id"]) == portal_id:
			return float(p["open_01"])
	return -1.0


func add_wall(
	room_a: int,
	room_b: int,
	thickness_m: float,
	material_loss_db_per_m: float
) -> void:
	_walls.append({
		"room_a": room_a,
		"room_b": room_b,
		"thickness_m": maxf(thickness_m, 0.0),
		"material_loss_db_per_m": maxf(material_loss_db_per_m, 0.0),
	})


static func medium_from_submersion_state(submersion_state: int) -> int:
	if submersion_state == SubmersionController.SubmersionState.SUBMERGED:
		return MEDIUM_WATER
	return MEDIUM_AIR


func smooth_acoustic_params(
	voice_id: int,
	target_lowpass_hz: float,
	target_reverb_wet_01: float,
	target_occlusion_01: float,
	delta: float,
	smooth_rate: float = DEFAULT_SMOOTH_RATE
) -> Dictionary:
	var clamped_lp: float = clampf(target_lowpass_hz, MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ)
	var clamped_rev: float = clampf(target_reverb_wet_01, 0.0, 1.0)
	var clamped_occ: float = clampf(target_occlusion_01, 0.0, 1.0)

	if not _smoothed_states.has(voice_id) or delta <= 0.0:
		var snap: Dictionary = {
			"lowpass_hz": clamped_lp,
			"reverb_wet_01": clamped_rev,
			"occlusion_01": clamped_occ,
		}
		_smoothed_states[voice_id] = snap
		return snap.duplicate()

	var prev: Dictionary = _smoothed_states[voice_id] as Dictionary
	var blend: float = clampf(1.0 - exp(-maxf(smooth_rate, 0.01) * delta), 0.0, 1.0)
	var updated: Dictionary = {
		"lowpass_hz": lerpf(float(prev["lowpass_hz"]), clamped_lp, blend),
		"reverb_wet_01": lerpf(float(prev["reverb_wet_01"]), clamped_rev, blend),
		"occlusion_01": lerpf(float(prev["occlusion_01"]), clamped_occ, blend),
	}
	_smoothed_states[voice_id] = updated
	return updated.duplicate()


func propagate(sound_event: Dictionary, listeners: Array) -> Array:
	var src_room: int = int(sound_event.get("room_id", 0))
	var src_pos: Vector3 = _to_vec3(sound_event.get("position", Vector3.ZERO))
	var src_medium: int = int(sound_event.get("medium", MEDIUM_AIR))
	var best_paths: Dictionary = _compute_shortest_room_paths(src_room, src_pos, src_medium)

	var results: Array = []
	for item in listeners:
		if item is Dictionary:
			results.append(_evaluate_listener(sound_event, item as Dictionary, best_paths))
	return results


func _compute_shortest_room_paths(
	start_room: int,
	start_pos: Vector3,
	medium: int
) -> Dictionary:
	var best: Dictionary = {}
	best[start_room] = {
		"structural_loss_db": 0.0,
		"low_struct_loss_db": 0.0,
		"mid_struct_loss_db": 0.0,
		"high_struct_loss_db": 0.0,
		"path_length_m": 0.0,
		"last_pos": start_pos,
		"portal_hops": 0,
	}

	var open_rooms: Array[int] = [start_room]
	var visited: Dictionary = {}

	while not open_rooms.is_empty():
		var best_idx: int = 0
		var best_room: int = open_rooms[0]
		var best_cost: float = _state_total_cost(best[best_room] as Dictionary, medium)

		for i: int in range(1, open_rooms.size()):
			var r_id: int = open_rooms[i]
			var c: float = _state_total_cost(best[r_id] as Dictionary, medium)
			if c < best_cost - 1e-9 or (absf(c - best_cost) <= 1e-9 and r_id < best_room):
				best_idx = i
				best_room = r_id
				best_cost = c

		open_rooms.remove_at(best_idx)
		if visited.has(best_room):
			continue
		visited[best_room] = true

		var current: Dictionary = best[best_room] as Dictionary
		var cur_pos: Vector3 = current["last_pos"] as Vector3

		# Portals
		for portal: Dictionary in _portals:
			var ra: int = int(portal["room_a"])
			var rb: int = int(portal["room_b"])
			var next_room: int = -1
			if ra == best_room:
				next_room = rb
			elif rb == best_room:
				next_room = ra
			else:
				continue

			var p_pos: Vector3 = portal["position"] as Vector3
			var seg_dist: float = cur_pos.distance_to(p_pos)
			var open_01: float = clampf(float(portal["open_01"]), 0.0, 1.0)
			var mat_loss: float = maxf(float(portal["material_loss_db"]), 0.0)
			var area_m2: float = maxf(float(portal["area_m2"]), 0.05)

			var closed_loss: float = (1.0 - open_01) * mat_loss
			var aperture_loss: float = 0.0 if area_m2 >= 2.0 else (2.0 - area_m2) * 1.5
			var edge_loss: float = closed_loss + aperture_loss

			var cand: Dictionary = {
				"structural_loss_db": float(current["structural_loss_db"]) + edge_loss,
				"low_struct_loss_db": float(current["low_struct_loss_db"]) + closed_loss * 0.55 + aperture_loss * 0.5,
				"mid_struct_loss_db": float(current["mid_struct_loss_db"]) + edge_loss,
				"high_struct_loss_db": float(current["high_struct_loss_db"]) + closed_loss * 1.45 + aperture_loss * 1.2,
				"path_length_m": float(current["path_length_m"]) + seg_dist,
				"last_pos": p_pos,
				"portal_hops": int(current["portal_hops"]) + 1,
			}
			_relax_room(next_room, cand, medium, best, open_rooms)

		# Solid walls
		for wall: Dictionary in _walls:
			var ra: int = int(wall["room_a"])
			var rb: int = int(wall["room_b"])
			var next_room: int = -1
			if ra == best_room:
				next_room = rb
			elif rb == best_room:
				next_room = ra
			else:
				continue

			var thickness: float = maxf(float(wall["thickness_m"]), 0.0)
			var loss_per_m: float = maxf(float(wall["material_loss_db_per_m"]), 0.0)
			var wall_loss: float = thickness * loss_per_m

			var cand: Dictionary = {
				"structural_loss_db": float(current["structural_loss_db"]) + wall_loss,
				"low_struct_loss_db": float(current["low_struct_loss_db"]) + wall_loss * 0.60,
				"mid_struct_loss_db": float(current["mid_struct_loss_db"]) + wall_loss,
				"high_struct_loss_db": float(current["high_struct_loss_db"]) + wall_loss * 1.50,
				"path_length_m": float(current["path_length_m"]) + thickness,
				"last_pos": cur_pos,
				"portal_hops": int(current["portal_hops"]) + 1,
			}
			_relax_room(next_room, cand, medium, best, open_rooms)

	return best


func _relax_room(
	next_room: int,
	cand: Dictionary,
	medium: int,
	best: Dictionary,
	open_rooms: Array[int]
) -> void:
	var cand_cost: float = _state_total_cost(cand, medium)
	var is_better: bool = true
	if best.has(next_room):
		var existing_cost: float = _state_total_cost(best[next_room] as Dictionary, medium)
		is_better = cand_cost + 1e-9 < existing_cost
	if is_better:
		best[next_room] = cand
		if not open_rooms.has(next_room):
			open_rooms.append(next_room)


func _evaluate_listener(
	sound_event: Dictionary,
	listener: Dictionary,
	best_paths: Dictionary
) -> Dictionary:
	var event_id: int = int(sound_event.get("event_id", 0))
	var src_room: int = int(sound_event.get("room_id", 0))
	var src_pos: Vector3 = _to_vec3(sound_event.get("position", Vector3.ZERO))
	var src_medium: int = int(sound_event.get("medium", MEDIUM_AIR))
	var level_db: float = float(sound_event.get("level_db", 60.0))

	var spectrum: Dictionary = sound_event.get("spectrum", {}) as Dictionary
	var spec_low: float = float(spectrum.get("low_db", level_db))
	var spec_mid: float = float(spectrum.get("mid_db", level_db))
	var spec_high: float = float(spectrum.get("high_db", level_db))

	var listener_id: int = int(listener.get("listener_id", 0))
	var dst_room: int = int(listener.get("room_id", 0))
	var dst_pos: Vector3 = _to_vec3(listener.get("position", Vector3.ZERO))
	var dst_right: Vector3 = _to_vec3(listener.get("right", Vector3.RIGHT))
	var dst_medium: int = int(listener.get("medium", MEDIUM_AIR))
	var threshold_db: float = float(listener.get("hearing_threshold_db", 20.0))
	var direct_dist: float = src_pos.distance_to(dst_pos)

	var chosen: Dictionary
	var apparent_pos: Vector3 = src_pos

	if dst_room == src_room:
		chosen = {
			"structural_loss_db": 0.0,
			"low_struct_loss_db": 0.0,
			"mid_struct_loss_db": 0.0,
			"high_struct_loss_db": 0.0,
			"path_length_m": direct_dist,
			"last_pos": src_pos,
			"portal_hops": 0,
		}
	else:
		var floor_diff: int = _compute_floor_separation(src_room, dst_room, src_pos, dst_pos)
		var fallback_loss: float = (
			float(floor_diff) * maxf(floor_slab_loss_db, 0.0)
			if floor_diff > 0
			else UNCONNECTED_ROOM_LOSS_DB
		)
		var fallback: Dictionary = {
			"structural_loss_db": fallback_loss,
			"low_struct_loss_db": fallback_loss * 0.60,
			"mid_struct_loss_db": fallback_loss,
			"high_struct_loss_db": fallback_loss * 1.55,
			"path_length_m": direct_dist,
			"last_pos": src_pos,
			"portal_hops": 0,
		}

		if best_paths.has(dst_room):
			var gp: Dictionary = best_paths[dst_room] as Dictionary
			var last_p: Vector3 = gp["last_pos"] as Vector3
			var total_len: float = maxf(float(gp["path_length_m"]) + last_p.distance_to(dst_pos), direct_dist)
			var g_app_pos: Vector3 = last_p if (int(gp["portal_hops"]) > 0 and last_p.distance_to(src_pos) > 1e-6) else src_pos
			var g_state: Dictionary = {
				"structural_loss_db": float(gp["structural_loss_db"]),
				"low_struct_loss_db": float(gp["low_struct_loss_db"]),
				"mid_struct_loss_db": float(gp["mid_struct_loss_db"]),
				"high_struct_loss_db": float(gp["high_struct_loss_db"]),
				"path_length_m": total_len,
				"last_pos": g_app_pos,
				"portal_hops": int(gp["portal_hops"]),
			}
			if floor_diff == 0 or _state_total_cost(g_state, src_medium) <= _state_total_cost(fallback, src_medium):
				chosen = g_state
				apparent_pos = g_app_pos
			else:
				chosen = fallback
				apparent_pos = src_pos
		else:
			chosen = fallback
			apparent_pos = src_pos

	var path_len: float = maxf(float(chosen["path_length_m"]), 0.0)
	var dist_loss: float = _distance_attenuation_db(path_len, src_medium)

	var crossed_waterline: bool = (src_medium != dst_medium)
	var wl_loss: float = maxf(waterline_loss_db, 0.0) if crossed_waterline else 0.0

	var struct_loss: float = float(chosen["structural_loss_db"])
	var perceived_db: float = level_db - (dist_loss + struct_loss + wl_loss)

	var eff_bands: Dictionary = {
		"low_db": spec_low - dist_loss - float(chosen["low_struct_loss_db"]) - wl_loss * 0.50,
		"mid_db": spec_mid - dist_loss - float(chosen["mid_struct_loss_db"]) - wl_loss,
		"high_db": spec_high - dist_loss - float(chosen["high_struct_loss_db"]) - wl_loss * 1.85,
	}

	var occlusion_01: float = clampf((struct_loss + wl_loss) / 40.0, 0.0, 1.0)
	var lowpass_hz: float = OPEN_AIR_LOWPASS_HZ * pow(MIN_LOWPASS_HZ / OPEN_AIR_LOWPASS_HZ, pow(occlusion_01, 0.85))
	if crossed_waterline:
		lowpass_hz = minf(lowpass_hz, WATERLINE_LOWPASS_HZ)
	elif src_medium == MEDIUM_WATER and dst_medium == MEDIUM_WATER:
		lowpass_hz = minf(lowpass_hz, UNDERWATER_LOWPASS_HZ)
	lowpass_hz = clampf(lowpass_hz, MIN_LOWPASS_HZ, OPEN_AIR_LOWPASS_HZ)

	var base_reverb: float = 0.15
	if _rooms.has(dst_room):
		base_reverb = float((_rooms[dst_room] as Dictionary)["reverb_wet_01"])
	var reverb_wet_01: float = clampf(
		base_reverb + float(int(chosen["portal_hops"])) * 0.06 + minf(path_len / 60.0, 0.25),
		0.0,
		1.0
	)
	if dst_medium == MEDIUM_WATER:
		reverb_wet_01 = clampf(reverb_wet_01 * 0.65 + 0.15, 0.0, 1.0)

	var pan_lr: float = _compute_pan_lr(apparent_pos, dst_pos, dst_right)
	var alert_triggered: bool = perceived_db >= threshold_db

	var snr_factor: float = clampf((perceived_db - threshold_db) / 30.0, 0.0, 1.0)
	var clarity_factor: float = (1.0 - occlusion_01 * 0.75) * (0.35 if crossed_waterline else 1.0)
	var intelligibility_01: float = clampf(snr_factor * clarity_factor, 0.0, 1.0)

	return {
		"event_id": event_id,
		"listener_id": listener_id,
		"is_ai": bool(listener.get("is_ai", false)),
		"perceived_db": perceived_db,
		"effective_bands": eff_bands,
		"lowpass_hz": lowpass_hz,
		"reverb_wet_01": reverb_wet_01,
		"occlusion_01": occlusion_01,
		"pan_lr": pan_lr,
		"intelligibility_01": intelligibility_01,
		"path_length_m": path_len,
		"crossed_waterline": crossed_waterline,
		"alert_triggered": alert_triggered,
		"apparent_position": apparent_pos,
	}


func _compute_floor_separation(
	src_room: int,
	dst_room: int,
	src_pos: Vector3,
	dst_pos: Vector3
) -> int:
	if _rooms.has(src_room) and _rooms.has(dst_room):
		var fa: int = int((_rooms[src_room] as Dictionary)["floor_index"])
		var fb: int = int((_rooms[dst_room] as Dictionary)["floor_index"])
		var diff: int = absi(fa - fb)
		if diff > 0:
			return diff
	var dy: float = absf(src_pos.y - dst_pos.y)
	if dy >= 2.5:
		return maxi(int(round(dy / 3.0)), 1)
	return 0


func _state_total_cost(state: Dictionary, medium: int) -> float:
	return float(state["structural_loss_db"]) + _distance_attenuation_db(float(state["path_length_m"]), medium)


func _distance_attenuation_db(dist_m: float, medium: int) -> float:
	var d: float = maxf(dist_m, 0.0)
	var spreading: float = 20.0 * (log(maxf(d, 1.0)) / log(10.0))
	var absorption: float = 0.02 if medium == MEDIUM_WATER else 0.08
	return spreading + d * absorption


func _compute_pan_lr(apparent_pos: Vector3, listener_pos: Vector3, listener_right: Vector3) -> float:
	var delta_v: Vector3 = apparent_pos - listener_pos
	if delta_v.length_squared() <= 1e-12:
		return 0.0
	var dir: Vector3 = delta_v.normalized()
	var right_unit: Vector3 = listener_right.normalized() if listener_right.length_squared() > 1e-12 else Vector3.RIGHT
	return clampf(dir.dot(right_unit), -1.0, 1.0)


func _to_vec3(v: Variant) -> Vector3:
	if v is Vector3:
		return v as Vector3
	if v is Array:
		var arr: Array = v as Array
		if arr.size() >= 3:
			return Vector3(float(arr[0]), float(arr[1]), float(arr[2]))
	return Vector3.ZERO
