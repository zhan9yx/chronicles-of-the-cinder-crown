extends RefCounted

## Systemic Urban Streetwall, Zoned Street & Focal Plaza Composition Solver (M2-06).
##
## Mirrors Rust `seed_core::urban_grammar` (Astra Master Blueprint §4.4 B/C):
## replaces the old 3-row x 12-bay 3.35m uniform rectangular grid with an
## architectural plaza & zoned frontage solver:
##   1. Lock entrances, main spine & carriage circulation corridors.
##   2. Anchor central focal centerpiece monument/fountain at plaza center.
##   3. Define concentric inlaid paving rings (`polar_plaza` UV center + outer apron).
##   4. Define perimeter enclosing streetwall / colonnade frontage arcs.
##   5. Place market stalls / district bays along perimeter arcs facing INWARD.
##   6. Place benches / seating on a concentric ring facing the focal centerpiece.
##   7. Place lamps & trade signposts rhythmically along entrances & seating rings.
##   8. Emit building-base foundation edging sockets (drains, planters, bollards, crates).
##   9. Reserve an open central combat/event circulation zone (never cluttered wall-to-wall).
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const BUDGETS := {
	"market_plaza": 16,
	"harbor_quay": 14,
	"sea_gate": 8,
	"inner_gate": 6,
	"west_gate": 8,
	"town_caravan_crossing": 12,
}
const VARIED_ROLES := ["display", "table", "workstation", "roadside_landmark", "sign", "prop", "lighting"]
const MAX_GAP_M := 0.01
const GATES := {
	"kit_mc01_sea_gate_arch": "sea_gate",
	"kit_mc14_inner_rampart_gate": "inner_gate",
	"kit_mc20_west_gate_ridge_wall": "west_gate",
}
## Element [0] is the canonical WorldPool zone tag consumed by SeedCityDresser.
## Subsequent entries encode `"category/role@base_profile"` indexed by `kind_index`.
const PROFILES := {
	"market_plaza": [
		"market",
		"prop/roadside_landmark@foundation",
		"furnishing/seat@supports",
		"furnishing/display@supports",
		"furnishing/table@supports",
		"prop/sign@supports",
		"prop/container@foundation",
		"furnishing/workstation@supports",
	],
	"harbor_quay": [
		"harbor",
		"prop/lighting@supports",
		"furnishing/decoration@supports",
		"furnishing/storage@supports",
		"furnishing/workstation@supports",
		"prop/lighting@foundation",
	],
	"sea_gate": [
		"harbor",
		"prop/lighting@supports",
		"furnishing/decoration@supports",
		"prop/lighting@foundation",
		"furnishing/storage@supports",
	],
	"inner_gate": [
		"inner_city",
		"prop/lighting@supports",
		"furnishing/storage@supports",
		"prop/roadside_landmark@foundation",
	],
	"west_gate": [
		"rural_outskirts",
		"prop/roadside_landmark@supports",
		"prop/decoration@supports",
		"prop/sign@supports",
		"prop/lighting@supports",
		"furnishing/workstation@supports",
	],
	"town_caravan_crossing": [
		"trade_route",
		"prop/roadside_landmark@supports",
		"prop/decoration@supports",
		"prop/sign@supports",
		"prop/prop@supports",
		"prop/roadside_landmark@foundation",
	],
}
const DISTRICT_ARCHETYPES := {
	"market_plaza": "market",
	"harbor_quay": "harbor",
	"sea_gate": "harbor",
	"inner_gate": "inner_city",
	"west_gate": "outskirts",
	"town_caravan_crossing": "village",
}

var _measured := {}
var _eligible := {}
var _pool: WorldPool
var _hydrator: RefCounted


func _init(hydrator: RefCounted, pool: WorldPool = null) -> void:
	_hydrator = hydrator
	_pool = pool if pool != null else WorldPool.shared()


func select(district: String, slot: String, kind_index: int, seed_value: int) -> Dictionary:
	if _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
		return {}
	if not PROFILES.has(district):
		return {}
	var profile: Array = PROFILES[district]
	var role_count: int = profile.size() - 1
	if role_count <= 0:
		return {}
	var zone_tag: String = str(profile[0])
	var raw_spec: String = str(profile[1 + posmod(kind_index, role_count)])
	var spec := _parse_role_spec(raw_spec)
	var picked := _select_for_spec(zone_tag, spec, slot, seed_value)
	if not picked.is_empty():
		return picked
	# Graceful semantic fallback across remaining roles in the SAME district zone
	# only if the primary role has zero hydrated/reviewed assets yet.
	for step in range(1, role_count):
		var alt_spec := _parse_role_spec(str(profile[1 + posmod(kind_index + step, role_count)]))
		picked = _select_for_spec(zone_tag, alt_spec, slot, seed_value)
		if not picked.is_empty():
			return picked
	return {}


static func _parse_role_spec(raw_spec: String) -> Dictionary:
	var cat_role: String = raw_spec.get_slice("@", 0)
	var base_profile: String = raw_spec.get_slice("@", 1) if raw_spec.contains("@") else "supports"
	return {
		"category": cat_role.get_slice("/", 0),
		"role": cat_role.get_slice("/", 1),
		"base_profile": base_profile,
	}


func _select_for_spec(zone_tag: String, spec: Dictionary, slot: String, seed_value: int) -> Dictionary:
	var query := {
		"category": spec.category,
		"role": spec.role,
		"zone": zone_tag,
		"mode": "socket",
		"surface": "ground",
		"alignment": "upright",
		"base_profile": spec.base_profile,
		"max_bounds_m": Vector3(3.0, 3.0, 3.0),
	}
	var key := "%d/%s/%s/%s@%s" % [seed_value, zone_tag, spec.category, spec.role, spec.base_profile]
	if not _eligible.has(key):
		var ids := PackedStringArray()
		for candidate: Dictionary in _pool.query_candidates(query):
			if candidate.get("reviewStatus") != "reviewed" or candidate.get("previewOnlyMesh", true) \
					or candidate.world.rarity == "unique" or _pool.world_mesh_route(candidate.assetId) != WorldPool.WORLD_MESH:
				continue
			var id: String = candidate.assetId
			if not _measured.has(id):
				_measured[id] = _measure(candidate)
			if not _measured[id].is_empty():
				ids.append(id)
		var limit := 3 if spec.role in VARIED_ROLES else 1
		if ids.size() > limit:
			var palette := PackedStringArray()
			for i in limit:
				query.candidate_ids = ids
				var pick: Dictionary = _pool.select_candidate(query, seed_value, "%s/%d" % [key, i])
				if pick.is_empty() or pick.assetId not in ids:
					return {}
				palette.append(pick.assetId)
				ids.remove_at(ids.find(pick.assetId))
			ids = palette
		_eligible[key] = ids
	if _eligible[key].is_empty():
		return {}
	query.candidate_ids = _eligible[key]
	var row: Dictionary = _pool.select_candidate(query, seed_value, slot)
	if row.is_empty() or row.assetId not in query.candidate_ids:
		return {}
	return _measured[row.assetId]


func _measure(row: Dictionary) -> Dictionary:
	var meta: Dictionary = _hydrator.call("get_formal_asset_metadata", row.assetId)
	if meta.get("entryId") != row.assetId or meta.get("category") != row.category \
			or meta.get("colliders", []).is_empty():
		return {}
	# Static batches cannot satisfy a fill port, animate a mechanism or simulate cloth.
	for key: String in ["fluidContainers", "fluidSources", "hydroRotors", "clothParts", "kineticParts"]:
		if not meta.get(key, []).is_empty():
			return {}
	var lo: Dictionary = meta.get("bounds", {}).get("min", {})
	var hi: Dictionary = meta.get("bounds", {}).get("max", {})
	var bottom := Vector3(lo.get("x", NAN), lo.get("y", NAN), lo.get("z", NAN))
	var top := Vector3(hi.get("x", NAN), hi.get("y", NAN), hi.get("z", NAN))
	var size := top - bottom
	if not bottom.is_finite() or not top.is_finite() or size[size.min_axis_index()] <= 0.0 \
			or size[size.max_axis_index()] > 3.0:
		return {}
	var reach := bottom.abs().max(top.abs())
	# Null means use the local slope/spacing policy. Native explicit threshold
	# queries require measured values and would exclude these default-policy rows.
	var slope: Variant = row.world.placement.slopeMaxDeg
	var spacing: Variant = row.world.placement.minSpacingM
	if spacing != null and spacing > 3.0:
		return {}
	return {
		"entry": row.assetId,
		"role": row.world.role,
		"min_y": bottom.y,
		"radius": maxf(Vector2(reach.x, reach.z).length(), 0.0 if spacing == null else spacing * 0.5),
		"max_slope": 6.0 if slope == null else minf(6.0, slope),
	}


static func anchors(plan: Dictionary) -> Dictionary:
	var result := {}
	for key: String in ["market_plaza", "harbor_quay"]:
		if plan.get("district_spawns", {}).has(key):
			result[key] = plan.district_spawns[key].pos
	for kit: Dictionary in plan.get("kit_placements", []):
		if GATES.has(kit.id):
			result[GATES[kit.id]] = kit.pos
	return result


## Public Plaza & Zoned Street Composition Solver (replaces legacy 3x12 3.35m grid).
## Returns the full architectural plan (focal anchor, paving rings, frontage arcs,
## reserved open combat/event zone, and ordered functional sockets).
static func compose_plaza_plan(district: String) -> Dictionary:
	match district:
		"market_plaza":
			return _compose_market_plaza()
		"harbor_quay":
			return _compose_harbor_quay()
		"sea_gate":
			return _compose_gate_forecourt("sea_gate", "harbor", 21.5, 13.0)
		"inner_gate":
			return _compose_gate_forecourt("inner_gate", "inner_city", 21.5, 13.0)
		"west_gate":
			return _compose_west_gate_checkpost()
		"town_caravan_crossing":
			return _compose_town_caravan_crossing()
		_:
			return _compose_gate_forecourt(district, "inner_city", 21.5, 13.0)


## Ordered architectural sockets consumed by SeedCityDresser and SeedRegionalStream.
## Zero uniform 3x12 grid loops — every slot is produced by `compose_plaza_plan`.
static func frontage(district: String) -> Array[Dictionary]:
	var plan := compose_plaza_plan(district)
	var slots: Array[Dictionary] = []
	for slot: Dictionary in plan.get("slots", []):
		slots.append(slot)
	return slots


static func _yaw_toward(from_xz: Vector2, to_xz: Vector2) -> float:
	var d := to_xz - from_xz
	if d.length_squared() < 1e-6:
		return 0.0
	return atan2(d.x, d.y)


static func _make_slot(
	id: String,
	offset: Vector2,
	yaw: float,
	kind_index: int,
	slot_role: String,
	surface_zone: String,
	ring_id: String,
	facing_target: Vector2
) -> Dictionary:
	return {
		"id": id,
		"offset": offset,
		"yaw": yaw,
		"kind_index": kind_index,
		"slot_role": slot_role,
		"surface_zone": surface_zone,
		"ring_id": ring_id,
		"facing_target": facing_target,
	}


## Greyharbor Market Plaza: 9-step focal fountain/monument plaza composition.
## Anchored in the sunlit forecourt south of `v1_market_arcade` (`dx:-24..-8, dz:-34..-22`),
## strictly clear of the spawn cross, ceremonial spine, and arcade doorways while
## preserving an open central combat/event medallion around the centerpiece.
static func _compose_market_plaza() -> Dictionary:
	var center := Vector2(-19.5, -12.2)
	var slots: Array[Dictionary] = []

	# Step 2: Central focal monument/fountain centerpiece facing arriving player (+Z)
	slots.append(_make_slot(
		"m2_market_focal_centerpiece",
		center,
		0.0,
		0,
		"focal_centerpiece",
		"plaza",
		"focal",
		Vector2(0.0, 0.0)
	))

	# Step 6: Concentric seating ring (r = 5.6-5.8m) facing strictly INWARD toward focal center
	# Leaves the open central combat/event circulation zone (r = 2.0..4.4m) 100% clear even with full prop radii!
	var seating_pts: Array[Vector2] = [
		Vector2(-19.5, -17.8),
		Vector2(-15.1, -15.9),
		Vector2(-13.9, -13.2),
		Vector2(-23.9, -15.9),
	]
	for i in seating_pts.size():
		var pt := seating_pts[i]
		slots.append(_make_slot(
			"m2_market_seat_ring_%d" % i,
			pt,
			_yaw_toward(pt, center),
			1,
			"seating",
			"plaza",
			"seating_ring",
			center
		))

	# Step 8 (Priority placement along real arcade wall base): Building-base foundation edging
	# sockets tucked cleanly outside v1_market_arcade's padded door clearance apron so walls
	# never sit raw on bare stone slabs.
	var edge_pts: Array[Dictionary] = [
		{"pos": Vector2(-10.5, -17.0), "target": center},
		{"pos": Vector2(-29.2, -25.2), "target": Vector2(-34.0, -25.2)},
		{"pos": Vector2(-29.2, -29.8), "target": Vector2(-34.0, -29.8)},
	]
	for i in edge_pts.size():
		var pt: Vector2 = edge_pts[i].pos
		var tgt: Vector2 = edge_pts[i].target
		slots.append(_make_slot(
			"m2_market_foundation_edge_%d" % i,
			pt,
			_yaw_toward(pt, tgt),
			5,
			"foundation_edge",
			"frontage",
			"foundation_edge",
			tgt
		))

	# Step 5: Perimeter frontage-aligned market stalls facing INWARD toward shopper corridors
	# West colonnade arc (facing east +X inward toward focal center)
	var west_stalls: Array[Dictionary] = [
		{"pos": Vector2(-30.0, -20.5), "kind": 2},
		{"pos": Vector2(-30.0, -15.5), "kind": 3},
		{"pos": Vector2(-30.0, -10.5), "kind": 2},
		{"pos": Vector2(-30.0, -6.0), "kind": 6},
	]
	for i in west_stalls.size():
		var pt: Vector2 = west_stalls[i].pos
		slots.append(_make_slot(
			"m2_market_west_arc_stall_%d" % i,
			pt,
			_yaw_toward(pt, Vector2(center.x, pt.y)),
			int(west_stalls[i].kind),
			"perimeter_stall",
			"frontage",
			"west_colonnade_arc",
			Vector2(center.x, pt.y)
		))

	# East promenade & South-west arcade stalls (facing inward toward shopper promenade)
	var north_east_stalls: Array[Dictionary] = [
		{"pos": Vector2(21.5, -24.5), "kind": 2, "target": Vector2(10.0, -24.5)},
		{"pos": Vector2(22.5, -28.5), "kind": 3, "target": Vector2(10.0, -28.5)},
		{"pos": Vector2(-19.5, -39.0), "kind": 2, "target": Vector2(-19.5, -45.0)},
		{"pos": Vector2(-13.5, -39.0), "kind": 6, "target": Vector2(-13.5, -45.0)},
	]
	for i in north_east_stalls.size():
		var rec := north_east_stalls[i]
		var pt: Vector2 = rec.pos
		var tgt: Vector2 = rec.target
		slots.append(_make_slot(
			"m2_market_east_arc_stall_%d" % i,
			pt,
			_yaw_toward(pt, tgt),
			int(rec.kind),
			"perimeter_stall",
			"frontage",
			"east_promenade_arc",
			tgt
		))

	# Step 7: Rhythmic entrance & seating-ring lamp/signpost sockets
	var lamp_pts: Array[Vector2] = [
		Vector2(-10.8, -14.0),
		Vector2(-26.8, -15.0),
	]
	for i in lamp_pts.size():
		var pt := lamp_pts[i]
		slots.append(_make_slot(
			"m2_market_lamp_ring_%d" % i,
			pt,
			_yaw_toward(pt, center),
			4,
			"lamp",
			"plaza",
			"lamp_ring",
			center
		))

	# Outer market promenade overflow arc (if any inner slot collides with dynamic props)
	var outer_stalls: Array[Dictionary] = [
		{"pos": Vector2(-24.5, -42.5), "kind": 2, "role": "perimeter_stall", "target": center},
		{"pos": Vector2(-18.5, -42.5), "kind": 3, "role": "perimeter_stall", "target": center},
		{"pos": Vector2(-12.5, -42.5), "kind": 6, "role": "perimeter_stall", "target": center},
		{"pos": Vector2(-6.5, -42.5), "kind": 4, "role": "lamp", "target": center},
		{"pos": Vector2(28.5, -24.5), "kind": 5, "role": "foundation_edge", "target": Vector2(14.0, -24.5)},
		{"pos": Vector2(28.5, -29.5), "kind": 2, "role": "perimeter_stall", "target": Vector2(14.0, -29.5)},
	]
	for i in outer_stalls.size():
		var rec := outer_stalls[i]
		var pt: Vector2 = rec.pos
		var tgt: Vector2 = rec.target
		slots.append(_make_slot(
			"m2_market_outer_promenade_%d" % i,
			pt,
			_yaw_toward(pt, tgt),
			int(rec.kind),
			str(rec.role),
			"frontage",
			"outer_promenade",
			tgt
		))

	return {
		"district": "market_plaza",
		"archetype": "market",
		"plaza_center": center,
		"reserved_event_ring": {"center": center, "inner_r": 2.0, "outer_r": 4.4},
		"paving_rings": [
			{
				"id": "focal_medallion",
				"inner_r": 0.0,
				"outer_r": 2.0,
				"uv_mode": "polar_plaza",
				"surface_zone": "plaza",
				"surface_zone_id": 8,
				"kit_primary": 15,
				"kit_primary_id": "plaza_mosaic_ashlar",
				"kit_secondary": 6,
				"kit_secondary_id": "ashlar_ceremonial",
				"blend_weight": 0.18,
				"inlay_elevation_m": 0.009,
			},
			{
				"id": "inner_promenade",
				"inner_r": 2.0,
				"outer_r": 4.4,
				"uv_mode": "polar_plaza",
				"surface_zone": "plaza",
				"surface_zone_id": 8,
				"kit_primary": 6,
				"kit_primary_id": "ashlar_ceremonial",
				"kit_secondary": 15,
				"kit_secondary_id": "plaza_mosaic_ashlar",
				"blend_weight": 0.22,
				"inlay_elevation_m": 0.008,
			},
			{
				"id": "seating_ring",
				"inner_r": 4.4,
				"outer_r": 6.8,
				"uv_mode": "radial_mosaic",
				"surface_zone": "plaza",
				"surface_zone_id": 8,
				"kit_primary": 15,
				"kit_primary_id": "plaza_mosaic_ashlar",
				"kit_secondary": 13,
				"kit_secondary_id": "sidewalk_flagstone",
				"blend_weight": 0.30,
				"inlay_elevation_m": 0.008,
			},
			{
				"id": "market_apron",
				"inner_r": 6.8,
				"outer_r": 14.5,
				"uv_mode": "cobble_apron",
				"surface_zone": "frontage",
				"surface_zone_id": 7,
				"kit_primary": 14,
				"kit_primary_id": "frontage_apron_tile",
				"kit_secondary": 7,
				"kit_secondary_id": "cobble_commercial",
				"blend_weight": 0.35,
				"inlay_elevation_m": 0.007,
			},
		],
		"frontage_arcs": [
			{
				"id": "north_arcade_arc",
				"story_min": 3,
				"story_max": 5,
				"has_colonnade": true,
				"inward_normal": Vector2(0.0, 1.0),
				"start": Vector2(-45.0, -33.5),
				"end": Vector2(8.0, -33.5),
				"bays": [
					{
						"bay_id": "v5_arc_north_w",
						"entry_id": "mc11_lower_town_arcaded_shophouse",
						"offset": Vector2(-38.7, -33.5),
						"yaw": 0.0,
						"stories": 4,
					},
					{
						"bay_id": "v5_arc_north_e",
						"entry_id": "c9_blp_corner_horology_branch",
						"offset": Vector2(1.5, -32.5),
						"yaw": 0.0,
						"stories": 4,
					},
				],
			},
			{
				"id": "west_colonnade_arc",
				"story_min": 3,
				"story_max": 5,
				"has_colonnade": true,
				"inward_normal": Vector2(1.0, 0.0),
				"start": Vector2(-38.5, -22.0),
				"end": Vector2(-39.0, 2.0),
				"bays": [
					{
						"bay_id": "v5_arc_west_n",
						"entry_id": "c9_cap_dc_vaulted_grain_arcade",
						"offset": Vector2(-49.8, -28.0),
						"yaw": PI * 0.5,
						"stories": 3,
					},
					{
						"bay_id": "v5_arc_west_s",
						"entry_id": "c9_blp_brickoven_bakery_branch",
						"offset": Vector2(-42.6, 0.0),
						"yaw": PI * 0.5,
						"stories": 4,
					},
				],
			},
			{
				"id": "east_promenade_arc",
				"story_min": 3,
				"story_max": 5,
				"has_colonnade": true,
				"inward_normal": Vector2(-1.0, 0.0),
				"start": Vector2(30.2, -34.0),
				"end": Vector2(28.5, 12.0),
				"bays": [
					{
						"bay_id": "v5_arc_east_n",
						"entry_id": "c9_cap_iv_stone_vault_alehall",
						"offset": Vector2(30.2, -28.5),
						"yaw": -PI * 0.5,
						"stories": 3,
					},
					{
						"bay_id": "v5_arc_east_s",
						"entry_id": "c1_prem_bridgehead_stone_general_shop",
						"offset": Vector2(28.5, 5.5),
						"yaw": -PI * 0.5,
						"stories": 3,
					},
				],
			},
		],
		"life_clusters": [
			{
				"id": "v5_cluster_central_civic",
				"kind": "central_civic",
				"arc_id": "focal_center",
				"members": [
					{"id": "v5_cc_landmark", "role": "central_landmark", "entry_id": "c8_str_sundial_shadow_altar", "offset": center, "yaw": 0.0, "shared_with_focal_slot": true},
					{"id": "v5_cc_bench_w", "role": "social_seating", "entry_id": "c9_exh_wrought_seaview_bench", "offset": Vector2(-25.4, -10.2), "yaw": _yaw_toward(Vector2(-25.4, -10.2), center)},
					{"id": "v5_cc_bench_se", "role": "social_seating", "entry_id": "c10_urb_stoneslab_alley_bench", "offset": Vector2(-15.2, -8.0), "yaw": _yaw_toward(Vector2(-15.2, -8.0), center)},
					{"id": "v5_cc_lantern_s", "role": "street_lantern", "entry_id": "c9_exh_castiron_promenade_lamp", "offset": Vector2(-19.5, -3.4), "yaw": _yaw_toward(Vector2(-19.5, -3.4), center)},
					{"id": "v5_cc_planter_n", "role": "planter", "entry_id": "c10_urb_claypot_geranium_box", "offset": Vector2(-22.2, -18.6), "yaw": _yaw_toward(Vector2(-22.2, -18.6), center)},
				],
			},
			{
				"id": "v5_cluster_west_produce_stall",
				"kind": "merchant_stall",
				"arc_id": "west_colonnade_arc",
				"members": [
					{"id": "v5_wp_stall", "role": "merchant_stall", "entry_id": "c10_urb_slanted_veggie_stall", "offset": Vector2(-24.8, -3.2), "yaw": PI},
					{"id": "v5_wp_awning", "role": "striped_awning", "entry_id": "c10_urb_striped_market_awning", "offset": Vector2(-22.2, -3.2), "yaw": PI},
					{"id": "v5_wp_shelving", "role": "shelving", "entry_id": "fnd_edge_greengrocer_slanted_produce_bins", "offset": Vector2(-24.4, -0.4), "yaw": PI},
					{"id": "v5_wp_crates", "role": "crates", "entry_id": "c10_urb_roped_cargo_crate_pile", "offset": Vector2(-21.6, -0.4), "yaw": PI},
					{"id": "v5_wp_signage", "role": "signage", "entry_id": "c9_exh_wrought_shop_signpost", "offset": Vector2(-19.4, -0.4), "yaw": PI},
				],
			},
			{
				"id": "v5_cluster_west_curio_stall",
				"kind": "merchant_stall",
				"arc_id": "west_colonnade_arc",
				"members": [
					{"id": "v5_wc_stall", "role": "merchant_stall", "entry_id": "c8_str_pottery_wicker_stall", "offset": Vector2(-29.8, -2.8), "yaw": PI * 0.5},
					{"id": "v5_wc_awning", "role": "striped_awning", "entry_id": "c10_urb_striped_market_awning", "offset": Vector2(-32.3, -2.8), "yaw": PI * 0.5},
					{"id": "v5_wc_shelving", "role": "shelving", "entry_id": "c10_urb_cloth_bolt_upright_rack", "offset": Vector2(-31.8, -0.4), "yaw": PI * 0.5},
					{"id": "v5_wc_crates", "role": "crates", "entry_id": "c10_urb_burlap_grain_pallet", "offset": Vector2(-27.2, -3.6), "yaw": PI * 0.5},
					{"id": "v5_wc_signage", "role": "signage", "entry_id": "fnd_edge_bakery_chalkboard_bread_basket", "offset": Vector2(-27.4, -0.8), "yaw": PI * 0.5},
				],
			},
			{
				"id": "v5_cluster_east_bazaar_stall",
				"kind": "merchant_stall",
				"arc_id": "east_promenade_arc",
				"members": [
					{"id": "v5_eb_stall", "role": "merchant_stall", "entry_id": "c10_urb_bamboo_redfruit_stand", "offset": Vector2(19.2, -2.5), "yaw": -PI * 0.5},
					{"id": "v5_eb_awning", "role": "striped_awning", "entry_id": "c10_urb_striped_market_awning", "offset": Vector2(22.0, -2.5), "yaw": -PI * 0.5},
					{"id": "v5_eb_shelving", "role": "shelving", "entry_id": "c1_furn_tiered_curio_display_shelf", "offset": Vector2(21.8, -0.2), "yaw": -PI * 0.5},
					{"id": "v5_eb_crates", "role": "crates", "entry_id": "fnd_edge_rope_bound_crates_pallet", "offset": Vector2(18.8, -5.2), "yaw": -PI * 0.5},
					{"id": "v5_eb_signage", "role": "signage", "entry_id": "u_sec_street_notice_plinth_stone", "offset": Vector2(17.2, -0.6), "yaw": -PI * 0.5},
				],
			},
			{
				"id": "v5_cluster_nw_tree_grove",
				"kind": "tree_shade_grove",
				"arc_id": "north_arcade_arc",
				"members": [
					{"id": "v5_nw_treepit", "role": "tree_pit", "entry_id": "u_sec_treepit_raised_granite_collar", "offset": Vector2(-34.2, -24.8), "yaw": 0.0},
					{"id": "v5_nw_canopy", "role": "canopy_tree", "entry_id": "eco_can_broadleaf_edge_sapling_trio", "offset": Vector2(-34.2, -24.8), "yaw": 0.4, "co_seated": true},
					{"id": "v5_nw_bench", "role": "bench", "entry_id": "c10_urb_stoneslab_alley_bench", "offset": Vector2(-37.0, -24.8), "yaw": PI * 0.5},
					{"id": "v5_nw_lantern", "role": "street_lantern", "entry_id": "c10_urb_twinarm_iron_lamppost", "offset": Vector2(-37.0, -27.0), "yaw": 0.0},
					{"id": "v5_nw_planter", "role": "planter", "entry_id": "c10_urb_stone_step_planter_pair", "offset": Vector2(-31.6, -25.4), "yaw": 0.0},
				],
			},
			{
				"id": "v5_cluster_ne_tree_grove",
				"kind": "tree_shade_grove",
				"arc_id": "north_arcade_arc",
				"members": [
					{"id": "v5_ne_treepit", "role": "tree_pit", "entry_id": "u_sec_treepit_iron_grille_square", "offset": Vector2(-3.5, -21.4), "yaw": 0.0},
					{"id": "v5_ne_canopy", "role": "canopy_tree", "entry_id": "eco_can_birch_grove_slender_clump", "offset": Vector2(-3.5, -21.4), "yaw": 1.1, "co_seated": true},
					{"id": "v5_ne_bench", "role": "bench", "entry_id": "c9_exh_wrought_seaview_bench", "offset": Vector2(-0.6, -21.4), "yaw": -PI * 0.5},
					{"id": "v5_ne_lantern", "role": "street_lantern", "entry_id": "mc_lit_single_arm_iron_streetlamp", "offset": Vector2(-3.5, -19.0), "yaw": 0.0},
					{"id": "v5_ne_planter", "role": "planter", "entry_id": "u_sec_planter_low_ashlar_hedgebox", "offset": Vector2(-0.4, -18.5), "yaw": 0.0},
				],
			},
			{
				"id": "v5_cluster_north_shopfront",
				"kind": "shopfront_threshold",
				"arc_id": "north_arcade_arc",
				"members": [
					{"id": "v5_ns_stoop", "role": "stoop", "entry_id": "u_sec_curb_step_double_civic", "offset": Vector2(1.5, -25.0), "yaw": 0.0},
					{"id": "v5_ns_display", "role": "display_stand", "entry_id": "fnd_edge_bookshop_outdoor_folio_cart", "offset": Vector2(4.4, -25.0), "yaw": 0.0},
					{"id": "v5_ns_alcove", "role": "waiting_alcove", "entry_id": "fnd_edge_cafe_bistro_table_two_chairs", "offset": Vector2(-1.6, -25.0), "yaw": 0.0},
					{"id": "v5_ns_planter", "role": "planter", "entry_id": "fnd_edge_guild_banner_planter_pair", "offset": Vector2(7.2, -25.0), "yaw": 0.0},
				],
			},
			{
				"id": "v5_cluster_east_shopfront",
				"kind": "shopfront_threshold",
				"arc_id": "east_promenade_arc",
				"members": [
					{"id": "v5_es_stoop", "role": "stoop", "entry_id": "c8_str_wallbase_planter_steps", "offset": Vector2(20.6, 5.5), "yaw": -PI * 0.5},
					{"id": "v5_es_display", "role": "display_stand", "entry_id": "fnd_edge_potter_terracotta_amphora_group", "offset": Vector2(20.4, 8.4), "yaw": -PI * 0.5},
					{"id": "v5_es_alcove", "role": "waiting_alcove", "entry_id": "c9_exh_parasol_cafe_table_set", "offset": Vector2(20.2, 2.2), "yaw": -PI * 0.5},
					{"id": "v5_es_lantern", "role": "street_lantern", "entry_id": "mc_lit_single_arm_iron_streetlamp", "offset": Vector2(17.8, 8.2), "yaw": -PI * 0.5},
				],
			},
		],
		"slots": slots,
	}


## Harbor Quay: Waterfront wharf beacon, mooring bollards, cargo staging pockets & haulage lanes.
static func _compose_harbor_quay() -> Dictionary:
	var center := Vector2(18.0, 0.0)
	var slots: Array[Dictionary] = []

	# Quay focal harbor fire-bowl / lantern marker off the haulage centerline
	slots.append(_make_slot(
		"m2_harbor_focal_beacon",
		Vector2(18.0, -7.5),
		-PI * 0.5,
		0,
		"focal_centerpiece",
		"quay",
		"focal",
		Vector2(0.0, -7.5)
	))

	# Paired quay mooring bollards & quay lamps facing the water apron (-X)
	var quay_line_z: Array[float] = [-16.0, -11.5, 7.0, 12.0, 17.5, -21.5]
	for i in quay_line_z.size():
		var z := quay_line_z[i]
		slots.append(_make_slot(
			"m2_harbor_bollard_%d" % i,
			Vector2(10.5, z),
			-PI * 0.5,
			1 if i % 2 == 0 else 4,
			"foundation_edge" if i % 2 == 0 else "lamp",
			"quay",
			"quay_edge_arc",
			Vector2(0.0, z)
		))

	# Warehouse apron cargo pockets & handcart bays along eastern frontage facing the quay (-X)
	var cargo_pockets: Array[Dictionary] = [
		{"pos": Vector2(21.5, -14.5), "kind": 2},
		{"pos": Vector2(21.5, -8.5), "kind": 3},
		{"pos": Vector2(21.5, 8.5), "kind": 2},
		{"pos": Vector2(21.5, 14.5), "kind": 3},
		{"pos": Vector2(27.5, -17.5), "kind": 2},
		{"pos": Vector2(27.5, -11.5), "kind": 4},
		{"pos": Vector2(27.5, 11.5), "kind": 2},
		{"pos": Vector2(27.5, 17.5), "kind": 3},
		{"pos": Vector2(15.5, -24.0), "kind": 2},
		{"pos": Vector2(15.5, 21.5), "kind": 2},
		{"pos": Vector2(27.5, -24.0), "kind": 1},
		{"pos": Vector2(27.5, 24.0), "kind": 1},
	]
	for i in cargo_pockets.size():
		var rec := cargo_pockets[i]
		var pt: Vector2 = rec.pos
		slots.append(_make_slot(
			"m2_harbor_cargo_bay_%d" % i,
			pt,
			-PI * 0.5,
			int(rec.kind),
			"cargo_bay",
			"frontage",
			"warehouse_frontage_arc",
			Vector2(10.0, pt.y)
		))

	return {
		"district": "harbor_quay",
		"archetype": "harbor",
		"plaza_center": center,
		"reserved_event_ring": {"center": center, "inner_r": 0.0, "outer_r": 5.0},
		"paving_rings": [
			{"id": "quay_apron", "inner_r": 0.0, "outer_r": 12.0, "uv_mode": "ashlar_coursed", "surface_zone": "quay"},
		],
		"frontage_arcs": [
			{"id": "warehouse_frontage_arc", "story_min": 2, "story_max": 3, "has_colonnade": false, "inward_normal": Vector2(-1.0, 0.0)},
		],
		"slots": slots,
	}


## Symmetric ceremonial gate forecourt flanking the central arch & carriage corridor.
static func _compose_gate_forecourt(district: String, archetype: String, flank_x: float, start_z: float) -> Dictionary:
	var slots: Array[Dictionary] = []
	var pairs: Array[Dictionary] = [
		{"x": flank_x, "z": start_z, "kind": 0, "role": "lamp"},
		{"x": flank_x + 4.2, "z": start_z + 1.5, "kind": 1, "role": "foundation_edge"},
		{"x": flank_x + 8.5, "z": start_z + 3.0, "kind": 2, "role": "lamp"},
		{"x": flank_x + 2.0, "z": start_z + 7.2, "kind": 3, "role": "foundation_edge"},
		{"x": flank_x + 7.5, "z": start_z + 8.5, "kind": 1, "role": "foundation_edge"},
		{"x": flank_x + 12.5, "z": start_z + 4.0, "kind": 0, "role": "lamp"},
	]
	for i in pairs.size():
		var rec := pairs[i]
		for side: int in [-1, 1]:
			var pt := Vector2(float(side) * float(rec.x), float(rec.z))
			slots.append(_make_slot(
				"m2_%s_flank_%d_%s" % [district, i, "W" if side < 0 else "E"],
				pt,
				_yaw_toward(pt, Vector2(0.0, pt.y)),
				int(rec.kind),
				str(rec.role),
				"frontage",
				"gate_forecourt_flank",
				Vector2(0.0, pt.y)
			))
	return {
		"district": district,
		"archetype": archetype,
		"plaza_center": Vector2(0.0, start_z + 4.0),
		"reserved_event_ring": {"center": Vector2(0.0, start_z + 4.0), "inner_r": 0.0, "outer_r": 8.0},
		"paving_rings": [
			{"id": "gate_apron", "inner_r": 0.0, "outer_r": 12.0, "uv_mode": "ashlar_coursed", "surface_zone": "plaza"},
		],
		"frontage_arcs": [
			{"id": "gate_forecourt_flank", "story_min": 2, "story_max": 4, "has_colonnade": false, "inward_normal": Vector2(0.0, 1.0)},
		],
		"slots": slots,
	}


## West Gate Outskirts Caravan Checkpost: road-flanking traveler benches, hitching rails & wayposts.
static func _compose_west_gate_checkpost() -> Dictionary:
	var slots: Array[Dictionary] = []
	var stations: Array[Dictionary] = [
		{"x": -22.0, "z": 12.5, "kind": 2, "role": "signage"},
		{"x": -26.5, "z": 13.0, "kind": 0, "role": "seating"},
		{"x": -31.5, "z": 13.5, "kind": 1, "role": "foundation_edge"},
		{"x": -36.5, "z": 14.0, "kind": 3, "role": "lamp"},
		{"x": -24.5, "z": 19.0, "kind": 4, "role": "foundation_edge"},
		{"x": -31.0, "z": 19.5, "kind": 0, "role": "perimeter_stall"},
	]
	for i in stations.size():
		var rec := stations[i]
		for side: int in [-1, 1]:
			var pt := Vector2(float(rec.x), float(side) * float(rec.z))
			slots.append(_make_slot(
				"m2_west_gate_station_%d_%s" % [i, "N" if side < 0 else "S"],
				pt,
				_yaw_toward(pt, Vector2(pt.x, 0.0)),
				int(rec.kind),
				str(rec.role),
				"shoulder",
				"caravan_approach_verge",
				Vector2(pt.x, 0.0)
			))
	return {
		"district": "west_gate",
		"archetype": "outskirts",
		"plaza_center": Vector2(-28.0, 0.0),
		"reserved_event_ring": {"center": Vector2(-28.0, 0.0), "inner_r": 0.0, "outer_r": 6.0},
		"paving_rings": [
			{"id": "checkpost_verge", "inner_r": 0.0, "outer_r": 10.0, "uv_mode": "cobble_apron", "surface_zone": "shoulder"},
		],
		"frontage_arcs": [
			{"id": "caravan_approach_verge", "story_min": 1, "story_max": 2, "has_colonnade": false, "inward_normal": Vector2(0.0, 1.0)},
		],
		"slots": slots,
	}


## Procedural Town Caravan Crossing: crossroads waypost green + facing roadside market pockets.
static func _compose_town_caravan_crossing() -> Dictionary:
	var slots: Array[Dictionary] = []
	var bays: Array[Dictionary] = [
		{"x": -11.5, "z": 7.6, "kind": 4, "role": "focal_centerpiece"},
		{"x": -6.8, "z": 7.8, "kind": 0, "role": "perimeter_stall"},
		{"x": -2.2, "z": 8.2, "kind": 1, "role": "foundation_edge"},
		{"x": 2.6, "z": 8.2, "kind": 0, "role": "seating"},
		{"x": 7.4, "z": 7.8, "kind": 2, "role": "signage"},
		{"x": 12.0, "z": 8.0, "kind": 3, "role": "cargo_bay"},
		{"x": -9.5, "z": 10.4, "kind": 3, "role": "cargo_bay"},
		{"x": -4.2, "z": 10.6, "kind": 0, "role": "perimeter_stall"},
		{"x": 1.2, "z": 10.6, "kind": 1, "role": "foundation_edge"},
		{"x": 6.5, "z": 10.4, "kind": 0, "role": "seating"},
		{"x": 11.8, "z": 10.5, "kind": 4, "role": "focal_centerpiece"},
		{"x": -14.5, "z": 8.4, "kind": 1, "role": "foundation_edge"},
	]
	for i in bays.size():
		var rec := bays[i]
		for side: int in [-1, 1]:
			var pt := Vector2(float(rec.x), float(side) * float(rec.z))
			var yaw := PI if side > 0 else 0.0
			slots.append(_make_slot(
				"m2_town_crossing_%d_%s" % [i, "N" if side < 0 else "S"],
				pt,
				yaw,
				int(rec.kind),
				str(rec.role),
				"frontage",
				"town_roadside_arc",
				Vector2(pt.x, 0.0)
			))
	return {
		"district": "town_caravan_crossing",
		"archetype": "village",
		"plaza_center": Vector2.ZERO,
		"reserved_event_ring": {"center": Vector2.ZERO, "inner_r": 0.0, "outer_r": 5.5},
		"paving_rings": [
			{"id": "crossing_green", "inner_r": 0.0, "outer_r": 7.0, "uv_mode": "cobble_apron", "surface_zone": "plaza"},
		],
		"frontage_arcs": [
			{"id": "town_roadside_arc", "story_min": 1, "story_max": 2, "has_colonnade": false, "inward_normal": Vector2(0.0, 1.0)},
		],
		"slots": slots,
	}


static func clears_doors(point: Vector3, radius: float, buildings: Array) -> bool:
	for rect: Dictionary in buildings:
		if absf(point.y - float(rect.y)) > 4.0:
			continue
		# Keep an approach strip on all four sides, including offset doors
		# on a facade without a surveyed entrance socket.
		var x := clampf(point.x, rect.x0, rect.x1)
		var z := clampf(point.z, rect.z0, rect.z1)
		if Vector2(point.x - x, point.z - z).length() < radius + 1.6:
			return false
	return true
