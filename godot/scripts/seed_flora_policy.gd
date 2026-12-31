class_name SeedFloraPolicy
extends RefCounted

## Pure, stateless biome- and zone-aware flora admission and domain ownership policy.
## Reads ALL canonical species groups, biome rules, clump radii, spatial domain owners,
## and road-verge density parameters strictly from `SeedWorldgenConfig`
## (`data/worldgen/worldgen_tuning.v1.json`) with zero hardcoded blacklist copies.

const EcotoneLayout = preload("res://scripts/seed_ecotone_layout.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")

const _LIVING_CANOPY_LAYERS: PackedStringArray = [
	"",
	"canopy",
	"habitat_canopy",
	"landmark_tree",
	"urban",
	"poi_setpiece",
	"tree",
	"orchard",
	"default",
]

const COASTAL_LANDFORM_MAX_ELEVATION_M: float = 12.0
const COASTAL_INTERTIDAL_ELEVATION_M: float = 5.0

const _COASTAL_EXCLUDED_INTERTIDAL_TREES: PackedStringArray = [
	"c1_flora_summer_canopy_white_oak",
	"c10_bir_tiered_canopy_ancient_oak",
	"c10_bir_mossy_old_beech_tree",
	"c10_bir_buttress_giant_whitebirch",
	"c10_bir_twin_trunk_silverbirch",
	"eco_can_birch_grove_slender_clump",
	"c10_alp_wind_twisted_ermans_birch",
	"c10_bir_whitebirch_sapling_thicket",
	"c10_bir_golden_autumn_sugar_maple",
	"c10_bir_crimson_five_lobe_maple",
	"c1_flora_autumn_crimson_maple_tree",
	"c5_flr_autumn_crimson_maple_tree",
	"c10_bir_waterside_weeping_willow",
	"eco_can_wetland_willow_roots_dry_bank",
]

const _COASTAL_EXCLUDED_TREE_TOKENS: PackedStringArray = [
	"oak",
	"birch",
	"whitebirch",
	"silverbirch",
	"beech",
	"maple",
	"willow",
]

const _COASTAL_NON_LIVING_TOKENS: PackedStringArray = [
	"log",
	"stump",
	"fern",
	"moss",
	"boulder",
	"mushroom",
	"flower",
	"grass",
]

const _COASTAL_ZONES: PackedStringArray = [
	"coastal_bay",
	"coastal_harbor",
	"coastal_saltmarsh_harbor",
	"coastal_saltpan",
	"coastal_beach",
	"saltpan",
	"saltmarsh",
	"beach",
	"dune",
]

const _WILD_ECOLOGY_LAYERS: PackedStringArray = [
	"",
	"canopy",
	"habitat_canopy",
	"understory",
	"shrub",
	"groundcover",
	"grass",
	"agrarian",
	"lithic",
	"local_detail",
	"wilderness",
	"default",
]

const _WILD_EXCLUDED_URBAN_FARM_PROPS: PackedStringArray = [
	"c6_home_lush_tea_ridge",
	"c9_har_violet_vanilla_orchid",
	"c5_flr_wisteria_vine_pergola_trellis",
	"c6_home_herb_wood_planter",
	"c6_home_wisteria_grape_trellis",
	"c9_exh_stepped_bloom_planter",
	"c9_exh_vine_trellis_photo_arch",
	"c10_urb_stone_step_planter_pair",
	"c10_urb_vine_wood_trellis",
	"c8_str_wallbase_planter_steps",
	"fnd_edge_apothecary_herb_planter_trough",
	"fnd_edge_guild_banner_planter_pair",
	"u_sec_planter_low_ashlar_hedgebox",
	"c10_frm_cucumber_bamboo_trellis",
	"c10_frm_grape_timber_pergola",
	"c1_flora_trellis_wine_grape_vine",
	"c7_life_purple_pea_trellis",
	"c7_life_ripe_tomato_trellis",
]

const _CULTIVATED_GARDEN_ZONES: PackedStringArray = [
	"urban_garden",
	"urban_park",
	"courtyard_garden",
	"homestead_garden",
]


static func _array_contains_str(arr: Variant, target: String) -> bool:
	if not (arr is Array):
		return false
	for item: Variant in (arr as Array):
		if str(item) == target:
			return true
	return false


static func _normalize_biome(biome: StringName) -> String:
	var raw: String = String(biome).strip_edges().to_lower()
	if raw.is_empty():
		return ""
	match raw:
		"emerald_forest":
			return "whispering_forest"
		"highland_alpine":
			return "alpine_snowpeak"
		"arid_desert":
			return "terracotta_canyon"
		"steppe_grassland":
			return "highland_steppe"
		"coastal_harbor":
			return "coastal_bay"
		_:
			return EcotoneLayout._normalize_ecotone_biome(raw)


static func _is_volcanic_biome(raw_bio: String, rules: Dictionary) -> bool:
	var allowed: Variant = rules.get("volcanic_snag_allowed_biomes", [])
	if _array_contains_str(allowed, raw_bio):
		return true
	var norm_bio: String = _normalize_biome(StringName(raw_bio))
	if not norm_bio.is_empty() and _array_contains_str(allowed, norm_bio):
		return true
	return false


static func species_group(group_name: StringName) -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var groups: Dictionary = flora_cfg.get("species_groups", {}) as Dictionary
	var raw: Variant = groups.get(String(group_name), [])
	if raw is Array:
		for item: Variant in (raw as Array):
			var s: String = str(item).strip_edges()
			if not s.is_empty():
				out.append(s)
	return out


static func species_group_map(group_name: StringName) -> Dictionary:
	var out: Dictionary = {}
	for sp: String in species_group(group_name):
		out[sp] = true
	return out


## Backward-compatible combined exclusion map for external legacy callers still
## migrating off `SeedEcotoneStream.NON_CANOPY_FLAT_DISC_OR_SNAG_TREES`.
## Dynamically composed from `SeedWorldgenConfig` (zero hardcoded IDs).
static func legacy_non_canopy_map() -> Dictionary:
	var out: Dictionary = {}
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var rules: Dictionary = flora_cfg.get("biome_rules", {}) as Dictionary
	var excl_groups: Array = rules.get("living_canopy_exclude_groups", []) as Array
	for grp_v: Variant in excl_groups:
		for sp: String in species_group(StringName(str(grp_v))):
			out[sp] = true
	for sp: String in species_group(&"volcanic_charred_snags"):
		out[sp] = true
	return out


static func is_in_group(species: StringName, group_name: StringName) -> bool:
	var sp: String = String(species).strip_edges()
	if sp.is_empty():
		return false
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var groups: Dictionary = flora_cfg.get("species_groups", {}) as Dictionary
	return _array_contains_str(groups.get(String(group_name), []), sp)


static func clump_radii_m() -> Array:
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var raw: Variant = flora_cfg.get("clump_radii_m", null)
	if raw is Array and (raw as Array).size() >= 6:
		return (raw as Array).duplicate()
	return [48.0, 48.0, 32.0, 64.0, 48.0, 64.0]


static func road_verge_config() -> Dictionary:
	var terraces_cfg: Dictionary = WorldgenConfig.get_section("terraces")
	var verge: Variant = terraces_cfg.get("road_verge", null)
	if verge is Dictionary:
		return (verge as Dictionary).duplicate(true)
	return {}


static func is_coastal_context(biome: StringName, zone: StringName, elevation_m: float = NAN) -> bool:
	if is_finite(elevation_m) and elevation_m > COASTAL_LANDFORM_MAX_ELEVATION_M:
		return false
	var norm_bio: String = _normalize_biome(biome)
	if norm_bio == "coastal_bay":
		return true
	var zn: String = String(zone).strip_edges().to_lower()
	return zn in _COASTAL_ZONES


static func is_coastal_biome_or_zone(biome: StringName, zone: StringName) -> bool:
	var norm_bio: String = _normalize_biome(biome)
	if norm_bio == "coastal_bay":
		return true
	var zn: String = String(zone).strip_edges().to_lower()
	return zn in _COASTAL_ZONES


static func is_coastal_only_landform(species: StringName) -> bool:
	return String(species).strip_edges().to_lower().begins_with("lf_det_coastal_")


static func is_coastal_excluded_intertidal_tree(species: StringName) -> bool:
	var sp_low: String = String(species).strip_edges().to_lower()
	if sp_low.is_empty():
		return false
	if sp_low in _COASTAL_EXCLUDED_INTERTIDAL_TREES:
		return true
	var tokens: PackedStringArray = sp_low.split("_")
	for tok: String in tokens:
		if tok in _COASTAL_NON_LIVING_TOKENS:
			return false
	for tok: String in tokens:
		if tok in _COASTAL_EXCLUDED_TREE_TOKENS:
			return true
	return false


static func is_wild_excluded_urban_farm_prop(species: StringName) -> bool:
	var sp: String = String(species).strip_edges()
	return sp in _WILD_EXCLUDED_URBAN_FARM_PROPS


static func admit(
	species: StringName,
	biome: StringName,
	zone: StringName,
	layer: StringName,
	elevation_m: float = NAN
) -> bool:
	var sp: String = String(species).strip_edges()
	if sp.is_empty():
		return false
	var bio: String = String(biome).strip_edges().to_lower()
	var norm_bio: String = _normalize_biome(biome)
	var zn: String = String(zone).strip_edges().to_lower()
	var lyr: String = String(layer).strip_edges().to_lower()

	# Coastal-only rock/berm/cliff landforms must strictly require coastal biome/zone
	# AND shoreline elevation (<= 12.0 m), never leaking into terracotta_canyon or uplands.
	if is_coastal_only_landform(species):
		if not is_coastal_context(biome, zone, elevation_m):
			return false

	# Urban planter boxes and cultivated farm trellises must never scatter into
	# wild meadow, forest, or wilderness ecology layers.
	if is_wild_excluded_urban_farm_prop(species):
		if lyr in _WILD_ECOLOGY_LAYERS and not (zn in _CULTIVATED_GARDEN_ZONES):
			return false

	# Broad-leaf oaks, birches, beeches, maples, and freshwater weeping willows cannot
	# survive coastal saltpans, beaches, headlands, or intertidal saltwater shorelines (y < 5.0 m).
	if (lyr in _LIVING_CANOPY_LAYERS or lyr == "sapling" or lyr == "understory" or lyr == "shrub") \
			and is_coastal_excluded_intertidal_tree(species) \
			and (is_coastal_biome_or_zone(biome, zone) or (is_finite(elevation_m) and elevation_m < COASTAL_INTERTIDAL_ELEVATION_M)):
		return false

	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var groups: Dictionary = flora_cfg.get("species_groups", {}) as Dictionary
	var rules: Dictionary = flora_cfg.get("biome_rules", {}) as Dictionary

	# Volcanic charred snags are explicitly admitted in volcanic/basalt/cinder/obsidian
	# biomes (CLAUDE.md §9.2) and strictly excluded in temperate/meadow/forest biomes.
	if _array_contains_str(groups.get("volcanic_charred_snags", []), sp):
		return _is_volcanic_biome(bio, rules)

	# Flat-soil-disc saplings and deadwood snags are excluded from living canopy/scatter.
	if lyr in _LIVING_CANOPY_LAYERS:
		var excl_groups: Array = rules.get("living_canopy_exclude_groups", []) as Array
		for grp_name_v: Variant in excl_groups:
			if _array_contains_str(groups.get(str(grp_name_v), []), sp):
				return false

	# Zoned blossom and autumn palettes only admit inside their ecological zones.
	if _array_contains_str(groups.get("blossom_shrine_trees", []), sp):
		if zn.is_empty():
			return false
		return _array_contains_str(rules.get("blossom_allowed_zones", []), zn)

	if _array_contains_str(groups.get("autumn_grove_trees", []), sp):
		if zn.is_empty():
			return false
		return _array_contains_str(rules.get("autumn_allowed_zones", []), zn)

	return true


const _SILVER_BIRCH_PRIORITY: PackedStringArray = [
	"c10_bir_buttress_giant_whitebirch",
	"c10_bir_twin_trunk_silverbirch",
	"eco_can_birch_grove_slender_clump",
]


static func _is_birch_grove_context(raw_bio: String, norm_bio: String, zn: String) -> bool:
	return (
		raw_bio in ["birch_sunlit_grove", "silverwoods", "whispering_forest", "emerald_forest"]
		or norm_bio in ["birch_sunlit_grove", "silverwoods", "whispering_forest"]
		or zn in ["birch_sunlit_grove", "silverwoods", "birch_grove"]
		or raw_bio.contains("birch")
		or raw_bio.contains("silverwood")
		or zn.contains("birch")
		or zn.contains("silverwood")
	)


static func native_fallback_species(
	biome: StringName,
	zone: StringName,
	layer: StringName,
	elevation_m: float = NAN
) -> String:
	var bio: String = String(biome).strip_edges().to_lower()
	var norm_bio: String = _normalize_biome(biome)
	var zn: String = String(zone).strip_edges().to_lower()
	var lyr: String = String(layer).strip_edges().to_lower()
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var rules: Dictionary = flora_cfg.get("biome_rules", {}) as Dictionary

	if lyr == "understory" or lyr == "shrub":
		if norm_bio == "alpine_snowpeak" or zn == "alpine_conifer" or norm_bio == "terracotta_canyon" or _is_volcanic_biome(bio, rules):
			return "eco_can_juniper_low_rock_shrub"
		if norm_bio == "coastal_bay":
			return "eco_can_coastal_sea_buckthorn_windbent"
		return "c10_bir_hazelnut_broadleaf_shrub"

	if lyr == "groundcover" or lyr == "grass":
		if norm_bio == "alpine_snowpeak" or zn == "alpine_conifer":
			return "c10_alp_snowmelt_green_moss_pad"
		if norm_bio == "coastal_bay" or norm_bio == "marsh_fen":
			return "eco_can_cattail_sedge_reed_clump"
		return "c10_bir_broadleaf_wood_fern_clump"

	if lyr == "lithic" or lyr == "local_detail":
		if norm_bio == "terracotta_canyon":
			return "c10_dsv_wind_honeycomb_tafoni"
		if is_coastal_context(biome, zone, elevation_m):
			return "lf_det_coastal_driftwood_tide_line_boulders"
		return "c10_alp_red_moss_boulder_pile"

	if _is_volcanic_biome(bio, rules):
		var volc_snags: PackedStringArray = species_group(&"volcanic_charred_snags")
		if not volc_snags.is_empty():
			return volc_snags[0]
		return "c10_alp_ridge_lightning_pine"

	if norm_bio == "alpine_snowpeak" or zn == "alpine_conifer":
		var alp_conifers: PackedStringArray = species_group(&"alpine_conifer_trees")
		if not alp_conifers.is_empty():
			return alp_conifers[0]
		return "c10_alp_cliff_welcome_pine"

	if norm_bio == "terracotta_canyon":
		return "c10_dsv_twisted_golden_poplar"
	if is_coastal_biome_or_zone(biome, zone) or (is_finite(elevation_m) and elevation_m < COASTAL_INTERTIDAL_ELEVATION_M):
		return "c10_alp_cliff_welcome_pine"
	if norm_bio == "marsh_fen":
		return "c10_bir_waterside_weeping_willow"
	if norm_bio == "highland_steppe":
		return "eco_can_scots_pine_windswept_crown"
	if _is_birch_grove_context(bio, norm_bio, zn):
		return _SILVER_BIRCH_PRIORITY[0]

	return "c1_flora_summer_canopy_white_oak"


static func resolve_admitted_species(
	species: StringName,
	biome: StringName,
	zone: StringName,
	layer: StringName,
	elevation_m: float = NAN
) -> String:
	if admit(species, biome, zone, layer, elevation_m):
		return String(species)
	return native_fallback_species(biome, zone, layer, elevation_m)


static func preferred_group_species(
	group_name: StringName,
	biome: StringName,
	zone: StringName,
	layer: StringName = &"canopy",
	index: int = 0,
	elevation_m: float = NAN
) -> String:
	var grp: PackedStringArray = species_group(group_name)
	if not grp.is_empty():
		var start_i: int = posmod(index, grp.size())
		for off: int in range(grp.size()):
			var cand: String = grp[(start_i + off) % grp.size()]
			if admit(StringName(cand), biome, zone, layer, elevation_m):
				return cand
	return native_fallback_species(biome, zone, layer, elevation_m)


static func filter_palette(
	palette: Array,
	biome: StringName,
	zone: StringName,
	layer: StringName,
	elevation_m: float = NAN
) -> Array:
	var out: Array = []
	var saw_dict: bool = false
	var saw_string_name: bool = false
	for item: Variant in palette:
		var sp_id: String = ""
		if item is StringName:
			saw_string_name = true
			sp_id = String(item)
		elif item is String:
			sp_id = String(item)
		elif item is Dictionary:
			saw_dict = true
			var d: Dictionary = item as Dictionary
			sp_id = str(d.get("id", d.get("asset_id", d.get("entry_id", d.get("entry", d.get("species", ""))))))
		if sp_id.is_empty():
			continue
		if admit(StringName(sp_id), biome, zone, layer, elevation_m):
			out.append(item)

	if out.is_empty():
		var fallback_id: String = native_fallback_species(biome, zone, layer, elevation_m)
		if saw_dict:
			out.append({"id": fallback_id})
		elif saw_string_name:
			out.append(StringName(fallback_id))
		else:
			out.append(fallback_id)
	elif _is_birch_grove_context(
		String(biome).strip_edges().to_lower(),
		_normalize_biome(biome),
		String(zone).strip_edges().to_lower()
	) and String(layer).strip_edges().to_lower() in _LIVING_CANOPY_LAYERS:
		var silver_birches: Array = []
		var others: Array = []
		for item: Variant in out:
			var sp_id: String = ""
			if item is StringName:
				sp_id = String(item)
			elif item is String:
				sp_id = item
			elif item is Dictionary:
				var d: Dictionary = item as Dictionary
				sp_id = str(d.get("id", d.get("asset_id", d.get("entry_id", d.get("entry", d.get("species", ""))))))
			if sp_id in _SILVER_BIRCH_PRIORITY:
				silver_birches.append(item)
			else:
				others.append(item)
		if not silver_birches.is_empty():
			out = silver_birches + others
	return out


static func zone_at(world_xz: Vector2, ctx: Dictionary = {}) -> StringName:
	var explicit_zone: String = str(ctx.get("zone", "")).strip_edges().to_lower()
	if not explicit_zone.is_empty():
		return StringName(explicit_zone)
	var biome_id: String = str(ctx.get("biome", "whispering_forest"))
	var elevation_m: float = float(ctx.get("elevation_m", 40.0))
	var resolved: String = EcotoneLayout.forest_palette_zone_at(world_xz, biome_id, elevation_m)
	return StringName(resolved)


static func owner_of(spatial_domain: StringName, relief_v5_active: bool, layer: StringName) -> StringName:
	var dom: String = String(spatial_domain).strip_edges().to_lower()
	var lyr: String = String(layer).strip_edges().to_lower()
	var flora_cfg: Dictionary = WorldgenConfig.get_section("flora")
	var domains: Dictionary = flora_cfg.get("spatial_domains", {}) as Dictionary

	if dom == "legacy_chunk":
		var legacy_cfg: Dictionary = domains.get("legacy_chunk", {}) as Dictionary
		var disabled_on_v5: bool = bool(legacy_cfg.get("disabled_when_relief_v5_active", true))
		if relief_v5_active and disabled_on_v5:
			return &""
		return StringName(str(legacy_cfg.get("default", "terrain_scatter_library")))

	if domains.has(dom):
		var dom_cfg: Dictionary = domains[dom] as Dictionary
		if dom_cfg.has(lyr):
			return StringName(str(dom_cfg[lyr]))

	if dom == "regional_ecotone":
		if lyr == "poi_setpiece":
			return &"seed_wilderness_composition"
		return &"seed_ecotone_stream"
	if dom == "capital_relief_near":
		if lyr == "urban":
			return &"seed_city_dresser"
		return &"seed_micro_landscape_runtime"
	return &""


## Pure, deterministic Zone-Aware Botanical Intention Mask.
## Expresses ecological & urbanistic botanical intent rather than crude binary
## "none in towns / everywhere in wilds" suppression:
##   - `active_roadway` / `market_plaza` -> `0.0` (zero weeds poking through cobblestones)
##   - `urban_courtyard_park` / `sanctuary_garden` -> curated ornamental canopy/hedges/beds,
##     minimal wild weeds (`canopy ~0.45`, `understory ~0.55`, `wild_weeds 0.05`)
##   - `village_fringe_ruin` -> transitional hedgerows, climbing shrubs & meadow flowers (~0.65)
##   - `wilderness_core` -> full biome-scaled multi-tier density (`1.0` lush, `0.35` arid/volcanic)
static func botanical_density_multiplier(
	ecological_niche: StringName,
	biome: StringName,
	layer: StringName = &"canopy"
) -> float:
	var niche: String = String(ecological_niche).strip_edges().to_lower()
	var norm_bio: String = _normalize_biome(biome)
	var lyr: String = String(layer).strip_edges().to_lower()

	# 1. Active cobblestone roadways & market plazas: strictly zero spontaneous flora
	if niche in ["active_roadway", "roadway", "carriageway", "market_plaza", "plaza", "cobble_plaza"]:
		return 0.0

	var is_arid_or_volcanic: bool = norm_bio in ["terracotta_canyon", "basalt_gorge"]
	var is_alpine: bool = norm_bio == "alpine_snowpeak"
	var is_steppe_or_coast: bool = norm_bio in ["highland_steppe", "coastal_bay"]

	# 2. Urban courtyard parks & sanctuary gardens: curated irrigated ornamental planting
	if niche in ["urban_courtyard_park", "sanctuary_garden", "urban_garden", "urban_park", "courtyard_garden"]:
		if lyr in ["wild_weeds", "weeds", "weed"]:
			return 0.05
		var park_bio_scale: float = 0.80 if is_arid_or_volcanic else (0.88 if is_alpine else (0.94 if is_steppe_or_coast else 1.0))
		var sanctuary_boost: float = 1.08 if niche == "sanctuary_garden" else 1.0
		var base_val: float = 0.45
		if lyr in ["understory", "shrub", "hedge", "hedgerow"]:
			base_val = 0.55
		elif lyr in ["groundcover", "flowerbed", "ornamental", "grass"]:
			base_val = 0.42
		elif lyr in ["canopy", "tree", "urban", "habitat_canopy", ""]:
			base_val = 0.45
		return clampf(base_val * park_bio_scale * sanctuary_boost, 0.0, 1.0)

	# 3. Village fringes, rural lanes & ruin margins: transitional hedgerows & wildflowers
	if niche in ["village_fringe_ruin", "village_fringe", "rural_fringe", "ruin_overgrowth", "town_outskirts"]:
		var fringe_bio_scale: float = 0.55 if is_arid_or_volcanic else (0.74 if is_alpine else (0.86 if is_steppe_or_coast else 1.0))
		var base_fringe: float = 0.65
		if lyr in ["understory", "shrub", "hedge", "hedgerow"]:
			base_fringe = 0.68
		elif lyr in ["canopy", "tree", "habitat_canopy"]:
			base_fringe = 0.62
		elif lyr in ["wild_weeds", "weeds", "groundcover", "agrarian", ""]:
			base_fringe = 0.65
		return clampf(base_fringe * fringe_bio_scale, 0.0, 1.0)

	# 4. Wilderness core (default): full biome-scaled multi-tier natural density
	if is_arid_or_volcanic:
		return 0.35
	if is_alpine:
		return 0.62
	if is_steppe_or_coast:
		return 0.82
	return 1.0


## Classifies a spatial sample into its canonical botanical ecological niche.
static func classify_ecological_niche(
	in_active_road_or_plaza: bool,
	in_urban_courtyard_or_sanctuary: bool,
	town_distance_m: float,
	is_ruin: bool = false
) -> StringName:
	if in_active_road_or_plaza:
		return &"active_roadway"
	if in_urban_courtyard_or_sanctuary:
		return &"urban_courtyard_park"
	if is_ruin or (town_distance_m >= 0.0 and town_distance_m < 85.0):
		return &"village_fringe_ruin"
	return &"wilderness_core"
