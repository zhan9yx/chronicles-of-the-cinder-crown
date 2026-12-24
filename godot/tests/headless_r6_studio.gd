extends SceneTree

## Run only with godot --headless --path godot --script res://tests/headless_r6_studio.gd
const Scene = preload("res://scenes/character_customizer.tscn")
var failures := PackedStringArray()
var checks := 0
var commits := []
var outcomes := []


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, what: String) -> void:
	checks += 1
	if not condition:
		failures.append(what)
		printerr("FAIL: ", what)


func _commit(draft: AppearanceDraftController, id: String) -> Dictionary:
	if id == "reject":
		return {"ok": false, "code": "test_rejection"}
	commits.append(draft.get_commit_recipe())
	return {"ok": true, "recipe": commits.back()}


func _press(studio: Control, key: String) -> void:
	var btn := studio.find_child(key, true, false) as Button
	_check(is_instance_valid(btn) and btn.is_visible_in_tree() and not btn.disabled, "available control " + key)
	if btn and not btn.disabled:
		btn.pressed.emit()


func _run() -> void:
	var vp := SubViewport.new()
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)
	var studio: CharacterCustomizer = Scene.instantiate()
	vp.add_child(studio)
	var draft := studio.get_draft_controller()
	studio.closed.connect(func(ok: bool): outcomes.append(ok))
	var initial := draft.get_draft_recipe()
	_check(draft.begin_from_recipe(initial).ok, "valid baseline")
	studio.select_tab("race")
	await process_frame
	for bounds in [Vector2i(1024, 576), Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2560, 1440)]:
		vp.size = bounds
		studio.set_viewport_bounds(bounds)
		await process_frame
		await process_frame
		var layout := studio.get_studio_state()
		_check(layout.stage_rect.size.x >= bounds.x * 0.65, "open stage " + str(bounds))
		_check(layout.drawer_rect.end.x <= bounds.x and layout.drawer_rect.size.x <= bounds.x * 0.27, "drawer " + str(bounds))
		_check(layout.nav_rect.size.x <= bounds.x * 0.11 and layout.nav_rect.end.y <= layout.stage_rect.end.y, "spine " + str(bounds))
		for key in ["CameraAndLight", "PoseAndOutfit", "FooterBar", "Confirm"]:
			var ctrl := studio.find_child(key, true, false) as Control
			_check(Rect2(Vector2.ZERO, bounds).encloses(ctrl.get_global_rect()), key + " " + str(bounds))
	vp.size = Vector2i(1280, 720)
	studio.set_viewport_bounds(vp.size)
	var res := studio.open_customizer(null, "player_hero", null, initial, "creation", _commit)
	_check(res.ok, "create session")
	var stage := studio.get_studio_stage()
	for race in draft.get_race_options():
		var sample := draft.build_default_recipe_for_race(race.id)
		var applied: Dictionary = stage.call("apply_recipe", sample)
		_check(applied.get("ok", false) and applied.body_segments > 0 and applied.cosmetics.face == sample.facePresetId, "renderable species " + race.id)
	for preset in draft.get_face_preset_options():
		var sample := initial.duplicate(true)
		sample.facePresetId = preset.id
		for mark in draft.get_tattoo_scar_options():
			sample.tattooScarId = null if mark.id == "none" else mark.id
			var applied: Dictionary = stage.call("apply_recipe", sample)
			_check(applied.get("ok", false) and applied.cosmetics.face == preset.id and applied.cosmetics.mark == str(sample.tattooScarId if sample.tattooScarId else ""), "authored face and mark " + preset.id + " " + mark.id)
	stage.call("apply_recipe", initial)
	_press(studio, "Origin_caravan")
	_press(studio, "Step_body")
	_press(studio, "Voice_deep")
	_press(studio, "Build_tall")
	var slider := studio.find_child("Slider_waist", true, false) as HSlider
	var old_waist := slider.value
	var depth := draft.get_undo_depth()
	slider.drag_started.emit()
	slider.value = old_waist + 5
	slider.value = old_waist + 10
	slider.drag_ended.emit(true)
	_check(draft.get_undo_depth() == depth + 1, "one drag creates one undo frame")
	_press(studio, "Undo")
	_check(slider.value == old_waist, "undo drag")
	_press(studio, "Redo")
	_check(slider.value == old_waist + 10, "redo drag")
	_press(studio, "Step_face")
	_check(studio.get_studio_stage().call("snapshot").framing == "face", "face autofocus")
	for group in ["features", "eyes", "hair", "marks"]:
		_press(studio, "Detail_" + group)
		_check(studio.get_studio_state().face_tab == group, "detail " + group)
	var before_roll := draft.get_draft_recipe()
	_press(studio, "Randomize")
	_check(before_roll.facePresetId != draft.get_draft_recipe().facePresetId, "randomization edits recipe")
	_press(studio, "Undo")
	_check(before_roll == draft.get_draft_recipe(), "single undo restores full random roll")
	for key in studio.ZOOMS:
		_press(studio, "Zoom_" + key)
		_check(studio.get_studio_stage().call("snapshot").framing == key, "camera " + key)
	for key in studio.LIGHTS:
		_press(studio, "Light_" + key)
		_check(studio.get_studio_stage().call("snapshot").lighting == key, "light " + key)
	for key in studio.POSES:
		_press(studio, "Pose_" + key)
		_check(studio.get_studio_stage().call("snapshot").pose == key, "pose " + key)
	_press(studio, "HideHat")
	_press(studio, "ShowBody")
	var snap: Dictionary = studio.get_studio_stage().call("snapshot")
	_check(snap.helmet_hidden and not snap.outfit_visible, "preview toggles reach stage")
	_press(studio, "ShowBody")
	_press(studio, "Step_wardrobe")
	for slot in draft.SLOTS:
		_press(studio, "Slot_" + slot)
		for dye in ["primary", "secondary"]:
			_check(studio.find_child("Original_" + dye, true, false) != null, "dye control " + slot + " " + dye)
	_check(not studio.select_wardrobe_piece("face_accessory", "bogus").ok, "unavailable item rejected")
	_check(not studio.set_wardrobe_dye("face_accessory", "invalid", "#abcdef").ok, "invalid dye rejected")
	_press(studio, "Reset")
	_press(studio, "Slot_headwear_hat")
	_press(studio, "Piece_c11_wda_hum_newsboy_soft_cap")
	_press(studio, "Swatch_primary_steppe_crimson")
	_press(studio, "Swatch_secondary_steppe_blue")
	var trial := draft.get_studio_wardrobe()
	_check(trial.has("headwear_hat") and not trial.headwear_hat.primary_dye.is_empty() and not trial.headwear_hat.secondary_dye.is_empty(), "actual admitted headwear with both dyes")
	_check(stage.call("snapshot").body.fitted_body and stage.call("snapshot").body.outfit == trial and studio.get_preview_assembler().get_mounted_records().has("studio_headwear_hat"), "both dyes reach the live mounted piece")
	_check(not draft.get_commit_recipe().has("wardrobe"), "preview excluded on embark")
	_press(studio, "Undo")
	_check(draft.get_studio_wardrobe().get("headwear_hat", {}).get("secondary_dye", "missing").is_empty(), "undo one dye independently")
	_press(studio, "Redo")
	_check(draft.get_studio_wardrobe() == trial, "redo dye")
	_press(studio, "HideHat")
	_check(stage.call("snapshot").body.outfit.is_empty() and draft.get_studio_wardrobe() == trial, "hide mounted hat without losing selected dyes")
	_press(studio, "HideHat")
	_check(stage.call("snapshot").body.outfit == trial, "restore dyed hat")
	_press(studio, "Step_face")
	_check(not stage.call("snapshot").outfit_visible and not stage.call("snapshot").body.fitted_body, "edit actual face while fitted")
	_press(studio, "Step_wardrobe")
	_check(stage.call("snapshot").body.outfit == trial, "restore fitting on returning to wardrobe")
	_press(studio, "Step_body")
	_press(studio, "Build_tall")
	_check(draft.get_studio_wardrobe().is_empty(), "unverified body fit removed")
	_press(studio, "Step_confirm")
	_check(not studio.confirm_changes("reject").ok and studio.visible and commits.is_empty(), "failed commit preserves draft session")
	_press(studio, "Confirm")
	_check(commits.size() == 1 and commits[0].voiceId == "deep" and commits[0].originId == "caravan" and outcomes == [true], "embark receipt")
	_check(not studio.confirm_changes().ok and commits.size() == 1, "duplicate confirm rejected")
	res = studio.open_customizer(null, "player_hero", null, commits[0], "mirror", _commit)
	_check(res.ok and studio.get_active_tab() == "face", "mirror starts in face editor")
	var original := draft.get_committed_recipe()
	draft.draft_recipe.paletteChannels.fabric_primary = "#abcdef"
	_check(not studio.confirm_changes().ok, "mirror rejects direct non-cosmetic palette mutation")
	draft.draft_recipe.paletteChannels.erase("fabric_primary")
	_check(not studio.select_race("c2_rc_race_wood_elf").ok and not studio.select_body_build("petite").ok, "race and build locked")
	_check(not draft.set_height_scale(1.0).ok and not draft.set_body_morphs(1000, 1000, 1000, 1000).ok, "body locked below UI")
	_check(not studio.select_voice("bright").ok and not studio.select_origin("pilgrim").ok, "voice and origin locked")
	_check(not studio.recommended_quick_start().ok, "mirror cannot embark")
	_press(studio, "Randomize")
	_check(draft.mirror_identity_intact(), "randomization preserves identity")
	_press(studio, "Reset")
	_check(draft.get_draft_recipe() == original, "mirror reset restores original")
	_press(studio, "Undo")
	_check(draft.get_draft_recipe() != original, "mirror reset undoable")
	_press(studio, "Cancel")
	_check(commits.size() == 1 and outcomes == [true, false] and draft.get_draft_recipe() == original, "cancel restores without committing")
	studio.open_customizer(null, "player_hero", null, original, "mirror", _commit)
	_press(studio, "Randomize")
	_press(studio, "Confirm")
	_check(commits.size() == 2 and commits[1].raceId == original.raceId and commits[1].bodyProfile == original.bodyProfile and commits[1].facePresetId != original.facePresetId, "mirror commits cosmetics")
	studio.open_customizer(null, "player_hero", null, initial, "creation", _commit)
	_press(studio, "RecommendedQuickStart")
	_check(commits.size() == 3 and not studio.visible, "recommended quick start")
	vp.queue_free()
	await process_frame
	await process_frame
	print("R6 studio: ", checks, " checks, failures ", failures.size())
	quit(0 if failures.is_empty() else 1)
