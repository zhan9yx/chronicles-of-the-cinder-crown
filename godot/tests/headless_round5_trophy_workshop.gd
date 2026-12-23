extends SceneTree

const Workshop = preload("res://scripts/seed_trophy_workshop.gd")
const Hydrator = preload("res://scripts/seed_asset_hydrator.gd")
const SEED := 20261224
const SHIELD := "c6_mhg_shd_mossback_bear_greatshield"
const BEAR_PART := "c6_mhe_part_mossback_bear"
const CLOAK := "c7_apex_gear_redsand_frilldrake"
const FEAST := "c6_feast_braised_meat_platter_bowl"

var _station := ""
var _failures: Array[String] = []
var _trials: Array[String] = []
var _shield_trials: Array[String] = []
var _hunts: Array[String] = []
var _equipment_events: Array[Dictionary] = []
var _meals: Array[Dictionary] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var workshop := Workshop.new()
	root.add_child(workshop)
	workshop.set_preview_hydrator(Hydrator.new())
	workshop.station_resolver = func() -> String: return _station
	workshop.trial_requested.connect(func(asset_id: String) -> void: _trials.append(asset_id))
	workshop.shield_trial_requested.connect(func(asset_id: String) -> void: _shield_trials.append(asset_id))
	workshop.hunt_requested.connect(func(species_id: String) -> void: _hunts.append(species_id))
	workshop.equipment_changed.connect(func(slot: String, asset_id: String, _receipt: Dictionary) -> void:
		_equipment_events.append({"slot": slot, "asset_id": asset_id})
	)
	workshop.meal_consumed.connect(func(_item_id: String, details: Dictionary) -> void: _meals.append(details))
	var configured := workshop.configure(SEED)
	if not configured.get("ok", false):
		push_error("Round 5 trophy catalog failed to configure: %s" % str(configured))
		quit(1)
		return

	workshop.show_panel("armory")
	var panel := workshop.get_node("TrophyPanel")
	var item_list := panel.find_child("WorkshopItems", true, false) as ItemList
	var primary := panel.find_child("WorkshopAction", true, false) as Button
	var secondary := panel.find_child("SecondaryWorkshopAction", true, false) as Button
	var shield_action := panel.find_child("ShieldTrialAction", true, false) as Button
	var search := panel.find_child("WorkshopSearch", true, false) as LineEdit
	var preview := panel.find_child("ItemPreview", true, false) as SubViewportContainer
	_check(item_list.item_count == workshop.armory_ids().size() and item_list.item_count > 100, "Armory lists the full imported weapon catalog")
	_filter(search, SHIELD)
	await process_frame
	await process_frame
	_check(item_list.item_count == 1 and is_instance_valid(preview.get("_model_parent")), "Filtering selects the shield and loads its actual GLB")
	primary.pressed.emit()
	_check(_trials == [SHIELD] and workshop.inventory().is_empty() and workshop.equipment().is_empty(), "Preview trial requests a loan without acquiring gear")
	shield_action.pressed.emit()
	workshop.set_shield_trial_asset(SHIELD)
	shield_action.pressed.emit()
	workshop.set_shield_trial_asset("")
	_check(_shield_trials == [SHIELD, ""] and _trials == [SHIELD] and workshop.equipment().is_empty(), "Offhand shield trial has an independent request and return")
	workshop.show_panel("forge")
	_filter(search, SHIELD)
	secondary.pressed.emit()
	_check(_hunts == ["mossback_bear"] and primary.disabled, "The recipe can request its canonical source hunt away from the forge")
	workshop.close_panel()

	var bear := workshop.record_death("round5:bear", "bear", Vector3(2.0, 0.0, 0.0))
	_check(bear.get("ok", false) and bear.get("taxonomy") == "mammal" and bear.get("tier") == 2 and bear.get("element") == "earth", "Real bear species ID resolves a taxonomy, tier and element")
	var duplicate := workshop.record_death("round5:bear", "bear", Vector3(40.0, 0.0, 0.0))
	_check(not duplicate.get("ok", false) and not workshop.pickup_near(Vector3(40.0, 0.0, 0.0)), "Duplicate deaths cannot move or mint a second loot pile")
	_check(workshop.inventory().is_empty() and not workshop.pickup_prompt(Vector3.ZERO).is_empty(), "Death leaves material in the world until pickup")
	await process_frame
	await process_frame
	var markers: Dictionary = workshop.get("_markers")
	var bear_marker: Node3D = markers.get("round5:bear")
	_check(is_instance_valid(bear_marker) and bear_marker.get_child_count() >= 3, "Loot pile displays the harvested bear part's real mesh")
	var state: Dictionary = JSON.parse_string(JSON.stringify(workshop.save_state())) as Dictionary
	var invalid := state.duplicate(true)
	invalid["positions"] = {}
	_check(not workshop.restore_state(invalid, SEED).get("ok", false), "A missing pickup position rejects the save")
	_check(workshop.validate_state(state, SEED).get("ok", false) and workshop.restore_state(state, SEED).get("ok", false), "Pending loot round-trips through the save payload")
	_check(workshop.pickup_near(Vector3.ZERO) and not workshop.pickup_near(Vector3.ZERO), "Restored loot can be taken exactly once")
	_check(int(workshop.inventory().get(BEAR_PART, 0)) == 1, "Pickup adds the genuine bear part")

	_station = "forge"
	workshop.show_panel("forge", "forge")
	_filter(search, SHIELD)
	_check(item_list.item_count == 1 and not primary.disabled, "Forge offers the selected recipe with materials on hand")
	_station = ""
	primary.pressed.emit()
	_check(not workshop.inventory().has(SHIELD) and workshop.inventory().has(BEAR_PART), "Craft rechecks the live station before spending materials")
	_station = "forge"
	workshop.show_panel("forge", "forge")
	primary.pressed.emit()
	_check(int(workshop.inventory().get(SHIELD, 0)) == 1 and not workshop.inventory().has(BEAR_PART), "Forge consumes the exact part and creates an owned weapon")

	workshop.show_panel("inventory")
	_filter(search, SHIELD)
	workshop.equip_validator = func(_slot: String, _id: String) -> bool: return false
	primary.pressed.emit()
	_check(workshop.equipment().is_empty() and _equipment_events.is_empty(), "A failed equipment preflight leaves ledger and mount state untouched")
	workshop.equip_validator = Callable()
	primary.pressed.emit()
	_check(workshop.owned_equipment_id("weapon") == SHIELD and _equipment_events == [{"slot": "weapon", "asset_id": SHIELD}], "Equip publishes the owned catalog asset for the combat rig")

	_station = "cooking"
	workshop.show_panel("cooking", "cooking")
	_filter(search, FEAST)
	_check(item_list.item_count == 1 and not primary.disabled, "Bear meat enables the physical stove recipe")
	primary.pressed.emit()
	workshop.show_panel("inventory")
	_filter(search, FEAST)
	primary.pressed.emit()
	_check(_meals.size() == 1 and int(_meals.front().effects.healing) == 24 and not workshop.inventory().has(FEAST), "Eating spends the meal and emits the real healing receipt")
	workshop.close_panel()

	_check(workshop.record_death("round5:drake", "frilldrake", Vector3.ZERO).get("ok", false) and workshop.pickup_near(Vector3.ZERO), "The frontier frilldrake drops its own trophy")
	_station = "forge"
	workshop.show_panel("forge", "forge")
	_filter(search, CLOAK)
	primary.pressed.emit()
	workshop.show_panel("inventory")
	_filter(search, CLOAK)
	primary.pressed.emit()
	_check(workshop.owned_equipment_id("cloak_backpiece") == CLOAK and workshop.mitigate_damage(40.0, "fire") < workshop.mitigate_damage(40.0), "Forged armor applies elemental resistance on its equipped slot")
	var equipped_save: Dictionary = JSON.parse_string(JSON.stringify(workshop.save_state())) as Dictionary
	workshop.unequip_slot("weapon")
	_check(workshop.owned_equipment_id("weapon").is_empty(), "Unequip clears the active slot and retains the owned gear")
	var events_before_restore := _equipment_events.size()
	_check(workshop.restore_state(equipped_save, SEED).get("ok", false), "Equipped gear and consumed food survive save replay")
	_check(workshop.owned_equipment_id("weapon") == SHIELD and not workshop.inventory().has(FEAST) and _equipment_events.size() == events_before_restore, "Restore preserves ownership for the world to mount once")
	workshop.close_panel()
	workshop.queue_free()
	await process_frame
	if _failures.is_empty():
		print("Round 5 trophy workshop: Armory, offhand trial, hunt requests, pickup, forge, equip, cook, eat, armor and save replay passed")
	quit(0 if _failures.is_empty() else 1)


func _filter(search: LineEdit, text: String) -> void:
	search.text = text
	search.text_changed.emit(text)


func _check(condition: bool, label: String) -> void:
	if not condition:
		_failures.append(label)
		push_error(label)
