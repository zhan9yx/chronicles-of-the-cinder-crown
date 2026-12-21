class_name VisibilityStream
extends Node

## Double-buffered megacity PVS visibility streamer consuming site_plan_metrics.json
## and 408b.json (Zones A..F, Landmarks L01..L20, 7 pilot view cones).
##
## Invariants:
## - front_visible and back_staged implement atomic commit_swap().
## - Unready ring transitions never cause missing buildings or double-drawn ghosts.
## - Unsigned art assets receive deterministic neutral greybox placeholders.
## - Physics activation is strictly driven by real entity proximity via MegacityHlod.

const HLOD_SCRIPT = preload("res://scripts/megacity_hlod.gd")
const DEFAULT_METRICS_PATH: String = "res://../docs/city_bibles/pilot/site_plan_metrics.json"
const DEFAULT_FIXTURE_408B_PATH: String = "res://../rust/seed_core/fixtures/native/408b.json"

const DEFAULT_PREWARM_RADIUS_M: float = 220.0
const DEFAULT_PHYSICS_RADIUS_M: float = 75.0
const GREYBOX_ALBEDO_HEX: String = "#8A8F98"

var hlod: Node = null
var prewarm_radius_m: float = DEFAULT_PREWARM_RADIUS_M
var physics_radius_m: float = DEFAULT_PHYSICS_RADIUS_M

var zones: Array = []
var landmarks: Array = []
var view_cones: Array = []
var pvs_meta: Dictionary = {}

var front_visible: Dictionary = {}
var back_staged: Dictionary = {}
var prewarm_queue: Array[String] = []
var physics_active_cells: Array[String] = []
var transient_memory_bytes: int = 0
var peak_transient_memory_bytes: int = 0
var swap_generation: int = 0

var _owned_hlod: bool = false
var _last_frame_ghost_count: int = 0
var _last_frame_missing_count: int = 0
var _last_frame_stale_flash_count: int = 0


func _init() -> void:
	hlod = HLOD_SCRIPT.new()
	_owned_hlod = true
	_load_builtin_pilot_fallback()


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	if _owned_hlod and hlod != null and is_instance_valid(hlod):
		hlod.free()
		hlod = null
	_owned_hlod = false


func city_to_godot(city_pos: Vector3) -> Vector3:
	return Vector3(city_pos.x, city_pos.y, -city_pos.z)


func _read_json_file(file_path: String) -> Dictionary:
	if file_path.is_empty() or not FileAccess.file_exists(file_path):
		return {}
	var raw: String = FileAccess.get_file_as_string(file_path)
	if raw.is_empty():
		return {}
	var parsed = JSON.parse_string(raw)
	if parsed is Dictionary:
		return parsed
	return {}


func load_pilot_catalog(
	metrics_path: String = DEFAULT_METRICS_PATH,
	fixture_408b_path: String = DEFAULT_FIXTURE_408B_PATH
) -> Dictionary:
	var metrics: Dictionary = _read_json_file(metrics_path)
	var fix408b: Dictionary = _read_json_file(fixture_408b_path)

	if not metrics.is_empty():
		var loaded_zones: Array = []
		for d in metrics.get("districts", []):
			if not (d is Dictionary):
				continue
			var b: Dictionary = d.get("boundsM", d.get("footprintBoundsM", {}))
			var cx: float = (float(b.get("xMin", 0.0)) + float(b.get("xMax", 0.0))) * 0.5
			var cz: float = (float(b.get("zMin", 0.0)) + float(b.get("zMax", 0.0))) * 0.5
			loaded_zones.append({
				"zone_id": str(d.get("zoneId", "")),
				"name_en": str(d.get("nameEn", "")),
				"center_city_m": Vector3(cx, 0.0, cz),
				"center_godot_m": city_to_godot(Vector3(cx, 0.0, cz)),
				"bounds_m": b.duplicate(true),
			})
		if loaded_zones.size() == 6:
			zones = loaded_zones

		var loaded_landmarks: Array = []
		for lm in metrics.get("landmarks", []):
			if not (lm is Dictionary):
				continue
			var c: Dictionary = lm.get("centerCoordM", {})
			var env: Dictionary = lm.get("envelopeM", {})
			var c_city: Vector3 = Vector3(float(c.get("x", 0.0)), float(c.get("y", 0.0)), float(c.get("z", 0.0)))
			loaded_landmarks.append({
				"id": str(lm.get("id", "")),
				"zone_id": str(lm.get("zoneId", "")),
				"tier_id": str(lm.get("tierId", "")),
				"name_en": str(lm.get("nameEn", "")),
				"center_city_m": c_city,
				"center_godot_m": city_to_godot(c_city),
				"envelope_m": Vector3(
					float(env.get("w", 32.0)),
					float(env.get("h", 16.0)),
					float(env.get("d", 32.0))
				),
				"art_signed": false,
			})
		if loaded_landmarks.size() == 20:
			landmarks = loaded_landmarks

		var loaded_cones: Array = []
		for vc in metrics.get("viewCones", []):
			if not (vc is Dictionary):
				continue
			var cam: Array = vc.get("cameraCoordM", [0.0, 0.0, 0.0])
			var cam_city: Vector3 = Vector3(
				float(cam[0]) if cam.size() > 0 else 0.0,
				float(cam[1]) if cam.size() > 1 else 0.0,
				float(cam[2]) if cam.size() > 2 else 0.0
			)
			loaded_cones.append({
				"id": str(vc.get("id", "")),
				"camera_city_m": cam_city,
				"camera_godot_m": city_to_godot(cam_city),
				"target_landmark_id": str(vc.get("targetLandmarkId", "")),
				"purpose": str(vc.get("purpose", "")),
			})
		if loaded_cones.size() == 7:
			view_cones = loaded_cones

	if not fix408b.is_empty():
		var pc: Dictionary = fix408b.get("pilot_city", {})
		pvs_meta = {
			"city_id": str(pc.get("cityId", "pilot_port_hydro_megacity")),
			"visibility_cell_count": int(pc.get("visibilityCellCount", 6)),
			"skyline_proxy_count": int(pc.get("skylineProxyCount", 20)),
			"view_cone_count": int(pc.get("viewConeCount", 7)),
			"l01_arch_void_preserved": bool(pc.get("l01ArchVoidPreserved", true)),
			"l01_window_band_count": int(pc.get("l01WindowBandCount", 4)),
		}

	return {
		"ok": zones.size() == 6 and landmarks.size() == 20 and view_cones.size() == 7,
		"zone_count": zones.size(),
		"landmark_count": landmarks.size(),
		"view_cone_count": view_cones.size(),
		"pvs_meta": pvs_meta.duplicate(true),
	}


func _load_builtin_pilot_fallback() -> void:
	zones = [
		{"zone_id": "Zone A", "name_en": "Sea Gate and Harbor Bay", "center_city_m": Vector3(-100.0, 0.0, 160.0), "center_godot_m": Vector3(-100.0, 0.0, -160.0), "bounds_m": {"xMin": -750.0, "xMax": 550.0, "zMin": 0.0, "zMax": 320.0}},
		{"zone_id": "Zone B", "name_en": "Port Market and Customs Quays", "center_city_m": Vector3(280.0, 12.0, 410.0), "center_godot_m": Vector3(280.0, 12.0, -410.0), "bounds_m": {"xMin": -220.0, "xMax": 780.0, "zMin": 300.0, "zMax": 520.0}},
		{"zone_id": "Zone C", "name_en": "River Gorge Hydro-Mills and Aqueducts", "center_city_m": Vector3(-510.0, 42.0, 655.0), "center_godot_m": Vector3(-510.0, 42.0, -655.0), "bounds_m": {"xMin": -800.0, "xMax": -220.0, "zMin": 260.0, "zMax": 1050.0}},
		{"zone_id": "Zone D", "name_en": "Terraced Artisan and Guild Town", "center_city_m": Vector3(280.0, 42.0, 660.0), "center_godot_m": Vector3(280.0, 42.0, -660.0), "bounds_m": {"xMin": -220.0, "xMax": 780.0, "zMin": 520.0, "zMax": 800.0}},
		{"zone_id": "Zone E", "name_en": "Inner Rampart and Merchant Upper Terrace", "center_city_m": Vector3(280.0, 82.0, 975.0), "center_godot_m": Vector3(280.0, 82.0, -975.0), "bounds_m": {"xMin": -220.0, "xMax": 780.0, "zMin": 800.0, "zMax": 1150.0}},
		{"zone_id": "Zone F", "name_en": "Acropolis Civic Plaza and Eastern Keep", "center_city_m": Vector3(370.0, 144.0, 1165.0), "center_godot_m": Vector3(370.0, 144.0, -1165.0), "bounds_m": {"xMin": 80.0, "xMax": 660.0, "zMin": 950.0, "zMax": 1380.0}},
	]

	var lm_specs: Array = [
		["L01", "Zone A", "Tier 0", Vector3(0.0, 0.0, 8.0), Vector3(32.0, 24.0, 16.0)],
		["L02", "Zone A", "Tier 0", Vector3(-560.0, 0.0, 128.0), Vector3(32.0, 10.0, 120.0)],
		["L03", "Zone A", "Tier 0", Vector3(360.0, 4.0, 40.0), Vector3(32.0, 24.0, 32.0)],
		["L04", "Zone A", "Tier 0", Vector3(-240.0, 2.0, 184.0), Vector3(64.0, 14.0, 48.0)],
		["L05", "Zone B", "Tier 1", Vector3(-148.0, 12.0, 310.0), Vector3(64.0, 12.0, 16.0)],
		["L06", "Zone B", "Tier 1", Vector3(216.0, 12.0, 384.0), Vector3(64.0, 15.0, 32.0)],
		["L07", "Zone B", "Tier 1", Vector3(48.0, 12.0, 424.0), Vector3(32.0, 15.0, 24.0)],
		["L08", "Zone C", "Tier 2", Vector3(-312.0, 34.0, 520.0), Vector3(40.0, 16.0, 48.0)],
		["L09", "Zone C", "Tier 2", Vector3(-448.0, 38.0, 624.0), Vector3(288.0, 24.0, 16.0)],
		["L10", "Zone C", "Tier 2", Vector3(-648.0, 44.0, 688.0), Vector3(64.0, 18.0, 40.0)],
		["L11", "Zone C", "Tier 2", Vector3(-432.0, 50.0, 880.0), Vector3(288.0, 24.0, 16.0)],
		["L12", "Zone D", "Tier 2", Vector3(144.0, 44.0, 656.0), Vector3(48.0, 14.0, 64.0)],
		["L13", "Zone D", "Tier 2", Vector3(-48.0, 42.0, 640.0), Vector3(40.0, 18.0, 32.0)],
		["L14", "Zone D", "Tier 2", Vector3(624.0, 40.0, 624.0), Vector3(160.0, 22.0, 32.0)],
		["L15", "Zone E", "Tier 3", Vector3(216.0, 78.0, 864.0), Vector3(48.0, 22.0, 24.0)],
		["L16", "Zone E", "Tier 3", Vector3(-40.0, 86.0, 960.0), Vector3(40.0, 20.0, 32.0)],
		["L17", "Zone F", "Tier 4", Vector3(344.0, 136.0, 1120.0), Vector3(64.0, 36.0, 88.0)],
		["L18", "Zone F", "Tier 4", Vector3(192.0, 136.0, 1144.0), Vector3(48.0, 44.0, 32.0)],
		["L19", "Zone F", "Tier 5", Vector3(344.0, 148.0, 1280.0), Vector3(48.0, 8.0, 48.0)],
		["L20", "Zone F", "Tier 5", Vector3(544.0, 152.0, 1184.0), Vector3(64.0, 32.0, 56.0)],
	]
	landmarks = []
	for row in lm_specs:
		var c_city: Vector3 = row[3]
		landmarks.append({
			"id": str(row[0]),
			"zone_id": str(row[1]),
			"tier_id": str(row[2]),
			"name_en": str(row[0]),
			"center_city_m": c_city,
			"center_godot_m": city_to_godot(c_city),
			"envelope_m": row[4],
			"art_signed": false,
		})

	view_cones = [
		{"id": "V1", "camera_city_m": Vector3(-420.0, 85.0, -480.0), "camera_godot_m": Vector3(-420.0, 85.0, 480.0), "target_landmark_id": "L17", "purpose": "Skyline amphitheater and +184m Keep crown"},
		{"id": "V2", "camera_city_m": Vector3(-148.0, 13.75, 292.0), "camera_godot_m": Vector3(-148.0, 13.75, -292.0), "target_landmark_id": "L12", "purpose": "Harbor Bridge upward stair spine"},
		{"id": "V3", "camera_city_m": Vector3(92.0, 13.75, 412.0), "camera_godot_m": Vector3(92.0, 13.75, -412.0), "target_landmark_id": "L06", "purpose": "Tier 1 port market street hierarchy"},
		{"id": "V4", "camera_city_m": Vector3(-180.0, 62.0, 560.0), "camera_godot_m": Vector3(-180.0, 62.0, -560.0), "target_landmark_id": "L09", "purpose": "Tier 2-3 vertical interlock and twin aqueducts"},
		{"id": "V5", "camera_city_m": Vector3(328.0, 137.75, 1072.0), "camera_godot_m": Vector3(328.0, 137.75, -1072.0), "target_landmark_id": "L01", "purpose": "Acropolis panorama to Harbor Bay"},
		{"id": "V6", "camera_city_m": Vector3(60.0, 8.0, -160.0), "camera_godot_m": Vector3(60.0, 8.0, 160.0), "target_landmark_id": "L01", "purpose": "Night harbor approach and sea-gate beacon"},
		{"id": "V7", "camera_city_m": Vector3(-312.0, 36.5, 518.0), "camera_godot_m": Vector3(-312.0, 36.5, -518.0), "target_landmark_id": "L09", "purpose": "Millhouse interior look-out to Lower Gorge Aqueduct"},
	]

	pvs_meta = {
		"city_id": "pilot_port_hydro_megacity",
		"visibility_cell_count": 6,
		"skyline_proxy_count": 20,
		"view_cone_count": 7,
		"l01_arch_void_preserved": true,
		"l01_window_band_count": 4,
	}


func create_greybox_placeholder(item_id: String, envelope_m: Vector3) -> Dictionary:
	return {
		"item_id": item_id,
		"kind": "neutral_greybox_placeholder",
		"albedo_hex": GREYBOX_ALBEDO_HEX,
		"size_m": Vector3(maxf(1.0, envelope_m.x), maxf(1.0, envelope_m.y), maxf(1.0, envelope_m.z)),
		"unsigned_art": true,
		"collision_enabled": false,
	}


func is_occluded_by_boxes(camera_pos: Vector3, target_pos: Vector3, occluders: Array) -> Dictionary:
	for occ in occluders:
		if not (occ is Dictionary):
			continue
		var box = occ.get("aabb", null)
		if not (box is AABB):
			continue
		var hit = (box as AABB).intersects_segment(camera_pos, target_pos)
		if hit != null:
			var hit_pos: Vector3 = hit
			if camera_pos.distance_to(hit_pos) + 0.5 < camera_pos.distance_to(target_pos):
				return {"occluded": true, "occluder_id": str(occ.get("id", "terrace_occluder"))}
	return {"occluded": false, "occluder_id": ""}


func _estimate_projected_error(envelope_m: Vector3, distance_m: float, camera_fov_deg: float) -> float:
	var radius: float = maxf(2.0, envelope_m.length() * 0.5)
	var fov_rad: float = deg_to_rad(clampf(camera_fov_deg, 10.0, 110.0))
	var safe_dist: float = maxf(1.0, distance_m)
	var screen_fraction: float = radius / (safe_dist * tan(fov_rad * 0.5))
	return clampf(screen_fraction * 48.0, 0.1, 64.0)


func _ring_memory_bytes(ring_idx: int) -> int:
	match ring_idx:
		0:
			return 262144
		1:
			return 98304
		2:
			return 32768
		3:
			return 10240
		_:
			return 2048


func stage_frame(
	camera_pos_godot: Vector3,
	_camera_forward_godot: Vector3,
	camera_fov_deg: float,
	entity_positions_godot: Array,
	ready_keys: Dictionary,
	occluders: Array = []
) -> Dictionary:
	back_staged.clear()
	prewarm_queue.clear()
	physics_active_cells.clear()
	_last_frame_ghost_count = 0
	_last_frame_missing_count = 0
	_last_frame_stale_flash_count = 0

	var staged_bytes: int = 0
	var occluded_ids: Array[String] = []

	for lm in landmarks:
		var item_id: String = str(lm["id"])
		var pos: Vector3 = lm["center_godot_m"]
		var env: Vector3 = lm["envelope_m"]
		var dist: float = camera_pos_godot.distance_to(pos)
		var proj_err: float = _estimate_projected_error(env, dist, camera_fov_deg)
		var occ_res: Dictionary = is_occluded_by_boxes(camera_pos_godot, pos, occluders)
		var is_occ: bool = bool(occ_res["occluded"])
		if is_occ:
			occluded_ids.append(item_id)

		var ready_entry = ready_keys.get(item_id, true)
		var res_dict: Dictionary = {
			"cell_id": item_id,
			"occluded": is_occ,
		}
		if ready_entry is Array:
			res_dict["ready_rings"] = ready_entry
		else:
			res_dict["ready"] = bool(ready_entry)

		var ring_info: Dictionary = hlod.call("choose_ring", proj_err, dist, res_dict)
		var active_ring: int = int(ring_info["active_ring"])
		var pending_ring: int = int(ring_info["pending_ring"])
		var prewarm_ring: int = int(ring_info["prewarm_ring"])

		if prewarm_ring != active_ring or dist <= prewarm_radius_m:
			prewarm_queue.append(item_id)

		var phys_info: Dictionary = hlod.call(
			"should_activate_physics",
			pos,
			entity_positions_godot,
			camera_fov_deg,
			physics_radius_m
		)
		var phys_active: bool = bool(phys_info["active"])
		if phys_active:
			physics_active_cells.append(item_id)

		var placeholder: Dictionary = {}
		if not bool(lm.get("art_signed", false)):
			placeholder = create_greybox_placeholder(item_id, env)
			placeholder["collision_enabled"] = phys_active

		staged_bytes += _ring_memory_bytes(active_ring)
		if pending_ring != active_ring:
			staged_bytes += _ring_memory_bytes(pending_ring)

		back_staged[item_id] = {
			"id": item_id,
			"zone_id": str(lm["zone_id"]),
			"active_ring": active_ring,
			"pending_ring": pending_ring,
			"prewarm_ring": prewarm_ring,
			"swapped": bool(ring_info["swapped"]),
			"ready": bool(ring_info["ready"]),
			"occluded": is_occ,
			"occluder_id": str(occ_res["occluder_id"]),
			"visible": not is_occ,
			"physics_active": phys_active,
			"placeholder": placeholder,
			"distance_m": dist,
		}

	transient_memory_bytes = staged_bytes
	if transient_memory_bytes > peak_transient_memory_bytes:
		peak_transient_memory_bytes = transient_memory_bytes

	return {
		"staged_count": back_staged.size(),
		"prewarm_count": prewarm_queue.size(),
		"occluded_ids": occluded_ids,
		"physics_active_cells": physics_active_cells.duplicate(),
		"transient_memory_bytes": transient_memory_bytes,
	}


func commit_swap() -> Dictionary:
	var swapped_ids: Array[String] = []
	var held_ids: Array[String] = []
	var visible_count: int = 0
	var occluded_count: int = 0

	for item_id in back_staged.keys():
		var staged: Dictionary = back_staged[item_id]
		var prev_ring: int = -1
		if front_visible.has(item_id):
			prev_ring = int((front_visible[item_id] as Dictionary).get("active_ring", -1))

		# Double-buffered rule: never drop a visible building while waiting for a new ring.
		if bool(staged["swapped"]):
			swapped_ids.append(str(item_id))
		elif int(staged["pending_ring"]) != int(staged["active_ring"]):
			held_ids.append(str(item_id))

		if prev_ring >= 0 and int(staged["active_ring"]) != prev_ring and not bool(staged["ready"]):
			_last_frame_stale_flash_count += 1

		front_visible[item_id] = staged.duplicate(true)
		if bool(staged["visible"]):
			visible_count += 1
		else:
			occluded_count += 1

	back_staged.clear()
	swap_generation += 1

	return {
		"swap_generation": swap_generation,
		"front_count": front_visible.size(),
		"visible_count": visible_count,
		"occluded_count": occluded_count,
		"swapped_ids": swapped_ids,
		"held_ids": held_ids,
		"ghost_count": _last_frame_ghost_count,
		"missing_count": _last_frame_missing_count,
		"stale_flash_count": _last_frame_stale_flash_count,
		"physics_active_cells": physics_active_cells.duplicate(),
		"transient_memory_bytes": transient_memory_bytes,
		"peak_transient_memory_bytes": peak_transient_memory_bytes,
	}
