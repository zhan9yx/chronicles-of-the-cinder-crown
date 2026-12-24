extends RefCounted
## Read-through presentation for the current hero. The clothing registry is a
## catalogue, not an inventory. Only owned stacks and worn slots are actionable.

const Clothes := preload("res://scripts/seed_wardrobe_1p_sync.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const Progression := preload("res://scripts/seed_rpg_progression_v2.gd")
const BASE := {"torso": "bare_traveler_linen", "cloak": "cloak_none"}
const TOOLS := {1: ["sword", "晨曦长剑"], 2: ["bucket", "橡木水桶"],
	5: ["pickaxe", "精铁矿镐"], 7: ["lantern", "烬火提灯"]}


static func profile(inventory: Dictionary, race: Dictionary, wardrobe: Node, rpg: Node, weapon: Dictionary) -> Dictionary:
	var gear := {}
	var entries: Array[Dictionary] = []
	var result := {"name": "旅人", "race": race.name_zh, "portrait_id": race.id, "equipment": gear, "items": entries}
	if is_instance_valid(rpg) and rpg.has_method("compute_hero_stats"):
		var stats: Dictionary = rpg.call("compute_hero_stats")
		var job: Dictionary = Progression.MAIN_CLASSES.get(stats.get("main_class", ""), {})
		result.class_name = job.get("name_zh", "")
		result.stats = stats
		for slot: String in stats.get("equipped", {}):
			var id: String = stats.equipped[slot]
			var item: Dictionary = Progression.EQUIPMENT_CATALOG.get(id, {})
			gear[slot] = {"id": id, "name": item.get("name_zh", id)}
	if is_instance_valid(wardrobe) and wardrobe.has_method("get_equipped_slots"):
		var worn: Dictionary = wardrobe.call("get_equipped_slots")
		for slot: String in BASE:
			gear.erase(slot)
			var id: String = worn.get(slot, "")
			if not id.is_empty() and id != BASE[slot]:
				gear[slot] = _garment(id, slot, true)
		for id: String in inventory:
			if Clothes.GARMENT_REGISTRY.has(id):
				var slot: String = Clothes.GARMENT_REGISTRY[id].get("slot", "")
				if BASE.has(slot) and BASE[slot] != id:
					entries.append(_garment(id, slot, false))
		if wardrobe.has_method("get_formal_inventory_profile"):
			var formal: Dictionary = wardrobe.call("get_formal_inventory_profile")
			gear.merge(formal.get("equipment", {}), true)
			entries.append_array(formal.get("items", []))
	var weapon_id: String = str(weapon.get("item_id", ""))
	if not weapon_id.is_empty() and weapon_id != "sword":
		gear.main_hand = {"id": weapon_id, "name": Progression.EQUIPMENT_CATALOG.get(weapon_id, {}).get("name_zh", weapon_id)}
	for n: int in TOOLS:
		var tool: Array = TOOLS[n]
		if n == 1 and gear.has("main_hand"):
			gear.main_hand.action_label = "切到主手"
			gear.main_hand.action = {"kind": "hold", "slot": n}
		else:
			entries.append({"id": tool[0], "name": tool[1], "category": "gear", "owned": true,
				"action_label": "拿在手中", "action": {"kind": "hold", "slot": n}})
	entries.append({"id": "hearth_bread", "description": "恢复 35 生命与精力，获得 120 秒饱食。",
		"action_label": "食用", "action": {"kind": "use", "item_id": "hearth_bread"}})
	return result


static func _garment(id: String, slot: String, worn: bool) -> Dictionary:
	var spec: Dictionary = Clothes.get_garment_spec(id)
	var item := {"id": id, "name": spec.get("name_zh", id), "icon": spec.get("catalog_id", id), "category": "gear"}
	if not spec.is_empty() and spec.get("slot") == slot:
		item.action_label = "收入行囊" if worn else "穿戴"
		item.action = {"kind": "unequip" if worn else "equip", "item_id": id, "slot": slot}
	return item


static func transfer(action: Dictionary, inventory: Dictionary, wardrobe: Node) -> bool:
	if not is_instance_valid(wardrobe) or not wardrobe.has_method("get_equipped_slots"):
		return false
	var slot := str(action.get("slot", ""))
	var id := str(action.get("item_id", ""))
	if Wardrobe.has_item(id):
		if not wardrobe.has_method("transfer_formal_garment"):
			return false
		var result: Dictionary = wardrobe.call("transfer_formal_garment", action)
		return bool(result.get("ok", false))
	if not BASE.has(slot) or not Clothes.GARMENT_REGISTRY.has(id) or id == BASE[slot]:
		return false
	if Clothes.GARMENT_REGISTRY[id].get("slot") != slot:
		return false
	var current: String = wardrobe.call("get_equipped_slots").get(slot, "")
	var removing: bool = action.get("kind") == "unequip"
	if removing:
		if current != id:
			return false
	elif action.get("kind") != "equip" or current != BASE[slot] or int(inventory.get(id, 0)) <= 0:
		return false
	# Never replace an occupied slot implicitly. Debit only after the real
	# first/third-person mount has accepted the change.
	var receipt: Dictionary = wardrobe.call("unequip_slot", slot, false) if removing else wardrobe.call("equip_garment", id, slot, false)
	if not receipt.get("ok", false):
		return false
	var count := int(inventory.get(id, 0)) + (1 if removing else -1)
	if count > 0:
		inventory[id] = count
	else:
		inventory.erase(id)
	return true
