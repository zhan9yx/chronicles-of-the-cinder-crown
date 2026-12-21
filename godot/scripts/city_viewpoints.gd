class_name CityViewpoints
extends Node

## Deterministic 7-view-cone camera bookmark and sightline verifier for the
## pilot port-hydro megacity (site_plan_metrics.json, Blueprint section 3.5 410A).
##
## Invariants:
## - Covers all 7 canonical view cones V1..V7 framing L01..L20.
## - Selecting or zooming a viewpoint NEVER triggers distant physics activation.

const DEFAULT_METRICS_PATH: String = "res://../docs/city_bibles/pilot/site_plan_metrics.json"

var _viewpoints: Dictionary = {}
var _landmarks: Dictionary = {}
var active_viewpoint_id: String = ""


func _init() -> void:
	_load_builtin_defaults()


func city_to_godot(city_pos: Vector3) -> Vector3:
	return Vector3(city_pos.x, city_pos.y, -city_pos.z)


func _read_json(file_path: String) -> Dictionary:
	if file_path.is_empty() or not FileAccess.file_exists(file_path):
		return {}
	var raw: String = FileAccess.get_file_as_string(file_path)
	if raw.is_empty():
		return {}
	var parsed = JSON.parse_string(raw)
	if parsed is Dictionary:
		return parsed
	return {}


func load_from_metrics(metrics_path: String = DEFAULT_METRICS_PATH) -> Dictionary:
	var data: Dictionary = _read_json(metrics_path)
	if not data.is_empty():
		var lm_map: Dictionary = {}
		for lm in data.get("landmarks", []):
			if not (lm is Dictionary):
				continue
			var lid: String = str(lm.get("id", ""))
			var c: Dictionary = lm.get("centerCoordM", {})
			var c_city: Vector3 = Vector3(float(c.get("x", 0.0)), float(c.get("y", 0.0)), float(c.get("z", 0.0)))
			lm_map[lid] = {
				"id": lid,
				"zone_id": str(lm.get("zoneId", "")),
				"center_city_m": c_city,
				"center_godot_m": city_to_godot(c_city),
			}
		if lm_map.size() == 20:
			_landmarks = lm_map

		var vp_map: Dictionary = {}
		for vc in data.get("viewCones", []):
			if not (vc is Dictionary):
				continue
			var cid: String = str(vc.get("id", ""))
			var cam: Array = vc.get("cameraCoordM", [0.0, 0.0, 0.0])
			var cam_city: Vector3 = Vector3(
				float(cam[0]) if cam.size() > 0 else 0.0,
				float(cam[1]) if cam.size() > 1 else 0.0,
				float(cam[2]) if cam.size() > 2 else 0.0
			)
			vp_map[cid] = {
				"id": cid,
				"camera_city_m": cam_city,
				"camera_godot_m": city_to_godot(cam_city),
				"target_landmark_id": str(vc.get("targetLandmarkId", "")),
				"purpose": str(vc.get("purpose", "")),
			}
		if vp_map.size() == 7:
			_viewpoints = vp_map

	return {
		"ok": _viewpoints.size() == 7 and _landmarks.size() == 20,
		"viewpoint_count": _viewpoints.size(),
		"landmark_count": _landmarks.size(),
	}


func _load_builtin_defaults() -> void:
	var lm_rows: Array = [
		["L01", "Zone A", Vector3(0.0, 0.0, 8.0)],
		["L02", "Zone A", Vector3(-560.0, 0.0, 128.0)],
		["L03", "Zone A", Vector3(360.0, 4.0, 40.0)],
		["L04", "Zone A", Vector3(-240.0, 2.0, 184.0)],
		["L05", "Zone B", Vector3(-148.0, 12.0, 310.0)],
		["L06", "Zone B", Vector3(216.0, 12.0, 384.0)],
		["L07", "Zone B", Vector3(48.0, 12.0, 424.0)],
		["L08", "Zone C", Vector3(-312.0, 34.0, 520.0)],
		["L09", "Zone C", Vector3(-448.0, 38.0, 624.0)],
		["L10", "Zone C", Vector3(-648.0, 44.0, 688.0)],
		["L11", "Zone C", Vector3(-432.0, 50.0, 880.0)],
		["L12", "Zone D", Vector3(144.0, 44.0, 656.0)],
		["L13", "Zone D", Vector3(-48.0, 42.0, 640.0)],
		["L14", "Zone D", Vector3(624.0, 40.0, 624.0)],
		["L15", "Zone E", Vector3(216.0, 78.0, 864.0)],
		["L16", "Zone E", Vector3(-40.0, 86.0, 960.0)],
		["L17", "Zone F", Vector3(344.0, 136.0, 1120.0)],
		["L18", "Zone F", Vector3(192.0, 136.0, 1144.0)],
		["L19", "Zone F", Vector3(344.0, 148.0, 1280.0)],
		["L20", "Zone F", Vector3(544.0, 152.0, 1184.0)],
	]
	_landmarks.clear()
	for r in lm_rows:
		_landmarks[str(r[0])] = {
			"id": str(r[0]),
			"zone_id": str(r[1]),
			"center_city_m": r[2],
			"center_godot_m": city_to_godot(r[2]),
		}

	var vp_rows: Array = [
		["V1", Vector3(-420.0, 85.0, -480.0), "L17", "Skyline amphitheater, river gorge and +184m Keep crown"],
		["V2", Vector3(-148.0, 13.75, 292.0), "L12", "Harbor Bridge upward processional stair spine"],
		["V3", Vector3(92.0, 13.75, 412.0), "L06", "Tier 1 port market street hierarchy and Customs Arcade"],
		["V4", Vector3(-180.0, 62.0, 560.0), "L09", "Tier 2-3 vertical interlock and twin multi-arch aqueducts"],
		["V5", Vector3(328.0, 137.75, 1072.0), "L01", "Acropolis plaza panorama down to Harbor Bay"],
		["V6", Vector3(60.0, 8.0, -160.0), "L01", "Night layered lighting and sea-gate beacon"],
		["V7", Vector3(-312.0, 36.5, 518.0), "L09", "Millhouse interior look-out to Lower Gorge Aqueduct"],
	]
	_viewpoints.clear()
	for r in vp_rows:
		_viewpoints[str(r[0])] = {
			"id": str(r[0]),
			"camera_city_m": r[1],
			"camera_godot_m": city_to_godot(r[1]),
			"target_landmark_id": str(r[2]),
			"purpose": str(r[3]),
		}


func list_viewpoints() -> Array:
	var keys: Array = _viewpoints.keys()
	keys.sort()
	var out: Array = []
	for k in keys:
		out.append((_viewpoints[k] as Dictionary).duplicate(true))
	return out


func select_viewpoint(cone_id: String, camera_node: Node = null, fov_deg: float = 65.0) -> Dictionary:
	if not _viewpoints.has(cone_id):
		return {"ok": false, "reason": "unknown_viewpoint", "cone_id": cone_id}

	var vp: Dictionary = _viewpoints[cone_id]
	var cam_godot: Vector3 = vp["camera_godot_m"]
	var target_id: String = str(vp["target_landmark_id"])
	var target_godot: Vector3 = Vector3(0.0, 12.0, -600.0)
	if _landmarks.has(target_id):
		target_godot = (_landmarks[target_id] as Dictionary)["center_godot_m"]

	active_viewpoint_id = cone_id
	var clamped_fov: float = clampf(fov_deg, 10.0, 110.0)
	if camera_node != null and camera_node is Camera3D:
		var cam3d: Camera3D = camera_node as Camera3D
		cam3d.position = cam_godot
		cam3d.fov = clamped_fov
		if cam_godot.distance_to(target_godot) > 0.1 and cam3d.is_inside_tree():
			cam3d.look_at(target_godot, Vector3.UP)

	return {
		"ok": true,
		"cone_id": cone_id,
		"camera_city_m": vp["camera_city_m"],
		"camera_godot_m": cam_godot,
		"target_landmark_id": target_id,
		"target_godot_m": target_godot,
		"distance_m": cam_godot.distance_to(target_godot),
		"fov_deg": clamped_fov,
		"physics_activated": false,
	}


func verify_sightlines(occluders: Array = []) -> Dictionary:
	var results: Dictionary = {}
	var all_clear: bool = true
	var keys: Array = _viewpoints.keys()
	keys.sort()

	for k in keys:
		var cid: String = str(k)
		var vp: Dictionary = _viewpoints[cid]
		var cam_pos: Vector3 = vp["camera_godot_m"]
		var target_id: String = str(vp["target_landmark_id"])
		var target_pos: Vector3 = (_landmarks[target_id] as Dictionary)["center_godot_m"] if _landmarks.has(target_id) else Vector3.ZERO
		var blocked: bool = false
		var blocker_id: String = ""

		for occ in occluders:
			if not (occ is Dictionary):
				continue
			var box = occ.get("aabb", null)
			if not (box is AABB):
				continue
			var hit = (box as AABB).intersects_segment(cam_pos, target_pos)
			if hit != null:
				var hit_pos: Vector3 = hit
				if cam_pos.distance_to(hit_pos) + 0.5 < cam_pos.distance_to(target_pos):
					blocked = true
					blocker_id = str(occ.get("id", "occluder"))
					break

		if blocked:
			all_clear = false
		results[cid] = {
			"cone_id": cid,
			"target_landmark_id": target_id,
			"clear": not blocked,
			"blocker_id": blocker_id,
			"distance_m": cam_pos.distance_to(target_pos),
		}

	return {
		"ok": all_clear and results.size() == 7,
		"viewpoint_count": results.size(),
		"all_clear": all_clear,
		"sightlines": results,
	}
