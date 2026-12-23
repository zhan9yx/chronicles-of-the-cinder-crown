extends SceneTree

## Exercise the production bindings, including saves with clothes in the bag.
## Run with godot --headless --path godot --script res://tests/headless_world_atlas_ui.gd

const SAVE := "user://tests/atlas_field_book.json"
var checks := 0
var failed := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, label: String) -> void:
	checks += 1
	if not condition:
		failed += 1
		printerr("FAIL ", label)


func _run() -> void:
	var baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var world := (load("res://scenes/seed_world_main.tscn") as PackedScene).instantiate() as SeedWorldMain
	world.configure_launch({"world_seed": 17, "generator_version": 5, "quality_tier": "Low", "save_path": SAVE})
	root.add_child(world)
	await physics_frame
	var hud := world.hud
	var atlas := world.wilderness_atlas()
	var roster: Array = atlas.get("sites", [])
	_check(roster.size() == 14 and world._v7_site_solution.get("foundations", []).size() == 308, "expanded atlas with the original capital survey at seed 17")
	_check(world._handle_key_shortcut(KEY_M) and hud.get_active_panel() == "map", "atlas opens")
	_check_expanded_atlas(world, atlas)
	_check(world._handle_key_shortcut(KEY_I) and hud.get_active_panel() == "inventory", "inventory opens")
	var wardrobe := world.get_wardrobe_1p_sync()
	var clothes: Dictionary = wardrobe.call("get_equipped_slots")
	var cloak: String = clothes.get("cloak", "")
	var profile: Dictionary = hud.get_hud_snapshot().panels.get("character_profile", {})
	_check(not profile.get("stats", {}).is_empty() and not str(profile.get("class_name", "")).is_empty(), "current class and stats")
	_check(not cloak.is_empty() and profile.get("equipment", {}).get("cloak", {}).get("id") == cloak, "actual worn cloak")
	var remove := {"kind": "unequip", "slot": "cloak", "item_id": cloak}
	var wear := {"kind": "equip", "slot": "cloak", "item_id": cloak}
	hud.field_book_action_requested.emit(remove)
	hud.field_book_action_requested.emit(remove)
	_check(wardrobe.call("get_equipped_slots").cloak == "cloak_none" and int(world._inventory.get(cloak, 0)) == 1, "remove once only")
	hud.close_panels()
	var saved := world.quick_save(SAVE)
	_check(saved.ok, "save with item in bag")
	world._handle_key_shortcut(KEY_C)
	hud.field_book_action_requested.emit(wear)
	_check(wardrobe.call("get_equipped_slots").cloak == cloak and not world._inventory.has(cloak), "wear from character page")
	hud.close_panels()
	var restored := world.quick_load(SAVE)
	_check(restored.ok and wardrobe.call("get_equipped_slots").cloak == "cloak_none" and int(world._inventory.get(cloak, 0)) == 1, "restore worn and stored ownership")
	world._handle_key_shortcut(KEY_I)
	hud.field_book_action_requested.emit(wear)
	hud.field_book_action_requested.emit({"kind": "use", "item_id": "hearth_bread"})
	_check(int(world._inventory.hearth_bread) == 0, "eat through world action")
	hud.field_book_action_requested.emit({"kind": "hold", "slot": 2})
	_check(not hud.is_panel_open() and world._active_hotbar_slot == 2, "equip held bucket and return input")
	world._inventory.flour_sacks = 1
	world._inventory.flour = 1
	var timber := int(world._inventory.timber)
	var water := int(world._inventory.water_vials)
	_check(world.open_world_station("cooking_hearth").ok and hud.is_station_workshop_open(), "workshop opens on the live hearth")
	hud.craft_recipe_requested.emit("quenched_blade")
	_check(int(world._inventory.water_vials) == water and world._weapon_bonus_pct == 0, "off-station shortcut refused")
	hud.craft_recipe_requested.emit("hearth_bread")
	_check(int(world._inventory.timber) == timber - 1 and int(world._inventory.water_vials) == water and int(world._inventory.hearth_bread) == 1, "live hearth uses firewood, not shortcut recipe")
	world._handle_key_shortcut(KEY_ESCAPE)
	_check(not hud.is_panel_open() and not world.player.is_ui_focused(), "restore gameplay after cooking")
	var before := root.get_camera_3d()
	world._on_interacted({"interactable_id": "npc_miller_gareth", "interactable_kind": "npc_miller",
		"world_position": world.player.global_position + Vector3.FORWARD * 2.5})
	_check(hud.is_npc_dialogue_open() and world.player.is_ui_focused(), "NPC owns input")
	_check(is_instance_valid(world._conversation_camera), "speaker framing attempted in actual scene")
	world._handle_key_shortcut(KEY_ESCAPE)
	_check(not hud.is_npc_dialogue_open() and root.get_camera_3d() == before, "restore camera on Escape")
	# Exercise the actual post-load world callbacks, including the capital
	# exclusion mask. The isolated regional test also visits the remaining sites.
	for site_id in ["capital_morningstar_dawncrest", "town_caravan_crossing"]:
		var visited := false
		for site: Dictionary in roster:
			if site.id != site_id:
				continue
			visited = true
			world.update_wilderness_chunk_dressing(Vector3(site.x, site.elevation_m, site.z), 1)
			for tick in 180:
				if world.wilderness_stream_status().get("pending", 0) == 0:
					break
				world._wilderness_regions.pump()
			var result := world.wilderness_stream_status()
			_check(result.get("pending", -1) == 0 and result.get("site_ids", []) == [site_id],
				"visit after F9 " + site_id)
			_check(result.get("active_buildings", 0) == (32 if site.kind == "capital" else 9)
				and result.get("missing", []).is_empty() and result.get("rejected", -1) == 0,
				"real site models and terrain " + site_id + " " + str(result))
		_check(visited, "chart contains " + site_id)
	world.update_wilderness_chunk_dressing(world.player.global_position, 1)
	var harbor := world.wilderness_stream_status()
	_check(harbor.get("site_ids", ["stale"]).is_empty() and harbor.get("pending", -1) == 0,
		"return to harbor releases remote settlements")
	world.cleanup()
	world.queue_free()
	await process_frame
	await process_frame
	_check(int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) == baseline, "zero leaked nodes")
	print("WORLD_ATLAS_UI checks=", checks, " failures=", failed)
	quit(1 if failed > 0 else 0)


func _check_expanded_atlas(world: SeedWorldMain, atlas: Dictionary) -> void:
	var sheet: Control = world.hud._world_map.find_child("AtlasSheet", true, false) as Control
	_check(sheet != null, "the atlas sheet is mounted")
	if sheet == null:
		return
	var bounds: Rect2 = sheet.get("bounds")
	var old_bounds := Rect2(-5400.0, -6300.0, 10800.0, 8100.0)
	_check(bounds.encloses(old_bounds) and bounds.get_area() > old_bounds.get_area() * 3.0,
		"map frames the larger land area")
	var roads: Array = sheet.get("roads")
	_check(roads == atlas.get("roads", []) and sheet.get("belts") == atlas.get("belts", []),
		"map draws the same roads and biomes as the native atlas")
	for route_id in ["copper_crest_road", "white_horn_pass", "east_mere_road"]:
		var found := false
		for road: Dictionary in roads:
			if road.id != route_id:
				continue
			var endpoint: Array = road.points.back()
			var position := Vector2(endpoint[0], endpoint[1])
			var sample: Dictionary = world._world_gen_node.call("sample_world_atlas", 17, position.x, position.y)
			found = bounds.has_point(position) and not old_bounds.has_point(position) \
				and sample.get("road_id", "") == route_id and not str(sample.get("site_id", "")).is_empty()
			break
		_check(found, "displayed route reaches native terrain at " + route_id)
