class_name V5FrontageRuntime
extends RefCounted

## Wave 5 Package V5-07: Urban Streetwall & Continuous Building Frontage Runtime.
##
## Eliminates bare open lots and broken street edges along commercial avenues and
## general urban districts by extracting clean buildable frontage spans from road
## boundaries (carving intersections, doorways/gates, civic axes, and waterfront
## openings), packing real catalog buildings and modular streetwall kits
## (`pack_streetwall_connectors`, `pack_urban_section_kit`, `pack_megacity_pilot_kit`)
## deterministically with optional pure-data building sidecars, and mounting
## articulated MultiMeshInstance3D streetwalls with zero orphan nodes and zero RID leaks.

const SCHEMA_VERSION: String = "v5_07_frontage_runtime_v1"
const VisualBudgetScript = preload("res://scripts/seed_visual_budget.gd")
const FULL_CATALOG_REGISTRY_PATH: String = "res://data/full_catalog_registry.json"
const COMPOSITION_V6_PATH: String = "res://data/capital_composition_v06.json"

const COMMERCIAL_COVERAGE_MIN: float = 0.85
const URBAN_COVERAGE_MIN: float = 0.70
const MAX_UNPLANNED_GAP_M: float = 5.0
const MAX_CONSECUTIVE_IDENTICAL: int = 2
const DOORWAY_APRON_CLEARANCE_M: float = 1.6
const DEFAULT_MIN_BUILDABLE_SPAN_M: float = 3.75
const INTERSECTION_CORNER_FILLET_M: float = 1.25
const POLYLINE_BEND_SPLIT_DEG: float = 12.0
const OBB_OVERLAP_EPS_M: float = 0.001
const MAX_UNIFORM_SCALE_ANISOTROPY: float = 1.001

const FNV_OFFSET_64: int = -3750763034362895579
const FNV_PRIME_64: int = 1099511628211

## Canonical V5-07 district policies mirrored 1:1 from Rust `district_profile::streetwall_policy_for`.
const DISTRICT_POLICIES: Dictionary = {
	"market": {
		"tier": "commercial_main_street",
		"min_coverage": 0.85,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.85,
		"planned_alley_width_m": 3.1,
		"planned_alley_cadence_m": 44.0,
		"secondary_alley_depth_m": 10.5,
		"carriageway_half_w_m": 3.6,
		"sidewalk_outer_m": 6.4,
		"frontage_setback_m": 0.4,
		"preferred_main": [
			"mc11_lower_town_arcaded_shophouse",
			"c7_town_housing_rowhouse_t2",
			"c8_shop_redbrick_hearth_bakery",
			"c5_prem_golden_crust_brick_oven_bakery",
			"c8_shop_hundred_herb_apothecary",
			"c5_prem_emerald_retort_alchemy_apothecarion",
			"c1_prem_bridgehead_stone_general_shop",
			"c1_prem_emeraldbough_silk_florist_pavilion",
			"c3_eb_bld_canopy_herb_tea_house",
			"c9_blp_glasshouse_tea_parlor",
		],
		"preferred_corner": [
			"mc12_corner_inn_and_guildhouse",
			"c5_civ_vaulted_colonnade_arcade_market",
			"c1_prem_canal_hearth_two_story_tavern",
			"mc11_lower_town_arcaded_shophouse",
		],
		"preferred_connectors": [
			"sw_conn_shopfront_bay_striped_awning",
			"sw_conn_shopfront_bay_arched_glass",
			"sw_conn_arcade_bay_limestone_3m",
			"sw_conn_stepped_gable_party_wall",
			"sw_conn_arcade_corner_pier_chamfer",
			"sw_conn_blind_infill_wall_niche",
		],
		"preferred_bridges": [
			"sw_conn_alley_arch_bridge_single",
			"sw_conn_courtyard_gate_iron_arch",
		],
		"wall_color": Color(0.84, 0.78, 0.67),
		"roof_color": Color(0.64, 0.30, 0.21),
	},
	"harbor": {
		"tier": "commercial_main_street",
		"min_coverage": 0.85,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.75,
		"planned_alley_width_m": 3.3,
		"planned_alley_cadence_m": 46.0,
		"secondary_alley_depth_m": 10.0,
		"carriageway_half_w_m": 3.6,
		"sidewalk_outer_m": 5.8,
		"frontage_setback_m": 0.45,
		"preferred_main": [
			"c3_gh_bld_coral_arcade_customs_house",
			"c3_gh_bld_shiprib_cantilever_sailor_inn",
			"c1_prem_greyharbor_teak_fish_warehouse",
			"c4_gh_bld_drydock_gantry_ropewalk_shed",
			"c1_prem_canal_hearth_two_story_tavern",
			"mc11_lower_town_arcaded_shophouse",
			"c7_town_housing_rowhouse_t2",
			"c6_homeland_harbor_shipwood_cot",
		],
		"preferred_corner": [
			"c3_gh_bld_coral_arcade_customs_house",
			"c4_gh_bld_maritime_prize_auction_rotunda",
			"c3_gh_bld_shiprib_cantilever_sailor_inn",
			"mc12_corner_inn_and_guildhouse",
		],
		"preferred_connectors": [
			"sw_conn_arcade_harbor_basalt_vault",
			"sw_conn_harbor_warehouse_loading_bay",
			"sw_conn_harbor_seawall_buttress_segment",
			"sw_conn_arcade_corner_pier_chamfer",
			"sw_conn_stepped_gable_party_wall",
		],
		"preferred_bridges": [
			"sw_conn_alley_timber_skybridge",
			"sw_conn_alley_arch_bridge_single",
		],
		"wall_color": Color(0.75, 0.72, 0.65),
		"roof_color": Color(0.36, 0.42, 0.48),
	},
	"guild": {
		"tier": "commercial_main_street",
		"min_coverage": 0.85,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.80,
		"planned_alley_width_m": 3.1,
		"planned_alley_cadence_m": 42.0,
		"secondary_alley_depth_m": 10.0,
		"carriageway_half_w_m": 3.4,
		"sidewalk_outer_m": 6.0,
		"frontage_setback_m": 0.4,
		"preferred_main": [
			"c1_prem_copperanvil_blast_smithy_workshop",
			"c1_prem_mistfen_skylight_apothecary_lab",
			"c1_civic_brocade_silk_couture_atelier",
			"c1_civic_copperanvil_blast_mint_armory",
			"c3_ca_bld_stepped_gable_assay_guildhall",
			"c9_blp_reopened_hearth_smithy",
			"mc11_lower_town_arcaded_shophouse",
			"c7_town_housing_rowhouse_t2",
		],
		"preferred_corner": [
			"mc12_corner_inn_and_guildhouse",
			"c3_ca_bld_stepped_gable_assay_guildhall",
			"c1_civic_copperanvil_blast_mint_armory",
			"mc11_lower_town_arcaded_shophouse",
		],
		"preferred_connectors": [
			"sw_conn_shopfront_bay_artisan_shutter",
			"sw_conn_shopfront_bay_guild_counter",
			"sw_conn_arcade_timber_overhang_bay",
			"sw_conn_stepped_gable_party_wall",
			"sw_conn_blind_infill_wall_niche",
		],
		"preferred_bridges": [
			"sw_conn_alley_arch_bridge_single",
			"sw_conn_alley_timber_skybridge",
		],
		"wall_color": Color(0.79, 0.74, 0.66),
		"roof_color": Color(0.58, 0.32, 0.23),
	},
	"inner_city": {
		"tier": "general_urban",
		"min_coverage": 0.70,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.85,
		"planned_alley_width_m": 3.2,
		"planned_alley_cadence_m": 44.0,
		"secondary_alley_depth_m": 11.0,
		"carriageway_half_w_m": 4.2,
		"sidewalk_outer_m": 7.4,
		"frontage_setback_m": 0.4,
		"preferred_main": [
			"c3_ms_bld_griffin_chancery_manor",
			"c1_civic_master_luthier_music_conservatory",
			"c1_civic_emeraldbough_conservatory_herbarium",
			"c7_town_housing_rowhouse_t2",
			"mc11_lower_town_arcaded_shophouse",
			"c9_blp_fountain_atrium_courtyard",
			"c8_shop_redbrick_hearth_bakery",
			"c5_prem_emerald_retort_alchemy_apothecarion",
		],
		"preferred_corner": [
			"mc12_corner_inn_and_guildhouse",
			"c5_civ_vaulted_colonnade_arcade_market",
			"c3_ms_bld_griffin_chancery_manor",
			"c1_civic_master_luthier_music_conservatory",
		],
		"preferred_connectors": [
			"sw_conn_highcity_colonnade_link",
			"sw_conn_arcade_bay_limestone_3m",
			"sw_conn_corner_turret_plinth_cap",
			"sw_conn_stepped_gable_party_wall",
			"sw_conn_blind_infill_wall_niche",
		],
		"preferred_bridges": [
			"sw_conn_courtyard_gate_iron_arch",
			"sw_conn_alley_arch_bridge_single",
		],
		"wall_color": Color(0.86, 0.82, 0.74),
		"roof_color": Color(0.56, 0.28, 0.22),
	},
	"citadel": {
		"tier": "general_urban",
		"min_coverage": 0.70,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.90,
		"planned_alley_width_m": 3.5,
		"planned_alley_cadence_m": 48.0,
		"secondary_alley_depth_m": 11.0,
		"carriageway_half_w_m": 4.2,
		"sidewalk_outer_m": 7.6,
		"frontage_setback_m": 0.45,
		"preferred_main": [
			"c1_civic_ironthorn_bastion_magistrate_ward",
			"c5_civ_bridgehead_customs_guardhouse",
			"c3_it_bld_crenellated_signal_watchhouse",
			"c3_ms_bld_griffin_chancery_manor",
			"c9_blp_renewed_stone_watchtower",
			"c9_blp_fountain_atrium_courtyard",
		],
		"preferred_corner": [
			"c1_civic_ironthorn_bastion_magistrate_ward",
			"c9_blp_renewed_stone_watchtower",
			"c5_civ_bridgehead_customs_guardhouse",
		],
		"preferred_connectors": [
			"sw_conn_highcity_colonnade_link",
			"sw_conn_highcity_grand_stair_landing",
			"sw_conn_corner_turret_plinth_cap",
			"sw_conn_blind_infill_wall_niche",
		],
		"preferred_bridges": [
			"sw_conn_courtyard_gate_iron_arch",
			"sw_conn_alley_arch_bridge_single",
		],
		"wall_color": Color(0.82, 0.80, 0.76),
		"roof_color": Color(0.32, 0.39, 0.50),
	},
	"village": {
		"tier": "general_urban",
		"min_coverage": 0.70,
		"max_unplanned_gap_m": 5.0,
		"preferred_eave_step_m": 0.65,
		"planned_alley_width_m": 3.2,
		"planned_alley_cadence_m": 40.0,
		"secondary_alley_depth_m": 9.0,
		"carriageway_half_w_m": 2.6,
		"sidewalk_outer_m": 4.1,
		"frontage_setback_m": 0.35,
		"preferred_main": [
			"c7_town_housing_cottage_t1",
			"c1_prem_sunmeadow_walled_courtyard_cottage",
			"c6_homeland_human_postroad_stable",
			"c9_blp_reopened_hearth_smithy",
			"c9_blp_windmill_granary_estate",
			"c1_rural_crossroad_jettied_waystation_inn",
		],
		"preferred_corner": [
			"c1_rural_crossroad_jettied_waystation_inn",
			"c1_prem_royal_road_coaching_inn_yard",
			"c7_town_housing_cottage_t1",
		],
		"preferred_connectors": [
			"sw_conn_village_wattle_gate_connector",
			"sw_conn_village_low_dry_stone_wall",
			"sw_conn_sloped_entry_stoop_left",
			"sw_conn_sloped_entry_stoop_right",
		],
		"preferred_bridges": [
			"sw_conn_village_wattle_gate_connector",
		],
		"wall_color": Color(0.76, 0.68, 0.56),
		"roof_color": Color(0.55, 0.38, 0.24),
	},
}

static var _static_catalog_defaults: Dictionary = {}
static var _static_meta_sidecar_cache: Dictionary = {}

var _catalog_cache: Dictionary = {}
var _mesh_cache: Dictionary = {}
var _material_cache: Dictionary = {}
var _vertex_pbr_shader: Shader = null
var _last_solution: Dictionary = {}
var _last_mount_report: Dictionary = {}


static func clear_static_cache() -> void:
	_static_catalog_defaults.clear()
	_static_meta_sidecar_cache.clear()


func clear_caches() -> void:
	_mesh_cache.clear()
	_material_cache.clear()
	_vertex_pbr_shader = null
	_catalog_cache.clear()
	_last_solution.clear()
	_last_mount_report.clear()


func get_last_solution() -> Dictionary:
	return _last_solution.duplicate(true)


func get_last_mount_report() -> Dictionary:
	return _last_mount_report.duplicate(true)


static func policy_for(archetype: String) -> Dictionary:
	var key: String = archetype.strip_edges().to_lower()
	if DISTRICT_POLICIES.has(key):
		return DISTRICT_POLICIES[key] as Dictionary
	return DISTRICT_POLICIES["market"] as Dictionary


static func classify_tier(archetype: String, is_commercial_main_street: bool) -> String:
	if is_commercial_main_street:
		return "commercial_main_street"
	var key: String = archetype.strip_edges().to_lower()
	if key == "outskirts":
		return "rural_outskirts"
	return "general_urban"


# ============================================================================
# 1. Catalog & Optional Pure-Data Building Sidecar Resolution
# ============================================================================

func load_catalog_assets(
	extra_envelopes: Array = [],
	sidecars: Array = [],
	hydrator: Object = null
) -> Dictionary:
	if _catalog_cache.is_empty():
		_load_repo_catalog_defaults()

	var sidecar_by_id: Dictionary = {}
	for sc_v: Variant in sidecars:
		if sc_v is Dictionary:
			var sc: Dictionary = sc_v as Dictionary
			var aid: String = str(sc.get("assetId", sc.get("asset_id", ""))).strip_edges()
			if not aid.is_empty():
				sidecar_by_id[aid] = sc

	var raw_by_id: Dictionary = _catalog_cache.duplicate(false)
	for env_v: Variant in extra_envelopes:
		if env_v is Dictionary:
			var env: Dictionary = env_v as Dictionary
			var aid: String = str(env.get("assetId", env.get("asset_id", env.get("id", "")))).strip_edges()
			var b_raw: Variant = env.get("realBoundsM", env.get("boundsM", env.get("bounds_m", [])))
			if aid.is_empty() or not (b_raw is Array) or (b_raw as Array).size() < 3:
				continue
			var ba: Array = b_raw as Array
			raw_by_id[aid] = {
				"asset_id": aid,
				"category": str(env.get("category", "building")),
				"pack_id": str(env.get("packId", env.get("pack_id", ""))),
				"bounds_m": [float(ba[0]), float(ba[1]), float(ba[2])],
				"glb_path": str(env.get("glbRelPath", env.get("glb_path", ""))),
				"meta_path": str(env.get("metaRelPath", env.get("meta_path", ""))),
			}

	var sorted_ids: Array = raw_by_id.keys()
	sorted_ids.sort()

	var is_real_hydrator: bool = hydrator is SeedAssetHydrator
	if is_real_hydrator:
		_prewarm_meta_sidecar_cache_parallel(sorted_ids, raw_by_id, sidecar_by_id)

	var resolved: Dictionary = {}
	for aid_v: Variant in sorted_ids:
		var aid: String = str(aid_v)
		var base: Dictionary = raw_by_id[aid] as Dictionary
		var sc: Dictionary = {}
		if sidecar_by_id.has(aid):
			sc = sidecar_by_id[aid] as Dictionary
		elif is_real_hydrator:
			var mpath: String = _normalize_res_meta_path(aid, str(base.get("meta_path", "")))
			var cached_sc: Variant = _static_meta_sidecar_cache.get(mpath, null)
			if cached_sc is Dictionary and not (cached_sc as Dictionary).is_empty():
				sc = cached_sc as Dictionary
		elif hydrator != null and hydrator.has_method("get_formal_asset_metadata"):
			var formal_meta: Variant = hydrator.call("get_formal_asset_metadata", aid)
			if formal_meta is Dictionary and _has_any_sidecar_field(formal_meta as Dictionary):
				sc = formal_meta as Dictionary
		var rec: Dictionary = _resolve_asset_with_sidecar(base, sc)
		if not rec.is_empty():
			resolved[aid] = rec
	return resolved


static func _normalize_res_meta_path(aid: String, raw_meta_path: String) -> String:
	var mp: String = raw_meta_path.strip_edges()
	if mp.is_empty():
		return "res://assets/catalog/%s.meta.json" % aid
	if mp.begins_with("res://") or mp.begins_with("user://"):
		return mp
	if mp.begins_with("godot/"):
		return "res://" + mp.substr("godot/".length())
	return "res://" + mp


static func _prewarm_meta_sidecar_cache_parallel(
	sorted_ids: Array,
	raw_by_id: Dictionary,
	sidecar_by_id: Dictionary
) -> void:
	var to_scan: Array[String] = []
	var seen: Dictionary = {}
	for aid_v: Variant in sorted_ids:
		var aid: String = str(aid_v)
		if sidecar_by_id.has(aid):
			continue
		var base: Dictionary = raw_by_id[aid] as Dictionary
		var mp: String = _normalize_res_meta_path(aid, str(base.get("meta_path", "")))
		if _static_meta_sidecar_cache.has(mp) or seen.has(mp):
			continue
		seen[mp] = true
		to_scan.append(mp)
	if to_scan.is_empty():
		return
	var abs_paths: PackedStringArray = PackedStringArray()
	abs_paths.resize(to_scan.size())
	for i: int in range(to_scan.size()):
		abs_paths[i] = ProjectSettings.globalize_path(to_scan[i])
	var results: Array = []
	results.resize(to_scan.size())
	var worker := func(idx: int) -> void:
		var abs_p: String = abs_paths[idx]
		if not FileAccess.file_exists(abs_p):
			results[idx] = {}
			return
		var txt: String = FileAccess.get_file_as_string(abs_p)
		if txt.is_empty():
			results[idx] = {}
			return
		var maybe_sidecar: bool = (
			txt.contains("frontageWidthM")
			or txt.contains("depthM")
			or txt.contains("storeyHeightsM")
			or txt.contains("streetNormal")
			or txt.contains("joinEdges")
			or txt.contains("entranceSockets")
			or txt.contains("foundationFootprint")
			or txt.contains("wallSurfaceBindings")
			or txt.contains("fixtureSockets")
			or txt.contains("awningClearanceM")
		)
		if not maybe_sidecar:
			results[idx] = {}
			return
		var parsed: Variant = JSON.parse_string(txt)
		if parsed is Dictionary and _has_any_sidecar_field(parsed as Dictionary):
			results[idx] = parsed as Dictionary
		else:
			results[idx] = {}
	var gid: int = WorkerThreadPool.add_group_task(worker, to_scan.size(), -1, true, "V5FrontageMetaScan")
	WorkerThreadPool.wait_for_group_task_completion(gid)
	for i: int in range(to_scan.size()):
		_static_meta_sidecar_cache[to_scan[i]] = results[i] as Dictionary if (results[i] is Dictionary) else {}


func _load_repo_catalog_defaults() -> void:
	if not _static_catalog_defaults.is_empty():
		_catalog_cache = _static_catalog_defaults.duplicate(false)
		return
	_catalog_cache.clear()
	if FileAccess.file_exists(FULL_CATALOG_REGISTRY_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(FULL_CATALOG_REGISTRY_PATH))
		var entries: Array = []
		if parsed is Dictionary and (parsed as Dictionary).get("entries", null) is Array:
			entries = (parsed as Dictionary)["entries"] as Array
		elif parsed is Array:
			entries = parsed as Array
		for e_v: Variant in entries:
			if not (e_v is Dictionary):
				continue
			var e: Dictionary = e_v as Dictionary
			if str(e.get("worldBakeRoute", "")) != "world_glb":
				continue
			var cat: String = str(e.get("category", ""))
			var pack: String = str(e.get("packId", ""))
			var is_arch: bool = (cat == "building") or (pack == "pack_streetwall_connectors")
			if not is_arch:
				continue
			var b_raw: Variant = e.get("boundsM", [])
			if not (b_raw is Array) or (b_raw as Array).size() < 3:
				continue
			var ba: Array = b_raw as Array
			var w: float = float(ba[0])
			var h: float = float(ba[1])
			var d: float = float(ba[2])
			if w <= 0.5 or h <= 0.5 or d <= 0.5 or w > 18.5 or d > 18.5 or h > 22.0:
				continue
			var aid: String = str(e.get("id", "")).strip_edges()
			if aid.is_empty():
				continue
			_catalog_cache[aid] = {
				"asset_id": aid,
				"category": cat,
				"pack_id": pack,
				"bounds_m": [w, h, d],
				"glb_path": str(e.get("glbRelPath", "")),
				"meta_path": str(e.get("metaRelPath", "")),
			}

	if FileAccess.file_exists(COMPOSITION_V6_PATH):
		var comp_v: Variant = JSON.parse_string(FileAccess.get_file_as_string(COMPOSITION_V6_PATH))
		if comp_v is Dictionary and (comp_v as Dictionary).get("assetEnvelopes", null) is Array:
			for env_v: Variant in ((comp_v as Dictionary)["assetEnvelopes"] as Array):
				if not (env_v is Dictionary):
					continue
				var env: Dictionary = env_v as Dictionary
				var cat: String = str(env.get("category", ""))
				if cat not in ["residential", "commercial", "civic", "arcade_module", "citadel_structure"]:
					continue
				var aid: String = str(env.get("assetId", "")).strip_edges()
				var ba: Array = env.get("realBoundsM", []) as Array
				if aid.is_empty() or ba.size() < 3:
					continue
				var w: float = float(ba[0])
				var h: float = float(ba[1])
				var d: float = float(ba[2])
				if w > 18.5 or d > 18.5 or h > 22.0:
					continue
				if not _catalog_cache.has(aid):
					_catalog_cache[aid] = {
						"asset_id": aid,
						"category": cat,
						"pack_id": "capital_composition_v06",
						"bounds_m": [w, h, d],
						"glb_path": "res://assets/catalog/%s.glb" % aid,
						"meta_path": "res://assets/catalog/%s.meta.json" % aid,
					}
	_static_catalog_defaults = _catalog_cache.duplicate(false)


static func _has_any_sidecar_field(d: Dictionary) -> bool:
	for k: String in [
		"frontageWidthM", "depthM", "storeyHeightsM", "streetNormal",
		"joinEdges", "entranceSockets", "foundationFootprint",
		"wallSurfaceBindings", "fixtureSockets", "awningClearanceM",
	]:
		if d.has(k):
			return true
	return false


static func _resolve_asset_with_sidecar(base: Dictionary, sc: Dictionary) -> Dictionary:
	var aid: String = str(base.get("asset_id", ""))
	var ba: Array = base.get("bounds_m", []) as Array
	if aid.is_empty() or ba.size() < 3:
		return {}
	var cw: float = float(ba[0])
	var ch: float = float(ba[1])
	var cd: float = float(ba[2])
	var used_sidecar: bool = false
	var consumed: Array[String] = []

	var fw: float = cw
	if sc.has("frontageWidthM") and is_finite(float(sc["frontageWidthM"])) and float(sc["frontageWidthM"]) > 0.5:
		fw = float(sc["frontageWidthM"])
		used_sidecar = true
		consumed.append("frontageWidthM")

	var dd: float = cd
	if sc.has("depthM") and is_finite(float(sc["depthM"])) and float(sc["depthM"]) > 0.5:
		dd = float(sc["depthM"])
		used_sidecar = true
		consumed.append("depthM")

	var storey_heights: Array[float] = []
	var eave_h: float = ch * 0.68
	var storeys: int = clampi(int(round((ch - 1.8) / 3.0)), 1, 5)
	if sc.has("storeyHeightsM") and sc["storeyHeightsM"] is Array and not (sc["storeyHeightsM"] as Array).is_empty():
		var sh_sum: float = 0.0
		var sh_ok: bool = true
		for sh_v: Variant in (sc["storeyHeightsM"] as Array):
			var shf: float = float(sh_v)
			if not is_finite(shf) or shf <= 0.5:
				sh_ok = false
				break
			storey_heights.append(shf)
			sh_sum += shf
		if sh_ok and not storey_heights.is_empty():
			used_sidecar = true
			consumed.append("storeyHeightsM")
			eave_h = minf(sh_sum, ch * 0.92)
			storeys = clampi(storey_heights.size(), 1, 6)
		else:
			storey_heights.clear()
	if storey_heights.is_empty():
		var per_h: float = eave_h / float(maxi(storeys, 1))
		for _s: int in range(maxi(storeys, 1)):
			storey_heights.append(per_h)

	var local_front_yaw_offset_deg: float = 0.0
	if sc.has("streetNormal") and sc["streetNormal"] is Array and (sc["streetNormal"] as Array).size() >= 3:
		var sna: Array = sc["streetNormal"] as Array
		var snx: float = float(sna[0])
		var snz: float = float(sna[2])
		var sn_len: float = sqrt(snx * snx + snz * snz)
		if sn_len > 0.0001:
			used_sidecar = true
			consumed.append("streetNormal")
			local_front_yaw_offset_deg = rad_to_deg(atan2(snx / sn_len, snz / sn_len))

	var is_connector: bool = bool(sc.get("isConnectorKit", false)) \
		or str(base.get("pack_id", "")) == "pack_streetwall_connectors" \
		or aid.begins_with("sw_conn_")
	var is_bridge: bool = aid.contains("alley_arch_bridge") or aid.contains("skybridge") or aid.contains("courtyard_gate")
	var is_corner: bool = bool(sc.get("isCornerBuilding", false)) \
		or aid.contains("corner") or aid.contains("customs") or aid.contains("tavern") \
		or aid.contains("market") or aid.contains("rotunda") or aid.contains("guildhall") \
		or aid.contains("inn")

	var join_edges: Array = []
	if sc.has("joinEdges") and sc["joinEdges"] is Array and not (sc["joinEdges"] as Array).is_empty():
		join_edges = (sc["joinEdges"] as Array).duplicate(true)
		used_sidecar = true
		consumed.append("joinEdges")
	else:
		join_edges = [
			{"side": "left", "offsetM": -0.5 * fw, "heightM": eave_h, "profile": "party_wall"},
			{"side": "right", "offsetM": 0.5 * fw, "heightM": eave_h, "profile": "party_wall"},
		]

	var entrance_sockets: Array = []
	if sc.has("entranceSockets") and sc["entranceSockets"] is Array and not (sc["entranceSockets"] as Array).is_empty():
		entrance_sockets = (sc["entranceSockets"] as Array).duplicate(true)
		used_sidecar = true
		consumed.append("entranceSockets")
	elif (not is_connector) or aid.contains("shopfront"):
		entrance_sockets = [{
			"id": "front_door",
			"localPositionM": [0.0, 0.0, 0.5 * dd],
			"localNormalXZ": [0.0, 1.0],
			"widthM": 1.6,
			"clearanceDepthM": DOORWAY_APRON_CLEARANCE_M,
		}]

	var foundation_fp: Array = []
	if sc.has("foundationFootprint") and sc["foundationFootprint"] is Array and (sc["foundationFootprint"] as Array).size() >= 3:
		foundation_fp = (sc["foundationFootprint"] as Array).duplicate(true)
		used_sidecar = true
		consumed.append("foundationFootprint")
	else:
		foundation_fp = [
			[-0.5 * fw, 0.5 * dd],
			[0.5 * fw, 0.5 * dd],
			[0.5 * fw, -0.5 * dd],
			[-0.5 * fw, -0.5 * dd],
		]

	var wall_bindings: Array = []
	if sc.has("wallSurfaceBindings") and sc["wallSurfaceBindings"] is Array and not (sc["wallSurfaceBindings"] as Array).is_empty():
		wall_bindings = (sc["wallSurfaceBindings"] as Array).duplicate(true)
		used_sidecar = true
		consumed.append("wallSurfaceBindings")

	var fixture_sockets: Array = []
	if sc.has("fixtureSockets") and sc["fixtureSockets"] is Array and not (sc["fixtureSockets"] as Array).is_empty():
		fixture_sockets = (sc["fixtureSockets"] as Array).duplicate(true)
		used_sidecar = true
		consumed.append("fixtureSockets")

	var awning_clear: float = 2.75 if (aid.contains("arcade") or aid.contains("shopfront")) else 2.4
	if sc.has("awningClearanceM") and is_finite(float(sc["awningClearanceM"])) and float(sc["awningClearanceM"]) > 0.0:
		awning_clear = float(sc["awningClearanceM"])
		used_sidecar = true
		consumed.append("awningClearanceM")

	var facade_arch: String = str(sc.get("facadeArchetype", "")).strip_edges()
	if facade_arch.is_empty():
		facade_arch = aid

	return {
		"asset_id": aid,
		"facade_archetype": facade_arch,
		"category": str(base.get("category", "building")),
		"pack_id": str(base.get("pack_id", "")),
		"glb_path": str(base.get("glb_path", "")),
		"is_connector_kit": is_connector,
		"is_alley_bridge": is_bridge,
		"is_corner_capable": is_corner,
		"frontage_width_m": fw,
		"depth_m": dd,
		"total_height_m": ch,
		"eave_height_m": eave_h,
		"storeys": storeys,
		"storey_heights_m": storey_heights,
		"catalog_bounds_m": [cw, ch, cd],
		"local_front_yaw_offset_deg": local_front_yaw_offset_deg,
		"join_edges": join_edges,
		"entrance_sockets": entrance_sockets,
		"foundation_footprint": foundation_fp,
		"wall_surface_bindings": wall_bindings,
		"fixture_sockets": fixture_sockets,
		"awning_clearance_m": awning_clear,
		"used_sidecar": used_sidecar,
		"sidecar_fields_consumed": consumed,
	}


# ============================================================================
# 2. Buildable Street-Edge Extraction (Intersections, Doors, Axes, Waterfronts)
# ============================================================================

static func extract_buildable_spans(
	streets: Array,
	exclusions: Array = [],
	min_buildable_span_m: float = DEFAULT_MIN_BUILDABLE_SPAN_M
) -> Dictionary:
	var min_span: float = maxf(min_buildable_span_m, 1.0)
	var normalized_streets: Array[Dictionary] = []
	for st_v: Variant in streets:
		if not (st_v is Dictionary):
			continue
		var st: Dictionary = st_v as Dictionary
		var poly_v: Variant = st.get("polyline_xz", st.get("polylineXZ", []))
		if not (poly_v is Array) or (poly_v as Array).size() < 2:
			continue
		var arch: String = str(st.get("archetype", "market")).strip_edges().to_lower()
		var pol: Dictionary = policy_for(arch)
		var cw_half: float = float(st.get("carriageway_half_width_m", st.get("carriagewayHalfWidthM", pol["carriageway_half_w_m"])))
		var sw_outer: float = float(st.get("sidewalk_outer_offset_m", st.get("sidewalkOuterOffsetM", pol["sidewalk_outer_m"])))
		sw_outer = maxf(sw_outer, cw_half)
		var setback: float = maxf(0.0, float(st.get("frontage_setback_m", st.get("frontageSetbackM", pol["frontage_setback_m"]))))
		var build_off: float = sw_outer + setback
		var depths_v: Variant = st.get("buildable_depth_m", st.get("buildableDepthM", [22.0, 22.0]))
		var depth_neg: float = 22.0
		var depth_pos: float = 22.0
		if depths_v is Array and (depths_v as Array).size() >= 2:
			depth_neg = maxf(6.0, float((depths_v as Array)[0]))
			depth_pos = maxf(6.0, float((depths_v as Array)[1]))
		var sides_v: Variant = st.get("active_sides", st.get("activeSides", [true, true]))
		var side_neg: bool = true
		var side_pos: bool = true
		if sides_v is Array and (sides_v as Array).size() >= 2:
			side_neg = bool((sides_v as Array)[0])
			side_pos = bool((sides_v as Array)[1])
		var elev_v: Variant = st.get("elevation_band_m", st.get("elevationBandM", [0.0, 0.0]))
		var elev0: float = float((elev_v as Array)[0]) if (elev_v is Array and (elev_v as Array).size() >= 1) else 0.0
		var elev1: float = float((elev_v as Array)[1]) if (elev_v is Array and (elev_v as Array).size() >= 2) else elev0

		var pts: Array[Vector2] = []
		var st_min_x: float = INF
		var st_max_x: float = -INF
		var st_min_z: float = INF
		var st_max_z: float = -INF
		for p_v: Variant in (poly_v as Array):
			var pv: Vector2 = _parse_vec2(p_v)
			pts.append(pv)
			st_min_x = minf(st_min_x, pv.x)
			st_max_x = maxf(st_max_x, pv.x)
			st_min_z = minf(st_min_z, pv.y)
			st_max_z = maxf(st_max_z, pv.y)
		var segs: Array[Dictionary] = []
		var s_acc: float = 0.0
		for si: int in range(pts.size() - 1):
			var dvec: Vector2 = pts[si + 1] - pts[si]
			var slen: float = dvec.length()
			if slen <= 0.0001:
				continue
			var tan: Vector2 = dvec / slen
			segs.append({
				"seg_idx": si,
				"a": pts[si],
				"b": pts[si + 1],
				"s0": s_acc,
				"s1": s_acc + slen,
				"len": slen,
				"tan": tan,
				"right_normal": Vector2(-tan.y, tan.x),
			})
			s_acc += slen
		if s_acc <= 0.0001:
			continue
		normalized_streets.append({
			"street_id": str(st.get("street_id", st.get("streetId", st.get("id", "st_%d" % normalized_streets.size())))),
			"district_id": str(st.get("district_id", st.get("districtId", "dist_default"))),
			"archetype": arch,
			"is_commercial_main_street": bool(st.get("is_commercial_main_street", st.get("isCommercialMainStreet", arch in ["market", "harbor", "guild"]))),
			"elevation_band_m": [elev0, elev1],
			"carriageway_half_width_m": cw_half,
			"sidewalk_outer_offset_m": sw_outer,
			"build_line_offset_m": build_off,
			"buildable_depth_m": [depth_neg, depth_pos],
			"active_sides": [side_neg, side_pos],
			"segments": segs,
			"total_len": s_acc,
			"polyline_v2": pts,
			"aabb_min_x": st_min_x,
			"aabb_max_x": st_max_x,
			"aabb_min_z": st_min_z,
			"aabb_max_z": st_max_z,
		})

	normalized_streets.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["street_id"]) < str(b["street_id"])
	)

	var cuts_per_side: Array = []
	for _i: int in range(normalized_streets.size()):
		cuts_per_side.append([[], []])

	var detected_intersections: int = 0
	for i: int in range(normalized_streets.size()):
		for j: int in range(i + 1, normalized_streets.size()):
			var sa: Dictionary = normalized_streets[i]
			var sb: Dictionary = normalized_streets[j]
			var tol: float = maxf(float(sa["build_line_offset_m"]), float(sb["build_line_offset_m"])) + 2.25
			for seg_a: Dictionary in (sa["segments"] as Array):
				for seg_b: Dictionary in (sb["segments"] as Array):
					var junc: Dictionary = _detect_segment_junction(seg_a, seg_b, tol)
					if junc.is_empty():
						continue
					var tan_a: Vector2 = seg_a["tan"] as Vector2
					var tan_b: Vector2 = seg_b["tan"] as Vector2
					var dot_t: float = clampf(tan_a.dot(tan_b), -1.0, 1.0)
					var sin_a: float = sqrt(maxf(0.0, 1.0 - dot_t * dot_t))
					if sin_a < 0.25:
						continue
					var turn_deg: float = clampf(rad_to_deg(acos(absf(dot_t))), 15.0, 90.0)
					detected_intersections += 1
					var s_a: float = float(junc["s_a"])
					var s_b: float = float(junc["s_b"])
					var pt_a: Vector2 = junc["pt_a"] as Vector2
					var pt_b: Vector2 = junc["pt_b"] as Vector2

					var cut_a: float = minf(float(sb["build_line_offset_m"]) / maxf(sin_a, 0.45) + INTERSECTION_CORNER_FILLET_M, float(sa["total_len"]) * 0.45)
					var cut_b: float = minf(float(sa["build_line_offset_m"]) / maxf(sin_a, 0.45) + INTERSECTION_CORNER_FILLET_M, float(sb["total_len"]) * 0.45)
					var b_on_a: Array[bool] = _classify_cross_sides(pt_a, seg_a["right_normal"] as Vector2, seg_b, s_b, float(sa["build_line_offset_m"]))
					var a_on_b: Array[bool] = _classify_cross_sides(pt_b, seg_b["right_normal"] as Vector2, seg_a, s_a, float(sb["build_line_offset_m"]))

					for slot_idx: int in range(2):
						if b_on_a[slot_idx]:
							var lo_a: float = clampf(s_a - cut_a, 0.0, float(sa["total_len"]))
							var hi_a: float = clampf(s_a + cut_a, 0.0, float(sa["total_len"]))
							if hi_a > lo_a + 0.0001:
								var n_low_a: Vector2 = _project_perp_normal(tan_b, tan_a)
								(cuts_per_side[i][slot_idx] as Array).append({
									"s0": lo_a,
									"s1": hi_a,
									"kind": "intersection",
									"source_id": "ix_%s_%s" % [sa["street_id"], sb["street_id"]],
									"corner_low": {"intersecting_street_id": sb["street_id"], "secondary_normal_xz": [n_low_a.x, n_low_a.y], "turn_angle_deg": turn_deg},
									"corner_high": {"intersecting_street_id": sb["street_id"], "secondary_normal_xz": [-n_low_a.x, -n_low_a.y], "turn_angle_deg": turn_deg},
								})
						if a_on_b[slot_idx]:
							var lo_b: float = clampf(s_b - cut_b, 0.0, float(sb["total_len"]))
							var hi_b: float = clampf(s_b + cut_b, 0.0, float(sb["total_len"]))
							if hi_b > lo_b + 0.0001:
								var n_low_b: Vector2 = _project_perp_normal(tan_a, tan_b)
								(cuts_per_side[j][slot_idx] as Array).append({
									"s0": lo_b,
									"s1": hi_b,
									"kind": "intersection",
									"source_id": "ix_%s_%s" % [sb["street_id"], sa["street_id"]],
									"corner_low": {"intersecting_street_id": sa["street_id"], "secondary_normal_xz": [n_low_b.x, n_low_b.y], "turn_angle_deg": turn_deg},
									"corner_high": {"intersecting_street_id": sa["street_id"], "secondary_normal_xz": [-n_low_b.x, -n_low_b.y], "turn_angle_deg": turn_deg},
								})

	# Project explicit exclusions (doorways/gates, civic axes, waterfront openings, protected volumes)
	var sorted_excl: Array[Dictionary] = []
	for ex_v: Variant in exclusions:
		if ex_v is Dictionary:
			sorted_excl.append(ex_v as Dictionary)
	sorted_excl.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a.get("id", "")) < str(b.get("id", ""))
	)

	for g_idx: int in range(normalized_streets.size()):
		var st: Dictionary = normalized_streets[g_idx]
		var boff: float = float(st["build_line_offset_m"])
		var active_sides: Array = st["active_sides"] as Array
		for slot_idx: int in range(2):
			if not bool(active_sides[slot_idx]):
				continue
			var side_sign: int = -1 if slot_idx == 0 else 1
			var side_f: float = float(side_sign)
			for ex: Dictionary in sorted_excl:
				var sf_v: Variant = ex.get("side_filter", ex.get("sideFilter", null))
				if sf_v != null:
					var sf_i: int = int(sf_v)
					if (sf_i < 0 and side_sign > 0) or (sf_i > 0 and side_sign < 0):
						continue
				var kind_s: String = str(ex.get("kind", "doorway_or_gate"))
				var lat_reach: float = float(ex.get("lateral_reach_m", ex.get("lateralReachM", 0.0)))
				if lat_reach <= 0.0:
					lat_reach = 3.5 if kind_s == "doorway_or_gate" else (boff + 6.0)
				for seg: Dictionary in (st["segments"] as Array):
					var rn: Vector2 = seg["right_normal"] as Vector2
					var b_start: Vector2 = (seg["a"] as Vector2) + rn * (side_f * boff)
					var proj: Dictionary = _project_exclusion_onto_seg(ex, b_start, seg["tan"] as Vector2, float(seg["len"]), lat_reach)
					if not proj.is_empty():
						var s0: float = clampf(float(seg["s0"]) + float(proj["s0"]), 0.0, float(st["total_len"]))
						var s1: float = clampf(float(seg["s0"]) + float(proj["s1"]), 0.0, float(st["total_len"]))
						if s1 > s0 + 0.0001:
							(cuts_per_side[g_idx][slot_idx] as Array).append({
								"s0": s0,
								"s1": s1,
								"kind": kind_s,
								"source_id": str(ex.get("id", "excl")),
								"corner_low": null,
								"corner_high": null,
							})

	var spans: Array[Dictionary] = []
	var excluded_intervals: Array[Dictionary] = []
	var raw_active_len: float = 0.0
	var excluded_len: float = 0.0
	var buildable_len: float = 0.0
	var discarded_sliver_len: float = 0.0

	for g_idx: int in range(normalized_streets.size()):
		var st: Dictionary = normalized_streets[g_idx]
		var segs: Array = st["segments"] as Array
		var total_len: float = float(st["total_len"])
		var boff: float = float(st["build_line_offset_m"])
		var active_sides: Array = st["active_sides"] as Array
		var depths: Array = st["buildable_depth_m"] as Array
		var elev_band: Array = st["elevation_band_m"] as Array

		var bend_breaks: Array[float] = []
		for si: int in range(segs.size() - 1):
			var t0: Vector2 = (segs[si] as Dictionary)["tan"] as Vector2
			var t1: Vector2 = (segs[si + 1] as Dictionary)["tan"] as Vector2
			var ang: float = rad_to_deg(acos(clampf(t0.dot(t1), -1.0, 1.0)))
			if ang > POLYLINE_BEND_SPLIT_DEG:
				bend_breaks.append(float((segs[si] as Dictionary)["s1"]))

		for slot_idx: int in range(2):
			if not bool(active_sides[slot_idx]):
				continue
			var side_sign: int = -1 if slot_idx == 0 else 1
			var side_f: float = float(side_sign)
			raw_active_len += total_len

			var cuts: Array = (cuts_per_side[g_idx][slot_idx] as Array).duplicate(true)
			cuts.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
				if not is_equal_approx(float(a["s0"]), float(b["s0"])):
					return float(a["s0"]) < float(b["s0"])
				if not is_equal_approx(float(a["s1"]), float(b["s1"])):
					return float(a["s1"]) < float(b["s1"])
				return str(a["source_id"]) < str(b["source_id"])
			)
			var merged: Array[Dictionary] = []
			for c: Dictionary in cuts:
				if not merged.is_empty():
					var last: Dictionary = merged[merged.size() - 1]
					if float(c["s0"]) <= float(last["s1"]) + 0.0001:
						if float(c["s1"]) > float(last["s1"]):
							last["s1"] = float(c["s1"])
							if c["corner_high"] != null:
								last["corner_high"] = c["corner_high"]
						if last["corner_low"] == null and c["corner_low"] != null:
							last["corner_low"] = c["corner_low"]
						continue
				merged.append(c)

			for m: Dictionary in merged:
				excluded_len += maxf(0.0, float(m["s1"]) - float(m["s0"]))
				excluded_intervals.append({
					"street_id": st["street_id"],
					"side": side_sign,
					"s_start_m": float(m["s0"]),
					"s_end_m": float(m["s1"]),
					"kind": str(m["kind"]),
					"source_id": str(m["source_id"]),
				})

			var free_runs: Array[Dictionary] = []
			var cursor: float = 0.0
			var prev_corner: Variant = null
			var prev_bound: String = ""
			for m: Dictionary in merged:
				if float(m["s0"]) > cursor + 0.0001:
					free_runs.append({
						"s0": cursor,
						"s1": float(m["s0"]),
						"corner_start": prev_corner,
						"corner_end": m["corner_low"],
						"bounded_start": prev_bound,
						"bounded_end": str(m["kind"]),
					})
				if float(m["s1"]) > cursor:
					cursor = float(m["s1"])
					prev_corner = m["corner_high"]
					prev_bound = str(m["kind"])
			if total_len > cursor + 0.0001:
				free_runs.append({
					"s0": cursor,
					"s1": total_len,
					"corner_start": prev_corner,
					"corner_end": null,
					"bounded_start": prev_bound,
					"bounded_end": "",
				})

			var span_seq: int = 0
			for run: Dictionary in free_runs:
				var splits: Array[float] = [float(run["s0"])]
				for brk: float in bend_breaks:
					if brk > float(run["s0"]) + 0.25 and brk < float(run["s1"]) - 0.25:
						splits.append(brk)
				splits.append(float(run["s1"]))

				for pi: int in range(splits.size() - 1):
					var ps0: float = splits[pi]
					var ps1: float = splits[pi + 1]
					var plen: float = ps1 - ps0
					if plen < min_span:
						discarded_sliver_len += maxf(0.0, plen)
						continue
					var seg: Dictionary = _find_seg_at_s(segs, 0.5 * (ps0 + ps1))
					var p_start: Vector2 = _sample_build_line(segs, ps0, side_f, boff)
					var p_end: Vector2 = _sample_build_line(segs, ps1, side_f, boff)
					var chord: Vector2 = p_end - p_start
					var chord_len: float = chord.length()
					if chord_len < min_span:
						discarded_sliver_len += maxf(0.0, plen)
						continue
					var tan_v: Vector2 = chord / chord_len
					var inward: Vector2 = (seg["right_normal"] as Vector2) * side_f
					var outward: Vector2 = -inward
					var f0: float = clampf(ps0 / total_len, 0.0, 1.0)
					var f1: float = clampf(ps1 / total_len, 0.0, 1.0)
					var y0: float = lerpf(float(elev_band[0]), float(elev_band[1]), f0)
					var y1: float = lerpf(float(elev_band[0]), float(elev_band[1]), f1)
					var span_id: String = "%s_s%s_%02d" % [st["street_id"], "L" if side_sign < 0 else "R", span_seq]
					span_seq += 1
					buildable_len += chord_len
					spans.append({
						"span_id": span_id,
						"street_id": st["street_id"],
						"district_id": st["district_id"],
						"archetype": st["archetype"],
						"is_commercial_main_street": bool(st["is_commercial_main_street"]),
						"side": side_sign,
						"s_start_m": ps0,
						"s_end_m": ps1,
						"length_m": chord_len,
						"build_line_start_xz": [p_start.x, p_start.y],
						"build_line_end_xz": [p_end.x, p_end.y],
						"tangent_xz": [tan_v.x, tan_v.y],
						"street_outward_normal_xz": [outward.x, outward.y],
						"inward_lot_normal_xz": [inward.x, inward.y],
						"carriageway_half_width_m": float(st["carriageway_half_width_m"]),
						"sidewalk_outer_offset_m": float(st["sidewalk_outer_offset_m"]),
						"build_line_offset_m": boff,
						"available_depth_m": float(depths[slot_idx]),
						"floor_y_start_m": y0,
						"floor_y_end_m": y1,
						"corner_start": run["corner_start"] if pi == 0 else null,
						"corner_end": run["corner_end"] if (pi + 2 == splits.size()) else null,
						"bounded_start_by": str(run["bounded_start"]) if pi == 0 else "",
						"bounded_end_by": str(run["bounded_end"]) if (pi + 2 == splits.size()) else "",
					})

	return {
		"ok": true,
		"spans": spans,
		"excluded_intervals": excluded_intervals,
		"detected_intersections": detected_intersections,
		"raw_active_edge_length_m": raw_active_len,
		"excluded_length_m": excluded_len,
		"buildable_length_m": buildable_len,
		"discarded_sliver_length_m": discarded_sliver_len,
		"normalized_streets": normalized_streets,
	}


# ============================================================================
# 3. Deterministic Streetwall Parcel Packing & Quantitative Audit
# ============================================================================

func solve_streetwall_frontages(request: Dictionary, hydrator: Object = null) -> Dictionary:
	var world_seed: int = int(request.get("world_seed", request.get("worldSeed", 20261225)))
	var region_id: String = str(request.get("region_id", request.get("regionId", "greyharbor_v5_frontage")))
	var streets: Array = request.get("streets", []) as Array if (request.get("streets", null) is Array) else []
	var exclusions: Array = request.get("exclusions", []) as Array if (request.get("exclusions", null) is Array) else []
	var extra_envelopes: Array = request.get("catalog", []) as Array if (request.get("catalog", null) is Array) else []
	var sidecars: Array = request.get("sidecars", []) as Array if (request.get("sidecars", null) is Array) else []
	var min_span: float = float(request.get("min_buildable_span_m", DEFAULT_MIN_BUILDABLE_SPAN_M))
	var enable_alley_depth: bool = bool(request.get("enable_alley_depth", true))

	if streets.is_empty():
		return {"ok": false, "error": "empty_streets"}

	var prof_fr: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t_fr_0: int = Time.get_ticks_usec()
	var assets: Dictionary = load_catalog_assets(extra_envelopes, sidecars, hydrator)
	var t_fr_cat: int = Time.get_ticks_usec()
	if assets.is_empty():
		return {"ok": false, "error": "empty_architectural_catalog"}

	var extraction: Dictionary = extract_buildable_spans(streets, exclusions, min_span)
	var t_fr_ext: int = Time.get_ticks_usec()
	var spans: Array = extraction["spans"] as Array
	var norm_streets: Array = extraction["normalized_streets"] as Array

	var ext_doorways: Array[Dictionary] = []
	for ex_v: Variant in exclusions:
		if ex_v is Dictionary and str((ex_v as Dictionary).get("kind", "")) == "doorway_or_gate":
			var ex: Dictionary = ex_v as Dictionary
			ext_doorways.append({
				"pt": _parse_vec2(ex.get("position_xz", ex.get("positionXZ", [0.0, 0.0]))),
				"r": maxf(float(ex.get("half_extent_m", ex.get("halfExtentM", DOORWAY_APRON_CLEARANCE_M))), DOORWAY_APRON_CLEARANCE_M),
			})

	var placed_obbs: Array[Dictionary] = []
	var placed_doorways: Array[Dictionary] = ext_doorways.duplicate(true)
	var placements: Array[Dictionary] = []
	var planned_alleys: Array[Dictionary] = []

	var span_order: Array[int] = []
	for si: int in range(spans.size()):
		span_order.append(si)
	span_order.sort_custom(func(a: int, b: int) -> bool:
		var sa: Dictionary = spans[a] as Dictionary
		var sb: Dictionary = spans[b] as Dictionary
		var ca: bool = bool(sa["is_commercial_main_street"])
		var cb: bool = bool(sb["is_commercial_main_street"])
		if ca != cb:
			return ca
		var la: float = float(sa["length_m"])
		var lb: float = float(sb["length_m"])
		if not is_equal_approx(la, lb):
			return la > lb
		return str(sa["span_id"]) < str(sb["span_id"])
	)

	var global_seq: int = 0
	var deferred_rear: Array[Dictionary] = []
	var obb_by_pid: Dictionary = {}
	var primary_placed_records: Array[Dictionary] = []
	var span_pools_cache: Dictionary = {}
	var sorted_asset_keys: Array = assets.keys()
	sorted_asset_keys.sort()

	for sp_idx: int in span_order:
		var span: Dictionary = spans[sp_idx] as Dictionary
		var pol: Dictionary = policy_for(str(span["archetype"]))
		var span_hash: int = _hash_str("%d|%s|%s" % [world_seed, region_id, str(span["span_id"])])
		var pool_key: String = "%s|%.2f" % [str(span["archetype"]), float(span["available_depth_m"])]
		var pools: Dictionary = span_pools_cache.get(pool_key, {}) as Dictionary
		if pools.is_empty():
			pools = _build_span_pools(assets, pol, float(span["available_depth_m"]), sorted_asset_keys)
			span_pools_cache[pool_key] = pools
		var corner_pool: Array = pools["corner"] as Array
		var main_pool: Array = pools["main"] as Array
		var conn_pool: Array = pools["conn"] as Array
		var bridge_pool: Array = pools["bridge"] as Array
		if main_pool.is_empty() and conn_pool.is_empty():
			continue

		# Project already-placed corner buildings from intersecting streets onto this span!
		var pre_occ: Array[Dictionary] = []
		var sp_b0: Vector2 = _parse_vec2(span["build_line_start_xz"])
		var sp_b1: Vector2 = _parse_vec2(span["build_line_end_xz"])
		var sp_pad: float = 22.0
		var sp_min_x: float = minf(sp_b0.x, sp_b1.x) - sp_pad
		var sp_max_x: float = maxf(sp_b0.x, sp_b1.x) + sp_pad
		var sp_min_z: float = minf(sp_b0.y, sp_b1.y) - sp_pad
		var sp_max_z: float = maxf(sp_b0.y, sp_b1.y) + sp_pad
		for rec_p: Dictionary in primary_placed_records:
			var obb: Dictionary = rec_p["obb"] as Dictionary
			if float(obb["max_x"]) < sp_min_x or float(obb["min_x"]) > sp_max_x or float(obb["max_z"]) < sp_min_z or float(obb["min_z"]) > sp_max_z:
				continue
			var proj: Dictionary = _project_obb_onto_span(obb, span, 2.75)
			if not proj.is_empty():
				var p: Dictionary = rec_p["placement"] as Dictionary
				pre_occ.append({
					"a": float(proj["a"]),
					"b": float(proj["b"]),
					"arch": str(p["facade_archetype"]),
					"eave": float(p["eave_y_m"]),
				})
		pre_occ.sort_custom(func(x: Dictionary, y: Dictionary) -> bool:
			return float(x["a"]) < float(y["a"])
		)

		var free_subs: Array[Dictionary] = []
		var cur_free: float = 0.0
		var prev_arch: String = ""
		var prev_eave: Variant = null
		var span_len: float = float(span["length_m"])
		for oc: Dictionary in pre_occ:
			if float(oc["a"]) > cur_free + 0.25:
				free_subs.append({"s0": cur_free, "s1": float(oc["a"]), "arch": prev_arch, "eave": prev_eave})
			if float(oc["b"]) > cur_free:
				cur_free = float(oc["b"])
				prev_arch = str(oc["arch"])
				prev_eave = float(oc["eave"])
		if span_len > cur_free + 0.25:
			free_subs.append({"s0": cur_free, "s1": span_len, "arch": prev_arch, "eave": prev_eave})

		var min_main_w: float = 999.0
		for a: Dictionary in main_pool:
			min_main_w = minf(min_main_w, float(a["frontage_width_m"]))
		var min_conn_w: float = 999.0
		for a: Dictionary in conn_pool:
			min_conn_w = minf(min_conn_w, float(a["frontage_width_m"]))

		var span_alleys: Array[Dictionary] = []
		var primary_placed_count: int = 0

		for sub_i: int in range(free_subs.size()):
			var sub: Dictionary = free_subs[sub_i]
			var cur_u: float = float(sub["s0"])
			var end_u: float = float(sub["s1"])
			var recent_archs: Array[String] = []
			if not str(sub["arch"]).is_empty():
				recent_archs.append(str(sub["arch"]))
			var last_eave: Variant = sub["eave"]

			# Reserve high-end corner building when span terminates at an intersection
			if span["corner_end"] != null and absf(span_len - end_u) <= 0.5 and (end_u - cur_u) >= 20.0 and not corner_pool.is_empty():
				var c_shift: int = posmod(span_hash + sub_i * 7 + 3, corner_pool.size())
				for k: int in range(corner_pool.size()):
					var cand: Dictionary = corner_pool[(c_shift + k) % corner_pool.size()] as Dictionary
					var cw_m: float = float(cand["frontage_width_m"])
					if cw_m > (end_u - cur_u) - 8.0 or float(cand["depth_m"]) > float(span["available_depth_m"]):
						continue
					var u0: float = end_u - cw_m
					var sec_n: Variant = (span["corner_end"] as Dictionary).get("secondary_normal_xz", null)
					var built: Dictionary = _try_place_building(span, cand, u0, 0.0, "corner_turn_building", sec_n, 0, placed_obbs, placed_doorways, norm_streets, global_seq + 1)
					if not built.is_empty():
						global_seq += 1
						var b_obb: Dictionary = built["obb"] as Dictionary
						var b_pl: Dictionary = built["placement"] as Dictionary
						placed_obbs.append(b_obb)
						obb_by_pid[str(b_pl["placement_id"])] = b_obb
						primary_placed_records.append({"placement": b_pl, "obb": b_obb})
						for nd: Dictionary in (built["new_doors"] as Array):
							placed_doorways.append(nd)
						placements.append(b_pl)
						primary_placed_count += 1
						end_u = u0
						break

			var cont_run: float = 0.0
			var slot_idx: int = 0
			var guard: int = 0
			var max_guard: int = maxi(96, int(ceilf((end_u - cur_u) * 2.0)) + 32)
			var alley_w: float = float(pol["planned_alley_width_m"])
			var alley_cad: float = float(pol["planned_alley_cadence_m"])

			while cur_u + minf(min_conn_w, min_main_w) <= end_u + 0.0001 and guard < max_guard:
				guard += 1
				var rem: float = end_u - cur_u
				if enable_alley_depth and cont_run >= alley_cad and rem >= alley_w + minf(min_main_w, 10.0) + 4.0 and float(span["available_depth_m"]) >= 16.0:
					var a_start: float = cur_u
					var a_end: float = cur_u + alley_w
					var a_mid: float = 0.5 * (a_start + a_end)
					var bstart: Vector2 = _parse_vec2(span["build_line_start_xz"])
					var tan_v: Vector2 = _parse_vec2(span["tangent_xz"])
					var inw_v: Vector2 = _parse_vec2(span["inward_lot_normal_xz"])
					var entry_xz: Vector2 = bstart + tan_v * a_mid
					var br_id: String = ""
					if not bridge_pool.is_empty() and posmod(span_hash + slot_idx, 2) == 0:
						var br_cand: Dictionary = bridge_pool[posmod(span_hash + slot_idx, bridge_pool.size())] as Dictionary
						var br_built: Dictionary = _try_place_alley_bridge(span, br_cand, a_start, a_end, norm_streets, global_seq + 1)
						if not br_built.is_empty():
							global_seq += 1
							br_id = str(br_cand["asset_id"])
							placements.append(br_built)
					span_alleys.append({
						"alley_id": "%s_alley_%02d" % [span["span_id"], span_alleys.size()],
						"span_id": span["span_id"],
						"street_id": span["street_id"],
						"s_start_m": a_start,
						"s_end_m": a_end,
						"width_m": alley_w,
						"depth_m": minf(float(pol["secondary_alley_depth_m"]), float(span["available_depth_m"])),
						"entry_center_xz": [entry_xz.x, entry_xz.y],
						"inward_dir_xz": [inw_v.x, inw_v.y],
						"bridge_asset_id": br_id,
						"bridge_clearance_m": 3.4,
					})
					cur_u = a_end
					cont_run = 0.0
					continue

				var is_start_corner: bool = (slot_idx == 0) and (span["corner_start"] != null) and (cur_u <= 0.5) and not corner_pool.is_empty()
				var use_conn_only: bool = rem < min_main_w - 0.0001
				var candidates: Array[Dictionary] = []
				if is_start_corner:
					for a: Dictionary in corner_pool:
						candidates.append({"asset": a, "role": "corner_turn_building"})
					for a: Dictionary in main_pool:
						candidates.append({"asset": a, "role": "primary_streetwall_building"})
				elif use_conn_only:
					for a: Dictionary in conn_pool:
						candidates.append({"asset": a, "role": "modular_connector_bay"})
				else:
					for a: Dictionary in main_pool:
						candidates.append({"asset": a, "role": "primary_streetwall_building"})
					for a: Dictionary in conn_pool:
						candidates.append({"asset": a, "role": "modular_connector_bay"})

				var scored: Array[Dictionary] = []
				for ci: int in range(candidates.size()):
					var item: Dictionary = candidates[ci]
					var cand: Dictionary = item["asset"] as Dictionary
					var role_s: String = str(item["role"])
					var fw: float = float(cand["frontage_width_m"])
					if fw > rem + 0.05 or float(cand["depth_m"]) > float(span["available_depth_m"]) + 0.05:
						continue
					var consec: int = _count_trailing_same(recent_archs, str(cand["facade_archetype"]))
					if consec >= MAX_CONSECUTIVE_IDENTICAL:
						continue
					var leftover: float = maxf(0.0, rem - fw)
					var sc_val: float = 0.0
					if role_s == "corner_turn_building":
						sc_val += 18.0
					elif role_s == "primary_streetwall_building":
						sc_val += 12.0
					else:
						sc_val += 11.0 if rem < min_main_w + 4.5 else 3.5

					if leftover <= 0.35:
						sc_val += 10.0
					elif leftover <= 3.6:
						sc_val += 5.5
					elif leftover >= min_conn_w and leftover <= 4.9:
						sc_val += 7.0
					elif leftover >= min_main_w:
						sc_val += 6.5
					elif leftover >= min_conn_w:
						sc_val += 5.5
					else:
						sc_val -= 8.0

					sc_val += 5.0 if consec == 0 else -3.0
					if last_eave != null:
						var frac: float = clampf((cur_u + 0.5 * fw) / maxf(span_len, 0.0001), 0.0, 1.0)
						var est_fy: float = lerpf(float(span["floor_y_start_m"]), float(span["floor_y_end_m"]), frac)
						var de: float = absf((est_fy + float(cand["eave_height_m"])) - float(last_eave))
						if de >= float(pol["preferred_eave_step_m"]):
							sc_val += 4.5 + minf(de, 3.5) * 0.6
						elif de < 0.25:
							sc_val -= 2.5

					var jh: int = posmod(_hash_str("%d|%s|%d_%d" % [span_hash, str(cand["asset_id"]), sub_i, slot_idx]), 1000)
					sc_val += float(jh) * 0.0025
					scored.append({"score": sc_val, "ci": ci, "asset": cand, "role": role_s})

				scored.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
					if not is_equal_approx(float(a["score"]), float(b["score"])):
						return float(a["score"]) > float(b["score"])
					var ida: String = str((a["asset"] as Dictionary)["asset_id"])
					var idb: String = str((b["asset"] as Dictionary)["asset_id"])
					if ida != idb:
						return ida < idb
					return int(a["ci"]) < int(b["ci"])
				)

				var placed_ok: bool = false
				for row: Dictionary in scored:
					var cand: Dictionary = row["asset"] as Dictionary
					var role_s: String = str(row["role"])
					var sec_n: Variant = (span["corner_start"] as Dictionary).get("secondary_normal_xz", null) if (role_s == "corner_turn_building" and span["corner_start"] != null) else null
					var built: Dictionary = _try_place_building(span, cand, cur_u, 0.0, role_s, sec_n, 0, placed_obbs, placed_doorways, norm_streets, global_seq + 1)
					if not built.is_empty():
						global_seq += 1
						var pl: Dictionary = built["placement"] as Dictionary
						var b_obb: Dictionary = built["obb"] as Dictionary
						recent_archs.append(str(pl["facade_archetype"]))
						last_eave = float(pl["eave_y_m"])
						cur_u += float(cand["frontage_width_m"])
						cont_run += float(cand["frontage_width_m"])
						slot_idx += 1
						placed_obbs.append(b_obb)
						obb_by_pid[str(pl["placement_id"])] = b_obb
						primary_placed_records.append({"placement": pl, "obb": b_obb})
						for nd: Dictionary in (built["new_doors"] as Array):
							placed_doorways.append(nd)
						placements.append(pl)
						primary_placed_count += 1
						placed_ok = true
						break

				if not placed_ok:
					cur_u += 1.0
					cont_run = 0.0

		deferred_rear.append({
			"span_idx": sp_idx,
			"span_hash": span_hash,
			"span_alleys": span_alleys.duplicate(true),
			"had_primary": primary_placed_count > 0,
		})
		for al: Dictionary in span_alleys:
			planned_alleys.append(al)

	# Pass 1B: Close any remaining unplanned gap > 4.0m with real modular streetwall connectors
	for sp_idx: int in span_order:
		var span: Dictionary = spans[sp_idx] as Dictionary
		var tier_s: String = classify_tier(str(span["archetype"]), bool(span["is_commercial_main_street"]))
		if tier_s == "rural_outskirts":
			continue
		var pol: Dictionary = policy_for(str(span["archetype"]))
		var pool_key_1b: String = "%s|%.2f" % [str(span["archetype"]), float(span["available_depth_m"])]
		var pools: Dictionary = span_pools_cache.get(pool_key_1b, {}) as Dictionary
		if pools.is_empty():
			pools = _build_span_pools(assets, pol, float(span["available_depth_m"]), sorted_asset_keys)
			span_pools_cache[pool_key_1b] = pools
		var conn_pool: Array = pools["conn"] as Array
		if conn_pool.is_empty():
			continue
		var occ: Array[Dictionary] = []
		var sp1b_0: Vector2 = _parse_vec2(span["build_line_start_xz"])
		var sp1b_1: Vector2 = _parse_vec2(span["build_line_end_xz"])
		var sp1b_min_x: float = minf(sp1b_0.x, sp1b_1.x) - 22.0
		var sp1b_max_x: float = maxf(sp1b_0.x, sp1b_1.x) + 22.0
		var sp1b_min_z: float = minf(sp1b_0.y, sp1b_1.y) - 22.0
		var sp1b_max_z: float = maxf(sp1b_0.y, sp1b_1.y) + 22.0
		for rec_p: Dictionary in primary_placed_records:
			var obb: Dictionary = rec_p["obb"] as Dictionary
			if float(obb["max_x"]) < sp1b_min_x or float(obb["min_x"]) > sp1b_max_x or float(obb["max_z"]) < sp1b_min_z or float(obb["min_z"]) > sp1b_max_z:
				continue
			var proj: Dictionary = _project_obb_onto_span(obb, span, 2.75)
			if not proj.is_empty():
				var p: Dictionary = rec_p["placement"] as Dictionary
				occ.append({"a": float(proj["a"]), "b": float(proj["b"]), "arch": str(p["facade_archetype"])})
		for al: Dictionary in planned_alleys:
			if str(al["span_id"]) == str(span["span_id"]):
				occ.append({"a": float(al["s_start_m"]), "b": float(al["s_end_m"]), "arch": ""})
		occ.sort_custom(func(x: Dictionary, y: Dictionary) -> bool:
			return float(x["a"]) < float(y["a"]) if not is_equal_approx(float(x["a"]), float(y["a"])) else float(x["b"]) < float(y["b"])
		)
		var span_len: float = float(span["length_m"])
		var gaps: Array[Dictionary] = []
		var gcur: float = 0.0
		var prev_a: String = ""
		for o: Dictionary in occ:
			var ca: float = clampf(float(o["a"]), 0.0, span_len)
			var cb: float = clampf(float(o["b"]), 0.0, span_len)
			if ca > gcur + 4.0:
				gaps.append({"s0": gcur, "s1": ca, "arch": prev_a})
			if cb > gcur:
				gcur = cb
				if not str(o["arch"]).is_empty():
					prev_a = str(o["arch"])
		if span_len > gcur + 4.0:
			gaps.append({"s0": gcur, "s1": span_len, "arch": prev_a})
		for gi: int in range(gaps.size()):
			var gp: Dictionary = gaps[gi]
			var gu: float = float(gp["s0"])
			var gend: float = float(gp["s1"])
			var recent: Array[String] = []
			if not str(gp["arch"]).is_empty():
				recent.append(str(gp["arch"]))
			var gg: int = 0
			while gend - gu >= 3.85 and gg < 16:
				gg += 1
				var rem: float = gend - gu
				var ok_c: bool = false
				for k: int in range(conn_pool.size()):
					var cand: Dictionary = conn_pool[(gi + gg + k) % conn_pool.size()] as Dictionary
					var fw: float = float(cand["frontage_width_m"])
					if fw > rem + 0.05:
						continue
					if _count_trailing_same(recent, str(cand["facade_archetype"])) >= MAX_CONSECUTIVE_IDENTICAL:
						continue
					var built: Dictionary = _try_place_building(span, cand, gu, 0.0, "modular_connector_bay", null, 0, placed_obbs, placed_doorways, norm_streets, global_seq + 1)
					if not built.is_empty():
						global_seq += 1
						var pl: Dictionary = built["placement"] as Dictionary
						var b_obb: Dictionary = built["obb"] as Dictionary
						recent.append(str(pl["facade_archetype"]))
						gu += fw
						placed_obbs.append(b_obb)
						obb_by_pid[str(pl["placement_id"])] = b_obb
						primary_placed_records.append({"placement": pl, "obb": b_obb})
						for nd: Dictionary in (built["new_doors"] as Array):
							placed_doorways.append(nd)
						placements.append(pl)
						ok_c = true
						break
				if not ok_c:
					gu += 0.5

	# Pass 2: Secondary alley depth & rear courtyard wings after ALL primary streetwalls are placed
	if enable_alley_depth:
		for rear: Dictionary in deferred_rear:
			var span: Dictionary = spans[int(rear["span_idx"])] as Dictionary
			if float(span["available_depth_m"]) < 18.0:
				continue
			var pol: Dictionary = policy_for(str(span["archetype"]))
			var pool_key_2: String = "%s|%.2f" % [str(span["archetype"]), float(span["available_depth_m"])]
			var pools: Dictionary = span_pools_cache.get(pool_key_2, {}) as Dictionary
			if pools.is_empty():
				pools = _build_span_pools(assets, pol, float(span["available_depth_m"]), sorted_asset_keys)
				span_pools_cache[pool_key_2] = pools
			var alley_pool: Array = pools["alley"] as Array
			if alley_pool.is_empty():
				continue
			var span_len: float = float(span["length_m"])
			var rear_slots: Array[Dictionary] = []
			for al: Dictionary in (rear["span_alleys"] as Array):
				rear_slots.append({"u": maxf(0.5, float(al["s_start_m"]) - 5.5), "role": "secondary_alley_building"})
				rear_slots.append({"u": minf(maxf(0.5, span_len - 9.0), float(al["s_end_m"]) + 0.5), "role": "secondary_alley_building"})
			if rear_slots.is_empty() and span_len >= 24.0 and bool(rear["had_primary"]):
				var ru: float = 3.0
				while ru + 9.0 <= span_len - 2.0:
					rear_slots.append({"u": ru, "role": "rear_courtyard_wing"})
					ru += 16.0
			var r_hash: int = int(rear["span_hash"])
			for ri: int in range(rear_slots.size()):
				var rs: Dictionary = rear_slots[ri]
				var a_shift: int = posmod(r_hash + ri * 5, alley_pool.size())
				for k: int in range(alley_pool.size()):
					var cand: Dictionary = alley_pool[(a_shift + k) % alley_pool.size()] as Dictionary
					var inw_off: float = clampf(float(span["available_depth_m"]) - float(cand["depth_m"]) - 0.5, 11.0, 15.0)
					if inw_off + float(cand["depth_m"]) > float(span["available_depth_m"]) + 0.25:
						continue
					var built: Dictionary = _try_place_building(span, cand, float(rs["u"]), inw_off, str(rs["role"]), null, 1, placed_obbs, placed_doorways, norm_streets, global_seq + 1)
					if not built.is_empty():
						global_seq += 1
						var b_obb: Dictionary = built["obb"] as Dictionary
						var b_pl: Dictionary = built["placement"] as Dictionary
						placed_obbs.append(b_obb)
						obb_by_pid[str(b_pl["placement_id"])] = b_obb
						for nd: Dictionary in (built["new_doors"] as Array):
							placed_doorways.append(nd)
						placements.append(b_pl)
						break

	placements.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["placement_id"]) < str(b["placement_id"])
	)
	planned_alleys.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		return str(a["alley_id"]) < str(b["alley_id"])
	)

	var t_fr_pack: int = Time.get_ticks_usec()
	var metrics: Dictionary = _compute_metrics(spans, placements, planned_alleys, norm_streets, ext_doorways, assets, obb_by_pid)
	var t_fr_met: int = Time.get_ticks_usec()
	if prof_fr:
		print("BOOT_2H_FRONTAGE_SOLVE_SUB catalog=%.1fms extract=%.1fms pack=%.1fms metrics=%.1fms spans=%d placements=%d" % [
			float(t_fr_cat - t_fr_0) / 1000.0,
			float(t_fr_ext - t_fr_cat) / 1000.0,
			float(t_fr_pack - t_fr_ext) / 1000.0,
			float(t_fr_met - t_fr_pack) / 1000.0,
			spans.size(),
			placements.size(),
		])
	var digest_payload: Array[Dictionary] = []
	for p: Dictionary in placements:
		digest_payload.append({
			"id": p["placement_id"],
			"asset": p["asset_id"],
			"center": [snappedf(float((p["center_xz"] as Array)[0]), 0.001), snappedf(float((p["center_xz"] as Array)[1]), 0.001)],
			"floor_y": snappedf(float(p["floor_y_m"]), 0.001),
			"eave_y": snappedf(float(p["eave_y_m"]), 0.001),
			"yaw": snappedf(float(p["yaw_deg"]), 0.001),
			"scale": snappedf(float(p["uniform_scale"]), 0.0001),
		})
	var digest_hex: String = VisualBudgetScript.sha256_canonical_json({
		"schema": SCHEMA_VERSION,
		"seed": world_seed,
		"region_id": region_id,
		"placements": digest_payload,
	})

	var extraction_clean: Dictionary = extraction.duplicate(true)
	extraction_clean.erase("normalized_streets")
	_last_solution = {
		"ok": bool(metrics["all_hard_gates_passed"]),
		"schema": SCHEMA_VERSION,
		"world_seed": world_seed,
		"region_id": region_id,
		"extraction": extraction_clean,
		"placements": placements,
		"planned_alleys": planned_alleys,
		"metrics": metrics,
		"digest_hex": digest_hex,
	}
	return _last_solution.duplicate(true)


# ============================================================================
# 4. Godot Scene Mounting (Articulated MultiMesh, 0 Orphans, 0 RID Leaks)
# ============================================================================

func mount_streetwalls(
	parent_node: Node3D,
	solution: Dictionary,
	hydrator: Object = null,
	options: Dictionary = {}
) -> Dictionary:
	if parent_node == null or not is_instance_valid(parent_node):
		return {"ok": false, "error": "invalid_parent_node"}
	var placements: Array = solution.get("placements", []) as Array if (solution.get("placements", null) is Array) else []
	if placements.is_empty():
		return {"ok": false, "error": "empty_placements"}

	var host_name: String = str(options.get("node_name", "StreetwallFrontagesV5"))
	var existing: Node = parent_node.get_node_or_null(host_name)
	if existing != null:
		unmount_streetwalls(existing)

	var host := Node3D.new()
	host.name = host_name
	host.set_meta("v5_frontage_schema", SCHEMA_VERSION)
	host.set_meta("v5_frontage_digest", str(solution.get("digest_hex", "")))
	host.set_meta("relief_category", "building")
	if options.has("site_revision"):
		host.set_meta("site_revision", int(options["site_revision"]))
	parent_node.add_child(host)

	var grp_primary := Node3D.new()
	grp_primary.name = "PrimaryStreetwalls"
	var grp_corners := Node3D.new()
	grp_corners.name = "CornerBuildings"
	var grp_connectors := Node3D.new()
	grp_connectors.name = "StreetwallConnectors"
	var grp_alley := Node3D.new()
	grp_alley.name = "AlleyDepthBuildings"
	var grp_anchors := Node3D.new()
	grp_anchors.name = "FrontageAnchors"
	for g: Node3D in [grp_primary, grp_corners, grp_connectors, grp_alley, grp_anchors]:
		g.set_meta("relief_category", "building")
		host.add_child(g)

	# Group placements by (role_bucket, asset_id) for deduplicated MultiMesh batching
	var groups: Dictionary = {}
	var seen_pids: Dictionary = {}
	var dup_pids: int = 0
	for p_v: Variant in placements:
		if not (p_v is Dictionary):
			continue
		var p: Dictionary = p_v as Dictionary
		var pid: String = str(p.get("placement_id", ""))
		if seen_pids.has(pid):
			dup_pids += 1
			continue
		seen_pids[pid] = true

		var role_s: String = str(p.get("role", "primary_streetwall_building"))
		var bucket: String = "primary"
		if role_s == "corner_turn_building":
			bucket = "corner"
		elif role_s in ["modular_connector_bay", "alley_bridge_arch"]:
			bucket = "connector"
		elif role_s in ["secondary_alley_building", "rear_courtyard_wing"]:
			bucket = "alley"

		var aid: String = str(p.get("asset_id", ""))
		var gkey: String = "%s|%s" % [bucket, aid]
		if not groups.has(gkey):
			groups[gkey] = {"bucket": bucket, "asset_id": aid, "items": []}
		(groups[gkey]["items"] as Array).append(p)

		# Emit lightweight metadata anchor for V5-08/09/13/14 and snapshot exporter parity
		var anchor := Node3D.new()
		anchor.name = _sanitize_name("V5Sw_%s" % pid)
		var xf: Transform3D = _placement_transform(p)
		anchor.transform = xf
		anchor.set_meta("anchor_id", "v5_frontage:%s" % pid)
		anchor.set_meta("placement_id", pid)
		anchor.set_meta("entry_id", aid)
		anchor.set_meta("facade_archetype", str(p.get("facade_archetype", aid)))
		anchor.set_meta("role", role_s)
		anchor.set_meta("district_id", str(p.get("district_id", "")))
		anchor.set_meta("street_id", str(p.get("street_id", "")))
		anchor.set_meta("span_id", str(p.get("span_id", "")))
		anchor.set_meta("uniform_scale", float(p.get("uniform_scale", 1.0)))
		anchor.set_meta("scale_policy", "uniform")
		anchor.set_meta("glb_path", str(p.get("glb_path", "res://assets/catalog/%s.glb" % aid)))
		anchor.set_meta("entrance_world_xyz", p.get("entrance_world_xyz", []))
		anchor.set_meta("foundation_footprint_xz", p.get("foundation_footprint_xz", []))
		anchor.set_meta("wall_surface_bindings", p.get("wall_surface_bindings", []))
		anchor.set_meta("fixture_sockets_world", p.get("fixture_sockets_world", []))
		anchor.set_meta("awning_clearance_m", float(p.get("awning_clearance_m", 2.4)))
		anchor.set_meta("used_sidecar", bool(p.get("used_sidecar", false)))
		anchor.set_meta("facade_coverage", p.get("facade_coverage", {}))
		grp_anchors.add_child(anchor)

	var sorted_gkeys: Array = groups.keys()
	sorted_gkeys.sort()
	var batch_count: int = 0
	var total_tris: int = 0
	var hydrated_catalog_batches: int = 0
	var articulated_proxy_batches: int = 0

	for gk_v: Variant in sorted_gkeys:
		var grec: Dictionary = groups[str(gk_v)] as Dictionary
		var bucket: String = str(grec["bucket"])
		var aid: String = str(grec["asset_id"])
		var items: Array = grec["items"] as Array
		if items.is_empty():
			continue
		var sample_p: Dictionary = items[0] as Dictionary
		var mesh_info: Dictionary = _get_or_build_articulated_mesh(aid, sample_p, hydrator)
		var mesh: Mesh = mesh_info["mesh"] as Mesh
		if mesh == null:
			continue
		if str(mesh_info["source"]) == "catalog":
			hydrated_catalog_batches += 1
		else:
			articulated_proxy_batches += 1

		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = mesh
		mm.instance_count = items.size()

		var packed12 := PackedFloat32Array()
		packed12.resize(items.size() * 12)
		var pids: Array[String] = []
		for ii: int in range(items.size()):
			var p: Dictionary = items[ii] as Dictionary
			var xf: Transform3D = _placement_transform(p)
			mm.set_instance_transform(ii, xf)
			pids.append(str(p.get("placement_id", "")))
			var b: int = ii * 12
			packed12[b + 0] = xf.basis.x.x
			packed12[b + 1] = xf.basis.x.y
			packed12[b + 2] = xf.basis.x.z
			packed12[b + 3] = xf.basis.y.x
			packed12[b + 4] = xf.basis.y.y
			packed12[b + 5] = xf.basis.y.z
			packed12[b + 6] = xf.basis.z.x
			packed12[b + 7] = xf.basis.z.y
			packed12[b + 8] = xf.basis.z.z
			packed12[b + 9] = xf.origin.x
			packed12[b + 10] = xf.origin.y
			packed12[b + 11] = xf.origin.z

		var mmi := MultiMeshInstance3D.new()
		mmi.name = _sanitize_name("V5MM_%s_%s" % [bucket, aid])
		mmi.multimesh = mm
		mmi.set_meta("entry_id", aid)
		mmi.set_meta("role_bucket", bucket)
		mmi.set_meta("hydrated_from", str(mesh_info["source"]))
		mmi.set_meta("glb_path", str(sample_p.get("glb_path", "res://assets/catalog/%s.glb" % aid)))
		mmi.set_meta("instance_count", items.size())
		mmi.set_meta("instance_placement_ids", pids)
		mmi.set_meta("instance_transforms_12", packed12)
		mmi.set_meta("scale_policy", "uniform")
		mmi.set_meta("relief_category", "building")

		var target_grp: Node3D = grp_primary
		if bucket == "corner":
			target_grp = grp_corners
		elif bucket == "connector":
			target_grp = grp_connectors
		elif bucket == "alley":
			target_grp = grp_alley
		target_grp.add_child(mmi)
		batch_count += 1
		total_tris += int(mesh_info["triangles"]) * items.size()

	var prof_frm: bool = OS.get_environment("SEED_BOOT_PROFILE") == "1"
	var t_frm_0: int = Time.get_ticks_usec()
	var audit: Dictionary = audit_mounted_streetwalls(host, solution)
	if prof_frm:
		print("BOOT_2H_FRONTAGE_MOUNT_SUB batches=%d catalog=%d proxy=%d audit=%.1fms" % [
			batch_count, hydrated_catalog_batches, articulated_proxy_batches,
			float(Time.get_ticks_usec() - t_frm_0) / 1000.0
		])
	host.set_meta("v5_frontage_audit", audit)

	_last_mount_report = {
		"ok": bool(audit.get("ok", false)) and dup_pids == 0,
		"schema": SCHEMA_VERSION,
		"host_node": host,
		"host_name": host_name,
		"digest_hex": str(solution.get("digest_hex", "")),
		"placement_count": seen_pids.size(),
		"duplicate_placement_count": dup_pids,
		"multimesh_batch_count": batch_count,
		"hydrated_catalog_batches": hydrated_catalog_batches,
		"articulated_proxy_batches": articulated_proxy_batches,
		"total_triangles": total_tris,
		"metrics": (solution.get("metrics", {}) as Dictionary).duplicate(true),
		"audit": audit,
	}
	return _last_mount_report


func unmount_streetwalls(host_node: Node) -> void:
	if host_node != null and is_instance_valid(host_node):
		if host_node.get_parent() != null:
			host_node.get_parent().remove_child(host_node)
		host_node.free()
	_mesh_cache.clear()
	_material_cache.clear()
	_vertex_pbr_shader = null
	_last_mount_report.clear()


static func audit_mounted_streetwalls(host_node: Node3D, solution: Dictionary) -> Dictionary:
	if host_node == null or not is_instance_valid(host_node):
		return {"ok": false, "error": "invalid_host_node"}
	var seen_anchors: Dictionary = {}
	var dup_anchors: int = 0
	var non_uniform: int = 0
	var non_finite: int = 0
	var max_axis_ratio: float = 1.0
	var mmi_batches: int = 0
	var mmi_instances: int = 0

	var stack: Array[Node] = [host_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MultiMeshInstance3D:
			var mmi: MultiMeshInstance3D = cur as MultiMeshInstance3D
			mmi_batches += 1
			var packed: Variant = mmi.get_meta("instance_transforms_12", PackedFloat32Array())
			var cnt: int = mmi.multimesh.instance_count if mmi.multimesh != null else 0
			mmi_instances += cnt
			if packed is PackedFloat32Array and (packed as PackedFloat32Array).size() == cnt * 12:
				var pf: PackedFloat32Array = packed as PackedFloat32Array
				for i: int in range(cnt):
					var b: int = i * 12
					var bx := Vector3(pf[b + 0], pf[b + 1], pf[b + 2])
					var by := Vector3(pf[b + 3], pf[b + 4], pf[b + 5])
					var bz := Vector3(pf[b + 6], pf[b + 7], pf[b + 8])
					var org := Vector3(pf[b + 9], pf[b + 10], pf[b + 11])
					if not org.is_finite():
						non_finite += 1
					var ratio: float = _basis_anisotropy(Basis(bx, by, bz))
					max_axis_ratio = maxf(max_axis_ratio, ratio)
					if ratio > MAX_UNIFORM_SCALE_ANISOTROPY:
						non_uniform += 1
		elif cur is Node3D and cur.has_meta("anchor_id"):
			var aid: String = str(cur.get_meta("anchor_id", ""))
			if seen_anchors.has(aid):
				dup_anchors += 1
			seen_anchors[aid] = true
			var n3: Node3D = cur as Node3D
			if not n3.position.is_finite():
				non_finite += 1
			var ar: float = _basis_anisotropy(n3.transform.basis)
			max_axis_ratio = maxf(max_axis_ratio, ar)
			if ar > MAX_UNIFORM_SCALE_ANISOTROPY:
				non_uniform += 1
		for ch: Node in cur.get_children():
			stack.append(ch)

	var sol_metrics: Dictionary = solution.get("metrics", {}) as Dictionary
	var expected_n: int = (solution.get("placements", []) as Array).size()
	var ok_flag: bool = (
		bool(sol_metrics.get("all_hard_gates_passed", false))
		and dup_anchors == 0
		and non_uniform == 0
		and non_finite == 0
		and seen_anchors.size() == expected_n
		and mmi_instances == expected_n
	)
	return {
		"ok": ok_flag,
		"anchor_count": seen_anchors.size(),
		"expected_placements": expected_n,
		"mmi_batch_count": mmi_batches,
		"mmi_instance_count": mmi_instances,
		"duplicate_anchor_count": dup_anchors,
		"non_uniform_scale_count": non_uniform,
		"non_finite_count": non_finite,
		"max_axis_ratio": snappedf(max_axis_ratio, 0.0001),
		"hard_gates_passed": bool(sol_metrics.get("all_hard_gates_passed", false)),
	}


# ============================================================================
# 5. Articulated Multi-Part Architectural Mesh Builder (NEVER Flat Box Slabs!)
# ============================================================================

func _get_or_build_articulated_mesh(aid: String, sample_p: Dictionary, hydrator: Object) -> Dictionary:
	var cache_key: String = "%s|%s" % [aid, str(sample_p.get("role", ""))]
	if _mesh_cache.has(cache_key):
		return _mesh_cache[cache_key] as Dictionary

	# Try real baked GLB via hydrator if present on disk
	var glb_path: String = str(sample_p.get("glb_path", ""))
	if hydrator != null and not glb_path.is_empty() and FileAccess.file_exists(glb_path) and hydrator.has_method("load_first_mesh"):
		var loaded_m: Variant = hydrator.call("load_first_mesh", glb_path)
		if loaded_m is Mesh and (loaded_m as Mesh).get_surface_count() > 0:
			var rec_cat: Dictionary = {"mesh": loaded_m, "source": "catalog", "triangles": _count_mesh_tris(loaded_m as Mesh)}
			_mesh_cache[cache_key] = rec_cat
			return rec_cat

	# Construct multi-part articulated medieval architectural ArrayMesh using native SurfaceTool:
	# plinth base + recessed ground arcade/shopfront + upper massing with eave cornice +
	# pitched gable/hipped roof (4-sided articulated massing with real side & rear depth!).
	var fw: float = float(sample_p.get("frontage_width_m", 10.0))
	var dd: float = float(sample_p.get("depth_m", 8.5))
	var floor_y: float = float(sample_p.get("floor_y_m", 0.0))
	var eave_h: float = maxf(2.4, float(sample_p.get("eave_y_m", floor_y + 7.5)) - floor_y)
	var ridge_h: float = maxf(eave_h + 1.2, float(sample_p.get("ridge_y_m", floor_y + 10.5)) - floor_y)
	var pol: Dictionary = policy_for(str(sample_p.get("archetype", "market")))
	var wall_col: Color = pol["wall_color"] as Color
	var roof_col: Color = pol["roof_color"] as Color
	var plinth_col: Color = wall_col.darkened(0.28)
	var trim_col: Color = wall_col.darkened(0.42)
	var role_s: String = str(sample_p.get("role", "primary_streetwall_building"))

	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	# 1. Stepped stone foundation plinth (all 4 facades + top bevel)
	var plinth_h: float = minf(0.95, eave_h * 0.16)
	_append_box_to_st(st, Vector3(0.0, 0.5 * plinth_h, 0.0), Vector3(fw, plinth_h, dd), plinth_col)

	# 2. Ground floor recessed shopfront / arcade core + flanking corner piers (articulates depth!)
	var gf_h: float = minf(3.2, maxf(1.8, eave_h - plinth_h))
	var recess_d: float = minf(0.45, dd * 0.15)
	_append_box_to_st(st, Vector3(0.0, plinth_h + 0.5 * gf_h, -0.5 * recess_d), Vector3(fw - 0.35, gf_h, maxf(0.6, dd - recess_d)), wall_col.darkened(0.08))
	var pier_w: float = minf(0.65, fw * 0.14)
	_append_box_to_st(st, Vector3(-0.5 * fw + 0.5 * pier_w, plinth_h + 0.5 * gf_h, 0.5 * dd - 0.5 * pier_w), Vector3(pier_w, gf_h, pier_w), plinth_col.lightened(0.1))
	_append_box_to_st(st, Vector3(0.5 * fw - 0.5 * pier_w, plinth_h + 0.5 * gf_h, 0.5 * dd - 0.5 * pier_w), Vector3(pier_w, gf_h, pier_w), plinth_col.lightened(0.1))

	# 3. Upper storeys + projecting eave cornice band (full 4-sided front/side/rear massing)
	var upper_base: float = plinth_h + gf_h
	var upper_h: float = maxf(0.0, eave_h - upper_base)
	if upper_h > 0.35:
		_append_box_to_st(st, Vector3(0.0, upper_base + 0.5 * upper_h, 0.0), Vector3(fw, upper_h, dd), wall_col)
		# String course / timber belt moulding between ground and upper facade
		_append_box_to_st(st, Vector3(0.0, upper_base + 0.12, 0.0), Vector3(fw + 0.16, 0.24, dd + 0.16), trim_col)
	# Projecting eave cornice
	_append_box_to_st(st, Vector3(0.0, eave_h - 0.14, 0.0), Vector3(fw + 0.32, 0.28, dd + 0.32), trim_col)

	# 4. Pitched medieval roof silhouette (hipped for corner turns, contoured gable for rowhouses)
	var is_hipped: bool = (role_s == "corner_turn_building")
	_append_pitched_roof_to_st(st, fw + 0.40, dd + 0.40, eave_h, ridge_h, roof_col, is_hipped)

	st.generate_normals()
	var arr_mesh: ArrayMesh = st.commit()
	var mat: ShaderMaterial = _get_shared_vertex_material()
	if arr_mesh.get_surface_count() > 0:
		arr_mesh.surface_set_material(0, mat)

	var rec_px: Dictionary = {
		"mesh": arr_mesh,
		"source": "articulated_v5_massing",
		"triangles": _count_mesh_tris(arr_mesh),
	}
	_mesh_cache[cache_key] = rec_px
	return rec_px


func _get_shared_vertex_material() -> ShaderMaterial:
	if _material_cache.has("v5_vertex_pbr"):
		return _material_cache["v5_vertex_pbr"] as ShaderMaterial
	if _vertex_pbr_shader == null:
		var sh := Shader.new()
		sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
uniform float roughness_val : hint_range(0.04, 1.0) = 0.86;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.02;
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
}
"""
		_vertex_pbr_shader = sh
	var mat := ShaderMaterial.new()
	mat.shader = _vertex_pbr_shader
	mat.set_shader_parameter("roughness_val", 0.86)
	mat.set_shader_parameter("metallic_val", 0.02)
	_material_cache["v5_vertex_pbr"] = mat
	return mat


static func _append_box_to_st(st: SurfaceTool, center: Vector3, size: Vector3, col: Color) -> void:
	var hx: float = 0.5 * size.x
	var hy: float = 0.5 * size.y
	var hz: float = 0.5 * size.z
	var p000 := center + Vector3(-hx, -hy, -hz)
	var p100 := center + Vector3(hx, -hy, -hz)
	var p110 := center + Vector3(hx, hy, -hz)
	var p010 := center + Vector3(-hx, hy, -hz)
	var p001 := center + Vector3(-hx, -hy, hz)
	var p101 := center + Vector3(hx, -hy, hz)
	var p111 := center + Vector3(hx, hy, hz)
	var p011 := center + Vector3(-hx, hy, hz)
	# +Z front, -Z rear, +X right, -X left, +Y top, -Y bottom
	_st_quad(st, p001, p101, p111, p011, col)
	_st_quad(st, p100, p000, p010, p110, col.darkened(0.06))
	_st_quad(st, p101, p100, p110, p111, col.darkened(0.04))
	_st_quad(st, p000, p001, p011, p010, col.darkened(0.04))
	_st_quad(st, p011, p111, p110, p010, col.lightened(0.05))
	_st_quad(st, p000, p100, p101, p001, col.darkened(0.18))


static func _append_pitched_roof_to_st(
	st: SurfaceTool,
	w: float,
	d: float,
	eave_y: float,
	ridge_y: float,
	col: Color,
	hipped: bool
) -> void:
	var hx: float = 0.5 * w
	var hz: float = 0.5 * d
	var ridge_hx: float = maxf(0.15, hx - hz * 0.45) if hipped else hx
	var fl := Vector3(-hx, eave_y, hz)
	var fr := Vector3(hx, eave_y, hz)
	var br := Vector3(hx, eave_y, -hz)
	var bl := Vector3(-hx, eave_y, -hz)
	var rl := Vector3(-ridge_hx, ridge_y, 0.0)
	var rr := Vector3(ridge_hx, ridge_y, 0.0)
	# Front slope, rear slope, left/right gable or hip triangles
	_st_quad(st, fl, fr, rr, rl, col)
	_st_quad(st, br, bl, rl, rr, col.darkened(0.07))
	_st_tri(st, bl, fl, rl, col.darkened(0.12))
	_st_tri(st, fr, br, rr, col.darkened(0.12))


static func _st_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color) -> void:
	_st_tri(st, a, b, c, col)
	_st_tri(st, a, c, d, col)


static func _st_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color) -> void:
	st.set_color(col)
	st.add_vertex(a)
	st.set_color(col)
	st.add_vertex(b)
	st.set_color(col)
	st.add_vertex(c)


static func _count_mesh_tris(mesh: Mesh) -> int:
	if mesh == null:
		return 0
	var total: int = 0
	for s: int in range(mesh.get_surface_count()):
		if mesh.surface_get_primitive_type(s) != Mesh.PRIMITIVE_TRIANGLES:
			continue
		var il: int = mesh.surface_get_array_index_len(s)
		total += (il / 3) if il >= 3 else (mesh.surface_get_array_len(s) / 3)
	return total


# ============================================================================
# 6. Internal Geometry, Collision, Packing & Metrics Helpers
# ============================================================================

static func _build_span_pools(assets: Dictionary, pol: Dictionary, avail_depth_m: float, pre_sorted_keys: Array = []) -> Dictionary:
	var corner: Array[Dictionary] = []
	var main: Array[Dictionary] = []
	var conn: Array[Dictionary] = []
	var bridge: Array[Dictionary] = []
	var alley: Array[Dictionary] = []
	var seen_c: Dictionary = {}
	var seen_m: Dictionary = {}
	var seen_k: Dictionary = {}
	var seen_b: Dictionary = {}

	for aid_v: Variant in (pol["preferred_corner"] as Array):
		var aid: String = str(aid_v)
		if assets.has(aid) and not seen_c.has(aid):
			var a: Dictionary = assets[aid] as Dictionary
			if not bool(a["is_connector_kit"]) and float(a["depth_m"]) <= avail_depth_m + 0.05:
				corner.append(a)
				seen_c[aid] = true
	for aid_v: Variant in (pol["preferred_main"] as Array):
		var aid: String = str(aid_v)
		if assets.has(aid) and not seen_m.has(aid):
			var a: Dictionary = assets[aid] as Dictionary
			if not bool(a["is_connector_kit"]) and float(a["depth_m"]) <= avail_depth_m + 0.05:
				main.append(a)
				seen_m[aid] = true
	for aid_v: Variant in (pol["preferred_connectors"] as Array):
		var aid: String = str(aid_v)
		if assets.has(aid) and not seen_k.has(aid):
			var a: Dictionary = assets[aid] as Dictionary
			if not bool(a["is_alley_bridge"]) and float(a["depth_m"]) <= avail_depth_m + 0.05:
				conn.append(a)
				seen_k[aid] = true
	for aid_v: Variant in (pol["preferred_bridges"] as Array):
		var aid: String = str(aid_v)
		if assets.has(aid) and not seen_b.has(aid):
			bridge.append(assets[aid] as Dictionary)
			seen_b[aid] = true

	var keys: Array = pre_sorted_keys
	if keys.is_empty():
		keys = assets.keys()
		keys.sort()
	for kv: Variant in keys:
		var aid: String = str(kv)
		var a: Dictionary = assets[aid] as Dictionary
		if float(a["depth_m"]) > avail_depth_m + 0.05:
			continue
		if bool(a["is_alley_bridge"]):
			if not seen_b.has(aid):
				bridge.append(a)
				seen_b[aid] = true
		elif bool(a["is_connector_kit"]):
			if not seen_k.has(aid):
				conn.append(a)
				seen_k[aid] = true
		else:
			if not seen_m.has(aid) and main.size() < 24:
				main.append(a)
				seen_m[aid] = true
			if bool(a["is_corner_capable"]) and not seen_c.has(aid) and corner.size() < 12:
				corner.append(a)
				seen_c[aid] = true
			if float(a["depth_m"]) <= 11.5 and float(a["frontage_width_m"]) <= 13.5 and alley.size() < 16:
				alley.append(a)

	if corner.is_empty():
		corner = main.duplicate()
	if alley.is_empty():
		alley = main.duplicate()
	return {"corner": corner, "main": main, "conn": conn, "bridge": bridge, "alley": alley}


static func _try_place_building(
	span: Dictionary,
	cand: Dictionary,
	u_start: float,
	extra_inward_m: float,
	role_s: String,
	secondary_normal_xz: Variant,
	alley_layer: int,
	placed_obbs: Array[Dictionary],
	placed_doorways: Array[Dictionary],
	norm_streets: Array,
	seq_num: int
) -> Dictionary:
	var fw: float = float(cand["frontage_width_m"])
	var dd: float = float(cand["depth_m"])
	var bstart: Vector2 = _parse_vec2(span["build_line_start_xz"])
	var tan_v: Vector2 = _parse_vec2(span["tangent_xz"])
	var inw_v: Vector2 = _parse_vec2(span["inward_lot_normal_xz"])
	var out_v: Vector2 = _parse_vec2(span["street_outward_normal_xz"])

	var center_u: float = u_start + 0.5 * fw
	var center_v: float = extra_inward_m + 0.5 * dd
	var ctr: Vector2 = bstart + tan_v * center_u + inw_v * center_v
	var obb: Dictionary = _make_obb(ctr, tan_v, inw_v, fw, dd)

	var obb_min_x: float = float(obb["min_x"])
	var obb_max_x: float = float(obb["max_x"])
	var obb_min_z: float = float(obb["min_z"])
	var obb_max_z: float = float(obb["max_z"])
	for existing: Dictionary in placed_obbs:
		if float(existing["max_x"]) + OBB_OVERLAP_EPS_M < obb_min_x or float(existing["min_x"]) - OBB_OVERLAP_EPS_M > obb_max_x or float(existing["max_z"]) + OBB_OVERLAP_EPS_M < obb_min_z or float(existing["min_z"]) - OBB_OVERLAP_EPS_M > obb_max_z:
			continue
		if _obb_overlaps(obb, existing, OBB_OVERLAP_EPS_M):
			return {}
	if not _obb_clears_all_streets(obb, norm_streets):
		return {}
	for dw: Dictionary in placed_doorways:
		var dpt: Vector2 = dw["pt"] as Vector2
		var dr: float = float(dw["r"])
		if dpt.x + dr < obb_min_x or dpt.x - dr > obb_max_x or dpt.y + dr < obb_min_z or dpt.y - dr > obb_max_z:
			continue
		if _point_to_obb_dist(dpt, obb) < dr - 0.001:
			return {}

	var frac: float = clampf(center_u / maxf(float(span["length_m"]), 0.0001), 0.0, 1.0)
	var floor_y: float = snappedf(lerpf(float(span["floor_y_start_m"]), float(span["floor_y_end_m"]), frac), 0.125)
	var eave_y: float = floor_y + float(cand["eave_height_m"])
	var ridge_y: float = floor_y + float(cand["total_height_m"])

	var ent_world: Array = []
	var new_doors: Array[Dictionary] = []
	for es_v: Variant in (cand["entrance_sockets"] as Array):
		if not (es_v is Dictionary):
			continue
		var es: Dictionary = es_v as Dictionary
		var lp: Array = es.get("localPositionM", [0.0, 0.0, 0.5 * dd]) as Array
		var wp2: Vector2 = ctr + tan_v * float(lp[0]) + out_v * float(lp[2])
		var wy: float = floor_y + float(lp[1])
		var apron: Vector2 = wp2 + out_v * 0.85
		for existing: Dictionary in placed_obbs:
			if apron.x + 0.75 < float(existing["min_x"]) or apron.x - 0.75 > float(existing["max_x"]) or apron.y + 0.75 < float(existing["min_z"]) or apron.y - 0.75 > float(existing["max_z"]):
				continue
			if _point_to_obb_dist(apron, existing) < 0.75:
				return {}
		ent_world.append([wp2.x, wy, wp2.y])
		new_doors.append({"pt": apron, "r": maxf(float(es.get("clearanceDepthM", DOORWAY_APRON_CLEARANCE_M)), DOORWAY_APRON_CLEARANCE_M) * 0.5})

	var found_world: Array = []
	for fp_v: Variant in (cand["foundation_footprint"] as Array):
		var fp2: Vector2 = _parse_vec2(fp_v)
		var w2: Vector2 = ctr + tan_v * fp2.x + out_v * fp2.y
		found_world.append([w2.x, w2.y])

	var fixtures_world: Array = []
	for fs_v: Variant in (cand["fixture_sockets"] as Array):
		if not (fs_v is Dictionary):
			continue
		var fs: Dictionary = fs_v as Dictionary
		var lp: Array = fs.get("localPositionM", [0.0, 2.5, 0.5 * dd]) as Array
		var ln: Array = fs.get("localNormalXZ", [0.0, 1.0]) as Array
		var wp2: Vector2 = ctr + tan_v * float(lp[0]) + out_v * float(lp[2])
		var wn2: Vector2 = (tan_v * float(ln[0]) + out_v * float(ln[1])).normalized()
		fixtures_world.append({
			"id": str(fs.get("id", "")),
			"role": str(fs.get("role", "wall_lantern")),
			"world_position_xyz": [wp2.x, floor_y + float(lp[1]), wp2.y],
			"world_normal_xz": [wn2.x, wn2.y],
		})

	var yaw_deg: float = fposmod(rad_to_deg(atan2(out_v.x, out_v.y)) - float(cand["local_front_yaw_offset_deg"]), 360.0)
	var placement: Dictionary = {
		"placement_id": "v5_%s_p%04d" % [span["span_id"], seq_num],
		"span_id": span["span_id"],
		"street_id": span["street_id"],
		"district_id": span["district_id"],
		"archetype": span["archetype"],
		"asset_id": cand["asset_id"],
		"facade_archetype": cand["facade_archetype"],
		"glb_path": cand["glb_path"],
		"role": role_s,
		"center_xz": [ctr.x, ctr.y],
		"footprint_xz": obb["corners_arr"],
		"foundation_footprint_xz": found_world,
		"floor_y_m": floor_y,
		"eave_y_m": eave_y,
		"ridge_y_m": ridge_y,
		"storeys": int(cand["storeys"]),
		"storey_heights_m": (cand["storey_heights_m"] as Array).duplicate(),
		"yaw_deg": yaw_deg,
		"uniform_scale": 1.0,
		"catalog_bounds_m": (cand["catalog_bounds_m"] as Array).duplicate(),
		"frontage_width_m": fw,
		"depth_m": dd,
		"s_start_m": u_start,
		"s_end_m": u_start + fw,
		"side": int(span["side"]),
		"street_normal_xz": [out_v.x, out_v.y],
		"secondary_street_normal_xz": secondary_normal_xz,
		"facade_coverage": {
			"front_facade": true,
			"left_side_facade": true,
			"right_side_facade": true,
			"rear_facade": true,
			"roof_silhouette": true,
			"dual_frontage_corner": (role_s == "corner_turn_building") and (secondary_normal_xz != null),
			"alley_depth_layer": alley_layer,
		},
		"entrance_world_xyz": ent_world,
		"wall_surface_bindings": (cand["wall_surface_bindings"] as Array).duplicate(true),
		"fixture_sockets_world": fixtures_world,
		"awning_clearance_m": float(cand["awning_clearance_m"]),
		"used_sidecar": bool(cand["used_sidecar"]),
		"sidecar_fields_consumed": (cand["sidecar_fields_consumed"] as Array).duplicate(),
	}
	return {"placement": placement, "obb": obb, "new_doors": new_doors}


static func _try_place_alley_bridge(
	span: Dictionary,
	br_cand: Dictionary,
	a_start: float,
	a_end: float,
	norm_streets: Array,
	seq_num: int
) -> Dictionary:
	var a_mid: float = 0.5 * (a_start + a_end)
	var bstart: Vector2 = _parse_vec2(span["build_line_start_xz"])
	var tan_v: Vector2 = _parse_vec2(span["tangent_xz"])
	var inw_v: Vector2 = _parse_vec2(span["inward_lot_normal_xz"])
	var out_v: Vector2 = _parse_vec2(span["street_outward_normal_xz"])
	var fw: float = minf(float(br_cand["frontage_width_m"]), (a_end - a_start) + 1.2)
	var dd: float = float(br_cand["depth_m"])
	var ctr: Vector2 = bstart + tan_v * a_mid + inw_v * (0.5 * dd + 0.25)
	var obb: Dictionary = _make_obb(ctr, tan_v, inw_v, fw, dd)
	if not _obb_clears_all_streets(obb, norm_streets):
		return {}
	var frac: float = clampf(a_mid / maxf(float(span["length_m"]), 0.0001), 0.0, 1.0)
	var fy: float = snappedf(lerpf(float(span["floor_y_start_m"]), float(span["floor_y_end_m"]), frac) + 3.4, 0.125)
	var yaw_deg: float = fposmod(rad_to_deg(atan2(out_v.x, out_v.y)), 360.0)
	return {
		"placement_id": "v5_%s_br%04d" % [span["span_id"], seq_num],
		"span_id": span["span_id"],
		"street_id": span["street_id"],
		"district_id": span["district_id"],
		"archetype": span["archetype"],
		"asset_id": br_cand["asset_id"],
		"facade_archetype": br_cand["facade_archetype"],
		"glb_path": br_cand["glb_path"],
		"role": "alley_bridge_arch",
		"center_xz": [ctr.x, ctr.y],
		"footprint_xz": obb["corners_arr"],
		"foundation_footprint_xz": obb["corners_arr"],
		"floor_y_m": fy,
		"eave_y_m": fy + float(br_cand["eave_height_m"]),
		"ridge_y_m": fy + float(br_cand["total_height_m"]),
		"storeys": 1,
		"storey_heights_m": [float(br_cand["eave_height_m"])],
		"yaw_deg": yaw_deg,
		"uniform_scale": 1.0,
		"catalog_bounds_m": (br_cand["catalog_bounds_m"] as Array).duplicate(),
		"frontage_width_m": float(br_cand["frontage_width_m"]),
		"depth_m": dd,
		"s_start_m": a_start,
		"s_end_m": a_end,
		"side": int(span["side"]),
		"street_normal_xz": [out_v.x, out_v.y],
		"secondary_street_normal_xz": null,
		"facade_coverage": {
			"front_facade": true,
			"left_side_facade": true,
			"right_side_facade": true,
			"rear_facade": true,
			"roof_silhouette": true,
			"dual_frontage_corner": false,
			"alley_depth_layer": 0,
		},
		"entrance_world_xyz": [],
		"wall_surface_bindings": [],
		"fixture_sockets_world": [],
		"awning_clearance_m": 3.4,
		"used_sidecar": bool(br_cand["used_sidecar"]),
		"sidecar_fields_consumed": (br_cand["sidecar_fields_consumed"] as Array).duplicate(),
	}


static func _compute_metrics(
	spans: Array,
	placements: Array,
	planned_alleys: Array,
	norm_streets: Array,
	ext_doorways: Array,
	assets: Dictionary,
	obb_by_pid: Dictionary = {}
) -> Dictionary:
	var primary_cnt: int = 0
	var corner_cnt: int = 0
	var conn_cnt: int = 0
	var bridge_cnt: int = 0
	var alley_depth_cnt: int = 0
	var sidecar_cnt: int = 0
	var fallback_cnt: int = 0
	var non_uniform: int = 0
	var flat_slabs: int = 0
	var cw_enc: int = 0
	var sw_enc: int = 0
	var door_obs: int = 0
	var overlaps: int = 0
	var eave_vals: Array[float] = []
	var eave_bins: Dictionary = {}
	var ground_obbs: Array[Dictionary] = []

	for idx: int in range(placements.size()):
		var p: Dictionary = placements[idx] as Dictionary
		var role_s: String = str(p["role"])
		match role_s:
			"corner_turn_building":
				corner_cnt += 1
			"primary_streetwall_building":
				primary_cnt += 1
			"modular_connector_bay":
				conn_cnt += 1
			"alley_bridge_arch":
				bridge_cnt += 1
			_:
				alley_depth_cnt += 1
		if bool(p["used_sidecar"]):
			sidecar_cnt += 1
		else:
			fallback_cnt += 1
		if absf(float(p["uniform_scale"]) - 1.0) > 0.00001:
			non_uniform += 1
		var aid: String = str(p["asset_id"])
		if not assets.has(aid) or aid.contains("flat_slab") or aid.contains("box_plug"):
			flat_slabs += 1
		if role_s != "alley_bridge_arch":
			var rel_e: float = maxf(0.0, float(p["eave_y_m"]) - float(p["floor_y_m"]))
			eave_vals.append(rel_e)
			eave_bins[int(round(rel_e * 4.0))] = true

		var pid_m: String = str(p.get("placement_id", ""))
		var obb: Dictionary = obb_by_pid.get(pid_m, {}) as Dictionary
		if obb.is_empty():
			obb = _obb_from_quad(p["footprint_xz"] as Array)
			if not obb.is_empty() and not pid_m.is_empty():
				obb_by_pid[pid_m] = obb
		if not obb.is_empty():
			var o_min_x: float = float(obb["min_x"])
			var o_max_x: float = float(obb["max_x"])
			var o_min_z: float = float(obb["min_z"])
			var o_max_z: float = float(obb["max_z"])
			if role_s != "alley_bridge_arch":
				var ni_m: Vector2 = _parse_vec2(p["street_normal_xz"])
				var aprons_m: Array[Vector2] = []
				for ew_v: Variant in (p["entrance_world_xyz"] as Array):
					var ew: Array = ew_v as Array
					aprons_m.append(Vector2(float(ew[0]), float(ew[2])) + ni_m * 0.85)
				ground_obbs.append({"idx": idx, "obb": obb, "aprons": aprons_m})
			for st: Dictionary in norm_streets:
				var sw_off: float = float(st["sidewalk_outer_offset_m"])
				if st.has("aabb_min_x"):
					if o_max_x + sw_off < float(st["aabb_min_x"]) or o_min_x - sw_off > float(st["aabb_max_x"]) or o_max_z + sw_off < float(st["aabb_min_z"]) or o_min_z - sw_off > float(st["aabb_max_z"]):
						continue
				var min_d: float = _street_min_dist_to_obb(st["polyline_v2"] as Array, obb)
				if min_d < float(st["carriageway_half_width_m"]) - 0.001:
					cw_enc += 1
				if min_d < sw_off - 0.001:
					sw_enc += 1
			if role_s != "alley_bridge_arch":
				for dw: Dictionary in ext_doorways:
					var dpt: Vector2 = dw["pt"] as Vector2
					var dr: float = float(dw["r"])
					if dpt.x + dr < o_min_x or dpt.x - dr > o_max_x or dpt.y + dr < o_min_z or dpt.y - dr > o_max_z:
						continue
					if _point_to_obb_dist(dpt, obb) < dr - 0.01:
						door_obs += 1

	for i: int in range(ground_obbs.size()):
		var gi: Dictionary = ground_obbs[i]
		var oi: Dictionary = gi["obb"] as Dictionary
		var aprons_i: Array = gi["aprons"] as Array
		var imin_x: float = float(oi["min_x"])
		var imax_x: float = float(oi["max_x"])
		var imin_z: float = float(oi["min_z"])
		var imax_z: float = float(oi["max_z"])
		for j: int in range(i + 1, ground_obbs.size()):
			var gj: Dictionary = ground_obbs[j]
			var oj: Dictionary = gj["obb"] as Dictionary
			if float(oj["max_x"]) + 2.5 < imin_x or float(oj["min_x"]) - 2.5 > imax_x or float(oj["max_z"]) + 2.5 < imin_z or float(oj["min_z"]) - 2.5 > imax_z:
				continue
			if _obb_overlaps(oi, oj, OBB_OVERLAP_EPS_M):
				overlaps += 1
			for pr: Vector2 in aprons_i:
				if _point_to_obb_dist(pr, oj) < 0.70:
					door_obs += 1
			for pr: Vector2 in (gj["aprons"] as Array):
				if _point_to_obb_dist(pr, oi) < 0.70:
					door_obs += 1

	var comm_avail: float = 0.0
	var comm_cov: float = 0.0
	var urb_avail: float = 0.0
	var urb_cov: float = 0.0
	var ov_avail: float = 0.0
	var ov_cov: float = 0.0
	var max_gap: float = 0.0
	var max_consec: int = 0
	var per_span: Array[Dictionary] = []

	var primary_metric_recs: Array[Dictionary] = []
	for p: Dictionary in placements:
		if str(p["role"]) in ["alley_bridge_arch", "secondary_alley_building", "rear_courtyard_wing"]:
			continue
		var obb_pm: Dictionary = obb_by_pid.get(str(p.get("placement_id", "")), {}) as Dictionary
		if obb_pm.is_empty():
			obb_pm = _obb_from_quad(p["footprint_xz"] as Array)
		if not obb_pm.is_empty():
			primary_metric_recs.append({"p": p, "obb": obb_pm})

	for sp_v: Variant in spans:
		var span: Dictionary = sp_v as Dictionary
		var tier: String = classify_tier(str(span["archetype"]), bool(span["is_commercial_main_street"]))
		var sp_len: float = float(span["length_m"])
		var raw_ivs: Array[Dictionary] = []
		var corner_art: bool = false
		var sp_b0: Vector2 = _parse_vec2(span["build_line_start_xz"])
		var sp_b1: Vector2 = _parse_vec2(span["build_line_end_xz"])
		var sp_min_x: float = minf(sp_b0.x, sp_b1.x) - 22.0
		var sp_max_x: float = maxf(sp_b0.x, sp_b1.x) + 22.0
		var sp_min_z: float = minf(sp_b0.y, sp_b1.y) - 22.0
		var sp_max_z: float = maxf(sp_b0.y, sp_b1.y) + 22.0
		for pm_rec: Dictionary in primary_metric_recs:
			var obb: Dictionary = pm_rec["obb"] as Dictionary
			if float(obb["max_x"]) < sp_min_x or float(obb["min_x"]) > sp_max_x or float(obb["max_z"]) < sp_min_z or float(obb["min_z"]) > sp_max_z:
				continue
			var proj: Dictionary = _project_obb_onto_span(obb, span, 2.75)
			if not proj.is_empty():
				var p: Dictionary = pm_rec["p"] as Dictionary
				if bool((p["facade_coverage"] as Dictionary).get("dual_frontage_corner", false)):
					corner_art = true
				raw_ivs.append({"a": float(proj["a"]), "b": float(proj["b"]), "arch": str(p["facade_archetype"])})

		raw_ivs.sort_custom(func(x: Dictionary, y: Dictionary) -> bool:
			if not is_equal_approx(float(x["a"]), float(y["a"])):
				return float(x["a"]) < float(y["a"])
			return float(x["b"]) < float(y["b"])
		)

		var sp_consec: int = 0
		var cur_c: int = 0
		var prev_a: String = ""
		var cov_ivs: Array[Vector2] = []
		var gap_ivs: Array[Vector2] = []
		for iv: Dictionary in raw_ivs:
			if str(iv["arch"]) == prev_a:
				cur_c += 1
			else:
				cur_c = 1
				prev_a = str(iv["arch"])
			sp_consec = maxi(sp_consec, cur_c)
			var seg2 := Vector2(float(iv["a"]), float(iv["b"]))
			cov_ivs.append(seg2)
			gap_ivs.append(seg2)
		max_consec = maxi(max_consec, sp_consec)

		for al: Dictionary in planned_alleys:
			if str(al["span_id"]) == str(span["span_id"]):
				gap_ivs.append(Vector2(float(al["s_start_m"]), float(al["s_end_m"])))

		var covered_m: float = minf(_merge_interval_len(cov_ivs), sp_len)
		var sp_gap: float = _max_uncovered_gap(sp_len, gap_ivs)
		if tier != "rural_outskirts":
			max_gap = maxf(max_gap, sp_gap)

		ov_avail += sp_len
		ov_cov += covered_m
		if tier == "commercial_main_street":
			comm_avail += sp_len
			comm_cov += covered_m
		elif tier == "general_urban":
			urb_avail += sp_len
			urb_cov += covered_m

		per_span.append({
			"span_id": span["span_id"],
			"street_id": span["street_id"],
			"tier": tier,
			"buildable_length_m": snappedf(sp_len, 0.001),
			"covered_length_m": snappedf(covered_m, 0.001),
			"coverage_01": snappedf(covered_m / maxf(sp_len, 0.0001), 0.0001),
			"max_unplanned_gap_m": snappedf(sp_gap, 0.001),
			"max_consecutive_identical": sp_consec,
			"placement_count": raw_ivs.size(),
			"corner_articulated": corner_art,
		})

	var comm_cov_01: float = (comm_cov / comm_avail) if comm_avail > 0.0001 else 1.0
	var urb_cov_01: float = (urb_cov / urb_avail) if urb_avail > 0.0001 else 1.0
	var ov_cov_01: float = (ov_cov / ov_avail) if ov_avail > 0.0001 else 0.0

	var eave_range: float = 0.0
	var eave_std: float = 0.0
	if not eave_vals.is_empty():
		var mn: float = INF
		var mx: float = -INF
		var sm: float = 0.0
		for ev: float in eave_vals:
			mn = minf(mn, ev)
			mx = maxf(mx, ev)
			sm += ev
		eave_range = mx - mn
		var mean: float = sm / float(eave_vals.size())
		var vr: float = 0.0
		for ev: float in eave_vals:
			vr += (ev - mean) * (ev - mean)
		eave_std = sqrt(vr / float(eave_vals.size()))

	var comm_ok: bool = (comm_avail <= 0.0001) or (comm_cov_01 >= COMMERCIAL_COVERAGE_MIN)
	var urb_ok: bool = (urb_avail <= 0.0001) or (urb_cov_01 >= URBAN_COVERAGE_MIN)
	var gates_ok: bool = (
		comm_ok
		and urb_ok
		and max_gap <= MAX_UNPLANNED_GAP_M + 0.0001
		and max_consec <= MAX_CONSECUTIVE_IDENTICAL
		and door_obs == 0
		and cw_enc == 0
		and sw_enc == 0
		and overlaps == 0
		and non_uniform == 0
		and flat_slabs == 0
	)

	return {
		"span_count": spans.size(),
		"placement_count": placements.size(),
		"primary_building_count": primary_cnt,
		"corner_building_count": corner_cnt,
		"connector_kit_count": conn_cnt,
		"alley_bridge_count": bridge_cnt,
		"alley_depth_building_count": alley_depth_cnt,
		"planned_alley_count": planned_alleys.size(),
		"commercial_buildable_coverage_01": snappedf(comm_cov_01, 0.0001),
		"general_urban_buildable_coverage_01": snappedf(urb_cov_01, 0.0001),
		"overall_buildable_coverage_01": snappedf(ov_cov_01, 0.0001),
		"max_unplanned_gap_m": snappedf(max_gap, 0.001),
		"max_consecutive_identical_archetypes": max_consec,
		"doorway_obstruction_count": door_obs,
		"carriageway_encroachment_count": cw_enc,
		"sidewalk_encroachment_count": sw_enc,
		"building_overlap_count": overlaps,
		"non_uniform_scale_violations": non_uniform,
		"flat_slab_gap_plug_count": flat_slabs,
		"distinct_eave_heights_count": eave_bins.size(),
		"eave_height_range_m": snappedf(eave_range, 0.001),
		"eave_height_stddev_m": snappedf(eave_std, 0.001),
		"sidecar_consumed_count": sidecar_cnt,
		"catalog_fallback_count": fallback_cnt,
		"all_hard_gates_passed": gates_ok,
		"per_span_metrics": per_span,
	}


static func _placement_transform(p: Dictionary) -> Transform3D:
	var c2: Vector2 = _parse_vec2(p.get("center_xz", [0.0, 0.0]))
	var fy: float = float(p.get("floor_y_m", 0.0))
	var yaw_rad: float = deg_to_rad(float(p.get("yaw_deg", 0.0)))
	var us: float = float(p.get("uniform_scale", 1.0))
	var basis: Basis = Basis(Vector3.UP, yaw_rad).scaled(Vector3.ONE * us)
	return Transform3D(basis, Vector3(c2.x, fy, c2.y))


static func _make_obb(center: Vector2, axis_u: Vector2, axis_v: Vector2, w: float, d: float) -> Dictionary:
	var hu: float = 0.5 * w
	var hv: float = 0.5 * d
	var c0: Vector2 = center - axis_u * hu - axis_v * hv
	var c1: Vector2 = center + axis_u * hu - axis_v * hv
	var c2: Vector2 = center + axis_u * hu + axis_v * hv
	var c3: Vector2 = center - axis_u * hu + axis_v * hv
	var ex: float = absf(axis_u.x) * hu + absf(axis_v.x) * hv
	var ez: float = absf(axis_u.y) * hu + absf(axis_v.y) * hv
	return {
		"center": center,
		"axis_u": axis_u,
		"axis_v": axis_v,
		"half_u": hu,
		"half_v": hv,
		"radius": sqrt(hu * hu + hv * hv),
		"min_x": center.x - ex,
		"max_x": center.x + ex,
		"min_z": center.y - ez,
		"max_z": center.y + ez,
		"corners": [c0, c1, c2, c3],
		"corners_arr": [[c0.x, c0.y], [c1.x, c1.y], [c2.x, c2.y], [c3.x, c3.y]],
	}


static func _obb_from_quad(quad: Array) -> Dictionary:
	if quad.size() != 4:
		return {}
	var p0: Vector2 = _parse_vec2(quad[0])
	var p1: Vector2 = _parse_vec2(quad[1])
	var p2: Vector2 = _parse_vec2(quad[2])
	var p3: Vector2 = _parse_vec2(quad[3])
	var uvec: Vector2 = p1 - p0
	var vvec: Vector2 = p3 - p0
	var w: float = uvec.length()
	var d: float = vvec.length()
	if w <= 0.0001 or d <= 0.0001:
		return {}
	var ctr: Vector2 = 0.25 * (p0 + p1 + p2 + p3)
	var au: Vector2 = uvec / w
	var av: Vector2 = vvec / d
	var hu: float = 0.5 * w
	var hv: float = 0.5 * d
	var ex: float = absf(au.x) * hu + absf(av.x) * hv
	var ez: float = absf(au.y) * hu + absf(av.y) * hv
	return {
		"center": ctr,
		"axis_u": au,
		"axis_v": av,
		"half_u": hu,
		"half_v": hv,
		"radius": sqrt(hu * hu + hv * hv),
		"min_x": ctr.x - ex,
		"max_x": ctr.x + ex,
		"min_z": ctr.y - ez,
		"max_z": ctr.y + ez,
		"corners": [p0, p1, p2, p3],
		"corners_arr": [[p0.x, p0.y], [p1.x, p1.y], [p2.x, p2.y], [p3.x, p3.y]],
	}


static func _obb_overlaps(a: Dictionary, b: Dictionary, eps: float) -> bool:
	if float(a["max_x"]) + eps < float(b["min_x"]) or float(a["min_x"]) - eps > float(b["max_x"]) or float(a["max_z"]) + eps < float(b["min_z"]) or float(a["min_z"]) - eps > float(b["max_z"]):
		return false
	var ca: Vector2 = a["center"] as Vector2
	var cb: Vector2 = b["center"] as Vector2
	var rsum: float = float(a["radius"]) + float(b["radius"]) + eps
	if ca.distance_squared_to(cb) > rsum * rsum:
		return false
	var au: Vector2 = a["axis_u"] as Vector2
	var av: Vector2 = a["axis_v"] as Vector2
	var bu: Vector2 = b["axis_u"] as Vector2
	var bv: Vector2 = b["axis_v"] as Vector2
	for ax: Vector2 in [au, av, bu, bv]:
		var pa: Vector2 = _obb_proj(a, ax)
		var pb: Vector2 = _obb_proj(b, ax)
		if minf(pa.y, pb.y) - maxf(pa.x, pb.x) <= eps:
			return false
	return true


static func _obb_proj(o: Dictionary, ax: Vector2) -> Vector2:
	var c: float = (o["center"] as Vector2).dot(ax)
	var r: float = float(o["half_u"]) * absf((o["axis_u"] as Vector2).dot(ax)) \
		+ float(o["half_v"]) * absf((o["axis_v"] as Vector2).dot(ax))
	return Vector2(c - r, c + r)


static func _point_to_obb_dist(pt: Vector2, obb: Dictionary) -> float:
	var rel: Vector2 = pt - (obb["center"] as Vector2)
	var u: float = absf(rel.dot(obb["axis_u"] as Vector2))
	var v: float = absf(rel.dot(obb["axis_v"] as Vector2))
	var du: float = maxf(0.0, u - float(obb["half_u"]))
	var dv: float = maxf(0.0, v - float(obb["half_v"]))
	return sqrt(du * du + dv * dv)


static func _obb_clears_all_streets(obb: Dictionary, norm_streets: Array) -> bool:
	var o_min_x: float = float(obb["min_x"])
	var o_max_x: float = float(obb["max_x"])
	var o_min_z: float = float(obb["min_z"])
	var o_max_z: float = float(obb["max_z"])
	for st: Dictionary in norm_streets:
		var sw_off: float = float(st["sidewalk_outer_offset_m"])
		if st.has("aabb_min_x"):
			if o_max_x + sw_off < float(st["aabb_min_x"]) or o_min_x - sw_off > float(st["aabb_max_x"]) or o_max_z + sw_off < float(st["aabb_min_z"]) or o_min_z - sw_off > float(st["aabb_max_z"]):
				continue
		if _street_min_dist_to_obb(st["polyline_v2"] as Array, obb) < sw_off - 0.001:
			return false
	return true


static func _street_min_dist_to_obb(pts: Array, obb: Dictionary) -> float:
	var best: float = INF
	for i: int in range(pts.size() - 1):
		best = minf(best, _seg_to_obb_dist(pts[i] as Vector2, pts[i + 1] as Vector2, obb))
	return best


static func _seg_to_obb_dist(a: Vector2, b: Vector2, obb: Dictionary) -> float:
	if _point_to_obb_dist(a, obb) <= 0.00001 or _point_to_obb_dist(b, obb) <= 0.00001:
		return 0.0
	var best: float = minf(_point_to_obb_dist(a, obb), _point_to_obb_dist(b, obb))
	var cs: Array = obb["corners"] as Array
	for i: int in range(4):
		var c1: Vector2 = cs[i] as Vector2
		var c2: Vector2 = cs[(i + 1) % 4] as Vector2
		best = minf(best, _seg_to_seg_dist(a, b, c1, c2))
		if best <= 0.00001:
			return 0.0
	return best


static func _seg_to_seg_dist(a1: Vector2, a2: Vector2, b1: Vector2, b2: Vector2) -> float:
	if Geometry2D.segment_intersects_segment(a1, a2, b1, b2) != null:
		return 0.0
	return minf(
		minf(_pt_to_seg_dist(a1, b1, b2), _pt_to_seg_dist(a2, b1, b2)),
		minf(_pt_to_seg_dist(b1, a1, a2), _pt_to_seg_dist(b2, a1, a2))
	)


static func _pt_to_seg_dist(p: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var l2: float = ab.length_squared()
	if l2 <= 1e-10:
		return p.distance_to(a)
	var t: float = clampf((p - a).dot(ab) / l2, 0.0, 1.0)
	return p.distance_to(a + ab * t)


static func _project_obb_onto_span(obb: Dictionary, span: Dictionary, max_setback_m: float) -> Dictionary:
	var bstart: Vector2 = _parse_vec2(span["build_line_start_xz"])
	var tan_v: Vector2 = _parse_vec2(span["tangent_xz"])
	var inw_v: Vector2 = _parse_vec2(span["inward_lot_normal_xz"])
	var rel: Vector2 = (obb["center"] as Vector2) - bstart
	var perp: float = rel.dot(inw_v)
	var half_perp: float = float(obb["half_u"]) * absf((obb["axis_u"] as Vector2).dot(inw_v)) \
		+ float(obb["half_v"]) * absf((obb["axis_v"] as Vector2).dot(inw_v))
	var fgap: float = perp - half_perp
	if fgap < -0.5 or fgap > max_setback_m:
		return {}
	var along: float = rel.dot(tan_v)
	var half_along: float = float(obb["half_u"]) * absf((obb["axis_u"] as Vector2).dot(tan_v)) \
		+ float(obb["half_v"]) * absf((obb["axis_v"] as Vector2).dot(tan_v))
	var slen: float = float(span["length_m"])
	var a: float = clampf(along - half_along, 0.0, slen)
	var b: float = clampf(along + half_along, 0.0, slen)
	if b > a + 0.1:
		return {"a": a, "b": b}
	return {}


static func _detect_segment_junction(seg_a: Dictionary, seg_b: Dictionary, tol: float) -> Dictionary:
	var a0: Vector2 = seg_a["a"] as Vector2
	var a1: Vector2 = seg_a["b"] as Vector2
	var b0: Vector2 = seg_b["a"] as Vector2
	var b1: Vector2 = seg_b["b"] as Vector2
	var av: Vector2 = a1 - a0
	var bv: Vector2 = b1 - b0
	var denom: float = av.x * bv.y - av.y * bv.x
	if absf(denom) <= 1e-8:
		return {}
	var rv: Vector2 = b0 - a0
	var t: float = (rv.x * bv.y - rv.y * bv.x) / denom
	var u: float = (rv.x * av.y - rv.y * av.x) / denom
	var pad_t: float = tol / maxf(float(seg_a["len"]), 0.0001)
	var pad_u: float = tol / maxf(float(seg_b["len"]), 0.0001)
	if t >= -pad_t and t <= 1.0 + pad_t and u >= -pad_u and u <= 1.0 + pad_u:
		var tc: float = clampf(t, 0.0, 1.0)
		var uc: float = clampf(u, 0.0, 1.0)
		var pa: Vector2 = a0 + av * tc
		var pb: Vector2 = b0 + bv * uc
		if pa.distance_to(pb) <= tol:
			return {
				"s_a": float(seg_a["s0"]) + t * float(seg_a["len"]),
				"s_b": float(seg_b["s0"]) + u * float(seg_b["len"]),
				"pt_a": pa,
				"pt_b": pb,
			}
	return {}


static func _classify_cross_sides(
	ipt: Vector2,
	host_rn: Vector2,
	cross_seg: Dictionary,
	cross_s: float,
	host_boff: float
) -> Array[bool]:
	var neg_hit: bool = false
	var pos_hit: bool = false
	var probe_d: float = maxf(host_boff * 0.5, 1.5)
	var ls: float = clampf(cross_s - float(cross_seg["s0"]), 0.0, float(cross_seg["len"]))
	var ca: Vector2 = cross_seg["a"] as Vector2
	var ct: Vector2 = cross_seg["tan"] as Vector2
	var clen: float = float(cross_seg["len"])
	var probes: Array[Vector2] = [
		ca,
		cross_seg["b"] as Vector2,
		ca + ct * clampf(ls - probe_d, 0.0, clen),
		ca + ct * clampf(ls + probe_d, 0.0, clen),
	]
	for pt: Vector2 in probes:
		var proj: float = (pt - ipt).dot(host_rn)
		if proj < -0.75:
			neg_hit = true
		if proj > 0.75:
			pos_hit = true
	if not neg_hit and not pos_hit:
		return [true, true]
	return [neg_hit, pos_hit]


static func _project_perp_normal(cross_tan: Vector2, pref: Vector2) -> Vector2:
	var n0 := Vector2(-cross_tan.y, cross_tan.x)
	return n0 if n0.dot(pref) >= 0.0 else -n0


static func _project_exclusion_onto_seg(
	ex: Dictionary,
	b_start: Vector2,
	tan_v: Vector2,
	seg_len: float,
	lat_reach: float
) -> Dictionary:
	var nrm := Vector2(-tan_v.y, tan_v.x)
	var half_ext: float = absf(float(ex.get("half_extent_m", ex.get("halfExtentM", 1.6))))
	var p0: Vector2 = _parse_vec2(ex.get("position_xz", ex.get("positionXZ", [0.0, 0.0])))
	var end_v: Variant = ex.get("end_xz", ex.get("endXZ", null))
	var pts: Array[Vector2] = []
	if end_v is Array and (end_v as Array).size() >= 2:
		var p1: Vector2 = _parse_vec2(end_v)
		for k: int in range(9):
			pts.append(p0.lerp(p1, float(k) / 8.0))
	else:
		pts.append(p0)

	var s_min: float = INF
	var s_max: float = -INF
	var min_d: float = INF
	for pt: Vector2 in pts:
		var rel: Vector2 = pt - b_start
		var s: float = rel.dot(tan_v)
		var lat: float = absf(rel.dot(nrm))
		var cs: float = clampf(s, 0.0, seg_len)
		min_d = minf(min_d, sqrt((s - cs) * (s - cs) + lat * lat))
		if lat <= lat_reach + half_ext:
			s_min = minf(s_min, s - half_ext)
			s_max = maxf(s_max, s + half_ext)
	if min_d > lat_reach + half_ext or s_max <= 0.0 or s_min >= seg_len:
		return {}
	var lo: float = clampf(s_min, 0.0, seg_len)
	var hi: float = clampf(s_max, 0.0, seg_len)
	if hi > lo + 0.0001:
		return {"s0": lo, "s1": hi}
	return {}


static func _find_seg_at_s(segs: Array, s: float) -> Dictionary:
	for sg: Dictionary in segs:
		if s <= float(sg["s1"]) + 0.0001:
			return sg
	return segs[segs.size() - 1] as Dictionary


static func _sample_build_line(segs: Array, s: float, side_f: float, boff: float) -> Vector2:
	var sg: Dictionary = _find_seg_at_s(segs, s)
	var ls: float = clampf(s - float(sg["s0"]), 0.0, float(sg["len"]))
	return (sg["a"] as Vector2) + (sg["tan"] as Vector2) * ls + (sg["right_normal"] as Vector2) * (side_f * boff)


static func _count_trailing_same(hist: Array[String], cand: String) -> int:
	var cnt: int = 0
	for i: int in range(hist.size() - 1, -1, -1):
		if hist[i] == cand:
			cnt += 1
		else:
			break
	return cnt


static func _merge_interval_len(ivs: Array[Vector2]) -> float:
	if ivs.is_empty():
		return 0.0
	var sorted: Array[Vector2] = ivs.duplicate()
	sorted.sort_custom(func(a: Vector2, b: Vector2) -> bool:
		return a.x < b.x if not is_equal_approx(a.x, b.x) else a.y < b.y
	)
	var covered: float = 0.0
	var ca: float = sorted[0].x
	var cb: float = sorted[0].y
	for i: int in range(1, sorted.size()):
		if sorted[i].x <= cb + 0.0001:
			cb = maxf(cb, sorted[i].y)
		else:
			covered += maxf(0.0, cb - ca)
			ca = sorted[i].x
			cb = sorted[i].y
	covered += maxf(0.0, cb - ca)
	return covered


static func _max_uncovered_gap(span_len: float, ivs: Array[Vector2]) -> float:
	if span_len <= 0.0001:
		return 0.0
	if ivs.is_empty():
		return span_len
	var sorted: Array[Vector2] = ivs.duplicate()
	sorted.sort_custom(func(a: Vector2, b: Vector2) -> bool:
		return a.x < b.x if not is_equal_approx(a.x, b.x) else a.y < b.y
	)
	var max_g: float = 0.0
	var cursor: float = 0.0
	for iv: Vector2 in sorted:
		var a: float = clampf(iv.x, 0.0, span_len)
		var b: float = clampf(iv.y, 0.0, span_len)
		if a > cursor:
			max_g = maxf(max_g, a - cursor)
		cursor = maxf(cursor, b)
	if span_len > cursor:
		max_g = maxf(max_g, span_len - cursor)
	return max_g


static func _hash_str(s: String) -> int:
	var h: int = FNV_OFFSET_64
	var bytes: PackedByteArray = s.to_utf8_buffer()
	for b: int in bytes:
		h = (h ^ b) * FNV_PRIME_64
	return h & 0x7FFFFFFFFFFFFFFF


static func _parse_vec2(raw: Variant) -> Vector2:
	if raw is Vector2:
		return raw as Vector2
	if raw is Array and (raw as Array).size() >= 2:
		return Vector2(float((raw as Array)[0]), float((raw as Array)[1]))
	return Vector2.ZERO


static func _basis_anisotropy(b: Basis) -> float:
	var sx: float = b.x.length()
	var sy: float = b.y.length()
	var sz: float = b.z.length()
	var mn: float = minf(sx, minf(sy, sz))
	var mx: float = maxf(sx, maxf(sy, sz))
	if mn <= 0.000001:
		return 999.0
	return mx / mn


static func _sanitize_name(raw: String) -> String:
	var out: String = ""
	for i: int in range(raw.length()):
		var ch: String = raw.substr(i, 1)
		var code: int = raw.unicode_at(i)
		var ok: bool = (code >= 48 and code <= 57) or (code >= 65 and code <= 90) or (code >= 97 and code <= 122) or ch == "_"
		out += ch if ok else "_"
	return out if not out.is_empty() else "V5FrontageNode"
