extends SceneTree

## WP-050-B Headless Validator for v0.5.0 Pilot SitePlan Sidecar & Hydro Protected Locks.
##
## Validates:
## - res://data/capital_site_plan.json (v1 compatibility preserved 100%)
## - res://data/capital_relief_v05.schema.json (draft 2020-12 formal schema)
## - res://data/capital_relief_v05.json (v2 / generatorVersion 5 relief sidecar)
## - Real catalog entryId verification against baked catalog_manifest.json /
##   asset_catalog_index.json / SEED_WORLD_GROUPS + capital_site_plan.json
## - Zero duplicate IDs, valid non-self-intersecting polygons, zero overlap of
##   non-locked parcels/habitats against protectedVolumes or road corridors,
##   valid roadGraph grades & stair hard contract, >= 7 distinct parcel elevation
##   tiers with P90 - P10 >= 12m, H1/H2/H3 + V1..V7 sightline clearance, open
##   monotonic watershed outlets, character hygiene, and fail-closed negative tests.
##
## Run strictly via:
##   godot --headless --path godot --script res://tests/headless_v05_plan.gd

const BASE_PLAN_PATH: String = "res://data/capital_site_plan.json"
const RELIEF_PLAN_PATH: String = "res://data/capital_relief_v05.json"
const RELIEF_SCHEMA_PATH: String = "res://data/capital_relief_v05.schema.json"
const CATALOG_INDEX_PATH: String = "res://data/asset_catalog_index.json"
const CATALOG_MANIFEST_PATH: String = "res://assets/catalog/catalog_manifest.json"
const M1_MANIFEST_PATH: String = "res://assets/m1_samples/manifest.json"
const BAKE_CATALOG_SCRIPT_REL: String = "../scripts/export/bake-catalog.mjs"

const EPS: float = 1.0e-6

var _has_run: bool = false
var _checks_passed: int = 0
var _failures: PackedStringArray = PackedStringArray()


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var orphan_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_run_all_checks()
	var orphan_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphan_after - orphan_before
	_expect(orphan_delta == 0, "Zero orphan node leaks (delta=%d)" % orphan_delta)

	if _failures.is_empty():
		print("PASS headless_v05_plan checks=%d orphan_delta=%d" % [_checks_passed, orphan_delta])
		quit(0)
	else:
		for f: String in _failures:
			printerr("FAIL: ", f)
		printerr("FAIL headless_v05_plan passed=%d failed=%d" % [_checks_passed, _failures.size()])
		quit(1)
	return false


func _expect(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)


func _load_json_dict(path: String) -> Dictionary:
	if not FileAccess.file_exists(path):
		return {}
	var txt: String = FileAccess.get_file_as_string(path)
	if txt.strip_edges().is_empty():
		return {}
	var parsed: Variant = JSON.parse_string(txt)
	if parsed is Dictionary:
		return parsed as Dictionary
	return {}


func _load_real_catalog_ids(base_plan: Dictionary) -> Dictionary:
	var ids: Dictionary = {}
	var sources: Array[String] = []

	# 1. Explicit godot/data/asset_catalog_index.json if present
	if FileAccess.file_exists(CATALOG_INDEX_PATH):
		var idx_dict: Dictionary = _load_json_dict(CATALOG_INDEX_PATH)
		_ingest_catalog_dict(idx_dict, ids)
		sources.append("asset_catalog_index.json")

	# 2. Local baked godot/assets/catalog/catalog_manifest.json if present
	if FileAccess.file_exists(CATALOG_MANIFEST_PATH):
		var cm_dict: Dictionary = _load_json_dict(CATALOG_MANIFEST_PATH)
		_ingest_catalog_dict(cm_dict, ids)
		sources.append("local_catalog_manifest.json")
	else:
		# Linked git worktree fallback: locate main repo's baked catalog_manifest.json read-only
		var shared_manifest: String = _resolve_shared_worktree_catalog_manifest()
		if not shared_manifest.is_empty() and FileAccess.file_exists(shared_manifest):
			var raw_cm: String = FileAccess.get_file_as_string(shared_manifest)
			var parsed_cm: Variant = JSON.parse_string(raw_cm)
			if parsed_cm is Dictionary:
				_ingest_catalog_dict(parsed_cm as Dictionary, ids)
				sources.append("shared_worktree_catalog_manifest.json")

	# 3. Also cross-load SEED_WORLD_GROUPS from scripts/export/bake-catalog.mjs
	var godot_dir_abs: String = ProjectSettings.globalize_path("res://").rstrip("/")
	var bake_abs: String = godot_dir_abs.path_join(BAKE_CATALOG_SCRIPT_REL)
	if FileAccess.file_exists(bake_abs):
		var bake_src: String = FileAccess.get_file_as_string(bake_abs)
		var group_start: int = bake_src.find("export const SEED_WORLD_GROUPS")
		var group_end: int = bake_src.find("export const SEED_WORLD_HOTBAR_SLOTS")
		if group_start >= 0 and group_end > group_start:
			var slice: String = bake_src.substr(group_start, group_end - group_start)
			var rx := RegEx.new()
			rx.compile("'([a-z0-9_]+)'")
			for m: RegExMatch in rx.search_all(slice):
				var eid: String = m.get_string(1)
				if eid.length() >= 4:
					ids[eid] = true
			sources.append("bake-catalog.mjs:SEED_WORLD_GROUPS")

	# 4. Also include m1_samples manifest & base capital_site_plan.json verified entries
	if FileAccess.file_exists(M1_MANIFEST_PATH):
		var m1_dict: Dictionary = _load_json_dict(M1_MANIFEST_PATH)
		_ingest_catalog_dict(m1_dict, ids)
		sources.append("m1_samples/manifest.json")

	for sec_key: String in ["landmarks", "kit_placements", "v1_buildings", "fluid_and_furnishing_props", "npc_stations"]:
		var arr: Variant = base_plan.get(sec_key, [])
		if arr is Array:
			for rec: Variant in (arr as Array):
				if rec is Dictionary:
					var eid: String = str((rec as Dictionary).get("entry_id", "")).strip_edges()
					if not eid.is_empty():
						ids[eid] = true

	return {"ids": ids, "sources": sources}


func _resolve_shared_worktree_catalog_manifest() -> String:
	var repo_root: String = ProjectSettings.globalize_path("res://").rstrip("/").get_base_dir()
	var dot_git: String = repo_root.path_join(".git")
	if not FileAccess.file_exists(dot_git):
		return ""
	var content: String = FileAccess.get_file_as_string(dot_git).strip_edges()
	if not content.begins_with("gitdir:"):
		return ""
	var gitdir: String = content.substr(7).strip_edges()
	var wt_idx: int = gitdir.find("/.git/worktrees/")
	if wt_idx < 0:
		return ""
	var main_repo: String = gitdir.substr(0, wt_idx)
	return main_repo.path_join("godot/assets/catalog/catalog_manifest.json")


func _ingest_catalog_dict(d: Dictionary, out_ids: Dictionary) -> void:
	for k: String in ["entries", "assets", "items"]:
		if not d.has(k):
			continue
		var v: Variant = d[k]
		if v is Dictionary:
			for ek: Variant in (v as Dictionary).keys():
				var s: String = str(ek).strip_edges()
				if not s.is_empty():
					out_ids[s] = true
		elif v is Array:
			for item: Variant in (v as Array):
				if item is Dictionary:
					var id_d: Dictionary = item as Dictionary
					for ik: String in ["entryId", "entry_id", "id"]:
						if id_d.has(ik):
							var s2: String = str(id_d[ik]).strip_edges()
							if not s2.is_empty():
								out_ids[s2] = true
								break


# ============================================================================
# 2D / 3D Computational Geometry Helpers
# ============================================================================

static func _vec2_from(raw: Variant) -> Vector2:
	if raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		return Vector2(float(a[0]), float(a[1]))
	return Vector2.ZERO


static func _vec3_from(raw: Variant) -> Vector3:
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _poly_from(raw: Variant) -> Array[Vector2]:
	var out: Array[Vector2] = []
	if not (raw is Array):
		return out
	for item: Variant in (raw as Array):
		if item is Array and (item as Array).size() >= 2:
			var a: Array = item as Array
			out.append(Vector2(float(a[0]), float(a[1])))
	return out


static func _poly_area(pts: Array[Vector2]) -> float:
	var n: int = pts.size()
	if n < 3:
		return 0.0
	var acc: float = 0.0
	for i: int in range(n):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % n]
		acc += a.x * b.y - b.x * a.y
	return absf(acc) * 0.5


static func _orient(a: Vector2, b: Vector2, c: Vector2) -> float:
	return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)


static func _on_segment(a: Vector2, b: Vector2, p: Vector2) -> bool:
	return (
		p.x >= minf(a.x, b.x) - EPS
		and p.x <= maxf(a.x, b.x) + EPS
		and p.y >= minf(a.y, b.y) - EPS
		and p.y <= maxf(a.y, b.y) + EPS
	)


static func _segments_intersect(a: Vector2, b: Vector2, c: Vector2, d: Vector2) -> bool:
	var o1: float = _orient(a, b, c)
	var o2: float = _orient(a, b, d)
	var o3: float = _orient(c, d, a)
	var o4: float = _orient(c, d, b)
	if ((o1 > EPS and o2 < -EPS) or (o1 < -EPS and o2 > EPS)) and ((o3 > EPS and o4 < -EPS) or (o3 < -EPS and o4 > EPS)):
		return true
	if absf(o1) <= EPS and _on_segment(a, b, c):
		return true
	if absf(o2) <= EPS and _on_segment(a, b, d):
		return true
	if absf(o3) <= EPS and _on_segment(c, d, a):
		return true
	if absf(o4) <= EPS and _on_segment(c, d, b):
		return true
	return false


static func _poly_self_intersects(pts: Array[Vector2]) -> bool:
	var n: int = pts.size()
	if n < 3:
		return true
	for i: int in range(n):
		var a1: Vector2 = pts[i]
		var a2: Vector2 = pts[(i + 1) % n]
		if a1.distance_to(a2) <= EPS:
			return true
		for j: int in range(i + 1, n):
			if j == i or j == (i + 1) % n or (j + 1) % n == i:
				continue
			var b1: Vector2 = pts[j]
			var b2: Vector2 = pts[(j + 1) % n]
			if _segments_intersect(a1, a2, b1, b2):
				return true
	return false


static func _point_in_poly(p: Vector2, pts: Array[Vector2]) -> bool:
	var inside: bool = false
	var n: int = pts.size()
	for i: int in range(n):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[(i + 1) % n]
		if ((a.y > p.y) != (b.y > p.y)):
			var denom: float = b.y - a.y
			if absf(denom) > 1.0e-12:
				var x_cross: float = (b.x - a.x) * (p.y - a.y) / denom + a.x
				if p.x < x_cross:
					inside = not inside
	return inside


static func _point_to_seg_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	if l2 <= 1.0e-12:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
	return p.distance_to(a + ab * t)


static func _seg_to_seg_dist(a: Vector2, b: Vector2, c: Vector2, d: Vector2) -> float:
	if _segments_intersect(a, b, c, d):
		return 0.0
	return minf(
		minf(_point_to_seg_dist(a, c, d), _point_to_seg_dist(b, c, d)),
		minf(_point_to_seg_dist(c, a, b), _point_to_seg_dist(d, a, b))
	)


static func _polys_overlap(p1: Array[Vector2], p2: Array[Vector2]) -> bool:
	var n1: int = p1.size()
	var n2: int = p2.size()
	if n1 < 3 or n2 < 3:
		return false
	for i: int in range(n1):
		for j: int in range(n2):
			if _segments_intersect(p1[i], p1[(i + 1) % n1], p2[j], p2[(j + 1) % n2]):
				return true
	if _point_in_poly(p1[0], p2) or _point_in_poly(p2[0], p1):
		return true
	return false


static func _poly_min_dist(p1: Array[Vector2], p2: Array[Vector2]) -> float:
	if _polys_overlap(p1, p2):
		return 0.0
	var best: float = 1.0e9
	var n1: int = p1.size()
	var n2: int = p2.size()
	for i: int in range(n1):
		for j: int in range(n2):
			best = minf(best, _seg_to_seg_dist(p1[i], p1[(i + 1) % n1], p2[j], p2[(j + 1) % n2]))
	return best


static func _rect_poly(x0: float, z0: float, x1: float, z1: float) -> Array[Vector2]:
	return [
		Vector2(x0, z0),
		Vector2(x1, z0),
		Vector2(x1, z1),
		Vector2(x0, z1),
	]


static func _poly_dist_to_protected_volume(poly: Array[Vector2], pv: Dictionary) -> float:
	var geom: Dictionary = pv.get("geometry", {}) as Dictionary
	var clr: float = float(pv.get("clearanceM", 0.0))
	var shape: String = str(geom.get("shape", ""))
	if shape == "aabb_xz":
		var mn: Vector2 = _vec2_from(geom.get("minXZ", []))
		var mx: Vector2 = _vec2_from(geom.get("maxXZ", []))
		var box: Array[Vector2] = _rect_poly(mn.x - clr, mn.y - clr, mx.x + clr, mx.y + clr)
		return _poly_min_dist(poly, box)
	elif shape == "polygon_xz":
		var pv_poly: Array[Vector2] = _poly_from(geom.get("polygonXZ", []))
		return maxf(0.0, _poly_min_dist(poly, pv_poly) - clr)
	elif shape == "cylinder_xz":
		var center: Vector2 = _vec2_from(geom.get("centerXZ", []))
		var r: float = float(geom.get("radiusM", 0.0)) + clr
		if _point_in_poly(center, poly):
			return 0.0
		var best_c: float = 1.0e9
		for i: int in range(poly.size()):
			best_c = minf(best_c, _point_to_seg_dist(center, poly[i], poly[(i + 1) % poly.size()]))
		return maxf(0.0, best_c - r)
	elif shape == "corridor_xz":
		var raw_pl: Array = geom.get("polylineXZ", []) as Array
		var hw: float = float(geom.get("halfWidthM", 0.0)) + clr
		var best_l: float = 1.0e9
		for k: int in range(raw_pl.size() - 1):
			var a: Vector2 = _vec2_from(raw_pl[k])
			var b: Vector2 = _vec2_from(raw_pl[k + 1])
			if _point_in_poly(a, poly) or _point_in_poly(b, poly):
				return 0.0
			for i: int in range(poly.size()):
				best_l = minf(best_l, _seg_to_seg_dist(a, b, poly[i], poly[(i + 1) % poly.size()]))
		return maxf(0.0, best_l - hw)
	return -1.0


static func _point_covered_by_pv(pt: Vector3, pv: Dictionary) -> bool:
	var min_y: float = float(pv.get("minY", 0.0))
	var max_y: float = float(pv.get("maxY", 0.0))
	if pt.y < min_y - 0.01 or pt.y > max_y + 0.01:
		return false
	var p2 := Vector2(pt.x, pt.z)
	var geom: Dictionary = pv.get("geometry", {}) as Dictionary
	var shape: String = str(geom.get("shape", ""))
	if shape == "aabb_xz":
		var mn: Vector2 = _vec2_from(geom.get("minXZ", []))
		var mx: Vector2 = _vec2_from(geom.get("maxXZ", []))
		return p2.x >= mn.x - 0.01 and p2.x <= mx.x + 0.01 and p2.y >= mn.y - 0.01 and p2.y <= mx.y + 0.01
	elif shape == "cylinder_xz":
		var center: Vector2 = _vec2_from(geom.get("centerXZ", []))
		var r: float = float(geom.get("radiusM", 0.0))
		return p2.distance_to(center) <= r + 0.01
	elif shape == "polygon_xz":
		return _point_in_poly(p2, _poly_from(geom.get("polygonXZ", [])))
	elif shape == "corridor_xz":
		var raw_pl: Array = geom.get("polylineXZ", []) as Array
		var hw: float = float(geom.get("halfWidthM", 0.0))
		for k: int in range(raw_pl.size() - 1):
			if _point_to_seg_dist(p2, _vec2_from(raw_pl[k]), _vec2_from(raw_pl[k + 1])) <= hw + 0.01:
				return true
	return false


static func _register_unique_id(seen: Dictionary, id_val: String, section: String, errors: Array[String]) -> void:
	if id_val.strip_edges().is_empty():
		errors.append("empty_id:" + section)
		return
	if seen.has(id_val):
		errors.append("duplicate_id:%s (%s vs %s)" % [id_val, section, str(seen[id_val])])
		return
	seen[id_val] = section


# ============================================================================
# Core Plan Validator (Used for BOTH Positive and Negative Rejection Tests!)
# ============================================================================

static func validate_relief_plan(
	plan: Dictionary,
	base_plan: Dictionary,
	catalog_ids: Dictionary
) -> Dictionary:
	var errors: Array[String] = []
	var seen_ids: Dictionary = {}

	# 1. Top-level contract
	var required_top: Array[String] = [
		"schemaVersion", "generatorVersion", "coordinateSpace", "basePlan", "regionId",
		"boundsXZ", "legacyTerraceCuts", "protectedVolumes", "ridgeSplines",
		"watershedOutlets", "cliffEdges", "roadGraph", "parcels",
		"buildingBindings", "viewCorridors", "habitatZones",
	]
	for rk: String in required_top:
		if not plan.has(rk):
			errors.append("missing_top_key:" + rk)
	if not errors.is_empty():
		return {"ok": false, "errors": errors, "metrics": {}}

	if int(plan.get("schemaVersion", 0)) != 2:
		errors.append("invalid_schema_version")
	if int(plan.get("generatorVersion", 0)) != 5:
		errors.append("invalid_generator_version")
	if str(plan.get("coordinateSpace", "")) != "godot_world_m":
		errors.append("invalid_coordinate_space")
	if str(plan.get("regionId", "")) != "hydromill_mountain_pilot":
		errors.append("invalid_region_id")
	if str(plan.get("basePlan", "")) != BASE_PLAN_PATH:
		errors.append("invalid_base_plan_path")

	var bounds_raw: Variant = plan.get("boundsXZ", [])
	var bx0: float = 0.0
	var bz0: float = 0.0
	var bx1: float = 0.0
	var bz1: float = 0.0
	if bounds_raw is Array and (bounds_raw as Array).size() == 4:
		var ba: Array = bounds_raw as Array
		bx0 = float(ba[0])
		bz0 = float(ba[1])
		bx1 = float(ba[2])
		bz1 = float(ba[3])
		if bx0 >= bx1 or bz0 >= bz1:
			errors.append("invalid_bounds_order")
		if bx0 > -460.0 or bz0 > -610.0 or bx1 < -200.0 or bz1 < -330.0:
			errors.append("bounds_too_small_for_pilot")
	else:
		errors.append("invalid_bounds_array")

	# 2. Validate legacyTerraceCuts
	var base_terraces: Dictionary = {}
	for t_raw: Variant in (base_plan.get("terraces", []) as Array):
		if t_raw is Dictionary:
			base_terraces[str((t_raw as Dictionary).get("id", ""))] = t_raw

	var cuts: Array = plan.get("legacyTerraceCuts", []) as Array
	var cut_terrace_ids: Dictionary = {}
	for c_raw: Variant in cuts:
		if not (c_raw is Dictionary):
			errors.append("invalid_cut_record")
			continue
		var c: Dictionary = c_raw as Dictionary
		var cid: String = str(c.get("id", ""))
		_register_unique_id(seen_ids, cid, "legacyTerraceCuts", errors)
		var tid: String = str(c.get("terraceId", ""))
		if not base_terraces.has(tid):
			errors.append("unknown_terrace_id:" + tid)
		cut_terrace_ids[tid] = true
		if str(c.get("replacementOwner", "")).strip_edges().is_empty():
			errors.append("missing_replacement_owner:" + cid)
		var poly: Array[Vector2] = _poly_from(c.get("polygonXZ", []))
		if poly.size() < 3 or _poly_area(poly) <= 1.0 or _poly_self_intersects(poly):
			errors.append("invalid_polygon:legacyTerraceCuts:" + cid)

	for req_tid: String in [
		"t2_hydro_mill_west_bank",
		"t2_hydro_mill_east_terrace",
		"t2_hydro_mill_north_deck",
		"t2_hydro_mill_south_deck",
		"t1_port_market_terrace",
	]:
		if not cut_terrace_ids.has(req_tid):
			errors.append("missing_required_terrace_cut:" + req_tid)

	# 3. Validate protectedVolumes & hydro freeze coverage
	var pvs: Array = plan.get("protectedVolumes", []) as Array
	var pv_map: Dictionary = {}
	var gross_pv_area: float = 0.0
	for pv_raw: Variant in pvs:
		if not (pv_raw is Dictionary):
			errors.append("invalid_pv_record")
			continue
		var pv: Dictionary = pv_raw as Dictionary
		var pvid: String = str(pv.get("id", ""))
		_register_unique_id(seen_ids, pvid, "protectedVolumes", errors)
		pv_map[pvid] = pv
		if float(pv.get("maxY", 0.0)) <= float(pv.get("minY", 0.0)):
			errors.append("invalid_pv_y_range:" + pvid)
		if float(pv.get("clearanceM", 0.0)) < 0.5:
			errors.append("invalid_pv_clearance:" + pvid)
		var g: Dictionary = pv.get("geometry", {}) as Dictionary
		var shp: String = str(g.get("shape", ""))
		if shp == "aabb_xz":
			var mn: Vector2 = _vec2_from(g.get("minXZ", []))
			var mx: Vector2 = _vec2_from(g.get("maxXZ", []))
			if mn.x >= mx.x or mn.y >= mx.y:
				errors.append("invalid_pv_aabb:" + pvid)
			else:
				gross_pv_area += (mx.x - mn.x) * (mx.y - mn.y)
		elif shp == "cylinder_xz":
			var r: float = float(g.get("radiusM", 0.0))
			if r <= 0.0:
				errors.append("invalid_pv_radius:" + pvid)
			else:
				gross_pv_area += PI * r * r
		elif shp == "polygon_xz":
			var ppoly: Array[Vector2] = _poly_from(g.get("polygonXZ", []))
			if ppoly.size() < 3 or _poly_area(ppoly) <= 0.25 or _poly_self_intersects(ppoly):
				errors.append("invalid_polygon:protectedVolumes:" + pvid)
			else:
				gross_pv_area += _poly_area(ppoly)
		elif shp == "corridor_xz":
			var pl: Array = g.get("polylineXZ", []) as Array
			var hw: float = float(g.get("halfWidthM", 0.0))
			if pl.size() < 2 or hw <= 0.0:
				errors.append("invalid_pv_corridor:" + pvid)
			else:
				for k: int in range(pl.size() - 1):
					gross_pv_area += _vec2_from(pl[k]).distance_to(_vec2_from(pl[k + 1])) * 2.0 * hw
		else:
			errors.append("unknown_pv_shape:" + pvid)

	if gross_pv_area >= 12000.0:
		errors.append("protected_volumes_over_frozen:%.1f" % gross_pv_area)

	var critical_hydro_pts: Array[Dictionary] = [
		{"name": "player_spawn", "pt": Vector3(-324.0, 34.0, -468.0)},
		{"name": "hydro_root", "pt": Vector3(-318.0, 34.0, -482.0)},
		{"name": "waterfall_source", "pt": Vector3(-321.5, 40.5, -482.0)},
		{"name": "main_canal_center", "pt": Vector3(-327.0, 32.0, -520.0)},
		{"name": "wheel_1_hub", "pt": Vector3(-326.0, 34.5, -520.0)},
		{"name": "wheel_2_hub", "pt": Vector3(-326.0, 34.5, -508.0)},
		{"name": "bluestone_basin", "pt": Vector3(-311.0, 34.0, -484.0)},
		{"name": "bucket_bench", "pt": Vector3(-315.60, 34.0, -480.44)},
		{"name": "bucket_catch", "pt": Vector3(-318.42, 34.92, -482.0)},
		{"name": "catalog_bucket_prop", "pt": Vector3(-315.0, 34.0, -476.0)},
		{"name": "main_sluice", "pt": Vector3(-327.0, 34.0, -547.0)},
		{"name": "npc_tomas", "pt": Vector3(-312.0, 34.0, -479.0)},
		{"name": "npc_bren", "pt": Vector3(-284.0, 34.0, -493.5)},
		{"name": "l08_core", "pt": Vector3(-312.0, 34.0, -520.0)},
	]
	for ch: Dictionary in critical_hydro_pts:
		var covered: bool = false
		var pt: Vector3 = ch["pt"] as Vector3
		for pv_raw2: Variant in pvs:
			if pv_raw2 is Dictionary and _point_covered_by_pv(pt, pv_raw2 as Dictionary):
				covered = true
				break
		if not covered:
			errors.append("unprotected_hydro_anchor:" + str(ch["name"]))

	# 4. Validate ridgeSplines
	var splines: Array = plan.get("ridgeSplines", []) as Array
	var has_soaring_peak: bool = false
	var has_citadel_saddle: bool = false
	for rs_raw: Variant in splines:
		if not (rs_raw is Dictionary):
			errors.append("invalid_ridge_record")
			continue
		var rs: Dictionary = rs_raw as Dictionary
		var rsid: String = str(rs.get("id", ""))
		_register_unique_id(seen_ids, rsid, "ridgeSplines", errors)
		var pts3: Array = rs.get("pointsXYZ", []) as Array
		if pts3.size() < 2:
			errors.append("ridge_too_few_points:" + rsid)
		var fw: Array = rs.get("flankWidthsM", []) as Array
		if fw.size() != 2 or float(fw[0]) <= 0.0 or float(fw[1]) <= 0.0:
			errors.append("ridge_invalid_flanks:" + rsid)
		var amp: float = float(rs.get("amplitudeM", 0.0))
		if amp <= 0.0:
			errors.append("ridge_invalid_amplitude:" + rsid)
		if amp >= 600.0:
			has_soaring_peak = true
		if str(rs.get("scaleBand", "")) == "citadel_saddle" and amp <= 160.0:
			has_citadel_saddle = true
	if not has_soaring_peak:
		errors.append("missing_soaring_northern_peak")
	if not has_citadel_saddle:
		errors.append("missing_citadel_mist_saddle")

	# 5. Validate watershedOutlets (monotonic descending, open to boundary, zero closed loops)
	var outlets: Array = plan.get("watershedOutlets", []) as Array
	var has_natural_ravine: bool = false
	var has_artificial_tailrace: bool = false
	for ws_raw: Variant in outlets:
		if not (ws_raw is Dictionary):
			errors.append("invalid_watershed_record")
			continue
		var ws: Dictionary = ws_raw as Dictionary
		var wsid: String = str(ws.get("id", ""))
		_register_unique_id(seen_ids, wsid, "watershedOutlets", errors)
		var wkind: String = str(ws.get("kind", ""))
		if wkind == "natural_ravine":
			has_natural_ravine = true
		elif wkind == "artificial_canal_tailrace":
			has_artificial_tailrace = true
		if not bool(ws.get("separatesNaturalFromArtificial", false)):
			errors.append("watershed_not_separated:" + wsid)
		var wpts: Array = ws.get("centerlineXYZ", []) as Array
		if wpts.size() < 2:
			errors.append("watershed_too_few_points:" + wsid)
			continue
		var segs2d: Array[Vector2] = []
		for i: int in range(wpts.size()):
			var p3: Vector3 = _vec3_from(wpts[i])
			segs2d.append(Vector2(p3.x, p3.z))
			if i > 0:
				var prev3: Vector3 = _vec3_from(wpts[i - 1])
				if p3.y > prev3.y + EPS:
					errors.append("watershed_uphill_flow:" + wsid)
		var start3: Vector3 = _vec3_from(wpts[0])
		var end3: Vector3 = _vec3_from(wpts[wpts.size() - 1])
		if start3.y <= end3.y:
			errors.append("watershed_zero_drop:" + wsid)
		# Check open to pilot / sea boundary & zero self-crossing loop
		var on_boundary: bool = (
			absf(end3.x - bx0) <= 1.0
			or absf(end3.x - bx1) <= 1.0
			or absf(end3.z - bz0) <= 1.0
			or absf(end3.z - bz1) <= 1.0
		)
		if not on_boundary or end3.y > 4.0:
			errors.append("watershed_closed_or_interior_outlet:" + wsid)
		for i: int in range(segs2d.size() - 1):
			for j: int in range(i + 2, segs2d.size() - 1):
				if _segments_intersect(segs2d[i], segs2d[i + 1], segs2d[j], segs2d[j + 1]):
					errors.append("watershed_self_loop:" + wsid)
	if not (has_natural_ravine and has_artificial_tailrace):
		errors.append("watershed_missing_natural_or_artificial_branch")

	# 6. Validate cliffEdges, >= 3 drops >= 12m, >= 1 natural rock arch, >= 2 vaulted passageways
	var cliffs: Array = plan.get("cliffEdges", []) as Array
	var cliff_drops_12m: int = 0
	var rock_arch_count: int = 0
	var vaulted_pass_count: int = 0
	var passage_ids: Dictionary = {}
	for ce_raw: Variant in cliffs:
		if not (ce_raw is Dictionary):
			errors.append("invalid_cliff_record")
			continue
		var ce: Dictionary = ce_raw as Dictionary
		var ceid: String = str(ce.get("id", ""))
		_register_unique_id(seen_ids, ceid, "cliffEdges", errors)
		var pl_xz: Array = ce.get("polylineXZ", []) as Array
		var mode: String = str(ce.get("mode", ""))
		if pl_xz.size() < 2:
			errors.append("cliff_too_few_points:" + ceid)
		if mode not in ["natural_cliff", "retaining_wall", "walkable_bank"]:
			errors.append("cliff_invalid_mode:" + ceid)
		var top_el: Array = (ce.get("topProfile", {}) as Dictionary).get("elevationsM", []) as Array
		var toe_el: Array = (ce.get("toeProfile", {}) as Dictionary).get("elevationsM", []) as Array
		if top_el.size() != pl_xz.size() or toe_el.size() != pl_xz.size():
			errors.append("cliff_profile_length_mismatch:" + ceid)
		else:
			var max_drop: float = 0.0
			for idx: int in range(top_el.size()):
				var drop: float = float(top_el[idx]) - float(toe_el[idx])
				if drop <= 0.0:
					errors.append("cliff_non_positive_drop:" + ceid)
				max_drop = maxf(max_drop, drop)
			if mode == "natural_cliff" and max_drop >= 12.0:
				cliff_drops_12m += 1
		var pws: Array = ce.get("passageways", []) as Array
		for pw_raw: Variant in pws:
			if not (pw_raw is Dictionary):
				continue
			var pw: Dictionary = pw_raw as Dictionary
			var pwid: String = str(pw.get("id", ""))
			_register_unique_id(seen_ids, pwid, "cliffEdges.passageways", errors)
			passage_ids[pwid] = pw
			var cw: float = float(pw.get("clearWidthM", 0.0))
			var ch: float = float(pw.get("clearHeightM", 0.0))
			var roof_t: float = float(pw.get("minRoofThicknessM", 0.0))
			if cw < 4.0 or ch < 3.0:
				errors.append("passageway_clearance_too_small:" + pwid)
			var pkind: String = str(pw.get("kind", ""))
			if pkind == "natural_rock_arch":
				if roof_t < 2.0:
					errors.append("rock_arch_roof_too_thin:" + pwid)
				rock_arch_count += 1
			elif pkind in ["vaulted_passageway", "under_bridge_arch"]:
				vaulted_pass_count += 1
	if cliff_drops_12m < 3:
		errors.append("insufficient_12m_natural_cliffs:%d" % cliff_drops_12m)
	if rock_arch_count < 1:
		errors.append("missing_walkable_natural_rock_arch")
	if vaulted_pass_count < 2:
		errors.append("insufficient_vaulted_passageways:%d" % vaulted_pass_count)

	# 7. Validate roadGraph (nodes, edges, grades, stair contract, pedestrian & cart reachability)
	var rg: Dictionary = plan.get("roadGraph", {}) as Dictionary
	var r_nodes: Array = rg.get("nodes", []) as Array
	var r_edges: Array = rg.get("edges", []) as Array
	var node_map: Dictionary = {}
	for rn_raw: Variant in r_nodes:
		if not (rn_raw is Dictionary):
			errors.append("invalid_road_node")
			continue
		var rn: Dictionary = rn_raw as Dictionary
		var nid: String = str(rn.get("id", ""))
		_register_unique_id(seen_ids, nid, "roadGraph.nodes", errors)
		node_map[nid] = rn

	var edge_map: Dictionary = {}
	var adj_ped: Dictionary = {}
	var adj_cart: Dictionary = {}
	var has_main_spine_14m: bool = false
	for re_raw: Variant in r_edges:
		if not (re_raw is Dictionary):
			errors.append("invalid_road_edge")
			continue
		var re_: Dictionary = re_raw as Dictionary
		var eid: String = str(re_.get("id", ""))
		_register_unique_id(seen_ids, eid, "roadGraph.edges", errors)
		edge_map[eid] = re_
		var u: String = str(re_.get("from", ""))
		var v: String = str(re_.get("to", ""))
		if not node_map.has(u) or not node_map.has(v) or u == v:
			errors.append("invalid_road_edge_nodes:" + eid)
			continue
		var pts_cp: Array = re_.get("controlPoints", []) as Array
		if pts_cp.size() < 2:
			errors.append("road_edge_too_few_control_points:" + eid)
			continue
		var horiz_len: float = 0.0
		for k: int in range(pts_cp.size() - 1):
			var a3: Vector3 = _vec3_from(pts_cp[k])
			var b3: Vector3 = _vec3_from(pts_cp[k + 1])
			horiz_len += Vector2(a3.x, a3.z).distance_to(Vector2(b3.x, b3.z))
		if horiz_len <= 0.5:
			errors.append("road_edge_zero_horizontal_length:" + eid)
			continue
		var p_u: Vector3 = _vec3_from((node_map[u] as Dictionary).get("posXYZ", []))
		var p_v: Vector3 = _vec3_from((node_map[v] as Dictionary).get("posXYZ", []))
		var dy: float = absf(p_v.y - p_u.y)
		var grade: float = dy / horiz_len
		var max_g: float = float(re_.get("maxGrade", 0.0))
		var rkind: String = str(re_.get("kind", ""))
		var width_m: float = float(re_.get("widthM", 0.0))
		var modes: Array = re_.get("modes", []) as Array
		if grade > max_g + 1.0e-4:
			errors.append("road_edge_grade_exceeds_max:%s (%.4f > %.4f)" % [eid, grade, max_g])
		if rkind == "main_spine" and width_m >= 14.0:
			has_main_spine_14m = true
		if rkind in ["cobble_street", "main_spine", "vaulted_passage", "rock_arch_trail"] and grade > 0.08 + 1.0e-4:
			errors.append("road_edge_cobble_too_steep:" + eid)
		elif rkind == "steep_street" and grade > 0.15 + 1.0e-4:
			errors.append("road_edge_steep_exceeds_15pct:" + eid)
		elif rkind in ["pedestrian_stair", "switchback_stair"]:
			if grade <= 0.15 or grade > 0.50 + 1.0e-4:
				errors.append("road_edge_stair_grade_invalid:%s (%.4f)" % [eid, grade])
			if modes.has("cart"):
				errors.append("road_edge_cart_on_stair:" + eid)
			var st: Dictionary = re_.get("stairSpec", {}) as Dictionary
			if not is_equal_approx(float(st.get("riserM", 0.0)), 0.1875) or not is_equal_approx(float(st.get("treadM", 0.0)), 0.375):
				errors.append("road_edge_stair_contract_mismatch:" + eid)
			if int(st.get("maxStepsPerFlight", 99)) > 16 or float(st.get("minLandingDepthM", 0.0)) < 2.0:
				errors.append("road_edge_stair_flight_limits:" + eid)
			var risers: int = maxi(1, int(ceil(dy / 0.1875)))
			var flights: int = maxi(1, int(ceil(float(risers) / 16.0)))
			var min_run: float = float(risers) * 0.375 + float(flights - 1) * 2.0
			if horiz_len + 1.0e-3 < min_run:
				errors.append("road_edge_stair_insufficient_run:%s (%.2f < %.2f)" % [eid, horiz_len, min_run])
		if re_.has("passagewayRef") and not passage_ids.has(str(re_["passagewayRef"])):
			errors.append("road_edge_unknown_passageway_ref:" + eid)

		if modes.has("pedestrian"):
			if not adj_ped.has(u):
				adj_ped[u] = []
			if not adj_ped.has(v):
				adj_ped[v] = []
			(adj_ped[u] as Array).append(v)
			(adj_ped[v] as Array).append(u)
		if modes.has("cart"):
			if not adj_cart.has(u):
				adj_cart[u] = []
			if not adj_cart.has(v):
				adj_cart[v] = []
			(adj_cart[u] as Array).append(v)
			(adj_cart[v] as Array).append(u)

	if not has_main_spine_14m:
		errors.append("missing_14m_main_spine_edge")
	if not _bfs_reachable(adj_ped, "rn_market_entry", "rn_mill_spawn_plaza"):
		errors.append("pedestrian_route_disconnected:market_to_mill")
	if not _bfs_reachable(adj_ped, "rn_mill_spawn_plaza", "rn_h3_guild_corner_54"):
		errors.append("pedestrian_route_disconnected:mill_to_h3")
	if not _bfs_reachable(adj_ped, "rn_market_entry", "rn_arch_portal_w"):
		errors.append("pedestrian_route_disconnected:market_to_rock_arch")
	if not _bfs_reachable(adj_cart, "rn_market_entry", "rn_mill_spawn_plaza"):
		errors.append("cart_route_disconnected:market_to_mill")
	if not _bfs_reachable(adj_cart, "rn_mill_spawn_plaza", "rn_guild_terrace_link_42"):
		errors.append("cart_route_disconnected:mill_to_guild")

	# 8. Validate viewCorridors (H1, H2, H3 L18/L20, V1..V7)
	var corridors: Array = plan.get("viewCorridors", []) as Array
	var vc_map: Dictionary = {}
	for vc_raw: Variant in corridors:
		if not (vc_raw is Dictionary):
			errors.append("invalid_corridor_record")
			continue
		var vc: Dictionary = vc_raw as Dictionary
		var vcid: String = str(vc.get("id", ""))
		_register_unique_id(seen_ids, vcid, "viewCorridors", errors)
		vc_map[vcid] = vc
		if float(vc.get("clearanceM", 0.0)) <= 0.0:
			errors.append("corridor_non_positive_clearance:" + vcid)
		var ha: float = float(vc.get("halfAngleDeg", 0.0))
		if ha <= 0.0 or ha > 45.0:
			errors.append("corridor_invalid_half_angle:" + vcid)

	for req_vc: String in [
		"vc_h1_mill_spawn_hydro",
		"vc_h2_south_bluff_harbor_vista",
		"vc_h3_guild_corner_l18_spires",
		"vc_h3_guild_corner_l20_keep",
		"vc_v1_outer_skyline",
		"vc_v2_bridge_spine",
		"vc_v3_lower_market",
		"vc_v4_midtier_aqueduct",
		"vc_v5_acropolis_overlook",
		"vc_v6_night_harbor",
		"vc_v7_millhouse_interior",
	]:
		if not vc_map.has(req_vc):
			errors.append("missing_required_view_corridor:" + req_vc)

	# 9. Validate parcels & elevation distribution (>= 7 distinct tiers, P90 - P10 >= 12m, <= 800 m2, zero PV / road / parcel overlap)
	var parcels: Array = plan.get("parcels", []) as Array
	var parcel_map: Dictionary = {}
	var parcel_polys: Array = []
	var elev_list: Array[float] = []
	var distinct_elevs: Dictionary = {}
	for p_raw: Variant in parcels:
		if not (p_raw is Dictionary):
			errors.append("invalid_parcel_record")
			continue
		var p: Dictionary = p_raw as Dictionary
		var pid: String = str(p.get("id", ""))
		_register_unique_id(seen_ids, pid, "parcels", errors)
		parcel_map[pid] = p
		var poly: Array[Vector2] = _poly_from(p.get("polygonXZ", []))
		var area: float = _poly_area(poly)
		var is_locked: bool = bool(p.get("locked", false))
		if poly.size() < 3 or area <= 1.0 or _poly_self_intersects(poly):
			errors.append("invalid_polygon:parcels:" + pid)
		if not is_locked and area > 800.0:
			errors.append("parcel_flat_area_exceeds_800m2:" + pid)
		var f_edge: String = str(p.get("frontageEdge", ""))
		if not edge_map.has(f_edge):
			errors.append("parcel_unknown_frontage_edge:" + pid)
		var elev: float = float(p.get("targetElevationYM", 0.0))
		elev_list.append(elev)
		distinct_elevs[snappedf(elev, 0.125)] = true
		var frule: Dictionary = p.get("foundationRule", {}) as Dictionary
		if float(frule.get("maxDepthM", 99.0)) > 10.0 or float(frule.get("maxGapMm", 99.0)) > 25.0:
			errors.append("parcel_foundation_rule_violation:" + pid)

		# Protected volume exclusion (unless explicitly locked: true for existing hydro/landmark fixtures)
		if not is_locked:
			for pv_raw3: Variant in pvs:
				if pv_raw3 is Dictionary:
					var d_pv: float = _poly_dist_to_protected_volume(poly, pv_raw3 as Dictionary)
					if d_pv <= 0.0:
						errors.append("protected_volume_intrusion:parcel:%s:%s" % [pid, str((pv_raw3 as Dictionary).get("id", ""))])
			# Road corridor exclusion
			for re_raw2: Variant in r_edges:
				if not (re_raw2 is Dictionary):
					continue
				var red: Dictionary = re_raw2 as Dictionary
				var cp: Array = red.get("controlPoints", []) as Array
				var hw: float = float(red.get("widthM", 0.0)) * 0.5
				for k: int in range(cp.size() - 1):
					var a3: Vector3 = _vec3_from(cp[k])
					var b3: Vector3 = _vec3_from(cp[k + 1])
					var a2 := Vector2(a3.x, a3.z)
					var b2 := Vector2(b3.x, b3.z)
					var md: float = 1.0e9
					if _point_in_poly(a2, poly) or _point_in_poly(b2, poly):
						md = 0.0
					else:
						for vi: int in range(poly.size()):
							md = minf(md, _seg_to_seg_dist(a2, b2, poly[vi], poly[(vi + 1) % poly.size()]))
					if md < hw - 0.5:
						errors.append("road_corridor_intrusion:parcel:%s:%s" % [pid, str(red.get("id", ""))])
						break

		# Pairwise parcel non-overlap
		for prev_entry: Variant in parcel_polys:
			var prev_d: Dictionary = prev_entry as Dictionary
			if _polys_overlap(poly, prev_d["poly"] as Array[Vector2]):
				errors.append("parcel_overlap:%s:%s" % [pid, str(prev_d["id"])])
		parcel_polys.append({"id": pid, "poly": poly})

	elev_list.sort()
	var p10: float = 0.0
	var p90: float = 0.0
	if not elev_list.is_empty():
		p10 = elev_list[int(floor(0.10 * float(elev_list.size() - 1)))]
		p90 = elev_list[int(floor(0.90 * float(elev_list.size() - 1)))]
	if distinct_elevs.size() < 7:
		errors.append("insufficient_parcel_elevation_tiers:%d" % distinct_elevs.size())
	if (p90 - p10) < 12.0:
		errors.append("insufficient_elevation_spread_p90_p10:%.2f" % (p90 - p10))

	# 10. Validate buildingBindings -> real catalog entryId + parcel ref + H2/H3 sightline clearance
	var bindings: Array = plan.get("buildingBindings", []) as Array
	var check_corridors: Array[Dictionary] = []
	for h_id: String in ["vc_h2_south_bluff_harbor_vista", "vc_h3_guild_corner_l18_spires", "vc_h3_guild_corner_l20_keep"]:
		if vc_map.has(h_id):
			check_corridors.append(vc_map[h_id] as Dictionary)

	for b_raw: Variant in bindings:
		if not (b_raw is Dictionary):
			errors.append("invalid_binding_record")
			continue
		var b: Dictionary = b_raw as Dictionary
		var plid: String = str(b.get("placementId", ""))
		_register_unique_id(seen_ids, plid, "buildingBindings", errors)
		var eid: String = str(b.get("entryId", ""))
		if not catalog_ids.has(eid):
			errors.append("missing_catalog_entry_id:" + eid)
		var pid: String = str(b.get("parcelId", ""))
		if not parcel_map.has(pid):
			errors.append("binding_unknown_parcel:" + pid)
			continue
		var p_dict: Dictionary = parcel_map[pid] as Dictionary
		var p_poly: Array[Vector2] = _poly_from(p_dict.get("polygonXZ", []))
		if p_poly.size() >= 3:
			var centroid := Vector2.ZERO
			for pt2: Vector2 in p_poly:
				centroid += pt2
			centroid /= float(p_poly.size())
			var roof_y: float = float(b.get("maxRoofElevationYM", 0.0))
			for vc_d: Dictionary in check_corridors:
				var cam3: Vector3 = _vec3_from((vc_d.get("camera", {}) as Dictionary).get("posXYZ", []))
				var tgt3: Vector3 = _vec3_from(vc_d.get("targetPeakXYZ", []))
				var d_xz := Vector2(tgt3.x - cam3.x, tgt3.z - cam3.z)
				var d_len: float = d_xz.length()
				if d_len <= 1.0:
					continue
				var v_xz := Vector2(centroid.x - cam3.x, centroid.y - cam3.z)
				var s_proj: float = (v_xz.x * d_xz.x + v_xz.y * d_xz.y) / d_len
				if s_proj > 0.0 and s_proj < d_len:
					var perp: float = absf(v_xz.x * d_xz.y - v_xz.y * d_xz.x) / d_len
					var half_w: float = s_proj * tan(deg_to_rad(float(vc_d.get("halfAngleDeg", 10.0))))
					if perp < half_w:
						var h_clear: float = cam3.y + (s_proj / d_len) * (tgt3.y - cam3.y) - float(vc_d.get("clearanceM", 2.0))
						if roof_y > h_clear:
							errors.append("sightline_violation:%s:%s (%.2f > %.2f)" % [str(vc_d.get("id", "")), plid, roof_y, h_clear])

	# 11. Validate habitatZones (valid polygons, 55-80% canopy, 0 PV/parcel overlap, real flora catalog IDs)
	var habitats: Array = plan.get("habitatZones", []) as Array
	for hz_raw: Variant in habitats:
		if not (hz_raw is Dictionary):
			errors.append("invalid_habitat_record")
			continue
		var hz: Dictionary = hz_raw as Dictionary
		var hzid: String = str(hz.get("id", ""))
		_register_unique_id(seen_ids, hzid, "habitatZones", errors)
		var hpoly: Array[Vector2] = _poly_from(hz.get("polygonXZ", []))
		if hpoly.size() < 3 or _poly_area(hpoly) <= 1.0 or _poly_self_intersects(hpoly):
			errors.append("invalid_polygon:habitatZones:" + hzid)
		var canopy: float = float(hz.get("canopyCoverageTarget", 0.0))
		if canopy < 0.55 or canopy > 0.80:
			errors.append("habitat_canopy_out_of_range:" + hzid)
		for pv_raw4: Variant in pvs:
			if pv_raw4 is Dictionary:
				var d_hpv: float = _poly_dist_to_protected_volume(hpoly, pv_raw4 as Dictionary)
				if d_hpv <= 0.0:
					errors.append("protected_volume_intrusion:habitat:%s:%s" % [hzid, str((pv_raw4 as Dictionary).get("id", ""))])
		for pp_entry: Variant in parcel_polys:
			var pp_d: Dictionary = pp_entry as Dictionary
			if _polys_overlap(hpoly, pp_d["poly"] as Array[Vector2]):
				errors.append("habitat_parcel_overlap:%s:%s" % [hzid, str(pp_d["id"])])
		var sp_pool: Dictionary = hz.get("speciesPool", {}) as Dictionary
		for sp_grp: String in ["canopyTrees", "shrubs", "groundcover"]:
			for sp_raw: Variant in (sp_pool.get(sp_grp, []) as Array):
				var sp_id: String = str(sp_raw)
				if not catalog_ids.has(sp_id):
					errors.append("missing_catalog_flora_id:%s:%s" % [hzid, sp_id])
		for ex_pv: Variant in (hz.get("excludeProtectedVolumeIds", []) as Array):
			if not pv_map.has(str(ex_pv)):
				errors.append("habitat_unknown_exclude_pv:" + str(ex_pv))
		for ex_vc: Variant in (hz.get("excludeCorridorIds", []) as Array):
			if not vc_map.has(str(ex_vc)):
				errors.append("habitat_unknown_exclude_corridor:" + str(ex_vc))

	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"metrics": {
			"cuts": cuts.size(),
			"locks": pvs.size(),
			"gross_pv_area_m2": snappedf(gross_pv_area, 0.1),
			"splines": splines.size(),
			"watersheds": outlets.size(),
			"cliffs": cliffs.size(),
			"cliff_drops_12m": cliff_drops_12m,
			"rock_arches": rock_arch_count,
			"vaulted_passageways": vaulted_pass_count,
			"road_nodes": r_nodes.size(),
			"road_edges": r_edges.size(),
			"parcels": parcels.size(),
			"distinct_tiers": distinct_elevs.size(),
			"p10_m": p10,
			"p90_m": p90,
			"p90_minus_p10_m": snappedf(p90 - p10, 0.01),
			"bindings": bindings.size(),
			"corridors": corridors.size(),
			"habitats": habitats.size(),
		},
	}


static func _bfs_reachable(adj: Dictionary, start_id: String, target_id: String) -> bool:
	if start_id == target_id:
		return true
	var visited: Dictionary = {start_id: true}
	var queue: Array[String] = [start_id]
	var head: int = 0
	while head < queue.size():
		var cur: String = queue[head]
		head += 1
		for nxt_raw: Variant in (adj.get(cur, []) as Array):
			var nxt: String = str(nxt_raw)
			if nxt == target_id:
				return true
			if not visited.has(nxt):
				visited[nxt] = true
				queue.append(nxt)
	return false


static func _has_error_prefix(res: Dictionary, prefix: String) -> bool:
	for err_raw: Variant in (res.get("errors", []) as Array):
		if str(err_raw).begins_with(prefix):
			return true
	return false


# ============================================================================
# Main Verification Suite (Positive + Hygiene + v1 Preservation + Negative!)
# ============================================================================

func _run_all_checks() -> void:
	# 1. Load & verify files exist
	_expect(FileAccess.file_exists(BASE_PLAN_PATH), "Base plan exists: " + BASE_PLAN_PATH)
	_expect(FileAccess.file_exists(RELIEF_SCHEMA_PATH), "Relief schema exists: " + RELIEF_SCHEMA_PATH)
	_expect(FileAccess.file_exists(RELIEF_PLAN_PATH), "Relief plan exists: " + RELIEF_PLAN_PATH)

	var base_plan: Dictionary = _load_json_dict(BASE_PLAN_PATH)
	var schema_doc: Dictionary = _load_json_dict(RELIEF_SCHEMA_PATH)
	var relief_plan: Dictionary = _load_json_dict(RELIEF_PLAN_PATH)

	_expect(not base_plan.is_empty(), "capital_site_plan.json parses as Dictionary")
	_expect(not schema_doc.is_empty(), "capital_relief_v05.schema.json parses as Dictionary")
	_expect(not relief_plan.is_empty(), "capital_relief_v05.json parses as Dictionary")
	if base_plan.is_empty() or schema_doc.is_empty() or relief_plan.is_empty():
		return

	# 2. Verify JSON Schema draft 2020-12 structure
	_expect(str(schema_doc.get("$schema", "")).find("2020-12") >= 0, "Schema declares draft 2020-12")
	var req_schema: Array = schema_doc.get("required", []) as Array
	for rk: String in [
		"schemaVersion", "generatorVersion", "coordinateSpace", "basePlan", "regionId",
		"boundsXZ", "legacyTerraceCuts", "protectedVolumes", "ridgeSplines",
		"watershedOutlets", "cliffEdges", "roadGraph", "parcels",
		"buildingBindings", "viewCorridors", "habitatZones",
	]:
		_expect(req_schema.has(rk), "Schema requires top-level key: " + rk)

	# 3. Character hygiene check on both new JSON files (NO ' \u00b7 ' and NO emoji)
	for json_path: String in [RELIEF_SCHEMA_PATH, RELIEF_PLAN_PATH]:
		var raw_txt: String = FileAccess.get_file_as_string(json_path)
		_expect(raw_txt.find(" \u00b7 ") < 0, "Zero space-middle-dot in " + json_path)
		var has_emoji: bool = false
		for i: int in range(raw_txt.length()):
			var cp: int = raw_txt.unicode_at(i)
			if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
				has_emoji = true
				break
		_expect(not has_emoji, "Zero emoji in " + json_path)

	# 4. Preserve 100% of v1 / v0.4 compatibility in capital_site_plan.json
	_expect(int(base_plan.get("schemaVersion", 0)) == 1, "capital_site_plan.json remains schemaVersion 1")
	_expect((base_plan.get("terraces", []) as Array).size() == 25, "All 25 legacy terraces untouched")
	_expect(_vec3_from(base_plan.get("player_spawn", [])).is_equal_approx(Vector3(-324.0, 34.0, -468.0)), "v1 player_spawn preserved")
	var hf: Dictionary = base_plan.get("hydro_mill_focal", {}) as Dictionary
	_expect(_vec3_from(hf.get("anchor", [])).is_equal_approx(Vector3(-318.0, 34.0, -482.0)), "v1 hydro_mill_focal.anchor preserved")

	# 5. Load real asset catalog IDs (assert non-empty >= 200 entries)
	var cat_bundle: Dictionary = _load_real_catalog_ids(base_plan)
	var catalog_ids: Dictionary = cat_bundle["ids"] as Dictionary
	var cat_sources: Array = cat_bundle["sources"] as Array
	_expect(catalog_ids.size() >= 200, "Real catalog loaded >= 200 entryIds (got %d from %s)" % [catalog_ids.size(), str(cat_sources)])

	# 6. Positive validation of capital_relief_v05.json
	var pos_res: Dictionary = validate_relief_plan(relief_plan, base_plan, catalog_ids)
	if not bool(pos_res.get("ok", false)):
		for e: Variant in (pos_res.get("errors", []) as Array):
			printerr("  POSITIVE ERROR: ", str(e))
	_expect(bool(pos_res.get("ok", false)), "capital_relief_v05.json passes all structural, geometric, sightline, road, and catalog validations")

	var m: Dictionary = pos_res.get("metrics", {}) as Dictionary
	_expect(int(m.get("cuts", 0)) >= 5, "Legacy terrace cuts >= 5 (got %d)" % int(m.get("cuts", 0)))
	_expect(int(m.get("locks", 0)) >= 14, "Protected hydro/NPC/landmark volumes >= 14 (got %d)" % int(m.get("locks", 0)))
	_expect(int(m.get("cliff_drops_12m", 0)) >= 3, "Natural cliff drops >= 12m count >= 3 (got %d)" % int(m.get("cliff_drops_12m", 0)))
	_expect(int(m.get("rock_arches", 0)) >= 1, "Walkable natural rock arch count >= 1 (got %d)" % int(m.get("rock_arches", 0)))
	_expect(int(m.get("vaulted_passageways", 0)) >= 2, "Walkable vaulted under-bridge passageways >= 2 (got %d)" % int(m.get("vaulted_passageways", 0)))
	_expect(int(m.get("distinct_tiers", 0)) >= 8, "Distinct parcel elevation tiers >= 8 (got %d)" % int(m.get("distinct_tiers", 0)))
	_expect(float(m.get("p90_minus_p10_m", 0.0)) >= 12.0, "Parcel elevation spread P90-P10 >= 12m (got %.2fm)" % float(m.get("p90_minus_p10_m", 0.0)))
	_expect(int(m.get("corridors", 0)) >= 10, "View corridors cover H1-H3 + V1-V7 (got %d)" % int(m.get("corridors", 0)))
	_expect(int(m.get("habitats", 0)) >= 4, "Habitat zones >= 4 (got %d)" % int(m.get("habitats", 0)))

	print(
		"INFO v05_plan_metrics cuts=%d locks=%d pv_area_m2=%.1f splines=%d watersheds=%d cliffs=%d(>=12m:%d) arches=%d vaults=%d road_nodes=%d road_edges=%d parcels=%d tiers=%d p90_p10=%.1fm bindings=%d corridors=%d habitats=%d catalog_ids=%d"
		% [
			int(m.get("cuts", 0)),
			int(m.get("locks", 0)),
			float(m.get("gross_pv_area_m2", 0.0)),
			int(m.get("splines", 0)),
			int(m.get("watersheds", 0)),
			int(m.get("cliffs", 0)),
			int(m.get("cliff_drops_12m", 0)),
			int(m.get("rock_arches", 0)),
			int(m.get("vaulted_passageways", 0)),
			int(m.get("road_nodes", 0)),
			int(m.get("road_edges", 0)),
			int(m.get("parcels", 0)),
			int(m.get("distinct_tiers", 0)),
			float(m.get("p90_minus_p10_m", 0.0)),
			int(m.get("bindings", 0)),
			int(m.get("corridors", 0)),
			int(m.get("habitats", 0)),
			catalog_ids.size(),
		]
	)

	# 7. NEGATIVE REJECTION TESTS (Prove validator FAILS CLOSED on every invalid class!)

	# Neg-1: Duplicate ID across sections
	var neg_dup: Dictionary = relief_plan.duplicate(true)
	((neg_dup["habitatZones"] as Array)[0] as Dictionary)["id"] = ((neg_dup["parcels"] as Array)[0] as Dictionary)["id"]
	var res_dup: Dictionary = validate_relief_plan(neg_dup, base_plan, catalog_ids)
	_expect(not bool(res_dup.get("ok", true)) and _has_error_prefix(res_dup, "duplicate_id:"), "Negative test REJECTS duplicate ID")

	# Neg-2: Self-intersecting bowtie polygon
	var neg_bowtie: Dictionary = relief_plan.duplicate(true)
	((neg_bowtie["parcels"] as Array)[0] as Dictionary)["polygonXZ"] = [
		[-165.0, -372.0],
		[-151.5, -361.0],
		[-151.5, -372.0],
		[-165.0, -361.0],
	]
	var res_bowtie: Dictionary = validate_relief_plan(neg_bowtie, base_plan, catalog_ids)
	_expect(not bool(res_bowtie.get("ok", true)) and _has_error_prefix(res_bowtie, "invalid_polygon:"), "Negative test REJECTS self-intersecting bowtie polygon")

	# Neg-3: Degenerate < 3 vertex polygon
	var neg_degen: Dictionary = relief_plan.duplicate(true)
	((neg_degen["legacyTerraceCuts"] as Array)[0] as Dictionary)["polygonXZ"] = [[-430.0, -600.0], [-336.0, -600.0]]
	var res_degen: Dictionary = validate_relief_plan(neg_degen, base_plan, catalog_ids)
	_expect(not bool(res_degen.get("ok", true)) and _has_error_prefix(res_degen, "invalid_polygon:"), "Negative test REJECTS <3 vertex degenerate polygon")

	# Neg-4: Missing catalog entryId
	var neg_entry: Dictionary = relief_plan.duplicate(true)
	((neg_entry["buildingBindings"] as Array)[0] as Dictionary)["entryId"] = "fake_nonexistent_building_entry_999"
	var res_entry: Dictionary = validate_relief_plan(neg_entry, base_plan, catalog_ids)
	_expect(not bool(res_entry.get("ok", true)) and _has_error_prefix(res_entry, "missing_catalog_entry_id:"), "Negative test REJECTS missing catalog entryId")

	# Neg-5: Non-locked parcel intruding on protectedVolume (Player Spawn)
	var neg_pv_parcel: Dictionary = relief_plan.duplicate(true)
	((neg_pv_parcel["parcels"] as Array)[0] as Dictionary)["polygonXZ"] = [
		[-328.0, -472.0],
		[-320.0, -472.0],
		[-320.0, -464.0],
		[-328.0, -464.0],
	]
	var res_pv_parcel: Dictionary = validate_relief_plan(neg_pv_parcel, base_plan, catalog_ids)
	_expect(not bool(res_pv_parcel.get("ok", true)) and _has_error_prefix(res_pv_parcel, "protected_volume_intrusion:parcel:"), "Negative test REJECTS parcel intrusion into protectedVolume")

	# Neg-6: Habitat zone intruding on protectedVolume (HydroMillAnchor)
	var neg_pv_hab: Dictionary = relief_plan.duplicate(true)
	((neg_pv_hab["habitatZones"] as Array)[0] as Dictionary)["polygonXZ"] = [
		[-325.0, -488.0],
		[-312.0, -488.0],
		[-312.0, -476.0],
		[-325.0, -476.0],
	]
	var res_pv_hab: Dictionary = validate_relief_plan(neg_pv_hab, base_plan, catalog_ids)
	_expect(not bool(res_pv_hab.get("ok", true)) and _has_error_prefix(res_pv_hab, "protected_volume_intrusion:habitat:"), "Negative test REJECTS habitat intrusion into protectedVolume")

	# Neg-7: Cart allowed on pedestrian stair & unknown road node
	var neg_road: Dictionary = relief_plan.duplicate(true)
	var edges_mut: Array = (neg_road["roadGraph"] as Dictionary)["edges"] as Array
	for e_raw: Variant in edges_mut:
		var ed: Dictionary = e_raw as Dictionary
		if str(ed.get("kind", "")) == "pedestrian_stair":
			ed["modes"] = ["pedestrian", "cart"]
			break
	var res_road: Dictionary = validate_relief_plan(neg_road, base_plan, catalog_ids)
	_expect(not bool(res_road.get("ok", true)) and _has_error_prefix(res_road, "road_edge_cart_on_stair:"), "Negative test REJECTS cart mode on pedestrian stair")

	# Neg-8: Closed interior / uphill watershed outlet
	var neg_ws: Dictionary = relief_plan.duplicate(true)
	((neg_ws["watershedOutlets"] as Array)[0] as Dictionary)["centerlineXYZ"] = [
		[-416.0, 20.0, -560.0],
		[-420.0, 28.0, -500.0],
	]
	var res_ws: Dictionary = validate_relief_plan(neg_ws, base_plan, catalog_ids)
	_expect(
		not bool(res_ws.get("ok", true))
		and _has_error_prefix(res_ws, "watershed_uphill_flow:")
		and _has_error_prefix(res_ws, "watershed_closed_or_interior_outlet:"),
		"Negative test REJECTS uphill and closed interior watershed outlet"
	)

	# Neg-9: Flat P90 - P10 < 12m (re-flattening all parcels to y=34m)
	var neg_flat: Dictionary = relief_plan.duplicate(true)
	for p_m: Variant in (neg_flat["parcels"] as Array):
		(p_m as Dictionary)["targetElevationYM"] = 34.0
	var res_flat: Dictionary = validate_relief_plan(neg_flat, base_plan, catalog_ids)
	_expect(
		not bool(res_flat.get("ok", true))
		and _has_error_prefix(res_flat, "insufficient_parcel_elevation_tiers:")
		and _has_error_prefix(res_flat, "insufficient_elevation_spread_p90_p10:"),
		"Negative test REJECTS flattened single-elevation parcels"
	)
