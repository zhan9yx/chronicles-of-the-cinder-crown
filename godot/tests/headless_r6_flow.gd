extends SceneTree
## godot --headless --path godot --script res://tests/headless_r6_flow.gd

const MenuScene: PackedScene = preload("res://scenes/launch_menu.tscn")
const StudioFlow = preload("res://scripts/seed_studio_flow.gd")
const Wardrobe = preload("res://scripts/seed_wardrobe_runtime.gd")
const HUMAN := "c2_rc_race_morningstar_human"
const WORLD_SEED := 674821
const TRIAL_HAT := "c11_wdb_drow_gloamcrystal_shadehat"

var _failures: Array[String] = []
var _new_worlds: Array[Dictionary] = []
var _live_recipe: Dictionary = {}
var _mirror_commits: int = 0


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	if DisplayServer.get_name() != "headless":
		push_error("Run with godot --headless")
		quit(1)
		return
	var recipe: Dictionary = await _exercise_title()
	if not recipe.is_empty():
		await _exercise_mirrors(recipe)
		_exercise_save(recipe)
	for failure: String in _failures:
		printerr("FAIL: " + failure)
	if _failures.is_empty():
		print("PASS R6 title embark, mirror restrictions, stable appearance save and NPC assignments")
	quit(0 if _failures.is_empty() else 1)


func _exercise_title() -> Dictionary:
	var menu: LaunchMenu = MenuScene.instantiate()
	menu.quicksave_path = "res://.godot/r6-title-no-save-%d.json" % OS.get_process_id()
	root.add_child(menu)
	menu.new_world_requested.connect(func(options: Dictionary) -> void: _new_worlds.append(options))
	menu.set_world_seed(WORLD_SEED)
	menu.new_game_btn.pressed.emit()
	var studio: CharacterCustomizer = menu.get_new_game_studio()
	_expect(studio != null and studio.visible, "New Game opens Studio")
	if studio == null or not studio.visible:
		menu.free()
		return {}
	_expect(_new_worlds.is_empty() and menu.session_frame.mode == "Title", "Opening Studio leaves the title session unchanged")
	var baked_wardrobe: bool = FileAccess.file_exists(Wardrobe.BAKE_PATH)
	if baked_wardrobe:
		_expect(studio.select_wardrobe_piece("headwear_hat", TRIAL_HAT).get("ok", false), "A verified catalog piece can be tried on")
		_expect(studio.set_wardrobe_dye("headwear_hat", "primary_dye", "#334455").get("ok", false), "The catalog preview supports its authored dye channel")
	studio.cancel_changes()
	await process_frame
	_expect(not studio.visible and _new_worlds.is_empty() and menu.session_frame.mode == "Title", "Cancel returns to title without embarking")

	menu.new_game_btn.pressed.emit()
	var draft: AppearanceDraftController = studio.get_draft_controller()
	_expect(draft.get_draft_recipe()["raceId"] == HUMAN, "Title's selected race is the initial Studio race")
	_expect(studio.set_height_scale(1.037).get("ok", false), "Height slider accepts a non-default value")
	_expect(studio.set_body_morphs(1082, 954, 1036, 1110).get("ok", false), "Four body morph sliders accept independent values")
	_expect(studio.select_face_preset("nordic_square_04").get("ok", false), "Creation accepts a new face")
	_expect(studio.select_eye_iris_color("iris_harbor_blue").get("ok", false), "Creation accepts an iris palette")
	_expect(studio.select_origin("pilgrim").get("ok", false), "Creation accepts an origin")
	_expect(studio.select_voice("deep").get("ok", false), "Creation accepts a voice")
	_expect(studio.select_preview_outfit("steppe_falconer_b").get("ok", false), "Studio has an isolated outfit trial")
	# This fixture exercises the commit boundary even before the fitted asset bake is installed.
	draft.draft_recipe["wardrobe"] = {"cloak_backpiece": {
		"asset_id": "c2_ward_cloak_greyharbor_storm_oilskin_cape", "primary_dye": "#334455",
	}}
	var receipt: Dictionary = studio.confirm_changes("r6_title_embark")
	await process_frame
	_expect(receipt.get("ok", false) and _new_worlds.size() == 1, "Embark hands DesktopMain a single creation receipt")
	var recipe: Dictionary = {}
	if _new_worlds.size() == 1:
		var launched: Dictionary = _new_worlds[0]
		recipe = launched["appearance_recipe"]
		_expect(launched.get("studio_embark", false) and launched["world_seed"] == WORLD_SEED, "Embark keeps new game and world seed options")
		_expect(recipe.get("originId") == "pilgrim" and recipe.get("voiceId") == "deep", "Embark keeps origin and voice")
		var body: Dictionary = recipe["bodyProfile"]
		_expect(
			body["heightPermille"] == 1037 and body["shoulderPermille"] == 1082 and body["waistPermille"] == 954
				and body["hipPermille"] == 1036 and body["musclePermille"] == 1110,
			"Embark keeps all five body slider values"
		)
		_expect(not recipe.has("wardrobe") and receipt.get("granted_unowned_items") == 0, "Embark excludes unowned preview garments")
		_expect(menu.session_frame.mode == "NewGame", "SessionFrame only commits the new world at Embark")
		var starter: Array[Dictionary] = StudioFlow.starter_gear_for(recipe)
		if baked_wardrobe:
			_expect(not starter.is_empty(), "The Pilgrim origin provides a verified Morningstar starter item")
		for item: Dictionary in starter:
			var cultures: Array = item.get("cultures", [])
			_expect(cultures.has("morningstar") or cultures.has("kingdom_morningstar"), "Every starter item matches the origin culture")
			_expect(item["id"] != TRIAL_HAT, "A foreign trial item never becomes starter gear")
	menu.free()
	return recipe


func _exercise_mirrors(recipe: Dictionary) -> void:
	var flow := StudioFlow.new()
	var hud := SeedHud.new()
	root.add_child(hud)
	hud.set_character_race_locked(true)
	hud.character_customizer_closed.connect(func(_committed: bool) -> void: flow.cancel_mirror())
	_expect(not hud.open_character_customizer(null, "player_hero", null, recipe).get("ok", false), "A live studio character cannot reopen unrestricted creation")
	_live_recipe = recipe.duplicate(true)
	_expect(not flow.begin_mirror("street", _live_recipe, _apply_mirror).get("ok", false), "Magic mirror refuses a street location")
	for site: String in StudioFlow.MIRROR_SITES:
		var before: Dictionary = _live_recipe.duplicate(true)
		_expect(flow.begin_mirror(site, _live_recipe, _apply_mirror).get("ok", false), "%s can start a mirror session" % site)
		var opened: Dictionary = hud.open_character_customizer(null, "player_hero", null, _live_recipe, "mirror", flow.commit_mirror)
		_expect(opened.get("ok", false) and hud.is_character_customizer_open(), "%s opens the real mirror modal" % site)
		var studio: CharacterCustomizer = hud.get_character_customizer()
		if studio == null or not studio.visible:
			flow.cancel_mirror()
			continue
		_expect(not studio.select_race("c2_rc_race_steppe_nomad_human").get("ok", false), "Mirror locks race")
		_expect(not studio.select_body_build("stout").get("ok", false), "Mirror locks body build")
		_expect(not studio.set_height_scale(1.0).get("ok", false), "Mirror locks height")
		_expect(not studio.select_origin("caravan").get("ok", false), "Mirror locks origin")
		_expect(studio.select_hairstyle("topknot_bun_05").get("ok", false), "Mirror permits cosmetic hair changes")
		_expect(_live_recipe == before, "Mirror draft does not alter the live hero")
		if site == "camp":
			var confirmed: Dictionary = studio.confirm_changes("r6_camp_mirror")
			_expect(confirmed.get("ok", false) and confirmed.get("live_applied", false), "Mirror commits through the live appearance callback")
			_expect(_live_recipe["hairstyleId"] == "topknot_bun_05" and _mirror_commits == 1, "Camp mirror commits exactly one cosmetic edit")
			for field: String in ["raceId", "bodyProfile", "heightScale", "originId", "voiceId"]:
				_expect(_live_recipe[field] == before[field], "Camp mirror preserves " + field)
		else:
			studio.cancel_changes()
			_expect(_live_recipe == before and _mirror_commits == 0, "%s mirror cancel preserves committed appearance" % site)
		_expect(not hud.is_character_customizer_open(), "%s mirror closes after the decision" % site)
		await process_frame
	hud.free()


func _apply_mirror(candidate: Dictionary, options: Dictionary) -> Dictionary:
	if options.get("expected_revision") != _live_recipe["revision"]:
		return {"ok": false, "code": "revision_conflict"}
	_live_recipe = candidate.duplicate(true)
	_live_recipe["revision"] = int(_live_recipe["revision"]) + 1
	_mirror_commits += 1
	return {"ok": true, "recipe": _live_recipe.duplicate(true)}


func _exercise_save(recipe: Dictionary) -> void:
	var adapter := CharacterSaveAdapter.new()
	var record: Dictionary = {
		"stableId": "player_hero",
		"isPlayer": true,
		"appearanceRecipe": recipe,
		"appearanceRevision": recipe["revision"],
		"loadoutRevision": 0,
		"loadoutState": {"loadout": {
			"schemaVersion": 2, "actorId": "player_hero", "revision": 0,
			"hairState": {"activeHairstyleId": recipe["hairstyleId"]},
		}},
	}
	_expect(adapter.upsert_committed_record(record).get("ok", false), "Save adapter accepts the committed Studio recipe")
	var assignments: Dictionary = {
		"version": 1,
		"world_seed": str(WORLD_SEED),
		"assignments": {"npc_port_guard": {
			"race_id": HUMAN, "culture_id": "freeport", "candidate_index": 4,
			"outfit_id": "freeport_harbor_squall_reefer", "dye_palette_id": "freeport_harbor_navy",
			"garment_pieces": [{
				"garment_id": "c2_ward_cloak_greyharbor_storm_oilskin_cape", "host_slot": "cloak_backpiece",
				"mount_slots": ["cape"], "layer": 4, "pinned": true, "source": "story_pin",
			}],
		}},
	}
	var exported: Dictionary = adapter.export_character_snapshot(null, "quicksave", {}, assignments)
	_expect(exported.get("ok", false), "NPC outfit assignments enter the sealed character snapshot")
	_expect(not CharacterSaveAdapter.validate_npc_outfit_snapshot(assignments, WORLD_SEED + 1).get("ok", false), "NPC assignments cannot be applied to another world seed")
	if not exported.get("ok", false):
		return
	var serialized: String = JSON.stringify(exported["snapshot"], "", true, true)
	var path: String = "res://.godot/r6-flow-%d.json" % OS.get_process_id()
	var native_save: Node
	if ClassDB.class_exists("SeedSaveNode"):
		native_save = ClassDB.instantiate("SeedSaveNode") as Node
	var native_bridge: bool = is_instance_valid(native_save) and native_save.has_method("write_quicksave_json")
	if native_bridge:
		_round_trip_save(native_save, path, serialized, recipe, assignments)
		_round_trip_save(null, path, serialized, recipe, assignments)
	else:
		_round_trip_save(null, path, serialized, recipe, assignments)
		print("INFO R6 native quicksave methods unavailable in the loaded GDExtension")
	if is_instance_valid(native_save):
		native_save.free()
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))

	var public_result: Dictionary = CharacterReplicationController.new().build_public_appearance_state(record)
	var public_recipe: Dictionary = public_result.get("public_state", {}).get("appearance_recipe", {})
	_expect(public_recipe.get("voiceId") == recipe["voiceId"], "Public appearance carries the selected voice")
	_expect(not public_recipe.has("originId") and not public_recipe.has("wardrobe"), "Private origin and preview wardrobe stay off the wire")


func _round_trip_save(save_node: Node, path: String, serialized: String, recipe: Dictionary, assignments: Dictionary) -> void:
	_expect(CharacterSaveAdapter.write_quicksave_json(save_node, path, serialized).get("ok", false), "Quicksave writes the Studio snapshot")
	_expect(not CharacterSaveAdapter.write_quicksave_json(save_node, path, "{invalid").get("ok", false), "Invalid overwrite is rejected")
	var read: Dictionary = CharacterSaveAdapter.read_quicksave_json(save_node, path)
	_expect(read.get("ok", false) and read.get("raw_text") == serialized, "Rejected overwrite leaves exact previous save bytes")
	var loaded := CharacterSaveAdapter.new()
	var restored: Dictionary = loaded.import_character_snapshot(read.get("raw_text", ""))
	_expect(restored.get("ok", false), "Quicksave loads the sealed snapshot")
	var player: Dictionary = loaded.get_committed_record("player_hero")
	_expect(
		CharacterSaveAdapter.compute_canonical_digest(player.get("appearanceRecipe", {}))
			== CharacterSaveAdapter.compute_canonical_digest(recipe),
		"Save/load preserves the complete appearance recipe and all slider values"
	)
	_expect(restored.get("npc_outfits") == assignments, "Save/load preserves exact NPC outfit selection, dyes and pins")
	var exported_again: Dictionary = loaded.export_character_snapshot()
	_expect(exported_again.get("snapshot", {}).get("npc_outfits") == assignments, "Re-export retains loaded NPC assignments")


func _expect(condition: bool, description: String) -> void:
	if not condition:
		_failures.append(description)
