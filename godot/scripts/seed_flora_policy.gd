class_name SeedFloraPolicy
extends RefCounted

## Pure, stateless biome- and zone-aware flora admission and domain ownership policy.
## Reads canonical species groups, biome rules, and spatial domain owners from
## `SeedWorldgenConfig` (`data/worldgen/worldgen_tuning.v1.json`).

const EcotoneLayout = preload("res://scripts/seed_ecotone_layout.gd")
const WorldgenConfig = preload("res://scripts/seed_worldgen_config.gd")


static func _array_contains_str(arr: Variant, target: String) -> bool:
	if not (arr is Array):
		return false
	for item: Variant in (arr as Array):
		if str(item) == target:
			return true
	return false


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

	# Volcanic charred snags are explicitly admitted in volcanic biomes and excluded elsewhere.
	if _array_contains_str(groups.get("volcanic_charred_snags", []), sp):
		return _array_contains_str(rules.get("volcanic_snag_allowed_biomes", []), bio)

	# Flat-soil-disc saplings and deadwood snags are excluded from living canopy/scatter.
	if lyr == "canopy" or lyr == "landmark_tree" or lyr == "urban" or lyr.is_empty():
		var excl_groups: Array = rules.get("living_canopy_exclude_groups", []) as Array
		for grp_name_v: Variant in excl_groups:
			if _array_contains_str(groups.get(str(grp_name_v), []), sp):
				return false

	# Zoned blossom and autumn palettes only admit inside their ecological zones.
	if _array_contains_str(groups.get("blossom_shrine_trees", []), sp):
		if not zn.is_empty():
			return _array_contains_str(rules.get("blossom_allowed_zones", []), zn)
		return false

	if _array_contains_str(groups.get("autumn_grove_trees", []), sp):
		if not zn.is_empty():
			return _array_contains_str(rules.get("autumn_allowed_zones", []), zn)
		return false

	return true


static func filter_palette(palette: Array, biome: StringName, zone: StringName, layer: StringName) -> Array:
	var out: Array = []
	for item: Variant in palette:
		var sp_id: String = ""
		if item is String or item is StringName:
			sp_id = String(item)
		elif item is Dictionary:
			var d: Dictionary = item as Dictionary
			sp_id = str(d.get("id", d.get("asset_id", d.get("species", ""))))
		if sp_id.is_empty() or admit(StringName(sp_id), biome, zone, layer):
			out.append(item)
	return out


static func zone_at(world_xz: Vector2, ctx: Dictionary = {}) -> StringName:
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
		if relief_v5_active:
			return &""
		var legacy_cfg: Dictionary = domains.get("legacy_chunk", {}) as Dictionary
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
