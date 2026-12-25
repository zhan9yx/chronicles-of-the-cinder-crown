class_name V6StreetReliefBuilder
extends RefCounted

## Wave 6 Visual Polish #3: True 3D Street & Plaza Micro-Relief Geometry System.
##
## Builds real 3D triangulated elevation relief and street-level micro-structures
## with 100% V5-03 Layout v2 vertex channels (`UV`, `UV2`, `COLOR`, `CUSTOM0..2`)
## so every curb, gutter, storm-drain grate, crowned cobblestone carriageway,
## cart-wheel rut, tactile crosswalk rib, kerb-cut ramp, manhole cover, repair
## flagstone, curb bollard, wrought-iron rail, wheel-stop bumper, timber A-frame
## sawhorse barricade, and stepped plaza rim/dais casts crisp 3D shadows in BOTH
## live Godot 4.7 Forward+ AND the offline 1080p CPU PBR diagnostic replay.

const CUSTOM_FORMAT_V2: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
)

# Locked 1:1 with SeedSceneSnapshotExporter::SURFACE_ZONE_NAMES and surface_binding.v2.json
const ZONE_NATURAL: int = 0
const ZONE_CARRIAGEWAY: int = 1
const ZONE_GUTTER: int = 2
const ZONE_CURB: int = 3
const ZONE_SIDEWALK: int = 4
const ZONE_FRONTAGE: int = 7
const ZONE_PLAZA: int = 8
const ZONE_QUAY: int = 9
const ZONE_CROSSING: int = 12
const ZONE_STAIRS: int = 13
const ZONE_BRIDGE: int = 14

# Locked 1:1 with data/asset_standards/surface_binding.v2.json (`0..=23`)
const KIT_SOIL: int = 1
const KIT_ASHLAR_CEREMONIAL: int = 6
const KIT_COBBLE_COMMERCIAL: int = 7
const KIT_GUTTER_CHANNEL_STONE: int = 10
const KIT_GUTTER_IRON_GRATE: int = 11
const KIT_CURB_DRESSED_STONE: int = 12
const KIT_SIDEWALK_FLAGSTONE: int = 13
const KIT_FRONTAGE_APRON_TILE: int = 14
const KIT_PLAZA_MOSAIC_ASHLAR: int = 15
const KIT_QUAY_HARBOR_SLAB: int = 16
const KIT_CROSSING_SETT: int = 17

# Canonical 3D relief dimensions (meters, relative to authored street/plaza datum y=0)
const FRONTAGE_Y_M: float = 0.006
const SIDEWALK_OUTER_Y_M: float = 0.010
const SIDEWALK_CURB_Y_M: float = 0.008
const CURB_TOP_Y_M: float = 0.024
const CURB_JITTER_M: float = 0.007
const GUTTER_INVERT_Y_M: float = -0.134
const CARRIAGEWAY_SHOULDER_Y_M: float = -0.082
const CARRIAGEWAY_RUT_RIDGE_Y_M: float = -0.068
const CARRIAGEWAY_RUT_TROUGH_Y_M: float = -0.082
const CARRIAGEWAY_INNER_FLANK_Y_M: float = -0.040
const CARRIAGEWAY_CROWN_Y_M: float = -0.028

const CURB_HEIGHT_M: float = CURB_TOP_Y_M - GUTTER_INVERT_Y_M # 0.158m (>= 0.12m)
const GUTTER_DEPTH_M: float = CARRIAGEWAY_SHOULDER_Y_M - GUTTER_INVERT_Y_M # 0.052m (>= 0.045m)
const CROWN_HEIGHT_M: float = CARRIAGEWAY_CROWN_Y_M - CARRIAGEWAY_SHOULDER_Y_M # 0.054m (>= 0.035m)
const WHEEL_RUT_DEPTH_M: float = 0.026

const TACTILE_CROSSWALK_HEIGHT_M: float = 0.046
const TACTILE_RIB_HEIGHT_M: float = 0.038
const MANHOLE_HEIGHT_M: float = 0.044
const REPAIR_SLAB_HEIGHT_M: float = 0.030
const BOLLARD_HEIGHT_M: float = 0.70
const BARRIER_HEIGHT_M: float = 0.86
const WHEEL_STOP_HEIGHT_M: float = 0.22

const PLAZA_RIM_CURB_HEIGHT_M: float = 0.135
const PLAZA_GUTTER_DEPTH_M: float = 0.055
const PLAZA_GUTTER_IN_R_M: float = 4.38
const PLAZA_GUTTER_OUT_R_M: float = 4.82
const PLAZA_RADIAL_RIB_HEIGHT_M: float = 0.032
const PLAZA_DAIS_STEP1_Y_M: float = 0.125
const PLAZA_DAIS_STEP2_Y_M: float = 0.245


class V2ReliefBuffer extends RefCounted:
	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var uv: PackedVector2Array = PackedVector2Array()
	var uv2: PackedVector2Array = PackedVector2Array()
	var c0: PackedFloat32Array = PackedFloat32Array()
	var c1: PackedFloat32Array = PackedFloat32Array()
	var c2: PackedFloat32Array = PackedFloat32Array()
	var idx: PackedInt32Array = PackedInt32Array()


static func empty_metrics() -> Dictionary:
	return {
		"curb_height_m": CURB_HEIGHT_M,
		"gutter_depth_m": GUTTER_DEPTH_M,
		"crown_height_m": CROWN_HEIGHT_M,
		"wheel_rut_depth_m": WHEEL_RUT_DEPTH_M,
		"curb_block_count": 0,
		"kerb_cut_ramp_count": 0,
		"storm_grate_count": 0,
		"tactile_rib_count": 0,
		"crosswalk_count": 0,
		"manhole_count": 0,
		"repair_patch_count": 0,
		"culvert_count": 0,
		"bollard_count": 0,
		"curb_rail_count": 0,
		"barrier_count": 0,
		"wheel_stop_count": 0,
		"plaza_rim_block_count": 0,
		"plaza_radial_rib_count": 0,
		"plaza_dais_count": 0,
		"plaza_grate_count": 0,
		"plaza_bollard_count": 0,
		"relief_triangles": 0,
	}


static func merge_metrics(dst: Dictionary, src: Dictionary) -> void:
	for k: String in [
		"curb_block_count",
		"kerb_cut_ramp_count",
		"storm_grate_count",
		"tactile_rib_count",
		"crosswalk_count",
		"manhole_count",
		"repair_patch_count",
		"culvert_count",
		"bollard_count",
		"curb_rail_count",
		"barrier_count",
		"wheel_stop_count",
		"plaza_rim_block_count",
		"plaza_radial_rib_count",
		"plaza_dais_count",
		"plaza_grate_count",
		"plaza_bollard_count",
		"relief_triangles",
	]:
		dst[k] = int(dst.get(k, 0)) + int(src.get(k, 0))
	dst["curb_height_m"] = maxf(float(dst.get("curb_height_m", 0.0)), float(src.get("curb_height_m", 0.0)))
	dst["gutter_depth_m"] = maxf(float(dst.get("gutter_depth_m", 0.0)), float(src.get("gutter_depth_m", 0.0)))
	dst["crown_height_m"] = maxf(float(dst.get("crown_height_m", 0.0)), float(src.get("crown_height_m", 0.0)))


# ============================================================================
# Deterministic Integer Hash Helpers (Zero RNG, Cross-Platform Identical)
# ============================================================================

static func hash_u32(seed_val: int) -> int:
	var x: int = (seed_val ^ 0x45d9f3b) & 0x7FFFFFFF
	x = ((x >> 16) ^ x) * 0x45d9f3b
	x = x & 0x7FFFFFFF
	x = ((x >> 16) ^ x) * 0x45d9f3b
	x = x & 0x7FFFFFFF
	return (x >> 16) ^ x


static func hash_str(text: String) -> int:
	var h: int = 216613626
	for i: int in range(text.length()):
		h = ((h ^ text.unicode_at(i)) * 16777619) & 0x7FFFFFFF
	return h


static func hash_f01(a: int, b: int = 0) -> float:
	var h: int = hash_u32(a * 73856093 ^ b * 19349663)
	return float(h & 0xFFFF) / 65535.0


# ============================================================================
# Low-Level V5-03 Compliant Geometry Primitives (Auto-CW Winding Guard!)
# ============================================================================

static func _push_vert(
	buf: V2ReliefBuffer,
	p: Vector3,
	n: Vector3,
	col: Color,
	uv2: Vector2,
	c2: Vector4,
	wetness: float = 0.0
) -> int:
	var vi: int = buf.pos.size()
	buf.pos.append(p)
	buf.nrm.append(n)
	buf.col.append(col)
	buf.uv.append(Vector2(2.0, 0.25))
	buf.uv2.append(uv2)
	buf.c0.append(0.0)
	buf.c0.append(clampf(wetness, 0.0, 1.0))
	buf.c0.append(0.0)
	buf.c0.append(1.0)
	buf.c1.append(0.0)
	buf.c1.append(1.0)
	buf.c1.append(0.0)
	buf.c1.append(0.0)
	buf.c2.append(c2.x)
	buf.c2.append(c2.y)
	buf.c2.append(c2.z)
	buf.c2.append(c2.w)
	return vi


static func push_tri(
	buf: V2ReliefBuffer,
	p0: Vector3, p1: Vector3, p2: Vector3,
	outward_n: Vector3,
	col: Color,
	uv2: Vector2,
	c2_0: Vector4, c2_1: Vector4, c2_2: Vector4,
	wetness: float = 0.0
) -> void:
	var n: Vector3 = outward_n.normalized() if outward_n.length_squared() > 1e-8 else Vector3.UP
	# Godot 4 front faces are CLOCKWISE viewed from +n, i.e., ((p1-p0) x (p2-p0)).dot(n) < 0.
	var cross_v: Vector3 = (p1 - p0).cross(p2 - p0)
	if cross_v.length_squared() < 1e-12:
		return
	if cross_v.dot(n) > 0.0:
		var i0: int = _push_vert(buf, p0, n, col, uv2, c2_0, wetness)
		var i2: int = _push_vert(buf, p2, n, col, uv2, c2_2, wetness)
		var i1: int = _push_vert(buf, p1, n, col, uv2, c2_1, wetness)
		buf.idx.append(i0)
		buf.idx.append(i2)
		buf.idx.append(i1)
	else:
		var i0: int = _push_vert(buf, p0, n, col, uv2, c2_0, wetness)
		var i1: int = _push_vert(buf, p1, n, col, uv2, c2_1, wetness)
		var i2: int = _push_vert(buf, p2, n, col, uv2, c2_2, wetness)
		buf.idx.append(i0)
		buf.idx.append(i1)
		buf.idx.append(i2)


static func push_quad(
	buf: V2ReliefBuffer,
	p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3,
	outward_n: Vector3,
	col: Color,
	uv2: Vector2,
	c2_0: Vector4, c2_1: Vector4, c2_2: Vector4, c2_3: Vector4,
	wetness: float = 0.0
) -> void:
	var n: Vector3 = outward_n.normalized() if outward_n.length_squared() > 1e-8 else Vector3.UP
	var cross_v: Vector3 = (p1 - p0).cross(p2 - p0)
	if cross_v.length_squared() < 1e-12:
		cross_v = (p2 - p0).cross(p3 - p0)
	if cross_v.length_squared() < 1e-12:
		return
	if cross_v.dot(n) > 0.0:
		var i0: int = _push_vert(buf, p0, n, col, uv2, c2_0, wetness)
		var i3: int = _push_vert(buf, p3, n, col, uv2, c2_3, wetness)
		var i2: int = _push_vert(buf, p2, n, col, uv2, c2_2, wetness)
		var i1: int = _push_vert(buf, p1, n, col, uv2, c2_1, wetness)
		buf.idx.append(i0)
		buf.idx.append(i3)
		buf.idx.append(i2)
		buf.idx.append(i0)
		buf.idx.append(i2)
		buf.idx.append(i1)
	else:
		var i0: int = _push_vert(buf, p0, n, col, uv2, c2_0, wetness)
		var i1: int = _push_vert(buf, p1, n, col, uv2, c2_1, wetness)
		var i2: int = _push_vert(buf, p2, n, col, uv2, c2_2, wetness)
		var i3: int = _push_vert(buf, p3, n, col, uv2, c2_3, wetness)
		buf.idx.append(i0)
		buf.idx.append(i1)
		buf.idx.append(i2)
		buf.idx.append(i0)
		buf.idx.append(i2)
		buf.idx.append(i3)


static func commit_mesh(buf: V2ReliefBuffer, mat: Material) -> ArrayMesh:
	var mesh := ArrayMesh.new()
	if buf.pos.is_empty() or buf.idx.is_empty():
		return mesh
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = buf.pos
	arrays[Mesh.ARRAY_NORMAL] = buf.nrm
	arrays[Mesh.ARRAY_COLOR] = buf.col
	arrays[Mesh.ARRAY_TEX_UV] = buf.uv
	arrays[Mesh.ARRAY_TEX_UV2] = buf.uv2
	arrays[Mesh.ARRAY_CUSTOM0] = buf.c0
	arrays[Mesh.ARRAY_CUSTOM1] = buf.c1
	arrays[Mesh.ARRAY_CUSTOM2] = buf.c2
	arrays[Mesh.ARRAY_INDEX] = buf.idx
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, CUSTOM_FORMAT_V2)
	if mat != null:
		mesh.surface_set_material(0, mat)
	return mesh


## Emits a solid 3D box with optional 45-degree top bevel collar.
## All faces carry non-degenerate planar road-space (u, v) in CUSTOM2.xy so
## neither Godot GPU nor CPU PBR replay ever stretches texels on vertical risers.
static func push_beveled_box(
	buf: V2ReliefBuffer,
	center_base: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	len_f: float,
	wid_r: float,
	y0: float,
	y1: float,
	pri_k: int,
	sec_k: int,
	zone_id: int,
	tint: Color,
	grade_id: float = 1.0,
	top_bevel: float = 0.0,
	wetness: float = 0.0,
	emit_bottom: bool = false
) -> void:
	var hf: float = len_f * 0.5
	var hr: float = wid_r * 0.5
	var h_tot: float = y1 - y0
	if hf <= 1e-4 or hr <= 1e-4 or h_tot <= 1e-4:
		return
	var bev: float = minf(top_bevel, minf(hf * 0.42, minf(hr * 0.42, h_tot * 0.45)))
	var y_mid: float = y1 - bev
	var uv2 := Vector2(float(pri_k), float(sec_k))
	var zf: float = float(zone_id)
	var up := Vector3.UP

	var b00: Vector3 = center_base - dir_f * hf - dir_r * hr + up * y0
	var b10: Vector3 = center_base + dir_f * hf - dir_r * hr + up * y0
	var b11: Vector3 = center_base + dir_f * hf + dir_r * hr + up * y0
	var b01: Vector3 = center_base - dir_f * hf + dir_r * hr + up * y0

	var m00: Vector3 = center_base - dir_f * hf - dir_r * hr + up * y_mid
	var m10: Vector3 = center_base + dir_f * hf - dir_r * hr + up * y_mid
	var m11: Vector3 = center_base + dir_f * hf + dir_r * hr + up * y_mid
	var m01: Vector3 = center_base - dir_f * hf + dir_r * hr + up * y_mid

	var side_tint := Color(tint.r * 0.90, tint.g * 0.90, tint.b * 0.90, tint.a)
	var bevel_tint := Color(minf(tint.r * 1.06, 1.62), minf(tint.g * 1.06, 1.62), minf(tint.b * 1.06, 1.62), tint.a)

	# Four vertical side walls (b -> m)
	if y_mid - y0 > 1e-4:
		# -R side
		push_quad(buf, m00, m10, b10, b00, -dir_r, side_tint, uv2,
			Vector4(0.0, y_mid, zf, grade_id), Vector4(len_f, y_mid, zf, grade_id),
			Vector4(len_f, y0, zf, grade_id), Vector4(0.0, y0, zf, grade_id), wetness)
		# +R side
		push_quad(buf, m11, m01, b01, b11, dir_r, side_tint, uv2,
			Vector4(len_f, y_mid, zf, grade_id), Vector4(0.0, y_mid, zf, grade_id),
			Vector4(0.0, y0, zf, grade_id), Vector4(len_f, y0, zf, grade_id), wetness)
		# -F end
		push_quad(buf, m01, m00, b00, b01, -dir_f, side_tint, uv2,
			Vector4(wid_r, y_mid, zf, grade_id), Vector4(0.0, y_mid, zf, grade_id),
			Vector4(0.0, y0, zf, grade_id), Vector4(wid_r, y0, zf, grade_id), wetness)
		# +F end
		push_quad(buf, m10, m11, b11, b10, dir_f, side_tint, uv2,
			Vector4(0.0, y_mid, zf, grade_id), Vector4(wid_r, y_mid, zf, grade_id),
			Vector4(wid_r, y0, zf, grade_id), Vector4(0.0, y0, zf, grade_id), wetness)

	if bev > 1e-4:
		var hf_t: float = hf - bev
		var hr_t: float = hr - bev
		var t00: Vector3 = center_base - dir_f * hf_t - dir_r * hr_t + up * y1
		var t10: Vector3 = center_base + dir_f * hf_t - dir_r * hr_t + up * y1
		var t11: Vector3 = center_base + dir_f * hf_t + dir_r * hr_t + up * y1
		var t01: Vector3 = center_base - dir_f * hf_t + dir_r * hr_t + up * y1
		# 4 chamfered bevel slopes
		push_quad(buf, t00, t10, m10, m00, (up - dir_r).normalized(), bevel_tint, uv2,
			Vector4(bev, y1, zf, grade_id), Vector4(len_f - bev, y1, zf, grade_id),
			Vector4(len_f, y_mid, zf, grade_id), Vector4(0.0, y_mid, zf, grade_id), wetness)
		push_quad(buf, t11, t01, m01, m11, (up + dir_r).normalized(), bevel_tint, uv2,
			Vector4(len_f - bev, y1, zf, grade_id), Vector4(bev, y1, zf, grade_id),
			Vector4(0.0, y_mid, zf, grade_id), Vector4(len_f, y_mid, zf, grade_id), wetness)
		push_quad(buf, t01, t00, m00, m01, (up - dir_f).normalized(), bevel_tint, uv2,
			Vector4(wid_r - bev, y1, zf, grade_id), Vector4(bev, y1, zf, grade_id),
			Vector4(0.0, y_mid, zf, grade_id), Vector4(wid_r, y_mid, zf, grade_id), wetness)
		push_quad(buf, t10, t11, m11, m10, (up + dir_f).normalized(), bevel_tint, uv2,
			Vector4(bev, y1, zf, grade_id), Vector4(wid_r - bev, y1, zf, grade_id),
			Vector4(wid_r, y_mid, zf, grade_id), Vector4(0.0, y_mid, zf, grade_id), wetness)
		# Inset top face
		push_quad(buf, t00, t10, t11, t01, up, tint, uv2,
			Vector4(bev, bev, zf, grade_id), Vector4(len_f - bev, bev, zf, grade_id),
			Vector4(len_f - bev, wid_r - bev, zf, grade_id), Vector4(bev, wid_r - bev, zf, grade_id), wetness)
	else:
		# Flat top face
		push_quad(buf, m00, m10, m11, m01, up, tint, uv2,
			Vector4(0.0, 0.0, zf, grade_id), Vector4(len_f, 0.0, zf, grade_id),
			Vector4(len_f, wid_r, zf, grade_id), Vector4(0.0, wid_r, zf, grade_id), wetness)

	if emit_bottom:
		push_quad(buf, b01, b11, b10, b00, -up, side_tint, uv2,
			Vector4(0.0, wid_r, zf, grade_id), Vector4(len_f, wid_r, zf, grade_id),
			Vector4(len_f, 0.0, zf, grade_id), Vector4(0.0, 0.0, zf, grade_id), wetness)


## Emits a 3D octagonal tapered prism (for manholes, bollard plinths/shafts/caps).
static func push_octagonal_prism(
	buf: V2ReliefBuffer,
	center_base: Vector3,
	r_bot: float,
	r_top: float,
	y0: float,
	y1: float,
	pri_k: int,
	sec_k: int,
	zone_id: int,
	tint: Color,
	grade_id: float = 1.0,
	wetness: float = 0.0,
	cap_top: bool = true,
	sides: int = 8
) -> void:
	var n_sides: int = maxi(sides, 6)
	var uv2 := Vector2(float(pri_k), float(sec_k))
	var zf: float = float(zone_id)
	var h: float = y1 - y0
	if h <= 1e-4 or (r_bot <= 1e-4 and r_top <= 1e-4):
		return
	var slope_y: float = (r_bot - r_top) / maxf(h, 1e-4)
	var side_tint := Color(tint.r * 0.92, tint.g * 0.92, tint.b * 0.92, tint.a)
	var top_center := Vector3(center_base.x, center_base.y + y1, center_base.z)

	for i: int in range(n_sides):
		var th0: float = (float(i) + 0.5) * TAU / float(n_sides)
		var th1: float = (float(i + 1) + 0.5) * TAU / float(n_sides)
		var th_m: float = 0.5 * (th0 + th1)
		var c0: float = cos(th0)
		var s0: float = sin(th0)
		var c1: float = cos(th1)
		var s1: float = sin(th1)
		var out_n := Vector3(cos(th_m), slope_y, sin(th_m)).normalized()

		var pb0 := Vector3(center_base.x + c0 * r_bot, center_base.y + y0, center_base.z + s0 * r_bot)
		var pb1 := Vector3(center_base.x + c1 * r_bot, center_base.y + y0, center_base.z + s1 * r_bot)
		var pt0 := Vector3(center_base.x + c0 * r_top, center_base.y + y1, center_base.z + s0 * r_top)
		var pt1 := Vector3(center_base.x + c1 * r_top, center_base.y + y1, center_base.z + s1 * r_top)
		var u0: float = float(i) * (r_bot * 0.78)
		var u1: float = float(i + 1) * (r_bot * 0.78)

		push_quad(buf, pt0, pt1, pb1, pb0, out_n, side_tint, uv2,
			Vector4(u0, y1, zf, grade_id), Vector4(u1, y1, zf, grade_id),
			Vector4(u1, y0, zf, grade_id), Vector4(u0, y0, zf, grade_id), wetness)

		if cap_top and r_top > 1e-4:
			push_tri(buf, top_center, pt1, pt0, Vector3.UP, tint, uv2,
				Vector4(0.0, 0.0, zf, grade_id),
				Vector4(c1 * r_top, s1 * r_top, zf, grade_id),
				Vector4(c0 * r_top, s0 * r_top, zf, grade_id), wetness)


## Emits a solid 3D beam connecting any two 3D endpoints (for A-frame barrier legs & curb rails).
static func push_beam(
	buf: V2ReliefBuffer,
	p_start: Vector3,
	p_end: Vector3,
	half_w: float,
	half_t: float,
	pri_k: int,
	sec_k: int,
	zone_id: int,
	tint: Color,
	grade_id: float = 1.0
) -> void:
	var seg: Vector3 = p_end - p_start
	var seg_len: float = seg.length()
	if seg_len <= 1e-4:
		return
	var ax: Vector3 = seg / seg_len
	var ref_up: Vector3 = Vector3.UP if absf(ax.y) < 0.92 else Vector3.RIGHT
	var side_u: Vector3 = ax.cross(ref_up).normalized()
	var side_v: Vector3 = side_u.cross(ax).normalized()
	var uv2 := Vector2(float(pri_k), float(sec_k))
	var zf: float = float(zone_id)
	var dark_tint := Color(tint.r * 0.84, tint.g * 0.84, tint.b * 0.84, tint.a)

	var s0: Vector3 = p_start - side_u * half_w - side_v * half_t
	var s1: Vector3 = p_start + side_u * half_w - side_v * half_t
	var s2: Vector3 = p_start + side_u * half_w + side_v * half_t
	var s3: Vector3 = p_start - side_u * half_w + side_v * half_t

	var e0: Vector3 = p_end - side_u * half_w - side_v * half_t
	var e1: Vector3 = p_end + side_u * half_w - side_v * half_t
	var e2: Vector3 = p_end + side_u * half_w + side_v * half_t
	var e3: Vector3 = p_end - side_u * half_w + side_v * half_t

	var w2: float = half_w * 2.0
	var t2: float = half_t * 2.0

	# 4 longitudinal faces
	push_quad(buf, s3, e3, e2, s2, side_v, tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(seg_len, 0.0, zf, grade_id),
		Vector4(seg_len, w2, zf, grade_id), Vector4(0.0, w2, zf, grade_id))
	push_quad(buf, s0, s1, e1, e0, -side_v, dark_tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(0.0, w2, zf, grade_id),
		Vector4(seg_len, w2, zf, grade_id), Vector4(seg_len, 0.0, zf, grade_id))
	push_quad(buf, s1, s2, e2, e1, side_u, tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(0.0, t2, zf, grade_id),
		Vector4(seg_len, t2, zf, grade_id), Vector4(seg_len, 0.0, zf, grade_id))
	push_quad(buf, s0, e0, e3, s3, -side_u, dark_tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(seg_len, 0.0, zf, grade_id),
		Vector4(seg_len, t2, zf, grade_id), Vector4(0.0, t2, zf, grade_id))
	# End caps
	push_quad(buf, s0, s3, s2, s1, -ax, dark_tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(0.0, t2, zf, grade_id),
		Vector4(w2, t2, zf, grade_id), Vector4(w2, 0.0, zf, grade_id))
	push_quad(buf, e0, e1, e2, e3, ax, dark_tint, uv2,
		Vector4(0.0, 0.0, zf, grade_id), Vector4(w2, 0.0, zf, grade_id),
		Vector4(w2, t2, zf, grade_id), Vector4(0.0, t2, zf, grade_id))


# ============================================================================
# Carriageway Crown & Wheel-Rut Elevation Sampling
# ============================================================================

static func sample_carriageway_y_offset(abs_d: float, hw: float) -> float:
	var u: float = clampf(abs_d / maxf(hw, 0.5), 0.0, 1.0)
	if u <= 0.22:
		return lerpf(CARRIAGEWAY_CROWN_Y_M, CARRIAGEWAY_INNER_FLANK_Y_M, u / 0.22)
	if u <= 0.46:
		return lerpf(CARRIAGEWAY_INNER_FLANK_Y_M, CARRIAGEWAY_RUT_TROUGH_Y_M, (u - 0.22) / 0.24)
	if u <= 0.72:
		return lerpf(CARRIAGEWAY_RUT_TROUGH_Y_M, CARRIAGEWAY_RUT_RIDGE_Y_M, (u - 0.46) / 0.26)
	return lerpf(CARRIAGEWAY_RUT_RIDGE_Y_M, CARRIAGEWAY_SHOULDER_Y_M, (u - 0.72) / 0.28)


# ============================================================================
# Masterplan Spatial Clearance & Terrace Depression Indexing
# ============================================================================

static func build_clearance_index(masterplan: Dictionary) -> Dictionary:
	var buildings: Array[Dictionary] = []
	for b_raw: Variant in (masterplan.get("buildings", []) as Array):
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var p: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
		var fp: Array = b.get("footprintM", [6.0, 6.0, 6.0]) as Array
		var yaw_rad: float = deg_to_rad(float(b.get("yawDeg", 0.0)))
		var c: float = absf(cos(yaw_rad))
		var s: float = absf(sin(yaw_rad))
		var hx: float = float(fp[0]) * 0.5 * c + float(fp[1]) * 0.5 * s
		var hz: float = float(fp[0]) * 0.5 * s + float(fp[1]) * 0.5 * c
		buildings.append({
			"id": str(b.get("id", "")),
			"pos": Vector3(float(p[0]), float(p[1]), float(p[2])),
			"hx": hx,
			"hz": hz,
			"r_est": maxf(hx, hz),
		})

	var props: Array[Dictionary] = []
	for pr_raw: Variant in (masterplan.get("props", []) as Array):
		if not (pr_raw is Dictionary):
			continue
		var pr: Dictionary = pr_raw as Dictionary
		var p: Array = pr.get("posM", [0.0, 0.0, 0.0]) as Array
		var fp: Array = pr.get("footprintM", [1.0, 1.0, 1.0]) as Array
		var r: float = maxf(0.55, 0.5 * Vector2(float(fp[0]), float(fp[1])).length())
		props.append({
			"id": str(pr.get("id", "")),
			"role": str(pr.get("propRole", "")),
			"pos": Vector3(float(p[0]), float(p[1]), float(p[2])),
			"r": r,
			"fp": Vector2(float(fp[0]), float(fp[1])),
		})

	var cameras: Array[Dictionary] = []
	for cam_raw: Variant in (masterplan.get("masterplan_cameras", []) as Array):
		if not (cam_raw is Dictionary):
			continue
		var cam: Dictionary = cam_raw as Dictionary
		var eye: Array = cam.get("eyeM", [0.0, 0.0, 0.0]) as Array
		var tgt: Array = cam.get("targetM", [0.0, 0.0, 0.0]) as Array
		var ev := Vector3(float(eye[0]), float(eye[1]), float(eye[2]))
		var tv := Vector3(float(tgt[0]), float(tgt[1]), float(tgt[2]))
		var fwd_xz := Vector2(tv.x - ev.x, tv.z - ev.z)
		if fwd_xz.length_squared() > 1e-4:
			fwd_xz = fwd_xz.normalized()
		else:
			fwd_xz = Vector2(0.0, -1.0)
		cameras.append({
			"id": str(cam.get("id", "")),
			"eye": ev,
			"fwd_xz": fwd_xz,
			"pave_y": float(cam.get("pavementYM", ev.y - 1.65)),
		})

	var plazas: Array[Dictionary] = []
	for pl_raw: Variant in (masterplan.get("plazas", []) as Array):
		if not (pl_raw is Dictionary):
			continue
		var pl: Dictionary = pl_raw as Dictionary
		var c: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
		plazas.append({
			"id": str(pl.get("id", "")),
			"center": Vector3(float(c[0]), float(c[1]), float(c[2])),
			"r_out": float(pl.get("outerRadiusM", 14.0)),
		})

	var road_segs: Array[Dictionary] = []
	for r_raw: Variant in (masterplan.get("roads", []) as Array):
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var rid: String = str(r.get("id", ""))
		var cs: Dictionary = r.get("crossSection", {}) as Dictionary
		var hw: float = maxf(float(cs.get("carriagewayWidthM", 6.4)), 2.0) * 0.5
		var gw: float = maxf(float(cs.get("gutterWidthM", 0.4)), 0.0)
		var kw: float = maxf(float(cs.get("curbWidthM", 0.3)), 0.0)
		var pts: Array = r.get("centerlineXYZ", []) as Array
		for i: int in range(pts.size() - 1):
			var pa: Array = pts[i] as Array
			var pb: Array = pts[i + 1] as Array
			var va := Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
			var vb := Vector3(float(pb[0]), float(pb[1]), float(pb[2]))
			road_segs.append({
				"road_id": rid,
				"a": va,
				"b": vb,
				"hw": hw,
				"g_out": hw + gw,
				"k_out": hw + gw + kw,
				"sloped": absf(vb.y - va.y) > 0.25,
			})

	return {
		"buildings": buildings,
		"props": props,
		"cameras": cameras,
		"plazas": plazas,
		"road_segs": road_segs,
	}


static func _point_dist_to_seg_xz(p: Vector2, a: Vector2, b: Vector2) -> Dictionary:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	var t: float = 0.0
	if l2 > 1e-6:
		t = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
	var q: Vector2 = a + ab * t
	return {"dist": p.distance_to(q), "t": t}


static func point_inside_building_xz(pt: Vector3, clearance_idx: Dictionary, margin_m: float = 0.2) -> bool:
	for b: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var bp: Vector3 = b["pos"] as Vector3
		if absf(pt.y - bp.y) > 5.0:
			continue
		if absf(pt.x - bp.x) <= float(b["hx"]) + margin_m and absf(pt.z - bp.z) <= float(b["hz"]) + margin_m:
			return true
	return false


static func point_in_other_road_carriageway(pt: Vector3, self_road_id: String, clearance_idx: Dictionary, extra_pad: float = 0.35) -> bool:
	var p2 := Vector2(pt.x, pt.z)
	for seg: Dictionary in (clearance_idx.get("road_segs", []) as Array):
		if str(seg["road_id"]) == self_road_id:
			continue
		var a: Vector3 = seg["a"] as Vector3
		var b: Vector3 = seg["b"] as Vector3
		var hit: Dictionary = _point_dist_to_seg_xz(p2, Vector2(a.x, a.z), Vector2(b.x, b.z))
		if float(hit["dist"]) <= float(seg["g_out"]) + extra_pad:
			var ry: float = lerpf(a.y, b.y, float(hit["t"]))
			if absf(pt.y - ry) <= 1.4:
				return true
	return false


static func point_in_any_plaza(pt: Vector3, clearance_idx: Dictionary, margin_m: float = 0.25) -> bool:
	for pl: Dictionary in (clearance_idx.get("plazas", []) as Array):
		var c: Vector3 = pl["center"] as Vector3
		if absf(pt.y - c.y) > 2.0:
			continue
		if Vector2(pt.x - c.x, pt.z - c.z).length() <= float(pl["r_out"]) + margin_m:
			return true
	return false


static func can_place_obstacle(
	pt: Vector3,
	obj_radius: float,
	clearance_idx: Dictionary,
	self_road_id: String = "",
	min_building_margin: float = 2.0,
	min_prop_margin: float = 1.6,
	min_cam_margin: float = 3.2,
	allow_inside_plaza: bool = false
) -> bool:
	# 1. Building & doorway clearance (>= 2.0m)
	for b: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var bp: Vector3 = b["pos"] as Vector3
		if absf(pt.y - bp.y) > 4.5:
			continue
		var dx: float = maxf(0.0, absf(pt.x - bp.x) - float(b["hx"]))
		var dz: float = maxf(0.0, absf(pt.z - bp.z) - float(b["hz"]))
		if Vector2(dx, dz).length() < min_building_margin + obj_radius:
			return false

	# 2. Authored prop clearance
	for pr: Dictionary in (clearance_idx.get("props", []) as Array):
		var pp: Vector3 = pr["pos"] as Vector3
		if absf(pt.y - pp.y) > 3.5:
			continue
		if Vector2(pt.x - pp.x, pt.z - pp.z).length() < float(pr["r"]) + obj_radius + min_prop_margin:
			return false

	# 3. Camera eye & immediate sightline corridor clearance
	for cam: Dictionary in (clearance_idx.get("cameras", []) as Array):
		var eye: Vector3 = cam["eye"] as Vector3
		var pave_y: float = float(cam["pave_y"])
		if absf(pt.y - pave_y) > 4.5 and absf(pt.y - eye.y) > 4.5:
			continue
		var rel := Vector2(pt.x - eye.x, pt.z - eye.z)
		if rel.length() < min_cam_margin + obj_radius:
			return false
		var fwd: Vector2 = cam["fwd_xz"] as Vector2
		var along: float = rel.dot(fwd)
		if along > 0.0 and along < 5.5:
			var lateral: float = absf(rel.x * (-fwd.y) + rel.y * fwd.x)
			if lateral < 1.55 + obj_radius:
				return false

	# 4. Other road carriageways
	if not self_road_id.is_empty():
		if point_in_other_road_carriageway(pt, self_road_id, clearance_idx, obj_radius + 0.55):
			return false

	# 5. Plazas (unless explicitly placing plaza perimeter relief)
	if not allow_inside_plaza and point_in_any_plaza(pt, clearance_idx, obj_radius + 0.35):
		return false

	return true


## Collects exact depression corridors so `_create_terrace_slab_mesh` never slices
## across our recessed road gutters (`-0.134m`), crowned carriageways (`-0.082..-0.028m`),
## or recessed plaza ring drainage gutters (`-0.055m`).
static func collect_terrace_depressions(masterplan: Dictionary, clearance_idx: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for seg: Dictionary in (clearance_idx.get("road_segs", []) as Array):
		var a: Vector3 = seg["a"] as Vector3
		var b: Vector3 = seg["b"] as Vector3
		var half_w: float = float(seg["k_out"]) + 0.08 if bool(seg["sloped"]) else (float(seg["g_out"]) + 0.06)
		var sloped: bool = bool(seg["sloped"])
		var min_x: float = minf(a.x, b.x) - half_w - 0.5
		var max_x: float = maxf(a.x, b.x) + half_w + 0.5
		var min_z: float = minf(a.z, b.z) - half_w - 0.5
		var max_z: float = maxf(a.z, b.z) + half_w + 0.5
		out.append({
			"kind": "road",
			"a": a,
			"b": b,
			"half_w": half_w,
			"sloped": sloped,
			"min_x": min_x,
			"max_x": max_x,
			"min_z": min_z,
			"max_z": max_z,
			"min_y": minf(a.y, b.y),
			"max_y": maxf(a.y, b.y),
		})
	for pl: Dictionary in (clearance_idx.get("plazas", []) as Array):
		var c: Vector3 = pl["center"] as Vector3
		var r_in: float = PLAZA_GUTTER_IN_R_M - 0.04
		var r_out: float = PLAZA_GUTTER_OUT_R_M + 0.04
		out.append({
			"kind": "plaza_gutter",
			"c": c,
			"r_in": r_in,
			"r_out": r_out,
			"min_x": c.x - r_out - 0.5,
			"max_x": c.x + r_out + 0.5,
			"min_z": c.z - r_out - 0.5,
			"max_z": c.z + r_out + 0.5,
			"min_y": c.y,
			"max_y": c.y,
		})
	return out


## Evaluates whether point (wx, wz) on terrace datum `y_top` should be depressed
## underneath a road carriageway/gutter or plaza ring gutter.
## Returns target dropped Y, or `y_top` if untouched.
static func eval_terrace_point_y(
	wx: float,
	wz: float,
	y_top: float,
	active_deps: Array[Dictionary],
	clearance_idx: Dictionary
) -> float:
	var best_y: float = y_top
	var datum_y: float = y_top + 0.025
	var p2 := Vector2(wx, wz)
	for dep: Dictionary in active_deps:
		if wx < float(dep["min_x"]) or wx > float(dep["max_x"]) or wz < float(dep["min_z"]) or wz > float(dep["max_z"]):
			continue
		if str(dep["kind"]) == "road":
			var a: Vector3 = dep["a"] as Vector3
			var b: Vector3 = dep["b"] as Vector3
			var hit: Dictionary = _point_dist_to_seg_xz(p2, Vector2(a.x, a.z), Vector2(b.x, b.z))
			if float(hit["dist"]) <= float(dep["half_w"]):
				var ry: float = lerpf(a.y, b.y, float(hit["t"]))
				var dy: float = ry - datum_y
				var is_sloped: bool = bool(dep["sloped"])
				if absf(dy) <= 0.60:
					best_y = minf(best_y, minf(y_top - 0.26, ry - 0.26))
				elif is_sloped and dy < -0.05 and dy >= -1.25:
					# Sloped gateway approach cutting cleanly into forecourt terrace (outside building footprints!)
					if not point_inside_building_xz(Vector3(wx, datum_y, wz), clearance_idx, 0.35):
						best_y = minf(best_y, ry - 0.28)
		else:
			var c: Vector3 = dep["c"] as Vector3
			if absf(c.y - datum_y) <= 0.60:
				var dist_r: float = p2.distance_to(Vector2(c.x, c.z))
				if dist_r >= float(dep["r_in"]) and dist_r <= float(dep["r_out"]):
					best_y = minf(best_y, c.y - 0.24)
	return best_y


static func filter_terrace_depressions(
	x0: float, x1: float, z0: float, z1: float, y_top: float,
	all_deps: Array[Dictionary]
) -> Array[Dictionary]:
	var datum_y: float = y_top + 0.025
	var active: Array[Dictionary] = []
	for dep: Dictionary in all_deps:
		if float(dep["max_x"]) < x0 or float(dep["min_x"]) > x1 or float(dep["max_z"]) < z0 or float(dep["min_z"]) > z1:
			continue
		if float(dep["max_y"]) < datum_y - 1.35 or float(dep["min_y"]) > datum_y + 0.70:
			continue
		active.append(dep)
	return active


static func _cell_overlaps_any_dep(xa: float, xb: float, za: float, zb: float, active_deps: Array[Dictionary]) -> bool:
	for dep: Dictionary in active_deps:
		if float(dep["max_x"]) < xa or float(dep["min_x"]) > xb or float(dep["max_z"]) < za or float(dep["min_z"]) > zb:
			continue
		return true
	return false


## Adaptively emits a terrace top deck that sits untouched under buildings and sidewalks,
## while dropping strictly below road carriageway/gutters and plaza ring drainage gutters
## so 3D recessed gutters and storm-drain catch basins are 100% visible with zero z-fighting.
static func emit_carved_terrace_top_quad(
	buf: V2ReliefBuffer,
	xa: float, xb: float, za: float, zb: float,
	y_top: float,
	top_tint: Color,
	uv2_top: Vector2,
	active_deps: Array[Dictionary],
	clearance_idx: Dictionary,
	depth: int = 0
) -> void:
	if active_deps.is_empty() or not _cell_overlaps_any_dep(xa, xb, za, zb, active_deps):
		push_quad(buf,
			Vector3(xa, y_top, za), Vector3(xb, y_top, za),
			Vector3(xb, y_top, zb), Vector3(xa, y_top, zb),
			Vector3.UP, top_tint, uv2_top,
			Vector4(xa, za, float(ZONE_NATURAL), 1.0),
			Vector4(xb, za, float(ZONE_NATURAL), 1.0),
			Vector4(xb, zb, float(ZONE_NATURAL), 1.0),
			Vector4(xa, zb, float(ZONE_NATURAL), 1.0))
		return

	var mx: float = (xa + xb) * 0.5
	var mz: float = (za + zb) * 0.5
	var y00: float = eval_terrace_point_y(xa, za, y_top, active_deps, clearance_idx)
	var y10: float = eval_terrace_point_y(xb, za, y_top, active_deps, clearance_idx)
	var y11: float = eval_terrace_point_y(xb, zb, y_top, active_deps, clearance_idx)
	var y01: float = eval_terrace_point_y(xa, zb, y_top, active_deps, clearance_idx)
	var ym: float = eval_terrace_point_y(mx, mz, y_top, active_deps, clearance_idx)
	var min_y: float = minf(minf(minf(y00, y10), minf(y11, y01)), ym)
	var max_y: float = maxf(maxf(maxf(y00, y10), maxf(y11, y01)), ym)

	var span: float = maxf(xb - xa, zb - za)
	# If cell is small enough (<= 0.72m) or completely flat & clear of narrow seams, emit directly.
	var is_leaf: bool = (span <= 0.72) or (depth >= 5)
	if is_leaf:
		var use_y: float = min_y if (min_y < y_top - 0.01) else y_top
		var q_tint: Color = top_tint if (use_y >= y_top - 0.01) else Color(0.45, 0.45, 0.46, 0.15)
		push_quad(buf,
			Vector3(xa, use_y, za), Vector3(xb, use_y, za),
			Vector3(xb, use_y, zb), Vector3(xa, use_y, zb),
			Vector3.UP, q_tint, uv2_top,
			Vector4(xa, za, float(ZONE_NATURAL), 1.0),
			Vector4(xb, za, float(ZONE_NATURAL), 1.0),
			Vector4(xb, zb, float(ZONE_NATURAL), 1.0),
			Vector4(xa, zb, float(ZONE_NATURAL), 1.0))
		return

	# Check whether ALL 9 sample points are uniformly depressed (fast interior short-circuit)
	if max_y < y_top - 0.05 and (max_y - min_y) < 0.08:
		var ym0: float = eval_terrace_point_y(mx, za, y_top, active_deps, clearance_idx)
		var ym1: float = eval_terrace_point_y(mx, zb, y_top, active_deps, clearance_idx)
		var y0m: float = eval_terrace_point_y(xa, mz, y_top, active_deps, clearance_idx)
		var y1m: float = eval_terrace_point_y(xb, mz, y_top, active_deps, clearance_idx)
		if maxf(maxf(ym0, ym1), maxf(y0m, y1m)) < y_top - 0.05:
			var q_tint := Color(0.45, 0.45, 0.46, 0.15)
			push_quad(buf,
				Vector3(xa, min_y, za), Vector3(xb, min_y, za),
				Vector3(xb, min_y, zb), Vector3(xa, min_y, zb),
				Vector3.UP, q_tint, uv2_top,
				Vector4(xa, za, float(ZONE_NATURAL), 1.0),
				Vector4(xb, za, float(ZONE_NATURAL), 1.0),
				Vector4(xb, zb, float(ZONE_NATURAL), 1.0),
				Vector4(xa, zb, float(ZONE_NATURAL), 1.0))
			return

	# Subdivide into 4 quadrants so road curbs & plaza gutters get crisp 0.7m precision
	emit_carved_terrace_top_quad(buf, xa, mx, za, mz, y_top, top_tint, uv2_top, active_deps, clearance_idx, depth + 1)
	emit_carved_terrace_top_quad(buf, mx, xb, za, mz, y_top, top_tint, uv2_top, active_deps, clearance_idx, depth + 1)
	emit_carved_terrace_top_quad(buf, xa, mx, mz, zb, y_top, top_tint, uv2_top, active_deps, clearance_idx, depth + 1)
	emit_carved_terrace_top_quad(buf, mx, xb, mz, zb, y_top, top_tint, uv2_top, active_deps, clearance_idx, depth + 1)


# ============================================================================
# Street Micro-Structure Sculptors (Grates, Crossings, Manholes, Obstacles)
# ============================================================================

## Emits a physical 3D cast-iron storm-drain catch basin + raised bar grate in the gutter.
static func _emit_storm_drain_grate(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	grate_len: float,
	grate_wid: float,
	grade_id: float
) -> void:
	var iron_dark := Color(0.34, 0.36, 0.40, 0.0)
	var iron_bar := Color(0.68, 0.70, 0.75, 0.0)
	var sump_col := Color(0.25, 0.25, 0.26, 0.0)
	var frame_t: float = 0.060
	var y_floor: float = -0.038
	var y_top: float = 0.026

	# Recessed dark sump cavity bottom
	push_beveled_box(buf, center_pos, dir_f, dir_r, grate_len - 0.02, grate_wid - 0.02,
		y_floor - 0.02, y_floor, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_CHANNEL_STONE, ZONE_GUTTER, sump_col, grade_id, 0.0, 0.85)

	# 4 raised iron perimeter collar rails framing the grate
	var side_r_off: float = (grate_wid - frame_t) * 0.5
	var end_f_off: float = (grate_len - frame_t) * 0.5
	push_beveled_box(buf, center_pos + dir_r * side_r_off, dir_f, dir_r, grate_len, frame_t,
		y_floor, y_top, KIT_GUTTER_IRON_GRATE, KIT_CURB_DRESSED_STONE, ZONE_GUTTER, iron_dark, grade_id, 0.008, 0.35)
	push_beveled_box(buf, center_pos - dir_r * side_r_off, dir_f, dir_r, grate_len, frame_t,
		y_floor, y_top, KIT_GUTTER_IRON_GRATE, KIT_CURB_DRESSED_STONE, ZONE_GUTTER, iron_dark, grade_id, 0.008, 0.35)
	push_beveled_box(buf, center_pos + dir_f * end_f_off, dir_f, dir_r, frame_t, grate_wid - frame_t * 2.0,
		y_floor, y_top, KIT_GUTTER_IRON_GRATE, KIT_CURB_DRESSED_STONE, ZONE_GUTTER, iron_dark, grade_id, 0.008, 0.35)
	push_beveled_box(buf, center_pos - dir_f * end_f_off, dir_f, dir_r, frame_t, grate_wid - frame_t * 2.0,
		y_floor, y_top, KIT_GUTTER_IRON_GRATE, KIT_CURB_DRESSED_STONE, ZONE_GUTTER, iron_dark, grade_id, 0.008, 0.35)

	# 6 physical 3D forged-iron grate bars spanning transversely across the catch basin
	var num_bars: int = 6
	var inner_len: float = grate_len - frame_t * 2.0
	var inner_wid: float = grate_wid - frame_t * 1.3
	for bi: int in range(num_bars):
		var frac: float = (float(bi) + 0.5) / float(num_bars) - 0.5
		var bar_p: Vector3 = center_pos + dir_f * (frac * inner_len)
		push_beveled_box(buf, bar_p, dir_f, dir_r, 0.048, inner_wid,
			-0.010, y_top + 0.012, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_bar, grade_id, 0.007, 0.15)

	# Longitudinal spine stiffener bar down center of grate
	push_beveled_box(buf, center_pos, dir_f, dir_r, inner_len, 0.040,
		-0.008, y_top + 0.008, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_dark, grade_id, 0.005, 0.25)


## Emits a raised octagonal iron-rimmed utility vault manhole cover with structural ribs.
static func _emit_utility_manhole(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	grade_id: float
) -> void:
	var stone_col := Color(1.02, 0.99, 0.94, 0.10)
	var iron_rim := Color(0.36, 0.38, 0.42, 0.0)
	var iron_lid := Color(0.56, 0.58, 0.63, 0.0)
	var iron_rib := Color(0.72, 0.74, 0.78, 0.0)

	# Dressed granite square vault surround collar (+0.026m proud, anchored down -0.05m into cobbles)
	push_beveled_box(buf, center_pos, dir_f, dir_r, 1.32, 1.32,
		-0.05, 0.026, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, stone_col, grade_id, 0.022, 0.08)

	# Heavy octagonal cast-iron collar ring (+0.038m proud)
	push_octagonal_prism(buf, center_pos, 0.54, 0.50, 0.016, 0.038,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rim, grade_id, 0.12, true, 8)

	# Stepped cast-iron utility lid (+0.044m proud)
	push_octagonal_prism(buf, center_pos, 0.45, 0.43, 0.034, MANHOLE_HEIGHT_M,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_lid, grade_id, 0.08, true, 8)

	# Crossed 3D iron reinforcement ribs & center boss (+0.056m)
	push_beveled_box(buf, center_pos, dir_f, dir_r, 0.78, 0.075,
		0.038, MANHOLE_HEIGHT_M + 0.012, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rib, grade_id, 0.005, 0.06)
	push_beveled_box(buf, center_pos, dir_f, dir_r, 0.075, 0.78,
		0.038, MANHOLE_HEIGHT_M + 0.012, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rib, grade_id, 0.005, 0.06)
	push_beveled_box(buf, center_pos, dir_f, dir_r, 0.24, 0.24,
		0.040, MANHOLE_HEIGHT_M + 0.016, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rim, grade_id, 0.006, 0.06)


## Emits a stepped granite & forged-iron wheel-guard curb bollard (`0.70m` tall).
static func _emit_curb_bollard(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	grade_id: float,
	stone_tint: Color = Color(0.95, 0.93, 0.89, 0.10)
) -> void:
	var plinth_tint := Color(stone_tint.r * 0.88, stone_tint.g * 0.88, stone_tint.b * 0.88, 0.14)
	var iron_band := Color(0.42, 0.44, 0.48, 0.0)
	var iron_cap := Color(0.52, 0.54, 0.58, 0.0)

	# 1. Stepped octagonal granite plinth footing (-0.06m anchor to +0.14m)
	push_octagonal_prism(buf, base_pos, 0.185, 0.165, -0.06, 0.14,
		KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_CURB, plinth_tint, grade_id, 0.15, true, 8)
	# 2. Chamfered tapering granite shaft (+0.14m to +0.56m)
	push_octagonal_prism(buf, base_pos, 0.135, 0.112, 0.14, 0.56,
		KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, stone_tint, grade_id, 0.0, true, 8)
	# 3. Forged-iron collar band (+0.54m to +0.62m)
	push_octagonal_prism(buf, base_pos, 0.128, 0.128, 0.54, 0.62,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_band, grade_id, 0.0, true, 8)
	# 4. Stepped forged-iron finial dome cap (+0.62m to +0.70m)
	push_octagonal_prism(buf, base_pos, 0.115, 0.055, 0.62, BOLLARD_HEIGHT_M,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_cap, grade_id, 0.0, true, 8)


## Emits a double-bar wrought-iron curb guard rail connecting two adjacent bollards.
static func _emit_curb_rail(
	buf: V2ReliefBuffer,
	p_a: Vector3,
	p_b: Vector3,
	grade_id: float
) -> void:
	var iron_rail := Color(0.36, 0.38, 0.43, 0.0)
	push_beam(buf, p_a + Vector3(0.0, 0.56, 0.0), p_b + Vector3(0.0, 0.56, 0.0),
		0.040, 0.038, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rail, grade_id)
	push_beam(buf, p_a + Vector3(0.0, 0.28, 0.0), p_b + Vector3(0.0, 0.28, 0.0),
		0.028, 0.028, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rail, grade_id)
	# Central vertical wrought-iron picket post between top and bottom rail
	var mid_p: Vector3 = p_a.lerp(p_b, 0.5)
	push_beam(buf, mid_p + Vector3(0.0, 0.26, 0.0), mid_p + Vector3(0.0, 0.58, 0.0),
		0.024, 0.024, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rail, grade_id)


## Emits a carved granite wheel-stop bumper stone (`0.22m` tall chamfered trapezoidal block).
static func _emit_wheel_stop(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	grade_id: float,
	stone_tint: Color = Color(0.94, 0.92, 0.88, 0.12)
) -> void:
	# Lower anchor skirt + main beveled bumper block
	push_beveled_box(buf, base_pos, dir_f, dir_r, 1.24, 0.30,
		-0.05, 0.11, KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_CURB,
		Color(stone_tint.r * 0.88, stone_tint.g * 0.88, stone_tint.b * 0.88, 0.16), grade_id, 0.02, 0.18)
	push_beveled_box(buf, base_pos, dir_f, dir_r, 1.12, 0.24,
		0.10, WHEEL_STOP_HEIGHT_M, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB,
		stone_tint, grade_id, 0.045, 0.0)


## Emits a realistic timber A-frame sawhorse roadwork barrier (`0.86m` tall) with
## alternating amber/charcoal painted hazard warning stripes + companion spare curbstone stack.
static func _emit_sawhorse_barrier(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_long: Vector3,
	dir_cross: Vector3,
	grade_id: float
) -> void:
	var oak_tint := Color(0.86, 0.56, 0.30, 0.0)
	var oak_dark := Color(0.64, 0.40, 0.22, 0.0)
	var amber_warn := Color(1.52, 1.02, 0.26, 0.0)
	var dark_stripe := Color(0.28, 0.28, 0.30, 0.0)
	var iron_strap := Color(0.42, 0.44, 0.48, 0.0)

	var bar_len: float = 1.64
	var leg_x: float = 0.54
	var foot_spread: float = 0.34
	var top_h: float = BARRIER_HEIGHT_M

	# Two A-frame timber trestle legs at -leg_x and +leg_x
	for sx: float in [-1.0, 1.0]:
		var anchor_p: Vector3 = base_pos + dir_long * (sx * leg_x)
		var apex_f: Vector3 = anchor_p + dir_cross * 0.04 + Vector3(0.0, top_h - 0.02, 0.0)
		var apex_b: Vector3 = anchor_p - dir_cross * 0.04 + Vector3(0.0, top_h - 0.02, 0.0)
		var foot_f: Vector3 = anchor_p + dir_cross * foot_spread + Vector3(0.0, -0.05, 0.0)
		var foot_b: Vector3 = anchor_p - dir_cross * foot_spread + Vector3(0.0, -0.05, 0.0)

		push_beam(buf, foot_f, apex_f, 0.045, 0.045, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_tint, grade_id)
		push_beam(buf, foot_b, apex_b, 0.045, 0.045, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_dark, grade_id)
		# Horizontal timber spreader brace at y = +0.26m
		var brace_f: Vector3 = anchor_p + dir_cross * (foot_spread * 0.68) + Vector3(0.0, 0.26, 0.0)
		var brace_b: Vector3 = anchor_p - dir_cross * (foot_spread * 0.68) + Vector3(0.0, 0.26, 0.0)
		push_beam(buf, brace_b, brace_f, 0.035, 0.032, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_dark, grade_id)
		# Iron hinge bracket cap at apex
		push_beveled_box(buf, anchor_p, dir_long, dir_cross, 0.11, 0.14,
			top_h - 0.05, top_h + 0.02, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_strap, grade_id, 0.008)

	# Upper striped hazard warning plank (5 alternating amber / charcoal blocks spanning 1.64m)
	var stripe_cnt: int = 5
	var seg_l: float = bar_len / float(stripe_cnt)
	for si: int in range(stripe_cnt):
		var off_l: float = (float(si) + 0.5 - float(stripe_cnt) * 0.5) * seg_l
		var is_amber: bool = (si % 2 == 0)
		var sc: Color = amber_warn if is_amber else dark_stripe
		var sk: int = KIT_ASHLAR_CEREMONIAL if is_amber else KIT_GUTTER_IRON_GRATE
		var p_seg: Vector3 = base_pos + dir_long * off_l + dir_cross * 0.065
		push_beveled_box(buf, p_seg, dir_long, dir_cross, seg_l - 0.006, 0.065,
			0.62, top_h - 0.02, sk, sk, ZONE_CURB, sc, grade_id, 0.008)

	# Lower solid weathered timber guard rail (y = 0.34..0.46m)
	push_beveled_box(buf, base_pos + dir_cross * 0.08, dir_long, dir_cross, bar_len - 0.12, 0.055,
		0.34, 0.46, KIT_SOIL, KIT_FRONTAGE_APRON_TILE, ZONE_NATURAL, oak_tint, grade_id, 0.008)

	# Small stacked pair of spare dressed granite curbstones beside the sawhorse (authentic street repair detail)
	var stack_p: Vector3 = base_pos - dir_cross * 0.42 + dir_long * 0.25
	push_beveled_box(buf, stack_p, dir_long, dir_cross, 0.78, 0.26,
		-0.04, 0.14, KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_CURB, Color(0.92, 0.90, 0.86, 0.14), grade_id, 0.022)
	push_beveled_box(buf, stack_p + dir_long * 0.06 - dir_cross * 0.02, dir_long, dir_cross, 0.68, 0.24,
		0.14, 0.29, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, Color(0.98, 0.96, 0.92, 0.10), grade_id, 0.022)


## Emits a proud stone/cobble repair patch (clustered pair of slightly stepped dressed stones).
static func _emit_cobble_repair_patch(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	grade_id: float,
	seed_h: int
) -> void:
	var h1: float = REPAIR_SLAB_HEIGHT_M + (hash_f01(seed_h, 1) - 0.5) * 0.008
	var h2: float = REPAIR_SLAB_HEIGHT_M * 0.86 + (hash_f01(seed_h, 2) - 0.5) * 0.007
	var t1 := Color(1.04, 1.01, 0.96, 0.12)
	var t2 := Color(0.90, 0.88, 0.84, 0.16)
	push_beveled_box(buf, center_pos - dir_f * 0.24 - dir_r * 0.14, dir_f, dir_r, 0.92, 0.68,
		-0.04, h1, KIT_CROSSING_SETT, KIT_CURB_DRESSED_STONE, ZONE_CROSSING, t1, grade_id, 0.022, 0.05)
	push_beveled_box(buf, center_pos + dir_f * 0.44 + dir_r * 0.22, dir_f, dir_r, 0.74, 0.58,
		-0.04, h2, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CROSSING, t2, grade_id, 0.020, 0.08)


## Emits a transverse recessed stone culvert grate across a road approach/side-lane.
static func _emit_transverse_culvert(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	hw: float,
	grade_id: float
) -> void:
	var span_w: float = minf(hw * 1.92, 7.6)
	var cheek_tint := Color(0.94, 0.92, 0.88, 0.12)
	var iron_tint := Color(0.46, 0.48, 0.52, 0.0)
	var y_ref: float = sample_carriageway_y_offset(hw * 0.35, hw)

	# Twin proud stone culvert lip cheeks flanking the channel
	for sf: float in [-1.0, 1.0]:
		var lip_p: Vector3 = center_pos + dir_f * (sf * 0.22) + Vector3(0.0, y_ref, 0.0)
		push_beveled_box(buf, lip_p, dir_f, dir_r, 0.16, span_w,
			-0.06, 0.028, KIT_CURB_DRESSED_STONE, KIT_GUTTER_CHANNEL_STONE, ZONE_CURB, cheek_tint, grade_id, 0.015, 0.20)

	# Iron grate bars bridging the transverse channel
	var bar_cnt: int = clampi(int(round(span_w / 0.34)), 8, 22)
	for i: int in range(bar_cnt):
		var frac: float = (float(i) + 0.5) / float(bar_cnt) - 0.5
		var d_loc: float = frac * (span_w - 0.16)
		var local_y: float = sample_carriageway_y_offset(absf(d_loc), hw)
		var bp: Vector3 = center_pos + dir_r * d_loc + Vector3(0.0, local_y, 0.0)
		push_beveled_box(buf, bp, dir_f, dir_r, 0.26, 0.055,
			-0.03, 0.022, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_tint, grade_id, 0.005, 0.25)


## Emits a full 3D tactile crossing: proud sculpted granite crosswalk bars across carriageway,
## flanking 3-rib tactile stone warning strips on both sidewalks, and sloped kerb-cut ramps!
static func _emit_tactile_crossing(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	hw: float,
	g_out: float,
	k_out: float,
	sw: float,
	grade_id: float,
	metrics: Dictionary
) -> void:
	var bar_tint := Color(1.10, 1.07, 1.01, 0.08)
	var rib_tint := Color(1.14, 1.09, 0.98, 0.06)
	var ramp_tint := Color(0.95, 0.93, 0.89, 0.12)

	# 1. Parallel proud chiseled granite crosswalk slabs across the crowned carriageway (+0.046m)
	var usable_w: float = maxf(hw * 2.0 - 0.60, 2.2)
	var bar_cnt: int = clampi(int(floor(usable_w / 1.05)), 4, 8)
	var bar_wid: float = 0.54
	var bar_len: float = 2.15
	for bi: int in range(bar_cnt):
		var frac: float = (float(bi) + 0.5) / float(bar_cnt) - 0.5
		var d_off: float = frac * usable_w
		var local_y: float = sample_carriageway_y_offset(absf(d_off), hw)
		var bp: Vector3 = center_pos + dir_r * d_off + Vector3(0.0, local_y, 0.0)
		push_beveled_box(buf, bp, dir_f, dir_r, bar_len, bar_wid,
			-0.045, TACTILE_CROSSWALK_HEIGHT_M, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CROSSING, bar_tint, grade_id, 0.026, 0.0)
		metrics["tactile_rib_count"] = int(metrics["tactile_rib_count"]) + 1

	# 2. Sloped pedestrian kerb-cut ramps + 3-rib tactile guidance bars on BOTH sidewalks
	for side_s: float in [-1.0, 1.0]:
		var out_r: Vector3 = dir_r * side_s
		# Sloped kerb-cut stone apron bridging sidewalk (+0.008m) -> gutter lip (-0.118m)
		var ramp_w: float = 1.60
		var r_in_d: float = g_out - 0.04
		var r_out_d: float = k_out + minf(sw * 0.42, 0.65)
		var p_in0: Vector3 = center_pos + out_r * r_in_d - dir_f * (ramp_w * 0.5) + Vector3(0.0, GUTTER_INVERT_Y_M + 0.022, 0.0)
		var p_in1: Vector3 = center_pos + out_r * r_in_d + dir_f * (ramp_w * 0.5) + Vector3(0.0, GUTTER_INVERT_Y_M + 0.022, 0.0)
		var p_out0: Vector3 = center_pos + out_r * r_out_d - dir_f * (ramp_w * 0.5) + Vector3(0.0, SIDEWALK_CURB_Y_M + 0.008, 0.0)
		var p_out1: Vector3 = center_pos + out_r * r_out_d + dir_f * (ramp_w * 0.5) + Vector3(0.0, SIDEWALK_CURB_Y_M + 0.008, 0.0)
		var ramp_n: Vector3 = (Vector3.UP - out_r * 0.22).normalized()
		var uv2_ramp := Vector2(float(KIT_CURB_DRESSED_STONE), float(KIT_SIDEWALK_FLAGSTONE))
		push_quad(buf, p_in0, p_in1, p_out1, p_out0, ramp_n, ramp_tint, uv2_ramp,
			Vector4(0.0, r_in_d, float(ZONE_CROSSING), grade_id),
			Vector4(ramp_w, r_in_d, float(ZONE_CROSSING), grade_id),
			Vector4(ramp_w, r_out_d, float(ZONE_CROSSING), grade_id),
			Vector4(0.0, r_out_d, float(ZONE_CROSSING), grade_id), 0.08)

		# Flared triangular cheek curbs on both sides of the kerb-cut ramp
		for ef: float in [-1.0, 1.0]:
			var f_edge: Vector3 = dir_f * (ef * ramp_w * 0.5)
			var f_flare: Vector3 = dir_f * (ef * (ramp_w * 0.5 + 0.34))
			var c_bot: Vector3 = center_pos + out_r * r_in_d + f_edge + Vector3(0.0, GUTTER_INVERT_Y_M + 0.022, 0.0)
			var c_top_in: Vector3 = center_pos + out_r * r_out_d + f_edge + Vector3(0.0, SIDEWALK_CURB_Y_M + 0.008, 0.0)
			var c_top_fl: Vector3 = center_pos + out_r * r_in_d + f_flare + Vector3(0.0, CURB_TOP_Y_M, 0.0)
			var cheek_n: Vector3 = (Vector3.UP - dir_f * (ef * 0.40) - out_r * 0.18).normalized()
			push_tri(buf, c_bot, c_top_in, c_top_fl, cheek_n, ramp_tint, uv2_ramp,
				Vector4(0.0, 0.0, float(ZONE_CURB), grade_id),
				Vector4(0.4, 0.4, float(ZONE_CURB), grade_id),
				Vector4(0.35, 0.0, float(ZONE_CURB), grade_id), 0.05)

		metrics["kerb_cut_ramp_count"] = int(metrics["kerb_cut_ramp_count"]) + 1

		# 3 proud tactile warning guidance ribs right behind the kerb-cut landing (+0.036m)
		if sw >= 0.9:
			for ri: int in range(3):
				var rib_d: float = r_out_d + 0.16 + float(ri) * 0.16
				if rib_d > k_out + sw - 0.15:
					break
				var rib_p: Vector3 = center_pos + out_r * rib_d + Vector3(0.0, SIDEWALK_CURB_Y_M, 0.0)
				push_beveled_box(buf, rib_p, dir_f, dir_r, 1.56, 0.082,
					-0.015, TACTILE_RIB_HEIGHT_M, KIT_ASHLAR_CEREMONIAL, KIT_CROSSING_SETT, ZONE_CROSSING, rib_tint, grade_id, 0.014, 0.0)
				metrics["tactile_rib_count"] = int(metrics["tactile_rib_count"]) + 1

	metrics["crosswalk_count"] = int(metrics["crosswalk_count"]) + 1


# ============================================================================
# Full 3D Profiled Road + Micro-Relief Builder (for Masterplan Hydrator)
# ============================================================================

static func build_road_and_relief_buffers(
	r: Dictionary,
	pts: Array[Vector3],
	rights: Array[Vector3],
	s_cum: Array[float],
	road_profile: Dictionary,
	clearance_idx: Dictionary
) -> Dictionary:
	var road_buf := V2ReliefBuffer.new()
	var relief_buf := V2ReliefBuffer.new()
	var metrics: Dictionary = empty_metrics()

	var rid: String = str(r.get("id", "road"))
	var rid_hash: int = hash_str(rid)
	var kind: String = str(r.get("kind", "commercial_street"))
	var use_road_profile: bool = bool(road_profile.get("use_biome_profile", false))

	var cs: Dictionary = r.get("crossSection", {}) as Dictionary
	var cw: float = maxf(float(cs.get("carriagewayWidthM", 6.4)), 2.0)
	var cw_layer: int = int(cs.get("carriagewayLayer", KIT_COBBLE_COMMERCIAL))
	var gw: float = maxf(float(cs.get("gutterWidthM", 0.4)), 0.0)
	var gw_layer: int = int(cs.get("gutterLayer", KIT_GUTTER_CHANNEL_STONE))
	var kw: float = maxf(float(cs.get("curbWidthM", 0.3)), 0.0)
	var kw_layer: int = int(cs.get("curbLayer", KIT_CURB_DRESSED_STONE))
	var sw: float = maxf(float(cs.get("sidewalkWidthM", 1.4)), 0.0)
	var sw_layer: int = int(cs.get("sidewalkLayer", KIT_SIDEWALK_FLAGSTONE))
	var fw: float = maxf(float(cs.get("frontageApronWidthM", 0.0)), 0.0)
	var fw_layer: int = int(cs.get("frontageApronLayer", KIT_FRONTAGE_APRON_TILE))

	var cw_zone: int = ZONE_CARRIAGEWAY
	if kind == "grand_stair_spine":
		cw_zone = ZONE_STAIRS
	elif kind == "bridge_span":
		cw_zone = ZONE_BRIDGE
	elif kind == "quay_promenade":
		cw_zone = ZONE_QUAY

	var hw: float = cw * 0.5
	var g_out: float = hw + gw
	var k_out: float = g_out + kw
	var s_out: float = k_out + sw
	var f_out: float = s_out + fw
	var half_total: float = f_out
	var grade_id: float = 0.0 if bool(r.get("isCeremonialAxis", false)) else 1.0

	# True 3D Profiled Cross-Section Bands:
	#   - Outer skirt down -0.06m so sidewalk edges seal watertight into terrace slab
	#   - Raised pedestrian sidewalk (+0.010m -> +0.008m flush with buildings/lamps)
	#   - Continuous mortar-joint curb backing (+0.006m -> -0.134m) under 1.2m sculpted curbstones (+0.024m)
	#   - Recessed V/U stone drainage gutter (-0.134m invert -> -0.082m shoulder, depth = 0.052m)
	#   - 8-strip crowned & twin-cart-rutted cobblestone carriageway (-0.082m -> -0.068m -> -0.082m rut -> -0.040m -> -0.028m crown)
	var bands: Array[Dictionary] = []
	var sw_tint := Color(0.96, 0.95, 0.92, 0.14)
	var fw_tint := Color(0.97, 0.96, 0.94, 0.14)
	var curb_back_tint := Color(0.72, 0.70, 0.67, 0.22)
	var gut_floor_tint := Color(0.60, 0.60, 0.62, 0.20)
	var gut_cheek_tint := Color(0.74, 0.73, 0.71, 0.20)
	var cw_crown_tint := Color(0.96, 0.95, 0.93, 0.08)
	var cw_rut_tint := Color(0.84, 0.83, 0.80, 0.20)
	var cw_shld_tint := Color(0.88, 0.87, 0.85, 0.16)

	# Outer left seal skirt
	bands.append({"d0": -f_out - 0.04, "d1": -f_out, "y0": -0.06, "y1": FRONTAGE_Y_M if fw > 0.01 else SIDEWALK_OUTER_Y_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.0})
	if fw > 0.01:
		bands.append({"d0": -f_out, "d1": -s_out, "y0": FRONTAGE_Y_M, "y1": FRONTAGE_Y_M,
			"pri": fw_layer, "sec": sw_layer, "zone": ZONE_FRONTAGE, "tint": fw_tint, "wet": 0.0})
	if sw > 0.01:
		bands.append({"d0": -s_out, "d1": -k_out, "y0": SIDEWALK_OUTER_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": 0.0})
	if kw > 0.01:
		bands.append({"d0": -k_out, "d1": -g_out - 0.04, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.08})
		bands.append({"d0": -g_out - 0.04, "d1": -g_out, "y0": SIDEWALK_CURB_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.25})
	if gw > 0.01:
		var g_mid_l: float = -g_out + gw * 0.38
		bands.append({"d0": -g_out, "d1": g_mid_l, "y0": GUTTER_INVERT_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.45})
		bands.append({"d0": g_mid_l, "d1": -hw, "y0": GUTTER_INVERT_Y_M, "y1": CARRIAGEWAY_SHOULDER_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.32})

	# 8-strip crowned & cart-rutted carriageway
	var cw_stations: Array[Array] = [
		[-1.00, CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, 0.14],
		[-0.72, CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, 0.04],
		[-0.46, CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, 0.22],
		[-0.22, CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, 0.02],
		[ 0.00, CARRIAGEWAY_CROWN_Y_M, cw_crown_tint, 0.00],
		[ 0.22, CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, 0.02],
		[ 0.46, CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, 0.22],
		[ 0.72, CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, 0.04],
		[ 1.00, CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, 0.14],
	]
	for ci: int in range(cw_stations.size() - 1):
		var st_a: Array = cw_stations[ci]
		var st_b: Array = cw_stations[ci + 1]
		var t_col: Color = (st_a[2] as Color).lerp(st_b[2] as Color, 0.5)
		var wet_v: float = 0.5 * (float(st_a[3]) + float(st_b[3]))
		bands.append({
			"d0": float(st_a[0]) * hw,
			"d1": float(st_b[0]) * hw,
			"y0": float(st_a[1]),
			"y1": float(st_b[1]),
			"pri": cw_layer,
			"sec": gw_layer,
			"zone": cw_zone,
			"tint": t_col,
			"wet": wet_v,
		})

	if gw > 0.01:
		var g_mid_r: float = g_out - gw * 0.38
		bands.append({"d0": hw, "d1": g_mid_r, "y0": CARRIAGEWAY_SHOULDER_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.32})
		bands.append({"d0": g_mid_r, "d1": g_out, "y0": GUTTER_INVERT_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.45})
	if kw > 0.01:
		bands.append({"d0": g_out, "d1": g_out + 0.04, "y0": GUTTER_INVERT_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.25})
		bands.append({"d0": g_out + 0.04, "d1": k_out, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.08})
	if sw > 0.01:
		bands.append({"d0": k_out, "d1": s_out, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_OUTER_Y_M,
			"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": 0.0})
	if fw > 0.01:
		bands.append({"d0": s_out, "d1": f_out, "y0": FRONTAGE_Y_M, "y1": FRONTAGE_Y_M,
			"pri": fw_layer, "sec": sw_layer, "zone": ZONE_FRONTAGE, "tint": fw_tint, "wet": 0.0})
	# Outer right seal skirt
	bands.append({"d0": f_out, "d1": f_out + 0.04, "y0": FRONTAGE_Y_M if fw > 0.01 else SIDEWALK_OUTER_Y_M, "y1": -0.06,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": 0.0})

	var total_road_len: float = s_cum[s_cum.size() - 1]
	var road_segments: int = 0
	var placed_barriers_on_road: int = 0
	var max_barriers_on_road: int = 2 if (kind in ["commercial_street", "rampart_approach", "quay_promenade", "terrace_avenue"] and total_road_len >= 55.0) else (1 if total_road_len >= 38.0 else 0)

	# Track placed bollards along this road for rail pairing
	var prev_bollard_by_side: Dictionary = {-1: Vector3.ZERO, 1: Vector3.ZERO}
	var has_prev_bollard: Dictionary = {-1: false, 1: false}

	for seg_i: int in range(pts.size() - 1):
		var p_start: Vector3 = pts[seg_i]
		var p_end: Vector3 = pts[seg_i + 1]
		var r_start: Vector3 = rights[seg_i]
		var r_end: Vector3 = rights[seg_i + 1]
		var s0: float = s_cum[seg_i]
		var s1: float = s_cum[seg_i + 1]
		var seg_vec: Vector3 = p_end - p_start
		var seg_len: float = maxf(seg_vec.length(), 0.1)
		var horiz_vec := Vector3(seg_vec.x, 0.0, seg_vec.z)
		var seg_horiz_len: float = maxf(horiz_vec.length(), 0.1)
		var dir_f_seg: Vector3 = horiz_vec / seg_horiz_len
		var dir_r_seg: Vector3 = Vector3(-dir_f_seg.z, 0.0, dir_f_seg.x).normalized()

		var is_sloped: bool = absf(p_end.y - p_start.y) > 0.25 or kind in ["bridge_span", "grand_stair_spine", "rampart_approach"]
		var seg_level: bool = absf(p_end.y - p_start.y) <= 0.25
		var seg_slope: float = absf(p_end.y - p_start.y) / seg_horiz_len
		var is_stair_run: bool = (not seg_level) and kind == "grand_stair_spine"
		var sub_steps: int = clampi(int(ceil(seg_len / 10.0)), 1, 28)

		# ------------------------------------------------------------------
		# 1. Emit Profiled Road Ribbon Quads (+ Parapets & Viaduct Piers)
		# ------------------------------------------------------------------
		for st: int in range(sub_steps):
			var ta: float = float(st) / float(sub_steps)
			var tb: float = float(st + 1) / float(sub_steps)
			var pa: Vector3 = p_start.lerp(p_end, ta)
			var pb: Vector3 = p_start.lerp(p_end, tb)
			var ra: Vector3 = r_start.lerp(r_end, ta).normalized()
			var rb: Vector3 = r_start.lerp(r_end, tb).normalized()
			var sa: float = lerpf(s0, s1, ta)
			var sb: float = lerpf(s0, s1, tb)

			for band: Dictionary in bands:
				var d0: float = float(band["d0"])
				var d1: float = float(band["d1"])
				var dy0: float = float(band["y0"])
				var dy1: float = float(band["y1"])
				var v00: Vector3 = pa + ra * d0 + Vector3(0.0, dy0, 0.0)
				var v10: Vector3 = pa + ra * d1 + Vector3(0.0, dy1, 0.0)
				var v11: Vector3 = pb + rb * d1 + Vector3(0.0, dy1, 0.0)
				var v01: Vector3 = pb + rb * d0 + Vector3(0.0, dy0, 0.0)
				var nrm: Vector3 = ((v10 - v00).cross(v01 - v00)).normalized()
				if nrm.y < 0.0:
					nrm = -nrm
				var b_pri: int = int(band["pri"])
				var b_sec: int = int(band["sec"])
				var b_zone: int = int(band["zone"])
				if seg_level and b_pri == 18:
					b_pri = KIT_ASHLAR_CEREMONIAL
					b_zone = ZONE_CARRIAGEWAY
				var zf: float = float(b_zone)
				# Vertical risers encode (s, y_m) in CUSTOM2.xy so texels never stretch
				var is_riser: bool = absf(dy1 - dy0) > absf(d1 - d0) * 1.15
				var u0: float = dy0 if is_riser else d0
				var u1: float = dy1 if is_riser else d1
				push_quad(
					road_buf, v00, v01, v11, v10, nrm,
					band["tint"] as Color,
					Vector2(float(b_pri), float(b_sec)),
					Vector4(sa, u0, zf, grade_id),
					Vector4(sb, u0, zf, grade_id),
					Vector4(sb, u1, zf, grade_id),
					Vector4(sa, u1, zf, grade_id),
					float(band.get("wet", 0.0))
				)

			# Preserve sculpted stone parapet cheek-walls along sloped grand stairs, bridge/keep & rampart approaches
			if not seg_level and kind in ["grand_stair_spine", "bridge_span", "keep_causeway", "rampart_approach"]:
				var para_h: float = 0.58 if kind == "rampart_approach" else 0.95
				var para_w: float = 0.44 if kind == "rampart_approach" else 0.48
				var para_edge: float = (k_out + para_w) if kind == "rampart_approach" else half_total
				var para_cap_col: Color = road_profile.get("parapet_cap_tint", Color(0.95, 0.93, 0.88, 0.12)) as Color if use_road_profile else Color(0.95, 0.93, 0.88, 0.12)
				var para_wall_col: Color = road_profile.get("parapet_wall_tint", Color(0.95, 0.93, 0.88, 0.12)) as Color if use_road_profile else Color(0.95, 0.93, 0.88, 0.12)
				var para_cap_uv2 := Vector2(float(road_profile.get("parapet_cap_pri", 6)), float(road_profile.get("parapet_cap_sec", 12))) if use_road_profile else Vector2(6.0, 12.0)
				var para_wall_uv2 := Vector2(float(road_profile.get("parapet_wall_pri", 12)), float(road_profile.get("parapet_wall_sec", 6))) if use_road_profile else Vector2(12.0, 6.0)
				for side_s: float in [-1.0, 1.0]:
					var c_in: float = side_s * (para_edge - para_w)
					var c_out: float = side_s * para_edge
					var a_in: Vector3 = pa + ra * c_in
					var b_in: Vector3 = pb + rb * c_in
					var a_out: Vector3 = pa + ra * c_out
					var b_out: Vector3 = pb + rb * c_out
					var top_off := Vector3(0.0, para_h, 0.0)
					push_quad(road_buf, a_in + top_off, b_in + top_off, b_out + top_off, a_out + top_off,
						Vector3.UP, para_cap_col, para_cap_uv2,
						Vector4(sa, c_in, float(ZONE_CURB), 0.0), Vector4(sb, c_in, float(ZONE_CURB), 0.0),
						Vector4(sb, c_out, float(ZONE_CURB), 0.0), Vector4(sa, c_out, float(ZONE_CURB), 0.0))
					push_quad(road_buf, a_in + top_off, b_in + top_off, b_in, a_in,
						-ra * side_s, para_wall_col, para_wall_uv2,
						Vector4(sa, a_in.y + para_h, float(ZONE_NATURAL), 0.0), Vector4(sb, b_in.y + para_h, float(ZONE_NATURAL), 0.0),
						Vector4(sb, b_in.y, float(ZONE_NATURAL), 0.0), Vector4(sa, a_in.y, float(ZONE_NATURAL), 0.0))
					push_quad(road_buf, b_out + top_off, a_out + top_off, a_out, b_out,
						ra * side_s, para_wall_col, para_wall_uv2,
						Vector4(sb, b_out.y + para_h, float(ZONE_NATURAL), 0.0), Vector4(sa, a_out.y + para_h, float(ZONE_NATURAL), 0.0),
						Vector4(sa, a_out.y, float(ZONE_NATURAL), 0.0), Vector4(sb, b_out.y, float(ZONE_NATURAL), 0.0))

			# Preserve solid stone viaduct / embankment side walls under sloped ramps & harbor causeways
			if (not seg_level and is_sloped) or kind in ["harbor_approach", "keep_causeway"]:
				var skirt_drop: float = 18.0 if (not seg_level) else 4.0
				var wall_tint: Color = road_profile.get("viaduct_tint", Color(0.88, 0.86, 0.82, 0.16)) as Color if use_road_profile else Color(0.88, 0.86, 0.82, 0.16)
				var uv2_wall := Vector2(float(road_profile.get("viaduct_pri", 12)), float(road_profile.get("viaduct_sec", 16))) if use_road_profile else Vector2(12.0, 16.0)
				var v_pier_pri: int = int(road_profile.get("pilaster_pri", 12)) if use_road_profile else 12
				var v_pier_sec: int = int(road_profile.get("pilaster_sec", 16)) if use_road_profile else 16
				var v_pier_col: Color = road_profile.get("pilaster_tint", Color(0.92, 0.90, 0.85, 0.14)) as Color if use_road_profile else Color(0.92, 0.90, 0.85, 0.14)
				var lt0: Vector3 = pa - ra * half_total + Vector3(0.0, 0.004, 0.0)
				var lt1: Vector3 = pb - rb * half_total + Vector3(0.0, 0.004, 0.0)
				var lb0: Vector3 = lt0 - Vector3(0.0, skirt_drop, 0.0)
				var lb1: Vector3 = lt1 - Vector3(0.0, skirt_drop, 0.0)
				push_quad(road_buf, lt0, lt1, lb1, lb0, -ra, wall_tint, uv2_wall,
					Vector4(sa, lt0.y, float(ZONE_NATURAL), 1.0), Vector4(sb, lt1.y, float(ZONE_NATURAL), 1.0),
					Vector4(sb, lb1.y, float(ZONE_NATURAL), 1.0), Vector4(sa, lb0.y, float(ZONE_NATURAL), 1.0))
				var rt0: Vector3 = pa + ra * half_total + Vector3(0.0, 0.004, 0.0)
				var rt1: Vector3 = pb + rb * half_total + Vector3(0.0, 0.004, 0.0)
				var rb0: Vector3 = rt0 - Vector3(0.0, skirt_drop, 0.0)
				var rb1: Vector3 = rt1 - Vector3(0.0, skirt_drop, 0.0)
				push_quad(road_buf, rt1, rt0, rb0, rb1, ra, wall_tint, uv2_wall,
					Vector4(sb, rt1.y, float(ZONE_NATURAL), 1.0), Vector4(sa, rt0.y, float(ZONE_NATURAL), 1.0),
					Vector4(sa, rb0.y, float(ZONE_NATURAL), 1.0), Vector4(sb, rb1.y, float(ZONE_NATURAL), 1.0))
				if st % 2 == 0:
					var p_mid: Vector3 = pa.lerp(pb, 0.5)
					var r_mid: Vector3 = ra.lerp(rb, 0.5).normalized()
					var f_mid: Vector3 = (pb - pa).normalized()
					for side_p: float in [-1.0, 1.0]:
						var pc: Vector3 = p_mid + r_mid * (side_p * (half_total + 0.35))
						push_beveled_box(road_buf, pc, f_mid, r_mid * side_p, 1.7, 1.1,
							-skirt_drop, 0.95 if kind in ["grand_stair_spine", "bridge_span", "keep_causeway"] else 0.15,
							v_pier_pri, v_pier_sec, ZONE_NATURAL, v_pier_col, 0.0, 0.08)

		# ------------------------------------------------------------------
		# 2. Plan Tactile Crossings & Kerb-Cut Openings Along This Segment
		# ------------------------------------------------------------------
		var crossing_local_s: Array[float] = []
		if not is_stair_run and seg_slope <= 0.08 and seg_horiz_len >= 14.0:
			# Place crossings near corridor starts/ends and at ~34m rhythmic intervals
			var c_start: float = minf(16.0, seg_horiz_len * 0.25)
			if seg_i == 0 and seg_horiz_len >= 24.0:
				c_start = 15.0
			var cs_pos: float = c_start
			while cs_pos <= seg_horiz_len - 7.0:
				var pt_c: Vector3 = p_start.lerp(p_end, cs_pos / seg_horiz_len)
				if not point_in_any_plaza(pt_c, clearance_idx, 1.8) and not point_in_other_road_carriageway(pt_c, rid, clearance_idx, 1.8) and not point_inside_building_xz(pt_c, clearance_idx, 1.2):
					crossing_local_s.append(cs_pos)
				cs_pos += 36.0
			if crossing_local_s.is_empty() and seg_horiz_len >= 14.0:
				var mid_s: float = seg_horiz_len * 0.5
				var pt_m: Vector3 = p_start.lerp(p_end, 0.5)
				if not point_in_any_plaza(pt_m, clearance_idx, 1.5) and not point_in_other_road_carriageway(pt_m, rid, clearance_idx, 1.5) and not point_inside_building_xz(pt_m, clearance_idx, 1.0):
					crossing_local_s.append(mid_s)

		for cs_s: float in crossing_local_s:
			var t_c: float = cs_s / seg_horiz_len
			var pt_c: Vector3 = p_start.lerp(p_end, t_c)
			_emit_tactile_crossing(relief_buf, pt_c, dir_f_seg, dir_r_seg, hw, g_out, k_out, sw, grade_id, metrics)

		# ------------------------------------------------------------------
		# 3. Segmented 3D Beveled Granite Curbstones (1.2m blocks + joints)
		# ------------------------------------------------------------------
		if kw > 0.01 and not is_stair_run:
			var block_pitch: float = 1.20
			var block_len: float = 1.155 # 4.5cm physical carved joint notch between blocks!
			var block_cnt: int = int(floor(seg_horiz_len / block_pitch))
			var curb_center_d: float = g_out + kw * 0.5
			for bi: int in range(block_cnt):
				var loc_s: float = (float(bi) + 0.5) * block_pitch
				if loc_s < 0.7 or loc_s > seg_horiz_len - 0.7:
					continue
				var near_crossing: bool = false
				for cs_s: float in crossing_local_s:
					if absf(loc_s - cs_s) <= 1.22:
						near_crossing = true
						break
				if near_crossing:
					continue
				var t_b: float = loc_s / seg_horiz_len
				var p_b: Vector3 = p_start.lerp(p_end, t_b)
				for side_i: int in [-1, 1]:
					var side_f: float = float(side_i)
					var cb_pos: Vector3 = p_b + dir_r_seg * (side_f * curb_center_d)
					if point_in_any_plaza(cb_pos, clearance_idx, 0.25):
						continue
					if point_in_other_road_carriageway(cb_pos, rid, clearance_idx, 0.25):
						continue
					if point_inside_building_xz(cb_pos, clearance_idx, 0.15):
						continue
					var j_val: float = (hash_f01(rid_hash + seg_i * 97 + side_i * 13, bi) - 0.5) * 2.0 * CURB_JITTER_M
					var shade: float = 0.94 + (hash_f01(rid_hash + bi * 31, side_i + 7) - 0.5) * 0.14
					var c_tint := Color(shade * 1.02, shade * 1.00, shade * 0.96, 0.10)
					push_beveled_box(
						relief_buf, cb_pos, dir_f_seg, dir_r_seg,
						block_len, kw + 0.02,
						GUTTER_INVERT_Y_M, CURB_TOP_Y_M + j_val,
						kw_layer, sw_layer, ZONE_CURB, c_tint, grade_id, 0.036, 0.08
					)
					metrics["curb_block_count"] = int(metrics["curb_block_count"]) + 1

		# ------------------------------------------------------------------
		# 4. Physical 3D Cast-Iron Storm-Drain Grates along BOTH Gutters (~12m)
		# ------------------------------------------------------------------
		if gw >= 0.25 and not is_stair_run:
			var grate_pitch: float = 11.5
			var grate_d: float = hw + gw * 0.54
			var grate_wid: float = clampf(gw * 0.94, 0.30, 0.54)
			for side_i: int in [-1, 1]:
				var side_f: float = float(side_i)
				var g_s: float = 7.0 if side_i < 0 else 11.0
				while g_s < seg_horiz_len - 4.0:
					var skip_g: bool = false
					for cs_s: float in crossing_local_s:
						if absf(g_s - cs_s) <= 2.2:
							skip_g = true
							break
					if not skip_g:
						var gp: Vector3 = p_start.lerp(p_end, g_s / seg_horiz_len) + dir_r_seg * (side_f * grate_d)
						gp.y += GUTTER_INVERT_Y_M
						if not point_in_any_plaza(gp, clearance_idx, 0.6) and not point_in_other_road_carriageway(gp, rid, clearance_idx, 0.4) and not point_inside_building_xz(gp, clearance_idx, 0.3):
							_emit_storm_drain_grate(relief_buf, gp, dir_f_seg, dir_r_seg, 1.12, grate_wid, grade_id)
							metrics["storm_grate_count"] = int(metrics["storm_grate_count"]) + 1
					g_s += grate_pitch

		# ------------------------------------------------------------------
		# 5. Raised Iron-Rimmed Manholes, Proud Cobble Repair Patches & Culverts
		# ------------------------------------------------------------------
		if not is_stair_run and seg_slope <= 0.09 and seg_horiz_len >= 12.0:
			# Utility Vault Manhole Covers every ~21m (placed clearly ahead of street crossings)
			var mh_s: float = 22.5 if seg_horiz_len >= 30.0 else 10.5
			var mh_idx: int = 0
			while mh_s < seg_horiz_len - 5.5:
				var skip_m: bool = false
				for cs_s: float in crossing_local_s:
					if absf(mh_s - cs_s) <= 3.0:
						skip_m = true
						break
				if not skip_m:
					var side_m: float = -1.0 if (mh_idx % 2 == 0) else 1.0
					var d_m: float = side_m * (hw * 0.24)
					var mp_pos: Vector3 = p_start.lerp(p_end, mh_s / seg_horiz_len) + dir_r_seg * d_m
					mp_pos.y += sample_carriageway_y_offset(absf(d_m), hw)
					if not point_in_any_plaza(mp_pos, clearance_idx, 0.9) and not point_inside_building_xz(mp_pos, clearance_idx, 0.5):
						_emit_utility_manhole(relief_buf, mp_pos, dir_f_seg, dir_r_seg, grade_id)
						metrics["manhole_count"] = int(metrics["manhole_count"]) + 1
				mh_s += 21.0
				mh_idx += 1

			# Proud Cobble / Flagstone Repair Slabs every ~17m
			var rp_s: float = 7.2
			var rp_idx: int = 0
			while rp_s < seg_horiz_len - 5.0:
				var skip_rp: bool = false
				for cs_s: float in crossing_local_s:
					if absf(rp_s - cs_s) <= 2.8:
						skip_rp = true
						break
				if not skip_rp:
					var side_rp: float = 1.0 if (rp_idx % 2 == 0) else -1.0
					var d_rp: float = side_rp * (hw * 0.62)
					var rp_pos: Vector3 = p_start.lerp(p_end, rp_s / seg_horiz_len) + dir_r_seg * d_rp
					rp_pos.y += sample_carriageway_y_offset(absf(d_rp), hw)
					if not point_in_any_plaza(rp_pos, clearance_idx, 0.9) and not point_inside_building_xz(rp_pos, clearance_idx, 0.5):
						_emit_cobble_repair_patch(relief_buf, rp_pos, dir_f_seg, dir_r_seg, grade_id, rid_hash + seg_i * 53 + rp_idx)
						metrics["repair_patch_count"] = int(metrics["repair_patch_count"]) + 1
				rp_s += 17.5
				rp_idx += 1

			# Transverse stone gutter culvert every ~46m on approaches & commercial streets
			if seg_horiz_len >= 34.0 and kind in ["commercial_street", "rampart_approach", "quay_promenade", "plaza_connector"]:
				var cv_s: float = 28.0
				while cv_s < seg_horiz_len - 10.0:
					var skip_cv: bool = false
					for cs_s: float in crossing_local_s:
						if absf(cv_s - cs_s) <= 4.0:
							skip_cv = true
							break
					if not skip_cv:
						var cv_p: Vector3 = p_start.lerp(p_end, cv_s / seg_horiz_len)
						if not point_in_any_plaza(cv_p, clearance_idx, 1.5) and not point_inside_building_xz(cv_p, clearance_idx, 0.8):
							_emit_transverse_culvert(relief_buf, cv_p, dir_f_seg, dir_r_seg, hw, grade_id)
							metrics["culvert_count"] = int(metrics["culvert_count"]) + 1
					cv_s += 46.0

		# ------------------------------------------------------------------
		# 6. Street-Side Micro-Obstacles: Curb Bollards, Rails, Wheel-Stops & Sawhorses
		# ------------------------------------------------------------------
		if not is_stair_run and seg_slope <= 0.08:
			# A. Crossing sentinel bollards & rhythmic curb bollards + wrought-iron curb rails
			var bollard_d: float = k_out + 0.18
			var candidate_bollard_s: Array[float] = []
			for cs_s: float in crossing_local_s:
				candidate_bollard_s.append(cs_s - 2.2)
				candidate_bollard_s.append(cs_s - 4.4)
				candidate_bollard_s.append(cs_s + 2.2)
				candidate_bollard_s.append(cs_s + 4.4)
			var rhythm_s: float = 9.0
			while rhythm_s < seg_horiz_len - 5.0:
				var dup: bool = false
				for ex_s: float in candidate_bollard_s:
					if absf(ex_s - rhythm_s) < 3.5:
						dup = true
						break
				if not dup:
					candidate_bollard_s.append(rhythm_s)
				rhythm_s += 16.0
			candidate_bollard_s.sort()

			for bs_s: float in candidate_bollard_s:
				if bs_s < 1.5 or bs_s > seg_horiz_len - 1.5:
					continue
				var t_bs: float = bs_s / seg_horiz_len
				var p_bs: Vector3 = p_start.lerp(p_end, t_bs)
				for side_i: int in [-1, 1]:
					var side_f: float = float(side_i)
					var bp: Vector3 = p_bs + dir_r_seg * (side_f * bollard_d)
					bp.y += SIDEWALK_CURB_Y_M
					if not can_place_obstacle(bp, 0.22, clearance_idx, rid, 2.0, 1.5, 3.2, false):
						continue
					_emit_curb_bollard(relief_buf, bp, grade_id)
					metrics["bollard_count"] = int(metrics["bollard_count"]) + 1
					# Pair adjacent bollards (2.0..2.7m apart, NOT spanning across a crossing!) with wrought-iron curb rail
					if bool(has_prev_bollard[side_i]):
						var prev_p: Vector3 = prev_bollard_by_side[side_i] as Vector3
						var d_pair: float = prev_p.distance_to(bp)
						if d_pair >= 1.85 and d_pair <= 2.65:
							var mid_p: Vector3 = prev_p.lerp(bp, 0.5)
							var spans_crossing: bool = false
							for cs_s: float in crossing_local_s:
								var pc: Vector3 = p_start.lerp(p_end, cs_s / seg_horiz_len)
								if absf((mid_p - pc).dot(dir_f_seg)) < 1.8:
									spans_crossing = true
									break
							if not spans_crossing:
								_emit_curb_rail(relief_buf, prev_p, bp, grade_id)
								metrics["curb_rail_count"] = int(metrics["curb_rail_count"]) + 1
					prev_bollard_by_side[side_i] = bp
					has_prev_bollard[side_i] = true

			# B. Carved granite wheel-stop bumper stones along curb verges (~22m spacing)
			if sw >= 1.2:
				var ws_s: float = 12.5
				var ws_idx: int = 0
				while ws_s < seg_horiz_len - 7.0:
					var skip_ws: bool = false
					for cs_s: float in crossing_local_s:
						if absf(ws_s - cs_s) <= 4.2:
							skip_ws = true
							break
					if not skip_ws:
						var side_ws: float = -1.0 if (ws_idx % 2 == 0) else 1.0
						var wp: Vector3 = p_start.lerp(p_end, ws_s / seg_horiz_len) + dir_r_seg * (side_ws * (k_out + 0.24))
						wp.y += SIDEWALK_CURB_Y_M
						if can_place_obstacle(wp, 0.65, clearance_idx, rid, 2.0, 1.5, 3.0, false):
							_emit_wheel_stop(relief_buf, wp, dir_f_seg, dir_r_seg, grade_id)
							metrics["wheel_stop_count"] = int(metrics["wheel_stop_count"]) + 1
					ws_s += 22.0
					ws_idx += 1

			# C. Timber A-Frame Sawhorse Roadwork Barricades (1-2 per major street, outer shoulder only!)
			if placed_barriers_on_road < max_barriers_on_road and hw >= 3.1 and seg_horiz_len >= 30.0:
				var bar_anchors: Array[float] = [28.0, 58.0, seg_horiz_len * 0.45, seg_horiz_len * 0.72]
				for bci: int in range(bar_anchors.size()):
					if placed_barriers_on_road >= max_barriers_on_road:
						break
					var placed_this: bool = false
					for nudge_s: float in [0.0, 3.0, -3.0, 6.0, -6.0]:
						if placed_this:
							break
						var bs_c: float = bar_anchors[bci] + nudge_s
						if bs_c < 9.0 or bs_c > seg_horiz_len - 9.0:
							continue
						var near_x: bool = false
						for cs_s: float in crossing_local_s:
							if absf(bs_c - cs_s) <= 4.2:
								near_x = true
								break
						if near_x:
							continue
						var base_side: float = 1.0 if ((placed_barriers_on_road + bci) % 2 == 0) else -1.0
						for side_b: float in [base_side, -base_side]:
							# Seated cleanly along the outer carriageway verge, keeping >= 5.2m central lane open!
							var d_b: float = side_b * (hw - 0.65)
							var bp_w: Vector3 = p_start.lerp(p_end, bs_c / seg_horiz_len) + dir_r_seg * d_b
							bp_w.y += sample_carriageway_y_offset(absf(d_b), hw)
							if not can_place_obstacle(bp_w, 0.85, clearance_idx, rid, 2.0, 1.4, 4.5, false):
								continue
							var yaw_ang: float = side_b * deg_to_rad(18.0)
							var dir_long: Vector3 = (dir_f_seg * cos(yaw_ang) - dir_r_seg * sin(yaw_ang)).normalized()
							var dir_cross: Vector3 = Vector3(-dir_long.z, 0.0, dir_long.x).normalized()
							_emit_sawhorse_barrier(relief_buf, bp_w, dir_long, dir_cross, grade_id)
							metrics["barrier_count"] = int(metrics["barrier_count"]) + 1
							placed_barriers_on_road += 1
							placed_this = true
							break

		road_segments += 1

	metrics["relief_triangles"] = relief_buf.idx.size() / 3
	return {
		"road_buffer": road_buf,
		"relief_buffer": relief_buf,
		"road_segments": road_segments,
		"metrics": metrics,
	}


# ============================================================================
# Stepped 3D Plaza Micro-Relief Builder (Shared by Masterplan & V5PlazaRuntime!)
# ============================================================================

static func _angle_near_any(th: float, targets: Array[float], half_arc_rad: float) -> bool:
	for tgt: float in targets:
		var d: float = absf(wrapf(th - tgt, -PI, PI))
		if d <= half_arc_rad:
			return true
	return false


static func _point_near_obstacles(pt_xz: Vector2, pad_r: float, obstacles: Array[Dictionary]) -> bool:
	for ob: Dictionary in obstacles:
		var op: Vector2 = ob["xz"] as Vector2
		if pt_xz.distance_to(op) < float(ob["r"]) + pad_r:
			return true
	return false


## Builds complete true 3D stepped plaza micro-relief:
##   1. Stepped Plaza Rim Curb (+0.135m segmented beveled granite ring with walkable road-aligned entry breaks)
##   2. Recessed Ring Drainage Gutter (0.055m trough) + 8-12 Radial Cast-Iron Storm-Drain Grates (Layer 11)
##   3. Proud Radial Stone Rib Dividers (+0.032m beveled masonry bands)
##   4. Raised 2-Step Central Dais Curb (+0.125m / +0.245m) cleanly hugging the monument plinth
##   5. Perimeter Stone Curb Bollards (0.70m tall) flanking entry breaks and plaza rim corners
static func build_plaza_relief_buffer(
	center: Vector3,
	r_out: float,
	monument_clear_r: float,
	entry_angles: Array[float],
	obstacles_xz: Array[Dictionary],
	recessed_gutter_mode: String = "carved_below",
	reserved_ring: Dictionary = {}
) -> Dictionary:
	var buf := V2ReliefBuffer.new()
	var metrics: Dictionary = empty_metrics()
	metrics["curb_height_m"] = PLAZA_RIM_CURB_HEIGHT_M
	metrics["gutter_depth_m"] = PLAZA_GUTTER_DEPTH_M

	var grade_id: float = 0.0
	var cx: float = center.x
	var cy: float = center.y
	var cz: float = center.z

	var has_reserved: bool = not reserved_ring.is_empty()
	var res_in: float = float(reserved_ring.get("inner_r", 2.0))
	var res_out: float = float(reserved_ring.get("outer_r", 4.4))

	# ------------------------------------------------------------------------
	# 1. Raised 2-Step Central Dais Curb (+0.125m / +0.245m) hugging monument plinth
	# ------------------------------------------------------------------------
	var r_dais_in: float = clampf(monument_clear_r, 0.92, 1.32)
	var r_step2_out: float = minf(r_dais_in + 0.36, 1.66)
	var r_step1_out: float = minf(r_step2_out + 0.36, 1.98)
	var dais_segs: int = 16
	var step2_tint := Color(1.04, 1.01, 0.96, 0.10)
	var step1_tint := Color(0.95, 0.93, 0.89, 0.12)
	var uv2_dais := Vector2(float(KIT_CURB_DRESSED_STONE), float(KIT_ASHLAR_CEREMONIAL))

	for i: int in range(dais_segs):
		var th0: float = float(i) * TAU / float(dais_segs)
		var th1: float = float(i + 1) * TAU / float(dais_segs)
		var th_m: float = 0.5 * (th0 + th1)
		var rad_dir := Vector3(cos(th_m), 0.0, sin(th_m))
		var tan_dir := Vector3(-rad_dir.z, 0.0, rad_dir.x)

		# Step 2 (upper dais coping +0.245m)
		var arc_len2: float = (r_dais_in + r_step2_out) * 0.5 * (TAU / float(dais_segs)) * 0.97
		var p2_c: Vector3 = center + rad_dir * ((r_dais_in + r_step2_out) * 0.5)
		push_beveled_box(buf, p2_c, tan_dir, rad_dir, arc_len2, r_step2_out - r_dais_in,
			-0.02, PLAZA_DAIS_STEP2_Y_M, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, step2_tint, grade_id, 0.028)

		# Step 1 (lower dais step +0.125m)
		var arc_len1: float = (r_step2_out + r_step1_out) * 0.5 * (TAU / float(dais_segs)) * 0.98
		var p1_c: Vector3 = center + rad_dir * ((r_step2_out + r_step1_out) * 0.5)
		push_beveled_box(buf, p1_c, tan_dir, rad_dir, arc_len1, r_step1_out - r_step2_out + 0.04,
			-0.02, PLAZA_DAIS_STEP1_Y_M, KIT_ASHLAR_CEREMONIAL, KIT_CURB_DRESSED_STONE, ZONE_CURB, step1_tint, grade_id, 0.024)

	# Suppress unused warning on uv2_dais
	if uv2_dais.x < 0.0:
		pass
	metrics["plaza_dais_count"] = 1

	# ------------------------------------------------------------------------
	# 2. Recessed Ring Drainage Gutter (0.055m deep) + Radial Cast-Iron Grates
	# ------------------------------------------------------------------------
	var g_in: float = PLAZA_GUTTER_IN_R_M
	var g_out: float = PLAZA_GUTTER_OUT_R_M
	if has_reserved:
		g_in = maxf(g_in, res_out + 0.04)
		g_out = g_in + 0.44
	if r_out >= g_out + 2.0:
		var g_segs: int = 48
		var y_gut_floor: float = -PLAZA_GUTTER_DEPTH_M if recessed_gutter_mode == "carved_below" else 0.015
		var y_gut_lip: float = 0.015 if recessed_gutter_mode == "carved_below" else (0.015 + PLAZA_GUTTER_DEPTH_M)
		var gut_floor_col := Color(0.56, 0.56, 0.59, 0.22)
		var gut_wall_col := Color(0.76, 0.75, 0.72, 0.18)
		var uv2_gut := Vector2(float(KIT_GUTTER_CHANNEL_STONE), float(KIT_CURB_DRESSED_STONE))
		var z_gut: float = float(ZONE_GUTTER)

		for i: int in range(g_segs):
			var th0: float = float(i) * TAU / float(g_segs)
			var th1: float = float(i + 1) * TAU / float(g_segs)
			var c0: float = cos(th0)
			var s0: float = sin(th0)
			var c1: float = cos(th1)
			var s1: float = sin(th1)
			var arc0: float = th0 * g_in
			var arc1: float = th1 * g_in
			var mid_r := Vector3(cos(0.5 * (th0 + th1)), 0.0, sin(0.5 * (th0 + th1)))

			# Recessed gutter floor
			var f00 := Vector3(cx + c0 * g_in, cy + y_gut_floor, cz + s0 * g_in)
			var f10 := Vector3(cx + c1 * g_in, cy + y_gut_floor, cz + s1 * g_in)
			var f11 := Vector3(cx + c1 * g_out, cy + y_gut_floor, cz + s1 * g_out)
			var f01 := Vector3(cx + c0 * g_out, cy + y_gut_floor, cz + s0 * g_out)
			push_quad(buf, f00, f10, f11, f01, Vector3.UP, gut_floor_col, uv2_gut,
				Vector4(arc0, g_in, z_gut, grade_id), Vector4(arc1, g_in, z_gut, grade_id),
				Vector4(arc1, g_out, z_gut, grade_id), Vector4(arc0, g_out, z_gut, grade_id), 0.45)

			# Inner vertical gutter wall
			var t00 := Vector3(cx + c0 * g_in, cy + y_gut_lip, cz + s0 * g_in)
			var t10 := Vector3(cx + c1 * g_in, cy + y_gut_lip, cz + s1 * g_in)
			push_quad(buf, t00, t10, f10, f00, mid_r, gut_wall_col, uv2_gut,
				Vector4(arc0, y_gut_lip, z_gut, grade_id), Vector4(arc1, y_gut_lip, z_gut, grade_id),
				Vector4(arc1, y_gut_floor, z_gut, grade_id), Vector4(arc0, y_gut_floor, z_gut, grade_id), 0.30)

			# Outer vertical gutter wall
			var t01 := Vector3(cx + c0 * g_out, cy + y_gut_lip, cz + s0 * g_out)
			var t11 := Vector3(cx + c1 * g_out, cy + y_gut_lip, cz + s1 * g_out)
			push_quad(buf, t11, t01, f01, f11, -mid_r, gut_wall_col, uv2_gut,
				Vector4(arc1, y_gut_lip, z_gut, grade_id), Vector4(arc0, y_gut_lip, z_gut, grade_id),
				Vector4(arc0, y_gut_floor, z_gut, grade_id), Vector4(arc1, y_gut_floor, z_gut, grade_id), 0.30)

			# In curbed_above mode, add narrow beveled stone gutter cheek copings flanking the channel
			if recessed_gutter_mode != "carved_below":
				var tan_dir := Vector3(-mid_r.z, 0.0, mid_r.x)
				var al_in: float = g_in * (TAU / float(g_segs)) * 1.01
				var al_out: float = g_out * (TAU / float(g_segs)) * 1.01
				push_beveled_box(buf, center + mid_r * (g_in - 0.08), tan_dir, mid_r, al_in, 0.16,
					0.004, y_gut_lip, KIT_CURB_DRESSED_STONE, KIT_GUTTER_CHANNEL_STONE, ZONE_CURB, gut_wall_col, grade_id, 0.014)
				push_beveled_box(buf, center + mid_r * (g_out + 0.08), tan_dir, mid_r, al_out, 0.16,
					0.004, y_gut_lip, KIT_CURB_DRESSED_STONE, KIT_GUTTER_CHANNEL_STONE, ZONE_CURB, gut_wall_col, grade_id, 0.014)

		# 8-12 Physical 3D Radial Cast-Iron Storm-Drain Grates seated inside the ring gutter!
		var grate_cnt: int = 12 if r_out >= 14.0 else 8
		var g_mid_r: float = (g_in + g_out) * 0.5
		for gi: int in range(grate_cnt):
			var th: float = (float(gi) + 0.5) * TAU / float(grate_cnt)
			var rad_d := Vector3(cos(th), 0.0, sin(th))
			var tan_d := Vector3(-rad_d.z, 0.0, rad_d.x)
			var gp := Vector3(cx + rad_d.x * g_mid_r, cy + y_gut_floor + 0.016, cz + rad_d.z * g_mid_r)
			_emit_storm_drain_grate(buf, gp, tan_d, rad_d, 1.12, (g_out - g_in) * 0.92, grade_id)
			metrics["storm_grate_count"] = int(metrics["storm_grate_count"]) + 1
			metrics["plaza_grate_count"] = int(metrics["plaza_grate_count"]) + 1

	# ------------------------------------------------------------------------
	# 3. Proud Radial Stone Rib Dividers (+0.032m beveled carved masonry bands)
	# ------------------------------------------------------------------------
	var rib_cnt: int = 12 if r_out >= 14.2 else 8
	var rib_tint := Color(1.02, 0.99, 0.94, 0.10)
	var rib_r0: float = g_out + 0.24
	var rib_r1: float = r_out - 0.62
	if rib_r1 > rib_r0 + 1.2:
		var seg_step: float = 1.65
		for ri: int in range(rib_cnt):
			var th: float = float(ri) * TAU / float(rib_cnt)
			var rad_d := Vector3(cos(th), 0.0, sin(th))
			var tan_d := Vector3(-rad_d.z, 0.0, rad_d.x)
			var cur_r: float = rib_r0
			while cur_r + 0.9 < rib_r1:
				var end_r: float = minf(cur_r + seg_step, rib_r1)
				var mid_r: float = 0.5 * (cur_r + end_r)
				var p_xz := Vector2(cx + rad_d.x * mid_r, cz + rad_d.z * mid_r)
				if not _point_near_obstacles(p_xz, 0.65, obstacles_xz):
					var rp := Vector3(p_xz.x, cy + (0.012 if recessed_gutter_mode != "carved_below" else 0.008), p_xz.y)
					push_beveled_box(buf, rp, rad_d, tan_d, (end_r - cur_r) - 0.05, 0.28,
						-0.02, PLAZA_RADIAL_RIB_HEIGHT_M, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, rib_tint, grade_id, 0.022)
					metrics["plaza_radial_rib_count"] = int(metrics["plaza_radial_rib_count"]) + 1
					metrics["tactile_rib_count"] = int(metrics["tactile_rib_count"]) + 1
				cur_r += seg_step + 0.04

	# ------------------------------------------------------------------------
	# 4. Stepped Plaza Rim Curb (+0.135m segmented granite ring) + Entry Breaks
	# ------------------------------------------------------------------------
	var rim_r_in: float = r_out - 0.44
	var rim_r_mid: float = r_out - 0.22
	var circum: float = TAU * rim_r_mid
	var rim_blocks: int = clampi(int(round(circum / 1.22)), 24, 96)
	var block_arc: float = (circum / float(rim_blocks)) - 0.04
	var entry_half_arc: float = clampf(1.90 / maxf(rim_r_mid, 6.0), 0.11, 0.26)
	var rim_angles: Array[float] = entry_angles.duplicate()
	if rim_angles.is_empty():
		rim_angles = [0.0, PI * 0.5, PI, -PI * 0.5]

	var prev_was_open: bool = false
	var bollard_angles: Array[float] = []

	for bi: int in range(rim_blocks):
		var th: float = (float(bi) + 0.5) * TAU / float(rim_blocks)
		var is_entry: bool = _angle_near_any(th, rim_angles, entry_half_arc)
		var rad_d := Vector3(cos(th), 0.0, sin(th))
		var tan_d := Vector3(-rad_d.z, 0.0, rad_d.x)
		var p_xz := Vector2(cx + rad_d.x * rim_r_mid, cz + rad_d.z * rim_r_mid)
		var blocked: bool = _point_near_obstacles(p_xz, 0.85, obstacles_xz)
		var is_open: bool = is_entry or blocked

		if is_open:
			if not prev_was_open and bi > 0:
				bollard_angles.append((float(bi - 1) + 0.5) * TAU / float(rim_blocks))
			prev_was_open = true
			continue

		if prev_was_open:
			bollard_angles.append(th)
		prev_was_open = false

		var jitter: float = (hash_f01(int(cx * 10.0) + int(cz * 10.0), bi) - 0.5) * 0.012
		var shade: float = 0.94 + (hash_f01(bi * 19 + 7, int(r_out * 10.0)) - 0.5) * 0.12
		var rim_tint := Color(shade * 1.02, shade * 1.00, shade * 0.96, 0.10)
		var bp := Vector3(p_xz.x, cy + 0.008, p_xz.y)
		push_beveled_box(buf, bp, tan_d, rad_d, block_arc, 0.44,
			-0.04, PLAZA_RIM_CURB_HEIGHT_M + jitter,
			KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, rim_tint, grade_id, 0.036, 0.06)
		metrics["plaza_rim_block_count"] = int(metrics["plaza_rim_block_count"]) + 1
		metrics["curb_block_count"] = int(metrics["curb_block_count"]) + 1

		# Add rhythmic mid-arc sentinel bollards every ~7 blocks
		if bi % 7 == 3:
			bollard_angles.append(th)

	# ------------------------------------------------------------------------
	# 5. Perimeter Stone Curb Bollards ringing entry corners & plaza rim
	# ------------------------------------------------------------------------
	var placed_bollards: Array[Vector2] = []
	for th_b: float in bollard_angles:
		var rad_d := Vector3(cos(th_b), 0.0, sin(th_b))
		var b_xz := Vector2(cx + rad_d.x * (rim_r_in - 0.22), cz + rad_d.z * (rim_r_in - 0.22))
		if has_reserved:
			var dist_c: float = b_xz.distance_to(Vector2(cx, cz))
			if dist_c + 0.25 > res_in and dist_c - 0.25 < res_out:
				continue
		if _point_near_obstacles(b_xz, 0.95, obstacles_xz):
			continue
		var too_close: bool = false
		for pb: Vector2 in placed_bollards:
			if pb.distance_to(b_xz) < 2.2:
				too_close = true
				break
		if too_close:
			continue
		placed_bollards.append(b_xz)
		_emit_curb_bollard(buf, Vector3(b_xz.x, cy + 0.008, b_xz.y), grade_id)
		metrics["bollard_count"] = int(metrics["bollard_count"]) + 1
		metrics["plaza_bollard_count"] = int(metrics["plaza_bollard_count"]) + 1

	metrics["relief_triangles"] = buf.idx.size() / 3
	return {
		"buffer": buf,
		"metrics": metrics,
	}
