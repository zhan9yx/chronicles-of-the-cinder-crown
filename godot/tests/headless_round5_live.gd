extends SceneTree
## Real scene, real saved inventory, no injected materials or synthetic death events.
const Armory = preload("res://scripts/seed_armory.gd")
const SAVE := "user://saves/round5_live_test.json"
const TARGET := "hunt_contract_target"
const DISH := "c6_feast_braised_meat_platter_bowl"
const SHIELD := "c6_mhg_shd_mossback_bear_greatshield"
var failures: Array[String] = []
var checks := 0
var world: SeedWorldMain


func _initialize() -> void:
	_run.call_deferred()


func check(value: bool, label: String) -> void:
	checks += 1
	if not value:
		failures.append(label)
		printerr("FAIL ", label)


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		quit(1)
		return
	var packed := load("res://scenes/seed_world_main.tscn") as PackedScene
	var baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	world = packed.instantiate()
	world.configure_launch({"world_seed": 20261221, "load_save": false, "quality_tier": "High"})
	root.add_child(world)
	await physics_frame
	await process_frame
	_exercise()
	world.cleanup()
	world.free()
	await process_frame
	await process_frame
	DirAccess.remove_absolute(ProjectSettings.globalize_path(SAVE))
	var delta := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline
	check(delta == 0, "orphan count delta %d" % delta)
	print("ROUND5_LIVE ", JSON.stringify({"checks": checks, "failures": failures, "orphan_delta": delta}))
	quit(0 if failures.is_empty() else 1)


func _station(kind: String) -> void:
	for row: Dictionary in world._station_economy.get_station_nodes():
		if row.station_type == kind:
			world.player.global_position = row.node.global_position
			break
	world._hunt.toggle()


func _exercise() -> void:
	var hunt := world._hunt
	var shop := hunt.workshop
	var combat: Variant = world.get_combat_ecology_loop()
	var stats: Dictionary = world._world_stream.get_city_dresser().get_stats().get("round5_city", {})
	print("LIVE_CITY ", stats)
	check(stats.get("placed", 0) == 49, "city placements")
	var key := InputEventKey.new()
	key.physical_keycode = KEY_B
	key.pressed = true
	world._input(key)
	check(shop.is_open(), "B opens workshop")
	var ids := {}
	for id: String in Armory.ids():
		var p := Armory.profile(id)
		if p.kind == "sword" and p.hand != "one":
			continue
		ids[p.kind] = id
	check(ids.size() == 18, "all families")
	for kind: String in ids:
		shop.request_trial(ids[kind])
		check(world.player.catalog_weapon_id() == ids[kind] and shop.trial_asset() == ids[kind], "trial " + kind)
	shop.request_trial(ids.sword)
	shop.request_shield_trial(ids.shield)
	check(world.get_active_combat_weapon_state().offhand_item_id == ids.shield, "pair shield before bucket")
	world.select_hotbar_slot(2)
	world.select_hotbar_slot(1)
	check(world.player._fp_offhand_item_id == ids.shield and world.player._fp_offhand_instance_id == "trial:" + str(ids.shield), "restore paired shield after bucket")
	shop.request_shield_trial("")
	check(world.player._fp_offhand_item_id.is_empty(), "remove secondary")
	shop.request_trial(ids.bow)
	var arrows := int(world._inventory.get("arrow", 0))
	var click := InputEventMouseButton.new()
	click.button_index = MOUSE_BUTTON_LEFT
	click.position = Vector2(640, 360)
	click.pressed = true
	world._input(click)
	check(combat.get_weapon_action_state().state == "drawing", "draw via mouse")
	world._input(key)
	click.pressed = false
	world._input(click)
	check(shop.is_open() and combat.get_weapon_action_state().state == "idle" and world._inventory.arrow == arrows, "menu cancels draw without firing")
	shop.close_panel()
	click.pressed = true
	world._input(click)
	check(combat.get_weapon_action_state().state == "drawing", "draw again")
	for i in 20:
		combat.step_weapon_actions(0.05)
	click.pressed = false
	world._input(click)
	check(combat.get_weapon_action_state().projectile_count == 1 and world._inventory.arrow == arrows - 1, "arrow spent on release")
	for i in 14:
		combat.step_weapon_actions(0.05)
	shop.request_trial(ids.crossbow)
	check(world._handle_key_shortcut(KEY_R) and combat.get_weapon_action_state().state == "reloading", "reload with R")
	for i in 25:
		combat.step_weapon_actions(0.05)
	check(hunt.action("primary_press").get("action") == "crossbow_fire", "fire bolt")
	shop.request_trial(ids.greatsword)
	world.player.global_position = world._get_district_pos("wilds_camp", Vector3.ZERO)
	shop.request_hunt("mossback_bear")
	check(combat.get_unit_state(TARGET).get("alive", false), "hunt spawned " + shop.last_message())
	if not combat.get_unit_state(TARGET).get("alive", false):
		return
	var pos: Vector3 = combat._get_creature_pos(TARGET)
	world.player.global_position = pos - world._get_player_forward().slide(Vector3.UP).normalized() * 1.35
	for attack in 15:
		for i in 20:
			combat.step_weapon_actions(0.05)
		var hit := hunt.action("primary_press")
		if attack == 0:
			print("HUNT_HIT ", hit)
		if not combat.get_unit_state(TARGET).alive:
			break
	check(not combat.get_unit_state(TARGET).alive, "bear killed")
	check(not shop.pickup_prompt(pos).is_empty() and shop.inventory().is_empty(), "pending loot")
	if shop.pickup_prompt(pos).is_empty():
		return
	check(world.quick_save(SAVE).ok, "save pending")
	check(shop.pickup_near(pos), "first pickup")
	var expected := shop.inventory()
	var loaded := world.quick_load(SAVE)
	check(loaded.ok and shop.inventory().is_empty(), "restore pending " + str(loaded.get("reason", "")))
	check(not shop.pickup_prompt(world.player.global_position).is_empty(), "restored player is in pickup range")
	world._handle_key_shortcut(KEY_E)
	# The last sword swing may still be in hit stop. Let the actual input
	# buffer consume the interaction without submitting a second key.
	for tick in 7:
		world.player.tick_hit_stop(1.0 / 60.0)
		world.player.step_coyote_and_buffer(1.0 / 60.0)
	print("PICKUP ", shop.inventory(), " expected ", expected)
	check(shop.inventory() == expected and not shop.pickup_near(pos), "E picks once after restore")
	check(not shop.craft_recipe("forge_" + SHIELD).ok, "no portable forge")
	_station("forge_anvil")
	var stock := int(world._inventory.arrow)
	check(world.execute_station_recipe("quiver_arrows").ok and world._inventory.arrow == stock + 18, "replenish arrows at forge")
	check(shop.craft_recipe("forge_" + SHIELD).ok, "forge " + shop.last_message())
	check(shop.equip_item(SHIELD).ok and world.player.catalog_weapon_id() == SHIELD and shop.trial_asset().is_empty(), "earned equipment replaces trial")
	shop.close_panel()
	_station("cooking_hearth")
	check(shop.craft_recipe("cook_" + DISH).ok, "cook " + shop.last_message())
	check(shop.eat_item(DISH).ok and not shop.eat_item(DISH).ok, "meal consumed once")
	shop.close_panel()
	var ledger := shop.save_state()
	var bolts := int(world._inventory.bolt)
	check(world.quick_save(SAVE).ok, "save crafted")
	shop.request_trial(ids.bow)
	loaded = world.quick_load(SAVE)
	check(loaded.ok and shop.save_state() == ledger and world.player.catalog_weapon_id() == SHIELD and world._inventory.bolt == bolts, "restore crafted + ammo")
	var data: Dictionary = JSON.parse_string(FileAccess.get_file_as_string(SAVE))
	data.hunt_contract.serial += 1
	data.payload_sha256 = world._compute_canonical_save_digest(data)
	var invalid := world._validate_save_candidate(data)
	check(not invalid.ok and invalid.reason == "hunt_snapshot_mismatch" and shop.save_state() == ledger, "reject inconsistent hunt serial")
