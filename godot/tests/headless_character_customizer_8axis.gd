extends SceneTree

## W7-1 Headless Verification Suite:
## Full 8-Axis Character Customizer Studio, All 17 Races (5 Split Species),
## Live Expression & Action Pose Preview, Save Round-Trip & NPC 8-Axis Diversity.
##
## Run strictly headless (zero desktop windows):
##   godot --headless --path godot --script res://tests/headless_character_customizer_8axis.gd

const CUSTOMIZER_SCENE := preload("res://scenes/character_customizer.tscn")
const Cosmetics := preload("res://scripts/studio_stage_cosmetics.gd")
const SPLIT_SPECIES := [
	"c2_rc_race_dawn_aasimar",
	"c2_rc_race_cinder_tiefling",
	"c2_rc_race_ancient_dragonborn",
	"c2_rc_race_astral_bladekin",
	"c2_rc_race_sporelight_myconid_kin",
]
const EXPECTED_EXPRESSIONS := [
	"neutral",
	"happy",
	"angry",
	"determined",
	"surprised",
	"talking",
	"blink_closed",
	"sleepy",
]
const EXPECTED_POSES := [
	"idle",
	"walk",
	"run",
	"combo_slash_1",
	"bow_draw",
	"cast_channel",
	"wave_greet",
	"sit_chair",
	"smith_hammer",
	"play_lute",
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


func _commit_capture(draft: AppearanceDraftController, cmd_id: String, out: Array) -> Dictionary:
	if cmd_id == "reject":
		return {"ok": false, "code": "rejected_for_test"}
	var rec := draft.get_commit_recipe()
	out.append(rec)
	return {"ok": true, "committed_revision": draft.committed_revision + 1, "recipe": rec}


func _contains_unicode_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (
			(cp >= 0x1F300 and cp <= 0x1FAFF)
			or (cp >= 0x2600 and cp <= 0x27BF)
			or cp == 0xFE0F
			or cp == 0x20E3
		):
			return true
	return false


func _verify_hygiene() -> void:
	var files := [
		"res://scripts/appearance_draft.gd",
		"res://scripts/character_customizer.gd",
		"res://scripts/studio_ui.gd",
		"res://scripts/studio_stage_avatar.gd",
		"res://scripts/studio_stage_cosmetics.gd",
		"res://scripts/studio_stage.gd",
		"res://scripts/character_save_adapter.gd",
		"res://scripts/npc_appearance_presenter.gd",
	]
	for spath: String in files:
		var src := FileAccess.get_file_as_string(spath)
		_check(not src.is_empty(), "Read source: " + spath)
		_check(not src.contains(" \u00b7 "), "Zero spaced middot in " + spath)
		_check(not _contains_unicode_emoji(src), "Zero emoji in " + spath)
	var ui_src := FileAccess.get_file_as_string("res://scripts/studio_ui.gd").to_lower()
	_check(not ui_src.contains("monospace") and not ui_src.contains("ui-monospace"), "Zero monospace font in studio_ui.gd")
	var cos_src := FileAccess.get_file_as_string("res://scripts/studio_stage_cosmetics.gd")
	_check(not cos_src.contains("matte_voxel"), "Zero matte_voxel in studio_stage_cosmetics.gd")


func _run_suite() -> void:
	await process_frame
	var orphan_baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_verify_hygiene()
	_check(Cosmetics.part_keys().size() == 347, "studio_parts_v1.json exposes 347 baked parts", "got=%d" % Cosmetics.part_keys().size())
	_check(Cosmetics.face_y_offset_v("coastal_angular_07") == 1, "coastal_angular_07 yOffsetV == 1")
	_check(Cosmetics.face_y_offset_v("noble_chiseled_08") == 1, "noble_chiseled_08 yOffsetV == 1")
	_check(Cosmetics.face_y_offset_v("veteran_weathered_09") == 1, "veteran_weathered_09 yOffsetV == 1")
	_check(Cosmetics.face_y_offset_v("noble_aquiline_10") == 1, "noble_aquiline_10 yOffsetV == 1")
	_check(Cosmetics.face_y_offset_v("rugged_frontier_11") == 0, "rugged_frontier_11 yOffsetV == 0")
	_check(Cosmetics.face_y_offset_v("ethereal_serene_12") == 0, "ethereal_serene_12 yOffsetV == 0")
	_check(Cosmetics.face_y_offset_v("steppe_heroic_01") == 0, "steppe_heroic_01 yOffsetV == 0")

	var vp := SubViewport.new()
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)

	var studio: CharacterCustomizer = CUSTOMIZER_SCENE.instantiate() as CharacterCustomizer
	_check(studio != null, "character_customizer.tscn instantiates")
	vp.add_child(studio)
	await process_frame

	var draft := studio.get_draft_controller()
	var cat := draft.get_catalog_summary()
	_check(bool(cat.get("loaded", false)), "Catalogs loaded cleanly")
	_check(int(cat.get("race_count", 0)) == 17, "17 playable races loaded")
	_check(int(cat.get("face_preset_count", 0)) == 12, "12 face presets loaded", "got=%d" % int(cat.get("face_preset_count", 0)))
	_check(int(cat.get("eye_shape_count", 0)) == 6, "6 eye shapes loaded")
	_check(int(cat.get("eye_pupil_count", 0)) == 4, "4 pupil styles loaded")
	_check(int(cat.get("nose_style_count", 0)) == 6, "6 nose styles loaded")
	_check(int(cat.get("mouth_style_count", 0)) == 6, "6 mouth styles loaded")
	_check(int(cat.get("hairstyle_count", 0)) == 15, "15 hairstyles loaded", "got=%d" % int(cat.get("hairstyle_count", 0)))
	_check(int(cat.get("eyebrow_count", 0)) == 8, "8 eyebrows loaded", "got=%d" % int(cat.get("eyebrow_count", 0)))
	_check(int(cat.get("beard_count", 0)) == 12, "12 beards loaded", "got=%d" % int(cat.get("beard_count", 0)))
	_check(int(cat.get("ear_horn_count", 0)) == 12, "12 racial ear/horn/crown attachments loaded", "got=%d" % int(cat.get("ear_horn_count", 0)))
	_check(int(cat.get("tattoo_scar_count", 0)) == 14, "14 tattoo/scar marks loaded", "got=%d" % int(cat.get("tattoo_scar_count", 0)))
	_check(int(cat.get("face_accessory_count", 0)) == 6, "6 3D face accessories loaded", "got=%d" % int(cat.get("face_accessory_count", 0)))

	var commits: Array = []
	var initial := draft.build_default_recipe_for_race("c2_rc_race_steppe_nomad_human", "player_hero", 1)
	var open_res := studio.open_customizer(null, "player_hero", null, initial, "creation", _commit_capture.bind(commits))
	_check(bool(open_res.get("ok", false)), "open_customizer succeeds in creation mode")
	await process_frame

	# Responsive layout check including expanded ExpressionRow + PoseRow
	for bounds: Vector2i in [Vector2i(1024, 576), Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2560, 1440)]:
		vp.size = bounds
		studio.set_viewport_bounds(bounds)
		await process_frame
		var area := Rect2(Vector2.ZERO, bounds)
		for key: String in ["CameraAndLight", "PoseAndOutfit", "ExpressionRow", "PoseRow", "FooterBar", "Confirm"]:
			var ctrl := studio.find_child(key, true, false) as Control
			_check(is_instance_valid(ctrl) and area.encloses(ctrl.get_global_rect()), "Bounds %s encloses %s" % [str(bounds), key])
	vp.size = Vector2i(1280, 720)
	studio.set_viewport_bounds(Vector2(1280, 720))
	await process_frame

	# All 17 races + 5 split non-humanoid species verification
	var stage := studio.get_studio_stage()
	var rig := studio.get_preview_rig()
	for race_opt: Dictionary in draft.get_race_options():
		var rid := str(race_opt["id"])
		var sample := draft.build_default_recipe_for_race(rid, "player_hero", 1)
		var applied: Dictionary = stage.call("apply_recipe", sample)
		_check(bool(applied.get("ok", false)) and int(applied.get("body_segments", 0)) > 0, "Race renders cleanly: " + rid, str(applied))
		if rid in SPLIT_SPECIES:
			_check(bool(applied.get("split_species", false)), "Split species flag true for " + rid)
			var face_node := rig.get_modular_part("face")
			_check(is_instance_valid(face_node) and face_node.visible, "Editable Rev C3 face live for split species " + rid)
			if rid == "c2_rc_race_sporelight_myconid_kin":
				_check(str(sample.get("earHornAttachmentId", "")) == "myconid_spore_cap_01", "Myconid defaults to myconid_spore_cap_01")
				_check(bool(applied.get("myconid_hair_suppressed", false)), "Myconid suppresses human hair wig by default")
				var hair_node := rig.get_modular_part("hair")
				_check(hair_node == null or not hair_node.visible, "Myconid hair node hidden under spore cap")

	# Restore baseline steppe hero and sweep ALL 8 axes on the live stage
	_check(bool(stage.call("apply_recipe", initial).get("ok", false)), "Baseline restored")
	for fopt: Dictionary in draft.get_face_preset_options():
		_check(bool(studio.select_face_preset(str(fopt["id"])).get("ok", false)), "Face preset: " + str(fopt["id"]))
	for eopt: Dictionary in draft.get_eye_shape_options():
		_check(bool(studio.select_eye_shape(str(eopt["id"])).get("ok", false)), "Eye shape: " + str(eopt["id"]))
	for popt: Dictionary in draft.get_eye_pupil_options():
		_check(bool(studio.select_eye_pupil_style(str(popt["id"])).get("ok", false)), "Eye pupil: " + str(popt["id"]))
	for nopt: Dictionary in draft.get_nose_style_options():
		_check(bool(studio.select_nose_style(str(nopt["id"])).get("ok", false)), "Nose style: " + str(nopt["id"]))
	for mopt: Dictionary in draft.get_mouth_style_options():
		_check(bool(studio.select_mouth_style(str(mopt["id"])).get("ok", false)), "Mouth style: " + str(mopt["id"]))
	for hopt: Dictionary in draft.get_hairstyle_options():
		_check(bool(studio.select_hairstyle(str(hopt["id"])).get("ok", false)), "Hairstyle: " + str(hopt["id"]))
	for bopt: Dictionary in draft.get_beard_options(true):
		_check(bool(studio.select_beard(str(bopt["id"])).get("ok", false)), "Beard: " + str(bopt["id"]))
	for ehopt: Dictionary in draft.get_ear_horn_options(true):
		_check(bool(studio.select_ear_horn(str(ehopt["id"])).get("ok", false)), "Ear/horn: " + str(ehopt["id"]))
	for mkopt: Dictionary in draft.get_tattoo_scar_options(true):
		_check(bool(studio.select_tattoo_scar(str(mkopt["id"])).get("ok", false)), "Mark: " + str(mkopt["id"]))
	for aopt: Dictionary in draft.get_face_accessory_options(true):
		var aid := str(aopt["id"])
		_check(bool(studio.select_face_accessory(aid).get("ok", false)), "Face accessory: " + aid)
		if aid == "none":
			_check(rig.get_modular_part("face_accessory") == null, "Face accessory detached cleanly on none")
		else:
			_check(rig.get_modular_part("face_accessory") != null, "3D face accessory mounted: " + aid)

	# Verify elevated-eye face preset + non-default eye/nose/mouth/accessory combo
	studio.select_face_preset("coastal_angular_07")
	studio.select_eye_shape("phoenix_upturned_02")
	studio.select_eye_pupil_style("vertical_slit")
	studio.select_nose_style("aquiline_bridge_02")
	studio.select_mouth_style("fanged_orcish_05")
	studio.select_face_accessory("acc_monocle_brass_01")
	_check(rig.get_modular_part("eye_patch") != null, "eye_patch mounted for non-default eyeShapeId")
	_check(rig.get_modular_part("nose_patch") != null, "nose_patch mounted for non-default noseStyleId")
	_check(rig.get_modular_part("mouth_patch") != null, "mouth_patch mounted for non-default mouthStyleId")
	_check(rig.get_modular_part("face_accessory") != null, "face_accessory mounted for acc_monocle_brass_01")
	# Reverting to defaults detaches feature patches cleanly
	studio.select_eye_shape("almond_neutral_01")
	studio.select_nose_style("straight_classic_01")
	studio.select_mouth_style("balanced_neutral_01")
	studio.select_face_accessory("none")
	_check(rig.get_modular_part("eye_patch") == null, "eye_patch detached when returning to default")
	_check(rig.get_modular_part("nose_patch") == null, "nose_patch detached when returning to default")
	_check(rig.get_modular_part("mouth_patch") == null, "mouth_patch detached when returning to default")
	_check(rig.get_modular_part("face_accessory") == null, "face_accessory detached when returning to none")

	# Face sub-tab UI verification
	studio.select_tab("face")
	await process_frame
	for grp: String in ["features", "eyes", "hair", "marks"]:
		_press(studio, "Detail_" + grp)
		await process_frame
		_check(str(studio.get_studio_state().get("face_tab", "")) == grp, "Face sub-tab active: " + grp)

	# Live Expression Preview (8 expressions) & Action Poses (10 refined + legacy aliases)
	for expr_id: String in EXPECTED_EXPRESSIONS:
		_press(studio, "Expr_" + expr_id)
		_check(str(stage.call("snapshot").get("expression", "")) == expr_id, "Expression live: " + expr_id)
	for pose_id: String in EXPECTED_POSES:
		_press(studio, "Pose_" + pose_id)
		_check(str(stage.call("snapshot").get("pose", "")) == pose_id, "Pose live: " + pose_id)
	for alias_k: String in ["1h_sword", "sword_draw", "bow", "magic_staff", "cast"]:
		var ares := studio.set_preview_pose(alias_k)
		_check(bool(ares.get("ok", false)), "Legacy pose alias supported: " + alias_k)

	# Fail-closed validation for invalid 8-axis values
	var snap_before := JSON.stringify(draft.get_draft_recipe())
	var undo_before := draft.get_undo_depth()
	_check(not bool(draft.set_eye_shape("bogus_eye").get("ok", true)), "Invalid eyeShapeId rejected")
	_check(not bool(draft.set_eye_pupil_style("bogus_pupil").get("ok", true)), "Invalid eyePupilStyle rejected")
	_check(not bool(draft.set_nose_style("bogus_nose").get("ok", true)), "Invalid noseStyleId rejected")
	_check(not bool(draft.set_mouth_style("bogus_mouth").get("ok", true)), "Invalid mouthStyleId rejected")
	_check(not bool(draft.set_face_accessory("bogus_acc").get("ok", true)), "Invalid faceAccessoryId rejected")
	_check(JSON.stringify(draft.get_draft_recipe()) == snap_before, "Zero mutation on invalid 8-axis inputs")
	_check(draft.get_undo_depth() == undo_before, "Zero undo pollution on invalid 8-axis inputs")

	# Undo / Redo / Cancel / Confirm round-trip
	studio.open_customizer(null, "player_hero", null, initial, "creation", _commit_capture.bind(commits))
	studio.select_eye_shape("deep_hooded_03")
	studio.select_nose_style("veteran_ridge_06")
	studio.select_mouth_style("slight_smirk_04")
	studio.select_face_accessory("acc_tinker_goggles_01")
	_check(draft.get_undo_depth() == 4, "4 edits => undo_depth == 4")
	studio.undo_edit()
	_check(draft.get_draft_recipe().get("faceAccessoryId", "ERR") == null, "Undo reverts faceAccessoryId")
	studio.redo_edit()
	_check(str(draft.get_draft_recipe().get("faceAccessoryId", "")) == "acc_tinker_goggles_01", "Redo restores faceAccessoryId")
	var conf := studio.confirm_changes("cmd_w71_confirm")
	_check(bool(conf.get("ok", false)) and commits.size() == 1, "Confirm emits committed recipe")
	var committed_rec: Dictionary = commits[0]
	_check(str(committed_rec.get("eyeShapeId", "")) == "deep_hooded_03", "Committed eyeShapeId preserved")
	_check(str(committed_rec.get("noseStyleId", "")) == "veteran_ridge_06", "Committed noseStyleId preserved")
	_check(str(committed_rec.get("mouthStyleId", "")) == "slight_smirk_04", "Committed mouthStyleId preserved")
	_check(str(committed_rec.get("faceAccessoryId", "")) == "acc_tinker_goggles_01", "Committed faceAccessoryId preserved")

	# Mirror mode allows 8-axis cosmetic edits while locking identity
	studio.open_customizer(null, "player_hero", null, committed_rec, "mirror", _commit_capture.bind(commits))
	_check(bool(studio.select_nose_style("long_refined_05").get("ok", false)), "Mirror mode allows noseStyleId")
	_check(bool(studio.select_face_accessory("acc_forehead_chain_01").get("ok", false)), "Mirror mode allows faceAccessoryId")
	_check(draft.mirror_identity_intact(), "Mirror identity stays intact after 8-axis edits")
	_check(not bool(studio.select_race("c2_rc_race_wood_elf").get("ok", true)), "Mirror mode blocks race change")
	studio.cancel_changes()

	# Save adapter backward compatibility + 8-axis validation
	var adapter := CharacterSaveAdapter.new()
	var legacy_rec := committed_rec.duplicate(true)
	legacy_rec.erase("eyeShapeId")
	legacy_rec.erase("noseStyleId")
	legacy_rec.erase("mouthStyleId")
	legacy_rec.erase("faceAccessoryId")
	_check(bool(adapter.validate_appearance_recipe(legacy_rec).get("ok", false)), "Save adapter accepts legacy recipe omitting 4 optional fields")
	_check(bool(adapter.validate_appearance_recipe(committed_rec).get("ok", false)), "Save adapter accepts full 8-axis recipe")
	var norm_legacy := CharacterSaveAdapter.normalize_8axis_recipe_fields(legacy_rec)
	_check(str(norm_legacy.get("eyeShapeId", "")) == "almond_neutral_01", "Legacy eyeShapeId defaults cleanly")
	_check(str(norm_legacy.get("noseStyleId", "")) == "straight_classic_01", "Legacy noseStyleId defaults cleanly")
	_check(str(norm_legacy.get("mouthStyleId", "")) == "balanced_neutral_01", "Legacy mouthStyleId defaults cleanly")
	_check(norm_legacy.get("faceAccessoryId", "ERR") == null, "Legacy faceAccessoryId defaults to null")
	var bad_rec := committed_rec.duplicate(true)
	bad_rec["noseStyleId"] = "nonexistent_nose"
	_check(not bool(adapter.validate_appearance_recipe(bad_rec).get("ok", true)), "Save adapter rejects unknown noseStyleId")

	# NPC Appearance Presenter deterministic 8-axis crowd diversity
	var presenter_a := NpcAppearancePresenter.new()
	var presenter_b := NpcAppearancePresenter.new()
	var crowd: Array[Dictionary] = []
	for i: int in range(36):
		crowd.append({
			"id": "w71_npc_%02d" % i,
			"culture_id": "steppe_nomad" if i >= 24 else "freeport",
			"role": "civilian" if i % 3 == 0 else ("merchant" if i % 3 == 1 else "scout"),
		})
	var crowd_rev := crowd.duplicate(true)
	crowd_rev.reverse()
	var ids_a := presenter_a.resolve_settlement_identities(crowd, 20261226)
	var ids_b := presenter_b.resolve_settlement_identities(crowd_rev, 20261226)
	var eye_set := {}
	var nose_set := {}
	var mouth_set := {}
	var acc_set := {}
	var sig_ok := true
	for sp: Dictionary in crowd:
		var nid := str(sp["id"])
		var ra: Dictionary = ids_a[nid]
		var rb: Dictionary = ids_b[nid]
		if str(ra.get("visual_signature", "")) != str(rb.get("visual_signature", "")):
			sig_ok = false
		eye_set[str(ra.get("eye_shape_id", ""))] = true
		nose_set[str(ra.get("nose_style_id", ""))] = true
		mouth_set[str(ra.get("mouth_style_id", ""))] = true
		var acc_id := str(ra.get("face_accessory_3d_id", ""))
		if not acc_id.is_empty():
			acc_set[acc_id] = true
	_check(sig_ok, "NPC 8-axis resolution is strictly order-invariant")
	_check(eye_set.size() >= 4, "NPC crowd spans >= 4 eye shapes", "got=%d" % eye_set.size())
	_check(nose_set.size() >= 4, "NPC crowd spans >= 4 nose styles", "got=%d" % nose_set.size())
	_check(mouth_set.size() >= 4, "NPC crowd spans >= 4 mouth styles", "got=%d" % mouth_set.size())
	_check(acc_set.size() >= 2, "NPC crowd includes >= 2 distinct 3D face accessories", "got=%d" % acc_set.size())

	# V7 Hybrid Option-3 Orthogonal NPC Combinatorics verification across 36-NPC crowd
	var o3_sig_ok := true
	var o3_fields_ok := true
	var o3_sig_set := {}
	var o3_hair_set := {}
	var o3_eye_set := {}
	var o3_iris_set := {}
	var o3_brow_set := {}
	var o3_nose_set := {}
	var o3_mouth_set := {}
	var has_pixel_eye := false
	var has_balanced_narrow_rpg_eye := false
	for sp: Dictionary in crowd:
		var nid := str(sp["id"])
		var ra: Dictionary = ids_a[nid]
		var rb: Dictionary = ids_b[nid]
		var o3a: Variant = ra.get("option3_presets", null)
		var o3_siga := str(ra.get("option3_signature", ""))
		var o3_sigb := str(rb.get("option3_signature", ""))
		var ver_a := str(ra.get("v7_style_version", ""))
		if not (o3a is Dictionary) or (o3a as Dictionary).is_empty() or o3_siga.is_empty() or ver_a != "v7_hybrid_final_v1":
			o3_fields_ok = false
		if o3_siga != o3_sigb:
			o3_sig_ok = false
		o3_sig_set[o3_siga] = true
		if o3a is Dictionary:
			var p: Dictionary = o3a as Dictionary
			var hid := str(p.get("hairstyleId", ""))
			var eid := str(p.get("eyeShapeId", ""))
			var iid := str(p.get("irisColorId", ""))
			var brid := str(p.get("eyebrowId", ""))
			var nid_o3 := str(p.get("noseStyleId", ""))
			var mid := str(p.get("mouthStyleId", ""))
			if not hid.is_empty():
				o3_hair_set[hid] = true
			if not eid.is_empty():
				o3_eye_set[eid] = true
				if eid.begins_with("pixel_"):
					has_pixel_eye = true
				else:
					has_balanced_narrow_rpg_eye = true
			if not iid.is_empty():
				o3_iris_set[iid] = true
			if not brid.is_empty():
				o3_brow_set[brid] = true
			if not nid_o3.is_empty():
				o3_nose_set[nid_o3] = true
			if not mid.is_empty():
				o3_mouth_set[mid] = true
	_check(o3_fields_ok, "Every NPC identity carries option3_presets, option3_signature, and v7_style_version == v7_hybrid_final_v1")
	_check(o3_sig_ok, "NPC Option-3 option3_signature is strictly order-invariant")
	_check(o3_sig_set.size() >= 34, "36-NPC crowd achieves >= 34/36 unique option3_signature", "got=%d/36" % o3_sig_set.size())
	_check(o3_hair_set.size() >= 8, "36-NPC crowd covers >= 8 Option-3 hairstyles", "got=%d" % o3_hair_set.size())
	_check(o3_eye_set.size() >= 6, "36-NPC crowd covers >= 6 Option-3 eye styles", "got=%d" % o3_eye_set.size())
	_check(has_pixel_eye and has_balanced_narrow_rpg_eye, "36-NPC crowd spans both pixel and balanced/narrow/RPG eye styles")
	_check(o3_iris_set.size() >= 6, "36-NPC crowd covers >= 6 Option-3 iris colors", "got=%d" % o3_iris_set.size())
	_check(o3_brow_set.size() >= 5, "36-NPC crowd covers >= 5 Option-3 eyebrows", "got=%d" % o3_brow_set.size())
	_check(o3_nose_set.size() >= 5, "36-NPC crowd covers >= 5 Option-3 noses", "got=%d" % o3_nose_set.size())
	_check(o3_mouth_set.size() >= 5, "36-NPC crowd covers >= 5 Option-3 mouths", "got=%d" % o3_mouth_set.size())

	var npc_preview := presenter_a.build_npc_option3_cosmetic_preview(ids_a["w71_npc_00"])
	_check(bool(npc_preview.get("ok", false)), "build_npc_option3_cosmetic_preview succeeds for w71_npc_00", str(npc_preview.get("error", "")))
	_check(str(npc_preview.get("face_style", "")) == "v7_option3", "NPC Option-3 preview face_style == v7_option3")
	_check(not bool(npc_preview.get("uses_sphere_mesh", true)), "NPC Option-3 preview uses_sphere_mesh == false")
	var preview_parts: Dictionary = npc_preview.get("parts", {}) as Dictionary
	var preview_face: Variant = preview_parts.get("face", {})
	_check(preview_face is Dictionary and not (preview_face as Dictionary).is_empty(), "NPC Option-3 preview builds non-empty parts.face")

	# Teardown and orphan leak verification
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
		printerr("FAIL headless_character_customizer_8axis passed=%d failed=%d leaked_orphans=%d" % [_passed, _failed, leaked_orphans])
		quit(1)
	else:
		print("PASS headless_character_customizer_8axis checks=%d failed=0 leaked_orphans=%d" % [_passed, leaked_orphans])
		quit(0)
