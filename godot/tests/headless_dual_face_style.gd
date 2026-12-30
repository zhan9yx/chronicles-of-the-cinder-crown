extends SceneTree

## Reconciled Headless Verification Suite:
## Live canonical `v7_option3` single-style unification (`teardown_v7_option3`)
## alongside retained baked dual-style catalog (`sculpted_c3` + `planar_noir`)
## and lossless legacy save migration across:
##   - `studio_parts_v1.json` (347 sculpted_c3 + 361 planar_noir = 708 baked parts)
##   - Retired Studio toggle UI and fail-closed `select_face_style()` enforcement
##   - All 17 playable races (including all 5 split non-humanoid species)
##   - Baked catalog `prepare()` parity for both `sculpted_c3` and `planar_noir`
##   - All 8 customization axes mapped to Option-3 and preserved across retired calls
##   - Save adapter legacy migration (`sculpted_c3`, `planar_noir`, `option_a`, `option_b`)
##     and Rust hub boundary projection (`sanitize_recipe_for_rust_hub`)
##   - NPC presenter canonical `v7_option3` enforcement and zero orphan leaks
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_dual_face_style.gd

const CUSTOMIZER_SCENE := preload("res://scenes/character_customizer.tscn")
const Cosmetics := preload("res://scripts/studio_stage_cosmetics.gd")
const CANONICAL_STYLE_ID := "teardown_v7_option3"
const CANONICAL_FACE_STYLE := "v7_option3"
const SPLIT_SPECIES := [
	"c2_rc_race_dawn_aasimar",
	"c2_rc_race_cinder_tiefling",
	"c2_rc_race_ancient_dragonborn",
	"c2_rc_race_astral_bladekin",
	"c2_rc_race_sporelight_myconid_kin",
]
const LEGACY_STYLES := [
	"sculpted_c3",
	"planar_noir",
	"option_a",
	"option_b",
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


func _commit_capture(draft: AppearanceDraftController, _cmd_id: String, out: Array) -> Dictionary:
	var rec := draft.get_commit_recipe()
	out.append(rec)
	return {"ok": true, "committed_revision": draft.committed_revision + 1, "recipe": rec}


func _run_suite() -> void:
	await process_frame
	var orphan_baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	# Retained baked dual-style catalog and canonical V7 style metadata
	_check(Cosmetics.part_keys().size() == 347, "sculpted_c3 catalog exposes 347 parts")
	_check(Cosmetics.style_part_keys("planar_noir").size() == 361, "planar_noir catalog exposes 361 parts")
	_check(Cosmetics.supported_face_styles() == ["sculpted_c3", "planar_noir"], "Baked legacy face styles remain advertised")
	_check(Cosmetics.all_face_styles() == ["v7_option3", "sculpted_c3", "planar_noir"], "All face styles include v7_option3 plus legacy bake styles")
	_check(Cosmetics.V7_OPTION3_STYLE == CANONICAL_FACE_STYLE, "Cosmetics canonical style constant matches v7_option3")
	_check(Cosmetics.is_v7_option3(CANONICAL_FACE_STYLE) and not Cosmetics.is_v7_option3("planar_noir"), "Cosmetics.is_v7_option3 distinguishes canonical style")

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
	_check(str(initial.get("faceStyle", "")) == "sculpted_c3", "Frozen draft default faceStyle remains sculpted_c3")
	var open_res := studio.open_customizer(null, "player_hero", null, initial, "creation", _commit_capture.bind(commits))
	_check(bool(open_res.get("ok", false)), "open_customizer succeeds")
	await process_frame

	var stage := studio.get_studio_stage()
	var rig := studio.get_preview_rig()

	# Live Studio boots directly into canonical single-style v7_option3
	var studio_state := studio.get_studio_state()
	_check(str(studio_state.get("face_style", "")) == CANONICAL_FACE_STYLE, "Studio state reports canonical v7_option3")
	_check(str(studio_state.get("style_id", "")) == CANONICAL_STYLE_ID, "Studio state reports teardown_v7_option3")
	_check(bool(studio_state.get("canonical_v7", false)), "Studio state marks canonical_v7 true")
	_check(int(studio_state.get("legacy_version_toggles", -1)) == 0, "Studio exposes zero legacy version toggles")
	_check(str(stage.call("snapshot").get("face_style", "")) == CANONICAL_FACE_STYLE, "Stage snapshot reports v7_option3 on open")
	_check(str(rig.get_meta("preview_face_style", "")) == CANONICAL_FACE_STYLE, "Rig metadata reports v7_option3")

	# Legacy UI toggle buttons are retired from Studio chrome and Face tab
	_check(studio.find_child("Style_planar_noir", true, false) == null, "Top bar Style_planar_noir button retired")
	_check(studio.find_child("Style_sculpted_c3", true, false) == null, "Top bar Style_sculpted_c3 button retired")
	studio.select_tab("face")
	await process_frame
	_check(studio.find_child("FaceStyle_sculpted_c3", true, false) == null, "Face tab FaceStyle_sculpted_c3 button retired")
	_check(studio.find_child("FaceStyle_planar_noir", true, false) == null, "Face tab FaceStyle_planar_noir button retired")

	# select_face_style accepts canonical IDs and rejects retired/unknown styles
	var sel_v7 := studio.select_face_style(CANONICAL_FACE_STYLE)
	_check(bool(sel_v7.get("ok", false)) and str(sel_v7.get("face_style", "")) == CANONICAL_FACE_STYLE, "select_face_style accepts v7_option3")
	var sel_sid := studio.select_face_style(CANONICAL_STYLE_ID)
	_check(bool(sel_sid.get("ok", false)) and str(sel_sid.get("style_id", "")) == CANONICAL_STYLE_ID, "select_face_style accepts teardown_v7_option3")
	for retired_id: String in ["planar_noir", "sculpted_c3", "invalid_face_style"]:
		var rej := studio.select_face_style(retired_id)
		_check(not bool(rej.get("ok", true)), "select_face_style rejects retired/unknown style " + retired_id)
		_check(str(rej.get("code", "")) == "legacy_face_style_retired", "Rejection code is legacy_face_style_retired for " + retired_id)
		_check(str(rej.get("active_face_style", "")) == CANONICAL_FACE_STYLE, "Active style remains v7_option3 after " + retired_id)
	_check(studio.get_active_face_style() == CANONICAL_FACE_STYLE, "Studio active face style remains v7_option3")

	# Face tab 8-axis edits map to Option-3 and survive rejected legacy style calls
	studio.select_face_preset("coastal_angular_07")
	studio.select_eye_shape("phoenix_upturned_02")
	studio.select_nose_style("aquiline_bridge_02")
	studio.select_mouth_style("slight_smirk_04")
	studio.select_face_accessory("acc_monocle_brass_01")
	_check(not bool(studio.select_face_style("planar_noir").get("ok", true)), "Retired planar_noir call rejected after 8-axis edits")
	_check(not bool(studio.select_face_style("sculpted_c3").get("ok", true)), "Retired sculpted_c3 call rejected after 8-axis edits")
	await process_frame
	var cur_draft := draft.get_draft_recipe()
	_check(str(cur_draft.get("eyeShapeId", "")) == "phoenix_upturned_02", "eyeShapeId preserved on retired style calls")
	_check(str(cur_draft.get("noseStyleId", "")) == "aquiline_bridge_02", "noseStyleId preserved on retired style calls")
	_check(str(cur_draft.get("mouthStyleId", "")) == "slight_smirk_04", "mouthStyleId preserved on retired style calls")
	_check(str(cur_draft.get("faceAccessoryId", "")) == "acc_monocle_brass_01", "faceAccessoryId preserved on retired style calls")
	var eff_v7 := studio.get_effective_v7_recipe()
	var o3: Dictionary = eff_v7.get("option3Presets", {}) as Dictionary
	_check(str(eff_v7.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Effective V7 recipe locks faceStyle to v7_option3")
	_check(str(eff_v7.get("styleId", "")) == CANONICAL_STYLE_ID, "Effective V7 recipe locks styleId to teardown_v7_option3")
	_check(str(o3.get("faceShapeId", "")) == "angular_heroic", "coastal_angular_07 maps to angular_heroic")
	_check(str(o3.get("eyeShapeId", "")) == "fox_slanted_4x2", "phoenix_upturned_02 maps to fox_slanted_4x2")
	_check(str(o3.get("noseStyleId", "")) == "aquiline_ridged", "aquiline_bridge_02 maps to aquiline_ridged")
	_check(str(o3.get("mouthStyleId", "")) == "smirk_corner", "slight_smirk_04 maps to smirk_corner")

	# All 17 playable races (including all 5 split species):
	# (a) Baked catalog prepare() stays healthy for sculpted_c3 and planar_noir
	# (b) Live stage.apply_recipe() always renders canonical v7_option3
	var legacy_cos := Cosmetics.new()
	for race_opt: Dictionary in draft.get_race_options():
		var rid := str(race_opt["id"])
		for style_id: String in ["sculpted_c3", "planar_noir"]:
			var sample := draft.build_default_recipe_for_race(rid, "player_hero", 1)
			sample["faceStyle"] = style_id
			var prep: Dictionary = legacy_cos.prepare(sample)
			_check(bool(prep.get("ok", false)), "Baked catalog prepares %s in %s" % [rid, style_id], str(prep))
			_check(str(prep.get("face_style", "")) == style_id, "Baked prepare face_style == %s for %s" % [style_id, rid])
			if style_id == "planar_noir":
				var pkeys: Dictionary = prep.get("keys", {}) as Dictionary
				if rid == "c2_rc_race_ancient_dragonborn":
					_check(str(pkeys.get("face", "")).begins_with("planar_noir::species/dragonborn_head"), "Dragonborn planar_noir routes baked head override")
				elif rid == "c2_rc_race_sporelight_myconid_kin":
					_check(str(pkeys.get("face", "")).begins_with("planar_noir::species/myconid_head"), "Myconid planar_noir routes baked head override")
					_check(str(pkeys.get("ears", "")) == "planar_noir::species/myconid_cap", "Myconid planar_noir routes baked cap override")
				elif rid == "c2_rc_race_cinder_tiefling":
					_check(str(pkeys.get("ears", "")) == "planar_noir::species/tiefling_horns_ears", "Tiefling planar_noir routes baked horns override")
				elif rid == "c2_rc_race_astral_bladekin":
					_check(str(pkeys.get("species_crest", "")) == "planar_noir::species/bladekin_crest", "Bladekin planar_noir routes baked crest override")
				elif rid == "c2_rc_race_dawn_aasimar":
					_check(str(pkeys.get("species_crest", "")) == "planar_noir::species/aasimar_halo", "Aasimar planar_noir routes baked halo override")

			var applied: Dictionary = stage.call("apply_recipe", sample)
			_check(bool(applied.get("ok", false)), "Race %s renders cleanly onto live v7_option3 from %s input" % [rid, style_id], str(applied))
			_check(str(applied.get("face_style", "")) == CANONICAL_FACE_STYLE, "Live receipt face_style == v7_option3 for %s (%s input)" % [rid, style_id])
			_check(str(applied.get("style_id", "")) == CANONICAL_STYLE_ID, "Live receipt style_id == teardown_v7_option3 for %s" % rid)
			_check(bool(applied.get("canonical_v7", false)), "Live receipt canonical_v7 true for %s" % rid)
			_check(not bool(applied.get("legacy_fallback_active", true)), "Live receipt legacy_fallback_active false for %s" % rid)
			_check(bool(applied.get("split_species", false)) == (rid in SPLIT_SPECIES), "Live receipt split_species matches for %s" % rid)
			_check(str(rig.get_meta("preview_face_style", "")) == CANONICAL_FACE_STYLE, "Rig metadata stays v7_option3 for %s (%s input)" % [rid, style_id])
	legacy_cos._meshes.clear()

	# Frozen draft layer keeps fail-closed dual catalog validation for Rust v2 boundary
	var snap_before := JSON.stringify(draft.get_draft_recipe())
	_check(not bool(draft.set_face_style("invalid_face_style").get("ok", true)), "Draft rejects unknown faceStyle")
	_check(JSON.stringify(draft.get_draft_recipe()) == snap_before, "Zero mutation on invalid faceStyle")
	_check(bool(draft.set_face_style("planar_noir").get("ok", false)), "Draft layer still accepts planar_noir for legacy parity")
	_check(str(studio.get_studio_state().get("face_style", "")) == CANONICAL_FACE_STYLE, "Studio stays locked to v7_option3 despite draft legacy value")
	_check(bool(draft.set_face_style("sculpted_c3").get("ok", false)), "Draft layer restores sculpted_c3")

	# Confirm persists canonical v7_option3 on committed recipe while callback payload stays sculpted_c3
	var conf := studio.confirm_changes("cmd_w92_confirm")
	_check(bool(conf.get("ok", false)) and commits.size() == 1, "Confirm emits committed recipe")
	_check(str(conf.get("face_style", "")) == CANONICAL_FACE_STYLE, "Confirm receipt reports v7_option3")
	_check(str(conf.get("style_id", "")) == CANONICAL_STYLE_ID, "Confirm receipt reports teardown_v7_option3")
	var committed_v7: Dictionary = conf.get("recipe", {}) as Dictionary
	_check(str(committed_v7.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Committed recipe persists canonical v7_option3")
	_check(str(committed_v7.get("styleId", "")) == CANONICAL_STYLE_ID, "Committed recipe persists teardown_v7_option3")
	var raw_draft_commit: Dictionary = commits[0] as Dictionary
	_check(str(raw_draft_commit.get("faceStyle", "")) == "sculpted_c3", "Draft callback preserves frozen Rust v2 default sculpted_c3")

	# Save adapter validation, lossless legacy migration, and Rust hub boundary projection
	var adapter := CharacterSaveAdapter.new()
	_check(bool(adapter.validate_appearance_recipe(committed_v7).get("ok", false)), "Save adapter validates v7_option3 recipe")

	var legacy_missing := committed_v7.duplicate(true)
	legacy_missing.erase("faceStyle")
	_check(bool(adapter.validate_appearance_recipe(legacy_missing).get("ok", false)), "Save adapter accepts legacy recipe without faceStyle")
	var norm_missing := CharacterSaveAdapter.normalize_8axis_recipe_fields(legacy_missing)
	_check(str(norm_missing.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Missing faceStyle migrates to v7_option3")
	_check(str(norm_missing.get("styleId", "")) == CANONICAL_STYLE_ID, "Missing faceStyle migration sets teardown_v7_option3")

	for legacy_style: String in LEGACY_STYLES:
		var legacy_rec := committed_v7.duplicate(true)
		legacy_rec["faceStyle"] = legacy_style
		_check(bool(adapter.validate_appearance_recipe(legacy_rec).get("ok", false)), "Save adapter accepts legacy faceStyle " + legacy_style)
		var norm_rec := CharacterSaveAdapter.normalize_8axis_recipe_fields(legacy_rec)
		_check(str(norm_rec.get("faceStyle", "")) == CANONICAL_FACE_STYLE, "Legacy %s migrates to v7_option3" % legacy_style)
		_check(str(norm_rec.get("styleId", "")) == CANONICAL_STYLE_ID, "Legacy %s migration sets teardown_v7_option3" % legacy_style)

	var bad_rec := committed_v7.duplicate(true)
	bad_rec["faceStyle"] = "anime_style_99"
	var bad_res := adapter.validate_appearance_recipe(bad_rec)
	_check(not bool(bad_res.get("ok", true)), "Save adapter rejects invalid faceStyle")
	_check(str(bad_res.get("code", "")) == "invalid_face_style", "Save adapter returns invalid_face_style code")

	var rust_proj := CharacterSaveAdapter.sanitize_recipe_for_rust_hub(committed_v7)
	_check(str(rust_proj.get("faceStyle", "")) == "sculpted_c3", "Rust hub projection sanitizes v7_option3 to sculpted_c3")

	# NPC Appearance Presenter enforces canonical v7_option3
	var presenter := NpcAppearancePresenter.new()
	_check(presenter.get_default_face_style() == CANONICAL_FACE_STYLE, "NPC presenter defaults to v7_option3")
	_check(presenter.set_default_face_style(CANONICAL_FACE_STYLE), "NPC presenter accepts v7_option3")
	_check(not presenter.set_default_face_style("planar_noir"), "NPC presenter rejects retired planar_noir")
	_check(not presenter.set_default_face_style("sculpted_c3"), "NPC presenter rejects retired sculpted_c3")
	_check(not presenter.set_default_face_style("invalid_style"), "NPC presenter rejects unknown faceStyle")
	var npc_ids := presenter.resolve_settlement_identities([
		{"id": "w92_npc_01", "culture_id": "freeport", "role": "merchant"},
		{"id": "w92_npc_02", "culture_id": "freeport", "role": "guard", "face_style": "planar_noir"},
	], 20261226)
	_check(str((npc_ids["w92_npc_01"] as Dictionary).get("face_style", "")) == CANONICAL_FACE_STYLE, "NPC identity carries canonical v7_option3 face_style")
	_check(str((npc_ids["w92_npc_02"] as Dictionary).get("face_style", "")) == CANONICAL_FACE_STYLE, "NPC legacy face_style override normalizes to v7_option3")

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
