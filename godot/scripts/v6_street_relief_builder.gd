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
const ZONE_TRAIL: int = 10
const ZONE_SHOULDER: int = 11
const ZONE_CROSSING: int = 12
const ZONE_STAIRS: int = 13
const ZONE_BRIDGE: int = 14

# Locked 1:1 with data/asset_standards/surface_binding.v2.json (`0..=23`)
const KIT_NATURAL_MEADOW: int = 0
const KIT_SOIL: int = 1
const KIT_NATURAL_SCREE: int = 2
const KIT_NATURAL_ROCK: int = 3
const KIT_ASHLAR_CEREMONIAL: int = 6
const KIT_COBBLE_COMMERCIAL: int = 7
const KIT_COBBLE_POST_ROAD: int = 9
const KIT_GUTTER_CHANNEL_STONE: int = 10
const KIT_GUTTER_IRON_GRATE: int = 11
const KIT_CURB_DRESSED_STONE: int = 12
const KIT_SIDEWALK_FLAGSTONE: int = 13
const KIT_FRONTAGE_APRON_TILE: int = 14
const KIT_PLAZA_MOSAIC_ASHLAR: int = 15
const KIT_QUAY_HARBOR_SLAB: int = 16
const KIT_CROSSING_SETT: int = 17
const KIT_STAIR_TREAD_STONE: int = 18
const KIT_RUTTED_EARTH_TRACK: int = 20
const KIT_GRAVEL_SHOULDER: int = 21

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
const PLAZA_CLIP_RIM_PAD_M: float = 0.015
const PLAZA_THROAT_BLEND_M: float = 2.60
const PLAZA_THROAT_FLARE_M: float = 1.65
const HUMAN_SCALE_CEREMONIAL_CW_MAX_M: float = 6.8
const HUMAN_SCALE_STANDARD_CW_MAX_M: float = 6.2

# Wave 6 Visual Polish #5: Harbour Quays, Timber Fender Pilings, Mooring Bollards & Stair/Bridge Parapets
const QUAY_COPING_HEIGHT_M: float = 0.18
const QUAY_COPING_WIDTH_M: float = 0.62
const QUAY_FENDER_PILING_DEPTH_M: float = 2.80
const QUAY_FENDER_PILING_TOP_M: float = QUAY_COPING_HEIGHT_M + 0.52 # +0.70m above quay deck (+0.52m above coping)
const QUAY_FENDER_PILING_RADIUS_M: float = 0.19 # 0.38m octagonal timber piling
const STAIR_CHEEK_WALL_HEIGHT_M: float = 0.66
const BRIDGE_PARAPET_HEIGHT_M: float = 0.68
const NEWEL_PIER_HEIGHT_M: float = 1.18
const WHEEL_GUARD_PLINTH_HEIGHT_M: float = 0.26

# Live SeedWorldMain curbed-above urban street datum offsets (zero z-fighting over existing street decks)
const LIVE_GUTTER_INVERT_Y_M: float = 0.028
const LIVE_CARRIAGEWAY_SHOULDER_Y_M: float = 0.083 # gutter depth = 0.055m (>= 0.045m)
const LIVE_CARRIAGEWAY_RUT_RIDGE_Y_M: float = 0.098
const LIVE_CARRIAGEWAY_RUT_TROUGH_Y_M: float = 0.080
const LIVE_CARRIAGEWAY_INNER_FLANK_Y_M: float = 0.124
const LIVE_CARRIAGEWAY_CROWN_Y_M: float = 0.138 # crown height = 0.055m (>= 0.035m)
const LIVE_CURB_TOP_Y_M: float = 0.186 # curb height = 0.158m (>= 0.12m)
const LIVE_SIDEWALK_CURB_Y_M: float = 0.170
const LIVE_SIDEWALK_OUTER_Y_M: float = 0.174
const LIVE_DECK_SKIRT_DROP_M: float = -0.14

# Wilderness post-road physical 3D micro-relief dimensions (meters, relative to exact terrain y)
const ROAD_CORRIDOR_BUFFER_M: float = 2.5
const POSTROAD_BRIDGE_ABUTMENT_PAD_M: float = 2.2
const POSTROAD_MILESTONE_HEIGHT_M: float = 0.92
const POSTROAD_MILESTONE_SPACING_M: float = 42.0
const POSTROAD_MILESTONE_PHASE_M: float = 0.0
const POSTROAD_CULVERT_SPACING_M: float = 40.0
const POSTROAD_CULVERT_PHASE_M: float = 7.0
const POSTROAD_GUARDPOST_HEIGHT_M: float = 0.82
const POSTROAD_CAPITAL_MARGIN_M: float = 25.0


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
		"quay_coping_count": 0,
		"fender_piling_count": 0,
		"rub_rail_count": 0,
		"mooring_bollard_count": 0,
		"boat_landing_recess_count": 0,
		"stair_cheek_wall_count": 0,
		"newel_pier_count": 0,
		"parapet_capstone_count": 0,
		"scupper_notch_count": 0,
		"wheel_guard_plinth_count": 0,
		"plaza_clipped_quads": 0,
		"plaza_throat_fillets": 0,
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
		"quay_coping_count",
		"fender_piling_count",
		"rub_rail_count",
		"mooring_bollard_count",
		"boat_landing_recess_count",
		"stair_cheek_wall_count",
		"newel_pier_count",
		"parapet_capstone_count",
		"scupper_notch_count",
		"wheel_guard_plinth_count",
		"plaza_clipped_quads",
		"plaza_throat_fillets",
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
	if buf == null or buf.pos.is_empty() or buf.idx.size() < 3 or (buf.idx.size() % 3) != 0:
		return mesh
	var vcount: int = buf.pos.size()
	var custom_expected: int = vcount * 4
	if (
		buf.nrm.size() != vcount
		or buf.col.size() != vcount
		or buf.uv.size() != vcount
		or buf.uv2.size() != vcount
		or buf.c0.size() != custom_expected
		or buf.c1.size() != custom_expected
		or buf.c2.size() != custom_expected
	):
		push_warning(
			"V6StreetReliefBuilder.commit_mesh: attribute length mismatch (pos=%d nrm=%d col=%d uv=%d uv2=%d c0=%d c1=%d c2=%d idx=%d); returning empty ArrayMesh"
			% [vcount, buf.nrm.size(), buf.col.size(), buf.uv.size(), buf.uv2.size(), buf.c0.size(), buf.c1.size(), buf.c2.size(), buf.idx.size()]
		)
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
			"role": str(b.get("role", "")),
			"asset_id": str(b.get("assetId", "")),
			"pos": Vector3(float(p[0]), float(p[1]), float(p[2])),
			"hx": hx,
			"hz": hz,
			"hy": float(fp[2]) if fp.size() >= 3 else 4.0,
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
		var hs: Dictionary = resolve_human_scale_cross_section(r, cs)
		var hw: float = float(hs["hw"])
		var gw: float = float(hs["gw"])
		var kw: float = float(hs["kw"])
		var r_kind: String = str(r.get("kind", "commercial_street"))
		var pts: Array = r.get("centerlineXYZ", []) as Array
		for i: int in range(pts.size() - 1):
			var pa: Array = pts[i] as Array
			var pb: Array = pts[i + 1] as Array
			var va := Vector3(float(pa[0]), float(pa[1]), float(pa[2]))
			var vb := Vector3(float(pb[0]), float(pb[1]), float(pb[2]))
			var seg_h_len: float = maxf(Vector2(vb.x - va.x, vb.z - va.z).length(), 0.1)
			var seg_grade: float = absf(vb.y - va.y) / seg_h_len
			road_segs.append({
				"road_id": rid,
				"kind": r_kind,
				"a": va,
				"b": vb,
				"hw": hw,
				"g_out": float(hs["g_out"]),
				"k_out": float(hs["k_out"]),
				"s_out": float(hs["s_out"]),
				"f_out": float(hs["f_out"]),
				"sloped": absf(vb.y - va.y) > 0.25,
				"grade": seg_grade,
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


static func point_inside_blocking_structure_xz(
	pt: Vector3,
	clearance_idx: Dictionary,
	margin_m: float = 0.35,
	skip_grand_stair_modules: bool = false
) -> bool:
	for b: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var role: String = str(b.get("role", ""))
		if skip_grand_stair_modules and role == "grand_stair_module":
			continue
		var bp: Vector3 = b["pos"] as Vector3
		var y_tol: float = 10.0 if role in ["bridge_span", "monument_gate", "rampart_gatehouse", "overlook_platform"] else 5.5
		if absf(pt.y - bp.y) > y_tol:
			continue
		var eff_m: float = margin_m + (0.65 if role in ["bridge_span", "monument_gate", "rampart_gatehouse", "overlook_platform"] else 0.0)
		if absf(pt.x - bp.x) <= float(b["hx"]) + eff_m and absf(pt.z - bp.z) <= float(b["hz"]) + eff_m:
			return true
	return false


static func point_near_camera_xz(pt: Vector3, clearance_idx: Dictionary, min_cam_margin: float = 2.8) -> bool:
	for cam: Dictionary in (clearance_idx.get("cameras", []) as Array):
		var eye: Vector3 = cam["eye"] as Vector3
		var pave_y: float = float(cam["pave_y"])
		if absf(pt.y - pave_y) > 5.0 and absf(pt.y - eye.y) > 5.0:
			continue
		var rel := Vector2(pt.x - eye.x, pt.z - eye.z)
		if rel.length() < min_cam_margin:
			return true
		var fwd: Vector2 = cam["fwd_xz"] as Vector2
		var along: float = rel.dot(fwd)
		if along > 0.0 and along < 4.5:
			var lateral: float = absf(rel.x * (-fwd.y) + rel.y * fwd.x)
			if lateral < 1.35:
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


static func point_in_stair_or_steep_ramp_xz(
	pt: Vector3,
	clearance_idx: Dictionary,
	pad_m: float = 0.85,
	steep_grade_threshold: float = 0.08
) -> bool:
	var p2 := Vector2(pt.x, pt.z)
	for seg: Dictionary in (clearance_idx.get("road_segs", []) as Array):
		var a: Vector3 = seg["a"] as Vector3
		var b: Vector3 = seg["b"] as Vector3
		var seg_kind: String = str(seg.get("kind", ""))
		var seg_grade: float = float(seg.get("grade", -1.0))
		if seg_grade < 0.0:
			var seg_h: float = maxf(Vector2(b.x - a.x, b.z - a.z).length(), 0.1)
			seg_grade = absf(b.y - a.y) / seg_h
		var is_stair_or_ramp: bool = (
			seg_kind == "grand_stair_spine"
			or seg_grade > steep_grade_threshold
			or (seg_kind == "rampart_approach" and bool(seg.get("sloped", false)))
		)
		if not is_stair_or_ramp:
			continue
		var half_w: float = maxf(float(seg.get("f_out", 0.0)), float(seg.get("s_out", 4.5)))
		var hit: Dictionary = _point_dist_to_seg_xz(p2, Vector2(a.x, a.z), Vector2(b.x, b.z))
		if float(hit["dist"]) <= half_w + pad_m:
			var ry: float = lerpf(a.y, b.y, float(hit["t"]))
			if absf(pt.y - ry) <= 3.2:
				return true

	for b: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var role: String = str(b.get("role", "")).to_lower()
		var aid: String = str(b.get("asset_id", "")).to_lower()
		var bid: String = str(b.get("id", "")).to_lower()
		var is_stair_bld: bool = (
			role in ["grand_stair", "grand_stair_module", "stair"]
			or aid.contains("stair_spine")
			or aid.contains("grand_stair")
			or bid.contains("stair")
		)
		if not is_stair_bld:
			continue
		var bp: Vector3 = b["pos"] as Vector3
		var hy: float = maxf(float(b.get("hy", 6.0)), 6.0)
		if pt.y < bp.y - 1.5 or pt.y > bp.y + hy + 2.5:
			continue
		if absf(pt.x - bp.x) <= float(b["hx"]) + pad_m and absf(pt.z - bp.z) <= float(b["hz"]) + pad_m:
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

	# 6. Grand stair & steep ramp (> 8% grade) footprint exclusion (zero bollards poking through steps!)
	if point_in_stair_or_steep_ramp_xz(pt, clearance_idx, obj_radius + 0.85, 0.08):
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
			if point_in_any_plaza(Vector3(wx, datum_y, wz), clearance_idx, -0.05):
				continue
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
	var iron_rail := Color(0.32, 0.34, 0.39, 0.0)
	push_beam(buf, p_a + Vector3(0.0, 0.56, 0.0), p_b + Vector3(0.0, 0.56, 0.0),
		0.046, 0.044, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rail, grade_id)
	push_beam(buf, p_a + Vector3(0.0, 0.28, 0.0), p_b + Vector3(0.0, 0.28, 0.0),
		0.036, 0.034, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_rail, grade_id)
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
# Wave 6 Visual Polish #5: Harbour Quays, Timber Fender Pilings, Mooring Bollards,
# Recessed Boat Landings, Stepped Grand-Stair Cheek Walls & Bridge Parapets
# ============================================================================

## Emits a single heavy chamfered granite waterside quay coping stone (+0.18m lip)
## with beveled outer drip nose overhanging the quay edge.
static func _emit_quay_coping_stone(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	block_len: float,
	block_wid: float,
	grade_id: float,
	stone_tint: Color,
	seed_h: int
) -> void:
	var j_y: float = (hash_f01(seed_h, 11) - 0.5) * 0.012
	var shade: float = 0.94 + (hash_f01(seed_h, 23) - 0.5) * 0.14
	var c_col := Color(stone_tint.r * shade, stone_tint.g * shade, stone_tint.b * shade, 0.14)
	var base_col := Color(c_col.r * 0.86, c_col.g * 0.86, c_col.b * 0.86, 0.20)
	var top_y: float = QUAY_COPING_HEIGHT_M + j_y

	# Solid lower granite coping bed anchored -0.08m into quay deck
	push_beveled_box(
		buf, center_pos, dir_f, dir_out,
		block_len, block_wid,
		-0.08, top_y - 0.05,
		KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
		base_col, grade_id, 0.018, 0.42
	)
	# Overhanging beveled outer granite drip-edge crown (+0.07m proud toward harbor water)
	push_beveled_box(
		buf, center_pos + dir_out * 0.035, dir_f, dir_out,
		block_len, block_wid + 0.07,
		top_y - 0.055, top_y,
		KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_QUAY,
		c_col, grade_id, 0.036, 0.34
	)


## Emits a vertical weathered oak timber wharf fender piling (0.36m octagonal post)
## driven -2.8m below quay deck with damp/algae lower tidal zone, twin forged-iron
## binding hoops, wall anchor bracket, and iron-banded cap rising +0.38m above coping.
static func _emit_timber_fender_piling(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	grade_id: float,
	seed_h: int
) -> void:
	var var_t: float = 0.92 + (hash_f01(seed_h, 7) - 0.5) * 0.16
	var h_var: float = (hash_f01(seed_h, 19) - 0.5) * 0.05
	var oak_upper := Color(0.58 * var_t, 0.45 * var_t, 0.34 * var_t, 0.18)
	var oak_tidal := Color(0.32 * var_t, 0.39 * var_t, 0.27 * var_t, 0.28)
	var iron_band := Color(0.28, 0.30, 0.34, 0.0)
	var iron_cap := Color(0.38, 0.40, 0.44, 0.0)
	var r_post: float = QUAY_FENDER_PILING_RADIUS_M
	var y_cap_top: float = QUAY_FENDER_PILING_TOP_M + h_var

	# 1. Submerged & tidal green-algae damp lower timber piling (-2.80m to -0.65m)
	push_octagonal_prism(
		buf, base_pos, r_post * 1.08, r_post * 1.02,
		-QUAY_FENDER_PILING_DEPTH_M, -0.65,
		KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
		oak_tidal, grade_id, 0.94, false, 8
	)
	# 2. Upper weathered silver-oak octagonal fender shaft (-0.65m to +0.44m)
	push_octagonal_prism(
		buf, base_pos, r_post * 1.02, r_post,
		-0.65, y_cap_top - 0.12,
		KIT_SOIL, KIT_FRONTAGE_APRON_TILE, ZONE_QUAY,
		oak_upper, grade_id, 0.44, true, 8
	)
	# 3. Twin forged-iron binding hoops around head and deck-line
	push_octagonal_prism(
		buf, base_pos, r_post + 0.018, r_post + 0.018,
		y_cap_top - 0.20, y_cap_top - 0.11,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_band, grade_id, 0.22, true, 8
	)
	push_octagonal_prism(
		buf, base_pos, r_post + 0.016, r_post + 0.016,
		-0.06, 0.03,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_band, grade_id, 0.48, true, 8
	)
	# 4. Chamfered iron-banded dome cap rising +0.38m above coping
	push_octagonal_prism(
		buf, base_pos, r_post * 0.98, r_post * 0.52,
		y_cap_top - 0.11, y_cap_top,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_cap, grade_id, 0.18, true, 8
	)
	# 5. Heavy iron tie-back bracket pinning fender piling into quay masonry
	push_beveled_box(
		buf, base_pos - dir_out * (r_post + 0.08), dir_f, dir_out,
		0.16, 0.24,
		-0.08, 0.06,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_band, grade_id, 0.012, 0.42
	)


## Emits 2 horizontal weathered oak timber rub-rails spanning between two fender pilings.
static func _emit_timber_rub_rails(
	buf: V2ReliefBuffer,
	p_a: Vector3,
	p_b: Vector3,
	dir_out: Vector3,
	grade_id: float
) -> void:
	var oak_hi := Color(0.52, 0.41, 0.31, 0.20)
	var oak_lo := Color(0.34, 0.40, 0.28, 0.26)
	var off_out: Vector3 = dir_out * 0.08
	# Upper splash-zone rub-rail (y = -0.32m)
	push_beam(
		buf,
		p_a + off_out + Vector3(0.0, -0.32, 0.0),
		p_b + off_out + Vector3(0.0, -0.32, 0.0),
		0.085, 0.11,
		KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
		oak_hi, grade_id
	)
	# Lower tidal rub-rail (y = -1.24m)
	push_beam(
		buf,
		p_a + off_out + Vector3(0.0, -1.24, 0.0),
		p_b + off_out + Vector3(0.0, -1.24, 0.0),
		0.085, 0.11,
		KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
		oak_lo, grade_id
	)


## Emits a heavy cast-iron T-head or mushroom harbour mooring bollard on a dressed granite pad.
static func _emit_cast_iron_mooring_bollard(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	grade_id: float,
	is_t_head: bool = true
) -> void:
	var pad_stone := Color(0.90, 0.89, 0.85, 0.14)
	var iron_dark := Color(0.24, 0.26, 0.30, 0.0)
	var iron_body := Color(0.32, 0.34, 0.39, 0.0)
	var iron_hi := Color(0.46, 0.48, 0.53, 0.0)

	# 1. Dressed granite mooring anchor pad (-0.06m..+0.07m)
	push_beveled_box(
		buf, base_pos, dir_f, dir_out,
		0.80, 0.78,
		-0.06, 0.07,
		KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
		pad_stone, grade_id, 0.024, 0.32
	)
	# 2. Bolted flared cast-iron base flange (+0.06m..+0.19m)
	push_octagonal_prism(
		buf, base_pos, 0.285, 0.225,
		0.06, 0.19,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_dark, grade_id, 0.28, true, 8
	)
	# 3. Heavy cast-iron waist barrel (+0.19m..+0.52m)
	push_octagonal_prism(
		buf, base_pos, 0.168, 0.148,
		0.19, 0.52,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_body, grade_id, 0.22, true, 8
	)
	if is_t_head:
		# 4a. Forged cast-iron T-head mooring horn bar & crown boss (+0.50m..+0.74m)
		push_beveled_box(
			buf, base_pos, dir_f, dir_out,
			0.70, 0.25,
			0.49, 0.68,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_hi, grade_id, 0.042, 0.18
		)
		push_octagonal_prism(
			buf, base_pos, 0.155, 0.095,
			0.66, 0.74,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_hi, grade_id, 0.16, true, 8
		)
	else:
		# 4b. Heavy flared mushroom bitt lip & chamfered dome crown (+0.48m..+0.74m)
		push_octagonal_prism(
			buf, base_pos, 0.155, 0.268,
			0.48, 0.62,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_hi, grade_id, 0.20, true, 8
		)
		push_octagonal_prism(
			buf, base_pos, 0.268, 0.155,
			0.62, 0.74,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_hi, grade_id, 0.16, true, 8
		)


## Emits a recessed stone boat-landing stair & iron-ring ladder alcove along a quay edge.
static func _emit_quay_boat_landing_recess(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	grade_id: float,
	stone_tint: Color
) -> void:
	var cheek_col := Color(stone_tint.r * 0.88, stone_tint.g * 0.88, stone_tint.b * 0.86, 0.18)
	var step_col_hi := Color(0.72, 0.74, 0.72, 0.22)
	var step_col_lo := Color(0.42, 0.49, 0.39, 0.28)
	var iron_col := Color(0.30, 0.32, 0.36, 0.0)

	# 1. Flanking stepped granite return cheek piers framing the 3.2m landing opening
	for sf: float in [-1.0, 1.0]:
		var cp: Vector3 = center_pos + dir_f * (sf * 1.72) - dir_out * 0.18
		push_beveled_box(
			buf, cp, dir_f, dir_out,
			0.44, 0.92,
			-2.10, QUAY_COPING_HEIGHT_M + 0.08,
			KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY,
			cheek_col, grade_id, 0.032, 0.56
		)

	# 2. Five descending wet basalt boat-landing steps stepped along the face
	for si: int in range(5):
		var frac: float = float(si) / 4.0
		var sy_top: float = lerpf(-0.18, -1.78, frac)
		var step_col: Color = step_col_hi.lerp(step_col_lo, frac)
		var sp: Vector3 = center_pos + dir_f * (-0.95 + float(si) * 0.42) + dir_out * (0.14 + float(si) * 0.04)
		push_beveled_box(
			buf, sp, dir_f, dir_out,
			0.54, 0.44,
			sy_top - 0.38, sy_top,
			KIT_QUAY_HARBOR_SLAB, KIT_CURB_DRESSED_STONE, ZONE_QUAY,
			step_col, grade_id, 0.020, lerpf(0.62, 0.94, frac)
		)

	# 3. Forged-iron boat ladder (twin side stiles + 6 rungs) & heavy mooring ring
	var lad_base: Vector3 = center_pos + dir_f * 1.02 + dir_out * 0.16
	for ls: float in [-0.20, 0.20]:
		var sp_l: Vector3 = lad_base + dir_f * ls
		push_beam(
			buf,
			sp_l + Vector3(0.0, -2.15, 0.0),
			sp_l + Vector3(0.0, QUAY_COPING_HEIGHT_M + 0.14, 0.0),
			0.026, 0.026,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_col, grade_id
		)
	for ri: int in range(6):
		var ry: float = -1.90 + float(ri) * 0.38
		push_beam(
			buf,
			lad_base - dir_f * 0.20 + Vector3(0.0, ry, 0.0),
			lad_base + dir_f * 0.20 + Vector3(0.0, ry, 0.0),
			0.022, 0.022,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
			iron_col, grade_id
		)
	# Iron mooring ring plate on recess wall
	var ring_p: Vector3 = center_pos - dir_f * 1.25 + dir_out * 0.08
	push_beveled_box(
		buf, ring_p, dir_f, dir_out,
		0.24, 0.08,
		-0.58, -0.34,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		iron_col, grade_id, 0.012, 0.65
	)
	push_octagonal_prism(
		buf, ring_p + dir_out * 0.08, 0.11, 0.11,
		-0.54, -0.46,
		KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER,
		Color(0.42, 0.44, 0.48, 0.0), grade_id, 0.60, true, 8
	)


## Emits weathered damp splash & green-algae lower apron tones along a quay drop skirt.
static func _emit_quay_damp_skirt_apron(
	buf: V2ReliefBuffer,
	p_a: Vector3,
	p_b: Vector3,
	dir_out: Vector3,
	drop_m: float,
	grade_id: float
) -> void:
	var seg_len: float = p_a.distance_to(p_b)
	if seg_len < 0.2:
		return
	var uv2_damp := Vector2(float(KIT_QUAY_HARBOR_SLAB), float(KIT_CURB_DRESSED_STONE))
	var splash_col := Color(0.62, 0.64, 0.62, 0.24)
	var algae_col := Color(0.36, 0.46, 0.33, 0.30)
	var out_eps: Vector3 = dir_out * 0.024
	var y_mid: float = -0.92
	var y_lo: float = -minf(maxf(drop_m, 1.8), 2.85)

	# Upper damp splash band (-0.04m..-0.92m)
	push_quad(
		buf,
		p_a + out_eps + Vector3(0.0, -0.04, 0.0),
		p_b + out_eps + Vector3(0.0, -0.04, 0.0),
		p_b + out_eps + Vector3(0.0, y_mid, 0.0),
		p_a + out_eps + Vector3(0.0, y_mid, 0.0),
		dir_out, splash_col, uv2_damp,
		Vector4(0.0, -0.04, float(ZONE_QUAY), grade_id),
		Vector4(seg_len, -0.04, float(ZONE_QUAY), grade_id),
		Vector4(seg_len, y_mid, float(ZONE_QUAY), grade_id),
		Vector4(0.0, y_mid, float(ZONE_QUAY), grade_id),
		0.80
	)
	# Lower green-algae tidal band (-0.92m..-2.85m)
	push_quad(
		buf,
		p_a + out_eps + Vector3(0.0, y_mid, 0.0),
		p_b + out_eps + Vector3(0.0, y_mid, 0.0),
		p_b + out_eps + Vector3(0.0, y_lo, 0.0),
		p_a + out_eps + Vector3(0.0, y_lo, 0.0),
		dir_out, algae_col, uv2_damp,
		Vector4(0.0, y_mid, float(ZONE_QUAY), grade_id),
		Vector4(seg_len, y_mid, float(ZONE_QUAY), grade_id),
		Vector4(seg_len, y_lo, float(ZONE_QUAY), grade_id),
		Vector4(0.0, y_lo, float(ZONE_QUAY), grade_id),
		0.94
	)


## Emits complete waterfront quay relief along an arbitrary list of straight quay edge specs.
## Used both for Greyharbor's exposed harbor terrace edges and waterfront road edges.
static func build_waterfront_quay_edge_buffer(
	edge_specs: Array[Dictionary],
	clearance_idx: Dictionary
) -> Dictionary:
	var buf := V2ReliefBuffer.new()
	var metrics: Dictionary = empty_metrics()

	for spec: Dictionary in edge_specs:
		var eid: String = str(spec.get("id", "quay_edge"))
		var eid_h: int = hash_str(eid)
		var pa: Vector3 = spec["a"] as Vector3
		var pb: Vector3 = spec["b"] as Vector3
		var dir_out: Vector3 = (spec["dir_out"] as Vector3).normalized()
		var seg_vec: Vector3 = pb - pa
		var horiz := Vector3(seg_vec.x, 0.0, seg_vec.z)
		var seg_len: float = horiz.length()
		if seg_len < 3.0:
			continue
		var dir_f: Vector3 = horiz / seg_len
		var with_fenders: bool = bool(spec.get("with_fenders", true))
		var with_promenade_fenders: bool = bool(spec.get("with_promenade_fenders", false))
		var with_recesses: bool = bool(spec.get("with_recesses", true))
		var with_bollards: bool = bool(spec.get("with_bollards", true))
		var drop_m: float = float(spec.get("drop_m", 3.6))
		var grade_id: float = float(spec.get("grade_id", 1.0))
		var stone_tint: Color = spec.get("stone_tint", Color(0.92, 0.91, 0.87, 0.14)) as Color
		var self_road_id: String = str(spec.get("self_road_id", ""))
		var skip_ranges: Array = spec.get("skip_ranges", []) as Array

		# 1. Plan periodic recessed stone boat-landing stair alcoves on long straight water-drop runs
		var recess_s: Array[float] = []
		if with_recesses and with_fenders and seg_len >= 44.0:
			var rs: float = 24.0
			while rs <= seg_len - 20.0:
				var rp: Vector3 = pa.lerp(pb, rs / seg_len)
				if (
					not point_inside_building_xz(rp, clearance_idx, 1.5)
					and not point_in_any_plaza(rp, clearance_idx, 1.0)
					and not point_near_camera_xz(rp, clearance_idx, 3.0)
				):
					recess_s.append(rs)
				rs += 42.0
			for r_loc: float in recess_s:
				var rp: Vector3 = pa.lerp(pb, r_loc / seg_len)
				_emit_quay_boat_landing_recess(buf, rp, dir_f, dir_out, grade_id, stone_tint)
				metrics["boat_landing_recess_count"] = int(metrics["boat_landing_recess_count"]) + 1

		# 2. Damp / algae lower quay apron skirt along water-drop edges
		if with_fenders:
			var skirt_steps: int = clampi(int(ceil(seg_len / 14.0)), 1, 24)
			for si: int in range(skirt_steps):
				var t0: float = float(si) / float(skirt_steps)
				var t1: float = float(si + 1) / float(skirt_steps)
				var smid: float = 0.5 * (t0 + t1) * seg_len
				var in_rec: bool = false
				for r_loc: float in recess_s:
					if absf(smid - r_loc) < 2.2:
						in_rec = true
						break
				if in_rec:
					continue
				_emit_quay_damp_skirt_apron(buf, pa.lerp(pb, t0), pa.lerp(pb, t1), dir_out, drop_m, grade_id)

		# 3. Heavy staggered chamfered granite waterside coping stones (+0.18m lip)
		var coping_pitch: float = 1.48
		var coping_len: float = 1.435 # crisp 4.5cm staggered masonry joint gap
		var coping_cnt: int = int(floor(seg_len / coping_pitch))
		for ci: int in range(coping_cnt):
			var loc_s: float = (float(ci) + 0.5) * coping_pitch
			if loc_s < 0.7 or loc_s > seg_len - 0.7:
				continue
			var skip_c: bool = false
			for r_loc: float in recess_s:
				if absf(loc_s - r_loc) < 2.15:
					skip_c = true
					break
			if not skip_c:
				for sr_raw: Variant in skip_ranges:
					if sr_raw is Vector2:
						var sr_v: Vector2 = sr_raw as Vector2
						if loc_s >= sr_v.x and loc_s <= sr_v.y:
							skip_c = true
							break
			if skip_c:
				continue
			var cp: Vector3 = pa.lerp(pb, loc_s / seg_len) - dir_out * (QUAY_COPING_WIDTH_M * 0.42)
			if point_inside_building_xz(cp, clearance_idx, 0.25) or point_in_any_plaza(cp, clearance_idx, 0.25):
				continue
			if not self_road_id.is_empty() and point_in_other_road_carriageway(cp, self_road_id, clearance_idx, 0.35):
				continue
			_emit_quay_coping_stone(buf, cp, dir_f, dir_out, coping_len, QUAY_COPING_WIDTH_M, grade_id, stone_tint, eid_h + ci * 17)
			metrics["quay_coping_count"] = int(metrics["quay_coping_count"]) + 1

		# 4. Vertical weathered oak timber wharf fender pilings (-2.8m..+0.70m) + 2-tier rub-rails
		if with_fenders or with_promenade_fenders:
			var pile_pitch: float = 5.20 if with_fenders else 6.00
			var ps: float = 2.6 if with_fenders else 4.2
			var prev_pile_valid: bool = false
			var prev_pile_pos: Vector3 = Vector3.ZERO
			var pile_i: int = 0
			while ps <= seg_len - 2.2:
				var skip_p: bool = false
				for r_loc: float in recess_s:
					if absf(ps - r_loc) < 2.55:
						skip_p = true
						break
				if not skip_p and with_promenade_fenders:
					# Keep open cargo loading lanes & crossings clear on dockside quay promenades
					for sr_raw: Variant in skip_ranges:
						if sr_raw is Vector2:
							var sr_v: Vector2 = sr_raw as Vector2
							if ps >= sr_v.x - 1.5 and ps <= sr_v.y + 1.5:
								skip_p = true
								break
					if (pile_i % 4) == 3:
						skip_p = true
				if not skip_p:
					var pp: Vector3 = pa.lerp(pb, ps / seg_len) + dir_out * (QUAY_FENDER_PILING_RADIUS_M + 0.08)
					var clear_p: bool = (
						not point_inside_building_xz(pp, clearance_idx, 0.6)
						and not point_near_camera_xz(pp, clearance_idx, 3.0)
					)
					if clear_p and with_promenade_fenders:
						clear_p = can_place_obstacle(pp, 0.30, clearance_idx, self_road_id, 2.0, 1.35, 3.4, false)
					if clear_p:
						if with_fenders:
							_emit_timber_fender_piling(buf, pp, dir_f, dir_out, grade_id, eid_h + pile_i * 31)
						else:
							# Promenade-side weathered oak timber fender post + iron hoops seated cleanly into deck
							var var_t: float = 0.94 + (hash_f01(eid_h + pile_i * 31, 7) - 0.5) * 0.12
							var oak_u := Color(0.56 * var_t, 0.43 * var_t, 0.31 * var_t, 0.18)
							var iron_b := Color(0.28, 0.30, 0.34, 0.0)
							push_octagonal_prism(buf, pp, 0.175, 0.165, -0.14, 0.56,
								KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY, oak_u, grade_id, 0.42, true, 8)
							push_octagonal_prism(buf, pp, 0.182, 0.182, 0.46, 0.54,
								KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_b, grade_id, 0.24, true, 8)
							push_octagonal_prism(buf, pp, 0.162, 0.092, 0.54, 0.64,
								KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, Color(0.38, 0.40, 0.44, 0.0), grade_id, 0.20, true, 8)
						metrics["fender_piling_count"] = int(metrics["fender_piling_count"]) + 1
						if prev_pile_valid and prev_pile_pos.distance_to(pp) <= pile_pitch * 1.25:
							if with_fenders:
								_emit_timber_rub_rails(buf, prev_pile_pos, pp, dir_out, grade_id)
							else:
								# Twin weathered oak cargo rub-rails along promenade fender posts
								push_beam(buf, prev_pile_pos + dir_out * 0.05 + Vector3(0.0, 0.42, 0.0), pp + dir_out * 0.05 + Vector3(0.0, 0.42, 0.0),
									0.065, 0.075, KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY, Color(0.50, 0.39, 0.29, 0.18), grade_id)
								push_beam(buf, prev_pile_pos + dir_out * 0.05 + Vector3(0.0, 0.16, 0.0), pp + dir_out * 0.05 + Vector3(0.0, 0.16, 0.0),
									0.065, 0.075, KIT_SOIL, KIT_QUAY_HARBOR_SLAB, ZONE_QUAY, Color(0.42, 0.35, 0.26, 0.22), grade_id)
							metrics["rub_rail_count"] = int(metrics["rub_rail_count"]) + 2
						prev_pile_pos = pp
						prev_pile_valid = true
					else:
						prev_pile_valid = false
				else:
					prev_pile_valid = false
				ps += pile_pitch
				pile_i += 1

		# 5. Heavy cast-iron T-head / mushroom harbour mooring bollards along quay coping
		if with_bollards:
			var bol_pitch: float = 12.0
			# Stagger start offset (+4m) so bollards land midway between 12m quay streetlamps!
			var bs: float = 4.0 if with_promenade_fenders else 6.0
			var bol_i: int = 0
			while bs <= seg_len - 4.0:
				var skip_b: bool = false
				for r_loc: float in recess_s:
					if absf(bs - r_loc) < 3.2:
						skip_b = true
						break
				if not skip_b:
					for sr_raw: Variant in skip_ranges:
						if sr_raw is Vector2:
							var sr_v: Vector2 = sr_raw as Vector2
							if bs >= sr_v.x - 1.2 and bs <= sr_v.y + 1.2:
								skip_b = true
								break
				if not skip_b:
					var b_inset: float = 0.46 if with_promenade_fenders else 0.92
					var bp: Vector3 = pa.lerp(pb, bs / seg_len) - dir_out * b_inset
					var p_margin: float = 1.25 if with_promenade_fenders else 1.80
					if can_place_obstacle(bp, 0.42, clearance_idx, self_road_id, 2.0, p_margin, 3.4, false):
						_emit_cast_iron_mooring_bollard(buf, bp, dir_f, dir_out, grade_id, (bol_i % 2 == 0))
						metrics["mooring_bollard_count"] = int(metrics["mooring_bollard_count"]) + 1
				bs += bol_pitch
				bol_i += 1

	metrics["relief_triangles"] = buf.idx.size() / 3
	return {
		"buffer": buf,
		"metrics": metrics,
	}


## Detects which side(s) (-1 left, +1 right) of a quay/harbor road corridor face water/open quay.
static func _detect_quay_open_sides(
	pts: Array[Vector3],
	rights: Array[Vector3],
	kind: String,
	clearance_idx: Dictionary
) -> Array[int]:
	if kind == "harbor_approach":
		return [-1, 1]
	var neg_hits: int = 0
	var pos_hits: int = 0
	for i: int in range(pts.size() - 1):
		var pa: Vector3 = pts[i]
		var pb: Vector3 = pts[i + 1]
		var rm_raw: Vector3 = rights[i].lerp(rights[i + 1], 0.5)
		var rm: Vector3 = rm_raw.normalized() if rm_raw.length_squared() > 1e-6 else rights[i]
		for t: float in [0.25, 0.50, 0.75]:
			var pm: Vector3 = pa.lerp(pb, t)
			for probe_d: float in [10.0, 18.0, 26.0]:
				if point_inside_building_xz(pm - rm * probe_d, clearance_idx, 3.0):
					neg_hits += 1
				if point_inside_building_xz(pm + rm * probe_d, clearance_idx, 3.0):
					pos_hits += 1
	if neg_hits > pos_hits:
		return [1]
	if pos_hits > neg_hits:
		return [-1]
	return [-1]


## Emits a true 3D stepped granite cheek-wall parapet bay with beveled overhanging capstone.
static func _emit_stepped_cheek_wall_parapet(
	buf: V2ReliefBuffer,
	p_a: Vector3,
	p_b: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	para_w: float,
	wall_h: float,
	wall_pri: int,
	wall_sec: int,
	wall_col: Color,
	cap_pri: int,
	cap_sec: int,
	cap_col: Color,
	grade_id: float,
	metrics: Dictionary
) -> void:
	var seg_vec: Vector3 = p_b - p_a
	var h_len: float = Vector2(seg_vec.x, seg_vec.z).length()
	if h_len < 0.4:
		return
	var dy: float = absf(p_b.y - p_a.y)
	# Subdivide steep stair runs into crisp horizontal stepped cheek-wall courses!
	var step_cnt: int = 1
	if dy > 0.20:
		step_cnt = clampi(int(ceil(maxf(h_len / 2.8, dy / 0.85))), 1, 6)
	var plinth_col := Color(wall_col.r * 0.86, wall_col.g * 0.86, wall_col.b * 0.86, wall_col.a)
	var step_len: float = (h_len / float(step_cnt)) + 0.08
	for si: int in range(step_cnt):
		var ta: float = float(si) / float(step_cnt)
		var tb: float = float(si + 1) / float(step_cnt)
		var sa_p: Vector3 = p_a.lerp(p_b, ta)
		var sb_p: Vector3 = p_a.lerp(p_b, tb)
		var mid_p: Vector3 = sa_p.lerp(sb_p, 0.5)
		var y_base: float = minf(sa_p.y, sb_p.y) - 0.32
		var y_step_top: float = maxf(sa_p.y, sb_p.y) + wall_h
		var base_ref := Vector3(mid_p.x, 0.0, mid_p.z)

		# 1. Stepped lower cheek-wall plinth ledge anchored cleanly below stair deck
		push_beveled_box(
			buf, base_ref, dir_f, dir_out,
			step_len, para_w + 0.06,
			y_base, maxf(sa_p.y, sb_p.y) + 0.14,
			wall_pri, wall_sec, ZONE_CURB,
			plinth_col, grade_id, 0.022, 0.14
		)
		# 2. Main dressed ashlar cheek-wall balustrade body
		push_beveled_box(
			buf, base_ref, dir_f, dir_out,
			step_len - 0.02, para_w,
			maxf(sa_p.y, sb_p.y) + 0.12, y_step_top - 0.10,
			wall_pri, wall_sec, ZONE_NATURAL,
			wall_col, grade_id, 0.015, 0.08
		)
		# 3. Overhanging chamfered granite parapet capstone (+0.09m wide lip, 45-deg top bevel)
		push_beveled_box(
			buf, base_ref, dir_f, dir_out,
			step_len + 0.02, para_w + 0.11,
			y_step_top - 0.11, y_step_top + 0.02,
			cap_pri, cap_sec, ZONE_CURB,
			cap_col, grade_id, 0.038, 0.06
		)
		metrics["stair_cheek_wall_count"] = int(metrics["stair_cheek_wall_count"]) + 1
		metrics["parapet_capstone_count"] = int(metrics["parapet_capstone_count"]) + 1


## Emits a bridge-span / keep-causeway parapet bay with a recessed drainage scupper notch
## and projecting beveled stone water drip spout.
static func _emit_bridge_parapet_bay_with_scupper(
	buf: V2ReliefBuffer,
	p_a: Vector3,
	p_b: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	para_w: float,
	wall_h: float,
	wall_pri: int,
	wall_sec: int,
	wall_col: Color,
	cap_pri: int,
	cap_sec: int,
	cap_col: Color,
	grade_id: float,
	metrics: Dictionary
) -> void:
	var seg_vec: Vector3 = p_b - p_a
	var h_len: float = Vector2(seg_vec.x, seg_vec.z).length()
	if h_len < 1.3:
		_emit_stepped_cheek_wall_parapet(buf, p_a, p_b, dir_f, dir_out, para_w, wall_h, wall_pri, wall_sec, wall_col, cap_pri, cap_sec, cap_col, grade_id, metrics)
		return
	var mid_p: Vector3 = p_a.lerp(p_b, 0.5)
	var y_lo: float = minf(p_a.y, p_b.y) - 0.28
	var y_deck: float = mid_p.y
	var y_hi: float = maxf(p_a.y, p_b.y) + wall_h
	var scupper_w: float = 0.44
	var half_wing: float = (h_len - scupper_w) * 0.5
	var base_mid := Vector3(mid_p.x, 0.0, mid_p.z)

	# 1. Twin lower breast-wall wings leaving an open 0.44m x 0.22m drainage scupper notch at deck level
	for sf: float in [-1.0, 1.0]:
		var wing_c: Vector3 = base_mid + dir_f * (sf * (scupper_w * 0.5 + half_wing * 0.5))
		push_beveled_box(
			buf, wing_c, dir_f, dir_out,
			half_wing + 0.04, para_w,
			y_lo, y_deck + 0.22,
			wall_pri, wall_sec, ZONE_NATURAL,
			wall_col, grade_id, 0.015, 0.16
		)
	# 2. Continuous upper parapet breast wall bridging cleanly over the scupper notch
	push_beveled_box(
		buf, base_mid, dir_f, dir_out,
		h_len + 0.04, para_w,
		y_deck + 0.20, y_hi - 0.10,
		wall_pri, wall_sec, ZONE_NATURAL,
		wall_col, grade_id, 0.015, 0.08
	)
	# 3. Overhanging chamfered granite parapet capstone
	push_beveled_box(
		buf, base_mid, dir_f, dir_out,
		h_len + 0.06, para_w + 0.11,
		y_hi - 0.11, y_hi + 0.02,
		cap_pri, cap_sec, ZONE_CURB,
		cap_col, grade_id, 0.038, 0.06
	)
	# 4. Recessed dark scupper floor trough & projecting beveled stone drip spout
	var spout_col := Color(cap_col.r * 0.78, cap_col.g * 0.78, cap_col.b * 0.78, 0.22)
	push_beveled_box(
		buf, base_mid + dir_out * (para_w * 0.38), dir_f, dir_out,
		scupper_w - 0.04, para_w * 0.85 + 0.28,
		y_deck - 0.09, y_deck + 0.02,
		KIT_GUTTER_CHANNEL_STONE, wall_pri, ZONE_GUTTER,
		spout_col, grade_id, 0.018, 0.82
	)
	# Twin narrow stone cheek lips framing the projecting drip spout
	for sf: float in [-1.0, 1.0]:
		push_beveled_box(
			buf, base_mid + dir_f * (sf * (scupper_w * 0.5 - 0.04)) + dir_out * (para_w * 0.44), dir_f, dir_out,
			0.07, 0.34,
			y_deck + 0.01, y_deck + 0.11,
			cap_pri, wall_pri, ZONE_CURB,
			spout_col, grade_id, 0.014, 0.65
		)
	metrics["stair_cheek_wall_count"] = int(metrics["stair_cheek_wall_count"]) + 1
	metrics["parapet_capstone_count"] = int(metrics["parapet_capstone_count"]) + 1
	metrics["scupper_notch_count"] = int(metrics["scupper_notch_count"]) + 1


## Emits a sculpted chamfered stone newel pier (+1.18m) with stepped plinth,
## shaft, molded cornice collar, and carved beveled pyramid finial capstone.
static func _emit_carved_newel_pier(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	pier_w: float,
	pier_h: float,
	wall_pri: int,
	wall_sec: int,
	wall_col: Color,
	cap_pri: int,
	cap_sec: int,
	cap_col: Color,
	grade_id: float,
	metrics: Dictionary
) -> void:
	var plinth_col := Color(wall_col.r * 0.84, wall_col.g * 0.84, wall_col.b * 0.84, 0.18)
	var cap_hi := Color(minf(cap_col.r * 1.05, 1.25), minf(cap_col.g * 1.05, 1.25), minf(cap_col.b * 1.05, 1.25), 0.10)

	# 1. Stepped battered granite plinth base (-0.34m..+0.20m)
	push_beveled_box(
		buf, base_pos, dir_f, dir_out,
		pier_w + 0.18, pier_w + 0.18,
		-0.34, 0.20,
		wall_pri, wall_sec, ZONE_CURB,
		plinth_col, grade_id, 0.036, 0.16
	)
	# 2. Chamfered carved ashlar pier shaft (+0.18m..pier_h - 0.24m)
	push_beveled_box(
		buf, base_pos, dir_f, dir_out,
		pier_w, pier_w,
		0.18, pier_h - 0.22,
		wall_pri, cap_pri, ZONE_NATURAL,
		wall_col, grade_id, 0.024, 0.08
	)
	# 3. Projecting molded cornice collar (pier_h - 0.24m..pier_h - 0.10m)
	push_beveled_box(
		buf, base_pos, dir_f, dir_out,
		pier_w + 0.16, pier_w + 0.16,
		pier_h - 0.24, pier_h - 0.09,
		cap_pri, wall_pri, ZONE_CURB,
		cap_col, grade_id, 0.038, 0.06
	)
	# 4. Crisp beveled granite capstone slab + carved octagonal finial boss
	push_beveled_box(
		buf, base_pos, dir_f, dir_out,
		pier_w + 0.04, pier_w + 0.04,
		pier_h - 0.10, pier_h + 0.04,
		cap_pri, cap_sec, ZONE_CURB,
		cap_hi, grade_id, 0.042, 0.02
	)
	push_octagonal_prism(
		buf, base_pos, pier_w * 0.24, pier_w * 0.12,
		pier_h + 0.03, pier_h + 0.13,
		cap_pri, cap_sec, ZONE_CURB,
		cap_hi, grade_id, 0.02, true, 8
	)
	metrics["newel_pier_count"] = int(metrics["newel_pier_count"]) + 1
	metrics["parapet_capstone_count"] = int(metrics["parapet_capstone_count"]) + 1


## Emits a battered beveled granite wheel-guard curb plinth along causeway / bridge inner parapets.
static func _emit_wheel_guard_curb_plinth(
	buf: V2ReliefBuffer,
	center_pos: Vector3,
	dir_f: Vector3,
	dir_out: Vector3,
	block_len: float,
	grade_id: float,
	stone_tint: Color,
	metrics: Dictionary
) -> void:
	var base_tint := Color(stone_tint.r * 0.88, stone_tint.g * 0.88, stone_tint.b * 0.86, 0.16)
	# Lower wider wheel-deflecting toe (-0.08m..+0.12m)
	push_beveled_box(
		buf, center_pos, dir_f, dir_out,
		block_len, 0.36,
		-0.08, 0.12,
		KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_CURB,
		base_tint, grade_id, 0.032, 0.24
	)
	# Upper chamfered granite wheel-guard rail (+0.11m..+0.26m)
	push_beveled_box(
		buf, center_pos + dir_out * 0.05, dir_f, dir_out,
		block_len - 0.04, 0.24,
		0.11, WHEEL_GUARD_PLINTH_HEIGHT_M,
		KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB,
		stone_tint, grade_id, 0.045, 0.14
	)
	metrics["wheel_guard_plinth_count"] = int(metrics["wheel_guard_plinth_count"]) + 1


## Builds true 3D stepped granite cheek-wall parapets, carved stone newel piers,
## drainage scupper notches, and wheel-guard curb plinths along a single segment
## of `grand_stair_spine`, `bridge_span`, or `keep_causeway` (strictly deduplicated
## against mounted bridge GLBs, gatehouses, overlooks, buildings, plazas & cameras).
static func _emit_grand_stair_and_bridge_parapets(
	buf: V2ReliefBuffer,
	rid: String,
	kind: String,
	p_start: Vector3,
	p_end: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	half_total: float,
	grade_id: float,
	road_profile: Dictionary,
	use_road_profile: bool,
	clearance_idx: Dictionary,
	metrics: Dictionary
) -> void:
	var seg_horiz_len: float = Vector2(p_end.x - p_start.x, p_end.z - p_start.z).length()
	if seg_horiz_len < 2.2:
		return

	var is_stair: bool = (kind == "grand_stair_spine")
	var is_causeway: bool = (kind in ["bridge_span", "keep_causeway"])
	var para_w: float = 0.50 if is_stair else 0.48
	var wall_h: float = STAIR_CHEEK_WALL_HEIGHT_M if is_stair else BRIDGE_PARAPET_HEIGHT_M
	var para_center_d: float = half_total - para_w * 0.5
	var wg_center_d: float = half_total - para_w - 0.20

	var wall_col: Color = road_profile.get("parapet_wall_tint", Color(0.91, 0.89, 0.84, 0.14)) as Color if use_road_profile else Color(0.91, 0.89, 0.84, 0.14)
	var cap_col: Color = road_profile.get("parapet_cap_tint", Color(0.98, 0.96, 0.91, 0.10)) as Color if use_road_profile else Color(0.98, 0.96, 0.91, 0.10)
	var wall_pri: int = int(road_profile.get("parapet_wall_pri", KIT_CURB_DRESSED_STONE)) if use_road_profile else KIT_CURB_DRESSED_STONE
	var wall_sec: int = int(road_profile.get("parapet_wall_sec", KIT_ASHLAR_CEREMONIAL)) if use_road_profile else KIT_ASHLAR_CEREMONIAL
	var cap_pri: int = int(road_profile.get("parapet_cap_pri", KIT_ASHLAR_CEREMONIAL)) if use_road_profile else KIT_ASHLAR_CEREMONIAL
	var cap_sec: int = int(road_profile.get("parapet_cap_sec", KIT_CURB_DRESSED_STONE)) if use_road_profile else KIT_CURB_DRESSED_STONE

	var bay_pitch: float = 3.20
	var bay_cnt: int = maxi(1, int(round(seg_horiz_len / bay_pitch)))
	var actual_bay: float = seg_horiz_len / float(bay_cnt)

	for side_i: int in [-1, 1]:
		var side_f: float = float(side_i)
		var dir_out: Vector3 = dir_r * side_f

		# Mark each bay valid/blocked (dedup against bridge GLBs, overlooks, gatehouses, other roads, plazas, cameras)
		var bay_ok: Array[bool] = []
		bay_ok.resize(bay_cnt)
		for bi: int in range(bay_cnt):
			var tm: float = (float(bi) + 0.5) / float(bay_cnt)
			var pm: Vector3 = p_start.lerp(p_end, tm) + dir_out * para_center_d
			var blocked: bool = (
				point_inside_blocking_structure_xz(pm, clearance_idx, 0.55, is_stair)
				or point_in_any_plaza(pm, clearance_idx, 0.65)
				or point_in_other_road_carriageway(pm, rid, clearance_idx, 0.75)
				or point_near_camera_xz(pm, clearance_idx, 2.4)
			)
			bay_ok[bi] = not blocked

		# Emit contiguous runs of valid bays with carved stone newel piers at ends,
		# bridge abutments, and rhythmic intermediate landings (~22m).
		var run_start: int = -1
		for bi: int in range(bay_cnt + 1):
			var ok_here: bool = (bi < bay_cnt) and bay_ok[bi]
			if ok_here and run_start < 0:
				run_start = bi
			elif (not ok_here) and run_start >= 0:
				var run_end: int = bi # exclusive
				var run_len_m: float = float(run_end - run_start) * actual_bay
				if run_len_m >= 2.2:
					# Plan newel pier station indices within [run_start .. run_end]
					var newel_idx_set: Dictionary = {}
					newel_idx_set[run_start] = true
					newel_idx_set[run_end] = true
					if run_len_m >= 28.0:
						var inter_step: int = maxi(4, int(round(22.0 / actual_bay)))
						var ni: int = run_start + inter_step
						while ni <= run_end - 3:
							newel_idx_set[ni] = true
							ni += inter_step

					var pier_w: float = 0.86 if is_stair else 0.78
					var pier_h: float = NEWEL_PIER_HEIGHT_M if is_stair else (NEWEL_PIER_HEIGHT_M - 0.08)
					var newel_keys: Array = newel_idx_set.keys()
					newel_keys.sort()
					for nk_v: Variant in newel_keys:
						var nk: int = int(nk_v)
						var tn: float = clampf(float(nk) / float(bay_cnt), 0.0, 1.0)
						# Frame stair foot lamps cleanly in front of the bottom grand-stair newel pier
						if is_stair and nk == 0 and run_len_m >= 8.0:
							tn = clampf(1.5 / seg_horiz_len, 0.0, 1.0)
						var np: Vector3 = p_start.lerp(p_end, tn) + dir_out * para_center_d
						if (
							not point_inside_blocking_structure_xz(np, clearance_idx, 0.45, is_stair)
							and not point_near_camera_xz(np, clearance_idx, 2.6)
						):
							_emit_carved_newel_pier(
								buf, np, dir_f, dir_out, pier_w, pier_h,
								wall_pri, wall_sec, wall_col, cap_pri, cap_sec, cap_col,
								grade_id, metrics
							)

					# Emit parapet bays and (for causeways/bridge spans) scupper notches + wheel-guard plinths
					for bj: int in range(run_start, run_end):
						var t0: float = float(bj) / float(bay_cnt)
						var t1: float = float(bj + 1) / float(bay_cnt)
						var ba: Vector3 = p_start.lerp(p_end, t0) + dir_out * para_center_d
						var bb: Vector3 = p_start.lerp(p_end, t1) + dir_out * para_center_d
						if is_causeway and ((bj - run_start) % 2 == 1):
							_emit_bridge_parapet_bay_with_scupper(
								buf, ba, bb, dir_f, dir_out, para_w, wall_h,
								wall_pri, wall_sec, wall_col, cap_pri, cap_sec, cap_col,
								grade_id, metrics
							)
						else:
							_emit_stepped_cheek_wall_parapet(
								buf, ba, bb, dir_f, dir_out, para_w, wall_h,
								wall_pri, wall_sec, wall_col, cap_pri, cap_sec, cap_col,
								grade_id, metrics
							)
						if is_causeway:
							var wg_p: Vector3 = p_start.lerp(p_end, 0.5 * (t0 + t1)) + dir_out * wg_center_d
							if not point_inside_blocking_structure_xz(wg_p, clearance_idx, 0.45, false):
								_emit_wheel_guard_curb_plinth(
									buf, wg_p, dir_f, dir_out, actual_bay - 0.10,
									grade_id, cap_col, metrics
								)
				run_start = -1


# ============================================================================
# Human-Scale Cross-Section & Exact Road-vs-Circular-Plaza Clipping Helpers
# ============================================================================

## Tightens overly broad airport-runway carriageways (e.g. 9.0-10.6m slabs) down to
## human-scale stone carriageways (<= 6.8m ceremonial / <= 6.2m standard) while
## reallocating the exact freed half-width into wider raised pedestrian sidewalks
## so total road footprint `f_out` remains invariant with zero wall/building gaps.
static func resolve_human_scale_cross_section(r: Dictionary, cs: Dictionary) -> Dictionary:
	var kind: String = str(r.get("kind", "commercial_street"))
	var is_ceremonial: bool = bool(r.get("isCeremonialAxis", false))
	var raw_cw: float = maxf(float(cs.get("carriagewayWidthM", 6.4)), 2.0)
	var gw: float = maxf(float(cs.get("gutterWidthM", 0.4)), 0.0)
	var kw: float = maxf(float(cs.get("curbWidthM", 0.3)), 0.0)
	var raw_sw: float = maxf(float(cs.get("sidewalkWidthM", 1.4)), 0.0)
	var fw: float = maxf(float(cs.get("frontageApronWidthM", 0.0)), 0.0)

	var eff_cw: float = raw_cw
	var eff_sw: float = raw_sw
	if kind != "grand_stair_spine":
		var cap_cw: float = HUMAN_SCALE_CEREMONIAL_CW_MAX_M if is_ceremonial else HUMAN_SCALE_STANDARD_CW_MAX_M
		if raw_cw > cap_cw:
			var freed_half: float = (raw_cw - cap_cw) * 0.5
			eff_cw = cap_cw
			eff_sw = raw_sw + freed_half

	var hw: float = eff_cw * 0.5
	var g_out: float = hw + gw
	var k_out: float = g_out + kw
	var s_out: float = k_out + eff_sw
	var f_out: float = s_out + fw
	return {
		"cw": eff_cw,
		"raw_cw": raw_cw,
		"gw": gw,
		"kw": kw,
		"sw": eff_sw,
		"raw_sw": raw_sw,
		"fw": fw,
		"hw": hw,
		"g_out": g_out,
		"k_out": k_out,
		"s_out": s_out,
		"f_out": f_out,
	}


static func _find_relevant_plazas_for_segment(
	p_a: Vector3,
	p_b: Vector3,
	half_total: float,
	clearance_idx: Dictionary
) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var a2 := Vector2(p_a.x, p_a.z)
	var b2 := Vector2(p_b.x, p_b.z)
	for pl: Dictionary in (clearance_idx.get("plazas", []) as Array):
		var c: Vector3 = pl["center"] as Vector3
		if minf(absf(p_a.y - c.y), absf(p_b.y - c.y)) > 2.4:
			continue
		var r_out: float = float(pl["r_out"])
		var hit: Dictionary = _point_dist_to_seg_xz(Vector2(c.x, c.z), a2, b2)
		if float(hit["dist"]) <= r_out + half_total + PLAZA_THROAT_BLEND_M + 2.0:
			out.append(pl)
	return out


static func _ray_circle_intersections_xz(
	a: Vector3,
	b: Vector3,
	cx: float,
	cz: float,
	radius: float
) -> Array[float]:
	var dx: float = b.x - a.x
	var dz: float = b.z - a.z
	var fx: float = a.x - cx
	var fz: float = a.z - cz
	var qa: float = dx * dx + dz * dz
	if qa < 1e-10:
		return []
	var qb: float = 2.0 * (fx * dx + fz * dz)
	var qc: float = fx * fx + fz * fz - radius * radius
	var disc: float = qb * qb - 4.0 * qa * qc
	if disc < 0.0:
		return []
	var sdisc: float = sqrt(maxf(disc, 0.0))
	var inv2a: float = 0.5 / qa
	var t1: float = (-qb - sdisc) * inv2a
	var t2: float = (-qb + sdisc) * inv2a
	var roots: Array[float] = []
	if t1 >= 0.0 and t1 <= 1.0:
		roots.append(t1)
	if t2 >= 0.0 and t2 <= 1.0 and absf(t2 - t1) > 1e-5:
		roots.append(t2)
	roots.sort()
	return roots


static func _snap_vert_to_circle_xz(v: Vector3, cx: float, cz: float, radius: float) -> Vector3:
	var rx: float = v.x - cx
	var rz: float = v.z - cz
	var d: float = sqrt(rx * rx + rz * rz)
	if d < 1e-6:
		return Vector3(cx + radius, v.y, cz)
	if d < radius:
		var sc: float = radius / d
		return Vector3(cx + rx * sc, v.y, cz + rz * sc)
	return v


static func _blend_vert_y_near_plazas(
	v: Vector3,
	plazas: Array[Dictionary],
	is_skirt_bottom: bool = false
) -> Vector3:
	var out_v: Vector3 = v
	for pl: Dictionary in plazas:
		var c: Vector3 = pl["center"] as Vector3
		if absf(out_v.y - c.y) > 2.2:
			continue
		var r_out: float = float(pl["r_out"])
		var d: float = Vector2(out_v.x - c.x, out_v.z - c.z).length()
		var dr: float = d - r_out
		if dr >= -0.02 and dr < PLAZA_THROAT_BLEND_M:
			var t: float = clampf(dr / PLAZA_THROAT_BLEND_M, 0.0, 1.0)
			var w: float = 1.0 - (t * t * (3.0 - 2.0 * t))
			var is_bottom_v: bool = is_skirt_bottom and (out_v.y < c.y - 0.03)
			var target_y: float = (c.y - 0.025) if is_bottom_v else (c.y + 0.0075)
			out_v.y = lerpf(out_v.y, target_y, w)
	return out_v


static func _clip_poly_against_circle(
	poly: Array[Dictionary],
	cx: float,
	cz: float,
	r_clip: float,
	cy: float
) -> Dictionary:
	if poly.size() < 3:
		return {"poly": [] as Array[Dictionary], "clipped": false}
	var inside_flags: Array[bool] = []
	var inside_cnt: int = 0
	var any_same_y: bool = false
	for item: Dictionary in poly:
		var p: Vector3 = item["p"] as Vector3
		if absf(p.y - cy) <= 2.4:
			any_same_y = true
		var is_in: bool = Vector2(p.x - cx, p.z - cz).length() < r_clip - 1e-4
		inside_flags.append(is_in)
		if is_in:
			inside_cnt += 1
	if not any_same_y:
		return {"poly": poly, "clipped": false}
	if inside_cnt == poly.size():
		return {"poly": [] as Array[Dictionary], "clipped": true}

	var out: Array[Dictionary] = []
	var did_clip: bool = inside_cnt > 0
	var n: int = poly.size()
	for i: int in range(n):
		var cur: Dictionary = poly[i]
		var nxt: Dictionary = poly[(i + 1) % n]
		var pa: Vector3 = cur["p"] as Vector3
		var pb: Vector3 = nxt["p"] as Vector3
		var c2a: Vector4 = cur["c2"] as Vector4
		var c2b: Vector4 = nxt["c2"] as Vector4
		var in_a: bool = inside_flags[i]
		var in_b: bool = inside_flags[(i + 1) % n]

		if not in_a and not in_b:
			out.append(cur)
			# Guard chord-grazing edge whose endpoints sit just outside r_clip
			var roots: Array[float] = _ray_circle_intersections_xz(pa, pb, cx, cz, r_clip)
			if roots.size() == 2 and (roots[1] - roots[0]) > 0.02:
				did_clip = true
				for rt: float in roots:
					var hp: Vector3 = _snap_vert_to_circle_xz(pa.lerp(pb, rt), cx, cz, r_clip)
					out.append({"p": hp, "c2": c2a.lerp(c2b, rt), "rim": true})
		elif not in_a and in_b:
			out.append(cur)
			var roots_e: Array[float] = _ray_circle_intersections_xz(pa, pb, cx, cz, r_clip)
			var te: float = roots_e[0] if not roots_e.is_empty() else 0.5
			var hp_e: Vector3 = _snap_vert_to_circle_xz(pa.lerp(pb, te), cx, cz, r_clip)
			out.append({"p": hp_e, "c2": c2a.lerp(c2b, te), "rim": true})
		elif in_a and not in_b:
			var roots_x: Array[float] = _ray_circle_intersections_xz(pa, pb, cx, cz, r_clip)
			var tx: float = roots_x[roots_x.size() - 1] if not roots_x.is_empty() else 0.5
			var hp_x: Vector3 = _snap_vert_to_circle_xz(pa.lerp(pb, tx), cx, cz, r_clip)
			out.append({"p": hp_x, "c2": c2a.lerp(c2b, tx), "rim": true})

	# Insert an exact rim midpoint on any consecutive rim chord > 0.75m so the
	# straight triangle edge stays strictly outside r_out!
	if did_clip and out.size() >= 3:
		var refined: Array[Dictionary] = []
		var m: int = out.size()
		for j: int in range(m):
			var va_d: Dictionary = out[j]
			var vb_d: Dictionary = out[(j + 1) % m]
			refined.append(va_d)
			if bool(va_d.get("rim", false)) and bool(vb_d.get("rim", false)):
				var p0: Vector3 = va_d["p"] as Vector3
				var p1: Vector3 = vb_d["p"] as Vector3
				if Vector2(p0.x - p1.x, p0.z - p1.z).length() > 0.72:
					var pm: Vector3 = _snap_vert_to_circle_xz(p0.lerp(p1, 0.5), cx, cz, r_clip)
					refined.append({
						"p": pm,
						"c2": (va_d["c2"] as Vector4).lerp(vb_d["c2"] as Vector4, 0.5),
						"rim": true,
					})
		out = refined

	return {"poly": out, "clipped": did_clip}


static func _compute_band_quad_normal(
	v00: Vector3,
	v10: Vector3,
	v01: Vector3,
	r_mid: Vector3,
	dy0: float,
	dy1: float
) -> Vector3:
	var raw_cross: Vector3 = (v10 - v00).cross(v01 - v00)
	var nrm: Vector3 = raw_cross.normalized() if raw_cross.length_squared() > 1e-10 else Vector3.UP
	if absf(nrm.y) >= 0.45:
		if nrm.y < 0.0:
			nrm = -nrm
	else:
		# Steep vertical riser/skirt: keep true outward horizontal normal facing the lower side!
		var expected_out: Vector3 = -r_mid if (dy1 > dy0) else r_mid
		if nrm.dot(expected_out) < 0.0:
			nrm = -nrm
	return nrm


static func _push_oriented_road_tri(
	buf: V2ReliefBuffer,
	p0: Vector3, p1: Vector3, p2: Vector3,
	base_nrm: Vector3,
	tint: Color,
	uv2: Vector2,
	c0: Vector4, c1: Vector4, c2: Vector4,
	wet: float
) -> void:
	var tc: Vector3 = (p1 - p0).cross(p2 - p0)
	if tc.length_squared() < 1e-10:
		return
	var tn: Vector3 = tc.normalized()
	if absf(base_nrm.y) >= 0.45 or absf(tn.y) >= 0.45:
		if tn.y < 0.0:
			tn = -tn
	elif tn.dot(base_nrm) < 0.0:
		tn = -tn
	push_tri(buf, p0, p1, p2, tn, tint, uv2, c0, c1, c2, wet)


static func _tri_quality_score(a: Vector3, b: Vector3, c: Vector3) -> float:
	var area2: float = (b - a).cross(c - a).length()
	var denom: float = maxf(a.distance_squared_to(b) + b.distance_squared_to(c) + c.distance_squared_to(a), 1e-8)
	return area2 / denom


static func _cross_xz(a: Vector3, b: Vector3, c: Vector3) -> float:
	return (b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x)


static func _point_in_tri_xz(q: Vector3, a: Vector3, b: Vector3, c: Vector3) -> bool:
	return _cross_xz(a, b, q) >= -1e-6 and _cross_xz(b, c, q) >= -1e-6 and _cross_xz(c, a, q) >= -1e-6


static func _triangulate_and_push_clipped_poly(
	buf: V2ReliefBuffer,
	poly: Array[Dictionary],
	base_nrm: Vector3,
	tint: Color,
	uv2: Vector2,
	wet: float,
	hit_plaza: Dictionary,
	was_clipped: bool
) -> void:
	# Deduplicate near-coincident consecutive vertices to prevent razor-thin degenerate slivers
	var clean: Array[Dictionary] = []
	for item: Dictionary in poly:
		var pi: Vector3 = item["p"] as Vector3
		if clean.is_empty() or pi.distance_squared_to(clean[clean.size() - 1]["p"] as Vector3) > 1.44e-4:
			clean.append(item)
	while clean.size() >= 2 and (clean[0]["p"] as Vector3).distance_squared_to(clean[clean.size() - 1]["p"] as Vector3) <= 1.44e-4:
		clean.pop_back()
	if clean.size() < 3:
		return

	if clean.size() == 3:
		_push_oriented_road_tri(
			buf,
			clean[0]["p"] as Vector3, clean[1]["p"] as Vector3, clean[2]["p"] as Vector3,
			base_nrm, tint, uv2,
			clean[0]["c2"] as Vector4, clean[1]["c2"] as Vector4, clean[2]["c2"] as Vector4,
			wet
		)
		return

	if clean.size() == 4 and not was_clipped:
		var p0: Vector3 = clean[0]["p"] as Vector3
		var p1: Vector3 = clean[1]["p"] as Vector3
		var p2: Vector3 = clean[2]["p"] as Vector3
		var p3: Vector3 = clean[3]["p"] as Vector3
		var q02: float = minf(_tri_quality_score(p0, p1, p2), _tri_quality_score(p0, p2, p3))
		var q13: float = minf(_tri_quality_score(p1, p2, p3), _tri_quality_score(p1, p3, p0))
		if q02 >= q13:
			_push_oriented_road_tri(buf, p0, p1, p2, base_nrm, tint, uv2, clean[0]["c2"] as Vector4, clean[1]["c2"] as Vector4, clean[2]["c2"] as Vector4, wet)
			_push_oriented_road_tri(buf, p0, p2, p3, base_nrm, tint, uv2, clean[0]["c2"] as Vector4, clean[2]["c2"] as Vector4, clean[3]["c2"] as Vector4, wet)
		else:
			_push_oriented_road_tri(buf, p1, p2, p3, base_nrm, tint, uv2, clean[1]["c2"] as Vector4, clean[2]["c2"] as Vector4, clean[3]["c2"] as Vector4, wet)
			_push_oriented_road_tri(buf, p1, p3, p0, base_nrm, tint, uv2, clean[1]["c2"] as Vector4, clean[3]["c2"] as Vector4, clean[0]["c2"] as Vector4, wet)
		return

	# Orient polygon consistently in 2D XZ so ear clipping works cleanly on concave plaza rim arcs
	var area2: float = 0.0
	var cn: int = clean.size()
	for i: int in range(cn):
		var pa: Vector3 = clean[i]["p"] as Vector3
		var pb: Vector3 = clean[(i + 1) % cn]["p"] as Vector3
		area2 += pa.x * pb.z - pb.x * pa.z
	if absf(area2) < 1e-6:
		# Near-vertical skirt quad whose XZ projection collapses to a line: fan safely with oriented normals
		var pv0: Vector3 = clean[0]["p"] as Vector3
		var pc0: Vector4 = clean[0]["c2"] as Vector4
		for k: int in range(1, cn - 1):
			_push_oriented_road_tri(buf, pv0, clean[k]["p"] as Vector3, clean[k + 1]["p"] as Vector3, base_nrm, tint, uv2, pc0, clean[k]["c2"] as Vector4, clean[k + 1]["c2"] as Vector4, wet)
		return
	if area2 < 0.0:
		clean.reverse()

	var has_hit: bool = not hit_plaza.is_empty()
	var hc: Vector3 = hit_plaza["center"] as Vector3 if has_hit else Vector3.ZERO
	var r_hit: float = float(hit_plaza.get("r_out", 0.0)) if has_hit else 0.0

	# Convex unclipped polygons >= 5 verts use balanced centroid triangulation (zero sliver fans!)
	if not has_hit and cn >= 5:
		var is_convex: bool = true
		for i: int in range(cn):
			var prev_p: Vector3 = clean[(i - 1 + cn) % cn]["p"] as Vector3
			var cur_p: Vector3 = clean[i]["p"] as Vector3
			var nxt_p: Vector3 = clean[(i + 1) % cn]["p"] as Vector3
			if _cross_xz(prev_p, cur_p, nxt_p) < -1e-6:
				is_convex = false
				break
		if is_convex:
			var cp := Vector3.ZERO
			var cc := Vector4.ZERO
			for item: Dictionary in clean:
				cp += item["p"] as Vector3
				cc += item["c2"] as Vector4
			cp /= float(cn)
			cc /= float(cn)
			for i: int in range(cn):
				var d1: Dictionary = clean[i]
				var d2: Dictionary = clean[(i + 1) % cn]
				_push_oriented_road_tri(buf, cp, d1["p"] as Vector3, d2["p"] as Vector3, base_nrm, tint, uv2, cc, d1["c2"] as Vector4, d2["c2"] as Vector4, wet)
			return

	# Best-aspect-ratio 2D XZ ear clipping: avoids degenerate slivers AND never cuts across concave plaza rims!
	var work: Array[Dictionary] = clean.duplicate()
	var guard: int = work.size() * 2 + 4
	while work.size() > 3 and guard > 0:
		guard -= 1
		var m: int = work.size()
		var best_i: int = -1
		var best_score: float = -1.0
		for i: int in range(m):
			var pi_prev: int = (i - 1 + m) % m
			var pi_next: int = (i + 1) % m
			var p_prev: Vector3 = work[pi_prev]["p"] as Vector3
			var p_cur: Vector3 = work[i]["p"] as Vector3
			var p_next: Vector3 = work[pi_next]["p"] as Vector3
			var cxz: float = _cross_xz(p_prev, p_cur, p_next)
			if cxz <= 1e-7:
				continue
			if has_hit:
				var chord_mid: Vector3 = (p_prev + p_next) * 0.5
				if Vector2(chord_mid.x - hc.x, chord_mid.z - hc.z).length() < r_hit - 0.015:
					continue
			var contains_other: bool = false
			for j: int in range(m):
				if j == pi_prev or j == i or j == pi_next:
					continue
				if _point_in_tri_xz(work[j]["p"] as Vector3, p_prev, p_cur, p_next):
					contains_other = true
					break
			if contains_other:
				continue
			var score: float = _tri_quality_score(p_prev, p_cur, p_next)
			if score > best_score:
				best_score = score
				best_i = i

		# Relaxed fallback without chord-pad guard only if grazing numerical precision blocked strict ears
		if best_i < 0:
			for i: int in range(m):
				var pi_prev: int = (i - 1 + m) % m
				var pi_next: int = (i + 1) % m
				var p_prev: Vector3 = work[pi_prev]["p"] as Vector3
				var p_cur: Vector3 = work[i]["p"] as Vector3
				var p_next: Vector3 = work[pi_next]["p"] as Vector3
				if _cross_xz(p_prev, p_cur, p_next) <= 1e-8:
					continue
				var score: float = _tri_quality_score(p_prev, p_cur, p_next)
				if score > best_score:
					best_score = score
					best_i = i

		if best_i < 0:
			break
		var bi_prev: int = (best_i - 1 + m) % m
		var bi_next: int = (best_i + 1) % m
		_push_oriented_road_tri(
			buf,
			work[bi_prev]["p"] as Vector3, work[best_i]["p"] as Vector3, work[bi_next]["p"] as Vector3,
			base_nrm, tint, uv2,
			work[bi_prev]["c2"] as Vector4, work[best_i]["c2"] as Vector4, work[bi_next]["c2"] as Vector4,
			wet
		)
		work.remove_at(best_i)

	if work.size() == 3:
		_push_oriented_road_tri(
			buf,
			work[0]["p"] as Vector3, work[1]["p"] as Vector3, work[2]["p"] as Vector3,
			base_nrm, tint, uv2,
			work[0]["c2"] as Vector4, work[1]["c2"] as Vector4, work[2]["c2"] as Vector4,
			wet
		)


static func _clip_and_push_road_quad_outside_plazas(
	buf: V2ReliefBuffer,
	v00: Vector3, v01: Vector3, v11: Vector3, v10: Vector3,
	nrm: Vector3,
	tint: Color,
	uv2: Vector2,
	c2_00: Vector4, c2_01: Vector4, c2_11: Vector4, c2_10: Vector4,
	wet: float,
	plazas: Array[Dictionary],
	is_skirt_bottom: bool,
	metrics: Dictionary
) -> void:
	if plazas.is_empty():
		push_quad(buf, v00, v01, v11, v10, nrm, tint, uv2, c2_00, c2_01, c2_11, c2_10, wet)
		return

	# Quick reject when this quad is far from all segment-relevant plazas
	var near_any: bool = false
	var q_center: Vector3 = (v00 + v01 + v11 + v10) * 0.25
	var q_rad: float = maxf(
		maxf(q_center.distance_to(v00), q_center.distance_to(v01)),
		maxf(q_center.distance_to(v11), q_center.distance_to(v10))
	)
	for pl: Dictionary in plazas:
		var c: Vector3 = pl["center"] as Vector3
		var r_out: float = float(pl["r_out"])
		if Vector2(q_center.x - c.x, q_center.z - c.z).length() <= r_out + q_rad + PLAZA_THROAT_BLEND_M + 0.5:
			near_any = true
			break
	if not near_any:
		push_quad(buf, v00, v01, v11, v10, nrm, tint, uv2, c2_00, c2_01, c2_11, c2_10, wet)
		return

	var lat_w: float = maxf(v00.distance_to(v10), v01.distance_to(v11))
	var lat_divs: int = clampi(int(ceil(lat_w / 0.80)), 1, 6)
	var any_clipped: bool = false

	for li: int in range(lat_divs):
		var ua: float = float(li) / float(lat_divs)
		var ub: float = float(li + 1) / float(lat_divs)
		var p00: Vector3 = v00.lerp(v10, ua)
		var p01: Vector3 = v01.lerp(v11, ua)
		var p11: Vector3 = v01.lerp(v11, ub)
		var p10: Vector3 = v00.lerp(v10, ub)
		var q2_00: Vector4 = c2_00.lerp(c2_10, ua)
		var q2_01: Vector4 = c2_01.lerp(c2_11, ua)
		var q2_11: Vector4 = c2_01.lerp(c2_11, ub)
		var q2_10: Vector4 = c2_00.lerp(c2_10, ub)

		var poly: Array[Dictionary] = [
			{"p": p00, "c2": q2_00, "rim": false},
			{"p": p01, "c2": q2_01, "rim": false},
			{"p": p11, "c2": q2_11, "rim": false},
			{"p": p10, "c2": q2_10, "rim": false},
		]
		var hit_plaza: Dictionary = {}
		var sub_clipped: bool = false
		for pl: Dictionary in plazas:
			var c: Vector3 = pl["center"] as Vector3
			var r_clip: float = float(pl["r_out"]) + PLAZA_CLIP_RIM_PAD_M
			var res: Dictionary = _clip_poly_against_circle(poly, c.x, c.z, r_clip, c.y)
			poly = res["poly"] as Array[Dictionary]
			if bool(res["clipped"]):
				any_clipped = true
				sub_clipped = true
				hit_plaza = pl
			if poly.size() < 3:
				break
		if poly.size() < 3:
			continue

		# Blend elevation cleanly to match plaza outer apron at the rim, and ensure
		# every vertex satisfies dist_xz >= r_out + PLAZA_CLIP_RIM_PAD_M.
		for vi: int in range(poly.size()):
			var pv: Vector3 = poly[vi]["p"] as Vector3
			for pl: Dictionary in plazas:
				var c: Vector3 = pl["center"] as Vector3
				if absf(pv.y - c.y) <= 2.4:
					pv = _snap_vert_to_circle_xz(pv, c.x, c.z, float(pl["r_out"]) + PLAZA_CLIP_RIM_PAD_M)
			pv = _blend_vert_y_near_plazas(pv, plazas, is_skirt_bottom)
			poly[vi]["p"] = pv

		_triangulate_and_push_clipped_poly(buf, poly, nrm, tint, uv2, wet, hit_plaza, sub_clipped)

	if any_clipped:
		metrics["plaza_clipped_quads"] = int(metrics.get("plaza_clipped_quads", 0)) + 1


## Emits flush, tangent-flared dressed-stone throat aprons wherever a road endpoint
## meets a circular plaza perimeter, eliminating triangular rim gaps while keeping
## 100% of apron vertices strictly outside `outerRadiusM`.
static func _emit_plaza_throat_fillets(
	buf: V2ReliefBuffer,
	pts: Array[Vector3],
	rights: Array[Vector3],
	half_total: float,
	grade_id: float,
	clearance_idx: Dictionary,
	metrics: Dictionary
) -> void:
	if pts.size() < 2:
		return
	var endpoints: Array[Dictionary] = [
		{
			"ep": pts[0],
			"dir_into": (pts[0] - pts[1]),
			"right": rights[0],
		},
		{
			"ep": pts[pts.size() - 1],
			"dir_into": (pts[pts.size() - 1] - pts[pts.size() - 2]),
			"right": rights[rights.size() - 1],
		},
	]
	var uv2_throat := Vector2(float(KIT_ASHLAR_CEREMONIAL), float(KIT_SIDEWALK_FLAGSTONE))
	var throat_tint := Color(0.95, 0.94, 0.91, 0.12)
	var z_throat: float = float(ZONE_FRONTAGE)

	for ep_rec: Dictionary in endpoints:
		var ep: Vector3 = ep_rec["ep"] as Vector3
		var d_raw: Vector3 = ep_rec["dir_into"] as Vector3
		var dir2 := Vector2(d_raw.x, d_raw.z)
		if dir2.length_squared() < 1e-6:
			continue
		dir2 = dir2.normalized()
		var r_raw: Vector3 = ep_rec["right"] as Vector3
		var r2 := Vector2(r_raw.x, r_raw.z)
		if r2.length_squared() < 1e-6:
			r2 = Vector2(-dir2.y, dir2.x)
		else:
			r2 = r2.normalized()

		for pl: Dictionary in (clearance_idx.get("plazas", []) as Array):
			var c: Vector3 = pl["center"] as Vector3
			if absf(ep.y - c.y) > 2.2:
				continue
			var r_out: float = float(pl["r_out"])
			var r_rim: float = r_out + PLAZA_CLIP_RIM_PAD_M
			var c2 := Vector2(c.x, c.z)
			var ep2 := Vector2(ep.x, ep.z)
			var d_ep: float = ep2.distance_to(c2)
			if d_ep > r_out + half_total + 3.0 or d_ep < r_out * 0.45:
				continue

			var y_apron: float = c.y + 0.0075
			var n_strips: int = 14
			var half_span: float = half_total + PLAZA_THROAT_FLARE_M
			var back_pts: Array[Vector2] = []
			var rim_pts: Array[Vector2] = []

			for si: int in range(n_strips + 1):
				var u: float = float(si) / float(n_strips)
				var lat: float = lerpf(-half_span, half_span, u)
				var flare_excess: float = maxf(0.0, absf(lat) - half_total) / maxf(PLAZA_THROAT_FLARE_M, 0.01)
				var q_end: Vector2 = ep2 + r2 * lat - dir2 * (flare_excess * 1.45)
				var rel_q: Vector2 = q_end - c2
				var dq: float = rel_q.length()
				var q_back: Vector2 = q_end
				var q_rim: Vector2
				if dq < r_rim + 0.02:
					# Clipped side: step backward along -dir2 until right on r_rim
					var roots_b: Array[float] = _ray_circle_intersections_xz(
						Vector3(q_end.x, y_apron, q_end.y),
						Vector3(q_end.x - dir2.x * (half_span + r_out), y_apron, q_end.y - dir2.y * (half_span + r_out)),
						c.x, c.z, r_rim
					)
					if not roots_b.is_empty():
						var tb: float = roots_b[0]
						q_rim = q_end - dir2 * (tb * (half_span + r_out))
					else:
						q_rim = c2 + (rel_q.normalized() if dq > 1e-4 else Vector2(1.0, 0.0)) * r_rim
					q_back = q_rim - dir2 * (0.28 + flare_excess * 1.2)
				else:
					var rad_dir: Vector2 = rel_q / dq
					q_rim = c2 + rad_dir * r_rim
					# Cap throat radial reach so extreme oblique outer wings taper cleanly
					if dq > r_rim + half_total + 2.4:
						q_back = c2 + rad_dir * (r_rim + half_total + 2.4)
				# Hard guarantee: every throat vertex strictly outside r_rim
				if q_back.distance_to(c2) < r_rim:
					q_back = c2 + (q_back - c2).normalized() * r_rim
				if q_rim.distance_to(c2) < r_rim:
					q_rim = c2 + (q_rim - c2).normalized() * r_rim
				back_pts.append(q_back)
				rim_pts.append(q_rim)

			var emitted_any: bool = false
			for si: int in range(n_strips):
				var b0: Vector2 = back_pts[si]
				var b1: Vector2 = back_pts[si + 1]
				var r0: Vector2 = rim_pts[si]
				var r1: Vector2 = rim_pts[si + 1]
				if b0.distance_to(r0) < 0.03 and b1.distance_to(r1) < 0.03:
					continue
				var vb0 := Vector3(b0.x, y_apron, b0.y)
				var vb1 := Vector3(b1.x, y_apron, b1.y)
				var vr1 := Vector3(r1.x, y_apron, r1.y)
				var vr0 := Vector3(r0.x, y_apron, r0.y)
				push_quad(
					buf, vb0, vb1, vr1, vr0,
					Vector3.UP, throat_tint, uv2_throat,
					Vector4(b0.x - c.x, b0.y - c.z, z_throat, grade_id),
					Vector4(b1.x - c.x, b1.y - c.z, z_throat, grade_id),
					Vector4(r1.x - c.x, r1.y - c.z, z_throat, grade_id),
					Vector4(r0.x - c.x, r0.y - c.z, z_throat, grade_id),
					0.06
				)
				emitted_any = true
			if emitted_any:
				metrics["plaza_throat_fillets"] = int(metrics.get("plaza_throat_fillets", 0)) + 1


## Computes full angular entry-opening targets along a circular plaza rim for all
## approaching road mouths (including oblique approaches) so plaza rim curbs open
## cleanly across every road throat without placing blocks inside the carriageway.
static func collect_plaza_road_entry_angles(
	center: Vector3,
	r_outer_plaza: float,
	clearance_idx: Dictionary
) -> Array[float]:
	var angles: Array[float] = []
	var c2 := Vector2(center.x, center.z)
	for seg: Dictionary in (clearance_idx.get("road_segs", []) as Array):
		var sa: Vector3 = seg["a"] as Vector3
		var sb: Vector3 = seg["b"] as Vector3
		if absf(sa.y - center.y) > 2.5 and absf(sb.y - center.y) > 2.5:
			continue
		var dir2 := Vector2(sb.x - sa.x, sb.z - sa.z)
		if dir2.length_squared() < 1e-6:
			continue
		dir2 = dir2.normalized()
		var r2 := Vector2(-dir2.y, dir2.x)
		var half_w: float = float(seg.get("s_out", float(seg.get("k_out", 4.5)) + 1.8))
		for ep: Vector3 in [sa, sb]:
			var rel := Vector2(ep.x - center.x, ep.z - center.z)
			var d_ep: float = rel.length()
			if d_ep >= r_outer_plaza * 0.55 and d_ep <= r_outer_plaza + 12.0:
				angles.append(atan2(rel.y, rel.x))
				# Add left/right throat flank angles so oblique wide throats stay cleanly open
				for lat_f: float in [-0.72, -0.36, 0.36, 0.72]:
					var q: Vector2 = Vector2(ep.x, ep.z) + r2 * (lat_f * half_w)
					var rq: Vector2 = q - c2
					if rq.length() > 1.0:
						angles.append(atan2(rq.y, rq.x))
	return angles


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
	var hs: Dictionary = resolve_human_scale_cross_section(r, cs)
	var cw: float = float(hs["cw"])
	var cw_layer: int = int(cs.get("carriagewayLayer", KIT_COBBLE_COMMERCIAL))
	var gw: float = float(hs["gw"])
	var gw_layer: int = int(cs.get("gutterLayer", KIT_GUTTER_CHANNEL_STONE))
	var kw: float = float(hs["kw"])
	var kw_layer: int = int(cs.get("curbLayer", KIT_CURB_DRESSED_STONE))
	var sw: float = float(hs["sw"])
	var sw_layer: int = int(cs.get("sidewalkLayer", KIT_SIDEWALK_FLAGSTONE))
	var fw: float = float(hs["fw"])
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
	var gut_floor_tint := Color(0.54, 0.55, 0.59, 0.22)
	var gut_cheek_tint := Color(0.70, 0.70, 0.69, 0.20)
	var cw_crown_tint := Color(0.96, 0.95, 0.93, 0.08)
	var cw_rut_tint := Color(0.80, 0.80, 0.78, 0.22)
	var cw_shld_tint := Color(0.86, 0.85, 0.83, 0.18)
	var is_quay_corridor: bool = (cw_zone == ZONE_QUAY or kind in ["quay_promenade", "harbor_approach"])
	var quay_wet_boost: float = 0.36 if is_quay_corridor else 0.0

	# Outer left seal skirt
	bands.append({"d0": -f_out - 0.04, "d1": -f_out, "y0": -0.06, "y1": FRONTAGE_Y_M if fw > 0.01 else SIDEWALK_OUTER_Y_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": quay_wet_boost * 0.6})
	if fw > 0.01:
		bands.append({"d0": -f_out, "d1": -s_out, "y0": FRONTAGE_Y_M, "y1": FRONTAGE_Y_M,
			"pri": fw_layer, "sec": sw_layer, "zone": ZONE_FRONTAGE, "tint": fw_tint, "wet": quay_wet_boost * 0.45})
	if sw > 0.01:
		bands.append({"d0": -s_out, "d1": -k_out, "y0": SIDEWALK_OUTER_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": quay_wet_boost * 0.55})
	if kw > 0.01:
		bands.append({"d0": -k_out, "d1": -g_out - 0.04, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.14 + quay_wet_boost * 0.5, 0.90)})
		bands.append({"d0": -g_out - 0.04, "d1": -g_out, "y0": SIDEWALK_CURB_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.55 + quay_wet_boost * 0.5, 0.92)})
	if gw > 0.01:
		var g_mid_l: float = -g_out + gw * 0.38
		bands.append({"d0": -g_out, "d1": g_mid_l, "y0": GUTTER_INVERT_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.88})
		bands.append({"d0": g_mid_l, "d1": -hw, "y0": GUTTER_INVERT_Y_M, "y1": CARRIAGEWAY_SHOULDER_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.62})

	# 8-strip crowned & cart-rutted cobblestone carriageway (elevated wetness in ruts & quay aprons!)
	var cw_stations: Array[Array] = [
		[-1.00, CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, minf(0.24 + quay_wet_boost, 0.86)],
		[-0.72, CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, minf(0.08 + quay_wet_boost, 0.78)],
		[-0.46, CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, minf(0.56 + quay_wet_boost * 0.8, 0.90)],
		[-0.22, CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, minf(0.04 + quay_wet_boost * 0.85, 0.72)],
		[ 0.00, CARRIAGEWAY_CROWN_Y_M, cw_crown_tint, minf(0.02 + quay_wet_boost * 0.85, 0.70)],
		[ 0.22, CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, minf(0.04 + quay_wet_boost * 0.85, 0.72)],
		[ 0.46, CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, minf(0.56 + quay_wet_boost * 0.8, 0.90)],
		[ 0.72, CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, minf(0.08 + quay_wet_boost, 0.78)],
		[ 1.00, CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, minf(0.24 + quay_wet_boost, 0.86)],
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
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.62})
		bands.append({"d0": g_mid_r, "d1": g_out, "y0": GUTTER_INVERT_Y_M, "y1": GUTTER_INVERT_Y_M,
			"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.88})
	if kw > 0.01:
		bands.append({"d0": g_out, "d1": g_out + 0.04, "y0": GUTTER_INVERT_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.55 + quay_wet_boost * 0.5, 0.92)})
		bands.append({"d0": g_out + 0.04, "d1": k_out, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_CURB_Y_M,
			"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.14 + quay_wet_boost * 0.5, 0.90)})
	if sw > 0.01:
		bands.append({"d0": k_out, "d1": s_out, "y0": SIDEWALK_CURB_Y_M, "y1": SIDEWALK_OUTER_Y_M,
			"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": quay_wet_boost * 0.55})
	if fw > 0.01:
		bands.append({"d0": s_out, "d1": f_out, "y0": FRONTAGE_Y_M, "y1": FRONTAGE_Y_M,
			"pri": fw_layer, "sec": sw_layer, "zone": ZONE_FRONTAGE, "tint": fw_tint, "wet": quay_wet_boost * 0.45})
	# Outer right seal skirt
	bands.append({"d0": f_out, "d1": f_out + 0.04, "y0": FRONTAGE_Y_M if fw > 0.01 else SIDEWALK_OUTER_Y_M, "y1": -0.06,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": quay_wet_boost * 0.6})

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
		var seg_plazas: Array[Dictionary] = _find_relevant_plazas_for_segment(p_start, p_end, half_total, clearance_idx)
		var sub_steps: int = clampi(int(ceil(seg_len / (1.4 if not seg_plazas.is_empty() else 10.0))), 1, 96 if not seg_plazas.is_empty() else 28)

		# ------------------------------------------------------------------
		# 1. Emit Profiled Road Ribbon Quads (+ Parapets & Viaduct Piers)
		#    Strictly clipped outside every circular plaza perimeter!
		# ------------------------------------------------------------------
		for st: int in range(sub_steps):
			var ta: float = float(st) / float(sub_steps)
			var tb: float = float(st + 1) / float(sub_steps)
			var pa: Vector3 = p_start.lerp(p_end, ta)
			var pb: Vector3 = p_start.lerp(p_end, tb)
			var ra_raw: Vector3 = r_start.lerp(r_end, ta)
			var ra: Vector3 = ra_raw.normalized() if ra_raw.length_squared() > 1e-6 else r_start
			var rb_raw: Vector3 = r_start.lerp(r_end, tb)
			var rb: Vector3 = rb_raw.normalized() if rb_raw.length_squared() > 1e-6 else r_end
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
				var r_mid: Vector3 = (ra + rb).normalized() if (ra + rb).length_squared() > 1e-6 else ra
				var nrm: Vector3 = _compute_band_quad_normal(v00, v10, v01, r_mid, dy0, dy1)
				var b_pri: int = int(band["pri"])
				var b_sec: int = int(band["sec"])
				var b_zone: int = int(band["zone"])
				if seg_level and b_pri == 18:
					b_pri = KIT_ASHLAR_CEREMONIAL
					b_zone = ZONE_CARRIAGEWAY
				var zf: float = float(b_zone)
				# Vertical risers encode (s, y_m) in CUSTOM2.xy so texels never stretch
				var is_riser: bool = absf(dy1 - dy0) > absf(d1 - d0) * 1.15
				var is_outer_skirt: bool = (dy0 < -0.05 and dy1 >= 0.0) or (dy1 < -0.05 and dy0 >= 0.0)
				var u0: float = dy0 if is_riser else d0
				var u1: float = dy1 if is_riser else d1
				_clip_and_push_road_quad_outside_plazas(
					road_buf, v00, v01, v11, v10, nrm,
					band["tint"] as Color,
					Vector2(float(b_pri), float(b_sec)),
					Vector4(sa, u0, zf, grade_id),
					Vector4(sb, u0, zf, grade_id),
					Vector4(sb, u1, zf, grade_id),
					Vector4(sa, u1, zf, grade_id),
					float(band.get("wet", 0.0)),
					seg_plazas,
					is_outer_skirt,
					metrics
				)

			# Preserve continuous parapet cheek-walls for rampart_approach; grand_stair_spine,
			# bridge_span, and keep_causeway now receive sculpted 3D stepped parapets + newels below!
			if not seg_level and kind == "rampart_approach":
				var para_h: float = 0.58
				var para_w: float = 0.44
				var para_edge: float = k_out + para_w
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
					if not seg_plazas.is_empty():
						if point_in_any_plaza(a_in, clearance_idx, 0.35) or point_in_any_plaza(b_in, clearance_idx, 0.35) or point_in_any_plaza(a_out, clearance_idx, 0.35) or point_in_any_plaza(b_out, clearance_idx, 0.35):
							continue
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
				var wall_half_w: float = (half_total - 0.035) if kind in ["grand_stair_spine", "bridge_span", "keep_causeway"] else half_total
				var lt0: Vector3 = pa - ra * wall_half_w + Vector3(0.0, 0.004, 0.0)
				var lt1: Vector3 = pb - rb * wall_half_w + Vector3(0.0, 0.004, 0.0)
				var lb0: Vector3 = lt0 - Vector3(0.0, skirt_drop, 0.0)
				var lb1: Vector3 = lt1 - Vector3(0.0, skirt_drop, 0.0)
				var left_in_plaza: bool = (not seg_plazas.is_empty()) and (point_in_any_plaza(lt0, clearance_idx, 0.25) or point_in_any_plaza(lt1, clearance_idx, 0.25))
				if not left_in_plaza:
					push_quad(road_buf, lt0, lt1, lb1, lb0, -ra, wall_tint, uv2_wall,
						Vector4(sa, lt0.y, float(ZONE_NATURAL), 1.0), Vector4(sb, lt1.y, float(ZONE_NATURAL), 1.0),
						Vector4(sb, lb1.y, float(ZONE_NATURAL), 1.0), Vector4(sa, lb0.y, float(ZONE_NATURAL), 1.0))
				var rt0: Vector3 = pa + ra * wall_half_w + Vector3(0.0, 0.004, 0.0)
				var rt1: Vector3 = pb + rb * wall_half_w + Vector3(0.0, 0.004, 0.0)
				var rb0: Vector3 = rt0 - Vector3(0.0, skirt_drop, 0.0)
				var rb1: Vector3 = rt1 - Vector3(0.0, skirt_drop, 0.0)
				var right_in_plaza: bool = (not seg_plazas.is_empty()) and (point_in_any_plaza(rt0, clearance_idx, 0.25) or point_in_any_plaza(rt1, clearance_idx, 0.25))
				if not right_in_plaza:
					push_quad(road_buf, rt1, rt0, rb0, rb1, ra, wall_tint, uv2_wall,
						Vector4(sb, rt1.y, float(ZONE_NATURAL), 1.0), Vector4(sa, rt0.y, float(ZONE_NATURAL), 1.0),
						Vector4(sa, rb0.y, float(ZONE_NATURAL), 1.0), Vector4(sb, rb1.y, float(ZONE_NATURAL), 1.0))
				var pier_stride: int = 8 if not seg_plazas.is_empty() else 2
				if st % pier_stride == 0:
					var p_mid: Vector3 = pa.lerp(pb, 0.5)
					var r_mid_raw: Vector3 = ra.lerp(rb, 0.5)
					var r_mid: Vector3 = r_mid_raw.normalized() if r_mid_raw.length_squared() > 1e-6 else ra
					var f_mid_raw: Vector3 = pb - pa
					var f_mid: Vector3 = f_mid_raw.normalized() if f_mid_raw.length_squared() > 1e-6 else dir_f_seg
					for side_p: float in [-1.0, 1.0]:
						var pc: Vector3 = p_mid + r_mid * (side_p * (half_total + 0.35))
						if not seg_plazas.is_empty() and point_in_any_plaza(pc, clearance_idx, 1.45):
							continue
						push_beveled_box(road_buf, pc, f_mid, r_mid * side_p, 1.7, 1.1,
							-skirt_drop, 0.02 if kind in ["grand_stair_spine", "bridge_span", "keep_causeway"] else 0.15,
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
					if point_in_any_plaza(cb_pos, clearance_idx, 0.90):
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
						if not point_in_any_plaza(gp, clearance_idx, 0.95) and not point_in_other_road_carriageway(gp, rid, clearance_idx, 0.4) and not point_inside_building_xz(gp, clearance_idx, 0.3):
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
		if kind != "grand_stair_spine" and not is_stair_run and seg_slope <= 0.08:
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

		# ------------------------------------------------------------------
		# 7. Wave 6 Polish #5: Grand-Stair Stepped Cheek Walls, Newel Piers &
		#    Bridge-Span / Keep-Causeway Parapet Capstones, Scuppers & Wheel-Guards
		# ------------------------------------------------------------------
		if kind in ["grand_stair_spine", "bridge_span", "keep_causeway"]:
			_emit_grand_stair_and_bridge_parapets(
				relief_buf, rid, kind,
				p_start, p_end, dir_f_seg, dir_r_seg, half_total,
				grade_id, road_profile, use_road_profile, clearance_idx, metrics
			)

		# ------------------------------------------------------------------
		# 8. Wave 6 Polish #5: Harbour Quay Coping, Fender Pilings, Rub-Rails &
		#    Cast-Iron Mooring Bollards on quay_promenade & harbor_approach
		# ------------------------------------------------------------------
		if kind in ["quay_promenade", "harbor_approach"] and seg_slope <= 0.06 and seg_horiz_len >= 8.0:
			var quay_sides: Array[int] = _detect_quay_open_sides(pts, rights, kind, clearance_idx)
			var is_direct_water_drop: bool = (kind == "harbor_approach" or rid.contains("riverbank") or rid.contains("causeway"))
			var coping_tint: Color = road_profile.get("coping_tint", Color(0.92, 0.91, 0.87, 0.14)) as Color if use_road_profile else Color(0.92, 0.91, 0.87, 0.14)
			var skip_cross_ranges: Array = []
			for cs_s: float in crossing_local_s:
				skip_cross_ranges.append(Vector2(cs_s - 2.4, cs_s + 2.4))
			var edge_specs: Array[Dictionary] = []
			for q_side: int in quay_sides:
				var sf: float = float(q_side)
				var e_a: Vector3 = p_start + dir_r_seg * (sf * half_total)
				var e_b: Vector3 = p_end + dir_r_seg * (sf * half_total)
				edge_specs.append({
					"id": "%s_s%d_q%d" % [rid, seg_i, q_side],
					"a": e_a,
					"b": e_b,
					"dir_out": dir_r_seg * sf,
					"with_fenders": is_direct_water_drop,
					"with_promenade_fenders": not is_direct_water_drop,
					"with_recesses": is_direct_water_drop,
					"with_bollards": true,
					"drop_m": 3.4,
					"grade_id": grade_id,
					"stone_tint": coping_tint,
					"self_road_id": rid,
					"skip_ranges": skip_cross_ranges,
				})
			var q_built: Dictionary = build_waterfront_quay_edge_buffer(edge_specs, clearance_idx)
			var q_buf: V2ReliefBuffer = q_built["buffer"] as V2ReliefBuffer
			var base_v: int = relief_buf.pos.size()
			relief_buf.pos.append_array(q_buf.pos)
			relief_buf.nrm.append_array(q_buf.nrm)
			relief_buf.col.append_array(q_buf.col)
			relief_buf.uv.append_array(q_buf.uv)
			relief_buf.uv2.append_array(q_buf.uv2)
			relief_buf.c0.append_array(q_buf.c0)
			relief_buf.c1.append_array(q_buf.c1)
			relief_buf.c2.append_array(q_buf.c2)
			for qi: int in q_buf.idx:
				relief_buf.idx.append(base_v + qi)
			merge_metrics(metrics, q_built["metrics"] as Dictionary)

		road_segments += 1

	_emit_plaza_throat_fillets(road_buf, pts, rights, half_total, grade_id, clearance_idx, metrics)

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
	reserved_ring: Dictionary = {},
	clearance_idx: Dictionary = {}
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
		if not blocked and not clearance_idx.is_empty():
			blocked = point_in_stair_or_steep_ramp_xz(Vector3(p_xz.x, cy + 0.008, p_xz.y), clearance_idx, 0.95, 0.08)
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
		var b_pos := Vector3(b_xz.x, cy + 0.008, b_xz.y)
		if has_reserved:
			var dist_c: float = b_xz.distance_to(Vector2(cx, cz))
			if dist_c + 0.25 > res_in and dist_c - 0.25 < res_out:
				continue
		if _point_near_obstacles(b_xz, 0.95, obstacles_xz):
			continue
		if not clearance_idx.is_empty() and point_in_stair_or_steep_ramp_xz(b_pos, clearance_idx, 1.15, 0.08):
			continue
		var too_close: bool = false
		for pb: Vector2 in placed_bollards:
			if pb.distance_to(b_xz) < 2.2:
				too_close = true
				break
		if too_close:
			continue
		placed_bollards.append(b_xz)
		_emit_curb_bollard(buf, b_pos, grade_id)
		metrics["bollard_count"] = int(metrics["bollard_count"]) + 1
		metrics["plaza_bollard_count"] = int(metrics["plaza_bollard_count"]) + 1

	metrics["relief_triangles"] = buf.idx.size() / 3
	return {
		"buffer": buf,
		"metrics": metrics,
	}


# ============================================================================
# Wave 6 Visual Polish #4: Live SeedWorldMain Urban Commercial Street 3D Relief
# ============================================================================

static func sample_live_carriageway_y_offset(abs_d: float, hw: float) -> float:
	var u: float = clampf(abs_d / maxf(hw, 0.5), 0.0, 1.0)
	if u <= 0.22:
		return lerpf(LIVE_CARRIAGEWAY_CROWN_Y_M, LIVE_CARRIAGEWAY_INNER_FLANK_Y_M, u / 0.22)
	if u <= 0.46:
		return lerpf(LIVE_CARRIAGEWAY_INNER_FLANK_Y_M, LIVE_CARRIAGEWAY_RUT_TROUGH_Y_M, (u - 0.22) / 0.24)
	if u <= 0.72:
		return lerpf(LIVE_CARRIAGEWAY_RUT_TROUGH_Y_M, LIVE_CARRIAGEWAY_RUT_RIDGE_Y_M, (u - 0.46) / 0.26)
	return lerpf(LIVE_CARRIAGEWAY_RUT_RIDGE_Y_M, LIVE_CARRIAGEWAY_SHOULDER_Y_M, (u - 0.72) / 0.28)


static func _emit_compact_sawhorse_barrier(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_long: Vector3,
	dir_cross: Vector3,
	grade_id: float,
	bar_len: float = 1.32
) -> void:
	if bar_len >= 1.58:
		_emit_sawhorse_barrier(buf, base_pos, dir_long, dir_cross, grade_id)
		return
	var oak_tint := Color(0.86, 0.56, 0.30, 0.0)
	var oak_dark := Color(0.64, 0.40, 0.22, 0.0)
	var amber_warn := Color(1.52, 1.02, 0.26, 0.0)
	var dark_stripe := Color(0.28, 0.28, 0.30, 0.0)
	var iron_strap := Color(0.42, 0.44, 0.48, 0.0)

	var leg_x: float = bar_len * 0.34
	var foot_spread: float = 0.28
	var top_h: float = BARRIER_HEIGHT_M

	for sx: float in [-1.0, 1.0]:
		var anchor_p: Vector3 = base_pos + dir_long * (sx * leg_x)
		var apex_f: Vector3 = anchor_p + dir_cross * 0.036 + Vector3(0.0, top_h - 0.02, 0.0)
		var apex_b: Vector3 = anchor_p - dir_cross * 0.036 + Vector3(0.0, top_h - 0.02, 0.0)
		var foot_f: Vector3 = anchor_p + dir_cross * foot_spread + Vector3(0.0, -0.06, 0.0)
		var foot_b: Vector3 = anchor_p - dir_cross * foot_spread + Vector3(0.0, -0.06, 0.0)
		push_beam(buf, foot_f, apex_f, 0.040, 0.040, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_tint, grade_id)
		push_beam(buf, foot_b, apex_b, 0.040, 0.040, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_dark, grade_id)
		var brace_f: Vector3 = anchor_p + dir_cross * (foot_spread * 0.68) + Vector3(0.0, 0.25, 0.0)
		var brace_b: Vector3 = anchor_p - dir_cross * (foot_spread * 0.68) + Vector3(0.0, 0.25, 0.0)
		push_beam(buf, brace_b, brace_f, 0.032, 0.028, KIT_SOIL, KIT_SOIL, ZONE_NATURAL, oak_dark, grade_id)
		push_beveled_box(buf, anchor_p, dir_long, dir_cross, 0.10, 0.12,
			top_h - 0.05, top_h + 0.02, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_strap, grade_id, 0.008)

	var stripe_cnt: int = 5
	var seg_l: float = bar_len / float(stripe_cnt)
	for si: int in range(stripe_cnt):
		var off_l: float = (float(si) + 0.5 - float(stripe_cnt) * 0.5) * seg_l
		var is_amber: bool = (si % 2 == 0)
		var sc: Color = amber_warn if is_amber else dark_stripe
		var sk: int = KIT_ASHLAR_CEREMONIAL if is_amber else KIT_GUTTER_IRON_GRATE
		var p_seg: Vector3 = base_pos + dir_long * off_l + dir_cross * 0.058
		push_beveled_box(buf, p_seg, dir_long, dir_cross, seg_l - 0.005, 0.058,
			0.62, top_h - 0.02, sk, sk, ZONE_CURB, sc, grade_id, 0.007)

	push_beveled_box(buf, base_pos + dir_cross * 0.072, dir_long, dir_cross, bar_len - 0.10, 0.050,
		0.34, 0.45, KIT_SOIL, KIT_FRONTAGE_APRON_TILE, ZONE_NATURAL, oak_tint, grade_id, 0.007)

	# Stacked spare dressed granite curbstones beside the sawhorse
	var stack_p: Vector3 = base_pos - dir_cross * 0.34 + dir_long * 0.18
	push_beveled_box(buf, stack_p, dir_long, dir_cross, 0.62, 0.22,
		-0.05, 0.13, KIT_CURB_DRESSED_STONE, KIT_QUAY_HARBOR_SLAB, ZONE_CURB, Color(0.92, 0.90, 0.86, 0.14), grade_id, 0.020)
	push_beveled_box(buf, stack_p + dir_long * 0.05 - dir_cross * 0.02, dir_long, dir_cross, 0.54, 0.20,
		0.13, 0.26, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, Color(0.98, 0.96, 0.92, 0.10), grade_id, 0.020)


static func _emit_live_tactile_crossing(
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
	var bar_tint := Color(1.12, 1.09, 1.03, 0.08)
	var rib_tint := Color(1.15, 1.10, 1.00, 0.06)
	var ramp_tint := Color(0.96, 0.94, 0.90, 0.12)

	# 1. Parallel proud chiseled granite crosswalk bars (+0.046m above crowned carriageway)
	var usable_w: float = maxf(hw * 2.0 - 0.38, 1.8)
	var bar_cnt: int = clampi(int(round(usable_w / 0.78)), 4, 7)
	var pitch_w: float = usable_w / float(bar_cnt)
	var bar_wid: float = clampf(pitch_w * 0.58, 0.36, 0.54)
	var bar_len: float = clampf(hw * 1.12, 1.65, 2.15)
	for bi: int in range(bar_cnt):
		var frac: float = (float(bi) + 0.5) / float(bar_cnt) - 0.5
		var d_off: float = frac * usable_w
		var local_y: float = sample_live_carriageway_y_offset(absf(d_off), hw)
		var bp: Vector3 = center_pos + dir_r * d_off + Vector3(0.0, local_y, 0.0)
		push_beveled_box(buf, bp, dir_f, dir_r, bar_len, bar_wid,
			-0.06, TACTILE_CROSSWALK_HEIGHT_M, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CROSSING, bar_tint, grade_id, 0.024, 0.0)
		metrics["tactile_rib_count"] = int(metrics["tactile_rib_count"]) + 1

	# 2. Sloped pedestrian kerb-cut ramps + 3-rib tactile guidance strips on BOTH sidewalks
	for side_s: float in [-1.0, 1.0]:
		var out_r: Vector3 = dir_r * side_s
		var ramp_w: float = clampf(bar_len * 0.80, 1.25, 1.60)
		var r_in_d: float = g_out - 0.03
		var r_out_d: float = k_out + minf(maxf(sw * 0.45, 0.18), 0.58)
		var p_in0: Vector3 = center_pos + out_r * r_in_d - dir_f * (ramp_w * 0.5) + Vector3(0.0, LIVE_GUTTER_INVERT_Y_M + 0.020, 0.0)
		var p_in1: Vector3 = center_pos + out_r * r_in_d + dir_f * (ramp_w * 0.5) + Vector3(0.0, LIVE_GUTTER_INVERT_Y_M + 0.020, 0.0)
		var p_out0: Vector3 = center_pos + out_r * r_out_d - dir_f * (ramp_w * 0.5) + Vector3(0.0, LIVE_SIDEWALK_CURB_Y_M + 0.008, 0.0)
		var p_out1: Vector3 = center_pos + out_r * r_out_d + dir_f * (ramp_w * 0.5) + Vector3(0.0, LIVE_SIDEWALK_CURB_Y_M + 0.008, 0.0)
		var ramp_n: Vector3 = (Vector3.UP - out_r * 0.24).normalized()
		var uv2_ramp := Vector2(float(KIT_CURB_DRESSED_STONE), float(KIT_SIDEWALK_FLAGSTONE))
		push_quad(buf, p_in0, p_in1, p_out1, p_out0, ramp_n, ramp_tint, uv2_ramp,
			Vector4(0.0, r_in_d, float(ZONE_CROSSING), grade_id),
			Vector4(ramp_w, r_in_d, float(ZONE_CROSSING), grade_id),
			Vector4(ramp_w, r_out_d, float(ZONE_CROSSING), grade_id),
			Vector4(0.0, r_out_d, float(ZONE_CROSSING), grade_id), 0.08)

		for ef: float in [-1.0, 1.0]:
			var f_edge: Vector3 = dir_f * (ef * ramp_w * 0.5)
			var f_flare: Vector3 = dir_f * (ef * (ramp_w * 0.5 + 0.30))
			var c_bot: Vector3 = center_pos + out_r * r_in_d + f_edge + Vector3(0.0, LIVE_GUTTER_INVERT_Y_M + 0.020, 0.0)
			var c_top_in: Vector3 = center_pos + out_r * r_out_d + f_edge + Vector3(0.0, LIVE_SIDEWALK_CURB_Y_M + 0.008, 0.0)
			var c_top_fl: Vector3 = center_pos + out_r * r_in_d + f_flare + Vector3(0.0, LIVE_CURB_TOP_Y_M, 0.0)
			var cheek_n: Vector3 = (Vector3.UP - dir_f * (ef * 0.40) - out_r * 0.18).normalized()
			push_tri(buf, c_bot, c_top_in, c_top_fl, cheek_n, ramp_tint, uv2_ramp,
				Vector4(0.0, 0.0, float(ZONE_CURB), grade_id),
				Vector4(0.4, 0.4, float(ZONE_CURB), grade_id),
				Vector4(0.35, 0.0, float(ZONE_CURB), grade_id), 0.05)

		metrics["kerb_cut_ramp_count"] = int(metrics["kerb_cut_ramp_count"]) + 1

		# 3 proud tactile stone warning guidance ribs behind kerb-cut landing
		var rib_start_d: float = r_out_d + 0.08
		var rib_max_d: float = k_out + maxf(sw, 0.38) - 0.06
		for ri: int in range(3):
			var rib_d: float = rib_start_d + float(ri) * 0.12
			if rib_d > rib_max_d:
				break
			var rib_p: Vector3 = center_pos + out_r * rib_d + Vector3(0.0, LIVE_SIDEWALK_CURB_Y_M, 0.0)
			push_beveled_box(buf, rib_p, dir_f, dir_r, ramp_w, 0.072,
				-0.02, TACTILE_RIB_HEIGHT_M, KIT_ASHLAR_CEREMONIAL, KIT_CROSSING_SETT, ZONE_CROSSING, rib_tint, grade_id, 0.012, 0.0)
			metrics["tactile_rib_count"] = int(metrics["tactile_rib_count"]) + 1

	metrics["crosswalk_count"] = int(metrics["crosswalk_count"]) + 1


## Builds true-3D profiled commercial/urban street micro-relief for live SeedWorldMain
## corridors (curbed_above datum so zero z-fighting ever occurs over live street decks or
## terraces, and strictly skipping V5PlazaRuntime plaza footprints and building footprints).
static func build_live_urban_street_relief_buffer(
	street_spec: Dictionary,
	sample_deck_y: Callable,
	clearance_idx: Dictionary
) -> Dictionary:
	var road_buf := V2ReliefBuffer.new()
	var relief_buf := V2ReliefBuffer.new()
	var metrics: Dictionary = empty_metrics()
	metrics["curb_height_m"] = LIVE_CURB_TOP_Y_M - LIVE_GUTTER_INVERT_Y_M
	metrics["gutter_depth_m"] = LIVE_CARRIAGEWAY_SHOULDER_Y_M - LIVE_GUTTER_INVERT_Y_M
	metrics["crown_height_m"] = LIVE_CARRIAGEWAY_CROWN_Y_M - LIVE_CARRIAGEWAY_SHOULDER_Y_M

	var rid: String = str(street_spec.get("id", "live_street"))
	var rid_hash: int = hash_str(rid)
	var kind: String = str(street_spec.get("kind", "commercial_street"))
	var pts_xz_raw: Array = street_spec.get("pts_xz", []) as Array
	if pts_xz_raw.size() < 2:
		return {"road_buffer": road_buf, "relief_buffer": relief_buf, "metrics": metrics}

	var cw: float = maxf(float(street_spec.get("cw", 3.44)), 2.2)
	var gw: float = clampf(float(street_spec.get("gw", 0.36)), 0.26, 0.52)
	var kw: float = clampf(float(street_spec.get("kw", 0.28)), 0.22, 0.42)
	var sw: float = clampf(float(street_spec.get("sw", 0.42)), 0.20, 1.50)
	var hw: float = cw * 0.5
	var g_out: float = hw + gw
	var k_out: float = g_out + kw
	var s_out: float = k_out + sw
	var grade_id: float = 0.0 if bool(street_spec.get("is_ceremonial", false)) else 1.0
	var cw_layer: int = int(street_spec.get("cw_layer", KIT_ASHLAR_CEREMONIAL if grade_id < 0.5 else KIT_COBBLE_COMMERCIAL))
	var gw_layer: int = KIT_GUTTER_CHANNEL_STONE
	var kw_layer: int = KIT_CURB_DRESSED_STONE
	var sw_layer: int = KIT_SIDEWALK_FLAGSTONE
	var cw_zone: int = ZONE_QUAY if kind == "quay_promenade" else ZONE_CARRIAGEWAY
	var elev_a: float = float(street_spec.get("elev_a", 12.0))
	var elev_b: float = float(street_spec.get("elev_b", elev_a))
	var max_grade: float = float(street_spec.get("max_grade", 0.14))
	var min_bld_margin: float = float(street_spec.get("min_building_margin", 0.85))
	var min_prop_margin: float = float(street_spec.get("min_prop_margin", 1.15))

	var sw_tint := Color(0.96, 0.95, 0.92, 0.14)
	var curb_back_tint := Color(0.72, 0.70, 0.67, 0.22)
	var gut_floor_tint := Color(0.52, 0.54, 0.58, 0.22)
	var gut_cheek_tint := Color(0.70, 0.70, 0.69, 0.20)
	var cw_crown_tint := Color(0.96, 0.95, 0.93, 0.08)
	var cw_rut_tint := Color(0.80, 0.80, 0.78, 0.22)
	var cw_shld_tint := Color(0.86, 0.85, 0.83, 0.18)
	var live_quay_boost: float = 0.34 if (cw_zone == ZONE_QUAY) else 0.0

	var bands: Array[Dictionary] = []
	# Left outer watertight skirt anchored -0.14m into deck
	bands.append({"d0": -s_out - 0.03, "d1": -s_out, "y0": LIVE_DECK_SKIRT_DROP_M, "y1": LIVE_SIDEWALK_OUTER_Y_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": live_quay_boost * 0.5})
	bands.append({"d0": -s_out, "d1": -k_out, "y0": LIVE_SIDEWALK_OUTER_Y_M, "y1": LIVE_SIDEWALK_CURB_Y_M,
		"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": live_quay_boost * 0.45})
	bands.append({"d0": -k_out, "d1": -g_out - 0.03, "y0": LIVE_SIDEWALK_CURB_Y_M, "y1": LIVE_SIDEWALK_CURB_Y_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.14 + live_quay_boost * 0.5, 0.88)})
	bands.append({"d0": -g_out - 0.03, "d1": -g_out, "y0": LIVE_SIDEWALK_CURB_Y_M, "y1": LIVE_GUTTER_INVERT_Y_M,
		"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.55 + live_quay_boost * 0.5, 0.92)})
	var g_mid_l: float = -g_out + gw * 0.40
	bands.append({"d0": -g_out, "d1": g_mid_l, "y0": LIVE_GUTTER_INVERT_Y_M, "y1": LIVE_GUTTER_INVERT_Y_M,
		"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.88})
	bands.append({"d0": g_mid_l, "d1": -hw, "y0": LIVE_GUTTER_INVERT_Y_M, "y1": LIVE_CARRIAGEWAY_SHOULDER_Y_M,
		"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.62})

	var cw_stations: Array[Array] = [
		[-1.00, LIVE_CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, minf(0.24 + live_quay_boost, 0.84)],
		[-0.72, LIVE_CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, minf(0.08 + live_quay_boost, 0.76)],
		[-0.46, LIVE_CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, minf(0.56 + live_quay_boost * 0.8, 0.90)],
		[-0.22, LIVE_CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, minf(0.04 + live_quay_boost * 0.8, 0.70)],
		[ 0.00, LIVE_CARRIAGEWAY_CROWN_Y_M, cw_crown_tint, minf(0.02 + live_quay_boost * 0.8, 0.68)],
		[ 0.22, LIVE_CARRIAGEWAY_INNER_FLANK_Y_M, cw_crown_tint, minf(0.04 + live_quay_boost * 0.8, 0.70)],
		[ 0.46, LIVE_CARRIAGEWAY_RUT_TROUGH_Y_M, cw_rut_tint, minf(0.56 + live_quay_boost * 0.8, 0.90)],
		[ 0.72, LIVE_CARRIAGEWAY_RUT_RIDGE_Y_M, cw_shld_tint, minf(0.08 + live_quay_boost, 0.76)],
		[ 1.00, LIVE_CARRIAGEWAY_SHOULDER_Y_M, cw_shld_tint, minf(0.24 + live_quay_boost, 0.84)],
	]
	for ci: int in range(cw_stations.size() - 1):
		var st_a: Array = cw_stations[ci]
		var st_b: Array = cw_stations[ci + 1]
		bands.append({
			"d0": float(st_a[0]) * hw,
			"d1": float(st_b[0]) * hw,
			"y0": float(st_a[1]),
			"y1": float(st_b[1]),
			"pri": cw_layer,
			"sec": gw_layer,
			"zone": cw_zone,
			"tint": (st_a[2] as Color).lerp(st_b[2] as Color, 0.5),
			"wet": 0.5 * (float(st_a[3]) + float(st_b[3])),
		})

	var g_mid_r: float = g_out - gw * 0.40
	bands.append({"d0": hw, "d1": g_mid_r, "y0": LIVE_CARRIAGEWAY_SHOULDER_Y_M, "y1": LIVE_GUTTER_INVERT_Y_M,
		"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_cheek_tint, "wet": 0.62})
	bands.append({"d0": g_mid_r, "d1": g_out, "y0": LIVE_GUTTER_INVERT_Y_M, "y1": LIVE_GUTTER_INVERT_Y_M,
		"pri": gw_layer, "sec": cw_layer, "zone": ZONE_GUTTER, "tint": gut_floor_tint, "wet": 0.88})
	bands.append({"d0": g_out, "d1": g_out + 0.03, "y0": LIVE_GUTTER_INVERT_Y_M, "y1": LIVE_SIDEWALK_CURB_Y_M,
		"pri": kw_layer, "sec": gw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.55 + live_quay_boost * 0.5, 0.92)})
	bands.append({"d0": g_out + 0.03, "d1": k_out, "y0": LIVE_SIDEWALK_CURB_Y_M, "y1": LIVE_SIDEWALK_CURB_Y_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": minf(0.14 + live_quay_boost * 0.5, 0.88)})
	bands.append({"d0": k_out, "d1": s_out, "y0": LIVE_SIDEWALK_CURB_Y_M, "y1": LIVE_SIDEWALK_OUTER_Y_M,
		"pri": sw_layer, "sec": kw_layer, "zone": ZONE_SIDEWALK, "tint": sw_tint, "wet": live_quay_boost * 0.45})
	# Right outer watertight skirt anchored -0.14m into deck
	bands.append({"d0": s_out, "d1": s_out + 0.03, "y0": LIVE_SIDEWALK_OUTER_Y_M, "y1": LIVE_DECK_SKIRT_DROP_M,
		"pri": kw_layer, "sec": sw_layer, "zone": ZONE_CURB, "tint": curb_back_tint, "wet": live_quay_boost * 0.5})

	var total_len: float = 0.0
	var pts2: Array[Vector2] = []
	for pv: Variant in pts_xz_raw:
		if pv is Vector2:
			pts2.append(pv as Vector2)
		elif pv is Array and (pv as Array).size() >= 2:
			pts2.append(Vector2(float((pv as Array)[0]), float((pv as Array)[1])))
	for i: int in range(pts2.size() - 1):
		total_len += pts2[i].distance_to(pts2[i + 1])
	if total_len < 6.0:
		return {"road_buffer": road_buf, "relief_buffer": relief_buf, "metrics": metrics}

	var max_barriers: int = maxi(2, int(ceil(total_len / 46.0)))
	var placed_barriers: int = 0
	var prev_bollard_by_side: Dictionary = {-1: Vector3.ZERO, 1: Vector3.ZERO}
	var has_prev_bollard: Dictionary = {-1: false, 1: false}
	var s_accum: float = 0.0

	for seg_i: int in range(pts2.size() - 1):
		var a2: Vector2 = pts2[seg_i]
		var b2: Vector2 = pts2[seg_i + 1]
		var seg_len: float = a2.distance_to(b2)
		if seg_len < 4.0:
			continue
		var seg_barriers: int = 0
		var f2: Vector2 = (b2 - a2) / seg_len
		var dir_f := Vector3(f2.x, 0.0, f2.y)
		var dir_r := Vector3(-f2.y, 0.0, f2.x)

		# Sample exact live street deck height at ~2.0m stations
		var st_cnt: int = clampi(int(ceil(seg_len / 2.0)), 2, 96)
		var st_pts: Array[Vector3] = []
		var st_valid: Array[bool] = []
		st_pts.resize(st_cnt + 1)
		st_valid.resize(st_cnt + 1)
		for si: int in range(st_cnt + 1):
			var frac: float = float(si) / float(st_cnt)
			var p2: Vector2 = a2.lerp(b2, frac)
			var g_t: float = clampf((s_accum + frac * seg_len) / maxf(total_len, 1.0), 0.0, 1.0)
			var ref_y: float = lerpf(elev_a, elev_b, g_t)
			var yc: float = float(sample_deck_y.call(p2.x, p2.y, ref_y))
			var yl: float = float(sample_deck_y.call(p2.x - dir_r.x * (hw * 0.55), p2.y - dir_r.z * (hw * 0.55), yc))
			var yr: float = float(sample_deck_y.call(p2.x + dir_r.x * (hw * 0.55), p2.y + dir_r.z * (hw * 0.55), yc))
			# Keep local cross-fall bounded so minor lateral voxel steps never spike the carriageway
			var y_eff: float = yc
			if absf(yl - yc) <= 0.16:
				y_eff = maxf(y_eff, yl)
			if absf(yr - yc) <= 0.16:
				y_eff = maxf(y_eff, yr)
			var p3 := Vector3(p2.x, y_eff, p2.y)
			st_pts[si] = p3
			var ok_s: bool = (
				not point_in_any_plaza(p3, clearance_idx, s_out + 1.8)
				and not point_inside_building_xz(p3, clearance_idx, hw * 0.45)
			)
			st_valid[si] = ok_s

		# Bidirectional upper-envelope ramp smoothing: never sinks below raw deck/terrain chunks
		# while eliminating abrupt chunk-boundary step cliffs (> 6.8% grade) across streets!
		var step_d: float = maxf(seg_len / float(st_cnt), 0.25)
		var env_step: float = minf(max_grade * 0.55, 0.068) * step_d
		var smooth_y: Array[float] = []
		smooth_y.resize(st_cnt + 1)
		for si: int in range(st_cnt + 1):
			smooth_y[si] = st_pts[si].y
		for si: int in range(1, st_cnt + 1):
			if st_valid[si - 1] and st_valid[si] and absf(smooth_y[si] - smooth_y[si - 1]) <= 1.2:
				smooth_y[si] = maxf(smooth_y[si], smooth_y[si - 1] - env_step)
		for si: int in range(st_cnt - 1, -1, -1):
			if st_valid[si + 1] and st_valid[si] and absf(smooth_y[si] - smooth_y[si + 1]) <= 1.2:
				smooth_y[si] = maxf(smooth_y[si], smooth_y[si + 1] - env_step)
		for _pass: int in range(2):
			var next_y: Array[float] = smooth_y.duplicate()
			for si: int in range(1, st_cnt):
				if st_valid[si - 1] and st_valid[si] and st_valid[si + 1]:
					var avg: float = smooth_y[si - 1] * 0.25 + smooth_y[si] * 0.50 + smooth_y[si + 1] * 0.25
					next_y[si] = maxf(st_pts[si].y, avg)
			smooth_y = next_y
		for si: int in range(st_cnt + 1):
			st_pts[si].y = smooth_y[si]

		# Helper to sample smoothed 3D point along this segment at local distance `loc_s`
		var eval_seg_pt := func(loc_s: float) -> Dictionary:
			var u: float = clampf(loc_s / seg_len, 0.0, 1.0)
			var f_idx: float = u * float(st_cnt)
			var i0: int = clampi(int(floor(f_idx)), 0, st_cnt - 1)
			var i1: int = i0 + 1
			var t_sub: float = f_idx - float(i0)
			var p: Vector3 = st_pts[i0].lerp(st_pts[i1], t_sub)
			var span_d: float = maxf(seg_len / float(st_cnt), 0.2)
			var grade: float = absf(st_pts[i1].y - st_pts[i0].y) / span_d
			var ok: bool = st_valid[i0] and st_valid[i1] and grade <= max_grade
			return {"pos": p, "ok": ok, "grade": grade}

		# ------------------------------------------------------------------
		# 1. Emit Profiled Curbed-Above Road Ribbon (Crowned + Rutted + Recessed Gutters)
		#    Steep transitions (> max_grade) emit watertight stepped stone treads +
		#    outward-facing vertical risers so ZERO light-leak slits ever open!
		# ------------------------------------------------------------------
		for si: int in range(st_cnt):
			if not (st_valid[si] and st_valid[si + 1]):
				continue
			var pa: Vector3 = st_pts[si]
			var pb: Vector3 = st_pts[si + 1]
			var sub_d: float = Vector2(pb.x - pa.x, pb.z - pa.z).length()
			if sub_d <= 0.05:
				continue
			var sa: float = s_accum + (float(si) / float(st_cnt)) * seg_len
			var sb: float = s_accum + (float(si + 1) / float(st_cnt)) * seg_len
			var dy_span: float = pb.y - pa.y
			if absf(dy_span) / sub_d > max_grade:
				# Watertight stepped stone bridge: horizontal treads + outward-facing vertical stone risers
				var step_n: int = clampi(int(ceil(absf(dy_span) / 0.24)), 1, 6)
				var riser_n: Vector3 = (-dir_f) if dy_span > 0.0 else dir_f
				var riser_uv2 := Vector2(float(kw_layer), float(KIT_STAIR_TREAD_STONE))
				var riser_tint := Color(0.82, 0.80, 0.77, 0.16)
				var y_skirt_floor: float = minf(pa.y, pb.y) + LIVE_DECK_SKIRT_DROP_M
				# Emit `step_n + 1` level tread segments matching pa.y at t=0 and pb.y at t=1
				for tk: int in range(step_n + 1):
					var t0: float = 0.0 if tk == 0 else (float(tk) - 0.5) / float(step_n)
					var t1: float = 1.0 if tk == step_n else (float(tk) + 0.5) / float(step_n)
					var y_tread: float = lerpf(pa.y, pb.y, float(tk) / float(step_n))
					var pta := Vector3(lerpf(pa.x, pb.x, t0), y_tread, lerpf(pa.z, pb.z, t0))
					var ptb := Vector3(lerpf(pa.x, pb.x, t1), y_tread, lerpf(pa.z, pb.z, t1))
					var sta: float = lerpf(sa, sb, t0)
					var stb: float = lerpf(sa, sb, t1)
					for band: Dictionary in bands:
						var d0: float = float(band["d0"])
						var d1: float = float(band["d1"])
						var dy0: float = float(band["y0"])
						var dy1: float = float(band["y1"])
						var eff_y0: float = (y_skirt_floor - y_tread) if dy0 < -0.05 else dy0
						var eff_y1: float = (y_skirt_floor - y_tread) if dy1 < -0.05 else dy1
						var v00: Vector3 = pta + dir_r * d0 + Vector3(0.0, eff_y0, 0.0)
						var v10: Vector3 = pta + dir_r * d1 + Vector3(0.0, eff_y1, 0.0)
						var v11: Vector3 = ptb + dir_r * d1 + Vector3(0.0, eff_y1, 0.0)
						var v01: Vector3 = ptb + dir_r * d0 + Vector3(0.0, eff_y0, 0.0)
						var nrm_t: Vector3 = _compute_band_quad_normal(v00, v10, v01, dir_r, eff_y0, eff_y1)
						var is_riser_t: bool = absf(eff_y1 - eff_y0) > absf(d1 - d0) * 1.15
						var u0_t: float = eff_y0 if is_riser_t else d0
						var u1_t: float = eff_y1 if is_riser_t else d1
						push_quad(
							road_buf, v00, v01, v11, v10, nrm_t,
							band["tint"] as Color,
							Vector2(float(band["pri"]), float(band["sec"])),
							Vector4(sta, u0_t, float(band["zone"]), grade_id),
							Vector4(stb, u0_t, float(band["zone"]), grade_id),
							Vector4(stb, u1_t, float(band["zone"]), grade_id),
							Vector4(sta, u1_t, float(band["zone"]), grade_id),
							float(band.get("wet", 0.0))
						)
				# Emit `step_n` outward-facing vertical stone risers sealing each step cleanly
				for rk: int in range(step_n):
					var tr: float = (float(rk) + 0.5) / float(step_n)
					var y_lo: float = minf(lerpf(pa.y, pb.y, float(rk) / float(step_n)), lerpf(pa.y, pb.y, float(rk + 1) / float(step_n)))
					var y_hi: float = maxf(lerpf(pa.y, pb.y, float(rk) / float(step_n)), lerpf(pa.y, pb.y, float(rk + 1) / float(step_n)))
					var pr_xz := Vector3(lerpf(pa.x, pb.x, tr), 0.0, lerpf(pa.z, pb.z, tr))
					for band: Dictionary in bands:
						var d0: float = float(band["d0"])
						var d1: float = float(band["d1"])
						var dy0: float = float(band["y0"])
						var dy1: float = float(band["y1"])
						var top_y0: float = y_skirt_floor if dy0 < -0.05 else (y_hi + dy0)
						var top_y1: float = y_skirt_floor if dy1 < -0.05 else (y_hi + dy1)
						var bot_y0: float = y_skirt_floor if dy0 < -0.05 else (y_lo + dy0 - 0.04)
						var bot_y1: float = y_skirt_floor if dy1 < -0.05 else (y_lo + dy1 - 0.04)
						if maxf(top_y0 - bot_y0, top_y1 - bot_y1) <= 1e-4:
							continue
						var r00 := Vector3(pr_xz.x + dir_r.x * d0, top_y0, pr_xz.z + dir_r.z * d0)
						var r10 := Vector3(pr_xz.x + dir_r.x * d1, top_y1, pr_xz.z + dir_r.z * d1)
						var r11 := Vector3(pr_xz.x + dir_r.x * d1, bot_y1, pr_xz.z + dir_r.z * d1)
						var r01 := Vector3(pr_xz.x + dir_r.x * d0, bot_y0, pr_xz.z + dir_r.z * d0)
						push_quad(
							road_buf, r00, r10, r11, r01, riser_n,
							riser_tint, riser_uv2,
							Vector4(d0, top_y0, float(ZONE_CURB), grade_id),
							Vector4(d1, top_y1, float(ZONE_CURB), grade_id),
							Vector4(d1, bot_y1, float(ZONE_CURB), grade_id),
							Vector4(d0, bot_y0, float(ZONE_CURB), grade_id),
							0.08
						)
				continue
			for band: Dictionary in bands:
				var d0: float = float(band["d0"])
				var d1: float = float(band["d1"])
				var dy0: float = float(band["y0"])
				var dy1: float = float(band["y1"])
				var v00: Vector3 = pa + dir_r * d0 + Vector3(0.0, dy0, 0.0)
				var v10: Vector3 = pa + dir_r * d1 + Vector3(0.0, dy1, 0.0)
				var v11: Vector3 = pb + dir_r * d1 + Vector3(0.0, dy1, 0.0)
				var v01: Vector3 = pb + dir_r * d0 + Vector3(0.0, dy0, 0.0)
				var nrm: Vector3 = _compute_band_quad_normal(v00, v10, v01, dir_r, dy0, dy1)
				var is_riser: bool = absf(dy1 - dy0) > absf(d1 - d0) * 1.15
				var u0: float = dy0 if is_riser else d0
				var u1: float = dy1 if is_riser else d1
				push_quad(
					road_buf, v00, v01, v11, v10, nrm,
					band["tint"] as Color,
					Vector2(float(band["pri"]), float(band["sec"])),
					Vector4(sa, u0, float(band["zone"]), grade_id),
					Vector4(sb, u0, float(band["zone"]), grade_id),
					Vector4(sb, u1, float(band["zone"]), grade_id),
					Vector4(sa, u1, float(band["zone"]), grade_id),
					float(band.get("wet", 0.0))
				)

		# ------------------------------------------------------------------
		# 2. Plan & Emit 3D Tactile Crossings (Raised Crosswalk Bars + Kerb-Cut Ramps + 3-Rib Strips)
		# ------------------------------------------------------------------
		var crossing_local_s: Array[float] = []
		if seg_len >= 16.0:
			var cs_pos: float = 12.2 if seg_len >= 24.0 else (seg_len * 0.5)
			while cs_pos <= seg_len - 7.5:
				var ev: Dictionary = eval_seg_pt.call(cs_pos) as Dictionary
				if bool(ev["ok"]) and float(ev["grade"]) <= 0.08:
					var pt_c: Vector3 = ev["pos"] as Vector3
					if not point_in_any_plaza(pt_c, clearance_idx, s_out + 2.2) and not point_in_other_road_carriageway(pt_c, rid, clearance_idx, 1.5):
						crossing_local_s.append(cs_pos)
						_emit_live_tactile_crossing(relief_buf, pt_c, dir_f, dir_r, hw, g_out, k_out, sw, grade_id, metrics)
				cs_pos += 32.0

		# ------------------------------------------------------------------
		# 3. Segmented 3D Beveled Granite Curbstones (+0.158m above gutter invert, 1.2m pitch)
		# ------------------------------------------------------------------
		var block_pitch: float = 1.20
		var block_len: float = 1.155
		var block_cnt: int = int(floor(seg_len / block_pitch))
		var curb_center_d: float = g_out + kw * 0.5
		for bi: int in range(block_cnt):
			var loc_s: float = (float(bi) + 0.5) * block_pitch
			if loc_s < 0.7 or loc_s > seg_len - 0.7:
				continue
			var near_x: bool = false
			for cs_s: float in crossing_local_s:
				if absf(loc_s - cs_s) <= 1.15:
					near_x = true
					break
			if near_x:
				continue
			var ev_b: Dictionary = eval_seg_pt.call(loc_s) as Dictionary
			if not bool(ev_b["ok"]):
				continue
			var p_b: Vector3 = ev_b["pos"] as Vector3
			for side_i: int in [-1, 1]:
				var side_f: float = float(side_i)
				var cb_pos: Vector3 = p_b + dir_r * (side_f * curb_center_d)
				if point_in_any_plaza(cb_pos, clearance_idx, 1.8) or point_inside_building_xz(cb_pos, clearance_idx, 0.12):
					continue
				if point_in_other_road_carriageway(cb_pos, rid, clearance_idx, 0.25):
					continue
				var j_val: float = (hash_f01(rid_hash + seg_i * 97 + side_i * 13, bi) - 0.5) * 2.0 * CURB_JITTER_M
				var shade: float = 0.94 + (hash_f01(rid_hash + bi * 31, side_i + 7) - 0.5) * 0.14
				var c_tint := Color(shade * 1.02, shade * 1.00, shade * 0.96, 0.10)
				push_beveled_box(
					relief_buf, cb_pos, dir_f, dir_r,
					block_len, kw + 0.02,
					LIVE_GUTTER_INVERT_Y_M - 0.08, LIVE_CURB_TOP_Y_M + j_val,
					kw_layer, sw_layer, ZONE_CURB, c_tint, grade_id, 0.030, 0.10
				)
				metrics["curb_block_count"] = int(metrics["curb_block_count"]) + 1

		# ------------------------------------------------------------------
		# 4. Physical 3D Cast-Iron Storm-Drain Grates Seated in Recessed Gutters
		# ------------------------------------------------------------------
		var grate_pitch: float = 10.5
		var grate_d: float = hw + gw * 0.54
		var grate_wid: float = clampf(gw * 0.94, 0.28, 0.48)
		for side_i: int in [-1, 1]:
			var side_f: float = float(side_i)
			var g_s: float = 5.5 if side_i < 0 else 8.8
			while g_s < seg_len - 3.5:
				var skip_g: bool = false
				for cs_s: float in crossing_local_s:
					if absf(g_s - cs_s) <= 2.1:
						skip_g = true
						break
				if not skip_g:
					var ev_g: Dictionary = eval_seg_pt.call(g_s) as Dictionary
					if bool(ev_g["ok"]):
						var gp: Vector3 = (ev_g["pos"] as Vector3) + dir_r * (side_f * grate_d)
						gp.y += LIVE_GUTTER_INVERT_Y_M + 0.016
						if not point_in_any_plaza(gp, clearance_idx, 1.8) and not point_inside_building_xz(gp, clearance_idx, 0.25):
							_emit_storm_drain_grate(relief_buf, gp, dir_f, dir_r, 0.98, grate_wid, grade_id)
							metrics["storm_grate_count"] = int(metrics["storm_grate_count"]) + 1
				g_s += grate_pitch

		# ------------------------------------------------------------------
		# 5. Raised Octagonal Cast-Iron Manholes & Proud Cobble Repair Patches
		# ------------------------------------------------------------------
		if seg_len >= 12.0:
			var mh_s: float = 7.8 if seg_len >= 18.0 else 6.0
			var mh_idx: int = 0
			while mh_s < seg_len - 4.5:
				var skip_m: bool = false
				for cs_s: float in crossing_local_s:
					if absf(mh_s - cs_s) <= 2.6:
						skip_m = true
						break
				if not skip_m:
					var ev_m: Dictionary = eval_seg_pt.call(mh_s) as Dictionary
					if bool(ev_m["ok"]) and float(ev_m["grade"]) <= 0.09:
						var side_m: float = 1.0 if (mh_idx % 2 == 0) else -1.0
						var d_m: float = side_m * (hw * 0.24)
						var mp_pos: Vector3 = (ev_m["pos"] as Vector3) + dir_r * d_m
						mp_pos.y += sample_live_carriageway_y_offset(absf(d_m), hw)
						if not point_in_any_plaza(mp_pos, clearance_idx, 2.0) and not point_inside_building_xz(mp_pos, clearance_idx, 0.4):
							_emit_utility_manhole(relief_buf, mp_pos, dir_f, dir_r, grade_id)
							metrics["manhole_count"] = int(metrics["manhole_count"]) + 1
				mh_s += 17.5
				mh_idx += 1

			var rp_s: float = 6.2
			var rp_idx: int = 0
			while rp_s < seg_len - 4.5:
				var skip_rp: bool = false
				for cs_s: float in crossing_local_s:
					if absf(rp_s - cs_s) <= 2.6:
						skip_rp = true
						break
				if not skip_rp:
					var ev_rp: Dictionary = eval_seg_pt.call(rp_s) as Dictionary
					if bool(ev_rp["ok"]) and float(ev_rp["grade"]) <= 0.09:
						var side_rp: float = 1.0 if (rp_idx % 2 == 0) else -1.0
						var d_rp: float = side_rp * (hw * 0.56)
						var rp_pos: Vector3 = (ev_rp["pos"] as Vector3) + dir_r * d_rp
						rp_pos.y += sample_live_carriageway_y_offset(absf(d_rp), hw)
						if not point_in_any_plaza(rp_pos, clearance_idx, 2.0) and not point_inside_building_xz(rp_pos, clearance_idx, 0.4):
							_emit_cobble_repair_patch(relief_buf, rp_pos, dir_f, dir_r, grade_id, rid_hash + seg_i * 53 + rp_idx)
							metrics["repair_patch_count"] = int(metrics["repair_patch_count"]) + 1
				rp_s += 16.5
				rp_idx += 1

		# ------------------------------------------------------------------
		# 6. Clearance-Guarded Curb Bollards, Wrought-Iron Rails, Wheel-Stops & Verge Sawhorses
		# ------------------------------------------------------------------
		var bollard_d: float = k_out + minf(sw * 0.40, 0.18)
		var cand_bs: Array[float] = []
		for cs_s: float in crossing_local_s:
			cand_bs.append(cs_s - 2.1)
			cand_bs.append(cs_s - 4.3)
			cand_bs.append(cs_s + 2.1)
			cand_bs.append(cs_s + 4.3)
		var rs: float = 7.5
		while rs < seg_len - 4.5:
			var dup: bool = false
			for ex_s: float in cand_bs:
				if absf(ex_s - rs) < 3.2:
					dup = true
					break
			if not dup:
				cand_bs.append(rs)
			rs += 14.5
		cand_bs.sort()

		for bs_s: float in cand_bs:
			if bs_s < 1.8 or bs_s > seg_len - 1.8:
				continue
			var ev_bs: Dictionary = eval_seg_pt.call(bs_s) as Dictionary
			if not bool(ev_bs["ok"]) or float(ev_bs["grade"]) > 0.08:
				continue
			var p_bs: Vector3 = ev_bs["pos"] as Vector3
			for side_i: int in [-1, 1]:
				var side_f: float = float(side_i)
				var bp: Vector3 = p_bs + dir_r * (side_f * bollard_d)
				bp.y += LIVE_SIDEWALK_CURB_Y_M
				if not can_place_obstacle(bp, 0.20, clearance_idx, rid, min_bld_margin, min_prop_margin, 3.0, false):
					continue
				_emit_curb_bollard(relief_buf, bp, grade_id)
				metrics["bollard_count"] = int(metrics["bollard_count"]) + 1
				if bool(has_prev_bollard[side_i]):
					var prev_p: Vector3 = prev_bollard_by_side[side_i] as Vector3
					var d_pair: float = prev_p.distance_to(bp)
					if d_pair >= 1.85 and d_pair <= 2.65:
						var mid_p: Vector3 = prev_p.lerp(bp, 0.5)
						var spans_x: bool = false
						for cs_s: float in crossing_local_s:
							var ev_c: Dictionary = eval_seg_pt.call(cs_s) as Dictionary
							if absf((mid_p - (ev_c["pos"] as Vector3)).dot(dir_f)) < 1.8:
								spans_x = true
								break
						if not spans_x:
							_emit_curb_rail(relief_buf, prev_p, bp, grade_id)
							metrics["curb_rail_count"] = int(metrics["curb_rail_count"]) + 1
				prev_bollard_by_side[side_i] = bp
				has_prev_bollard[side_i] = true

		# Carved granite wheel-stops where sidewalk permits
		if sw >= 0.42:
			var ws_s: float = 15.0
			var ws_idx: int = 0
			while ws_s < seg_len - 6.0:
				var skip_ws: bool = false
				for cs_s: float in crossing_local_s:
					if absf(ws_s - cs_s) <= 4.0:
						skip_ws = true
						break
				if not skip_ws:
					var ev_ws: Dictionary = eval_seg_pt.call(ws_s) as Dictionary
					if bool(ev_ws["ok"]) and float(ev_ws["grade"]) <= 0.08:
						var side_ws: float = -1.0 if (ws_idx % 2 == 0) else 1.0
						var wp: Vector3 = (ev_ws["pos"] as Vector3) + dir_r * (side_ws * (k_out + minf(sw * 0.45, 0.24)))
						wp.y += LIVE_SIDEWALK_CURB_Y_M
						if can_place_obstacle(wp, 0.55, clearance_idx, rid, min_bld_margin, min_prop_margin, 3.0, false):
							_emit_wheel_stop(relief_buf, wp, dir_f, dir_r, grade_id)
							metrics["wheel_stop_count"] = int(metrics["wheel_stop_count"]) + 1
				ws_s += 22.0
				ws_idx += 1

		# Clearance-guarded Timber A-Frame Sawhorse Roadwork Barricade (outer shoulder only, max 1 per segment!)
		if placed_barriers < max_barriers and seg_barriers < 1 and hw >= 1.65 and seg_len >= 24.0:
			var bar_anchors: Array[float] = [19.5, 24.5, seg_len * 0.62]
			var bar_len_use: float = 1.24 if hw < 2.3 else 1.64
			for bci: int in range(bar_anchors.size()):
				if placed_barriers >= max_barriers or seg_barriers >= 1:
					break
				var placed_this: bool = false
				for nudge_s: float in [0.0, 2.2, -2.2, 4.5, -4.5]:
					if placed_this:
						break
					var bs_c: float = bar_anchors[bci] + nudge_s
					if bs_c < 8.5 or bs_c > seg_len - 8.5:
						continue
					var near_x: bool = false
					for cs_s: float in crossing_local_s:
						if absf(bs_c - cs_s) <= 3.8:
							near_x = true
							break
					if near_x:
						continue
					var ev_bar: Dictionary = eval_seg_pt.call(bs_c) as Dictionary
					if not bool(ev_bar["ok"]) or float(ev_bar["grade"]) > 0.08:
						continue
					var base_side: float = 1.0 if ((placed_barriers + bci) % 2 == 0) else -1.0
					for side_b: float in [base_side, -base_side]:
						var d_b: float = side_b * (hw - 0.50)
						var bp_w: Vector3 = (ev_bar["pos"] as Vector3) + dir_r * d_b
						bp_w.y += sample_live_carriageway_y_offset(absf(d_b), hw)
						if not can_place_obstacle(bp_w, 0.68, clearance_idx, rid, min_bld_margin, min_prop_margin, 4.2, false):
							continue
						var yaw_ang: float = side_b * deg_to_rad(16.0)
						var dir_long: Vector3 = (dir_f * cos(yaw_ang) - dir_r * sin(yaw_ang)).normalized()
						var dir_cross: Vector3 = Vector3(-dir_long.z, 0.0, dir_long.x).normalized()
						_emit_compact_sawhorse_barrier(relief_buf, bp_w, dir_long, dir_cross, grade_id, bar_len_use)
						metrics["barrier_count"] = int(metrics["barrier_count"]) + 1
						placed_barriers += 1
						seg_barriers += 1
						placed_this = true
						break

		s_accum += seg_len

	metrics["relief_triangles"] = (road_buf.idx.size() + relief_buf.idx.size()) / 3
	return {
		"road_buffer": road_buf,
		"relief_buffer": relief_buf,
		"metrics": metrics,
	}


# ============================================================================
# Wave 6 Visual Polish #4: Physical 3D Wilderness Post-Road Micro-Relief
# ============================================================================

static func empty_postroad_metrics() -> Dictionary:
	return {
		"chunk_count": 0,
		"roadbed_segment_count": 0,
		"verge_kerb_count": 0,
		"wheel_rut_stone_count": 0,
		"swale_segment_count": 0,
		"culvert_count": 0,
		"milestone_count": 0,
		"guardpost_count": 0,
		"guardrail_count": 0,
		"cairn_count": 0,
		"verge_shoulder_pad_count": 0,
		"bridge_approach_wing_count": 0,
		"capital_bound_skips": 0,
		"relief_triangles": 0,
		"max_grounding_error_m": 0.0,
	}


static func merge_postroad_metrics(dst: Dictionary, src: Dictionary) -> void:
	for k: String in [
		"chunk_count",
		"roadbed_segment_count",
		"verge_kerb_count",
		"wheel_rut_stone_count",
		"swale_segment_count",
		"culvert_count",
		"milestone_count",
		"guardpost_count",
		"guardrail_count",
		"cairn_count",
		"verge_shoulder_pad_count",
		"bridge_approach_wing_count",
		"capital_bound_skips",
		"relief_triangles",
	]:
		dst[k] = int(dst.get(k, 0)) + int(src.get(k, 0))
	dst["max_grounding_error_m"] = maxf(
		float(dst.get("max_grounding_error_m", 0.0)),
		float(src.get("max_grounding_error_m", 0.0))
	)


## Canonical lateral offset from a postroad centerline to the center of a roadside
## verge prop, strictly enforcing ROAD_CORRIDOR_BUFFER_M (2.5m) carriageway clearance.
static func compute_postroad_verge_offset_m(
	road_width_m: float,
	item_half_extent_m: float = 0.0,
	extra_margin_m: float = 0.0
) -> float:
	return maxf(road_width_m, 4.0) * 0.5 + ROAD_CORRIDOR_BUFFER_M + maxf(item_half_extent_m, 0.0) + maxf(extra_margin_m, 0.0)


## Verifies that a world XZ placement of radius `item_radius_m` never intrudes within
## `corridor_buffer_m` (default 2.5m) of a postroad carriageway edge.
static func is_point_clear_of_postroad_carriageway(
	point_xz: Vector2,
	seg_a: Vector2,
	seg_b: Vector2,
	road_width_m: float,
	item_radius_m: float = 0.0,
	corridor_buffer_m: float = ROAD_CORRIDOR_BUFFER_M
) -> bool:
	var hit: Dictionary = _point_dist_to_seg_xz(point_xz, seg_a, seg_b)
	var min_clear: float = maxf(road_width_m, 4.0) * 0.5 + maxf(corridor_buffer_m, 0.0) + maxf(item_radius_m, 0.0)
	return float(hit["dist"]) >= min_clear - 1e-4


## Builds a segment-aligned exclusion record for a modular bridge span so flat
## postroad relief never overlaps SeedModularSpanAssembler decks or abutments.
static func build_postroad_bridge_abutment_exclusion(
	span_a: Vector2,
	span_b: Vector2,
	width_m: float,
	pad_m: float = POSTROAD_BRIDGE_ABUTMENT_PAD_M
) -> Dictionary:
	return {
		"kind": "bridge_span",
		"a": span_a,
		"b": span_b,
		"xz": (span_a + span_b) * 0.5,
		"half_w": maxf(width_m, 4.0) * 0.5 + maxf(pad_m, 0.0),
		"r": span_a.distance_to(span_b) * 0.5 + maxf(pad_m, 0.0),
	}


static func point_inside_any_capital_bounds(
	wx: float,
	wz: float,
	capital_bounds: Array,
	margin_m: float = POSTROAD_CAPITAL_MARGIN_M
) -> bool:
	for b_raw: Variant in capital_bounds:
		if not (b_raw is Array):
			continue
		var b: Array = b_raw as Array
		if b.size() < 4:
			continue
		if (
			wx >= float(b[0]) - margin_m
			and wx <= float(b[2]) + margin_m
			and wz >= float(b[1]) - margin_m
			and wz <= float(b[3]) + margin_m
		):
			return true
	return false


static func _point_in_postroad_exclusions(wx: float, wz: float, pad_m: float, exclusions: Array[Dictionary]) -> bool:
	var p := Vector2(wx, wz)
	for ex: Dictionary in exclusions:
		if str(ex.get("kind", "")) == "bridge_span" and ex.has("a") and ex.has("b"):
			var hit: Dictionary = _point_dist_to_seg_xz(p, ex["a"] as Vector2, ex["b"] as Vector2)
			if float(hit["dist"]) <= float(ex.get("half_w", 6.0)) + pad_m:
				return true
			continue
		var c: Vector2 = ex.get("xz", Vector2.ZERO) as Vector2
		if ex.has("hx") and ex.has("hz"):
			var hx: float = float(ex["hx"]) + pad_m
			var hz: float = float(ex["hz"]) + pad_m
			if absf(wx - c.x) <= hx and absf(wz - c.y) <= hz:
				return true
		elif p.distance_to(c) < float(ex.get("r", 0.0)) + pad_m:
			return true
	return false


## Emits a weathered carved granite post-road milestone (~0.86m tall) with
## stepped footing plinth, recessed carved inscription band, domed cap, and base cobbles.
static func _emit_postroad_milestone(
	buf: V2ReliefBuffer,
	base_pos: Vector3,
	dir_f: Vector3,
	dir_r: Vector3,
	side_sgn: float,
	seed_h: int
) -> void:
	var grade_id: float = 2.0
	var foot_tint := Color(0.84, 0.82, 0.77, 0.24)
	var shaft_tint := Color(0.96, 0.94, 0.88, 0.14)
	var band_tint := Color(0.68, 0.66, 0.62, 0.22)
	var cap_tint := Color(1.02, 0.99, 0.93, 0.10)
	var cobble_tint := Color(0.82, 0.80, 0.74, 0.26)

	var yaw_j: float = (hash_f01(seed_h, 11) - 0.5) * deg_to_rad(10.0)
	var cf: Vector3 = (dir_f * cos(yaw_j) - dir_r * sin(yaw_j)).normalized()
	var cr: Vector3 = Vector3(-cf.z, 0.0, cf.x).normalized()

	# 1. Half-buried rough granite plinth footing (-0.34m anchor to +0.18m)
	push_beveled_box(buf, base_pos, cf, cr, 0.48, 0.58,
		-0.34, 0.18, KIT_NATURAL_ROCK, KIT_CURB_DRESSED_STONE, ZONE_CURB, foot_tint, grade_id, 0.032, 0.12)
	# 2. Lower carved granite shaft (+0.16m to +0.46m)
	push_beveled_box(buf, base_pos, cf, cr, 0.31, 0.42,
		0.16, 0.46, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, shaft_tint, grade_id, 0.018, 0.04)
	# 3. Lower molding collar ledge (+0.45m to +0.50m)
	push_beveled_box(buf, base_pos, cf, cr, 0.34, 0.45,
		0.45, 0.50, KIT_ASHLAR_CEREMONIAL, KIT_CURB_DRESSED_STONE, ZONE_CURB, cap_tint, grade_id, 0.012, 0.0)
	# 4. Recessed carved inscription band (+0.49m to +0.66m)
	push_beveled_box(buf, base_pos, cf, cr, 0.25, 0.35,
		0.49, 0.66, KIT_GUTTER_CHANNEL_STONE, KIT_CURB_DRESSED_STONE, ZONE_CURB, band_tint, grade_id, 0.008, 0.08)
	# 5. Upper molding collar ledge (+0.65m to +0.70m)
	push_beveled_box(buf, base_pos, cf, cr, 0.34, 0.45,
		0.65, 0.70, KIT_ASHLAR_CEREMONIAL, KIT_CURB_DRESSED_STONE, ZONE_CURB, cap_tint, grade_id, 0.012, 0.0)
	# 6. Upper shaft & chamfered rounded granite crown cap (+0.69m to +0.92m)
	push_beveled_box(buf, base_pos, cf, cr, 0.29, 0.39,
		0.69, 0.82, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB, shaft_tint, grade_id, 0.020, 0.0)
	push_beveled_box(buf, base_pos, cf, cr, 0.24, 0.32,
		0.81, POSTROAD_MILESTONE_HEIGHT_M, KIT_ASHLAR_CEREMONIAL, KIT_CURB_DRESSED_STONE, ZONE_CURB, cap_tint, grade_id, 0.046, 0.0)

	# 7. Companion half-buried granite foot cobbles nestled at base
	var c1: Vector3 = base_pos + cf * 0.34 - cr * (side_sgn * 0.16)
	var c2: Vector3 = base_pos - cf * 0.30 + cr * (side_sgn * 0.22)
	push_beveled_box(buf, c1, cf, cr, 0.28, 0.24,
		-0.24, 0.11, KIT_NATURAL_ROCK, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, cobble_tint, grade_id, 0.036, 0.15)
	push_beveled_box(buf, c2, cf, cr, 0.24, 0.22,
		-0.24, 0.09, KIT_NATURAL_ROCK, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, foot_tint, grade_id, 0.032, 0.15)


## Emits a 3D dressed-stone transverse post-road drainage culvert with twin flanking
## stone wing headwalls, recessed damp stone channel, and heavy stone/oak lintel slabs.
static func _emit_postroad_transverse_culvert(
	buf: V2ReliefBuffer,
	center_xz: Vector2,
	dir_f: Vector3,
	dir_r: Vector3,
	hw: float,
	sample_terrain_y: Callable,
	capital_bounds: Array
) -> bool:
	var grade_id: float = 2.0
	var stone_head := Color(0.92, 0.89, 0.83, 0.16)
	var stone_cap := Color(1.02, 0.99, 0.93, 0.12)
	var chan_dark := Color(0.46, 0.45, 0.44, 0.28)
	var oak_lintel := Color(0.76, 0.54, 0.32, 0.12)
	var iron_strap := Color(0.38, 0.40, 0.44, 0.0)

	# Ensure the entire culvert span sits outside all 5 capital bounds
	for check_d: float in [-hw - 1.4, 0.0, hw + 1.4]:
		var cx: float = center_xz.x + dir_r.x * check_d
		var cz: float = center_xz.y + dir_r.z * check_d
		if point_inside_any_capital_bounds(cx, cz, capital_bounds):
			return false

	# 1. Twin dressed-stone culvert headwalls & discharge openings on BOTH road verges
	for side_s: float in [-1.0, 1.0]:
		var hw_d: float = side_s * (hw + 0.62)
		var hx: float = center_xz.x + dir_r.x * hw_d
		var hz: float = center_xz.y + dir_r.z * hw_d
		var hy: float = float(sample_terrain_y.call(hx, hz))
		var h_pos := Vector3(hx, hy, hz)

		# Recessed dark culvert mouth floor & throat shadow box discharging into side swale
		push_beveled_box(buf, h_pos + dir_r * (side_s * 0.26), dir_f, dir_r, 0.72, 0.62,
			-0.28, 0.03, KIT_GUTTER_CHANNEL_STONE, KIT_NATURAL_ROCK, ZONE_GUTTER, chan_dark, grade_id, 0.01, 0.65)
		# Flanking twin wing cheek masonry walls framing the culvert arch mouth
		for wf: float in [-1.0, 1.0]:
			var wp: Vector3 = h_pos + dir_f * (wf * 0.56)
			push_beveled_box(buf, wp, dir_f, dir_r, 0.38, 0.88,
				-0.34, 0.28, KIT_CURB_DRESSED_STONE, KIT_NATURAL_ROCK, ZONE_CURB, stone_head, grade_id, 0.026, 0.18)
		# Dressed stone culvert parapet headwall cap bridging over the mouth (+0.18..+0.34m)
		push_beveled_box(buf, h_pos - dir_r * (side_s * 0.06), dir_f, dir_r, 1.56, 0.44,
			0.16, 0.34, KIT_ASHLAR_CEREMONIAL, KIT_CURB_DRESSED_STONE, ZONE_CURB, stone_cap, grade_id, 0.028, 0.08)

	# 2. Recessed transverse stone channel & heavy stone/oak lintel deck slabs across roadbed
	var span_w: float = hw * 2.0 + 0.30
	var slab_cnt: int = clampi(int(round(span_w / 0.92)), 6, 14)
	var slab_pitch: float = span_w / float(slab_cnt)
	for si: int in range(slab_cnt):
		var d_loc: float = ((float(si) + 0.5) / float(slab_cnt) - 0.5) * span_w
		var sx: float = center_xz.x + dir_r.x * d_loc
		var sz: float = center_xz.y + dir_r.z * d_loc
		var sy: float = float(sample_terrain_y.call(sx, sz))
		var sp := Vector3(sx, sy, sz)

		# Twin proud dressed-stone cheek rims flanking the culvert slot (+0.118m flush above roadbed)
		for ef: float in [-1.0, 1.0]:
			push_beveled_box(buf, sp + dir_f * (ef * 0.56), dir_f, dir_r, 0.24, slab_pitch + 0.01,
				-0.32, 0.120, KIT_CURB_DRESSED_STONE, KIT_GUTTER_CHANNEL_STONE, ZONE_CURB, stone_head, grade_id, 0.020, 0.24)

		# Recessed damp stone culvert trough bed (+0.032m recessed below lintels)
		push_beveled_box(buf, sp, dir_f, dir_r, 0.88, slab_pitch,
			-0.30, 0.032, KIT_GUTTER_CHANNEL_STONE, KIT_NATURAL_ROCK, ZONE_GUTTER, chan_dark, grade_id, 0.0, 0.65)

		# Heavy stone lintel slabs alternating with seasoned oak culvert sleeper planks
		# leaving visible 7cm transverse drainage slots over the recessed stone trough!
		var use_oak: bool = (si % 3 == 1)
		var l_pri: int = KIT_SOIL if use_oak else KIT_CURB_DRESSED_STONE
		var l_sec: int = KIT_GRAVEL_SHOULDER if use_oak else KIT_ASHLAR_CEREMONIAL
		var l_tint: Color = oak_lintel if use_oak else stone_cap
		var l_top: float = 0.112 if use_oak else 0.106
		push_beveled_box(buf, sp - dir_f * 0.21, dir_f, dir_r, 0.34, slab_pitch - 0.05,
			-0.06, l_top, l_pri, l_sec, ZONE_CROSSING, l_tint, grade_id, 0.016, 0.10)
		push_beveled_box(buf, sp + dir_f * 0.21, dir_f, dir_r, 0.34, slab_pitch - 0.05,
			-0.06, l_top, l_pri, l_sec, ZONE_CROSSING, l_tint, grade_id, 0.016, 0.10)
		if use_oak:
			# Forged iron tie strap across oak sleeper seam
			push_beveled_box(buf, sp, dir_f, dir_r, 0.80, 0.065,
				0.085, l_top + 0.008, KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_strap, grade_id, 0.004, 0.12)

	return true


## Emits a 3-post roadside weathered timber guardrail run grounded at each post's exact terrain y.
static func _emit_postroad_timber_guardrail(
	buf: V2ReliefBuffer,
	anchor_xz: Vector2,
	dir_f: Vector3,
	dir_r: Vector3,
	sample_terrain_y: Callable,
	capital_bounds: Array,
	metrics: Dictionary
) -> void:
	var grade_id: float = 2.0
	var oak_post := Color(0.74, 0.50, 0.28, 0.06)
	var oak_rail := Color(0.84, 0.58, 0.34, 0.04)
	var iron_cap := Color(0.38, 0.40, 0.44, 0.0)

	var post_offsets: Array[float] = [-2.1, 0.0, 2.1]
	var posts_3d: Array[Vector3] = []
	for off_s: float in post_offsets:
		var px: float = anchor_xz.x + dir_f.x * off_s
		var pz: float = anchor_xz.y + dir_f.z * off_s
		if point_inside_any_capital_bounds(px, pz, capital_bounds):
			return
		var py: float = float(sample_terrain_y.call(px, pz))
		posts_3d.append(Vector3(px, py, pz))

	for p3: Vector3 in posts_3d:
		push_beveled_box(buf, p3, dir_f, dir_r, 0.17, 0.17,
			-0.30, POSTROAD_GUARDPOST_HEIGHT_M, KIT_SOIL, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, oak_post, grade_id, 0.018, 0.08)
		push_beveled_box(buf, p3, dir_f, dir_r, 0.19, 0.19,
			POSTROAD_GUARDPOST_HEIGHT_M - 0.08, POSTROAD_GUARDPOST_HEIGHT_M - 0.02,
			KIT_GUTTER_IRON_GRATE, KIT_GUTTER_IRON_GRATE, ZONE_GUTTER, iron_cap, grade_id, 0.006, 0.0)
		metrics["guardpost_count"] = int(metrics["guardpost_count"]) + 1

	for i: int in range(posts_3d.size() - 1):
		var pa: Vector3 = posts_3d[i]
		var pb: Vector3 = posts_3d[i + 1]
		push_beam(buf, pa + Vector3(0.0, 0.60, 0.0), pb + Vector3(0.0, 0.60, 0.0),
			0.055, 0.042, KIT_SOIL, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, oak_rail, grade_id)
		push_beam(buf, pa + Vector3(0.0, 0.32, 0.0), pb + Vector3(0.0, 0.32, 0.0),
			0.045, 0.036, KIT_SOIL, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, oak_post, grade_id)
		metrics["guardrail_count"] = int(metrics["guardrail_count"]) + 1


## Emits a clustered shoulder cobble cairn / wagon wheel-guard boulder cluster grounded per stone.
static func _emit_postroad_cobble_cairn(
	buf: V2ReliefBuffer,
	center_xz: Vector2,
	dir_f: Vector3,
	dir_r: Vector3,
	sample_terrain_y: Callable,
	capital_bounds: Array,
	seed_h: int
) -> bool:
	if point_inside_any_capital_bounds(center_xz.x, center_xz.y, capital_bounds):
		return false
	var grade_id: float = 2.0
	var stones: Array[Array] = [
		[ 0.00,  0.00, 0.44, 0.38, 0.38, 0.06], # main wheel-guard boulder
		[ 0.34,  0.14, 0.32, 0.28, 0.24, 0.04], # secondary flanking cobble
		[-0.30,  0.18, 0.30, 0.26, 0.21, 0.04], # opposite flank cobble
		[ 0.08, -0.24, 0.24, 0.22, 0.16, 0.03], # toe wedge stone
	]
	for si: int in range(stones.size()):
		var st_d: Array = stones[si]
		var ox: float = float(st_d[0])
		var oz: float = float(st_d[1])
		var wx: float = center_xz.x + dir_f.x * ox + dir_r.x * oz
		var wz: float = center_xz.y + dir_f.z * ox + dir_r.z * oz
		if point_inside_any_capital_bounds(wx, wz, capital_bounds):
			continue
		var wy: float = float(sample_terrain_y.call(wx, wz))
		var yaw: float = (hash_f01(seed_h + si * 29, 5) - 0.5) * 0.9
		var sf: Vector3 = (dir_f * cos(yaw) - dir_r * sin(yaw)).normalized()
		var sr: Vector3 = Vector3(-sf.z, 0.0, sf.x).normalized()
		var shade: float = 0.80 + hash_f01(seed_h + si * 17, 9) * 0.20
		var tint := Color(shade * 1.02, shade * 0.99, shade * 0.92, 0.22)
		var kit_p: int = KIT_CURB_DRESSED_STONE if si == 0 else KIT_NATURAL_ROCK
		push_beveled_box(buf, Vector3(wx, wy, wz), sf, sr, float(st_d[2]), float(st_d[3]),
			-0.24, float(st_d[4]), kit_p, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER, tint, grade_id, float(st_d[5]), 0.12)
	return true


## Builds physical 3D wilderness post-road micro-relief for a single ~96m atlas road chunk:
##   1. Low weathered half-buried fieldstone verge kerbs (+0.06m..+0.12m) & wheel-rut edge stones
##   2. Recessed earth/gravel side drainage swales + outer grassy drainage berms
##   3. Periodic 3D dressed-stone transverse drainage culverts with recessed stone channels & oak/stone lintels
##   4. Weathered carved granite milestone posts (~0.86m tall, recessed carved band, every ~42m alternating verges)
##   5. Roadside timber rail guardposts & clustered shoulder cobble cairns/wheel-guards at culverts & road bends
## Strictly clipped OUTSIDE all 5 capital masterplan bounds (`capital_bounds`)!
static func build_wilderness_postroad_relief_buffer(
	seg_spec: Dictionary,
	sample_terrain_y: Callable,
	capital_bounds: Array,
	exclusions: Array[Dictionary] = []
) -> Dictionary:
	var buf := V2ReliefBuffer.new()
	var metrics: Dictionary = empty_postroad_metrics()

	var road_id: String = str(seg_spec.get("road_id", "post_road"))
	var road_hash: int = hash_str(road_id)
	var a_xz: Vector2 = seg_spec.get("a_xz", Vector2.ZERO) as Vector2
	var b_xz: Vector2 = seg_spec.get("b_xz", Vector2.ZERO) as Vector2
	var s_start: float = float(seg_spec.get("s_start", 0.0))
	var width_m: float = maxf(float(seg_spec.get("width_m", 8.0)), 5.0)
	var is_bend_start: bool = bool(seg_spec.get("is_bend_start", false))
	var is_bend_end: bool = bool(seg_spec.get("is_bend_end", false))
	var hw: float = width_m * 0.5
	var grade_id: float = 2.0

	var seg_vec: Vector2 = b_xz - a_xz
	var seg_len: float = seg_vec.length()
	if seg_len < 3.0:
		return {"buffer": buf, "metrics": metrics}
	var f2: Vector2 = seg_vec / seg_len
	var dir_f := Vector3(f2.x, 0.0, f2.y)
	var dir_r := Vector3(-f2.y, 0.0, f2.x)

	# ------------------------------------------------------------------------
	# 1. Plan & Emit Periodic 3D Dressed-Stone Transverse Drainage Culverts (~40m cadence)
	# ------------------------------------------------------------------------
	var culvert_local_s: Array[float] = []
	var first_k_cv: int = int(ceil((s_start - POSTROAD_CULVERT_PHASE_M) / POSTROAD_CULVERT_SPACING_M))
	var s_cv_global: float = POSTROAD_CULVERT_PHASE_M + float(first_k_cv) * POSTROAD_CULVERT_SPACING_M
	while s_cv_global <= s_start + seg_len - 2.5:
		var loc_s: float = s_cv_global - s_start
		if loc_s >= 2.5:
			var c_xz: Vector2 = a_xz + f2 * loc_s
			if point_inside_any_capital_bounds(c_xz.x, c_xz.y, capital_bounds):
				metrics["capital_bound_skips"] = int(metrics["capital_bound_skips"]) + 1
			elif not _point_in_postroad_exclusions(c_xz.x, c_xz.y, 1.4, exclusions):
				if _emit_postroad_transverse_culvert(buf, c_xz, dir_f, dir_r, hw, sample_terrain_y, capital_bounds):
					culvert_local_s.append(loc_s)
					metrics["culvert_count"] = int(metrics["culvert_count"]) + 1
					# Flanking roadside timber rail guardposts & shoulder cobble cairns approaching BOTH sides of culvert!
					for side_s: float in [-1.0, 1.0]:
						var rail_xz: Vector2 = c_xz - f2 * 3.8 + Vector2(dir_r.x, dir_r.z) * (side_s * (hw + 0.76))
						if not _point_in_postroad_exclusions(rail_xz.x, rail_xz.y, 1.0, exclusions):
							_emit_postroad_timber_guardrail(buf, rail_xz, dir_f, dir_r, sample_terrain_y, capital_bounds, metrics)
						var cairn_dir: float = -1.65 if side_s < 0.0 else 1.65
						var cairn_xz: Vector2 = c_xz + f2 * cairn_dir + Vector2(dir_r.x, dir_r.z) * (side_s * (hw + 0.90))
						if not _point_in_postroad_exclusions(cairn_xz.x, cairn_xz.y, 0.8, exclusions):
							if _emit_postroad_cobble_cairn(buf, cairn_xz, dir_f, dir_r, sample_terrain_y, capital_bounds, road_hash + int(s_cv_global) + int(side_s * 19.0)):
								metrics["cairn_count"] = int(metrics["cairn_count"]) + 1
		s_cv_global += POSTROAD_CULVERT_SPACING_M

	# ------------------------------------------------------------------------
	# 1b. Sculpted 3D Crowned Post-Road Bed + Twin Wagon Wheel-Ruts & Gravel Shoulders
	#     Bridges 0.25m quantized meadow voxel steps smoothly with zero poke-through!
	#     Maps CUSTOM2 = (u_cross_m, s_along_m) so 09_cobble_post_road courses & ruts
	#     run longitudinally straight along the road with zero transverse green bands.
	# ------------------------------------------------------------------------
	var rb_steps: int = clampi(int(ceil(seg_len / 1.8)), 2, 72)
	var rb_lats: Array[float] = [
		-hw - 0.04,        # left outer buried skirt toe
		-hw + 0.02,        # left kerb apron
		-hw * 0.76,        # left gravel shoulder
		-hw * 0.44,        # left outer rut bank
		-hw * 0.28,        # left wagon wheel rut trough
		-hw * 0.14,        # left inner rut ridge
		 0.0,              # crowned cobbled road spine
		 hw * 0.14,        # right inner rut ridge
		 hw * 0.28,        # right wagon wheel rut trough
		 hw * 0.44,        # right outer rut bank
		 hw * 0.76,        # right gravel shoulder
		 hw - 0.02,        # right kerb apron
		 hw + 0.04,        # right outer buried skirt toe
	]
	var rb_yoffs: Array[float] = [
		-0.320, # left skirt anchor
		 0.048, # left kerb apron
		 0.072, # left gravel shoulder
		 0.092, # left outer rut bank
		 0.052, # left sunken wagon wheel rut
		 0.090, # left inner ridge
		 0.116, # center cobble crown
		 0.090, # right inner ridge
		 0.052, # right sunken wagon wheel rut
		 0.092, # right outer rut bank
		 0.072, # right gravel shoulder
		 0.048, # right kerb apron
		-0.320, # right skirt anchor
	]
	# Normalized U across 4.0m tile: stays cleanly in [0.22..0.78] (pure weathered stone + muddy ruts, zero green borders!)
	var rb_ucross: Array[float] = [
		0.88, 0.92, 1.06, 1.28, 1.46, 1.72, 2.00, 2.28, 2.54, 2.72, 2.94, 3.08, 3.12,
	]
	var rb_uv2s: Array[Vector2] = [
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_COBBLE_POST_ROAD)),
		Vector2(float(KIT_COBBLE_POST_ROAD), float(KIT_GRAVEL_SHOULDER)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
		Vector2(float(KIT_COBBLE_POST_ROAD), float(KIT_GRAVEL_SHOULDER)),
		Vector2(float(KIT_COBBLE_POST_ROAD), float(KIT_GRAVEL_SHOULDER)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
		Vector2(float(KIT_COBBLE_POST_ROAD), float(KIT_GRAVEL_SHOULDER)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_COBBLE_POST_ROAD)),
		Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL)),
	]
	var rb_tints: Array[Color] = [
		Color(0.72, 0.68, 0.60, 0.24),
		Color(0.86, 0.82, 0.74, 0.22),
		Color(0.95, 0.92, 0.85, 0.24),
		Color(0.68, 0.60, 0.50, 0.42),
		Color(0.68, 0.60, 0.50, 0.42),
		Color(0.96, 0.93, 0.86, 0.18),
		Color(0.96, 0.93, 0.86, 0.18),
		Color(0.68, 0.60, 0.50, 0.42),
		Color(0.68, 0.60, 0.50, 0.42),
		Color(0.95, 0.92, 0.85, 0.24),
		Color(0.86, 0.82, 0.74, 0.22),
		Color(0.72, 0.68, 0.60, 0.24),
	]
	var rb_zones: Array[float] = [
		float(ZONE_SHOULDER), float(ZONE_SHOULDER), float(ZONE_CARRIAGEWAY),
		float(ZONE_TRAIL), float(ZONE_TRAIL), float(ZONE_CARRIAGEWAY),
		float(ZONE_CARRIAGEWAY), float(ZONE_TRAIL), float(ZONE_TRAIL),
		float(ZONE_CARRIAGEWAY), float(ZONE_SHOULDER), float(ZONE_SHOULDER),
	]
	var rb_wets: Array[float] = [0.14, 0.12, 0.08, 0.34, 0.34, 0.06, 0.06, 0.34, 0.34, 0.08, 0.12, 0.14]

	# Sample smooth upper-envelope ground height with +-1.6m lookahead across 5 lateral probes
	# so 0.25m quantized voxel steps NEVER poke through the crowned post-road bed!
	var rb_base_y: Array[float] = []
	var rb_ok: Array[bool] = []
	rb_base_y.resize(rb_steps + 1)
	rb_ok.resize(rb_steps + 1)
	for si: int in range(rb_steps + 1):
		var loc_s: float = (float(si) / float(rb_steps)) * seg_len
		var c_xz: Vector2 = a_xz + f2 * loc_s
		var ok_row: bool = (
			not point_inside_any_capital_bounds(c_xz.x, c_xz.y, capital_bounds)
			and not _point_in_postroad_exclusions(c_xz.x, c_xz.y, 1.2, exclusions)
		)
		for cv_s: float in culvert_local_s:
			if absf(loc_s - cv_s) < 0.72:
				ok_row = false
				break
		rb_ok[si] = ok_row
		if ok_row:
			var y_max_loc: float = -INF
			for ds_probe: float in [-1.6, 0.0, 1.6]:
				var px_c: Vector2 = c_xz + f2 * ds_probe
				for d_frac: float in [-0.95, -0.48, 0.0, 0.48, 0.95]:
					var qx: float = px_c.x + dir_r.x * (hw * d_frac)
					var qz: float = px_c.y + dir_r.z * (hw * d_frac)
					y_max_loc = maxf(y_max_loc, float(sample_terrain_y.call(qx, qz)))
			rb_base_y[si] = y_max_loc
		else:
			rb_base_y[si] = 0.0
	var rb_step_d: float = maxf(seg_len / float(rb_steps), 0.5)
	var rb_env_step: float = 0.055 * rb_step_d
	for si: int in range(1, rb_steps + 1):
		if rb_ok[si - 1] and rb_ok[si] and absf(rb_base_y[si] - rb_base_y[si - 1]) <= 0.85:
			rb_base_y[si] = maxf(rb_base_y[si], rb_base_y[si - 1] - rb_env_step)
	for si: int in range(rb_steps - 1, -1, -1):
		if rb_ok[si + 1] and rb_ok[si] and absf(rb_base_y[si] - rb_base_y[si + 1]) <= 0.85:
			rb_base_y[si] = maxf(rb_base_y[si], rb_base_y[si + 1] - rb_env_step)

	for si: int in range(rb_steps):
		if not (rb_ok[si] and rb_ok[si + 1]):
			continue
		var loc_a: float = (float(si) / float(rb_steps)) * seg_len
		var loc_b: float = (float(si + 1) / float(rb_steps)) * seg_len
		var ca: Vector2 = a_xz + f2 * loc_a
		var cb: Vector2 = a_xz + f2 * loc_b
		var sa: float = s_start + loc_a
		var sb: float = s_start + loc_b
		var ya: float = rb_base_y[si]
		var yb: float = rb_base_y[si + 1]
		for bi: int in range(rb_lats.size() - 1):
			var d0: float = rb_lats[bi]
			var d1: float = rb_lats[bi + 1]
			var u0: float = rb_ucross[bi]
			var u1: float = rb_ucross[bi + 1]
			var v00 := Vector3(ca.x + dir_r.x * d0, ya + rb_yoffs[bi], ca.y + dir_r.z * d0)
			var v10 := Vector3(ca.x + dir_r.x * d1, ya + rb_yoffs[bi + 1], ca.y + dir_r.z * d1)
			var v11 := Vector3(cb.x + dir_r.x * d1, yb + rb_yoffs[bi + 1], cb.y + dir_r.z * d1)
			var v01 := Vector3(cb.x + dir_r.x * d0, yb + rb_yoffs[bi], cb.y + dir_r.z * d0)
			var nrm_raw: Vector3 = (v10 - v00).cross(v01 - v00)
			var nrm: Vector3 = nrm_raw.normalized() if nrm_raw.length_squared() > 1e-10 else Vector3.UP
			if nrm.y < 0.0:
				nrm = -nrm
			push_quad(buf, v00, v01, v11, v10, nrm, rb_tints[bi], rb_uv2s[bi],
				Vector4(u0, sa, rb_zones[bi], grade_id),
				Vector4(u0, sb, rb_zones[bi], grade_id),
				Vector4(u1, sb, rb_zones[bi], grade_id),
				Vector4(u1, sa, rb_zones[bi], grade_id),
				rb_wets[bi])
		metrics["roadbed_segment_count"] = int(metrics["roadbed_segment_count"]) + 1

	# Additional shoulder timber rail guardposts & cobble wheel-guard cairns at road bends
	var bend_spots: Array[float] = []
	if is_bend_start and seg_len >= 12.0:
		bend_spots.append(6.5)
	if is_bend_end and seg_len >= 12.0:
		bend_spots.append(seg_len - 6.5)
	for bs: float in bend_spots:
		var near_cv: bool = false
		for cv_s: float in culvert_local_s:
			if absf(bs - cv_s) < 9.0:
				near_cv = true
				break
		if near_cv:
			continue
		var b_c: Vector2 = a_xz + f2 * bs
		var b_side: float = 1.0 if ((road_hash + int(s_start + bs)) % 2 == 0) else -1.0
		var rail_xz: Vector2 = b_c + Vector2(dir_r.x, dir_r.z) * (b_side * (hw + 0.78))
		if not point_inside_any_capital_bounds(rail_xz.x, rail_xz.y, capital_bounds) and not _point_in_postroad_exclusions(rail_xz.x, rail_xz.y, 2.5, exclusions):
			_emit_postroad_timber_guardrail(buf, rail_xz, dir_f, dir_r, sample_terrain_y, capital_bounds, metrics)
		var cairn_xz: Vector2 = b_c + Vector2(dir_r.x, dir_r.z) * (-b_side * (hw + 0.85))
		if not point_inside_any_capital_bounds(cairn_xz.x, cairn_xz.y, capital_bounds) and not _point_in_postroad_exclusions(cairn_xz.x, cairn_xz.y, 1.5, exclusions):
			if _emit_postroad_cobble_cairn(buf, cairn_xz, dir_f, dir_r, sample_terrain_y, capital_bounds, road_hash + int(s_start + bs) * 13):
				metrics["cairn_count"] = int(metrics["cairn_count"]) + 1

	# ------------------------------------------------------------------------
	# 2. Weathered Carved Granite Milestone Posts (~0.86m tall, every ~42m alternating verges)
	# ------------------------------------------------------------------------
	var first_k_ms: int = int(ceil((s_start - POSTROAD_MILESTONE_PHASE_M) / POSTROAD_MILESTONE_SPACING_M))
	var s_ms_global: float = POSTROAD_MILESTONE_PHASE_M + float(first_k_ms) * POSTROAD_MILESTONE_SPACING_M
	var ms_k: int = first_k_ms
	while s_ms_global <= s_start + seg_len - 1.5:
		var loc_s: float = s_ms_global - s_start
		if loc_s >= 1.5:
			var skip_ms: bool = false
			for cv_s: float in culvert_local_s:
				if absf(loc_s - cv_s) < 5.5:
					skip_ms = true
					break
			if not skip_ms:
				var side_ms: float = 1.0 if (posmod(ms_k, 2) == 1) else -1.0
				var m_xz: Vector2 = a_xz + f2 * loc_s + Vector2(dir_r.x, dir_r.z) * (side_ms * (hw + 0.96))
				if point_inside_any_capital_bounds(m_xz.x, m_xz.y, capital_bounds):
					metrics["capital_bound_skips"] = int(metrics["capital_bound_skips"]) + 1
				elif not _point_in_postroad_exclusions(m_xz.x, m_xz.y, 0.8, exclusions):
					var my: float = float(sample_terrain_y.call(m_xz.x, m_xz.y))
					_emit_postroad_milestone(buf, Vector3(m_xz.x, my, m_xz.y), dir_f, dir_r, side_ms, road_hash + ms_k * 41)
					metrics["milestone_count"] = int(metrics["milestone_count"]) + 1
		s_ms_global += POSTROAD_MILESTONE_SPACING_M
		ms_k += 1

	# Sculpted gravel verge pull-off aprons along postroad shoulders (strictly outside ROAD_CORRIDOR_BUFFER_M)
	var pad_spacing_m: float = 36.0
	var pad_phase_m: float = 18.0
	var first_k_pad: int = int(ceil((s_start - pad_phase_m) / pad_spacing_m))
	var s_pad_global: float = pad_phase_m + float(first_k_pad) * pad_spacing_m
	var pad_k: int = first_k_pad
	while s_pad_global <= s_start + seg_len - 2.5:
		var loc_pad: float = s_pad_global - s_start
		if loc_pad >= 2.5:
			var side_pad: float = 1.0 if (posmod(pad_k, 2) == 0) else -1.0
			var pad_lat: float = side_pad * (hw + ROAD_CORRIDOR_BUFFER_M + 0.85)
			var pad_xz: Vector2 = a_xz + f2 * loc_pad + Vector2(dir_r.x, dir_r.z) * pad_lat
			if not point_inside_any_capital_bounds(pad_xz.x, pad_xz.y, capital_bounds) and not _point_in_postroad_exclusions(pad_xz.x, pad_xz.y, 1.4, exclusions):
				var pady: float = float(sample_terrain_y.call(pad_xz.x, pad_xz.y))
				push_beveled_box(buf, Vector3(pad_xz.x, pady, pad_xz.y), dir_f, dir_r, 3.2, 2.0,
					-0.28, 0.055, KIT_GRAVEL_SHOULDER, KIT_SOIL, ZONE_SHOULDER,
					Color(0.84, 0.79, 0.70, 0.24), grade_id, 0.025, 0.10)
				metrics["verge_shoulder_pad_count"] = int(metrics["verge_shoulder_pad_count"]) + 1
		s_pad_global += pad_spacing_m
		pad_k += 1

	# Optional dressed-stone bridge approach abutment wing kerbs when seg_spec lists bridge_abutments
	var raw_abuts: Variant = seg_spec.get("bridge_abutments", [])
	if raw_abuts is Array:
		for ab_v: Variant in (raw_abuts as Array):
			if not (ab_v is Dictionary):
				continue
			var ab: Dictionary = ab_v as Dictionary
			var ab_xz: Vector2 = ab.get("xz", Vector2.ZERO) as Vector2
			if point_inside_any_capital_bounds(ab_xz.x, ab_xz.y, capital_bounds):
				continue
			for side_s: float in [-1.0, 1.0]:
				var wx_p: Vector2 = ab_xz + Vector2(dir_r.x, dir_r.z) * (side_s * (hw + 0.85))
				var wy_p: float = float(sample_terrain_y.call(wx_p.x, wx_p.y))
				push_beveled_box(buf, Vector3(wx_p.x, wy_p, wx_p.y), dir_f, dir_r, 2.4, 0.56,
					-0.42, 0.52, KIT_CURB_DRESSED_STONE, KIT_ASHLAR_CEREMONIAL, ZONE_CURB,
					Color(0.92, 0.90, 0.85, 0.14), grade_id, 0.032, 0.14)
				metrics["bridge_approach_wing_count"] = int(metrics["bridge_approach_wing_count"]) + 1

	# ------------------------------------------------------------------------
	# 3. Low Weathered Half-Buried Fieldstone Verge Kerbs (+0.06m..+0.12m) & Wheel-Rut Edge Stones
	# ------------------------------------------------------------------------
	var kerb_pitch: float = 1.05
	var kerb_cnt: int = int(floor(seg_len / kerb_pitch))
	for ki: int in range(kerb_cnt):
		var loc_s: float = (float(ki) + 0.5) * kerb_pitch
		var near_cv: bool = false
		for cv_s: float in culvert_local_s:
			if absf(loc_s - cv_s) <= 1.25:
				near_cv = true
				break
		if near_cv:
			continue
		for side_i: int in [-1, 1]:
			var side_f: float = float(side_i)
			var h_seed: int = road_hash + int(s_start) * 7 + ki * 37 + side_i * 11
			# Organic 10% weathered grass-encroachment gaps in fieldstone verge kerbs
			if hash_f01(h_seed, 1) < 0.10:
				continue
			var lat_j: float = (hash_f01(h_seed, 2) - 0.5) * 0.14
			var k_lat: float = side_f * (hw + 0.18 + lat_j)
			var k_xz: Vector2 = a_xz + f2 * loc_s + Vector2(dir_r.x, dir_r.z) * k_lat
			if point_inside_any_capital_bounds(k_xz.x, k_xz.y, capital_bounds):
				metrics["capital_bound_skips"] = int(metrics["capital_bound_skips"]) + 1
				continue
			if _point_in_postroad_exclusions(k_xz.x, k_xz.y, 0.8, exclusions):
				continue
			var ky: float = maxf(
				float(sample_terrain_y.call(k_xz.x, k_xz.y)),
				maxf(
					float(sample_terrain_y.call(k_xz.x - f2.x * 1.1, k_xz.y - f2.y * 1.1)),
					float(sample_terrain_y.call(k_xz.x + f2.x * 1.1, k_xz.y + f2.y * 1.1))
				)
			)
			var k_len: float = 0.68 + hash_f01(h_seed, 3) * 0.30
			var k_wid: float = 0.28 + hash_f01(h_seed, 4) * 0.12
			var k_h: float = 0.115 + hash_f01(h_seed, 5) * 0.065 # +0.115m..+0.180m proud of verge!
			var yaw_k: float = (hash_f01(h_seed, 6) - 0.5) * deg_to_rad(10.0)
			var kf: Vector3 = (dir_f * cos(yaw_k) - dir_r * sin(yaw_k)).normalized()
			var kr: Vector3 = Vector3(-kf.z, 0.0, kf.x).normalized()
			var shade: float = 0.86 + hash_f01(h_seed, 7) * 0.20
			var k_tint := Color(shade * 1.02, shade * 1.00, shade * 0.93, 0.20)
			var kit_k: int = KIT_CURB_DRESSED_STONE if (ki % 3 != 0) else KIT_NATURAL_ROCK
			push_beveled_box(buf, Vector3(k_xz.x, ky, k_xz.y), kf, kr, k_len, k_wid,
				-0.32, k_h, kit_k, KIT_GRAVEL_SHOULDER, ZONE_CURB, k_tint, grade_id, 0.028, 0.14)
			metrics["verge_kerb_count"] = int(metrics["verge_kerb_count"]) + 1

			# Occasional wheel-rut edge anchor cobbles just inside the verge kerb (+0.088m..+0.115m)
			if ki % 2 == 0 and hash_f01(h_seed, 8) < 0.70:
				var r_lat: float = side_f * (hw - 0.42 + (hash_f01(h_seed, 9) - 0.5) * 0.18)
				var r_xz: Vector2 = a_xz + f2 * (loc_s + (hash_f01(h_seed, 10) - 0.5) * 0.30) + Vector2(dir_r.x, dir_r.z) * r_lat
				if not point_inside_any_capital_bounds(r_xz.x, r_xz.y, capital_bounds):
					var ry: float = float(sample_terrain_y.call(r_xz.x, r_xz.y))
					var r_h: float = 0.088 + hash_f01(h_seed, 12) * 0.028
					push_beveled_box(buf, Vector3(r_xz.x, ry, r_xz.y), kf, kr, 0.44, 0.26,
						-0.28, r_h, KIT_COBBLE_POST_ROAD, KIT_GRAVEL_SHOULDER, ZONE_SHOULDER,
						Color(shade * 0.95, shade * 0.92, shade * 0.86, 0.24), grade_id, 0.020, 0.20)
					metrics["wheel_rut_stone_count"] = int(metrics["wheel_rut_stone_count"]) + 1

	# ------------------------------------------------------------------------
	# 4. Recessed Earth/Gravel Side Drainage Swales + Outer Drainage Berms (Both Verges)
	# ------------------------------------------------------------------------
	var sw_steps: int = clampi(int(ceil(seg_len / 3.0)), 2, 48)
	var swale_bed_tint := Color(0.56, 0.52, 0.45, 0.34)
	var swale_cheek_tint := Color(0.70, 0.66, 0.58, 0.26)
	var berm_tint := Color(0.76, 0.78, 0.64, 0.28)
	var uv2_swale := Vector2(float(KIT_GRAVEL_SHOULDER), float(KIT_SOIL))
	var uv2_berm := Vector2(float(KIT_NATURAL_MEADOW), float(KIT_GRAVEL_SHOULDER))

	for side_i: int in [-1, 1]:
		var side_f: float = float(side_i)
		var out_v: Vector3 = dir_r * side_f
		var lats: Array[float] = [
			hw + 0.34, # inner cheek at kerb back
			hw + 0.72, # swale invert inner
			hw + 1.24, # swale invert outer
			hw + 1.72, # outer drainage berm crest
			hw + 2.22, # outer berm toe anchored below meadow
		]
		var y_offs: Array[float] = [
			 0.055,
			 0.018, # damp recessed swale invert relative to local terrain
			 0.018,
			 0.135, # sculpted grassy earth drainage berm outside swale
			-0.180, # embedded cleanly into meadow slope
		]
		var strip_uv2s: Array[Vector2] = [uv2_swale, uv2_swale, uv2_swale, uv2_berm]
		var strip_tints: Array[Color] = [swale_cheek_tint, swale_bed_tint, swale_cheek_tint, berm_tint]
		var strip_wets: Array[float] = [0.35, 0.58, 0.38, 0.10]
		var strip_zones: Array[float] = [float(ZONE_GUTTER), float(ZONE_GUTTER), float(ZONE_SHOULDER), float(ZONE_NATURAL)]

		var grid_pts: Array[Array] = []
		var row_ok: Array[bool] = []
		grid_pts.resize(sw_steps + 1)
		row_ok.resize(sw_steps + 1)
		for si: int in range(sw_steps + 1):
			var loc_s: float = (float(si) / float(sw_steps)) * seg_len
			var c_xz: Vector2 = a_xz + f2 * loc_s
			var p_mid: Vector2 = c_xz + Vector2(out_v.x, out_v.z) * (hw + 1.0)
			var ok_r: bool = (
				not point_inside_any_capital_bounds(p_mid.x, p_mid.y, capital_bounds)
				and not _point_in_postroad_exclusions(p_mid.x, p_mid.y, 1.2, exclusions)
			)
			for cv_s: float in culvert_local_s:
				if absf(loc_s - cv_s) < 1.1:
					ok_r = false
					break
			row_ok[si] = ok_r
			var row_v: Array[Vector3] = []
			if ok_r:
				for li: int in range(lats.size()):
					var qx: float = c_xz.x + out_v.x * lats[li]
					var qz: float = c_xz.y + out_v.z * lats[li]
					var qy: float = float(sample_terrain_y.call(qx, qz)) + y_offs[li]
					row_v.append(Vector3(qx, qy, qz))
			grid_pts[si] = row_v

		for si: int in range(sw_steps):
			if not (row_ok[si] and row_ok[si + 1]):
				continue
			var r0: Array = grid_pts[si]
			var r1: Array = grid_pts[si + 1]
			var sa: float = s_start + (float(si) / float(sw_steps)) * seg_len
			var sb: float = s_start + (float(si + 1) / float(sw_steps)) * seg_len
			for bi: int in range(4):
				var v00: Vector3 = r0[bi] as Vector3
				var v10: Vector3 = r0[bi + 1] as Vector3
				var v11: Vector3 = r1[bi + 1] as Vector3
				var v01: Vector3 = r1[bi] as Vector3
				var nrm_raw: Vector3 = (v10 - v00).cross(v01 - v00)
				var nrm: Vector3 = nrm_raw.normalized() if nrm_raw.length_squared() > 1e-10 else Vector3.UP
				if nrm.y < 0.0:
					nrm = -nrm
				push_quad(buf, v00, v01, v11, v10, nrm, strip_tints[bi], strip_uv2s[bi],
					Vector4(sa, lats[bi], strip_zones[bi], grade_id),
					Vector4(sb, lats[bi], strip_zones[bi], grade_id),
					Vector4(sb, lats[bi + 1], strip_zones[bi], grade_id),
					Vector4(sa, lats[bi + 1], strip_zones[bi], grade_id),
					strip_wets[bi])
			metrics["swale_segment_count"] = int(metrics["swale_segment_count"]) + 1

	metrics["chunk_count"] = 1
	metrics["relief_triangles"] = buf.idx.size() / 3
	return {
		"buffer": buf,
		"metrics": metrics,
	}
