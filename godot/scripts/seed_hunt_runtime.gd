extends Node
## Owns the live boundary between the combat, inventory and presentation systems.
## The Rust ledger alone mints trophies. A trial is a loan, never an inventory row.
const Workshop = preload("res://scripts/seed_trophy_workshop.gd")
const Armory = preload("res://scripts/seed_armory.gd")
const Armor = preload("res://scripts/seed_forged_armor.gd")
const Contracts = preload("res://scripts/seed_hunt_contracts.gd")

var workshop: Workshop
var contracts: Contracts
var _world: Variant
var _combat: Node
var _armor: Dictionary = {}
var _return_cursor := false
var _power := 0
var _active_id := ""
var _kind := ""


func bind(world: Node) -> void:
	_world = world
	_combat = world.get_combat_ecology_loop()
	contracts = Contracts.new()
	add_child(contracts)
	contracts.bind(world)
	workshop = Workshop.new()
	workshop.name = "TrophyWorkshop"
	add_child(workshop)
	workshop.set_preview_hydrator(_world._hydrator)
	workshop.station_resolver = nearby_station
	workshop.modal_changed.connect(_modal)
	workshop.equipment_changed.connect(_equipment)
	workshop.meal_consumed.connect(_eat)
	workshop.trial_requested.connect(_trial)
	workshop.hunt_requested.connect(_accept_hunt)
	workshop.shield_trial_requested.connect(_trial_shield)
	workshop.shield_trial_allowed = _allows_shield
	workshop.equip_validator = _can_equip
	workshop.receipt.connect(_log)
	var opened := workshop.configure(_world.get_world_seed())
	if not opened.get("ok", false):
		push_error("Cannot initialize trophy inventory: " + str(opened))
	if is_instance_valid(_combat):
		_combat.connect("trophy_requested", workshop.record_death)
		_combat.set("armor_mitigator", workshop.mitigate_damage)
		_combat.set("staff_mana_spender", _spend_mana)
		_combat.set("weapon_power", _attack_power)
		bind_ammo()
	_log("按 B 打开猎获行囊与武库。靠近锻造台或炉灶可用战利品制作。", "system")


func bind_ammo() -> void:
	if is_instance_valid(_combat):
		_combat.call("configure_weapon_actions", _world._inventory, _world.player, _world.player)


func nearby_station() -> String:
	if not is_instance_valid(_world._station_economy) or not is_instance_valid(_world.player):
		return ""
	var best := 4.8
	var station := ""
	for row: Dictionary in _world._station_economy.get_station_nodes():
		if row.station_type not in ["forge_anvil", "cooking_hearth"] or not is_instance_valid(row.node):
			continue
		var distance: float = row.node.global_position.distance_to(_world.player.global_position)
		if distance <= best:
			station = "forge" if row.station_type == "forge_anvil" else "cooking"
			best = distance
	return station


func toggle() -> void:
	if workshop.is_open():
		workshop.close_panel()
		return
	var station := nearby_station()
	workshop.show_panel("inventory" if station.is_empty() else station, station)


func _modal(open: bool) -> void:
	if open:
		_return_cursor = _world._cursor_locked
	_world._on_hud_modal_changed(open, "hunt")
	if not open and _return_cursor:
		_world._set_cursor_locked(true)


func _log(message: String, category: String) -> void:
	if is_instance_valid(_world.hud):
		_world.hud.push_log(message, category)
		if not workshop.is_open():
			_world.hud.show_toast(message)


func _accept_hunt(id: String) -> void:
	var result := contracts.accept(id)
	if result.get("ok", false):
		workshop.close_panel()
	workshop.show_hunt_result(result)


func _can_equip(slot: String, id: String) -> bool:
	return slot != "weapon" or not Armory.profile(id).is_empty()


func _allows_shield() -> bool:
	var state: Dictionary = _world.get_active_combat_weapon_state()
	var profile := Armory.profile(str(state.get("item_id", "")))
	return profile.get("combat_set", "") in ["1h_sword", "1h_axe"] and profile.get("hand") == "one"


func _trial_shield(id: String) -> void:
	if not id.is_empty() and (not _allows_shield() or Armory.profile(id).get("kind") != "shield"):
		return
	var state: Dictionary = _world.get_active_combat_weapon_state()
	var result: Dictionary = _world.swap_combat_weapon({
		"item_id": state.item_id, "instance_id": state.instance_id,
		"offhand_item_id": id, "offhand_instance_id": "" if id.is_empty() else "trial:" + id,
		"offhand_weapon_class": "" if id.is_empty() else "shield"
	})
	if result.get("ok", false):
		if _world._active_hotbar_slot != 1:
			_world.select_hotbar_slot(1)
		workshop.close_panel()
	else:
		_log("副手切换失败 " + str(result.get("code", "")), "system")


func _spend_mana(cost: int) -> bool:
	if cost < 0 or _world._mana < cost:
		return false
	_world._mana -= cost
	return true


func _eat(_id: String, details: Dictionary) -> void:
	var effects: Dictionary = details.get("effects", {})
	_world.player.restore_vitals(float(effects.get("healing", 0)), float(effects.get("stamina", 0)))


func _attack_power() -> int:
	return _power


func _trial(asset_id: String) -> void:
	var target := workshop.owned_equipment_id("weapon") if asset_id.is_empty() else asset_id
	if _swap(target, not asset_id.is_empty()):
		workshop.set_trial_asset(asset_id)
		workshop.close_panel()
		_log("试用结束，已恢复随身装备" if asset_id.is_empty() else "武库试用，不计入随身财产。按 B 返回武库可归还。", "system")


func _swap(asset_id: String, trial: bool) -> bool:
	var profile := Armory.profile(asset_id)
	if not asset_id.is_empty() and (profile.is_empty() or not (FileAccess.file_exists(profile.glb_path) or ResourceLoader.exists(profile.glb_path))):
		_log("本机缺少武器模型，未切换 " + asset_id, "system")
		return false
	var spec := {"item_id": asset_id, "instance_id": ("trial:" if trial else "crafted:") + asset_id}
	if asset_id.is_empty():
		spec = {"item_id": "sword", "instance_id": "inst_starter_sword", "weapon_class": "1h_sword"}
	var result: Dictionary = _world.swap_combat_weapon(spec)
	if not result.get("ok", false):
		_log("无法切换装备 " + str(result.get("code", "")), "system")
		return false
	if _world._active_hotbar_slot != 1:
		_world.select_hotbar_slot(1)
	return true


func _equipment(slot: String, asset_id: String, _receipt: Dictionary) -> void:
	if slot == "weapon":
		if _swap(asset_id, false):
			workshop.set_trial_asset("")
	else:
		_mount(slot, asset_id)


func _mount(slot: String, asset_id: String) -> void:
	var garment: Armor = _armor.get(slot)
	if garment == null:
		if asset_id.is_empty():
			return
		garment = Armor.new()
		add_child(garment)
		_armor[slot] = garment
	var result := garment.equip(asset_id, _world._hero_avatar_node)
	garment.set_first_person(_world.player.is_first_person())
	if not result.get("ok", false) and not asset_id.is_empty():
		garment.equip("", _world._hero_avatar_node)
		_log("护甲属性已生效，外观缺少可用分骨数据 " + asset_id, "system")


func refit() -> void:
	var slots := workshop.equipment()
	for slot: String in _armor:
		if not slots.has(slot):
			_mount(slot, "")
	for slot: String in slots:
		if slot != "weapon":
			_mount(slot, workshop.owned_equipment_id(slot))


func perspective(first_person: bool) -> void:
	for garment: Armor in _armor.values():
		garment.set_first_person(first_person)


func active() -> bool:
	return _world._active_hotbar_slot == 1 and not _active_id.is_empty()


func is_crossbow() -> bool:
	return active() and _kind == "crossbow"


func sync_slot() -> String:
	var state: Dictionary = _world.get_active_combat_weapon_state()
	var id := str(state.get("item_id", ""))
	var profile := Armory.profile(id)
	_active_id = "" if profile.is_empty() else id
	_kind = str(profile.get("kind", ""))
	_power = 0
	var instance := str(state.get("instance_id", ""))
	var trial := instance == "trial:" + id
	var off := str(state.get("offhand_item_id", ""))
	var shield := off if state.get("offhand_instance_id") == "trial:" + off else ""
	if workshop.shield_trial_asset() != shield:
		workshop.set_shield_trial_asset(shield)
	if not trial and not profile.is_empty() and workshop.owned_equipment_id("weapon") == id:
		var row: Dictionary = workshop.equipment().weapon
		_power = int(row.get("effects", {}).get("power", 0))
	if not active():
		return ""
	var held: Dictionary = _world.player.get_held_equipment_state()
	var left_only := _kind == "shield"
	var held_instance := str(held.get("offhand_instance_id" if left_only else "mainhand_instance_id", ""))
	var paired_changed := not left_only and str(held.get("offhand_instance_id", "")) != str(state.get("offhand_instance_id", ""))
	if _world.player.catalog_weapon_id() != id or held_instance != instance or paired_changed:
		_world._sync_restored_combat_weapon_to_hero()
	if is_instance_valid(_combat):
		_combat.call("sync_weapon_action_visuals")
	return str(profile.get("label", id))


func action(event: String) -> Dictionary:
	if not active() or not is_instance_valid(_combat):
		return {"ok": false, "reason": "unarmed"}
	var origin: Vector3 = _world.player.get_muzzle_origin()
	var forward: Vector3 = _world._get_player_forward() if _kind in ["bow","crossbow","staff","wand"] else _world._get_combat_aim_forward(origin)
	var result: Dictionary = _combat.call("handle_weapon_action", event, origin, forward, _world.player, _world._hero_avatar_rig_v2)
	if result.get("ok", false):
		var profile: Dictionary = Armory.profile(_active_id)
		var combat_svc: Variant = _world.get_combat_service() if _world.has_method("get_combat_service") else null
		if combat_svc != null and combat_svc.has_method("dispatch_weapon_action_feedback"):
			if event in ["primary_press", "primary_release", "alternate_press", "heavy", "thrust", "bash", "reload"]:
				combat_svc.call("dispatch_weapon_action_feedback", event, profile, result, origin, forward)
	elif event in ["primary_press", "primary_release", "reload"] and is_instance_valid(_world.hud):
		var code := str(result.get("reason", result.get("code", "")))
		if code in ["no_ammo", "out_of_ammo", "insufficient_ammo"]:
			_world.hud.show_toast("弹药不足")
		elif code == "noncombat_item":
			_world.hud.show_toast("这是非战斗器具")
	return result


func restored(raw: Variant, seed_value: int) -> void:
	bind_ammo()
	var result := workshop.restore_state(raw, seed_value)
	if not result.get("ok", false):
		push_error("Validated trophy state failed to restore: " + str(result))
		return
	var state: Dictionary = _world.get_active_combat_weapon_state()
	var id := str(state.get("item_id", ""))
	workshop.set_trial_asset(id if state.get("instance_id") == "trial:" + id else "")
	refit()
	sync_slot()
