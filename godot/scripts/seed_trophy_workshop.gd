extends Node3D

signal modal_changed(is_open: bool)
signal equipment_changed(slot: String, asset_id: String, details: Dictionary)
signal meal_consumed(item_id: String, details: Dictionary)
signal receipt(message: String, category: String)
signal trial_requested(asset_id: String)
signal shield_trial_requested(asset_id: String)
signal hunt_requested(species_id: String)

const PanelScript = preload("res://scripts/seed_trophy_panel.gd")
const PreviewScript = preload("res://scripts/seed_trophy_preview.gd")
const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const AssetIds = preload("res://scripts/seed_asset_id.gd")
const CATALOG_PATH := "res://data/trophy_catalog_v1.json"
const ARMORY_PATH := "res://scripts/seed_armory.gd"
const SAVE_VERSION := 1
const PICKUP_RADIUS := 3.4
const ELEMENT_NAMES := {
	"physical": "物理", "neutral": "无属性", "fire": "火", "water": "水", "ice": "冰", "frost": "冰",
	"earth": "土", "wind": "风", "lightning": "雷", "volt": "雷", "poison": "毒", "dark": "暗",
	"shadow": "暗", "light": "光", "arcane": "奥术",
}
const ELEMENT_COLORS := {
	"fire": Color("#ff855e"), "water": Color("#8bd2ff"), "frost": Color("#b2eaff"),
	"earth": Color("#e5b582"), "wind": Color("#9be5d4"), "volt": Color("#debeff"),
	"poison": Color("#b6e593"), "shadow": Color("#c0abda"), "arcane": Color("#baabf0"),
}

var station_resolver: Callable
var equip_validator: Callable
var shield_trial_allowed: Callable

var _ledger: RefCounted
var _catalog_text := ""
var _catalog: Dictionary = {}
var _recipe_by_id: Dictionary = {}
var _recipe_by_output: Dictionary = {}
var _part_sources: Dictionary = {}
var _positions: Dictionary = {}
var _markers: Dictionary = {}
var _armory: Script
var _preview_hydrator: Object
var _panel: CanvasLayer
var _station := ""
var _trial_asset := ""
var _shield_trial_asset := ""
var _last_message := ""


func configure(world_seed: int) -> Dictionary:
	return restore_state({}, world_seed)


func show_panel(section: String = "inventory", station: String = "") -> void:
	var was_open := is_open()
	if not is_instance_valid(_panel):
		_panel = PanelScript.new()
		_panel.name = "TrophyPanel"
		_panel.call("bind_workshop", self)
		add_child(_panel)
	_station = station if station in ["forge", "cooking"] else ""
	_panel.call("open_section", section)
	if not was_open:
		modal_changed.emit(true)


func close_panel() -> void:
	if not is_open():
		return
	_station = ""
	_panel.call("close")
	modal_changed.emit(false)


func is_open() -> bool:
	return is_instance_valid(_panel) and _panel.visible


func _unhandled_input(_event: InputEvent) -> void:
	if is_open():
		get_viewport().set_input_as_handled()


func active_station() -> String:
	if _station.is_empty() or not station_resolver.is_valid():
		return ""
	return _station if str(station_resolver.call()) == _station else ""


func set_preview_hydrator(hydrator: Object) -> void:
	_preview_hydrator = hydrator


func preview_hydrator() -> Object:
	return _preview_hydrator if is_instance_valid(_preview_hydrator) else null


func set_trial_asset(asset_id: String) -> void:
	_trial_asset = asset_id
	_refresh_panel()


func trial_asset() -> String:
	return _trial_asset


func set_shield_trial_asset(asset_id: String) -> void:
	_shield_trial_asset = asset_id
	_refresh_panel()


func shield_trial_asset() -> String:
	return _shield_trial_asset


func can_trial_shield() -> bool:
	return not shield_trial_allowed.is_valid() or bool(shield_trial_allowed.call())


func request_trial(asset_id: String) -> void:
	if asset_id.is_empty():
		trial_requested.emit(asset_id)
		return
	var profile := armory_profile(asset_id)
	if profile.is_empty() or _formal_model_path(asset_id, profile).is_empty():
		_publish_failure({"reason": "missing_equipment_model"})
		return
	trial_requested.emit(asset_id)


func request_shield_trial(asset_id: String) -> void:
	if not asset_id.is_empty():
		var profile := armory_profile(asset_id)
		if str(profile.get("kind", "")) != "shield" or _formal_model_path(asset_id, profile).is_empty():
			_publish_failure({"reason": "missing_equipment_model"})
			return
		if not can_trial_shield():
			_publish_failure({"reason": "shield_needs_one_hand"})
			return
	shield_trial_requested.emit(asset_id)


func request_hunt(species_id: String) -> void:
	hunt_requested.emit(species_id)


func show_hunt_result(result: Dictionary) -> void:
	if bool(result.get("ok", false)):
		var name_zh := species_name(str(result.get("species_id", "")))
		_publish(str(result.get("message", "已接取%s的狩猎委托。" % name_zh)))
	else:
		_publish(str(result.get("message", "到城外荒野营地接取狩猎委托。")), "system")


func inventory() -> Dictionary:
	return _ledger.call("inventory") as Dictionary if _ledger != null else {}


func equipment() -> Dictionary:
	return _ledger.call("equipment") as Dictionary if _ledger != null else {}


func owned_equipment_id(slot: String) -> String:
	var details: Dictionary = equipment().get(slot, {})
	return str(details.get("asset_id", ""))


func recipes() -> Array:
	return _catalog.get("recipes", [])


func item_details(item_id: String) -> Dictionary:
	var details: Dictionary = _ledger.call("item", item_id) as Dictionary if _ledger != null else {}
	var recipe: Dictionary = _recipe_by_output.get(item_id, {})
	var visual: Dictionary = (_catalog.get("visuals", {}) as Dictionary).get(item_id, {})
	var row := {"item_id": item_id, "name": item_id, "asset_id": ""}
	row.merge(_part_sources.get(item_id, {}), true)
	row.merge(details, true)
	row.merge(visual, true)
	row.merge(recipe, true)
	return row


func species_name(species_id: String) -> String:
	var id: String = AssetIds.resolve_canonical_asset_id(species_id)
	id = str((_catalog.get("aliases", {}) as Dictionary).get(id, id))
	var spec: Dictionary = (_catalog.get("species", {}) as Dictionary).get(id, {})
	return str(spec.get("name", species_id))


func element_name(element: String) -> String:
	return str(ELEMENT_NAMES.get(element, element))


func last_message() -> String:
	return _last_message


func armory_ids() -> Array:
	var armory := _load_armory()
	return armory.call("ids") if armory != null else []


func armory_profile(asset_id: String) -> Dictionary:
	var armory := _load_armory()
	return armory.call("profile", asset_id) as Dictionary if armory != null else {}


func _load_armory() -> Script:
	if _armory == null and ResourceLoader.exists(ARMORY_PATH, "GDScript"):
		_armory = load(ARMORY_PATH) as Script
	return _armory


func record_death(death_id: String, species_id: String, drop_pos: Vector3) -> Dictionary:
	if _ledger == null or not drop_pos.is_finite():
		return {"ok": false, "reason": "invalid_drop"}
	var result: Dictionary = _ledger.call("record_death", death_id, species_id) as Dictionary
	if bool(result.get("ok", false)) and not _positions.has(death_id):
		_positions[death_id] = drop_pos
		_spawn_marker(death_id, drop_pos, result)
	return result


func pickup_near(player_pos: Vector3) -> bool:
	var death_id := _nearest_loot(player_pos)
	if death_id.is_empty() or _ledger == null:
		return false
	var result: Dictionary = _ledger.call("pickup", death_id) as Dictionary
	if not bool(result.get("ok", false)):
		_publish_failure(result)
		return false
	_positions.erase(death_id)
	var marker: Node3D = _markers.get(death_id)
	if is_instance_valid(marker):
		marker.hide()
		marker.queue_free()
	_markers.erase(death_id)
	var item_labels := PackedStringArray()
	for item: Dictionary in result.get("items", []):
		var item_id := str(item.get("item_id", ""))
		item_labels.append("%s ×%d" % [str(item_details(item_id).name), int(item.get("quantity", 0))])
	_publish("从%s拾取 %s" % [species_name(str(result.get("species_id", ""))), "、".join(item_labels)])
	return true


func pickup_prompt(player_pos: Vector3) -> String:
	return "E 拾取战利品" if not _nearest_loot(player_pos).is_empty() else ""


func _nearest_loot(player_pos: Vector3) -> String:
	if not player_pos.is_finite():
		return ""
	var limit := PICKUP_RADIUS * PICKUP_RADIUS
	var nearest := ""
	for death_id: String in _positions:
		var drop_pos: Vector3 = _positions[death_id]
		var distance := player_pos.distance_squared_to(drop_pos)
		if distance < limit or (distance == limit and (nearest.is_empty() or death_id < nearest)):
			nearest = death_id
			limit = distance
	return nearest


func _spawn_marker(death_id: String, drop_pos: Vector3, drop: Dictionary) -> void:
	var marker := Node3D.new()
	var element := str(drop.get("element", ""))
	var tint: Color = ELEMENT_COLORS.get(element, Tokens.OCHRE)
	var icon := MeshInstance3D.new()
	var shape := CylinderMesh.new()
	shape.top_radius = 0.055
	shape.bottom_radius = 0.17
	shape.height = 0.32
	shape.radial_segments = 4
	var material := StandardMaterial3D.new()
	material.albedo_color = tint
	material.emission_enabled = true
	material.emission = tint
	material.emission_energy_multiplier = 0.45
	icon.mesh = shape
	icon.material_override = material
	icon.position.y = 0.22
	icon.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	icon.visibility_range_end = 36.0
	var label := Label3D.new()
	label.text = "E  拾取%s的战利品\n等级 %d  /  %s" % [species_name(str(drop.get("species_id", ""))), int(drop.get("tier", 0)), element_name(element)]
	label.font = Tokens.get_copy_font()
	label.font_size = 29
	label.pixel_size = 0.005
	label.outline_size = 6
	label.modulate = tint
	label.billboard = BaseMaterial3D.BILLBOARD_ENABLED
	label.position.y = 0.72
	label.visibility_range_end = 8.0
	marker.add_child(icon)
	marker.add_child(label)
	add_child(marker)
	marker.global_position = drop_pos
	_markers[death_id] = marker
	_mount_drop_models.call_deferred(death_id, marker, icon, drop.get("items", []))


func _mount_drop_models(death_id: String, marker: Node3D, icon: MeshInstance3D, items: Array) -> void:
	if not is_instance_valid(marker) or _markers.get(death_id) != marker:
		return
	var parts: Array[Node3D] = []
	for item: Dictionary in items:
		var asset_id := str(item.get("asset_id", ""))
		if asset_id.is_empty() or str(item.get("visual_status", "")) == "pending":
			continue
		var model := _create_drop_model(asset_id)
		if model == null:
			continue
		var bounds := PreviewScript.mesh_bounds(model, Transform3D.IDENTITY)
		if not bounds.has_surface():
			model.free()
			continue
		var size := bounds.size.length()
		var ratio := clampf(0.44 / size, 0.12, 2.0)
		model.scale *= ratio
		model.position -= Vector3(bounds.get_center().x, bounds.position.y - 0.045, bounds.get_center().z) * ratio
		_limit_drop_visual_range(model)
		parts.append(model)
	if parts.is_empty():
		return
	for index: int in range(parts.size()):
		var model := parts[index]
		model.position.x += (float(index) - float(parts.size() - 1) * 0.5) * 0.42
		marker.add_child(model)
	icon.position.y = 0.63
	icon.scale = Vector3.ONE * 0.36


func _limit_drop_visual_range(node: Node) -> void:
	if node is GeometryInstance3D:
		(node as GeometryInstance3D).visibility_range_end = 36.0
		(node as GeometryInstance3D).cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for child: Node in node.get_children():
		_limit_drop_visual_range(child)


func _create_drop_model(asset_id: String) -> Node3D:
	var hydrator := preview_hydrator()
	if hydrator == null or not hydrator.has_method("hydrate_asset"):
		return PreviewScript.load_local_model(asset_id, "")
	if _formal_model_path(asset_id, {}).is_empty():
		return null
	var options := {"collision": false, "forbid_temp_fallback": true, "node_name": "HarvestedPart"}
	var loaded: Dictionary = hydrator.call("hydrate_asset", asset_id, null, Transform3D.IDENTITY, options) as Dictionary
	return loaded.get("node", null) as Node3D


func craft_recipe(recipe_id: String) -> Dictionary:
	if _ledger == null:
		return _reject("ledger_unavailable")
	var recipe: Dictionary = _recipe_by_id.get(recipe_id, {})
	if recipe.is_empty():
		return _reject("unknown_recipe")
	var station := active_station()
	if station.is_empty() or station != str(recipe.get("station", "")):
		return _reject("wrong_station")
	var result: Dictionary = _ledger.call("craft", recipe_id, station) as Dictionary
	if bool(result.get("ok", false)):
		_publish("%s完成，获得 %s ×%d" % ["锻造" if station == "forge" else "烹饪", str(recipe.get("name", recipe_id)), int(result.get("quantity", 1))])
	else:
		_publish_failure(result)
	return result


func equip_item(item_id: String) -> Dictionary:
	if _ledger == null:
		return _reject("ledger_unavailable")
	var recipe: Dictionary = _recipe_by_output.get(item_id, {})
	if int(inventory().get(item_id, 0)) > 0 and str(recipe.get("kind", "")) in ["weapon", "armor"]:
		var slot := str(recipe.get("slot", ""))
		var asset_id := str(recipe.get("asset_id", ""))
		if _formal_model_path(asset_id, armory_profile(asset_id)).is_empty():
			return _reject("missing_equipment_model")
		if equip_validator.is_valid() and not bool(equip_validator.call(slot, asset_id)):
			return _reject("equipment_mismatch")
	var result: Dictionary = _ledger.call("equip", item_id) as Dictionary
	if bool(result.get("ok", false)):
		equipment_changed.emit(str(result.get("slot", "")), str(result.get("asset_id", "")), result)
		_publish("已装备 %s" % str(item_details(item_id).name))
	else:
		_publish_failure(result)
	return result


func _formal_model_path(asset_id: String, profile: Dictionary) -> String:
	if asset_id.is_empty():
		return ""
	var path := str(profile.get("glb_path", ""))
	var hydrator := preview_hydrator()
	if hydrator != null and hydrator.has_method("get_formal_asset_glb_path"):
		return str(hydrator.call("get_formal_asset_glb_path", asset_id, {"glb_path": path}))
	return PreviewScript.find_local_model_path(asset_id, path)


func unequip_slot(slot: String) -> Dictionary:
	if _ledger == null:
		return _reject("ledger_unavailable")
	var result: Dictionary = _ledger.call("unequip", slot) as Dictionary
	if bool(result.get("ok", false)):
		equipment_changed.emit(slot, "", result)
		_publish("已卸下 %s" % str(item_details(str(result.get("item_id", ""))).name))
	else:
		_publish_failure(result)
	return result


func eat_item(item_id: String) -> Dictionary:
	if _ledger == null:
		return _reject("ledger_unavailable")
	var result: Dictionary = _ledger.call("consume", item_id) as Dictionary
	if bool(result.get("ok", false)):
		meal_consumed.emit(item_id, result)
		var effects: Dictionary = result.get("effects", {})
		_publish("已食用 %s，可恢复 %d 点生命" % [str(item_details(item_id).name), int(effects.get("healing", 0))])
	else:
		_publish_failure(result)
	return result


func mitigate_damage(amount: float, element: String = "physical") -> float:
	if _ledger == null:
		return amount
	return float(_ledger.call("mitigate_damage", amount, element))


func save_state() -> Dictionary:
	if _ledger == null:
		return {}
	var encoded_positions: Dictionary = {}
	var ids := _positions.keys()
	ids.sort()
	for death_id: String in ids:
		var pos: Vector3 = _positions[death_id]
		encoded_positions[death_id] = [pos.x, pos.y, pos.z]
	return {"schema_version": SAVE_VERSION, "ledger_json": str(_ledger.call("snapshot_json")), "positions": encoded_positions}


func validate_state(raw: Variant, world_seed: int) -> Dictionary:
	var staged := _stage_state(raw, world_seed)
	return {"ok": true} if bool(staged.get("ok", false)) else staged


func restore_state(raw: Variant, world_seed: int) -> Dictionary:
	var staged := _stage_state(raw, world_seed)
	if not bool(staged.get("ok", false)):
		return staged
	_ledger = staged.ledger as RefCounted
	_positions = staged.positions
	for marker: Node3D in _markers.values():
		marker.hide()
		marker.queue_free()
	_markers.clear()
	for drop: Dictionary in staged.drops:
		var death_id := str(drop.get("death_id", ""))
		_spawn_marker(death_id, _positions[death_id], drop)
	_last_message = ""
	_refresh_panel()
	return {"ok": true}


func _stage_state(raw: Variant, world_seed: int) -> Dictionary:
	if not raw is Dictionary:
		return {"ok": false, "reason": "invalid_trophy_state"}
	if not ClassDB.class_exists(&"SeedTrophyLedger"):
		return {"ok": false, "reason": "ledger_unavailable"}
	if _catalog_text.is_empty():
		var source := FileAccess.get_file_as_string(CATALOG_PATH)
		var parsed: Variant = JSON.parse_string(source) if not source.is_empty() else null
		if not parsed is Dictionary:
			return {"ok": false, "reason": "invalid_trophy_catalog"}
		_catalog_text = source
		_catalog = parsed
		for recipe: Dictionary in recipes():
			var output: Dictionary = recipe.get("output", {})
			_recipe_by_id[str(recipe.get("id", ""))] = recipe
			_recipe_by_output[str(output.get("item_id", ""))] = recipe
		for species_id: String in _catalog.get("species", {}):
			var spec: Dictionary = _catalog.species[species_id]
			for part: Dictionary in spec.get("parts", []):
				var id := str(part.get("item_id", ""))
				_part_sources[id] = {} if _part_sources.has(id) else {
					"species_id": species_id, "taxonomy": spec.get("taxonomy", ""),
					"tier": spec.get("tier", 0), "element": spec.get("element", ""),
				}
	var ledger: RefCounted = ClassDB.instantiate(&"SeedTrophyLedger") as RefCounted
	if ledger == null:
		return {"ok": false, "reason": "ledger_unavailable"}
	var configured: Dictionary = ledger.call("configure", _catalog_text, world_seed) as Dictionary
	if not bool(configured.get("ok", false)):
		return configured
	if (raw as Dictionary).is_empty():
		return {"ok": true, "ledger": ledger, "positions": {}, "drops": []}
	if raw.get("schema_version") != SAVE_VERSION or not raw.get("ledger_json") is String or not raw.get("positions") is Dictionary:
		return {"ok": false, "reason": "invalid_trophy_state"}
	var restored: Dictionary = ledger.call("restore_json", raw.ledger_json) as Dictionary
	if not bool(restored.get("ok", false)):
		return restored
	var saved_positions: Dictionary = raw.positions
	var drops: Array = ledger.call("pending_loot")
	if saved_positions.size() != drops.size():
		return {"ok": false, "reason": "invalid_loot_positions"}
	var positions: Dictionary = {}
	for drop: Dictionary in drops:
		var death_id := str(drop.get("death_id", ""))
		var position_raw: Variant = saved_positions.get(death_id)
		if not position_raw is Array or position_raw.size() != 3:
			return {"ok": false, "reason": "invalid_loot_positions"}
		for axis: Variant in position_raw:
			if not (axis is float or axis is int):
				return {"ok": false, "reason": "invalid_loot_positions"}
		var pos := Vector3(position_raw[0], position_raw[1], position_raw[2])
		if not pos.is_finite():
			return {"ok": false, "reason": "invalid_loot_positions"}
		positions[death_id] = pos
	return {"ok": true, "ledger": ledger, "positions": positions, "drops": drops}


func _reject(reason: String) -> Dictionary:
	var result := {"ok": false, "reason": reason}
	_publish_failure(result)
	return result


func _publish_failure(result: Dictionary) -> void:
	var reason := str(result.get("reason", result.get("error", "unknown")))
	var messages := {
		"wrong_station": "请到对应工位制作。", "insufficient_items": "材料不足。",
		"insufficient_materials": "材料不足。", "item_not_owned": "行囊中没有这样物品。",
		"missing_ingredient": "行囊中的数量不足。", "empty_equipment_slot": "该部位没有装备。",
		"ledger_unavailable": "战利品行囊暂不可用。", "loot_already_picked_up": "这份战利品已拾取。",
		"missing_equipment_model": "器具模型尚未载入。", "equipment_mismatch": "此件无法安装到当前角色。",
		"shield_needs_one_hand": "装备一件单手武器后可试用左手盾。",
	}
	_publish(str(messages.get(reason, "操作未完成（%s）" % reason)), "system")


func _publish(message: String, category: String = "action") -> void:
	_last_message = message
	_refresh_panel()
	receipt.emit(message, category)


func _refresh_panel() -> void:
	if is_open():
		_panel.call("refresh")
