extends RefCounted

## The bag owns unworn items, and the shared mount transaction owns worn ones.
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const SLOT_NAMES := {"headwear_hat": "头饰", "face_accessory": "面饰", "upper_outfit": "上装",
	"lower_outfit": "下装", "waist_ornament": "腰饰", "cloak_backpiece": "披风", "footwear_shoes": "鞋靴"}


static func handle(world: Node, request: Dictionary) -> Dictionary:
	var assembler: CharacterAssembler = world.call("get_hero_assembler_v2")
	if not is_instance_valid(assembler):
		return _reject("missing_hero_assembler_v2")
	var inventory: Dictionary = world.get("_inventory")
	var recipe: Dictionary = world.call("get_player_appearance_recipe_v2")
	var body: Variant = recipe.get("bodyProfile")
	if body is Dictionary:
		body = body.duplicate(true)
		body["heightScale"] = recipe.get("heightScale", 1.0)
	var race: String = str(recipe.get("raceId", ""))
	var worn := {}
	var outfit := {}
	for entry: Dictionary in assembler.get_mounted_records().values():
		var slot: String = str(entry.get("host_slot", ""))
		if slot.is_empty():
			continue
		worn[slot] = entry
		if entry.has("r6_wardrobe"):
			outfit[slot] = {"asset_id": entry["item_id"]}
	var actor: RefCounted = world.get("_studio_actor")
	var op: String = str(request.get("op", ""))
	if op == "profile":
		return _profile(inventory, race, body, worn, outfit, actor != null)
	if actor == null:
		return _reject("missing_player_wardrobe_body")

	var id: String = str(request.get("asset_id", ""))
	var slot: String = str(request.get("host_slot", ""))
	if op == "equip":
		var fit := Wardrobe.inspect_fit(race, id, slot, body)
		if not fit.ok:
			return _reject(fit.reason)
		slot = fit.host_slot
		if worn.has(slot):
			return _reject("wardrobe_slot_occupied")
		var stack: Variant = inventory.get(id, 0)
		var count := _quantity(stack)
		if count <= 0:
			return _reject("wardrobe_item_not_owned")
		var instances := _instances(stack)
		var item: Dictionary = {} if instances.is_empty() else instances.pop_front()
		var instance_id: String = str(item.get("instance_id", "wardrobe_" + id))
		var dyes: Dictionary = item.get("dyes", {})
		var supplied_dyes: Variant = request.get("dyes", {})
		if supplied_dyes is Dictionary:
			dyes = dyes.merged(supplied_dyes, true)
		var checked := Wardrobe.make_mount_plan(race, id, instance_id, slot, dyes, body)
		if not checked.ok:
			return _reject(checked.reason)
		outfit[slot] = {"asset_id": id}
		var visual: Dictionary = actor.call("apply_live", recipe, outfit)
		if not visual.get("ok", false):
			world.call("_refresh_studio_actor")
			return visual
		var equipped: Dictionary = world.call("equip_player_garment_v2", checked.plan, false)
		if not equipped.get("ok", false):
			world.call("_refresh_studio_actor")
			return equipped
		_store_stack(inventory, id, count - 1, instances)
		return equipped

	if op == "unequip":
		var entry: Dictionary = worn.get(slot, {})
		if not entry.has("r6_wardrobe") or entry["item_id"] != id:
			return _reject("worn_item_not_found")
		outfit.erase(slot)
		var visual: Dictionary = actor.call("apply_live", recipe, outfit)
		if not visual.get("ok", false):
			world.call("_refresh_studio_actor")
			return visual
		var removed: Dictionary = world.call("unequip_player_garment_v2", entry["item_instance_id"])
		if not removed.get("ok", false):
			world.call("_refresh_studio_actor")
			return removed
		var stack: Variant = inventory.get(id, 0)
		var instances := _instances(stack)
		instances.push_front({"instance_id": entry["item_instance_id"], "dyes": entry["palette_overrides"]})
		_store_stack(inventory, id, _quantity(stack) + 1, instances)
		return removed
	return _reject("invalid_wardrobe_request")


static func _profile(inventory: Dictionary, race: String, body: Variant, worn: Dictionary, outfit: Dictionary,
		actor_ready: bool) -> Dictionary:
	var items: Array[Dictionary] = []
	var equipment := {}
	for slot: String in outfit:
		var entry: Dictionary = worn[slot]
		var id: String = entry["item_id"]
		var fit := Wardrobe.inspect_fit(race, id, slot, body)
		var item := _entry(id, fit, true)
		item["dye_channels"] = entry.get("palette_overrides", {})
		equipment[slot] = item
	for id: String in inventory:
		if not Wardrobe.has_item(id) or _quantity(inventory[id]) <= 0:
			continue
		var fit := Wardrobe.inspect_fit(race, id, "", body)
		var item := _entry(id, fit, false)
		item.action_enabled = actor_ready and fit.ok and not worn.has(fit.host_slot)
		var candidate := outfit.duplicate()
		candidate[fit.host_slot] = {"asset_id": id}
		if item.action_enabled:
			item.action_enabled = Wardrobe.validate_outfit({"raceId": race, "bodyProfile": body}, candidate).ok
		if not item.action_enabled:
			if worn.has(fit.host_slot):
				item.description = "请先卸下此槽位的装备。"
			elif fit.ok and actor_ready:
				item.description = "与当前装备重叠，需先卸下冲突配件。"
			else:
				item.description = "当前角色缺少此件的穿戴验证。"
		items.append(item)
	return {"items": items, "equipment": equipment}


static func _entry(id: String, fit: Dictionary, worn: bool) -> Dictionary:
	var slot: String = fit.host_slot
	return {"id": id, "name": fit.name_zh, "category": "gear",
		"slot_name": SLOT_NAMES.get(slot, slot), "action_label": "收入行囊" if worn else "穿戴",
		"action": {"kind": "unequip" if worn else "equip", "item_id": id, "slot": slot}}


static func _quantity(stack: Variant) -> int:
	if stack is Dictionary:
		return int(stack.get("quantity", stack.get("count", 0)))
	return int(stack) if stack is int or stack is float else 0


static func _instances(stack: Variant) -> Array[Dictionary]:
	var result: Array[Dictionary] = []
	var entries: Variant = stack.get("instances", []) if stack is Dictionary else []
	if entries is Array:
		for entry: Variant in entries:
			if entry is Dictionary and entry.get("dyes", {}) is Dictionary:
				result.append(entry)
	return result


static func _store_stack(inventory: Dictionary, id: String, count: int, instances: Array[Dictionary]) -> void:
	if count <= 0:
		inventory.erase(id)
	elif instances.is_empty():
		inventory[id] = count
	else:
		inventory[id] = {"quantity": count, "instances": instances}


static func _reject(reason: String) -> Dictionary:
	return {"ok": false, "reason": reason}
