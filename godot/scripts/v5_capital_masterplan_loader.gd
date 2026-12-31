class_name V5CapitalMasterplanLoader
extends RefCounted

## Deterministic Non-Random Capital Masterplan Blueprint Loader & Runtime Verifier.
##
## Reads strictly authored capital blueprints (`data/worldgen/capitals/greyharbor_masterplan.v1.json`)
## and the 5-capital registry (`data/worldgen/capitals/capitals_registry.v1.json`).
##
## Hard architectural contract:
##   - Inside `masterplanBoundsXZ`, `proceduralFallbackAllowed` and `randomScatterAllowed`
##     MUST be `false`. Random prop scatter or procedural city layout fallback is forbidden.
##   - Every road, plaza ring, building, functional prop, and curated inspection camera is
##     mounted strictly from explicit blueprint coordinates and verified `world_glb` catalog IDs.
##   - Wilderness outside capital masterplan bounds remains seeded procedural.

const DEFAULT_GREYHARBOR_REL_PATH := "../data/worldgen/capitals/greyharbor_masterplan.v1.json"
const DEFAULT_REGISTRY_REL_PATH := "../data/worldgen/capitals/capitals_registry.v1.json"
const DEFAULT_CATALOG_RES_PATH := "res://data/full_catalog_registry.json"

static var _catalog_index_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_catalog_index_cache = {}


static func _resolve_repo_path(rel_or_abs: String) -> String:
	if rel_or_abs.begins_with("res://") or rel_or_abs.begins_with("user://"):
		return ProjectSettings.globalize_path(rel_or_abs).simplify_path()
	if rel_or_abs.is_absolute_path():
		return rel_or_abs.simplify_path()
	return ProjectSettings.globalize_path("res://").path_join(rel_or_abs).simplify_path()


static func _read_json_dict(path: String) -> Dictionary:
	var abs_path := _resolve_repo_path(path)
	if not FileAccess.file_exists(abs_path):
		return {}
	var raw := FileAccess.get_file_as_string(abs_path)
	var parsed: Variant = JSON.parse_string(raw)
	raw = ""
	return parsed as Dictionary if parsed is Dictionary else {}


static func load_masterplan(path: String = DEFAULT_GREYHARBOR_REL_PATH) -> Dictionary:
	var data := _read_json_dict(path)
	if data.is_empty():
		return {}
	if bool(data.get("proceduralFallbackAllowed", true)) or bool(data.get("randomScatterAllowed", true)):
		push_error("V5CapitalMasterplanLoader: Refusing blueprint with proceduralFallbackAllowed or randomScatterAllowed enabled: %s" % path)
		return {}
	return data


static func load_capitals_registry(path: String = DEFAULT_REGISTRY_REL_PATH) -> Dictionary:
	return _read_json_dict(path)


static func load_catalog_index(catalog_path: String = DEFAULT_CATALOG_RES_PATH) -> Dictionary:
	if catalog_path == DEFAULT_CATALOG_RES_PATH:
		var shared_reg: Dictionary = SeedAssetHydrator.load_full_catalog_registry(DEFAULT_CATALOG_RES_PATH)
		if bool(shared_reg.get("ok", false)):
			return shared_reg.get("by_id", {}) as Dictionary
	var reg := _read_json_dict(catalog_path)
	var index := {}
	for raw_entry: Variant in (reg.get("entries", []) as Array):
		if raw_entry is Dictionary:
			var e := raw_entry as Dictionary
			var eid := str(e.get("id", ""))
			if not eid.is_empty():
				index[eid] = e
	return index


static func is_inside_masterplan_bounds(world_xz: Vector2, masterplan: Dictionary) -> bool:
	var b: Array = masterplan.get("masterplanBoundsXZ", []) as Array
	if b.size() != 4:
		return false
	return (
		world_xz.x >= float(b[0])
		and world_xz.x <= float(b[2])
		and world_xz.y >= float(b[1])
		and world_xz.y <= float(b[3])
	)


static func assert_no_procedural_fallback(world_xz: Vector2, masterplan: Dictionary) -> Dictionary:
	var inside := is_inside_masterplan_bounds(world_xz, masterplan)
	var proc_allowed := bool(masterplan.get("proceduralFallbackAllowed", true))
	var scatter_allowed := bool(masterplan.get("randomScatterAllowed", true))
	return {
		"inside_masterplan_bounds": inside,
		"procedural_generation_allowed": (not inside) and proc_allowed,
		"random_scatter_allowed": (not inside) and scatter_allowed,
		"strict_authored_enforced": (not proc_allowed) and (not scatter_allowed),
	}


static func _rotated_aabb_xz(pos_arr: Array, fp_arr: Array, yaw_deg: float) -> Dictionary:
	var rad := deg_to_rad(yaw_deg)
	var c := absf(cos(rad))
	var s := absf(sin(rad))
	var w := float(fp_arr[0])
	var d := float(fp_arr[1])
	var h := float(fp_arr[2])
	var hx := 0.5 * (w * c + d * s)
	var hz := 0.5 * (w * s + d * c)
	var x := float(pos_arr[0])
	var y := float(pos_arr[1])
	var z := float(pos_arr[2])
	return {
		"x0": x - hx,
		"x1": x + hx,
		"y0": y,
		"y1": y + h,
		"z0": z - hz,
		"z1": z + hz,
	}


static func _y_overlaps(a: Dictionary, b: Dictionary) -> bool:
	return float(a.y0) < float(b.y1) - 0.05 and float(b.y0) < float(a.y1) - 0.05


static func _xz_overlaps(a: Dictionary, b: Dictionary) -> bool:
	return not (
		float(a.x1) <= float(b.x0)
		or float(b.x1) <= float(a.x0)
		or float(a.z1) <= float(b.z0)
		or float(b.z1) <= float(a.z0)
	)


static func _xz_distance(a: Dictionary, b: Dictionary) -> float:
	var dx := maxf(0.0, maxf(float(a.x0) - float(b.x1), float(b.x0) - float(a.x1)))
	var dz := maxf(0.0, maxf(float(a.z0) - float(b.z1), float(b.z0) - float(a.z1)))
	return Vector2(dx, dz).length()


static func _point_dist_xz(px: float, pz: float, box: Dictionary) -> float:
	var cx := clampf(px, float(box.x0), float(box.x1))
	var cz := clampf(pz, float(box.z0), float(box.z1))
	return Vector2(px - cx, pz - cz).length()


static func _segment_dist_to_box_xz(ax: float, az: float, bx: float, bz: float, box: Dictionary) -> float:
	var seg_len := Vector2(bx - ax, bz - az).length()
	var steps := maxi(8, int(ceil(seg_len / 0.5)))
	var best := INF
	for i: int in range(steps + 1):
		var t := float(i) / float(steps)
		var x := lerpf(ax, bx, t)
		var z := lerpf(az, bz, t)
		var d := _point_dist_xz(x, z, box)
		if d < best:
			best = d
		if best == 0.0:
			return 0.0
	return best


static func _ray_intersects_box3(eye: Vector3, target: Vector3, box: Dictionary) -> Dictionary:
	var dir := target - eye
	var mins := Vector3(float(box.x0), float(box.y0), float(box.z0))
	var maxs := Vector3(float(box.x1), float(box.y1), float(box.z1))
	var t_min := 0.0
	var t_max := 1.0
	for axis: int in range(3):
		var d := dir[axis]
		if absf(d) < 1e-6:
			if eye[axis] < mins[axis] or eye[axis] > maxs[axis]:
				return {"hit": false}
		else:
			var t1 := (mins[axis] - eye[axis]) / d
			var t2 := (maxs[axis] - eye[axis]) / d
			if t1 > t2:
				var tmp := t1
				t1 = t2
				t2 = tmp
			t_min = maxf(t_min, t1)
			t_max = minf(t_max, t2)
			if t_min > t_max:
				return {"hit": false}
	return {"hit": true, "t_min": t_min, "t_max": t_max}


static func validate_masterplan(masterplan: Dictionary, catalog_index: Dictionary = {}) -> Dictionary:
	var errors: Array[String] = []
	if masterplan.is_empty():
		errors.append("Masterplan dictionary is empty")
		return {"ok": false, "errors": errors}

	if bool(masterplan.get("proceduralFallbackAllowed", true)):
		errors.append("proceduralFallbackAllowed must be false")
	if bool(masterplan.get("randomScatterAllowed", true)):
		errors.append("randomScatterAllowed must be false")
	if str(masterplan.get("coordinateSpace", "")) != "godot_world_m":
		errors.append("coordinateSpace must be godot_world_m")

	var cat := catalog_index if not catalog_index.is_empty() else load_catalog_index()
	var districts: Array = masterplan.get("districts", []) as Array
	var roads: Array = masterplan.get("roads", []) as Array
	var plazas: Array = masterplan.get("plazas", []) as Array
	var buildings: Array = masterplan.get("buildings", []) as Array
	var props: Array = masterplan.get("props", []) as Array
	var cameras: Array = masterplan.get("masterplan_cameras", []) as Array

	if buildings.size() < 60:
		errors.append("buildings count %d < 60" % buildings.size())
	if props.size() < 120:
		errors.append("props count %d < 120" % props.size())
	if cameras.size() < 8:
		errors.append("cameras count %d < 8" % cameras.size())

	var district_set := {}
	for d_raw: Variant in districts:
		if d_raw is Dictionary:
			district_set[str((d_raw as Dictionary).get("id", ""))] = true

	var bld_boxes: Array[Dictionary] = []
	var bld_ids := {}
	for b_raw: Variant in buildings:
		var b := b_raw as Dictionary
		var bid := str(b.get("id", ""))
		var aid := str(b.get("assetId", ""))
		if bld_ids.has(bid):
			errors.append("Duplicate building id: %s" % bid)
		bld_ids[bid] = true
		if not district_set.has(str(b.get("district", ""))):
			errors.append("Unknown district on building %s" % bid)
		var pos: Array = b.get("posM", []) as Array
		if pos.size() != 3 or not is_inside_masterplan_bounds(Vector2(float(pos[0]), float(pos[2])), masterplan):
			errors.append("Building out of bounds: %s" % bid)
		if not cat.is_empty():
			if not cat.has(aid):
				errors.append("Building %s missing catalog asset %s" % [bid, aid])
			elif str((cat[aid] as Dictionary).get("worldBakeRoute", "")) != "world_glb":
				errors.append("Building %s asset %s is not world_glb" % [bid, aid])
		var box := _rotated_aabb_xz(pos, b.get("footprintM", [1, 1, 1]) as Array, float(b.get("yawDeg", 0.0)))
		bld_boxes.append({"b": b, "box": box})

	# Building-Building overlap check
	var bld_overlaps := 0
	for i: int in range(bld_boxes.size()):
		for j: int in range(i + 1, bld_boxes.size()):
			var ba: Dictionary = bld_boxes[i].b
			var bb: Dictionary = bld_boxes[j].b
			var box_a: Dictionary = bld_boxes[i].box
			var box_b: Dictionary = bld_boxes[j].box
			if _y_overlaps(box_a, box_b) and (_xz_overlaps(box_a, box_b) or _xz_distance(box_a, box_b) < 0.199):
				bld_overlaps += 1
				errors.append("Building overlap/clearance violation: %s <-> %s" % [str(ba.id), str(bb.id)])

	# Building vs Road carriageway check
	var road_intrusions := 0
	for rec: Dictionary in bld_boxes:
		var b: Dictionary = rec.b
		if bool(b.get("allowRoadSpan", false)):
			continue
		var box: Dictionary = rec.box
		for r_raw: Variant in roads:
			var r := r_raw as Dictionary
			var cs: Dictionary = r.get("crossSection", {}) as Dictionary
			var half_w := float(cs.get("carriagewayWidthM", 6.0)) * 0.5 + float(cs.get("gutterWidthM", 0.0)) + float(cs.get("curbWidthM", 0.0))
			var pts: Array = r.get("centerlineXYZ", []) as Array
			for k: int in range(pts.size() - 1):
				var p0: Array = pts[k] as Array
				var p1: Array = pts[k + 1] as Array
				if float(box.y1) <= minf(float(p0[1]), float(p1[1])) - 0.5 or float(box.y0) >= maxf(float(p0[1]), float(p1[1])) + 3.5:
					continue
				var dist := _segment_dist_to_box_xz(float(p0[0]), float(p0[2]), float(p1[0]), float(p1[2]), box)
				if dist < half_w - 0.05:
					road_intrusions += 1
					errors.append("Building %s intrudes road %s" % [str(b.id), str(r.id)])

	var prop_boxes: Array[Dictionary] = []
	var prop_ids := {}
	for p_raw: Variant in props:
		var p := p_raw as Dictionary
		var pid := str(p.get("id", ""))
		var aid := str(p.get("assetId", ""))
		if prop_ids.has(pid):
			errors.append("Duplicate prop id: %s" % pid)
		prop_ids[pid] = true
		var pos: Array = p.get("posM", []) as Array
		if pos.size() != 3 or not is_inside_masterplan_bounds(Vector2(float(pos[0]), float(pos[2])), masterplan):
			errors.append("Prop out of bounds: %s" % pid)
		if not cat.is_empty():
			if not cat.has(aid):
				errors.append("Prop %s missing catalog asset %s" % [pid, aid])
			elif str((cat[aid] as Dictionary).get("worldBakeRoute", "")) != "world_glb":
				errors.append("Prop %s asset %s is not world_glb" % [pid, aid])
		var box := _rotated_aabb_xz(pos, p.get("footprintM", [0.5, 0.5, 0.5]) as Array, float(p.get("yawDeg", 0.0)))
		prop_boxes.append({"p": p, "box": box})

	# Prop vs Building (>= 0.2m) and Prop vs Prop (respecting coSeatedWith)
	var prop_violations := 0
	for prec: Dictionary in prop_boxes:
		var p: Dictionary = prec.p
		var pbox: Dictionary = prec.box
		for brec: Dictionary in bld_boxes:
			var b: Dictionary = brec.b
			var bbox: Dictionary = brec.box
			if _y_overlaps(pbox, bbox) and (_xz_overlaps(pbox, bbox) or _xz_distance(pbox, bbox) < 0.199):
				prop_violations += 1
				errors.append("Prop %s too close to building %s" % [str(p.id), str(b.id)])
	for i: int in range(prop_boxes.size()):
		for j: int in range(i + 1, prop_boxes.size()):
			var pa: Dictionary = prop_boxes[i].p
			var pb: Dictionary = prop_boxes[j].p
			if str(pa.get("coSeatedWith", "")) == str(pb.id) and str(pb.get("coSeatedWith", "")) == str(pa.id):
				continue
			var box_a: Dictionary = prop_boxes[i].box
			var box_b: Dictionary = prop_boxes[j].box
			if _y_overlaps(box_a, box_b) and (_xz_overlaps(box_a, box_b) or _xz_distance(box_a, box_b) < 0.199):
				prop_violations += 1
				errors.append("Prop overlap/clearance: %s <-> %s" % [str(pa.id), str(pb.id)])

	# Doorway obstructions
	var doorway_blocks := 0
	var rules: Dictionary = masterplan.get("streetwallRules", {}) as Dictionary
	var min_door := float(rules.get("minDoorwayClearanceM", 1.5))
	for brec: Dictionary in bld_boxes:
		var b: Dictionary = brec.b
		var ent: Array = b.get("entranceWorldPos", []) as Array
		if ent.size() != 3:
			continue
		for prec: Dictionary in prop_boxes:
			var p: Dictionary = prec.p
			var ppos: Array = p.get("posM", [0, 0, 0]) as Array
			if absf(float(ppos[1]) - float(ent[1])) > 2.0:
				continue
			if _point_dist_xz(float(ent[0]), float(ent[2]), prec.box) < min_door - 0.001:
				doorway_blocks += 1
				errors.append("Prop %s blocks entrance of %s" % [str(p.id), str(b.id)])

	# Plaza event rings
	var plaza_intrusions := 0
	for pl_raw: Variant in plazas:
		var pl := pl_raw as Dictionary
		var center: Array = pl.get("centerXYZ", [0, 0, 0]) as Array
		var ev: Dictionary = pl.get("reservedEventRing", {}) as Dictionary
		var r_in := float(ev.get("innerRadiusM", 2.0))
		var r_out := float(ev.get("outerRadiusM", 4.4))
		var pcx := float(center[0])
		var pcy := float(center[1])
		var pcz := float(center[2])
		for prec: Dictionary in prop_boxes:
			var p: Dictionary = prec.p
			var ppos: Array = p.get("posM", [0, 0, 0]) as Array
			if absf(float(ppos[1]) - pcy) > 3.0:
				continue
			var pbox: Dictionary = prec.box
			var min_d := _point_dist_xz(pcx, pcz, pbox)
			var far_x := float(pbox.x0) if absf(pcx - float(pbox.x0)) > absf(pcx - float(pbox.x1)) else float(pbox.x1)
			var far_z := float(pbox.z0) if absf(pcz - float(pbox.z0)) > absf(pcz - float(pbox.z1)) else float(pbox.z1)
			var max_d := Vector2(pcx - far_x, pcz - far_z).length()
			if min_d < r_out - 0.001 and max_d > r_in + 0.001:
				plaza_intrusions += 1
				errors.append("Prop %s intrudes %s reserved event ring" % [str(p.id), str(pl.id)])

	# Camera validation (eye height, wall clearance, LOS ray check)
	var cam_obstructions := 0
	for c_raw: Variant in cameras:
		var cam := c_raw as Dictionary
		var cid := str(cam.get("id", ""))
		var eye_a: Array = cam.get("eyeM", [0, 0, 0]) as Array
		var tgt_a: Array = cam.get("targetM", [0, 0, 0]) as Array
		var eye := Vector3(float(eye_a[0]), float(eye_a[1]), float(eye_a[2]))
		var tgt := Vector3(float(tgt_a[0]), float(tgt_a[1]), float(tgt_a[2]))
		var eye_h := eye.y - float(cam.get("pavementYM", 0.0))
		if str(cam.get("cameraMode", "")) == "player_eye":
			if eye_h < 1.50 or eye_h > 1.85:
				errors.append("Camera %s player_eye height %.2fm invalid" % [cid, eye_h])
		elif eye_h < 1.40:
			errors.append("Camera %s knee-height %.2fm invalid" % [cid, eye_h])
		var min_clear := float(cam.get("minWallClearanceM", 1.5))
		var expected_arr: Array = cam.get("expectedVisibleIds", []) as Array
		var expected := {}
		for v: Variant in expected_arr:
			expected[str(v)] = true
		for brec: Dictionary in bld_boxes:
			var b: Dictionary = brec.b
			var bbox: Dictionary = brec.box
			if eye.y >= float(bbox.y0) - 1.0 and eye.y <= float(bbox.y1) + 1.0:
				if _point_dist_xz(eye.x, eye.z, bbox) < min_clear - 0.001:
					cam_obstructions += 1
					errors.append("Camera %s clips wall of %s" % [cid, str(b.id)])
			if not expected.has(str(b.id)) and not bool(b.get("allowRoadSpan", false)):
				var hit := _ray_intersects_box3(eye, tgt, bbox)
				if bool(hit.get("hit", false)) and float(hit.t_min) > 0.01 and float(hit.t_min) < 0.92:
					cam_obstructions += 1
					errors.append("Camera %s LOS blocked by %s" % [cid, str(b.id)])

	return {
		"ok": errors.is_empty(),
		"city_id": str(masterplan.get("cityId", "")),
		"procedural_fallback_allowed": bool(masterplan.get("proceduralFallbackAllowed", true)),
		"random_scatter_allowed": bool(masterplan.get("randomScatterAllowed", true)),
		"districts": districts.size(),
		"roads": roads.size(),
		"plazas": plazas.size(),
		"buildings": buildings.size(),
		"props": props.size(),
		"cameras": cameras.size(),
		"building_overlaps": bld_overlaps,
		"road_intrusions": road_intrusions,
		"prop_violations": prop_violations,
		"doorway_obstructions": doorway_blocks,
		"plaza_ring_intrusions": plaza_intrusions,
		"camera_obstructions": cam_obstructions,
		"errors": errors,
	}


static func get_masterplan_cameras(masterplan: Dictionary) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	for c_raw: Variant in (masterplan.get("masterplan_cameras", []) as Array):
		if not (c_raw is Dictionary):
			continue
		var cam := c_raw as Dictionary
		var eye_a: Array = cam.get("eyeM", [0.0, 0.0, 0.0]) as Array
		var tgt_a: Array = cam.get("targetM", [0.0, 0.0, 0.0]) as Array
		result.append({
			"id": str(cam.get("id", "")),
			"name": str(cam.get("name", "")),
			"district": str(cam.get("district", "")),
			"camera_mode": str(cam.get("cameraMode", "player_eye")),
			"eye": Vector3(float(eye_a[0]), float(eye_a[1]), float(eye_a[2])),
			"target": Vector3(float(tgt_a[0]), float(tgt_a[1]), float(tgt_a[2])),
			"pavement_y_m": float(cam.get("pavementYM", 0.0)),
			"fov_deg": float(cam.get("fovDeg", 65.0)),
			"subject": str(cam.get("subject", "")),
			"verification_focus": (cam.get("verificationFocus", []) as Array).duplicate(),
		})
	return result


## Builds a deterministic Node3D scene hierarchy from an authored CapitalMasterplan.
## Options:
##   - `with_preview_meshes`: bool (default true) attaches lightweight deterministic BoxMesh
##     architectural envelopes on buildings/props when live GLBs are not hydrated.
##   - `hydrator`: optional SeedAssetHydrator instance to hydrate real baked .glb meshes if present.
static func build_masterplan_scene(masterplan: Dictionary, options: Dictionary = {}) -> Node3D:
	var validation := validate_masterplan(masterplan)
	if not bool(validation.get("ok", false)):
		push_error("V5CapitalMasterplanLoader: Refusing to mount invalid masterplan (%s)" % str(validation.get("errors", [])))
		return null

	var with_preview_meshes := bool(options.get("with_preview_meshes", true))
	var root_node := Node3D.new()
	root_node.name = "CapitalMasterplan_%s" % str(masterplan.get("cityId", "unknown"))
	root_node.set_meta("city_id", str(masterplan.get("cityId", "")))
	root_node.set_meta("blueprint_id", str(masterplan.get("blueprintId", "")))
	root_node.set_meta("procedural_fallback_allowed", false)
	root_node.set_meta("random_scatter_allowed", false)
	root_node.set_meta("masterplan_bounds_xz", (masterplan.get("masterplanBoundsXZ", []) as Array).duplicate())

	var districts_node := Node3D.new()
	districts_node.name = "Districts"
	root_node.add_child(districts_node)
	for d_raw: Variant in (masterplan.get("districts", []) as Array):
		var d := d_raw as Dictionary
		var dn := Node3D.new()
		dn.name = "District_%s" % str(d.get("id", ""))
		dn.set_meta("district_id", str(d.get("id", "")))
		dn.set_meta("zone_id", str(d.get("zoneId", "")))
		dn.set_meta("archetype", str(d.get("archetype", "")))
		dn.set_meta("default_surface_layer", int(d.get("defaultSurfaceLayer", 0)))
		dn.set_meta("default_facade_layer", int(d.get("defaultFacadeLayer", 0)))
		districts_node.add_child(dn)

	var roads_node := Node3D.new()
	roads_node.name = "Roads"
	root_node.add_child(roads_node)
	for r_raw: Variant in (masterplan.get("roads", []) as Array):
		var r := r_raw as Dictionary
		var rn := Node3D.new()
		rn.name = "Road_%s" % str(r.get("id", ""))
		rn.set_meta("road_id", str(r.get("id", "")))
		rn.set_meta("kind", str(r.get("kind", "")))
		rn.set_meta("width_m", float(r.get("widthM", 8.0)))
		rn.set_meta("cross_section", (r.get("crossSection", {}) as Dictionary).duplicate(true))
		rn.set_meta("centerline_xyz", (r.get("centerlineXYZ", []) as Array).duplicate(true))
		roads_node.add_child(rn)

	var plazas_node := Node3D.new()
	plazas_node.name = "Plazas"
	root_node.add_child(plazas_node)
	for pl_raw: Variant in (masterplan.get("plazas", []) as Array):
		var pl := pl_raw as Dictionary
		var pn := Node3D.new()
		pn.name = "Plaza_%s" % str(pl.get("id", ""))
		var c: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
		pn.position = Vector3(float(c[0]), float(c[1]), float(c[2]))
		pn.set_meta("plaza_id", str(pl.get("id", "")))
		pn.set_meta("reserved_event_ring", (pl.get("reservedEventRing", {}) as Dictionary).duplicate(true))
		pn.set_meta("paving_rings", (pl.get("pavingRings", []) as Array).duplicate(true))
		plazas_node.add_child(pn)

	var buildings_node := Node3D.new()
	buildings_node.name = "Buildings"
	root_node.add_child(buildings_node)
	for b_raw: Variant in (masterplan.get("buildings", []) as Array):
		var b := b_raw as Dictionary
		var bn := Node3D.new()
		bn.name = str(b.get("id", "building"))
		var pos: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
		var fp: Array = b.get("footprintM", [4.0, 4.0, 4.0]) as Array
		bn.position = Vector3(float(pos[0]), float(pos[1]), float(pos[2]))
		bn.rotation_degrees = Vector3(0.0, float(b.get("yawDeg", 0.0)), 0.0)
		bn.set_meta("asset_id", str(b.get("assetId", "")))
		bn.set_meta("district", str(b.get("district", "")))
		bn.set_meta("lot_id", str(b.get("lotId", "")))
		bn.set_meta("facade_binding_layer", int(b.get("facadeBindingLayer", 0)))
		bn.set_meta("role", str(b.get("role", "")))
		bn.set_meta("footprint_m", Vector3(float(fp[0]), float(fp[2]), float(fp[1])))
		if with_preview_meshes:
			var mi := MeshInstance3D.new()
			mi.name = "EnvelopeMesh"
			var bm := BoxMesh.new()
			bm.size = Vector3(float(fp[0]), float(fp[2]), float(fp[1]))
			mi.mesh = bm
			mi.position = Vector3(0.0, float(fp[2]) * 0.5, 0.0)
			bn.add_child(mi)
		buildings_node.add_child(bn)

	var props_node := Node3D.new()
	props_node.name = "Props"
	root_node.add_child(props_node)
	for p_raw: Variant in (masterplan.get("props", []) as Array):
		var p := p_raw as Dictionary
		var pn := Node3D.new()
		pn.name = str(p.get("id", "prop"))
		var pos: Array = p.get("posM", [0.0, 0.0, 0.0]) as Array
		var fp: Array = p.get("footprintM", [1.0, 1.0, 1.0]) as Array
		pn.position = Vector3(float(pos[0]), float(pos[1]), float(pos[2]))
		pn.rotation_degrees = Vector3(0.0, float(p.get("yawDeg", 0.0)), 0.0)
		pn.set_meta("asset_id", str(p.get("assetId", "")))
		pn.set_meta("district", str(p.get("district", "")))
		pn.set_meta("cluster_id", str(p.get("clusterId", "")))
		pn.set_meta("prop_role", str(p.get("propRole", "")))
		pn.set_meta("surface_zone", str(p.get("surfaceZone", "")))
		if with_preview_meshes:
			var mi := MeshInstance3D.new()
			mi.name = "PropEnvelopeMesh"
			var bm := BoxMesh.new()
			bm.size = Vector3(float(fp[0]), float(fp[2]), float(fp[1]))
			mi.mesh = bm
			mi.position = Vector3(0.0, float(fp[2]) * 0.5, 0.0)
			pn.add_child(mi)
		props_node.add_child(pn)

	var cams_node := Node3D.new()
	cams_node.name = "MasterplanCameras"
	root_node.add_child(cams_node)
	for cam: Dictionary in get_masterplan_cameras(masterplan):
		var c3 := Camera3D.new()
		c3.name = str(cam.id)
		c3.fov = float(cam.fov_deg)
		c3.position = cam.eye as Vector3
		c3.set_meta("camera_id", str(cam.id))
		c3.set_meta("camera_mode", str(cam.camera_mode))
		c3.set_meta("district", str(cam.district))
		c3.set_meta("subject", str(cam.subject))
		c3.set_meta("target", cam.target as Vector3)
		c3.set_meta("verification_focus", cam.verification_focus)
		cams_node.add_child(c3)
		var eye_v: Vector3 = cam.eye as Vector3
		var tgt_v: Vector3 = cam.target as Vector3
		if eye_v.distance_to(tgt_v) > 0.01:
			c3.transform = Transform3D(Basis.looking_at((tgt_v - eye_v).normalized(), Vector3.UP), eye_v)

	return root_node
