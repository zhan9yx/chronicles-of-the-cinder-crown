class_name SeedArcadeBuilder
extends RefCounted

## WP-060-P True Vaulted Arcade and Ashlar Stonework Geometry Builder.
##
## Consumes exact Rust `seed_core::relief::retaining::arcade::SolvedArcadeRun` contracts
## (from WP-060-N / WP-060-O / WP-060-S) OR unsolved `ArcadeWallSpec` / long retaining wall
## dictionaries, and builds true 3D vaulted stonework geometry:
## - True radial wedge voussoirs + projecting keystones around every semicircular or pointed arch
##   intrados (6.0-12.0 m spans matching `arcade.rs`),
## - True deep carved recessed inner barrel and groin-ribbed vaults (0.80-1.20 m real physical
##   depth) for blind niches and upper loggia galleries,
## - True hollow full-depth through-openings for passable road gates, stair portals, vaulted
##   passages, bridge arches, and dry drainage culverts (ZERO solid backing triangles or
##   colliders inside any passable clearance volume!),
## - Stepped ashlar base plinths, engaged vertical pilasters, raking stepped counterfort
##   buttresses, corbelled cornices and dressed stringcourses, dry stone drainage scuppers,
##   and carved stone balustrades, crenellated parapets, and corbelled terrace balconies,
## - Natural cliff/outcrop seam preservation (`retaining_contact_y` and rock outcrop exclusions)
##   so retaining masonry stops cleanly at the natural rock boundary without sheathing rock strata,
## - Consistent outward winding, exact unit vertex normals, regional stone color variation
##   aligned with WP-060-G (`regional_palette_v06.json` + `capital_cobble_relief.gdshader`),
##   baked soffit cavity AO in vertex alpha (zero double-AO), and zero orphan node/RID leaks.

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005

const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

const ARCADE_MAX_BLANK_WALL_RUN_M: float = 18.0
const ARCADE_MIN_ARCH_SPAN_M: float = 6.0
const ARCADE_MAX_ARCH_SPAN_M: float = 12.0
const ARCADE_MIN_RECESS_DEPTH_M: float = 0.80
const ARCADE_MAX_RECESS_DEPTH_M: float = 1.20
const ARCADE_MIN_WALL_THICKNESS_M: float = 2.40
const ARCADE_DEFAULT_WALL_THICKNESS_M: float = 3.20
const ARCADE_MIN_BLIND_BACKING_M: float = 1.20
const ARCADE_MIN_PIER_WIDTH_M: float = 0.80
const ARCADE_DEFAULT_PIER_WIDTH_M: float = 1.20
const ARCADE_MAX_PIER_WIDTH_M: float = 1.80
const ARCADE_DEFAULT_HEADROOM_M: float = 4.50
const ARCADE_DEFAULT_THROUGH_CLEARANCE_M: float = 6.00
const ARCADE_DEFAULT_FOOTING_EMBED_M: float = 0.50
const ARCADE_STRINGCOURSE_HEIGHT_M: float = 0.45
const ARCADE_CORNICE_PROJECTION_M: float = 0.55
const ARCADE_BALUSTRADE_HEIGHT_M: float = 1.10
const ARCADE_SCUPPER_INTERVAL_M: float = 9.0
const ASHLAR_COURSE_H_M: float = 0.68
const TRI_AREA2_EPS: float = 1e-6

static var _cached_cobble_shader: Shader = null
static var _cobble_shader_checked: bool = false
static var _arcade_run_cache: Dictionary = {}


class FastMeshAccumulator:
	extends RefCounted

	var verts := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var colors := PackedColorArray()
	var indices := PackedInt32Array()
	var min_y: float = INF
	var degenerate_skipped: int = 0
	var rock_audit_enabled: bool = false
	var rock_max_y: float = -INF

	func add_tri_raw(v0: Vector3, v1: Vector3, v2: Vector3, nrm: Vector3, vcol: Color, uv_tag: Vector2) -> void:
		var b: int = verts.size()
		verts.append(v0)
		verts.append(v1)
		verts.append(v2)
		normals.append(nrm)
		normals.append(nrm)
		normals.append(nrm)
		uvs.append(uv_tag)
		uvs.append(uv_tag)
		uvs.append(uv_tag)
		colors.append(vcol)
		colors.append(vcol)
		colors.append(vcol)
		indices.append(b)
		indices.append(b + 1)
		indices.append(b + 2)

	func add_quad_raw(v0: Vector3, v1: Vector3, v2: Vector3, v3: Vector3, nrm: Vector3, vcol: Color, uv_tag: Vector2) -> void:
		var b: int = verts.size()
		verts.append(v0)
		verts.append(v1)
		verts.append(v2)
		verts.append(v3)
		normals.append(nrm)
		normals.append(nrm)
		normals.append(nrm)
		normals.append(nrm)
		uvs.append(uv_tag)
		uvs.append(uv_tag)
		uvs.append(uv_tag)
		uvs.append(uv_tag)
		colors.append(vcol)
		colors.append(vcol)
		colors.append(vcol)
		colors.append(vcol)
		indices.append(b)
		indices.append(b + 1)
		indices.append(b + 2)
		indices.append(b)
		indices.append(b + 2)
		indices.append(b + 3)

	func emit_planar_quad_unit_n(
		a: Vector3, b: Vector3, c: Vector3, d: Vector3,
		unit_n: Vector3, vcol: Color, uv_tag: Vector2, ctx: Dictionary
	) -> void:
		var ca: Vector3 = c - a
		var geo1: Vector3 = ca.cross(b - a)
		var len1_sq: float = geo1.length_squared()
		var eps_sq: float = TRI_AREA2_EPS * TRI_AREA2_EPS
		if len1_sq > eps_sq:
			var d1: float = geo1.dot(unit_n)
			if (d1 * d1) >= 0.996 * len1_sq:
				var geo2: Vector3 = (d - a).cross(ca)
				var len2_sq: float = geo2.length_squared()
				if len2_sq > eps_sq:
					var d2: float = geo2.dot(unit_n)
					if ((d1 >= 0.0 and d2 >= 0.0) or (d1 < 0.0 and d2 < 0.0)) and (d2 * d2) >= 0.996 * len2_sq:
						var q_min_y: float = minf(minf(a.y, b.y), minf(c.y, d.y))
						if q_min_y < min_y:
							min_y = q_min_y
						if rock_audit_enabled and q_min_y < rock_max_y - 0.015:
							SeedArcadeBuilder._audit_tri_rock_seam(a, b, c, ctx)
							SeedArcadeBuilder._audit_tri_rock_seam(a, c, d, ctx)
						var vb: int = verts.size()
						if d1 >= 0.0:
							verts.append(a); verts.append(b); verts.append(c); verts.append(d)
						else:
							verts.append(a); verts.append(d); verts.append(c); verts.append(b)
						normals.append(unit_n); normals.append(unit_n); normals.append(unit_n); normals.append(unit_n)
						uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
						colors.append(vcol); colors.append(vcol); colors.append(vcol); colors.append(vcol)
						indices.append(vb); indices.append(vb + 1); indices.append(vb + 2)
						indices.append(vb); indices.append(vb + 2); indices.append(vb + 3)
						return
		SeedArcadeBuilder._emit_tri_outward(self, a, b, c, unit_n, vcol, uv_tag, ctx)
		SeedArcadeBuilder._emit_tri_outward(self, a, c, d, unit_n, vcol, uv_tag, ctx)

	func add_box_precomp(
		orig: Vector3, ox: Vector3, oy: Vector3, oz: Vector3,
		ax_x: Vector3, ax_y: Vector3, ax_z: Vector3,
		top_c: Color, bot_c: Color, side_c: Color, side_alt: Color,
		uv_tag: Vector2
	) -> void:
		var box_min_y: float = orig.y - absf(ox.y) - absf(oy.y) - absf(oz.y)
		if box_min_y < min_y:
			min_y = box_min_y
		var mx: Vector3 = orig - ox
		var px: Vector3 = orig + ox
		var mxy0: Vector3 = mx - oy
		var mxy1: Vector3 = mx + oy
		var pxy0: Vector3 = px - oy
		var pxy1: Vector3 = px + oy
		var p000: Vector3 = mxy0 - oz
		var p001: Vector3 = mxy0 + oz
		var p010: Vector3 = mxy1 - oz
		var p011: Vector3 = mxy1 + oz
		var p100: Vector3 = pxy0 - oz
		var p101: Vector3 = pxy0 + oz
		var p110: Vector3 = pxy1 - oz
		var p111: Vector3 = pxy1 + oz
		var b: int = verts.size()
		verts.append(p011); verts.append(p010); verts.append(p110); verts.append(p111)
		verts.append(p000); verts.append(p001); verts.append(p101); verts.append(p100)
		verts.append(p001); verts.append(p011); verts.append(p111); verts.append(p101)
		verts.append(p100); verts.append(p110); verts.append(p010); verts.append(p000)
		verts.append(p101); verts.append(p111); verts.append(p110); verts.append(p100)
		verts.append(p000); verts.append(p010); verts.append(p011); verts.append(p001)
		var neg_y: Vector3 = -ax_y
		var neg_z: Vector3 = -ax_z
		var neg_x: Vector3 = -ax_x
		normals.append(ax_y); normals.append(ax_y); normals.append(ax_y); normals.append(ax_y)
		normals.append(neg_y); normals.append(neg_y); normals.append(neg_y); normals.append(neg_y)
		normals.append(ax_z); normals.append(ax_z); normals.append(ax_z); normals.append(ax_z)
		normals.append(neg_z); normals.append(neg_z); normals.append(neg_z); normals.append(neg_z)
		normals.append(ax_x); normals.append(ax_x); normals.append(ax_x); normals.append(ax_x)
		normals.append(neg_x); normals.append(neg_x); normals.append(neg_x); normals.append(neg_x)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		colors.append(top_c); colors.append(top_c); colors.append(top_c); colors.append(top_c)
		colors.append(bot_c); colors.append(bot_c); colors.append(bot_c); colors.append(bot_c)
		colors.append(side_c); colors.append(side_c); colors.append(side_c); colors.append(side_c)
		colors.append(side_alt); colors.append(side_alt); colors.append(side_alt); colors.append(side_alt)
		colors.append(side_c); colors.append(side_c); colors.append(side_c); colors.append(side_c)
		colors.append(side_alt); colors.append(side_alt); colors.append(side_alt); colors.append(side_alt)
		indices.append(b); indices.append(b + 1); indices.append(b + 2)
		indices.append(b); indices.append(b + 2); indices.append(b + 3)
		var f1: int = b + 4
		indices.append(f1); indices.append(f1 + 1); indices.append(f1 + 2)
		indices.append(f1); indices.append(f1 + 2); indices.append(f1 + 3)
		var f2: int = b + 8
		indices.append(f2); indices.append(f2 + 1); indices.append(f2 + 2)
		indices.append(f2); indices.append(f2 + 2); indices.append(f2 + 3)
		var f3: int = b + 12
		indices.append(f3); indices.append(f3 + 1); indices.append(f3 + 2)
		indices.append(f3); indices.append(f3 + 2); indices.append(f3 + 3)
		var f4: int = b + 16
		indices.append(f4); indices.append(f4 + 1); indices.append(f4 + 2)
		indices.append(f4); indices.append(f4 + 2); indices.append(f4 + 3)
		var f5: int = b + 20
		indices.append(f5); indices.append(f5 + 1); indices.append(f5 + 2)
		indices.append(f5); indices.append(f5 + 2); indices.append(f5 + 3)

	func add_box_fast(
		p000: Vector3, p001: Vector3, p010: Vector3, p011: Vector3,
		p100: Vector3, p101: Vector3, p110: Vector3, p111: Vector3,
		ax_x: Vector3, ax_y: Vector3, ax_z: Vector3,
		top_c: Color, bot_c: Color, side_c: Color, side_alt: Color,
		uv_tag: Vector2
	) -> void:
		var b: int = verts.size()
		# +Y: p011, p010, p110, p111
		verts.append(p011); verts.append(p010); verts.append(p110); verts.append(p111)
		# -Y: p000, p001, p101, p100
		verts.append(p000); verts.append(p001); verts.append(p101); verts.append(p100)
		# +Z: p001, p011, p111, p101
		verts.append(p001); verts.append(p011); verts.append(p111); verts.append(p101)
		# -Z: p100, p110, p010, p000
		verts.append(p100); verts.append(p110); verts.append(p010); verts.append(p000)
		# +X: p101, p111, p110, p100
		verts.append(p101); verts.append(p111); verts.append(p110); verts.append(p100)
		# -X: p000, p010, p011, p001
		verts.append(p000); verts.append(p010); verts.append(p011); verts.append(p001)

		var neg_y: Vector3 = -ax_y
		var neg_z: Vector3 = -ax_z
		var neg_x: Vector3 = -ax_x
		normals.append(ax_y); normals.append(ax_y); normals.append(ax_y); normals.append(ax_y)
		normals.append(neg_y); normals.append(neg_y); normals.append(neg_y); normals.append(neg_y)
		normals.append(ax_z); normals.append(ax_z); normals.append(ax_z); normals.append(ax_z)
		normals.append(neg_z); normals.append(neg_z); normals.append(neg_z); normals.append(neg_z)
		normals.append(ax_x); normals.append(ax_x); normals.append(ax_x); normals.append(ax_x)
		normals.append(neg_x); normals.append(neg_x); normals.append(neg_x); normals.append(neg_x)

		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)
		uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag); uvs.append(uv_tag)

		colors.append(top_c); colors.append(top_c); colors.append(top_c); colors.append(top_c)
		colors.append(bot_c); colors.append(bot_c); colors.append(bot_c); colors.append(bot_c)
		colors.append(side_c); colors.append(side_c); colors.append(side_c); colors.append(side_c)
		colors.append(side_alt); colors.append(side_alt); colors.append(side_alt); colors.append(side_alt)
		colors.append(side_c); colors.append(side_c); colors.append(side_c); colors.append(side_c)
		colors.append(side_alt); colors.append(side_alt); colors.append(side_alt); colors.append(side_alt)

		indices.append(b); indices.append(b + 1); indices.append(b + 2)
		indices.append(b); indices.append(b + 2); indices.append(b + 3)
		var f1: int = b + 4
		indices.append(f1); indices.append(f1 + 1); indices.append(f1 + 2)
		indices.append(f1); indices.append(f1 + 2); indices.append(f1 + 3)
		var f2: int = b + 8
		indices.append(f2); indices.append(f2 + 1); indices.append(f2 + 2)
		indices.append(f2); indices.append(f2 + 2); indices.append(f2 + 3)
		var f3: int = b + 12
		indices.append(f3); indices.append(f3 + 1); indices.append(f3 + 2)
		indices.append(f3); indices.append(f3 + 2); indices.append(f3 + 3)
		var f4: int = b + 16
		indices.append(f4); indices.append(f4 + 1); indices.append(f4 + 2)
		indices.append(f4); indices.append(f4 + 2); indices.append(f4 + 3)
		var f5: int = b + 20
		indices.append(f5); indices.append(f5 + 1); indices.append(f5 + 2)
		indices.append(f5); indices.append(f5 + 2); indices.append(f5 + 3)

	func commit() -> ArrayMesh:
		if verts.size() < 3 or indices.size() < 3:
			return null
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = verts
		arrays[Mesh.ARRAY_NORMAL] = normals
		arrays[Mesh.ARRAY_TEX_UV] = uvs
		arrays[Mesh.ARRAY_COLOR] = colors
		arrays[Mesh.ARRAY_INDEX] = indices
		var mesh := ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		return mesh


static func clear_static_cache() -> void:
	_cached_cobble_shader = null
	_cobble_shader_checked = false
	_arcade_run_cache.clear()


# ============================================================================
# Public Static API
# ============================================================================

## Build a complete multi-part 3D vaulted arcade run subtree, collision shapes,
## verified passable clearance metadata, and geometry diagnostics.
##
## Accepts either:
## - A solved Rust `SolvedArcadeRun` dictionary (from `arcade.rs` / `world_gen_node.rs`), OR
## - An authored `ArcadeWallSpec` dictionary (camelCase or snake_case, e.g. from
##   `capital_composition_v06.json`), which is deterministically solved on demand.
static func _compute_arcade_cache_key(run: Dictionary, preset_idx: int) -> String:
	var h_all: int = run.hash()
	var bays_v: Variant = run.get("bays", null)
	var h_bays: int = (bays_v as Array).hash() if (bays_v is Array) else 0
	var n_bays: int = (bays_v as Array).size() if (bays_v is Array) else 0
	var sol_v: Variant = run.get("solid_backing_segments", null)
	var h_sol: int = (sol_v as Array).hash() if (sol_v is Array) else 0
	var n_sol: int = (sol_v as Array).size() if (sol_v is Array) else 0
	return "%d|%s|%d|%d|%d|%d|%d|%d" % [
		preset_idx,
		str(run.get("id", "")),
		run.size(),
		h_all,
		n_bays,
		h_bays,
		n_sol,
		h_sol,
	]


static func build_arcade_run(run: Dictionary, materials: Dictionary = {}) -> Dictionary:
	if run.is_empty():
		return _empty_build_result()

	var material_palette_hint: String = str(run.get("material_palette", run.get("materialPalette", "aldermere_warm_limestone")))
	var preset_hint: int = _resolve_regional_preset(material_palette_hint, materials)
	var has_callable_contact: bool = (
		run.get("retaining_contact_y", null) is Callable
		or run.get("natural_rock_contact_y", null) is Callable
	)
	var cache_key: String = ""
	if not has_callable_contact:
		cache_key = _compute_arcade_cache_key(run, preset_hint)
		if _arcade_run_cache.has(cache_key):
			return _materialize_arcade_run(_arcade_run_cache[cache_key] as Dictionary, materials)

	var solved: Dictionary = run
	var raw_bays: Variant = run.get("bays", null)
	if not (raw_bays is Array) or (raw_bays as Array).is_empty():
		solved = solve_arcade_run_from_spec(run)
		if solved.is_empty():
			return _empty_build_result()

	var poly: Array[Vector2] = _parse_polyline(solved)
	if poly.size() < 2:
		return _empty_build_result()
	var stations: PackedFloat64Array = _compute_polyline_stations(poly)
	var poly_len: float = float(stations[stations.size() - 1])
	if poly_len < 1.0:
		return _empty_build_result()

	var run_id: String = str(solved.get("id", run.get("id", "arcade_unnamed")))
	var source_wall_id: String = str(solved.get("source_wall_id", run.get("source_wall_id", run_id)))
	var district_id: String = str(solved.get("district_id", run.get("districtId", run.get("district_id", ""))))
	var material_palette: String = str(solved.get("material_palette", run.get("materialPalette", run.get("material_palette", "aldermere_warm_limestone"))))
	var owner_id: int = int(solved.get("owner_id", run.get("owner_id", 0)))
	var outward_sign: float = float(solved.get("outward_normal_sign", run.get("outward_normal_sign", 1.0)))
	if absf(outward_sign) < 1e-4:
		outward_sign = 1.0
	else:
		outward_sign = 1.0 if outward_sign > 0.0 else -1.0

	var wall_thick_m: float = maxf(
		_read_q_or_m(solved, "wall_thickness_q", "wall_thickness_m", ARCADE_DEFAULT_WALL_THICKNESS_M),
		ARCADE_MIN_WALL_THICKNESS_M
	)
	var base_y: float = _read_q_or_m(solved, "base_elevation_q", "base_elevation_m", float(run.get("baseElevationM", 0.0)))
	var top_y: float = _read_q_or_m(solved, "top_elevation_q", "top_elevation_m", float(run.get("topElevationM", base_y + 12.0)))
	if top_y <= base_y + 1.0:
		top_y = base_y + 6.0

	var arch_profile: String = _normalize_arch_profile(
		solved.get("arch_profile", run.get("arch_profile", run.get("archStyle", "semicircular")))
	)
	var preset_idx: int = _resolve_regional_preset(material_palette, materials)
	var palette: Dictionary = _resolve_stone_palette(preset_idx, base_y, top_y, material_palette)
	var zone_mat_id: float = _resolve_zone_mat_id(base_y, top_y, district_id, material_palette)
	var rock_ctx: Dictionary = _build_rock_contact_context(run, solved, poly, stations)
	var has_rock_contact: bool = bool(rock_ctx["has_contact"])

	var st_ashlar := FastMeshAccumulator.new()
	var st_trim := FastMeshAccumulator.new()
	var st_vault := FastMeshAccumulator.new()
	var st_iron := FastMeshAccumulator.new()
	var rock_max_y: float = float(rock_ctx.get("max_contact_y", -INF))
	st_ashlar.rock_audit_enabled = has_rock_contact
	st_trim.rock_audit_enabled = has_rock_contact
	st_vault.rock_audit_enabled = has_rock_contact
	st_iron.rock_audit_enabled = has_rock_contact
	st_ashlar.rock_max_y = rock_max_y
	st_trim.rock_max_y = rock_max_y
	st_vault.rock_max_y = rock_max_y
	st_iron.rock_max_y = rock_max_y

	var build_ctx: Dictionary = {
		"poly": poly,
		"stations": stations,
		"poly_len": poly_len,
		"outward_sign": outward_sign,
		"wall_thick_m": wall_thick_m,
		"base_y": base_y,
		"top_y": top_y,
		"arch_profile": arch_profile,
		"zone_mat_id": zone_mat_id,
		"palette": palette,
		"rock_ctx": rock_ctx,
		"st_ashlar": st_ashlar,
		"st_trim": st_trim,
		"st_vault": st_vault,
		"st_iron": st_iron,
		"collider_specs": [] as Array[Dictionary],
		"passable_openings": [] as Array[Dictionary],
		"voussoir_total_count": 0,
		"keystone_count": 0,
		"passable_backing_clipped": 0,
		"clipped_to_rock_count": 0,
		"rock_seam_violations": 0,
		"contact_y_min": INF,
		"contact_y_max": -INF,
	}

	# 1. Pre-parse all bays and register passable opening clearances first so EVERY
	#    subsequent masonry/collider builder strictly respects passable openings!
	var raw_bays_arr: Array = solved.get("bays", []) as Array
	var parsed_bays: Array[Dictionary] = []
	var passable_slots: Array[Dictionary] = []
	var tier_max_hi: Dictionary = {}

	var raw_tiers: Array = solved.get("tiers", []) as Array if (solved.get("tiers", null) is Array) else []
	for tr_v: Variant in raw_tiers:
		if tr_v is Dictionary:
			var tr_d: Dictionary = tr_v as Dictionary
			var ti: int = int(tr_d.get("tier_index", 0))
			tier_max_hi[ti] = _read_q_or_m(tr_d, "hi_y_q", "hi_y_m", top_y - ARCADE_STRINGCOURSE_HEIGHT_M)

	for bi: int in range(raw_bays_arr.size()):
		var b_raw: Variant = raw_bays_arr[bi]
		if not (b_raw is Dictionary):
			continue
		var bay_norm: Dictionary = _normalize_bay(b_raw as Dictionary, bi, build_ctx, tier_max_hi)
		parsed_bays.append(bay_norm)
		if str(bay_norm["kind"]) == "passable_arch":
			var p_open: Dictionary = _build_passable_opening_record(bay_norm, build_ctx)
			(build_ctx["passable_openings"] as Array[Dictionary]).append(p_open)
			passable_slots.append(p_open)

	build_ctx["passable_slots"] = passable_slots

	# 2. Stepped ashlar base plinths (footing_steps), strictly flush under passable arches
	#    and cleanly stopped at natural rock seams (`retaining_contact_y`).
	var footing_steps: Array = solved.get("footing_steps", []) as Array if (solved.get("footing_steps", null) is Array) else []
	var footing_steps_built: int = _build_footing_steps(footing_steps, build_ctx)

	# 3. Structural solid piers, recessed blind-vault backing walls & spandrel headers
	#    (strictly audited against every passable opening and natural rock seam!).
	var solid_segs: Array = solved.get("solid_backing_segments", []) as Array if (solved.get("solid_backing_segments", null) is Array) else []
	build_ctx["has_solid_backing_segments"] = not solid_segs.is_empty()
	_build_solid_backing_segments(solid_segs, parsed_bays, build_ctx)

	# 4. Monumental vaulted arch bays: true wedge voussoirs, keystones, deep carved
	#    barrel/groin vaults (0.8-1.2 m), hollow passable tunnels, and curved spandrel haunches.
	var monumental_arch_count: int = 0
	var passable_arch_count: int = 0
	var recessed_arch_count: int = 0
	var solid_bay_count: int = 0
	var min_arch_span_m: float = INF
	var max_arch_span_m: float = 0.0
	var min_recess_depth_m: float = INF
	var max_recess_depth_m: float = 0.0

	for bay: Dictionary in parsed_bays:
		var bkind: String = str(bay["kind"])
		var bspan: float = float(bay["span_width_m"])
		var brecess: float = float(bay["recess_depth_m"])
		if bkind == "passable_arch":
			monumental_arch_count += 1
			passable_arch_count += 1
			min_arch_span_m = minf(min_arch_span_m, bspan)
			max_arch_span_m = maxf(max_arch_span_m, bspan)
			_build_passable_arch_bay(bay, build_ctx)
		elif bkind == "recessed_vault" or bkind == "recessed_niche_gallery":
			monumental_arch_count += 1
			recessed_arch_count += 1
			min_arch_span_m = minf(min_arch_span_m, bspan)
			max_arch_span_m = maxf(max_arch_span_m, bspan)
			min_recess_depth_m = minf(min_recess_depth_m, brecess)
			max_recess_depth_m = maxf(max_recess_depth_m, brecess)
			_build_recessed_vault_bay(bay, build_ctx)
		else:
			solid_bay_count += 1
			_build_buttressed_solid_bay(bay, build_ctx)

	if is_inf(min_arch_span_m):
		min_arch_span_m = 0.0
	if is_inf(min_recess_depth_m):
		min_recess_depth_m = 0.0

	# 5. Engaged vertical pilasters framing consecutive bays.
	var pilasters_raw: Array = solved.get("pilasters", []) as Array if (solved.get("pilasters", null) is Array) else []
	var pilasters_built: int = _build_pilasters(pilasters_raw, build_ctx)

	# 6. Stepped raking counterfort buttresses with angled stone weathering wedges.
	var buttresses_raw: Array = solved.get("buttresses", []) as Array if (solved.get("buttresses", null) is Array) else []
	var buttresses_built: int = _build_raking_buttresses(buttresses_raw, build_ctx)

	# 7. Horizontal dressed stringcourses and corbelled top cornices.
	var stringcourses_raw: Array = solved.get("stringcourses", []) as Array if (solved.get("stringcourses", null) is Array) else []
	var stringcourses_built: int = _build_stringcourses_and_cornices(stringcourses_raw, build_ctx)

	# 8. Carved dry stone drainage scuppers (zero fake static water!).
	var scuppers_raw: Array = solved.get("scuppers", []) as Array if (solved.get("scuppers", null) is Array) else []
	var scuppers_built: int = _build_drainage_scuppers(scuppers_raw, build_ctx)

	# 9. Corbelled projecting terrace balconies with carved stone corbel brackets.
	var balconies_raw: Array = solved.get("balconies", []) as Array if (solved.get("balconies", null) is Array) else []
	var balconies_built: int = _build_terrace_balconies(balconies_raw, build_ctx)

	# 10. Upper terrace balustrades, gallery rails & crest parapets/crenellations.
	var balustrades_raw: Array = solved.get("balustrades", []) as Array if (solved.get("balustrades", null) is Array) else []
	var balustrades_built: int = _build_balustrades(balustrades_raw, build_ctx)

	# Commit immutable ArrayMeshes directly from packed buffers (zero SurfaceTool / zero st.index)
	var mesh_parts: Array[Dictionary] = []
	var total_tris: int = 0
	var total_verts: int = 0
	var part_specs: Array = [
		[st_ashlar, "ArcadeRunAshlarMesh", "ashlar", GeometryInstance3D.SHADOW_CASTING_SETTING_ON, 900.0, 32.0, "macro"],
		[st_trim, "ArcadeRunVoussoirAndTrimMesh", "trim", GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 200.0, 20.0, "trim"],
		[st_vault, "ArcadeRunVaultSoffitMesh", "vault", GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 260.0, 24.0, "vault"],
		[st_iron, "ArcadeRunDrainHardwareMesh", "iron", GeometryInstance3D.SHADOW_CASTING_SETTING_OFF, 140.0, 16.0, "hardware"],
	]
	for pspec: Array in part_specs:
		var acc: FastMeshAccumulator = pspec[0] as FastMeshAccumulator
		var amesh: ArrayMesh = acc.commit()
		if amesh != null:
			var p_tris: int = acc.indices.size() / 3
			var p_verts: int = acc.verts.size()
			total_tris += p_tris
			total_verts += p_verts
			mesh_parts.append({
				"mesh": amesh,
				"node_name": SeedPlinthBuilder.sanitize_node_name(str(pspec[1])),
				"mat_role": str(pspec[2]),
				"cast_shadow": int(pspec[3]),
				"vis_range_end": float(pspec[4]),
				"vis_range_margin": float(pspec[5]),
				"mesh_role": str(pspec[6]),
			})

	var blank_run_max_m: float = _compute_blank_run_max_m(solved, parsed_bays, poly_len)

	var collider_specs: Array[Dictionary] = build_ctx["collider_specs"] as Array[Dictionary]
	var passable_out: Array[Dictionary] = build_ctx["passable_openings"] as Array[Dictionary]
	var masonry_min_y: float = minf(minf(st_ashlar.min_y, st_trim.min_y), minf(st_vault.min_y, st_iron.min_y))
	if is_inf(masonry_min_y):
		masonry_min_y = base_y
	var degenerate_skipped: int = st_ashlar.degenerate_skipped + st_trim.degenerate_skipped + st_vault.degenerate_skipped + st_iron.degenerate_skipped
	var contact_y_min: float = float(build_ctx["contact_y_min"])
	var contact_y_max: float = float(build_ctx["contact_y_max"])
	if is_inf(contact_y_min):
		contact_y_min = base_y
	if is_inf(contact_y_max):
		contact_y_max = base_y

	var bay_ids: Array[String] = []
	for pb: Dictionary in parsed_bays:
		var bid_s: String = str(pb.get("id", "")).strip_edges()
		if not bid_s.is_empty():
			bay_ids.append(bid_s)
	var bearing_polygon_xz: Array = compute_arcade_bearing_polygon_xz(poly, outward_sign, wall_thick_m)

	var tier_count_out: int = maxi(raw_tiers.size(), _count_distinct_tiers(parsed_bays))
	var diagnostics: Dictionary = {
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"district_id": district_id,
		"material_palette": material_palette,
		"regional_style_preset": preset_idx,
		"arch_profile": arch_profile,
		"base_y_m": base_y,
		"top_y_m": top_y,
		"wall_thickness_m": wall_thick_m,
		"total_length_m": poly_len,
		"total_height_m": top_y - base_y,
		"tier_count": tier_count_out,
		"bay_count": parsed_bays.size(),
		"bay_ids": bay_ids,
		"monumental_arch_count": monumental_arch_count,
		"passable_arch_count": passable_arch_count,
		"recessed_arch_count": recessed_arch_count,
		"solid_bay_count": solid_bay_count,
		"blank_run_max_m": blank_run_max_m,
		"min_arch_span_m": min_arch_span_m,
		"max_arch_span_m": max_arch_span_m,
		"min_recess_depth_m": min_recess_depth_m,
		"max_recess_depth_m": max_recess_depth_m,
		"pilaster_count": pilasters_built,
		"buttress_count": buttresses_built,
		"balustrade_count": balustrades_built,
		"balcony_count": balconies_built,
		"scupper_count": scuppers_built,
		"stringcourse_count": stringcourses_built,
		"footing_step_count": footing_steps_built,
		"voussoir_total_count": int(build_ctx["voussoir_total_count"]),
		"keystone_count": int(build_ctx["keystone_count"]),
		"mesh_part_count": mesh_parts.size(),
		"triangle_count": total_tris,
		"vertex_count": total_verts,
		"degenerate_triangle_count": degenerate_skipped,
		"collider_count": collider_specs.size(),
		"passable_backing_clipped_count": int(build_ctx["passable_backing_clipped"]),
		"has_rock_contact_boundary": has_rock_contact,
		"retaining_contact_y_min_m": contact_y_min,
		"retaining_contact_y_max_m": contact_y_max,
		"masonry_min_y_m": masonry_min_y,
		"rock_seam_violations": int(build_ctx["rock_seam_violations"]),
		"clipped_to_rock_count": int(build_ctx["clipped_to_rock_count"]),
		"dry_scuppers_only": true,
		"zero_double_ao": true,
	}

	var stats: Dictionary = {
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"category": "vaulted_arcade",
		"segment_count": maxi(poly.size() - 1, 1),
		"blind_arcade_niche_count": recessed_arch_count,
		"bay_count": parsed_bays.size(),
		"monumental_arch_count": monumental_arch_count,
		"passable_arch_count": passable_arch_count,
		"recessed_arch_count": recessed_arch_count,
		"blank_run_max_m": blank_run_max_m,
		"min_arch_span_m": min_arch_span_m,
		"max_arch_span_m": max_arch_span_m,
		"min_recess_depth_m": min_recess_depth_m,
		"max_recess_depth_m": max_recess_depth_m,
		"pilaster_count": pilasters_built,
		"buttress_count": buttresses_built,
		"balustrade_count": balustrades_built,
		"balcony_count": balconies_built,
		"weep_hole_count": maxi(scuppers_built, 1),
		"scupper_count": scuppers_built,
		"has_parapet": balustrades_built > 0,
		"has_crenellations": balustrades_built > 0,
		"base_y_m": base_y,
		"top_y_m": top_y,
		"max_height_m": top_y - base_y,
		"total_length_m": poly_len,
		"collider_count": collider_specs.size(),
		"mesh_part_count": mesh_parts.size(),
		"triangle_count": total_tris,
		"voussoir_total_count": int(build_ctx["voussoir_total_count"]),
		"keystone_count": int(build_ctx["keystone_count"]),
		"mc_accents_hydrated": 0,
		"delegated_to_arcade_builder": true,
	}

	var cached_entry: Dictionary = {
		"root_name": SeedPlinthBuilder.sanitize_node_name("ArcadeRun_%s" % run_id),
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"district_id": district_id,
		"material_palette": material_palette,
		"preset_idx": preset_idx,
		"zone_mat_id": zone_mat_id,
		"owner_id": owner_id,
		"base_y": base_y,
		"top_y": top_y,
		"wall_thick_m": wall_thick_m,
		"bay_count": parsed_bays.size(),
		"bay_ids": bay_ids,
		"monumental_arch_count": monumental_arch_count,
		"passable_arch_count": passable_arch_count,
		"recessed_arch_count": recessed_arch_count,
		"voussoir_total_count": int(build_ctx["voussoir_total_count"]),
		"blank_run_max_m": blank_run_max_m,
		"bearing_polygon_xz": bearing_polygon_xz,
		"mesh_parts": mesh_parts,
		"collider_specs": collider_specs,
		"passable_openings": passable_out,
		"diagnostics": diagnostics,
		"stats": stats,
	}
	if not cache_key.is_empty():
		_arcade_run_cache[cache_key] = cached_entry
	return _materialize_arcade_run(cached_entry, materials)


static func _materialize_arcade_run(cached: Dictionary, materials: Dictionary) -> Dictionary:
	var run_id: String = str(cached["run_id"])
	var source_wall_id: String = str(cached["source_wall_id"])
	var district_id: String = str(cached["district_id"])
	var material_palette: String = str(cached["material_palette"])
	var preset_idx: int = int(cached["preset_idx"])
	var zone_mat_id: float = float(cached["zone_mat_id"])
	var owner_id: int = int(cached["owner_id"])
	var base_y: float = float(cached["base_y"])
	var top_y: float = float(cached["top_y"])
	var wall_thick_m: float = float(cached["wall_thick_m"])

	var root := Node3D.new()
	root.name = str(cached["root_name"])
	root.set_meta("relief_category", "retaining")
	root.set_meta("arcade_articulated", true)
	root.set_meta("is_vaulted_arcade", true)
	root.set_meta("run_id", run_id)
	root.set_meta("source_wall_id", source_wall_id)
	root.set_meta("district_id", district_id)
	root.set_meta("material_palette", material_palette)
	root.set_meta("regional_style_preset", preset_idx)
	root.set_meta("owner_id", owner_id)

	var body := StaticBody3D.new()
	body.name = "ArcadeRunCollisionBody"
	body.set_meta("relief_category", "retaining")
	body.set_meta("arcade_articulated", true)
	body.set_meta("owner_id", owner_id)
	root.add_child(body)

	var col_shapes: Array[CollisionShape3D] = []
	var collider_specs: Array[Dictionary] = cached["collider_specs"] as Array[Dictionary]
	for cspec: Dictionary in collider_specs:
		var cs: CollisionShape3D = _add_right_handed_box_collider(
			body,
			str(cspec["name"]),
			cspec["transform"] as Transform3D,
			cspec["size"] as Vector3
		)
		col_shapes.append(cs)

	var ashlar_mat: Material = _resolve_material(materials, ["ashlar", "stone", "primary"], zone_mat_id, preset_idx, 0.72)
	var trim_mat: Material = _resolve_material(materials, ["trim", "voussoir", "coping"], 9.0, preset_idx, 0.68)
	var vault_mat: Material = _resolve_material(materials, ["vault", "soffit", "recess"], zone_mat_id, preset_idx, 0.76)
	var iron_mat: Material = _resolve_iron_material(materials)

	var mesh_instances: Array[MeshInstance3D] = []
	var primary_mi: MeshInstance3D = null
	var mesh_parts: Array[Dictionary] = cached["mesh_parts"] as Array[Dictionary]
	for part: Dictionary in mesh_parts:
		var mrole: String = str(part["mat_role"])
		var mat: Material = ashlar_mat
		if mrole == "trim":
			mat = trim_mat
		elif mrole == "vault":
			mat = vault_mat
		elif mrole == "iron":
			mat = iron_mat
		var mi := MeshInstance3D.new()
		mi.name = str(part["node_name"])
		mi.mesh = part["mesh"] as ArrayMesh
		mi.material_override = mat
		mi.cast_shadow = int(part["cast_shadow"]) as GeometryInstance3D.ShadowCastingSetting
		var vis_end: float = float(part["vis_range_end"])
		var vis_margin: float = float(part["vis_range_margin"])
		mi.visibility_range_begin = 0.0
		mi.visibility_range_end = maxf(vis_end, 0.0)
		mi.visibility_range_end_margin = maxf(vis_margin, 0.0)
		mi.set_meta("relief_category", "retaining")
		mi.set_meta("arcade_articulated", true)
		mi.set_meta("is_vaulted_arcade", true)
		mi.set_meta("arcade_mesh_role", str(part["mesh_role"]))
		mi.set_meta("base_vis_end_m", vis_end)
		mi.set_meta("mesh_indexed", true)
		mi.set_meta("owner_id", owner_id)
		root.add_child(mi)
		mesh_instances.append(mi)
		if mrole == "ashlar":
			primary_mi = mi
	if primary_mi == null and not mesh_instances.is_empty():
		primary_mi = mesh_instances[0]

	var bay_ids: Array[String] = (cached["bay_ids"] as Array[String]).duplicate()
	var bearing_polygon_xz: Array = (cached["bearing_polygon_xz"] as Array).duplicate(true)
	var passable_out: Array[Dictionary] = []
	for po: Dictionary in (cached["passable_openings"] as Array[Dictionary]):
		passable_out.append(po.duplicate(true))
	var diagnostics: Dictionary = (cached["diagnostics"] as Dictionary).duplicate(true)
	var stats: Dictionary = (cached["stats"] as Dictionary).duplicate(true)

	var bay_count: int = int(cached["bay_count"])
	var monumental_arch_count: int = int(cached["monumental_arch_count"])
	var passable_arch_count: int = int(cached["passable_arch_count"])
	var recessed_arch_count: int = int(cached["recessed_arch_count"])
	var voussoir_total_count: int = int(cached["voussoir_total_count"])
	var blank_run_max_m: float = float(cached["blank_run_max_m"])

	root.set_meta("arcade_run_id", run_id)
	root.set_meta("bay_count", bay_count)
	root.set_meta("bay_ids", bay_ids)
	root.set_meta("monumental_arch_count", monumental_arch_count)
	root.set_meta("passable_arch_count", passable_arch_count)
	root.set_meta("recessed_arch_count", recessed_arch_count)
	root.set_meta("voussoir_total_count", voussoir_total_count)
	root.set_meta("base_y_m", base_y)
	root.set_meta("top_y_m", top_y)
	root.set_meta("wall_thickness_m", wall_thick_m)
	root.set_meta("bearing_polygon_xz", bearing_polygon_xz)
	root.set_meta("bearing_source", "arcade_deck")
	root.set_meta("diagnostics", diagnostics)
	root.set_meta("passable_openings", passable_out)
	root.set_meta("underpass_clearances", passable_out)
	root.set_meta("hollow_apertures", passable_out)
	root.set_meta("stats", stats)

	return {
		"node": root,
		"root": root,
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"mesh_instance": primary_mi,
		"mesh_instances": mesh_instances,
		"collision_body": body,
		"collision_shapes": col_shapes,
		"diagnostics": diagnostics,
		"passable_openings": passable_out,
		"bay_count": bay_count,
		"bay_ids": bay_ids,
		"monumental_arch_count": monumental_arch_count,
		"passable_arch_count": passable_arch_count,
		"recessed_arch_count": recessed_arch_count,
		"voussoir_total_count": voussoir_total_count,
		"base_y_m": base_y,
		"top_y_m": top_y,
		"bearing_polygon_xz": bearing_polygon_xz,
		"blank_run_max_m": blank_run_max_m,
		"stats": stats,
	}


## Linked belfry stages. All dimensions are measured in metres in the local masonry
## frame. An open, four-pier saddle carries the load around a hall's pitched roof
## down to its floor instead of balancing a tower on the tip of a dome.
static func build_belfry_stage(sid: String, role: String, seat: AABB, pier_y: float) -> MeshInstance3D:
	var st := FastMeshAccumulator.new()
	var ctx := {
		"rock_ctx": {"has_contact": false},
		"voussoir_total_count": 0, "keystone_count": 0,
	}
	var palette: Dictionary = _resolve_stone_palette(0, seat.position.y, seat.end.y, "acropolis")
	var stone: Color = palette["stone"]
	var trim: Color = palette["trim"]
	var width: float = seat.size.x
	var depth: float = seat.size.z
	var height: float = seat.size.y
	var gallery: bool = role == "roof_gallery"
	var pier_w: float = minf(width, depth) * (0.06 if gallery else 0.125)
	var bearing_drop: float = maxf(0.0, seat.position.y - pier_y)
	var finial: bool = role == "spire_crown"
	var footing: bool = role == "vaulted_footing"
	var shallow: bool = footing and height < 4.0
	var head: float = height * 0.37 if finial else height
	var stages: int = maxi(1, roundi(head / 10.0))
	var stage_h: float = head / stages
	var cap: float = minf(1.0, stage_h * 0.115)
	var tag := Vector2(6.0, 0.0)
	# Four continuous corner piers, cross-tied at each floor and at the upper seat.
	for dx: float in [-1.0, 1.0]:
		for dz: float in [-1.0, 1.0]:
			var corner := Vector3(dx * (width - pier_w) * 0.5, (head - bearing_drop) * 0.5, dz * (depth - pier_w) * 0.5)
			_append_ashlar_box(st, Transform3D(Basis.IDENTITY, corner), Vector3(pier_w, head + bearing_drop, pier_w), stone, tag, 1.0, ctx)
	for i: int in range(stages + 1):
		var y: float = cap * 0.5 if i == 0 else i * stage_h - cap * 0.5
		_append_ashlar_box(st, Transform3D(Basis.IDENTITY, Vector3.UP * y), Vector3(width, cap, depth), trim, Vector2(9.0, 0.5), 1.0, ctx)
	# Recessed stair core, pierced arcades and individually cut arch stones on all four sides.
	if shallow:
		_append_ashlar_box(st, Transform3D(Basis.IDENTITY, Vector3.UP * head * 0.5),
			Vector3(width - 0.35, head - cap, depth - 0.35), stone, tag, 1.0, ctx)
	elif not finial and not gallery:
		_append_ashlar_box(st, Transform3D(Basis.IDENTITY, Vector3.UP * head * 0.5),
			Vector3(width * 0.56, head - cap, depth * 0.56), palette["soffit"], tag, 0.88, ctx)
	for side: int in range(0 if shallow else 4):
		var frame := Basis(Vector3.UP, side * PI * 0.5)
		var span: float = (width if side % 2 == 0 else depth) - 2.0 * pier_w
		var wall_z: float = (depth if side % 2 == 0 else width) * 0.5 - pier_w * 0.55
		var bays: int = maxi(1, roundi(span / (7.0 if gallery else 5.0)))
		var pitch: float = span / bays
		var jamb: float = pitch * 0.19
		for k: int in range(1, bays):
			var axis: Vector3 = frame * Vector3(pitch * k - span * 0.5, head * 0.5, wall_z)
			_append_ashlar_box(st, Transform3D(frame, axis), Vector3(jamb, head, pier_w * 0.75), stone, tag, 1.0, ctx)
		for k: int in range(bays):
			var axis: Vector3 = frame * Vector3(pitch * (k + 0.5) - span * 0.5, 0.0, wall_z)
			for floor_i: int in range(stages):
				var crown: float = (floor_i + 1) * stage_h - cap - jamb * 0.35
				_append_voussoir_arch_ring(st, st, st, axis, frame.x, frame.z,
					(pitch - jamb) * 0.5, crown - stage_h * 0.32, crown, jamb * 0.5,
					0.18, pier_w * 0.36, -pier_w * 0.36, 7, "pointed", true, false,
					stone, trim, palette["soffit"], 6.0, ctx)
	if finial:
		# Slate courses taper to a copper ridge. Each course rests on the one below.
		var courses: int = ceili((height - head) / 0.65)
		var rise: float = (height - head) / courses
		for i: int in range(courses):
			var t: float = float(i) / courses
			var r: float = 0.05 + 0.95 * pow(1.0 - t, 1.4)
			var slate := Color(0.25, 0.33, 0.38).lightened(0.04 * (i % 3))
			var pos: Vector3 = Vector3.UP * (head + (i + 0.5) * rise)
			_append_ashlar_box(st, Transform3D(Basis.IDENTITY, pos), Vector3(width * r, rise, depth * r),
				Color(0.70, 0.48, 0.24) if i >= courses - 2 else slate, tag, 1.0, ctx)
	var mi := MeshInstance3D.new()
	mi.name = SeedPlinthBuilder.sanitize_node_name("Belfry_" + sid)
	mi.position = Vector3(seat.get_center().x, seat.position.y, seat.get_center().z)
	mi.mesh = st.commit()
	mi.material_override = _resolve_material({}, [], 6.0, 0, 0.72)
	mi.set_meta("structure_id", sid)
	mi.set_meta("is_citadel", not footing)
	mi.set_meta("relief_category", "retaining" if footing else "landmark")
	if footing:
		mi.set_meta("arcade_articulated", not shallow)
		mi.create_trimesh_collision()
	mi.set_meta("keystone_count", ctx["keystone_count"])
	return mi


## Convenience wrapper returning the built Node3D directly (with all diagnostics and
## passable_openings stored in node metadata).
static func build_arcade_run_node(run: Dictionary, materials: Dictionary = {}) -> Node3D:
	var built: Dictionary = build_arcade_run(run, materials)
	var n: Variant = built.get("node", null)
	return (n as Node3D) if (n is Node3D) else null


## Compute the top horizontal bearing deck polygon in world XZ for an arcade run
## (outer facade polyline extruded inward by wall_thick_m along -outward_normal).
static func compute_arcade_bearing_polygon_xz(
	poly: Array[Vector2],
	outward_sign: float,
	wall_thick_m: float
) -> Array:
	if poly.size() < 2:
		return []
	var s_sign: float = -1.0 if outward_sign < 0.0 else 1.0
	var thick: float = maxf(wall_thick_m, ARCADE_MIN_WALL_THICKNESS_M)
	var front_pts: Array[Vector2] = []
	var back_pts: Array[Vector2] = []
	var n: int = poly.size()
	for i: int in range(n):
		var a: Vector2 = poly[0] if i <= 0 else poly[i - 1]
		var b: Vector2 = poly[1] if i <= 0 else (poly[n - 1] if i >= n - 1 else poly[i + 1])
		var d: Vector2 = b - a
		var tan2: Vector2 = d.normalized() if d.length_squared() > 1e-8 else Vector2(1.0, 0.0)
		var out_n := Vector2(-tan2.y * s_sign, tan2.x * s_sign)
		front_pts.append(poly[i])
		back_pts.append(poly[i] - out_n * thick)
	var out_poly: Array = []
	for fp: Vector2 in front_pts:
		out_poly.append([fp.x, fp.y])
	for bi: int in range(back_pts.size() - 1, -1, -1):
		var bp: Vector2 = back_pts[bi]
		out_poly.append([bp.x, bp.y])
	return out_poly


## WP-070-T: Build a canonical index of concrete generated SeedArcadeBuilder runs
## from a SceneTree root Node, VaultedArcades group Node, or Array of built run Nodes/Dictionaries.
static func build_arcade_run_index(arcade_source: Variant) -> Dictionary:
	var by_id: Dictionary = {}
	var runs_list: Array[Dictionary] = []
	var seen_nodes: Dictionary = {}

	if arcade_source is Node:
		var stack: Array[Node] = [arcade_source as Node]
		while not stack.is_empty():
			var cur: Node = stack.pop_back() as Node
			if cur == null or not is_instance_valid(cur):
				continue
			if bool(cur.get_meta("is_vaulted_arcade", false)) and cur.has_meta("run_id"):
				var nid: int = cur.get_instance_id()
				if not seen_nodes.has(nid):
					seen_nodes[nid] = true
					var rec: Dictionary = _extract_arcade_index_record_from_node(cur)
					if not rec.is_empty():
						runs_list.append(rec)
						_register_arcade_index_record(by_id, rec)
				continue
			for ch: Node in cur.get_children():
				stack.append(ch)
	elif arcade_source is Array:
		for item: Variant in (arcade_source as Array):
			var rec: Dictionary = {}
			if item is Node:
				rec = _extract_arcade_index_record_from_node(item as Node)
			elif item is Dictionary:
				var d: Dictionary = item as Dictionary
				if d.get("node", null) is Node:
					rec = _extract_arcade_index_record_from_node(d["node"] as Node)
				else:
					rec = _extract_arcade_index_record_from_dict(d)
			if not rec.is_empty():
				runs_list.append(rec)
				_register_arcade_index_record(by_id, rec)
	elif arcade_source is Dictionary:
		var sd: Dictionary = arcade_source as Dictionary
		if sd.has("by_id") and sd["by_id"] is Dictionary:
			return sd
		var rec: Dictionary = _extract_arcade_index_record_from_dict(sd)
		if not rec.is_empty():
			runs_list.append(rec)
			_register_arcade_index_record(by_id, rec)

	return {
		"by_id": by_id,
		"runs": runs_list,
		"run_count": runs_list.size(),
	}


static func _register_arcade_index_record(by_id: Dictionary, rec: Dictionary) -> void:
	var rid: String = str(rec.get("run_id", "")).strip_edges()
	var swid: String = str(rec.get("source_wall_id", "")).strip_edges()
	if not rid.is_empty():
		by_id[rid] = rec
	if not swid.is_empty() and not by_id.has(swid):
		by_id[swid] = rec


static func _extract_arcade_index_record_from_node(node: Node) -> Dictionary:
	if node == null or not is_instance_valid(node):
		return {}
	var diag: Dictionary = node.get_meta("diagnostics", {}) as Dictionary if (node.get_meta("diagnostics", null) is Dictionary) else {}
	var st: Dictionary = node.get_meta("stats", {}) as Dictionary if (node.get_meta("stats", null) is Dictionary) else {}
	var run_id: String = str(node.get_meta("run_id", node.get_meta("arcade_run_id", diag.get("run_id", "")))).strip_edges()
	if run_id.is_empty():
		return {}
	var source_wall_id: String = str(node.get_meta("source_wall_id", diag.get("source_wall_id", run_id))).strip_edges()
	var bay_ids_raw: Variant = node.get_meta("bay_ids", diag.get("bay_ids", []))
	var bay_ids: Array[String] = []
	if bay_ids_raw is Array:
		for bv: Variant in (bay_ids_raw as Array):
			var bs: String = str(bv).strip_edges()
			if not bs.is_empty():
				bay_ids.append(bs)
	var col_count: int = int(diag.get("collider_count", st.get("collider_count", 0)))
	if col_count <= 0:
		var cbody: Node = node.get_node_or_null("ArcadeRunCollisionBody")
		if cbody != null:
			col_count = cbody.get_child_count()
	return {
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"node": node,
		"node_path": str(node.get_path()) if node.is_inside_tree() else str(node.name),
		"arcade_articulated": bool(node.get_meta("arcade_articulated", false)) and bool(node.get_meta("is_vaulted_arcade", false)),
		"bay_count": int(node.get_meta("bay_count", diag.get("bay_count", st.get("bay_count", 0)))),
		"bay_ids": bay_ids,
		"monumental_arch_count": int(node.get_meta("monumental_arch_count", diag.get("monumental_arch_count", st.get("monumental_arch_count", 0)))),
		"passable_arch_count": int(node.get_meta("passable_arch_count", diag.get("passable_arch_count", st.get("passable_arch_count", 0)))),
		"recessed_arch_count": int(node.get_meta("recessed_arch_count", diag.get("recessed_arch_count", st.get("recessed_arch_count", 0)))),
		"voussoir_total_count": int(node.get_meta("voussoir_total_count", diag.get("voussoir_total_count", st.get("voussoir_total_count", 0)))),
		"triangle_count": int(diag.get("triangle_count", st.get("triangle_count", 0))),
		"collider_count": col_count,
		"base_y_m": float(node.get_meta("base_y_m", diag.get("base_y_m", st.get("base_y_m", 0.0)))),
		"top_y_m": float(node.get_meta("top_y_m", diag.get("top_y_m", st.get("top_y_m", 0.0)))),
		"bearing_polygon_xz": node.get_meta("bearing_polygon_xz", []) as Array if (node.get_meta("bearing_polygon_xz", null) is Array) else [],
	}


static func _extract_arcade_index_record_from_dict(d: Dictionary) -> Dictionary:
	var diag: Dictionary = d.get("diagnostics", {}) as Dictionary if (d.get("diagnostics", null) is Dictionary) else {}
	var st: Dictionary = d.get("stats", {}) as Dictionary if (d.get("stats", null) is Dictionary) else {}
	var run_id: String = str(d.get("run_id", d.get("id", diag.get("run_id", "")))).strip_edges()
	if run_id.is_empty():
		return {}
	var source_wall_id: String = str(d.get("source_wall_id", diag.get("source_wall_id", run_id))).strip_edges()
	var bay_ids: Array[String] = []
	var raw_bids: Variant = d.get("bay_ids", diag.get("bay_ids", []))
	if raw_bids is Array:
		for bv: Variant in (raw_bids as Array):
			var bs: String = str(bv).strip_edges()
			if not bs.is_empty():
				bay_ids.append(bs)
	return {
		"run_id": run_id,
		"source_wall_id": source_wall_id,
		"node": d.get("node", null),
		"node_path": "",
		"arcade_articulated": bool(d.get("arcade_articulated", int(diag.get("voussoir_total_count", d.get("voussoir_total_count", 0))) > 0)),
		"bay_count": int(d.get("bay_count", diag.get("bay_count", st.get("bay_count", 0)))),
		"bay_ids": bay_ids,
		"monumental_arch_count": int(d.get("monumental_arch_count", diag.get("monumental_arch_count", st.get("monumental_arch_count", 0)))),
		"passable_arch_count": int(d.get("passable_arch_count", diag.get("passable_arch_count", st.get("passable_arch_count", 0)))),
		"recessed_arch_count": int(d.get("recessed_arch_count", diag.get("recessed_arch_count", st.get("recessed_arch_count", 0)))),
		"voussoir_total_count": int(d.get("voussoir_total_count", diag.get("voussoir_total_count", st.get("voussoir_total_count", 0)))),
		"triangle_count": int(diag.get("triangle_count", st.get("triangle_count", 0))),
		"collider_count": int(diag.get("collider_count", st.get("collider_count", 0))),
		"base_y_m": float(d.get("base_y_m", diag.get("base_y_m", 0.0))),
		"top_y_m": float(d.get("top_y_m", diag.get("top_y_m", 0.0))),
		"bearing_polygon_xz": d.get("bearing_polygon_xz", []) as Array if (d.get("bearing_polygon_xz", null) is Array) else [],
	}


## WP-070-T: Strictly resolve every required `arcade_plinth` against concrete generated
## SeedArcadeBuilder runs. NEVER silently accepts a missing, 0-bay, or unarticulated arcade plinth!
static func resolve_arcade_plinth_bindings(
	required_plinths: Array,
	arcade_index: Dictionary,
	options: Dictionary = {}
) -> Dictionary:
	var by_id: Dictionary = arcade_index.get("by_id", arcade_index) as Dictionary if (arcade_index.get("by_id", null) is Dictionary) else arcade_index
	var require_colliders: bool = bool(options.get("require_colliders", true))
	var require_voussoirs: bool = bool(options.get("require_voussoirs", true))

	var bound_plinths: Dictionary = {}
	var missing_ids: Array[String] = []
	var empty_vault_ids: Array[String] = []
	var unverified_ids: Array[String] = []
	var failures: Array[Dictionary] = []
	var seen_plinth_ids: Dictionary = {}
	var total_resolved_bays: int = 0
	var total_required: int = 0

	for req_raw: Variant in required_plinths:
		var plinth_id: String = ""
		var target_wall_ids: Array[String] = []
		var min_bays: int = 1
		var required_bay_ids: Array[String] = []

		if req_raw is String:
			plinth_id = str(req_raw).strip_edges()
			if not plinth_id.is_empty():
				target_wall_ids.append(plinth_id)
		elif req_raw is Dictionary:
			var rd: Dictionary = req_raw as Dictionary
			plinth_id = str(rd.get("plinth_id", rd.get("plinthId", rd.get("id", "")))).strip_edges()
			for tw_key: String in ["target_arcade_wall_id", "targetArcadeWallId", "arcade_run_id", "arcadeRunId"]:
				var twid: String = str(rd.get(tw_key, "")).strip_edges()
				if not twid.is_empty() and not target_wall_ids.has(twid):
					target_wall_ids.append(twid)
			min_bays = maxi(int(rd.get("min_vault_bay_count", rd.get("minVaultBayCount", rd.get("min_bay_count", rd.get("minBayCount", 1))))), 1)
			var aref_v: Variant = rd.get("arcade_plinth_ref", rd.get("arcadePlinthRef", null))
			if aref_v is Dictionary:
				var aref: Dictionary = aref_v as Dictionary
				var rr_v: Variant = aref.get("resolved_run_ids", aref.get("resolvedRunIds", []))
				if rr_v is Array:
					for rrid_v: Variant in (rr_v as Array):
						var rrid: String = str(rrid_v).strip_edges()
						if not rrid.is_empty() and not target_wall_ids.has(rrid):
							target_wall_ids.append(rrid)
				var vb_v: Variant = aref.get("vault_bay_ids", aref.get("vaultBayIds", []))
				if vb_v is Array:
					for vbid_v: Variant in (vb_v as Array):
						var vbid: String = str(vbid_v).strip_edges()
						if not vbid.is_empty():
							required_bay_ids.append(vbid)
			if not plinth_id.is_empty() and not target_wall_ids.has(plinth_id):
				target_wall_ids.append(plinth_id)

		if plinth_id.is_empty():
			continue
		if seen_plinth_ids.has(plinth_id):
			continue
		seen_plinth_ids[plinth_id] = true
		total_required += 1

		var matched_runs: Array[Dictionary] = []
		var matched_seen: Dictionary = {}
		for tid: String in target_wall_ids:
			if by_id.has(tid) and by_id[tid] is Dictionary:
				var mrec: Dictionary = by_id[tid] as Dictionary
				var mrid: String = str(mrec.get("run_id", tid))
				if not matched_seen.has(mrid):
					matched_seen[mrid] = true
					matched_runs.append(mrec)

		if matched_runs.is_empty():
			missing_ids.append(plinth_id)
			failures.append({
				"plinth_id": plinth_id,
				"code": "missing_arcade_plinth",
				"reason": "arcade_plinth '%s' has no concrete generated SeedArcadeBuilder run (looked for %s)" % [plinth_id, str(target_wall_ids)],
			})
			continue

		var sum_bays: int = 0
		var sum_monumental: int = 0
		var sum_passable: int = 0
		var sum_recessed: int = 0
		var sum_voussoirs: int = 0
		var sum_tris: int = 0
		var sum_cols: int = 0
		var all_articulated: bool = true
		var resolved_run_ids: Array[String] = []
		var all_bay_ids_map: Dictionary = {}
		var all_bay_ids: Array[String] = []
		var best_top_y: float = -INF
		var best_base_y: float = INF
		var bearing_poly: Array = []

		for mr: Dictionary in matched_runs:
			resolved_run_ids.append(str(mr.get("run_id", "")))
			sum_bays += int(mr.get("bay_count", 0))
			sum_monumental += int(mr.get("monumental_arch_count", 0))
			sum_passable += int(mr.get("passable_arch_count", 0))
			sum_recessed += int(mr.get("recessed_arch_count", 0))
			sum_voussoirs += int(mr.get("voussoir_total_count", 0))
			sum_tris += int(mr.get("triangle_count", 0))
			sum_cols += int(mr.get("collider_count", 0))
			if not bool(mr.get("arcade_articulated", false)):
				all_articulated = false
			best_top_y = maxf(best_top_y, float(mr.get("top_y_m", 0.0)))
			best_base_y = minf(best_base_y, float(mr.get("base_y_m", 0.0)))
			if bearing_poly.is_empty() and mr.get("bearing_polygon_xz", null) is Array:
				bearing_poly = (mr["bearing_polygon_xz"] as Array).duplicate(true)
			for b_id_v: Variant in (mr.get("bay_ids", []) as Array):
				var b_id_s: String = str(b_id_v)
				if not all_bay_ids_map.has(b_id_s):
					all_bay_ids_map[b_id_s] = true
					all_bay_ids.append(b_id_s)

		if sum_bays < min_bays or sum_monumental <= 0:
			empty_vault_ids.append(plinth_id)
			failures.append({
				"plinth_id": plinth_id,
				"code": "empty_arcade_plinth_bays",
				"reason": "arcade_plinth '%s' resolved only %d bays (%d monumental), below required minimum %d" % [plinth_id, sum_bays, sum_monumental, min_bays],
			})
			continue

		if not all_articulated or (require_voussoirs and sum_voussoirs <= 0) or sum_tris <= 0 or (require_colliders and sum_cols <= 0):
			unverified_ids.append(plinth_id)
			failures.append({
				"plinth_id": plinth_id,
				"code": "unarticulated_arcade_plinth",
				"reason": "arcade_plinth '%s' failed articulated stonework verification (articulated=%s, voussoirs=%d, tris=%d, colliders=%d)" % [plinth_id, str(all_articulated), sum_voussoirs, sum_tris, sum_cols],
			})
			continue

		var missing_bays: Array[String] = []
		if not required_bay_ids.is_empty():
			for req_bid: String in required_bay_ids:
				if not all_bay_ids_map.has(req_bid):
					missing_bays.append(req_bid)
		if not missing_bays.is_empty():
			unverified_ids.append(plinth_id)
			failures.append({
				"plinth_id": plinth_id,
				"code": "missing_arcade_vault_bay_ids",
				"reason": "arcade_plinth '%s' missing concrete bay IDs %s" % [plinth_id, str(missing_bays)],
			})
			continue

		total_resolved_bays += sum_bays
		bound_plinths[plinth_id] = {
			"plinth_id": plinth_id,
			"resolved_run_ids": resolved_run_ids,
			"bay_count": sum_bays,
			"bay_ids": all_bay_ids,
			"monumental_arch_count": sum_monumental,
			"passable_arch_count": sum_passable,
			"recessed_arch_count": sum_recessed,
			"voussoir_total_count": sum_voussoirs,
			"triangle_count": sum_tris,
			"collider_count": sum_cols,
			"base_y_m": best_base_y if not is_inf(best_base_y) else 0.0,
			"top_y_m": best_top_y if not is_inf(best_top_y) else 0.0,
			"bearing_polygon_xz": bearing_poly,
			"verified": true,
		}

	missing_ids.sort()
	empty_vault_ids.sort()
	unverified_ids.sort()
	return {
		"ok": missing_ids.is_empty() and empty_vault_ids.is_empty() and unverified_ids.is_empty(),
		"total_required": total_required,
		"bound_count": bound_plinths.size(),
		"missing_count": missing_ids.size(),
		"empty_vault_count": empty_vault_ids.size(),
		"unverified_count": unverified_ids.size(),
		"total_resolved_bays": total_resolved_bays,
		"bound_plinths": bound_plinths,
		"missing_plinth_ids": missing_ids,
		"empty_vault_plinth_ids": empty_vault_ids,
		"unverified_plinth_ids": unverified_ids,
		"failures": failures,
	}


## Deterministic GDScript mirror of `rust/seed_core/src/relief/arcade.rs::solve_arcade_runs`
## for authored `ArcadeWallSpec` dicts (e.g. `capital_composition_v06.json`) or upgraded
## long retaining walls (`> 18.0 m`) passed from `SeedPlinthBuilder`.
static func solve_arcade_run_from_spec(spec: Dictionary) -> Dictionary:
	var poly: Array[Vector2] = _parse_polyline(spec)
	if poly.size() < 2:
		return {}
	var stations: PackedFloat64Array = _compute_polyline_stations(poly)
	var poly_len: float = float(stations[stations.size() - 1])
	if poly_len < 2.0:
		return {}

	var run_id: String = str(spec.get("id", "arcade_run"))
	var district_id: String = str(spec.get("district_id", spec.get("districtId", "")))
	var material_palette: String = str(spec.get("material_palette", spec.get("materialPalette", "aldermere_warm_limestone")))
	var base_y: float = _read_q_or_m(spec, "base_elevation_q", "base_elevation_m", float(spec.get("baseElevationM", 0.0)))
	var top_y: float = _read_q_or_m(spec, "top_elevation_q", "top_elevation_m", float(spec.get("topElevationM", base_y + 12.0)))
	var total_h: float = maxf(top_y - base_y, 3.5)
	if top_y < base_y + 3.5:
		top_y = base_y + total_h

	var recess_depth_m: float = clampf(
		float(spec.get("recess_depth_m", spec.get("recessDepthM", 1.0))),
		ARCADE_MIN_RECESS_DEPTH_M,
		ARCADE_MAX_RECESS_DEPTH_M
	)
	var target_span_m: float = clampf(
		float(spec.get("arch_span_m", spec.get("archSpanM", 8.5))),
		ARCADE_MIN_ARCH_SPAN_M,
		ARCADE_MAX_ARCH_SPAN_M
	)
	var wall_thick_m: float = maxf(
		_read_q_or_m(spec, "wall_thickness_q", "wall_thickness_m", ARCADE_DEFAULT_WALL_THICKNESS_M),
		maxf(ARCADE_MIN_WALL_THICKNESS_M, recess_depth_m + ARCADE_MIN_BLIND_BACKING_M)
	)
	var max_blank_m: float = clampf(
		float(spec.get("max_blank_run_m", spec.get("maxBlankRunM", ARCADE_MAX_BLANK_WALL_RUN_M))),
		ARCADE_MIN_ARCH_SPAN_M,
		ARCADE_MAX_BLANK_WALL_RUN_M
	)
	var buttress_spacing_m: float = clampf(
		float(spec.get("buttress_spacing_m", spec.get("buttressSpacingM", target_span_m))),
		ARCADE_MIN_ARCH_SPAN_M,
		max_blank_m
	)
	var default_tiers: int = 3 if total_h >= 24.0 else (2 if total_h >= 14.0 else 1)
	var tier_count: int = clampi(int(spec.get("tier_count", spec.get("tierCount", default_tiers))), 1, 4)
	var outward_sign: float = float(spec.get("outward_normal_sign", 1.0))
	outward_sign = -1.0 if outward_sign < 0.0 else 1.0
	var embed_m: float = maxf(float(spec.get("footing_embed_m", ARCADE_DEFAULT_FOOTING_EMBED_M)), 0.25)
	var min_headroom_m: float = maxf(float(spec.get("min_headroom_m", ARCADE_DEFAULT_HEADROOM_M)), 2.5)
	var through_depth_m: float = maxf(float(spec.get("through_clearance_depth_m", ARCADE_DEFAULT_THROUGH_CLEARANCE_M)), wall_thick_m + 2.0)

	# Vertical tier elevation bands matching arcade.rs
	var plinth_h: float = minf(clampf(total_h * 0.055, 0.65, 1.65), total_h * 0.16)
	var cornice_h: float = minf(ARCADE_STRINGCOURSE_HEIGHT_M, total_h * 0.08)
	var string_h: float = minf(ARCADE_STRINGCOURSE_HEIGHT_M, total_h * 0.06)
	var arcade_lo: float = base_y + plinth_h
	var arcade_hi: float = maxf(top_y - cornice_h, arcade_lo + 2.5)
	var tier_bands: Array[Vector2] = _compute_vertical_tier_bands(arcade_lo, arcade_hi, tier_count, string_h)

	# Resolve explicit opening requests + authored passableArchIds
	var resolved_openings: Array[Dictionary] = _solve_openings_for_spec(
		spec, poly, stations, poly_len, base_y, top_y, tier_bands, target_span_m, min_headroom_m
	)

	var tier0_openings: Array[int] = []
	for oi: int in range(resolved_openings.size()):
		if int(resolved_openings[oi]["tier_index"]) == 0:
			tier0_openings.append(oi)
	var tier0_intervals: Array[Dictionary] = _partition_tier_intervals(
		poly_len, tier0_openings, resolved_openings, target_span_m, "recessed_vault"
	)

	var tiers_out: Array = []
	var bays_out: Array = []
	var solid_out: Array = []
	var pilasters_out: Array = []
	var buttresses_out: Array = []
	var balustrades_out: Array = []
	var balconies_out: Array = []
	var scuppers_out: Array = []
	var stringcourses_out: Array = []
	var pier_stations_raw: Array[float] = []
	var solid_counter: int = 0
	var bal_counter: int = 0

	for t_idx: int in range(tier_bands.size()):
		var t_lo_m: float = tier_bands[t_idx].x
		var t_hi_m: float = tier_bands[t_idx].y
		var tier_h_m: float = maxf(t_hi_m - t_lo_m, 2.5)
		var default_blind: String = "recessed_niche_gallery" if (tier_count >= 2 and t_idx + 1 == tier_bands.size()) else "recessed_vault"

		var tier_intervals: Array[Dictionary] = []
		if t_idx == 0:
			tier_intervals = tier0_intervals
		else:
			var t_ops: Array[int] = []
			for oi: int in range(resolved_openings.size()):
				if int(resolved_openings[oi]["tier_index"]) == t_idx:
					t_ops.append(oi)
			if t_ops.is_empty():
				for iv0: Dictionary in tier0_intervals:
					var k0: String = str(iv0["kind"])
					tier_intervals.append({
						"s_start": float(iv0["s_start"]),
						"s_end": float(iv0["s_end"]),
						"kind": default_blind if _is_monumental_kind(k0) else "buttressed_solid_bay",
						"opening_slot_idx": -1,
					})
			else:
				tier_intervals = _partition_tier_intervals(poly_len, t_ops, resolved_openings, target_span_m, default_blind)

		var prev_end_s: float = 0.0
		var t_monumental: int = 0
		var t_passable: int = 0
		var t_recessed: int = 0

		for b_idx: int in range(tier_intervals.size()):
			var iv: Dictionary = tier_intervals[b_idx]
			var s_start: float = float(iv["s_start"])
			var s_end: float = float(iv["s_end"])
			var bkind: String = str(iv["kind"])

			if s_start > prev_end_s + 0.05:
				if t_idx == 0:
					pier_stations_raw.append(0.5 * (prev_end_s + s_start))
				var f0: Dictionary = _sample_polyline_frame(poly, stations, prev_end_s, outward_sign)
				var f1: Dictionary = _sample_polyline_frame(poly, stations, s_start, outward_sign)
				var p0: Vector2 = f0["pos"] as Vector2
				var p1: Vector2 = f1["pos"] as Vector2
				var n0: Vector2 = f0["out"] as Vector2
				solid_counter += 1
				solid_out.append({
					"id": "%s_t%d_pier_%03d" % [run_id, t_idx, solid_counter],
					"tier_index": t_idx,
					"station_range_m": [prev_end_s, s_start],
					"start_xz_q": [_m_to_q(p0.x), _m_to_q(p0.y)],
					"end_xz_q": [_m_to_q(p1.x), _m_to_q(p1.y)],
					"outward_normal_xz": [n0.x, n0.y],
					"lo_y_q": _m_to_q(base_y if t_idx == 0 else t_lo_m),
					"hi_y_q": _m_to_q(t_hi_m),
					"front_inset_m": 0.0,
					"thickness_m": wall_thick_m,
				})

			var bay_id: String = "%s_t%d_b%03d" % [run_id, t_idx, b_idx]
			var fs: Dictionary = _sample_polyline_frame(poly, stations, s_start, outward_sign)
			var fe: Dictionary = _sample_polyline_frame(poly, stations, s_end, outward_sign)
			var fm: Dictionary = _sample_polyline_frame(poly, stations, 0.5 * (s_start + s_end), outward_sign)
			var p_start: Vector2 = fs["pos"] as Vector2
			var p_end: Vector2 = fe["pos"] as Vector2
			var p_mid: Vector2 = fm["pos"] as Vector2
			var chord: Vector2 = p_end - p_start
			var tang: Vector2 = chord.normalized() if chord.length() > 1e-5 else (fm["tan"] as Vector2)
			var out_n: Vector2 = Vector2(-tang.y * outward_sign, tang.x * outward_sign)

			var span_w: float = maxf(s_end - s_start, 0.5)
			var ring_d: float = clampf(span_w * 0.075, 0.50, 0.85)
			var key_proj: float = clampf(ring_d * 0.25, 0.12, 0.22)
			var v_cnt: int = 15 if span_w >= 9.5 else (13 if span_w >= 7.5 else 11)

			if bkind == "passable_arch":
				t_monumental += 1
				t_passable += 1
				var slot: Dictionary = resolved_openings[int(iv["opening_slot_idx"])]
				var sill_y: float = maxf(float(slot["floor_y_m"]), base_y if t_idx == 0 else t_lo_m)
				var max_crown: float = maxf(t_hi_m - ring_d, sill_y + 2.5)
				var desired_crown: float = maxf(sill_y + float(slot["clear_height_m"]), sill_y + min_headroom_m)
				var crown_y: float = maxf(minf(desired_crown, max_crown), sill_y + 2.25)
				var extrados_y: float = minf(crown_y + ring_d, t_hi_m)
				var clear_h: float = maxf(crown_y - sill_y, 2.0)
				var arch_rise: float = maxf(minf(0.42 * span_w, 0.45 * clear_h), 1.2)
				var spring_y: float = maxf(crown_y - arch_rise, sill_y + 1.8)
				var in_dir: Vector2 = -out_n
				if slot.has("passage_dir_xz") and slot["passage_dir_xz"] is Vector2:
					var rd: Vector2 = (slot["passage_dir_xz"] as Vector2).normalized()
					in_dir = -rd if rd.dot(-out_n) < 0.0 else rd

				if t_hi_m > crown_y + 0.02:
					solid_counter += 1
					solid_out.append({
						"id": "%s_t%d_spandrel_%03d" % [run_id, t_idx, solid_counter],
						"tier_index": t_idx,
						"station_range_m": [s_start, s_end],
						"start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
						"end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
						"outward_normal_xz": [out_n.x, out_n.y],
						"lo_y_q": _m_to_q(crown_y),
						"hi_y_q": _m_to_q(t_hi_m),
						"front_inset_m": 0.0,
						"thickness_m": wall_thick_m,
					})

				bays_out.append({
					"id": bay_id,
					"tier_index": t_idx,
					"bay_index": b_idx,
					"kind": "passable_arch",
					"opening_id": str(slot["opening_id"]),
					"opening_kind": str(slot["kind"]),
					"station_range_m": [s_start, s_end],
					"span_start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
					"span_end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
					"center_xz_q": [_m_to_q(p_mid.x), _m_to_q(p_mid.y)],
					"tangent_xz": [tang.x, tang.y],
					"outward_normal_xz": [out_n.x, out_n.y],
					"span_width_m": span_w,
					"recess_depth_m": wall_thick_m,
					"solid_backing_thickness_m": 0.0,
					"has_solid_backing": false,
					"sill_y_q": _m_to_q(sill_y),
					"springing_y_q": _m_to_q(spring_y),
					"crown_y_q": _m_to_q(crown_y),
					"extrados_top_y_q": _m_to_q(extrados_y),
					"clear_height_q": _m_to_q(clear_h),
					"voussoir_count": v_cnt,
					"voussoir_ring_depth_q": _m_to_q(ring_d),
					"keystone_projection_q": _m_to_q(key_proj),
					"passable_clearance": {
						"opening_id": str(slot["opening_id"]),
						"bay_id": bay_id,
						"station_range_m": [s_start, s_end],
						"floor_y_q": _m_to_q(sill_y),
						"crown_y_q": _m_to_q(crown_y),
						"entry_center_xyz_q": [_m_to_q(p_mid.x), _m_to_q(sill_y), _m_to_q(p_mid.y)],
						"exit_center_xyz_q": [_m_to_q(p_mid.x + in_dir.x * through_depth_m), _m_to_q(sill_y), _m_to_q(p_mid.y + in_dir.y * through_depth_m)],
						"passage_dir_xz": [in_dir.x, in_dir.y],
						"clear_width_q": _m_to_q(span_w),
						"clear_height_q": _m_to_q(clear_h),
						"clear_through_depth_q": _m_to_q(through_depth_m),
						"blocking_solid_count": 0,
					},
				})
			elif bkind == "recessed_vault" or bkind == "recessed_niche_gallery":
				t_monumental += 1
				t_recessed += 1
				var sill_y: float = t_lo_m
				var crown_y: float = maxf(t_hi_m - ring_d - 0.15, sill_y + tier_h_m * 0.68)
				var extrados_y: float = minf(crown_y + ring_d, t_hi_m)
				var clear_h: float = maxf(crown_y - sill_y, 2.0)
				var arch_rise: float = maxf(minf(0.38 * span_w, 0.42 * clear_h), 1.0)
				var spring_y: float = maxf(crown_y - arch_rise, sill_y + 1.2)
				var back_thick: float = maxf(wall_thick_m - recess_depth_m, ARCADE_MIN_BLIND_BACKING_M)

				solid_counter += 1
				solid_out.append({
					"id": "%s_t%d_vault_back_%03d" % [run_id, t_idx, solid_counter],
					"tier_index": t_idx,
					"station_range_m": [s_start, s_end],
					"start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
					"end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
					"outward_normal_xz": [out_n.x, out_n.y],
					"lo_y_q": _m_to_q(sill_y),
					"hi_y_q": _m_to_q(t_hi_m),
					"front_inset_m": recess_depth_m,
					"thickness_m": back_thick,
				})

				if bkind == "recessed_niche_gallery":
					bal_counter += 1
					balustrades_out.append({
						"id": "%s_bal_gal_%03d" % [run_id, bal_counter],
						"tier_index": t_idx,
						"station_range_m": [s_start, s_end],
						"start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
						"end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
						"outward_normal_xz": [out_n.x, out_n.y],
						"base_y_q": _m_to_q(sill_y),
						"top_y_q": _m_to_q(sill_y + ARCADE_BALUSTRADE_HEIGHT_M),
						"thickness_q": 700,
						"baluster_spacing_q": 600,
						"newel_post_count": 2,
						"is_crest_parapet": false,
					})

				bays_out.append({
					"id": bay_id,
					"tier_index": t_idx,
					"bay_index": b_idx,
					"kind": bkind,
					"station_range_m": [s_start, s_end],
					"span_start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
					"span_end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
					"center_xz_q": [_m_to_q(p_mid.x), _m_to_q(p_mid.y)],
					"tangent_xz": [tang.x, tang.y],
					"outward_normal_xz": [out_n.x, out_n.y],
					"span_width_m": span_w,
					"recess_depth_m": recess_depth_m,
					"solid_backing_thickness_m": back_thick,
					"has_solid_backing": true,
					"sill_y_q": _m_to_q(sill_y),
					"springing_y_q": _m_to_q(spring_y),
					"crown_y_q": _m_to_q(crown_y),
					"extrados_top_y_q": _m_to_q(extrados_y),
					"clear_height_q": _m_to_q(clear_h),
					"voussoir_count": v_cnt,
					"voussoir_ring_depth_q": _m_to_q(ring_d),
					"keystone_projection_q": _m_to_q(key_proj),
				})
			else:
				solid_counter += 1
				solid_out.append({
					"id": "%s_t%d_solid_%03d" % [run_id, t_idx, solid_counter],
					"tier_index": t_idx,
					"station_range_m": [s_start, s_end],
					"start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
					"end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
					"outward_normal_xz": [out_n.x, out_n.y],
					"lo_y_q": _m_to_q(t_lo_m),
					"hi_y_q": _m_to_q(t_hi_m),
					"front_inset_m": 0.0,
					"thickness_m": wall_thick_m,
				})
				bays_out.append({
					"id": bay_id,
					"tier_index": t_idx,
					"bay_index": b_idx,
					"kind": "buttressed_solid_bay",
					"station_range_m": [s_start, s_end],
					"span_start_xz_q": [_m_to_q(p_start.x), _m_to_q(p_start.y)],
					"span_end_xz_q": [_m_to_q(p_end.x), _m_to_q(p_end.y)],
					"center_xz_q": [_m_to_q(p_mid.x), _m_to_q(p_mid.y)],
					"tangent_xz": [tang.x, tang.y],
					"outward_normal_xz": [out_n.x, out_n.y],
					"span_width_m": span_w,
					"recess_depth_m": 0.0,
					"solid_backing_thickness_m": wall_thick_m,
					"has_solid_backing": true,
					"sill_y_q": _m_to_q(t_lo_m),
					"springing_y_q": _m_to_q(t_hi_m),
					"crown_y_q": _m_to_q(t_hi_m),
					"extrados_top_y_q": _m_to_q(t_hi_m),
					"clear_height_q": 0,
					"voussoir_count": 0,
				})

			prev_end_s = s_end

		if poly_len > prev_end_s + 0.05:
			if t_idx == 0:
				pier_stations_raw.append(0.5 * (prev_end_s + poly_len))
			var fp0: Dictionary = _sample_polyline_frame(poly, stations, prev_end_s, outward_sign)
			var fp1: Dictionary = _sample_polyline_frame(poly, stations, poly_len, outward_sign)
			var pp0: Vector2 = fp0["pos"] as Vector2
			var pp1: Vector2 = fp1["pos"] as Vector2
			var pn0: Vector2 = fp0["out"] as Vector2
			solid_counter += 1
			solid_out.append({
				"id": "%s_t%d_endpier_%03d" % [run_id, t_idx, solid_counter],
				"tier_index": t_idx,
				"station_range_m": [prev_end_s, poly_len],
				"start_xz_q": [_m_to_q(pp0.x), _m_to_q(pp0.y)],
				"end_xz_q": [_m_to_q(pp1.x), _m_to_q(pp1.y)],
				"outward_normal_xz": [pn0.x, pn0.y],
				"lo_y_q": _m_to_q(base_y if t_idx == 0 else t_lo_m),
				"hi_y_q": _m_to_q(t_hi_m),
				"front_inset_m": 0.0,
				"thickness_m": wall_thick_m,
			})

		var is_top_cornice: bool = (t_idx + 1 == tier_bands.size())
		var sc_hi_m: float = maxf(top_y, t_hi_m + cornice_h) if is_top_cornice else (t_hi_m + string_h)
		var sc_proj_m: float = ARCADE_CORNICE_PROJECTION_M if is_top_cornice else 0.35
		for si: int in range(poly.size() - 1):
			var sa: Vector2 = poly[si]
			var sb: Vector2 = poly[si + 1]
			var sd: Vector2 = sb - sa
			if sd.length() < 0.1:
				continue
			var st2: Vector2 = sd.normalized()
			var sn2 := Vector2(-st2.y * outward_sign, st2.x * outward_sign)
			stringcourses_out.append({
				"tier_index": t_idx,
				"start_xz_q": [_m_to_q(sa.x), _m_to_q(sa.y)],
				"end_xz_q": [_m_to_q(sb.x), _m_to_q(sb.y)],
				"outward_normal_xz": [sn2.x, sn2.y],
				"lo_y_q": _m_to_q(t_hi_m),
				"hi_y_q": _m_to_q(sc_hi_m),
				"projection_q": _m_to_q(sc_proj_m),
				"is_top_cornice": is_top_cornice,
			})

		tiers_out.append({
			"tier_index": t_idx,
			"lo_y_q": _m_to_q(t_lo_m),
			"hi_y_q": _m_to_q(t_hi_m),
			"bay_count": tier_intervals.size(),
			"monumental_arch_count": t_monumental,
			"passable_arch_count": t_passable,
			"recessed_vault_count": t_recessed,
			"max_blank_run_m": _compute_intervals_max_blank_m(poly_len, tier_intervals),
		})

	# Deduplicate pier stations
	pier_stations_raw.sort()
	var pier_stations: Array[float] = []
	for ps: float in pier_stations_raw:
		if pier_stations.is_empty() or absf(ps - pier_stations[pier_stations.size() - 1]) > 0.4:
			pier_stations.append(ps)
	if pier_stations.is_empty():
		pier_stations.append(0.5)
		pier_stations.append(maxf(poly_len - 0.5, 0.5))

	# Engaged pilasters
	for pi: int in range(pier_stations.size()):
		var ps: float = pier_stations[pi]
		var pf: Dictionary = _sample_polyline_frame(poly, stations, ps, outward_sign)
		var pp: Vector2 = pf["pos"] as Vector2
		var pt: Vector2 = pf["tan"] as Vector2
		var pn: Vector2 = pf["out"] as Vector2
		pilasters_out.append({
			"id": "%s_pilaster_%03d" % [run_id, pi],
			"station_m": ps,
			"center_xz_q": [_m_to_q(pp.x), _m_to_q(pp.y)],
			"tangent_xz": [pt.x, pt.y],
			"outward_normal_xz": [pn.x, pn.y],
			"width_q": _m_to_q(ARCADE_DEFAULT_PIER_WIDTH_M),
			"projection_q": _m_to_q(0.35),
			"base_y_q": _m_to_q(base_y - embed_m),
			"top_y_q": _m_to_q(top_y),
			"has_capital": true,
			"has_plinth_base": true,
		})

	# Raking stepped buttresses
	var last_bt_s: float = -buttress_spacing_m
	var bt_base_proj: float = clampf(total_h * 0.095, 1.25, 2.80)
	var bt_top_proj: float = clampf(bt_base_proj * 0.42, 0.55, 1.20)
	var bt_steps: int = clampi(tier_count + 1, 2, 4)
	for pi: int in range(pier_stations.size()):
		var ps: float = pier_stations[pi]
		var inside_opening: bool = false
		var flanks_portal: bool = false
		for ro: Dictionary in resolved_openings:
			if ps > float(ro["s_start"]) + 0.2 and ps < float(ro["s_end"]) - 0.2:
				inside_opening = true
				break
			if absf(ps - float(ro["s_start"])) <= 2.2 or absf(ps - float(ro["s_end"])) <= 2.2:
				flanks_portal = true
		if inside_opening:
			continue
		var at_end: bool = (pi == 0 or pi + 1 == pier_stations.size())
		if not (at_end or flanks_portal or (ps - last_bt_s >= buttress_spacing_m - 0.5)):
			continue
		var bf: Dictionary = _sample_polyline_frame(poly, stations, ps, outward_sign)
		var bp: Vector2 = bf["pos"] as Vector2
		var bn: Vector2 = bf["out"] as Vector2
		buttresses_out.append({
			"id": "%s_buttress_%03d" % [run_id, buttresses_out.size()],
			"station_m": ps,
			"base_xz_q": [_m_to_q(bp.x), _m_to_q(bp.y)],
			"outward_normal_xz": [bn.x, bn.y],
			"width_q": _m_to_q(1.40),
			"base_projection_q": _m_to_q(bt_base_proj),
			"top_projection_q": _m_to_q(bt_top_proj),
			"base_y_q": _m_to_q(base_y - embed_m),
			"top_y_q": _m_to_q(maxf(top_y - cornice_h, base_y + 1.5)),
			"step_count": bt_steps,
			"exposed_gap_q": 0,
		})
		last_bt_s = ps

	# Crest balustrade
	var seg_s: float = 0.0
	for si: int in range(poly.size() - 1):
		var sa: Vector2 = poly[si]
		var sb: Vector2 = poly[si + 1]
		var slen: float = sa.distance_to(sb)
		if slen < 0.25:
			continue
		var st2: Vector2 = (sb - sa) / slen
		var sn2 := Vector2(-st2.y * outward_sign, st2.x * outward_sign)
		bal_counter += 1
		balustrades_out.append({
			"id": "%s_bal_crest_%03d" % [run_id, bal_counter],
			"tier_index": maxi(tier_count - 1, 0),
			"station_range_m": [seg_s, seg_s + slen],
			"start_xz_q": [_m_to_q(sa.x), _m_to_q(sa.y)],
			"end_xz_q": [_m_to_q(sb.x), _m_to_q(sb.y)],
			"outward_normal_xz": [sn2.x, sn2.y],
			"base_y_q": _m_to_q(top_y),
			"top_y_q": _m_to_q(top_y + ARCADE_BALUSTRADE_HEIGHT_M),
			"thickness_q": 900,
			"baluster_spacing_q": 600,
			"newel_post_count": maxi(int(ceil(slen / target_span_m)) + 1, 2),
			"is_crest_parapet": true,
		})
		seg_s += slen

	# Corbelled balconies on tall multi-tier walls
	if poly_len >= 20.0 and total_h >= 10.0:
		var b_tier_idx: int = maxi(tier_bands.size() - 2, 0)
		var deck_y: float = (tier_bands[b_tier_idx].y + string_h) if tier_bands.size() >= 2 else top_y
		var b_proj: float = 1.95
		var cands: Array[Vector2] = []
		for ro: Dictionary in resolved_openings:
			cands.append(Vector2(0.5 * (float(ro["s_start"]) + float(ro["s_end"])), clampf(float(ro["s_end"]) - float(ro["s_start"]), 6.0, 12.0)))
		var arch_i: int = 0
		for b_v: Variant in bays_out:
			var bd: Dictionary = b_v as Dictionary
			if int(bd["tier_index"]) == 0 and _is_monumental_kind(str(bd["kind"])):
				if arch_i % 4 == 1:
					var sr: Array = bd["station_range_m"] as Array
					var smid: float = 0.5 * (float(sr[0]) + float(sr[1]))
					var far_enough: bool = true
					for cc: Vector2 in cands:
						if absf(cc.x - smid) < 18.0:
							far_enough = false
							break
					if far_enough:
						cands.append(Vector2(smid, clampf(float(bd["span_width_m"]), 6.0, 10.0)))
				arch_i += 1
		for cc: Vector2 in cands:
			var s0: float = maxf(cc.x - 0.5 * cc.y, 0.5)
			var s1: float = minf(cc.x + 0.5 * cc.y, poly_len - 0.5)
			if s1 - s0 < 4.0:
				continue
			var alen: float = s1 - s0
			var cf: Dictionary = _sample_polyline_frame(poly, stations, cc.x, outward_sign)
			var cp: Vector2 = cf["pos"] as Vector2
			var ct: Vector2 = cf["tan"] as Vector2
			var cn: Vector2 = cf["out"] as Vector2
			balconies_out.append({
				"id": "%s_balcony_%03d" % [run_id, balconies_out.size()],
				"tier_index": b_tier_idx,
				"station_range_m": [s0, s1],
				"center_xz_q": [_m_to_q(cp.x), _m_to_q(cp.y)],
				"tangent_xz": [ct.x, ct.y],
				"outward_normal_xz": [cn.x, cn.y],
				"length_q": _m_to_q(alen),
				"projection_q": _m_to_q(b_proj),
				"deck_y_q": _m_to_q(deck_y),
				"slab_thickness_q": 900,
				"corbel_count": clampi(int(round(alen / 1.4)), 4, 10),
				"has_balustrade": true,
			})
			var pl: Vector2 = cp - ct * (0.5 * alen) + cn * b_proj
			var pr: Vector2 = cp + ct * (0.5 * alen) + cn * b_proj
			bal_counter += 1
			balustrades_out.append({
				"id": "%s_bal_overlook_%03d" % [run_id, bal_counter],
				"tier_index": b_tier_idx,
				"station_range_m": [s0, s1],
				"start_xz_q": [_m_to_q(pl.x), _m_to_q(pl.y)],
				"end_xz_q": [_m_to_q(pr.x), _m_to_q(pr.y)],
				"outward_normal_xz": [cn.x, cn.y],
				"base_y_q": _m_to_q(deck_y),
				"top_y_q": _m_to_q(deck_y + ARCADE_BALUSTRADE_HEIGHT_M),
				"thickness_q": 700,
				"baluster_spacing_q": 600,
				"newel_post_count": 3,
				"is_crest_parapet": false,
			})

	# Drainage scuppers (dry by default)
	for t_idx: int in range(tier_bands.size()):
		var inv_y: float = tier_bands[t_idx].y + 0.08
		var last_sc_s: float = -ARCADE_SCUPPER_INTERVAL_M
		for ps: float in pier_stations:
			if ps - last_sc_s < ARCADE_SCUPPER_INTERVAL_M - 1.5:
				continue
			var sf: Dictionary = _sample_polyline_frame(poly, stations, ps, outward_sign)
			var sp: Vector2 = sf["pos"] as Vector2
			var sn: Vector2 = sf["out"] as Vector2
			scuppers_out.append({
				"id": "%s_t%d_scupper_%03d" % [run_id, t_idx, scuppers_out.size()],
				"tier_index": t_idx,
				"station_m": ps,
				"outlet_xz_q": [_m_to_q(sp.x), _m_to_q(sp.y)],
				"outward_normal_xz": [sn.x, sn.y],
				"invert_y_q": _m_to_q(inv_y),
				"projection_q": 1100,
				"channel_width_q": 500,
				"dry_by_default": true,
			})
			last_sc_s = ps
		if scuppers_out.is_empty():
			var smf: Dictionary = _sample_polyline_frame(poly, stations, 0.5 * poly_len, outward_sign)
			var smp: Vector2 = smf["pos"] as Vector2
			var smn: Vector2 = smf["out"] as Vector2
			scuppers_out.append({
				"id": "%s_t%d_scupper_000" % [run_id, t_idx],
				"tier_index": t_idx,
				"station_m": 0.5 * poly_len,
				"outlet_xz_q": [_m_to_q(smp.x), _m_to_q(smp.y)],
				"outward_normal_xz": [smn.x, smn.y],
				"invert_y_q": _m_to_q(inv_y),
				"projection_q": 1100,
				"channel_width_q": 500,
				"dry_by_default": true,
			})

	# Footing steps dropping flush to threshold elevation beneath Tier-0 passable openings
	var footing_steps_out: Array = _solve_footing_steps(
		poly, stations, poly_len, outward_sign, base_y, arcade_lo, wall_thick_m, embed_m, resolved_openings
	)

	var poly_q: Array = []
	for pt: Vector2 in poly:
		poly_q.append([_m_to_q(pt.x), _m_to_q(pt.y)])

	var max_blank_solved: float = 0.0
	for tr_v: Variant in tiers_out:
		max_blank_solved = maxf(max_blank_solved, float((tr_v as Dictionary).get("max_blank_run_m", 0.0)))

	var result: Dictionary = {
		"id": run_id,
		"source_wall_id": str(spec.get("source_wall_id", run_id)),
		"district_id": district_id,
		"material_palette": material_palette,
		"polyline_xz_q": poly_q,
		"outward_normal_sign": outward_sign,
		"wall_thickness_q": _m_to_q(wall_thick_m),
		"base_elevation_q": _m_to_q(base_y),
		"top_elevation_q": _m_to_q(top_y),
		"arch_profile": _normalize_arch_profile(spec.get("arch_profile", spec.get("archStyle", "semicircular"))),
		"tiers": tiers_out,
		"bays": bays_out,
		"solid_backing_segments": solid_out,
		"pilasters": pilasters_out,
		"buttresses": buttresses_out,
		"balustrades": balustrades_out,
		"balconies": balconies_out,
		"scuppers": scuppers_out,
		"stringcourses": stringcourses_out,
		"footing_steps": footing_steps_out,
		"metrics": {
			"total_length_m": poly_len,
			"total_height_m": total_h,
			"tier_count": tiers_out.size(),
			"total_bay_count": bays_out.size(),
			"max_contiguous_blank_run_m": max_blank_solved,
		},
		"owner_id": int(spec.get("owner_id", 0)),
	}

	# Preserve rock seam / cliff boundary controls from input spec if supplied
	for k: String in [
		"retaining_contact_y",
		"retaining_contact_y_q",
		"natural_rock_contact_y",
		"natural_rock_profile",
		"rock_outcrop_exclusions",
		"crenellated",
	]:
		if spec.has(k):
			result[k] = spec[k]

	return result


# ============================================================================
# Architectural Geometry Builders (Zero Flat Quads, Zero Blocked Openings)
# ============================================================================

static func _build_footing_steps(footing_steps: Array, ctx: Dictionary) -> int:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var collider_specs: Array[Dictionary] = ctx["collider_specs"] as Array[Dictionary]
	var wall_thick_m: float = float(ctx["wall_thick_m"])
	var outward_sign: float = float(ctx["outward_sign"])
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var foot_col: Color = pal["footing"] as Color
	var trim_col: Color = pal["trim"] as Color
	var passable_slots: Array[Dictionary] = ctx["passable_slots"] as Array[Dictionary]

	var count: int = 0
	for fi: int in range(footing_steps.size()):
		var f_raw: Variant = footing_steps[fi]
		if not (f_raw is Dictionary):
			continue
		var fd: Dictionary = f_raw as Dictionary
		var p0: Vector2 = _parse_xz_from_dict(fd, "start_xz_q", "start_xz")
		var p1: Vector2 = _parse_xz_from_dict(fd, "end_xz_q", "end_xz")
		var delta: Vector2 = p1 - p0
		var slen: float = delta.length()
		if slen < 0.08:
			continue
		var sr: Array = fd.get("station_range_m", [0.0, slen]) as Array
		var s0: float = float(sr[0]) if sr.size() >= 2 else 0.0
		var s1: float = float(sr[1]) if sr.size() >= 2 else slen
		var s_mid: float = 0.5 * (s0 + s1)
		var mid2: Vector2 = (p0 + p1) * 0.5
		if _station_excluded_by_rock(ctx, s0, s1, mid2):
			continue

		var tang2: Vector2 = delta / slen
		var out2 := Vector2(-tang2.y * outward_sign, tang2.x * outward_sign)
		var f_base: float = _read_q_or_m(fd, "footing_base_y_q", "footing_base_y_m", float(ctx["base_y"]) - ARCADE_DEFAULT_FOOTING_EMBED_M)
		var f_top: float = _read_q_or_m(fd, "plinth_top_y_q", "plinth_top_y_m", float(ctx["base_y"]) + 0.90)
		var f_width: float = maxf(_read_q_or_m(fd, "footing_width_q", "footing_width_m", wall_thick_m + 0.60), wall_thick_m + 0.24)

		# Hard passable threshold guard: footing plinth NEVER rises above passable arch floor_y!
		var is_threshold: bool = false
		for po: Dictionary in passable_slots:
			var ps0: float = float(po["station_start_m"])
			var ps1: float = float(po["station_end_m"])
			if s0 < ps1 - 0.01 and s1 > ps0 + 0.01:
				var pf_y: float = float(po["floor_y_m"])
				if f_top > pf_y:
					f_top = pf_y
				is_threshold = true

		# Natural rock seam preservation: clip footing base cleanly above sloped retaining_contact_y
		var margin_s: float = 0.05
		var clamped_y: Vector2 = _clip_y_interval_to_rock_contact(ctx, s0 - margin_s, s1 + margin_s, p0 - tang2 * margin_s, p1 + tang2 * margin_s, f_base, f_top)
		if clamped_y.y <= clamped_y.x + 0.04:
			continue
		f_base = clamped_y.x
		f_top = clamped_y.y
		var fh: float = f_top - f_base

		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)
		var d_ctr: float = -wall_thick_m * 0.5
		var pos_ctr2: Vector2 = mid2 + out2 * d_ctr
		var draw_len: float = slen + 0.02

		if is_threshold:
			# Flush dressed flagstone threshold apron under passable portal (walkable, zero curb!)
			var apron_h: float = minf(fh, 0.45)
			var apron_lo: float = f_top - apron_h
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, Vector3(pos_ctr2.x, apron_lo + apron_h * 0.5, pos_ctr2.y)),
				Vector3(f_width, apron_h, draw_len),
				trim_col.darkened(0.04),
				Vector2(9.0, 0.75),
				1.0,
				ctx
			)
			if apron_lo > f_base + 0.05:
				var sub_h: float = apron_lo - f_base
				_append_ashlar_box(
					st_ashlar,
					Transform3D(box_basis, Vector3(pos_ctr2.x, f_base + sub_h * 0.5, pos_ctr2.y)),
					Vector3(f_width + 0.16, sub_h, draw_len),
					foot_col,
					Vector2(zone_mat_id, 0.0),
					0.96,
					ctx
				)
		else:
			# Two-tier stepped battered ashlar base plinth + chamfered water-table cap molding
			var lower_h: float = fh * 0.58
			var upper_h: float = maxf(fh - lower_h - 0.14, 0.0)
			_append_ashlar_box(
				st_ashlar,
				Transform3D(box_basis, Vector3(pos_ctr2.x, f_base + lower_h * 0.5, pos_ctr2.y)),
				Vector3(f_width + 0.18, lower_h, draw_len),
				foot_col,
				Vector2(zone_mat_id, 0.0),
				0.96,
				ctx
			)
			if upper_h >= 0.06:
				_append_ashlar_box(
					st_ashlar,
					Transform3D(box_basis, Vector3(pos_ctr2.x, f_base + lower_h + upper_h * 0.5, pos_ctr2.y)),
					Vector3(f_width, upper_h, draw_len),
					foot_col.lightened(0.05),
					Vector2(zone_mat_id, 0.0),
					0.98,
					ctx
				)
			var cap_h: float = minf(0.14, fh * 0.35)
			var cap_ctr2: Vector2 = pos_ctr2 + out2 * 0.05
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, Vector3(cap_ctr2.x, f_top - cap_h * 0.5, cap_ctr2.y)),
				Vector3(f_width + 0.14, cap_h, draw_len + 0.02),
				trim_col,
				Vector2(9.0, 0.50),
				1.0,
				ctx
			)

		collider_specs.append({
			"name": "ArcadeFootingCol_%03d" % count,
			"transform": Transform3D(box_basis, Vector3(pos_ctr2.x, f_base + fh * 0.5, pos_ctr2.y)),
			"size": Vector3(f_width, fh, slen),
		})
		count += 1
	return count


static func _build_solid_backing_segments(solid_segs: Array, _parsed_bays: Array[Dictionary], ctx: Dictionary) -> void:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var collider_specs: Array[Dictionary] = ctx["collider_specs"] as Array[Dictionary]
	var wall_thick_m: float = float(ctx["wall_thick_m"])
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var stone_col: Color = pal["stone"] as Color
	var dark_stone: Color = pal["recess_back"] as Color
	var trim_col: Color = pal["trim"] as Color
	var passable_slots: Array[Dictionary] = ctx["passable_slots"] as Array[Dictionary]

	for si: int in range(solid_segs.size()):
		var s_raw: Variant = solid_segs[si]
		if not (s_raw is Dictionary):
			continue
		var sd: Dictionary = s_raw as Dictionary
		var p0: Vector2 = _parse_xz_from_dict(sd, "start_xz_q", "start_xz")
		var p1: Vector2 = _parse_xz_from_dict(sd, "end_xz_q", "end_xz")
		var delta: Vector2 = p1 - p0
		var slen: float = delta.length()
		if slen < 0.04:
			continue

		var sr: Array = sd.get("station_range_m", [0.0, slen]) as Array
		var s_lo: float = float(sr[0]) if sr.size() >= 2 else 0.0
		var s_hi: float = float(sr[1]) if sr.size() >= 2 else slen
		var s_mid: float = 0.5 * (s_lo + s_hi)
		var mid2: Vector2 = (p0 + p1) * 0.5
		if _station_excluded_by_rock(ctx, s_lo, s_hi, mid2):
			continue

		var lo_y: float = _read_q_or_m(sd, "lo_y_q", "lo_y_m", float(ctx["base_y"]))
		var hi_y: float = _read_q_or_m(sd, "hi_y_q", "hi_y_m", float(ctx["top_y"]))
		if hi_y <= lo_y + 0.04:
			continue

		# Defensive double-audit: NEVER emit solid backing inside ANY passable opening!
		var blocked_opening: bool = false
		for po: Dictionary in passable_slots:
			var ps0: float = float(po["station_start_m"])
			var ps1: float = float(po["station_end_m"])
			if s_lo < ps1 - 0.02 and s_hi > ps0 + 0.02:
				var pf_y: float = float(po["floor_y_m"])
				var pc_y: float = float(po["crown_y_m"])
				if lo_y < pc_y - 0.01 and hi_y > pf_y + 0.01:
					if hi_y > pc_y + 0.04:
						# Preserve only the safe spandrel header strictly above crown_y
						lo_y = pc_y
						ctx["passable_backing_clipped"] = int(ctx["passable_backing_clipped"]) + 1
					else:
						ctx["passable_backing_clipped"] = int(ctx["passable_backing_clipped"]) + 1
						blocked_opening = true
						break
		if blocked_opening or hi_y <= lo_y + 0.04:
			continue

		# Natural rock seam preservation: clip bottom cleanly above sloped retaining_contact_y
		var tang2: Vector2 = delta / slen
		var clamped_y: Vector2 = _clip_y_interval_to_rock_contact(ctx, s_lo - 0.06, s_hi + 0.06, p0 - tang2 * 0.06, p1 + tang2 * 0.06, lo_y, hi_y)
		if clamped_y.y <= clamped_y.x + 0.04:
			continue
		lo_y = clamped_y.x
		hi_y = clamped_y.y

		var front_inset: float = maxf(float(sd.get("front_inset_m", 0.0)), 0.0)
		var seg_thick: float = clampf(float(sd.get("thickness_m", wall_thick_m - front_inset)), 0.60, wall_thick_m + 1.0)
		var out2: Vector2 = _parse_normal_xz(sd.get("outward_normal_xz", [-tang2.y * float(ctx["outward_sign"]), tang2.x * float(ctx["outward_sign"])]))
		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var box_basis: Basis = _right_handed_basis(tang3)

		var d_ctr: float = -front_inset - seg_thick * 0.5
		var ctr2: Vector2 = mid2 + out2 * d_ctr
		var seg_h: float = hi_y - lo_y
		var is_recess_back: bool = front_inset >= 0.40
		var col_base: Color = dark_stone if is_recess_back else stone_col
		var ao_alpha: float = 0.72 if is_recess_back else 1.0

		# Avoid overhanging past pier boundaries adjacent to passable openings
		var touches_passable: bool = false
		for po: Dictionary in passable_slots:
			if absf(s_hi - float(po["station_start_m"])) < 0.25 or absf(s_lo - float(po["station_end_m"])) < 0.25:
				touches_passable = true
				break
		var draw_slen: float = slen if touches_passable else (slen + 0.01)

		# Coursed ashlar masonry courses (never one giant featureless quad!)
		var course_count: int = clampi(int(ceil(seg_h / 2.2)), 1, 8)
		var ch: float = seg_h / float(course_count)
		var fast_solid: bool = (
			(not st_ashlar.rock_audit_enabled or lo_y >= st_ashlar.rock_max_y - 0.015)
			and ch > 0.01 and draw_slen > 0.01 and seg_thick > 0.01
		)
		var uv_stone := Vector2(zone_mat_id, 0.0)
		var uv_trim := Vector2(9.0, 0.50)
		var ax_x: Vector3 = box_basis.x
		var ax_y: Vector3 = box_basis.y
		var ax_z: Vector3 = box_basis.z
		var c_even: Color = col_base.lightened(0.03)
		var c_odd: Color = col_base.darkened(0.025)
		var a_main: float = clampf(ao_alpha, 0.25, 1.0)
		var a_bot: float = clampf(ao_alpha * 0.86, 0.25, 1.0)
		var a_alt: float = clampf(ao_alpha * 0.96, 0.25, 1.0)
		var ce_t: Color = c_even.lightened(0.05)
		var ce_b: Color = c_even.darkened(0.12)
		var ce_a: Color = c_even.darkened(0.05)
		var co_t: Color = c_odd.lightened(0.05)
		var co_b: Color = c_odd.darkened(0.12)
		var co_a: Color = c_odd.darkened(0.05)
		var c_even_top := Color(ce_t.r, ce_t.g, ce_t.b, a_main)
		var c_even_bot := Color(ce_b.r, ce_b.g, ce_b.b, a_bot)
		var c_even_side := Color(c_even.r, c_even.g, c_even.b, a_main)
		var c_even_alt := Color(ce_a.r, ce_a.g, ce_a.b, a_alt)
		var c_odd_top := Color(co_t.r, co_t.g, co_t.b, a_main)
		var c_odd_bot := Color(co_b.r, co_b.g, co_b.b, a_bot)
		var c_odd_side := Color(c_odd.r, c_odd.g, c_odd.b, a_main)
		var c_odd_alt := Color(co_a.r, co_a.g, co_a.b, a_alt)
		var oy_c: Vector3 = ax_y * (ch * 0.5)
		var oz_c: Vector3 = ax_z * (draw_slen * 0.5)
		for ci: int in range(course_count):
			var cy0: float = lo_y + float(ci) * ch
			var use_even: bool = ((ci + si) % 2 == 0)
			# Keep recessed back face strictly at -front_inset (never proud into the carved cavity!)
			var relief_d: float = 0.0 if is_recess_back else (0.03 if (ci % 2 == 0) else 0.0)
			var c_ctr2: Vector2 = ctr2 + out2 * (relief_d * 0.5)
			if fast_solid:
				var ox_c: Vector3 = ax_x * ((seg_thick + relief_d) * 0.5)
				if use_even:
					st_ashlar.add_box_precomp(Vector3(c_ctr2.x, cy0 + ch * 0.5, c_ctr2.y), ox_c, oy_c, oz_c, ax_x, ax_y, ax_z, c_even_top, c_even_bot, c_even_side, c_even_alt, uv_stone)
				else:
					st_ashlar.add_box_precomp(Vector3(c_ctr2.x, cy0 + ch * 0.5, c_ctr2.y), ox_c, oy_c, oz_c, ax_x, ax_y, ax_z, c_odd_top, c_odd_bot, c_odd_side, c_odd_alt, uv_stone)
			else:
				_append_ashlar_box(
					st_ashlar,
					Transform3D(box_basis, Vector3(c_ctr2.x, cy0 + ch * 0.5, c_ctr2.y)),
					Vector3(seg_thick + relief_d, ch, draw_slen),
					c_even if use_even else c_odd,
					uv_stone,
					ao_alpha,
					ctx
				)
			# Subtle horizontal ashlar rustication band on tall piers
			if not is_recess_back and ci > 0 and slen <= 3.5 and seg_h >= 4.0:
				var band_ctr2: Vector2 = mid2 + out2 * 0.04
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, Vector3(band_ctr2.x, cy0, band_ctr2.y)),
					Vector3(0.10, 0.14, slen if touches_passable else (slen + 0.04)),
					trim_col,
					uv_trim,
					0.98,
					ctx
				)

		collider_specs.append({
			"name": "ArcadeSolidCol_%03d" % si,
			"transform": Transform3D(box_basis, Vector3(ctr2.x, lo_y + seg_h * 0.5, ctr2.y)),
			"size": Vector3(seg_thick, seg_h, slen),
		})


static func _build_passable_arch_bay(bay: Dictionary, ctx: Dictionary) -> void:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var st_vault: FastMeshAccumulator = ctx["st_vault"] as FastMeshAccumulator
	var wall_thick_m: float = float(ctx["wall_thick_m"])
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var stone_col: Color = pal["stone"] as Color
	var trim_col: Color = pal["trim"] as Color
	var soffit_col: Color = pal["soffit"] as Color
	var arch_profile: String = str(bay["arch_profile"])

	var mid2: Vector2 = bay["center_xz"] as Vector2
	var tang2: Vector2 = bay["tangent_xz"] as Vector2
	var out2: Vector2 = bay["outward_normal_xz"] as Vector2
	var span_w: float = float(bay["span_width_m"])
	var half_span: float = span_w * 0.5
	var sill_y: float = float(bay["sill_y_m"])
	var spring_y: float = float(bay["springing_y_m"])
	var crown_y: float = float(bay["crown_y_m"])
	var ring_d: float = float(bay["voussoir_ring_depth_m"])
	var key_proj: float = float(bay["keystone_projection_m"])
	var n_v: int = int(bay["voussoir_count"])
	var s_mid: float = float(bay["station_mid_m"])

	if _station_excluded_by_rock(ctx, float(bay["station_start_m"]), float(bay["station_end_m"]), mid2):
		return

	var tang3 := Vector3(tang2.x, 0.0, tang2.y)
	var out3 := Vector3(out2.x, 0.0, out2.y)
	var origin3 := Vector3(mid2.x, 0.0, mid2.y)
	var arch_samples: Dictionary = _precompute_arch_samples(half_span, spring_y, crown_y, n_v, arch_profile)

	# 1. Outer facade wedge voussoirs + projecting keystone (`d` from +proj to -0.55)
	var ring_band: float = minf(0.58, wall_thick_m * 0.25)
	_append_voussoir_arch_ring(
		st_ashlar, st_trim, st_vault,
		origin3, tang3, out3,
		half_span, spring_y, crown_y, ring_d, key_proj,
		0.0, -ring_band,
		n_v, arch_profile, true, false,
		stone_col, trim_col, soffit_col, zone_mat_id, ctx, arch_samples
	)

	# 2. Rear facade wedge voussoirs + projecting keystone (`d` from -wall_thick + ring_band to -wall_thick - proj)
	_append_voussoir_arch_ring(
		st_ashlar, st_trim, st_vault,
		origin3, tang3, out3,
		half_span, spring_y, crown_y, ring_d, key_proj,
		-wall_thick_m + ring_band, -wall_thick_m,
		n_v, arch_profile, false, true,
		stone_col, trim_col, soffit_col, zone_mat_id, ctx, arch_samples
	)

	# 3. Full-depth coffered barrel-vault tunnel ceiling (`d` from -ring_band to -wall_thick + ring_band)
	#    Transverse ribs sit flush AT `intrados_y`, coffered panels recess UPWARD (+0.07 m radially)
	#    so ZERO triangles EVER enter the passable clearance volume below intrados!
	_append_coffered_barrel_vault_tunnel(
		st_vault, st_trim,
		origin3, tang3, out3,
		half_span, spring_y, crown_y,
		-ring_band, -wall_thick_m + ring_band,
		n_v, arch_profile,
		soffit_col, trim_col.darkened(0.08), zone_mat_id, ctx, arch_samples
	)

	# 4. Exact curved haunch spandrel fill strictly ABOVE intrados (+0.04m inside ring) up to crown_y
	#    spanning full wall thickness (`0` triangles below intrados!)
	_append_arch_haunch_spandrel(
		st_ashlar,
		origin3, tang3, out3,
		half_span, spring_y, crown_y, crown_y,
		0.0, -wall_thick_m,
		n_v, arch_profile,
		stone_col, zone_mat_id, 0.98, ctx, arch_samples
	)

	# 5. Full-depth dressed portal jamb cheek walls (`u = +-half_span`, `y = sill_y .. spring_y`)
	#    Strictly AT the boundary `+-half_span` (normal facing inward into tunnel) -> ZERO clearance pinch!
	var jamb_lo: float = sill_y
	var p_b0: Vector2 = bay["span_start_xz"] as Vector2
	var p_b1: Vector2 = bay["span_end_xz"] as Vector2
	var jamb_clip: Vector2 = _clip_y_interval_to_rock_contact(ctx, float(bay["station_start_m"]), float(bay["station_end_m"]), p_b0, p_b1, jamb_lo, spring_y)
	if jamb_clip.y > jamb_clip.x + 0.05:
		jamb_lo = jamb_clip.x
		var j_hi: float = jamb_clip.y
		for sgn: float in [-1.0, 1.0]:
			var u_face: float = sgn * half_span
			var n_in: Vector3 = -tang3 * sgn
			var p_bf: Vector3 = origin3 + tang3 * u_face + Vector3(0.0, jamb_lo, 0.0)
			var p_tf: Vector3 = origin3 + tang3 * u_face + Vector3(0.0, j_hi, 0.0)
			var p_tb: Vector3 = p_tf - out3 * wall_thick_m
			var p_bb: Vector3 = p_bf - out3 * wall_thick_m
			_emit_quad_outward(st_vault, p_bf, p_bb, p_tb, p_tf, n_in, soffit_col.lightened(0.04), Vector2(zone_mat_id, 0.0), 0.78, ctx)
			# Molded impost capital collar mounted strictly OUTSIDE the clear span (on flanking pier face)
			var imp_u: float = sgn * (half_span + 0.24)
			var imp_ctr: Vector3 = origin3 + tang3 * imp_u + Vector3(0.0, spring_y - 0.14, 0.0) + out3 * 0.10
			var box_basis: Basis = _right_handed_basis(tang3)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, imp_ctr),
				Vector3(0.28, 0.28, 0.44),
				trim_col,
				Vector2(9.0, 0.50),
				1.0,
				ctx
			)


static func _build_recessed_vault_bay(bay: Dictionary, ctx: Dictionary) -> void:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var st_vault: FastMeshAccumulator = ctx["st_vault"] as FastMeshAccumulator
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var stone_col: Color = pal["stone"] as Color
	var trim_col: Color = pal["trim"] as Color
	var soffit_col: Color = pal["soffit"] as Color
	var arch_profile: String = str(bay["arch_profile"])

	var mid2: Vector2 = bay["center_xz"] as Vector2
	var tang2: Vector2 = bay["tangent_xz"] as Vector2
	var out2: Vector2 = bay["outward_normal_xz"] as Vector2
	var span_w: float = float(bay["span_width_m"])
	var half_span: float = span_w * 0.5
	var recess_d: float = clampf(float(bay["recess_depth_m"]), ARCADE_MIN_RECESS_DEPTH_M, ARCADE_MAX_RECESS_DEPTH_M)
	var sill_y: float = float(bay["sill_y_m"])
	var spring_y: float = float(bay["springing_y_m"])
	var crown_y: float = float(bay["crown_y_m"])
	var tier_hi_y: float = maxf(float(bay["tier_hi_y_m"]), crown_y + float(bay["voussoir_ring_depth_m"]))
	var ring_d: float = float(bay["voussoir_ring_depth_m"])
	var key_proj: float = float(bay["keystone_projection_m"])
	var n_v: int = int(bay["voussoir_count"])
	var s_mid: float = float(bay["station_mid_m"])

	if _station_excluded_by_rock(ctx, float(bay["station_start_m"]), float(bay["station_end_m"]), mid2):
		return

	# Natural rock seam check: if cliff rock rises above the entire bay, skip; otherwise clip sill cleanly
	var p_b0: Vector2 = bay["span_start_xz"] as Vector2
	var p_b1: Vector2 = bay["span_end_xz"] as Vector2
	var bay_clip: Vector2 = _clip_y_interval_to_rock_contact(ctx, float(bay["station_start_m"]) - 0.12, float(bay["station_end_m"]) + 0.12, p_b0 - tang2 * 0.12, p_b1 + tang2 * 0.12, sill_y, tier_hi_y)
	if bay_clip.y <= bay_clip.x + 0.50:
		return
	var eff_sill_y: float = bay_clip.x
	if eff_sill_y >= crown_y - 0.50:
		return
	var eff_spring_y: float = maxf(spring_y, eff_sill_y + 0.35)

	var tang3 := Vector3(tang2.x, 0.0, tang2.y)
	var out3 := Vector3(out2.x, 0.0, out2.y)
	var origin3 := Vector3(mid2.x, 0.0, mid2.y)
	var box_basis: Basis = _right_handed_basis(tang3)
	var arch_samples: Dictionary = _precompute_arch_samples(half_span, eff_spring_y, crown_y, n_v, arch_profile)

	# 1. Outer monumental wedge voussoirs + projecting keystone (`d` from +proj to -step_d)
	var outer_step_d: float = minf(recess_d * 0.42, 0.42)
	_append_voussoir_arch_ring(
		st_ashlar, st_trim, st_vault,
		origin3, tang3, out3,
		half_span, eff_spring_y, crown_y, ring_d, key_proj,
		0.0, -outer_step_d,
		n_v, arch_profile, true, false,
		stone_col, trim_col, soffit_col, zone_mat_id, ctx, arch_samples
	)

	# 2. Deep carved inner barrel / groin-ribbed vault soffit (`d` from -outer_step_d to -recess_d)
	_append_groin_ribbed_recess_vault(
		st_vault, st_trim,
		origin3, tang3, out3,
		half_span, eff_spring_y, crown_y,
		-outer_step_d, -recess_d,
		n_v, arch_profile,
		soffit_col, trim_col.darkened(0.10), zone_mat_id, ctx, arch_samples
	)

	# 3. Outer spandrel wall strictly ABOVE extrados up to tier_hi_y (`d` from 0.0 to -recess_d)
	_append_arch_haunch_spandrel(
		st_ashlar,
		origin3, tang3, out3,
		half_span, eff_spring_y, crown_y, tier_hi_y,
		0.0, -recess_d,
		n_v, arch_profile,
		stone_col, zone_mat_id, 0.98, ctx, arch_samples
	)

	# 4. Left & right carved reveal cheek walls + molded springer imposts (`d` from 0.0 to -recess_d)
	for sgn: float in [-1.0, 1.0]:
		var u_face: float = sgn * half_span
		var n_in: Vector3 = -tang3 * sgn
		var p_bf: Vector3 = origin3 + tang3 * u_face + Vector3(0.0, eff_sill_y, 0.0)
		var p_tf: Vector3 = origin3 + tang3 * u_face + Vector3(0.0, eff_spring_y, 0.0)
		var p_tb: Vector3 = p_tf - out3 * recess_d
		var p_bb: Vector3 = p_bf - out3 * recess_d
		_emit_quad_outward(st_vault, p_bf, p_bb, p_tb, p_tf, n_in, soffit_col.lightened(0.05), Vector2(zone_mat_id, 0.0), 0.74, ctx)

		# Inner recessed impost capital molding at springing line inside the niche reveal
		var imp_ctr: Vector3 = origin3 + tang3 * (u_face - sgn * 0.06) + Vector3(0.0, eff_spring_y - 0.12, 0.0) - out3 * (recess_d * 0.5)
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, imp_ctr),
			Vector3(recess_d + 0.08, 0.24, 0.14),
			trim_col.darkened(0.06),
			Vector2(9.0, 0.50),
			0.82,
			ctx
		)

	# 5. Dressed stone bottom sill floor inside the carved recess (`d` from -recess_d to +0.16)
	var sill_h: float = 0.24
	var sill_ctr: Vector3 = origin3 + Vector3(0.0, eff_sill_y + sill_h * 0.5, 0.0) + out3 * (0.16 - (recess_d + 0.16) * 0.5)
	_append_ashlar_box(
		st_trim,
		Transform3D(box_basis, sill_ctr),
		Vector3(recess_d + 0.16, sill_h, span_w + 0.04),
		trim_col,
		Vector2(9.0, 0.50),
		0.92,
		ctx
	)

	# 6. Recessed blind niche decorative stone archivolt shadow-reveal molding at back wall (`d = -recess_d`)
	#    Stays flush against `-recess_d` (only 0.05m thick) so true carved depth stays >= recess_d - 0.05m
	#    while central back wall surface remains exposed at full `-recess_d`!
	if not bool(ctx.get("has_solid_backing_segments", true)):
		# Fallback recessed back panel if caller supplied bays without explicit solid_backing_segments
		var bw_bl: Vector3 = origin3 - tang3 * half_span + Vector3(0.0, eff_sill_y, 0.0) - out3 * recess_d
		var bw_br: Vector3 = origin3 + tang3 * half_span + Vector3(0.0, eff_sill_y, 0.0) - out3 * recess_d
		var bw_tr: Vector3 = origin3 + tang3 * half_span + Vector3(0.0, crown_y, 0.0) - out3 * recess_d
		var bw_tl: Vector3 = origin3 - tang3 * half_span + Vector3(0.0, crown_y, 0.0) - out3 * recess_d
		var recess_back_col: Color = pal["recess_back"] as Color
		_emit_quad_outward(st_ashlar, bw_bl, bw_br, bw_tr, bw_tl, out3, recess_back_col, Vector2(zone_mat_id, 0.0), 0.72, ctx)

	var niche_margin: float = 0.26
	var frame_h: float = maxf(eff_spring_y - (eff_sill_y + sill_h) - 0.20, 0.40)
	var st_iron: FastMeshAccumulator = ctx["st_iron"] as FastMeshAccumulator
	if frame_h >= 0.45:
		for sgn: float in [-1.0, 1.0]:
			var pil_u: float = sgn * (half_span - niche_margin)
			var pil_ctr: Vector3 = origin3 + tang3 * pil_u + Vector3(0.0, eff_sill_y + sill_h + frame_h * 0.5, 0.0) - out3 * (recess_d - 0.03)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, pil_ctr),
				Vector3(0.06, frame_h, 0.16),
				trim_col.darkened(0.12),
				Vector2(9.0, 0.50),
				0.72,
				ctx
			)
		# Recessed blind-arch backwall iron vent grille + molded stone architrave bar (flush at -recess_d!)
		var bay_idx_i: int = int(bay.get("bay_index", 0))
		if frame_h >= 1.20 and span_w >= 2.20:
			var g_h: float = minf(frame_h * 0.46, 1.35)
			var g_w: float = minf(span_w * 0.34, 0.92)
			var g_y: float = eff_sill_y + sill_h + frame_h * 0.54
			if (bay_idx_i % 2) == 0:
				var g_ctr: Vector3 = origin3 + Vector3(0.0, g_y, 0.0) - out3 * (recess_d - 0.025)
				_append_ashlar_box(
					st_iron,
					Transform3D(box_basis, g_ctr),
					Vector3(0.05, g_h, g_w),
					Color(0.14, 0.15, 0.17, 1.0),
					Vector2(10.0, 1.0),
					0.68,
					ctx
				)
				for bar_i: int in range(3):
					var bu: float = lerpf(-g_w * 0.32, g_w * 0.32, float(bar_i) / 2.0)
					var bar_ctr: Vector3 = origin3 + tang3 * bu + Vector3(0.0, g_y, 0.0) - out3 * (recess_d - 0.045)
					_append_ashlar_box(
						st_iron,
						Transform3D(box_basis, bar_ctr),
						Vector3(0.04, g_h, 0.05),
						Color(0.22, 0.23, 0.26, 1.0),
						Vector2(10.0, 1.0),
						0.78,
						ctx
					)
			else:
				var med_ctr: Vector3 = origin3 + Vector3(0.0, g_y, 0.0) - out3 * (recess_d - 0.03)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, med_ctr),
					Vector3(0.05, 0.24, minf(span_w - 0.90, 2.2)),
					trim_col.darkened(0.10),
					Vector2(9.0, 0.50),
					0.74,
					ctx
				)


static func _build_buttressed_solid_bay(bay: Dictionary, ctx: Dictionary) -> void:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var pal: Dictionary = ctx["palette"] as Dictionary
	var trim_col: Color = pal["trim"] as Color
	var recess_col: Color = pal["recess_back"] as Color
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var mid2: Vector2 = bay["center_xz"] as Vector2
	var tang2: Vector2 = bay["tangent_xz"] as Vector2
	var out2: Vector2 = bay["outward_normal_xz"] as Vector2
	var span_w: float = float(bay["span_width_m"])
	var lo_y: float = float(bay["sill_y_m"])
	var hi_y: float = float(bay["tier_hi_y_m"])
	var s_mid: float = float(bay["station_mid_m"])

	if _station_excluded_by_rock(ctx, float(bay["station_start_m"]), float(bay["station_end_m"]), mid2):
		return
	var clipped: Vector2 = _clip_y_to_rock_contact(ctx, s_mid, mid2, lo_y, hi_y)
	if clipped.y <= clipped.x + 0.80:
		return
	lo_y = clipped.x
	hi_y = clipped.y
	var h: float = hi_y - lo_y

	var tang3 := Vector3(tang2.x, 0.0, tang2.y)
	var out3 := Vector3(out2.x, 0.0, out2.y)
	var box_basis: Basis = _right_handed_basis(tang3)

	# Rusticated ashlar quoined relief frame + dark recessed shadow box + proud keystone on abutment shoulder
	var frame_w: float = maxf(span_w - 0.65, 0.60)
	var panel_h: float = maxf(h - 0.90, 0.50)
	var mid_y: float = lo_y + h * 0.5
	_append_ashlar_box(
		st_ashlar,
		Transform3D(box_basis, Vector3(mid2.x, mid_y, mid2.y) + out3 * 0.03),
		Vector3(0.06, maxf(panel_h - 0.22, 0.30), maxf(frame_w - 0.24, 0.36)),
		recess_col,
		Vector2(zone_mat_id, 0.0),
		0.76,
		ctx
	)
	for sgn: float in [-1.0, 1.0]:
		var p_ctr: Vector3 = Vector3(mid2.x, mid_y, mid2.y) + tang3 * (sgn * frame_w * 0.5) + out3 * 0.08
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, p_ctr),
			Vector3(0.16, panel_h, 0.24),
			trim_col.darkened(0.04),
			Vector2(9.0, 0.50),
			0.96,
			ctx
		)
	for ysgn: float in [-1.0, 1.0]:
		var b_ctr: Vector3 = Vector3(mid2.x, mid_y + ysgn * (panel_h * 0.5), mid2.y) + out3 * 0.09
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, b_ctr),
			Vector3(0.18, 0.22, frame_w + 0.24),
			trim_col,
			Vector2(9.0, 0.50),
			0.98,
			ctx
		)
	# Proud central keystone & projecting sill drip-ledge
	_append_ashlar_box(
		st_trim,
		Transform3D(box_basis, Vector3(mid2.x, mid_y + panel_h * 0.5 + 0.04, mid2.y) + out3 * 0.14),
		Vector3(0.24, 0.34, clampf(frame_w * 0.22, 0.24, 0.44)),
		trim_col.lightened(0.06),
		Vector2(9.0, 0.50),
		1.0,
		ctx
	)


static func _build_pilasters(pilasters: Array, ctx: Dictionary) -> int:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var stone_col: Color = pal["stone"] as Color
	var trim_col: Color = pal["trim"] as Color
	var count: int = 0

	for p_raw: Variant in pilasters:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var p2: Vector2 = _parse_xz_from_dict(pd, "center_xz_q", "center_xz")
		var s_m: float = float(pd.get("station_m", 0.0))
		if _station_excluded_by_rock(ctx, s_m - 0.5, s_m + 0.5, p2):
			continue

		var tang2: Vector2 = _parse_normal_xz(pd.get("tangent_xz", [1.0, 0.0]))
		var out2: Vector2 = _parse_normal_xz(pd.get("outward_normal_xz", [-tang2.y * float(ctx["outward_sign"]), tang2.x * float(ctx["outward_sign"])]))
		var raw_w_m: float = clampf(_read_q_or_m(pd, "width_q", "width_m", ARCADE_DEFAULT_PIER_WIDTH_M), 0.50, 2.20)
		var max_hw_clear: float = _max_half_width_clear_of_passable(ctx, s_m, raw_w_m * 0.5 + 0.20)
		if max_hw_clear < 0.22:
			continue
		var w_m: float = minf(raw_w_m, maxf(max_hw_clear * 2.0 - 0.14, 0.42))
		var plinth_w: float = minf(w_m + 0.22, max_hw_clear * 2.0)
		var cap_neck_w: float = minf(w_m + 0.18, max_hw_clear * 2.0)
		var cap_abac_w: float = minf(w_m + 0.32, max_hw_clear * 2.0)
		var proj_m: float = clampf(_read_q_or_m(pd, "projection_q", "projection_m", 0.35), 0.16, 0.85)
		var base_y: float = _read_q_or_m(pd, "base_y_q", "base_y_m", float(ctx["base_y"]))
		var top_y: float = _read_q_or_m(pd, "top_y_q", "top_y_m", float(ctx["top_y"]))
		var rock_hw: float = maxf(plinth_w, cap_abac_w) * 0.5 + 0.04
		var clipped: Vector2 = _clip_y_interval_to_rock_contact(ctx, s_m - rock_hw, s_m + rock_hw, p2 - tang2 * rock_hw, p2 + tang2 * rock_hw, base_y, top_y)
		if clipped.y <= clipped.x + 0.40:
			continue
		base_y = clipped.x
		top_y = clipped.y
		var total_h: float = top_y - base_y

		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)

		var plinth_h: float = minf(1.05, total_h * 0.16) if bool(pd.get("has_plinth_base", true)) else 0.0
		var cap_h: float = minf(0.62, total_h * 0.12) if bool(pd.get("has_capital", true)) else 0.0
		var shaft_lo: float = base_y + plinth_h
		var shaft_hi: float = maxf(top_y - cap_h, shaft_lo + 0.20)

		# Stepped molded plinth base
		if plinth_h >= 0.15:
			var pb_ctr: Vector3 = Vector3(p2.x, base_y + plinth_h * 0.5, p2.y) + out3 * ((proj_m + 0.16) * 0.5 - 0.05)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, pb_ctr),
				Vector3(proj_m + 0.24, plinth_h, plinth_w),
				trim_col.darkened(0.06),
				Vector2(9.0, 0.50),
				0.96,
				ctx
			)

		# Banded vertical pilaster shaft
		var shaft_h: float = shaft_hi - shaft_lo
		var bands: int = clampi(int(ceil(shaft_h / 2.6)), 1, 8)
		var bh: float = shaft_h / float(bands)
		for bi: int in range(bands):
			var by0: float = shaft_lo + float(bi) * bh
			var b_extra: float = 0.04 if (bi % 2 == 0) else 0.0
			var s_ctr: Vector3 = Vector3(p2.x, by0 + bh * 0.5, p2.y) + out3 * ((proj_m + b_extra) * 0.5 - 0.04)
			_append_ashlar_box(
				st_ashlar if (bi % 2 == 1) else st_trim,
				Transform3D(box_basis, s_ctr),
				Vector3(proj_m + b_extra + 0.08, bh - 0.012, minf(w_m + b_extra, max_hw_clear * 2.0)),
				trim_col.darkened(0.02) if (bi % 2 == 0) else stone_col.lightened(0.04),
				Vector2(9.0 if (bi % 2 == 0) else zone_mat_id, 0.50 if (bi % 2 == 0) else 0.0),
				0.98,
				ctx
			)

		# Two-step molded capital (necking + projecting abacus)
		if cap_h >= 0.15:
			var neck_h: float = cap_h * 0.45
			var abac_h: float = cap_h - neck_h
			var n_ctr: Vector3 = Vector3(p2.x, shaft_hi + neck_h * 0.5, p2.y) + out3 * ((proj_m + 0.14) * 0.5 - 0.04)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, n_ctr),
				Vector3(proj_m + 0.20, neck_h, cap_neck_w),
				trim_col,
				Vector2(9.0, 0.50),
				1.0,
				ctx
			)
			var a_ctr: Vector3 = Vector3(p2.x, shaft_hi + neck_h + abac_h * 0.5, p2.y) + out3 * ((proj_m + 0.26) * 0.5 - 0.04)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, a_ctr),
				Vector3(proj_m + 0.34, abac_h, cap_abac_w),
				trim_col.lightened(0.05),
				Vector2(9.0, 0.50),
				1.0,
				ctx
			)
		# Forged-iron wall lantern bracket sconce on alternating tall pilasters (strictly clear of openings)
		var st_iron: FastMeshAccumulator = ctx["st_iron"] as FastMeshAccumulator
		if (count % 2) == 1 and total_h >= 4.2 and max_hw_clear >= 0.45:
			var sc_y: float = clampf(base_y + total_h * 0.44, base_y + 2.2, top_y - 1.3)
			var iron_c := Color(0.18, 0.19, 0.22, 1.0)
			var bp_ctr: Vector3 = Vector3(p2.x, sc_y, p2.y) + out3 * (proj_m + 0.06)
			_append_ashlar_box(st_iron, Transform3D(box_basis, bp_ctr), Vector3(0.08, 0.48, 0.20), iron_c, Vector2(10.0, 1.0), 0.92, ctx)
			var arm_ctr: Vector3 = Vector3(p2.x, sc_y + 0.14, p2.y) + out3 * (proj_m + 0.28)
			_append_ashlar_box(st_iron, Transform3D(box_basis, arm_ctr), Vector3(0.42, 0.09, 0.09), iron_c, Vector2(10.0, 1.0), 0.92, ctx)
			var cap_s_ctr: Vector3 = Vector3(p2.x, sc_y + 0.04, p2.y) + out3 * (proj_m + 0.42)
			_append_ashlar_box(st_iron, Transform3D(box_basis, cap_s_ctr), Vector3(0.28, 0.10, 0.28), iron_c, Vector2(10.0, 1.0), 0.92, ctx)
			var lan_ctr: Vector3 = Vector3(p2.x, sc_y - 0.14, p2.y) + out3 * (proj_m + 0.42)
			_append_ashlar_box(st_trim, Transform3D(box_basis, lan_ctr), Vector3(0.20, 0.26, 0.20), Color(0.96, 0.78, 0.42, 1.0), Vector2(9.0, 0.50), 1.0, ctx)
		count += 1
	return count


static func _build_raking_buttresses(buttresses: Array, ctx: Dictionary) -> int:
	var st_ashlar: FastMeshAccumulator = ctx["st_ashlar"] as FastMeshAccumulator
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var collider_specs: Array[Dictionary] = ctx["collider_specs"] as Array[Dictionary]
	var zone_mat_id: float = float(ctx["zone_mat_id"])
	var pal: Dictionary = ctx["palette"] as Dictionary
	var stone_col: Color = pal["stone"] as Color
	var trim_col: Color = pal["trim"] as Color
	var foot_col: Color = pal["footing"] as Color
	var passable_slots: Array[Dictionary] = ctx["passable_slots"] as Array[Dictionary]
	var count: int = 0

	for bi: int in range(buttresses.size()):
		var b_raw: Variant = buttresses[bi]
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var p2: Vector2 = _parse_xz_from_dict(bd, "base_xz_q", "base_xz")
		var s_m: float = float(bd.get("station_m", 0.0))
		var raw_width_m: float = clampf(_read_q_or_m(bd, "width_q", "width_m", 1.40), 0.70, 2.40)

		# Strictly keep buttresses (including flared base skirt & raking cap) clear of passable arch spans & rock exclusions
		if _station_excluded_by_rock(ctx, s_m - raw_width_m * 0.60, s_m + raw_width_m * 0.60, p2):
			continue
		var max_hw_clear: float = _max_half_width_clear_of_passable(ctx, s_m, raw_width_m * 0.60 + 0.06)
		if max_hw_clear < 0.30:
			continue
		var max_w_clear: float = max_hw_clear * 2.0
		var width_m: float = minf(raw_width_m, maxf(max_w_clear / 1.12 - 0.08, 0.52))

		var out2: Vector2 = _parse_normal_xz(bd.get("outward_normal_xz", [0.0, 1.0]))
		var tang2 := Vector2(out2.y * float(ctx["outward_sign"]), -out2.x * float(ctx["outward_sign"])).normalized()
		var base_proj: float = clampf(_read_q_or_m(bd, "base_projection_q", "base_projection_m", 1.85), 0.70, 3.20)
		var top_proj: float = clampf(_read_q_or_m(bd, "top_projection_q", "top_projection_m", base_proj * 0.44), 0.35, base_proj)
		var base_y: float = _read_q_or_m(bd, "base_y_q", "base_y_m", float(ctx["base_y"]) - ARCADE_DEFAULT_FOOTING_EMBED_M)
		var top_y: float = _read_q_or_m(bd, "top_y_q", "top_y_m", float(ctx["top_y"]) - ARCADE_STRINGCOURSE_HEIGHT_M)
		var step_cnt: int = clampi(int(bd.get("step_count", 3)), 2, 5)

		var rock_hw: float = minf(width_m * 1.10 + 0.08, max_w_clear) * 0.5 + 0.04
		var clipped: Vector2 = _clip_y_interval_to_rock_contact(ctx, s_m - rock_hw, s_m + rock_hw, p2 - tang2 * rock_hw, p2 + tang2 * rock_hw, base_y, top_y)
		if clipped.y <= clipped.x + 0.60:
			continue
		base_y = clipped.x
		top_y = clipped.y
		var total_h: float = top_y - base_y

		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)
		var origin3 := Vector3(p2.x, 0.0, p2.y)

		# Receding battered buttress tiers with true angled raking weathering caps
		for si: int in range(step_cnt):
			var f0: float = float(si) / float(step_cnt)
			var f1: float = float(si + 1) / float(step_cnt)
			var y0: float = base_y + total_h * f0
			var y1: float = base_y + total_h * f1
			var sh: float = maxf(y1 - y0, 0.30)
			var proj_cur: float = lerpf(base_proj, top_proj, f0)
			var proj_next: float = lerpf(base_proj, top_proj, f1) if (si + 1 < step_cnt) else (top_proj * 0.55)
			var w_cur: float = minf(width_m * lerpf(1.10, 0.86, f0), max_w_clear - 0.08)
			var w_rake: float = minf(w_cur + 0.08, max_w_clear)
			var rake_h: float = minf(maxf((proj_cur - proj_next) * 0.85, 0.22), sh * 0.28)
			var shaft_h: float = maxf(sh - rake_h, 0.18)

			var b_col: Color = foot_col if si == 0 else stone_col.darkened(0.06 - 0.015 * float(si))
			var s_ctr: Vector3 = origin3 + Vector3(0.0, y0 + shaft_h * 0.5, 0.0) + out3 * (proj_cur * 0.5)
			_append_ashlar_box(
				st_ashlar,
				Transform3D(box_basis, s_ctr),
				Vector3(proj_cur + 0.12, shaft_h, w_cur),
				b_col,
				Vector2(zone_mat_id, 0.0),
				0.96,
				ctx
			)

			# True angled raking stone weathering slope (sloped trapezoidal prism shedding rain outward!)
			_append_raking_wedge_prism(
				st_trim,
				origin3, tang3, out3,
				w_rake,
				y0 + shaft_h,
				y1,
				proj_cur + 0.06,
				maxf(proj_next, 0.12),
				trim_col,
				Vector2(9.0, 0.50),
				1.0,
				ctx
			)

		# Conservative bounding collision box for the buttress mass
		var col_proj: float = lerpf(base_proj, top_proj, 0.35)
		var col_ctr: Vector3 = origin3 + Vector3(0.0, base_y + total_h * 0.5, 0.0) + out3 * (col_proj * 0.5)
		collider_specs.append({
			"name": "ArcadeButtressCol_%03d" % count,
			"transform": Transform3D(box_basis, col_ctr),
			"size": Vector3(col_proj, total_h, width_m),
		})
		count += 1
	return count


static func _build_stringcourses_and_cornices(stringcourses: Array, ctx: Dictionary) -> int:
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var pal: Dictionary = ctx["palette"] as Dictionary
	var trim_col: Color = pal["trim"] as Color
	var wall_thick_m: float = float(ctx["wall_thick_m"])
	var count: int = 0

	for sc_raw: Variant in stringcourses:
		if not (sc_raw is Dictionary):
			continue
		var sd: Dictionary = sc_raw as Dictionary
		var p0: Vector2 = _parse_xz_from_dict(sd, "start_xz_q", "start_xz")
		var p1: Vector2 = _parse_xz_from_dict(sd, "end_xz_q", "end_xz")
		var delta: Vector2 = p1 - p0
		var slen: float = delta.length()
		if slen < 0.10:
			continue

		var lo_y: float = _read_q_or_m(sd, "lo_y_q", "lo_y_m", float(ctx["top_y"]) - ARCADE_STRINGCOURSE_HEIGHT_M)
		var hi_y: float = _read_q_or_m(sd, "hi_y_q", "hi_y_m", float(ctx["top_y"]))
		var s_a: float = _project_point_station(ctx["poly"] as Array[Vector2], ctx["stations"] as PackedFloat64Array, p0)
		var s_b: float = _project_point_station(ctx["poly"] as Array[Vector2], ctx["stations"] as PackedFloat64Array, p1)
		var sub_spans: Array[Vector2] = _split_segment_around_rock_exclusions(ctx, minf(s_a, s_b), maxf(s_a, s_b))
		var proj_m: float = clampf(_read_q_or_m(sd, "projection_q", "projection_m", 0.35), 0.16, 0.90)
		var is_top: bool = bool(sd.get("is_top_cornice", false))
		var tang2: Vector2 = delta / slen
		var out2: Vector2 = _parse_normal_xz(sd.get("outward_normal_xz", [-tang2.y * float(ctx["outward_sign"]), tang2.x * float(ctx["outward_sign"])]))
		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)

		var total_s_span: float = maxf(absf(s_b - s_a), 1e-4)
		for sub_s: Vector2 in sub_spans:
			var t0: float = clampf((sub_s.x - minf(s_a, s_b)) / total_s_span, 0.0, 1.0)
			var t1: float = clampf((sub_s.y - minf(s_a, s_b)) / total_s_span, 0.0, 1.0)
			var sp0: Vector2 = p0.lerp(p1, t0)
			var sp1: Vector2 = p0.lerp(p1, t1)
			var sub_len: float = sp0.distance_to(sp1)
			if sub_len < 0.15:
				continue
			var mid2: Vector2 = (sp0 + sp1) * 0.5
			var clipped: Vector2 = _clip_y_interval_to_rock_contact(ctx, sub_s.x, sub_s.y, sp0, sp1, lo_y, hi_y)
			if clipped.y <= clipped.x + 0.08:
				continue
			var s_lo_y: float = clipped.x
			var s_hi_y: float = clipped.y
			var sh: float = s_hi_y - s_lo_y

			if is_top:
				# Three-tier stepped overhanging cornice + carved rhythmic corbel dentil brackets!
				var lower_h: float = sh * 0.36
				var upper_h: float = sh - lower_h
				var d_lo: float = wall_thick_m + proj_m * 0.55
				var ctr_lo: Vector3 = Vector3(mid2.x, s_lo_y + lower_h * 0.5, mid2.y) + out3 * (proj_m * 0.55 - d_lo * 0.5)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, ctr_lo),
					Vector3(d_lo, lower_h, sub_len + 0.04),
					trim_col.darkened(0.04),
					Vector2(9.0, 0.50),
					0.96,
					ctx
				)
				var d_hi: float = wall_thick_m + proj_m + 0.12
				var ctr_hi: Vector3 = Vector3(mid2.x, s_lo_y + lower_h + upper_h * 0.5, mid2.y) + out3 * (proj_m - d_hi * 0.5)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, ctr_hi),
					Vector3(d_hi, upper_h, sub_len + 0.06),
					trim_col.lightened(0.05),
					Vector2(9.0, 0.50),
					1.0,
					ctx
				)
				# Rhythmic corbel brackets supporting the overhanging cornice lip
				var corbel_n: int = maxi(2, int(round(sub_len / 0.95)))
				var corbel_h: float = minf(0.32, sh * 0.72)
				for ci: int in range(corbel_n):
					var frac: float = (float(ci) + 0.5) / float(corbel_n)
					var cp2: Vector2 = sp0.lerp(sp1, frac)
					var c_lo_check: Vector2 = _clip_y_to_rock_contact(ctx, lerpf(sub_s.x, sub_s.y, frac), cp2, s_lo_y - corbel_h, s_lo_y)
					if c_lo_check.y <= c_lo_check.x + 0.06:
						continue
					var c_ctr: Vector3 = Vector3(cp2.x, 0.5 * (c_lo_check.x + c_lo_check.y), cp2.y) + out3 * (proj_m * 0.45)
					_append_ashlar_box(
						st_trim,
						Transform3D(box_basis, c_ctr),
						Vector3(proj_m * 0.85, c_lo_check.y - c_lo_check.x, 0.22),
						trim_col.darkened(0.08),
						Vector2(9.0, 0.50),
						0.88,
						ctx
					)
			else:
				# Dressed stepped mid-tier stringcourse belt molding
				var d_sc: float = wall_thick_m + proj_m
				var ctr_sc: Vector3 = Vector3(mid2.x, s_lo_y + sh * 0.5, mid2.y) + out3 * (proj_m - d_sc * 0.5)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, ctr_sc),
					Vector3(d_sc, sh, sub_len + 0.04),
					trim_col,
					Vector2(9.0, 0.50),
					0.98,
					ctx
				)
				# Lower chamfer drip fillet (only if strictly above rock contact)
				var drip_c: Vector2 = _clip_y_interval_to_rock_contact(ctx, sub_s.x, sub_s.y, sp0, sp1, s_lo_y - 0.10, s_lo_y)
				if drip_c.y > drip_c.x + 0.03:
					var lip_ctr: Vector3 = Vector3(mid2.x, 0.5 * (drip_c.x + drip_c.y), mid2.y) + out3 * (proj_m * 0.40)
					_append_ashlar_box(
						st_trim,
						Transform3D(box_basis, lip_ctr),
						Vector3(proj_m * 0.72, drip_c.y - drip_c.x, sub_len + 0.02),
						trim_col.darkened(0.08),
						Vector2(9.0, 0.50),
						0.90,
						ctx
					)
			count += 1
	return count


static func _build_drainage_scuppers(scuppers: Array, ctx: Dictionary) -> int:
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var st_iron: FastMeshAccumulator = ctx["st_iron"] as FastMeshAccumulator
	var pal: Dictionary = ctx["palette"] as Dictionary
	var trim_col: Color = pal["trim"] as Color
	var count: int = 0

	for sc_raw: Variant in scuppers:
		if not (sc_raw is Dictionary):
			continue
		var sd: Dictionary = sc_raw as Dictionary
		var p2: Vector2 = _parse_xz_from_dict(sd, "outlet_xz_q", "outlet_xz")
		var s_m: float = float(sd.get("station_m", 0.0))
		if _station_excluded_by_rock(ctx, s_m - 0.3, s_m + 0.3, p2):
			continue
		var out2: Vector2 = _parse_normal_xz(sd.get("outward_normal_xz", [0.0, 1.0]))
		var tang2 := Vector2(out2.y * float(ctx["outward_sign"]), -out2.x * float(ctx["outward_sign"])).normalized()
		var inv_y: float = _read_q_or_m(sd, "invert_y_q", "invert_y_m", float(ctx["top_y"]) - 0.40)
		var proj_m: float = clampf(_read_q_or_m(sd, "projection_q", "projection_m", 0.55), 0.25, 0.95)
		var ch_w: float = clampf(_read_q_or_m(sd, "channel_width_q", "channel_width_m", 0.25), 0.14, 0.45)

		var clipped: Vector2 = _clip_y_to_rock_contact(ctx, s_m, p2, inv_y - 0.22, inv_y + 0.26)
		if clipped.y <= clipped.x + 0.15:
			continue

		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)
		var origin3 := Vector3(p2.x, inv_y, p2.y)

		# Dry carved stone U-channel drainage spout (bottom bed + two raised cheeks + support corbel)
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, origin3 + Vector3(0.0, -0.05, 0.0) + out3 * (proj_m * 0.5)),
			Vector3(proj_m + 0.12, 0.10, ch_w + 0.18),
			trim_col.darkened(0.06),
			Vector2(9.0, 0.50),
			0.94,
			ctx
		)
		for sgn: float in [-1.0, 1.0]:
			var cheek_pos: Vector3 = origin3 + Vector3(0.0, 0.08, 0.0) + tang3 * (sgn * (ch_w * 0.5 + 0.05)) + out3 * (proj_m * 0.5)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, cheek_pos),
				Vector3(proj_m + 0.08, 0.16, 0.09),
				trim_col,
				Vector2(9.0, 0.50),
				0.96,
				ctx
			)
		# Small stone corbel bracket beneath spout
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, origin3 + Vector3(0.0, -0.17, 0.0) + out3 * (proj_m * 0.28)),
			Vector3(proj_m * 0.55, 0.16, ch_w + 0.08),
			trim_col.darkened(0.10),
			Vector2(9.0, 0.50),
			0.88,
			ctx
		)
		# Dry recessed iron debris grate at inner wall throat (ZERO fake water!)
		_append_ashlar_box(
			st_iron,
			Transform3D(box_basis, origin3 + Vector3(0.0, 0.06, 0.0) + out3 * 0.04),
			Vector3(0.06, 0.14, ch_w),
			Color(0.10, 0.11, 0.12, 1.0),
			Vector2(10.0, 1.0),
			0.80,
			ctx
		)
		count += 1
	return count


static func _build_terrace_balconies(balconies: Array, ctx: Dictionary) -> int:
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var collider_specs: Array[Dictionary] = ctx["collider_specs"] as Array[Dictionary]
	var pal: Dictionary = ctx["palette"] as Dictionary
	var trim_col: Color = pal["trim"] as Color
	var count: int = 0

	for bi: int in range(balconies.size()):
		var b_raw: Variant = balconies[bi]
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var c2: Vector2 = _parse_xz_from_dict(bd, "center_xz_q", "center_xz")
		var tang2: Vector2 = _parse_normal_xz(bd.get("tangent_xz", [1.0, 0.0]))
		var out2: Vector2 = _parse_normal_xz(bd.get("outward_normal_xz", [-tang2.y * float(ctx["outward_sign"]), tang2.x * float(ctx["outward_sign"])]))
		var len_m: float = clampf(_read_q_or_m(bd, "length_q", "length_m", 8.0), 2.5, 24.0)
		var proj_m: float = clampf(_read_q_or_m(bd, "projection_q", "projection_m", 1.95), 0.90, 3.60)
		var deck_y: float = _read_q_or_m(bd, "deck_y_q", "deck_y_m", float(ctx["top_y"]))
		var slab_t: float = clampf(_read_q_or_m(bd, "slab_thickness_q", "slab_thickness_m", 0.45), 0.25, 0.80)
		var corbel_n: int = clampi(int(bd.get("corbel_count", 6)), 3, 14)

		var sr: Array = bd.get("station_range_m", [0.0, len_m]) as Array
		var b_s0: float = float(sr[0]) if sr.size() >= 2 else 0.0
		var b_s1: float = float(sr[1]) if sr.size() >= 2 else len_m
		if _station_excluded_by_rock(ctx, b_s0 - 0.15, b_s1 + 0.15, c2):
			continue
		var clipped: Vector2 = _clip_y_interval_to_rock_contact(ctx, b_s0 - 0.15, b_s1 + 0.15, c2 - tang2 * (len_m * 0.5 + 0.15), c2 + tang2 * (len_m * 0.5 + 0.15), deck_y - slab_t - 0.95, deck_y + ARCADE_BALUSTRADE_HEIGHT_M)
		if clipped.y <= deck_y - slab_t + 0.10:
			continue

		var tang3 := Vector3(tang2.x, 0.0, tang2.y)
		var out3 := Vector3(out2.x, 0.0, out2.y)
		var box_basis: Basis = _right_handed_basis(tang3)
		var origin3 := Vector3(c2.x, deck_y, c2.y)

		# Cantilevered stone terrace deck slab + molded outer bullnose fascia
		var deck_ctr: Vector3 = origin3 + Vector3(0.0, -slab_t * 0.5, 0.0) + out3 * (proj_m * 0.5)
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, deck_ctr),
			Vector3(proj_m + 0.16, slab_t, len_m),
			trim_col,
			Vector2(9.0, 0.75),
			0.98,
			ctx
		)
		var nose_ctr: Vector3 = origin3 + Vector3(0.0, -0.08, 0.0) + out3 * (proj_m + 0.06)
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, nose_ctr),
			Vector3(0.18, 0.16, len_m + 0.12),
			trim_col.lightened(0.05),
			Vector2(9.0, 0.50),
			1.0,
			ctx
		)

		# 3-step stepped carved stone corbel brackets supporting the deck overhang
		var corb_lo_limit: float = clipped.x
		for ci: int in range(corbel_n):
			var frac: float = -0.45 + 0.90 * (float(ci) / float(maxi(corbel_n - 1, 1)))
			var u_pos: float = frac * len_m
			for tier_c: int in range(3):
				var cy_hi: float = deck_y - slab_t - float(tier_c) * 0.28
				var cy_lo: float = maxf(cy_hi - 0.28, corb_lo_limit)
				if cy_hi <= cy_lo + 0.04:
					continue
				var c_proj: float = proj_m * (0.90 - float(tier_c) * 0.24)
				var c_pos: Vector3 = Vector3(c2.x, 0.5 * (cy_lo + cy_hi), c2.y) + tang3 * u_pos + out3 * (c_proj * 0.5)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, c_pos),
					Vector3(c_proj, cy_hi - cy_lo, 0.28),
					trim_col.darkened(0.06 + 0.03 * float(tier_c)),
					Vector2(9.0, 0.50),
					0.84,
					ctx
				)

		# Side return stone balustrades on left & right ends of balcony deck
		if bool(bd.get("has_balustrade", true)):
			var rail_h: float = ARCADE_BALUSTRADE_HEIGHT_M
			for sgn: float in [-1.0, 1.0]:
				var side_a: Vector2 = c2 + tang2 * (sgn * (len_m * 0.5 - 0.16))
				var side_b: Vector2 = side_a + out2 * (proj_m - 0.16)
				_append_balustrade_segment(
					st_trim, side_a, side_b, tang2 * sgn,
					deck_y, deck_y + rail_h, 0.30, 0.34, 2, false, ctx
				)

		collider_specs.append({
			"name": "ArcadeBalconyDeckCol_%03d" % count,
			"transform": Transform3D(box_basis, deck_ctr),
			"size": Vector3(proj_m, slab_t, len_m),
		})
		count += 1
	return count


static func _build_balustrades(balustrades: Array, ctx: Dictionary) -> int:
	var st_trim: FastMeshAccumulator = ctx["st_trim"] as FastMeshAccumulator
	var collider_specs: Array[Dictionary] = ctx["collider_specs"] as Array[Dictionary]
	var count: int = 0

	for bi: int in range(balustrades.size()):
		var b_raw: Variant = balustrades[bi]
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var p0: Vector2 = _parse_xz_from_dict(bd, "start_xz_q", "start_xz")
		var p1: Vector2 = _parse_xz_from_dict(bd, "end_xz_q", "end_xz")
		var delta: Vector2 = p1 - p0
		var slen: float = delta.length()
		if slen < 0.30:
			continue

		var sr: Array = bd.get("station_range_m", [0.0, slen]) as Array
		var s0: float = float(sr[0]) if sr.size() >= 2 else 0.0
		var s1: float = float(sr[1]) if sr.size() >= 2 else slen
		var sub_spans: Array[Vector2] = _split_segment_around_rock_exclusions(ctx, minf(s0, s1), maxf(s0, s1))
		var base_y: float = _read_q_or_m(bd, "base_y_q", "base_y_m", float(ctx["top_y"]))
		var top_y: float = _read_q_or_m(bd, "top_y_q", "top_y_m", base_y + ARCADE_BALUSTRADE_HEIGHT_M)
		var thick_m: float = clampf(_read_q_or_m(bd, "thickness_q", "thickness_m", 0.40), 0.22, 0.75)
		var spacing_m: float = clampf(_read_q_or_m(bd, "baluster_spacing_q", "baluster_spacing_m", 0.35), 0.24, 0.90)
		var newels: int = clampi(int(bd.get("newel_post_count", 2)), 2, 32)
		var is_crest: bool = bool(bd.get("is_crest_parapet", false))
		var tang2: Vector2 = delta / slen
		var out2: Vector2 = _parse_normal_xz(bd.get("outward_normal_xz", [-tang2.y * float(ctx["outward_sign"]), tang2.x * float(ctx["outward_sign"])]))
		var offset_2: Vector2 = -out2 * (thick_m * 0.5)
		var total_s_span: float = maxf(absf(s1 - s0), 1e-4)

		for sub_s: Vector2 in sub_spans:
			var t0: float = clampf((sub_s.x - minf(s0, s1)) / total_s_span, 0.0, 1.0)
			var t1: float = clampf((sub_s.y - minf(s0, s1)) / total_s_span, 0.0, 1.0)
			var sp0: Vector2 = p0.lerp(p1, t0)
			var sp1: Vector2 = p0.lerp(p1, t1)
			var sub_len: float = sp0.distance_to(sp1)
			if sub_len < 0.30:
				continue
			var clipped: Vector2 = _clip_y_interval_to_rock_contact(ctx, sub_s.x, sub_s.y, sp0, sp1, base_y, top_y)
			if clipped.y <= clipped.x + 0.30:
				continue
			var b_lo: float = clipped.x
			var b_hi: float = clipped.y
			var a2: Vector2 = sp0 + offset_2
			var b2: Vector2 = sp1 + offset_2
			var sub_newels: int = clampi(int(round(float(newels) * (sub_len / maxf(slen, 0.1)))), 2, 32)
			_append_balustrade_segment(
				st_trim, a2, b2, out2,
				b_lo, b_hi, thick_m, spacing_m, sub_newels, is_crest, ctx
			)

			var tang3 := Vector3(tang2.x, 0.0, tang2.y)
			var box_basis: Basis = _right_handed_basis(tang3)
			var mid_off2: Vector2 = (a2 + b2) * 0.5
			var bh: float = b_hi - b_lo
			collider_specs.append({
				"name": "ArcadeBalustradeCol_%03d" % count,
				"transform": Transform3D(box_basis, Vector3(mid_off2.x, b_lo + bh * 0.5, mid_off2.y)),
				"size": Vector3(thick_m, bh, sub_len),
			})
			count += 1
	return count


static func _append_balustrade_segment(
	st_trim: FastMeshAccumulator,
	a2: Vector2,
	b2: Vector2,
	_out2: Vector2,
	base_y: float,
	top_y: float,
	thick_m: float,
	spacing_m: float,
	newels: int,
	is_crest: bool,
	ctx: Dictionary
) -> void:
	var delta: Vector2 = b2 - a2
	var slen: float = delta.length()
	if slen < 0.25:
		return
	var tang2: Vector2 = delta / slen
	var tang3 := Vector3(tang2.x, 0.0, tang2.y)
	var box_basis: Basis = _right_handed_basis(tang3)
	var mid2: Vector2 = (a2 + b2) * 0.5
	var pal: Dictionary = ctx["palette"] as Dictionary
	var trim_col: Color = pal["trim"] as Color
	var total_h: float = maxf(top_y - base_y, 0.55)

	# 1. Bottom plinth curb rail
	var plinth_h: float = minf(0.22, total_h * 0.22)
	_append_ashlar_box(
		st_trim,
		Transform3D(box_basis, Vector3(mid2.x, base_y + plinth_h * 0.5, mid2.y)),
		Vector3(thick_m + 0.06, plinth_h, slen + 0.02),
		trim_col.darkened(0.05),
		Vector2(9.0, 0.50),
		0.96,
		ctx
	)

	# 2. Top beveled stone handrail coping cap
	var cap_h: float = minf(0.16, total_h * 0.16)
	_append_ashlar_box(
		st_trim,
		Transform3D(box_basis, Vector3(mid2.x, top_y - cap_h * 0.5, mid2.y)),
		Vector3(thick_m + 0.12, cap_h, slen + 0.04),
		trim_col.lightened(0.05),
		Vector2(9.0, 0.50),
		1.0,
		ctx
	)

	var inner_lo: float = base_y + plinth_h
	var inner_hi: float = top_y - cap_h
	var inner_h: float = maxf(inner_hi - inner_lo, 0.18)

	# 3. Stout chamfered stone newel posts (+ crenellation merlon finials on crest parapets)
	#    Inset endpoints inward so newel posts & pyramid finials never overhang past [a2, b2]
	#    into rock outcrop exclusions or adjacent openings!
	var eff_newels: int = clampi(newels, 2, maxi(int(floor(slen / 2.2)) + 1, 2))
	var post_w: float = minf(thick_m + 0.10, 0.54)
	var end_inset: float = minf((post_w + 0.08) * 0.5, slen * 0.25)
	var na2: Vector2 = a2 + tang2 * end_inset
	var nb2: Vector2 = b2 - tang2 * end_inset
	for ni: int in range(eff_newels):
		var frac: float = float(ni) / float(maxi(eff_newels - 1, 1))
		var np2: Vector2 = na2.lerp(nb2, frac)
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, Vector3(np2.x, base_y + total_h * 0.5, np2.y)),
			Vector3(post_w, total_h + 0.06, post_w),
			trim_col,
			Vector2(9.0, 0.50),
			1.0,
			ctx
		)
		# Pyramid/chamfered finial cap atop newel post
		_append_ashlar_box(
			st_trim,
			Transform3D(box_basis, Vector3(np2.x, top_y + 0.10, np2.y)),
			Vector3(post_w + 0.08, 0.14, post_w + 0.08),
			trim_col.lightened(0.06),
			Vector2(9.0, 0.50),
			1.0,
			ctx
		)

	# 4. Individual carved stone balusters (capped density for performance on long 400m runs)
	var eff_step: float = maxf(spacing_m, slen / 72.0)
	var bal_n: int = clampi(int(floor(slen / eff_step)) - 1, 1, 72)
	var bw: float = clampf(thick_m * 0.44, 0.11, 0.19)
	var bal_uv := Vector2(9.0, 0.50)
	var lo_h: float = inner_h * 0.42
	var hi_h: float = inner_h * 0.58
	var lo_y: float = inner_lo + inner_h * 0.25
	var hi_y: float = inner_lo + inner_h * 0.68
	var fast_bal: bool = (
		(not st_trim.rock_audit_enabled or inner_lo >= st_trim.rock_max_y - 0.015)
		and lo_h > 0.01 and hi_h > 0.01
	)
	if fast_bal:
		var ax_x: Vector3 = box_basis.x
		var ax_y: Vector3 = box_basis.y
		var ax_z: Vector3 = box_basis.z
		var lo_w_h: float = bw * 0.625
		var lo_ox: Vector3 = ax_x * lo_w_h
		var lo_oy: Vector3 = ax_y * (lo_h * 0.5)
		var lo_oz: Vector3 = ax_z * lo_w_h
		var c_lo_base: Color = trim_col.darkened(0.03)
		var c_lo_top_r: Color = c_lo_base.lightened(0.05)
		var c_lo_alt_r: Color = c_lo_base.darkened(0.05)
		var c_lo_bot_r: Color = c_lo_base.darkened(0.12)
		var c_lo_top := Color(c_lo_top_r.r, c_lo_top_r.g, c_lo_top_r.b, 0.96)
		var c_lo_bot := Color(c_lo_bot_r.r, c_lo_bot_r.g, c_lo_bot_r.b, 0.96 * 0.86)
		var c_lo_side := Color(c_lo_base.r, c_lo_base.g, c_lo_base.b, 0.96)
		var c_lo_alt := Color(c_lo_alt_r.r, c_lo_alt_r.g, c_lo_alt_r.b, 0.96 * 0.96)

		var hi_w_h: float = bw * 0.425
		var hi_ox: Vector3 = ax_x * hi_w_h
		var hi_oy: Vector3 = ax_y * (hi_h * 0.5)
		var hi_oz: Vector3 = ax_z * hi_w_h
		var c_hi_base: Color = trim_col.lightened(0.02)
		var c_hi_top_r: Color = c_hi_base.lightened(0.05)
		var c_hi_alt_r: Color = c_hi_base.darkened(0.05)
		var c_hi_bot_r: Color = c_hi_base.darkened(0.12)
		var c_hi_top := Color(c_hi_top_r.r, c_hi_top_r.g, c_hi_top_r.b, 0.98)
		var c_hi_bot := Color(c_hi_bot_r.r, c_hi_bot_r.g, c_hi_bot_r.b, 0.98 * 0.86)
		var c_hi_side := Color(c_hi_base.r, c_hi_base.g, c_hi_base.b, 0.98)
		var c_hi_alt := Color(c_hi_alt_r.r, c_hi_alt_r.g, c_hi_alt_r.b, 0.98 * 0.96)

		var inv_bal: float = 1.0 / float(bal_n + 1)
		for ki: int in range(bal_n):
			var frac: float = float(ki + 1) * inv_bal
			var bx: float = a2.x + delta.x * frac
			var bz: float = a2.y + delta.y * frac
			st_trim.add_box_precomp(Vector3(bx, lo_y, bz), lo_ox, lo_oy, lo_oz, ax_x, ax_y, ax_z, c_lo_top, c_lo_bot, c_lo_side, c_lo_alt, bal_uv)
			st_trim.add_box_precomp(Vector3(bx, hi_y, bz), hi_ox, hi_oy, hi_oz, ax_x, ax_y, ax_z, c_hi_top, c_hi_bot, c_hi_side, c_hi_alt, bal_uv)
	else:
		for ki: int in range(bal_n):
			var frac: float = float(ki + 1) / float(bal_n + 1)
			var bp2: Vector2 = a2.lerp(b2, frac)
			# Lower swell + slender shaft
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, Vector3(bp2.x, lo_y, bp2.y)),
				Vector3(bw * 1.25, lo_h, bw * 1.25),
				trim_col.darkened(0.03),
				bal_uv,
				0.96,
				ctx
			)
			_append_ashlar_box(
				st_trim,
				Transform3D(box_basis, Vector3(bp2.x, hi_y, bp2.y)),
				Vector3(bw * 0.85, hi_h, bw * 0.85),
				trim_col.lightened(0.02),
				bal_uv,
				0.98,
				ctx
			)

	# 5. Subtle rhythmic parapet merlon blocks atop crest parapets for silhouette readability
	if is_crest and slen >= 3.0:
		var merlon_n: int = clampi(int(floor(slen / 3.2)), 1, 48)
		if not st_trim.rock_audit_enabled or top_y >= st_trim.rock_max_y - 0.015:
			var ax_x2: Vector3 = box_basis.x
			var ax_y2: Vector3 = box_basis.y
			var ax_z2: Vector3 = box_basis.z
			var m_ox: Vector3 = ax_x2 * ((thick_m + 0.04) * 0.5)
			var m_oy: Vector3 = ax_y2 * 0.13
			var m_oz: Vector3 = ax_z2 * 0.46
			var mt_r: Color = trim_col.lightened(0.05)
			var ma_r: Color = trim_col.darkened(0.05)
			var mb_r: Color = trim_col.darkened(0.12)
			var mt_c := Color(mt_r.r, mt_r.g, mt_r.b, 1.0)
			var mb_c := Color(mb_r.r, mb_r.g, mb_r.b, 0.86)
			var ms_c := Color(trim_col.r, trim_col.g, trim_col.b, 1.0)
			var ma_c := Color(ma_r.r, ma_r.g, ma_r.b, 0.96)
			var inv_m: float = 1.0 / float(merlon_n)
			var my: float = top_y + 0.16
			for mi: int in range(merlon_n):
				var mf: float = (float(mi) + 0.5) * inv_m
				st_trim.add_box_precomp(
					Vector3(a2.x + delta.x * mf, my, a2.y + delta.y * mf),
					m_ox, m_oy, m_oz, ax_x2, ax_y2, ax_z2,
					mt_c, mb_c, ms_c, ma_c, bal_uv
				)
		else:
			for mi: int in range(merlon_n):
				var mf: float = (float(mi) + 0.5) / float(merlon_n)
				var mp2: Vector2 = a2.lerp(b2, mf)
				_append_ashlar_box(
					st_trim,
					Transform3D(box_basis, Vector3(mp2.x, top_y + 0.16, mp2.y)),
					Vector3(thick_m + 0.04, 0.26, 0.92),
					trim_col,
					bal_uv,
					1.0,
					ctx
				)


# ============================================================================
# True Wedge Voussoir, Groin Vault & Curved Spandrel Primitives
# ============================================================================

## Evaluate an exact semicircular or Gothic pointed arch intrados curve at `t in [0, 1]`.
## Returns Vector3(u_m, y_m, slope_angle_unused): x = tangent offset `u in [-half_span, +half_span]`,
## y = elevation `y in [springing_y, crown_y]`, with exact apex `(0.0, crown_y)` at `t = 0.5`.
static func eval_arch_intrados_2d(
	t: float,
	half_span: float,
	springing_y: float,
	crown_y: float,
	profile: String
) -> Vector2:
	var tc: float = clampf(t, 0.0, 1.0)
	var rise: float = maxf(crown_y - springing_y, 0.35)
	if profile == "pointed":
		# Two-centered equilateral pointed Gothic arch mapped cleanly onto (half_span, rise):
		# Left half (t in [0, 0.5]): center at (+1, 0), radius 2, theta from PI down to 2*PI/3
		# Right half (t in [0.5, 1.0]): mirror of left half -> exact crisp pointed apex at (0, crown_y)
		var inv_sqrt3: float = 1.0 / sqrt(3.0)
		if tc <= 0.5:
			var s: float = tc * 2.0
			var theta: float = lerpf(PI, 2.0 * PI / 3.0, s)
			var xn: float = 1.0 + 2.0 * cos(theta)
			var yn: float = (2.0 * sin(theta)) * inv_sqrt3
			return Vector2(xn * half_span, springing_y + yn * rise)
		else:
			var s: float = (1.0 - tc) * 2.0
			var theta: float = lerpf(PI, 2.0 * PI / 3.0, s)
			var xn: float = -(1.0 + 2.0 * cos(theta))
			var yn: float = (2.0 * sin(theta)) * inv_sqrt3
			return Vector2(xn * half_span, springing_y + yn * rise)
	# Semicircular / elliptical classical vault intrados
	var a: float = PI * tc
	return Vector2(-cos(a) * half_span, springing_y + sin(a) * rise)


static func _eval_arch_outward_radial_2d(
	t: float,
	half_span: float,
	springing_y: float,
	crown_y: float,
	profile: String
) -> Vector2:
	var tc: float = clampf(t, 0.0, 1.0)
	var rise: float = maxf(crown_y - springing_y, 0.35)
	if profile == "pointed":
		if absf(tc - 0.5) < 0.0038:
			return Vector2(0.0, 1.0)
		var inv_sqrt3: float = 0.5773502691896258
		if tc < 0.5:
			var theta: float = PI - tc * (2.0 * PI / 3.0)
			var n := Vector2(cos(theta) * inv_sqrt3 * rise, sin(theta) * half_span)
			return n.normalized() if n.length_squared() > 1e-10 else Vector2(0.0, 1.0)
		else:
			var theta: float = PI - (1.0 - tc) * (2.0 * PI / 3.0)
			var n := Vector2(-cos(theta) * inv_sqrt3 * rise, sin(theta) * half_span)
			return n.normalized() if n.length_squared() > 1e-10 else Vector2(0.0, 1.0)
	var a: float = PI * tc
	var ns := Vector2(-cos(a) * rise, sin(a) * half_span)
	return ns.normalized() if ns.length_squared() > 1e-10 else Vector2(0.0, 1.0)


static func _precompute_arch_samples(
	half_span: float,
	spring_y: float,
	crown_y: float,
	voussoir_count: int,
	arch_profile: String
) -> Dictionary:
	var n_v: int = clampi(voussoir_count, 7, 17)
	if n_v % 2 == 0:
		n_v += 1
	var mid_idx: int = n_v / 2
	var seg_n: int = n_v + 1
	var in_pts := PackedVector2Array()
	var rad_pts := PackedVector2Array()
	in_pts.resize(seg_n + 1)
	rad_pts.resize(seg_n + 1)
	var rise: float = maxf(crown_y - spring_y, 0.35)
	var is_pointed: bool = arch_profile == "pointed"
	var inv_n: float = 1.0 / float(n_v)
	var inv_sqrt3: float = 0.5773502691896258
	var out_i: int = 0
	for k: int in range(n_v + 1):
		var t: float = float(k) * inv_n
		if is_pointed:
			in_pts[out_i] = eval_arch_intrados_2d(t, half_span, spring_y, crown_y, arch_profile)
			rad_pts[out_i] = _eval_arch_outward_radial_2d(t, half_span, spring_y, crown_y, arch_profile)
		else:
			var a: float = PI * t
			var ca: float = cos(a)
			var sa: float = sin(a)
			in_pts[out_i] = Vector2(-ca * half_span, spring_y + sa * rise)
			var rn := Vector2(-ca * rise, sa * half_span)
			rad_pts[out_i] = rn.normalized() if rn.length_squared() > 1e-10 else Vector2(0.0, 1.0)
		out_i += 1
		if k == mid_idx:
			in_pts[out_i] = Vector2(0.0, crown_y)
			rad_pts[out_i] = Vector2(0.0, 1.0)
			out_i += 1
	return {
		"n_v": n_v,
		"mid_idx": mid_idx,
		"seg_n": seg_n,
		"in_pts": in_pts,
		"rad_pts": rad_pts,
	}


static func _append_voussoir_arch_ring(
	st_ashlar: FastMeshAccumulator,
	st_trim: FastMeshAccumulator,
	st_vault: FastMeshAccumulator,
	origin3: Vector3,
	tang3: Vector3,
	out3: Vector3,
	half_span: float,
	spring_y: float,
	crown_y: float,
	ring_depth: float,
	keystone_proj: float,
	d_outer_plane: float,
	d_inner_plane: float,
	voussoir_count: int,
	arch_profile: String,
	project_outer: bool,
	project_inner: bool,
	stone_col: Color,
	trim_col: Color,
	soffit_col: Color,
	zone_mat_id: float,
	ctx: Dictionary,
	arch_samples: Dictionary = {}
) -> void:
	var samples: Dictionary = arch_samples if not arch_samples.is_empty() else _precompute_arch_samples(half_span, spring_y, crown_y, voussoir_count, arch_profile)
	var n_v: int = int(samples["n_v"])
	var mid_idx: int = int(samples["mid_idx"])
	var in_pts: PackedVector2Array = samples["in_pts"] as PackedVector2Array
	var rad_pts: PackedVector2Array = samples["rad_pts"] as PackedVector2Array
	var d_hi_base: float = maxf(d_outer_plane, d_inner_plane)
	var d_lo_base: float = minf(d_outer_plane, d_inner_plane)
	# Carry a coherent quarry tint through each arch, independent of traversal order.
	var quarry: int = absi(roundi(origin3.x * 2.0) * 17 + roundi(origin3.z * 2.0) * 31 + roundi(spring_y)) % 5
	var dressed: Color = trim_col.lerp(Color(0.74, 0.62, 0.46), float(quarry) * 0.085)
	var stone_light: Color = stone_col.lightened(0.04)
	var key_col: Color = dressed.lightened(0.14)
	var uv_trim := Vector2(9.0, 0.50)
	var uv_stone := Vector2(zone_mat_id, 0.0)
	var neg_out3: Vector3 = -out3
	var sof_vc := Color(soffit_col.r, soffit_col.g, soffit_col.b, 0.72)
	var fast_ring_fb: bool = (not st_ashlar.rock_audit_enabled) or (spring_y >= st_ashlar.rock_max_y - 0.015)
	var flip_fb: bool = tang3.cross(Vector3.UP).dot(out3) >= 0.0
	if fast_ring_fb and spring_y < st_ashlar.min_y:
		st_ashlar.min_y = spring_y

	var seg_cursor: int = 0
	for vi: int in range(n_v):
		var is_keystone: bool = (vi == mid_idx)
		var step_r: float = ring_depth * (1.28 if is_keystone else (1.06 if (vi % 2 == 0) else 0.96))
		var proj_extra: float = keystone_proj if is_keystone else (0.11 if (vi % 2 == 0) else 0.065)
		var d_f: float = d_hi_base + (proj_extra if project_outer else 0.0)
		var d_b: float = d_lo_base - (proj_extra if project_inner else 0.0)
		var off_f: Vector3 = out3 * d_f
		var off_b: Vector3 = out3 * d_b

		var v_col: Color
		if is_keystone:
			v_col = key_col
		else:
			v_col = (dressed if vi % 2 == 0 else stone_light).darkened(0.014 * float((vi * 3 + quarry) % 5))
		var v_col_f := Color(v_col.r, v_col.g, v_col.b, 1.0)
		var v_col_b_r: Color = v_col.darkened(0.05)
		var v_col_b := Color(v_col_b_r.r, v_col_b_r.g, v_col_b_r.b, 0.94)
		var v_col_ext_r: Color = v_col.lightened(0.04)
		var v_col_ext := Color(v_col_ext_r.r, v_col_ext_r.g, v_col_ext_r.b, 0.98)
		var v_col_j_r: Color = v_col.darkened(0.10)
		var v_col_joint := Color(v_col_j_r.r, v_col_j_r.g, v_col_j_r.b, 0.90)
		var uv_tag: Vector2 = uv_trim if (is_keystone or (vi % 2 == 0)) else uv_stone

		var sub_count: int = 2 if is_keystone else 1
		for _sub_i: int in range(sub_count):
			var in_a: Vector2 = in_pts[seg_cursor]
			var in_b: Vector2 = in_pts[seg_cursor + 1]
			var rad_a: Vector2 = rad_pts[seg_cursor]
			var rad_b: Vector2 = rad_pts[seg_cursor + 1]
			seg_cursor += 1
			var out_a: Vector2 = in_a + rad_a * step_r
			var out_b: Vector2 = in_b + rad_b * step_r

			var base_in_a: Vector3 = origin3 + tang3 * in_a.x + Vector3(0.0, in_a.y, 0.0)
			var base_in_b: Vector3 = origin3 + tang3 * in_b.x + Vector3(0.0, in_b.y, 0.0)
			var base_out_a: Vector3 = origin3 + tang3 * out_a.x + Vector3(0.0, out_a.y, 0.0)
			var base_out_b: Vector3 = origin3 + tang3 * out_b.x + Vector3(0.0, out_b.y, 0.0)

			var p_in_a_f: Vector3 = base_in_a + off_f
			var p_in_b_f: Vector3 = base_in_b + off_f
			var p_out_b_f: Vector3 = base_out_b + off_f
			var p_out_a_f: Vector3 = base_out_a + off_f

			var p_in_a_b: Vector3 = base_in_a + off_b
			var p_in_b_b: Vector3 = base_in_b + off_b
			var p_out_b_b: Vector3 = base_out_b + off_b
			var p_out_a_b: Vector3 = base_out_a + off_b

			# Keep both complete arch faces in the long-range masonry batch. Only
			# short return faces may disappear with the trim beyond the near ring.
			if fast_ring_fb:
				if flip_fb:
					st_ashlar.add_quad_raw(p_in_a_f, p_out_a_f, p_out_b_f, p_in_b_f, out3, v_col_f, uv_tag)
					st_ashlar.add_quad_raw(p_in_b_b, p_out_b_b, p_out_a_b, p_in_a_b, neg_out3, v_col_b, uv_tag)
				else:
					st_ashlar.add_quad_raw(p_in_a_f, p_in_b_f, p_out_b_f, p_out_a_f, out3, v_col_f, uv_tag)
					st_ashlar.add_quad_raw(p_in_b_b, p_in_a_b, p_out_a_b, p_out_b_b, neg_out3, v_col_b, uv_tag)
			else:
				st_ashlar.emit_planar_quad_unit_n(p_in_a_f, p_in_b_f, p_out_b_f, p_out_a_f, out3, v_col_f, uv_tag, ctx)
				st_ashlar.emit_planar_quad_unit_n(p_in_b_b, p_in_a_b, p_out_a_b, p_out_b_b, neg_out3, v_col_b, uv_tag, ctx)

			# Intrados soffit (normal strictly inward/downward toward arch opening)
			var mid_rad: Vector2 = (rad_a + rad_b).normalized()
			var soffit_n: Vector3 = -(tang3 * mid_rad.x + Vector3(0.0, mid_rad.y, 0.0)).normalized()
			st_vault.emit_planar_quad_unit_n(p_in_a_b, p_in_b_b, p_in_b_f, p_in_a_f, soffit_n, sof_vc, uv_stone, ctx)

			# Extrados (normal strictly outward/upward)
			var ext_e: Vector3 = p_out_b_f - p_out_a_f
			var ext_n: Vector3 = out3.cross(ext_e)
			if ext_n.length_squared() > 1e-10:
				ext_n = ext_n.normalized()
				if ext_n.dot(-soffit_n) < 0.0:
					ext_n = -ext_n
			else:
				ext_n = -soffit_n
			st_trim.emit_planar_quad_unit_n(p_out_a_f, p_out_b_f, p_out_b_b, p_out_a_b, ext_n, v_col_ext, uv_tag, ctx)

			# Radial wedge joint faces (outermost boundaries of each stone block)
			var jn_a: Vector3 = out3.cross(p_out_a_f - p_in_a_f)
			if jn_a.length_squared() > 1e-10:
				jn_a = jn_a.normalized()
				if jn_a.dot(p_in_a_f - p_in_b_f) < 0.0:
					jn_a = -jn_a
			else:
				jn_a = (p_in_a_f - p_in_b_f).normalized()
			var jn_b: Vector3 = out3.cross(p_out_b_f - p_in_b_f)
			if jn_b.length_squared() > 1e-10:
				jn_b = jn_b.normalized()
				if jn_b.dot(p_in_b_f - p_in_a_f) < 0.0:
					jn_b = -jn_b
			else:
				jn_b = (p_in_b_f - p_in_a_f).normalized()
			st_trim.emit_planar_quad_unit_n(p_in_a_b, p_in_a_f, p_out_a_f, p_out_a_b, jn_a, v_col_joint, uv_tag, ctx)
			st_trim.emit_planar_quad_unit_n(p_in_b_f, p_in_b_b, p_out_b_b, p_out_b_f, jn_b, v_col_joint, uv_tag, ctx)

		ctx["voussoir_total_count"] = int(ctx["voussoir_total_count"]) + 1
		if is_keystone:
			ctx["keystone_count"] = int(ctx["keystone_count"]) + 1


static func _append_coffered_barrel_vault_tunnel(
	st_vault: FastMeshAccumulator,
	st_trim: FastMeshAccumulator,
	origin3: Vector3,
	tang3: Vector3,
	out3: Vector3,
	half_span: float,
	spring_y: float,
	crown_y: float,
	d_front: float,
	d_back: float,
	voussoir_count: int,
	arch_profile: String,
	soffit_col: Color,
	rib_col: Color,
	zone_mat_id: float,
	ctx: Dictionary,
	arch_samples: Dictionary = {}
) -> void:
	var d_hi: float = maxf(d_front, d_back)
	var d_lo: float = minf(d_front, d_back)
	var tunnel_len: float = d_hi - d_lo
	if tunnel_len <= 0.05:
		return

	var samples: Dictionary = arch_samples if not arch_samples.is_empty() else _precompute_arch_samples(half_span, spring_y, crown_y, voussoir_count, arch_profile)
	var seg_n: int = int(samples["seg_n"])
	var in_pts: PackedVector2Array = samples["in_pts"] as PackedVector2Array
	var rad_pts: PackedVector2Array = samples["rad_pts"] as PackedVector2Array
	var bays_d: int = clampi(int(round(tunnel_len / 1.15)), 2, 5)
	var coffer_recess_up: float = 0.07 # Strictly UPWARD radially away from clearance volume!
	var rib_w: float = minf(0.24, tunnel_len / float(bays_d * 3))
	var uv_stone := Vector2(zone_mat_id, 0.0)
	var uv_trim := Vector2(9.0, 0.50)
	var sof_dark_r: Color = soffit_col.darkened(0.04)
	var sof_dark_c := Color(sof_dark_r.r, sof_dark_r.g, sof_dark_r.b, 0.64)
	var rib_c := Color(rib_col.r, rib_col.g, rib_col.b, 0.76)
	var rib_dark_r: Color = rib_col.darkened(0.08)
	var rib_dark_c := Color(rib_dark_r.r, rib_dark_r.g, rib_dark_r.b, 0.70)
	var neg_out3: Vector3 = -out3

	# Precompute base 3D arch points and normals once across all tunnel depth bays
	var base_in := PackedVector3Array()
	var base_cof := PackedVector3Array()
	var seg_soffit_n := PackedVector3Array()
	base_in.resize(seg_n + 1)
	base_cof.resize(seg_n + 1)
	seg_soffit_n.resize(seg_n)
	for pi: int in range(seg_n + 1):
		var inp: Vector2 = in_pts[pi]
		var rdp: Vector2 = rad_pts[pi]
		var cfp: Vector2 = inp + rdp * coffer_recess_up
		base_in[pi] = origin3 + tang3 * inp.x + Vector3(0.0, inp.y, 0.0)
		base_cof[pi] = origin3 + tang3 * cfp.x + Vector3(0.0, cfp.y, 0.0)
	for si: int in range(seg_n):
		var mid_rad: Vector2 = (rad_pts[si] + rad_pts[si + 1]).normalized()
		seg_soffit_n[si] = -(tang3 * mid_rad.x + Vector3(0.0, mid_rad.y, 0.0)).normalized()

	for db: int in range(bays_d):
		var z0: float = lerpf(d_hi, d_lo, float(db) / float(bays_d))
		var z1: float = lerpf(d_hi, d_lo, float(db + 1) / float(bays_d))
		var z_c0: float = z0 - rib_w * 0.5
		var z_c1: float = z1 + rib_w * 0.5
		var off_z0: Vector3 = out3 * z0
		var off_z1: Vector3 = out3 * z1
		var off_c0: Vector3 = out3 * z_c0
		var off_c1: Vector3 = out3 * z_c1

		for si: int in range(seg_n):
			var bia: Vector3 = base_in[si]
			var bib: Vector3 = base_in[si + 1]
			var bca: Vector3 = base_cof[si]
			var bcb: Vector3 = base_cof[si + 1]
			var soffit_n: Vector3 = seg_soffit_n[si]

			# Coffered vault panel recessed slightly UPWARD into the vault masonry
			var ca0: Vector3 = bca + off_c0
			var cb0: Vector3 = bcb + off_c0
			var cb1: Vector3 = bcb + off_c1
			var ca1: Vector3 = bca + off_c1
			st_vault.emit_planar_quad_unit_n(ca1, cb1, cb0, ca0, soffit_n, sof_dark_c, uv_stone, ctx)

			# Front and back transverse stone vault ribs sitting cleanly AT intrados_y (zero droop below!)
			var ra0: Vector3 = bia + off_z0
			var rb0: Vector3 = bib + off_z0
			var ra_in: Vector3 = bia + off_c0
			var rb_in: Vector3 = bib + off_c0
			st_trim.emit_planar_quad_unit_n(ra_in, rb_in, rb0, ra0, soffit_n, rib_c, uv_trim, ctx)
			# Step reveal from rib up into coffer panel
			st_trim.emit_planar_quad_unit_n(ra_in, rb_in, cb0, ca0, neg_out3, rib_dark_c, uv_trim, ctx)

			var ra1: Vector3 = bia + off_z1
			var rb1: Vector3 = bib + off_z1
			var ra_b: Vector3 = bia + off_c1
			var rb_b: Vector3 = bib + off_c1
			st_trim.emit_planar_quad_unit_n(ra1, rb1, rb_b, ra_b, soffit_n, rib_c, uv_trim, ctx)
			st_trim.emit_planar_quad_unit_n(rb_b, ra_b, ca1, cb1, out3, rib_dark_c, uv_trim, ctx)


static func _append_groin_ribbed_recess_vault(
	st_vault: FastMeshAccumulator,
	st_trim: FastMeshAccumulator,
	origin3: Vector3,
	tang3: Vector3,
	out3: Vector3,
	half_span: float,
	spring_y: float,
	crown_y: float,
	d_front: float,
	d_back: float,
	voussoir_count: int,
	arch_profile: String,
	soffit_col: Color,
	rib_col: Color,
	zone_mat_id: float,
	ctx: Dictionary,
	arch_samples: Dictionary = {}
) -> void:
	var d_hi: float = maxf(d_front, d_back)
	var d_lo: float = minf(d_front, d_back)
	if d_hi - d_lo <= 0.04:
		return

	var samples: Dictionary = arch_samples if not arch_samples.is_empty() else _precompute_arch_samples(half_span, spring_y, crown_y, voussoir_count, arch_profile)
	var seg_n: int = int(samples["seg_n"])
	var in_pts: PackedVector2Array = samples["in_pts"] as PackedVector2Array
	var rad_pts: PackedVector2Array = samples["rad_pts"] as PackedVector2Array
	var d_mid: float = 0.5 * (d_hi + d_lo)
	var off_hi: Vector3 = out3 * d_hi
	var off_lo: Vector3 = out3 * d_lo
	var uv_stone := Vector2(zone_mat_id, 0.0)
	var uv_trim := Vector2(9.0, 0.50)

	var sof_vc := Color(soffit_col.r, soffit_col.g, soffit_col.b, 0.64)
	var rib_vc := Color(rib_col.r, rib_col.g, rib_col.b, 0.78)

	# 1. Continuous deep inner barrel-vault soffit lining from d_hi back to d_lo (0.8-1.2 m depth!)
	for si: int in range(seg_n):
		var in_a: Vector2 = in_pts[si]
		var in_b: Vector2 = in_pts[si + 1]
		var rad_a: Vector2 = rad_pts[si]
		var rad_b: Vector2 = rad_pts[si + 1]
		var mid_rad: Vector2 = (rad_a + rad_b).normalized()
		var soffit_n: Vector3 = -(tang3 * mid_rad.x + Vector3(0.0, mid_rad.y, 0.0)).normalized()

		# Slight stepped inward archivolt offset at mid-depth for authentic multi-order stone arch depth
		var inner_a: Vector2 = in_a - rad_a * 0.05
		var inner_b: Vector2 = in_b - rad_b * 0.05
		var base_inner_a: Vector3 = origin3 + tang3 * inner_a.x + Vector3(0.0, inner_a.y, 0.0)
		var base_inner_b: Vector3 = origin3 + tang3 * inner_b.x + Vector3(0.0, inner_b.y, 0.0)
		var p_af: Vector3 = base_inner_a + off_hi
		var p_bf: Vector3 = base_inner_b + off_hi
		var p_ab: Vector3 = base_inner_a + off_lo
		var p_bb: Vector3 = base_inner_b + off_lo

		# Inner barrel soffit (AO alpha 0.62 at deepest recess)
		st_vault.emit_planar_quad_unit_n(p_ab, p_bb, p_bf, p_af, soffit_n, sof_vc, uv_stone, ctx)

		# Stepped outer archivolt shoulder reveal at d_hi
		var o_af: Vector3 = origin3 + tang3 * in_a.x + Vector3(0.0, in_a.y, 0.0) + off_hi
		var o_bf: Vector3 = origin3 + tang3 * in_b.x + Vector3(0.0, in_b.y, 0.0) + off_hi
		st_trim.emit_planar_quad_unit_n(p_af, p_bf, o_bf, o_af, out3, rib_vc, uv_trim, ctx)

	# 2. Diagonal crossed groin vault ribs converging onto a central carved stone vault boss!
	var boss_pos: Vector3 = origin3 + Vector3(0.0, crown_y - 0.09, 0.0) + out3 * d_mid
	var box_basis: Basis = _right_handed_basis(tang3)
	_append_ashlar_box(
		st_trim,
		Transform3D(box_basis, boss_pos),
		Vector3(0.28, 0.16, 0.34),
		rib_col.lightened(0.08),
		uv_trim,
		0.76,
		ctx
	)
	var rib_steps: int = 4
	var rib_c_l: Array[Vector3] = []
	var rib_c_r: Array[Vector3] = []
	for ri: int in range(rib_steps + 1):
		var f: float = float(ri) / float(rib_steps)
		var cl: Vector2 = eval_arch_intrados_2d(0.5 * f, half_span, spring_y, crown_y, arch_profile)
		var cr: Vector2 = eval_arch_intrados_2d(1.0 - 0.5 * f, half_span, spring_y, crown_y, arch_profile)
		rib_c_l.append(origin3 + tang3 * cl.x + Vector3(0.0, cl.y - 0.07, 0.0))
		rib_c_r.append(origin3 + tang3 * cr.x + Vector3(0.0, cr.y - 0.07, 0.0))
	var fast_rib: bool = (not st_trim.rock_audit_enabled) or (spring_y - 0.25 >= st_trim.rock_max_y - 0.015)
	if fast_rib:
		var rt_r: Color = rib_col.lightened(0.05)
		var ra_r: Color = rib_col.darkened(0.05)
		var rb_r: Color = rib_col.darkened(0.12)
		var rt_c := Color(rt_r.r, rt_r.g, rt_r.b, 0.72)
		var rb_c := Color(rb_r.r, rb_r.g, rb_r.b, 0.72 * 0.86)
		var rs_c := Color(rib_col.r, rib_col.g, rib_col.b, 0.72)
		var ra_c := Color(ra_r.r, ra_r.g, ra_r.b, 0.72 * 0.96)
		for d_end: float in [d_hi, d_lo]:
			for ri: int in range(rib_steps):
				var f0: float = float(ri) / float(rib_steps)
				var f1: float = float(ri + 1) / float(rib_steps)
				var off0: Vector3 = out3 * lerpf(d_end, d_mid, f0)
				var off1: Vector3 = out3 * lerpf(d_end, d_mid, f1)
				_append_rib_beam_precomp(st_trim, rib_c_l[ri] + off0, rib_c_l[ri + 1] + off1, 0.055, rt_c, rb_c, rs_c, ra_c, uv_trim)
				_append_rib_beam_precomp(st_trim, rib_c_r[ri] + off0, rib_c_r[ri + 1] + off1, 0.055, rt_c, rb_c, rs_c, ra_c, uv_trim)
	else:
		for d_end: float in [d_hi, d_lo]:
			for ri: int in range(rib_steps):
				var f0: float = float(ri) / float(rib_steps)
				var f1: float = float(ri + 1) / float(rib_steps)
				var off0: Vector3 = out3 * lerpf(d_end, d_mid, f0)
				var off1: Vector3 = out3 * lerpf(d_end, d_mid, f1)
				_append_rib_beam(st_trim, rib_c_l[ri] + off0, rib_c_l[ri + 1] + off1, 0.11, rib_col, uv_trim, 0.72, ctx)
				_append_rib_beam(st_trim, rib_c_r[ri] + off0, rib_c_r[ri + 1] + off1, 0.11, rib_col, uv_trim, 0.72, ctx)


static func _append_arch_haunch_spandrel(
	st_ashlar: FastMeshAccumulator,
	origin3: Vector3,
	tang3: Vector3,
	out3: Vector3,
	half_span: float,
	spring_y: float,
	crown_y: float,
	spandrel_top_y: float,
	d_front: float,
	d_back: float,
	voussoir_count: int,
	arch_profile: String,
	stone_col: Color,
	zone_mat_id: float,
	ao_alpha: float,
	ctx: Dictionary,
	arch_samples: Dictionary = {}
) -> void:
	var d_hi: float = maxf(d_front, d_back)
	var d_lo: float = minf(d_front, d_back)
	var top_y: float = maxf(spandrel_top_y, crown_y)
	var samples: Dictionary = arch_samples if not arch_samples.is_empty() else _precompute_arch_samples(half_span, spring_y, crown_y, voussoir_count, arch_profile)
	var seg_n: int = int(samples["seg_n"])
	var in_pts: PackedVector2Array = samples["in_pts"] as PackedVector2Array
	var uv_tag := Vector2(zone_mat_id, 0.0)
	var off_hi: Vector3 = out3 * d_hi
	var off_lo: Vector3 = out3 * d_lo
	var neg_out3: Vector3 = -out3
	var front_c := Color(stone_col.r, stone_col.g, stone_col.b, clampf(ao_alpha, 0.25, 1.0))
	var back_raw: Color = stone_col.darkened(0.06)
	var back_c := Color(back_raw.r, back_raw.g, back_raw.b, clampf(ao_alpha * 0.94, 0.25, 1.0))
	var top_raw: Color = stone_col.lightened(0.04)
	var top_c := Color(top_raw.r, top_raw.g, top_raw.b, clampf(ao_alpha, 0.25, 1.0))

	for si: int in range(seg_n):
		var in_a: Vector2 = in_pts[si]
		var in_b: Vector2 = in_pts[si + 1]
		# Offset +0.06m strictly ABOVE intrados (inside the 0.50-0.85m thick voussoir stone ring)
		# so spandrel haunches are 100% watertight yet NEVER touch the arch opening clearance!
		var ya: float = minf(in_a.y + 0.06, top_y)
		var yb: float = minf(in_b.y + 0.06, top_y)
		if top_y - minf(ya, yb) < 0.03:
			continue

		var base_a_xz: Vector3 = origin3 + tang3 * in_a.x
		var base_b_xz: Vector3 = origin3 + tang3 * in_b.x
		var f_ba: Vector3 = base_a_xz + Vector3(0.0, ya, 0.0) + off_hi
		var f_bb: Vector3 = base_b_xz + Vector3(0.0, yb, 0.0) + off_hi
		var f_tb: Vector3 = base_b_xz + Vector3(0.0, top_y, 0.0) + off_hi
		var f_ta: Vector3 = base_a_xz + Vector3(0.0, top_y, 0.0) + off_hi

		var b_ba: Vector3 = base_a_xz + Vector3(0.0, ya, 0.0) + off_lo
		var b_bb: Vector3 = base_b_xz + Vector3(0.0, yb, 0.0) + off_lo
		var b_tb: Vector3 = base_b_xz + Vector3(0.0, top_y, 0.0) + off_lo
		var b_ta: Vector3 = base_a_xz + Vector3(0.0, top_y, 0.0) + off_lo

		var a_open: bool = (top_y - ya) > 0.015
		var b_open: bool = (top_y - yb) > 0.015

		if a_open and b_open:
			st_ashlar.emit_planar_quad_unit_n(f_ba, f_bb, f_tb, f_ta, out3, front_c, uv_tag, ctx)
			st_ashlar.emit_planar_quad_unit_n(b_bb, b_ba, b_ta, b_tb, neg_out3, back_c, uv_tag, ctx)
		elif a_open:
			_emit_tri_outward(st_ashlar, f_ba, f_bb, f_ta, out3, front_c, uv_tag, ctx)
			_emit_tri_outward(st_ashlar, b_bb, b_ba, b_ta, neg_out3, back_c, uv_tag, ctx)
		elif b_open:
			_emit_tri_outward(st_ashlar, f_ba, f_bb, f_tb, out3, front_c, uv_tag, ctx)
			_emit_tri_outward(st_ashlar, b_bb, b_ba, b_tb, neg_out3, back_c, uv_tag, ctx)
		else:
			continue

		# Top horizontal cap (+UP)
		st_ashlar.emit_planar_quad_unit_n(f_ta, f_tb, b_tb, b_ta, Vector3.UP, top_c, uv_tag, ctx)


static func _append_raking_wedge_prism(
	st: FastMeshAccumulator,
	origin3: Vector3,
	tang3: Vector3,
	out3: Vector3,
	width_m: float,
	y_lo: float,
	y_hi: float,
	proj_lo: float,
	proj_hi: float,
	col: Color,
	uv_tag: Vector2,
	ao_alpha: float,
	ctx: Dictionary
) -> void:
	if y_hi <= y_lo + 0.02 or width_m <= 0.05:
		return
	var hw: float = width_m * 0.5
	var p_b0l: Vector3 = origin3 - tang3 * hw + Vector3(0.0, y_lo, 0.0)
	var p_b0r: Vector3 = origin3 + tang3 * hw + Vector3(0.0, y_lo, 0.0)
	var p_f0l: Vector3 = p_b0l + out3 * proj_lo
	var p_f0r: Vector3 = p_b0r + out3 * proj_lo

	var p_b1l: Vector3 = origin3 - tang3 * hw + Vector3(0.0, y_hi, 0.0)
	var p_b1r: Vector3 = origin3 + tang3 * hw + Vector3(0.0, y_hi, 0.0)
	var p_f1l: Vector3 = p_b1l + out3 * proj_hi
	var p_f1r: Vector3 = p_b1r + out3 * proj_hi

	# Sloped front weathering face (normal angled outward + upward!)
	var slope_v: Vector3 = (p_f1l - p_f0l)
	var slope_n: Vector3 = (Vector3.UP * maxf(proj_lo - proj_hi, 0.05) + out3 * maxf(y_hi - y_lo, 0.05)).normalized()
	if slope_v.length_squared() > 1e-6:
		_emit_quad_outward(st, p_f0l, p_f0r, p_f1r, p_f1l, slope_n, col.lightened(0.05), uv_tag, ao_alpha, ctx)
	# Top cap (+UP)
	_emit_quad_outward(st, p_f1l, p_f1r, p_b1r, p_b1l, Vector3.UP, col.lightened(0.07), uv_tag, ao_alpha, ctx)
	# Bottom cap (-UP)
	_emit_quad_outward(st, p_b0l, p_b0r, p_f0r, p_f0l, Vector3.DOWN, col.darkened(0.12), uv_tag, ao_alpha * 0.90, ctx)
	# Left & right sloped side cheeks
	_emit_quad_outward(st, p_b0l, p_f0l, p_f1l, p_b1l, -tang3, col.darkened(0.06), uv_tag, ao_alpha * 0.95, ctx)
	_emit_quad_outward(st, p_f0r, p_b0r, p_b1r, p_f1r, tang3, col.darkened(0.06), uv_tag, ao_alpha * 0.95, ctx)


static func _append_rib_beam_precomp(
	st: FastMeshAccumulator,
	a: Vector3,
	b: Vector3,
	half_t: float,
	top_c: Color,
	bot_c: Color,
	side_c: Color,
	side_alt: Color,
	uv_tag: Vector2
) -> void:
	var seg: Vector3 = b - a
	var slen: float = seg.length()
	if slen < 0.04:
		return
	var z_ax: Vector3 = seg / slen
	var ref_up: Vector3 = Vector3.UP if absf(z_ax.y) < 0.95 else Vector3.RIGHT
	var x_ax: Vector3 = ref_up.cross(z_ax).normalized()
	var y_ax: Vector3 = z_ax.cross(x_ax).normalized()
	st.add_box_precomp(
		(a + b) * 0.5,
		x_ax * half_t,
		y_ax * half_t,
		z_ax * ((slen + 0.03) * 0.5),
		x_ax, y_ax, z_ax,
		top_c, bot_c, side_c, side_alt, uv_tag
	)


static func _append_rib_beam(
	st: FastMeshAccumulator,
	a: Vector3,
	b: Vector3,
	thickness: float,
	col: Color,
	uv_tag: Vector2,
	ao_alpha: float,
	ctx: Dictionary
) -> void:
	var seg: Vector3 = b - a
	var slen: float = seg.length()
	if slen < 0.04:
		return
	var z_ax: Vector3 = seg / slen
	var ref_up: Vector3 = Vector3.UP if absf(z_ax.y) < 0.95 else Vector3.RIGHT
	var x_ax: Vector3 = ref_up.cross(z_ax).normalized()
	var y_ax: Vector3 = z_ax.cross(x_ax).normalized()
	var basis := Basis(x_ax, y_ax, z_ax)
	_append_ashlar_box(st, Transform3D(basis, (a + b) * 0.5), Vector3(thickness, thickness, slen + 0.03), col, uv_tag, ao_alpha, ctx)


# ============================================================================
# Low-Level Clean Winding, Outward Normal & Rock-Audit Mesh Primitives
# ============================================================================

static func _append_ashlar_box(
	st: FastMeshAccumulator,
	xform: Transform3D,
	size: Vector3,
	base_col: Color,
	uv_tag: Vector2,
	ao_alpha: float,
	ctx: Dictionary
) -> void:
	var h: Vector3 = size * 0.5
	if h.x <= 1e-4 or h.y <= 1e-4 or h.z <= 1e-4:
		return
	var bx: Vector3 = xform.basis.x
	var by: Vector3 = xform.basis.y
	var bz: Vector3 = xform.basis.z
	var ox: Vector3 = bx * h.x
	var oy: Vector3 = by * h.y
	var oz: Vector3 = bz * h.z
	var orig: Vector3 = xform.origin
	var p000: Vector3 = orig - ox - oy - oz
	var p001: Vector3 = orig - ox - oy + oz
	var p010: Vector3 = orig - ox + oy - oz
	var p011: Vector3 = orig - ox + oy + oz
	var p100: Vector3 = orig + ox - oy - oz
	var p101: Vector3 = orig + ox - oy + oz
	var p110: Vector3 = orig + ox + oy - oz
	var p111: Vector3 = orig + ox + oy + oz

	var lx2: float = bx.length_squared()
	var ly2: float = by.length_squared()
	var lz2: float = bz.length_squared()
	var unit_basis: bool = absf(lx2 - 1.0) < 1e-4 and absf(ly2 - 1.0) < 1e-4 and absf(lz2 - 1.0) < 1e-4
	var ax_x: Vector3
	var ax_y: Vector3
	var ax_z: Vector3
	var hx_w: float
	var hy_w: float
	var hz_w: float
	if unit_basis:
		ax_x = bx
		ax_y = by
		ax_z = bz
		hx_w = h.x
		hy_w = h.y
		hz_w = h.z
	else:
		var lx: float = sqrt(lx2)
		var ly: float = sqrt(ly2)
		var lz: float = sqrt(lz2)
		ax_x = bx / lx if lx > 1e-8 else Vector3.RIGHT
		ax_y = by / ly if ly > 1e-8 else Vector3.UP
		ax_z = bz / lz if lz > 1e-8 else Vector3.BACK
		hx_w = h.x * lx
		hy_w = h.y * ly
		hz_w = h.z * lz

	# Single-pass gentle directional face value shift (ZERO stacked darkening / double-AO!)
	var top_raw: Color = base_col.lightened(0.05)
	var side_alt_raw: Color = base_col.darkened(0.05)
	var bot_raw: Color = base_col.darkened(0.12)

	var box_min_y: float = orig.y - absf(ox.y) - absf(oy.y) - absf(oz.y)
	var need_rock_audit: bool = st.rock_audit_enabled and box_min_y < st.rock_max_y - 0.015
	if (
		not need_rock_audit
		and ax_x.cross(ax_y).dot(ax_z) > 0.99
		and 4.0 * hx_w * hz_w > TRI_AREA2_EPS
		and 4.0 * hx_w * hy_w > TRI_AREA2_EPS
		and 4.0 * hy_w * hz_w > TRI_AREA2_EPS
	):
		if box_min_y < st.min_y:
			st.min_y = box_min_y
		var a_main: float = clampf(ao_alpha, 0.25, 1.0)
		var a_bot: float = clampf(ao_alpha * 0.86, 0.25, 1.0)
		var a_alt: float = clampf(ao_alpha * 0.96, 0.25, 1.0)
		st.add_box_fast(
			p000, p001, p010, p011,
			p100, p101, p110, p111,
			ax_x, ax_y, ax_z,
			Color(top_raw.r, top_raw.g, top_raw.b, a_main),
			Color(bot_raw.r, bot_raw.g, bot_raw.b, a_bot),
			Color(base_col.r, base_col.g, base_col.b, a_main),
			Color(side_alt_raw.r, side_alt_raw.g, side_alt_raw.b, a_alt),
			uv_tag
		)
		return

	_emit_quad_outward(st, p011, p111, p110, p010, ax_y, top_raw, uv_tag, ao_alpha, ctx)
	_emit_quad_outward(st, p000, p100, p101, p001, -ax_y, bot_raw, uv_tag, ao_alpha * 0.86, ctx)
	_emit_quad_outward(st, p001, p101, p111, p011, ax_z, base_col, uv_tag, ao_alpha, ctx)
	_emit_quad_outward(st, p100, p000, p010, p110, -ax_z, side_alt_raw, uv_tag, ao_alpha * 0.96, ctx)
	_emit_quad_outward(st, p101, p100, p110, p111, ax_x, base_col, uv_tag, ao_alpha, ctx)
	_emit_quad_outward(st, p000, p001, p011, p010, -ax_x, side_alt_raw, uv_tag, ao_alpha * 0.96, ctx)


static func _audit_tri_rock_seam(v0: Vector3, v1: Vector3, v2: Vector3, ctx: Dictionary) -> void:
	var rock_ctx: Dictionary = ctx["rock_ctx"] as Dictionary
	var poly_r: Array[Vector2] = ctx["poly"] as Array[Vector2]
	var st_r: PackedFloat64Array = ctx["stations"] as PackedFloat64Array
	for vx: Vector3 in [v0, v1, v2]:
		var vxz := Vector2(vx.x, vx.z)
		var s_v: float = _project_point_station(poly_r, st_r, vxz)
		var cy_v: float = _sample_rock_contact_y(rock_ctx, s_v, vxz)
		if is_finite(cy_v) and vx.y < cy_v - 0.015:
			ctx["rock_seam_violations"] = int(ctx["rock_seam_violations"]) + 1
			return


static func _emit_quad_outward(
	st: FastMeshAccumulator,
	a: Vector3,
	b: Vector3,
	c: Vector3,
	d: Vector3,
	desired_outward: Vector3,
	col: Color,
	uv_tag: Vector2,
	ao_alpha: float,
	ctx: Dictionary
) -> void:
	var vcol := Color(col.r, col.g, col.b, clampf(ao_alpha, 0.25, 1.0))
	var ca: Vector3 = c - a
	var geo1: Vector3 = ca.cross(b - a)
	var len1_sq: float = geo1.length_squared()
	var geo2: Vector3 = (d - a).cross(ca)
	var len2_sq: float = geo2.length_squared()
	var eps_sq: float = TRI_AREA2_EPS * TRI_AREA2_EPS
	if len1_sq > eps_sq and len2_sq > eps_sq:
		var dot12: float = geo1.dot(geo2)
		if dot12 > 0.0 and (dot12 * dot12) >= 0.990025 * len1_sq * len2_sq:
			var n_ref: Vector3 = desired_outward if desired_outward.length_squared() > 1e-10 else Vector3.UP
			var d1: float = geo1.dot(n_ref)
			var d2: float = geo2.dot(n_ref)
			if (d1 >= 0.0 and d2 >= 0.0) or (d1 < 0.0 and d2 < 0.0):
				var q_min_y: float = minf(minf(a.y, b.y), minf(c.y, d.y))
				if q_min_y < st.min_y:
					st.min_y = q_min_y
				if st.rock_audit_enabled and q_min_y < st.rock_max_y - 0.015:
					_audit_tri_rock_seam(a, b, c, ctx)
					_audit_tri_rock_seam(a, c, d, ctx)
				var out_n: Vector3 = (geo1 + geo2).normalized()
				if d1 >= 0.0:
					st.add_quad_raw(a, b, c, d, out_n, vcol, uv_tag)
				else:
					st.add_quad_raw(a, d, c, b, -out_n, vcol, uv_tag)
				return
	var n_want: Vector3 = desired_outward.normalized() if desired_outward.length_squared() > 1e-10 else Vector3.UP
	_emit_tri_outward(st, a, b, c, n_want, vcol, uv_tag, ctx)
	_emit_tri_outward(st, a, c, d, n_want, vcol, uv_tag, ctx)


static func _emit_tri_outward(
	st: FastMeshAccumulator,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	n_want: Vector3,
	vcol: Color,
	uv_tag: Vector2,
	ctx: Dictionary
) -> void:
	# Godot 4 front-facing triangle (v0, v1, v2) has outward normal (v2 - v0).cross(v1 - v0)
	var geo_n: Vector3 = (v2 - v0).cross(v1 - v0)
	var area2: float = geo_n.length()
	if area2 <= TRI_AREA2_EPS:
		st.degenerate_skipped += 1
		return

	var min_y: float = minf(v0.y, minf(v1.y, v2.y))
	if min_y < st.min_y:
		st.min_y = min_y

	if st.rock_audit_enabled and min_y < st.rock_max_y - 0.015:
		_audit_tri_rock_seam(v0, v1, v2, ctx)

	if geo_n.dot(n_want) >= 0.0:
		var out_n: Vector3 = geo_n / area2
		st.add_tri_raw(v0, v1, v2, out_n, vcol, uv_tag)
	else:
		var out_n: Vector3 = -geo_n / area2
		st.add_tri_raw(v0, v2, v1, out_n, vcol, uv_tag)


static func _right_handed_basis(z_forward: Vector3) -> Basis:
	var z_ax: Vector3 = Vector3(z_forward.x, 0.0, z_forward.z)
	if z_ax.length_squared() < 1e-8:
		z_ax = Vector3(0.0, 0.0, 1.0)
	else:
		z_ax = z_ax.normalized()
	var x_ax: Vector3 = Vector3.UP.cross(z_ax).normalized()
	return Basis(x_ax, Vector3.UP, z_ax)


static func _add_right_handed_box_collider(
	body: StaticBody3D,
	col_name: String,
	xform: Transform3D,
	size: Vector3
) -> CollisionShape3D:
	var cs := CollisionShape3D.new()
	cs.name = SeedPlinthBuilder.sanitize_node_name(col_name)
	var bs := BoxShape3D.new()
	bs.size = Vector3(maxf(size.x, 0.05), maxf(size.y, 0.05), maxf(size.z, 0.05))
	cs.shape = bs
	cs.transform = xform
	body.add_child(cs)
	return cs


# ============================================================================
# Natural Rock Seam Preservation (`retaining_contact_y` + Outcrop Exclusions)
# ============================================================================

static func _build_rock_contact_context(
	raw_run: Dictionary,
	solved: Dictionary,
	poly: Array[Vector2],
	stations: PackedFloat64Array
) -> Dictionary:
	var contact_val: Variant = raw_run.get(
		"retaining_contact_y",
		solved.get("retaining_contact_y", raw_run.get("natural_rock_contact_y", solved.get("natural_rock_contact_y", null)))
	)
	var is_q: bool = false
	if contact_val == null:
		contact_val = raw_run.get("retaining_contact_y_q", solved.get("retaining_contact_y_q", null))
		is_q = (contact_val != null)

	var has_contact: bool = false
	var mode: String = "none"
	var scalar_y: float = -INF
	var profile_pts: Array[Vector2] = []
	var callback: Callable = Callable()

	if contact_val is float or contact_val is int:
		has_contact = true
		mode = "scalar"
		scalar_y = float(contact_val) * (METERS_PER_Q if is_q else 1.0)
	elif contact_val is Callable:
		has_contact = true
		mode = "callable"
		callback = contact_val as Callable
	elif contact_val is Array and not (contact_val as Array).is_empty():
		var arr: Array = contact_val as Array
		var scale: float = METERS_PER_Q if is_q else 1.0
		if arr[0] is Dictionary:
			for item: Variant in arr:
				if item is Dictionary:
					var d: Dictionary = item as Dictionary
					var s: float = float(d.get("station_m", d.get("s", 0.0)))
					var y: float = _read_q_or_m(d, "y_q", "y_m", float(d.get("y", d.get("contact_y", 0.0))))
					profile_pts.append(Vector2(s, y))
		elif arr[0] is Array and (arr[0] as Array).size() >= 2:
			for item: Variant in arr:
				if item is Array and (item as Array).size() >= 2:
					var pair: Array = item as Array
					profile_pts.append(Vector2(float(pair[0]), float(pair[1]) * scale))
		else:
			# Array of elevations aligned to polyline vertices
			var n: int = arr.size()
			var poly_len: float = float(stations[stations.size() - 1])
			for i: int in range(n):
				var s: float = float(stations[i]) if (n == poly.size()) else (poly_len * (float(i) / float(maxi(n - 1, 1))))
				profile_pts.append(Vector2(s, float(arr[i]) * scale))
		if not profile_pts.is_empty():
			profile_pts.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.x < b.x)
			has_contact = true
			mode = "profile"

	var exclusions: Array[Dictionary] = []
	var raw_excl: Variant = raw_run.get("rock_outcrop_exclusions", solved.get("rock_outcrop_exclusions", null))
	if raw_excl is Array:
		for ex_raw: Variant in (raw_excl as Array):
			if ex_raw is Dictionary:
				exclusions.append(ex_raw as Dictionary)

	var max_contact_y: float = -INF
	if mode == "scalar":
		max_contact_y = scalar_y
	elif mode == "callable":
		max_contact_y = INF
	elif mode == "profile":
		for pt_c: Vector2 in profile_pts:
			if pt_c.y > max_contact_y:
				max_contact_y = pt_c.y

	return {
		"has_contact": has_contact,
		"mode": mode,
		"scalar_y": scalar_y,
		"max_contact_y": max_contact_y,
		"profile": profile_pts,
		"callback": callback,
		"exclusions": exclusions,
	}


static func _sample_rock_contact_y(rock_ctx: Dictionary, station_m: float, xz: Vector2) -> float:
	if not bool(rock_ctx["has_contact"]):
		return -INF
	var mode: String = str(rock_ctx["mode"])
	if mode == "scalar":
		return float(rock_ctx["scalar_y"])
	if mode == "callable":
		var cb: Callable = rock_ctx["callback"] as Callable
		if cb.is_valid():
			return float(cb.call(xz.x, xz.y))
		return -INF
	if mode == "profile":
		var pts: Array[Vector2] = rock_ctx["profile"] as Array[Vector2]
		if pts.is_empty():
			return -INF
		if station_m <= pts[0].x:
			return pts[0].y
		if station_m >= pts[pts.size() - 1].x:
			return pts[pts.size() - 1].y
		for i: int in range(pts.size() - 1):
			var a: Vector2 = pts[i]
			var b: Vector2 = pts[i + 1]
			if station_m >= a.x and station_m <= b.x:
				var span: float = maxf(b.x - a.x, 1e-6)
				return lerpf(a.y, b.y, clampf((station_m - a.x) / span, 0.0, 1.0))
	return -INF


static func _clip_y_to_rock_contact(
	ctx: Dictionary,
	station_m: float,
	xz: Vector2,
	lo_y: float,
	hi_y: float
) -> Vector2:
	var rock_ctx: Dictionary = ctx["rock_ctx"] as Dictionary
	if not bool(rock_ctx["has_contact"]):
		return Vector2(lo_y, hi_y)
	var cy: float = _sample_rock_contact_y(rock_ctx, station_m, xz)
	if not is_finite(cy):
		return Vector2(lo_y, hi_y)
	ctx["contact_y_min"] = minf(float(ctx["contact_y_min"]), cy)
	ctx["contact_y_max"] = maxf(float(ctx["contact_y_max"]), cy)
	if lo_y < cy:
		ctx["clipped_to_rock_count"] = int(ctx["clipped_to_rock_count"]) + 1
		return Vector2(cy, hi_y)
	return Vector2(lo_y, hi_y)


static func _clip_y_interval_to_rock_contact(
	ctx: Dictionary,
	s0: float,
	s1: float,
	p0: Vector2,
	p1: Vector2,
	lo_y: float,
	hi_y: float
) -> Vector2:
	var rock_ctx: Dictionary = ctx["rock_ctx"] as Dictionary
	if not bool(rock_ctx["has_contact"]):
		return Vector2(lo_y, hi_y)
	var max_cy: float = -INF
	for frac: float in [0.0, 0.25, 0.5, 0.75, 1.0]:
		var s_cur: float = lerpf(s0, s1, frac)
		var p_cur: Vector2 = p0.lerp(p1, frac)
		var cy: float = _sample_rock_contact_y(rock_ctx, s_cur, p_cur)
		if is_finite(cy):
			ctx["contact_y_min"] = minf(float(ctx["contact_y_min"]), cy)
			ctx["contact_y_max"] = maxf(float(ctx["contact_y_max"]), cy)
			max_cy = maxf(max_cy, cy)
	if is_finite(max_cy) and lo_y < max_cy:
		ctx["clipped_to_rock_count"] = int(ctx["clipped_to_rock_count"]) + 1
		return Vector2(max_cy, hi_y)
	return Vector2(lo_y, hi_y)


static func _split_segment_around_rock_exclusions(ctx: Dictionary, s0: float, s1: float) -> Array[Vector2]:
	var intervals: Array[Vector2] = [Vector2(s0, s1)]
	var rock_ctx: Dictionary = ctx["rock_ctx"] as Dictionary
	var excls: Array[Dictionary] = rock_ctx["exclusions"] as Array[Dictionary]
	for ex: Dictionary in excls:
		if not (ex.has("station_start_m") and ex.has("station_end_m")):
			continue
		var e0: float = float(ex["station_start_m"])
		var e1: float = float(ex["station_end_m"])
		var next_ivs: Array[Vector2] = []
		for iv: Vector2 in intervals:
			if iv.y <= e0 + 0.02 or iv.x >= e1 - 0.02:
				next_ivs.append(iv)
			else:
				ctx["clipped_to_rock_count"] = int(ctx["clipped_to_rock_count"]) + 1
				if iv.x < e0 - 0.05:
					next_ivs.append(Vector2(iv.x, e0))
				if iv.y > e1 + 0.05:
					next_ivs.append(Vector2(e1, iv.y))
		intervals = next_ivs
	return intervals


static func _max_half_width_clear_of_passable(ctx: Dictionary, station_m: float, desired_hw: float) -> float:
	var best: float = desired_hw
	var passable_slots: Array[Dictionary] = ctx["passable_slots"] as Array[Dictionary]
	for po: Dictionary in passable_slots:
		var ps0: float = float(po["station_start_m"])
		var ps1: float = float(po["station_end_m"])
		if station_m >= ps0 - 0.01 and station_m <= ps1 + 0.01:
			return 0.0
		if station_m < ps0:
			best = minf(best, ps0 - station_m - 0.02)
		else:
			best = minf(best, station_m - ps1 - 0.02)
	return maxf(best, 0.0)


static func _station_excluded_by_rock(ctx: Dictionary, s0: float, s1: float, xz: Vector2) -> bool:
	var rock_ctx: Dictionary = ctx["rock_ctx"] as Dictionary
	var excls: Array[Dictionary] = rock_ctx["exclusions"] as Array[Dictionary]
	for ex: Dictionary in excls:
		if ex.has("station_start_m") and ex.has("station_end_m"):
			var e0: float = float(ex["station_start_m"])
			var e1: float = float(ex["station_end_m"])
			if s0 < e1 - 0.05 and s1 > e0 + 0.05:
				ctx["clipped_to_rock_count"] = int(ctx["clipped_to_rock_count"]) + 1
				return true
		elif ex.has("center_xz") and ex.has("radius_m"):
			var c2: Vector2 = SeedPlinthBuilder.parse_xz_point(ex["center_xz"], false)
			if xz.distance_to(c2) < float(ex["radius_m"]):
				ctx["clipped_to_rock_count"] = int(ctx["clipped_to_rock_count"]) + 1
				return true
	return false


# ============================================================================
# Regional Material & Palette Calibration (WP-060-G Aligned, Zero Double-AO)
# ============================================================================

static func _resolve_regional_preset(material_palette: String, materials: Dictionary) -> int:
	if materials.has("regional_style_preset"):
		var raw_p: Variant = materials["regional_style_preset"]
		if raw_p is int or raw_p is float:
			return clampi(int(raw_p), 0, 2)
		var ps: String = str(raw_p).to_lower()
		if ps.contains("nest") or ps.begins_with("a_"):
			return 0
		if ps.contains("emberfall") or ps.begins_with("c_"):
			return 2
		return 1
	var low: String = material_palette.to_lower()
	if low.contains("nest") or low.contains("ivory") or low.contains("terracotta"):
		return 0
	if low.contains("emberfall") or low.contains("golden") or low.contains("ochre"):
		return 2
	return 1


static func _resolve_stone_palette(preset_idx: int, base_y: float, top_y: float, material_palette: String) -> Dictionary:
	# sRGB values strictly within regional_palette_v06.json value hierarchy (no chalky > 0.78 white,
	# no crushed black; single-pass recess shade compatible with capital_cobble_relief.gdshader).
	var stone := Color(0.58, 0.55, 0.49, 1.0)
	var trim := Color(0.68, 0.64, 0.57, 1.0)
	var footing := Color(0.45, 0.42, 0.38, 1.0)
	var soffit := Color(0.47, 0.44, 0.39, 1.0)
	var recess_back := Color(0.49, 0.46, 0.41, 1.0)

	if preset_idx == 0:
		# A_nest_capital: warm ivory-cream limestone (#C5BBA8 / #7D7364)
		stone = Color(0.64, 0.60, 0.53, 1.0)
		trim = Color(0.73, 0.69, 0.62, 1.0)
		footing = Color(0.50, 0.46, 0.40, 1.0)
		soffit = Color(0.52, 0.48, 0.42, 1.0)
		recess_back = Color(0.54, 0.50, 0.44, 1.0)
	elif preset_idx == 2:
		# C_emberfall_crisp: golden-ochre travertine stonework (#C6AE82 / #746754)
		stone = Color(0.63, 0.55, 0.42, 1.0)
		trim = Color(0.73, 0.64, 0.49, 1.0)
		footing = Color(0.47, 0.41, 0.33, 1.0)
		soffit = Color(0.50, 0.43, 0.34, 1.0)
		recess_back = Color(0.52, 0.45, 0.36, 1.0)

	# Upper Acropolis elevation subtly warms toward dressed travertine/ivory limestone
	var avg_y: float = 0.5 * (base_y + top_y)
	if avg_y >= 95.0 or material_palette.to_lower().contains("acropolis"):
		stone = stone.lerp(Color(0.68, 0.65, 0.59, 1.0), 0.25)
		trim = trim.lerp(Color(0.74, 0.71, 0.65, 1.0), 0.25)

	return {
		"stone": stone,
		"trim": trim,
		"footing": footing,
		"soffit": soffit,
		"recess_back": recess_back,
	}


static func _resolve_zone_mat_id(base_y: float, top_y: float, district_id: String, material_palette: String) -> float:
	var low: String = (district_id + " " + material_palette).to_lower()
	if low.contains("acropolis") or low.contains("citadel") or top_y >= 118.0:
		return 6.0
	if low.contains("mill") or low.contains("hydro"):
		return 3.0
	if low.contains("market") or base_y < 22.0:
		return 2.0
	return 5.0


static func _resolve_material(
	materials: Dictionary,
	keys: Array[String],
	zone_mat_id: float,
	preset_idx: int,
	fallback_roughness: float
) -> Material:
	for k: String in keys:
		if materials.has(k) and materials[k] is Material:
			return materials[k] as Material
	if not _cobble_shader_checked:
		_cobble_shader_checked = true
		if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
			var res: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
			if res is Shader:
				_cached_cobble_shader = res as Shader
	if _cached_cobble_shader != null:
		var smat := ShaderMaterial.new()
		smat.shader = _cached_cobble_shader
		smat.set_shader_parameter("regional_style_preset", preset_idx)
		smat.set_shader_parameter("relief_strength", 1.08)
		smat.set_shader_parameter("mortar_depth", 0.68)
		smat.set_shader_parameter("moss_intensity", 0.72 if zone_mat_id <= 3.5 else 0.34)
		smat.set_shader_parameter("wheel_rut_strength", 0.0)
		return smat
	var std := StandardMaterial3D.new()
	std.vertex_color_use_as_albedo = true
	std.roughness = fallback_roughness
	return std


static func _resolve_iron_material(materials: Dictionary) -> Material:
	for k: String in ["iron", "metal", "hardware"]:
		if materials.has(k) and materials[k] is Material:
			return materials[k] as Material
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.36
	mat.metallic = 0.80
	return mat


# ============================================================================
# Bay Normalization, Partitioning & Utility Helpers
# ============================================================================

static func _normalize_bay(raw: Dictionary, idx: int, ctx: Dictionary, tier_max_hi: Dictionary) -> Dictionary:
	var kind: String = str(raw.get("kind", "recessed_vault")).strip_edges().to_lower()
	match kind:
		"passablearch", "passable_arch":
			kind = "passable_arch"
		"recessedvault", "recessed_vault":
			kind = "recessed_vault"
		"recessednichegallery", "recessed_niche_gallery":
			kind = "recessed_niche_gallery"
		"buttressedsolidbay", "buttressed_solid_bay":
			kind = "buttressed_solid_bay"
		_:
			kind = "recessed_vault"

	var tier_idx: int = int(raw.get("tier_index", 0))
	var p_start: Vector2 = _parse_xz_from_dict(raw, "span_start_xz_q", "span_start_xz")
	var p_end: Vector2 = _parse_xz_from_dict(raw, "span_end_xz_q", "span_end_xz")
	var p_mid: Vector2 = _parse_xz_from_dict(raw, "center_xz_q", "center_xz")
	if p_mid.is_zero_approx() and (not p_start.is_zero_approx() or not p_end.is_zero_approx()):
		p_mid = (p_start + p_end) * 0.5
	var chord: Vector2 = p_end - p_start
	var span_w: float = float(raw.get("span_width_m", chord.length()))
	if span_w < 0.5:
		span_w = maxf(chord.length(), 6.0)
	var tang2: Vector2 = _parse_normal_xz(raw.get("tangent_xz", [chord.x, chord.y]))
	var out_sign: float = float(ctx["outward_sign"])
	var out2: Vector2 = _parse_normal_xz(raw.get("outward_normal_xz", [-tang2.y * out_sign, tang2.x * out_sign]))

	var sr: Array = raw.get("station_range_m", [0.0, span_w]) as Array
	var s0: float = float(sr[0]) if sr.size() >= 2 else 0.0
	var s1: float = float(sr[1]) if sr.size() >= 2 else (s0 + span_w)
	var base_y: float = float(ctx["base_y"])
	var top_y: float = float(ctx["top_y"])
	var tier_hi_y: float = float(tier_max_hi.get(tier_idx, top_y - ARCADE_STRINGCOURSE_HEIGHT_M))

	var sill_y: float = _read_q_or_m(raw, "sill_y_q", "sill_y_m", base_y)
	var crown_y: float = _read_q_or_m(raw, "crown_y_q", "crown_y_m", minf(sill_y + 5.0, tier_hi_y - 0.65))
	var spring_y: float = _read_q_or_m(raw, "springing_y_q", "springing_y_m", maxf(crown_y - minf(span_w * 0.40, (crown_y - sill_y) * 0.42), sill_y + 1.4))
	var ring_d: float = clampf(_read_q_or_m(raw, "voussoir_ring_depth_q", "voussoir_ring_depth_m", clampf(span_w * 0.075, 0.50, 0.85)), 0.40, 1.10)
	var key_proj: float = clampf(_read_q_or_m(raw, "keystone_projection_q", "keystone_projection_m", 0.16), 0.10, 0.28)
	var v_cnt: int = int(raw.get("voussoir_count", 13 if span_w >= 7.5 else 11))
	var recess_d: float = _read_q_or_m(raw, "recess_depth_q", "recess_depth_m", 1.0 if kind != "buttressed_solid_bay" else 0.0)
	var profile: String = _normalize_arch_profile(raw.get("arch_profile", ctx["arch_profile"]))

	return {
		"id": str(raw.get("id", "bay_%03d" % idx)),
		"tier_index": tier_idx,
		"kind": kind,
		"opening_id": str(raw.get("opening_id", "")),
		"opening_kind": str(raw.get("opening_kind", "")),
		"station_start_m": s0,
		"station_end_m": s1,
		"station_mid_m": 0.5 * (s0 + s1),
		"span_start_xz": p_start,
		"span_end_xz": p_end,
		"center_xz": p_mid,
		"tangent_xz": tang2,
		"outward_normal_xz": out2,
		"span_width_m": span_w,
		"recess_depth_m": recess_d,
		"sill_y_m": sill_y,
		"springing_y_m": spring_y,
		"crown_y_m": crown_y,
		"tier_hi_y_m": tier_hi_y,
		"voussoir_count": v_cnt,
		"voussoir_ring_depth_m": ring_d,
		"keystone_projection_m": key_proj,
		"arch_profile": profile,
		"passable_clearance_raw": raw.get("passable_clearance", null),
	}


static func _build_passable_opening_record(bay: Dictionary, ctx: Dictionary) -> Dictionary:
	var mid2: Vector2 = bay["center_xz"] as Vector2
	var tang2: Vector2 = bay["tangent_xz"] as Vector2
	var out2: Vector2 = bay["outward_normal_xz"] as Vector2
	var wall_thick_m: float = float(ctx["wall_thick_m"])
	var span_w: float = float(bay["span_width_m"])
	var floor_y: float = float(bay["sill_y_m"])
	var crown_y: float = float(bay["crown_y_m"])
	var clear_h: float = maxf(crown_y - floor_y, 2.0)
	var in_dir: Vector2 = -out2
	var through_d: float = wall_thick_m + 2.0
	var op_id: String = str(bay["opening_id"])
	if op_id.is_empty():
		op_id = str(bay["id"])

	var raw_pc: Variant = bay.get("passable_clearance_raw", null)
	if raw_pc is Dictionary:
		var pcd: Dictionary = raw_pc as Dictionary
		floor_y = _read_q_or_m(pcd, "floor_y_q", "floor_y_m", floor_y)
		crown_y = _read_q_or_m(pcd, "crown_y_q", "crown_y_m", crown_y)
		clear_h = maxf(crown_y - floor_y, 2.0)
		through_d = maxf(_read_q_or_m(pcd, "clear_through_depth_q", "clear_through_depth_m", through_d), wall_thick_m)
		if pcd.has("passage_dir_xz"):
			in_dir = _parse_normal_xz(pcd["passage_dir_xz"])

	var tunnel_ctr2: Vector2 = mid2 - out2 * (wall_thick_m * 0.5)
	var half_w: float = span_w * 0.5
	var half_d: float = wall_thick_m * 0.5
	return {
		"id": op_id,
		"bay_id": str(bay["id"]),
		"kind": "arcade_passable_arch",
		"opening_kind": str(bay["opening_kind"]),
		"station_start_m": float(bay["station_start_m"]),
		"station_end_m": float(bay["station_end_m"]),
		"center_xyz": [tunnel_ctr2.x, floor_y + clear_h * 0.5, tunnel_ctr2.y],
		"entry_center_xyz": [mid2.x, floor_y, mid2.y],
		"exit_center_xyz": [mid2.x + in_dir.x * through_d, floor_y, mid2.y + in_dir.y * through_d],
		"outward_normal_xz": [out2.x, out2.y],
		"passage_dir_xz": [in_dir.x, in_dir.y],
		"tangent_xz": [tang2.x, tang2.y],
		"min_xyz": [
			tunnel_ctr2.x - absf(tang2.x) * half_w - absf(out2.x) * half_d,
			floor_y,
			tunnel_ctr2.y - absf(tang2.y) * half_w - absf(out2.y) * half_d,
		],
		"max_xyz": [
			tunnel_ctr2.x + absf(tang2.x) * half_w + absf(out2.x) * half_d,
			crown_y,
			tunnel_ctr2.y + absf(tang2.y) * half_w + absf(out2.y) * half_d,
		],
		"clear_width_m": span_w,
		"clear_height_m": clear_h,
		"depth_m": wall_thick_m,
		"through_depth_m": through_d,
		"floor_y_m": floor_y,
		"springing_y_m": float(bay["springing_y_m"]),
		"crown_y_m": crown_y,
		"soffit_y_m": crown_y,
		"arch_profile": str(bay["arch_profile"]),
		"passable": true,
	}


static func _arch_subdivision_intervals(voussoir_count: int) -> Array[Vector2]:
	var n_v: int = clampi(voussoir_count, 7, 17)
	if n_v % 2 == 0:
		n_v += 1
	var mid_idx: int = n_v / 2
	var out: Array[Vector2] = []
	for vi: int in range(n_v):
		var f0: float = float(vi) / float(n_v)
		var f1: float = float(vi + 1) / float(n_v)
		if vi == mid_idx:
			out.append(Vector2(f0, 0.5))
			out.append(Vector2(0.5, f1))
		else:
			out.append(Vector2(f0, f1))
	return out


static func _compute_vertical_tier_bands(arcade_lo: float, arcade_hi: float, tier_count: int, string_h: float) -> Array[Vector2]:
	var n: int = maxi(tier_count, 1)
	var total_span: float = maxf(arcade_hi - arcade_lo, 2.5)
	var total_strings: float = string_h * float(maxi(n - 1, 0))
	var usable: float = maxf(total_span - total_strings, 2.5 * float(n))
	var weights: PackedFloat32Array = PackedFloat32Array()
	var w_sum: float = 0.0
	for i: int in range(n):
		var w: float = 1.0 if n == 1 else (1.16 if i == 0 else (0.90 if i + 1 == n else 1.0))
		weights.append(w)
		w_sum += w
	var bands: Array[Vector2] = []
	var cursor: float = arcade_lo
	for i: int in range(n):
		var h: float = usable * (weights[i] / maxf(w_sum, 1e-4))
		var hi: float = maxf(arcade_hi, cursor + 2.0) if (i + 1 == n) else (cursor + h)
		bands.append(Vector2(cursor, hi))
		cursor = hi + string_h
	return bands


static func _solve_openings_for_spec(
	spec: Dictionary,
	poly: Array[Vector2],
	stations: PackedFloat64Array,
	poly_len: float,
	base_y: float,
	top_y: float,
	tier_bands: Array[Vector2],
	target_span_m: float,
	min_headroom_m: float
) -> Array[Dictionary]:
	if poly_len < ARCADE_MIN_ARCH_SPAN_M + 2.0 * ARCADE_MIN_PIER_WIDTH_M:
		return []

	var reqs: Array[Dictionary] = []
	var seen_ids: Dictionary = {}
	var raw_ops: Variant = spec.get("openings", null)
	if raw_ops is Array:
		for r_v: Variant in (raw_ops as Array):
			if r_v is Dictionary:
				var rd: Dictionary = r_v as Dictionary
				var oid: String = str(rd.get("id", "opening_%d" % reqs.size()))
				seen_ids[oid] = true
				reqs.append(rd)

	var raw_pids: Variant = spec.get("passable_arch_ids", spec.get("passableArchIds", null))
	if raw_pids is Array:
		var sorted_pids: Array[String] = []
		for pv: Variant in (raw_pids as Array):
			var pid: String = str(pv)
			if not pid.is_empty() and not seen_ids.has(pid):
				sorted_pids.append(pid)
		sorted_pids.sort()
		for i: int in range(sorted_pids.size()):
			var pid: String = sorted_pids[i]
			var frac: float = _choose_station_frac(pid, i, maxi(sorted_pids.size(), 1))
			reqs.append({
				"id": pid,
				"kind": _infer_opening_kind(pid),
				"station_frac": frac,
				"clear_width_m": target_span_m,
				"clear_height_m": min_headroom_m + 1.5,
				"floor_y_m": base_y,
			})

	var end_margin: float = ARCADE_DEFAULT_PIER_WIDTH_M + 0.2
	var raw_slots: Array[Dictionary] = []
	for idx: int in range(reqs.size()):
		var req: Dictionary = reqs[idx]
		var center_s: float = -1.0
		if req.has("anchor_xz") and req["anchor_xz"] != null:
			var a2: Vector2 = SeedPlinthBuilder.parse_xz_point(req["anchor_xz"], false)
			center_s = _project_point_station(poly, stations, a2)
		elif req.has("station_m") and req["station_m"] != null:
			center_s = clampf(float(req["station_m"]), end_margin, poly_len - end_margin)
		elif req.has("station_frac") and req["station_frac"] != null:
			center_s = clampf(float(req["station_frac"]), 0.08, 0.92) * poly_len
		else:
			center_s = (float(idx + 1) / float(reqs.size() + 1)) * poly_len

		var floor_y: float = clampf(
			float(req.get("floor_y_m", base_y)),
			base_y,
			maxf(top_y - min_headroom_m - 0.5, base_y)
		)
		var clear_h: float = maxf(float(req.get("clear_height_m", min_headroom_m + 1.0)), min_headroom_m)
		var tier_idx: int = 0
		for ti: int in range(tier_bands.size()):
			if floor_y <= tier_bands[ti].y - 2.0 and (ti == 0 or floor_y >= tier_bands[ti].x - 1.0):
				tier_idx = ti
				break

		var req_w: float = maxf(float(req.get("clear_width_m", target_span_m)), ARCADE_MIN_ARCH_SPAN_M)
		var bay_cnt: int = int(ceil(req_w / ARCADE_MAX_ARCH_SPAN_M)) if req_w > ARCADE_MAX_ARCH_SPAN_M else 1
		var each_span: float = clampf(req_w / float(bay_cnt), ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)
		var mid_pier: float = ARCADE_DEFAULT_PIER_WIDTH_M
		var total_pw: float = float(bay_cnt) * each_span + float(maxi(bay_cnt - 1, 0)) * mid_pier
		var pdir_v: Variant = req.get("passage_dir_xz", null)
		var pdir_parsed: Variant = _parse_normal_xz(pdir_v) if (pdir_v != null) else null

		if total_pw + 2.0 * end_margin > poly_len:
			var single_w: float = clampf(poly_len - 2.0 * end_margin, ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)
			if single_w >= ARCADE_MIN_ARCH_SPAN_M and poly_len >= single_w + 2.0 * ARCADE_MIN_PIER_WIDTH_M:
				var s0: float = clampf(center_s - 0.5 * single_w, ARCADE_MIN_PIER_WIDTH_M, poly_len - ARCADE_MIN_PIER_WIDTH_M - single_w)
				raw_slots.append({
					"opening_id": str(req.get("id", "opening")),
					"kind": str(req.get("kind", "vaulted_passage")),
					"s_start": s0,
					"s_end": s0 + single_w,
					"floor_y_m": floor_y,
					"clear_height_m": clear_h,
					"passage_dir_xz": pdir_parsed,
					"tier_index": tier_idx,
				})
			continue

		var p_start: float = clampf(center_s - 0.5 * total_pw, end_margin, poly_len - end_margin - total_pw)
		for k: int in range(bay_cnt):
			var s0: float = p_start + float(k) * (each_span + mid_pier)
			var oid: String = str(req.get("id", "opening")) if bay_cnt == 1 else ("%s_bay_%d" % [str(req.get("id", "opening")), k])
			raw_slots.append({
				"opening_id": oid,
				"kind": str(req.get("kind", "vaulted_passage")),
				"s_start": s0,
				"s_end": s0 + each_span,
				"floor_y_m": floor_y,
				"clear_height_m": clear_h,
				"passage_dir_xz": pdir_parsed,
				"tier_index": tier_idx,
			})

	raw_slots.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var ta: int = int(a["tier_index"])
		var tb: int = int(b["tier_index"])
		if ta != tb:
			return ta < tb
		var sa: float = float(a["s_start"])
		var sb: float = float(b["s_start"])
		if not is_equal_approx(sa, sb):
			return sa < sb
		return str(a["opening_id"]) < str(b["opening_id"])
	)

	var accepted: Array[Dictionary] = []
	for slot: Dictionary in raw_slots:
		var prev_end: float = -INF
		for prev: Dictionary in accepted:
			if int(prev["tier_index"]) == int(slot["tier_index"]):
				prev_end = maxf(prev_end, float(prev["s_end"]))
		if is_finite(prev_end) and float(slot["s_start"]) < prev_end + ARCADE_MIN_PIER_WIDTH_M:
			var shift: float = (prev_end + ARCADE_MIN_PIER_WIDTH_M) - float(slot["s_start"])
			slot["s_start"] = float(slot["s_start"]) + shift
			slot["s_end"] = float(slot["s_end"]) + shift
		if float(slot["s_end"]) <= poly_len - ARCADE_MIN_PIER_WIDTH_M:
			accepted.append(slot)
	return accepted


static func _partition_tier_intervals(
	poly_len: float,
	opening_indices: Array[int],
	all_openings: Array[Dictionary],
	target_span_m: float,
	fill_kind: String
) -> Array[Dictionary]:
	var intervals: Array[Dictionary] = []
	var cursor: float = 0.0
	for oi: int in opening_indices:
		var op: Dictionary = all_openings[oi]
		var os: float = float(op["s_start"])
		var oe: float = float(op["s_end"])
		if os > cursor + 0.05:
			_fill_monumental_interval(cursor, os, target_span_m, fill_kind, intervals)
		intervals.append({
			"s_start": os,
			"s_end": oe,
			"kind": "passable_arch",
			"opening_slot_idx": oi,
		})
		cursor = oe
	if poly_len > cursor + 0.05:
		_fill_monumental_interval(cursor, poly_len, target_span_m, fill_kind, intervals)
	return intervals


static func _fill_monumental_interval(
	a: float,
	b: float,
	target_span_m: float,
	fill_kind: String,
	out: Array[Dictionary]
) -> void:
	var d: float = b - a
	if d < 0.25:
		return
	var min_single_d: float = ARCADE_MIN_ARCH_SPAN_M + 2.0 * ARCADE_MIN_PIER_WIDTH_M
	if d < min_single_d:
		var inset: float = minf(ARCADE_MIN_PIER_WIDTH_M, d * 0.2)
		if b - a > 2.0 * inset + 0.25:
			out.append({
				"s_start": a + inset,
				"s_end": b - inset,
				"kind": "buttressed_solid_bay",
				"opening_slot_idx": -1,
			})
		return

	var n_min: int = maxi(int(ceil((d - ARCADE_MAX_PIER_WIDTH_M) / (ARCADE_MAX_ARCH_SPAN_M + ARCADE_MAX_PIER_WIDTH_M))), 1)
	var n_max: int = maxi(int(floor((d - ARCADE_MIN_PIER_WIDTH_M) / (ARCADE_MIN_ARCH_SPAN_M + ARCADE_MIN_PIER_WIDTH_M))), n_min)
	var best_score: float = INF
	var best_n: int = n_min
	var best_span: float = ARCADE_MIN_ARCH_SPAN_M
	var best_pier: float = ARCADE_MIN_PIER_WIDTH_M

	for n: int in range(n_min, n_max + 1):
		var nf: float = float(n)
		var pc: float = float(n + 1)
		var ideal_p: float = clampf((d - nf * target_span_m) / pc, ARCADE_MIN_PIER_WIDTH_M, ARCADE_MAX_PIER_WIDTH_M)
		var span: float = (d - pc * ideal_p) / nf
		if span >= ARCADE_MIN_ARCH_SPAN_M - 1e-4 and span <= ARCADE_MAX_ARCH_SPAN_M + 1e-4:
			var c_span: float = clampf(span, ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)
			var ex_pier: float = clampf((d - nf * c_span) / pc, ARCADE_MIN_PIER_WIDTH_M, ARCADE_MAX_PIER_WIDTH_M)
			var ex_span: float = (d - pc * ex_pier) / nf
			if ex_span >= ARCADE_MIN_ARCH_SPAN_M - 1e-4 and ex_span <= ARCADE_MAX_ARCH_SPAN_M + 1e-4:
				var score: float = absf(ex_span - target_span_m) + 0.65 * absf(ex_pier - ARCADE_DEFAULT_PIER_WIDTH_M)
				if score < best_score:
					best_score = score
					best_n = n
					best_span = ex_span
					best_pier = ex_pier

	if is_inf(best_score):
		best_n = maxi(int(floor((d - ARCADE_MIN_PIER_WIDTH_M) / (ARCADE_MIN_ARCH_SPAN_M + ARCADE_MIN_PIER_WIDTH_M))), 1)
		best_pier = ARCADE_MIN_PIER_WIDTH_M
		best_span = clampf((d - float(best_n + 1) * best_pier) / float(best_n), ARCADE_MIN_ARCH_SPAN_M, ARCADE_MAX_ARCH_SPAN_M)

	var s: float = a + best_pier
	for _i: int in range(best_n):
		var s_end: float = minf(s + best_span, b - 0.1)
		out.append({
			"s_start": s,
			"s_end": s_end,
			"kind": fill_kind,
			"opening_slot_idx": -1,
		})
		s = s_end + best_pier


static func _solve_footing_steps(
	poly: Array[Vector2],
	stations: PackedFloat64Array,
	poly_len: float,
	outward_sign: float,
	base_y: float,
	plinth_top_y: float,
	wall_thick_m: float,
	embed_m: float,
	resolved_openings: Array[Dictionary]
) -> Array:
	var breaks: Array[float] = [0.0, poly_len]
	for ro: Dictionary in resolved_openings:
		if int(ro["tier_index"]) == 0:
			breaks.append(clampf(float(ro["s_start"]), 0.0, poly_len))
			breaks.append(clampf(float(ro["s_end"]), 0.0, poly_len))
	breaks.sort()
	var clean: Array[float] = []
	for br: float in breaks:
		if clean.is_empty() or br - clean[clean.size() - 1] > 0.05:
			clean.append(br)

	var fw_q: int = _m_to_q(wall_thick_m + 0.60)
	var out: Array = []
	for i: int in range(clean.size() - 1):
		var sa: float = clean[i]
		var sb: float = clean[i + 1]
		var span_len: float = sb - sa
		if span_len < 0.05:
			continue
		var smid: float = 0.5 * (sa + sb)
		var top_y_cur: float = plinth_top_y
		for ro: Dictionary in resolved_openings:
			if int(ro["tier_index"]) == 0 and smid >= float(ro["s_start"]) and smid <= float(ro["s_end"]):
				top_y_cur = minf(top_y_cur, maxf(float(ro["floor_y_m"]), base_y))
		var steps_n: int = maxi(int(ceil(span_len / 4.0)), 1)
		var step_l: float = span_len / float(steps_n)
		for k: int in range(steps_n):
			var s0: float = sa + float(k) * step_l
			var s1: float = sa + float(k + 1) * step_l
			var p0: Vector2 = _sample_polyline_frame(poly, stations, s0, outward_sign)["pos"] as Vector2
			var p1: Vector2 = _sample_polyline_frame(poly, stations, s1, outward_sign)["pos"] as Vector2
			var f_base: float = minf(base_y, top_y_cur) - embed_m
			out.append({
				"station_range_m": [s0, s1],
				"start_xz_q": [_m_to_q(p0.x), _m_to_q(p0.y)],
				"end_xz_q": [_m_to_q(p1.x), _m_to_q(p1.y)],
				"terrain_min_y_q": _m_to_q(base_y),
				"footing_base_y_q": _m_to_q(f_base),
				"plinth_top_y_q": _m_to_q(top_y_cur),
				"footing_width_q": fw_q,
				"exposed_gap_q": 0,
			})
	return out


static func _compute_blank_run_max_m(solved: Dictionary, parsed_bays: Array[Dictionary], poly_len: float) -> float:
	if parsed_bays.is_empty():
		var m_v: Variant = solved.get("metrics", null)
		if m_v is Dictionary and (m_v as Dictionary).has("max_contiguous_blank_run_m"):
			return float((m_v as Dictionary)["max_contiguous_blank_run_m"])
		return poly_len

	var by_tier: Dictionary = {}
	for b: Dictionary in parsed_bays:
		var ti: int = int(b["tier_index"])
		if not by_tier.has(ti):
			by_tier[ti] = []
		(by_tier[ti] as Array).append(b)

	var worst: float = 0.0
	for ti_v: Variant in by_tier.keys():
		var arr: Array = by_tier[ti_v] as Array
		arr.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return float(a["station_start_m"]) < float(b["station_start_m"]))
		var cursor: float = 0.0
		for bd: Dictionary in arr:
			if _is_monumental_kind(str(bd["kind"])):
				worst = maxf(worst, maxf(float(bd["station_start_m"]) - cursor, 0.0))
				cursor = maxf(cursor, float(bd["station_end_m"]))
		worst = maxf(worst, maxf(poly_len - cursor, 0.0))
	return worst


static func _compute_intervals_max_blank_m(poly_len: float, intervals: Array[Dictionary]) -> float:
	var worst: float = 0.0
	var cursor: float = 0.0
	for iv: Dictionary in intervals:
		if _is_monumental_kind(str(iv["kind"])):
			worst = maxf(worst, maxf(float(iv["s_start"]) - cursor, 0.0))
			cursor = float(iv["s_end"])
	worst = maxf(worst, maxf(poly_len - cursor, 0.0))
	return worst


static func _is_monumental_kind(kind: String) -> bool:
	return kind == "passable_arch" or kind == "recessed_vault" or kind == "recessed_niche_gallery"


static func _normalize_arch_profile(raw: Variant) -> String:
	var s: String = str(raw).strip_edges().to_lower()
	if s.contains("point") or s.contains("gothic") or s.contains("lancet") or s.contains("ogive"):
		return "pointed"
	return "semicircular"


static func _infer_opening_kind(id: String) -> String:
	var low: String = id.to_lower()
	if low.contains("culvert") or low.contains("canal") or low.contains("drain"):
		return "drainage_culvert"
	if low.contains("stair") or low.contains("step"):
		return "stair_portal"
	if low.contains("bridge") or low.contains("viaduct"):
		return "bridge_arch"
	if low.contains("gate") or low.contains("portal") or low.contains("l15"):
		return "road_gate"
	return "vaulted_passage"


static func _choose_station_frac(id: String, idx: int, total: int) -> float:
	var low: String = id.to_lower()
	if low.contains("west"):
		return 0.22
	if low.contains("east"):
		return 0.78
	if low.contains("center") or low.contains("grand") or low.contains("l15"):
		return 0.50
	return float(idx + 1) / float(total + 1)


static func _parse_polyline(d: Dictionary) -> Array[Vector2]:
	var pts: Array[Vector2] = []
	var is_q: bool = false
	var raw: Variant = null
	if d.has("polyline_xz_q") and d["polyline_xz_q"] is Array:
		raw = d["polyline_xz_q"]
		is_q = true
	elif d.has("polyline_xz") and d["polyline_xz"] is Array:
		raw = d["polyline_xz"]
	elif d.has("polylineXZ") and d["polylineXZ"] is Array:
		raw = d["polylineXZ"]
	elif d.has("points_xz_q") and d["points_xz_q"] is Array:
		raw = d["points_xz_q"]
		is_q = true
	elif d.has("points_xz") and d["points_xz"] is Array:
		raw = d["points_xz"]
	elif d.has("start_xz") and d.has("end_xz"):
		raw = [d["start_xz"], d["end_xz"]]
	elif d.has("startXZ") and d.has("endXZ"):
		raw = [d["startXZ"], d["endXZ"]]
	if not (raw is Array):
		return pts
	for item: Variant in (raw as Array):
		pts.append(SeedPlinthBuilder.parse_xz_point(item, is_q))
	return pts


static func _compute_polyline_stations(poly: Array[Vector2]) -> PackedFloat64Array:
	var out := PackedFloat64Array()
	var accum: float = 0.0
	for i: int in range(poly.size()):
		if i > 0:
			accum += poly[i - 1].distance_to(poly[i])
		out.append(accum)
	return out


static func _sample_polyline_frame(
	poly: Array[Vector2],
	stations: PackedFloat64Array,
	target_s: float,
	outward_sign: float
) -> Dictionary:
	var s_sign: float = -1.0 if outward_sign < 0.0 else 1.0
	if poly.size() < 2:
		var p0: Vector2 = poly[0] if not poly.is_empty() else Vector2.ZERO
		var t0 := Vector2(1.0, 0.0)
		return {"pos": p0, "tan": t0, "out": Vector2(-t0.y * s_sign, t0.x * s_sign)}
	for i: int in range(poly.size() - 1):
		var sa: float = float(stations[i])
		var sb: float = float(stations[i + 1])
		var seg_len: float = sb - sa
		if seg_len <= 1e-6:
			continue
		var tan2: Vector2 = (poly[i + 1] - poly[i]) / seg_len
		if target_s <= sb or i == poly.size() - 2:
			var frac: float = clampf((target_s - sa) / seg_len, 0.0, 1.0)
			var pos2: Vector2 = poly[i].lerp(poly[i + 1], frac)
			return {"pos": pos2, "tan": tan2, "out": Vector2(-tan2.y * s_sign, tan2.x * s_sign)}
	var last_d: Vector2 = poly[poly.size() - 1] - poly[poly.size() - 2]
	var lt: Vector2 = last_d.normalized() if last_d.length_squared() > 1e-8 else Vector2(1.0, 0.0)
	return {"pos": poly[poly.size() - 1], "tan": lt, "out": Vector2(-lt.y * s_sign, lt.x * s_sign)}


static func _project_point_station(poly: Array[Vector2], stations: PackedFloat64Array, pt: Vector2) -> float:
	var best_s: float = 0.0
	var best_d2: float = INF
	for i: int in range(poly.size() - 1):
		var a: Vector2 = poly[i]
		var b: Vector2 = poly[i + 1]
		var ab: Vector2 = b - a
		var l2: float = ab.length_squared()
		if l2 < 1e-8:
			continue
		var t: float = clampf((pt - a).dot(ab) / l2, 0.0, 1.0)
		var q: Vector2 = a + ab * t
		var d2: float = pt.distance_squared_to(q)
		if d2 < best_d2:
			best_d2 = d2
			best_s = float(stations[i]) + t * sqrt(l2)
	return best_s


static func _parse_xz_from_dict(d: Dictionary, q_key: String, m_key: String) -> Vector2:
	if d.has(q_key) and d[q_key] != null:
		return SeedPlinthBuilder.parse_xz_point(d[q_key], true)
	if d.has(m_key) and d[m_key] != null:
		return SeedPlinthBuilder.parse_xz_point(d[m_key], false)
	return Vector2.ZERO


static func _parse_normal_xz(raw: Variant) -> Vector2:
	var n := Vector2(0.0, 1.0)
	if raw is Vector2:
		n = raw as Vector2
	elif raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		n = Vector2(float(a[0]), float(a[1]))
	if n.length_squared() < 1e-8:
		return Vector2(0.0, 1.0)
	return n.normalized()


static func _read_q_or_m(d: Dictionary, q_key: String, m_key: String, default_m: float = 0.0) -> float:
	if d.has(q_key) and d[q_key] != null:
		return float(d[q_key]) * METERS_PER_Q
	if d.has(m_key) and d[m_key] != null:
		return float(d[m_key])
	return default_m


static func _m_to_q(meters: float) -> int:
	return int(round(meters * Q_PER_METER))


static func _count_mesh_verts(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		total += mesh.surface_get_array_len(s)
	return total


static func _count_distinct_tiers(bays: Array[Dictionary]) -> int:
	var seen: Dictionary = {}
	for b: Dictionary in bays:
		seen[int(b["tier_index"])] = true
	return maxi(seen.size(), 1)


static func _empty_build_result() -> Dictionary:
	return {
		"node": null,
		"root": null,
		"mesh_instance": null,
		"mesh_instances": [] as Array[MeshInstance3D],
		"collision_body": null,
		"collision_shapes": [] as Array[CollisionShape3D],
		"diagnostics": {},
		"passable_openings": [] as Array[Dictionary],
		"bay_count": 0,
		"monumental_arch_count": 0,
		"passable_arch_count": 0,
		"recessed_arch_count": 0,
		"blank_run_max_m": 0.0,
		"stats": {},
	}
