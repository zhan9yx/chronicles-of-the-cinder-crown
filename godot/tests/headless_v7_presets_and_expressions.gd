extends SceneTree

## V7-CHAR-2 Headless Acceptance Suite:
## Prototype v7 + Option 3 Hybrid Final Style System
## (1.25 cm, 34x38x34 canvas, 16x20 Option-B skull, 16 orthogonal eye styles,
## 24 fuller-volume Option-A hairstyles, 12 expressions, creature-style blink shutter).
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v7_presets_and_expressions.gd

const CUSTOMIZER_SCENE := preload("res://scenes/character_customizer.tscn")
const Cosmetics := preload("res://scripts/studio_stage_cosmetics.gd")
const FacialChannelsScript := preload("res://scripts/facial_channels.gd")

const EXPECTED_FACE_SHAPES := [
	"oval_balanced", "angular_heroic", "soft_round", "noble_slender",
	"square_sturdy", "heart_delicate", "elven_tapered", "broad_jaw",
]
const EXPECTED_HAIRSTYLES := [
	"short_crop", "tousled_bangs", "slick_back", "side_swept", "high_ponytail",
	"twin_tails", "braided_crown", "long_straight", "wavy_shoulder", "bob_cut",
	"raider_mohawk", "wild_mane", "elven_cascades", "dwarven_double_braid", "samurai_topknot",
	"half_up_ribbon", "textured_coils", "noble_curls", "ranger_shag", "clean_shaved",
	"low_side_braid", "double_buns", "undercut_quiff", "curtain_wolf",
]
const EXPECTED_BEARDS := [
	"none", "light_stubble", "trimmed_goatee", "short_full",
	"ranger_beard", "dwarven_twin_braid", "imperial_mustache", "sage_long",
]
const EXPECTED_EYEBROWS := [
	"pixel_dash", "thin_arch", "soft_straight", "sword_angled", "thick_bushy",
	"stern_low", "high_gentle", "feathered_curve", "short_compact", "faint_minimal",
	"split_scar", "expressive_curved",
]
const EXPECTED_EYE_SHAPES := [
	"pixel_dot_2x2", "pixel_tall_1x2", "pixel_narrow_3x1", "pixel_soft_3x2", "pixel_cheer_arc",
	"narrow_blade_4x1", "fox_slanted_4x2", "stoic_heavy_4x2", "weary_calm_4x2",
	"standard_almond_4x2", "noble_refined_4x2", "warm_gentle_4x2",
	"rpg_luminous_4x3", "round_bright_4x3", "vertical_slit_4x3", "arcane_glow_4x3",
]
const EXPECTED_NOSES := [
	"pixel_none_minimal", "pixel_dot", "button_upturned", "straight_classic", "aquiline_ridged",
	"broad_sturdy", "long_refined", "short_soft", "noble_sharp", "curved_hook",
]
const EXPECTED_MOUTHS := [
	"pixel_line", "pixel_tiny", "natural_thin", "full_sculpted", "gentle_smile",
	"stoic_flat", "smirk_corner", "tusked_fierce", "heart_cupid", "wide_warm",
]
const EXPECTED_EXPRESSIONS := [
	"neutral", "happy", "laugh", "angry", "determined", "surprised",
	"sad", "smirk", "fear", "sleepy", "talking", "blink_closed",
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
	for spath: String in [
		"res://scripts/facial_channels.gd",
		"res://scripts/studio_stage_cosmetics.gd",
		"res://scripts/character_customizer.gd",
		"res://scripts/studio_ui.gd",
	]:
		var src := FileAccess.get_file_as_string(spath)
		_check(not src.is_empty(), "Read source: " + spath)
		_check(not src.contains(" \u00b7 "), "Zero spaced middot in " + spath)
		_check(not _contains_unicode_emoji(src), "Zero emoji in " + spath)
	var ui_low := FileAccess.get_file_as_string("res://scripts/studio_ui.gd").to_lower()
	var cust_low := FileAccess.get_file_as_string("res://scripts/character_customizer.gd").to_lower()
	_check(not ui_low.contains("monospace") and not ui_low.contains("font_family: mono"), "Zero monospace in studio_ui.gd")
	_check(not cust_low.contains("monospace") and not cust_low.contains("font_family: mono"), "Zero monospace in character_customizer.gd")
	_check(not cust_low.contains("shadermaterial") and not cust_low.contains("gaussian_blur"), "Zero blur/shader reg in character_customizer.gd")
	var cos_src := FileAccess.get_file_as_string("res://scripts/studio_stage_cosmetics.gd")
	_check(not cos_src.contains("matte_voxel"), "Zero matte_voxel in studio_stage_cosmetics.gd")


func _run_suite() -> void:
	await process_frame
	var orphan_baseline := int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_verify_hygiene()

	# 1. Canonical V7 Hybrid Final Option-3 Catalog Counts & Completeness
	_check(Cosmetics.OPTION3_VOXEL_SIZE_M == 0.0125, "Option-3 voxel size locked to 1.25 cm (0.0125m)")
	_check(Cosmetics.OPTION3_FACE_SHAPES.size() == 8, "8 Option-3 face shapes", "got=%d" % Cosmetics.OPTION3_FACE_SHAPES.size())
	_check(Cosmetics.OPTION3_HAIRSTYLES.size() == 24, "24 Option-3 hairstyles", "got=%d" % Cosmetics.OPTION3_HAIRSTYLES.size())
	_check(Cosmetics.OPTION3_BEARDS.size() == 8, "8 Option-3 beards", "got=%d" % Cosmetics.OPTION3_BEARDS.size())
	_check(Cosmetics.OPTION3_HAIR_COLORS.size() == 16, "16 Option-3 hair colors", "got=%d" % Cosmetics.OPTION3_HAIR_COLORS.size())
	_check(Cosmetics.OPTION3_EYEBROWS.size() == 12, "12 Option-3 eyebrows", "got=%d" % Cosmetics.OPTION3_EYEBROWS.size())
	_check(Cosmetics.OPTION3_EYE_SHAPES.size() == 16, "16 Option-3 orthogonal eye styles", "got=%d" % Cosmetics.OPTION3_EYE_SHAPES.size())
	_check(Cosmetics.OPTION3_IRIS_COLORS.size() == 16, "16 Option-3 iris colors", "got=%d" % Cosmetics.OPTION3_IRIS_COLORS.size())
	_check(Cosmetics.OPTION3_NOSES.size() == 10, "10 Option-3 noses", "got=%d" % Cosmetics.OPTION3_NOSES.size())
	_check(Cosmetics.OPTION3_MOUTHS.size() == 10, "10 Option-3 mouths", "got=%d" % Cosmetics.OPTION3_MOUTHS.size())
	_check(Cosmetics.OPTION3_LIP_COLORS.size() == 12, "12 Option-3 lip colors", "got=%d" % Cosmetics.OPTION3_LIP_COLORS.size())
	_check(FacialChannelsScript.OPTION3_EXPRESSION_IDS.size() == 12, "12 Option-3 dynamic expressions", "got=%d" % FacialChannelsScript.OPTION3_EXPRESSION_IDS.size())

	for fid: String in EXPECTED_FACE_SHAPES:
		_check(Cosmetics.OPTION3_FACE_SHAPES.has(fid), "Face shape exists: " + fid)
	for hid: String in EXPECTED_HAIRSTYLES:
		_check(Cosmetics.OPTION3_HAIRSTYLES.has(hid), "Hairstyle exists: " + hid)
	for bid: String in EXPECTED_BEARDS:
		_check(Cosmetics.OPTION3_BEARDS.has(bid), "Beard exists: " + bid)
	for brid: String in EXPECTED_EYEBROWS:
		_check(Cosmetics.OPTION3_EYEBROWS.has(brid), "Eyebrow exists: " + brid)
	for eid: String in EXPECTED_EYE_SHAPES:
		_check(Cosmetics.OPTION3_EYE_SHAPES.has(eid), "Eye style exists: " + eid)
	for nid: String in EXPECTED_NOSES:
		_check(Cosmetics.OPTION3_NOSES.has(nid), "Nose exists: " + nid)
	for mid: String in EXPECTED_MOUTHS:
		_check(Cosmetics.OPTION3_MOUTHS.has(mid), "Mouth exists: " + mid)

	# Default resolved canonical spec values
	var default_spec := Cosmetics.resolve_option3_spec({})
	_check(str(default_spec.get("eye_shape", "")) == "standard_almond_4x2", "Default resolved eyeShapeId is standard_almond_4x2", str(default_spec.get("eye_shape", "")))
	_check(str(default_spec.get("eyebrow", "")) == "soft_straight", "Default resolved eyebrowId is soft_straight", str(default_spec.get("eyebrow", "")))
	_check(str(default_spec.get("nose", "")) == "straight_classic", "Default resolved noseStyleId is straight_classic", str(default_spec.get("nose", "")))
	_check(str(default_spec.get("mouth", "")) == "natural_thin", "Default resolved mouthStyleId is natural_thin", str(default_spec.get("mouth", "")))

	# 2. FacialChannels Option-3 12 expressions + creature-style live blink vs resting blink_closed
	for ex_id: String in EXPECTED_EXPRESSIONS:
		var s := FacialChannelsScript.sample_option3_expression(ex_id, 0.25, 0.0)
		_check(str(s.get("expression", "")) == ex_id, "Expression sampled: " + ex_id)
		_check(int(s.get("orbital_socket_depth_vox", 0)) >= 1, "orbital_socket_depth_vox >= 1 for " + ex_id)
		_check(not bool(s.get("uses_sphere_mesh", true)), "No SphereMesh for " + ex_id)
		_check(str(s.get("catchlight_rule", "")) == "same_side_upper_left", "Same-side upper-left catchlight rule for " + ex_id)
		if ex_id == "blink_closed":
			_check(str(s.get("blink_mode", "")) == "closed_expression", "Resting blink_closed sets blink_mode == closed_expression", str(s.get("blink_mode", "")))
			_check(int(s.get("shutter_rows", 0)) == 3 and bool(s.get("catchlight_occluded", false)), "Resting blink_closed shutter=3 and catchlight occluded")
		else:
			_check(str(s.get("blink_mode", "")) == "open", "Open expression %s with blink_progress=0 sets blink_mode == open" % ex_id, str(s.get("blink_mode", "")))

	for stage_i in range(4):
		var bp := float(stage_i) / 3.0
		var bs := FacialChannelsScript.sample_option3_expression("neutral", 0.0, bp)
		_check(int(bs.get("blink_stage", -1)) == stage_i, "Blink stage %d exact" % stage_i)
		_check(bool(bs.get("catchlight_occluded", false)) == (stage_i >= 1), "Blink stage %d catchlight occlusion" % stage_i)
		if stage_i >= 1:
			_check(str(bs.get("blink_mode", "")) == "creature_shutter", "Live blink stage %d sets blink_mode == creature_shutter" % stage_i, str(bs.get("blink_mode", "")))
		else:
			_check(str(bs.get("blink_mode", "")) == "open", "Live blink stage 0 sets blink_mode == open", str(bs.get("blink_mode", "")))

	# 3. Mount CharacterCustomizer with EMPTY initial recipe -> defaults to v7_option3!
	var vp := SubViewport.new()
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)

	var studio: CharacterCustomizer = CUSTOMIZER_SCENE.instantiate() as CharacterCustomizer
	_check(studio != null, "character_customizer.tscn instantiates")
	vp.add_child(studio)
	await process_frame

	var open_res := studio.open_customizer(null, "player_v7", null, {}, "creation")
	_check(bool(open_res.get("ok", false)), "open_customizer default creation succeeds")
	await process_frame

	var stage := studio.get_studio_stage()
	var rig := studio.get_preview_rig()
	_check(studio.get_active_face_style() == "v7_option3", "Default face style is v7_option3")
	_check(str(studio.get_studio_state().get("face_style", "")) == "v7_option3", "Studio state reports v7_option3")
	_check(str(stage.call("snapshot").get("face_style", "")) == "v7_option3", "Stage snapshot reports v7_option3")
	_check(str(rig.get_meta("preview_face_style", "")) == "v7_option3", "Rig meta reports v7_option3")

	var o3_defaults := studio.get_option3_state()
	_check(str(o3_defaults.get("eyeShapeId", "")) == "standard_almond_4x2", "Studio default eyeShapeId is standard_almond_4x2", str(o3_defaults.get("eyeShapeId", "")))
	_check(str(o3_defaults.get("eyebrowId", "")) == "soft_straight", "Studio default eyebrowId is soft_straight", str(o3_defaults.get("eyebrowId", "")))
	_check(str(o3_defaults.get("noseStyleId", "")) == "straight_classic", "Studio default noseStyleId is straight_classic", str(o3_defaults.get("noseStyleId", "")))
	_check(str(o3_defaults.get("mouthStyleId", "")) == "natural_thin", "Studio default mouthStyleId is natural_thin", str(o3_defaults.get("mouthStyleId", "")))

	# 4. Responsive enclosure across all 4 viewport tiers with 12 expressions + 3 face styles
	for bounds: Vector2i in [Vector2i(1024, 576), Vector2i(1280, 720), Vector2i(1920, 1080), Vector2i(2560, 1440)]:
		vp.size = bounds
		studio.set_viewport_bounds(bounds)
		await process_frame
		var area := Rect2(Vector2.ZERO, bounds)
		for key: String in ["CameraAndLight", "PoseAndOutfit", "ExpressionRow", "ExpressionGrid", "PoseRow", "FooterBar", "Confirm"]:
			var ctrl := studio.find_child(key, true, false) as Control
			_check(is_instance_valid(ctrl) and area.encloses(ctrl.get_global_rect()), "Bounds %s encloses %s" % [str(bounds), key])
	vp.size = Vector2i(1280, 720)
	studio.set_viewport_bounds(Vector2(1280, 720))
	await process_frame

	# 5. Live Option-3 3D Mesh Sweeps across ALL presets, color palettes & legacy aliases
	for fid: String in EXPECTED_FACE_SHAPES:
		_check(bool(studio.select_face_preset(fid).get("ok", false)), "Live Option-3 face shape: " + fid)
	for hid: String in EXPECTED_HAIRSTYLES:
		_check(bool(studio.select_hairstyle(hid).get("ok", false)), "Live Option-3 hairstyle: " + hid)
	for bid: String in EXPECTED_BEARDS:
		_check(bool(studio.select_beard(bid).get("ok", false)), "Live Option-3 beard: " + bid)
	for brid: String in EXPECTED_EYEBROWS:
		_check(bool(studio.select_eyebrow(brid).get("ok", false)), "Live Option-3 eyebrow: " + brid)
	for eid: String in EXPECTED_EYE_SHAPES:
		_check(bool(studio.select_eye_shape(eid).get("ok", false)), "Live Option-3 eye style: " + eid)
	for nid: String in EXPECTED_NOSES:
		_check(bool(studio.select_nose_style(nid).get("ok", false)), "Live Option-3 nose: " + nid)
	for mid: String in EXPECTED_MOUTHS:
		_check(bool(studio.select_mouth_style(mid).get("ok", false)), "Live Option-3 mouth: " + mid)
	for hc: Dictionary in Cosmetics.OPTION3_HAIR_COLORS:
		_check(bool(studio.select_hair_color(str(hc["id"])).get("ok", false)), "Live Option-3 hair color: " + str(hc["id"]))
	for ic: Dictionary in Cosmetics.OPTION3_IRIS_COLORS:
		_check(bool(studio.select_eye_iris_color(str(ic["id"])).get("ok", false)), "Live Option-3 iris color: " + str(ic["id"]))
	for lc: Dictionary in Cosmetics.OPTION3_LIP_COLORS:
		_check(bool(studio.select_lip_color(str(lc["id"])).get("ok", false)), "Live Option-3 lip color: " + str(lc["id"]))

	# Legacy alias compatibility sweeps on live studio
	var alias_eye_1 := studio.select_eye_shape("heroic_almond")
	_check(bool(alias_eye_1.get("ok", false)) and str(studio.get_option3_state()["eyeShapeId"]) == "standard_almond_4x2", "Legacy alias heroic_almond -> standard_almond_4x2")
	var alias_nose := studio.select_nose_style("noble_aquiline")
	_check(bool(alias_nose.get("ok", false)) and str(studio.get_option3_state()["noseStyleId"]) == "aquiline_ridged", "Legacy alias noble_aquiline -> aquiline_ridged")
	var alias_eye_2 := studio.select_eye_shape("arcane_luminous")
	_check(bool(alias_eye_2.get("ok", false)) and str(studio.get_option3_state()["eyeShapeId"]) == "arcane_glow_4x3", "Legacy alias arcane_luminous -> arcane_glow_4x3")
	var alias_brow := studio.select_eyebrow("feathered_elven")
	_check(bool(alias_brow.get("ok", false)) and str(studio.get_option3_state()["eyebrowId"]) == "feathered_curve", "Legacy alias feathered_elven -> feathered_curve")

	# Verify live Option-3 face node has real voxel ArrayMesh segments (ZERO SphereMesh)
	studio.select_hairstyle("curtain_wolf")
	studio.select_beard("dwarven_twin_braid")
	await process_frame
	var face_part := rig.get_modular_part("face")
	_check(is_instance_valid(face_part) and face_part.get_child_count() >= 3, "Option-3 face mounts multi-channel voxel meshes")
	var sphere_count := 0
	var total_surfaces := 0
	for mi: MeshInstance3D in rig.find_children("*", "MeshInstance3D", true, false):
		if mi.mesh is SphereMesh:
			sphere_count += 1
		if mi.mesh != null:
			total_surfaces += mi.mesh.get_surface_count()
	_check(sphere_count == 0, "Zero SphereMesh anywhere on Option-3 rig")
	_check(total_surfaces >= 5, "Live Option-3 rig emits multi-channel ArrayMeshes")

	# 6. Live UI Tab + Canonical Option-3 Preset Button Verification
	studio.select_tab("face")
	await process_frame
	_press(studio, "Detail_features")
	await process_frame
	_press(studio, "Face_elven_tapered")
	_press(studio, "Nose_aquiline_ridged")
	_press(studio, "Mouth_gentle_smile")
	_press(studio, "Swatch_lipBase_rose_petal")
	_press(studio, "Detail_eyes")
	await process_frame
	_press(studio, "EyeShape_pixel_dot_2x2")
	_check(str(studio.get_option3_state()["eyeShapeId"]) == "pixel_dot_2x2", "UI selected pixel_dot_2x2")
	_press(studio, "EyeShape_arcane_glow_4x3")
	_press(studio, "Brows_feathered_curve")
	_press(studio, "Swatch_irisDark_sapphire_blue")
	_press(studio, "Detail_hair")
	await process_frame
	_press(studio, "Hair_double_buns")
	_check(str(studio.get_option3_state()["hairstyleId"]) == "double_buns", "UI selected double_buns")
	_press(studio, "Hair_high_ponytail")
	_press(studio, "Swatch_hairBase_chestnut_warm")
	_press(studio, "Beard_dwarven_twin_braid")

	var o3_final := studio.get_option3_state()
	_check(str(o3_final["faceShapeId"]) == "elven_tapered", "UI selected elven_tapered")
	_check(str(o3_final["hairstyleId"]) == "high_ponytail", "UI selected high_ponytail")
	_check(str(o3_final["beardId"]) == "dwarven_twin_braid", "UI selected dwarven_twin_braid")
	_check(str(o3_final["eyebrowId"]) == "feathered_curve", "UI selected feathered_curve")
	_check(str(o3_final["eyeShapeId"]) == "arcane_glow_4x3", "UI selected arcane_glow_4x3")
	_check(str(o3_final["noseStyleId"]) == "aquiline_ridged", "UI selected aquiline_ridged")
	_check(str(o3_final["mouthStyleId"]) == "gentle_smile", "UI selected gentle_smile")
	_check(str(o3_final["lipColorId"]) == "rose_petal", "UI selected rose_petal lip color")

	# 7. Live 12 Expressions via UI buttons + 4-stage blink sweep
	for ex_id: String in EXPECTED_EXPRESSIONS:
		_press(studio, "Expr_" + ex_id)
		_check(str(stage.call("snapshot").get("expression", "")) == ex_id, "UI expression active: " + ex_id)
	for b_stage in range(4):
		var bres := studio.set_preview_blink_stage(b_stage)
		_check(bool(bres.get("ok", false)) and int(bres.get("blink_stage", -1)) == b_stage, "Live blink stage %d ok" % b_stage)

	# 8. Teardown & zero orphan node leak check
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
		printerr("FAIL headless_v7_presets_and_expressions passed=%d failed=%d leaked_orphans=%d" % [_passed, _failed, leaked_orphans])
		quit(1)
	else:
		print("PASS headless_v7_presets_and_expressions checks=%d failed=0 leaked_orphans=%d" % [_passed, leaked_orphans])
		quit(0)
