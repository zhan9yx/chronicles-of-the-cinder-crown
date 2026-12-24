extends SceneTree

## Headless verification harness for Wave B Seat 2:
## Data-Driven Full-Catalog World Spawner Registry (All 16 Asset Categories / 2,801 Assets).
##
## Strictly executed via:
##   godot --headless --path godot --import --quit
##   godot --headless --path godot --script res://tests/headless_full_catalog_spawning.gd
##
## Verifies:
## 1. Full 16-category 2,801-asset registry loading, coverage report, and zero dead pools.
## 2. All 16 asset categories resolve valid entries across all 7 public pick_* APIs.
## 3. Exact bitwise determinism across repeated runs and across Low/Medium/High/Ultra tiers.
## 4. `prefer_baked = true` selects baked GLBs under partial catalog, falls back gracefully
##    when a category has 0 baked entries, and seamlessly expands across all 2,801 once baked.
## 5. Footprint fit, biome/elevation/slope/near_water, roomKit, garment slot, chancellor
##    restriction, playable-race wild exclusion, dock size, and narrative arc filtering.
## 6. Live workspace load (catalog_manifest.json if present + m1_samples + schema fallback).
## 7. `mount_district_dressing_sample` with both null hydrator and live SeedAssetHydrator
##    plus clean teardown (`orphan_delta == 0`).

const WorldPool = preload("res://scripts/seed_world_asset_pool.gd")

const SYNTHETIC_COUNTS_2801: Dictionary = {
	"building": 350,
	"complex": 52,
	"furnishing": 250,
	"prop": 305,
	"dish_tableware": 185,
	"relic": 222,
	"flora": 136,
	"biome_wonder": 225,
	"weather_curtain": 42,
	"creature": 220,
	"fauna": 122,
	"pet": 78,
	"garment": 287,
	"weapon_tool": 192,
	"vessel": 41,
	"narrative": 94,
}

const ALL_BIOMES: Array[String] = [
	"coastal_harbor",
	"emerald_forest",
	"steppe_grassland",
	"highland_alpine",
	"arid_desert",
	"volcanic_ash",
	"deepwell_subterranean",
	"urban_capital",
]

const ALL_DISTRICTS: Array[String] = [
	"hydro_mill",
	"harbor",
	"market",
	"guild",
	"inner_city",
	"citadel",
	"rural_outskirts",
]

const ALL_ROOM_KITS: Array[String] = [
	"tavern",
	"smithy",
	"apothecary",
	"bakery",
	"guild_hall",
	"shrine",
	"residence",
	"warehouse",
	"dock",
]

const ALL_CULTURES: Array[String] = [
	"kingdom_morningstar",
	"kingdom_greyharbor_south",
	"commonwealth_copperanvil",
	"marches_ironthorn",
	"concord_emerald_bough",
	"neutral_steppe_nomad_khanate",
	"neutral_mistfen_apothecary_coven",
	"neutral_astral_monastic_order",
	"neutral_clockwork_relic_expedition",
]

const ALL_GARMENT_SLOTS: Array[String] = [
	"upper_outfit",
	"lower_outfit",
	"footwear_shoes",
	"cloak_backpiece",
	"headwear_hat",
	"waist_ornament",
	"face_accessory",
	"hair",
]

var _ran: bool = false
var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	var fixtures := DirAccess.create_temp("seed-r6-full-catalog")
	if fixtures == null:
		push_error("Unable to create the full-catalog fixture directory")
		quit(1)
		return false
	_run_suite(fixtures)
	if _failures.is_empty():
		print("PASS headless_full_catalog_spawning %d" % _checks)
		quit(0)
	else:
		for f: String in _failures:
			push_error("FAIL headless_full_catalog_spawning: " + f)
		quit(1)
	return false


func _write_json_file(path: String, payload: Dictionary) -> bool:
	var fa: FileAccess = FileAccess.open(path, FileAccess.WRITE)
	if fa == null:
		return false
	fa.store_string(JSON.stringify(payload))
	fa.close()
	return true


func _build_synthetic_2801_entries(all_baked: bool) -> Array[Dictionary]:
	var out: Array[Dictionary] = []
	var cats: Array[String] = SeedCatalogSpawnerRegistry.ALL_CATEGORIES
	for cat_idx: int in range(cats.size()):
		var cat: String = cats[cat_idx]
		var cnt: int = int(SYNTHETIC_COUNTS_2801.get(cat, 10))
		for i: int in range(cnt):
			var cult: String = ALL_CULTURES[(i + cat_idx) % ALL_CULTURES.size()]
			var bio: String = ALL_BIOMES[(i * 3 + cat_idx) % ALL_BIOMES.size()]
			var rk: String = ALL_ROOM_KITS[(i + cat_idx) % ALL_ROOM_KITS.size()]
			var eid: String = "syn_%s_%04d" % [cat, i]
			var tags: Array[String] = [cat, cult, bio]
			var slot_val: String = ""
			var bounds: Array[float] = [1.5, 1.5, 1.5]
			var size_cls: String = "small"
			var has_fluid: bool = (i % 9 == 0)
			var has_cloth: bool = (cat == "garment" and i % 3 == 0)

			match cat:
				"building":
					if i % 3 == 0:
						bounds = [7.0, 6.0, 6.5]
						size_cls = "small"
						tags.append_array(["rural", "cottage", "workshop", "market", "leasable"])
					elif i % 3 == 1:
						bounds = [12.0, 10.0, 10.0]
						size_cls = "medium"
						tags.append_array(["tavern", "mill", "hydro", "harbor", "guild", "buildings_civic"])
					else:
						bounds = [22.0, 16.0, 18.0]
						size_cls = "large"
						tags.append_array(["citadel", "grand_capital", "buildings_civic", "port_hydro_megacity"])
				"complex":
					bounds = [24.0 + float(i % 4) * 2.0, 16.0, 20.0 + float(i % 3) * 2.0]
					size_cls = "monumental" if i % 2 == 0 else "large"
					tags.append_array(["grand_capital", "buildings_civic", "port_hydro_megacity", "dry_hydraulic", "guild", "citadel"])
				"furnishing":
					bounds = [1.8, 1.4, 1.0]
					tags.append_array([rk, "counter", "workshop", "hearth", "shrine", "decor"])
				"prop":
					bounds = [1.1, 1.2, 1.0]
					tags.append_array([rk, "crate", "barrel", "bounty", "lantern", "brazier"])
				"dish_tableware":
					bounds = [0.5, 0.35, 0.5]
					size_cls = "tiny"
					tags.append_array([rk, "culinary", "dish", "stew", "platter", "bread", "tea", "seafood"])
				"relic":
					bounds = [0.55, 0.65, 0.55]
					size_cls = "tiny"
					tags.append_array([rk, "relic", "shrine", "astrolabe", "compass", "collectible", "trade_masterwork"])
				"flora":
					if i % 4 == 0:
						bounds = [5.5, 8.5, 5.5]
						size_cls = "medium"
						tags.append_array(["tree", "oak", "willow", "streamside", "temperate_forest"])
					elif i % 4 == 1:
						bounds = [3.2, 5.2, 3.2]
						size_cls = "small"
						tags.append_array(["tree", "pine", "cliff", "alpine_flora", "snow", "larch"])
					elif i % 4 == 2:
						bounds = [1.6, 1.4, 1.6]
						size_cls = "small"
						tags.append_array(["reed", "cattail", "streamside", "coastal", "oasis", "shrub"])
					else:
						bounds = [1.0, 0.9, 1.0]
						size_cls = "tiny"
						tags.append_array(["orchid", "fungi", "subterranean", "steppe", "wildflower", "ash"])
				"biome_wonder":
					bounds = [11.0, 12.0, 9.0]
					size_cls = "large"
					tags.append_array(["landmark", "arch", "outcrop", "spire", "coral", "fumarole", "crystal", "mesa", "shrine"])
				"weather_curtain":
					bounds = [16.0, 10.0, 16.0]
					size_cls = "large"
					tags.append_array(["volumetric", "spray", "sea_mist", "sakura", "snow", "sandstorm", "ash", "spore", "rain"])
				"creature":
					if i < 6:
						# Include 6 playable race entries to verify wild spawner excludes them!
						eid = "c2_rc_race_syn_%02d" % i
						tags.append_array(["race", "biped"])
					elif i % 3 == 0:
						tags.append_array(["monster", "goblin", "scavenger", "fodder", "night"])
					elif i % 3 == 1:
						tags.append_array(["monster", "lizardfolk", "stalker", "c11_mid_tier_beast", "elite", "night"])
					else:
						tags.append_array(["monster", "frilldrake", "golem", "apex", "endgame", "elite", "night"])
					bounds = [1.6, 2.2, 2.0]
				"fauna":
					bounds = [0.6, 0.7, 1.0]
					size_cls = "tiny"
					if i % 2 == 0:
						tags.append_array(["passive", "avian", "sparrow", "deer", "hare", "day", "dawn", "forest_meadow"])
					else:
						tags.append_array(["aquatic", "crab", "fish", "duck", "wolf", "dusk", "plaza_coast_wetland"])
				"pet":
					bounds = [0.45, 0.65, 0.95]
					size_cls = "tiny"
					tags.append_array(["companion", "passive", "dog", "cat", "otter", "husky", "slow_life", "day"])
				"garment":
					slot_val = ALL_GARMENT_SLOTS[i % ALL_GARMENT_SLOTS.size()]
					bounds = [0.6, 0.9, 0.4]
					size_cls = "tiny"
					if i == 0:
						# Include exact chancellor surcoat ID to test WP-AC28 restriction!
						eid = SeedCatalogSpawnerRegistry.CHANCELLOR_SURCOAT_ID
						slot_val = "upper_outfit"
						cult = "kingdom_morningstar"
						tags.append_array(["wardrobe", "upper_outfit", "chancellor", "surcoat", "morningstar", "soft_cloth"])
					else:
						tags.append_array(["wardrobe", slot_val, "c11_civilian", "workwear", "guard", "runesmith", "corsair", "brocade"])
				"weapon_tool":
					bounds = [0.35, 1.25, 0.2]
					size_cls = "tiny"
					if i % 4 == 0:
						tags.append_array(["weapon", "longsword", "sword", "halberd"])
					elif i % 4 == 1:
						tags.append_array(["weapon", "warhammer", "hammer", "tool", "smith"])
					elif i % 4 == 2:
						tags.append_array(["weapon", "longbow", "bow", "cutlass", "staff"])
					else:
						tags.append_array(["weapon", "shield", "buckler", "pavise", "instrument"])
				"vessel":
					if i % 5 == 0:
						bounds = [2.4, 1.5, 7.5]
						size_cls = "medium"
						tags.append_array(["oar_skiff", "skiff", "rivercraft", "ferry", "small"])
					elif i % 5 == 1:
						bounds = [6.2, 15.0, 18.0]
						size_cls = "large"
						tags.append_array(["caravel", "cog", "merchant", "maritime"])
					elif i % 5 == 2:
						bounds = [9.0, 28.0, 34.0]
						size_cls = "monumental"
						tags.append_array(["galleon", "brigantine", "seafaring", "maritime"])
					elif i % 5 == 3:
						bounds = [12.0, 18.0, 32.0]
						size_cls = "monumental"
						tags.append_array(["airship", "skyship", "clockwork"])
					else:
						bounds = [2.2, 2.4, 4.5]
						size_cls = "small"
						tags.append_array(["land_carriage", "caravan", "wagon"])
				"narrative":
					bounds = [2.0, 2.0, 1.8]
					tags.append_array(["people_first_encounter", "guild_commission", "deepwell_livelihood", "random_encounter", "slow_life_charter", "harbor", "living_story"])

			# Partial baked: first 15 entries per category baked EXCEPT weather_curtain (0 baked) to test zero-dead-pool fallback!
			var is_baked: bool = all_baked or (cat != "weather_curtain" and i < 15)
			var entry: Dictionary = {
				"id": eid,
				"category": cat,
				"packId": "pack_syn_%s" % cat,
				"culture": cult,
				"biome": bio,
				"tags": tags,
				"slot": slot_val,
				"roomKit": rk if cat in ["building", "complex", "furnishing", "prop", "dish_tableware", "relic"] else "",
				"sizeClass": size_cls,
				"boundsM": bounds,
				"voxelSizeM": 0.0625,
				"hasFluidContainers": has_fluid,
				"hasClothParts": has_cloth,
				"glbRelPath": "%s.glb" % eid,
				"metaRelPath": "%s.meta.json" % eid,
				"baked": is_baked,
			}
			if cat == "biome_wonder":
				entry.scaleSemantic = "world_scale"
			out.append(entry)
	return out


func _snapshot_all_queries(reg: SeedCatalogSpawnerRegistry, seed_base: int) -> String:
	var snap: Dictionary = {
		"b_lot_1": reg.pick_building_for_lot("hydro_mill", "commonwealth_copperanvil", Vector2(10.0, 9.0), seed_base, true),
		"b_lot_2": reg.pick_building_for_lot("citadel", "kingdom_morningstar", Vector2(30.0, 26.0), seed_base + 1, true),
		"interior_tavern": reg.pick_interior_dressing("tavern", "kingdom_greyharbor_south", 6, seed_base + 2, true),
		"interior_shrine": reg.pick_interior_dressing("shrine", "kingdom_morningstar", 4, seed_base + 3, true),
		"nature_forest": reg.pick_biome_nature("emerald_forest", 45.0, 12.0, true, 5, seed_base + 4, true),
		"nature_alpine": reg.pick_biome_nature("highland_alpine", 160.0, 32.0, false, 4, seed_base + 5, true),
		"wildlife_safe": reg.pick_wildlife_and_monsters("urban_capital", "day", 0, 4, seed_base + 6, true),
		"wildlife_danger": reg.pick_wildlife_and_monsters("volcanic_ash", "night", 4, 4, seed_base + 7, true),
		"npc_smith": reg.pick_npc_loadout("race_shield_dwarf", "commonwealth_copperanvil", "blacksmith", seed_base + 8, true),
		"npc_guard": reg.pick_npc_loadout("race_morningstar_human", "kingdom_morningstar", "town_guard", seed_base + 9, true),
		"vessels_large": reg.pick_harbor_vessels("large", "kingdom_greyharbor_south", 3, seed_base + 10, true),
		"narrative_delve": reg.pick_narrative_props("deepwell_delve", "deepwell_subterranean", 3, seed_base + 11, true),
	}
	return JSON.stringify(snap)


func _check_reviewed_sample(sample: Dictionary, expect_mesh: bool) -> void:
	var pool := WorldPool.shared()
	var ids := {}
	var zones := {}
	var lighting := false
	var all_clear := true
	var records: Array = sample.get("records", [])
	for i: int in records.size():
		var record: Dictionary = records[i]
		var id: String = record.entry_id
		var tag_row := pool.get_entry(id)
		var tags: Dictionary = tag_row.get("world", {})
		var allowed_zones: Array = tags.get("zones", [])
		_check(not ids.has(id) and record.baked and pool.is_reviewed(id)
			and pool.world_mesh_route(id) == WorldPool.WORLD_MESH,
			"sample %s uses a unique reviewed baked mesh %s" % [sample.district, id])
		_check(record.zone in allowed_zones or "universal" in allowed_zones,
			"sample %s permits %s in %s" % [sample.district, id, record.zone])
		if expect_mesh:
			_check(record.hydrated_from in ["catalog", "m1_samples", "spike"],
				"sample %s mounted the actual mesh %s" % [sample.district, id])
		ids[id] = true
		zones[record.zone] = true
		lighting = lighting or tags.get("role") == "lighting"
		var p := Vector2(record.local_pos.x, record.local_pos.z)
		for j: int in i:
			var previous: Dictionary = records[j]
			var q := Vector2(previous.local_pos.x, previous.local_pos.z)
			var required: float = record.footprint_radius_m + previous.footprint_radius_m + 1.2
			all_clear = all_clear and p.distance_to(q) + 0.001 >= required
	_check(all_clear, "sample %s preserves 1.2m clearance beyond both bake footprints" % sample.district)
	_check(zones.has_all(["harbor", "market", "trade_route", "rural_road"]) and lighting,
		"sample %s shows reviewed harbor, market, trade road, roadside and lighting" % sample.district)


func _run_suite(fixtures: DirAccess) -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var path := fixtures.get_current_dir()
	var partial_fixture := path.path_join("partial.json")
	var full_baked_fixture := path.path_join("all_baked.json")
	var simulated_manifest := path.path_join("catalog_manifest.json")

	# ------------------------------------------------------------------
	# 0. Verify FNV-1a + SplitMix64 deterministic hashing sanity
	# ------------------------------------------------------------------
	var h1: int = SeedCatalogSpawnerRegistry.hash_combine("lot|hydro_mill|copperanvil", 20261222, 0)
	var h2: int = SeedCatalogSpawnerRegistry.hash_combine("lot|hydro_mill|copperanvil", 20261222, 0)
	var h3: int = SeedCatalogSpawnerRegistry.hash_combine("lot|hydro_mill|copperanvil", 20261223, 0)
	_check(h1 >= 0, "hash_combine returns non-negative 63-bit integer")
	_check(h1 == h2, "hash_combine is bitwise identical across repeated calls")
	_check(h1 != h3, "hash_combine diverges cleanly when seed changes")

	# ------------------------------------------------------------------
	# 1. Full 16-Category 2,801-Asset Synthetic Fixture (Partial Baked)
	# ------------------------------------------------------------------
	var partial_entries: Array[Dictionary] = _build_synthetic_2801_entries(false)
	var full_baked_entries: Array[Dictionary] = _build_synthetic_2801_entries(true)
	_check(partial_entries.size() == 2801, "synthetic partial fixture has exact 2801 entries (got %d)" % partial_entries.size())
	_check(full_baked_entries.size() == 2801, "synthetic full-baked fixture has exact 2801 entries (got %d)" % full_baked_entries.size())

	_check(_write_json_file(partial_fixture, {"schemaVersion": 1, "entries": partial_entries}), "wrote partial 2801 JSON fixture")
	_check(_write_json_file(full_baked_fixture, {"schemaVersion": 1, "entries": full_baked_entries}), "wrote full-baked 2801 JSON fixture")

	var reg_partial := SeedCatalogSpawnerRegistry.new()
	var load_p: Dictionary = reg_partial.load_registry(partial_fixture, "res://nonexistent_manifest_for_partial_test.json")
	_check(bool(load_p.get("ok", false)), "load_registry succeeded on partial 2801 fixture")
	_check(str(load_p.get("source_mode", "")) == "full_registry", "source_mode is full_registry when registry JSON present")
	_check(int(load_p.get("total_count", 0)) == 2801, "loaded exact 2801 entries")
	_check(int(load_p.get("category_count", 0)) == 16, "all 16 categories indexed")

	var cov_p: Dictionary = reg_partial.build_world_coverage_report()
	_check(bool(cov_p.get("ok", false)), "coverage report ok on partial 2801 fixture")
	_check(bool(cov_p.get("all_16_categories_covered", false)), "coverage report confirms 16/16 categories")
	_check(bool(cov_p.get("zero_dead_pools", false)), "coverage report confirms 0 dead pools")
	_check(int(cov_p.get("total_baked", 0)) == 225, "partial fixture has 225 baked entries (15 * 15 categories, got %d)" % int(cov_p.get("total_baked", 0)))

	# Verify ALL 16 categories resolve valid entries via public query APIs!
	var resolved_cats: Dictionary = {}
	var b_small: Dictionary = reg_partial.pick_building_for_lot("market", "kingdom_greyharbor_south", Vector2(8.0, 8.0), 1001, true)
	var b_large: Dictionary = reg_partial.pick_building_for_lot("citadel", "kingdom_morningstar", Vector2(30.0, 26.0), 1002, true)
	_check(not b_small.is_empty(), "pick_building_for_lot small lot returned valid building")
	_check(not b_large.is_empty(), "pick_building_for_lot large lot returned valid building/complex")
	_check(bool(b_small.get("footprint_fit", false)), "small lot pick respects footprint fit")
	_check(bool(b_small.get("baked", false)), "small lot prefer_baked selected baked entry")
	_check(str(b_large.get("category", "")) == "complex", "large citadel lot selected complex category (got %s)" % str(b_large.get("category", "")))
	resolved_cats[str(b_small.get("category", ""))] = true
	resolved_cats[str(b_large.get("category", ""))] = true

	var interior_all: Array[Dictionary] = reg_partial.pick_interior_dressing("tavern", "kingdom_morningstar", 8, 2001, true)
	_check(interior_all.size() == 8, "pick_interior_dressing returned exact requested count 8 (got %d)" % interior_all.size())
	var baked_interior_cnt: int = 0
	for it: Dictionary in interior_all:
		resolved_cats[str(it.get("category", ""))] = true
		if bool(it.get("baked", false)):
			baked_interior_cnt += 1
	_check(baked_interior_cnt == 8, "partial catalog prefer_baked picked 8/8 baked interior props (got %d)" % baked_interior_cnt)

	var nature_all: Array[Dictionary] = reg_partial.pick_biome_nature("coastal_harbor", 6.0, 10.0, true, 6, 3001, true)
	_check(nature_all.size() == 6, "pick_biome_nature returned exact count 6")
	var saw_unbaked_weather: bool = false
	for nt: Dictionary in nature_all:
		var ncat: String = str(nt.get("category", ""))
		resolved_cats[ncat] = true
		if ncat == "weather_curtain":
			saw_unbaked_weather = true
		else:
			_check(bool(nt.get("baked", false)), "prefer_baked selected baked %s when baked pool exists" % ncat)
	_check(saw_unbaked_weather, "weather_curtain (0 baked) fell back cleanly to unbaked entry with zero empty pool")

	var wild_safe: Array[Dictionary] = reg_partial.pick_wildlife_and_monsters("urban_capital", "day", 0, 5, 4001, true)
	var wild_hostile: Array[Dictionary] = reg_partial.pick_wildlife_and_monsters("volcanic_ash", "night", 4, 5, 4002, true)
	_check(wild_safe.size() == 5 and wild_hostile.size() == 5, "pick_wildlife_and_monsters returned exact counts")
	for w: Dictionary in wild_safe:
		resolved_cats[str(w.get("category", ""))] = true
		_check(not str(w.get("id", "")).begins_with("c2_rc_race_"), "wildlife spawner excludes playable race templates")
	var hostile_creature_cnt: int = 0
	for w2: Dictionary in wild_hostile:
		var wcat: String = str(w2.get("category", ""))
		resolved_cats[wcat] = true
		_check(not str(w2.get("id", "")).begins_with("c2_rc_race_"), "hostile wildlife spawner excludes playable race templates")
		if wcat == "creature":
			hostile_creature_cnt += 1
	_check(hostile_creature_cnt >= 3, "danger_tier 4 night heavily selects creature monsters (got %d/5)" % hostile_creature_cnt)

	var npc_smith: Dictionary = reg_partial.pick_npc_loadout("race_shield_dwarf", "commonwealth_copperanvil", "blacksmith", 5001, true)
	_check(bool(npc_smith.get("ok", false)), "pick_npc_loadout succeeded for blacksmith")
	var smith_garments: Dictionary = npc_smith.get("garments", {}) as Dictionary
	for req_slot: String in ["upper_outfit", "lower_outfit", "footwear_shoes"]:
		_check(smith_garments.has(req_slot), "blacksmith loadout filled core slot %s" % req_slot)
	for g_item: Dictionary in (npc_smith.get("garment_list", []) as Array):
		resolved_cats[str(g_item.get("category", ""))] = true
		_check(str(g_item.get("id", "")) != SeedCatalogSpawnerRegistry.CHANCELLOR_SURCOAT_ID, "blacksmith never receives chancellor surcoat")
	var smith_wep: Dictionary = npc_smith.get("weapon_tool", {}) as Dictionary
	_check(not smith_wep.is_empty(), "blacksmith received weapon_tool")
	resolved_cats[str(smith_wep.get("category", ""))] = true

	# Verify chancellor surcoat restriction holds across 20 general citizen seeds!
	var citizen_surcoat_violations: int = 0
	for s_i: int in range(20):
		var cit: Dictionary = reg_partial.pick_npc_loadout("race_morningstar_human", "kingdom_morningstar", "citizen", 5100 + s_i, false)
		for cg: Dictionary in (cit.get("garment_list", []) as Array):
			if str(cg.get("id", "")) == SeedCatalogSpawnerRegistry.CHANCELLOR_SURCOAT_ID:
				citizen_surcoat_violations += 1
	_check(citizen_surcoat_violations == 0, "general citizens never assigned chancellor surcoat across 20 seeds")

	var vessels_med: Array[Dictionary] = reg_partial.pick_harbor_vessels("medium", "kingdom_greyharbor_south", 3, 6001, true)
	_check(vessels_med.size() == 3, "pick_harbor_vessels returned exact count 3")
	for vs: Dictionary in vessels_med:
		resolved_cats[str(vs.get("category", ""))] = true
		var vtags: Array = vs.get("tags", []) as Array
		_check(not vtags.has("land_carriage"), "harbor dock query excludes land_carriage vehicles")

	var nar_items: Array[Dictionary] = reg_partial.pick_narrative_props("deepwell_delve", "deepwell_subterranean", 3, 7001, true)
	_check(nar_items.size() == 3, "pick_narrative_props returned exact count 3")
	for ni: Dictionary in nar_items:
		resolved_cats[str(ni.get("category", ""))] = true

	_check(resolved_cats.size() == 16, "all 16/16 asset categories resolved through public pick_* APIs (got %d)" % resolved_cats.size())
	for req_cat: String in SeedCatalogSpawnerRegistry.ALL_CATEGORIES:
		_check(resolved_cats.has(req_cat), "category '%s' actively resolved by spawner API" % req_cat)

	# ------------------------------------------------------------------
	# 2. Seamless Expansion When All 2,801 Assets Are Marked Baked
	# ------------------------------------------------------------------
	var reg_full := SeedCatalogSpawnerRegistry.new()
	var load_f: Dictionary = reg_full.load_registry(full_baked_fixture, "res://nonexistent_manifest_for_full_test.json")
	_check(bool(load_f.get("ok", false)), "load_registry succeeded on all-2801-baked fixture")
	var cov_f: Dictionary = reg_full.build_world_coverage_report()
	_check(int(cov_f.get("total_assets", 0)) == 2801, "full-baked report shows 2801 total assets")
	_check(int(cov_f.get("total_baked", 0)) == 2801, "full-baked report shows 2801 baked assets")
	_check(is_equal_approx(float(cov_f.get("baked_ratio", 0.0)), 1.0), "full-baked report shows baked_ratio == 1.0")

	# Sample 40 building lots under partial vs full-baked with prefer_baked=true:
	# partial should stay within syn_building_0000..0014, full-baked should expand beyond index 14!
	var partial_max_idx: int = -1
	var full_expanded_count: int = 0
	for k: int in range(40):
		var bp: Dictionary = reg_partial.pick_building_for_lot("market", "kingdom_morningstar", Vector2(14.0, 12.0), 8000 + k, true)
		var bpid: String = str(bp.get("id", ""))
		if bpid.begins_with("syn_building_"):
			partial_max_idx = maxi(partial_max_idx, int(bpid.substr(13)))
		var bf: Dictionary = reg_full.pick_building_for_lot("market", "kingdom_morningstar", Vector2(14.0, 12.0), 8000 + k, true)
		var bfid: String = str(bf.get("id", ""))
		if bfid.begins_with("syn_building_") and int(bfid.substr(13)) >= 15:
			full_expanded_count += 1
	_check(partial_max_idx <= 14, "partial prefer_baked stays strictly inside baked subset (max idx=%d)" % partial_max_idx)
	_check(full_expanded_count >= 10, "full 2801 baked seamlessly expands selection beyond initial subset (expanded=%d/40)" % full_expanded_count)

	# ------------------------------------------------------------------
	# 3. Exact Bitwise Determinism & Cross-Tier Invariance (Low/Med/High/Ultra)
	# ------------------------------------------------------------------
	var snap_run1: String = _snapshot_all_queries(reg_full, 20261222)
	var snap_run2: String = _snapshot_all_queries(reg_full, 20261222)
	_check(snap_run1 == snap_run2, "repeated identical queries are 100% bitwise deterministic")

	for tier: String in ["Low", "Medium", "High", "Ultra"]:
		reg_full.set_quality_tier(tier)
		var tier_snap: String = _snapshot_all_queries(reg_full, 20261222)
		_check(tier_snap == snap_run1, "selection is 100%% bitwise invariant on quality tier %s" % tier)

	var snap_diff_seed: String = _snapshot_all_queries(reg_full, 9999991)
	_check(snap_diff_seed != snap_run1, "distinct seeds produce diverse world selections")

	# Verify rotated footprint fit on narrow lot vs rectangular building (10.875 x 7.6875)
	var b_rot: Dictionary = reg_full.pick_building_for_lot("rural_outskirts", "kingdom_morningstar", Vector2(7.0, 12.5), 9012, true)
	_check(not b_rot.is_empty() and bool(b_rot.get("footprint_fit", false)), "rectangular lot resolves fitting building cleanly")

	# Verify simulated catalog_manifest.json fallback path when full_catalog_registry.json is absent
	var sim_manifest_payload: Dictionary = {
		"schemaVersion": 1,
		"entries": [
			{
				"entryId": "c2_sea_vessel_greyharbor_lateen_caravel",
				"packId": "pack_c11_carriages_ships_and_airships",
				"category": "vessel",
				"files": {
					"glb": "c2_sea_vessel_greyharbor_lateen_caravel.glb",
					"meta": "c2_sea_vessel_greyharbor_lateen_caravel.meta.json",
				},
			},
			{
				"entryId": "c1_flora_summer_canopy_white_oak",
				"packId": "pack_c1_flora_instanced_botany",
				"category": "flora",
				"files": {
					"glb": "c1_flora_summer_canopy_white_oak.glb",
					"meta": "c1_flora_summer_canopy_white_oak.meta.json",
				},
			},
		],
	}
	_check(_write_json_file(simulated_manifest, sim_manifest_payload), "wrote simulated catalog_manifest.json")
	var reg_sim_man := SeedCatalogSpawnerRegistry.new()
	var sim_load: Dictionary = reg_sim_man.load_registry("res://nonexistent_full_catalog_registry.json", simulated_manifest)
	_check(bool(sim_load.get("ok", false)), "fallback load_registry succeeded with simulated catalog_manifest.json")
	_check(str(sim_load.get("source_mode", "")) == "manifest_plus_builtin_fixtures", "source_mode is manifest_plus_builtin_fixtures when manifest present without full registry")
	var sim_caravel: Dictionary = reg_sim_man.get_entry("c2_sea_vessel_greyharbor_lateen_caravel")
	_check(bool(sim_caravel.get("baked", false)), "catalog_manifest.json marks referenced vessel baked=true")
	var sim_vessels: Array[Dictionary] = reg_sim_man.pick_harbor_vessels("medium", "kingdom_greyharbor_south", 1, 9055, true)
	_check(sim_vessels.size() == 1 and str(sim_vessels[0].get("id", "")) == "c2_sea_vessel_greyharbor_lateen_caravel", "prefer_baked prefers catalog_manifest baked vessel")

	# ------------------------------------------------------------------
	# 4. Exhaustive Domain Coverage (All 8 Biomes, 7 Districts, 9 RoomKits, 4 ToD)
	# ------------------------------------------------------------------
	for b_id: String in ALL_BIOMES:
		var bn: Array[Dictionary] = reg_full.pick_biome_nature(b_id, 40.0, 15.0, b_id == "coastal_harbor", 3, 9100, true)
		_check(bn.size() == 3, "biome '%s' resolved 3 nature entries" % b_id)
		var bw: Array[Dictionary] = reg_full.pick_wildlife_and_monsters(b_id, "dusk", 2, 3, 9200, true)
		_check(bw.size() == 3, "biome '%s' resolved 3 wildlife/monster entries" % b_id)
		var bnar: Array[Dictionary] = reg_full.pick_narrative_props("any", b_id, 2, 9300, true)
		_check(bnar.size() == 2, "biome '%s' resolved 2 narrative entries" % b_id)

	# Verify SeedTerrainStreamer biome alias normalization works cleanly
	for alias_b: String in ["coastal_bay", "whispering_forest", "alpine_snowpeak", "basalt_gorge", "terracotta_canyon"]:
		var abn: Array[Dictionary] = reg_full.pick_biome_nature(alias_b, 80.0, 26.0, false, 3, 9400, true)
		_check(abn.size() == 3, "terrain alias biome '%s' resolved 3 nature entries" % alias_b)

	for rk_id: String in ALL_ROOM_KITS:
		var rkd: Array[Dictionary] = reg_full.pick_interior_dressing(rk_id, "kingdom_morningstar", 4, 9500, true)
		_check(rkd.size() == 4, "roomKit '%s' resolved 4 interior dressing entries" % rk_id)

	for dist_id: String in ALL_DISTRICTS:
		var db: Dictionary = reg_full.pick_building_for_lot(dist_id, "", Vector2(14.0, 12.0), 9600, true)
		_check(not db.is_empty(), "district '%s' resolved lot building" % dist_id)

	for tod: String in ["dawn", "day", "dusk", "night"]:
		var tw: Array[Dictionary] = reg_full.pick_wildlife_and_monsters("emerald_forest", tod, 2, 3, 9700, true)
		_check(tw.size() == 3, "time_of_day '%s' resolved 3 wildlife/monster entries" % tod)

	for ds: String in ["small", "medium", "large", "airship", "inland"]:
		var dv: Array[Dictionary] = reg_full.pick_harbor_vessels(ds, "kingdom_greyharbor_south", 2, 9800, true)
		_check(dv.size() == 2, "dock_size '%s' resolved 2 vessel entries" % ds)

	# ------------------------------------------------------------------
	# 5. Live Workspace Load (catalog_manifest.json if present + m1_samples + fallback)
	# ------------------------------------------------------------------
	var reg_live := SeedCatalogSpawnerRegistry.new()
	var live_load: Dictionary = reg_live.load_registry()
	_check(bool(live_load.get("ok", false)), "live workspace load_registry() succeeded cleanly")
	var live_cov: Dictionary = reg_live.build_world_coverage_report()
	_check(bool(live_cov.get("all_16_categories_covered", false)), "live workspace covers 16/16 categories")
	_check(bool(live_cov.get("zero_dead_pools", false)), "live workspace has 0 dead pools")
	_check(int(live_cov.get("total_baked", 0)) >= 12, "live workspace detects >= 12 real baked GLBs on disk (got %d)" % int(live_cov.get("total_baked", 0)))

	# ------------------------------------------------------------------
	# 6. Sample Mounting + Live SeedAssetHydrator + Zero-Orphan Teardown
	# ------------------------------------------------------------------
	var host := Node3D.new()
	host.name = "CatalogSpawnerSampleHost"
	root.add_child(host)

	# 6a. Anchor-only mount (hydrator = null)
	var sample_anchor: Dictionary = reg_live.mount_district_dressing_sample(host, null, "harbor", Vector3(20.0, 2.0, -80.0), 20261222)
	_check(bool(sample_anchor.get("ok", false)), "mount_district_dressing_sample succeeded with null hydrator")
	_check(int(sample_anchor.get("mounted_count", 0)) >= 10, "harbor sample mounted >= 10 entries (got %d)" % int(sample_anchor.get("mounted_count", 0)))
	_check_reviewed_sample(sample_anchor, false)
	var anchor_root: Node3D = sample_anchor.get("root", null) as Node3D
	_check(anchor_root != null and anchor_root.get_parent() == host, "sample root cleanly parented to host")

	# Verify mounted sample records have non-overlapping local positions (>= 1.2m separation)
	var anchor_recs: Array = sample_anchor.get("records", []) as Array
	var min_sep_m: float = 999.0
	for i: int in range(anchor_recs.size()):
		var pi: Vector3 = (anchor_recs[i] as Dictionary).get("local_pos", Vector3.ZERO) as Vector3
		for j: int in range(i + 1, anchor_recs.size()):
			var pj: Vector3 = (anchor_recs[j] as Dictionary).get("local_pos", Vector3.ZERO) as Vector3
			min_sep_m = minf(min_sep_m, pi.distance_to(pj))
	_check(min_sep_m >= 1.2, "mounted district sample placements maintain >= 1.2m separation (min=%.2fm)" % min_sep_m)

	# 6b. Live SeedAssetHydrator mount with actual reviewed outdoor meshes.
	var hydrator := SeedAssetHydrator.new()
	var sample_hydrated: Dictionary = reg_live.mount_district_dressing_sample(host, hydrator, "hydro_mill", Vector3(-318.0, 34.0, -482.0), 20261222)
	_check(bool(sample_hydrated.get("ok", false)), "mount_district_dressing_sample succeeded with live SeedAssetHydrator")
	_check(int(sample_hydrated.get("mounted_count", 0)) >= 10, "hydro_mill hydrated sample mounted >= 10 entries (got %d)" % int(sample_hydrated.get("mounted_count", 0)))
	var h_counts: Dictionary = sample_hydrated.get("hydrated_from_counts", {}) as Dictionary
	var real_glb_count: int = int(h_counts.get("catalog", 0)) + int(h_counts.get("m1_samples", 0)) + int(h_counts.get("spike", 0))
	_check(real_glb_count >= 3, "live hydrator sample hydrated >= 3 real GLB assets from disk (got %d)" % real_glb_count)
	_check_reviewed_sample(sample_hydrated, true)
	var hyd_root: Node3D = sample_hydrated.get("root", null) as Node3D

	# Invalid parent defensive check
	var bad_sample: Dictionary = reg_live.mount_district_dressing_sample(null, null, "market", Vector3.ZERO, 1)
	_check(not bool(bad_sample.get("ok", true)), "mount_district_dressing_sample rejects null parent cleanly")

	# Clean teardown of all mounted nodes and host
	_check(SeedCatalogSpawnerRegistry.unmount_district_dressing_sample(anchor_root), "unmounted anchor sample cleanly")
	_check(SeedCatalogSpawnerRegistry.unmount_district_dressing_sample(hyd_root), "unmounted hydrated sample cleanly")
	hydrator.clear_cache()
	root.remove_child(host)
	host.free()

	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = final_orphans - baseline_orphans
	_check(orphan_delta == 0, "clean teardown orphan_delta == 0 (baseline=%d final=%d delta=%d)" % [baseline_orphans, final_orphans, orphan_delta])

	print(
		"INFO headless_full_catalog_spawning partial_total=%d partial_baked=%d full_baked=%d live_mode=%s live_total=%d live_baked=%d real_glb_mounted=%d orphan_delta=%d" % [
			int(cov_p.get("total_assets", 0)),
			int(cov_p.get("total_baked", 0)),
			int(cov_f.get("total_baked", 0)),
			str(live_cov.get("source_mode", "")),
			int(live_cov.get("total_assets", 0)),
			int(live_cov.get("total_baked", 0)),
			real_glb_count,
			orphan_delta,
		]
	)
