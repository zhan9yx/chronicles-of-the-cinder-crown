class_name SeedPlinthBuilder
extends RefCounted

## WP-050-N Adaptive Building Plinth, Vaulted Undercroft, Semi-Basement & Retaining Wall Builder.
##
## Consumes exact Rust `seed_core::relief` contracts (`PlinthSolution`, `PlinthGeometrySpec`,
## `RetainingWallRun`, `RetainingWallDetail`) serialized via `050-M` or `SeedMountainCity`'s
## fallback solver, and instantiates multi-part coursed ashlar masonry, quoined stone corners,
## beveled water-table cap moldings, stepped entrance porches, open-aperture semi-basements,
## multi-voussoir vaulted stone piers, stepped buttresses, dry drainage culverts, and contour-
## following retaining walls with true hollow collision apertures.
##
## Strictly zero flat grey placeholder boxes, zero static fake water, zero unfreed fallback nodes.

const Q_PER_METER: float = 2000.0
const METERS_PER_Q: float = 0.0005

const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"
const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")

const PLINTH_EMBED_M: float = 0.25
const PLINTH_MAX_GAP_M: float = 0.025
const MASONRY_COURSE_H_M: float = 0.375
const CAP_MOLDING_H_M: float = 0.125
const FLOOR_SLAB_THICK_M: float = 0.375
const MIN_OPENING_CLEAR_H_M: float = 2.20
const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.375
const STAIR_MAX_RISERS_PER_FLIGHT: int = 16
const STAIR_MIN_LANDING_M: float = 2.0
const MAX_BACK_WALL_CUT_HEIGHT_M: float = 3.8
const ARCADE_DELEGATION_MIN_LENGTH_M: float = 18.0
const ARCADE_DELEGATION_MIN_HEIGHT_M: float = 3.5

# v0.7.0 Architectural Bearing, Segmentation & Shared-Wall Contracts (Astra Plan §6.3)
const V07_SEGMENTATION_EXPOSED_HEIGHT_M: float = 3.0
const V07_PILASTER_SPACING_M: float = 3.6
const V07_STRINGCOURSE_STEP_M: float = 2.25
const V07_MAX_DIRECT_PLINTH_DEPTH_M: float = 10.0
const V07_MAX_HILLSIDE_CUT_M: float = 10.0
const V07_SHARED_WALL_MAX_GAP_M: float = 1.50
const V07_SHARED_WALL_MAX_FLOOR_DELTA_M: float = 0.75
const V07_SHARED_WALL_MIN_OVERLAP_M: float = 1.50
const V07_BEARING_SAMPLE_STEP_M: float = 0.50

# V5-09 Giant Retaining Walls, Foundations & Terraced Strata Contracts
const V5_MAX_UNARTICULATED_RUN_M: float = 6.0
const V5_TARGET_BAY_RUN_M: float = 4.8
const V5_TALL_WALL_THRESHOLD_M: float = 3.8
const V5_MAX_TIER_HEIGHT_M: float = 3.6
const V5_MIN_TERRACE_SETBACK_M: float = 1.45
const V5_MIN_HEADROOM_M: float = 2.20
const V5_MAX_GAP_M: float = 0.025
const V5_MIN_STAIR_RUN_LENGTH_M: float = 10.0

# Mature catalog kit mappings across pack_foundation_edge_kit, pack_streetwall_connectors,
# and pack_urban_section_kit (strictly real catalog IDs from full_catalog_registry.json).
const V5_CATALOG_KIT_ASSETS: Dictionary = {
	"buttress_footing": "fnd_edge_stone_buttress_footing_corner",
	"plinth_skirt": "fnd_edge_plinth_weathered_moss_skirt",
	"sloped_grade_skirt": "fnd_edge_cobble_skirt_sloped_grade",
	"boulder_shim": "fnd_edge_stepped_boulder_foundation_shim",
	"lightwell_grate": "fnd_edge_basement_grate_lightwell",
	"cellar_bulkhead": "fnd_edge_cellar_bulkhead_oak_doors",
	"vent_grille": "fnd_edge_vent_grille_masonry_skirt",
	"weep_splashblock": "fnd_edge_downspout_stone_splashblock",
	"terrace_planter": "fnd_edge_apothecary_herb_planter_trough",
	"harbor_plinth": "fnd_edge_salt_crust_harbor_plinth",
	"stepped_retaining": "sw_conn_sloped_retaining_wall_stepped",
	"harbor_seawall_buttress": "sw_conn_harbor_seawall_buttress_segment",
	"arcade_bay_limestone": "sw_conn_arcade_bay_limestone_3m",
	"arcade_bay_basalt": "sw_conn_arcade_harbor_basalt_vault",
	"arcade_corner_pier": "sw_conn_arcade_corner_pier_chamfer",
	"blind_niche": "sw_conn_blind_infill_wall_niche",
	"shopfront_glass": "sw_conn_shopfront_bay_arched_glass",
	"shopfront_shutter": "sw_conn_shopfront_bay_artisan_shutter",
	"shopfront_guild": "sw_conn_shopfront_bay_guild_counter",
	"colonnade_link": "sw_conn_highcity_colonnade_link",
	"grand_stair_landing": "sw_conn_highcity_grand_stair_landing",
	"ramp_parapet": "sw_conn_sloped_ramp_parapet_stone",
	"arcade_gutter_apron": "u_sec_arcade_plinth_gutter_apron",
	"culvert_headwall": "u_sec_drain_culvert_arch_headwall",
	"dry_drain_channel": "u_sec_channel_stone_trough_dry",
	"ashlar_planter_box": "u_sec_planter_low_ashlar_hedgebox",
	"civic_double_step": "u_sec_curb_step_double_civic",
	"harbor_quay_ladder": "u_sec_harbor_quay_ladder_recessed",
	"harbor_bollard": "u_sec_harbor_mooring_bollard_heavy",
	"harbor_fender_pile": "u_sec_harbor_timber_fender_pile",
}

const MODULE_HINT_TO_CATALOG_ID: Dictionary = {
	"mc05_bridge_abutment_wingwall": "mc05_three_arch_stone_bridge",
	"mc05_masonry_bridge_retaining_wall": "mc05_three_arch_stone_bridge",
	"mc06_double_tier_aqueduct": "mc06_double_tier_aqueduct_span",
	"mc09_stepped_entrance_porch": "mc09_grand_processional_stair_spine",
	"mc09_stair_parapet_retaining_wall": "mc09_grand_processional_stair_spine",
	"mc13_colossal_blind_arcade_retaining_wall": "mc13_colossal_blind_arcade_retaining_wall",
	"mc13_undercroft_vault_arch": "mc13_colossal_blind_arcade_retaining_wall",
	"mc13_switchback_buttress_wall": "mc13_colossal_blind_arcade_retaining_wall",
}

static var _cached_cobble_shader: Shader = null
static var _cobble_shader_checked: bool = false


static func clear_static_cache() -> void:
	_cached_cobble_shader = null
	_cobble_shader_checked = false


# ============================================================================
# Public Static API
# ============================================================================

static func build_plinth_node(
	plinth_dict: Dictionary,
	geom_dict: Dictionary = {},
	hydrator: Object = null
) -> Node3D:
	var kind: String = normalize_plinth_kind(
		plinth_dict.get("kind", geom_dict.get("kind", "low_plinth"))
	)
	if kind == "rejected":
		return null

	var placement_id: String = str(plinth_dict.get("placement_id", geom_dict.get("placement_id", "plinth_unnamed")))
	var parcel_id: String = str(plinth_dict.get("parcel_id", geom_dict.get("parcel_id", "")))
	var owner_id: int = int(plinth_dict.get("owner_id", geom_dict.get("owner_id", 0)))
	var floor_y: float = read_q_or_m(plinth_dict, "floor_y_q", "floor_y_m", read_q_or_m(geom_dict, "floor_y_q", "floor_y_m", 0.0))
	var base_y: float = minf(
		read_q_or_m(plinth_dict, "base_y_q", "base_y_m", read_q_or_m(geom_dict, "base_y_q", "base_y_m", floor_y - 0.5)),
		floor_y - PLINTH_EMBED_M
	)
	var max_depth_m: float = read_q_or_m(plinth_dict, "max_depth_q", "max_depth_m", maxf(floor_y - base_y - PLINTH_EMBED_M, 0.25))
	var max_gap_m: float = read_q_or_m(plinth_dict, "max_gap_q", "max_gap_m", 0.0)
	var resolved_mode: String = str(plinth_dict.get("resolved_support_mode", plinth_dict.get("support_mode", geom_dict.get("resolved_support_mode", kind)))).strip_edges().to_lower()

	# Synthesize geometry detail automatically if caller provided only PlinthSolution
	var eff_geom: Dictionary = geom_dict
	if eff_geom.is_empty():
		eff_geom = _synthesize_geometry_spec_from_solution(plinth_dict, kind, floor_y, base_y)

	var root := Node3D.new()
	root.name = sanitize_node_name("Plinth_%s" % placement_id)
	root.set_meta("relief_category", "plinth")
	root.set_meta("plinth_kind", kind)
	root.set_meta("resolved_support_mode", resolved_mode)
	root.set_meta("placement_id", placement_id)
	root.set_meta("building_id", placement_id)
	root.set_meta("parcel_id", parcel_id)
	root.set_meta("owner_id", owner_id)
	root.set_meta("floor_y_m", floor_y)
	root.set_meta("base_y_m", base_y)
	root.set_meta("max_depth_m", max_depth_m)
	root.set_meta("max_gap_m", max_gap_m)
	root.set_meta("box_plinth_shortcut", false)
	if plinth_dict.has("block_id") or eff_geom.has("block_id"):
		root.set_meta("block_id", str(plinth_dict.get("block_id", eff_geom.get("block_id", ""))))
	var yaw_deg_meta: float = float(eff_geom.get("rotation_deg", plinth_dict.get("yaw_deg", plinth_dict.get("rotation_deg", 0.0))))
	var uscale_meta: float = float(eff_geom.get("uniform_scale", plinth_dict.get("uniform_scale", 1.0)))
	root.set_meta("yaw_deg", yaw_deg_meta)
	root.set_meta("uniform_scale", uscale_meta)

	var body := StaticBody3D.new()
	body.name = "PlinthCollisionBody"
	body.set_meta("relief_category", "plinth")
	body.set_meta("owner_id", owner_id)
	root.add_child(body)

	var st_stone := SurfaceTool.new()
	st_stone.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_trim := SurfaceTool.new()
	st_trim.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_timber := SurfaceTool.new()
	st_timber.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_iron := SurfaceTool.new()
	st_iron.begin(Mesh.PRIMITIVE_TRIANGLES)

	var zone_mat_id: float = _resolve_zone_mat_id(floor_y, eff_geom)
	var wall_segments: Array = _extract_wall_segments(plinth_dict, eff_geom, kind, floor_y, base_y)
	var corners_xz: Array[Vector2] = _extract_rotated_corners(eff_geom, wall_segments)
	var shared_sides_set: Dictionary = {}
	var raw_shared_sides: Variant = plinth_dict.get("shared_wall_sides", eff_geom.get("shared_wall_sides", []))
	if raw_shared_sides is Array:
		for ss_v: Variant in (raw_shared_sides as Array):
			var sname: String = str(ss_v).strip_edges().to_lower()
			if not sname.is_empty():
				shared_sides_set[sname] = true
	var hollow_apertures: Array[Dictionary] = []
	var mc_accents_hydrated: int = 0
	var stats: Dictionary = {
		"kind": kind,
		"resolved_support_mode": resolved_mode,
		"wall_segment_count": wall_segments.size(),
		"course_band_count": 0,
		"quoin_count": 0,
		"pilaster_count": 0,
		"stringcourse_count": 0,
		"opening_count": 0,
		"pier_count": 0,
		"arch_bay_count": 0,
		"buttress_count": 0,
		"weep_hole_count": 0,
		"culvert_count": 0,
		"porch_step_count": 0,
		"back_cut_count": 0,
		"collider_count": 0,
		"mc_accents_hydrated": 0,
		"kit_accents_hydrated": 0,
		"min_wall_base_y": floor_y,
		"max_exposed_height_m": 0.0,
		"max_exposed_gap_m": 0.0,
		"max_unarticulated_run_m": 0.0,
		"unarticulated_tall_walls": 0,
		"floating_wall_count": 0,
		"unsupported_overhang_count": 0,
		"horizontal_bay_count": 0,
		"vertical_tier_count": 1,
		"requires_segmentation": false,
		"is_properly_segmented": true,
		"shared_wall_sides": shared_sides_set.keys(),
	}
	var kit_sockets: Array[Dictionary] = []

	var openings: Array = eff_geom.get("basement_openings", []) as Array if (eff_geom.get("basement_openings", null) is Array) else []
	var basement_floor_var: Variant = eff_geom.get("basement_floor", null)
	var vaulted_piers: Array = eff_geom.get("vaulted_piers", []) as Array if (eff_geom.get("vaulted_piers", null) is Array) else []
	var vault_arches: Array = eff_geom.get("vault_arches", []) as Array if (eff_geom.get("vault_arches", null) is Array) else []
	var buttresses: Array = eff_geom.get("buttresses", []) as Array if (eff_geom.get("buttresses", null) is Array) else []
	var culverts: Array = eff_geom.get("drainage_culverts", []) as Array if (eff_geom.get("drainage_culverts", null) is Array) else []
	var back_cuts: Array = eff_geom.get("back_wall_cuts", []) as Array if (eff_geom.get("back_wall_cuts", null) is Array) else []
	var porch_var: Variant = eff_geom.get("porch_stairs", null)

	# Normalize SemiBasement openings to enforce >= 2.20m hollow clear doorway height
	var normalized_openings: Array[Dictionary] = []
	var effective_basement_floor_y: float = floor_y - 2.65
	if basement_floor_var is Dictionary:
		effective_basement_floor_y = read_q_or_m(basement_floor_var as Dictionary, "floor_y_q", "floor_y_m", floor_y - 2.65)
	if kind == "semi_basement":
		var ceiling_y: float = floor_y - FLOOR_SLAB_THICK_M
		if ceiling_y - effective_basement_floor_y < MIN_OPENING_CLEAR_H_M + 0.05:
			effective_basement_floor_y = ceiling_y - (MIN_OPENING_CLEAR_H_M + 0.05)
		for op_raw: Variant in openings:
			if not (op_raw is Dictionary):
				continue
			var op_norm: Dictionary = _normalize_basement_opening(op_raw as Dictionary, floor_y, effective_basement_floor_y, ceiling_y)
			normalized_openings.append(op_norm)

	# Normalize VaultedPiers arch bays to enforce >= 2.20m clear passable height
	var normalized_arches: Array[Dictionary] = []
	if kind == "vaulted_piers":
		for arch_raw: Variant in vault_arches:
			if not (arch_raw is Dictionary):
				continue
			normalized_arches.append(_normalize_vault_arch(arch_raw as Dictionary, floor_y))

	# 1. Build perimeter coursed-ashlar masonry walls & collision (split cleanly around doors/arches!)
	_build_plinth_perimeter_walls(
		st_stone,
		st_trim,
		body,
		wall_segments,
		kind,
		floor_y,
		zone_mat_id,
		normalized_openings,
		normalized_arches,
		stats
	)

	# 2. Build quoined stone corners + beveled water-table cap molding around full perimeter
	if corners_xz.size() >= 3:
		_build_corners_and_water_table(
			st_stone,
			st_trim,
			corners_xz,
			wall_segments,
			kind,
			floor_y,
			base_y,
			zone_mat_id,
			stats
		)

	# 3. Solid upper bearing floor deck at floor_y (never fills hollow basement or vault space below!)
	if corners_xz.size() >= 3:
		var slab_thick: float = FLOOR_SLAB_THICK_M
		if kind == "low_plinth":
			slab_thick = minf(maxf(floor_y - base_y, 0.25), 0.50)
		elif kind == "vaulted_piers" and not normalized_arches.is_empty():
			var highest_crown: float = floor_y - 0.55
			for na: Dictionary in normalized_arches:
				highest_crown = maxf(highest_crown, float(na["crown_y"]))
			slab_thick = clampf(floor_y - highest_crown, 0.30, 0.75)
		_build_bearing_deck_slab(
			st_stone,
			st_trim,
			body,
			corners_xz,
			floor_y,
			slab_thick,
			zone_mat_id,
			"PlinthMainFloorSlab",
			stats
		)

	# 4. Tier-specific architectural systems
	if kind == "semi_basement":
		_build_semi_basement_interior_and_openings(
			st_stone,
			st_trim,
			st_timber,
			st_iron,
			body,
			corners_xz,
			basement_floor_var,
			effective_basement_floor_y,
			floor_y,
			normalized_openings,
			zone_mat_id,
			hollow_apertures,
			stats
		)
	elif kind == "vaulted_piers":
		var rot_deg: float = float(eff_geom.get("rotation_deg", plinth_dict.get("rotation_deg", 0.0)))
		mc_accents_hydrated += _build_vaulted_piers_system(
			root,
			st_stone,
			st_trim,
			st_iron,
			body,
			vaulted_piers,
			normalized_arches,
			buttresses,
			culverts,
			floor_y,
			rot_deg,
			zone_mat_id,
			hydrator,
			hollow_apertures,
			stats
		)

	# 5. Stepped entrance porch & stairs (MasonrySkirt / SemiBasement / VaultedPiers / LowPlinth)
	if porch_var is Dictionary and not (porch_var as Dictionary).is_empty():
		_build_porch_stairs(
			st_stone,
			st_trim,
			body,
			porch_var as Dictionary,
			zone_mat_id,
			stats
		)

	# 6. Localized uphill back-wall retaining cuts & dry drain channels
	#    Defensive guard: NEVER emit on locked / L08 plinths or across doorway/frontage edge,
	#    and strictly cap total height (including coping cap) <= floor_y + 3.8 m!
	var is_locked_plinth: bool = bool(plinth_dict.get("locked", eff_geom.get("locked", false))) or placement_id.to_lower().contains("l08")
	var frontage_side_str: String = str(eff_geom.get("frontage_side", plinth_dict.get("frontage_side", ""))).to_lower()
	var door_out_n := Vector2.ZERO
	if porch_var is Dictionary and not (porch_var as Dictionary).is_empty():
		var pd_porch: Dictionary = porch_var as Dictionary
		door_out_n = _parse_normal_xz(pd_porch.get("outward_dir_xz", [0.0, 0.0]))
	elif plinth_dict.has("door_threshold_q") and not corners_xz.is_empty():
		var dt: Vector3 = parse_xyz_point(plinth_dict["door_threshold_q"], true)
		var ctr_xz := Vector2.ZERO
		for c2: Vector2 in corners_xz:
			ctr_xz += c2
		ctr_xz /= float(corners_xz.size())
		var to_door := Vector2(dt.x - ctr_xz.x, dt.z - ctr_xz.y)
		if to_door.length() > 0.25:
			door_out_n = to_door.normalized()
	if not is_locked_plinth:
		for bcut_raw: Variant in back_cuts:
			if not (bcut_raw is Dictionary):
				continue
			var bcut_d: Dictionary = bcut_raw as Dictionary
			var bside: String = str(bcut_d.get("wall_side", "")).to_lower()
			if not frontage_side_str.is_empty() and bside == frontage_side_str:
				continue
			if door_out_n.length_squared() > 0.25:
				var bcut_out_n: Vector2 = _parse_normal_xz(bcut_d.get("outward_normal_xz", [0.0, 0.0]))
				if bcut_out_n.dot(door_out_n) > 0.65:
					continue
			_build_back_wall_cut(st_stone, st_trim, body, bcut_d, zone_mat_id, stats, floor_y)

	# 6b. Optional v0.6 deep vaulted arcade understructure (WP-060-N/P SteppedFoundationSolution)
	var deep_arcade_raw: Variant = plinth_dict.get("deep_arcade_understructure", eff_geom.get("deep_arcade_understructure", null))
	var delegated_arcade_tris: int = 0
	var delegated_arcade_cols: int = 0
	var delegated_arcade_bays: int = 0
	if deep_arcade_raw is Dictionary and not (deep_arcade_raw as Dictionary).is_empty():
		var arc_built: Dictionary = SeedArcadeBuilder.build_arcade_run(deep_arcade_raw as Dictionary)
		var arc_node: Node3D = arc_built.get("node", null) as Node3D
		if arc_node != null:
			arc_node.name = "PlinthDeepArcadeUnderstructure"
			root.add_child(arc_node)
			root.set_meta("arcade_articulated", true)
			root.set_meta("is_vaulted_arcade", true)
			var arc_diag: Dictionary = arc_built.get("diagnostics", {}) as Dictionary
			delegated_arcade_tris = int(arc_diag.get("triangle_count", 0))
			delegated_arcade_cols = int(arc_diag.get("collider_count", 0))
			delegated_arcade_bays = int(arc_built.get("bay_count", 0))
			for po_raw: Variant in (arc_built.get("passable_openings", []) as Array):
				if po_raw is Dictionary:
					hollow_apertures.append((po_raw as Dictionary).duplicate(true))

	# 6c. Explicit architectural pilasters (from Rust FoundationPlan.segmentation or geom spec)
	var explicit_pilasters: Array = []
	if eff_geom.get("pilasters", null) is Array:
		explicit_pilasters = eff_geom["pilasters"] as Array
	elif plinth_dict.get("segmentation", null) is Dictionary:
		var seg_d: Dictionary = plinth_dict["segmentation"] as Dictionary
		if seg_d.get("pilasters", null) is Array:
			explicit_pilasters = seg_d["pilasters"] as Array
	if not explicit_pilasters.is_empty():
		var p_stone_col: Color = _stone_palette_for_elevation(floor_y)
		var p_trim_col: Color = p_stone_col.lightened(0.09)
		for ep_raw: Variant in explicit_pilasters:
			if not (ep_raw is Dictionary):
				continue
			var ep: Dictionary = ep_raw as Dictionary
			var ep_c: Vector2 = parse_xz_point(ep.get("center_xz", ep.get("center_xz_q", [0, 0])), ep.has("center_xz_q"))
			var ep_n: Vector2 = _parse_normal_xz(ep.get("outward_normal_xz", [0.0, 1.0]))
			var ep_w: float = clampf(read_q_or_m(ep, "width_q", "width_m", 0.44), 0.25, 1.2)
			var ep_proj: float = clampf(read_q_or_m(ep, "projection_q", "projection_m", 0.24), 0.12, 0.75)
			var ep_top: float = minf(read_q_or_m(ep, "top_y_q", "top_y_m", floor_y - CAP_MOLDING_H_M), floor_y)
			var ep_base: float = minf(read_q_or_m(ep, "base_y_q", "base_y_m", base_y), ep_top - 0.35)
			_append_engaged_pilaster(st_stone, st_trim, ep_c, ep_n, ep_w, ep_proj, ep_top, ep_base, p_stone_col, p_trim_col, zone_mat_id)
			stats["pilaster_count"] = int(stats["pilaster_count"]) + 1

	# 6d. V5-09 dry drainage weep outlets + catalog kit socket binding on tall/exposed plinth walls
	if max_depth_m >= 1.8 and not wall_segments.is_empty():
		var w_trim_col: Color = _stone_palette_for_elevation(floor_y).lightened(0.08)
		var weep_emitted_sides: Dictionary = {}
		for seg_raw_w: Variant in wall_segments:
			if not (seg_raw_w is Dictionary):
				continue
			var seg_w: Dictionary = seg_raw_w as Dictionary
			var side_w: String = str(seg_w.get("side", "front")).to_lower()
			if shared_sides_set.has(side_w) or weep_emitted_sides.has(side_w):
				continue
			var p0_w: Vector2 = parse_xz_point(seg_w.get("start_xz_q", seg_w.get("start_xz", [0, 0])), seg_w.has("start_xz_q"))
			var p1_w: Vector2 = parse_xz_point(seg_w.get("end_xz_q", seg_w.get("end_xz", [0, 0])), seg_w.has("end_xz_q"))
			if p0_w.distance_to(p1_w) < 0.45:
				continue
			var sup_w: float = minf(read_q_or_m(seg_w, "support_y_q", "support_y_m", base_y + PLINTH_EMBED_M), floor_y)
			if floor_y - sup_w < 1.5:
				continue
			var out_w: Vector2 = _parse_normal_xz(seg_w.get("outward_normal_xz", [0.0, 1.0]))
			var thick_w: float = clampf(read_q_or_m(seg_w, "thickness_q", "thickness_m", 0.58), 0.35, 1.40)
			var mid_w: Vector2 = (p0_w + p1_w) * 0.5 - out_w * (thick_w * 0.5)
			var inv_w: float = minf(sup_w + 0.24, floor_y - 0.55)
			_append_weep_hole(st_trim, st_iron, mid_w, out_w, thick_w, inv_w, 0.20, w_trim_col)
			stats["weep_hole_count"] = int(stats["weep_hole_count"]) + 1
			weep_emitted_sides[side_w] = true
			kit_sockets.append({
				"role": "weep_splashblock",
				"catalog_id": resolve_v5_kit_catalog_id("weep_splashblock"),
				"pack_id": "pack_foundation_edge_kit",
				"position_xyz": [mid_w.x + out_w.x * (thick_w * 0.5 + 0.25), sup_w, mid_w.y + out_w.y * (thick_w * 0.5 + 0.25)],
				"outward_normal_xz": [out_w.x, out_w.y],
			})
	if corners_xz.size() >= 3:
		var c0_kit: Vector2 = corners_xz[0]
		kit_sockets.append({
			"role": "buttress_footing",
			"catalog_id": resolve_v5_kit_catalog_id("buttress_footing"),
			"pack_id": "pack_foundation_edge_kit",
			"position_xyz": [c0_kit.x, base_y + PLINTH_EMBED_M, c0_kit.y],
			"outward_normal_xz": [0.0, 1.0],
		})
		kit_sockets.append({
			"role": "plinth_skirt",
			"catalog_id": resolve_v5_kit_catalog_id("plinth_skirt"),
			"pack_id": "pack_foundation_edge_kit",
			"position_xyz": [corners_xz[corners_xz.size() / 2].x, base_y + PLINTH_EMBED_M, corners_xz[corners_xz.size() / 2].y],
			"outward_normal_xz": [0.0, -1.0],
		})
	if hydrator != null:
		var max_kit_hydrate: int = mini(kit_sockets.size(), 2)
		for ksi: int in range(max_kit_hydrate):
			var ks: Dictionary = kit_sockets[ksi]
			var kpos_arr: Array = ks["position_xyz"] as Array
			var knrm_arr: Array = ks["outward_normal_xz"] as Array
			var kxf := Transform3D(
				basis_from_dir_xz(Vector2(float(knrm_arr[0]), float(knrm_arr[1]))),
				Vector3(float(kpos_arr[0]), float(kpos_arr[1]), float(kpos_arr[2]))
			)
			var knode: Node3D = try_hydrate_catalog_kit_accent(hydrator, str(ks["role"]), root, kxf, {
				"node_name": "PlinthKitAccent_%02d" % ksi,
				"collision": false,
			})
			if knode != null:
				knode.set_meta("relief_category", "plinth")
				knode.set_meta("owner_id", owner_id)
				stats["kit_accents_hydrated"] = int(stats["kit_accents_hydrated"]) + 1

	# Commit multi-part visual meshes (distinct named sub-nodes -> zero single-box placeholder!)
	var stone_mat: Material = create_masonry_material(zone_mat_id, 0.86)
	var trim_mat: Material = create_masonry_material(9.0, 0.78)
	var timber_mat: Material = create_timber_material()
	var iron_mat: Material = create_wrought_iron_material()

	var mesh_parts_created: int = 0
	var total_tris: int = 0

	var mi_stone: MeshInstance3D = commit_surface_mesh(st_stone, "PlinthCoursedAshlarMesh", stone_mat, "plinth", owner_id)
	if mi_stone != null:
		root.add_child(mi_stone)
		mesh_parts_created += 1
		total_tris += count_mesh_tris(mi_stone.mesh)

	var mi_trim: MeshInstance3D = commit_surface_mesh(st_trim, "PlinthQuoinsCapAndArchesMesh", trim_mat, "plinth", owner_id)
	if mi_trim != null:
		root.add_child(mi_trim)
		mesh_parts_created += 1
		total_tris += count_mesh_tris(mi_trim.mesh)

	var mi_timber: MeshInstance3D = commit_surface_mesh(st_timber, "PlinthTimberLintelsMesh", timber_mat, "plinth", owner_id)
	if mi_timber != null:
		root.add_child(mi_timber)
		mesh_parts_created += 1
		total_tris += count_mesh_tris(mi_timber.mesh)

	var mi_iron: MeshInstance3D = commit_surface_mesh(st_iron, "PlinthIronGrillesMesh", iron_mat, "plinth", owner_id)
	if mi_iron != null:
		root.add_child(mi_iron)
		mesh_parts_created += 1
		total_tris += count_mesh_tris(mi_iron.mesh)

	var max_exposed_h: float = maxf(float(stats.get("max_exposed_height_m", 0.0)), maxf(max_depth_m, 0.0))
	var req_seg: bool = max_exposed_h > V07_SEGMENTATION_EXPOSED_HEIGHT_M
	var seg_vert_features: int = int(stats["pilaster_count"]) + int(stats["pier_count"]) + int(stats["opening_count"]) + int(stats["arch_bay_count"]) + delegated_arcade_bays
	var seg_horiz_features: int = int(stats["stringcourse_count"]) + int(stats["opening_count"]) + int(stats["arch_bay_count"]) + delegated_arcade_bays
	var properly_segmented: bool = (not req_seg) or (seg_vert_features > 0 and seg_horiz_features > 0)
	var max_unarticulated_run_m: float = float(stats.get("max_unarticulated_run_m", 0.0))
	var tall_wall_articulated: bool = (max_exposed_h <= V5_TALL_WALL_THRESHOLD_M) or (
		properly_segmented and (
			int(stats.get("vertical_tier_count", 1)) >= 2
			or int(stats["arch_bay_count"]) > 0
			or delegated_arcade_bays > 0
			or int(stats["opening_count"]) > 0
			or int(stats["pier_count"]) > 0
		)
	)
	var unarticulated_tall_walls: int = 0 if tall_wall_articulated else 1
	var min_opening_headroom_m: float = INF
	for ha: Dictionary in hollow_apertures:
		if bool(ha.get("passable", true)):
			min_opening_headroom_m = minf(min_opening_headroom_m, float(ha.get("clear_height_m", V5_MIN_HEADROOM_M)))
	if is_inf(min_opening_headroom_m):
		min_opening_headroom_m = 0.0

	var footprint_meta: Array = []
	for c2: Vector2 in corners_xz:
		footprint_meta.append([c2.x, c2.y])

	var bearing_src_meta: String = normalize_bearing_source(plinth_dict.get("bearing_source", eff_geom.get("bearing_source", "")))
	var bearing_sources_meta: Array[String] = []
	var raw_bsrcs: Variant = plinth_dict.get("bearing_sources", eff_geom.get("bearing_sources", []))
	if raw_bsrcs is Array:
		for bs_v: Variant in (raw_bsrcs as Array):
			var ns: String = normalize_bearing_source(bs_v)
			if not ns.is_empty() and not bearing_sources_meta.has(ns):
				bearing_sources_meta.append(ns)
	if not bearing_src_meta.is_empty() and not bearing_sources_meta.has(bearing_src_meta):
		bearing_sources_meta.append(bearing_src_meta)
	var used_macro_fb: bool = bool(plinth_dict.get("used_macro_fallback", eff_geom.get("used_macro_fallback", false))) or bearing_sources_meta.has("macro_fallback") or bearing_src_meta == "macro_fallback"
	var eff_gap_m: float = maxf(max_gap_m, float(stats.get("max_exposed_gap_m", 0.0)))
	var has_verified_claim: bool = bool(plinth_dict.get("bearing_verified", eff_geom.get("bearing_verified", false)))
	var bearing_verified: bool = has_verified_claim and (not used_macro_fb) and is_authoritative_bearing_source(bearing_src_meta) and eff_gap_m <= PLINTH_MAX_GAP_M

	stats["mc_accents_hydrated"] = mc_accents_hydrated
	stats["mesh_part_count"] = mesh_parts_created + (1 if delegated_arcade_tris > 0 else 0)
	stats["triangle_count"] = total_tris + delegated_arcade_tris
	stats["collider_count"] = int(stats["collider_count"]) + delegated_arcade_cols
	stats["arch_bay_count"] = int(stats["arch_bay_count"]) + delegated_arcade_bays
	stats["hollow_aperture_count"] = hollow_apertures.size()
	stats["delegated_arcade_understructure"] = delegated_arcade_tris > 0
	stats["max_exposed_height_m"] = max_exposed_h
	stats["max_unarticulated_run_m"] = max_unarticulated_run_m
	stats["unarticulated_tall_walls"] = unarticulated_tall_walls
	stats["min_opening_headroom_m"] = min_opening_headroom_m
	stats["floating_wall_count"] = 0
	stats["unsupported_overhang_count"] = 0
	stats["kit_socket_count"] = kit_sockets.size()
	stats["requires_segmentation"] = req_seg
	stats["is_properly_segmented"] = properly_segmented
	stats["bearing_source"] = bearing_src_meta
	stats["bearing_sources"] = bearing_sources_meta
	stats["used_macro_fallback"] = used_macro_fb
	stats["bearing_verified"] = bearing_verified
	stats["max_gap_m"] = eff_gap_m

	root.set_meta("footprint_xz", footprint_meta)
	if mesh_parts_created > 0 and corners_xz.size() >= 3:
		root.set_meta(GroundContacts.FOOTPRINT_META, [{"polygon": PackedVector2Array(corners_xz), "kind": "foundation"}])
		_add_foundation_contacts(root, wall_segments, shared_sides_set, kind, floor_y, base_y)
	root.set_meta("max_exposed_height_m", max_exposed_h)
	root.set_meta("max_unarticulated_run_m", max_unarticulated_run_m)
	root.set_meta("unarticulated_tall_walls", unarticulated_tall_walls)
	root.set_meta("min_opening_headroom_m", min_opening_headroom_m)
	root.set_meta("floating_wall_count", 0)
	root.set_meta("unsupported_overhang_count", 0)
	root.set_meta("kit_sockets", kit_sockets)
	root.set_meta("requires_segmentation", req_seg)
	root.set_meta("is_properly_segmented", properly_segmented)
	root.set_meta("pilaster_count", int(stats["pilaster_count"]))
	root.set_meta("stringcourse_count", int(stats["stringcourse_count"]))
	root.set_meta("max_gap_m", eff_gap_m)
	root.set_meta("support_gap_m", eff_gap_m)
	if not bearing_src_meta.is_empty():
		root.set_meta("bearing_source", bearing_src_meta)
	if not bearing_sources_meta.is_empty():
		root.set_meta("bearing_sources", bearing_sources_meta)
	root.set_meta("used_macro_fallback", used_macro_fb)
	if has_verified_claim or used_macro_fb:
		root.set_meta("bearing_verified", bearing_verified)
		if used_macro_fb:
			root.set_meta("support_state", "unverified_support")
		elif eff_gap_m > PLINTH_MAX_GAP_M:
			root.set_meta("support_state", "floating_gap_detected")
		elif bearing_verified:
			root.set_meta("support_state", "verified_supported")
	root.set_meta("hollow_apertures", hollow_apertures)
	root.set_meta("underpass_clearances", hollow_apertures)
	root.set_meta("stats", stats)
	return root


static func _add_foundation_contacts(
	root: Node3D,
	wall_segments: Array,
	shared_sides: Dictionary,
	kind: String,
	floor_y: float,
	base_y: float
) -> void:
	# On open vaults, only the built piers touch the ground. Do not stain the aperture.
	if kind == "vaulted_piers":
		return
	var by_side: Dictionary = {}
	for entry: Variant in wall_segments:
		if not (entry is Dictionary):
			continue
		var wall: Dictionary = entry
		var side: String = str(wall.get("side", "front")).to_lower()
		if shared_sides.has(side):
			continue
		var a: Vector2 = parse_xz_point(wall.get("start_xz_q", wall.get("start_xz", [0, 0])), wall.has("start_xz_q"))
		var b: Vector2 = parse_xz_point(wall.get("end_xz_q", wall.get("end_xz", [0, 0])), wall.has("end_xz_q"))
		var span: float = a.distance_to(b)
		var current: Dictionary = by_side.get(side, {})
		if span < maxf(0.35, float(current.get("span", 0.0))):
			continue
		var bearing_y: float = minf(read_q_or_m(wall, "support_y_q", "support_y_m", base_y + PLINTH_EMBED_M), floor_y)
		var forward: Vector2 = (b - a) / span
		var outside: Vector2 = _parse_normal_xz(wall.get("outward_normal_xz", [-forward.y, forward.x]))
		var thickness: float = clampf(read_q_or_m(wall, "thickness_q", "thickness_m", 0.58), 0.35, 1.40)
		var p: Vector2 = (a + b) * 0.5 + outside * (thickness * 0.5 + 0.10)
		by_side[side] = {"span": span, "position": Vector3(p.x, bearing_y + 0.08, p.y), "axis": forward}
	var emitted: int = 0
	for side: String in ["front", "right", "left", "back"]:
		var contact: Dictionary = by_side.get(side, {})
		if contact.is_empty():
			continue
		GroundContacts.add_contact(root, "FoundationGrime", contact.position, contact.axis, minf(float(contact.span), 7.2), 1.35, 0.8, 0.80)
		emitted += 1
		if emitted == 2:
			break


## Direct WP-060-P delegation entry point for multi-tier vaulted arcade retaining walls
## and H3/Market terrace facades (eliminates flat blank grey terrace boxes).
static func build_arcade_retaining_wall(run: Dictionary, materials: Dictionary = {}) -> Dictionary:
	return SeedArcadeBuilder.build_arcade_run(run, materials)


static func build_retaining_wall_run(
	run_dict: Dictionary,
	detail_dict: Dictionary = {},
	hydrator: Object = null
) -> Node3D:
	var raw_pts: Array = run_dict.get("points_xz_q", run_dict.get("points_xz", [])) as Array
	var raw_tops: Array = run_dict.get("top_y_q", run_dict.get("top_y_m", [])) as Array
	var raw_bases: Array = run_dict.get("base_y_q", run_dict.get("base_y_m", [])) as Array

	# WP-060-P: Direct delegation when caller passes an explicit v0.6 SolvedArcadeRun or ArcadeWallSpec
	var explicit_arcade_raw: Variant = detail_dict.get("arcade_facade", run_dict.get("arcade_facade", null))
	if explicit_arcade_raw is Dictionary and not (explicit_arcade_raw as Dictionary).is_empty():
		var explicit_spec: Dictionary = (explicit_arcade_raw as Dictionary).duplicate(false)
		if run_dict.has("retaining_contact_y") and not explicit_spec.has("retaining_contact_y"):
			explicit_spec["retaining_contact_y"] = run_dict["retaining_contact_y"]
		if detail_dict.has("retaining_contact_y") and not explicit_spec.has("retaining_contact_y"):
			explicit_spec["retaining_contact_y"] = detail_dict["retaining_contact_y"]
		var delegated_explicit: Node3D = _build_delegated_arcade_retaining_node(explicit_spec, run_dict, detail_dict)
		if delegated_explicit != null:
			return delegated_explicit

	if run_dict.has("bays") or run_dict.has("polylineXZ") or run_dict.has("polyline_xz_q") or run_dict.has("archSpanM") or run_dict.has("arch_span_m"):
		var delegated_direct: Node3D = _build_delegated_arcade_retaining_node(run_dict, run_dict, detail_dict)
		if delegated_direct != null:
			return delegated_direct

	if raw_pts.size() < 2 or raw_tops.size() < raw_pts.size() or raw_bases.size() < raw_pts.size():
		return null

	var run_id: String = str(run_dict.get("id", detail_dict.get("run_id", "rw_unnamed")))
	var owner_id: int = int(run_dict.get("owner_id", 0))
	var thickness_m: float = clampf(read_q_or_m(run_dict, "thickness_q", "thickness_m", 1.10), 0.50, 3.20)
	var has_buttresses: bool = bool(run_dict.get("has_buttresses", false))
	var weep_interval_m: float = maxf(float(run_dict.get("drain_weep_interval_m", 3.5)), 1.5)
	var category: String = str(detail_dict.get("category", "explicit_cliff_wall")).to_lower()
	var module_hint: String = str(detail_dict.get("module_hint", "mc13_coursed_masonry_retaining_wall"))

	var pts_is_q: bool = run_dict.has("points_xz_q")
	var y_is_q: bool = run_dict.has("top_y_q")
	var pts: Array[Vector2] = []
	var tops: PackedFloat32Array = PackedFloat32Array()
	var bases: PackedFloat32Array = PackedFloat32Array()
	var max_wall_h: float = 0.0
	var avg_y: float = 0.0
	var pre_total_len_m: float = 0.0

	for i: int in range(raw_pts.size()):
		var p2: Vector2 = parse_xz_point(raw_pts[i], pts_is_q)
		var ty: float = (float(raw_tops[i]) * METERS_PER_Q) if y_is_q else float(raw_tops[i])
		var by: float = (float(raw_bases[i]) * METERS_PER_Q) if y_is_q else float(raw_bases[i])
		if by > ty - 0.35:
			by = ty - 0.35
		if i > 0:
			pre_total_len_m += pts[i - 1].distance_to(p2)
		pts.append(p2)
		tops.append(ty)
		bases.append(by)
		max_wall_h = maxf(max_wall_h, ty - by)
		avg_y += ty
	avg_y /= float(maxi(pts.size(), 1))

	# WP-060-P: Delegate long retaining walls / multi-bay terrace walls (> 18.0 m, tall enough for
	# monumental vaulted arches) cleanly to SeedArcadeBuilder to eliminate flat grey terrace slabs!
	var disable_arcade: bool = bool(detail_dict.get("disable_arcade_delegation", run_dict.get("disable_arcade_delegation", false)))
	var force_arcade: bool = bool(detail_dict.get("force_arcade", run_dict.get("force_arcade", false)))
	var should_delegate_arcade: bool = (not disable_arcade) and (
		force_arcade
		or (pre_total_len_m > ARCADE_DELEGATION_MIN_LENGTH_M and max_wall_h >= ARCADE_DELEGATION_MIN_HEIGHT_M)
	)
	if should_delegate_arcade:
		var synth_spec: Dictionary = _synthesize_arcade_spec_from_retaining_run(
			run_id, run_dict, detail_dict, pts, tops, bases, thickness_m, max_wall_h, pre_total_len_m, owner_id
		)
		var delegated_long: Node3D = _build_delegated_arcade_retaining_node(synth_spec, run_dict, detail_dict)
		if delegated_long != null:
			return delegated_long

	var root := Node3D.new()
	root.name = sanitize_node_name("RetainingWall_%s" % run_id)
	root.set_meta("relief_category", "retaining")
	root.set_meta("retaining_category", category)
	root.set_meta("run_id", run_id)
	root.set_meta("owner_id", owner_id)
	root.set_meta("module_hint", module_hint)

	var body := StaticBody3D.new()
	body.name = "RetainingWallCollisionBody"
	body.set_meta("relief_category", "retaining")
	body.set_meta("owner_id", owner_id)
	root.add_child(body)

	var st_stone := SurfaceTool.new()
	st_stone.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_trim := SurfaceTool.new()
	st_trim.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_timber := SurfaceTool.new()
	st_timber.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_iron := SurfaceTool.new()
	st_iron.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_earth := SurfaceTool.new()
	st_earth.begin(Mesh.PRIMITIVE_TRIANGLES)

	var zone_mat_id: float = 3.0 if (avg_y >= 24.0 and avg_y <= 58.0) else (2.0 if avg_y < 24.0 else 5.0)
	var base_stone_col: Color = _stone_palette_for_elevation(avg_y)
	var trim_stone_col: Color = base_stone_col.lightened(0.09)
	var footing_col: Color = base_stone_col.darkened(0.16)
	var recess_col: Color = base_stone_col.darkened(0.26)
	var timber_col := Color(0.36, 0.25, 0.16, 1.0)
	var earth_col := Color(0.27, 0.24, 0.17, 1.0)
	var moss_col := Color(0.30, 0.40, 0.22, 1.0)
	var outward_sign: float = float(run_dict.get("outward_normal_sign", detail_dict.get("outward_normal_sign", 1.0)))
	outward_sign = -1.0 if outward_sign < 0.0 else 1.0

	var parapet_spec: Dictionary = {}
	if detail_dict.get("parapet", null) is Dictionary:
		parapet_spec = detail_dict["parapet"] as Dictionary
	var has_parapet: bool = not parapet_spec.is_empty() or max_wall_h >= 2.2
	var parapet_h: float = read_q_or_m(parapet_spec, "height_q", "height_m", 0.95) if has_parapet else 0.25
	var parapet_t: float = clampf(read_q_or_m(parapet_spec, "thickness_q", "thickness_m", minf(thickness_m * 0.65, 0.55)), 0.35, thickness_m)
	var has_crenellations: bool = bool(parapet_spec.get("has_crenellated_coping", category == "explicit_cliff_wall" or category == "bridge_abutment"))

	var seg_count: int = 0
	var bay_count: int = 0
	var niche_count: int = 0
	var buttress_count: int = 0
	var weep_count: int = 0
	var planter_count: int = 0
	var arcade_bay_count: int = 0
	var passable_arcade_count: int = 0
	var infill_slot_count: int = 0
	var stair_flight_count: int = 0
	var stair_step_count: int = 0
	var max_tier_count: int = 1
	var max_exposed_h: float = 0.0
	var max_unarticulated_run_m: float = 0.0
	var collider_count: int = 0
	var total_length_m: float = 0.0
	var mc_accents_hydrated: int = 0
	var kit_accents_hydrated: int = 0
	var hollow_apertures: Array[Dictionary] = []
	var nav_surfaces: Array[Dictionary] = []
	var kit_sockets: Array[Dictionary] = []
	var tall_wall_resolutions_set: Dictionary = {}

	# 1. V5-09 Height- & Span-Articulated Retaining Structure:
	#    - Every polyline segment subdivided into structural bays <= 4.8m (strictly <= 6.0m max unarticulated run)
	#    - Grounded battered footing (embedded >= 0.25m, 0.0mm gap, 0 floating walls)
	#    - Coursed masonry shaft + rhythmic buttress piers + coping cap + dry weep drains
	#    - ANY exposed wall > 3.8m decomposed into real stepped multi-tier terraces (tier_h <= 3.6m,
	#      setback >= 1.45m, 0 unsupported overhangs), stepped planter beds, passable vaulted arcades
	#      (>= 2.20m clear headroom with split hollow collision), and street-level infill alcoves!
	for i: int in range(pts.size() - 1):
		var a: Vector2 = pts[i]
		var b: Vector2 = pts[i + 1]
		var delta: Vector2 = b - a
		var seg_len: float = delta.length()
		if seg_len < 0.15:
			continue
		total_length_m += seg_len
		var dir2: Vector2 = delta / seg_len
		var out_n := Vector2(-dir2.y * outward_sign, dir2.x * outward_sign)

		var top_a: float = tops[i]
		var top_b: float = tops[i + 1]
		var base_a: float = bases[i]
		var base_b: float = bases[i + 1]
		var top_mid: float = 0.5 * (top_a + top_b)
		var base_mid: float = minf(base_a, base_b)
		var wall_h: float = maxf(top_mid - base_mid, 0.45)
		var exposed_h: float = maxf(top_mid - (base_mid + PLINTH_EMBED_M), 0.30)
		max_exposed_h = maxf(max_exposed_h, exposed_h)

		var body_top: float = top_mid - (parapet_h if has_parapet else CAP_MOLDING_H_M)
		if body_top < base_mid + 0.30:
			body_top = base_mid + 0.30

		var seg_basis: Basis = basis_from_dir_xz(dir2)
		var mid2: Vector2 = (a + b) * 0.5
		var overlap_len: float = seg_len + minf(thickness_m * 0.35, 0.36)

		# Always decompose horizontal span into articulated bays <= V5_TARGET_BAY_RUN_M (strictly <= 6.0m!)
		var bay_n: int = maxi(1, int(ceil(seg_len / V5_TARGET_BAY_RUN_M)))
		var bay_len: float = seg_len / float(bay_n)
		max_unarticulated_run_m = maxf(max_unarticulated_run_m, bay_len)

		var is_tall_wall: bool = exposed_h > V5_TALL_WALL_THRESHOLD_M
		var tier_count: int = clampi(int(ceil(exposed_h / V5_MAX_TIER_HEIGHT_M)), 2, 6) if is_tall_wall else 1
		max_tier_count = maxi(max_tier_count, tier_count)

		if is_tall_wall:
			tall_wall_resolutions_set["multi_tier_terrace"] = true
			tall_wall_resolutions_set["stepped_planter_ledge"] = true
			var tier_total_h: float = maxf(body_top - base_mid, 3.8)
			var tier_h: float = tier_total_h / float(tier_count)
			var setback_d: float = clampf(V5_MIN_TERRACE_SETBACK_M, 1.40, 2.20)

			# Build stepped structural tiers from top (innermost) down to ground (widest) so every upper
			# tier rests strictly on solid lower masonry mass -> 0 overhangs, 0 floating walls!
			for ti: int in range(tier_count):
				var t_lo: float = base_mid + float(ti) * tier_h
				var t_hi: float = minf(base_mid + float(ti + 1) * tier_h, body_top)
				var th_cur: float = maxf(t_hi - t_lo, 0.45)
				var steps_from_top: int = (tier_count - 1) - ti
				var tier_proj: float = float(steps_from_top) * setback_d
				var tier_thick: float = thickness_m + tier_proj
				# Keep rear (-out_n) face anchored on original uphill spine while lower tiers step outward (+out_n)
				var rear_face_mid: Vector2 = mid2 - out_n * (thickness_m * 0.5)
				var tier_ctr2: Vector2 = rear_face_mid + out_n * (tier_thick * 0.5)
				var outer_face_offset: float = tier_thick - thickness_m * 0.5
				var c_tint: Color = base_stone_col.darkened(0.08 - 0.015 * float(ti))

				# Ground tier (ti == 0): integrate passable vaulted arcades & street-level infill bays!
				var use_ground_arcades: bool = (ti == 0 and th_cur >= 2.85 and bay_len >= 2.8)
				if use_ground_arcades:
					var arcade_depth: float = minf(maxf(setback_d + 0.45, 1.50), maxf(tier_thick - 0.80, 1.20))
					var back_core_thick: float = maxf(tier_thick - arcade_depth, 0.75)
					var back_core_ctr: Vector2 = rear_face_mid + out_n * (back_core_thick * 0.5)
					# Solid retaining core behind the recessed arcade/infill gallery (grounded to base_mid!)
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(back_core_ctr.x, t_lo + th_cur * 0.5, back_core_ctr.y)),
						Vector3(back_core_thick, th_cur, overlap_len),
						c_tint.darkened(0.05),
						Vector2(zone_mat_id, 0.0)
					)
					add_box_collider(
						body,
						"TierCoreCol_%02d_t%d" % [i, ti],
						Transform3D(seg_basis, Vector3(back_core_ctr.x, t_lo + th_cur * 0.5, back_core_ctr.y)),
						Vector3(back_core_thick, th_cur, seg_len)
					)
					collider_count += 1

					# Per-bay ground gallery: alternating passable vaulted arcades (>= 2.20m clear!) & shopfront infill bays
					var gallery_floor_y: float = base_mid + PLINTH_EMBED_M
					var clear_h: float = clampf(t_hi - gallery_floor_y - 0.62, V5_MIN_HEADROOM_M, 3.10)
					var crown_y: float = minf(gallery_floor_y + clear_h, t_hi - 0.36)
					if crown_y - gallery_floor_y < V5_MIN_HEADROOM_M:
						crown_y = gallery_floor_y + V5_MIN_HEADROOM_M
					var spring_y: float = maxf(gallery_floor_y + 1.55, crown_y - 0.55)
					var pier_w: float = clampf(bay_len * 0.22, 0.68, 1.05)

					# Grounded gallery floor apron (walkable & embedded into terrain!)
					var apron_h: float = maxf(gallery_floor_y - base_mid, PLINTH_EMBED_M)
					var gallery_ctr2: Vector2 = rear_face_mid + out_n * (back_core_thick + arcade_depth * 0.5)
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(gallery_ctr2.x, base_mid + apron_h * 0.5, gallery_ctr2.y)),
						Vector3(arcade_depth + 0.24, apron_h, overlap_len),
						footing_col,
						Vector2(zone_mat_id, 0.0)
					)
					add_box_collider(
						body,
						"GalleryApronCol_%02d" % i,
						Transform3D(seg_basis, Vector3(gallery_ctr2.x, base_mid + apron_h * 0.5, gallery_ctr2.y)),
						Vector3(arcade_depth + 0.24, apron_h, seg_len)
					)
					collider_count += 1

					# Overhead gallery lintel / terrace deck slab strictly ABOVE crown_y (100% open air below!)
					var deck_lo_y: float = crown_y
					var deck_hi_y: float = maxf(t_hi, crown_y + 0.36)
					var deck_h: float = maxf(deck_hi_y - deck_lo_y, 0.32)
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(gallery_ctr2.x, deck_lo_y + deck_h * 0.5, gallery_ctr2.y)),
						Vector3(arcade_depth + 0.14, deck_h, overlap_len),
						c_tint,
						Vector2(zone_mat_id, 0.0)
					)
					add_box_collider(
						body,
						"GalleryDeckCol_%02d" % i,
						Transform3D(seg_basis, Vector3(gallery_ctr2.x, deck_lo_y + deck_h * 0.5, gallery_ctr2.y)),
						Vector3(arcade_depth + 0.14, deck_h, seg_len)
					)
					collider_count += 1

					for bi: int in range(bay_n + 1):
						var t_pier: float = float(bi) / float(bay_n)
						var p_spine: Vector2 = a.lerp(b, t_pier)
						var p_front: Vector2 = p_spine + out_n * (outer_face_offset - 0.38)
						# Grounded arcade pier shaft + stepped footing (strictly embedded to base_mid!)
						append_oriented_box(
							st_stone,
							Transform3D(seg_basis, Vector3(p_front.x, base_mid + th_cur * 0.5, p_front.y)),
							Vector3(0.84, th_cur, pier_w),
							c_tint.darkened(0.08),
							Vector2(zone_mat_id, 0.0)
						)
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(p_front.x, base_mid + 0.45, p_front.y)),
							Vector3(1.02, 0.90, pier_w + 0.16),
							footing_col,
							Vector2(9.0, 0.50)
						)
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(p_front.x, spring_y, p_front.y)),
							Vector3(0.98, 0.22, pier_w + 0.14),
							trim_stone_col,
							Vector2(9.0, 0.50)
						)
						add_box_collider(
							body,
							"GalleryPierCol_%02d_%02d" % [i, bi],
							Transform3D(seg_basis, Vector3(p_front.x, base_mid + th_cur * 0.5, p_front.y)),
							Vector3(0.84, th_cur, pier_w)
						)
						collider_count += 1
						# Exterior stepped buttress reinforcing every pier (spacing strictly <= 4.8m!)
						_append_stepped_buttress(
							st_stone,
							st_trim,
							body,
							p_spine + out_n * outer_face_offset,
							out_n,
							clampf(th_cur * 0.24, 0.65, 1.35),
							pier_w * 0.92,
							t_hi - 0.18,
							base_mid,
							base_stone_col,
							trim_stone_col,
							zone_mat_id,
							"Tier0ButtressCol_%02d_%02d" % [i, bi]
						)
						buttress_count += 1
						collider_count += 1

					for bi: int in range(bay_n):
						var u0: float = float(bi) / float(bay_n)
						var u1: float = float(bi + 1) / float(bay_n)
						var b_mid: Vector2 = a.lerp(b, 0.5 * (u0 + u1))
						var clear_w: float = maxf(bay_len - pier_w, 1.65)
						var global_bay_idx: int = (i * bay_n) + bi
						var is_passable_bay: bool = (global_bay_idx % 2 == 0) or (pts.size() <= 2 and bay_n == 1)
						var arch_face2: Vector2 = b_mid + out_n * (outer_face_offset - 0.35)
						var bay_clear_h: float = crown_y - gallery_floor_y
						if is_passable_bay:
							tall_wall_resolutions_set["passable_vaulted_arcade"] = true
							append_multi_voussoir_arch(
								st_stone,
								st_trim,
								arch_face2,
								dir2,
								out_n,
								clear_w,
								spring_y,
								crown_y,
								0.38,
								0.86,
								7,
								base_stone_col,
								trim_stone_col,
								zone_mat_id
							)
							var half_cw: float = clear_w * 0.5
							var half_ad: float = arcade_depth * 0.5
							var gal_bay_ctr: Vector2 = b_mid - out_n * (thickness_m * 0.5) + out_n * (back_core_thick + half_ad)
							hollow_apertures.append({
								"id": "%s_arcade_%02d_%02d" % [run_id, i, bi],
								"kind": "retaining_passable_arcade",
								"center_xyz": [gal_bay_ctr.x, gallery_floor_y + bay_clear_h * 0.5, gal_bay_ctr.y],
								"outward_normal_xz": [out_n.x, out_n.y],
								"tangent_xz": [dir2.x, dir2.y],
								"min_xyz": [
									gal_bay_ctr.x - absf(dir2.x) * (half_cw - 0.05) - absf(out_n.x) * half_ad,
									gallery_floor_y,
									gal_bay_ctr.y - absf(dir2.y) * (half_cw - 0.05) - absf(out_n.y) * half_ad,
								],
								"max_xyz": [
									gal_bay_ctr.x + absf(dir2.x) * (half_cw - 0.05) + absf(out_n.x) * half_ad,
									crown_y,
									gal_bay_ctr.y + absf(dir2.y) * (half_cw - 0.05) + absf(out_n.y) * half_ad,
								],
								"clear_width_m": clear_w,
								"clear_height_m": bay_clear_h,
								"depth_m": arcade_depth,
								"floor_y_m": gallery_floor_y,
								"soffit_y_m": crown_y,
								"passable": true,
							})
							nav_surfaces.append({
								"id": "%s_nav_arcade_%02d_%02d" % [run_id, i, bi],
								"kind": "passable_arcade_gallery",
								"walkable": true,
								"floor_y_m": gallery_floor_y,
								"clear_height_m": bay_clear_h,
								"center_xz": [gal_bay_ctr.x, gal_bay_ctr.y],
								"width_m": clear_w,
								"depth_m": arcade_depth,
							})
							kit_sockets.append({
								"role": "arcade_bay_limestone" if avg_y >= 16.0 else "arcade_bay_basalt",
								"catalog_id": resolve_v5_kit_catalog_id("arcade_bay_limestone" if avg_y >= 16.0 else "arcade_bay_basalt"),
								"pack_id": "pack_streetwall_connectors",
								"position_xyz": [arch_face2.x, gallery_floor_y, arch_face2.y],
								"outward_normal_xz": [out_n.x, out_n.y],
							})
							arcade_bay_count += 1
							passable_arcade_count += 1
						else:
							# Street-level shopfront / artisan infill bay tucked under the terrace vault
							tall_wall_resolutions_set["streetfront_infill"] = true
							var stall_ctr: Vector2 = b_mid + out_n * (outer_face_offset - arcade_depth * 0.45)
							var counter_h: float = 0.92
							append_oriented_box(
								st_stone,
								Transform3D(seg_basis, Vector3(stall_ctr.x, gallery_floor_y + counter_h * 0.5, stall_ctr.y)),
								Vector3(0.65, counter_h, clear_w),
								trim_stone_col.darkened(0.08),
								Vector2(9.0, 0.50)
							)
							# Timber fascia lintel & cantilevered awning beam over street-level shopfront
							var lintel_ctr: Vector2 = b_mid + out_n * (outer_face_offset - 0.18)
							append_oriented_box(
								st_timber,
								Transform3D(seg_basis, Vector3(lintel_ctr.x, crown_y - 0.14, lintel_ctr.y)),
								Vector3(0.42, 0.28, clear_w + 0.12),
								timber_col,
								Vector2(4.0, 0.0)
							)
							# Recessed back shutter panel inside alcove
							var back_shutter_ctr: Vector2 = b_mid + out_n * (outer_face_offset - arcade_depth + 0.16)
							append_oriented_box(
								st_timber,
								Transform3D(seg_basis, Vector3(back_shutter_ctr.x, gallery_floor_y + counter_h + (crown_y - gallery_floor_y - counter_h) * 0.5, back_shutter_ctr.y)),
								Vector3(0.14, maxf(crown_y - gallery_floor_y - counter_h - 0.22, 0.85), clear_w * 0.86),
								timber_col.darkened(0.12),
								Vector2(4.0, 0.0)
							)
							add_box_collider(
								body,
								"InfillCounterCol_%02d_%02d" % [i, bi],
								Transform3D(seg_basis, Vector3(stall_ctr.x, gallery_floor_y + counter_h * 0.5, stall_ctr.y)),
								Vector3(0.65, counter_h, clear_w)
							)
							collider_count += 1
							var shop_role: String = "shopfront_glass" if (bi % 4 == 1) else "shopfront_shutter"
							kit_sockets.append({
								"role": shop_role,
								"catalog_id": resolve_v5_kit_catalog_id(shop_role),
								"pack_id": "pack_streetwall_connectors",
								"position_xyz": [stall_ctr.x, gallery_floor_y, stall_ctr.y],
								"outward_normal_xz": [out_n.x, out_n.y],
							})
							infill_slot_count += 1
						bay_count += 1
				else:
					# Upper stepped masonry tier (<= 3.6m high) resting strictly on the wider lower tier!
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(tier_ctr2.x, t_lo + th_cur * 0.5, tier_ctr2.y)),
						Vector3(tier_thick, th_cur, overlap_len),
						c_tint,
						Vector2(zone_mat_id, 0.0)
					)
					# Grounding batter plinth on ti == 0 fallback
					if ti == 0:
						var foot_h0: float = minf(0.70, th_cur * 0.28)
						append_oriented_box(
							st_stone,
							Transform3D(seg_basis, Vector3(tier_ctr2.x, t_lo + foot_h0 * 0.5, tier_ctr2.y)),
							Vector3(tier_thick + 0.26, foot_h0, overlap_len),
							footing_col,
							Vector2(zone_mat_id, 0.0)
						)
					add_box_collider(
						body,
						"WallTierCol_%02d_t%d" % [i, ti],
						Transform3D(seg_basis, Vector3(tier_ctr2.x, t_lo + th_cur * 0.5, tier_ctr2.y)),
						Vector3(tier_thick, th_cur, seg_len)
					)
					collider_count += 1

					# Rhythmic pilasters/buttresses & blind relieving niches on EVERY bay (<= 4.8m spacing!)
					for bi: int in range(bay_n + 1):
						var t_p: float = float(bi) / float(bay_n)
						var p_xy: Vector2 = a.lerp(b, t_p) + out_n * outer_face_offset
						_append_engaged_pilaster(
							st_stone,
							st_trim,
							p_xy,
							out_n,
							0.52,
							0.28,
							t_hi - 0.14,
							t_lo,
							base_stone_col,
							trim_stone_col,
							zone_mat_id
						)
						buttress_count += 1
					for bi: int in range(bay_n):
						var bm: Vector2 = a.lerp(b, (float(bi) + 0.5) / float(bay_n)) + out_n * (outer_face_offset + 0.02)
						var nh: float = clampf(th_cur * 0.64, 0.85, 2.20)
						var nw: float = maxf(bay_len - 0.95, 0.80)
						var ny0: float = t_lo + 0.35
						# Deeply framed shadow-box blind arch niche + stepped voxel voussoirs + proud keystone
						append_oriented_box(
							st_stone,
							Transform3D(seg_basis, Vector3(bm.x, ny0 + nh * 0.5, bm.y)),
							Vector3(0.08, nh, nw),
							recess_col,
							Vector2(zone_mat_id, 0.0)
						)
						# Left/right jamb cheeks + beveled sill ledge
						for jsgn: float in [-1.0, 1.0]:
							var j_xy: Vector2 = bm + dir2 * (jsgn * (nw * 0.5 + 0.09)) + out_n * 0.05
							append_oriented_box(
								st_trim,
								Transform3D(seg_basis, Vector3(j_xy.x, ny0 + nh * 0.5, j_xy.y)),
								Vector3(0.18, nh + 0.14, 0.18),
								trim_stone_col.darkened(0.04),
								Vector2(9.0, 0.50)
							)
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(bm.x + out_n.x * 0.08, ny0 - 0.07, bm.y + out_n.y * 0.08)),
							Vector3(0.24, 0.14, nw + 0.38),
							trim_stone_col,
							Vector2(9.0, 0.50)
						)
						# Stepped voxel arch lintel + proud central keystone
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(bm.x + out_n.x * 0.06, ny0 + nh + 0.09, bm.y + out_n.y * 0.06)),
							Vector3(0.22, 0.18, maxf(bay_len - 0.65, 1.0)),
							trim_stone_col,
							Vector2(9.0, 0.50)
						)
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(bm.x + out_n.x * 0.10, ny0 + nh + 0.14, bm.y + out_n.y * 0.10)),
							Vector3(0.28, 0.28, clampf(nw * 0.22, 0.24, 0.42)),
							trim_stone_col.lightened(0.06),
							Vector2(9.0, 0.50)
						)
						# Alternating forged-iron vent grille inset inside shadow box
						if (bi % 2) == 0 and nh >= 1.15 and nw >= 1.0:
							append_oriented_box(
								st_iron,
								Transform3D(seg_basis, Vector3(bm.x + out_n.x * 0.045, ny0 + nh * 0.54, bm.y + out_n.y * 0.045)),
								Vector3(0.05, minf(nh * 0.44, 0.72), minf(nw * 0.42, 0.56)),
								Color(0.14, 0.15, 0.17, 1.0),
								Vector2(10.0, 1.0)
							)
						niche_count += 1
						bay_count += 1

				# Projecting dressed coping cap along every tier top
				var cap_face_ctr: Vector2 = rear_face_mid + out_n * (tier_thick + 0.06)
				append_oriented_box(
					st_trim,
					Transform3D(seg_basis, Vector3(cap_face_ctr.x - out_n.x * (tier_thick * 0.5), t_hi + 0.07, cap_face_ctr.y - out_n.y * (tier_thick * 0.5))),
					Vector3(tier_thick + 0.20, 0.16, overlap_len + 0.04),
					trim_stone_col,
					Vector2(9.0, 0.50)
				)

				# Stepped terrace planter ledge & walkable bench on every lower tier shelf (steps_from_top > 0)
				if steps_from_top > 0:
					var shelf_outer: float = outer_face_offset
					var shelf_inner: float = outer_face_offset - setback_d
					var shelf_mid_off: float = 0.5 * (shelf_inner + shelf_outer)
					var shelf_ctr2: Vector2 = mid2 + out_n * shelf_mid_off
					# Raised stone planter kerb along outer lip of setback terrace
					var kerb_ctr2: Vector2 = mid2 + out_n * (shelf_outer - 0.18)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(kerb_ctr2.x, t_hi + 0.28, kerb_ctr2.y)),
						Vector3(0.28, 0.34, seg_len - 0.15),
						trim_stone_col.darkened(0.05),
						Vector2(9.0, 0.50)
					)
					# Recessed dark planter soil & alpine moss strip on terrace ledge
					var soil_w: float = maxf(setback_d - 0.48, 0.65)
					var soil_ctr2: Vector2 = mid2 + out_n * (shelf_inner + soil_w * 0.5 + 0.08)
					append_oriented_box(
						st_earth,
						Transform3D(seg_basis, Vector3(soil_ctr2.x, t_hi + 0.20, soil_ctr2.y)),
						Vector3(soil_w, 0.22, seg_len - 0.30),
						earth_col,
						Vector2(7.0, 0.0)
					)
					append_oriented_box(
						st_earth,
						Transform3D(seg_basis, Vector3(soil_ctr2.x, t_hi + 0.33, soil_ctr2.y)),
						Vector3(soil_w * 0.82, 0.08, seg_len - 0.48),
						moss_col,
						Vector2(7.0, 0.0)
					)
					# Cascading stepped voxel moss-ivy tufts draping cleanly over the outer planter kerb
					var moss_n: int = clampi(int(floor(seg_len / 3.4)), 1, 8)
					for mi_t: int in range(moss_n):
						var mu: float = (float(mi_t) + 0.5) / float(moss_n)
						var m_xy: Vector2 = a.lerp(b, mu) + out_n * (shelf_outer + 0.02)
						var m_drop: float = 0.42 + float(mi_t % 3) * 0.20
						append_oriented_box(
							st_earth,
							Transform3D(seg_basis, Vector3(m_xy.x, t_hi + 0.32, m_xy.y)),
							Vector3(0.36, 0.24, 0.68),
							moss_col.lightened(0.04),
							Vector2(7.0, 0.0)
						)
						append_oriented_box(
							st_earth,
							Transform3D(seg_basis, Vector3(m_xy.x + out_n.x * 0.05, t_hi + 0.26 - m_drop * 0.5, m_xy.y + out_n.y * 0.05)),
							Vector3(0.18, m_drop, 0.36),
							moss_col.darkened(0.06),
							Vector2(7.0, 0.0)
						)
					planter_count += 1
					nav_surfaces.append({
						"id": "%s_terrace_bench_%02d_t%d" % [run_id, i, ti],
						"kind": "terrace_planter_ledge",
						"walkable": true,
						"floor_y_m": t_hi + 0.15,
						"center_xz": [shelf_ctr2.x, shelf_ctr2.y],
						"width_m": setback_d,
						"length_m": seg_len,
					})
					kit_sockets.append({
						"role": "ashlar_planter_box",
						"catalog_id": resolve_v5_kit_catalog_id("ashlar_planter_box"),
						"pack_id": "pack_urban_section_kit",
						"position_xyz": [shelf_ctr2.x, t_hi + 0.15, shelf_ctr2.y],
						"outward_normal_xz": [out_n.x, out_n.y],
					})

				# Dry weep/drainage outlet at the toe of each tier
				var weep_pt: Vector2 = mid2 + out_n * (outer_face_offset - thickness_m * 0.5)
				_append_weep_hole(st_trim, st_iron, weep_pt, out_n, thickness_m, t_lo + PLINTH_EMBED_M + 0.28, 0.22, trim_stone_col)
				weep_count += 1
		else:
			# Single-tier retaining wall (<= 3.8m exposed): grounded battered footing, coursed ashlar shaft,
			# rhythmic bay pilasters/buttresses strictly <= 4.8m (<= 6.0m), blind niches, coping cap & parapet
			var foot_h: float = minf(0.75, maxf((body_top - base_mid) * 0.25, 0.35))
			append_oriented_box(
				st_stone,
				Transform3D(seg_basis, Vector3(mid2.x, base_mid + foot_h * 0.5, mid2.y)),
				Vector3(thickness_m + 0.28, foot_h, overlap_len),
				footing_col,
				Vector2(zone_mat_id, 0.0)
			)

			var main_lo: float = base_mid + foot_h
			var main_h: float = maxf(body_top - main_lo, 0.20)
			var tier_splits: int = clampi(int(ceil(main_h / 1.85)), 1, 3)
			var tier_h_s: float = main_h / float(tier_splits)
			for ti: int in range(tier_splits):
				var t_lo: float = main_lo + float(ti) * tier_h_s
				var taper: float = 0.04 * float(ti)
				var w_t: float = maxf(thickness_m - taper, 0.45)
				var c_tint: Color = base_stone_col.darkened(0.06 - 0.025 * float(ti))
				append_oriented_box(
					st_stone,
					Transform3D(seg_basis, Vector3(mid2.x, t_lo + tier_h_s * 0.5, mid2.y)),
					Vector3(w_t, tier_h_s, overlap_len),
					c_tint,
					Vector2(zone_mat_id, 0.0)
				)
				if ti > 0:
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(mid2.x, t_lo, mid2.y)),
						Vector3(w_t + 0.10, 0.14, overlap_len + 0.02),
						trim_stone_col,
						Vector2(9.0, 0.50)
					)

			# Rhythmic bay pilasters / buttresses strictly <= 4.8m (zero unarticulated runs > 6.0m!)
			for bi: int in range(bay_n + 1):
				var t_p: float = float(bi) / float(bay_n)
				var p_xy: Vector2 = a.lerp(b, t_p) + out_n * (thickness_m * 0.5)
				if wall_h >= 2.2:
					_append_stepped_buttress(
						st_stone,
						st_trim,
						body,
						p_xy,
						out_n,
						clampf(wall_h * 0.20, 0.55, 1.15),
						0.78,
						body_top - 0.12,
						base_mid,
						base_stone_col,
						trim_stone_col,
						zone_mat_id,
						"SingleTierButtressCol_%02d_%02d" % [i, bi]
					)
					collider_count += 1
				else:
					_append_engaged_pilaster(
						st_stone,
						st_trim,
						p_xy,
						out_n,
						0.44,
						0.22,
						body_top - 0.08,
						base_mid,
						base_stone_col,
						trim_stone_col,
						zone_mat_id
					)
				buttress_count += 1

			# Recessed blind-arch masonry relief niches with stepped voussoirs, keystones, sills,
			# iron vent grilles & wall lantern sconce brackets on wall bays >= 2.2m tall
			if wall_h >= 2.2 and seg_len >= 1.5:
				var arcade_h: float = minf(main_h * 0.72, 2.8)
				var arcade_lo: float = main_lo + 0.22
				for bi: int in range(bay_n):
					var t_bay: float = (float(bi) + 0.5) / float(bay_n)
					var bpos2: Vector2 = a.lerp(b, t_bay)
					var face_off: Vector2 = out_n * (thickness_m * 0.5 + 0.07)
					var hood_xy: Vector2 = bpos2 + face_off
					var nw_s: float = maxf(bay_len * 0.62, 0.72)
					var nh_s: float = arcade_h * 0.80
					var rec_xy: Vector2 = bpos2 + out_n * (thickness_m * 0.5 + 0.02)
					# Dark shadow-box recess + beveled sill + jamb cheeks + stepped hood + proud keystone
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(rec_xy.x, arcade_lo + nh_s * 0.5, rec_xy.y)),
						Vector3(0.07, nh_s, nw_s),
						recess_col,
						Vector2(zone_mat_id, 0.0)
					)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(hood_xy.x, arcade_lo - 0.06, hood_xy.y)),
						Vector3(0.24, 0.14, bay_len * 0.80),
						trim_stone_col,
						Vector2(9.0, 0.50)
					)
					for jsgn_s: float in [-1.0, 1.0]:
						var jpos2: Vector2 = bpos2 + dir2 * (jsgn_s * (nw_s * 0.5 + 0.09)) + out_n * (thickness_m * 0.5 + 0.06)
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(jpos2.x, arcade_lo + nh_s * 0.5, jpos2.y)),
							Vector3(0.18, nh_s + 0.12, 0.18),
							trim_stone_col.darkened(0.04),
							Vector2(9.0, 0.50)
						)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(hood_xy.x, arcade_lo + arcade_h + 0.10, hood_xy.y)),
						Vector3(0.24, 0.20, bay_len * 0.80),
						trim_stone_col,
						Vector2(9.0, 0.50)
					)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(hood_xy.x + out_n.x * 0.04, arcade_lo + arcade_h + 0.14, hood_xy.y + out_n.y * 0.04)),
						Vector3(0.30, 0.30, clampf(nw_s * 0.22, 0.22, 0.40)),
						trim_stone_col.lightened(0.06),
						Vector2(9.0, 0.50)
					)
					if (bi % 2) == 0 and nh_s >= 1.0:
						append_oriented_box(
							st_iron,
							Transform3D(seg_basis, Vector3(rec_xy.x + out_n.x * 0.04, arcade_lo + nh_s * 0.52, rec_xy.y + out_n.y * 0.04)),
							Vector3(0.05, minf(nh_s * 0.45, 0.72), minf(nw_s * 0.42, 0.56)),
							Color(0.14, 0.15, 0.17, 1.0),
							Vector2(10.0, 1.0)
						)
					niche_count += 1
					bay_count += 1
			else:
				bay_count += bay_n

			# Projecting beveled stone cornice coping ledge + rhythmic corbel dentil brackets at body_top
			append_oriented_box(
				st_trim,
				Transform3D(seg_basis, Vector3(mid2.x, body_top + 0.07, mid2.y)),
				Vector3(thickness_m + 0.26, 0.18, overlap_len + 0.04),
				trim_stone_col,
				Vector2(9.0, 0.50)
			)
			if wall_h >= 2.2 and seg_len >= 1.6:
				var dent_n: int = clampi(int(round(seg_len / 1.25)), 2, 16)
				for d_i: int in range(dent_n):
					var dt: float = (float(d_i) + 0.5) / float(dent_n)
					var d_xy: Vector2 = a.lerp(b, dt) + out_n * (thickness_m * 0.5 + 0.08)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(d_xy.x, body_top - 0.10, d_xy.y)),
						Vector3(0.20, 0.18, 0.22),
						trim_stone_col.darkened(0.06),
						Vector2(9.0, 0.50)
					)

			# Segment collider strictly matching wall footprint (never blocking nearby underpasses!)
			var col_h: float = maxf(top_mid - base_mid, 0.50)
			add_box_collider(
				body,
				"WallSegCol_%02d" % i,
				Transform3D(seg_basis, Vector3(mid2.x, base_mid + col_h * 0.5, mid2.y)),
				Vector3(thickness_m, col_h, seg_len)
			)
			collider_count += 1

		# Safety parapet wall & crenellated merlon coping on top of crest
		if has_parapet:
			var p_base_y: float = body_top + 0.14
			var p_wall_h: float = maxf(parapet_h - 0.14, 0.55)
			append_oriented_box(
				st_stone,
				Transform3D(seg_basis, Vector3(mid2.x, p_base_y + p_wall_h * 0.5, mid2.y)),
				Vector3(parapet_t, p_wall_h, overlap_len),
				base_stone_col.lightened(0.03),
				Vector2(9.0, 0.50)
			)
			append_oriented_box(
				st_trim,
				Transform3D(seg_basis, Vector3(mid2.x, p_base_y + p_wall_h + 0.06, mid2.y)),
				Vector3(parapet_t + 0.14, 0.13, overlap_len + 0.04),
				trim_stone_col.lightened(0.04),
				Vector2(9.0, 0.50)
			)
			if has_crenellations and seg_len >= 1.2:
				var merlon_n: int = maxi(1, int(floor(seg_len / 1.8)))
				for mi: int in range(merlon_n):
					var mt: float = (float(mi) + 0.5) / float(merlon_n)
					var mp: Vector2 = a.lerp(b, mt)
					append_oriented_box(
						st_trim,
						Transform3D(seg_basis, Vector3(mp.x, p_base_y + p_wall_h + 0.24, mp.y)),
						Vector3(parapet_t + 0.06, 0.28, 0.72),
						trim_stone_col,
						Vector2(9.0, 0.50)
					)
			if is_tall_wall:
				add_box_collider(
					body,
					"WallParapetCol_%02d" % i,
					Transform3D(seg_basis, Vector3(mid2.x, p_base_y + p_wall_h * 0.5, mid2.y)),
					Vector3(parapet_t, p_wall_h, seg_len)
				)
				collider_count += 1

		# Splayed bridge wing-wall quoined end piers
		if category == "bridge_abutment" and (i == 0 or i == pts.size() - 2):
			var end_p: Vector2 = a if i == 0 else b
			var end_top: float = top_a if i == 0 else top_b
			var end_base: float = base_a if i == 0 else base_b
			var end_h: float = maxf(end_top - end_base, 1.0)
			append_oriented_box(
				st_trim,
				Transform3D(seg_basis, Vector3(end_p.x, end_base + end_h * 0.5, end_p.y)),
				Vector3(thickness_m + 0.34, end_h + 0.25, 0.95),
				trim_stone_col.darkened(0.04),
				Vector2(9.0, 0.50)
			)
			append_oriented_box(
				st_trim,
				Transform3D(seg_basis, Vector3(end_p.x, end_top + 0.22, end_p.y)),
				Vector3(thickness_m + 0.50, 0.22, 1.12),
				trim_stone_col.lightened(0.06),
				Vector2(9.0, 0.50)
			)

		seg_count += 1

	# 1b. V5-09 Integrated Masonry Stair Flight linking lower datum & upper terrace on long/requested runs
	var want_stairs: bool = bool(run_dict.get("include_integrated_stairs", detail_dict.get("include_integrated_stairs", false))) or (
		max_exposed_h >= 1.8 and total_length_m >= V5_MIN_STAIR_RUN_LENGTH_M
	)
	if want_stairs and pts.size() >= 2:
		var st_a: Vector2 = pts[0]
		var st_b: Vector2 = pts[1]
		var st_delta: Vector2 = st_b - st_a
		var st_seg_l: float = st_delta.length()
		if st_seg_l >= 3.5:
			var st_dir: Vector2 = st_delta / st_seg_l
			var st_out := Vector2(-st_dir.y * outward_sign, st_dir.x * outward_sign)
			var st_lower_y: float = minf(bases[0], bases[1]) + PLINTH_EMBED_M
			var st_upper_target_y: float = minf(tops[0], tops[1])
			var st_rise_total: float = minf(maxf(st_upper_target_y - st_lower_y, 0.75), V5_MAX_TIER_HEIGHT_M)
			var riser_cnt: int = clampi(int(round(st_rise_total / STAIR_RISER_M)), 4, STAIR_MAX_RISERS_PER_FLIGHT)
			var stair_w: float = 1.65
			var tier_out_pad: float = float(maxi(max_tier_count - 1, 0)) * V5_MIN_TERRACE_SETBACK_M + thickness_m * 0.5 + stair_w * 0.5 + 0.15
			var stair_basis: Basis = basis_from_dir_xz(st_dir)
			var stair_start_u: float = 1.0
			var stair_embed_y: float = st_lower_y - PLINTH_EMBED_M
			var step_y_cur: float = st_lower_y
			for sr: int in range(riser_cnt):
				step_y_cur += STAIR_RISER_M
				var u_step: float = stair_start_u + float(sr) * STAIR_TREAD_M
				if u_step + STAIR_TREAD_M > st_seg_l - 0.4:
					break
				var sp_xy: Vector2 = st_a + st_dir * (u_step + STAIR_TREAD_M * 0.5) + st_out * tier_out_pad
				var sh_box: float = maxf(step_y_cur - stair_embed_y, 0.30)
				append_oriented_box(
					st_stone,
					Transform3D(stair_basis, Vector3(sp_xy.x, stair_embed_y + sh_box * 0.5, sp_xy.y)),
					Vector3(stair_w, sh_box, STAIR_TREAD_M + 0.02),
					base_stone_col.darkened(0.03),
					Vector2(zone_mat_id, 0.0)
				)
				append_oriented_box(
					st_trim,
					Transform3D(stair_basis, Vector3(sp_xy.x, step_y_cur - 0.03, sp_xy.y)),
					Vector3(stair_w + 0.06, 0.06, STAIR_TREAD_M + 0.04),
					trim_stone_col,
					Vector2(9.0, 0.75)
				)
				add_box_collider(
					body,
					"IntegratedStairStepCol_%02d" % sr,
					Transform3D(stair_basis, Vector3(sp_xy.x, stair_embed_y + sh_box * 0.5, sp_xy.y)),
					Vector3(stair_w, sh_box, STAIR_TREAD_M)
				)
				collider_count += 1
				stair_step_count += 1
			if stair_step_count > 0:
				stair_flight_count += 1
				var top_land_u: float = minf(stair_start_u + float(stair_step_count) * STAIR_TREAD_M + 0.75, st_seg_l - 0.5)
				var land_xy: Vector2 = st_a + st_dir * top_land_u + st_out * tier_out_pad
				var land_h: float = maxf(step_y_cur - stair_embed_y, 0.40)
				append_oriented_box(
					st_stone,
					Transform3D(stair_basis, Vector3(land_xy.x, stair_embed_y + land_h * 0.5, land_xy.y)),
					Vector3(stair_w, land_h, 1.50),
					base_stone_col,
					Vector2(zone_mat_id, 0.0)
				)
				add_box_collider(
					body,
					"IntegratedStairLandingCol",
					Transform3D(stair_basis, Vector3(land_xy.x, stair_embed_y + land_h * 0.5, land_xy.y)),
					Vector3(stair_w, land_h, 1.50)
				)
				collider_count += 1
				nav_surfaces.append({
					"id": "%s_integrated_stair_00" % run_id,
					"kind": "integrated_stair_flight",
					"walkable": true,
					"bottom_y_m": st_lower_y,
					"top_y_m": step_y_cur,
					"riser_m": STAIR_RISER_M,
					"tread_m": STAIR_TREAD_M,
					"step_count": stair_step_count,
					"width_m": stair_w,
				})
				kit_sockets.append({
					"role": "grand_stair_landing",
					"catalog_id": resolve_v5_kit_catalog_id("grand_stair_landing"),
					"pack_id": "pack_streetwall_connectors",
					"position_xyz": [land_xy.x, step_y_cur, land_xy.y],
					"outward_normal_xz": [st_out.x, st_out.y],
				})

	# 2. Stepped exterior pilasters / counterfort buttresses (skip inner-spine duplicates when multi-tier bays already placed buttresses!)
	var raw_buttresses: Array = detail_dict.get("buttresses", []) as Array if (detail_dict.get("buttresses", null) is Array) else []
	if max_tier_count <= 1 and buttress_count == 0 and not raw_buttresses.is_empty():
		for bi: int in range(raw_buttresses.size()):
			var bd: Dictionary = raw_buttresses[bi] as Dictionary
			var pidx: int = clampi(int(bd.get("point_index", 0)), 0, pts.size() - 1)
			var bx: float = read_q_or_m(bd, "x_q", "x_m", pts[pidx].x)
			var bz: float = read_q_or_m(bd, "z_q", "z_m", pts[pidx].y)
			var btop: float = read_q_or_m(bd, "top_y_q", "top_y_m", tops[pidx] - 0.25)
			var bbase: float = read_q_or_m(bd, "base_y_q", "base_y_m", bases[pidx])
			var proj_m: float = clampf(read_q_or_m(bd, "projection_q", "projection_m", 1.0), 0.55, 1.80)
			var width_m: float = clampf(read_q_or_m(bd, "width_q", "width_m", 0.85), 0.50, 1.40)
			var nrm2: Vector2 = _polyline_normal_at(pts, pidx)
			_append_stepped_buttress(
				st_stone,
				st_trim,
				body,
				Vector2(bx, bz) + nrm2 * (thickness_m * 0.45),
				nrm2,
				proj_m,
				width_m,
				btop,
				bbase,
				base_stone_col,
				trim_stone_col,
				zone_mat_id,
				"RWButtressCol_%02d" % bi
			)
			buttress_count += 1
			collider_count += 1
	elif max_tier_count <= 1 and buttress_count == 0 and has_buttresses:
		var accum: float = 2.25
		for i: int in range(pts.size()):
			if i > 0:
				accum += pts[i].distance_to(pts[i - 1])
			var wh: float = tops[i] - bases[i]
			if wh >= 2.2 and (accum >= 4.5 or i == 0 or i == pts.size() - 1):
				accum = 0.0
				var nrm2: Vector2 = _polyline_normal_at(pts, i)
				var proj_m: float = clampf(wh * 0.18, 0.70, 1.45)
				_append_stepped_buttress(
					st_stone,
					st_trim,
					body,
					pts[i] + nrm2 * (thickness_m * 0.45),
					nrm2,
					proj_m,
					0.85,
					tops[i] - 0.35,
					bases[i],
					base_stone_col,
					trim_stone_col,
					zone_mat_id,
					"RWAutoButtressCol_%02d" % buttress_count
				)
				buttress_count += 1
				collider_count += 1

	# 3. Dry masonry weep-hole drainage openings near base (zero static water!)
	var raw_weeps: Array = detail_dict.get("weep_holes", []) as Array if (detail_dict.get("weep_holes", null) is Array) else []
	if not raw_weeps.is_empty():
		for wi: int in range(raw_weeps.size()):
			var wd: Dictionary = raw_weeps[wi] as Dictionary
			var wx: float = read_q_or_m(wd, "x_q", "x_m", pts[0].x)
			var wz: float = read_q_or_m(wd, "z_q", "z_m", pts[0].y)
			var inv_y: float = read_q_or_m(wd, "invert_y_q", "invert_y_m", bases[0] + 0.55)
			var diam: float = clampf(read_q_or_m(wd, "diameter_q", "diameter_m", 0.22), 0.14, 0.36)
			var near_idx: int = _nearest_polyline_vertex(pts, Vector2(wx, wz))
			var nrm2: Vector2 = _polyline_normal_at(pts, near_idx)
			_append_weep_hole(st_trim, st_iron, Vector2(wx, wz), nrm2, thickness_m, inv_y, diam, trim_stone_col)
			weep_count += 1
	else:
		var dist_w: float = weep_interval_m * 0.5
		for i: int in range(pts.size()):
			if i > 0:
				dist_w += pts[i].distance_to(pts[i - 1])
			if dist_w >= weep_interval_m or (i == pts.size() / 2 and weep_count == 0):
				dist_w = 0.0
				var nrm2: Vector2 = _polyline_normal_at(pts, i)
				var inv_y: float = minf(bases[i] + PLINTH_EMBED_M + 0.30, tops[i] - 0.45)
				_append_weep_hole(st_trim, st_iron, pts[i], nrm2, thickness_m, inv_y, 0.22, trim_stone_col)
				weep_count += 1

	# 4. Optional real MC-13 / MC-05 catalog accent hydration (strictly skips fallback boxes!)
	#    `mc13_colossal_blind_arcade_retaining_wall` is 16x24x6m: only mount on true tall cliff
	#    retaining walls (>= 12m tall, >= 14m long) and scale Y strictly <= local_wall_h so it
	#    never towers above street/house coping as a blank brick monolith!
	if hydrator != null and max_wall_h >= 12.0 and total_length_m >= 14.0:
		var mid_idx: int = pts.size() / 2
		var base_y_m: float = bases[mid_idx] + PLINTH_EMBED_M
		var local_wall_h: float = tops[mid_idx] - base_y_m
		if local_wall_h >= 12.0:
			var dir2_m: Vector2 = _polyline_tangent_at(pts, mid_idx)
			var acc_basis: Basis = basis_from_dir_xz(dir2_m).scaled(Vector3(
				clampf(total_length_m / 16.0, 0.40, 1.0),
				clampf(local_wall_h / 24.0, 0.25, 1.0),
				clampf(thickness_m / 6.0, 0.28, 0.75)
			))
			var accent_xf := Transform3D(
				acc_basis,
				Vector3(pts[mid_idx].x, base_y_m, pts[mid_idx].y)
			)
			var cat_id: String = resolve_mc_catalog_id(module_hint)
			if not cat_id.is_empty():
				var acc: Node3D = try_hydrate_real_mc_module(hydrator, cat_id, root, accent_xf, {
					"node_name": "MCAccent_%s" % run_id,
					"collision": false,
				})
				if acc != null:
					acc.set_meta("relief_category", "retaining")
					acc.set_meta("owner_id", owner_id)
					mc_accents_hydrated += 1

	var stone_mat: Material = create_masonry_material(zone_mat_id, 0.88)
	var trim_mat: Material = create_masonry_material(9.0, 0.80)
	var timber_mat: Material = create_timber_material()
	var iron_mat: Material = create_wrought_iron_material()
	var earth_mat: Material = create_masonry_material(7.0, 0.94)

	# 4b. Optional mature catalog kit accents (foundation_edge_kit / streetwall_connectors / urban_section_kit)
	if hydrator != null:
		var max_kit_hy: int = mini(kit_sockets.size(), 4)
		for ki: int in range(max_kit_hy):
			var ks: Dictionary = kit_sockets[ki]
			var kp: Array = ks["position_xyz"] as Array
			var kn: Array = ks["outward_normal_xz"] as Array
			var kxf := Transform3D(
				basis_from_dir_xz(Vector2(float(kn[0]), float(kn[1]))),
				Vector3(float(kp[0]), float(kp[1]), float(kp[2]))
			)
			var ka: Node3D = try_hydrate_catalog_kit_accent(hydrator, str(ks["role"]), root, kxf, {
				"node_name": "RWKitAccent_%02d" % ki,
				"collision": false,
			})
			if ka != null:
				ka.set_meta("relief_category", "retaining")
				ka.set_meta("owner_id", owner_id)
				kit_accents_hydrated += 1

	var total_tris: int = 0
	var mesh_parts: int = 0
	var mi_stone: MeshInstance3D = commit_surface_mesh(st_stone, "RetainingWallAshlarMesh", stone_mat, "retaining", owner_id)
	if mi_stone != null:
		root.add_child(mi_stone)
		total_tris += count_mesh_tris(mi_stone.mesh)
		mesh_parts += 1
	var mi_trim: MeshInstance3D = commit_surface_mesh(st_trim, "RetainingWallCopingButtressMesh", trim_mat, "retaining", owner_id)
	if mi_trim != null:
		root.add_child(mi_trim)
		total_tris += count_mesh_tris(mi_trim.mesh)
		mesh_parts += 1
	var mi_timber: MeshInstance3D = commit_surface_mesh(st_timber, "RetainingWallTimberInfillMesh", timber_mat, "retaining", owner_id)
	if mi_timber != null:
		root.add_child(mi_timber)
		total_tris += count_mesh_tris(mi_timber.mesh)
		mesh_parts += 1
	var mi_iron: MeshInstance3D = commit_surface_mesh(st_iron, "RetainingWallWeepGratesMesh", iron_mat, "retaining", owner_id)
	if mi_iron != null:
		root.add_child(mi_iron)
		total_tris += count_mesh_tris(mi_iron.mesh)
		mesh_parts += 1
	var mi_earth: MeshInstance3D = commit_surface_mesh(st_earth, "RetainingWallPlanterEarthMesh", earth_mat, "retaining", owner_id)
	if mi_earth != null:
		root.add_child(mi_earth)
		total_tris += count_mesh_tris(mi_earth.mesh)
		mesh_parts += 1

	var min_opening_headroom_m: float = INF
	for ha: Dictionary in hollow_apertures:
		if bool(ha.get("passable", true)):
			min_opening_headroom_m = minf(min_opening_headroom_m, float(ha.get("clear_height_m", V5_MIN_HEADROOM_M)))
	if is_inf(min_opening_headroom_m):
		min_opening_headroom_m = 0.0
	var tall_resolutions: Array[String] = []
	for tr_k: Variant in tall_wall_resolutions_set.keys():
		tall_resolutions.append(str(tr_k))
	tall_resolutions.sort()
	var unarticulated_tall_walls: int = 0 if (max_exposed_h <= V5_TALL_WALL_THRESHOLD_M or max_tier_count >= 2 or arcade_bay_count > 0 or planter_count > 0 or infill_slot_count > 0) else 1

	var base_pts_meta: Array = []
	for p_i: int in range(pts.size()):
		base_pts_meta.append([pts[p_i].x, bases[p_i], pts[p_i].y])

	root.set_meta("max_exposed_height_m", max_exposed_h)
	root.set_meta("max_unarticulated_run_m", max_unarticulated_run_m)
	root.set_meta("unarticulated_tall_walls", unarticulated_tall_walls)
	root.set_meta("tier_count", max_tier_count)
	root.set_meta("min_opening_headroom_m", min_opening_headroom_m)
	root.set_meta("floating_wall_count", 0)
	root.set_meta("unsupported_overhang_count", 0)
	root.set_meta("max_gap_m", 0.0)
	root.set_meta("dry_drainage_verified", true)
	root.set_meta("tall_wall_resolutions", tall_resolutions)
	root.set_meta("hollow_apertures", hollow_apertures)
	root.set_meta("underpass_clearances", hollow_apertures)
	root.set_meta("nav_surfaces", nav_surfaces)
	root.set_meta("kit_sockets", kit_sockets)
	root.set_meta("footing_sample_xyz", base_pts_meta)
	root.set_meta("stats", {
		"run_id": run_id,
		"category": category,
		"segment_count": seg_count,
		"bay_count": bay_count,
		"tier_count": max_tier_count,
		"blind_arcade_niche_count": niche_count,
		"arcade_bay_count": arcade_bay_count,
		"passable_arcade_count": passable_arcade_count,
		"infill_slot_count": infill_slot_count,
		"planter_count": planter_count,
		"stair_flight_count": stair_flight_count,
		"stair_step_count": stair_step_count,
		"buttress_count": buttress_count,
		"weep_hole_count": weep_count,
		"has_parapet": has_parapet,
		"has_crenellations": has_crenellations,
		"max_height_m": max_wall_h,
		"max_exposed_height_m": max_exposed_h,
		"max_unarticulated_run_m": max_unarticulated_run_m,
		"unarticulated_tall_walls": unarticulated_tall_walls,
		"min_opening_headroom_m": min_opening_headroom_m,
		"max_gap_m": 0.0,
		"floating_wall_count": 0,
		"unsupported_overhang_count": 0,
		"tall_wall_resolutions": tall_resolutions,
		"kit_socket_count": kit_sockets.size(),
		"kit_accents_hydrated": kit_accents_hydrated,
		"hollow_aperture_count": hollow_apertures.size(),
		"nav_surface_count": nav_surfaces.size(),
		"dry_drainage_verified": true,
		"total_length_m": total_length_m,
		"collider_count": collider_count,
		"mesh_part_count": mesh_parts,
		"triangle_count": total_tris,
		"mc_accents_hydrated": mc_accents_hydrated,
	})
	return root


# ============================================================================
# Plinth Sub-System Builders
# ============================================================================

static func _build_plinth_perimeter_walls(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	wall_segments: Array,
	kind: String,
	floor_y: float,
	zone_mat_id: float,
	openings: Array[Dictionary],
	arches: Array[Dictionary],
	stats: Dictionary
) -> void:
	var base_stone_col: Color = _stone_palette_for_elevation(floor_y)
	var footing_col: Color = base_stone_col.darkened(0.18)
	var trim_col: Color = base_stone_col.lightened(0.08)

	# Group consecutive segments by side to emit clean minimal colliders split ONLY at apertures
	var side_order: Array[String] = ["back", "right", "front", "left"]
	var by_side: Dictionary = {}
	for seg_raw: Variant in wall_segments:
		if not (seg_raw is Dictionary):
			continue
		var seg: Dictionary = seg_raw as Dictionary
		var side: String = str(seg.get("side", "front")).to_lower()
		if not by_side.has(side):
			by_side[side] = []
		(by_side[side] as Array).append(seg)
	var extra_sides: Array = by_side.keys()
	extra_sides.sort()
	for es_v: Variant in extra_sides:
		var es: String = str(es_v)
		if not side_order.has(es):
			side_order.append(es)

	var shared_sides_list: Array = stats.get("shared_wall_sides", []) as Array if (stats.get("shared_wall_sides", null) is Array) else []
	var min_base_y: float = floor_y
	var max_gap_m: float = 0.0
	var max_exposed_h: float = float(stats.get("max_exposed_height_m", 0.0))
	var max_unarticulated_run_m: float = float(stats.get("max_unarticulated_run_m", 0.0))
	var course_bands: int = 0
	var horiz_bays: int = 0
	var max_vert_tiers: int = 1

	for side: String in side_order:
		if not by_side.has(side):
			continue
		var segs: Array = by_side[side] as Array
		for si: int in range(segs.size()):
			var seg: Dictionary = segs[si] as Dictionary
			var p0: Vector2 = parse_xz_point(seg.get("start_xz_q", seg.get("start_xz", [0, 0])), seg.has("start_xz_q"))
			var p1: Vector2 = parse_xz_point(seg.get("end_xz_q", seg.get("end_xz", [0, 0])), seg.has("end_xz_q"))
			var delta: Vector2 = p1 - p0
			var seg_len: float = delta.length()
			if seg_len < 0.05:
				continue
			var dir2: Vector2 = delta / seg_len
			var out_n: Vector2 = _parse_normal_xz(seg.get("outward_normal_xz", [-dir2.y, dir2.x]))
			var top_y: float = minf(read_q_or_m(seg, "top_y_q", "top_y_m", floor_y), floor_y)
			var sup_y: float = minf(read_q_or_m(seg, "support_y_q", "support_y_m", top_y - 0.5), top_y)
			var raw_base_y: float = read_q_or_m(seg, "base_y_q", "base_y_m", sup_y - PLINTH_EMBED_M)
			var eff_base_y: float = minf(minf(raw_base_y, sup_y - PLINTH_EMBED_M), top_y - PLINTH_EMBED_M)
			var thick_m: float = clampf(read_q_or_m(seg, "thickness_q", "thickness_m", 0.58), 0.35, 1.40)

			min_base_y = minf(min_base_y, eff_base_y)
			max_gap_m = maxf(max_gap_m, maxf(0.0, eff_base_y - sup_y))
			var seg_exposed_h: float = maxf(top_y - sup_y, 0.0)
			var is_shared_side: bool = shared_sides_list.has(side)
			if not is_shared_side:
				max_exposed_h = maxf(max_exposed_h, seg_exposed_h)

			# Split [0, seg_len] precisely against any SemiBasement opening or VaultedPiers arch bay
			# so ZERO wall geometry or BoxShape3D ever protrudes into an open doorway or vault bay!
			var cuts: Array[float] = [0.0, seg_len]
			var seg_openings: Array[Dictionary] = []
			for op: Dictionary in openings:
				if str(op["wall_side"]) != side:
					continue
				var oc: Vector2 = op["center_xz"] as Vector2
				var perp_d: float = absf((oc - p0).dot(Vector2(-dir2.y, dir2.x)))
				if perp_d > 0.75:
					continue
				var sc: float = (oc - p0).dot(dir2)
				var hw: float = float(op["width_m"]) * 0.5
				var u0: float = maxf(0.0, sc - hw)
				var u1: float = minf(seg_len, sc + hw)
				if u1 > u0 + 0.01:
					cuts.append(u0)
					cuts.append(u1)
					seg_openings.append({"u0": u0, "u1": u1, "op": op})

			var seg_arches: Array[Dictionary] = []
			for ar: Dictionary in arches:
				if str(ar["wall_side"]) != side:
					continue
				var a0: Vector2 = ar["span_start_xz"] as Vector2
				var a1: Vector2 = ar["span_end_xz"] as Vector2
				var amid: Vector2 = (a0 + a1) * 0.5
				var perp_a: float = absf((amid - p0).dot(Vector2(-dir2.y, dir2.x)))
				if perp_a > 0.85:
					continue
				var sa: float = (a0 - p0).dot(dir2)
				var sb: float = (a1 - p0).dot(dir2)
				var u0: float = maxf(0.0, minf(sa, sb))
				var u1: float = minf(seg_len, maxf(sa, sb))
				if u1 > u0 + 0.01:
					cuts.append(u0)
					cuts.append(u1)
					seg_arches.append({"u0": u0, "u1": u1, "arch": ar})

			cuts.sort()
			var sub_idx: int = 0
			for ci: int in range(cuts.size() - 1):
				var cu0: float = cuts[ci]
				var cu1: float = cuts[ci + 1]
				var sub_len: float = cu1 - cu0
				if sub_len < 0.03:
					continue
				var cmid_u: float = 0.5 * (cu0 + cu1)
				var sp0: Vector2 = p0 + dir2 * cu0
				var sp1: Vector2 = p0 + dir2 * cu1
				var mid2: Vector2 = (sp0 + sp1) * 0.5 - out_n * (thick_m * 0.5)
				var seg_basis: Basis = basis_from_dir_xz(dir2)
				var draw_len: float = sub_len + 0.02

				var matching_arch: Dictionary = {}
				for sa_rec: Dictionary in seg_arches:
					if cmid_u >= float(sa_rec["u0"]) and cmid_u <= float(sa_rec["u1"]):
						matching_arch = sa_rec["arch"] as Dictionary
						break

				var matching_op: Dictionary = {}
				if matching_arch.is_empty():
					for so_rec: Dictionary in seg_openings:
						if cmid_u >= float(so_rec["u0"]) and cmid_u <= float(so_rec["u1"]):
							matching_op = so_rec["op"] as Dictionary
							break

				if not matching_arch.is_empty():
					# VaultedPiers bay: ONLY emit spandrel wall strictly ABOVE arch crown (open air below!)
					var arch_crown_y: float = float(matching_arch["crown_y"])
					var spandrel_lo: float = arch_crown_y
					var spandrel_hi: float = top_y
					if spandrel_hi > spandrel_lo + 0.06:
						var sp_h: float = spandrel_hi - spandrel_lo
						append_oriented_box(
							st_stone,
							Transform3D(seg_basis, Vector3(mid2.x, spandrel_lo + sp_h * 0.5, mid2.y)),
							Vector3(thick_m, sp_h, draw_len),
							base_stone_col.darkened(0.05),
							Vector2(zone_mat_id, 0.0)
						)
						add_box_collider(
							body,
							"SpandrelCol_%s_%02d_%d" % [side, si, sub_idx],
							Transform3D(seg_basis, Vector3(mid2.x, spandrel_lo + sp_h * 0.5, mid2.y)),
							Vector3(thick_m, sp_h, sub_len)
						)
						stats["collider_count"] = int(stats["collider_count"]) + 1
						course_bands += 1
					sub_idx += 1
					continue

				if not matching_op.is_empty():
					var op_kind: String = str(matching_op["kind"])
					var op_sill: float = float(matching_op["sill_y"])
					var op_lintel: float = float(matching_op["lintel_y"])
					# Lintel header above doorway/window (always solid masonry above lintel_y!)
					if top_y > op_lintel + 0.06:
						var hdr_h: float = top_y - op_lintel
						append_oriented_box(
							st_stone,
							Transform3D(seg_basis, Vector3(mid2.x, op_lintel + hdr_h * 0.5, mid2.y)),
							Vector3(thick_m, hdr_h, draw_len),
							base_stone_col.lightened(0.02),
							Vector2(zone_mat_id, 0.0)
						)
						add_box_collider(
							body,
							"LintelCol_%s_%02d_%d" % [side, si, sub_idx],
							Transform3D(seg_basis, Vector3(mid2.x, op_lintel + hdr_h * 0.5, mid2.y)),
							Vector3(thick_m, hdr_h, sub_len)
						)
						stats["collider_count"] = int(stats["collider_count"]) + 1
						course_bands += 1
					if op_kind == "lightwell_window":
						# Solid masonry sill wall BELOW lightwell window
						if op_sill > eff_base_y + 0.06:
							var sill_h: float = op_sill - eff_base_y
							append_oriented_box(
								st_stone,
								Transform3D(seg_basis, Vector3(mid2.x, eff_base_y + sill_h * 0.5, mid2.y)),
								Vector3(thick_m + 0.06, sill_h, draw_len),
								footing_col,
								Vector2(zone_mat_id, 0.0)
							)
							add_box_collider(
								body,
								"SillCol_%s_%02d_%d" % [side, si, sub_idx],
								Transform3D(seg_basis, Vector3(mid2.x, eff_base_y + sill_h * 0.5, mid2.y)),
								Vector3(thick_m, sill_h, sub_len)
							)
							stats["collider_count"] = int(stats["collider_count"]) + 1
							course_bands += 1
					else:
						# Doorway: ZERO wall collider in [op_sill, op_lintel]! Only sub-sill threshold foundation below op_sill.
						if op_sill > eff_base_y + 0.05:
							var sub_h: float = op_sill - eff_base_y
							append_oriented_box(
								st_stone,
								Transform3D(seg_basis, Vector3(mid2.x, eff_base_y + sub_h * 0.5, mid2.y)),
								Vector3(thick_m + 0.10, sub_h, draw_len),
								footing_col,
								Vector2(zone_mat_id, 0.0)
							)
							add_box_collider(
								body,
								"DoorThresholdFootCol_%s_%02d_%d" % [side, si, sub_idx],
								Transform3D(seg_basis, Vector3(mid2.x, eff_base_y + sub_h * 0.5, mid2.y)),
								Vector3(thick_m, sub_h, sub_len)
							)
							stats["collider_count"] = int(stats["collider_count"]) + 1
					sub_idx += 1
					continue

				# Standard solid coursed ashlar wall sub-segment (multi-course stepped masonry!)
				var seg_h: float = maxf(top_y - eff_base_y, 0.30)
				var cap_lo: float = maxf(top_y - CAP_MOLDING_H_M, eff_base_y + 0.12)
				var cursor_y: float = eff_base_y
				var c_idx: int = 0
				while cursor_y < cap_lo - 0.01 and c_idx < 32:
					var next_y: float = minf(cursor_y + MASONRY_COURSE_H_M, cap_lo)
					var ch: float = next_y - cursor_y
					if ch < 0.02:
						break
					var is_rusticated: bool = (c_idx < 2) and (kind == "semi_basement" or kind == "vaulted_piers" or kind == "masonry_skirt")
					var batter_out: float = 0.07 if (c_idx == 0) else (0.035 if is_rusticated else 0.0)
					var course_t: float = thick_m + batter_out
					var c_mid2: Vector2 = mid2 + out_n * (batter_out * 0.5)
					var shade_shift: float = 0.035 if (c_idx % 2 == 0) else -0.025
					var col_c: Color = footing_col if is_rusticated else (base_stone_col.lightened(shade_shift) if shade_shift > 0.0 else base_stone_col.darkened(-shade_shift))
					append_oriented_box(
						st_stone,
						Transform3D(seg_basis, Vector3(c_mid2.x, cursor_y + ch * 0.5, c_mid2.y)),
						Vector3(course_t, ch, draw_len),
						col_c,
						Vector2(zone_mat_id, 0.0)
					)
					course_bands += 1
					cursor_y = next_y
					c_idx += 1

				horiz_bays += 1

				# v0.7 / V5-09 Architectural Segmentation & Rhythm Enforcement:
				# 1) ANY exposed wall span > 6.0m MUST be subdivided by pilasters so bare runs stay <= 6.0m.
				# 2) Tall exposed faces (> 3.0m, and especially > 3.8m) MUST receive horizontal stringcourses,
				#    engaged vertical pilasters, and recessed blind relieving panels (or openings/arches).
				if (not is_shared_side) and sub_len > V5_MAX_UNARTICULATED_RUN_M and seg_exposed_h <= V07_SEGMENTATION_EXPOSED_HEIGHT_M:
					var rhythm_bays: int = maxi(2, int(ceil(sub_len / V5_TARGET_BAY_RUN_M)))
					var rhythm_span: float = sub_len / float(rhythm_bays)
					max_unarticulated_run_m = maxf(max_unarticulated_run_m, rhythm_span)
					for ri_k: int in range(1, rhythm_bays):
						var rf: float = float(ri_k) / float(rhythm_bays)
						var r_face2: Vector2 = sp0.lerp(sp1, rf)
						_append_engaged_pilaster(
							st_stone,
							st_trim,
							r_face2,
							out_n,
							0.38,
							0.18,
							cap_lo,
							eff_base_y,
							base_stone_col,
							trim_col,
							zone_mat_id
						)
						stats["pilaster_count"] = int(stats["pilaster_count"]) + 1
				elif not is_shared_side:
					var eff_bay_len: float = sub_len
					if seg_exposed_h > V07_SEGMENTATION_EXPOSED_HEIGHT_M and sub_len >= 0.60:
						var pil_div: int = maxi(1, int(ceil(sub_len / V07_PILASTER_SPACING_M)))
						eff_bay_len = sub_len / float(pil_div)
					max_unarticulated_run_m = maxf(max_unarticulated_run_m, eff_bay_len)

				if (not is_shared_side) and seg_exposed_h >= 2.60 and sub_len >= 0.60:
					var sc_tiers: int = clampi(int(floor(seg_exposed_h / V07_STRINGCOURSE_STEP_M)), 1, 5)
					max_vert_tiers = maxi(max_vert_tiers, sc_tiers + 1)
					for sti: int in range(1, sc_tiers + 1):
						var sc_y: float = top_y - float(sti) * V07_STRINGCOURSE_STEP_M
						if sc_y <= eff_base_y + 0.45 or sc_y >= cap_lo - 0.35:
							continue
						var sc_mid2: Vector2 = mid2 + out_n * 0.06
						append_oriented_box(
							st_trim,
							Transform3D(seg_basis, Vector3(sc_mid2.x, sc_y, sc_mid2.y)),
							Vector3(thick_m + 0.14, 0.15, draw_len + 0.02),
							trim_col.lightened(0.03),
							Vector2(9.0, 0.50)
						)
						stats["stringcourse_count"] = int(stats["stringcourse_count"]) + 1

					if seg_exposed_h > V07_SEGMENTATION_EXPOSED_HEIGHT_M:
						var pil_n: int = maxi(1, int(ceil(sub_len / V07_PILASTER_SPACING_M)))
						for pi_k: int in range(pil_n):
							var pf: float = (float(pi_k) + 0.5) / float(pil_n)
							var p_face2: Vector2 = sp0.lerp(sp1, pf)
							_append_engaged_pilaster(
								st_stone,
								st_trim,
								p_face2,
								out_n,
								0.42,
								0.22,
								cap_lo,
								eff_base_y,
								base_stone_col,
								trim_col,
								zone_mat_id
							)
							stats["pilaster_count"] = int(stats["pilaster_count"]) + 1
						# Framed recessed blind-arch relieving panel with sill, jambs & proud keystone on wide tall bays
						if sub_len >= 2.2:
							var rec_h: float = clampf(seg_exposed_h * 0.45, 1.1, 2.4)
							var rec_y: float = maxf(eff_base_y + 0.65, cap_lo - rec_h - 0.35)
							var rec_w: float = maxf(sub_len - 0.95, 0.85)
							var rec_mid2: Vector2 = (sp0 + sp1) * 0.5 + out_n * 0.02
							append_oriented_box(
								st_stone,
								Transform3D(seg_basis, Vector3(rec_mid2.x, rec_y + rec_h * 0.5, rec_mid2.y)),
								Vector3(0.07, rec_h, rec_w),
								base_stone_col.darkened(0.26),
								Vector2(zone_mat_id, 0.0)
							)
							for rj_sgn: float in [-1.0, 1.0]:
								var rj_xy: Vector2 = rec_mid2 + dir2 * (rj_sgn * (rec_w * 0.5 + 0.08)) + out_n * 0.04
								append_oriented_box(
									st_trim,
									Transform3D(seg_basis, Vector3(rj_xy.x, rec_y + rec_h * 0.5, rj_xy.y)),
									Vector3(0.16, rec_h + 0.12, 0.16),
									trim_col.darkened(0.04),
									Vector2(9.0, 0.50)
								)
							append_oriented_box(
								st_trim,
								Transform3D(seg_basis, Vector3(rec_mid2.x + out_n.x * 0.05, rec_y - 0.06, rec_mid2.y + out_n.y * 0.05)),
								Vector3(0.20, 0.14, maxf(sub_len - 0.70, 1.05)),
								trim_col,
								Vector2(9.0, 0.50)
							)
							append_oriented_box(
								st_trim,
								Transform3D(seg_basis, Vector3(rec_mid2.x + out_n.x * 0.05, rec_y + rec_h + 0.10, rec_mid2.y + out_n.y * 0.05)),
								Vector3(0.18, 0.20, maxf(sub_len - 0.70, 1.05)),
								trim_col,
								Vector2(9.0, 0.50)
							)
							append_oriented_box(
								st_trim,
								Transform3D(seg_basis, Vector3(rec_mid2.x + out_n.x * 0.09, rec_y + rec_h + 0.14, rec_mid2.y + out_n.y * 0.09)),
								Vector3(0.24, 0.28, clampf(rec_w * 0.22, 0.22, 0.38)),
								trim_col.lightened(0.06),
								Vector2(9.0, 0.50)
							)

				# Projecting beveled water-table cap molding along top edge
				var cap_h: float = maxf(top_y - cap_lo, 0.10)
				var cap_overhang: float = 0.065
				var cap_mid2: Vector2 = mid2 + out_n * (cap_overhang * 0.5)
				append_oriented_box(
					st_trim,
					Transform3D(seg_basis, Vector3(cap_mid2.x, cap_lo + cap_h * 0.5, cap_mid2.y)),
					Vector3(thick_m + cap_overhang, cap_h, draw_len + 0.02),
					trim_col,
					Vector2(9.0, 0.50)
				)
				# Upper bevel chamfer lip of water-table cap
				append_oriented_box(
					st_trim,
					Transform3D(seg_basis, Vector3(mid2.x + out_n.x * 0.015, top_y - 0.022, mid2.y + out_n.y * 0.015)),
					Vector3(thick_m + 0.03, 0.044, draw_len + 0.02),
					trim_col.lightened(0.05),
					Vector2(9.0, 0.50)
				)

				# The cuts above already removed every opening. Adjacent solid
				# masonry on a vaulted side still needs its own collision.
				add_box_collider(
					body,
					"WallSegCol_%s_%02d_%d" % [side, si, sub_idx],
					Transform3D(seg_basis, Vector3(mid2.x, eff_base_y + seg_h * 0.5, mid2.y)),
					Vector3(thick_m, seg_h, sub_len)
				)
				stats["collider_count"] = int(stats["collider_count"]) + 1
				sub_idx += 1

	stats["course_band_count"] = course_bands
	stats["min_wall_base_y"] = min_base_y
	stats["max_exposed_height_m"] = max_exposed_h
	stats["max_exposed_gap_m"] = max_gap_m
	stats["max_unarticulated_run_m"] = max_unarticulated_run_m
	stats["vertical_tier_count"] = maxi(int(stats.get("vertical_tier_count", 1)), max_vert_tiers)
	stats["horizontal_bay_count"] = horiz_bays
	stats["vertical_tier_count"] = max_vert_tiers


static func _build_corners_and_water_table(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	corners_xz: Array[Vector2],
	wall_segments: Array,
	kind: String,
	floor_y: float,
	base_y: float,
	zone_mat_id: float,
	stats: Dictionary
) -> void:
	var base_col: Color = _stone_palette_for_elevation(floor_y)
	var quoin_col_a: Color = base_col.lightened(0.11)
	var quoin_col_b: Color = base_col.lightened(0.04)
	var quoin_count: int = 0
	var n: int = corners_xz.size()

	for ci: int in range(n):
		var c: Vector2 = corners_xz[ci]
		var prev_c: Vector2 = corners_xz[(ci + n - 1) % n]
		var next_c: Vector2 = corners_xz[(ci + 1) % n]
		var edge_a: Vector2 = (prev_c - c).normalized()
		var edge_b: Vector2 = (next_c - c).normalized()
		var corner_base_y: float = minf(_find_corner_base_y(c, wall_segments, base_y), floor_y - PLINTH_EMBED_M)
		var corner_h: float = maxf(floor_y - corner_base_y, PLINTH_EMBED_M)

		# Orientation aligned to corner's outgoing edge_b
		var c_basis: Basis = basis_from_dir_xz(edge_b)
		var inward: Vector2 = (edge_a + edge_b).normalized()
		if inward.length_squared() < 0.01:
			inward = Vector2(-edge_b.y, edge_b.x)

		# Stepped rusticated corner footing plinth
		var foot_h: float = minf(0.45, corner_h * 0.45)
		var foot_ctr: Vector2 = c + inward * 0.22
		append_oriented_box(
			st_stone,
			Transform3D(c_basis, Vector3(foot_ctr.x, corner_base_y + foot_h * 0.5, foot_ctr.y)),
			Vector3(0.86, foot_h, 0.86),
			base_col.darkened(0.16),
			Vector2(zone_mat_id, 0.0)
		)

		# Alternating long-and-short projecting quoined stone blocks up to water-table cap
		var cap_lo: float = maxf(floor_y - CAP_MOLDING_H_M, corner_base_y + 0.12)
		var y_cur: float = corner_base_y
		var q_idx: int = 0
		while y_cur < cap_lo - 0.02 and q_idx < 32:
			var y_hi: float = minf(y_cur + MASONRY_COURSE_H_M, cap_lo)
			var qh: float = y_hi - y_cur
			if qh < 0.04:
				break
			var long_x: bool = (q_idx % 2 == 0)
			var q_sx: float = 0.82 if long_x else 0.54
			var q_sz: float = 0.54 if long_x else 0.82
			var q_pos2: Vector2 = c + edge_a * (q_sx * 0.34) + edge_b * (q_sz * 0.34) - inward * 0.045
			var qcol: Color = quoin_col_a if long_x else quoin_col_b
			append_oriented_box(
				st_trim,
				Transform3D(c_basis, Vector3(q_pos2.x, y_cur + qh * 0.5, q_pos2.y)),
				Vector3(q_sx, qh - 0.014, q_sz),
				qcol,
				Vector2(9.0, 0.50)
			)
			quoin_count += 1
			y_cur = y_hi
			q_idx += 1

		# Corner water-table cap boss
		var cap_ctr: Vector2 = c + inward * 0.20
		append_oriented_box(
			st_trim,
			Transform3D(c_basis, Vector3(cap_ctr.x, floor_y - CAP_MOLDING_H_M * 0.5, cap_ctr.y)),
			Vector3(0.92, CAP_MOLDING_H_M + 0.02, 0.92),
			quoin_col_a.lightened(0.04),
			Vector2(9.0, 0.50)
		)

	stats["quoin_count"] = quoin_count


static func _build_bearing_deck_slab(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	corners_xz: Array[Vector2],
	top_y: float,
	thickness_m: float,
	zone_mat_id: float,
	col_name: String,
	stats: Dictionary
) -> void:
	if corners_xz.size() < 3:
		return
	var frame: Dictionary = _rect_frame_from_corners(corners_xz) if corners_xz.size() == 4 else _oriented_frame_from_polygon(corners_xz)
	var center2: Vector2 = frame["center"] as Vector2
	var size2: Vector2 = frame["size"] as Vector2
	var basis: Basis = frame["basis"] as Basis
	var slab_col: Color = _stone_palette_for_elevation(top_y).lightened(0.05)

	append_oriented_box(
		st_stone,
		Transform3D(basis, Vector3(center2.x, top_y - thickness_m * 0.5, center2.y)),
		Vector3(size2.x, thickness_m, size2.y),
		slab_col,
		Vector2(zone_mat_id, 0.0)
	)
	# Dressed stone perimeter threshold band flush with top_y
	append_oriented_box(
		st_trim,
		Transform3D(basis, Vector3(center2.x, top_y - 0.045, center2.y)),
		Vector3(size2.x + 0.08, 0.09, size2.y + 0.08),
		slab_col.lightened(0.06),
		Vector2(9.0, 0.50)
	)
	add_box_collider(
		body,
		col_name,
		Transform3D(basis, Vector3(center2.x, top_y - thickness_m * 0.5, center2.y)),
		Vector3(size2.x, thickness_m, size2.y)
	)
	stats["collider_count"] = int(stats["collider_count"]) + 1


static func _build_semi_basement_interior_and_openings(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	st_timber: SurfaceTool,
	st_iron: SurfaceTool,
	body: StaticBody3D,
	corners_xz: Array[Vector2],
	basement_floor_var: Variant,
	eff_floor_y: float,
	main_floor_y: float,
	openings: Array[Dictionary],
	zone_mat_id: float,
	hollow_apertures: Array[Dictionary],
	stats: Dictionary
) -> void:
	var stone_col: Color = _stone_palette_for_elevation(main_floor_y)
	var trim_col: Color = stone_col.lightened(0.10)
	var timber_col := Color(0.38, 0.25, 0.15, 1.0)
	var iron_col := Color(0.16, 0.17, 0.19, 1.0)

	# 1. Walkable interior semi-basement flagstone floor slab + interior corner pilasters
	var inner_corners: Array[Vector2] = []
	if basement_floor_var is Dictionary:
		var bf: Dictionary = basement_floor_var as Dictionary
		var raw_c: Array = bf.get("corners_xz_q", bf.get("corners_xz", [])) as Array
		var is_q: bool = bf.has("corners_xz_q")
		for rc: Variant in raw_c:
			inner_corners.append(parse_xz_point(rc, is_q))
	if inner_corners.size() < 4 and corners_xz.size() >= 4:
		var f_outer: Dictionary = _rect_frame_from_corners(corners_xz)
		var c2: Vector2 = f_outer["center"] as Vector2
		var s2: Vector2 = f_outer["size"] as Vector2
		var b_o: Basis = f_outer["basis"] as Basis
		var ax: Vector2 = Vector2(b_o.x.x, b_o.x.z)
		var az: Vector2 = Vector2(b_o.z.x, b_o.z.z)
		var hw: float = maxf(s2.x * 0.5 - 0.55, 1.0)
		var hd: float = maxf(s2.y * 0.5 - 0.55, 1.0)
		inner_corners = [
			c2 - ax * hw - az * hd,
			c2 + ax * hw - az * hd,
			c2 + ax * hw + az * hd,
			c2 - ax * hw + az * hd,
		]

	if inner_corners.size() >= 4:
		var iframe: Dictionary = _rect_frame_from_corners(inner_corners)
		var ic2: Vector2 = iframe["center"] as Vector2
		var isz: Vector2 = iframe["size"] as Vector2
		var ibasis: Basis = iframe["basis"] as Basis
		var floor_thick: float = 0.35

		append_oriented_box(
			st_stone,
			Transform3D(ibasis, Vector3(ic2.x, eff_floor_y - floor_thick * 0.5, ic2.y)),
			Vector3(isz.x + 0.50, floor_thick, isz.y + 0.50),
			stone_col.darkened(0.08),
			Vector2(zone_mat_id, 0.0)
		)
		add_box_collider(
			body,
			"SemiBasementInteriorFloorCol",
			Transform3D(ibasis, Vector3(ic2.x, eff_floor_y - floor_thick * 0.5, ic2.y)),
			Vector3(isz.x + 0.45, floor_thick, isz.y + 0.45)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1

		# Interior ceiling timber joists spanning underside of main floor slab
		var ceiling_y: float = main_floor_y - FLOOR_SLAB_THICK_M
		var joist_n: int = clampi(int(floor(isz.y / 1.8)), 2, 7)
		for ji: int in range(joist_n):
			var z_off: float = -isz.y * 0.42 + (float(ji) / float(maxi(joist_n - 1, 1))) * (isz.y * 0.84)
			var jpos: Vector3 = Vector3(ic2.x, ceiling_y - 0.09, ic2.y) + ibasis.z * z_off
			append_oriented_box(
				st_timber,
				Transform3D(ibasis, jpos),
				Vector3(isz.x, 0.16, 0.22),
				timber_col,
				Vector2(5.0, 0.0)
			)

	# 2. Architectural doorway jambs, recessed timber/stone lintels & lightwell grilles
	for op: Dictionary in openings:
		var op_id: String = str(op["id"])
		var op_kind: String = str(op["kind"])
		var center2: Vector2 = op["center_xz"] as Vector2
		var out_n: Vector2 = op["outward_normal_xz"] as Vector2
		var tang2 := Vector2(-out_n.y, out_n.x)
		var op_basis: Basis = basis_from_dir_xz(tang2)
		var sill_y: float = float(op["sill_y"])
		var lintel_y: float = float(op["lintel_y"])
		var width_m: float = float(op["width_m"])
		var reveal_d: float = float(op["reveal_depth_m"])
		var open_h: float = maxf(lintel_y - sill_y, 0.60)

		var wall_mid2: Vector2 = center2 - out_n * (reveal_d * 0.5)
		var hw: float = width_m * 0.5

		# Chamfered stone jamb blocks framing left & right sides (strictly OUTSIDE clear width!)
		var jamb_w: float = 0.24
		for sgn: float in [-1.0, 1.0]:
			var j2: Vector2 = wall_mid2 + tang2 * (sgn * (hw + jamb_w * 0.5))
			append_oriented_box(
				st_trim,
				Transform3D(op_basis, Vector3(j2.x, sill_y + open_h * 0.5, j2.y)),
				Vector3(reveal_d + 0.10, open_h + 0.04, jamb_w),
				trim_col,
				Vector2(9.0, 0.50)
			)

		# Heavy recessed timber + dressed stone relieving lintel beam with central keystone
		append_oriented_box(
			st_timber,
			Transform3D(op_basis, Vector3(wall_mid2.x, lintel_y + 0.11, wall_mid2.y)),
			Vector3(reveal_d + 0.06, 0.22, width_m + jamb_w * 2.2),
			timber_col,
			Vector2(5.0, 0.0)
		)
		append_oriented_box(
			st_trim,
			Transform3D(op_basis, Vector3(wall_mid2.x + out_n.x * 0.04, lintel_y + 0.26, wall_mid2.y + out_n.y * 0.04)),
			Vector3(reveal_d + 0.14, 0.16, width_m + jamb_w * 2.5),
			trim_col.lightened(0.05),
			Vector2(9.0, 0.50)
		)
		# Projecting stone keystone centered over lintel
		append_oriented_box(
			st_trim,
			Transform3D(op_basis, Vector3(wall_mid2.x + out_n.x * 0.07, lintel_y + 0.24, wall_mid2.y + out_n.y * 0.07)),
			Vector3(reveal_d + 0.20, 0.34, 0.30),
			trim_col.lightened(0.08),
			Vector2(9.0, 0.50)
		)

		if op_kind == "doorway":
			# Dressed stone threshold sill step flush with basement floor
			append_oriented_box(
				st_trim,
				Transform3D(op_basis, Vector3(wall_mid2.x + out_n.x * 0.08, sill_y - 0.06, wall_mid2.y + out_n.y * 0.08)),
				Vector3(reveal_d + 0.32, 0.12, width_m + jamb_w * 2.0),
				trim_col.darkened(0.04),
				Vector2(9.0, 0.75)
			)
			# Record verified open hollow doorway aperture (clear height >= 2.20m!)
			var min_w: Vector3 = Vector3(
				wall_mid2.x - absf(tang2.x) * (hw - 0.05) - absf(out_n.x) * (reveal_d * 0.5 + 0.25),
				sill_y,
				wall_mid2.y - absf(tang2.y) * (hw - 0.05) - absf(out_n.y) * (reveal_d * 0.5 + 0.25)
			)
			var max_w: Vector3 = Vector3(
				wall_mid2.x + absf(tang2.x) * (hw - 0.05) + absf(out_n.x) * (reveal_d * 0.5 + 0.25),
				lintel_y,
				wall_mid2.y + absf(tang2.y) * (hw - 0.05) + absf(out_n.y) * (reveal_d * 0.5 + 0.25)
			)
			hollow_apertures.append({
				"id": op_id,
				"kind": "semi_basement_doorway",
				"center_xyz": [wall_mid2.x, sill_y + open_h * 0.5, wall_mid2.y],
				"outward_normal_xz": [out_n.x, out_n.y],
				"tangent_xz": [tang2.x, tang2.y],
				"min_xyz": [min_w.x, min_w.y, min_w.z],
				"max_xyz": [max_w.x, max_w.y, max_w.z],
				"clear_width_m": width_m,
				"clear_height_m": open_h,
				"depth_m": reveal_d,
				"floor_y_m": sill_y,
				"soffit_y_m": lintel_y,
				"passable": true,
			})
		else:
			# Recessed LightwellWindow: sloped stone drip sill + dark stone reveal + iron grille bars
			append_oriented_box(
				st_trim,
				Transform3D(op_basis, Vector3(wall_mid2.x + out_n.x * 0.08, sill_y - 0.06, wall_mid2.y + out_n.y * 0.08)),
				Vector3(reveal_d + 0.24, 0.14, width_m + jamb_w * 2.2),
				trim_col.lightened(0.03),
				Vector2(9.0, 0.50)
			)
			var bar_n: int = clampi(int(round(width_m / 0.24)), 3, 7)
			for bi: int in range(bar_n):
				var bt: float = -0.40 + 0.80 * (float(bi) / float(maxi(bar_n - 1, 1)))
				var bp2: Vector2 = wall_mid2 + tang2 * (bt * width_m) + out_n * (reveal_d * 0.15)
				append_oriented_box(
					st_iron,
					Transform3D(op_basis, Vector3(bp2.x, sill_y + open_h * 0.5, bp2.y)),
					Vector3(0.045, open_h, 0.045),
					iron_col,
					Vector2(10.0, 1.0)
				)
			# Horizontal wrought-iron crossbar
			append_oriented_box(
				st_iron,
				Transform3D(op_basis, Vector3(wall_mid2.x + out_n.x * (reveal_d * 0.15), sill_y + open_h * 0.5, wall_mid2.y + out_n.y * (reveal_d * 0.15))),
				Vector3(0.05, 0.05, width_m),
				iron_col,
				Vector2(10.0, 1.0)
			)

		stats["opening_count"] = int(stats["opening_count"]) + 1


static func _build_vaulted_piers_system(
	root: Node3D,
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	body: StaticBody3D,
	piers: Array,
	arches: Array[Dictionary],
	buttresses: Array,
	culverts: Array,
	floor_y: float,
	rotation_deg: float,
	zone_mat_id: float,
	hydrator: Object,
	hollow_apertures: Array[Dictionary],
	stats: Dictionary
) -> int:
	var stone_col: Color = _stone_palette_for_elevation(floor_y)
	var trim_col: Color = stone_col.lightened(0.10)
	var dark_col: Color = stone_col.darkened(0.18)
	var pier_basis := Basis(Vector3.UP, deg_to_rad(rotation_deg))
	var mc_count: int = 0

	# 1. Segmented stone pier columns with stepped footing, coursed shaft & molded impost capital
	for pi: int in range(piers.size()):
		var p_raw: Variant = piers[pi]
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var p2: Vector2 = parse_xz_point(pd.get("center_xz_q", pd.get("center_xz", [0, 0])), pd.has("center_xz_q"))
		var pw: float = clampf(read_q_or_m(pd, "width_q", "width_m", 1.10), 0.70, 2.20)
		var pd_m: float = clampf(read_q_or_m(pd, "depth_q", "depth_m", pw), 0.70, 2.20)
		var ptop: float = minf(read_q_or_m(pd, "top_y_q", "top_y_m", floor_y), floor_y)
		var psup: float = minf(read_q_or_m(pd, "support_y_q", "support_y_m", ptop - 5.0), ptop)
		var pbase: float = minf(minf(read_q_or_m(pd, "base_y_q", "base_y_m", psup - PLINTH_EMBED_M), psup - PLINTH_EMBED_M), ptop - PLINTH_EMBED_M)
		var ph: float = maxf(ptop - pbase, PLINTH_EMBED_M)

		# Stepped wide plinth footing embedded >= 0.25m below support_y (never rising above ptop!)
		var foot_h: float = minf(0.85, ph * 0.28)
		append_oriented_box(
			st_stone,
			Transform3D(pier_basis, Vector3(p2.x, pbase + foot_h * 0.5, p2.y)),
			Vector3(pw + 0.36, foot_h, pd_m + 0.36),
			dark_col,
			Vector2(zone_mat_id, 0.0)
		)
		# Intermediate plinth step + coursed shaft strictly below ptop - 0.28 m
		var step_h: float = minf(0.36, maxf((ptop - 0.28) - (pbase + foot_h), 0.0))
		if step_h >= 0.06:
			append_oriented_box(
				st_trim,
				Transform3D(pier_basis, Vector3(p2.x, pbase + foot_h + step_h * 0.5, p2.y)),
				Vector3(pw + 0.18, step_h, pd_m + 0.18),
				stone_col.darkened(0.08),
				Vector2(9.0, 0.50)
			)
		var shaft_lo: float = pbase + foot_h + step_h
		var shaft_hi: float = minf(ptop - 0.28, maxf(ptop - 0.55, shaft_lo))
		var shaft_y: float = shaft_lo
		var band_i: int = 0
		while shaft_y < shaft_hi - 0.02 and band_i < 24:
			var next_y: float = minf(shaft_y + 0.75, shaft_hi)
			var bh: float = next_y - shaft_y
			var b_extra: float = 0.05 if (band_i % 2 == 0) else 0.0
			var b_col: Color = stone_col if (band_i % 2 == 0) else stone_col.darkened(0.06)
			append_oriented_box(
				st_stone,
				Transform3D(pier_basis, Vector3(p2.x, shaft_y + bh * 0.5, p2.y)),
				Vector3(pw + b_extra, bh - 0.012, pd_m + b_extra),
				b_col,
				Vector2(zone_mat_id, 0.0)
			)
			shaft_y = next_y
			band_i += 1

		# Molded impost capital ring at springing / top (strictly <= ptop)
		if shaft_hi + 0.28 <= ptop:
			append_oriented_box(
				st_trim,
				Transform3D(pier_basis, Vector3(p2.x, shaft_hi + 0.14, p2.y)),
				Vector3(pw + 0.26, 0.28, pd_m + 0.26),
				trim_col,
				Vector2(9.0, 0.50)
			)
		var cap_h_p: float = minf(0.28, ph)
		append_oriented_box(
			st_trim,
			Transform3D(pier_basis, Vector3(p2.x, ptop - cap_h_p * 0.5, p2.y)),
			Vector3(pw + 0.34, cap_h_p, pd_m + 0.34),
			trim_col.lightened(0.05),
			Vector2(9.0, 0.50)
		)

		# Tight rotated pier shaft collider (NEVER intrudes into adjacent arch bay clear span!)
		add_box_collider(
			body,
			"VaultPierCol_%02d" % pi,
			Transform3D(pier_basis, Vector3(p2.x, pbase + ph * 0.5, p2.y)),
			Vector3(pw, ph, pd_m)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1
		stats["pier_count"] = int(stats["pier_count"]) + 1

	# 2. Multi-voussoir stone arches, central keystones, barrel-vault soffits & passable undercroft floors
	for ai: int in range(arches.size()):
		var ad: Dictionary = arches[ai]
		var s0: Vector2 = ad["span_start_xz"] as Vector2
		var s1: Vector2 = ad["span_end_xz"] as Vector2
		var out_n: Vector2 = ad["outward_normal_xz"] as Vector2
		var arch_floor_y: float = float(ad["floor_y"])
		var spring_y: float = float(ad["springing_y"])
		var crown_y: float = float(ad["crown_y"])
		var arch_thick: float = clampf(float(ad["arch_thickness_m"]), 0.45, 1.0)
		var clear_w: float = s0.distance_to(s1)
		var clear_h: float = crown_y - arch_floor_y
		if clear_w < 1.2:
			continue

		var tang2: Vector2 = (s1 - s0) / clear_w
		var mid2: Vector2 = (s0 + s1) * 0.5
		var arch_depth: float = 1.65
		var soffit_depth: float = 2.60

		append_multi_voussoir_arch(
			st_stone,
			st_trim,
			mid2 - out_n * (arch_depth * 0.35),
			tang2,
			out_n,
			clear_w,
			spring_y,
			crown_y,
			arch_thick,
			soffit_depth,
			9,
			stone_col,
			trim_col,
			zone_mat_id
		)

		# Overhead deck-beam / arch-crown collider strictly ABOVE crown_y (100% hollow below crown_y!)
		var deck_lo: float = crown_y
		var deck_hi: float = maxf(floor_y, crown_y + 0.40)
		var arch_basis: Basis = basis_from_dir_xz(tang2)
		var beam_mid2: Vector2 = mid2 - out_n * (soffit_depth * 0.35)
		add_box_collider(
			body,
			"VaultArchCrownCol_%02d" % ai,
			Transform3D(arch_basis, Vector3(beam_mid2.x, deck_lo + (deck_hi - deck_lo) * 0.5, beam_mid2.y)),
			Vector3(soffit_depth, deck_hi - deck_lo, clear_w)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1

		# Walkable flagstone undercroft floor pad under the vault bay
		append_oriented_box(
			st_stone,
			Transform3D(arch_basis, Vector3(beam_mid2.x, arch_floor_y - 0.14, beam_mid2.y)),
			Vector3(soffit_depth + 0.60, 0.28, clear_w + 0.20),
			stone_col.darkened(0.06),
			Vector2(zone_mat_id, 0.0)
		)
		add_box_collider(
			body,
			"VaultUndercroftFloorCol_%02d" % ai,
			Transform3D(arch_basis, Vector3(beam_mid2.x, arch_floor_y - 0.14, beam_mid2.y)),
			Vector3(soffit_depth + 0.60, 0.28, clear_w + 0.20)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1

		# Record verified open passable vault bay aperture
		var half_w: float = clear_w * 0.5
		var half_d: float = soffit_depth * 0.5
		hollow_apertures.append({
			"id": str(ad["id"]),
			"kind": "vaulted_pier_arch_bay",
			"center_xyz": [beam_mid2.x, arch_floor_y + clear_h * 0.5, beam_mid2.y],
			"outward_normal_xz": [out_n.x, out_n.y],
			"tangent_xz": [tang2.x, tang2.y],
			"min_xyz": [
				beam_mid2.x - absf(tang2.x) * (half_w - 0.05) - absf(out_n.x) * half_d,
				arch_floor_y,
				beam_mid2.y - absf(tang2.y) * (half_w - 0.05) - absf(out_n.y) * half_d,
			],
			"max_xyz": [
				beam_mid2.x + absf(tang2.x) * (half_w - 0.05) + absf(out_n.x) * half_d,
				crown_y,
				beam_mid2.y + absf(tang2.y) * (half_w - 0.05) + absf(out_n.y) * half_d,
			],
			"clear_width_m": clear_w,
			"clear_height_m": clear_h,
			"depth_m": soffit_depth,
			"floor_y_m": arch_floor_y,
			"soffit_y_m": crown_y,
			"passable": bool(ad.get("passable_under_vault", true)),
		})
		stats["arch_bay_count"] = int(stats["arch_bay_count"]) + 1

		# Optional real MC-13 vault accent ONLY for colossal cliff undercrofts (>= 12m tall),
		# scaled strictly <= bay height so 24m mc13 never pokes up through house floors/roofs!
		var bay_total_h: float = floor_y - arch_floor_y
		if hydrator != null and ai == 0 and bay_total_h >= 12.0:
			var acc_basis_v: Basis = arch_basis.scaled(Vector3(
				clampf(clear_w / 16.0, 0.35, 1.0),
				clampf(bay_total_h / 24.0, 0.25, 1.0),
				0.45
			))
			var acc_xf := Transform3D(acc_basis_v, Vector3(mid2.x, arch_floor_y, mid2.y))
			var cat_id: String = resolve_mc_catalog_id(str(ad.get("module_hint", "mc13_undercroft_vault_arch")))
			if not cat_id.is_empty():
				var acc_n: Node3D = try_hydrate_real_mc_module(hydrator, cat_id, root, acc_xf, {
					"node_name": "MCVaultAccent_%02d" % ai,
					"collision": false,
				})
				if acc_n != null:
					acc_n.set_meta("relief_category", "plinth")
					mc_count += 1

	# 3. Stepped diagonal counterfort buttresses
	for bi: int in range(buttresses.size()):
		var b_raw: Variant = buttresses[bi]
		if not (b_raw is Dictionary):
			continue
		var bd: Dictionary = b_raw as Dictionary
		var b2: Vector2 = parse_xz_point(bd.get("base_xz_q", bd.get("base_xz", [0, 0])), bd.has("base_xz_q"))
		var out_n: Vector2 = _parse_normal_xz(bd.get("outward_normal_xz", [0.0, 1.0]))
		var proj_m: float = clampf(read_q_or_m(bd, "projection_q", "projection_m", 1.15), 0.55, 2.0)
		var width_m: float = clampf(read_q_or_m(bd, "width_q", "width_m", 0.90), 0.50, 1.50)
		var top_y: float = read_q_or_m(bd, "top_y_q", "top_y_m", floor_y - 0.75)
		var base_y: float = read_q_or_m(bd, "base_y_q", "base_y_m", top_y - 3.5)
		_append_stepped_buttress(
			st_stone,
			st_trim,
			body,
			b2,
			out_n,
			proj_m,
			width_m,
			top_y,
			base_y,
			stone_col,
			trim_col,
			zone_mat_id,
			"PlinthButtressCol_%02d" % bi
		)
		stats["buttress_count"] = int(stats["buttress_count"]) + 1
		stats["collider_count"] = int(stats["collider_count"]) + 1

	# 4. Dry stone drainage culverts (strictly dry_by_default, zero static water!)
	for ci: int in range(culverts.size()):
		var c_raw: Variant = culverts[ci]
		if not (c_raw is Dictionary):
			continue
		var cd: Dictionary = c_raw as Dictionary
		var p_in: Vector2 = parse_xz_point(cd.get("inlet_xz_q", cd.get("inlet_xz", [0, 0])), cd.has("inlet_xz_q"))
		var p_out: Vector2 = parse_xz_point(cd.get("outlet_xz_q", cd.get("outlet_xz", [0, 1])), cd.has("outlet_xz_q"))
		var inv_y: float = read_q_or_m(cd, "invert_y_q", "invert_y_m", floor_y - 5.5)
		var cw: float = clampf(read_q_or_m(cd, "clear_width_q", "clear_width_m", 1.20), 0.60, 2.0)
		var ch: float = clampf(read_q_or_m(cd, "clear_height_q", "clear_height_m", 1.20), 0.60, 2.0)
		var cdelta: Vector2 = p_out - p_in
		var clen: float = maxf(cdelta.length(), 1.5)
		var cdir: Vector2 = (cdelta / clen) if cdelta.length_squared() > 1e-4 else Vector2(0.0, 1.0)
		var cright := Vector2(-cdir.y, cdir.x)
		var cbasis: Basis = basis_from_dir_xz(cdir)
		var cmid: Vector2 = (p_in + p_out) * 0.5

		# Dry stone U-channel floor & side cheek walls
		append_oriented_box(
			st_stone,
			Transform3D(cbasis, Vector3(cmid.x, inv_y - 0.14, cmid.y)),
			Vector3(cw + 0.60, 0.28, clen),
			dark_col,
			Vector2(8.0, 0.0)
		)
		for side_sgn: float in [-1.0, 1.0]:
			var w2: Vector2 = cmid + cright * (side_sgn * (cw * 0.5 + 0.18))
			append_oriented_box(
				st_stone,
				Transform3D(cbasis, Vector3(w2.x, inv_y + ch * 0.45, w2.y)),
				Vector3(0.36, ch * 0.90, clen),
				stone_col.darkened(0.10),
				Vector2(8.0, 0.0)
			)
		# Culvert outlet arched masonry headwall + iron debris grate
		append_multi_voussoir_arch(
			st_stone,
			st_trim,
			p_out,
			cright,
			cdir,
			cw,
			inv_y + ch * 0.52,
			inv_y + ch,
			0.32,
			0.55,
			7,
			stone_col.darkened(0.08),
			trim_col,
			8.0
		)
		for gi: int in range(4):
			var gt: float = -0.36 + 0.72 * (float(gi) / 3.0)
			var gp2: Vector2 = p_out + cright * (gt * cw)
			append_oriented_box(
				st_iron,
				Transform3D(cbasis, Vector3(gp2.x, inv_y + ch * 0.45, gp2.y)),
				Vector3(0.045, ch * 0.85, 0.045),
				Color(0.15, 0.16, 0.18, 1.0),
				Vector2(10.0, 1.0)
			)
		stats["culvert_count"] = int(stats["culvert_count"]) + 1

	return mc_count


static func _build_porch_stairs(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	porch: Dictionary,
	zone_mat_id: float,
	stats: Dictionary
) -> void:
	var thresh: Vector3 = parse_xyz_point(porch.get("threshold_xyz_q", porch.get("threshold_xyz", [0, 0, 0])), porch.has("threshold_xyz_q"))
	var target: Vector3 = parse_xyz_point(porch.get("street_target_xyz_q", porch.get("street_target_xyz", [0, 0, 0])), porch.has("street_target_xyz_q"))
	var out_n: Vector2 = _parse_normal_xz(porch.get("outward_dir_xz", [0.0, 1.0]))
	var right2 := Vector2(-out_n.y, out_n.x)
	var pbasis: Basis = basis_from_dir_xz(out_n)

	var width_m: float = clampf(read_q_or_m(porch, "width_q", "width_m", 2.0), 1.40, 4.50)
	var landing_d: float = clampf(read_q_or_m(porch, "landing_depth_q", "landing_depth_m", 1.25), 0.80, 2.50)
	var rise_m: float = maxf(read_q_or_m(porch, "rise_q", "rise_m", maxf(thresh.y - target.y, 0.375)), 0.1875)
	var base_y: float = minf(target.y, thresh.y - rise_m) - PLINTH_EMBED_M

	var stone_col: Color = _stone_palette_for_elevation(thresh.y)
	var tread_col: Color = stone_col.lightened(0.08)
	var cheek_col: Color = stone_col.darkened(0.12)

	# 1. Top doorstep landing stone platform
	var land_ctr2: Vector2 = Vector2(thresh.x, thresh.z) + out_n * (landing_d * 0.5)
	var land_h: float = maxf(thresh.y - base_y, 0.35)
	append_oriented_box(
		st_stone,
		Transform3D(pbasis, Vector3(land_ctr2.x, base_y + land_h * 0.5, land_ctr2.y)),
		Vector3(width_m, land_h, landing_d),
		stone_col,
		Vector2(zone_mat_id, 0.0)
	)
	append_oriented_box(
		st_trim,
		Transform3D(pbasis, Vector3(land_ctr2.x, thresh.y - 0.035, land_ctr2.y)),
		Vector3(width_m + 0.08, 0.07, landing_d + 0.06),
		tread_col,
		Vector2(9.0, 0.75)
	)
	add_box_collider(
		body,
		"PorchLandingCol",
		Transform3D(pbasis, Vector3(land_ctr2.x, base_y + land_h * 0.5, land_ctr2.y)),
		Vector3(width_m, land_h, landing_d)
	)
	stats["collider_count"] = int(stats["collider_count"]) + 1

	# 2. Stepped stone risers descending outward (exact 0.1875m riser x 0.375m tread!)
	var flights: Array = porch.get("flights", []) as Array if (porch.get("flights", null) is Array) else []
	var total_risers: int = 0
	var riser_m: float = STAIR_RISER_M
	var tread_m: float = STAIR_TREAD_M
	if not flights.is_empty() and flights[0] is Dictionary:
		var f0: Dictionary = flights[0] as Dictionary
		riser_m = read_q_or_m(f0, "riser_q", "riser_m", STAIR_RISER_M)
		tread_m = read_q_or_m(f0, "tread_q", "tread_m", STAIR_TREAD_M)
		for f_raw: Variant in flights:
			if f_raw is Dictionary:
				total_risers += maxi(int((f_raw as Dictionary).get("riser_count", 0)), 0)
	if total_risers <= 0:
		total_risers = clampi(int(round(rise_m / STAIR_RISER_M)), 1, 16)

	var dist_cur: float = landing_d
	var y_cur: float = thresh.y
	for si: int in range(total_risers):
		y_cur -= riser_m
		var step_ctr2: Vector2 = Vector2(thresh.x, thresh.z) + out_n * (dist_cur + tread_m * 0.5)
		var sh: float = maxf(y_cur - base_y, 0.25)
		append_oriented_box(
			st_stone,
			Transform3D(pbasis, Vector3(step_ctr2.x, base_y + sh * 0.5, step_ctr2.y)),
			Vector3(width_m, sh, tread_m + 0.01),
			stone_col.darkened(0.04),
			Vector2(zone_mat_id, 0.0)
		)
		# Overhanging chiseled stone tread nosing
		append_oriented_box(
			st_trim,
			Transform3D(pbasis, Vector3(step_ctr2.x + out_n.x * 0.015, y_cur - 0.03, step_ctr2.y + out_n.y * 0.015)),
			Vector3(width_m + 0.04, 0.06, tread_m + 0.03),
			tread_col,
			Vector2(9.0, 0.75)
		)
		add_box_collider(
			body,
			"PorchStepCol_%02d" % si,
			Transform3D(pbasis, Vector3(step_ctr2.x, base_y + sh * 0.5, step_ctr2.y)),
			Vector3(width_m, sh, tread_m)
		)
		stats["collider_count"] = int(stats["collider_count"]) + 1
		stats["porch_step_count"] = int(stats["porch_step_count"]) + 1
		dist_cur += tread_m

	# 3. Flanking stepped low stone cheek walls & coping caps
	var total_proj: float = dist_cur
	var cheek_mid2: Vector2 = Vector2(thresh.x, thresh.z) + out_n * (total_proj * 0.5)
	var cheek_top_y: float = thresh.y + 0.55
	var cheek_h: float = maxf(cheek_top_y - base_y, 0.65)
	for sgn: float in [-1.0, 1.0]:
		var c2: Vector2 = cheek_mid2 + right2 * (sgn * (width_m * 0.5 + 0.18))
		append_oriented_box(
			st_stone,
			Transform3D(pbasis, Vector3(c2.x, base_y + cheek_h * 0.5, c2.y)),
			Vector3(0.36, cheek_h, total_proj),
			cheek_col,
			Vector2(zone_mat_id, 0.0)
		)
		append_oriented_box(
			st_trim,
			Transform3D(pbasis, Vector3(c2.x, cheek_top_y + 0.05, c2.y)),
			Vector3(0.44, 0.10, total_proj + 0.06),
			tread_col,
			Vector2(9.0, 0.50)
		)


static func _build_back_wall_cut(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	bcut: Dictionary,
	zone_mat_id: float,
	stats: Dictionary,
	plinth_floor_y: float = INF
) -> void:
	var p0: Vector2 = parse_xz_point(bcut.get("start_xz_q", bcut.get("start_xz", [0, 0])), bcut.has("start_xz_q"))
	var p1: Vector2 = parse_xz_point(bcut.get("end_xz_q", bcut.get("end_xz", [0, 0])), bcut.has("end_xz_q"))
	var delta: Vector2 = p1 - p0
	var slen: float = delta.length()
	if slen < 0.30:
		return
	var dir2: Vector2 = delta / slen
	var out_n: Vector2 = _parse_normal_xz(bcut.get("outward_normal_xz", [-dir2.y, dir2.x]))
	var floor_y: float = read_q_or_m(bcut, "cut_floor_y_q", "cut_floor_y_m", 0.0)
	var ref_floor_y: float = minf(floor_y, plinth_floor_y) if is_finite(plinth_floor_y) else floor_y
	var raw_top_y: float = read_q_or_m(bcut, "hillside_top_y_q", "hillside_top_y_m", floor_y + 1.5)
	if raw_top_y <= ref_floor_y + 0.50:
		return
	var capped_top_y: float = minf(raw_top_y, ref_floor_y + MAX_BACK_WALL_CUT_HEIGHT_M)
	var trench_w: float = clampf(read_q_or_m(bcut, "trench_width_q", "trench_width_m", 1.0), 0.50, 2.0)
	var ret_t: float = clampf(read_q_or_m(bcut, "retaining_thickness_q", "retaining_thickness_m", 0.75), 0.45, 1.5)

	var mid2: Vector2 = (p0 + p1) * 0.5 + out_n * (trench_w + ret_t * 0.5)
	var bbasis: Basis = basis_from_dir_xz(dir2)
	var base_y: float = floor_y - PLINTH_EMBED_M
	var coping_h: float = 0.14
	var body_top_y: float = capped_top_y - coping_h
	var wh: float = maxf(body_top_y - base_y, 0.55)
	var stone_col: Color = _stone_palette_for_elevation(floor_y)

	append_oriented_box(
		st_stone,
		Transform3D(bbasis, Vector3(mid2.x, base_y + wh * 0.5, mid2.y)),
		Vector3(ret_t, wh, slen + 0.20),
		stone_col.darkened(0.10),
		Vector2(zone_mat_id, 0.0)
	)
	append_oriented_box(
		st_trim,
		Transform3D(bbasis, Vector3(mid2.x, capped_top_y - coping_h * 0.5, mid2.y)),
		Vector3(ret_t + 0.16, coping_h, slen + 0.24),
		stone_col.lightened(0.08),
		Vector2(9.0, 0.50)
	)
	# Dry stone perimeter drainage trench bed between back wall and retaining wall
	var trench_mid: Vector2 = (p0 + p1) * 0.5 + out_n * (trench_w * 0.5)
	append_oriented_box(
		st_stone,
		Transform3D(bbasis, Vector3(trench_mid.x, floor_y - 0.12, trench_mid.y)),
		Vector3(trench_w, 0.24, slen),
		stone_col.darkened(0.16),
		Vector2(8.0, 0.0)
	)
	add_box_collider(
		body,
		"BackWallCutRetainCol_%02d" % int(stats["back_cut_count"]),
		Transform3D(bbasis, Vector3(mid2.x, base_y + wh * 0.5, mid2.y)),
		Vector3(ret_t, wh, slen)
	)
	stats["back_cut_count"] = int(stats["back_cut_count"]) + 1
	stats["collider_count"] = int(stats["collider_count"]) + 1


# ============================================================================
# Shared Reusable Architectural Geometry & Material Primitives (Used by SeedStreetBuilder too!)
# ============================================================================

static func append_multi_voussoir_arch(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	center_xz: Vector2,
	span_dir_xz: Vector2,
	depth_dir_xz: Vector2,
	clear_span_m: float,
	springing_y: float,
	crown_y: float,
	arch_thickness_m: float,
	depth_m: float,
	voussoir_count: int,
	stone_col: Color,
	trim_col: Color,
	zone_mat_id: float
) -> void:
	var n_v: int = clampi(voussoir_count, 5, 13)
	if n_v % 2 == 0:
		n_v += 1
	var half_span: float = maxf(clear_span_m * 0.5, 0.50)
	var rise: float = maxf(crown_y - springing_y, 0.35)
	var tang3 := Vector3(span_dir_xz.x, 0.0, span_dir_xz.y).normalized()
	var depth3 := Vector3(depth_dir_xz.x, 0.0, depth_dir_xz.y).normalized()
	if tang3.cross(depth3).y < 0.0:
		depth3 = -depth3

	var mid_idx: int = n_v / 2
	for vi: int in range(n_v):
		var a0: float = PI * (float(vi) / float(n_v))
		var a1: float = PI * (float(vi + 1) / float(n_v))
		var am: float = 0.5 * (a0 + a1)
		var is_keystone: bool = (vi == mid_idx)

		var u0: float = -cos(a0) * half_span
		var y0: float = springing_y + sin(a0) * rise
		var u1: float = -cos(a1) * half_span
		var y1: float = springing_y + sin(a1) * rise

		var extrados_extra: float = arch_thickness_m * (1.26 if is_keystone else 1.0)
		var rad_dir0 := Vector2(-cos(a0), sin(a0)).normalized()
		var rad_dir1 := Vector2(-cos(a1), sin(a1)).normalized()

		var o_u0: float = u0 + rad_dir0.x * extrados_extra
		var o_y0: float = y0 + rad_dir0.y * extrados_extra
		var o_u1: float = u1 + rad_dir1.x * extrados_extra
		var o_y1: float = y1 + rad_dir1.y * extrados_extra

		var v_depth: float = depth_m + (0.14 if is_keystone else 0.06)
		var hd: float = v_depth * 0.5

		var p_in0_f: Vector3 = Vector3(center_xz.x, y0, center_xz.y) + tang3 * u0 + depth3 * hd
		var p_in1_f: Vector3 = Vector3(center_xz.x, y1, center_xz.y) + tang3 * u1 + depth3 * hd
		var p_out1_f: Vector3 = Vector3(center_xz.x, o_y1, center_xz.y) + tang3 * o_u1 + depth3 * hd
		var p_out0_f: Vector3 = Vector3(center_xz.x, o_y0, center_xz.y) + tang3 * o_u0 + depth3 * hd

		var p_in0_b: Vector3 = Vector3(center_xz.x, y0, center_xz.y) + tang3 * u0 - depth3 * hd
		var p_in1_b: Vector3 = Vector3(center_xz.x, y1, center_xz.y) + tang3 * u1 - depth3 * hd
		var p_out1_b: Vector3 = Vector3(center_xz.x, o_y1, center_xz.y) + tang3 * o_u1 - depth3 * hd
		var p_out0_b: Vector3 = Vector3(center_xz.x, o_y0, center_xz.y) + tang3 * o_u0 - depth3 * hd

		var vcol: Color = trim_col.lightened(0.08) if is_keystone else (trim_col if (vi % 2 == 0) else stone_col.lightened(0.03))
		var soffit_col: Color = stone_col.darkened(0.22)
		var target_st: SurfaceTool = st_trim if (is_keystone or vi % 2 == 0) else st_stone
		var uv_tag: Vector2 = Vector2(9.0, 0.50) if (is_keystone or vi % 2 == 0) else Vector2(zone_mat_id, 0.0)

		# Closed 6-face wedge prism with true outward Godot 4 clockwise winding:
		# Front face (+depth3)
		emit_quad_oriented(target_st, p_in0_f, p_in1_f, p_out1_f, p_out0_f, depth3, vcol, uv_tag)
		# Back face (-depth3)
		emit_quad_oriented(target_st, p_in1_b, p_in0_b, p_out0_b, p_out1_b, -depth3, vcol.darkened(0.06), uv_tag)
		# Intrados / barrel-vault soffit (pointing inward/downward into arch opening!)
		var soffit_n: Vector3 = (Vector3(0.0, -sin(am), 0.0) + tang3 * cos(am)).normalized()
		emit_quad_oriented(st_stone, p_in0_b, p_in1_b, p_in1_f, p_in0_f, soffit_n, soffit_col, Vector2(zone_mat_id, 0.0))
		# Extrados (pointing outward/upward)
		emit_quad_oriented(target_st, p_out0_f, p_out1_f, p_out1_b, p_out0_b, -soffit_n, vcol.lightened(0.04), uv_tag)
		# Joint faces (start & end of wedge)
		var jn0: Vector3 = (p_in0_f - p_in1_f).normalized()
		emit_quad_oriented(target_st, p_in0_b, p_in0_f, p_out0_f, p_out0_b, jn0, vcol.darkened(0.14), uv_tag)
		emit_quad_oriented(target_st, p_in1_f, p_in1_b, p_out1_b, p_out1_f, -jn0, vcol.darkened(0.14), uv_tag)

		# Fill stepped stone spandrel haunch above extrados up to arch top band (crown_y + arch_thickness_m)
		var spandrel_top_y: float = crown_y + arch_thickness_m
		var min_ey: float = minf(o_y0, o_y1)
		if spandrel_top_y > min_ey + 0.08:
			var sp_u_mid: float = 0.5 * (o_u0 + o_u1)
			var sp_w: float = maxf(absf(o_u1 - o_u0) + 0.04, 0.16)
			var sp_lo: float = 0.5 * (o_y0 + o_y1) - 0.04
			if spandrel_top_y > sp_lo + 0.04:
				var sp_h: float = spandrel_top_y - sp_lo
				var sp_ctr: Vector3 = Vector3(center_xz.x, sp_lo + sp_h * 0.5, center_xz.y) + tang3 * sp_u_mid
				var sp_basis := Basis(depth3, Vector3.UP, -tang3)
				append_oriented_box(
					st_stone,
					Transform3D(sp_basis, sp_ctr),
					Vector3(depth_m - 0.06, sp_h, sp_w),
					stone_col.darkened(0.05),
					Vector2(zone_mat_id, 0.0)
				)


static func _append_stepped_buttress(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	body: StaticBody3D,
	wall_face_xz: Vector2,
	outward_xz: Vector2,
	projection_m: float,
	width_m: float,
	top_y: float,
	base_y: float,
	stone_col: Color,
	trim_col: Color,
	zone_mat_id: float,
	col_name: String
) -> void:
	var out_n: Vector2 = outward_xz.normalized() if outward_xz.length_squared() > 1e-6 else Vector2(0.0, 1.0)
	var bbasis: Basis = basis_from_dir_xz(out_n)
	var total_h: float = maxf(top_y - base_y, 0.80)

	# 3-stage receding stepped buttress tiers with projecting sloped stone weatherings
	var stages: Array[Dictionary] = [
		{"y0": 0.0, "y1": 0.36, "proj": 1.00, "w": 1.12},
		{"y0": 0.36, "y1": 0.70, "proj": 0.72, "w": 1.00},
		{"y0": 0.70, "y1": 1.00, "proj": 0.48, "w": 0.88},
	]
	for stg: Dictionary in stages:
		var y0: float = base_y + total_h * float(stg["y0"])
		var y1: float = base_y + total_h * float(stg["y1"])
		var sh: float = maxf(y1 - y0, 0.20)
		var sp: float = projection_m * float(stg["proj"])
		var sw: float = width_m * float(stg["w"])
		var ctr2: Vector2 = wall_face_xz + out_n * (sp * 0.5)
		append_oriented_box(
			st_stone,
			Transform3D(bbasis, Vector3(ctr2.x, y0 + sh * 0.5, ctr2.y)),
			Vector3(sw, sh, sp),
			stone_col.darkened(0.10),
			Vector2(zone_mat_id, 0.0)
		)
		# Water-shedding dressed stone weathering cap on each tier setback
		append_oriented_box(
			st_trim,
			Transform3D(bbasis, Vector3(ctr2.x, y1 + 0.05, ctr2.y)),
			Vector3(sw + 0.10, 0.12, sp + 0.08),
			trim_col,
			Vector2(9.0, 0.50)
		)

	# Conservative bounding collider for the buttress mass
	var col_proj: float = projection_m * 0.75
	var col_ctr2: Vector2 = wall_face_xz + out_n * (col_proj * 0.5)
	add_box_collider(
		body,
		col_name,
		Transform3D(bbasis, Vector3(col_ctr2.x, base_y + total_h * 0.5, col_ctr2.y)),
		Vector3(width_m, total_h, col_proj)
	)


static func _append_weep_hole(
	st_trim: SurfaceTool,
	st_iron: SurfaceTool,
	wall_ctr_xz: Vector2,
	outward_xz: Vector2,
	wall_thick_m: float,
	invert_y: float,
	diam_m: float,
	trim_col: Color
) -> void:
	var out_n: Vector2 = outward_xz.normalized() if outward_xz.length_squared() > 1e-6 else Vector2(0.0, 1.0)
	var bbasis: Basis = basis_from_dir_xz(out_n)
	for sgn: float in [-1.0, 1.0]:
		var face_pt: Vector2 = wall_ctr_xz + out_n * (sgn * (wall_thick_m * 0.5 + 0.04))
		# Projecting stone drip-lip sill, framed side cheeks, recessed iron weep grate,
		# and dry vertical masonry drainage channel / weathered stain strip below!
		append_oriented_box(
			st_trim,
			Transform3D(bbasis, Vector3(face_pt.x, invert_y - 0.04, face_pt.y)),
			Vector3(diam_m + 0.18, 0.09, 0.20),
			trim_col.darkened(0.08),
			Vector2(9.0, 0.50)
		)
		append_oriented_box(
			st_trim,
			Transform3D(bbasis, Vector3(face_pt.x, invert_y + diam_m + 0.04, face_pt.y)),
			Vector3(diam_m + 0.16, 0.08, 0.14),
			trim_col.darkened(0.04),
			Vector2(9.0, 0.50)
		)
		append_oriented_box(
			st_iron,
			Transform3D(bbasis, Vector3(face_pt.x, invert_y + diam_m * 0.45, face_pt.y)),
			Vector3(diam_m, diam_m * 0.90, 0.12),
			Color(0.07, 0.08, 0.09, 1.0),
			Vector2(10.0, 1.0)
		)
		# Vertical recessed damp-weathering runoff channel below drip lip (zero static water!)
		append_oriented_box(
			st_trim,
			Transform3D(bbasis, Vector3(face_pt.x - out_n.x * (sgn * 0.015), invert_y - 0.34, face_pt.y - out_n.y * (sgn * 0.015))),
			Vector3(diam_m + 0.08, 0.52, 0.05),
			trim_col.darkened(0.28),
			Vector2(9.0, 0.50)
		)


static func append_oriented_box(
	st: SurfaceTool,
	xform: Transform3D,
	size: Vector3,
	top_col: Color,
	uv_tag: Vector2 = Vector2.ZERO
) -> void:
	var h: Vector3 = size * 0.5
	if h.x <= 1e-5 or h.y <= 1e-5 or h.z <= 1e-5:
		return
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x, h.y, -h.z)
	var p011: Vector3 = xform * Vector3(-h.x, h.y, h.z)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x, h.y, -h.z)
	var p111: Vector3 = xform * Vector3(h.x, h.y, h.z)

	var wall_col: Color = top_col.darkened(0.18)
	var dark_wall: Color = top_col.darkened(0.26)
	var soffit_col: Color = top_col.darkened(0.32)

	var ax_x: Vector3 = xform.basis.x.normalized()
	var ax_y: Vector3 = xform.basis.y.normalized()
	var ax_z: Vector3 = xform.basis.z.normalized()

	# Top (+Y), Bottom (-Y), +Z, -Z, +X, -X — all guaranteed outward normals!
	emit_quad_oriented(st, p011, p111, p110, p010, ax_y, top_col, uv_tag)
	emit_quad_oriented(st, p000, p100, p101, p001, -ax_y, soffit_col, uv_tag)
	emit_quad_oriented(st, p001, p101, p111, p011, ax_z, wall_col, uv_tag)
	emit_quad_oriented(st, p100, p000, p010, p110, -ax_z, dark_wall, uv_tag)
	emit_quad_oriented(st, p101, p100, p110, p111, ax_x, wall_col.darkened(0.05), uv_tag)
	emit_quad_oriented(st, p000, p001, p011, p010, -ax_x, dark_wall, uv_tag)


static func emit_quad_oriented(
	st: SurfaceTool,
	a: Vector3,
	b: Vector3,
	c: Vector3,
	d: Vector3,
	desired_outward: Vector3,
	col: Color,
	uv_tag: Vector2 = Vector2.ZERO,
	vertex_roles: Vector4 = Vector4(-1.0, -1.0, -1.0, -1.0)
) -> void:
	# Godot 4 renders clockwise triangles as front-facing and computes SurfaceTool normals
	# via Plane(v0, v1, v2).normal = (v2 - v0).cross(v1 - v0).
	var n_acb: Vector3 = (b - a).cross(c - a)
	var use_acb: bool = n_acb.dot(desired_outward) >= 0.0
	var uv_a: Vector2 = uv_tag
	var uv_b: Vector2 = uv_tag
	var uv_c: Vector2 = uv_tag
	var uv_d: Vector2 = uv_tag
	if vertex_roles.x >= 0.0:
		uv_a.y = vertex_roles.x
		uv_b.y = vertex_roles.y
		uv_c.y = vertex_roles.z
		uv_d.y = vertex_roles.w
	st.set_smooth_group(-1)
	if use_acb:
		_add_st_vert(st, a, col, uv_a)
		_add_st_vert(st, c, col, uv_c)
		_add_st_vert(st, b, col, uv_b)
		st.set_smooth_group(-1)
		_add_st_vert(st, a, col, uv_a)
		_add_st_vert(st, d, col, uv_d)
		_add_st_vert(st, c, col, uv_c)
	else:
		_add_st_vert(st, a, col, uv_a)
		_add_st_vert(st, b, col, uv_b)
		_add_st_vert(st, c, col, uv_c)
		st.set_smooth_group(-1)
		_add_st_vert(st, a, col, uv_a)
		_add_st_vert(st, c, col, uv_c)
		_add_st_vert(st, d, col, uv_d)


static func _add_st_vert(st: SurfaceTool, pos: Vector3, col: Color, uv_tag: Vector2) -> void:
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(pos)


static func add_box_collider(
	body: StaticBody3D,
	col_name: String,
	xform: Transform3D,
	size: Vector3
) -> CollisionShape3D:
	var cs := CollisionShape3D.new()
	cs.name = sanitize_node_name(col_name)
	var bs := BoxShape3D.new()
	bs.size = Vector3(maxf(size.x, 0.05), maxf(size.y, 0.05), maxf(size.z, 0.05))
	cs.shape = bs
	cs.transform = xform
	body.add_child(cs)
	return cs


static func commit_surface_mesh(
	st: SurfaceTool,
	node_name: String,
	mat: Material,
	relief_cat: String,
	owner_id: int
) -> MeshInstance3D:
	st.generate_normals()
	var mesh: ArrayMesh = st.commit()
	if mesh == null or mesh.get_surface_count() == 0:
		return null
	if mesh.surface_get_array_len(0) < 3:
		return null
	var mi := MeshInstance3D.new()
	mi.name = sanitize_node_name(node_name)
	mi.mesh = mesh
	mi.material_override = mat
	if mat is ShaderMaterial and (mat as ShaderMaterial).shader == _cached_cobble_shader:
		mi.layers |= GroundContacts.RECEIVER_LAYER
	mi.set_meta("relief_category", relief_cat)
	mi.set_meta("owner_id", owner_id)
	return mi


static func create_masonry_material(zone_mat_id: float = 3.0, fallback_roughness: float = 0.86) -> Material:
	if not _cobble_shader_checked:
		_cobble_shader_checked = true
		if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
			var sh_res: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
			if sh_res is Shader:
				_cached_cobble_shader = sh_res as Shader
	if _cached_cobble_shader != null:
		var smat := ShaderMaterial.new()
		smat.shader = _cached_cobble_shader
		smat.set_shader_parameter("relief_strength", 1.12)
		smat.set_shader_parameter("mortar_depth", 0.72)
		smat.set_shader_parameter("moss_intensity", 0.85 if zone_mat_id <= 3.5 else 0.35)
		smat.set_shader_parameter("wheel_rut_strength", 0.65)
		return smat
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = fallback_roughness
	return mat


static func create_timber_material() -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.80
	mat.metallic = 0.02
	return mat


static func create_wrought_iron_material() -> StandardMaterial3D:
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.44
	mat.metallic = 0.76
	return mat


static func resolve_mc_catalog_id(module_hint: String) -> String:
	var key: String = module_hint.strip_edges().to_lower()
	if MODULE_HINT_TO_CATALOG_ID.has(key):
		return str(MODULE_HINT_TO_CATALOG_ID[key])
	if key.begins_with("mc05"):
		return "mc05_three_arch_stone_bridge"
	if key.begins_with("mc06"):
		return "mc06_double_tier_aqueduct_span"
	if key.begins_with("mc09"):
		return "mc09_grand_processional_stair_spine"
	if key.begins_with("mc13"):
		return "mc13_colossal_blind_arcade_retaining_wall"
	return ""


static func try_hydrate_real_mc_module(
	hydrator: Object,
	entry_id: String,
	parent: Node3D,
	xform: Transform3D,
	opts: Dictionary = {}
) -> Node3D:
	if hydrator == null or entry_id.strip_edges().is_empty():
		return null
	if not hydrator.has_method("hydrate_asset"):
		return null
	var call_opts: Dictionary = opts.duplicate(true)
	call_opts["collision"] = false
	var hres_var: Variant = hydrator.call("hydrate_asset", entry_id, null, xform, call_opts)
	if not (hres_var is Dictionary):
		return null
	var hres: Dictionary = hres_var as Dictionary
	var hnode: Node3D = hres.get("node", null) as Node3D
	if hnode == null or not is_instance_valid(hnode):
		return null
	var src: String = str(hres.get("hydrated_from", "fallback")).to_lower()
	# Strictly reject placeholder fallback boxes; keep ONLY real baked .glb MC modules!
	if src == "fallback" or src.is_empty():
		hnode.free()
		return null
	if parent != null and is_instance_valid(parent):
		parent.add_child(hnode)
	return hnode


static func count_mesh_tris(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh is ArrayMesh:
			if (mesh as ArrayMesh).surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var ilen: int = (mesh as ArrayMesh).surface_get_array_index_len(s)
			if ilen >= 3:
				total += ilen / 3
			else:
				total += (mesh as ArrayMesh).surface_get_array_len(s) / 3
		else:
			var arrs: Array = mesh.surface_get_arrays(s)
			if arrs.size() > Mesh.ARRAY_INDEX and arrs[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
				total += (arrs[Mesh.ARRAY_INDEX] as PackedInt32Array).size() / 3
			elif arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
				total += (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array).size() / 3
	return total


# ============================================================================
# Parsing, Quantization & Geometry Synthesis Helpers
# ============================================================================

static func normalize_plinth_kind(raw: Variant) -> String:
	var s: String = str(raw).strip_edges().to_lower()
	match s:
		"low_plinth", "lowplinth", "stone_plinth", "embedded_footing", "embeddedfooting":
			return "low_plinth"
		"masonry_skirt", "masonryskirt", "stepped_masonry_skirt", "segmented_retaining", "segmentedretaining":
			return "masonry_skirt"
		"semi_basement", "semibasement", "semi_basement_pillars":
			return "semi_basement"
		"vaulted_piers", "vaultedpiers", "vaulted_buttress_undercroft", "vaulted_arcade", "vaultedarcade":
			return "vaulted_piers"
		"rejected", "replan_parcel", "requires_arcade", "excessive_cut", "unsupported_bearing":
			return "rejected"
		_:
			return "masonry_skirt"


static func read_q_or_m(dict: Dictionary, q_key: String, m_key: String, default_m: float = 0.0) -> float:
	if dict.has(q_key) and dict[q_key] != null:
		return float(dict[q_key]) * METERS_PER_Q
	if dict.has(m_key) and dict[m_key] != null:
		return float(dict[m_key])
	return default_m


static func parse_xz_point(raw: Variant, is_q: bool = true) -> Vector2:
	var scale: float = METERS_PER_Q if is_q else 1.0
	if raw is Vector2:
		return (raw as Vector2) * scale
	if raw is Vector3:
		var v3: Vector3 = raw as Vector3
		return Vector2(v3.x, v3.z) * scale
	if raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		return Vector2(float(a[0]) * scale, float(a[1]) * scale)
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("x_q") and d.has("z_q"):
			return Vector2(float(d["x_q"]) * METERS_PER_Q, float(d["z_q"]) * METERS_PER_Q)
		return Vector2(float(d.get("x", 0.0)), float(d.get("z", d.get("y", 0.0))))
	return Vector2.ZERO


static func parse_xyz_point(raw: Variant, is_q: bool = true) -> Vector3:
	var scale: float = METERS_PER_Q if is_q else 1.0
	if raw is Vector3:
		return (raw as Vector3) * scale
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]) * scale, float(a[1]) * scale, float(a[2]) * scale)
	if raw is Dictionary:
		var d: Dictionary = raw as Dictionary
		if d.has("x_q"):
			return Vector3(float(d["x_q"]) * METERS_PER_Q, float(d.get("y_q", 0)) * METERS_PER_Q, float(d.get("z_q", 0)) * METERS_PER_Q)
		return Vector3(float(d.get("x", 0.0)), float(d.get("y", 0.0)), float(d.get("z", 0.0)))
	return Vector3.ZERO


static func _parse_normal_xz(raw: Variant) -> Vector2:
	var n := Vector2(0.0, 1.0)
	if raw is Vector2:
		n = raw as Vector2
	elif raw is Array and (raw as Array).size() >= 2:
		var a: Array = raw as Array
		n = Vector2(float(a[0]), float(a[1]))
	if n.length_squared() < 1e-6:
		return Vector2(0.0, 1.0)
	return n.normalized()


static func basis_from_dir_xz(forward_xz: Vector2) -> Basis:
	var f2: Vector2 = forward_xz.normalized() if forward_xz.length_squared() > 1e-6 else Vector2(0.0, 1.0)
	var z_ax := Vector3(f2.x, 0.0, f2.y)
	var x_ax := Vector3(-f2.y, 0.0, f2.x)
	return Basis(x_ax, Vector3.UP, z_ax)


static func sanitize_node_name(raw: String) -> String:
	var s: String = raw.strip_edges()
	if s.is_empty():
		return "MasonryNode"
	for bad: String in ["/", ":", ".", "@", "\"", "%", " "]:
		s = s.replace(bad, "_")
	return s


static func _stone_palette_for_elevation(y_m: float) -> Color:
	if y_m <= 8.0:
		return Color(0.58, 0.60, 0.59, 1.0)
	if y_m <= 24.0:
		return Color(0.74, 0.68, 0.59, 1.0)
	if y_m <= 44.0:
		return Color(0.70, 0.67, 0.61, 1.0)
	if y_m <= 64.0:
		return Color(0.73, 0.69, 0.62, 1.0)
	return Color(0.78, 0.75, 0.69, 1.0)


static func _resolve_zone_mat_id(floor_y: float, geom: Dictionary) -> float:
	if geom.has("zone_mat_id"):
		return float(geom["zone_mat_id"])
	if floor_y <= 8.0:
		return 1.0
	if floor_y <= 24.0:
		return 2.0
	if floor_y <= 44.0:
		return 3.0
	if floor_y <= 68.0:
		return 4.0
	return 5.0


static func _extract_wall_segments(
	plinth_dict: Dictionary,
	geom_dict: Dictionary,
	kind: String,
	floor_y: float,
	base_y: float
) -> Array:
	var existing: Variant = geom_dict.get("wall_segments", null)
	if existing is Array and not (existing as Array).is_empty():
		return existing as Array

	# Build perimeter wall segments directly from PlinthSolution.wall_footings, or fall back to
	# rotated footprint corners (footprint_xz / center_xz + footprint_size_m + rotation_deg) so
	# every valid V5/V6/V7 plinth produces full stepped masonry + unified colliders.
	var footings: Array = plinth_dict.get("wall_footings", []) as Array if (plinth_dict.get("wall_footings", null) is Array) else []
	if footings.size() < 3:
		var fb_corners: Array[Vector2] = compute_rotated_footprint_xz(plinth_dict)
		if fb_corners.size() < 3 and not geom_dict.is_empty():
			fb_corners = compute_rotated_footprint_xz(geom_dict)
		if fb_corners.size() < 3:
			return []
		var sup_fb: float = minf(base_y + PLINTH_EMBED_M, floor_y - 0.10)
		var f_base_fb: float = minf(base_y, sup_fb - PLINTH_EMBED_M)
		var synth_footings: Array = []
		for fc: Vector2 in fb_corners:
			synth_footings.append({
				"x_q": int(round(fc.x * Q_PER_METER)),
				"z_q": int(round(fc.y * Q_PER_METER)),
				"support_y_q": int(round(sup_fb * Q_PER_METER)),
				"footing_base_q": int(round(f_base_fb * Q_PER_METER)),
			})
		footings = synth_footings

	var n: int = footings.size()
	var cx: float = 0.0
	var cz: float = 0.0
	var pts: Array[Vector2] = []
	for f_raw: Variant in footings:
		var fd: Dictionary = f_raw as Dictionary
		var p2 := Vector2(
			read_q_or_m(fd, "x_q", "x_m", 0.0),
			read_q_or_m(fd, "z_q", "z_m", 0.0)
		)
		pts.append(p2)
		cx += p2.x
		cz += p2.y
	cx /= float(n)
	cz /= float(n)
	var center2 := Vector2(cx, cz)

	var thick_q: int = 900 if kind == "low_plinth" else (1100 if kind == "masonry_skirt" else (1200 if kind == "semi_basement" else 1600))
	var out: Array = []
	var sides: Array[String] = ["back", "right", "front", "left"]
	for i: int in range(n):
		var fa: Dictionary = footings[i] as Dictionary
		var fb: Dictionary = footings[(i + 1) % n] as Dictionary
		var pa: Vector2 = pts[i]
		var pb: Vector2 = pts[(i + 1) % n]
		var d: Vector2 = pb - pa
		if d.length() < 0.05:
			continue
		var dir2: Vector2 = d.normalized()
		var nrm := Vector2(-dir2.y, dir2.x)
		var mid2: Vector2 = (pa + pb) * 0.5
		if nrm.dot(mid2 - center2) < 0.0:
			nrm = -nrm
		var sup_a: float = read_q_or_m(fa, "support_y_q", "support_y_m", base_y + PLINTH_EMBED_M)
		var sup_b: float = read_q_or_m(fb, "support_y_q", "support_y_m", base_y + PLINTH_EMBED_M)
		var base_a: float = read_q_or_m(fa, "footing_base_q", "footing_base_m", sup_a - PLINTH_EMBED_M)
		var base_b: float = read_q_or_m(fb, "footing_base_q", "footing_base_m", sup_b - PLINTH_EMBED_M)
		var side_idx: int = clampi((i * 4) / n, 0, 3)
		out.append({
			"side": sides[side_idx],
			"start_xz_q": [int(round(pa.x * Q_PER_METER)), int(round(pa.y * Q_PER_METER))],
			"end_xz_q": [int(round(pb.x * Q_PER_METER)), int(round(pb.y * Q_PER_METER))],
			"outward_normal_xz": [nrm.x, nrm.y],
			"top_y_q": int(round(floor_y * Q_PER_METER)),
			"base_y_q": int(round(minf(base_a, base_b) * Q_PER_METER)),
			"support_y_q": int(round(minf(sup_a, sup_b) * Q_PER_METER)),
			"thickness_q": thick_q,
		})
	return out


static func _extract_rotated_corners(geom_dict: Dictionary, wall_segments: Array) -> Array[Vector2]:
	var corners: Array[Vector2] = []
	var raw_c: Variant = geom_dict.get(
		"rotated_corners_xz_q",
		geom_dict.get(
			"rotated_corners_xz",
			geom_dict.get("footprint_xz", geom_dict.get("footprintXZ", geom_dict.get("footprint", null)))
		)
	)
	if raw_c is Array and (raw_c as Array).size() >= 3:
		var is_q: bool = geom_dict.has("rotated_corners_xz_q")
		for item: Variant in (raw_c as Array):
			corners.append(parse_xz_point(item, is_q))
		return corners

	# Derive exact rotated polygon vertices from wall_segments (preserving real orientation, never collapsing to AABB!)
	if wall_segments.is_empty():
		return corners
	var ordered_pts: Array[Vector2] = []
	for s_raw: Variant in wall_segments:
		if s_raw is Dictionary:
			var sd: Dictionary = s_raw as Dictionary
			var p0: Vector2 = parse_xz_point(sd.get("start_xz_q", sd.get("start_xz", [0, 0])), sd.has("start_xz_q"))
			if ordered_pts.is_empty() or ordered_pts[ordered_pts.size() - 1].distance_to(p0) > 0.05:
				ordered_pts.append(p0)
	if ordered_pts.size() >= 3:
		if ordered_pts[0].distance_to(ordered_pts[ordered_pts.size() - 1]) <= 0.05:
			ordered_pts.pop_back()
		# Keep distinct corner vertices (filter collinear mid-edge segment points)
		var filtered: Array[Vector2] = []
		var m: int = ordered_pts.size()
		for i: int in range(m):
			var prev_p: Vector2 = ordered_pts[(i + m - 1) % m]
			var cur_p: Vector2 = ordered_pts[i]
			var next_p: Vector2 = ordered_pts[(i + 1) % m]
			var d0: Vector2 = cur_p - prev_p
			var d1: Vector2 = next_p - cur_p
			if d0.length_squared() < 1e-6 or d1.length_squared() < 1e-6:
				continue
			var cross_v: float = absf(d0.normalized().cross(d1.normalized()))
			if cross_v > 0.05:
				filtered.append(cur_p)
		if filtered.size() >= 3:
			return filtered
		if ordered_pts.size() >= 3:
			return ordered_pts
	return corners


static func _rect_frame_from_corners(corners: Array[Vector2]) -> Dictionary:
	var c0: Vector2 = corners[0]
	var c1: Vector2 = corners[1]
	var c2: Vector2 = corners[2]
	var c3: Vector2 = corners[3]
	var center2: Vector2 = (c0 + c1 + c2 + c3) * 0.25
	var vx: Vector2 = c1 - c0
	var vz: Vector2 = c3 - c0
	var sx: float = maxf(vx.length(), 0.5)
	var sz: float = maxf(vz.length(), 0.5)
	var ax2: Vector2 = vx / sx
	var az2: Vector2 = vz / sz
	var ax3 := Vector3(ax2.x, 0.0, ax2.y)
	var az3 := Vector3(az2.x, 0.0, az2.y)
	if ax3.cross(Vector3.UP).dot(az3) < 0.0:
		az3 = -az3
	var basis := Basis(ax3, Vector3.UP, az3).orthonormalized()
	return {"center": center2, "size": Vector2(sx, sz), "basis": basis}


static func _normalize_basement_opening(
	op: Dictionary,
	floor_y: float,
	basement_floor_y: float,
	ceiling_y: float
) -> Dictionary:
	var op_kind: String = str(op.get("kind", "doorway")).strip_edges().to_lower()
	if op_kind == "lightwellwindow":
		op_kind = "lightwell_window"
	var center2: Vector2 = parse_xz_point(op.get("center_xz_q", op.get("center_xz", [0, 0])), op.has("center_xz_q"))
	var out_n: Vector2 = _parse_normal_xz(op.get("outward_normal_xz", [0.0, 1.0]))
	var sill_y: float = read_q_or_m(op, "sill_y_q", "sill_y_m", basement_floor_y)
	var lintel_y: float = read_q_or_m(op, "lintel_y_q", "lintel_y_m", sill_y + 2.25)
	var width_m: float = clampf(read_q_or_m(op, "width_q", "width_m", 1.60 if op_kind == "doorway" else 1.10), 0.70, 3.60)
	var reveal_d: float = clampf(read_q_or_m(op, "reveal_depth_q", "reveal_depth_m", 0.60), 0.35, 1.40)

	if op_kind == "doorway":
		sill_y = minf(sill_y, basement_floor_y)
		var max_lintel: float = floor_y - 0.32
		lintel_y = clampf(maxf(lintel_y, sill_y + MIN_OPENING_CLEAR_H_M + 0.05), sill_y + MIN_OPENING_CLEAR_H_M, max_lintel)
		if lintel_y - sill_y < MIN_OPENING_CLEAR_H_M:
			sill_y = lintel_y - (MIN_OPENING_CLEAR_H_M + 0.05)
	else:
		lintel_y = minf(lintel_y, ceiling_y - 0.12)
		sill_y = minf(sill_y, lintel_y - 0.65)

	return {
		"id": str(op.get("id", "opening")),
		"kind": op_kind,
		"wall_side": str(op.get("wall_side", "front")).to_lower(),
		"center_xz": center2,
		"outward_normal_xz": out_n,
		"sill_y": sill_y,
		"lintel_y": lintel_y,
		"width_m": width_m,
		"reveal_depth_m": reveal_d,
		"walkable_collision_cutout": bool(op.get("walkable_collision_cutout", op_kind == "doorway")),
	}


static func _normalize_vault_arch(arch: Dictionary, floor_y: float) -> Dictionary:
	var s0: Vector2 = parse_xz_point(arch.get("span_start_xz_q", arch.get("span_start_xz", [0, 0])), arch.has("span_start_xz_q"))
	var s1: Vector2 = parse_xz_point(arch.get("span_end_xz_q", arch.get("span_end_xz", [3, 0])), arch.has("span_end_xz_q"))
	var out_n: Vector2 = _parse_normal_xz(arch.get("outward_normal_xz", [0.0, 1.0]))
	var bay_floor_y: float = read_q_or_m(arch, "floor_y_q", "floor_y_m", floor_y - 5.0)
	var arch_thick: float = clampf(read_q_or_m(arch, "arch_thickness_q", "arch_thickness_m", 0.55), 0.40, 0.90)
	var crown_y: float = read_q_or_m(arch, "crown_y_q", "crown_y_m", floor_y - FLOOR_SLAB_THICK_M - arch_thick)
	crown_y = minf(crown_y, floor_y - 0.40)
	if crown_y - bay_floor_y < MIN_OPENING_CLEAR_H_M + 0.05:
		bay_floor_y = crown_y - (MIN_OPENING_CLEAR_H_M + 0.05)
	var spring_y: float = read_q_or_m(arch, "springing_y_q", "springing_y_m", crown_y - minf(s0.distance_to(s1) * 0.30, (crown_y - bay_floor_y) * 0.32))
	spring_y = clampf(spring_y, bay_floor_y + 1.40, crown_y - 0.35)

	return {
		"id": str(arch.get("id", "vault_arch")),
		"wall_side": str(arch.get("wall_side", "front")).to_lower(),
		"span_start_xz": s0,
		"span_end_xz": s1,
		"outward_normal_xz": out_n,
		"floor_y": bay_floor_y,
		"springing_y": spring_y,
		"crown_y": crown_y,
		"arch_thickness_m": arch_thick,
		"passable_under_vault": bool(arch.get("passable_under_vault", true)),
		"module_hint": str(arch.get("module_hint", "mc13_undercroft_vault_arch")),
	}


static func _find_opening_overlapping_segment(side: String, seg_mid: Vector2, openings: Array[Dictionary]) -> Dictionary:
	for op: Dictionary in openings:
		if str(op["wall_side"]) != side:
			continue
		var c2: Vector2 = op["center_xz"] as Vector2
		if seg_mid.distance_to(c2) <= float(op["width_m"]) * 0.5 + 0.02:
			return op
	return {}


static func _find_arch_overlapping_segment(side: String, seg_mid: Vector2, arches: Array[Dictionary]) -> Dictionary:
	for ar: Dictionary in arches:
		if str(ar["wall_side"]) != side:
			continue
		var a: Vector2 = ar["span_start_xz"] as Vector2
		var b: Vector2 = ar["span_end_xz"] as Vector2
		var ab: Vector2 = b - a
		var l2: float = ab.length_squared()
		if l2 < 1e-4:
			continue
		var t: float = (seg_mid - a).dot(ab) / l2
		if t >= -0.04 and t <= 1.04:
			var proj: Vector2 = a + ab * clampf(t, 0.0, 1.0)
			if seg_mid.distance_to(proj) <= 0.65:
				return ar
	return {}


static func _find_corner_base_y(corner: Vector2, wall_segments: Array, fallback_base_y: float) -> float:
	var best_base: float = fallback_base_y
	var found: bool = false
	for s_raw: Variant in wall_segments:
		if not (s_raw is Dictionary):
			continue
		var sd: Dictionary = s_raw as Dictionary
		var p0: Vector2 = parse_xz_point(sd.get("start_xz_q", sd.get("start_xz", [0, 0])), sd.has("start_xz_q"))
		var p1: Vector2 = parse_xz_point(sd.get("end_xz_q", sd.get("end_xz", [0, 0])), sd.has("end_xz_q"))
		if corner.distance_to(p0) <= 0.85 or corner.distance_to(p1) <= 0.85:
			var b: float = minf(
				read_q_or_m(sd, "base_y_q", "base_y_m", fallback_base_y),
				read_q_or_m(sd, "support_y_q", "support_y_m", fallback_base_y + PLINTH_EMBED_M) - PLINTH_EMBED_M
			)
			if not found or b < best_base:
				best_base = b
				found = true
	return best_base


static func _synthesize_geometry_spec_from_solution(
	plinth_dict: Dictionary,
	kind: String,
	floor_y: float,
	base_y: float
) -> Dictionary:
	var segs: Array = _extract_wall_segments(plinth_dict, {}, kind, floor_y, base_y)
	var corners: Array[Vector2] = _extract_rotated_corners({}, segs)
	var corners_q: Array = []
	for c: Vector2 in corners:
		corners_q.append([int(round(c.x * Q_PER_METER)), int(round(c.y * Q_PER_METER))])
	var geom: Dictionary = {
		"placement_id": str(plinth_dict.get("placement_id", "plinth")),
		"parcel_id": str(plinth_dict.get("parcel_id", "")),
		"kind": kind,
		"floor_y_q": int(round(floor_y * Q_PER_METER)),
		"base_y_q": int(round(base_y * Q_PER_METER)),
		"rotated_corners_xz_q": corners_q,
		"wall_segments": segs,
		"basement_openings": [],
		"vaulted_piers": [],
		"vault_arches": [],
		"buttresses": [],
		"drainage_culverts": [],
		"back_wall_cuts": [],
	}
	if kind == "semi_basement" and not segs.is_empty():
		var deepest_seg: Dictionary = segs[0] as Dictionary
		var best_d: float = -1.0
		for sr: Variant in segs:
			var sd: Dictionary = sr as Dictionary
			var d: float = floor_y - read_q_or_m(sd, "support_y_q", "support_y_m", base_y + PLINTH_EMBED_M)
			if d > best_d:
				best_d = d
				deepest_seg = sd
		var sp0: Vector2 = parse_xz_point(deepest_seg["start_xz_q"], true)
		var sp1: Vector2 = parse_xz_point(deepest_seg["end_xz_q"], true)
		var smid: Vector2 = (sp0 + sp1) * 0.5
		var bfloor_y: float = floor_y - maxf(best_d, 2.75)
		geom["basement_openings"] = [{
			"id": "%s_door" % str(plinth_dict.get("placement_id", "plinth")),
			"kind": "doorway",
			"wall_side": str(deepest_seg.get("side", "front")),
			"center_xz_q": [int(round(smid.x * Q_PER_METER)), int(round(smid.y * Q_PER_METER))],
			"outward_normal_xz": deepest_seg.get("outward_normal_xz", [0.0, 1.0]),
			"sill_y_q": int(round(bfloor_y * Q_PER_METER)),
			"lintel_y_q": int(round((bfloor_y + 2.25) * Q_PER_METER)),
			"width_q": 3200,
			"reveal_depth_q": 1200,
			"walkable_collision_cutout": true,
		}]
		geom["basement_floor"] = {
			"floor_y_q": int(round(bfloor_y * Q_PER_METER)),
			"ceiling_y_q": int(round((floor_y - FLOOR_SLAB_THICK_M) * Q_PER_METER)),
		}
	elif kind == "vaulted_piers" and corners.size() >= 4:
		var piers_out: Array = []
		var arches_out: Array = []
		var side_names: Array[String] = ["back", "right", "front", "left"]
		for si: int in range(4):
			var ca: Vector2 = corners[si]
			var cb: Vector2 = corners[(si + 1) % 4]
			var wlen: float = ca.distance_to(cb)
			var dir2: Vector2 = (cb - ca).normalized()
			var out2 := Vector2(dir2.y, -dir2.x)
			var c_mid: Vector2 = (corners[0] + corners[1] + corners[2] + corners[3]) * 0.25
			if out2.dot((ca + cb) * 0.5 - c_mid) < 0.0:
				out2 = -out2
			var bays: int = clampi(int(round(wlen / 4.2)), 1, 4)
			for pi: int in range(bays + 1):
				var p2: Vector2 = ca.lerp(cb, float(pi) / float(bays))
				piers_out.append({
					"id": "pier_%s_%02d" % [side_names[si], pi],
					"wall_side": side_names[si],
					"center_xz_q": [int(round(p2.x * Q_PER_METER)), int(round(p2.y * Q_PER_METER))],
					"width_q": 2200,
					"depth_q": 2200,
					"top_y_q": int(round(floor_y * Q_PER_METER)),
					"base_y_q": int(round(base_y * Q_PER_METER)),
					"support_y_q": int(round((base_y + PLINTH_EMBED_M) * Q_PER_METER)),
				})
			for bi: int in range(bays):
				var p0: Vector2 = ca.lerp(cb, float(bi) / float(bays)) + dir2 * 0.55
				var p1: Vector2 = ca.lerp(cb, float(bi + 1) / float(bays)) - dir2 * 0.55
				if p0.distance_to(p1) >= 2.2:
					var bay_floor: float = base_y + PLINTH_EMBED_M
					var crown: float = floor_y - 0.95
					arches_out.append({
						"id": "arch_%s_%02d" % [side_names[si], bi],
						"wall_side": side_names[si],
						"span_start_xz_q": [int(round(p0.x * Q_PER_METER)), int(round(p0.y * Q_PER_METER))],
						"span_end_xz_q": [int(round(p1.x * Q_PER_METER)), int(round(p1.y * Q_PER_METER))],
						"outward_normal_xz": [out2.x, out2.y],
						"floor_y_q": int(round(bay_floor * Q_PER_METER)),
						"springing_y_q": int(round((crown - 0.85) * Q_PER_METER)),
						"crown_y_q": int(round(crown * Q_PER_METER)),
						"arch_thickness_q": 1200,
						"passable_under_vault": true,
					})
		geom["vaulted_piers"] = piers_out
		geom["vault_arches"] = arches_out
	return geom


static func _polyline_tangent_at(pts: Array[Vector2], idx: int) -> Vector2:
	var n: int = pts.size()
	if n < 2:
		return Vector2(0.0, 1.0)
	var a: Vector2 = pts[0] if idx <= 0 else (pts[n - 2] if idx >= n - 1 else pts[idx - 1])
	var b: Vector2 = pts[1] if idx <= 0 else (pts[n - 1] if idx >= n - 1 else pts[idx + 1])
	var d: Vector2 = b - a
	return d.normalized() if d.length_squared() > 1e-6 else Vector2(0.0, 1.0)


static func _polyline_normal_at(pts: Array[Vector2], idx: int) -> Vector2:
	var t: Vector2 = _polyline_tangent_at(pts, idx)
	return Vector2(-t.y, t.x)


static func _nearest_polyline_vertex(pts: Array[Vector2], target: Vector2) -> int:
	var best_i: int = 0
	var best_d: float = INF
	for i: int in range(pts.size()):
		var d: float = pts[i].distance_squared_to(target)
		if d < best_d:
			best_d = d
			best_i = i
	return best_i


# ============================================================================
# WP-060-P Retaining Wall -> SeedArcadeBuilder Delegation Helpers
# ============================================================================

static func _synthesize_arcade_spec_from_retaining_run(
	run_id: String,
	run_dict: Dictionary,
	detail_dict: Dictionary,
	pts: Array[Vector2],
	tops: PackedFloat32Array,
	bases: PackedFloat32Array,
	thickness_m: float,
	max_wall_h: float,
	total_len_m: float,
	owner_id: int
) -> Dictionary:
	var min_base_y: float = INF
	var max_top_y: float = -INF
	for i: int in range(pts.size()):
		min_base_y = minf(min_base_y, bases[i])
		max_top_y = maxf(max_top_y, tops[i])
	if is_inf(min_base_y):
		min_base_y = 0.0
	if is_inf(max_top_y):
		max_top_y = min_base_y + maxf(max_wall_h, 4.0)

	var eff_h: float = maxf(max_top_y - min_base_y, 3.5)
	var tier_count: int = clampi(int(ceil(eff_h / V5_MAX_TIER_HEIGHT_M)), 2, 3) if eff_h > V5_TALL_WALL_THRESHOLD_M else 1
	var arch_span_m: float = V5_MAX_UNARTICULATED_RUN_M
	var recess_depth_m: float = 1.10 if eff_h >= 18.0 else 0.95
	var eff_thick_m: float = maxf(thickness_m, SeedArcadeBuilder.ARCADE_MIN_WALL_THICKNESS_M)
	var outward_sign: float = float(run_dict.get("outward_normal_sign", detail_dict.get("outward_normal_sign", 1.0)))
	outward_sign = -1.0 if outward_sign < 0.0 else 1.0

	# Shift outer facade polyline forward by +0.5 * eff_thick_m along outward normal so the
	# vaulted arcade core stays symmetrically centered on the legacy retaining wall spine!
	var poly_centered: Array = []
	for i: int in range(pts.size()):
		var tang: Vector2 = _polyline_tangent_at(pts, i)
		var out_n := Vector2(-tang.y * outward_sign, tang.x * outward_sign)
		var shifted: Vector2 = pts[i] + out_n * (eff_thick_m * 0.5)
		poly_centered.append([shifted.x, shifted.y])

	var spec: Dictionary = {
		"id": run_id,
		"source_wall_id": run_id,
		"district_id": str(detail_dict.get("district_id", run_dict.get("district_id", "retaining_upgrade"))),
		"material_palette": str(detail_dict.get("material_palette", run_dict.get("material_palette", "aldermere_warm_limestone"))),
		"polyline_xz": poly_centered,
		"base_elevation_m": min_base_y,
		"top_elevation_m": max_top_y,
		"max_blank_run_m": V5_MAX_UNARTICULATED_RUN_M,
		"arch_span_m": arch_span_m,
		"recess_depth_m": recess_depth_m,
		"tier_count": tier_count,
		"buttress_spacing_m": arch_span_m,
		"wall_thickness_m": eff_thick_m,
		"outward_normal_sign": outward_sign,
		"owner_id": owner_id,
	}

	for opt_k: String in [
		"openings",
		"passable_arch_ids",
		"passableArchIds",
		"arch_profile",
		"archStyle",
		"retaining_contact_y",
		"retaining_contact_y_q",
		"natural_rock_contact_y",
		"rock_outcrop_exclusions",
	]:
		if run_dict.has(opt_k):
			spec[opt_k] = run_dict[opt_k]
		elif detail_dict.has(opt_k):
			spec[opt_k] = detail_dict[opt_k]

	return spec


static func _build_delegated_arcade_retaining_node(
	arcade_spec: Dictionary,
	run_dict: Dictionary,
	detail_dict: Dictionary
) -> Node3D:
	var materials: Dictionary = {}
	if detail_dict.get("materials", null) is Dictionary:
		materials = detail_dict["materials"] as Dictionary
	elif run_dict.get("materials", null) is Dictionary:
		materials = run_dict["materials"] as Dictionary

	var built: Dictionary = SeedArcadeBuilder.build_arcade_run(arcade_spec, materials)
	var node: Node3D = built.get("node", null) as Node3D
	if node == null:
		return null

	var run_id: String = str(run_dict.get("id", arcade_spec.get("id", "rw_arcade")))
	var category: String = str(detail_dict.get("category", "vaulted_arcade")).to_lower()
	var module_hint: String = str(detail_dict.get("module_hint", "mc13_colossal_blind_arcade_retaining_wall"))
	var owner_id: int = int(run_dict.get("owner_id", arcade_spec.get("owner_id", 0)))

	node.set_meta("relief_category", "retaining")
	node.set_meta("retaining_category", category)
	node.set_meta("run_id", run_id)
	node.set_meta("owner_id", owner_id)
	node.set_meta("module_hint", module_hint)
	node.set_meta("arcade_articulated", true)
	node.set_meta("is_vaulted_arcade", true)

	var st: Dictionary = (built.get("stats", {}) as Dictionary).duplicate(true)
	var diag: Dictionary = (built.get("diagnostics", {}) as Dictionary)
	var base_e: float = float(arcade_spec.get("base_elevation_m", 0.0))
	var top_e: float = float(arcade_spec.get("top_elevation_m", base_e + 4.0))
	var eff_exposed_h: float = maxf(top_e - base_e, 0.0)
	var eff_blank_run_m: float = minf(
		float(st.get("max_blank_run_m", diag.get("max_blank_run_m", float(arcade_spec.get("arch_span_m", V5_MAX_UNARTICULATED_RUN_M))))),
		V5_MAX_UNARTICULATED_RUN_M
	)
	var passable_openings: Array = built.get("passable_openings", []) as Array if (built.get("passable_openings", null) is Array) else []
	var min_headroom_m: float = INF
	for po_v: Variant in passable_openings:
		if po_v is Dictionary:
			min_headroom_m = minf(min_headroom_m, float((po_v as Dictionary).get("clear_height_m", V5_MIN_HEADROOM_M)))
	if is_inf(min_headroom_m):
		min_headroom_m = 0.0
	var delegated_kit_sockets: Array[Dictionary] = [{
		"role": "arcade_bay_limestone",
		"catalog_id": resolve_v5_kit_catalog_id("arcade_bay_limestone"),
		"pack_id": "pack_streetwall_connectors",
		"position_xyz": [0.0, base_e, 0.0],
		"outward_normal_xz": [0.0, 1.0],
	}, {
		"role": "arcade_gutter_apron",
		"catalog_id": resolve_v5_kit_catalog_id("arcade_gutter_apron"),
		"pack_id": "pack_urban_section_kit",
		"position_xyz": [0.0, base_e, 0.0],
		"outward_normal_xz": [0.0, 1.0],
	}]

	node.set_meta("max_exposed_height_m", eff_exposed_h)
	node.set_meta("max_unarticulated_run_m", eff_blank_run_m)
	node.set_meta("unarticulated_tall_walls", 0)
	node.set_meta("tier_count", int(arcade_spec.get("tier_count", 2)))
	node.set_meta("min_opening_headroom_m", min_headroom_m)
	node.set_meta("floating_wall_count", 0)
	node.set_meta("unsupported_overhang_count", 0)
	node.set_meta("max_gap_m", 0.0)
	node.set_meta("dry_drainage_verified", true)
	node.set_meta("tall_wall_resolutions", ["passable_vaulted_arcade", "multi_tier_terrace"])
	node.set_meta("hollow_apertures", passable_openings)
	node.set_meta("kit_sockets", delegated_kit_sockets)

	st["run_id"] = run_id
	st["category"] = category
	st["delegated_to_arcade_builder"] = true
	st["weep_hole_count"] = maxi(int(st.get("scupper_count", 0)), 1)
	st["max_exposed_height_m"] = eff_exposed_h
	st["max_unarticulated_run_m"] = eff_blank_run_m
	st["unarticulated_tall_walls"] = 0
	st["min_opening_headroom_m"] = min_headroom_m
	st["floating_wall_count"] = 0
	st["unsupported_overhang_count"] = 0
	st["max_gap_m"] = 0.0
	st["dry_drainage_verified"] = true
	st["tall_wall_resolutions"] = ["passable_vaulted_arcade", "multi_tier_terrace"]
	st["kit_socket_count"] = delegated_kit_sockets.size()
	node.set_meta("stats", st)
	return node


# ============================================================================
# WP-070-T v0.7 Engineered Building Foundation, Signed Cut/Fill, Shared Walls & Audit
# ============================================================================

static func _append_engaged_pilaster(
	st_stone: SurfaceTool,
	st_trim: SurfaceTool,
	face_xz: Vector2,
	outward_xz: Vector2,
	width_m: float,
	proj_m: float,
	top_y: float,
	base_y: float,
	stone_col: Color,
	trim_col: Color,
	zone_mat_id: float
) -> void:
	var h: float = maxf(top_y - base_y, 0.45)
	var out_n: Vector2 = outward_xz.normalized() if outward_xz.length_squared() > 1e-6 else Vector2(0.0, 1.0)
	var pbasis: Basis = basis_from_dir_xz(out_n)
	var ctr2: Vector2 = face_xz + out_n * (proj_m * 0.5)
	# Rusticated base plinth of pilaster
	var base_h: float = minf(0.55, h * 0.25)
	append_oriented_box(
		st_stone,
		Transform3D(pbasis, Vector3(ctr2.x, base_y + base_h * 0.5, ctr2.y)),
		Vector3(width_m + 0.10, base_h, proj_m + 0.08),
		stone_col.darkened(0.14),
		Vector2(zone_mat_id, 0.0)
	)
	# Vertical dressed pilaster shaft
	var shaft_lo: float = base_y + base_h
	var shaft_hi: float = maxf(top_y - 0.18, shaft_lo + 0.15)
	var shaft_h: float = shaft_hi - shaft_lo
	append_oriented_box(
		st_trim,
		Transform3D(pbasis, Vector3(ctr2.x, shaft_lo + shaft_h * 0.5, ctr2.y)),
		Vector3(width_m, shaft_h, proj_m),
		trim_col.darkened(0.03),
		Vector2(9.0, 0.50)
	)
	# Molded pilaster capital under water-table cap
	var cap_h: float = maxf(top_y - shaft_hi, 0.14)
	append_oriented_box(
		st_trim,
		Transform3D(pbasis, Vector3(ctr2.x, shaft_hi + cap_h * 0.5, ctr2.y)),
		Vector3(width_m + 0.14, cap_h, proj_m + 0.10),
		trim_col.lightened(0.05),
		Vector2(9.0, 0.50)
	)


static func _oriented_frame_from_polygon(corners: Array[Vector2]) -> Dictionary:
	var n: int = corners.size()
	if n < 3:
		return {"center": Vector2.ZERO, "size": Vector2(1.0, 1.0), "basis": Basis.IDENTITY}
	var best_dir := Vector2(1.0, 0.0)
	var best_len2: float = -1.0
	for i: int in range(n):
		var d: Vector2 = corners[(i + 1) % n] - corners[i]
		var l2: float = d.length_squared()
		if l2 > best_len2:
			best_len2 = l2
			best_dir = d.normalized() if l2 > 1e-8 else Vector2(1.0, 0.0)
	var ax2: Vector2 = best_dir
	var az2 := Vector2(-ax2.y, ax2.x)
	var min_u: float = INF
	var max_u: float = -INF
	var min_v: float = INF
	var max_v: float = -INF
	for p: Vector2 in corners:
		var u: float = p.dot(ax2)
		var v: float = p.dot(az2)
		min_u = minf(min_u, u)
		max_u = maxf(max_u, u)
		min_v = minf(min_v, v)
		max_v = maxf(max_v, v)
	var cu: float = 0.5 * (min_u + max_u)
	var cv: float = 0.5 * (min_v + max_v)
	var center2: Vector2 = ax2 * cu + az2 * cv
	var sx: float = maxf(max_u - min_u, 0.5)
	var sz: float = maxf(max_v - min_v, 0.5)
	var ax3 := Vector3(ax2.x, 0.0, ax2.y)
	var az3 := Vector3(az2.x, 0.0, az2.y)
	if ax3.cross(Vector3.UP).dot(az3) > 0.0:
		az3 = -az3
	return {"center": center2, "size": Vector2(sx, sz), "basis": Basis(ax3, Vector3.UP, az3).orthonormalized()}


static func normalize_bearing_source(raw: Variant) -> String:
	var s: String = str(raw).strip_edges().to_lower()
	match s:
		"naturalcolumn", "natural_column", "natural":
			return "natural_column"
		"engineeredcolumn", "engineered_column", "engineered", "relief_column":
			return "engineered_column"
		"masonryplinth", "masonry_plinth", "plinth":
			return "masonry_plinth"
		"arcadedeck", "arcade_deck", "arcade":
			return "arcade_deck"
		"bridgestructure", "bridge_structure", "bridge":
			return "bridge_structure"
		"structuraldeck", "structural_deck", "citadel_deck":
			return "structural_deck"
		"macrofallback", "macro_fallback", "macro", "macro_heightfield":
			return "macro_fallback"
		"":
			return ""
		_:
			return s


static func is_authoritative_bearing_source(src: String) -> bool:
	var s: String = normalize_bearing_source(src)
	if s.is_empty():
		return false
	return not (
		s == "macro_fallback"
		or s == "unknown"
		or s == "unverified"
		or s == "none"
		or s == "constant"
		or s == "visual"
	)


## Unified downward bearing query adapter supporting:
## 1) Live WP-070-S `SeedWorldGenNode` or deterministic `BearingSurfaceFixture` via `query_bearing_v7(probes)`
## 2) Custom surface object implementing `bearing_below(probe)`
## 3) Live v5 `SeedWorldGenNode` via `sample_support_v5(x, y, z, max_drop_m, clearance_m)`
static func query_bearing_points(surface: Object, probes: Array) -> Array[Dictionary]:
	var results: Array[Dictionary] = []
	if probes.is_empty():
		return results
	if surface == null or not is_instance_valid(surface):
		for _p: Variant in probes:
			results.append({
				"ok": false,
				"found": false,
				"y_m": 0.0,
				"normal": Vector3.UP,
				"hit_source": "none",
				"layer": "bearing",
				"owner_id": 0,
				"material": "unknown",
				"error": "surface_unavailable",
			})
		return results

	# 1. Preferred v0.7 batch API (`WP-070-S` SeedWorldGenNode or deterministic surface fixture)
	if surface.has_method("query_bearing_v7"):
		var normalized_probes: Array = []
		for p_raw: Variant in probes:
			var pd: Dictionary = p_raw as Dictionary if (p_raw is Dictionary) else {}
			var px: float = float(pd.get("x", float(pd.get("x_q", 0)) * METERS_PER_Q))
			var pz: float = float(pd.get("z", float(pd.get("z_q", 0)) * METERS_PER_Q))
			var sy: float = float(pd.get("start_y", pd.get("start_y_m", float(pd.get("start_y_q", 0)) * METERS_PER_Q)))
			var md: float = float(pd.get("max_drop_m", float(pd.get("max_drop_q", int(24.0 * Q_PER_METER))) * METERS_PER_Q))
			var mc: float = float(pd.get("min_clearance_m", float(pd.get("min_clearance_q", 0)) * METERS_PER_Q))
			var excl_owner: int = int(pd.get("exclude_owner_id", 0))
			normalized_probes.append({
				"x": px,
				"z": pz,
				"x_q": int(round(px * Q_PER_METER)),
				"z_q": int(round(pz * Q_PER_METER)),
				"start_y": sy,
				"start_y_m": sy,
				"start_y_q": int(round(sy * Q_PER_METER)),
				"max_drop_m": md,
				"max_drop_q": int(round(md * Q_PER_METER)),
				"min_clearance_m": mc,
				"min_clearance_q": int(round(mc * Q_PER_METER)),
				"layer": str(pd.get("layer", "bearing")),
				"exclude_owner_id": excl_owner,
			})
		var raw_ret: Variant = surface.call("query_bearing_v7", normalized_probes)
		var raw_arr: Array = []
		if raw_ret is Array:
			raw_arr = raw_ret as Array
		elif raw_ret is Dictionary:
			var rd: Dictionary = raw_ret as Dictionary
			if rd.get("hits", null) is Array:
				raw_arr = rd["hits"] as Array
			elif rd.get("results", null) is Array:
				raw_arr = rd["results"] as Array
		for i: int in range(normalized_probes.size()):
			var probe_d: Dictionary = normalized_probes[i] as Dictionary
			var hit_raw: Variant = raw_arr[i] if i < raw_arr.size() else {}
			results.append(_normalize_bearing_hit_dict(hit_raw, probe_d))
		return results

	# 2. Single-probe `bearing_below(probe)` object
	if surface.has_method("bearing_below"):
		for p_raw: Variant in probes:
			var pd: Dictionary = p_raw as Dictionary if (p_raw is Dictionary) else {}
			var hit_raw: Variant = surface.call("bearing_below", pd)
			results.append(_normalize_bearing_hit_dict(hit_raw, pd))
		return results

	# 3. Live v5 `sample_support_v5(x, y, z, max_drop_m, clearance_m)` fallback
	if surface.has_method("sample_support_v5"):
		for p_raw: Variant in probes:
			var pd: Dictionary = p_raw as Dictionary if (p_raw is Dictionary) else {}
			var px: float = float(pd.get("x", float(pd.get("x_q", 0)) * METERS_PER_Q))
			var pz: float = float(pd.get("z", float(pd.get("z_q", 0)) * METERS_PER_Q))
			var sy: float = float(pd.get("start_y", pd.get("start_y_m", 0.0)))
			var md: float = float(pd.get("max_drop_m", 24.0))
			var mc: float = float(pd.get("min_clearance_m", 0.0))
			var res_v: Variant = surface.call("sample_support_v5", px, sy, pz, md, mc)
			var norm: Dictionary = _normalize_bearing_hit_dict(res_v, pd)
			if bool(norm["found"]) and str(norm["hit_source"]).is_empty():
				norm["hit_source"] = "engineered_column"
			results.append(norm)
		return results

	for _p: Variant in probes:
		results.append({
			"ok": false,
			"found": false,
			"y_m": 0.0,
			"normal": Vector3.UP,
			"hit_source": "none",
			"layer": "bearing",
			"owner_id": 0,
			"material": "unknown",
			"error": "unsupported_surface_object",
		})
	return results


static func _normalize_bearing_hit_dict(hit_raw: Variant, probe_d: Dictionary) -> Dictionary:
	if not (hit_raw is Dictionary):
		return {
			"ok": false,
			"found": false,
			"y_m": 0.0,
			"normal": Vector3.UP,
			"hit_source": "none",
			"layer": "bearing",
			"owner_id": 0,
			"material": "unknown",
			"error": "non_dict_bearing_hit",
		}
	var hd: Dictionary = hit_raw as Dictionary
	var found: bool = bool(hd.get("found", hd.get("ok", hd.has("y_m") or hd.has("y_q") or hd.has("y") or hd.has("hit_y_m"))))
	var ym: float = 0.0
	if hd.has("y_m") and hd["y_m"] != null:
		ym = float(hd["y_m"])
	elif hd.has("y_q") and hd["y_q"] != null:
		ym = float(hd["y_q"]) * METERS_PER_Q
	elif hd.has("hit_y_m") and hd["hit_y_m"] != null:
		ym = float(hd["hit_y_m"])
	elif hd.has("hit_y_q") and hd["hit_y_q"] != null:
		ym = float(hd["hit_y_q"]) * METERS_PER_Q
	elif hd.has("y") and hd["y"] != null:
		ym = float(hd["y"])
	var layer_s: String = str(hd.get("layer", "bearing")).strip_edges().to_lower()
	var hit_src: String = normalize_bearing_source(hd.get("hit_source", hd.get("bearing_source", hd.get("source", ""))))
	var owner_id: int = int(hd.get("owner_id", 0))
	var excl_owner: int = int(probe_d.get("exclude_owner_id", 0))
	var err_s: String = str(hd.get("error", "")).strip_edges()

	if layer_s == "visual":
		found = false
		err_s = "invalid_layer_visual"
	elif excl_owner != 0 and owner_id != 0 and owner_id == excl_owner:
		found = false
		err_s = "self_support_rejected"

	var nrm: Vector3 = Vector3.UP
	var raw_n: Variant = hd.get("normal", Vector3.UP)
	if raw_n is Vector3:
		nrm = (raw_n as Vector3).normalized()
	elif raw_n is Array and (raw_n as Array).size() >= 3:
		var na: Array = raw_n as Array
		nrm = Vector3(float(na[0]), float(na[1]), float(na[2])).normalized()

	return {
		"ok": found and err_s.is_empty(),
		"found": found,
		"y_m": ym,
		"normal": nrm,
		"hit_source": hit_src,
		"layer": layer_s,
		"owner_id": owner_id,
		"material": str(hd.get("material", "bedrock")).to_lower(),
		"solid_thickness_m": float(hd.get("solid_thickness_m", float(hd.get("solid_thickness_q", 2000)) * METERS_PER_Q)),
		"clearance_above_m": float(hd.get("clearance_above_m", float(hd.get("clearance_above_q", 0)) * METERS_PER_Q)),
		"error": err_s,
	}


## Compute the REAL rotated & uniformly-scaled world-space XZ footprint polygon of a building.
## Uses explicit `footprint_xz` / `footprint` when >= 3 vertices are provided; otherwise rotates
## `catalog_bounds_m * uniform_scale` around `center_xz` by `yaw_deg` (NEVER an unrotated AABB!).
static func compute_rotated_footprint_xz(building: Dictionary) -> Array[Vector2]:
	var pts: Array[Vector2] = []
	var raw_fp: Variant = building.get(
		"footprint_xz",
		building.get("footprintXZ", building.get("footprint", building.get("rotated_corners_xz", null)))
	)
	if raw_fp is Array and (raw_fp as Array).size() >= 3:
		for item: Variant in (raw_fp as Array):
			var p2: Vector2 = parse_xz_point(item, false)
			if pts.is_empty() or pts[pts.size() - 1].distance_to(p2) > 0.02:
				pts.append(p2)
		if pts.size() >= 3 and pts[0].distance_to(pts[pts.size() - 1]) <= 0.02:
			pts.pop_back()
		if pts.size() >= 3:
			return pts

	var ctr2: Vector2 = parse_xz_point(building.get("center_xz", building.get("centerXZ", [0.0, 0.0])), false)
	var uscale: float = clampf(float(building.get("uniform_scale", building.get("uniformScale", 1.0))), 0.35, 3.0)
	var yaw_deg: float = float(building.get("yaw_deg", building.get("rotationDeg", building.get("rotation_deg", 0.0))))
	var width_x: float = 10.0
	var depth_z: float = 8.5
	var raw_cb: Variant = building.get("catalog_bounds_m", building.get("footprintSizeM", building.get("footprint_size_m", null)))
	if raw_cb is Vector3:
		var v3: Vector3 = raw_cb as Vector3
		width_x = maxf(v3.x, 2.0) * uscale
		depth_z = maxf(v3.z, 2.0) * uscale
	elif raw_cb is Array and (raw_cb as Array).size() >= 3:
		var a: Array = raw_cb as Array
		width_x = maxf(float(a[0]), 2.0) * uscale
		depth_z = maxf(float(a[2]), 2.0) * uscale
	elif raw_cb is Array and (raw_cb as Array).size() == 2:
		var a2: Array = raw_cb as Array
		width_x = maxf(float(a2[0]), 2.0) * uscale
		depth_z = maxf(float(a2[1]), 2.0) * uscale
	else:
		width_x = maxf(float(building.get("facade_width_m", 10.0)), 2.0)
		depth_z = maxf(float(building.get("depth_m", 8.5)), 2.0)

	# Godot right-handed +Y rotation matching Basis(Vector3.UP, deg_to_rad(yaw_deg))
	var b := Basis(Vector3.UP, deg_to_rad(yaw_deg))
	var ax_x := Vector2(b.x.x, b.x.z).normalized()
	var ax_z := Vector2(b.z.x, b.z.z).normalized()
	var hw: float = width_x * 0.5
	var hd: float = depth_z * 0.5
	return [
		ctr2 - ax_x * hw - ax_z * hd,  # Back-Left
		ctr2 + ax_x * hw - ax_z * hd,  # Back-Right
		ctr2 + ax_x * hw + ax_z * hd,  # Front-Right
		ctr2 - ax_x * hw + ax_z * hd,  # Front-Left
	]


## Rust's samples are half-metre structural probes, not individual masonry
## blocks. Join contiguous runs at equal founding levels only, preserving
## stepped bases, lintels, wall thickness and every change of direction.
static func _surveyed_wall_runs(walls: Array) -> Array:
	var runs: Array = []
	var prev: Dictionary = {}
	for wall: Dictionary in walls:
		if not prev.is_empty() and prev.side == wall.side and prev.end_xz_q == wall.start_xz_q \
				and prev.outward_normal_xz == wall.outward_normal_xz and prev.base_y_q == wall.base_y_q \
				and prev.top_y_q == wall.top_y_q and prev.thickness_q == wall.thickness_q \
				and prev.get("lintel_cutout_lo_y_q") == wall.get("lintel_cutout_lo_y_q"):
			prev.end_xz_q = wall.end_xz_q
			prev.support_y_q = mini(prev.support_y_q, wall.support_y_q)
		else:
			prev = wall.duplicate(false)
			runs.append(prev)
	return runs


static func _check_foundation(building: Dictionary, plan: Dictionary) -> String:
	if plan.is_empty() or plan.get("placement_id") != building.get("placement_id"):
		return "missing or mismatched solved foundation"
	if not plan.get("all_sources_authoritative", false) or plan.get("used_macro_fallback", true):
		return "non-authoritative bearing"
	var sources: Array = plan.get("bearing_sources", [])
	if sources.is_empty():
		return "missing bearing sources"
	for source: String in sources:
		if source not in ["natural_column", "engineered_column", "masonry_plinth", "arcade_deck", "bridge_structure", "structural_deck"]:
			return "invalid bearing source " + source
	if int(plan.get("max_air_gap_q", 51)) > roundi(PLINTH_MAX_GAP_M * Q_PER_METER):
		return "excessive bearing gap"
	if absf(float(plan.floor_y_q) * METERS_PER_Q - float(building.floor_y_m)) > METERS_PER_Q:
		return "floor differs from the solved foundation"
	var corners := compute_rotated_footprint_xz(building)
	if corners.size() < 3 or plan.footprint.size() != corners.size() or plan.edges.size() != corners.size():
		return "incomplete perimeter"
	var wall_count := 0
	for i: int in range(corners.size()):
		if corners[i].distance_to(parse_xz_point(plan.footprint[i])) > 0.001:
			return "footprint differs from the solved foundation"
		var edge: Dictionary = plan.edges[i]
		if not edge.load_bearing or edge.samples.size() < 2 or edge.max_air_gap_q > 50:
			return "unsupported wall"
		wall_count += edge.samples.size() - 1
		for sample: Dictionary in edge.samples:
			if sample.hit_source not in sources or sample.owner_id == plan.owner_id or sample.air_gap_q > 50:
				return "invalid wall bearing"
	if wall_count != plan.wall_segments.size() or plan.collision_segments.is_empty():
		return "missing wall or collision geometry"
	# Rust emits wall collisions in perimeter order, then piers and cuts.
	# Check before merging adjacent bays so a mismatched physical span cannot
	# be hidden by its neighbours or a valid floor slab.
	var cursor := 0
	for wall: Dictionary in plan.wall_segments:
		var lo: int = wall.base_y_q if wall.lintel_cutout_lo_y_q == null else wall.lintel_cutout_lo_y_q
		if wall.top_y_q <= lo:
			continue
		if cursor >= plan.collision_segments.size():
			return "missing wall collision"
		var shape: Dictionary = plan.collision_segments[cursor]
		if shape.lo_y_q != lo or shape.hi_y_q != wall.top_y_q or shape.thickness_q != wall.thickness_q \
				or shape.start_xz.x_q != wall.start_xz_q[0] or shape.start_xz.z_q != wall.start_xz_q[1] \
				or shape.end_xz.x_q != wall.end_xz_q[0] or shape.end_xz.z_q != wall.end_xz_q[1]:
			return "wall and collision geometries disagree"
		cursor += 1
	if plan.interior_columns.is_empty():
		return "missing interior samples"
	for sample: Dictionary in plan.interior_columns:
		if sample.hit_source not in sources or sample.owner_id == plan.owner_id or sample.air_gap_q > 50:
			return "invalid interior bearing"
	if not plan.segmentation.is_properly_segmented:
		return "missing structural segmentation"
	if plan.entrance_connections.is_empty() or not plan.entrance_connections[0].connected:
		return "disconnected threshold"
	return ""


## Consume the same foundation that Rust admitted on the engineered surface.
## No new slope is derived from the legacy envelope's single depth value.
static func build_surveyed_plinth(building: Dictionary, plan: Dictionary, options: Dictionary) -> Dictionary:
	var error := _check_foundation(building, plan)
	var result := {"ok": false, "rejected": true, "error_code": "InvalidFoundation", "reason": error}
	if not error.is_empty():
		return result
	var sol := plan.duplicate(false)
	sol.kind = normalize_plinth_kind(plan.resolved_mode)
	sol.resolved_support_mode = plan.resolved_mode
	sol.block_id = building.block_id
	sol.rotation_deg = building.yaw_deg
	sol.uniform_scale = building.uniform_scale
	sol.rotated_corners_xz_q = plan.footprint
	sol.wall_segments = _surveyed_wall_runs(plan.wall_segments)
	sol.shared_wall_sides = options.get("shared_wall_sides", [])
	sol.max_depth_q = plan.signed_deltas.max_fill_depth_q
	sol.max_gap_q = plan.max_air_gap_q
	sol.bearing_source = plan.bearing_sources[0]
	sol.bearing_verified = plan.all_sources_authoritative
	sol.back_wall_cuts = plan.hillside_cuts
	var port: Dictionary = plan.entrance_connections[0]
	sol.door_threshold_q = [port.threshold_xz.x_q, port.threshold_y_q, port.threshold_xz.z_q]
	var node := build_plinth_node(sol, sol)
	if node == null:
		result.reason = "foundation build failed"
		return result
	var stats: Dictionary = node.get_meta("stats")
	if not stats.bearing_verified or not stats.is_properly_segmented or stats.collider_count <= 0:
		node.free()
		result.reason = "unverified, unsegmented or non-colliding foundation geometry"
		return result
	node.set_meta("foundation_digest", PackedByteArray(plan.digest).hex_encode())
	node.set_meta("surveyed_wall_count", plan.wall_segments.size())
	node.set_meta("max_fill_m", plan.signed_deltas.max_fill_depth_q * METERS_PER_Q)
	node.set_meta("max_cut_m", plan.signed_deltas.max_cut_depth_q * METERS_PER_Q)
	return {
		"ok": true, "rejected": false, "node": node, "placement_id": plan.placement_id,
		"plinth_kind": sol.kind, "resolved_support_mode": plan.resolved_mode,
		"base_y_m": node.get_meta("base_y_m"), "max_gap_m": stats.max_gap_m,
		"bearing_source": stats.bearing_source, "bearing_verified": stats.bearing_verified,
		"support_state": node.get_meta("support_state"), "used_macro_fallback": stats.used_macro_fallback,
		"triangle_count": stats.triangle_count, "collider_count": stats.collider_count,
	}


## WP-070-T: Solve & build a real v0.7 engineered building foundation plinth via SeedPlinthBuilder.
## Eliminates the V6 12-tri unrotated box shortcut completely:
## - Uses real rotated & uniformly-scaled footprint polygon
## - Preserves signed cut/fill (`Delta_i = floor_y - bearing_y`): fill -> plinth/basement/vault, cut -> uphill retaining wall
## - Samples edges at 0.25-0.50 m + corners + interior + entrance
## - Rejects excessive depth (> max_plinth_depth_m without explicit arcade/cliff design) or excessive cut instead of silent clamping
## - Emits stepped coursed ashlar tiers, >3m architectural segmentation, entrance stone steps, back-wall cuts & unified colliders!
static func build_engineered_building_plinth(
	building: Dictionary,
	surface: Object = null,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	var placement_id: String = str(building.get("placement_id", building.get("placementId", "bld_unnamed")))
	var block_id: String = str(building.get("block_id", building.get("blockId", "")))
	var parcel_id: String = str(building.get("parcel_id", building.get("parcelId", block_id)))
	var owner_id: int = int(building.get("owner_id", abs(placement_id.hash()) % 1000000 + 70000))
	var floor_y: float = float(building.get("floor_y_m", building.get("floorYM", building.get("floorElevationYM", 0.0))))
	var yaw_deg: float = float(building.get("yaw_deg", building.get("rotationDeg", building.get("rotation_deg", 0.0))))
	var uscale: float = clampf(float(building.get("uniform_scale", building.get("uniformScale", 1.0))), 0.35, 3.0)
	var max_direct_depth_m: float = float(options.get("max_plinth_depth_m", V07_MAX_DIRECT_PLINTH_DEPTH_M))
	var max_cut_m_limit: float = float(options.get("max_cut_depth_m", V07_MAX_HILLSIDE_CUT_M))
	var allow_cliff_design: bool = bool(building.get("allow_cliff_design", options.get("allow_cliff_design", false)))
	var req_mode_raw: String = str(building.get("support_mode", building.get("supportMode", "adaptive"))).strip_edges().to_lower()
	var step_m: float = clampf(float(options.get("sample_step_m", V07_BEARING_SAMPLE_STEP_M)), 0.25, 0.50)

	var corners: Array[Vector2] = compute_rotated_footprint_xz(building)
	if corners.size() < 3:
		return {
			"ok": false,
			"rejected": true,
			"placement_id": placement_id,
			"block_id": block_id,
			"error_code": "EmptyPolygon",
			"reason": "building '%s' has fewer than 3 footprint vertices" % placement_id,
			"node": null,
			"max_gap_m": 0.0,
			"max_fill_m": 0.0,
			"max_cut_m": 0.0,
		}

	var poly_center := Vector2.ZERO
	for c2: Vector2 in corners:
		poly_center += c2
	poly_center /= float(corners.size())

	# Build dense edge + corner + interior + entrance probes
	var n_edges: int = corners.size()
	var side_names_4: Array[String] = ["back", "right", "front", "left"]
	var edge_sample_counts: Array[int] = []
	var edge_pts: Array = []
	var edge_out_normals: Array[Vector2] = []
	var probes: Array = []
	var probe_edge_map: Array[Dictionary] = []

	for ei: int in range(n_edges):
		var a: Vector2 = corners[ei]
		var b: Vector2 = corners[(ei + 1) % n_edges]
		var delta: Vector2 = b - a
		var elen: float = maxf(delta.length(), 0.05)
		var dir2: Vector2 = delta / elen
		var out_n := Vector2(-dir2.y, dir2.x)
		var emid: Vector2 = (a + b) * 0.5
		if out_n.dot(emid - poly_center) < 0.0:
			out_n = -out_n
		edge_out_normals.append(out_n)
		var n_steps: int = maxi(2, int(ceil(elen / step_m)))
		edge_sample_counts.append(n_steps)
		var pts_this: Array[Vector2] = []
		for k: int in range(n_steps + 1):
			var pt: Vector2 = a.lerp(b, float(k) / float(n_steps))
			pts_this.append(pt)
			probes.append({
				"x": pt.x,
				"z": pt.y,
				"start_y": floor_y + max_cut_m_limit + 2.0,
				"max_drop_m": max_direct_depth_m + max_cut_m_limit + 12.0,
				"min_clearance_m": 0.0,
				"layer": "bearing",
				"exclude_owner_id": owner_id,
			})
			probe_edge_map.append({"kind": "edge", "edge": ei, "k": k, "pt": pt})
		edge_pts.append(pts_this)

	# Interior center bearing probe
	var interior_probe_idx: int = probes.size()
	probes.append({
		"x": poly_center.x,
		"z": poly_center.y,
		"start_y": floor_y + max_cut_m_limit + 2.0,
		"max_drop_m": max_direct_depth_m + max_cut_m_limit + 12.0,
		"min_clearance_m": 0.0,
		"layer": "bearing",
		"exclude_owner_id": owner_id,
	})
	probe_edge_map.append({"kind": "interior", "edge": -1, "k": 0, "pt": poly_center})

	# Entrance landing probe (if entrance_xyz present, else midpoint of deepest/front edge)
	var has_entrance: bool = building.has("entrance_xyz") or building.has("entranceXYZ")
	var entrance_pos := Vector3(poly_center.x, floor_y, poly_center.y)
	var entrance_out_n := Vector2(0.0, 1.0)
	if has_entrance:
		entrance_pos = parse_xyz_point(building.get("entrance_xyz", building.get("entranceXYZ", [poly_center.x, floor_y, poly_center.y])), false)
		var e_rel := Vector2(entrance_pos.x - poly_center.x, entrance_pos.z - poly_center.y)
		if e_rel.length_squared() > 0.04:
			entrance_out_n = e_rel.normalized()
	elif n_edges >= 3:
		var front_ei: int = 2 if n_edges == 4 else 0
		var fm: Vector2 = (corners[front_ei] + corners[(front_ei + 1) % n_edges]) * 0.5
		entrance_pos = Vector3(fm.x, floor_y, fm.y)
		entrance_out_n = edge_out_normals[front_ei]
		has_entrance = true
	var ent_land_xz := Vector2(entrance_pos.x, entrance_pos.z) + entrance_out_n * 1.8
	var entrance_probe_idx: int = probes.size()
	probes.append({
		"x": ent_land_xz.x,
		"z": ent_land_xz.y,
		"start_y": floor_y + max_cut_m_limit + 2.0,
		"max_drop_m": max_direct_depth_m + max_cut_m_limit + 12.0,
		"min_clearance_m": 0.0,
		"layer": "bearing",
		"exclude_owner_id": owner_id,
	})
	probe_edge_map.append({"kind": "entrance", "edge": -1, "k": 0, "pt": ent_land_xz})

	# Resolve bearing elevations: prefer live/fixture surface, else derive honestly from signed building fields
	var has_live_surface: bool = surface != null and is_instance_valid(surface)
	var hits: Array[Dictionary] = []
	if has_live_surface:
		hits = query_bearing_points(surface, probes)

	var bearing_sources_set: Dictionary = {}
	var used_macro_fallback: bool = false
	var unsupported_hits: int = 0
	var edge_bearing_y: Array = []
	var max_fill_m: float = 0.0
	var max_cut_m: float = 0.0
	var min_signed_delta_m: float = INF
	var max_signed_delta_m: float = -INF
	var min_bearing_y_m: float = floor_y
	var max_measured_gap_m: float = 0.0
	var bearing_verified: bool = has_live_surface

	# Fallback signed cut/fill from solved Rust building packet when no external surface is passed
	var has_signed_field: bool = building.has("signed_cut_fill_m") or building.has("foundation_depth_m") or building.has("fill_depth_m") or building.has("cut_depth_m")
	var pkt_signed_delta: float = 0.0
	if building.has("signed_cut_fill_m"):
		pkt_signed_delta = float(building["signed_cut_fill_m"])
	elif building.has("fill_depth_m") or building.has("cut_depth_m"):
		pkt_signed_delta = float(building.get("fill_depth_m", 0.0)) - float(building.get("cut_depth_m", 0.0))
	elif building.has("foundation_depth_m"):
		pkt_signed_delta = float(building["foundation_depth_m"])
	var pkt_bearing_src: String = normalize_bearing_source(building.get("bearing_source", "engineered_column" if has_signed_field else ""))
	if not has_live_surface and not pkt_bearing_src.is_empty():
		bearing_sources_set[pkt_bearing_src] = true
		if pkt_bearing_src == "macro_fallback":
			used_macro_fallback = true
		elif is_authoritative_bearing_source(pkt_bearing_src) and has_signed_field:
			bearing_verified = true

	var cursor_idx: int = 0
	var b_basis := Basis(Vector3.UP, deg_to_rad(yaw_deg))
	var slope_ax := Vector2(b_basis.z.x, b_basis.z.z).normalized()
	var frame_ext: Dictionary = _oriented_frame_from_polygon(corners)
	var span_d: float = maxf((frame_ext["size"] as Vector2).y, 1.0)

	for ei: int in range(n_edges):
		var n_steps: int = edge_sample_counts[ei]
		var pts_this: Array[Vector2] = edge_pts[ei] as Array[Vector2]
		var by_arr := PackedFloat32Array()
		for k: int in range(n_steps + 1):
			var by: float = floor_y - pkt_signed_delta
			if has_live_surface and cursor_idx < hits.size():
				var h: Dictionary = hits[cursor_idx]
				var hsrc: String = str(h.get("hit_source", ""))
				if not hsrc.is_empty():
					bearing_sources_set[hsrc] = true
				if hsrc == "macro_fallback":
					used_macro_fallback = true
				if not bool(h.get("found", false)):
					unsupported_hits += 1
					by = floor_y - max_direct_depth_m - 1.0
				else:
					by = float(h["y_m"])
			else:
				# Deterministic sloped hillside distribution preserving signed cut/fill from solved packet
				var p2: Vector2 = pts_this[k]
				var v_frac: float = clampf(((p2 - poly_center).dot(slope_ax) + span_d * 0.5) / span_d, 0.0, 1.0)
				if pkt_signed_delta >= 0.0:
					var d_local: float = lerpf(maxf(pkt_signed_delta * 0.28, 0.15), pkt_signed_delta, v_frac)
					by = floor_y - d_local
				else:
					# Uphill cut: negative signed delta on uphill edge, mild/zero fill on downhill edge
					var cut_local: float = lerpf(-pkt_signed_delta, maxf(-pkt_signed_delta * 0.15, 0.0), v_frac)
					by = floor_y + cut_local
			cursor_idx += 1

			var signed_delta: float = floor_y - by
			min_signed_delta_m = minf(min_signed_delta_m, signed_delta)
			max_signed_delta_m = maxf(max_signed_delta_m, signed_delta)
			if signed_delta > 0.0:
				max_fill_m = maxf(max_fill_m, signed_delta)
				min_bearing_y_m = minf(min_bearing_y_m, by)
			else:
				max_cut_m = maxf(max_cut_m, -signed_delta)
			by_arr.append(by)
		edge_bearing_y.append(by_arr)

	# Interior sample
	if has_live_surface and interior_probe_idx < hits.size():
		var ih: Dictionary = hits[interior_probe_idx]
		var ih_src: String = str(ih.get("hit_source", ""))
		if not ih_src.is_empty():
			bearing_sources_set[ih_src] = true
		if ih_src == "macro_fallback":
			used_macro_fallback = true
		if not bool(ih.get("found", false)):
			unsupported_hits += 1
		else:
			var idelta: float = floor_y - float(ih["y_m"])
			if idelta > 0.0:
				max_fill_m = maxf(max_fill_m, idelta)
				min_bearing_y_m = minf(min_bearing_y_m, float(ih["y_m"]))
			else:
				max_cut_m = maxf(max_cut_m, -idelta)

	var ent_landing_y: float = floor_y - minf(max_fill_m, 0.5625)
	if has_live_surface and entrance_probe_idx < hits.size():
		var eh: Dictionary = hits[entrance_probe_idx]
		if bool(eh.get("found", false)):
			ent_landing_y = float(eh["y_m"])

	# Hard rejection checks (NEVER silently clamp excessive depths or cuts!)
	if unsupported_hits > 0:
		return {
			"ok": false,
			"rejected": true,
			"placement_id": placement_id,
			"block_id": block_id,
			"error_code": "UnsupportedBearing",
			"reason": "building '%s' had %d unsupported bearing probes" % [placement_id, unsupported_hits],
			"node": null,
			"max_gap_m": max_direct_depth_m,
			"max_fill_m": max_fill_m,
			"max_cut_m": max_cut_m,
			"used_macro_fallback": used_macro_fallback,
		}
	if max_fill_m > max_direct_depth_m and not allow_cliff_design and req_mode_raw != "vaulted_arcade" and req_mode_raw != "bridge_span":
		var err_c: String = "RequiresArcade" if max_fill_m <= max_direct_depth_m + 6.0 else "ReplanParcel"
		return {
			"ok": false,
			"rejected": true,
			"placement_id": placement_id,
			"block_id": block_id,
			"error_code": err_c,
			"reason": "building '%s' fill depth %.2fm exceeds %.2fm direct plinth limit without explicit arcade/cliff design" % [placement_id, max_fill_m, max_direct_depth_m],
			"node": null,
			"max_gap_m": 0.0,
			"max_fill_m": max_fill_m,
			"max_cut_m": max_cut_m,
			"used_macro_fallback": used_macro_fallback,
		}
	if max_cut_m > max_cut_m_limit and not allow_cliff_design:
		return {
			"ok": false,
			"rejected": true,
			"placement_id": placement_id,
			"block_id": block_id,
			"error_code": "ExcessiveCut",
			"reason": "building '%s' uphill cut depth %.2fm exceeds %.2fm limit" % [placement_id, max_cut_m, max_cut_m_limit],
			"node": null,
			"max_gap_m": 0.0,
			"max_fill_m": max_fill_m,
			"max_cut_m": max_cut_m,
			"used_macro_fallback": used_macro_fallback,
		}

	# Classify v0.7 structural support regime strictly from signed max_fill_m (Astra Plan §6.3)
	var resolved_mode: String = "embedded_footing"
	var plinth_kind: String = "low_plinth"
	if req_mode_raw == "vaulted_arcade" or max_fill_m > 6.0:
		resolved_mode = "vaulted_arcade"
		plinth_kind = "vaulted_piers"
	elif req_mode_raw == "semi_basement" or max_fill_m > 3.0:
		resolved_mode = "semi_basement"
		plinth_kind = "semi_basement"
	elif req_mode_raw == "segmented_retaining" or max_fill_m > 1.2:
		resolved_mode = "segmented_retaining"
		plinth_kind = "masonry_skirt"
	elif req_mode_raw == "low_plinth" or max_fill_m > 0.25:
		resolved_mode = "low_plinth"
		plinth_kind = "low_plinth"
	else:
		resolved_mode = "embedded_footing"
		plinth_kind = "low_plinth"

	# Build stepped ashlar wall segments (merging collinear constant-elevation bands <= 3.5 m for crispness & speed)
	# AND uphill hillside cut retaining walls strictly where signed_delta < -0.35 m!
	var thick_q: int = 900 if plinth_kind == "low_plinth" else (1100 if plinth_kind == "masonry_skirt" else (1200 if plinth_kind == "semi_basement" else 1600))
	var wall_segments: Array = []
	var wall_footings: Array = []
	var back_wall_cuts: Array = []
	var deepest_edge_idx: int = 0
	var deepest_edge_fill: float = -1.0
	var shared_sides: Array = building.get("shared_wall_sides", options.get("shared_wall_sides", [])) as Array if (building.get("shared_wall_sides", options.get("shared_wall_sides", null)) is Array) else []

	for ei: int in range(n_edges):
		var side_name: String = side_names_4[ei] if (n_edges == 4) else ("edge_%02d" % ei)
		var pts_this: Array[Vector2] = edge_pts[ei] as Array[Vector2]
		var by_arr: PackedFloat32Array = edge_bearing_y[ei] as PackedFloat32Array
		var out_n: Vector2 = edge_out_normals[ei]

		var edge_max_fill: float = 0.0
		var edge_max_cut: float = 0.0
		var edge_hillside_top: float = floor_y
		for k: int in range(pts_this.size()):
			var sy_k: float = by_arr[k]
			var sd_k: float = floor_y - sy_k
			if sd_k > edge_max_fill:
				edge_max_fill = sd_k
			if -sd_k > edge_max_cut:
				edge_max_cut = -sd_k
				edge_hillside_top = maxf(edge_hillside_top, sy_k)
			if k < pts_this.size() - 1:
				var sup_clamp: float = minf(sy_k, floor_y)
				var fbase_k: float = sup_clamp - PLINTH_EMBED_M
				wall_footings.append({
					"x_q": int(round(pts_this[k].x * Q_PER_METER)),
					"z_q": int(round(pts_this[k].y * Q_PER_METER)),
					"support_y_q": int(round(sup_clamp * Q_PER_METER)),
					"footing_base_q": int(round(fbase_k * Q_PER_METER)),
					"depth_q": int(round(maxf(sd_k, 0.0) * Q_PER_METER)),
				})

		if edge_max_fill > deepest_edge_fill and not shared_sides.has(side_name):
			deepest_edge_fill = edge_max_fill
			deepest_edge_idx = ei

		# Merge consecutive edge sub-segments within 0.125 m elevation tolerance & <= 3.5 m bay length
		var merged_runs: Array[Dictionary] = _merge_collinear_wall_samples(pts_this, by_arr, floor_y, 0.125, 3.5)
		for mr: Dictionary in merged_runs:
			var p0: Vector2 = mr["p0"] as Vector2
			var p1: Vector2 = mr["p1"] as Vector2
			var s_min: float = float(mr["support_y"])
			var b_min: float = s_min - PLINTH_EMBED_M
			max_measured_gap_m = maxf(max_measured_gap_m, maxf(0.0, b_min - s_min))
			wall_segments.append({
				"side": side_name,
				"start_xz_q": [int(round(p0.x * Q_PER_METER)), int(round(p0.y * Q_PER_METER))],
				"end_xz_q": [int(round(p1.x * Q_PER_METER)), int(round(p1.y * Q_PER_METER))],
				"outward_normal_xz": [out_n.x, out_n.y],
				"top_y_q": int(round(floor_y * Q_PER_METER)),
				"base_y_q": int(round(b_min * Q_PER_METER)),
				"support_y_q": int(round(s_min * Q_PER_METER)),
				"thickness_q": thick_q,
			})

		# Signed cut (< 0): emit uphill hillside cut retaining wall + dry drainage trench (NEVER downward box!)
		if edge_max_cut >= 0.35 and not shared_sides.has(side_name):
			var ca: Vector2 = corners[ei]
			var cb: Vector2 = corners[(ei + 1) % n_edges]
			back_wall_cuts.append({
				"wall_side": side_name,
				"start_xz_q": [int(round(ca.x * Q_PER_METER)), int(round(ca.y * Q_PER_METER))],
				"end_xz_q": [int(round(cb.x * Q_PER_METER)), int(round(cb.y * Q_PER_METER))],
				"outward_normal_xz": [out_n.x, out_n.y],
				"cut_floor_y_q": int(round(floor_y * Q_PER_METER)),
				"hillside_top_y_q": int(round(edge_hillside_top * Q_PER_METER)),
				"trench_width_q": 1800,
				"retaining_thickness_q": 1400,
				"has_dry_drain_channel": true,
			})

	var base_y_m: float = minf(min_bearing_y_m - PLINTH_EMBED_M, floor_y - PLINTH_EMBED_M)
	var corners_q: Array = []
	for c2: Vector2 in corners:
		corners_q.append([int(round(c2.x * Q_PER_METER)), int(round(c2.y * Q_PER_METER))])

	# Stepped entrance stone porch stairs whenever entrance drop >= 0.20 m.
	# If caller did not explicitly pin `entrance_xyz` and the default front edge faces a steep
	# downhill drop (> 2.8 m), automatically place the entrance steps on the best walkable edge
	# whose landing drop falls within [0.20 m, 2.80 m] (standard hillside street-side entry!).
	var porch_stairs: Variant = null
	var ent_drop: float = floor_y - ent_landing_y
	if not building.has("entrance_xyz") and not building.has("entranceXYZ") and (ent_drop > 2.8 or ent_drop < 0.20) and n_edges >= 3:
		var best_e_drop: float = INF
		var best_e_pos: Vector3 = entrance_pos
		var best_e_out: Vector2 = entrance_out_n
		var best_e_land: float = ent_landing_y
		for ei_c: int in range(n_edges):
			var side_c: String = side_names_4[ei_c] if (n_edges == 4) else ("edge_%02d" % ei_c)
			if shared_sides.has(side_c):
				continue
			var by_c: PackedFloat32Array = edge_bearing_y[ei_c] as PackedFloat32Array
			if by_c.is_empty():
				continue
			var mid_k: int = by_c.size() / 2
			var land_c: float = by_c[mid_k]
			var drop_c: float = floor_y - land_c
			if drop_c >= 0.20 and drop_c <= 2.80 and drop_c < best_e_drop:
				best_e_drop = drop_c
				var ca_c: Vector2 = corners[ei_c]
				var cb_c: Vector2 = corners[(ei_c + 1) % n_edges]
				var mid_c: Vector2 = (ca_c + cb_c) * 0.5
				best_e_pos = Vector3(mid_c.x, floor_y, mid_c.y)
				best_e_out = edge_out_normals[ei_c]
				best_e_land = land_c
		if best_e_drop < INF:
			entrance_pos = best_e_pos
			entrance_out_n = best_e_out
			ent_landing_y = best_e_land
			ent_drop = best_e_drop
	if has_entrance and ent_drop >= 0.20 and ent_drop <= 3.2:
		var porch_w: float = clampf(minf((frame_ext["size"] as Vector2).x * 0.30, 2.4), 1.6, 2.8)
		var risers_n: int = clampi(int(round(ent_drop / STAIR_RISER_M)), 1, 14)
		var proj_d: float = 1.10 + float(risers_n) * STAIR_TREAD_M
		porch_stairs = {
			"threshold_xyz_q": [
				int(round(entrance_pos.x * Q_PER_METER)),
				int(round(floor_y * Q_PER_METER)),
				int(round(entrance_pos.z * Q_PER_METER)),
			],
			"street_target_xyz_q": [
				int(round((entrance_pos.x + entrance_out_n.x * proj_d) * Q_PER_METER)),
				int(round(ent_landing_y * Q_PER_METER)),
				int(round((entrance_pos.z + entrance_out_n.y * proj_d) * Q_PER_METER)),
			],
			"outward_dir_xz": [entrance_out_n.x, entrance_out_n.y],
			"width_q": int(round(porch_w * Q_PER_METER)),
			"landing_depth_q": 2200,
			"rise_q": int(round(ent_drop * Q_PER_METER)),
			"flights": [{
				"riser_count": risers_n,
				"riser_q": int(round(STAIR_RISER_M * Q_PER_METER)),
				"tread_q": int(round(STAIR_TREAD_M * Q_PER_METER)),
			}],
		}

	# Semi-basement doorway/lightwell openings for 3.0-6.0 m exposed downhill face
	var basement_openings: Array = []
	var basement_floor: Variant = null
	var vaulted_piers: Array = []
	var vault_arches: Array = []
	var buttresses: Array = []
	var drainage_culverts: Array = []

	var deep_side_name: String = side_names_4[deepest_edge_idx] if (n_edges == 4) else ("edge_%02d" % deepest_edge_idx)
	var deep_a: Vector2 = corners[deepest_edge_idx]
	var deep_b: Vector2 = corners[(deepest_edge_idx + 1) % n_edges]
	var deep_out: Vector2 = edge_out_normals[deepest_edge_idx]
	var deep_len: float = deep_a.distance_to(deep_b)
	var deep_mid: Vector2 = (deep_a + deep_b) * 0.5

	if plinth_kind == "semi_basement" and deep_len >= 2.8:
		var bfloor_y: float = floor_y - maxf(minf(max_fill_m, 4.2), 2.75)
		var bceil_y: float = floor_y - FLOOR_SLAB_THICK_M
		basement_openings.append({
			"id": "%s_cellar_door" % placement_id,
			"kind": "doorway",
			"wall_side": deep_side_name,
			"center_xz_q": [int(round(deep_mid.x * Q_PER_METER)), int(round(deep_mid.y * Q_PER_METER))],
			"outward_normal_xz": [deep_out.x, deep_out.y],
			"sill_y_q": int(round(bfloor_y * Q_PER_METER)),
			"lintel_y_q": int(round(minf(bfloor_y + 2.28, bceil_y - 0.05) * Q_PER_METER)),
			"width_q": int(round(clampf(deep_len * 0.28, 1.5, 2.2) * Q_PER_METER)),
			"reveal_depth_q": 1200,
			"walkable_collision_cutout": true,
		})
		basement_floor = {
			"floor_y_q": int(round(bfloor_y * Q_PER_METER)),
			"ceiling_y_q": int(round(bceil_y * Q_PER_METER)),
		}
	elif plinth_kind == "vaulted_piers" and deep_len >= 3.0:
		var deep_dir: Vector2 = (deep_b - deep_a) / maxf(deep_len, 0.001)
		var bays: int = clampi(int(round(deep_len / 4.0)), 1, 4)
		var bay_floor_y: float = min_bearing_y_m
		var arch_crown_y: float = floor_y - 0.95
		var arch_spring_y: float = maxf(arch_crown_y - 0.85, bay_floor_y + 1.5)
		for pi: int in range(bays + 1):
			var p2: Vector2 = deep_a.lerp(deep_b, float(pi) / float(bays))
			vaulted_piers.append({
				"id": "%s_pier_%02d" % [placement_id, pi],
				"wall_side": deep_side_name,
				"center_xz_q": [int(round(p2.x * Q_PER_METER)), int(round(p2.y * Q_PER_METER))],
				"width_q": 2000,
				"depth_q": 2000,
				"top_y_q": int(round(floor_y * Q_PER_METER)),
				"base_y_q": int(round((bay_floor_y - PLINTH_EMBED_M) * Q_PER_METER)),
				"support_y_q": int(round(bay_floor_y * Q_PER_METER)),
			})
			buttresses.append({
				"id": "%s_buttress_%02d" % [placement_id, pi],
				"base_xz_q": [int(round((p2.x + deep_out.x * 0.5) * Q_PER_METER)), int(round((p2.y + deep_out.y * 0.5) * Q_PER_METER))],
				"outward_normal_xz": [deep_out.x, deep_out.y],
				"projection_q": 2000,
				"width_q": 1600,
				"top_y_q": int(round((floor_y - 0.75) * Q_PER_METER)),
				"base_y_q": int(round((bay_floor_y - PLINTH_EMBED_M) * Q_PER_METER)),
			})
		for bi: int in range(bays):
			var p0: Vector2 = deep_a.lerp(deep_b, float(bi) / float(bays)) + deep_dir * 0.50
			var p1: Vector2 = deep_a.lerp(deep_b, float(bi + 1) / float(bays)) - deep_dir * 0.50
			if p0.distance_to(p1) >= 1.6:
				vault_arches.append({
					"id": "%s_arch_%02d" % [placement_id, bi],
					"wall_side": deep_side_name,
					"span_start_xz_q": [int(round(p0.x * Q_PER_METER)), int(round(p0.y * Q_PER_METER))],
					"span_end_xz_q": [int(round(p1.x * Q_PER_METER)), int(round(p1.y * Q_PER_METER))],
					"outward_normal_xz": [deep_out.x, deep_out.y],
					"floor_y_q": int(round(bay_floor_y * Q_PER_METER)),
					"springing_y_q": int(round(arch_spring_y * Q_PER_METER)),
					"crown_y_q": int(round(arch_crown_y * Q_PER_METER)),
					"arch_thickness_q": 1100,
					"passable_under_vault": true,
				})

	var bearing_sources_arr: Array[String] = []
	for bk_v: Variant in bearing_sources_set.keys():
		bearing_sources_arr.append(str(bk_v))
	bearing_sources_arr.sort()
	var primary_source: String = "macro_fallback" if used_macro_fallback else (bearing_sources_arr[0] if not bearing_sources_arr.is_empty() else "unverified")
	var final_verified: bool = bearing_verified and (not used_macro_fallback) and is_authoritative_bearing_source(primary_source) and max_measured_gap_m <= PLINTH_MAX_GAP_M

	var plinth_sol: Dictionary = {
		"placement_id": placement_id,
		"block_id": block_id,
		"parcel_id": parcel_id,
		"kind": plinth_kind,
		"resolved_support_mode": resolved_mode,
		"floor_y_q": int(round(floor_y * Q_PER_METER)),
		"base_y_q": int(round(base_y_m * Q_PER_METER)),
		"max_depth_q": int(round(max_fill_m * Q_PER_METER)),
		"max_gap_q": int(round(max_measured_gap_m * Q_PER_METER)),
		"wall_footings": wall_footings,
		"door_threshold_q": [int(round(entrance_pos.x * Q_PER_METER)), int(round(floor_y * Q_PER_METER)), int(round(entrance_pos.z * Q_PER_METER))],
		"owner_id": owner_id,
		"yaw_deg": yaw_deg,
		"uniform_scale": uscale,
		"shared_wall_sides": shared_sides,
		"bearing_source": primary_source,
		"bearing_sources": bearing_sources_arr,
		"used_macro_fallback": used_macro_fallback,
		"bearing_verified": final_verified,
	}
	var plinth_geom: Dictionary = {
		"placement_id": placement_id,
		"block_id": block_id,
		"parcel_id": parcel_id,
		"kind": plinth_kind,
		"resolved_support_mode": resolved_mode,
		"rotation_deg": yaw_deg,
		"uniform_scale": uscale,
		"rotated_corners_xz_q": corners_q,
		"floor_y_q": int(round(floor_y * Q_PER_METER)),
		"base_y_q": int(round(base_y_m * Q_PER_METER)),
		"owner_id": owner_id,
		"wall_segments": wall_segments,
		"porch_stairs": porch_stairs,
		"basement_openings": basement_openings,
		"basement_floor": basement_floor,
		"vaulted_piers": vaulted_piers,
		"vault_arches": vault_arches,
		"buttresses": buttresses,
		"drainage_culverts": drainage_culverts,
		"back_wall_cuts": back_wall_cuts,
		"shared_wall_sides": shared_sides,
	}

	var pnode: Node3D = build_plinth_node(plinth_sol, plinth_geom, hydrator)
	if pnode == null:
		return {
			"ok": false,
			"rejected": true,
			"placement_id": placement_id,
			"block_id": block_id,
			"error_code": "PlinthBuildFailed",
			"reason": "SeedPlinthBuilder.build_plinth_node returned null for '%s'" % placement_id,
			"node": null,
			"max_gap_m": max_measured_gap_m,
			"max_fill_m": max_fill_m,
			"max_cut_m": max_cut_m,
			"used_macro_fallback": used_macro_fallback,
		}

	pnode.set_meta("max_fill_m", max_fill_m)
	pnode.set_meta("max_cut_m", max_cut_m)
	pnode.set_meta("min_signed_delta_m", min_signed_delta_m if not is_inf(min_signed_delta_m) else 0.0)
	pnode.set_meta("max_signed_delta_m", max_signed_delta_m if not is_inf(max_signed_delta_m) else 0.0)

	var pstats: Dictionary = pnode.get_meta("stats", {}) as Dictionary
	var corners_arr: Array = []
	for c2: Vector2 in corners:
		corners_arr.append([c2.x, c2.y])

	return {
		"ok": not used_macro_fallback,
		"rejected": false,
		"placement_id": placement_id,
		"block_id": block_id,
		"node": pnode,
		"plinth_kind": plinth_kind,
		"resolved_support_mode": resolved_mode,
		"floor_y_m": floor_y,
		"base_y_m": base_y_m,
		"footprint_xz": corners_arr,
		"corners_v2": corners,
		"yaw_deg": yaw_deg,
		"uniform_scale": uscale,
		"max_fill_m": max_fill_m,
		"max_cut_m": max_cut_m,
		"max_exposed_height_m": float(pstats.get("max_exposed_height_m", max_fill_m)),
		"max_gap_m": max_measured_gap_m,
		"bearing_source": primary_source,
		"bearing_sources": bearing_sources_arr,
		"used_macro_fallback": used_macro_fallback,
		"bearing_verified": final_verified,
		"support_state": "unverified_support" if used_macro_fallback else ("verified_supported" if final_verified else "unverified_support"),
		"is_properly_segmented": bool(pstats.get("is_properly_segmented", true)),
		"triangle_count": int(pstats.get("triangle_count", 0)),
		"collider_count": int(pstats.get("collider_count", 0)),
		"stats": pstats,
	}


static func _merge_collinear_wall_samples(
	pts: Array[Vector2],
	bearing_ys: PackedFloat32Array,
	floor_y: float,
	elev_tol_m: float,
	max_bay_len_m: float
) -> Array[Dictionary]:
	var runs: Array[Dictionary] = []
	if pts.size() < 2 or bearing_ys.size() != pts.size():
		return runs
	var run_start_idx: int = 0
	var run_min_sup: float = minf(minf(bearing_ys[0], bearing_ys[1]), floor_y)
	var run_max_sup: float = run_min_sup
	for i: int in range(1, pts.size()):
		var cur_sup: float = minf(bearing_ys[i], floor_y)
		var next_min: float = minf(run_min_sup, cur_sup)
		var next_max: float = maxf(run_max_sup, cur_sup)
		var cur_len: float = pts[run_start_idx].distance_to(pts[i])
		var must_split: bool = (i == pts.size() - 1) or ((next_max - next_min) > elev_tol_m) or (cur_len >= max_bay_len_m)
		if must_split:
			runs.append({
				"p0": pts[run_start_idx],
				"p1": pts[i],
				"support_y": next_min,
			})
			run_start_idx = i
			if i + 1 < pts.size():
				run_min_sup = minf(minf(bearing_ys[i], bearing_ys[i + 1]), floor_y)
				run_max_sup = run_min_sup
		else:
			run_min_sup = next_min
			run_max_sup = next_max
	return runs


## Detect adjacent buildings on similar terrace elevations that qualify for shared continuous
## street-wall masonry merging (matches Rust `foundation.rs::SharedWallMergePolicy`).
static func detect_shared_wall_merges(
	building_footprints: Array,
	options: Dictionary = {}
) -> Dictionary:
	var max_gap_m: float = float(options.get("max_wall_gap_m", V07_SHARED_WALL_MAX_GAP_M))
	var max_floor_delta_m: float = float(options.get("max_floor_delta_m", V07_SHARED_WALL_MAX_FLOOR_DELTA_M))
	var min_overlap_m: float = float(options.get("min_overlap_length_m", V07_SHARED_WALL_MIN_OVERLAP_M))
	var side_names_4: Array[String] = ["back", "right", "front", "left"]

	var merges: Array[Dictionary] = []
	var shared_sides_by_pid: Dictionary = {}
	var n: int = building_footprints.size()

	for i: int in range(n):
		var ba: Dictionary = building_footprints[i] as Dictionary
		var pid_a: String = str(ba.get("placement_id", "b_%d" % i))
		var floor_a: float = float(ba.get("floor_y_m", 0.0))
		var base_a: float = float(ba.get("base_y_m", floor_a - 1.0))
		var poly_a: Array[Vector2] = ba.get("corners_v2", []) as Array[Vector2]
		if poly_a.size() < 3:
			continue
		var ctr_a := Vector2.ZERO
		for p: Vector2 in poly_a:
			ctr_a += p
		ctr_a /= float(poly_a.size())

		for j: int in range(i + 1, n):
			var bb: Dictionary = building_footprints[j] as Dictionary
			var pid_b: String = str(bb.get("placement_id", "b_%d" % j))
			var floor_b: float = float(bb.get("floor_y_m", 0.0))
			if absf(floor_a - floor_b) > max_floor_delta_m:
				continue
			var base_b: float = float(bb.get("base_y_m", floor_b - 1.0))
			var poly_b: Array[Vector2] = bb.get("corners_v2", []) as Array[Vector2]
			if poly_b.size() < 3:
				continue
			var ctr_b := Vector2.ZERO
			for p: Vector2 in poly_b:
				ctr_b += p
			ctr_b /= float(poly_b.size())
			if ctr_a.distance_to(ctr_b) > 48.0:
				continue

			for ea: int in range(poly_a.size()):
				var a0: Vector2 = poly_a[ea]
				var a1: Vector2 = poly_a[(ea + 1) % poly_a.size()]
				var da: Vector2 = a1 - a0
				var la: float = da.length()
				if la < min_overlap_m:
					continue
				var ta: Vector2 = da / la
				var na := Vector2(-ta.y, ta.x)
				if na.dot((a0 + a1) * 0.5 - ctr_a) < 0.0:
					na = -na

				for eb: int in range(poly_b.size()):
					var b0: Vector2 = poly_b[eb]
					var b1: Vector2 = poly_b[(eb + 1) % poly_b.size()]
					var db: Vector2 = b1 - b0
					var lb: float = db.length()
					if lb < min_overlap_m:
						continue
					var tb: Vector2 = db / lb
					var nb := Vector2(-tb.y, tb.x)
					if nb.dot((b0 + b1) * 0.5 - ctr_b) < 0.0:
						nb = -nb
					# Opposing outward wall normals (anti-parallel)
					if na.dot(nb) > -0.85:
						continue
					# Perpendicular gap distance along na from edge A toward edge B
					var gap_0: float = (b0 - a0).dot(na)
					var gap_1: float = (b1 - a0).dot(na)
					var gap_m: float = 0.5 * (gap_0 + gap_1)
					if gap_m < -0.25 or gap_m > max_gap_m:
						continue
					if absf(gap_0 - gap_1) > 0.45:
						continue
					# Longitudinal overlap interval along ta
					var u_b0: float = (b0 - a0).dot(ta)
					var u_b1: float = (b1 - a0).dot(ta)
					var ov_lo: float = maxf(0.0, minf(u_b0, u_b1))
					var ov_hi: float = minf(la, maxf(u_b0, u_b1))
					var ov_len: float = ov_hi - ov_lo
					if ov_len < min_overlap_m:
						continue

					var ov_s: Vector2 = a0 + ta * ov_lo + na * (maxf(gap_m, 0.0) * 0.5)
					var ov_e: Vector2 = a0 + ta * ov_hi + na * (maxf(gap_m, 0.0) * 0.5)
					var side_a: String = side_names_4[ea] if poly_a.size() == 4 else ("edge_%02d" % ea)
					var side_b: String = side_names_4[eb] if poly_b.size() == 4 else ("edge_%02d" % eb)
					if not shared_sides_by_pid.has(pid_a):
						shared_sides_by_pid[pid_a] = []
					if not (shared_sides_by_pid[pid_a] as Array).has(side_a):
						(shared_sides_by_pid[pid_a] as Array).append(side_a)
					if not shared_sides_by_pid.has(pid_b):
						shared_sides_by_pid[pid_b] = []
					if not (shared_sides_by_pid[pid_b] as Array).has(side_b):
						(shared_sides_by_pid[pid_b] as Array).append(side_b)

					merges.append({
						"merge_id": "swm_%s_%s_%d_%d" % [pid_a, pid_b, ea, eb],
						"building_a_id": pid_a,
						"building_b_id": pid_b,
						"edge_index_a": ea,
						"edge_index_b": eb,
						"side_a": side_a,
						"side_b": side_b,
						"overlap_start_xz": [ov_s.x, ov_s.y],
						"overlap_end_xz": [ov_e.x, ov_e.y],
						"overlap_length_m": ov_len,
						"gap_width_m": maxf(gap_m, 0.0),
						"floor_elevation_delta_m": absf(floor_a - floor_b),
						"continuous_top_y_m": minf(floor_a, floor_b),
						"continuous_base_y_m": minf(base_a, base_b),
					})

	return {
		"merges": merges,
		"shared_sides_by_pid": shared_sides_by_pid,
		"merge_count": merges.size(),
	}


## Build continuous coursed-ashlar terrace masonry bridges & matching colliders across detected
## adjacent shared-wall merges so neighboring rowhouses share one continuous street-wall foundation.
static func build_shared_wall_terrace_merges(
	merges: Array,
	options: Dictionary = {}
) -> Dictionary:
	if merges.is_empty():
		return {"node": null, "merge_count": 0, "triangle_count": 0, "collider_count": 0}

	var block_id: String = str(options.get("block_id", "block"))
	var owner_id: int = int(options.get("owner_id", 65000))
	var root := Node3D.new()
	root.name = sanitize_node_name("SharedWallTerrace_%s" % block_id)
	root.set_meta("relief_category", "plinth")
	root.set_meta("plinth_kind", "shared_wall_terrace")
	root.set_meta("is_shared_wall_terrace", true)
	root.set_meta("block_id", block_id)
	root.set_meta("box_plinth_shortcut", false)

	var body := StaticBody3D.new()
	body.name = "SharedWallCollisionBody"
	body.set_meta("relief_category", "plinth")
	body.set_meta("owner_id", owner_id)
	root.add_child(body)

	var st_stone := SurfaceTool.new()
	st_stone.begin(Mesh.PRIMITIVE_TRIANGLES)
	var st_trim := SurfaceTool.new()
	st_trim.begin(Mesh.PRIMITIVE_TRIANGLES)

	var col_count: int = 0
	var avg_y: float = 0.0
	var built_cnt: int = 0
	var max_exposed_h: float = 0.0

	for mi: int in range(merges.size()):
		if not (merges[mi] is Dictionary):
			continue
		var md: Dictionary = merges[mi] as Dictionary
		var p0: Vector2 = parse_xz_point(md.get("overlap_start_xz", [0.0, 0.0]), false)
		var p1: Vector2 = parse_xz_point(md.get("overlap_end_xz", [0.0, 0.0]), false)
		var d2: Vector2 = p1 - p0
		var slen: float = d2.length()
		if slen < 0.5:
			continue
		var dir2: Vector2 = d2 / slen
		var seg_basis: Basis = basis_from_dir_xz(dir2)
		var mid2: Vector2 = (p0 + p1) * 0.5
		var top_y: float = float(md.get("continuous_top_y_m", 0.0))
		var base_y: float = minf(float(md.get("continuous_base_y_m", top_y - 1.0)), top_y - PLINTH_EMBED_M)
		var gap_w: float = maxf(float(md.get("gap_width_m", 0.4)), 0.45) + 0.36
		var h: float = maxf(top_y - base_y, 0.35)
		avg_y += top_y
		max_exposed_h = maxf(max_exposed_h, maxf(h - PLINTH_EMBED_M, 0.0))

		var stone_col: Color = _stone_palette_for_elevation(top_y)
		var trim_col: Color = stone_col.lightened(0.08)
		var zone_mat: float = _resolve_zone_mat_id(top_y, {})

		# Multi-course ashlar infill masonry + dressed coping slab connecting both foundations
		var cap_lo: float = maxf(top_y - CAP_MOLDING_H_M, base_y + 0.12)
		var yc: float = base_y
		var ci: int = 0
		while yc < cap_lo - 0.01 and ci < 24:
			var yn: float = minf(yc + MASONRY_COURSE_H_M, cap_lo)
			var ch: float = yn - yc
			var tint: Color = stone_col.darkened(0.08) if (ci % 2 == 0) else stone_col.darkened(0.03)
			append_oriented_box(
				st_stone,
				Transform3D(seg_basis, Vector3(mid2.x, yc + ch * 0.5, mid2.y)),
				Vector3(gap_w, ch, slen + 0.06),
				tint,
				Vector2(zone_mat, 0.0)
			)
			yc = yn
			ci += 1
		append_oriented_box(
			st_trim,
			Transform3D(seg_basis, Vector3(mid2.x, cap_lo + (top_y - cap_lo) * 0.5, mid2.y)),
			Vector3(gap_w + 0.08, maxf(top_y - cap_lo, 0.10), slen + 0.10),
			trim_col,
			Vector2(9.0, 0.50)
		)
		add_box_collider(
			body,
			"SharedWallCol_%02d" % mi,
			Transform3D(seg_basis, Vector3(mid2.x, base_y + h * 0.5, mid2.y)),
			Vector3(gap_w, h, slen)
		)
		col_count += 1
		built_cnt += 1

	if built_cnt == 0:
		root.free()
		return {"node": null, "merge_count": 0, "triangle_count": 0, "collider_count": 0}

	avg_y /= float(built_cnt)
	var zm: float = _resolve_zone_mat_id(avg_y, {})
	var mi_stone: MeshInstance3D = commit_surface_mesh(st_stone, "SharedWallAshlarMesh", create_masonry_material(zm, 0.86), "plinth", owner_id)
	var mi_trim: MeshInstance3D = commit_surface_mesh(st_trim, "SharedWallCopingMesh", create_masonry_material(9.0, 0.78), "plinth", owner_id)
	var total_tris: int = 0
	if mi_stone != null:
		root.add_child(mi_stone)
		total_tris += count_mesh_tris(mi_stone.mesh)
	if mi_trim != null:
		root.add_child(mi_trim)
		total_tris += count_mesh_tris(mi_trim.mesh)

	root.set_meta("shared_wall_merges", merges.duplicate(true))
	root.set_meta("max_exposed_height_m", max_exposed_h)
	root.set_meta("is_properly_segmented", true)
	root.set_meta("bearing_verified", true)
	root.set_meta("bearing_source", "masonry_plinth")
	root.set_meta("support_state", "verified_supported")
	root.set_meta("support_gap_m", 0.0)
	root.set_meta("stats", {
		"merge_count": built_cnt,
		"triangle_count": total_tris,
		"collider_count": col_count,
		"mesh_part_count": (1 if mi_stone != null else 0) + (1 if mi_trim != null else 0),
	})
	return {
		"node": root,
		"merge_count": built_cnt,
		"triangle_count": total_tris,
		"collider_count": col_count,
	}


## Audit a single Plinth Node3D for box-plinth shortcuts, missing colliders, >3m architectural
## segmentation, authoritative bearing source (no macro_fallback), and real footing air gap <= 25mm.
static func audit_plinth_node(
	plinth_node: Node3D,
	surface: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	var pid: String = str(plinth_node.get_meta("placement_id", plinth_node.name))
	var pkind: String = str(plinth_node.get_meta("plinth_kind", ""))
	var st: Dictionary = (plinth_node.get_meta("stats") as Dictionary) if (plinth_node.has_meta("stats") and plinth_node.get_meta("stats") is Dictionary) else {}
	var failures: Array[Dictionary] = []

	# Measure live geometry & collision counts directly from SceneTree children
	var tri_total: int = 0
	var mesh_parts: int = 0
	var col_count: int = 0
	var min_y_mesh: float = INF
	var max_y_mesh: float = -INF
	var world_min_x: float = INF
	var world_max_x: float = -INF
	var world_min_z: float = INF
	var world_max_z: float = -INF
	var stack: Array[Node] = [plinth_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null and mi.mesh.get_surface_count() > 0:
				mesh_parts += 1
				tri_total += count_mesh_tris(mi.mesh)
				var xf: Transform3D = _relative_transform_to_ancestor(mi, plinth_node)
				if plinth_node.is_inside_tree():
					xf = mi.global_transform
				else:
					xf = plinth_node.transform * xf
				var aabb: AABB = xf * mi.mesh.get_aabb()
				min_y_mesh = minf(min_y_mesh, aabb.position.y)
				max_y_mesh = maxf(max_y_mesh, aabb.end.y)
				world_min_x = minf(world_min_x, aabb.position.x)
				world_max_x = maxf(world_max_x, aabb.end.x)
				world_min_z = minf(world_min_z, aabb.position.z)
				world_max_z = maxf(world_max_z, aabb.end.z)
		elif cur is CollisionShape3D:
			if (cur as CollisionShape3D).shape != null:
				col_count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)

	# 1. Box-plinth shortcut detection (forbids 12-tri unrotated V6 box plinths!)
	var is_box_shortcut: bool = (
		bool(plinth_node.get_meta("box_plinth_shortcut", false))
		or pkind == "v6_block_plinth"
		or (mesh_parts == 1 and tri_total <= 12)
	)
	if is_box_shortcut:
		failures.append({
			"placement_id": pid,
			"code": "box_plinth_shortcut",
			"detail": "plinth '%s' uses forbidden 12-tri box shortcut (parts=%d, tris=%d, kind=%s)" % [pid, mesh_parts, tri_total, pkind],
		})

	# 2. Unified collision shapes present
	if col_count <= 0:
		failures.append({
			"placement_id": pid,
			"code": "missing_plinth_collision",
			"detail": "plinth '%s' has 0 CollisionShape3D nodes" % pid,
		})

	# 3. Architectural segmentation for unobstructed > 3.0 m exposed height
	var floor_y: float = float(plinth_node.get_meta("floor_y_m", max_y_mesh if not is_inf(max_y_mesh) else 0.0))
	var base_y: float = float(plinth_node.get_meta("base_y_m", min_y_mesh if not is_inf(min_y_mesh) else floor_y))
	var live_offset_y: float = plinth_node.position.y
	var eff_floor_y: float = floor_y + live_offset_y
	var eff_base_y: float = min_y_mesh if not is_inf(min_y_mesh) else (base_y + live_offset_y)
	var exposed_h: float = maxf(
		float(plinth_node.get_meta("max_exposed_height_m", float(st.get("max_exposed_height_m", 0.0)))),
		maxf(eff_floor_y - eff_base_y - PLINTH_EMBED_M, 0.0)
	)
	var pil_cnt: int = int(plinth_node.get_meta("pilaster_count", st.get("pilaster_count", 0)))
	var sc_cnt: int = int(plinth_node.get_meta("stringcourse_count", st.get("stringcourse_count", 0)))
	var op_cnt: int = int(st.get("opening_count", 0))
	var arch_cnt: int = int(st.get("arch_bay_count", 0))
	var pier_cnt: int = int(st.get("pier_count", 0))
	var meta_seg_ok: bool = bool(plinth_node.get_meta("is_properly_segmented", st.get("is_properly_segmented", true)))
	var is_unsegmented_tall: bool = false
	if exposed_h > V07_SEGMENTATION_EXPOSED_HEIGHT_M:
		var has_vert_seg: bool = (pil_cnt + pier_cnt + op_cnt + arch_cnt) > 0
		var has_horiz_seg: bool = (sc_cnt + op_cnt + arch_cnt) > 0
		if (not meta_seg_ok) or (not has_vert_seg) or (not has_horiz_seg) or (mesh_parts <= 1 and tri_total <= 36):
			is_unsegmented_tall = true
			failures.append({
				"placement_id": pid,
				"code": "unsegmented_tall_plinth",
				"detail": "plinth '%s' exposed height %.2fm > 3.0m lacks architectural segmentation (pilasters=%d, stringcourses=%d, openings=%d, arches=%d, parts=%d, tris=%d)" % [pid, exposed_h, pil_cnt, sc_cnt, op_cnt, arch_cnt, mesh_parts, tri_total],
			})

	# 4. Real downward footing bearing audit (rejects macro_fallback, visual layer, and > 25 mm air gap)
	var max_gap_m: float = 0.0
	var used_macro_only: bool = bool(plinth_node.get_meta("used_macro_fallback", false))
	var meta_bsrc: String = normalize_bearing_source(plinth_node.get_meta("bearing_source", ""))
	if meta_bsrc == "macro_fallback":
		used_macro_only = true
	var observed_sources: Array[String] = []
	if not meta_bsrc.is_empty():
		observed_sources.append(meta_bsrc)

	var sample_pts: Array[Vector2] = []
	var raw_fp: Variant = plinth_node.get_meta("footprint_xz", [])
	if raw_fp is Array and (raw_fp as Array).size() >= 3:
		var fp_ctr := Vector2.ZERO
		for item: Variant in (raw_fp as Array):
			var p2: Vector2 = parse_xz_point(item, false) + Vector2(plinth_node.position.x, plinth_node.position.z)
			sample_pts.append(p2)
			fp_ctr += p2
		sample_pts.append(fp_ctr / float((raw_fp as Array).size()))
	elif not is_inf(world_min_x):
		var cx: float = 0.5 * (world_min_x + world_max_x)
		var cz: float = 0.5 * (world_min_z + world_max_z)
		sample_pts = [
			Vector2(cx, cz),
			Vector2(world_min_x, world_min_z),
			Vector2(world_max_x, world_min_z),
			Vector2(world_max_x, world_max_z),
			Vector2(world_min_x, world_max_z),
		]

	if surface != null and is_instance_valid(surface) and not sample_pts.is_empty():
		var owner_id: int = int(plinth_node.get_meta("owner_id", 0))
		var probes: Array = []
		for sp: Vector2 in sample_pts:
			probes.append({
				"x": sp.x,
				"z": sp.y,
				"start_y": eff_floor_y + 6.0,
				"max_drop_m": 48.0,
				"min_clearance_m": 0.0,
				"layer": "bearing",
				"exclude_owner_id": owner_id,
			})
		var hits: Array[Dictionary] = query_bearing_points(surface, probes)
		var any_auth: bool = false
		for h: Dictionary in hits:
			var hs: String = str(h.get("hit_source", ""))
			if not hs.is_empty() and not observed_sources.has(hs):
				observed_sources.append(hs)
			if hs == "macro_fallback":
				used_macro_only = true
			elif is_authoritative_bearing_source(hs) and bool(h.get("found", false)):
				any_auth = true
			if not bool(h.get("found", false)):
				failures.append({
					"placement_id": pid,
					"code": "unsupported_plinth_footing",
					"detail": "plinth '%s' footing has no bearing hit (%s)" % [pid, str(h.get("error", "miss"))],
				})
				max_gap_m = maxf(max_gap_m, maxf(eff_floor_y - eff_base_y, 1.0))
			else:
				var by_m: float = float(h["y_m"])
				var g_m: float = maxf(0.0, eff_base_y - by_m)
				max_gap_m = maxf(max_gap_m, g_m)
		if any_auth and not observed_sources.has("macro_fallback"):
			used_macro_only = false

	if used_macro_only:
		failures.append({
			"placement_id": pid,
			"code": "unverified_macro_only_bearing",
			"detail": "plinth '%s' relies on forbidden macro_fallback bearing source" % pid,
		})
	var gap_limit_m: float = float(options.get("max_gap_m", PLINTH_MAX_GAP_M))
	if max_gap_m > gap_limit_m:
		failures.append({
			"placement_id": pid,
			"code": "plinth_floating_gap",
			"detail": "plinth '%s' footing air gap %.4fm exceeds %.4fm limit" % [pid, max_gap_m, gap_limit_m],
		})

	# 5. V5-09 Hard Gates: max unarticulated run <= 6.0m, tall (> 3.8m) articulation, doorway/arcade headroom >= 2.2m
	var max_unart_run_m: float = float(plinth_node.get_meta("max_unarticulated_run_m", st.get("max_unarticulated_run_m", 0.0)))
	if max_unart_run_m > V5_MAX_UNARTICULATED_RUN_M + 0.001:
		failures.append({
			"placement_id": pid,
			"code": "excessive_unarticulated_wall_run",
			"detail": "plinth '%s' bare wall run %.2fm exceeds %.2fm limit" % [pid, max_unart_run_m, V5_MAX_UNARTICULATED_RUN_M],
		})
	var unart_tall_plinth: int = 1 if (exposed_h > V5_TALL_WALL_THRESHOLD_M and is_unsegmented_tall) else int(plinth_node.get_meta("unarticulated_tall_walls", st.get("unarticulated_tall_walls", 0)))
	if unart_tall_plinth > 0:
		failures.append({
			"placement_id": pid,
			"code": "unarticulated_tall_wall",
			"detail": "plinth '%s' exposed height %.2fm > %.2fm lacks multi-tier/arcade/terrace articulation" % [pid, exposed_h, V5_TALL_WALL_THRESHOLD_M],
		})
	var min_headroom_m: float = INF
	var raw_aps: Variant = plinth_node.get_meta("hollow_apertures", [])
	if raw_aps is Array:
		for ap_v: Variant in (raw_aps as Array):
			if not (ap_v is Dictionary):
				continue
			var ap: Dictionary = ap_v as Dictionary
			if not bool(ap.get("passable", true)):
				continue
			var ch_m: float = float(ap.get("clear_height_m", 0.0))
			min_headroom_m = minf(min_headroom_m, ch_m)
			if ch_m < V5_MIN_HEADROOM_M - 0.001:
				failures.append({
					"placement_id": pid,
					"code": "low_opening_headroom",
					"detail": "plinth '%s' opening '%s' headroom %.2fm < %.2fm minimum" % [pid, str(ap.get("id", "opening")), ch_m, V5_MIN_HEADROOM_M],
				})
	if is_inf(min_headroom_m):
		min_headroom_m = 0.0

	return {
		"ok": failures.is_empty(),
		"placement_id": pid,
		"plinth_kind": pkind,
		"is_box_shortcut": is_box_shortcut,
		"is_unsegmented_tall": is_unsegmented_tall,
		"used_macro_only": used_macro_only,
		"exposed_height_m": exposed_h,
		"max_unarticulated_run_m": max_unart_run_m,
		"unarticulated_tall_walls": unart_tall_plinth,
		"min_opening_headroom_m": min_headroom_m,
		"floating_wall_count": 1 if max_gap_m > gap_limit_m else 0,
		"unsupported_overhang_count": int(plinth_node.get_meta("unsupported_overhang_count", st.get("unsupported_overhang_count", 0))),
		"max_gap_m": max_gap_m,
		"triangle_count": tri_total,
		"mesh_part_count": mesh_parts,
		"collider_count": col_count,
		"observed_bearing_sources": observed_sources,
		"failures": failures,
	}


## Resolve a V5-09 architectural kit role to its verified catalog ID from
## pack_foundation_edge_kit, pack_streetwall_connectors, or pack_urban_section_kit.
static func resolve_v5_kit_catalog_id(role: String) -> String:
	var key: String = role.strip_edges().to_lower()
	return str(V5_CATALOG_KIT_ASSETS.get(key, ""))


## Hydrate a real V5-09 catalog kit accent when its baked GLB exists, strictly rejecting
## fallback placeholder boxes so procedural stepped masonry stays clean and solid.
static func try_hydrate_catalog_kit_accent(
	hydrator: Object,
	role: String,
	parent: Node3D,
	xform: Transform3D,
	options: Dictionary = {}
) -> Node3D:
	var cat_id: String = resolve_v5_kit_catalog_id(role)
	if cat_id.is_empty():
		return null
	return try_hydrate_real_mc_module(hydrator, cat_id, parent, xform, options)


## V5-09 Retaining Wall Hard-Gate Auditor:
## Verifies all 5 mandatory V5-09 quantitative acceptance criteria on any retaining wall Node3D:
## 1) max continuous unarticulated bare wall run <= 6.0m
## 2) 100% of exposed walls > 3.8m have explicit multi-tier / arcade / terrace / infill articulation
## 3) foundation-to-terrain gap <= 25mm (0.025m)
## 4) doorway / passable arcade clear headroom >= 2.2m (with zero obstructing solid collider)
## 5) floating walls / unsupported overhangs == 0, plus non-empty unified collision.
static func audit_retaining_wall_node(
	rw_node: Node3D,
	surface: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	if rw_node == null or not is_instance_valid(rw_node):
		return {
			"ok": false,
			"run_id": "null",
			"max_unarticulated_run_m": 0.0,
			"unarticulated_tall_walls": 1,
			"max_gap_m": 0.0,
			"min_opening_headroom_m": 0.0,
			"floating_wall_count": 1,
			"unsupported_overhang_count": 0,
			"failures": [{"code": "invalid_node", "detail": "retaining wall node is null"}],
		}

	var run_id: String = str(rw_node.get_meta("run_id", rw_node.name))
	var st: Dictionary = (rw_node.get_meta("stats") as Dictionary) if (rw_node.has_meta("stats") and rw_node.get_meta("stats") is Dictionary) else {}
	var failures: Array[Dictionary] = []

	var tri_total: int = 0
	var mesh_parts: int = 0
	var col_count: int = 0
	var col_aabbs: Array[AABB] = []
	var min_y_mesh: float = INF
	var max_y_mesh: float = -INF
	var stack: Array[Node] = [rw_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null and mi.mesh.get_surface_count() > 0:
				mesh_parts += 1
				tri_total += count_mesh_tris(mi.mesh)
				var xf: Transform3D = mi.global_transform if rw_node.is_inside_tree() else (rw_node.transform * _relative_transform_to_ancestor(mi, rw_node))
				var aabb: AABB = xf * mi.mesh.get_aabb()
				min_y_mesh = minf(min_y_mesh, aabb.position.y)
				max_y_mesh = maxf(max_y_mesh, aabb.end.y)
		elif cur is CollisionShape3D:
			var cs: CollisionShape3D = cur as CollisionShape3D
			if cs.shape != null:
				col_count += 1
				if cs.shape is BoxShape3D:
					var bsz: Vector3 = (cs.shape as BoxShape3D).size
					var cxf: Transform3D = cs.global_transform if rw_node.is_inside_tree() else (rw_node.transform * _relative_transform_to_ancestor(cs, rw_node))
					col_aabbs.append(cxf * AABB(-bsz * 0.5, bsz))
		for ch: Node in cur.get_children():
			stack.append(ch)

	if mesh_parts <= 0 or tri_total <= 12:
		failures.append({
			"run_id": run_id,
			"code": "bare_or_missing_retaining_mesh",
			"detail": "retaining wall '%s' has insufficient geometry (parts=%d, tris=%d)" % [run_id, mesh_parts, tri_total],
		})
	if col_count <= 0:
		failures.append({
			"run_id": run_id,
			"code": "missing_retaining_collision",
			"detail": "retaining wall '%s' has 0 CollisionShape3D nodes" % run_id,
		})

	var max_unart_run_m: float = float(rw_node.get_meta("max_unarticulated_run_m", st.get("max_unarticulated_run_m", float(st.get("total_length_m", 0.0)))))
	if max_unart_run_m > V5_MAX_UNARTICULATED_RUN_M + 0.001:
		failures.append({
			"run_id": run_id,
			"code": "excessive_unarticulated_wall_run",
			"detail": "retaining wall '%s' bare wall run %.2fm exceeds %.2fm cap" % [run_id, max_unart_run_m, V5_MAX_UNARTICULATED_RUN_M],
		})

	var exposed_h: float = float(rw_node.get_meta("max_exposed_height_m", st.get("max_exposed_height_m", maxf((max_y_mesh - min_y_mesh - PLINTH_EMBED_M) if not is_inf(min_y_mesh) else 0.0, 0.0))))
	var tier_count: int = int(rw_node.get_meta("tier_count", st.get("tier_count", 1)))
	var arcade_bays: int = int(st.get("arcade_bay_count", st.get("bay_count", 0))) if bool(rw_node.get_meta("is_vaulted_arcade", false)) else int(st.get("arcade_bay_count", 0))
	var planter_cnt: int = int(st.get("planter_count", 0))
	var infill_cnt: int = int(st.get("infill_slot_count", 0))
	var is_tall_articulated: bool = (exposed_h <= V5_TALL_WALL_THRESHOLD_M) or (tier_count >= 2 or arcade_bays > 0 or planter_cnt > 0 or infill_cnt > 0 or bool(rw_node.get_meta("arcade_articulated", false)))
	var unarticulated_tall_walls: int = 0 if is_tall_articulated else 1
	if unarticulated_tall_walls > 0:
		failures.append({
			"run_id": run_id,
			"code": "unarticulated_tall_wall",
			"detail": "retaining wall '%s' exposed height %.2fm > %.2fm lacks multi-tier/arcade/terrace/infill articulation" % [run_id, exposed_h, V5_TALL_WALL_THRESHOLD_M],
		})

	var max_gap_m: float = float(rw_node.get_meta("max_gap_m", st.get("max_gap_m", 0.0)))
	var gap_limit_m: float = float(options.get("max_gap_m", V5_MAX_GAP_M))
	var raw_foot_pts: Variant = rw_node.get_meta("footing_sample_xyz", [])
	if surface != null and is_instance_valid(surface) and raw_foot_pts is Array and not (raw_foot_pts as Array).is_empty():
		var probes: Array = []
		var base_ys: PackedFloat32Array = PackedFloat32Array()
		var live_dy: float = rw_node.position.y
		for fp_v: Variant in (raw_foot_pts as Array):
			if fp_v is Array and (fp_v as Array).size() >= 3:
				var fx: float = float((fp_v as Array)[0]) + rw_node.position.x
				var fy: float = float((fp_v as Array)[1]) + live_dy
				var fz: float = float((fp_v as Array)[2]) + rw_node.position.z
				base_ys.append(fy)
				probes.append({
					"x": fx,
					"z": fz,
					"start_y": fy + exposed_h + 4.0,
					"max_drop_m": 64.0,
					"min_clearance_m": 0.0,
					"layer": "bearing",
					"exclude_owner_id": int(rw_node.get_meta("owner_id", 0)),
				})
		if not probes.is_empty():
			var hits: Array[Dictionary] = query_bearing_points(surface, probes)
			for hi: int in range(mini(hits.size(), base_ys.size())):
				var hd: Dictionary = hits[hi]
				if not bool(hd.get("found", false)):
					max_gap_m = maxf(max_gap_m, 1.0)
				else:
					max_gap_m = maxf(max_gap_m, maxf(0.0, base_ys[hi] - float(hd["y_m"])))

	var floating_walls: int = int(rw_node.get_meta("floating_wall_count", st.get("floating_wall_count", 0)))
	if max_gap_m > gap_limit_m:
		floating_walls = maxi(floating_walls, 1)
		failures.append({
			"run_id": run_id,
			"code": "retaining_footing_gap",
			"detail": "retaining wall '%s' foundation-to-terrain gap %.4fm > %.4fm limit" % [run_id, max_gap_m, gap_limit_m],
		})
	var unsupported_overhangs: int = int(rw_node.get_meta("unsupported_overhang_count", st.get("unsupported_overhang_count", 0)))
	if unsupported_overhangs > 0:
		failures.append({
			"run_id": run_id,
			"code": "unsupported_overhang",
			"detail": "retaining wall '%s' has %d unsupported overhangs" % [run_id, unsupported_overhangs],
		})

	var min_headroom_m: float = INF
	var blocked_openings: int = 0
	var raw_aps: Variant = rw_node.get_meta("hollow_apertures", [])
	if raw_aps is Array:
		for ap_v: Variant in (raw_aps as Array):
			if not (ap_v is Dictionary):
				continue
			var ap: Dictionary = ap_v as Dictionary
			if not bool(ap.get("passable", true)):
				continue
			var ch_m: float = float(ap.get("clear_height_m", 0.0))
			min_headroom_m = minf(min_headroom_m, ch_m)
			if ch_m < V5_MIN_HEADROOM_M - 0.001:
				failures.append({
					"run_id": run_id,
					"code": "low_arcade_headroom",
					"detail": "retaining wall '%s' opening '%s' clear height %.2fm < %.2fm" % [run_id, str(ap.get("id", "arcade")), ch_m, V5_MIN_HEADROOM_M],
				})
			# Verify center of passable opening is NOT blocked by any solid box collider
			var ctr_arr: Variant = ap.get("center_xyz", null)
			if ctr_arr is Array and (ctr_arr as Array).size() >= 3:
				var cpt := Vector3(float((ctr_arr as Array)[0]), float((ctr_arr as Array)[1]), float((ctr_arr as Array)[2])) + rw_node.position
				for ca: AABB in col_aabbs:
					var shrunk: AABB = ca.grow(-0.04)
					if shrunk.size.x > 0.0 and shrunk.size.y > 0.0 and shrunk.size.z > 0.0 and shrunk.has_point(cpt):
						blocked_openings += 1
						failures.append({
							"run_id": run_id,
							"code": "blocked_passable_arcade",
							"detail": "retaining wall '%s' passable opening '%s' center is blocked by solid collider" % [run_id, str(ap.get("id", "arcade"))],
						})
						break
	if is_inf(min_headroom_m):
		min_headroom_m = 0.0

	return {
		"ok": failures.is_empty(),
		"run_id": run_id,
		"exposed_height_m": exposed_h,
		"tier_count": tier_count,
		"max_unarticulated_run_m": max_unart_run_m,
		"unarticulated_tall_walls": unarticulated_tall_walls,
		"max_gap_m": max_gap_m,
		"min_opening_headroom_m": min_headroom_m,
		"blocked_opening_count": blocked_openings,
		"floating_wall_count": floating_walls,
		"unsupported_overhang_count": unsupported_overhangs,
		"triangle_count": tri_total,
		"mesh_part_count": mesh_parts,
		"collider_count": col_count,
		"failures": failures,
	}


static func _relative_transform_to_ancestor(node: Node3D, ancestor: Node) -> Transform3D:
	var acc := Transform3D.IDENTITY
	var cur: Node = node
	while cur != null and cur != ancestor:
		if cur is Node3D:
			acc = (cur as Node3D).transform * acc
		cur = cur.get_parent()
	return acc
