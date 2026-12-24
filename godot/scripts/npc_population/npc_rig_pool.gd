extends Node3D

## Pooled resident rigs for VIS_HERO_7SLOT and VIS_REDUCED_OUTFIT. A rig is an
## AvatarRig + CharacterAssembler + the race's fitted body, dressed from the
## registry loadout through SeedWardrobeRuntime mount plans. Released rigs are
## undressed and parked (detached, zero render instances) for reuse; anything
## beyond the spare budget is freed. Every node is owned by this pool.
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const RIG_PROFILE := "standard"
const DEFAULT_SPARE := 6

var spare_budget := DEFAULT_SPARE
var created_total := 0
var reused_total := 0
var freed_total := 0
var mount_failures: Array[String] = []

var _live: Dictionary = {} # npc_id -> handle
var _spare: Array[Dictionary] = []


func live_count() -> int:
	return _live.size()


func spare_count() -> int:
	return _spare.size()


func get_handle(npc_id: String) -> Dictionary:
	return _live.get(npc_id, {})


func live_ids() -> Array:
	return _live.keys()


## `resident` comes from the registry: npc_id, race_id, loadout, height_permille,
## dye (regional palette dictionary) and optional palette_overrides.
func acquire(resident: Dictionary, slots: Array) -> Dictionary:
	var npc_id: String = resident.npc_id
	if _live.has(npc_id):
		return dress(npc_id, slots)
	var handle: Dictionary = _spare.pop_back() if not _spare.is_empty() else {}
	if handle.is_empty():
		handle = _create()
		created_total += 1
	else:
		reused_total += 1
		add_child(handle.root)
	handle.npc_id = npc_id
	handle.resident = resident
	handle.root.name = "NpcPop_" + npc_id
	handle.root.show()
	var rig: AvatarRig = handle.rig
	var height := clampf(float(resident.get("height_permille", 1000)) / 1000.0, 0.9, 1.1)
	# Uniform scale keeps every proven fit. Non-uniform morphs are unverified.
	rig.scale = Vector3.ONE * height
	if not resident.get("palette_overrides", {}).is_empty():
		rig.set_palette_overrides(resident.palette_overrides, true)
	if not _ensure_body(handle, resident.race_id):
		mount_failures.append("%s:missing_fitted_body" % npc_id)
	_live[npc_id] = handle
	return dress(npc_id, slots)


## Moves a live rig to exactly the given slot subset of its loadout.
func dress(npc_id: String, slots: Array) -> Dictionary:
	var handle: Dictionary = _live.get(npc_id, {})
	if handle.is_empty():
		return {}
	var resident: Dictionary = handle.resident
	var race: String = resident.race_id
	var assembler: CharacterAssembler = handle.assembler
	var wanted := {}
	for slot: String in slots:
		if resident.loadout.has(slot):
			wanted[slot] = resident.loadout[slot]
	var mounted: Dictionary = handle.mounted
	var remove_ids: Array = []
	for slot: String in mounted.keys():
		if wanted.get(slot, "") != mounted[slot].asset_id:
			remove_ids.append(mounted[slot].instance_id)
	var plans: Array = []
	var dye: Dictionary = resident.get("dye", {})
	var dyes := {"primary_dye": str(dye.get("fabricPrimary", "")), "secondary_dye": str(dye.get("fabricTrim", ""))}
	var body := Wardrobe.fitted_profile(race)
	var next_mounted := {}
	for slot: String in wanted:
		var asset: String = wanted[slot]
		var instance_id := "npcpop_%s_%s" % [npc_id, slot]
		if mounted.has(slot) and mounted[slot].asset_id == asset:
			next_mounted[slot] = mounted[slot]
			continue
		var result := Wardrobe.make_mount_plan(race, asset, instance_id, slot, dyes, body)
		if not result.ok:
			mount_failures.append("%s:%s:%s" % [npc_id, asset, result.reason])
			continue
		plans.append(result.plan)
		next_mounted[slot] = {"asset_id": asset, "instance_id": instance_id}
	if not plans.is_empty() or not remove_ids.is_empty():
		var prep := assembler.prepare_batch(plans, remove_ids, true)
		var committed: Dictionary = assembler.commit_tx(str(prep.tx_id)) if prep.get("ok", false) else prep
		if not committed.get("ok", false):
			mount_failures.append("%s:%s" % [npc_id, str(committed.get("error", committed.get("reason", "commit_failed")))])
			next_mounted = _mounted_from_assembler(assembler, resident.loadout)
	handle.mounted = next_mounted
	handle.slots = slots.duplicate()
	Wardrobe.sync_body_occlusion(handle.rig.skeleton, assembler.get_body_mask_refcounts(), race)
	return handle


func release(npc_id: String) -> void:
	var handle: Dictionary = _live.get(npc_id, {})
	if handle.is_empty():
		return
	_live.erase(npc_id)
	var assembler: CharacterAssembler = handle.assembler
	assembler.teardown()
	handle.mounted = {}
	handle.slots = []
	handle.npc_id = ""
	handle.resident = {}
	handle.anim_t = 0.0
	handle.anim_accum = 0.0
	if _spare.size() < spare_budget:
		# Parked rigs leave the tree: no render instances, no processing.
		remove_child(handle.root)
		_spare.append(handle)
	else:
		_free_handle(handle)


func step(npc_id: String, dt: float, action: String, wind: Vector3) -> void:
	var handle: Dictionary = _live.get(npc_id, {})
	if handle.is_empty():
		return
	handle.anim_t += dt
	var rig: AvatarRig = handle.rig
	rig.apply_action_pose(action, handle.anim_t)
	var assembler: CharacterAssembler = handle.assembler
	assembler.step(dt, Vector3.ZERO, wind)


func clear() -> void:
	for npc_id: String in _live.keys():
		_free_handle(_live[npc_id])
	_live.clear()
	for handle: Dictionary in _spare:
		_free_handle(handle)
	_spare.clear()


func set_spare_budget(budget: int) -> void:
	spare_budget = maxi(budget, 0)
	while _spare.size() > spare_budget:
		_free_handle(_spare.pop_back())


func _create() -> Dictionary:
	var root := Node3D.new()
	add_child(root)
	var rig := AvatarRig.new()
	rig.name = "NpcPopAvatarRig"
	root.add_child(rig)
	var init := rig.initialize_rig_v2(RIG_PROFILE, {
		"include_facial_bones": true, "include_split_skirt_bones": true, "enable_motion_v2": false,
	})
	if int(init.get("bone_count", 0)) <= 0:
		mount_failures.append("rig_init_failed")
	var assembler := CharacterAssembler.new()
	assembler.name = "NpcPopAssembler"
	root.add_child(assembler)
	assembler.bind_avatar(rig)
	return {
		"root": root, "rig": rig, "assembler": assembler, "body": null, "body_race": "",
		"mounted": {}, "slots": [], "npc_id": "", "resident": {}, "anim_t": 0.0, "anim_accum": 0.0,
	}


func _ensure_body(handle: Dictionary, race: String) -> bool:
	if handle.body_race == race and is_instance_valid(handle.body):
		return true
	var rig: AvatarRig = handle.rig
	if is_instance_valid(handle.body):
		handle.body.free()
	handle.body = null
	handle.body_race = ""
	var body := Wardrobe.make_fitted_body(race, rig.skeleton)
	if body == null:
		Wardrobe.clear_species_features(rig.skeleton)
		return false
	rig.skeleton.add_child(body)
	handle.body = body
	handle.body_race = race
	return Wardrobe.mount_species_features(rig, rig.skeleton, race).get("ok", false)


func _mounted_from_assembler(assembler: CharacterAssembler, loadout: Dictionary) -> Dictionary:
	var out := {}
	var records := assembler.get_mounted_records()
	for slot: String in loadout:
		for key: String in records:
			if str(records[key].get("item_id", "")) == loadout[slot]:
				out[slot] = {"asset_id": loadout[slot], "instance_id": key}
	return out


func _free_handle(handle: Dictionary) -> void:
	var root: Node3D = handle.root
	if not is_instance_valid(root):
		return
	var assembler: CharacterAssembler = handle.assembler
	if is_instance_valid(assembler):
		assembler.teardown()
	if root.get_parent() != null:
		root.get_parent().remove_child(root)
	root.free()
	freed_total += 1
