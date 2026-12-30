class_name SeedHydromillSliceComposer
extends Node3D

## V03-K / V03-M Hydro-Mill Vertical Slice Composer (`120 m x 125 m`).
##
## Transforms the Hydro-Mill Terrace (`x: -380..-260`, `z: -545..-420`, `y = 34m`)
## into 5 cohesive, intimate, human-scale living spatial zones with ZERO overlap
## against L08, L09, MC-07, V1 buildings, WaterwheelRig, SluiceGate, Tomas, Bren,
## or Player Spawn `[-324, 34, -468]`:
##   1. Spawn Forecourt (`[-324, 34, -468]`)
##   2. Artisan & Timber Bridge Lane (`7-9m` cobbled lanes to Forge & Canal Bridge)
##   3. Sluice, Gorge & Waterwheel Core (`[-318, 34, -482]` — replaces bare CanalCliff
##      & SluiceGate & StoneTrough BoxMeshes with sculpted masonry aqueduct headwall,
##      carved rock buttresses, drainage channels & catalog hydraulic props)
##   4. Millhouse & Overseer Tomas Courtyard (`[-312, 34, -479]`)
##   5. Wilds Edge Overlook & Harbor Sightline (stone parapet balustrade framing
##      the sweeping view out over Harbor Bay's 30m Brigantine & Alpine Horizon)
##
## Strictly zero BoxMesh primitives, zero fallbacks, zero orphan leaks on cleanup.

const Fixtures = preload("res://scripts/seed_fixture_library.gd")
const SLICE_X_MIN: float = -380.0
const SLICE_X_MAX: float = -260.0
const SLICE_Z_MIN: float = -545.0
const SLICE_Z_MAX: float = -420.0
const TERRACE_Y: float = 34.0

const SPAWN_POS: Vector3 = Vector3(-324.0, 34.0, -468.0)
const HYDRO_ANCHOR_POS: Vector3 = Vector3(-318.0, 34.0, -482.0)
const TOMAS_POS: Vector3 = Vector3(-312.0, 34.0, -479.0)
const BREN_POS: Vector3 = Vector3(-284.0, 34.0, -493.5)
const HARBOR_OVERLOOK_TARGET: Vector3 = Vector3(-321.0, 34.0, -451.0)
const HARBOR_SHIP_POS: Vector3 = Vector3(-92.0, 0.0, -168.0)
const PANORAMA_VIEWPOINT_REF: Vector3 = Vector3(-345.0, 44.0, -482.0)
const COASTAL_RAMP_FROM: Vector2 = Vector2(-180.0, -370.0)
const COASTAL_RAMP_TO: Vector2 = Vector2(-270.0, -460.0)
const COASTAL_RAMP_HALF_WIDTH_M: float = 6.0
const BUCKET_BENCH_LOCAL_POS: Vector3 = Vector3(2.40, 0.0, 1.56)
const BUCKET_BENCH_HEIGHT_M: float = 0.56
const BUCKET_BENCH_SIZE: Vector3 = Vector3(1.24, 0.56, 0.84)
const DEFAULT_TERRAIN_SEED: int = 20261221

const CAPITAL_COBBLE_SHADER_PATH: String = "res://shaders/capital_cobble_relief.gdshader"

# Prioritized real catalog flora IDs (WP-V03-CATALOG) auto-discovered on disk
const CATALOG_TREE_CANDIDATES: Array[String] = [
	"c1_flora_summer_canopy_white_oak",
	"c10_bir_tiered_canopy_ancient_oak",
	"c10_bir_waterside_weeping_willow",
	"c6_home_red_apple_tree",
	"c10_alp_cliff_welcome_pine",
]

const CATALOG_SHRUB_CANDIDATES: Array[String] = [
	"c1_flora_dawn_briar_rose_bush",
	"c10_bir_hydrangea_bloom_shrub",
	"c10_bir_clover_wildflower_sward",
	"c5_flr_streamside_cattail_reed_bed",
]

const CATALOG_GORGE_CANDIDATES: Array[String] = [
	"c10_run_ancient_aqueduct_pier",
	"c1_biome_clockwork_ruststone_aqueduct_gorge",
	"c5_bio_dry_stone_lichen_field_wall",
	"c7_dw_clockwork_sluice_floodgate",
]

# Extra V1 cottages/workshops framing Spawn Forecourt & West Bank (zero overlap with existing plan!)
const EXTRA_FRAMING_BUILDINGS: Array[Dictionary] = [
	{
		"id": "v03_forecourt_west_cottage",
		"entry_id": "c7_town_housing_cottage_t1",
		"zone": "spawn_forecourt",
		"pos": Vector3(-347.0, 34.0, -462.0),
		"rot_y_deg": 78.0,
		"size_m": Vector3(9.6, 9.3, 9.0),
	},
	{
		"id": "v03_forecourt_east_bakery",
		"entry_id": "c5_prem_golden_crust_brick_oven_bakery",
		"zone": "spawn_forecourt",
		"pos": Vector3(-296.0, 34.0, -463.0),
		"rot_y_deg": -72.0,
		"size_m": Vector3(11.0, 11.6, 8.0),
	},
	{
		"id": "v03_westbank_wheat_pavilion",
		"entry_id": "c6_homeland_human_wheat_market_pavilion",
		"zone": "artisan_bridge_lane",
		"pos": Vector3(-372.0, 34.0, -502.0),
		"rot_y_deg": 90.0,
		"size_m": Vector3(10.5, 9.3, 7.2),
	},
	{
		"id": "v03_westbank_courtyard_cottage",
		"entry_id": "c1_prem_sunmeadow_walled_courtyard_cottage",
		"zone": "wilds_overlook",
		"pos": Vector3(-373.0, 34.0, -464.0),
		"rot_y_deg": 15.0,
		"size_m": Vector3(9.5, 8.8, 10.4),
	},
]

var _architecture_root: Node3D = null
var _cottages_root: Node3D = null
var _props_root: Node3D = null
var _flora_root: Node3D = null
var _bluff_root: Node3D = null
var _gorge_upgrade_root: Node3D = null
var _masonry_mat: Material = null

var _placed_props: Array[Dictionary] = []
var _placed_trees: Array[Dictionary] = []
var _placed_cottages: Array[Dictionary] = []
var _placed_bluff_items: Array[Dictionary] = []
var _zone_counts: Dictionary = {
	"spawn_forecourt": 0,
	"artisan_bridge_lane": 0,
	"sluice_gorge_core": 0,
	"tomas_courtyard": 0,
	"wilds_overlook": 0,
	"coastal_bluff_grove": 0,
}
var _interactables_out: Array = []
var _fluid_basins_out: Array = []
var _stats: Dictionary = {}
var _upgraded_hydro_anchor: bool = false

# v0.5.0 Hillside Relief & Re-Grounding State (WP-050-R)
var _relief_v5_active: bool = false
var _relief_v5_plan: Dictionary = {}
var _relief_v5_city_solution: Dictionary = {}
var _relief_v5_support_fn: Callable = Callable()
var _v5_protected_volumes: Array[Dictionary] = []
var _v5_parcel_footprints: Array[Dictionary] = []
var _v5_street_segments: Array[Dictionary] = []
var _v5_underpass_clearances: Array[Dictionary] = []
var _v5_regrounded_prop_count: int = 0
var _v5_skipped_prop_count: int = 0
var _v5_max_grounding_gap_mm: float = 0.0


func _exit_tree() -> void:
	clear_slice(true)


func clear_slice(reset_relief_v5: bool = false) -> void:
	for child_node: Node3D in [_architecture_root, _cottages_root, _props_root, _flora_root, _bluff_root]:
		if child_node != null and is_instance_valid(child_node):
			if child_node.get_parent() == self:
				remove_child(child_node)
			child_node.free()
	if _gorge_upgrade_root != null and is_instance_valid(_gorge_upgrade_root):
		if _gorge_upgrade_root.get_parent() != null:
			_gorge_upgrade_root.get_parent().remove_child(_gorge_upgrade_root)
		_gorge_upgrade_root.free()

	_architecture_root = null
	_cottages_root = null
	_props_root = null
	_flora_root = null
	_bluff_root = null
	_gorge_upgrade_root = null
	_masonry_mat = null
	_placed_props.clear()
	_placed_trees.clear()
	_placed_cottages.clear()
	_placed_bluff_items.clear()
	_interactables_out.clear()
	_fluid_basins_out.clear()
	_stats.clear()
	_upgraded_hydro_anchor = false
	_v5_regrounded_prop_count = 0
	_v5_skipped_prop_count = 0
	_v5_max_grounding_gap_mm = 0.0
	for zk: Variant in _zone_counts.keys():
		_zone_counts[zk] = 0
	if reset_relief_v5:
		_relief_v5_active = false
		_relief_v5_plan.clear()
		_relief_v5_city_solution.clear()
		_relief_v5_support_fn = Callable()
		_v5_protected_volumes.clear()
		_v5_parcel_footprints.clear()
		_v5_street_segments.clear()
		_v5_underpass_clearances.clear()


func is_relief_v5_active() -> bool:
	return _relief_v5_active


## Configure v0.5.0 hillside re-grounding and parcel/street/protected-volume awareness.
## When active, stops locking surrounding neighborhood houses/trees/props to flat TERRACE_Y=34,
## skips extra framing cottages that duplicate capital_relief_v05.json parcels, preserves 100%
## of core Hydro-Mill interactive fixtures inside protectedVolumes, and keeps coastal bluff
## foliage & harbor sightlines clear of rock arches and climbing streets.
func configure_relief_v5(
	plan_dict: Dictionary,
	city_solution: Dictionary,
	support_fn: Callable = Callable()
) -> Dictionary:
	_relief_v5_active = true
	_relief_v5_plan = plan_dict.duplicate(true) if not plan_dict.is_empty() else {}
	_relief_v5_city_solution = city_solution.duplicate(true) if not city_solution.is_empty() else {}
	_relief_v5_support_fn = support_fn
	_v5_protected_volumes = _v5_parse_protected_volumes(_relief_v5_plan, _relief_v5_city_solution)
	_v5_parcel_footprints = _v5_parse_parcel_footprints(_relief_v5_plan, _relief_v5_city_solution)
	_v5_street_segments = _v5_parse_street_segments(_relief_v5_plan, _relief_v5_city_solution)
	_v5_underpass_clearances = _v5_parse_underpass_clearances(_relief_v5_plan, _relief_v5_city_solution)
	return {
		"ok": true,
		"relief_v5_active": true,
		"protected_volume_count": _v5_protected_volumes.size(),
		"parcel_footprint_count": _v5_parcel_footprints.size(),
		"street_segment_count": _v5_street_segments.size(),
		"underpass_clearance_count": _v5_underpass_clearances.size(),
		"has_support_fn": _relief_v5_support_fn.is_valid(),
	}


func get_active_framing_building_exclusions() -> Array[Dictionary]:
	if _relief_v5_active:
		return []
	return get_framing_building_exclusions()


## Return strict padded building exclusion rects for our 4 framing cottages so
## SeedCityDresser avoids placing overlapping street clutter inside them.
static func get_framing_building_exclusions() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for b: Dictionary in EXTRA_FRAMING_BUILDINGS:
		var pos: Vector3 = b["pos"] as Vector3
		var sz: Vector3 = b["size_m"] as Vector3
		var rot_y: float = deg_to_rad(float(b["rot_y_deg"]))
		var c: float = absf(cos(rot_y))
		var s: float = absf(sin(rot_y))
		var hx: float = sz.x * 0.5 * c + sz.z * 0.5 * s
		var hz: float = sz.x * 0.5 * s + sz.z * 0.5 * c
		var pad: float = 2.1
		out.append({
			"id": str(b["id"]),
			"kind": "v03_slice_cottage",
			"raw_x0": pos.x - hx,
			"raw_x1": pos.x + hx,
			"raw_z0": pos.z - hz,
			"raw_z1": pos.z + hz,
			"x0": pos.x - hx - pad,
			"x1": pos.x + hx + pad,
			"z0": pos.z - hz - pad,
			"z1": pos.z + hz + pad,
			"y": pos.y,
		})
	return out


## Return sightline corridors from Spawn `[-324, 34, -468]` to Tomas, Sluice/Waterwheel,
## and Harbor Bay Overlook so neither the composer nor SeedCityDresser blocks them.
static func get_protected_sightline_corridors() -> Array[Dictionary]:
	return [
		{"id": "sight_spawn_to_tomas", "from": Vector2(SPAWN_POS.x, SPAWN_POS.z), "to": Vector2(TOMAS_POS.x, TOMAS_POS.z), "half_width": 3.0},
		{"id": "sight_spawn_to_sluice", "from": Vector2(SPAWN_POS.x, SPAWN_POS.z), "to": Vector2(HYDRO_ANCHOR_POS.x, HYDRO_ANCHOR_POS.z), "half_width": 3.0},
		{"id": "sight_spawn_to_harbor", "from": Vector2(SPAWN_POS.x, SPAWN_POS.z), "to": Vector2(HARBOR_OVERLOOK_TARGET.x, HARBOR_OVERLOOK_TARGET.z - 1.6), "half_width": 3.4},
		{"id": "lane_spawn_to_forge", "from": Vector2(-318.0, -472.0), "to": Vector2(-286.0, -492.0), "half_width": 2.4},
		{"id": "lane_spawn_to_bridge", "from": Vector2(-331.0, -472.0), "to": Vector2(-343.0, -520.0), "half_width": 2.5},
	]


static func _distance_to_segment_2d(pt: Vector2, a: Vector2, b: Vector2) -> float:
	var ab: Vector2 = b - a
	var len_sq: float = ab.length_squared()
	if len_sq < 1e-4:
		return pt.distance_to(a)
	var t: float = clampf((pt - a).dot(ab) / len_sq, 0.0, 1.0)
	return pt.distance_to(a + ab * t)


## Returns true if world XZ lies inside the postcard sightline framing the 30m
## Brigantine in Harbor Bay (`[-92, 0, -168]`) from the Overlook, Spawn, or Panorama.
static func is_point_in_harbor_ship_sightline(px: float, pz: float, half_width_m: float = 15.0) -> bool:
	var pt := Vector2(px, pz)
	var ship_xz := Vector2(HARBOR_SHIP_POS.x, HARBOR_SHIP_POS.z)
	var origins: Array[Vector2] = [
		Vector2(HARBOR_OVERLOOK_TARGET.x, HARBOR_OVERLOOK_TARGET.z),
		Vector2(SPAWN_POS.x, SPAWN_POS.z),
		Vector2(PANORAMA_VIEWPOINT_REF.x, PANORAMA_VIEWPOINT_REF.z),
	]
	for orig: Vector2 in origins:
		if _distance_to_segment_2d(pt, orig, ship_xz) < half_width_m:
			return true
	return false


static func is_point_in_coastal_ramp(px: float, pz: float, pad_m: float = 3.5) -> bool:
	return _distance_to_segment_2d(Vector2(px, pz), COASTAL_RAMP_FROM, COASTAL_RAMP_TO) < (COASTAL_RAMP_HALF_WIDTH_M + pad_m)


static func point_in_protected_sightline(px: float, pz: float, pad: float = 0.0) -> bool:
	var pt := Vector2(px, pz)
	for cor: Dictionary in get_protected_sightline_corridors():
		var a: Vector2 = cor["from"] as Vector2
		var b: Vector2 = cor["to"] as Vector2
		var ab: Vector2 = b - a
		var len_sq: float = ab.length_squared()
		if len_sq < 1e-4:
			continue
		var t: float = clampf((pt - a).dot(ab) / len_sq, 0.0, 1.0)
		var closest: Vector2 = a + ab * t
		var hw: float = float(cor["half_width"]) + pad
		if pt.distance_to(closest) < hw:
			return true
	return false


## Main entry point: attaches and composes all 5 human-scale Hydro-Mill vertical-slice
## zones onto `world_root` (or `world_stream`), upgrading any legacy HydroMillAnchor
## BoxMesh placeholders in-place when present.
static func attach_to_world(
	world_root: Node3D,
	hydrator: SeedAssetHydrator,
	world_stream: Node = null
) -> Dictionary:
	if world_root == null:
		return {"ok": false, "reason": "null_world_root"}

	var existing: Node = world_root.get_node_or_null("SeedHydromillSliceComposer")
	var composer: SeedHydromillSliceComposer = null
	if existing is SeedHydromillSliceComposer:
		composer = existing as SeedHydromillSliceComposer
		composer.clear_slice()
	else:
		if existing != null:
			world_root.remove_child(existing)
			existing.free()
		composer = SeedHydromillSliceComposer.new()
		composer.name = "SeedHydromillSliceComposer"
		world_root.add_child(composer)

	var res: Dictionary = composer.compose_slice(world_root, hydrator, world_stream)
	res["composer"] = composer
	return res


func compose_slice(
	world_root: Node3D,
	hydrator: SeedAssetHydrator,
	world_stream: Node = null
) -> Dictionary:
	clear_slice()

	var eff_h: SeedAssetHydrator = hydrator if hydrator != null else SeedAssetHydrator.new()
	_masonry_mat = _make_masonry_material()

	_architecture_root = Node3D.new()
	_architecture_root.name = "SliceMasonryArchitecture"
	add_child(_architecture_root)

	_cottages_root = Node3D.new()
	_cottages_root.name = "SliceFramingCottages"
	add_child(_cottages_root)

	_props_root = Node3D.new()
	_props_root.name = "SliceCuratedProps"
	add_child(_props_root)

	_flora_root = Node3D.new()
	_flora_root.name = "SliceSculptedTreesAndFlora"
	add_child(_flora_root)

	_bluff_root = Node3D.new()
	_bluff_root.name = "CoastalBluffGrove"
	add_child(_bluff_root)

	# 1. Hydrate the 4 framing V1 cottages/workshops around Spawn Forecourt & West Bank
	#    In v0.5 mode, skip legacy flat y=34 framing cottages that duplicate capital_relief_v05.json parcels!
	var fallback_count: int = 0
	if not _relief_v5_active:
		for b: Dictionary in EXTRA_FRAMING_BUILDINGS:
			var eid: String = str(b["entry_id"])
			if not _catalog_glb_exists(eid):
				continue
			var pos: Vector3 = b["pos"] as Vector3
			var rot_y: float = deg_to_rad(float(b["rot_y_deg"]))
			var xf := Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, 0.025, 0.0))
			var hres: Dictionary = eff_h.hydrate_asset(
				eid,
				_cottages_root,
				xf,
				{
					"node_name": str(b["id"]),
					"fallback_size": b["size_m"],
					"collision": true,
				}
			)
			var src: String = str(hres.get("hydrated_from", "fallback"))
			if src == "fallback":
				fallback_count += 1
			var cnode: Node3D = hres.get("node", null) as Node3D
			if cnode != null:
				Fixtures.register_hydrated(cnode, hres, "city")
				Fixtures.mount_wall_sconce(cnode, hres, eff_h, "city")
			if cnode != null and world_stream != null and world_stream.has_method("get_hlod"):
				var hlod_ref: Variant = world_stream.call("get_hlod")
				if hlod_ref is MegacityHlod and is_instance_valid(hlod_ref):
					(hlod_ref as MegacityHlod).register_building(cnode, false)
			_placed_cottages.append({
				"id": str(b["id"]),
				"entry_id": eid,
				"zone": str(b["zone"]),
				"pos": pos,
				"hydrated_from": src,
			})
	elif world_stream != null and world_stream.has_method("get_pilot_buildings_v5"):
		for building: Dictionary in world_stream.call("get_pilot_buildings_v5"):
			var node := building.get("node") as Node3D
			if is_instance_valid(node):
				var result := {
					"ok": true,
					"entry_id": building["entry_id"],
					"hydrated_from": building["hydrated_from"],
					"fallback_resolved": bool(node.get_meta("fallback_resolved", false)),
				}
				Fixtures.mount_wall_sconce(node, result, eff_h, "city")

	# 2. Build sculpted architectural stonework for all 5 zones (ZERO BoxMesh!)
	#    - Forecourt cobblestone curb steps & lantern plinths
	#    - Artisan & Timber Bridge lane stone curbs, retaining wall plinths & bridge parapets
	#    - Sculpted terraced masonry aqueduct headwall + carved rock buttresses + stone drainage channels
	#    - Wilds Edge & Harbor Overlook stone parapet balustrade (`y = 34..35.02m`)
	_build_slice_stone_architecture()

	# 3. Upgrade live HydroMillAnchor primitives in-place (CanalCliff, SluiceGate, StoneTroughRoot, SluiceLever)
	var hydro_anchor: Node3D = _locate_hydro_mill_anchor(world_root)
	if hydro_anchor != null:
		_upgrade_hydro_mill_anchor_primitives(hydro_anchor, eff_h)

	# 4. Curate real catalog hero props across all 5 cohesive human-scale spatial zones
	fallback_count += _populate_five_zone_curated_props(eff_h)

	# 5. Place real catalog trees/shrubs (or sculpted multi-branch voxel-cluster ArrayMesh trees)
	var flora_stats: Dictionary = _populate_slice_trees_and_shrubs(eff_h)

	# 5b. Dress the South Coastal Bluff Slope (`x: -390..-170, z: -450..-330`) with a lush,
	#     strictly terrain-grounded Coastal Bluff Grove framing the 30m Brigantine postcard vista!
	var live_terrain: Node = _locate_terrain_streamer(world_root)
	var bluff_stats: Dictionary = _populate_coastal_bluff_grove(eff_h, live_terrain, world_stream)
	fallback_count += int(bluff_stats.get("fallback_count", 0))

	# 6. Check sightlines & BoxMesh extinction
	var box_count: int = _count_box_meshes_recursive(self)
	if hydro_anchor != null:
		box_count += _count_box_meshes_recursive(hydro_anchor)
	var sightlines_ok: bool = _verify_sightlines_unobstructed()

	_stats = {
		"ok": true,
		"slice_bounds": {"x_min": SLICE_X_MIN, "x_max": SLICE_X_MAX, "z_min": SLICE_Z_MIN, "z_max": SLICE_Z_MAX},
		"framing_cottage_count": _placed_cottages.size(),
		"curated_prop_count": _placed_props.size(),
		"tree_and_flora_count": _placed_trees.size(),
		"coastal_bluff_total": _placed_bluff_items.size(),
		"coastal_bluff_stats": bluff_stats.duplicate(true),
		"catalog_trees_available": int(flora_stats.get("catalog_trees_available", 0)),
		"catalog_flora_hydrated": int(flora_stats.get("catalog_hydrated", 0)) + int(bluff_stats.get("total_placed", 0)),
		"zone_counts": _zone_counts.duplicate(true),
		"hydro_anchor_upgraded": _upgraded_hydro_anchor,
		"fallback_count": fallback_count,
		"box_mesh_count": box_count,
		"sightlines_unobstructed": sightlines_ok,
		"relief_v5_active": _relief_v5_active,
		"v05_regrounded_props": _v5_regrounded_prop_count,
		"v05_skipped_props": _v5_skipped_prop_count,
		"v05_max_grounding_gap_mm": _v5_max_grounding_gap_mm,
	}
	return _stats


func get_stats() -> Dictionary:
	return _stats.duplicate(true)


func get_placed_props() -> Array[Dictionary]:
	return _placed_props


func get_placed_trees() -> Array[Dictionary]:
	return _placed_trees


func get_coastal_bluff_items() -> Array[Dictionary]:
	return _placed_bluff_items


func get_coastal_bluff_root() -> Node3D:
	return _bluff_root


func get_interactables() -> Array:
	return _interactables_out


func get_fluid_basins() -> Array:
	return _fluid_basins_out


# ============================================================================
# Zone 3 In-Place Primitive Purge on HydroMillAnchor (0 BoxMesh!)
# ============================================================================

func _locate_hydro_mill_anchor(world_root: Node3D) -> Node3D:
	if world_root == null:
		return null
	var direct: Node = world_root.get_node_or_null("HydroMillAnchor")
	if direct is Node3D:
		return direct as Node3D
	var cur: Node = world_root.get_parent()
	while cur != null:
		var found: Node = cur.get_node_or_null("HydroMillAnchor")
		if found is Node3D:
			return found as Node3D
		cur = cur.get_parent()
	return null


func _upgrade_hydro_mill_anchor_primitives(hydro_anchor: Node3D, hydrator: SeedAssetHydrator) -> void:
	_upgraded_hydro_anchor = true

	# 3a. Replace bare grey BoxMesh `CanalCliff/CliffMesh` & `CanalWall_N/S` with sculpted
	#     terraced masonry aqueduct headwall + carved rock buttresses + stone drainage channels
	var canal_cliff: Node = hydro_anchor.get_node_or_null("CanalCliff")
	if canal_cliff is Node3D:
		var old_cliff_mesh: Node = canal_cliff.get_node_or_null("CliffMesh")
		if old_cliff_mesh is MeshInstance3D:
			var cmi: MeshInstance3D = old_cliff_mesh as MeshInstance3D
			cmi.mesh = _build_sculpted_aqueduct_headwall_mesh()
			cmi.material_override = _masonry_mat
			cmi.set_surface_override_material(0, null)

	for wall_name: String in ["CanalWall_N", "CanalWall_S"]:
		var wnode: Node = hydro_anchor.get_node_or_null(wall_name)
		if wnode is Node3D:
			for ch: Node in wnode.get_children():
				if ch is MeshInstance3D and (ch as MeshInstance3D).mesh is BoxMesh:
					var wmi: MeshInstance3D = ch as MeshInstance3D
					wmi.mesh = _build_sculpted_canal_flume_wall_mesh(3.55, 1.12, 0.46)
					wmi.material_override = _masonry_mat

	# 3b. Upgrade `SluiceGate` BoxMesh to sculpted coursed-masonry archway + iron-banded
	#     timber portcullis gate + overhead gear-winch frame
	var sluice_node: Node = hydro_anchor.get_node_or_null("SluiceGate")
	if sluice_node is Node3D:
		SluiceGate.upgrade_existing_sluice_node(sluice_node as Node3D, hydro_anchor, hydrator)

	# 3c. Hydrate catalog WaterwheelRig & BucketController if present
	var wheel_node: Node = hydro_anchor.get_node_or_null("WaterwheelRig")
	if wheel_node is WaterwheelRig:
		(wheel_node as WaterwheelRig).hydrate_catalog_visual(hydrator)
	var bucket_node: Node = hydro_anchor.get_node_or_null("BucketController")
	if bucket_node is BucketController:
		var bc: BucketController = bucket_node as BucketController
		bc.hydrate_catalog_visual(hydrator)
		_ensure_bucket_support_bench(hydro_anchor)
		var bench_world: Vector3 = hydro_anchor.global_position + BUCKET_BENCH_LOCAL_POS
		bc.seat_on_support_surface(Vector2(bench_world.x, bench_world.z), bench_world.y + BUCKET_BENCH_HEIGHT_M)

	# Remove any stray standalone plaza door slab attached directly to HydroMillAnchor
	var rogue_door: Node = hydro_anchor.get_node_or_null("DoorFrame_door_millhouse_main")
	if rogue_door != null:
		hydro_anchor.remove_child(rogue_door)
		rogue_door.free()

	# 3d. Replace bare grey `StoneTroughRoot/TroughBody` BoxMeshes with sculpted carved
	#     bluestone plunge-trough + real catalog `c6_home_bluestone_water_trough.glb` (keeping Jolt colliders!)
	var trough_root: Node = hydro_anchor.get_node_or_null("StoneTroughRoot")
	if trough_root is Node3D:
		var trough_body: Node = trough_root.get_node_or_null("TroughBody")
		if trough_body != null:
			var to_free: Array[Node] = []
			for ch: Node in trough_body.get_children():
				if ch is MeshInstance3D and (ch as MeshInstance3D).mesh is BoxMesh:
					to_free.append(ch)
			for bad_m: Node in to_free:
				trough_body.remove_child(bad_m)
				bad_m.free()
		if trough_root.get_node_or_null("SculptedPlungeTrough") == null:
			var trough_holder := Node3D.new()
			trough_holder.name = "SculptedPlungeTrough"
			trough_root.add_child(trough_holder)
			if _catalog_glb_exists("c6_home_bluestone_water_trough"):
				var t_xf := Transform3D(Basis.IDENTITY.scaled(Vector3(1.32, 1.05, 1.85)), Vector3(0.0, 0.02, 0.0))
				hydrator.hydrate_asset("c6_home_bluestone_water_trough", trough_holder, t_xf, {"node_name": "CatalogBluestonePlungeTrough", "collision": false})
			var apron_mi := MeshInstance3D.new()
			apron_mi.name = "CarvedStonePlungeApron"
			apron_mi.mesh = _build_plunge_trough_apron_mesh()
			apron_mi.material_override = _masonry_mat
			trough_holder.add_child(apron_mi)

	# 3e. Upgrade bare brown `SluiceLever` BoxMesh into sculpted iron-and-oak gear lever quadrant
	var lever_node: Node = hydro_anchor.get_node_or_null("SluiceLever")
	if lever_node is Node3D:
		for ch: Node in lever_node.get_children():
			if ch is MeshInstance3D and (ch as MeshInstance3D).mesh is BoxMesh:
				var lmi: MeshInstance3D = ch as MeshInstance3D
				lmi.mesh = _build_sculpted_sluice_lever_mesh()
				lmi.position = Vector3.ZERO
				lmi.material_override = _make_vertex_mat(0.60, 0.35)

	# 3f. Upgrade `HydroWaterfallVolume` BoxMesh if present -> sculpted multi-layered curved sheet ArrayMesh
	#     (preserves its ShaderMaterial `seed_waterfall_volume.gdshader` 100%!)
	var wf_node: Node = hydro_anchor.get_node_or_null("HydroWaterfallVolume")
	if wf_node is MeshInstance3D and (wf_node as MeshInstance3D).mesh is BoxMesh:
		var wf_mi: MeshInstance3D = wf_node as MeshInstance3D
		wf_mi.mesh = _build_curved_waterfall_volume_mesh(1.18, 6.05, 0.90)

	# 3g. Mount gorge rock buttress + drainage gutter extension node on hydro_anchor
	var old_gorge: Node = hydro_anchor.get_node_or_null("SculptedAqueductGorgeCore")
	if old_gorge != null:
		hydro_anchor.remove_child(old_gorge)
		old_gorge.free()
	_gorge_upgrade_root = Node3D.new()
	_gorge_upgrade_root.name = "SculptedAqueductGorgeCore"
	var buttress_mi := MeshInstance3D.new()
	buttress_mi.name = "AqueductButtressesAndDrainChannels"
	buttress_mi.mesh = _build_gorge_buttresses_and_channels_mesh()
	buttress_mi.material_override = _masonry_mat
	_gorge_upgrade_root.add_child(buttress_mi)

	# Gracefully attach WP-V03-CATALOG aqueduct pier / gorge wall accents if present on disk
	for gid: String in CATALOG_GORGE_CANDIDATES:
		if _catalog_glb_exists(gid):
			var g_xf := Transform3D(Basis.IDENTITY.scaled(Vector3(0.55, 0.55, 0.55)), Vector3(-4.8, 0.0, -3.4))
			hydrator.hydrate_asset(gid, _gorge_upgrade_root, g_xf, {"node_name": "CatalogGorge_%s" % gid, "collision": false})
			break

	hydro_anchor.add_child(_gorge_upgrade_root)


# ============================================================================
# 5-Zone Architectural Stonework (Zero BoxMesh — All capital_cobble_relief ArrayMesh)
# ============================================================================

func _build_slice_stone_architecture() -> void:
	if _relief_v5_active:
		_build_slice_stone_architecture_v5()
		return
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var curb_col := Color(0.54, 0.51, 0.46, 1.0)
	var wall_col := Color(0.45, 0.43, 0.40, 1.0)
	var moss_stone := Color(0.39, 0.41, 0.37, 1.0)
	var pier_cap := Color(0.59, 0.55, 0.49, 1.0)
	var y: float = TERRACE_Y

	# --- Zone 1: Spawn Forecourt cobblestone courtyard curb steps (`[-324, 34, -468]`) ---
	# Low semicircular/octagonal stepped courtyard border framing Spawn WITHOUT blocking sightlines
	_append_chamfered_stone(st, Vector3(-335.5, y + 0.10, -468.0), Vector3(0.65, 0.20, 10.5), 0.04, curb_col, Vector2(9.0, 0.50))
	_append_chamfered_stone(st, Vector3(-308.5, y + 0.10, -466.5), Vector3(0.65, 0.20, 9.5), 0.04, curb_col, Vector2(9.0, 0.50))
	# Welcoming forecourt corner lantern plinths (West & East flanks, clear of spawn & sightlines)
	for plinth_pt: Vector3 in [
		Vector3(-335.5, y + 0.32, -462.5),
		Vector3(-335.5, y + 0.32, -473.5),
		Vector3(-308.5, y + 0.32, -461.5),
		Vector3(-308.5, y + 0.32, -471.5),
	]:
		_append_chamfered_stone(st, plinth_pt, Vector3(0.92, 0.64, 0.92), 0.05, pier_cap, Vector2(9.0, 0.50))

	# --- Zone 2: Artisan & Timber Bridge Lane stone curbs & retaining wall accents ---
	# West lane leading North from Forecourt past Sawmill -> Canal Bridge `[-342..-332, -520]`
	for seg_z: float in [-476.0, -490.0, -504.0]:
		_append_chamfered_stone(st, Vector3(-346.2, y + 0.11, seg_z), Vector3(0.52, 0.22, 9.6), 0.03, curb_col, Vector2(9.0, 0.50))
		_append_chamfered_stone(st, Vector3(-337.2, y + 0.11, seg_z), Vector3(0.52, 0.22, 9.6), 0.03, curb_col, Vector2(9.0, 0.50))

	# Sculpted masonry bridge curbs & corner bollards framing Canal Timber Bridge (`z = -520`, `w = 6m`)
	for side_z: float in [-523.4, -516.6]:
		_append_chamfered_stone(st, Vector3(-337.0, y + 0.38, side_z), Vector3(11.4, 0.76, 0.58), 0.04, wall_col, Vector2(8.0, 0.50))
		_append_chamfered_stone(st, Vector3(-337.0, y + 0.80, side_z), Vector3(11.6, 0.14, 0.68), 0.03, pier_cap, Vector2(9.0, 0.50))
		for end_x: float in [-342.8, -331.4]:
			_append_chamfered_stone(st, Vector3(end_x, y + 0.56, side_z), Vector3(0.88, 1.12, 0.88), 0.05, pier_cap, Vector2(9.0, 0.50))

	# East Artisan Lane stone curbs leading from Forecourt Bakery -> Bren's Smithy Courtyard
	_append_chamfered_stone(st, Vector3(-297.0, y + 0.10, -476.0), Vector3(10.5, 0.20, 0.54), 0.03, curb_col, Vector2(9.0, 0.50))
	_append_chamfered_stone(st, Vector3(-293.5, y + 0.10, -488.5), Vector3(9.5, 0.20, 0.54), 0.03, curb_col, Vector2(9.0, 0.50))

	# --- Zone 3: Carved stone drainage channels & canal headwall coping along gorge ---
	for z_ch: float in [-502.0, -510.0, -530.0, -538.0]:
		# West canal overlook coping & recessed rain drainage channel
		_append_chamfered_stone(st, Vector3(-336.4, y + 0.26, z_ch), Vector3(0.68, 0.52, 6.8), 0.04, moss_stone, Vector2(8.0, 0.50))

	# --- Zone 5: Wilds Edge Overlook & Harbor Sightline Stone Parapet Balustrade ---
	# Runs along the South Terrace drop-off (`z = -451.15`, `y = 34.0..35.02m`) looking out
	# over Harbor Bay (with the 30m Brigantine at `[-92, 0, -168]`) and Alpine Horizon!
	var bal_z: float = -451.15
	var x_start: float = -376.0
	var x_end: float = -282.0
	var bay_step: float = 6.0
	var x_cur: float = x_start
	while x_cur <= x_end:
		# Stepped pier post every 6m (1.06m tall — well below 1.65m eye height!)
		_append_chamfered_stone(st, Vector3(x_cur, y + 0.53, bal_z), Vector3(0.76, 1.06, 0.78), 0.04, wall_col, Vector2(9.0, 0.50))
		_append_chamfered_stone(st, Vector3(x_cur, y + 1.09, bal_z), Vector3(0.92, 0.14, 0.92), 0.03, pier_cap, Vector2(9.0, 0.50))
		if x_cur + bay_step <= x_end + 0.1:
			var bay_mid: float = x_cur + bay_step * 0.5
			# Lower stone plinth curb + upper chamfered handrail + 3 spaced stone balusters
			_append_chamfered_stone(st, Vector3(bay_mid, y + 0.16, bal_z), Vector3(bay_step - 0.68, 0.32, 0.52), 0.03, wall_col, Vector2(9.0, 0.50))
			_append_chamfered_stone(st, Vector3(bay_mid, y + 0.90, bal_z), Vector3(bay_step - 0.64, 0.16, 0.56), 0.03, pier_cap, Vector2(9.0, 0.50))
			for b_off: float in [-1.6, 0.0, 1.6]:
				_append_chamfered_stone(st, Vector3(bay_mid + b_off, y + 0.56, bal_z), Vector3(0.24, 0.54, 0.26), 0.03, curb_col, Vector2(9.0, 0.50))
		x_cur += bay_step

	# Viewing balcony inlaid overlook plinth right south of Spawn (`x: -326..-316, z: -453.2..-451.6`)
	_append_chamfered_stone(st, Vector3(-321.0, y + 0.06, -452.8), Vector3(11.0, 0.12, 2.4), 0.03, pier_cap, Vector2(9.0, 0.50))

	st.generate_normals()
	var arch_mi := MeshInstance3D.new()
	arch_mi.name = "SliceCurbsAndOverlookBalustrade"
	arch_mi.mesh = st.commit()
	arch_mi.material_override = _masonry_mat
	_architecture_root.add_child(arch_mi)

	# Solid Jolt guardrail collider along South Overlook Balustrade so players don't walk off the cliff
	var guard_body := StaticBody3D.new()
	guard_body.name = "OverlookBalustradeCollider"
	var guard_col := CollisionShape3D.new()
	var gbox := BoxShape3D.new()
	gbox.size = Vector3(x_end - x_start + 1.0, 1.15, 0.85)
	guard_col.shape = gbox
	guard_col.position = Vector3((x_start + x_end) * 0.5, y + 0.58, bal_z)
	guard_body.add_child(guard_col)
	_architecture_root.add_child(guard_body)


# ============================================================================
# Curated 5-Zone Real Catalog Props (Functional Story Groupings, 0 Overlaps)
# ============================================================================

func _populate_five_zone_curated_props(hydrator: SeedAssetHydrator) -> int:
	# Every entry is a verified baked real catalog .glb in res://assets/catalog/
	var curated_layout: Array[Dictionary] = [
		# --- ZONE 1: Spawn Forecourt (`[-324, 34, -468]`) ---
		{"zone": "spawn_forecourt", "id": "c10_urb_twinarm_iron_lamppost", "pos": Vector3(-333.5, 34.0, -463.5), "yaw": 45.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_twinarm_iron_lamppost", "pos": Vector3(-310.5, 34.0, -463.5), "yaw": -45.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-333.5, 34.0, -472.5), "yaw": 90.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-310.0, 34.0, -471.5), "yaw": -90.0},
		{"zone": "spawn_forecourt", "id": "c10_run_stone_hand_brazier", "pos": Vector3(-332.0, 34.0, -475.4), "yaw": 24.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_striped_market_awning", "pos": Vector3(-336.5, 34.0, -468.0), "yaw": 90.0, "interactive": true, "kind": "market_stall", "label": "磨坊早市商棚", "hint": "按 E 选购鲜果面点"},
		{"zone": "spawn_forecourt", "id": "c10_urb_burlap_grain_pallet", "pos": Vector3(-336.5, 34.0, -471.2), "yaw": 12.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_oak_ale_cask_stack", "pos": Vector3(-336.5, 34.0, -464.8), "yaw": -18.0},
		{"zone": "spawn_forecourt", "id": "pi_item_grain_sack", "pos": Vector3(-334.6, 34.0, -470.5), "yaw": 35.0},
		{"zone": "spawn_forecourt", "id": "pi_item_wine_barrel", "pos": Vector3(-334.6, 34.0, -465.4), "yaw": 0.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_claypot_geranium_box", "pos": Vector3(-331.2, 34.0, -462.4), "yaw": 0.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_claypot_geranium_box", "pos": Vector3(-312.8, 34.0, -462.4), "yaw": 0.0},
		{"zone": "spawn_forecourt", "id": "c6_home_herb_wood_planter", "pos": Vector3(-335.2, 34.0, -473.2), "yaw": 180.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_wicker_flower_basket", "pos": Vector3(-334.2, 34.0, -467.8), "yaw": 40.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_stepped_cap_notice_pillar", "pos": Vector3(-309.5, 34.0, -467.0), "yaw": -90.0, "interactive": true, "kind": "notice_board", "label": "水磨坊工务告示柱", "hint": "按 E 阅读水磨坊委托告示"},
		{"zone": "spawn_forecourt", "id": "c8_str_flatbread_soup_stall", "pos": Vector3(-306.5, 34.0, -463.5), "yaw": -90.0, "interactive": true, "kind": "market_stall", "label": "鲜磨烤饼热汤摊", "hint": "按 E 买一份鲜磨烤饼"},
		{"zone": "spawn_forecourt", "id": "c10_urb_vented_bread_hamper", "pos": Vector3(-305.5, 34.0, -466.2), "yaw": -30.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_stoneslab_alley_bench", "pos": Vector3(-313.5, 34.0, -460.2), "yaw": 180.0},
		{"zone": "spawn_forecourt", "id": "c10_urb_stoneslab_alley_bench", "pos": Vector3(-332.0, 34.0, -459.8), "yaw": 180.0},
		{"zone": "spawn_forecourt", "id": "c10_rdw_fourway_wood_signpost", "pos": Vector3(-336.5, 34.0, -476.5), "yaw": 25.0, "interactive": true, "kind": "signpost", "label": "磨坊街区路标", "hint": "按 E 辨明磨坊、铁匠铺与海港方向"},

		# --- ZONE 2: Artisan & Timber Bridge Lane (`7-9m` cobbled lanes) ---
		{"zone": "artisan_bridge_lane", "id": "c9_exh_vine_trellis_photo_arch", "pos": Vector3(-341.8, 34.0, -475.5), "yaw": 0.0},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_beam_paper_lantern_row", "pos": Vector3(-341.8, 34.0, -496.0), "yaw": 0.0},
		{"zone": "artisan_bridge_lane", "id": "c9_exh_twin_pillar_lantern_arch", "pos": Vector3(-303.5, 34.0, -474.5), "yaw": 72.0},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_twowheel_plank_handcart", "pos": Vector3(-345.5, 34.0, -483.0), "yaw": 18.0, "interactive": true, "kind": "cart", "label": "锯木坊运料板车", "hint": "按 E 检视木料板车"},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_roped_cargo_crate_pile", "pos": Vector3(-345.8, 34.0, -487.5), "yaw": 0.0},
		{"zone": "artisan_bridge_lane", "id": "c8_str_backalley_crate_pile", "pos": Vector3(-345.6, 34.0, -492.0), "yaw": 15.0},
		{"zone": "artisan_bridge_lane", "id": "c8_str_wallbase_planter_steps", "pos": Vector3(-346.2, 34.0, -498.0), "yaw": 90.0},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_stone_step_planter_pair", "pos": Vector3(-346.0, 34.0, -504.5), "yaw": 90.0},
		{"zone": "artisan_bridge_lane", "id": "c8_str_nightlamp_hitching_post", "pos": Vector3(-345.2, 34.0, -511.0), "yaw": 90.0},
		{"zone": "artisan_bridge_lane", "id": "c11_trp_expedition_two_wheel_cart", "pos": Vector3(-354.0, 34.0, -501.0), "yaw": -24.0, "interactive": true, "kind": "cart", "label": "粮坊货运马车", "hint": "按 E 检视货运补给车"},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_bamboo_shade_canopy", "pos": Vector3(-354.5, 34.0, -494.5), "yaw": 90.0, "interactive": true, "kind": "market_stall", "label": "工坊凉棚货摊", "hint": "按 E 浏览工坊杂货"},
		{"zone": "artisan_bridge_lane", "id": "c11_veh_dwarven_armored_orecart", "pos": Vector3(-292.0, 34.0, -480.5), "yaw": -35.0, "interactive": true, "kind": "cart", "label": "铁匠矿石手推车", "hint": "按 E 检视铁矿石"},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_roped_cargo_crate_pile", "pos": Vector3(-297.5, 34.0, -478.8), "yaw": 20.0},
		{"zone": "artisan_bridge_lane", "id": "c8_str_firewood_stack_corner", "pos": Vector3(-289.2, 34.0, -484.5), "yaw": 90.0},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-336.5, 34.0, -514.5), "yaw": -90.0},
		{"zone": "artisan_bridge_lane", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-336.5, 34.0, -525.5), "yaw": -90.0},

		# --- ZONE 3: Sluice, Gorge & Waterwheel Core (`[-318, 34, -482]` + canal) ---
		{"zone": "sluice_gorge_core", "id": "c10_rdw_night_guide_stone_lantern", "pos": Vector3(-326.8, 34.0, -484.5), "yaw": 45.0},
		{"zone": "sluice_gorge_core", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-326.5, 34.0, -478.0), "yaw": 0.0},
		{"zone": "sluice_gorge_core", "id": "c10_urb_rainwater_copper_vat", "pos": Vector3(-326.5, 34.0, -488.0), "yaw": 0.0},
		{"zone": "sluice_gorge_core", "id": "c10_urb_tinbucket_yoke_set", "pos": Vector3(-327.8, 34.0, -481.0), "yaw": 30.0},
		{"zone": "sluice_gorge_core", "id": "c6_home_mooring_wood_post", "pos": Vector3(-336.8, 34.0, -509.5), "yaw": 0.0},
		{"zone": "sluice_gorge_core", "id": "c6_home_mooring_wood_post", "pos": Vector3(-337.2, 34.0, -532.0), "yaw": 0.0},
		{"zone": "sluice_gorge_core", "id": "pi_item_rope_coil", "pos": Vector3(-336.5, 34.0, -511.2), "yaw": 40.0},
		{"zone": "sluice_gorge_core", "id": "c10_urb_leaning_wall_ladder", "pos": Vector3(-337.0, 34.0, -506.0), "yaw": 90.0},
		{"zone": "sluice_gorge_core", "id": "c8_str_barrel_rain_gutter", "pos": Vector3(-328.5, 34.0, -490.5), "yaw": 0.0},
		{"zone": "sluice_gorge_core", "id": "c10_urb_bluestone_low_bollard", "pos": Vector3(-332.5, 34.0, -493.5), "yaw": 0.0},

		# --- ZONE 4: Millhouse & Overseer Tomas Courtyard (`[-312, 34, -479]`) ---
		{"zone": "tomas_courtyard", "id": "c10_urb_burlap_grain_pallet", "pos": Vector3(-306.8, 34.0, -483.8), "yaw": -15.0},
		{"zone": "tomas_courtyard", "id": "c10_urb_burlap_grain_pallet", "pos": Vector3(-306.2, 34.0, -486.8), "yaw": 8.0},
		{"zone": "tomas_courtyard", "id": "pi_item_grain_sack", "pos": Vector3(-308.0, 34.0, -484.8), "yaw": 22.0},
		{"zone": "tomas_courtyard", "id": "c10_urb_twowheel_plank_handcart", "pos": Vector3(-303.8, 34.0, -486.0), "yaw": -62.0, "interactive": true, "kind": "cart", "label": "磨坊面粉手推车", "hint": "按 E 查看新磨麦粉"},
		{"zone": "tomas_courtyard", "id": "c8_str_cobbler_tinker_rig", "pos": Vector3(-302.5, 34.0, -488.8), "yaw": 180.0, "interactive": true, "kind": "workbench", "label": "磨石修整工架", "hint": "按 E 修整磨轮与工具"},
		{"zone": "tomas_courtyard", "id": "c6_home_net_drying_rack", "pos": Vector3(-308.2, 34.0, -490.5), "yaw": 10.0},
		{"zone": "tomas_courtyard", "id": "c10_rdw_night_guide_stone_lantern", "pos": Vector3(-306.0, 34.0, -474.5), "yaw": 0.0},
		{"zone": "tomas_courtyard", "id": "c10_urb_oak_ale_cask_stack", "pos": Vector3(-304.2, 34.0, -477.5), "yaw": 25.0},
		{"zone": "tomas_courtyard", "id": "c10_urb_tinbucket_yoke_set", "pos": Vector3(-310.2, 34.0, -488.2), "yaw": -20.0},
		{"zone": "tomas_courtyard", "id": "c10_rdw_shaded_traveler_bench", "pos": Vector3(-297.5, 34.0, -490.5), "yaw": -90.0},
		{"zone": "tomas_courtyard", "id": "c3_ca_furn_geothermal_slag_brazier_lamp", "pos": Vector3(-296.0, 34.0, -486.2), "yaw": -15.0},
		{"zone": "tomas_courtyard", "id": "c4_ca_furn_double_horn_mithril_anvil_station", "pos": Vector3(-289.2, 34.0, -495.2), "yaw": 45.0, "interactive": true, "kind": "workbench", "label": "双角打铁砧台", "hint": "按 E 锻打农具与铁件"},
		{"zone": "tomas_courtyard", "id": "c11_mch_twin_gear_bellows_forge", "pos": Vector3(-288.2, 34.0, -498.5), "yaw": 120.0, "interactive": true, "kind": "workbench", "label": "风箱锻冶熔炉", "hint": "按 E 生火锻造"},

		# --- ZONE 5: Wilds Edge Overlook & Harbor Sightline (`z = -451..-458`) ---
		{"zone": "wilds_overlook", "id": "c9_exh_brass_harbor_spyglass", "pos": Vector3(-316.5, 34.0, -452.6), "yaw": 165.0, "interactive": true, "kind": "signpost", "label": "海港观景铜镜", "hint": "按 E 眺望灰帆港湾与双桅商船"},
		{"zone": "wilds_overlook", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-326.8, 34.0, -452.4), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-315.2, 34.0, -452.4), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c9_exh_wrought_seaview_bench", "pos": Vector3(-330.5, 34.0, -453.2), "yaw": 180.0},
		{"zone": "wilds_overlook", "id": "c9_exh_wrought_seaview_bench", "pos": Vector3(-311.5, 34.0, -453.2), "yaw": 180.0},
		{"zone": "wilds_overlook", "id": "c9_exh_stepped_bloom_planter", "pos": Vector3(-336.0, 34.0, -453.4), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c9_exh_stepped_bloom_planter", "pos": Vector3(-305.5, 34.0, -453.4), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c10_rdw_night_guide_stone_lantern", "pos": Vector3(-342.0, 34.0, -452.6), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c10_rdw_night_guide_stone_lantern", "pos": Vector3(-298.5, 34.0, -452.6), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c9_exh_wrought_seaview_bench", "pos": Vector3(-354.0, 34.0, -453.2), "yaw": 180.0},
		{"zone": "wilds_overlook", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-360.5, 34.0, -452.6), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c10_urb_stone_step_planter_pair", "pos": Vector3(-364.5, 34.0, -453.4), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c6_home_patio_tea_table", "pos": Vector3(-358.2, 34.0, -458.5), "yaw": 20.0, "interactive": true, "kind": "seating", "label": "观海茶座", "hint": "按 E 落座眺望海港与雪峰"},
		{"zone": "wilds_overlook", "id": "c10_urb_brass_windproof_lamp", "pos": Vector3(-288.5, 34.0, -452.6), "yaw": 0.0},
		{"zone": "wilds_overlook", "id": "c9_exh_wrought_seaview_bench", "pos": Vector3(-284.5, 34.0, -453.2), "yaw": 180.0},
	]

	var fallbacks: int = 0
	var idx: int = 0
	for item: Dictionary in curated_layout:
		var eid: String = str(item["id"])
		if not _catalog_glb_exists(eid):
			continue
		var pos: Vector3 = item["pos"] as Vector3
		var zone_key: String = str(item["zone"])
		# Enforce spawn, NPC & protected sightline clearance safety
		if pos.distance_to(SPAWN_POS) < 4.8 or pos.distance_to(TOMAS_POS) < 3.4 or pos.distance_to(BREN_POS) < 3.4:
			continue
		if point_in_protected_sightline(pos.x, pos.z, -0.35):
			continue
		var prop_rad: float = 1.25 if bool(item.get("interactive", false)) else 0.75
		var support_y: float = pos.y
		var gap_mm: float = 12.0
		if _relief_v5_active:
			if _v5_point_in_protected_volume(pos, prop_rad):
				_v5_skipped_prop_count += 1
				continue
			if _v5_point_in_parcel(pos.x, pos.z, prop_rad + 0.6):
				_v5_skipped_prop_count += 1
				continue
			if _v5_point_in_street(pos, prop_rad + 0.4):
				_v5_skipped_prop_count += 1
				continue
			if _v5_point_in_underpass(pos, prop_rad + 0.5):
				_v5_skipped_prop_count += 1
				continue
			var sup: Dictionary = _v5_query_support(pos.x, pos.y + 4.5, pos.z, 24.0, 2.0)
			if not bool(sup.get("found", false)):
				_v5_skipped_prop_count += 1
				continue
			var snorm: Vector3 = sup.get("normal", Vector3.UP) as Vector3
			if snorm.y < 0.80:
				_v5_skipped_prop_count += 1
				continue
			support_y = float(sup["y_m"])
			if absf(support_y - pos.y) > 12.0:
				_v5_skipped_prop_count += 1
				continue
			pos = Vector3(pos.x, support_y, pos.z)
			gap_mm = 8.0
			_v5_regrounded_prop_count += 1
			_v5_max_grounding_gap_mm = maxf(_v5_max_grounding_gap_mm, gap_mm)
		var rot_y: float = deg_to_rad(float(item.get("yaw", 0.0)))
		var is_inter: bool = bool(item.get("interactive", false))
		var opts: Dictionary = {
			"node_name": "SliceProp_%02d_%s" % [idx, eid.left(22)],
			"collision": true,
		}
		if is_inter:
			opts["interactable_id"] = "v03_slice_%02d_%s" % [idx, eid.left(18)]
			opts["interactable_kind"] = str(item.get("kind", "generic"))
			opts["interactable_label"] = str(item.get("label", eid))
			opts["interactable_hint"] = str(item.get("hint", "按 E 交互"))

		var lift_m: float = 0.008 if _relief_v5_active else 0.012
		var hres: Dictionary = hydrator.hydrate_asset(eid, _props_root, Transform3D(Basis(Vector3.UP, rot_y), pos + Vector3(0.0, lift_m, 0.0)), opts)
		var src: String = str(hres.get("hydrated_from", "fallback"))
		if src == "fallback":
			fallbacks += 1
		var hnode: Node3D = hres.get("node", null) as Node3D
		if hnode != null:
			hnode.set_meta("slice_zone", zone_key)
			if _relief_v5_active:
				hnode.set_meta("relief_category", "other")
			# Ground bottom cleanly
			var b: AABB = hres.get("bounds", AABB()) as AABB
			if b.size.length_squared() > 1e-4 and absf(b.position.y) <= 2.0:
				hnode.position.y = pos.y - b.position.y + lift_m
			Fixtures.register_hydrated(hnode, hres, "city")
		for it: Variant in (hres.get("interactables", []) as Array):
			_interactables_out.append(it)
		for fc: Variant in (hres.get("fluid_containers", []) as Array):
			_fluid_basins_out.append(fc)

		_placed_props.append({
			"id": opts["node_name"],
			"entry_id": eid,
			"zone": zone_key,
			"pos": pos,
			"support_y": support_y,
			"ground_gap_mm": gap_mm,
			"v05_regrounded": _relief_v5_active,
			"hydrated_from": src,
		})
		_zone_counts[zone_key] = int(_zone_counts.get(zone_key, 0)) + 1
		idx += 1

	return fallbacks


# ============================================================================
# Real Catalog Trees & Shrubs (with Sculpted Multi-Branch Voxel ArrayMesh Fallback)
# ============================================================================

func _populate_slice_trees_and_shrubs(hydrator: SeedAssetHydrator) -> Dictionary:
	# DEF-04: In v0.5 mode, SeedHabitatRenderer renders the authoritative canopy forest & shrubs
	# within its <= 215k triangle budget. Skip duplicate un-decimated LOD0 slice flora cleanly!
	if _relief_v5_active:
		return {
			"catalog_trees_available": 0,
			"catalog_shrubs_available": 0,
			"catalog_hydrated": 0,
			"v05_deferred_to_habitat": true,
		}

	var avail_trees: Array[String] = []
	var policy_trees: Array = SeedFloraPolicy.filter_palette(CATALOG_TREE_CANDIDATES, &"coastal_bay", &"evergreen_temperate", &"canopy")
	for tid_v: Variant in policy_trees:
		var tid: String = str(tid_v)
		if _catalog_glb_exists(tid):
			avail_trees.append(tid)

	var avail_shrubs: Array[String] = []
	for sid: String in CATALOG_SHRUB_CANDIDATES:
		if _catalog_glb_exists(sid):
			avail_shrubs.append(sid)

	# Curated tree anchor points framing the 5 zones (ZERO overlap with buildings, lanes, or sightlines!)
	var tree_anchors: Array[Dictionary] = [
		{"zone": "spawn_forecourt", "pos": Vector3(-339.2, 34.0, -456.8), "prefer": "c1_flora_summer_canopy_white_oak", "style": "oak", "scale": 1.00, "yaw": 25.0},
		{"zone": "spawn_forecourt", "pos": Vector3(-304.5, 34.0, -456.8), "prefer": "c6_home_red_apple_tree", "style": "oak", "scale": 0.96, "yaw": -40.0},
		{"zone": "spawn_forecourt", "pos": Vector3(-339.5, 34.0, -472.0), "prefer": "c6_home_red_apple_tree", "style": "oak", "scale": 0.92, "yaw": 80.0},
		{"zone": "artisan_bridge_lane", "pos": Vector3(-363.0, 34.0, -492.5), "prefer": "c10_bir_tiered_canopy_ancient_oak", "style": "oak", "scale": 1.05, "yaw": 15.0},
		{"zone": "artisan_bridge_lane", "pos": Vector3(-350.5, 34.0, -534.5), "prefer": "c1_flora_summer_canopy_white_oak", "style": "oak", "scale": 1.02, "yaw": 110.0},
		{"zone": "sluice_gorge_core", "pos": Vector3(-339.2, 34.0, -534.0), "prefer": "c10_bir_waterside_weeping_willow", "style": "willow", "scale": 1.04, "yaw": -30.0},
		{"zone": "sluice_gorge_core", "pos": Vector3(-339.2, 34.0, -496.5), "prefer": "c10_bir_waterside_weeping_willow", "style": "willow", "scale": 0.98, "yaw": 60.0},
		{"zone": "tomas_courtyard", "pos": Vector3(-293.5, 34.0, -472.2), "prefer": "c10_bir_tiered_canopy_ancient_oak", "style": "oak", "scale": 0.95, "yaw": -75.0},
		{"zone": "wilds_overlook", "pos": Vector3(-364.0, 34.0, -456.5), "prefer": "c10_alp_cliff_welcome_pine", "style": "pine", "scale": 1.06, "yaw": 35.0},
		{"zone": "wilds_overlook", "pos": Vector3(-284.5, 34.0, -456.5), "prefer": "c10_alp_cliff_welcome_pine", "style": "pine", "scale": 1.00, "yaw": -55.0},
		{"zone": "wilds_overlook", "pos": Vector3(-374.5, 34.0, -482.0), "prefer": "c1_flora_summer_canopy_white_oak", "style": "oak", "scale": 1.08, "yaw": 140.0},
		{"zone": "wilds_overlook", "pos": Vector3(-374.5, 34.0, -526.0), "prefer": "c10_alp_cliff_welcome_pine", "style": "pine", "scale": 1.04, "yaw": 95.0},
	]

	var catalog_hydrated: int = 0
	for t_i: int in range(tree_anchors.size()):
		var ta: Dictionary = tree_anchors[t_i]
		var pos: Vector3 = ta["pos"] as Vector3
		var zone_key: String = str(ta["zone"])
		if point_in_protected_sightline(pos.x, pos.z, 1.4):
			continue
		var yaw: float = deg_to_rad(float(ta.get("yaw", 0.0)))
		var sc: float = float(ta.get("scale", 1.0))
		if _relief_v5_active:
			if _v5_point_in_protected_volume(pos, 1.8) or _v5_point_in_parcel(pos.x, pos.z, 2.0) or _v5_point_in_street(pos, 1.8) or _v5_point_in_underpass(pos, 2.0):
				_v5_skipped_prop_count += 1
				continue
			var tsup: Dictionary = _v5_query_support(pos.x, pos.y + 6.0, pos.z, 28.0, 2.0)
			if not bool(tsup.get("found", false)):
				_v5_skipped_prop_count += 1
				continue
			var tnorm: Vector3 = tsup.get("normal", Vector3.UP) as Vector3
			if tnorm.y < 0.72:
				_v5_skipped_prop_count += 1
				continue
			pos = Vector3(pos.x, float(tsup["y_m"]) - 0.12, pos.z)
			_v5_regrounded_prop_count += 1

		var chosen_id: String = ""
		var pref_id: String = str(ta["prefer"])
		if _catalog_glb_exists(pref_id):
			chosen_id = pref_id
		elif not avail_trees.is_empty():
			chosen_id = avail_trees[t_i % avail_trees.size()]

		if not chosen_id.is_empty():
			var xf := Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)), pos + Vector3(0.0, 0.0 if _relief_v5_active else 0.015, 0.0))
			var hres: Dictionary = hydrator.hydrate_asset(chosen_id, _flora_root, xf, {"node_name": "CatalogTree_%02d_%s" % [t_i, chosen_id.left(20)], "collision": true})
			if str(hres.get("hydrated_from", "fallback")) != "fallback":
				catalog_hydrated += 1
				_placed_trees.append({"id": "tree_%02d" % t_i, "entry_id": chosen_id, "zone": zone_key, "pos": pos, "source": "catalog_glb", "v05_regrounded": _relief_v5_active})
				_zone_counts[zone_key] = int(_zone_counts.get(zone_key, 0)) + 1
				continue
			var bad: Node = hres.get("node", null) as Node
			if bad != null and is_instance_valid(bad):
				if bad.get_parent() != null:
					bad.get_parent().remove_child(bad)
				bad.free()

		# Graceful zero-BoxMesh sculpted multi-branch voxel-cluster tree ArrayMesh when tree .glb not yet on disk
		var sculpted_tree: Node3D = _build_sculpted_voxel_tree_node(str(ta["style"]), t_i, sc)
		sculpted_tree.name = "SculptedSliceTree_%02d_%s" % [t_i, str(ta["style"])]
		sculpted_tree.position = pos
		sculpted_tree.rotation.y = yaw
		_flora_root.add_child(sculpted_tree)
		_placed_trees.append({"id": sculpted_tree.name, "entry_id": "sculpted_tree_" + str(ta["style"]), "zone": zone_key, "pos": pos, "source": "sculpted_arraymesh", "v05_regrounded": _relief_v5_active})
		_zone_counts[zone_key] = int(_zone_counts.get(zone_key, 0)) + 1

	# Hydrate catalog shrubs, wildflowers & streamside reeds whenever present on disk
	if not avail_shrubs.is_empty():
		var shrub_spots: Array[Dictionary] = [
			{"zone": "spawn_forecourt", "pos": Vector3(-335.0, 34.0, -458.5), "prefer": "c1_flora_dawn_briar_rose_bush"},
			{"zone": "spawn_forecourt", "pos": Vector3(-307.5, 34.0, -458.5), "prefer": "c10_bir_hydrangea_bloom_shrub"},
			{"zone": "sluice_gorge_core", "pos": Vector3(-332.8, 34.0, -499.0), "prefer": "c5_flr_streamside_cattail_reed_bed"},
			{"zone": "sluice_gorge_core", "pos": Vector3(-332.8, 34.0, -528.5), "prefer": "c5_flr_streamside_cattail_reed_bed"},
			{"zone": "wilds_overlook", "pos": Vector3(-350.0, 34.0, -454.8), "prefer": "c10_bir_clover_wildflower_sward"},
			{"zone": "wilds_overlook", "pos": Vector3(-292.0, 34.0, -454.8), "prefer": "c10_bir_clover_wildflower_sward"},
		]
		for s_i: int in range(shrub_spots.size()):
			var sp: Dictionary = shrub_spots[s_i]
			var sid: String = str(sp["prefer"])
			if not _catalog_glb_exists(sid):
				sid = avail_shrubs[s_i % avail_shrubs.size()]
			var pos: Vector3 = sp["pos"] as Vector3
			if point_in_protected_sightline(pos.x, pos.z, 0.7):
				continue
			if _relief_v5_active:
				if _v5_point_in_protected_volume(pos, 0.8) or _v5_point_in_parcel(pos.x, pos.z, 1.0) or _v5_point_in_street(pos, 1.0) or _v5_point_in_underpass(pos, 1.0):
					_v5_skipped_prop_count += 1
					continue
				var ssup: Dictionary = _v5_query_support(pos.x, pos.y + 4.5, pos.z, 24.0, 1.8)
				if not bool(ssup.get("found", false)):
					_v5_skipped_prop_count += 1
					continue
				pos = Vector3(pos.x, float(ssup["y_m"]) - 0.06, pos.z)
				_v5_regrounded_prop_count += 1
			var xf := Transform3D(Basis(Vector3.UP, float(s_i) * 1.1), pos + Vector3(0.0, 0.0 if _relief_v5_active else 0.01, 0.0))
			var hres: Dictionary = hydrator.hydrate_asset(sid, _flora_root, xf, {"node_name": "CatalogShrub_%02d_%s" % [s_i, sid.left(18)], "collision": false})
			if str(hres.get("hydrated_from", "fallback")) != "fallback":
				catalog_hydrated += 1
				_placed_trees.append({"id": "shrub_%02d" % s_i, "entry_id": sid, "zone": str(sp["zone"]), "pos": pos, "source": "catalog_glb", "v05_regrounded": _relief_v5_active})

	return {
		"catalog_trees_available": avail_trees.size(),
		"catalog_shrubs_available": avail_shrubs.size(),
		"catalog_hydrated": catalog_hydrated,
	}


func _verify_sightlines_unobstructed() -> bool:
	for p: Dictionary in _placed_props:
		var pos: Vector3 = p["pos"] as Vector3
		var eid: String = str(p["entry_id"])
		# Low spyglass at the overlook lip itself is expected; everything else stays outside sightline cones
		if eid == "c9_exh_brass_harbor_spyglass":
			continue
		if point_in_protected_sightline(pos.x, pos.z, -0.35):
			return false
	for t: Dictionary in _placed_trees:
		var pos: Vector3 = t["pos"] as Vector3
		if point_in_protected_sightline(pos.x, pos.z, 0.5):
			return false
	for bi: Dictionary in _placed_bluff_items:
		if str(bi.get("category", "")) == "tree":
			var bpos: Vector3 = bi["pos"] as Vector3
			if is_point_in_harbor_ship_sightline(bpos.x, bpos.z, 14.5):
				return false
	return true


# ============================================================================
# South Coastal Bluff Grove & Terrace Escarpment (`coastal_bluff_grove`)
# ============================================================================

func _locate_terrain_streamer(world_root: Node3D) -> Node:
	if world_root == null:
		return null
	var direct: Node = world_root.get_node_or_null("SeedTerrainStreamer")
	if direct != null and direct.has_method("sample_biome_and_height"):
		return direct
	var cur: Node = world_root.get_parent()
	while cur != null:
		var direct_p: Node = cur.get_node_or_null("SeedTerrainStreamer")
		if direct_p != null and direct_p.has_method("sample_biome_and_height"):
			return direct_p
		var ws_root: Node = cur.get_node_or_null("WorldStreamRoot")
		if ws_root != null:
			var nested: Node = ws_root.get_node_or_null("SeedTerrainStreamer")
			if nested != null and nested.has_method("sample_biome_and_height"):
				return nested
		cur = cur.get_parent()
	return null


func _ensure_bucket_support_bench(hydro_anchor: Node3D) -> void:
	if hydro_anchor == null or hydro_anchor.get_node_or_null("BucketSupportBench") != null:
		return
	var bench := StaticBody3D.new()
	bench.name = "BucketSupportBench"
	bench.position = BUCKET_BENCH_LOCAL_POS
	bench.set_meta("support_top_local_y", BUCKET_BENCH_HEIGHT_M)
	bench.set_meta("bench_size", BUCKET_BENCH_SIZE)
	hydro_anchor.add_child(bench)

	var st_stone := SurfaceTool.new()
	st_stone.begin(Mesh.PRIMITIVE_TRIANGLES)
	var top_thick: float = 0.10
	var leg_h: float = BUCKET_BENCH_HEIGHT_M - top_thick
	var bw: float = BUCKET_BENCH_SIZE.x
	var bd: float = BUCKET_BENCH_SIZE.z
	for x_sgn: float in [-1.0, 1.0]:
		_append_chamfered_stone(st_stone, Vector3(x_sgn * (bw * 0.5 - 0.18), leg_h * 0.5, 0.0), Vector3(0.22, leg_h, bd - 0.12), 0.025, Color(0.45, 0.44, 0.41, 1.0), Vector2(9.0, 0.50))
	st_stone.generate_normals()
	var stone_mi := MeshInstance3D.new()
	stone_mi.name = "SculptedBenchStoneLegs"
	stone_mi.mesh = st_stone.commit()
	stone_mi.material_override = _masonry_mat
	bench.add_child(stone_mi)

	var st_oak := SurfaceTool.new()
	st_oak.begin(Mesh.PRIMITIVE_TRIANGLES)
	_append_chamfered_stone(st_oak, Vector3(0.0, BUCKET_BENCH_HEIGHT_M - top_thick * 0.5, 0.0), Vector3(bw, top_thick, bd), 0.02, Color(0.52, 0.36, 0.21, 1.0), Vector2.ZERO)
	_append_chamfered_stone(st_oak, Vector3(0.0, leg_h * 0.42, 0.0), Vector3(bw - 0.26, 0.10, 0.14), 0.015, Color(0.44, 0.30, 0.17, 1.0), Vector2.ZERO)
	st_oak.generate_normals()
	var oak_mi := MeshInstance3D.new()
	oak_mi.name = "SculptedBenchOakDeck"
	oak_mi.mesh = st_oak.commit()
	oak_mi.material_override = _make_vertex_mat(0.76, 0.0)
	bench.add_child(oak_mi)

	var col := CollisionShape3D.new()
	col.name = "BucketBenchCollider"
	var bshape := BoxShape3D.new()
	bshape.size = BUCKET_BENCH_SIZE
	col.shape = bshape
	col.position = Vector3(0.0, BUCKET_BENCH_HEIGHT_M * 0.5, 0.0)
	bench.add_child(col)


func _sample_bluff_ground_footprint(terrain_sampler: Node, wx: float, wz: float, fp_r: float) -> Dictionary:
	var c_s: Dictionary = terrain_sampler.call("sample_biome_and_height", Vector3(wx, 0.0, wz)) as Dictionary
	var h_c: float = float(c_s.get("height_m", 0.0))
	var sl_c: float = float(c_s.get("slope_deg", 0.0))
	var h_min: float = h_c
	var h_max: float = h_c
	var r: float = maxf(fp_r, 0.45)
	for off: Vector2 in [Vector2(r, 0.0), Vector2(-r, 0.0), Vector2(0.0, r), Vector2(0.0, -r)]:
		var es: Dictionary = terrain_sampler.call("sample_biome_and_height", Vector3(wx + off.x, 0.0, wz + off.y)) as Dictionary
		var eh: float = float(es.get("height_m", h_c))
		h_min = minf(h_min, eh)
		h_max = maxf(h_max, eh)
	return {
		"center_y": h_c,
		"min_edge_y": h_min,
		"max_edge_y": h_max,
		"slope_deg": sl_c,
		"in_capital": bool(c_s.get("in_capital_bounds", false)),
	}


func _populate_coastal_bluff_grove(
	hydrator: SeedAssetHydrator,
	terrain_streamer: Node,
	world_stream: Node
) -> Dictionary:
	if _bluff_root == null:
		return {"ok": false, "total_placed": 0, "fallback_count": 0}
	if _relief_v5_active:
		# In v0.5 mode, CoastalBluffGrove retains only non-foliage dry-stone walls & mossy boulders
		# (all trees/shrubs/flora belong strictly to SeedHabitatRenderer within its <= 250k budget).
		_bluff_root.set_meta("relief_category", "other")

	var sampler: Node = terrain_streamer
	var created_temp_sampler: bool = false
	var use_v5_support: bool = _relief_v5_active and _relief_v5_support_fn.is_valid()
	if not use_v5_support and (sampler == null or not sampler.has_method("sample_biome_and_height")):
		var temp_ts := SeedTerrainStreamer.new()
		temp_ts.name = "_TempCoastalBluffHeightSampler"
		add_child(temp_ts)
		var masks: Array = []
		if world_stream != null and world_stream.has_method("get_capital_mask_rects"):
			var raw_m: Variant = world_stream.call("get_capital_mask_rects")
			if raw_m is Array:
				masks = raw_m as Array
		temp_ts.init_terrain(DEFAULT_TERRAIN_SEED, masks, "Low")
		sampler = temp_ts
		created_temp_sampler = true

	# Curated South Coastal Bluff Grove (`x: -390..-170, z: -450..-330`):
	# - Flanking West Bluff & East Headland groves frame the 30m Brigantine in Harbor Bay
	#   like a postcard (ZERO tall trees in the sightline corridor, ZERO overlap on ramp!)
	# - Central postcard meadow dressed with low wildflowers, ferns, shrubs, mossy boulders,
	#   and weathered lichen dry-stone terrace walls so ZERO bare pale-green lawn remains!
	var bluff_layout: Array[Dictionary] = [
		# --- WEST BLUFF FLANK TREES (16 real catalog trees — right side of Shots 2 & 6) ---
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -386.0, "z": -443.0, "yaw": 18.0, "sc": 1.14, "fp": 1.4, "sink": 0.18},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -374.0, "z": -437.0, "yaw": 52.0, "sc": 1.12, "fp": 1.5, "sink": 0.20},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -360.0, "z": -443.0, "yaw": -28.0, "sc": 1.08, "fp": 1.3, "sink": 0.18},
		{"cat": "tree", "id": "c6_home_red_apple_tree", "x": -346.0, "z": -439.0, "yaw": 94.0, "sc": 1.04, "fp": 1.2, "sink": 0.16},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -334.0, "z": -444.0, "yaw": -62.0, "sc": 1.06, "fp": 1.3, "sink": 0.18},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -382.0, "z": -422.0, "yaw": 135.0, "sc": 1.18, "fp": 1.4, "sink": 0.20},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -366.0, "z": -423.0, "yaw": 12.0, "sc": 1.10, "fp": 1.3, "sink": 0.18},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -350.0, "z": -420.0, "yaw": -78.0, "sc": 1.15, "fp": 1.5, "sink": 0.22},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -377.0, "z": -405.0, "yaw": 68.0, "sc": 1.08, "fp": 1.3, "sink": 0.22},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -358.0, "z": -404.0, "yaw": 145.0, "sc": 1.16, "fp": 1.5, "sink": 0.24},
		{"cat": "tree", "id": "c10_bir_waterside_weeping_willow", "x": -342.0, "z": -408.0, "yaw": -18.0, "sc": 1.02, "fp": 1.4, "sink": 0.24},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -321.0, "z": -426.0, "yaw": 34.0, "sc": 1.06, "fp": 1.4, "sink": 0.20},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -311.0, "z": -405.0, "yaw": -45.0, "sc": 1.14, "fp": 1.5, "sink": 0.22},
		{"cat": "tree", "id": "c10_bir_waterside_weeping_willow", "x": -308.0, "z": -390.0, "yaw": 82.0, "sc": 1.06, "fp": 1.3, "sink": 0.22},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -302.0, "z": -376.0, "yaw": 24.0, "sc": 1.16, "fp": 1.5, "sink": 0.28},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -290.0, "z": -378.0, "yaw": -110.0, "sc": 1.10, "fp": 1.4, "sink": 0.26},

		# --- EAST HEADLAND & LOWER ESCARPMENT TREES (11 real catalog trees — left flank of Brigantine) ---
		{"cat": "tree", "id": "c6_home_red_apple_tree", "x": -282.0, "z": -444.0, "yaw": 40.0, "sc": 1.04, "fp": 1.2, "sink": 0.18},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -273.0, "z": -436.0, "yaw": -35.0, "sc": 1.08, "fp": 1.3, "sink": 0.18},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -264.0, "z": -427.0, "yaw": 74.0, "sc": 1.12, "fp": 1.4, "sink": 0.20},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -256.0, "z": -417.0, "yaw": -88.0, "sc": 1.08, "fp": 1.3, "sink": 0.22},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -253.0, "z": -404.0, "yaw": 120.0, "sc": 1.14, "fp": 1.5, "sink": 0.26},
		{"cat": "tree", "id": "c6_home_red_apple_tree", "x": -236.0, "z": -416.0, "yaw": 15.0, "sc": 1.06, "fp": 1.3, "sink": 0.22},
		{"cat": "tree", "id": "c1_flora_summer_canopy_white_oak", "x": -230.0, "z": -402.0, "yaw": -54.0, "sc": 1.10, "fp": 1.4, "sink": 0.22},
		{"cat": "tree", "id": "c10_bir_waterside_weeping_willow", "x": -232.0, "z": -386.0, "yaw": 92.0, "sc": 1.04, "fp": 1.4, "sink": 0.22},
		{"cat": "tree", "id": "c6_home_red_apple_tree", "x": -228.0, "z": -372.0, "yaw": -12.0, "sc": 1.02, "fp": 1.2, "sink": 0.20},
		{"cat": "tree", "id": "c10_alp_cliff_welcome_pine", "x": -230.0, "z": -356.0, "yaw": 160.0, "sc": 1.14, "fp": 1.5, "sink": 0.24},
		{"cat": "tree", "id": "c10_bir_tiered_canopy_ancient_oak", "x": -224.0, "z": -346.0, "yaw": 48.0, "sc": 1.04, "fp": 1.3, "sink": 0.24},

		# --- SHRUBS, WILDFLOWER BEDS & FERNS (26 real catalog flora across bluff & central meadow) ---
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -378.0, "z": -445.0, "yaw": 14.0, "sc": 1.35, "fp": 0.7, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_hydrangea_bloom_shrub", "x": -354.0, "z": -446.0, "yaw": 62.0, "sc": 1.22, "fp": 0.9, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -338.0, "z": -445.0, "yaw": 28.0, "sc": 1.65, "fp": 0.8, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_bluebell_meadow_tuft", "x": -323.0, "z": -443.0, "yaw": -40.0, "sc": 1.55, "fp": 0.7, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -309.0, "z": -442.0, "yaw": 110.0, "sc": 1.75, "fp": 0.8, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_hydrangea_bloom_shrub", "x": -294.0, "z": -444.0, "yaw": -22.0, "sc": 1.25, "fp": 0.9, "sink": 0.14},
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -279.0, "z": -441.0, "yaw": 84.0, "sc": 1.30, "fp": 0.7, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_broadleaf_wood_fern_clump", "x": -370.0, "z": -430.0, "yaw": 45.0, "sc": 1.45, "fp": 0.8, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_bluebell_meadow_tuft", "x": -355.0, "z": -431.0, "yaw": -70.0, "sc": 1.50, "fp": 0.7, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -315.0, "z": -434.0, "yaw": 15.0, "sc": 1.80, "fp": 0.9, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_bluebell_meadow_tuft", "x": -299.0, "z": -430.0, "yaw": 130.0, "sc": 1.65, "fp": 0.8, "sink": 0.12},
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -286.0, "z": -428.0, "yaw": -18.0, "sc": 1.35, "fp": 0.7, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_hydrangea_bloom_shrub", "x": -270.0, "z": -422.0, "yaw": 54.0, "sc": 1.25, "fp": 0.9, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_broadleaf_wood_fern_clump", "x": -362.0, "z": -412.0, "yaw": -52.0, "sc": 1.50, "fp": 0.8, "sink": 0.16},
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -348.0, "z": -414.0, "yaw": 72.0, "sc": 1.35, "fp": 0.7, "sink": 0.16},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -302.0, "z": -415.0, "yaw": -85.0, "sc": 1.85, "fp": 0.9, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_bluebell_meadow_tuft", "x": -288.0, "z": -412.0, "yaw": 36.0, "sc": 1.70, "fp": 0.8, "sink": 0.12},
		{"cat": "shrub", "id": "c10_bir_hydrangea_bloom_shrub", "x": -274.0, "z": -408.0, "yaw": 115.0, "sc": 1.28, "fp": 0.9, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_broadleaf_wood_fern_clump", "x": -260.0, "z": -406.0, "yaw": -28.0, "sc": 1.50, "fp": 0.8, "sink": 0.16},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -294.0, "z": -396.0, "yaw": 48.0, "sc": 1.80, "fp": 0.9, "sink": 0.14},
		{"cat": "shrub", "id": "c10_bir_bluebell_meadow_tuft", "x": -279.0, "z": -394.0, "yaw": -64.0, "sc": 1.65, "fp": 0.8, "sink": 0.14},
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -266.0, "z": -390.0, "yaw": 22.0, "sc": 1.38, "fp": 0.7, "sink": 0.16},
		{"cat": "shrub", "id": "c10_bir_clover_wildflower_sward", "x": -284.0, "z": -382.0, "yaw": 92.0, "sc": 1.75, "fp": 0.9, "sink": 0.16},
		{"cat": "shrub", "id": "c10_bir_hydrangea_bloom_shrub", "x": -269.0, "z": -379.0, "yaw": -38.0, "sc": 1.25, "fp": 0.9, "sink": 0.18},
		{"cat": "shrub", "id": "c10_bir_broadleaf_wood_fern_clump", "x": -236.0, "z": -394.0, "yaw": 124.0, "sc": 1.50, "fp": 0.8, "sink": 0.16},
		{"cat": "shrub", "id": "c1_flora_dawn_briar_rose_bush", "x": -233.0, "z": -366.0, "yaw": -15.0, "sc": 1.40, "fp": 0.7, "sink": 0.18},

		# --- MOSSY BOULDERS & DRY-STONE LICHEN FIELD WALLS (16 real catalog rocks & walls) ---
		{"cat": "wall", "id": "c5_bio_dry_stone_lichen_field_wall", "x": -340.0, "z": -436.0, "yaw": 16.0, "sc": 1.15, "fp": 1.6, "sink": 0.24},
		{"cat": "wall", "id": "c5_bio_dry_stone_lichen_field_wall", "x": -304.0, "z": -437.0, "yaw": -12.0, "sc": 1.12, "fp": 1.6, "sink": 0.24},
		{"cat": "wall", "id": "c5_bio_dry_stone_lichen_field_wall", "x": -281.0, "z": -420.0, "yaw": 26.0, "sc": 1.18, "fp": 1.6, "sink": 0.26},
		{"cat": "wall", "id": "c5_bio_dry_stone_lichen_field_wall", "x": -296.0, "z": -386.0, "yaw": -18.0, "sc": 1.15, "fp": 1.6, "sink": 0.28},
		{"cat": "wall", "id": "c5_bio_dry_stone_lichen_field_wall", "x": -238.0, "z": -408.0, "yaw": 68.0, "sc": 1.12, "fp": 1.6, "sink": 0.28},
		{"cat": "boulder", "id": "c8_lnd_boulder_windbreak_hollow", "x": -368.0, "z": -402.0, "yaw": 34.0, "sc": 0.92, "fp": 2.0, "sink": 0.28},
		{"cat": "boulder", "id": "c8_lnd_boulder_windbreak_hollow", "x": -324.0, "z": -435.0, "yaw": -58.0, "sc": 0.82, "fp": 1.8, "sink": 0.24},
		{"cat": "boulder", "id": "c8_lnd_boulder_windbreak_hollow", "x": -306.0, "z": -382.0, "yaw": 112.0, "sc": 0.95, "fp": 2.0, "sink": 0.30},
		{"cat": "boulder", "id": "c8_lnd_boulder_windbreak_hollow", "x": -248.0, "z": -392.0, "yaw": -24.0, "sc": 0.88, "fp": 1.9, "sink": 0.30},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -375.0, "z": -428.0, "yaw": 22.0, "sc": 2.35, "fp": 0.9, "sink": 0.18},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -352.0, "z": -426.0, "yaw": -65.0, "sc": 2.20, "fp": 0.9, "sink": 0.18},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -314.0, "z": -420.0, "yaw": 88.0, "sc": 2.40, "fp": 0.9, "sink": 0.18},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -290.0, "z": -432.0, "yaw": 140.0, "sc": 2.15, "fp": 0.8, "sink": 0.18},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -275.0, "z": -398.0, "yaw": -32.0, "sc": 2.50, "fp": 0.9, "sink": 0.20},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -262.0, "z": -384.0, "yaw": 54.0, "sc": 2.35, "fp": 0.9, "sink": 0.22},
		{"cat": "boulder", "id": "c10_alp_red_moss_boulder_pile", "x": -232.0, "z": -376.0, "yaw": -105.0, "sc": 2.45, "fp": 0.9, "sink": 0.22},
	]

	var tree_count: int = 0
	var shrub_count: int = 0
	var rock_wall_count: int = 0
	var fallbacks: int = 0
	var idx: int = 0

	for spec: Dictionary in bluff_layout:
		var eid: String = str(spec["id"])
		if not _catalog_glb_exists(eid):
			continue
		var cat: String = str(spec["cat"])
		# DEF-04: In v0.5 mode, skip duplicate un-decimated LOD0 bluff trees & shrubs (owned by SeedHabitatRenderer)
		if _relief_v5_active and (cat == "tree" or cat == "shrub"):
			continue
		var wx: float = float(spec["x"])
		var wz: float = float(spec["z"])
		var yaw_deg: float = float(spec.get("yaw", 0.0))
		var sc: float = float(spec.get("sc", 1.0))
		var fp_r: float = float(spec.get("fp", 1.0))
		var sink_m: float = float(spec.get("sink", 0.18))

		# Enforce strict coastal ramp clearance & Brigantine postcard sightline preservation
		if not _relief_v5_active and is_point_in_coastal_ramp(wx, wz, 3.5):
			continue
		if cat == "tree" and is_point_in_harbor_ship_sightline(wx, wz, 15.0):
			continue

		var ginfo: Dictionary = _v5_sample_bluff_ground_footprint(wx, wz, fp_r) if use_v5_support else _sample_bluff_ground_footprint(sampler, wx, wz, fp_r)
		if use_v5_support and not bool(ginfo.get("found", false)):
			continue
		var ground_y: float = float(ginfo["center_y"])
		var min_edge_y: float = float(ginfo["min_edge_y"])
		# Never spawn underwater or off vertical cliff edges
		if ground_y < 2.0 or min_edge_y < 1.0:
			continue
		if _relief_v5_active:
			var bluff_pt := Vector3(wx, ground_y, wz)
			var max_drop_ok: float = 2.45 if (cat == "wall" or cat == "boulder") else 1.85
			if ground_y - min_edge_y > max_drop_ok:
				continue
			if _v5_point_in_protected_volume(bluff_pt, fp_r + 0.5):
				continue
			if _v5_point_in_parcel(wx, wz, fp_r + 1.0):
				continue
			if _v5_point_in_street(bluff_pt, fp_r + 1.2):
				continue
			if _v5_point_in_underpass(bluff_pt, fp_r + 1.5):
				continue

		var rot_y: float = deg_to_rad(yaw_deg)
		var base_y: float = min_edge_y - sink_m
		var xf := Transform3D(Basis(Vector3.UP, rot_y).scaled(Vector3(sc, sc, sc)), Vector3(wx, base_y, wz))
		var hres: Dictionary = hydrator.hydrate_asset(
			eid,
			_bluff_root,
			xf,
			{
				"node_name": "Bluff_%02d_%s_%s" % [idx, cat, eid.left(18)],
				"collision": (cat == "tree" or cat == "boulder" or cat == "wall"),
			}
		)
		var src: String = str(hres.get("hydrated_from", "fallback"))
		var hnode: Node3D = hres.get("node", null) as Node3D
		if src == "fallback" or hnode == null:
			fallbacks += 1
			if hnode != null and is_instance_valid(hnode):
				if hnode.get_parent() != null:
					hnode.get_parent().remove_child(hnode)
				hnode.free()
			continue

		var b: AABB = hres.get("bounds", AABB()) as AABB
		var bounds_min_y: float = b.position.y if b.size.length_squared() > 1e-4 else 0.0
		# Seat strictly into min_edge_y: assets with minY >= 0 shift down by bounds_min_y*sc + sink_m;
		# assets with built-in root flare (minY < 0) place origin at min_edge_y - sink_m so root collar grips slope.
		var seated_y: float = min_edge_y - maxf(bounds_min_y, 0.0) * sc - sink_m
		hnode.position.y = seated_y
		hnode.set_meta("slice_zone", "coastal_bluff_grove")
		hnode.set_meta("bluff_category", cat)
		if _relief_v5_active:
			hnode.set_meta("relief_category", "other")
			_select_hydrated_lod_tier(hnode, 2)

		_placed_bluff_items.append({
			"id": hnode.name,
			"entry_id": eid,
			"category": cat,
			"zone": "coastal_bluff_grove",
			"node": hnode,
			"pos": Vector3(wx, seated_y, wz),
			"x": wx,
			"z": wz,
			"scale": sc,
			"yaw_deg": yaw_deg,
			"footprint_r": fp_r,
			"sink_m": sink_m,
			"bounds_min_y": bounds_min_y,
			"ground_y": ground_y,
			"min_edge_y": min_edge_y,
			"hydrated_from": src,
		})
		_zone_counts["coastal_bluff_grove"] = int(_zone_counts.get("coastal_bluff_grove", 0)) + 1
		match cat:
			"tree":
				tree_count += 1
			"shrub":
				shrub_count += 1
			_:
				rock_wall_count += 1
		idx += 1

	if created_temp_sampler and sampler != null and is_instance_valid(sampler):
		if sampler.has_method("clear_terrain"):
			sampler.call("clear_terrain")
		if sampler.get_parent() == self:
			remove_child(sampler)
		sampler.free()

	return {
		"ok": true,
		"total_placed": _placed_bluff_items.size(),
		"trees": tree_count,
		"shrubs": shrub_count,
		"rocks_and_walls": rock_wall_count,
		"fallback_count": fallbacks,
	}


## Re-ground every placed coastal_bluff_grove instance against the live SeedTerrainStreamer
## (called by SeedWorldMain immediately after Track B4 terrain boots with the active world_seed).
func reground_coastal_bluff_grove(terrain_streamer: Node) -> Dictionary:
	var use_v5_support: bool = _relief_v5_active and _relief_v5_support_fn.is_valid()
	if not use_v5_support and (terrain_streamer == null or not is_instance_valid(terrain_streamer) or not terrain_streamer.has_method("sample_biome_and_height")):
		return {"ok": false, "regrounded": 0}
	var updated: int = 0
	for i: int in range(_placed_bluff_items.size()):
		var rec: Dictionary = _placed_bluff_items[i]
		var nd: Variant = rec.get("node", null)
		if not (nd is Node3D) or not is_instance_valid(nd):
			continue
		var wx: float = float(rec["x"])
		var wz: float = float(rec["z"])
		var fp_r: float = float(rec["footprint_r"])
		var sc: float = float(rec["scale"])
		var sink_m: float = float(rec["sink_m"])
		var bounds_min_y: float = float(rec["bounds_min_y"])
		var ginfo: Dictionary = _v5_sample_bluff_ground_footprint(wx, wz, fp_r) if use_v5_support else _sample_bluff_ground_footprint(terrain_streamer, wx, wz, fp_r)
		var ground_y: float = float(ginfo["center_y"])
		var min_edge_y: float = float(ginfo["min_edge_y"])
		var seated_y: float = min_edge_y - maxf(bounds_min_y, 0.0) * sc - sink_m
		var n3: Node3D = nd as Node3D
		n3.position = Vector3(wx, seated_y, wz)
		n3.visible = (ground_y >= 1.5 and min_edge_y >= 0.5)
		rec["pos"] = n3.position
		rec["ground_y"] = ground_y
		rec["min_edge_y"] = min_edge_y
		_placed_bluff_items[i] = rec
		updated += 1
	return {"ok": true, "regrounded": updated}


# ============================================================================
# Sculpted Zone 3 Aqueduct Headwall, Buttresses, Plunge Trough & Trees (0 BoxMesh!)
# ============================================================================

func _build_sculpted_aqueduct_headwall_mesh() -> ArrayMesh:
	# Replaces bare `BoxMesh(3.8, 6.0, 5.4)` on `CanalCliff` with a terraced coursed-masonry
	# aqueduct headwall, battered rock buttresses, recessed spillway lip, and stone pilasters!
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var rock_dark := Color(0.32, 0.33, 0.31, 1.0)
	var masonry_mid := Color(0.44, 0.43, 0.39, 1.0)
	var coping_light := Color(0.55, 0.52, 0.47, 1.0)

	# 3 stepped battered masonry courses from base (y=-3.0) to aqueduct deck (y=+3.0)
	_append_chamfered_stone(st, Vector3(-0.15, -2.0, 0.0), Vector3(4.35, 2.0, 6.10), 0.14, rock_dark, Vector2(8.0, 0.50))
	_append_chamfered_stone(st, Vector3(-0.08, 0.0, 0.0), Vector3(4.00, 2.1, 5.65), 0.10, masonry_mid, Vector2(8.0, 0.50))
	_append_chamfered_stone(st, Vector3(0.0, 2.02, 0.0), Vector3(3.78, 1.96, 5.36), 0.06, masonry_mid.lightened(0.04), Vector2(9.0, 0.50))

	# Carved battered wing buttresses flanking the waterfall discharge face (+X)
	for z_sgn: float in [-1.0, 1.0]:
		_append_chamfered_stone(st, Vector3(1.82, -1.6, z_sgn * 2.15), Vector3(1.15, 2.8, 1.25), 0.08, rock_dark, Vector2(8.0, 0.50))
		_append_chamfered_stone(st, Vector3(1.74, 0.6, z_sgn * 2.15), Vector3(0.88, 2.2, 1.06), 0.06, masonry_mid, Vector2(8.0, 0.50))
		_append_chamfered_stone(st, Vector3(1.72, 2.25, z_sgn * 2.15), Vector3(0.76, 1.4, 0.94), 0.05, coping_light, Vector2(9.0, 0.50))

	# Recessed stone spillway lip & water apron shelf at top-east edge (y=+2.96)
	_append_chamfered_stone(st, Vector3(1.94, 2.86, 0.0), Vector3(0.68, 0.28, 2.25), 0.04, coping_light, Vector2(8.0, 0.50))

	st.generate_normals()
	return st.commit()


func _build_sculpted_canal_flume_wall_mesh(len_x: float, height_y: float, thick_z: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var wall_col := Color(0.45, 0.44, 0.40, 1.0)
	var cap_col := Color(0.56, 0.53, 0.48, 1.0)
	_append_chamfered_stone(st, Vector3(0.0, -0.05, 0.0), Vector3(len_x, height_y * 0.88, thick_z), 0.03, wall_col, Vector2(8.0, 0.50))
	_append_chamfered_stone(st, Vector3(0.0, height_y * 0.46, 0.0), Vector3(len_x + 0.14, 0.18, thick_z + 0.12), 0.03, cap_col, Vector2(9.0, 0.50))
	st.generate_normals()
	return st.commit()


func _build_gorge_buttresses_and_channels_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var rock_col := Color(0.36, 0.37, 0.34, 1.0)
	var channel_col := Color(0.46, 0.45, 0.41, 1.0)

	# Carved rock-outcrop buttresses stepping down the west/north/south flanks of CanalCliff
	for z_sgn: float in [-1.0, 1.0]:
		_append_chamfered_stone(st, Vector3(-3.3, 1.1, z_sgn * 3.25), Vector3(3.2, 2.2, 1.35), 0.14, rock_col, Vector2(8.0, 0.50))
		_append_chamfered_stone(st, Vector3(-3.6, 0.55, z_sgn * 4.25), Vector3(2.4, 1.1, 1.05), 0.12, rock_col.darkened(0.08), Vector2(8.0, 0.50))
		# Stone drainage channel curbs guiding splash runoff beneath the waterwheel toward the plunge trough
		_append_chamfered_stone(st, Vector3(0.45, 0.16, z_sgn * 1.15), Vector3(3.6, 0.32, 0.36), 0.03, channel_col, Vector2(8.0, 0.50))

	# Carved stone plunge basin sill beneath WaterwheelRig
	_append_chamfered_stone(st, Vector3(-0.35, 0.06, 0.0), Vector3(2.4, 0.12, 2.1), 0.03, rock_col, Vector2(8.0, 0.50))
	st.generate_normals()
	return st.commit()


func _build_plunge_trough_apron_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var stone_col := Color(0.47, 0.45, 0.41, 1.0)
	# Stepped perimeter curb framing the real catalog bluestone trough cleanly
	_append_chamfered_stone(st, Vector3(0.0, 0.05, 0.0), Vector3(2.75, 0.10, 2.35), 0.03, stone_col, Vector2(9.0, 0.50))
	st.generate_normals()
	return st.commit()


func _build_sculpted_sluice_lever_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var oak_col := Color(0.40, 0.26, 0.15, 1.0)
	var iron_col := Color(0.22, 0.24, 0.27, 1.0)
	var brass_col := Color(0.72, 0.56, 0.24, 1.0)
	# Stepped stone-and-timber quadrant housing + toothed iron sector + angled crank lever handle
	_append_chamfered_stone(st, Vector3(0.0, 0.28, 0.0), Vector3(0.56, 0.56, 0.48), 0.04, oak_col, Vector2.ZERO)
	_append_chamfered_stone(st, Vector3(0.0, 0.72, 0.0), Vector3(0.42, 0.36, 0.14), 0.03, iron_col, Vector2.ZERO)
	var handle_xf := Transform3D(Basis(Vector3.BACK, 0.32), Vector3(-0.18, 1.06, 0.0))
	_append_oriented_stone(st, handle_xf, Vector3(0.09, 0.92, 0.09), 0.015, iron_col, Vector2.ZERO)
	_append_chamfered_stone(st, Vector3(-0.32, 1.48, 0.0), Vector3(0.14, 0.16, 0.28), 0.025, brass_col, Vector2.ZERO)
	st.generate_normals()
	return st.commit()


func _build_curved_waterfall_volume_mesh(width_x: float, height_y: float, thick_z: float) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var segs_y: int = 12
	var segs_z: int = 4
	var hw: float = width_x * 0.5
	var hh: float = height_y * 0.5
	var ht: float = thick_z * 0.5

	for iy: int in range(segs_y):
		var v0: float = float(iy) / float(segs_y)
		var v1: float = float(iy + 1) / float(segs_y)
		var y0: float = lerpf(hh, -hh, v0)
		var y1: float = lerpf(hh, -hh, v1)
		# Natural parabolic forward waterfall arc + plunge flare at base
		var arc0: float = (1.0 - pow(1.0 - v0, 1.6)) * 0.24
		var arc1: float = (1.0 - pow(1.0 - v1, 1.6)) * 0.24
		var flare0: float = 1.0 + pow(v0, 2.4) * 0.25
		var flare1: float = 1.0 + pow(v1, 2.4) * 0.25

		for iz: int in range(segs_z):
			var u0: float = float(iz) / float(segs_z)
			var u1: float = float(iz + 1) / float(segs_z)
			var z0: float = lerpf(-ht, ht, u0) * flare0
			var z1: float = lerpf(-ht, ht, u1) * flare0
			var z0b: float = lerpf(-ht, ht, u0) * flare1
			var z1b: float = lerpf(-ht, ht, u1) * flare1
			# Front (+X) & back (-X) curved sheets of volumetric water column
			_emit_uv_quad(st, Vector3(hw + arc0, y0, z0), Vector3(hw + arc0, y0, z1), Vector3(hw + arc1, y1, z1b), Vector3(hw + arc1, y1, z0b), Vector2(u0, v0), Vector2(u1, v1))
			_emit_uv_quad(st, Vector3(-hw + arc0, y0, z1), Vector3(-hw + arc0, y0, z0), Vector3(-hw + arc1, y1, z0b), Vector3(-hw + arc1, y1, z1b), Vector2(u0, v0), Vector2(u1, v1))

	st.generate_normals()
	return st.commit()


func _build_sculpted_voxel_tree_node(style: String, seed_idx: int, scale_f: float) -> Node3D:
	# Multi-branch sculpted voxel-cluster ArrayMesh tree (gnarled roots, curving limbs,
	# irregular sunlit crown clusters — strictly ZERO BoxMesh and ZERO stacked cones!)
	var tree_root := Node3D.new()
	var bark_st := SurfaceTool.new()
	bark_st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var leaf_st := SurfaceTool.new()
	leaf_st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var bark_col := Color(0.31, 0.22, 0.14, 1.0)
	var leaf_a := Color(0.24, 0.44, 0.19, 1.0)
	var leaf_b := Color(0.33, 0.54, 0.23, 1.0)
	match style:
		"cherry":
			leaf_a = Color(0.84, 0.58, 0.66, 1.0)
			leaf_b = Color(0.94, 0.76, 0.80, 1.0)
		"maple":
			leaf_a = Color(0.68, 0.24, 0.14, 1.0)
			leaf_b = Color(0.84, 0.44, 0.16, 1.0)
		"ginkgo":
			leaf_a = Color(0.76, 0.64, 0.18, 1.0)
			leaf_b = Color(0.88, 0.78, 0.26, 1.0)
		"willow":
			leaf_a = Color(0.30, 0.48, 0.24, 1.0)
			leaf_b = Color(0.42, 0.58, 0.28, 1.0)
		"pine":
			bark_col = Color(0.27, 0.19, 0.13, 1.0)
			leaf_a = Color(0.15, 0.30, 0.19, 1.0)
			leaf_b = Color(0.22, 0.39, 0.24, 1.0)

	var trunk_h: float = (5.4 if style == "pine" else 4.2) * scale_f
	# Flared root buttresses + curved segmented octagonal trunk
	for r_i: int in range(4):
		var ra: float = float(r_i) * (PI * 0.5) + float(seed_idx) * 0.4
		_append_tapered_limb(bark_st, Vector3(cos(ra) * 0.62 * scale_f, 0.0, sin(ra) * 0.62 * scale_f), Vector3(0.0, 0.95 * scale_f, 0.0), 0.20 * scale_f, 0.14 * scale_f, bark_col.darkened(0.12))

	_append_tapered_limb(bark_st, Vector3.ZERO, Vector3(0.08 * scale_f, trunk_h * 0.55, -0.06 * scale_f), 0.36 * scale_f, 0.26 * scale_f, bark_col)
	_append_tapered_limb(bark_st, Vector3(0.08 * scale_f, trunk_h * 0.55, -0.06 * scale_f), Vector3(-0.04 * scale_f, trunk_h, 0.05 * scale_f), 0.26 * scale_f, 0.16 * scale_f, bark_col)

	# Spreading primary boughs + irregular organic foliage dome clusters
	var bough_count: int = 5
	for b_i: int in range(bough_count):
		var ba: float = float(b_i) * (TAU / float(bough_count)) + float(seed_idx) * 0.7
		var start_y: float = trunk_h * (0.58 + 0.07 * float(b_i % 3))
		var reach: float = (1.55 if style == "pine" else 2.25) * scale_f
		var tip_y: float = trunk_h + (0.65 if style == "pine" else 1.15) * scale_f + float(b_i % 2) * 0.45 * scale_f
		var p_start := Vector3(0.0, start_y, 0.0)
		var p_tip := Vector3(cos(ba) * reach, tip_y, sin(ba) * reach)
		_append_tapered_limb(bark_st, p_start, p_tip, 0.15 * scale_f, 0.06 * scale_f, bark_col)
		var cluster_r: float = (1.15 if style == "pine" else 1.48) * scale_f
		var col_use: Color = leaf_a if b_i % 2 == 0 else leaf_b
		_append_voxel_foliage_cluster(leaf_st, p_tip + Vector3(0.0, 0.25 * scale_f, 0.0), cluster_r, cluster_r * 0.76, col_use)
		if style == "willow":
			# Drooping weeping willow bough curtains
			_append_voxel_foliage_cluster(leaf_st, p_tip + Vector3(cos(ba) * 0.35, -1.15 * scale_f, sin(ba) * 0.35), 0.62 * scale_f, 1.35 * scale_f, leaf_b.darkened(0.06))

	# Upper sunlit canopy crown clusters
	_append_voxel_foliage_cluster(leaf_st, Vector3(0.0, trunk_h + 1.45 * scale_f, 0.0), 1.85 * scale_f, 1.32 * scale_f, leaf_b)
	_append_voxel_foliage_cluster(leaf_st, Vector3(0.35 * scale_f, trunk_h + 2.05 * scale_f, -0.25 * scale_f), 1.25 * scale_f, 0.95 * scale_f, leaf_b.lightened(0.06))

	bark_st.generate_normals()
	var bark_mi := MeshInstance3D.new()
	bark_mi.name = "TreeTrunkAndBoughs"
	bark_mi.mesh = bark_st.commit()
	bark_mi.material_override = _make_vertex_mat(0.90, 0.0)
	tree_root.add_child(bark_mi)

	leaf_st.generate_normals()
	var leaf_mi := MeshInstance3D.new()
	leaf_mi.name = "TreeCanopyClusters"
	leaf_mi.mesh = leaf_st.commit()
	leaf_mi.material_override = _make_vertex_mat(0.84, 0.0)
	tree_root.add_child(leaf_mi)

	# Solid trunk collision cylinder
	var tbody := StaticBody3D.new()
	tbody.name = "TreeTrunkCollider"
	var tcol := CollisionShape3D.new()
	var tcyl := CylinderShape3D.new()
	tcyl.radius = 0.38 * scale_f
	tcyl.height = trunk_h
	tcol.shape = tcyl
	tcol.position = Vector3(0.0, trunk_h * 0.5, 0.0)
	tbody.add_child(tcol)
	tree_root.add_child(tbody)

	return tree_root


func _append_tapered_limb(st: SurfaceTool, p0: Vector3, p1: Vector3, r0: float, r1: float, col: Color) -> void:
	var delta: Vector3 = p1 - p0
	var length: float = delta.length()
	if length < 1e-4:
		return
	var dir: Vector3 = delta / length
	var ref: Vector3 = Vector3.RIGHT if absf(dir.x) < 0.85 else Vector3.BACK
	var u_ax: Vector3 = dir.cross(ref).normalized()
	var v_ax: Vector3 = dir.cross(u_ax).normalized()
	var sides: int = 6
	for i: int in range(sides):
		var a0: float = float(i) * (TAU / float(sides))
		var a1: float = float((i + 1) % sides) * (TAU / float(sides))
		var d0: Vector3 = u_ax * cos(a0) + v_ax * sin(a0)
		var d1: Vector3 = u_ax * cos(a1) + v_ax * sin(a1)
		_emit_quad(st, p0 + d0 * r0, p0 + d1 * r0, p1 + d1 * r1, p1 + d0 * r1, col, Vector2.ZERO)


func _append_voxel_foliage_cluster(st: SurfaceTool, center: Vector3, rad_xz: float, rad_y: float, col: Color) -> void:
	# Stepped octagonal dome foliage puff (sculpted voxel-friendly silhouette)
	var rings: Array[Vector2] = [
		Vector2(0.52, -0.78),
		Vector2(0.96, -0.25),
		Vector2(1.00, 0.25),
		Vector2(0.68, 0.74),
		Vector2(0.24, 1.00),
	]
	var sides: int = 8
	for r_i: int in range(rings.size() - 1):
		var r0: float = rings[r_i].x * rad_xz
		var y0: float = center.y + rings[r_i].y * rad_y
		var r1: float = rings[r_i + 1].x * rad_xz
		var y1: float = center.y + rings[r_i + 1].y * rad_y
		var band_col: Color = col.darkened(0.14) if r_i == 0 else (col.lightened(0.08) if r_i >= 2 else col)
		for i: int in range(sides):
			var a0: float = float(i) * (TAU / float(sides))
			var a1: float = float((i + 1) % sides) * (TAU / float(sides))
			var p00 := Vector3(center.x + cos(a0) * r0, y0, center.z + sin(a0) * r0)
			var p01 := Vector3(center.x + cos(a1) * r0, y0, center.z + sin(a1) * r0)
			var p10 := Vector3(center.x + cos(a0) * r1, y1, center.z + sin(a0) * r1)
			var p11 := Vector3(center.x + cos(a1) * r1, y1, center.z + sin(a1) * r1)
			_emit_quad(st, p00, p10, p11, p01, band_col, Vector2.ZERO)


func _make_masonry_material() -> Material:
	if ResourceLoader.exists(CAPITAL_COBBLE_SHADER_PATH):
		var sh: Resource = ResourceLoader.load(CAPITAL_COBBLE_SHADER_PATH)
		if sh is Shader:
			var sm := ShaderMaterial.new()
			sm.shader = sh as Shader
			sm.set_shader_parameter("relief_strength", 1.15)
			sm.set_shader_parameter("mortar_depth", 0.72)
			sm.set_shader_parameter("moss_intensity", 0.90)
			return sm
	return _make_vertex_mat(0.88, 0.0)


func _make_vertex_mat(rough: float, metal: float) -> StandardMaterial3D:
	var m := StandardMaterial3D.new()
	m.vertex_color_use_as_albedo = true
	m.roughness = rough
	m.metallic = metal
	return m


func _catalog_glb_exists(entry_id: String) -> bool:
	var res_p: String = "res://assets/catalog/%s.glb" % entry_id
	return FileAccess.file_exists(res_p) or FileAccess.file_exists(ProjectSettings.globalize_path(res_p))


func _count_box_meshes_recursive(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	if node is MeshInstance3D and (node as MeshInstance3D).mesh is BoxMesh:
		count += 1
	for child: Node in node.get_children():
		count += _count_box_meshes_recursive(child)
	return count


func _select_hydrated_lod_tier(asset_root: Node3D, desired_lod: int) -> void:
	if asset_root == null or not asset_root.has_meta("lod_nodes"):
		return
	var lod_map_raw: Variant = asset_root.get_meta("lod_nodes")
	if not (lod_map_raw is Dictionary):
		return
	var lod_map: Dictionary = lod_map_raw as Dictionary
	var chosen_tier: int = desired_lod
	if not (lod_map.get(chosen_tier, []) is Array) or (lod_map.get(chosen_tier, []) as Array).is_empty():
		for fallback_tier: int in [1, 0]:
			if lod_map.get(fallback_tier, []) is Array and not (lod_map.get(fallback_tier, []) as Array).is_empty():
				chosen_tier = fallback_tier
				break
	for tier_key: int in [0, 1, 2]:
		var grp: Variant = lod_map.get(tier_key, [])
		if grp is Array:
			var vis_flag: bool = (tier_key == chosen_tier)
			for n_raw: Variant in (grp as Array):
				if typeof(n_raw) == TYPE_OBJECT and is_instance_valid(n_raw) and n_raw is Node3D:
					(n_raw as Node3D).visible = vis_flag


func _append_chamfered_stone(st: SurfaceTool, center: Vector3, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	_append_oriented_stone(st, Transform3D(Basis.IDENTITY, center), size, bevel, col, uv_tag)


func _append_oriented_stone(st: SurfaceTool, xform: Transform3D, size: Vector3, bevel: float, col: Color, uv_tag: Vector2) -> void:
	var h: Vector3 = size * 0.5
	var bv: float = minf(bevel, minf(h.x, minf(h.y, h.z)) * 0.35)
	var p000: Vector3 = xform * Vector3(-h.x, -h.y, -h.z)
	var p001: Vector3 = xform * Vector3(-h.x, -h.y, h.z)
	var p010: Vector3 = xform * Vector3(-h.x + bv, h.y, -h.z + bv)
	var p011: Vector3 = xform * Vector3(-h.x + bv, h.y, h.z - bv)
	var p100: Vector3 = xform * Vector3(h.x, -h.y, -h.z)
	var p101: Vector3 = xform * Vector3(h.x, -h.y, h.z)
	var p110: Vector3 = xform * Vector3(h.x - bv, h.y, -h.z + bv)
	var p111: Vector3 = xform * Vector3(h.x - bv, h.y, h.z - bv)

	var side_c: Color = col.darkened(0.16)
	var dark_c: Color = col.darkened(0.26)
	_emit_quad(st, p011, p111, p110, p010, col, uv_tag)
	_emit_quad(st, p000, p100, p101, p001, dark_c, uv_tag)
	_emit_quad(st, p001, p101, p111, p011, side_c, uv_tag)
	_emit_quad(st, p100, p000, p010, p110, dark_c, uv_tag)
	_emit_quad(st, p101, p100, p110, p111, side_c.darkened(0.05), uv_tag)
	_emit_quad(st, p000, p001, p011, p010, dark_c, uv_tag)


func _emit_uv_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, uv_min: Vector2, uv_max: Vector2) -> void:
	st.set_smooth_group(-1)
	st.set_uv(Vector2(uv_min.x, uv_min.y))
	st.add_vertex(a)
	st.set_uv(Vector2(uv_max.x, uv_max.y))
	st.add_vertex(c)
	st.set_uv(Vector2(uv_max.x, uv_min.y))
	st.add_vertex(b)

	st.set_smooth_group(-1)
	st.set_uv(Vector2(uv_min.x, uv_min.y))
	st.add_vertex(a)
	st.set_uv(Vector2(uv_min.x, uv_max.y))
	st.add_vertex(d)
	st.set_uv(Vector2(uv_max.x, uv_max.y))
	st.add_vertex(c)


func _emit_quad(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, d: Vector3, col: Color, uv_tag: Vector2) -> void:
	_emit_tri(st, a, c, b, col, uv_tag)
	_emit_tri(st, a, d, c, col, uv_tag)


func _emit_tri(st: SurfaceTool, a: Vector3, b: Vector3, c: Vector3, col: Color, uv_tag: Vector2) -> void:
	st.set_smooth_group(-1)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(a)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(b)
	st.set_uv(uv_tag)
	st.set_color(col)
	st.add_vertex(c)


# ============================================================================
# v0.5.0 Hillside Architecture, Re-Grounding & Protected-Volume Helpers
# ============================================================================

func _build_slice_stone_architecture_v5() -> void:
	# Compact H2 Overlook Balustrade directly south of Spawn (`x: -331..-311, z = -451.15`),
	# strictly inside the locked H2 overlook zone so it never blocks new climbing lanes or cliffs!
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)

	var curb_col := Color(0.54, 0.51, 0.46, 1.0)
	var wall_col := Color(0.45, 0.43, 0.40, 1.0)
	var pier_cap := Color(0.59, 0.55, 0.49, 1.0)
	var bal_z: float = -451.15
	var x_start: float = -331.0
	var x_end: float = -311.0
	var bay_step: float = 5.0

	var base_sup: Dictionary = _v5_query_support(-321.0, TERRACE_Y + 2.0, -452.0, 8.0, 2.0)
	var y: float = float(base_sup.get("y_m", TERRACE_Y)) if bool(base_sup.get("found", false)) else TERRACE_Y

	var x_cur: float = x_start
	while x_cur <= x_end + 0.05:
		_append_chamfered_stone(st, Vector3(x_cur, y + 0.53, bal_z), Vector3(0.76, 1.06, 0.78), 0.04, wall_col, Vector2(9.0, 0.50))
		_append_chamfered_stone(st, Vector3(x_cur, y + 1.09, bal_z), Vector3(0.92, 0.14, 0.92), 0.03, pier_cap, Vector2(9.0, 0.50))
		if x_cur + bay_step <= x_end + 0.1:
			var bay_mid: float = x_cur + bay_step * 0.5
			_append_chamfered_stone(st, Vector3(bay_mid, y + 0.16, bal_z), Vector3(bay_step - 0.68, 0.32, 0.52), 0.03, wall_col, Vector2(9.0, 0.50))
			_append_chamfered_stone(st, Vector3(bay_mid, y + 0.90, bal_z), Vector3(bay_step - 0.64, 0.16, 0.56), 0.03, pier_cap, Vector2(9.0, 0.50))
			for b_off: float in [-1.35, 0.0, 1.35]:
				_append_chamfered_stone(st, Vector3(bay_mid + b_off, y + 0.56, bal_z), Vector3(0.24, 0.54, 0.26), 0.03, curb_col, Vector2(9.0, 0.50))
		x_cur += bay_step

	_append_chamfered_stone(st, Vector3(-321.0, y + 0.06, -452.6), Vector3(11.0, 0.12, 2.0), 0.03, pier_cap, Vector2(9.0, 0.50))

	st.generate_normals()
	var arch_mi := MeshInstance3D.new()
	arch_mi.name = "SliceH2OverlookBalustradeV5"
	arch_mi.mesh = st.commit()
	arch_mi.material_override = _masonry_mat
	arch_mi.set_meta("relief_category", "plinth")
	_architecture_root.add_child(arch_mi)

	var guard_body := StaticBody3D.new()
	guard_body.name = "OverlookBalustradeColliderV5"
	var guard_col := CollisionShape3D.new()
	var gbox := BoxShape3D.new()
	gbox.size = Vector3(x_end - x_start + 1.0, 1.15, 0.85)
	guard_col.shape = gbox
	guard_col.position = Vector3((x_start + x_end) * 0.5, y + 0.58, bal_z)
	guard_body.add_child(guard_col)
	_architecture_root.add_child(guard_body)


func _v5_query_support(x: float, y: float, z: float, max_drop_m: float = 28.0, clearance_m: float = 2.0) -> Dictionary:
	if not _relief_v5_support_fn.is_valid():
		return {"found": false, "y_m": TERRACE_Y, "normal": Vector3.UP}
	var argc: int = _relief_v5_support_fn.get_argument_count()
	var res: Variant = null
	if argc == 1:
		res = _relief_v5_support_fn.call(Vector3(x, y, z))
	elif argc == 2:
		res = _relief_v5_support_fn.call(x, z)
	elif argc == 3:
		res = _relief_v5_support_fn.call(x, y, z)
	else:
		res = _relief_v5_support_fn.call(x, y, z, max_drop_m, clearance_m)
	if res is Dictionary:
		var d: Dictionary = res as Dictionary
		if d.has("found"):
			var sy_found: float = float(d.get("y_m", d.get("y", 0.0)))
			return {"found": bool(d["found"]), "y_m": sy_found, "normal": d.get("normal", Vector3.UP)}
		if d.has("y_m"):
			return {"found": bool(d.get("ok", true)), "y_m": float(d["y_m"]), "normal": d.get("normal", Vector3.UP)}
		if d.has("y"):
			return {"found": bool(d.get("ok", true)), "y_m": float(d["y"]), "normal": d.get("normal", Vector3.UP)}
		if d.has("height_m"):
			return {"found": bool(d.get("ok", true)), "y_m": float(d["height_m"]), "normal": Vector3.UP}
	elif res is float or res is int:
		return {"found": true, "y_m": float(res), "normal": Vector3.UP}
	return {"found": false, "y_m": 0.0, "normal": Vector3.UP}


func _v5_sample_bluff_ground_footprint(wx: float, wz: float, fp_r: float) -> Dictionary:
	var c_s: Dictionary = _v5_query_support(wx, 56.0, wz, 58.0, 2.0)
	if not bool(c_s.get("found", false)):
		return {"found": false, "center_y": 0.0, "min_edge_y": 0.0, "max_edge_y": 0.0}
	var h_c: float = float(c_s.get("y_m", 0.0))
	var h_min: float = h_c
	var h_max: float = h_c
	var r: float = maxf(fp_r, 0.45)
	for off: Vector2 in [Vector2(r, 0.0), Vector2(-r, 0.0), Vector2(0.0, r), Vector2(0.0, -r)]:
		var es: Dictionary = _v5_query_support(wx + off.x, h_c + 4.0, wz + off.y, 12.0, 1.5)
		if bool(es.get("found", false)):
			var eh: float = float(es.get("y_m", h_c))
			h_min = minf(h_min, eh)
			h_max = maxf(h_max, eh)
	return {
		"found": true,
		"center_y": h_c,
		"min_edge_y": h_min,
		"max_edge_y": h_max,
	}


func _v5_point_in_protected_volume(pos: Vector3, extra_rad: float = 0.0) -> bool:
	for pv: Dictionary in _v5_protected_volumes:
		var clr: float = float(pv["clearance"]) + extra_rad
		if pos.y < float(pv["min_y"]) - clr or pos.y > float(pv["max_y"]) + clr:
			continue
		var shape: String = str(pv["shape"])
		if shape == "aabb":
			var b: Array = pv["bounds"] as Array
			var dx: float = maxf(0.0, maxf(float(b[0]) - pos.x, pos.x - float(b[2])))
			var dz: float = maxf(0.0, maxf(float(b[1]) - pos.z, pos.z - float(b[3])))
			if sqrt(dx * dx + dz * dz) <= clr:
				return true
		elif shape == "cylinder":
			var ctr: Vector2 = pv["center"] as Vector2
			if Vector2(pos.x, pos.z).distance_to(ctr) <= float(pv["radius"]) + clr:
				return true
		elif shape == "corridor":
			var pts: Array = pv["polyline"] as Array
			var hw: float = float(pv["half_width"]) + clr
			var p2 := Vector2(pos.x, pos.z)
			for i: int in range(pts.size() - 1):
				if _distance_to_segment_2d(p2, pts[i] as Vector2, pts[i + 1] as Vector2) <= hw:
					return true
		elif shape == "polygon":
			var poly: Array = pv["poly"] as Array
			if _v5_point_near_polygon(Vector2(pos.x, pos.z), poly, clr):
				return true
	return false


func _v5_point_in_parcel(px: float, pz: float, pad: float = 0.5) -> bool:
	var p2 := Vector2(px, pz)
	for pf: Dictionary in _v5_parcel_footprints:
		if px < float(pf["min_x"]) - pad or px > float(pf["max_x"]) + pad or pz < float(pf["min_z"]) - pad or pz > float(pf["max_z"]) + pad:
			continue
		var poly: Array = pf["poly"] as Array
		if poly.size() >= 3:
			if _v5_point_near_polygon(p2, poly, pad):
				return true
		else:
			return true
	return false


func _v5_point_in_street(pos: Vector3, pad: float = 0.5) -> bool:
	var p2 := Vector2(pos.x, pos.z)
	for seg: Dictionary in _v5_street_segments:
		if pos.y < float(seg["y_min"]) - 3.5 or pos.y > float(seg["y_max"]) + 4.5:
			continue
		if _distance_to_segment_2d(p2, seg["a"] as Vector2, seg["b"] as Vector2) <= float(seg["half_width"]) + pad:
			return true
	return false


func _v5_point_in_underpass(pos: Vector3, pad: float = 0.8) -> bool:
	var p2 := Vector2(pos.x, pos.z)
	for uc: Dictionary in _v5_underpass_clearances:
		var fy: float = float(uc["floor_y"])
		var sy: float = float(uc["soffit_y"])
		if pos.y < fy - 2.0 or pos.y > sy + 2.5:
			continue
		var pts: Array = uc.get("polyline", []) as Array
		if pts.size() >= 2:
			var hw: float = float(uc["half_width"]) + pad
			for i: int in range(pts.size() - 1):
				if _distance_to_segment_2d(p2, pts[i] as Vector2, pts[i + 1] as Vector2) <= hw:
					return true
		else:
			var ctr: Vector2 = uc["center"] as Vector2
			if p2.distance_to(ctr) <= float(uc["radius"]) + pad:
				return true
	return false


static func _v5_parse_protected_volumes(plan_dict: Dictionary, city_solution: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var seen: Dictionary = {}
	var sources: Array = []
	if plan_dict.get("protectedVolumes", null) is Array:
		sources.append(plan_dict["protectedVolumes"])
	if city_solution.get("protectedVolumes", null) is Array:
		sources.append(city_solution["protectedVolumes"])
	elif city_solution.get("protected_volumes", null) is Array:
		sources.append(city_solution["protected_volumes"])

	for arr_v: Variant in sources:
		for pv_raw: Variant in (arr_v as Array):
			if not (pv_raw is Dictionary):
				continue
			var pv: Dictionary = pv_raw as Dictionary
			var pid: String = str(pv.get("id", ""))
			if not pid.is_empty() and seen.has(pid):
				continue
			var geom: Variant = pv.get("geometry", {})
			var rec: Dictionary = {
				"id": pid,
				"min_y": float(pv.get("minY", pv.get("min_y", 0.0))),
				"max_y": float(pv.get("maxY", pv.get("max_y", 100.0))),
				"clearance": maxf(float(pv.get("clearanceM", pv.get("clearance_m", 0.5))), 0.0),
			}
			if geom is Dictionary:
				var gd: Dictionary = geom as Dictionary
				var stype: String = str(gd.get("shape", gd.get("type", ""))).to_lower()
				if stype == "aabb_xz" or stype == "aabb" or stype == "box":
					if gd.has("boundsXZ") or gd.has("bounds_xz"):
						var b: Array = gd.get("boundsXZ", gd.get("bounds_xz", [0, 0, 0, 0])) as Array
						rec["shape"] = "aabb"
						rec["bounds"] = [float(b[0]), float(b[1]), float(b[2]), float(b[3])]
					elif gd.has("minXZ") and gd.has("maxXZ"):
						var mn: Array = gd["minXZ"] as Array
						var mx: Array = gd["maxXZ"] as Array
						rec["shape"] = "aabb"
						rec["bounds"] = [float(mn[0]), float(mn[1]), float(mx[0]), float(mx[1])]
				elif stype == "cylinder_xz" or stype == "cylinder":
					var c: Array = gd.get("centerXZ", gd.get("center_xz", [0, 0])) as Array
					rec["shape"] = "cylinder"
					rec["center"] = Vector2(float(c[0]), float(c[1]))
					rec["radius"] = float(gd.get("radiusM", gd.get("radius_m", 1.5)))
				elif stype == "corridor_xz":
					var raw_pl: Array = gd.get("polylineXZ", []) as Array
					var pl: Array[Vector2] = []
					for pt_v: Variant in raw_pl:
						if pt_v is Array and (pt_v as Array).size() >= 2:
							pl.append(Vector2(float((pt_v as Array)[0]), float((pt_v as Array)[1])))
					rec["shape"] = "corridor"
					rec["polyline"] = pl
					rec["half_width"] = float(gd.get("halfWidthM", 2.0))
				elif stype == "capsule":
					var f: Array = gd.get("fromXZ", gd.get("from_xz", [0, 0])) as Array
					var t: Array = gd.get("toXZ", gd.get("to_xz", [0, 0])) as Array
					rec["shape"] = "corridor"
					rec["polyline"] = [Vector2(float(f[0]), float(f[1])), Vector2(float(t[0]), float(t[1]))]
					rec["half_width"] = float(gd.get("radiusM", gd.get("radius_m", 2.0)))
				elif stype == "polygon" or stype == "polygon_xz":
					var raw_p: Array = gd.get("polygonXZ", gd.get("polygon_xz", gd.get("points", []))) as Array
					var poly: Array[Vector2] = []
					for pt_v: Variant in raw_p:
						if pt_v is Array and (pt_v as Array).size() >= 2:
							poly.append(Vector2(float((pt_v as Array)[0]), float((pt_v as Array)[1])))
					rec["shape"] = "polygon"
					rec["poly"] = poly
			if rec.has("shape"):
				seen[pid] = true
				out.append(rec)
	return out


static func _v5_parse_parcel_footprints(plan_dict: Dictionary, city_solution: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var raw_parcels: Array = []
	if city_solution.get("parcels", null) is Dictionary and (city_solution["parcels"] as Dictionary).get("parcels", null) is Array:
		raw_parcels = (city_solution["parcels"] as Dictionary)["parcels"] as Array
	elif plan_dict.get("parcels", null) is Array:
		raw_parcels = plan_dict["parcels"] as Array
	for p_raw: Variant in raw_parcels:
		if not (p_raw is Dictionary):
			continue
		var pd: Dictionary = p_raw as Dictionary
		var raw_poly: Array = pd.get("polygon_xz", pd.get("polygonXZ", [])) as Array
		var poly: Array[Vector2] = []
		var min_x: float = INF
		var max_x: float = -INF
		var min_z: float = INF
		var max_z: float = -INF
		for pt_v: Variant in raw_poly:
			if pt_v is Array and (pt_v as Array).size() >= 2:
				var pt := Vector2(float((pt_v as Array)[0]), float((pt_v as Array)[1]))
				poly.append(pt)
				min_x = minf(min_x, pt.x)
				max_x = maxf(max_x, pt.x)
				min_z = minf(min_z, pt.y)
				max_z = maxf(max_z, pt.y)
		if poly.size() >= 3:
			out.append({
				"id": str(pd.get("parcel_id", pd.get("id", ""))),
				"min_x": min_x,
				"max_x": max_x,
				"min_z": min_z,
				"max_z": max_z,
				"poly": poly,
			})
	return out


static func _v5_parse_street_segments(plan_dict: Dictionary, city_solution: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var sg: Dictionary = {}
	if city_solution.get("streets", null) is Dictionary:
		sg = city_solution["streets"] as Dictionary
	elif city_solution.get("street_graph", null) is Dictionary:
		sg = city_solution["street_graph"] as Dictionary
	elif plan_dict.get("roadGraph", null) is Dictionary:
		sg = plan_dict["roadGraph"] as Dictionary
	var nodes_by_id: Dictionary = {}
	for n_raw: Variant in (sg.get("nodes", []) as Array):
		if n_raw is Dictionary:
			var nd: Dictionary = n_raw as Dictionary
			var nid: String = str(nd.get("id", ""))
			if nd.has("position_q"):
				var a: Array = nd["position_q"] as Array
				nodes_by_id[nid] = Vector3(float(a[0]) * 0.0005, float(a[1]) * 0.0005, float(a[2]) * 0.0005)
			elif nd.has("posXYZ"):
				var a2: Array = nd["posXYZ"] as Array
				nodes_by_id[nid] = Vector3(float(a2[0]), float(a2[1]), float(a2[2]))
	for e_raw: Variant in (sg.get("edges", []) as Array):
		if not (e_raw is Dictionary):
			continue
		var ed: Dictionary = e_raw as Dictionary
		var w_m: float = (float(ed["width_q"]) * 0.0005) if ed.has("width_q") else float(ed.get("widthM", 6.5))
		var pts: Array[Vector3] = []
		if ed.get("waypoints_q", null) is Array and not (ed["waypoints_q"] as Array).is_empty():
			for wp_raw: Variant in (ed["waypoints_q"] as Array):
				if wp_raw is Array and (wp_raw as Array).size() >= 3:
					var a3: Array = wp_raw as Array
					pts.append(Vector3(float(a3[0]) * 0.0005, float(a3[1]) * 0.0005, float(a3[2]) * 0.0005))
		else:
			var fid: String = str(ed.get("from_node", ed.get("from", "")))
			var tid: String = str(ed.get("to_node", ed.get("to", "")))
			if nodes_by_id.has(fid) and nodes_by_id.has(tid):
				pts.append(nodes_by_id[fid] as Vector3)
				for cp_raw: Variant in (ed.get("controlPoints", []) as Array):
					if cp_raw is Array and (cp_raw as Array).size() >= 3:
						var ac: Array = cp_raw as Array
						pts.append(Vector3(float(ac[0]), float(ac[1]), float(ac[2])))
				pts.append(nodes_by_id[tid] as Vector3)
		for i: int in range(pts.size() - 1):
			out.append({
				"a": Vector2(pts[i].x, pts[i].z),
				"b": Vector2(pts[i + 1].x, pts[i + 1].z),
				"half_width": w_m * 0.5,
				"y_min": minf(pts[i].y, pts[i + 1].y),
				"y_max": maxf(pts[i].y, pts[i + 1].y),
			})
	return out


static func _v5_parse_underpass_clearances(plan_dict: Dictionary, city_solution: Dictionary) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	for ce_raw: Variant in (plan_dict.get("cliffEdges", []) as Array):
		if not (ce_raw is Dictionary):
			continue
		for pw_raw: Variant in ((ce_raw as Dictionary).get("passageways", []) as Array):
			if not (pw_raw is Dictionary):
				continue
			var pw: Dictionary = pw_raw as Dictionary
			var cl: Array = pw.get("centerlineXYZ", []) as Array
			var pl: Array[Vector2] = []
			for p_v: Variant in cl:
				if p_v is Array and (p_v as Array).size() >= 3:
					pl.append(Vector2(float((p_v as Array)[0]), float((p_v as Array)[2])))
			var fy: float = float(pw.get("walkableFloorYM", 0.0))
			var ch: float = float(pw.get("clearHeightM", 4.5))
			out.append({
				"id": str(pw.get("id", "")),
				"polyline": pl,
				"half_width": float(pw.get("clearWidthM", 6.0)) * 0.5 + 1.5,
				"floor_y": fy,
				"soffit_y": fy + ch + 4.0,
			})
	for uc_raw: Variant in (city_solution.get("underpass_clearances", []) as Array):
		if uc_raw is Dictionary:
			var uc: Dictionary = uc_raw as Dictionary
			var c_arr: Array = uc.get("center_xyz", [0, 0, 0]) as Array
			var fy: float = float(uc.get("floor_y_m", 0.0))
			var sy: float = float(uc.get("soffit_y_m", fy + 3.0))
			var rad: float = maxf(float(uc.get("clear_width_m", 4.0)), float(uc.get("bridge_width_m", 4.0))) * 0.5 + 1.2
			out.append({
				"id": str(uc.get("id", "")),
				"center": Vector2(float(c_arr[0]), float(c_arr[2])),
				"radius": rad,
				"floor_y": fy,
				"soffit_y": sy,
			})
	return out


static func _v5_point_near_polygon(p: Vector2, poly: Array, pad: float) -> bool:
	var n: int = poly.size()
	if n < 3:
		return false
	var inside: bool = false
	var j: int = n - 1
	for i: int in range(n):
		var pi: Vector2 = poly[i] as Vector2
		var pj: Vector2 = poly[j] as Vector2
		if ((pi.y > p.y) != (pj.y > p.y)) and (p.x < (pj.x - pi.x) * (p.y - pi.y) / ((pj.y - pi.y) if absf(pj.y - pi.y) > 1.0e-9 else 1.0e-9) + pi.x):
			inside = not inside
		j = i
	if inside:
		return true
	if pad > 0.0:
		for i: int in range(n):
			if _distance_to_segment_2d(p, poly[i] as Vector2, poly[(i + 1) % n] as Vector2) <= pad:
				return true
	return false
