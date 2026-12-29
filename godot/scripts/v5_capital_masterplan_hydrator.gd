class_name V5CapitalMasterplanHydrator
extends RefCounted

## Strictly Authored Non-Random Capital Masterplan Live GLB Hydrator.
##
## Mounts any authored capital blueprint (`data/worldgen/capitals/*.v1.json`)
## with:
##   1. REAL baked `.glb` meshes hydrated via `SeedAssetHydrator` in strict
##      zero-fallback mode (`forbid_temp_fallback = true`, `allow_registry_fallback = false`)
##      with live-mesh `minY` grounding flush to authored `posM.y` and exact `yawDeg`.
##   2. Complete V5-02 24-layer PBR Texture2DArray (`surface_binding.v2.json`)
##      road ribbons (`carriageway`, `gutter`, `curb`, `sidewalk`, `frontageApron`),
##      concentric non-swirled planar-UV plaza paving rings, stepped district
##      terraces, and coastal harbor water where applicable.
##   3. Articulated V5-13 (`facade_binding.v1.json`) + V5-02 triplanar stone
##      retaining walls with buttresses, plinths, and cornice caps bridging
##      elevation tiers without overlapping authored retaining building modules.
##   4. Clean deterministic `cleanup()` / `teardown_scene()` guaranteeing
##      `orphan_delta == 0` and `rid_delta == 0`.
##
## Hard architectural contract:
##   - `proceduralFallbackAllowed` and `randomScatterAllowed` MUST be `false`.
##   - NEVER substitutes fallback boxes or procedural layouts inside masterplan bounds.

const MasterplanLoader = preload("res://scripts/v5_capital_masterplan_loader.gd")
const AssetHydratorScript = preload("res://scripts/seed_asset_hydrator.gd")
const SurfaceArrayLoaderScript = preload("res://scripts/seed_surface_array_loader.gd")
const FacadeBindingScript = preload("res://scripts/v5_facade_material_binding.gd")
const StreetReliefBuilder = preload("res://scripts/v6_street_relief_builder.gd")
const LightingFrame = preload("res://scripts/seed_lighting_frame.gd")
const PlazaRuntime = preload("res://scripts/v5_plaza_runtime.gd")
const AtmosphereWeatherV2Script = preload("res://scripts/seed_atmosphere_weather_v2.gd")
const HorizonScript = preload("res://scripts/horizon.gd")
const InteriorMaterialBindingScript = preload("res://scripts/seed_interior_material_binding.gd")
const GrandFlagshipHalls = preload("res://scripts/seed_grand_flagship_halls.gd")
const ModularSpanAssembler = preload("res://scripts/seed_modular_span_assembler.gd")

const TERRAIN_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const WATER_SHADER_PATH: String = "res://shaders/river_surface.gdshader"
const MOD3B_CAPITAL_SPANS_PATH: String = "res://data/v5_masterplans/mod3b_capital_spans.v1.json"

const CUSTOM_FORMAT_V2: int = (
	(Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM1_SHIFT)
	| (Mesh.ARRAY_CUSTOM_RGBA_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM2_SHIFT)
)

# Locked 1:1 with SeedSceneSnapshotExporter::SURFACE_ZONE_NAMES and round4-cpu.cpp
const ZONE_NATURAL: int = 0
const ZONE_CARRIAGEWAY: int = 1
const ZONE_GUTTER: int = 2
const ZONE_CURB: int = 3
const ZONE_SIDEWALK: int = 4
const ZONE_FRONTAGE: int = 7
const ZONE_QUAY: int = 9
const ZONE_STAIRS: int = 13
const ZONE_BRIDGE: int = 14

const PLAZA_RING_SEGMENTS: int = 64
const DEFAULT_TERRACE_DROP_M: float = 16.0
const HARBOR_WATER_Y_M: float = -0.35

const DEFAULT_PROP_INSTANCING_ENABLED: bool = true
const DEFAULT_PROP_INSTANCING_MIN_COUNT: int = 2

const NON_INSTANCED_INTERACTIVE_ROLES: Array[String] = [
	"door",
	"lever",
	"chest",
	"npc_station",
	"quest_trigger",
	"interactive_kiosk",
]

const EMISSIVE_LANTERN_ROLES: Array[String] = [
	"streetlamp",
	"gate_brazier",
	"harbor_beacon",
]

const EMISSIVE_SHOPFRONT_ROLES: Array[String] = [
	"shopfront_display",
	"market_stall",
]

const PROP_ROLE_VISIBILITY_RANGE_M: Dictionary = {
	"tree_canopy": 260.0,
	"harbor_beacon": 260.0,
	"civic_statue": 240.0,
	"market_stall": 230.0,
	"striped_awning": 220.0,
	"dry_fountain": 220.0,
	"streetlamp": 195.0,
	"gate_brazier": 195.0,
	"banner": 190.0,
	"flag": 190.0,
	"pennant": 190.0,
	"signpost": 180.0,
	"tree_pit_collar": 180.0,
	"planter": 175.0,
	"bench": 155.0,
	"seating_table": 155.0,
	"shopfront_display": 155.0,
	"bollard": 145.0,
	"cargo_crate": 145.0,
	"barrel_cask": 145.0,
}

const DEFAULT_PROP_VISIBILITY_RANGE_M: float = 180.0
const DEFAULT_PROP_VISIBILITY_MARGIN_M: float = 16.0
const MAX_BEACON_BRAZIER_LIGHTS: int = 16
const MAX_STREETLAMP_LIGHTS: int = 20
const MAX_SHOPFRONT_LIGHTS: int = 8
const STREETLAMP_LIGHT_MIN_SPACING_M: float = 18.0

var enable_prop_instancing: bool = DEFAULT_PROP_INSTANCING_ENABLED
var _asset_hydrator: RefCounted = null
var _surface_loader: RefCounted = null
var _facade_binding: RefCounted = null
var _interior_binding: RefCounted = null
var _terrain_shader: Shader = null
var _surface_materials: Dictionary = {}
var _water_material: Material = null
var _wall_lantern_material: Material = null
var _pending_wall_lanterns: Array[Dictionary] = []
var _emissive_material_pool: Dictionary = {}
var _emissive_bindings: Array[Dictionary] = []
var _mesh_local_bounds_cache: Dictionary = {}
var _terrace_elevation_rects: Array[Dictionary] = []
var _water_bed_rects: Array[Dictionary] = []
var _mod3b_spans_pack_cache: Dictionary = {}
var _mounted_roots: Array[Node3D] = []
var _last_report: Dictionary = {}
var _active_lighting_baseline: String = "noon_clear"


class _MasterplanWeatherStateNode extends Node:
	var wet_gloss_01: float = 0.0
	var day_phase01: float = 0.38
	var everyday_weather: String = "Clear"

	func get_weather_state() -> Dictionary:
		return {
			"everyday_weather": everyday_weather,
			"anomalous_mode": "None",
			"day_phase01": day_phase01,
			"water_render_style": 0,
			"wet_gloss_01": wet_gloss_01,
			"snow_dusting_01": 0.0,
			"wind_vector": Vector3(1.5, 0.0, -0.8),
		}


func _ensure_material_loaders() -> Dictionary:
	var errors: Array[String] = []
	if _surface_loader == null:
		var sl: RefCounted = SurfaceArrayLoaderScript.new()
		var ok_sl: bool = bool(sl.call("load_strict"))
		if not ok_sl:
			errors.append("surface_array_load_strict_failed:%s" % str(sl.get("last_error")))
		_surface_loader = sl
	if _facade_binding == null:
		var fb: RefCounted = FacadeBindingScript.new()
		var ok_fb: bool = bool(fb.call("load_strict"))
		if not ok_fb:
			errors.append("facade_binding_load_strict_failed:%s" % str(fb.get("last_error")))
		_facade_binding = fb
	if _interior_binding == null:
		var ib: RefCounted = InteriorMaterialBindingScript.new()
		var ok_ib: bool = bool(ib.call("load_strict"))
		if not ok_ib:
			errors.append("interior_binding_load_strict_failed:%s" % str(ib.get("last_error")))
		_interior_binding = ib
	if _terrain_shader == null:
		_terrain_shader = ResourceLoader.load(TERRAIN_SHADER_PATH) as Shader
		if _terrain_shader == null:
			errors.append("missing_terrain_shader:" + TERRAIN_SHADER_PATH)
	if _asset_hydrator == null:
		var ah: RefCounted = AssetHydratorScript.new()
		ah.call("set_lru_capacity", 1024)
		_asset_hydrator = ah
	return {
		"ok": errors.is_empty(),
		"errors": errors,
		"surface_layers": int(_surface_loader.get("layer_count")) if _surface_loader != null else 0,
		"facade_layers": int(_facade_binding.get("layer_count")) if _facade_binding != null else 0,
		"interior_layers": int(_interior_binding.get("layer_count")) if _interior_binding != null else 0,
	}


func _get_v2_surface_material(key: String, facade_layer: int = -1) -> ShaderMaterial:
	var cache_key: String = "%s|%d|%s" % [key, facade_layer, _active_lighting_baseline]
	if _surface_materials.has(cache_key):
		return _surface_materials[cache_key] as ShaderMaterial

	var mat := ShaderMaterial.new()
	if _terrain_shader != null:
		mat.shader = _terrain_shader
	if _surface_loader != null and bool(_surface_loader.call("is_ready")):
		_surface_loader.call("bind_to_material", mat, true, 2)
		mat.set_meta("material_source", "real_array")
	else:
		mat.set_meta("material_source", "fallback")

	# Explicitly enforce non-swirled planar tiling on plazas in live Godot shader as well.
	mat.set_shader_parameter("surface_array_tile_m", 4.0)
	mat.set_shader_parameter("surface_array_blend_strength", 1.0)
	mat.set_shader_parameter("surface_array_normal_strength", 1.0)
	mat.set_shader_parameter("surface_array_lod_start_m", 48.0)
	mat.set_shader_parameter("surface_array_lod_end_m", 84.0)
	mat.set_shader_parameter("surface_plaza_use_world_center", false)
	mat.set_shader_parameter("surface_plaza_polar_blend", 0.0)
	mat.set_shader_parameter("wetness_global", 0.34 if _active_lighting_baseline == "night" else 0.0)

	if facade_layer >= 0 and _facade_binding != null and bool(_facade_binding.call("is_ready")):
		var plinth_l: int = 1
		var trim_l: int = 7
		var roof_l: int = 8
		var retaining_l: int = 11
		if facade_layer == 15:
			plinth_l = 15
			trim_l = 7
			retaining_l = 15
		elif facade_layer == 13:
			plinth_l = 13
			trim_l = 7
			retaining_l = 13
		elif facade_layer == 1:
			plinth_l = 1
			retaining_l = 1
		_facade_binding.call("bind_to_material", mat, {
			"facade_primary_layer": facade_layer,
			"facade_plinth_layer": plinth_l,
			"facade_trim_layer": trim_l,
			"facade_roof_layer": roof_l,
			"facade_retaining_layer": retaining_l,
			"facade_coord_mode": 1,
		})
		mat.set_meta("facade_binding_layer", facade_layer)

	_surface_materials[cache_key] = mat
	return mat


func _get_water_material() -> Material:
	if _water_material != null:
		return _water_material
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(0.08, 0.27, 0.39, 1.0)
	mat.vertex_color_use_as_albedo = true
	mat.roughness = 0.08
	mat.metallic = 0.0
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.set_meta("is_water_surface", true)
	mat.set_meta("water_domain", "harbor_sea")
	_water_material = mat
	return mat


## Hydrate a capital masterplan from a JSON path (`../data/worldgen/capitals/greyharbor_masterplan.v1.json`)
## or from an already-loaded masterplan Dictionary.
func hydrate_masterplan_from_path(
	blueprint_path: String = MasterplanLoader.DEFAULT_GREYHARBOR_REL_PATH,
	options: Dictionary = {}
) -> Dictionary:
	var mp: Dictionary = MasterplanLoader.load_masterplan(blueprint_path)
	if mp.is_empty():
		return {
			"ok": false,
			"error": "masterplan_load_failed:" + blueprint_path,
			"root": null,
		}
	return hydrate_masterplan(mp, options)


func hydrate_masterplan(masterplan: Dictionary, options: Dictionary = {}) -> Dictionary:
	var t0_usec: int = Time.get_ticks_usec()
	var errors: Array[String] = []

	var validation: Dictionary = MasterplanLoader.validate_masterplan(masterplan)
	if not bool(validation.get("ok", false)):
		return {
			"ok": false,
			"error": "masterplan_validation_failed",
			"validation_errors": validation.get("errors", []),
			"root": null,
		}

	var loader_res: Dictionary = _ensure_material_loaders()
	if not bool(loader_res.get("ok", false)):
		for err_s: Variant in (loader_res.get("errors", []) as Array):
			errors.append(str(err_s))

	var city_id: String = str(masterplan.get("cityId", "unknown"))
	var blueprint_id: String = str(masterplan.get("blueprintId", ""))
	var with_collision: bool = bool(options.get("with_collision", false))
	var with_lighting: bool = bool(options.get("with_lighting", true))
	var with_fixture_lights: bool = bool(options.get("with_fixture_lights", true))
	var use_prop_instancing: bool = bool(options.get("enable_prop_instancing", enable_prop_instancing))
	var prop_instancing_min_count: int = maxi(2, int(options.get("prop_instancing_min_count", DEFAULT_PROP_INSTANCING_MIN_COUNT)))
	var keep_prop_anchors: bool = bool(options.get("keep_prop_anchors", true))
	var raw_weather_opt: String = str(options.get("weather_condition", options.get("lighting_baseline", "noon_clear"))).strip_edges().to_lower()
	var weather_condition: String = LightingFrame.normalize_dual_benchmark_weather_id(raw_weather_opt)
	var lighting_baseline: String = weather_condition
	_active_lighting_baseline = lighting_baseline
	var quality_tier: String = LightingFrame.normalize_quality_tier(str(options.get("quality_tier", "High")))
	var lighting_frame: Dictionary = LightingFrame.resolve_dual_benchmark_frame(weather_condition, quality_tier)

	var root_node := Node3D.new()
	root_node.name = "CapitalMasterplanLive_%s" % city_id
	root_node.set_meta("city_id", city_id)
	root_node.set_meta("blueprint_id", blueprint_id)
	root_node.set_meta("lighting_baseline", lighting_baseline)
	root_node.set_meta("procedural_fallback_allowed", false)
	root_node.set_meta("random_scatter_allowed", false)
	root_node.set_meta("procedural_fallback_used", false)
	root_node.set_meta("random_scatter_used", false)
	root_node.set_meta("weather_condition", weather_condition)
	root_node.set_meta("quality_tier", quality_tier)
	root_node.set_meta("prop_instancing_enabled", use_prop_instancing)
	root_node.set_meta("masterplan_bounds_xz", (masterplan.get("masterplanBoundsXZ", []) as Array).duplicate())

	_pending_wall_lanterns.clear()
	_terrace_elevation_rects.clear()
	_water_bed_rects.clear()

	# 1. Daylight / Night V5-14 Lighting & Atmosphere Rig (configurable across all 6 weather presets)
	var atmosphere_summary: Dictionary = {
		"atmosphere_v2_attached": false,
		"sky_cloud_export_state": {},
	}
	if with_lighting:
		var lighting_root := _build_lighting_rig(masterplan, weather_condition, quality_tier, lighting_frame, options)
		root_node.add_child(lighting_root)
		atmosphere_summary["atmosphere_v2_attached"] = bool(lighting_root.get_meta("atmosphere_v2_attached", false))
		atmosphere_summary["sky_cloud_export_state"] = lighting_root.get_meta("sky_cloud_export_state", {}) as Dictionary

	# 1b. Wave 2 (W2-06): Continuous 4-Ring Horizon (Rings 1-3, 256m -> 4500m, zero physics)
	var horizon_summary: Dictionary = {
		"attached": false,
		"ring_count": 0,
		"total_triangles": 0,
		"physics_activated": false,
	}
	if bool(options.get("with_horizon", true)):
		horizon_summary = _mount_masterplan_horizon(masterplan, root_node, options)

	# 2. Harbor Sea / Coastal Water Plane (built deterministically for coastal capitals)
	var water_count: int = 0
	var water_root := _build_coastal_water(masterplan)
	if water_root != null:
		root_node.add_child(water_root)
		water_count = water_root.get_child_count()

	# Build spatial clearance & road/plaza depression index once for all terraces, roads, and plazas
	var clearance_idx: Dictionary = StreetReliefBuilder.build_clearance_index(masterplan)
	var terrace_depressions: Array[Dictionary] = StreetReliefBuilder.collect_terrace_depressions(masterplan, clearance_idx)

	# 3. Stepped District Ground Terraces & Hillside Backdrop (V5-02 24-layer PBR)
	var terraces_root := Node3D.new()
	terraces_root.name = "Terraces"
	root_node.add_child(terraces_root)
	var terrace_count: int = _build_district_terraces(masterplan, terraces_root, terrace_depressions, clearance_idx)

	# 4. V5-02 Multi-Band Profiled Roads + Wave 6 True 3D Street Micro-Relief
	var roads_root := Node3D.new()
	roads_root.name = "Roads"
	root_node.add_child(roads_root)
	var road_stats: Dictionary = _build_roads(masterplan, roads_root, clearance_idx)

	# 4b. Exposed Harbour Waterfront Quays (Coping, Timber Fender Pilings, Rub-Rails, Mooring Bollards, Boat Landings)
	var quay_stats: Dictionary = _build_waterfront_quays(masterplan, root_node, clearance_idx)

	# 5. Concentric Non-Swirled Planar-UV Plaza Paving Rings + True 3D Stepped Plaza Relief
	var plazas_root := Node3D.new()
	plazas_root.name = "Plazas"
	root_node.add_child(plazas_root)
	var plaza_stats: Dictionary = _build_plazas(masterplan, plazas_root, clearance_idx)

	# 6. Articulated V5-13 + V5-02 Retaining Walls
	var retaining_root := Node3D.new()
	retaining_root.name = "RetainingWalls"
	root_node.add_child(retaining_root)
	var retaining_stats: Dictionary = _build_retaining_walls(masterplan, retaining_root, clearance_idx)
	_mount_batched_wall_lantern_cores(retaining_root, city_id)

	# 7. Hydrate ALL Authored Buildings from REAL Baked `.glb` Files (Zero Fallback!)
	var buildings_root := Node3D.new()
	buildings_root.name = "Buildings"
	root_node.add_child(buildings_root)
	var bld_stats: Dictionary = _hydrate_entries(
		masterplan.get("buildings", []) as Array,
		buildings_root,
		"building",
		with_collision,
		errors
	)

	# 8. Hydrate ALL Authored Props from REAL Baked `.glb` Files with Automatic MultiMeshInstance3D Instancing
	var props_root := Node3D.new()
	props_root.name = "Props"
	root_node.add_child(props_root)
	var instanced_props_root := Node3D.new()
	instanced_props_root.name = "InstancedProps"
	root_node.add_child(instanced_props_root)
	var prop_stats: Dictionary = _hydrate_props_with_instancing(
		masterplan.get("props", []) as Array,
		props_root,
		instanced_props_root,
		with_collision,
		use_prop_instancing,
		prop_instancing_min_count,
		keep_prop_anchors,
		errors
	)
	if instanced_props_root.get_child_count() == 0:
		root_node.remove_child(instanced_props_root)
		instanced_props_root.free()
		instanced_props_root = null

	# 8b. WP-BLD-4: Tier-3 Seamless Open-Entry Grand Flagship Halls (2 iconic halls per capital)
	var flagship_halls_summary: Dictionary = {
		"ok": true,
		"city_id": city_id,
		"hall_count": 0,
		"halls": [],
		"total_shell_draw_calls": 0,
		"total_triangles": 0,
		"hydrated_furnishings": 0,
		"missing_glbs": [],
		"missing_glb_count": 0,
		"interior_pbr_layers": 0,
		"interior_pbr_strict_verified": false,
		"errors": [],
	}
	if bool(options.get("with_flagship_halls", true)):
		flagship_halls_summary = GrandFlagshipHalls.hydrate_capital_flagship_halls(
			masterplan,
			root_node,
			_interior_binding,
			_asset_hydrator,
			{
				"with_collision": with_collision,
				"with_lighting": with_lighting,
				"with_sunbeams": bool(options.get("with_sunbeams", true)),
			}
		)
		for fh_err: Variant in (flagship_halls_summary.get("errors", []) as Array):
			errors.append(str(fh_err))

	# 8c. WP-MOD-3B: Cultural Modular Infrastructure Spans (walls, quays, arcades, stairs, fences)
	var modular_spans_summary: Dictionary = {
		"ok": true,
		"city_id": city_id,
		"culture_id": ModularSpanAssembler.normalize_culture_id(city_id),
		"span_count": 0,
		"by_kind": {},
		"total_modules": 0,
		"total_visual_draw_calls": 0,
		"total_piers": 0,
		"max_joint_gap_m": 0.0,
		"max_pier_gap_m": 0.0,
		"blocked_clearances": 0,
		"spans": [],
		"errors": [],
	}
	if bool(options.get("with_modular_spans", true)):
		modular_spans_summary = _build_modular_capital_spans(masterplan, root_node, _asset_hydrator)
		for ms_err: Variant in (modular_spans_summary.get("errors", []) as Array):
			errors.append(str(ms_err))

	# 8d. Wave 2 (W2-06) + WP-MOD-3B: Instanced MultiMeshInstance3D Overhead Lantern Festoon Cables
	#     with strict live-building OBB wall anchoring and grounded wrought-iron anchor lamp posts.
	var festoon_res: Dictionary = _build_overhead_festoons(masterplan, root_node, buildings_root)
	var festoon_stats: Dictionary = festoon_res.get("stats", {}) as Dictionary
	var festoon_lantern_mat: Material = festoon_res.get("lantern_material", null) as Material
	if festoon_lantern_mat != null:
		_emissive_bindings.append({
			"pool_key": "festoon_lanterns|%s" % city_id,
			"group": "lantern",
			"base_strength": 1.65,
			"material": festoon_lantern_mat,
		})

	# 9. Bounded warm street-lantern, brazier, beacon & shopfront accent lights synced to SeedLightingFrame
	var fixture_stats: Dictionary = {"count": 0, "shadow_casters": 0, "streetlamp_lights": 0, "beacon_brazier_lights": 0, "shopfront_lights": 0}
	if with_lighting and with_fixture_lights:
		var fixtures_res: Dictionary = _build_accent_fixture_lights(masterplan, lighting_frame, quality_tier)
		var fixtures_root: Node3D = fixtures_res.get("root", null) as Node3D
		fixture_stats = fixtures_res.get("stats", fixture_stats) as Dictionary
		if fixtures_root != null:
			root_node.add_child(fixtures_root)

	# Sync all-weather emissive boost (streetlamps, shopfronts, windows) and surface wetness to initial weather
	var emissive_sync: Dictionary = _apply_emissive_and_surface_weather(root_node, lighting_frame)

	# 10. Mount ALL Curated Unobstructed Masterplan Cameras
	var cams_root := Node3D.new()
	cams_root.name = "MasterplanCameras"
	root_node.add_child(cams_root)
	var cam_list: Array[Dictionary] = MasterplanLoader.get_masterplan_cameras(masterplan)
	for cam: Dictionary in cam_list:
		var c3 := Camera3D.new()
		c3.name = str(cam.id)
		c3.fov = float(cam.fov_deg)
		c3.near = 0.08
		c3.far = 3600.0
		var eye_v: Vector3 = cam.eye as Vector3
		var tgt_v: Vector3 = cam.target as Vector3
		if eye_v.distance_to(tgt_v) > 0.01:
			c3.transform = Transform3D(Basis.looking_at((tgt_v - eye_v).normalized(), Vector3.UP), eye_v)
		else:
			c3.position = eye_v
		c3.set_meta("camera_id", str(cam.id))
		c3.set_meta("camera_mode", str(cam.camera_mode))
		c3.set_meta("district", str(cam.district))
		c3.set_meta("subject", str(cam.subject))
		c3.set_meta("target", tgt_v)
		c3.set_meta("pavement_y_m", float(cam.pavement_y_m))
		c3.set_meta("verification_focus", cam.verification_focus)
		cams_root.add_child(c3)

	var elapsed_ms: float = float(Time.get_ticks_usec() - t0_usec) / 1000.0
	var unique_assets: Dictionary = {}
	for k: Variant in (bld_stats.get("unique_assets", {}) as Dictionary).keys():
		unique_assets[str(k)] = true
	for k: Variant in (prop_stats.get("unique_assets", {}) as Dictionary).keys():
		unique_assets[str(k)] = true

	var expected_buildings: int = (masterplan.get("buildings", []) as Array).size()
	var expected_props: int = (masterplan.get("props", []) as Array).size()
	var hydrated_buildings: int = int(bld_stats.get("hydrated", 0))
	var hydrated_props: int = int(prop_stats.get("hydrated", 0))
	var missing_glbs: Array[String] = []
	for m: Variant in (bld_stats.get("missing", []) as Array):
		missing_glbs.append(str(m))
	for m: Variant in (prop_stats.get("missing", []) as Array):
		missing_glbs.append(str(m))
	for m: Variant in (flagship_halls_summary.get("missing_glbs", []) as Array):
		missing_glbs.append(str(m))

	var all_ok: bool = (
		errors.is_empty()
		and missing_glbs.is_empty()
		and hydrated_buildings == expected_buildings
		and hydrated_props == expected_props
	)

	var street_relief_metrics: Dictionary = StreetReliefBuilder.empty_metrics()
	StreetReliefBuilder.merge_metrics(street_relief_metrics, road_stats.get("street_relief", {}) as Dictionary)
	StreetReliefBuilder.merge_metrics(street_relief_metrics, quay_stats.get("quay_relief", {}) as Dictionary)
	StreetReliefBuilder.merge_metrics(street_relief_metrics, plaza_stats.get("plaza_relief", {}) as Dictionary)

	var prop_instancing_report: Dictionary = prop_stats.get("prop_instancing", {}) as Dictionary
	var report: Dictionary = {
		"ok": all_ok,
		"city_id": city_id,
		"blueprint_id": blueprint_id,
		"root": root_node,
		"procedural_fallback_used": false,
		"random_scatter_used": false,
		"expected_buildings": expected_buildings,
		"hydrated_buildings": hydrated_buildings,
		"expected_props": expected_props,
		"hydrated_props": hydrated_props,
		"prop_instancing": prop_instancing_report,
		"unique_glb_assets": unique_assets.size(),
		"missing_glbs": missing_glbs,
		"missing_glb_count": missing_glbs.size(),
		"surface_array_layers": int(loader_res.get("surface_layers", 0)),
		"facade_array_layers": int(loader_res.get("facade_layers", 0)),
		"interior_array_layers": int(loader_res.get("interior_layers", 0)),
		"grand_flagship_halls": flagship_halls_summary,
		"modular_infra_spans": modular_spans_summary,
		"terrace_slabs": terrace_count,
		"water_planes": water_count,
		"road_meshes": int(road_stats.get("road_meshes", 0)),
		"road_segments": int(road_stats.get("road_segments", 0)),
		"plaza_meshes": int(plaza_stats.get("plaza_meshes", 0)),
		"plaza_rings": int(plaza_stats.get("plaza_rings", 0)),
		"retaining_wall_meshes": int(retaining_stats.get("wall_meshes", 0)),
		"street_relief": street_relief_metrics,
		"weather_condition": weather_condition,
		"quality_tier": quality_tier,
		"fixture_lights": fixture_stats,
		"all_weather_emissive": emissive_sync,
		"overhead_festoons": festoon_stats,
		"atmosphere_v2": atmosphere_summary,
		"horizon": horizon_summary,
		"cameras": cam_list.size(),
		"max_grounding_error_m": maxf(
			float(bld_stats.get("max_grounding_error_m", 0.0)),
			float(prop_stats.get("max_grounding_error_m", 0.0))
		),
		"elapsed_ms": snappedf(elapsed_ms, 0.1),
		"errors": errors,
	}

	root_node.set_meta("hydration_report", report)
	root_node.set_meta("street_relief_metrics", street_relief_metrics)
	root_node.set_meta("prop_instancing_report", prop_instancing_report)
	root_node.set_meta("modular_infra_spans", modular_spans_summary)
	_mounted_roots.append(root_node)
	_last_report = report
	return report


func get_last_report() -> Dictionary:
	return _last_report


## Cleanly frees a single mounted masterplan scene tree (orphan_delta == 0).
static func teardown_scene(scene_root: Node3D) -> void:
	if scene_root == null or not is_instance_valid(scene_root):
		return
	var mod_root: Node = scene_root.get_node_or_null("ModularInfraSpans")
	if mod_root != null and is_instance_valid(mod_root):
		var mod_children: Array[Node] = mod_root.get_children()
		for mod_ch: Node in mod_children:
			ModularSpanAssembler.teardown_span(mod_ch)
	var fest_root: Node = scene_root.get_node_or_null("OverheadFestoons")
	if fest_root != null and is_instance_valid(fest_root):
		for f_ch: Node in fest_root.get_children():
			if f_ch is MultiMeshInstance3D:
				var f_mmi: MultiMeshInstance3D = f_ch as MultiMeshInstance3D
				if f_mmi.multimesh != null:
					f_mmi.multimesh.mesh = null
					f_mmi.multimesh.instance_count = 0
					f_mmi.multimesh = null
				f_mmi.material_override = null
	GrandFlagshipHalls.teardown_flagship_halls(scene_root)
	var h_node: Node = scene_root.get_node_or_null("MasterplanHorizon")
	if h_node != null and is_instance_valid(h_node):
		if h_node.has_method("detach_from_world"):
			h_node.call("detach_from_world")
	var l_root: Node = scene_root.get_node_or_null("Lighting")
	if l_root != null:
		var wv2: Node = l_root.get_node_or_null("MasterplanAtmosphereV2")
		if wv2 != null and is_instance_valid(wv2) and wv2.has_method("shutdown"):
			wv2.call("shutdown")
		var wenv: WorldEnvironment = l_root.get_node_or_null("WorldEnvironment") as WorldEnvironment
		var sun: DirectionalLight3D = l_root.get_node_or_null("SunLight") as DirectionalLight3D
		if wenv != null or sun != null:
			SeedLightingFrame.clear_target_state(wenv, sun)
	if scene_root.get_parent() != null:
		scene_root.get_parent().remove_child(scene_root)
	scene_root.free()


## Frees all mounted scenes and releases every cached material, Texture2DArray,
## and SeedAssetHydrator cache so both `orphan_delta == 0` and `rid_delta == 0`.
func cleanup() -> void:
	for rn_v: Variant in _mounted_roots:
		if is_instance_valid(rn_v) and rn_v is Node3D:
			teardown_scene(rn_v as Node3D)
	_mounted_roots.clear()
	_surface_materials.clear()
	_emissive_material_pool.clear()
	_emissive_bindings.clear()
	_water_material = null
	_wall_lantern_material = null
	_pending_wall_lanterns.clear()
	_mesh_local_bounds_cache.clear()
	_terrace_elevation_rects.clear()
	_water_bed_rects.clear()
	_mod3b_spans_pack_cache.clear()
	if _asset_hydrator != null:
		_asset_hydrator.call("clear_cache")
		_asset_hydrator = null
	if _surface_loader != null:
		_surface_loader.set("surface_albedo", null)
		_surface_loader.set("surface_normal", null)
		_surface_loader.set("surface_ormh", null)
		_surface_loader = null
	if _facade_binding != null:
		_facade_binding.set("facade_albedo_array", null)
		_facade_binding.set("facade_normal_array", null)
		_facade_binding.set("facade_ormh_array", null)
		_facade_binding = null
	if _interior_binding != null:
		_interior_binding.set("interior_albedo_array", null)
		_interior_binding.set("interior_normal_array", null)
		_interior_binding.set("interior_ormh_array", null)
		_interior_binding = null
	_terrain_shader = null
	_last_report = {}


# ============================================================================
# 1. Lighting & Atmosphere Rig (Dual-Benchmark 6-Weather + Emissive Hooks)
# ============================================================================

func _build_lighting_rig(
	_masterplan: Dictionary,
	weather_condition: String = "noon_clear",
	quality_tier: String = "High",
	lighting_frame: Dictionary = {},
	options: Dictionary = {}
) -> Node3D:
	var lighting := Node3D.new()
	lighting.name = "Lighting"

	var sun := DirectionalLight3D.new()
	sun.name = "SunLight"
	var wenv := WorldEnvironment.new()
	wenv.name = "WorldEnvironment"
	var env := Environment.new()
	var sky := Sky.new()
	var psky := ProceduralSkyMaterial.new()
	sky.sky_material = psky
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	wenv.environment = env
	lighting.add_child(sun)
	lighting.add_child(wenv)

	if weather_condition == "night":
		# Keep ProceduralSkyMaterial on standalone masterplan night rig so both Godot Forward+
		# and SeedSceneSnapshotExporter read the exact deep coastal midnight indigo sky palette.
		var nf: Dictionary = lighting_frame if not lighting_frame.is_empty() else LightingFrame.resolve_v5_baseline_frame("night", quality_tier, {
			"sun_azimuth_degrees": 215.0,
		})
		LightingFrame.apply_lighting_frame(nf, sun, wenv, lighting, null)
		if wenv.environment != null:
			env = wenv.environment
		if env.sky == null:
			env.sky = sky
		env.sky.sky_material = psky
		psky.sky_top_color = Color(0.014, 0.030, 0.082)
		psky.sky_horizon_color = Color(0.042, 0.078, 0.165)
		psky.ground_horizon_color = Color(0.045, 0.068, 0.130)
		psky.ground_bottom_color = Color(0.024, 0.036, 0.068)
		env.ambient_light_color = Color(0.11, 0.18, 0.36)
		env.ambient_light_energy = 0.13
		env.fog_enabled = true
		env.volumetric_fog_enabled = false
		env.fog_density = 0.00058
		env.fog_light_color = Color(0.042, 0.075, 0.155)
		var ws := _MasterplanWeatherStateNode.new()
		ws.name = "MasterplanNightWeatherState"
		ws.wet_gloss_01 = 0.38
		ws.day_phase01 = 0.9375
		ws.everyday_weather = "Clear"
		lighting.add_child(ws)
		lighting.set_meta("weather_condition", weather_condition)
		lighting.set_meta("quality_tier", quality_tier)
		if bool(options.get("with_atmosphere_v2", true)):
			_attach_atmosphere_v2(lighting, _masterplan, sun, wenv, weather_condition, quality_tier, true)
		return lighting

	# Sun shining warmly from South-East-Up (basis.z = direction toward sun)
	# so north-facing cameras (01, 05, 06, 07, 08) & west/east vistas have crisp 3/4 relief shadows.
	var to_sun := Vector3(0.42, 0.72, 0.55).normalized()
	sun.transform = Transform3D(Basis.looking_at(-to_sun, Vector3.UP), Vector3.ZERO)
	sun.light_color = Color(1.0, 0.95, 0.87)
	sun.light_energy = 1.48
	sun.shadow_enabled = true
	sun.directional_shadow_max_distance = 650.0
	sun.directional_shadow_mode = DirectionalLight3D.SHADOW_PARALLEL_4_SPLITS

	psky.sky_top_color = Color(0.18, 0.43, 0.77)
	psky.sky_horizon_color = Color(0.75, 0.85, 0.93)
	psky.ground_horizon_color = Color(0.48, 0.54, 0.54)
	psky.ground_bottom_color = Color(0.24, 0.30, 0.33)
	env.ambient_light_source = Environment.AMBIENT_SOURCE_SKY
	env.ambient_light_color = Color(0.64, 0.73, 0.82)
	env.ambient_light_energy = 0.68
	env.ambient_light_sky_contribution = 0.76
	if ClassDB.class_has_integer_constant(&"Environment", &"TONE_MAPPER_AGX"):
		env.tonemap_mode = ClassDB.class_get_integer_constant(&"Environment", &"TONE_MAPPER_AGX")
	else:
		env.tonemap_mode = Environment.TONE_MAPPER_ACES
	env.tonemap_exposure = 1.04
	env.tonemap_white = 6.0
	env.fog_enabled = true
	env.fog_density = 0.00038
	env.fog_light_color = Color(0.72, 0.82, 0.91)

	# When an explicit non-default weather preset or SeedLightingFrame sync is requested,
	# drive DirectionalLight3D + WorldEnvironment directly through SeedLightingFrame.
	var use_frame_sync: bool = (weather_condition != "noon_clear") or bool(options.get("use_lighting_frame", false))
	if use_frame_sync:
		var eff_frame: Dictionary = lighting_frame if not lighting_frame.is_empty() else LightingFrame.resolve_dual_benchmark_frame(weather_condition, quality_tier)
		LightingFrame.apply_lighting_frame(eff_frame, sun, wenv, lighting, null)
	if bool(options.get("with_atmosphere_v2", true)):
		_attach_atmosphere_v2(lighting, _masterplan, sun, wenv, weather_condition, quality_tier, false)
	lighting.set_meta("weather_condition", weather_condition)
	lighting.set_meta("quality_tier", quality_tier)
	return lighting


static func _capital_biome_context(city_id: String) -> Dictionary:
	match city_id:
		"capital_ironthorn_frostgate":
			return {"biome_id": "alpine_snowpeak", "sub_biome_id": "alpine_frost_ridge", "alpine_sky": true}
		"capital_copperanvil_ironvein":
			return {"biome_id": "red_mesa", "sub_biome_id": "amber_canyon_badlands", "alpine_sky": false}
		"capital_emeraldbough_whitebirch":
			return {"biome_id": "silverwoods", "sub_biome_id": "birch_sunlit_grove", "alpine_sky": false}
		"capital_morningstar_dawncrest":
			return {"biome_id": "alluvial", "sub_biome_id": "dawncrest_alluvial_farmland", "alpine_sky": false}
		_:
			return {"biome_id": "coastal_bay", "sub_biome_id": "coastal_saltmarsh_harbor", "alpine_sky": false}


static func _map_weather_condition_to_v2(weather_condition: String) -> String:
	match weather_condition:
		"overcast":
			return "overcast"
		"overcast_rain", "rain":
			return "rain"
		"dusk":
			return "dusk"
		"night", "wet_night":
			return "night"
		"dawn_clear":
			return "dawn_clear"
		_:
			return "noon_clear"


func _attach_atmosphere_v2(
	lighting_root: Node3D,
	masterplan: Dictionary,
	sun: DirectionalLight3D,
	wenv: WorldEnvironment,
	weather_condition: String,
	quality_tier: String,
	preserve_night_sky: bool
) -> void:
	var weather_v2: Node3D = AtmosphereWeatherV2Script.new() as Node3D
	weather_v2.name = "MasterplanAtmosphereV2"
	weather_v2.set("quality_tier", quality_tier.to_lower())
	# Keep standalone masterplan sky/sun calibration intact unless weather_v2 explicitly applies a condition
	weather_v2.set("defer_lighting_apply", preserve_night_sky)
	var city_id: String = str(masterplan.get("cityId", "pilot_port_hydro_megacity"))
	var bctx: Dictionary = _capital_biome_context(city_id)
	if weather_v2.has_method("set_biome_context"):
		weather_v2.call("set_biome_context", bctx)
	if bool(bctx.get("alpine_sky", false)) and weather_v2.has_method("set_alpine_sky"):
		weather_v2.call("set_alpine_sky", true)
	weather_v2.call("attach_to_world", lighting_root, sun, wenv, [], [], [])
	var v2_cond: String = _map_weather_condition_to_v2(weather_condition)
	if not preserve_night_sky and weather_v2.has_method("apply_condition"):
		weather_v2.call("apply_condition", v2_cond, true)
	# Seamlessly pick up W2-01's get_sky_cloud_export_state() once merged, with safe fallback before merge
	var cloud_export: Dictionary = {}
	if weather_v2.has_method("get_sky_cloud_export_state"):
		var raw_export: Variant = weather_v2.call("get_sky_cloud_export_state")
		if raw_export is Dictionary:
			cloud_export = (raw_export as Dictionary).duplicate(true)
	if cloud_export.is_empty():
		var telem: Dictionary = weather_v2.call("get_weather_telemetry") as Dictionary if weather_v2.has_method("get_weather_telemetry") else {}
		cloud_export = {
			"cloud_cover": clampf(float(telem.get("sky_overcast_01", 0.36)), 0.0, 1.0),
			"cirrus_cover": 0.32 if v2_cond in ["noon_clear", "dawn_clear", "dusk"] else 0.14,
			"wind_offset": [0.0, 0.0],
			"rain_darkening": 0.55 if v2_cond == "rain" else 0.0,
			"aurora_strength": 0.35 if (bool(bctx.get("alpine_sky", false)) and v2_cond == "night") else 0.0,
			"ash_plume_strength": 0.0,
			"ash_plume_origin_xz": [0.0, 0.0],
			"moon_dir": [0.32, 0.78, -0.54],
			"moon_phase_01": 0.65,
		}
	lighting_root.set_meta("atmosphere_v2_attached", true)
	lighting_root.set_meta("sky_cloud_export_state", cloud_export)


func _mount_masterplan_horizon(
	masterplan: Dictionary,
	parent: Node3D,
	options: Dictionary
) -> Dictionary:
	var bounds: Array = masterplan.get("masterplanBoundsXZ", [-760.0, -1360.0, 680.0, 40.0]) as Array
	var cx: float = (float(bounds[0]) + float(bounds[2])) * 0.5 if bounds.size() == 4 else 0.0
	var cz: float = (float(bounds[1]) + float(bounds[3])) * 0.5 if bounds.size() == 4 else -520.0
	var cy: float = 20.0
	var plazas: Array = masterplan.get("plazas", []) as Array
	if not plazas.is_empty() and plazas[0] is Dictionary:
		var c3: Array = (plazas[0] as Dictionary).get("centerXYZ", [cx, cy, cz]) as Array
		if c3.size() >= 3:
			cx = float(c3[0])
			cy = float(c3[1])
			cz = float(c3[2])
	var half_span_m: float = 260.0
	if bounds.size() == 4:
		half_span_m = maxf(absf(float(bounds[2]) - float(bounds[0])), absf(float(bounds[3]) - float(bounds[1]))) * 0.42
	var ring0_outer_m: float = clampf(half_span_m, 160.0, 384.0)

	var horizon_node: Node = HorizonScript.new() as Node
	horizon_node.name = "MasterplanHorizon"
	parent.add_child(horizon_node)
	var cap_rects: Array = []
	if bounds.size() == 4:
		cap_rects.append({
			"x0": float(bounds[0]),
			"x1": float(bounds[2]),
			"z0": float(bounds[1]),
			"z1": float(bounds[3]),
			"y": cy,
		})
	var seed_val: int = int(options.get("world_seed", 202604))
	var res: Dictionary = horizon_node.call(
		"attach_to_world",
		horizon_node,
		seed_val,
		cap_rects,
		null,
		Vector3(cx, cy, cz),
		ring0_outer_m
	) as Dictionary
	var summary := {
		"attached": bool(res.get("attached", false)),
		"ok": bool(res.get("ok", false)),
		"ring_count": int(res.get("ring_count", 0)),
		"total_triangles": int(res.get("total_triangles", 0)),
		"total_vertices": int(res.get("total_vertices", 0)),
		"physics_activated": bool(res.get("physics_activated", false)),
		"max_horizon_radius_m": float(res.get("max_horizon_radius_m", 4500.0)),
	}
	horizon_node.set_meta("horizon_summary", summary)
	return summary


func _sample_capital_terrace_y(x: float, z: float, fallback_y: float = 0.0) -> float:
	var best_y: float = -INF
	var found_terrace: bool = false
	for r: Dictionary in _terrace_elevation_rects:
		if x >= float(r["x0"]) and x <= float(r["x1"]) and z >= float(r["z0"]) and z <= float(r["z1"]):
			var ry: float = float(r["y"])
			if not found_terrace or ry > best_y:
				best_y = ry
				found_terrace = true
	if found_terrace:
		return best_y
	for wr: Dictionary in _water_bed_rects:
		if x >= float(wr["x0"]) and x <= float(wr["x1"]) and z >= float(wr["z0"]) and z <= float(wr["z1"]):
			return float(wr["y"])
	# Nearest terrace within 6.0m fallback for pier probes straddling an outer curb edge
	var near_d2: float = 36.0
	var near_y: float = fallback_y
	for r: Dictionary in _terrace_elevation_rects:
		var cx: float = clampf(x, float(r["x0"]), float(r["x1"]))
		var cz: float = clampf(z, float(r["z0"]), float(r["z1"]))
		var d2: float = (x - cx) * (x - cx) + (z - cz) * (z - cz)
		if d2 < near_d2:
			near_d2 = d2
			near_y = float(r["y"])
	return near_y


func _load_mod3b_spans_pack() -> Dictionary:
	if not _mod3b_spans_pack_cache.is_empty():
		return _mod3b_spans_pack_cache
	if not FileAccess.file_exists(MOD3B_CAPITAL_SPANS_PATH):
		return {}
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(MOD3B_CAPITAL_SPANS_PATH))
	if parsed is Dictionary:
		_mod3b_spans_pack_cache = parsed as Dictionary
	return _mod3b_spans_pack_cache


func _build_modular_capital_spans(
	masterplan: Dictionary,
	root_node: Node3D,
	hydrator_obj: Object
) -> Dictionary:
	var city_id: String = str(masterplan.get("cityId", "pilot_port_hydro_megacity"))
	var pack: Dictionary = _load_mod3b_spans_pack()
	var capitals_map: Dictionary = pack.get("capitals", {}) as Dictionary
	var cap_cfg: Dictionary = capitals_map.get(city_id, {}) as Dictionary
	var culture_raw: String = str(cap_cfg.get("culture", city_id))
	var culture_id: String = ModularSpanAssembler.normalize_culture_id(culture_raw)
	var span_specs: Array = cap_cfg.get("spans", []) as Array

	var by_kind: Dictionary = {
		"wall_span": 0,
		"quay_span": 0,
		"arcade_span": 0,
		"stair_span": 0,
		"fence_span": 0,
	}
	var span_records: Array[Dictionary] = []
	var span_errors: Array[String] = []
	var total_modules: int = 0
	var total_draw_calls: int = 0
	var total_piers: int = 0
	var max_joint_gap_m: float = 0.0
	var max_pier_gap_m: float = 0.0
	var blocked_clearances: int = 0

	var spans_root := Node3D.new()
	spans_root.name = "ModularInfraSpans"
	spans_root.set_meta("city_id", city_id)
	spans_root.set_meta("culture_id", culture_id)
	root_node.add_child(spans_root)

	if pack.is_empty():
		span_errors.append("missing_mod3b_capital_spans_pack:" + MOD3B_CAPITAL_SPANS_PATH)

	for sp_raw: Variant in span_specs:
		if not (sp_raw is Dictionary):
			continue
		var sp: Dictionary = sp_raw as Dictionary
		var span_id: String = str(sp.get("id", "span_%d" % span_records.size()))
		var kit_kind: String = str(sp.get("kit_kind", "wall_span")).strip_edges().to_lower()
		var sp_opts: Dictionary = sp.get("options", {}) as Dictionary
		var pts_raw: Array = sp.get("points", []) as Array
		if pts_raw.size() < 2:
			span_errors.append("span %s has fewer than 2 points" % span_id)
			continue

		var kit_spec: Dictionary = ModularSpanAssembler.build_cultural_kit(kit_kind, culture_id, sp_opts)
		var deck_y_offset: float = 0.0
		var pieces_dict: Dictionary = kit_spec.get("pieces", {}) as Dictionary
		if kit_kind == "wall_span" and pieces_dict.has("curtain_mid"):
			deck_y_offset = float((pieces_dict["curtain_mid"] as Dictionary).get("deckY", 0.0))
		elif kit_kind == "arcade_span" and pieces_dict.has("mid_bay"):
			deck_y_offset = float((pieces_dict["mid_bay"] as Dictionary).get("deckY", 0.0))

		var pts_packed := PackedVector3Array()
		var fallback_y: float = INF
		for p_raw: Variant in pts_raw:
			if p_raw is Array and (p_raw as Array).size() >= 3:
				var pa: Array = p_raw as Array
				var py_base: float = float(pa[1])
				fallback_y = minf(fallback_y, py_base)
				pts_packed.append(Vector3(float(pa[0]), py_base + deck_y_offset, float(pa[2])))
		if not is_finite(fallback_y):
			fallback_y = 0.0

		var sampler_fn: Callable = func(sx: float, sz: float) -> float:
			return _sample_capital_terrace_y(sx, sz, fallback_y)
		var asm_opts: Dictionary = {
			"name": span_id,
			"hydrator": hydrator_obj,
			"allow_center_feature": bool(sp_opts.get("allow_center_feature", true)),
			"closed_loop": bool(sp_opts.get("closed_loop", false)),
			"surface_style_hint": culture_id,
		}
		var asm_res: Dictionary = ModularSpanAssembler.assemble_span(kit_spec, pts_packed, sampler_fn, asm_opts)
		var diag: Dictionary = asm_res.get("diagnostics", {}) as Dictionary
		var span_node: Node3D = asm_res.get("node", asm_res.get("root", null)) as Node3D
		if not bool(asm_res.get("ok", false)) or span_node == null:
			var errs_arr: Array = diag.get("errors", asm_res.get("errors", [])) as Array
			span_errors.append("assemble_span_failed:%s:%s" % [span_id, str(errs_arr)])
			if span_node != null and is_instance_valid(span_node):
				ModularSpanAssembler.teardown_span(span_node)
			continue

		span_node.set_meta("span_id", span_id)
		span_node.set_meta("kit_kind", kit_kind)
		span_node.set_meta("district", str(sp.get("district", "")))
		span_node.set_meta("culture_id", culture_id)
		spans_root.add_child(span_node)

		by_kind[kit_kind] = int(by_kind.get(kit_kind, 0)) + 1
		var mod_cnt: int = int(diag.get("module_count", 0))
		var dc_cnt: int = int(diag.get("visual_draw_calls", 0))
		var pier_cnt: int = int(diag.get("pier_count", 0))
		var j_gap: float = float(diag.get("max_joint_gap_m", 0.0))
		var p_gap: float = float(diag.get("max_pier_gap_m", 0.0))
		var blk_cnt: int = int(diag.get("blocked_clearances", 0))
		total_modules += mod_cnt
		total_draw_calls += dc_cnt
		total_piers += pier_cnt
		max_joint_gap_m = maxf(max_joint_gap_m, j_gap)
		max_pier_gap_m = maxf(max_pier_gap_m, p_gap)
		blocked_clearances += blk_cnt

		span_records.append({
			"id": span_id,
			"kit_kind": kit_kind,
			"kit_id": str(diag.get("kit_id", kit_spec.get("kit_id", ""))),
			"family": str(diag.get("family", "")),
			"district": str(sp.get("district", "")),
			"module_count": mod_cnt,
			"visual_draw_calls": dc_cnt,
			"pier_count": pier_cnt,
			"max_joint_gap_m": snappedf(j_gap, 0.0001),
			"max_pier_gap_m": snappedf(p_gap, 0.0001),
			"blocked_clearances": blk_cnt,
		})

	var summary: Dictionary = {
		"ok": span_errors.is_empty() and blocked_clearances == 0 and max_pier_gap_m <= 0.005,
		"city_id": city_id,
		"culture_id": culture_id,
		"span_count": span_records.size(),
		"by_kind": by_kind,
		"total_modules": total_modules,
		"total_visual_draw_calls": total_draw_calls,
		"total_piers": total_piers,
		"max_joint_gap_m": snappedf(max_joint_gap_m, 0.0001),
		"max_pier_gap_m": snappedf(max_pier_gap_m, 0.0001),
		"blocked_clearances": blocked_clearances,
		"spans": span_records,
		"errors": span_errors,
	}
	spans_root.set_meta("modular_infra_spans", summary)
	return summary


func _extract_live_building_obbs(
	masterplan: Dictionary,
	root_node: Node3D,
	buildings_root: Node3D
) -> Array[Dictionary]:
	var obbs: Array[Dictionary] = []
	var seen_ids: Dictionary = {}

	# 1. Extract exact world-space OBBs from every live hydrated GLB building node
	if buildings_root != null and is_instance_valid(buildings_root):
		for ch: Node in buildings_root.get_children():
			if not (ch is Node3D):
				continue
			var n3: Node3D = ch as Node3D
			var role: String = str(n3.get_meta("role", ""))
			var aid: String = str(n3.get_meta("entry_id", ""))
			if role == "grand_stair" or aid.contains("stair_spine"):
				continue
			var bid: String = str(n3.get_meta("masterplan_item_id", n3.name))
			var local_aabb: AABB = _get_or_compute_local_mesh_aabb(aid, n3) if not aid.is_empty() else _compute_subtree_local_aabb(n3)
			if local_aabb.size.x < 1.2 or local_aabb.size.z < 1.2 or local_aabb.size.y < 1.5:
				continue
			var lc: Vector3 = local_aabb.get_center()
			var wc: Vector3 = n3.transform * lc
			var ax := Vector2(n3.transform.basis.x.x, n3.transform.basis.x.z)
			var az := Vector2(n3.transform.basis.z.x, n3.transform.basis.z.z)
			if ax.length_squared() < 1e-6 or az.length_squared() < 1e-6:
				continue
			obbs.append({
				"id": bid,
				"cx": wc.x,
				"cz": wc.z,
				"min_y": n3.transform.origin.y + local_aabb.position.y,
				"max_y": n3.transform.origin.y + local_aabb.end.y,
				"hx": local_aabb.size.x * 0.5,
				"hz": local_aabb.size.z * 0.5,
				"ax": ax.normalized(),
				"az": az.normalized(),
			})
			seen_ids[bid] = true

	# 2. Extract live GrandFlagshipHalls shell OBBs so festoons anchor cleanly or clear them
	var fh_root: Node = root_node.get_node_or_null("GrandFlagshipHalls") if root_node != null else null
	if fh_root != null and is_instance_valid(fh_root):
		for ch: Node in fh_root.get_children():
			if not (ch is Node3D):
				continue
			var n3: Node3D = ch as Node3D
			var local_aabb: AABB = _compute_subtree_local_aabb(n3)
			if local_aabb.size.x < 2.0 or local_aabb.size.z < 2.0:
				continue
			var lc: Vector3 = local_aabb.get_center()
			var wc: Vector3 = n3.transform * lc
			var ax := Vector2(n3.transform.basis.x.x, n3.transform.basis.x.z)
			var az := Vector2(n3.transform.basis.z.x, n3.transform.basis.z.z)
			if ax.length_squared() < 1e-6 or az.length_squared() < 1e-6:
				continue
			obbs.append({
				"id": str(n3.name),
				"cx": wc.x,
				"cz": wc.z,
				"min_y": n3.transform.origin.y + local_aabb.position.y,
				"max_y": n3.transform.origin.y + local_aabb.end.y,
				"hx": local_aabb.size.x * 0.5,
				"hz": local_aabb.size.z * 0.5,
				"ax": ax.normalized(),
				"az": az.normalized(),
			})
			seen_ids[str(n3.name)] = true

	# 3. Masterplan fallback only for any building entry not already extracted live
	for b_raw: Variant in (masterplan.get("buildings", []) as Array):
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var bid: String = str(b.get("id", ""))
		if seen_ids.has(bid):
			continue
		if str(b.get("role", "")) == "grand_stair" or str(b.get("assetId", "")).contains("stair_spine"):
			continue
		var pos: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
		var fp: Array = b.get("footprintM", [6.0, 6.0, 8.0]) as Array
		if pos.size() < 3 or fp.size() < 3:
			continue
		if float(fp[0]) < 1.2 or float(fp[1]) < 1.2:
			continue
		var rot_b := Basis(Vector3.UP, deg_to_rad(float(b.get("yawDeg", 0.0))))
		obbs.append({
			"id": bid,
			"cx": float(pos[0]),
			"cz": float(pos[2]),
			"min_y": float(pos[1]),
			"max_y": float(pos[1]) + float(fp[2]),
			"hx": float(fp[0]) * 0.5,
			"hz": float(fp[1]) * 0.5,
			"ax": Vector2(rot_b.x.x, rot_b.x.z).normalized(),
			"az": Vector2(rot_b.z.x, rot_b.z.z).normalized(),
		})
	return obbs


static func _compute_subtree_local_aabb(root_n3: Node3D) -> AABB:
	var acc := AABB()
	var has_any: bool = false
	var stack: Array[Dictionary] = [{"node": root_n3, "xform": Transform3D.IDENTITY}]
	while not stack.is_empty():
		var item: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = item["node"] as Node
		var xf: Transform3D = item["xform"] as Transform3D
		if cur != root_n3 and cur is Node3D:
			var n3: Node3D = cur as Node3D
			if not n3.visible:
				continue
			xf = xf * n3.transform
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var maabb: AABB = mi.mesh.get_aabb()
				if maabb.size.length_squared() > 1e-8:
					var xaabb: AABB = _xform_aabb(xf, maabb)
					if not has_any:
						acc = xaabb
						has_any = true
					else:
						acc = acc.merge(xaabb)
		for ch: Node in cur.get_children():
			stack.append({"node": ch, "xform": xf})
	return acc


static func _point_clearance_to_obb(px: float, pz: float, py: float, obb: Dictionary) -> float:
	if py < float(obb["min_y"]) - 2.0 or py > float(obb["max_y"]) + 4.0:
		return INF
	var rx: float = px - float(obb["cx"])
	var rz: float = pz - float(obb["cz"])
	var ax: Vector2 = obb["ax"] as Vector2
	var az: Vector2 = obb["az"] as Vector2
	var lx: float = rx * ax.x + rz * ax.y
	var lz: float = rx * az.x + rz * az.y
	var ex: float = maxf(0.0, absf(lx) - float(obb["hx"]))
	var ez: float = maxf(0.0, absf(lz) - float(obb["hz"]))
	return Vector2(ex, ez).length()


static func _find_qualifying_wall_anchor(
	mid_xz: Vector2,
	dir_out: Vector2,
	nom_dist: float,
	min_hit_dist: float,
	anchor_y: float,
	obbs: Array[Dictionary],
	max_delta_m: float = 4.5
) -> Dictionary:
	var best_t: float = INF
	var best_res: Dictionary = {}
	for obb: Dictionary in obbs:
		var min_y: float = float(obb["min_y"])
		var max_y: float = float(obb["max_y"])
		if min_y > anchor_y or max_y < anchor_y + 0.65:
			continue
		var rx: float = mid_xz.x - float(obb["cx"])
		var rz: float = mid_xz.y - float(obb["cz"])
		var ax: Vector2 = obb["ax"] as Vector2
		var az: Vector2 = obb["az"] as Vector2
		var ox: float = rx * ax.x + rz * ax.y
		var oz: float = rx * az.x + rz * az.y
		var dx: float = dir_out.x * ax.x + dir_out.y * ax.y
		var dz: float = dir_out.x * az.x + dir_out.y * az.y
		var hx: float = float(obb["hx"])
		var hz: float = float(obb["hz"])

		var tx0: float = -1e9
		var tx1: float = 1e9
		if absf(dx) < 1e-6:
			if absf(ox) > hx:
				continue
		else:
			tx0 = (-hx - ox) / dx
			tx1 = (hx - ox) / dx
			if tx0 > tx1:
				var tmp_x: float = tx0
				tx0 = tx1
				tx1 = tmp_x

		var tz0: float = -1e9
		var tz1: float = 1e9
		if absf(dz) < 1e-6:
			if absf(oz) > hz:
				continue
		else:
			tz0 = (-hz - oz) / dz
			tz1 = (hz - oz) / dz
			if tz0 > tz1:
				var tmp_z: float = tz0
				tz0 = tz1
				tz1 = tmp_z

		var t_enter: float = maxf(tx0, tz0)
		var t_exit: float = minf(tx1, tz1)
		if t_exit < t_enter or t_enter < min_hit_dist:
			continue
		if absf(t_enter - nom_dist) > max_delta_m:
			continue

		var normal_3d: Vector3 = Vector3(-dir_out.x, 0.0, -dir_out.y)
		if tx0 >= tz0:
			var hit_z: float = oz + t_enter * dz
			if hz < 0.70 or absf(hit_z) > maxf(0.0, hz - 0.45):
				continue
			var sgn_x: float = -1.0 if dx > 0.0 else 1.0
			normal_3d = Vector3(ax.x * sgn_x, 0.0, ax.y * sgn_x).normalized()
		else:
			var hit_x: float = ox + t_enter * dx
			if hx < 0.70 or absf(hit_x) > maxf(0.0, hx - 0.45):
				continue
			var sgn_z: float = -1.0 if dz > 0.0 else 1.0
			normal_3d = Vector3(az.x * sgn_z, 0.0, az.y * sgn_z).normalized()

		if t_enter < best_t:
			best_t = t_enter
			var hit_xz: Vector2 = mid_xz + dir_out * t_enter
			best_res = {
				"anchor_type": "wall_bracket",
				"pos": Vector3(hit_xz.x, anchor_y, hit_xz.y),
				"normal": normal_3d,
				"building_id": str(obb["id"]),
				"ground_y": min_y,
				"max_y": max_y,
				"wall_dist_m": 0.0,
			}
	return best_res


func _is_point_clear_for_festoon_post(
	px: float,
	pz: float,
	ref_y: float,
	obbs: Array[Dictionary],
	roads: Array
) -> bool:
	# Strictly outside every building OBB by >= 0.75m
	for obb: Dictionary in obbs:
		if _point_clearance_to_obb(px, pz, ref_y, obb) < 0.75:
			return false
	# Strictly outside every road carriageway by >= road_w * 0.5 + 0.85m
	for r_raw: Variant in roads:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var rw: float = float(r.get("widthM", 12.0))
		var req_d: float = rw * 0.5 + 0.85
		var pts: Array = r.get("centerlineXYZ", []) as Array
		for i: int in range(pts.size() - 1):
			var a: Array = pts[i] as Array
			var b: Array = pts[i + 1] as Array
			if a.size() < 3 or b.size() < 3:
				continue
			if ref_y < minf(float(a[1]), float(b[1])) - 4.5 or ref_y > maxf(float(a[1]), float(b[1])) + 4.5:
				continue
			var nearest := Geometry2D.get_closest_point_to_segment(
				Vector2(px, pz),
				Vector2(float(a[0]), float(a[2])),
				Vector2(float(b[0]), float(b[2]))
			)
			if Vector2(px, pz).distance_to(nearest) < req_d - 0.01:
				return false
	return true


func _resolve_festoon_endpoint(
	mid_xz: Vector2,
	dir_out: Vector2,
	tangent_2d: Vector2,
	nom_dist: float,
	road_half_w: float,
	anchor_y: float,
	fallback_ground_y: float,
	obbs: Array[Dictionary],
	roads: Array
) -> Dictionary:
	# 1. Try snapping flush onto a real tall building wall within <= 4.5m of nominal endpoint
	var min_wall_dist: float = maxf(2.75, road_half_w - 1.5) if road_half_w > 0.0 else 2.5
	var wall_hit: Dictionary = _find_qualifying_wall_anchor(
		mid_xz, dir_out, nom_dist, min_wall_dist, anchor_y, obbs, 4.5
	)
	if not wall_hit.is_empty():
		return wall_hit

	# 2. Fallback: grounded wrought-iron anchor lamp post strictly outside road (>= road_w*0.5+0.85m)
	#    and strictly outside every building footprint (>= 0.75m margin).
	var min_post_dist: float = maxf(nom_dist, road_half_w + 0.85)
	var dist_nudges: Array[float] = [0.0, 0.9, 1.8, 2.8, 3.8, -0.8, 4.8]
	var tang_nudges: Array[float] = [0.0, 1.5, -1.5, 3.0, -3.0]
	var chosen_xz: Vector2 = mid_xz + dir_out * min_post_dist
	var found_clear: bool = false
	for tn: float in tang_nudges:
		for dn: float in dist_nudges:
			var cand_d: float = maxf(road_half_w + 0.85, min_post_dist + dn)
			var cand_xz: Vector2 = mid_xz + dir_out * cand_d + tangent_2d * tn
			if _is_point_clear_for_festoon_post(cand_xz.x, cand_xz.y, fallback_ground_y, obbs, roads):
				chosen_xz = cand_xz
				found_clear = true
				break
		if found_clear:
			break
	var ground_y: float = _sample_capital_terrace_y(chosen_xz.x, chosen_xz.y, fallback_ground_y)
	return {
		"anchor_type": "lamp_post",
		"pos": Vector3(chosen_xz.x, anchor_y, chosen_xz.y),
		"normal": Vector3(-dir_out.x, 0.0, -dir_out.y),
		"building_id": "",
		"ground_y": ground_y,
		"max_y": INF,
		"wall_dist_m": -1.0,
		"clear_verified": found_clear,
	}


func _build_overhead_festoons(
	masterplan: Dictionary,
	parent: Node3D,
	buildings_root: Node3D = null
) -> Dictionary:
	var city_id: String = str(masterplan.get("cityId", "pilot_port_hydro_megacity"))
	var roads: Array = masterplan.get("roads", []) as Array
	var obbs: Array[Dictionary] = _extract_live_building_obbs(masterplan, parent, buildings_root)
	var spans: Array[Dictionary] = []
	var span_idx: int = 0

	var finalize_span := func(
		sp_id: String,
		end_a: Dictionary,
		end_b: Dictionary,
		lantern_div: float,
		banner_div: float
	) -> Dictionary:
		var a: Vector3 = end_a["pos"] as Vector3
		var b: Vector3 = end_b["pos"] as Vector3
		var d_xz: float = Vector2(b.x - a.x, b.z - a.z).length()
		if d_xz < 5.5 or d_xz > 34.0:
			return {}
		var sag_m: float = clampf(0.48 + d_xz * 0.024, 0.45, 1.05)
		var g_a: float = float(end_a["ground_y"])
		var g_b: float = float(end_b["ground_y"])
		var req_low_y: float = maxf(g_a, g_b) + 4.35
		var cur_low_y: float = minf(a.y, b.y) - sag_m
		if cur_low_y < req_low_y:
			var shrink: float = minf(sag_m - 0.38, req_low_y - cur_low_y)
			if shrink > 0.0:
				sag_m -= shrink
				cur_low_y += shrink
			if cur_low_y < req_low_y:
				var lift: float = req_low_y - cur_low_y + 0.05
				if str(end_a["anchor_type"]) == "wall_bracket" and a.y + lift > float(end_a.get("max_y", INF)) - 0.65:
					return {}
				if str(end_b["anchor_type"]) == "wall_bracket" and b.y + lift > float(end_b.get("max_y", INF)) - 0.65:
					return {}
				a.y += lift
				b.y += lift
		return {
			"id": sp_id,
			"a": a,
			"b": b,
			"a_anchor_type": str(end_a["anchor_type"]),
			"b_anchor_type": str(end_b["anchor_type"]),
			"a_normal": end_a["normal"] as Vector3,
			"b_normal": end_b["normal"] as Vector3,
			"a_building_id": str(end_a["building_id"]),
			"b_building_id": str(end_b["building_id"]),
			"a_ground_y": g_a,
			"b_ground_y": g_b,
			"a_wall_dist_m": float(end_a["wall_dist_m"]),
			"b_wall_dist_m": float(end_b["wall_dist_m"]),
			"sag_m": sag_m,
			"lantern_count": clampi(int(floor(d_xz / lantern_div)), 3, 6),
			"banner_count": clampi(int(floor(d_xz / banner_div)), 3, 5),
			"kind": "combined",
		}

	# 1. Span overhead lantern cables & cultural heraldic banners along commercial, plaza, and quay roads
	for r_raw: Variant in roads:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var kind: String = str(r.get("kind", ""))
		if kind not in ["commercial_street", "plaza_connector", "quay_promenade", "terrace_avenue"]:
			continue
		var pts_raw: Array = r.get("centerlineXYZ", []) as Array
		if pts_raw.size() < 2:
			continue
		var road_w: float = float(r.get("widthM", 12.0))
		var road_hw: float = road_w * 0.5
		var half_span: float = clampf(road_hw + 0.90, 5.2, 10.5)
		var spacing_m: float = 18.0 if kind == "commercial_street" else 26.0
		var max_per_road: int = 8 if kind == "commercial_street" else 3
		var road_spans: int = 0

		for seg_i: int in range(pts_raw.size() - 1):
			if road_spans >= max_per_road:
				break
			var a_arr: Array = pts_raw[seg_i] as Array
			var b_arr: Array = pts_raw[seg_i + 1] as Array
			if a_arr.size() < 3 or b_arr.size() < 3:
				continue
			var p0 := Vector3(float(a_arr[0]), float(a_arr[1]), float(a_arr[2]))
			var p1 := Vector3(float(b_arr[0]), float(b_arr[1]), float(b_arr[2]))
			var seg_v := p1 - p0
			var seg_len: float = Vector2(seg_v.x, seg_v.z).length()
			if seg_len < 12.0:
				continue
			var dir2 := Vector2(seg_v.x, seg_v.z) / seg_len
			var right2 := Vector2(-dir2.y, dir2.x)
			var count_seg: int = clampi(int(floor(seg_len / spacing_m)), 1, max_per_road - road_spans)
			for k: int in range(count_seg):
				var t: float = (float(k) + 0.5) / float(count_seg)
				var base_mid: Vector3 = p0.lerp(p1, t)
				# Slide slightly along streetwall when nominal station lands on a low kiosk or alley gap
				var best_mid: Vector3 = base_mid
				var best_score: int = -1
				var slide_offsets: Array[float] = [0.0, 2.2, -2.2, 4.2, -4.2]
				for sl_m: float in slide_offsets:
					var st_t: float = clampf(t + sl_m / seg_len, 0.08, 0.92)
					var cand_mid: Vector3 = p0.lerp(p1, st_t)
					var cand_ay: float = cand_mid.y + 5.45
					var c_xz := Vector2(cand_mid.x, cand_mid.z)
					var min_wd: float = maxf(2.75, road_hw - 1.5)
					var wa: Dictionary = _find_qualifying_wall_anchor(c_xz, -right2, half_span, min_wd, cand_ay, obbs, 4.5)
					var wb: Dictionary = _find_qualifying_wall_anchor(c_xz, right2, half_span, min_wd, cand_ay, obbs, 4.5)
					var score: int = (1 if not wa.is_empty() else 0) + (1 if not wb.is_empty() else 0)
					if score > best_score:
						best_score = score
						best_mid = cand_mid
					if score == 2:
						break
				var ay: float = best_mid.y + 5.45
				var mid_xz := Vector2(best_mid.x, best_mid.z)
				var end_a: Dictionary = _resolve_festoon_endpoint(
					mid_xz, -right2, dir2, half_span, road_hw, ay, best_mid.y, obbs, roads
				)
				var end_b: Dictionary = _resolve_festoon_endpoint(
					mid_xz, right2, dir2, half_span, road_hw, ay, best_mid.y, obbs, roads
				)
				var sp_dict: Dictionary = finalize_span.call(
					"road_festoon_%s_%d" % [str(r.get("id", "r")), span_idx],
					end_a,
					end_b,
					3.2,
					3.8
				)
				if sp_dict.is_empty():
					continue
				spans.append(sp_dict)
				span_idx += 1
				road_spans += 1
				if spans.size() >= 28:
					break
			if spans.size() >= 28:
				break
		if spans.size() >= 28:
			break

	# 2. Add 2 diagonal/chord overhead festoon spans on each plaza's outer perimeter
	for pl_raw: Variant in (masterplan.get("plazas", []) as Array):
		if not (pl_raw is Dictionary):
			continue
		var pl: Dictionary = pl_raw as Dictionary
		var c_arr: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
		if c_arr.size() < 3:
			continue
		var cx: float = float(c_arr[0])
		var base_y: float = float(c_arr[1])
		var cy: float = base_y + 5.65
		var cz: float = float(c_arr[2])
		var rad: float = clampf(float(pl.get("outerRadiusM", 14.0)) * 0.92, 9.0, 15.0)
		for side_i: int in range(2):
			var sign_z: float = -1.0 if side_i == 0 else 1.0
			var chord_mid := Vector2(cx, cz + sign_z * rad * 0.52)
			var half_chord: float = rad * 0.85
			var end_a: Dictionary = _resolve_festoon_endpoint(
				chord_mid, Vector2(-1.0, 0.0), Vector2(0.0, 1.0), half_chord, 0.0, cy, base_y, obbs, roads
			)
			var end_b: Dictionary = _resolve_festoon_endpoint(
				chord_mid, Vector2(1.0, 0.0), Vector2(0.0, 1.0), half_chord, 0.0, cy, base_y, obbs, roads
			)
			var sp_pl: Dictionary = finalize_span.call(
				"plaza_festoon_%s_%d" % [str(pl.get("id", "pl")), side_i],
				end_a,
				end_b,
				4.2,
				4.4
			)
			if not sp_pl.is_empty():
				spans.append(sp_pl)

	return PlazaRuntime.build_overhead_festoon_spans(parent, spans, city_id, "OverheadFestoons")


## Applies any of the 6 dual-benchmark weather/time presets (`noon_clear`, `overcast`,
## `overcast_rain`, `dusk`, `night`, `wet_night`) to a hydrated capital scene, updating
## SunLight, WorldEnvironment, V2 surface wetness/roughness floors, lantern/shopfront
## emissive materials, and selective streetlamp/beacon point lights cohesively.
func apply_lighting_condition(
	scene_root: Node3D,
	weather_preset_id: String,
	quality_tier: String = "High",
	overrides: Dictionary = {}
) -> Dictionary:
	if scene_root == null or not is_instance_valid(scene_root):
		return {"ok": false, "error": "invalid_scene_root"}
	var norm_weather: String = LightingFrame.normalize_dual_benchmark_weather_id(weather_preset_id)
	var norm_tier: String = LightingFrame.normalize_quality_tier(quality_tier)
	var frame: Dictionary = LightingFrame.resolve_dual_benchmark_frame(norm_weather, norm_tier, overrides)
	_active_lighting_baseline = norm_weather

	var lighting_root: Node = scene_root.get_node_or_null("Lighting")
	var lighting_applied: bool = false
	if lighting_root != null:
		var sun: DirectionalLight3D = lighting_root.get_node_or_null("SunLight") as DirectionalLight3D
		var wenv: WorldEnvironment = lighting_root.get_node_or_null("WorldEnvironment") as WorldEnvironment
		var wv2: Node = lighting_root.get_node_or_null("MasterplanAtmosphereV2")
		if wv2 != null and is_instance_valid(wv2):
			if wv2.has_method("set_quality_tier"):
				wv2.call("set_quality_tier", norm_tier)
			if wv2.has_method("apply_condition"):
				wv2.call("apply_condition", _map_weather_condition_to_v2(norm_weather), true)
		if sun != null and wenv != null:
			var res: Dictionary = LightingFrame.apply_lighting_frame(frame, sun, wenv, lighting_root, null)
			lighting_applied = bool(res.get("ok", false))
		lighting_root.set_meta("weather_condition", norm_weather)
		lighting_root.set_meta("quality_tier", norm_tier)

	scene_root.set_meta("weather_condition", norm_weather)
	scene_root.set_meta("lighting_baseline", norm_weather)
	scene_root.set_meta("quality_tier", norm_tier)
	var sync_res: Dictionary = _apply_emissive_and_surface_weather(scene_root, frame)
	return {
		"ok": true,
		"weather_preset_id": norm_weather,
		"quality_tier": norm_tier,
		"lighting_applied": lighting_applied,
		"emissive": frame.get("emissive", {}),
		"surface_calibration": (frame.get("calibration", {}) as Dictionary).get("surface_calibration", {}),
		"sync": sync_res,
		"frame_signature": str(frame.get("frame_signature", "")),
	}


func _build_accent_fixture_lights(
	masterplan: Dictionary,
	lighting_frame: Dictionary = {},
	quality_tier: String = "High"
) -> Dictionary:
	var fixtures := Node3D.new()
	fixtures.name = "AccentFixtures"
	var em_prof: Dictionary = lighting_frame.get("emissive", LightingFrame.get_all_weather_emissive_profile("noon_clear")) as Dictionary
	var light_power: float = float(em_prof.get("fixture_light_power", 0.0))
	var vol_energy: float = float(em_prof.get("fixture_volumetric_energy", 0.0))
	var lift_mult: float = clampf(float(em_prof.get("lantern_lift_multiplier", 1.0)), 0.0, 2.25)
	var is_night_baseline: bool = (str(em_prof.get("weather_preset_id", "")) == "night") or (_active_lighting_baseline == "night")
	var qp: Dictionary = SeedQualityProfile.get_profile(quality_tier)
	var shadow_cap: int = clampi(int(qp.get("fixture_shadow_lights_max", 0)), 0, 4)

	var primary_center := Vector3.ZERO
	var plazas: Array = masterplan.get("plazas", []) as Array
	if not plazas.is_empty() and plazas[0] is Dictionary:
		var c_arr: Array = (plazas[0] as Dictionary).get("centerXYZ", [0.0, 0.0, 0.0]) as Array
		if c_arr.size() >= 3:
			primary_center = Vector3(float(c_arr[0]), float(c_arr[1]), float(c_arr[2]))

	var beacon_count: int = 0
	var lamp_count: int = 0
	var shop_count: int = 0
	var placed_lamp_xz: Array[Vector2] = []
	var primary_lights: Array[OmniLight3D] = []
	var max_night_lights: int = 96

	for p_raw: Variant in (masterplan.get("props", []) as Array):
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		var role: String = str(p.get("propRole", ""))
		var pos: Array = p.get("posM", [0.0, 0.0, 0.0]) as Array
		if pos.size() < 3:
			continue
		var fp: Array = p.get("footprintM", [1.0, 1.0, 2.0]) as Array
		var h_m: float = float(fp[2]) if fp.size() >= 3 else 2.0
		var pid: String = str(p.get("id", "light_%d" % (beacon_count + lamp_count + shop_count)))
		var wpos := Vector3(float(pos[0]), float(pos[1]) + h_m + 0.35, float(pos[2]))

		if is_night_baseline:
			if role != "gate_brazier" and role != "harbor_beacon" and role != "streetlamp":
				continue
			if (beacon_count + lamp_count) >= max_night_lights:
				break
			var omni_n := OmniLight3D.new()
			omni_n.name = "Fixture_%s" % pid
			omni_n.position = wpos
			omni_n.light_color = Color(1.0, 0.66, 0.25) if role == "streetlamp" else Color(1.0, 0.60, 0.22)
			var night_e: float = 6.2 if role == "harbor_beacon" else (5.6 if role == "gate_brazier" else 5.4)
			var night_r: float = 24.0 if role == "harbor_beacon" else 19.5
			omni_n.light_energy = night_e
			omni_n.omni_range = night_r
			omni_n.omni_attenuation = 1.12
			omni_n.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
			omni_n.shadow_enabled = false
			omni_n.light_volumetric_fog_energy = clampf(vol_energy, 0.0, 1.10)
			var sock: String = "lantern_wick" if role == "streetlamp" else "flame_core"
			omni_n.set_meta("fixture_id", pid)
			omni_n.set_meta("fixture_socket_id", sock)
			omni_n.set_meta("fixture_socket_key", "masterplan/%s/%s" % [pid, sock])
			omni_n.set_meta("fixture_hierarchy_role", "primary_street")
			omni_n.set_meta("fixture_base_energy", night_e)
			omni_n.set_meta("fixture_base_range", night_r)
			omni_n.set_meta("fixture_night_calibrated", true)
			fixtures.add_child(omni_n)
			primary_lights.append(omni_n)
			if role == "streetlamp":
				lamp_count += 1
			else:
				beacon_count += 1
			continue

		if role == "gate_brazier" or role == "harbor_beacon":
			if beacon_count >= MAX_BEACON_BRAZIER_LIGHTS:
				continue
			var base_e: float = 1.85 if role == "harbor_beacon" else 1.45
			var base_r: float = 12.5 if role == "harbor_beacon" else 9.0
			var omni := _make_capital_fixture_omni(
				"Fixture_%s" % pid,
				wpos,
				Color(1.0, 0.74, 0.38),
				base_e,
				base_r,
				pid,
				"flame_core",
				"primary_street",
				light_power,
				vol_energy,
				lift_mult
			)
			fixtures.add_child(omni)
			primary_lights.append(omni)
			beacon_count += 1
		elif role == "streetlamp":
			if lamp_count >= MAX_STREETLAMP_LIGHTS:
				continue
			var p2 := Vector2(wpos.x, wpos.z)
			var too_close: bool = false
			for existing_p: Vector2 in placed_lamp_xz:
				if p2.distance_squared_to(existing_p) < STREETLAMP_LIGHT_MIN_SPACING_M * STREETLAMP_LIGHT_MIN_SPACING_M:
					too_close = true
					break
			if too_close:
				continue
			placed_lamp_xz.append(p2)
			var lamp_pos := Vector3(float(pos[0]), float(pos[1]) + maxf(h_m - 0.15, 2.35), float(pos[2]))
			var omni_l := _make_capital_fixture_omni(
				"StreetLamp_%s" % pid,
				lamp_pos,
				Color(1.0, 0.78, 0.44),
				1.65,
				11.0,
				pid,
				"lantern_wick",
				"primary_street",
				light_power,
				vol_energy,
				lift_mult
			)
			fixtures.add_child(omni_l)
			primary_lights.append(omni_l)
			lamp_count += 1
		elif role == "shopfront_display":
			if shop_count >= MAX_SHOPFRONT_LIGHTS:
				continue
			var shop_pos := Vector3(float(pos[0]), float(pos[1]) + clampf(h_m + 0.4, 1.4, 2.4), float(pos[2]))
			var shop_power: float = maxf(light_power, float(em_prof.get("shopfront_emissive_boost", 0.0)) * 0.65)
			var omni_s := _make_capital_fixture_omni(
				"ShopfrontGlow_%s" % pid,
				shop_pos,
				Color(1.0, 0.72, 0.34),
				1.10,
				7.5,
				pid,
				"shopfront_spill",
				"shopfront_window",
				shop_power,
				0.0,
				1.0
			)
			fixtures.add_child(omni_s)
			shop_count += 1

	# Enforce selective dual-paraboloid shadows strictly within quality-tier budget
	var shadow_casters: int = 0
	if shadow_cap > 0 and not primary_lights.is_empty():
		primary_lights.sort_custom(func(a: OmniLight3D, b: OmniLight3D) -> bool:
			return a.position.distance_squared_to(primary_center) < b.position.distance_squared_to(primary_center)
		)
		for idx: int in range(mini(shadow_cap, primary_lights.size())):
			var sl: OmniLight3D = primary_lights[idx]
			sl.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
			sl.shadow_enabled = (sl.visible and sl.light_energy > 0.01)
			sl.set_meta("selective_shadow_slot", true)
			if sl.shadow_enabled:
				shadow_casters += 1

	var total_lights: int = beacon_count + lamp_count + shop_count
	if total_lights == 0:
		fixtures.free()
		return {
			"root": null,
			"stats": {
				"count": 0,
				"shadow_casters": 0,
				"shadow_cap": shadow_cap,
				"streetlamp_lights": 0,
				"beacon_brazier_lights": 0,
				"shopfront_lights": 0,
			},
		}
	return {
		"root": fixtures,
		"stats": {
			"count": total_lights,
			"shadow_casters": shadow_casters,
			"shadow_cap": shadow_cap,
			"streetlamp_lights": lamp_count,
			"beacon_brazier_lights": beacon_count,
			"shopfront_lights": shop_count,
		},
	}


static func _make_capital_fixture_omni(
	node_name: String,
	pos: Vector3,
	col: Color,
	base_energy: float,
	base_range: float,
	fixture_id: String,
	socket_id: String,
	hierarchy_role: String,
	power_01: float,
	vol_energy: float,
	lift_mult: float
) -> OmniLight3D:
	var omni := OmniLight3D.new()
	omni.name = node_name
	omni.position = pos
	omni.light_color = col
	omni.omni_range = base_range
	omni.omni_shadow_mode = OmniLight3D.SHADOW_DUAL_PARABOLOID
	omni.shadow_enabled = false
	var eff_power: float = clampf(power_01, 0.0, 1.5)
	var is_active: bool = eff_power > 0.05
	omni.visible = is_active
	omni.light_energy = base_energy * eff_power * maxf(lift_mult * 0.65, 0.55) if is_active else 0.0
	omni.light_volumetric_fog_energy = clampf(vol_energy, 0.0, 1.10) if (is_active and hierarchy_role == "primary_street") else 0.0
	omni.set_meta("fixture_id", fixture_id)
	omni.set_meta("fixture_socket_id", socket_id)
	omni.set_meta("fixture_socket_key", "masterplan/%s/%s" % [fixture_id, socket_id])
	omni.set_meta("fixture_hierarchy_role", hierarchy_role)
	omni.set_meta("fixture_base_energy", base_energy)
	omni.set_meta("fixture_base_range", base_range)
	return omni


func _apply_emissive_and_surface_weather(scene_root: Node3D, lighting_frame: Dictionary) -> Dictionary:
	var em_prof: Dictionary = lighting_frame.get("emissive", LightingFrame.get_all_weather_emissive_profile("noon_clear")) as Dictionary
	var intent_d: Dictionary = lighting_frame.get("intent", {}) as Dictionary
	var cal_d: Dictionary = lighting_frame.get("calibration", {}) as Dictionary
	var surf_cal: Dictionary = cal_d.get("surface_calibration", {}) as Dictionary
	var metrics_d: Dictionary = lighting_frame.get("metrics", {}) as Dictionary

	var wetness_01: float = clampf(float(intent_d.get("wetness", 0.0)), 0.0, 1.0)
	if str(em_prof.get("weather_preset_id", "")) == "night":
		wetness_01 = maxf(wetness_01, 0.34)
	var rain_01: float = clampf(float(intent_d.get("rain_intensity", 0.0)), 0.0, 1.0)
	var puddle_01: float = clampf(float(surf_cal.get("puddle_mask_strength", 0.0)), 0.0, 0.85)
	var day_fac: float = clampf(float(metrics_d.get("daylight_factor", 1.0)), 0.0, 1.0)
	var exposure_v: float = clampf(float((lighting_frame.get("tonemap", {}) as Dictionary).get("exposure", 1.0)), 0.2, 2.5)
	var lantern_boost: float = float(em_prof.get("lantern_emissive_boost", 0.0))
	var shop_boost: float = float(em_prof.get("shopfront_emissive_boost", 0.14))
	var win_boost: float = float(em_prof.get("window_emissive_boost", 0.10))
	var overcast_win_boost: float = float(em_prof.get("overcast_window_emissive_boost", 0.0))
	var light_power: float = float(em_prof.get("fixture_light_power", 0.0))
	var vol_energy: float = float(em_prof.get("fixture_volumetric_energy", 0.0))
	var lift_mult: float = clampf(float(em_prof.get("lantern_lift_multiplier", 1.0)), 0.0, 2.2)

	# 1. Sync V2 surface ShaderMaterials (wetness, puddle fill, non-puddle/puddle roughness floors)
	var surfaces_updated: int = 0
	for mat_v: Variant in _surface_materials.values():
		if mat_v is ShaderMaterial:
			var sm: ShaderMaterial = mat_v as ShaderMaterial
			sm.set_shader_parameter("wetness_global", wetness_01)
			sm.set_shader_parameter("puddle_fill_01", puddle_01)
			sm.set_shader_parameter("rain_intensity_01", rain_01)
			sm.set_shader_parameter("seed_vr_wet_roughness_floor", LightingFrame.WET_SURFACE_ROUGHNESS_FLOOR)
			sm.set_shader_parameter("seed_vr_puddle_roughness_floor", LightingFrame.PUDDLE_WATER_ROUGHNESS_FLOOR)
			sm.set_shader_parameter("seed_vr_ao_light_affect_max", LightingFrame.TEARDOWN_VOXEL_AO_LIGHT_AFFECT_MAX)
			surfaces_updated += 1

	# 2. Sync pooled street-lantern & shopfront emissive materials
	var emissives_updated: int = 0
	for rec: Dictionary in _emissive_bindings:
		var group_kind: String = str(rec.get("group", "lantern"))
		var base_strength: float = float(rec.get("base_strength", 2.0))
		var mult: float = maxf(lantern_boost, 0.48) if group_kind == "wall_sconce" else (lantern_boost if group_kind == "lantern" else maxf(shop_boost, win_boost))
		var mat_obj: Variant = rec.get("material", null)
		if mat_obj is ShaderMaterial:
			var shm: ShaderMaterial = mat_obj as ShaderMaterial
			shm.set_shader_parameter("emissive_strength", base_strength * mult)
			shm.set_shader_parameter("wetness_factor", wetness_01)
			shm.set_shader_parameter("daylight_factor", day_fac)
			shm.set_shader_parameter("exposure_factor", exposure_v)
			shm.set_shader_parameter("seed_vr_wet_roughness_floor", LightingFrame.WET_SURFACE_ROUGHNESS_FLOOR)
			shm.set_shader_parameter("seed_vr_puddle_roughness_floor", LightingFrame.PUDDLE_WATER_ROUGHNESS_FLOOR)
			emissives_updated += 1
		elif mat_obj is StandardMaterial3D:
			var stdm: StandardMaterial3D = mat_obj as StandardMaterial3D
			stdm.emission_enabled = mult > 0.02
			stdm.emission_energy_multiplier = base_strength * mult
			emissives_updated += 1

	# 3. Sync mounted AccentFixtures OmniLight3D intensities & selective shadows
	var active_lights: int = 0
	var active_shadows: int = 0
	var fixtures_root: Node = scene_root.get_node_or_null("AccentFixtures") if scene_root != null else null
	if fixtures_root != null:
		for ch: Node in fixtures_root.get_children():
			if not (ch is OmniLight3D):
				continue
			var omni: OmniLight3D = ch as OmniLight3D
			var hrole: String = str(omni.get_meta("fixture_hierarchy_role", "primary_street"))
			var base_e: float = float(omni.get_meta("fixture_base_energy", 1.5))
			var eff_p: float = light_power if hrole == "primary_street" else maxf(light_power, shop_boost * 0.65)
			var on: bool = eff_p > 0.05
			omni.visible = on
			if on and bool(omni.get_meta("fixture_night_calibrated", false)) and str(em_prof.get("weather_preset_id", "")) == "night":
				omni.light_energy = base_e
			else:
				omni.light_energy = base_e * eff_p * (maxf(lift_mult * 0.65, 0.55) if hrole == "primary_street" else 1.0) if on else 0.0
			omni.light_volumetric_fog_energy = clampf(vol_energy, 0.0, 1.10) if (on and hrole == "primary_street") else 0.0
			var has_shadow_slot: bool = bool(omni.get_meta("selective_shadow_slot", false))
			omni.shadow_enabled = on and has_shadow_slot and (hrole == "primary_street")
			if on:
				active_lights += 1
			if omni.shadow_enabled:
				active_shadows += 1

	return {
		"weather_preset_id": str(em_prof.get("weather_preset_id", "noon_clear")),
		"overcast_window_emissive_boost": overcast_win_boost,
		"lantern_emissive_boost": lantern_boost,
		"shopfront_emissive_boost": shop_boost,
		"fixture_light_power": light_power,
		"surfaces_updated": surfaces_updated,
		"emissive_materials_updated": emissives_updated,
		"active_fixture_lights": active_lights,
		"active_fixture_shadows": active_shadows,
	}


# ============================================================================
# 2. Coastal Water Plane
# ============================================================================

func _build_coastal_water(masterplan: Dictionary) -> Node3D:
	var city_id: String = str(masterplan.get("cityId", ""))
	if city_id == "capital_morningstar_dawncrest":
		_water_bed_rects.append({"x0": 3640.0, "x1": 4400.0, "z0": 1060.0, "z1": 1260.0, "y": 10.22})
		var wr_ms := Node3D.new()
		wr_ms.name = "Water"
		wr_ms.add_child(_create_water_rect_mesh(
			"Water_DawnwaterRiver",
			3640.0, 4400.0, 1060.0, 1260.0, 13.72,
			Color(0.11, 0.36, 0.44, 1.0), Color(0.08, 0.28, 0.39, 1.0),
			"masterplan_water:dawnwater_river"
		))
		return wr_ms
	if city_id == "capital_emeraldbough_whitebirch":
		_water_bed_rects.append({"x0": 4348.0, "x1": 4436.0, "z0": -2066.0, "z1": -1990.0, "y": 52.12})
		_water_bed_rects.append({"x0": 4424.0, "x1": 4454.0, "z0": -2164.0, "z1": -2142.0, "y": 64.85})
		var wr_eb := Node3D.new()
		wr_eb.name = "Water"
		wr_eb.add_child(_create_water_rect_mesh(
			"Water_SilverbrookCanal",
			4348.0, 4436.0, -2066.0, -1990.0, 55.62,
			Color(0.10, 0.39, 0.42, 1.0), Color(0.07, 0.30, 0.35, 1.0),
			"masterplan_water:silverbrook_canal"
		))
		wr_eb.add_child(_create_water_rect_mesh(
			"Water_MoonwellBasin",
			4424.0, 4454.0, -2164.0, -2142.0, 67.35,
			Color(0.14, 0.46, 0.52, 1.0), Color(0.10, 0.36, 0.45, 1.0),
			"masterplan_water:moonwell_basin"
		))
		return wr_eb

	var min_elev: float = INF
	for d_raw: Variant in (masterplan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var band: Array = (d_raw as Dictionary).get("elevationBandM", [100.0, 100.0]) as Array
			if band.size() >= 1:
				min_elev = minf(min_elev, float(band[0]))
	if min_elev > 4.0:
		return null

	var bounds: Array = masterplan.get("masterplanBoundsXZ", [-760.0, -1360.0, 680.0, 40.0]) as Array
	var x0: float = float(bounds[0]) - 640.0
	var x1: float = float(bounds[2]) + 640.0
	var z_north: float = -340.0
	var z_south: float = float(bounds[3]) + 520.0
	_water_bed_rects.append({"x0": x0, "x1": x1, "z0": z_north, "z1": z_south, "y": HARBOR_WATER_Y_M - 3.5})

	var water_root := Node3D.new()
	water_root.name = "Water"

	# Subdivided water grid so near-plane clipping and color gradient stay crisp.
	var nx: int = 24
	var nz: int = 16
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()

	for iz: int in range(nz + 1):
		var tz: float = float(iz) / float(nz)
		var wz: float = lerpf(z_north, z_south, tz)
		# Deeper sapphire further south into open sea, turquoise-teal inside inner harbor
		var depth_t: float = clampf((wz + 260.0) / 340.0, 0.0, 1.0)
		var col := Color(
			lerpf(0.11, 0.05, depth_t),
			lerpf(0.32, 0.19, depth_t),
			lerpf(0.42, 0.32, depth_t),
			1.0
		)
		for ix: int in range(nx + 1):
			var tx: float = float(ix) / float(nx)
			var wx: float = lerpf(x0, x1, tx)
			positions.append(Vector3(wx, HARBOR_WATER_Y_M, wz))
			normals.append(Vector3.UP)
			colors.append(col)
			uvs.append(Vector2(wx * 0.025, wz * 0.025))

	for iz: int in range(nz):
		for ix: int in range(nx):
			var i00: int = iz * (nx + 1) + ix
			var i10: int = i00 + 1
			var i01: int = i00 + (nx + 1)
			var i11: int = i01 + 1
			indices.append(i00)
			indices.append(i10)
			indices.append(i11)
			indices.append(i00)
			indices.append(i11)
			indices.append(i01)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _get_water_material())

	var mi := MeshInstance3D.new()
	mi.name = "Water_HarborBasin"
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("is_water_surface", true)
	mi.set_meta("mesh_source", "masterplan_water")
	mi.set_meta("chunk_coord", Vector2i(0, 0))
	mi.set_meta("surface_zone", "water")
	mi.set_meta("owner_id", "masterplan_water:harbor_basin")
	water_root.add_child(mi)
	return water_root


func _create_water_rect_mesh(
	node_name: String,
	x0: float,
	x1: float,
	z0: float,
	z1: float,
	water_y: float,
	col_near: Color,
	col_far: Color,
	owner_id: String
) -> MeshInstance3D:
	var nx: int = 12
	var nz: int = 8
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var colors := PackedColorArray()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()
	for iz: int in range(nz + 1):
		var tz: float = float(iz) / float(nz)
		var wz: float = lerpf(z0, z1, tz)
		var col: Color = col_near.lerp(col_far, tz)
		for ix: int in range(nx + 1):
			var tx: float = float(ix) / float(nx)
			var wx: float = lerpf(x0, x1, tx)
			positions.append(Vector3(wx, water_y, wz))
			normals.append(Vector3.UP)
			colors.append(col)
			uvs.append(Vector2(wx * 0.03, wz * 0.03))
	for iz: int in range(nz):
		for ix: int in range(nx):
			var i00: int = iz * (nx + 1) + ix
			var i10: int = i00 + 1
			var i01: int = i00 + (nx + 1)
			var i11: int = i01 + 1
			indices.append(i00)
			indices.append(i10)
			indices.append(i11)
			indices.append(i00)
			indices.append(i11)
			indices.append(i01)
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_COLOR] = colors
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _get_water_material())
	var mi := MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("is_water_surface", true)
	mi.set_meta("mesh_source", "masterplan_water")
	mi.set_meta("chunk_coord", Vector2i(int(floor((x0 + x1) * 0.5 / 32.0)), int(floor((z0 + z1) * 0.5 / 32.0))))
	mi.set_meta("surface_zone", "water")
	mi.set_meta("owner_id", owner_id)
	return mi


# ============================================================================
# 3. Stepped District Ground Terraces & Hillside Backdrop (V5-02 PBR)
# ============================================================================

## Returns biome- and polity-matched retaining/terrace masonry profile for each capital.
func _get_capital_masonry_profile(city_id: String, facade_layer: int) -> Dictionary:
	if city_id == "capital_ironthorn_frostgate":
		return {
			"use_biome_profile": true,
			"articulate_v6_relief": true,
			"wall_pri": 16,
			"wall_sec": 19,
			"wall_tint": Color(0.56, 0.60, 0.66, 0.24),
			"wall_alt_tint": Color(0.62, 0.66, 0.72, 0.20),
			"plinth_pri": 16,
			"plinth_sec": 3,
			"plinth_tint": Color(0.44, 0.48, 0.54, 0.30),
			"pilaster_pri": 19,
			"pilaster_sec": 12,
			"pilaster_tint": Color(0.70, 0.74, 0.80, 0.16),
			"recess_pri": 16,
			"recess_sec": 12,
			"recess_tint": Color(0.28, 0.31, 0.36, 0.34),
			"stringcourse_pri": 12,
			"stringcourse_sec": 16,
			"stringcourse_tint": Color(0.76, 0.80, 0.86, 0.14),
			"coping_pri": 12,
			"coping_sec": 6,
			"coping_tint": Color(0.94, 0.97, 1.00, 0.10),
			"parapet_wall_pri": 16,
			"parapet_wall_sec": 19,
			"parapet_wall_tint": Color(0.58, 0.62, 0.68, 0.20),
			"parapet_cap_pri": 12,
			"parapet_cap_sec": 6,
			"parapet_cap_tint": Color(0.94, 0.97, 1.00, 0.10),
			"viaduct_pri": 16,
			"viaduct_sec": 19,
			"viaduct_tint": Color(0.55, 0.58, 0.64, 0.22),
			"foliage_tint": Color(0.42, 0.54, 0.46, 0.18),
			"soil_tint": Color(0.36, 0.34, 0.32, 0.26),
			"pier_spacing_m": 5.2,
			"arch_style": "pointed",
			"has_crenellations": true,
			"snow_caps": true,
			"heavy_moss": false,
			"facade_layer": facade_layer if facade_layer in [1, 2, 7, 8, 11, 15] else 15,
		}
	if city_id == "capital_copperanvil_ironvein":
		return {
			"use_biome_profile": true,
			"articulate_v6_relief": true,
			"wall_pri": 16,
			"wall_sec": 12,
			"wall_tint": Color(0.58, 0.54, 0.52, 0.24),
			"wall_alt_tint": Color(0.64, 0.60, 0.56, 0.20),
			"plinth_pri": 16,
			"plinth_sec": 11,
			"plinth_tint": Color(0.44, 0.42, 0.44, 0.28),
			"pilaster_pri": 19,
			"pilaster_sec": 12,
			"pilaster_tint": Color(0.73, 0.68, 0.62, 0.16),
			"recess_pri": 16,
			"recess_sec": 12,
			"recess_tint": Color(0.26, 0.24, 0.25, 0.36),
			"stringcourse_pri": 11,
			"stringcourse_sec": 16,
			"stringcourse_tint": Color(0.46, 0.44, 0.47, 0.24),
			"coping_pri": 12,
			"coping_sec": 6,
			"coping_tint": Color(0.86, 0.79, 0.68, 0.14),
			"parapet_wall_pri": 16,
			"parapet_wall_sec": 12,
			"parapet_wall_tint": Color(0.60, 0.57, 0.55, 0.20),
			"parapet_cap_pri": 12,
			"parapet_cap_sec": 6,
			"parapet_cap_tint": Color(0.85, 0.78, 0.68, 0.14),
			"viaduct_pri": 16,
			"viaduct_sec": 12,
			"viaduct_tint": Color(0.60, 0.57, 0.55, 0.22),
			"foliage_tint": Color(0.46, 0.46, 0.26, 0.22),
			"soil_tint": Color(0.36, 0.28, 0.22, 0.26),
			"pier_spacing_m": 5.4,
			"arch_style": "corbelled",
			"has_crenellations": true,
			"snow_caps": false,
			"heavy_moss": false,
			"facade_layer": facade_layer if facade_layer in [1, 2, 3, 7, 11, 13] else 13,
		}
	if city_id == "capital_emeraldbough_whitebirch":
		return {
			"use_biome_profile": true,
			"articulate_v6_relief": true,
			"wall_pri": 12,
			"wall_sec": 8,
			"wall_tint": Color(0.84, 0.88, 0.80, 0.22),
			"wall_alt_tint": Color(0.89, 0.92, 0.85, 0.18),
			"plinth_pri": 8,
			"plinth_sec": 0,
			"plinth_tint": Color(0.58, 0.68, 0.54, 0.28),
			"pilaster_pri": 13,
			"pilaster_sec": 12,
			"pilaster_tint": Color(0.94, 0.96, 0.91, 0.12),
			"recess_pri": 8,
			"recess_sec": 12,
			"recess_tint": Color(0.46, 0.52, 0.44, 0.30),
			"stringcourse_pri": 13,
			"stringcourse_sec": 8,
			"stringcourse_tint": Color(0.90, 0.93, 0.86, 0.14),
			"coping_pri": 6,
			"coping_sec": 12,
			"coping_tint": Color(0.97, 0.98, 0.94, 0.10),
			"parapet_wall_pri": 12,
			"parapet_wall_sec": 8,
			"parapet_wall_tint": Color(0.85, 0.89, 0.81, 0.18),
			"parapet_cap_pri": 6,
			"parapet_cap_sec": 12,
			"parapet_cap_tint": Color(0.96, 0.97, 0.93, 0.10),
			"viaduct_pri": 12,
			"viaduct_sec": 8,
			"viaduct_tint": Color(0.82, 0.86, 0.78, 0.22),
			"foliage_tint": Color(0.24, 0.54, 0.22, 0.14),
			"soil_tint": Color(0.32, 0.27, 0.18, 0.24),
			"pier_spacing_m": 5.2,
			"arch_style": "pointed",
			"has_crenellations": false,
			"snow_caps": false,
			"heavy_moss": true,
			"facade_layer": facade_layer if facade_layer in [0, 1, 4, 6, 8, 10, 11, 12] else 1,
		}
	if city_id == "capital_morningstar_dawncrest":
		return {
			"use_biome_profile": true,
			"articulate_v6_relief": true,
			"wall_pri": 13,
			"wall_sec": 12,
			"wall_tint": Color(0.93, 0.89, 0.81, 0.16),
			"wall_alt_tint": Color(0.97, 0.93, 0.85, 0.14),
			"plinth_pri": 12,
			"plinth_sec": 16,
			"plinth_tint": Color(0.80, 0.76, 0.67, 0.22),
			"pilaster_pri": 6,
			"pilaster_sec": 13,
			"pilaster_tint": Color(0.99, 0.96, 0.88, 0.10),
			"recess_pri": 12,
			"recess_sec": 16,
			"recess_tint": Color(0.56, 0.51, 0.43, 0.28),
			"stringcourse_pri": 6,
			"stringcourse_sec": 12,
			"stringcourse_tint": Color(0.98, 0.94, 0.85, 0.12),
			"coping_pri": 6,
			"coping_sec": 12,
			"coping_tint": Color(1.00, 0.98, 0.91, 0.10),
			"parapet_wall_pri": 13,
			"parapet_wall_sec": 12,
			"parapet_wall_tint": Color(0.95, 0.91, 0.83, 0.14),
			"parapet_cap_pri": 6,
			"parapet_cap_sec": 12,
			"parapet_cap_tint": Color(1.00, 0.98, 0.92, 0.10),
			"viaduct_pri": 13,
			"viaduct_sec": 12,
			"viaduct_tint": Color(0.92, 0.88, 0.80, 0.16),
			"foliage_tint": Color(0.32, 0.52, 0.24, 0.16),
			"soil_tint": Color(0.38, 0.30, 0.20, 0.24),
			"pier_spacing_m": 5.4,
			"arch_style": "semicircular",
			"has_crenellations": false,
			"snow_caps": false,
			"heavy_moss": false,
			"facade_layer": facade_layer if facade_layer in [0, 4, 7, 9, 10, 12] else 7,
		}
	# Greyharbor (`pilot_port_hydro_megacity`): preserve legacy road/recess contract (`use_biome_profile=false`)
	# while enabling full Wave 6 voxel-craft limestone retaining-wall & terrace relief (`articulate_v6_relief=true`).
	return {
		"use_biome_profile": false,
		"articulate_v6_relief": true,
		"wall_pri": 13,
		"wall_sec": 12,
		"wall_tint": Color(0.89, 0.86, 0.79, 0.18),
		"wall_alt_tint": Color(0.94, 0.91, 0.84, 0.14),
		"plinth_pri": 16,
		"plinth_sec": 12,
		"plinth_tint": Color(0.72, 0.70, 0.65, 0.24),
		"pilaster_pri": 6,
		"pilaster_sec": 12,
		"pilaster_tint": Color(0.96, 0.93, 0.86, 0.12),
		"recess_pri": 12,
		"recess_sec": 16,
		"recess_tint": Color(0.42, 0.41, 0.39, 0.28),
		"stringcourse_pri": 6,
		"stringcourse_sec": 12,
		"stringcourse_tint": Color(0.96, 0.94, 0.88, 0.12),
		"coping_pri": 6,
		"coping_sec": 12,
		"coping_tint": Color(0.98, 0.96, 0.90, 0.10),
		"foliage_tint": Color(0.28, 0.48, 0.22, 0.16),
		"soil_tint": Color(0.36, 0.29, 0.20, 0.24),
		"pier_spacing_m": 5.4,
		"arch_style": "semicircular",
		"has_crenellations": true,
		"snow_caps": false,
		"heavy_moss": true,
		"facade_layer": facade_layer if facade_layer >= 0 else 11,
	}


func _point_in_road_corridor_xz(px: float, pz: float, roads: Array, extra_margin_m: float = 1.6, ref_y: float = NAN) -> bool:
	for r_raw: Variant in roads:
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var half_w: float = maxf(float(r.get("widthM", 10.0)) * 0.5, 4.0) + extra_margin_m
		var pts: Array = r.get("centerlineXYZ", []) as Array
		for i: int in range(pts.size() - 1):
			var a_arr: Array = pts[i] as Array
			var b_arr: Array = pts[i + 1] as Array
			var ax: float = float(a_arr[0])
			var ay: float = float(a_arr[1])
			var az: float = float(a_arr[2])
			var bx: float = float(b_arr[0])
			var by: float = float(b_arr[1])
			var bz: float = float(b_arr[2])
			var dx: float = bx - ax
			var dz: float = bz - az
			var len_sq: float = dx * dx + dz * dz
			var t: float = 0.0
			if len_sq > 1e-6:
				t = clampf(((px - ax) * dx + (pz - az) * dz) / len_sq, 0.0, 1.0)
			if is_finite(ref_y):
				var ry: float = lerpf(ay, by, t)
				if absf(ref_y - ry) > 5.0:
					continue
			var qx: float = ax + t * dx
			var qz: float = az + t * dz
			if Vector2(px - qx, pz - qz).length() < half_w:
				return true
	return false


func _point_clear_for_wall_parapet(px: float, py: float, pz: float, roads: Array, clearance_idx: Dictionary) -> bool:
	if _point_in_road_corridor_xz(px, pz, roads, 2.0, py):
		return false
	if clearance_idx.is_empty():
		return true
	var p2 := Vector2(px, pz)
	for b_it: Dictionary in (clearance_idx.get("buildings", []) as Array):
		var bp: Vector3 = b_it["pos"] as Vector3
		if absf(bp.y - py) > 4.5:
			continue
		var br: float = float(b_it.get("r_est", 5.0)) + 0.85
		if p2.distance_to(Vector2(bp.x, bp.z)) < br:
			return false
	for cam_it: Dictionary in (clearance_idx.get("cameras", []) as Array):
		var eye: Vector3 = cam_it["eye"] as Vector3
		if absf(eye.y - py) <= 4.0 and p2.distance_to(Vector2(eye.x, eye.z)) < 2.8:
			return false
	return true


func _collect_face_building_intervals(
	p0: Vector3,
	dir_u: Vector3,
	out_n: Vector3,
	total_len: float,
	y_lo: float,
	y_hi: float,
	buildings: Array
) -> Array[Vector2]:
	var occupied: Array[Vector2] = []
	for b_raw: Variant in buildings:
		if not (b_raw is Dictionary):
			continue
		var b: Dictionary = b_raw as Dictionary
		var bp_arr: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
		if bp_arr.size() < 3:
			continue
		var fp: Array = b.get("footprintM", [8.0, 8.0, 10.0]) as Array
		var by0: float = float(bp_arr[1])
		var by1: float = by0 + (float(fp[2]) if fp.size() >= 3 else 10.0)
		if by1 < y_lo - 0.5 or by0 > y_hi + 0.5:
			continue
		var rel := Vector3(float(bp_arr[0]) - p0.x, 0.0, float(bp_arr[2]) - p0.z)
		var along: float = rel.dot(dir_u)
		var perp: float = rel.dot(out_n)
		var rad_xz: float = 0.5 * maxf(float(fp[0]), float(fp[1]))
		if along >= -rad_xz - 2.0 and along <= total_len + rad_xz + 2.0 and perp >= -rad_xz - 1.5 and perp <= rad_xz + 2.2:
			occupied.append(Vector2(along - rad_xz - 0.4, along + rad_xz + 0.4))
	return occupied


func _collect_face_abutting_terrace_info(
	self_name: String,
	p0: Vector3,
	dir_u: Vector3,
	out_n: Vector3,
	total_len: float,
	self_y: float,
	y_bot: float,
	fallback_vis_base_y: float,
	all_terrace_rects: Array[Dictionary]
) -> Dictionary:
	var blocked: Array[Vector2] = []
	var lower_intervals: Array[Vector2] = []
	var has_lower: bool = false
	var highest_lower_y: float = -INF
	var base_xz := Vector2(p0.x, p0.z)
	var u2 := Vector2(dir_u.x, dir_u.z)
	var n2 := Vector2(out_n.x, out_n.z)
	for tr: Dictionary in all_terrace_rects:
		if str(tr.get("name", "")) == self_name:
			continue
		var ox0: float = float(tr["x0"])
		var ox1: float = float(tr["x1"])
		var oz0: float = float(tr["z0"])
		var oz1: float = float(tr["z1"])
		var oy: float = float(tr["y"])
		var u_lo: float = INF
		var u_hi: float = -INF
		var d_lo: float = INF
		var d_hi: float = -INF
		for cx: float in [ox0, ox1]:
			for cz: float in [oz0, oz1]:
				var rel := Vector2(cx - base_xz.x, cz - base_xz.y)
				var u_v: float = rel.dot(u2)
				var d_v: float = rel.dot(n2)
				u_lo = minf(u_lo, u_v)
				u_hi = maxf(u_hi, u_v)
				d_lo = minf(d_lo, d_v)
				d_hi = maxf(d_hi, d_v)
		if u_hi <= 0.15 or u_lo >= total_len - 0.15:
			continue
		# Other terrace extends into the space immediately in front of this face
		if d_hi >= 0.45 and d_lo <= 3.5:
			if oy >= self_y - 0.65:
				# Same-elevation or higher abutting deck: suppress interior seam parapets & relief!
				blocked.append(Vector2(u_lo - 1.2, u_hi + 1.2))
			else:
				has_lower = true
				highest_lower_y = maxf(highest_lower_y, oy)
				lower_intervals.append(Vector2(maxf(0.0, u_lo), minf(total_len, u_hi)))
	# Compute merged length covered by lower abutting decks so a tiny side terrace
	# touching only 10% of a canyon cliff does NOT leave the remaining 90% bare!
	var lower_covered_len: float = 0.0
	if not lower_intervals.is_empty():
		lower_intervals.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.x < b.x)
		var cur_lo: float = lower_intervals[0].x
		var cur_hi: float = lower_intervals[0].y
		for li: int in range(1, lower_intervals.size()):
			var iv: Vector2 = lower_intervals[li]
			if iv.x <= cur_hi + 0.1:
				cur_hi = maxf(cur_hi, iv.y)
			else:
				lower_covered_len += maxf(0.0, cur_hi - cur_lo)
				cur_lo = iv.x
				cur_hi = iv.y
		lower_covered_len += maxf(0.0, cur_hi - cur_lo)
	var eff_vis_base: float = fallback_vis_base_y
	if has_lower and is_finite(highest_lower_y) and lower_covered_len >= total_len * 0.55:
		eff_vis_base = highest_lower_y
	elif not all_terrace_rects.is_empty():
		# Outer cliff/canyon drop with no broad lower deck directly in front: articulate full exposed face!
		eff_vis_base = minf(fallback_vis_base_y, maxf(y_bot, self_y - 14.0))
	return {
		"blocked": blocked,
		"vis_base_y": eff_vis_base,
	}


func _build_district_terraces(
	masterplan: Dictionary,
	parent: Node3D,
	terrace_depressions: Array[Dictionary] = [],
	clearance_idx: Dictionary = {}
) -> int:
	var count: int = 0
	var city_id: String = str(masterplan.get("cityId", ""))
	var is_greyharbor: bool = (city_id == "pilot_port_hydro_megacity")
	var buildings: Array = masterplan.get("buildings", []) as Array
	var props: Array = masterplan.get("props", []) as Array
	var plazas: Array = masterplan.get("plazas", []) as Array
	var roads: Array = masterplan.get("roads", []) as Array

	var min_city_elev: float = INF
	var distinct_elevs: Array[float] = []
	for d_raw: Variant in (masterplan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var eb: Array = (d_raw as Dictionary).get("elevationBandM", [0.0, 0.0]) as Array
			if eb.size() >= 1:
				var ev: float = float(eb[0])
				min_city_elev = minf(min_city_elev, ev)
				if not distinct_elevs.has(ev):
					distinct_elevs.append(ev)
	if not is_finite(min_city_elev):
		min_city_elev = 0.0
	distinct_elevs.sort()
	var gh_profile: Dictionary = _get_capital_masonry_profile(city_id, 11)

	# Build a clean lookup of each district's authored metadata
	var district_meta: Dictionary = {}
	for d_raw: Variant in (masterplan.get("districts", []) as Array):
		if d_raw is Dictionary:
			var d: Dictionary = d_raw as Dictionary
			district_meta[str(d.get("id", ""))] = d

	# Pass 1: Collect all generic district terrace specs so every face knows its
	# exact same-elevation/lower-elevation abutting neighbors (zero stray interior parapets!).
	_terrace_elevation_rects.clear()
	var generic_slabs: Array[Dictionary] = []
	var all_terrace_rects: Array[Dictionary] = []

	# Group authored content into clean elevation decks per district so every
	# building, prop, and plaza sits on solid masonry/earth ground with zero void.
	for d_raw: Variant in (masterplan.get("districts", []) as Array):
		if not (d_raw is Dictionary):
			continue
		var d: Dictionary = d_raw as Dictionary
		var did: String = str(d.get("id", ""))
		var surf_layer: int = int(d.get("defaultSurfaceLayer", 7))
		var fac_layer: int = int(d.get("defaultFacadeLayer", 0))
		var arch: String = str(d.get("archetype", ""))

		# Special coastal carving for Greyharbor's harbor_sea_gate & customs_quay so the
		# central sea gate channel and inner harbor basin stay open to real water!
		if city_id == "pilot_port_hydro_megacity" and did == "harbor_sea_gate":
			# Sea Gate west & east seawall moles (leave central x in [-11.5, 11.5] water channel open!)
			var harbor_slabs: Array[Dictionary] = [
				{"tag": "mole_west", "x0": -142.0, "x1": -11.5, "z0": -28.0, "z1": 12.0, "y": 0.0, "drop": 4.0, "top": 16, "side": 16},
				{"tag": "mole_east", "x0": 11.5, "x1": 152.0, "z0": -28.0, "z1": 12.0, "y": 0.0, "drop": 4.0, "top": 16, "side": 16},
				{"tag": "west_wharf_quay", "x0": -318.0, "x1": -142.0, "z0": -264.0, "z1": -60.0, "y": 2.0, "drop": 6.0, "top": 16, "side": 12},
				{"tag": "ship_lock_pier", "x0": -540.0, "x1": -484.0, "z0": -152.0, "z1": -104.0, "y": 0.0, "drop": 4.0, "top": 16, "side": 16},
				{"tag": "east_bastion_headland", "x0": 324.0, "x1": 400.0, "z0": -76.0, "z1": 4.0, "y": 4.0, "drop": 8.0, "top": 16, "side": 3},
				# Solid bridgehead embankment at north side of harbor supporting bridge & road ascent
				{"tag": "harbor_north_embankment", "x0": -240.0, "x1": 245.0, "z0": -342.0, "z1": -262.0, "y": 12.0, "vis_base": 2.0, "drop": 14.0, "top": 16, "side": 12, "buttress": true},
			]
			for hs: Dictionary in harbor_slabs:
				var hs_butt: bool = bool(hs.get("buttress", false))
				var mi_hs := _create_terrace_slab_mesh(
					"Terrace_%s_%s" % [did, str(hs.tag)],
					float(hs.x0), float(hs.x1), float(hs.z0), float(hs.z1),
					float(hs.y) - 0.025, float(hs.drop),
					int(hs.top), int(hs.side), fac_layer, did,
					hs_butt, gh_profile if hs_butt else {}, roads, terrace_depressions, clearance_idx,
					float(hs.get("vis_base", float(hs.y) - float(hs.drop))), buildings
				)
				parent.add_child(mi_hs)
				_terrace_elevation_rects.append({
					"name": "Terrace_%s_%s" % [did, str(hs.tag)],
					"x0": float(hs.x0), "x1": float(hs.x1),
					"z0": float(hs.z0), "z1": float(hs.z1),
					"y": float(hs.y),
				})
				count += 1
			continue

		if city_id == "pilot_port_hydro_megacity" and did == "customs_quay":
			# East Customs Quay waterfront deck: exact western coping edge at x=146 (bollards at x=148!)
			var mi_cq := _create_terrace_slab_mesh(
				"Terrace_customs_quay_deck",
				146.0, 260.0, -264.0, -64.0,
				2.0 - 0.025, 6.0,
				16, 12, fac_layer, did,
				false, {}, [], terrace_depressions, clearance_idx
			)
			parent.add_child(mi_cq)
			_terrace_elevation_rects.append({
				"name": "Terrace_customs_quay_deck",
				"x0": 146.0, "x1": 260.0, "z0": -264.0, "z1": -64.0, "y": 2.0,
			})
			count += 1
			continue

		# Greyharbor upper tiers (`artisan_guild_terrace`, `inner_rampart_crescent`, `acropolis_citadel`)
		# use explicit step-aligned terraces below so no auto-box cuts across the Grand Stair Spine
		# or buries the sculpted `mc13` blind-arcade retaining walls.
		if city_id == "pilot_port_hydro_megacity" and did in ["artisan_guild_terrace", "inner_rampart_crescent", "acropolis_citadel"]:
			continue

		# Generic deterministic elevation-tier clustering from authored placements in this district
		var tier_boxes: Dictionary = {}
		var add_box := func(y_val: float, bx0: float, bx1: float, bz0: float, bz1: float) -> void:
			var yk: int = int(round(y_val * 2.0))
			if not tier_boxes.has(yk):
				tier_boxes[yk] = {"y": y_val, "x0": bx0, "x1": bx1, "z0": bz0, "z1": bz1}
			else:
				var tb: Dictionary = tier_boxes[yk] as Dictionary
				tb["x0"] = minf(float(tb["x0"]), bx0)
				tb["x1"] = maxf(float(tb["x1"]), bx1)
				tb["z0"] = minf(float(tb["z0"]), bz0)
				tb["z1"] = maxf(float(tb["z1"]), bz1)

		for b_raw: Variant in buildings:
			var b: Dictionary = b_raw as Dictionary
			if str(b.get("district", "")) != did:
				continue
			# Skip mid-ramp stair modules from creating flat mid-air shelves
			if str(b.get("role", "")) == "grand_stair" or str(b.get("assetId", "")).contains("stair_spine"):
				continue
			var pos: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
			var fp: Array = b.get("footprintM", [4.0, 4.0, 4.0]) as Array
			var half_span: float = maxf(float(fp[0]), float(fp[1])) * 0.5 + 8.0
			add_box.call(float(pos[1]), float(pos[0]) - half_span, float(pos[0]) + half_span, float(pos[2]) - half_span, float(pos[2]) + half_span)

		for p_raw: Variant in props:
			var p: Dictionary = p_raw as Dictionary
			if str(p.get("district", "")) != did:
				continue
			if str(p.get("clusterId", "")).begins_with("harbor_vessel_"):
				continue
			var pos: Array = p.get("posM", [0.0, 0.0, 0.0]) as Array
			add_box.call(float(pos[1]), float(pos[0]) - 6.0, float(pos[0]) + 6.0, float(pos[2]) - 6.0, float(pos[2]) + 6.0)

		for pl_raw: Variant in plazas:
			var pl: Dictionary = pl_raw as Dictionary
			if str(pl.get("district", "")) != did:
				continue
			var c: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
			var r_out: float = float(pl.get("outerRadiusM", 14.0)) + 10.0
			add_box.call(float(c[1]), float(c[0]) - r_out, float(c[0]) + r_out, float(c[2]) - r_out, float(c[2]) + r_out)

		# Also ensure cameras standing in this district have solid pavement beneath their feet
		var cam_pad: float = 14.0 if is_greyharbor else 8.0
		for cam_raw: Variant in (masterplan.get("masterplan_cameras", []) as Array):
			var cam: Dictionary = cam_raw as Dictionary
			if str(cam.get("district", "")) != did:
				continue
			if str(cam.get("cameraMode", "")) == "panorama":
				continue
			var eye: Array = cam.get("eyeM", [0.0, 0.0, 0.0]) as Array
			var py: float = float(cam.get("pavementYM", 0.0))
			add_box.call(py, float(eye[0]) - cam_pad, float(eye[0]) + cam_pad, float(eye[2]) - cam_pad, float(eye[2]) + cam_pad)

		var profile: Dictionary = _get_capital_masonry_profile(city_id, fac_layer)
		var use_profile: bool = bool(profile.get("use_biome_profile", false))
		var y_keys: Array = tier_boxes.keys()
		y_keys.sort()
		for yk_v: Variant in y_keys:
			var tb: Dictionary = tier_boxes[yk_v] as Dictionary
			var y_top: float = float(tb["y"]) - 0.025
			var x0: float = float(tb["x0"]) - 6.0
			var x1: float = float(tb["x1"]) + 6.0
			var z0: float = float(tb["z0"]) - 6.0
			var z1: float = float(tb["z1"]) + 6.0
			var drop_m: float = clampf(maxf(DEFAULT_TERRACE_DROP_M, y_top * 0.45), 14.0, 64.0)
			var side_layer: int = int(profile.get("wall_pri", 12)) if use_profile else (12 if (arch in ["citadel", "inner_city", "market"]) else 3)
			var eff_fac_layer: int = int(profile.get("facade_layer", fac_layer)) if use_profile else fac_layer
			var articulate_terrace: bool = (use_profile or bool(profile.get("articulate_v6_relief", false))) and (float(tb["y"]) > min_city_elev + 1.5)
			var vis_base_y: float = min_city_elev
			for dev: float in distinct_elevs:
				if dev < float(tb["y"]) - 1.5:
					vis_base_y = dev
			var slab_name: String = "Terrace_%s_y%d" % [did, int(round(float(tb["y"])))]
			generic_slabs.append({
				"name": slab_name,
				"x0": x0, "x1": x1, "z0": z0, "z1": z1,
				"y_top": y_top, "drop_m": drop_m,
				"surf_layer": surf_layer, "side_layer": side_layer, "eff_fac_layer": eff_fac_layer,
				"did": did, "articulate": articulate_terrace, "profile": profile, "vis_base_y": vis_base_y,
			})
			var rect_rec: Dictionary = {"name": slab_name, "x0": x0, "x1": x1, "z0": z0, "z1": z1, "y": float(tb["y"])}
			all_terrace_rects.append(rect_rec)
			_terrace_elevation_rects.append(rect_rec)

	for gs: Dictionary in generic_slabs:
		var mi := _create_terrace_slab_mesh(
			str(gs["name"]),
			float(gs["x0"]), float(gs["x1"]), float(gs["z0"]), float(gs["z1"]),
			float(gs["y_top"]), float(gs["drop_m"]),
			int(gs["surf_layer"]), int(gs["side_layer"]), int(gs["eff_fac_layer"]), str(gs["did"]),
			bool(gs["articulate"]), gs["profile"] as Dictionary, roads, terrace_depressions, clearance_idx,
			float(gs["vis_base_y"]), buildings, all_terrace_rects
		)
		parent.add_child(mi)
		count += 1

	# Add Greyharbor's step-aligned multi-tier terraces, articulated bastion cliffs, and
	# distant Mediterranean hillside amphitheater so all 8 cameras frame cohesive architecture.
	if city_id == "pilot_port_hydro_megacity":
		var extra_slabs: Array[Dictionary] = [
			# Tier 1 Lower City unified apron (extended north to z=-592 strictly under Grand Stair corridor so zero grass sliver shows!)
			{"name": "Terrace_lower_city_apron", "x0": -138.0, "x1": 248.0, "z0": -592.0, "z1": -340.0, "y": 11.95, "vis_base": 2.0, "drop": 14.0, "top": 13, "side": 12, "buttress": false},
			# Tier 2 West Artisan Guild Terrace (strictly WEST of Grand Stair Spine so Cam 05 sightline is wide open!)
			{"name": "Terrace_guild_west", "x0": -185.0, "x1": 106.0, "z0": -806.0, "z1": -554.0, "y": 41.94, "vis_base": 12.0, "drop": 32.0, "top": 8, "side": 12, "buttress": true, "parapet": true},
			# Tier 2 East Retaining Terrace behind `rw_tier1_to_tier2_spine_east`: y=35.94 flush with 12+24=36m cornice!
			# Now articulated with 2-tier blind arcades, buttresses, sconces & moss ledges on its exposed West flank right of Cam 05!
			{"name": "Terrace_guild_east_retaining", "x0": 162.0, "x1": 330.0, "z0": -806.0, "z1": -526.0, "y": 35.94, "vis_base": 12.0, "drop": 25.0, "top": 13, "side": 12, "buttress": true, "parapet": true},
			# Stepped Mediterranean limestone garden retaining shelves bridging Grand Stair flank to East Retaining Terrace
			{"name": "Terrace_stair_garden_step_1", "x0": 143.5, "x1": 162.2, "z0": -556.0, "z1": -530.0, "y": 17.80, "vis_base": 12.0, "drop": 7.0, "top": 0, "side": 12, "buttress": true, "parapet": false},
			{"name": "Terrace_stair_garden_step_2", "x0": 146.5, "x1": 162.2, "z0": -574.0, "z1": -554.0, "y": 24.60, "vis_base": 17.8, "drop": 14.0, "top": 0, "side": 12, "buttress": true, "parapet": false},
			{"name": "Terrace_stair_garden_step_3", "x0": 149.5, "x1": 162.2, "z0": -588.5, "z1": -572.0, "y": 31.40, "vis_base": 24.6, "drop": 21.0, "top": 0, "side": 12, "buttress": true, "parapet": false},
			# Tier 2 Upper Spine Overlook Landing (starts at z=-588 where Grand Stair Spine reaches y=44m)
			{"name": "Terrace_guild_spine_landing", "x0": 104.0, "x1": 205.0, "z0": -806.0, "z1": -588.0, "y": 43.94, "vis_base": 12.0, "drop": 33.0, "top": 13, "side": 12, "buttress": true, "parapet": true},
			# Tier 3 Inner Rampart Crescent upper plaza & chancery terrace (y=78m)
			{"name": "Terrace_rampart_upper_apron", "x0": 90.0, "x1": 360.0, "z0": -1018.0, "z1": -812.0, "y": 77.94, "vis_base": 44.0, "drop": 36.0, "top": 13, "side": 12, "buttress": true, "parapet": true},
			# Tier 3 NW Crescent Portcullis shelf (y=86m)
			{"name": "Terrace_rampart_nw_shelf", "x0": 92.0, "x1": 150.0, "z0": -984.0, "z1": -928.0, "y": 85.94, "vis_base": 78.0, "drop": 10.0, "top": 13, "side": 12, "buttress": true, "parapet": false},
			# Tier 4 Acropolis Crown plateau (y=136m) paved in crisp flagstone/ashlar with perimeter coping
			{"name": "Terrace_acropolis_crown", "x0": 156.0, "x1": 480.0, "z0": -1255.0, "z1": -1046.0, "y": 135.95, "vis_base": 78.0, "drop": 60.0, "top": 13, "side": 12, "buttress": true, "parapet": true},
			# Tier 4 High Reservoir north shelf (y=148m) integrated cleanly into north ridge
			{"name": "Terrace_high_reservoir_shelf", "x0": 292.0, "x1": 396.0, "z0": -1340.0, "z1": -1252.0, "y": 147.94, "vis_base": 136.0, "drop": 16.0, "top": 13, "side": 12, "buttress": true, "parapet": false},
			# Tier 4 Eastern Cliffside Keep bastion (y=152m) with articulated stone buttresses & cliff coping
			{"name": "Terrace_keep_bastion", "x0": 498.0, "x1": 626.0, "z0": -1255.0, "z1": -1120.0, "y": 151.94, "vis_base": 78.0, "drop": 76.0, "top": 13, "side": 12, "buttress": true, "parapet": true},
		]
		for es: Dictionary in extra_slabs:
			var es_butt: bool = bool(es.get("buttress", false))
			var es_prof: Dictionary = gh_profile.duplicate(false) if es_butt else {}
			if es_butt:
				es_prof["emit_terrace_parapet"] = bool(es.get("parapet", false))
			var mi_es := _create_terrace_slab_mesh(
				str(es.name),
				float(es.x0), float(es.x1), float(es.z0), float(es.z1),
				float(es.y), float(es.drop),
				int(es.top), int(es.side), 11, "greyharbor_terraces",
				es_butt, es_prof, roads, terrace_depressions, clearance_idx,
				float(es.get("vis_base", float(es.y) - float(es.drop))), buildings
			)
			parent.add_child(mi_es)
			_terrace_elevation_rects.append({
				"name": str(es.name),
				"x0": float(es.x0), "x1": float(es.x1),
				"z0": float(es.z0), "z1": float(es.z1),
				"y": round(float(es.y) * 5.0) / 5.0,
			})
			count += 1

		# Coastal limestone cliffs & distant Mediterranean hillside ridges behind the Acropolis
		var mi_hills := _build_greyharbor_hillside_backdrop()
		parent.add_child(mi_hills)
		count += 1
	else:
		# Wave 2 (W2-06): Biome-matched outer skyline framing foothills/mesas/massifs for all 4 other capitals
		var mi_frame := _build_capital_framing_backdrop(masterplan, min_city_elev)
		if mi_frame != null:
			parent.add_child(mi_frame)
			count += 1

	# Suppress unused local warning if roads not needed further
	if roads.is_empty():
		return count
	return count


func _create_terrace_slab_mesh(
	mesh_name: String,
	x0: float,
	x1: float,
	z0: float,
	z1: float,
	y_top: float,
	drop_m: float,
	top_layer: int,
	side_layer: int,
	facade_layer: int,
	owner_tag: String,
	with_buttress_coping: bool = false,
	masonry_profile: Dictionary = {},
	roads: Array = [],
	terrace_depressions: Array[Dictionary] = [],
	clearance_idx: Dictionary = {},
	vis_base_y: float = NAN,
	buildings: Array = [],
	all_terrace_rects: Array[Dictionary] = []
) -> MeshInstance3D:
	var y_bot: float = y_top - maxf(drop_m, 2.0)
	var b := V2MeshBuilder.new()
	var use_profile: bool = bool(masonry_profile.get("use_biome_profile", false))
	var articulate_v6: bool = bool(masonry_profile.get("articulate_v6_relief", false)) or use_profile
	var eff_vis_base_y: float = vis_base_y if is_finite(vis_base_y) else y_bot

	# Subdivided top deck with adaptive precision carving strictly under road carriageway/gutters
	# and recessed plaza ring gutters so real 3D gutters & grates are 100% uncovered!
	var step_m: float = 24.0
	var nx: int = clampi(int(ceil((x1 - x0) / step_m)), 1, 24)
	var nz: int = clampi(int(ceil((z1 - z0) / step_m)), 1, 24)
	var top_tint := Color(0.95, 0.94, 0.91, 0.14)
	var uv2_top := Vector2(float(top_layer), float(side_layer))
	var active_deps: Array[Dictionary] = StreetReliefBuilder.filter_terrace_depressions(x0, x1, z0, z1, y_top, terrace_depressions)
	if active_deps.is_empty():
		for iz: int in range(nz):
			var za: float = lerpf(z0, z1, float(iz) / float(nz))
			var zb: float = lerpf(z0, z1, float(iz + 1) / float(nz))
			for ix: int in range(nx):
				var xa: float = lerpf(x0, x1, float(ix) / float(nx))
				var xb: float = lerpf(x0, x1, float(ix + 1) / float(nx))
				_v2_push_quad(
					b,
					Vector3(xa, y_top, za),
					Vector3(xb, y_top, za),
					Vector3(xb, y_top, zb),
					Vector3(xa, y_top, zb),
					Vector3.UP,
					top_tint,
					uv2_top,
					Vector4(xa, za, float(ZONE_NATURAL), 1.0),
					Vector4(xb, za, float(ZONE_NATURAL), 1.0),
					Vector4(xb, zb, float(ZONE_NATURAL), 1.0),
					Vector4(xa, zb, float(ZONE_NATURAL), 1.0)
				)
	else:
		var top_buf := StreetReliefBuilder.V2ReliefBuffer.new()
		for iz: int in range(nz):
			var za: float = lerpf(z0, z1, float(iz) / float(nz))
			var zb: float = lerpf(z0, z1, float(iz + 1) / float(nz))
			for ix: int in range(nx):
				var xa: float = lerpf(x0, x1, float(ix) / float(nx))
				var xb: float = lerpf(x0, x1, float(ix + 1) / float(nx))
				StreetReliefBuilder.emit_carved_terrace_top_quad(
					top_buf, xa, xb, za, zb, y_top, top_tint, uv2_top, active_deps, clearance_idx, 0
				)
		_append_relief_buffer(b, top_buf)

	# Compute clean portal notches along South face (+Z) where a sloped approach road cuts into this terrace
	# so the terrace retaining skirt & cornice coping open seamlessly for the ascending road!
	var south_road_gaps: Array[Vector2] = []
	for dep: Dictionary in active_deps:
		if str(dep.get("kind", "")) != "road" or not bool(dep.get("sloped", false)):
			continue
		var a_v: Vector3 = dep["a"] as Vector3
		var b_v: Vector3 = dep["b"] as Vector3
		var z_lo: float = minf(a_v.z, b_v.z)
		var z_hi: float = maxf(a_v.z, b_v.z)
		if z1 < z_lo - 0.5 or z1 > z_hi + 0.5:
			continue
		var dz_ab: float = b_v.z - a_v.z
		if absf(dz_ab) < 1e-4:
			continue
		var t_z: float = clampf((z1 - a_v.z) / dz_ab, 0.0, 1.0)
		var hit_x: float = lerpf(a_v.x, b_v.x, t_z)
		var hit_y: float = lerpf(a_v.y, b_v.y, t_z)
		if hit_x >= x0 and hit_x <= x1 and hit_y < y_top + 0.35 and hit_y >= y_top - 1.50:
			var hw_gap: float = float(dep["half_w"]) + 0.15
			south_road_gaps.append(Vector2(maxf(x0, hit_x - hw_gap), minf(x1, hit_x + hw_gap)))

	var south_spans: Array[Vector2] = [Vector2(x0, x1)]
	for g_sp: Vector2 in south_road_gaps:
		var next_sp: Array[Vector2] = []
		for sp: Vector2 in south_spans:
			if g_sp.y <= sp.x + 0.1 or g_sp.x >= sp.y - 0.1:
				next_sp.append(sp)
			else:
				if g_sp.x - sp.x >= 0.4:
					next_sp.append(Vector2(sp.x, g_sp.x))
				if sp.y - g_sp.y >= 0.4:
					next_sp.append(Vector2(g_sp.y, sp.y))
		south_spans = next_sp

	# Four vertical dressed-stone / cliff skirts (ZONE_NATURAL triggers triplanar XY/ZY projection!)
	var side_tint: Color = masonry_profile.get("wall_tint", Color(0.86, 0.85, 0.82, 0.18)) as Color if use_profile else Color(0.86, 0.85, 0.82, 0.18)
	var side_sec: float = float(masonry_profile.get("wall_sec", 3)) if use_profile else 3.0
	var uv2_side := Vector2(float(side_layer), side_sec)
	# South face (+Z), cleanly split around sloped road portal notches
	for sp: Vector2 in south_spans:
		_v2_push_quad(
			b,
			Vector3(sp.x, y_top, z1), Vector3(sp.y, y_top, z1),
			Vector3(sp.y, y_bot, z1), Vector3(sp.x, y_bot, z1),
			Vector3(0.0, 0.0, 1.0), side_tint, uv2_side,
			Vector4(sp.x, y_top, float(ZONE_NATURAL), 2.0),
			Vector4(sp.y, y_top, float(ZONE_NATURAL), 2.0),
			Vector4(sp.y, y_bot, float(ZONE_NATURAL), 2.0),
			Vector4(sp.x, y_bot, float(ZONE_NATURAL), 2.0)
		)
	# North face (-Z)
	_v2_push_quad(
		b,
		Vector3(x1, y_top, z0), Vector3(x0, y_top, z0),
		Vector3(x0, y_bot, z0), Vector3(x1, y_bot, z0),
		Vector3(0.0, 0.0, -1.0), side_tint, uv2_side,
		Vector4(x1, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(x0, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(x0, y_bot, float(ZONE_NATURAL), 2.0),
		Vector4(x1, y_bot, float(ZONE_NATURAL), 2.0)
	)
	# West face (-X)
	_v2_push_quad(
		b,
		Vector3(x0, y_top, z0), Vector3(x0, y_top, z1),
		Vector3(x0, y_bot, z1), Vector3(x0, y_bot, z0),
		Vector3(-1.0, 0.0, 0.0), side_tint, uv2_side,
		Vector4(z0, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(z1, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(z1, y_bot, float(ZONE_NATURAL), 2.0),
		Vector4(z0, y_bot, float(ZONE_NATURAL), 2.0)
	)
	# East face (+X)
	_v2_push_quad(
		b,
		Vector3(x1, y_top, z1), Vector3(x1, y_top, z0),
		Vector3(x1, y_bot, z0), Vector3(x1, y_bot, z1),
		Vector3(1.0, 0.0, 0.0), side_tint, uv2_side,
		Vector4(z1, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(z0, y_top, float(ZONE_NATURAL), 2.0),
		Vector4(z0, y_bot, float(ZONE_NATURAL), 2.0),
		Vector4(z1, y_bot, float(ZONE_NATURAL), 2.0)
	)

	# Articulated Wave 6 voxel-craft blind-arcade relief, stepped plinths, pilasters,
	# corbelled cornices, weep holes, wall sconces & planter/moss ledges on exposed terrace faces.
	if with_buttress_coping and articulate_v6:
		var emit_parapet: bool = bool(masonry_profile.get("emit_terrace_parapet", use_profile))
		# South face (+Z), cleanly respecting sloped road portal notches & same-elevation neighbor decks
		for sp: Vector2 in south_spans:
			var s_p0 := Vector3(sp.x, eff_vis_base_y, z1)
			var s_p1 := Vector3(sp.y, eff_vis_base_y, z1)
			var s_abut: Dictionary = _collect_face_abutting_terrace_info(
				mesh_name, s_p0, Vector3(1.0, 0.0, 0.0), Vector3(0.0, 0.0, 1.0), sp.y - sp.x, y_top, y_bot, eff_vis_base_y, all_terrace_rects
			)
			var s_base: float = float(s_abut["vis_base_y"])
			var s_occ: Array[Vector2] = _collect_face_building_intervals(
				s_p0, Vector3(1.0, 0.0, 0.0), Vector3(0.0, 0.0, 1.0), sp.y - sp.x, s_base, y_top, buildings
			)
			s_occ.append_array(s_abut["blocked"] as Array[Vector2])
			_emit_articulated_retaining_face(
				b, s_p0, s_p1, Vector3(0.0, 0.0, 1.0), y_bot, s_base, y_top,
				masonry_profile, roads, clearance_idx, s_occ, emit_parapet, false
			)
		# West face (-X)
		var w_p0 := Vector3(x0, eff_vis_base_y, z0)
		var w_p1 := Vector3(x0, eff_vis_base_y, z1)
		var w_abut: Dictionary = _collect_face_abutting_terrace_info(
			mesh_name, w_p0, Vector3(0.0, 0.0, 1.0), Vector3(-1.0, 0.0, 0.0), z1 - z0, y_top, y_bot, eff_vis_base_y, all_terrace_rects
		)
		var w_base: float = float(w_abut["vis_base_y"])
		var w_occ: Array[Vector2] = _collect_face_building_intervals(
			w_p0, Vector3(0.0, 0.0, 1.0), Vector3(-1.0, 0.0, 0.0), z1 - z0, w_base, y_top, buildings
		)
		w_occ.append_array(w_abut["blocked"] as Array[Vector2])
		_emit_articulated_retaining_face(
			b, w_p0, w_p1, Vector3(-1.0, 0.0, 0.0), y_bot, w_base, y_top,
			masonry_profile, roads, clearance_idx, w_occ, emit_parapet, false
		)
		# East face (+X)
		var e_p0 := Vector3(x1, eff_vis_base_y, z1)
		var e_p1 := Vector3(x1, eff_vis_base_y, z0)
		var e_abut: Dictionary = _collect_face_abutting_terrace_info(
			mesh_name, e_p0, Vector3(0.0, 0.0, -1.0), Vector3(1.0, 0.0, 0.0), z1 - z0, y_top, y_bot, eff_vis_base_y, all_terrace_rects
		)
		var e_base: float = float(e_abut["vis_base_y"])
		var e_occ: Array[Vector2] = _collect_face_building_intervals(
			e_p0, Vector3(0.0, 0.0, -1.0), Vector3(1.0, 0.0, 0.0), z1 - z0, e_base, y_top, buildings
		)
		e_occ.append_array(e_abut["blocked"] as Array[Vector2])
		_emit_articulated_retaining_face(
			b, e_p0, e_p1, Vector3(1.0, 0.0, 0.0), y_bot, e_base, y_top,
			masonry_profile, roads, clearance_idx, e_occ, emit_parapet, false
		)
		# North face (-Z) for non-Greyharbor elevated terraces where cameras may inspect from north/sides
		if use_profile:
			var n_p0 := Vector3(x1, eff_vis_base_y, z0)
			var n_p1 := Vector3(x0, eff_vis_base_y, z0)
			var n_abut: Dictionary = _collect_face_abutting_terrace_info(
				mesh_name, n_p0, Vector3(-1.0, 0.0, 0.0), Vector3(0.0, 0.0, -1.0), x1 - x0, y_top, y_bot, eff_vis_base_y, all_terrace_rects
			)
			var n_base: float = float(n_abut["vis_base_y"])
			var n_occ: Array[Vector2] = _collect_face_building_intervals(
				n_p0, Vector3(-1.0, 0.0, 0.0), Vector3(0.0, 0.0, -1.0), x1 - x0, n_base, y_top, buildings
			)
			n_occ.append_array(n_abut["blocked"] as Array[Vector2])
			_emit_articulated_retaining_face(
				b, n_p0, n_p1, Vector3(0.0, 0.0, -1.0), y_bot, n_base, y_top,
				masonry_profile, roads, clearance_idx, n_occ, emit_parapet, false
			)
	elif with_buttress_coping:
		var coping_col := Color(0.96, 0.94, 0.89, 0.12)
		var pier_col := Color(0.90, 0.88, 0.83, 0.16)
		for sp: Vector2 in south_spans:
			_push_retaining_box(b, Vector3(sp.x, y_top - 1.4, z1), Vector3(sp.y, y_top - 1.4, z1), Vector3(0.0, 0.0, 1.0), 0.0, 1.85, 1.6, 6, 12, coping_col)
		var s_span: float = x1 - x0
		var s_piers: int = clampi(int(floor(s_span / 18.0)), 1, 22)
		for spi: int in range(s_piers + 1):
			var px: float = lerpf(x0 + 4.0, x1 - 4.0, float(spi) / float(maxi(s_piers, 1)))
			_push_retaining_box(b, Vector3(px - 1.4, y_bot, z1 + 0.45), Vector3(px + 1.4, y_bot, z1 + 0.45), Vector3(0.0, 0.0, 1.0), 0.0, drop_m - 0.5, 2.0, 12, 16, pier_col)

	var mat := _get_v2_surface_material("terrace", facade_layer)
	var mesh := _v2_commit_mesh(b, mat)
	var cx: float = (x0 + x1) * 0.5
	var cz: float = (z0 + z1) * 0.5
	return _make_v2_mesh_instance(
		mesh_name, mesh, "masterplan_terrace",
		Vector2i(int(floor(cx / 32.0)), int(floor(cz / 32.0))),
		"natural", "terrace:%s:%s" % [owner_tag, mesh_name]
	)


func _build_greyharbor_hillside_backdrop() -> MeshInstance3D:
	# Deterministic stepped coastal headland + northern amphitheater ridge behind Greyharbor
	# so panoramas (Cam 01, 05, 06, 07, 08) frame a grounded coastal peninsula instead of floating slabs.
	var b := V2MeshBuilder.new()
	var nx: int = 36
	var nz: int = 24
	var x0: float = -1050.0
	var x1: float = 1050.0
	var z0: float = -1750.0
	var z1: float = -340.0

	var grid_pos: Array[Vector3] = []
	grid_pos.resize((nx + 1) * (nz + 1))

	for iz: int in range(nz + 1):
		var tz: float = float(iz) / float(nz)
		var wz: float = lerpf(z0, z1, tz)
		for ix: int in range(nx + 1):
			var tx: float = float(ix) / float(nx)
			var wx: float = lerpf(x0, x1, tx)
			# Smooth rising amphitheater slope strictly BELOW city terrace datums so it never pokes through streets!
			var north_t: float = clampf((-340.0 - wz) / 960.0, 0.0, 1.0)
			var east_boost: float = clampf((wx + 120.0) / 760.0, 0.0, 1.0) * 18.0
			var ridge_back: float = clampf((-1260.0 - wz) / 480.0, 0.0, 1.0) * 68.0
			var base_h: float = -4.0 + pow(north_t, 1.35) * 124.0 + east_boost * north_t + ridge_back
			# Deterministic low-frequency coastal headland undulation (not random!)
			var undul: float = sin(wx * 0.0085) * 6.5 + cos(wz * 0.0095 + 0.7) * 5.0
			var h: float = base_h + undul * (0.25 + 0.75 * clampf((-1250.0 - wz) / 300.0, 0.0, 1.0))
			# Strictly clamp below authored city terrace levels inside the city footprint
			if wx >= -280.0 and wx <= 520.0 and wz >= -1240.0:
				var max_city_under: float = 8.5
				if wx >= 88.0 and wx <= 186.0 and wz >= -660.0 and wz <= -500.0:
					# Keep Grand Stair Spine & Mediterranean stepped garden terrace corridor strictly clear
					max_city_under = 9.5
				elif wz < -1040.0:
					max_city_under = 131.0 if wx < 480.0 else 147.0
				elif wz < -805.0:
					max_city_under = 73.5
				elif wz < -518.0:
					max_city_under = 38.0
				h = minf(h, max_city_under)
			grid_pos[iz * (nx + 1) + ix] = Vector3(wx, h, wz)

	for iz: int in range(nz):
		for ix: int in range(nx):
			var i00: int = iz * (nx + 1) + ix
			var i10: int = i00 + 1
			var i01: int = i00 + (nx + 1)
			var i11: int = i01 + 1
			var p00: Vector3 = grid_pos[i00]
			var p10: Vector3 = grid_pos[i10]
			var p11: Vector3 = grid_pos[i11]
			var p01: Vector3 = grid_pos[i01]
			var n_avg: Vector3 = ((p10 - p00).cross(p01 - p00)).normalized()
			if n_avg.y < 0.0:
				n_avg = -n_avg
			var avg_y: float = (p00.y + p10.y + p11.y + p01.y) * 0.25
			var is_steep: bool = n_avg.y < 0.80
			var pri_k: int = 2 if (is_steep or avg_y > 168.0) else 0
			var sec_k: int = 3 if is_steep else 2
			var tint := Color(0.88, 0.94, 0.82, 0.26 if is_steep else 0.18)
			_v2_push_quad(
				b, p00, p10, p11, p01, n_avg, tint,
				Vector2(float(pri_k), float(sec_k)),
				Vector4(p00.x, p00.z, float(ZONE_NATURAL), 3.0),
				Vector4(p10.x, p10.z, float(ZONE_NATURAL), 3.0),
				Vector4(p11.x, p11.z, float(ZONE_NATURAL), 3.0),
				Vector4(p01.x, p01.z, float(ZONE_NATURAL), 3.0)
			)

	var mat := _get_v2_surface_material("hillside", 13)
	var mesh := _v2_commit_mesh(b, mat)
	return _make_v2_mesh_instance(
		"Terrace_CoastalHillsideBackdrop", mesh, "masterplan_hillside",
		Vector2i(0, -32), "natural", "terrace:greyharbor:hillside_backdrop"
	)


func _build_capital_framing_backdrop(masterplan: Dictionary, min_city_elev: float) -> MeshInstance3D:
	var city_id: String = str(masterplan.get("cityId", ""))
	var bounds: Array = masterplan.get("masterplanBoundsXZ", []) as Array
	if bounds.size() != 4:
		return null
	var bx0: float = float(bounds[0])
	var bz0: float = float(bounds[1])
	var bx1: float = float(bounds[2])
	var bz1: float = float(bounds[3])
	var cx: float = (bx0 + bx1) * 0.5
	var cz: float = (bz0 + bz1) * 0.5
	var half_x: float = (bx1 - bx0) * 0.5
	var half_z: float = (bz1 - bz0) * 0.5
	var pad_m: float = 540.0
	var x0: float = bx0 - pad_m
	var x1: float = bx1 + pad_m
	var z0: float = bz0 - pad_m
	var z1: float = bz1 + pad_m

	var pri_base: int = 0
	var sec_base: int = 2
	var ridge_h: float = 56.0
	var tint_base := Color(0.86, 0.92, 0.80, 0.20)
	var fac_l: int = 7
	if city_id == "capital_ironthorn_frostgate":
		pri_base = 19
		sec_base = 16
		ridge_h = 135.0
		tint_base = Color(0.86, 0.91, 0.97, 0.16)
		fac_l = 15
	elif city_id == "capital_copperanvil_ironvein":
		pri_base = 16
		sec_base = 2
		ridge_h = 105.0
		tint_base = Color(0.76, 0.58, 0.46, 0.24)
		fac_l = 13
	elif city_id == "capital_emeraldbough_whitebirch":
		pri_base = 0
		sec_base = 8
		ridge_h = 74.0
		tint_base = Color(0.74, 0.88, 0.72, 0.18)
		fac_l = 1
	elif city_id == "capital_morningstar_dawncrest":
		pri_base = 0
		sec_base = 1
		ridge_h = 52.0
		tint_base = Color(0.92, 0.90, 0.76, 0.18)
		fac_l = 7

	var nx: int = 28
	var nz: int = 28
	var grid_pos: Array[Vector3] = []
	grid_pos.resize((nx + 1) * (nz + 1))
	var under_y: float = min_city_elev - 3.0

	for iz: int in range(nz + 1):
		var wz: float = lerpf(z0, z1, float(iz) / float(nz))
		for ix: int in range(nx + 1):
			var wx: float = lerpf(x0, x1, float(ix) / float(nx))
			var dx_out: float = maxf(0.0, absf(wx - cx) - (half_x + 18.0))
			var dz_out: float = maxf(0.0, absf(wz - cz) - (half_z + 18.0))
			var out_d: float = Vector2(dx_out, dz_out).length()
			var rim_t: float = clampf(out_d / pad_m, 0.0, 1.0)
			# Stronger framing massif behind the north (-Z) acropolis/citadel skyline
			var north_bias: float = clampf((cz - wz) / maxf(half_z + pad_m, 1.0), 0.0, 1.0)
			var south_river_dip: float = 0.0
			if city_id == "capital_morningstar_dawncrest" and wz > bz1 - 90.0:
				south_river_dip = -6.0
			var undul: float = sin(wx * 0.011 + 0.4) * 9.5 + cos(wz * 0.012 - 0.8) * 8.0
			var h: float = under_y + pow(rim_t, 1.35) * ridge_h * (0.42 + 0.78 * north_bias) + undul * rim_t + south_river_dip
			if out_d <= 4.0:
				h = minf(h, under_y)
			grid_pos[iz * (nx + 1) + ix] = Vector3(wx, h, wz)

	var b := V2MeshBuilder.new()
	for iz: int in range(nz):
		for ix: int in range(nx):
			var i00: int = iz * (nx + 1) + ix
			var i10: int = i00 + 1
			var i01: int = i00 + (nx + 1)
			var i11: int = i01 + 1
			var p00: Vector3 = grid_pos[i00]
			var p10: Vector3 = grid_pos[i10]
			var p11: Vector3 = grid_pos[i11]
			var p01: Vector3 = grid_pos[i01]
			var n_avg: Vector3 = ((p10 - p00).cross(p01 - p00)).normalized()
			if n_avg.y < 0.0:
				n_avg = -n_avg
			var is_steep: bool = n_avg.y < 0.82
			var pri_k: int = sec_base if is_steep else pri_base
			var sec_k: int = pri_base if is_steep else sec_base
			_v2_push_quad(
				b, p00, p10, p11, p01, n_avg, tint_base,
				Vector2(float(pri_k), float(sec_k)),
				Vector4(p00.x, p00.z, float(ZONE_NATURAL), 3.0),
				Vector4(p10.x, p10.z, float(ZONE_NATURAL), 3.0),
				Vector4(p11.x, p11.z, float(ZONE_NATURAL), 3.0),
				Vector4(p01.x, p01.z, float(ZONE_NATURAL), 3.0)
			)

	var mat := _get_v2_surface_material("framing_backdrop_%s" % city_id, fac_l)
	var mesh := _v2_commit_mesh(b, mat)
	return _make_v2_mesh_instance(
		"Terrace_FramingBackdrop_%s" % city_id,
		mesh,
		"masterplan_hillside",
		Vector2i(int(floor(cx / 32.0)), int(floor(cz / 32.0))),
		"natural",
		"terrace:%s:framing_backdrop" % city_id
	)


# ============================================================================
# 4. V5-02 Multi-Band Profiled Roads + Wave 6 True 3D Street Micro-Relief
# ============================================================================

func _build_roads(masterplan: Dictionary, parent: Node3D, clearance_idx: Dictionary = {}) -> Dictionary:
	var road_meshes: int = 0
	var road_segments: int = 0
	var city_id: String = str(masterplan.get("cityId", ""))
	var road_profile: Dictionary = _get_capital_masonry_profile(city_id, -1)
	var mat := _get_v2_surface_material("roads", -1)
	var relief_total: Dictionary = StreetReliefBuilder.empty_metrics()

	for r_raw: Variant in (masterplan.get("roads", []) as Array):
		if not (r_raw is Dictionary):
			continue
		var r: Dictionary = r_raw as Dictionary
		var rid: String = str(r.get("id", "road"))
		var kind: String = str(r.get("kind", "commercial_street"))
		var pts_raw: Array = r.get("centerlineXYZ", []) as Array
		if pts_raw.size() < 2:
			continue

		var pts: Array[Vector3] = []
		for pv: Variant in pts_raw:
			if pv is Array and (pv as Array).size() >= 3:
				var pa: Array = pv as Array
				pts.append(Vector3(float(pa[0]), float(pa[1]), float(pa[2])))
		if pts.size() < 2:
			continue

		# Compute smooth mitered horizontal right vectors at each centerline vertex
		var rights: Array[Vector3] = []
		var s_cum: Array[float] = [0.0]
		for i: int in range(pts.size()):
			var tangent := Vector3.ZERO
			if i > 0:
				var seg_prev := pts[i] - pts[i - 1]
				seg_prev.y = 0.0
				if seg_prev.length_squared() > 1e-6:
					tangent += seg_prev.normalized()
				s_cum.append(s_cum[i - 1] + pts[i].distance_to(pts[i - 1]))
			if i + 1 < pts.size():
				var seg_next := pts[i + 1] - pts[i]
				seg_next.y = 0.0
				if seg_next.length_squared() > 1e-6:
					tangent += seg_next.normalized()
			if tangent.length_squared() < 1e-6:
				tangent = Vector3(1.0, 0.0, 0.0)
			else:
				tangent = tangent.normalized()
			var right_v := Vector3(-tangent.z, 0.0, tangent.x).normalized()
			rights.append(right_v)

		var built: Dictionary = StreetReliefBuilder.build_road_and_relief_buffers(
			r, pts, rights, s_cum, road_profile, clearance_idx
		)
		var road_buf: StreetReliefBuilder.V2ReliefBuffer = built["road_buffer"] as StreetReliefBuilder.V2ReliefBuffer
		var relief_buf: StreetReliefBuilder.V2ReliefBuffer = built["relief_buffer"] as StreetReliefBuilder.V2ReliefBuffer
		var r_metrics: Dictionary = built["metrics"] as Dictionary
		StreetReliefBuilder.merge_metrics(relief_total, r_metrics)
		road_segments += int(built.get("road_segments", 0))

		var mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(road_buf, mat)
		var mid_pt: Vector3 = pts[pts.size() / 2]
		var chunk_c := Vector2i(int(floor(mid_pt.x / 32.0)), int(floor(mid_pt.z / 32.0)))
		var mi := _make_v2_mesh_instance(
			"Road_%s" % rid, mesh, "masterplan_road",
			chunk_c, "carriageway", "road:%s" % rid
		)
		mi.set_meta("road_id", rid)
		mi.set_meta("road_kind", kind)
		mi.set_meta("street_relief_metrics", r_metrics)

		if not relief_buf.idx.is_empty():
			var relief_mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(relief_buf, mat)
			var rmi := _make_v2_mesh_instance(
				"RoadRelief_%s" % rid, relief_mesh, "masterplan_road_relief",
				chunk_c, "curb", "road_relief:%s" % rid
			)
			rmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			rmi.set_meta("road_id", rid)
			rmi.set_meta("street_relief_metrics", r_metrics)
			mi.add_child(rmi)

		parent.add_child(mi)
		road_meshes += 1

	return {
		"road_meshes": road_meshes,
		"road_segments": road_segments,
		"street_relief": relief_total,
	}


func _build_waterfront_quays(
	masterplan: Dictionary,
	parent: Node3D,
	clearance_idx: Dictionary = {}
) -> Dictionary:
	var city_id: String = str(masterplan.get("cityId", ""))
	if city_id != "pilot_port_hydro_megacity":
		return {"quay_meshes": 0, "quay_relief": StreetReliefBuilder.empty_metrics()}

	# Greyharbor's exposed harbor waterfront terrace edges bordering the sea basin:
	# Customs Quay west (x=146) & south (z=-64), West Wharf east (x=-142) & south (z=-60),
	# plus Sea Gate seawall moles (z=-28) facing the inner harbor.
	var edge_specs: Array[Dictionary] = [
		{
			"id": "gh_customs_quay_west",
			"a": Vector3(146.0, 2.0, -262.0),
			"b": Vector3(146.0, 2.0, -64.0),
			"dir_out": Vector3(-1.0, 0.0, 0.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 4.0,
			"grade_id": 1.0,
		},
		{
			"id": "gh_customs_quay_south",
			"a": Vector3(146.0, 2.0, -64.0),
			"b": Vector3(256.0, 2.0, -64.0),
			"dir_out": Vector3(0.0, 0.0, 1.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 4.0,
			"grade_id": 1.0,
		},
		{
			"id": "gh_west_wharf_east",
			"a": Vector3(-142.0, 2.0, -60.0),
			"b": Vector3(-142.0, 2.0, -262.0),
			"dir_out": Vector3(1.0, 0.0, 0.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 4.0,
			"grade_id": 1.0,
		},
		{
			"id": "gh_west_wharf_south",
			"a": Vector3(-316.0, 2.0, -60.0),
			"b": Vector3(-142.0, 2.0, -60.0),
			"dir_out": Vector3(0.0, 0.0, 1.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 4.0,
			"grade_id": 1.0,
		},
		{
			"id": "gh_mole_west_harbor",
			"a": Vector3(-140.0, 0.0, -28.0),
			"b": Vector3(-13.5, 0.0, -28.0),
			"dir_out": Vector3(0.0, 0.0, -1.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 3.2,
			"grade_id": 1.0,
		},
		{
			"id": "gh_mole_east_harbor",
			"a": Vector3(13.5, 0.0, -28.0),
			"b": Vector3(150.0, 0.0, -28.0),
			"dir_out": Vector3(0.0, 0.0, -1.0),
			"with_fenders": true,
			"with_recesses": true,
			"with_bollards": true,
			"drop_m": 3.2,
			"grade_id": 1.0,
		},
	]

	var built: Dictionary = StreetReliefBuilder.build_waterfront_quay_edge_buffer(edge_specs, clearance_idx)
	var buf: StreetReliefBuilder.V2ReliefBuffer = built["buffer"] as StreetReliefBuilder.V2ReliefBuffer
	var q_metrics: Dictionary = built["metrics"] as Dictionary
	if buf.idx.is_empty():
		return {"quay_meshes": 0, "quay_relief": q_metrics}

	var quays_root := Node3D.new()
	quays_root.name = "WaterfrontQuays"
	parent.add_child(quays_root)

	var mat := _get_v2_surface_material("waterfront_quays", -1)
	var mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(buf, mat)
	var mi := _make_v2_mesh_instance(
		"WaterfrontQuayRelief_%s" % city_id,
		mesh,
		"masterplan_waterfront_quay_relief",
		Vector2i(4, -5),
		"quay",
		"waterfront_quay:%s" % city_id
	)
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.set_meta("street_relief_metrics", q_metrics)
	quays_root.add_child(mi)

	return {
		"quay_meshes": 1,
		"quay_relief": q_metrics,
	}


# ============================================================================
# 5. Concentric Non-Swirled Planar-UV Plaza Paving Rings + True 3D Plaza Relief
# ============================================================================

func _build_plazas(masterplan: Dictionary, parent: Node3D, clearance_idx: Dictionary = {}) -> Dictionary:
	var plaza_meshes: int = 0
	var plaza_rings: int = 0
	var plaza_relief_total: Dictionary = StreetReliefBuilder.empty_metrics()

	for pl_raw: Variant in (masterplan.get("plazas", []) as Array):
		if not (pl_raw is Dictionary):
			continue
		var pl: Dictionary = pl_raw as Dictionary
		var pl_id: String = str(pl.get("id", "plaza"))
		var c_arr: Array = pl.get("centerXYZ", [0.0, 0.0, 0.0]) as Array
		var center := Vector3(float(c_arr[0]), float(c_arr[1]), float(c_arr[2]))
		var r_outer_plaza: float = float(pl.get("outerRadiusM", 14.5))
		var accent_layer: int = int(pl.get("facadeAccentLayer", 10))
		var rings: Array = pl.get("pavingRings", []) as Array
		if rings.is_empty():
			continue

		var pl_node := Node3D.new()
		pl_node.name = "Plaza_%s" % pl_id
		pl_node.set_meta("plaza_id", pl_id)
		parent.add_child(pl_node)

		var mat := _get_v2_surface_material("plaza_%s" % pl_id, accent_layer)
		var ring_idx: int = 0
		for ring_raw: Variant in rings:
			if not (ring_raw is Dictionary):
				continue
			var ring: Dictionary = ring_raw as Dictionary
			var r_in: float = maxf(float(ring.get("innerRadiusM", 0.0)), 0.0)
			var r_out: float = maxf(float(ring.get("outerRadiusM", r_in + 2.0)), r_in + 0.1)
			var pri_k: int = int(ring.get("surfaceLayer", 15))
			var sec_k: int = int(ring.get("secondarySurfaceLayer", 6))
			var rid_name: String = str(ring.get("id", "ring_%d" % ring_idx))
			# Leave clean unobstructed opening for the recessed ring drainage gutter [4.38..4.82m]
			if r_in < StreetReliefBuilder.PLAZA_GUTTER_IN_R_M and r_out > StreetReliefBuilder.PLAZA_GUTTER_IN_R_M and r_out <= StreetReliefBuilder.PLAZA_GUTTER_OUT_R_M + 0.35:
				r_out = StreetReliefBuilder.PLAZA_GUTTER_IN_R_M
			elif r_in >= StreetReliefBuilder.PLAZA_GUTTER_IN_R_M - 0.15 and r_in < StreetReliefBuilder.PLAZA_GUTTER_OUT_R_M and r_out > StreetReliefBuilder.PLAZA_GUTTER_OUT_R_M + 0.4:
				r_in = StreetReliefBuilder.PLAZA_GUTTER_OUT_R_M
			# Slight progressive lift from outer apron (+0.008m) to central medallion (+0.016m)
			var y_top: float = center.y + 0.008 + float(maxi(0, 3 - ring_idx)) * 0.0025

			var b := V2MeshBuilder.new()
			# Subtle contrast tint per concentric ring so each architectural zone reads clearly
			var ring_tints: Array[Color] = [
				Color(1.00, 0.98, 0.93, 0.14), # focal medallion: warm bright ivory ashlar
				Color(0.94, 0.93, 0.90, 0.12), # inner promenade: crisp light ashlar
				Color(0.90, 0.89, 0.86, 0.18), # seating ring: medium flagstone mosaic
				Color(0.87, 0.85, 0.82, 0.16), # outer market apron: warm cobbled tile
			]
			var tint: Color = ring_tints[mini(ring_idx, ring_tints.size() - 1)]

			# CRITICAL: Use ZONE_FRONTAGE (7) in CUSTOM2.z with planar Cartesian (dx, dz)
			# in CUSTOM2.xy so BOTH live Godot AND offline V5-04 CPU PBR replay use
			# crisp non-swirled planar world-XZ tiled UVs (ZERO polar swirl)!
			var zone_planar: float = float(ZONE_FRONTAGE)
			var segs: int = PLAZA_RING_SEGMENTS

			if r_in <= 0.001:
				var mid_r: float = r_out * 0.5
				for i: int in range(segs):
					var th0: float = float(i) * TAU / float(segs)
					var th1: float = float(i + 1) * TAU / float(segs)
					var c0 := Vector3(center.x, y_top, center.z)
					var p0 := Vector3(center.x + cos(th0) * mid_r, y_top, center.z + sin(th0) * mid_r)
					var p1 := Vector3(center.x + cos(th1) * mid_r, y_top, center.z + sin(th1) * mid_r)
					var q0 := Vector3(center.x + cos(th0) * r_out, y_top, center.z + sin(th0) * r_out)
					var q1 := Vector3(center.x + cos(th1) * r_out, y_top, center.z + sin(th1) * r_out)
					_v2_push_tri(
						b, c0, p1, p0, Vector3.UP, tint,
						Vector2(float(pri_k), float(sec_k)),
						Vector4(0.0, 0.0, zone_planar, 0.0),
						Vector4(p1.x - center.x, p1.z - center.z, zone_planar, 0.0),
						Vector4(p0.x - center.x, p0.z - center.z, zone_planar, 0.0)
					)
					_v2_push_quad(
						b, p0, p1, q1, q0, Vector3.UP, tint,
						Vector2(float(pri_k), float(sec_k)),
						Vector4(p0.x - center.x, p0.z - center.z, zone_planar, 0.0),
						Vector4(p1.x - center.x, p1.z - center.z, zone_planar, 0.0),
						Vector4(q1.x - center.x, q1.z - center.z, zone_planar, 0.0),
						Vector4(q0.x - center.x, q0.z - center.z, zone_planar, 0.0)
					)
			else:
				var border_w: float = minf(0.28, (r_out - r_in) * 0.16)
				var r_body_in: float = r_in + border_w
				var border_tint := Color(0.80, 0.78, 0.75, 0.10)
				for i: int in range(segs):
					var th0: float = float(i) * TAU / float(segs)
					var th1: float = float(i + 1) * TAU / float(segs)
					var ct0: float = cos(th0)
					var st0: float = sin(th0)
					var ct1: float = cos(th1)
					var st1: float = sin(th1)
					var bi0 := Vector3(center.x + ct0 * r_in, y_top + 0.002, center.z + st0 * r_in)
					var bi1 := Vector3(center.x + ct1 * r_in, y_top + 0.002, center.z + st1 * r_in)
					var bo0 := Vector3(center.x + ct0 * r_body_in, y_top + 0.002, center.z + st0 * r_body_in)
					var bo1 := Vector3(center.x + ct1 * r_body_in, y_top + 0.002, center.z + st1 * r_body_in)
					_v2_push_quad(
						b, bi0, bi1, bo1, bo0, Vector3.UP, border_tint,
						Vector2(12.0, float(pri_k)),
						Vector4(bi0.x - center.x, bi0.z - center.z, zone_planar, 0.0),
						Vector4(bi1.x - center.x, bi1.z - center.z, zone_planar, 0.0),
						Vector4(bo1.x - center.x, bo1.z - center.z, zone_planar, 0.0),
						Vector4(bo0.x - center.x, bo0.z - center.z, zone_planar, 0.0)
					)
					var p0 := Vector3(center.x + ct0 * r_body_in, y_top, center.z + st0 * r_body_in)
					var p1 := Vector3(center.x + ct1 * r_body_in, y_top, center.z + st1 * r_body_in)
					var q0 := Vector3(center.x + ct0 * r_out, y_top, center.z + st0 * r_out)
					var q1 := Vector3(center.x + ct1 * r_out, y_top, center.z + st1 * r_out)
					_v2_push_quad(
						b, p0, p1, q1, q0, Vector3.UP, tint,
						Vector2(float(pri_k), float(sec_k)),
						Vector4(p0.x - center.x, p0.z - center.z, zone_planar, 0.0),
						Vector4(p1.x - center.x, p1.z - center.z, zone_planar, 0.0),
						Vector4(q1.x - center.x, q1.z - center.z, zone_planar, 0.0),
						Vector4(q0.x - center.x, q0.z - center.z, zone_planar, 0.0)
					)

			var mesh := _v2_commit_mesh(b, mat)
			var mi := _make_v2_mesh_instance(
				"PlazaRing_%s_%s" % [pl_id, rid_name],
				mesh, "masterplan_plaza",
				Vector2i(int(floor(center.x / 32.0)), int(floor(center.z / 32.0))),
				"plaza", "plaza:%s:%s" % [pl_id, rid_name]
			)
			pl_node.add_child(mi)
			plaza_rings += 1
			plaza_meshes += 1
			ring_idx += 1

		# Mount true 3D stepped plaza rim curb, recessed drainage gutter + grates,
		# proud radial stone ribs, 2-step central dais curb, and perimeter curb bollards!
		var mon_clear_r: float = 1.05
		var plaza_obstacles: Array[Dictionary] = []
		var c_xz := Vector2(center.x, center.z)
		for pr: Dictionary in (clearance_idx.get("props", []) as Array):
			var pp: Vector3 = pr["pos"] as Vector3
			if absf(pp.y - center.y) > 2.5:
				continue
			var p2 := Vector2(pp.x, pp.z)
			var dist_c: float = p2.distance_to(c_xz)
			if dist_c <= 1.8:
				var fp2: Vector2 = pr["fp"] as Vector2
				mon_clear_r = maxf(mon_clear_r, 0.52 * maxf(fp2.x, fp2.y) + 0.12)
			elif dist_c <= r_outer_plaza + 3.5:
				plaza_obstacles.append({"xz": p2, "r": maxf(float(pr["r"]), 0.75)})
		for b_it: Dictionary in (clearance_idx.get("buildings", []) as Array):
			var bp: Vector3 = b_it["pos"] as Vector3
			if absf(bp.y - center.y) > 4.0:
				continue
			var b2 := Vector2(bp.x, bp.z)
			var br: float = float(b_it["r_est"])
			if b2.distance_to(c_xz) <= r_outer_plaza + br + 3.0:
				plaza_obstacles.append({"xz": b2, "r": br + 1.4})
		for cam_it: Dictionary in (clearance_idx.get("cameras", []) as Array):
			var eye: Vector3 = cam_it["eye"] as Vector3
			if absf(float(cam_it["pave_y"]) - center.y) > 3.5:
				continue
			var e2 := Vector2(eye.x, eye.z)
			if e2.distance_to(c_xz) <= r_outer_plaza + 8.0:
				plaza_obstacles.append({"xz": e2, "r": 2.6})

		var entry_angles: Array[float] = []
		for seg: Dictionary in (clearance_idx.get("road_segs", []) as Array):
			var sa: Vector3 = seg["a"] as Vector3
			var sb: Vector3 = seg["b"] as Vector3
			if absf(sa.y - center.y) > 2.5 and absf(sb.y - center.y) > 2.5:
				continue
			for ep: Vector3 in [sa, sb]:
				var rel := Vector2(ep.x - center.x, ep.z - center.z)
				var d_ep: float = rel.length()
				if d_ep >= r_outer_plaza * 0.55 and d_ep <= r_outer_plaza + 12.0:
					entry_angles.append(atan2(rel.y, rel.x))
		for cam_it: Dictionary in (clearance_idx.get("cameras", []) as Array):
			var eye: Vector3 = cam_it["eye"] as Vector3
			if absf(float(cam_it["pave_y"]) - center.y) <= 2.5:
				var rel := Vector2(eye.x - center.x, eye.z - center.z)
				if rel.length() >= 4.0 and rel.length() <= r_outer_plaza + 14.0:
					entry_angles.append(atan2(rel.y, rel.x))

		var pl_relief: Dictionary = StreetReliefBuilder.build_plaza_relief_buffer(
			center, r_outer_plaza, mon_clear_r, entry_angles, plaza_obstacles, "carved_below", {}
		)
		var pr_buf: StreetReliefBuilder.V2ReliefBuffer = pl_relief["buffer"] as StreetReliefBuilder.V2ReliefBuffer
		var pr_metrics: Dictionary = pl_relief["metrics"] as Dictionary
		StreetReliefBuilder.merge_metrics(plaza_relief_total, pr_metrics)
		if not pr_buf.idx.is_empty():
			var pr_mesh: ArrayMesh = StreetReliefBuilder.commit_mesh(pr_buf, mat)
			var pr_mi := _make_v2_mesh_instance(
				"PlazaRelief_%s" % pl_id,
				pr_mesh, "masterplan_plaza_relief",
				Vector2i(int(floor(center.x / 32.0)), int(floor(center.z / 32.0))),
				"curb", "plaza_relief:%s" % pl_id
			)
			pr_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			pr_mi.set_meta("plaza_id", pl_id)
			pr_mi.set_meta("plaza_relief_metrics", pr_metrics)
			pl_node.add_child(pr_mi)
			plaza_meshes += 1

	return {
		"plaza_meshes": plaza_meshes,
		"plaza_rings": plaza_rings,
		"plaza_relief": plaza_relief_total,
	}


# ============================================================================
# 6. Articulated V5-13 + Wave 6 Voxel-Craft Retaining Walls & Terraces
# ============================================================================

func _build_retaining_walls(masterplan: Dictionary, parent: Node3D, clearance_idx: Dictionary = {}) -> Dictionary:
	var wall_meshes: int = 0
	var city_id: String = str(masterplan.get("cityId", ""))
	var walls: Array = masterplan.get("retainingWalls", []) as Array
	var buildings: Array = masterplan.get("buildings", []) as Array
	var roads: Array = masterplan.get("roads", []) as Array

	for rw_raw: Variant in walls:
		if not (rw_raw is Dictionary):
			continue
		var rw: Dictionary = rw_raw as Dictionary
		var rwid: String = str(rw.get("id", "retaining_wall"))
		var s_arr: Array = rw.get("startXYZ", [0.0, 0.0, 0.0]) as Array
		var e_arr: Array = rw.get("endXYZ", [0.0, 0.0, 0.0]) as Array
		var p0 := Vector3(float(s_arr[0]), float(s_arr[1]), float(s_arr[2]))
		var p1 := Vector3(float(e_arr[0]), float(e_arr[1]), float(e_arr[2]))
		var height_m: float = maxf(float(rw.get("heightM", 12.0)), 3.0)
		var fac_layer: int = int(rw.get("facadeBindingLayer", 11))
		var profile: Dictionary = _get_capital_masonry_profile(city_id, fac_layer)
		var use_profile: bool = bool(profile.get("use_biome_profile", false))
		var eff_fac_layer: int = int(profile.get("facade_layer", fac_layer)) if use_profile else fac_layer

		var seg_vec: Vector3 = p1 - p0
		var horiz := Vector3(seg_vec.x, 0.0, seg_vec.z)
		var total_len: float = horiz.length()
		if total_len < 1.0:
			continue
		var dir_u: Vector3 = horiz / total_len
		# Outward face normal (for west->east walls along +X, south face is +Z)
		var out_n: Vector3 = Vector3(-dir_u.z, 0.0, dir_u.x).normalized()
		if out_n.z < -0.1:
			out_n = -out_n

		# Detect spans already occupied by authored `mc13_*` retaining wall building modules
		# so our articulated backing wall slots cleanly behind/between them without z-fighting!
		var occupied_intervals: Array[Vector2] = []
		for b_raw: Variant in buildings:
			var b: Dictionary = b_raw as Dictionary
			var bp_arr: Array = b.get("posM", [0.0, 0.0, 0.0]) as Array
			var bp := Vector3(float(bp_arr[0]), float(bp_arr[1]), float(bp_arr[2]))
			if absf(bp.y - p0.y) > 4.0:
				continue
			var rel := Vector3(bp.x - p0.x, 0.0, bp.z - p0.z)
			var along: float = rel.dot(dir_u)
			var perp: float = absf(rel.dot(out_n))
			if along >= -12.0 and along <= total_len + 12.0 and perp <= 6.5:
				var fp: Array = b.get("footprintM", [16.0, 6.0, 24.0]) as Array
				var half_w: float = float(fp[0]) * 0.5 + 1.8
				occupied_intervals.append(Vector2(along - half_w, along + half_w))

		# Detect sloped road crossings through the wall so stair spines / causeways
		# pass cleanly between flanking portal bastion piers!
		var road_gaps: Array[Vector2] = []
		if use_profile:
			for r_raw: Variant in roads:
				if not (r_raw is Dictionary):
					continue
				var r: Dictionary = r_raw as Dictionary
				var pts: Array = r.get("centerlineXYZ", []) as Array
				var half_rw: float = maxf(float(r.get("widthM", 10.0)) * 0.5, 4.5) + 0.65
				for i: int in range(pts.size() - 1):
					var pa_arr: Array = pts[i] as Array
					var pb_arr: Array = pts[i + 1] as Array
					var pa_v := Vector3(float(pa_arr[0]), float(pa_arr[1]), float(pa_arr[2]))
					var pb_v := Vector3(float(pb_arr[0]), float(pb_arr[1]), float(pb_arr[2]))
					var d0: float = Vector3(pa_v.x - p0.x, 0.0, pa_v.z - p0.z).dot(out_n)
					var d1: float = Vector3(pb_v.x - p0.x, 0.0, pb_v.z - p0.z).dot(out_n)
					if d0 * d1 <= 0.0 and absf(d1 - d0) > 0.05:
						var t_hit: float = clampf(-d0 / (d1 - d0), 0.0, 1.0)
						var hit_p: Vector3 = pa_v.lerp(pb_v, t_hit)
						var along_hit: float = Vector3(hit_p.x - p0.x, 0.0, hit_p.z - p0.z).dot(dir_u)
						if along_hit >= -half_rw and along_hit <= total_len + half_rw:
							if hit_p.y >= p0.y - 2.0 and hit_p.y <= p0.y + height_m + 1.5:
								road_gaps.append(Vector2(maxf(0.0, along_hit - half_rw), minf(total_len, along_hit + half_rw)))

		# Build non-overlapping wall segments around road portal gaps
		var wall_spans: Array[Vector2] = [Vector2(0.0, total_len)]
		for gap: Vector2 in road_gaps:
			var next_spans: Array[Vector2] = []
			for sp: Vector2 in wall_spans:
				if gap.y <= sp.x + 0.2 or gap.x >= sp.y - 0.2:
					next_spans.append(sp)
				else:
					if gap.x - sp.x >= 2.0:
						next_spans.append(Vector2(sp.x, gap.x))
					if sp.y - gap.y >= 2.0:
						next_spans.append(Vector2(gap.y, sp.y))
			wall_spans = next_spans

		var b := V2MeshBuilder.new()
		var depth_m: float = 4.6
		var recess_m: float = 3.4 if (not use_profile or not occupied_intervals.is_empty()) else 1.2
		var back_offset: Vector3 = -out_n * recess_m

		var plinth_h: float = minf(3.2, height_m * 0.24)
		var shaft_top: float = maxf(height_m - 1.2, plinth_h + 0.8)
		var plinth_pri: int = int(profile.get("plinth_pri", 16))
		var plinth_sec: int = int(profile.get("plinth_sec", 12))
		var plinth_col: Color = profile.get("plinth_tint", Color(0.76, 0.75, 0.71, 0.24)) as Color
		var wall_pri: int = int(profile.get("wall_pri", 12))
		var wall_sec: int = int(profile.get("wall_sec", 16))
		var wall_col: Color = profile.get("wall_tint", Color(0.89, 0.86, 0.80, 0.18)) as Color
		var coping_pri: int = int(profile.get("coping_pri", 6))
		var coping_sec: int = int(profile.get("coping_sec", 12))
		var coping_col: Color = profile.get("coping_tint", Color(0.97, 0.95, 0.90, 0.12)) as Color
		var pier_pri: int = int(profile.get("pilaster_pri", 12))
		var pier_sec: int = int(profile.get("pilaster_sec", 19))
		var pier_col: Color = profile.get("pilaster_tint", Color(0.93, 0.91, 0.86, 0.14)) as Color

		for sp: Vector2 in wall_spans:
			var sp_a: Vector3 = p0 + dir_u * sp.x + back_offset
			var sp_b: Vector3 = p0 + dir_u * sp.y + back_offset
			# Solid continuous structural backing masonry (plinth + shaft + cap)
			_push_retaining_box(b, sp_a, sp_b, out_n, -0.35, plinth_h, depth_m + 0.35, plinth_pri, plinth_sec, plinth_col, 0.42, false)
			_push_retaining_box(b, sp_a, sp_b, out_n, plinth_h, shaft_top, depth_m, wall_pri, wall_sec, wall_col, 0.0, false)
			_push_retaining_box(b, sp_a, sp_b, out_n, shaft_top, height_m, depth_m + 0.55, coping_pri, coping_sec, coping_col, 0.0, true)

			# Full Wave 6 voxel-craft blind-arcade facade relief on front face of every unoccupied span!
			var front_p0: Vector3 = sp_a + out_n * (depth_m * 0.5)
			var front_p1: Vector3 = sp_b + out_n * (depth_m * 0.5)
			var shifted_occ: Array[Vector2] = []
			for iv: Vector2 in occupied_intervals:
				if iv.y > sp.x + 0.1 and iv.x < sp.y - 0.1:
					shifted_occ.append(Vector2(iv.x - sp.x, iv.y - sp.x))
			_emit_articulated_retaining_face(
				b, front_p0, front_p1, out_n, p0.y - 0.5, p0.y, p0.y + height_m,
				profile, roads, clearance_idx, shifted_occ, true, true
			)

		# Heavy twin portal bastion piers flanking any road opening
		if use_profile:
			var portal_front_off: Vector3 = back_offset + out_n * (depth_m * 0.5 + 0.65)
			for gap: Vector2 in road_gaps:
				for edge_s: float in [gap.x - 1.9, gap.y + 1.9]:
					if edge_s < 1.0 or edge_s > total_len - 1.0:
						continue
					var pa_port: Vector3 = p0 + dir_u * (edge_s - 1.85) + portal_front_off
					var pb_port: Vector3 = p0 + dir_u * (edge_s + 1.85) + portal_front_off
					_push_retaining_box(b, pa_port, pb_port, out_n, -0.25, plinth_h + 0.4, 3.4, plinth_pri, plinth_sec, plinth_col, 0.46, false)
					_push_retaining_box(b, pa_port, pb_port, out_n, plinth_h + 0.4, height_m - 0.4, 2.9, pier_pri, pier_sec, pier_col, 0.0, false)
					_push_retaining_box(b, pa_port, pb_port, out_n, height_m - 0.4, height_m + 0.65, 3.45, coping_pri, coping_sec, coping_col, 0.0, true)

		var mat := _get_v2_surface_material("retaining_%s" % rwid, eff_fac_layer)
		var mesh := _v2_commit_mesh(b, mat)
		var mid_p: Vector3 = (p0 + p1) * 0.5
		var mi := _make_v2_mesh_instance(
			"RetainingWall_%s" % rwid,
			mesh, "masterplan_retaining",
			Vector2i(int(floor(mid_p.x / 32.0)), int(floor(mid_p.z / 32.0))),
			"natural", "retaining:%s" % rwid
		)
		mi.set_meta("retaining_wall_id", rwid)
		mi.set_meta("facade_binding_layer", eff_fac_layer)
		parent.add_child(mi)
		wall_meshes += 1

	return {"wall_meshes": wall_meshes}


func _push_wall_relief_box(
	b: V2MeshBuilder,
	p0: Vector3,
	dir_u: Vector3,
	out_n: Vector3,
	s0: float,
	s1: float,
	d0: float,
	d1: float,
	y0: float,
	y1: float,
	pri_layer: int,
	sec_layer: int,
	tint: Color,
	wetness: float = 0.0,
	emit_bottom: bool = true
) -> void:
	if s1 <= s0 + 0.015 or d1 <= d0 + 0.015 or y1 <= y0 + 0.015:
		return
	var mid_d: float = (d0 + d1) * 0.5
	var thick: float = d1 - d0
	var base_xz := Vector3(p0.x, 0.0, p0.z)
	var pa: Vector3 = base_xz + dir_u * s0 + out_n * mid_d
	var pb: Vector3 = base_xz + dir_u * s1 + out_n * mid_d
	_push_retaining_box(b, pa, pb, out_n, y0, y1, thick, pri_layer, sec_layer, tint, wetness, emit_bottom)


## Emits Teardown / Shadows-of-Doubt voxel-craft architectural relief onto any exposed
## retaining-wall or terrace-cliff face: stepped damp-banded ashlar plinth, rhythmic
## engaged pilasters & battered buttresses (4.8-5.6m), 1-3 stacked tiers of deeply
## recessed blind arches with stepped voxel voussoirs, proud keystones & dark shadow
## boxes, projecting stringcourses & corbelled dentil cornices, optional crenellations,
## iron weep-hole drains with damp streaks, forged-iron wall lantern sconces, and
## terraced stone planter ledges with cascading voxel moss-ivy tufts.
func _emit_articulated_retaining_face(
	b: V2MeshBuilder,
	p0: Vector3,
	p1: Vector3,
	out_n: Vector3,
	y_bot: float,
	vis_base_y: float,
	y_top: float,
	profile: Dictionary,
	roads: Array,
	clearance_idx: Dictionary,
	occupied_intervals: Array[Vector2],
	emit_parapet: bool,
	is_standalone_wall: bool = false
) -> void:
	var horiz := Vector3(p1.x - p0.x, 0.0, p1.z - p0.z)
	var total_len: float = horiz.length()
	if total_len < 3.2:
		return
	var dir_u: Vector3 = horiz / total_len
	var base_y: float = clampf(vis_base_y, y_bot, y_top - 2.2)
	var vis_h: float = y_top - base_y
	if vis_h < 2.2:
		return

	# Resolve masonry palette & biome character
	var wall_pri: int = int(profile.get("wall_pri", 13))
	var wall_sec: int = int(profile.get("wall_sec", 12))
	var wall_tint: Color = profile.get("wall_tint", Color(0.89, 0.86, 0.79, 0.18)) as Color
	var wall_alt_tint: Color = profile.get("wall_alt_tint", Color(0.94, 0.91, 0.84, 0.14)) as Color
	var plinth_pri: int = int(profile.get("plinth_pri", 16))
	var plinth_sec: int = int(profile.get("plinth_sec", 12))
	var plinth_tint: Color = profile.get("plinth_tint", Color(0.72, 0.70, 0.65, 0.24)) as Color
	var pier_pri: int = int(profile.get("pilaster_pri", 6))
	var pier_sec: int = int(profile.get("pilaster_sec", 12))
	var pier_tint: Color = profile.get("pilaster_tint", Color(0.95, 0.92, 0.86, 0.12)) as Color
	var rec_pri: int = int(profile.get("recess_pri", 3))
	var rec_sec: int = int(profile.get("recess_sec", 12))
	var rec_tint: Color = profile.get("recess_tint", Color(0.38, 0.36, 0.34, 0.32)) as Color
	var sc_pri: int = int(profile.get("stringcourse_pri", 6))
	var sc_sec: int = int(profile.get("stringcourse_sec", 12))
	var sc_tint: Color = profile.get("stringcourse_tint", Color(0.96, 0.93, 0.87, 0.12)) as Color
	var cop_pri: int = int(profile.get("coping_pri", 6))
	var cop_sec: int = int(profile.get("coping_sec", 12))
	var cop_tint: Color = profile.get("coping_tint", Color(0.98, 0.96, 0.90, 0.10)) as Color
	var fol_tint: Color = profile.get("foliage_tint", Color(0.28, 0.50, 0.22, 0.16)) as Color
	var soil_tint: Color = profile.get("soil_tint", Color(0.35, 0.28, 0.20, 0.24)) as Color
	var iron_tint := Color(0.24, 0.25, 0.28, 0.22)
	var damp_tint := Color(plinth_tint.r * 0.72, plinth_tint.g * 0.73, plinth_tint.b * 0.74, 0.38)
	var snow_tint := Color(0.96, 0.98, 1.00, 0.08)

	var pier_spacing: float = clampf(float(profile.get("pier_spacing_m", 5.4)), 4.6, 5.8)
	var arch_style: String = str(profile.get("arch_style", "semicircular"))
	var has_crenellations: bool = bool(profile.get("has_crenellations", false))
	var snow_caps: bool = bool(profile.get("snow_caps", false))
	var heavy_moss: bool = bool(profile.get("heavy_moss", false))

	# Subtract occupied building intervals from [0, total_len] so zero relief clips GLBs
	var open_spans: Array[Vector2] = [Vector2(0.0, total_len)]
	for iv: Vector2 in occupied_intervals:
		var next_sp: Array[Vector2] = []
		for sp: Vector2 in open_spans:
			if iv.y <= sp.x + 0.15 or iv.x >= sp.y - 0.15:
				next_sp.append(sp)
			else:
				if iv.x - sp.x >= 3.2:
					next_sp.append(Vector2(sp.x, iv.x))
				if sp.y - iv.y >= 3.2:
					next_sp.append(Vector2(iv.y, sp.y))
		open_spans = next_sp

	# Vertical proportions anchored to visible lower datum `base_y`
	var plinth_bot: float = maxf(y_bot, base_y - 2.6)
	var plinth_lo_h: float = clampf(vis_h * 0.13, 0.75, 1.85)
	var plinth_hi_h: float = plinth_lo_h + clampf(vis_h * 0.04, 0.30, 0.48)
	var cornice_h: float = clampf(vis_h * 0.09, 0.62, 0.96)
	var body_y0: float = base_y + plinth_hi_h
	var body_y1: float = y_top - cornice_h
	var body_h: float = maxf(body_y1 - body_y0, 0.4)

	var num_tiers: int = 1
	if vis_h >= 21.0:
		num_tiers = 3
	elif vis_h >= 11.0:
		num_tiers = 2
	elif vis_h < 3.6:
		num_tiers = 0 # low stepped garden/terrace wall -> recessed ashlar panels + planter ledges

	var pier_w: float = clampf(0.86 + vis_h * 0.012, 0.88, 1.18)
	var half_pier: float = pier_w * 0.5
	var base_xz := Vector3(p0.x, 0.0, p0.z)

	for sp: Vector2 in open_spans:
		var span_len: float = sp.y - sp.x
		if span_len < 3.2:
			continue
		var num_bays: int = clampi(int(round(span_len / pier_spacing)), 1, 64)
		var bay_w: float = span_len / float(num_bays)

		# 1. Stepped battered ashlar base plinth + weathered rising-damp band + continuous cornice cap
		# Process bay-by-bay so any bay encroaching on an adjacent road cleanly skips heavy outward plinth
		for bi: int in range(num_bays):
			var b_s0: float = sp.x + float(bi) * bay_w
			var b_s1: float = sp.x + float(bi + 1) * bay_w
			var b_smid: float = (b_s0 + b_s1) * 0.5
			var mid_world: Vector3 = base_xz + dir_u * b_smid + out_n * 0.75
			var base_in_road: bool = _point_in_road_corridor_xz(mid_world.x, mid_world.z, roads, 0.6, base_y)
			var top_in_road: bool = _point_in_road_corridor_xz(mid_world.x, mid_world.z, roads, 0.6, y_top)

			# Lower & upper stepped base plinth (skip bulky projection if road hugs base)
			if not base_in_road:
				_push_wall_relief_box(b, p0, dir_u, out_n, b_s0, b_s1, -0.18, 0.52, plinth_bot, base_y + plinth_lo_h, plinth_pri, plinth_sec, plinth_tint, 0.52, false)
				_push_wall_relief_box(b, p0, dir_u, out_n, b_s0, b_s1, -0.18, 0.34, base_y + plinth_lo_h, body_y0, sc_pri, sc_sec, plinth_tint.lightened(0.08), 0.26, true)

				# Vertical weep-hole drainage spout + subtle damp runoff streak every 2nd bay (dry masonry!)
				if (bi % 2) == 0 and vis_h >= 3.8 and bay_w >= 3.4:
					var wh_y: float = base_y + plinth_lo_h + 0.14
					_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - 0.24, b_smid + 0.24, 0.26, 0.44, wh_y - 0.08, wh_y + 0.34, sc_pri, sc_sec, sc_tint, 0.35, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - 0.15, b_smid + 0.15, 0.38, 0.48, wh_y, wh_y + 0.24, 11, 16, iron_tint, 0.40, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - 0.22, b_smid + 0.22, 0.50, 0.56, base_y, base_y + plinth_lo_h + 0.04, plinth_pri, 3, damp_tint, 0.68, false)

			# Top 2-step corbelled cornice (dentil brackets + overhanging coping cap + optional snow drift)
			if not top_in_road:
				var corbel_y0: float = y_top - cornice_h
				var cap_y0: float = y_top - cornice_h * 0.46
				var dentil_n: int = clampi(int(round(bay_w / 1.18)), 3, 6)
				for di: int in range(dentil_n):
					var ds: float = lerpf(b_s0 + 0.35, b_s1 - 0.35, (float(di) + 0.5) / float(dentil_n))
					_push_wall_relief_box(b, p0, dir_u, out_n, ds - 0.20, ds + 0.20, -0.12, 0.68, corbel_y0, cap_y0, sc_pri, sc_sec, sc_tint, 0.0, true)
				_push_wall_relief_box(b, p0, dir_u, out_n, b_s0, b_s1, -0.22, 0.88, cap_y0, y_top + 0.06, cop_pri, cop_sec, cop_tint, 0.0, true)
				if snow_caps:
					_push_wall_relief_box(b, p0, dir_u, out_n, b_s0 + 0.08, b_s1 - 0.08, -0.18, 0.84, y_top + 0.06, y_top + 0.22, 6, 12, snow_tint, 0.0, false)

			# Crenellated merlons OR dressed-stone balustrade parapet strictly where clear of roads/buildings/cameras
			if emit_parapet and not top_in_road:
				var para_pt: Vector3 = base_xz + dir_u * b_smid + out_n * 0.15
				if _point_clear_for_wall_parapet(para_pt.x, y_top, para_pt.z, roads, clearance_idx):
					if has_crenellations:
						var m_cnt: int = maxi(1, int(floor(bay_w / 2.6)))
						var m_step: float = bay_w / float(m_cnt)
						for mi_idx: int in range(m_cnt):
							var ms_c: float = b_s0 + (float(mi_idx) + 0.5) * m_step
							var m_hw: float = minf(0.82, m_step * 0.32)
							var mp_w: Vector3 = base_xz + dir_u * ms_c + out_n * 0.15
							if _point_clear_for_wall_parapet(mp_w.x, y_top, mp_w.z, roads, clearance_idx):
								_push_wall_relief_box(b, p0, dir_u, out_n, ms_c - m_hw, ms_c + m_hw, -0.45, 0.34, y_top + 0.04, y_top + 1.04, wall_pri, wall_sec, wall_alt_tint, 0.0, false)
								_push_wall_relief_box(b, p0, dir_u, out_n, ms_c - m_hw - 0.08, ms_c + m_hw + 0.08, -0.50, 0.42, y_top + 1.04, y_top + 1.24, cop_pri, cop_sec, snow_tint if snow_caps else cop_tint, 0.0, true)
					else:
						# Low dressed-stone balustrade wall with recessed panel & cap
						_push_wall_relief_box(b, p0, dir_u, out_n, b_s0 + half_pier, b_s1 - half_pier, -0.35, 0.24, y_top + 0.04, y_top + 0.68, wall_pri, wall_sec, wall_alt_tint, 0.0, false)
						_push_wall_relief_box(b, p0, dir_u, out_n, b_s0 + half_pier - 0.06, b_s1 - half_pier + 0.06, -0.40, 0.32, y_top + 0.68, y_top + 0.84, cop_pri, cop_sec, cop_tint, 0.0, true)

			# 2. Recessed Blind Arches / Relief Niches + Stepped Voxel Voussoirs + Shadow Boxes
			var open_s0: float = b_s0 + half_pier
			var open_s1: float = b_s1 - half_pier
			var open_w: float = open_s1 - open_s0
			if open_w >= 1.8 and not base_in_road:
				if num_tiers == 0:
					# Low stepped garden/terrace wall: recessed ashlar panel + dark backing + planter ledge
					var p_y0: float = body_y0 + 0.16
					var p_y1: float = body_y1 - 0.14
					if p_y1 > p_y0 + 0.6:
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0 + 0.28, open_s1 - 0.28, -0.06, 0.06, p_y0, p_y1, rec_pri, rec_sec, rec_tint, 0.25, false)
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, open_s0 + 0.30, -0.08, 0.38, body_y0, body_y1, wall_pri, wall_sec, wall_alt_tint, 0.0, false)
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s1 - 0.30, open_s1, -0.08, 0.38, body_y0, body_y1, wall_pri, wall_sec, wall_alt_tint, 0.0, false)
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, open_s1, -0.08, 0.42, p_y1, body_y1, sc_pri, sc_sec, sc_tint, 0.0, true)
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, open_s1, -0.08, 0.48, body_y0, p_y0, sc_pri, sc_sec, sc_tint, 0.15, true)
				else:
					var tier_h: float = body_h / float(num_tiers)
					var sc_band_h: float = clampf(tier_h * 0.09, 0.40, 0.56)
					for ti: int in range(num_tiers):
						var t_y0: float = body_y0 + float(ti) * tier_h
						var t_y1: float = body_y0 + float(ti + 1) * tier_h
						# Mid-tier projecting horizontal stringcourse + shadow drip band
						var arch_top_lim: float = t_y1
						if ti < num_tiers - 1:
							arch_top_lim = t_y1 - sc_band_h
							_push_wall_relief_box(b, p0, dir_u, out_n, b_s0, b_s1, -0.15, 0.66, arch_top_lim + 0.14, t_y1 + 0.04, sc_pri, sc_sec, sc_tint, 0.0, true)
							_push_wall_relief_box(b, p0, dir_u, out_n, b_s0, b_s1, -0.15, 0.48, arch_top_lim - 0.04, arch_top_lim + 0.14, plinth_pri, plinth_sec, plinth_tint, 0.0, true)

						var sill_h: float = 0.32
						var arch_y0: float = t_y0 + sill_h
						var arch_h: float = arch_top_lim - arch_y0
						if arch_h < 1.5:
							continue

						# Proud stone sill ledge along base of blind arch
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, open_s1, -0.08, 0.54, t_y0, arch_y0, sc_pri, sc_sec, sc_tint, 0.12 if ti == 0 else 0.0, true)

						# Subtle multi-course tonal variation between tiers & alternating bays
						var spandrel_tint: Color = wall_alt_tint if ((bi + ti) % 2 == 0) else wall_tint
						var jamb_w: float = clampf(open_w * 0.11, 0.28, 0.46)
						var clear_s0: float = open_s0 + jamb_w
						var clear_s1: float = open_s1 - jamb_w
						var clear_w: float = clear_s1 - clear_s0
						var arch_head_h: float = clampf(clear_w * (0.48 if arch_style == "pointed" else 0.38), 0.72, arch_h * 0.42)
						var spring_y: float = arch_top_lim - arch_head_h - 0.36
						spring_y = maxf(spring_y, arch_y0 + 0.65)
						var crown_y: float = arch_top_lim - 0.36

						# Deep dark shadow-box recess backing (+0.09m proud of base plane to prevent distant z-shimmer, 0.35m behind reveal!)
						_push_wall_relief_box(b, p0, dir_u, out_n, clear_s0 - 0.04, clear_s1 + 0.04, -0.04, 0.09, arch_y0, crown_y + 0.05, rec_pri, rec_sec, rec_tint, 0.22 if ti == 0 else 0.08, false)

						# Proud left & right jamb reveals framing the deep shadow recess
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, clear_s0, -0.08, 0.44, arch_y0, spring_y, wall_pri, wall_sec, spandrel_tint, 0.0, false)
						_push_wall_relief_box(b, p0, dir_u, out_n, clear_s1, open_s1, -0.08, 0.44, arch_y0, spring_y, wall_pri, wall_sec, spandrel_tint, 0.0, false)
						# Impost capital blocks where arch springs
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0 - 0.04, clear_s0 + 0.10, -0.08, 0.54, spring_y - 0.22, spring_y + 0.06, sc_pri, sc_sec, sc_tint, 0.0, true)
						_push_wall_relief_box(b, p0, dir_u, out_n, clear_s1 - 0.10, open_s1 + 0.04, -0.08, 0.54, spring_y - 0.22, spring_y + 0.06, sc_pri, sc_sec, sc_tint, 0.0, true)

						# Stepped Voxel Voussoir Arch Head + Solid Spandrel Fill + Proud Keystone
						var steps_n: int = 5 if arch_style == "pointed" else (3 if arch_style == "corbelled" else 4)
						var dy_step: float = (crown_y - spring_y) / float(steps_n)
						for st: int in range(steps_n):
							var sy0: float = spring_y + float(st) * dy_step
							var sy1: float = sy0 + dy_step + 0.02
							var frac: float = float(st + 1) / float(steps_n + 1)
							var inset: float = 0.0
							if arch_style == "pointed":
								inset = clear_w * 0.46 * pow(frac, 0.85)
							elif arch_style == "corbelled":
								inset = clear_w * 0.36 * frac
							else:
								# Semicircular stepped chord
								var sin_v: float = clampf(frac * 0.94, 0.0, 0.96)
								inset = clear_w * 0.5 * (1.0 - sqrt(maxf(0.04, 1.0 - sin_v * sin_v)))
							var ls_in: float = clear_s0 + inset
							var rs_in: float = clear_s1 - inset
							# Solid spandrel fill behind voussoir shoulders
							_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, ls_in, -0.08, 0.42, sy0, sy1, wall_pri, wall_sec, spandrel_tint, 0.0, true)
							_push_wall_relief_box(b, p0, dir_u, out_n, rs_in, open_s1, -0.08, 0.42, sy0, sy1, wall_pri, wall_sec, spandrel_tint, 0.0, true)
							# Proud dressed-stone voussoir rim block
							var v_w: float = minf(0.34, maxf(0.18, ls_in - open_s0))
							_push_wall_relief_box(b, p0, dir_u, out_n, ls_in - v_w, ls_in + 0.04, 0.04, 0.50, sy0, sy1, pier_pri, pier_sec, pier_tint, 0.0, true)
							_push_wall_relief_box(b, p0, dir_u, out_n, rs_in - 0.04, rs_in + v_w, 0.04, 0.50, sy0, sy1, pier_pri, pier_sec, pier_tint, 0.0, true)

						# Top spandrel lintel header closing arch cleanly up to arch_top_lim
						_push_wall_relief_box(b, p0, dir_u, out_n, open_s0, open_s1, -0.08, 0.44, crown_y, arch_top_lim, wall_pri, wall_sec, spandrel_tint, 0.0, true)
						# Proud dressed-stone central keystone (plus riveted iron strap on Ironvein!)
						var ks_hw: float = clampf(clear_w * 0.11, 0.22, 0.36)
						_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - ks_hw, b_smid + ks_hw, 0.04, 0.62, crown_y - 0.22, arch_top_lim - 0.02, cop_pri, cop_sec, cop_tint, 0.0, true)
						if arch_style == "corbelled":
							# Dwarven forged-iron tie-strap across corbelled lintel
							_push_wall_relief_box(b, p0, dir_u, out_n, open_s0 + 0.12, open_s1 - 0.12, 0.42, 0.52, crown_y + 0.06, crown_y + 0.24, 11, 16, iron_tint, 0.0, true)

						# Architectural detail inside the recessed shadow box (iron louvre vent OR relief panel)
						var recess_h: float = spring_y - arch_y0
						if recess_h >= 1.4 and clear_w >= 1.2:
							var mid_ry: float = (arch_y0 + spring_y) * 0.5
							if ((bi + ti) % 2) == 0:
								# Forged-iron drainage/ventilation grille with vertical mullions
								var gw: float = minf(clear_w * 0.42, 0.92)
								var gh: float = minf(recess_h * 0.48, 1.45)
								_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - gw * 0.5 - 0.10, b_smid + gw * 0.5 + 0.10, 0.08, 0.22, mid_ry - gh * 0.5 - 0.10, mid_ry + gh * 0.5 + 0.10, sc_pri, sc_sec, sc_tint.darkened(0.18), 0.0, true)
								_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - gw * 0.5, b_smid + gw * 0.5, 0.08, 0.16, mid_ry - gh * 0.5, mid_ry + gh * 0.5, 11, 16, Color(0.14, 0.15, 0.18, 0.30), 0.0, false)
								for bar_i: int in range(3):
									var bs: float = lerpf(b_smid - gw * 0.34, b_smid + gw * 0.34, float(bar_i) / 2.0)
									_push_wall_relief_box(b, p0, dir_u, out_n, bs - 0.05, bs + 0.05, 0.14, 0.24, mid_ry - gh * 0.5, mid_ry + gh * 0.5, 11, 16, iron_tint, 0.0, false)
							else:
								# Subtle recessed multi-course ashlar relief band & horizontal rustication lines
								_push_wall_relief_box(b, p0, dir_u, out_n, clear_s0 + 0.22, clear_s1 - 0.22, 0.08, 0.20, mid_ry - 0.24, mid_ry + 0.24, sc_pri, sc_sec, spandrel_tint.darkened(0.10), 0.0, true)

			# 3. Terraced Stone Planter Ledges & Cascading Voxel Moss/Ivy Tufts
			var want_planter: bool = ((bi % 2) == 0) if heavy_moss else ((bi % 3) == 1)
			if want_planter and open_w >= 2.0 and not base_in_road:
				var pl_w: float = minf(open_w * 0.68, 2.5)
				var pl_y: float = body_y0 if num_tiers <= 1 else (body_y0 + body_h / float(num_tiers))
				# Raised stone planter box resting flush on sill/stringcourse + dark loam soil
				_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - pl_w * 0.5, b_smid + pl_w * 0.5, 0.22, 0.86, pl_y - 0.04, pl_y + 0.42, sc_pri, sc_sec, sc_tint, 0.24, true)
				_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - pl_w * 0.44, b_smid + pl_w * 0.44, 0.30, 0.78, pl_y + 0.36, pl_y + 0.48, 1, 3, soil_tint, 0.32, false)
				# Stepped voxel foliage mound + hanging moss-ivy drapes clinging directly to masonry!
				var bush_h: float = 0.62 if heavy_moss else 0.44
				_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - pl_w * 0.42, b_smid + pl_w * 0.42, 0.28, 0.88, pl_y + 0.44, pl_y + 0.44 + bush_h, 0, 8, fol_tint, 0.0, true)
				_push_wall_relief_box(b, p0, dir_u, out_n, b_smid - pl_w * 0.26, b_smid + pl_w * 0.28, 0.34, 0.78, pl_y + 0.44 + bush_h - 0.06, pl_y + 0.44 + bush_h * 1.65, 0, 8, fol_tint.lightened(0.08), 0.0, true)
				# Cascading ivy tendrils stepping cleanly down over planter lip
				var tendril_n: int = 3 if heavy_moss else 2
				for ti_iv: int in range(tendril_n):
					var ts: float = lerpf(b_smid - pl_w * 0.34, b_smid + pl_w * 0.34, (float(ti_iv) + 0.5) / float(tendril_n))
					var drop_iv: float = 0.68 + float((bi + ti_iv) % 3) * 0.34
					_push_wall_relief_box(b, p0, dir_u, out_n, ts - 0.22, ts + 0.22, 0.78, 0.94, pl_y + 0.48 - drop_iv * 0.55, pl_y + 0.52, 0, 8, fol_tint.darkened(0.06), 0.10, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, ts - 0.14, ts + 0.14, 0.54, 0.84, pl_y + 0.48 - drop_iv, pl_y + 0.52 - drop_iv * 0.45, 0, 8, fol_tint.darkened(0.12), 0.15, true)
			# Extra cornice moss-ivy drape on heavy_moss capitals (Whitebirch & Greyharbor)
			if heavy_moss and (bi % 3) == 2 and not top_in_road and vis_h >= 5.0:
				var dr_s: float = b_smid + (0.35 if (bi % 2) == 0 else -0.35)
				_push_wall_relief_box(b, p0, dir_u, out_n, dr_s - 0.55, dr_s + 0.55, 0.46, 0.94, y_top - 0.42, y_top + 0.24, 0, 8, fol_tint, 0.0, true)
				_push_wall_relief_box(b, p0, dir_u, out_n, dr_s - 0.32, dr_s + 0.36, 0.44, 0.76, y_top - 1.35, y_top - 0.32, 0, 8, fol_tint.darkened(0.08), 0.0, true)
				_push_wall_relief_box(b, p0, dir_u, out_n, dr_s - 0.16, dr_s + 0.18, 0.42, 0.62, y_top - 2.15, y_top - 1.22, 0, 8, fol_tint.darkened(0.14), 0.0, true)

		# 4. Rhythmic Engaged Pilasters, Stepped Buttress Piers, Quoin Blocks & Wall Lantern Sconces
		for pi: int in range(num_bays + 1):
			var ps: float = sp.x + float(pi) * bay_w
			var p_s0: float = maxf(sp.x, ps - half_pier)
			var p_s1: float = minf(sp.y, ps + half_pier)
			if p_s1 - p_s0 < 0.35:
				continue
			var p_world: Vector3 = base_xz + dir_u * ps + out_n * 0.95
			if _point_in_road_corridor_xz(p_world.x, p_world.z, roads, 0.85, base_y):
				continue

			# Battered lower buttress footing + sloped/stepped weather-cap
			var butt_h: float = clampf(vis_h * 0.28, 1.25, 4.4)
			var butt_d: float = 1.08 if vis_h >= 6.0 else 0.78
			_push_wall_relief_box(b, p0, dir_u, out_n, maxf(sp.x, ps - half_pier - 0.22), minf(sp.y, ps + half_pier + 0.22), -0.18, butt_d, plinth_bot, base_y + butt_h, plinth_pri, plinth_sec, plinth_tint, 0.44, false)
			_push_wall_relief_box(b, p0, dir_u, out_n, maxf(sp.x, ps - half_pier - 0.14), minf(sp.y, ps + half_pier + 0.14), -0.18, butt_d - 0.12, base_y + butt_h, base_y + butt_h + 0.32, cop_pri, cop_sec, cop_tint, 0.18, true)

			# Main engaged pilaster shaft
			_push_wall_relief_box(b, p0, dir_u, out_n, p_s0, p_s1, -0.18, 0.76, base_y + plinth_lo_h, y_top - cornice_h + 0.06, pier_pri, pier_sec, pier_tint, 0.0, false)

			# Rusticated alternating quoin blocks up tall pilasters
			if vis_h >= 7.0:
				var qy: float = base_y + butt_h + 1.4
				var qi: int = 0
				while qy < y_top - cornice_h - 1.2:
					var q_tint: Color = pier_tint.lightened(0.05) if (qi % 2) == 0 else pier_tint.darkened(0.06)
					_push_wall_relief_box(b, p0, dir_u, out_n, maxf(sp.x, p_s0 - 0.08), minf(sp.y, p_s1 + 0.08), 0.68, 0.86, qy, qy + 0.56, pier_pri, pier_sec, q_tint, 0.0, true)
					qy += 2.35
					qi += 1

			# Projecting pilaster capital right beneath cornice + optional pier finial on balustrade walls
			_push_wall_relief_box(b, p0, dir_u, out_n, maxf(sp.x, p_s0 - 0.16), minf(sp.y, p_s1 + 0.16), -0.18, 0.96, y_top - cornice_h - 0.16, y_top - cornice_h + 0.30, cop_pri, cop_sec, cop_tint, 0.0, true)
			if emit_parapet and not has_crenellations and not _point_in_road_corridor_xz(p_world.x, p_world.z, roads, 1.0, y_top):
				var cap_pt: Vector3 = base_xz + dir_u * ps + out_n * 0.15
				if _point_clear_for_wall_parapet(cap_pt.x, y_top, cap_pt.z, roads, clearance_idx):
					_push_wall_relief_box(b, p0, dir_u, out_n, p_s0, p_s1, -0.42, 0.40, y_top + 0.04, y_top + 1.02, pier_pri, pier_sec, pier_tint, 0.0, false)
					_push_wall_relief_box(b, p0, dir_u, out_n, maxf(sp.x, p_s0 - 0.10), minf(sp.y, p_s1 + 0.10), -0.48, 0.48, y_top + 1.02, y_top + 1.22, cop_pri, cop_sec, snow_tint if snow_caps else cop_tint, 0.0, true)

			# Forged-iron wall lantern sconces on alternating pilasters (+ upper tier on tall >=18m walls)
			if pi > 0 and pi < num_bays and (pi % 2) == 1 and vis_h >= 4.2:
				var sconce_ys: Array[float] = [base_y + clampf(vis_h * 0.40, 2.9, 4.4)]
				if vis_h >= 18.0 and (pi % 4) == 1:
					sconce_ys.append(y_top - 5.2)
				for sc_y: float in sconce_ys:
					if sc_y > y_top - cornice_h - 0.9:
						continue
					var sc_world: Vector3 = base_xz + dir_u * ps + out_n * 1.25
					if _point_in_road_corridor_xz(sc_world.x, sc_world.z, roads, 1.4, sc_y):
						continue
					# Iron wall backplate + horizontal arm + angled brace + hood + base bowl
					_push_wall_relief_box(b, p0, dir_u, out_n, ps - 0.16, ps + 0.16, 0.72, 0.84, sc_y - 0.44, sc_y + 0.32, 11, 16, iron_tint, 0.0, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, ps - 0.07, ps + 0.07, 0.80, 1.38, sc_y + 0.14, sc_y + 0.26, 11, 16, iron_tint, 0.0, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, ps - 0.06, ps + 0.06, 0.80, 1.12, sc_y - 0.34, sc_y - 0.22, 11, 16, iron_tint, 0.0, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, ps - 0.24, ps + 0.24, 1.06, 1.54, sc_y + 0.04, sc_y + 0.18, 11, 16, iron_tint, 0.0, true)
					_push_wall_relief_box(b, p0, dir_u, out_n, ps - 0.18, ps + 0.18, 1.12, 1.48, sc_y - 0.46, sc_y - 0.36, 11, 16, iron_tint, 0.0, true)
					# Queue warm glowing amber lantern core for batched single-mesh mount
					var core_center: Vector3 = base_xz + dir_u * ps + out_n * 1.30 + Vector3(0.0, sc_y - 0.16, 0.0)
					_pending_wall_lanterns.append({
						"center": core_center,
						"dir_u": dir_u,
						"out_n": out_n,
						"half_u": 0.15,
						"half_d": 0.15,
						"half_y": 0.21,
					})

	# Suppress unused parameter warning when standalone flag is not needed
	if is_standalone_wall and open_spans.is_empty():
		return


func _get_wall_lantern_material() -> StandardMaterial3D:
	if _wall_lantern_material != null:
		return _wall_lantern_material
	var mat := StandardMaterial3D.new()
	mat.albedo_color = Color(1.00, 0.82, 0.44, 1.0)
	mat.roughness = 0.26
	mat.metallic = 0.05
	mat.emission_enabled = true
	mat.emission = Color(1.00, 0.72, 0.26, 1.0)
	mat.emission_energy_multiplier = 1.45
	_wall_lantern_material = mat
	_emissive_bindings.append({
		"pool_key": "wall_lantern_sconces",
		"group": "wall_sconce",
		"base_strength": 2.4,
		"material": mat,
	})
	return mat


## Mounts all queued retaining-wall lantern glass cores as ONE batched MeshInstance3D
## (zero extra V2 completeness overhead, 1 draw call, clean teardown via parent free).
func _mount_batched_wall_lantern_cores(parent: Node3D, city_id: String) -> int:
	if _pending_wall_lanterns.is_empty():
		return 0
	var positions := PackedVector3Array()
	var normals := PackedVector3Array()
	var uvs := PackedVector2Array()
	var indices := PackedInt32Array()

	var push_quad := func(q0: Vector3, q1: Vector3, q2: Vector3, q3: Vector3, n: Vector3) -> void:
		var bi: int = positions.size()
		positions.append(q0)
		positions.append(q1)
		positions.append(q2)
		positions.append(q3)
		normals.append(n)
		normals.append(n)
		normals.append(n)
		normals.append(n)
		uvs.append(Vector2(0.0, 0.0))
		uvs.append(Vector2(1.0, 0.0))
		uvs.append(Vector2(1.0, 1.0))
		uvs.append(Vector2(0.0, 1.0))
		if ((q1 - q0).cross(q2 - q0)).dot(n) < 0.0:
			indices.append(bi)
			indices.append(bi + 1)
			indices.append(bi + 2)
			indices.append(bi)
			indices.append(bi + 2)
			indices.append(bi + 3)
		else:
			indices.append(bi)
			indices.append(bi + 2)
			indices.append(bi + 1)
			indices.append(bi)
			indices.append(bi + 3)
			indices.append(bi + 2)

	for item: Dictionary in _pending_wall_lanterns:
		var c: Vector3 = item["center"] as Vector3
		var du: Vector3 = item["dir_u"] as Vector3
		var dn: Vector3 = item["out_n"] as Vector3
		var hu: float = float(item.get("half_u", 0.15))
		var hd: float = float(item.get("half_d", 0.15))
		var hy: float = float(item.get("half_y", 0.21))
		var f00: Vector3 = c - du * hu + dn * hd - Vector3(0.0, hy, 0.0)
		var f10: Vector3 = c + du * hu + dn * hd - Vector3(0.0, hy, 0.0)
		var f11: Vector3 = c + du * hu + dn * hd + Vector3(0.0, hy, 0.0)
		var f01: Vector3 = c - du * hu + dn * hd + Vector3(0.0, hy, 0.0)
		var b00: Vector3 = c - du * hu - dn * hd - Vector3(0.0, hy, 0.0)
		var b10: Vector3 = c + du * hu - dn * hd - Vector3(0.0, hy, 0.0)
		var b11: Vector3 = c + du * hu - dn * hd + Vector3(0.0, hy, 0.0)
		var b01: Vector3 = c - du * hu - dn * hd + Vector3(0.0, hy, 0.0)
		push_quad.call(f01, f11, f10, f00, dn)
		push_quad.call(b11, b01, b00, b10, -dn)
		push_quad.call(b01, f01, f00, b00, -du)
		push_quad.call(f11, b11, b10, f10, du)
		push_quad.call(b01, b11, f11, f01, Vector3.UP)
		push_quad.call(f00, f10, b10, b00, Vector3.DOWN)

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = positions
	arrays[Mesh.ARRAY_NORMAL] = normals
	arrays[Mesh.ARRAY_TEX_UV] = uvs
	arrays[Mesh.ARRAY_INDEX] = indices
	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _get_wall_lantern_material())

	var mi := MeshInstance3D.new()
	mi.name = "WallLanternCores_%s" % city_id
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	mi.set_meta("mesh_source", "masterplan_wall_lantern_cores")
	mi.set_meta("surface_zone", "fixture")
	mi.set_meta("owner_id", "masterplan_wall_lanterns:%s" % city_id)
	parent.add_child(mi)
	var cnt: int = _pending_wall_lanterns.size()
	return cnt


func _push_retaining_box(
	b: V2MeshBuilder,
	p0: Vector3,
	p1: Vector3,
	out_n: Vector3,
	y0_off: float,
	y1_off: float,
	thickness: float,
	pri_layer: int,
	sec_layer: int,
	tint: Color,
	wetness: float = 0.0,
	emit_bottom: bool = true
) -> void:
	var half_t: float = thickness * 0.5
	var f00 := p0 + out_n * half_t + Vector3(0.0, y0_off, 0.0)
	var f10 := p1 + out_n * half_t + Vector3(0.0, y0_off, 0.0)
	var f11 := p1 + out_n * half_t + Vector3(0.0, y1_off, 0.0)
	var f01 := p0 + out_n * half_t + Vector3(0.0, y1_off, 0.0)

	var b00 := p0 - out_n * half_t + Vector3(0.0, y0_off, 0.0)
	var b10 := p1 - out_n * half_t + Vector3(0.0, y0_off, 0.0)
	var b11 := p1 - out_n * half_t + Vector3(0.0, y1_off, 0.0)
	var b01 := p0 - out_n * half_t + Vector3(0.0, y1_off, 0.0)

	var uv2 := Vector2(float(pri_layer), float(sec_layer))
	var zf: float = float(ZONE_NATURAL)
	var dir_x: Vector3 = (p1 - p0).normalized()
	var front_use_z: bool = absf(out_n.x) > absf(out_n.z)
	var side_use_z: bool = absf(dir_x.x) > absf(dir_x.z)

	# Front face (+out_n)
	_v2_push_quad(b, f01, f11, f10, f00, out_n, tint, uv2,
		Vector4(f01.z if front_use_z else f01.x, f01.y, zf, 0.0),
		Vector4(f11.z if front_use_z else f11.x, f11.y, zf, 0.0),
		Vector4(f10.z if front_use_z else f10.x, f10.y, zf, 0.0),
		Vector4(f00.z if front_use_z else f00.x, f00.y, zf, 0.0), wetness)
	# Back face (-out_n)
	_v2_push_quad(b, b11, b01, b00, b10, -out_n, tint, uv2,
		Vector4(b11.z if front_use_z else b11.x, b11.y, zf, 0.0),
		Vector4(b01.z if front_use_z else b01.x, b01.y, zf, 0.0),
		Vector4(b00.z if front_use_z else b00.x, b00.y, zf, 0.0),
		Vector4(b10.z if front_use_z else b10.x, b10.y, zf, 0.0), wetness)
	# Top cap (+Y)
	_v2_push_quad(b, b01, b11, f11, f01, Vector3.UP, tint, uv2,
		Vector4(b01.x, b01.z, zf, 0.0), Vector4(b11.x, b11.z, zf, 0.0),
		Vector4(f11.x, f11.z, zf, 0.0), Vector4(f01.x, f01.z, zf, 0.0), wetness)
	# Bottom soffit (-Y) so overhanging cornices, corbels & voussoirs stay solid from below
	if emit_bottom:
		_v2_push_quad(b, f00, f10, b10, b00, Vector3.DOWN, tint.darkened(0.08), uv2,
			Vector4(f00.x, f00.z, zf, 0.0), Vector4(f10.x, f10.z, zf, 0.0),
			Vector4(b10.x, b10.z, zf, 0.0), Vector4(b00.x, b00.z, zf, 0.0), wetness)
	# Left end (-dir_x)
	_v2_push_quad(b, b01, f01, f00, b00, -dir_x, tint, uv2,
		Vector4(b01.z if side_use_z else b01.x, b01.y, zf, 0.0),
		Vector4(f01.z if side_use_z else f01.x, f01.y, zf, 0.0),
		Vector4(f00.z if side_use_z else f00.x, f00.y, zf, 0.0),
		Vector4(b00.z if side_use_z else b00.x, b00.y, zf, 0.0), wetness)
	# Right end (+dir_x)
	_v2_push_quad(b, f11, b11, b10, f10, dir_x, tint, uv2,
		Vector4(f11.z if side_use_z else f11.x, f11.y, zf, 0.0),
		Vector4(b11.z if side_use_z else b11.x, b11.y, zf, 0.0),
		Vector4(b10.z if side_use_z else b10.x, b10.y, zf, 0.0),
		Vector4(f10.z if side_use_z else f10.x, f10.y, zf, 0.0), wetness)


# ============================================================================
# 7. Real Baked GLB Building & Prop Hydration (Strict Zero Fallback)
# ============================================================================

func _hydrate_entries(
	items: Array,
	parent: Node3D,
	kind_label: String,
	with_collision: bool,
	out_errors: Array[String]
) -> Dictionary:
	var hydrated: int = 0
	var missing: Array[String] = []
	var unique_assets: Dictionary = {}
	var max_grounding_err: float = 0.0

	for raw_item: Variant in items:
		if not (raw_item is Dictionary):
			continue
		var item: Dictionary = raw_item as Dictionary
		var item_id: String = str(item.get("id", ""))
		var asset_id: String = str(item.get("assetId", "")).strip_edges()
		var pos_arr: Array = item.get("posM", [0.0, 0.0, 0.0]) as Array
		var yaw_deg: float = float(item.get("yawDeg", 0.0))
		if asset_id.is_empty() or pos_arr.size() < 3:
			out_errors.append("%s %s missing assetId or posM" % [kind_label, item_id])
			continue

		var h_opts: Dictionary = {
			"node_name": item_id,
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"collision": with_collision,
		}
		var hres: Dictionary = _asset_hydrator.call("hydrate_asset", asset_id, null, Transform3D.IDENTITY, h_opts) as Dictionary
		var node: Node3D = hres.get("node", null) as Node3D
		var hfrom: String = str(hres.get("hydrated_from", "fallback"))
		var used_fb: bool = bool(hres.get("used_temp_fallback", false)) or bool(hres.get("fallback_resolved", false))
		var glb_path: String = str(hres.get("glb_path", ""))

		if not bool(hres.get("ok", false)) or node == null or hfrom == "fallback" or hfrom == "catalog_fallback" or used_fb or glb_path.is_empty():
			if node != null and is_instance_valid(node):
				node.free()
			missing.append("%s:%s" % [item_id, asset_id])
			out_errors.append("Failed strict GLB hydration for %s %s (%s): %s" % [kind_label, item_id, asset_id, str(hres.get("error", hfrom))])
			continue

		# Compute exact live-mesh local AABB minY (cached per assetId) so every GLB sits
		# strictly flush on authored `posM.y` regardless of stale sidecar metadata.
		var local_aabb: AABB = _get_or_compute_local_mesh_aabb(asset_id, node)
		var lift_y: float = -local_aabb.position.y if (local_aabb.size.length_squared() > 1e-6 and is_finite(local_aabb.position.y)) else 0.0
		var target_pos := Vector3(float(pos_arr[0]), float(pos_arr[1]) + lift_y, float(pos_arr[2]))
		var yaw_rad: float = deg_to_rad(yaw_deg)
		node.transform = Transform3D(Basis(Vector3.UP, yaw_rad), target_pos)

		# Verify world grounding delta after transform
		var grounded_min_y: float = target_pos.y + local_aabb.position.y
		max_grounding_err = maxf(max_grounding_err, absf(grounded_min_y - float(pos_arr[1])))

		# Attach masterplan provenance metadata directly on the hydrated GLB root
		node.set_meta("masterplan_item_id", item_id)
		node.set_meta("masterplan_kind", kind_label)
		node.set_meta("district", str(item.get("district", "")))
		node.set_meta("owner_id", "%s:%s" % [kind_label, item_id])
		if kind_label == "building":
			node.set_meta("lot_id", str(item.get("lotId", "")))
			node.set_meta("facade_binding_layer", int(item.get("facadeBindingLayer", 0)))
			node.set_meta("role", str(item.get("role", "")))
		else:
			node.set_meta("cluster_id", str(item.get("clusterId", "")))
			node.set_meta("prop_role", str(item.get("propRole", "")))
			node.set_meta("surface_zone", str(item.get("surfaceZone", "")))

		parent.add_child(node)
		hydrated += 1
		unique_assets[asset_id] = true

	return {
		"hydrated": hydrated,
		"missing": missing,
		"unique_assets": unique_assets,
		"max_grounding_error_m": snappedf(max_grounding_err, 0.0001),
	}


## Hydrates authored capital props with automatic MultiMeshInstance3D batching for
## repeated non-interactive props (count >= min_instancing_count), computing exact
## union custom_aabb and role-tuned visibility_range_end while preserving strict GLB
## provenance and SeedSceneSnapshotExporter compatibility.
func _hydrate_props_with_instancing(
	items: Array,
	props_parent: Node3D,
	instanced_parent: Node3D,
	with_collision: bool,
	use_instancing: bool,
	min_instancing_count: int,
	keep_prop_anchors: bool,
	out_errors: Array[String]
) -> Dictionary:
	if not use_instancing:
		var plain: Dictionary = _hydrate_entries(items, props_parent, "prop", with_collision, out_errors)
		for ch: Node in props_parent.get_children():
			if ch is Node3D:
				var egroup: String = _classify_prop_emissive_group(str(ch.get_meta("prop_role", "")))
				if not egroup.is_empty():
					_bind_individual_prop_emissive_materials(ch as Node3D, str(ch.get_meta("entry_id", ch.name)), egroup)
		plain["prop_instancing"] = {
			"enabled": false,
			"min_count": min_instancing_count,
			"batches_created": 0,
			"multimesh_nodes": 0,
			"instanced_props": 0,
			"individual_props": int(plain.get("hydrated", 0)),
			"draw_calls_saved": 0,
			"visibility_ranges_applied": 0,
		}
		return plain

	# Group eligible non-interactive props by assetId (count >= min_instancing_count)
	var eligible_groups: Dictionary = {}
	var individual_items: Array = []
	for raw_item: Variant in items:
		if not (raw_item is Dictionary):
			continue
		var item: Dictionary = raw_item as Dictionary
		var asset_id: String = str(item.get("assetId", "")).strip_edges()
		if asset_id.is_empty() or not _is_prop_item_instancing_eligible(item):
			individual_items.append(item)
			continue
		if not eligible_groups.has(asset_id):
			eligible_groups[asset_id] = []
		(eligible_groups[asset_id] as Array).append(item)

	var batched_assets: Array[String] = []
	for aid_v: Variant in eligible_groups.keys():
		var aid: String = str(aid_v)
		var grp: Array = eligible_groups[aid] as Array
		if grp.size() >= min_instancing_count:
			batched_assets.append(aid)
		else:
			for it: Variant in grp:
				individual_items.append(it)
	batched_assets.sort()

	var hydrated: int = 0
	var missing: Array[String] = []
	var unique_assets: Dictionary = {}
	var max_grounding_err: float = 0.0
	var batches_created: int = 0
	var multimesh_nodes: int = 0
	var instanced_props: int = 0
	var draw_calls_saved: int = 0
	var visibility_ranges_applied: int = 0
	var store_headless_xforms: bool = (RenderingServer.get_rendering_device() == null)

	for asset_id: String in batched_assets:
		var group_items: Array = eligible_groups[asset_id] as Array
		var first_item: Dictionary = group_items[0] as Dictionary
		var first_id: String = str(first_item.get("id", asset_id))
		var h_opts: Dictionary = {
			"node_name": "Proto_%s" % asset_id.validate_node_name(),
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"collision": with_collision,
		}
		var hres: Dictionary = _asset_hydrator.call("hydrate_asset", asset_id, null, Transform3D.IDENTITY, h_opts) as Dictionary
		var proto: Node3D = hres.get("node", null) as Node3D
		var hfrom: String = str(hres.get("hydrated_from", "fallback"))
		var used_fb: bool = bool(hres.get("used_temp_fallback", false)) or bool(hres.get("fallback_resolved", false))
		var glb_path: String = str(hres.get("glb_path", ""))

		if not bool(hres.get("ok", false)) or proto == null or hfrom == "fallback" or hfrom == "catalog_fallback" or used_fb or glb_path.is_empty():
			if proto != null and is_instance_valid(proto):
				proto.free()
			for g_raw: Variant in group_items:
				var g_it: Dictionary = g_raw as Dictionary
				var g_id: String = str(g_it.get("id", first_id))
				missing.append("%s:%s" % [g_id, asset_id])
				out_errors.append("Failed strict GLB hydration for prop %s (%s): %s" % [g_id, asset_id, str(hres.get("error", hfrom))])
			continue

		# Skip instancing if the hydrated GLB contains dynamic skeletons/animations/lights
		if not _is_proto_node_instancing_safe(proto):
			proto.free()
			for g_raw: Variant in group_items:
				individual_items.append(g_raw)
			continue

		var mesh_parts: Array[Dictionary] = _collect_proto_mesh_parts(proto)
		if mesh_parts.is_empty():
			proto.free()
			for g_raw: Variant in group_items:
				individual_items.append(g_raw)
			continue

		var local_aabb: AABB = _get_or_compute_local_mesh_aabb(asset_id, proto)
		var lift_y: float = -local_aabb.position.y if (local_aabb.size.length_squared() > 1e-6 and is_finite(local_aabb.position.y)) else 0.0
		var proto_colliders: Array[StaticBody3D] = []
		if with_collision:
			proto_colliders = _collect_proto_static_bodies(proto)

		# Compute exact grounded root transforms for all valid instances in this batch first
		var valid_entries: Array[Dictionary] = []
		var root_xforms: Array[Transform3D] = []
		var group_role: String = str(first_item.get("propRole", ""))
		var vis_end_m: float = _resolve_prop_visibility_range_m(group_role)
		if str(first_item.get("clusterId", "")).begins_with("harbor_vessel_"):
			vis_end_m = maxf(vis_end_m, 380.0)
		for g_raw: Variant in group_items:
			var item: Dictionary = g_raw as Dictionary
			var item_id: String = str(item.get("id", ""))
			var pos_arr: Array = item.get("posM", [0.0, 0.0, 0.0]) as Array
			var yaw_deg: float = float(item.get("yawDeg", 0.0))
			if pos_arr.size() < 3:
				out_errors.append("prop %s missing posM" % item_id)
				continue
			var role_i: String = str(item.get("propRole", group_role))
			vis_end_m = maxf(vis_end_m, _resolve_prop_visibility_range_m(role_i))
			var target_pos := Vector3(float(pos_arr[0]), float(pos_arr[1]) + lift_y, float(pos_arr[2]))
			var inst_root_xf := Transform3D(Basis(Vector3.UP, deg_to_rad(yaw_deg)), target_pos)
			var grounded_min_y: float = target_pos.y + local_aabb.position.y
			max_grounding_err = maxf(max_grounding_err, absf(grounded_min_y - float(pos_arr[1])))
			root_xforms.append(inst_root_xf)
			valid_entries.append({"item": item, "role": role_i, "xform": inst_root_xf})

		var inst_count: int = root_xforms.size()
		if inst_count < min_instancing_count:
			proto.free()
			for ve: Dictionary in valid_entries:
				individual_items.append(ve["item"])
			continue

		if keep_prop_anchors or with_collision:
			for ve: Dictionary in valid_entries:
				var item: Dictionary = ve["item"] as Dictionary
				var item_id: String = str(item.get("id", ""))
				var anchor := Node3D.new()
				anchor.name = item_id
				anchor.transform = ve["xform"] as Transform3D
				anchor.set_meta("entry_id", asset_id)
				anchor.set_meta("hydrated_from", hfrom)
				anchor.set_meta("glb_path", glb_path)
				anchor.set_meta("is_snapshot_anchor", true)
				anchor.set_meta("batched_into_multimesh", true)
				anchor.set_meta("masterplan_item_id", item_id)
				anchor.set_meta("masterplan_kind", "prop")
				anchor.set_meta("district", str(item.get("district", "")))
				anchor.set_meta("owner_id", "prop:%s" % item_id)
				anchor.set_meta("cluster_id", str(item.get("clusterId", "")))
				anchor.set_meta("prop_role", str(ve["role"]))
				anchor.set_meta("surface_zone", str(item.get("surfaceZone", "")))
				if with_collision and not proto_colliders.is_empty():
					for sb: StaticBody3D in proto_colliders:
						var dup_sb: Node = sb.duplicate()
						if dup_sb != null:
							anchor.add_child(dup_sb)
				props_parent.add_child(anchor)

		var emissive_group: String = _classify_prop_emissive_group(group_role)
		var part_idx: int = 0
		for part: Dictionary in mesh_parts:
			var part_mesh: Mesh = part["mesh"] as Mesh
			var part_xform: Transform3D = part["local_xform"] as Transform3D
			var part_mat: Material = part["material"] as Material
			var mesh_aabb: AABB = part_mesh.get_aabb()

			var mm := MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			mm.mesh = part_mesh
			mm.instance_count = inst_count
			mm.visible_instance_count = inst_count

			var combined_aabb := AABB()
			var packed_12 := PackedFloat32Array()
			if store_headless_xforms:
				packed_12.resize(inst_count * 12)
			for i: int in range(inst_count):
				var rxf: Transform3D = root_xforms[i]
				var full_xf: Transform3D = rxf * part_xform
				mm.set_instance_transform(i, full_xf)
				var b_aabb: AABB = _xform_aabb(full_xf, mesh_aabb)
				combined_aabb = b_aabb if i == 0 else combined_aabb.merge(b_aabb)
				if store_headless_xforms:
					var exp_xf: Transform3D = rxf if part_idx == 0 else full_xf
					var base_o: int = i * 12
					packed_12[base_o + 0] = exp_xf.basis.x.x
					packed_12[base_o + 1] = exp_xf.basis.x.y
					packed_12[base_o + 2] = exp_xf.basis.x.z
					packed_12[base_o + 3] = exp_xf.basis.y.x
					packed_12[base_o + 4] = exp_xf.basis.y.y
					packed_12[base_o + 5] = exp_xf.basis.y.z
					packed_12[base_o + 6] = exp_xf.basis.z.x
					packed_12[base_o + 7] = exp_xf.basis.z.y
					packed_12[base_o + 8] = exp_xf.basis.z.z
					packed_12[base_o + 9] = exp_xf.origin.x
					packed_12[base_o + 10] = exp_xf.origin.y
					packed_12[base_o + 11] = exp_xf.origin.z
			mm.custom_aabb = combined_aabb

			var mmi := MultiMeshInstance3D.new()
			mmi.name = "MM_%s_p%d" % [asset_id.validate_node_name(), part_idx]
			mmi.multimesh = mm
			mmi.custom_aabb = combined_aabb
			mmi.cast_shadow = int(part["cast_shadow"]) as GeometryInstance3D.ShadowCastingSetting
			mmi.visibility_range_end = vis_end_m
			mmi.visibility_range_end_margin = DEFAULT_PROP_VISIBILITY_MARGIN_M
			if part_mat != null:
				if not emissive_group.is_empty():
					var pooled_mat: Material = _get_or_register_pooled_emissive_material(
						"%s|p%d|%s" % [asset_id, part_idx, emissive_group],
						part_mat,
						emissive_group
					)
					mmi.material_override = pooled_mat
				else:
					mmi.material_override = part_mat
			mmi.set_meta("entry_id", asset_id)
			mmi.set_meta("hydrated_from", hfrom)
			mmi.set_meta("glb_path", glb_path)
			mmi.set_meta("masterplan_prop_batch", true)
			mmi.set_meta("prop_role", group_role)
			mmi.set_meta("part_index", part_idx)
			mmi.set_meta("instanced_count", inst_count)
			mmi.set_meta("surface_zone", str(first_item.get("surfaceZone", "prop")))
			if store_headless_xforms:
				mmi.set_meta("instance_transforms_12", packed_12)
			instanced_parent.add_child(mmi)
			multimesh_nodes += 1
			visibility_ranges_applied += 1
			part_idx += 1

		proto.free()
		batches_created += 1
		instanced_props += inst_count
		hydrated += inst_count
		draw_calls_saved += maxi(0, (inst_count - 1) * mesh_parts.size())
		unique_assets[asset_id] = true

	# Hydrate remaining unique (count < min_instancing_count) or interactive props individually
	var indiv_stats: Dictionary = _hydrate_entries(individual_items, props_parent, "prop", with_collision, out_errors)
	hydrated += int(indiv_stats.get("hydrated", 0))
	for m_v: Variant in (indiv_stats.get("missing", []) as Array):
		missing.append(str(m_v))
	for k_v: Variant in (indiv_stats.get("unique_assets", {}) as Dictionary).keys():
		unique_assets[str(k_v)] = true
	max_grounding_err = maxf(max_grounding_err, float(indiv_stats.get("max_grounding_error_m", 0.0)))

	# Bind emissive materials on individual lantern/shopfront props too
	for ch: Node in props_parent.get_children():
		if ch is Node3D and not bool(ch.get_meta("batched_into_multimesh", false)):
			var egroup: String = _classify_prop_emissive_group(str(ch.get_meta("prop_role", "")))
			if not egroup.is_empty():
				_bind_individual_prop_emissive_materials(ch as Node3D, str(ch.get_meta("entry_id", ch.name)), egroup)

	return {
		"hydrated": hydrated,
		"missing": missing,
		"unique_assets": unique_assets,
		"max_grounding_error_m": snappedf(max_grounding_err, 0.0001),
		"prop_instancing": {
			"enabled": true,
			"min_count": min_instancing_count,
			"batches_created": batches_created,
			"multimesh_nodes": multimesh_nodes,
			"instanced_props": instanced_props,
			"individual_props": int(indiv_stats.get("hydrated", 0)),
			"draw_calls_saved": draw_calls_saved,
			"visibility_ranges_applied": visibility_ranges_applied,
		},
	}


static func _is_prop_item_instancing_eligible(item: Dictionary) -> bool:
	if bool(item.get("interactive", false)) or bool(item.get("interactable", false)):
		return false
	if not str(item.get("interactableId", item.get("interactable_id", ""))).strip_edges().is_empty():
		return false
	if bool(item.get("skipMultiMeshBatch", item.get("skip_multimesh_batch", false))):
		return false
	var role: String = str(item.get("propRole", "")).strip_edges().to_lower()
	if NON_INSTANCED_INTERACTIVE_ROLES.has(role):
		return false
	return true


static func _is_proto_node_instancing_safe(proto: Node3D) -> bool:
	if proto.has_meta("interactable_id") or proto.has_meta("skip_multimesh_batch"):
		return false
	var stack: Array[Node] = [proto]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Skeleton3D or cur is AnimationPlayer or cur is GPUParticles3D or cur is CPUParticles3D or cur is Light3D:
			return false
		for ch: Node in cur.get_children():
			stack.append(ch)
	return true


static func _collect_proto_mesh_parts(proto: Node3D) -> Array[Dictionary]:
	var parts: Array[Dictionary] = []
	var stack: Array[Dictionary] = [{"node": proto, "xform": Transform3D.IDENTITY}]
	while not stack.is_empty():
		var entry: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = entry["node"] as Node
		var xf: Transform3D = entry["xform"] as Transform3D
		if cur != proto and cur is Node3D:
			var n3: Node3D = cur as Node3D
			if not n3.visible:
				continue
			xf = xf * n3.transform
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null and mi.mesh.get_surface_count() > 0:
				var mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(0)
				parts.append({
					"mesh": mi.mesh,
					"material": mat,
					"local_xform": xf,
					"cast_shadow": int(mi.cast_shadow),
				})
		for ch: Node in cur.get_children():
			stack.append({"node": ch, "xform": xf})
	return parts


static func _collect_proto_static_bodies(proto: Node3D) -> Array[StaticBody3D]:
	var bodies: Array[StaticBody3D] = []
	var stack: Array[Node] = [proto]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is StaticBody3D:
			bodies.append(cur as StaticBody3D)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return bodies


static func _resolve_prop_visibility_range_m(prop_role: String) -> float:
	var key: String = prop_role.strip_edges().to_lower()
	if PROP_ROLE_VISIBILITY_RANGE_M.has(key):
		return float(PROP_ROLE_VISIBILITY_RANGE_M[key])
	return DEFAULT_PROP_VISIBILITY_RANGE_M


static func _classify_prop_emissive_group(prop_role: String) -> String:
	var key: String = prop_role.strip_edges().to_lower()
	if EMISSIVE_LANTERN_ROLES.has(key):
		return "lantern"
	if EMISSIVE_SHOPFRONT_ROLES.has(key):
		return "shopfront"
	return ""


func _get_or_register_pooled_emissive_material(pool_key: String, src_mat: Material, group_kind: String) -> Material:
	if _emissive_material_pool.has(pool_key):
		return _emissive_material_pool[pool_key] as Material
	var dup: Material = src_mat.duplicate() as Material
	if dup == null:
		return src_mat
	var base_strength: float = 2.0
	if dup is ShaderMaterial:
		var shm: ShaderMaterial = dup as ShaderMaterial
		var cur_em: Variant = shm.get_shader_parameter("emissive_strength")
		if cur_em is float or cur_em is int:
			base_strength = maxf(float(cur_em), 0.5)
	elif dup is StandardMaterial3D:
		var stdm: StandardMaterial3D = dup as StandardMaterial3D
		base_strength = maxf(stdm.emission_energy_multiplier, 0.8) if stdm.emission_enabled else 1.4
	dup.set_meta("emissive_group", group_kind)
	dup.set_meta("base_emissive_strength", base_strength)
	_emissive_material_pool[pool_key] = dup
	_emissive_bindings.append({
		"pool_key": pool_key,
		"group": group_kind,
		"base_strength": base_strength,
		"material": dup,
	})
	return dup


func _bind_individual_prop_emissive_materials(prop_root: Node3D, asset_id: String, group_kind: String) -> void:
	var stack: Array[Node] = [prop_root]
	var idx: int = 0
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			var mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(0)
			if mat != null:
				mi.material_override = _get_or_register_pooled_emissive_material(
					"%s|indiv_%d|%s" % [asset_id, idx, group_kind],
					mat,
					group_kind
				)
				idx += 1
		for ch: Node in cur.get_children():
			stack.append(ch)


func _get_or_compute_local_mesh_aabb(asset_id: String, asset_root: Node3D) -> AABB:
	if _mesh_local_bounds_cache.has(asset_id):
		return _mesh_local_bounds_cache[asset_id] as AABB
	var acc := AABB()
	var has_any: bool = false
	var stack: Array[Dictionary] = [{"node": asset_root, "xform": Transform3D.IDENTITY}]
	while not stack.is_empty():
		var item: Dictionary = stack.pop_back() as Dictionary
		var cur: Node = item["node"] as Node
		var xf: Transform3D = item["xform"] as Transform3D
		if cur != asset_root and cur is Node3D:
			var n3: Node3D = cur as Node3D
			if not n3.visible:
				continue
			xf = xf * n3.transform
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var maabb: AABB = mi.mesh.get_aabb()
				if maabb.size.length_squared() > 1e-8:
					var xaabb: AABB = _xform_aabb(xf, maabb)
					if not has_any:
						acc = xaabb
						has_any = true
					else:
						acc = acc.merge(xaabb)
		for ch: Node in cur.get_children():
			stack.append({"node": ch, "xform": xf})
	if has_any:
		_mesh_local_bounds_cache[asset_id] = acc
	return acc


static func _xform_aabb(xf: Transform3D, box: AABB) -> AABB:
	var lo: Vector3 = box.position
	var hi: Vector3 = box.end
	var first: Vector3 = xf * lo
	var out := AABB(first, Vector3.ZERO)
	for xi: int in range(2):
		var px: float = lo.x if xi == 0 else hi.x
		for yi: int in range(2):
			var py: float = lo.y if yi == 0 else hi.y
			for zi: int in range(2):
				var pz: float = lo.z if zi == 0 else hi.z
				out = out.expand(xf * Vector3(px, py, pz))
	return out


# ============================================================================
# V5-02 Layout v2 ArrayMesh Builder Helpers (100% V5-03 Compliant)
# ============================================================================

class V2MeshBuilder extends RefCounted:
	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var uv: PackedVector2Array = PackedVector2Array()
	var uv2: PackedVector2Array = PackedVector2Array()
	var c0: PackedFloat32Array = PackedFloat32Array()
	var c1: PackedFloat32Array = PackedFloat32Array()
	var c2: PackedFloat32Array = PackedFloat32Array()
	var idx: PackedInt32Array = PackedInt32Array()


static func _v2_push_vert(
	b: V2MeshBuilder,
	p: Vector3,
	n: Vector3,
	col: Color,
	uv2: Vector2,
	c2: Vector4,
	wetness: float = 0.0
) -> int:
	var vi: int = b.pos.size()
	b.pos.append(p)
	b.nrm.append(n)
	b.col.append(col)
	b.uv.append(Vector2(2.0, 0.25))
	b.uv2.append(uv2)
	b.c0.append(0.0)
	b.c0.append(clampf(wetness, 0.0, 1.0))
	b.c0.append(0.0)
	b.c0.append(1.0)
	b.c1.append(0.0)
	b.c1.append(1.0)
	b.c1.append(0.0)
	b.c1.append(0.0)
	b.c2.append(c2.x)
	b.c2.append(c2.y)
	b.c2.append(c2.z)
	b.c2.append(c2.w)
	return vi


static func _v2_push_tri(
	b: V2MeshBuilder,
	p0: Vector3, p1: Vector3, p2: Vector3,
	n: Vector3, col: Color, uv2: Vector2,
	c2_0: Vector4, c2_1: Vector4, c2_2: Vector4,
	wetness: float = 0.0
) -> void:
	var i0: int = _v2_push_vert(b, p0, n, col, uv2, c2_0, wetness)
	var i1: int = _v2_push_vert(b, p1, n, col, uv2, c2_1, wetness)
	var i2: int = _v2_push_vert(b, p2, n, col, uv2, c2_2, wetness)
	if ((p1 - p0).cross(p2 - p0)).dot(n) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)


static func _v2_push_quad(
	b: V2MeshBuilder,
	p0: Vector3, p1: Vector3, p2: Vector3, p3: Vector3,
	n: Vector3, col: Color, uv2: Vector2,
	c2_0: Vector4, c2_1: Vector4, c2_2: Vector4, c2_3: Vector4,
	wetness: float = 0.0
) -> void:
	var i0: int = _v2_push_vert(b, p0, n, col, uv2, c2_0, wetness)
	var i1: int = _v2_push_vert(b, p1, n, col, uv2, c2_1, wetness)
	var i2: int = _v2_push_vert(b, p2, n, col, uv2, c2_2, wetness)
	var i3: int = _v2_push_vert(b, p3, n, col, uv2, c2_3, wetness)
	if ((p1 - p0).cross(p2 - p0)).dot(n) > 0.0:
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i1)
		b.idx.append(i0)
		b.idx.append(i3)
		b.idx.append(i2)
	else:
		b.idx.append(i0)
		b.idx.append(i1)
		b.idx.append(i2)
		b.idx.append(i0)
		b.idx.append(i2)
		b.idx.append(i3)


static func _append_relief_buffer(dst: V2MeshBuilder, src: StreetReliefBuilder.V2ReliefBuffer) -> void:
	if src == null or src.pos.is_empty():
		return
	var base_v: int = dst.pos.size()
	dst.pos.append_array(src.pos)
	dst.nrm.append_array(src.nrm)
	dst.col.append_array(src.col)
	dst.uv.append_array(src.uv)
	dst.uv2.append_array(src.uv2)
	dst.c0.append_array(src.c0)
	dst.c1.append_array(src.c1)
	dst.c2.append_array(src.c2)
	for iv: int in src.idx:
		dst.idx.append(base_v + iv)


static func _v2_commit_mesh(b: V2MeshBuilder, mat: Material) -> ArrayMesh:
	var mesh := ArrayMesh.new()
	if b.pos.is_empty():
		return mesh
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = b.pos
	arrays[Mesh.ARRAY_NORMAL] = b.nrm
	arrays[Mesh.ARRAY_COLOR] = b.col
	arrays[Mesh.ARRAY_TEX_UV] = b.uv
	arrays[Mesh.ARRAY_TEX_UV2] = b.uv2
	arrays[Mesh.ARRAY_CUSTOM0] = b.c0
	arrays[Mesh.ARRAY_CUSTOM1] = b.c1
	arrays[Mesh.ARRAY_CUSTOM2] = b.c2
	arrays[Mesh.ARRAY_INDEX] = b.idx
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays, [], {}, CUSTOM_FORMAT_V2)
	if mat != null:
		mesh.surface_set_material(0, mat)
	return mesh


static func _make_v2_mesh_instance(
	node_name: String,
	mesh: ArrayMesh,
	mesh_source: String,
	chunk_coord: Vector2i,
	surface_zone: String,
	owner_id: String
) -> MeshInstance3D:
	var mi := MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = mesh
	mi.set_meta("mesh_source", mesh_source)
	mi.set_meta("chunk_coord", chunk_coord)
	mi.set_meta("surface_zone", surface_zone)
	mi.set_meta("owner_id", owner_id)
	mi.set_meta("material_layout_version", 2)
	mi.set_meta("has_v2_surface_channels", true)
	return mi
