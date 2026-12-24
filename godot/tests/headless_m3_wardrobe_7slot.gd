extends SceneTree

## Headless Verification Suite for M3-02:
## Multi-Bone, Multi-Layer 7-Slot Runtime Wardrobe & Godot Runtime.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_m3_wardrobe_7slot.gd

const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const StudioActor := preload("res://scripts/studio_stage_avatar.gd")

const HUMAN := "c2_rc_race_morningstar_human"
const ELF := "c2_rc_race_wood_elf"
const DWARF := "c2_rc_race_copperanvil_shield_dwarf"
const TIEFLING := "c2_rc_race_cinder_tiefling"
const DRAGONBORN := "c2_rc_race_ancient_dragonborn"
const AASIMAR := "c2_rc_race_dawn_aasimar"

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s (%s)" % [label, detail]
		_failures.append(msg)
		printerr("FAIL: ", msg)


func _pick_slot_item(race_id: String, slot: String, body: Dictionary, chosen_ids: Array[String], preferred: Array[String] = []) -> String:
	var options := Wardrobe.options_for(race_id, slot, body)
	var valid_by_id := {}
	for opt: Dictionary in options:
		if not bool(opt.get("ok", false)):
			continue
		var oid := str(opt.get("id", ""))
		if chosen_ids.has(oid):
			continue
		var conflict := false
		for prior: String in chosen_ids:
			if not Wardrobe.conflict_reason(prior, oid).is_empty():
				conflict = true
				break
		if not conflict:
			valid_by_id[oid] = opt
	for pref: String in preferred:
		if valid_by_id.has(pref):
			return pref
	var keys := valid_by_id.keys()
	keys.sort()
	# Prefer multi-bone items with coverable occlusion or adapted/layered transforms first
	for k_v: Variant in keys:
		var opt: Dictionary = valid_by_id[k_v]
		if (opt.get("bind_bones", []) as Array).size() >= 2:
			return str(k_v)
	return str(keys[0]) if not keys.is_empty() else ""


func _build_world_actor(race_id: String) -> Dictionary:
	var draft := AppearanceDraftController.new()
	var recipe := draft.build_default_recipe_for_race(race_id)
	var fitted_bp := Wardrobe.fitted_profile(race_id)
	if not fitted_bp.is_empty():
		recipe["bodyProfile"] = fitted_bp.duplicate(true)
		recipe["heightScale"] = 1.0
	var body: Dictionary = recipe["bodyProfile"].duplicate(true)
	body["heightScale"] = recipe.get("heightScale", 1.0)

	var rig := AvatarRig.new()
	root.add_child(rig)
	rig.initialize_rig_v2(str(body.get("archetype", "standard")))
	var assembler := CharacterAssembler.new()
	rig.add_child(assembler)
	assembler.bind_avatar(rig)
	var actor := StudioActor.new()
	actor.bind(rig, assembler, true)
	var live_res: Dictionary = actor.apply_live(recipe)
	_check(bool(live_res.get("ok", false)), "apply_live baseline on " + race_id, str(live_res))

	var world := SeedWorldMain.new()
	world._hero_avatar_rig_v2 = rig
	world._hero_assembler_v2 = assembler
	world._hero_appearance_recipe_v2 = recipe
	world._studio_actor = actor
	return {
		"race_id": race_id,
		"recipe": recipe,
		"body": body,
		"rig": rig,
		"assembler": assembler,
		"actor": actor,
		"world": world,
		"inventory": world.get("_inventory") as Dictionary,
	}


func _teardown_world_actor(ctx: Dictionary) -> void:
	var assembler: CharacterAssembler = ctx["assembler"]
	var rig: AvatarRig = ctx["rig"]
	var world: SeedWorldMain = ctx["world"]
	if is_instance_valid(assembler):
		assembler.teardown()
	if is_instance_valid(world):
		world.free()
	if is_instance_valid(rig):
		if rig.get_parent() != null:
			rig.get_parent().remove_child(rig)
		rig.free()


func _verify_always_visible_intact(rig: AvatarRig, assembler: CharacterAssembler, label: String) -> void:
	for reg: String in Wardrobe.ALWAYS_VISIBLE_REGIONS:
		_check(assembler.get_masked_zone_refcount(reg) == 0, "%s: %s refcount == 0" % [label, reg])
	var fitted := rig.skeleton.get_node_or_null("R6FittedBody") as Node3D
	if fitted != null:
		for mesh: MeshInstance3D in fitted.find_children("*", "MeshInstance3D", true, false):
			var reg := str(mesh.get_meta("body_region", "")).strip_edges().to_upper()
			if reg in Wardrobe.ALWAYS_VISIBLE_REGIONS or bool(mesh.get_meta("protected_body_region", false)):
				_check(mesh.visible, "%s: protected mesh %s stays visible" % [label, mesh.name])


func _verify_multi_slot_race(race_id: String, target_slots: Array[String], min_slots: int, preferred_by_slot: Dictionary = {}) -> Dictionary:
	var ctx := _build_world_actor(race_id)
	var body: Dictionary = ctx["body"]
	var rig: AvatarRig = ctx["rig"]
	var assembler: CharacterAssembler = ctx["assembler"]
	var world: SeedWorldMain = ctx["world"]
	var inventory: Dictionary = ctx["inventory"]

	var picks := {}
	var chosen_ids: Array[String] = []
	for slot: String in target_slots:
		var prefs: Array[String] = []
		if preferred_by_slot.has(slot):
			for p: Variant in preferred_by_slot[slot]:
				prefs.append(str(p))
		var aid := _pick_slot_item(race_id, slot, body, chosen_ids, prefs)
		if not aid.is_empty():
			picks[slot] = {"asset_id": aid}
			chosen_ids.append(aid)
			inventory[aid] = 1

	_check(picks.size() >= min_slots, "%s: found >=%d simultaneous slots" % [race_id, min_slots], "got=%d slots=%s" % [picks.size(), str(picks.keys())])

	var res := PlayerWardrobe.handle(world, {"op": "equip_set", "slots": picks})
	_check(bool(res.get("ok", false)), "%s: atomic %d-slot equip_set succeeded" % [race_id, picks.size()], str(res))
	_check(assembler.get_mounted_records().size() == picks.size(), "%s: all %d slots mounted" % [race_id, picks.size()], "mounted=%d" % assembler.get_mounted_records().size())
	_check(rig.skeleton.has_node("R6FittedBody"), "%s: R6FittedBody active" % race_id)

	var total_bone_attachments := 0
	var distinct_bones := {}
	var transformed_parts := 0
	var non_identity_parts := 0
	var layer_clearances := {}
	var fitter := assembler.get_wearable_fitter()

	for inst_id: String in assembler.get_mounted_records():
		var mrec: Dictionary = fitter.get_v2_mount_record(inst_id)
		var nodes: Array = mrec.get("mounted_nodes", [])
		for n: Variant in nodes:
			if n is BoneAttachment3D:
				var ba := n as BoneAttachment3D
				total_bone_attachments += 1
				distinct_bones[ba.bone_name] = true
				for child: Node in ba.get_children():
					if bool(child.get_meta("m3_bone_transform_applied", false)):
						transformed_parts += 1
						if not bool(child.get_meta("m3_is_identity", true)):
							non_identity_parts += 1
						var clr: float = float(child.get_meta("m3_layer_clearance_m", 0.0))
						layer_clearances[int(mrec.get("layer", 0))] = clr

	_check(total_bone_attachments > picks.size(), "%s: multi-bone garments produced >%d BoneAttachment3D mounts" % [race_id, picks.size()], "attachments=%d bones=%s" % [total_bone_attachments, str(distinct_bones.keys())])
	_check(distinct_bones.size() >= 4, "%s: mounts span >=4 distinct skeleton bones" % race_id, "bones=%s" % str(distinct_bones.keys()))
	_check(transformed_parts >= 1, "%s: per-bone local transforms applied" % race_id, "transformed=%d non_identity=%d" % [transformed_parts, non_identity_parts])
	if layer_clearances.has(2) and layer_clearances.has(3):
		_check(float(layer_clearances[3]) > float(layer_clearances[2]), "%s: concentric layer clearance L3 > L2" % race_id, "L2=%.4f L3=%.4f" % [float(layer_clearances[2]), float(layer_clearances[3])])

	_verify_always_visible_intact(rig, assembler, race_id)

	# Pose test: verify mounted non-head bone attachments follow skeleton pose
	var moved_bones := 0
	for bone_name: String in ["chest", "pelvis", "thigh.L", "foot.L"]:
		var bidx := rig.skeleton.find_bone(bone_name)
		if bidx < 0:
			continue
		var target_ba: BoneAttachment3D = null
		for inst_id: String in assembler.get_mounted_records():
			for n: Variant in fitter.get_v2_mount_record(inst_id).get("mounted_nodes", []):
				if n is BoneAttachment3D and (n as BoneAttachment3D).bone_name == bone_name:
					target_ba = n as BoneAttachment3D
					break
			if target_ba != null:
				break
		if target_ba != null:
			var before_xf := target_ba.global_transform
			rig.skeleton.set_bone_pose_rotation(bidx, Quaternion(Vector3.RIGHT, 0.35))
			rig.skeleton.force_update_all_bone_transforms()
			await process_frame
			if not target_ba.global_transform.is_equal_approx(before_xf):
				moved_bones += 1
			rig.skeleton.set_bone_pose_rotation(bidx, Quaternion.IDENTITY)
			rig.skeleton.force_update_all_bone_transforms()
	_check(moved_bones >= 2, "%s: multi-bone garment attachments follow live skeleton animation" % race_id, "moved=%d" % moved_bones)

	var summary := {
		"race_id": race_id,
		"slots": picks.size(),
		"attachments": total_bone_attachments,
		"bones": distinct_bones.keys(),
		"refcounts": assembler.get_body_mask_refcounts(),
		"non_identity_parts": non_identity_parts,
	}

	# Check species-specific invariants BEFORE teardown
	if race_id == AASIMAR:
		var halo := rig.skeleton.get_node_or_null(Wardrobe.HALO_NODE) as BoneAttachment3D
		_check(halo != null and halo.visible and halo.bone_name == "head", "aasimar: detached halo stays intact under 7-slot outfit")
	if race_id in [TIEFLING, DRAGONBORN]:
		_check(assembler.get_masked_zone_refcount("PELVIS") == 0, "%s: SpeciesFeatureGuard PELVIS (tail) never occluded" % race_id)
		var fitted_body := rig.skeleton.get_node_or_null("R6FittedBody") as Node3D
		if fitted_body != null:
			for m: MeshInstance3D in fitted_body.find_children("*", "MeshInstance3D", true, false):
				if m.get_parent() is BoneAttachment3D and (m.get_parent() as BoneAttachment3D).bone_name == "pelvis":
					_check(m.visible, "%s: pelvis body mesh stays visible for tail guard" % race_id)
	if race_id == DWARF:
		# Verify non-uniform per-bone scale on boots (foot.L vs shin.L)
		var scales_by_bone := {}
		for inst_id: String in assembler.get_mounted_records():
			for n: Variant in fitter.get_v2_mount_record(inst_id).get("mounted_nodes", []):
				if n is BoneAttachment3D:
					var ba := n as BoneAttachment3D
					for ch: Node in ba.get_children():
						if bool(ch.get_meta("m3_bone_transform_applied", false)):
							scales_by_bone[ba.bone_name] = ch.get_meta("m3_bone_scale", Vector3.ONE)
		if scales_by_bone.has("foot.L") and scales_by_bone.has("shin.L"):
			var fs: Vector3 = scales_by_bone["foot.L"]
			var ss: Vector3 = scales_by_bone["shin.L"]
			_check(not is_equal_approx(fs.y, ss.y) or not is_equal_approx(fs.x, fs.y),
				"dwarf: non-uniform per-bone transforms applied (foot.L=%s vs shin.L=%s)" % [str(fs), str(ss)])

	# Rollback test: attempt invalid equip while full multi-slot outfit is worn
	var rev_before := assembler.get_revision()
	var refs_before := assembler.get_body_mask_refcounts()
	var bad_plan := {
		"item_instance_id": "invalid_rollback_probe",
		"item_id": "c7_cloth_cape_crimson_velvet",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"r6_wardrobe": {"race_id": race_id, "body_profile": body},
	}
	var bad_res := assembler.equip_garment_plan(bad_plan, false)
	_check(not bool(bad_res.get("ok", true)) and assembler.get_revision() == rev_before
		and assembler.get_body_mask_refcounts() == refs_before,
		"%s: invalid equip rolls back cleanly preserving revision & occlusion" % race_id)

	# Unequip all and verify body occlusion & inventory restore cleanly
	var un_res := PlayerWardrobe.handle(world, {"op": "unequip_all"})
	_check(bool(un_res.get("ok", false)) and assembler.get_mounted_records().is_empty(),
		"%s: unequip_all clears all slots" % race_id, str(un_res))
	_check(assembler.get_body_mask_refcounts().is_empty(),
		"%s: body occlusion refcounts restored to 0" % race_id, str(assembler.get_body_mask_refcounts()))
	if race_id != AASIMAR:
		_check(not rig.skeleton.has_node("R6FittedBody"), "%s: editable avatar restored after unequip_all" % race_id)
	for aid: String in chosen_ids:
		_check(inventory.has(aid), "%s: item %s returned to inventory" % [race_id, aid])

	_teardown_world_actor(ctx)
	return summary


func _run() -> void:
	# Warm caches and establish baseline orphan count BEFORE creating test scenes
	var rt_summary := Wardrobe.get_runtime_summary()
	print("M3-02 runtime summary: ", rt_summary)
	_check(int(rt_summary.get("admitted_items", 0)) >= 150, "admitted_items lifted from 32 to >=150", str(rt_summary))
	_check(int(rt_summary.get("admitted_pairs", 0)) >= 1400, "admitted_pairs lifted from 77 to >=1400", str(rt_summary))
	var admitted_slots: Dictionary = rt_summary.get("admitted_slots", {})
	for slot: String in Wardrobe.STUDIO_SLOTS:
		_check(int(admitted_slots.get(slot, 0)) > 0, "runtime admits slot " + slot, str(admitted_slots))

	# Cloth capes stay honestly marked until M3-03
	_check(Wardrobe.inspect_fit(HUMAN, "c7_cloth_cape_crimson_velvet", "cloak_backpiece").reason == "cloth_motion_unverified",
		"cloth cape stays honestly gated for M3-03")
	# Species organ rejections stay honest
	_check(Wardrobe.inspect_fit(DRAGONBORN, "c11_wdb_clifferry_highwind_visorwrap", "face_accessory").ok == false,
		"dragonborn snout rejects closed face mask")
	_check(Wardrobe.inspect_fit(TIEFLING, "c2_ward_hat_morningstar_plumed_beret", "headwear_hat").reason == "species_split_required",
		"tiefling horns reject unsplit closed hat")

	# Warm one cycle of global caches, then clear caches before measuring orphans
	Wardrobe.clear_caches()
	await process_frame
	var base_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	var all_7_slots: Array[String] = [
		"headwear_hat", "face_accessory", "upper_outfit", "lower_outfit",
		"footwear_shoes", "waist_ornament", "cloak_backpiece"
	]
	var body_6_slots: Array[String] = [
		"face_accessory", "upper_outfit", "lower_outfit",
		"footwear_shoes", "waist_ornament", "cloak_backpiece"
	]
	var dragon_5_slots: Array[String] = [
		"face_accessory", "upper_outfit", "lower_outfit",
		"footwear_shoes", "cloak_backpiece"
	]

	var catfolk_prefs := {
		"headwear_hat": ["c11_wda_hum_newsboy_soft_cap", "c2_ward_hat_astral_starlight_circlet", "c2_ward_hat_morningstar_plumed_beret"],
		"face_accessory": ["c6_rc_ear_cyan_crystal_stud", "c6_rc_face_angled_eyepatch", "c4_cw_garment_flip_loupe_artificer_monocle"],
		"footwear_shoes": ["c11_wdb_catfolk_softsole_nightboots"],
		"waist_ornament": ["c11_wdb_catfolk_bellcord_agilitysash"],
		"lower_outfit": ["c11_wdb_catfolk_sandgauze_bloomers"],
		"cloak_backpiece": ["c11_wda_hum_winter_thick_scarf", "c7_cloth_sash_knight_shoulder_baldric"],
	}

	var human_rep := await _verify_multi_slot_race(HUMAN, all_7_slots, 7, catfolk_prefs)
	var elf_rep := await _verify_multi_slot_race(ELF, all_7_slots, 7, catfolk_prefs)
	var aasimar_rep := await _verify_multi_slot_race(AASIMAR, all_7_slots, 7, catfolk_prefs)
	var dwarf_rep := await _verify_multi_slot_race(DWARF, ["headwear_hat", "face_accessory", "upper_outfit", "lower_outfit", "footwear_shoes", "waist_ornament"], 6, catfolk_prefs)
	var tiefling_rep := await _verify_multi_slot_race(TIEFLING, body_6_slots, 6, catfolk_prefs)
	var dragon_rep := await _verify_multi_slot_race(DRAGONBORN, dragon_5_slots, 5, catfolk_prefs)

	# Verify coverable-body occlusion actually fired on enclosed garments on Human/Elf
	_check(not (human_rep["refcounts"] as Dictionary).is_empty(),
		"human: enclosed multi-bone garments mask coverable body regions", str(human_rep["refcounts"]))
	_check(not (elf_rep["refcounts"] as Dictionary).is_empty(),
		"wood_elf: enclosed multi-bone garments mask coverable body regions", str(elf_rep["refcounts"]))

	Wardrobe.clear_caches()
	await process_frame
	await process_frame
	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta := end_orphans - base_orphans
	_check(orphan_delta == 0, "strict zero orphan leak audit", "base=%d end=%d delta=%d" % [base_orphans, end_orphans, orphan_delta])

	print("M3-02 7-slot verification: passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, orphan_delta])
	print("  human=", human_rep.slots, "slots/", human_rep.attachments, "bones",
		" elf=", elf_rep.slots, "slots/", elf_rep.attachments, "bones",
		" aasimar=", aasimar_rep.slots, "slots/", aasimar_rep.attachments, "bones",
		" dwarf=", dwarf_rep.slots, "slots/", dwarf_rep.attachments, "bones",
		" tiefling=", tiefling_rep.slots, "slots/", tiefling_rep.attachments, "bones",
		" dragonborn=", dragon_rep.slots, "slots/", dragon_rep.attachments, "bones")
	quit(0 if _failed == 0 else 1)
