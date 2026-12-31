extends RefCounted

const FALLBACK = preload("res://scripts/terrain_services/terrain_procedural_fallback.gd")
const MESH_UPLOADER = preload("res://scripts/terrain_services/terrain_mesh_uploader.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")

## Scatter asset library owned by the TerrainMeshUploader slice of SeedTerrainStreamer.
##
## Single owner of the shared scatter meshes/materials, the real catalog GLB LOD0 pools,
## the botanical wind materials, and the per-chunk MultiMesh scatter builder
## (ZERO 2-box cubes, ZERO stacked 7-sided N64 cones).

const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const DEFAULT_CATALOG_DIR: String = "res://assets/catalog"
const BIOME_RULES_PATH: String = "res://data/full_catalog_biome_rules.json"
const MAX_VARIANTS_PER_CHUNK_POOL: int = 2
const MAX_VARIANTS_PER_CHUNK_DENSE_POOL: int = 3
const MAX_SCATTER_BATCHES_PER_CHUNK: int = 16

const CANONICAL_SUB_BIOMES: Array[String] = [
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

const SUB_BIOME_SCATTER_MAP: Dictionary = {
	"birch_sunlit_grove": {
		"tree": "tree_forest", "shrub": "shrub_evergreen", "grass": "grass_tuft",
		"wildflower": "wildflower", "boulder": "boulder", "outcrop": "outcrop",
		"roadside": "roadside_bramble", "timber": "fallen_timber", "micro_prop": "micro_prop_forest",
		"clump_m": 10.5, "cluster_boost": 1.32,
	},
	"ancient_dense_pinewood": {
		"tree": "tree_forest", "shrub": "shrub_evergreen", "grass": "grass_tuft",
		"wildflower": "wildflower", "boulder": "boulder", "outcrop": "outcrop",
		"roadside": "roadside_bramble", "timber": "fallen_timber", "micro_prop": "micro_prop_forest",
		"clump_m": 11.5, "cluster_boost": 1.34,
	},
	"mistfen_willow_mire": {
		"tree": "tree_marsh", "shrub": "shrub_evergreen", "grass": "grass_mistfen",
		"wildflower": "grass_mistfen", "boulder": "boulder", "outcrop": "outcrop",
		"roadside": "roadside_bramble", "timber": "fallen_timber", "micro_prop": "micro_prop_forest",
		"clump_m": 9.5, "cluster_boost": 1.38,
	},
	"highland_windswept_larch": {
		"tree": "tree_alpine", "shrub": "shrub_alpine", "grass": "grass_alpine",
		"wildflower": "wildflower", "boulder": "boulder_alpine", "outcrop": "outcrop",
		"roadside": "shrub_alpine", "timber": "fallen_timber", "micro_prop": "micro_prop_alpine",
		"clump_m": 11.5, "cluster_boost": 1.26,
	},
	"alpine_frost_ridge": {
		"tree": "tree_alpine", "shrub": "shrub_alpine", "grass": "grass_alpine",
		"wildflower": "grass_alpine", "boulder": "boulder_alpine", "outcrop": "outcrop",
		"roadside": "shrub_alpine", "timber": "boulder_alpine", "micro_prop": "micro_prop_alpine",
		"clump_m": 12.0, "cluster_boost": 1.22,
	},
	"cinder_charred_thicket": {
		"tree": "tree_basalt", "shrub": "shrub_arid", "grass": "grass_volcanic",
		"wildflower": "micro_prop_volcanic", "boulder": "boulder_volcanic", "outcrop": "outcrop_volcanic",
		"roadside": "shrub_arid", "timber": "boulder_volcanic", "micro_prop": "micro_prop_volcanic",
		"clump_m": 11.5, "cluster_boost": 1.24,
	},
	"coastal_saltmarsh_harbor": {
		"tree": "tree_coastal", "shrub": "shrub_coastal", "grass": "grass_coastal",
		"wildflower": "grass_coastal", "boulder": "boulder_coastal", "outcrop": "outcrop",
		"roadside": "shrub_coastal", "timber": "boulder_coastal", "micro_prop": "micro_prop_coastal",
		"clump_m": 10.0, "cluster_boost": 1.28,
	},
	"steppe_windgrass_plateau": {
		"tree": "tree_steppe", "shrub": "shrub_arid", "grass": "grass_steppe",
		"wildflower": "wildflower", "boulder": "boulder", "outcrop": "outcrop_desert",
		"roadside": "roadside_bramble", "timber": "boulder", "micro_prop": "micro_prop_arid",
		"clump_m": 10.5, "cluster_boost": 1.28,
	},
	"amber_canyon_badlands": {
		"tree": "tree_canyon", "shrub": "shrub_arid", "grass": "grass_arid",
		"wildflower": "micro_prop_arid", "boulder": "boulder_volcanic", "outcrop": "outcrop_desert",
		"roadside": "shrub_arid", "timber": "outcrop_desert", "micro_prop": "micro_prop_arid",
		"clump_m": 12.0, "cluster_boost": 1.22,
	},
	"dawncrest_alluvial_farmland": {
		"tree": "tree_meadow", "shrub": "shrub_evergreen", "grass": "grass_tuft",
		"wildflower": "wildflower", "boulder": "boulder", "outcrop": "outcrop",
		"roadside": "roadside_bramble", "timber": "fallen_timber", "micro_prop": "micro_prop_forest",
		"clump_m": 9.0, "cluster_boost": 1.36,
	},
	"underdark_mycelium_cavern": {
		"tree": "tree_forest", "shrub": "shrub_subterranean", "grass": "grass_subterranean",
		"wildflower": "grass_subterranean", "boulder": "boulder_subterranean", "outcrop": "outcrop_subterranean",
		"roadside": "shrub_subterranean", "timber": "boulder_subterranean", "micro_prop": "micro_prop_subterranean",
		"clump_m": 10.0, "cluster_boost": 1.30,
	},
	"deepwell_salt_karst_darkriver": {
		"tree": "tree_alpine", "shrub": "shrub_subterranean", "grass": "grass_subterranean",
		"wildflower": "pebble_cluster", "boulder": "boulder_subterranean", "outcrop": "outcrop_subterranean",
		"roadside": "shrub_subterranean", "timber": "outcrop_subterranean", "micro_prop": "micro_prop_subterranean",
		"clump_m": 11.0, "cluster_boost": 1.24,
	},
}

# Ordered real-catalog GLB pools (res://assets/catalog/<id>.glb) verified against
# godot/data/full_catalog_registry.json (worldBakeRoute == "world_glb", glbRelPath != "").
# All present GLBs in each pool are extracted once into the shared per-asset-ID LOD0 cache
# and batched into multi-species MultiMeshInstance3D draws at runtime.
const CATALOG_SCATTER_POOLS: Dictionary = {
	"tree_meadow": [
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_tiered_canopy_ancient_oak",
		"c10_bir_waterside_weeping_willow",
		"c6_home_red_apple_tree",
		"eco_can_orchard_apple_tree_gnarled",
		"c10_bir_verdant_tulip_poplar",
	],
	"tree_forest": [
		"c10_bir_buttress_giant_whitebirch",
		"c10_bir_mossy_old_beech_tree",
		"c10_bir_tiered_canopy_ancient_oak",
		"c10_bir_twin_trunk_silverbirch",
		"c10_bir_vine_draped_ancient_elm",
		"c10_bir_towering_silver_poplar",
		"c10_bir_verdant_tulip_poplar",
		"eco_can_spruce_conifer_tiered_tall",
	],
	"tree_silverwood_shrine": [
		"c5_flr_spring_blossom_cherry_tree",
		"c10_bir_fruited_wild_cherry_tree",
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_tiered_canopy_ancient_oak",
	],
	"tree_autumn_grove": [
		"c5_flr_autumn_crimson_maple_tree",
		"c1_flora_autumn_crimson_maple_tree",
		"c10_bir_golden_autumn_sugar_maple",
		"c10_bir_crimson_five_lobe_maple",
		"c5_flr_golden_ginkgo_fan_canopy",
		"c10_bir_buttress_giant_whitebirch",
	],
	"tree_coastal": [
		"c10_alp_cliff_welcome_pine",
		"c10_cst_windbent_coastal_palm",
		"c10_cst_mangrove_stilted_grove",
		"eco_can_scots_pine_windswept_crown",
	],
	"tree_alpine": [
		"c1_flora_winter_snowladen_larch",
		"c5_flr_winter_rime_snow_spruce",
		"c10_alp_heavy_snow_tower_fir",
		"c10_alp_snowcap_ironthorn_cypress",
		"c10_alp_cliff_welcome_pine",
		"c10_alp_rime_silver_spruce",
		"c10_alp_twin_trunk_black_pine",
		"c10_alp_windbent_slant_larch",
		"c10_alp_ridge_lightning_pine",
		"c10_alp_hoarfrost_jade_white_pine",
		"c10_alp_icicle_snag_old_fir",
		"eco_can_snow_laden_fir_boughs",
	],
	"tree_canyon": [
		"c10_alp_cliff_welcome_pine",
		"c10_dsv_twisted_golden_poplar",
		"c10_dsv_fruiting_date_palm_clump",
		"c10_bir_woodedge_crooked_locust",
		"eco_can_scots_pine_windswept_crown",
	],
	"tree_marsh": [
		"c10_bir_waterside_weeping_willow",
		"eco_can_wetland_willow_roots_dry_bank",
		"c10_bir_verdant_tulip_poplar",
		"c10_bir_towering_silver_poplar",
		"c10_bir_vine_draped_ancient_elm",
	],
	"tree_steppe": [
		"eco_can_scots_pine_windswept_crown",
		"c10_bir_woodedge_crooked_locust",
		"c10_alp_wind_twisted_ermans_birch",
		"c10_dsv_twisted_golden_poplar",
		"c1_flora_summer_canopy_white_oak",
	],
	"tree_basalt": [
		"c10_dsv_ash_charred_snag_trunk",
		"c10_alp_ridge_lightning_pine",
	],
	"shrub": [
		"c1_flora_dawn_briar_rose_bush",
		"c10_bir_wild_briar_rose_hedge",
		"c10_bir_hydrangea_bloom_shrub",
		"c10_bir_broadleaf_wood_fern_clump",
		"c5_flr_streamside_cattail_reed_bed",
		"c10_bir_amber_barberry_thicket",
		"c10_bir_blueberry_fruiting_bush",
		"c10_bir_hazelnut_broadleaf_shrub",
		"c10_bir_purple_elderberry_thicket",
		"c10_bir_red_twig_dogwood_shrub",
		"c10_bir_viburnum_white_bloom_shrub",
		"c5_flr_wild_blackberry_bramble_hedge",
		"eco_can_hawthorn_hedgerow_dense",
	],
	"shrub_evergreen": [
		"c10_bir_broadleaf_wood_fern_clump",
		"c5_flr_streamside_cattail_reed_bed",
		"c10_bir_blueberry_fruiting_bush",
		"c10_bir_hazelnut_broadleaf_shrub",
		"c10_bir_viburnum_white_bloom_shrub",
		"mc_node_luminous_herb_cluster",
		"eco_can_hawthorn_hedgerow_dense",
		"eco_can_bramble_blackberry_thicket",
		"c10_bir_woodshade_honeysuckle_bush",
	],
	"shrub_alpine": [
		"c10_alp_creeping_alpine_juniper",
		"c10_alp_hardy_thorn_scrub",
		"c10_alp_highland_rhododendron",
		"c10_alp_snow_redberry_shrub",
		"c10_alp_tundra_purple_heather",
		"c10_alp_frostleaf_lingonberry",
		"eco_can_highland_heather_gorse_patch",
		"eco_can_juniper_low_rock_shrub",
		"eco_can_alpine_krummholz_dwarf_pine",
	],
	"shrub_arid": [
		"c10_dsv_camelthorn_scrub_patch",
		"c10_dsv_desert_tamarisk_thicket",
		"c10_dsv_cliff_draped_bramble_bush",
		"c10_dsv_red_earth_white_thorn",
		"c10_dsv_dune_columnar_cactus",
		"eco_can_juniper_low_rock_shrub",
		"eco_can_steppe_sagebrush_tussock_group",
		"eco_can_highland_heather_gorse_patch",
	],
	"shrub_coastal": [
		"c10_cst_saltbush_scrub_ledge",
		"c10_cst_swaying_seareed_clump",
		"eco_can_coastal_sea_buckthorn_windbent",
		"eco_can_bramble_blackberry_thicket",
	],
	"boulder": [
		"c10_alp_red_moss_boulder_pile",
		"c10_bir_forest_floor_moss_boulder",
		"mc_wild_granite_boulder_cluster_mossy",
		"c10_alp_snowclad_granite_megalith",
	],
	"boulder_volcanic": [
		"c10_dsv_fire_moss_basalt_boulder",
		"lf_det_volcanic_scoria_boulder_field",
		"c10_dsv_porous_pumice_scree_heap",
		"c10_dsv_obsidian_blade_cluster",
		"lf_det_volcanic_basalt_column_cluster",
		"lf_det_hydrothermal_mineral_crust_stepped_lip",
		"lf_det_impact_terraced_ejecta_boulder",
	],
	"boulder_coastal": [
		"lf_det_coastal_driftwood_tide_line_boulders",
		"c10_cst_whitesand_conch_bank",
		"c10_alp_red_moss_boulder_pile",
	],
	"outcrop": [
		"c10_alp_wind_eroded_shale_outcrop",
		"c8_lnd_basalt_pillar_cluster",
		"mc_wild_limestone_outcrop_cliff_spur",
		"c10_dsv_basalt_hex_column_cluster",
		"lf_det_erosion_dry_gully_check_ledge",
		"lf_det_volcanic_obsidian_dyke_outcrop",
		"lf_det_karst_dry_sinkhole_rim_rock",
		"lf_det_karst_fluted_rillenkarren_slab",
		"c10_dsv_wind_honeycomb_tafoni",
		"lf_det_impact_shatter_cone_outcrop",
	],
	"ore_vein": [
		"mc_node_copper_ore_vein",
		"mc_node_iron_ore_vein",
		"mc_node_coal_vein",
		"mc_node_silver_ore_vein",
		"c1_flora_cinnabar_ember_crystal_node",
		"c10_dsv_hematite_vein_outcrop",
		"c8_lnd_basalt_pillar_cluster",
		"c10_alp_wind_eroded_shale_outcrop",
	],
	"grass_tuft": [
		"c10_bir_clover_wildflower_sward",
		"c10_bir_bluebell_meadow_tuft",
		"c5_flr_streamside_cattail_reed_bed",
		"c10_bir_broadleaf_wood_fern_clump",
		"c10_bir_fiddlehead_plume_fern",
		"c10_bir_leaf_litter_seedpod_mat",
		"c10_bir_mottled_saxifrage_rosette",
		"c10_bir_glade_white_daisy_patch",
		"c10_bir_marigold_dandelion_tuft",
		"c10_bir_creekbank_sweetflag_clump",
		"eco_can_woodland_fern_moss_mound",
		"eco_can_cattail_sedge_reed_clump",
	],
	"grass_alpine": [
		"c10_alp_coldwind_tussock_grass",
		"c10_alp_highland_red_moss_meadow",
		"c10_alp_snowmelt_green_moss_pad",
		"c10_alp_crevice_snow_lotus",
		"c10_alp_edelweiss_tuft",
		"c10_alp_iceedge_globeflower",
		"c1_flora_frostspine_edelweiss_tuft",
		"c5_flr_alpine_edelweiss_moss_outcrop",
	],
	"grass_steppe": [
		"c10_alp_coldwind_tussock_grass",
		"eco_can_dune_marram_grass_tuft_cluster",
		"c10_bir_clover_wildflower_sward",
		"c10_bir_marigold_dandelion_tuft",
		"c10_bir_glade_white_daisy_patch",
	],
	"grass_arid": [
		"eco_can_dune_marram_grass_tuft_cluster",
		"c10_dsv_camelthorn_scrub_patch",
		"c10_dsv_red_earth_white_thorn",
		"c10_alp_coldwind_tussock_grass",
	],
	"grass_coastal": [
		"eco_can_dune_marram_grass_tuft_cluster",
		"c10_cst_dune_marram_tuft",
		"c1_flora_mistfen_glow_cattail_reed",
		"c3_mf_flora_ghost_orchid_indigo_cluster",
	],
	"grass_mistfen": [
		"c1_flora_mistfen_glow_cattail_reed",
		"c5_flr_streamside_cattail_reed_bed",
		"eco_can_cattail_sedge_reed_clump",
		"c3_mf_flora_ghost_orchid_indigo_cluster",
		"c1_flora_moonlight_orchid_clump",
		"c5_flr_pond_lotus_leaf_bloom_patch",
		"c10_bir_broadleaf_wood_fern_clump",
		"c10_bir_fiddlehead_plume_fern",
		"c10_bir_creekbank_sweetflag_clump",
	],
	"grass_volcanic": [
		"eco_can_volcanic_pioneer_fern_cinder",
		"c10_dsv_fire_moss_basalt_boulder",
		"c10_dsv_obsidian_blade_cluster",
		"c10_dsv_porous_pumice_scree_heap",
		"lf_det_volcanic_pumice_scree_apron",
	],
	"grass_subterranean": [
		"c10_udk_fungi_azure_moss_carpet",
		"c10_udk_fungi_coral_jade_tuft",
		"c1_flora_azure_spore_parasol_fungus",
		"c9_har_azure_nightglow_mushroom",
		"c7_life_crevice_glow_mushroom",
		"mc_node_luminous_herb_cluster",
	],
	"wildflower": [
		"c10_bir_clover_wildflower_sward",
		"c10_bir_bluebell_meadow_tuft",
		"c10_bir_glade_white_daisy_patch",
		"c10_bir_marigold_dandelion_tuft",
		"c10_bir_mottled_saxifrage_rosette",
		"c1_flora_moonlight_orchid_clump",
		"c10_alp_crevice_snow_lotus",
		"c10_alp_edelweiss_tuft",
		"c10_alp_iceedge_globeflower",
		"c1_flora_frostspine_edelweiss_tuft",
	],
	"roadside_bramble": [
		"c10_bir_blueberry_fruiting_bush",
		"c10_bir_hazelnut_broadleaf_shrub",
		"c10_bir_woodshade_honeysuckle_bush",
		"c10_bir_wild_briar_rose_hedge",
		"c1_flora_dawn_briar_rose_bush",
		"c5_flr_wild_blackberry_bramble_hedge",
		"c10_alp_hardy_thorn_scrub",
		"eco_can_bramble_blackberry_thicket",
	],
	"fallen_timber": [
		"c10_bir_mossy_fallen_birch_log",
		"c5_flr_hollow_fallen_log_bracket_fungi",
		"eco_can_fallen_oak_log_bracket_fungi",
		"c10_bir_fungi_rotting_wood_stump",
		"c10_bir_ivy_wrapped_tree_stump",
		"eco_can_hollow_stump_sprout_cluster",
		"c10_bir_forest_floor_moss_boulder",
		"eco_can_woodland_fern_moss_mound",
	],
	"boulder_alpine": [
		"c10_alp_red_moss_boulder_pile",
		"c10_alp_frozen_cascade_brook_rock",
		"c10_alp_snowclad_granite_megalith",
		"mc_wild_granite_boulder_cluster_mossy",
		"lf_det_glacial_alpine_lichen_scree_berm",
		"lf_det_glacial_crescent_moraine_boulder_pile",
	],
	"boulder_subterranean": [
		"c10_udk_fungi_mycelium_root_rock",
		"c10_udk_cryst_amber_resin_outcrop",
		"lf_det_karst_dry_sinkhole_rim_rock",
	],
	"outcrop_desert": [
		"c10_dsv_wind_honeycomb_tafoni",
		"lf_det_erosion_alluvial_boulder_fan",
		"lf_det_erosion_dry_gully_check_ledge",
		"lf_det_erosion_layered_sandstone_hoodoo",
		"lf_det_erosion_undercut_shale_overhang",
		"mc_wild_limestone_outcrop_cliff_spur",
		"c10_dsv_basalt_hex_column_cluster",
	],
	"outcrop_volcanic": [
		"c10_dsv_basalt_hex_column_cluster",
		"c10_dsv_obsidian_blade_cluster",
		"lf_det_volcanic_basalt_column_cluster",
		"lf_det_volcanic_obsidian_dyke_outcrop",
		"lf_det_volcanic_scoria_boulder_field",
		"lf_det_volcanic_sulfur_vent_chimney_dry",
		"lf_det_hydrothermal_fumarole_cone_crusted_dry",
	],
	"outcrop_subterranean": [
		"c10_udk_karst_stalagmite_pillar",
		"c10_udk_cryst_fluorite_hex_prism",
		"c10_udk_cryst_amethyst_slant_cluster",
		"lf_det_karst_dry_sinkhole_rim_rock",
	],
	"shrub_subterranean": [
		"c10_udk_fungi_lantern_glow_cluster",
		"c10_udk_fungi_mist_puffball_mound",
		"c10_udk_fungi_speckled_jelly_cap",
	],
	"pebble_cluster": [
		"lf_det_erosion_river_cobble_point_bar",
		"c10_alp_frozen_cascade_brook_rock",
		"lf_det_volcanic_pumice_scree_apron",
		"lf_det_glacial_alpine_lichen_scree_berm",
		"lf_det_erosion_alluvial_boulder_fan",
	],
	"micro_prop_forest": [
		"c1_flora_amber_chanterelle_cluster",
		"c9_har_amber_resin_fungus",
		"c10_bir_forest_floor_moss_boulder",
		"lf_det_erosion_river_cobble_point_bar",
		"lf_det_karst_mossy_fissure_pavement_block",
	],
	"micro_prop_alpine": [
		"c10_alp_frozen_cascade_brook_rock",
		"c10_alp_red_moss_boulder_pile",
		"lf_det_glacial_alpine_lichen_scree_berm",
		"lf_det_glacial_frost_shattered_slate_talus",
	],
	"micro_prop_arid": [
		"lf_det_erosion_alluvial_boulder_fan",
		"lf_det_erosion_dry_gully_check_ledge",
		"lf_det_impact_radial_fissure_marker_rock",
		"c10_dsv_porous_pumice_scree_heap",
	],
	"micro_prop_volcanic": [
		"c10_dsv_obsidian_blade_cluster",
		"c10_dsv_fire_moss_basalt_boulder",
		"c10_dsv_porous_pumice_scree_heap",
		"lf_det_volcanic_pumice_scree_apron",
		"lf_det_hydrothermal_banded_geyserite_apron",
	],
	"micro_prop_coastal": [
		"c11_mhb_trk_reef_crab_shellmiddens",
		"lf_det_coastal_driftwood_tide_line_boulders",
		"c10_cst_whitesand_conch_bank",
	],
	"micro_prop_subterranean": [
		"c1_flora_azure_spore_parasol_fungus",
		"c9_har_azure_nightglow_mushroom",
		"c10_udk_fungi_mycelium_root_rock",
		"c10_udk_cryst_amber_resin_outcrop",
	],
}

static var _sub_biome_rules_cache: Dictionary = {}

# Shared per-asset-ID LOD0 extraction cache so GLTFDocument.append_from_buffer()
# is never invoked redundantly across pools, chunks, or streamer instances.
static var _lod0_asset_mesh_cache: Dictionary = {}


static func clear_static_cache() -> void:
	_lod0_asset_mesh_cache.clear()

var _scatter_meshes: Dictionary = {}
var _scatter_materials: Dictionary = {}
var _scatter_mesh_scale_norm: Dictionary = {}
var _foliage_wind_materials: Array[ShaderMaterial] = []
var _grass_blade_tex: ImageTexture = null
var _catalog_dir: String = DEFAULT_CATALOG_DIR
var _catalog_loaded_ids: Dictionary = {}
var _catalog_uses_direct_mesh: Dictionary = {}
var _catalog_pool_variants: Dictionary = {}
var _catalog_mesh_cache: Dictionary = {}
var _foliage_sim_time_s: float = 0.0
var _player_trample_pos: Vector3 = Vector3(0.0, -10000.0, 0.0)
var _relief_v5_active: bool = false


func set_relief_v5_active(active: bool) -> void:
	_relief_v5_active = active


func is_relief_v5_active() -> bool:
	return _relief_v5_active


func set_player_trample_position(player_pos: Vector3) -> void:
	if not player_pos.is_finite():
		return
	_player_trample_pos = player_pos
	for sm: ShaderMaterial in _foliage_wind_materials:
		if sm != null:
			sm.set_shader_parameter("player_world_pos", _player_trample_pos)


## Releases every shared scatter resource; the catalog directory survives like before.
func clear() -> void:
	_scatter_meshes.clear()
	_scatter_materials.clear()
	_scatter_mesh_scale_norm.clear()
	_foliage_wind_materials.clear()
	_catalog_loaded_ids.clear()
	_catalog_uses_direct_mesh.clear()
	_catalog_pool_variants.clear()
	_catalog_mesh_cache.clear()
	_lod0_asset_mesh_cache.clear()
	_grass_blade_tex = null


static func clear_lod0_mesh_cache() -> void:
	_lod0_asset_mesh_cache.clear()


static func get_lod0_mesh_cache_size() -> int:
	return _lod0_asset_mesh_cache.size()


static func _derive_catalog_asset_id(glb_path: String, explicit_asset_id: String = "") -> String:
	var clean_id: String = explicit_asset_id.strip_edges()
	if not clean_id.is_empty():
		return clean_id
	var base: String = glb_path.get_file().get_basename().strip_edges()
	if base == "model":
		var parent_name: String = glb_path.get_base_dir().get_file().strip_edges()
		if not parent_name.is_empty():
			return parent_name
	return base


func set_catalog_dir(dir_path: String) -> void:
	var clean: String = dir_path.strip_edges()
	_catalog_dir = clean if not clean.is_empty() else DEFAULT_CATALOG_DIR


func get_loaded_catalog_scatter_ids() -> Dictionary:
	return _catalog_loaded_ids.duplicate(true)


func get_catalog_loaded_count() -> int:
	return _catalog_loaded_ids.size()


func get_foliage_materials() -> Array[ShaderMaterial]:
	return _foliage_wind_materials


static func _path_exists_any(res_or_abs: String) -> bool:
	if res_or_abs.is_empty():
		return false
	if FileAccess.file_exists(res_or_abs):
		return true
	var abs_p: String = ProjectSettings.globalize_path(res_or_abs)
	return FileAccess.file_exists(abs_p)


func _resolve_catalog_glb_path(entry_id: String) -> String:
	var clean_id: String = entry_id.strip_edges()
	if clean_id.is_empty():
		return ""
	var candidates: Array[String] = [
		_catalog_dir.path_join("%s.glb" % clean_id),
		_catalog_dir.path_join(clean_id).path_join("model.glb"),
		"res://assets/m1_samples/%s.glb" % clean_id,
	]
	for cand: String in candidates:
		if _path_exists_any(cand):
			return cand
	return ""


## Extract LOD0 sculpted mesh & active material from a real catalog `.glb` file
## directly via runtime-safe GLTFDocument, caching per asset ID so
## GLTFDocument.append_from_buffer() is never called redundantly and freeing
## the temporary scene immediately with strictly 0 orphan node leaks.
static func extract_catalog_lod0_mesh(glb_path: String, asset_id: String = "") -> Dictionary:
	var cache_id: String = _derive_catalog_asset_id(glb_path, asset_id)
	if not cache_id.is_empty() and _lod0_asset_mesh_cache.has(cache_id):
		var cached: Dictionary = _lod0_asset_mesh_cache[cache_id] as Dictionary
		if bool(cached.get("ok", false)) and cached.get("mesh", null) != null:
			var hit: Dictionary = cached.duplicate(false)
			hit["cache_hit"] = true
			return hit
		if str(cached.get("path", "")) == glb_path:
			return cached.duplicate(false)

	if glb_path.is_empty() or not _path_exists_any(glb_path):
		return {"ok": false, "error": "glb_not_found", "path": glb_path}

	var raw_bytes: PackedByteArray = FileAccess.get_file_as_bytes(glb_path)
	if raw_bytes.is_empty():
		var abs_p: String = ProjectSettings.globalize_path(glb_path)
		if FileAccess.file_exists(abs_p):
			raw_bytes = FileAccess.get_file_as_bytes(abs_p)
	if raw_bytes.is_empty():
		return {"ok": false, "error": "glb_empty", "path": glb_path}

	var gltf_doc: GLTFDocument = GLTFDocument.new()
	var gltf_state: GLTFState = GLTFState.new()
	var base_dir: String = ProjectSettings.globalize_path(glb_path.get_base_dir())
	var err: Error = gltf_doc.append_from_buffer(raw_bytes, base_dir, gltf_state)
	if err != OK:
		var parse_fail := {"ok": false, "error": "gltf_parse_failed", "code": int(err), "path": glb_path}
		if not cache_id.is_empty():
			_lod0_asset_mesh_cache[cache_id] = parse_fail
		return parse_fail

	var root_node: Node = gltf_doc.generate_scene(gltf_state)
	if root_node == null:
		return {"ok": false, "error": "gltf_scene_null", "path": glb_path}

	var lod0_items: Array[Dictionary] = []
	var all_items: Array[Dictionary] = []
	_collect_lod0_meshes_recursive(root_node, Transform3D.IDENTITY, lod0_items, all_items)
	var chosen: Array[Dictionary] = []
	if not lod0_items.is_empty():
		chosen.assign(lod0_items)
	else:
		chosen.assign(all_items)

	var extracted_mesh: Mesh = null
	var extracted_mat: Material = null
	var total_verts: int = 0

	if chosen.size() == 1:
		var item: Dictionary = chosen[0]
		var src_mesh: Mesh = item["mesh"] as Mesh
		var xf: Transform3D = item["xform"] as Transform3D
		if src_mesh != null and src_mesh.get_surface_count() > 0:
			extracted_mat = _normalize_catalog_material(item.get("material", null) as Material, src_mesh, 0)
			if xf.is_equal_approx(Transform3D.IDENTITY):
				extracted_mesh = src_mesh.duplicate() as Mesh
				var arrays0: Array = src_mesh.surface_get_arrays(0)
				if arrays0.size() > Mesh.ARRAY_VERTEX and arrays0[Mesh.ARRAY_VERTEX] is PackedVector3Array:
					total_verts = (arrays0[Mesh.ARRAY_VERTEX] as PackedVector3Array).size()
			else:
				var baked_single: Dictionary = _bake_collected_meshes_to_array_mesh(chosen)
				extracted_mesh = baked_single.get("mesh", null) as Mesh
				total_verts = int(baked_single.get("vertex_count", 0))
	elif chosen.size() > 1:
		var first_item: Dictionary = chosen[0]
		var first_mesh: Mesh = first_item["mesh"] as Mesh
		if first_mesh != null and first_mesh.get_surface_count() > 0:
			extracted_mat = _normalize_catalog_material(first_item.get("material", null) as Material, first_mesh, 0)
		var baked: Dictionary = _bake_collected_meshes_to_array_mesh(chosen)
		extracted_mesh = baked.get("mesh", null) as Mesh
		total_verts = int(baked.get("vertex_count", 0))

	root_node.free()

	if extracted_mesh == null or extracted_mesh.get_surface_count() == 0:
		var empty_res := {"ok": false, "error": "no_lod0_mesh_surface", "path": glb_path}
		if not cache_id.is_empty():
			_lod0_asset_mesh_cache[cache_id] = empty_res
		return empty_res

	var ok_res: Dictionary = {
		"ok": true,
		"asset_id": cache_id,
		"path": glb_path,
		"mesh": extracted_mesh,
		"material": extracted_mat,
		"vertex_count": total_verts,
		"cache_hit": false,
	}
	if not cache_id.is_empty():
		_lod0_asset_mesh_cache[cache_id] = ok_res
	return ok_res.duplicate(false)


static func _collect_lod0_meshes_recursive(
	node: Node,
	parent_xf: Transform3D,
	lod0_out: Array[Dictionary],
	all_out: Array[Dictionary]
) -> void:
	var local_xf: Transform3D = parent_xf
	if node is Node3D:
		local_xf = parent_xf * (node as Node3D).transform
	var lower: String = node.name.to_lower()
	if lower.contains("lod1") or lower.contains("lod2") or lower.contains("collider") or lower.contains("collision"):
		return
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(0)
			var rec: Dictionary = {"mesh": mi.mesh, "xform": local_xf, "material": mat}
			all_out.append(rec)
			if lower.contains("lod0"):
				lod0_out.append(rec)
	for child: Node in node.get_children():
		_collect_lod0_meshes_recursive(child, local_xf, lod0_out, all_out)


static var _scatter_vertex_pbr_shader: Shader = null


static func _get_scatter_vertex_pbr_shader() -> Shader:
	if _scatter_vertex_pbr_shader != null:
		return _scatter_vertex_pbr_shader
	var sh := Shader.new()
	sh.code = """shader_type spatial;
render_mode cull_back, depth_draw_opaque, blend_mix;
uniform float roughness_val : hint_range(0.04, 1.0) = 0.86;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
uniform bool use_vertex_color = true;
void fragment() {
	ALBEDO = use_vertex_color ? COLOR.rgb : vec3(0.76, 0.75, 0.72);
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
}
"""
	_scatter_vertex_pbr_shader = sh
	return _scatter_vertex_pbr_shader


static func _make_scatter_vertex_pbr_material(roughness: float, metallic: float = 0.0, use_vcol: bool = true) -> ShaderMaterial:
	var sm := ShaderMaterial.new()
	sm.shader = _get_scatter_vertex_pbr_shader()
	sm.set_shader_parameter("roughness_val", roughness)
	sm.set_shader_parameter("metallic_val", metallic)
	sm.set_shader_parameter("use_vertex_color", use_vcol)
	return sm


static func _normalize_catalog_material(src_mat: Material, mesh: Mesh, surf_idx: int) -> Material:
	var has_vcol: bool = false
	if mesh != null and surf_idx < mesh.get_surface_count():
		var arrays: Array = mesh.surface_get_arrays(surf_idx)
		if arrays.size() > Mesh.ARRAY_COLOR and arrays[Mesh.ARRAY_COLOR] is PackedColorArray:
			has_vcol = not (arrays[Mesh.ARRAY_COLOR] as PackedColorArray).is_empty()
	if src_mat is ShaderMaterial:
		return src_mat.duplicate() as ShaderMaterial
	if src_mat is BaseMaterial3D:
		var dup: BaseMaterial3D = (src_mat as BaseMaterial3D).duplicate() as BaseMaterial3D
		if has_vcol:
			dup.vertex_color_use_as_albedo = true
		if dup.albedo_texture != null:
			dup.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST
		return dup
	return _make_scatter_vertex_pbr_material(0.86, 0.0, has_vcol)


static func _bake_collected_meshes_to_array_mesh(items: Array[Dictionary]) -> Dictionary:
	var out_pos: PackedVector3Array = PackedVector3Array()
	var out_nrm: PackedVector3Array = PackedVector3Array()
	var out_uv: PackedVector2Array = PackedVector2Array()
	var out_col: PackedColorArray = PackedColorArray()
	var out_idx: PackedInt32Array = PackedInt32Array()

	for item: Dictionary in items:
		var m: Mesh = item["mesh"] as Mesh
		var xf: Transform3D = item["xform"] as Transform3D
		var n_basis: Basis = xf.basis.inverse().transposed()
		for s_idx: int in range(m.get_surface_count()):
			var arr: Array = m.surface_get_arrays(s_idx)
			if arr.size() <= Mesh.ARRAY_VERTEX or not (arr[Mesh.ARRAY_VERTEX] is PackedVector3Array):
				continue
			var verts: PackedVector3Array = arr[Mesh.ARRAY_VERTEX] as PackedVector3Array
			if verts.is_empty():
				continue
			var has_n: bool = arr.size() > Mesh.ARRAY_NORMAL and arr[Mesh.ARRAY_NORMAL] is PackedVector3Array and (arr[Mesh.ARRAY_NORMAL] as PackedVector3Array).size() == verts.size()
			var has_uv: bool = arr.size() > Mesh.ARRAY_TEX_UV and arr[Mesh.ARRAY_TEX_UV] is PackedVector2Array and (arr[Mesh.ARRAY_TEX_UV] as PackedVector2Array).size() == verts.size()
			var has_c: bool = arr.size() > Mesh.ARRAY_COLOR and arr[Mesh.ARRAY_COLOR] is PackedColorArray and (arr[Mesh.ARRAY_COLOR] as PackedColorArray).size() == verts.size()
			var src_nrm: PackedVector3Array = arr[Mesh.ARRAY_NORMAL] as PackedVector3Array if has_n else PackedVector3Array()
			var src_uv: PackedVector2Array = arr[Mesh.ARRAY_TEX_UV] as PackedVector2Array if has_uv else PackedVector2Array()
			var src_col: PackedColorArray = arr[Mesh.ARRAY_COLOR] as PackedColorArray if has_c else PackedColorArray()

			var base: int = out_pos.size()
			for vi: int in range(verts.size()):
				out_pos.append(xf * verts[vi])
				var nn: Vector3 = (n_basis * src_nrm[vi]).normalized() if has_n else Vector3.UP
				out_nrm.append(nn)
				out_uv.append(src_uv[vi] if has_uv else Vector2.ZERO)
				out_col.append(src_col[vi] if has_c else Color.WHITE)

			if arr.size() > Mesh.ARRAY_INDEX and arr[Mesh.ARRAY_INDEX] is PackedInt32Array and not (arr[Mesh.ARRAY_INDEX] as PackedInt32Array).is_empty():
				var src_idx: PackedInt32Array = arr[Mesh.ARRAY_INDEX] as PackedInt32Array
				for ii: int in range(src_idx.size()):
					out_idx.append(base + src_idx[ii])
			else:
				for vi: int in range(verts.size()):
					out_idx.append(base + vi)

	if out_pos.is_empty():
		return {"mesh": null, "vertex_count": 0}

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = out_pos
	arrays[Mesh.ARRAY_NORMAL] = out_nrm
	arrays[Mesh.ARRAY_TEX_UV] = out_uv
	arrays[Mesh.ARRAY_COLOR] = out_col
	arrays[Mesh.ARRAY_INDEX] = out_idx
	var am: ArrayMesh = ArrayMesh.new()
	am.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return {"mesh": am, "vertex_count": out_pos.size()}


static func _policy_context_for_pool(pool_key: String) -> Dictionary:
	match pool_key:
		"tree_basalt":
			return {"biome": &"basalt_gorge", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_silverwood_shrine":
			return {"biome": &"whispering_forest", "zone": &"silverwood_shrine", "layer": &"canopy"}
		"tree_autumn_grove":
			return {"biome": &"whispering_forest", "zone": &"autumn_grove", "layer": &"canopy"}
		"tree_alpine":
			return {"biome": &"alpine_snowpeak", "zone": &"alpine_conifer", "layer": &"canopy"}
		"tree_coastal":
			return {"biome": &"coastal_bay", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_canyon":
			return {"biome": &"terracotta_canyon", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_marsh":
			return {"biome": &"marsh_fen", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_steppe":
			return {"biome": &"highland_steppe", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_forest":
			return {"biome": &"whispering_forest", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"tree_meadow":
			return {"biome": &"wildflower_meadow", "zone": &"evergreen_temperate", "layer": &"canopy"}
		"shrub_alpine":
			return {"biome": &"alpine_snowpeak", "zone": &"alpine_conifer", "layer": &"understory"}
		"shrub_arid":
			return {"biome": &"terracotta_canyon", "zone": &"evergreen_temperate", "layer": &"understory"}
		"shrub_coastal":
			return {"biome": &"coastal_bay", "zone": &"evergreen_temperate", "layer": &"understory"}
		"shrub", "shrub_evergreen":
			return {"biome": &"whispering_forest", "zone": &"evergreen_temperate", "layer": &"understory"}
		"grass_alpine":
			return {"biome": &"alpine_snowpeak", "zone": &"alpine_conifer", "layer": &"groundcover"}
		"grass_coastal":
			return {"biome": &"coastal_bay", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"grass_arid":
			return {"biome": &"terracotta_canyon", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"grass_steppe":
			return {"biome": &"highland_steppe", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"grass_volcanic":
			return {"biome": &"basalt_gorge", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"grass_mistfen":
			return {"biome": &"marsh_fen", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"grass_tuft":
			return {"biome": &"wildflower_meadow", "zone": &"evergreen_temperate", "layer": &"groundcover"}
		"boulder_coastal", "micro_prop_coastal":
			return {"biome": &"coastal_bay", "zone": &"evergreen_temperate", "layer": &"lithic"}
		"outcrop_desert", "micro_prop_arid":
			return {"biome": &"terracotta_canyon", "zone": &"evergreen_temperate", "layer": &"lithic"}
		"boulder_volcanic", "outcrop_volcanic", "micro_prop_volcanic":
			return {"biome": &"basalt_gorge", "zone": &"evergreen_temperate", "layer": &"lithic"}
		"boulder_alpine", "micro_prop_alpine":
			return {"biome": &"alpine_snowpeak", "zone": &"alpine_conifer", "layer": &"lithic"}
		"boulder_subterranean", "outcrop_subterranean", "micro_prop_subterranean":
			return {"biome": &"whispering_forest", "zone": &"evergreen_temperate", "layer": &"lithic"}
		_:
			return {"biome": &"wildflower_meadow", "zone": &"evergreen_temperate", "layer": &"lithic"}


func _try_load_catalog_pool_variants(pool_key: String) -> Array[Dictionary]:
	var raw_pool: Array = CATALOG_SCATTER_POOLS.get(pool_key, []) as Array
	var pctx: Dictionary = _policy_context_for_pool(pool_key)
	var bio_sn: StringName = pctx["biome"] as StringName
	var zn_sn: StringName = pctx["zone"] as StringName
	var lyr_sn: StringName = pctx["layer"] as StringName
	var pool: Array = FloraPolicy.filter_palette(raw_pool, bio_sn, zn_sn, lyr_sn) if not raw_pool.is_empty() else []
	var loaded: Array[Dictionary] = []
	for id_v: Variant in pool:
		var cid: String = str(id_v)
		if not FloraPolicy.admit(StringName(cid), bio_sn, zn_sn, lyr_sn):
			continue
		if _catalog_mesh_cache.has(cid):
			var cached: Dictionary = _catalog_mesh_cache[cid] as Dictionary
			if bool(cached.get("ok", false)):
				loaded.append(cached)
			continue
		var glb_path: String = _resolve_catalog_glb_path(cid)
		if glb_path.is_empty():
			continue
		var res: Dictionary = extract_catalog_lod0_mesh(glb_path, cid)
		if bool(res.get("ok", false)):
			res["entry_id"] = cid
			_catalog_mesh_cache[cid] = res
			loaded.append(res)
		else:
			_catalog_mesh_cache[cid] = {"ok": false}
	return loaded


static func _compute_microvoxel_pool_scale_norm(mesh: Mesh, pool_key: String) -> float:
	if mesh == null:
		return 1.0
	var sz: Vector3 = mesh.get_aabb().size
	var horiz: float = maxf(sz.x, sz.z)
	var height: float = maxf(sz.y, 0.1)
	var key_low: String = pool_key.to_lower()
	var norm: float = 1.0
	if key_low.begins_with("shrub") or key_low.contains("bramble") or key_low.contains("heather"):
		if horiz > 1.75:
			norm = minf(norm, 1.55 / horiz)
		if height > 1.35:
			norm = minf(norm, 1.15 / height)
		return clampf(norm, 0.36, 0.92)
	if key_low.begins_with("boulder"):
		if horiz > 1.85:
			norm = minf(norm, 1.65 / horiz)
		if height > 1.15:
			norm = minf(norm, 1.02 / height)
		return clampf(norm, 0.38, 0.92)
	if key_low.begins_with("outcrop") or key_low.contains("timber"):
		if horiz > 2.25:
			norm = minf(norm, 1.95 / horiz)
		if height > 1.55:
			norm = minf(norm, 1.35 / height)
		return clampf(norm, 0.42, 0.94)
	if key_low.begins_with("grass") or key_low.contains("wildflower"):
		if horiz > 1.25:
			norm = minf(norm, 1.05 / horiz)
		if height > 0.65:
			norm = minf(norm, 0.54 / height)
		return clampf(norm, 0.36, 0.90)
	if key_low.begins_with("micro_prop") or key_low.contains("pebble"):
		if horiz > 1.15:
			norm = minf(norm, 0.95 / horiz)
		if height > 0.58:
			norm = minf(norm, 0.48 / height)
		return clampf(norm, 0.24, 0.78)
	return 1.0


func _register_catalog_variants(pool_key: String, variants: Array[Dictionary], fallback_mat: Material) -> bool:
	if variants.is_empty():
		return false
	var keys: Array[String] = []
	var ids: Array[String] = []
	for i: int in range(variants.size()):
		var v: Dictionary = variants[i]
		var mkey: String = "%s__cat_%d" % [pool_key, i]
		var vmesh: Mesh = v["mesh"] as Mesh
		_scatter_meshes[mkey] = vmesh
		_scatter_mesh_scale_norm[mkey] = _compute_microvoxel_pool_scale_norm(vmesh, pool_key)
		var vmat: Material = v.get("material", null) as Material
		_scatter_materials[mkey] = vmat if vmat != null else fallback_mat
		keys.append(mkey)
		ids.append(str(v.get("entry_id", "")))
	_scatter_meshes[pool_key] = variants[0]["mesh"] as Mesh
	_scatter_mesh_scale_norm[pool_key] = _scatter_mesh_scale_norm[keys[0]]
	_scatter_materials[pool_key] = _scatter_materials[keys[0]]
	_catalog_pool_variants[pool_key] = keys
	_catalog_loaded_ids[pool_key] = ids
	_catalog_uses_direct_mesh[pool_key] = true
	return true


static func _create_botanical_grass_blade_texture() -> ImageTexture:
	# Crisp 32x32 voxel-art botanical multi-blade grass tuft + wildflower tip cutout texture
	# UV.y = 1.0 (bottom row y=31) is ground root; UV.y = 0.0 (top row y=0) is swaying blade tip.
	var w: int = 32
	var h: int = 32
	var img: Image = Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))

	var blades: Array[Dictionary] = [
		{"bx": 5.0, "tx": 2.0, "top": 8, "w_base": 2.4, "flower": false},
		{"bx": 10.0, "tx": 7.0, "top": 3, "w_base": 2.6, "flower": true, "fcol": Color(1.0, 0.92, 0.42, 1.0)},
		{"bx": 15.0, "tx": 15.5, "top": 2, "w_base": 2.8, "flower": false},
		{"bx": 20.0, "tx": 23.0, "top": 4, "w_base": 2.6, "flower": true, "fcol": Color(0.98, 0.97, 0.90, 1.0)},
		{"bx": 26.0, "tx": 29.0, "top": 9, "w_base": 2.3, "flower": false},
		{"bx": 13.0, "tx": 11.0, "top": 11, "w_base": 2.2, "flower": false},
		{"bx": 22.0, "tx": 25.0, "top": 12, "w_base": 2.1, "flower": false},
	]

	for y: int in range(h):
		var v_up: float = float(h - 1 - y) / float(h - 1) # 0 at root, 1 at top
		for x: int in range(w):
			var best_a: float = 0.0
			var best_col: Color = Color(0.0, 0.0, 0.0, 0.0)
			for bl: Dictionary in blades:
				var top_y: int = int(bl["top"])
				if y < top_y:
					continue
				var t: float = float(h - 1 - y) / float(maxi(1, h - 1 - top_y)) # 0 root .. 1 tip
				var cx: float = lerpf(float(bl["bx"]), float(bl["tx"]), t * t * 0.72 + t * 0.28)
				var half_w: float = maxf(0.55, float(bl["w_base"]) * (1.0 - t * 0.78))
				var dx: float = absf(float(x) + 0.5 - cx)
				if dx <= half_w:
					var shade: float = lerpf(0.68, 1.0, t) * (1.0 - (dx / maxf(half_w, 0.5)) * 0.14)
					best_a = 1.0
					best_col = Color(shade, minf(shade * 1.05, 1.0), shade * 0.86, 1.0)
					if bool(bl.get("flower", false)) and y <= top_y + 3 and dx <= 1.65:
						best_col = bl["fcol"] as Color
					break
			if best_a > 0.5:
				# Slight warm sunlight lift near upper tips
				var lift: float = v_up * 0.06
				img.set_pixel(x, y, Color(
					clampf(best_col.r + lift, 0.0, 1.0),
					clampf(best_col.g + lift, 0.0, 1.0),
					clampf(best_col.b + lift * 0.6, 0.0, 1.0),
					1.0
				))

	return ImageTexture.create_from_image(img)


func _create_flora_wind_material(use_grass_tex: bool, fill: float = 1.16) -> ShaderMaterial:
	if not ResourceLoader.exists(FLORA_SPRIG_WIND_SHADER_PATH):
		return null
	var f_shader: Shader = ResourceLoader.load(FLORA_SPRIG_WIND_SHADER_PATH) as Shader
	if f_shader == null:
		return null
	var sm: ShaderMaterial = ShaderMaterial.new()
	sm.shader = f_shader
	sm.set_shader_parameter("use_albedo_texture", use_grass_tex)
	if use_grass_tex and _grass_blade_tex != null:
		sm.set_shader_parameter("albedo_tex", _grass_blade_tex)
	sm.set_shader_parameter("alpha_scissor", 0.44 if use_grass_tex else 0.46)
	sm.set_shader_parameter("dome_tilt_strength", 0.0)
	sm.set_shader_parameter("sprig_arch_droop", 0.14 if use_grass_tex else 0.18)
	sm.set_shader_parameter("card_density_fill", fill)
	# Neutral bright botanical gradient so MultiMesh per-instance biome COLOR tints richly
	sm.set_shader_parameter("leaf_base_color", Color(0.56, 0.68, 0.52, 1.0))
	sm.set_shader_parameter("leaf_tip_color", Color(0.96, 1.0, 0.88, 1.0))
	sm.set_shader_parameter("vein_accent_color", Color(0.72, 0.82, 0.66, 1.0))
	sm.set_shader_parameter("subsurface_color", Color(0.58, 0.82, 0.28, 1.0))
	sm.set_shader_parameter("subsurface_strength", 0.64)
	sm.set_shader_parameter("wind_gust_strength", 0.42 if use_grass_tex else 0.28)
	sm.set_shader_parameter("flutter_amplitude_m", 0.045 if use_grass_tex else 0.032)
	sm.set_shader_parameter("sim_time", _foliage_sim_time_s)
	sm.set_shader_parameter("player_world_pos", _player_trample_pos)
	sm.set_shader_parameter("player_trample_radius_m", 1.65 if use_grass_tex else 0.0)
	sm.set_shader_parameter("player_trample_strength", 0.85 if use_grass_tex else 0.0)
	sm.set_shader_parameter("terrain_normal_align", 0.70 if use_grass_tex else 0.20)
	sm.set_shader_parameter("dither_fade_start_m", 55.0)
	sm.set_shader_parameter("dither_fade_end_m", 68.0)
	sm.set_shader_parameter("distance_dither_strength", 1.0 if use_grass_tex else 0.0)
	sm.set_shader_parameter("biome_tint_variation", 0.14)
	_foliage_wind_materials.append(sm)
	return sm


## Builds the shared botanical blade texture plus every scatter mesh/material pool once
## (real catalog GLB variants when baked on disk, else sculpted procedural meshes).
func ensure_scatter_resources(foliage_sim_time_s: float) -> void:
	_foliage_sim_time_s = foliage_sim_time_s
	if _grass_blade_tex == null:
		_grass_blade_tex = _create_botanical_grass_blade_texture()

	if not _scatter_meshes.is_empty():
		return

	_foliage_wind_materials.clear()
	_catalog_loaded_ids.clear()
	_catalog_uses_direct_mesh.clear()
	_catalog_pool_variants.clear()

	var rock_pbr_mat: Material = MESH_UPLOADER.create_terrain_pbr_material(true)
	var grass_wind_mat: ShaderMaterial = _create_flora_wind_material(true, 1.08)
	var shrub_wind_mat: ShaderMaterial = _create_flora_wind_material(false, 1.18)
	var canopy_wind_mat: ShaderMaterial = _create_flora_wind_material(false, 1.22)

	var bark_mat: ShaderMaterial = _make_scatter_vertex_pbr_material(0.92, 0.0, true)
	var ore_mat: ShaderMaterial = _make_scatter_vertex_pbr_material(0.30, 0.56, true)

	# 1. Boulders, outcrops, ore veins (multi-variant real catalog GLBs when baked on disk)
	if not _register_catalog_variants("boulder", _try_load_catalog_pool_variants("boulder"), rock_pbr_mat):
		_scatter_meshes["boulder"] = _create_sculpted_boulder_mesh()
		_scatter_materials["boulder"] = rock_pbr_mat
		_catalog_uses_direct_mesh["boulder"] = false

	for bsub: String in ["boulder_volcanic", "boulder_coastal", "boulder_alpine", "boulder_subterranean"]:
		if not _register_catalog_variants(bsub, _try_load_catalog_pool_variants(bsub), rock_pbr_mat):
			_scatter_meshes[bsub] = _scatter_meshes["boulder"]
			_scatter_materials[bsub] = _scatter_materials["boulder"]
			_catalog_uses_direct_mesh[bsub] = false

	if not _register_catalog_variants("outcrop", _try_load_catalog_pool_variants("outcrop"), rock_pbr_mat):
		_scatter_meshes["outcrop"] = _create_sculpted_outcrop_mesh()
		_scatter_materials["outcrop"] = rock_pbr_mat
		_catalog_uses_direct_mesh["outcrop"] = false

	for osub: String in ["outcrop_desert", "outcrop_volcanic", "outcrop_subterranean", "fallen_timber", "pebble_cluster",
			"micro_prop_forest", "micro_prop_alpine", "micro_prop_arid", "micro_prop_volcanic", "micro_prop_coastal", "micro_prop_subterranean"]:
		if not _register_catalog_variants(osub, _try_load_catalog_pool_variants(osub), rock_pbr_mat):
			_scatter_meshes[osub] = _scatter_meshes["boulder"] if (osub == "pebble_cluster" or osub.begins_with("micro_prop")) else _scatter_meshes["outcrop"]
			_scatter_materials[osub] = _scatter_materials["boulder"] if (osub == "pebble_cluster" or osub.begins_with("micro_prop")) else _scatter_materials["outcrop"]
			_catalog_uses_direct_mesh[osub] = false

	if not _register_catalog_variants("ore_vein", _try_load_catalog_pool_variants("ore_vein"), ore_mat):
		_scatter_meshes["ore_vein"] = _create_sculpted_ore_vein_mesh()
		_scatter_materials["ore_vein"] = ore_mat
		_catalog_uses_direct_mesh["ore_vein"] = false

	# 2. Ground grass tufts & wildflowers (crisp wind-swaying botanical blades or real catalog GLBs)
	if not _register_catalog_variants("grass_tuft", _try_load_catalog_pool_variants("grass_tuft"), grass_wind_mat):
		_scatter_meshes["grass_tuft"] = _create_botanical_grass_tuft_mesh()
		_scatter_materials["grass_tuft"] = grass_wind_mat
		_catalog_uses_direct_mesh["grass_tuft"] = false

	for gsub: String in ["grass_alpine", "grass_steppe", "grass_arid", "grass_coastal", "grass_mistfen", "grass_volcanic", "grass_subterranean", "wildflower"]:
		if not _register_catalog_variants(gsub, _try_load_catalog_pool_variants(gsub), grass_wind_mat):
			_scatter_meshes[gsub] = _scatter_meshes["grass_tuft"]
			_scatter_materials[gsub] = _scatter_materials["grass_tuft"]
			_catalog_uses_direct_mesh[gsub] = false

	# 3. Layered micro-voxel botanical shrubs (multi-variant real catalog GLBs when baked on disk)
	if not _register_catalog_variants("shrub", _try_load_catalog_pool_variants("shrub"), shrub_wind_mat):
		_scatter_meshes["shrub"] = _create_botanical_shrub_mesh()
		_scatter_materials["shrub"] = shrub_wind_mat
		_catalog_uses_direct_mesh["shrub"] = false

	for ssub: String in ["shrub_evergreen", "shrub_alpine", "shrub_arid", "shrub_coastal", "roadside_bramble", "shrub_subterranean"]:
		if not _register_catalog_variants(ssub, _try_load_catalog_pool_variants(ssub), shrub_wind_mat):
			_scatter_meshes[ssub] = _scatter_meshes["shrub"]
			_scatter_materials[ssub] = _scatter_materials["shrub"]
			_catalog_uses_direct_mesh[ssub] = false

	# 4. Biome trees: multi-variant real catalog GLB pools when present, else gnarled trunks + 3D sprig canopies (ZERO stacked cones!)
	var tree_styles: Dictionary = {
		"tree_meadow": "broadleaf",
		"tree_forest": "broadleaf",
		"tree_silverwood_shrine": "broadleaf",
		"tree_autumn_grove": "broadleaf",
		"tree_coastal": "coastal",
		"tree_alpine": "conifer",
		"tree_canyon": "coastal",
		"tree_marsh": "broadleaf",
		"tree_steppe": "coastal",
		"tree_basalt": "conifer",
	}
	var trunk_cache: Dictionary = {}
	var canopy_cache: Dictionary = {}
	for tkey_v: Variant in tree_styles.keys():
		var tkey: String = str(tkey_v)
		var style: String = str(tree_styles[tkey])
		if not _register_catalog_variants(tkey, _try_load_catalog_pool_variants(tkey), bark_mat):
			if not trunk_cache.has(style):
				trunk_cache[style] = _create_sculpted_tree_trunk_mesh(style)
				canopy_cache[style] = _create_botanical_tree_canopy_mesh(style)
			_scatter_meshes[tkey + "_trunk"] = trunk_cache[style] as Mesh
			_scatter_materials[tkey + "_trunk"] = bark_mat
			_scatter_meshes[tkey + "_canopy"] = canopy_cache[style] as Mesh
			_scatter_materials[tkey + "_canopy"] = canopy_wind_mat
			_catalog_uses_direct_mesh[tkey] = false


static func _biome_name_for_code(biome: int) -> String:
	match biome:
		FALLBACK.BIOME_WHISPERING_FOREST:
			return "whispering_forest"
		FALLBACK.BIOME_COASTAL_BAY:
			return "coastal_bay"
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "alpine_snowpeak"
		FALLBACK.BIOME_HIGHLAND_STEPPE:
			return "highland_steppe"
		FALLBACK.BIOME_TERRACOTTA_CANYON:
			return "terracotta_canyon"
		FALLBACK.BIOME_BASALT_GORGE:
			return "basalt_gorge"
		FALLBACK.BIOME_MARSH_FEN:
			return "marsh_fen"
		_:
			return "wildflower_meadow"


static func _resolve_tree_pool_key(biome: int) -> String:
	match biome:
		FALLBACK.BIOME_WHISPERING_FOREST:
			return "tree_forest"
		FALLBACK.BIOME_COASTAL_BAY:
			return "tree_coastal"
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "tree_alpine"
		FALLBACK.BIOME_HIGHLAND_STEPPE:
			return "tree_steppe"
		FALLBACK.BIOME_TERRACOTTA_CANYON:
			return "tree_canyon"
		FALLBACK.BIOME_BASALT_GORGE:
			return "tree_basalt"
		FALLBACK.BIOME_MARSH_FEN:
			return "tree_marsh"
		_:
			return "tree_meadow"


static func _resolve_tree_pool_key_at(biome: int, pos_xz: Vector2, elev_m: float) -> String:
	if biome in [FALLBACK.BIOME_COASTAL_BAY, FALLBACK.BIOME_TERRACOTTA_CANYON, FALLBACK.BIOME_BASALT_GORGE, FALLBACK.BIOME_MARSH_FEN]:
		return _resolve_tree_pool_key(biome)
	var zone: String = String(FloraPolicy.zone_at(pos_xz, {"biome": _biome_name_for_code(biome), "elevation_m": elev_m}))
	match zone:
		"alpine_conifer":
			return "tree_alpine"
		"silverwood_shrine":
			return "tree_silverwood_shrine"
		"autumn_grove":
			return "tree_autumn_grove"
		_:
			return _resolve_tree_pool_key(biome)


static func _resolve_shrub_pool_key(biome: int) -> String:
	match biome:
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "shrub_alpine"
		FALLBACK.BIOME_TERRACOTTA_CANYON, FALLBACK.BIOME_BASALT_GORGE, FALLBACK.BIOME_HIGHLAND_STEPPE:
			return "shrub_arid"
		FALLBACK.BIOME_COASTAL_BAY:
			return "shrub_coastal"
		_:
			return "shrub"


static func _resolve_shrub_pool_key_at(biome: int, pos_xz: Vector2, elev_m: float) -> String:
	var base_key: String = _resolve_shrub_pool_key(biome)
	if base_key != "shrub":
		return base_key
	var zone: String = String(FloraPolicy.zone_at(pos_xz, {"biome": _biome_name_for_code(biome), "elevation_m": elev_m}))
	if zone == "evergreen_temperate":
		return "shrub_evergreen"
	if zone == "alpine_conifer":
		return "shrub_alpine"
	return "shrub"


static func _resolve_boulder_pool_key(biome: int) -> String:
	match biome:
		FALLBACK.BIOME_BASALT_GORGE, FALLBACK.BIOME_TERRACOTTA_CANYON:
			return "boulder_volcanic"
		FALLBACK.BIOME_COASTAL_BAY:
			return "boulder_coastal"
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "boulder_alpine"
		_:
			return "boulder"


static func _resolve_grass_pool_key(biome: int) -> String:
	match biome:
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "grass_alpine"
		FALLBACK.BIOME_HIGHLAND_STEPPE:
			return "grass_steppe"
		FALLBACK.BIOME_TERRACOTTA_CANYON:
			return "grass_arid"
		FALLBACK.BIOME_COASTAL_BAY:
			return "grass_coastal"
		FALLBACK.BIOME_MARSH_FEN:
			return "grass_mistfen"
		FALLBACK.BIOME_BASALT_GORGE:
			return "grass_volcanic"
		_:
			return "grass_tuft"


static func _load_sub_biome_rules_cache() -> Dictionary:
	if not _sub_biome_rules_cache.is_empty():
		return _sub_biome_rules_cache
	if FileAccess.file_exists(BIOME_RULES_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(BIOME_RULES_PATH))
		if parsed is Dictionary:
			var subs: Variant = (parsed as Dictionary).get("sub_biomes", {})
			if subs is Dictionary:
				_sub_biome_rules_cache = (subs as Dictionary).duplicate(true)
	return _sub_biome_rules_cache


static func get_all_sub_biome_scatter_profiles() -> Dictionary:
	var rules: Dictionary = _load_sub_biome_rules_cache()
	var out: Dictionary = {}
	for sb_id: String in CANONICAL_SUB_BIOMES:
		var base_map: Dictionary = (SUB_BIOME_SCATTER_MAP.get(sb_id, {}) as Dictionary).duplicate(true)
		var rule_d: Dictionary = rules.get(sb_id, {}) as Dictionary
		var eco: Dictionary = rule_d.get("ecology_layers", {}) as Dictionary
		base_map["sub_biome_id"] = sb_id
		base_map["macro_biome"] = str(rule_d.get("macro_biome", ""))
		base_map["layer1_canopy"] = (eco.get("layer1_canopy", []) as Array).duplicate()
		base_map["layer2_midstory"] = (eco.get("layer2_midstory", []) as Array).duplicate()
		base_map["layer3_groundcover"] = (eco.get("layer3_groundcover", []) as Array).duplicate()
		base_map["layer4_deadwood_lithic"] = (eco.get("layer4_deadwood_lithic", []) as Array).duplicate()
		base_map["layer_density_targets"] = (eco.get("layer_density_targets", {}) as Dictionary).duplicate(true)
		out[sb_id] = base_map
	return out


static func resolve_sub_biome_for_scatter(biome: int, wx: float, wz: float, elev_m: float) -> String:
	match biome:
		FALLBACK.BIOME_WHISPERING_FOREST:
			var pine_band: float = _eval_organic_clump_field(7919, 104729, wx, wz, 42.0)
			return "ancient_dense_pinewood" if (elev_m >= 52.0 or pine_band >= 0.54) else "birch_sunlit_grove"
		FALLBACK.BIOME_MARSH_FEN:
			return "mistfen_willow_mire"
		FALLBACK.BIOME_ALPINE_SNOWPEAK:
			return "alpine_frost_ridge" if elev_m >= 122.0 else "highland_windswept_larch"
		FALLBACK.BIOME_HIGHLAND_STEPPE:
			return "highland_windswept_larch" if elev_m >= 95.0 else "steppe_windgrass_plateau"
		FALLBACK.BIOME_TERRACOTTA_CANYON:
			return "amber_canyon_badlands"
		FALLBACK.BIOME_BASALT_GORGE:
			return "cinder_charred_thicket"
		FALLBACK.BIOME_COASTAL_BAY:
			return "coastal_saltmarsh_harbor"
		_:
			return "dawncrest_alluvial_farmland"


static func _smooth_hash_noise_2d(seed_lo: int, seed_hi: int, x: float, z: float, salt: int) -> float:
	var ix: int = int(floor(x))
	var iz: int = int(floor(z))
	var fx: float = x - float(ix)
	var fz: float = z - float(iz)
	var ux: float = fx * fx * (3.0 - 2.0 * fx)
	var uz: float = fz * fz * (3.0 - 2.0 * fz)
	var a: float = FALLBACK.hash_2d(seed_lo, seed_hi, ix, iz, salt)
	var b: float = FALLBACK.hash_2d(seed_lo, seed_hi, ix + 1, iz, salt)
	var c: float = FALLBACK.hash_2d(seed_lo, seed_hi, ix, iz + 1, salt)
	var d: float = FALLBACK.hash_2d(seed_lo, seed_hi, ix + 1, iz + 1, salt)
	return lerpf(lerpf(a, b, ux), lerpf(c, d, ux), uz)


## Multi-scale organic clump density field [0..1] replacing uniform polka-dot grids:
## produces natural ecological pockets & clearings for wildflowers, shrubs, ferns & rocks.
static func _eval_organic_clump_field(seed_lo: int, seed_hi: int, wx: float, wz: float, clump_m: float) -> float:
	var inv_c: float = 1.0 / maxf(clump_m, 2.5)
	var warp_x: float = (_smooth_hash_noise_2d(seed_lo, seed_hi, wx * inv_c * 0.72, wz * inv_c * 0.72, 409) - 0.5) * 1.4
	var warp_z: float = (_smooth_hash_noise_2d(seed_lo, seed_hi, wx * inv_c * 0.72 + 17.3, wz * inv_c * 0.72 - 9.1, 421) - 0.5) * 1.4
	var macro_c: float = _smooth_hash_noise_2d(seed_lo, seed_hi, wx * inv_c + warp_x, wz * inv_c + warp_z, 433)
	var micro_c: float = _smooth_hash_noise_2d(seed_lo, seed_hi, wx * inv_c * 2.45 - 11.7, wz * inv_c * 2.45 + 23.1, 449)
	return clampf(macro_c * 0.64 + micro_c * 0.36, 0.0, 1.0)


static func _sample_padded_height_bilinear(padded_heights: PackedFloat32Array, stride: int, cells: int, cs: float, local_x: float, local_z: float) -> float:
	var gx: float = clampf(local_x / cs + 0.5, 1.0, float(cells))
	var gz: float = clampf(local_z / cs + 0.5, 1.0, float(cells))
	var ix: int = clampi(int(floor(gx)), 1, cells)
	var iz: int = clampi(int(floor(gz)), 1, cells)
	return padded_heights[iz * stride + ix]


static func _append_bucket(buckets: Dictionary, key: String, item: Dictionary) -> void:
	if not buckets.has(key):
		buckets[key] = []
	(buckets[key] as Array).append(item)


func build_chunk_scatter(
	chunk_node: Node3D,
	padded_heights: PackedFloat32Array,
	padded_biomes: PackedByteArray,
	cells: int,
	cs: float,
	origin_x: float,
	origin_z: float,
	local_masks: Array[Dictionary],
	seed_lo: int,
	seed_hi: int,
	coverage: RefCounted,
	relief_v5_active: bool = false
) -> Dictionary:
	var effective_relief_v5: bool = relief_v5_active or _relief_v5_active or (
		chunk_node != null and bool(chunk_node.get_meta("relief_v5_active", false))
	)
	if FloraPolicy.owner_of(&"legacy_chunk", effective_relief_v5, &"default") != &"terrain_scatter_library":
		return {"total": 0, "ore_count": 0, "skipped_by_policy": true}
	var stride: int = cells + 2
	var cell_step: int = maxi(1, int(round(2.0 / cs)))
	var chunk_span_m: float = float(cells) * cs
	var boulder_buckets: Dictionary = {}
	var outcrop_buckets: Dictionary = {}
	var tuft_buckets: Dictionary = {}
	var wildflower_buckets: Dictionary = {}
	var shrub_buckets: Dictionary = {}
	var timber_buckets: Dictionary = {}
	var pebble_buckets: Dictionary = {}
	var ores: Array[Dictionary] = []
	var tree_buckets: Dictionary = {}
	var placed_sub_biomes: Dictionary = {}

	for lz: int in range(0, cells, cell_step):
		var pz: int = lz + 1
		var local_z: float = (float(lz) + 0.5) * cs
		var wz: float = origin_z + local_z
		var gz: int = int(floor(wz / 2.0))
		for lx: int in range(0, cells, cell_step):
			var px: int = lx + 1
			var local_x: float = (float(lx) + 0.5) * cs
			var wx: float = origin_x + local_x
			var gx: int = int(floor(wx / 2.0))

			var idx: int = pz * stride + px
			var y_top: float = padded_heights[idx]
			if y_top <= 1.2 or y_top >= 182.0:
				continue

			if not local_masks.is_empty() and _point_in_mask_list(wx, wz, local_masks, 2.0):
				continue

			var h_l: float = padded_heights[idx - 1]
			var h_r: float = padded_heights[idx + 1]
			var h_d: float = padded_heights[idx - stride]
			var h_u: float = padded_heights[idx + stride]
			var max_step: float = maxf(
				maxf(absf(y_top - h_l), absf(y_top - h_r)),
				maxf(absf(y_top - h_d), absf(y_top - h_u))
			)
			var max_allowed_step: float = 0.62 * maxf(cs, 0.25)
			var ground_nrm: Vector3 = Vector3(h_l - h_r, 2.0 * cs, h_d - h_u).normalized()
			if max_step > max_allowed_step or ground_nrm.y < 0.848:
				continue

			var biome: int = int(padded_biomes[idx])
			var sb_id: String = resolve_sub_biome_for_scatter(biome, wx, wz, y_top)
			var sb_map: Dictionary = SUB_BIOME_SCATTER_MAP.get(sb_id, SUB_BIOME_SCATTER_MAP["dawncrest_alluvial_farmland"]) as Dictionary
			var clump_m: float = float(sb_map.get("clump_m", 10.0))
			var cluster_field: float = _eval_organic_clump_field(seed_lo, seed_hi, wx, wz, clump_m)
			var floral_clump: float = _eval_organic_clump_field(seed_lo ^ 0x2F6E, seed_hi ^ 0x13B7, wx + 23.0, wz - 19.0, clump_m * 0.72)

			var roll: float = FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 131)
			var yaw: float = FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 149) * TAU
			var sc: float = 0.64 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 163) * 0.34
			# Wide organic Poisson-like jitter inside each cell eliminates uniform grid polka-dots
			var off_x: float = (FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 173) - 0.5) * 1.65
			var off_z: float = (FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 181) - 0.5) * 1.65
			var px_l: float = clampf(local_x + off_x, 0.35, chunk_span_m - 0.35)
			var pz_l: float = clampf(local_z + off_z, 0.35, chunk_span_m - 0.35)
			var w_px: float = origin_x + px_l
			var w_pz: float = origin_z + pz_l
			if not local_masks.is_empty() and _point_in_mask_list(w_px, w_pz, local_masks, 2.2):
				continue
			if coverage != null and coverage.is_excluded(Vector3(w_px, y_top, w_pz), 0.75):
				continue

			var in_hard_mask_apron: bool = (
				not local_masks.is_empty()
				and _point_in_mask_list(w_px, w_pz, local_masks, 4.0)
			)
			var near_mask_shoulder: bool = (
				not local_masks.is_empty()
				and not in_hard_mask_apron
				and _point_in_mask_list(w_px, w_pz, local_masks, 7.6)
			)
			var y_pos: float = _sample_padded_height_bilinear(padded_heights, stride, cells, cs, px_l, pz_l)
			if absf(y_pos - y_top) > max_allowed_step:
				continue
			var xform: Transform3D = Transform3D(
				Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)),
				Vector3(px_l, y_pos, pz_l)
			)

			var rocky_biome: bool = (
				biome == FALLBACK.BIOME_HIGHLAND_STEPPE
				or biome == FALLBACK.BIOME_TERRACOTTA_CANYON
				or biome == FALLBACK.BIOME_BASALT_GORGE
				or biome == FALLBACK.BIOME_ALPINE_SNOWPEAK
			)
			var tree_chance: float = 0.0
			if y_pos > 3.2 and y_pos < 156.0 and max_step <= 0.60 * maxf(cs, 0.25):
				if (local_masks.is_empty() or not _point_in_mask_list(w_px, w_pz, local_masks, 7.5)) \
						and (coverage == null or not coverage.is_excluded(Vector3(w_px, y_pos, w_pz), 2.2)):
					var tree_clump_mod: float = lerpf(0.62, 1.48, smoothstep(0.24, 0.80, cluster_field))
					if biome == FALLBACK.BIOME_WHISPERING_FOREST:
						tree_chance = 0.122 * tree_clump_mod
					elif biome == FALLBACK.BIOME_WILDFLOWER_MEADOW or biome == FALLBACK.BIOME_MARSH_FEN:
						tree_chance = 0.058 * tree_clump_mod
					elif biome == FALLBACK.BIOME_COASTAL_BAY or biome == FALLBACK.BIOME_HIGHLAND_STEPPE:
						tree_chance = 0.036 * tree_clump_mod
					elif biome == FALLBACK.BIOME_TERRACOTTA_CANYON or biome == FALLBACK.BIOME_ALPINE_SNOWPEAK:
						tree_chance = 0.026 * tree_clump_mod
					elif biome == FALLBACK.BIOME_BASALT_GORGE:
						tree_chance = 0.018 * tree_clump_mod

			# Clump-modulated spans: lush organic meadow/understory sweeps + walkable clearings
			# and clean road/settlement/lair aprons (ZERO uniform robotic grid dots!).
			var clump_density_mod: float = lerpf(0.32, 1.62, smoothstep(0.24, 0.78, cluster_field))
			var shoulder_mod: float = 0.0 if in_hard_mask_apron else (0.52 if near_mask_shoulder else 1.0)
			var shrub_span: float = 0.100 * clump_density_mod * shoulder_mod
			var grass_span: float = 0.60 * lerpf(0.38, 1.48, smoothstep(0.20, 0.75, floral_clump))
			if biome == FALLBACK.BIOME_WHISPERING_FOREST or biome == FALLBACK.BIOME_WILDFLOWER_MEADOW or biome == FALLBACK.BIOME_MARSH_FEN:
				shrub_span = 0.122 * clump_density_mod * shoulder_mod
				grass_span = 0.68 * lerpf(0.40, 1.46, smoothstep(0.18, 0.74, floral_clump))
			elif biome == FALLBACK.BIOME_HIGHLAND_STEPPE:
				shrub_span = 0.082 * clump_density_mod * shoulder_mod
				grass_span = 0.64 * lerpf(0.38, 1.46, smoothstep(0.20, 0.76, floral_clump))
			elif biome == FALLBACK.BIOME_COASTAL_BAY:
				shrub_span = 0.088 * clump_density_mod * shoulder_mod
				grass_span = 0.56 * lerpf(0.38, 1.44, smoothstep(0.22, 0.76, floral_clump))
			elif biome == FALLBACK.BIOME_TERRACOTTA_CANYON or biome == FALLBACK.BIOME_BASALT_GORGE:
				shrub_span = 0.072 * clump_density_mod * shoulder_mod
				grass_span = 0.42 * lerpf(0.36, 1.50, smoothstep(0.26, 0.78, floral_clump))
			elif biome == FALLBACK.BIOME_ALPINE_SNOWPEAK:
				shrub_span = 0.078 * clump_density_mod * shoulder_mod
				grass_span = 0.48 * lerpf(0.36, 1.48, smoothstep(0.24, 0.78, floral_clump))

			var tree_end: float = 0.016 + tree_chance
			var boulder_end: float = tree_end + (0.036 * shoulder_mod * lerpf(0.55, 1.50, smoothstep(0.35, 0.82, cluster_field)) * (1.28 if rocky_biome else 1.0))
			var outcrop_end: float = boulder_end + (0.024 * shoulder_mod * (1.35 if rocky_biome else 0.90))
			var shrub_end: float = outcrop_end + shrub_span
			var grass_end: float = minf(0.95, shrub_end + grass_span)
			var pebble_end: float = minf(0.99, grass_end + (0.075 if (rocky_biome or max_step >= 0.35) else 0.048) * lerpf(0.45, 1.55, smoothstep(0.30, 0.82, cluster_field)))
			placed_sub_biomes[sb_id] = int(placed_sub_biomes.get(sb_id, 0)) + 1

			if roll < 0.016 and not in_hard_mask_apron and (rocky_biome or max_step >= 0.35 * maxf(cs, 0.25)):
				var ore_col: Color = Color(0.55, 0.64, 0.74, 1.0)
				if biome == FALLBACK.BIOME_TERRACOTTA_CANYON:
					ore_col = Color(0.84, 0.50, 0.24, 1.0)
				elif biome == FALLBACK.BIOME_BASALT_GORGE or biome == FALLBACK.BIOME_COASTAL_BAY:
					ore_col = Color(0.36, 0.56, 0.62, 1.0)
				ores.append({"xform": xform, "color": ore_col})
			elif roll < tree_end:
				var tkey: String = _resolve_tree_pool_key_at(biome, Vector2(w_px, w_pz), y_pos)
				if y_pos < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M \
						and biome in [FALLBACK.BIOME_COASTAL_BAY, FALLBACK.BIOME_MARSH_FEN, FALLBACK.BIOME_WILDFLOWER_MEADOW, FALLBACK.BIOME_WHISPERING_FOREST]:
					tkey = "tree_coastal"
				var t_sc: float = 0.82 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 197) * 0.42
				var t_xf: Transform3D = Transform3D(
					Basis(Vector3.UP, yaw).scaled(Vector3(t_sc, t_sc * (0.94 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 211) * 0.18), t_sc)),
					Vector3(px_l, y_pos - 0.06, pz_l)
				)
				var shade_v: float = FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 223)
				_append_bucket(tree_buckets, tkey, {
					"xform": t_xf,
					"color": FALLBACK.tree_canopy_color(biome, shade_v),
				})
				# Clustered companion understory around tree base (ferns, shrubs, fallen timber/moss rock)
				for ci: int in range(2):
					var c_ang: float = yaw + float(ci) * 2.55 + FALLBACK.hash_2d(seed_lo, seed_hi, gx + ci * 13, gz, 521) * 1.1
					var c_dist: float = 1.25 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz + ci * 17, 541) * 1.45
					var cx_l: float = px_l + cos(c_ang) * c_dist
					var cz_l: float = pz_l + sin(c_ang) * c_dist
					if cx_l < 0.4 or cz_l < 0.4 or cx_l > chunk_span_m - 0.4 or cz_l > chunk_span_m - 0.4:
						continue
					var cw_x: float = origin_x + cx_l
					var cw_z: float = origin_z + cz_l
					if not local_masks.is_empty() and _point_in_mask_list(cw_x, cw_z, local_masks, 3.8):
						continue
					var cy: float = _sample_padded_height_bilinear(padded_heights, stride, cells, cs, cx_l, cz_l)
					if absf(cy - y_pos) > 0.62 * maxf(c_dist, 0.5):
						continue
					if coverage != null and coverage.is_excluded(Vector3(cw_x, cy, cw_z), 1.4):
						continue
					var c_sc: float = 0.64 + FALLBACK.hash_2d(seed_lo, seed_hi, gx + ci * 7, gz, 557) * 0.30
					var c_xf: Transform3D = Transform3D(
						Basis(Vector3.UP, c_ang).scaled(Vector3(c_sc, c_sc, c_sc)),
						Vector3(cx_l, cy - 0.03, cz_l)
					)
					if ci == 0:
						var gk_c: String = str(sb_map.get("grass", _resolve_grass_pool_key(biome)))
						_append_bucket(tuft_buckets, gk_c, {"xform": c_xf, "color": FALLBACK.tuft_color(biome)})
					elif FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 569) < 0.36:
						var tk_c: String = str(sb_map.get("timber", "fallen_timber"))
						_append_bucket(timber_buckets, tk_c, {"xform": c_xf, "color": FALLBACK.rock_color(biome)})
					elif FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 577) < 0.42:
						var mp_c: String = str(sb_map.get("micro_prop", "pebble_cluster"))
						if mp_c == "micro_prop_coastal" and cy > FloraPolicy.COASTAL_LANDFORM_MAX_ELEVATION_M:
							mp_c = "pebble_cluster"
						var mp_sc: float = c_sc * 0.76
						var mp_xf: Transform3D = Transform3D(
							Basis(Vector3.UP, c_ang).scaled(Vector3(mp_sc, mp_sc * 0.82, mp_sc)),
							Vector3(cx_l, cy - 0.04, cz_l)
						)
						_append_bucket(pebble_buckets, mp_c, {"xform": mp_xf, "color": FALLBACK.rock_color(biome)})
					else:
						var sk_c: String = _resolve_shrub_pool_key_at(biome, Vector2(cw_x, cw_z), cy)
						_append_bucket(shrub_buckets, sk_c, {"xform": c_xf, "color": FALLBACK.tuft_color(biome).darkened(0.08)})
			elif roll < boulder_end:
				if coverage != null and coverage.is_excluded(Vector3(w_px, y_pos, w_pz), 1.65):
					continue
				var bkey: String = str(sb_map.get("boulder", _resolve_boulder_pool_key(biome)))
				if bkey == "boulder_coastal" and y_pos > FloraPolicy.COASTAL_LANDFORM_MAX_ELEVATION_M:
					bkey = "boulder"
				_append_bucket(boulder_buckets, bkey, {"xform": xform, "color": FALLBACK.rock_color(biome)})
				# Clustered mossy tuft / scree companion tucked tightly against boulder base
				var b_ang: float = yaw + 1.35
				var bx_l: float = px_l + cos(b_ang) * 0.95
				var bz_l: float = pz_l + sin(b_ang) * 0.95
				if bx_l >= 0.4 and bz_l >= 0.4 and bx_l <= chunk_span_m - 0.4 and bz_l <= chunk_span_m - 0.4:
					var bw_x: float = origin_x + bx_l
					var bw_z: float = origin_z + bz_l
					if local_masks.is_empty() or not _point_in_mask_list(bw_x, bw_z, local_masks, 2.4):
						var by: float = _sample_padded_height_bilinear(padded_heights, stride, cells, cs, bx_l, bz_l)
						if coverage == null or not coverage.is_excluded(Vector3(bw_x, by, bw_z), 0.85):
							var bg_xf: Transform3D = Transform3D(
								Basis(Vector3.UP, b_ang).scaled(Vector3(sc * 0.92, sc * 0.88, sc * 0.92)),
								Vector3(bx_l, by - 0.03, bz_l)
							)
							_append_bucket(tuft_buckets, _resolve_grass_pool_key(biome), {"xform": bg_xf, "color": FALLBACK.tuft_color(biome)})
			elif roll < outcrop_end:
				if coverage != null and coverage.is_excluded(Vector3(w_px, y_pos, w_pz), 1.65):
					continue
				var okey: String = str(sb_map.get("outcrop", "outcrop"))
				_append_bucket(outcrop_buckets, okey, {"xform": xform, "color": FALLBACK.rock_color(biome).lightened(0.08)})
			elif roll < shrub_end and y_pos > 2.4 and y_pos < 152.0:
				if coverage != null and coverage.is_excluded(Vector3(w_px, y_pos, w_pz), 1.55):
					continue
				var skey: String = str(sb_map.get("roadside", "roadside_bramble")) if near_mask_shoulder else _resolve_shrub_pool_key_at(biome, Vector2(w_px, w_pz), y_pos)
				_append_bucket(shrub_buckets, skey, {"xform": xform, "color": FALLBACK.tuft_color(biome).darkened(0.06)})
			elif roll < grass_end and y_pos > 2.0 and y_pos < 164.0 and max_step <= 1.2:
				var align_q := Quaternion(Vector3.UP, ground_nrm)
				var g_h_sc: float = clampf(sc * 0.88, 0.56, 0.96)
				var g_xf: Transform3D = Transform3D(
					Basis(align_q) * Basis(Vector3.UP, yaw).scaled(Vector3(sc * 1.06, g_h_sc, sc * 1.06)),
					Vector3(px_l, y_pos - 0.03, pz_l)
				)
				var gkey: String = str(sb_map.get("grass", _resolve_grass_pool_key(biome)))
				_append_bucket(tuft_buckets, gkey, {"xform": g_xf, "color": FALLBACK.tuft_color(biome)})
				# Organic twin-tuft cluster inside lush fBM meadow/forest/marsh/steppe sweeps
				if floral_clump > 0.44 and FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 593) < 0.62:
					var t2_ang: float = yaw + 1.38 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 599) * 1.2
					var t2_rad: float = 0.55 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 601) * 0.42
					var t2x_l: float = px_l + cos(t2_ang) * t2_rad
					var t2z_l: float = pz_l + sin(t2_ang) * t2_rad
					if t2x_l >= 0.4 and t2z_l >= 0.4 and t2x_l <= chunk_span_m - 0.4 and t2z_l <= chunk_span_m - 0.4:
						var t2_wx: float = origin_x + t2x_l
						var t2_wz: float = origin_z + t2z_l
						if local_masks.is_empty() or not _point_in_mask_list(t2_wx, t2_wz, local_masks, 2.0):
							var t2y: float = _sample_padded_height_bilinear(padded_heights, stride, cells, cs, t2x_l, t2z_l)
							if coverage == null or not coverage.is_excluded(Vector3(t2_wx, t2y, t2_wz), 0.5):
								var t2_sc: float = sc * (0.82 + FALLBACK.hash_2d(seed_lo, seed_hi, gx + 5, gz, 613) * 0.28)
								var t2_xf: Transform3D = Transform3D(
									Basis(align_q) * Basis(Vector3.UP, t2_ang).scaled(Vector3(t2_sc * 1.02, clampf(t2_sc * 0.84, 0.52, 0.92), t2_sc * 1.02)),
									Vector3(t2x_l, t2y - 0.03, t2z_l)
								)
								_append_bucket(tuft_buckets, gkey, {"xform": t2_xf, "color": FALLBACK.tuft_color(biome).lightened(0.04)})
				# Clustered wildflower & bloom pockets inside high floral clump cores (zero uniform dots!)
				if floral_clump > 0.50 and FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 607) < 0.58:
					var wf_ang: float = yaw + 2.15
					var wx_l: float = px_l + cos(wf_ang) * 0.72
					var wz_l: float = pz_l + sin(wf_ang) * 0.72
					if wx_l >= 0.4 and wz_l >= 0.4 and wx_l <= chunk_span_m - 0.4 and wz_l <= chunk_span_m - 0.4:
						var wf_wx: float = origin_x + wx_l
						var wf_wz: float = origin_z + wz_l
						if local_masks.is_empty() or not _point_in_mask_list(wf_wx, wf_wz, local_masks, 2.0):
							var wy: float = _sample_padded_height_bilinear(padded_heights, stride, cells, cs, wx_l, wz_l)
							if coverage == null or not coverage.is_excluded(Vector3(wf_wx, wy, wf_wz), 0.5):
								var wf_key: String = str(sb_map.get("wildflower", "wildflower"))
								var wf_xf: Transform3D = Transform3D(
									Basis(align_q) * Basis(Vector3.UP, wf_ang).scaled(Vector3(sc * 0.96, clampf(sc * 0.86, 0.54, 0.92), sc * 0.96)),
									Vector3(wx_l, wy - 0.03, wz_l)
								)
								_append_bucket(wildflower_buckets, wf_key, {"xform": wf_xf, "color": FALLBACK.tuft_color(biome).lightened(0.08)})
			elif roll < pebble_end and y_pos > 1.8 and y_pos < 172.0 and not in_hard_mask_apron:
				if coverage == null or not coverage.is_excluded(Vector3(w_px, y_pos, w_pz), 0.65):
					var p_align := Quaternion(Vector3.UP, ground_nrm)
					var p_sc: float = 0.52 + FALLBACK.hash_2d(seed_lo, seed_hi, gx, gz, 641) * 0.34
					var p_xf: Transform3D = Transform3D(
						Basis(p_align) * Basis(Vector3.UP, yaw).scaled(Vector3(p_sc, p_sc * 0.82, p_sc)),
						Vector3(px_l, y_pos - 0.04, pz_l)
					)
					var pkey: String = str(sb_map.get("micro_prop", "pebble_cluster"))
					if pkey == "micro_prop_coastal" and y_pos > FloraPolicy.COASTAL_LANDFORM_MAX_ELEVATION_M:
						pkey = "pebble_cluster"
					_append_bucket(pebble_buckets, pkey, {"xform": p_xf, "color": FALLBACK.rock_color(biome)})

	var chunk_hash: int = (int(floor(origin_x)) * 73856093) ^ (int(floor(origin_z)) * 19349663) ^ seed_lo
	var total_count: int = 0
	var pre_children: int = chunk_node.get_child_count()
	# Priority order with hard MAX_SCATTER_BATCHES_PER_CHUNK (<= 16) budget discipline:
	# Grass carpet -> Wildflowers -> Shrubs -> Trees -> Micro-props/Pebbles -> Boulders -> Timber -> Outcrops -> Ores.
	for gkey_v: Variant in tuft_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var gkey: String = str(gkey_v)
		var g_items: Array[Dictionary] = []
		for it_v: Variant in (tuft_buckets[gkey] as Array):
			g_items.append(it_v as Dictionary)
		var g_name: String = "ScatterGrassTufts" if gkey == "grass_tuft" else "ScatterGrassTufts_%s" % gkey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, g_name, gkey, g_items, chunk_hash, mini(MAX_VARIANTS_PER_CHUNK_DENSE_POOL, rem))
	for wkey_v: Variant in wildflower_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var wkey: String = str(wkey_v)
		var w_items: Array[Dictionary] = []
		for it_v: Variant in (wildflower_buckets[wkey] as Array):
			w_items.append(it_v as Dictionary)
		var w_name: String = "ScatterWildflowers" if wkey == "wildflower" else "ScatterWildflowers_%s" % wkey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, w_name, wkey, w_items, chunk_hash, mini(MAX_VARIANTS_PER_CHUNK_POOL, rem))
	for skey_v: Variant in shrub_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var skey: String = str(skey_v)
		var s_items: Array[Dictionary] = []
		for it_v: Variant in (shrub_buckets[skey] as Array):
			s_items.append(it_v as Dictionary)
		var s_name: String = "ScatterShrubs" if skey == "shrub" else "ScatterShrubs_%s" % skey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, s_name, skey, s_items, chunk_hash, mini(MAX_VARIANTS_PER_CHUNK_POOL, rem))
	for tkey_v: Variant in tree_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var tkey: String = str(tkey_v)
		var items_raw: Array = tree_buckets[tkey] as Array
		var items: Array[Dictionary] = []
		for it_v: Variant in items_raw:
			items.append(it_v as Dictionary)
		if bool(_catalog_uses_direct_mesh.get(tkey, false)):
			total_count += _attach_pool_or_fallback_scatter(chunk_node, "Scatter_%s" % tkey, tkey, items, chunk_hash, mini(MAX_VARIANTS_PER_CHUNK_POOL, rem))
		elif rem >= 2:
			var trunk_items: Array[Dictionary] = []
			for it: Dictionary in items:
				trunk_items.append({"xform": it["xform"], "color": Color.WHITE})
			_attach_scatter_multimesh(chunk_node, "Scatter_%s_Trunks" % tkey, tkey + "_trunk", trunk_items)
			total_count += _attach_scatter_multimesh(chunk_node, "Scatter_%s_Canopies" % tkey, tkey + "_canopy", items)
	for pkey_v: Variant in pebble_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var pkey: String = str(pkey_v)
		var p_items: Array[Dictionary] = []
		for it_v: Variant in (pebble_buckets[pkey] as Array):
			p_items.append(it_v as Dictionary)
		var p_name: String = "ScatterPebbles" if pkey == "pebble_cluster" else "ScatterPebbles_%s" % pkey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, p_name, pkey, p_items, chunk_hash, 1)
	for bkey_v: Variant in boulder_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var bkey: String = str(bkey_v)
		var b_items: Array[Dictionary] = []
		for it_v: Variant in (boulder_buckets[bkey] as Array):
			b_items.append(it_v as Dictionary)
		var b_name: String = "ScatterBoulders" if bkey == "boulder" else "ScatterBoulders_%s" % bkey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, b_name, bkey, b_items, chunk_hash, mini(MAX_VARIANTS_PER_CHUNK_POOL, rem))
	for tmb_v: Variant in timber_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var tmb_k: String = str(tmb_v)
		var tmb_items: Array[Dictionary] = []
		for it_v: Variant in (timber_buckets[tmb_k] as Array):
			tmb_items.append(it_v as Dictionary)
		total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterOutcrops_%s" % tmb_k, tmb_k, tmb_items, chunk_hash, 1)
	for okey_v: Variant in outcrop_buckets.keys():
		var rem: int = MAX_SCATTER_BATCHES_PER_CHUNK - (chunk_node.get_child_count() - pre_children)
		if rem <= 0:
			break
		var okey: String = str(okey_v)
		var o_items: Array[Dictionary] = []
		for it_v: Variant in (outcrop_buckets[okey] as Array):
			o_items.append(it_v as Dictionary)
		var o_name: String = "ScatterOutcrops" if okey == "outcrop" else "ScatterOutcrops_%s" % okey
		total_count += _attach_pool_or_fallback_scatter(chunk_node, o_name, okey, o_items, chunk_hash, 1)
	if (chunk_node.get_child_count() - pre_children) < MAX_SCATTER_BATCHES_PER_CHUNK:
		total_count += _attach_pool_or_fallback_scatter(chunk_node, "ScatterOreVeins", "ore_vein", ores, chunk_hash, 1)

	return {"total": total_count, "ore_count": ores.size(), "sub_biomes": placed_sub_biomes}


func _attach_pool_or_fallback_scatter(
	parent_node: Node3D,
	base_name: String,
	pool_key: String,
	items: Array[Dictionary],
	chunk_hash: int = 0,
	max_variants: int = MAX_VARIANTS_PER_CHUNK_POOL
) -> int:
	if items.is_empty():
		return 0
	if bool(_catalog_uses_direct_mesh.get(pool_key, false)) and _catalog_pool_variants.has(pool_key):
		var vkeys: Array = _catalog_pool_variants[pool_key] as Array
		var total_v: int = vkeys.size()
		if total_v == 1:
			return _attach_scatter_multimesh(parent_node, base_name, str(vkeys[0]), items, false)
		# Cap active MultiMesh draw batches per chunk pool while deterministically rotating
		# through the full catalog species pool across neighboring chunks (prevents 1-instance draw explosion).
		var max_v: int = maxi(1, max_variants)
		var eff_cap: int = mini(max_v, 1 if items.size() <= 3 else (2 if items.size() < 16 else max_v))
		var active_count: int = mini(total_v, eff_cap)
		var start_idx: int = posmod(chunk_hash ^ pool_key.hash(), total_v)
		if active_count == 1:
			return _attach_scatter_multimesh(parent_node, base_name, str(vkeys[start_idx]), items, false)
		var chosen_vkeys: Array[String] = []
		for ci: int in range(active_count):
			chosen_vkeys.append(str(vkeys[(start_idx + ci) % total_v]))
		var buckets: Array = []
		for _bi: int in range(active_count):
			buckets.append([])
		for idx: int in range(items.size()):
			var bidx: int = idx % active_count
			(buckets[bidx] as Array).append(items[idx])
		var sum_n: int = 0
		for bi: int in range(active_count):
			var sub_raw: Array = buckets[bi] as Array
			if sub_raw.is_empty():
				continue
			var sub_items: Array[Dictionary] = []
			for s_v: Variant in sub_raw:
				sub_items.append(s_v as Dictionary)
			sum_n += _attach_scatter_multimesh(parent_node, "%s_V%d" % [base_name, bi], chosen_vkeys[bi], sub_items, false)
		return sum_n
	return _attach_scatter_multimesh(parent_node, base_name, pool_key, items, true)


func _attach_scatter_multimesh(
	parent_node: Node3D,
	node_name: String,
	mesh_key: String,
	items: Array[Dictionary],
	use_instance_colors: bool = true
) -> int:
	if items.is_empty() or not _scatter_meshes.has(mesh_key):
		return 0
	var mm: MultiMesh = MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = use_instance_colors
	mm.mesh = _scatter_meshes[mesh_key] as Mesh
	mm.instance_count = items.size()
	var mesh_norm: float = float(_scatter_mesh_scale_norm.get(mesh_key, 1.0))
	for i: int in range(items.size()):
		var item: Dictionary = items[i]
		var xf: Transform3D = item["xform"] as Transform3D
		if absf(mesh_norm - 1.0) > 0.005:
			xf = Transform3D(xf.basis.scaled(Vector3(mesh_norm, mesh_norm, mesh_norm)), xf.origin)
		mm.set_instance_transform(i, xf)
		if use_instance_colors:
			mm.set_instance_color(i, item["color"] as Color)

	var mmi: MultiMeshInstance3D = MultiMeshInstance3D.new()
	mmi.name = node_name
	mmi.multimesh = mm
	if _scatter_materials.has(mesh_key) and _scatter_materials[mesh_key] != null:
		mmi.material_override = _scatter_materials[mesh_key] as Material
	var key_low: String = mesh_key.to_lower()
	var name_low: String = node_name.to_lower()
	var is_grass: bool = key_low.begins_with("grass_") or name_low.contains("grass")
	var is_wildflower_or_pebble: bool = (
		key_low.contains("wildflower")
		or key_low.contains("flower")
		or key_low.contains("pebble")
		or key_low.begins_with("micro_prop")
		or name_low.contains("wildflower")
		or name_low.contains("flower")
		or name_low.contains("pebble")
		or name_low.contains("micro_prop")
	)
	var is_shrub: bool = (
		key_low.begins_with("shrub")
		or key_low.contains("bramble")
		or key_low.contains("heather")
		or name_low.contains("shrub")
		or name_low.contains("bramble")
	)
	var is_small_rock_or_ore: bool = (
		key_low.contains("ore_vein")
		or key_low.contains("_ore_")
		or key_low.contains("outcrop")
		or key_low.contains("timber")
		or name_low.contains("orevein")
		or name_low.contains("ore_vein")
		or name_low.contains("outcrop")
		or name_low.contains("timber")
	)
	var is_boulder: bool = (
		not is_small_rock_or_ore
		and not is_wildflower_or_pebble
		and (key_low.begins_with("boulder") or name_low.contains("boulder"))
	)
	var is_non_tree_cover: bool = is_grass or is_wildflower_or_pebble or is_shrub or is_small_rock_or_ore or is_boulder
	# Check direct catalog trees BEFORE `_canopy`/`_trunk` suffix matching so real species IDs
	# such as `c5_flr_golden_ginkgo_fan_canopy` are never misclassified as procedural canopies.
	var is_tree_direct: bool = (
		not is_non_tree_cover
		and (
			(name_low.contains("tree_") and not name_low.ends_with("_trunks") and not name_low.ends_with("_canopies"))
			or (key_low.begins_with("tree_") and not key_low.ends_with("_trunk") and not key_low.ends_with("_canopy"))
			or key_low.begins_with("c1_flora_")
			or key_low.begins_with("c5_flr_")
			or key_low.begins_with("c10_bir_")
			or key_low.begins_with("c10_alp_")
			or key_low.begins_with("c10_cst_")
			or key_low.begins_with("c10_dsv_")
			or key_low.begins_with("eco_can_")
		)
	)
	var is_tree_trunk: bool = not is_tree_direct and (key_low.ends_with("_trunk") or name_low.ends_with("_trunks"))
	var is_tree_canopy: bool = not is_tree_direct and (key_low.ends_with("_canopy") or name_low.ends_with("_canopies"))

	# RTX 4060 shadow cap: ONLY close boulders & LOD0 trees (<= 90m) cast shadows;
	# grass, wildflowers, pebbles, shrubs, fallen timber, and small rocks/ores/outcrops disable shadows.
	var casts_shadow: bool = is_boulder or is_tree_direct or is_tree_trunk or is_tree_canopy
	mmi.cast_shadow = (
		GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		if casts_shadow
		else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	)
	var vis_end: float = 75.0
	if is_wildflower_or_pebble:
		vis_end = 55.0
	elif is_grass:
		vis_end = 64.0
	elif is_shrub:
		vis_end = 72.0
	elif is_small_rock_or_ore:
		vis_end = 82.0
	elif is_boulder or is_tree_trunk or is_tree_canopy or is_tree_direct:
		vis_end = 90.0
	mmi.visibility_range_begin = 0.0
	mmi.visibility_range_end = vis_end
	mmi.visibility_range_end_margin = 10.0
	mmi.visibility_range_fade_mode = GeometryInstance3D.VISIBILITY_RANGE_FADE_SELF
	parent_node.add_child(mmi)
	return items.size()


static func _point_in_mask_list(wx: float, wz: float, masks: Array[Dictionary], margin: float) -> bool:
	for m: Dictionary in masks:
		if wx >= float(m["min_x"]) - margin and wx <= float(m["max_x"]) + margin and wz >= float(m["min_z"]) - margin and wz <= float(m["max_z"]) + margin:
			return true
	return false


static func _make_geo_builder() -> Dictionary:
	return {"pos": [], "nrm": [], "uv": [], "col": [], "idx": []}


static func _finalize_geo_builder(b: Dictionary) -> ArrayMesh:
	var pos_arr: Array = b["pos"] as Array
	if pos_arr.is_empty():
		return ArrayMesh.new()
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = PackedVector3Array(pos_arr)
	arrays[Mesh.ARRAY_NORMAL] = PackedVector3Array(b["nrm"] as Array)
	arrays[Mesh.ARRAY_TEX_UV] = PackedVector2Array(b["uv"] as Array)
	arrays[Mesh.ARRAY_COLOR] = PackedColorArray(b["col"] as Array)
	arrays[Mesh.ARRAY_INDEX] = PackedInt32Array(b["idx"] as Array)
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


static func _push_geo_tri(b: Dictionary, a: Vector3, c: Vector3, d: Vector3, color: Color, ua: Vector2 = Vector2.ZERO, uc: Vector2 = Vector2(1.0, 0.0), ud: Vector2 = Vector2(1.0, 1.0), explicit_n: Vector3 = Vector3.ZERO) -> void:
	var n: Vector3 = explicit_n if explicit_n.length_squared() > 1e-6 else (d - a).cross(c - a)
	if n.length_squared() < 1e-10:
		return
	n = n.normalized()
	var pos: Array = b["pos"] as Array
	var nrm: Array = b["nrm"] as Array
	var uv: Array = b["uv"] as Array
	var col: Array = b["col"] as Array
	var idx: Array = b["idx"] as Array
	var base: int = pos.size()
	pos.append(a)
	pos.append(c)
	pos.append(d)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	uv.append(ua)
	uv.append(uc)
	uv.append(ud)
	col.append(color)
	col.append(color)
	col.append(color)
	idx.append(base)
	idx.append(base + 1)
	idx.append(base + 2)


static func _push_geo_quad(b: Dictionary, v0: Vector3, v1: Vector3, v2: Vector3, v3: Vector3, color: Color, u0: Vector2 = Vector2(0.0, 1.0), u1: Vector2 = Vector2(1.0, 1.0), u2: Vector2 = Vector2(1.0, 0.0), u3: Vector2 = Vector2(0.0, 0.0), explicit_n: Vector3 = Vector3.ZERO) -> void:
	_push_geo_tri(b, v0, v1, v2, color, u0, u1, u2, explicit_n)
	_push_geo_tri(b, v0, v2, v3, color, u0, u2, u3, explicit_n)


static func _push_chamfered_rock_tier(
	b: Dictionary,
	center: Vector3,
	rx: float,
	rz: float,
	height: float,
	sides: int,
	yaw: float,
	taper: float,
	col_side: Color,
	col_top: Color
) -> void:
	var n_s: int = maxi(5, sides)
	var bot_pts: Array[Vector3] = []
	var mid_pts: Array[Vector3] = []
	var top_pts: Array[Vector3] = []
	for i: int in range(n_s):
		var ang: float = yaw + (float(i) / float(n_s)) * TAU
		var asym: float = 0.84 + 0.28 * sin(ang * 2.0 + yaw * 1.7)
		var ca: float = cos(ang) * asym
		var sa: float = sin(ang) * asym
		bot_pts.append(center + Vector3(ca * rx, 0.0, sa * rz))
		mid_pts.append(center + Vector3(ca * rx * 0.94, height * 0.72, sa * rz * 0.94))
		top_pts.append(center + Vector3(ca * rx * taper, height, sa * rz * taper))
	var cap_c: Vector3 = center + Vector3(0.0, height * 1.04, 0.0)
	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var shade: float = 0.84 + 0.16 * cos(float(i) * 1.2 + yaw)
		var c_low: Color = col_side * Color(shade * 0.88, shade * 0.88, shade * 0.88, 1.0)
		var c_bev: Color = col_side.lerp(col_top, 0.55) * Color(shade, shade, shade, 1.0)
		_push_geo_quad(b, bot_pts[i], bot_pts[ni], mid_pts[ni], mid_pts[i], c_low)
		_push_geo_quad(b, mid_pts[i], mid_pts[ni], top_pts[ni], top_pts[i], c_bev)
		_push_geo_tri(b, cap_c, top_pts[i], top_pts[ni], col_top)


static func _create_sculpted_boulder_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var side_c: Color = Color(0.84, 0.84, 0.82, 1.0)
	var top_c: Color = Color(0.98, 0.98, 0.96, 1.0)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.06, 0.0), 0.74, 0.62, 0.54, 7, 0.25, 0.68, side_c, top_c)
	_push_chamfered_rock_tier(b, Vector3(0.14, 0.36, -0.06), 0.44, 0.38, 0.34, 6, 0.90, 0.52, side_c * 0.96, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.46, -0.04, 0.26), 0.36, 0.32, 0.32, 6, 1.55, 0.58, side_c * 0.90, top_c * 0.96)
	return _finalize_geo_builder(b)


static func _create_sculpted_outcrop_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var side_c: Color = Color(0.82, 0.82, 0.80, 1.0)
	var top_c: Color = Color(0.96, 0.97, 0.94, 1.0)
	# Three stepped stratified geological ledges (zero boxy cubes)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.08, 0.0), 1.08, 0.74, 0.30, 8, 0.15, 0.86, side_c, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.18, 0.20, 0.06), 0.74, 0.52, 0.28, 7, 0.45, 0.82, side_c * 0.94, top_c)
	_push_chamfered_rock_tier(b, Vector3(-0.28, 0.44, 0.02), 0.42, 0.34, 0.22, 6, 0.80, 0.74, side_c * 0.90, top_c)
	return _finalize_geo_builder(b)


static func _push_angled_crystal_spire(
	b: Dictionary,
	base_pos: Vector3,
	axis_dir: Vector3,
	radius: float,
	length_m: float,
	col_base: Color,
	col_tip: Color
) -> void:
	var up_n: Vector3 = axis_dir.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.9 else Vector3.UP
	var right_n: Vector3 = ref.cross(up_n).normalized()
	var fwd_n: Vector3 = up_n.cross(right_n).normalized()
	var ring_bot: Array[Vector3] = []
	var ring_shoulder: Array[Vector3] = []
	for i: int in range(6):
		var ang: float = (float(i) / 6.0) * TAU
		var radial: Vector3 = right_n * cos(ang) + fwd_n * sin(ang)
		ring_bot.append(base_pos + radial * radius)
		ring_shoulder.append(base_pos + up_n * (length_m * 0.74) + radial * (radius * 0.86))
	var tip_pt: Vector3 = base_pos + up_n * length_m
	for i: int in range(6):
		var ni: int = (i + 1) % 6
		var shade: float = 0.88 + 0.12 * cos(float(i) * 1.05)
		var c_body: Color = col_base.lerp(col_tip, 0.45) * Color(shade, shade, shade, 1.0)
		_push_geo_quad(b, ring_bot[ni], ring_bot[i], ring_shoulder[i], ring_shoulder[ni], c_body)
		_push_geo_tri(b, ring_shoulder[ni], ring_shoulder[i], tip_pt, col_tip)


static func _create_sculpted_ore_vein_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var host: Color = Color(0.42, 0.44, 0.48, 1.0)
	var host_top: Color = Color(0.54, 0.56, 0.60, 1.0)
	var cry_base: Color = Color(0.84, 0.90, 0.96, 1.0)
	var cry_tip: Color = Color(1.0, 1.0, 1.0, 1.0)
	_push_chamfered_rock_tier(b, Vector3(0.0, -0.06, 0.0), 0.62, 0.54, 0.38, 7, 0.2, 0.76, host, host_top)
	_push_angled_crystal_spire(b, Vector3(0.05, 0.26, 0.02), Vector3(0.14, 1.0, 0.08), 0.16, 0.76, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(-0.20, 0.22, -0.08), Vector3(-0.34, 0.92, -0.18), 0.13, 0.56, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(0.22, 0.18, -0.16), Vector3(0.42, 0.84, -0.26), 0.11, 0.48, cry_base, cry_tip)
	_push_angled_crystal_spire(b, Vector3(-0.08, 0.18, 0.20), Vector3(-0.18, 0.88, 0.36), 0.10, 0.42, cry_base, cry_tip)
	return _finalize_geo_builder(b)


static func _push_botanical_sprig_card(
	b: Dictionary,
	anchor: Vector3,
	out_dir: Vector3,
	width_m: float,
	height_m: float,
	roll_rad: float,
	color: Color,
	dome_normal: Vector3
) -> void:
	var up_n: Vector3 = out_dir.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.92 else Vector3.UP
	var right_0: Vector3 = ref.cross(up_n).normalized()
	var fwd_0: Vector3 = up_n.cross(right_0).normalized()
	var cr: float = cos(roll_rad)
	var sr: float = sin(roll_rad)
	var right_n: Vector3 = (right_0 * cr + fwd_0 * sr).normalized()
	var hw: float = width_m * 0.5

	# UV.y = 1.0 pinned at card base (anchor); UV.y = 0.0 at outward swaying tip
	var v0: Vector3 = anchor - right_n * hw
	var v1: Vector3 = anchor + right_n * hw
	var v2: Vector3 = anchor + up_n * height_m + right_n * hw
	var v3: Vector3 = anchor + up_n * height_m - right_n * hw
	var n_out: Vector3 = dome_normal.normalized() if dome_normal.length_squared() > 1e-6 else up_n
	_push_geo_quad(b, v0, v1, v2, v3, color, Vector2(0.0, 1.0), Vector2(1.0, 1.0), Vector2(1.0, 0.0), Vector2(0.0, 0.0), n_out)


static func _create_botanical_grass_tuft_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	# 3 inner crossed botanical blade planes + 3 outer splayed wind-catching blade fans
	for i: int in range(3):
		var ang: float = (float(i) / 3.0) * PI + 0.18
		var lean: Vector3 = Vector3(cos(ang) * 0.16, 1.0, sin(ang) * 0.16).normalized()
		var dome_n: Vector3 = Vector3(cos(ang) * 0.35, 0.94, sin(ang) * 0.35).normalized()
		_push_botanical_sprig_card(b, Vector3(0.0, -0.02, 0.0), lean, 0.68, 0.56, ang, Color(0.98, 1.0, 0.96, 1.0), dome_n)

	for j: int in range(3):
		var ang2: float = (float(j) / 3.0) * TAU + 0.52
		var off: Vector3 = Vector3(cos(ang2) * 0.16, -0.02, sin(ang2) * 0.16)
		var out_lean: Vector3 = Vector3(cos(ang2) * 0.46, 0.88, sin(ang2) * 0.46).normalized()
		var dome_n2: Vector3 = Vector3(cos(ang2) * 0.52, 0.85, sin(ang2) * 0.52).normalized()
		_push_botanical_sprig_card(b, off, out_lean, 0.54, 0.44, ang2 + 1.57, Color(0.90, 0.96, 0.88, 1.0), dome_n2)

	return _finalize_geo_builder(b)


static func _create_botanical_shrub_mesh() -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var center: Vector3 = Vector3(0.0, 0.38, 0.0)
	# Layered 3D hemispherical dome of 14 outward-angled crossed leaf-sprig cards
	var rings: Array[Dictionary] = [
		{"count": 6, "y": 0.14, "r": 0.22, "elev": 0.38, "w": 0.64, "h": 0.66, "shade": 0.84},
		{"count": 5, "y": 0.34, "r": 0.18, "elev": 0.68, "w": 0.60, "h": 0.62, "shade": 0.95},
		{"count": 3, "y": 0.52, "r": 0.08, "elev": 0.92, "w": 0.54, "h": 0.54, "shade": 1.0},
	]
	for ri: int in range(rings.size()):
		var rdef: Dictionary = rings[ri]
		var cnt: int = int(rdef["count"])
		var sh: float = float(rdef["shade"])
		var col: Color = Color(sh, minf(sh * 1.02, 1.0), sh * 0.96, 1.0)
		for i: int in range(cnt):
			var ang: float = (float(i) / float(cnt)) * TAU + float(ri) * 0.65
			var anchor: Vector3 = Vector3(cos(ang) * float(rdef["r"]), float(rdef["y"]), sin(ang) * float(rdef["r"]))
			var out_d: Vector3 = Vector3(cos(ang) * (1.0 - float(rdef["elev"]) * 0.55), float(rdef["elev"]), sin(ang) * (1.0 - float(rdef["elev"]) * 0.55)).normalized()
			var dome_n: Vector3 = ((anchor + out_d * 0.45) - center + Vector3(0.0, 0.25, 0.0)).normalized()
			_push_botanical_sprig_card(b, anchor, out_d, float(rdef["w"]), float(rdef["h"]), ang * 0.7 + 0.4, col, dome_n)
	return _finalize_geo_builder(b)


static func _push_tapered_branch(
	b: Dictionary,
	p0: Vector3,
	p1: Vector3,
	r0: float,
	r1: float,
	sides: int,
	col0: Color,
	col1: Color
) -> void:
	var seg: Vector3 = p1 - p0
	if seg.length_squared() < 1e-6:
		return
	var up_n: Vector3 = seg.normalized()
	var ref: Vector3 = Vector3.RIGHT if absf(up_n.y) > 0.9 else Vector3.UP
	var right_n: Vector3 = ref.cross(up_n).normalized()
	var fwd_n: Vector3 = up_n.cross(right_n).normalized()
	var n_s: int = maxi(5, sides)
	var bot: Array[Vector3] = []
	var top: Array[Vector3] = []
	for i: int in range(n_s):
		var ang: float = (float(i) / float(n_s)) * TAU
		var rad: Vector3 = right_n * cos(ang) + fwd_n * sin(ang)
		bot.append(p0 + rad * r0)
		top.append(p1 + rad * r1)
	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var sh: float = 0.84 + 0.16 * cos(float(i) * 1.15)
		var c: Color = col0.lerp(col1, 0.5) * Color(sh, sh, sh, 1.0)
		_push_geo_quad(b, bot[ni], bot[i], top[i], top[ni], c)


static func _create_sculpted_tree_trunk_mesh(style: String) -> ArrayMesh:
	var b: Dictionary = _make_geo_builder()
	var bark_dark: Color = Color(0.28, 0.20, 0.14, 1.0)
	var bark_mid: Color = Color(0.38, 0.28, 0.20, 1.0)
	var bark_hi: Color = Color(0.46, 0.36, 0.26, 1.0)
	if style == "conifer":
		bark_dark = Color(0.24, 0.18, 0.14, 1.0)
		bark_mid = Color(0.34, 0.25, 0.19, 1.0)

	# Root buttress flare (4 splayed roots seating solidly into stepped terrain)
	for i: int in range(4):
		var ang: float = (float(i) / 4.0) * TAU + 0.35
		var root_foot: Vector3 = Vector3(cos(ang) * 0.58, -0.18, sin(ang) * 0.58)
		_push_tapered_branch(b, root_foot, Vector3(cos(ang) * 0.14, 0.72, sin(ang) * 0.14), 0.18, 0.12, 5, bark_dark, bark_mid)

	if style == "conifer":
		# Tall gently curving alpine conifer bole + radiating tiered bough struts
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.08, 2.2, -0.05), 0.30, 0.21, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.08, 2.15, -0.05), Vector3(-0.04, 4.6, 0.06), 0.21, 0.11, 6, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(-0.04, 4.55, 0.06), Vector3(0.0, 6.2, 0.0), 0.11, 0.04, 5, bark_mid, bark_hi)
		for tier: int in range(3):
			var ty: float = 2.0 + float(tier) * 1.25
			var reach: float = 1.45 - float(tier) * 0.32
			for bi: int in range(4):
				var bang: float = float(bi) * (TAU / 4.0) + float(tier) * 0.78
				_push_tapered_branch(b, Vector3(0.0, ty, 0.0), Vector3(cos(bang) * reach, ty - 0.18, sin(bang) * reach), 0.09, 0.035, 4, bark_mid, bark_hi)
	elif style == "coastal":
		# Wind-sculpted leaning coastal pine trunk + asymmetric spreading sea-breeze crown limbs
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.45, 1.85, -0.18), 0.32, 0.22, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.45, 1.80, -0.18), Vector3(0.95, 3.65, -0.25), 0.22, 0.13, 6, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.65, 2.60, -0.20), Vector3(-0.45, 3.45, 0.55), 0.15, 0.06, 5, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.85, 3.35, -0.24), Vector3(1.85, 4.05, -0.60), 0.13, 0.05, 5, bark_mid, bark_hi)
		_push_tapered_branch(b, Vector3(0.82, 3.40, -0.22), Vector3(0.60, 4.45, 0.75), 0.12, 0.05, 5, bark_mid, bark_hi)
	else:
		# Broadleaf oak / birch gnarled trunk splitting into 4 spreading boughs
		_push_tapered_branch(b, Vector3(0.0, -0.12, 0.0), Vector3(0.10, 1.55, -0.06), 0.36, 0.26, 7, bark_dark, bark_mid)
		_push_tapered_branch(b, Vector3(0.10, 1.50, -0.06), Vector3(-0.06, 2.95, 0.08), 0.26, 0.18, 7, bark_mid, bark_hi)
		var boughs: Array[Vector3] = [
			Vector3(1.38, 4.15, 0.42),
			Vector3(-1.28, 4.30, 0.56),
			Vector3(0.32, 4.50, -1.32),
			Vector3(-0.55, 4.65, -0.82),
		]
		for tip: Vector3 in boughs:
			_push_tapered_branch(b, Vector3(-0.04, 2.75, 0.06), tip, 0.15, 0.06, 5, bark_mid, bark_hi)

	return _finalize_geo_builder(b)


static func _create_botanical_tree_canopy_mesh(style: String) -> ArrayMesh:
	# Multi-lobe outward-tilted 3D crossed botanical leaf-sprig dome clusters (ZERO stacked cones!)
	var b: Dictionary = _make_geo_builder()
	var lobes: Array[Dictionary] = []
	if style == "conifer":
		lobes = [
			{"c": Vector3(0.0, 2.25, 0.0), "rx": 1.75, "ry": 0.65, "count": 10, "w": 1.35, "h": 1.25, "sh": 0.80},
			{"c": Vector3(0.06, 3.45, -0.04), "rx": 1.35, "ry": 0.62, "count": 9, "w": 1.22, "h": 1.15, "sh": 0.88},
			{"c": Vector3(-0.04, 4.65, 0.05), "rx": 0.92, "ry": 0.58, "count": 7, "w": 1.05, "h": 1.02, "sh": 0.95},
			{"c": Vector3(0.0, 5.75, 0.0), "rx": 0.45, "ry": 0.55, "count": 5, "w": 0.82, "h": 0.92, "sh": 1.00},
		]
	elif style == "coastal":
		lobes = [
			{"c": Vector3(1.55, 4.15, -0.52), "rx": 1.45, "ry": 0.72, "count": 10, "w": 1.32, "h": 1.22, "sh": 0.94},
			{"c": Vector3(-0.35, 3.60, 0.52), "rx": 1.22, "ry": 0.65, "count": 8, "w": 1.18, "h": 1.12, "sh": 0.86},
			{"c": Vector3(0.68, 4.55, 0.55), "rx": 1.28, "ry": 0.68, "count": 9, "w": 1.24, "h": 1.16, "sh": 0.98},
			{"c": Vector3(0.72, 5.15, -0.10), "rx": 0.95, "ry": 0.58, "count": 6, "w": 1.10, "h": 1.02, "sh": 1.00},
		]
	else:
		lobes = [
			{"c": Vector3(1.22, 4.10, 0.38), "rx": 1.35, "ry": 0.95, "count": 9, "w": 1.36, "h": 1.30, "sh": 0.88},
			{"c": Vector3(-1.15, 4.25, 0.48), "rx": 1.32, "ry": 0.92, "count": 9, "w": 1.34, "h": 1.28, "sh": 0.86},
			{"c": Vector3(0.28, 4.45, -1.18), "rx": 1.30, "ry": 0.92, "count": 8, "w": 1.30, "h": 1.24, "sh": 0.92},
			{"c": Vector3(-0.18, 5.15, -0.12), "rx": 1.48, "ry": 0.95, "count": 10, "w": 1.42, "h": 1.34, "sh": 1.00},
		]

	var crown_center: Vector3 = Vector3(0.0, 3.8, 0.0)
	for li: int in range(lobes.size()):
		var lobe: Dictionary = lobes[li]
		var lc: Vector3 = lobe["c"] as Vector3
		var rx: float = float(lobe["rx"])
		var ry: float = float(lobe["ry"])
		var cnt: int = int(lobe["count"])
		var cw: float = float(lobe["w"])
		var ch: float = float(lobe["h"])
		var sh: float = float(lobe["sh"])
		for i: int in range(cnt):
			var ang: float = (float(i) / float(cnt)) * TAU + float(li) * 0.73
			var pitch_t: float = 0.25 + 0.55 * fmod(float(i) * 0.618 + float(li) * 0.29, 1.0)
			var dir_rad: Vector3 = Vector3(cos(ang) * (1.0 - pitch_t * 0.45), pitch_t, sin(ang) * (1.0 - pitch_t * 0.45)).normalized()
			var anchor: Vector3 = lc + Vector3(cos(ang) * rx * 0.48, (pitch_t - 0.42) * ry * 0.65, sin(ang) * rx * 0.48)
			var dome_n: Vector3 = (anchor + dir_rad * 0.6 - crown_center + Vector3(0.0, 0.35, 0.0)).normalized()
			var c_shade: float = clampf(sh * (0.88 + 0.16 * pitch_t), 0.0, 1.0)
			var col: Color = Color(c_shade, minf(c_shade * 1.03, 1.0), c_shade * 0.95, 1.0)
			_push_botanical_sprig_card(b, anchor, dir_rad, cw, ch, ang + 0.55, col, dome_n)

	return _finalize_geo_builder(b)
