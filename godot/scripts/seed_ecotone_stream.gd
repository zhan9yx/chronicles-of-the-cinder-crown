extends RefCounted

const Layout = preload("res://scripts/seed_ecotone_layout.gd")
const Plan = preload("res://scripts/seed_wilderness_composition.gd")
const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const RULES_PATH := "res://data/full_catalog_biome_rules.json"
const ENTER_M := [460.0, 155.0]
const LEAVE_M := [548.0, 220.0]
const TIER_LODS := {"low": 2, "medium": 1, "high": 0, "ultra": 0}
const MAX_PROBES_PER_STEP := 48
# Ecology band layers planned per patch layer. Patch layer 0 frames distant
# silhouettes; patch layer 1 holds the dense ground layers near the player and
# replays the canopy only to keep shrubs out of the trunks.
const BAND_LAYERS := [[Plan.Layer.CANOPY, Plan.Layer.LITHIC, Plan.Layer.LOCAL_DETAIL],
	[Plan.Layer.CANOPY, Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER, Plan.Layer.AGRARIAN]]
# Species clump size per band layer, so neighbours share a cohesive palette and
# stay within the < 400 regional MultiMesh draw-batch ceiling without reducing flora density.
const CLUMP_M := [48.0, 48.0, 32.0, 64.0, 48.0, 64.0]
const TRUNK_M := 0.9
const RARITY_WEIGHT := {"unique": 1, "rare": 2, "uncommon": 4, "common": 8}
# Rows that feed the band layers. Embedded natural landmarks keep the knoll
# route below; terrain stamps and landform generators never enter.
const BAND_ROUTES := [["flora", "ecology_cluster", ""], ["biome_wonder", "ecology_cluster", "vegetation_cluster"],
	["biome_wonder", "embedded_landmark", "field_boundary"], ["prop", "socket", "natural_landmark"]]
const ECOTONE_BLEND_THRESHOLD := 0.16
const ECOTONE_SCATTER_THRESHOLD := 0.20
const ECOTONE_SCATTER_GRID_DIM := 8
const ECOTONE_MAX_SCATTER_KEYS_PER_PATCH := 2
const FOREST_UNDERSTORY_MAX_NEW_KEYS_PER_PATCH := 1

# Backward-compatible dynamic delegators for external callers still migrating to
# SeedFloraPolicy.admit() (zero hardcoded blacklist copies; reads SeedWorldgenConfig).
static var NON_CANOPY_FLAT_DISC_OR_SNAG_TREES: Dictionary:
	get:
		return FloraPolicy.legacy_non_canopy_map()
static var BLOSSOM_SHRINE_TREES: Dictionary:
	get:
		return FloraPolicy.species_group_map(&"blossom_shrine_trees")
static var AUTUMN_GROVE_TREES: Dictionary:
	get:
		return FloraPolicy.species_group_map(&"autumn_grove_trees")
const EVERGREEN_TEMPERATE_TREES := {
	"c1_flora_summer_canopy_white_oak": true,
	"c10_bir_tiered_canopy_ancient_oak": true,
	"c10_bir_mossy_old_beech_tree": true,
	"c10_bir_towering_silver_poplar": true,
	"c10_bir_verdant_tulip_poplar": true,
	"c10_bir_buttress_giant_whitebirch": true,
	"c10_bir_twin_trunk_silverbirch": true,
	"c10_bir_vine_draped_ancient_elm": true,
	"c10_bir_woodedge_crooked_locust": true,
	"c10_bir_waterside_weeping_willow": true,
	"eco_can_wetland_willow_roots_dry_bank": true,
	"eco_can_spruce_conifer_tiered_tall": true,
	"eco_can_scots_pine_windswept_crown": true,
}
# Bright ornamental/autumn/tundra shrubs excluded from lowland evergreen emerald understory.
const EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS := {
	"c10_bir_hydrangea_bloom_shrub": true,
	"c10_alp_tundra_purple_heather": true,
	"c10_bir_amber_barberry_thicket": true,
	"c10_bir_purple_elderberry_thicket": true,
	"c10_bir_red_twig_dogwood_shrub": true,
	"c10_bir_witch_hazel_flower_clump": true,
	"c1_flora_dawn_briar_rose_bush": true,
	"c10_bir_wild_briar_rose_hedge": true,
}
const ALPINE_EXCLUDED_UNDERSTORY_SHRUBS := {
	"c10_bir_hydrangea_bloom_shrub": true,
	"c10_bir_amber_barberry_thicket": true,
}

# Verified 3-LOD forest-floor understory cluster candidates batched into existing
# per-patch MultiMesh rows around living tree trunks (strictly bounded batch count).
const FOREST_FLOOR_FERN_CANDIDATES := [
	{"id": "c10_bir_broadleaf_wood_fern_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_fiddlehead_plume_fern", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_leaf_litter_seedpod_mat", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_mottled_saxifrage_rosette", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c1_flora_moonlight_orchid_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_clover_wildflower_sward", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
]
const FOREST_FLOOR_SHRUB_CANDIDATES := [
	{"id": "eco_can_bramble_blackberry_thicket", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_hazelnut_broadleaf_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_blueberry_fruiting_bush", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_woodshade_honeysuckle_bush", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_viburnum_white_bloom_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "mc_node_luminous_herb_cluster", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
]
const FOREST_FLOOR_LOG_BOULDER_CANDIDATES := [
	{"id": "c10_bir_forest_floor_moss_boulder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_bir_mossy_fallen_birch_log", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c5_flr_hollow_fallen_log_bracket_fungi", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "eco_can_fallen_oak_log_bracket_fungi", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c1_flora_amber_chanterelle_cluster", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_fungi_rotting_wood_stump", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_bir_ivy_wrapped_tree_stump", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "eco_can_woodland_fern_moss_mound", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "lf_det_erosion_river_cobble_point_bar", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
]
const ALPINE_FLOOR_UNDERSTORY_CANDIDATES := [
	{"id": "c10_alp_coldwind_tussock_grass", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_creeping_alpine_juniper", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_alp_crevice_snow_lotus", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_hardy_thorn_scrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_alp_highland_rhododendron", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_alp_snow_redberry_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_alp_frostleaf_lingonberry", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_alp_edelweiss_tuft", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_highland_red_moss_meadow", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_snowmelt_green_moss_pad", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_red_moss_boulder_pile", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_alp_frozen_cascade_brook_rock", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_alp_icicle_snag_old_fir", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_juniper_low_rock_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
]
const MISTFEN_FLOOR_UNDERSTORY_CANDIDATES := [
	{"id": "c1_flora_mistfen_glow_cattail_reed", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c5_flr_streamside_cattail_reed_bed", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_cattail_sedge_reed_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_bir_creekbank_sweetflag_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c3_mf_flora_ghost_orchid_indigo_cluster", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c1_flora_moonlight_orchid_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_broadleaf_wood_fern_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_fiddlehead_plume_fern", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c5_flr_hollow_fallen_log_bracket_fungi", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_bir_mossy_fallen_birch_log", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_bir_forest_floor_moss_boulder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
]
const ARID_STEPPE_UNDERSTORY_CANDIDATES := [
	{"id": "c10_dsv_camelthorn_scrub_patch", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_dsv_desert_tamarisk_thicket", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_dsv_cliff_draped_bramble_bush", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_dsv_red_earth_white_thorn", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_dune_marram_grass_tuft_cluster", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_coldwind_tussock_grass", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_alp_hardy_thorn_scrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_highland_heather_gorse_patch", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_steppe_sagebrush_tussock_group", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_juniper_low_rock_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "lf_det_erosion_alluvial_boulder_fan", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_erosion_dry_gully_check_ledge", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_alp_red_moss_boulder_pile", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
]
const VOLCANIC_UNDERSTORY_CANDIDATES := [
	{"id": "eco_can_volcanic_pioneer_fern_cinder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_dsv_fire_moss_basalt_boulder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c10_dsv_porous_pumice_scree_heap", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_volcanic_scoria_boulder_field", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_volcanic_pumice_scree_apron", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_volcanic_obsidian_dyke_outcrop", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_volcanic_basalt_column_cluster", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_hydrothermal_banded_geyserite_apron", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c1_flora_cinnabar_ember_crystal_node", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
]
const COASTAL_UNDERSTORY_CANDIDATES := [
	{"id": "eco_can_coastal_sea_buckthorn_windbent", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "eco_can_dune_marram_grass_tuft_cluster", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "lf_det_coastal_driftwood_tide_line_boulders", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "c11_mhb_trk_reef_crab_shellmiddens", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "eco_can_cattail_sedge_reed_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
]
const SUBTERRANEAN_UNDERSTORY_CANDIDATES := [
	{"id": "c10_udk_fungi_azure_moss_carpet", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c1_flora_azure_spore_parasol_fungus", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_udk_fungi_coral_jade_tuft", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_udk_fungi_lantern_glow_cluster", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_udk_fungi_mist_puffball_mound", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	{"id": "c10_udk_fungi_mycelium_root_rock", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
	{"id": "lf_det_karst_dry_sinkhole_rim_rock", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
]
const MEADOW_WILDFLOWER_CANDIDATES := [
	{"id": "c10_bir_clover_wildflower_sward", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_bluebell_meadow_tuft", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_glade_white_daisy_patch", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_marigold_dandelion_tuft", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_mottled_saxifrage_rosette", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
	{"id": "c10_bir_broadleaf_wood_fern_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
]
const CANONICAL_SUB_BIOME_IDS := [
	"birch_sunlit_grove",
	"ancient_dense_pinewood",
	"mistfen_willow_mire",
	"highland_windswept_larch",
	"alpine_frost_ridge",
	"cinder_charred_thicket",
	"coastal_saltmarsh_harbor",
	"steppe_windgrass_plateau",
	"amber_canyon_badlands",
	"dawncrest_alluvial_farmland",
	"underdark_mycelium_cavern",
	"deepwell_salt_karst_darkriver",
]
const ECOTONE_DEFAULT_SUB_BIOMES := {
	"wildflower_meadow": "dawncrest_alluvial_farmland",
	"whispering_forest": "birch_sunlit_grove",
	"marsh_fen": "mistfen_willow_mire",
	"highland_steppe": "steppe_windgrass_plateau",
	"alpine_snowpeak": "alpine_frost_ridge",
	"terracotta_canyon": "amber_canyon_badlands",
	"coastal_bay": "coastal_saltmarsh_harbor",
	"basalt_gorge": "cinder_charred_thicket",
}
# Curated verified 3-LOD single-part catalog entries for ecotone edge scatter,
# filtered dynamically at runtime against _band_entries so unreviewed or unbaked
# entries can never be instantiated.
const ECOTONE_EDGE_SCATTER_CANDIDATES := {
	"moss_log_fern": [
		{"id": "c10_bir_forest_floor_moss_boulder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "c10_bir_mossy_fallen_birch_log", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "c5_flr_hollow_fallen_log_bracket_fungi", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "eco_can_woodland_fern_moss_mound", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	],
	"alpine_scree": [
		{"id": "c10_alp_coldwind_tussock_grass", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.SLOPE_ALIGNED},
		{"id": "c10_alp_creeping_alpine_juniper", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "lf_det_glacial_alpine_lichen_scree_berm", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "lf_det_glacial_frost_shattered_slate_talus", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "eco_can_juniper_low_rock_shrub", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	],
	"oasis_scrub_rock": [
		{"id": "c10_dsv_camelthorn_scrub_patch", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "c10_dsv_desert_tamarisk_thicket", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "lf_det_erosion_alluvial_boulder_fan", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "eco_can_steppe_sagebrush_tussock_group", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "c10_dsv_cliff_draped_bramble_bush", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	],
	"coastal_driftwood_reed": [
		{"id": "lf_det_coastal_driftwood_tide_line_boulders", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "c5_flr_streamside_cattail_reed_bed", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "eco_can_cattail_sedge_reed_clump", "layer": Plan.Layer.GROUNDCOVER, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
		{"id": "eco_can_coastal_sea_buckthorn_windbent", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	],
	"cinder_ash_basalt": [
		{"id": "c10_dsv_fire_moss_basalt_boulder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "lf_det_volcanic_pumice_scree_apron", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "lf_det_volcanic_scoria_boulder_field", "layer": Plan.Layer.LITHIC, "grounding": Plan.Grounding.EMBEDDED_ROCK},
		{"id": "eco_can_volcanic_pioneer_fern_cinder", "layer": Plan.Layer.UNDERSTORY, "grounding": Plan.Grounding.ROOTED_UPRIGHT},
	],
}

var _host: Node3D
var _root: Node3D
var _hydrator: RefCounted
var _outside: Callable
var _blocked: Callable
var _default_ground: Callable
var _layout := Layout.new()
var _asset_pool: WorldPool
var _world_seed: int
var _groups: Array = [[], []]
var _parts: Dictionary = {}
var _patches: Dictionary = {}
var _queue: Array[Vector3i] = []
var _towns := PackedVector2Array()
var _plantings: Dictionary = {}
var _focus: Vector2
var _tier := ""
var _revision := -1
var _missing: Dictionary = {}
var _band_rows: Dictionary = {}
var _band_entries: Dictionary = {}
var _band_palettes: Dictionary = {}
var _band_missing: Dictionary = {}
var _detail_ids: Dictionary = {}
var _layer_live := [false, false]
var _lattices: Dictionary = {}
var _source := EcoSource.new()
var _telemetry: Dictionary = {}
var _active_batch_nodes: Dictionary = {} # instance_id: int -> MultiMeshInstance3D
var _active_macro_batch_ids: Dictionary = {} # instance_id: int -> true
var _store_headless_transform_meta: bool = false
var _sub_biomes: Dictionary = {}
var _belt_to_sub_biomes: Dictionary = {}
var _biome_aliases: Dictionary = {}
var _atlas_belts: Array = []
var _belt_cell_cache: Dictionary = {}
var _sub_biomes_loaded: bool = false


## Terrain and clearance facts for the band planner, read from the streamed
## ground sampler, the blended climate layout and the regional atlas.
class EcoSource extends RefCounted:
	const ROAD_CELL_M := 64.0
	const ROAD_REACH_M := 16.0
	var sample: Callable
	var outside: Callable
	var layout: RefCounted
	var roads: Dictionary = {}
	var rivers: Dictionary = {}
	var settlements: Array[Dictionary] = []
	var cache: Dictionary = {}

	func configure(atlas: Dictionary, seed_value: int, climate_layout: RefCounted, outside_test: Callable) -> void:
		layout = climate_layout
		outside = outside_test
		roads = _index_lines(atlas.get("roads", []))
		rivers = _index_lines(atlas.get("rivers", []))
		settlements.clear()
		cache.clear()
		for site: Dictionary in atlas.get("sites", []):
			if not site.get("kind") in ["town", "capital"]:
				continue
			var center := Vector2(float(site.x), float(site.z))
			# Parcels square up with the nearest approach road.
			var axis := Vector2.RIGHT.rotated(TAU * Plan.eco_unit(seed_value, str(site.id).hash(), 0, 71))
			var best := 400.0
			for road: Dictionary in atlas.get("roads", []):
				for i in range(1, road.points.size()):
					var a := Vector2(road.points[i - 1][0], road.points[i - 1][1])
					var b := Vector2(road.points[i][0], road.points[i][1])
					var d := Geometry2D.get_closest_point_to_segment(center, a, b).distance_to(center)
					if d < best and a.distance_to(b) > 0.01:
						best = d
						axis = a.direction_to(b)
			if axis.x < 0.0 or (axis.x == 0.0 and axis.y < 0.0):
				axis = -axis
			settlements.append({"center": center, "radius": float(site.get("radius_m", 60.0)),
				"kind": Plan.Settlement.CAPITAL if site.kind == "capital" else Plan.Settlement.TOWN,
				"key": str(site.id).hash() & 0xffff, "axis": axis})

	func _index_lines(lines: Array) -> Dictionary:
		var cells := {}
		for line: Dictionary in lines:
			var half := 0.5 * float(line.get("width_m", 4.0))
			for i in range(1, line.points.size()):
				var a := Vector2(line.points[i - 1][0], line.points[i - 1][1])
				var b := Vector2(line.points[i][0], line.points[i][1])
				var lo := (Vector2(minf(a.x, b.x), minf(a.y, b.y)) - Vector2.ONE * (half + ROAD_REACH_M)) / ROAD_CELL_M
				var hi := (Vector2(maxf(a.x, b.x), maxf(a.y, b.y)) + Vector2.ONE * (half + ROAD_REACH_M)) / ROAD_CELL_M
				for z in range(floori(lo.y), floori(hi.y) + 1):
					for x in range(floori(lo.x), floori(hi.x) + 1):
						var key := Vector2i(x, z)
						if not cells.has(key):
							cells[key] = []
						cells[key].append([a, b, half])
		return cells

	func _clearance(cells: Dictionary, point: Vector2) -> float:
		var best := Plan.ECO_FAR_M
		for segment: Array in cells.get(Vector2i((point / ROAD_CELL_M).floor()), []):
			var d := Geometry2D.get_closest_point_to_segment(point, segment[0], segment[1]).distance_to(point)
			best = minf(best, d - float(segment[2]))
		return best

	func terrain(_seed_value: int, x: float, z: float) -> Dictionary:
		var key := Vector2(x, z)
		if cache.has(key):
			return cache[key]
		var point := Vector2(x, z)
		var ground: Dictionary = sample.call(x, z)
		if ground.get("pending", false):
			return {"pending": true}
		if not is_finite(float(ground.get("height_m", NAN))):
			ground = ground.duplicate()
			ground.height_m = 0.0
		if not is_finite(float(ground.get("water_surface_y_m", NAN))):
			ground = ground.duplicate()
			ground.water_surface_y_m = -1000.0
		var site := Plan.eco_runtime_site(point, ground, layout.weights_at(point), Layout.BIOMES, {}, 0.0)
		# Only lattice nodes are shared between chunks; slot probes are unique.
		if fmod(x, Plan.ECO_LATTICE_M) == 0.0 and fmod(z, Plan.ECO_LATTICE_M) == 0.0:
			if cache.size() > 60000:
				cache.clear()
			cache[key] = site
		return site

	func context(_seed_value: int, x: float, z: float) -> Dictionary:
		var point := Vector2(x, z)
		var result := Plan.eco_remote_context()
		result.paved = not outside.call(point)
		result.road = _clearance(roads, point)
		result.water = _clearance(rivers, point)
		var best := Plan.ECO_FAR_M
		for site: Dictionary in settlements:
			var clearance: float = point.distance_to(site.center) - float(site.radius)
			if clearance < best:
				best = clearance
				result.settlement = clearance
				result.settlement_kind = site.kind
				result.sx = site.center.x
				result.sz = site.center.y
				result.settlement_key = site.key
				result.axis_x = site.axis.x
				result.axis_z = site.axis.y
		return result


func _init() -> void:
	_store_headless_transform_meta = _detect_headless_dummy_renderer()
	_reset_telemetry()


static func _detect_headless_dummy_renderer() -> bool:
	return (
		RenderingServer.get_rendering_device() == null
		and (OS.has_feature("headless") or DisplayServer.get_name().to_lower() == "headless")
	)


func set_store_headless_transform_meta(enabled: bool) -> void:
	_store_headless_transform_meta = enabled


func configure(host: Node3D, atlas: Dictionary, seed_value: int, hydrator: RefCounted,
		ground: Callable, outside: Callable, blocked: Callable, climate: Callable,
		plantings: Array[Dictionary], pool: WorldPool = null) -> void:
	clear()
	_store_headless_transform_meta = _detect_headless_dummy_renderer()
	_host = host
	_hydrator = hydrator
	_asset_pool = pool if pool != null else WorldPool.shared()
	_world_seed = seed_value
	_outside = outside
	_blocked = blocked
	_default_ground = ground
	_layout.configure(atlas, seed_value, climate if climate.is_valid() else ground)
	_source.configure(atlas, seed_value, _layout, outside)
	_parts.clear()
	_groups = [[], []]
	_plantings.clear()
	_missing.clear()
	_band_missing.clear()
	_band_rows.clear()
	_band_entries.clear()
	_band_palettes.clear()
	_detail_ids.clear()
	_lattices.clear()
	_towns.clear()
	_atlas_belts = (atlas.get("belts", []) as Array).duplicate(true)
	_belt_cell_cache.clear()
	_load_sub_biome_rules()
	_reset_telemetry()
	for site: Dictionary in atlas.get("sites", []):
		if site.kind == "town":
			_towns.append(Vector2(site.x, site.z))
	for planting: Dictionary in plantings:
		var cell := Layout.cell_of(planting.point)
		var key := Vector3i(cell.x, cell.y, 0 if planting.role == "orchard" else 1)
		if not _plantings.has(key):
			_plantings[key] = []
		_plantings[key].append(planting)
	_read_world_pool()
	_read_band_pool()
	for layer in 2:
		_layer_live[layer] = not _groups[layer].is_empty()
		for band: int in BAND_LAYERS[layer]:
			# The canopy replay of patch layer 1 never draws by itself.
			if _band_rows.has(band) and not (layer == 1 and band == Plan.Layer.CANOPY):
				_layer_live[layer] = true


func _load_sub_biome_rules() -> void:
	if _sub_biomes_loaded:
		return
	_sub_biomes_loaded = true
	_sub_biomes.clear()
	_belt_to_sub_biomes.clear()
	_biome_aliases.clear()
	if not FileAccess.file_exists(RULES_PATH):
		return
	var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(RULES_PATH))
	if not (parsed is Dictionary):
		return
	var doc: Dictionary = parsed as Dictionary
	var aliases_v: Variant = doc.get("biome_aliases", {})
	if aliases_v is Dictionary:
		_biome_aliases = (aliases_v as Dictionary).duplicate(true)
	var subs_v: Variant = doc.get("sub_biomes", {})
	if not (subs_v is Dictionary):
		return
	_sub_biomes = (subs_v as Dictionary).duplicate(true)
	for sb_k: Variant in _sub_biomes.keys():
		var sb_id: String = str(sb_k)
		var sb: Dictionary = _sub_biomes[sb_k] as Dictionary
		for belt_v: Variant in (sb.get("belt_ids", []) as Array):
			var belt_id: String = str(belt_v).strip_edges().to_lower()
			if belt_id.is_empty():
				continue
			if not _belt_to_sub_biomes.has(belt_id):
				_belt_to_sub_biomes[belt_id] = []
			(_belt_to_sub_biomes[belt_id] as Array).append(sb_id)


func resolve_sub_biome_id(belt_id: String, biome_id: String, elevation_m: float = 0.0, canopy_density: float = 0.0) -> String:
	_load_sub_biome_rules()
	if _sub_biomes.is_empty():
		return ""
	var norm_belt: String = belt_id.strip_edges().to_lower()
	var norm_biome: String = biome_id.strip_edges().to_lower()
	if norm_belt == "copper_uplands" and _sub_biomes.has("cinder_charred_thicket"):
		return "cinder_charred_thicket"
	var macro_biome: String = str(_biome_aliases.get(norm_biome, norm_biome))
	var candidates: Array = []
	if not norm_belt.is_empty() and _belt_to_sub_biomes.has(norm_belt):
		candidates = (_belt_to_sub_biomes[norm_belt] as Array).duplicate()
	for sb_k: Variant in _sub_biomes.keys():
		var sb_id: String = str(sb_k)
		if sb_id in candidates:
			continue
		var sb: Dictionary = _sub_biomes[sb_k] as Dictionary
		if str(sb.get("macro_biome", "")) == macro_biome:
			candidates.append(sb_id)
	if candidates.is_empty():
		return ""
	var best_id: String = ""
	var best_score: float = -1000.0
	for sb_id_v: Variant in candidates:
		var sb_id: String = str(sb_id_v)
		var sb: Dictionary = _sub_biomes[sb_id] as Dictionary
		var score: float = 0.0
		var belts: Array = sb.get("belt_ids", []) as Array
		if not norm_belt.is_empty() and norm_belt in belts:
			score += 10.0
		if str(sb.get("macro_biome", "")) == macro_biome:
			score += 4.0
		var elev_band: Array = sb.get("elevation_band_m", []) as Array
		if elev_band.size() >= 2:
			var lo_e: float = float(elev_band[0])
			var hi_e: float = float(elev_band[1])
			if elevation_m >= lo_e and elevation_m <= hi_e:
				score += 2.0
			else:
				score -= minf(minf(absf(elevation_m - lo_e), absf(elevation_m - hi_e)) / 80.0, 2.5)
		var c_band: Array = sb.get("canopy_density_range", []) as Array
		if c_band.size() >= 2:
			var lo_c: float = float(c_band[0])
			var hi_c: float = float(c_band[1])
			if canopy_density >= lo_c and canopy_density <= hi_c:
				score += 1.5
			else:
				score -= minf(absf(canopy_density - lo_c), absf(canopy_density - hi_c)) * 2.0
		if score > best_score:
			best_score = score
			best_id = sb_id
	return best_id


func get_sub_biome_profile(sub_biome_id: String) -> Dictionary:
	_load_sub_biome_rules()
	if not _sub_biomes.has(sub_biome_id):
		return {}
	return (_sub_biomes[sub_biome_id] as Dictionary).duplicate(true)


## Returns layered ecology cluster profiles across all 12 canonical sub-biomes
## (sourced from full_catalog_biome_rules.json ecology_layers + verified cluster defaults).
func get_sub_biome_ecology_cluster_profiles() -> Dictionary:
	_load_sub_biome_rules()
	var out: Dictionary = {}
	for sb_id: String in CANONICAL_SUB_BIOME_IDS:
		var rule: Dictionary = _sub_biomes.get(sb_id, {}) as Dictionary
		var eco: Dictionary = rule.get("ecology_layers", {}) as Dictionary
		out[sb_id] = {
			"sub_biome_id": sb_id,
			"macro_biome": str(rule.get("macro_biome", "")),
			"layer1_canopy": (eco.get("layer1_canopy", []) as Array).duplicate(),
			"layer2_midstory": (eco.get("layer2_midstory", []) as Array).duplicate(),
			"layer3_groundcover": (eco.get("layer3_groundcover", []) as Array).duplicate(),
			"layer4_deadwood_lithic": (eco.get("layer4_deadwood_lithic", []) as Array).duplicate(),
			"layer_density_targets": (eco.get("layer_density_targets", {}) as Dictionary).duplicate(true),
			"cluster_candidates": _sub_biome_cluster_candidates(sb_id, 0),
		}
	return out


func _sub_biome_cluster_candidates(sub_biome_id: String, ring_i: int) -> Array:
	match sub_biome_id:
		"mistfen_willow_mire":
			return MISTFEN_FLOOR_UNDERSTORY_CANDIDATES
		"highland_windswept_larch", "alpine_frost_ridge":
			return ALPINE_FLOOR_UNDERSTORY_CANDIDATES
		"cinder_charred_thicket":
			return VOLCANIC_UNDERSTORY_CANDIDATES
		"coastal_saltmarsh_harbor":
			return COASTAL_UNDERSTORY_CANDIDATES
		"steppe_windgrass_plateau", "amber_canyon_badlands":
			return ARID_STEPPE_UNDERSTORY_CANDIDATES
		"underdark_mycelium_cavern", "deepwell_salt_karst_darkriver":
			return SUBTERRANEAN_UNDERSTORY_CANDIDATES
		"dawncrest_alluvial_farmland":
			if ring_i == 0 or ring_i == 3:
				return MEADOW_WILDFLOWER_CANDIDATES
			elif ring_i == 1:
				return FOREST_FLOOR_SHRUB_CANDIDATES
			return FOREST_FLOOR_LOG_BOULDER_CANDIDATES
		_:
			if ring_i == 0 or ring_i == 3:
				return FOREST_FLOOR_FERN_CANDIDATES
			elif ring_i == 1:
				return FOREST_FLOOR_SHRUB_CANDIDATES
			return FOREST_FLOOR_LOG_BOULDER_CANDIDATES


func _resolve_belt_id_at(point: Vector2) -> String:
	if _atlas_belts.is_empty():
		return ""
	var cell := Vector2i((point / 32.0).floor())
	if _belt_cell_cache.has(cell):
		return str(_belt_cell_cache[cell])
	if _belt_cell_cache.size() > 10000:
		_belt_cell_cache.clear()
	var belt_info: Dictionary = Plan.resolve_biome_belt(point, {"belts": _atlas_belts}, "")
	var belt_id: String = str(belt_info.get("belt_id", "")).strip_edges().to_lower()
	_belt_cell_cache[cell] = belt_id
	return belt_id


func _band_canopy_density_hint(band_id: int) -> float:
	match band_id:
		Plan.Band.FOREST_INTERIOR:
			return 0.78
		Plan.Band.RIPARIAN:
			return 0.48
		Plan.Band.WOODLAND_EDGE:
			return 0.36
		Plan.Band.TREELINE:
			return 0.24
		_:
			return 0.12


static func _empty_transition_pair_counts() -> Dictionary:
	var out: Dictionary = {}
	for pair_id: String in Layout.TRANSITION_PAIR_IDS:
		out[pair_id] = 0
	return out


func _reset_telemetry() -> void:
	_telemetry = {"placed_by_layer": [0, 0, 0, 0, 0, 0], "slots_by_layer": [0, 0, 0, 0, 0, 0], "bands": {},
		"habitats": {}, "sub_biomes": {}, "unadmitted": {}, "rejected": {"paved": 0, "blocked": 0, "unadmitted": 0, "spacing": 0, "dry_site": 0,
			"floating": 0, "wet": 0, "plan_floating": 0, "plan_slope": 0, "plan_wet": 0},
		"chunks_planned": 0, "max_base_gap_m": -INF, "max_slope_deg": 0.0, "macro_rows_rejected": 0,
		"macro_diorama_blocked": 0, "multimesh_created": 0, "multimesh_freed": 0, "multimesh_reused": 0, "patches_unloaded": 0,
		"transition_pairs": _empty_transition_pair_counts(), "blended_flora_instances": 0, "edge_scatter_instances": 0,
		"forest_understory_instances": 0, "flat_disc_trees_filtered": 0,
		"palette_zones": {}, "canopy_scale_min": INF, "canopy_scale_max": 0.0}


func _read_world_pool() -> void:
	if _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
		return
	var groups := {}
	# Legacy routes keep the authored settlement plantings and the one-per-
	# district knoll landmarks. Wild flora is owned by the ecology bands.
	for route: Array in [["flora", "ecology_cluster"], ["biome_wonder", "ecology_cluster"],
			["biome_wonder", "embedded_landmark"]]:
		var query := {"category": route[0], "mode": route[1], "surface": "ground", "alignment": "upright"}
		for row: Dictionary in _asset_pool.query_candidates(query):
			if Plan.eco_catalog_class(row) == "macro_diorama":
				_telemetry.macro_rows_rejected += 1
				continue
			var entry := _mesh_entry(row)
			if entry.is_empty():
				continue
			var tags: Dictionary = row.world
			if route[1] == "embedded_landmark" and ("wilderness" in tags.zones or "universal" in tags.zones):
				_add_group_entry(groups, query, tags, entry, "wilderness", "")
			if route[1] == "ecology_cluster" and "rural_outskirts" in tags.zones:
				match tags.role:
					"tree":
						if FloraPolicy.is_in_group(StringName(entry.id), &"flat_disc_saplings") \
								or FloraPolicy.is_in_group(StringName(entry.id), &"deadwood_snags") \
								or FloraPolicy.is_in_group(StringName(entry.id), &"volcanic_charred_snags"):
							continue
						_add_group_entry(groups, query, tags, entry, "rural_outskirts", "orchard")
					"shrub":
						_add_group_entry(groups, query, tags, entry, "rural_outskirts", "hedge")
	var keys := groups.keys()
	keys.sort()
	for key: String in keys:
		var group: Dictionary = groups[key]
		_groups[group.layer].append(group)


func _read_band_pool() -> void:
	if _hydrator == null or not _hydrator.has_method("get_formal_asset_metadata"):
		return
	for route: Array in BAND_ROUTES:
		var query := {"category": route[0], "mode": route[1]}
		if not str(route[2]).is_empty():
			query.role = route[2]
		for row: Dictionary in _asset_pool.query_candidates(query):
			var id := str(row.get("assetId", ""))
			var kind := Plan.eco_catalog_class(row)
			if kind == "macro_diorama":
				_telemetry.macro_rows_rejected += 1
				continue
			if route[0] == "prop" and kind != "local_detail":
				continue
			var tags: Dictionary = row.get("world", {})
			var role := str(tags.get("role", ""))
			var surface := str(tags.get("placement", {}).get("surface", ""))
			if not (surface in ["ground", "rock"] or (surface == "water" and role == "aquatic_plant")):
				continue
			var layers: Array = []
			if kind == "local_detail":
				layers = [Plan.Layer.LITHIC, Plan.Layer.LOCAL_DETAIL]
			elif Plan.eco_layer_for_row(row) >= 0:
				layers = [Plan.eco_layer_for_row(row)]
				# Pasture margins between parcels are sown with the same grasses.
				if role == "grass" and kind == "flora":
					layers.append(Plan.Layer.AGRARIAN)
			var zones: Array = tags.get("zones", [])
			var wild := "wilderness" in zones or "universal" in zones
			var rural := "rural_outskirts" in zones or "settlement_edge" in zones
			layers = layers.filter(func(layer: int) -> bool:
				return wild or (rural and layer == Plan.Layer.AGRARIAN))
			if layers.is_empty():
				continue
			if FloraPolicy.is_wild_excluded_urban_farm_prop(StringName(id)):
				continue
			if Plan.Layer.CANOPY in layers and (
				FloraPolicy.is_in_group(StringName(id), &"flat_disc_saplings")
				or FloraPolicy.is_in_group(StringName(id), &"deadwood_snags")
			):
				layers = layers.filter(func(layer: int) -> bool: return layer != Plan.Layer.CANOPY)
				_telemetry.flat_disc_trees_filtered = int(_telemetry.flat_disc_trees_filtered) + 1
				if layers.is_empty():
					continue
			if kind == "local_detail":
				_detail_ids[id] = true
			var entry := _band_entries.get(id, {}).get("entry", {}) as Dictionary
			if entry.is_empty():
				entry = _mesh_entry(row)
				if entry.is_empty():
					continue
				entry.rooted = tags.get("integration", {}).get("baseProfile") == "root"
				var slope_max: Variant = tags.get("placement", {}).get("slopeMaxDeg")
				entry.max_slope = minf(float(slope_max), 32.0) if slope_max != null else 32.0
				_band_entries[id] = {"entry": entry, "row": row,
					"weight": int(RARITY_WEIGHT.get(str(tags.get("rarity", "common")), 8))}
			for layer: int in layers:
				if not _band_rows.has(layer):
					_band_rows[layer] = {}
				var ids: PackedStringArray = _band_rows[layer].get(role, PackedStringArray())
				if not ids.has(id):
					ids.append(id)
					ids.sort()
				_band_rows[layer][role] = ids


func _record_missing(id: String, reason: String) -> void:
	if _detail_ids.has(id):
		_band_missing[id] = reason
	else:
		_missing[id] = reason


func _mesh_entry(row: Dictionary) -> Dictionary:
	var id: String = row.assetId
	var meta: Dictionary = _hydrator.call("get_formal_asset_metadata", id)
	var rejection := _asset_pool.bake_rejection(row, meta)
	if not rejection.is_empty():
		if rejection == "landform_recipe":
			_telemetry.macro_rows_rejected += 1
		_record_missing(id, rejection)
		return {}
	# The generic exporter may keep a single mesh to meet a file size cap.
	# Its sidecar still lists all candidate LODs, not just the resident one.
	if meta.get("lodDowngradeReason"):
		_record_missing(id, "incomplete_streaming_lods")
		return {}
	var min_bound: Dictionary = meta.get("bounds", {}).get("min", {})
	var max_bound: Dictionary = meta.get("bounds", {}).get("max", {})
	if not min_bound.has_all(["x", "y", "z"]) or not max_bound.has_all(["x", "z"]):
		_record_missing(id, "missing_support_bounds")
		return {}
	var min_y := float(min_bound.y)
	var rect := Rect2(Vector2(float(min_bound.x), float(min_bound.z)),
		Vector2(float(max_bound.x) - float(min_bound.x), float(max_bound.z) - float(min_bound.z)))
	if (not is_finite(min_y) or not rect.position.is_finite() or not rect.size.is_finite()
			or rect.size.x <= 0.0 or rect.size.y <= 0.0):
		_record_missing(id, "invalid_support_bounds")
		return {}
	var size := Vector3(row.boundsM[0], row.boundsM[1], row.boundsM[2])
	var lod_vertices := [0, 0, 0]
	for lod: Dictionary in meta.get("lods", []):
		var index := ["LOD0", "LOD1", "LOD2"].find(lod.get("name", ""))
		if index >= 0:
			lod_vertices[index] = int(lod.get("vertexCount", 0))
	return {"id": id, "category": row.category, "min_y": min_y, "size": size,
		"rect": rect, "lod_vertices": lod_vertices}


func _add_group_entry(groups: Dictionary, query: Dictionary, tags: Dictionary,
		entry: Dictionary, zone: String, cultivated: String) -> void:
	var placement: Dictionary = tags.placement
	var landmark: bool = query.mode == "embedded_landmark"
	var tall: bool = entry.size.y >= 2.5
	var layer := 0 if landmark or tall or cultivated == "orchard" else 1
	if cultivated == "hedge":
		layer = 1
	var spacing := float(placement.minSpacingM) if placement.minSpacingM != null else 0.0
	var step := Layout.grid_step(entry.size, spacing)
	var key := "%s/%s/%s/%s/%d/%d" % [query.category, query.mode, tags.role, cultivated, layer, step]
	if not groups.has(key):
		var filters := query.duplicate()
		filters.merge({"role": tags.role, "zone": zone})
		groups[key] = {"key": key, "query": filters, "layer": layer, "step": step,
			"landmark": landmark, "cultivated": cultivated, "role": tags.role,
			"salt": key.hash() & 0x7fffffff, "entries": {}, "biomes": {}}
	var group: Dictionary = groups[key]
	var candidate := entry.duplicate()
	var default_slope := 25.0 if not cultivated.is_empty() else 32.0
	candidate.max_slope = minf(default_slope, float(placement.slopeMaxDeg)) if placement.slopeMaxDeg != null else default_slope
	candidate.spacing = spacing
	candidate.rooted = tags.integration.baseProfile == "root"
	group.entries[entry.id] = candidate
	for biome: String in tags.biomes:
		if not group.biomes.has(biome):
			group.biomes[biome] = PackedStringArray()
		var ids: PackedStringArray = group.biomes[biome]
		ids.append(entry.id)
		group.biomes[biome] = ids


func enabled() -> bool:
	return _layer_live[0] or _layer_live[1]


func clear() -> void:
	for patch: Dictionary in _patches.values():
		_release_batches(patch)
	if not _patches.is_empty():
		_telemetry.patches_unloaded += _patches.size()
	if is_instance_valid(_root):
		_root.free()
	_root = null
	_patches.clear()
	_active_batch_nodes.clear()
	_active_macro_batch_ids.clear()
	_belt_cell_cache.clear()
	_queue.clear()
	_revision = -1


func _release_batches(patch: Dictionary) -> void:
	for batch: Dictionary in patch.batches.values():
		for node_v: Variant in batch.nodes:
			if node_v is MultiMeshInstance3D:
				_unregister_batch_node(node_v as MultiMeshInstance3D)
		_telemetry.multimesh_freed += batch.nodes.size()


func _register_batch_node(node: MultiMeshInstance3D, entry_id: String) -> void:
	if node == null or not is_instance_valid(node):
		return
	var iid: int = node.get_instance_id()
	_active_batch_nodes[iid] = node
	var row: Dictionary = _band_entries.get(entry_id, {}).get("row", {})
	if row.is_empty() and _asset_pool != null:
		row = _asset_pool.get_entry(entry_id)
	var is_macro: bool = (
		Plan.eco_catalog_class(row) == "macro_diorama"
		or (_asset_pool != null and _asset_pool.world_mesh_route(entry_id) == "landform_recipe")
	)
	if is_macro:
		_active_macro_batch_ids[iid] = true
	else:
		_active_macro_batch_ids.erase(iid)


func _unregister_batch_node(node: MultiMeshInstance3D) -> void:
	if node == null:
		return
	var iid: int = node.get_instance_id()
	_active_batch_nodes.erase(iid)
	_active_macro_batch_ids.erase(iid)


func _patch_distance(key: Vector3i) -> float:
	var center := (Vector2(key.x, key.y) + Vector2(0.5, 0.5)) * Layout.CELL_M
	return _focus.distance_to(center)


## Nearest distance from `_focus` to the 128m x 128m patch AABB so foreground
## shrubs, boulders, and trees near a patch edge never drop to coarse LOD1/LOD2.
func _patch_edge_distance(key: Vector3i) -> float:
	var lo := Vector2(key.x, key.y) * Layout.CELL_M
	var hi := lo + Vector2(Layout.CELL_M, Layout.CELL_M)
	var nearest := Vector2(clampf(_focus.x, lo.x, hi.x), clampf(_focus.y, lo.y, hi.y))
	return _focus.distance_to(nearest)


## Keeps wild shrubs, boulders, groundcover & trees at crisp micro-voxel scale
## matching our buildings and fences (downscales oversized 3-5m `eco_can_*`/`lf_det_*`
## clusters so their effective voxel pitch matches ~0.025-0.04m micro-voxel craft).
static func _microvoxel_proportion_scale(entry: Dictionary, layer: int, raw_scale: float, cultivated: bool = false) -> float:
	if cultivated:
		return raw_scale
	var sz: Vector3 = entry.get("size", Vector3.ONE) as Vector3
	var horiz: float = maxf(sz.x, sz.z)
	var height: float = maxf(sz.y, 0.1)
	var norm: float = 1.0
	if layer == Plan.Layer.UNDERSTORY:
		if horiz > 1.85:
			norm = minf(norm, 1.72 / horiz)
		if height > 1.40:
			norm = minf(norm, 1.24 / height)
		return clampf(raw_scale * norm, 0.36, 0.94)
	elif layer == Plan.Layer.LITHIC or layer == Plan.Layer.LOCAL_DETAIL:
		if horiz > 2.00:
			norm = minf(norm, 1.82 / horiz)
		if height > 1.25:
			norm = minf(norm, 1.12 / height)
		return clampf(raw_scale * norm, 0.36, 0.92)
	elif layer == Plan.Layer.GROUNDCOVER:
		if horiz > 1.65:
			norm = minf(norm, 1.38 / horiz)
		if height > 1.15:
			norm = minf(norm, 0.96 / height)
		return clampf(raw_scale * norm, 0.42, 0.88)
	elif layer == Plan.Layer.CANOPY:
		return clampf(raw_scale, 0.68, 1.36)
	return raw_scale


## O(1) signature tracking terrain revision + host exclusion/reservation counts so
## `_prune_newly_blocked_poses()` only runs when exclusions actually change (zero per-frame scan).
func _current_exclusion_signature() -> int:
	if _host == null or not is_instance_valid(_host):
		return _revision
	var ex_v: Variant = _host.get("_terrain_exclusions")
	var lot_v: Variant = _host.get("_lot_reservations")
	var ex_cnt: int = (ex_v as Array).size() if ex_v is Array else 0
	var lot_cnt: int = (lot_v as Dictionary).size() if lot_v is Dictionary else 0
	return (_revision << 20) ^ (ex_cnt * 131 + lot_cnt)


## Dynamically prunes existing non-cultivated poses in near already-planned patches
## whenever a newly spawned hamlet, road, or monster lair enters `_blocked` after planning.
func _prune_newly_blocked_poses(key: Vector3i, patch: Dictionary) -> void:
	if not patch.planned or not _blocked.is_valid() or not _default_ground.is_valid():
		return
	var origin: Vector2 = patch.origin as Vector2
	for id: String in patch.batches.keys():
		var batch: Dictionary = patch.batches[id] as Dictionary
		if bool(batch.get("cultivated", false)) or bool(batch.get("landmark", false)):
			continue
		var poses: Array = batch.get("poses", []) as Array
		if poses.is_empty():
			continue
		var entry: Dictionary = batch.entry
		var rect: Rect2 = entry.rect
		var base_r: float = rect.position.abs().max(rect.end.abs()).length()
		var kept: Array = []
		var pruned: bool = false
		for p_rec_v: Variant in poses:
			var p_rec: Dictionary = p_rec_v as Dictionary
			var xf: Transform3D = p_rec.pose as Transform3D
			var sc_est: float = maxf(xf.basis.get_scale().x, 0.4)
			var world_pt := Vector2(origin.x + xf.origin.x, origin.y + xf.origin.z)
			var b_margin: float = maxf(base_r * sc_est + 1.25, 1.5)
			var res: int = int(_blocked.call(world_pt, b_margin, false, _default_ground))
			if res > 0:
				pruned = true
			else:
				kept.append(p_rec)
		if pruned:
			batch.poses = kept
			if kept.is_empty():
				for ex_n_v: Variant in (batch.nodes as Array):
					if ex_n_v is MultiMeshInstance3D and is_instance_valid(ex_n_v):
						var ex_mmi: MultiMeshInstance3D = ex_n_v as MultiMeshInstance3D
						_unregister_batch_node(ex_mmi)
						if ex_mmi.get_parent() != null:
							ex_mmi.get_parent().remove_child(ex_mmi)
						ex_mmi.free()
						_telemetry.multimesh_freed += 1
				batch.nodes = []
				batch.visible_count = 0
				batch.lod = -1
				patch.refresh.erase(id)
			else:
				batch.lod = -1
				patch.refresh[id] = true
				if not _queue.has(key):
					_queue.append(key)


func update(focus: Vector2, tier: String, revision: int) -> void:
	if not enabled():
		return
	if not _outside.call(focus) and not _outside.call(focus + Vector2(415.0, 0.0)) \
			and not _outside.call(focus - Vector2(415.0, 0.0)) \
			and not _outside.call(focus + Vector2(0.0, 415.0)) \
			and not _outside.call(focus - Vector2(0.0, 415.0)):
		clear()
		return
	_focus = focus
	_tier = tier.to_lower()
	if _revision != revision:
		clear()
		# Terrain edits invalidate the sampled lattices and their supports.
		_lattices.clear()
		_source.cache.clear()
		_revision = revision
	_layout.trim(focus, LEAVE_M[0] + Layout.CELL_M * 2.0)
	for chunk: Vector2i in _lattices.keys():
		var center := (Vector2(chunk) + Vector2(0.5, 0.5)) * Plan.ECO_CHUNK_M
		if _focus.distance_to(center) > LEAVE_M[0] + Layout.CELL_M:
			_lattices.erase(chunk)
	if _band_palettes.size() > 20000:
		_band_palettes.clear()
	var excl_sig: int = _current_exclusion_signature()
	for key: Vector3i in _patches.keys():
		var patch: Dictionary = _patches[key]
		if _patch_distance(key) > LEAVE_M[key.z]:
			_release_batches(patch)
			_telemetry.patches_unloaded += 1
			patch.root.free()
			_patches.erase(key)
			continue
		var distance := _patch_distance(key)
		var edge_dist := _patch_edge_distance(key)
		if edge_dist <= 185.0 and patch.planned and int(patch.get("pruned_excl_sig", -1)) != excl_sig:
			_prune_newly_blocked_poses(key, patch)
			patch["pruned_excl_sig"] = excl_sig
		for id: String in patch.batches:
			var batch: Dictionary = patch.batches[id]
			if batch.poses.is_empty():
				continue
			if _batch_lod(batch, edge_dist) != batch.lod:
				patch.refresh[id] = true
			else:
				patch.refresh.erase(id)
				_set_visible_count(batch, distance)
		if not patch.refresh.is_empty() and not _queue.has(key):
			_queue.append(key)
	_queue = _queue.filter(func(key: Vector3i) -> bool: return _patches.has(key))
	var origin := Layout.cell_of(focus)
	var reach := ceili(ENTER_M[0] / Layout.CELL_M)
	for y in range(origin.y - reach, origin.y + reach + 1):
		for x in range(origin.x - reach, origin.x + reach + 1):
			for layer in _groups.size():
				var key := Vector3i(x, y, layer)
				if _layer_live[layer] and not _patches.has(key) and _patch_distance(key) <= ENTER_M[layer]:
					_new_patch(key)
	_queue.sort_custom(func(a: Vector3i, b: Vector3i) -> bool:
		# Frame the near settlement first, then fill sparse distant silhouettes.
		var da := _patch_distance(a) + (40.0 if a.z == 1 else 0.0)
		var db := _patch_distance(b) + (40.0 if b.z == 1 else 0.0)
		if not is_equal_approx(da, db):
			return da > db
		if a.x != b.x:
			return a.x > b.x
		if a.y != b.y:
			return a.y > b.y
		return a.z > b.z)


func _new_patch(key: Vector3i) -> void:
	if not is_instance_valid(_root):
		_root = Node3D.new()
		_root.name = "Ecotone"
		_host.add_child(_root)
	var holder := Node3D.new()
	holder.name = "Patch_%d_%d_%d" % [key.x, key.y, key.z]
	holder.position = Vector3(key.x * Layout.CELL_M, 0.0, key.y * Layout.CELL_M)
	_root.add_child(holder)
	var origin := Vector2(key.x, key.y) * Layout.CELL_M
	var chunks: Array[Vector2i] = []
	@warning_ignore("integer_division")
	var per_cell := int(Layout.CELL_M / Plan.ECO_CHUNK_M)
	for j in per_cell:
		for i in per_cell:
			chunks.append(Vector2i(key.x * per_cell + i, key.y * per_cell + j))
	_patches[key] = {"root": holder, "origin": origin,
		"groups": _groups[key.z], "group_index": 0, "index": 0, "rows": {}, "build_ids": [],
		"batches": {}, "taken": {}, "max_spacing": 0.0, "palettes": {}, "refresh": {},
		"planned": false, "waiting_support": false, "chunks": chunks, "chunk_index": 0,
		"chunk_state": {}, "slot_index": 0, "seeded": false,
		"scatter_index": 0, "scatter_keys": {}, "ecotone_pairs": {},
		"blended_flora_instances": 0, "edge_scatter_instances": 0, "has_transition": false,
		"canopy_anchors": [], "understory_index": 0, "understory_keys": {}, "understory_new_key_count": 0,
		"forest_understory_instances": 0,
		"road_verge_index": 0, "road_verge_candidates": [], "road_verge_built": false, "road_verge_instances": 0,
		"open_pocket_index": 0, "open_pocket_candidates": [], "open_pocket_built": false, "open_pocket_instances": 0}
	_queue.append(key)


func has_pending() -> bool:
	return not _queue.is_empty()


func step(deadline_usec: int, sample_ground: Callable, allow_blocking: bool) -> void:
	if _queue.is_empty():
		return
	var key: Vector3i = _queue.back()
	var patch: Dictionary = _patches[key]
	if not patch.planned:
		patch.waiting_support = false
		for i in MAX_PROBES_PER_STEP:
			if patch.group_index == patch.groups.size():
				break
			_plan_next(key, patch, sample_ground)
			if patch.waiting_support or Time.get_ticks_usec() >= deadline_usec:
				return
		if patch.group_index < patch.groups.size():
			return
		if not _plan_bands(key, patch, sample_ground, deadline_usec):
			return
		patch.planned = true
		patch.build_ids = patch.rows.keys()
		patch.build_ids.sort()
	if not patch.build_ids.is_empty():
		var key_id: String = patch.build_ids.back()
		var batch: Dictionary = patch.rows[key_id]
		var id: String = batch.entry.id
		if not allow_blocking and not _parts.has(id) and _hydrator.has_method("prepare_visual_asset") \
				and not bool(_hydrator.call("prepare_visual_asset", id)):
			return
		patch.build_ids.pop_back()
		batch.poses.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return a.rank < b.rank)
		batch.nodes = []
		batch.lod = -1
		batch.visible_count = -1
		patch.batches[key_id] = batch
		_set_batch_view(patch, key_id, _patch_distance(key), _patch_edge_distance(key))
		return
	if not patch.refresh.is_empty():
		var id: String = patch.refresh.keys()[0]
		patch.refresh.erase(id)
		_set_batch_view(patch, id, _patch_distance(key), _patch_edge_distance(key))
		return
	if patch.planned:
		patch.rows.clear()
		patch.taken.clear()
		patch.palettes.clear()
		patch.scatter_keys.clear()
		patch.canopy_anchors.clear()
		patch.understory_keys.clear()
		patch.road_verge_candidates.clear()
		patch.open_pocket_candidates.clear()
		patch.chunk_state = {}
		_queue.pop_back()


## Plans and places the ecology band slots of the patch's four chunks.
## Returns false while the deadline or streamed terrain support interrupts.
func _plan_bands(key: Vector3i, patch: Dictionary, sample_ground: Callable, deadline_usec: int) -> bool:
	_source.sample = sample_ground
	if not patch.seeded:
		patch.seeded = true
		# Authored orchards on patch layer 0 also keep layer 1 out of their trunks.
		if key.z == 1:
			for planting: Dictionary in _plantings.get(Vector3i(key.x, key.y, 0), []):
				_take(patch, planting.point, TRUNK_M)
	while patch.chunk_index < patch.chunks.size():
		var chunk: Vector2i = patch.chunks[patch.chunk_index]
		if patch.chunk_state.is_empty():
			patch.chunk_state = Plan.eco_chunk_begin(_world_seed, chunk.x, chunk.y, BAND_LAYERS[key.z],
				_lattices.get(chunk, {}))
			patch.slot_index = 0
		var state: Dictionary = patch.chunk_state
		if not Plan.eco_chunk_done(state):
			var done := Plan.eco_chunk_advance(state, _source, deadline_usec)
			if int(state.phase) >= 2 and not _lattices.has(chunk):
				_lattices[chunk] = state
			if not done:
				patch.waiting_support = state.pending
				return false
			_telemetry.chunks_planned += 1
			_telemetry.rejected.plan_floating += int(state.plan.rejected_floating)
			_telemetry.rejected.plan_slope += int(state.plan.rejected_slope)
			_telemetry.rejected.plan_wet += int(state.plan.rejected_wet)
		var slots: Array = state.plan.slots
		var first := true
		while patch.slot_index < slots.size():
			if not first and Time.get_ticks_usec() >= deadline_usec:
				return false
			first = false
			if _place_slot(key, patch, slots[patch.slot_index], sample_ground) < 0:
				patch.waiting_support = true
				return false
			patch.slot_index += 1
		patch.chunk_index += 1
		patch.chunk_state = {}
	if key.z == 1 and not _plan_ecotone_edge_scatter(key, patch, sample_ground, deadline_usec):
		return false
	if key.z == 1 and not _plan_forest_understory_clusters(key, patch, sample_ground, deadline_usec):
		return false
	if key.z == 1 and not _plan_road_verge_clusters(key, patch, sample_ground, deadline_usec):
		return false
	if key.z == 1 and not _plan_open_biome_pockets(key, patch, sample_ground, deadline_usec):
		return false
	return true


## Resolves one planned slot to a reviewed catalog entry and a grounded pose.
## Returns -1 while terrain support is pending, 0 when rejected, 1 when placed.
func _place_slot(key: Vector3i, patch: Dictionary, slot: Dictionary, sample_ground: Callable) -> int:
	var layer: int = slot.layer
	var layer_name: StringName = StringName(Plan.LAYER_NAMES[layer]) if layer >= 0 and layer < Plan.LAYER_NAMES.size() else &"canopy"
	if FloraPolicy.owner_of(&"regional_ecotone", true, layer_name) != &"seed_ecotone_stream":
		return 0
	var point := Vector2(slot.x, slot.z)
	var weights := _layout.weights_at(point)
	var transition := Layout.ecotone_transition_at(point, weights)
	var picked := _pick_band_entry_with_transition(slot, transition)
	var entry: Dictionary = picked.entry
	var blended_flora: bool = bool(picked.blended)
	if key.z == 1 and layer == Plan.Layer.CANOPY:
		if not entry.is_empty():
			_take(patch, point, TRUNK_M)
			var anchor_band: int = int(slot.band)
			if anchor_band in [Plan.Band.FOREST_INTERIOR, Plan.Band.WOODLAND_EDGE, Plan.Band.RIPARIAN]:
				(patch.canopy_anchors as Array).append({
					"point": point,
					"band": anchor_band,
					"clump": float(transition.get("clump_factor", 0.5)),
					"biome": str(transition.get("primary_biome", "")),
					"elev": float(slot.get("ground", slot.get("y", 40.0))),
				})
		return 0
	_telemetry.slots_by_layer[layer] += 1
	if not _outside.call(point):
		_telemetry.rejected.paved += 1
		return 0
	if entry.is_empty():
		_telemetry.rejected.unadmitted += 1
		_telemetry.unadmitted[slot.habitat] = int(_telemetry.unadmitted.get(slot.habitat, 0)) + 1
		return 0
	var raw_scale: float = float(slot.scale)
	var cluster_scale := Layout.ecotone_cluster_scale(point, transition, layer, int(slot.band))
	var scale_max := Layout.CLUSTER_SCALE_CANOPY_MAX if layer == Plan.Layer.CANOPY else Layout.CLUSTER_SCALE_MAX
	var scale: float
	if layer == Plan.Layer.CANOPY:
		var jitter_t := clampf((raw_scale - 0.86) / 0.28, 0.0, 1.0)
		scale = clampf(cluster_scale * lerpf(0.94, 1.06, jitter_t), Layout.CLUSTER_SCALE_MIN, scale_max)
	else:
		scale = clampf(raw_scale * lerpf(1.0, cluster_scale, 0.72), Layout.CLUSTER_SCALE_MIN, scale_max)
	if layer != Plan.Layer.CANOPY and layer != Plan.Layer.GROUNDCOVER:
		scale = maxf(scale, 0.76)
	scale = _microvoxel_proportion_scale(entry, layer, scale, layer == Plan.Layer.AGRARIAN)
	var rect: Rect2 = entry.rect
	var radius := rect.position.abs().max(rect.end.abs()).length() * scale
	var grounding: int = slot.grounding
	var core := TRUNK_M if grounding == Plan.Grounding.ROOTED_UPRIGHT and layer == Plan.Layer.CANOPY \
		else radius * (0.2 if layer == Plan.Layer.GROUNDCOVER else 0.5)
	var extra_clear := 0.0 if layer == Plan.Layer.AGRARIAN else (0.95 if layer in [Plan.Layer.UNDERSTORY, Plan.Layer.LITHIC] else 0.45)
	var blocked: int = _blocked.call(point, maxf(core, minf(radius, float(slot.clearance))) + extra_clear,
		layer == Plan.Layer.AGRARIAN, sample_ground)
	if blocked < 0:
		return -1
	if blocked > 0:
		_telemetry.rejected.blocked += 1
		return 0
	if _too_close(patch, point, core):
		_telemetry.rejected.spacing += 1
		return 0
	var g: Dictionary = sample_ground.call(point.x, point.y)
	if g.get("pending", false):
		return -1
	if not Plan.dry_site(g, minf(float(slot.slope_max), float(entry.max_slope)), Plan.ECO_WATERBED_M):
		_telemetry.rejected.dry_site += 1
		return 0
	var ground := float(g.height_m)
	var g_primary_biome: String = str(transition.get("primary_biome", slot.catalog_biome))
	var g_pzone: StringName = FloraPolicy.zone_at(point, {"biome": g_primary_biome, "elevation_m": ground})
	if FloraPolicy.is_coastal_only_landform(StringName(entry.id)) \
			and not FloraPolicy.is_coastal_context(StringName(g_primary_biome), g_pzone, ground):
		_telemetry.rejected.unadmitted += 1
		return 0
	if layer in [Plan.Layer.CANOPY, Plan.Layer.UNDERSTORY] \
			and FloraPolicy.is_coastal_excluded_intertidal_tree(StringName(entry.id)) \
			and (FloraPolicy.is_coastal_biome_or_zone(StringName(g_primary_biome), g_pzone)
				or ground < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M):
		_telemetry.rejected.unadmitted += 1
		return 0
	var yaw := _slot_yaw(slot, point)
	var lowest := minf(ground, float(slot.support_min))
	var embed: float = slot.embed
	# Sloped-terrain root embedding: seat every living tree trunk and upright
	# shrub cleanly into hillsides with zero floating trunks while keeping
	# ground - bottom <= 1.10m (strictly inside bad_ground <= 1.3m tolerance).
	if layer == Plan.Layer.CANOPY:
		var trunk_r := clampf(minf(float(entry.size.x), float(entry.size.z)) * 0.16 * scale, 0.25, 0.75)
		var slope_tan := tan(deg_to_rad(clampf(float(g.slope_deg), 0.0, 38.0)))
		var root_embed := clampf(maxf(0.35, slope_tan * trunk_r * 2.2), 0.35, 0.95)
		var safe_extra := maxf(0.10, 1.10 - maxf(ground - lowest, 0.0))
		embed = maxf(embed, minf(root_embed, safe_extra))
	elif layer == Plan.Layer.UNDERSTORY and grounding == Plan.Grounding.ROOTED_UPRIGHT and float(entry.size.y) >= 1.15:
		var bush_r := clampf(minf(float(entry.size.x), float(entry.size.z)) * 0.22 * scale, 0.18, 0.55)
		var slope_tan := tan(deg_to_rad(clampf(float(g.slope_deg), 0.0, 35.0)))
		var bush_embed := clampf(maxf(0.18, slope_tan * bush_r * 1.8), 0.18, 0.52)
		var safe_bush := maxf(0.08, minf(1.05, 0.42 * float(entry.size.y) * scale) - maxf(ground - lowest, 0.0))
		embed = maxf(embed, minf(bush_embed, safe_bush))
	var plan_reach := float(slot.clearance) * 0.7
	var normal := _slot_normal(slot, entry)
	# The base plane follows the tilted normal: grade (gx, gz) through its centre.
	var grade := Vector2(-normal.x, -normal.z) / normal.y
	var tilted := not normal.is_equal_approx(Vector3.UP)
	var offsets: Array[Vector2] = []
	var heights: Array[float] = []
	# Rock and flat-footed parts bear on their whole footprint; probe the
	# corners of the scaled support rectangle once it outgrows the plan probes.
	if radius > plan_reach and grounding in [Plan.Grounding.EMBEDDED_ROCK, Plan.Grounding.CONFORM_FLAT]:
		for uv: Vector2 in [Vector2(0.15, 0.15), Vector2(0.85, 0.15), Vector2(0.15, 0.85), Vector2(0.85, 0.85)]:
			var offset: Vector2 = ((rect.position + uv * rect.size) * scale).rotated(-yaw)
			var foot: Dictionary = sample_ground.call(point.x + offset.x, point.y + offset.y)
			if foot.get("pending", false):
				return -1
			if not foot.get("ok", false) or foot.get("in_capital_bounds", false):
				_telemetry.rejected.dry_site += 1
				return 0
			offsets.append(offset)
			heights.append(float(foot.height_m))
		var support := Plan.eco_support(ground, heights[0], heights[3], heights[1], heights[2],
			maxf(radius, 0.01), grounding, float(g.water_surface_y_m))
		if support.reason == "wet":
			_telemetry.rejected.wet += 1
			return 0
		if not support.ok:
			_telemetry.rejected.floating += 1
			return 0
		lowest = minf(lowest, float(support.support_min))
		embed = maxf(embed, float(support.embed))
	var bottom := lowest - embed
	if tilted:
		# A leaning base only needs to clear the part of the relief its tilt
		# does not follow; a slab laid along the slope keeps the minimum embed.
		var follow := clampf(grade.length() / maxf(Vector2(float(slot.gx), float(slot.gz)).length(), 0.0001), 0.0, 1.0)
		if grounding == Plan.Grounding.EMBEDDED_ROCK:
			embed = lerpf(embed, 0.12, follow)
		bottom = ground - (1.0 - follow) * (ground - lowest) - embed
	# Every bearing probe must sit on or above the base plane: zero floating.
	var gap := bottom - (ground if tilted else lowest)
	for i in offsets.size():
		gap = maxf(gap, bottom + grade.dot(offsets[i]) - heights[i])
	if gap > 0.0:
		bottom -= gap
		gap = 0.0
	# Guard against steep micro-relief causing a tapered instance to sink past half its height.
	var sink_m := ground - bottom
	if sink_m > maxf(0.46 * float(entry.size.y) * scale, 0.19) and scale < raw_scale:
		var sink_cap: float = minf(raw_scale, 0.94) if (layer == Plan.Layer.LITHIC or layer == Plan.Layer.LOCAL_DETAIL) else raw_scale
		scale = clampf(maxf(scale, sink_m / maxf(0.46 * float(entry.size.y), 0.01)), Layout.CLUSTER_SCALE_MIN, maxf(Layout.CLUSTER_SCALE_MIN, sink_cap))
	_telemetry.max_base_gap_m = maxf(float(_telemetry.max_base_gap_m), gap)
	_telemetry.max_slope_deg = maxf(float(_telemetry.max_slope_deg), float(g.slope_deg))
	var basis := Basis(Quaternion(Vector3.UP, normal)) * Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
	var xz: Vector2 = point - patch.origin
	var pose := Transform3D(basis, Vector3(xz.x, bottom, xz.y) - basis * Vector3(0.0, entry.min_y, 0.0))
	var key_id := "%s/band%d" % [entry.id, layer]
	if not patch.rows.has(key_id):
		patch.rows[key_id] = {"entry": entry, "role": slot.role, "landmark": false,
			"cultivated": layer == Plan.Layer.AGRARIAN, "layer": key.z, "band_layer": layer, "poses": []}
	patch.rows[key_id].poses.append({"pose": pose, "rank": float(slot.rank) / 65536.0,
		"band": slot.band, "ground": lowest})
	if layer != Plan.Layer.GROUNDCOVER:
		_take(patch, point, core)
	_telemetry.placed_by_layer[layer] += 1
	if layer == Plan.Layer.CANOPY:
		_telemetry.canopy_scale_min = minf(float(_telemetry.canopy_scale_min), scale)
		_telemetry.canopy_scale_max = maxf(float(_telemetry.canopy_scale_max), scale)
	var band_name: String = Plan.BAND_NAMES[slot.band]
	_telemetry.bands[band_name] = int(_telemetry.bands.get(band_name, 0)) + 1
	_telemetry.habitats[slot.habitat] = int(_telemetry.habitats.get(slot.habitat, 0)) + 1
	if float(transition.get("transition_strength", 0.0)) >= ECOTONE_BLEND_THRESHOLD:
		var pair_id := str(transition.get("pair_id", "forest_meadow"))
		patch.has_transition = true
		patch.ecotone_pairs[pair_id] = int(patch.ecotone_pairs.get(pair_id, 0)) + 1
		_telemetry.transition_pairs[pair_id] = int(_telemetry.transition_pairs.get(pair_id, 0)) + 1
		if blended_flora:
			patch.blended_flora_instances = int(patch.blended_flora_instances) + 1
			_telemetry.blended_flora_instances = int(_telemetry.blended_flora_instances) + 1
	return 1


func _slot_yaw(slot: Dictionary, point: Vector2) -> float:
	if int(slot.yaw_quadrant) < 0:
		return TAU * float(int(slot.yaw_seed) & 0xffff) / 65536.0
	# Field work squares up with the parcel axis of its settlement.
	var context := _source.context(_world_seed, point.x, point.y)
	return atan2(-float(context.axis_z), float(context.axis_x)) + float(slot.yaw_quadrant) * PI * 0.5


## Up axis of a placement. Groundcover follows the slope, flat rock slabs lie
## along it, boulders lean halfway, and rooted or flat-footed parts stay upright.
func _slot_normal(slot: Dictionary, entry: Dictionary) -> Vector3:
	var tilt := 0.0
	match int(slot.grounding):
		Plan.Grounding.SLOPE_ALIGNED:
			tilt = 1.0
		Plan.Grounding.EMBEDDED_ROCK:
			var size: Vector3 = entry.size
			tilt = 1.0 if size.y < 0.5 * maxf(size.x, size.z) else 0.5
	var normal := Vector3(-float(slot.gx), 1.0, -float(slot.gz)).normalized()
	if tilt <= 0.0 or normal.is_equal_approx(Vector3.UP):
		return Vector3.UP
	return Vector3.UP.slerp(normal, tilt).normalized()


func _take(patch: Dictionary, point: Vector2, spacing: float) -> void:
	var bin := Vector2i((point / 8.0).floor())
	if not patch.taken.has(bin):
		patch.taken[bin] = []
	patch.taken[bin].append(Vector3(point.x, point.y, spacing))
	patch.max_spacing = maxf(patch.max_spacing, spacing)


func _default_sub_biome_for_biome(biome_id: String, elev_m: float, canopy_hint: float) -> String:
	_load_sub_biome_rules()
	var norm := biome_id.strip_edges().to_lower()
	if norm == "whispering_forest" and canopy_hint >= 0.70 and _sub_biomes.has("ancient_dense_pinewood"):
		return "ancient_dense_pinewood"
	if norm == "highland_steppe" and elev_m >= 95.0 and _sub_biomes.has("highland_windswept_larch"):
		return "highland_windswept_larch"
	var mapped := str(ECOTONE_DEFAULT_SUB_BIOMES.get(norm, ""))
	if not mapped.is_empty() and _sub_biomes.has(mapped):
		return mapped
	return resolve_sub_biome_id("", biome_id, elev_m, canopy_hint)


func _palette_allows_id(
	layer: int,
	id: String,
	catalog_biome: String,
	palette_zone: String,
	elev_m: float = NAN
) -> bool:
	var layer_name: StringName = StringName(Plan.LAYER_NAMES[layer]) if layer >= 0 and layer < Plan.LAYER_NAMES.size() else &"canopy"
	if not FloraPolicy.admit(StringName(id), StringName(catalog_biome), StringName(palette_zone), layer_name, elev_m):
		return false
	if layer == Plan.Layer.CANOPY:
		# Keep desert palms/poplars and volcanic charred trunks native to their biomes.
		if catalog_biome in ["arid_desert", "volcanic_ash", "coastal_harbor"]:
			return true
		if palette_zone == "alpine_conifer":
			return FloraPolicy.is_in_group(StringName(id), &"alpine_conifer_trees")
		return true
	elif layer == Plan.Layer.UNDERSTORY:
		if palette_zone == "evergreen_temperate":
			return not EVERGREEN_EXCLUDED_UNDERSTORY_SHRUBS.has(id)
		elif palette_zone == "alpine_conifer":
			return not ALPINE_EXCLUDED_UNDERSTORY_SHRUBS.has(id)
	return true


func _band_palette_choices(slot: Dictionary, ids: PackedStringArray, catalog_biome: String,
		sub_biome_id: String, clump: Vector2i, palette_zone: String = "evergreen_temperate",
		elev_m: float = NAN) -> Array:
	var layer: int = slot.layer
	var eff_elev: float = elev_m if is_finite(elev_m) else float(slot.get("ground", slot.get("y", NAN)))
	var coastal_landform_ok: bool = (
		FloraPolicy.is_coastal_context(StringName(catalog_biome), StringName(palette_zone), eff_elev)
		and sub_biome_id != "amber_canyon_badlands"
		and sub_biome_id != "cinder_charred_thicket"
	)
	var eff_catalog_biome: String = catalog_biome
	var eff_detail_family: String = str(slot.detail_family)
	if (layer == Plan.Layer.LITHIC or layer == Plan.Layer.LOCAL_DETAIL) and not coastal_landform_ok:
		if eff_detail_family == "coastal":
			eff_detail_family = "erosion"
		if eff_catalog_biome == "coastal_harbor":
			if sub_biome_id == "cinder_charred_thicket":
				eff_catalog_biome = "volcanic_ash"
			elif sub_biome_id == "amber_canyon_badlands":
				eff_catalog_biome = "arid_desert"
			else:
				eff_catalog_biome = "steppe_grassland"
	var elev_band_bucket: int = 0 if (is_finite(eff_elev) and eff_elev < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M) else (1 if (is_finite(eff_elev) and eff_elev <= FloraPolicy.COASTAL_LANDFORM_MAX_ELEVATION_M) else 2)
	var palette_key := "%d/%s/%s/%s/%s/%d/%s/%d/%d/%d" % [layer, slot.role, eff_catalog_biome, sub_biome_id, palette_zone,
		slot.size, eff_detail_family, elev_band_bucket, clump.x, clump.y]
	if not _band_palettes.has(palette_key):
		var sb_profile: Dictionary = _sub_biomes.get(sub_biome_id, {}) as Dictionary
		var sb_tree_weights: Dictionary = sb_profile.get("tree_species_weights", {}) as Dictionary
		var sb_buildings: Array = sb_profile.get("regional_buildings", []) as Array
		var probe := slot.duplicate()
		probe.slope = 0.0
		probe.catalog_biome = eff_catalog_biome
		probe.detail_family = eff_detail_family
		probe.ground = eff_elev if is_finite(eff_elev) else 0.0
		var ranked: Array = []
		var fallback_evergreen: Array = []
		var fallback_any: Array = []
		var layer_name: StringName = StringName(Plan.LAYER_NAMES[layer]) if layer >= 0 and layer < Plan.LAYER_NAMES.size() else &"canopy"
		for id: String in ids:
			if FloraPolicy.is_wild_excluded_urban_farm_prop(StringName(id)):
				continue
			if FloraPolicy.is_coastal_only_landform(StringName(id)) and not coastal_landform_ok:
				continue
			if layer == Plan.Layer.CANOPY and (
				FloraPolicy.is_in_group(StringName(id), &"flat_disc_saplings")
				or FloraPolicy.is_in_group(StringName(id), &"deadwood_snags")
				or (FloraPolicy.is_in_group(StringName(id), &"volcanic_charred_snags")
					and not FloraPolicy.admit(StringName(id), StringName(eff_catalog_biome), StringName(palette_zone), &"canopy", eff_elev))
			):
				continue
			var record: Dictionary = _band_entries[id]
			if not Plan.eco_admit_row(probe, record.row).is_empty():
				continue
			var weight: float = float(record.weight)
			var sb_eco_layers: Dictionary = sb_profile.get("ecology_layers", {}) as Dictionary
			var eco_layer_ids: Array = []
			match layer:
				Plan.Layer.CANOPY:
					eco_layer_ids = sb_eco_layers.get("layer1_canopy", []) as Array
				Plan.Layer.UNDERSTORY:
					eco_layer_ids = sb_eco_layers.get("layer2_midstory", []) as Array
				Plan.Layer.GROUNDCOVER:
					eco_layer_ids = sb_eco_layers.get("layer3_groundcover", []) as Array
				Plan.Layer.LITHIC, Plan.Layer.LOCAL_DETAIL:
					eco_layer_ids = sb_eco_layers.get("layer4_deadwood_lithic", []) as Array
			if sb_tree_weights.has(id):
				weight *= maxf(float(sb_tree_weights[id]), 0.1) * 2.5
			elif id in eco_layer_ids:
				weight *= 2.4
			elif id in sb_buildings:
				weight *= 2.5
			elif eff_catalog_biome in record.row.world.get("biomes", []):
				weight *= 2.0
			if layer == Plan.Layer.CANOPY:
				if palette_zone == "silverwood_shrine" and FloraPolicy.is_in_group(StringName(id), &"blossom_shrine_trees"):
					weight *= 2.6
				elif palette_zone == "autumn_grove" and FloraPolicy.is_in_group(StringName(id), &"autumn_grove_trees"):
					weight *= 2.8
				elif palette_zone == "evergreen_temperate" and EVERGREEN_TEMPERATE_TREES.has(id):
					weight *= 1.35
			var u := maxf(Plan.eco_unit(_world_seed, id.hash(), palette_key.hash(), 977), 1.0e-7)
			var score := -log(u) / maxf(weight, 0.05)
			var policy_ok: bool = FloraPolicy.admit(StringName(id), StringName(eff_catalog_biome), StringName(palette_zone), layer_name, eff_elev)
			if _palette_allows_id(layer, id, eff_catalog_biome, palette_zone, eff_elev):
				ranked.append([score, id])
			elif policy_ok and layer == Plan.Layer.CANOPY and EVERGREEN_TEMPERATE_TREES.has(id):
				fallback_evergreen.append([score, id])
			elif policy_ok:
				fallback_any.append([score, id])
		if ranked.is_empty():
			ranked = fallback_evergreen if not fallback_evergreen.is_empty() else fallback_any
		ranked.sort_custom(func(a: Array, b: Array) -> bool:
			return a[0] < b[0] or (a[0] == b[0] and str(a[1]) < str(b[1])))
		_band_palettes[palette_key] = ranked.map(func(item: Array) -> String: return item[1])
	var choices: Array = []
	for id: String in _band_palettes[palette_key]:
		var entry: Dictionary = _band_entries[id].entry
		if float(slot.slope) <= float(entry.max_slope):
			choices.append(entry)
			if choices.size() == 2:
				break
	return choices


## Deterministic species palette for a slot: admissible rows ranked by a
## weighted rendezvous over a stable clump key, biased by active sub-biome
## tree_species_weights and regional_buildings with macro-biome fallback, and
## smoothly blended across active ecotone boundaries without expanding batch counts.
func _pick_band_entry(slot: Dictionary) -> Dictionary:
	var pos_xz := Vector2(slot.x, slot.z)
	var transition := Layout.ecotone_transition_at(pos_xz, _layout.weights_at(pos_xz))
	return (_pick_band_entry_with_transition(slot, transition).entry) as Dictionary


func _pick_band_entry_with_transition(slot: Dictionary, transition: Dictionary) -> Dictionary:
	var layer: int = slot.layer
	var ids: PackedStringArray = _band_rows.get(layer, {}).get(slot.role, PackedStringArray())
	if ids.is_empty():
		return {"entry": {}, "blended": false}
	var pos_xz := Vector2(slot.x, slot.z)
	var belt_id: String = _resolve_belt_id_at(pos_xz)
	var canopy_hint: float = _band_canopy_density_hint(int(slot.band))
	var elev_m: float = float(slot.get("ground", slot.get("y", 40.0)))
	var primary_biome := str(transition.get("primary_biome", ""))
	var secondary_biome := str(transition.get("secondary_biome", ""))
	var is_volcanic_ctx: bool = (
		primary_biome == "basalt_gorge"
		or belt_id == "copper_uplands"
		or (belt_id != "red_mesa" and (pos_xz.distance_to(Vector2(-6450.0, -1950.0)) <= 1280.0 or pos_xz.distance_to(Vector2(-8650.0, -2850.0)) <= 1320.0))
	)
	var effective_primary_biome: String = "basalt_gorge" if is_volcanic_ctx else primary_biome
	var palette_zone: String = String(FloraPolicy.zone_at(pos_xz, {
		"biome": effective_primary_biome if not effective_primary_biome.is_empty() else str(slot.catalog_biome),
		"elevation_m": elev_m,
	}))
	if layer == Plan.Layer.CANOPY:
		_telemetry.palette_zones[palette_zone] = int(_telemetry.palette_zones.get(palette_zone, 0)) + 1
	var primary_catalog: String = str(slot.catalog_biome)
	if is_volcanic_ctx:
		primary_catalog = "volcanic_ash"
	elif (layer == Plan.Layer.LITHIC or layer == Plan.Layer.LOCAL_DETAIL) and primary_catalog == "coastal_harbor" \
			and not FloraPolicy.is_coastal_context(StringName(effective_primary_biome if not effective_primary_biome.is_empty() else primary_catalog), StringName(palette_zone), elev_m):
		var mapped_prim: String = _asset_pool.canonical_biome(effective_primary_biome)
		var is_canyon_ctx: bool = (
			effective_primary_biome == "terracotta_canyon"
			or secondary_biome == "terracotta_canyon"
			or belt_id == "red_mesa"
		)
		primary_catalog = mapped_prim if (not mapped_prim.is_empty() and mapped_prim != "coastal_harbor") else ("arid_desert" if is_canyon_ctx else "steppe_grassland")
	var sub_biome_id: String = resolve_sub_biome_id(belt_id, primary_catalog, elev_m, canopy_hint)
	if is_volcanic_ctx and _sub_biomes.has("cinder_charred_thicket"):
		sub_biome_id = "cinder_charred_thicket"
	if not sub_biome_id.is_empty():
		_telemetry.sub_biomes[sub_biome_id] = int(_telemetry.sub_biomes.get(sub_biome_id, 0)) + 1

	var clump_radii: Array = FloraPolicy.clump_radii_m()
	var clump_m: float = float(clump_radii[layer]) if layer >= 0 and layer < clump_radii.size() else float(CLUMP_M[layer])
	var clump := Vector2i((pos_xz / clump_m).floor())
	var primary_choices := _band_palette_choices(slot, ids, primary_catalog, sub_biome_id, clump, palette_zone, elev_m)
	if primary_choices.is_empty() and is_volcanic_ctx and layer in [Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER]:
		# `volcanic_ash` has sparse small-size groundcover rows in the pool; fall back to dry
		# `steppe_grassland` rows under `cinder_charred_thicket` so volcanic-steppe ecotones keep
		# grounded ash-steppe understory/tussocks without leaking desert palms or temperate turf.
		primary_choices = _band_palette_choices(slot, ids, "steppe_grassland", sub_biome_id, clump, palette_zone, elev_m)
	if primary_choices.is_empty():
		return {"entry": {}, "blended": false}

	var strength := float(transition.get("transition_strength", 0.0))
	var blend_ratio := float(transition.get("blend_ratio", 0.0))
	# Inside `copper_uplands` / volcanic basalt gorge (`is_volcanic_ctx`), never let stale
	# `world_atlas_v1.json` `terracotta_canyon` weights blend bright desert canopy trees
	# (golden poplar / date palm) into the volcanic canopy. When `is_volcanic_ctx` promotes
	# `effective_primary_biome` to `"basalt_gorge"`, preserve the opposite ecotone partner
	# (swapping `primary_biome` when `secondary_biome == "basalt_gorge"`, and remapping stale
	# `"terracotta_canyon"` to `"highland_steppe"` on understory/groundcover borders) so
	# `cinder_ash_steppe` keeps gradual volcanic-to-steppe transition flora.
	var sec_biome_eff: String = secondary_biome
	if is_volcanic_ctx:
		if sec_biome_eff == "basalt_gorge" and primary_biome != "basalt_gorge":
			sec_biome_eff = primary_biome
		if sec_biome_eff == "terracotta_canyon":
			sec_biome_eff = "" if layer == Plan.Layer.CANOPY else "highland_steppe"
		elif sec_biome_eff == "basalt_gorge":
			sec_biome_eff = ""
	if strength >= ECOTONE_BLEND_THRESHOLD and blend_ratio > 0.01 \
			and sec_biome_eff != effective_primary_biome and not sec_biome_eff.is_empty() \
			and layer in [Plan.Layer.CANOPY, Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER]:
		var sec_catalog := _asset_pool.canonical_biome(sec_biome_eff)
		if sec_catalog.is_empty():
			sec_catalog = primary_catalog
		var sec_sub_biome := _default_sub_biome_for_biome(sec_biome_eff, elev_m, canopy_hint)
		var sec_palette_zone: String = String(FloraPolicy.zone_at(pos_xz, {
			"biome": sec_biome_eff,
			"elevation_m": elev_m,
		}))
		# Cohesive 2x transition clump keeps secondary species batched across the border
		# while capping each clump to [primary_dominant, secondary_companion].
		var sec_clump := Vector2i((pos_xz / (clump_m * 2.0)).floor())
		var secondary_choices := _band_palette_choices(slot, ids, sec_catalog, sec_sub_biome, sec_clump, sec_palette_zone, elev_m)
		if secondary_choices.is_empty() and sec_catalog != primary_catalog:
			secondary_choices = _band_palette_choices(slot, ids, primary_catalog, sec_sub_biome, sec_clump, palette_zone, elev_m)
		if not secondary_choices.is_empty():
			var cell_v: Vector2i = slot.get("cell", Vector2i(int(floorf(slot.x)), int(floorf(slot.z))))
			var blend_roll := Plan.eco_unit(_world_seed, cell_v.x, cell_v.y, 1409 + layer * 31)
			var blend_chance := clampf(blend_ratio, 0.0, 0.72)
			if blend_roll < blend_chance:
				var sec_entry: Dictionary = secondary_choices[0]
				if str(sec_entry.id) == str(primary_choices[0].id) and secondary_choices.size() >= 2:
					sec_entry = secondary_choices[1]
				return {"entry": sec_entry, "blended": true}
			return {"entry": primary_choices[0], "blended": false}

	# Mono-biome interior: each clump reads as one dominant species with a minority companion.
	var picked_entry: Dictionary = primary_choices[1] if primary_choices.size() == 2 and (int(slot.rank) & 0xff) < 77 else primary_choices[0]
	return {"entry": picked_entry, "blended": false}


func _pick_edge_scatter_spec(
	key: Vector3i,
	patch: Dictionary,
	pair_id: String,
	scatter_kind: String,
	biome_name: String = "",
	elev_m: float = NAN
) -> Dictionary:
	var scatter_keys: Dictionary = patch.scatter_keys
	if scatter_keys.has(pair_id):
		var cached_spec: Dictionary = scatter_keys[pair_id] as Dictionary
		var cached_layer: int = int(cached_spec.get("layer", Plan.Layer.UNDERSTORY))
		var cached_lyr_sn: StringName = StringName(Plan.LAYER_NAMES[cached_layer]) if cached_layer >= 0 and cached_layer < Plan.LAYER_NAMES.size() else &"understory"
		if biome_name.is_empty() or FloraPolicy.admit(StringName(str(cached_spec.get("id", ""))), StringName(biome_name), &"", cached_lyr_sn, elev_m):
			return cached_spec
	var candidates: Array = ECOTONE_EDGE_SCATTER_CANDIDATES.get(scatter_kind, []) as Array
	var available: Array = []
	for cand_v: Variant in candidates:
		if not (cand_v is Dictionary):
			continue
		var cand: Dictionary = cand_v as Dictionary
		var id := str(cand.get("id", ""))
		if not _band_entries.has(id):
			continue
		var row: Dictionary = _band_entries[id].row
		if Plan.eco_catalog_class(row) == "macro_diorama":
			continue
		var scatter_layer: int = int(cand.get("layer", Plan.Layer.UNDERSTORY))
		var lyr_sn: StringName = StringName(Plan.LAYER_NAMES[scatter_layer]) if scatter_layer >= 0 and scatter_layer < Plan.LAYER_NAMES.size() else &"understory"
		if not biome_name.is_empty() and not FloraPolicy.admit(StringName(id), StringName(biome_name), &"", lyr_sn, elev_m):
			continue
		var key_id := "%s/band%d" % [id, scatter_layer]
		var spec := {"id": id, "key_id": key_id, "layer": scatter_layer,
			"grounding": int(cand.get("grounding", Plan.Grounding.EMBEDDED_ROCK)),
			"entry": _band_entries[id].entry, "role": str(row.get("world", {}).get("role", "natural_landmark"))}
		# Prefer reusing a key_id that already exists in this patch for zero extra batches.
		if patch.rows.has(key_id):
			scatter_keys[pair_id] = spec
			return spec
		available.append(spec)
	if available.is_empty():
		return {}
	if scatter_keys.size() >= ECOTONE_MAX_SCATTER_KEYS_PER_PATCH:
		return {}
	var pick_idx := posmod((key.x * 73856093) ^ (key.y * 19349663) ^ (_world_seed * 2654435) ^ scatter_kind.hash(), available.size())
	var chosen: Dictionary = available[pick_idx] as Dictionary
	scatter_keys[pair_id] = chosen
	return chosen


## Deterministically emits curated 3-LOD reviewed edge scatter (moss boulders,
## fallen logs, alpine scree, driftwood, volcanic basalt/pumice, transition scrub)
## strictly inside existing per-patch MultiMesh batch rows on near patches (layer 1).
func _plan_ecotone_edge_scatter(key: Vector3i, patch: Dictionary, sample_ground: Callable, deadline_usec: int) -> bool:
	var total_pts := ECOTONE_SCATTER_GRID_DIM * ECOTONE_SCATTER_GRID_DIM
	@warning_ignore("integer_division")
	var step_m := int(Layout.CELL_M / ECOTONE_SCATTER_GRID_DIM)
	var cell := Vector2i(key.x, key.y)
	var first := true
	while int(patch.scatter_index) < total_pts:
		if not first and Time.get_ticks_usec() >= deadline_usec:
			return false
		first = false
		var idx: int = int(patch.scatter_index)
		var point := _layout.point_in_cell(cell, step_m, idx, 6101)
		var weights := _layout.weights_at(point)
		var transition := Layout.ecotone_transition_at(point, weights)
		var strength := float(transition.get("transition_strength", 0.0))
		if strength < ECOTONE_SCATTER_THRESHOLD:
			patch.scatter_index = idx + 1
			continue
		var gx := key.x * ECOTONE_SCATTER_GRID_DIM + (idx % ECOTONE_SCATTER_GRID_DIM)
		@warning_ignore("integer_division")
		var gz := key.y * ECOTONE_SCATTER_GRID_DIM + (idx / ECOTONE_SCATTER_GRID_DIM)
		var roll := Plan.eco_unit(_world_seed, gx, gz, 6133)
		var prob := clampf(0.14 + 0.34 * strength * (0.55 + 0.45 * float(transition.get("clump_factor", 0.5))), 0.0, 0.48)
		if roll >= prob:
			patch.scatter_index = idx + 1
			continue
		var pair_id := str(transition.get("pair_id", "forest_meadow"))
		var scatter_kind := str(transition.get("edge_scatter_kind", "moss_log_fern"))
		var primary_biome := str(transition.get("primary_biome", ""))
		var spec := _pick_edge_scatter_spec(key, patch, pair_id, scatter_kind, primary_biome)
		if spec.is_empty():
			patch.scatter_index = idx + 1
			continue
		var entry: Dictionary = spec.entry
		var scatter_layer: int = int(spec.layer)
		var grounding: int = int(spec.grounding)
		if not _outside.call(point):
			patch.scatter_index = idx + 1
			continue
		var base_scale := 0.84 + 0.20 * Plan.eco_unit(_world_seed, gx, gz, 6149)
		var cluster_scale := Layout.ecotone_cluster_scale(point, transition, scatter_layer)
		var scale := _microvoxel_proportion_scale(entry, scatter_layer, clampf(base_scale * lerpf(1.0, cluster_scale, 0.65), 0.72, 1.08))
		var rect: Rect2 = entry.rect
		var radius := rect.position.abs().max(rect.end.abs()).length() * scale
		var core := maxf(radius * 0.55, 0.70)
		var ctx := _source.context(_world_seed, point.x, point.y)
		if bool(ctx.paved) or float(ctx.settlement) < 16.0 \
				or float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + radius + 1.60 or float(ctx.water) < 2.0:
			patch.scatter_index = idx + 1
			continue
		var blocked: int = _blocked.call(point, maxf(core, radius + 1.35), false, sample_ground)
		if blocked < 0:
			patch.waiting_support = true
			return false
		if blocked > 0 or _too_close(patch, point, core):
			patch.scatter_index = idx + 1
			continue
		var g: Dictionary = sample_ground.call(point.x, point.y)
		if g.get("pending", false):
			patch.waiting_support = true
			return false
		var max_slope := minf(float(entry.max_slope), 22.0 if scatter_layer != Plan.Layer.LITHIC else 26.0)
		if not Plan.dry_site(g, max_slope, Plan.ECO_WATERBED_M):
			patch.scatter_index = idx + 1
			continue
		var scatter_lyr_sn: StringName = StringName(Plan.LAYER_NAMES[scatter_layer]) if scatter_layer >= 0 and scatter_layer < Plan.LAYER_NAMES.size() else &"understory"
		if not FloraPolicy.admit(StringName(str(entry.id)), StringName(primary_biome), &"", scatter_lyr_sn, float(g.height_m)):
			patch.scatter_index = idx + 1
			continue
		var yaw := TAU * Plan.eco_unit(_world_seed, gx, gz, 6163)
		var ground := float(g.height_m)
		var offsets: Array[Vector2] = []
		var heights: Array[float] = []
		var foot_ok := true
		for uv: Vector2 in [Vector2(0.15, 0.15), Vector2(0.85, 0.15), Vector2(0.15, 0.85), Vector2(0.85, 0.85)]:
			var offset: Vector2 = ((rect.position + uv * rect.size) * scale).rotated(-yaw)
			var foot: Dictionary = sample_ground.call(point.x + offset.x, point.y + offset.y)
			if foot.get("pending", false):
				patch.waiting_support = true
				return false
			if not Plan.dry_site(foot, max_slope, Plan.ECO_WATERBED_M):
				foot_ok = false
				break
			offsets.append(offset)
			heights.append(float(foot.height_m))
		if not foot_ok:
			patch.scatter_index = idx + 1
			continue
		var support := Plan.eco_support(ground, heights[0], heights[3], heights[1], heights[2],
			maxf(radius, 0.25), grounding, float(g.water_surface_y_m))
		if not support.ok or float(support.slope) > max_slope:
			patch.scatter_index = idx + 1
			continue
		var lowest := minf(ground, float(support.support_min))
		var embed := float(support.embed)
		var normal := Vector3.UP
		if grounding == Plan.Grounding.EMBEDDED_ROCK:
			var raw_n := Vector3(-float(support.gx), 1.0, -float(support.gz)).normalized()
			var tilt := 0.55 if float(entry.size.y) < 0.5 * maxf(float(entry.size.x), float(entry.size.z)) else 0.35
			normal = Vector3.UP.slerp(raw_n, tilt).normalized()
		var grade := Vector2(-normal.x, -normal.z) / normal.y
		var tilted := not normal.is_equal_approx(Vector3.UP)
		var bottom := lowest - embed
		if tilted:
			var follow := clampf(grade.length() / maxf(Vector2(float(support.gx), float(support.gz)).length(), 0.0001), 0.0, 1.0)
			embed = lerpf(embed, 0.12, follow)
			bottom = ground - (1.0 - follow) * (ground - lowest) - embed
		var gap := bottom - (ground if tilted else lowest)
		for i in offsets.size():
			gap = maxf(gap, bottom + grade.dot(offsets[i]) - heights[i])
		if gap > 0.0:
			bottom -= gap
			gap = 0.0
		var sink_m := ground - bottom
		if sink_m > maxf(0.45 * float(entry.size.y) * scale, 0.18) or absf(bottom - ground) > 1.0:
			patch.scatter_index = idx + 1
			continue
		_telemetry.max_base_gap_m = maxf(float(_telemetry.max_base_gap_m), gap)
		_telemetry.max_slope_deg = maxf(float(_telemetry.max_slope_deg), float(g.slope_deg))
		var basis := Basis(Quaternion(Vector3.UP, normal)) * Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
		var xz: Vector2 = point - patch.origin
		var pose := Transform3D(basis, Vector3(xz.x, bottom, xz.y) - basis * Vector3(0.0, float(entry.min_y), 0.0))
		var key_id: String = str(spec.key_id)
		if not patch.rows.has(key_id):
			patch.rows[key_id] = {"entry": entry, "role": str(spec.role), "landmark": false,
				"cultivated": false, "layer": key.z, "band_layer": scatter_layer, "poses": []}
		patch.rows[key_id].poses.append({"pose": pose, "rank": Plan.eco_unit(_world_seed, gx, gz, 6197),
			"band": -1, "ground": lowest})
		_take(patch, point, core)
		_telemetry.slots_by_layer[scatter_layer] += 1
		_telemetry.placed_by_layer[scatter_layer] += 1
		patch.has_transition = true
		patch.edge_scatter_instances = int(patch.edge_scatter_instances) + 1
		patch.ecotone_pairs[pair_id] = int(patch.ecotone_pairs.get(pair_id, 0)) + 1
		_telemetry.edge_scatter_instances = int(_telemetry.edge_scatter_instances) + 1
		_telemetry.transition_pairs[pair_id] = int(_telemetry.transition_pairs.get(pair_id, 0)) + 1
		patch.scatter_index = idx + 1
	return true


func _pick_forest_understory_spec(
	key: Vector3i,
	patch: Dictionary,
	bucket: String,
	candidates: Array,
	biome_name: String = "",
	elev_m: float = NAN
) -> Dictionary:
	var ukeys: Dictionary = patch.understory_keys
	if ukeys.has(bucket):
		var cached_u: Dictionary = ukeys[bucket] as Dictionary
		var cached_u_lyr: int = int(cached_u.get("layer", Plan.Layer.UNDERSTORY))
		var cached_u_sn: StringName = StringName(Plan.LAYER_NAMES[cached_u_lyr]) if cached_u_lyr >= 0 and cached_u_lyr < Plan.LAYER_NAMES.size() else &"understory"
		if biome_name.is_empty() or FloraPolicy.admit(StringName(str(cached_u.get("id", ""))), StringName(biome_name), &"", cached_u_sn, elev_m):
			return cached_u
	var available: Array = []
	for cand_v: Variant in candidates:
		if not (cand_v is Dictionary):
			continue
		var cand: Dictionary = cand_v as Dictionary
		var id := str(cand.get("id", ""))
		if not _band_entries.has(id):
			continue
		var row: Dictionary = _band_entries[id].row
		if Plan.eco_catalog_class(row) == "macro_diorama":
			continue
		var u_layer: int = int(cand.get("layer", Plan.Layer.UNDERSTORY))
		var u_lyr_sn: StringName = StringName(Plan.LAYER_NAMES[u_layer]) if u_layer >= 0 and u_layer < Plan.LAYER_NAMES.size() else &"understory"
		if not biome_name.is_empty() and not FloraPolicy.admit(StringName(id), StringName(biome_name), &"", u_lyr_sn, elev_m):
			continue
		var key_id := "%s/band%d" % [id, u_layer]
		var spec := {"id": id, "key_id": key_id, "layer": u_layer,
			"grounding": int(cand.get("grounding", Plan.Grounding.ROOTED_UPRIGHT)),
			"entry": _band_entries[id].entry, "role": str(row.get("world", {}).get("role", "shrub"))}
		# Always prefer reusing a key_id already active in this patch (0 extra batches!).
		if patch.rows.has(key_id):
			ukeys[bucket] = spec
			return spec
		available.append(spec)
	if available.is_empty():
		return {}
	if int(patch.get("understory_new_key_count", 0)) >= FOREST_UNDERSTORY_MAX_NEW_KEYS_PER_PATCH:
		# Reuse any already-chosen understory bucket or existing non-canopy patch row (0 extra batches!).
		for prev_v: Variant in ukeys.values():
			if prev_v is Dictionary:
				var prev_d: Dictionary = prev_v as Dictionary
				var prev_bl: int = int(prev_d.get("layer", -1))
				var prev_sn: StringName = StringName(Plan.LAYER_NAMES[prev_bl]) if prev_bl >= 0 and prev_bl < Plan.LAYER_NAMES.size() else &"understory"
				if prev_bl in [Plan.Layer.UNDERSTORY, Plan.Layer.GROUNDCOVER, Plan.Layer.LITHIC] \
						and (biome_name.is_empty() or FloraPolicy.admit(StringName(str(prev_d.get("id", ""))), StringName(biome_name), &"", prev_sn, elev_m)):
					ukeys[bucket] = prev_d
					return prev_d
		for rk_v: Variant in patch.rows.keys():
			var rk: String = str(rk_v)
			var row_d: Dictionary = patch.rows[rk] as Dictionary
			var bl: int = int(row_d.get("band_layer", -1))
			var row_sn: StringName = StringName(Plan.LAYER_NAMES[bl]) if bl >= 0 and bl < Plan.LAYER_NAMES.size() else &"understory"
			if bl in [Plan.Layer.GROUNDCOVER, Plan.Layer.UNDERSTORY, Plan.Layer.LITHIC] \
					and (biome_name.is_empty() or FloraPolicy.admit(StringName(str(row_d.entry.id)), StringName(biome_name), &"", row_sn, elev_m)):
				var reused_spec := {
					"id": str(row_d.entry.id),
					"key_id": rk,
					"layer": bl,
					"grounding": Plan.Grounding.SLOPE_ALIGNED if bl == Plan.Layer.GROUNDCOVER else (Plan.Grounding.EMBEDDED_ROCK if bl == Plan.Layer.LITHIC else Plan.Grounding.ROOTED_UPRIGHT),
					"entry": row_d.entry,
					"role": str(row_d.get("role", "shrub")),
				}
				ukeys[bucket] = reused_spec
				return reused_spec
		return {}
	var pick_idx := posmod((key.x * 73856093) ^ (key.y * 19349663) ^ (_world_seed * 2654435) ^ bucket.hash(), available.size())
	var chosen: Dictionary = available[pick_idx] as Dictionary
	ukeys[bucket] = chosen
	patch.understory_new_key_count = int(patch.get("understory_new_key_count", 0)) + 1
	return chosen


## Populates rich, organic forest-floor understory clusters (wood ferns, brambles,
## woodland shrubs, mossy boulders, fallen birch logs, leaf litter) tightly nested
## around living tree bases on near Layer-1 wooded patches while reusing existing
## per-patch MultiMesh batch rows to stay strictly under the regional draw-batch cap.
func _plan_forest_understory_clusters(key: Vector3i, patch: Dictionary, sample_ground: Callable, deadline_usec: int) -> bool:
	var anchors: Array = patch.canopy_anchors
	if anchors.is_empty():
		return true
	var total_slots: int = anchors.size() * 4
	var first := true
	while int(patch.understory_index) < total_slots:
		if not first and Time.get_ticks_usec() >= deadline_usec:
			return false
		first = false
		var flat_i: int = int(patch.understory_index)
		@warning_ignore("integer_division")
		var anchor_i: int = flat_i / 4
		var ring_i: int = flat_i % 4
		var anchor: Dictionary = anchors[anchor_i] as Dictionary
		var anchor_pt: Vector2 = anchor.point as Vector2
		var ax := int(floorf(anchor_pt.x * 2.0))
		var az := int(floorf(anchor_pt.y * 2.0))
		var biome_name: String = str(anchor.get("biome", ""))
		var elev_m: float = float(anchor.get("elev", 40.0))
		var anchor_belt: String = _resolve_belt_id_at(anchor_pt)
		var anchor_sb: String = resolve_sub_biome_id(anchor_belt, biome_name, elev_m, 0.55)
		if anchor_sb == "coastal_saltmarsh_harbor" and not FloraPolicy.is_coastal_context(StringName(biome_name), &"", elev_m):
			anchor_sb = str(ECOTONE_DEFAULT_SUB_BIOMES.get(biome_name, "birch_sunlit_grove"))
		if anchor_sb.is_empty():
			anchor_sb = str(ECOTONE_DEFAULT_SUB_BIOMES.get(biome_name, "birch_sunlit_grove"))

		var spawn_roll := Plan.eco_unit(_world_seed, ax, az, 7301 + ring_i * 41)
		var clump: float = float(anchor.get("clump", 0.5))
		var threshold: float = 0.88 if ring_i == 0 else (0.68 + 0.20 * clump if ring_i == 1 else (0.46 + 0.18 * clump if ring_i == 2 else 0.56 + 0.24 * clump))
		if spawn_roll >= threshold:
			patch.understory_index = flat_i + 1
			continue

		var cand_list: Array = _sub_biome_cluster_candidates(anchor_sb, ring_i)
		var bucket_tag: String = "%s_%d" % [anchor_sb, ring_i % 3]
		var spec: Dictionary = _pick_forest_understory_spec(key, patch, bucket_tag, cand_list, biome_name, elev_m)
		if spec.is_empty():
			patch.understory_index = flat_i + 1
			continue

		var ang := TAU * Plan.eco_unit(_world_seed, ax, az, 7417 + ring_i * 53)
		var dist_min: float = 1.25 if ring_i == 0 else (1.75 if ring_i == 1 else (2.05 if ring_i == 2 else 2.55))
		var dist_max: float = 2.65 if ring_i == 0 else (3.35 if ring_i == 1 else (3.70 if ring_i == 2 else 4.65))
		var dist := lerpf(dist_min, dist_max, Plan.eco_unit(_world_seed, ax, az, 7507 + ring_i * 59))
		var point := anchor_pt + Vector2(cos(ang), sin(ang)) * dist
		# Stay cleanly inside this patch's bounds so determinism is approach-independent.
		var rel: Vector2 = point - patch.origin
		if rel.x < 1.0 or rel.y < 1.0 or rel.x >= float(Layout.CELL_M) - 1.0 or rel.y >= float(Layout.CELL_M) - 1.0:
			patch.understory_index = flat_i + 1
			continue
		if not _outside.call(point):
			patch.understory_index = flat_i + 1
			continue

		var entry: Dictionary = spec.entry
		var u_layer: int = int(spec.layer)
		var grounding: int = int(spec.grounding)
		var scale := _microvoxel_proportion_scale(entry, u_layer, lerpf(0.76, 1.04, Plan.eco_unit(_world_seed, ax, az, 7603 + ring_i * 61)))
		var rect: Rect2 = entry.rect
		var radius := rect.position.abs().max(rect.end.abs()).length() * scale
		var core := radius * (0.22 if u_layer == Plan.Layer.GROUNDCOVER else 0.48)

		var ctx := _source.context(_world_seed, point.x, point.y)
		if bool(ctx.paved) or float(ctx.settlement) < 16.0 \
				or float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + radius + 1.60 or float(ctx.water) < 1.6:
			patch.understory_index = flat_i + 1
			continue
		var blocked: int = _blocked.call(point, maxf(core, radius + 1.35), false, sample_ground)
		if blocked < 0:
			patch.waiting_support = true
			return false
		if blocked > 0:
			patch.understory_index = flat_i + 1
			continue
		if u_layer != Plan.Layer.GROUNDCOVER and _too_close(patch, point, core):
			patch.understory_index = flat_i + 1
			continue

		var g: Dictionary = sample_ground.call(point.x, point.y)
		if g.get("pending", false):
			patch.waiting_support = true
			return false
		var max_slope := minf(float(entry.max_slope), 24.0 if grounding == Plan.Grounding.EMBEDDED_ROCK else 28.0)
		if not Plan.dry_site(g, max_slope, Plan.ECO_WATERBED_M):
			patch.understory_index = flat_i + 1
			continue
		var u_check_sn: StringName = StringName(Plan.LAYER_NAMES[u_layer]) if u_layer >= 0 and u_layer < Plan.LAYER_NAMES.size() else &"understory"
		if not FloraPolicy.admit(StringName(str(entry.id)), StringName(biome_name), &"", u_check_sn, float(g.height_m)):
			patch.understory_index = flat_i + 1
			continue

		var yaw := TAU * Plan.eco_unit(_world_seed, ax, az, 7703 + ring_i * 67)
		var ground := float(g.height_m)
		var lowest := ground
		var embed: float = 0.08
		var normal := Vector3.UP

		if grounding == Plan.Grounding.EMBEDDED_ROCK:
			var offsets: Array[Vector2] = []
			var heights: Array[float] = []
			var foot_ok := true
			for uv: Vector2 in [Vector2(0.15, 0.15), Vector2(0.85, 0.15), Vector2(0.15, 0.85), Vector2(0.85, 0.85)]:
				var offset: Vector2 = ((rect.position + uv * rect.size) * scale).rotated(-yaw)
				var foot: Dictionary = sample_ground.call(point.x + offset.x, point.y + offset.y)
				if foot.get("pending", false):
					patch.waiting_support = true
					return false
				if not Plan.dry_site(foot, max_slope, Plan.ECO_WATERBED_M):
					foot_ok = false
					break
				offsets.append(offset)
				heights.append(float(foot.height_m))
			if not foot_ok:
				patch.understory_index = flat_i + 1
				continue
			var support := Plan.eco_support(ground, heights[0], heights[3], heights[1], heights[2],
				maxf(radius, 0.25), grounding, float(g.water_surface_y_m))
			if not support.ok or float(support.slope) > max_slope:
				patch.understory_index = flat_i + 1
				continue
			lowest = minf(ground, float(support.support_min))
			embed = float(support.embed)
			var raw_n := Vector3(-float(support.gx), 1.0, -float(support.gz)).normalized()
			var tilt := 0.55 if float(entry.size.y) < 0.5 * maxf(float(entry.size.x), float(entry.size.z)) else 0.35
			normal = Vector3.UP.slerp(raw_n, tilt).normalized()
			var grade := Vector2(-normal.x, -normal.z) / normal.y
			var follow := clampf(grade.length() / maxf(Vector2(float(support.gx), float(support.gz)).length(), 0.0001), 0.0, 1.0)
			embed = lerpf(embed, 0.12, follow)
			var bottom_rock := ground - (1.0 - follow) * (ground - lowest) - embed
			var gap_r := bottom_rock - ground
			for i in offsets.size():
				gap_r = maxf(gap_r, bottom_rock + grade.dot(offsets[i]) - heights[i])
			if gap_r > 0.0:
				bottom_rock -= gap_r
			var sink_r := ground - bottom_rock
			if sink_r > maxf(0.45 * float(entry.size.y) * scale, 0.18) or absf(bottom_rock - ground) > 1.0:
				patch.understory_index = flat_i + 1
				continue
			var basis_r := Basis(Quaternion(Vector3.UP, normal)) * Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
			var xz_r: Vector2 = point - patch.origin
			var pose_r := Transform3D(basis_r, Vector3(xz_r.x, bottom_rock, xz_r.y) - basis_r * Vector3(0.0, float(entry.min_y), 0.0))
			var key_id_r: String = str(spec.key_id)
			if not patch.rows.has(key_id_r):
				patch.rows[key_id_r] = {"entry": entry, "role": str(spec.role), "landmark": false,
					"cultivated": false, "layer": key.z, "band_layer": u_layer, "poses": []}
			patch.rows[key_id_r].poses.append({"pose": pose_r, "rank": Plan.eco_unit(_world_seed, ax, az, 7817 + ring_i * 71),
				"band": int(anchor.band), "ground": lowest})
			_take(patch, point, core)
		else:
			var slope_tan := tan(deg_to_rad(clampf(float(g.slope_deg), 0.0, 28.0)))
			if grounding == Plan.Grounding.SLOPE_ALIGNED:
				var probe_step: float = 0.65
				var g_e: Dictionary = sample_ground.call(point.x + probe_step, point.y)
				var g_w: Dictionary = sample_ground.call(point.x - probe_step, point.y)
				var g_s: Dictionary = sample_ground.call(point.x, point.y + probe_step)
				var g_n: Dictionary = sample_ground.call(point.x, point.y - probe_step)
				if g_e.get("pending", false) or g_w.get("pending", false) or g_s.get("pending", false) or g_n.get("pending", false):
					patch.waiting_support = true
					return false
				if not Plan.dry_site(g_e, max_slope, Plan.ECO_WATERBED_M) or not Plan.dry_site(g_w, max_slope, Plan.ECO_WATERBED_M) \
						or not Plan.dry_site(g_s, max_slope, Plan.ECO_WATERBED_M) or not Plan.dry_site(g_n, max_slope, Plan.ECO_WATERBED_M):
					patch.understory_index = flat_i + 1
					continue
				var gx_f: float = (float(g_e.height_m) - float(g_w.height_m)) / (2.0 * probe_step)
				var gz_f: float = (float(g_s.height_m) - float(g_n.height_m)) / (2.0 * probe_step)
				normal = Vector3(-gx_f, 1.0, -gz_f).normalized()
				embed = clampf(0.05 + slope_tan * 0.14, 0.05, 0.14)
			else:
				var bush_r := clampf(minf(float(entry.size.x), float(entry.size.z)) * 0.22 * scale, 0.16, 0.50)
				embed = clampf(maxf(0.16, slope_tan * bush_r * 1.8), 0.16, minf(0.45, 0.40 * float(entry.size.y) * scale))
			var bottom := ground - embed
			if ground - bottom > maxf(0.45 * float(entry.size.y) * scale, 0.18) or absf(bottom - ground) > 1.0:
				patch.understory_index = flat_i + 1
				continue
			var basis := Basis(Quaternion(Vector3.UP, normal)) * Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
			var xz: Vector2 = point - patch.origin
			var pose := Transform3D(basis, Vector3(xz.x, bottom, xz.y) - basis * Vector3(0.0, float(entry.min_y), 0.0))
			var key_id: String = str(spec.key_id)
			if not patch.rows.has(key_id):
				patch.rows[key_id] = {"entry": entry, "role": str(spec.role), "landmark": false,
					"cultivated": false, "layer": key.z, "band_layer": u_layer, "poses": []}
			patch.rows[key_id].poses.append({"pose": pose, "rank": Plan.eco_unit(_world_seed, ax, az, 7817 + ring_i * 71),
				"band": int(anchor.band), "ground": ground})
			if u_layer != Plan.Layer.GROUNDCOVER:
				_take(patch, point, core)

		_telemetry.slots_by_layer[u_layer] += 1
		_telemetry.placed_by_layer[u_layer] += 1
		patch.forest_understory_instances = int(patch.get("forest_understory_instances", 0)) + 1
		_telemetry.forest_understory_instances = int(_telemetry.get("forest_understory_instances", 0)) + 1
		patch.understory_index = flat_i + 1
	return true


## Populates dense, config-driven roadside & bridgehead verge flora clusters
## (multi-height shrubs, ferns, wildflowers, moss boulders) strictly outside
## road carriageways and exclusively reusing already-active patch MultiMesh
## rows (zero new draw batches!) so post-road shoulders never look barren.
func _plan_road_verge_clusters(key: Vector3i, patch: Dictionary, sample_ground: Callable, deadline_usec: int) -> bool:
	if FloraPolicy.owner_of(&"regional_ecotone", true, &"understory") != &"seed_ecotone_stream":
		return true
	if not bool(patch.get("road_verge_built", false)):
		patch.road_verge_built = true
		var candidates: Array = []
		var verge_cfg: Dictionary = FloraPolicy.road_verge_config()
		var shoulder_band: Array = verge_cfg.get("regional_shoulder_band_m", [1.8, 12.0]) as Array
		var band_min: float = float(shoulder_band[0]) if shoulder_band.size() >= 1 else 1.8
		var band_max: float = float(shoulder_band[1]) if shoulder_band.size() >= 2 else 12.0
		var clump_spacing: Array = verge_cfg.get("regional_clump_spacing_m", [8.0, 16.0]) as Array
		var min_clusters: int = maxi(int(verge_cfg.get("min_verge_clusters_per_100m", 8)), 1)
		var spacing_m: float = clampf(
			minf(float(clump_spacing[0]) if clump_spacing.size() >= 1 else 8.0, 100.0 / maxf(float(min_clusters) * 0.5, 1.0)),
			6.0,
			16.0
		)
		var bridge_len_m: float = float(verge_cfg.get("bridgehead_approach_length_m", 18.0))
		var origin: Vector2 = patch.origin as Vector2
		var p_lo := Vector2i((origin / EcoSource.ROAD_CELL_M).floor())
		var p_hi := Vector2i(((origin + Vector2.ONE * float(Layout.CELL_M)) / EcoSource.ROAD_CELL_M).floor())
		var seen_segs: Dictionary = {}
		for rz: int in range(p_lo.y, p_hi.y + 1):
			for rx: int in range(p_lo.x, p_hi.x + 1):
				for seg_v: Variant in _source.roads.get(Vector2i(rx, rz), []):
					var seg: Array = seg_v as Array
					var a: Vector2 = seg[0] as Vector2
					var b: Vector2 = seg[1] as Vector2
					var half_w: float = float(seg[2])
					var seg_key: String = "%.1f,%.1f->%.1f,%.1f" % [a.x, a.y, b.x, b.y]
					if seen_segs.has(seg_key):
						continue
					seen_segs[seg_key] = true
					var seg_len: float = a.distance_to(b)
					if seg_len < 4.0:
						continue
					var dir: Vector2 = (b - a) / seg_len
					var perp := Vector2(-dir.y, dir.x)
					var steps: int = maxi(1, int(floor(seg_len / spacing_m)))
					for si: int in range(steps):
						var t: float = (float(si) + 0.5) / float(steps)
						var center_pt: Vector2 = a.lerp(b, t)
						var rel_c: Vector2 = center_pt - origin
						if rel_c.x < -band_max or rel_c.y < -band_max \
								or rel_c.x > float(Layout.CELL_M) + band_max or rel_c.y > float(Layout.CELL_M) + band_max:
							continue
						var is_bridgehead: bool = _source._clearance(_source.rivers, center_pt) <= bridge_len_m
						# Organic road-verge clustering: natural heather/bramble/wildflower pockets
						# separated by breathable grassy shoulders instead of uniform polka-dots.
						var verge_clump: float = Plan.eco_unit(_world_seed, int(floorf(center_pt.x / 18.0)), int(floorf(center_pt.y / 18.0)), 8089)
						var sub_count: int = 4 if is_bridgehead else (3 if verge_clump >= 0.42 else 1)
						for side_sgn: float in [-1.0, 1.0]:
							for ci: int in range(sub_count):
								var hx: int = int(floorf(center_pt.x * 2.0)) + int(side_sgn) * 17 + ci * 31
								var hz: int = int(floorf(center_pt.y * 2.0)) + si * 13 + ci * 19
								var u_lat: float = Plan.eco_unit(_world_seed, hx, hz, 8111)
								var u_lon: float = (Plan.eco_unit(_world_seed, hx, hz, 8123) - 0.5) * 3.8
								var lat_m: float = half_w + lerpf(band_min + 0.6, minf(band_max, band_min + 6.4), u_lat)
								var pt: Vector2 = center_pt + perp * side_sgn * lat_m + dir * u_lon
								var rel: Vector2 = pt - origin
								if rel.x < 1.5 or rel.y < 1.5 or rel.x >= float(Layout.CELL_M) - 1.5 or rel.y >= float(Layout.CELL_M) - 1.5:
									continue
								candidates.append({
									"point": pt,
									"hx": hx,
									"hz": hz,
									"ci": ci,
									"bridgehead": is_bridgehead,
								})
		patch.road_verge_candidates = candidates

	var cands: Array = patch.road_verge_candidates as Array
	if cands.is_empty():
		return true

	# Strictly reuse already-present non-canopy understory/groundcover/lithic MultiMesh rows in this patch
	# so roadside verge enrichment adds ZERO extra draw batches!
	var reusable_understory: Array = []
	var reusable_groundcover: Array = []
	var reusable_lithic: Array = []
	for rk_v: Variant in patch.rows.keys():
		var rk: String = str(rk_v)
		var row_d: Dictionary = patch.rows[rk] as Dictionary
		var bl: int = int(row_d.get("band_layer", -1))
		if bl == Plan.Layer.UNDERSTORY:
			reusable_understory.append({"key_id": rk, "row": row_d})
		elif bl == Plan.Layer.GROUNDCOVER:
			reusable_groundcover.append({"key_id": rk, "row": row_d})
		elif bl == Plan.Layer.LITHIC:
			reusable_lithic.append({"key_id": rk, "row": row_d})
	if reusable_understory.is_empty() and reusable_groundcover.is_empty() and reusable_lithic.is_empty():
		return true

	var first := true
	while int(patch.road_verge_index) < cands.size():
		if not first and Time.get_ticks_usec() >= deadline_usec:
			return false
		first = false
		var idx: int = int(patch.road_verge_index)
		var cand: Dictionary = cands[idx] as Dictionary
		var pt: Vector2 = cand["point"] as Vector2
		var hx: int = int(cand["hx"])
		var hz: int = int(cand["hz"])
		var ci: int = int(cand["ci"])
		if not _outside.call(pt):
			patch.road_verge_index = idx + 1
			continue
		var ctx := _source.context(_world_seed, pt.x, pt.y)
		if bool(ctx.paved) or float(ctx.settlement) < 16.0 or float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + 1.25 or float(ctx.water) < 1.5:
			patch.road_verge_index = idx + 1
			continue
		var bucket: Array
		if ci == 2 and not reusable_lithic.is_empty() and Plan.eco_unit(_world_seed, hx, hz, 8139) < 0.35:
			bucket = reusable_lithic
		elif (ci == 0 and not reusable_understory.is_empty()) or (reusable_groundcover.is_empty() and not reusable_understory.is_empty()):
			bucket = reusable_understory
		elif not reusable_groundcover.is_empty():
			bucket = reusable_groundcover
		else:
			bucket = reusable_lithic
		var pick: Dictionary = bucket[posmod(hx * 17 + hz * 31 + ci, bucket.size())] as Dictionary
		var row_d: Dictionary = pick["row"] as Dictionary
		var entry: Dictionary = row_d["entry"] as Dictionary
		var u_layer: int = int(row_d.get("band_layer", Plan.Layer.UNDERSTORY))
		var weights := _layout.weights_at(pt)
		var transition := Layout.ecotone_transition_at(pt, weights)
		var biome_s: String = str(transition.get("primary_biome", "wildflower_meadow"))
		var g: Dictionary = sample_ground.call(pt.x, pt.y)
		if g.get("pending", false):
			patch.waiting_support = true
			return false
		var max_slope: float = minf(float(entry.max_slope), 28.0)
		if not Plan.dry_site(g, max_slope, Plan.ECO_WATERBED_M):
			patch.road_verge_index = idx + 1
			continue
		var pzone: StringName = FloraPolicy.zone_at(pt, {"biome": biome_s, "elevation_m": float(g.height_m)})
		var lyr_sn: StringName = &"lithic" if u_layer == Plan.Layer.LITHIC else (&"understory" if u_layer == Plan.Layer.UNDERSTORY else &"groundcover")
		if not FloraPolicy.admit(StringName(str(entry.id)), StringName(biome_s), pzone, lyr_sn, float(g.height_m)):
			patch.road_verge_index = idx + 1
			continue
		var scale: float = _microvoxel_proportion_scale(entry, u_layer, lerpf(0.72, 1.00, Plan.eco_unit(_world_seed, hx, hz, 8147)))
		var rect: Rect2 = entry.rect
		var radius: float = rect.position.abs().max(rect.end.abs()).length() * scale
		var road_pad: float = 1.15 if u_layer == Plan.Layer.GROUNDCOVER else 1.85
		if float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + radius + road_pad:
			patch.road_verge_index = idx + 1
			continue
		var core: float = radius * (0.24 if u_layer == Plan.Layer.GROUNDCOVER else 0.52)
		var blocked: int = _blocked.call(pt, maxf(core, radius + 1.50), false, sample_ground)
		if blocked < 0:
			patch.waiting_support = true
			return false
		if blocked > 0 or (u_layer != Plan.Layer.GROUNDCOVER and _too_close(patch, pt, core)):
			patch.road_verge_index = idx + 1
			continue
		var ground: float = float(g.height_m)
		var embed: float = 0.08 if u_layer == Plan.Layer.GROUNDCOVER else 0.16
		var bottom: float = ground - embed
		var yaw: float = TAU * Plan.eco_unit(_world_seed, hx, hz, 8161)
		var basis := Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
		var xz: Vector2 = pt - (patch.origin as Vector2)
		var pose := Transform3D(basis, Vector3(xz.x, bottom, xz.y) - basis * Vector3(0.0, float(entry.min_y), 0.0))
		(row_d["poses"] as Array).append({
			"pose": pose,
			"rank": Plan.eco_unit(_world_seed, hx, hz, 8179),
			"band": -1,
			"ground": ground,
		})
		if u_layer != Plan.Layer.GROUNDCOVER:
			_take(patch, pt, core)
		_telemetry.slots_by_layer[u_layer] += 1
		_telemetry.placed_by_layer[u_layer] += 1
		patch.road_verge_instances = int(patch.get("road_verge_instances", 0)) + 1
		patch.road_verge_index = idx + 1
	return true


## Populates organic clustered meadow, slope, and open-wilderness ecological pockets
## (tufted grasses, wildflowers, flowering shrubs, mossy fieldstones & natural micro-props)
## strictly reusing already-active non-canopy patch rows (or seeding at most 1 biome-native
## row when an arid/alpine/volcanic near patch had none) with ZERO uniform grid dots.
func _plan_open_biome_pockets(key: Vector3i, patch: Dictionary, sample_ground: Callable, deadline_usec: int) -> bool:
	if FloraPolicy.owner_of(&"regional_ecotone", true, &"groundcover") != &"seed_ecotone_stream":
		return true
	if not bool(patch.get("open_pocket_built", false)):
		patch.open_pocket_built = true
		var candidates: Array = []
		var origin: Vector2 = patch.origin as Vector2
		# 14 focal organic fBM-modulated sweeps per 128m patch with 4-8 clustered satellites each
		# (lush natural carpets interspersed with breathable walkable clearings, ZERO uniform grid!).
		var pocket_count: int = 14
		for pi: int in range(pocket_count):
			var px_u: float = Plan.eco_unit(_world_seed, key.x * 19 + pi * 7, key.y * 23 + pi * 11, 8609)
			var pz_u: float = Plan.eco_unit(_world_seed, key.x * 31 + pi * 13, key.y * 17 + pi * 5, 8623)
			var pocket_center: Vector2 = origin + Vector2(
				lerpf(6.0, float(Layout.CELL_M) - 6.0, px_u),
				lerpf(6.0, float(Layout.CELL_M) - 6.0, pz_u)
			)
			# 2-octave smooth organic clump field: lush sweeps + natural walkable clearings
			var macro_n: float = Plan.eco_value_noise(_world_seed, pocket_center.x / 36.0, pocket_center.y / 36.0, 8641)
			var micro_n: float = Plan.eco_value_noise(_world_seed, pocket_center.x / 14.0, pocket_center.y / 14.0, 8647)
			var clump_strength: float = clampf(macro_n * 0.65 + micro_n * 0.35, 0.0, 1.0)
			if clump_strength < 0.24:
				continue
			var member_count: int = 4 + int(floorf(clump_strength * 4.5))
			for mi: int in range(member_count):
				var hx: int = key.x * 67 + pi * 29 + mi * 17
				var hz: int = key.y * 71 + pi * 37 + mi * 19
				var ang: float = TAU * Plan.eco_unit(_world_seed, hx, hz, 8663)
				var rad_m: float = lerpf(0.65, 5.8, sqrt(Plan.eco_unit(_world_seed, hx, hz, 8677)))
				var pt: Vector2 = pocket_center + Vector2(cos(ang), sin(ang)) * rad_m
				var rel: Vector2 = pt - origin
				if rel.x < 1.5 or rel.y < 1.5 or rel.x >= float(Layout.CELL_M) - 1.5 or rel.y >= float(Layout.CELL_M) - 1.5:
					continue
				candidates.append({"point": pt, "hx": hx, "hz": hz, "mi": mi, "clump": clump_strength})
		patch.open_pocket_candidates = candidates

	var cands: Array = patch.open_pocket_candidates as Array
	if cands.is_empty():
		return true

	var reusable_gc: Array = []
	var reusable_us: Array = []
	var reusable_lithic: Array = []
	for rk_v: Variant in patch.rows.keys():
		var rk: String = str(rk_v)
		var row_d: Dictionary = patch.rows[rk] as Dictionary
		var bl: int = int(row_d.get("band_layer", -1))
		if bl == Plan.Layer.GROUNDCOVER:
			reusable_gc.append({"key_id": rk, "row": row_d})
		elif bl == Plan.Layer.UNDERSTORY:
			reusable_us.append({"key_id": rk, "row": row_d})
		elif bl == Plan.Layer.LITHIC:
			reusable_lithic.append({"key_id": rk, "row": row_d})

	# If an open harsh-biome near patch (alpine/desert/volcanic/marsh) has no groundcover or
	# understory row yet, seed at most 1 verified biome-native row so ground is never barren
	# while keeping zero extra batches on already-populated town-outskirt patches.
	if reusable_gc.is_empty() and reusable_us.is_empty() and reusable_lithic.is_empty():
		var center_pt: Vector2 = (patch.origin as Vector2) + Vector2.ONE * (float(Layout.CELL_M) * 0.5)
		var c_weights := _layout.weights_at(center_pt)
		var c_trans := Layout.ecotone_transition_at(center_pt, c_weights)
		var c_biome: String = str(c_trans.get("primary_biome", "wildflower_meadow"))
		var c_belt: String = _resolve_belt_id_at(center_pt)
		var c_sb: String = resolve_sub_biome_id(c_belt, c_biome, 42.0, 0.25)
		if c_sb == "coastal_saltmarsh_harbor" and not FloraPolicy.is_coastal_context(StringName(c_biome), &"", 42.0):
			c_sb = str(ECOTONE_DEFAULT_SUB_BIOMES.get(c_biome, "dawncrest_alluvial_farmland"))
		if c_sb.is_empty():
			c_sb = str(ECOTONE_DEFAULT_SUB_BIOMES.get(c_biome, "dawncrest_alluvial_farmland"))
		var seed_cands: Array = _sub_biome_cluster_candidates(c_sb, 0)
		var seed_spec: Dictionary = _pick_forest_understory_spec(key, patch, "open_seed_" + c_sb, seed_cands, c_biome, 42.0)
		if not seed_spec.is_empty():
			var s_kid: String = str(seed_spec.key_id)
			var s_lyr: int = int(seed_spec.layer)
			if not patch.rows.has(s_kid):
				patch.rows[s_kid] = {"entry": seed_spec.entry, "role": str(seed_spec.role), "landmark": false,
					"cultivated": false, "layer": key.z, "band_layer": s_lyr, "poses": []}
			var s_rec := {"key_id": s_kid, "row": patch.rows[s_kid]}
			if s_lyr == Plan.Layer.GROUNDCOVER:
				reusable_gc.append(s_rec)
			elif s_lyr == Plan.Layer.LITHIC:
				reusable_lithic.append(s_rec)
			else:
				reusable_us.append(s_rec)
	if reusable_gc.is_empty() and reusable_us.is_empty() and reusable_lithic.is_empty():
		return true

	var first := true
	while int(patch.open_pocket_index) < cands.size():
		if not first and Time.get_ticks_usec() >= deadline_usec:
			return false
		first = false
		var idx: int = int(patch.open_pocket_index)
		var cand: Dictionary = cands[idx] as Dictionary
		var pt: Vector2 = cand["point"] as Vector2
		var hx: int = int(cand["hx"])
		var hz: int = int(cand["hz"])
		var mi: int = int(cand["mi"])
		if not _outside.call(pt):
			patch.open_pocket_index = idx + 1
			continue
		var ctx := _source.context(_world_seed, pt.x, pt.y)
		if bool(ctx.paved) or float(ctx.settlement) < 18.0 \
				or float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + 1.65 or float(ctx.water) < 1.8:
			patch.open_pocket_index = idx + 1
			continue
		var bucket: Array
		if mi == 0 and not reusable_us.is_empty():
			bucket = reusable_us
		elif mi == 3 and not reusable_lithic.is_empty() and Plan.eco_unit(_world_seed, hx, hz, 8681) < 0.42:
			bucket = reusable_lithic
		elif not reusable_gc.is_empty():
			bucket = reusable_gc
		elif not reusable_us.is_empty():
			bucket = reusable_us
		else:
			bucket = reusable_lithic
		var pick: Dictionary = bucket[posmod(hx * 13 + hz * 29 + mi, bucket.size())] as Dictionary
		var row_d: Dictionary = pick["row"] as Dictionary
		var entry: Dictionary = row_d["entry"] as Dictionary
		var u_layer: int = int(row_d.get("band_layer", Plan.Layer.GROUNDCOVER))
		var g: Dictionary = sample_ground.call(pt.x, pt.y)
		if g.get("pending", false):
			patch.waiting_support = true
			return false
		var max_slope: float = minf(float(entry.max_slope), 26.0)
		if not Plan.dry_site(g, max_slope, Plan.ECO_WATERBED_M):
			patch.open_pocket_index = idx + 1
			continue
		var weights := _layout.weights_at(pt)
		var transition := Layout.ecotone_transition_at(pt, weights)
		var biome_s: String = str(transition.get("primary_biome", "wildflower_meadow"))
		var pzone: StringName = FloraPolicy.zone_at(pt, {"biome": biome_s, "elevation_m": float(g.height_m)})
		var lyr_sn: StringName = &"lithic" if u_layer == Plan.Layer.LITHIC else (&"understory" if u_layer == Plan.Layer.UNDERSTORY else &"groundcover")
		if not FloraPolicy.admit(StringName(str(entry.id)), StringName(biome_s), pzone, lyr_sn, float(g.height_m)):
			patch.open_pocket_index = idx + 1
			continue
		var scale: float = _microvoxel_proportion_scale(entry, u_layer, lerpf(0.68, 1.00, Plan.eco_unit(_world_seed, hx, hz, 8693)))
		var rect: Rect2 = entry.rect
		var radius: float = rect.position.abs().max(rect.end.abs()).length() * scale
		var pocket_road_pad: float = 1.15 if u_layer == Plan.Layer.GROUNDCOVER else 1.85
		if float(ctx.road) < Plan.ECO_ROAD_CORRIDOR_M + radius + pocket_road_pad:
			patch.open_pocket_index = idx + 1
			continue
		var core: float = radius * (0.24 if u_layer == Plan.Layer.GROUNDCOVER else 0.50)
		var blocked: int = _blocked.call(pt, maxf(core, radius + 1.65), false, sample_ground)
		if blocked < 0:
			patch.waiting_support = true
			return false
		if blocked > 0 or (u_layer != Plan.Layer.GROUNDCOVER and _too_close(patch, pt, core)):
			patch.open_pocket_index = idx + 1
			continue
		var ground: float = float(g.height_m)
		var embed: float = 0.08 if u_layer == Plan.Layer.GROUNDCOVER else 0.16
		var bottom: float = ground - embed
		var yaw: float = TAU * Plan.eco_unit(_world_seed, hx, hz, 8707)
		var basis := Basis(Vector3.UP, yaw) * Basis.from_scale(Vector3.ONE * scale)
		var xz: Vector2 = pt - (patch.origin as Vector2)
		var pose := Transform3D(basis, Vector3(xz.x, bottom, xz.y) - basis * Vector3(0.0, float(entry.min_y), 0.0))
		(row_d["poses"] as Array).append({
			"pose": pose,
			"rank": Plan.eco_unit(_world_seed, hx, hz, 8719),
			"band": -1,
			"ground": ground,
		})
		if u_layer != Plan.Layer.GROUNDCOVER:
			_take(patch, pt, core)
		_telemetry.slots_by_layer[u_layer] += 1
		_telemetry.placed_by_layer[u_layer] += 1
		patch.open_pocket_instances = int(patch.get("open_pocket_instances", 0)) + 1
		patch.open_pocket_index = idx + 1
	return true


func _plan_next(key: Vector3i, patch: Dictionary, sample_ground: Callable) -> void:
	var group: Dictionary = patch.groups[patch.group_index]
	var plantings: Array = _plantings.get(key, [])
	var cell := Vector2i(key.x, key.y)
	var point := Vector2.ZERO
	var cultivated: bool = not str(group.cultivated).is_empty()
	var landmark: bool = group.landmark
	var salt: int = group.salt
	if cultivated:
		if patch.index >= plantings.size():
			_advance_group(patch)
			return
		if plantings[patch.index].role != group.cultivated:
			patch.index += 1
			return
		point = plantings[patch.index].point
	elif landmark:
		# Each two-by-two cell square has one candidate knoll. Local retries
		# find a bearing surface without creating clusters at stream boundaries.
		var district := Vector2i((Vector2(cell) / 2.0).floor())
		var winner := district * 2 + Vector2i(
			int(_layout.unit(district.x, district.y, 191) * 2.0),
			int(_layout.unit(district.x, district.y, 192) * 2.0))
		if cell != winner or patch.index >= 6:
			_advance_group(patch)
			return
		point = patch.origin + Vector2.ONE * 20.0 + Vector2(
			_layout.unit(cell.x, cell.y, salt + patch.index * 3),
			_layout.unit(cell.x, cell.y, salt + patch.index * 3 + 1)) * (Layout.CELL_M - 40.0)
	else:
		var step_m: int = group.step
		@warning_ignore("integer_division")
		var dim := Layout.CELL_M / step_m
		if patch.index >= dim * dim:
			_advance_group(patch)
			return
		point = _layout.point_in_cell(cell, step_m, patch.index, salt)
	patch.index += 1
	if not _outside.call(point):
		return
	var grid := Vector2i((point * 4.0).floor())
	var weights := _layout.weights_at(point)
	if not cultivated and not landmark:
		var town_distance := INF
		if key.z == 0:
			for town: Vector2 in _towns:
				town_distance = minf(town_distance, town.distance_to(point))
		var density := _layout.density(point, key.z == 0, weights, town_distance)
		if _layout.unit(grid.x, grid.y, salt + 2) > density:
			return
	var biome := _asset_pool.canonical_biome(_layout.biome_at(weights, _layout.unit(grid.x, grid.y, salt + 3)))
	var entry := _pick_entry(group, patch, point, biome)
	if entry.is_empty():
		return
	var rect: Rect2 = entry.rect
	var radius := rect.position.abs().max(rect.end.abs()).length()
	var yaw := TAU * _layout.unit(grid.x, grid.y, salt + 5)
	var blocked: int = _blocked.call(point, radius, cultivated, sample_ground)
	if blocked < 0:
		patch.index -= 1
		patch.waiting_support = true
		return
	if blocked > 0:
		return
	var spacing := maxf(radius * (0.85 if key.z == 0 else 0.60), entry.spacing * 0.5)
	if _too_close(patch, point, spacing):
		return
	var g: Dictionary = sample_ground.call(point.x, point.y)
	if g.get("pending", false):
		patch.index -= 1
		patch.waiting_support = true
		return
	var max_slope: float = entry.max_slope
	if not Plan.dry_site(g, max_slope, 0.06):
		return
	var height := float(g.height_m)
	var next_layer_sn: StringName = &"canopy" if key.z == 0 else &"understory"
	if not FloraPolicy.admit(StringName(str(entry.id)), StringName(biome), &"", next_layer_sn, height):
		return
	if landmark:
		var lowest := height
		var highest := height
		for uv: Vector2 in [Vector2(0.22, 0.22), Vector2(0.22, 0.78), Vector2(0.78, 0.22), Vector2(0.78, 0.78)]:
			var p: Vector2 = point + (rect.position + uv * rect.size).rotated(-yaw)
			var foot: Dictionary = sample_ground.call(p.x, p.y)
			if foot.get("pending", false):
				patch.index -= 1
				patch.waiting_support = true
				return
			if not Plan.dry_site(foot, max_slope, 0.06):
				return
			lowest = minf(lowest, float(foot.height_m))
			highest = maxf(highest, float(foot.height_m))
		if highest - lowest > entry.size.y * 0.30:
			return
		height = lowest
	elif entry.rooted:
		# Sink the root flare cleanly on hills so trunks stay vertical and grounded.
		var root_r := clampf(radius * 0.18, 0.25, 0.65)
		height -= clampf(maxf(0.20, tan(deg_to_rad(clampf(float(g.slope_deg), 0.0, 36.0))) * root_r * 1.8), 0.20, 0.75)
	var xz: Vector2 = point - patch.origin
	var pose := Transform3D(Basis(Vector3.UP, yaw), Vector3(xz.x, height - entry.min_y, xz.y))
	var key_id := "%s/%s" % [entry.id, group.cultivated]
	if not patch.rows.has(key_id):
		patch.rows[key_id] = {"entry": entry, "role": group.cultivated if cultivated else group.role,
			"landmark": landmark, "cultivated": cultivated, "layer": key.z, "band_layer": -1, "poses": []}
	patch.rows[key_id].poses.append({"pose": pose, "rank": _layout.unit(grid.x, grid.y, salt + 6),
		"band": -1, "ground": height})
	_take(patch, point, spacing)
	if landmark:
		_advance_group(patch)


func _advance_group(patch: Dictionary) -> void:
	patch.index = 0
	patch.group_index += 1


func _pick_entry(group: Dictionary, patch: Dictionary, point: Vector2, biome: String, elevation_m: float = 0.0) -> Dictionary:
	var local := Vector2i((point / Layout.CLIMATE_STEP_M).floor())
	var belt_id: String = _resolve_belt_id_at(point)
	var is_volcanic_ctx: bool = (
		belt_id == "copper_uplands"
		or (belt_id != "red_mesa" and (point.distance_to(Vector2(-6450.0, -1950.0)) <= 1280.0 or point.distance_to(Vector2(-8650.0, -2850.0)) <= 1320.0))
	)
	var eff_biome: String = "volcanic_ash" if (is_volcanic_ctx and biome in ["arid_desert", "terracotta_canyon", "coastal_harbor"]) else biome
	var canopy_hint: float = 0.72 if int(group.layer) == 0 and eff_biome == "emerald_forest" else 0.25
	var sub_biome_id: String = resolve_sub_biome_id(belt_id, eff_biome, elevation_m, canopy_hint)
	if is_volcanic_ctx and _sub_biomes.has("cinder_charred_thicket"):
		sub_biome_id = "cinder_charred_thicket"
	var key := "%s/%d/%d/%s/%s" % [group.key, local.x, local.y, eff_biome, sub_biome_id]
	if not patch.palettes.has(key):
		var ids: PackedStringArray = group.biomes.get(eff_biome, PackedStringArray())
		if eff_biome != "universal":
			ids = ids.duplicate()
			ids.append_array(group.biomes.get("universal", PackedStringArray()))
		if ids.is_empty():
			patch.palettes[key] = {}
		else:
			var sb_profile: Dictionary = _sub_biomes.get(sub_biome_id, {}) as Dictionary
			var sb_tree_weights: Dictionary = sb_profile.get("tree_species_weights", {}) as Dictionary
			var sb_buildings: Array = sb_profile.get("regional_buildings", []) as Array
			var favored_ids := PackedStringArray()
			if not sb_tree_weights.is_empty() or not sb_buildings.is_empty():
				for cand_id: String in ids:
					if sb_tree_weights.has(cand_id) or cand_id in sb_buildings:
						favored_ids.append(cand_id)
			var query: Dictionary = group.query.duplicate()
			query.candidate_ids = favored_ids if not favored_ids.is_empty() else ids
			if not eff_biome.is_empty():
				query.preferred_biome = eff_biome
			var selected := _asset_pool.select_candidate(query, _world_seed, "ecotone/" + key)
			patch.palettes[key] = group.entries.get(selected.get("assetId", ""), {})
	return patch.palettes[key]


func _too_close(patch: Dictionary, point: Vector2, spacing: float) -> bool:
	var bin := Vector2i((point / 8.0).floor())
	var reach := ceili((spacing + patch.max_spacing) / 8.0)
	for z in range(bin.y - reach, bin.y + reach + 1):
		for x in range(bin.x - reach, bin.x + reach + 1):
			for p: Vector3 in patch.taken.get(Vector2i(x, z), []):
				if point.distance_squared_to(Vector2(p.x, p.y)) < (spacing + p.z) ** 2:
					return true
	return false


func _load_parts(id: String) -> Dictionary:
	if _parts.has(id):
		return _parts[id]
	var result: Dictionary = _hydrator.call("hydrate_asset", id, null, Transform3D.IDENTITY, {
		"collision": false, "forbid_temp_fallback": true, "allow_registry_fallback": false})
	var node := result.get("node") as Node3D
	if not result.get("ok", false) or node == null:
		if is_instance_valid(node):
			node.free()
		_record_missing(id, "hydration_failed")
		_parts[id] = {}
		return {}
	var lod_roots: Dictionary = {}
	var groups: Dictionary = result.get("lod_nodes", {})
	for level: int in groups:
		for lod_root: Node3D in groups[level]:
			lod_roots[lod_root.get_instance_id()] = level
	var parts := {0: [], 1: [], 2: []}
	_collect_parts(node, Transform3D.IDENTITY, 0, lod_roots, parts)
	node.free()
	for level in 3:
		if parts[level].is_empty():
			_record_missing(id, "incomplete_streaming_lods")
			_parts[id] = {}
			return {}
	var record := {"levels": parts, "source": result.hydrated_from, "path": result.glb_path}
	_parts[id] = record
	return record


func _collect_parts(node: Node, parent: Transform3D, level: int, lod_roots: Dictionary, parts: Dictionary) -> void:
	if node is Node3D:
		var id := node.get_instance_id()
		if not node.visible and not lod_roots.has(id):
			return
		level = lod_roots.get(id, level)
		parent *= node.transform
	if node is MeshInstance3D and node.mesh != null and node.mesh.get_surface_count() > 0:
		var mesh: Mesh = node.mesh
		for surface in mesh.get_surface_count():
			var active: Material = node.get_active_material(surface)
			if active != mesh.surface_get_material(surface):
				if mesh == node.mesh:
					mesh = mesh.duplicate(false)
				mesh.surface_set_material(surface, active)
		parts[level].append({"mesh": mesh, "transform": parent})
	for child: Node in node.get_children():
		_collect_parts(child, parent, level, lod_roots, parts)


func _batch_lod(batch: Dictionary, edge_distance: float) -> int:
	var lod_floor: int = TIER_LODS.get(_tier, 1)
	var near_threshold := 56.0 if batch.lod == 0 else 48.0
	var middle_threshold := 152.0 if batch.lod < 2 else 136.0
	var wanted := maxi(lod_floor, 0 if edge_distance < near_threshold else (1 if edge_distance < middle_threshold else 2))
	var vertices: Array = batch.entry.lod_vertices
	# Keep foreground micro-voxel shrubs, boulders & trees at crisp LOD0 (never demote 2-6 foreground
	# instances straight to blocky LOD1/LOD2!); apply sane instanced GPU budgets only on dense/midground patches.
	var lod0_cap: int = 1250000 if edge_distance <= near_threshold else 420000
	if wanted == 0 and batch.poses.size() > 1 and vertices.size() >= 1 and int(vertices[0]) * batch.poses.size() > lod0_cap:
		wanted = 1
	if wanted == 1 and edge_distance > 115.0 and vertices.size() >= 2 and int(vertices[1]) * batch.poses.size() > 480000:
		wanted = 2
	return wanted


func _visible_count(batch: Dictionary, distance: float, lod: int) -> int:
	# W2-05 softened mid-field culling curve: preserve lush 128-320 m silhouettes
	# while keeping Low strictly lighter than High and honoring vertex ceilings.
	var habitat_budget := lerpf(1.0, 0.56, smoothstep(145.0, 480.0, distance))
	if _tier == "low" and not batch.cultivated and not batch.landmark:
		habitat_budget *= 0.68
	var count := ceili(batch.poses.size() * habitat_budget)
	var vertices: Array = batch.entry.lod_vertices
	if distance > 145.0 and lod >= 0 and lod < vertices.size() and int(vertices[lod]) > 0:
		var vertex_budget := lerpf(185000.0, 68000.0, smoothstep(145.0, 460.0, distance))
		count = mini(count, floori(vertex_budget / float(vertices[lod])))
	return maxi(1, count)


func _set_visible_count(batch: Dictionary, distance: float) -> void:
	var count := _visible_count(batch, distance, batch.get("active_lod", batch.lod))
	if count != batch.visible_count:
		for node: MultiMeshInstance3D in batch.nodes:
			node.multimesh.visible_instance_count = count
		batch.visible_count = count


func _set_batch_view(patch: Dictionary, key_id: String, distance: float, edge_distance: float = -1.0) -> void:
	var batch: Dictionary = patch.batches[key_id]
	if batch.poses.is_empty():
		return
	var id: String = batch.entry.id
	var eff_edge_dist: float = edge_distance if edge_distance >= 0.0 else distance
	var wanted := _batch_lod(batch, eff_edge_dist)
	if wanted == batch.lod:
		_set_visible_count(batch, distance)
		var cur_used: int = int(batch.get("active_lod", batch.lod))
		var cur_band_layer: int = int(batch.get("band_layer", -1))
		var cur_no_shadow_role: bool = (
			cur_band_layer == Plan.Layer.GROUNDCOVER
			or cur_band_layer == Plan.Layer.UNDERSTORY
			or str(batch.role) in ["grass", "fern", "reed", "wildflower", "flower", "aquatic_plant", "fungus", "moss", "groundcover", "shrub", "pebble", "hedge"]
		)
		var cur_shadows: bool = cur_used == 0 and distance <= 90.0 and int(batch.layer) == 0 and not cur_no_shadow_role
		var cur_cast_mode: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if cur_shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		for existing_mmi: MultiMeshInstance3D in batch.nodes:
			if existing_mmi != null and is_instance_valid(existing_mmi) and existing_mmi.cast_shadow != cur_cast_mode:
				existing_mmi.cast_shadow = cur_cast_mode
		return
	# Macro dioramas and landform recipes are terrain generators, never props.
	var row: Dictionary = _band_entries.get(id, {}).get("row", {})
	if row.is_empty():
		row = _asset_pool.get_entry(id)
	if Plan.eco_catalog_class(row) == "macro_diorama" or _asset_pool.world_mesh_route(id) == "landform_recipe":
		_telemetry.macro_diorama_blocked += 1
		batch.lod = wanted
		return
	var band_layer: int = batch.get("band_layer", -1)
	var is_groundcover_role: bool = band_layer == Plan.Layer.GROUNDCOVER or str(batch.role) in ["grass", "fern", "reed", "wildflower", "flower", "aquatic_plant", "fungus", "moss", "groundcover", "pebble"]
	var is_shrub_role: bool = band_layer == Plan.Layer.UNDERSTORY or str(batch.role) in ["shrub", "hedge"]
	var range_end: float = 295.0 if int(batch.layer) == 0 else (90.0 if is_groundcover_role else 155.0)
	var data := _load_parts(id)
	if data.is_empty():
		batch.lod = wanted
		return
	var used: int = wanted
	var count := _visible_count(batch, distance, used)
	var parts_list: Array = data.levels[used]
	var target_parts: int = parts_list.size()
	var pose_count: int = batch.poses.size()
	# RTX 4060 shadow cap: ONLY close-range LOD0 canopy & boulder batches (<= 90m) cast shadows;
	# grass, wildflowers, shrubs, pebbles, and all LOD1/LOD2 batches disable shadows.
	var shadows: bool = used == 0 and distance <= 90.0 and int(batch.layer) == 0 and not is_groundcover_role and not is_shrub_role
	var cast_mode: GeometryInstance3D.ShadowCastingSetting = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if shadows else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var eco_layer_name: String = Plan.LAYER_NAMES[band_layer] if band_layer >= 0 else ""

	# Reuse existing MultiMesh / MultiMeshInstance3D nodes across LOD transitions;
	# only free excess tail nodes when the new LOD has fewer sub-parts.
	var existing_nodes: Array = batch.nodes
	if existing_nodes.size() > target_parts:
		for ex_i: int in range(target_parts, existing_nodes.size()):
			var ex_node: MultiMeshInstance3D = existing_nodes[ex_i] as MultiMeshInstance3D
			if ex_node != null and is_instance_valid(ex_node):
				_unregister_batch_node(ex_node)
				if ex_node.get_parent() != null:
					ex_node.get_parent().remove_child(ex_node)
				ex_node.free()
			_telemetry.multimesh_freed += 1
		existing_nodes.resize(target_parts)

	var part_xfs: Dictionary = batch.get("part_transforms", {}) as Dictionary
	batch["part_transforms"] = part_xfs

	for part_idx: int in range(target_parts):
		var part: Dictionary = parts_list[part_idx]
		var mesh: Mesh = part.mesh
		var part_xf: Transform3D = part.transform
		var mesh_aabb: AABB = mesh.get_aabb()
		var instance: MultiMeshInstance3D = null
		var mm: MultiMesh = null
		var reused: bool = false

		if part_idx < existing_nodes.size() and is_instance_valid(existing_nodes[part_idx]):
			instance = existing_nodes[part_idx] as MultiMeshInstance3D
			mm = instance.multimesh
			if mm == null:
				mm = MultiMesh.new()
				mm.transform_format = MultiMesh.TRANSFORM_3D
				instance.multimesh = mm
			reused = true
			_telemetry.multimesh_reused += 1
		else:
			mm = MultiMesh.new()
			mm.transform_format = MultiMesh.TRANSFORM_3D
			instance = MultiMeshInstance3D.new()
			instance.name = "%s_%d" % [id, part_idx]
			instance.multimesh = mm
			instance.visibility_range_end = range_end
			instance.visibility_range_end_margin = 20.0
			instance.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
			instance.set_meta("entry_id", id)
			instance.set_meta("regional_role", batch.role)
			instance.set_meta("asset_category", batch.entry.category)
			instance.set_meta("hydrated_from", data.source)
			instance.set_meta("glb_path", data.path)
			instance.set_meta("ecology_layer", eco_layer_name)
			patch.root.add_child(instance)
			existing_nodes.append(instance)
			_telemetry.multimesh_created += 1
			_register_batch_node(instance, id)

		mm.mesh = mesh
		var count_changed: bool = (mm.instance_count != pose_count)
		if count_changed:
			mm.instance_count = pose_count
		mm.visible_instance_count = count

		var prev_xf: Variant = part_xfs.get(part_idx, null)
		var need_xform_upload: bool = (
			not reused
			or count_changed
			or not (prev_xf is Transform3D)
			or not (prev_xf as Transform3D).is_equal_approx(part_xf)
		)
		var boundary := AABB()
		if need_xform_upload:
			for i: int in range(pose_count):
				var pose: Transform3D = batch.poses[i].pose * part_xf
				var bounds: AABB = pose * mesh_aabb
				boundary = bounds if i == 0 else boundary.merge(bounds)
				mm.set_instance_transform(i, pose)
			part_xfs[part_idx] = part_xf
		else:
			for i: int in range(pose_count):
				var pose: Transform3D = batch.poses[i].pose * part_xf
				var bounds: AABB = pose * mesh_aabb
				boundary = bounds if i == 0 else boundary.merge(bounds)
		mm.custom_aabb = boundary
		instance.visibility_range_end = range_end
		instance.cast_shadow = cast_mode
		instance.set_meta("lod_level", used)
		if _store_headless_transform_meta:
			if need_xform_upload:
				_store_headless_dummy_transforms(instance, batch.poses, part_xf)
		elif instance.has_meta("instance_transforms"):
			instance.remove_meta("instance_transforms")

	for excess_k_v: Variant in part_xfs.keys():
		if int(excess_k_v) >= target_parts:
			part_xfs.erase(excess_k_v)

	batch.nodes = existing_nodes
	batch.lod = wanted
	batch.active_lod = used
	batch.visible_count = count


func _store_headless_dummy_transforms(instance: MultiMeshInstance3D, poses: Array, part_xf: Transform3D) -> void:
	# Only invoked when running under the headless dummy renderer (which discards
	# MultiMesh GPU buffers). Live GPU runs never duplicate transforms in metadata.
	var transforms: Array[Transform3D] = []
	transforms.resize(poses.size())
	for i: int in range(poses.size()):
		transforms[i] = poses[i].pose * part_xf
	instance.set_meta("instance_transforms", transforms)


func get_active_batch_nodes() -> Array[MultiMeshInstance3D]:
	var out: Array[MultiMeshInstance3D] = []
	var stale_ids: Array[int] = []
	for iid_v: Variant in _active_batch_nodes.keys():
		var iid: int = int(iid_v)
		var node_v: Variant = _active_batch_nodes[iid_v]
		if node_v is MultiMeshInstance3D and is_instance_valid(node_v):
			out.append(node_v as MultiMeshInstance3D)
		else:
			stale_ids.append(iid)
	for iid: int in stale_ids:
		_active_batch_nodes.erase(iid)
		_active_macro_batch_ids.erase(iid)
	return out


func _count_active_batch_nodes() -> int:
	var live_count: int = 0
	var stale_ids: Array[int] = []
	for iid_v: Variant in _active_batch_nodes.keys():
		var iid: int = int(iid_v)
		var node_v: Variant = _active_batch_nodes[iid_v]
		if node_v is MultiMeshInstance3D and is_instance_valid(node_v):
			live_count += 1
		else:
			stale_ids.append(iid)
	for iid: int in stale_ids:
		_active_batch_nodes.erase(iid)
		_active_macro_batch_ids.erase(iid)
	return live_count


func status() -> Dictionary:
	var roles: Dictionary = {}
	var layers: Dictionary = {}
	var visible := 0
	var draws := 0
	var transition_pairs := _empty_transition_pair_counts()
	var blended_flora_instances := 0
	var edge_scatter_instances := 0
	var forest_understory_instances := 0
	var transition_patches_active := 0
	for patch: Dictionary in _patches.values():
		var patch_has_batches := false
		for batch: Dictionary in patch.batches.values():
			if batch.nodes.is_empty():
				continue
			patch_has_batches = true
			roles[batch.role] = int(roles.get(batch.role, 0)) + batch.poses.size()
			var band_layer: int = batch.get("band_layer", -1)
			if band_layer >= 0:
				var name: String = Plan.LAYER_NAMES[band_layer]
				layers[name] = int(layers.get(name, 0)) + batch.poses.size()
			visible += batch.visible_count
			draws += batch.nodes.size()
		if patch_has_batches:
			forest_understory_instances += int(patch.get("forest_understory_instances", 0))
		if patch_has_batches and bool(patch.get("has_transition", false)):
			transition_patches_active += 1
			blended_flora_instances += int(patch.get("blended_flora_instances", 0))
			edge_scatter_instances += int(patch.get("edge_scatter_instances", 0))
			var patch_pairs: Dictionary = patch.get("ecotone_pairs", {}) as Dictionary
			for pair_k: Variant in patch_pairs.keys():
				var pk := str(pair_k)
				transition_pairs[pk] = int(transition_pairs.get(pk, 0)) + int(patch_pairs[pair_k])
	return {"enabled": enabled(), "patches": _patches.size(), "pending_patches": _queue.size(),
		"range_m": ENTER_M[0], "instances_by_role": roles, "selected_instances": visible, "batches": draws,
		"missing": _missing.keys(), "missing_reasons": _missing.duplicate(), "instances_by_layer": layers,
		"bands": _telemetry.bands.duplicate(), "macro_diorama_instantiations": _macro_instantiations(),
		"multimesh_live": int(_telemetry.multimesh_created) - int(_telemetry.multimesh_freed),
		"multimesh_reused": int(_telemetry.get("multimesh_reused", 0)),
		"transition_pairs": transition_pairs,
		"blended_flora_instances": blended_flora_instances,
		"edge_scatter_instances": edge_scatter_instances,
		"forest_understory_instances": forest_understory_instances,
		"transition_patches_active": transition_patches_active}


func _macro_instantiations() -> int:
	if not is_instance_valid(_root) or _active_macro_batch_ids.is_empty():
		return 0
	var stale_ids: Array[int] = []
	for iid_v: Variant in _active_macro_batch_ids.keys():
		var iid: int = int(iid_v)
		var node_v: Variant = _active_batch_nodes.get(iid, null)
		if not (node_v is MultiMeshInstance3D and is_instance_valid(node_v)):
			stale_ids.append(iid)
	for iid: int in stale_ids:
		_active_macro_batch_ids.erase(iid)
		_active_batch_nodes.erase(iid)
	return _active_macro_batch_ids.size()


## Detailed ecology evidence: band layer consumption, catalog intake, support
## rejections and the MultiMesh lifecycle (live, created, reused and freed batches).
func get_ecotone_telemetry() -> Dictionary:
	var base := status()
	var catalog := {}
	for layer: int in _band_rows:
		var roles := {}
		for role: String in _band_rows[layer]:
			roles[role] = _band_rows[layer][role].size()
		catalog[Plan.LAYER_NAMES[layer]] = roles
	var placed := {}
	var slots := {}
	for layer in Plan.LAYER_NAMES.size():
		placed[Plan.LAYER_NAMES[layer]] = _telemetry.placed_by_layer[layer]
		slots[Plan.LAYER_NAMES[layer]] = _telemetry.slots_by_layer[layer]
	var multimesh_nodes := _count_active_batch_nodes() if is_instance_valid(_root) else 0
	var patch_roots := 0
	if is_instance_valid(_root):
		for patch: Dictionary in _patches.values():
			if is_instance_valid(patch.get("root")):
				patch_roots += 1
	var nodes := patch_roots + multimesh_nodes
	base.merge({"catalog": catalog, "placed_by_layer": placed, "slots_by_layer": slots,
		"habitats": _telemetry.habitats.duplicate(), "sub_biomes": _telemetry.sub_biomes.duplicate(),
		"unadmitted": _telemetry.unadmitted.duplicate(),
		"rejected": _telemetry.rejected.duplicate(),
		"chunks_planned": _telemetry.chunks_planned, "lattices_cached": _lattices.size(),
		"max_base_gap_m": _telemetry.max_base_gap_m, "max_slope_deg": _telemetry.max_slope_deg,
		"macro_rows_rejected": _telemetry.macro_rows_rejected, "macro_diorama_blocked": _telemetry.macro_diorama_blocked,
		"multimesh_created": _telemetry.multimesh_created, "multimesh_freed": _telemetry.multimesh_freed,
		"multimesh_reused": _telemetry.multimesh_reused,
		"multimesh_nodes": multimesh_nodes, "nodes": nodes, "patches_unloaded": _telemetry.patches_unloaded,
		"band_missing": _band_missing.duplicate(), "root_alive": is_instance_valid(_root),
		"cumulative_transition_pairs": (_telemetry.get("transition_pairs", _empty_transition_pair_counts()) as Dictionary).duplicate(),
		"cumulative_blended_flora_instances": int(_telemetry.get("blended_flora_instances", 0)),
		"cumulative_edge_scatter_instances": int(_telemetry.get("edge_scatter_instances", 0)),
		"cumulative_forest_understory_instances": int(_telemetry.get("forest_understory_instances", 0)),
		"flat_disc_trees_filtered": int(_telemetry.get("flat_disc_trees_filtered", 0)),
		"palette_zones": (_telemetry.get("palette_zones", {}) as Dictionary).duplicate(),
		"canopy_scale_min": float(_telemetry.get("canopy_scale_min", 0.0)),
		"canopy_scale_max": float(_telemetry.get("canopy_scale_max", 0.0))})
	return base
