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


static func admit(species: StringName, biome: StringName, zone: StringName, layer: StringName) -> bool:
	var sp: String = String(species).strip_edges()
	if sp.is_empty():
		return false
	var bio: String = String(biome).strip_edges().to_lower()
	var zn: String = String(zone).strip_edges().to_lower()
	var lyr: String = String(layer).strip_edges().to_lower()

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


static func native_fallback_species(biome: StringName, zone: StringName, layer: StringName) -> String:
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
	if norm_bio == "coastal_bay":
		return "c10_alp_cliff_welcome_pine"
	if norm_bio == "marsh_fen":
		return "c10_bir_waterside_weeping_willow"
	if norm_bio == "highland_steppe":
		return "eco_can_scots_pine_windswept_crown"

	return "c1_flora_summer_canopy_white_oak"


static func resolve_admitted_species(species: StringName, biome: StringName, zone: StringName, layer: StringName) -> String:
	if admit(species, biome, zone, layer):
		return String(species)
	return native_fallback_species(biome, zone, layer)


static func preferred_group_species(
	group_name: StringName,
	biome: StringName,
	zone: StringName,
	layer: StringName = &"canopy",
	index: int = 0
) -> String:
	var grp: PackedStringArray = species_group(group_name)
	if not grp.is_empty():
		var start_i: int = posmod(index, grp.size())
		for off: int in range(grp.size()):
			var cand: String = grp[(start_i + off) % grp.size()]
			if admit(StringName(cand), biome, zone, layer):
				return cand
	return native_fallback_species(biome, zone, layer)


static func filter_palette(palette: Array, biome: StringName, zone: StringName, layer: StringName) -> Array:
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
		if admit(StringName(sp_id), biome, zone, layer):
			out.append(item)

	if out.is_empty():
		var fallback_id: String = native_fallback_species(biome, zone, layer)
		if saw_dict:
			out.append({"id": fallback_id})
		elif saw_string_name:
			out.append(StringName(fallback_id))
		else:
			out.append(fallback_id)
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
