extends SceneTree
## godot --headless --path godot --script res://tests/headless_r6_integration.gd

const DESKTOP_SCENE := preload("res://scenes/desktop_main.tscn")
const StudioSites := preload("res://scripts/seed_studio_sites.gd")
const StudioFlow := preload("res://scripts/seed_studio_flow.gd")
const RACE_ID := "c2_rc_race_steppe_nomad_human"
const TRIAL_ASSET := "c11_wdb_drow_gloamcrystal_shadehat"
const WORLD_SEED := 20261221

var _check_count: int = 0
var _failures: Array[String] = []
var _save_path: String
var _slots_path: String


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		push_error("Run with godot --headless")
		quit(1)
		return
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var baseline_children: int = root.get_child_count()
	_save_path = "res://.godot/r6-integration-%d.json" % OS.get_process_id()
	_slots_path = "res://.godot/r6-integration-slots-%d" % OS.get_process_id()

	var desktop: DesktopMain = DESKTOP_SCENE.instantiate()
	root.add_child(desktop)
	var boot: Dictionary = desktop.boot_interactive({"quality": "Low", "save_dir": _slots_path})
	_expect(boot.get("ok", false), "Desktop boots to the real launch menu")
	var embarked: bool = await _embark(desktop)
	if embarked:
		var world: SeedWorldMain = desktop.get_mounted_seed_world() as SeedWorldMain
		_expect(world != null, "Desktop's Embark mounts SeedWorldMain")
		if world != null:
			_exercise_world(world)

	desktop.shutdown_clean()
	desktop.free()
	await process_frame
	await process_frame
	_expect(root.get_child_count() == baseline_children, "Teardown restores the root child count")
	var orphan_delta: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT)) - baseline_orphans
	_expect(orphan_delta == 0, "Teardown leaves zero new orphan nodes, observed %d" % orphan_delta)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(_save_path))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(_slots_path))
	for failure: String in _failures:
		printerr("FAIL: " + failure)
	print("R6 integration checks=", _check_count, " failures=", _failures.size())
	quit(0 if _failures.is_empty() else 1)


func _embark(desktop: DesktopMain) -> bool:
	var menu: LaunchMenu = desktop.get_mounted_launch_menu() as LaunchMenu
	_expect(menu != null, "Desktop launches its regular title scene")
	if menu == null:
		return false
	menu.quicksave_path = _save_path
	menu.set_world_seed(WORLD_SEED)
	menu.new_game_btn.pressed.emit()
	var studio: CharacterCustomizer = menu.get_new_game_studio()
	_expect(studio != null and studio.visible, "New Game opens Studio")
	if studio == null or not studio.visible:
		return false
	_expect(desktop.get_mounted_seed_world() == null, "No world mounts before Embark")
	_expect(studio.select_race(RACE_ID).get("ok", false), "Studio accepts a race outside the old six title presets")
	_expect(studio.set_height_scale(1.037).get("ok", false), "Studio accepts a custom height")
	_expect(studio.set_body_morphs(1050, 960, 1030, 1060).get("ok", false), "Studio accepts four separate body morphs")
	_expect(studio.select_face_preset("steppe_face_02").get("ok", false), "Studio accepts a custom face")
	_expect(studio.select_origin("harbor").get("ok", false), "Studio accepts the Harbor origin")
	_expect(studio.select_voice("deep").get("ok", false), "Studio accepts the Deep voice")
	# This independent trial fixture proves the entitlement boundary even when
	# the selected non-default body does not have a verified fitted outfit.
	var draft: AppearanceDraftController = studio.get_draft_controller()
	draft.draft_recipe["wardrobe"] = {"headwear_hat": {"asset_id": TRIAL_ASSET, "primary_dye": "#334455"}}
	var embarked: Dictionary = studio.confirm_changes("r6_integration_embark")
	_expect(embarked.get("ok", false) and not embarked.get("recipe", {}).has("wardrobe"), "Embark commits appearance and discards the trial outfit")
	await process_frame
	await process_frame
	return embarked.get("ok", false)


func _exercise_world(world: SeedWorldMain) -> void:
	var created: Dictionary = world.get_player_appearance_recipe_v2()
	var body: Dictionary = created.get("bodyProfile", {})
	_expect(created.get("raceId") == RACE_ID and world.get_active_race_info().get("entry_id") == RACE_ID, "The real avatar keeps the nonlegacy Studio race")
	_expect(created.get("originId") == "harbor" and created.get("voiceId") == "deep", "The world receives real origin and voice selections")
	_expect(created.get("facePresetId") == "steppe_face_02", "The world receives the selected face")
	_expect(
		body.get("heightPermille") == 1037 and body.get("shoulderPermille") == 1050 and body.get("waistPermille") == 960
			and body.get("hipPermille") == 1030 and body.get("musclePermille") == 1060,
		"The live appearance recipe keeps all sliders"
	)
	_expect(not world.switch_playable_race("race_morningstar_human").get("ok", false), "The world blocks the old unrestricted race switch")
	var initial_inventory: Dictionary = _inventory(world)
	_expect(not initial_inventory.has(TRIAL_ASSET), "The trial item never enters the live inventory")
	var expected_preset: Dictionary = SeedWardrobe1pSync.OUTFIT_PRESETS[StudioSites.STARTER_PRESETS["harbor"]]
	for item_id: String in expected_preset.values():
		if item_id not in ["cloak_none", "glove_none"]:
			_expect(int(initial_inventory.get(item_id, 0)) == 1, "The Harbor outfit grants one " + item_id)
	for item: Dictionary in StudioFlow.starter_gear_for(created):
		_expect(int(initial_inventory.get(item.id, 0)) == 1, "The verified starter item is owned once")

	var camp: Vector3 = world._get_district_pos("wilds_camp", Vector3.INF)
	_expect(camp.is_finite(), "The real world has an authored camp location")
	if not camp.is_finite():
		return
	world.player.global_position = camp + Vector3.UP * 8.0
	_expect(world._handle_key_shortcut(KEY_F4), "F4 reaches the production mirror shortcut")
	_expect(not world.hud.is_character_customizer_open(), "F4 away from a mirror site refuses to open Studio")
	world.player.global_position = camp
	if not _open_camp_mirror(world):
		return
	var studio: CharacterCustomizer = world.hud.get_character_customizer()
	_expect(not studio.select_race("c2_rc_race_morningstar_human").get("ok", false), "Camp mirror locks race")
	_expect(not studio.select_body_build("stout").get("ok", false), "Camp mirror locks body build")
	_expect(not studio.set_height_scale(1.0).get("ok", false), "Camp mirror locks height")
	_expect(studio.select_hairstyle("topknot_bun_05").get("ok", false), "Camp mirror lets the player draft a cosmetic hairstyle")
	studio.cancel_changes()
	_expect(_same_json(world.get_player_appearance_recipe_v2(), created), "Cancel preserves the exact live appearance")
	_expect(_inventory(world) == initial_inventory, "Cancel preserves all inventory")

	if not _open_camp_mirror(world):
		return
	studio.select_hairstyle("topknot_bun_05")
	studio.select_preview_outfit("steppe_falconer_b")
	var committed: Dictionary = studio.confirm_changes("r6_integration_mirror")
	var saved_recipe: Dictionary = world.get_player_appearance_recipe_v2()
	_expect(committed.get("ok", false) and saved_recipe.get("hairstyleId") == "topknot_bun_05", "Confirm applies a cosmetic edit to the live hero")
	for field: String in ["raceId", "bodyProfile", "heightScale", "originId", "voiceId"]:
		_expect(saved_recipe.get(field) == created.get(field), "Confirm preserves " + field)
	_expect(_inventory(world) == initial_inventory, "Mirror confirmation cannot grant preview items")
	_exercise_quicksave(world, saved_recipe, initial_inventory)


func _open_camp_mirror(world: SeedWorldMain) -> bool:
	var opened: bool = world._handle_key_shortcut(KEY_F4) and world.hud.is_character_customizer_open()
	_expect(opened, "F4 at the authored camp opens the actual in-world mirror")
	return opened


func _exercise_quicksave(world: SeedWorldMain, saved_recipe: Dictionary, inventory: Dictionary) -> void:
	var ecology: SeedNpcEcologyRuntime = world.get("_npc_ecology") as SeedNpcEcologyRuntime
	_expect(is_instance_valid(ecology), "Live world exposes NPC outfit authority")
	if not is_instance_valid(ecology):
		return
	var saved_outfits: Dictionary = ecology.export_npc_outfits()
	var assignments: Dictionary = saved_outfits.get("assignments", {})
	_expect(not assignments.is_empty(), "Live NPC population has persisted outfit assignments")
	if assignments.is_empty():
		return
	var native: Node = world.get("_save_node") as Node
	_expect(is_instance_valid(native) and native.has_method("write_quicksave_json"), "Live world has the rebuilt native save node")
	_expect(world._handle_key_shortcut(KEY_F5), "F5 reaches the production quicksave route")
	var file: Variant = JSON.parse_string(FileAccess.get_file_as_string(_save_path))
	_expect(file is Dictionary, "F5 writes the isolated quicksave file")
	if not (file is Dictionary):
		return
	var state: Dictionary = file.get("character_v2_state", {})
	_expect(_same_json(file.get("inventory"), inventory), "On-disk F5 preserves the exact starter inventory")
	var snapshot: Dictionary = state.get("character_snapshot", {})
	_expect(_same_json(state.get("hero_appearance_recipe"), saved_recipe), "On-disk F5 appearance matches the complete live recipe")
	_expect(_same_json(snapshot.get("npc_outfits"), saved_outfits), "On-disk F5 stores the NPC assignments")

	if not _open_camp_mirror(world):
		return
	var studio: CharacterCustomizer = world.hud.get_character_customizer()
	studio.select_hairstyle("short_crop_01")
	var mutated: Dictionary = studio.confirm_changes("r6_integration_mutation")
	_expect(mutated.get("ok", false) and world.get_player_appearance_recipe_v2().get("hairstyleId") == "short_crop_01", "A later appearance edit distinguishes F9 from an unchanged world")

	var changed_outfits: Dictionary = saved_outfits.duplicate(true)
	var npc_id: String = str(assignments.keys()[0])
	var assignment: Dictionary = changed_outfits["assignments"][npc_id]
	assignment["dye_palette_id"] = "freeport_harbor_navy" if assignment.get("dye_palette_id") == "freeport_merchant_burgundy" else "freeport_merchant_burgundy"
	_expect(ecology.restore_npc_outfits(changed_outfits), "NPC outfit authority accepts a different saved dye")
	_expect(not _same_json(ecology.export_npc_outfits(), saved_outfits), "NPC appearance actually differs before F9")

	_expect(world._handle_key_shortcut(KEY_F9), "F9 reaches the production quickload route")
	_expect(_same_json(world.get_player_appearance_recipe_v2(), saved_recipe), "F9 restores exact appearance, race, slider state and revision")
	_expect(_same_json(ecology.export_npc_outfits(), saved_outfits), "F9 restores exact NPC outfit assignments")
	var restored := _inventory(world)
	_expect(restored == inventory, "F9 restores the selected starter inventory without preview grants: expected %s got %s" % [inventory, restored])
	var report: Dictionary = world.get_npc_character_v2_summary()
	_expect(report.get("duplicate_npc_count", -1) == 0, "F9 preserves one live actor per NPC")


func _inventory(world: SeedWorldMain) -> Dictionary:
	var data: Dictionary = world.get("_inventory")
	return data.duplicate(true)


func _same_json(first: Variant, second: Variant) -> bool:
	return CharacterSaveAdapter.compute_canonical_digest(first) == CharacterSaveAdapter.compute_canonical_digest(second)


func _expect(condition: bool, description: String) -> void:
	_check_count += 1
	if not condition:
		_failures.append(description)
