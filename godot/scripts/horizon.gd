class_name Horizon
extends Node

## Distant mountain and outer skyline ring extending independently per view cone
## (V1..V7 from site_plan_metrics.json), preserving L01..L20 silhouettes without
## any camera-zoom physics side effects (Blueprint section 3.5 Seat 409A).

const DEFAULT_METRICS_PATH: String = "res://../docs/city_bibles/pilot/site_plan_metrics.json"
const DEFAULT_FIXTURE_408B_PATH: String = "res://../rust/seed_core/fixtures/native/408b.json"

const DEFAULT_HORIZON_INNER_M: float = 3000.0
const DEFAULT_HORIZON_OUTER_M: float = 5000.0

var horizon_inner_m: float = DEFAULT_HORIZON_INNER_M
var horizon_outer_m: float = DEFAULT_HORIZON_OUTER_M
var crown_peak_y_m: float = 184.0
var l01_arch_void_preserved: bool = true
var l01_window_band_count: int = 4

var _view_cones: Dictionary = {}
var _landmarks: Dictionary = {}
var _cone_extensions: Dictionary = {}


func _init() -> void:
	_load_builtin_defaults()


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


func load_pilot_data(
	metrics_path: String = DEFAULT_METRICS_PATH,
	fixture_408b_path: String = DEFAULT_FIXTURE_408B_PATH
) -> Dictionary:
	var metrics: Dictionary = _read_json_file(metrics_path)
	var fix408b: Dictionary = _read_json_file(fixture_408b_path)

	if not metrics.is_empty():
		var coord: Dictionary = metrics.get("coordinateSystem", {})
		var ext: Array = coord.get("outerHorizonExtentM", [DEFAULT_HORIZON_INNER_M, DEFAULT_HORIZON_OUTER_M])
		if ext.size() >= 2:
			horizon_inner_m = float(ext[0])
			horizon_outer_m = float(ext[1])
		var domain: Dictionary = coord.get("coreDomainM", {})
		crown_peak_y_m = float(domain.get("crownPeakYM", 184.0))

		var lm_map: Dictionary = {}
		for lm in metrics.get("landmarks", []):
			if not (lm is Dictionary):
				continue
			var lm_id: String = str(lm.get("id", ""))
			var c: Dictionary = lm.get("centerCoordM", {})
			var env: Dictionary = lm.get("envelopeM", {})
			var c_city: Vector3 = Vector3(float(c.get("x", 0.0)), float(c.get("y", 0.0)), float(c.get("z", 0.0)))
			var h_m: float = float(env.get("h", 16.0))
			lm_map[lm_id] = {
				"id": lm_id,
				"zone_id": str(lm.get("zoneId", "")),
				"center_city_m": c_city,
				"center_godot_m": city_to_godot(c_city),
				"envelope_m": Vector3(float(env.get("w", 32.0)), h_m, float(env.get("d", 32.0))),
				"peak_y_m": c_city.y + h_m,
			}
		if lm_map.size() == 20:
			_landmarks = lm_map

		var vc_map: Dictionary = {}
		for vc in metrics.get("viewCones", []):
			if not (vc is Dictionary):
				continue
			var cid: String = str(vc.get("id", ""))
			var cam: Array = vc.get("cameraCoordM", [0.0, 0.0, 0.0])
			var cam_city: Vector3 = Vector3(
				float(cam[0]) if cam.size() > 0 else 0.0,
				float(cam[1]) if cam.size() > 1 else 0.0,
				float(cam[2]) if cam.size() > 2 else 0.0
			)
			vc_map[cid] = {
				"id": cid,
				"camera_city_m": cam_city,
				"camera_godot_m": city_to_godot(cam_city),
				"target_landmark_id": str(vc.get("targetLandmarkId", "")),
				"purpose": str(vc.get("purpose", "")),
			}
		if vc_map.size() == 7:
			_view_cones = vc_map

	if not fix408b.is_empty():
		var pc: Dictionary = fix408b.get("pilot_city", {})
		l01_arch_void_preserved = bool(pc.get("l01ArchVoidPreserved", true))
		l01_window_band_count = int(pc.get("l01WindowBandCount", 4))

	return {
		"ok": _view_cones.size() == 7 and _landmarks.size() == 20,
		"view_cone_count": _view_cones.size(),
		"landmark_count": _landmarks.size(),
		"horizon_inner_m": horizon_inner_m,
		"horizon_outer_m": horizon_outer_m,
	}


func _load_builtin_defaults() -> void:
	var lm_specs: Array = [
		["L01", "Zone A", Vector3(0.0, 0.0, 8.0), Vector3(32.0, 24.0, 16.0)],
		["L02", "Zone A", Vector3(-560.0, 0.0, 128.0), Vector3(32.0, 10.0, 120.0)],
		["L03", "Zone A", Vector3(360.0, 4.0, 40.0), Vector3(32.0, 24.0, 32.0)],
		["L04", "Zone A", Vector3(-240.0, 2.0, 184.0), Vector3(64.0, 14.0, 48.0)],
		["L05", "Zone B", Vector3(-148.0, 12.0, 310.0), Vector3(64.0, 12.0, 16.0)],
		["L06", "Zone B", Vector3(216.0, 12.0, 384.0), Vector3(64.0, 15.0, 32.0)],
		["L07", "Zone B", Vector3(48.0, 12.0, 424.0), Vector3(32.0, 15.0, 24.0)],
		["L08", "Zone C", Vector3(-312.0, 34.0, 520.0), Vector3(40.0, 16.0, 48.0)],
		["L09", "Zone C", Vector3(-448.0, 38.0, 624.0), Vector3(288.0, 24.0, 16.0)],
		["L10", "Zone C", Vector3(-648.0, 44.0, 688.0), Vector3(64.0, 18.0, 40.0)],
		["L11", "Zone C", Vector3(-432.0, 50.0, 880.0), Vector3(288.0, 24.0, 16.0)],
		["L12", "Zone D", Vector3(144.0, 44.0, 656.0), Vector3(48.0, 14.0, 64.0)],
		["L13", "Zone D", Vector3(-48.0, 42.0, 640.0), Vector3(40.0, 18.0, 32.0)],
		["L14", "Zone D", Vector3(624.0, 40.0, 624.0), Vector3(160.0, 22.0, 32.0)],
		["L15", "Zone E", Vector3(216.0, 78.0, 864.0), Vector3(48.0, 22.0, 24.0)],
		["L16", "Zone E", Vector3(-40.0, 86.0, 960.0), Vector3(40.0, 20.0, 32.0)],
		["L17", "Zone F", Vector3(344.0, 136.0, 1120.0), Vector3(64.0, 36.0, 88.0)],
		["L18", "Zone F", Vector3(192.0, 136.0, 1144.0), Vector3(48.0, 44.0, 32.0)],
		["L19", "Zone F", Vector3(344.0, 148.0, 1280.0), Vector3(48.0, 8.0, 48.0)],
		["L20", "Zone F", Vector3(544.0, 152.0, 1184.0), Vector3(64.0, 32.0, 56.0)],
	]
	_landmarks.clear()
	for row in lm_specs:
		var lm_id: String = str(row[0])
		var c_city: Vector3 = row[2]
		var env: Vector3 = row[3]
		_landmarks[lm_id] = {
			"id": lm_id,
			"zone_id": str(row[1]),
			"center_city_m": c_city,
			"center_godot_m": city_to_godot(c_city),
			"envelope_m": env,
			"peak_y_m": c_city.y + env.y,
		}

	var cone_specs: Array = [
		["V1", Vector3(-420.0, 85.0, -480.0), "L17", "Skyline amphitheater and +184m Keep crown"],
		["V2", Vector3(-148.0, 13.75, 292.0), "L12", "Harbor Bridge upward stair spine"],
		["V3", Vector3(92.0, 13.75, 412.0), "L06", "Tier 1 port market street hierarchy"],
		["V4", Vector3(-180.0, 62.0, 560.0), "L09", "Tier 2-3 vertical interlock and twin aqueducts"],
		["V5", Vector3(328.0, 137.75, 1072.0), "L01", "Acropolis panorama to Harbor Bay"],
		["V6", Vector3(60.0, 8.0, -160.0), "L01", "Night harbor approach and sea-gate beacon"],
		["V7", Vector3(-312.0, 36.5, 518.0), "L09", "Millhouse interior look-out to Lower Gorge Aqueduct"],
	]
	_view_cones.clear()
	for row in cone_specs:
		var cid: String = str(row[0])
		var cam_city: Vector3 = row[1]
		_view_cones[cid] = {
			"id": cid,
			"camera_city_m": cam_city,
			"camera_godot_m": city_to_godot(cam_city),
			"target_landmark_id": str(row[2]),
			"purpose": str(row[3]),
		}


func get_landmark_silhouette(landmark_id: String) -> Dictionary:
	if not _landmarks.has(landmark_id):
		return {"ok": false, "reason": "unknown_landmark"}
	var lm: Dictionary = _landmarks[landmark_id]
	return {
		"ok": true,
		"id": landmark_id,
		"zone_id": str(lm["zone_id"]),
		"peak_y_m": float(lm["peak_y_m"]),
		"envelope_m": lm["envelope_m"],
		"arch_void_preserved": l01_arch_void_preserved if landmark_id == "L01" else false,
		"window_band_count": l01_window_band_count if landmark_id == "L01" else 0,
	}


func evaluate_view_cone(cone_id: String, camera_fov_deg: float = 65.0) -> Dictionary:
	if not _view_cones.has(cone_id):
		return {"ok": false, "reason": "unknown_view_cone", "cone_id": cone_id}

	var cone: Dictionary = _view_cones[cone_id]
	var cam_city: Vector3 = cone["camera_city_m"]
	var cam_godot: Vector3 = cone["camera_godot_m"]
	var target_id: String = str(cone["target_landmark_id"])
	var target_city: Vector3 = Vector3(0.0, 12.0, 600.0)
	if _landmarks.has(target_id):
		target_city = (_landmarks[target_id] as Dictionary)["center_city_m"]

	var dir_city: Vector3 = target_city - cam_city
	var flat_dir: Vector2 = Vector2(dir_city.x, dir_city.z)
	if flat_dir.length_squared() < 0.0001:
		flat_dir = Vector2(0.0, 1.0)
	else:
		flat_dir = flat_dir.normalized()

	var bearing_deg: float = rad_to_deg(atan2(flat_dir.x, flat_dir.y))
	var half_fov_rad: float = deg_to_rad(clampf(camera_fov_deg, 10.0, 110.0) * 0.5)
	var cos_half_fov: float = cos(half_fov_rad)

	# Distant mountain ring extends independently along this view cone's bearing.
	var mountain_peaks: Array = []
	var offsets_deg: Array[float] = [-24.0, 0.0, 24.0]
	for idx: int in range(offsets_deg.size()):
		var ang: float = deg_to_rad(bearing_deg + offsets_deg[idx])
		var dist_m: float = lerpf(horizon_inner_m, horizon_outer_m, float(idx) * 0.45 + 0.1)
		var peak_city: Vector3 = Vector3(
			cam_city.x + sin(ang) * dist_m,
			crown_peak_y_m + 140.0 + float(idx) * 35.0,
			cam_city.z + cos(ang) * dist_m
		)
		mountain_peaks.append({
			"peak_id": "%s_ridge_%d" % [cone_id, idx],
			"distance_m": dist_m,
			"city_pos_m": peak_city,
			"godot_pos_m": city_to_godot(peak_city),
		})

	var visible_landmarks: Array[String] = []
	for lm_id in _landmarks.keys():
		var lm: Dictionary = _landmarks[lm_id]
		var to_lm: Vector3 = (lm["center_city_m"] as Vector3) - cam_city
		var to_flat: Vector2 = Vector2(to_lm.x, to_lm.z)
		if to_flat.length_squared() < 0.0001:
			visible_landmarks.append(str(lm_id))
			continue
		if flat_dir.dot(to_flat.normalized()) >= cos_half_fov or str(lm_id) == target_id:
			visible_landmarks.append(str(lm_id))
	visible_landmarks.sort()

	var result: Dictionary = {
		"ok": true,
		"cone_id": cone_id,
		"camera_city_m": cam_city,
		"camera_godot_m": cam_godot,
		"target_landmark_id": target_id,
		"bearing_deg": bearing_deg,
		"mountain_ring_inner_m": horizon_inner_m,
		"mountain_ring_outer_m": horizon_outer_m,
		"mountain_peaks": mountain_peaks,
		"visible_landmarks": visible_landmarks,
		"silhouette_preserved": visible_landmarks.has(target_id),
		"l01_arch_void_preserved": l01_arch_void_preserved,
		"physics_activated": false,
	}
	_cone_extensions[cone_id] = result.duplicate(true)
	return result


func evaluate_all_view_cones(camera_fov_deg: float = 65.0) -> Dictionary:
	var per_cone: Dictionary = {}
	var all_ok: bool = true
	var any_physics: bool = false
	var cone_ids: Array = _view_cones.keys()
	cone_ids.sort()

	for cid in cone_ids:
		var res: Dictionary = evaluate_view_cone(str(cid), camera_fov_deg)
		per_cone[str(cid)] = res
		if not bool(res.get("ok", false)) or not bool(res.get("silhouette_preserved", false)):
			all_ok = false
		if bool(res.get("physics_activated", false)):
			any_physics = true

	return {
		"ok": all_ok and not any_physics and per_cone.size() == 7,
		"cone_count": per_cone.size(),
		"physics_activated": any_physics,
		"cones": per_cone,
	}
