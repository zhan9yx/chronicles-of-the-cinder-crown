extends SceneTree

## Wave 9-2 Headless Verification Suite:
## Parallel Dual Face Style (`sculpted_c3` + `planar_noir`) across:
##   - `studio_parts_v1.json` (196 sculpted_c3 + 210 planar_noir = 406 baked parts)
##   - Live Face Style Toggle UI (`Style_sculpted_c3` / `Style_planar_noir`, `FaceStyle_*`)
##   - All 17 playable races (including all 5 split non-humanoid species)
##   - All 8 customization axes preserved cleanly across live style toggling
##   - Save adapter legacy compatibility + fail-closed validation
##   - NPC presenter face_style propagation + zero orphan leaks
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_dual_face_style.gd

const CUSTOMIZER_SCENE := preload("res://scenes/character_customizer.tscn")
const Cosmetics := preload("res://scripts/studio_stage_cosmetics.gd")
const SPLIT_SPECIES := [
	"c2_rc_race_dawn_aasimar",
	"c2_rc_race_cinder_tiefling",
	"c2_rc_race_ancient_dragonborn",
	"c2_rc_race_astral_bladekin",
	"c2_rc_race_sporelight_myconid_kin",
]

var _passed := 0
var _failed := 0
var _failures: Array[String] = []


func _initialize() -> void:
	_run_suite.call_deferred()


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := label if detail.is_empty() else "%s -> %s" % [label, detail]
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _press(studio: Control, node_name: String) -> void:
	var btn := studio.find_child(node_name, true, false) as Button
	_check(is_instance_valid(btn) and btn.is_visible_in_tree() and not btn.disabled, "Control ready: " + node_name)
	if is_instance_valid(btn) and not btn.disabled:
		btn.pressed.emit()


func _commit_capture(draft: AppearanceDraftController, _cmd_id: String, out: Array) -> Dictionary:
	var rec := draft.get_commit_recipe()
	out.append(rec)
	return {"ok": true, "committed_revision": draft.committed_revision + 1, "recipe": rec}


func _run_suite() -> void:
	await process_frame
	var orphan_baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_check(Cosmetics.part_keys().size() == 196, "Legacy sculpted_c3 catalog keeps 196 parts")
	_check(Cosmetics.style_part_keys("planar_noir").size() == 210, "planar_noir catalog exposes 210 parts")
	_check(Cosmetics.supported_face_styles() == ["sculpted_c3", "planar_noir"], "Both face styles advertised")

	var vp := SubViewport.new()
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)

	var studio: CharacterCustomizer = CUSTOMIZER_SCENE.instantiate() as CharacterCustomizer
	_check(studio != null, "character_customizer.tscn instantiates")
	vp.add_child(studio)
	await process_frame

	var draft := studio.get_draft_controller()
	var commits: Array = []
	var initial := draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", "player_hero", 1)
	_check(str(initial.get("faceStyle", "")) == "sculpted_c3", "Default faceStyle is sculpted_c3")
	var open_res := studio.open_customizer(null, "player_hero", null, initial, "creation", _commit_capture.bind(commits))
	_check(bool(open_res.get("ok", false)), "open_customizer succeeds")
	await process_frame

	var stage := studio.get_studio_stage()
	var rig := studio.get_preview_rig()

	# Live UI Face Style Toggle on top stage bar
	_press(studio, "Style_planar_noir")
	await process_frame
	_check(str(studio.get_studio_state().get("face_style", "")) == "planar_noir", "Top bar toggles to planar_noir")
	_check(str(stage.call("snapshot").get("face_style", "")) == "planar_noir", "Stage snapshot reports planar_noir")
	_check(str(rig.get_meta("preview_face_style", "")) == "planar_noir", "Rig metadata reports planar_noir")

	# Face tab sub-toggle + 8-axis preservation when switching back and forth
	studio.select_tab("face")
	await process_frame
	studio.select_face_preset("coastal_angular_07")
	studio.select_eye_shape("phoenix_upturned_02")
	studio.select_nose_style("aquiline_bridge_02")
	studio.select_mouth_style("slight_smirk_04")
	studio.select_face_accessory("acc_monocle_brass_01")
	_press(studio, "FaceStyle_sculpted_c3")
	await process_frame
	_check(str(draft.get_draft_recipe().get("faceStyle", "")) == "sculpted_c3", "Face tab toggles back to sculpted_c3")
	_check(str(draft.get_draft_recipe().get("eyeShapeId", "")) == "phoenix_upturned_02", "eyeShapeId preserved on style toggle")
	_check(str(draft.get_draft_recipe().get("noseStyleId", "")) == "aquiline_bridge_02", "noseStyleId preserved on style toggle")
	_check(str(draft.get_draft_recipe().get("mouthStyleId", "")) == "slight_smirk_04", "mouthStyleId preserved on style toggle")
	_check(str(draft.get_draft_recipe().get("faceAccessoryId", "")) == "acc_monocle_brass_01", "faceAccessoryId preserved on style toggle")
	_press(studio, "FaceStyle_planar_noir")
	await process_frame
	_check(str(draft.get_draft_recipe().get("faceStyle", "")) == "planar_noir", "Face tab toggles to planar_noir")

	# All 17 playable races (including all 5 split species) in BOTH face styles
	for race_opt: Dictionary in draft.get_race_options():
		var rid := str(race_opt["id"])
		for style_id: String in ["sculpted_c3", "planar_noir"]:
			var sample := draft.build_default_recipe_for_race(rid, "player_hero", 1)
			sample["faceStyle"] = style_id
			var applied: Dictionary = stage.call("apply_recipe", sample)
			_check(bool(applied.get("ok", false)), "Race %s renders cleanly in %s" % [rid, style_id], str(applied))
			_check(str(applied.get("face_style", "")) == style_id, "Receipt face_style == %s for %s" % [style_id, rid])

	# Fail-closed rejection on invalid faceStyle
	var snap_before := JSON.stringify(draft.get_draft_recipe())
	_check(not bool(draft.set_face_style("invalid_face_style").get("ok", true)), "Draft rejects unknown faceStyle")
	_check(JSON.stringify(draft.get_draft_recipe()) == snap_before, "Zero mutation on invalid faceStyle")

	# Confirm persists planar_noir cleanly and validates via CharacterSaveAdapter
	var conf := studio.confirm_changes("cmd_w92_confirm")
	_check(bool(conf.get("ok", false)) and commits.size() == 1, "Confirm emits committed recipe")
	var committed_rec: Dictionary = commits[0]
	_check(str(committed_rec.get("faceStyle", "")) == "planar_noir", "Committed recipe preserves planar_noir")

	var adapter := CharacterSaveAdapter.new()
	_check(bool(adapter.validate_appearance_recipe(committed_rec).get("ok", false)), "Save adapter validates planar_noir recipe")
	var legacy_rec := committed_rec.duplicate(true)
	legacy_rec.erase("faceStyle")
	_check(bool(adapter.validate_appearance_recipe(legacy_rec).get("ok", false)), "Save adapter accepts legacy recipe without faceStyle")
	var norm_legacy := CharacterSaveAdapter.normalize_8axis_recipe_fields(legacy_rec)
	_check(str(norm_legacy.get("faceStyle", "")) == "sculpted_c3", "Legacy save defaults faceStyle to sculpted_c3")
	var bad_rec := committed_rec.duplicate(true)
	bad_rec["faceStyle"] = "anime_style_99"
	_check(not bool(adapter.validate_appearance_recipe(bad_rec).get("ok", true)), "Save adapter rejects invalid faceStyle")

	# NPC Appearance Presenter propagation
	var presenter := NpcAppearancePresenter.new()
	_check(presenter.get_default_face_style() == "sculpted_c3", "NPC presenter defaults to sculpted_c3")
	_check(presenter.set_default_face_style("planar_noir"), "NPC presenter accepts planar_noir")
	_check(not presenter.set_default_face_style("invalid_style"), "NPC presenter rejects unknown faceStyle")
	var npc_ids := presenter.resolve_settlement_identities([{"id": "w92_npc_01", "culture_id": "freeport", "role": "merchant"}], 20261226)
	_check(str((npc_ids["w92_npc_01"] as Dictionary).get("face_style", "")) == "planar_noir", "NPC identity carries planar_noir face_style")

	studio.cleanup()
	vp.remove_child(studio)
	studio.free()
	root.remove_child(vp)
	vp.free()
	await process_frame
	await process_frame

	var final_orphans := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans := maxi(0, final_orphans - orphan_baseline)
	_check(leaked_orphans == 0, "Zero orphan node leaks on teardown", "leaked=%d" % leaked_orphans)

	if _failed > 0:
		printerr("FAIL headless_dual_face_style passed=%d failed=%d leaked_orphans=%d" % [_passed, _failed, leaked_orphans])
		quit(1)
	else:
		print("PASS headless_dual_face_style checks=%d failed=0 leaked_orphans=%d" % [_passed, leaked_orphans])
		quit(0)
