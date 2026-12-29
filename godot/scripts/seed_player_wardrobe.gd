extends RefCounted

## The bag owns unworn items, and the shared mount transaction owns worn ones.
## Supports simultaneous 8-slot V7 multi-bone dressing (including sculpted C-grip gloves),
## concentric layer stacking, per-bone local transforms, and coverable-body occlusion sync/restoration.
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const Fitter := preload("res://scripts/wearable_fitter.gd")
const SLOT_NAMES := {
	"headwear_hat": "头饰",
	"face_accessory": "面饰",
	"upper_outfit": "上装",
	"lower_outfit": "下装",
	"waist_ornament": "腰饰",
	"cloak_backpiece": "披风",
	"footwear_shoes": "鞋靴",
	"gloves": "手套",
}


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
		if entry.has("r6_wardrobe") or entry.has("v7_wardrobe"):
			outfit[slot] = {"asset_id": entry["item_id"]}
	var actor: RefCounted = world.get("_studio_actor")
	var op: String = str(request.get("op", ""))
	if op == "profile":
		var saved_hair: String = str(recipe.get("hairstyleId", recipe.get("hairstyle_id", "")))
		if saved_hair.is_empty():
			var hst: Dictionary = assembler.get_hair_coexistence_state()
			saved_hair = str(hst.get("saved_hairstyle_id", ""))
		return _profile(inventory, race, body, worn, outfit, actor != null, saved_hair)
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
		_sync_occlusion(world, assembler, race)
		_store_stack(inventory, id, count - 1, instances)
		return equipped

	if op == "unequip":
		var entry: Dictionary = worn.get(slot, {})
		if (not entry.has("r6_wardrobe") and not entry.has("v7_wardrobe")) or entry["item_id"] != id:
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
		_sync_occlusion(world, assembler, race)
		var stack: Variant = inventory.get(id, 0)
		var instances := _instances(stack)
		instances.push_front({"instance_id": entry["item_instance_id"], "dyes": entry["palette_overrides"]})
		_store_stack(inventory, id, _quantity(stack) + 1, instances)
		return removed

	if op == "equip_set":
		return _handle_equip_set(world, assembler, actor, inventory, recipe, race, body, worn, outfit, request)

	if op == "unequip_all":
		return _handle_unequip_all(world, assembler, actor, inventory, recipe, race, worn, outfit)

	return _reject("invalid_wardrobe_request")


## Atomically equips a multi-slot (up to 8-slot V7) outfit from inventory.
## Rolls back completely on any slot conflict, fit failure, or transaction abort.
static func _handle_equip_set(
	world: Node,
	assembler: CharacterAssembler,
	actor: RefCounted,
	inventory: Dictionary,
	recipe: Dictionary,
	race: String,
	body: Variant,
	worn: Dictionary,
	outfit: Dictionary,
	request: Dictionary
) -> Dictionary:
	var picks: Variant = request.get("slots", {})
	if not picks is Dictionary or (picks as Dictionary).is_empty():
		return _reject("empty_wardrobe_set")
	var candidate_outfit := outfit.duplicate(true)
	var plans: Array = []
	var debits: Array[Dictionary] = []
	var reserved := {}
	for slot_raw: Variant in (picks as Dictionary).keys():
		var req_slot := str(slot_raw)
		var pick: Variant = picks[slot_raw]
		var asset_id := str(pick) if pick is String else str((pick as Dictionary).get("asset_id", ""))
		var supplied_dyes: Dictionary = (pick as Dictionary).get("dyes", {}) if pick is Dictionary else {}
		var fit := Wardrobe.inspect_fit(race, asset_id, req_slot, body)
		if not fit.ok:
			return _reject(fit.reason)
		var resolved_slot: String = fit.host_slot
		if worn.has(resolved_slot):
			return _reject("wardrobe_slot_occupied")
		var stack: Variant = inventory.get(asset_id, 0)
		var available := _quantity(stack) - int(reserved.get(asset_id, 0))
		if available <= 0:
			return _reject("wardrobe_item_not_owned")
		var instances := _instances(stack)
		var pop_idx := int(reserved.get(asset_id, 0))
		var item: Dictionary = {} if pop_idx >= instances.size() else instances[pop_idx]
		var instance_id := str(item.get("instance_id", "wardrobe_%s_%s" % [resolved_slot, asset_id]))
		var dyes: Dictionary = item.get("dyes", {}).duplicate(true) if item.get("dyes") is Dictionary else {}
		if not supplied_dyes.is_empty():
			dyes = dyes.merged(supplied_dyes, true)
		var checked := Wardrobe.make_mount_plan(race, asset_id, instance_id, resolved_slot, dyes, body)
		if not checked.ok:
			return _reject(checked.reason)
		candidate_outfit[resolved_slot] = {"asset_id": asset_id}
		plans.append(checked.plan)
		debits.append({"asset_id": asset_id, "slot": resolved_slot, "instance_id": instance_id})
		reserved[asset_id] = int(reserved.get(asset_id, 0)) + 1

	var joint := Wardrobe.validate_outfit({"raceId": race, "bodyProfile": body}, candidate_outfit)
	if not joint.ok:
		return _reject(str(joint.get("reason", "wardrobe_layer_intersection")))

	var visual: Dictionary = actor.call("apply_live", recipe, candidate_outfit)
	if not visual.get("ok", false):
		world.call("_refresh_studio_actor")
		return visual

	var prep := assembler.prepare_batch(plans, [], false)
	if not bool(prep.get("ok", false)):
		actor.call("apply_live", recipe, outfit)
		_sync_occlusion(world, assembler, race)
		return prep
	var committed := assembler.commit_tx(str(prep["tx_id"]))
	if not bool(committed.get("ok", false)):
		actor.call("apply_live", recipe, outfit)
		_sync_occlusion(world, assembler, race)
		return committed

	var occlusion := _sync_occlusion(world, assembler, race)
	for debit: Dictionary in debits:
		var aid: String = debit["asset_id"]
		var stack: Variant = inventory.get(aid, 0)
		var count := _quantity(stack)
		var instances := _instances(stack)
		if not instances.is_empty():
			instances.pop_front()
		_store_stack(inventory, aid, count - 1, instances)

	return {
		"ok": true,
		"equipped_slots": debits.size(),
		"revision": assembler.get_revision(),
		"masked_zone_refcount": assembler.get_body_mask_refcounts(),
		"occlusion": occlusion,
	}


static func _handle_unequip_all(
	world: Node,
	assembler: CharacterAssembler,
	actor: RefCounted,
	inventory: Dictionary,
	recipe: Dictionary,
	race: String,
	worn: Dictionary,
	outfit: Dictionary
) -> Dictionary:
	var remove_ids: Array[String] = []
	var returned: Array[Dictionary] = []
	for slot: String in outfit:
		var entry: Dictionary = worn.get(slot, {})
		if entry.has("r6_wardrobe") or entry.has("v7_wardrobe"):
			remove_ids.append(str(entry["item_instance_id"]))
			returned.append(entry)
	if remove_ids.is_empty():
		return {"ok": true, "unequipped_slots": 0, "masked_zone_refcount": assembler.get_body_mask_refcounts()}
	var prep := assembler.prepare_batch([], remove_ids, false)
	if not bool(prep.get("ok", false)):
		return prep
	var committed := assembler.commit_tx(str(prep["tx_id"]))
	if not bool(committed.get("ok", false)):
		return committed
	var visual: Dictionary = actor.call("apply_live", recipe, {})
	if not visual.get("ok", false):
		world.call("_refresh_studio_actor")
		return visual
	var occlusion := _sync_occlusion(world, assembler, race)
	for entry: Dictionary in returned:
		var aid: String = str(entry["item_id"])
		var stack: Variant = inventory.get(aid, 0)
		var instances := _instances(stack)
		instances.push_front({"instance_id": entry["item_instance_id"], "dyes": entry.get("palette_overrides", {})})
		_store_stack(inventory, aid, _quantity(stack) + 1, instances)
	return {
		"ok": true,
		"unequipped_slots": returned.size(),
		"revision": assembler.get_revision(),
		"masked_zone_refcount": assembler.get_body_mask_refcounts(),
		"occlusion": occlusion,
	}


static func _sync_occlusion(world: Node, assembler: CharacterAssembler, race: String) -> Dictionary:
	var rig: AvatarRig = world.call("get_hero_avatar_rig_v2") if world.has_method("get_hero_avatar_rig_v2") else world.get("_hero_avatar_rig_v2")
	var result: Dictionary = {"ok": false}
	if is_instance_valid(rig) and is_instance_valid(rig.skeleton):
		result = Wardrobe.sync_body_occlusion(rig.skeleton, assembler.get_body_mask_refcounts(), race)
	if is_instance_valid(assembler) and assembler.has_method("get_wearable_fitter") and is_instance_valid(rig):
		var fitter: WearableFitter = assembler.get_wearable_fitter()
		if is_instance_valid(fitter):
			result["l1_footwear_sync"] = fitter.sync_l1_footwear_boot_visibility(rig)
	return result


static func compute_outfit_v7_state(outfit: Dictionary, saved_hairstyle_id: String = "") -> Dictionary:
	var best_tier: String = "OPEN_CROWN"
	var best_prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY["OPEN_CROWN"])
	var source_hw_id: String = ""
	var footwear_l1_active: bool = false
	var split_skirt_active: bool = false
	var gloves_equipped: bool = false
	var pitches_by_slot: Dictionary = {}

	for slot_v: Variant in outfit.keys():
		var slot: String = str(slot_v).strip_edges()
		var pick: Variant = outfit[slot_v]
		var item_id: String = ""
		var plan_ctx: Dictionary = {"host_slot": slot}
		if pick is String:
			item_id = (pick as String).strip_edges()
		elif pick is Dictionary:
			var pd: Dictionary = pick as Dictionary
			item_id = str(pd.get("asset_id", pd.get("item_id", pd.get("garment_id", pd.get("id", ""))))).strip_edges()
			plan_ctx = pd.duplicate(true)
			plan_ctx["host_slot"] = slot
		if item_id.is_empty():
			continue
		plan_ctx["item_id"] = item_id
		var v7a: Dictionary = Fitter.build_v7_adaptation_metadata(plan_ctx, slot)
		pitches_by_slot[slot] = float(v7a.get("target_pitch_m", Fitter.resolve_v7_garment_pitch(slot, plan_ctx)))

		if slot == "headwear_hat":
			var tier: String = Fitter.classify_v7_hair_coexistence_tier(item_id, plan_ctx)
			var prio: int = int(Fitter.V7_HAIR_TIER_PRIORITY.get(tier, 0))
			if prio > best_prio or (prio == best_prio and source_hw_id.is_empty()):
				best_tier = tier
				best_prio = prio
				source_hw_id = item_id
		if slot == "footwear_shoes" or bool(v7a.get("footwear_l1", false)):
			footwear_l1_active = true
		if bool(v7a.get("split_skirt", false)):
			split_skirt_active = true
		if slot == "gloves" or bool(v7a.get("gloves_native", false)):
			gloves_equipped = true

	return {
		"style_id": Fitter.V7_STYLE_ID,
		"v7_cage_id": "v7_option3_standard",
		"saved_hairstyle_id": saved_hairstyle_id,
		"hairstyle_mutated": false,
		"hair_coexistence_tier": best_tier,
		"hair_render_variant": str(Fitter.V7_HAIR_VARIANT_BY_TIER.get(best_tier, "hair.default")),
		"source_headwear_id": source_hw_id,
		"preserve_beard": true,
		"preserve_bangs": best_tier != "FULL_HELM",
		"footwear_l1_active": footwear_l1_active,
		"split_skirt_active": split_skirt_active,
		"gloves_equipped": gloves_equipped,
		"pitches_by_slot": pitches_by_slot,
	}


static func _profile(inventory: Dictionary, race: String, body: Variant, worn: Dictionary, outfit: Dictionary,
		actor_ready: bool, saved_hairstyle_id: String = "") -> Dictionary:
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
	var v7_state: Dictionary = compute_outfit_v7_state(outfit, saved_hairstyle_id)
	return {
		"items": items,
		"equipment": equipment,
		"style_id": Fitter.V7_STYLE_ID,
		"canonical_v7": true,
		"legacy_fallback_active": false,
		"v7_cage_id": str(v7_state.get("v7_cage_id", "v7_option3_standard")),
		"v7_pitch_m": Fitter.V7_GARMENT_PITCH_M,
		"hair_coexistence_tier": str(v7_state.get("hair_coexistence_tier", "OPEN_CROWN")),
		"hair_render_variant": str(v7_state.get("hair_render_variant", "hair.default")),
		"split_skirt": bool(v7_state.get("split_skirt_active", false)),
		"footwear_l1": bool(v7_state.get("footwear_l1_active", false)),
		"gloves_equipped": bool(v7_state.get("gloves_equipped", false)),
		"v7_state": v7_state,
	}


static func _entry(id: String, fit: Dictionary, worn: bool) -> Dictionary:
	var slot: String = fit.host_slot
	var v7_meta: Dictionary = Fitter.build_v7_adaptation_metadata(
		{
			"item_id": id,
			"host_slot": slot,
			"mount_slots": fit.get("mount_slots", []),
			"bind_bones": fit.get("bind_bones", []),
		},
		slot,
		fit.get("mount_slots", []) as Array
	)
	return {
		"id": id,
		"name": fit.name_zh,
		"category": "gear",
		"slot_name": SLOT_NAMES.get(slot, slot),
		"layer": int(fit.get("layer", 0)),
		"runtime_status": str(fit.get("runtime_status", "unavailable")),
		"m3_fit_status": str(fit.get("m3_fit_status", "")),
		"bind_bones": fit.get("bind_bones", []).duplicate(),
		"occlusion_regions": fit.get("occlusion_regions", []).duplicate(),
		"v7_cage_id": str(v7_meta.get("cage_id", "v7_option3_standard")),
		"v7_pitch_m": float(v7_meta.get("target_pitch_m", Fitter.resolve_v7_garment_pitch(slot))),
		"hair_coexistence_tier": str(v7_meta.get("hair_coexistence_tier", "OPEN_CROWN")),
		"hair_render_variant": str(v7_meta.get("hair_render_variant", "hair.default")),
		"split_skirt": bool(v7_meta.get("split_skirt", false)),
		"footwear_l1": bool(v7_meta.get("footwear_l1", false)),
		"action_label": "收入行囊" if worn else "穿戴",
		"action": {"kind": "unequip" if worn else "equip", "item_id": id, "slot": slot},
	}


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
