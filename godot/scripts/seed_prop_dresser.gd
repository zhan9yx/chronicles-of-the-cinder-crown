class_name SeedPropDresser
extends Node3D

## Deterministic Godot 4.7 procedural furniture, prop & world-dressing runtime (`WP-PROP-03`).
##
## Consumes the Rust GDExtension solver (`SeedPropPlacementNode`), authoritative data files
## (`res://data/prop_placement_rules.json` + `res://data/prop_surface_index.json`),
## `SeedWorldGenNode.query_bearing_v7` grounding, and `SeedAssetHydrator` (baked-first,
## zero box placeholders) to enforce RTX 4060 1080p High budgets and bit-exact determinism:
##   1. Exterior districts & wilderness chunks snap via batched `query_bearing_v7` (`<= 10 mm`).
##   2. Strictly `<= 5` static prop draw calls per exterior district:
##        - Up to 4 `MultiMeshInstance3D` nodes for the top-4 highest-repetition baked prototypes.
##        - At most 1 merged `StaticDistrictClutterMesh` (`ArrayMesh`, 1 surface) for all
##          remaining heterogeneous long-tail static props.
##   3. Small props (`max(bounds) < 1.50 m`) disable shadows beyond `25.0 m` (`High` tier),
##      and flat floor rugs always enforce `cast_shadow = OFF` and `collision = false`.
##   4. Interior building hydration uses `< 28.0 m` hydrate / `> 34.0 m` dehydrate hysteresis
##      with `RoomStream` persistence synchronization and `0` orphan node leaks.
##   5. Bit-exact `layout_digest_sha256` invariance across `Low / Medium / High / Ultra`
##      quality tiers and `F5 / F9` state snapshot save/load cycles.

signal district_dressed(district_id: String, placement_count: int, static_draw_calls: int, digest: String)
signal building_hydrated(building_id: String, room_count: int, placement_count: int, digest: String)
signal building_dehydrated(building_id: String, reason: String)

const GDEXT_PLACEMENT_CLASS: StringName = &"SeedPropPlacementNode"
const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const DEFAULT_RULES_PATH: String = "res://data/prop_placement_rules.json"
const DEFAULT_SURFACE_INDEX_PATH: String = "res://data/prop_surface_index.json"

const DEFAULT_MAX_STATIC_DRAW_CALLS_PER_DISTRICT: int = 5
const DEFAULT_MAX_MULTIMESH_TOP_PROTOS: int = 4
const DEFAULT_INTERIOR_HYDRATE_RADIUS_M: float = 28.0
const DEFAULT_INTERIOR_DEHYDRATE_RADIUS_M: float = 34.0
const DEFAULT_DOORWAY_SIGHTLINE_EXTRA_M: float = 4.0
const MERGED_FIXTURE_SHADER := """
shader_type spatial;
uniform float emissive_strength = 2.4;
void fragment() {
	ALBEDO = COLOR.rgb;
	ROUGHNESS = 0.72;
	METALLIC = 0.08;
	EMISSION = COLOR.rgb * COLOR.a * emissive_strength;
}
"""
const DEFAULT_SMALL_PROP_MAX_EXTENT_M: float = 1.50
const DEFAULT_SMALL_PROP_SHADOW_CUTOFF_M: float = 25.0
const DEFAULT_ACTIVE_INTERACTIVE_CAP: int = 24
const SNAPSHOT_SCHEMA_VERSION: int = 1

## Visual-only quality tier policies (100% placement & digest invariant).
const QUALITY_TIER_POLICIES: Dictionary = {
	"Low": {
		"exterior_vis_range_m": 85.0,
		"small_prop_shadow_cutoff_m": 15.0,
		"tall_prop_shadow_cutoff_m": 25.0,
		"interior_hydrate_radius_m": 22.0,
		"interior_dehydrate_radius_m": 28.0,
		"micro_clutter_visibility_ratio": 0.50,
		"max_static_draw_calls_per_district": 5,
	},
	"Medium": {
		"exterior_vis_range_m": 130.0,
		"small_prop_shadow_cutoff_m": 20.0,
		"tall_prop_shadow_cutoff_m": 40.0,
		"interior_hydrate_radius_m": 25.0,
		"interior_dehydrate_radius_m": 31.0,
		"micro_clutter_visibility_ratio": 0.75,
		"max_static_draw_calls_per_district": 5,
	},
	"High": {
		"exterior_vis_range_m": 180.0,
		"small_prop_shadow_cutoff_m": 25.0,
		"tall_prop_shadow_cutoff_m": 65.0,
		"interior_hydrate_radius_m": 28.0,
		"interior_dehydrate_radius_m": 34.0,
		"micro_clutter_visibility_ratio": 1.00,
		"max_static_draw_calls_per_district": 5,
	},
	"Ultra": {
		"exterior_vis_range_m": 240.0,
		"small_prop_shadow_cutoff_m": 35.0,
		"tall_prop_shadow_cutoff_m": 85.0,
		"interior_hydrate_radius_m": 34.0,
		"interior_dehydrate_radius_m": 40.0,
		"micro_clutter_visibility_ratio": 1.00,
		"max_static_draw_calls_per_district": 5,
	},
}

const RUST_INT_KEYS: Dictionary = {
	"world_seed": true,
	"site_revision": true,
	"chunk_x": true,
	"chunk_z": true,
	"floor_id": true,
	"from_floor_id": true,
	"to_floor_id": true,
	"layer": true,
	"clear_samples": true,
	"total_samples": true,
	"revision": true,
}

## Repetitive exterior street/plaza/harbor/wilderness roles routed strictly through the
## `<= 5` draw-call static batcher (even when their catalog sidecars declare approach sockets).
const EXTERIOR_STATIC_ROLES: Dictionary = {
	"curb_lamp_civic": true,
	"curb_lamp_harbor": true,
	"curb_lamp_citadel": true,
	"curb_bollard": true,
	"exterior_bench": true,
	"planter_accent": true,
	"plaza_planter": true,
	"storm_drain": true,
	"harbor_bollard": true,
	"harbor_lamp": true,
	"harbor_rope": true,
	"harbor_cargo_stack": true,
	"warehouse_rack_pallet": true,
	"firewood_fuel": true,
	"wall_ladder": true,
	"wall_decor_sconce_lamp": true,
	"corner_supply_small": true,
	"wilds_boulder_hollow": true,
	"wilds_ground_forage": true,
	"wilds_trail_lantern": true,
	"wilds_trail_bench": true,
	"wilds_camp_cot": true,
	"wilds_camp_lantern": true,
	"wilds_wayshrine": true,
	"shrine_brazier": true,
}

## Hero exterior roles that mount individually via SeedAssetHydrator (up to active cap).
const EXTERIOR_INTERACTIVE_ROLES: Dictionary = {
	"market_stall": true,
	"market_awning": true,
	"plaza_centerpiece_dry": true,
	"plaza_notice_board": true,
	"plaza_portal_arch": true,
	"exterior_cafe_set": true,
	"harbor_crane": true,
	"harbor_cart": true,
	"harbor_spyglass": true,
	"harbor_drying_rack": true,
	"industrial_orecart": true,
	"smithy_forge": true,
	"smithy_quench_trough": true,
	"alley_rain_barrel_dry": true,
	"shop_signpost": true,
	"guild_signboard": true,
	"notice_pillar": true,
	"warehouse_handcart": true,
	"bakery_hutch_rack": true,
	"wilds_camp_hearth": true,
	"wilds_supply_cart": true,
	"wilds_signpost": true,
	"wilds_dry_trough": true,
}

## Hydraulic vessel keywords guaranteeing dry-fluid-container individual hydration & ledgering.
const HYDRAULIC_VESSEL_KEYWORDS: Array[String] = [
	"fountain",
	"well",
	"basin",
	"trough",
	"vat",
	"cistern",
	"rain_gutter",
	"washbasin",
	"bucket",
]

var _placement_node: Node = null
var _hydrator: SeedAssetHydrator = null
var _owns_hydrator: bool = false
var _bearing_provider: Object = null
var _room_stream: Node = null

var _rules_path: String = DEFAULT_RULES_PATH
var _surface_index_path: String = DEFAULT_SURFACE_INDEX_PATH
var _rules_loaded: bool = false
var _rules_summary: Dictionary = {}
var _global_constraints: Dictionary = {}
var _surface_entries_cache: Dictionary = {}
var _cloth_entry_ids: Dictionary = {}

var _quality_tier: String = "High"
var _override_hydrate_radius_m: float = -1.0
var _override_dehydrate_radius_m: float = -1.0
var _active_interactive_cap: int = DEFAULT_ACTIVE_INTERACTIVE_CAP
var _last_viewer_pos: Vector3 = Vector3.ZERO
var _has_viewer_pos: bool = false

var _exterior_root: Node3D = null
var _interior_root: Node3D = null

var _prototype_cache: Dictionary = {}
var _merged_clutter_material: StandardMaterial3D = null
var _merged_fixture_material: ShaderMaterial

var _districts: Dictionary = {}          # district_id -> DistrictRecord Dictionary
var _buildings: Dictionary = {}          # building_id -> BuildingRecord Dictionary
var _standalone_rooms: Dictionary = {}   # "building_id::room_id" -> StandaloneRoomRecord Dictionary
var _stream_room_roots: Dictionary = {}  # room_id -> {root, request, result, small_prop_records}
var _delta_ops: Dictionary = {}          # scope_key -> Array[Dictionary]

var _dry_fluid_containers: Array[Dictionary] = []
var _interactables_registry: Array[Dictionary] = []
var _skipped_unbaked_count: int = 0
var _fallback_box_count: int = 0
var _total_bearing_snapped: int = 0
var _max_grounding_gap_mm: float = 0.0
var _last_shadow_stats: Dictionary = {
	"small_props_on": 0,
	"small_props_off": 0,
	"small_batches_on": 0,
	"small_batches_off": 0,
}


func _exit_tree() -> void:
	cleanup()


## Free all owned Godot nodes, caches, and GDExtension solver handles with 0 orphan leaks.
func cleanup() -> void:
	for did_raw: Variant in _districts.keys():
		var rec: Dictionary = _districts[did_raw] as Dictionary
		var droot: Node = rec.get("root", null) as Node
		_free_node_clean(droot)
	_districts.clear()

	for bid_raw: Variant in _buildings.keys():
		var brec: Dictionary = _buildings[bid_raw] as Dictionary
		var broot: Node = brec.get("root", null) as Node
		_free_node_clean(broot)
		brec["root"] = null
		brec["hydrated"] = false
	_buildings.clear()

	for skey_raw: Variant in _standalone_rooms.keys():
		var srec: Dictionary = _standalone_rooms[skey_raw] as Dictionary
		_free_node_clean(srec.get("root", null) as Node)
	_standalone_rooms.clear()

	for rid_raw: Variant in _stream_room_roots.keys():
		var rrec: Dictionary = _stream_room_roots[rid_raw] as Dictionary
		_free_node_clean(rrec.get("root", null) as Node)
	_stream_room_roots.clear()

	_free_node_clean(_exterior_root)
	_exterior_root = null
	_free_node_clean(_interior_root)
	_interior_root = null
	_free_node_clean(_placement_node)
	_placement_node = null

	_prototype_cache.clear()
	_merged_clutter_material = null
	_rules_loaded = false
	_rules_summary.clear()
	_global_constraints.clear()
	_surface_entries_cache.clear()
	_cloth_entry_ids.clear()
	_delta_ops.clear()
	_dry_fluid_containers.clear()
	_interactables_registry.clear()
	_skipped_unbaked_count = 0
	_fallback_box_count = 0
	_total_bearing_snapped = 0
	_max_grounding_gap_mm = 0.0
	_last_shadow_stats = {
		"small_props_on": 0,
		"small_props_off": 0,
		"small_batches_on": 0,
		"small_batches_off": 0,
	}

	if _owns_hydrator and _hydrator != null:
		_hydrator.clear_cache()
	_hydrator = null
	_owns_hydrator = false
	_bearing_provider = null
	_room_stream = null


func _free_node_clean(node: Node) -> void:
	if node != null and is_instance_valid(node):
		var parent_node: Node = node.get_parent()
		if parent_node != null:
			parent_node.remove_child(node)
		node.free()


## Configure and load authoritative prop placement rules + surface index once.
func configure(
	hydrator: SeedAssetHydrator = null,
	bearing_provider: Object = null,
	quality_tier: String = "High",
	rules_path: String = DEFAULT_RULES_PATH,
	surface_index_path: String = DEFAULT_SURFACE_INDEX_PATH
) -> Dictionary:
	if hydrator != null:
		if _owns_hydrator and _hydrator != null and _hydrator != hydrator:
			_hydrator.clear_cache()
		_hydrator = hydrator
		_owns_hydrator = false
	elif _hydrator == null:
		_hydrator = SeedAssetHydrator.new()
		_owns_hydrator = true

	if bearing_provider != null:
		_bearing_provider = bearing_provider

	var clean_rules_path: String = rules_path.strip_edges()
	var clean_index_path: String = surface_index_path.strip_edges()
	if clean_rules_path.is_empty():
		clean_rules_path = DEFAULT_RULES_PATH
	if clean_index_path.is_empty():
		clean_index_path = DEFAULT_SURFACE_INDEX_PATH

	var paths_changed: bool = (clean_rules_path != _rules_path) or (clean_index_path != _surface_index_path)
	_rules_path = clean_rules_path
	_surface_index_path = clean_index_path

	_ensure_scene_roots()
	var node_ok: bool = _ensure_placement_node()
	if not node_ok:
		return {
			"ok": false,
			"error": "SeedPropPlacementNode GDExtension class unavailable",
			"rules_loaded": false,
		}

	var load_res: Dictionary = {}
	if not _rules_loaded or paths_changed:
		load_res = _load_rules_and_surface_index_once(_rules_path, _surface_index_path)
		if not bool(load_res.get("ok", false)):
			return load_res
	else:
		load_res = {
			"ok": true,
			"error": "",
			"rules_revision": str(_rules_summary.get("rules_revision", "")),
			"archetype_count": int(_rules_summary.get("archetype_count", 0)),
			"template_count": int(_rules_summary.get("template_count", 0)),
			"surface_entry_count": int(_rules_summary.get("surface_entry_count", 0)),
			"rules_loaded_from_json": bool(_rules_summary.get("rules_loaded_from_json", false)),
			"index_loaded_from_json": bool(_rules_summary.get("index_loaded_from_json", false)),
		}

	set_quality_tier(quality_tier)
	return load_res


func ensure_initialized() -> Dictionary:
	if _rules_loaded and _placement_node != null and is_instance_valid(_placement_node):
		_ensure_scene_roots()
		return {
			"ok": true,
			"rules_revision": str(_rules_summary.get("rules_revision", "")),
			"archetype_count": int(_rules_summary.get("archetype_count", 0)),
			"template_count": int(_rules_summary.get("template_count", 0)),
			"surface_entry_count": int(_rules_summary.get("surface_entry_count", 0)),
		}
	return configure(_hydrator, _bearing_provider, _quality_tier, _rules_path, _surface_index_path)


func _ensure_scene_roots() -> void:
	if _exterior_root == null or not is_instance_valid(_exterior_root):
		_exterior_root = Node3D.new()
		_exterior_root.name = "PropDresserExterior"
		add_child(_exterior_root)
	if _interior_root == null or not is_instance_valid(_interior_root):
		_interior_root = Node3D.new()
		_interior_root.name = "PropDresserInterior"
		add_child(_interior_root)


func _ensure_placement_node() -> bool:
	if _placement_node != null and is_instance_valid(_placement_node):
		return true
	if not ClassDB.class_exists(GDEXT_PLACEMENT_CLASS):
		return false
	var inst: Variant = ClassDB.instantiate(GDEXT_PLACEMENT_CLASS)
	if inst is Node:
		_placement_node = inst as Node
		_placement_node.name = "SeedPropPlacementSolver"
		add_child(_placement_node)
		return true
	return false


func _read_text_file(res_path: String) -> String:
	if FileAccess.file_exists(res_path):
		return FileAccess.get_file_as_string(res_path)
	var abs_path: String = ProjectSettings.globalize_path(res_path)
	if FileAccess.file_exists(abs_path):
		return FileAccess.get_file_as_string(abs_path)
	return ""


func _load_rules_and_surface_index_once(rules_path: String, index_path: String) -> Dictionary:
	var rules_raw: String = _read_text_file(rules_path)
	if rules_raw.strip_edges().is_empty():
		return {"ok": false, "error": "missing_or_empty_rules_json: %s" % rules_path}

	var index_raw: String = _read_text_file(index_path)
	if index_raw.strip_edges().is_empty():
		return {"ok": false, "error": "missing_or_empty_surface_index_json: %s" % index_path}

	# Parse compact sidecar entry lookup once for O(1) bounds, baked flag & dry-fluid checks.
	# Handheld `weapon_tool` pickups are strictly Layer 3 tabletop/rack clutter accessed through
	# their host furniture's approach sockets (never floor workstations), so clear floor-nav
	# approach_sockets on handheld weapon_tool entries before passing to SeedPropPlacementNode
	# until interior.rs exempts Layer3 parent_placement_id in verify_interior_invariants.
	_surface_entries_cache.clear()
	var index_for_solver: String = index_raw
	var parsed_index: Variant = JSON.parse_string(index_raw)
	if parsed_index is Dictionary:
		var parsed_dict: Dictionary = parsed_index as Dictionary
		var entries_raw: Variant = parsed_dict.get("entries", {})
		if entries_raw is Dictionary:
			_surface_entries_cache = entries_raw as Dictionary
			var solver_dict: Dictionary = parsed_dict.duplicate(true)
			var solver_entries: Dictionary = solver_dict.get("entries", {}) as Dictionary
			var sanitized_handheld: bool = false
			for eid_raw: Variant in solver_entries.keys():
				var e_raw: Variant = solver_entries[eid_raw]
				if not (e_raw is Dictionary):
					continue
				var ed: Dictionary = e_raw as Dictionary
				# JSON.parse_string converts the u64 audit count to float. Preserve
				# its type when forwarding adjusted handheld sockets to serde.
				if ed.has("stripped_static_water_voxels"):
					var count: Variant = ed["stripped_static_water_voxels"]
					if typeof(count) not in [TYPE_INT, TYPE_FLOAT] or not is_finite(count) or count < 0 or count != floor(count) or count > 9007199254740991:
						return {"ok": false, "error": "invalid_water_voxel_count: " + str(eid_raw)}
					ed["stripped_static_water_voxels"] = int(count)
				if str(ed.get("category", "")).to_lower() == "weapon_tool":
					var socks_raw: Variant = ed.get("approach_sockets", [])
					if socks_raw is Array and not (socks_raw as Array).is_empty():
						ed["approach_sockets"] = []
						sanitized_handheld = true
			if sanitized_handheld:
				# Preserve schema_version integer type for Rust serde_json
				if solver_dict.has("schema_version"):
					solver_dict["schema_version"] = int(solver_dict["schema_version"])
				index_for_solver = JSON.stringify(solver_dict)

	var load_res: Dictionary = _placement_node.call("load_rules_and_index", rules_raw, index_for_solver) as Dictionary
	if not bool(load_res.get("ok", false)):
		return load_res

	_rules_summary = _placement_node.call("get_rules_summary") as Dictionary
	_global_constraints = (_rules_summary.get("global_constraints", {}) as Dictionary).duplicate(true)

	# Populate cloth-animated lookup from full catalog registry (via hydrator) once
	_cloth_entry_ids.clear()
	if _hydrator != null:
		var reg: Dictionary = _hydrator.get_full_catalog_registry()
		var by_id_raw: Variant = reg.get("by_id", {})
		if by_id_raw is Dictionary:
			var by_id: Dictionary = by_id_raw as Dictionary
			for eid_raw: Variant in by_id.keys():
				var er: Variant = by_id[eid_raw]
				if er is Dictionary and bool((er as Dictionary).get("hasClothParts", false)):
					_cloth_entry_ids[str(eid_raw)] = true

	_rules_loaded = true
	return load_res


func set_hydrator(hydrator: SeedAssetHydrator) -> void:
	if hydrator == null:
		return
	if _owns_hydrator and _hydrator != null and _hydrator != hydrator:
		_hydrator.clear_cache()
	_hydrator = hydrator
	_owns_hydrator = false


func set_bearing_provider(provider: Object) -> void:
	_bearing_provider = provider


func get_bearing_provider() -> Object:
	return _bearing_provider


func bind_room_stream(stream_node: Node) -> void:
	_room_stream = stream_node


func get_room_stream() -> Node:
	return _room_stream


func get_placement_node() -> Node:
	return _placement_node


func is_rules_loaded() -> bool:
	return _rules_loaded


func get_rules_summary() -> Dictionary:
	return _rules_summary.duplicate(true)


func set_active_interactive_cap(cap: int) -> void:
	_active_interactive_cap = maxi(1, cap)


func set_interior_hysteresis_radii(hydrate_radius_m: float, dehydrate_radius_m: float) -> void:
	if hydrate_radius_m <= 0.0 or dehydrate_radius_m <= 0.0:
		_override_hydrate_radius_m = -1.0
		_override_dehydrate_radius_m = -1.0
		return
	_override_hydrate_radius_m = hydrate_radius_m
	_override_dehydrate_radius_m = maxf(dehydrate_radius_m, hydrate_radius_m + 2.0)


func get_effective_interior_hydrate_radius_m() -> float:
	if _override_hydrate_radius_m > 0.0:
		return _override_hydrate_radius_m
	var pol: Dictionary = _get_tier_policy(_quality_tier)
	return float(pol.get("interior_hydrate_radius_m", DEFAULT_INTERIOR_HYDRATE_RADIUS_M))


func get_effective_interior_dehydrate_radius_m() -> float:
	if _override_dehydrate_radius_m > 0.0:
		return _override_dehydrate_radius_m
	var pol: Dictionary = _get_tier_policy(_quality_tier)
	return float(pol.get("interior_dehydrate_radius_m", DEFAULT_INTERIOR_DEHYDRATE_RADIUS_M))


func get_effective_small_prop_shadow_cutoff_m() -> float:
	var pol: Dictionary = _get_tier_policy(_quality_tier)
	return float(pol.get("small_prop_shadow_cutoff_m", DEFAULT_SMALL_PROP_SHADOW_CUTOFF_M))


func get_effective_small_prop_max_extent_m() -> float:
	return float(_global_constraints.get("small_prop_max_extent_m", DEFAULT_SMALL_PROP_MAX_EXTENT_M))


func get_max_static_draw_calls_per_district() -> int:
	return mini(
		DEFAULT_MAX_STATIC_DRAW_CALLS_PER_DISTRICT,
		maxi(1, int(_global_constraints.get("max_static_draw_calls_per_district", DEFAULT_MAX_STATIC_DRAW_CALLS_PER_DISTRICT)))
	)


func _normalize_quality_tier(tier: String) -> String:
	match tier.strip_edges().to_lower():
		"low":
			return "Low"
		"medium":
			return "Medium"
		"ultra":
			return "Ultra"
		_:
			return "High"


func _get_tier_policy(tier: String) -> Dictionary:
	var norm: String = _normalize_quality_tier(tier)
	return QUALITY_TIER_POLICIES.get(norm, QUALITY_TIER_POLICIES["High"]) as Dictionary


func get_quality_tier() -> String:
	return _quality_tier


## Applies visual-only quality tier scaling (visibility range, shadow cutoff, non-interactive
## Layer 3/4 visibility ratio). NEVER alters placement positions, seeds, or layout_digest_sha256!
func set_quality_tier(tier: String) -> Dictionary:
	_quality_tier = _normalize_quality_tier(tier)
	var pol: Dictionary = _get_tier_policy(_quality_tier)
	var vis_range_m: float = float(pol.get("exterior_vis_range_m", 180.0))
	var micro_ratio: float = float(pol.get("micro_clutter_visibility_ratio", 1.0))

	if _hydrator != null:
		_hydrator.set_quality_tier(_quality_tier)

	for did_raw: Variant in _districts.keys():
		var drec: Dictionary = _districts[did_raw] as Dictionary
		for mmi_raw: Variant in (drec.get("multimesh_nodes", []) as Array):
			if mmi_raw is MultiMeshInstance3D and is_instance_valid(mmi_raw):
				var mmi: MultiMeshInstance3D = mmi_raw as MultiMeshInstance3D
				var is_small: bool = bool(mmi.get_meta("is_small_prop", false))
				mmi.visibility_range_end = vis_range_m * (0.72 if is_small else 1.0)
				mmi.visibility_range_end_margin = 14.0
		var merged_mi: MeshInstance3D = drec.get("merged_clutter_mesh", null) as MeshInstance3D
		if merged_mi != null and is_instance_valid(merged_mi):
			merged_mi.visibility_range_end = vis_range_m * 0.85
			merged_mi.visibility_range_end_margin = 14.0
		for irec_raw: Variant in (drec.get("interactive_records", []) as Array):
			var irec: Dictionary = irec_raw as Dictionary
			var inode: Node3D = irec.get("node", null) as Node3D
			if inode != null and is_instance_valid(inode):
				_apply_visibility_range_recursive(inode, vis_range_m, 16.0)

	# Apply visual-only Layer 3/4 non-interactive micro-clutter visibility prefix inside buildings
	for bid_raw: Variant in _buildings.keys():
		var brec: Dictionary = _buildings[bid_raw] as Dictionary
		if bool(brec.get("hydrated", false)):
			_apply_micro_clutter_visibility(brec.get("micro_clutter_nodes", []) as Array, micro_ratio)
	for skey_raw: Variant in _standalone_rooms.keys():
		var srec: Dictionary = _standalone_rooms[skey_raw] as Dictionary
		_apply_micro_clutter_visibility(srec.get("micro_clutter_nodes", []) as Array, micro_ratio)

	if _has_viewer_pos:
		update_shadow_governor(_last_viewer_pos)

	return {
		"ok": true,
		"quality_tier": _quality_tier,
		"policy": pol.duplicate(true),
		"combined_digest_sha256": get_combined_digest(),
	}


func _apply_micro_clutter_visibility(records: Array, ratio: float) -> void:
	var total: int = records.size()
	if total == 0:
		return
	var visible_limit: int = int(ceil(float(total) * clampf(ratio, 0.0, 1.0)))
	for idx: int in range(total):
		var rec: Dictionary = records[idx] as Dictionary
		var node: Node3D = rec.get("node", null) as Node3D
		if node != null and is_instance_valid(node):
			node.visible = (idx < visible_limit)


# ============================================================================
# Direct Rust Solver Wrappers (Pure-Data Deterministic Queries)
# ============================================================================

func solve_interior_room_data(request: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("solve_interior_room", JSON.stringify(_sanitize_request_ints(request))) as Dictionary


func solve_building_interiors_data(request: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("solve_building_interiors", JSON.stringify(_sanitize_request_ints(request))) as Dictionary


func solve_exterior_district_data(request: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("solve_exterior_district", JSON.stringify(_sanitize_request_ints(request))) as Dictionary


func solve_wilderness_chunk_data(request: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("solve_wilderness_chunk", JSON.stringify(_sanitize_request_ints(request))) as Dictionary


func verify_layout_invariants(layout_result_json: String, context_json: String = "") -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("verify_layout_invariants", layout_result_json, context_json) as Dictionary


func extract_room_spatial_meta(part_graph: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	return _placement_node.call("extract_room_spatial_meta", JSON.stringify(part_graph)) as Dictionary


# ============================================================================
# Exterior District & Wilderness Dressing + query_bearing_v7 + <= 5 Draw Calls
# ============================================================================

func dress_exterior_district(
	request: Dictionary,
	bearing_provider_override: Object = null,
	mount_scene: bool = true
) -> Dictionary:
	return _dress_exterior_common(false, request, bearing_provider_override, mount_scene, "")


func dress_wilderness_chunk(
	request: Dictionary,
	bearing_provider_override: Object = null,
	mount_scene: bool = true,
	streamed: bool = false
) -> Dictionary:
	return _dress_exterior_common(true, request, bearing_provider_override, mount_scene, "", streamed)


func undress_district(district_id: String) -> void:
	var did: String = district_id.strip_edges()
	if not _districts.has(did):
		return
	var rec: Dictionary = _districts[did] as Dictionary
	_free_node_clean(rec.get("root", null) as Node)
	_districts.erase(did)
	_rebuild_exterior_ledgers()


func get_district_record(district_id: String) -> Dictionary:
	var did: String = district_id.strip_edges()
	if not _districts.has(did):
		return {}
	return _districts[did] as Dictionary


func get_district_static_draw_calls(district_id: String) -> int:
	var did: String = district_id.strip_edges()
	if not _districts.has(did):
		return 0
	return int((_districts[did] as Dictionary).get("static_draw_calls", 0))


## Mount pre-solved M2-08 district grammar placements (no Rust solver pass). Uses the same
## `<= 5` static draw-call batcher and interactive hydration path as solved districts.
func mount_grammar_district(district_id: String, placements: Array, digest: String = "", area: String = "city") -> Dictionary:
	var did: String = district_id.strip_edges()
	if did.is_empty():
		return {"ok": false, "error": "empty_district_id"}
	if _hydrator == null:
		_hydrator = SeedAssetHydrator.new()
		_owns_hydrator = true
	undress_district(did)
	var mount_info: Dictionary = _mount_exterior_district_nodes(did, placements, area)
	var dist_record: Dictionary = {
		"district_id": did,
		"is_wilderness": false,
		"is_grammar": true,
		"request": {},
		"bearing_applied": false,
		"bearing_results_json": "",
		"grounding_stats": {},
		"layout_digest_sha256": digest,
		"invariants": {},
		"placement_count": placements.size(),
		"rejected_count": 0,
		"placements": placements,
		"result_json": "",
		"root": mount_info["root"],
		"static_draw_calls": int(mount_info["static_draw_calls"]),
		"multimesh_nodes": mount_info["multimesh_nodes"],
		"merged_clutter_mesh": mount_info["merged_clutter_mesh"],
		"interactive_records": mount_info["interactive_records"],
		"small_prop_records": mount_info["small_prop_records"],
		"static_instance_count": int(mount_info["static_instance_count"]),
		"merged_instance_count": int(mount_info["merged_instance_count"]),
		"interactive_count": int(mount_info["interactive_count"]),
		"dry_fluid_containers": mount_info["dry_fluid_containers"],
		"interactables": mount_info["interactables"],
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
	}
	_districts[did] = dist_record
	_rebuild_exterior_ledgers()
	if _has_viewer_pos:
		update_shadow_governor(_last_viewer_pos)
	district_dressed.emit(did, placements.size(), int(mount_info["static_draw_calls"]), digest)
	return {
		"ok": true,
		"district_id": did,
		"placement_count": placements.size(),
		"static_draw_calls": int(mount_info["static_draw_calls"]),
		"multimesh_batch_count": (mount_info["multimesh_nodes"] as Array).size(),
		"has_merged_clutter_mesh": mount_info["merged_clutter_mesh"] != null,
		"static_instance_count": int(mount_info["static_instance_count"]),
		"interactive_count": int(mount_info["interactive_count"]),
		"dry_fluid_container_count": (mount_info["dry_fluid_containers"] as Array).size(),
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
		"layout_digest_sha256": digest,
	}


func _dress_exterior_common(
	is_wilderness: bool,
	request: Dictionary,
	bearing_provider_override: Object,
	mount_scene: bool,
	saved_bearing_results_json: String,
	streamed: bool = false
) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res

	var req_copy: Dictionary = _sanitize_request_ints(request.duplicate(true)) as Dictionary
	var req_json: String = JSON.stringify(req_copy)
	var ext_res: Dictionary = (
		_placement_node.call("solve_wilderness_chunk", req_json) as Dictionary
		if is_wilderness
		else _placement_node.call("solve_exterior_district", req_json) as Dictionary
	)
	if not bool(ext_res.get("ok", false)):
		return ext_res

	var district_id: String = str(ext_res.get("district_id", req_copy.get("district_id", req_copy.get("region_id", "district_default"))))
	var bearing_applied: bool = false
	var bearing_results_json: String = saved_bearing_results_json
	var grounding_stats: Dictionary = {
		"snapped_count": 0,
		"max_grounding_gap_mm": 0.0,
		"probe_count": 0,
		"verified_probe_count": 0,
	}

	var probes: Array = ext_res.get("bearing_probes", []) as Array
	var eff_provider: Object = bearing_provider_override if bearing_provider_override != null else _bearing_provider
	var normalized_samples_by_id: Dictionary = {}

	if not bearing_results_json.strip_edges().is_empty():
		var parsed_saved: Variant = JSON.parse_string(bearing_results_json)
		if parsed_saved is Dictionary and (parsed_saved as Dictionary).has("results"):
			for item_raw: Variant in ((parsed_saved as Dictionary)["results"] as Array):
				if item_raw is Dictionary:
					var pid_s: String = str((item_raw as Dictionary).get("probe_id", ""))
					if not pid_s.is_empty():
						normalized_samples_by_id[pid_s] = item_raw
		ext_res = _placement_node.call("apply_bearing_results", str(ext_res.get("result_json", "")), bearing_results_json) as Dictionary
		if not bool(ext_res.get("ok", false)):
			return ext_res
		bearing_applied = true
	elif eff_provider != null and eff_provider.has_method("query_bearing_v7") and not probes.is_empty():
		var query_pack: Dictionary = _query_bearing_batch(eff_provider, probes)
		if query_pack.get("pending", false):
			return query_pack
		if bool(query_pack.get("ok", false)):
			bearing_results_json = str(query_pack.get("bearing_results_json", ""))
			normalized_samples_by_id = query_pack.get("samples_by_id", {}) as Dictionary
			grounding_stats["probe_count"] = int(query_pack.get("probe_count", 0))
			grounding_stats["verified_probe_count"] = int(query_pack.get("verified_probe_count", 0))
			ext_res = _placement_node.call("apply_bearing_results", str(ext_res.get("result_json", "")), bearing_results_json) as Dictionary
			if not bool(ext_res.get("ok", false)):
				return ext_res
			bearing_applied = true

	# Cold wilderness prototypes can each require GLTF parsing and atlas
	# decoding. Keep work bounded and don't publish partial placements.
	if streamed and is_wilderness and mount_scene:
		for prop: Dictionary in ext_res.get("placements", []):
			var id := str(prop.get("entry_id", ""))
			if id.is_empty() or _prototype_cache.has(id):
				continue
			if not _hydrator.prepare_visual_asset(id):
				return {"pending": true, "wait_for": "glb"}
			if not _is_exterior_interactive_candidate(prop):
				_get_or_extract_baked_prototype(id)
				return {"pending": true, "wait_for": "prototype"}

	if bearing_applied:
		grounding_stats = _audit_post_bearing_grounding(
			ext_res.get("placements", []) as Array,
			normalized_samples_by_id,
			grounding_stats
		)
		_total_bearing_snapped += int(grounding_stats.get("snapped_count", 0))
		_max_grounding_gap_mm = maxf(_max_grounding_gap_mm, float(grounding_stats.get("max_grounding_gap_mm", 0.0)))

	# Re-verify complete exterior invariants against original streets/doors/piers context
	var full_invariants: Dictionary = ext_res.get("invariants", {}) as Dictionary
	if not is_wilderness:
		var v_rep: Dictionary = _placement_node.call(
			"verify_layout_invariants",
			str(ext_res.get("result_json", "")),
			req_json
		) as Dictionary
		if bool(v_rep.get("ok", false)):
			full_invariants = v_rep

	# Unmount previous version of this district cleanly (0 orphans)
	undress_district(district_id)

	var digest: String = str(ext_res.get("layout_digest_sha256", ""))
	var placements: Array = ext_res.get("placements", []) as Array
	var mount_info: Dictionary = {
		"root": null,
		"static_draw_calls": 0,
		"multimesh_nodes": [],
		"merged_clutter_mesh": null,
		"interactive_records": [],
		"small_prop_records": [],
		"static_instance_count": 0,
		"merged_instance_count": 0,
		"interactive_count": 0,
		"dry_fluid_containers": [],
		"interactables": [],
		"skipped_unbaked": 0,
	}

	if mount_scene:
		mount_info = _mount_exterior_district_nodes(district_id, placements, "wilderness" if is_wilderness else "city")

	var dist_record: Dictionary = {
		"district_id": district_id,
		"is_wilderness": is_wilderness,
		"request": req_copy,
		"bearing_applied": bearing_applied,
		"bearing_results_json": bearing_results_json,
		"grounding_stats": grounding_stats,
		"layout_digest_sha256": digest,
		"invariants": full_invariants,
		"placement_count": placements.size(),
		"rejected_count": int(ext_res.get("rejected_count", 0)),
		"placements": placements,
		"result_json": str(ext_res.get("result_json", "")),
		"root": mount_info["root"],
		"static_draw_calls": int(mount_info["static_draw_calls"]),
		"multimesh_nodes": mount_info["multimesh_nodes"],
		"merged_clutter_mesh": mount_info["merged_clutter_mesh"],
		"interactive_records": mount_info["interactive_records"],
		"small_prop_records": mount_info["small_prop_records"],
		"static_instance_count": int(mount_info["static_instance_count"]),
		"merged_instance_count": int(mount_info["merged_instance_count"]),
		"interactive_count": int(mount_info["interactive_count"]),
		"dry_fluid_containers": mount_info["dry_fluid_containers"],
		"interactables": mount_info["interactables"],
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
	}
	_districts[district_id] = dist_record
	_rebuild_exterior_ledgers()

	if _has_viewer_pos:
		update_shadow_governor(_last_viewer_pos)

	district_dressed.emit(district_id, placements.size(), int(mount_info["static_draw_calls"]), digest)
	return {
		"ok": true,
		"district_id": district_id,
		"is_wilderness": is_wilderness,
		"placement_count": placements.size(),
		"rejected_count": int(ext_res.get("rejected_count", 0)),
		"bearing_applied": bearing_applied,
		"grounding_stats": grounding_stats,
		"static_draw_calls": int(mount_info["static_draw_calls"]),
		"multimesh_batch_count": (mount_info["multimesh_nodes"] as Array).size(),
		"has_merged_clutter_mesh": (mount_info["merged_clutter_mesh"] != null),
		"static_instance_count": int(mount_info["static_instance_count"]),
		"merged_instance_count": int(mount_info["merged_instance_count"]),
		"interactive_count": int(mount_info["interactive_count"]),
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
		"layout_digest_sha256": digest,
		"invariants": full_invariants,
		"placements": placements,
		"result_json": str(ext_res.get("result_json", "")),
	}


func _query_bearing_batch(provider: Object, probes: Array) -> Dictionary:
	var normalized_probes: Array = []
	for i: int in range(probes.size()):
		var p_raw: Variant = probes[i]
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = (p_raw as Dictionary).duplicate(true)
		var pid: String = str(pd.get("probe_id", "probe_%d" % i))
		pd["probe_id"] = pid
		pd["id"] = pid
		if not pd.has("start_y"):
			pd["start_y"] = float(pd.get("hint_y", 0.0)) + 4.0
		if not pd.has("max_drop_m"):
			pd["max_drop_m"] = 24.0
		if not pd.has("require_authoritative"):
			pd["require_authoritative"] = true
		normalized_probes.append(pd)

	var raw_ret: Variant = provider.call("query_bearing_v7", normalized_probes)
	var raw_results: Array = []
	if raw_ret is Dictionary:
		var ret_d: Dictionary = raw_ret as Dictionary
		if ret_d.get("pending", false):
			return {"ok": false, "pending": true}
		if not bool(ret_d.get("ok", true)) and not ret_d.has("results"):
			return {"ok": false, "error": str(ret_d.get("error", "query_bearing_v7_failed"))}
		if ret_d.get("results", null) is Array:
			raw_results = ret_d["results"] as Array
	elif raw_ret is Array:
		raw_results = raw_ret as Array
	else:
		return {"ok": false, "error": "unexpected_query_bearing_v7_return_type"}

	var out_results: Array = []
	var samples_by_id: Dictionary = {}
	var verified_count: int = 0

	for i: int in range(raw_results.size()):
		var r_raw: Variant = raw_results[i]
		if not (r_raw is Dictionary):
			continue
		var rd: Dictionary = r_raw as Dictionary
		var fallback_pid: String = str((normalized_probes[i] as Dictionary).get("probe_id", "probe_%d" % i)) if i < normalized_probes.size() else "probe_%d" % i
		var pid: String = str(rd.get("probe_id", rd.get("id", fallback_pid))).strip_edges()
		if pid.is_empty():
			pid = fallback_pid

		var src_str: String = str(rd.get("bearing_source", rd.get("hit_source", "none"))).strip_edges().to_lower()
		var layer_str: String = str(rd.get("layer", "bearing")).strip_edges().to_lower()
		var is_macro: bool = bool(rd.get("is_macro_fallback", src_str == "macro_fallback"))
		var found: bool = bool(rd.get("found", rd.get("ok", false)))
		var auth_verified: bool = false
		if rd.has("authoritative_verified"):
			auth_verified = bool(rd["authoritative_verified"])
		else:
			auth_verified = found and (not is_macro) and (layer_str != "visual") and (src_str != "none") and (src_str != "visual")

		var y_val: float = float(rd.get("y_m", rd.get("hit_y_m", rd.get("support_y_m", 0.0))))
		var norm_item: Dictionary = {
			"probe_id": pid,
			"y_m": y_val,
			"found": found,
			"authoritative_verified": auth_verified,
			"is_macro_fallback": is_macro,
			"bearing_source": src_str,
		}
		if auth_verified:
			verified_count += 1
		out_results.append(norm_item)
		samples_by_id[pid] = norm_item

	return {
		"ok": true,
		"probe_count": normalized_probes.size(),
		"verified_probe_count": verified_count,
		"samples_by_id": samples_by_id,
		"bearing_results_json": JSON.stringify({"results": out_results}),
	}


func _audit_post_bearing_grounding(
	placements: Array,
	samples_by_id: Dictionary,
	base_stats: Dictionary
) -> Dictionary:
	var snapped_count: int = 0
	var max_gap_mm: float = 0.0
	for p_raw: Variant in placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		if str(p.get("layer", "")) == "layer3_surface_clutter":
			continue
		var pid: String = str(p.get("placement_id", ""))
		var min_probe_y: float = INF
		var found_all: bool = true
		for corner_i: int in range(5):
			var key: String = "%s#p%d" % [pid, corner_i]
			if not samples_by_id.has(key):
				found_all = false
				break
			var samp: Dictionary = samples_by_id[key] as Dictionary
			if not bool(samp.get("authoritative_verified", false)):
				found_all = false
				break
			min_probe_y = minf(min_probe_y, float(samp.get("y_m", 0.0)))
		if not found_all or min_probe_y == INF:
			continue
		var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
		var eid: String = str(p.get("entry_id", ""))
		var bmin_y: float = _get_entry_bounds_min_y(eid)
		var bottom_y: float = pos.y + bmin_y
		var gap_mm: float = absf(bottom_y - min_probe_y) * 1000.0
		max_gap_mm = maxf(max_gap_mm, gap_mm)
		snapped_count += 1

	var out: Dictionary = base_stats.duplicate(true)
	out["snapped_count"] = snapped_count
	out["max_grounding_gap_mm"] = max_gap_mm
	return out


func _is_exterior_interactive_candidate(p: Dictionary) -> bool:
	var eid: String = str(p.get("entry_id", ""))
	var role: String = str(p.get("role", ""))
	var layer_s: String = str(p.get("layer", ""))

	# M2-08 grammar placements carry an explicit mount decision from the socket role library
	if p.has("mount_interactive"):
		return bool(p["mount_interactive"])

	# Layer 3 stall tabletop clutter batches statically unless explicitly interactive pickup
	if layer_s == "layer3_surface_clutter":
		return false

	# Dry hydraulic vessels (fountains, wells, basins, troughs, vats, cisterns) ALWAYS mount live
	if bool(p.get("dry_fluid_container", false)) and _is_hydraulic_vessel_id(eid):
		return true

	# Cloth-animated props (awnings, banners with cloth parts) mount individually
	if _cloth_entry_ids.has(eid):
		return true

	# Explicitly repetitive street/curb/cargo/wilderness roles always batch statically (<= 5 DC)
	if EXTERIOR_STATIC_ROLES.has(role):
		return false

	# Hero exterior stations (market stalls, carts, cranes, forges, notice boards, cafe sets)
	if EXTERIOR_INTERACTIVE_ROLES.has(role):
		return true

	return false


func _is_hydraulic_vessel_id(entry_id: String) -> bool:
	var low: String = entry_id.to_lower()
	for kw: String in HYDRAULIC_VESSEL_KEYWORDS:
		if low.contains(kw):
			return true
	return false


func _mount_exterior_district_nodes(district_id: String, placements: Array, area: String) -> Dictionary:
	_ensure_scene_roots()

	var dist_root: Node3D = Node3D.new()
	dist_root.name = "District_%s" % _sanitize_name(district_id)
	dist_root.set_meta("district_id", district_id)
	_exterior_root.add_child(dist_root)
	var fixture_pool := Fixtures.pool_for(dist_root)

	var static_root: Node3D = Node3D.new()
	static_root.name = "StaticBatches"
	dist_root.add_child(static_root)

	var interactive_root: Node3D = Node3D.new()
	interactive_root.name = "InteractiveProps"
	dist_root.add_child(interactive_root)

	var collision_body: StaticBody3D = StaticBody3D.new()
	collision_body.name = "StaticPropCollision"
	dist_root.add_child(collision_body)

	var interactive_candidates: Array[Dictionary] = []
	var static_candidates: Array[Dictionary] = []

	for p_raw: Variant in placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		if _is_exterior_interactive_candidate(p):
			interactive_candidates.append(p)
		else:
			static_candidates.append(p)

	# Prioritize dry fluid containers & lower priority_rank up to active interactive cap
	interactive_candidates.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var af: int = 0 if (bool(a.get("dry_fluid_container", false)) and _is_hydraulic_vessel_id(str(a.get("entry_id", "")))) else 1
		var bf: int = 0 if (bool(b.get("dry_fluid_container", false)) and _is_hydraulic_vessel_id(str(b.get("entry_id", "")))) else 1
		if af != bf:
			return af < bf
		var ap: int = int(a.get("priority_rank", 1000))
		var bp: int = int(b.get("priority_rank", 1000))
		if ap != bp:
			return ap < bp
		return str(a.get("placement_id", "")) < str(b.get("placement_id", ""))
	)

	var mounted_interactive_list: Array[Dictionary] = []
	for idx: int in range(interactive_candidates.size()):
		if idx < _active_interactive_cap:
			mounted_interactive_list.append(interactive_candidates[idx])
		else:
			static_candidates.append(interactive_candidates[idx])

	var pol: Dictionary = _get_tier_policy(_quality_tier)
	var vis_range_m: float = float(pol.get("exterior_vis_range_m", 180.0))
	var small_cutoff_m: float = get_effective_small_prop_max_extent_m()

	var interactive_records: Array[Dictionary] = []
	var small_prop_records: Array[Dictionary] = []
	var dry_fluids: Array[Dictionary] = []
	var interactables: Array[Dictionary] = []
	var skipped_unbaked: int = 0

	# 1. Mount interactive / dry-fluid / cloth-animated exterior props via SeedAssetHydrator
	for p: Dictionary in mounted_interactive_list:
		var eid: String = str(p.get("entry_id", ""))
		var pid: String = str(p.get("placement_id", ""))
		var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
		var yaw_rad: float = float(p.get("yaw_rad", 0.0))
		var scale_f: float = float(p.get("scale", 1.0))
		var xform: Transform3D = _build_placement_xform(pos, yaw_rad, scale_f)
		var is_dry: bool = bool(p.get("dry_fluid_container", false))
		var is_small: bool = bool(p.get("is_small_prop", _is_entry_small(eid, small_cutoff_m)))
		var is_rug: bool = bool(p.get("is_flat_rug", false))
		var col_on: bool = bool(p.get("collision_enabled", true)) and (not is_rug)

		var opt_fc: Array = []
		if is_dry:
			var sz_m: Vector3 = _get_entry_size_m(eid)
			opt_fc.append({
				"id": pid,
				"entry_id": eid,
				"fluidKind": "water",
				"initialVolumeLiters": 0.0,
				"closedShell": true,
				"sizeMeters": [maxf(sz_m.x * 0.72, 0.35), maxf(sz_m.y * 0.55, 0.30), maxf(sz_m.z * 0.72, 0.35)],
			})

		var hres: Dictionary = _hydrator.hydrate_asset(
			eid,
			interactive_root,
			xform,
			{
				"node_name": "Prop_%s" % _sanitize_name(pid),
				"collision": col_on,
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
				"interactable_id": pid,
				"interactable_kind": "fluid_container" if is_dry else str(p.get("role", "prop")),
				"fluid_containers": opt_fc,
			}
		)
		if not bool(hres.get("ok", false)):
			skipped_unbaked += 1
			_skipped_unbaked_count += 1
			continue

		var hnode: Node3D = hres.get("node", null) as Node3D
		if hnode == null:
			continue

		hnode.set_meta("placement_id", pid)
		hnode.set_meta("entry_id", eid)
		hnode.set_meta("district_id", district_id)
		hnode.set_meta("role", str(p.get("role", "")))
		hnode.set_meta("layer", str(p.get("layer", "")))
		hnode.set_meta("is_small_prop", is_small)
		hnode.set_meta("is_flat_rug", is_rug)
		hnode.set_meta("dry_fluid_container", is_dry)
		hnode.set_meta("initial_volume_liters", 0.0)
		hnode.set_meta("closed_shell", is_dry)
		if not str(p.get("parent_placement_id", "")).is_empty():
			hnode.set_meta("parent_placement_id", str(p.get("parent_placement_id", "")))
		if not str(p.get("atomic_port_id", "")).is_empty():
			hnode.set_meta("atomic_port_id", str(p.get("atomic_port_id", "")))

		_apply_visibility_range_recursive(hnode, vis_range_m, 16.0)
		if is_rug:
			_apply_cast_shadow_recursive(hnode, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
		Fixtures.register_hydrated(hnode, hres, area)

		var b_local: AABB = hres.get("bounds", _get_entry_aabb(eid)) as AABB
		var world_aabb: AABB = _transform_aabb(xform, b_local)
		var irec: Dictionary = {
			"placement_id": pid,
			"entry_id": eid,
			"node": hnode,
			"world_aabb": world_aabb,
			"is_small_prop": is_small,
			"is_flat_rug": is_rug,
			"cast_shadow_default": bool(p.get("cast_shadow_default", not is_rug)),
		}
		interactive_records.append(irec)
		if is_small or is_rug:
			small_prop_records.append(irec)

		for it_raw: Variant in (hres.get("interactables", []) as Array):
			if it_raw is Dictionary:
				interactables.append(it_raw as Dictionary)
		if is_dry:
			dry_fluids.append({
				"placement_id": pid,
				"entry_id": eid,
				"district_id": district_id,
				"position": pos,
				"initial_volume_liters": 0.0,
				"closed_shell": true,
			})

	# 2. Group static exterior placements by entry_id and select Top-4 for MultiMeshInstance3D
	var static_groups: Dictionary = {}
	for p: Dictionary in static_candidates:
		var eid: String = str(p.get("entry_id", ""))
		if eid.is_empty():
			continue
		if not static_groups.has(eid):
			static_groups[eid] = []
		(static_groups[eid] as Array).append(p)

	# Filter to baked-only prototypes (strictly zero box placeholders!)
	var baked_group_entries: Array[Dictionary] = []
	for eid_raw: Variant in static_groups.keys():
		var eid: String = str(eid_raw)
		var grp: Array = static_groups[eid_raw] as Array
		var proto: Dictionary = _get_or_extract_baked_prototype(eid)
		if not bool(proto.get("ok", false)):
			skipped_unbaked += grp.size()
			_skipped_unbaked_count += grp.size()
			continue
		baked_group_entries.append({
			"entry_id": eid,
			"count": grp.size(),
			"placements": grp,
			"proto": proto,
		})

	# Deterministic sort: highest repetition count first, tie-break alphabetically by entry_id
	baked_group_entries.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var ca: int = int(a["count"])
		var cb: int = int(b["count"])
		if ca != cb:
			return ca > cb
		return str(a["entry_id"]) < str(b["entry_id"])
	)

	var max_dc: int = get_max_static_draw_calls_per_district()
	var max_mm_slots: int = mini(DEFAULT_MAX_MULTIMESH_TOP_PROTOS, maxi(0, max_dc - 1))
	if baked_group_entries.size() <= max_mm_slots:
		max_mm_slots = baked_group_entries.size()

	var multimesh_nodes: Array[MultiMeshInstance3D] = []
	var static_instance_count: int = 0
	var merged_instance_count: int = 0
	var static_draw_calls: int = 0

	# Draw Calls 1..4: Top-N highest-repetition MultiMeshInstance3D batches (1 surface = 1 DC each!)
	for rank_idx: int in range(mini(max_mm_slots, baked_group_entries.size())):
		var g: Dictionary = baked_group_entries[rank_idx]
		var eid: String = str(g["entry_id"])
		var grp: Array = g["placements"] as Array
		var proto: Dictionary = g["proto"] as Dictionary
		var single_mesh: Mesh = proto.get("single_surface_mesh", null) as Mesh
		if single_mesh == null or single_mesh.get_surface_count() != 1:
			continue

		var mm: MultiMesh = MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = single_mesh
		var dim_baked_emission := fixture_pool != null and bool(proto["fixture_material"])
		var compiled_for_batch: bool = proto["compiled_for_batch"]
		if dim_baked_emission and not compiled_for_batch:
			mm.mesh = fixture_pool.fixture_mesh(single_mesh)
		mm.instance_count = grp.size()

		var proto_bounds: AABB = proto.get("bounds", _get_entry_aabb(eid)) as AABB
		var max_dim: float = maxf(proto_bounds.size.x, maxf(proto_bounds.size.y, proto_bounds.size.z))
		var is_small_proto: bool = max_dim < small_cutoff_m
		var batch_aabb: AABB = AABB()
		var has_aabb: bool = false
		var inst_positions: Array[Vector3] = []
		var mesh_local: Transform3D = proto["mesh_local"]
		var sockets: Array[Dictionary] = proto["fixture_sockets"]
		var fixture_transform: Transform3D = proto["fixture_transform"]
		var fixture_xforms: Array[Transform3D] = []

		for i: int in range(grp.size()):
			var p: Dictionary = grp[i] as Dictionary
			var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
			var yaw_rad: float = float(p.get("yaw_rad", 0.0))
			var scale_f: float = float(p.get("scale", 1.0))
			var xform: Transform3D = _build_placement_xform(pos, yaw_rad, scale_f)
			mm.set_instance_transform(i, xform * mesh_local)
			if fixture_pool != null and not sockets.is_empty():
				fixture_xforms.append(xform * fixture_transform)
			inst_positions.append(pos)
			var waabb: AABB = _transform_aabb(xform, proto_bounds)
			batch_aabb = waabb if not has_aabb else batch_aabb.merge(waabb)
			has_aabb = true
			static_instance_count += 1

			if bool(p.get("dry_fluid_container", false)):
				dry_fluids.append({
					"placement_id": str(p.get("placement_id", "")),
					"entry_id": eid,
					"district_id": district_id,
					"position": pos,
					"initial_volume_liters": 0.0,
					"closed_shell": true,
				})
			_maybe_add_static_collider(collision_body, p, proto_bounds, xform)

		var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
		mmi.name = "MM_Top%d_%s" % [rank_idx + 1, _sanitize_name(eid)]
		mmi.multimesh = mm
		if dim_baked_emission and compiled_for_batch:
			mmi.material_override = fixture_pool.fixture_material(_get_merged_fixture_material())
		mmi.visibility_range_end = vis_range_m * (0.72 if is_small_proto else 1.0)
		mmi.visibility_range_end_margin = 14.0
		mmi.set_meta("entry_id", eid)
		mmi.set_meta("district_id", district_id)
		mmi.set_meta("batch_rank", rank_idx + 1)
		mmi.set_meta("instance_count", grp.size())
		mmi.set_meta("is_small_prop", is_small_proto)
		mmi.set_meta("world_aabb", batch_aabb)
		mmi.set_meta("instance_positions", inst_positions)
		static_root.add_child(mmi)
		for i in range(fixture_xforms.size()):
			var pid := str((grp[i] as Dictionary).get("placement_id", i))
			fixture_pool.register_fixture(mmi, eid, pid, fixture_xforms[i], sockets, area)
		multimesh_nodes.append(mmi)
		static_draw_calls += single_mesh.get_surface_count()

	# Draw Call 5: Merge ALL remaining heterogeneous long-tail static props into 1 ArrayMesh
	var merged_clutter_mesh: MeshInstance3D = null
	if baked_group_entries.size() > max_mm_slots:
		var st: SurfaceTool = SurfaceTool.new()
		st.begin(Mesh.PRIMITIVE_TRIANGLES)
		var merged_aabb: AABB = AABB()
		var has_merged_aabb: bool = false
		var merged_tris: int = 0
		var merged_small_count: int = 0
		var merged_tall_count: int = 0
		var merged_entry_ids: Array[String] = []
		var merged_fixtures: Array[Dictionary] = []
		var has_fixture_emission := false

		for rank_idx: int in range(max_mm_slots, baked_group_entries.size()):
			var g: Dictionary = baked_group_entries[rank_idx]
			var eid: String = str(g["entry_id"])
			var grp: Array = g["placements"] as Array
			var proto: Dictionary = g["proto"] as Dictionary
			var baked_tris: Dictionary = proto.get("baked_tris", {}) as Dictionary
			if baked_tris.is_empty():
				# Only the heterogeneous tail needs CPU conversion of native atlas geometry.
				baked_tris = _extract_baked_tris_from_parts([{
					"mesh": proto["single_surface_mesh"], "local_xform": proto["mesh_local"]
				}], bool(proto["fixture_material"]))
				proto["baked_tris"] = baked_tris
			var b_verts: PackedVector3Array = baked_tris.get("verts", PackedVector3Array()) as PackedVector3Array
			if b_verts.is_empty():
				continue

			merged_entry_ids.append(eid)
			var proto_bounds: AABB = proto.get("bounds", _get_entry_aabb(eid)) as AABB
			var max_dim: float = maxf(proto_bounds.size.x, maxf(proto_bounds.size.y, proto_bounds.size.z))
			var is_small_proto: bool = max_dim < small_cutoff_m
			var sockets: Array[Dictionary] = proto["fixture_sockets"]
			var fixture_transform: Transform3D = proto["fixture_transform"]
			has_fixture_emission = has_fixture_emission or bool(proto["fixture_material"])

			for p_raw: Variant in grp:
				var p: Dictionary = p_raw as Dictionary
				var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
				var yaw_rad: float = float(p.get("yaw_rad", 0.0))
				var scale_f: float = float(p.get("scale", 1.0))
				var xform: Transform3D = _build_placement_xform(pos, yaw_rad, scale_f)
				merged_tris += _append_baked_tris_to_surface_tool(st, baked_tris, xform)
				if fixture_pool != null and not sockets.is_empty():
					merged_fixtures.append({
						"entry_id": eid,
						"placement_id": str(p.get("placement_id", merged_instance_count)),
						"xform": xform * fixture_transform,
						"sockets": sockets,
					})
				var waabb: AABB = _transform_aabb(xform, proto_bounds)
				merged_aabb = waabb if not has_merged_aabb else merged_aabb.merge(waabb)
				has_merged_aabb = true
				merged_instance_count += 1
				static_instance_count += 1
				if is_small_proto:
					merged_small_count += 1
				else:
					merged_tall_count += 1

				if bool(p.get("dry_fluid_container", false)):
					dry_fluids.append({
						"placement_id": str(p.get("placement_id", "")),
						"entry_id": eid,
						"district_id": district_id,
						"position": pos,
						"initial_volume_liters": 0.0,
						"closed_shell": true,
					})
				_maybe_add_static_collider(collision_body, p, proto_bounds, xform)

		if merged_tris > 0:
			st.index()
			var arr_mesh: ArrayMesh = st.commit()
			if arr_mesh != null and arr_mesh.get_surface_count() > 0:
				arr_mesh.surface_set_material(0, _get_merged_clutter_material())
				merged_clutter_mesh = MeshInstance3D.new()
				merged_clutter_mesh.name = "StaticDistrictClutterMesh"
				merged_clutter_mesh.mesh = arr_mesh
				if fixture_pool != null and has_fixture_emission:
					merged_clutter_mesh.material_override = fixture_pool.fixture_material(_get_merged_fixture_material())
				merged_clutter_mesh.visibility_range_end = vis_range_m * 0.85
				merged_clutter_mesh.visibility_range_end_margin = 14.0
				merged_clutter_mesh.set_meta("district_id", district_id)
				merged_clutter_mesh.set_meta("merged_instance_count", merged_instance_count)
				merged_clutter_mesh.set_meta("merged_entry_ids", merged_entry_ids)
				merged_clutter_mesh.set_meta("is_small_prop", merged_small_count > 0)
				merged_clutter_mesh.set_meta("small_prop_count", merged_small_count)
				merged_clutter_mesh.set_meta("tall_prop_count", merged_tall_count)
				merged_clutter_mesh.set_meta("world_aabb", merged_aabb)
				static_root.add_child(merged_clutter_mesh)
				for fixture: Dictionary in merged_fixtures:
					fixture_pool.register_fixture(merged_clutter_mesh, fixture["entry_id"], fixture["placement_id"], fixture["xform"], fixture["sockets"], area)
				static_draw_calls += arr_mesh.get_surface_count()

	return {
		"root": dist_root,
		"static_draw_calls": static_draw_calls,
		"multimesh_nodes": multimesh_nodes,
		"merged_clutter_mesh": merged_clutter_mesh,
		"interactive_records": interactive_records,
		"small_prop_records": small_prop_records,
		"static_instance_count": static_instance_count,
		"merged_instance_count": merged_instance_count,
		"interactive_count": interactive_records.size(),
		"dry_fluid_containers": dry_fluids,
		"interactables": interactables,
		"skipped_unbaked": skipped_unbaked,
	}


func _maybe_add_static_collider(
	body: StaticBody3D,
	p: Dictionary,
	bounds: AABB,
	xform: Transform3D
) -> void:
	if not bool(p.get("collision_enabled", true)):
		return
	if bool(p.get("is_flat_rug", false)) or bool(p.get("is_wall_decor", false)):
		return
	var eid: String = str(p.get("entry_id", ""))
	if eid == "c10_urb_irongrate_storm_drain":
		return
	if bounds.size.y < 0.35 or maxf(bounds.size.x, bounds.size.z) < 0.30:
		return
	var cs: CollisionShape3D = CollisionShape3D.new()
	cs.name = "Col_%s" % _sanitize_name(str(p.get("placement_id", eid)))
	var bs: BoxShape3D = BoxShape3D.new()
	bs.size = Vector3(
		clampf(bounds.size.x * 0.90, 0.20, 8.0),
		clampf(bounds.size.y * 0.94, 0.25, 8.0),
		clampf(bounds.size.z * 0.90, 0.20, 8.0)
	)
	cs.shape = bs
	cs.transform = Transform3D(xform.basis, xform * bounds.get_center())
	body.add_child(cs)


# ============================================================================
# Interior Building / Room Hydration (< 28.0 m / 34.0 m Hysteresis)
# ============================================================================

## Register a building for proximity / doorway-portal interior prop streaming (initially dormant).
func register_building(spec: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res

	var bid: String = str(spec.get("building_id", "")).strip_edges()
	if bid.is_empty():
		var sr: Variant = spec.get("solve_request", {})
		if sr is Dictionary:
			bid = str((sr as Dictionary).get("building_id", "")).strip_edges()
	if bid.is_empty():
		return {"ok": false, "error": "empty_building_id"}

	if _buildings.has(bid):
		dehydrate_building(bid, "reregister")

	var center_v: Vector3 = _parse_vec3_or_xz(spec.get("center", null), spec.get("center_xz", null), float(spec.get("elevation_y", 0.0)))
	var half_ext_v: Vector3 = _parse_vec3_default(spec.get("half_extents", null), Vector3(6.0, 4.0, 6.0))
	var yaw_rad: float = float(spec.get("yaw_rad", 0.0))
	var world_xf: Transform3D = spec.get("world_transform", Transform3D.IDENTITY) as Transform3D if (spec.get("world_transform", null) is Transform3D) else Transform3D.IDENTITY
	var portals: Array = (spec.get("doorway_portals", []) as Array).duplicate(true) if (spec.get("doorway_portals", null) is Array) else []
	var solve_req: Dictionary = (spec.get("solve_request", {}) as Dictionary).duplicate(true) if (spec.get("solve_request", null) is Dictionary) else {}

	var rec: Dictionary = {
		"building_id": bid,
		"center": center_v,
		"half_extents": half_ext_v,
		"yaw_rad": yaw_rad,
		"world_transform": world_xf,
		"doorway_portals": portals,
		"solve_request": solve_req,
		"hydrated": false,
		"root": null,
		"cached_solve": {},
		"layout_digest_sha256": "",
		"room_digests": {},
		"room_ids": [],
		"mounted_placements": 0,
		"small_prop_records": [],
		"micro_clutter_nodes": [],
		"dry_fluid_containers": [],
		"parent_bindings": {},
		"room_stream_revision": int(spec.get("revision", 1)),
		"interior_volume_verified": bool(spec.get("interior_volume_verified", false)),
	}
	_buildings[bid] = rec
	return {"ok": true, "building_id": bid, "hydrated": false}


func unregister_building(building_id: String) -> void:
	var bid: String = building_id.strip_edges()
	if not _buildings.has(bid):
		return
	dehydrate_building(bid, "unregister")
	_buildings.erase(bid)


func is_building_hydrated(building_id: String) -> bool:
	var bid: String = building_id.strip_edges()
	if not _buildings.has(bid):
		return false
	return bool((_buildings[bid] as Dictionary).get("hydrated", false))


func get_interior_volumes() -> Array[Dictionary]:
	var volumes: Array[Dictionary] = []
	var root_transform := _interior_root.global_transform if is_instance_valid(_interior_root) and _interior_root.is_inside_tree() else Transform3D.IDENTITY
	var building_ids := _buildings.keys()
	building_ids.sort()
	for building_id: String in building_ids:
		var record: Dictionary = _buildings[building_id]
		var solved: Dictionary = record["cached_solve"]
		if str(solved.get("stratum", "")).to_lower() != "enterable" or not str(solved.get("rejected_building_reason", "")).is_empty():
			continue
		var request: Dictionary = record["solve_request"]
		var rooms: Array = []
		var slabs: Array = []
		var part_graph: Dictionary = request.get("part_graph", {})
		if not part_graph.is_empty():
			var floors: Variant = part_graph.get("floors")
			if floors is Dictionary:
				slabs = floors.get("Measured", [])
				rooms = part_graph.get("rooms", [])
		elif bool(record.get("interior_volume_verified", false)):
			rooms = [request.get("room", {})]
			slabs = [request.get("floor_slab", {})]
		var room_by_id: Dictionary = {}
		var slab_by_floor: Dictionary = {}
		for room: Dictionary in rooms:
			room_by_id[str(room.get("room_id", ""))] = room
		for slab: Dictionary in slabs:
			slab_by_floor[int(slab.get("floor_id", -1))] = slab
		for room: Dictionary in solved.get("rooms", []):
			var invariants: Dictionary = room.get("invariants", {})
			if not bool(invariants.get("passed", false)):
				continue
			var room_id := str(room.get("room_id", ""))
			var shape: Dictionary = room_by_id.get(room_id, {})
			var slab: Dictionary = slab_by_floor.get(int(shape.get("floor_id", -1)), {})
			var transform_m: Transform3D = root_transform * (record["world_transform"] as Transform3D)
			var volume := _interior_rectangle(shape.get("vertices", []), slab, transform_m)
			if not volume.is_empty():
				volume["room_id"] = room_id
				volume["building_id"] = building_id
				volumes.append(volume)
	return volumes


func _interior_rectangle(vertices: Array, slab: Dictionary, world_xform: Transform3D) -> Dictionary:
	if vertices.size() != 4 or slab.is_empty() or not world_xform.is_finite():
		return {}
	var corners := PackedVector2Array()
	for vertex: Dictionary in vertices:
		var point := Vector2(float(vertex.get("x", INF)), float(vertex.get("z", INF)))
		if not point.is_finite():
			return {}
		corners.append(point)
	var edge_x := corners[1] - corners[0]
	var edge_z := corners[3] - corners[0]
	if edge_x.length() < 0.25 or edge_z.length() < 0.25 or absf(edge_x.normalized().dot(edge_z.normalized())) > 0.002:
		return {}
	if corners[2].distance_squared_to(corners[0] + edge_x + edge_z) > 0.0001:
		return {}
	var floor_y := float(slab.get("elevation_m", INF))
	var height := float(slab.get("ceiling_m", INF))
	if not is_finite(floor_y) or not is_finite(height) or height <= 0.0:
		return {}
	var axis_x := Vector3(edge_x.x, 0.0, edge_x.y).normalized()
	var center := (corners[0] + corners[2]) * 0.5
	var room_xform := Transform3D(Basis(axis_x, Vector3.UP, axis_x.cross(Vector3.UP)), Vector3(center.x, 0.0, center.y))
	return {
		"world_transform": world_xform * room_xform,
		"half_extents": Vector3(edge_x.length(), height, edge_z.length()) * 0.5,
		"floor_y": floor_y,
		"ceiling_y": floor_y + height,
	}


## Drive `< 28.0 m` hydrate / `> 34.0 m` dehydrate hysteresis for all registered buildings.
func update_interior_streaming(viewer_pos: Vector3, camera: Camera3D = null) -> Dictionary:
	_last_viewer_pos = viewer_pos
	_has_viewer_pos = true

	var hydrate_r: float = get_effective_interior_hydrate_radius_m()
	var dehydrate_r: float = get_effective_interior_dehydrate_radius_m()
	var sightline_r: float = hydrate_r + DEFAULT_DOORWAY_SIGHTLINE_EXTRA_M

	var newly_hydrated: Array[String] = []
	var newly_dehydrated: Array[String] = []
	var active_buildings: Array[String] = []

	var bids: Array = _buildings.keys()
	bids.sort()
	for bid_raw: Variant in bids:
		var bid: String = str(bid_raw)
		var rec: Dictionary = _buildings[bid] as Dictionary
		var dist_m: float = _distance_to_building_obb(viewer_pos, rec)
		var was_hydrated: bool = bool(rec.get("hydrated", false))

		if not was_hydrated:
			var sightline_hit: bool = _doorway_portal_in_sightline(viewer_pos, camera, rec, sightline_r)
			if dist_m <= hydrate_r or sightline_hit:
				var hres: Dictionary = hydrate_building(bid)
				if bool(hres.get("ok", false)) and bool(rec.get("hydrated", false)):
					newly_hydrated.append(bid)
					active_buildings.append(bid)
		else:
			if dist_m > dehydrate_r:
				dehydrate_building(bid, "distance_hysteresis")
				newly_dehydrated.append(bid)
			else:
				# Inside [0, dehydrate_r] (including hysteresis band 28m..34m): remain hydrated!
				active_buildings.append(bid)

	return {
		"ok": true,
		"viewer_pos": viewer_pos,
		"hydrate_radius_m": hydrate_r,
		"dehydrate_radius_m": dehydrate_r,
		"newly_hydrated": newly_hydrated,
		"newly_dehydrated": newly_dehydrated,
		"hydrated_buildings": active_buildings,
		"hydrated_count": active_buildings.size(),
	}


## Hydrate a registered building's interior rooms using SeedPropPlacementNode + SeedAssetHydrator.
func hydrate_building(building_id: String) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res

	var bid: String = building_id.strip_edges()
	if not _buildings.has(bid):
		return {"ok": false, "error": "building_not_registered: %s" % bid}

	var rec: Dictionary = _buildings[bid] as Dictionary
	if bool(rec.get("hydrated", false)) and rec.get("root", null) != null and is_instance_valid(rec.get("root", null)):
		return {
			"ok": true,
			"building_id": bid,
			"already_hydrated": true,
			"layout_digest_sha256": str(rec.get("layout_digest_sha256", "")),
			"room_count": (rec.get("room_ids", []) as Array).size(),
			"mounted_placements": int(rec.get("mounted_placements", 0)),
		}

	var solved: Dictionary = _solve_building_request_cached(rec)
	if not bool(solved.get("ok", false)):
		return solved

	var b_digest: String = str(solved.get("layout_digest_sha256", ""))
	rec["layout_digest_sha256"] = b_digest

	var rej_reason: String = str(solved.get("rejected_building_reason", ""))
	var rooms_arr: Array = solved.get("rooms", []) as Array
	if not rej_reason.is_empty() or rooms_arr.is_empty():
		rec["hydrated"] = false
		rec["mounted_placements"] = 0
		return {
			"ok": true,
			"building_id": bid,
			"stratum": str(solved.get("stratum", "")),
			"rejected_building_reason": rej_reason,
			"room_count": 0,
			"mounted_placements": 0,
			"layout_digest_sha256": b_digest,
		}

	_ensure_scene_roots()
	var b_root: Node3D = Node3D.new()
	b_root.name = "Building_%s" % _sanitize_name(bid)
	b_root.transform = rec.get("world_transform", Transform3D.IDENTITY) as Transform3D
	b_root.set_meta("building_id", bid)
	b_root.set_meta("layout_digest_sha256", b_digest)
	_interior_root.add_child(b_root)

	var room_digests: Dictionary = {}
	var room_ids: Array[String] = []
	var all_small_recs: Array[Dictionary] = []
	var all_micro_nodes: Array[Dictionary] = []
	var all_dry_fluids: Array[Dictionary] = []
	var all_parent_bindings: Dictionary = {}
	var total_mounted: int = 0

	for r_raw: Variant in rooms_arr:
		if not (r_raw is Dictionary):
			continue
		var rdict: Dictionary = r_raw as Dictionary
		var rid: String = str(rdict.get("room_id", "room"))
		var rdigest: String = str(rdict.get("layout_digest_sha256", ""))
		room_ids.append(rid)
		room_digests[rid] = rdigest

		var r_mount: Dictionary = _mount_interior_room_nodes(
			b_root,
			bid,
			rid,
			rdict.get("placements", []) as Array,
			b_root.transform
		)
		total_mounted += int(r_mount["mounted_count"])
		all_small_recs.append_array(r_mount["small_prop_records"] as Array)
		all_micro_nodes.append_array(r_mount["micro_clutter_nodes"] as Array)
		all_dry_fluids.append_array(r_mount["dry_fluid_containers"] as Array)
		var pb: Dictionary = r_mount["parent_bindings"] as Dictionary
		for pk: Variant in pb.keys():
			all_parent_bindings[pk] = pb[pk]

		# Sync with attached RoomStream if present (preserving cabinet_items & atomic_ports)
		if _room_stream != null and is_instance_valid(_room_stream) and _room_stream.has_method("hydrate"):
			var stream_rid: String = "%s::%s" % [bid, rid]
			if not bool(_room_stream.call("is_room_hydrated", stream_rid)):
				var rev: int = maxi(1, int(rec.get("room_stream_revision", 1)))
				_room_stream.call("hydrate", {
					"room_id": stream_rid,
					"portal_id": "door_main",
					"furniture": _build_room_stream_furniture_list(rdict.get("placements", []) as Array),
					"atomic_ports": pb.duplicate(true),
					"prop_layout_digest_sha256": rdigest,
				}, rev)

	# Sort micro-clutter nodes deterministically by priority_rank and apply tier visual ratio
	all_micro_nodes.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var pa: int = int(a.get("priority_rank", 1000))
		var pb_r: int = int(b.get("priority_rank", 1000))
		if pa != pb_r:
			return pa < pb_r
		return str(a.get("placement_id", "")) < str(b.get("placement_id", ""))
	)
	var micro_ratio: float = float(_get_tier_policy(_quality_tier).get("micro_clutter_visibility_ratio", 1.0))
	_apply_micro_clutter_visibility(all_micro_nodes, micro_ratio)

	rec["root"] = b_root
	rec["hydrated"] = true
	rec["room_digests"] = room_digests
	rec["room_ids"] = room_ids
	rec["mounted_placements"] = total_mounted
	rec["small_prop_records"] = all_small_recs
	rec["micro_clutter_nodes"] = all_micro_nodes
	rec["dry_fluid_containers"] = all_dry_fluids
	rec["parent_bindings"] = all_parent_bindings

	if _has_viewer_pos:
		update_shadow_governor(_last_viewer_pos)

	building_hydrated.emit(bid, room_ids.size(), total_mounted, b_digest)
	return {
		"ok": true,
		"building_id": bid,
		"room_count": room_ids.size(),
		"mounted_placements": total_mounted,
		"layout_digest_sha256": b_digest,
		"room_digests": room_digests.duplicate(true),
		"parent_binding_count": all_parent_bindings.size(),
	}


## Cleanly dehydrate a building, syncing RoomStream snapshots and freeing 100% of mounted nodes.
func dehydrate_building(building_id: String, reason: String = "distance_hysteresis") -> Dictionary:
	var bid: String = building_id.strip_edges()
	if not _buildings.has(bid):
		return {"ok": false, "error": "building_not_registered: %s" % bid}

	var rec: Dictionary = _buildings[bid] as Dictionary
	var was_hydrated: bool = bool(rec.get("hydrated", false))
	var preserved_rooms: int = 0

	if _room_stream != null and is_instance_valid(_room_stream) and _room_stream.has_method("dehydrate"):
		for rid_raw: Variant in (rec.get("room_ids", []) as Array):
			var stream_rid: String = "%s::%s" % [bid, str(rid_raw)]
			if bool(_room_stream.call("is_room_hydrated", stream_rid)):
				_room_stream.call("dehydrate", stream_rid, reason)
				preserved_rooms += 1

	_free_node_clean(rec.get("root", null) as Node)
	rec["root"] = null
	rec["hydrated"] = false
	rec["mounted_placements"] = 0
	rec["small_prop_records"] = []
	rec["micro_clutter_nodes"] = []
	rec["dry_fluid_containers"] = []
	rec["parent_bindings"] = {}

	if was_hydrated:
		building_dehydrated.emit(bid, reason)
	return {
		"ok": true,
		"building_id": bid,
		"was_hydrated": was_hydrated,
		"preserved_rooms": preserved_rooms,
		"reason": reason,
	}


## Solve & mount a standalone interior room (useful for archetypes, preview scenes, & acceptance tests).
func hydrate_standalone_room(request: Dictionary, mount_scene: bool = true) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res

	var req_copy: Dictionary = _sanitize_request_ints(request.duplicate(true)) as Dictionary
	var req_json: String = JSON.stringify(req_copy)
	var solved: Dictionary = _placement_node.call("solve_interior_room", req_json) as Dictionary
	if not bool(solved.get("ok", false)):
		return solved

	var bid: String = str(solved.get("building_id", req_copy.get("building_id", "bldg")))
	var rid: String = str(solved.get("room_id", "room"))
	var skey: String = "%s::%s" % [bid, rid]
	dehydrate_standalone_room(bid, rid)

	var r_root: Node3D = null
	var mount_info: Dictionary = {
		"mounted_count": 0,
		"small_prop_records": [],
		"micro_clutter_nodes": [],
		"dry_fluid_containers": [],
		"parent_bindings": {},
		"rug_nodes": [],
		"skipped_unbaked": 0,
	}

	if mount_scene:
		_ensure_scene_roots()
		r_root = Node3D.new()
		r_root.name = "StandaloneRoom_%s" % _sanitize_name(skey)
		_interior_root.add_child(r_root)
		mount_info = _mount_interior_room_nodes(
			r_root,
			bid,
			rid,
			solved.get("placements", []) as Array,
			Transform3D.IDENTITY
		)
		var micro_nodes: Array = mount_info["micro_clutter_nodes"] as Array
		micro_nodes.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
			return int(a.get("priority_rank", 1000)) < int(b.get("priority_rank", 1000))
		)
		var micro_ratio: float = float(_get_tier_policy(_quality_tier).get("micro_clutter_visibility_ratio", 1.0))
		_apply_micro_clutter_visibility(micro_nodes, micro_ratio)

	var srec: Dictionary = {
		"key": skey,
		"building_id": bid,
		"room_id": rid,
		"archetype_id": str(solved.get("archetype_id", "")),
		"request": req_copy,
		"result": solved,
		"layout_digest_sha256": str(solved.get("layout_digest_sha256", "")),
		"root": r_root,
		"mounted_count": int(mount_info["mounted_count"]),
		"small_prop_records": mount_info["small_prop_records"],
		"micro_clutter_nodes": mount_info["micro_clutter_nodes"],
		"dry_fluid_containers": mount_info["dry_fluid_containers"],
		"parent_bindings": mount_info["parent_bindings"],
		"rug_nodes": mount_info["rug_nodes"],
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
	}
	_standalone_rooms[skey] = srec

	if _has_viewer_pos:
		update_shadow_governor(_last_viewer_pos)

	return {
		"ok": true,
		"building_id": bid,
		"room_id": rid,
		"archetype_id": str(solved.get("archetype_id", "")),
		"placement_count": int(solved.get("placement_count", 0)),
		"mounted_count": int(mount_info["mounted_count"]),
		"skipped_unbaked": int(mount_info["skipped_unbaked"]),
		"parent_binding_count": (mount_info["parent_bindings"] as Dictionary).size(),
		"rug_count": (mount_info["rug_nodes"] as Array).size(),
		"layout_digest_sha256": str(solved.get("layout_digest_sha256", "")),
		"invariants": solved.get("invariants", {}),
		"placements": solved.get("placements", []),
		"result_json": str(solved.get("result_json", "")),
	}


func dehydrate_standalone_room(building_id: String, room_id: String) -> void:
	var skey: String = "%s::%s" % [building_id.strip_edges(), room_id.strip_edges()]
	if not _standalone_rooms.has(skey):
		return
	var srec: Dictionary = _standalone_rooms[skey] as Dictionary
	_free_node_clean(srec.get("root", null) as Node)
	_standalone_rooms.erase(skey)


## Opt-in hook invoked by RoomStream.hydrate(...) when a room opts into v0.7 prop placement.
func hydrate_room_from_stream(room_id: String, solve_request: Dictionary) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	on_room_stream_dehydrated(room_id)
	var solved: Dictionary = _placement_node.call("solve_interior_room", JSON.stringify(_sanitize_request_ints(solve_request))) as Dictionary
	if not bool(solved.get("ok", false)):
		return solved

	_ensure_scene_roots()
	var r_root: Node3D = Node3D.new()
	r_root.name = "StreamRoom_%s" % _sanitize_name(room_id)
	_interior_root.add_child(r_root)
	var bid: String = str(solved.get("building_id", solve_request.get("building_id", "stream_bldg")))
	var mount_info: Dictionary = _mount_interior_room_nodes(
		r_root,
		bid,
		room_id,
		solved.get("placements", []) as Array,
		Transform3D.IDENTITY
	)
	_stream_room_roots[room_id] = {
		"room_id": room_id,
		"building_id": bid,
		"root": r_root,
		"request": solve_request.duplicate(true),
		"layout_digest_sha256": str(solved.get("layout_digest_sha256", "")),
		"mounted_count": int(mount_info["mounted_count"]),
		"small_prop_records": mount_info["small_prop_records"],
		"parent_bindings": mount_info["parent_bindings"],
	}
	return {
		"ok": true,
		"room_id": room_id,
		"layout_digest_sha256": str(solved.get("layout_digest_sha256", "")),
		"mounted_count": int(mount_info["mounted_count"]),
		"atomic_ports": (mount_info["parent_bindings"] as Dictionary).duplicate(true),
	}


## Opt-in hook invoked by RoomStream.dehydrate(...) to tear down stream-mounted room nodes cleanly.
func on_room_stream_dehydrated(room_id: String) -> void:
	if not _stream_room_roots.has(room_id):
		return
	var rrec: Dictionary = _stream_room_roots[room_id] as Dictionary
	_free_node_clean(rrec.get("root", null) as Node)
	_stream_room_roots.erase(room_id)


func _mount_interior_room_nodes(
	parent_root: Node3D,
	building_id: String,
	room_id: String,
	placements: Array,
	building_world_xform: Transform3D
) -> Dictionary:
	var room_node: Node3D = Node3D.new()
	room_node.name = "Room_%s" % _sanitize_name(room_id)
	room_node.set_meta("building_id", building_id)
	room_node.set_meta("room_id", room_id)
	parent_root.add_child(room_node)

	var scope_key: String = "%s::%s" % [building_id, room_id]
	var delta_state: Dictionary = _compile_delta_ops(scope_key)
	var picked_up: Dictionary = delta_state["picked_up"] as Dictionary
	var moved_deltas: Dictionary = delta_state["moved_deltas"] as Dictionary

	# Sort so Layers 1 & 2 parents always mount before Layer 3 surface clutter children
	var ordered: Array[Dictionary] = []
	for p_raw: Variant in placements:
		if p_raw is Dictionary:
			ordered.append(p_raw as Dictionary)
	ordered.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var la: int = int(a.get("layer_index", 1))
		var lb: int = int(b.get("layer_index", 1))
		if la != lb:
			return la < lb
		return str(a.get("placement_id", "")) < str(b.get("placement_id", ""))
	)

	var small_cutoff_m: float = get_effective_small_prop_max_extent_m()
	var vis_range_m: float = float(_get_tier_policy(_quality_tier).get("exterior_vis_range_m", 180.0))

	var mounted_parent_xforms: Dictionary = {}
	var parent_delta_offsets: Dictionary = {}
	var parent_bindings: Dictionary = {}
	var small_prop_records: Array[Dictionary] = []
	var micro_clutter_nodes: Array[Dictionary] = []
	var dry_fluids: Array[Dictionary] = []
	var rug_nodes: Array[Node3D] = []
	var mounted_count: int = 0
	var skipped_unbaked: int = 0

	for p: Dictionary in ordered:
		var pid: String = str(p.get("placement_id", ""))
		if picked_up.has(pid):
			continue

		var eid: String = str(p.get("entry_id", ""))
		var layer_idx: int = int(p.get("layer_index", 1))
		var parent_pid: String = str(p.get("parent_placement_id", "")).strip_edges()
		var atomic_port: String = str(p.get("atomic_port_id", "")).strip_edges()

		var pos: Vector3 = p.get("position", Vector3.ZERO) as Vector3
		var yaw_rad: float = float(p.get("yaw_rad", 0.0))
		var scale_f: float = float(p.get("scale", 1.0))

		# Apply F5/F9 player move deltas cleanly and propagate to Layer 3 surface children
		if moved_deltas.has(pid):
			var md: Dictionary = moved_deltas[pid] as Dictionary
			var dpos: Vector3 = md.get("pos_offset", Vector3.ZERO) as Vector3
			pos += dpos
			yaw_rad += float(md.get("yaw_offset", 0.0))
			parent_delta_offsets[pid] = dpos

		if not parent_pid.is_empty():
			if picked_up.has(parent_pid):
				continue
			if parent_delta_offsets.has(parent_pid):
				pos += parent_delta_offsets[parent_pid] as Vector3

		var xform: Transform3D = _build_placement_xform(pos, yaw_rad, scale_f)
		var is_rug: bool = bool(p.get("is_flat_rug", false))
		var is_wall_decor: bool = bool(p.get("is_wall_decor", false))
		var is_small: bool = bool(p.get("is_small_prop", _is_entry_small(eid, small_cutoff_m)))
		var is_dry: bool = bool(p.get("dry_fluid_container", false))
		var col_on: bool = bool(p.get("collision_enabled", true)) and (not is_rug) and (not is_wall_decor)

		var opt_fc: Array = []
		if is_dry:
			var sz_m: Vector3 = _get_entry_size_m(eid)
			opt_fc.append({
				"id": pid,
				"entry_id": eid,
				"fluidKind": "water",
				"initialVolumeLiters": 0.0,
				"closedShell": true,
				"sizeMeters": [maxf(sz_m.x * 0.72, 0.25), maxf(sz_m.y * 0.55, 0.20), maxf(sz_m.z * 0.72, 0.25)],
			})

		var hres: Dictionary = _hydrator.hydrate_asset(
			eid,
			room_node,
			xform,
			{
				"node_name": "Int_%s" % _sanitize_name(pid),
				"collision": col_on,
				"forbid_temp_fallback": true,
				"allow_registry_fallback": false,
				"interactable_id": pid if (bool(p.get("is_interactive", false)) or is_dry or layer_idx == 3) else "",
				"interactable_kind": "fluid_container" if is_dry else str(p.get("role", "furnishing")),
				"fluid_containers": opt_fc,
			}
		)
		if not bool(hres.get("ok", false)):
			skipped_unbaked += 1
			_skipped_unbaked_count += 1
			continue

		var hnode: Node3D = hres.get("node", null) as Node3D
		if hnode == null:
			continue

		mounted_count += 1
		mounted_parent_xforms[pid] = xform

		hnode.set_meta("placement_id", pid)
		hnode.set_meta("entry_id", eid)
		hnode.set_meta("building_id", building_id)
		hnode.set_meta("room_id", room_id)
		hnode.set_meta("role", str(p.get("role", "")))
		hnode.set_meta("layer", str(p.get("layer", "")))
		hnode.set_meta("layer_index", layer_idx)
		hnode.set_meta("is_small_prop", is_small)
		hnode.set_meta("is_flat_rug", is_rug)
		hnode.set_meta("is_wall_decor", is_wall_decor)
		hnode.set_meta("dry_fluid_container", is_dry)
		hnode.set_meta("initial_volume_liters", 0.0)
		hnode.set_meta("closed_shell", is_dry)
		Fixtures.register_hydrated(hnode, hres, "interior")

		if not parent_pid.is_empty():
			hnode.set_meta("parent_placement_id", parent_pid)
			hnode.set_meta("atomic_port_id", atomic_port)
			var parent_xf: Transform3D = mounted_parent_xforms.get(parent_pid, Transform3D.IDENTITY) as Transform3D
			var local_to_parent: Transform3D = parent_xf.affine_inverse() * xform
			hnode.set_meta("parent_relative_origin", local_to_parent.origin)
			parent_bindings[pid] = {
				"placement_id": pid,
				"entry_id": eid,
				"parent_placement_id": parent_pid,
				"atomic_port_id": atomic_port,
				"local_offset": [local_to_parent.origin.x, local_to_parent.origin.y, local_to_parent.origin.z],
				"world_pos": [pos.x, pos.y, pos.z],
			}

		_apply_visibility_range_recursive(hnode, minf(vis_range_m, 95.0), 8.0)

		if is_rug:
			_apply_cast_shadow_recursive(hnode, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
			rug_nodes.append(hnode)

		var b_local: AABB = hres.get("bounds", _get_entry_aabb(eid)) as AABB
		var world_aabb: AABB = _transform_aabb(building_world_xform * xform, b_local)
		if is_small or is_rug:
			small_prop_records.append({
				"placement_id": pid,
				"entry_id": eid,
				"node": hnode,
				"world_aabb": world_aabb,
				"is_small_prop": is_small,
				"is_flat_rug": is_rug,
				"cast_shadow_default": bool(p.get("cast_shadow_default", not is_rug)),
			})

		if (layer_idx == 3 or layer_idx == 4) and not bool(p.get("is_interactive", false)) and not is_dry:
			micro_clutter_nodes.append({
				"placement_id": pid,
				"priority_rank": int(p.get("priority_rank", 500)),
				"node": hnode,
			})

		if is_dry:
			dry_fluids.append({
				"placement_id": pid,
				"entry_id": eid,
				"building_id": building_id,
				"room_id": room_id,
				"position": (building_world_xform * pos),
				"initial_volume_liters": 0.0,
				"closed_shell": true,
			})

	return {
		"room_node": room_node,
		"mounted_count": mounted_count,
		"small_prop_records": small_prop_records,
		"micro_clutter_nodes": micro_clutter_nodes,
		"dry_fluid_containers": dry_fluids,
		"parent_bindings": parent_bindings,
		"rug_nodes": rug_nodes,
		"skipped_unbaked": skipped_unbaked,
	}


func _build_room_stream_furniture_list(placements: Array) -> Array:
	var out: Array = []
	for p_raw: Variant in placements:
		if not (p_raw is Dictionary):
			continue
		var p: Dictionary = p_raw as Dictionary
		out.append({
			"id": str(p.get("placement_id", "")),
			"entry_id": str(p.get("entry_id", "")),
			"portal_id": "door_main",
			"layer": str(p.get("layer", "")),
		})
	return out


# ============================================================================
# Unified Viewer Distance Update & Small-Prop Shadow Governor (> 25 m -> OFF)
# ============================================================================

## Updates both interior `< 28 m / 34 m` hydration hysteresis AND exterior/interior
## small-prop `cast_shadow = OFF > 25 m` distance culling in one deterministic pass.
func update_viewer_distance(viewer_pos: Vector3, camera: Camera3D = null) -> Dictionary:
	var stream_res: Dictionary = update_interior_streaming(viewer_pos, camera)
	var shadow_res: Dictionary = update_shadow_governor(viewer_pos)
	return {
		"ok": true,
		"viewer_pos": viewer_pos,
		"interior_streaming": stream_res,
		"shadow_governor": shadow_res,
	}


## Enforces `cast_shadow = SHADOW_CASTING_SETTING_OFF` for all small props (`max(bounds) < 1.5 m`)
## beyond `small_prop_shadow_cutoff_m` (25.0 m on High), and always OFF for flat floor rugs.
func update_shadow_governor(viewer_pos: Vector3) -> Dictionary:
	_last_viewer_pos = viewer_pos
	_has_viewer_pos = true

	var pol: Dictionary = _get_tier_policy(_quality_tier)
	var small_cutoff_m: float = float(pol.get("small_prop_shadow_cutoff_m", DEFAULT_SMALL_PROP_SHADOW_CUTOFF_M))
	var tall_cutoff_m: float = float(pol.get("tall_prop_shadow_cutoff_m", 65.0))

	var small_props_on: int = 0
	var small_props_off: int = 0
	var small_batches_on: int = 0
	var small_batches_off: int = 0

	# 1. Exterior district MultiMesh batches, merged clutter meshes, & interactive nodes
	for did_raw: Variant in _districts.keys():
		var drec: Dictionary = _districts[did_raw] as Dictionary

		for mmi_raw: Variant in (drec.get("multimesh_nodes", []) as Array):
			if not (mmi_raw is MultiMeshInstance3D) or not is_instance_valid(mmi_raw):
				continue
			var mmi: MultiMeshInstance3D = mmi_raw as MultiMeshInstance3D
			var is_small: bool = bool(mmi.get_meta("is_small_prop", false))
			var waabb: AABB = mmi.get_meta("world_aabb", AABB()) as AABB
			var dist_m: float = _distance_to_aabb(viewer_pos, waabb)
			var cutoff: float = small_cutoff_m if is_small else tall_cutoff_m
			var want_on: bool = dist_m <= cutoff
			mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if want_on else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			if is_small:
				var icount: int = int(mmi.get_meta("instance_count", 1))
				if want_on:
					small_batches_on += 1
					small_props_on += icount
				else:
					small_batches_off += 1
					small_props_off += icount

		var merged_mi: MeshInstance3D = drec.get("merged_clutter_mesh", null) as MeshInstance3D
		if merged_mi != null and is_instance_valid(merged_mi):
			var waabb_m: AABB = merged_mi.get_meta("world_aabb", AABB()) as AABB
			var dist_merged: float = _distance_to_aabb(viewer_pos, waabb_m)
			var has_small: bool = bool(merged_mi.get_meta("is_small_prop", true))
			var cutoff_m: float = small_cutoff_m if has_small else tall_cutoff_m
			var want_on_m: bool = dist_merged <= cutoff_m
			merged_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if want_on_m else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
			if has_small:
				var sc: int = int(merged_mi.get_meta("small_prop_count", 1))
				if want_on_m:
					small_batches_on += 1
					small_props_on += sc
				else:
					small_batches_off += 1
					small_props_off += sc

		for irec_raw: Variant in (drec.get("interactive_records", []) as Array):
			var irec: Dictionary = irec_raw as Dictionary
			var res_pair: Vector2i = _apply_node_shadow_policy(irec, viewer_pos, small_cutoff_m, tall_cutoff_m)
			small_props_on += res_pair.x
			small_props_off += res_pair.y

	# 2. Hydrated interior buildings, standalone rooms, and stream rooms
	for bid_raw: Variant in _buildings.keys():
		var brec: Dictionary = _buildings[bid_raw] as Dictionary
		if not bool(brec.get("hydrated", false)):
			continue
		for srec_raw: Variant in (brec.get("small_prop_records", []) as Array):
			var res_pair: Vector2i = _apply_node_shadow_policy(srec_raw as Dictionary, viewer_pos, small_cutoff_m, tall_cutoff_m)
			small_props_on += res_pair.x
			small_props_off += res_pair.y

	for skey_raw: Variant in _standalone_rooms.keys():
		var srec: Dictionary = _standalone_rooms[skey_raw] as Dictionary
		for item_raw: Variant in (srec.get("small_prop_records", []) as Array):
			var res_pair: Vector2i = _apply_node_shadow_policy(item_raw as Dictionary, viewer_pos, small_cutoff_m, tall_cutoff_m)
			small_props_on += res_pair.x
			small_props_off += res_pair.y

	for rid_raw: Variant in _stream_room_roots.keys():
		var rrec: Dictionary = _stream_room_roots[rid_raw] as Dictionary
		for item_raw: Variant in (rrec.get("small_prop_records", []) as Array):
			var res_pair: Vector2i = _apply_node_shadow_policy(item_raw as Dictionary, viewer_pos, small_cutoff_m, tall_cutoff_m)
			small_props_on += res_pair.x
			small_props_off += res_pair.y

	_last_shadow_stats = {
		"small_props_on": small_props_on,
		"small_props_off": small_props_off,
		"small_batches_on": small_batches_on,
		"small_batches_off": small_batches_off,
		"small_prop_shadow_cutoff_m": small_cutoff_m,
	}
	return _last_shadow_stats.duplicate(true)


func _apply_node_shadow_policy(
	rec: Dictionary,
	viewer_pos: Vector3,
	small_cutoff_m: float,
	tall_cutoff_m: float
) -> Vector2i:
	var node: Node3D = rec.get("node", null) as Node3D
	if node == null or not is_instance_valid(node):
		return Vector2i.ZERO
	var is_rug: bool = bool(rec.get("is_flat_rug", false))
	var is_small: bool = bool(rec.get("is_small_prop", false))
	if is_rug or not bool(rec.get("cast_shadow_default", true)):
		_apply_cast_shadow_recursive(node, GeometryInstance3D.SHADOW_CASTING_SETTING_OFF)
		return Vector2i(0, 1) if (is_small or is_rug) else Vector2i.ZERO

	var waabb: AABB = rec.get("world_aabb", AABB(node.global_position, Vector3.ONE)) as AABB
	var dist_m: float = _distance_to_aabb(viewer_pos, waabb)
	var cutoff: float = small_cutoff_m if is_small else tall_cutoff_m
	var want_on: bool = dist_m <= cutoff
	var setting: GeometryInstance3D.ShadowCastingSetting = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if want_on
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	)
	_apply_cast_shadow_recursive(node, setting)
	if is_small:
		return Vector2i(1, 0) if want_on else Vector2i(0, 1)
	return Vector2i.ZERO


# ============================================================================
# Bit-Exact Determinism Digests, Delta Ops & F5 / F9 State Snapshot Save/Load
# ============================================================================

func get_district_digest(district_id: String) -> String:
	var did: String = district_id.strip_edges()
	if not _districts.has(did):
		return ""
	return str((_districts[did] as Dictionary).get("layout_digest_sha256", ""))


func _solve_building_request_cached(rec: Dictionary) -> Dictionary:
	var cached: Dictionary = rec.get("cached_solve", {}) as Dictionary
	if not cached.is_empty():
		return cached
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	var bid: String = str(rec.get("building_id", ""))
	var solve_req: Dictionary = _sanitize_request_ints((rec.get("solve_request", {}) as Dictionary).duplicate(true)) as Dictionary
	var solved: Dictionary = {}
	if solve_req.has("part_graph"):
		solved = _placement_node.call("solve_building_interiors", JSON.stringify(solve_req)) as Dictionary
	elif solve_req.has("room"):
		var one_room: Dictionary = _placement_node.call("solve_interior_room", JSON.stringify(solve_req)) as Dictionary
		if not bool(one_room.get("ok", false)):
			return one_room
		solved = {
			"ok": true,
			"building_id": bid,
			"stratum": str(solve_req.get("building_stratum", "Enterable")).to_lower(),
			"room_count": 1,
			"total_placements": int(one_room.get("placement_count", 0)),
			"rejected_building_reason": "",
			"layout_digest_sha256": str(one_room.get("layout_digest_sha256", "")),
			"rooms": [one_room],
		}
	else:
		return {"ok": false, "error": "solve_request must contain 'part_graph' or 'room'"}
	if bool(solved.get("ok", false)):
		rec["cached_solve"] = solved
		rec["layout_digest_sha256"] = str(solved.get("layout_digest_sha256", ""))
	return solved


func get_building_digest(building_id: String) -> String:
	var bid: String = building_id.strip_edges()
	if not _buildings.has(bid):
		return ""
	var rec: Dictionary = _buildings[bid] as Dictionary
	var cached_d: String = str(rec.get("layout_digest_sha256", ""))
	if not cached_d.is_empty():
		return cached_d
	var solved: Dictionary = _solve_building_request_cached(rec)
	if bool(solved.get("ok", false)):
		return str(solved.get("layout_digest_sha256", ""))
	return ""


func get_room_digest(building_id: String, room_id: String) -> String:
	var bid: String = building_id.strip_edges()
	var rid: String = room_id.strip_edges()
	var skey: String = "%s::%s" % [bid, rid]
	if _standalone_rooms.has(skey):
		return str((_standalone_rooms[skey] as Dictionary).get("layout_digest_sha256", ""))
	if _buildings.has(bid):
		var rec: Dictionary = _buildings[bid] as Dictionary
		var rmap: Dictionary = rec.get("room_digests", {}) as Dictionary
		if rmap.has(rid):
			return str(rmap[rid])
		var cached: Dictionary = rec.get("cached_solve", {}) as Dictionary
		if cached.is_empty():
			get_building_digest(bid)
			cached = rec.get("cached_solve", {}) as Dictionary
		for r_raw: Variant in (cached.get("rooms", []) as Array):
			if r_raw is Dictionary and str((r_raw as Dictionary).get("room_id", "")) == rid:
				return str((r_raw as Dictionary).get("layout_digest_sha256", ""))
	if _stream_room_roots.has(rid):
		return str((_stream_room_roots[rid] as Dictionary).get("layout_digest_sha256", ""))
	return ""


func get_combined_digest() -> String:
	var lines: Array[String] = []
	var dkeys: Array = _districts.keys()
	dkeys.sort()
	for dk: Variant in dkeys:
		var did: String = str(dk)
		lines.append("D:%s=%s" % [did, str((_districts[did] as Dictionary).get("layout_digest_sha256", ""))])

	var bkeys: Array = _buildings.keys()
	bkeys.sort()
	for bk: Variant in bkeys:
		var bid: String = str(bk)
		var bd: String = str((_buildings[bid] as Dictionary).get("layout_digest_sha256", ""))
		if not bd.is_empty():
			lines.append("B:%s=%s" % [bid, bd])

	var skeys: Array = _standalone_rooms.keys()
	skeys.sort()
	for sk: Variant in skeys:
		var sid: String = str(sk)
		lines.append("R:%s=%s" % [sid, str((_standalone_rooms[sid] as Dictionary).get("layout_digest_sha256", ""))])

	var payload: String = "seed_prop_dresser_v1\n" + "\n".join(lines)
	return payload.sha256_text()


func record_delta_op(scope_key: String, op: Dictionary) -> void:
	var clean_key: String = scope_key.strip_edges()
	if clean_key.is_empty():
		return
	if not _delta_ops.has(clean_key):
		_delta_ops[clean_key] = []
	(_delta_ops[clean_key] as Array).append(op.duplicate(true))


func get_delta_ops(scope_key: String = "") -> Variant:
	var clean_key: String = scope_key.strip_edges()
	if clean_key.is_empty():
		return _delta_ops.duplicate(true)
	if not _delta_ops.has(clean_key):
		return []
	return (_delta_ops[clean_key] as Array).duplicate(true)


func _compile_delta_ops(scope_key: String) -> Dictionary:
	var picked_up: Dictionary = {}
	var moved_deltas: Dictionary = {}
	var ops: Array = _delta_ops.get(scope_key, []) as Array
	for raw_op: Variant in ops:
		if not (raw_op is Dictionary):
			continue
		var op: Dictionary = raw_op as Dictionary
		var kind: String = str(op.get("kind", "")).strip_edges().to_lower()
		var pid: String = str(op.get("placement_id", "")).strip_edges()
		if pid.is_empty():
			continue
		if kind == "pickup" or kind == "remove":
			picked_up[pid] = true
		elif kind == "restore":
			picked_up.erase(pid)
		elif kind == "move":
			var off_arr: Variant = op.get("pos_offset", [0.0, 0.0, 0.0])
			var off_v: Vector3 = _parse_vec3_default(off_arr, Vector3.ZERO)
			moved_deltas[pid] = {
				"pos_offset": off_v,
				"yaw_offset": float(op.get("yaw_offset", 0.0)),
			}
	return {"picked_up": picked_up, "moved_deltas": moved_deltas}


## Export complete deterministic state snapshot for F5 quick-save.
func export_state_snapshot() -> Dictionary:
	var dist_snaps: Array[Dictionary] = []
	var dkeys: Array = _districts.keys()
	dkeys.sort()
	for dk: Variant in dkeys:
		var drec: Dictionary = _districts[dk] as Dictionary
		dist_snaps.append({
			"district_id": str(drec["district_id"]),
			"is_wilderness": bool(drec.get("is_wilderness", false)),
			"request": (drec.get("request", {}) as Dictionary).duplicate(true),
			"bearing_applied": bool(drec.get("bearing_applied", false)),
			"bearing_results_json": str(drec.get("bearing_results_json", "")),
			"layout_digest_sha256": str(drec.get("layout_digest_sha256", "")),
		})

	var bldg_snaps: Array[Dictionary] = []
	var bkeys: Array = _buildings.keys()
	bkeys.sort()
	for bk: Variant in bkeys:
		var brec: Dictionary = _buildings[bk] as Dictionary
		var c: Vector3 = brec.get("center", Vector3.ZERO) as Vector3
		var he: Vector3 = brec.get("half_extents", Vector3(6.0, 4.0, 6.0)) as Vector3
		var xf: Transform3D = brec.get("world_transform", Transform3D.IDENTITY) as Transform3D
		bldg_snaps.append({
			"building_id": str(brec["building_id"]),
			"center": [c.x, c.y, c.z],
			"half_extents": [he.x, he.y, he.z],
			"yaw_rad": float(brec.get("yaw_rad", 0.0)),
			"world_origin": [xf.origin.x, xf.origin.y, xf.origin.z],
			"world_basis": [[xf.basis.x.x, xf.basis.x.y, xf.basis.x.z],
				[xf.basis.y.x, xf.basis.y.y, xf.basis.y.z], [xf.basis.z.x, xf.basis.z.y, xf.basis.z.z]],
			"doorway_portals": (brec.get("doorway_portals", []) as Array).duplicate(true),
			"solve_request": (brec.get("solve_request", {}) as Dictionary).duplicate(true),
			"interior_volume_verified": bool(brec.get("interior_volume_verified", false)),
			"hydrated": bool(brec.get("hydrated", false)),
			"layout_digest_sha256": str(brec.get("layout_digest_sha256", "")),
			"room_digests": (brec.get("room_digests", {}) as Dictionary).duplicate(true),
			"revision": int(brec.get("room_stream_revision", 1)),
		})

	var room_snaps: Array[Dictionary] = []
	var skeys: Array = _standalone_rooms.keys()
	skeys.sort()
	for sk: Variant in skeys:
		var srec: Dictionary = _standalone_rooms[sk] as Dictionary
		room_snaps.append({
			"building_id": str(srec["building_id"]),
			"room_id": str(srec["room_id"]),
			"request": (srec.get("request", {}) as Dictionary).duplicate(true),
			"mounted": srec.get("root", null) != null,
			"layout_digest_sha256": str(srec.get("layout_digest_sha256", "")),
		})

	return {
		"schema_version": SNAPSHOT_SCHEMA_VERSION,
		"quality_tier": _quality_tier,
		"rules_revision": str(_rules_summary.get("rules_revision", "")),
		"districts": dist_snaps,
		"buildings": bldg_snaps,
		"standalone_rooms": room_snaps,
		"delta_ops": _delta_ops.duplicate(true),
		"combined_digest_sha256": get_combined_digest(),
	}


## Import an F5 snapshot for F9 quick-load, deterministically re-solving all placements and
## proving bit-exact digest parity (`digest_parity_ok == true`) with zero orphan node leaks.
func import_state_snapshot(snapshot: Dictionary, remount: bool = true) -> Dictionary:
	var init_res: Dictionary = ensure_initialized()
	if not bool(init_res.get("ok", false)):
		return init_res
	if int(snapshot.get("schema_version", 0)) != SNAPSHOT_SCHEMA_VERSION:
		return {"ok": false, "error": "unsupported_snapshot_schema_version"}

	# Clean existing mounted districts/buildings/rooms without tearing down placement solver or rules
	var existing_dids: Array = _districts.keys()
	for did_raw: Variant in existing_dids:
		undress_district(str(did_raw))
	var existing_bids: Array = _buildings.keys()
	for bid_raw: Variant in existing_bids:
		unregister_building(str(bid_raw))
	var existing_skeys: Array = _standalone_rooms.keys()
	for sk_raw: Variant in existing_skeys:
		var srec: Dictionary = _standalone_rooms[sk_raw] as Dictionary
		_free_node_clean(srec.get("root", null) as Node)
	_standalone_rooms.clear()

	_delta_ops = (snapshot.get("delta_ops", {}) as Dictionary).duplicate(true)

	var mismatched: Array[Dictionary] = []
	var districts_restored: int = 0
	var buildings_restored: int = 0
	var rooms_restored: int = 0

	for d_raw: Variant in (snapshot.get("districts", []) as Array):
		if not (d_raw is Dictionary):
			continue
		var ds: Dictionary = d_raw as Dictionary
		var expected_d: String = str(ds.get("layout_digest_sha256", ""))
		var dres: Dictionary = _dress_exterior_common(
			bool(ds.get("is_wilderness", false)),
			ds.get("request", {}) as Dictionary,
			null,
			remount,
			str(ds.get("bearing_results_json", ""))
		)
		if not bool(dres.get("ok", false)):
			return dres
		districts_restored += 1
		var actual_d: String = str(dres.get("layout_digest_sha256", ""))
		if not expected_d.is_empty() and actual_d != expected_d:
			mismatched.append({"scope": "district:%s" % str(ds.get("district_id", "")), "expected": expected_d, "actual": actual_d})

	for b_raw: Variant in (snapshot.get("buildings", []) as Array):
		if not (b_raw is Dictionary):
			continue
		var bs: Dictionary = b_raw as Dictionary
		var bid: String = str(bs.get("building_id", ""))
		var expected_b: String = str(bs.get("layout_digest_sha256", ""))
		var wo: Vector3 = _parse_vec3_default(bs.get("world_origin", [0.0, 0.0, 0.0]), Vector3.ZERO)
		var wb := Basis.IDENTITY
		var basis_axes: Array = bs.get("world_basis", [])
		if basis_axes.size() == 3:
			wb = Basis(
				_parse_vec3_default(basis_axes[0], Vector3.RIGHT),
				_parse_vec3_default(basis_axes[1], Vector3.UP),
				_parse_vec3_default(basis_axes[2], Vector3.BACK)
			)
		register_building({
			"building_id": bid,
			"center": bs.get("center", [0.0, 0.0, 0.0]),
			"half_extents": bs.get("half_extents", [6.0, 4.0, 6.0]),
			"yaw_rad": float(bs.get("yaw_rad", 0.0)),
			"world_transform": Transform3D(wb, wo),
			"doorway_portals": bs.get("doorway_portals", []),
			"solve_request": bs.get("solve_request", {}),
			"interior_volume_verified": bool(bs.get("interior_volume_verified", false)),
			"revision": int(bs.get("revision", 1)),
		})
		var actual_b: String = ""
		if bool(bs.get("hydrated", false)) and remount:
			var hres: Dictionary = hydrate_building(bid)
			if not bool(hres.get("ok", false)):
				return hres
			actual_b = str(hres.get("layout_digest_sha256", ""))
		else:
			actual_b = get_building_digest(bid)
		buildings_restored += 1
		if not expected_b.is_empty() and actual_b != expected_b:
			mismatched.append({"scope": "building:%s" % bid, "expected": expected_b, "actual": actual_b})

	for r_raw: Variant in (snapshot.get("standalone_rooms", []) as Array):
		if not (r_raw is Dictionary):
			continue
		var rs: Dictionary = r_raw as Dictionary
		var expected_r: String = str(rs.get("layout_digest_sha256", ""))
		var rres: Dictionary = hydrate_standalone_room(
			rs.get("request", {}) as Dictionary,
			remount and bool(rs.get("mounted", true))
		)
		if not bool(rres.get("ok", false)):
			return rres
		rooms_restored += 1
		var actual_r: String = str(rres.get("layout_digest_sha256", ""))
		if not expected_r.is_empty() and actual_r != expected_r:
			mismatched.append({"scope": "room:%s::%s" % [str(rs.get("building_id", "")), str(rs.get("room_id", ""))], "expected": expected_r, "actual": actual_r})

	if snapshot.has("quality_tier"):
		set_quality_tier(str(snapshot["quality_tier"]))

	var expected_combined: String = str(snapshot.get("combined_digest_sha256", ""))
	var actual_combined: String = get_combined_digest()
	if not expected_combined.is_empty() and actual_combined != expected_combined:
		mismatched.append({"scope": "combined", "expected": expected_combined, "actual": actual_combined})

	return {
		"ok": mismatched.is_empty(),
		"digest_parity_ok": mismatched.is_empty(),
		"districts_restored": districts_restored,
		"buildings_restored": buildings_restored,
		"rooms_restored": rooms_restored,
		"combined_digest_sha256": actual_combined,
		"mismatched_digests": mismatched,
	}


# ============================================================================
# Telemetry & Diagnostics
# ============================================================================

func get_dresser_stats() -> Dictionary:
	var dc_per_district: Dictionary = {}
	var max_dc: int = 0
	var dist_digests: Dictionary = {}
	var ext_placements: int = 0
	var ext_mm_batches: int = 0
	var ext_merged_meshes: int = 0
	var ext_interactive: int = 0

	for did_raw: Variant in _districts.keys():
		var did: String = str(did_raw)
		var drec: Dictionary = _districts[did] as Dictionary
		var dc: int = int(drec.get("static_draw_calls", 0))
		dc_per_district[did] = dc
		max_dc = maxi(max_dc, dc)
		dist_digests[did] = str(drec.get("layout_digest_sha256", ""))
		ext_placements += int(drec.get("placement_count", 0))
		ext_mm_batches += (drec.get("multimesh_nodes", []) as Array).size()
		if drec.get("merged_clutter_mesh", null) != null:
			ext_merged_meshes += 1
		ext_interactive += int(drec.get("interactive_count", 0))

	var hydrated_buildings_count: int = 0
	var hydrated_rooms_count: int = 0
	var int_placements: int = 0
	var room_digests: Dictionary = {}

	for bid_raw: Variant in _buildings.keys():
		var bid: String = str(bid_raw)
		var brec: Dictionary = _buildings[bid] as Dictionary
		if bool(brec.get("hydrated", false)):
			hydrated_buildings_count += 1
			hydrated_rooms_count += (brec.get("room_ids", []) as Array).size()
			int_placements += int(brec.get("mounted_placements", 0))
		var rmap: Dictionary = brec.get("room_digests", {}) as Dictionary
		for rid_raw: Variant in rmap.keys():
			room_digests["%s::%s" % [bid, str(rid_raw)]] = str(rmap[rid_raw])

	for skey_raw: Variant in _standalone_rooms.keys():
		var skey: String = str(skey_raw)
		var srec: Dictionary = _standalone_rooms[skey] as Dictionary
		if srec.get("root", null) != null:
			hydrated_rooms_count += 1
			int_placements += int(srec.get("mounted_count", 0))
		room_digests[skey] = str(srec.get("layout_digest_sha256", ""))

	var dry_violations: int = 0
	for fc: Dictionary in _dry_fluid_containers:
		if absf(float(fc.get("initial_volume_liters", 0.0))) > 1e-6 or not bool(fc.get("closed_shell", false)):
			dry_violations += 1

	return {
		"rules_loaded": _rules_loaded,
		"rules_revision": str(_rules_summary.get("rules_revision", "")),
		"archetype_count": int(_rules_summary.get("archetype_count", 0)),
		"template_count": int(_rules_summary.get("template_count", 0)),
		"surface_entry_count": int(_rules_summary.get("surface_entry_count", 0)),
		"quality_tier": _quality_tier,
		"small_prop_shadow_cutoff_m": get_effective_small_prop_shadow_cutoff_m(),
		"interior_hydrate_radius_m": get_effective_interior_hydrate_radius_m(),
		"interior_dehydrate_radius_m": get_effective_interior_dehydrate_radius_m(),
		"max_static_draw_calls_per_district_budget": get_max_static_draw_calls_per_district(),
		"district_count": _districts.size(),
		"draw_calls_per_district": dc_per_district,
		"max_district_static_draw_calls": max_dc,
		"district_digests": dist_digests,
		"registered_buildings": _buildings.size(),
		"hydrated_buildings": hydrated_buildings_count,
		"hydrated_rooms": hydrated_rooms_count,
		"room_digests": room_digests,
		"active_exterior_placements": ext_placements,
		"active_interior_placements": int_placements,
		"active_placements": ext_placements + int_placements,
		"exterior_multimesh_batches": ext_mm_batches,
		"exterior_merged_clutter_meshes": ext_merged_meshes,
		"exterior_interactive_nodes": ext_interactive,
		"shadow_on_small_props": int(_last_shadow_stats.get("small_props_on", 0)),
		"shadow_off_small_props": int(_last_shadow_stats.get("small_props_off", 0)),
		"shadow_on_small_prop_batches": int(_last_shadow_stats.get("small_batches_on", 0)),
		"shadow_off_small_prop_batches": int(_last_shadow_stats.get("small_batches_off", 0)),
		"dry_fluid_containers_count": _dry_fluid_containers.size(),
		"dry_fluid_violations": dry_violations,
		"skipped_unbaked_count": _skipped_unbaked_count,
		"fallback_box_count": _fallback_box_count,
		"bearing_snapped_count": _total_bearing_snapped,
		"max_grounding_gap_mm": _max_grounding_gap_mm,
		"combined_digest_sha256": get_combined_digest(),
	}


func get_dry_fluid_containers() -> Array[Dictionary]:
	return _dry_fluid_containers.duplicate(true)


func get_interactables() -> Array[Dictionary]:
	return _interactables_registry.duplicate(true)


func _rebuild_exterior_ledgers() -> void:
	_dry_fluid_containers.clear()
	_interactables_registry.clear()
	for did_raw: Variant in _districts.keys():
		var drec: Dictionary = _districts[did_raw] as Dictionary
		for fc_raw: Variant in (drec.get("dry_fluid_containers", []) as Array):
			if fc_raw is Dictionary:
				_dry_fluid_containers.append(fc_raw as Dictionary)
		for it_raw: Variant in (drec.get("interactables", []) as Array):
			if it_raw is Dictionary:
				_interactables_registry.append(it_raw as Dictionary)


# ============================================================================
# Baked GLB Prototype Extraction & Unified Single-Surface Mesh Merging
# ============================================================================

func _get_or_extract_baked_prototype(entry_id: String) -> Dictionary:
	if _prototype_cache.has(entry_id):
		return _prototype_cache[entry_id] as Dictionary

	var hres: Dictionary = _hydrator.hydrate_asset(
		entry_id,
		null,
		Transform3D.IDENTITY,
		{
			"collision": false,
			"as_creature": false,
			"forbid_temp_fallback": true,
			"allow_registry_fallback": false,
			"node_name": "PropProto_%s" % _sanitize_name(entry_id),
		}
	)
	if not bool(hres.get("ok", false)) or str(hres.get("hydrated_from", "fallback")) == "fallback":
		var fail_proto: Dictionary = {"ok": false, "entry_id": entry_id}
		_prototype_cache[entry_id] = fail_proto
		return fail_proto

	var root_node: Node3D = hres.get("node", null) as Node3D
	var bounds: AABB = hres.get("bounds", AABB()) as AABB
	var chosen_parts: Array = []
	var fixture_transform := Transform3D.IDENTITY

	if root_node != null:
		var visual := root_node.get_child(0) as Node3D if root_node.get_child_count() > 0 else null
		if visual != null:
			fixture_transform = visual.transform
		# Prefer LOD1 / LOD2 baked meshes for high-density exterior static batching when available
		var lod1_parts: Array = []
		var lod2_parts: Array = []
		_extract_lod_tier_parts(root_node, 1, lod1_parts)
		_extract_lod_tier_parts(root_node, 2, lod2_parts)
		if not lod1_parts.is_empty():
			chosen_parts = lod1_parts
		elif not lod2_parts.is_empty():
			chosen_parts = lod2_parts
		else:
			_collect_visible_mesh_parts(root_node, Transform3D.IDENTITY, chosen_parts)
		root_node.free()

	if chosen_parts.is_empty():
		var empty_proto: Dictionary = {"ok": false, "entry_id": entry_id}
		_prototype_cache[entry_id] = empty_proto
		return empty_proto

	if bounds.size.length_squared() < 1e-5:
		bounds = _get_entry_aabb(entry_id)

	var meta: Dictionary = hres.get("meta", {})
	var sockets := Fixtures.sockets_for(entry_id, meta)
	var fixture_material := not sockets.is_empty() and Fixtures.should_control_baked_emission(entry_id, meta)
	var baked_tris: Dictionary = {}
	var single_surface_mesh: Mesh = null
	var mesh_local := Transform3D.IDENTITY

	# MultiMesh can apply the GLB's local transform without expanding indexed vertices.
	# Bounds, collision and socket anchors already live in placement space.
	if chosen_parts.size() == 1:
		var only_part: Dictionary = chosen_parts[0] as Dictionary
		var only_mesh: Mesh = only_part.get("mesh", null) as Mesh
		var only_xf: Transform3D = only_part.get("local_xform", Transform3D.IDENTITY) as Transform3D
		if only_mesh != null and only_mesh.get_surface_count() == 1 and only_xf.basis.determinant() > 0.0:
			single_surface_mesh = only_mesh
			mesh_local = only_xf

	# Otherwise compile into a guaranteed single-surface indexed ArrayMesh (1 draw call!)
	var compiled_for_batch := single_surface_mesh == null
	if compiled_for_batch:
		baked_tris = _extract_baked_tris_from_parts(chosen_parts, fixture_material)
		single_surface_mesh = _build_single_surface_mesh_from_tris(baked_tris)

	var proto: Dictionary = {
		"ok": single_surface_mesh != null and single_surface_mesh.get_surface_count() == 1,
		"entry_id": entry_id,
		"hydrated_from": str(hres.get("hydrated_from", "catalog")),
		"bounds": bounds,
		"single_surface_mesh": single_surface_mesh,
		"mesh_local": mesh_local,
		"compiled_for_batch": compiled_for_batch,
		"baked_tris": baked_tris,
		"fixture_sockets": sockets,
		"fixture_transform": fixture_transform,
		"fixture_material": fixture_material,
	}
	_prototype_cache[entry_id] = proto
	return proto


func _extract_lod_tier_parts(root_node: Node3D, tier: int, out_parts: Array) -> void:
	if root_node == null or not root_node.has_meta("lod_nodes"):
		return
	var lod_map_raw: Variant = root_node.get_meta("lod_nodes")
	if not (lod_map_raw is Dictionary):
		return
	var lod_map: Dictionary = lod_map_raw as Dictionary
	var target_grp: Variant = lod_map.get(tier, [])
	if not (target_grp is Array) or (target_grp as Array).is_empty():
		return
	var saved_vis: Array = []
	for k: int in [0, 1, 2]:
		var g: Variant = lod_map.get(k, [])
		if g is Array:
			for n_raw: Variant in (g as Array):
				if typeof(n_raw) == TYPE_OBJECT and is_instance_valid(n_raw) and n_raw is Node3D:
					var n3: Node3D = n_raw as Node3D
					saved_vis.append([n3, n3.visible])
					n3.visible = (k == tier)
	_collect_visible_mesh_parts(root_node, Transform3D.IDENTITY, out_parts)
	for sv: Variant in saved_vis:
		var pair: Array = sv as Array
		(pair[0] as Node3D).visible = bool(pair[1])


func _collect_visible_mesh_parts(node: Node, acc_xform: Transform3D, out_parts: Array) -> void:
	var cur_xform: Transform3D = acc_xform
	if node is Node3D:
		var n3: Node3D = node as Node3D
		if not n3.visible:
			return
		cur_xform = acc_xform * n3.transform
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var dup_mesh: Mesh = mi.mesh.duplicate(false) as Mesh
			if dup_mesh != null:
				var sc: int = dup_mesh.get_surface_count()
				for s_idx: int in range(sc):
					var active_mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(s_idx)
					if active_mat != null:
						dup_mesh.surface_set_material(s_idx, active_mat)
				out_parts.append({
					"mesh": dup_mesh,
					"local_xform": cur_xform,
				})
	for child: Node in node.get_children():
		_collect_visible_mesh_parts(child, cur_xform, out_parts)


func _extract_baked_tris_from_parts(parts: Array, capture_fixture_emission: bool) -> Dictionary:
	var out_verts: PackedVector3Array = PackedVector3Array()
	var out_indices := PackedInt32Array()
	var out_norms: PackedVector3Array = PackedVector3Array()
	var out_uvs: PackedVector2Array = PackedVector2Array()
	var out_cols: PackedColorArray = PackedColorArray()

	for part_raw: Variant in parts:
		var part: Dictionary = part_raw as Dictionary
		var mesh: Mesh = part.get("mesh", null) as Mesh
		if mesh == null:
			continue
		var xf: Transform3D = part.get("local_xform", Transform3D.IDENTITY) as Transform3D
		var norm_basis: Basis = xf.basis.inverse().transposed()

		for s_idx: int in range(mesh.get_surface_count()):
			if mesh.surface_get_primitive_type(s_idx) != Mesh.PRIMITIVE_TRIANGLES:
				continue
			var arrs: Array = mesh.surface_get_arrays(s_idx)
			if arrs.size() <= Mesh.ARRAY_VERTEX:
				continue
			var verts: PackedVector3Array = arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array
			if verts.is_empty():
				continue
			var norms: PackedVector3Array = arrs[Mesh.ARRAY_NORMAL] as PackedVector3Array if (arrs[Mesh.ARRAY_NORMAL] is PackedVector3Array) else PackedVector3Array()
			var uvs: PackedVector2Array = arrs[Mesh.ARRAY_TEX_UV] as PackedVector2Array if (arrs[Mesh.ARRAY_TEX_UV] is PackedVector2Array) else PackedVector2Array()
			var cols: PackedColorArray = arrs[Mesh.ARRAY_COLOR] as PackedColorArray if (arrs[Mesh.ARRAY_COLOR] is PackedColorArray) else PackedColorArray()
			var indices: PackedInt32Array = arrs[Mesh.ARRAY_INDEX] as PackedInt32Array if (arrs[Mesh.ARRAY_INDEX] is PackedInt32Array) else PackedInt32Array()

			var mat: Material = mesh.surface_get_material(s_idx)
			var emission_mask := 1.0 if capture_fixture_emission and Fixtures.Pool.baked_emission_energy(mat) > 0.0 else 0.0
			var mat_sampler: Dictionary = _prepare_material_color_sampler(mat)
			var img: Image = mat_sampler.get("image", null) as Image
			var tint: Color = mat_sampler.get("tint", Color.WHITE) as Color

			var idx_count: int = indices.size() if not indices.is_empty() else verts.size()
			var tri_verts: int = (idx_count / 3) * 3
			# Retain each GLB surface's indices. Sample the atlas once per vertex,
			# including split UV seams, without rebuilding indices on the main thread.
			var base := out_verts.size()
			for ti: int in range(tri_verts):
				var local_idx := indices[ti] if not indices.is_empty() else ti
				if local_idx < 0 or local_idx >= verts.size():
					push_error("Invalid baked prop triangle index")
					return {}
				out_indices.append(base + local_idx)
			for vi: int in range(verts.size()):
				var vp: Vector3 = xf * verts[vi]
				var vn: Vector3 = (norm_basis * norms[vi]).normalized() if vi < norms.size() else Vector3.UP
				if vn.length_squared() < 1e-6:
					vn = Vector3.UP
				var vu: Vector2 = uvs[vi] if vi < uvs.size() else Vector2.ZERO
				var vc: Color = tint
				if vi < cols.size():
					vc = cols[vi] * tint
				elif img != null:
					var iw: int = img.get_width()
					var ih: int = img.get_height()
					if iw > 0 and ih > 0:
						var px: int = clampi(int(floor(clampf(vu.x, 0.0, 0.99999) * float(iw))), 0, iw - 1)
						var py: int = clampi(int(floor(clampf(vu.y, 0.0, 0.99999) * float(ih))), 0, ih - 1)
						var tex_c: Color = img.get_pixel(px, py)
						var ao_f: float = clampf(tex_c.a, 0.35, 1.0)
						vc = Color(tex_c.r * ao_f * tint.r, tex_c.g * ao_f * tint.g, tex_c.b * ao_f * tint.b, 1.0)
				# Static merged geometry is opaque, leaving vertex alpha available for the lamp mask.
				vc.a = emission_mask
				out_verts.append(vp)
				out_norms.append(vn)
				out_uvs.append(vu)
				out_cols.append(vc)

	return {
		"verts": out_verts,
		"indices": out_indices,
		"norms": out_norms,
		"uvs": out_uvs,
		"cols": out_cols,
	}


func _prepare_material_color_sampler(mat: Material) -> Dictionary:
	var tint: Color = Color(0.72, 0.68, 0.62, 1.0)
	var tex: Texture2D = null
	if mat is ShaderMaterial:
		var sm: ShaderMaterial = mat as ShaderMaterial
		var at_v: Variant = sm.get_shader_parameter("albedo_tint")
		tint = at_v as Color if (at_v is Color) else Color.WHITE
		var tex_v: Variant = sm.get_shader_parameter("albedo_ao_tex")
		if tex_v is Texture2D:
			tex = tex_v as Texture2D
	elif mat is StandardMaterial3D:
		var std: StandardMaterial3D = mat as StandardMaterial3D
		tint = std.albedo_color
		tex = std.albedo_texture

	var img: Image = null
	if tex != null:
		img = tex.get_image()
		if img != null and img.is_compressed():
			img.decompress()
	return {"image": img, "tint": tint}


func _append_baked_tris_to_surface_tool(
	st: SurfaceTool,
	baked_tris: Dictionary,
	world_xform: Transform3D
) -> int:
	var verts: PackedVector3Array = baked_tris.get("verts", PackedVector3Array()) as PackedVector3Array
	var norms: PackedVector3Array = baked_tris.get("norms", PackedVector3Array()) as PackedVector3Array
	var uvs: PackedVector2Array = baked_tris.get("uvs", PackedVector2Array()) as PackedVector2Array
	var cols: PackedColorArray = baked_tris.get("cols", PackedColorArray()) as PackedColorArray
	var indices: PackedInt32Array = baked_tris["indices"]
	var n: int = indices.size()
	if n == 0:
		return 0
	var norm_basis: Basis = world_xform.basis.inverse().transposed()
	for i: int in indices:
		st.set_color(cols[i] if i < cols.size() else Color.WHITE)
		st.set_uv(uvs[i] if i < uvs.size() else Vector2.ZERO)
		var wn: Vector3 = (norm_basis * (norms[i] if i < norms.size() else Vector3.UP)).normalized()
		if wn.length_squared() < 1e-6:
			wn = Vector3.UP
		st.set_normal(wn)
		st.add_vertex(world_xform * verts[i])
	return n / 3


func _build_single_surface_mesh_from_tris(baked_tris: Dictionary) -> ArrayMesh:
	if baked_tris.is_empty() or baked_tris["indices"].is_empty():
		return null
	var arrays := []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = baked_tris["verts"]
	arrays[Mesh.ARRAY_NORMAL] = baked_tris["norms"]
	arrays[Mesh.ARRAY_TEX_UV] = baked_tris["uvs"]
	arrays[Mesh.ARRAY_COLOR] = baked_tris["cols"]
	arrays[Mesh.ARRAY_INDEX] = baked_tris["indices"]
	var arr_mesh := ArrayMesh.new()
	arr_mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	if arr_mesh != null and arr_mesh.get_surface_count() > 0:
		arr_mesh.surface_set_material(0, _get_merged_clutter_material())
	return arr_mesh


func _get_merged_clutter_material() -> StandardMaterial3D:
	if _merged_clutter_material == null:
		_merged_clutter_material = StandardMaterial3D.new()
		_merged_clutter_material.vertex_color_use_as_albedo = true
		_merged_clutter_material.roughness = 0.72
		_merged_clutter_material.metallic = 0.08
		_merged_clutter_material.cull_mode = BaseMaterial3D.CULL_BACK
	return _merged_clutter_material


func _get_merged_fixture_material() -> ShaderMaterial:
	if _merged_fixture_material == null:
		var shader := Shader.new()
		shader.code = MERGED_FIXTURE_SHADER
		_merged_fixture_material = ShaderMaterial.new()
		_merged_fixture_material.shader = shader
		_merged_fixture_material.set_shader_parameter("emissive_strength", 2.4)
		_merged_fixture_material.set_meta("render_bucket", "emissive")
	return _merged_fixture_material


# ============================================================================
# Geometry, Metadata & Helper Utilities
# ============================================================================

func _get_entry_bounds_min_y(entry_id: String) -> float:
	if _surface_entries_cache.has(entry_id):
		var e: Dictionary = _surface_entries_cache[entry_id] as Dictionary
		var bmin: Variant = e.get("bounds_min", null)
		if bmin is Array and (bmin as Array).size() >= 3:
			return float((bmin as Array)[1])
	return 0.0


func _get_entry_size_m(entry_id: String) -> Vector3:
	if _surface_entries_cache.has(entry_id):
		var e: Dictionary = _surface_entries_cache[entry_id] as Dictionary
		var bm: Variant = e.get("bounds_m", null)
		if bm is Array and (bm as Array).size() >= 3:
			var a: Array = bm as Array
			return Vector3(float(a[0]), float(a[1]), float(a[2]))
		var bmin: Variant = e.get("bounds_min", null)
		var bmax: Variant = e.get("bounds_max", null)
		if bmin is Array and bmax is Array and (bmin as Array).size() >= 3 and (bmax as Array).size() >= 3:
			var lo: Array = bmin as Array
			var hi: Array = bmax as Array
			return Vector3(float(hi[0]) - float(lo[0]), float(hi[1]) - float(lo[1]), float(hi[2]) - float(lo[2]))
	return Vector3(0.9, 0.9, 0.9)


func _get_entry_aabb(entry_id: String) -> AABB:
	if _surface_entries_cache.has(entry_id):
		var e: Dictionary = _surface_entries_cache[entry_id] as Dictionary
		var bmin: Variant = e.get("bounds_min", null)
		var bmax: Variant = e.get("bounds_max", null)
		if bmin is Array and bmax is Array and (bmin as Array).size() >= 3 and (bmax as Array).size() >= 3:
			var lo: Array = bmin as Array
			var hi: Array = bmax as Array
			var p0: Vector3 = Vector3(float(lo[0]), float(lo[1]), float(lo[2]))
			var p1: Vector3 = Vector3(float(hi[0]), float(hi[1]), float(hi[2]))
			return AABB(p0, (p1 - p0).max(Vector3(0.05, 0.02, 0.05)))
	var sz: Vector3 = _get_entry_size_m(entry_id)
	return AABB(Vector3(-sz.x * 0.5, 0.0, -sz.z * 0.5), sz)


func _is_entry_small(entry_id: String, cutoff_m: float) -> bool:
	var sz: Vector3 = _get_entry_size_m(entry_id)
	return maxf(sz.x, maxf(sz.y, sz.z)) < cutoff_m


func _build_placement_xform(pos: Vector3, yaw_rad: float, scale_f: float) -> Transform3D:
	var s: float = scale_f if absf(scale_f) > 1e-5 else 1.0
	return Transform3D(Basis(Vector3.UP, yaw_rad).scaled(Vector3(s, s, s)), pos)


func _transform_aabb(xf: Transform3D, local_aabb: AABB) -> AABB:
	var b: AABB = local_aabb
	if b.size.length_squared() < 1e-6:
		return AABB(xf.origin - Vector3(0.25, 0.0, 0.25), Vector3(0.5, 0.5, 0.5))
	var out: AABB = AABB(xf * b.position, Vector3.ZERO)
	for i: int in range(8):
		out = out.expand(xf * b.get_endpoint(i))
	return out


func _distance_to_aabb(p: Vector3, aabb: AABB) -> float:
	var lo: Vector3 = aabb.position
	var hi: Vector3 = aabb.position + aabb.size
	var closest: Vector3 = Vector3(
		clampf(p.x, lo.x, hi.x),
		clampf(p.y, lo.y, hi.y),
		clampf(p.z, lo.z, hi.z)
	)
	return p.distance_to(closest)


func _distance_to_building_obb(viewer_pos: Vector3, rec: Dictionary) -> float:
	var center: Vector3 = rec.get("center", Vector3.ZERO) as Vector3
	var he: Vector3 = rec.get("half_extents", Vector3.ZERO) as Vector3
	if he.length_squared() < 1e-5:
		return viewer_pos.distance_to(center)
	var yaw_rad: float = float(rec.get("yaw_rad", 0.0))
	var local_d: Vector3 = Basis(Vector3.UP, -yaw_rad) * (viewer_pos - center)
	var clamped: Vector3 = Vector3(
		clampf(local_d.x, -he.x, he.x),
		clampf(local_d.y, -he.y, he.y),
		clampf(local_d.z, -he.z, he.z)
	)
	return local_d.distance_to(clamped)


func _doorway_portal_in_sightline(
	viewer_pos: Vector3,
	camera: Camera3D,
	rec: Dictionary,
	max_dist_m: float
) -> bool:
	if camera == null or not is_instance_valid(camera):
		return false
	var portals: Array = rec.get("doorway_portals", []) as Array
	if portals.is_empty():
		return false
	for p_raw: Variant in portals:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var ppos: Vector3 = _parse_vec3_default(pd.get("pos", null), Vector3.ZERO)
		if viewer_pos.distance_to(ppos) > max_dist_m:
			continue
		if camera.is_position_in_frustum(ppos):
			return true
	return false


func _apply_visibility_range_recursive(node: Node, end_m: float, margin_m: float) -> void:
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		gi.visibility_range_end = end_m
		gi.visibility_range_end_margin = margin_m
	for child: Node in node.get_children():
		_apply_visibility_range_recursive(child, end_m, margin_m)


func _apply_cast_shadow_recursive(
	node: Node,
	setting: GeometryInstance3D.ShadowCastingSetting
) -> void:
	if node is GeometryInstance3D:
		(node as GeometryInstance3D).cast_shadow = setting
	for child: Node in node.get_children():
		_apply_cast_shadow_recursive(child, setting)


func _parse_vec3_default(raw: Variant, fallback: Vector3) -> Vector3:
	if raw is Vector3:
		return raw as Vector3
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Vector3(float(a[0]), float(a[1]), float(a[2]))
	return fallback


func _parse_vec3_or_xz(raw_v3: Variant, raw_xz: Variant, elev_y: float) -> Vector3:
	if raw_v3 is Vector3:
		return raw_v3 as Vector3
	if raw_v3 is Array and (raw_v3 as Array).size() >= 3:
		var a3: Array = raw_v3 as Array
		return Vector3(float(a3[0]), float(a3[1]), float(a3[2]))
	if raw_xz is Vector2:
		var v2: Vector2 = raw_xz as Vector2
		return Vector3(v2.x, elev_y, v2.y)
	if raw_xz is Array and (raw_xz as Array).size() >= 2:
		var a2: Array = raw_xz as Array
		return Vector3(float(a2[0]), elev_y, float(a2[1]))
	return Vector3(0.0, elev_y, 0.0)


func _sanitize_request_ints(val: Variant) -> Variant:
	if val is Dictionary:
		var src: Dictionary = val as Dictionary
		var out_d: Dictionary = {}
		for k_raw: Variant in src.keys():
			var ks: String = str(k_raw)
			var v: Variant = src[k_raw]
			if RUST_INT_KEYS.has(ks) and (typeof(v) == TYPE_FLOAT or typeof(v) == TYPE_INT):
				out_d[k_raw] = int(round(float(v)))
			else:
				out_d[k_raw] = _sanitize_request_ints(v)
		return out_d
	if val is Array:
		var src_a: Array = val as Array
		var out_a: Array = []
		out_a.resize(src_a.size())
		for i: int in range(src_a.size()):
			out_a[i] = _sanitize_request_ints(src_a[i])
		return out_a
	return val


func _sanitize_name(raw: String) -> String:
	var out: String = ""
	for i: int in range(raw.length()):
		var ch: String = raw.substr(i, 1)
		if (ch >= "a" and ch <= "z") or (ch >= "A" and ch <= "Z") or (ch >= "0" and ch <= "9") or ch == "_":
			out += ch
		else:
			out += "_"
	return out if not out.is_empty() else "prop"
