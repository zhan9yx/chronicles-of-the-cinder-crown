extends Node3D

## Pooled resident rigs for VIS_HERO_7SLOT and VIS_REDUCED_OUTFIT. A rig is an
## AvatarRig + CharacterAssembler + the race's fitted body, dressed from the
## registry loadout through SeedWardrobeRuntime mount plans. Released rigs are
## undressed and parked (detached, zero render instances) for reuse; anything
## beyond the spare budget is freed. Every node is owned by this pool.
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const Facial = preload("res://scripts/facial_channels.gd")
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
	handle.root.rotation = Vector3.ZERO
	handle.root.show()
	var rig: AvatarRig = handle.rig
	rig.rotation = Vector3.ZERO
	if rig.has_method("reset_blend_state"):
		rig.reset_blend_state()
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
	var rig: AvatarRig = handle.rig
	if is_instance_valid(rig) and is_instance_valid(rig.skeleton):
		Wardrobe.sync_body_occlusion(rig.skeleton, {}, str(handle.get("body_race", "")))
	handle.mounted = {}
	handle.slots = []
	handle.npc_id = ""
	handle.resident = {}
	handle.anim_t = 0.0
	handle.anim_accum = 0.0
	handle.expr_clock = 0.0
	handle.active_action = "idle"
	handle.active_upper_action = ""
	handle.active_expression = "neutral"
	if is_instance_valid(rig) and rig.has_method("reset_blend_state"):
		rig.reset_blend_state()
	if _spare.size() < spare_budget:
		# Parked rigs leave the tree: no render instances, no processing.
		remove_child(handle.root)
		_spare.append(handle)
	else:
		_free_handle(handle)


func step(
	npc_id: String,
	dt: float,
	action: String,
	wind: Vector3,
	upper_action: String = "",
	upper_weight: float = 0.0,
	expression: String = "",
	blend_s: float = -1.0
) -> void:
	var handle: Dictionary = _live.get(npc_id, {})
	if handle.is_empty():
		return
	var safe_dt: float = maxf(0.0, dt)
	handle.anim_t += safe_dt
	handle.expr_clock += safe_dt
	var rig: AvatarRig = handle.rig
	var hr_node: Node3D = handle.get("root", null) as Node3D
	if hr_node != null and is_instance_valid(hr_node):
		hr_node.rotation = Vector3(0.0, hr_node.rotation.y, 0.0)
	rig.rotation = Vector3.ZERO
	var pose_ctx: Dictionary = {}
	if not upper_action.is_empty() and upper_weight > 0.001:
		pose_ctx["upper_action"] = upper_action
		pose_ctx["upper_weight"] = clampf(upper_weight, 0.0, 1.0)
	if blend_s >= 0.0:
		pose_ctx["blend_s"] = blend_s
	rig.blend_action_pose(action, handle.anim_t, safe_dt, pose_ctx)

	var expr_source: String = upper_action if (not upper_action.is_empty() and upper_weight >= 0.45) else action
	var expr_meta: Dictionary = Facial.resolve_expression_for_humanoid_action(expr_source)
	var expr_name: String = expression.strip_edges().to_lower()
	if expr_name.is_empty() or not Facial.EXPRESSIONS_17.has(expr_name):
		expr_name = str(expr_meta.get("expression", "neutral"))
	var facial_obj: Facial = handle.get("facial", null) as Facial
	if facial_obj == null:
		facial_obj = Facial.new()
		handle.facial = facial_obj
	var sampled: Dictionary = facial_obj.sample(
		expr_name,
		float(handle.expr_clock),
		str(expr_meta.get("eye_state", "normal")),
		expr_source,
		3.0
	)
	if rig.skeleton != null:
		var f_rots: Dictionary = Facial.compute_facial_bone_rotations(sampled, expr_meta, float(handle.expr_clock))
		for bn_v: Variant in f_rots.keys():
			var bn: String = str(bn_v)
			var bidx: int = rig.skeleton.find_bone(bn)
			if bidx >= 0:
				rig.skeleton.set_bone_pose_rotation(bidx, Quaternion.from_euler(f_rots[bn] as Vector3))
	handle.active_action = action
	handle.active_upper_action = upper_action
	handle.active_expression = expr_name

	var assembler: CharacterAssembler = handle.assembler
	assembler.step(safe_dt, Vector3.ZERO, wind)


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
		"facial": Facial.new(), "expr_clock": 0.0, "active_action": "idle", "active_upper_action": "", "active_expression": "neutral",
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
