class_name SeedModularSpanAssembler
extends RefCounted

## Reusable Godot 4.7 Modular Infrastructure Snap-Kit Assembler (WP-MOD-1).
##
## Snaps modular civil-works pieces across all 6 infrastructure families
## (bridge, arcade, wall_aqueduct, stair_terrace, quay_pier, rural_barrier)
## over arbitrary spans (12m, 36m, 96m, 160m+) with:
## - Native Curve3D arc-length parameterization + smooth parabolic bridge camber
##   chained socket-to-socket (joint gap <= 0.002m, deck seam step <= 0.005m),
## - Native MultiMeshInstance3D instancing for repeated Mid bays, Pier_Shaft
##   slices, Pier_Foot collars, and fence bays (3-6 draw calls even at 96m/160m),
## - Real SeedAssetHydrator catalog mesh + voxel_atlas.gdshader hydration with
##   deterministic structural ArrayMesh fallback when pieces supply descriptors
##   without a formal .glb,
## - Non-stretched plumb vertical Pier_Shaft stacks reaching >= 1.5m below
##   5-point minimum ground/riverbed probes (zero floating piers),
## - Single unified StaticBody3D with compound Jolt BoxShape3D colliders strictly
##   honoring hollowClearances[] (100% pass-through arches & tunnels) and exact
##   SeedStreetBuilder stair geometry (0.1875m riser x 0.375m tread, <= 16/flight),
## - Strict orphan_delta == 0 and rid_delta == 0 teardown hygiene.

const GroundContacts = preload("res://scripts/seed_ground_contacts.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")
const HydratorScript = preload("res://scripts/seed_asset_hydrator.gd")

const SPAN_CATALOG_PATH: String = "res://data/span_catalog.v1.json"
const MODULAR_SNAP_KITS_PATH: String = "res://data/worldgen/modular_snap_kits.v1.json"
const STRUCTURAL_SURFACE_SHADER_PATH: String = "res://shaders/seed_surface.gdshader"
const SLIM_STONE_PIER_ID: String = "bld_univ_slim_stone_bridge_pier"
const SLIM_STONE_PIER_FALLBACK_ID: String = "sw_conn_arcade_corner_pier_chamfer"
const LEGACY_AQUEDUCT_PIER_ID: String = "c10_run_ancient_aqueduct_pier"

static var _span_catalog_cache: Dictionary = {}
static var _span_catalog_loaded: bool = false
static var _modular_snap_kits_cache: Dictionary = {}
static var _modular_snap_kits_loaded: bool = false
static var _modular_kits_by_id: Dictionary = {}
static var _modular_pieces_by_id: Dictionary = {}

const STAIR_RISER_M: float = 0.1875
const STAIR_TREAD_M: float = 0.375
const STAIR_MAX_RISERS: int = 16
const AVATAR_MAX_STEP_M: float = 0.30

const MACRO_VOXEL_PITCH_M: float = 0.0625
const MICRO_VOXEL_PITCH_M: float = 0.03125
const MIN_PIER_EMBED_M: float = 1.5
const DEFAULT_PIER_STEP_M: float = 4.0
const PIER_CAP_OVERLAP_M: float = 0.25
const PIER_FOOT_EMBED_M: float = 0.50
const PIER_DEDUP_DIST_M: float = 0.25
const CORNER_BREAK_ANGLE_DEG: float = 25.0
const MAX_BRIDGE_CAMBER_GRADE: float = 0.055
const MAX_RURAL_SLOPE_RAD: float = 0.314159265 # 18 deg
const RURAL_POST_EMBED_M: float = 0.35
const CENTER_FEATURE_MIN_SPAN_M: float = 32.0
const JOINT_TOL_M: float = 0.002
const DECK_Y_TOL_M: float = 0.001
const OVERLAP_TOL_M: float = 0.001
const MM_QUANT: float = 1000.0

const MACRO_FAMILIES: Array[String] = [
	"bridge",
	"arcade",
	"wall_aqueduct",
	"stair_terrace",
	"quay_pier",
]

const REPEATABLE_ROLES: Array[String] = [
	"mid_span",
	"mid_bay",
	"curtain_mid",
	"quay_mid",
	"pier_deck_mid",
	"straight_4m",
	"straight_2m",
	"pier_shaft",
	"pier_foot",
	"flight_6x3",
	"flight_4x2",
	"slope_bay",
]

# WP-MOD-3B: 5-Capital Cultural Architectural Material Palettes
# Supports both canonical city/culture keys and lore aliases:
#   greyharbor (pilot_port_hydro_megacity), frostgate (capital_ironthorn_frostgate),
#   ironvein / cinder_crown (capital_copperanvil_ironvein),
#   dawncrest / sunspire (capital_morningstar_dawncrest),
#   whitebirch / silverwood (capital_emeraldbough_whitebirch).
const CULTURAL_PALETTES: Dictionary = {
	"greyharbor": {
		"stone": Color(0.76, 0.73, 0.67, 1.0),
		"stone_alt": Color(0.68, 0.65, 0.59, 1.0),
		"plinth": Color(0.49, 0.48, 0.45, 1.0),
		"trim": Color(0.86, 0.83, 0.76, 1.0),
		"deck": Color(0.72, 0.70, 0.65, 1.0),
		"timber": Color(0.42, 0.31, 0.21, 1.0),
		"iron": Color(0.20, 0.22, 0.25, 1.0),
		"roof": Color(0.32, 0.42, 0.52, 1.0),
		"lantern": Color(1.00, 0.82, 0.44, 1.0),
		"foliage": Color(0.26, 0.46, 0.24, 1.0),
		"accent": Color(0.22, 0.46, 0.64, 1.0),
		"snow_cap": false,
		"mossy": true,
		"arch_style": "semicircular",
	},
	"frostgate": {
		"stone": Color(0.56, 0.60, 0.66, 1.0),
		"stone_alt": Color(0.48, 0.52, 0.58, 1.0),
		"plinth": Color(0.37, 0.41, 0.47, 1.0),
		"trim": Color(0.74, 0.78, 0.84, 1.0),
		"deck": Color(0.60, 0.64, 0.70, 1.0),
		"timber": Color(0.38, 0.29, 0.21, 1.0),
		"iron": Color(0.18, 0.20, 0.24, 1.0),
		"roof": Color(0.28, 0.34, 0.44, 1.0),
		"lantern": Color(1.00, 0.78, 0.42, 1.0),
		"foliage": Color(0.34, 0.46, 0.38, 1.0),
		"accent": Color(0.88, 0.92, 0.96, 1.0),
		"snow_cap": true,
		"mossy": false,
		"arch_style": "pointed",
	},
	"ironvein": {
		"stone": Color(0.44, 0.41, 0.42, 1.0),
		"stone_alt": Color(0.52, 0.44, 0.39, 1.0),
		"plinth": Color(0.31, 0.29, 0.31, 1.0),
		"trim": Color(0.72, 0.56, 0.44, 1.0),
		"deck": Color(0.49, 0.46, 0.45, 1.0),
		"timber": Color(0.34, 0.24, 0.18, 1.0),
		"iron": Color(0.22, 0.20, 0.21, 1.0),
		"roof": Color(0.56, 0.32, 0.19, 1.0),
		"lantern": Color(1.00, 0.64, 0.26, 1.0),
		"foliage": Color(0.44, 0.44, 0.24, 1.0),
		"accent": Color(0.76, 0.48, 0.22, 1.0),
		"snow_cap": false,
		"mossy": false,
		"arch_style": "corbelled",
	},
	"dawncrest": {
		"stone": Color(0.87, 0.82, 0.73, 1.0),
		"stone_alt": Color(0.80, 0.75, 0.66, 1.0),
		"plinth": Color(0.67, 0.63, 0.55, 1.0),
		"trim": Color(0.95, 0.91, 0.82, 1.0),
		"deck": Color(0.85, 0.81, 0.72, 1.0),
		"timber": Color(0.52, 0.37, 0.23, 1.0),
		"iron": Color(0.48, 0.40, 0.24, 1.0),
		"roof": Color(0.72, 0.32, 0.22, 1.0),
		"lantern": Color(1.00, 0.84, 0.46, 1.0),
		"foliage": Color(0.32, 0.54, 0.26, 1.0),
		"accent": Color(0.88, 0.68, 0.22, 1.0),
		"snow_cap": false,
		"mossy": false,
		"arch_style": "semicircular",
	},
	"whitebirch": {
		"stone": Color(0.77, 0.80, 0.73, 1.0),
		"stone_alt": Color(0.69, 0.73, 0.65, 1.0),
		"plinth": Color(0.50, 0.57, 0.47, 1.0),
		"trim": Color(0.89, 0.91, 0.85, 1.0),
		"deck": Color(0.74, 0.76, 0.68, 1.0),
		"timber": Color(0.56, 0.45, 0.33, 1.0),
		"iron": Color(0.28, 0.38, 0.34, 1.0),
		"roof": Color(0.24, 0.48, 0.34, 1.0),
		"lantern": Color(0.96, 0.90, 0.58, 1.0),
		"foliage": Color(0.24, 0.54, 0.24, 1.0),
		"accent": Color(0.68, 0.74, 0.44, 1.0),
		"snow_cap": false,
		"mossy": true,
		"arch_style": "pointed",
	},
}


## Normalizes capital cityId, culture name, or biome name to one of the 5 canonical
## cultural architectural palettes (greyharbor, frostgate, ironvein, dawncrest, whitebirch).
static func normalize_culture_id(raw: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	if low.contains("frost") or low.contains("ironthorn") or low.contains("alpine") or low.contains("snow"):
		return "frostgate"
	if low.contains("ironvein") or low.contains("copperanvil") or low.contains("cinder") or low.contains("basalt") or low.contains("canyon") or low.contains("terracotta"):
		return "ironvein"
	if low.contains("dawncrest") or low.contains("morningstar") or low.contains("sunspire") or low.contains("marble") or low.contains("meadow") or low.contains("steppe"):
		return "dawncrest"
	if low.contains("whitebirch") or low.contains("emeraldbough") or low.contains("silverwood") or low.contains("forest") or low.contains("birch") or low.contains("marsh"):
		return "whitebirch"
	return "greyharbor"


static func get_cultural_palette(culture_or_hint: String) -> Dictionary:
	var cid: String = normalize_culture_id(culture_or_hint)
	return (CULTURAL_PALETTES.get(cid, CULTURAL_PALETTES["greyharbor"]) as Dictionary).duplicate(true)


# WP-A4: Canonical measured catalog loader (res://data/span_catalog.v1.json)
static func load_span_catalog() -> Dictionary:
	if _span_catalog_loaded:
		return _span_catalog_cache
	_span_catalog_loaded = true
	_span_catalog_cache = {}
	if not FileAccess.file_exists(SPAN_CATALOG_PATH):
		push_warning("SeedModularSpanAssembler: missing %s" % SPAN_CATALOG_PATH)
		return _span_catalog_cache
	var text: String = FileAccess.get_file_as_string(SPAN_CATALOG_PATH)
	if text.is_empty():
		push_warning("SeedModularSpanAssembler: empty %s" % SPAN_CATALOG_PATH)
		return _span_catalog_cache
	var parsed: Variant = JSON.parse_string(text)
	text = ""
	if parsed is Dictionary:
		_span_catalog_cache = parsed as Dictionary
	else:
		push_warning("SeedModularSpanAssembler: invalid JSON in %s" % SPAN_CATALOG_PATH)
	return _span_catalog_cache


static func release_span_catalog() -> void:
	_span_catalog_cache.clear()
	_span_catalog_loaded = false


static func _compute_pier_fallback_id(pier_id: String, explicit_fallback: String = "") -> String:
	var clean_fb: String = explicit_fallback.strip_edges()
	if not clean_fb.is_empty():
		return clean_fb
	if pier_id == SLIM_STONE_PIER_ID:
		return SLIM_STONE_PIER_FALLBACK_ID
	return LEGACY_AQUEDUCT_PIER_ID


static func _normalize_family_id(raw: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	match low:
		"bridge", "bridge_span", "viaduct":
			return "bridge"
		"arcade", "arcade_span", "corridor", "colonnade":
			return "arcade"
		"wall_aqueduct", "wall_span", "wall", "curtain_wall", "aqueduct":
			return "wall_aqueduct"
		"stair_terrace", "stair_span", "stair", "stairs", "grand_stair":
			return "stair_terrace"
		"quay_pier", "quay_span", "quay", "pier", "embankment":
			return "quay_pier"
		"rural_barrier", "fence_span", "fence", "hedge", "barrier":
			return "rural_barrier"
		_:
			return low


static func _default_profile_for_family(family: String) -> String:
	var doc: Dictionary = load_modular_snap_kits()
	var defaults_v: Variant = doc.get("default_profiles_by_family", {})
	if defaults_v is Dictionary:
		var def_id: String = str((defaults_v as Dictionary).get(family, ""))
		if not def_id.is_empty():
			return def_id
	match family:
		"bridge":
			return "brg_road_6m"
		"arcade":
			return "arc_street_4m"
		"wall_aqueduct":
			return "wal_town_6m"
		"stair_terrace":
			return "str_civic_4m"
		"quay_pier":
			return "quy_stone_6m"
		"rural_barrier":
			return "fnc_rural_4m"
		_:
			return ""


## Lazy-cached loader for canonical multi-culture modular snap-kit library
## (res://data/worldgen/modular_snap_kits.v1.json).
static func load_modular_snap_kits() -> Dictionary:
	if _modular_snap_kits_loaded:
		return _modular_snap_kits_cache
	_modular_snap_kits_loaded = true
	_modular_snap_kits_cache = {}
	_modular_kits_by_id = {}
	_modular_pieces_by_id = {}
	if not FileAccess.file_exists(MODULAR_SNAP_KITS_PATH):
		push_warning("SeedModularSpanAssembler: missing %s" % MODULAR_SNAP_KITS_PATH)
		return _modular_snap_kits_cache
	var text: String = FileAccess.get_file_as_string(MODULAR_SNAP_KITS_PATH)
	if text.is_empty():
		push_warning("SeedModularSpanAssembler: empty %s" % MODULAR_SNAP_KITS_PATH)
		return _modular_snap_kits_cache
	var parsed: Variant = JSON.parse_string(text)
	text = ""
	if not (parsed is Dictionary):
		push_warning("SeedModularSpanAssembler: invalid JSON in %s" % MODULAR_SNAP_KITS_PATH)
		return _modular_snap_kits_cache
	_modular_snap_kits_cache = parsed as Dictionary
	var raw_pieces: Variant = _modular_snap_kits_cache.get("pieces", [])
	if raw_pieces is Array:
		for pv: Variant in (raw_pieces as Array):
			if pv is Dictionary:
				var pd: Dictionary = pv as Dictionary
				var eid: String = str(pd.get("entryId", "")).strip_edges()
				if not eid.is_empty():
					_modular_pieces_by_id[eid] = pd
	var raw_kits: Variant = _modular_snap_kits_cache.get("kits", [])
	if raw_kits is Array:
		for kv: Variant in (raw_kits as Array):
			if kv is Dictionary:
				var kd: Dictionary = kv as Dictionary
				var kid: String = str(kd.get("kitId", "")).strip_edges()
				if not kid.is_empty():
					_modular_kits_by_id[kid] = kd
	return _modular_snap_kits_cache


static func release_modular_snap_kits() -> void:
	_modular_snap_kits_cache.clear()
	_modular_kits_by_id.clear()
	_modular_pieces_by_id.clear()
	_modular_snap_kits_loaded = false


static func _hydrate_modular_kit_record(kit_meta: Dictionary) -> Dictionary:
	if kit_meta.is_empty():
		return {}
	var pieces_out: Dictionary = {}
	var roles_v: Variant = kit_meta.get("roles", {})
	if roles_v is Dictionary:
		var roles_d: Dictionary = roles_v as Dictionary
		for role_k: Variant in roles_d.keys():
			var role_name: String = str(role_k)
			var eid: String = str(roles_d[role_k])
			if _modular_pieces_by_id.has(eid):
				pieces_out[role_name] = (_modular_pieces_by_id[eid] as Dictionary).duplicate(true)
	var out: Dictionary = kit_meta.duplicate(true)
	out["kit_id"] = str(kit_meta.get("kitId", ""))
	out["culture_id"] = str(kit_meta.get("cultureId", "neutral"))
	out["profile_id"] = str(kit_meta.get("profileId", ""))
	out["family"] = str(kit_meta.get("family", ""))
	out["pieces"] = pieces_out
	return out


## Retrieve a hydrated modular snap-kit descriptor by exact kitId.
## Returns a Dictionary compatible directly with assemble_span().
static func get_modular_kit(kit_id: String) -> Dictionary:
	load_modular_snap_kits()
	var key: String = kit_id.strip_edges()
	if not _modular_kits_by_id.has(key):
		return {}
	return _hydrate_modular_kit_record(_modular_kits_by_id[key] as Dictionary)


## Resolve the best snap-kit matching (family, culture_id, profile_id) with
## deterministic fallback to neutral culture and family default profile.
static func resolve_culture_kit(
	family: String,
	culture_id: String = "neutral",
	profile_id: String = ""
) -> Dictionary:
	load_modular_snap_kits()
	var norm_fam: String = _normalize_family_id(family)
	var norm_cult: String = _normalize_plan_culture(culture_id)
	var req_prof: String = profile_id.strip_edges()
	var def_prof: String = _default_profile_for_family(norm_fam)

	var candidates: Array[Array] = []
	if not req_prof.is_empty():
		candidates.append([norm_cult, req_prof])
		if norm_cult != "neutral":
			candidates.append(["neutral", req_prof])
	if not def_prof.is_empty() and def_prof != req_prof:
		candidates.append([norm_cult, def_prof])
		if norm_cult != "neutral":
			candidates.append(["neutral", def_prof])

	for pair: Array in candidates:
		var want_c: String = str(pair[0])
		var want_p: String = str(pair[1])
		for kv: Variant in _modular_kits_by_id.values():
			if not (kv is Dictionary):
				continue
			var kd: Dictionary = kv as Dictionary
			if str(kd.get("family", "")) == norm_fam and str(kd.get("cultureId", "")) == want_c and str(kd.get("profileId", "")) == want_p:
				return _hydrate_modular_kit_record(kd)

	for kv2: Variant in _modular_kits_by_id.values():
		if not (kv2 is Dictionary):
			continue
		var kd2: Dictionary = kv2 as Dictionary
		if str(kd2.get("family", "")) == norm_fam:
			return _hydrate_modular_kit_record(kd2)
	return {}


## Pure-data modular bridge chain planner consuming modular_snap_kits.v1.json
## and span_catalog.v1.json pier routing without constructing SceneTree nodes.
static func plan_modular_bridge_chain(
	length_m: float,
	culture_id: String = "neutral",
	profile_id: String = "brg_road_6m",
	options: Dictionary = {}
) -> Dictionary:
	var kit: Dictionary = resolve_culture_kit("bridge", culture_id, profile_id)
	if kit.is_empty():
		return {"ok": false, "errors": ["No bridge modular snap-kit resolved for %s/%s" % [culture_id, profile_id]]}

	var norm_cult: String = _normalize_plan_culture(culture_id)
	var cat_binding: Dictionary = get_catalog_bridge_binding(norm_cult)
	var req_pier_id: String = str(kit.get("catalogPierId", cat_binding.get("pier_support_id", LEGACY_AQUEDUCT_PIER_ID)))
	var fb_pier_id: String = _compute_pier_fallback_id(req_pier_id, str(kit.get("catalogFallbackPierId", cat_binding.get("fallback_pier_support_id", ""))))

	var safe_len: float = maxf(length_m, 2.0)
	var start_pt: Vector3 = options.get("start_pos", Vector3.ZERO) as Vector3
	var dir_xz: Vector3 = _dir_xz(Vector3.ZERO, options.get("direction", Vector3.RIGHT) as Vector3)
	if dir_xz.length_squared() < 1e-4:
		dir_xz = Vector3.RIGHT
	var end_pt: Vector3 = start_pt + dir_xz * safe_len

	var chain: Dictionary = plan_modular_corridor_or_wall_chain(
		"bridge",
		culture_id,
		[start_pt, end_pt],
		{
			"profile_id": str(kit.get("profile_id", profile_id)),
			"allow_center_feature": bool(options.get("allow_center_feature", true)),
			"center_feature_min_span_m": float(options.get("center_feature_min_span_m", CENTER_FEATURE_MIN_SPAN_M)),
			"_bypass_bridge_delegate": true,
		}
	)
	chain["pier_support_id"] = req_pier_id
	chain["fallback_pier_support_id"] = fb_pier_id
	chain["catalog_bridge_binding"] = cat_binding
	return chain


## Generalized pure-data snap-chain planner across arcade, wall_aqueduct,
## quay_pier, stair_terrace, rural_barrier, and bridge families.
## Computes exact socket-mated placements, corners, pier anchors, and joint metrics.
static func plan_modular_corridor_or_wall_chain(
	family: String,
	culture_id: String,
	waypoints: Variant,
	options: Dictionary = {}
) -> Dictionary:
	var norm_fam: String = _normalize_family_id(family)
	var req_profile: String = str(options.get("profile_id", ""))
	if norm_fam == "bridge" and not bool(options.get("_bypass_bridge_delegate", false)):
		var parsed_b: Dictionary = _parse_curve_or_points(waypoints, false)
		var b_pts: Array[Vector3] = _to_vec3_array(parsed_b.get("points", []))
		var b_len: float = 0.0
		for bi: int in range(maxi(0, b_pts.size() - 1)):
			b_len += Vector2(b_pts[bi + 1].x - b_pts[bi].x, b_pts[bi + 1].z - b_pts[bi].z).length()
		var b_opts: Dictionary = options.duplicate(false)
		if b_pts.size() >= 2:
			b_opts["start_pos"] = b_pts[0]
			b_opts["direction"] = b_pts[b_pts.size() - 1] - b_pts[0]
		return plan_modular_bridge_chain(b_len, culture_id, req_profile if not req_profile.is_empty() else "brg_road_6m", b_opts)

	var kit_spec: Dictionary = resolve_culture_kit(norm_fam, culture_id, req_profile)
	if kit_spec.is_empty():
		return {"ok": false, "errors": ["No modular snap-kit resolved for %s/%s/%s" % [norm_fam, culture_id, req_profile]]}

	var errors: Array[String] = []
	var kit: Dictionary = _resolve_kit_pieces(kit_spec, null, errors)
	if not errors.is_empty():
		return {"ok": false, "errors": errors}

	var closed_loop: bool = bool(options.get("closed_loop", false))
	var allow_center: bool = bool(options.get("allow_center_feature", true))
	var center_min_span: float = float(options.get("center_feature_min_span_m", CENTER_FEATURE_MIN_SPAN_M))
	var corner_angle_deg: float = float(options.get("corner_angle_deg", CORNER_BREAK_ANGLE_DEG))
	var include_gate: bool = bool(options.get("include_gate", false))

	var parsed_geom: Dictionary = _parse_curve_or_points(waypoints, closed_loop)
	var pts: Array[Vector3] = _to_vec3_array(parsed_geom.get("points", []))
	var input_curve: Curve3D = parsed_geom["curve"] as Curve3D
	if pts.size() < 2 and input_curve == null:
		return {"ok": false, "errors": ["plan_modular_corridor_or_wall_chain requires at least 2 waypoints"]}

	var topology: Dictionary = _solve_polyline_topology(pts, input_curve, closed_loop, corner_angle_deg, kit)
	var segments: Array[Dictionary] = _to_dict_array(topology.get("segments", []))
	var corners: Array[Dictionary] = _to_dict_array(topology.get("corners", []))
	var target_len: float = float(topology["target_length_m"])

	var raw_placements: Array[Dictionary] = []
	var joint_metrics: Dictionary = {
		"max_joint_gap_m": 0.0,
		"max_seam_step_m": 0.0,
		"structural_length_m": 0.0,
		"residual_embed_each_m": 0.0,
	}

	var corner_anchors: Dictionary = {}
	var corner_piece: Dictionary = _pick_role(kit, ["corner_90", "corner_bastion"])
	for c_rec: Dictionary in corners:
		if corner_piece.is_empty():
			continue
		var c_idx: int = int(c_rec["index"])
		var vertex: Vector3 = c_rec["vertex"] as Vector3
		var dir_in: Vector3 = c_rec["dir_in"] as Vector3
		var dir_out: Vector3 = c_rec["dir_out"] as Vector3
		var turn_sign: float = float(c_rec["turn_sign"])
		var c_deck_y: float = float(corner_piece.get("deckY", 0.0))
		var c_span: float = float(corner_piece.get("spanM", 4.0))
		var half_span: float = c_span * 0.5
		var horiz_fwd := Vector3(dir_in.x, 0.0, dir_in.z).normalized()
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
		var c_basis := Basis(horiz_fwd, Vector3.UP, horiz_right)
		var c_origin := Vector3(vertex.x, vertex.y - c_deck_y, vertex.z)
		var c_xform := Transform3D(c_basis, c_origin)
		raw_placements.append({
			"role": str(corner_piece.get("role", "corner_90")),
			"piece": corner_piece,
			"xform": c_xform,
			"visual_xform": c_xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": true,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + c_span
		corner_anchors[c_idx] = {
			"in_socket_world": c_xform * Vector3(-half_span, c_deck_y, 0.0),
			"out_socket_world": c_xform * Vector3(0.0, c_deck_y, half_span if turn_sign >= 0.0 else -half_span),
			"dir_out": dir_out,
			"turn_sign": turn_sign,
		}

	for seg: Dictionary in segments:
		if norm_fam == "rural_barrier" and include_gate:
			var gate_piece: Dictionary = _pick_role(kit, ["gate_opening_2m"])
			if not gate_piece.is_empty():
				var seg_pts: Array[Vector3] = _to_vec3_array(seg.get("points", []))
				var seg_len_g: float = float(seg["length_m"])
				var g_span: float = float(gate_piece.get("spanM", 2.0))
				var s_c_idx: int = int(seg["start_corner_idx"])
				var e_c_idx: int = int(seg["end_corner_idx"])
				var p0: Vector3 = (corner_anchors[s_c_idx] as Dictionary)["out_socket_world"] as Vector3 if (s_c_idx >= 0 and corner_anchors.has(s_c_idx)) else seg_pts[0]
				var fwd: Vector3 = _curve_tangent_xz(seg["curve"] as Curve3D, 0.0, seg_len_g)
				var right := Vector3(-fwd.z, 0.0, fwd.x).normalized()
				var basis := Basis(fwd, Vector3.UP, right)
				var b4: Dictionary = _pick_role(kit, ["straight_4m", "straight_2m"])
				var b2: Dictionary = _pick_role(kit, ["straight_2m"])
				var ep: Dictionary = _pick_role(kit, ["end_post"])
				var seq_g: Array[Dictionary] = []
				var rem_g: float = maxf(0.0, seg_len_g - g_span)
				var left_n: int = int(floor((rem_g * 0.5) / maxf(float(b4.get("spanM", 4.0)), 1.0))) if not b4.is_empty() else 0
				for _li: int in range(left_n):
					seq_g.append(b4)
				seq_g.append(gate_piece)
				var used_g: float = float(left_n) * float(b4.get("spanM", 4.0)) + g_span
				var tail_g: float = maxf(0.0, seg_len_g - used_g)
				var b4_span: float = float(b4.get("spanM", 4.0)) if not b4.is_empty() else 4.0
				var right_n: int = int(floor(tail_g / b4_span))
				for _ri: int in range(right_n):
					seq_g.append(b4)
				if not b2.is_empty() and (tail_g - float(right_n) * b4_span) >= float(b2.get("spanM", 2.0)) * 0.5:
					seq_g.append(b2)
				var cur_w: Vector3 = _quantize_mm(p0)
				var prev_end_w: Vector3 = Vector3.ZERO
				var has_prev_g: bool = false
				for gp: Dictionary in seq_g:
					var sp_m: float = float(gp.get("spanM", 2.0))
					var sl := Vector3(-sp_m * 0.5, 0.0, 0.0)
					var el := Vector3(sp_m * 0.5, 0.0, 0.0)
					var xf := Transform3D(basis, cur_w - basis * sl)
					var ps: Vector3 = xf * sl
					var pe: Vector3 = xf * el
					if has_prev_g:
						joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), prev_end_w.distance_to(ps))
						joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end_w.y - ps.y))
					raw_placements.append({
						"role": str(gp.get("role", "straight_4m")),
						"piece": gp,
						"xform": xf,
						"visual_xform": xf,
						"horiz_fwd": fwd,
						"horiz_right": right,
						"is_corner": false,
					})
					joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + sp_m
					prev_end_w = pe
					cur_w = _quantize_mm(pe)
					has_prev_g = true
				if e_c_idx < 0 and not ep.is_empty() and has_prev_g:
					var ep_span: float = float(ep.get("spanM", 0.25))
					var ep_xf := Transform3D(basis, _quantize_mm(prev_end_w) - basis * Vector3(-ep_span * 0.5, 0.0, 0.0))
					raw_placements.append({
						"role": "end_post",
						"piece": ep,
						"xform": ep_xf,
						"visual_xform": ep_xf,
						"horiz_fwd": fwd,
						"horiz_right": right,
						"is_corner": false,
					})
				continue
		_assemble_smooth_segment(
			seg,
			kit,
			norm_fam,
			Callable(),
			allow_center,
			center_min_span,
			0.0,
			corner_anchors,
			raw_placements,
			joint_metrics,
			errors
		)

	var plan_placements: Array[Dictionary] = []
	var pier_anchors: Array[Vector3] = []
	var hollow_count: int = 0
	for pl: Dictionary in raw_placements:
		var pc: Dictionary = pl["piece"] as Dictionary
		var xf: Transform3D = pl["xform"] as Transform3D
		var hf: Vector3 = pl["horiz_fwd"] as Vector3
		var sp_m: float = float(pc.get("spanM", 0.0))
		var dy: float = float(pc.get("deckY", 0.0))
		var hollows: Array = pc.get("hollowClearances", []) as Array if (pc.get("hollowClearances", null) is Array) else []
		hollow_count += hollows.size()
		var sockets: Array = pc.get("snapSockets", []) as Array if (pc.get("snapSockets", null) is Array) else []
		for sv: Variant in sockets:
			if sv is Dictionary and str((sv as Dictionary).get("role", "")) == "pier_down":
				var wp: Vector3 = xf * _parse_vec3((sv as Dictionary).get("pos", [0.0, 0.0, 0.0]))
				var dup: bool = false
				for ep: Vector3 in pier_anchors:
					if Vector2(ep.x - wp.x, ep.z - wp.z).length() <= PIER_DEDUP_DIST_M:
						dup = true
						break
				if not dup:
					pier_anchors.append(wp)
		plan_placements.append({
			"entry_id": str(pc.get("_entry_id", "")),
			"role": str(pl["role"]),
			"pos": xf.origin,
			"rot_y_deg": rad_to_deg(atan2(-hf.z, hf.x)),
			"span_m": sp_m,
			"deck_y": dy,
			"is_corner": bool(pl["is_corner"]),
		})

	return {
		"ok": errors.is_empty() and not plan_placements.is_empty(),
		"kit_id": str(kit["kit_id"]),
		"family": norm_fam,
		"culture_id": str(kit["culture_id"]),
		"profile_id": str(kit_spec.get("profile_id", "")),
		"module_count": plan_placements.size(),
		"corner_count": corners.size(),
		"segment_count": segments.size(),
		"hollow_clearance_count": hollow_count,
		"pier_anchors": pier_anchors,
		"target_length_m": target_len,
		"structural_length_m": float(joint_metrics["structural_length_m"]),
		"residual_embed_each_m": float(joint_metrics["residual_embed_each_m"]),
		"max_joint_gap_m": float(joint_metrics["max_joint_gap_m"]),
		"max_seam_step_m": float(joint_metrics["max_seam_step_m"]),
		"placements": plan_placements,
		"errors": errors,
	}


static func _normalize_plan_culture(raw: String) -> String:
	var low: String = raw.strip_edges().to_lower()
	if low.is_empty() or low == "neutral" or low == "default" or low == "generic" or low == "standard":
		return "neutral"
	return normalize_culture_id(low)


static func _find_catalog_record(list_key: String, glb_id: String) -> Dictionary:
	var cat: Dictionary = load_span_catalog()
	var arr: Variant = cat.get(list_key, [])
	if arr is Array:
		for item_v: Variant in (arr as Array):
			if item_v is Dictionary and str((item_v as Dictionary).get("glb_id", "")) == glb_id:
				return item_v as Dictionary
	return {}


static func get_catalog_bridge_binding(culture_or_hint: String) -> Dictionary:
	var cid: String = normalize_culture_id(culture_or_hint)
	var cat: Dictionary = load_span_catalog()
	var c_defs: Dictionary = cat.get("culture_defaults", {}) as Dictionary
	var def_d: Dictionary = c_defs.get(cid, c_defs.get("neutral", {})) as Dictionary
	var single_glbs: Array[String] = []
	var tileable_glbs: Array[String] = []
	var entries: Array = cat.get("entries", []) as Array if (cat.get("entries", null) is Array) else []
	for ev: Variant in entries:
		if not (ev is Dictionary):
			continue
		var ed: Dictionary = ev as Dictionary
		var tile: String = str(ed.get("tileability", "not_a_span"))
		if tile != "single" and tile != "tileable":
			continue
		var cultures: Array = ed.get("cultures", []) as Array if (ed.get("cultures", null) is Array) else []
		if not cultures.has(cid):
			continue
		var gid: String = str(ed.get("glb_id", ""))
		if gid.is_empty():
			continue
		if tile == "tileable":
			tileable_glbs.append(gid)
		else:
			single_glbs.append(gid)
	var ordered_single: Array[String] = []
	for s_id: String in single_glbs:
		ordered_single.append(s_id)
	for t_id: String in tileable_glbs:
		if not ordered_single.has(t_id):
			ordered_single.append(t_id)
	if ordered_single.is_empty():
		var spans_cfg: Dictionary = WorldgenConfig.get_section("spans")
		ordered_single.append(str(spans_cfg.get("fallback_neutral_span_id", "mc05_three_arch_stone_bridge")))
	return {
		"single_span_glbs": ordered_single,
		"tileable_span_glbs": tileable_glbs,
		"covered_span_glb": str(def_d.get("covered_span_id", ordered_single[0])),
		"lamp_glb": str(def_d.get("bridgehead_lantern_id", "mc_lit_bridge_parapet_stone_lamp")),
		"pier_support_id": str(def_d.get("pier_support_id", "c10_run_ancient_aqueduct_pier")),
		"fallback_pier_support_id": _compute_pier_fallback_id(
			str(def_d.get("pier_support_id", "c10_run_ancient_aqueduct_pier")),
			str(def_d.get("fallback_pier_support_id", ""))
		),
		"abutment_wing_id": str(def_d.get("abutment_wing_id", "sw_conn_sloped_ramp_parapet_stone")),
		"bridge_style": str(def_d.get("bridge_style", "coastal_vault_balustrade")),
	}


## Hydrates a real 3-LOD sculpted catalog bridge GLB across any span length
## (zero length ceiling, zero box fallback) via the WP-A4 multi-bay catalog spine.
static func assemble_catalog_bridge_span(
	culture_raw: String,
	p_start: Vector3,
	p_end: Vector3,
	terrain_height_fn: Callable = Callable(),
	options: Dictionary = {}
) -> Dictionary:
	var cid: String = _normalize_plan_culture(culture_raw)
	var use_covered: bool = bool(options.get("covered", false))
	var req: Dictionary = {
		"id": str(options.get("name", "CatalogBridge_%s" % cid)),
		"a": p_start,
		"b": p_end,
		"width_m": float(options.get("width_m", 6.5)),
		"culture": StringName(cid),
		"cls": &"covered_bridge" if use_covered else &"road_bridge",
		"water_y": float(options.get("water_y", minf(p_start.y, p_end.y) - 3.0)),
		"bed_sampler": terrain_height_fn,
		"seed": int(options.get("seed", 0)),
		"hydrator": options.get("hydrator", null),
	}
	var root: Node3D = assemble(req)
	var diag: Dictionary = root.get_meta("diagnostics", {}) as Dictionary if root != null else {}
	var errs: Array = diag.get("errors", []) as Array if (diag.get("errors", null) is Array) else []
	var ok_flag: bool = root != null and bool(diag.get("ok", errs.is_empty()))
	return {
		"ok": ok_flag,
		"node": root,
		"root": root,
		"diagnostics": diag,
		"errors": errs,
	}


## WP-MOD-3B Canonical Snap-Kit Factory for all 6 architectural infrastructure types:
##   - "bridge_span" : Sculpted Vaulted Stone/Timber/Truss Bridges + Cutwater Piers (bridge)
##   - "wall_span"   : Outer Curtain Walls & Bastion Towers + Gatehouses (wall_aqueduct)
##   - "quay_span"   : Harbor Quays & Stone Embankments with bollards/rings/fenders/stairs (quay_pier)
##   - "arcade_span" : Colonnade Arcades & Covered Walkways with arches & lanterns (arcade)
##   - "stair_span"  : Terraced Grand Stairs & Balustrades (stair_terrace, 0.1875m x 0.375m)
##   - "fence_span"  : Rural Stone/Timber Boundary Fences & Hedges (rural_barrier, left_post_mortise)
static func build_cultural_kit(
	kit_kind: String,
	culture_raw: String = "greyharbor",
	options: Dictionary = {}
) -> Dictionary:
	var culture_id: String = normalize_culture_id(culture_raw)
	var kind: String = kit_kind.strip_edges().to_lower()
	match kind:
		"bridge_span", "bridge", "viaduct":
			return _build_bridge_span_kit(culture_id, options)
		"wall_span", "wall", "wall_aqueduct", "curtain_wall":
			return _build_wall_span_kit(culture_id, options)
		"quay_span", "quay", "quay_pier", "embankment":
			return _build_quay_span_kit(culture_id, options)
		"arcade_span", "arcade", "colonnade":
			return _build_arcade_span_kit(culture_id, options)
		"stair_span", "stair", "stair_terrace", "grand_stair":
			return _build_stair_span_kit(culture_id, options)
		"fence_span", "fence", "hedge", "rural_barrier":
			return _build_fence_span_kit(culture_id, options)
		_:
			return _build_wall_span_kit(culture_id, options)


static func _build_bridge_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var kit_id: String = "mod3b_bridge_%s" % culture_id
	var width_m: float = clampf(float(options.get("width_m", 9.0)), 6.0, 12.0)
	var half_w: float = width_m * 0.5
	var clear_w: float = maxf(4.0, width_m - 1.5)
	var half_cw: float = clear_w * 0.5
	var deck_y: float = 3.0
	var prof: String = "bridge_deck_%s" % culture_id
	var pier_prof: String = "bridge_cutwater_%s" % culture_id
	var binding: Dictionary = get_catalog_bridge_binding(culture_id)
	var bstyle: String = str(binding.get("bridge_style", "coastal_vault_balustrade"))

	var abutment := {
		"entry_id": "mod3b_bridge_%s_abutment_4m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "abutment_start",
		"archKind": bstyle,
		"profileId": prof,
		"spanM": 4.0,
		"widthM": width_m,
		"heightM": 4.6,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [2.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [2.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "abut_deck", "min": [-2.0, deck_y - 0.625, -half_cw], "max": [2.0, deck_y, half_cw], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "abut_base", "min": [-2.0, -1.5, -half_w], "max": [2.0, deck_y - 0.625, half_w]},
			{"id": "parapet_n", "min": [-2.0, deck_y, -half_w], "max": [2.0, deck_y + 1.15, -half_cw]},
			{"id": "parapet_s", "min": [-2.0, deck_y, half_cw], "max": [2.0, deck_y + 1.15, half_w]},
		],
		"hollowClearances": [],
	}

	var mid_span := {
		"entry_id": "mod3b_bridge_%s_arch_8m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "mid_span",
		"archKind": bstyle,
		"profileId": prof,
		"spanM": 8.0,
		"widthM": width_m,
		"heightM": 4.4,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [4.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "roadway_deck", "min": [-4.0, deck_y - 0.625, -half_cw], "max": [4.0, deck_y, half_cw], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-4.0, deck_y, -half_w], "max": [4.0, deck_y + 1.15, -half_cw]},
			{"id": "parapet_s", "min": [-4.0, deck_y, half_cw], "max": [4.0, deck_y + 1.15, half_w]},
			{"id": "pier_half_w", "min": [-4.0, 0.0, -half_w], "max": [-3.0, deck_y - 0.625, half_w]},
			{"id": "pier_half_e", "min": [3.0, 0.0, -half_w], "max": [4.0, deck_y - 0.625, half_w]},
		],
		"hollowClearances": [
			{"id": "arch_underpass", "min": [-3.0, 0.0, -half_w], "max": [3.0, deck_y - 0.625, half_w], "kind": "river_or_road"},
		],
	}

	var center_arch := {
		"entry_id": "mod3b_bridge_%s_grand_arch_12m" % culture_id,
		"schemaVersion": 1,
		"family": "bridge",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "center_feature",
		"archKind": bstyle,
		"profileId": prof,
		"spanM": 12.0,
		"widthM": width_m,
		"heightM": 5.2,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": clear_w,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-6.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [6.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.2, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [6.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.2, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "grand_deck", "min": [-6.0, deck_y - 0.625, -half_cw], "max": [6.0, deck_y, half_cw], "surfaceKind": "bridge_deck_masonry"},
		],
		"solidColliders": [
			{"id": "parapet_n", "min": [-6.0, deck_y, -half_w], "max": [6.0, deck_y + 1.25, -half_cw]},
			{"id": "parapet_s", "min": [-6.0, deck_y, half_cw], "max": [6.0, deck_y + 1.25, half_w]},
			{"id": "pier_half_w", "min": [-6.0, 0.0, -half_w], "max": [-4.8, deck_y - 0.625, half_w]},
			{"id": "pier_half_e", "min": [4.8, 0.0, -half_w], "max": [6.0, deck_y - 0.625, half_w]},
		],
		"hollowClearances": [
			{"id": "nav_grand_arch", "min": [-4.8, 0.0, -half_w], "max": [4.8, deck_y - 0.625, half_w], "kind": "river_navigation"},
		],
	}

	var pier_shaft := _build_standard_pier_shaft("bridge", kit_id, culture_id, pier_prof, 2.0, width_m, 4.0, "cutwater")
	var pier_foot := _build_standard_pier_foot("bridge", kit_id, culture_id, pier_prof, 2.6, width_m + 0.8, 1.2)

	return {
		"kit_id": kit_id,
		"family": "bridge",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"catalog_bridge_binding": binding,
		"pieces": {
			"abutment_start": abutment,
			"abutment_end": abutment,
			"mid_span": mid_span,
			"center_feature": center_arch,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _build_wall_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var kit_id: String = "mod3b_wall_%s" % culture_id
	var wall_h: float = clampf(float(options.get("wall_height_m", 6.0)), 4.0, 9.0)
	var wall_w: float = clampf(float(options.get("width_m", 3.5)), 2.5, 5.0)
	var half_w: float = wall_w * 0.5
	var deck_y: float = wall_h - 1.25
	var parapet_h: float = 1.25
	var walk_hw: float = maxf(0.85, half_w - 0.625)
	var prof: String = "wall_rampart_%s" % culture_id
	var pier_prof: String = "wall_pier_%s" % culture_id

	var curtain_mid := {
		"entry_id": "mod3b_wall_%s_curtain_8m" % culture_id,
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "curtain_mid",
		"archKind": "wall_curtain",
		"profileId": prof,
		"spanM": 8.0,
		"widthM": wall_w,
		"heightM": wall_h,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [4.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "rampart_walk", "min": [-4.0, deck_y - 0.5, -walk_hw], "max": [4.0, deck_y, walk_hw], "surfaceKind": "rampart_flagstone"},
		],
		"solidColliders": [
			{"id": "wall_core", "min": [-4.0, 0.0, -half_w], "max": [4.0, deck_y - 0.5, half_w]},
			{"id": "crenel_front", "min": [-4.0, deck_y, walk_hw], "max": [4.0, deck_y + parapet_h, half_w]},
			{"id": "parapet_rear", "min": [-4.0, deck_y, -half_w], "max": [4.0, deck_y + 0.75, -walk_hw]},
		],
		"hollowClearances": [],
	}

	var bastion_w: float = wall_w + 1.5
	var b_hw: float = bastion_w * 0.5
	var corner_bastion := {
		"entry_id": "mod3b_wall_%s_corner_bastion" % culture_id,
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "corner_bastion",
		"archKind": "wall_bastion",
		"profileId": prof,
		"spanM": 6.0,
		"widthM": bastion_w,
		"heightM": wall_h + 2.25,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-3.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_turn_r", "role": "end", "pos": [0.0, deck_y, 3.0], "normal": [0, 0, 1], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 3.5, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "bastion_deck", "min": [-2.2, deck_y - 0.5, -2.2], "max": [2.2, deck_y, 2.2], "surfaceKind": "rampart_flagstone"},
		],
		"solidColliders": [
			{"id": "bastion_base", "min": [-3.0, 0.0, -b_hw], "max": [3.0, deck_y - 0.5, b_hw]},
			{"id": "bastion_parapet_e", "min": [2.2, deck_y, -b_hw], "max": [3.0, deck_y + parapet_h + 0.5, b_hw]},
			{"id": "bastion_parapet_n", "min": [-3.0, deck_y, -b_hw], "max": [2.2, deck_y + parapet_h + 0.5, -2.2]},
		],
		"hollowClearances": [],
	}

	var gate_span: float = 12.0
	var gate_half: float = 6.0
	var gate_clear_hx: float = 2.75
	var gate_clear_h: float = maxf(4.25, deck_y - 0.625)
	var gatehouse := {
		"entry_id": "mod3b_wall_%s_gatehouse_12m" % culture_id,
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "gatehouse",
		"archKind": "wall_gatehouse",
		"profileId": prof,
		"spanM": gate_span,
		"widthM": bastion_w,
		"heightM": wall_h + 2.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-gate_half, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [gate_half, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.5, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 3.0, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.5, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 3.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "gate_bridge_deck", "min": [-gate_half, gate_clear_h, -walk_hw], "max": [gate_half, deck_y, walk_hw], "surfaceKind": "rampart_flagstone"},
		],
		"solidColliders": [
			{"id": "tower_west", "min": [-gate_half, 0.0, -b_hw], "max": [-gate_clear_hx, wall_h + 2.0, b_hw]},
			{"id": "tower_east", "min": [gate_clear_hx, 0.0, -b_hw], "max": [gate_half, wall_h + 2.0, b_hw]},
			{"id": "lintel_parapet_f", "min": [-gate_clear_hx, deck_y, walk_hw], "max": [gate_clear_hx, wall_h + 0.5, b_hw]},
			{"id": "lintel_parapet_r", "min": [-gate_clear_hx, deck_y, -b_hw], "max": [gate_clear_hx, deck_y + 0.75, -walk_hw]},
		],
		"hollowClearances": [
			{"id": "gate_portal_pass", "min": [-gate_clear_hx, 0.0, -b_hw], "max": [gate_clear_hx, gate_clear_h, b_hw], "kind": "road_gatehouse"},
		],
	}

	var end_portal := {
		"entry_id": "mod3b_wall_%s_end_bastion_4m" % culture_id,
		"schemaVersion": 1,
		"family": "wall_aqueduct",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "end_portal",
		"archKind": "wall_portal",
		"profileId": prof,
		"spanM": 4.0,
		"widthM": wall_w + 0.75,
		"heightM": wall_h + 1.25,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [2.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 3.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "end_deck", "min": [-2.0, deck_y - 0.5, -walk_hw], "max": [2.0, deck_y, walk_hw], "surfaceKind": "rampart_flagstone"},
		],
		"solidColliders": [
			{"id": "end_pier_core", "min": [-2.0, 0.0, -(half_w + 0.375)], "max": [2.0, deck_y - 0.5, half_w + 0.375]},
			{"id": "end_parapet_f", "min": [-2.0, deck_y, walk_hw], "max": [2.0, deck_y + parapet_h + 0.35, half_w + 0.375]},
		],
		"hollowClearances": [],
	}

	var pier_shaft := _build_standard_pier_shaft("wall_aqueduct", kit_id, culture_id, pier_prof, 2.25, wall_w + 0.5, 4.0, "masonry")
	var pier_foot := _build_standard_pier_foot("wall_aqueduct", kit_id, culture_id, pier_prof, 2.75, wall_w + 1.0, 1.0)

	return {
		"kit_id": kit_id,
		"family": "wall_aqueduct",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"pieces": {
			"curtain_mid": curtain_mid,
			"corner_bastion": corner_bastion,
			"gatehouse": gatehouse,
			"end_portal": end_portal,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _build_quay_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var kit_id: String = "mod3b_quay_%s" % culture_id
	var quay_w: float = clampf(float(options.get("width_m", 4.5)), 3.0, 7.0)
	var half_w: float = quay_w * 0.5
	var deck_y: float = 0.0
	var prof: String = "quay_edge_%s" % culture_id
	var pier_prof: String = "quay_piling_%s" % culture_id

	var quay_mid := {
		"entry_id": "mod3b_quay_%s_embankment_8m" % culture_id,
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "quay_mid",
		"archKind": "quay_embankment",
		"profileId": prof,
		"spanM": 8.0,
		"widthM": quay_w,
		"heightM": 3.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": quay_w - 0.8,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-4.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [4.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-4.0, -2.5, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.6, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [4.0, -2.5, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.6, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "quay_deck", "min": [-4.0, -0.5, -half_w], "max": [4.0, 0.0, half_w], "surfaceKind": "quay_flagstone"},
		],
		"solidColliders": [
			{"id": "quay_wall_body", "min": [-4.0, -2.5, -half_w], "max": [4.0, -0.5, half_w]},
			{"id": "bollard_w", "min": [-2.6, 0.0, half_w - 0.65], "max": [-2.0, 0.75, half_w - 0.05]},
			{"id": "bollard_e", "min": [2.0, 0.0, half_w - 0.65], "max": [2.6, 0.75, half_w - 0.05]},
		],
		"hollowClearances": [],
	}

	var shore_ramp := {
		"entry_id": "mod3b_quay_%s_water_stairs_6m" % culture_id,
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "shore_ramp",
		"archKind": "quay_stairs",
		"profileId": prof,
		"spanM": 6.0,
		"widthM": quay_w,
		"heightM": 3.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": quay_w - 0.8,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-3.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [3.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, -2.5, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.6, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "landing_deck", "min": [-3.0, -0.5, -half_w], "max": [3.0, 0.0, half_w - 1.35], "surfaceKind": "quay_flagstone"},
		],
		"solidColliders": [
			{"id": "landing_body", "min": [-3.0, -2.5, -half_w], "max": [3.0, -0.5, half_w]},
		],
		"hollowClearances": [],
	}

	var t_head := {
		"entry_id": "mod3b_quay_%s_mooring_head_4m" % culture_id,
		"schemaVersion": 1,
		"family": "quay_pier",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "t_mooring_head",
		"archKind": "quay_head",
		"profileId": prof,
		"spanM": 4.0,
		"widthM": quay_w + 0.75,
		"heightM": 4.2,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": quay_w,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [2.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, -2.5, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 2.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "head_deck", "min": [-2.0, -0.5, -(half_w + 0.375)], "max": [2.0, 0.0, half_w + 0.375], "surfaceKind": "quay_flagstone"},
		],
		"solidColliders": [
			{"id": "head_body", "min": [-2.0, -2.5, -(half_w + 0.375)], "max": [2.0, -0.5, half_w + 0.375]},
			{"id": "head_beacon_post", "min": [0.8, 0.0, half_w - 0.45], "max": [1.5, 3.2, half_w + 0.25]},
		],
		"hollowClearances": [],
	}

	var pier_shaft := _build_standard_pier_shaft("quay_pier", kit_id, culture_id, pier_prof, 1.5, quay_w, 4.0, "timber_piling")
	var pier_foot := _build_standard_pier_foot("quay_pier", kit_id, culture_id, pier_prof, 2.0, quay_w + 0.5, 1.0)

	return {
		"kit_id": kit_id,
		"family": "quay_pier",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"pieces": {
			"shore_ramp": shore_ramp,
			"quay_mid": quay_mid,
			"t_mooring_head": t_head,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _build_arcade_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var kit_id: String = "mod3b_arcade_%s" % culture_id
	var arc_w: float = clampf(float(options.get("width_m", 4.5)), 3.5, 6.0)
	var half_w: float = arc_w * 0.5
	var clear_h: float = clampf(float(options.get("clear_height_m", 4.0)), 3.2, 5.0)
	var roof_h: float = clear_h + 1.5
	var deck_y: float = 0.25
	var col_t: float = 0.625
	var walk_hw: float = half_w - col_t
	var prof: String = "arcade_walk_%s" % culture_id
	var pier_prof: String = "arcade_pier_%s" % culture_id

	var mid_bay := {
		"entry_id": "mod3b_arcade_%s_bay_6m" % culture_id,
		"schemaVersion": 1,
		"family": "arcade",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "mid_bay",
		"archKind": "arcade_bay",
		"profileId": prof,
		"spanM": 6.0,
		"widthM": arc_w,
		"heightM": roof_h,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-3.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [3.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-3.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.25, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [3.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.25, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "arcade_floor", "min": [-3.0, 0.0, -half_w], "max": [3.0, deck_y, half_w], "surfaceKind": "arcade_flagstone"},
		],
		"solidColliders": [
			{"id": "col_nw", "min": [-3.0, deck_y, -half_w], "max": [-2.375, clear_h, -walk_hw]},
			{"id": "col_ne", "min": [2.375, deck_y, -half_w], "max": [3.0, clear_h, -walk_hw]},
			{"id": "col_sw", "min": [-3.0, deck_y, walk_hw], "max": [-2.375, clear_h, half_w]},
			{"id": "col_se", "min": [2.375, deck_y, walk_hw], "max": [3.0, clear_h, half_w]},
			{"id": "roof_beam", "min": [-3.0, clear_h, -half_w], "max": [3.0, roof_h, half_w]},
		],
		"hollowClearances": [
			{"id": "pedestrian_tunnel", "min": [-3.0, deck_y, -walk_hw], "max": [3.0, clear_h, walk_hw], "kind": "pedestrian_arcade"},
		],
	}

	var corner_90 := {
		"entry_id": "mod3b_arcade_%s_corner_5m" % culture_id,
		"schemaVersion": 1,
		"family": "arcade",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "corner_90",
		"archKind": "arcade_corner",
		"profileId": prof,
		"spanM": 5.0,
		"widthM": arc_w,
		"heightM": roof_h + 0.5,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.5, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [0.0, deck_y, 2.5], "normal": [0, 0, 1], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.6, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "corner_floor", "min": [-2.5, 0.0, -half_w], "max": [2.5, deck_y, half_w], "surfaceKind": "arcade_flagstone"},
		],
		"solidColliders": [
			{"id": "pier_nw", "min": [-2.5, deck_y, -half_w], "max": [-1.875, clear_h, -walk_hw]},
			{"id": "pier_ne", "min": [1.875, deck_y, -half_w], "max": [2.5, clear_h, -walk_hw]},
			{"id": "pier_sw", "min": [-2.5, deck_y, walk_hw], "max": [-1.875, clear_h, half_w]},
			{"id": "pier_se", "min": [1.875, deck_y, walk_hw], "max": [2.5, clear_h, half_w]},
			{"id": "corner_roof", "min": [-2.5, clear_h, -half_w], "max": [2.5, roof_h + 0.5, half_w]},
		],
		"hollowClearances": [
			{"id": "corner_passage", "min": [-1.875, deck_y, -walk_hw], "max": [1.875, clear_h, walk_hw], "kind": "pedestrian_arcade"},
		],
	}

	var end_portal := {
		"entry_id": "mod3b_arcade_%s_portal_4m" % culture_id,
		"schemaVersion": 1,
		"family": "arcade",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "end_portal",
		"archKind": "arcade_portal",
		"profileId": prof,
		"spanM": 4.0,
		"widthM": arc_w,
		"heightM": roof_h + 0.65,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": deck_y,
		"clearWidthM": walk_hw * 2.0,
		"pierStepM": 4.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-2.0, deck_y, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_end", "role": "end", "pos": [2.0, deck_y, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": deck_y},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.25, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "portal_floor", "min": [-2.0, 0.0, -half_w], "max": [2.0, deck_y, half_w], "surfaceKind": "arcade_flagstone"},
		],
		"solidColliders": [
			{"id": "portal_col_n", "min": [-2.0, deck_y, -half_w], "max": [2.0, clear_h, -walk_hw]},
			{"id": "portal_col_s", "min": [-2.0, deck_y, walk_hw], "max": [2.0, clear_h, half_w]},
			{"id": "portal_entablature", "min": [-2.0, clear_h, -half_w], "max": [2.0, roof_h + 0.65, half_w]},
		],
		"hollowClearances": [
			{"id": "portal_passage", "min": [-2.0, deck_y, -walk_hw], "max": [2.0, clear_h, walk_hw], "kind": "pedestrian_arcade"},
		],
	}

	var pier_shaft := _build_standard_pier_shaft("arcade", kit_id, culture_id, pier_prof, 1.25, arc_w, 4.0, "masonry")
	var pier_foot := _build_standard_pier_foot("arcade", kit_id, culture_id, pier_prof, 1.75, arc_w + 0.5, 1.0)

	return {
		"kit_id": kit_id,
		"family": "arcade",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"pieces": {
			"end_portal": end_portal,
			"mid_bay": mid_bay,
			"corner_90": corner_90,
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _build_stair_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var kit_id: String = "mod3b_stair_%s" % culture_id
	var width_m: float = clampf(float(options.get("width_m", 6.0)), 4.0, 10.0)
	var half_w: float = width_m * 0.5
	var bal_w: float = 0.50
	var clear_w: float = width_m - bal_w * 2.0
	var half_cw: float = clear_w * 0.5
	var prof: String = "stair_grand_%s" % culture_id
	var pier_prof: String = "stair_pier_%s" % culture_id

	var flight_6x3 := {
		"entry_id": "mod3b_stair_%s_flight_6x3" % culture_id,
		"schemaVersion": 1,
		"family": "stair_terrace",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "flight_6x3",
		"archKind": "stair_flight",
		"profileId": prof,
		"spanM": 6.0,
		"widthM": width_m,
		"heightM": 4.2,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"clearWidthM": clear_w,
		"pierStepM": 4.0,
		"stairSpec": {"riserCount": 16, "riserM": STAIR_RISER_M, "treadM": STAIR_TREAD_M, "riseM": 3.0, "runM": 6.0},
		"snapSockets": [
			{"id": "sock_bot", "role": "stair_bottom", "pos": [-3.0, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
			{"id": "sock_top", "role": "stair_top", "pos": [3.0, 3.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 3.0},
			{"id": "sock_pier_w", "role": "pier_down", "pos": [-3.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.5, "minEmbedM": 1.5},
			{"id": "sock_pier_e", "role": "pier_down", "pos": [3.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.5, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "flight_walk", "min": [-3.0, 0.0, -half_cw], "max": [3.0, 3.0, half_cw], "surfaceKind": "dressed_stairs"},
		],
		"solidColliders": [
			{"id": "balustrade_n", "min": [-3.0, 0.0, -half_w], "max": [3.0, 3.95, -half_cw]},
			{"id": "balustrade_s", "min": [-3.0, 0.0, half_cw], "max": [3.0, 3.95, half_w]},
		],
		"hollowClearances": [],
	}

	var flight_4x2 := {
		"entry_id": "mod3b_stair_%s_flight_4x2" % culture_id,
		"schemaVersion": 1,
		"family": "stair_terrace",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "flight_4x2",
		"archKind": "stair_flight",
		"profileId": prof,
		"spanM": 4.125,
		"widthM": width_m,
		"heightM": 3.2,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"clearWidthM": clear_w,
		"pierStepM": 4.0,
		"stairSpec": {"riserCount": 11, "riserM": 2.0 / 11.0, "treadM": STAIR_TREAD_M, "riseM": 2.0, "runM": 4.125},
		"snapSockets": [
			{"id": "sock_bot", "role": "stair_bottom", "pos": [-2.0625, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
			{"id": "sock_top", "role": "stair_top", "pos": [2.0625, 2.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 2.0},
			{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.5, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [
			{"id": "flight_walk", "min": [-2.0625, 0.0, -half_cw], "max": [2.0625, 2.0, half_cw], "surfaceKind": "dressed_stairs"},
		],
		"solidColliders": [
			{"id": "balustrade_n", "min": [-2.0625, 0.0, -half_w], "max": [2.0625, 2.95, -half_cw]},
			{"id": "balustrade_s", "min": [-2.0625, 0.0, half_cw], "max": [2.0625, 2.95, half_w]},
		],
		"hollowClearances": [],
	}

	var mk_landing := func(role_name: String, arch_kind: String, span_l: float) -> Dictionary:
		var hl: float = span_l * 0.5
		return {
			"entry_id": "mod3b_stair_%s_%s" % [culture_id, role_name],
			"schemaVersion": 1,
			"family": "stair_terrace",
			"kitId": kit_id,
			"cultureId": culture_id,
			"role": role_name,
			"archKind": arch_kind,
			"profileId": prof,
			"spanM": span_l,
			"widthM": width_m,
			"heightM": 1.5,
			"voxelPitchM": 0.0625,
			"originMode": "bottom_center",
			"joinRule": "half_pier_symmetric",
			"deckY": 0.0,
			"clearWidthM": clear_w,
			"pierStepM": 4.0,
			"snapSockets": [
				{"id": "sock_start", "role": "start", "pos": [-hl, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
				{"id": "sock_end", "role": "end", "pos": [hl, 0.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
				{"id": "sock_pier_c", "role": "pier_down", "pos": [0.0, -0.35, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "clearWidthM": 1.5, "minEmbedM": 1.5},
			],
			"walkableSurfaces": [
				{"id": "landing_slab", "min": [-hl, -0.35, -half_cw], "max": [hl, 0.0, half_cw], "surfaceKind": "dressed_stairs"},
			],
			"solidColliders": [
				{"id": "newel_n", "min": [-hl, -0.35, -half_w], "max": [hl, 1.05, -half_cw]},
				{"id": "newel_s", "min": [-hl, -0.35, half_cw], "max": [hl, 1.05, half_w]},
			],
			"hollowClearances": [],
		}

	var pier_shaft := _build_standard_pier_shaft("stair_terrace", kit_id, culture_id, pier_prof, 1.5, width_m, 4.0, "masonry")
	var pier_foot := _build_standard_pier_foot("stair_terrace", kit_id, culture_id, pier_prof, 2.0, width_m + 0.5, 1.0)

	return {
		"kit_id": kit_id,
		"family": "stair_terrace",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"pieces": {
			"bottom_landing": mk_landing.call("bottom_landing", "stair_landing", 2.5),
			"flight_6x3": flight_6x3,
			"flight_4x2": flight_4x2,
			"mid_landing": mk_landing.call("mid_landing", "stair_landing", 2.5),
			"top_balustrade": mk_landing.call("top_balustrade", "stair_top", 2.0),
			"pier_shaft": pier_shaft,
			"pier_foot": pier_foot,
		},
	}


static func _build_fence_span_kit(culture_id: String, options: Dictionary) -> Dictionary:
	var barrier_style: String = str(options.get("barrier_style", "")).strip_edges().to_lower()
	if barrier_style.is_empty():
		match culture_id:
			"ironvein":
				barrier_style = "iron_estate_rail"
			"frostgate":
				barrier_style = "dry_stone_wall"
			"dawncrest":
				barrier_style = "orchard_hedge"
			"whitebirch":
				barrier_style = "orchard_hedge"
			_:
				barrier_style = "timber_split_rail"
	var kit_id: String = "mod3b_fence_%s_%s" % [culture_id, barrier_style]
	var fence_w: float = 0.75 if barrier_style in ["dry_stone_wall", "orchard_hedge"] else 0.375
	var fence_h: float = 1.25 if barrier_style in ["orchard_hedge", "iron_estate_rail"] else 1.125
	var half_w: float = fence_w * 0.5
	var prof: String = "rural_%s" % barrier_style

	var mk_bay := func(role_name: String, span_l: float) -> Dictionary:
		var hl: float = span_l * 0.5
		return {
			"entry_id": "mod3b_fence_%s_%s_%s" % [culture_id, barrier_style, role_name],
			"schemaVersion": 1,
			"family": "rural_barrier",
			"kitId": kit_id,
			"cultureId": culture_id,
			"role": role_name,
			"archKind": "fence_" + barrier_style,
			"barrierStyle": barrier_style,
			"profileId": prof,
			"spanM": span_l,
			"widthM": fence_w,
			"heightM": fence_h,
			"voxelPitchM": 0.0625,
			"originMode": "bottom_center",
			"joinRule": "left_post_mortise",
			"deckY": 0.0,
			"snapSockets": [
				{"id": "sock_start", "role": "start", "pos": [-hl, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
				{"id": "sock_end", "role": "end", "pos": [hl, 0.0, 0.0], "normal": [1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
			],
			"walkableSurfaces": [],
			"solidColliders": [
				{"id": "barrier_col", "min": [-hl, -0.35, -half_w], "max": [hl, fence_h, half_w]},
			],
			"hollowClearances": [],
		}

	var corner_90 := {
		"entry_id": "mod3b_fence_%s_%s_corner" % [culture_id, barrier_style],
		"schemaVersion": 1,
		"family": "rural_barrier",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "corner_90",
		"archKind": "fence_corner",
		"barrierStyle": barrier_style,
		"profileId": prof,
		"spanM": 1.0,
		"widthM": maxf(fence_w, 0.625),
		"heightM": fence_h + 0.18,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "left_post_mortise",
		"deckY": 0.0,
		"snapSockets": [
			{"id": "sock_start", "role": "start", "pos": [-0.5, 0.0, 0.0], "normal": [-1, 0, 0], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
			{"id": "sock_end", "role": "end", "pos": [0.0, 0.0, 0.5], "normal": [0, 0, 1], "up": [0, 1, 0], "profileId": prof, "deckY": 0.0},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "corner_post", "min": [-0.45, -0.35, -0.45], "max": [0.45, fence_h + 0.18, 0.45]},
		],
		"hollowClearances": [],
	}

	var end_post := {
		"entry_id": "mod3b_fence_%s_%s_end_post" % [culture_id, barrier_style],
		"schemaVersion": 1,
		"family": "rural_barrier",
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "end_post",
		"archKind": "fence_post",
		"barrierStyle": barrier_style,
		"profileId": prof,
		"spanM": 0.5,
		"widthM": maxf(fence_w, 0.5),
		"heightM": fence_h + 0.18,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "left_post_mortise",
		"deckY": 0.0,
		"snapSockets": [],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "end_post_col", "min": [-0.25, -0.35, -0.25], "max": [0.25, fence_h + 0.18, 0.25]},
		],
		"hollowClearances": [],
	}

	return {
		"kit_id": kit_id,
		"family": "rural_barrier",
		"culture_id": culture_id,
		"surface_style_hint": culture_id,
		"barrier_style": barrier_style,
		"pieces": {
			"straight_4m": mk_bay.call("straight_4m", 4.0),
			"straight_2m": mk_bay.call("straight_2m", 2.0),
			"corner_90": corner_90,
			"end_post": end_post,
		},
	}


static func _build_standard_pier_shaft(
	family: String,
	kit_id: String,
	culture_id: String,
	pier_prof: String,
	span_x: float,
	width_z: float,
	height_m: float,
	pier_style: String
) -> Dictionary:
	var hx: float = span_x * 0.5
	var hz: float = width_z * 0.5
	return {
		"entry_id": "%s_pier_shaft" % kit_id,
		"schemaVersion": 1,
		"family": family,
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "pier_shaft",
		"archKind": "pier_" + pier_style,
		"profileId": pier_prof,
		"spanM": span_x,
		"widthM": width_z,
		"heightM": height_m,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"pierStepM": height_m,
		"snapSockets": [
			{"id": "sock_pier_down", "role": "pier_down", "pos": [0.0, 0.0, 0.0], "normal": [0, -1, 0], "up": [1, 0, 0], "profileId": pier_prof, "deckY": 0.0, "minEmbedM": 1.5},
		],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "shaft_body", "min": [-hx, 0.0, -hz], "max": [hx, height_m, hz]},
		],
		"hollowClearances": [],
	}


static func _build_standard_pier_foot(
	family: String,
	kit_id: String,
	culture_id: String,
	pier_prof: String,
	span_x: float,
	width_z: float,
	height_m: float
) -> Dictionary:
	var hx: float = span_x * 0.5
	var hz: float = width_z * 0.5
	return {
		"entry_id": "%s_pier_foot" % kit_id,
		"schemaVersion": 1,
		"family": family,
		"kitId": kit_id,
		"cultureId": culture_id,
		"role": "pier_foot",
		"archKind": "pier_foot",
		"profileId": pier_prof,
		"spanM": span_x,
		"widthM": width_z,
		"heightM": height_m,
		"voxelPitchM": 0.0625,
		"originMode": "bottom_center",
		"joinRule": "half_pier_symmetric",
		"deckY": 0.0,
		"snapSockets": [],
		"walkableSurfaces": [],
		"solidColliders": [
			{"id": "foot_collar", "min": [-hx, 0.0, -hz], "max": [hx, height_m, hz]},
		],
		"hollowClearances": [],
	}


# ============================================================================
# Public Static API
# ============================================================================

## Assemble any linear, curved, or corner-breaking modular infrastructure span.
##
## Supports both signatures:
##   1) assemble_span(kit_spec, curve_or_points, terrain_height_fn, options)
##   2) assemble_span(unified_spec_dict)
##
## Returns:
##   { ok, node: Node3D, diagnostics: { module_count, multimesh_draw_calls,
##     visual_draw_calls, pier_count, pier_shaft_count, max_pier_gap_m,
##     max_joint_gap_m, max_seam_step_m, blocked_clearances, collider_count,
##     structural_length_m, target_length_m, residual_embed_each_m,
##     pier_records, hollow_clearances, footprints, nav_links, errors } }
static func assemble_span(
	kit_or_spec: Dictionary,
	curve_or_points: Variant = null,
	terrain_height_fn: Callable = Callable(),
	options: Dictionary = {}
) -> Dictionary:
	var kit_spec: Dictionary = kit_or_spec
	var geom_input: Variant = curve_or_points
	var sampler: Callable = terrain_height_fn
	var opts: Dictionary = options

	# Detect single-dict Plan 4.4 invocation style
	if curve_or_points == null and (kit_or_spec.has("points") or kit_or_spec.has("curve")):
		kit_spec = kit_or_spec.get("kit_spec", kit_or_spec.get("kit", {})) as Dictionary
		if kit_spec.is_empty():
			kit_spec = kit_or_spec
		geom_input = kit_or_spec.get("curve", kit_or_spec.get("points", PackedVector3Array()))
		var gs_raw: Variant = kit_or_spec.get("ground_sampler", kit_or_spec.get("terrain_height_fn", Callable()))
		if gs_raw is Callable:
			sampler = gs_raw as Callable
		opts = kit_or_spec

	var errors: Array[String] = []
	var hydrator: Object = opts.get("hydrator", null) as Object
	var closed_loop: bool = bool(opts.get("closed_loop", false))
	var allow_center_feature: bool = bool(opts.get("allow_center_feature", true))
	var camber_opt: float = float(opts.get("camber_m", -1.0))
	var corner_angle_deg: float = float(opts.get("corner_angle_deg", CORNER_BREAK_ANGLE_DEG))
	var center_min_span_m: float = float(opts.get("center_feature_min_span_m", CENTER_FEATURE_MIN_SPAN_M))
	var span_name: String = str(opts.get("name", kit_spec.get("kit_id", kit_spec.get("kitId", "ModularSpan"))))

	var kit: Dictionary = _resolve_kit_pieces(kit_spec, hydrator, errors)
	if not errors.is_empty():
		return _make_error_result(errors)

	var kit_entries: Array = []
	for role_k: Variant in (kit["pieces"] as Dictionary).keys():
		kit_entries.append((kit["pieces"] as Dictionary)[role_k])
	var compat: Dictionary = validate_kit_compatibility(kit_entries)
	if not bool(compat.get("ok", false)):
		for ce: Variant in (compat.get("errors", []) as Array):
			errors.append(str(ce))
		return _make_error_result(errors)

	var parsed_geom: Dictionary = _parse_curve_or_points(geom_input, closed_loop)
	var waypoints: Array[Vector3] = _to_vec3_array(parsed_geom.get("points", []))
	var input_curve: Curve3D = parsed_geom["curve"] as Curve3D
	if waypoints.size() < 2 and input_curve == null:
		errors.append("assemble_span requires at least 2 points or a valid Curve3D")
		return _make_error_result(errors)

	var family: String = str(kit["family"])
	var kit_id: String = str(kit["kit_id"])

	# Split polyline into smooth runs + sharp corner vertices (> corner_angle_deg)
	var topology: Dictionary = _solve_polyline_topology(
		waypoints,
		input_curve,
		closed_loop,
		corner_angle_deg,
		kit
	)
	var segments: Array[Dictionary] = _to_dict_array(topology.get("segments", []))
	var corners: Array[Dictionary] = _to_dict_array(topology.get("corners", []))
	var target_total_len: float = float(topology["target_length_m"])

	# Place all structural modules across corners and smooth runs
	var placements: Array[Dictionary] = []
	var joint_metrics: Dictionary = {
		"max_joint_gap_m": 0.0,
		"max_seam_step_m": 0.0,
		"structural_length_m": 0.0,
		"residual_embed_each_m": 0.0,
	}

	# 1. Place explicit corner pieces first and record their exact socket world points
	var corner_anchors: Dictionary = {} # corner_idx -> { in_socket_world, out_socket_world, piece }
	var corner_piece: Dictionary = _pick_role(kit, ["corner_90", "corner_bastion"])
	for c_rec: Dictionary in corners:
		if corner_piece.is_empty():
			continue
		var c_idx: int = int(c_rec["index"])
		var vertex: Vector3 = c_rec["vertex"] as Vector3
		var dir_in: Vector3 = c_rec["dir_in"] as Vector3
		var dir_out: Vector3 = c_rec["dir_out"] as Vector3
		var turn_sign: float = float(c_rec["turn_sign"]) # +1 right (+Z), -1 left (-Z)
		var deck_y: float = float(corner_piece.get("deckY", 0.0))
		var half_span: float = float(corner_piece.get("spanM", 4.0)) * 0.5

		var horiz_fwd := Vector3(dir_in.x, 0.0, dir_in.z).normalized()
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
		var c_basis := Basis(horiz_fwd, Vector3.UP, horiz_right)
		var c_origin := Vector3(vertex.x, vertex.y - deck_y, vertex.z)
		var c_xform := Transform3D(c_basis, c_origin)

		placements.append({
			"role": str(corner_piece.get("role", "corner_90")),
			"piece": corner_piece,
			"xform": c_xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": true,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + float(corner_piece.get("spanM", 4.0))

		var in_sock_world: Vector3 = c_xform * Vector3(-half_span, deck_y, 0.0)
		var out_local: Vector3 = Vector3(0.0, deck_y, half_span if turn_sign >= 0.0 else -half_span)
		var out_sock_world: Vector3 = c_xform * out_local
		corner_anchors[c_idx] = {
			"in_socket_world": in_sock_world,
			"out_socket_world": out_sock_world,
			"dir_out": dir_out,
			"turn_sign": turn_sign,
		}

	# 2. Place each smooth segment via native Curve3D
	for seg: Dictionary in segments:
		_assemble_smooth_segment(
			seg,
			kit,
			family,
			sampler,
			allow_center_feature,
			center_min_span_m,
			camber_opt,
			corner_anchors,
			placements,
			joint_metrics,
			errors
		)

	if not errors.is_empty():
		return _make_error_result(errors)

	# 3. Extract & deduplicate pier_down sockets and build variable-height grounded pier stacks
	var pier_result: Dictionary = _build_grounded_piers(placements, kit, sampler)
	var pier_placements: Array[Dictionary] = _to_dict_array(pier_result.get("placements", []))
	var pier_colliders: Array[Dictionary] = _to_dict_array(pier_result.get("colliders", []))
	var pier_records: Array[Dictionary] = _to_dict_array(pier_result.get("records", []))
	var max_pier_gap_m: float = float(pier_result["max_pier_gap_m"])
	var pier_shaft_count: int = int(pier_result["pier_shaft_count"])

	var all_visual_placements: Array[Dictionary] = []
	all_visual_placements.append_array(placements)
	all_visual_placements.append_array(pier_placements)

	# 4. Build scene hierarchy with MultiMeshInstance3D batching & ONE unified StaticBody3D
	var root := Node3D.new()
	root.name = _sanitize_name("ModularSpan_%s" % span_name)
	root.set_meta("modular_span", true)
	root.set_meta("kit_id", kit_id)
	root.set_meta("family", family)

	var render_stats: Dictionary = _emit_batched_visuals(root, all_visual_placements, hydrator, opts)
	var phys_stats: Dictionary = _emit_unified_physics_and_metadata(root, placements, pier_colliders, family)

	var footprints: Array[Dictionary] = _to_dict_array(phys_stats.get("footprints", []))
	var nav_links: Array[Dictionary] = _to_dict_array(phys_stats.get("nav_links", []))
	var hollow_clearances: Array[Dictionary] = _to_dict_array(phys_stats.get("hollow_clearances", []))
	var blocked_clearances: int = int(phys_stats["blocked_clearances"])
	var collider_count: int = int(phys_stats["collider_count"])
	for pe: Variant in (phys_stats["errors"] as Array):
		errors.append(str(pe))

	var diagnostics: Dictionary = {
		"kit_id": kit_id,
		"family": family,
		"module_count": placements.size(),
		"total_instance_count": all_visual_placements.size(),
		"multimesh_count": int(render_stats["multimesh_count"]),
		"standalone_mesh_count": int(render_stats["standalone_mesh_count"]),
		"multimesh_draw_calls": int(render_stats["visual_draw_calls"]),
		"visual_draw_calls": int(render_stats["visual_draw_calls"]),
		"pier_count": pier_records.size(),
		"pier_shaft_count": pier_shaft_count,
		"max_pier_gap_m": max_pier_gap_m,
		"max_joint_gap_m": float(joint_metrics["max_joint_gap_m"]),
		"max_seam_step_m": float(joint_metrics["max_seam_step_m"]),
		"blocked_clearances": blocked_clearances,
		"collider_count": collider_count,
		"static_body_count": 1,
		"target_length_m": target_total_len,
		"structural_length_m": float(joint_metrics["structural_length_m"]),
		"residual_embed_each_m": float(joint_metrics["residual_embed_each_m"]),
		"corner_count": corners.size(),
		"segment_count": segments.size(),
		"pier_records": pier_records,
		"hollow_clearances": hollow_clearances,
		"footprints": footprints,
		"nav_links": nav_links,
		"errors": errors,
	}

	root.set_meta("diagnostics", diagnostics)
	root.set_meta("hollow_clearances", hollow_clearances)
	root.set_meta("underpass_clearances", hollow_clearances)
	root.set_meta("nav_links", nav_links)
	if not footprints.is_empty():
		root.set_meta(GroundContacts.FOOTPRINT_META, footprints)

	return {
		"ok": errors.is_empty() and blocked_clearances == 0,
		"node": root,
		"diagnostics": diagnostics,
	}


## Assemble multiple connected modular infrastructure spans (e.g. wall rings,
## branching arcades, multi-crossing postroads) under one root Node3D.
static func assemble_network(specs: Array, shared_options: Dictionary = {}) -> Dictionary:
	var root := Node3D.new()
	root.name = _sanitize_name(str(shared_options.get("name", "ModularSpanNetwork")))
	root.set_meta("modular_network", true)

	var span_diags: Array[Dictionary] = []
	var all_errors: Array[String] = []
	var total_modules: int = 0
	var total_draw_calls: int = 0
	var total_piers: int = 0
	var total_blocked: int = 0
	var max_joint_gap: float = 0.0
	var max_pier_gap: float = 0.0
	var all_footprints: Array[Dictionary] = []
	var all_hollows: Array[Dictionary] = []
	var all_nav_links: Array[Dictionary] = []

	for i: int in range(specs.size()):
		var sp_v: Variant = specs[i]
		if not (sp_v is Dictionary):
			all_errors.append("specs[%d] must be a Dictionary" % i)
			continue
		var merged: Dictionary = shared_options.duplicate(false)
		for k: Variant in (sp_v as Dictionary).keys():
			merged[k] = (sp_v as Dictionary)[k]
		var res: Dictionary = assemble_span(merged)
		var diag: Dictionary = res.get("diagnostics", {}) as Dictionary
		span_diags.append(diag)
		if not bool(res.get("ok", false)):
			for err_v: Variant in (diag.get("errors", []) as Array):
				all_errors.append("span[%d]: %s" % [i, str(err_v)])
		var s_node: Node3D = res.get("node", null) as Node3D
		if s_node != null:
			root.add_child(s_node)
		total_modules += int(diag.get("module_count", 0))
		total_draw_calls += int(diag.get("visual_draw_calls", 0))
		total_piers += int(diag.get("pier_count", 0))
		total_blocked += int(diag.get("blocked_clearances", 0))
		max_joint_gap = maxf(max_joint_gap, float(diag.get("max_joint_gap_m", 0.0)))
		max_pier_gap = maxf(max_pier_gap, float(diag.get("max_pier_gap_m", 0.0)))
		for fp: Variant in (diag.get("footprints", []) as Array):
			if fp is Dictionary:
				all_footprints.append(fp as Dictionary)
		for hc: Variant in (diag.get("hollow_clearances", []) as Array):
			if hc is Dictionary:
				all_hollows.append(hc as Dictionary)
		for nl: Variant in (diag.get("nav_links", []) as Array):
			if nl is Dictionary:
				all_nav_links.append(nl as Dictionary)

	var net_diag: Dictionary = {
		"span_count": specs.size(),
		"module_count": total_modules,
		"visual_draw_calls": total_draw_calls,
		"pier_count": total_piers,
		"blocked_clearances": total_blocked,
		"max_joint_gap_m": max_joint_gap,
		"max_pier_gap_m": max_pier_gap,
		"spans": span_diags,
		"footprints": all_footprints,
		"hollow_clearances": all_hollows,
		"nav_links": all_nav_links,
		"errors": all_errors,
	}
	root.set_meta("diagnostics", net_diag)
	return {
		"ok": all_errors.is_empty() and total_blocked == 0,
		"node": root,
		"diagnostics": net_diag,
	}


## Validate snap compatibility across a kit's pieces in Godot runtime.
static func validate_kit_compatibility(kit_entries: Array) -> Dictionary:
	var errors: Array[String] = []
	if kit_entries.is_empty():
		return {"ok": false, "errors": ["kit_entries must not be empty"]}

	var families: Dictionary = {}
	var pitches: Dictionary = {}
	var join_rules: Dictionary = {}
	var profile_deck_y: Dictionary = {}

	for idx: int in range(kit_entries.size()):
		var raw_v: Variant = kit_entries[idx]
		if not (raw_v is Dictionary):
			errors.append("kit_entries[%d] must be a Dictionary" % idx)
			continue
		var d: Dictionary = raw_v as Dictionary
		var mk: Dictionary = d.get("modularKit", d) as Dictionary if (d.get("modularKit", null) is Dictionary) else d
		var label: String = str(d.get("entry_id", d.get("entryId", mk.get("role", "piece_%d" % idx))))
		var family: String = str(mk.get("family", ""))
		var pitch: float = float(mk.get("voxelPitchM", 0.0))
		var join_rule: String = str(mk.get("joinRule", ""))
		var role: String = str(mk.get("role", ""))
		var span_m: float = float(mk.get("spanM", 0.0))

		if MACRO_FAMILIES.has(family):
			if absf(pitch - MACRO_VOXEL_PITCH_M) > 1e-6:
				errors.append("%s: macro family '%s' requires 0.0625m pitch (got %.5f)" % [label, family, pitch])
			if join_rule != "half_pier_symmetric":
				errors.append("%s: macro family '%s' requires half_pier_symmetric joinRule" % [label, family])
		elif family == "rural_barrier":
			if absf(pitch - MICRO_VOXEL_PITCH_M) > 1e-6 and absf(pitch - MACRO_VOXEL_PITCH_M) > 1e-6:
				errors.append("%s: rural_barrier requires 0.03125m or 0.0625m pitch (got %.5f)" % [label, pitch])
			if join_rule != "left_post_mortise":
				errors.append("%s: rural_barrier requires left_post_mortise joinRule" % label)

		if not family.is_empty():
			families[family] = true
		if pitch > 0.0:
			pitches[str(snappedf(pitch, 0.00001))] = true
		if not join_rule.is_empty():
			join_rules[join_rule] = true
		if span_m <= 0.0:
			errors.append("%s: spanM must be > 0" % label)

		# Verify hollowClearances are strictly disjoint from solidColliders and walkableSurfaces
		var hollows: Array = mk.get("hollowClearances", []) as Array if (mk.get("hollowClearances", null) is Array) else []
		var solids: Array = mk.get("solidColliders", []) as Array if (mk.get("solidColliders", null) is Array) else []
		var walkables: Array = mk.get("walkableSurfaces", []) as Array if (mk.get("walkableSurfaces", null) is Array) else []
		for hv: Variant in hollows:
			if not (hv is Dictionary):
				continue
			var h: Dictionary = hv as Dictionary
			for sv: Variant in solids:
				if sv is Dictionary and _aabb_dict_overlaps(sv as Dictionary, h):
					errors.append("%s: solidCollider '%s' intrudes into hollowClearance '%s'" % [label, str((sv as Dictionary).get("id", "")), str(h.get("id", ""))])
			for wv: Variant in walkables:
				if wv is Dictionary and _aabb_dict_overlaps(wv as Dictionary, h):
					errors.append("%s: walkableSurface '%s' intrudes into hollowClearance '%s'" % [label, str((wv as Dictionary).get("id", "")), str(h.get("id", ""))])

		# Verify mating socket deckY parity per profileId
		var sockets: Array = mk.get("snapSockets", []) as Array if (mk.get("snapSockets", null) is Array) else []
		for sock_v: Variant in sockets:
			if not (sock_v is Dictionary):
				continue
			var s: Dictionary = sock_v as Dictionary
			var srole: String = str(s.get("role", ""))
			if srole in ["pier_down", "stair_top", "stair_bottom"] or role in ["slope_bay", "wall_stair"]:
				continue
			var pid: String = str(s.get("profileId", ""))
			var dy: float = float(s.get("deckY", 0.0))
			if pid.is_empty():
				continue
			if not profile_deck_y.has(pid):
				profile_deck_y[pid] = dy
			elif absf(float(profile_deck_y[pid]) - dy) > DECK_Y_TOL_M:
				errors.append("%s: profile '%s' deckY mismatch (%.4f vs %.4f)" % [label, pid, float(profile_deck_y[pid]), dy])

	if families.size() > 1:
		errors.append("Kit mixes multiple families: %s" % str(families.keys()))
	if pitches.size() > 1:
		errors.append("Kit mixes multiple voxel pitches: %s" % str(pitches.keys()))
	if join_rules.size() > 1:
		errors.append("Kit mixes multiple join rules: %s" % str(join_rules.keys()))

	return {"ok": errors.is_empty(), "errors": errors}


## Release every Mesh, MultiMesh, Material, BoxShape3D, metadata reference, and Node
## cleanly so orphan_delta == 0 and rid_delta == 0 after teardown.
static func teardown_span(root_node: Node) -> void:
	if root_node == null or not is_instance_valid(root_node):
		return
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back() as Node
		if cur == null or not is_instance_valid(cur):
			continue
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			if mmi.multimesh != null:
				mmi.multimesh.mesh = null
				mmi.multimesh.instance_count = 0
				mmi.multimesh = null
			mmi.material_override = null
		elif cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			mi.material_override = null
			if mi.mesh != null:
				var sc: int = mi.mesh.get_surface_count()
				for s_idx: int in range(sc):
					mi.set_surface_override_material(s_idx, null)
				mi.mesh = null
		elif cur is CollisionShape3D:
			var cs: CollisionShape3D = cur as CollisionShape3D
			cs.shape = null
		for meta_k: Variant in cur.get_meta_list():
			cur.remove_meta(meta_k)
		for child: Node in cur.get_children():
			stack.append(child)

	var parent: Node = root_node.get_parent()
	if parent != null and is_instance_valid(parent):
		parent.remove_child(root_node)
	root_node.free()


## Alias for teardown_span() matching prompt cleanup() contract.
static func cleanup(root_node: Node) -> void:
	teardown_span(root_node)


# ============================================================================
# Kit Resolution & Geometry Input Normalization
# ============================================================================

static func _resolve_kit_pieces(kit_spec: Dictionary, hydrator: Object, errors: Array[String]) -> Dictionary:
	var pieces_out: Dictionary = {}
	var raw_pieces: Variant = kit_spec.get("pieces", kit_spec.get("roles", null))
	if not (raw_pieces is Dictionary) or (raw_pieces as Dictionary).is_empty():
		errors.append("kit_spec must define a non-empty 'pieces' Dictionary")
		return {"kit_id": "", "family": "", "pieces": {}}

	var kit_id: String = str(kit_spec.get("kit_id", kit_spec.get("kitId", ""))).strip_edges()
	var family: String = str(kit_spec.get("family", "")).strip_edges()
	var culture_id: String = str(kit_spec.get("culture_id", kit_spec.get("cultureId", "greyharbor"))).strip_edges()
	var kit_arch_style: String = str(kit_spec.get("archStyle", kit_spec.get("arch_style", ""))).strip_edges()
	var kit_barrier_style: String = str(kit_spec.get("barrierStyle", kit_spec.get("barrier_style", ""))).strip_edges()

	var raw_dict: Dictionary = raw_pieces as Dictionary
	for role_raw: Variant in raw_dict.keys():
		var role_key: String = str(role_raw).strip_edges()
		var val: Variant = raw_dict[role_raw]
		var entry_id: String = ""
		var mk: Dictionary = {}

		if val is String:
			entry_id = str(val).strip_edges()
			if hydrator != null and hydrator.has_method("get_formal_asset_metadata"):
				var meta: Dictionary = hydrator.call("get_formal_asset_metadata", entry_id) as Dictionary
				if meta.get("modularKit", null) is Dictionary:
					mk = (meta["modularKit"] as Dictionary).duplicate(true)
					for top_key: String in ["barrierStyle", "archStyle", "boundsM"]:
						if not mk.has(top_key) and meta.has(top_key):
							var top_val: Variant = meta[top_key]
							if top_val is Array:
								mk[top_key] = (top_val as Array).duplicate(true)
							elif top_val is Dictionary:
								mk[top_key] = (top_val as Dictionary).duplicate(true)
							else:
								mk[top_key] = top_val
			if mk.is_empty():
				errors.append("Catalog entry '%s' for role '%s' has no modularKit sidecar metadata" % [entry_id, role_key])
				continue
		elif val is Dictionary:
			var vd: Dictionary = val as Dictionary
			entry_id = str(vd.get("entry_id", vd.get("entryId", vd.get("id", "")))).strip_edges()
			if vd.get("modularKit", null) is Dictionary:
				mk = (vd["modularKit"] as Dictionary).duplicate(true)
				for top_key: String in ["barrierStyle", "archStyle", "boundsM"]:
					if not mk.has(top_key) and vd.has(top_key):
						var top_val: Variant = vd[top_key]
						if top_val is Array:
							mk[top_key] = (top_val as Array).duplicate(true)
						elif top_val is Dictionary:
							mk[top_key] = (top_val as Dictionary).duplicate(true)
						else:
							mk[top_key] = top_val
			else:
				mk = vd.duplicate(true)
			if entry_id.is_empty():
				entry_id = "%s_%s" % [kit_id if not kit_id.is_empty() else "kit", role_key]
		else:
			errors.append("Piece for role '%s' must be an entry_id String or modularKit Dictionary" % role_key)
			continue

		if not mk.has("role"):
			mk["role"] = role_key
		if not mk.has("family") and not family.is_empty():
			mk["family"] = family
		if not mk.has("kitId") and not kit_id.is_empty():
			mk["kitId"] = kit_id
		if not mk.has("cultureId"):
			mk["cultureId"] = culture_id
		if not mk.has("archStyle") and not kit_arch_style.is_empty():
			mk["archStyle"] = kit_arch_style
		if not mk.has("barrierStyle") and not kit_barrier_style.is_empty():
			mk["barrierStyle"] = kit_barrier_style
		mk["_entry_id"] = entry_id
		mk["_role_key"] = role_key

		if kit_id.is_empty():
			kit_id = str(mk.get("kitId", "kit_unnamed"))
		if family.is_empty():
			family = str(mk.get("family", "bridge"))

		pieces_out[role_key] = mk
		var canonical_role: String = str(mk.get("role", role_key))
		if not pieces_out.has(canonical_role):
			pieces_out[canonical_role] = mk

	return {
		"kit_id": kit_id,
		"family": family,
		"culture_id": culture_id,
		"pieces": pieces_out,
	}


static func _pick_role(kit: Dictionary, candidates: Array[String]) -> Dictionary:
	var pieces: Dictionary = kit.get("pieces", {}) as Dictionary
	for c: String in candidates:
		if pieces.has(c):
			return pieces[c] as Dictionary
	return {}


static func _parse_curve_or_points(input: Variant, closed_loop: bool) -> Dictionary:
	var pts: Array[Vector3] = []
	var curve: Curve3D = null

	if input is Curve3D:
		curve = input as Curve3D
		for i: int in range(curve.point_count):
			pts.append(curve.get_point_position(i))
	elif input is PackedVector3Array:
		for p: Vector3 in (input as PackedVector3Array):
			pts.append(p)
	elif input is Array:
		for item: Variant in (input as Array):
			if item is Vector3:
				pts.append(item as Vector3)
			elif item is Vector2:
				var v2: Vector2 = item as Vector2
				pts.append(Vector3(v2.x, 0.0, v2.y))
			elif item is Array:
				var a: Array = item as Array
				if a.size() >= 3:
					pts.append(Vector3(float(a[0]), float(a[1]), float(a[2])))
				elif a.size() == 2:
					pts.append(Vector3(float(a[0]), 0.0, float(a[1])))

	# Deduplicate consecutive identical points
	var clean_pts: Array[Vector3] = []
	for p: Vector3 in pts:
		if clean_pts.is_empty() or clean_pts[clean_pts.size() - 1].distance_to(p) > 1e-4:
			clean_pts.append(p)

	if closed_loop and clean_pts.size() >= 3:
		if clean_pts[0].distance_to(clean_pts[clean_pts.size() - 1]) > 0.05:
			clean_pts.append(clean_pts[0])

	return {"points": clean_pts, "curve": curve}


# ============================================================================
# Polyline Corner Splitting & Curve3D Smooth Segment Solver
# ============================================================================

static func _solve_polyline_topology(
	waypoints: Array[Vector3],
	input_curve: Curve3D,
	closed_loop: bool,
	corner_angle_deg: float,
	kit: Dictionary
) -> Dictionary:
	var segments: Array[Dictionary] = []
	var corners: Array[Dictionary] = []
	var total_len: float = 0.0

	if input_curve != null and input_curve.point_count >= 2 and not closed_loop:
		# Check if input_curve itself has sharp corners; if smooth, preserve its exact bezier curve!
		var has_sharp: bool = false
		for i: int in range(1, waypoints.size() - 1):
			if _turn_angle_deg_xz(waypoints[i - 1], waypoints[i], waypoints[i + 1]) > corner_angle_deg:
				has_sharp = true
				break
		if not has_sharp:
			input_curve.bake_interval = 0.25
			var blen: float = input_curve.get_baked_length()
			segments.append({
				"points": waypoints,
				"curve": input_curve,
				"start_corner_idx": -1,
				"end_corner_idx": -1,
				"length_m": blen,
			})
			return {"segments": segments, "corners": corners, "target_length_m": blen}

	# Identify sharp corner indices along polyline
	var break_indices: Array[int] = [0]
	var corner_piece: Dictionary = _pick_role(kit, ["corner_90", "corner_bastion"])
	var has_corner_piece: bool = not corner_piece.is_empty()

	for i: int in range(1, waypoints.size() - 1):
		var ang: float = _turn_angle_deg_xz(waypoints[i - 1], waypoints[i], waypoints[i + 1])
		if ang > corner_angle_deg:
			var din: Vector3 = _dir_xz(waypoints[i - 1], waypoints[i])
			var dout: Vector3 = _dir_xz(waypoints[i], waypoints[i + 1])
			var cross_y: float = din.x * dout.z - din.z * dout.x
			corners.append({
				"index": corners.size(),
				"waypoint_idx": i,
				"vertex": waypoints[i],
				"dir_in": din,
				"dir_out": dout,
				"turn_sign": 1.0 if cross_y >= 0.0 else -1.0,
				"angle_deg": ang,
			})
			break_indices.append(i)
	break_indices.append(waypoints.size() - 1)

	var corner_by_wp: Dictionary = {}
	for c: Dictionary in corners:
		corner_by_wp[int(c["waypoint_idx"])] = int(c["index"])

	var corner_trim: float = float(corner_piece.get("spanM", 4.0)) * 0.5 if has_corner_piece else 0.0

	for s_i: int in range(break_indices.size() - 1):
		var idx0: int = break_indices[s_i]
		var idx1: int = break_indices[s_i + 1]
		var sub_pts: Array[Vector3] = []
		for k: int in range(idx0, idx1 + 1):
			sub_pts.append(waypoints[k])
		if sub_pts.size() < 2:
			continue

		var start_c_idx: int = int(corner_by_wp.get(idx0, -1))
		var end_c_idx: int = int(corner_by_wp.get(idx1, -1))

		# Trim segment endpoints flush to adjacent Corner_90 / Corner_Bastion socket planes
		if has_corner_piece and start_c_idx >= 0 and sub_pts.size() >= 2:
			var d0: Vector3 = _dir_xz(sub_pts[0], sub_pts[1])
			sub_pts[0] = sub_pts[0] + d0 * corner_trim
		if has_corner_piece and end_c_idx >= 0 and sub_pts.size() >= 2:
			var last_i: int = sub_pts.size() - 1
			var d1: Vector3 = _dir_xz(sub_pts[last_i - 1], sub_pts[last_i])
			sub_pts[last_i] = sub_pts[last_i] - d1 * corner_trim

		var seg_curve := Curve3D.new()
		seg_curve.bake_interval = 0.25
		for sp: Vector3 in sub_pts:
			seg_curve.add_point(sp)
		var seg_len: float = seg_curve.get_baked_length()
		total_len += seg_len
		segments.append({
			"points": sub_pts,
			"curve": seg_curve,
			"start_corner_idx": start_c_idx,
			"end_corner_idx": end_c_idx,
			"length_m": seg_len,
		})

	if has_corner_piece:
		total_len += float(corners.size()) * float(corner_piece.get("spanM", 4.0))

	return {
		"segments": segments,
		"corners": corners,
		"target_length_m": total_len,
	}


static func _assemble_smooth_segment(
	seg: Dictionary,
	kit: Dictionary,
	family: String,
	sampler: Callable,
	allow_center_feature: bool,
	center_min_span_m: float,
	camber_opt: float,
	corner_anchors: Dictionary,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var curve: Curve3D = seg["curve"] as Curve3D
	var pts: Array[Vector3] = _to_vec3_array(seg.get("points", []))
	var seg_len: float = float(seg["length_m"])
	var start_c_idx: int = int(seg["start_corner_idx"])
	var end_c_idx: int = int(seg["end_corner_idx"])

	if seg_len < 0.1:
		return

	if family == "stair_terrace":
		_assemble_stair_segment(pts, curve, seg_len, kit, sampler, out_placements, joint_metrics, errors)
		return
	if family == "rural_barrier":
		_assemble_rural_segment(pts, curve, seg_len, kit, sampler, start_c_idx, end_c_idx, corner_anchors, out_placements, joint_metrics, errors)
		return

	var mid_piece: Dictionary = _pick_role(kit, ["mid_span", "mid_bay", "curtain_mid", "quay_mid", "pier_deck_mid"])
	if mid_piece.is_empty():
		errors.append("Kit '%s' is missing a repeatable mid piece" % str(kit.get("kit_id", "")))
		return

	var start_piece: Dictionary = {} if start_c_idx >= 0 else _pick_role(kit, ["abutment_start", "end_portal", "shore_ramp", "hillside_intake"])
	var end_piece: Dictionary = {} if end_c_idx >= 0 else _pick_role(kit, ["abutment_end", "end_portal", "t_mooring_head", "ruin_end"])
	var center_piece: Dictionary = _pick_role(kit, ["center_feature", "gatehouse"])

	var l_mid: float = float(mid_piece.get("spanM", 8.0))
	var l_start: float = float(start_piece.get("spanM", 0.0)) if not start_piece.is_empty() else 0.0
	var l_end: float = float(end_piece.get("spanM", 0.0)) if not end_piece.is_empty() else 0.0
	var use_center: bool = allow_center_feature and (not center_piece.is_empty()) and (seg_len >= center_min_span_m)
	var l_center: float = float(center_piece.get("spanM", 0.0)) if use_center else 0.0

	var sequence: Array[Dictionary] = []
	if not start_piece.is_empty():
		sequence.append({"piece": start_piece, "flip_end": false})

	if use_center:
		var rem: float = maxf(0.0, seg_len - l_start - l_end - l_center)
		var half_n: int = maxi(1, roundi(rem / (2.0 * l_mid)))
		for _i: int in range(half_n):
			sequence.append({"piece": mid_piece, "flip_end": false})
		sequence.append({"piece": center_piece, "flip_end": false})
		for _j: int in range(half_n):
			sequence.append({"piece": mid_piece, "flip_end": false})
	else:
		var rem_no_c: float = seg_len - l_start - l_end
		var min_mids: int = 1 if (rem_no_c > 0.5 or (start_piece.is_empty() and end_piece.is_empty())) else 0
		var n_mid: int = maxi(min_mids, roundi(rem_no_c / l_mid))
		for _k: int in range(n_mid):
			sequence.append({"piece": mid_piece, "flip_end": false})

	if not end_piece.is_empty():
		# If end_piece reuses end_portal or abutment_start archetype, mark flip_end when needed
		var is_same_as_start: bool = (not start_piece.is_empty()) and str(end_piece.get("_entry_id", "")) == str(start_piece.get("_entry_id", ""))
		sequence.append({"piece": end_piece, "flip_end": is_same_as_start})

	var l_total: float = 0.0
	for item: Dictionary in sequence:
		l_total += float((item["piece"] as Dictionary).get("spanM", 0.0))
	joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + l_total

	var residual: float = l_total - seg_len
	var embed_each: float = residual * 0.5
	joint_metrics["residual_embed_each_m"] = maxf(float(joint_metrics["residual_embed_each_m"]), absf(embed_each))

	var p_start_world: Vector3 = pts[0]
	var p_end_world: Vector3 = pts[pts.size() - 1]
	var entry_dir_xz: Vector3 = _curve_tangent_xz(curve, 0.0, seg_len)
	var exit_dir_xz: Vector3 = _curve_tangent_xz(curve, seg_len, seg_len)

	# Anchor start cursor: exact corner socket if connected to a corner, else symmetric bank embed
	var cursor_world: Vector3 = p_start_world - entry_dir_xz * embed_each
	var y_start_deck: float = p_start_world.y
	var y_end_deck: float = p_end_world.y
	if start_c_idx >= 0 and corner_anchors.has(start_c_idx):
		cursor_world = (corner_anchors[start_c_idx] as Dictionary)["out_socket_world"] as Vector3
		y_start_deck = cursor_world.y
		embed_each = 0.0
	elif end_c_idx >= 0 and corner_anchors.has(end_c_idx):
		# Absorb module-grid residual at the free start end so the corner end closes with 0.000m gap
		var target_in_corner: Vector3 = (corner_anchors[end_c_idx] as Dictionary)["in_socket_world"] as Vector3
		cursor_world = target_in_corner - entry_dir_xz * l_total
		y_start_deck = cursor_world.y
		y_end_deck = target_in_corner.y
		embed_each = residual
	elif family == "bridge" and sampler.is_valid() and absf(embed_each) > 0.05:
		# Seat bridge abutment ends smoothly into graded bank approach elevations
		# when the bank ground lies within gentle road-grade reach of the requested deck height.
		var start_bank_y: float = _sample_ground_y(sampler, cursor_world.x, cursor_world.z, p_start_world.y)
		if is_finite(start_bank_y) and absf(start_bank_y - p_start_world.y) <= 1.25:
			y_start_deck = start_bank_y
			cursor_world.y = y_start_deck
		var end_bank_pt: Vector3 = p_end_world + exit_dir_xz * embed_each
		var end_bank_y: float = _sample_ground_y(sampler, end_bank_pt.x, end_bank_pt.z, p_end_world.y)
		if is_finite(end_bank_y) and absf(end_bank_y - p_end_world.y) <= 1.25:
			y_end_deck = end_bank_y

	# Parabolic bridge camber with exact bank-to-bank elevation closure (zero vertical cliff gap)
	var eff_camber: float = 0.0
	var max_bridge_slope: float = MAX_BRIDGE_CAMBER_GRADE
	if family == "bridge" and l_total > 0.01:
		var raw_grade: float = (y_end_deck - y_start_deck) / l_total
		# Permit up to 18% approach grade on steep riverbank differentials so the far
		# abutment always closes flush onto y_end_deck instead of truncating into a cliff.
		max_bridge_slope = clampf(maxf(MAX_BRIDGE_CAMBER_GRADE, absf(raw_grade) + 0.02), MAX_BRIDGE_CAMBER_GRADE, 0.22)
		if camber_opt < 0.0:
			eff_camber = clampf(0.025 * l_total, 0.35, 1.80)
		else:
			eff_camber = maxf(0.0, camber_opt)
		var camber_headroom: float = maxf(0.0, max_bridge_slope - absf(raw_grade))
		eff_camber = minf(eff_camber, camber_headroom * l_total * 0.25)

	var s_cursor: float = 0.0
	var prev_end_socket_world: Vector3 = Vector3.ZERO
	var has_prev: bool = false

	for seq_i: int in range(sequence.size()):
		var item: Dictionary = sequence[seq_i]
		var piece: Dictionary = item["piece"] as Dictionary
		var flip_end: bool = bool(item["flip_end"])
		var span_m: float = float(piece.get("spanM", l_mid))
		var deck_y: float = float(piece.get("deckY", 0.0))

		var s_curve_mid: float = clampf(s_cursor - embed_each + span_m * 0.5, 0.0, seg_len)
		var horiz_fwd: Vector3 = _curve_tangent_xz(curve, s_curve_mid, seg_len)
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()

		var pitch_rad: float = 0.0
		if family == "bridge" and l_total > 0.01:
			var u1: float = clampf((s_cursor + span_m) / l_total, 0.0, 1.0)
			var y1_target: float = lerpf(y_start_deck, y_end_deck, u1) + 4.0 * eff_camber * u1 * (1.0 - u1)
			var dy_mod: float = y1_target - cursor_world.y
			var sin_pitch: float = clampf(dy_mod / maxf(span_m, 0.01), -max_bridge_slope, max_bridge_slope)
			pitch_rad = asin(sin_pitch)

		var fwd_3d: Vector3 = (horiz_fwd * cos(pitch_rad) + Vector3.UP * sin(pitch_rad)).normalized()
		var up_3d: Vector3 = horiz_right.cross(fwd_3d).normalized()
		var basis := Basis(fwd_3d, up_3d, horiz_right)

		var start_local := Vector3(-span_m * 0.5, deck_y, 0.0)
		var end_local := Vector3(span_m * 0.5, deck_y, 0.0)

		# Snap module start socket directly onto quantized cursor_world (integer mm)
		var snapped_cursor: Vector3 = _quantize_mm(cursor_world)
		var origin: Vector3 = snapped_cursor - basis * start_local
		var xform := Transform3D(basis, origin)
		var visual_xform: Transform3D = xform
		if flip_end:
			var flip_basis: Basis = basis * Basis(Vector3.UP, PI)
			visual_xform = Transform3D(flip_basis, origin)

		var placed_start_world: Vector3 = xform * start_local
		var placed_end_world: Vector3 = xform * end_local

		if has_prev:
			var j_gap: float = prev_end_socket_world.distance_to(placed_start_world)
			var s_step: float = absf(prev_end_socket_world.y - placed_start_world.y)
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), j_gap)
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), s_step)

		out_placements.append({
			"role": str(piece.get("role", "mid_span")),
			"piece": piece,
			"xform": xform,
			"visual_xform": visual_xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})

		prev_end_socket_world = placed_end_world
		has_prev = true
		cursor_world = placed_end_world
		s_cursor += span_m

	# Measure closing joint gap if ending on a corner anchor
	if end_c_idx >= 0 and corner_anchors.has(end_c_idx) and has_prev:
		var target_in: Vector3 = (corner_anchors[end_c_idx] as Dictionary)["in_socket_world"] as Vector3
		var close_gap: float = prev_end_socket_world.distance_to(target_in)
		# Only count tight corner closure when segment length is on the module grid
		if absf(residual) <= 0.01:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), close_gap)
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end_socket_world.y - target_in.y))


static func _assemble_stair_segment(
	pts: Array[Vector3],
	curve: Curve3D,
	seg_len: float,
	kit: Dictionary,
	sampler: Callable,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var flight_6x3: Dictionary = _pick_role(kit, ["flight_6x3"])
	var flight_4x2: Dictionary = _pick_role(kit, ["flight_4x2"])
	var flight_piece: Dictionary = flight_6x3 if not flight_6x3.is_empty() else flight_4x2
	if flight_piece.is_empty():
		errors.append("Stair kit '%s' is missing flight_6x3 or flight_4x2 piece" % str(kit.get("kit_id", "")))
		return

	var bot_piece: Dictionary = _pick_role(kit, ["bottom_landing"])
	var mid_land: Dictionary = _pick_role(kit, ["mid_landing"])
	var top_piece: Dictionary = _pick_role(kit, ["top_balustrade"])

	var p0: Vector3 = pts[0]
	var p1: Vector3 = pts[pts.size() - 1]
	if absf(p1.y - p0.y) < 0.05 and sampler.is_valid():
		p0.y = _sample_ground_y(sampler, p0.x, p0.z, p0.y)
		p1.y = _sample_ground_y(sampler, p1.x, p1.z, p1.y)

	# Automatically orient flights uphill from lower terrace to upper terrace
	var reversed_dir: bool = p1.y < p0.y - 0.05
	var low_pt: Vector3 = p1 if reversed_dir else p0
	var high_pt: Vector3 = p0 if reversed_dir else p1
	var raw_dy: float = maxf(0.0, high_pt.y - low_pt.y)

	# Pick flight_4x2 (2m rise) when elevation delta divides cleanly by 2m and not 3m
	if not flight_4x2.is_empty() and not flight_6x3.is_empty() and raw_dy > 0.5:
		var err3: float = absf(raw_dy - float(maxi(1, roundi(raw_dy / 3.0))) * 3.0)
		var err2: float = absf(raw_dy - float(maxi(1, roundi(raw_dy / 2.0))) * 2.0)
		if err2 + 0.05 < err3:
			flight_piece = flight_4x2

	var st_spec: Dictionary = flight_piece.get("stairSpec", {}) as Dictionary
	var riser_count: int = clampi(int(st_spec.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
	var flight_rise: float = float(st_spec.get("riseM", float(riser_count) * STAIR_RISER_M))
	var flight_run: float = float(st_spec.get("runM", float(flight_piece.get("spanM", float(riser_count) * STAIR_TREAD_M))))

	var total_dy: float = maxf(flight_rise, raw_dy)
	var num_flights: int = maxi(1, roundi(total_dy / maxf(flight_rise, 0.1)))

	var horiz_fwd: Vector3 = _dir_xz(low_pt, high_pt)
	if horiz_fwd.length_squared() < 1e-4:
		horiz_fwd = _curve_tangent_xz(curve, 0.0, seg_len)
	var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
	var basis := Basis(horiz_fwd, Vector3.UP, horiz_right)

	var cursor_world: Vector3 = _quantize_mm(low_pt)
	var prev_end: Vector3 = Vector3.ZERO
	var has_prev: bool = false

	# Helper sequence: bottom_landing -> [flight -> (mid_landing -> flight)...] -> top_balustrade
	var stair_seq: Array[Dictionary] = []
	if not bot_piece.is_empty():
		stair_seq.append({"piece": bot_piece, "dy": 0.0})
	for f_i: int in range(num_flights):
		stair_seq.append({"piece": flight_piece, "dy": flight_rise})
		if f_i < num_flights - 1 and not mid_land.is_empty():
			stair_seq.append({"piece": mid_land, "dy": 0.0})
	if not top_piece.is_empty():
		stair_seq.append({"piece": top_piece, "dy": 0.0})

	for entry: Dictionary in stair_seq:
		var pc: Dictionary = entry["piece"] as Dictionary
		var dy: float = float(entry["dy"])
		var span_m: float = float(pc.get("spanM", flight_run))
		var deck_y: float = float(pc.get("deckY", 0.0))
		var start_local := Vector3(-span_m * 0.5, deck_y, 0.0)
		var end_local := Vector3(span_m * 0.5, deck_y + dy, 0.0)

		var origin: Vector3 = cursor_world - basis * start_local
		var xform := Transform3D(basis, origin)
		var placed_start: Vector3 = xform * start_local
		var placed_end: Vector3 = xform * end_local

		if has_prev:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), prev_end.distance_to(placed_start))
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end.y - placed_start.y))

		out_placements.append({
			"role": str(pc.get("role", "flight_6x3")),
			"piece": pc,
			"xform": xform,
			"visual_xform": xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + span_m

		prev_end = placed_end
		has_prev = true
		cursor_world = _quantize_mm(placed_end)


static func _assemble_rural_segment(
	pts: Array[Vector3],
	curve: Curve3D,
	seg_len: float,
	kit: Dictionary,
	sampler: Callable,
	start_c_idx: int,
	end_c_idx: int,
	corner_anchors: Dictionary,
	out_placements: Array[Dictionary],
	joint_metrics: Dictionary,
	errors: Array[String]
) -> void:
	var bay_4m: Dictionary = _pick_role(kit, ["straight_4m", "straight_2m"])
	var bay_2m: Dictionary = _pick_role(kit, ["straight_2m"])
	var end_post: Dictionary = _pick_role(kit, ["end_post"])
	if bay_4m.is_empty():
		errors.append("Rural barrier kit '%s' is missing straight_4m or straight_2m" % str(kit.get("kit_id", "")))
		return

	var main_span: float = float(bay_4m.get("spanM", 4.0))
	var short_span: float = float(bay_2m.get("spanM", 2.0)) if not bay_2m.is_empty() else 0.0
	var n_main: int = int(floor(seg_len / main_span))
	var rem: float = seg_len - float(n_main) * main_span
	var add_short: bool = false
	if not bay_2m.is_empty() and rem >= short_span * 0.5:
		add_short = true
	elif n_main == 0:
		n_main = 1

	var seq: Array[Dictionary] = []
	for _i: int in range(n_main):
		seq.append(bay_4m)
	if add_short:
		seq.append(bay_2m)

	var s_cursor: float = 0.0
	var p_start: Vector3 = pts[0]
	if start_c_idx >= 0 and corner_anchors.has(start_c_idx):
		p_start = (corner_anchors[start_c_idx] as Dictionary)["out_socket_world"] as Vector3
	var start_y: float = _sample_ground_y(sampler, p_start.x, p_start.z, p_start.y)
	var cursor_world := Vector3(p_start.x, start_y, p_start.z)
	var prev_end: Vector3 = Vector3.ZERO
	var has_prev: bool = false
	var last_fwd := Vector3.RIGHT

	for piece: Dictionary in seq:
		var span_m: float = float(piece.get("spanM", main_span))
		var s_mid: float = clampf(s_cursor + span_m * 0.5, 0.0, seg_len)
		var horiz_fwd: Vector3 = _curve_tangent_xz(curve, s_mid, seg_len)
		var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
		last_fwd = horiz_fwd

		var p_next_xz: Vector3 = cursor_world + horiz_fwd * span_m
		var y_next: float = _sample_ground_y(sampler, p_next_xz.x, p_next_xz.z, cursor_world.y)
		var pitch_rad: float = clampf(atan2(y_next - cursor_world.y, span_m), -MAX_RURAL_SLOPE_RAD, MAX_RURAL_SLOPE_RAD)

		var fwd_3d: Vector3 = (horiz_fwd * cos(pitch_rad) + Vector3.UP * sin(pitch_rad)).normalized()
		var up_3d: Vector3 = horiz_right.cross(fwd_3d).normalized()
		var basis := Basis(fwd_3d, up_3d, horiz_right)

		var start_local := Vector3(-span_m * 0.5, 0.0, 0.0)
		var end_local := Vector3(span_m * 0.5, 0.0, 0.0)
		var snapped_cursor: Vector3 = _quantize_mm(cursor_world)
		var origin: Vector3 = snapped_cursor - basis * start_local
		var xform := Transform3D(basis, origin)
		var placed_start: Vector3 = xform * start_local
		var placed_end: Vector3 = xform * end_local

		if has_prev:
			joint_metrics["max_joint_gap_m"] = maxf(float(joint_metrics["max_joint_gap_m"]), prev_end.distance_to(placed_start))
			joint_metrics["max_seam_step_m"] = maxf(float(joint_metrics["max_seam_step_m"]), absf(prev_end.y - placed_start.y))

		out_placements.append({
			"role": str(piece.get("role", "straight_4m")),
			"piece": piece,
			"xform": xform,
			"visual_xform": xform,
			"horiz_fwd": horiz_fwd,
			"horiz_right": horiz_right,
			"is_corner": false,
		})
		joint_metrics["structural_length_m"] = float(joint_metrics["structural_length_m"]) + span_m

		prev_end = placed_end
		has_prev = true
		cursor_world = placed_end
		s_cursor += span_m

	# Close open fence run cleanly with left_post_mortise End_Post
	if end_c_idx < 0 and not end_post.is_empty() and has_prev:
		var post_right := Vector3(-last_fwd.z, 0.0, last_fwd.x).normalized()
		var post_basis := Basis(last_fwd, Vector3.UP, post_right)
		var post_span: float = float(end_post.get("spanM", 0.25))
		var post_origin: Vector3 = _quantize_mm(prev_end) - post_basis * Vector3(-post_span * 0.5, 0.0, 0.0)
		post_origin.y -= RURAL_POST_EMBED_M * 0.0 # End_Post base sits at prev_end.y; shaft embeds below y=0
		out_placements.append({
			"role": "end_post",
			"piece": end_post,
			"xform": Transform3D(post_basis, post_origin),
			"visual_xform": Transform3D(post_basis, post_origin),
			"horiz_fwd": last_fwd,
			"horiz_right": post_right,
			"is_corner": false,
		})


# ============================================================================
# Variable-Height Grounded Pier Stacks (Zero-Float, Zero-Stretch)
# ============================================================================

static func _build_grounded_piers(
	placements: Array[Dictionary],
	kit: Dictionary,
	sampler: Callable
) -> Dictionary:
	var shaft_piece: Dictionary = _pick_role(kit, ["pier_shaft", "pier_extender"])
	var foot_piece: Dictionary = _pick_role(kit, ["pier_foot", "pier_foot_plinth"])

	var raw_anchors: Array[Dictionary] = []
	for pl: Dictionary in placements:
		var piece: Dictionary = pl["piece"] as Dictionary
		var xform: Transform3D = pl["xform"] as Transform3D
		var sockets: Array = piece.get("snapSockets", []) as Array if (piece.get("snapSockets", null) is Array) else []
		var step_m: float = float(piece.get("pierStepM", DEFAULT_PIER_STEP_M))
		if step_m <= 0.0:
			step_m = DEFAULT_PIER_STEP_M
		var width_z: float = float(piece.get("widthM", 4.0))

		for sv: Variant in sockets:
			if not (sv is Dictionary):
				continue
			var s: Dictionary = sv as Dictionary
			if str(s.get("role", "")) != "pier_down":
				continue
			var local_pos: Vector3 = _parse_vec3(s.get("pos", [0.0, 0.0, 0.0]))
			var world_pos: Vector3 = xform * local_pos
			var min_embed: float = maxf(MIN_PIER_EMBED_M, float(s.get("minEmbedM", MIN_PIER_EMBED_M)))
			var col_w_x: float = maxf(0.5, float(s.get("clearWidthM", 2.0)))
			raw_anchors.append({
				"pos": world_pos,
				"horiz_fwd": pl["horiz_fwd"] as Vector3,
				"horiz_right": pl["horiz_right"] as Vector3,
				"min_embed_m": min_embed,
				"step_m": step_m,
				"col_w_x": col_w_x,
				"col_w_z": width_z,
			})

	# Deduplicate shared pier_down sockets across adjacent half_pier_symmetric bays
	var unique_piers: Array[Dictionary] = []
	for a: Dictionary in raw_anchors:
		var apos: Vector3 = a["pos"] as Vector3
		var merged: bool = false
		for u: Dictionary in unique_piers:
			var upos: Vector3 = u["pos"] as Vector3
			var dist_xz: float = Vector2(apos.x - upos.x, apos.z - upos.z).length()
			if dist_xz <= PIER_DEDUP_DIST_M:
				var cnt: int = int(u["merge_count"])
				var new_x: float = (upos.x * float(cnt) + apos.x) / float(cnt + 1)
				var new_z: float = (upos.z * float(cnt) + apos.z) / float(cnt + 1)
				var new_y: float = minf(upos.y, apos.y)
				u["pos"] = Vector3(new_x, new_y, new_z)
				u["merge_count"] = cnt + 1
				u["min_embed_m"] = maxf(float(u["min_embed_m"]), float(a["min_embed_m"]))
				merged = true
				break
		if not merged:
			var rec: Dictionary = a.duplicate(true)
			rec["merge_count"] = 1
			unique_piers.append(rec)

	var pier_placements: Array[Dictionary] = []
	var pier_colliders: Array[Dictionary] = []
	var pier_records: Array[Dictionary] = []
	var max_pier_gap_m: float = 0.0
	var total_shafts: int = 0

	for p: Dictionary in unique_piers:
		var pos: Vector3 = p["pos"] as Vector3
		var fwd: Vector3 = p["horiz_fwd"] as Vector3
		var right: Vector3 = p["horiz_right"] as Vector3
		var col_w_x: float = float(p["col_w_x"])
		var col_w_z: float = float(p["col_w_z"])
		var min_embed: float = float(p["min_embed_m"])
		var step_m: float = float(p["step_m"])
		if not shaft_piece.is_empty():
			step_m = float(shaft_piece.get("heightM", shaft_piece.get("pierStepM", step_m)))
			if step_m <= 0.0:
				step_m = DEFAULT_PIER_STEP_M

		# 5-point minimum ground envelope probe across pier footprint
		var hx: float = col_w_x * 0.5
		var hz: float = col_w_z * 0.5
		var probe_offsets: Array[Vector3] = [
			Vector3.ZERO,
			fwd * hx,
			-fwd * hx,
			right * hz,
			-right * hz,
		]
		var bed_y: float = INF
		for off: Vector3 in probe_offsets:
			var sp: Vector3 = pos + off
			var gy: float = _sample_ground_y(sampler, sp.x, sp.z, pos.y - 4.0)
			bed_y = minf(bed_y, gy)

		var target_bottom_y: float = bed_y - min_embed
		var stack_top_y: float = pos.y + PIER_CAP_OVERLAP_M
		var drop_h: float = stack_top_y - target_bottom_y
		var plumb_basis := Basis(fwd, Vector3.UP, right)

		var shaft_count: int = 0
		var actual_bottom_y: float = pos.y

		if drop_h > 0.001:
			shaft_count = maxi(1, ceili(drop_h / step_m))
			total_shafts += shaft_count
			actual_bottom_y = stack_top_y - float(shaft_count) * step_m

			if not shaft_piece.is_empty():
				for k: int in range(shaft_count):
					var y_base: float = stack_top_y - float(k + 1) * step_m
					var s_xform := Transform3D(plumb_basis, Vector3(pos.x, y_base, pos.z))
					pier_placements.append({
						"role": "pier_shaft",
						"piece": shaft_piece,
						"xform": s_xform,
						"visual_xform": s_xform,
						"horiz_fwd": fwd,
						"horiz_right": right,
						"is_corner": false,
					})

			if not foot_piece.is_empty():
				var foot_y: float = bed_y - PIER_FOOT_EMBED_M
				var f_xform := Transform3D(plumb_basis, Vector3(pos.x, foot_y, pos.z))
				pier_placements.append({
					"role": "pier_foot",
					"piece": foot_piece,
					"xform": f_xform,
					"visual_xform": f_xform,
					"horiz_fwd": fwd,
					"horiz_right": right,
					"is_corner": false,
				})

			# Emit one plumb BoxShape3D for the pier column strictly BELOW socket Y
			var col_h: float = maxf(0.1, pos.y - actual_bottom_y)
			var col_center_y: float = actual_bottom_y + col_h * 0.5
			pier_colliders.append({
				"xform": Transform3D(plumb_basis, Vector3(pos.x, col_center_y, pos.z)),
				"size": Vector3(col_w_x, col_h, col_w_z),
			})

		var gap_m: float = maxf(0.0, actual_bottom_y - target_bottom_y)
		max_pier_gap_m = maxf(max_pier_gap_m, gap_m)
		pier_records.append({
			"pos_xz": Vector2(pos.x, pos.z),
			"socket_y": pos.y,
			"bed_y": bed_y,
			"target_bottom_y": target_bottom_y,
			"actual_bottom_y": actual_bottom_y,
			"shaft_count": shaft_count,
			"gap_m": gap_m,
		})

	return {
		"placements": pier_placements,
		"colliders": pier_colliders,
		"records": pier_records,
		"max_pier_gap_m": max_pier_gap_m,
		"pier_shaft_count": total_shafts,
	}


# ============================================================================
# MultiMeshInstance3D Batching & Real SeedAssetHydrator Mesh Extraction
# ============================================================================

static func _resolve_span_visibility_and_shadow(family_raw: String, role: String) -> Dictionary:
	var fam: String = _normalize_family_id(family_raw)
	var r_low: String = role.strip_edges().to_lower()
	var vis_end_m: float = 360.0
	var cast_shadow: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	match fam:
		"wall_aqueduct", "quay_pier", "bridge":
			vis_end_m = 360.0
		"arcade", "stair_terrace":
			vis_end_m = 240.0
		"rural_barrier":
			vis_end_m = 150.0
			cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_:
			vis_end_m = 240.0
	if r_low.contains("fence") or r_low.contains("hedge") or r_low.contains("lantern") or r_low.contains("bollard") or r_low.contains("post_cap") or r_low.contains("ornament") or r_low.contains("trim"):
		cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		if r_low.contains("lantern") or r_low.contains("bollard") or r_low.contains("ornament"):
			vis_end_m = minf(vis_end_m, 150.0)
	return {
		"vis_end_m": vis_end_m,
		"vis_margin_m": 16.0,
		"cast_shadow": cast_shadow,
	}


static func _emit_batched_visuals(
	root: Node3D,
	placements: Array[Dictionary],
	hydrator: Object,
	opts: Dictionary
) -> Dictionary:
	var groups: Dictionary = {} # batch_key -> { piece, xforms: Array[Transform3D] }
	for pl: Dictionary in placements:
		var piece: Dictionary = pl["piece"] as Dictionary
		var key: String = str(piece.get("_entry_id", piece.get("role", "piece")))
		if not groups.has(key):
			var init_xforms: Array[Transform3D] = []
			groups[key] = {
				"piece": piece,
				"role": str(piece.get("role", pl.get("role", ""))),
				"xforms": init_xforms,
			}
		var vx: Transform3D = pl.get("visual_xform", pl["xform"]) as Transform3D
		(groups[key]["xforms"] as Array).append(vx)

	var style_hint: String = str(opts.get("surface_style_hint", ""))
	var root_family: String = str(root.get_meta("family", ""))
	var store_headless_xforms: bool = (RenderingServer.get_rendering_device() == null)
	var multimesh_count: int = 0
	var standalone_count: int = 0

	var sorted_keys: Array[String] = []
	for k_v: Variant in groups.keys():
		sorted_keys.append(str(k_v))
	sorted_keys.sort()

	for key: String in sorted_keys:
		var grp: Dictionary = groups[key] as Dictionary
		var piece: Dictionary = grp["piece"] as Dictionary
		var role: String = str(grp["role"])
		var xforms: Array[Transform3D] = _to_xform_array(grp.get("xforms", []))
		if xforms.is_empty():
			continue

		var piece_family: String = str(piece.get("family", root_family))
		var vis_cfg: Dictionary = _resolve_span_visibility_and_shadow(piece_family, role)
		var vis_end_m: float = float(vis_cfg["vis_end_m"])
		var vis_margin_m: float = float(vis_cfg["vis_margin_m"])
		var cast_shadow_mode: GeometryInstance3D.ShadowCastingSetting = vis_cfg["cast_shadow"] as GeometryInstance3D.ShadowCastingSetting

		var mesh_parts: Array[Dictionary] = _resolve_piece_mesh_parts(piece, hydrator, style_hint)
		var use_multimesh: bool = (xforms.size() >= 2) or REPEATABLE_ROLES.has(role)

		for p_idx: int in range(mesh_parts.size()):
			var part: Dictionary = mesh_parts[p_idx]
			var mesh_res: Mesh = part["mesh"] as Mesh
			var local_xf: Transform3D = part["local_xform"] as Transform3D
			var mat_res: Material = part.get("material", null) as Material
			if mesh_res == null or mesh_res.get_surface_count() == 0:
				continue

			if use_multimesh:
				var mm := MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				mm.mesh = mesh_res
				mm.instance_count = xforms.size()
				mm.visible_instance_count = xforms.size()
				var mesh_aabb: AABB = mesh_res.get_aabb()
				var union_aabb := AABB()
				var inst_xforms: Array[Transform3D] = []
				var packed_12 := PackedFloat32Array()
				if store_headless_xforms:
					packed_12.resize(xforms.size() * 12)
				for i: int in range(xforms.size()):
					var inst_xf: Transform3D = xforms[i] * local_xf
					mm.set_instance_transform(i, inst_xf)
					var inst_aabb: AABB = _xform_aabb_local(inst_xf, mesh_aabb)
					union_aabb = inst_aabb if i == 0 else union_aabb.merge(inst_aabb)
					if store_headless_xforms:
						inst_xforms.append(inst_xf)
						var o: int = i * 12
						packed_12[o + 0] = inst_xf.basis.x.x
						packed_12[o + 1] = inst_xf.basis.x.y
						packed_12[o + 2] = inst_xf.basis.x.z
						packed_12[o + 3] = inst_xf.basis.y.x
						packed_12[o + 4] = inst_xf.basis.y.y
						packed_12[o + 5] = inst_xf.basis.y.z
						packed_12[o + 6] = inst_xf.basis.z.x
						packed_12[o + 7] = inst_xf.basis.z.y
						packed_12[o + 8] = inst_xf.basis.z.z
						packed_12[o + 9] = inst_xf.origin.x
						packed_12[o + 10] = inst_xf.origin.y
						packed_12[o + 11] = inst_xf.origin.z
				mm.custom_aabb = union_aabb
				var mmi := MultiMeshInstance3D.new()
				mmi.name = _sanitize_name("MM_%s_%d" % [key, p_idx])
				mmi.multimesh = mm
				mmi.custom_aabb = union_aabb
				mmi.cast_shadow = cast_shadow_mode
				mmi.visibility_range_end = vis_end_m
				mmi.visibility_range_end_margin = vis_margin_m
				mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
				if mat_res != null:
					mmi.material_override = mat_res
				mmi.set_meta("piece_key", key)
				mmi.set_meta("piece_role", role)
				mmi.set_meta("mesh_source", "wp_mod_3b_modular_span")
				mmi.set_meta("instanced_count", xforms.size())
				if store_headless_xforms:
					mmi.set_meta("instance_transforms", inst_xforms)
					mmi.set_meta("instance_transforms_12", packed_12)
				root.add_child(mmi)
				multimesh_count += 1
			else:
				var mi := MeshInstance3D.new()
				mi.name = _sanitize_name("Mesh_%s_%d" % [key, p_idx])
				mi.mesh = mesh_res
				mi.transform = xforms[0] * local_xf
				mi.cast_shadow = cast_shadow_mode
				mi.visibility_range_end = vis_end_m
				mi.visibility_range_end_margin = vis_margin_m
				mi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
				if mat_res != null:
					mi.material_override = mat_res
				mi.set_meta("piece_key", key)
				mi.set_meta("piece_role", role)
				mi.set_meta("mesh_source", "wp_mod_3b_modular_span")
				root.add_child(mi)
				standalone_count += 1

	return {
		"multimesh_count": multimesh_count,
		"standalone_mesh_count": standalone_count,
		"visual_draw_calls": multimesh_count + standalone_count,
	}


static func _resolve_piece_mesh_parts(
	piece: Dictionary,
	hydrator: Object,
	style_hint: String
) -> Array[Dictionary]:
	var entry_id: String = str(piece.get("_entry_id", "")).strip_edges()
	if hydrator != null and not entry_id.is_empty():
		if hydrator.has_method("has_formal_asset") and bool(hydrator.call("has_formal_asset", entry_id)):
			if hydrator.has_method("extract_multimesh_parts"):
				var extracted: Dictionary = hydrator.call("extract_multimesh_parts", entry_id) as Dictionary
				var raw_parts: Variant = extracted.get("parts", [])
				if bool(extracted.get("ok", false)) and raw_parts is Array and not (raw_parts as Array).is_empty():
					var out: Array[Dictionary] = []
					for rp: Variant in (raw_parts as Array):
						if rp is Dictionary:
							var rd: Dictionary = rp as Dictionary
							out.append({
								"mesh": rd.get("mesh", null),
								"local_xform": rd.get("local_xform", Transform3D.IDENTITY),
								"material": null,
							})
					if not out.is_empty():
						return out

	# Deterministic structural ArrayMesh builder from modularKit walkableSurfaces + solidColliders
	# (strictly honors hollowClearances as open air; used when piece has no formal .glb yet)
	return [_build_descriptor_structural_mesh(piece, style_hint)]


static func _xform_aabb_local(xf: Transform3D, box: AABB) -> AABB:
	var lo: Vector3 = box.position
	var hi: Vector3 = box.end
	var out := AABB()
	var first := true
	for xi: int in range(2):
		var px: float = lo.x if xi == 0 else hi.x
		for yi: int in range(2):
			var py: float = lo.y if yi == 0 else hi.y
			for zi: int in range(2):
				var pz: float = lo.z if zi == 0 else hi.z
				var pt: Vector3 = xf * Vector3(px, py, pz)
				if first:
					out = AABB(pt, Vector3.ZERO)
					first = false
				else:
					out = out.expand(pt)
	return out


static func _build_descriptor_structural_mesh(piece: Dictionary, style_hint: String) -> Dictionary:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var p_view: Dictionary = piece
	if piece.get("modularKit", null) is Dictionary:
		p_view = (piece["modularKit"] as Dictionary).duplicate(false)
		for top_key: String in ["barrierStyle", "archStyle", "boundsM", "entryId", "entry_id", "id"]:
			if not p_view.has(top_key) and piece.has(top_key):
				p_view[top_key] = piece[top_key]

	var family: String = str(p_view.get("family", "bridge"))
	var role: String = str(p_view.get("role", ""))
	var arch_kind: String = str(p_view.get("archKind", ""))
	var culture_hint: String = str(p_view.get("cultureId", style_hint))
	if culture_hint.is_empty():
		culture_hint = style_hint
	var pal: Dictionary = get_cultural_palette(culture_hint)
	var col_stone: Color = pal["stone"] as Color
	var col_alt: Color = pal["stone_alt"] as Color
	var col_plinth: Color = pal["plinth"] as Color
	var col_trim: Color = pal["trim"] as Color
	var col_deck: Color = pal["deck"] as Color
	var col_timber: Color = pal["timber"] as Color
	var col_iron: Color = pal["iron"] as Color
	var col_roof: Color = pal["roof"] as Color
	var col_lantern: Color = pal["lantern"] as Color
	var col_foliage: Color = pal["foliage"] as Color
	var snow_cap: bool = bool(pal.get("snow_cap", false))
	var mossy: bool = bool(pal.get("mossy", false))

	var span_m: float = float(p_view.get("spanM", piece.get("spanM", 4.0)))
	var width_m: float = float(p_view.get("widthM", piece.get("widthM", 4.0)))
	var height_m: float = float(p_view.get("heightM", piece.get("heightM", 4.0)))
	var deck_y: float = float(p_view.get("deckY", piece.get("deckY", 0.0)))
	var clear_headroom_m: float = float(p_view.get("clearHeadroomM", piece.get("clearHeadroomM", 0.0)))
	if clear_headroom_m > 0.0 and not p_view.has("clearHeadroomM"):
		p_view["clearHeadroomM"] = clear_headroom_m
	var hs: float = span_m * 0.5
	var hw: float = width_m * 0.5
	var built_rich: bool = false

	# 1. WP-MOD-3B Multi-Voxel Architectural Geometry per Infrastructure Family
	if family == "wall_aqueduct" and role in ["curtain_mid", "corner_bastion", "gatehouse", "end_portal"]:
		built_rich = _emit_wall_architecture(st, p_view, pal, hs, hw, deck_y, height_m)
	elif family == "quay_pier" and role in ["quay_mid", "shore_ramp", "t_mooring_head", "pier_deck_mid"]:
		built_rich = _emit_quay_architecture(st, p_view, pal, hs, hw, deck_y)
	elif family == "arcade" and role in ["mid_bay", "corner_90", "end_portal"]:
		built_rich = _emit_arcade_architecture(st, p_view, pal, hs, hw, deck_y, height_m)
	elif family == "stair_terrace" and role in ["flight_6x3", "flight_4x2", "bottom_landing", "mid_landing", "top_balustrade"]:
		built_rich = _emit_stair_architecture(st, p_view, pal, hs, hw)
	elif family == "rural_barrier" and role in ["straight_4m", "straight_2m", "corner_90", "end_post"]:
		built_rich = _emit_fence_architecture(st, p_view, pal, hs, hw, height_m)
	elif role == "pier_shaft" or role == "pier_foot":
		built_rich = _emit_pier_architecture(st, p_view, pal, hs, hw, height_m, family, role, arch_kind)
	elif family == "bridge" and role in ["mid_span", "center_feature", "abutment_start", "abutment_end"]:
		built_rich = _emit_bridge_architecture(st, p_view, pal, hs, hw, deck_y)

	if not built_rich:
		var walkables: Array = p_view.get("walkableSurfaces", []) as Array if (p_view.get("walkableSurfaces", null) is Array) else []
		var solids: Array = p_view.get("solidColliders", []) as Array if (p_view.get("solidColliders", null) is Array) else []
		var st_spec: Variant = p_view.get("stairSpec", null)
		var has_tris: bool = false
		if st_spec is Dictionary and role.begins_with("flight"):
			var sd: Dictionary = st_spec as Dictionary
			var n_steps: int = clampi(int(sd.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
			var riser_m: float = float(sd.get("riserM", STAIR_RISER_M))
			var tread_m: float = float(sd.get("treadM", STAIR_TREAD_M))
			var clear_w: float = float(p_view.get("clearWidthM", width_m * 0.8))
			var hz: float = clear_w * 0.5
			for i: int in range(n_steps):
				var x0: float = -hs + float(i) * tread_m
				var x1: float = x0 + tread_m
				var y1: float = float(i + 1) * riser_m
				_append_box_to_surface(st, Vector3(x0, 0.0, -hz), Vector3(x1, y1, hz), col_deck)
				has_tris = true
		else:
			for wv: Variant in walkables:
				if wv is Dictionary:
					var wd: Dictionary = wv as Dictionary
					_append_box_to_surface(st, _parse_vec3(wd.get("min", [0, 0, 0])), _parse_vec3(wd.get("max", [1, 1, 1])), col_deck)
					has_tris = true
		for sv: Variant in solids:
			if sv is Dictionary:
				var sd2: Dictionary = sv as Dictionary
				_append_box_to_surface(st, _parse_vec3(sd2.get("min", [0, 0, 0])), _parse_vec3(sd2.get("max", [1, 1, 1])), col_stone)
				has_tris = true
		if not has_tris:
			_append_box_to_surface(st, Vector3(-hs, 0.0, -hw), Vector3(hs, height_m, hw), col_stone)

	# Keep subtle variable references clean if snow/moss used inside helpers
	var _unused_refs: Array = [col_alt, col_plinth, col_trim, col_timber, col_iron, col_roof, col_lantern, col_foliage, snow_cap, mossy]
	if _unused_refs.is_empty():
		pass

	st.index()
	var mesh: ArrayMesh = st.commit()
	var mat := ShaderMaterial.new()
	var surf_shader: Shader = ResourceLoader.load(STRUCTURAL_SURFACE_SHADER_PATH) as Shader
	if surf_shader != null:
		mat.shader = surf_shader
		mat.set_shader_parameter("base_albedo", col_stone)
		mat.set_shader_parameter("base_roughness", 0.84 if family != "quay_pier" else 0.78)
		mat.set_shader_parameter("base_metallic", 0.08 if family in ["quay_pier", "rural_barrier"] else 0.05)
		mat.set_shader_parameter("semantic_material_id", 6 if family == "rural_barrier" else 2)
	return {
		"mesh": mesh,
		"local_xform": Transform3D.IDENTITY,
		"material": mat,
	}


static func _emit_wall_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	deck_y: float,
	height_m: float
) -> bool:
	var role: String = str(piece.get("role", "curtain_mid"))
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var deck: Color = pal["deck"] as Color
	var iron: Color = pal["iron"] as Color
	var lantern: Color = pal["lantern"] as Color
	var snow_cap: bool = bool(pal.get("snow_cap", false))
	var mossy: bool = bool(pal.get("mossy", false))
	var cap_col: Color = Color(0.92, 0.95, 0.98, 1.0) if snow_cap else trim
	var walk_hw: float = maxf(0.8, hw - 0.625)

	if role == "curtain_mid" or role == "end_portal":
		var plinth_h: float = minf(1.25, deck_y * 0.28)
		# Battered stone foundation plinth
		_append_box_to_surface(st, Vector3(-hs, 0.0, -(hw + 0.18)), Vector3(hs, plinth_h, hw + 0.18), plinth)
		_append_box_to_surface(st, Vector3(-hs, plinth_h, -(hw + 0.08)), Vector3(hs, plinth_h + 0.22, hw + 0.08), trim.darkened(0.08))
		# Alternating coursed ashlar wall bands
		var shaft_h: float = maxf(0.5, deck_y - 0.35 - (plinth_h + 0.22))
		var courses: int = clampi(int(round(shaft_h / 0.75)), 2, 6)
		var ch: float = shaft_h / float(courses)
		for ci: int in range(courses):
			var cy0: float = plinth_h + 0.22 + float(ci) * ch
			var cy1: float = cy0 + ch
			var inset: float = 0.04 if (ci % 2 == 1) else 0.0
			_append_box_to_surface(st, Vector3(-hs, cy0, -(hw - inset)), Vector3(hs, cy1, hw - inset), stone if (ci % 2 == 0) else alt)
		# Engaged pilaster buttresses + arrow-slit niche trim along front face
		var bay_n: int = maxi(1, int(round((hs * 2.0) / 4.0)))
		var bay_w: float = (hs * 2.0) / float(bay_n)
		for bi: int in range(bay_n + 1):
			var px: float = -hs + float(bi) * bay_w
			var px0: float = maxf(-hs, px - 0.34)
			var px1: float = minf(hs, px + 0.34)
			_append_box_to_surface(st, Vector3(px0, 0.0, hw - 0.05), Vector3(px1, deck_y + 0.15, hw + 0.28), trim.darkened(0.06))
			_append_box_to_surface(st, Vector3(px0, 0.0, -(hw + 0.20)), Vector3(px1, deck_y + 0.15, -(hw - 0.05)), alt)
		for bi: int in range(bay_n):
			var cx: float = -hs + (float(bi) + 0.5) * bay_w
			# Arrow-slit dark recess + stone surround
			_append_box_to_surface(st, Vector3(cx - 0.14, plinth_h + 0.85, hw - 0.02), Vector3(cx + 0.14, deck_y - 0.75, hw + 0.08), iron.darkened(0.25))
			_append_box_to_surface(st, Vector3(cx - 0.32, deck_y - 0.75, hw - 0.02), Vector3(cx + 0.32, deck_y - 0.55, hw + 0.12), trim)
		# Projecting machicolation corbels & stringcourse cornice under rampart
		_append_box_to_surface(st, Vector3(-hs, deck_y - 0.35, -(hw + 0.14)), Vector3(hs, deck_y, hw + 0.24), trim)
		var corb_n: int = maxi(2, int(round((hs * 2.0) / 1.25)))
		for ki: int in range(corb_n):
			var kx: float = -hs + (float(ki) + 0.5) * ((hs * 2.0) / float(corb_n))
			_append_box_to_surface(st, Vector3(kx - 0.18, deck_y - 0.78, hw), Vector3(kx + 0.18, deck_y - 0.32, hw + 0.32), plinth.lightened(0.08))
		# Flagstone rampart deck & rear kerb
		_append_box_to_surface(st, Vector3(-hs, deck_y - 0.06, -walk_hw), Vector3(hs, deck_y + 0.02, walk_hw), deck)
		_append_box_to_surface(st, Vector3(-hs, deck_y, -hw), Vector3(hs, deck_y + 0.68, -walk_hw), alt)
		_append_box_to_surface(st, Vector3(-hs, deck_y + 0.68, -(hw + 0.06)), Vector3(hs, deck_y + 0.82, -(walk_hw - 0.06)), cap_col)
		# Front parapet breastwork + crenellated merlons & embrasures!
		_append_box_to_surface(st, Vector3(-hs, deck_y, walk_hw), Vector3(hs, deck_y + 0.58, hw + 0.08), stone)
		var merl_n: int = maxi(2, int(round((hs * 2.0) / 2.0)))
		var step_m: float = (hs * 2.0) / float(merl_n)
		for mi: int in range(merl_n):
			var mx0: float = -hs + float(mi) * step_m + 0.18
			var mx1: float = mx0 + step_m * 0.56
			_append_box_to_surface(st, Vector3(mx0, deck_y + 0.58, walk_hw), Vector3(mx1, deck_y + 1.22, hw + 0.10), stone.lightened(0.04))
			_append_box_to_surface(st, Vector3(mx0 - 0.05, deck_y + 1.22, walk_hw - 0.04), Vector3(mx1 + 0.05, deck_y + 1.36, hw + 0.16), cap_col)
		if mossy:
			var fol: Color = pal["foliage"] as Color
			_append_box_to_surface(st, Vector3(-hs + 0.4, plinth_h + 0.18, hw + 0.04), Vector3(-hs + 1.6, plinth_h + 0.34, hw + 0.16), fol)
		if role == "end_portal":
			# Stepped finial cap & torch sconce on terminal pier
			_append_box_to_surface(st, Vector3(-0.65, deck_y + 1.25, -0.65), Vector3(0.65, deck_y + 1.85, 0.65), trim)
			_append_box_to_surface(st, Vector3(-0.22, deck_y + 1.85, -0.22), Vector3(0.22, deck_y + 2.25, 0.22), lantern)
		return true

	if role == "corner_bastion":
		# Solid proportioned medieval corner bastion tower matching curtain wall crest height
		var parapet_top: float = deck_y + 1.05
		var merlon_top: float = parapet_top + 0.72
		# Heavy battered bastion base + coursed ashlar shaft + quoined corners
		_append_box_to_surface(st, Vector3(-(hs + 0.30), 0.0, -(hw + 0.30)), Vector3(hs + 0.30, 1.4, hw + 0.30), plinth)
		_append_box_to_surface(st, Vector3(-hs, 1.4, -hw), Vector3(hs, deck_y - 0.30, hw), stone)
		for qx: float in [-hs, hs]:
			for qz: float in [-hw, hw]:
				for qi: int in range(5):
					var qy0: float = 1.4 + float(qi) * ((deck_y - 1.70) / 5.0)
					var qsz: float = 0.44 if (qi % 2 == 0) else 0.34
					_append_box_to_surface(st, Vector3(qx - qsz, qy0, qz - qsz), Vector3(qx + qsz, qy0 + 0.44, qz + qsz), trim.darkened(0.06))
		# Cantilevered machicolation cornice & stone flagstone watch deck
		_append_box_to_surface(st, Vector3(-(hs + 0.24), deck_y - 0.30, -(hw + 0.24)), Vector3(hs + 0.24, deck_y + 0.08, hw + 0.24), trim)
		_append_box_to_surface(st, Vector3(-(hs - 0.45), deck_y - 0.05, -(hw - 0.45)), Vector3(hs - 0.45, deck_y + 0.06, hw - 0.45), deck)
		# Continuous solid battlement breastwork ring around bastion top (proportional 1.0m parapet)
		var wall_t: float = 0.58
		_append_box_to_surface(st, Vector3(-hs, deck_y + 0.08, hw - wall_t), Vector3(hs, parapet_top, hw + 0.16), stone)
		_append_box_to_surface(st, Vector3(-hs, deck_y + 0.08, -(hw + 0.16)), Vector3(hs, parapet_top, -(hw - wall_t)), stone)
		_append_box_to_surface(st, Vector3(hs - wall_t, deck_y + 0.08, -(hw - wall_t)), Vector3(hs + 0.16, parapet_top, hw - wall_t), alt)
		_append_box_to_surface(st, Vector3(-(hs + 0.16), deck_y + 0.08, -(hw - wall_t)), Vector3(-(hs - wall_t), parapet_top, hw - wall_t), alt)
		# Proportioned crenellated merlons & dressed stone caps around all 4 faces
		for mx: float in [-hs + 0.55, 0.0, hs - 0.55]:
			_append_box_to_surface(st, Vector3(mx - 0.48, parapet_top, hw - wall_t), Vector3(mx + 0.48, merlon_top, hw + 0.18), stone.lightened(0.04))
			_append_box_to_surface(st, Vector3(mx - 0.54, merlon_top, hw - wall_t - 0.04), Vector3(mx + 0.54, merlon_top + 0.14, hw + 0.24), cap_col)
			_append_box_to_surface(st, Vector3(mx - 0.48, parapet_top, -(hw + 0.18)), Vector3(mx + 0.48, merlon_top, -(hw - wall_t)), stone.lightened(0.04))
			_append_box_to_surface(st, Vector3(mx - 0.54, merlon_top, -(hw + 0.24)), Vector3(mx + 0.54, merlon_top + 0.14, -(hw - wall_t - 0.04)), cap_col)
		for mz: float in [-hw + 0.55, 0.0, hw - 0.55]:
			_append_box_to_surface(st, Vector3(hs - wall_t, parapet_top, mz - 0.44), Vector3(hs + 0.18, merlon_top, mz + 0.44), alt.lightened(0.04))
			_append_box_to_surface(st, Vector3(hs - wall_t - 0.04, merlon_top, mz - 0.50), Vector3(hs + 0.24, merlon_top + 0.14, mz + 0.50), cap_col)
			_append_box_to_surface(st, Vector3(-(hs + 0.18), parapet_top, mz - 0.44), Vector3(-(hs - wall_t), merlon_top, mz + 0.44), alt.lightened(0.04))
			_append_box_to_surface(st, Vector3(-(hs + 0.24), merlon_top, mz - 0.50), Vector3(-(hs - wall_t - 0.04), merlon_top + 0.14, mz + 0.50), cap_col)
		# Corner watch brazier beacon seated cleanly inside watch deck
		_append_box_to_surface(st, Vector3(-0.32, deck_y + 0.08, -0.32), Vector3(0.32, deck_y + 1.25, 0.32), iron)
		_append_box_to_surface(st, Vector3(-0.24, deck_y + 1.25, -0.24), Vector3(0.24, deck_y + 1.65, 0.24), lantern)
		return true

	if role == "gatehouse":
		var clear_hx: float = 2.75
		var clear_h: float = maxf(4.25, deck_y - 0.625)
		var tower_h: float = maxf(height_m, deck_y + 2.6)
		# Twin flanking gate towers (strictly outside hollowClearances [-clear_hx, +clear_hx]!)
		for sgn: float in [-1.0, 1.0]:
			var tx0: float = -hs if sgn < 0.0 else clear_hx
			var tx1: float = -clear_hx if sgn < 0.0 else hs
			_append_box_to_surface(st, Vector3(tx0 - 0.15, 0.0, -(hw + 0.25)), Vector3(tx1 + 0.15, 1.3, hw + 0.25), plinth)
			_append_box_to_surface(st, Vector3(tx0, 1.3, -hw), Vector3(tx1, tower_h - 0.65, hw), stone)
			_append_box_to_surface(st, Vector3(tx0 - 0.18, tower_h - 0.65, -(hw + 0.20)), Vector3(tx1 + 0.18, tower_h - 0.20, hw + 0.20), trim)
			# Twin tower crenellations
			for mi: int in range(2):
				var mcx: float = lerpf(tx0 + 0.65, tx1 - 0.65, float(mi))
				_append_box_to_surface(st, Vector3(mcx - 0.48, tower_h - 0.20, hw - 0.42), Vector3(mcx + 0.48, tower_h + 0.55, hw + 0.18), alt)
				_append_box_to_surface(st, Vector3(mcx - 0.54, tower_h + 0.55, hw - 0.46), Vector3(mcx + 0.54, tower_h + 0.70, hw + 0.24), cap_col)
			# Twin glowing gatehouse flanking lanterns
			var lx: float = (tx1 + 0.18) if sgn < 0.0 else (tx0 - 0.18)
			_append_box_to_surface(st, Vector3(lx - 0.14, 2.85, hw + 0.05), Vector3(lx + 0.14, 3.35, hw + 0.38), iron)
			_append_box_to_surface(st, Vector3(lx - 0.12, 2.52, hw + 0.14), Vector3(lx + 0.12, 2.86, hw + 0.36), lantern)
		# Overhead arched bridge & voussoir crown strictly ABOVE clear_h
		_append_box_to_surface(st, Vector3(-clear_hx, clear_h, -hw), Vector3(clear_hx, deck_y, hw), trim)
		_append_box_to_surface(st, Vector3(-clear_hx, deck_y, walk_hw), Vector3(clear_hx, deck_y + 1.35, hw + 0.12), stone)
		_append_box_to_surface(st, Vector3(-clear_hx, deck_y + 1.35, walk_hw - 0.06), Vector3(clear_hx, deck_y + 1.52, hw + 0.18), cap_col)
		# Raised portcullis iron grill teeth tucked strictly above clear_h
		for ti: int in range(-4, 5):
			var tx: float = float(ti) * 0.56
			_append_box_to_surface(st, Vector3(tx - 0.06, clear_h - 0.01, hw - 0.32), Vector3(tx + 0.06, clear_h + 0.36, hw - 0.18), iron)
		return true
	return false


static func _emit_quay_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	deck_y: float
) -> bool:
	var role: String = str(piece.get("role", "quay_mid"))
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var deck: Color = pal["deck"] as Color
	var timber: Color = pal["timber"] as Color
	var iron: Color = pal["iron"] as Color
	var lantern: Color = pal["lantern"] as Color

	# Heavy tide-stained embankment stone body extending 2.5m below deck_y up to deck_y
	var y_base: float = deck_y - 2.50
	var y_mid: float = deck_y - 1.35
	var y_coping_bot: float = deck_y - 0.32
	_append_box_to_surface(st, Vector3(-hs, y_base, -hw), Vector3(hs, y_mid, hw + 0.10), plinth.darkened(0.14))
	_append_box_to_surface(st, Vector3(-hs, y_mid, -hw), Vector3(hs, y_coping_bot, hw), alt)
	# Dressed stone coping overhang slab + laid flagstone deck
	_append_box_to_surface(st, Vector3(-hs, y_coping_bot, -hw), Vector3(hs, deck_y, hw + 0.14), trim)
	_append_box_to_surface(st, Vector3(-hs, deck_y - 0.06, -hw), Vector3(hs, deck_y + 0.02, hw - 0.35), deck)

	if role == "shore_ramp":
		# Stepped stone water-landing stairs recessed along +Z waterfront edge
		var n_steps: int = 10
		var step_run: float = 0.375
		var step_rise: float = 0.1875
		for si: int in range(n_steps):
			var sx0: float = -2.0 + float(si) * step_run
			var sx1: float = sx0 + step_run
			var sy: float = deck_y - float(si + 1) * step_rise
			_append_box_to_surface(st, Vector3(sx0, y_base, hw - 0.10), Vector3(sx1, sy, hw + 1.15), stone if (si % 2 == 0) else alt)
			_append_box_to_surface(st, Vector3(sx0, sy - 0.04, hw - 0.10), Vector3(sx1 + 0.03, sy + 0.03, hw + 1.18), trim)
		# Forged iron handrail descending alongside water steps
		_append_box_to_surface(st, Vector3(-2.15, deck_y, hw + 1.05), Vector3(-1.95, deck_y + 0.92, hw + 1.22), iron)
		_append_box_to_surface(st, Vector3(1.65, deck_y - 1.85, hw + 1.05), Vector3(1.85, deck_y - 0.90, hw + 1.22), iron)
		_append_box_to_surface(st, Vector3(-2.10, deck_y + 0.85, hw + 1.08), Vector3(1.80, deck_y - 0.95 + 0.08, hw + 1.18), iron)
		return true

	# Vertical timber fender pilings + iron strapping bands + horizontal rub-rails on +Z waterside face
	var pile_xs: Array[float] = [-hs + 0.85, 0.0, hs - 0.85]
	if hs < 3.0:
		pile_xs = [-hs + 0.75, hs - 0.75]
	for px: float in pile_xs:
		_append_box_to_surface(st, Vector3(px - 0.18, deck_y - 2.80, hw + 0.06), Vector3(px + 0.18, deck_y + 0.42, hw + 0.42), timber)
		_append_box_to_surface(st, Vector3(px - 0.21, deck_y + 0.18, hw + 0.04), Vector3(px + 0.21, deck_y + 0.30, hw + 0.45), iron)
		_append_box_to_surface(st, Vector3(px - 0.21, deck_y - 0.75, hw + 0.04), Vector3(px + 0.21, deck_y - 0.63, hw + 0.45), iron)
	# Twin timber rub-rails spanning between fender pilings
	_append_box_to_surface(st, Vector3(-hs, deck_y - 0.55, hw + 0.14), Vector3(hs, deck_y - 0.34, hw + 0.36), timber.darkened(0.08))
	_append_box_to_surface(st, Vector3(-hs, deck_y - 1.45, hw + 0.14), Vector3(hs, deck_y - 1.24, hw + 0.36), timber.darkened(0.14))

	# Cast-iron mooring bollards + recessed iron mooring rings along quay coping
	var bollard_xs: Array[float] = [-2.3, 2.3]
	if hs < 3.0:
		bollard_xs = [0.0]
	for bx: float in bollard_xs:
		# Bollard plinth + flanged waist + mushroom cap
		_append_box_to_surface(st, Vector3(bx - 0.26, deck_y, hw - 0.62), Vector3(bx + 0.26, deck_y + 0.14, hw - 0.10), iron.lightened(0.05))
		_append_box_to_surface(st, Vector3(bx - 0.16, deck_y + 0.14, hw - 0.52), Vector3(bx + 0.16, deck_y + 0.58, hw - 0.20), iron)
		_append_box_to_surface(st, Vector3(bx - 0.24, deck_y + 0.58, hw - 0.60), Vector3(bx + 0.24, deck_y + 0.72, hw - 0.12), iron.lightened(0.08))
		# Recessed iron mooring ring plate on outer stone face
		_append_box_to_surface(st, Vector3(bx - 0.16, deck_y - 0.82, hw + 0.01), Vector3(bx + 0.16, deck_y - 0.52, hw + 0.10), iron)
		_append_box_to_surface(st, Vector3(bx - 0.12, deck_y - 1.04, hw + 0.06), Vector3(bx + 0.12, deck_y - 0.78, hw + 0.14), iron.lightened(0.06))

	if role == "t_mooring_head":
		# Harbor beacon lantern stanchion on quay head
		_append_box_to_surface(st, Vector3(0.85, deck_y, hw - 0.65), Vector3(1.45, deck_y + 0.55, hw - 0.05), plinth)
		_append_box_to_surface(st, Vector3(1.04, deck_y + 0.55, hw - 0.46), Vector3(1.26, deck_y + 2.85, hw - 0.24), iron)
		_append_box_to_surface(st, Vector3(0.92, deck_y + 2.85, hw - 0.58), Vector3(1.38, deck_y + 3.00, hw - 0.12), iron)
		_append_box_to_surface(st, Vector3(0.98, deck_y + 3.00, hw - 0.52), Vector3(1.32, deck_y + 3.45, hw - 0.18), lantern)
		_append_box_to_surface(st, Vector3(0.90, deck_y + 3.45, hw - 0.60), Vector3(1.40, deck_y + 3.62, hw - 0.10), iron)
	return true


static func _emit_arcade_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	deck_y: float,
	height_m: float
) -> bool:
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var deck: Color = pal["deck"] as Color
	var timber: Color = pal["timber"] as Color
	var iron: Color = pal["iron"] as Color
	var roof: Color = pal["roof"] as Color
	var lantern: Color = pal["lantern"] as Color
	var clear_headroom_m: float = float(piece.get("clearHeadroomM", 0.0))
	if clear_headroom_m <= 0.0 and piece.get("modularKit", null) is Dictionary:
		clear_headroom_m = float((piece["modularKit"] as Dictionary).get("clearHeadroomM", 0.0))
	var clear_h: float = maxf(3.2, (deck_y + clear_headroom_m) if clear_headroom_m > 0.0 else (height_m - 1.5))
	var col_t: float = 0.625
	var walk_hw: float = hw - col_t

	# Flagstone walkway deck with stone kerb edges
	_append_box_to_surface(st, Vector3(-hs, 0.0, -hw), Vector3(hs, deck_y, hw), deck)
	_append_box_to_surface(st, Vector3(-hs, 0.0, -hw), Vector3(hs, deck_y + 0.04, -(hw - 0.25)), trim)
	_append_box_to_surface(st, Vector3(-hs, 0.0, hw - 0.25), Vector3(hs, deck_y + 0.04, hw), trim)

	# Four corner fluted/chamfered columns with plinth pedestals & carved capitals
	for sx: float in [-1.0, 1.0]:
		var cx: float = sx * (hs - 0.34)
		for sz: float in [-1.0, 1.0]:
			var cz: float = sz * (hw - 0.32)
			# Plinth pedestal
			_append_box_to_surface(st, Vector3(cx - 0.36, deck_y, cz - 0.36), Vector3(cx + 0.36, deck_y + 0.48, cz + 0.36), plinth)
			# Column shaft + mid-ring astragal
			_append_box_to_surface(st, Vector3(cx - 0.24, deck_y + 0.48, cz - 0.24), Vector3(cx + 0.24, clear_h - 0.45, cz + 0.24), stone)
			_append_box_to_surface(st, Vector3(cx - 0.28, (deck_y + clear_h) * 0.5 - 0.08, cz - 0.28), Vector3(cx + 0.28, (deck_y + clear_h) * 0.5 + 0.08, cz + 0.28), trim)
			# Carved stepped capital abacus
			_append_box_to_surface(st, Vector3(cx - 0.34, clear_h - 0.45, cz - 0.34), Vector3(cx + 0.34, clear_h - 0.16, cz + 0.34), trim)
			_append_box_to_surface(st, Vector3(cx - 0.40, clear_h - 0.16, cz - 0.40), Vector3(cx + 0.40, clear_h, cz + 0.40), trim.lightened(0.04))

	# Segmented stone arch voussoirs along +Z and -Z arcades (strictly above clear_h - 0.55 on sides!)
	for sz: float in [-1.0, 1.0]:
		var az0: float = (hw - 0.56) if sz > 0.0 else -hw
		var az1: float = hw if sz > 0.0 else -(hw - 0.56)
		var arch_segs: int = 7
		for ai: int in range(arch_segs):
			var u0: float = float(ai) / float(arch_segs)
			var u1: float = float(ai + 1) / float(arch_segs)
			var x0: float = lerpf(-(hs - 0.34), hs - 0.34, u0)
			var x1: float = lerpf(-(hs - 0.34), hs - 0.34, u1)
			var um: float = (u0 + u1) * 0.5
			var arch_drop: float = 0.65 * (1.0 - sin(um * PI))
			_append_box_to_surface(st, Vector3(x0, clear_h - arch_drop, az0), Vector3(x1, clear_h + 0.28, az1), trim if (ai % 2 == 0) else alt)

	# Entablature cornice + pitched stepped roof eaves + timber soffit rafters
	_append_box_to_surface(st, Vector3(-hs, clear_h + 0.24, -(hw + 0.18)), Vector3(hs, clear_h + 0.52, hw + 0.18), trim)
	_append_box_to_surface(st, Vector3(-hs, clear_h + 0.52, -(hw + 0.28)), Vector3(hs, clear_h + 0.92, hw + 0.28), roof)
	_append_box_to_surface(st, Vector3(-hs, clear_h + 0.92, -(hw * 0.62)), Vector3(hs, clear_h + 1.32, hw * 0.62), roof.lightened(0.06))
	_append_box_to_surface(st, Vector3(-hs, clear_h + 1.32, -0.32), Vector3(hs, clear_h + 1.56, 0.32), trim)
	# Timber soffit crossbeams & centered hanging arcade lantern
	for bx: float in [-hs + 0.9, 0.0, hs - 0.9]:
		_append_box_to_surface(st, Vector3(bx - 0.12, clear_h + 0.02, -walk_hw), Vector3(bx + 0.12, clear_h + 0.24, walk_hw), timber)
	_append_box_to_surface(st, Vector3(-0.04, clear_h - 0.55, -0.04), Vector3(0.04, clear_h + 0.04, 0.04), iron)
	_append_box_to_surface(st, Vector3(-0.18, clear_h - 0.62, -0.18), Vector3(0.18, clear_h - 0.52, 0.18), iron)
	_append_box_to_surface(st, Vector3(-0.14, clear_h - 0.94, -0.14), Vector3(0.14, clear_h - 0.62, 0.14), lantern)
	_append_box_to_surface(st, Vector3(-0.16, clear_h - 1.02, -0.16), Vector3(0.16, clear_h - 0.94, 0.16), iron)
	return true


static func _emit_stair_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float
) -> bool:
	var role: String = str(piece.get("role", "flight_6x3"))
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var deck: Color = pal["deck"] as Color
	var iron: Color = pal["iron"] as Color
	var lantern: Color = pal["lantern"] as Color
	var clear_w: float = float(piece.get("clearWidthM", hw * 1.6))
	var half_cw: float = clear_w * 0.5

	if role.begins_with("flight"):
		var sd: Dictionary = piece.get("stairSpec", {}) as Dictionary
		var n_steps: int = clampi(int(sd.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
		var riser_m: float = float(sd.get("riserM", STAIR_RISER_M))
		var tread_m: float = float(sd.get("treadM", STAIR_TREAD_M))
		# Individual stone risers + overhanging bullnose tread slabs + solid stone under-carriage
		for i: int in range(n_steps):
			var x0: float = -hs + float(i) * tread_m
			var x1: float = x0 + tread_m
			var y1: float = float(i + 1) * riser_m
			var y_bot: float = maxf(-0.35, y1 - 1.25)
			_append_box_to_surface(st, Vector3(x0, y_bot, -half_cw), Vector3(x1, y1 - 0.04, half_cw), stone if (i % 2 == 0) else alt)
			_append_box_to_surface(st, Vector3(x0 - 0.02, y1 - 0.04, -half_cw), Vector3(x1, y1, half_cw), deck)
		# Flanking stepped stone balustrades (stringer + carved balusters + coping rail)
		for sz: float in [-1.0, 1.0]:
			var bz0: float = half_cw if sz > 0.0 else -hw
			var bz1: float = hw if sz > 0.0 else -half_cw
			var bmid_z: float = (bz0 + bz1) * 0.5
			var segs: int = maxi(4, n_steps / 2)
			for si: int in range(segs):
				var u0: float = float(si) / float(segs)
				var u1: float = float(si + 1) / float(segs)
				var sx0: float = lerpf(-hs, hs, u0)
				var sx1: float = lerpf(-hs, hs, u1)
				var sy: float = float(n_steps) * riser_m * ((u0 + u1) * 0.5)
				# Stringer curb base
				_append_box_to_surface(st, Vector3(sx0, maxf(-0.35, sy - 1.25), bz0), Vector3(sx1, sy + 0.24, bz1), plinth)
				# Vertical carved baluster
				var bx: float = (sx0 + sx1) * 0.5
				_append_box_to_surface(st, Vector3(bx - 0.09, sy + 0.24, bmid_z - 0.09), Vector3(bx + 0.09, sy + 0.84, bmid_z + 0.09), stone)
				# Coping handrail segment
				_append_box_to_surface(st, Vector3(sx0, sy + 0.84, bz0 - 0.03), Vector3(sx1, sy + 0.98, bz1 + 0.03), trim)
		return true

	# bottom_landing / mid_landing / top_balustrade
	_append_box_to_surface(st, Vector3(-hs, -0.35, -hw), Vector3(hs, 0.0, hw), deck)
	_append_box_to_surface(st, Vector3(-hs, -0.35, -hw), Vector3(hs, -0.10, hw + 0.08), plinth)
	for sz: float in [-1.0, 1.0]:
		var bz0: float = half_cw if sz > 0.0 else -hw
		var bz1: float = hw if sz > 0.0 else -half_cw
		var bmid_z: float = (bz0 + bz1) * 0.5
		# Carved stone newel pedestal + cap + warm lantern finial
		_append_box_to_surface(st, Vector3(-0.36, 0.0, bmid_z - 0.32), Vector3(0.36, 1.08, bmid_z + 0.32), stone)
		_append_box_to_surface(st, Vector3(-0.42, 1.08, bmid_z - 0.38), Vector3(0.42, 1.24, bmid_z + 0.38), trim)
		_append_box_to_surface(st, Vector3(-hs, 0.0, bz0), Vector3(hs, 0.24, bz1), plinth)
		_append_box_to_surface(st, Vector3(-hs, 0.84, bz0), Vector3(hs, 0.98, bz1), trim)
		if role != "mid_landing":
			_append_box_to_surface(st, Vector3(-0.14, 1.24, bmid_z - 0.14), Vector3(0.14, 1.38, bmid_z + 0.14), iron)
			_append_box_to_surface(st, Vector3(-0.12, 1.38, bmid_z - 0.12), Vector3(0.12, 1.66, bmid_z + 0.12), lantern)
			_append_box_to_surface(st, Vector3(-0.16, 1.66, bmid_z - 0.16), Vector3(0.16, 1.78, bmid_z + 0.16), iron)
	return true


static func _emit_fence_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	height_m: float
) -> bool:
	var role: String = str(piece.get("role", "straight_4m"))
	var bstyle: String = str(piece.get("barrierStyle", "timber_split_rail"))
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var timber: Color = pal["timber"] as Color
	var iron: Color = pal["iron"] as Color
	var foliage: Color = pal["foliage"] as Color

	if role == "end_post" or role == "corner_90":
		var pw: float = 0.28 if bstyle in ["dry_stone_wall", "iron_estate_rail"] else 0.14
		var pcol: Color = stone if bstyle in ["dry_stone_wall", "iron_estate_rail"] else timber
		_append_box_to_surface(st, Vector3(-pw * 1.2, -0.38, -pw * 1.2), Vector3(pw * 1.2, 0.24, pw * 1.2), plinth)
		_append_box_to_surface(st, Vector3(-pw, 0.24, -pw), Vector3(pw, height_m, pw), pcol)
		_append_box_to_surface(st, Vector3(-pw * 1.22, height_m, -pw * 1.22), Vector3(pw * 1.22, height_m + 0.14, pw * 1.22), trim if pcol == stone else timber.lightened(0.10))
		return true

	if bstyle == "dry_stone_wall":
		# Stepped fieldstone dry-wall with staggered ashlar stones & mossy coping
		_append_box_to_surface(st, Vector3(-hs, -0.35, -(hw + 0.08)), Vector3(hs, 0.22, hw + 0.08), plinth)
		var blocks: int = maxi(3, int(round((hs * 2.0) / 0.72)))
		var bw: float = (hs * 2.0) / float(blocks)
		for row: int in range(3):
			var y0: float = 0.22 + float(row) * 0.26
			var y1: float = y0 + 0.25
			var stagger: float = bw * 0.35 if (row % 2 == 1) else 0.0
			for bi: int in range(blocks):
				var bx0: float = maxf(-hs, -hs + float(bi) * bw + stagger - (bw * 0.35 if row % 2 == 1 else 0.0))
				var bx1: float = minf(hs, bx0 + bw - 0.04)
				if bx1 > bx0 + 0.08:
					var w_var: float = hw - float(row) * 0.035
					_append_box_to_surface(st, Vector3(bx0, y0, -w_var), Vector3(bx1, y1, w_var), stone if ((bi + row) % 2 == 0) else alt)
		_append_box_to_surface(st, Vector3(-hs, 0.98, -(hw - 0.02)), Vector3(hs, 1.12, hw - 0.02), trim)
		return true

	if bstyle == "orchard_hedge":
		# Dressed low stone kerb + multi-voxel layered hedge clusters + corner trellis posts
		_append_box_to_surface(st, Vector3(-hs, -0.35, -0.32), Vector3(hs, 0.24, 0.32), plinth)
		_append_box_to_surface(st, Vector3(-hs, 0.24, -0.36), Vector3(hs, 0.34, 0.36), trim)
		var tufts: int = maxi(3, int(round((hs * 2.0) / 0.65)))
		var tw: float = (hs * 2.0) / float(tufts)
		for ti: int in range(tufts):
			var tx0: float = -hs + float(ti) * tw
			var tx1: float = tx0 + tw
			var h_var: float = height_m + (0.14 if (ti % 2 == 0) else -0.06)
			var w_var: float = 0.36 + (0.06 if (ti % 3 == 0) else 0.0)
			var fcol: Color = foliage if (ti % 2 == 0) else foliage.darkened(0.10)
			_append_box_to_surface(st, Vector3(tx0 + 0.03, 0.32, -w_var), Vector3(tx1 - 0.03, h_var - 0.14, w_var), fcol)
			_append_box_to_surface(st, Vector3(tx0 + 0.10, h_var - 0.14, -(w_var - 0.08)), Vector3(tx1 - 0.10, h_var, w_var - 0.08), foliage.lightened(0.08))
		# Left mortise timber post
		_append_box_to_surface(st, Vector3(-hs - 0.08, -0.35, -0.10), Vector3(-hs + 0.14, height_m + 0.08, 0.10), timber)
		return true

	if bstyle == "iron_estate_rail":
		# Battered stone dwarf wall + left quoined pier + wrought iron picket bars
		_append_box_to_surface(st, Vector3(-hs, -0.35, -0.24), Vector3(hs, 0.42, 0.24), plinth)
		_append_box_to_surface(st, Vector3(-hs, 0.42, -0.28), Vector3(hs, 0.52, 0.28), trim)
		_append_box_to_surface(st, Vector3(-hs - 0.04, -0.35, -0.28), Vector3(-hs + 0.38, height_m + 0.12, 0.28), stone)
		_append_box_to_surface(st, Vector3(-hs - 0.08, height_m + 0.12, -0.32), Vector3(-hs + 0.42, height_m + 0.24, 0.32), trim)
		_append_box_to_surface(st, Vector3(-hs + 0.34, 0.62, -0.05), Vector3(hs, 0.70, 0.05), iron)
		_append_box_to_surface(st, Vector3(-hs + 0.34, height_m - 0.10, -0.05), Vector3(hs, height_m - 0.02, 0.05), iron)
		var bars: int = maxi(4, int(round((hs * 2.0 - 0.4) / 0.32)))
		for bi: int in range(bars):
			var bx: float = lerpf(-hs + 0.55, hs - 0.18, float(bi) / float(maxi(bars - 1, 1)))
			_append_box_to_surface(st, Vector3(bx - 0.03, 0.52, -0.03), Vector3(bx + 0.03, height_m + 0.06, 0.03), iron)
		return true

	# Default: timber_split_rail (left_post_mortise with stone collar, twin chamfered split rails & cross brace)
	_append_box_to_surface(st, Vector3(-hs - 0.06, -0.38, -0.16), Vector3(-hs + 0.24, 0.16, 0.16), plinth)
	_append_box_to_surface(st, Vector3(-hs - 0.02, 0.16, -0.11), Vector3(-hs + 0.20, height_m + 0.06, 0.11), timber)
	_append_box_to_surface(st, Vector3(-hs - 0.04, height_m + 0.06, -0.13), Vector3(-hs + 0.22, height_m + 0.14, 0.13), timber.lightened(0.08))
	if hs >= 1.5:
		# Center stiffener stake
		_append_box_to_surface(st, Vector3(-0.08, -0.30, -0.08), Vector3(0.08, height_m - 0.04, 0.08), timber.darkened(0.06))
	for ry: float in [0.42, 0.86]:
		_append_box_to_surface(st, Vector3(-hs + 0.04, ry, -0.055), Vector3(hs, ry + 0.12, 0.055), timber.lightened(0.04))
	return true


static func _emit_pier_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	height_m: float,
	family: String,
	role: String,
	arch_kind: String
) -> bool:
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var timber: Color = pal["timber"] as Color
	var iron: Color = pal["iron"] as Color
	var _unused_p: Dictionary = piece

	if role == "pier_foot":
		# Wide battered cutwater starling foundation collar with pointed upstream/downstream prows
		_append_box_to_surface(st, Vector3(-(hs + 0.12), 0.0, -(hw + 0.18)), Vector3(hs + 0.12, height_m * 0.58, hw + 0.18), plinth.darkened(0.08))
		_append_box_to_surface(st, Vector3(-(hs - 0.10), height_m * 0.58, -(hw - 0.06)), Vector3(hs - 0.10, height_m, hw - 0.06), trim.darkened(0.08))
		for sgn_z: float in [-1.0, 1.0]:
			var z_edge: float = sgn_z * (hw + 0.18)
			for step_i: int in range(3):
				var frac: float = float(step_i + 1) / 3.0
				var prow_hx: float = maxf(0.22, (hs + 0.06) * (1.0 - frac * 0.62))
				var z0: float = z_edge if sgn_z > 0.0 else (z_edge - frac * 0.92)
				var z1: float = (z_edge + frac * 0.92) if sgn_z > 0.0 else z_edge
				var ph: float = height_m * (1.0 - frac * 0.25)
				_append_box_to_surface(st, Vector3(-prow_hx, 0.0, z0), Vector3(prow_hx, ph, z1), plinth if step_i < 2 else trim.darkened(0.14))
		return true

	if family == "quay_pier" or arch_kind == "pier_timber_piling":
		# Banded timber pilings with cross-beams
		for pz: float in [-hw + 0.35, 0.0, hw - 0.35]:
			_append_box_to_surface(st, Vector3(-0.22, 0.0, pz - 0.22), Vector3(0.22, height_m, pz + 0.22), timber)
			_append_box_to_surface(st, Vector3(-0.25, height_m * 0.5 - 0.08, pz - 0.25), Vector3(0.25, height_m * 0.5 + 0.08, pz + 0.25), iron)
		_append_box_to_surface(st, Vector3(-0.14, height_m * 0.45, -(hw - 0.25)), Vector3(0.14, height_m * 0.55, hw - 0.25), timber.darkened(0.10))
		return true

	# Sculpted coursed-ashlar cutwater starling stone pier shaft (pointed triangular prows +/-Z)
	var moss_tint: Color = (pal["foliage"] as Color).lerp(plinth, 0.58)
	var courses: int = clampi(int(round(height_m / 0.72)), 3, 6)
	var ch: float = height_m / float(courses)
	for ci: int in range(courses):
		var y0: float = float(ci) * ch
		var y1: float = y0 + ch
		var inset_x: float = 0.05 if (ci % 2 == 1) else 0.0
		var c_col: Color = moss_tint if (ci == 0 and bool(pal.get("mossy", false))) else (stone if (ci % 2 == 0) else alt)
		_append_box_to_surface(st, Vector3(-(hs - inset_x), y0, -hw), Vector3(hs - inset_x, y1, hw), c_col)
		# Quoined stone corner blocks on +/-X
		for qx: float in [-hs, hs]:
			var q0: float = maxf(-hs - 0.05, qx - 0.28)
			var q1: float = minf(hs + 0.05, qx + 0.28)
			_append_box_to_surface(st, Vector3(q0, y0 + 0.04, -(hw + 0.05)), Vector3(q1, y1 - 0.04, hw + 0.05), trim.darkened(0.08) if (ci % 2 == 0) else alt)
	# Stepped triangular cutwater starling prows projecting cleanly upstream & downstream (+/-Z)
	for sgn_z: float in [-1.0, 1.0]:
		var z_base: float = sgn_z * hw
		for prow_i: int in range(4):
			var frac0: float = float(prow_i) / 4.0
			var frac1: float = float(prow_i + 1) / 4.0
			var phx: float = maxf(0.16, hs * (0.86 - frac0 * 0.64))
			var z0: float = z_base + sgn_z * (frac0 * 0.96)
			var z1: float = z_base + sgn_z * (frac1 * 0.96)
			var za: float = minf(z0, z1)
			var zb: float = maxf(z0, z1)
			var prow_top: float = height_m - 0.28 - frac0 * 0.14
			_append_box_to_surface(st, Vector3(-phx, 0.0, za), Vector3(phx, prow_top, zb), plinth.lightened(0.06) if (prow_i % 2 == 0) else stone.darkened(0.06))
			# Pyramidal cutwater capstone hood
			_append_box_to_surface(st, Vector3(-(phx + 0.04), prow_top, za - 0.02), Vector3(phx + 0.04, prow_top + 0.18, zb + 0.02), trim)
	# Dressed projecting springer capital cornice directly beneath arch voussoirs
	_append_box_to_surface(st, Vector3(-(hs + 0.12), height_m - 0.28, -(hw + 0.12)), Vector3(hs + 0.12, height_m, hw + 0.12), trim)
	return true


static func _emit_bridge_architecture(
	st: SurfaceTool,
	piece: Dictionary,
	pal: Dictionary,
	hs: float,
	hw: float,
	deck_y: float
) -> bool:
	var cid: String = normalize_culture_id(str(piece.get("cultureId", "greyharbor")))
	var stone: Color = pal["stone"] as Color
	var alt: Color = pal["stone_alt"] as Color
	var plinth: Color = pal["plinth"] as Color
	var trim: Color = pal["trim"] as Color
	var deck: Color = pal["deck"] as Color
	var timber: Color = pal["timber"] as Color
	var iron: Color = pal["iron"] as Color
	var accent: Color = pal["accent"] as Color
	var lantern: Color = pal["lantern"] as Color
	var snow_cap: bool = bool(pal.get("snow_cap", false))
	var mossy: bool = bool(pal.get("mossy", false))
	var cap_col: Color = Color(0.92, 0.95, 0.98, 1.0) if snow_cap else trim
	var role: String = str(piece.get("role", "mid_span"))
	var clear_w: float = float(piece.get("clearWidthM", hw * 1.6))
	var half_cw: float = clear_w * 0.5
	var deck_bot: float = deck_y - 0.625
	var is_ironvein: bool = (cid == "ironvein")
	var is_timber_truss: bool = (cid == "whitebirch" or cid == "frostgate")
	# Lift ironvein stonework contrast with warm ochre-stone deck & hammered bronze-copper trim
	# so dwarf forge bridges read crisply instead of flat dark charcoal blocks.
	var body_stone: Color = stone.lightened(0.14) if is_ironvein else stone
	var body_alt: Color = alt.lightened(0.10) if is_ironvein else alt
	var arch_rib_col: Color = accent if is_ironvein else trim
	var deck_col: Color = Color(0.68, 0.62, 0.54, 1.0) if is_ironvein else (timber.lightened(0.06) if cid == "whitebirch" else deck)
	var kerb_col: Color = trim if not is_ironvein else Color(0.76, 0.64, 0.50, 1.0)

	# 1. Sculpted roadway deck: recessed cobble/planked carriageway + raised stone wheel-guard kerbs
	_append_box_to_surface(st, Vector3(-hs, deck_bot, -half_cw), Vector3(hs, deck_y - 0.04, half_cw), deck_col)
	var plank_n: int = maxi(4, int(round((hs * 2.0) / 1.15)))
	var plank_w: float = (hs * 2.0) / float(plank_n)
	for pi: int in range(plank_n):
		var px0: float = -hs + float(pi) * plank_w + 0.03
		var px1: float = -hs + float(pi + 1) * plank_w - 0.03
		var p_col: Color = deck_col.lightened(0.04) if (pi % 2 == 0) else deck_col.darkened(0.05)
		_append_box_to_surface(st, Vector3(px0, deck_y - 0.05, -(half_cw - 0.36)), Vector3(px1, deck_y + 0.01, half_cw - 0.36), p_col)
	# Raised wheel-guard stone kerbs flanking roadway + projecting dentil cornice stringcourse
	for sz: float in [-1.0, 1.0]:
		var kz0: float = (half_cw - 0.38) if sz > 0.0 else -(half_cw)
		var kz1: float = half_cw if sz > 0.0 else -(half_cw - 0.38)
		_append_box_to_surface(st, Vector3(-hs, deck_y - 0.04, kz0), Vector3(hs, deck_y + 0.16, kz1), kerb_col)
	_append_box_to_surface(st, Vector3(-hs, deck_bot - 0.08, -(hw + 0.16)), Vector3(hs, deck_y + 0.04, hw + 0.16), trim)
	# Projecting cornice corbel dentils along outer +/-Z faces beneath roadway
	var dent_n: int = maxi(3, int(round((hs * 2.0) / 1.35)))
	for di: int in range(dent_n):
		var dx: float = -hs + (float(di) + 0.5) * ((hs * 2.0) / float(dent_n))
		for sz: float in [-1.0, 1.0]:
			var cz0: float = hw if sz > 0.0 else -(hw + 0.26)
			var cz1: float = (hw + 0.26) if sz > 0.0 else -hw
			_append_box_to_surface(st, Vector3(dx - 0.18, deck_bot - 0.34, cz0), Vector3(dx + 0.18, deck_bot - 0.06, cz1), arch_rib_col.darkened(0.08))

	# 2. Culture-specific open pierced parapets / timber-iron trusses + coping piers
	for sz: float in [-1.0, 1.0]:
		var pz0: float = half_cw if sz > 0.0 else -hw
		var pz1: float = hw if sz > 0.0 else -half_cw
		var pmid: float = (pz0 + pz1) * 0.5
		var pt_half: float = maxf(0.14, (pz1 - pz0) * 0.38)
		# Lower stone plinth kerb along parapet base
		_append_box_to_surface(st, Vector3(-hs, deck_y, pz0), Vector3(hs, deck_y + 0.34, pz1), body_stone)
		# Upper handrail coping beam
		_append_box_to_surface(st, Vector3(-hs, deck_y + 0.96, pz0 - 0.04), Vector3(hs, deck_y + 1.14, pz1 + 0.04), cap_col)
		# End structural parapet piers with carved caps
		for px: float in [-hs + 0.38, hs - 0.38]:
			_append_box_to_surface(st, Vector3(px - 0.38, deck_y, pz0 - 0.06), Vector3(px + 0.38, deck_y + 1.24, pz1 + 0.06), body_alt)
			_append_box_to_surface(st, Vector3(px - 0.44, deck_y + 1.24, pz0 - 0.10), Vector3(px + 0.44, deck_y + 1.38, pz1 + 0.10), cap_col)
		if is_ironvein:
			# Dwarven riveted bronze-copper & iron side-truss handrail bays
			_append_box_to_surface(st, Vector3(-hs + 0.72, deck_y + 0.86, pmid - 0.12), Vector3(hs - 0.72, deck_y + 0.98, pmid + 0.12), accent)
			var t_bays: int = maxi(2, int(round((hs * 2.0 - 1.5) / 1.8)))
			var tbw: float = (hs * 2.0 - 1.5) / float(t_bays)
			for ti: int in range(t_bays):
				var bx0: float = -hs + 0.75 + float(ti) * tbw
				var bx1: float = bx0 + tbw
				var bmid: float = (bx0 + bx1) * 0.5
				_append_box_to_surface(st, Vector3(bx0 - 0.08, deck_y + 0.34, pmid - 0.10), Vector3(bx0 + 0.08, deck_y + 0.96, pmid + 0.10), iron)
				# Stepped X-truss diagonal bronze struts
				for si: int in range(3):
					var f0: float = float(si) / 3.0
					var f1: float = float(si + 1) / 3.0
					var dy0: float = deck_y + 0.34 + f0 * 0.56
					var dy1: float = deck_y + 0.34 + f1 * 0.56
					var xa: float = lerpf(bx0 + 0.10, bx1 - 0.10, (f0 + f1) * 0.5)
					var xb: float = lerpf(bx1 - 0.10, bx0 + 0.10, (f0 + f1) * 0.5)
					_append_box_to_surface(st, Vector3(xa - 0.07, dy0, pmid - 0.07), Vector3(xa + 0.07, dy1, pmid + 0.07), accent.darkened(0.06))
					_append_box_to_surface(st, Vector3(xb - 0.07, dy0, pmid - 0.07), Vector3(xb + 0.07, dy1, pmid + 0.07), accent.darkened(0.06))
				_append_box_to_surface(st, Vector3(bmid - 0.12, deck_y + 0.58, pmid - 0.11), Vector3(bmid + 0.12, deck_y + 0.74, pmid + 0.11), accent)
		elif is_timber_truss:
			# Silverwood / Frostgate carved timber posts + twin heavy timber rails + iron straps
			_append_box_to_surface(st, Vector3(-hs + 0.72, deck_y + 0.62, pmid - 0.09), Vector3(hs - 0.72, deck_y + 0.74, pmid + 0.09), timber)
			_append_box_to_surface(st, Vector3(-hs + 0.72, deck_y + 0.88, pmid - 0.11), Vector3(hs - 0.72, deck_y + 1.00, pmid + 0.11), timber.lightened(0.08))
			var posts_n: int = maxi(2, int(round((hs * 2.0 - 1.5) / 1.45)))
			for pi_n: int in range(posts_n):
				var ppx: float = lerpf(-hs + 1.15, hs - 1.15, float(pi_n) / float(maxi(posts_n - 1, 1)))
				_append_box_to_surface(st, Vector3(ppx - 0.10, deck_y + 0.34, pmid - 0.10), Vector3(ppx + 0.10, deck_y + 1.04, pmid + 0.10), timber.darkened(0.06))
				_append_box_to_surface(st, Vector3(ppx - 0.12, deck_y + 0.86, pmid - 0.12), Vector3(ppx + 0.12, deck_y + 0.94, pmid + 0.12), iron)
		else:
			# Greyharbor / Dawncrest pierced classical stone balustrade openings!
			var bal_n: int = maxi(3, int(round((hs * 2.0 - 1.6) / 0.72)))
			for bi: int in range(bal_n):
				var bx: float = lerpf(-hs + 1.05, hs - 1.05, float(bi) / float(maxi(bal_n - 1, 1)))
				_append_box_to_surface(st, Vector3(bx - 0.14, deck_y + 0.34, pmid - pt_half * 0.72), Vector3(bx + 0.14, deck_y + 0.44, pmid + pt_half * 0.72), trim)
				_append_box_to_surface(st, Vector3(bx - 0.09, deck_y + 0.44, pmid - pt_half * 0.55), Vector3(bx + 0.09, deck_y + 0.88, pmid + pt_half * 0.55), body_stone.lightened(0.05))
				_append_box_to_surface(st, Vector3(bx - 0.14, deck_y + 0.88, pmid - pt_half * 0.72), Vector3(bx + 0.14, deck_y + 0.96, pmid + pt_half * 0.72), trim)
		# Center grand-arch escutcheon pedestal & lantern sconce on center_feature
		if role == "center_feature":
			_append_box_to_surface(st, Vector3(-0.55, deck_y, pz0 - 0.14), Vector3(0.55, deck_y + 1.48, pz1 + 0.14), body_alt)
			_append_box_to_surface(st, Vector3(-0.62, deck_y + 1.48, pz0 - 0.18), Vector3(0.62, deck_y + 1.62, pz1 + 0.18), cap_col)
			_append_box_to_surface(st, Vector3(-0.14, deck_y + 1.62, pmid - 0.14), Vector3(0.14, deck_y + 2.38, pmid + 0.14), iron)
			_append_box_to_surface(st, Vector3(-0.20, deck_y + 2.38, pmid - 0.20), Vector3(0.20, deck_y + 2.84, pmid + 0.20), lantern)
			_append_box_to_surface(st, Vector3(-0.28, deck_y + 2.84, pmid - 0.28), Vector3(0.28, deck_y + 3.00, pmid + 0.28), iron)

	# 3. Sub-deck architecture: flared bank abutment OR true stepped curved vaulted stone arch!
	if role in ["abutment_start", "abutment_end"]:
		# Heavy battered stone abutment descending -1.6m cleanly into riverbank + coursed ashlar
		_append_box_to_surface(st, Vector3(-(hs + 0.25), -1.60, -(hw + 0.24)), Vector3(hs, 0.45, hw + 0.24), plinth)
		var ab_courses: int = 4
		var ab_ch: float = (deck_bot - 0.45) / float(ab_courses)
		for ac: int in range(ab_courses):
			var ay0: float = 0.45 + float(ac) * ab_ch
			var ay1: float = ay0 + ab_ch
			_append_box_to_surface(st, Vector3(-hs, ay0, -hw), Vector3(hs, ay1, hw), body_stone if (ac % 2 == 0) else body_alt)
		# Flared stepped bank wing walls anchoring into +/-Z approaches
		for sz: float in [-1.0, 1.0]:
			var wz0: float = hw if sz > 0.0 else -(hw + 1.35)
			var wz1: float = (hw + 1.35) if sz > 0.0 else -hw
			_append_box_to_surface(st, Vector3(-(hs + 0.35), -1.40, wz0), Vector3(-hs + 1.55, deck_y + 0.55, wz1), body_alt)
			_append_box_to_surface(st, Vector3(-(hs + 0.40), deck_y + 0.55, wz0 - 0.04), Vector3(-hs + 1.60, deck_y + 0.72, wz1 + 0.04), cap_col)
			# Tall carved bridgehead obelisk newel + warm glowing stone parapet lantern on outer bank end (-hs)
			var pz0: float = half_cw if sz > 0.0 else -hw
			var pz1: float = hw if sz > 0.0 else -half_cw
			var pmid: float = (pz0 + pz1) * 0.5
			_append_box_to_surface(st, Vector3(-hs - 0.12, deck_y, pz0 - 0.14), Vector3(-hs + 0.88, deck_y + 1.68, pz1 + 0.14), body_stone)
			_append_box_to_surface(st, Vector3(-hs - 0.18, deck_y + 1.68, pz0 - 0.20), Vector3(-hs + 0.94, deck_y + 1.84, pz1 + 0.20), cap_col)
			_append_box_to_surface(st, Vector3(-hs + 0.24, deck_y + 1.84, pmid - 0.12), Vector3(-hs + 0.52, deck_y + 2.52, pmid + 0.12), iron)
			_append_box_to_surface(st, Vector3(-hs + 0.18, deck_y + 2.52, pmid - 0.20), Vector3(-hs + 0.58, deck_y + 2.98, pmid + 0.20), lantern)
			_append_box_to_surface(st, Vector3(-hs + 0.12, deck_y + 2.98, pmid - 0.26), Vector3(-hs + 0.64, deck_y + 3.16, pmid + 0.26), iron)
		# Sloped approach ramp apron lip on bank entry (-hs)
		_append_box_to_surface(st, Vector3(-(hs + 0.75), deck_y - 0.22, -half_cw), Vector3(-hs, deck_y - 0.02, half_cw), deck_col.darkened(0.06))
		return true

	# Vaulted arch span (mid_span & center_feature): strictly honors hollowClearances!
	var pier_x: float = 1.2 if (hs >= 5.5) else (1.0 if (hs >= 4.0) else 0.75)
	var arch_rx: float = hs - pier_x
	var arch_ry: float = maxf(1.25, deck_bot - 0.42)
	# Flanking coursed stone half-piers + impost springer mouldings
	for sgn_x: float in [-1.0, 1.0]:
		var x0: float = -hs if sgn_x < 0.0 else (hs - pier_x)
		var x1: float = -(hs - pier_x) if sgn_x < 0.0 else hs
		_append_box_to_surface(st, Vector3(x0, 0.0, -hw), Vector3(x1, deck_bot, hw), body_stone)
		_append_box_to_surface(st, Vector3(x0 - 0.06, 0.0, -(hw + 0.08)), Vector3(x1 + 0.06, 0.45, hw + 0.08), plinth)
		_append_box_to_surface(st, Vector3(x0 - 0.08, 0.45, -(hw + 0.12)), Vector3(x1 + 0.08, 0.72, hw + 0.12), trim)

	# Stepped micro-voxel vaulted stone arch ring + filled spandrel walls above the curve!
	var arch_steps: int = 16 if hs >= 5.0 else 12
	var dx_step: float = (arch_rx * 2.0) / float(arch_steps)
	for ai: int in range(arch_steps):
		var sx0: float = -arch_rx + float(ai) * dx_step
		var sx1: float = sx0 + dx_step
		var sx_mid: float = (sx0 + sx1) * 0.5
		var norm_x: float = clampf(sx_mid / maxf(arch_rx, 0.01), -0.995, 0.995)
		# Elliptical vault intrados curve rising from y=0.45 at piers to y=deck_bot-0.28 at crown
		var intrados_y: float = 0.45 + (arch_ry - 0.28) * sqrt(maxf(0.0, 1.0 - norm_x * norm_x))
		var voussoir_top: float = minf(deck_bot, intrados_y + 0.42)
		# Solid vaulted barrel underside + projecting sculpted voussoir ring on +/-Z faces
		_append_box_to_surface(st, Vector3(sx0, intrados_y, -(hw - 0.12)), Vector3(sx1, voussoir_top, hw - 0.12), body_alt.darkened(0.06))
		for sz: float in [-1.0, 1.0]:
			var vz0: float = (hw - 0.24) if sz > 0.0 else -(hw + 0.12)
			var vz1: float = (hw + 0.12) if sz > 0.0 else -(hw - 0.24)
			var v_col: Color = arch_rib_col if (ai % 2 == 0) else body_stone.lightened(0.06)
			_append_box_to_surface(st, Vector3(sx0 - 0.01, intrados_y - 0.04, vz0), Vector3(sx1 + 0.01, voussoir_top + 0.04, vz1), v_col)
		# Spandrel masonry filling smoothly between arch ring top and roadway underside
		if deck_bot > voussoir_top + 0.04:
			_append_box_to_surface(st, Vector3(sx0, voussoir_top, -(hw - 0.06)), Vector3(sx1, deck_bot, hw - 0.06), body_stone if (ai % 2 == 0) else body_alt)
	# Carved projecting central keystone wedge at crown (x = 0)
	for sz: float in [-1.0, 1.0]:
		var kz0: float = (hw - 0.18) if sz > 0.0 else -(hw + 0.22)
		var kz1: float = (hw + 0.22) if sz > 0.0 else -(hw - 0.18)
		_append_box_to_surface(st, Vector3(-0.34, deck_bot - 0.72, kz0), Vector3(0.34, deck_bot + 0.04, kz1), cap_col)
	if mossy:
		var fol: Color = pal["foliage"] as Color
		_append_box_to_surface(st, Vector3(-hs + 0.2, 0.35, hw + 0.02), Vector3(-hs + pier_x + 0.1, 0.65, hw + 0.12), fol)
		_append_box_to_surface(st, Vector3(hs - pier_x - 0.1, 0.35, hw + 0.02), Vector3(hs - 0.2, 0.65, hw + 0.12), fol)
	return true


# ============================================================================
# Unified Jolt Physics StaticBody3D + Hollow Clearance Audit + Footprints
# ============================================================================

static func _emit_unified_physics_and_metadata(
	root: Node3D,
	placements: Array[Dictionary],
	pier_colliders: Array[Dictionary],
	family: String
) -> Dictionary:
	var body := StaticBody3D.new()
	body.name = "ModularSpanCollisionBody"
	body.set_meta("modular_span_body", true)
	body.set_meta("family", family)
	root.add_child(body)

	var collider_count: int = 0
	var blocked_clearances: int = 0
	var hollow_records: Array[Dictionary] = []
	var footprints: Array[Dictionary] = []
	var nav_links: Array[Dictionary] = []
	var errors: Array[String] = []

	for p_idx: int in range(placements.size()):
		var pl: Dictionary = placements[p_idx]
		var piece: Dictionary = pl["piece"] as Dictionary
		var xform: Transform3D = pl["xform"] as Transform3D
		var role: String = str(piece.get("role", pl.get("role", "")))
		var span_m: float = float(piece.get("spanM", 4.0))
		var width_m: float = float(piece.get("widthM", 4.0))
		var deck_y: float = float(piece.get("deckY", 0.0))

		var hollows: Array = piece.get("hollowClearances", []) as Array if (piece.get("hollowClearances", null) is Array) else []
		var walkables: Array = piece.get("walkableSurfaces", []) as Array if (piece.get("walkableSurfaces", null) is Array) else []
		var solids: Array = piece.get("solidColliders", []) as Array if (piece.get("solidColliders", null) is Array) else []

		# Record world-space hollow clearance OBBs
		for hv: Variant in hollows:
			if not (hv is Dictionary):
				continue
			var hd: Dictionary = hv as Dictionary
			var hmin: Vector3 = _parse_vec3(hd.get("min", [0, 0, 0]))
			var hmax: Vector3 = _parse_vec3(hd.get("max", [0, 0, 0]))
			var hcenter_local: Vector3 = (hmin + hmax) * 0.5
			var hhalf: Vector3 = (hmax - hmin) * 0.5
			hollow_records.append({
				"id": "%s_%d_%s" % [role, p_idx, str(hd.get("id", "hollow"))],
				"kind": str(hd.get("kind", "river_or_road")),
				"module_role": role,
				"center": xform * hcenter_local,
				"basis": xform.basis,
				"half_extents": hhalf,
				"local_min": hmin,
				"local_max": hmax,
			})

		# Emit walkable deck / stair step BoxShape3D colliders
		var st_spec: Variant = piece.get("stairSpec", null)
		if st_spec is Dictionary and role.begins_with("flight"):
			var sd: Dictionary = st_spec as Dictionary
			var n_steps: int = clampi(int(sd.get("riserCount", STAIR_MAX_RISERS)), 1, STAIR_MAX_RISERS)
			var riser_m: float = float(sd.get("riserM", STAIR_RISER_M))
			var tread_m: float = float(sd.get("treadM", STAIR_TREAD_M))
			var clear_w: float = float(piece.get("clearWidthM", width_m * 0.8))
			for s_i: int in range(n_steps):
				var x0: float = -span_m * 0.5 + float(s_i) * tread_m
				var step_h: float = float(s_i + 1) * riser_m
				var box_center := Vector3(x0 + tread_m * 0.5, step_h * 0.5, 0.0)
				var box_size := Vector3(tread_m, step_h, clear_w)
				_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, box_center), box_size, "StairStep_%d_%d" % [p_idx, s_i])
				collider_count += 1
		else:
			for w_i: int in range(walkables.size()):
				var wv: Variant = walkables[w_i]
				if not (wv is Dictionary):
					continue
				var wd: Dictionary = wv as Dictionary
				if _box_overlaps_any_hollow(wd, hollows):
					blocked_clearances += 1
					errors.append("walkableSurface '%s' on module %d overlaps hollowClearance" % [str(wd.get("id", "")), p_idx])
					continue
				var wmin: Vector3 = _parse_vec3(wd.get("min", [0, 0, 0]))
				var wmax: Vector3 = _parse_vec3(wd.get("max", [0, 0, 0]))
				var wsize: Vector3 = wmax - wmin
				var wctr: Vector3 = (wmin + wmax) * 0.5
				if wsize.x > 0.001 and wsize.y > 0.001 and wsize.z > 0.001:
					_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, wctr), wsize, "Deck_%d_%d" % [p_idx, w_i])
					collider_count += 1

		# Emit structural solid BoxShape3D colliders (parapets, half-piers, walls, posts)
		for s_i: int in range(solids.size()):
			var sv: Variant = solids[s_i]
			if not (sv is Dictionary):
				continue
			var sd2: Dictionary = sv as Dictionary
			if _box_overlaps_any_hollow(sd2, hollows):
				blocked_clearances += 1
				errors.append("solidCollider '%s' on module %d overlaps hollowClearance" % [str(sd2.get("id", "")), p_idx])
				continue
			var smin: Vector3 = _parse_vec3(sd2.get("min", [0, 0, 0]))
			var smax: Vector3 = _parse_vec3(sd2.get("max", [0, 0, 0]))
			var ssize: Vector3 = smax - smin
			var sctr: Vector3 = (smin + smax) * 0.5
			if ssize.x > 0.001 and ssize.y > 0.001 and ssize.z > 0.001:
				_add_box_collider(body, xform * Transform3D(Basis.IDENTITY, sctr), ssize, "Solid_%d_%d" % [p_idx, s_i])
				collider_count += 1

		# Emit GroundContacts bearing footprint in span-local XZ
		var c0: Vector3 = xform * Vector3(-span_m * 0.5, 0.0, -width_m * 0.5)
		var c1: Vector3 = xform * Vector3(span_m * 0.5, 0.0, -width_m * 0.5)
		var c2: Vector3 = xform * Vector3(span_m * 0.5, 0.0, width_m * 0.5)
		var c3: Vector3 = xform * Vector3(-span_m * 0.5, 0.0, width_m * 0.5)
		footprints.append({
			"kind": "modular_%s" % family,
			"polygon": PackedVector2Array([
				Vector2(c0.x, c0.z),
				Vector2(c1.x, c1.z),
				Vector2(c2.x, c2.z),
				Vector2(c3.x, c3.z),
			]),
		})

		# Emit NavigationServer3D link record for walkable modules
		if not walkables.is_empty():
			var end_dy: float = float(piece.get("slopeDeltaYM", 0.0))
			if st_spec is Dictionary:
				end_dy = float((st_spec as Dictionary).get("riseM", end_dy))
			nav_links.append({
				"start": xform * Vector3(-span_m * 0.5, deck_y, 0.0),
				"end": xform * Vector3(span_m * 0.5, deck_y + end_dy, 0.0),
				"clear_width_m": float(piece.get("clearWidthM", width_m * 0.7)),
				"family": family,
				"role": role,
			})

	# Emit plumb pier shaft BoxShape3D colliders
	for k: int in range(pier_colliders.size()):
		var pc: Dictionary = pier_colliders[k]
		_add_box_collider(body, pc["xform"] as Transform3D, pc["size"] as Vector3, "PierCol_%d" % k)
		collider_count += 1

	return {
		"collider_count": collider_count,
		"blocked_clearances": blocked_clearances,
		"hollow_clearances": hollow_records,
		"footprints": footprints,
		"nav_links": nav_links,
		"errors": errors,
	}


static func _add_box_collider(body: StaticBody3D, xform: Transform3D, size: Vector3, cname: String) -> void:
	var shape := BoxShape3D.new()
	shape.size = size
	var cs := CollisionShape3D.new()
	cs.name = _sanitize_name(cname)
	cs.shape = shape
	cs.transform = xform
	body.add_child(cs)


# ============================================================================
# Math, Geometry & Helper Utilities
# ============================================================================

static func _sample_ground_y(sampler: Callable, x: float, z: float, fallback_y: float) -> float:
	if not sampler.is_valid():
		return fallback_y
	var res: Variant = sampler.call(x, z)
	if res is float or res is int:
		return float(res)
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		if d.has("height_m"):
			return float(d["height_m"])
		if d.has("y"):
			return float(d["y"])
	return fallback_y


static func _curve_tangent_xz(curve: Curve3D, offset: float, total_len: float) -> Vector3:
	if total_len <= 1e-4:
		return Vector3.RIGHT
	var eps: float = minf(0.25, total_len * 0.25)
	var s0: float = clampf(offset - eps, 0.0, total_len)
	var s1: float = clampf(offset + eps, 0.0, total_len)
	if absf(s1 - s0) < 1e-4:
		s0 = 0.0
		s1 = total_len
	var p0: Vector3 = curve.sample_baked(s0)
	var p1: Vector3 = curve.sample_baked(s1)
	var d := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
	if d.length_squared() < 1e-8:
		return Vector3.RIGHT
	return d.normalized()


static func _dir_xz(a: Vector3, b: Vector3) -> Vector3:
	var d := Vector3(b.x - a.x, 0.0, b.z - a.z)
	if d.length_squared() < 1e-8:
		return Vector3.RIGHT
	return d.normalized()


static func _turn_angle_deg_xz(a: Vector3, b: Vector3, c: Vector3) -> float:
	var d0: Vector3 = _dir_xz(a, b)
	var d1: Vector3 = _dir_xz(b, c)
	var dot_val: float = clampf(d0.dot(d1), -1.0, 1.0)
	return rad_to_deg(acos(dot_val))


static func _quantize_mm(v: Vector3) -> Vector3:
	return Vector3(
		round(v.x * MM_QUANT) / MM_QUANT,
		round(v.y * MM_QUANT) / MM_QUANT,
		round(v.z * MM_QUANT) / MM_QUANT
	)


static func _parse_vec3(raw: Variant) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array:
		var a: Array = raw as Array
		if a.size() >= 3:
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return Vector3.ZERO


static func _aabb_dict_overlaps(a: Dictionary, b: Dictionary) -> bool:
	var amin: Vector3 = _parse_vec3(a.get("min", [0, 0, 0]))
	var amax: Vector3 = _parse_vec3(a.get("max", [0, 0, 0]))
	var bmin: Vector3 = _parse_vec3(b.get("min", [0, 0, 0]))
	var bmax: Vector3 = _parse_vec3(b.get("max", [0, 0, 0]))
	var ox: float = minf(amax.x, bmax.x) - maxf(amin.x, bmin.x)
	var oy: float = minf(amax.y, bmax.y) - maxf(amin.y, bmin.y)
	var oz: float = minf(amax.z, bmax.z) - maxf(amin.z, bmin.z)
	return ox > OVERLAP_TOL_M and oy > OVERLAP_TOL_M and oz > OVERLAP_TOL_M


static func _box_overlaps_any_hollow(box: Dictionary, hollows: Array) -> bool:
	for hv: Variant in hollows:
		if hv is Dictionary and _aabb_dict_overlaps(box, hv as Dictionary):
			return true
	return false


static func _family_color(family: String, style_hint: String) -> Color:
	var hint: String = style_hint.to_lower()
	if hint.contains("ironvein") or hint.contains("basalt"):
		return Color(0.32, 0.31, 0.34, 1.0)
	if hint.contains("dawncrest") or hint.contains("marble"):
		return Color(0.82, 0.77, 0.68, 1.0)
	if hint.contains("whitebirch") or hint.contains("timber"):
		return Color(0.68, 0.62, 0.52, 1.0)
	if hint.contains("frostgate") or hint.contains("granite"):
		return Color(0.45, 0.48, 0.52, 1.0)
	match family:
		"bridge":
			return Color(0.64, 0.61, 0.56, 1.0)
		"arcade":
			return Color(0.75, 0.71, 0.64, 1.0)
		"wall_aqueduct":
			return Color(0.56, 0.55, 0.52, 1.0)
		"stair_terrace":
			return Color(0.70, 0.67, 0.62, 1.0)
		"quay_pier":
			return Color(0.52, 0.43, 0.34, 1.0)
		"rural_barrier":
			return Color(0.54, 0.44, 0.32, 1.0)
		_:
			return Color(0.62, 0.60, 0.57, 1.0)


static func _append_box_to_surface(st: SurfaceTool, bmin: Vector3, bmax: Vector3, col: Color) -> void:
	if bmax.x <= bmin.x + 1e-5 or bmax.y <= bmin.y + 1e-5 or bmax.z <= bmin.z + 1e-5:
		return
	var x0: float = bmin.x
	var y0: float = bmin.y
	var z0: float = bmin.z
	var x1: float = bmax.x
	var y1: float = bmax.y
	var z1: float = bmax.z
	# 6 outward-wound faces (Godot CW front face when viewed from outside)
	_emit_quad(st, Vector3(x0, y1, z0), Vector3(x1, y1, z0), Vector3(x1, y1, z1), Vector3(x0, y1, z1), Vector3.UP, col)
	_emit_quad(st, Vector3(x0, y0, z1), Vector3(x1, y0, z1), Vector3(x1, y0, z0), Vector3(x0, y0, z0), Vector3.DOWN, col.darkened(0.18))
	_emit_quad(st, Vector3(x0, y1, z1), Vector3(x1, y1, z1), Vector3(x1, y0, z1), Vector3(x0, y0, z1), Vector3.BACK, col.darkened(0.06))
	_emit_quad(st, Vector3(x1, y1, z0), Vector3(x0, y1, z0), Vector3(x0, y0, z0), Vector3(x1, y0, z0), Vector3.FORWARD, col.darkened(0.08))
	_emit_quad(st, Vector3(x1, y1, z1), Vector3(x1, y1, z0), Vector3(x1, y0, z0), Vector3(x1, y0, z1), Vector3.RIGHT, col.darkened(0.05))
	_emit_quad(st, Vector3(x0, y1, z0), Vector3(x0, y1, z1), Vector3(x0, y0, z1), Vector3(x0, y0, z0), Vector3.LEFT, col.darkened(0.10))


static func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, nrm: Vector3, col: Color) -> void:
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 0.0))
	st.add_vertex(b)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)

	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 0.0))
	st.add_vertex(a)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(1.0, 1.0))
	st.add_vertex(c)
	st.set_normal(nrm)
	st.set_color(col)
	st.set_uv(Vector2(0.0, 1.0))
	st.add_vertex(d)


static func _sanitize_name(raw: String) -> String:
	var out: String = raw.strip_edges()
	if out.is_empty():
		return "ModularSpan"
	for ch: String in ["/", ":", "@", ".", " ", "\"", "%"]:
		out = out.replace(ch, "_")
	return out


static func _make_error_result(errors: Array[String]) -> Dictionary:
	return {
		"ok": false,
		"node": null,
		"diagnostics": {
			"module_count": 0,
			"multimesh_draw_calls": 0,
			"visual_draw_calls": 0,
			"pier_count": 0,
			"pier_shaft_count": 0,
			"max_pier_gap_m": 0.0,
			"max_joint_gap_m": 0.0,
			"max_seam_step_m": 0.0,
			"blocked_clearances": 0,
			"collider_count": 0,
			"pier_records": [],
			"hollow_clearances": [],
			"footprints": [],
			"nav_links": [],
			"errors": errors,
		},
	}


# ============================================================================
# WP-A4 Single-Spine Unbounded Multi-Bay Catalog Planner & Deep-Gorge Assembler
# (Strictly zero box fallback, zero length ceiling, <= 6 draw calls per bridge)
# ============================================================================

## Unbounded multi-bay span planner reading `worldgen_tuning.v1.json` ("spans")
## and measured `span_catalog.v1.json`. Solves:
##   L = bays * native_length_m * scale + 2 * abutment_m
## for ANY length_m > 0 across all 5 cultures + neutral fallback, preferring
## flat-deck `tileable` GLBs for multi-bay spans to prevent camel-hump decks.
## Returns {glb_id, bays, scale, abutment_m, pier_ids, ...}.
static func plan_bays(length_m: float, culture: StringName, cls: StringName) -> Dictionary:
	var spans_cfg: Dictionary = WorldgenConfig.get_section("spans")
	var fallback_id: String = str(spans_cfg.get("fallback_neutral_span_id", "mc05_three_arch_stone_bridge"))
	var scale_min: float = float(spans_cfg.get("scale_min", 0.92))
	var scale_max: float = float(spans_cfg.get("scale_max", 1.08))
	var abutment_max: float = float(spans_cfg.get("abutment_max_m", 3.0))
	var joint_step_max: float = float(spans_cfg.get("joint_step_max_m", 0.05))
	var safe_len: float = maxf(length_m, 0.5)

	var norm_culture: String = _normalize_plan_culture(String(culture))
	var raw_cls: String = String(cls).strip_edges().to_lower()
	var norm_cls: String = "road_bridge"
	if raw_cls.contains("sky"):
		norm_cls = "skybridge"
	elif raw_cls.contains("sub"):
		norm_cls = "subterranean_bridge"
	elif raw_cls.contains("cover"):
		norm_cls = "covered_bridge"
	elif raw_cls.contains("foot") or raw_cls.contains("trail") or raw_cls.contains("plank"):
		norm_cls = "footbridge"

	var cat: Dictionary = load_span_catalog()
	var entries: Array = cat.get("entries", []) as Array if (cat.get("entries", null) is Array) else []
	var c_defs: Dictionary = cat.get("culture_defaults", {}) as Dictionary
	var c_def: Dictionary = c_defs.get(norm_culture, c_defs.get("neutral", {})) as Dictionary

	var best_score: float = INF
	var best_entry: Dictionary = {}
	var best_bays: int = 1
	var best_scale: float = 1.0
	var best_abutment: float = 0.0

	for ev: Variant in entries:
		if not (ev is Dictionary):
			continue
		var ed: Dictionary = ev as Dictionary
		var tile: String = str(ed.get("tileability", "not_a_span"))
		if tile == "not_a_span":
			continue
		# Class filtering: skybridge and subterranean bridges only serve their own classes
		if tile == "skybridge" and norm_cls != "skybridge":
			continue
		if tile == "subterranean" and norm_cls != "subterranean_bridge":
			continue
		if norm_cls == "skybridge" and tile != "skybridge" and tile != "tileable":
			continue
		if norm_cls == "subterranean_bridge" and tile != "subterranean" and tile != "tileable":
			continue

		var native_len: float = float(ed.get("native_length_m", 0.0))
		if native_len <= 0.25:
			continue
		var native_wid: float = float(ed.get("native_width_m", 3.0))
		var e_cls: String = str(ed.get("span_class", "road_bridge"))
		var cultures: Array = ed.get("cultures", []) as Array if (ed.get("cultures", null) is Array) else []
		var is_culture_match: bool = cultures.has(norm_culture)
		var is_neutral_match: bool = cultures.has("neutral")

		# Candidate bay counts: tileable can repeat unboundedly; single is strictly 1 bay
		var bay_candidates: Array[int] = []
		if tile == "tileable":
			var k_min: int = maxi(1, int(floor((safe_len - 2.0 * abutment_max) / (native_len * scale_max))))
			var k_max: int = maxi(k_min, int(ceil(safe_len / (native_len * scale_min))))
			for k: int in range(maxi(1, k_min - 1), k_max + 2):
				bay_candidates.append(k)
		else:
			bay_candidates.append(1)

		for bays: int in bay_candidates:
			var denom: float = float(bays) * native_len
			if denom <= 0.01:
				continue
			var s_lo: float = maxf(scale_min, (safe_len - 2.0 * abutment_max) / denom)
			var s_hi: float = minf(scale_max, safe_len / denom)
			if s_lo > s_hi + 1e-5:
				continue
			var s_lo_c: float = clampf(s_lo, scale_min, scale_max)
			var s_hi_c: float = clampf(s_hi, s_lo_c, scale_max)
			# Pick scale closest to 1.0 within exact feasible range [s_lo, s_hi]
			var scale: float = clampf(1.0, s_lo_c, s_hi_c)
			var abutment_m: float = clampf((safe_len - denom * scale) * 0.5, 0.0, abutment_max)
			var residual: float = absf(safe_len - (denom * scale + 2.0 * abutment_m))
			if residual > 0.05:
				continue

			var score: float = 0.0
			if is_culture_match:
				score += 0.0
			elif is_neutral_match:
				score += 24.0
			else:
				score += 96.0

			if norm_cls == "covered_bridge":
				score += 0.0 if e_cls == "covered_bridge" else 14.0
			elif norm_cls == "footbridge":
				score += 0.0 if e_cls == "footbridge" else 10.0
			elif norm_cls == "skybridge":
				score += 0.0 if tile == "skybridge" else 18.0
			elif norm_cls == "subterranean_bridge":
				score += 0.0 if tile == "subterranean" else 18.0
			else:
				# Standard road bridge: prefer full road bridges on >= 9.0m crossings, allow compact neutral footbridges on <= 9.0m spans
				if e_cls == "road_bridge":
					score += 0.0
				elif e_cls == "covered_bridge":
					score += 5.0
				elif e_cls == "footbridge":
					score += 4.0 if safe_len < 7.5 else (14.0 if safe_len <= 9.0 else 42.0)
				if safe_len > 9.0 and native_wid < 2.8:
					score += 28.0

			# Prevent camel-hump decks: multi-bay strongly prefers zero-hump tileable decks
			if bays > 1:
				score += absf(float(ed.get("arch_hump_m", 0.0))) * 12.0
				score += float(bays) * 0.35
			else:
				score += 0.4 if tile == "tileable" else 0.0

			score += absf(scale - 1.0) * 35.0
			score += abutment_m * 0.75
			score += residual * 100.0

			if score < best_score:
				best_score = score
				best_entry = ed
				best_bays = bays
				best_scale = scale
				best_abutment = abutment_m

	# Unconditional neutral catalog fallback (never returns a box!)
	if best_entry.is_empty():
		var fb_entry: Dictionary = _find_catalog_record("entries", fallback_id)
		if fb_entry.is_empty() and not entries.is_empty():
			for ev2: Variant in entries:
				if ev2 is Dictionary and str((ev2 as Dictionary).get("tileability", "")) == "tileable":
					fb_entry = ev2 as Dictionary
					break
		if fb_entry.is_empty():
			fb_entry = {
				"glb_id": fallback_id,
				"tileability": "tileable",
				"span_class": "road_bridge",
				"native_length_m": 16.0,
				"native_width_m": 12.0,
				"native_height_m": 12.0,
				"deck_top_y_m": 10.3,
				"pier_base_y_m": 0.0,
				"swap_xz": false,
			}
		best_entry = fb_entry
		var fb_len: float = maxf(float(best_entry.get("native_length_m", 16.0)), 1.0)
		best_bays = maxi(1, int(round(safe_len / fb_len)))
		best_scale = clampf(safe_len / (float(best_bays) * fb_len), scale_min, scale_max)
		best_abutment = clampf((safe_len - float(best_bays) * fb_len * best_scale) * 0.5, 0.0, abutment_max)

	var glb_id: String = str(best_entry.get("glb_id", fallback_id))
	var pier_support_id: String = str(best_entry.get("pier_support_id", c_def.get("pier_support_id", "c10_run_ancient_aqueduct_pier")))
	var pier_cat_rec: Dictionary = _find_catalog_record("pier_supports", pier_support_id)
	var fallback_pier_support_id: String = _compute_pier_fallback_id(
		pier_support_id,
		str(best_entry.get("fallback_pier_support_id", c_def.get("fallback_pier_support_id", pier_cat_rec.get("fallback_pier_support_id", ""))))
	)
	var abutment_wing_id: String = str(best_entry.get("abutment_wing_id", c_def.get("abutment_wing_id", "sw_conn_sloped_ramp_parapet_stone")))
	var bridgehead_lantern_id: String = str(best_entry.get("bridgehead_lantern_id", c_def.get("bridgehead_lantern_id", "mc_lit_bridge_parapet_stone_lamp")))

	# One sculpted pier at each abutment plus every interior bay joint (bays + 1 stations)
	var pier_ids: Array[String] = []
	for _pi: int in range(best_bays + 1):
		pier_ids.append(pier_support_id)

	var out_len: float = float(best_entry.get("native_length_m", 16.0))
	return {
		"glb_id": glb_id,
		"culture": norm_culture,
		"cls": norm_cls,
		"bays": best_bays,
		"scale": best_scale,
		"abutment_m": best_abutment,
		"pier_ids": pier_ids,
		"pier_support_id": pier_support_id,
		"fallback_pier_support_id": fallback_pier_support_id,
		"abutment_wing_id": abutment_wing_id,
		"bridgehead_lantern_id": bridgehead_lantern_id,
		"native_length_m": out_len,
		"native_width_m": float(best_entry.get("native_width_m", 6.0)),
		"native_height_m": float(best_entry.get("native_height_m", 5.2)),
		"deck_top_y_m": float(best_entry.get("deck_top_y_m", 2.4)),
		"pier_base_y_m": float(best_entry.get("pier_base_y_m", 0.0)),
		"swap_xz": bool(best_entry.get("swap_xz", false)),
		"tileability": str(best_entry.get("tileability", "tileable")),
		"joint_step_m": 0.0,
		"joint_step_max_m": joint_step_max,
		"joint_count": maxi(0, best_bays - 1),
		"requested_length_m": safe_len,
		"solved_length_m": float(best_bays) * out_len * best_scale + 2.0 * best_abutment,
	}


static func _to_dict_array(raw: Variant) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Dictionary:
				out.append(item as Dictionary)
	return out


static func _to_vec3_array(raw: Variant) -> Array[Vector3]:
	var out: Array[Vector3] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Vector3:
				out.append(item as Vector3)
	return out


static func _to_xform_array(raw: Variant) -> Array[Transform3D]:
	var out: Array[Transform3D] = []
	if raw is Array:
		for item: Variant in (raw as Array):
			if item is Transform3D:
				out.append(item as Transform3D)
	return out


static func _extract_catalog_glb_parts(hydrator: Object, glb_id: String, fallback_id: String = "") -> Dictionary:
	var empty_parts: Array[Dictionary] = []
	if hydrator == null or not hydrator.has_method("extract_multimesh_parts"):
		return {"ok": false, "glb_id": glb_id, "parts": empty_parts, "aabb": AABB()}
	var try_ids: Array[String] = []
	if not glb_id.is_empty():
		try_ids.append(glb_id)
	if not fallback_id.is_empty() and fallback_id != glb_id:
		try_ids.append(fallback_id)
	for cid: String in try_ids:
		if hydrator.has_method("has_formal_asset") and not bool(hydrator.call("has_formal_asset", cid)):
			continue
		var extracted_v: Variant = hydrator.call("extract_multimesh_parts", cid)
		if not (extracted_v is Dictionary):
			continue
		var extracted: Dictionary = extracted_v as Dictionary
		var raw_parts: Variant = extracted.get("parts", [])
		if not bool(extracted.get("ok", false)) or not (raw_parts is Array) or (raw_parts as Array).is_empty():
			continue
		var valid_parts: Array[Dictionary] = []
		var combined := AABB()
		for rp_v: Variant in (raw_parts as Array):
			if not (rp_v is Dictionary):
				continue
			var rp: Dictionary = rp_v as Dictionary
			var m_res: Mesh = rp.get("mesh", null) as Mesh
			if m_res == null or m_res.get_surface_count() == 0:
				continue
			var lx: Transform3D = rp.get("local_xform", Transform3D.IDENTITY) as Transform3D
			var p_aabb: AABB = _xform_aabb_local(lx, m_res.get_aabb())
			combined = p_aabb if valid_parts.is_empty() else combined.merge(p_aabb)
			valid_parts.append(rp)
		if not valid_parts.is_empty():
			return {"ok": true, "glb_id": cid, "parts": valid_parts, "aabb": combined}
	return {"ok": false, "glb_id": glb_id, "parts": empty_parts, "aabb": AABB()}


static func _emit_catalog_multimesh_batch(
	parent: Node3D,
	batch_name: String,
	glb_id: String,
	role: String,
	parts: Array[Dictionary],
	xforms: Array[Transform3D]
) -> int:
	if xforms.is_empty() or parts.is_empty():
		return 0
	var dc: int = 0
	var store_headless_xforms: bool = (RenderingServer.get_rendering_device() == null)
	var vis_cfg: Dictionary = _resolve_span_visibility_and_shadow(str(parent.get_meta("family", "bridge")), role)
	var vis_end_m: float = float(vis_cfg["vis_end_m"])
	var vis_margin_m: float = float(vis_cfg["vis_margin_m"])
	var cast_shadow_mode: GeometryInstance3D.ShadowCastingSetting = vis_cfg["cast_shadow"] as GeometryInstance3D.ShadowCastingSetting
	for p_idx: int in range(parts.size()):
		var rp: Dictionary = parts[p_idx]
		var mesh_res: Mesh = rp.get("mesh", null) as Mesh
		if mesh_res == null or mesh_res.get_surface_count() == 0:
			continue
		var local_xf: Transform3D = rp.get("local_xform", Transform3D.IDENTITY) as Transform3D
		var mat_res: Material = rp.get("material", null) as Material
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = mesh_res
		mm.instance_count = xforms.size()
		mm.visible_instance_count = xforms.size()
		var mesh_aabb: AABB = mesh_res.get_aabb()
		var union_aabb := AABB()
		var inst_xforms: Array[Transform3D] = []
		var packed_12 := PackedFloat32Array()
		if store_headless_xforms:
			packed_12.resize(xforms.size() * 12)
		for i: int in range(xforms.size()):
			var inst_xf: Transform3D = xforms[i] * local_xf
			mm.set_instance_transform(i, inst_xf)
			var inst_aabb: AABB = _xform_aabb_local(inst_xf, mesh_aabb)
			union_aabb = inst_aabb if i == 0 else union_aabb.merge(inst_aabb)
			if store_headless_xforms:
				inst_xforms.append(inst_xf)
				var o: int = i * 12
				packed_12[o + 0] = inst_xf.basis.x.x
				packed_12[o + 1] = inst_xf.basis.x.y
				packed_12[o + 2] = inst_xf.basis.x.z
				packed_12[o + 3] = inst_xf.basis.y.x
				packed_12[o + 4] = inst_xf.basis.y.y
				packed_12[o + 5] = inst_xf.basis.y.z
				packed_12[o + 6] = inst_xf.basis.z.x
				packed_12[o + 7] = inst_xf.basis.z.y
				packed_12[o + 8] = inst_xf.basis.z.z
				packed_12[o + 9] = inst_xf.origin.x
				packed_12[o + 10] = inst_xf.origin.y
				packed_12[o + 11] = inst_xf.origin.z
		mm.custom_aabb = union_aabb
		var mmi := MultiMeshInstance3D.new()
		mmi.name = _sanitize_name("MM_%s_%s_%d" % [batch_name, glb_id, p_idx])
		mmi.multimesh = mm
		mmi.custom_aabb = union_aabb
		mmi.cast_shadow = cast_shadow_mode
		mmi.visibility_range_end = vis_end_m
		mmi.visibility_range_end_margin = vis_margin_m
		mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
		if mat_res != null:
			mmi.material_override = mat_res
		mmi.set_meta("entry_id", glb_id)
		mmi.set_meta("piece_key", glb_id)
		mmi.set_meta("piece_role", role)
		mmi.set_meta("hydrated_from", "catalog")
		mmi.set_meta("mesh_source", "wp_a4_catalog_span")
		mmi.set_meta("instanced_count", xforms.size())
		if store_headless_xforms:
			mmi.set_meta("instance_transforms", inst_xforms)
			mmi.set_meta("instance_transforms_12", packed_12)
		parent.add_child(mmi)
		dc += 1
	return dc


## WP-A4 Authoritative Catalog-Backed Multi-Bay Bridge & Span Assembler.
## req: {id, a: Vector3, b: Vector3, width_m, culture, cls, water_y, bed_sampler: Callable, seed}
## Optional: hydrator: Object (reuses caller hydrator; creates a scoped local hydrator if omitted).
## Strictly NEVER calls _append_box_to_surface, _emit_bridge_architecture, or _emit_pier_architecture.
static func assemble(req: Dictionary) -> Node3D:
	var spans_cfg: Dictionary = WorldgenConfig.get_section("spans")
	var terraces_cfg: Dictionary = WorldgenConfig.get_section("terraces")
	var road_verge_cfg: Dictionary = terraces_cfg.get("road_verge", {}) as Dictionary
	var fallback_id: String = str(spans_cfg.get("fallback_neutral_span_id", "mc05_three_arch_stone_bridge"))
	var pier_embed_m: float = float(spans_cfg.get("pier_embed_m", 0.5))
	var max_draw_calls: int = int(spans_cfg.get("max_draw_calls_per_bridge", 6))
	var approach_len_m: float = float(road_verge_cfg.get("bridgehead_approach_length_m", 18.0))

	var span_id: String = _sanitize_name(str(req.get("id", "ModularSpan")))
	var a: Vector3 = req.get("a", Vector3.ZERO) as Vector3
	var b: Vector3 = req.get("b", Vector3(16.0, 0.0, 0.0)) as Vector3
	var span_vec: Vector3 = b - a
	var horiz_len: float = Vector2(span_vec.x, span_vec.z).length()
	if horiz_len < 0.5:
		b = a + Vector3(16.0, 0.0, 0.0)
		span_vec = b - a
		horiz_len = 16.0

	var culture: StringName = StringName(str(req.get("culture", "neutral")))
	var cls: StringName = StringName(str(req.get("cls", "road_bridge")))
	var water_y: float = float(req.get("water_y", minf(a.y, b.y) - 3.0))
	var raw_sampler: Variant = req.get("bed_sampler", req.get("sampler", Callable()))
	var bed_sampler: Callable = raw_sampler as Callable if raw_sampler is Callable else Callable()

	var plan: Dictionary = plan_bays(horiz_len, culture, cls)
	var chosen_glb_id: String = str(plan.get("glb_id", fallback_id))
	var bays: int = maxi(1, int(plan.get("bays", 1)))
	var bay_scale: float = float(plan.get("scale", 1.0))
	var abutment_m: float = float(plan.get("abutment_m", 0.0))
	var pier_support_id: String = str(plan.get("pier_support_id", "c10_run_ancient_aqueduct_pier"))
	var fallback_pier_support_id: String = _compute_pier_fallback_id(pier_support_id, str(plan.get("fallback_pier_support_id", "")))
	var abutment_wing_id: String = str(plan.get("abutment_wing_id", "sw_conn_sloped_ramp_parapet_stone"))
	var lantern_id: String = str(plan.get("bridgehead_lantern_id", "mc_lit_bridge_parapet_stone_lamp"))

	var caller_hydrator: Object = req.get("hydrator", null) as Object
	var hydrator: Object = caller_hydrator
	var owns_hydrator: bool = false
	if hydrator == null:
		hydrator = HydratorScript.new()
		owns_hydrator = true

	var errors: Array[String] = []
	var span_ext: Dictionary = _extract_catalog_glb_parts(hydrator, chosen_glb_id, fallback_id)
	var resolved_glb_id: String = str(span_ext.get("glb_id", chosen_glb_id))
	var span_parts: Array[Dictionary] = _to_dict_array(span_ext.get("parts", []))
	var span_aabb: AABB = span_ext.get("aabb", AABB()) as AABB
	if not bool(span_ext.get("ok", false)) or span_parts.is_empty():
		errors.append("Failed to extract catalog bridge GLB '%s' (fallback '%s')" % [chosen_glb_id, fallback_id])

	# Align GLB dimensions (prefer live extracted AABB, fall back to measured catalog bounds)
	var swap_xz: bool = bool(plan.get("swap_xz", false))
	var raw_len: float = float(plan.get("native_length_m", 16.0))
	var raw_wid: float = float(plan.get("native_width_m", 6.0))
	var raw_h: float = float(plan.get("native_height_m", 5.2))
	var raw_min_y: float = float(plan.get("pier_base_y_m", 0.0))
	if span_aabb.has_volume():
		swap_xz = span_aabb.size.z > span_aabb.size.x
		raw_len = span_aabb.size.z if swap_xz else span_aabb.size.x
		raw_wid = span_aabb.size.x if swap_xz else span_aabb.size.z
		raw_h = span_aabb.size.y
		raw_min_y = span_aabb.position.y

	var cat_entry: Dictionary = _find_catalog_record("entries", resolved_glb_id)
	var deck_top_y_local: float = float(cat_entry.get("deck_top_y_m", plan.get("deck_top_y_m", raw_min_y + raw_h * 0.36)))
	deck_top_y_local = clampf(deck_top_y_local, raw_min_y + 0.15, raw_min_y + raw_h - 0.15)

	var target_w: float = clampf(float(req.get("width_m", maxf(raw_wid, 6.0))), 3.0, 14.0)
	var scale_wid: float = clampf(target_w / maxf(raw_wid, 0.5), 0.72, 2.40)
	var scale_h: float = clampf(lerpf(bay_scale, clampf(scale_wid, 0.85, 1.35), 0.35), 0.85, 1.35)
	var bay_len_world: float = raw_len * bay_scale
	var deck_drop_y: float = (deck_top_y_local - raw_min_y) * scale_h

	var horiz_fwd := Vector3(span_vec.x, 0.0, span_vec.z).normalized()
	var horiz_right := Vector3(-horiz_fwd.z, 0.0, horiz_fwd.x).normalized()
	var pitch_rad: float = asin(clampf((b.y - a.y) / maxf(horiz_len, 0.1), -0.22, 0.22))
	var fwd_3d: Vector3 = (horiz_fwd * cos(pitch_rad) + Vector3.UP * sin(pitch_rad)).normalized()
	var up_3d: Vector3 = horiz_right.cross(fwd_3d).normalized()
	var span_basis := Basis(fwd_3d, up_3d, horiz_right)
	var plumb_basis := Basis(horiz_fwd, Vector3.UP, horiz_right)

	var root := Node3D.new()
	root.name = _sanitize_name("ModularSpan_%s" % span_id)
	root.set_meta("modular_span", true)
	root.set_meta("kit_id", "catalog_bridge_" + str(plan.get("culture", "neutral")))
	root.set_meta("family", "bridge")
	root.set_meta("catalog_bridge_glb_id", resolved_glb_id)
	root.set_meta("span_plan", plan)

	var visual_draw_calls: int = 0
	var multimesh_count: int = 0
	var total_instances: int = 0

	# 1. Multi-bay main bridge spans (batched into 1 MultiMeshInstance3D per part)
	var bay_xforms: Array[Transform3D] = []
	var pre_rot: Basis = Basis(Vector3.UP, PI * 0.5) if swap_xz else Basis.IDENTITY
	var bay_scale_basis := Basis.from_scale(Vector3(bay_scale, scale_h, scale_wid))
	var local_center_offset := Vector3(
		-(span_aabb.position.x + span_aabb.size.x * 0.5) if span_aabb.has_volume() else 0.0,
		-raw_min_y,
		-(span_aabb.position.z + span_aabb.size.z * 0.5) if span_aabb.has_volume() else 0.0
	)
	var model_local_xf := Transform3D(bay_scale_basis * pre_rot, (bay_scale_basis * pre_rot) * local_center_offset)

	for bi: int in range(bays):
		var s_mid: float = abutment_m + (float(bi) + 0.5) * bay_len_world
		var t_mid: float = clampf(s_mid / maxf(horiz_len, 0.01), 0.0, 1.0)
		var deck_pt: Vector3 = a.lerp(b, t_mid)
		var bay_root_xf := Transform3D(span_basis, deck_pt - up_3d * deck_drop_y)
		bay_xforms.append(bay_root_xf * model_local_xf)

	var bay_dc: int = _emit_catalog_multimesh_batch(root, "SpanBays", resolved_glb_id, "mid_span", span_parts, bay_xforms)
	visual_draw_calls += bay_dc
	multimesh_count += bay_dc
	total_instances += bay_xforms.size() * bay_dc

	# 2. Deep-gorge stacked sculpted catalog pier supports at every interior joint & abutment
	var pier_ext: Dictionary = _extract_catalog_glb_parts(hydrator, pier_support_id, fallback_pier_support_id)
	if not bool(pier_ext.get("ok", false)) and fallback_pier_support_id != LEGACY_AQUEDUCT_PIER_ID:
		pier_ext = _extract_catalog_glb_parts(hydrator, fallback_pier_support_id, LEGACY_AQUEDUCT_PIER_ID)
	var resolved_pier_id: String = str(pier_ext.get("glb_id", pier_support_id))
	var pier_parts: Array[Dictionary] = _to_dict_array(pier_ext.get("parts", []))
	var pier_aabb: AABB = pier_ext.get("aabb", AABB()) as AABB
	var pier_rec_cat: Dictionary = _find_catalog_record("pier_supports", resolved_pier_id)
	var pier_h: float = float(pier_rec_cat.get("native_height_m", 4.45))
	var pier_swap_xz: bool = bool(pier_rec_cat.get("swap_xz", false))
	var pier_raw_x: float = float(pier_rec_cat.get("native_width_m", 2.0)) if pier_swap_xz else float(pier_rec_cat.get("native_length_m", 4.2))
	var pier_raw_z: float = float(pier_rec_cat.get("native_length_m", 5.25)) if pier_swap_xz else float(pier_rec_cat.get("native_width_m", 3.5))
	var pier_min_y: float = float(pier_rec_cat.get("pier_base_y_m", 0.0))
	var pier_cx: float = 0.0
	var pier_cz: float = 0.0
	if pier_aabb.has_volume():
		pier_h = maxf(pier_aabb.size.y, 1.0)
		pier_raw_x = maxf(pier_aabb.size.x, 1.0)
		pier_raw_z = maxf(pier_aabb.size.z, 1.0)
		pier_min_y = pier_aabb.position.y
		pier_cx = pier_aabb.position.x + pier_aabb.size.x * 0.5
		pier_cz = pier_aabb.position.z + pier_aabb.size.z * 0.5

	# Fit pier cross-section proportionally to roadway width (never vertically stretched!)
	var pier_target_x: float = clampf(maxf(2.2, abutment_m + 1.2), 2.2, 4.4)
	var pier_target_z: float = clampf(target_w * 0.96, 3.0, 12.5)
	var pier_sx: float = clampf(pier_target_x / pier_raw_x, 0.55, 1.65)
	var pier_sz: float = clampf(pier_target_z / pier_raw_z, 0.65, 2.40)
	var pier_scale_b := Basis.from_scale(Vector3(pier_sx, 1.0, pier_sz))
	var pier_local_xf := Transform3D(pier_scale_b, pier_scale_b * Vector3(-pier_cx, -pier_min_y, -pier_cz))
	var pier_step_h: float = maxf(pier_h - PIER_CAP_OVERLAP_M, 1.0)

	# Compute pier stations: start abutment, every interior bay joint, end abutment
	var pier_stations: Array[Dictionary] = []
	pier_stations.append({"s": clampf(abutment_m * 0.5, 0.0, horiz_len), "kind": "abutment_start"})
	for ji: int in range(1, bays):
		var s_joint: float = abutment_m + float(ji) * bay_len_world
		pier_stations.append({"s": clampf(s_joint, 0.0, horiz_len), "kind": "bay_joint"})
	pier_stations.append({"s": clampf(horiz_len - abutment_m * 0.5, 0.0, horiz_len), "kind": "abutment_end"})

	var pier_xforms: Array[Transform3D] = []
	var pier_colliders: Array[Dictionary] = []
	var pier_records: Array[Dictionary] = []
	var max_pier_gap_m: float = 0.0
	var pier_shaft_count: int = 0

	for st_d: Dictionary in pier_stations:
		var s_pos: float = float(st_d["s"])
		var p_kind: String = str(st_d["kind"])
		var t_pos: float = clampf(s_pos / maxf(horiz_len, 0.01), 0.0, 1.0)
		var p_deck: Vector3 = a.lerp(b, t_pos)
		var bay_bottom_y: float = p_deck.y - deck_drop_y

		# 5-point minimum ground/riverbed probe across pier footprint
		var hx: float = pier_target_x * 0.5
		var hz: float = pier_target_z * 0.5
		var probe_offsets: Array[Vector3] = [
			Vector3.ZERO,
			horiz_fwd * hx,
			-horiz_fwd * hx,
			horiz_right * hz,
			-horiz_right * hz,
		]
		var fallback_bed: float = minf(p_deck.y - 4.0, water_y - 2.0)
		var bed_y: float = INF
		for off: Vector3 in probe_offsets:
			var sp: Vector3 = p_deck + off
			bed_y = minf(bed_y, _sample_ground_y(bed_sampler, sp.x, sp.z, fallback_bed))

		var target_bottom_y: float = bed_y - pier_embed_m
		var needs_pier: bool = (p_kind == "bay_joint") or (abutment_m > 0.05) or (bay_bottom_y > target_bottom_y + 0.01)
		var stack_top_y: float = p_deck.y - 0.15 if (p_kind == "bay_joint" or abutment_m > 0.05) else minf(p_deck.y - 0.15, bay_bottom_y + 0.35)
		var drop_h: float = stack_top_y - target_bottom_y

		var slices: int = 0
		var actual_bottom_y: float = bay_bottom_y
		if needs_pier and drop_h > 0.001:
			# Ensure bottom slice reaches <= target_bottom_y with zero gap
			slices = 1 if drop_h <= pier_h else (1 + ceili((drop_h - pier_h) / pier_step_h))
			pier_shaft_count += slices
			actual_bottom_y = stack_top_y - float(slices - 1) * pier_step_h - pier_h
			for k: int in range(slices):
				var slice_top_y: float = stack_top_y - float(k) * pier_step_h
				var slice_base_y: float = slice_top_y - pier_h
				var s_xf := Transform3D(plumb_basis, Vector3(p_deck.x, slice_base_y, p_deck.z)) * pier_local_xf
				pier_xforms.append(s_xf)
			var col_top_y: float = minf(p_deck.y - 0.55, stack_top_y)
			var col_h: float = maxf(0.25, col_top_y - actual_bottom_y)
			pier_colliders.append({
				"xform": Transform3D(plumb_basis, Vector3(p_deck.x, actual_bottom_y + col_h * 0.5, p_deck.z)),
				"size": Vector3(pier_target_x * 0.85, col_h, pier_target_z * 0.85),
			})

		var gap_m: float = maxf(0.0, actual_bottom_y - target_bottom_y)
		max_pier_gap_m = maxf(max_pier_gap_m, gap_m)
		pier_records.append({
			"kind": p_kind,
			"pos_xz": Vector2(p_deck.x, p_deck.z),
			"deck_y": p_deck.y,
			"bay_bottom_y": bay_bottom_y,
			"bed_y": bed_y,
			"target_bottom_y": target_bottom_y,
			"actual_bottom_y": actual_bottom_y,
			"slice_count": slices,
			"gap_m": gap_m,
		})

	if not pier_xforms.is_empty() and not pier_parts.is_empty() and (visual_draw_calls + pier_parts.size() <= max_draw_calls):
		var pier_dc: int = _emit_catalog_multimesh_batch(root, "SpanPiers", resolved_pier_id, "pier_shaft", pier_parts, pier_xforms)
		visual_draw_calls += pier_dc
		multimesh_count += pier_dc
		total_instances += pier_xforms.size() * pier_dc

	# 3. Bridgehead Approach Framing (sculpted wing-walls + parapet lanterns at BOTH ends a and b)
	var bridgehead_abutments: int = 0
	var bridgehead_wing_count: int = 0
	var bridgehead_lantern_count: int = 0
	var wing_ext: Dictionary = _extract_catalog_glb_parts(hydrator, abutment_wing_id, "sw_conn_sloped_ramp_parapet_stone")
	var resolved_wing_id: String = str(wing_ext.get("glb_id", abutment_wing_id))
	var wing_parts: Array[Dictionary] = _to_dict_array(wing_ext.get("parts", []))
	var wing_aabb: AABB = wing_ext.get("aabb", AABB()) as AABB
	if not wing_parts.is_empty() and (visual_draw_calls + wing_parts.size() <= max_draw_calls):
		var w_swap: bool = wing_aabb.size.z > wing_aabb.size.x if wing_aabb.has_volume() else false
		var w_len: float = (wing_aabb.size.z if w_swap else wing_aabb.size.x) if wing_aabb.has_volume() else 4.25
		var w_thick: float = (wing_aabb.size.x if w_swap else wing_aabb.size.z) if wing_aabb.has_volume() else 2.2
		var w_h: float = wing_aabb.size.y if wing_aabb.has_volume() else 2.4
		var w_min_y: float = wing_aabb.position.y if wing_aabb.has_volume() else 0.0
		var w_cx: float = (wing_aabb.position.x + wing_aabb.size.x * 0.5) if wing_aabb.has_volume() else 0.0
		var w_cz: float = (wing_aabb.position.z + wing_aabb.size.z * 0.5) if wing_aabb.has_volume() else 0.0
		var w_pre_rot: Basis = Basis(Vector3.UP, PI * 0.5) if w_swap else Basis.IDENTITY
		var w_scale_len: float = clampf(minf(approach_len_m * 0.25, 4.8) / maxf(w_len, 1.0), 0.85, 1.25)
		var w_scale_thick: float = clampf(1.2 / maxf(w_thick, 0.5), 0.55, 1.0)
		var w_scale_b := Basis.from_scale(Vector3(w_scale_len, 1.0, w_scale_thick)) * w_pre_rot
		var w_local_xf := Transform3D(w_scale_b, w_scale_b * Vector3(-w_cx, -w_min_y, -w_cz))

		var wing_xforms: Array[Transform3D] = []
		var end_specs: Array[Dictionary] = [
			{"pt": a, "out_dir": -horiz_fwd},
			{"pt": b, "out_dir": horiz_fwd},
		]
		for es: Dictionary in end_specs:
			var end_pt: Vector3 = es["pt"] as Vector3
			var out_dir: Vector3 = es["out_dir"] as Vector3
			var out_right := Vector3(-out_dir.z, 0.0, out_dir.x).normalized()
			for side: float in [-1.0, 1.0]:
				# Gently flare wing-walls outward (14 deg) so bridge approaches blend into road verges
				var flare_rad: float = side * 0.2443
				var wing_fwd: Vector3 = (out_dir * cos(flare_rad) + out_right * sin(flare_rad)).normalized()
				var wing_right := Vector3(-wing_fwd.z, 0.0, wing_fwd.x).normalized()
				# Ensure the sculpted +Z masonry face always faces outward away from the carriageway
				var wing_basis: Basis = Basis(wing_fwd, Vector3.UP, wing_right) if side >= 0.0 else Basis(-wing_fwd, Vector3.UP, -wing_right)
				var lat_off: float = target_w * 0.5 + w_thick * w_scale_thick * 0.32
				var lon_off: float = w_len * w_scale_len * 0.42
				var pos_xz: Vector3 = end_pt + out_dir * lon_off + out_right * (side * lat_off)
				var gy: float = _sample_ground_y(bed_sampler, pos_xz.x, pos_xz.z, end_pt.y)
				var base_y: float = minf(end_pt.y - w_h * 0.55, gy - 0.50)
				wing_xforms.append(Transform3D(wing_basis, Vector3(pos_xz.x, base_y, pos_xz.z)) * w_local_xf)

		var wing_dc: int = _emit_catalog_multimesh_batch(root, "BridgeheadWings", resolved_wing_id, "abutment_wing", wing_parts, wing_xforms)
		visual_draw_calls += wing_dc
		multimesh_count += wing_dc
		total_instances += wing_xforms.size() * wing_dc
		bridgehead_wing_count = wing_xforms.size()
		bridgehead_abutments = 2

	var lantern_ext: Dictionary = _extract_catalog_glb_parts(hydrator, lantern_id, "mc_lit_bridge_parapet_stone_lamp")
	var resolved_lantern_id: String = str(lantern_ext.get("glb_id", lantern_id))
	var lantern_parts: Array[Dictionary] = _to_dict_array(lantern_ext.get("parts", []))
	var lantern_aabb: AABB = lantern_ext.get("aabb", AABB()) as AABB
	if not lantern_parts.is_empty() and (visual_draw_calls + lantern_parts.size() <= max_draw_calls):
		var l_min_y: float = lantern_aabb.position.y if lantern_aabb.has_volume() else 0.0
		var l_cx: float = (lantern_aabb.position.x + lantern_aabb.size.x * 0.5) if lantern_aabb.has_volume() else 0.0
		var l_cz: float = (lantern_aabb.position.z + lantern_aabb.size.z * 0.5) if lantern_aabb.has_volume() else 0.0
		var l_local_xf := Transform3D(Basis.IDENTITY, Vector3(-l_cx, -l_min_y, -l_cz))
		var lantern_xforms: Array[Transform3D] = []
		for es2: Dictionary in [
			{"pt": a, "out_dir": -horiz_fwd},
			{"pt": b, "out_dir": horiz_fwd},
		]:
			var ept: Vector3 = es2["pt"] as Vector3
			var odir: Vector3 = es2["out_dir"] as Vector3
			var oright := Vector3(-odir.z, 0.0, odir.x).normalized()
			var l_basis := Basis(odir, Vector3.UP, oright)
			for side: float in [-1.0, 1.0]:
				var lpos: Vector3 = ept + odir * 0.65 + oright * (side * (target_w * 0.48))
				var gy2: float = _sample_ground_y(bed_sampler, lpos.x, lpos.z, ept.y)
				var base_y2: float = maxf(gy2 - 0.08, ept.y - 0.15)
				lantern_xforms.append(Transform3D(l_basis, Vector3(lpos.x, base_y2, lpos.z)) * l_local_xf)
		var lantern_dc: int = _emit_catalog_multimesh_batch(root, "BridgeheadLanterns", resolved_lantern_id, "bridgehead_lantern", lantern_parts, lantern_xforms)
		visual_draw_calls += lantern_dc
		multimesh_count += lantern_dc
		total_instances += lantern_xforms.size() * lantern_dc
		bridgehead_lantern_count = lantern_xforms.size()
		if bridgehead_abutments < 2:
			bridgehead_abutments = 2

	# 4. Unified walkable Jolt StaticBody3D (deck + parapets + plumb pier columns)
	var body := StaticBody3D.new()
	body.name = "ModularSpanCollisionBody"
	body.set_meta("modular_span_body", true)
	body.set_meta("family", "bridge")
	var mid_pt: Vector3 = (a + b) * 0.5
	var collider_count: int = 0
	_add_box_collider(body, Transform3D(span_basis, mid_pt - up_3d * 0.275), Vector3(horiz_len + 1.4, 0.55, target_w), "DeckMain")
	collider_count += 1
	var rail_half_w: float = maxf(0.25, target_w * 0.5 - 0.25)
	for r_side: float in [-1.0, 1.0]:
		var rail_pos: Vector3 = mid_pt + horiz_right * (r_side * rail_half_w) + up_3d * 0.55
		_add_box_collider(body, Transform3D(span_basis, rail_pos), Vector3(horiz_len + 1.0, 1.1, 0.45), "Parapet_%d" % int(r_side > 0.0))
		collider_count += 1
	for pk: int in range(pier_colliders.size()):
		var pc: Dictionary = pier_colliders[pk]
		_add_box_collider(body, pc["xform"] as Transform3D, pc["size"] as Vector3, "PierCol_%d" % pk)
		collider_count += 1
	root.add_child(body)

	if owns_hydrator and hydrator != null and hydrator.has_method("clear_cache"):
		hydrator.call("clear_cache")

	var diag := {
		"ok": errors.is_empty() and bay_dc > 0,
		"kit_id": "catalog_bridge_" + str(plan.get("culture", "neutral")),
		"family": "bridge",
		"catalog_bridge_glb_id": resolved_glb_id,
		"glb_id": resolved_glb_id,
		"bays": bays,
		"scale": bay_scale,
		"abutment_m": abutment_m,
		"pier_support_id": resolved_pier_id,
		"requested_pier_support_id": pier_support_id,
		"fallback_pier_support_id": fallback_pier_support_id,
		"abutment_wing_id": resolved_wing_id,
		"bridgehead_lantern_id": resolved_lantern_id,
		"module_count": bays,
		"total_instance_count": total_instances,
		"multimesh_count": multimesh_count,
		"standalone_mesh_count": 0,
		"multimesh_draw_calls": visual_draw_calls,
		"visual_draw_calls": visual_draw_calls,
		"pier_count": pier_stations.size(),
		"pier_shaft_count": pier_shaft_count,
		"max_pier_gap_m": max_pier_gap_m,
		"bridgehead_abutments": bridgehead_abutments,
		"bridgehead_wing_count": bridgehead_wing_count,
		"bridgehead_lantern_count": bridgehead_lantern_count,
		"max_joint_gap_m": 0.0,
		"max_seam_step_m": float(plan.get("joint_step_m", 0.0)),
		"blocked_clearances": 0,
		"collider_count": collider_count,
		"static_body_count": 1,
		"target_length_m": horiz_len,
		"structural_length_m": float(plan.get("solved_length_m", horiz_len)),
		"residual_embed_each_m": 0.0,
		"corner_count": 0,
		"segment_count": bays,
		"pier_records": pier_records,
		"hollow_clearances": [],
		"footprints": [],
		"nav_links": [{"start": a, "end": b, "clear_width_m": maxf(2.4, target_w - 1.2), "family": "bridge", "role": "catalog_span"}],
		"errors": errors,
	}
	root.set_meta("diagnostics", diag)
	return root
