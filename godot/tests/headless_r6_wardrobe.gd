extends SceneTree

const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const FieldLoadout := preload("res://scripts/seed_field_loadout.gd")
const StudioActor := preload("res://scripts/studio_stage_avatar.gd")
const HUMAN := "c2_rc_race_morningstar_human"
const AASIMAR := "c2_rc_race_dawn_aasimar"
const BERET := "c2_ward_hat_morningstar_plumed_beret"
const HEAD := "headwear_hat"
const DYES := {"primary_dye": "#5724a3", "secondary_dye": "#27d1ae"}
var failures := 0


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, message: String) -> void:
	if not condition:
		failures += 1
		printerr("FAIL: ", message)


func _run() -> void:
	for race: String in ["c2_rc_race_cinder_tiefling", "c2_rc_race_ancient_dragonborn",
		"c2_rc_race_astral_bladekin", "c2_rc_race_sporelight_myconid_kin"]:
		_check(Wardrobe.inspect_fit(race, BERET, HEAD).reason == "species_split_required", race)
	_check(Wardrobe.inspect_fit(HUMAN, BERET, "face_accessory").reason == "wardrobe_host_slot_mismatch", "wrong slot")
	_check(Wardrobe.inspect_fit(HUMAN, BERET, HEAD, null).reason == "unverified_body_profile", "null body")
	_check(Wardrobe.inspect_fit(HUMAN, BERET, HEAD, {"heightPermille": 1050}).reason == "unverified_body_profile", "custom body")
	_check(Wardrobe.inspect_fit(HUMAN, "c7_cloth_cape_crimson_velvet", "cloak_backpiece").reason == "cloth_motion_unverified", "cloth without motion evidence")
	var conflicting := Wardrobe.validate_outfit({"raceId": "c2_rc_race_diplomat_half_elf"}, {
		HEAD: {"asset_id": BERET},
		"face_accessory": {"asset_id": "c6_rc_horn_carved_cuff"},
	})
	_check(conflicting.reason == "wardrobe_layer_intersection", "two individually fitted items may intersect")
	var baked: Dictionary = Wardrobe._baked_item(BERET)
	var path: String = baked.bake
	baked.bake = "res://assets/wardrobe_r6/r6_test_absent.json"
	_check(Wardrobe.inspect_fit(HUMAN, BERET, HEAD).reason == "missing_wardrobe_mesh", "missing bake")
	baked.bake = path

	var draft := AppearanceDraftController.new()
	var rig := AvatarRig.new()
	root.add_child(rig)
	rig.initialize_rig_v2("standard")
	var assembler := CharacterAssembler.new()
	rig.add_child(assembler)
	assembler.bind_avatar(rig)
	var actor := StudioActor.new()
	actor.bind(rig, assembler, true)
	var recipe := draft.build_default_recipe_for_race(HUMAN)
	_check(actor.apply_live(recipe).ok, "editable player before equipping")

	var world := SeedWorldMain.new()
	world._hero_avatar_rig_v2 = rig
	world._hero_assembler_v2 = assembler
	world._hero_appearance_recipe_v2 = recipe
	world._studio_actor = actor
	var inventory: Dictionary = world.get("_inventory")
	var sync := SeedWardrobe1pSync.new()
	root.add_child(sync)
	sync.set_formal_wardrobe_handler(func(request: Dictionary) -> Dictionary: return PlayerWardrobe.handle(world, request))
	var equip := {"kind": "equip", "item_id": BERET, "slot": HEAD}
	_check(not FieldLoadout.transfer(equip, inventory, sync), "refuse unowned piece")
	inventory[BERET] = 1
	_check(FieldLoadout.transfer(equip, inventory, sync), "legacy integer bag stack")
	_check(FieldLoadout.transfer({"kind": "unequip", "item_id": BERET, "slot": HEAD}, inventory, sync), "integer stack returns to bag")
	inventory[BERET] = {"quantity": 1, "instances": [{"instance_id": "first_beret", "dyes": DYES}]}
	var race := {"id": HUMAN, "name_zh": "晨星人"}
	assembler._mounted_records["legacy_record_without_slot"] = {"item_id": "legacy_record"}
	var profile := FieldLoadout.profile(inventory, race, sync, null, {})
	assembler._mounted_records.erase("legacy_record_without_slot")
	_check(profile.items.any(func(item: Dictionary) -> bool: return item.get("action") == equip and item.get("action_enabled", false)),
		"owned fitted piece in inventory")
	_check(FieldLoadout.transfer(equip, inventory, sync), "transfer into authoritative worn slot")
	_check(not inventory.has(BERET) and rig.skeleton.has_node("R6FittedBody"), "single debit and fitted body")
	var record: Dictionary = assembler.get_mounted_records().get("first_beret", {})
	_check(record.get("palette_overrides") == DYES, "instance dye channels")
	var fitted: Dictionary = assembler.get_wearable_fitter().get_v2_mount_record("first_beret")
	var access: Array = fitted.get("mounted_nodes", [])
	if not access.is_empty() and access[0] is BoneAttachment3D:
		var mount: BoneAttachment3D = access[0]
		_check(mount.bone_name == "head", "beret binds to the head")
		_check(_dyes(mount).has_all(DYES.values()), "both dyes reach authored mesh surfaces")
		var before := mount.global_transform
		rig.skeleton.set_bone_pose_rotation(rig.skeleton.find_bone("head"), Quaternion(Vector3.UP, 0.4))
		rig.skeleton.force_update_all_bone_transforms()
		await process_frame
		_check(not mount.global_transform.is_equal_approx(before), "beret follows the head pose")
	else:
		_check(false, "native authored head attachment")

	var revision := assembler.get_revision()
	var missing := Wardrobe.make_mount_plan(HUMAN, BERET, "bad_replacement", HEAD)
	var invalid: Dictionary = missing.get("plan", {})
	invalid["item_id"] = "removed_from_catalog"
	var rejected := assembler.swap_garment_plan(invalid)
	_check(not rejected.ok and assembler.get_revision() == revision and assembler.get_mounted_records().has("first_beret"),
		"failed swap keeps the original mount and revision")
	inventory["c11_wda_hum_newsboy_soft_cap"] = 1
	_check(not FieldLoadout.transfer({"kind": "equip", "item_id": "c11_wda_hum_newsboy_soft_cap", "slot": HEAD}, inventory, sync)
		and inventory["c11_wda_hum_newsboy_soft_cap"] == 1 and assembler.get_revision() == revision, "occupied slot keeps both items")
	profile = FieldLoadout.profile(inventory, race, sync, null, {})
	var take_off: Dictionary = profile.equipment.get(HEAD, {}).get("action", {})
	_check(FieldLoadout.transfer(take_off, inventory, sync), "worn piece returns to bag")
	_check(inventory.get(BERET, {}).get("instances", []).size() == 1 and not rig.skeleton.has_node("R6FittedBody"),
		"returned piece and editable avatar restored")
	inventory[BERET] = JSON.parse_string(JSON.stringify(inventory[BERET]))
	var worn_again := sync.equip_garment(BERET, "head", false)
	_check(worn_again.ok and assembler.get_mounted_records().get("first_beret", {}).get("palette_overrides") == DYES,
		"stable serialized inventory instance and dyes")
	_check(FieldLoadout.transfer(take_off, inventory, sync), "final inventory transfer")
	sync.free()
	world.free()

	var dawn := Wardrobe.make_species_body(AASIMAR, false, rig.skeleton)
	if dawn == null:
		_check(false, "Aasimar body and clasp meshes load")
	else:
		rig.skeleton.add_child(dawn)
		var shoulder_left := dawn.get_node_or_null("Clasp0Mount") as BoneAttachment3D
		var shoulder_right := dawn.get_node_or_null("Clasp1Mount") as BoneAttachment3D
		_check(shoulder_left != null and shoulder_right != null and shoulder_left.bone_name == "shoulder.L"
			and shoulder_right.bone_name == "shoulder.R", "clasps bind to separate shoulders")
		var halo := Wardrobe.mount_species_features(rig, rig.skeleton, AASIMAR)
		_check(halo.ok and halo.applied and halo.node.bone_name == "head" and halo.node.get_child_count() == 1,
			"independent head halo")
		_check(Wardrobe.mount_species_features(rig, rig.skeleton, AASIMAR).get("node") == halo.get("node"), "halo never duplicates")
	rig.free()
	print("R6 wardrobe failures=", failures)
	quit(0 if failures == 0 else 1)


func _dyes(mount: Node) -> Dictionary:
	var found := {}
	for mesh: MeshInstance3D in mount.find_children("*", "MeshInstance3D", true, false):
		for surface: int in mesh.get_surface_override_material_count():
			var material := mesh.get_surface_override_material(surface) as StandardMaterial3D
			if material != null:
				found["#" + material.albedo_color.to_html(false)] = true
	return found
