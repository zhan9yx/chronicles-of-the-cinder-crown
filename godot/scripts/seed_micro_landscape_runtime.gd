class_name SeedMicroLandscapeRuntime
extends Node3D

## Procedural Micro-Landscape & Causal Scenic Diorama Runtime (WP-V02-B).
##
## Bridges Rust GDExtension `SeedMicroLandscapeNode` (`seed_core::micro_landscape`)
## into live Godot 4.7 worlds:
## - Hydrates all 8 causal micro-landscape archetypes across the wilderness outside
##   Capital mask rects using real exported catalog `.glb` assets via `SeedAssetHydrator`.
## - Sculpts stratified `ArrayMesh` terrain stamps, hollowed sea arches, vaulted aqueduct
##   arches, hexagonal basalt columns, torii shrines, monolith rings, palisades, and dry
##   watertight plunge basins (zero flat `BoxMesh` cubes, zero static pre-filled water).
## - Renders Real-Catalog Biome Scatter (real `.glb` ruins/camp props + sculpted organic
##   multi-facet boulders, wildflowers, landmark trees, and hexagonal mineral veins).
## - Exposes interactive shrine/chest/ore/campfire/basin anchors and deterministic F5/F9
##   JSON state persistence (`serialize_state_json` / `restore_state_json`).

const DEFAULT_REGION_CENTER: Vector2 = Vector2(0.0, -640.0)
const DEFAULT_REGION_RADIUS_M: float = 1650.0
const DEFAULT_SCATTER_COUNT: int = 72
const HYDRATOR_SCRIPT: Script = preload("res://scripts/seed_asset_hydrator.gd")
const HABITAT_RENDERER_SCRIPT: Script = preload("res://scripts/seed_habitat_renderer.gd")
const ROUND5_HABITAT = preload("res://scripts/seed_round5_habitat.gd")
const LocalDetail = preload("res://scripts/seed_local_detail.gd")
const FloraPolicy = preload("res://scripts/seed_flora_policy.gd")
const WildernessPlan = preload("res://scripts/seed_wilderness_composition.gd")
const TERRAIN_PBR_SHADER_PATH: String = "res://shaders/seed_terrain_triplanar_pbr.gdshader"
const FLORA_SPRIG_WIND_SHADER_PATH: String = "res://shaders/seed_flora_sprig_wind.gdshader"
const DEFAULT_CATALOG_DIR: String = "res://assets/catalog"
const WORLD_ATLAS_PATH: String = "res://data/world_atlas_v1.json"

const REGIONAL_DIORAMA_SECTOR_M: float = 512.0
const REGIONAL_DIORAMA_LOAD_RADIUS_SECTORS: int = 1
const REGIONAL_DIORAMA_HYDRATE_RADIUS_M: float = 460.0
const REGIONAL_DIORAMA_EVICT_DIST_M: float = 1180.0
const DIORAMA_VISIBILITY_RANGE_M: float = 420.0
const DIORAMA_SHADOW_RANGE_M: float = 180.0

# Upgrade legacy v0.2 M1 indoor-furniture prop anchors on outdoor wilderness dioramas
# to authentic sculpted `biome_wonder` catalog GLBs whenever `res://assets/catalog` is present,
# while transparently falling back to the original M1 GLB in bare CI checkouts.
const BOOT_ARCHETYPE_CATALOG_UPGRADES: Dictionary = {
	"waterfall_plunge_gorge::plunge_basin_masonry": "c8_lnd_rotted_dam_waterwheel",
	"waterfall_plunge_gorge::catchment_trough": "c8_lnd_boulder_windbreak_hollow",
	"ancient_aqueduct_ruin_crossing::hero_ruin_pier": "c10_run_ancient_aqueduct_pier",
	"ancient_aqueduct_ruin_crossing::cistern_trough": "c10_dsv_oasis_terracotta_flume",
	"ancient_aqueduct_ruin_crossing::relic_prop": "c10_run_half_sunken_stone_gate",
	"wayside_shrine_grove::shrine_sanctuary": "c8_lnd_vine_hermit_grotto",
	"wayside_shrine_grove::offering_table": "c10_run_mossy_sacred_altar",
	"wayside_shrine_grove::purification_font": "c5_bio_roadside_moss_cairn_wayshrine",
	"crystal_basalt_outcrop::mineral_trough": "lf_det_volcanic_basalt_column_cluster",
	"crystal_basalt_outcrop::crystal_workbench": "c10_dsv_basalt_hex_column_cluster",
	"crystal_basalt_outcrop::mining_relic": "c10_run_abandoned_minecart_track",
	"coastal_sea_arch_cove::pier_shelter_ruin": "c10_cst_stranded_whalebone_dune",
	"coastal_sea_arch_cove::wharf_cargo_prop": "c10_cst_stepped_brine_saltpan",
	"coastal_sea_arch_cove::salvaged_nautical_prop": "c10_cst_driftwood_plank_jetty",
	"shepherd_terraced_hollow::windmill_focal": "c9_clu_century_fragrant_orchard",
	"shepherd_terraced_hollow::sheepfold_barn": "c5_bio_dry_stone_lichen_field_wall",
	"shepherd_terraced_hollow::livestock_trough": "c5_bio_harvest_golden_haystack_fork",
	"sunken_waystone_ring::monolith_ruin": "c10_run_broken_pillar_colonnade",
	"sunken_waystone_ring::buried_relic": "c10_run_fallen_sword_obelisk",
	"sunken_waystone_ring::astro_plinth": "c10_run_giant_sundial_monolith_arc",
	"bandit_watch_crag::palisade_lookout": "c9_clu_overturned_gilded_coach",
	"bandit_watch_crag::supply_crates": "c9_clu_snapped_banner_camp",
	"bandit_watch_crag::camp_trough": "c8_lnd_woodland_hunter_lean_to",
}

# Curated multi-biome world-integrated micro-diorama compositions backed by real
# sculpted `biome_wonder` catalog GLBs + conformal biome aprons + contextual flora/props.
const REGIONAL_SCENIC_DIORAMA_TEMPLATES: Dictionary = {
	"forest_sunken_stone_gate": {
		"id": "forest_sunken_stone_gate",
		"archetype": "wayside_shrine_grove",
		"display_name_zh": "林间半沉古石门",
		"biomes": ["whispering_forest", "wildflower_meadow"],
		"pad_radius_m": 4.8,
		"outer_radius_m": 11.2,
		"palette": "forest_moss_stone",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c10_run_half_sunken_stone_gate", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.12, "embed_m": 0.08},
		"companions": [
			{"id": "hermit_grotto", "asset_id": "c8_lnd_vine_hermit_grotto", "offset": Vector2(-6.6, -2.2), "yaw": 0.56, "scale": 0.96, "embed_m": 0.09, "half_w": 2.4},
			{"id": "antler_shrine", "asset_id": "c10_run_forester_antler_shrine", "offset": Vector2(4.4, 2.2), "yaw": -0.52, "scale": 1.18, "embed_m": 0.06, "half_w": 0.9},
			{"id": "bamboo_basin", "asset_id": "c10_run_spring_bamboo_water_basin", "offset": Vector2(-3.1, 3.8), "yaw": 0.45, "scale": 1.15, "embed_m": 0.06, "half_w": 0.9},
			{"id": "prayer_cairn", "asset_id": "c10_run_traveler_prayer_cairn", "offset": Vector2(5.0, -2.4), "yaw": -0.85, "scale": 1.15, "embed_m": 0.06, "half_w": 0.9},
			{"id": "moss_cairn", "asset_id": "c5_bio_roadside_moss_cairn_wayshrine", "offset": Vector2(6.6, -0.6), "yaw": -0.65, "scale": 0.95, "embed_m": 0.08, "half_w": 1.6},
			{"id": "fern_west", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(-3.4, 1.4), "yaw": 0.3, "scale": 0.95, "embed_m": 0.08, "half_w": 0.85},
			{"id": "fern_east", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(3.2, -2.0), "yaw": 2.1, "scale": 0.92, "embed_m": 0.08, "half_w": 0.85},
			{"id": "fern_plume_nw", "asset_id": "c10_bir_fiddlehead_plume_fern", "offset": Vector2(-4.4, -3.6), "yaw": 1.7, "scale": 1.08, "embed_m": 0.08, "half_w": 0.8},
			{"id": "fern_plume_ne", "asset_id": "c10_bir_fiddlehead_plume_fern", "offset": Vector2(3.8, -4.6), "yaw": -0.6, "scale": 1.04, "embed_m": 0.08, "half_w": 0.8},
			{"id": "fern_back_w", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(-6.4, -5.8), "yaw": 2.5, "scale": 1.12, "embed_m": 0.08, "half_w": 0.85},
			{"id": "bluebell_rim", "asset_id": "c10_bir_bluebell_meadow_tuft", "offset": Vector2(1.2, 4.2), "yaw": 1.2, "scale": 0.96, "embed_m": 0.06, "half_w": 0.85},
			{"id": "moss_boulder_w", "asset_id": "c10_bir_forest_floor_moss_boulder", "offset": Vector2(-5.4, 2.2), "yaw": 0.9, "scale": 1.05, "embed_m": 0.10, "half_w": 1.1},
			{"id": "moss_boulder_e", "asset_id": "c10_bir_forest_floor_moss_boulder", "offset": Vector2(6.8, 2.4), "yaw": -1.1, "scale": 0.98, "embed_m": 0.10, "half_w": 1.05},
			{"id": "fallen_birch_log", "asset_id": "c10_bir_mossy_fallen_birch_log", "offset": Vector2(-7.4, 1.8), "yaw": 0.62, "scale": 1.05, "embed_m": 0.09, "half_w": 1.1},
			{"id": "shrub_hazel_w", "asset_id": "c10_bir_hazelnut_broadleaf_shrub", "offset": Vector2(-7.8, -4.4), "yaw": 0.4, "scale": 1.05, "embed_m": 0.09, "half_w": 1.0},
			{"id": "shrub_honeysuckle_e", "asset_id": "c10_bir_woodshade_honeysuckle_bush", "offset": Vector2(8.0, -3.6), "yaw": -0.8, "scale": 1.06, "embed_m": 0.09, "half_w": 1.0},
			{"id": "fungi_stump_e", "asset_id": "c10_bir_fungi_rotting_wood_stump", "offset": Vector2(5.8, -5.2), "yaw": 1.2, "scale": 1.0, "embed_m": 0.09, "half_w": 0.9},
			# Temperate forest canopy crescent (7m-16m flanks & rear; keeps +Z hero sightline clear)
			{"id": "backdrop_beech", "asset_id": "c10_bir_mossy_old_beech_tree", "offset": Vector2(-8.2, -7.0), "yaw": 0.8, "scale": 1.42, "embed_m": 0.12, "half_w": 1.2},
			{"id": "backdrop_oak", "asset_id": "c10_bir_tiered_canopy_ancient_oak", "offset": Vector2(8.0, -6.6), "yaw": -0.7, "scale": 1.48, "embed_m": 0.12, "half_w": 1.25},
			{"id": "canopy_birch_nw", "asset_id": "c10_bir_buttress_giant_whitebirch", "offset": Vector2(-10.8, -2.4), "yaw": 1.1, "scale": 1.38, "embed_m": 0.12, "half_w": 1.25},
			{"id": "canopy_birch_ne", "asset_id": "c10_bir_twin_trunk_silverbirch", "offset": Vector2(10.6, -1.8), "yaw": -0.9, "scale": 1.34, "embed_m": 0.12, "half_w": 1.2},
			{"id": "canopy_elm_n", "asset_id": "c10_bir_vine_draped_ancient_elm", "offset": Vector2(-2.6, -10.4), "yaw": 0.4, "scale": 1.55, "embed_m": 0.12, "half_w": 1.3},
			{"id": "canopy_poplar_n", "asset_id": "c10_bir_towering_silver_poplar", "offset": Vector2(3.6, -11.2), "yaw": 2.2, "scale": 1.50, "embed_m": 0.12, "half_w": 1.25},
			{"id": "canopy_tulip_w", "asset_id": "c10_bir_verdant_tulip_poplar", "offset": Vector2(-9.6, 2.8), "yaw": 0.7, "scale": 1.28, "embed_m": 0.12, "half_w": 1.2},
			{"id": "canopy_oak_e", "asset_id": "c10_bir_tiered_canopy_ancient_oak", "offset": Vector2(11.4, 3.0), "yaw": -1.4, "scale": 1.32, "embed_m": 0.12, "half_w": 1.25},
			{"id": "canopy_sapling_back_w", "asset_id": "c10_bir_whitebirch_sapling_thicket", "offset": Vector2(-12.8, -8.8), "yaw": 1.9, "scale": 1.35, "embed_m": 0.12, "half_w": 1.2},
			{"id": "canopy_poplar_back_e", "asset_id": "c10_bir_towering_silver_poplar", "offset": Vector2(12.2, -9.2), "yaw": -0.5, "scale": 1.58, "embed_m": 0.12, "half_w": 1.25},
			{"id": "canopy_elm_deep_c", "asset_id": "c10_bir_vine_draped_ancient_elm", "offset": Vector2(0.8, -14.8), "yaw": 2.6, "scale": 1.62, "embed_m": 0.12, "half_w": 1.3},
		],
		"interactable": {"anchor_id": "sunken_gate_shrine", "kind": "shrine", "label_zh": "半沉古石门碑", "hint_zh": "[E] 查探藤蔓石门铭文", "offset": Vector2(0.4, 3.6)},
	},
	"roadside_overturned_gilded_coach": {
		"id": "roadside_overturned_gilded_coach",
		"archetype": "bandit_watch_crag",
		"display_name_zh": "路畔翻覆镀金马车",
		"biomes": ["wildflower_meadow", "highland_steppe", "whispering_forest"],
		"pad_radius_m": 4.8,
		"outer_radius_m": 10.4,
		"palette": "meadow_rutted_verge",
		"roadside_affinity": true,
		"coastal_only": false,
		"hero": {"asset_id": "c9_clu_overturned_gilded_coach", "fallback_id": "c6_homeland_human_postroad_stable", "scale": 1.18, "embed_m": 0.08},
		"companions": [
			{"id": "arrow_signpost", "asset_id": "c9_clu_arrow_riddled_signpost", "offset": Vector2(-4.4, 2.8), "yaw": 0.45, "scale": 1.12, "embed_m": 0.07, "half_w": 1.0},
			{"id": "locked_chest", "asset_id": "c9_clu_triple_locked_iron_chest", "offset": Vector2(2.8, 2.6), "yaw": -0.55, "scale": 1.28, "embed_m": 0.05, "half_w": 0.7},
			{"id": "verge_milestone", "asset_id": "c5_bio_rutted_cobble_verge_milestone", "offset": Vector2(5.6, -1.6), "yaw": -0.35, "scale": 0.96, "embed_m": 0.08, "half_w": 1.7},
			{"id": "ambush_camp", "asset_id": "c9_clu_snapped_banner_camp", "offset": Vector2(-6.8, -3.4), "yaw": 0.72, "scale": 0.92, "embed_m": 0.08, "half_w": 2.4},
			{"id": "timber_fence", "asset_id": "c5_bio_split_rail_pasture_timber_fence", "offset": Vector2(2.4, -5.8), "yaw": 0.18, "scale": 0.92, "embed_m": 0.08, "half_w": 2.2},
			{"id": "clover_front", "asset_id": "c10_bir_clover_wildflower_sward", "offset": Vector2(-1.6, 4.2), "yaw": 0.4, "scale": 1.0, "embed_m": 0.06, "half_w": 1.1},
			{"id": "clover_side", "asset_id": "c10_bir_clover_wildflower_sward", "offset": Vector2(4.2, 3.4), "yaw": 2.2, "scale": 0.95, "embed_m": 0.06, "half_w": 1.1},
			{"id": "briar_shrub", "asset_id": "c1_flora_dawn_briar_rose_bush", "offset": Vector2(-3.2, -4.8), "yaw": 1.1, "scale": 0.92, "embed_m": 0.08, "half_w": 1.2},
			{"id": "verge_oak", "asset_id": "c1_flora_summer_canopy_white_oak", "offset": Vector2(-8.8, -7.2), "yaw": -0.5, "scale": 0.94, "embed_m": 0.12, "half_w": 2.2},
		],
		"interactable": {"anchor_id": "coach_relic_chest", "kind": "chest", "label_zh": "翻覆马车散落行李箱", "hint_zh": "[E] 搜寻遇袭商队遗物", "offset": Vector2(1.4, 3.4)},
	},
	"canyon_abandoned_minecart_crossing": {
		"id": "canyon_abandoned_minecart_crossing",
		"archetype": "ancient_aqueduct_ruin_crossing",
		"display_name_zh": "赤岩废弃矿车断桥",
		"biomes": ["terracotta_canyon", "basalt_gorge", "highland_steppe"],
		"pad_radius_m": 5.0,
		"outer_radius_m": 10.8,
		"palette": "canyon_terracotta_gravel",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c10_run_abandoned_minecart_track", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.26, "embed_m": 0.08},
		"companions": [
			{"id": "terracotta_flume", "asset_id": "c10_dsv_oasis_terracotta_flume", "offset": Vector2(6.4, -1.6), "yaw": 0.24, "scale": 1.55, "embed_m": 0.08, "half_w": 2.0},
			{"id": "severed_satchel", "asset_id": "c9_clu_severed_bridge_satchel", "offset": Vector2(-6.2, -2.4), "yaw": 0.62, "scale": 0.94, "embed_m": 0.09, "half_w": 2.2},
			{"id": "trail_cairn", "asset_id": "c10_run_traveler_prayer_cairn", "offset": Vector2(-3.8, 3.2), "yaw": 0.42, "scale": 1.20, "embed_m": 0.07, "half_w": 0.9},
			{"id": "miner_chest", "asset_id": "c9_clu_triple_locked_iron_chest", "offset": Vector2(3.2, 2.8), "yaw": -0.78, "scale": 1.25, "embed_m": 0.06, "half_w": 0.7},
			{"id": "red_boulders", "asset_id": "c10_alp_red_moss_boulder_pile", "offset": Vector2(6.0, 3.8), "yaw": 1.4, "scale": 0.92, "embed_m": 0.10, "half_w": 1.8},
			{"id": "shale_north", "asset_id": "c10_alp_wind_eroded_shale_outcrop", "offset": Vector2(0.8, -5.8), "yaw": -1.3, "scale": 0.92, "embed_m": 0.10, "half_w": 1.9},
			{"id": "canyon_hollow", "asset_id": "c8_lnd_boulder_windbreak_hollow", "offset": Vector2(-6.8, 2.6), "yaw": 0.45, "scale": 0.86, "embed_m": 0.10, "half_w": 2.0},
			{"id": "cliff_pine", "asset_id": "c10_alp_cliff_welcome_pine", "offset": Vector2(-8.4, -6.4), "yaw": 0.55, "scale": 1.02, "embed_m": 0.12, "half_w": 2.0},
		],
		"interactable": {"anchor_id": "minecart_ore_seam", "kind": "ore_vein", "label_zh": "矿道露头赤铜矿脉", "hint_zh": "[E] 检视废弃矿车并开采矿石", "offset": Vector2(-1.6, 3.2)},
	},
	"coastal_whalebone_saltpan_cove": {
		"id": "coastal_whalebone_saltpan_cove",
		"archetype": "coastal_sea_arch_cove",
		"display_name_zh": "海岸搁浅鲸骨盐池",
		"biomes": ["coastal_bay", "marsh_fen", "wildflower_meadow"],
		"pad_radius_m": 5.4,
		"outer_radius_m": 11.4,
		"palette": "coastal_dune_sand",
		"roadside_affinity": false,
		"coastal_only": true,
		"hero": {"asset_id": "c10_cst_stranded_whalebone_dune", "fallback_id": "c9_blp_fountain_atrium_courtyard", "scale": 1.08, "embed_m": 0.09},
		"companions": [
			{"id": "brine_saltpan", "asset_id": "c10_cst_stepped_brine_saltpan", "offset": Vector2(8.0, 1.4), "yaw": -0.42, "scale": 0.94, "embed_m": 0.08, "half_w": 2.8},
			{"id": "driftwood_jetty", "asset_id": "c10_cst_driftwood_plank_jetty", "offset": Vector2(-7.0, 2.2), "yaw": 0.45, "scale": 0.92, "embed_m": 0.09, "half_w": 2.2},
			{"id": "salt_barrow", "asset_id": "c10_cst_burlap_salt_barrow", "offset": Vector2(3.8, 3.6), "yaw": -0.75, "scale": 1.12, "embed_m": 0.06, "half_w": 0.9},
			{"id": "saltrake_rack", "asset_id": "c10_cst_wooden_saltrake_rack", "offset": Vector2(5.4, -3.4), "yaw": 0.35, "scale": 1.15, "embed_m": 0.06, "half_w": 0.8},
			{"id": "conch_bank", "asset_id": "c10_cst_whitesand_conch_bank", "offset": Vector2(-3.4, 4.4), "yaw": 0.3, "scale": 0.92, "embed_m": 0.09, "half_w": 1.5},
			{"id": "coastal_palm_w", "asset_id": "c10_cst_windbent_coastal_palm", "offset": Vector2(-8.2, -4.6), "yaw": 0.8, "scale": 1.02, "embed_m": 0.12, "half_w": 1.5},
			{"id": "coastal_palm_e", "asset_id": "c10_cst_windbent_coastal_palm", "offset": Vector2(9.4, -4.4), "yaw": -1.2, "scale": 0.96, "embed_m": 0.12, "half_w": 1.5},
			{"id": "seareed_w", "asset_id": "c10_cst_swaying_seareed_clump", "offset": Vector2(-5.4, 5.2), "yaw": 0.4, "scale": 1.05, "embed_m": 0.08, "half_w": 0.9},
			{"id": "marram_e", "asset_id": "c10_cst_dune_marram_tuft", "offset": Vector2(2.6, 5.0), "yaw": 1.6, "scale": 1.12, "embed_m": 0.07, "half_w": 0.8},
		],
		"interactable": {"anchor_id": "whalebone_tide_chest", "kind": "chest", "label_zh": "鲸骨沙丘潮汐秘箱", "hint_zh": "[E] 搜寻巨鲸遗骨旁的漂流秘箱", "offset": Vector2(-1.4, 3.8)},
	},
	"forest_camphor_orchard_sanctuary": {
		"id": "forest_camphor_orchard_sanctuary",
		"archetype": "shepherd_terraced_hollow",
		"display_name_zh": "古樟百年香果林苑",
		"biomes": ["whispering_forest", "wildflower_meadow", "highland_steppe"],
		"pad_radius_m": 6.0,
		"outer_radius_m": 11.4,
		"palette": "forest_moss_stone",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c8_lnd_lightning_hollow_camphor", "fallback_id": "c9_blp_windmill_granary_estate", "scale": 1.02, "embed_m": 0.08},
		"companions": [
			{"id": "fragrant_orchard", "asset_id": "c9_clu_century_fragrant_orchard", "offset": Vector2(6.0, 2.2), "yaw": -0.4, "scale": 0.98, "embed_m": 0.06, "half_w": 2.5},
			{"id": "sacred_altar", "asset_id": "c10_run_mossy_sacred_altar", "offset": Vector2(-4.8, 3.2), "yaw": 0.65, "scale": 0.96, "embed_m": 0.06, "half_w": 2.1},
			{"id": "lantern_pair", "asset_id": "c9_clu_snuffed_stone_lanterns", "offset": Vector2(1.8, 5.0), "yaw": 0.2, "scale": 0.90, "embed_m": 0.05, "half_w": 1.8},
			{"id": "orchard_fern_w", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(-3.6, -2.4), "yaw": 0.5, "scale": 0.96, "embed_m": 0.08, "half_w": 1.1},
			{"id": "orchard_clover", "asset_id": "c10_bir_clover_wildflower_sward", "offset": Vector2(2.6, -3.8), "yaw": 1.6, "scale": 1.0, "embed_m": 0.06, "half_w": 1.2},
			{"id": "orchard_bluebell", "asset_id": "c10_bir_bluebell_meadow_tuft", "offset": Vector2(-1.4, 4.6), "yaw": 2.4, "scale": 0.96, "embed_m": 0.06, "half_w": 1.1},
		],
		"interactable": {"anchor_id": "camphor_grove_shrine", "kind": "shrine", "label_zh": "雷空古樟林龛", "hint_zh": "[E] 触碰古樟树洞聆听风吟", "offset": Vector2(0.0, 4.0)},
	},
	"alpine_lightning_pine_sanctuary": {
		"id": "alpine_lightning_pine_sanctuary",
		"archetype": "crystal_basalt_outcrop",
		"display_name_zh": "雪脊雷击古松冰柱",
		"biomes": ["alpine_snowpeak"],
		"pad_radius_m": 5.4,
		"outer_radius_m": 10.6,
		"palette": "alpine_frost_slate",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c10_alp_ridge_lightning_pine", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.14, "embed_m": 0.08},
		"companions": [
			{"id": "icicle_pillar", "asset_id": "c10_alp_icicle_draped_pillar", "offset": Vector2(-4.8, -2.4), "yaw": 0.45, "scale": 1.0, "embed_m": 0.08, "half_w": 1.8},
			{"id": "icicle_fir", "asset_id": "c10_alp_icicle_snag_old_fir", "offset": Vector2(5.0, -2.2), "yaw": -0.75, "scale": 1.05, "embed_m": 0.10, "half_w": 1.6},
			{"id": "alpine_boulders_w", "asset_id": "c10_alp_red_moss_boulder_pile", "offset": Vector2(-3.8, 3.6), "yaw": 0.9, "scale": 0.96, "embed_m": 0.10, "half_w": 1.8},
			{"id": "alpine_boulders_e", "asset_id": "c10_alp_wind_eroded_shale_outcrop", "offset": Vector2(3.8, 3.6), "yaw": -1.1, "scale": 0.92, "embed_m": 0.10, "half_w": 1.8},
			{"id": "tower_fir_w", "asset_id": "c10_alp_heavy_snow_tower_fir", "offset": Vector2(-7.8, -6.2), "yaw": 0.3, "scale": 1.0, "embed_m": 0.12, "half_w": 2.0},
			{"id": "tower_fir_e", "asset_id": "c10_alp_heavy_snow_tower_fir", "offset": Vector2(7.6, -5.8), "yaw": 2.0, "scale": 0.96, "embed_m": 0.12, "half_w": 2.0},
		],
		"interactable": {"anchor_id": "alpine_ridge_shrine", "kind": "shrine", "label_zh": "雪脊古松祈风石", "hint_zh": "[E] 检视雷击古松刻痕", "offset": Vector2(0.0, 3.0)},
	},
	"volcanic_basalt_pillar_spire": {
		"id": "volcanic_basalt_pillar_spire",
		"archetype": "crystal_basalt_outcrop",
		"display_name_zh": "玄武石柱晶簇高台",
		"biomes": ["basalt_gorge", "terracotta_canyon"],
		"pad_radius_m": 5.6,
		"outer_radius_m": 11.0,
		"palette": "volcanic_basalt_ash",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "lf_det_volcanic_basalt_column_cluster", "fallback_id": "c4_ca_furn_basalt_quenching_oil_trough", "scale": 1.18, "embed_m": 0.08},
		"companions": [
			{"id": "hex_columns", "asset_id": "c10_dsv_basalt_hex_column_cluster", "offset": Vector2(5.2, -2.0), "yaw": 0.6, "scale": 1.15, "embed_m": 0.08, "half_w": 1.8},
			{"id": "colonnade_ruin", "asset_id": "c10_run_broken_pillar_colonnade", "offset": Vector2(-5.4, -2.6), "yaw": -0.5, "scale": 0.92, "embed_m": 0.08, "half_w": 2.4},
			{"id": "shale_flank", "asset_id": "c10_alp_wind_eroded_shale_outcrop", "offset": Vector2(4.4, 3.8), "yaw": 1.2, "scale": 0.94, "embed_m": 0.10, "half_w": 2.0},
			{"id": "boulder_flank", "asset_id": "c10_alp_red_moss_boulder_pile", "offset": Vector2(-4.2, 3.6), "yaw": -0.8, "scale": 0.94, "embed_m": 0.10, "half_w": 1.8},
		],
		"interactable": {"anchor_id": "basalt_ore_spire", "kind": "ore_vein", "label_zh": "玄武晶簇露头", "hint_zh": "[E] 采集熔岩玄武晶矿", "offset": Vector2(0.0, 3.4)},
	},
	"marsh_moss_colossus_dam": {
		"id": "marsh_moss_colossus_dam",
		"archetype": "waterfall_plunge_gorge",
		"display_name_zh": "雾泽苔像旧水车堰",
		"biomes": ["marsh_fen", "whispering_forest"],
		"pad_radius_m": 5.6,
		"outer_radius_m": 10.8,
		"palette": "marsh_peat_moss",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c8_lnd_moss_stone_colossus", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.15, "embed_m": 0.06},
		"companions": [
			{"id": "rotted_waterwheel", "asset_id": "c8_lnd_rotted_dam_waterwheel", "offset": Vector2(5.6, 1.8), "yaw": -0.4, "scale": 1.0, "embed_m": 0.08, "half_w": 2.4},
			{"id": "mangrove_grove", "asset_id": "c10_cst_mangrove_stilted_grove", "offset": Vector2(-5.8, -3.4), "yaw": 0.7, "scale": 0.96, "embed_m": 0.10, "half_w": 2.4},
			{"id": "marsh_wayshrine", "asset_id": "c5_bio_roadside_moss_cairn_wayshrine", "offset": Vector2(-3.4, 4.0), "yaw": 0.3, "scale": 1.0, "embed_m": 0.06, "half_w": 1.4},
			{"id": "marsh_reeds_w", "asset_id": "c5_flr_streamside_cattail_reed_bed", "offset": Vector2(-2.2, 4.4), "yaw": 0.5, "scale": 0.96, "embed_m": 0.08, "half_w": 1.2},
			{"id": "marsh_reeds_e", "asset_id": "c5_flr_streamside_cattail_reed_bed", "offset": Vector2(3.2, 4.2), "yaw": 2.1, "scale": 0.94, "embed_m": 0.08, "half_w": 1.2},
			{"id": "marsh_ferns", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(2.6, -3.4), "yaw": 1.4, "scale": 0.95, "embed_m": 0.08, "half_w": 1.1},
		],
		"interactable": {"anchor_id": "marsh_colossus_shrine", "kind": "shrine", "label_zh": "青苔古像遗碑", "hint_zh": "[E] 拭去石像苔藓祈愿", "offset": Vector2(0.0, 3.2)},
	},
	"steppe_fallen_sword_monolith": {
		"id": "steppe_fallen_sword_monolith",
		"archetype": "sunken_waystone_ring",
		"display_name_zh": "苍风断剑古碑环",
		"biomes": ["highland_steppe", "wildflower_meadow"],
		"pad_radius_m": 5.8,
		"outer_radius_m": 11.2,
		"palette": "steppe_ochre_slate",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c10_run_fallen_sword_obelisk", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.06, "embed_m": 0.06},
		"companions": [
			{"id": "broken_colonnade", "asset_id": "c10_run_broken_pillar_colonnade", "offset": Vector2(-5.8, -2.8), "yaw": 0.55, "scale": 0.94, "embed_m": 0.06, "half_w": 2.6},
			{"id": "sundial_arc", "asset_id": "c10_run_giant_sundial_monolith_arc", "offset": Vector2(5.6, -2.2), "yaw": -0.65, "scale": 0.92, "embed_m": 0.06, "half_w": 2.4},
			{"id": "steppe_hollow", "asset_id": "c8_lnd_boulder_windbreak_hollow", "offset": Vector2(-4.2, 4.2), "yaw": 0.8, "scale": 0.90, "embed_m": 0.10, "half_w": 2.1},
			{"id": "steppe_boulders", "asset_id": "c10_alp_red_moss_boulder_pile", "offset": Vector2(4.4, 4.0), "yaw": -1.1, "scale": 0.92, "embed_m": 0.10, "half_w": 1.9},
			{"id": "steppe_clover", "asset_id": "c10_bir_clover_wildflower_sward", "offset": Vector2(0.5, 4.6), "yaw": 0.6, "scale": 0.98, "embed_m": 0.06, "half_w": 1.2},
		],
		"interactable": {"anchor_id": "sword_obelisk_shrine", "kind": "shrine", "label_zh": "断剑巨碑铭刻", "hint_zh": "[E] 触碰古剑碑文共鸣", "offset": Vector2(0.0, 3.6)},
	},
	"forest_hermit_grotto_glade": {
		"id": "forest_hermit_grotto_glade",
		"archetype": "wayside_shrine_grove",
		"display_name_zh": "幽林藤蔓隐士窟",
		"biomes": ["whispering_forest"],
		"pad_radius_m": 5.4,
		"outer_radius_m": 10.6,
		"palette": "forest_moss_stone",
		"roadside_affinity": false,
		"coastal_only": false,
		"hero": {"asset_id": "c8_lnd_vine_hermit_grotto", "fallback_id": "c10_run_vine_broken_belfry", "scale": 1.14, "embed_m": 0.06},
		"companions": [
			{"id": "hunter_lean_to", "asset_id": "c8_lnd_woodland_hunter_lean_to", "offset": Vector2(5.4, 1.8), "yaw": -0.7, "scale": 0.96, "embed_m": 0.06, "half_w": 2.2},
			{"id": "sacred_altar", "asset_id": "c10_run_mossy_sacred_altar", "offset": Vector2(-4.4, 3.2), "yaw": 0.55, "scale": 0.92, "embed_m": 0.06, "half_w": 2.0},
			{"id": "lanterns", "asset_id": "c9_clu_snuffed_stone_lanterns", "offset": Vector2(2.0, 4.4), "yaw": -0.25, "scale": 0.90, "embed_m": 0.05, "half_w": 1.8},
			{"id": "grotto_fern_w", "asset_id": "c10_bir_broadleaf_wood_fern_clump", "offset": Vector2(-3.0, -2.6), "yaw": 0.9, "scale": 0.96, "embed_m": 0.08, "half_w": 1.1},
			{"id": "grotto_bluebell", "asset_id": "c10_bir_bluebell_meadow_tuft", "offset": Vector2(-1.2, 4.5), "yaw": 1.7, "scale": 0.96, "embed_m": 0.06, "half_w": 1.1},
			{"id": "grotto_oak", "asset_id": "c10_bir_tiered_canopy_ancient_oak", "offset": Vector2(-7.8, -5.8), "yaw": 0.4, "scale": 0.98, "embed_m": 0.12, "half_w": 2.5},
		],
		"interactable": {"anchor_id": "grotto_hermit_campfire", "kind": "campfire", "label_zh": "隐士窟石垒营火", "hint_zh": "[E] 点燃隐士营火歇息", "offset": Vector2(1.4, 3.2)},
	},
}

const BIOME_DIORAMA_POOLS: Dictionary = {
	"whispering_forest": ["forest_sunken_stone_gate", "forest_camphor_orchard_sanctuary", "forest_hermit_grotto_glade"],
	"wildflower_meadow": ["roadside_overturned_gilded_coach", "forest_camphor_orchard_sanctuary", "steppe_fallen_sword_monolith"],
	"terracotta_canyon": ["canyon_abandoned_minecart_crossing", "volcanic_basalt_pillar_spire"],
	"basalt_gorge": ["volcanic_basalt_pillar_spire", "canyon_abandoned_minecart_crossing"],
	"coastal_bay": ["coastal_whalebone_saltpan_cove"],
	"marsh_fen": ["marsh_moss_colossus_dam", "coastal_whalebone_saltpan_cove"],
	"highland_steppe": ["steppe_fallen_sword_monolith", "roadside_overturned_gilded_coach", "canyon_abandoned_minecart_crossing"],
	"alpine_snowpeak": ["alpine_lightning_pine_sanctuary"],
}

const SCATTER_BATCH_SIZE_M: float = 32.0
const SCATTER_LOD0_RANGE_M: float = 35.0
const SCATTER_LOD1_RANGE_M: float = 85.0
const SCATTER_LOD_MARGIN_M: float = 3.0
const SCATTER_BATCH_RANGE_M: float = 220.0
const SCATTER_PROP_RANGE_M: float = 210.0
const SCATTER_RANGE_MARGIN_M: float = 18.0
const SCATTER_RANGE_SCALE: Dictionary = {"Low": 0.58, "Medium": 0.80, "High": 1.0, "Ultra": 1.35}
const SCATTER_BATCH_KINDS: Array[String] = ["boulder_cluster", "wildflower_patch", "landmark_tree", "mineral_vein"]

const CATALOG_SCATTER_POOLS: Dictionary = {
	"landmark_tree": [
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_tiered_canopy_ancient_oak",
		"c10_bir_buttress_giant_whitebirch",
		"c10_bir_mossy_old_beech_tree",
		"c10_alp_cliff_welcome_pine",
		"c1_flora_winter_snowladen_larch",
		"c5_flr_winter_rime_snow_spruce",
		"c10_alp_heavy_snow_tower_fir",
		"c10_alp_snowcap_ironthorn_cypress",
		"c10_bir_waterside_weeping_willow",
	],
	"landmark_tree_coastal": [
		"c10_cst_windbent_coastal_palm",
		"c10_alp_cliff_welcome_pine",
		"eco_can_coastal_sea_buckthorn_windbent",
		"eco_can_scots_pine_windswept_crown",
	],
	"sacred_tree": [
		"c10_bir_tiered_canopy_ancient_oak",
		"c1_flora_summer_canopy_white_oak",
		"c10_bir_buttress_giant_whitebirch",
	],
	"sacred_tree_shrine": [
		"c5_flr_spring_blossom_cherry_tree",
		"c5_flr_golden_ginkgo_fan_canopy",
		"c10_bir_tiered_canopy_ancient_oak",
	],
	"boulder_cluster": [
		"c10_alp_red_moss_boulder_pile",
		"c8_lnd_boulder_windbreak_hollow",
		"c10_alp_wind_eroded_shale_outcrop",
		"mc_wild_granite_boulder_cluster_mossy",
	],
	"wildflower_patch": [
		"c10_bir_clover_wildflower_sward",
		"c10_bir_bluebell_meadow_tuft",
		"c1_flora_dawn_briar_rose_bush",
		"c10_bir_hydrangea_bloom_shrub",
		"c10_bir_broadleaf_wood_fern_clump",
		"c5_flr_streamside_cattail_reed_bed",
	],
	"mineral_vein": [
		"lf_det_volcanic_basalt_column_cluster",
		"c10_alp_wind_eroded_shale_outcrop",
	],
	"ruin_aqueduct": [
		"c10_run_ancient_aqueduct_pier",
		"c8_lnd_broken_bridge_ford",
	],
	"ruin_shrine": [
		"c5_bio_roadside_moss_cairn_wayshrine",
		"c10_run_mossy_sacred_altar",
	],
	"ruin_sea_arch": [
		"c1_biome_greyharbor_tidal_coral_arch",
		"c8_lnd_windcarved_natural_arch",
	],
	"ruin_colonnade": [
		"c10_run_broken_pillar_colonnade",
		"c10_run_mossy_sacred_altar",
	],
	"ruin_field_wall": [
		"c5_bio_dry_stone_lichen_field_wall",
	],
	"ruin_waterfall_pool": [
		"c8_lnd_twin_falls_echo_pool",
	],
}

var _world_seed: int = 20261221
var _region_center: Vector2 = DEFAULT_REGION_CENTER
var _region_radius_m: float = DEFAULT_REGION_RADIUS_M
var _capital_rects: Array = []
var _rust_node: Node = null
var _rust_active: bool = false

var _dioramas_root: Node3D = null
var _scatter_root: Node3D = null
var _verge_root: Node3D = null
var _verge_cluster_count: int = 0
var _dioramas: Array[Dictionary] = []
var _diorama_nodes: Dictionary = {}
var _fluid_sources: Array[Dictionary] = []
var _interactables: Array[Dictionary] = []
var _interactable_by_key: Dictionary = {}
var _ecology_spawn_zones: Array[Dictionary] = []
var _scatter_items: Array[Dictionary] = []
var _scatter_batches: Array[Dictionary] = []
var _scatter_props: Array[Dictionary] = []
var _scatter_view_position: Vector3 = Vector3.INF
var _scatter_range_scale: float = 1.0

var _hydration_counts: Dictionary = {
	"catalog": 0,
	"m1_samples": 0,
	"spike": 0,
	"fallback": 0,
}
var _sculpted_mesh_count: int = 0
var _diorama_glb_prop_count: int = 0
var _scatter_glb_count: int = 0
var _scatter_multimesh_count: int = 0

var _shared_terrain_mat: Material = null
var _shared_rock_mat: Material = null
var _shared_timber_mat: Material = null
var _shared_bark_mat: Material = null
var _shared_foliage_mat: Material = null
var _shared_grass_mat: Material = null
var _shared_crystal_mat: Material = null
var _shared_ember_mat: Material = null
static var _micro_vtx_shader_cull: Shader = null
static var _micro_vtx_shader_nocull: Shader = null


static func clear_static_cache() -> void:
	_micro_vtx_shader_cull = null
	_micro_vtx_shader_nocull = null
var _grass_blade_tex: ImageTexture = null
var _scatter_meshes: Dictionary = {}
var _scatter_materials: Dictionary = {}
var _scatter_catalog_lods: Dictionary = {}
var _catalog_dir: String = DEFAULT_CATALOG_DIR
var _catalog_loaded_ids: Dictionary = {}
var _catalog_uses_direct_mesh: Dictionary = {}
var _foliage_sim_time_s: float = 0.0

# v0.5.0 / v0.6.0 Multi-Tier Habitat Renderer Delegation State (WP-050-P / WP-060-F)
var _habitat_renderer: Node3D = null
var _local_detail: LocalDetail
var _habitat_v5_configured: bool = false
var _habitat_v5_plan_digest: String = ""
var _habitat_v5_seed: int = 0
var _habitat_camera_fov_deg: float = 72.0
var _habitat_viewport_h: float = 1080.0
var _has_explicit_habitat_projection: bool = false

# Live V5/V6/R6 World Grounding & Multi-Biome Micro-Diorama Streaming State (ORCH-ETA-5)
var _support_query_fn: Callable = Callable()
var _world_support_fn: Callable = Callable()
var _world_gen_node: Node = null
var _live_hydrator: RefCounted = null
var _live_enable_collision: bool = true
var _live_grounding_applied: bool = false
var _world_atlas_cache: Dictionary = {}
var _atlas_exclusion_sites: Array[Dictionary] = []
var _atlas_exclusion_roads: Array[Dictionary] = []
var _atlas_exclusion_rivers: Array[Dictionary] = []
var _atlas_exclusion_lairs: Array[Dictionary] = []
var _exclusions_built_seed: int = -1
var _regional_dioramas_by_sector: Dictionary = {}
var _regional_diorama_nodes_by_sector: Dictionary = {}
var _regional_last_focus_sector: Vector2i = Vector2i(2147483647, 2147483647)
var _regional_diorama_count: int = 0
var _catalog_exists_cache: Dictionary = {}
var _budget_shadow_cutoff_m: float = DIORAMA_SHADOW_RANGE_M
var _budget_vis_end_m: float = DIORAMA_VISIBILITY_RANGE_M


func _process(delta: float) -> void:
	var has_dioramas: bool = _dioramas_root != null and is_instance_valid(_dioramas_root)
	var has_habitat: bool = _habitat_renderer != null and is_instance_valid(_habitat_renderer)
	if not has_dioramas and not has_habitat:
		return
	if not _habitat_v5_configured and not _scatter_items.is_empty():
		var camera: Camera3D = get_viewport().get_camera_3d()
		if camera != null:
			_update_scatter_view(camera.global_position)
	_foliage_sim_time_s += maxf(delta, 0.0)
	if _shared_foliage_mat is ShaderMaterial:
		(_shared_foliage_mat as ShaderMaterial).set_shader_parameter("sim_time", _foliage_sim_time_s)
	if _shared_grass_mat is ShaderMaterial:
		(_shared_grass_mat as ShaderMaterial).set_shader_parameter("sim_time", _foliage_sim_time_s)
	if has_habitat and _habitat_renderer.has_method("set_wind_time"):
		_habitat_renderer.call("set_wind_time", _foliage_sim_time_s)


func _exit_tree() -> void:
	clear_world()


# ==============================================================================
# Public API
# ==============================================================================

func attach_to_world(
	world_root: Node3D,
	world_seed: int,
	hydrator: RefCounted,
	capital_rects: Array,
	opts: Dictionary = {}
) -> Dictionary:
	clear_world()

	if world_root != null and is_instance_valid(world_root):
		if get_parent() != world_root:
			if get_parent() != null:
				get_parent().remove_child(self)
			world_root.add_child(self)

	_world_seed = world_seed
	_region_center = Vector2(
		float(opts.get("center_x", DEFAULT_REGION_CENTER.x)),
		float(opts.get("center_z", DEFAULT_REGION_CENTER.y))
	)
	_region_radius_m = clampf(float(opts.get("radius_m", DEFAULT_REGION_RADIUS_M)), 64.0, 6000.0)
	_capital_rects = _normalize_capital_rects(capital_rects)

	var enable_collision: bool = bool(opts.get("enable_collision", true))
	var enable_scatter: bool = bool(opts.get("enable_scatter", true))
	var scatter_count: int = clampi(int(opts.get("scatter_count", DEFAULT_SCATTER_COUNT)), 8, 512)
	var effective_hydrator: RefCounted = hydrator if hydrator != null else (HYDRATOR_SCRIPT.new() as RefCounted)
	_live_hydrator = effective_hydrator
	_live_enable_collision = enable_collision

	var opt_wg: Variant = opts.get("world_gen_node", null)
	if opt_wg is Node and is_instance_valid(opt_wg):
		_world_gen_node = opt_wg as Node
	var opt_sup: Variant = opts.get("support_fn", Callable())
	if opt_sup is Callable and (opt_sup as Callable).is_valid():
		_bind_live_support_callable(opt_sup as Callable)

	_ensure_rust_node()
	_ensure_shared_resources()
	_create_scene_roots()

	if not _rust_active or _rust_node == null:
		return {
			"ok": false,
			"error": "seed_micro_landscape_node_unavailable",
			"rust_active": false,
			"diorama_count": 0,
		}

	var raw_dioramas_v: Variant = _rust_node.call(
		"generate_region",
		_world_seed,
		_region_center.x,
		_region_center.y,
		_region_radius_m,
		_capital_rects
	)
	var raw_dioramas: Array = raw_dioramas_v as Array if (raw_dioramas_v is Array) else []

	var raw_scatter: Array = []
	if enable_scatter:
		var raw_scatter_v: Variant = _rust_node.call(
			"generate_biome_scatter",
			_world_seed,
			_region_center.x,
			_region_center.y,
			_region_radius_m,
			_capital_rects,
			scatter_count
		)
		raw_scatter = raw_scatter_v as Array if (raw_scatter_v is Array) else []

	_hydrate_all_dioramas(raw_dioramas, effective_hydrator, enable_collision)
	if _has_live_ground_query():
		_apply_live_grounding_to_boot_dioramas()
	if enable_scatter:
		_hydrate_biome_scatter(raw_scatter, effective_hydrator, enable_collision)
		if is_inside_tree():
			var camera: Camera3D = get_viewport().get_camera_3d()
			if camera != null:
				_update_scatter_view(camera.global_position)

	var stats: Dictionary = get_stats()
	stats["ok"] = true
	return stats


func sample_terrain_delta(x: float, z: float) -> Dictionary:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		var res: Variant = _rust_node.call("sample_terrain_delta", x, z)
		if res is Dictionary:
			return res as Dictionary
	return {
		"ok": false,
		"has_stamp": false,
		"delta_y_m": 0.0,
		"flatten_weight": 0.0,
		"flatten_target_y_m": 0.0,
		"blend_weight": 0.0,
		"semantic_material_id": 0,
		"material_key": "",
		"diorama_id": "",
		"archetype": "",
		"is_dry_basin": false,
	}


func get_diorama_catalog_ids() -> PackedStringArray:
	_ensure_rust_node()
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		var res: Variant = _rust_node.call("get_diorama_catalog_ids")
		if res is PackedStringArray:
			return res as PackedStringArray
	return PackedStringArray()


func get_dioramas() -> Array[Dictionary]:
	var out: Array[Dictionary] = _dioramas.duplicate(true)
	for rec_v: Variant in _regional_dioramas_by_sector.values():
		if rec_v is Dictionary and not (rec_v as Dictionary).is_empty():
			out.append((rec_v as Dictionary).duplicate(true))
	return out


func get_fluid_sources() -> Array[Dictionary]:
	return _fluid_sources.duplicate(true)


func get_interactables() -> Array[Dictionary]:
	return _interactables.duplicate(true)


func get_ecology_spawn_zones() -> Array[Dictionary]:
	return _ecology_spawn_zones.duplicate(true)


func get_state_digest() -> String:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		return str(_rust_node.call("get_state_digest"))
	return ""


func serialize_state_json() -> String:
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		return str(_rust_node.call("serialize_state_json"))
	return "{}"


func restore_state_json(
	snapshot_json: String,
	world_root: Node3D = null,
	hydrator: RefCounted = null,
	enable_collision: bool = true
) -> Dictionary:
	var target_parent: Node3D = world_root if (world_root != null and is_instance_valid(world_root)) else (get_parent() as Node3D)
	# Local details use the active terrain generation, not the diorama snapshot.
	var resident_detail := _local_detail
	_local_detail = null
	clear_world()
	_local_detail = resident_detail

	if target_parent != null and is_instance_valid(target_parent) and get_parent() != target_parent:
		if get_parent() != null:
			get_parent().remove_child(self)
		target_parent.add_child(self)

	_ensure_rust_node()
	_ensure_shared_resources()
	_create_scene_roots()

	if not _rust_active or _rust_node == null:
		return {"ok": false, "error": "seed_micro_landscape_node_unavailable"}

	var res_v: Variant = _rust_node.call("restore_state_json", snapshot_json)
	if not (res_v is Dictionary):
		return {"ok": false, "error": "restore_returned_non_dict"}
	var res: Dictionary = res_v as Dictionary
	if not bool(res.get("ok", false)):
		return res

	_world_seed = int(res.get("world_seed", _world_seed))
	var effective_hydrator: RefCounted = hydrator if hydrator != null else (HYDRATOR_SCRIPT.new() as RefCounted)

	var inst_v: Variant = _rust_node.call("get_instances")
	var raw_dioramas: Array = inst_v as Array if (inst_v is Array) else []
	var scat_v: Variant = _rust_node.call("get_scatter_items")
	var raw_scatter: Array = scat_v as Array if (scat_v is Array) else []

	_hydrate_all_dioramas(raw_dioramas, effective_hydrator, enable_collision)
	_hydrate_biome_scatter(raw_scatter, effective_hydrator, enable_collision)

	# Restore visual state for any previously interacted anchors
	for rec: Dictionary in _interactables:
		var did: String = str(rec.get("diorama_id", ""))
		var aid: String = str(rec.get("anchor_id", ""))
		var saved_state: String = str(_rust_node.call("get_interaction_state", did, aid))
		if not saved_state.is_empty():
			rec["state"] = saved_state
			_apply_interactable_visual_state(rec)

	var out: Dictionary = get_stats()
	out["ok"] = true
	out["restored_digest"] = str(res.get("state_digest", ""))
	out["restored_interactions"] = int(res.get("interaction_count", 0))
	return out


func interact_anchor(diorama_id: String, anchor_id: String) -> Dictionary:
	var key: String = "%s::%s" % [diorama_id, anchor_id]
	if not _interactable_by_key.has(key):
		return {"ok": false, "error": "anchor_not_found", "key": key}

	var rec: Dictionary = _interactable_by_key[key] as Dictionary
	var kind: String = str(rec.get("kind", ""))
	var cur_state: String = str(rec.get("state", "pristine"))
	var next_state: String = cur_state
	var reward_tag: String = ""

	match kind:
		"shrine":
			next_state = "blessed"
			reward_tag = "shrine_blessing"
		"chest":
			next_state = "opened"
			reward_tag = "diorama_relic_loot"
		"ore_vein":
			next_state = "mined"
			reward_tag = "crystal_basalt_ore"
		"campfire":
			next_state = "extinguished" if cur_state == "lit" else "lit"
			reward_tag = "campfire_rest"
		"basin":
			next_state = "drawn"
			reward_tag = "fresh_spring_water"
		_:
			next_state = "activated"
			reward_tag = "diorama_discovery"

	rec["state"] = next_state
	_apply_interactable_visual_state(rec)

	var synced: bool = false
	if _rust_active and _rust_node != null and is_instance_valid(_rust_node):
		synced = bool(_rust_node.call("record_anchor_interaction", diorama_id, anchor_id, next_state))

	return {
		"ok": true,
		"diorama_id": diorama_id,
		"anchor_id": anchor_id,
		"kind": kind,
		"previous_state": cur_state,
		"state": next_state,
		"reward_tag": reward_tag,
		"synced_to_rust": synced,
		"state_digest": get_state_digest(),
	}


func interact_nearest(world_pos: Vector3, max_dist_m: float = 4.5) -> Dictionary:
	var best_rec: Dictionary = {}
	var best_d2: float = max_dist_m * max_dist_m
	for rec: Dictionary in _interactables:
		var pos: Vector3 = rec.get("world_pos", Vector3.ZERO) as Vector3
		var d2: float = world_pos.distance_squared_to(pos)
		if d2 <= best_d2:
			best_d2 = d2
			best_rec = rec
	if best_rec.is_empty():
		return {"ok": false, "error": "no_interactable_in_range"}
	return interact_anchor(str(best_rec["diorama_id"]), str(best_rec["anchor_id"]))


func get_stats() -> Dictionary:
	var archetype_counts: Dictionary = {}
	var biome_counts: Dictionary = {}
	for d: Dictionary in _dioramas:
		var arch: String = str(d.get("archetype", ""))
		archetype_counts[arch] = int(archetype_counts.get(arch, 0)) + 1
		var bio: String = str(d.get("biome", ""))
		if not bio.is_empty():
			biome_counts[bio] = int(biome_counts.get(bio, 0)) + 1
	for rd_v: Variant in _regional_dioramas_by_sector.values():
		if not (rd_v is Dictionary) or (rd_v as Dictionary).is_empty():
			continue
		var rd: Dictionary = rd_v as Dictionary
		var rarch: String = str(rd.get("archetype", ""))
		if not rarch.is_empty():
			archetype_counts[rarch] = int(archetype_counts.get(rarch, 0)) + 1
		var rbio: String = str(rd.get("biome", ""))
		if not rbio.is_empty():
			biome_counts[rbio] = int(biome_counts.get(rbio, 0)) + 1

	return {
		"local_details": get_local_details_v6(),
		"world_seed": _world_seed,
		"rust_active": _rust_active,
		"diorama_count": _dioramas.size() + _regional_diorama_count,
		"boot_diorama_count": _dioramas.size(),
		"regional_diorama_count": _regional_diorama_count,
		"live_grounding_applied": _live_grounding_applied,
		"biome_counts": biome_counts,
		"biome_diversity": biome_counts.size(),
		"archetype_counts": archetype_counts,
		"archetype_diversity": archetype_counts.size(),
		"diorama_glb_prop_count": _diorama_glb_prop_count,
		"sculpted_mesh_count": _sculpted_mesh_count,
		"fluid_source_count": _fluid_sources.size(),
		"interactable_count": _interactables.size(),
		"ecology_zone_count": _ecology_spawn_zones.size(),
		"scatter_total_count": _scatter_items.size(),
		"scatter_glb_count": _scatter_glb_count,
		"scatter_multimesh_count": _scatter_multimesh_count,
		"hydration_counts": _hydration_counts.duplicate(true),
		"terrain_uses_shader_material": _shared_terrain_mat is ShaderMaterial,
		"foliage_uses_shader_material": _shared_foliage_mat is ShaderMaterial,
		"catalog_scatter_loaded_count": _catalog_loaded_ids.size(),
		"state_digest": get_state_digest(),
	}


func get_terrain_material() -> Material:
	return _shared_terrain_mat


func get_rock_material() -> Material:
	return _shared_rock_mat


func get_foliage_material() -> Material:
	return _shared_foliage_mat


func get_grass_material() -> Material:
	return _shared_grass_mat


func set_catalog_dir(dir_path: String) -> void:
	var clean: String = dir_path.strip_edges()
	_catalog_dir = clean if not clean.is_empty() else DEFAULT_CATALOG_DIR


func get_loaded_catalog_scatter_ids() -> Dictionary:
	return _catalog_loaded_ids.duplicate(true)


# ==============================================================================
# v0.5.0 Multi-Tier Habitat Runtime Delegation API (WP-050-P -> WP-050-Q)
# ==============================================================================

func configure_habitat_v5(
	world_seed: int,
	plan_json: String,
	hydrator: Object = null
) -> Dictionary:
	_ensure_rust_node()
	_ensure_habitat_renderer()
	if hydrator is RefCounted:
		_live_hydrator = hydrator as RefCounted
	if hydrator != null and _habitat_renderer != null:
		_habitat_renderer.call("set_hydrator", hydrator)
	if not _rust_active or _rust_node == null or not _rust_node.has_method("configure_habitat_v5"):
		_set_habitat_configured(false)
		return {
			"ok": false,
			"error": "seed_micro_landscape_node_v5_unavailable",
		}
	var habitat_plan := ROUND5_HABITAT.with_native_communities(plan_json)
	var res_v: Variant = _rust_node.call("configure_habitat_v5", world_seed, habitat_plan)
	if not (res_v is Dictionary):
		_set_habitat_configured(false)
		return {"ok": false, "error": "configure_habitat_v5_non_dict"}
	var res: Dictionary = res_v as Dictionary
	_set_habitat_configured(bool(res.get("ok", false)))
	if _habitat_v5_configured:
		_habitat_v5_seed = world_seed
		_habitat_v5_plan_digest = str(res.get("plan_digest", ""))
		if _habitat_renderer != null:
			_habitat_renderer.call("configure_ecological_zones", habitat_plan, _habitat_v5_plan_digest)
	return res


func _set_habitat_configured(active: bool) -> void:
	_habitat_v5_configured = active
	if is_instance_valid(_scatter_root):
		# Native habitat and the regional stream own this presentation. Keep
		# legacy scatter records and scene nodes available for v0.2 save restore.
		_scatter_root.visible = not active
		_scatter_root.process_mode = Node.PROCESS_MODE_DISABLED if active else Node.PROCESS_MODE_INHERIT


func is_habitat_v5_configured() -> bool:
	return _habitat_v5_configured


func sample_habitat_tile_v5(
	tile_x: int,
	tile_z: int,
	tile_size_m: float = 32.0,
	revision: int = 1
) -> Dictionary:
	if not _rust_active or _rust_node == null or not _rust_node.has_method("sample_habitat_tile_v5"):
		return {
			"ok": false,
			"error": "seed_micro_landscape_node_v5_unavailable",
			"tile_x": tile_x,
			"tile_z": tile_z,
			"revision": revision,
		}
	var res_v: Variant = _rust_node.call("sample_habitat_tile_v5", tile_x, tile_z, tile_size_m, revision)
	return res_v as Dictionary if (res_v is Dictionary) else {"ok": false, "error": "sample_habitat_v5_non_dict"}


func sample_habitat_ground_support_v5(x: float, z: float) -> Dictionary:
	if not _rust_active or _rust_node == null or not _rust_node.has_method("sample_habitat_ground_support_v5"):
		return {"ok": false, "error": "seed_micro_landscape_node_v5_unavailable"}
	var res_v: Variant = _rust_node.call("sample_habitat_ground_support_v5", x, z)
	return res_v as Dictionary if (res_v is Dictionary) else {"ok": false, "error": "support_non_dict"}


func apply_habitat_tile_v5(
	packet: Dictionary,
	revision: int,
	hydrator: Object = null,
	support_fn: Callable = Callable(),
	profile_usec: Variant = null
) -> Node3D:
	_ensure_habitat_renderer()
	if _habitat_renderer == null:
		return null
	var start: int = Time.get_ticks_usec() if profile_usec is Dictionary else 0
	var filtered_pkt: Dictionary = _filter_habitat_packet_against_dioramas(packet)
	if profile_usec is Dictionary and _habitat_renderer is SeedHabitatRenderer:
		profile_usec["terrain_habitat_diorama_filter"] = Time.get_ticks_usec() - start
		return (_habitat_renderer as SeedHabitatRenderer).apply_habitat_tile(filtered_pkt, revision, hydrator, support_fn, profile_usec)
	var node_v: Variant = _habitat_renderer.call("apply_habitat_tile", filtered_pkt, revision, hydrator, support_fn)
	return node_v as Node3D if (node_v is Node3D) else null


func stream_habitat_tile_v5(
	tile_x: int,
	tile_z: int,
	tile_size_m: float = 32.0,
	revision: int = 1,
	hydrator: Object = null,
	support_fn: Callable = Callable()
) -> Node3D:
	var pkt: Dictionary = sample_habitat_tile_v5(tile_x, tile_z, tile_size_m, revision)
	if not bool(pkt.get("ok", false)):
		return null
	return apply_habitat_tile_v5(pkt, revision, hydrator, support_fn)


func begin_live_habitat_install_v5(
	packet: Dictionary, revision: int, hydrator: Object, support_fn: Callable, profile_usec: Variant = null
) -> bool:
	_ensure_habitat_renderer()
	if not _habitat_renderer is SeedHabitatRenderer:
		return false
	var start: int = Time.get_ticks_usec() if profile_usec is Dictionary else 0
	var filtered_pkt: Dictionary = _filter_habitat_packet_against_dioramas(packet)
	if profile_usec is Dictionary:
		profile_usec["terrain_habitat_diorama_filter"] = Time.get_ticks_usec() - start
	return (_habitat_renderer as SeedHabitatRenderer).begin_live_tile_install(filtered_pkt, revision, hydrator, support_fn, profile_usec)


func supports_background_habitat_sampling() -> bool:
	return (
		_habitat_v5_configured
		and is_instance_valid(_rust_node)
		and _rust_node.has_method("enqueue_habitat_tile_v5")
		and _rust_node.has_method("poll_habitat_tile_v5")
	)


func enqueue_habitat_tile_v5(tile: Vector2i, tile_size_m: float, revision: int) -> bool:
	if not supports_background_habitat_sampling():
		return false
	return bool(_rust_node.call("enqueue_habitat_tile_v5", tile.x, tile.y, tile_size_m, revision))


func poll_habitat_tile_v5() -> Dictionary:
	if not supports_background_habitat_sampling():
		return {}
	return _rust_node.call("poll_habitat_tile_v5") as Dictionary


func evict_habitat_tile_v5(tile_key: String) -> void:
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		_habitat_renderer.call("evict_tile", tile_key)


func set_habitat_quality_tier(tier: String) -> void:
	_ensure_habitat_renderer()
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		_habitat_renderer.call("set_quality_tier", tier)
		var normalized: String = str(_habitat_renderer.call("get_quality_tier"))
		var range_scale: float = float(SCATTER_RANGE_SCALE.get(normalized, 1.0))
		if not is_equal_approx(range_scale, _scatter_range_scale):
			_scatter_range_scale = range_scale
			_update_scatter_view(_scatter_view_position, true)


func set_habitat_camera_projection(fov_deg: float, viewport_h: float) -> void:
	if not is_nan(fov_deg) and fov_deg > 0.0:
		_habitat_camera_fov_deg = clampf(fov_deg, 20.0, 140.0)
	if not is_nan(viewport_h) and viewport_h > 0.0:
		_habitat_viewport_h = clampf(viewport_h, 240.0, 4320.0)
	_has_explicit_habitat_projection = true
	_ensure_habitat_renderer()
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer) and _habitat_renderer.has_method("set_camera_projection"):
		_habitat_renderer.call("set_camera_projection", _habitat_camera_fov_deg, _habitat_viewport_h)


func get_habitat_camera_projection() -> Dictionary:
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer) and _habitat_renderer.has_method("get_camera_projection"):
		var res_v: Variant = _habitat_renderer.call("get_camera_projection")
		if res_v is Dictionary:
			return res_v as Dictionary
	return {
		"fov_deg": _habitat_camera_fov_deg,
		"viewport_h": _habitat_viewport_h,
	}


func set_habitat_focus_position(
	world_pos: Vector3,
	fov_deg: float = -1.0,
	viewport_h: float = -1.0
) -> void:
	_update_scatter_view(world_pos)
	if not is_nan(fov_deg) and fov_deg > 0.0:
		_habitat_camera_fov_deg = clampf(fov_deg, 20.0, 140.0)
		_has_explicit_habitat_projection = true
	if not is_nan(viewport_h) and viewport_h > 0.0:
		_habitat_viewport_h = clampf(viewport_h, 240.0, 4320.0)
		_has_explicit_habitat_projection = true

	var eff_fov: float = _habitat_camera_fov_deg
	var eff_vh: float = _habitat_viewport_h
	if not _has_explicit_habitat_projection and is_inside_tree():
		var vp: Viewport = get_viewport()
		if vp != null:
			var vrect: Rect2 = vp.get_visible_rect()
			if vrect.size.y >= 240.0:
				eff_vh = clampf(vrect.size.y, 240.0, 4320.0)
			var cam: Camera3D = vp.get_camera_3d()
			if cam != null and cam.fov >= 20.0 and cam.fov <= 140.0:
				eff_fov = cam.fov
			_habitat_camera_fov_deg = eff_fov
			_habitat_viewport_h = eff_vh

	_ensure_habitat_renderer()
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		_habitat_renderer.call("update_focus_position", world_pos, eff_fov, eff_vh)
	if _has_live_ground_query() and world_pos.is_finite():
		ensure_regional_dioramas_around(world_pos)
		_refresh_diorama_visibility_and_shadows(world_pos)


func sync_habitat_camera(cam: Camera3D, viewport_h: float = -1.0) -> void:
	if cam == null or not is_instance_valid(cam):
		return
	var eff_vh: float = viewport_h
	if eff_vh <= 0.0:
		var vp: Viewport = cam.get_viewport()
		if vp != null:
			var vrect: Rect2 = vp.get_visible_rect()
			if vrect.size.y >= 240.0:
				eff_vh = vrect.size.y
	if eff_vh <= 0.0:
		eff_vh = _habitat_viewport_h
	set_habitat_focus_position(cam.global_position, cam.fov, eff_vh)


func set_habitat_support_query(support_fn: Callable) -> void:
	_ensure_habitat_renderer()
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		_habitat_renderer.call("set_support_query", support_fn)
	if support_fn.is_valid():
		_bind_live_support_callable(support_fn)
		if not _live_grounding_applied and not _dioramas.is_empty() and _has_live_ground_query():
			_apply_live_grounding_to_boot_dioramas()


func reground_habitat_tile_v5(tile_key: String, support_fn: Callable = Callable()) -> Dictionary:
	if _habitat_renderer == null or not is_instance_valid(_habitat_renderer):
		return {"ok": false, "error": "habitat_renderer_inactive", "tile_key": tile_key}
	var res_v: Variant = _habitat_renderer.call("reground_tile", tile_key, support_fn)
	return res_v as Dictionary if (res_v is Dictionary) else {"ok": false}


func get_habitat_renderer() -> Node3D:
	_ensure_habitat_renderer()
	return _habitat_renderer


func get_habitat_stats() -> Dictionary:
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		var st_v: Variant = _habitat_renderer.call("get_active_stats")
		if st_v is Dictionary:
			return st_v as Dictionary
	return {
		"tile_count": 0,
		"authoritative_instance_count": 0,
		"estimated_visible_triangles": 0,
		"lod0_instances": 0,
		"lod1_instances": 0,
		"lod2_instances": 0,
		"crown_proxy_instances": 0,
		"crown_proxy_count": 0,
		"camera_fov_deg": _habitat_camera_fov_deg,
		"viewport_height_px": _habitat_viewport_h,
	}


func install_local_details_v6(plan: Dictionary, world_gen: Node, patch: Node,
		hydrator: RefCounted, seed_value: int, focus: Vector3) -> Dictionary:
	var next := LocalDetail.new()
	add_child(next)
	var receipt := next.install(plan, world_gen, patch, hydrator, seed_value, focus)
	if not receipt.get("ok", false):
		next.free()
		return receipt
	if is_instance_valid(_local_detail):
		_local_detail.release(patch)
		_local_detail.free()
	_local_detail = next
	_local_detail.name = "LocalDetailsV6"
	return receipt


func get_local_details_v6() -> Dictionary:
	return _local_detail.stats() if is_instance_valid(_local_detail) else {}


func get_diorama_clearing_volumes() -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	if is_instance_valid(_local_detail):
		out.append_array(_local_detail.clearings)
	for d: Dictionary in _dioramas:
		var wpos: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var stamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary
		var inner_r: float = maxf(float(stamp.get("inner_radius_m", 6.0)) + 2.5, 3.0)
		out.append({
			"id": str(d.get("id", "")),
			"archetype": str(d.get("archetype", "")),
			"center_xz": Vector2(wpos.x, wpos.z),
			"radius_m": inner_r,
			"min_y": wpos.y - 8.0,
			"max_y": wpos.y + 24.0,
		})
	for rd_v: Variant in _regional_dioramas_by_sector.values():
		if not (rd_v is Dictionary) or (rd_v as Dictionary).is_empty():
			continue
		var rd: Dictionary = rd_v as Dictionary
		var rwpos: Vector3 = rd.get("world_pos", Vector3.ZERO) as Vector3
		var rrad: float = maxf(float(rd.get("clearing_radius_m", float(rd.get("radius_m", 9.0)))), 5.0)
		out.append({
			"id": str(rd.get("id", "")),
			"archetype": str(rd.get("archetype", "")),
			"center_xz": Vector2(rwpos.x, rwpos.z),
			"radius_m": rrad,
			"min_y": rwpos.y - 8.0,
			"max_y": rwpos.y + 24.0,
		})
	return out


func _ensure_habitat_renderer() -> void:
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		return
	var inst: Variant = HABITAT_RENDERER_SCRIPT.new()
	if inst is Node3D:
		_habitat_renderer = inst as Node3D
		_habitat_renderer.name = "SeedHabitatRenderer"
		add_child(_habitat_renderer)
		if _habitat_renderer.has_method("set_camera_projection"):
			_habitat_renderer.call("set_camera_projection", _habitat_camera_fov_deg, _habitat_viewport_h)


func _filter_habitat_packet_against_dioramas(packet: Dictionary) -> Dictionary:
	if (_dioramas.is_empty() and not is_instance_valid(_local_detail)) or packet.is_empty():
		return packet
	var clearings: Array[Dictionary] = get_diorama_clearing_volumes()
	if clearings.is_empty():
		return packet

	var raw_positions_v: Variant = packet.get("positions", PackedVector3Array())
	if not (raw_positions_v is PackedVector3Array):
		return packet
	var raw_positions: PackedVector3Array = raw_positions_v as PackedVector3Array
	var n: int = raw_positions.size()
	if n == 0:
		return packet

	# Most resident tiles do not meet a diorama. Filter clearings against the actual
	# packet extent before testing individual roots, including packets crossing a tile edge.
	var lo := Vector2(INF, INF)
	var hi := Vector2(-INF, -INF)
	for p: Vector3 in raw_positions:
		if not is_finite(p.x) or not is_finite(p.z):
			continue
		lo.x = minf(lo.x, p.x)
		lo.y = minf(lo.y, p.z)
		hi.x = maxf(hi.x, p.x)
		hi.y = maxf(hi.y, p.z)
	if not lo.is_finite():
		return packet
	var relevant_clearings: Array[Dictionary] = []
	for c: Dictionary in clearings:
		var center: Vector2 = c["center_xz"]
		var rad: float = c["radius_m"]
		var dx: float = center.x - clampf(center.x, lo.x, hi.x)
		var dz: float = center.y - clampf(center.y, lo.y, hi.y)
		if dx * dx + dz * dz <= rad * rad:
			relevant_clearings.append(c)
	if relevant_clearings.is_empty():
		return packet

	var keep_indices: Array[int] = []
	for i: int in range(n):
		var p: Vector3 = raw_positions[i]
		var blocked: bool = false
		for c: Dictionary in relevant_clearings:
			var center: Vector2 = c["center_xz"] as Vector2
			var rad: float = float(c["radius_m"])
			var dx: float = p.x - center.x
			var dz: float = p.z - center.y
			if dx * dx + dz * dz <= rad * rad:
				blocked = true
				break
		if not blocked:
			keep_indices.append(i)

	if keep_indices.size() == n:
		return packet

	var out: Dictionary = packet.duplicate(false)
	var src_ids: PackedInt64Array = packet.get("instance_ids", PackedInt64Array()) as PackedInt64Array
	var src_sp: PackedStringArray = packet.get("species_ids", PackedStringArray()) as PackedStringArray
	var src_lyr: PackedInt32Array = packet.get("layers", PackedInt32Array()) as PackedInt32Array
	var src_yaw: PackedFloat32Array = packet.get("rotations_y", PackedFloat32Array()) as PackedFloat32Array
	var src_sc: PackedFloat32Array = packet.get("scales", PackedFloat32Array()) as PackedFloat32Array
	var src_cr: PackedFloat32Array = packet.get("crown_radii", PackedFloat32Array()) as PackedFloat32Array
	var src_sl: PackedFloat32Array = packet.get("ground_slopes_rad", PackedFloat32Array()) as PackedFloat32Array

	var m: int = keep_indices.size()
	var dst_ids: PackedInt64Array = PackedInt64Array()
	var dst_sp: PackedStringArray = PackedStringArray()
	var dst_lyr: PackedInt32Array = PackedInt32Array()
	var dst_pos: PackedVector3Array = PackedVector3Array()
	var dst_yaw: PackedFloat32Array = PackedFloat32Array()
	var dst_sc: PackedFloat32Array = PackedFloat32Array()
	var dst_cr: PackedFloat32Array = PackedFloat32Array()
	var dst_sl: PackedFloat32Array = PackedFloat32Array()
	dst_ids.resize(m)
	dst_sp.resize(m)
	dst_lyr.resize(m)
	dst_pos.resize(m)
	dst_yaw.resize(m)
	dst_sc.resize(m)
	dst_cr.resize(m)
	dst_sl.resize(m)

	for oi: int in range(m):
		var si: int = keep_indices[oi]
		dst_ids[oi] = src_ids[si] if si < src_ids.size() else 0
		dst_sp[oi] = src_sp[si] if si < src_sp.size() else ""
		dst_lyr[oi] = src_lyr[si] if si < src_lyr.size() else 0
		dst_pos[oi] = raw_positions[si]
		dst_yaw[oi] = src_yaw[si] if si < src_yaw.size() else 0.0
		dst_sc[oi] = src_sc[si] if si < src_sc.size() else 1.0
		dst_cr[oi] = src_cr[si] if si < src_cr.size() else 3.2
		dst_sl[oi] = src_sl[si] if si < src_sl.size() else 0.0

	out["instance_ids"] = dst_ids
	out["species_ids"] = dst_sp
	out["layers"] = dst_lyr
	out["positions"] = dst_pos
	out["rotations_y"] = dst_yaw
	out["scales"] = dst_sc
	out["crown_radii"] = dst_cr
	out["ground_slopes_rad"] = dst_sl
	out["instance_count"] = m
	return out


func clear_world() -> void:
	if is_instance_valid(_local_detail):
		_local_detail.release()
		_local_detail.free()
	_local_detail = null
	if _habitat_renderer != null and is_instance_valid(_habitat_renderer):
		if _habitat_renderer.has_method("clear_all"):
			_habitat_renderer.call("clear_all")
		if _habitat_renderer.get_parent() == self:
			remove_child(_habitat_renderer)
		_habitat_renderer.free()
	_habitat_renderer = null
	_habitat_v5_configured = false
	_habitat_v5_plan_digest = ""
	_habitat_v5_seed = 0
	_habitat_camera_fov_deg = 72.0
	_habitat_viewport_h = 1080.0
	_has_explicit_habitat_projection = false

	for root_node: Node3D in [_scatter_root, _dioramas_root, _verge_root]:
		if root_node != null and is_instance_valid(root_node):
			if root_node.get_parent() == self:
				remove_child(root_node)
			root_node.free()
	_dioramas_root = null
	_scatter_root = null
	_verge_root = null
	_verge_cluster_count = 0

	if _rust_node != null and is_instance_valid(_rust_node):
		if _rust_node.has_method("clear_region"):
			_rust_node.call("clear_region")
		if _rust_node.get_parent() == self:
			remove_child(_rust_node)
		_rust_node.free()
	_rust_node = null
	_rust_active = false

	_dioramas.clear()
	_diorama_nodes.clear()
	for rnode_v: Variant in _regional_diorama_nodes_by_sector.values():
		if is_instance_valid(rnode_v) and rnode_v is Node:
			var rn: Node = rnode_v as Node
			if rn.get_parent() != null:
				rn.get_parent().remove_child(rn)
			rn.free()
	_regional_dioramas_by_sector.clear()
	_regional_diorama_nodes_by_sector.clear()
	_regional_last_focus_sector = Vector2i(2147483647, 2147483647)
	_regional_diorama_count = 0
	_budget_shadow_cutoff_m = DIORAMA_SHADOW_RANGE_M
	_budget_vis_end_m = DIORAMA_VISIBILITY_RANGE_M
	_support_query_fn = Callable()
	_world_support_fn = Callable()
	_world_gen_node = null
	_live_hydrator = null
	_live_grounding_applied = false
	_atlas_exclusion_sites.clear()
	_atlas_exclusion_roads.clear()
	_atlas_exclusion_rivers.clear()
	_atlas_exclusion_lairs.clear()
	_exclusions_built_seed = -1
	_catalog_exists_cache.clear()
	_fluid_sources.clear()
	_interactables.clear()
	_interactable_by_key.clear()
	_ecology_spawn_zones.clear()
	_scatter_items.clear()
	_scatter_batches.clear()
	_scatter_props.clear()
	_scatter_view_position = Vector3.INF
	_scatter_range_scale = 1.0
	_scatter_meshes.clear()
	_scatter_materials.clear()
	_scatter_catalog_lods.clear()
	_catalog_loaded_ids.clear()
	_catalog_uses_direct_mesh.clear()

	_shared_terrain_mat = null
	_shared_rock_mat = null
	_shared_timber_mat = null
	_shared_bark_mat = null
	_shared_foliage_mat = null
	_shared_grass_mat = null
	_shared_crystal_mat = null
	_shared_ember_mat = null
	_grass_blade_tex = null
	_foliage_sim_time_s = 0.0

	_hydration_counts = {
		"catalog": 0,
		"m1_samples": 0,
		"spike": 0,
		"fallback": 0,
	}
	_sculpted_mesh_count = 0
	_diorama_glb_prop_count = 0
	_scatter_glb_count = 0
	_scatter_multimesh_count = 0


# ==============================================================================
# Internal Initialization & Hydration
# ==============================================================================

func _ensure_rust_node() -> void:
	if _rust_node != null and is_instance_valid(_rust_node):
		return
	if ClassDB.class_exists(&"SeedMicroLandscapeNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedMicroLandscapeNode")
		if inst is Node:
			_rust_node = inst as Node
			_rust_node.name = "SeedMicroLandscapeNode"
			add_child(_rust_node)
			_rust_active = (
				_rust_node.has_method("generate_region")
				and _rust_node.has_method("sample_terrain_delta")
				and _rust_node.has_method("get_diorama_catalog_ids")
			)


func _create_scene_roots() -> void:
	_dioramas_root = Node3D.new()
	_dioramas_root.name = "ScenicMicroLandscapes"
	add_child(_dioramas_root)

	_scatter_root = Node3D.new()
	_scatter_root.name = "BiomeCatalogScatter"
	add_child(_scatter_root)


func _path_exists_any(res_or_abs: String) -> bool:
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


## Extract the full catalog mesh and, for scatter pools, its authored lower LODs.
func extract_catalog_lod0_mesh(glb_path: String, include_lower_lods: bool = false) -> Dictionary:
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
		return {"ok": false, "error": "gltf_parse_failed", "code": int(err), "path": glb_path}

	var root_node: Node = gltf_doc.generate_scene(gltf_state)
	if root_node == null:
		return {"ok": false, "error": "gltf_scene_null", "path": glb_path}

	var groups: Dictionary = {-1: [], 0: [], 1: [], 2: []}
	_collect_catalog_meshes(root_node, Transform3D.IDENTITY, -1, groups, include_lower_lods)
	var chosen: Array[Dictionary] = []
	if not (groups[0] as Array).is_empty():
		chosen.assign(groups[0])
	else:
		chosen.assign(groups[-1])
	var result: Dictionary = _extract_catalog_mesh(chosen)
	if include_lower_lods:
		var lower_lods: Dictionary = {}
		for lod: int in [1, 2]:
			var items: Array[Dictionary] = []
			items.assign(groups[lod])
			var variant_mesh: Dictionary = _extract_catalog_mesh(items)
			if not variant_mesh.is_empty():
				lower_lods[lod] = variant_mesh
		result["lower_lods"] = lower_lods
	root_node.free()

	if not result.has("mesh"):
		return {"ok": false, "error": "no_lod0_mesh_surface", "path": glb_path}
	result["ok"] = true
	result["path"] = glb_path
	return result


func _extract_catalog_mesh(chosen: Array[Dictionary]) -> Dictionary:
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

	if extracted_mesh == null or extracted_mesh.get_surface_count() == 0:
		return {}

	return {
		"mesh": extracted_mesh,
		"material": extracted_mat,
		"vertex_count": total_verts,
	}


func _collect_catalog_meshes(
	node: Node,
	parent_xf: Transform3D,
	ancestor_lod: int,
	groups: Dictionary,
	include_lower_lods: bool
) -> void:
	var local_xf: Transform3D = parent_xf
	if node is Node3D:
		local_xf = parent_xf * (node as Node3D).transform
	var lower: String = node.name.to_lower()
	if lower.contains("collider") or lower.contains("collision"):
		return
	var lod: int = ancestor_lod
	var extras: Variant = node.get_meta("extras", null) if node.has_meta("extras") else null
	if extras is Dictionary and int((extras as Dictionary).get("lodIndex", -1)) in [0, 1, 2]:
		lod = int((extras as Dictionary)["lodIndex"])
	elif lower.contains("lod0"):
		lod = 0
	elif lower.contains("lod1"):
		lod = 1
	elif lower.contains("lod2"):
		lod = 2
	if lod > 0 and not include_lower_lods:
		return
	if node is MeshInstance3D:
		var mi: MeshInstance3D = node as MeshInstance3D
		if mi.mesh != null and mi.mesh.get_surface_count() > 0:
			var mat: Material = mi.material_override if mi.material_override != null else mi.get_active_material(0)
			(groups[lod] as Array).append({"mesh": mi.mesh, "xform": local_xf, "material": mat})
	for child: Node in node.get_children():
		_collect_catalog_meshes(child, local_xf, lod, groups, include_lower_lods)


static func _make_micro_vertex_material(
	roughness: float,
	metallic: float = 0.0,
	use_vcol: bool = true,
	cull_disabled: bool = false,
	emission_color: Color = Color(0.0, 0.0, 0.0, 1.0),
	emission_energy: float = 0.0
) -> ShaderMaterial:
	var sh: Shader = _micro_vtx_shader_nocull if cull_disabled else _micro_vtx_shader_cull
	if sh == null:
		sh = Shader.new()
		var cull_mode_str: String = "cull_disabled" if cull_disabled else "cull_back"
		sh.code = """shader_type spatial;
render_mode %s, depth_draw_opaque, blend_mix;
uniform float roughness_val : hint_range(0.04, 1.0) = 0.86;
uniform float metallic_val : hint_range(0.0, 1.0) = 0.0;
uniform bool use_vertex_color = true;
uniform vec3 emission_col : source_color = vec3(0.0, 0.0, 0.0);
uniform float emission_strength = 0.0;
void fragment() {
	ALBEDO = use_vertex_color ? COLOR.rgb : vec3(0.76, 0.75, 0.72);
	ROUGHNESS = roughness_val;
	METALLIC = metallic_val;
	EMISSION = emission_col * emission_strength;
}
""" % cull_mode_str
		if cull_disabled:
			_micro_vtx_shader_nocull = sh
		else:
			_micro_vtx_shader_cull = sh
	var sm := ShaderMaterial.new()
	sm.shader = sh
	sm.set_shader_parameter("roughness_val", roughness)
	sm.set_shader_parameter("metallic_val", metallic)
	sm.set_shader_parameter("use_vertex_color", use_vcol)
	sm.set_shader_parameter("emission_col", Vector3(emission_color.r, emission_color.g, emission_color.b))
	sm.set_shader_parameter("emission_strength", emission_energy)
	return sm


func _normalize_catalog_material(src_mat: Material, mesh: Mesh, surf_idx: int) -> Material:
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
	return _make_micro_vertex_material(0.86, 0.0, has_vcol)


func _bake_collected_meshes_to_array_mesh(items: Array[Dictionary]) -> Dictionary:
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
				out_nrm.append((n_basis * src_nrm[vi]).normalized() if has_n else Vector3.UP)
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


func _try_load_catalog_pool_mesh(
	pool_key: String,
	biome_sn: StringName = &"whispering_forest",
	zone_sn_override: StringName = &"",
	elevation_m: float = NAN
) -> Dictionary:
	var raw_pool: Array = CATALOG_SCATTER_POOLS.get(pool_key, []) as Array
	var zone_sn: StringName = zone_sn_override
	if zone_sn == &"":
		zone_sn = &"silverwood_shrine" if pool_key == "sacred_tree_shrine" else (&"coastal_saltmarsh_harbor" if pool_key == "landmark_tree_coastal" else &"evergreen_temperate")
	var lyr_sn: StringName = &"landmark_tree" if pool_key in ["landmark_tree", "landmark_tree_coastal", "sacred_tree", "sacred_tree_shrine"] else &"groundcover"
	var pool: Array = FloraPolicy.filter_palette(raw_pool, biome_sn, zone_sn, lyr_sn, elevation_m) if not raw_pool.is_empty() else []
	for id_v: Variant in pool:
		var cid: String = str(id_v)
		if not FloraPolicy.admit(StringName(cid), biome_sn, zone_sn, lyr_sn, elevation_m):
			continue
		var glb_path: String = _resolve_catalog_glb_path(cid)
		if glb_path.is_empty():
			continue
		var is_batch: bool = (pool_key in SCATTER_BATCH_KINDS) or (pool_key == "landmark_tree_coastal")
		var res: Dictionary = extract_catalog_lod0_mesh(glb_path, is_batch)
		if bool(res.get("ok", false)):
			if res.has("lower_lods"):
				_scatter_catalog_lods[pool_key] = res["lower_lods"]
			res["entry_id"] = cid
			return res
	return {"ok": false}


func _create_botanical_wildflower_texture() -> ImageTexture:
	var w: int = 32
	var h: int = 32
	var img: Image = Image.create(w, h, false, Image.FORMAT_RGBA8)
	img.fill(Color(0.0, 0.0, 0.0, 0.0))

	var blades: Array[Dictionary] = [
		{"bx": 5.0, "tx": 2.0, "top": 9, "w_base": 2.4, "flower": false},
		{"bx": 10.0, "tx": 7.0, "top": 3, "w_base": 2.5, "flower": true, "fcol": Color(1.0, 0.92, 0.40, 1.0)},
		{"bx": 15.0, "tx": 15.0, "top": 2, "w_base": 2.6, "flower": true, "fcol": Color(0.98, 0.96, 0.90, 1.0)},
		{"bx": 20.0, "tx": 23.0, "top": 4, "w_base": 2.5, "flower": true, "fcol": Color(0.84, 0.72, 0.98, 1.0)},
		{"bx": 26.0, "tx": 29.0, "top": 9, "w_base": 2.3, "flower": false},
		{"bx": 13.0, "tx": 11.0, "top": 12, "w_base": 2.1, "flower": false},
	]
	for y: int in range(h):
		for x: int in range(w):
			for bl: Dictionary in blades:
				var top_y: int = int(bl["top"])
				if y < top_y:
					continue
				var t: float = float(h - 1 - y) / float(maxi(1, h - 1 - top_y))
				var cx: float = lerpf(float(bl["bx"]), float(bl["tx"]), t * t * 0.7 + t * 0.3)
				var half_w: float = maxf(0.55, float(bl["w_base"]) * (1.0 - t * 0.78))
				var dx: float = absf(float(x) + 0.5 - cx)
				if dx <= half_w:
					var sh: float = lerpf(0.68, 1.0, t)
					var px_col: Color = Color(sh * 0.85, minf(sh * 1.06, 1.0), sh * 0.78, 1.0)
					if bool(bl.get("flower", false)) and y <= top_y + 4 and dx <= 1.85:
						px_col = bl["fcol"] as Color
					img.set_pixel(x, y, px_col)
					break
	return ImageTexture.create_from_image(img)


func _create_triplanar_pbr_material(is_rock: bool) -> Material:
	if ResourceLoader.exists(TERRAIN_PBR_SHADER_PATH):
		var t_shader: Shader = ResourceLoader.load(TERRAIN_PBR_SHADER_PATH) as Shader
		if t_shader != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = t_shader
			sm.set_shader_parameter("is_horizon_ring", 0.0)
			sm.set_shader_parameter("voxel_grid_size_m", 0.20 if is_rock else 0.25)
			sm.set_shader_parameter("voxel_step_edge_m", 0.50)
			sm.set_shader_parameter("relief_strength", 1.18 if is_rock else 1.12)
			sm.set_shader_parameter("strata_contrast", 1.04 if is_rock else 0.94)
			sm.set_shader_parameter("overhang_lip_shadow", 0.52 if is_rock else 0.78)
			sm.set_shader_parameter("turf_speckle_strength", 0.72 if is_rock else 0.92)
			sm.set_shader_parameter("wet_shore_height_m", 2.2)
			sm.set_shader_parameter("aerial_haze_start_m", 360.0)
			sm.set_shader_parameter("aerial_haze_end_m", 4500.0)
			sm.set_shader_parameter("aerial_haze_strength", 0.62)
			return sm
	return _make_micro_vertex_material(0.88, 0.0, true)


func _create_flora_wind_material(use_tex: bool) -> Material:
	if ResourceLoader.exists(FLORA_SPRIG_WIND_SHADER_PATH):
		var f_shader: Shader = ResourceLoader.load(FLORA_SPRIG_WIND_SHADER_PATH) as Shader
		if f_shader != null:
			var sm: ShaderMaterial = ShaderMaterial.new()
			sm.shader = f_shader
			sm.set_shader_parameter("use_albedo_texture", use_tex)
			if use_tex and _grass_blade_tex != null:
				sm.set_shader_parameter("albedo_tex", _grass_blade_tex)
			sm.set_shader_parameter("alpha_scissor", 0.44 if use_tex else 0.46)
			sm.set_shader_parameter("dome_tilt_strength", 0.0)
			sm.set_shader_parameter("sprig_arch_droop", 0.14 if use_tex else 0.18)
			sm.set_shader_parameter("card_density_fill", 1.08 if use_tex else 1.20)
			sm.set_shader_parameter("leaf_base_color", Color(0.56, 0.70, 0.50, 1.0))
			sm.set_shader_parameter("leaf_tip_color", Color(0.96, 1.0, 0.88, 1.0))
			sm.set_shader_parameter("vein_accent_color", Color(0.72, 0.84, 0.64, 1.0))
			sm.set_shader_parameter("subsurface_color", Color(0.58, 0.82, 0.28, 1.0))
			sm.set_shader_parameter("subsurface_strength", 0.66)
			sm.set_shader_parameter("wind_gust_strength", 0.40 if use_tex else 0.28)
			sm.set_shader_parameter("flutter_amplitude_m", 0.044 if use_tex else 0.032)
			sm.set_shader_parameter("sim_time", _foliage_sim_time_s)
			return sm
	return _make_micro_vertex_material(0.84, 0.0, true, true)


func _ensure_shared_resources() -> void:
	if _grass_blade_tex == null:
		_grass_blade_tex = _create_botanical_wildflower_texture()

	if _shared_terrain_mat == null:
		_shared_terrain_mat = _create_triplanar_pbr_material(false)

	if _shared_rock_mat == null:
		_shared_rock_mat = _create_triplanar_pbr_material(true)

	if _shared_timber_mat == null:
		_shared_timber_mat = _make_micro_vertex_material(0.74, 0.05, true)

	if _shared_bark_mat == null:
		_shared_bark_mat = _make_micro_vertex_material(0.92, 0.0, true)

	if _shared_foliage_mat == null:
		_shared_foliage_mat = _create_flora_wind_material(false)

	if _shared_grass_mat == null:
		_shared_grass_mat = _create_flora_wind_material(true)

	if _shared_crystal_mat == null:
		_shared_crystal_mat = _make_micro_vertex_material(0.24, 0.22, true, false, Color(0.26, 0.72, 0.88, 1.0), 1.45)

	if _shared_ember_mat == null:
		_shared_ember_mat = _make_micro_vertex_material(0.45, 0.0, true, false, Color(1.0, 0.46, 0.14, 1.0), 2.1)

	if _scatter_meshes.is_empty():
		_catalog_loaded_ids.clear()
		_catalog_uses_direct_mesh.clear()

		var cat_boulder: Dictionary = _try_load_catalog_pool_mesh("boulder_cluster")
		if bool(cat_boulder.get("ok", false)):
			_scatter_meshes["boulder_cluster"] = cat_boulder["mesh"] as Mesh
			_scatter_materials["boulder_cluster"] = cat_boulder["material"] as Material if cat_boulder.get("material", null) != null else _shared_rock_mat
			_catalog_loaded_ids["boulder_cluster"] = str(cat_boulder["entry_id"])
			_catalog_uses_direct_mesh["boulder_cluster"] = true
		else:
			_scatter_meshes["boulder_cluster"] = _build_sculpted_boulder_cluster_mesh()
			_scatter_materials["boulder_cluster"] = _shared_rock_mat
			_catalog_uses_direct_mesh["boulder_cluster"] = false

		var cat_wf: Dictionary = _try_load_catalog_pool_mesh("wildflower_patch")
		if bool(cat_wf.get("ok", false)):
			_scatter_meshes["wildflower_patch"] = cat_wf["mesh"] as Mesh
			_scatter_materials["wildflower_patch"] = cat_wf["material"] as Material if cat_wf.get("material", null) != null else _shared_grass_mat
			_catalog_loaded_ids["wildflower_patch"] = str(cat_wf["entry_id"])
			_catalog_uses_direct_mesh["wildflower_patch"] = true
		else:
			_scatter_meshes["wildflower_patch"] = _build_sculpted_wildflower_patch_mesh()
			_scatter_materials["wildflower_patch"] = _shared_grass_mat
			_catalog_uses_direct_mesh["wildflower_patch"] = false

		var cat_tree: Dictionary = _try_load_catalog_pool_mesh("landmark_tree")
		if bool(cat_tree.get("ok", false)):
			_scatter_meshes["landmark_tree"] = cat_tree["mesh"] as Mesh
			_scatter_materials["landmark_tree"] = cat_tree["material"] as Material if cat_tree.get("material", null) != null else _shared_foliage_mat
			_catalog_loaded_ids["landmark_tree"] = str(cat_tree["entry_id"])
			_catalog_uses_direct_mesh["landmark_tree"] = true
		else:
			_scatter_meshes["landmark_tree_trunk"] = _build_sculpted_landmark_tree_trunk_mesh()
			_scatter_materials["landmark_tree_trunk"] = _shared_bark_mat
			_scatter_meshes["landmark_tree"] = _build_sculpted_landmark_tree_canopy_mesh()
			_scatter_materials["landmark_tree"] = _shared_foliage_mat
			_catalog_uses_direct_mesh["landmark_tree"] = false

		var cat_coastal_tree: Dictionary = _try_load_catalog_pool_mesh("landmark_tree_coastal", &"coastal_bay", &"coastal_saltmarsh_harbor", 2.0)
		if bool(cat_coastal_tree.get("ok", false)):
			_scatter_meshes["landmark_tree_coastal"] = cat_coastal_tree["mesh"] as Mesh
			_scatter_materials["landmark_tree_coastal"] = cat_coastal_tree["material"] as Material if cat_coastal_tree.get("material", null) != null else _shared_foliage_mat
			_catalog_loaded_ids["landmark_tree_coastal"] = str(cat_coastal_tree["entry_id"])
			_catalog_uses_direct_mesh["landmark_tree_coastal"] = true
		else:
			_catalog_uses_direct_mesh["landmark_tree_coastal"] = false

		var cat_sacred: Dictionary = _try_load_catalog_pool_mesh("sacred_tree")
		if bool(cat_sacred.get("ok", false)):
			_scatter_meshes["sacred_tree"] = cat_sacred["mesh"] as Mesh
			_scatter_materials["sacred_tree"] = cat_sacred["material"] as Material if cat_sacred.get("material", null) != null else _shared_foliage_mat
			_catalog_loaded_ids["sacred_tree"] = str(cat_sacred["entry_id"])
			_catalog_uses_direct_mesh["sacred_tree"] = true
		else:
			_catalog_uses_direct_mesh["sacred_tree"] = false

		var cat_sacred_shrine: Dictionary = _try_load_catalog_pool_mesh("sacred_tree_shrine")
		if bool(cat_sacred_shrine.get("ok", false)):
			_scatter_meshes["sacred_tree_shrine"] = cat_sacred_shrine["mesh"] as Mesh
			_scatter_materials["sacred_tree_shrine"] = cat_sacred_shrine["material"] as Material if cat_sacred_shrine.get("material", null) != null else _shared_foliage_mat
			_catalog_loaded_ids["sacred_tree_shrine"] = str(cat_sacred_shrine["entry_id"])
			_catalog_uses_direct_mesh["sacred_tree_shrine"] = true
		else:
			_catalog_uses_direct_mesh["sacred_tree_shrine"] = false

		var cat_ore: Dictionary = _try_load_catalog_pool_mesh("mineral_vein")
		if bool(cat_ore.get("ok", false)):
			_scatter_meshes["mineral_vein"] = cat_ore["mesh"] as Mesh
			_scatter_materials["mineral_vein"] = cat_ore["material"] as Material if cat_ore.get("material", null) != null else _shared_crystal_mat
			_catalog_loaded_ids["mineral_vein"] = str(cat_ore["entry_id"])
			_catalog_uses_direct_mesh["mineral_vein"] = true
		else:
			_scatter_meshes["mineral_vein"] = _build_sculpted_mineral_vein_mesh()
			_scatter_materials["mineral_vein"] = _shared_crystal_mat
			_catalog_uses_direct_mesh["mineral_vein"] = false

		for ruin_key: String in ["ruin_aqueduct", "ruin_shrine", "ruin_sea_arch", "ruin_colonnade", "ruin_field_wall", "ruin_waterfall_pool"]:
			var cat_r: Dictionary = _try_load_catalog_pool_mesh(ruin_key)
			if bool(cat_r.get("ok", false)):
				_scatter_meshes[ruin_key] = cat_r["mesh"] as Mesh
				_scatter_materials[ruin_key] = cat_r["material"] as Material if cat_r.get("material", null) != null else _shared_rock_mat
				_catalog_loaded_ids[ruin_key] = str(cat_r["entry_id"])
				_catalog_uses_direct_mesh[ruin_key] = true
			else:
				_catalog_uses_direct_mesh[ruin_key] = false


func _normalize_capital_rects(raw_rects: Array) -> Array:
	var out: Array = []
	for idx: int in range(raw_rects.size()):
		var item: Variant = raw_rects[idx]
		if item is Dictionary:
			var d: Dictionary = item as Dictionary
			var has_min: bool = d.has("min_x") and d.has("max_x") and d.has("min_z") and d.has("max_z")
			var has_xy: bool = d.has("x_min") and d.has("x_max") and d.has("z_min") and d.has("z_max")
			if has_min or has_xy:
				var x0: float = float(d["min_x"]) if has_min else float(d["x_min"])
				var x1: float = float(d["max_x"]) if has_min else float(d["x_max"])
				var z0: float = float(d["min_z"]) if has_min else float(d["z_min"])
				var z1: float = float(d["max_z"]) if has_min else float(d["z_max"])
				out.append({
					"id": str(d.get("id", "capital_rect_%d" % idx)),
					"min_x": minf(x0, x1),
					"max_x": maxf(x0, x1),
					"min_z": minf(z0, z1),
					"max_z": maxf(z0, z1),
					"y": float(d.get("y", d.get("top_y", 0.0))),
				})
		elif item is Rect2:
			var r: Rect2 = item as Rect2
			out.append({
				"id": "capital_rect_%d" % idx,
				"min_x": r.position.x,
				"max_x": r.position.x + r.size.x,
				"min_z": r.position.y,
				"max_z": r.position.y + r.size.y,
				"y": 0.0,
			})
	return out


func _hydrate_all_dioramas(
	raw_dioramas: Array,
	hydrator: RefCounted,
	enable_collision: bool
) -> void:
	for raw_v: Variant in raw_dioramas:
		if not (raw_v is Dictionary):
			continue
		var d: Dictionary = (raw_v as Dictionary).duplicate(true)
		var did: String = str(d.get("id", ""))
		var archetype: String = str(d.get("archetype", ""))
		var world_pos: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(d.get("yaw", 0.0))
		var radius_m: float = float(d.get("radius_m", 18.0))
		var stamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary

		var dio_node: Node3D = Node3D.new()
		dio_node.name = "Diorama_%s" % did
		dio_node.transform = Transform3D(Basis(Vector3.UP, yaw), world_pos)
		dio_node.set_meta("diorama_id", did)
		dio_node.set_meta("archetype", archetype)
		dio_node.set_meta("biome", str(d.get("biome", "")))
		dio_node.set_meta("radius_m", radius_m)
		_dioramas_root.add_child(dio_node)
		_diorama_nodes[did] = dio_node

		# 1. Sculpted stratified terrain stamp ArrayMesh + Jolt ConcavePolygonShape3D
		_attach_terrain_stamp_mesh(dio_node, did, archetype, world_pos, yaw, stamp, enable_collision)

		# 2. Archetype-specific sculpted geological & architectural ArrayMesh centerpiece
		_attach_archetype_sculpted_geometry(dio_node, archetype, radius_m, enable_collision)

		# 3. Hydrate real catalog `.glb` prop anchors via SeedAssetHydrator
		var hydrated_props: Array = []
		var prop_anchors: Array = d.get("prop_anchors", []) as Array
		for pa_v: Variant in prop_anchors:
			if not (pa_v is Dictionary):
				continue
			var pa: Dictionary = pa_v as Dictionary
			var orig_asset_id: String = str(pa.get("asset_id", ""))
			var role_s: String = str(pa.get("role", ""))
			var upgrade_key: String = "%s::%s" % [archetype, role_s]
			var upgraded_id: String = str(BOOT_ARCHETYPE_CATALOG_UPGRADES.get(upgrade_key, ""))
			var asset_id: String = _resolve_preferred_diorama_asset(upgraded_id, orig_asset_id) if not upgraded_id.is_empty() else orig_asset_id
			var anchor_id: String = str(pa.get("anchor_id", asset_id))
			var local_pos: Vector3 = pa.get("local_pos", Vector3.ZERO) as Vector3
			var local_yaw: float = float(pa.get("local_yaw", 0.0))
			var sc: float = clampf(float(pa.get("scale", 1.0)), 0.25, 2.5)
			if asset_id != orig_asset_id:
				sc = clampf(sc, 0.85, 1.15)
			var local_xform: Transform3D = Transform3D(Basis(Vector3.UP, local_yaw), local_pos)

			var h_opts: Dictionary = {
				"node_name": "%s_%s" % [anchor_id, asset_id],
				"collision": enable_collision,
				"visual_scale": Vector3(sc, sc, sc),
				"as_creature": bool(pa.get("as_creature", false)),
			}
			var hres: Dictionary = hydrator.call("hydrate_asset", asset_id, dio_node, local_xform, h_opts) as Dictionary
			var h_src: String = str(hres.get("hydrated_from", "fallback"))
			_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
			_diorama_glb_prop_count += 1

			var pnode: Node3D = hres.get("node", null) as Node3D
			var interact_kind: String = str(pa.get("interact_kind", ""))
			if pnode != null and is_instance_valid(pnode):
				pnode.set_meta("diorama_prop_anchor", true)
				pnode.set_meta("prop_anchor_id", anchor_id)
				pnode.set_meta("prop_local_pos", local_pos)
				if not interact_kind.is_empty():
					pnode.set_meta("interactable_id", "%s_%s" % [did, anchor_id])
					pnode.set_meta("interactable_kind", interact_kind)
					pnode.set_meta("interactable_label", str(pa.get("interact_label", anchor_id)))
					pnode.set_meta("interactable_hint", str(pa.get("interact_hint", "[E] 交互")))
					pnode.set_meta("diorama_id", did)
					pnode.set_meta("anchor_id", anchor_id)

			hydrated_props.append({
				"anchor_id": anchor_id,
				"asset_id": asset_id,
				"role": role_s,
				"hydrated_from": h_src,
				"ok": bool(hres.get("ok", false)),
			})

		# 4. Register dynamic runtime fluid sources (dry carved basins -> zero static water!)
		var raw_fluids: Array = d.get("fluid_sources", []) as Array
		for fs_v: Variant in raw_fluids:
			if not (fs_v is Dictionary):
				continue
			var fs: Dictionary = fs_v as Dictionary
			var local_fpos: Vector3 = fs.get("local_pos", Vector3.ZERO) as Vector3
			var local_fdir: Vector3 = fs.get("flow_dir", Vector3.DOWN) as Vector3
			var world_fpos: Vector3 = dio_node.transform * local_fpos
			var world_fdir: Vector3 = (dio_node.transform.basis * local_fdir).normalized()

			var emitter_marker: Node3D = Node3D.new()
			emitter_marker.name = "FluidSource_%s" % str(fs.get("source_id", "lip"))
			emitter_marker.position = local_fpos
			emitter_marker.set_meta("fluid_source_id", str(fs.get("source_id", "")))
			emitter_marker.set_meta("fluid_kind", str(fs.get("fluid_kind", "water")))
			emitter_marker.set_meta("flow_rate_lps", float(fs.get("flow_rate_lps", 10.0)))
			emitter_marker.set_meta("basin_capacity_l", float(fs.get("basin_capacity_l", 1000.0)))
			emitter_marker.set_meta("world_flow_dir", world_fdir)
			dio_node.add_child(emitter_marker)

			_fluid_sources.append({
				"diorama_id": did,
				"archetype": archetype,
				"source_id": str(fs.get("source_id", "")),
				"fluid_kind": str(fs.get("fluid_kind", "water")),
				"world_pos": world_fpos,
				"flow_dir": world_fdir,
				"flow_rate_lps": float(fs.get("flow_rate_lps", 10.0)),
				"basin_capacity_l": float(fs.get("basin_capacity_l", 1000.0)),
			})

		# 5. Build interactive anchors (shrine, chest, ore_vein, campfire, basin)
		var raw_inter: Array = d.get("interactables", []) as Array
		for ia_v: Variant in raw_inter:
			if not (ia_v is Dictionary):
				continue
			var ia: Dictionary = ia_v as Dictionary
			_attach_interactable_fixture(dio_node, did, archetype, ia, enable_collision)

		# 6. Register ecology spawn tags for living-world ecosystem integration
		var eco_tags: PackedStringArray = d.get("ecology_spawn_tags", PackedStringArray()) as PackedStringArray
		_ecology_spawn_zones.append({
			"diorama_id": did,
			"archetype": archetype,
			"biome": str(d.get("biome", "")),
			"world_pos": world_pos,
			"radius_m": radius_m,
			"tags": eco_tags,
		})

		d["hydrated_props"] = hydrated_props
		_dioramas.append(d)


func _hydrate_biome_scatter(
	raw_scatter: Array,
	hydrator: RefCounted,
	enable_collision: bool
) -> void:
	if FloraPolicy.owner_of(&"capital_relief_near", true, &"habitat_canopy") != &"seed_micro_landscape_runtime":
		return
	var cells: Dictionary = {}

	for item_v: Variant in raw_scatter:
		if not (item_v is Dictionary):
			continue
		var item: Dictionary = (item_v as Dictionary).duplicate(true)
		var sid: String = str(item.get("id", ""))
		var kind: String = str(item.get("kind", "boulder_cluster"))
		var asset_id: String = str(item.get("asset_id", ""))
		var has_real_glb: bool = bool(item.get("has_real_glb", false))
		var wpos: Vector3 = item.get("world_pos", Vector3.ZERO) as Vector3
		var yaw: float = float(item.get("yaw", 0.0))
		var sc: float = clampf(float(item.get("scale", 1.0)), 0.25, 2.5)
		var tint: Color = item.get("tint", Color(0.6, 0.6, 0.55, 1.0)) as Color
		var biome_s: String = str(item.get("biome", "wildflower_meadow"))
		var pzone: StringName = FloraPolicy.zone_at(Vector2(wpos.x, wpos.z), {"biome": biome_s, "elevation_m": wpos.y})
		var is_coastal_pt: bool = FloraPolicy.is_coastal_biome_or_zone(StringName(biome_s), pzone) \
			or (is_finite(wpos.y) and wpos.y < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M)
		if not asset_id.is_empty():
			if not FloraPolicy.admit(StringName(asset_id), StringName(biome_s), pzone, &"landmark_tree", wpos.y):
				asset_id = FloraPolicy.resolve_admitted_species(StringName(asset_id), StringName(biome_s), pzone, &"landmark_tree", wpos.y)
				item["asset_id"] = asset_id

		if has_real_glb and not asset_id.is_empty():
			var xform: Transform3D = Transform3D(Basis(Vector3.UP, yaw), wpos)
			var hres: Dictionary = hydrator.call("hydrate_asset", asset_id, _scatter_root, xform, {
				"node_name": sid,
				"collision": enable_collision,
				"visual_scale": Vector3(sc, sc, sc),
			}) as Dictionary
			var h_src: String = str(hres.get("hydrated_from", "fallback"))
			_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
			_scatter_glb_count += 1
			item["hydrated_from"] = h_src
			var prop: Node3D = hres.get("node", null) as Node3D
			if prop != null:
				prop.hide()
				prop.set_meta("scatter_item_id", sid)
				_scatter_props.append({"node": prop, "groups": hres.get("lod_nodes", {}), "lod": -1})
		elif kind in SCATTER_BATCH_KINDS:
			var batch_key: String = kind
			if kind == "landmark_tree" and is_coastal_pt and _scatter_meshes.has("landmark_tree_coastal"):
				batch_key = "landmark_tree_coastal"
			var xf: Transform3D = Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3(sc, sc, sc)), wpos)
			var cell := Vector2i(floori(wpos.x / SCATTER_BATCH_SIZE_M), floori(wpos.z / SCATTER_BATCH_SIZE_M))
			if not cells.has(cell):
				cells[cell] = {}
			var kinds: Dictionary = cells[cell]
			if not kinds.has(batch_key):
				kinds[batch_key] = []
			(kinds[batch_key] as Array).append({"id": sid, "xform": xf, "color": tint, "kind": kind})
			item["hydrated_from"] = "sculpted_multimesh"
		_scatter_items.append(item)

	for cell: Vector2i in cells:
		var kinds: Dictionary = cells[cell]
		for mesh_key: String in kinds:
			var entries: Array = kinds[mesh_key]
			var logic_kind: String = "landmark_tree" if mesh_key == "landmark_tree_coastal" else mesh_key
			_create_scatter_batch(mesh_key, logic_kind, cell, entries)
			# The procedural fallback has a separate trunk and canopy with the same placements.
			if mesh_key == "landmark_tree" and _scatter_meshes.has("landmark_tree_trunk"):
				_create_scatter_batch("landmark_tree_trunk", logic_kind, cell, entries)
			_scatter_multimesh_count += entries.size()


## Populates batched roadside & bridgehead verge flora clusters (multi-height shrubs,
## ferns, wildflowers, moss boulders, and grouped canopy groves) using
## `SeedWildernessComposition.plan_road_verge_clusters` and strictly filtered via
## `SeedFloraPolicy.admit(...)`. Batches instances by `(layer, entry_id)` into shared
## MultiMeshInstance3D nodes under `_verge_root` (cleaned up on `clear_world()`).
func populate_road_verge_ecology(
	road_sections: Array,
	river_sections: Array = [],
	world_seed: int = 20261221,
	biome: StringName = &"wildflower_meadow",
	ground_sampler: Callable = Callable()
) -> Dictionary:
	if FloraPolicy.owner_of(&"capital_relief_near", true, &"understory") != &"seed_micro_landscape_runtime":
		return {"ok": false, "reason": "not_owner", "cluster_count": 0, "batch_count": 0}
	if _verge_root != null and is_instance_valid(_verge_root):
		if _verge_root.get_parent() == self:
			remove_child(_verge_root)
		_verge_root.free()
	_verge_root = Node3D.new()
	_verge_root.name = "RoadVergeEcology"
	add_child(_verge_root)
	_verge_cluster_count = 0

	_ensure_shared_resources()
	var biome_str: String = String(biome)
	var planned: Array[Dictionary] = WildernessPlan.plan_road_verge_clusters(
		road_sections,
		river_sections,
		world_seed,
		func(_pt: Vector2) -> String: return biome_str
	)
	var grouped: Dictionary = {}  # entry_id -> Array[Dictionary]
	var bridgehead_count: int = 0
	for rec: Dictionary in planned:
		var eid: String = str(rec.get("entry_id", ""))
		var lyr_sn: StringName = rec.get("layer", &"understory") as StringName
		var pzone: StringName = rec.get("zone", &"evergreen_temperate") as StringName
		var pt2: Vector2 = rec["point"] as Vector2
		var gy: float = 0.0
		if ground_sampler.is_valid():
			var sample_v: Variant = ground_sampler.call(pt2.x, pt2.y)
			if sample_v is Dictionary:
				var sd: Dictionary = sample_v as Dictionary
				if not bool(sd.get("ok", true)):
					continue
				gy = float(sd.get("height_m", sd.get("y", 0.0)))
			elif sample_v is float or sample_v is int:
				gy = float(sample_v)
		if not FloraPolicy.admit(StringName(eid), biome, pzone, lyr_sn, gy):
			eid = FloraPolicy.resolve_admitted_species(StringName(eid), biome, pzone, lyr_sn, gy)
			if not FloraPolicy.admit(StringName(eid), biome, pzone, lyr_sn, gy):
				continue
		var yaw: float = float(rec.get("yaw", 0.0))
		var sc: float = float(rec.get("scale", 1.0))
		var embed: float = 0.22 if lyr_sn == &"canopy" else (0.12 if lyr_sn == &"understory" else 0.05)
		var xf := Transform3D(Basis(Vector3.UP, yaw).scaled(Vector3.ONE * sc), Vector3(pt2.x, gy - embed, pt2.y))
		var is_coastal_verge: bool = FloraPolicy.is_coastal_biome_or_zone(biome, pzone) \
			or (is_finite(gy) and gy < FloraPolicy.COASTAL_INTERTIDAL_ELEVATION_M)
		var pool_key: String = ("landmark_tree_coastal" if (is_coastal_verge and _scatter_meshes.has("landmark_tree_coastal")) else "landmark_tree") if lyr_sn == &"canopy" else ("boulder_cluster" if eid.contains("boulder") else "wildflower_patch")
		var bucket_key: String = "%s::%s" % [pool_key, eid]
		if not grouped.has(bucket_key):
			grouped[bucket_key] = {"pool_key": pool_key, "entry_id": eid, "layer": String(lyr_sn), "xforms": []}
		(grouped[bucket_key]["xforms"] as Array).append(xf)
		_verge_cluster_count += 1
		if bool(rec.get("is_bridgehead", false)):
			bridgehead_count += 1

	var batch_count: int = 0
	for bkey_v: Variant in grouped.keys():
		var bucket: Dictionary = grouped[bkey_v] as Dictionary
		var xforms: Array = bucket["xforms"] as Array
		if xforms.is_empty():
			continue
		var pool_key: String = str(bucket["pool_key"])
		var eid: String = str(bucket["entry_id"])
		var mesh: Mesh = _scatter_meshes.get(pool_key, null) as Mesh
		var mat: Material = _scatter_materials.get(pool_key, null) as Material
		if mesh == null:
			continue
		var mm := MultiMesh.new()
		mm.transform_format = MultiMesh.TRANSFORM_3D
		mm.mesh = mesh
		mm.instance_count = xforms.size()
		var aabb := AABB()
		var mesh_aabb: AABB = mesh.get_aabb()
		for i: int in range(xforms.size()):
			var xf: Transform3D = xforms[i] as Transform3D
			mm.set_instance_transform(i, xf)
			var b: AABB = xf * mesh_aabb
			aabb = b if i == 0 else aabb.merge(b)
		mm.custom_aabb = aabb
		var mmi := MultiMeshInstance3D.new()
		mmi.name = "Verge_%s" % eid
		mmi.multimesh = mm
		if mat != null:
			mmi.material_override = mat
		mmi.set_meta("entry_id", eid)
		mmi.set_meta("verge_layer", str(bucket["layer"]))
		mmi.set_meta("instance_transforms", xforms)
		mmi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if pool_key in ["landmark_tree", "landmark_tree_coastal"] else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		_verge_root.add_child(mmi)
		batch_count += 1

	return {
		"ok": true,
		"cluster_count": _verge_cluster_count,
		"bridgehead_count": bridgehead_count,
		"batch_count": batch_count,
	}


func _create_scatter_batch(mesh_key: String, kind: String, cell: Vector2i, entries: Array) -> void:
	var mesh: Mesh = _scatter_meshes[mesh_key] as Mesh
	var origin := Vector3(cell.x * SCATTER_BATCH_SIZE_M, 0.0, cell.y * SCATTER_BATCH_SIZE_M)
	var variants: Dictionary = _scatter_catalog_lods.get(mesh_key, {})
	var mesh_bounds: AABB = mesh.get_aabb()
	for variant_data: Dictionary in variants.values():
		var variant_mesh: Mesh = variant_data["mesh"] as Mesh
		mesh_bounds = mesh_bounds.merge(variant_mesh.get_aabb())

	var mm := MultiMesh.new()
	mm.transform_format = MultiMesh.TRANSFORM_3D
	mm.use_colors = not bool(_catalog_uses_direct_mesh.get(mesh_key, false))
	mm.mesh = mesh
	mm.instance_count = entries.size()
	var xforms: Array[Transform3D] = []
	var colors := PackedFloat32Array()
	var ids := PackedStringArray()
	var batch_bounds := AABB()
	for i: int in range(entries.size()):
		var entry: Dictionary = entries[i]
		var xf: Transform3D = entry["xform"]
		xf.origin -= origin
		mm.set_instance_transform(i, xf)
		xforms.append(xf)
		ids.append(str(entry["id"]))
		var inst_bounds: AABB = xf * mesh_bounds
		batch_bounds = inst_bounds if i == 0 else batch_bounds.merge(inst_bounds)
		if mm.use_colors:
			var tint: Color = Color.WHITE if mesh_key == "landmark_tree_trunk" else entry["color"] as Color
			mm.set_instance_color(i, tint)
			colors.append_array(PackedFloat32Array([tint.r, tint.g, tint.b, tint.a]))
	mm.custom_aabb = batch_bounds

	var node := MultiMeshInstance3D.new()
	node.name = "Scatter_%s_%d_%d" % [mesh_key, cell.x, cell.y]
	node.position = origin
	node.multimesh = mm
	node.material_override = _scatter_materials[mesh_key] as Material
	node.visibility_range_end = SCATTER_BATCH_RANGE_M * _scatter_range_scale
	node.visibility_range_end_margin = SCATTER_RANGE_MARGIN_M
	node.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	node.hide()
	# Snapshots and geometry probes recover the exact transforms even on the dummy renderer.
	node.set_meta("instance_transforms", xforms)
	if mm.use_colors:
		node.set_meta("instance_colors_rgba", colors)
	node.set_meta("scatter_item_ids", ids)
	node.set_meta("scatter_kind", kind)
	node.set_meta("scatter_primary_part", mesh_key == kind)
	node.set_meta("scatter_catalog_id", str(_catalog_loaded_ids.get(mesh_key, "")))
	_scatter_root.add_child(node)
	_scatter_batches.append({"node": node, "mesh_key": mesh_key, "xforms": xforms, "lod": -1})


func _update_scatter_view(world_pos: Vector3, quality_changed: bool = false) -> void:
	if _habitat_v5_configured or _scatter_items.is_empty() or not world_pos.is_finite() or not is_inside_tree():
		return
	if not quality_changed and _scatter_view_position.distance_squared_to(world_pos) < 1.0:
		return
	_scatter_view_position = world_pos
	var batch_range: float = SCATTER_BATCH_RANGE_M * _scatter_range_scale
	var prop_range: float = SCATTER_PROP_RANGE_M * _scatter_range_scale
	for batch: Dictionary in _scatter_batches:
		var node: MultiMeshInstance3D = batch["node"] as MultiMeshInstance3D
		if quality_changed:
			node.visibility_range_end = batch_range
		var node_xf: Transform3D = node.global_transform
		var dist_sq: float = INF
		for xf: Transform3D in batch["xforms"]:
			dist_sq = minf(dist_sq, world_pos.distance_squared_to(node_xf * xf.origin))
		var previous_lod: int = int(batch["lod"])
		var wanted_lod: int = _scatter_lod(sqrt(dist_sq), batch_range, previous_lod)
		if wanted_lod != previous_lod:
			batch["lod"] = wanted_lod
			node.visible = wanted_lod >= 0
			if wanted_lod >= 0:
				_apply_scatter_batch_lod(node, str(batch["mesh_key"]), wanted_lod)

	for record: Dictionary in _scatter_props:
		var prop: Node3D = record["node"] as Node3D
		if not is_instance_valid(prop):
			continue
		var previous_lod: int = int(record["lod"])
		var wanted_lod: int = _scatter_lod(world_pos.distance_to(prop.global_position), prop_range, previous_lod)
		if wanted_lod != previous_lod:
			record["lod"] = wanted_lod
			prop.visible = wanted_lod >= 0
			if wanted_lod >= 0:
				_apply_scatter_prop_lod(record["groups"], wanted_lod)


func _scatter_lod(distance_m: float, view_range_m: float, previous_lod: int) -> int:
	if distance_m > view_range_m + (SCATTER_RANGE_MARGIN_M if previous_lod >= 0 else 0.0):
		return -1
	if distance_m <= SCATTER_LOD0_RANGE_M + (SCATTER_LOD_MARGIN_M if previous_lod == 0 else 0.0):
		return 0
	if distance_m <= SCATTER_LOD1_RANGE_M + (SCATTER_LOD_MARGIN_M if previous_lod in [0, 1] else 0.0):
		return 1
	return 2


func _apply_scatter_batch_lod(node: MultiMeshInstance3D, mesh_key: String, wanted_lod: int) -> void:
	var lod: int = wanted_lod
	var variants: Dictionary = _scatter_catalog_lods.get(mesh_key, {})
	while lod > 0 and not variants.has(lod):
		lod -= 1
	var variant_data: Dictionary = variants.get(lod, {})
	node.multimesh.mesh = variant_data.get("mesh", _scatter_meshes[mesh_key]) as Mesh
	node.material_override = variant_data.get("material", _scatter_materials[mesh_key]) as Material
	node.set_meta("lod_level", lod)


func _apply_scatter_prop_lod(groups: Dictionary, wanted_lod: int) -> void:
	var lod: int = wanted_lod
	while lod > 0 and (groups.get(lod, []) as Array).is_empty():
		lod -= 1
	while lod < 2 and (groups.get(lod, []) as Array).is_empty():
		lod += 1
	for index: int in groups:
		for part: Node3D in groups[index]:
			if is_instance_valid(part):
				part.visible = index == lod


# ==============================================================================
# Stepped Stratified Voxel-Rock Ledges (TerrainStampMesh) & Archetype Landforms
# Bound to seed_terrain_triplanar_pbr.gdshader — ZERO smooth grey clay mounds!
# ==============================================================================

func _stamp_corner_ao(y_top: float, h_side1: float, h_side2: float, h_diag: float) -> float:
	var occ: int = 0
	if h_side1 > y_top + 0.20:
		occ += 1
	if h_side2 > y_top + 0.20:
		occ += 1
	if h_diag > y_top + 0.20 and occ < 2:
		occ += 1
	match occ:
		0:
			return 1.0
		1:
			return 0.88
		2:
			return 0.76
		_:
			return 0.66


func _push_stamp_quad(
	pos: PackedVector3Array,
	nrm: PackedVector3Array,
	col: PackedColorArray,
	indices: PackedInt32Array,
	col_faces: PackedVector3Array,
	enable_collision: bool,
	v0: Vector3,
	v1: Vector3,
	v2: Vector3,
	v3: Vector3,
	n: Vector3,
	c0: Color,
	c1: Color,
	c2: Color,
	c3: Color
) -> void:
	var base: int = pos.size()
	pos.append(v0)
	pos.append(v1)
	pos.append(v2)
	pos.append(v3)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	col.append(c0)
	col.append(c1)
	col.append(c2)
	col.append(c3)
	indices.append(base)
	indices.append(base + 1)
	indices.append(base + 2)
	indices.append(base)
	indices.append(base + 2)
	indices.append(base + 3)
	if enable_collision:
		col_faces.append(v0)
		col_faces.append(v1)
		col_faces.append(v2)
		col_faces.append(v0)
		col_faces.append(v2)
		col_faces.append(v3)


func _attach_terrain_stamp_mesh(
	parent: Node3D,
	diorama_id: String,
	archetype: String,
	world_pos: Vector3,
	yaw: float,
	stamp: Dictionary,
	enable_collision: bool
) -> void:
	var outer_r: float = clampf(float(stamp.get("outer_radius_m", 22.0)), 10.0, 36.0)
	var grid_n: int = clampi(int(round((outer_r * 2.0) / 1.5)), 14, 24)
	var step_m: float = (outer_r * 2.0) / float(grid_n)
	var pad_stride: int = grid_n + 2

	var heights: PackedFloat32Array = PackedFloat32Array()
	heights.resize(pad_stride * pad_stride)
	var active_cells: PackedByteArray = PackedByteArray()
	active_cells.resize(pad_stride * pad_stride)
	var mat_keys: Array[String] = []
	mat_keys.resize(pad_stride * pad_stride)
	var dry_flags: PackedByteArray = PackedByteArray()
	dry_flags.resize(pad_stride * pad_stride)

	var cos_y: float = cos(yaw)
	var sin_y: float = sin(yaw)
	var r_lim_sq: float = outer_r * outer_r * 1.02

	for pz: int in range(pad_stride):
		var lz: float = -outer_r + (float(pz - 1) + 0.5) * step_m
		for px: int in range(pad_stride):
			var lx: float = -outer_r + (float(px - 1) + 0.5) * step_m
			var idx: int = pz * pad_stride + px
			var r_sq: float = lx * lx + lz * lz
			var inside_disk: bool = (px >= 1 and px <= grid_n and pz >= 1 and pz <= grid_n and r_sq <= r_lim_sq)
			active_cells[idx] = 1 if inside_disk else 0

			var wx: float = world_pos.x + lx * cos_y + lz * sin_y
			var wz: float = world_pos.z - lx * sin_y + lz * cos_y
			var s: Dictionary = sample_terrain_delta(wx, wz)
			var dy: float = float(s.get("delta_y_m", 0.0))
			var fw: float = float(s.get("flatten_weight", 0.0))
			var ft: float = float(s.get("flatten_target_y_m", world_pos.y)) - world_pos.y
			var raw_local_y: float = lerpf(0.0, ft, fw) + dy

			var r_norm: float = sqrt(r_sq) / maxf(outer_r, 1.0)
			if r_norm > 0.84:
				raw_local_y -= clampf((r_norm - 0.84) / 0.16, 0.0, 1.0) * 0.55

			# Crisp 0.5m stratified geological voxel ledge quantization (zero smooth clay blobs!)
			heights[idx] = round(raw_local_y * 2.0) * 0.5
			mat_keys[idx] = str(s.get("material_key", ""))
			dry_flags[idx] = 1 if bool(s.get("is_dry_basin", false)) else 0

	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var col_faces: PackedVector3Array = PackedVector3Array()
	var skirt_drop_m: float = 1.25

	for iz: int in range(grid_n):
		var pz: int = iz + 1
		var z0: float = -outer_r + float(iz) * step_m
		var z1: float = z0 + step_m
		for ix: int in range(grid_n):
			var px: int = ix + 1
			var idx: int = pz * pad_stride + px
			if active_cells[idx] == 0:
				continue

			var x0: float = -outer_r + float(ix) * step_m
			var x1: float = x0 + step_m
			var y_top: float = heights[idx]

			var h_w: float = heights[idx - 1] if active_cells[idx - 1] == 1 else (y_top - skirt_drop_m)
			var h_e: float = heights[idx + 1] if active_cells[idx + 1] == 1 else (y_top - skirt_drop_m)
			var h_n: float = heights[idx - pad_stride] if active_cells[idx - pad_stride] == 1 else (y_top - skirt_drop_m)
			var h_s: float = heights[idx + pad_stride] if active_cells[idx + pad_stride] == 1 else (y_top - skirt_drop_m)
			var h_nw: float = heights[idx - pad_stride - 1] if active_cells[idx - pad_stride - 1] == 1 else y_top
			var h_ne: float = heights[idx - pad_stride + 1] if active_cells[idx - pad_stride + 1] == 1 else y_top
			var h_sw: float = heights[idx + pad_stride - 1] if active_cells[idx + pad_stride - 1] == 1 else y_top
			var h_se: float = heights[idx + pad_stride + 1] if active_cells[idx + pad_stride + 1] == 1 else y_top

			var max_step: float = maxf(
				maxf(absf(y_top - h_w), absf(y_top - h_e)),
				maxf(absf(y_top - h_n), absf(y_top - h_s))
			)
			var top_base: Color = _stamp_strata_color(archetype, mat_keys[idx], y_top, clampf(max_step * 0.14, 0.0, 0.45), dry_flags[idx] == 1)
			var riser_base: Color = _stamp_strata_color(archetype, mat_keys[idx], y_top - 0.5, 0.92, dry_flags[idx] == 1)

			var ao0: float = _stamp_corner_ao(y_top, h_w, h_n, h_nw)
			var ao1: float = _stamp_corner_ao(y_top, h_e, h_n, h_ne)
			var ao2: float = _stamp_corner_ao(y_top, h_e, h_s, h_se)
			var ao3: float = _stamp_corner_ao(y_top, h_w, h_s, h_sw)

			var c0: Color = Color(clampf(top_base.r * ao0, 0.0, 1.0), clampf(top_base.g * ao0, 0.0, 1.0), clampf(top_base.b * ao0, 0.0, 1.0), 1.0)
			var c1: Color = Color(clampf(top_base.r * ao1, 0.0, 1.0), clampf(top_base.g * ao1, 0.0, 1.0), clampf(top_base.b * ao1, 0.0, 1.0), 1.0)
			var c2: Color = Color(clampf(top_base.r * ao2, 0.0, 1.0), clampf(top_base.g * ao2, 0.0, 1.0), clampf(top_base.b * ao2, 0.0, 1.0), 1.0)
			var c3: Color = Color(clampf(top_base.r * ao3, 0.0, 1.0), clampf(top_base.g * ao3, 0.0, 1.0), clampf(top_base.b * ao3, 0.0, 1.0), 1.0)

			# Horizontal stepped voxel ledge top quad (facing +Y)
			_push_stamp_quad(
				pos, nrm, col, indices, col_faces, enable_collision,
				Vector3(x0, y_top, z0), Vector3(x1, y_top, z0), Vector3(x1, y_top, z1), Vector3(x0, y_top, z1),
				Vector3.UP, c0, c1, c2, c3
			)

			var lip_c: Color = top_base.lerp(riser_base, 0.52)
			var foot_c: Color = riser_base.darkened(0.16)

			# Vertical stratified rock risers wherever neighbor steps down
			if y_top > h_w + 0.04:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x0, y_top, z0), Vector3(x0, y_top, z1), Vector3(x0, h_w, z1), Vector3(x0, h_w, z0),
					Vector3.LEFT, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_e + 0.04:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x1, y_top, z1), Vector3(x1, y_top, z0), Vector3(x1, h_e, z0), Vector3(x1, h_e, z1),
					Vector3.RIGHT, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_n + 0.04:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x1, y_top, z0), Vector3(x0, y_top, z0), Vector3(x0, h_n, z0), Vector3(x1, h_n, z0),
					Vector3.FORWARD, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_s + 0.04:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x0, y_top, z1), Vector3(x1, y_top, z1), Vector3(x1, h_s, z1), Vector3(x0, h_s, z1),
					Vector3.BACK, lip_c, lip_c, foot_c, foot_c
				)

	if indices.is_empty():
		return

	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _shared_terrain_mat)

	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = "TerrainStampMesh_%s" % diorama_id
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	_sculpted_mesh_count += 1

	if enable_collision and not col_faces.is_empty():
		var body: StaticBody3D = StaticBody3D.new()
		body.name = "TerrainStampCollider"
		var cshape: CollisionShape3D = CollisionShape3D.new()
		var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
		concave.backface_collision = true
		concave.set_faces(col_faces)
		cshape.shape = concave
		body.add_child(cshape)
		parent.add_child(body)


func _stamp_strata_color(
	archetype: String,
	mat_key: String,
	local_y: float,
	slope_steep: float,
	is_dry_basin: bool
) -> Color:
	var strata_band: float = sin(local_y * 2.6) * 0.055
	var base: Color
	if is_dry_basin or mat_key == "river_gravel":
		base = Color(0.36, 0.39, 0.38, 1.0)
	elif mat_key == "sand":
		base = Color(0.76, 0.68, 0.50, 1.0)
	elif mat_key == "basalt":
		base = Color(0.24, 0.26, 0.30, 1.0)
	elif mat_key == "crystal_vein":
		base = Color(0.28, 0.34, 0.40, 1.0)
	elif mat_key == "limestone":
		base = Color(0.70, 0.65, 0.54, 1.0)
	elif mat_key == "ashlar" or mat_key == "moss_ashlar" or mat_key == "flagstone":
		base = Color(0.54, 0.55, 0.50, 1.0)
	elif mat_key == "meadow_soil" or mat_key == "meadow_terrace":
		base = Color(0.35, 0.52, 0.28, 1.0)
	elif archetype == "bandit_watch_crag":
		base = Color(0.56, 0.43, 0.31, 1.0)
	else:
		base = Color(0.46, 0.49, 0.42, 1.0)

	if slope_steep > 0.28:
		var rock_strata: Color = Color(0.38 + strata_band, 0.36 + strata_band, 0.34 + strata_band, 1.0)
		base = base.lerp(rock_strata, clampf(slope_steep * 1.4, 0.0, 0.85))
	else:
		base = Color(
			clampf(base.r + strata_band * 0.5, 0.0, 1.0),
			clampf(base.g + strata_band * 0.5, 0.0, 1.0),
			clampf(base.b + strata_band * 0.5, 0.0, 1.0),
			1.0
		)
	return base


func _attach_archetype_sculpted_geometry(
	parent: Node3D,
	archetype: String,
	radius_m: float,
	enable_collision: bool
) -> void:
	var geo_root: Node3D = Node3D.new()
	geo_root.name = "ArchetypeSculptedFeatures"
	parent.add_child(geo_root)

	match archetype:
		"waterfall_plunge_gorge":
			var cliff_mesh: ArrayMesh = _build_waterfall_amphitheater_lip_mesh()
			_spawn_sculpted_mesh(geo_root, "WaterfallCliffLip", cliff_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			_spawn_optional_catalog_ruin_accent(geo_root, "CatalogWaterfallPool", "ruin_waterfall_pool", Transform3D(Basis.IDENTITY, Vector3(0.0, 0.0, 2.2)))
		"ancient_aqueduct_ruin_crossing":
			if not _spawn_optional_catalog_ruin_accent(geo_root, "CatalogAqueductPier", "ruin_aqueduct", Transform3D.IDENTITY):
				var aq_mesh: ArrayMesh = _build_aqueduct_ruin_arches_mesh()
				_spawn_sculpted_mesh(geo_root, "AqueductBrokenArches", aq_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
		"wayside_shrine_grove":
			var torii_mesh: ArrayMesh = _build_shrine_torii_and_steps_mesh()
			_spawn_sculpted_mesh(geo_root, "ShrineToriiAndSteps", torii_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			_spawn_optional_catalog_ruin_accent(geo_root, "CatalogShrineWayshrine", "ruin_shrine", Transform3D(Basis.IDENTITY, Vector3(3.4, 0.35, 1.8)))
			var tree_xf: Transform3D = Transform3D(Basis.IDENTITY.scaled(Vector3(1.55, 1.65, 1.55)), Vector3(-6.4, 0.4, -3.5))
			var shrine_pos: Vector3 = parent.position
			var shrine_zone: String = String(FloraPolicy.zone_at(Vector2(shrine_pos.x, shrine_pos.z), {"biome": "whispering_forest", "elevation_m": shrine_pos.y}))
			var sac_key: String = "sacred_tree_shrine" if (shrine_zone == "silverwood_shrine" and bool(_catalog_uses_direct_mesh.get("sacred_tree_shrine", false)) and _scatter_meshes.has("sacred_tree_shrine")) else "sacred_tree"
			if bool(_catalog_uses_direct_mesh.get(sac_key, false)) and _scatter_meshes.has(sac_key):
				var sac_mesh: Mesh = _scatter_meshes[sac_key] as Mesh
				var sac_mat: Material = _scatter_materials.get(sac_key, _shared_foliage_mat) as Material
				var sac_mi: MeshInstance3D = MeshInstance3D.new()
				sac_mi.name = "AncientSacredTree"
				sac_mi.mesh = sac_mesh
				sac_mi.material_override = sac_mat
				sac_mi.transform = tree_xf
				sac_mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
				geo_root.add_child(sac_mi)
				_sculpted_mesh_count += 1
			else:
				var trunk_mesh: ArrayMesh = _build_sculpted_landmark_tree_trunk_mesh()
				var canopy_mesh: ArrayMesh = _build_sculpted_landmark_tree_canopy_mesh()
				_spawn_sculpted_mesh(geo_root, "AncientSacredTreeTrunk", trunk_mesh, _shared_bark_mat, tree_xf, enable_collision)
				_spawn_sculpted_mesh(geo_root, "AncientSacredTreeCanopy", canopy_mesh, _shared_foliage_mat, tree_xf, false)
		"crystal_basalt_outcrop":
			var hex_mesh: ArrayMesh = _build_hexagonal_basalt_columns_mesh()
			_spawn_sculpted_mesh(geo_root, "HexBasaltColumns", hex_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var cry_mesh: ArrayMesh = _build_crystal_cluster_spires_mesh()
			_spawn_sculpted_mesh(geo_root, "GlowingCrystalClusters", cry_mesh, _shared_crystal_mat, Transform3D.IDENTITY, false)
		"coastal_sea_arch_cove":
			if not _spawn_optional_catalog_ruin_accent(geo_root, "CatalogCoastalSeaArch", "ruin_sea_arch", Transform3D(Basis.IDENTITY, Vector3(0.0, -0.4, -1.5))):
				var arch_mesh: ArrayMesh = _build_coastal_sea_arch_mesh()
				_spawn_sculpted_mesh(geo_root, "CoastalSeaArch", arch_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			var pier_mesh: ArrayMesh = _build_coastal_pier_ruins_mesh()
			_spawn_sculpted_mesh(geo_root, "CoastalPierPilings", pier_mesh, _shared_timber_mat, Transform3D.IDENTITY, enable_collision)
		"shepherd_terraced_hollow":
			var wall_mesh: ArrayMesh = _build_shepherd_drystone_walls_mesh(radius_m)
			_spawn_sculpted_mesh(geo_root, "DryStoneMeadowWalls", wall_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			_spawn_optional_catalog_ruin_accent(geo_root, "CatalogDryStoneWall", "ruin_field_wall", Transform3D(Basis.IDENTITY, Vector3(-5.2, 0.0, -4.5)))
			var well_mesh: ArrayMesh = _build_circular_stone_well_mesh()
			_spawn_sculpted_mesh(geo_root, "StonePastureWell", well_mesh, _shared_rock_mat, Transform3D(Basis.IDENTITY, Vector3(1.5, 0.0, 6.2)), enable_collision)
		"sunken_waystone_ring":
			var ring_mesh: ArrayMesh = _build_waystone_monolith_ring_mesh()
			_spawn_sculpted_mesh(geo_root, "MossyMonolithRing", ring_mesh, _shared_rock_mat, Transform3D.IDENTITY, enable_collision)
			_spawn_optional_catalog_ruin_accent(geo_root, "CatalogWaystoneColonnade", "ruin_colonnade", Transform3D(Basis.IDENTITY, Vector3(0.0, -0.8, -5.2)))
			var rune_mesh: ArrayMesh = _build_waystone_glyph_bands_mesh()
			_spawn_sculpted_mesh(geo_root, "WaystoneGlyphGlow", rune_mesh, _shared_crystal_mat, Transform3D.IDENTITY, false)
		"bandit_watch_crag":
			var palisade_mesh: ArrayMesh = _build_bandit_palisade_overlook_mesh()
			_spawn_sculpted_mesh(geo_root, "BanditPalisadeOverlook", palisade_mesh, _shared_timber_mat, Transform3D.IDENTITY, enable_collision)
			var barrels_mesh: ArrayMesh = _build_banded_supply_barrels_mesh()
			_spawn_sculpted_mesh(geo_root, "BanditSupplyBarrels", barrels_mesh, _shared_timber_mat, Transform3D(Basis.IDENTITY, Vector3(3.2, 4.1, 0.8)), enable_collision)


func _spawn_optional_catalog_ruin_accent(parent: Node3D, node_name: String, pool_key: String, xform: Transform3D) -> bool:
	if not bool(_catalog_uses_direct_mesh.get(pool_key, false)) or not _scatter_meshes.has(pool_key):
		return false
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = _scatter_meshes[pool_key] as Mesh
	var mat: Material = _scatter_materials.get(pool_key, _shared_rock_mat) as Material
	if mat != null:
		mi.material_override = mat
	mi.transform = xform
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	_sculpted_mesh_count += 1
	return true


func _spawn_sculpted_mesh(
	parent: Node3D,
	node_name: String,
	mesh: ArrayMesh,
	mat: Material,
	xform: Transform3D,
	enable_collision: bool
) -> MeshInstance3D:
	if mesh == null or mesh.get_surface_count() == 0:
		return null
	mesh.surface_set_material(0, mat)
	var mi: MeshInstance3D = MeshInstance3D.new()
	mi.name = node_name
	mi.mesh = mesh
	mi.transform = xform
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	parent.add_child(mi)
	_sculpted_mesh_count += 1

	if enable_collision:
		var arrays: Array = mesh.surface_get_arrays(0)
		var verts: PackedVector3Array = arrays[Mesh.ARRAY_VERTEX] as PackedVector3Array
		var idx: PackedInt32Array = arrays[Mesh.ARRAY_INDEX] as PackedInt32Array
		if not verts.is_empty() and idx.size() >= 3:
			var faces: PackedVector3Array = PackedVector3Array()
			faces.resize(idx.size())
			for i: int in range(idx.size()):
				faces[i] = verts[idx[i]]
			var body: StaticBody3D = StaticBody3D.new()
			body.name = "%sCollider" % node_name
			var cshape: CollisionShape3D = CollisionShape3D.new()
			var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
			concave.set_faces(faces)
			cshape.shape = concave
			body.add_child(cshape)
			mi.add_child(body)
	return mi


func _find_first_mesh_instance(node: Node) -> MeshInstance3D:
	if node == null or not is_instance_valid(node):
		return null
	if node is MeshInstance3D:
		return node as MeshInstance3D
	for ch: Node in node.get_children():
		var found: MeshInstance3D = _find_first_mesh_instance(ch)
		if found != null:
			return found
	return null


func _resolve_interactable_catalog_asset(kind: String, archetype: String) -> String:
	if _live_hydrator == null or not is_instance_valid(_live_hydrator):
		return ""
	match kind:
		"shrine":
			if archetype == "wayside_shrine_grove":
				return _resolve_preferred_diorama_asset(
					"c6_homeland_elf_moss_waystone",
					"c10_rdw_night_guide_stone_lantern"
				)
			return _resolve_preferred_diorama_asset(
				"c10_rdw_night_guide_stone_lantern",
				"c6_homeland_elf_moss_waystone"
			)
		"ore_vein":
			return _resolve_preferred_diorama_asset(
				"c10_dsv_hematite_vein_outcrop",
				"mc_node_copper_ore_vein"
			)
		_:
			return ""


func _attach_interactable_fixture(
	dio_node: Node3D,
	diorama_id: String,
	archetype: String,
	ia: Dictionary,
	enable_collision: bool
) -> void:
	var aid: String = str(ia.get("anchor_id", "anchor"))
	var kind: String = str(ia.get("kind", "shrine"))
	var label_zh: String = str(ia.get("label_zh", aid))
	var hint_zh: String = str(ia.get("hint_zh", "[E] 交互"))
	var local_pos: Vector3 = ia.get("local_pos", Vector3.ZERO) as Vector3
	var radius_m: float = float(ia.get("radius_m", 2.5))
	var def_state: String = str(ia.get("default_state", "pristine"))

	var node: Node3D = Node3D.new()
	node.name = "Interact_%s" % aid
	node.position = local_pos
	node.set_meta("interactable_id", "%s_%s" % [diorama_id, aid])
	node.set_meta("interactable_kind", kind)
	node.set_meta("interactable_label", label_zh)
	node.set_meta("interactable_hint", hint_zh)
	node.set_meta("interactable_priority", 85)
	node.set_meta("diorama_id", diorama_id)
	node.set_meta("anchor_id", aid)
	node.set_meta("anchor_state", def_state)
	dio_node.add_child(node)

	var glow_light: OmniLight3D = null
	var mesh_inst: MeshInstance3D = null
	var visual_node: Node3D = null
	var catalog_asset_id: String = _resolve_interactable_catalog_asset(kind, archetype)

	match kind:
		"campfire":
			glow_light = OmniLight3D.new()
			glow_light.name = "CampfireLight"
			glow_light.position = Vector3(0.0, 0.75, 0.0)
			glow_light.light_color = Color(1.0, 0.60, 0.24, 1.0)
			glow_light.light_energy = 1.8 if def_state == "lit" else 0.0
			glow_light.omni_range = 10.0
			node.add_child(glow_light)
		"shrine":
			glow_light = OmniLight3D.new()
			glow_light.name = "ShrineLanternLight"
			glow_light.position = Vector3(0.0, 1.55, 0.0)
			glow_light.light_color = Color(0.95, 0.82, 0.45, 1.0)
			glow_light.light_energy = 1.1
			glow_light.omni_range = 7.5
			node.add_child(glow_light)

	# Prefer verified catalog voxel GLBs for shrine/ore_vein interactables instead of crude primitives.
	if not catalog_asset_id.is_empty():
		var ia_scale: float = 0.90 if kind == "ore_vein" else 1.0
		var hres: Dictionary = _live_hydrator.call("hydrate_asset", catalog_asset_id, node, Transform3D.IDENTITY, {
			"node_name": "CatalogFixture_%s" % catalog_asset_id,
			"collision": enable_collision,
			"visual_scale": Vector3(ia_scale, ia_scale, ia_scale),
		}) as Dictionary
		var hnode: Node3D = hres.get("node", null) as Node3D
		if bool(hres.get("ok", false)) and hnode != null and is_instance_valid(hnode):
			var h_src: String = str(hres.get("hydrated_from", "fallback"))
			_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
			node.set_meta("interactable_asset_id", catalog_asset_id)
			_apply_diorama_node_visibility(hnode, true)
			visual_node = hnode
			mesh_inst = _find_first_mesh_instance(hnode)
		elif hnode != null and is_instance_valid(hnode):
			if hnode.get_parent() != null:
				hnode.get_parent().remove_child(hnode)
			hnode.free()

	if visual_node == null:
		var fixture_mesh: ArrayMesh
		var fixture_mat: Material = _shared_rock_mat
		match kind:
			"campfire":
				fixture_mesh = _build_campfire_pit_mesh()
				fixture_mat = _shared_ember_mat
			"ore_vein":
				fixture_mesh = _build_sculpted_mineral_vein_mesh()
				fixture_mat = _shared_crystal_mat
			"chest":
				fixture_mesh = _build_sculpted_relic_chest_mesh()
				fixture_mat = _shared_timber_mat
			"shrine":
				fixture_mesh = _build_sculpted_shrine_stele_mesh()
				fixture_mat = _shared_rock_mat
			_:
				fixture_mesh = _build_circular_stone_well_mesh()
				fixture_mat = _shared_rock_mat

		mesh_inst = _spawn_sculpted_mesh(
			node,
			"FixtureMesh",
			fixture_mesh,
			fixture_mat,
			Transform3D.IDENTITY,
			enable_collision
		)
		visual_node = mesh_inst

	var world_p: Vector3 = dio_node.transform * local_pos
	var rec: Dictionary = {
		"key": "%s::%s" % [diorama_id, aid],
		"diorama_id": diorama_id,
		"archetype": archetype,
		"anchor_id": aid,
		"kind": kind,
		"label_zh": label_zh,
		"hint_zh": hint_zh,
		"world_pos": world_p,
		"radius_m": radius_m,
		"state": def_state,
		"node": node,
		"mesh_inst": mesh_inst,
		"visual_node": visual_node,
		"base_scale": visual_node.scale if (visual_node != null and is_instance_valid(visual_node)) else Vector3.ONE,
		"light": glow_light,
	}
	_interactables.append(rec)
	_interactable_by_key[str(rec["key"])] = rec


func _apply_interactable_visual_state(rec: Dictionary) -> void:
	var state: String = str(rec.get("state", ""))
	var node: Node3D = rec.get("node", null) as Node3D
	if node != null and is_instance_valid(node):
		node.set_meta("anchor_state", state)
	var light: OmniLight3D = rec.get("light", null) as OmniLight3D
	var vis: Node3D = rec.get("visual_node", rec.get("mesh_inst", null)) as Node3D
	var base_s: Vector3 = rec.get("base_scale", Vector3.ONE) as Vector3
	match str(rec.get("kind", "")):
		"campfire":
			if light != null and is_instance_valid(light):
				light.light_energy = 1.8 if state == "lit" else 0.0
		"shrine":
			if light != null and is_instance_valid(light):
				light.light_energy = 2.4 if state == "blessed" else 1.1
		"ore_vein":
			if vis != null and is_instance_valid(vis):
				vis.scale = (base_s * Vector3(0.45, 0.35, 0.45)) if state == "mined" else base_s
		"chest":
			if vis != null and is_instance_valid(vis):
				vis.scale = (base_s * Vector3(1.04, 0.86, 1.04)) if state == "opened" else base_s


# ==============================================================================
# Procedural Multi-Facet ArrayMesh Primitives (Cylinders, Prisms, Arches, Canopies)
# ZERO BoxMesh / CubeMesh anywhere in this file!
# ==============================================================================

func _make_mesh_builder() -> Dictionary:
	# Use regular GDScript Arrays (reference semantics) during triangle accumulation,
	# because Packed*Arrays are copy-on-write value types in Godot 4 and mutating a
	# local alias extracted from a Dictionary would discard all appended geometry.
	return {
		"pos": [],
		"nrm": [],
		"col": [],
		"idx": [],
	}


func _finalize_mesh_builder(b: Dictionary) -> ArrayMesh:
	var pos_arr: Array = b["pos"] as Array
	if pos_arr.is_empty():
		return ArrayMesh.new()
	var pos: PackedVector3Array = PackedVector3Array(pos_arr)
	var nrm: PackedVector3Array = PackedVector3Array(b["nrm"] as Array)
	var col: PackedColorArray = PackedColorArray(b["col"] as Array)
	var idx: PackedInt32Array = PackedInt32Array(b["idx"] as Array)
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = idx
	var mesh: ArrayMesh = ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	return mesh


func _push_tri(b: Dictionary, a: Vector3, c: Vector3, d: Vector3, color: Color) -> void:
	# Godot front faces use clockwise winding; outward normal is (d - a) x (c - a).
	var n: Vector3 = (d - a).cross(c - a)
	if n.length_squared() < 1e-10:
		return
	n = n.normalized()
	var pos: Array = b["pos"] as Array
	var nrm: Array = b["nrm"] as Array
	var col: Array = b["col"] as Array
	var idx: Array = b["idx"] as Array
	var base: int = pos.size()
	pos.append(a)
	pos.append(c)
	pos.append(d)
	nrm.append(n)
	nrm.append(n)
	nrm.append(n)
	col.append(color)
	col.append(color)
	col.append(color)
	idx.append(base)
	idx.append(base + 1)
	idx.append(base + 2)


func _push_quad(b: Dictionary, v0: Vector3, v1: Vector3, v2: Vector3, v3: Vector3, color: Color) -> void:
	_push_tri(b, v0, v1, v2, color)
	_push_tri(b, v0, v2, v3, color)


func _push_prism_column(
	b: Dictionary,
	base_center: Vector3,
	r_bottom: float,
	r_top: float,
	height: float,
	sides: int,
	yaw: float,
	col_bottom: Color,
	col_top: Color
) -> void:
	var n_sides: int = maxi(3, sides)
	var bot_pts: Array[Vector3] = []
	var top_pts: Array[Vector3] = []
	for i: int in range(n_sides):
		var ang: float = yaw + (float(i) / float(n_sides)) * TAU
		var ca: float = cos(ang)
		var sa: float = sin(ang)
		bot_pts.append(base_center + Vector3(ca * r_bottom, 0.0, sa * r_bottom))
		top_pts.append(base_center + Vector3(ca * r_top, height, sa * r_top))

	var top_center: Vector3 = base_center + Vector3(0.0, height, 0.0)
	for i: int in range(n_sides):
		var ni: int = (i + 1) % n_sides
		var side_shade: float = 0.88 + 0.12 * cos(float(i) * 1.1)
		var side_col: Color = col_bottom.lerp(col_top, 0.5) * Color(side_shade, side_shade, side_shade, 1.0)
		_push_quad(b, bot_pts[i], bot_pts[ni], top_pts[ni], top_pts[i], side_col)
		if r_top > 0.01:
			_push_tri(b, top_center, top_pts[i], top_pts[ni], col_top)


func _push_tapered_arch_ring(
	b: Dictionary,
	center: Vector3,
	span_half: float,
	rise: float,
	depth_half: float,
	ring_thick: float,
	segments: int,
	col_outer: Color,
	col_soffit: Color
) -> void:
	var segs: int = maxi(6, segments)
	for i: int in range(segs):
		var t0: float = (float(i) / float(segs)) * PI
		var t1: float = (float(i + 1) / float(segs)) * PI
		var in0: Vector3 = Vector3(-cos(t0) * span_half, sin(t0) * rise, 0.0)
		var in1: Vector3 = Vector3(-cos(t1) * span_half, sin(t1) * rise, 0.0)
		var out0: Vector3 = Vector3(-cos(t0) * (span_half + ring_thick), sin(t0) * (rise + ring_thick), 0.0)
		var out1: Vector3 = Vector3(-cos(t1) * (span_half + ring_thick), sin(t1) * (rise + ring_thick), 0.0)
		var dz_f: Vector3 = Vector3(0.0, 0.0, depth_half)
		var dz_b: Vector3 = Vector3(0.0, 0.0, -depth_half)
		var shade: float = 0.90 + 0.10 * sin(t0)
		var c_face: Color = col_outer * Color(shade, shade, shade, 1.0)
		# Front & back voussoir faces
		_push_quad(b, center + in0 + dz_f, center + out0 + dz_f, center + out1 + dz_f, center + in1 + dz_f, c_face)
		_push_quad(b, center + in1 + dz_b, center + out1 + dz_b, center + out0 + dz_b, center + in0 + dz_b, c_face * Color(0.92, 0.92, 0.92, 1.0))
		# Intrados (soffit underside with dark contact AO) and extrados crest
		_push_quad(b, center + in0 + dz_b, center + in1 + dz_b, center + in1 + dz_f, center + in0 + dz_f, col_soffit)
		_push_quad(b, center + out0 + dz_f, center + out1 + dz_f, center + out1 + dz_b, center + out0 + dz_b, col_outer.lightened(0.08))


func _push_beveled_slab(
	b: Dictionary,
	center: Vector3,
	half_size: Vector3,
	top_inset: float,
	col_side: Color,
	col_top: Color
) -> void:
	var hx: float = half_size.x
	var hy: float = half_size.y
	var hz: float = half_size.z
	var tx: float = maxf(0.05, hx - top_inset)
	var tz: float = maxf(0.05, hz - top_inset)
	var b0: Vector3 = center + Vector3(-hx, -hy, -hz)
	var b1: Vector3 = center + Vector3(hx, -hy, -hz)
	var b2: Vector3 = center + Vector3(hx, -hy, hz)
	var b3: Vector3 = center + Vector3(-hx, -hy, hz)
	var t0: Vector3 = center + Vector3(-tx, hy, -tz)
	var t1: Vector3 = center + Vector3(tx, hy, -tz)
	var t2: Vector3 = center + Vector3(tx, hy, tz)
	var t3: Vector3 = center + Vector3(-tx, hy, tz)
	_push_quad(b, t0, t1, t2, t3, col_top)
	_push_quad(b, b0, b1, t1, t0, col_side)
	_push_quad(b, b1, b2, t2, t1, col_side * Color(0.92, 0.92, 0.92, 1.0))
	_push_quad(b, b2, b3, t3, t2, col_side * Color(0.86, 0.86, 0.86, 1.0))
	_push_quad(b, b3, b0, t0, t3, col_side * Color(0.95, 0.95, 0.95, 1.0))


func _build_waterfall_amphitheater_lip_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	# Sculpted overhanging stratified rock buttresses flanking the dry plunge lip
	var rock_dark: Color = Color(0.32, 0.35, 0.38, 1.0)
	var rock_moss: Color = Color(0.34, 0.44, 0.34, 1.0)
	var buttresses: Array[Dictionary] = [
		{"pos": Vector3(-5.8, 0.0, -5.0), "rb": 3.4, "rt": 2.2, "h": 7.6, "s": 7},
		{"pos": Vector3(5.8, 0.0, -5.0), "rb": 3.5, "rt": 2.1, "h": 7.9, "s": 7},
		{"pos": Vector3(-2.6, 1.2, -6.4), "rb": 2.8, "rt": 2.1, "h": 6.2, "s": 6},
		{"pos": Vector3(2.6, 1.2, -6.4), "rb": 2.8, "rt": 2.0, "h": 6.4, "s": 6},
		{"pos": Vector3(0.0, 5.2, -5.8), "rb": 2.8, "rt": 2.4, "h": 1.6, "s": 8},
	]
	for item: Dictionary in buttresses:
		_push_prism_column(
			b,
			item["pos"] as Vector3,
			float(item["rb"]),
			float(item["rt"]),
			float(item["h"]),
			int(item["s"]),
			0.35,
			rock_dark,
			rock_moss
		)
	# Dry rocky lip boulders ringing the plunge pool rim
	for i: int in range(8):
		var ang: float = -0.35 + float(i) * 0.48
		var rx: float = cos(ang) * 7.6
		var rz: float = 2.0 + sin(ang) * 6.4
		_push_prism_column(b, Vector3(rx, -0.6, rz), 1.4, 0.8, 1.5 + fmod(float(i) * 0.43, 0.9), 6, ang, rock_dark, rock_moss)
	return _finalize_mesh_builder(b)


func _build_aqueduct_ruin_arches_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.60, 0.58, 0.52, 1.0)
	var mossy: Color = Color(0.42, 0.50, 0.36, 1.0)
	var soffit: Color = Color(0.35, 0.34, 0.31, 1.0)
	# Four tapered stone piers spanning X = -10.5 .. +10.5
	var pier_xs: Array[float] = [-9.6, -3.2, 3.2, 9.6]
	for idx_p: int in range(pier_xs.size()):
		var px: float = pier_xs[idx_p]
		var h: float = 5.4 if idx_p != 2 else 4.2
		_push_prism_column(b, Vector3(px, -1.2, 0.0), 1.55, 1.15, h, 8, 0.39, stone, mossy)
	# Intact west arch + half-collapsed central arch over the carved dry stream bed
	_push_tapered_arch_ring(b, Vector3(-6.4, 3.6, 0.0), 2.4, 2.2, 1.05, 0.85, 10, stone, soffit)
	_push_tapered_arch_ring(b, Vector3(6.4, 3.4, 0.0), 2.4, 2.0, 1.05, 0.82, 8, stone, soffit)
	# Mossy fallen scree talus boulders beneath the broken central span
	for i: int in range(6):
		var sx: float = -2.2 + float(i) * 0.95
		var sz: float = sin(float(i) * 1.9) * 1.8
		_push_prism_column(b, Vector3(sx, -1.6, sz), 1.05, 0.45, 0.95 + fmod(float(i) * 0.31, 0.6), 5, float(i), stone, mossy)
	return _finalize_mesh_builder(b)


func _build_shrine_torii_and_steps_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var granite: Color = Color(0.58, 0.59, 0.56, 1.0)
	var cap_moss: Color = Color(0.42, 0.50, 0.38, 1.0)
	var warm_stone: Color = Color(0.68, 0.64, 0.56, 1.0)
	# Tapered stone torii archway at approach z = +6.5
	_push_prism_column(b, Vector3(-2.3, 0.3, 6.5), 0.42, 0.30, 4.4, 8, 0.0, granite, cap_moss)
	_push_prism_column(b, Vector3(2.3, 0.3, 6.5), 0.42, 0.30, 4.4, 8, 0.0, granite, cap_moss)
	_push_beveled_slab(b, Vector3(0.0, 4.75, 6.5), Vector3(3.5, 0.26, 0.48), 0.14, granite, cap_moss)
	_push_beveled_slab(b, Vector3(0.0, 3.85, 6.5), Vector3(2.8, 0.16, 0.28), 0.06, granite, granite)
	# Carved 5-tread stone approach staircase rising toward the sanctuary terrace
	for s: int in range(5):
		var sy: float = 0.45 + float(s) * 0.22
		var sz: float = -1.6 - float(s) * 0.65
		_push_beveled_slab(b, Vector3(0.0, sy, sz), Vector3(2.4, 0.12, 0.38), 0.04, granite, warm_stone)
	# Twin carved stone lanterns flanking the steps
	for side: float in [-3.1, 3.1]:
		_push_prism_column(b, Vector3(side, 0.35, 3.2), 0.48, 0.32, 0.45, 6, 0.0, granite, granite)
		_push_prism_column(b, Vector3(side, 0.80, 3.2), 0.24, 0.20, 1.05, 6, 0.0, granite, warm_stone)
		_push_prism_column(b, Vector3(side, 1.85, 3.2), 0.56, 0.12, 0.45, 6, 0.0, cap_moss, cap_moss)
	return _finalize_mesh_builder(b)


func _build_hexagonal_basalt_columns_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var basalt_dark: Color = Color(0.22, 0.24, 0.28, 1.0)
	var basalt_top: Color = Color(0.32, 0.35, 0.40, 1.0)
	var cols: Array[Dictionary] = [
		{"x": 0.0, "z": -1.5, "r": 1.35, "h": 5.6},
		{"x": 2.2, "z": -2.4, "r": 1.25, "h": 4.9},
		{"x": -2.2, "z": -2.2, "r": 1.30, "h": 5.1},
		{"x": 1.2, "z": -4.2, "r": 1.40, "h": 6.4},
		{"x": -1.4, "z": -4.4, "r": 1.35, "h": 6.0},
		{"x": 4.2, "z": -1.2, "r": 1.15, "h": 3.8},
		{"x": -4.3, "z": -1.0, "r": 1.20, "h": 4.1},
		{"x": 3.4, "z": 1.1, "r": 1.10, "h": 2.9},
		{"x": -3.5, "z": 1.4, "r": 1.15, "h": 3.2},
		{"x": 0.0, "z": 1.2, "r": 1.25, "h": 2.4},
		{"x": 5.6, "z": -3.4, "r": 1.20, "h": 4.6},
		{"x": -5.5, "z": -3.6, "r": 1.25, "h": 4.8},
		{"x": 2.6, "z": -6.2, "r": 1.35, "h": 7.1},
		{"x": -2.5, "z": -6.0, "r": 1.30, "h": 6.7},
	]
	for c: Dictionary in cols:
		var r: float = float(c["r"])
		_push_prism_column(
			b,
			Vector3(float(c["x"]), -0.4, float(c["z"])),
			r,
			r * 0.94,
			float(c["h"]),
			6,
			0.5236,
			basalt_dark,
			basalt_top
		)
	return _finalize_mesh_builder(b)


func _build_crystal_cluster_spires_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var c_base: Color = Color(0.24, 0.58, 0.78, 1.0)
	var c_tip: Color = Color(0.58, 0.92, 1.0, 1.0)
	var clusters: Array[Vector3] = [
		Vector3(0.0, 1.8, 1.4),
		Vector3(3.4, 2.5, 1.0),
		Vector3(-3.6, 2.8, 1.2),
		Vector3(1.3, 5.4, -4.1),
		Vector3(-2.3, 4.4, -2.2),
	]
	for cl: Vector3 in clusters:
		_push_prism_column(b, cl, 0.42, 0.04, 2.1, 6, 0.2, c_base, c_tip)
		_push_prism_column(b, cl + Vector3(0.45, -0.2, 0.25), 0.30, 0.03, 1.45, 6, 0.9, c_base, c_tip)
		_push_prism_column(b, cl + Vector3(-0.38, -0.25, -0.22), 0.28, 0.03, 1.30, 6, 1.7, c_base, c_tip)
	return _finalize_mesh_builder(b)


func _build_coastal_sea_arch_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var limestone: Color = Color(0.72, 0.67, 0.56, 1.0)
	var tide_stone: Color = Color(0.42, 0.44, 0.38, 1.0)
	var soffit: Color = Color(0.36, 0.35, 0.32, 1.0)
	# Twin tide-eroded sea arch piers + vaulted natural limestone bridge spanning the cove entrance
	_push_prism_column(b, Vector3(-7.4, -1.8, -1.5), 3.4, 2.2, 6.2, 8, 0.3, tide_stone, limestone)
	_push_prism_column(b, Vector3(7.4, -1.8, -1.5), 3.4, 2.2, 6.2, 8, 0.7, tide_stone, limestone)
	_push_tapered_arch_ring(b, Vector3(0.0, 1.6, -1.5), 5.6, 5.2, 2.2, 2.1, 14, limestone, soffit)
	return _finalize_mesh_builder(b)


func _build_coastal_pier_ruins_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var timber: Color = Color(0.44, 0.34, 0.24, 1.0)
	var weathered: Color = Color(0.54, 0.46, 0.36, 1.0)
	# Weathered octagonal timber pilings extending from sandbar into the tidal cove
	for i: int in range(5):
		var pz: float = 4.2 + float(i) * 1.9
		for px: float in [2.6, 5.2]:
			_push_prism_column(b, Vector3(px, -1.4, pz), 0.22, 0.17, 2.6 + fmod(float(i) * 0.27, 0.4), 8, 0.0, timber, weathered)
		if i < 4:
			_push_beveled_slab(b, Vector3(3.9, 0.95, pz + 0.9), Vector3(1.55, 0.09, 0.72), 0.04, timber, weathered)
	return _finalize_mesh_builder(b)


func _build_shepherd_drystone_walls_mesh(radius_m: float) -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.55, 0.54, 0.49, 1.0)
	var moss_cap: Color = Color(0.44, 0.52, 0.36, 1.0)
	var r: float = minf(12.2, radius_m * 0.62)
	var segs: int = 12
	for i: int in range(segs):
		# Leave a wide pasture entry gate on the south (+Z) side
		var ang: float = -PI * 0.82 + (float(i) / float(segs - 1)) * (PI * 1.64)
		var cx: float = sin(ang) * r
		var cz: float = -cos(ang) * r
		_push_prism_column(b, Vector3(cx, -0.2, cz), 1.35, 0.95, 1.35, 6, ang, stone, moss_cap)
	return _finalize_mesh_builder(b)


func _build_circular_stone_well_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.56, 0.56, 0.52, 1.0)
	var rim: Color = Color(0.66, 0.65, 0.60, 1.0)
	# Hollow 8-pillar dry stone coping ring (zero static water fill!)
	for i: int in range(8):
		var ang: float = (float(i) / 8.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 0.95, 0.0, sin(ang) * 0.95)
		_push_prism_column(b, pt, 0.42, 0.36, 0.95, 6, ang, stone, rim)
	return _finalize_mesh_builder(b)


func _build_waystone_monolith_ring_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var monolith: Color = Color(0.44, 0.47, 0.45, 1.0)
	var moss_top: Color = Color(0.36, 0.50, 0.35, 1.0)
	# 7 tapered beveled mossy standing monoliths surrounding the sunken flagstone depression
	for i: int in range(7):
		var ang: float = (float(i) / 7.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 8.4, -0.5, sin(ang) * 8.4)
		var h: float = 3.8 + fmod(float(i) * 0.73, 1.6)
		_push_prism_column(b, pt, 0.95, 0.52, h, 5, ang, monolith, moss_top)
	# Central octagonal sunken flagstone altar plinth
	_push_prism_column(b, Vector3(0.0, -1.5, 0.0), 2.2, 1.85, 0.55, 8, 0.0, monolith, moss_top)
	return _finalize_mesh_builder(b)


func _build_waystone_glyph_bands_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var rune_c: Color = Color(0.34, 0.86, 0.96, 1.0)
	for i: int in range(7):
		var ang: float = (float(i) / 7.0) * TAU
		var pt: Vector3 = Vector3(cos(ang) * 7.8, 1.2, sin(ang) * 7.8)
		_push_prism_column(b, pt, 0.24, 0.14, 0.65, 4, ang, rune_c, rune_c.lightened(0.2))
	return _finalize_mesh_builder(b)


func _build_bandit_palisade_overlook_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var log_dark: Color = Color(0.38, 0.27, 0.18, 1.0)
	var stake_tip: Color = Color(0.58, 0.46, 0.32, 1.0)
	# Curved palisade wall of 15 sharpened timber logs overlooking the forward cliff drop (+Z)
	for i: int in range(15):
		var t: float = -1.0 + (float(i) / 14.0) * 2.0
		var lx: float = t * 6.8
		var lz: float = 5.4 - t * t * 1.8
		var h: float = 2.4 + fmod(float(i) * 0.37, 0.65)
		_push_prism_column(b, Vector3(lx, 3.8, lz), 0.26, 0.04, h, 6, float(i), log_dark, stake_tip)
	return _finalize_mesh_builder(b)


func _build_banded_supply_barrels_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var oak: Color = Color(0.50, 0.35, 0.21, 1.0)
	var lid: Color = Color(0.60, 0.45, 0.28, 1.0)
	_push_prism_column(b, Vector3(0.0, 0.0, 0.0), 0.42, 0.44, 0.98, 8, 0.0, oak, lid)
	_push_prism_column(b, Vector3(0.95, 0.0, 0.28), 0.38, 0.40, 0.88, 8, 0.4, oak, lid)
	_push_prism_column(b, Vector3(0.45, 0.0, -0.78), 0.40, 0.42, 0.92, 8, 0.8, oak, lid)
	return _finalize_mesh_builder(b)


func _build_campfire_pit_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.36, 0.36, 0.35, 1.0)
	var ember: Color = Color(1.0, 0.48, 0.14, 1.0)
	for i: int in range(8):
		var ang: float = (float(i) / 8.0) * TAU
		_push_prism_column(b, Vector3(cos(ang) * 0.78, 0.0, sin(ang) * 0.78), 0.24, 0.16, 0.28, 5, ang, stone, stone)
	_push_prism_column(b, Vector3(0.0, 0.05, 0.0), 0.46, 0.08, 0.56, 6, 0.3, ember, Color(1.0, 0.84, 0.32, 1.0))
	return _finalize_mesh_builder(b)


func _build_sculpted_relic_chest_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var oak: Color = Color(0.44, 0.30, 0.18, 1.0)
	var brass: Color = Color(0.76, 0.62, 0.28, 1.0)
	_push_beveled_slab(b, Vector3(0.0, 0.26, 0.0), Vector3(0.56, 0.26, 0.36), 0.04, oak, oak.lightened(0.1))
	_push_beveled_slab(b, Vector3(0.0, 0.58, 0.0), Vector3(0.54, 0.14, 0.34), 0.12, brass, brass)
	return _finalize_mesh_builder(b)


func _build_sculpted_shrine_stele_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var stone: Color = Color(0.56, 0.58, 0.55, 1.0)
	var cap: Color = Color(0.44, 0.54, 0.42, 1.0)
	_push_prism_column(b, Vector3(0.0, 0.0, 0.0), 0.72, 0.58, 0.42, 6, 0.0, stone, stone)
	_push_prism_column(b, Vector3(0.0, 0.42, 0.0), 0.42, 0.28, 1.55, 6, 0.0, stone, cap)
	_push_prism_column(b, Vector3(0.0, 1.97, 0.0), 0.68, 0.10, 0.48, 6, 0.0, cap, cap.lightened(0.1))
	return _finalize_mesh_builder(b)


# ==============================================================================
# Real-Catalog Biome Scatter Sculpted Foliage & Stratified Rock Meshes
# (ZERO 2-4-Box Cubes & ZERO Stacked 7-Sided N64 Cones!)
# ==============================================================================

func _make_uv_mesh_builder() -> Dictionary:
	return {"pos": [], "nrm": [], "uv": [], "col": [], "idx": []}


func _finalize_uv_mesh_builder(b: Dictionary) -> ArrayMesh:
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


func _push_uv_tri(b: Dictionary, a: Vector3, c: Vector3, d: Vector3, color: Color, ua: Vector2, uc: Vector2, ud: Vector2, explicit_n: Vector3 = Vector3.ZERO) -> void:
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


func _push_uv_sprig_card(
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
	var right_n: Vector3 = (right_0 * cos(roll_rad) + fwd_0 * sin(roll_rad)).normalized()
	var hw: float = width_m * 0.5
	var v0: Vector3 = anchor - right_n * hw
	var v1: Vector3 = anchor + right_n * hw
	var v2: Vector3 = anchor + up_n * height_m + right_n * hw
	var v3: Vector3 = anchor + up_n * height_m - right_n * hw
	var n_out: Vector3 = dome_normal.normalized() if dome_normal.length_squared() > 1e-6 else up_n
	_push_uv_tri(b, v0, v1, v2, color, Vector2(0.0, 1.0), Vector2(1.0, 1.0), Vector2(1.0, 0.0), n_out)
	_push_uv_tri(b, v0, v2, v3, color, Vector2(0.0, 1.0), Vector2(1.0, 0.0), Vector2(0.0, 0.0), n_out)


func _push_gnarled_branch(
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
		_push_quad(b, bot[ni], bot[i], top[i], top[ni], c)


func _push_chamfered_boulder_ledge(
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
	var bot: Array[Vector3] = []
	var mid: Array[Vector3] = []
	var top: Array[Vector3] = []
	for i: int in range(n_s):
		var ang: float = yaw + (float(i) / float(n_s)) * TAU
		var asym: float = 0.84 + 0.26 * sin(ang * 2.0 + yaw * 1.5)
		var ca: float = cos(ang) * asym
		var sa: float = sin(ang) * asym
		bot.append(center + Vector3(ca * rx, 0.0, sa * rz))
		mid.append(center + Vector3(ca * rx * 0.94, height * 0.72, sa * rz * 0.94))
		top.append(center + Vector3(ca * rx * taper, height, sa * rz * taper))
	var cap_c: Vector3 = center + Vector3(0.0, height * 1.03, 0.0)
	for i: int in range(n_s):
		var ni: int = (i + 1) % n_s
		var sh: float = 0.84 + 0.16 * cos(float(i) * 1.2 + yaw)
		_push_quad(b, bot[i], bot[ni], mid[ni], mid[i], col_side * Color(sh * 0.90, sh * 0.90, sh * 0.90, 1.0))
		_push_quad(b, mid[i], mid[ni], top[ni], top[i], col_side.lerp(col_top, 0.55) * Color(sh, sh, sh, 1.0))
		_push_tri(b, cap_c, top[i], top[ni], col_top)


func _build_sculpted_boulder_cluster_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var base: Color = Color(0.84, 0.84, 0.82, 1.0)
	var top: Color = Color(0.98, 0.98, 0.96, 1.0)
	_push_chamfered_boulder_ledge(b, Vector3(0.0, -0.08, 0.0), 0.96, 0.82, 0.64, 7, 0.20, 0.68, base, top)
	_push_chamfered_boulder_ledge(b, Vector3(0.18, 0.44, -0.10), 0.58, 0.48, 0.40, 6, 0.75, 0.54, base * 0.96, top)
	_push_chamfered_boulder_ledge(b, Vector3(-0.62, -0.06, 0.34), 0.50, 0.42, 0.42, 6, 1.35, 0.60, base * 0.90, top * 0.96)
	return _finalize_mesh_builder(b)


func _build_sculpted_wildflower_patch_mesh() -> ArrayMesh:
	# Multi-crossed angled botanical grass blades & wildflower frond cards (bound to seed_flora_sprig_wind.gdshader)
	var b: Dictionary = _make_uv_mesh_builder()
	var offsets: Array[Vector2] = [
		Vector2(0.0, 0.0),
		Vector2(0.32, 0.18),
		Vector2(-0.28, 0.22),
		Vector2(0.16, -0.30),
		Vector2(-0.24, -0.20),
	]
	for i: int in range(offsets.size()):
		var o: Vector2 = offsets[i]
		var base_p: Vector3 = Vector3(o.x, -0.02, o.y)
		var h: float = 0.48 + fmod(float(i) * 0.13, 0.22)
		var w: float = 0.54 + fmod(float(i) * 0.09, 0.16)
		for k: int in range(2):
			var ang: float = float(i) * 0.78 + float(k) * (PI * 0.5)
			var lean: Vector3 = Vector3(cos(ang) * 0.24, 0.97, sin(ang) * 0.24).normalized()
			var dome_n: Vector3 = Vector3(cos(ang) * 0.38, 0.92, sin(ang) * 0.38).normalized()
			_push_uv_sprig_card(b, base_p, lean, w, h, ang, Color(0.98, 1.0, 0.96, 1.0), dome_n)
	return _finalize_uv_mesh_builder(b)


func _build_sculpted_landmark_tree_trunk_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var bark_dark: Color = Color(0.28, 0.20, 0.14, 1.0)
	var bark_mid: Color = Color(0.40, 0.29, 0.20, 1.0)
	var bark_hi: Color = Color(0.48, 0.36, 0.25, 1.0)
	# Flared root buttresses + curving trunk + 5 spreading primary boughs
	for i: int in range(5):
		var ang: float = (float(i) / 5.0) * TAU + 0.22
		_push_gnarled_branch(b, Vector3(cos(ang) * 0.72, -0.20, sin(ang) * 0.72), Vector3(cos(ang) * 0.18, 0.85, sin(ang) * 0.18), 0.22, 0.14, 5, bark_dark, bark_mid)
	_push_gnarled_branch(b, Vector3(0.0, -0.15, 0.0), Vector3(0.12, 1.65, -0.08), 0.42, 0.30, 7, bark_dark, bark_mid)
	_push_gnarled_branch(b, Vector3(0.12, 1.60, -0.08), Vector3(-0.08, 3.10, 0.10), 0.30, 0.20, 7, bark_mid, bark_hi)
	var boughs: Array[Vector3] = [
		Vector3(1.65, 4.35, 0.48),
		Vector3(-1.55, 4.45, 0.62),
		Vector3(0.35, 4.70, -1.55),
		Vector3(-0.85, 4.95, -1.15),
		Vector3(0.25, 5.25, 0.30),
	]
	for tip: Vector3 in boughs:
		_push_gnarled_branch(b, Vector3(-0.06, 2.85, 0.08), tip, 0.17, 0.065, 5, bark_mid, bark_hi)
	return _finalize_mesh_builder(b)


func _build_sculpted_landmark_tree_canopy_mesh() -> ArrayMesh:
	# Multi-lobe outward-tilted crossed 3D botanical sprig crown (ZERO stacked 7-sided cones!)
	var b: Dictionary = _make_uv_mesh_builder()
	var crown_center: Vector3 = Vector3(0.0, 4.15, 0.0)
	var lobes: Array[Dictionary] = [
		{"c": Vector3(1.52, 4.25, 0.44), "rx": 1.48, "ry": 0.96, "count": 9, "w": 1.42, "h": 1.36, "sh": 0.88},
		{"c": Vector3(-1.42, 4.35, 0.56), "rx": 1.44, "ry": 0.94, "count": 9, "w": 1.40, "h": 1.34, "sh": 0.86},
		{"c": Vector3(0.30, 4.60, -1.40), "rx": 1.42, "ry": 0.94, "count": 9, "w": 1.38, "h": 1.32, "sh": 0.92},
		{"c": Vector3(-0.22, 5.40, -0.18), "rx": 1.62, "ry": 1.02, "count": 11, "w": 1.48, "h": 1.42, "sh": 1.00},
	]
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
			var ang: float = (float(i) / float(cnt)) * TAU + float(li) * 0.71
			var pitch_t: float = 0.26 + 0.56 * fmod(float(i) * 0.618 + float(li) * 0.27, 1.0)
			var out_d: Vector3 = Vector3(cos(ang) * (1.0 - pitch_t * 0.45), pitch_t, sin(ang) * (1.0 - pitch_t * 0.45)).normalized()
			var anchor: Vector3 = lc + Vector3(cos(ang) * rx * 0.46, (pitch_t - 0.40) * ry * 0.62, sin(ang) * rx * 0.46)
			var dome_n: Vector3 = (anchor + out_d * 0.65 - crown_center + Vector3(0.0, 0.35, 0.0)).normalized()
			var c_sh: float = clampf(sh * (0.88 + 0.16 * pitch_t), 0.0, 1.0)
			var col: Color = Color(c_sh, minf(c_sh * 1.03, 1.0), c_sh * 0.95, 1.0)
			_push_uv_sprig_card(b, anchor, out_d, cw, ch, ang + 0.52, col, dome_n)
	return _finalize_uv_mesh_builder(b)


func _build_sculpted_mineral_vein_mesh() -> ArrayMesh:
	var b: Dictionary = _make_mesh_builder()
	var host: Color = Color(0.46, 0.48, 0.52, 1.0)
	var host_top: Color = Color(0.56, 0.58, 0.62, 1.0)
	var crystal: Color = Color(0.95, 0.98, 1.0, 1.0)
	_push_chamfered_boulder_ledge(b, Vector3(0.0, -0.05, 0.0), 0.70, 0.62, 0.42, 7, 0.15, 0.72, host, host_top)
	_push_prism_column(b, Vector3(0.04, 0.30, 0.02), 0.22, 0.03, 0.88, 6, 0.2, crystal, crystal)
	_push_prism_column(b, Vector3(-0.26, 0.24, -0.14), 0.17, 0.02, 0.64, 6, 1.1, crystal, crystal)
	_push_prism_column(b, Vector3(0.24, 0.22, -0.18), 0.15, 0.02, 0.56, 6, 2.0, crystal, crystal)
	return _finalize_mesh_builder(b)


# ==============================================================================
# Live World Grounding, Conformal Terrain-Skirt Blending & Multi-Biome Streaming
# (ORCH-ETA-5: Real World-Integrated Micro-Dioramas across All Biomes)
# ==============================================================================

func _bind_live_support_callable(support_fn: Callable) -> void:
	if not support_fn.is_valid():
		return
	_support_query_fn = support_fn
	if support_fn.get_method() == &"sample_relief_support_v5":
		_world_support_fn = support_fn
	var obj: Object = support_fn.get_object()
	if obj != null and is_instance_valid(obj):
		if obj.has_method("get_world_gen_node"):
			var wg_v: Variant = obj.call("get_world_gen_node")
			if wg_v is Node and is_instance_valid(wg_v):
				_world_gen_node = wg_v as Node
		elif _world_gen_node == null or not is_instance_valid(_world_gen_node):
			var wg_prop: Variant = obj.get("_v5_world_gen_node")
			if wg_prop is Node and is_instance_valid(wg_prop):
				_world_gen_node = wg_prop as Node
			else:
				var wg_prop2: Variant = obj.get("_world_gen_node")
				if wg_prop2 is Node and is_instance_valid(wg_prop2):
					_world_gen_node = wg_prop2 as Node


func _has_live_ground_query() -> bool:
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_support_v5"):
		return true
	if _world_support_fn.is_valid():
		return true
	return _support_query_fn.is_valid()


func _sample_live_ground_y_fast(wx: float, wz: float, hint_y: float = 40.0) -> float:
	# Always cast downward from high sky (y >= 1000m) so high V5 mountain orography
	# (which can sit 150-300m above 2D atlas baseline heights) NEVER starts underground!
	var sky_y: float = maxf(hint_y + 240.0, 1000.0)
	var max_drop: float = sky_y + 180.0
	if _world_gen_node != null and is_instance_valid(_world_gen_node) and _world_gen_node.has_method("sample_support_v5"):
		var sup_v: Variant = _world_gen_node.call("sample_support_v5", wx, sky_y, wz, max_drop, 0.1)
		if sup_v is Dictionary and bool((sup_v as Dictionary).get("found", false)):
			return float((sup_v as Dictionary).get("y_m", hint_y))
	if _world_support_fn.is_valid():
		var sup2_v: Variant = _world_support_fn.call(wx, sky_y, wz, max_drop, 0.1)
		if sup2_v is Dictionary and bool((sup2_v as Dictionary).get("found", false)):
			return float((sup2_v as Dictionary).get("y_m", hint_y))
	if _support_query_fn.is_valid():
		var sup3_v: Variant = _support_query_fn.call(wx, hint_y + 12.0, wz)
		if sup3_v is Dictionary and (bool((sup3_v as Dictionary).get("ok", false)) or bool((sup3_v as Dictionary).get("found", false))):
			return float((sup3_v as Dictionary).get("y_m", hint_y))
	return hint_y


func _sample_live_ground_at(wx: float, wz: float, hint_y: float = 40.0) -> Dictionary:
	var h: float = hint_y
	var biome_id: String = ""
	var belt_id: String = ""
	var water_y: float = -100.0
	var river_factor: float = 0.0
	var atlas_site_id: String = ""
	var atlas_road_id: String = ""
	var atlas_river_id: String = ""
	var found: bool = false
	var v5_found: bool = false

	if _world_gen_node != null and is_instance_valid(_world_gen_node):
		if _world_gen_node.has_method("sample_world_atlas"):
			var a_v: Variant = _world_gen_node.call("sample_world_atlas", _world_seed, wx, wz)
			if a_v is Dictionary:
				var a: Dictionary = a_v as Dictionary
				if bool(a.get("ok", false)):
					h = float(a.get("height_m", h))
					biome_id = str(a.get("biome_id", ""))
					belt_id = str(a.get("belt_id", ""))
					water_y = float(a.get("water_surface_y_m", -100.0))
					river_factor = float(a.get("river_factor", 0.0))
					atlas_site_id = str(a.get("site_id", ""))
					atlas_road_id = str(a.get("road_id", ""))
					atlas_river_id = str(a.get("river_id", ""))
					found = true
		if _world_gen_node.has_method("sample_support_v5"):
			var sky_y: float = maxf(h + 240.0, 1000.0)
			var sup_v: Variant = _world_gen_node.call("sample_support_v5", wx, sky_y, wz, sky_y + 180.0, 0.1)
			if sup_v is Dictionary and bool((sup_v as Dictionary).get("found", false)):
				h = float((sup_v as Dictionary).get("y_m", h))
				found = true
				v5_found = true
			else:
				# Never silently accept an underground 2D atlas baseline height if V5 support query failed!
				found = false
	elif _world_support_fn.is_valid():
		var sky_y2: float = maxf(h + 240.0, 1000.0)
		var sup2_v: Variant = _world_support_fn.call(wx, sky_y2, wz, sky_y2 + 180.0, 0.1)
		if sup2_v is Dictionary and bool((sup2_v as Dictionary).get("found", false)):
			h = float((sup2_v as Dictionary).get("y_m", h))
			found = true
			v5_found = true
	elif _support_query_fn.is_valid():
		var sup3_v: Variant = _support_query_fn.call(wx, h + 12.0, wz)
		if sup3_v is Dictionary and (bool((sup3_v as Dictionary).get("ok", false)) or bool((sup3_v as Dictionary).get("found", false))):
			h = float((sup3_v as Dictionary).get("y_m", h))
			found = true
			v5_found = true

	var is_underwater: bool = (water_y > h - 0.25) or (h <= 0.15)
	return {
		"ok": found,
		"v5_found": v5_found,
		"y_m": h,
		"biome_id": biome_id,
		"belt_id": belt_id,
		"water_y": water_y,
		"river_factor": river_factor,
		"site_id": atlas_site_id,
		"road_id": atlas_road_id,
		"river_id": atlas_river_id,
		"is_underwater": is_underwater,
	}


func _resolve_preferred_diorama_asset(primary_id: String, fallback_id: String = "") -> String:
	var p: String = primary_id.strip_edges()
	if not p.is_empty():
		if _catalog_exists_cache.has(p):
			if bool(_catalog_exists_cache[p]):
				return p
		else:
			var exists: bool = not _resolve_catalog_glb_path(p).is_empty()
			_catalog_exists_cache[p] = exists
			if exists:
				return p
	var fb: String = fallback_id.strip_edges()
	if not fb.is_empty():
		if _catalog_exists_cache.has(fb):
			if bool(_catalog_exists_cache[fb]):
				return fb
		else:
			var fb_exists: bool = not _resolve_catalog_glb_path(fb).is_empty()
			_catalog_exists_cache[fb] = fb_exists
			if fb_exists:
				return fb
	return ""


func _ensure_world_atlas_exclusions() -> void:
	if _exclusions_built_seed == _world_seed and not _atlas_exclusion_sites.is_empty():
		return
	_atlas_exclusion_sites.clear()
	_atlas_exclusion_roads.clear()
	_atlas_exclusion_rivers.clear()
	_atlas_exclusion_lairs.clear()
	_exclusions_built_seed = _world_seed

	if _world_atlas_cache.is_empty() and FileAccess.file_exists(WORLD_ATLAS_PATH):
		var parsed: Variant = JSON.parse_string(FileAccess.get_file_as_string(WORLD_ATLAS_PATH))
		if parsed is Dictionary:
			_world_atlas_cache = parsed as Dictionary

	if not _world_atlas_cache.is_empty():
		for site_v: Variant in (_world_atlas_cache.get("sites", []) as Array):
			if not (site_v is Dictionary):
				continue
			var sd: Dictionary = site_v as Dictionary
			_atlas_exclusion_sites.append({
				"id": str(sd.get("id", "")),
				"kind": str(sd.get("kind", "town")),
				"center": Vector2(float(sd.get("x", 0.0)), float(sd.get("z", 0.0))),
				"radius_m": float(sd.get("radius_m", 120.0)),
			})
		for road_v: Variant in (_world_atlas_cache.get("roads", []) as Array):
			if not (road_v is Dictionary):
				continue
			var rd: Dictionary = road_v as Dictionary
			var pts: Array = rd.get("points", []) as Array
			var half_w: float = float(rd.get("width_m", 8.0)) * 0.5
			var rid: String = str(rd.get("id", ""))
			for pi: int in range(pts.size() - 1):
				var p0a: Array = pts[pi] as Array
				var p1a: Array = pts[pi + 1] as Array
				if p0a.size() >= 2 and p1a.size() >= 2:
					_atlas_exclusion_roads.append({
						"id": rid,
						"a": Vector2(float(p0a[0]), float(p0a[1])),
						"b": Vector2(float(p1a[0]), float(p1a[1])),
						"half_width": half_w,
					})
		for riv_v: Variant in (_world_atlas_cache.get("rivers", []) as Array):
			if not (riv_v is Dictionary):
				continue
			var rv: Dictionary = riv_v as Dictionary
			var rpts: Array = rv.get("points", []) as Array
			var r_half_w: float = float(rv.get("width_m", 36.0)) * 0.5
			var rvid: String = str(rv.get("id", ""))
			for pi: int in range(rpts.size() - 1):
				var p0a: Array = rpts[pi] as Array
				var p1a: Array = rpts[pi + 1] as Array
				if p0a.size() >= 2 and p1a.size() >= 2:
					_atlas_exclusion_rivers.append({
						"id": rvid,
						"a": Vector2(float(p0a[0]), float(p0a[1])),
						"b": Vector2(float(p1a[0]), float(p1a[1])),
						"half_width": r_half_w,
					})
		var camps: Array[Dictionary] = WildernessPlan.monster_camps_for_atlas(_world_atlas_cache, _world_seed)
		for camp: Dictionary in camps:
			var c3: Vector3 = camp.get("center", Vector3.ZERO) as Vector3
			_atlas_exclusion_lairs.append({
				"id": str(camp.get("camp_id", "")),
				"center": Vector2(c3.x, c3.z),
				"radius_m": float(camp.get("camp_clearing_radius_m", camp.get("footprint_radius_m", 26.0))),
			})

	# Include procedural settlements from Rust SeedSettlementNode so dioramas never collide with villages/hamlets.
	if ClassDB.class_exists(&"SeedSettlementNode"):
		var sn: Node = ClassDB.instantiate(&"SeedSettlementNode") as Node
		if sn != null:
			if sn.has_method("resolve_world_settlements"):
				var raw_s: String = str(sn.call("resolve_world_settlements", _world_seed, 1))
				var parsed_s: Variant = JSON.parse_string(raw_s)
				if parsed_s is Dictionary and bool((parsed_s as Dictionary).get("ok", false)):
					for it_v: Variant in ((parsed_s as Dictionary).get("settlements", []) as Array):
						if not (it_v is Dictionary):
							continue
						var it: Dictionary = it_v as Dictionary
						var stier: String = str(it.get("tier", "village"))
						var srad: float = float(it.get("radius_m", 64.0 if stier != "camp" else 34.0))
						_atlas_exclusion_sites.append({
							"id": str(it.get("id", "proc_settlement")),
							"kind": stier,
							"center": Vector2(float(it.get("x", 0.0)), float(it.get("z", 0.0))),
							"radius_m": maxf(srad, 42.0),
						})
			sn.free()


func _point_exclusion_status(
	pt: Vector2,
	outer_r: float,
	allow_roadside_verge: bool = false,
	ignore_diorama_id: String = ""
) -> Dictionary:
	_ensure_world_atlas_exclusions()

	# 1. Capital mask rectangles
	for mask_v: Variant in _capital_rects:
		if not (mask_v is Dictionary):
			continue
		var m: Dictionary = mask_v as Dictionary
		var cx: float = clampf(pt.x, float(m.get("min_x", 0.0)), float(m.get("max_x", 0.0)))
		var cz: float = clampf(pt.y, float(m.get("min_z", 0.0)), float(m.get("max_z", 0.0)))
		var r_req: float = outer_r + 16.0
		if pt.distance_squared_to(Vector2(cx, cz)) <= r_req * r_req:
			return {"clear": false, "reason": "capital_mask:" + str(m.get("id", ""))}

	# 2. Atlas capitals, towns, and Rust procedural settlements
	for site: Dictionary in _atlas_exclusion_sites:
		var sctr: Vector2 = site["center"] as Vector2
		var srad: float = float(site["radius_m"])
		var min_d: float = srad + outer_r + 36.0
		if pt.distance_squared_to(sctr) < min_d * min_d:
			return {"clear": false, "reason": "settlement:" + str(site["id"])}

	# 3. Monster lairs (generous scenic buffer so lair clearings never photobomb shrines)
	for lair: Dictionary in _atlas_exclusion_lairs:
		var lctr: Vector2 = lair["center"] as Vector2
		var lrad: float = float(lair["radius_m"])
		var min_d: float = lrad + outer_r + 56.0
		if pt.distance_squared_to(lctr) < min_d * min_d:
			return {"clear": false, "reason": "monster_lair:" + str(lair["id"])}

	# 4. Rivers
	for riv: Dictionary in _atlas_exclusion_rivers:
		var cp: Vector2 = Geometry2D.get_closest_point_to_segment(pt, riv["a"] as Vector2, riv["b"] as Vector2)
		var min_d: float = float(riv["half_width"]) + outer_r + 14.0
		if pt.distance_squared_to(cp) < min_d * min_d:
			return {"clear": false, "reason": "river:" + str(riv["id"])}

	# 5. Trunk roads (strict zero overlap with carriageway; track nearest road for roadside ambush affinity)
	var nearest_road_dist: float = INF
	var nearest_road_tan: Vector2 = Vector2.RIGHT
	for road: Dictionary in _atlas_exclusion_roads:
		var ra: Vector2 = road["a"] as Vector2
		var rb: Vector2 = road["b"] as Vector2
		var cp: Vector2 = Geometry2D.get_closest_point_to_segment(pt, ra, rb)
		var d: float = pt.distance_to(cp)
		var hw: float = float(road["half_width"])
		var clearance: float = (hw + outer_r + 6.0) if allow_roadside_verge else (hw + outer_r + 12.0)
		if d < clearance:
			return {"clear": false, "reason": "road:" + str(road["id"])}
		if d < nearest_road_dist:
			nearest_road_dist = d
			var seg_v: Vector2 = rb - ra
			nearest_road_tan = seg_v.normalized() if seg_v.length_squared() > 1e-4 else Vector2.RIGHT

	# 6. Existing boot and regional dioramas
	for d: Dictionary in _dioramas:
		var did: String = str(d.get("id", ""))
		if did == ignore_diorama_id:
			continue
		var dw: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var dstamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary
		var dr: float = float(dstamp.get("outer_radius_m", float(d.get("radius_m", 18.0))))
		var req: float = outer_r + dr + 18.0
		if pt.distance_squared_to(Vector2(dw.x, dw.z)) < req * req:
			return {"clear": false, "reason": "diorama:" + did}
	for rd_v: Variant in _regional_dioramas_by_sector.values():
		if not (rd_v is Dictionary) or (rd_v as Dictionary).is_empty():
			continue
		var rd: Dictionary = rd_v as Dictionary
		var rdid: String = str(rd.get("id", ""))
		if rdid == ignore_diorama_id:
			continue
		var rw: Vector3 = rd.get("world_pos", Vector3.ZERO) as Vector3
		var rr: float = float(rd.get("outer_radius_m", float(rd.get("radius_m", 11.0))))
		var req: float = outer_r + rr + 24.0
		if pt.distance_squared_to(Vector2(rw.x, rw.z)) < req * req:
			return {"clear": false, "reason": "regional_diorama:" + rdid}

	return {
		"clear": true,
		"reason": "",
		"road_dist_m": nearest_road_dist,
		"road_tangent": nearest_road_tan,
	}


func _sample_local_relief(wx: float, wz: float, radius_m: float, center_y: float) -> Dictionary:
	var min_y: float = center_y
	var max_y: float = center_y
	var sum_y: float = center_y
	var underwater_hits: int = 0
	for k: int in range(8):
		var ang: float = float(k) * (TAU / 8.0)
		var g: Dictionary = _sample_live_ground_at(wx + cos(ang) * radius_m, wz + sin(ang) * radius_m, center_y)
		var gy: float = float(g.get("y_m", center_y))
		min_y = minf(min_y, gy)
		max_y = maxf(max_y, gy)
		sum_y += gy
		if bool(g.get("is_underwater", false)):
			underwater_hits += 1
	return {
		"min_y": min_y,
		"max_y": max_y,
		"avg_y": sum_y / 9.0,
		"relief_m": max_y - min_y,
		"underwater_hits": underwater_hits,
	}


func _biome_apron_colors(palette_key: String, biome_id: String, local_y_rel: float, dist_frac: float, is_riser: bool) -> Color:
	var inner_col: Color
	var outer_col: Color
	var riser_col: Color
	var key: String = palette_key if not palette_key.is_empty() else biome_id
	match key:
		"forest_moss_stone", "whispering_forest":
			inner_col = Color(0.28, 0.39, 0.23, 1.0)
			outer_col = Color(0.24, 0.38, 0.19, 1.0)
			riser_col = Color(0.26, 0.31, 0.20, 1.0)
		"meadow_rutted_verge", "wildflower_meadow", "emerald_meadow":
			# Rich mossy turf green-brown earth matching meadow grass (zero bright flat beige cardboard).
			inner_col = Color(0.30, 0.42, 0.22, 1.0)
			outer_col = Color(0.25, 0.44, 0.19, 1.0)
			riser_col = Color(0.27, 0.34, 0.19, 1.0)
		"canyon_terracotta_gravel", "terracotta_canyon", "redsand_ridge":
			inner_col = Color(0.64, 0.43, 0.27, 1.0)
			outer_col = Color(0.58, 0.39, 0.25, 1.0)
			riser_col = Color(0.48, 0.30, 0.19, 1.0)
		"coastal_dune_sand", "coastal_bay", "coastal_cliffs":
			inner_col = Color(0.75, 0.67, 0.50, 1.0)
			outer_col = Color(0.68, 0.61, 0.45, 1.0)
			riser_col = Color(0.56, 0.51, 0.40, 1.0)
		"alpine_frost_slate", "alpine_snowpeak", "pine_highland":
			inner_col = Color(0.74, 0.78, 0.82, 1.0)
			outer_col = Color(0.84, 0.88, 0.92, 1.0)
			riser_col = Color(0.42, 0.45, 0.50, 1.0)
		"volcanic_basalt_ash", "basalt_gorge":
			inner_col = Color(0.26, 0.27, 0.30, 1.0)
			outer_col = Color(0.22, 0.23, 0.26, 1.0)
			riser_col = Color(0.18, 0.19, 0.22, 1.0)
		"marsh_peat_moss", "marsh_fen":
			inner_col = Color(0.32, 0.41, 0.27, 1.0)
			outer_col = Color(0.25, 0.36, 0.23, 1.0)
			riser_col = Color(0.26, 0.29, 0.23, 1.0)
		"steppe_ochre_slate", "highland_steppe":
			inner_col = Color(0.46, 0.45, 0.29, 1.0)
			outer_col = Color(0.39, 0.45, 0.26, 1.0)
			riser_col = Color(0.34, 0.34, 0.24, 1.0)
		_:
			inner_col = Color(0.44, 0.47, 0.37, 1.0)
			outer_col = Color(0.35, 0.46, 0.29, 1.0)
			riser_col = Color(0.36, 0.36, 0.33, 1.0)

	var strata: float = sin(local_y_rel * 3.1 + dist_frac * 5.0) * 0.032
	var col: Color = riser_col if is_riser else inner_col.lerp(outer_col, smoothstep(0.25, 0.88, dist_frac))
	return Color(
		clampf(col.r + strata, 0.0, 1.0),
		clampf(col.g + strata, 0.0, 1.0),
		clampf(col.b + strata, 0.0, 1.0),
		1.0
	)


## Build a seamless conformal micro-voxel terrain apron that hugs the REAL live
## terrain heightfield across its perimeter (tucking cleanly into live ground at
## `outer_r` with a deep buried skirt so zero floating edges ever appear) while
## gently leveling the inner cradle under the sculpted hero diorama GLB.
func _attach_conformal_diorama_apron(
	parent: Node3D,
	diorama_id: String,
	world_pos: Vector3,
	yaw: float,
	pad_r: float,
	outer_r: float,
	palette_key: String,
	biome_id: String,
	shape_seed: int,
	enable_collision: bool
) -> Dictionary:
	var has_live: bool = _has_live_ground_query()
	# When live V5 textured micro-voxel terrain is active, keep the conformal footing compact
	# under the sculpted hero footprint and recessed cleanly into live ground so the REAL V5
	# textured terrain flows uninterrupted up to every prop (zero flat-colored tabletop slab!),
	# while still catching any downhill micro-dip with a buried stone/earth retaining collar.
	var clamped_outer: float = clampf(pad_r * 0.94, 3.6, 5.8) if has_live else clampf(outer_r, 7.5, 22.0)
	var clamped_pad: float = clampf(pad_r * 0.72, 2.6, clamped_outer * 0.78) if has_live else clampf(pad_r, 3.2, clamped_outer * 0.72)
	var target_step_m: float = 0.42 if has_live else 0.85
	var grid_n: int = clampi(int(round((clamped_outer * 2.0) / target_step_m)), 16, 26)
	var step_m: float = (clamped_outer * 2.0) / float(grid_n)
	var pad_stride: int = grid_n + 2

	var heights: PackedFloat32Array = PackedFloat32Array()
	heights.resize(pad_stride * pad_stride)
	var live_ground_rel: PackedFloat32Array = PackedFloat32Array()
	live_ground_rel.resize(pad_stride * pad_stride)
	var active_cells: PackedByteArray = PackedByteArray()
	active_cells.resize(pad_stride * pad_stride)
	var radial_fracs: PackedFloat32Array = PackedFloat32Array()
	radial_fracs.resize(pad_stride * pad_stride)

	var cos_y: float = cos(yaw)
	var sin_y: float = sin(yaw)
	var seed_phase: float = float(posmod(shape_seed, 628)) * 0.01

	# Sample real live terrain on a coarse 7x7 bilinear grid (49 queries instead of 784!)
	# so conformal aprons stay 60-FPS friendly while hugging real sloped micro-voxel ground cleanly.
	const COARSE_N: int = 6
	var coarse_stride: int = COARSE_N + 1
	var coarse_rel: PackedFloat32Array = PackedFloat32Array()
	coarse_rel.resize(coarse_stride * coarse_stride)
	for cz_i: int in range(coarse_stride):
		var clz: float = -clamped_outer + (float(cz_i) / float(COARSE_N)) * (clamped_outer * 2.0)
		for cx_i: int in range(coarse_stride):
			var clx: float = -clamped_outer + (float(cx_i) / float(COARSE_N)) * (clamped_outer * 2.0)
			var c_rel: float = 0.0
			if has_live:
				var cwx: float = world_pos.x + clx * cos_y + clz * sin_y
				var cwz: float = world_pos.z - clx * sin_y + clz * cos_y
				c_rel = _sample_live_ground_y_fast(cwx, cwz, world_pos.y) - world_pos.y
			coarse_rel[cz_i * coarse_stride + cx_i] = c_rel

	for pz: int in range(pad_stride):
		var lz: float = -clamped_outer + (float(pz - 1) + 0.5) * step_m
		var fz_norm: float = clampf(((lz + clamped_outer) / (clamped_outer * 2.0)) * float(COARSE_N), 0.0, float(COARSE_N) - 0.0001)
		var iz0: int = int(floor(fz_norm))
		var tz: float = fz_norm - float(iz0)
		for px: int in range(pad_stride):
			var lx: float = -clamped_outer + (float(px - 1) + 0.5) * step_m
			var idx: int = pz * pad_stride + px
			var dist: float = sqrt(lx * lx + lz * lz)
			var ang: float = atan2(lz, lx)
			# Organic jagged silhouette — never a rigid circular dinner plate.
			var organic_r: float = clamped_outer * (0.90 + 0.07 * sin(ang * 3.0 + seed_phase) + 0.04 * cos(ang * 5.0 - seed_phase * 1.3))
			var inside_mask: bool = (px >= 1 and px <= grid_n and pz >= 1 and pz <= grid_n and dist <= organic_r)
			active_cells[idx] = 1 if inside_mask else 0
			var r_frac: float = clampf(dist / maxf(organic_r, 1.0), 0.0, 1.0)
			radial_fracs[idx] = r_frac

			var wx: float = world_pos.x + lx * cos_y + lz * sin_y
			var wz: float = world_pos.z - lx * sin_y + lz * cos_y
			var fx_norm: float = clampf(((lx + clamped_outer) / (clamped_outer * 2.0)) * float(COARSE_N), 0.0, float(COARSE_N) - 0.0001)
			var ix0: int = int(floor(fx_norm))
			var tx: float = fx_norm - float(ix0)
			var g00: float = coarse_rel[iz0 * coarse_stride + ix0]
			var g10: float = coarse_rel[iz0 * coarse_stride + ix0 + 1]
			var g01: float = coarse_rel[(iz0 + 1) * coarse_stride + ix0]
			var g11: float = coarse_rel[(iz0 + 1) * coarse_stride + ix0 + 1]
			var g_rel: float = lerpf(lerpf(g00, g10, tx), lerpf(g01, g11, tx), tz)
			live_ground_rel[idx] = g_rel

			var raw_local_y: float = 0.0
			if has_live:
				# Recessed retaining cradle: stays tucked cleanly below live V5 terrain on flat spots
				# while forming a grounded natural stone/earth retaining lip if a downhill slope dips
				# beneath the hero footprint.
				var pad_w: float = 1.0 - smoothstep(clamped_pad * 0.80, organic_r * 0.96, dist)
				var outer_tuck: float = smoothstep(clamped_pad * 0.86, organic_r, dist) * 0.36
				raw_local_y = lerpf(g_rel - 0.12, -0.05, pad_w) - outer_tuck
				raw_local_y = minf(raw_local_y, maxf(g_rel - 0.04, -0.05))
			else:
				var pad_w_s: float = 1.0 - smoothstep(clamped_pad * 0.72, organic_r * 0.90, dist)
				var outer_tuck_s: float = smoothstep(organic_r * 0.66, organic_r, dist) * 0.16
				var micro_relief_s: float = (sin(wx * 0.75 + wz * 0.55) * 0.04) * (1.0 - pad_w_s * 0.85)
				raw_local_y = lerpf(g_rel, 0.04, pad_w_s) + micro_relief_s - outer_tuck_s
			# Crisp 0.125m micro-voxel terrace quantization for organic voxel continuity
			heights[idx] = roundf(raw_local_y * 8.0) * 0.125

	var pos: PackedVector3Array = PackedVector3Array()
	var nrm: PackedVector3Array = PackedVector3Array()
	var col: PackedColorArray = PackedColorArray()
	var indices: PackedInt32Array = PackedInt32Array()
	var col_faces: PackedVector3Array = PackedVector3Array()

	for iz: int in range(grid_n):
		var pz: int = iz + 1
		var z0: float = -clamped_outer + float(iz) * step_m
		var z1: float = z0 + step_m
		for ix: int in range(grid_n):
			var px: int = ix + 1
			var idx: int = pz * pad_stride + px
			if active_cells[idx] == 0:
				continue

			var x0: float = -clamped_outer + float(ix) * step_m
			var x1: float = x0 + step_m
			var y_top: float = heights[idx]
			var skirt_floor: float = minf(y_top, live_ground_rel[idx]) - 2.40

			var h_w: float = heights[idx - 1] if active_cells[idx - 1] == 1 else skirt_floor
			var h_e: float = heights[idx + 1] if active_cells[idx + 1] == 1 else skirt_floor
			var h_n: float = heights[idx - pad_stride] if active_cells[idx - pad_stride] == 1 else skirt_floor
			var h_s: float = heights[idx + pad_stride] if active_cells[idx + pad_stride] == 1 else skirt_floor
			var h_nw: float = heights[idx - pad_stride - 1] if active_cells[idx - pad_stride - 1] == 1 else y_top
			var h_ne: float = heights[idx - pad_stride + 1] if active_cells[idx - pad_stride + 1] == 1 else y_top
			var h_sw: float = heights[idx + pad_stride - 1] if active_cells[idx + pad_stride - 1] == 1 else y_top
			var h_se: float = heights[idx + pad_stride + 1] if active_cells[idx + pad_stride + 1] == 1 else y_top

			var r_frac: float = radial_fracs[idx]
			var top_base: Color = _biome_apron_colors(palette_key, biome_id, y_top, r_frac, false)
			var riser_base: Color = _biome_apron_colors(palette_key, biome_id, y_top - 0.35, r_frac, true)

			var ao0: float = _stamp_corner_ao(y_top, h_w, h_n, h_nw)
			var ao1: float = _stamp_corner_ao(y_top, h_e, h_n, h_ne)
			var ao2: float = _stamp_corner_ao(y_top, h_e, h_s, h_se)
			var ao3: float = _stamp_corner_ao(y_top, h_w, h_s, h_sw)

			var c0: Color = Color(clampf(top_base.r * ao0, 0.0, 1.0), clampf(top_base.g * ao0, 0.0, 1.0), clampf(top_base.b * ao0, 0.0, 1.0), 1.0)
			var c1: Color = Color(clampf(top_base.r * ao1, 0.0, 1.0), clampf(top_base.g * ao1, 0.0, 1.0), clampf(top_base.b * ao1, 0.0, 1.0), 1.0)
			var c2: Color = Color(clampf(top_base.r * ao2, 0.0, 1.0), clampf(top_base.g * ao2, 0.0, 1.0), clampf(top_base.b * ao2, 0.0, 1.0), 1.0)
			var c3: Color = Color(clampf(top_base.r * ao3, 0.0, 1.0), clampf(top_base.g * ao3, 0.0, 1.0), clampf(top_base.b * ao3, 0.0, 1.0), 1.0)

			_push_stamp_quad(
				pos, nrm, col, indices, col_faces, enable_collision,
				Vector3(x0, y_top, z0), Vector3(x1, y_top, z0), Vector3(x1, y_top, z1), Vector3(x0, y_top, z1),
				Vector3.UP, c0, c1, c2, c3
			)

			var lip_c: Color = top_base.lerp(riser_base, 0.50)
			var foot_c: Color = riser_base.darkened(0.18)
			if y_top > h_w + 0.03:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x0, y_top, z0), Vector3(x0, y_top, z1), Vector3(x0, h_w, z1), Vector3(x0, h_w, z0),
					Vector3.LEFT, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_e + 0.03:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x1, y_top, z1), Vector3(x1, y_top, z0), Vector3(x1, h_e, z0), Vector3(x1, h_e, z1),
					Vector3.RIGHT, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_n + 0.03:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x1, y_top, z0), Vector3(x0, y_top, z0), Vector3(x0, h_n, z0), Vector3(x1, h_n, z0),
					Vector3.FORWARD, lip_c, lip_c, foot_c, foot_c
				)
			if y_top > h_s + 0.03:
				_push_stamp_quad(
					pos, nrm, col, indices, col_faces, enable_collision,
					Vector3(x0, y_top, z1), Vector3(x1, y_top, z1), Vector3(x1, h_s, z1), Vector3(x0, h_s, z1),
					Vector3.BACK, lip_c, lip_c, foot_c, foot_c
				)

	if not indices.is_empty():
		var arrays: Array = []
		arrays.resize(Mesh.ARRAY_MAX)
		arrays[Mesh.ARRAY_VERTEX] = pos
		arrays[Mesh.ARRAY_NORMAL] = nrm
		arrays[Mesh.ARRAY_COLOR] = col
		arrays[Mesh.ARRAY_INDEX] = indices

		var mesh: ArrayMesh = ArrayMesh.new()
		mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
		mesh.surface_set_material(0, _shared_terrain_mat)

		var mi: MeshInstance3D = MeshInstance3D.new()
		mi.name = "TerrainStampMesh_%s" % diorama_id
		mi.mesh = mesh
		mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
		mi.visibility_range_end = _budget_vis_end_m
		mi.visibility_range_end_margin = 24.0
		parent.add_child(mi)
		_sculpted_mesh_count += 1

		if enable_collision and not col_faces.is_empty():
			var body: StaticBody3D = StaticBody3D.new()
			body.name = "TerrainStampCollider"
			var cshape: CollisionShape3D = CollisionShape3D.new()
			var concave: ConcavePolygonShape3D = ConcavePolygonShape3D.new()
			concave.backface_collision = true
			concave.set_faces(col_faces)
			cshape.shape = concave
			body.add_child(cshape)
			parent.add_child(body)

	return {
		"grid_n": grid_n,
		"pad_stride": pad_stride,
		"outer_r": clamped_outer,
		"step_m": step_m,
		"heights": heights,
		"active_cells": active_cells,
	}


func _sample_apron_local_y(apron_info: Dictionary, lx: float, lz: float) -> Dictionary:
	var grid_n: int = int(apron_info.get("grid_n", 0))
	if grid_n <= 0:
		return {"inside": false, "local_y": 0.0}
	var outer_r: float = float(apron_info.get("outer_r", 10.0))
	if lx < -outer_r or lx > outer_r or lz < -outer_r or lz > outer_r:
		return {"inside": false, "local_y": 0.0}
	var step_m: float = float(apron_info.get("step_m", 1.0))
	var pad_stride: int = int(apron_info.get("pad_stride", grid_n + 2))
	var ix: int = clampi(int(floor((lx + outer_r) / step_m)), 0, grid_n - 1)
	var iz: int = clampi(int(floor((lz + outer_r) / step_m)), 0, grid_n - 1)
	var idx: int = (iz + 1) * pad_stride + (ix + 1)
	var active_cells: PackedByteArray = apron_info.get("active_cells", PackedByteArray()) as PackedByteArray
	var heights: PackedFloat32Array = apron_info.get("heights", PackedFloat32Array()) as PackedFloat32Array
	if idx < active_cells.size() and active_cells[idx] == 1 and idx < heights.size():
		return {"inside": true, "local_y": heights[idx]}
	return {"inside": false, "local_y": 0.0}


func _sample_plinth_pad_local_y(pad: Dictionary, lx: float, lz: float) -> Dictionary:
	if pad.is_empty():
		return {"inside": false, "local_y": 0.0}
	var c_xz: Vector2 = pad.get("center_xz", Vector2.ZERO) as Vector2
	var pyaw: float = float(pad.get("local_yaw", 0.0))
	var hx: float = float(pad.get("half_x", 0.0))
	var hz: float = float(pad.get("half_z", 0.0))
	var dx: float = lx - c_xz.x
	var dz: float = lz - c_xz.y
	var cy: float = cos(pyaw)
	var sy: float = sin(pyaw)
	# Inverse of Basis(Vector3.UP, pyaw) * Vector3(u, 0, v)
	var u: float = dx * cy - dz * sy
	var v: float = dx * sy + dz * cy
	if absf(u) <= hx + 0.001 and absf(v) <= hz + 0.001:
		return {"inside": true, "local_y": float(pad.get("top_local_y", 0.0))}
	return {"inside": false, "local_y": 0.0}


func _rotate_local_xz(off: Vector2, yaw_rad: float) -> Vector2:
	var cy: float = cos(yaw_rad)
	var sy: float = sin(yaw_rad)
	return Vector2(off.x * cy + off.y * sy, -off.x * sy + off.y * cy)


func _push_oriented_tier_box(
	pos: PackedVector3Array,
	nrm: PackedVector3Array,
	col: PackedColorArray,
	indices: PackedInt32Array,
	col_faces: PackedVector3Array,
	enable_collision: bool,
	center_xz: Vector2,
	yaw_rad: float,
	hx: float,
	hz: float,
	y_top: float,
	y_bot: float,
	top_col: Color,
	lip_col: Color,
	foot_col: Color
) -> void:
	if y_top <= y_bot + 0.01 or hx <= 0.05 or hz <= 0.05:
		return
	var basis_y := Basis(Vector3.UP, yaw_rad)
	var origin := Vector3(center_xz.x, 0.0, center_xz.y)
	var p_nw_t: Vector3 = origin + basis_y * Vector3(-hx, y_top, -hz)
	var p_ne_t: Vector3 = origin + basis_y * Vector3(hx, y_top, -hz)
	var p_se_t: Vector3 = origin + basis_y * Vector3(hx, y_top, hz)
	var p_sw_t: Vector3 = origin + basis_y * Vector3(-hx, y_top, hz)
	var p_nw_b: Vector3 = origin + basis_y * Vector3(-hx, y_bot, -hz)
	var p_ne_b: Vector3 = origin + basis_y * Vector3(hx, y_bot, -hz)
	var p_se_b: Vector3 = origin + basis_y * Vector3(hx, y_bot, hz)
	var p_sw_b: Vector3 = origin + basis_y * Vector3(-hx, y_bot, hz)
	var n_l: Vector3 = basis_y * Vector3.LEFT
	var n_r: Vector3 = basis_y * Vector3.RIGHT
	var n_f: Vector3 = basis_y * Vector3.FORWARD
	var n_b: Vector3 = basis_y * Vector3.BACK

	# Verified CW outward winding matching _attach_conformal_diorama_apron
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_nw_t, p_ne_t, p_se_t, p_sw_t, Vector3.UP, top_col, top_col, top_col, top_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_nw_t, p_sw_t, p_sw_b, p_nw_b, n_l, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_se_t, p_ne_t, p_ne_b, p_se_b, n_r, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_ne_t, p_nw_t, p_nw_b, p_ne_b, n_f, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_sw_t, p_se_t, p_se_b, p_sw_b, n_b, lip_col, lip_col, foot_col, foot_col)


## Sloped outer turf shoulder frustum connecting top footprint (hx_top, hz_top, y_top)
## smoothly outward to (hx_bot, hz_bot, y_bot) with upward-blended normals and verified CW winding.
func _push_oriented_sloped_apron_tier(
	pos: PackedVector3Array,
	nrm: PackedVector3Array,
	col: PackedColorArray,
	indices: PackedInt32Array,
	col_faces: PackedVector3Array,
	enable_collision: bool,
	center_xz: Vector2,
	yaw_rad: float,
	hx_top: float,
	hz_top: float,
	hx_bot: float,
	hz_bot: float,
	y_top: float,
	y_bot: float,
	emit_top: bool,
	top_col: Color,
	lip_col: Color,
	foot_col: Color
) -> void:
	if y_top <= y_bot + 0.01 or hx_top <= 0.05 or hz_top <= 0.05:
		return
	var basis_y := Basis(Vector3.UP, yaw_rad)
	var origin := Vector3(center_xz.x, 0.0, center_xz.y)
	var p_nw_t: Vector3 = origin + basis_y * Vector3(-hx_top, y_top, -hz_top)
	var p_ne_t: Vector3 = origin + basis_y * Vector3(hx_top, y_top, -hz_top)
	var p_se_t: Vector3 = origin + basis_y * Vector3(hx_top, y_top, hz_top)
	var p_sw_t: Vector3 = origin + basis_y * Vector3(-hx_top, y_top, hz_top)
	var p_nw_b: Vector3 = origin + basis_y * Vector3(-hx_bot, y_bot, -hz_bot)
	var p_ne_b: Vector3 = origin + basis_y * Vector3(hx_bot, y_bot, -hz_bot)
	var p_se_b: Vector3 = origin + basis_y * Vector3(hx_bot, y_bot, hz_bot)
	var p_sw_b: Vector3 = origin + basis_y * Vector3(-hx_bot, y_bot, hz_bot)
	var n_l: Vector3 = ((basis_y * Vector3.LEFT) + Vector3.UP * 0.90).normalized()
	var n_r: Vector3 = ((basis_y * Vector3.RIGHT) + Vector3.UP * 0.90).normalized()
	var n_f: Vector3 = ((basis_y * Vector3.FORWARD) + Vector3.UP * 0.90).normalized()
	var n_b: Vector3 = ((basis_y * Vector3.BACK) + Vector3.UP * 0.90).normalized()

	# Verified CW outward winding matching _push_stamp_quad: (v2 - v0).cross(v1 - v0) aligns with n.
	if emit_top:
		_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_nw_t, p_ne_t, p_se_t, p_sw_t, Vector3.UP, top_col, top_col, top_col, top_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_nw_t, p_sw_t, p_sw_b, p_nw_b, n_l, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_se_t, p_ne_t, p_ne_b, p_se_b, n_r, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_ne_t, p_nw_t, p_nw_b, p_ne_b, n_f, lip_col, lip_col, foot_col, foot_col)
	_push_stamp_quad(pos, nrm, col, indices, col_faces, enable_collision, p_sw_t, p_se_t, p_se_b, p_sw_b, n_b, lip_col, lip_col, foot_col, foot_col)


## Batch all per-prop conformal sloped retaining turf aprons for a diorama
## into a single MeshInstance3D (+ optional Jolt StaticBody3D collider) using `_shared_terrain_mat`.
func _attach_prop_plinth_aprons_mesh(
	parent: Node3D,
	diorama_id: String,
	palette_key: String,
	biome_id: String,
	plinth_pads: Array[Dictionary],
	enable_collision: bool
) -> void:
	if plinth_pads.is_empty():
		return
	var pos := PackedVector3Array()
	var nrm := PackedVector3Array()
	var col := PackedColorArray()
	var indices := PackedInt32Array()
	var col_faces := PackedVector3Array()

	for pad: Dictionary in plinth_pads:
		var c_xz: Vector2 = pad.get("center_xz", Vector2.ZERO) as Vector2
		var pyaw: float = float(pad.get("local_yaw", 0.0))
		var hx: float = float(pad.get("half_x", 1.0))
		var hz: float = float(pad.get("half_z", 1.0))
		var y_top: float = float(pad.get("top_local_y", 0.0))
		var y_bot: float = float(pad.get("skirt_bottom_local_y", y_top - 0.85))
		var drop_m: float = maxf(0.45, y_top - y_bot)
		var step1_raw: float = clampf(drop_m * 0.34, 0.14, 0.36)
		var step1_q: float = maxf(0.125, roundf(step1_raw * 8.0) * 0.125)
		var tier1_y: float = y_top - minf(step1_q, drop_m * 0.42)
		var step2_raw: float = clampf(drop_m * 0.68, step1_q + 0.14, maxf(step1_q + 0.14, drop_m - 0.25))
		var step2_q: float = maxf(step1_q + 0.125, roundf(step2_raw * 8.0) * 0.125)
		var tier2_y: float = y_top - minf(step2_q, drop_m * 0.78)

		var top_c: Color = _biome_apron_colors(palette_key, biome_id, y_top, 0.28, false)
		var mid_c: Color = _biome_apron_colors(palette_key, biome_id, tier1_y, 0.58, false)
		var outer_c: Color = _biome_apron_colors(palette_key, biome_id, tier2_y, 0.88, false)
		var riser_c: Color = _biome_apron_colors(palette_key, biome_id, tier1_y - 0.25, 0.72, true)
		var lip0: Color = top_c.lerp(riser_c, 0.28)
		var lip1: Color = mid_c.lerp(outer_c, 0.45)
		var lip2: Color = outer_c.lerp(riser_c, 0.32)
		var foot0: Color = mid_c
		var foot1: Color = outer_c
		var foot2: Color = outer_c.lerp(riser_c, 0.48)

		_push_oriented_sloped_apron_tier(pos, nrm, col, indices, col_faces, enable_collision, c_xz, pyaw, hx, hz, hx + 0.14, hz + 0.14, y_top, tier1_y, true, top_c, lip0, foot0)
		_push_oriented_sloped_apron_tier(pos, nrm, col, indices, col_faces, enable_collision, c_xz, pyaw, hx + 0.14, hz + 0.14, hx + 0.34, hz + 0.34, tier1_y, tier2_y, false, mid_c, lip1, foot1)
		_push_oriented_sloped_apron_tier(pos, nrm, col, indices, col_faces, enable_collision, c_xz, pyaw, hx + 0.34, hz + 0.34, hx + 0.56, hz + 0.56, tier2_y, y_bot, false, outer_c, lip2, foot2)

	if indices.is_empty():
		return
	var arrays: Array = []
	arrays.resize(Mesh.ARRAY_MAX)
	arrays[Mesh.ARRAY_VERTEX] = pos
	arrays[Mesh.ARRAY_NORMAL] = nrm
	arrays[Mesh.ARRAY_COLOR] = col
	arrays[Mesh.ARRAY_INDEX] = indices

	var mesh := ArrayMesh.new()
	mesh.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, arrays)
	mesh.surface_set_material(0, _shared_terrain_mat)

	var mi := MeshInstance3D.new()
	mi.name = "PropPlinthAprons_%s" % diorama_id
	mi.mesh = mesh
	mi.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON
	mi.visibility_range_end = _budget_vis_end_m
	mi.visibility_range_end_margin = 24.0
	parent.add_child(mi)
	_sculpted_mesh_count += 1

	if enable_collision and not col_faces.is_empty():
		var body := StaticBody3D.new()
		body.name = "PropPlinthApronsCollider"
		var cshape := CollisionShape3D.new()
		var concave := ConcavePolygonShape3D.new()
		concave.backface_collision = true
		concave.set_faces(col_faces)
		cshape.shape = concave
		body.add_child(cshape)
		parent.add_child(body)


func _compute_grounded_local_y(
	dio_xform: Transform3D,
	apron_info: Dictionary,
	local_xz: Vector2,
	half_w: float,
	embed_m: float,
	local_yaw: float = 0.0,
	out_plinth_pads: Array[Dictionary] = [],
	build_plinth: bool = false
) -> Dictionary:
	var base_w: Vector3 = dio_xform * Vector3(local_xz.x, 0.0, local_xz.y)
	var center_g: Dictionary = _sample_live_ground_at(base_w.x, base_w.z, dio_xform.origin.y)
	var surf_y: float = float(center_g.get("y_m", dio_xform.origin.y))
	var ap: Dictionary = _sample_apron_local_y(apron_info, local_xz.x, local_xz.y)
	if bool(ap.get("inside", false)):
		surf_y = maxf(surf_y, dio_xform.origin.y + float(ap["local_y"]))

	# Check 4 yaw-rotated footprint corners against real live terrain + diorama center apron.
	var probe_r: float = clampf(half_w * 0.45, 0.4, 2.4)
	var corner_offs: Array[Vector2] = [
		_rotate_local_xz(Vector2(probe_r, probe_r), local_yaw),
		_rotate_local_xz(Vector2(-probe_r, probe_r), local_yaw),
		_rotate_local_xz(Vector2(probe_r, -probe_r), local_yaw),
		_rotate_local_xz(Vector2(-probe_r, -probe_r), local_yaw),
	]
	var min_corner_y: float = surf_y
	var min_raw_terrain_y: float = float(center_g.get("y_m", dio_xform.origin.y))
	var corner_support_ys: PackedFloat32Array = PackedFloat32Array()
	corner_support_ys.resize(corner_offs.size())

	for ci: int in range(corner_offs.size()):
		var off: Vector2 = corner_offs[ci]
		var clx: float = local_xz.x + off.x
		var clz: float = local_xz.y + off.y
		var cw: Vector3 = dio_xform * Vector3(clx, 0.0, clz)
		var cg: Dictionary = _sample_live_ground_at(cw.x, cw.z, surf_y)
		var raw_cy: float = float(cg.get("y_m", surf_y))
		min_raw_terrain_y = minf(min_raw_terrain_y, raw_cy)
		var cy: float = raw_cy
		var cap: Dictionary = _sample_apron_local_y(apron_info, clx, clz)
		if bool(cap.get("inside", false)):
			cy = maxf(cy, dio_xform.origin.y + float(cap["local_y"]))
		corner_support_ys[ci] = cy
		min_corner_y = minf(min_corner_y, cy)

	# Embed cleanly into live surface while staying strictly within <= 0.15m center grounding delta.
	var target_embed: float = clampf(embed_m, 0.04, 0.11)
	var placed_world_y: float = clampf(min_corner_y - 0.03, surf_y - 0.14, surf_y - target_embed)
	var grounding_delta_m: float = absf(placed_world_y - surf_y)
	var raw_corner_gap_m: float = maxf(0.0, placed_world_y - min_corner_y)
	var corner_gap_m: float = raw_corner_gap_m
	var plinth_built: bool = false

	# Build a real biome-matched 3-tier stepped conformal plinth apron beneath any prop whose
	# downhill corners (or wide visual footprint edges) would overhang empty air on sloped terrain.
	if build_plinth:
		var outer_edge_drop: float = 0.0
		var deck_half: float = clampf(maxf(probe_r + 0.08, half_w * 0.68 + 0.14), 0.72, 3.6)
		if raw_corner_gap_m <= 0.04 and half_w >= 1.2:
			var edge_r: float = clampf(half_w * 0.82, probe_r, 3.6)
			for e_off: Vector2 in [
				Vector2(edge_r, edge_r),
				Vector2(-edge_r, edge_r),
				Vector2(edge_r, -edge_r),
				Vector2(-edge_r, -edge_r),
			]:
				var erot: Vector2 = _rotate_local_xz(e_off, local_yaw)
				var ew: Vector3 = dio_xform * Vector3(local_xz.x + erot.x, 0.0, local_xz.y + erot.y)
				var ey: float = _sample_live_ground_y_fast(ew.x, ew.z, surf_y)
				min_raw_terrain_y = minf(min_raw_terrain_y, ey)
				var eap: Dictionary = _sample_apron_local_y(apron_info, local_xz.x + erot.x, local_xz.y + erot.y)
				if bool(eap.get("inside", false)):
					ey = maxf(ey, dio_xform.origin.y + float(eap["local_y"]))
				outer_edge_drop = maxf(outer_edge_drop, placed_world_y - ey)

		if raw_corner_gap_m > 0.04 or outer_edge_drop > 0.12:
			var skirt_r: float = deck_half + 0.56
			var min_skirt_y: float = min_raw_terrain_y
			for s_off: Vector2 in [
				Vector2(skirt_r, skirt_r),
				Vector2(-skirt_r, skirt_r),
				Vector2(skirt_r, -skirt_r),
				Vector2(-skirt_r, -skirt_r),
			]:
				var srot: Vector2 = _rotate_local_xz(s_off, local_yaw)
				var sw: Vector3 = dio_xform * Vector3(local_xz.x + srot.x, 0.0, local_xz.y + srot.y)
				min_skirt_y = minf(min_skirt_y, _sample_live_ground_y_fast(sw.x, sw.z, min_raw_terrain_y))

			# Deck sits flush 1cm beneath the prop base (still <= surf_y - 0.03m, never raising surf_y).
			var deck_world_y: float = placed_world_y + 0.01
			var skirt_bottom_world_y: float = min_skirt_y - 0.45
			var pad_rec: Dictionary = {
				"center_xz": local_xz,
				"local_yaw": local_yaw,
				"half_x": deck_half,
				"half_z": deck_half,
				"top_local_y": deck_world_y - dio_xform.origin.y,
				"skirt_bottom_local_y": skirt_bottom_world_y - dio_xform.origin.y,
				"top_world_y": deck_world_y,
				"skirt_bottom_world_y": skirt_bottom_world_y,
			}
			out_plinth_pads.append(pad_rec)
			plinth_built = true

			# Re-evaluate physical corner support height using the real oriented plinth deck bounds.
			var min_supported_y: float = surf_y
			for ci2: int in range(corner_offs.size()):
				var off2: Vector2 = corner_offs[ci2]
				var sup_y: float = corner_support_ys[ci2]
				var p_ap: Dictionary = _sample_plinth_pad_local_y(pad_rec, local_xz.x + off2.x, local_xz.y + off2.y)
				if bool(p_ap.get("inside", false)):
					sup_y = maxf(sup_y, dio_xform.origin.y + float(p_ap["local_y"]))
				min_supported_y = minf(min_supported_y, sup_y)
			min_corner_y = min_supported_y
			corner_gap_m = maxf(0.0, placed_world_y - min_supported_y)

	return {
		"local_y": placed_world_y - dio_xform.origin.y,
		"world_y": placed_world_y,
		"surface_y": surf_y,
		"min_corner_y": min_corner_y,
		"grounding_delta_m": grounding_delta_m,
		"corner_gap_m": corner_gap_m,
		"raw_corner_gap_m": raw_corner_gap_m,
		"plinth_built": plinth_built,
	}


func _probe_boot_diorama_site(
	did: String,
	archetype: String,
	target_xz: Vector2,
	hint_y: float,
	outer_r: float,
	pad_r: float
) -> Dictionary:
	var is_coastal: bool = (archetype == "coastal_sea_arch_cove")
	var is_crag: bool = (archetype == "bandit_watch_crag")
	var max_relief_pass1: float = 7.5 if is_crag else (5.5 if is_coastal else 5.2)

	var found: bool = false
	var best_xz: Vector2 = target_xz
	var best_g: Dictionary = {}
	var best_rel: Dictionary = {}
	var best_score: float = -1.0e9
	var seed_ang: float = float(posmod(did.hash(), 360)) * PI / 180.0

	# Pass 1: Expanded deterministic spiral (15 rings x 12 angles out to 630m).
	# Pure-2D exclusion check runs before live V5 terrain queries so boot stays snappy.
	var live_probes: int = 0
	for ring_i: int in range(1, 16):
		var rad_probe: float = float(ring_i) * 42.0
		for ang_i: int in range(12):
			var ang: float = seed_ang + float(ang_i) * (TAU / 12.0) + float(ring_i) * 0.37
			var cand := target_xz + Vector2(cos(ang), sin(ang)) * rad_probe
			var ex_c: Dictionary = _point_exclusion_status(cand, outer_r, false, did)
			if not bool(ex_c.get("clear", false)):
				continue
			if live_probes >= 96:
				break
			live_probes += 1
			var gc: Dictionary = _sample_live_ground_at(cand.x, cand.y, hint_y)
			if not bool(gc.get("ok", false)) or bool(gc.get("is_underwater", true)):
				continue
			var gy: float = float(gc["y_m"])
			var rc: Dictionary = _sample_local_relief(cand.x, cand.y, pad_r, gy)
			var rel_m: float = float(rc["relief_m"])
			if int(rc["underwater_hits"]) > 0 or rel_m > max_relief_pass1:
				continue
			var sc: float = 100.0 - rel_m * 14.0 - rad_probe * 0.06
			if is_coastal:
				if gy >= 0.5 and gy <= 14.0:
					sc += 60.0 - absf(gy - 4.5) * 2.5
					if str(gc.get("biome_id", "")) == "coastal_bay":
						sc += 18.0
				elif gy > 24.0:
					sc -= 35.0
			if sc > best_score:
				best_score = sc
				best_xz = cand
				best_g = gc
				best_rel = rc
				found = true
		if live_probes >= 96:
			break
		if found:
			var b_gy: float = float(best_g.get("y_m", 99.0))
			var b_rel: float = float(best_rel.get("relief_m", 99.0))
			if is_coastal:
				if b_gy >= 0.5 and b_gy <= 14.0 and b_rel <= 2.8:
					break
			elif b_rel <= 2.6 and rad_probe <= 252.0:
				break

	# Pass 2: Coastal shoreline elevation-band flank sweep outside Pilot Port's 720m urban mask
	# so coastal_sea_arch_cove resolves cleanly to dry 0.5m..14.0m scenic beach coves.
	var need_coastal_sweep: bool = is_coastal and (
		not found
		or float(best_g.get("y_m", 99.0)) < 0.5
		or float(best_g.get("y_m", 99.0)) > 14.0
		or float(best_rel.get("relief_m", 99.0)) > 5.0
	)
	if need_coastal_sweep:
		var side_first: float = 1.0 if target_xz.x >= 0.0 else -1.0
		var coastal_probes: int = 0
		var coastal_done: bool = false
		var xs: Array[float] = [840.0, 980.0, 1120.0, 1260.0, 1400.0, 1560.0, 1720.0, 1880.0, 2040.0]
		var zs: Array[float] = [-280.0, -160.0, -40.0, 80.0, 200.0, 320.0, 440.0, 560.0]
		for side: float in [side_first, -side_first]:
			for ax: float in xs:
				for cz: float in zs:
					var cand_c := Vector2(side * ax, cz)
					var ex_cc: Dictionary = _point_exclusion_status(cand_c, outer_r, false, did)
					if not bool(ex_cc.get("clear", false)):
						continue
					if coastal_probes >= 96:
						coastal_done = true
						break
					coastal_probes += 1
					var gc2: Dictionary = _sample_live_ground_at(cand_c.x, cand_c.y, 6.0)
					if not bool(gc2.get("ok", false)) or bool(gc2.get("is_underwater", true)):
						continue
					var gy2: float = float(gc2["y_m"])
					if gy2 < 0.5 or gy2 > 22.0:
						continue
					var rc2: Dictionary = _sample_local_relief(cand_c.x, cand_c.y, pad_r, gy2)
					var rel2: float = float(rc2["relief_m"])
					if int(rc2["underwater_hits"]) > 0 or rel2 > 7.0:
						continue
					var dist_c: float = cand_c.distance_to(target_xz)
					var sc2: float = 110.0 - rel2 * 15.0 - dist_c * 0.015
					if gy2 <= 14.0:
						sc2 += 62.0 - absf(gy2 - 4.5) * 2.5
					if str(gc2.get("biome_id", "")) == "coastal_bay":
						sc2 += 20.0
					if sc2 > best_score:
						best_score = sc2
						best_xz = cand_c
						best_g = gc2
						best_rel = rc2
						found = true
					if gy2 <= 14.0 and rel2 <= 2.6:
						coastal_done = true
						break
				if coastal_done:
					break
			if coastal_done:
				break

	# Pass 3: Wide wilderness fallback spiral (680m..1220m, strictly honoring all exclusions & water checks).
	if not found:
		var max_relief_pass3: float = 11.0 if is_crag else 8.5
		var wide_probes: int = 0
		var wide_radii: Array[float] = [680.0, 800.0, 920.0, 1060.0, 1220.0]
		for wr_i: int in range(wide_radii.size()):
			var w_rad: float = wide_radii[wr_i]
			for ang_i2: int in range(16):
				var ang2: float = seed_ang + float(ang_i2) * (TAU / 16.0) + float(wr_i) * 0.29
				var cand_w := target_xz + Vector2(cos(ang2), sin(ang2)) * w_rad
				var ex_w: Dictionary = _point_exclusion_status(cand_w, outer_r, false, did)
				if not bool(ex_w.get("clear", false)):
					continue
				if wide_probes >= 64:
					break
				wide_probes += 1
				var gcw: Dictionary = _sample_live_ground_at(cand_w.x, cand_w.y, hint_y)
				if not bool(gcw.get("ok", false)) or bool(gcw.get("is_underwater", true)):
					continue
				var gyw: float = float(gcw["y_m"])
				var rcw: Dictionary = _sample_local_relief(cand_w.x, cand_w.y, pad_r, gyw)
				var relw: float = float(rcw["relief_m"])
				if int(rcw["underwater_hits"]) > 0 or relw > max_relief_pass3:
					continue
				var scw: float = 80.0 - relw * 10.0 - w_rad * 0.03
				if scw > best_score:
					best_score = scw
					best_xz = cand_w
					best_g = gcw
					best_rel = rcw
					found = true
			if wide_probes >= 64 or (found and float(best_rel.get("relief_m", 99.0)) <= 4.5):
				break

	return {
		"valid": found,
		"xz": best_xz,
		"ground": best_g,
		"relief": best_rel,
	}


func _apply_live_grounding_to_boot_dioramas() -> void:
	if not _has_live_ground_query() or _dioramas.is_empty():
		return
	_live_grounding_applied = true
	_ensure_world_atlas_exclusions()

	for d: Dictionary in _dioramas:
		var did: String = str(d.get("id", ""))
		var dio_node: Node3D = _diorama_nodes.get(did, null) as Node3D
		if dio_node == null or not is_instance_valid(dio_node):
			continue
		var archetype: String = str(d.get("archetype", ""))
		var cur_pos: Vector3 = d.get("world_pos", dio_node.position) as Vector3
		var yaw: float = float(d.get("yaw", 0.0))
		var stamp: Dictionary = d.get("terrain_stamp", {}) as Dictionary
		var outer_r: float = clampf(float(stamp.get("outer_radius_m", float(d.get("radius_m", 16.0)))), 10.0, 20.0)
		var pad_r: float = clampf(outer_r * 0.54, 4.8, 10.5)

		var target_xz := Vector2(cur_pos.x, cur_pos.z)
		var g_here: Dictionary = _sample_live_ground_at(target_xz.x, target_xz.y, cur_pos.y)
		var rel_here: Dictionary = _sample_local_relief(target_xz.x, target_xz.y, pad_r, float(g_here["y_m"]))
		var ex_here: Dictionary = _point_exclusion_status(target_xz, outer_r, false, did)
		var valid_here: bool = bool(g_here.get("ok", false)) and bool(ex_here.get("clear", false)) and not bool(g_here.get("is_underwater", true)) and float(rel_here["relief_m"]) <= 4.6 and int(rel_here["underwater_hits"]) == 0

		# If legacy v0.2 coordinates landed underwater, on a cliff, or inside an atlas road/town/lair,
		# deterministically relocate onto the nearest clean, dry, gently sloped scenic ground.
		if not valid_here:
			var probe_res: Dictionary = _probe_boot_diorama_site(did, archetype, target_xz, cur_pos.y, outer_r, pad_r)
			if bool(probe_res.get("valid", false)):
				target_xz = probe_res["xz"] as Vector2
				g_here = probe_res["ground"] as Dictionary
				rel_here = probe_res["relief"] as Dictionary
				valid_here = true

		var live_y: float = float(g_here.get("y_m", cur_pos.y))
		var live_pad_y: float = lerpf(live_y, float(rel_here.get("min_y", live_y)), 0.35) + 0.04
		var new_world_pos := Vector3(target_xz.x, live_pad_y, target_xz.y)
		var live_biome: String = str(g_here.get("biome_id", ""))
		if not live_biome.is_empty():
			d["biome"] = live_biome
			dio_node.set_meta("biome", live_biome)

		dio_node.transform = Transform3D(Basis(Vector3.UP, yaw), new_world_pos)
		d["world_pos"] = new_world_pos
		d["live_grounded"] = valid_here
		d["grounding_fallback"] = not valid_here

		# Remove old flat-plane TerrainStampMesh / TerrainStampCollider / PropPlinthAprons and rebuild conformal geometry.
		for child: Node in dio_node.get_children():
			if (
				child.name.begins_with("TerrainStampMesh_")
				or child.name == "TerrainStampCollider"
				or child.name.begins_with("PropPlinthAprons_")
				or child.name == "PropPlinthApronsCollider"
			):
				dio_node.remove_child(child)
				child.free()

		var apron_info: Dictionary = _attach_conformal_diorama_apron(
			dio_node,
			did,
			new_world_pos,
			yaw,
			pad_r,
			outer_r,
			"",
			live_biome,
			did.hash(),
			_live_enable_collision
		)

		# Re-ground every child prop anchor and interactable fixture to the exact live surface,
		# emitting batched conformal stepped plinth aprons wherever sloped corners would overhang.
		var plinth_pads: Array[Dictionary] = []
		var max_delta_m: float = 0.0
		var max_corner_gap_m: float = 0.0
		var max_raw_corner_gap_m: float = 0.0
		for child: Node in dio_node.get_children():
			if not (child is Node3D):
				continue
			var cn: Node3D = child as Node3D
			if cn.has_meta("diorama_prop_anchor") or cn.name.begins_with("Interact_"):
				var lp: Vector3 = cn.position
				var prop_half_w: float = 2.4 if cn.has_meta("diorama_prop_anchor") else 0.7
				var gres: Dictionary = _compute_grounded_local_y(
					dio_node.transform,
					apron_info,
					Vector2(lp.x, lp.z),
					prop_half_w,
					0.06,
					cn.rotation.y,
					plinth_pads,
					true
				)
				cn.position = Vector3(lp.x, float(gres["local_y"]), lp.z)
				cn.set_meta("grounding_delta_m", float(gres["grounding_delta_m"]))
				cn.set_meta("corner_gap_m", float(gres["corner_gap_m"]))
				cn.set_meta("raw_corner_gap_m", float(gres["raw_corner_gap_m"]))
				max_delta_m = maxf(max_delta_m, float(gres["grounding_delta_m"]))
				max_corner_gap_m = maxf(max_corner_gap_m, float(gres["corner_gap_m"]))
				max_raw_corner_gap_m = maxf(max_raw_corner_gap_m, float(gres["raw_corner_gap_m"]))
			elif cn.name == "ArchetypeSculptedFeatures":
				# Hide legacy coarse procedural prism fallbacks when live terrain & sculpted catalog GLBs are active.
				cn.visible = false
		_attach_prop_plinth_aprons_mesh(dio_node, did, "", live_biome, plinth_pads, _live_enable_collision)
		d["max_grounding_delta_m"] = max_delta_m
		d["max_corner_gap_m"] = max_corner_gap_m
		d["max_raw_corner_gap_m"] = max_raw_corner_gap_m
		d["plinth_pads"] = plinth_pads
		d["has_prop_plinths"] = not plinth_pads.is_empty()

		# Sync interactables & ecology zone world positions after live grounding.
		for rec: Dictionary in _interactables:
			if str(rec.get("diorama_id", "")) == did:
				var inode: Node3D = rec.get("node", null) as Node3D
				if inode != null and is_instance_valid(inode):
					rec["world_pos"] = dio_node.transform * inode.position
		for ez: Dictionary in _ecology_spawn_zones:
			if str(ez.get("diorama_id", "")) == did:
				ez["world_pos"] = new_world_pos
				if not live_biome.is_empty():
					ez["biome"] = live_biome


func _sector_hash(sx: int, sz: int, salt: int) -> int:
	var h: int = (_world_seed * 1103515245) ^ (sx * 73856093) ^ (sz * 19349663) ^ (salt * 83492791)
	h = (h ^ (h >> 16)) * 2246822519
	h = h ^ (h >> 13)
	return h & 0x7FFFFFFF


func _select_template_for_biome(biome_id: String, sector: Vector2i, near_road: bool, prefer_coastal: bool) -> Dictionary:
	if prefer_coastal and biome_id in ["coastal_bay", "marsh_fen", "wildflower_meadow"]:
		return REGIONAL_SCENIC_DIORAMA_TEMPLATES["coastal_whalebone_saltpan_cove"] as Dictionary
	if near_road and biome_id in ["wildflower_meadow", "highland_steppe", "whispering_forest"]:
		if posmod(_sector_hash(sector.x, sector.y, 17), 2) == 0 or biome_id == "wildflower_meadow":
			return REGIONAL_SCENIC_DIORAMA_TEMPLATES["roadside_overturned_gilded_coach"] as Dictionary
	var pool: Array = BIOME_DIORAMA_POOLS.get(biome_id, ["forest_sunken_stone_gate", "steppe_fallen_sword_monolith"]) as Array
	if pool.is_empty():
		return REGIONAL_SCENIC_DIORAMA_TEMPLATES["forest_sunken_stone_gate"] as Dictionary
	var pick_idx: int = posmod(sector.x * 3 + sector.y * 5 + _sector_hash(sector.x, sector.y, 29), pool.size())
	var tid: String = str(pool[pick_idx])
	return REGIONAL_SCENIC_DIORAMA_TEMPLATES.get(tid, REGIONAL_SCENIC_DIORAMA_TEMPLATES["forest_sunken_stone_gate"]) as Dictionary


## Deterministically stream world-integrated scenic micro-dioramas across all biomes
## in the 3x3 macro-sector neighborhood around `focus_pos`, avoiding capitals, towns,
## roads, rivers, monster lairs, cliffs, and open water.
func ensure_regional_dioramas_around(focus_pos: Vector3, force_refresh: bool = false) -> Dictionary:
	if not _has_live_ground_query() or not focus_pos.is_finite():
		return {"ok": false, "reason": "no_live_ground_query", "regional_diorama_count": _regional_diorama_count}
	_ensure_shared_resources()
	if _dioramas_root == null or not is_instance_valid(_dioramas_root):
		_create_scene_roots()
	if _live_hydrator == null:
		_live_hydrator = HYDRATOR_SCRIPT.new() as RefCounted

	var focus_sector := Vector2i(
		floori(focus_pos.x / REGIONAL_DIORAMA_SECTOR_M),
		floori(focus_pos.z / REGIONAL_DIORAMA_SECTOR_M)
	)
	if not force_refresh and focus_sector == _regional_last_focus_sector and not _regional_dioramas_by_sector.is_empty():
		return {
			"ok": true,
			"cached": true,
			"focus_sector": focus_sector,
			"regional_diorama_count": _regional_diorama_count,
		}
	_regional_last_focus_sector = focus_sector
	_ensure_world_atlas_exclusions()

	# 1. Evict distant sectors cleanly (zero orphan leaks!)
	var evicted: int = 0
	var focus_xz := Vector2(focus_pos.x, focus_pos.z)
	for sec_v: Variant in _regional_dioramas_by_sector.keys():
		var sec: Vector2i = sec_v as Vector2i
		var sec_ctr := (Vector2(sec) + Vector2(0.5, 0.5)) * REGIONAL_DIORAMA_SECTOR_M
		if sec_ctr.distance_to(focus_xz) > REGIONAL_DIORAMA_EVICT_DIST_M:
			_evict_regional_sector(sec)
			evicted += 1

	# 2. Populate any unloaded sectors in the 3x3 neighborhood (strictly hydrate only within HYDRATE_RADIUS_M
	#    or when the sector is the focus sector itself so streaming stays crisp at 60 FPS!).
	var newly_spawned: int = 0
	for dz: int in range(-REGIONAL_DIORAMA_LOAD_RADIUS_SECTORS, REGIONAL_DIORAMA_LOAD_RADIUS_SECTORS + 1):
		for dx: int in range(-REGIONAL_DIORAMA_LOAD_RADIUS_SECTORS, REGIONAL_DIORAMA_LOAD_RADIUS_SECTORS + 1):
			var sec := Vector2i(focus_sector.x + dx, focus_sector.y + dz)
			if _regional_dioramas_by_sector.has(sec):
				continue
			var sec_ctr := (Vector2(sec) + Vector2(0.5, 0.5)) * REGIONAL_DIORAMA_SECTOR_M
			if sec != focus_sector and sec_ctr.distance_to(focus_xz) > REGIONAL_DIORAMA_HYDRATE_RADIUS_M + 260.0:
				continue
			var placed_rec: Dictionary = _try_spawn_regional_diorama_in_sector(sec)
			_regional_dioramas_by_sector[sec] = placed_rec
			if not placed_rec.is_empty():
				newly_spawned += 1

	_recount_regional_dioramas()
	return {
		"ok": true,
		"cached": false,
		"focus_sector": focus_sector,
		"newly_spawned": newly_spawned,
		"evicted": evicted,
		"regional_diorama_count": _regional_diorama_count,
	}


func _evict_regional_sector(sec: Vector2i) -> void:
	var rec_v: Variant = _regional_dioramas_by_sector.get(sec, {})
	if rec_v is Dictionary and not (rec_v as Dictionary).is_empty():
		var did: String = str((rec_v as Dictionary).get("id", ""))
		if not did.is_empty():
			for idx: int in range(_interactables.size() - 1, -1, -1):
				if str(_interactables[idx].get("diorama_id", "")) == did:
					var k: String = str(_interactables[idx].get("key", ""))
					_interactable_by_key.erase(k)
					_interactables.remove_at(idx)
			for idx: int in range(_ecology_spawn_zones.size() - 1, -1, -1):
				if str(_ecology_spawn_zones[idx].get("diorama_id", "")) == did:
					_ecology_spawn_zones.remove_at(idx)
	_regional_dioramas_by_sector.erase(sec)
	var node_v: Variant = _regional_diorama_nodes_by_sector.get(sec, null)
	if is_instance_valid(node_v) and node_v is Node:
		var n: Node = node_v as Node
		if n.get_parent() != null:
			n.get_parent().remove_child(n)
		n.free()
	_regional_diorama_nodes_by_sector.erase(sec)


func _recount_regional_dioramas() -> void:
	var cnt: int = 0
	for rec_v: Variant in _regional_dioramas_by_sector.values():
		if rec_v is Dictionary and not (rec_v as Dictionary).is_empty():
			cnt += 1
	_regional_diorama_count = cnt


func _try_spawn_regional_diorama_in_sector(sec: Vector2i) -> Dictionary:
	var sec_origin := Vector2(float(sec.x) * REGIONAL_DIORAMA_SECTOR_M, float(sec.y) * REGIONAL_DIORAMA_SECTOR_M)
	var margin_m: float = 44.0
	var span_m: float = REGIONAL_DIORAMA_SECTOR_M - margin_m * 2.0

	var best_cand: Dictionary = {}
	var best_score: float = -1.0e9

	# Build deterministic probe set: 24 sector interior probes + up to 4 roadside verge probes
	# + fine shoreline probes for coastal sectors so beach dioramas sit right beside ocean water.
	var probe_pts: Array[Vector2] = []
	for pi: int in range(24):
		var hx: int = _sector_hash(sec.x, sec.y, 101 + pi * 13)
		var hz: int = _sector_hash(sec.x, sec.y, 211 + pi * 17)
		var u: float = float(posmod(hx, 1000)) / 999.0
		var v: float = float(posmod(hz, 1000)) / 999.0
		probe_pts.append(sec_origin + Vector2(margin_m + u * span_m, margin_m + v * span_m))

	# Coastal belt spans near z in [-260, +620]: add structured beach-line probes if this sector touches it.
	if sec_origin.y <= 640.0 and (sec_origin.y + REGIONAL_DIORAMA_SECTOR_M) >= -260.0:
		for gx_i: int in range(4):
			for gz_i: int in range(4):
				var bx: float = sec_origin.x + margin_m + (float(gx_i) + 0.5) * (span_m / 4.0)
				var bz: float = sec_origin.y + margin_m + (float(gz_i) + 0.5) * (span_m / 4.0)
				probe_pts.append(Vector2(bx, bz))

	# Add road-adjacent verge probes if any trunk road crosses this sector
	var sec_rect := Rect2(sec_origin, Vector2(REGIONAL_DIORAMA_SECTOR_M, REGIONAL_DIORAMA_SECTOR_M))
	var road_probes_added: int = 0
	for road: Dictionary in _atlas_exclusion_roads:
		if road_probes_added >= 4:
			break
		var ra: Vector2 = road["a"] as Vector2
		var rb: Vector2 = road["b"] as Vector2
		var mid: Vector2 = (ra + rb) * 0.5
		if not sec_rect.has_point(mid) and not sec_rect.has_point(ra) and not sec_rect.has_point(rb):
			continue
		var seg_dir: Vector2 = (rb - ra).normalized() if (rb - ra).length_squared() > 1e-4 else Vector2.RIGHT
		var perp: Vector2 = Vector2(-seg_dir.y, seg_dir.x)
		var side: float = 1.0 if (posmod(_sector_hash(sec.x, sec.y, 409 + road_probes_added), 2) == 0) else -1.0
		var verge_off: float = float(road["half_width"]) + 24.0
		var p_on: Vector2 = ra.lerp(rb, 0.35 + float(road_probes_added) * 0.14)
		var cand_v: Vector2 = p_on + perp * (side * verge_off)
		if sec_rect.has_point(cand_v):
			probe_pts.append(cand_v)
			road_probes_added += 1

	for idx_p: int in range(probe_pts.size()):
		var pt: Vector2 = probe_pts[idx_p]
		var gs: Dictionary = _sample_live_ground_at(pt.x, pt.y, 40.0)
		if not bool(gs.get("ok", false)) or bool(gs.get("is_underwater", true)):
			continue
		var gy: float = float(gs["y_m"])
		var bio: String = str(gs.get("biome_id", ""))
		if bio.is_empty():
			continue
		if gy < 1.1 or gy > 275.0:
			continue
		if float(gs.get("river_factor", 0.0)) > 0.25:
			continue

		var ex: Dictionary = _point_exclusion_status(pt, 12.0, true)
		if not bool(ex.get("clear", false)):
			continue

		var road_dist: float = float(ex.get("road_dist_m", INF))
		var near_road: bool = road_dist >= 16.0 and road_dist <= 56.0
		var prefer_coastal: bool = (bio == "coastal_bay" and gy <= 16.0)
		var tmpl: Dictionary = _select_template_for_biome(bio, sec, near_road, prefer_coastal)
		var outer_r: float = float(tmpl.get("outer_radius_m", 11.0))
		var pad_r: float = float(tmpl.get("pad_radius_m", 5.5))

		# Re-check strict road clearance for non-roadside templates
		if not bool(tmpl.get("roadside_affinity", false)):
			var ex_strict: Dictionary = _point_exclusion_status(pt, outer_r, false)
			if not bool(ex_strict.get("clear", false)):
				continue

		var rel: Dictionary = _sample_local_relief(pt.x, pt.y, pad_r + 1.5, gy)
		if int(rel["underwater_hits"]) > 0:
			continue
		var relief_m: float = float(rel["relief_m"])
		if relief_m > 3.2:
			continue
		var rel_outer: Dictionary = _sample_local_relief(pt.x, pt.y, outer_r * 0.85, gy)
		var outer_relief_m: float = float(rel_outer["relief_m"])
		if outer_relief_m > 6.5:
			continue

		var score: float = 100.0 - relief_m * 32.0 - outer_relief_m * 16.0
		if bool(tmpl.get("roadside_affinity", false)) and near_road:
			score += 28.0

		var sea_dir := Vector2.ZERO
		if bio == "coastal_bay":
			# Strongly prefer true low-elevation sandy beach / tidal dunes right beside ocean water
			# while still rewarding flatter outer footprints over steep dune drop-offs.
			if gy >= 1.2 and gy <= 11.5:
				score += 50.0 - absf(gy - 4.8) * 3.0
				for sd: Vector2 in [Vector2(0.0, 1.0), Vector2(0.7, 0.7), Vector2(-0.7, 0.7), Vector2(1.0, 0.0), Vector2(-1.0, 0.0), Vector2(0.0, -1.0)]:
					var wy75: float = _sample_live_ground_y_fast(pt.x + sd.x * 75.0, pt.y + sd.y * 75.0, 4.0)
					var wy135: float = _sample_live_ground_y_fast(pt.x + sd.x * 135.0, pt.y + sd.y * 135.0, 4.0)
					if wy75 <= 0.6 or wy135 <= 0.2:
						score += 42.0
						sea_dir = sd
						break
			elif gy > 18.0:
				score -= 40.0

		if score > best_score:
			best_score = score
			best_cand = {
				"xz": pt,
				"ground": gs,
				"relief": rel,
				"ex": ex,
				"template": tmpl,
				"sea_dir": sea_dir,
			}

	if best_cand.is_empty():
		return {}

	var chosen_xz: Vector2 = best_cand["xz"] as Vector2
	var chosen_g: Dictionary = best_cand["ground"] as Dictionary
	var chosen_rel: Dictionary = best_cand["relief"] as Dictionary
	var chosen_ex: Dictionary = best_cand["ex"] as Dictionary
	var tmpl: Dictionary = best_cand["template"] as Dictionary
	var gy_c: float = float(chosen_g["y_m"])
	var pad_y: float = lerpf(gy_c, float(chosen_rel["min_y"]), 0.25)
	var world_pos := Vector3(chosen_xz.x, pad_y, chosen_xz.y)

	var yaw: float = float(posmod(_sector_hash(sec.x, sec.y, 733), 360)) * PI / 180.0
	var sea_dir_c: Vector2 = best_cand.get("sea_dir", Vector2.ZERO) as Vector2
	if sea_dir_c.length_squared() > 0.1:
		# Face inland (+Z local points landward toward approaching explorer, so ocean sits as dramatic backdrop!)
		var land_dir: Vector2 = (-sea_dir_c).normalized()
		yaw = atan2(land_dir.x, land_dir.y)
	elif bool(tmpl.get("roadside_affinity", false)) and float(chosen_ex.get("road_dist_m", INF)) < 64.0:
		var rtan: Vector2 = chosen_ex.get("road_tangent", Vector2.RIGHT) as Vector2
		yaw = atan2(rtan.x, rtan.y) + 0.35

	return _hydrate_regional_diorama(sec, tmpl, world_pos, yaw, str(chosen_g["biome_id"]), chosen_rel)


func _hydrate_regional_diorama(
	sec: Vector2i,
	tmpl: Dictionary,
	world_pos: Vector3,
	yaw: float,
	biome_id: String,
	relief_info: Dictionary
) -> Dictionary:
	var tmpl_id: String = str(tmpl.get("id", "scenic_diorama"))
	var did: String = "regional_%s_%d_%d" % [tmpl_id, sec.x, sec.y]
	var archetype: String = str(tmpl.get("archetype", "wayside_shrine_grove"))
	var pad_r: float = float(tmpl.get("pad_radius_m", 5.5))
	var outer_r: float = float(tmpl.get("outer_radius_m", 11.0))
	var palette_key: String = str(tmpl.get("palette", biome_id))

	var dio_node := Node3D.new()
	dio_node.name = "Diorama_%s" % did
	dio_node.transform = Transform3D(Basis(Vector3.UP, yaw), world_pos)
	dio_node.set_meta("diorama_id", did)
	dio_node.set_meta("template_id", tmpl_id)
	dio_node.set_meta("archetype", archetype)
	dio_node.set_meta("biome", biome_id)
	dio_node.set_meta("radius_m", outer_r)
	dio_node.set_meta("regional_diorama", true)
	dio_node.set_meta("sector_coord", sec)
	_dioramas_root.add_child(dio_node)
	_regional_diorama_nodes_by_sector[sec] = dio_node

	# 1. Conformal live-terrain-blended micro-voxel apron
	var apron_info: Dictionary = _attach_conformal_diorama_apron(
		dio_node,
		did,
		world_pos,
		yaw,
		pad_r,
		outer_r,
		palette_key,
		biome_id,
		_sector_hash(sec.x, sec.y, 919),
		_live_enable_collision
	)

	var hydrated_props: Array[Dictionary] = []
	var plinth_pads: Array[Dictionary] = []
	var max_grounding_delta_m: float = 0.0
	var max_corner_gap_m: float = 0.0
	var max_raw_corner_gap_m: float = 0.0

	# 2. Hero sculpted micro-diorama GLB seated flush on the leveled pad (or conformal plinth on slopes)
	var hero_spec: Dictionary = tmpl.get("hero", {}) as Dictionary
	var hero_asset: String = _resolve_preferred_diorama_asset(
		str(hero_spec.get("asset_id", "")),
		str(hero_spec.get("fallback_id", ""))
	)
	var hero_scale: float = float(hero_spec.get("scale", 1.0))
	var hero_embed: float = float(hero_spec.get("embed_m", 0.05))
	var hero_half_w: float = clampf(2.6 * hero_scale, 1.8, 3.6)
	if not hero_asset.is_empty():
		var hero_g: Dictionary = _compute_grounded_local_y(dio_node.transform, apron_info, Vector2.ZERO, hero_half_w, hero_embed, 0.0, plinth_pads, true)
		var hero_xf := Transform3D(Basis.IDENTITY, Vector3(0.0, float(hero_g["local_y"]), 0.0))
		var hres: Dictionary = _live_hydrator.call("hydrate_asset", hero_asset, dio_node, hero_xf, {
			"node_name": "Hero_%s" % hero_asset,
			"collision": _live_enable_collision,
			"visual_scale": Vector3(hero_scale, hero_scale, hero_scale),
		}) as Dictionary
		var h_src: String = str(hres.get("hydrated_from", "fallback"))
		_hydration_counts[h_src] = int(_hydration_counts.get(h_src, 0)) + 1
		_diorama_glb_prop_count += 1
		max_grounding_delta_m = maxf(max_grounding_delta_m, float(hero_g["grounding_delta_m"]))
		max_corner_gap_m = maxf(max_corner_gap_m, float(hero_g["corner_gap_m"]))
		max_raw_corner_gap_m = maxf(max_raw_corner_gap_m, float(hero_g["raw_corner_gap_m"]))
		var hnode: Node3D = hres.get("node", null) as Node3D
		if hnode != null and is_instance_valid(hnode):
			hnode.set_meta("diorama_id", did)
			hnode.set_meta("diorama_role", "hero")
			hnode.set_meta("grounding_delta_m", float(hero_g["grounding_delta_m"]))
			hnode.set_meta("corner_gap_m", float(hero_g["corner_gap_m"]))
			hnode.set_meta("raw_corner_gap_m", float(hero_g["raw_corner_gap_m"]))
			_apply_diorama_node_visibility(hnode, true)
		hydrated_props.append({
			"anchor_id": "hero",
			"asset_id": hero_asset,
			"role": "hero",
			"hydrated_from": h_src,
			"grounding_delta_m": float(hero_g["grounding_delta_m"]),
			"corner_gap_m": float(hero_g["corner_gap_m"]),
			"raw_corner_gap_m": float(hero_g["raw_corner_gap_m"]),
			"plinth_built": bool(hero_g["plinth_built"]),
			"ok": bool(hres.get("ok", false)),
		})

	# 3. Individually live-grounded companion micro-diorama props & biome flora
	var companions: Array = tmpl.get("companions", []) as Array
	for comp_v: Variant in companions:
		if not (comp_v is Dictionary):
			continue
		var comp: Dictionary = comp_v as Dictionary
		var comp_asset: String = _resolve_preferred_diorama_asset(str(comp.get("asset_id", "")), "")
		if comp_asset.is_empty():
			continue
		var cid: String = str(comp.get("id", comp_asset))
		var off: Vector2 = comp.get("offset", Vector2.ZERO) as Vector2
		var cyaw: float = float(comp.get("yaw", 0.0))
		var cscale: float = clampf(float(comp.get("scale", 1.0)), 0.5, 1.8)
		var cembed: float = float(comp.get("embed_m", 0.07))
		var chalf_w: float = float(comp.get("half_w", 1.6))

		var cw_probe: Vector3 = dio_node.transform * Vector3(off.x, 0.0, off.y)
		var cg_probe: Dictionary = _sample_live_ground_at(cw_probe.x, cw_probe.z, world_pos.y)
		if bool(cg_probe.get("is_underwater", false)):
			continue
		var cg_y: float = float(cg_probe.get("height_m", world_pos.y))
		if FloraPolicy.is_coastal_excluded_intertidal_tree(StringName(comp_asset)):
			var comp_zone: StringName = FloraPolicy.zone_at(Vector2(cw_probe.x, cw_probe.z), {"biome": biome_id, "elevation_m": cg_y})
			if not FloraPolicy.admit(StringName(comp_asset), StringName(biome_id), comp_zone, &"canopy", cg_y):
				comp_asset = _resolve_preferred_diorama_asset("c10_alp_cliff_welcome_pine", "c10_cst_windbent_coastal_palm")
				if comp_asset.is_empty():
					continue
		var comp_g: Dictionary = _compute_grounded_local_y(dio_node.transform, apron_info, off, chalf_w, cembed, cyaw, plinth_pads, true)
		var comp_xf := Transform3D(Basis(Vector3.UP, cyaw), Vector3(off.x, float(comp_g["local_y"]), off.y))
		var cres: Dictionary = _live_hydrator.call("hydrate_asset", comp_asset, dio_node, comp_xf, {
			"node_name": "%s_%s" % [cid, comp_asset],
			"collision": _live_enable_collision and chalf_w >= 1.5,
			"visual_scale": Vector3(cscale, cscale, cscale),
		}) as Dictionary
		var c_src: String = str(cres.get("hydrated_from", "fallback"))
		_hydration_counts[c_src] = int(_hydration_counts.get(c_src, 0)) + 1
		_diorama_glb_prop_count += 1
		max_grounding_delta_m = maxf(max_grounding_delta_m, float(comp_g["grounding_delta_m"]))
		max_corner_gap_m = maxf(max_corner_gap_m, float(comp_g["corner_gap_m"]))
		max_raw_corner_gap_m = maxf(max_raw_corner_gap_m, float(comp_g["raw_corner_gap_m"]))
		var cnode: Node3D = cres.get("node", null) as Node3D
		if cnode != null and is_instance_valid(cnode):
			cnode.set_meta("diorama_id", did)
			cnode.set_meta("diorama_role", "companion")
			cnode.set_meta("grounding_delta_m", float(comp_g["grounding_delta_m"]))
			cnode.set_meta("corner_gap_m", float(comp_g["corner_gap_m"]))
			cnode.set_meta("raw_corner_gap_m", float(comp_g["raw_corner_gap_m"]))
			_apply_diorama_node_visibility(cnode, true)
		hydrated_props.append({
			"anchor_id": cid,
			"asset_id": comp_asset,
			"role": "companion",
			"hydrated_from": c_src,
			"grounding_delta_m": float(comp_g["grounding_delta_m"]),
			"corner_gap_m": float(comp_g["corner_gap_m"]),
			"raw_corner_gap_m": float(comp_g["raw_corner_gap_m"]),
			"plinth_built": bool(comp_g["plinth_built"]),
			"ok": bool(cres.get("ok", false)),
		})

	# 4. Interactive anchor grounded cleanly beside the diorama centerpiece
	var ia_spec: Dictionary = tmpl.get("interactable", {}) as Dictionary
	if not ia_spec.is_empty():
		var ioff: Vector2 = ia_spec.get("offset", Vector2(0.0, 3.2)) as Vector2
		var ia_kind: String = str(ia_spec.get("kind", "shrine"))
		var ia_half_w: float = 0.85 if ia_kind == "ore_vein" else (0.55 if ia_kind == "shrine" else 0.7)
		var ig: Dictionary = _compute_grounded_local_y(dio_node.transform, apron_info, ioff, ia_half_w, 0.04, 0.0, plinth_pads, true)
		max_grounding_delta_m = maxf(max_grounding_delta_m, float(ig["grounding_delta_m"]))
		max_corner_gap_m = maxf(max_corner_gap_m, float(ig["corner_gap_m"]))
		max_raw_corner_gap_m = maxf(max_raw_corner_gap_m, float(ig["raw_corner_gap_m"]))
		_attach_interactable_fixture(dio_node, did, archetype, {
			"anchor_id": str(ia_spec.get("anchor_id", "shrine")),
			"kind": str(ia_spec.get("kind", "shrine")),
			"label_zh": str(ia_spec.get("label_zh", "微缩景观遗迹")),
			"hint_zh": str(ia_spec.get("hint_zh", "[E] 交互")),
			"local_pos": Vector3(ioff.x, float(ig["local_y"]), ioff.y),
			"radius_m": 2.8,
			"default_state": "lit" if str(ia_spec.get("kind", "")) == "campfire" else "pristine",
		}, _live_enable_collision)

	# 5. Batch all sloped-prop conformal stepped plinth aprons into one MeshInstance3D + Jolt collider.
	_attach_prop_plinth_aprons_mesh(dio_node, did, palette_key, biome_id, plinth_pads, _live_enable_collision)

	_ecology_spawn_zones.append({
		"diorama_id": did,
		"archetype": archetype,
		"biome": biome_id,
		"world_pos": world_pos,
		"radius_m": outer_r,
		"tags": PackedStringArray(["scenic_micro_diorama", biome_id, tmpl_id]),
	})

	return {
		"id": did,
		"template_id": tmpl_id,
		"archetype": archetype,
		"display_name_zh": str(tmpl.get("display_name_zh", tmpl_id)),
		"biome": biome_id,
		"hero_asset_id": hero_asset,
		"world_pos": world_pos,
		"yaw": yaw,
		"radius_m": pad_r,
		"outer_radius_m": outer_r,
		"clearing_radius_m": outer_r + 1.5,
		"regional": true,
		"live_grounded": true,
		"grounding_fallback": false,
		"local_relief_m": float(relief_info.get("relief_m", 0.0)),
		"max_grounding_delta_m": max_grounding_delta_m,
		"max_corner_gap_m": max_corner_gap_m,
		"max_raw_corner_gap_m": max_raw_corner_gap_m,
		"plinth_pads": plinth_pads,
		"has_prop_plinths": not plinth_pads.is_empty(),
		"hydrated_props": hydrated_props,
		"terrain_stamp": {
			"inner_radius_m": pad_r,
			"outer_radius_m": outer_r,
		},
	}


func set_quality_budget(shadow_cutoff_m: float, vis_end_m: float) -> void:
	_budget_shadow_cutoff_m = maxf(shadow_cutoff_m, 0.0) if is_finite(shadow_cutoff_m) else DIORAMA_SHADOW_RANGE_M
	_budget_vis_end_m = maxf(vis_end_m, 1.0) if is_finite(vis_end_m) and vis_end_m > 0.0 else DIORAMA_VISIBILITY_RANGE_M


func _apply_diorama_node_visibility(node: Node, cast_shadows: bool) -> void:
	if node is GeometryInstance3D:
		var gi: GeometryInstance3D = node as GeometryInstance3D
		gi.cast_shadow = (
			GeometryInstance3D.SHADOW_CASTING_SETTING_ON
			if cast_shadows
			else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		)
		gi.visibility_range_end = _budget_vis_end_m
		gi.visibility_range_end_margin = 24.0
	for ch: Node in node.get_children():
		_apply_diorama_node_visibility(ch, cast_shadows)


func _refresh_diorama_visibility_and_shadows(viewer_pos: Vector3) -> void:
	if _dioramas_root == null or not is_instance_valid(_dioramas_root):
		return
	for ch: Node in _dioramas_root.get_children():
		if ch is Node3D:
			var n3: Node3D = ch as Node3D
			var dist_m: float = viewer_pos.distance_to(n3.global_position)
			_apply_diorama_node_visibility(n3, dist_m <= _budget_shadow_cutoff_m)


## Find the nearest active live micro-diorama to `world_pos` (optionally filtered by `template_id` or `biome`).
func find_nearest_live_diorama(
	world_pos: Vector3,
	template_filter: String = "",
	biome_filter: String = ""
) -> Dictionary:
	var best: Dictionary = {}
	var best_d2: float = INF
	for d: Dictionary in get_dioramas():
		if not template_filter.is_empty() and str(d.get("template_id", "")) != template_filter:
			continue
		if not biome_filter.is_empty() and str(d.get("biome", "")) != biome_filter:
			continue
		var wp: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var d2: float = Vector2(wp.x - world_pos.x, wp.z - world_pos.z).length_squared()
		if d2 < best_d2:
			best_d2 = d2
			best = d
	return best


## Audit live grounding delta and town/road/lair/capital clearances across all active dioramas.
func audit_live_diorama_grounding_and_clearances() -> Dictionary:
	var all_d: Array[Dictionary] = get_dioramas()
	var max_delta_m: float = 0.0
	var max_corner_gap_m: float = 0.0
	var max_raw_corner_gap_m: float = 0.0
	var total_plinth_pads: int = 0
	var corner_gap_violations: Array[String] = []
	var fallback_grounding_dioramas: Array[String] = []
	var overlap_violations: Array[String] = []
	var fallback_props: int = 0
	var total_glb_props: int = 0
	var biomes_seen: Dictionary = {}
	var templates_seen: Dictionary = {}

	for d: Dictionary in all_d:
		var did: String = str(d.get("id", ""))
		var wp: Vector3 = d.get("world_pos", Vector3.ZERO) as Vector3
		var bio: String = str(d.get("biome", ""))
		if not bio.is_empty():
			biomes_seen[bio] = int(biomes_seen.get(bio, 0)) + 1
		var tid: String = str(d.get("template_id", str(d.get("archetype", ""))))
		if not tid.is_empty():
			templates_seen[tid] = int(templates_seen.get(tid, 0)) + 1
		var d_delta: float = float(d.get("max_grounding_delta_m", 0.0))
		max_delta_m = maxf(max_delta_m, d_delta)
		var d_gap: float = float(d.get("max_corner_gap_m", 0.0))
		max_corner_gap_m = maxf(max_corner_gap_m, d_gap)
		var d_raw_gap: float = float(d.get("max_raw_corner_gap_m", d_gap))
		max_raw_corner_gap_m = maxf(max_raw_corner_gap_m, d_raw_gap)
		var pads: Array = d.get("plinth_pads", []) as Array
		total_plinth_pads += pads.size()
		if bool(d.get("has_prop_plinths", false)) or not pads.is_empty():
			var dnode: Node3D = _diorama_nodes.get(did, null) as Node3D
			if dnode == null and _dioramas_root != null and is_instance_valid(_dioramas_root):
				dnode = _dioramas_root.get_node_or_null("Diorama_%s" % did) as Node3D
			var plinth_mi: MeshInstance3D = dnode.get_node_or_null("PropPlinthAprons_%s" % did) as MeshInstance3D if (dnode != null and is_instance_valid(dnode)) else null
			if plinth_mi == null or not plinth_mi.visible or plinth_mi.mesh == null or plinth_mi.mesh.get_surface_count() == 0:
				corner_gap_violations.append("%s:missing_plinth_mesh" % did)
		if d_gap > 0.25 and not bool(d.get("allow_cliff_overhang", false)):
			corner_gap_violations.append("%s:gap=%.3f" % [did, d_gap])
		if bool(d.get("grounding_fallback", false)):
			fallback_grounding_dioramas.append(did)
		var outer_r: float = float(d.get("outer_radius_m", float((d.get("terrain_stamp", {}) as Dictionary).get("outer_radius_m", 10.0))))
		var allow_verge: bool = (tid == "roadside_overturned_gilded_coach")
		var ex: Dictionary = _point_exclusion_status(Vector2(wp.x, wp.z), outer_r * 0.85, allow_verge, did)
		if not bool(ex.get("clear", true)):
			overlap_violations.append("%s:%s" % [did, str(ex.get("reason", ""))])
		for hp_v: Variant in (d.get("hydrated_props", []) as Array):
			if not (hp_v is Dictionary):
				continue
			var hp: Dictionary = hp_v as Dictionary
			var src: String = str(hp.get("hydrated_from", "fallback"))
			if src in ["catalog", "m1_samples"]:
				total_glb_props += 1
			else:
				fallback_props += 1

	return {
		"ok": overlap_violations.is_empty() and fallback_props == 0 and max_delta_m <= 0.15 and corner_gap_violations.is_empty() and fallback_grounding_dioramas.is_empty(),
		"total_dioramas": all_d.size(),
		"regional_dioramas": _regional_diorama_count,
		"boot_dioramas": _dioramas.size(),
		"max_grounding_delta_m": max_delta_m,
		"max_corner_gap_m": max_corner_gap_m,
		"max_raw_corner_gap_m": max_raw_corner_gap_m,
		"total_plinth_pads": total_plinth_pads,
		"corner_gap_violations": corner_gap_violations,
		"fallback_grounding_dioramas": fallback_grounding_dioramas,
		"overlap_violations": overlap_violations,
		"total_glb_props": total_glb_props,
		"fallback_props": fallback_props,
		"biomes": biomes_seen,
		"templates": templates_seen,
	}
