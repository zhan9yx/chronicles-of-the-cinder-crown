extends SceneTree

## WP-AC27 Comprehensive Headless Verification Suite:
## Player Character Customizer UI (Freeport at Sundown Style, Undo/Redo/Reset/Cancel/Confirm)
##
## Run strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/character_customizer_v2.gd

const CUSTOMIZER_SCENE_PATH: String = "res://scenes/character_customizer.tscn"

const TEST_VIEWPORTS: Array[Vector2] = [
	Vector2(1280.0, 720.0),
	Vector2(1920.0, 1080.0),
	Vector2(2560.0, 1440.0),
]
const TEST_SCALES: Array[float] = [0.85, 1.0, 1.25]

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []


func _initialize() -> void:
	call_deferred("_run_suite")


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg: String = "%s%s" % [label, (" -> " + detail) if not detail.is_empty() else ""]
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _contains_unicode_emoji(text: String) -> bool:
	for i: int in range(text.length()):
		var cp: int = text.unicode_at(i)
		if (
			(cp >= 0x1F300 and cp <= 0x1FAFF)
			or (cp >= 0x2600 and cp <= 0x27BF)
			or cp == 0xFE0F
			or cp == 0x20E3
			or (cp >= 0x1F1E6 and cp <= 0x1F1FF)
		):
			return true
	return false


func _color_close(a: Color, b: Color, tol: float = 0.02) -> bool:
	return absf(a.r - b.r) <= tol and absf(a.g - b.g) <= tol and absf(a.b - b.b) <= tol


func _make_probe_mesh() -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var v0 := Vector3(-0.05, -0.05, 0.05)
	var v1 := Vector3(0.05, -0.05, 0.05)
	var v2 := Vector3(0.05, 0.05, 0.05)
	var v3 := Vector3(-0.05, 0.05, 0.05)
	st.set_color(Color.WHITE)
	st.add_vertex(v0)
	st.add_vertex(v1)
	st.add_vertex(v2)
	st.add_vertex(v0)
	st.add_vertex(v2)
	st.add_vertex(v3)
	st.generate_normals()
	return st.commit()


func _build_preview_actor(parent_node: Node) -> Dictionary:
	var host := Node3D.new()
	host.name = "CustomizerTestPreviewHost"
	parent_node.add_child(host)

	var rig := AvatarRig.new()
	rig.name = "CustomizerTestPreviewRig"
	host.add_child(rig)
	rig.initialize_rig_v2("standard", {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})

	for region: String in ["HEAD", "NECK", "CHEST", "BACK", "ABDOMEN", "PELVIS", "UPPER_ARM_L", "UPPER_ARM_R", "FOREARM_L", "FOREARM_R", "HAND_L", "HAND_R", "THIGH_L", "THIGH_R", "SHIN_L", "SHIN_R", "FOOT_L", "FOOT_R"]:
		var mi := MeshInstance3D.new()
		mi.name = "Probe_" + region
		mi.mesh = _make_probe_mesh()
		mi.set_meta("body_region", region)
		mi.set_meta("palette_channel", "skin_living")
		rig.add_child(mi)

	var assembler := CharacterAssembler.new()
	assembler.name = "CustomizerTestPreviewAssembler"
	host.add_child(assembler)
	assembler.bind_avatar(rig, null, "player_hero_preview")

	return {
		"host": host,
		"rig": rig,
		"assembler": assembler,
	}


func _verify_source_hygiene() -> void:
	var files: Array[String] = [
		"res://scripts/appearance_draft.gd",
		"res://scripts/character_customizer.gd",
		"res://scripts/seed_hud.gd",
		"res://scenes/character_customizer.tscn",
	]
	var bad_dot: String = " \u00b7 "
	for spath: String in files:
		var src: String = FileAccess.get_file_as_string(spath)
		_check(not src.is_empty(), "Hygiene audit read non-empty file: " + spath)
		var stripped: String = src.replace('raw.replace(" \\u00b7 ", "\\u00b7")', "")
		_check(not stripped.contains(bad_dot), "Zero spaced middle-dot in " + spath)
		_check(not _contains_unicode_emoji(src), "Zero Unicode emoji in " + spath)
		var lower: String = src.to_lower()
		_check(
			not lower.contains("backdrop_filter")
			and not lower.contains("backdrop-filter")
			and not lower.contains("gaussian_blur")
			and not lower.contains("shadermaterial"),
			"Zero blur/ShaderMaterial references in " + spath
		)


func _run_suite() -> void:
	await process_frame
	var orphan_baseline: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var render_objects_baseline: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))

	# -------------------------------------------------------------------------
	# 1. Source Hygiene & Scene + Catalog Loading
	# -------------------------------------------------------------------------
	_verify_source_hygiene()

	var packed: PackedScene = load(CUSTOMIZER_SCENE_PATH) as PackedScene
	_check(packed != null, "character_customizer.tscn loads as PackedScene")
	if packed == null:
		_finish_and_quit(orphan_baseline, render_objects_baseline)
		return

	var vp := SubViewport.new()
	vp.name = "CustomizerTestViewport"
	vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	vp.size = Vector2i(1280, 720)
	root.add_child(vp)

	var world_root := Node3D.new()
	world_root.name = "CustomizerTestWorld"
	root.add_child(world_root)

	var hub: Node = SeedSubsystemHub.attach_to_world(world_root)
	_check(hub != null, "SeedSubsystemHub attached cleanly")
	var init_hub_view: Dictionary = hub.call("get_character_appearance", "player_hero")
	_check(bool(init_hub_view.get("ok", false)), "SeedSubsystemHub.get_character_appearance('player_hero') succeeds", str(init_hub_view))

	var actor_ctx: Dictionary = _build_preview_actor(world_root)
	var rig: AvatarRig = actor_ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = actor_ctx["assembler"] as CharacterAssembler

	var customizer: CharacterCustomizer = packed.instantiate() as CharacterCustomizer
	_check(customizer != null, "character_customizer.tscn instantiates CharacterCustomizer")
	vp.add_child(customizer)
	await process_frame

	var draft: AppearanceDraftController = customizer.get_draft_controller()
	var cat: Dictionary = draft.get_catalog_summary()
	_check(bool(cat.get("loaded", false)), "All 5 character JSON catalogs loaded cleanly", str(cat))
	_check(int(cat.get("race_count", 0)) == 17, "body_profiles.json loaded 17 playable races", "got=%d" % int(cat.get("race_count", 0)))
	_check(int(cat.get("build_count", 0)) == 4, "body_profiles.json loaded 4 body builds", "got=%d" % int(cat.get("build_count", 0)))
	_check(int(cat.get("face_preset_count", 0)) == 6, "face_profiles.json loaded 6 face presets", "got=%d" % int(cat.get("face_preset_count", 0)))
	_check(int(cat.get("hairstyle_count", 0)) >= 7, "face_profiles.json loaded >= 7 hairstyles", "got=%d" % int(cat.get("hairstyle_count", 0)))
	_check(int(cat.get("eyebrow_count", 0)) == 5, "face_profiles.json loaded 5 eyebrows", "got=%d" % int(cat.get("eyebrow_count", 0)))
	_check(int(cat.get("beard_count", 0)) == 5, "face_profiles.json loaded 5 beards", "got=%d" % int(cat.get("beard_count", 0)))
	_check(int(cat.get("ear_horn_count", 0)) == 8, "face_profiles.json loaded 8 racial ear/horn attachments", "got=%d" % int(cat.get("ear_horn_count", 0)))
	_check(int(cat.get("tattoo_scar_count", 0)) == 6, "face_profiles.json loaded 6 tattoo/scar marks", "got=%d" % int(cat.get("tattoo_scar_count", 0)))
	_check(int(cat.get("skin_palette_count", 0)) >= 14, "palette_sets.json loaded skin palettes", "got=%d" % int(cat.get("skin_palette_count", 0)))
	_check(int(cat.get("hair_palette_count", 0)) >= 14, "palette_sets.json loaded hair palettes", "got=%d" % int(cat.get("hair_palette_count", 0)))
	_check(int(cat.get("iris_palette_count", 0)) >= 10, "palette_sets.json loaded eye iris palettes", "got=%d" % int(cat.get("iris_palette_count", 0)))

	# Open customizer bound to live hub & preview CharacterAssembler
	var open_res: Dictionary = customizer.open_customizer(hub, "player_hero", assembler)
	_check(bool(open_res.get("ok", false)), "open_customizer binds live hub and preview assembler", str(open_res))
	await process_frame

	# -------------------------------------------------------------------------
	# 2. Freeport at Sundown Visual Tokens & Responsive Layout Matrix
	# -------------------------------------------------------------------------
	var ui_meta: Dictionary = customizer.get_freeport_ui_metadata()
	_check(str(ui_meta.get("theme_id", "")) == "freeport_at_sundown_a8125030", "Freeport at Sundown theme_id matches")
	_check(str(ui_meta.get("shell_bg_hex", "")).to_lower() == "091c25", "ModalShell uses Freeport NIGHT #091c25", str(ui_meta))
	_check(str(ui_meta.get("paper_folio_hex", "")).to_lower() == "f1e6ca", "Control folio uses warm parchment #f1e6ca", str(ui_meta))
	_check(str(ui_meta.get("active_tab_hex", "")).to_lower() == "943826", "Active spine tab uses vermilion #943826", str(ui_meta))
	_check(str(ui_meta.get("confirm_ochre_hex", "")).to_lower() == "ffcf8c", "Confirm button uses apricot ochre #ffcf8c", str(ui_meta))
	_check((ui_meta.get("close_button_size", Vector2.ZERO) as Vector2) == Vector2(40.0, 40.0), "Close medallion is 40x40")
	_check(str(ui_meta.get("close_button_text", "")) == "×", "Close medallion is pure '×' (zero [Esc] clutter)")
	_check(int(ui_meta.get("blur_shader_count", -1)) == 0, "Zero blur shaders in CharacterCustomizer")

	var layout_ok: bool = true
	var layout_err: String = ""
	for res_v: Vector2 in TEST_VIEWPORTS:
		for sc: float in TEST_SCALES:
			var logical: Vector2 = res_v / sc
			vp.size = Vector2i(int(round(logical.x)), int(round(logical.y)))
			customizer.size = logical
			customizer.set_viewport_bounds(logical)
			for tab_id: String in ["body", "face", "palette", "wardrobe"]:
				customizer.select_tab(tab_id)
				await process_frame
				var mrect: Rect2 = customizer.get_modal_rect()
				if mrect.position.x < -1.0 or mrect.position.y < -1.0 or mrect.end.x > logical.x + 2.0 or mrect.end.y > logical.y + 2.0:
					layout_ok = false
					layout_err = "overflow tab=%s vp=%s sc=%.2f logical=%s rect=%s" % [tab_id, str(res_v), sc, str(logical), str(mrect)]
					break
			if not layout_ok:
				break
		if not layout_ok:
			break
	_check(layout_ok, "Zero viewport overflow across 3 resolutions x 3 scales x 4 tabs (36 layout combos)", layout_err)

	# Restore 1280x720 for functional verification
	vp.size = Vector2i(1280, 720)
	customizer.size = Vector2(1280.0, 720.0)
	customizer.set_viewport_bounds(Vector2(1280.0, 720.0))
	await process_frame

	# -------------------------------------------------------------------------
	# 3. Exercise EVERY Customization Axis + Live AvatarRig / CharacterAssembler
	# -------------------------------------------------------------------------
	# 3a. Race switching across multiple races
	for race_id: String in ["c2_rc_race_wood_elf", "c2_rc_race_copperanvil_shield_dwarf", "c2_rc_race_cinder_tiefling", "c2_rc_race_steppe_nomad_human"]:
		var rres: Dictionary = customizer.select_race(race_id)
		_check(bool(rres.get("ok", false)) and str(draft.get_draft_recipe().get("raceId", "")) == race_id, "Race switch succeeds: " + race_id, str(rres))

	# 3b. All 4 body builds (petite / standard / stout / tall)
	for build_id: String in ["petite", "standard", "stout", "tall"]:
		var bres: Dictionary = customizer.select_body_build(build_id)
		_check(bool(bres.get("ok", false)) and draft.draft_build_id == build_id, "Body build switch succeeds: " + build_id, str(bres))

	# 3c. Height slider across exact bounds [0.88..1.14]
	for h_val: float in [0.88, 1.00, 1.07, 1.14]:
		var hres: Dictionary = customizer.set_height_scale(h_val)
		var got_h: float = float(draft.get_draft_recipe().get("heightScale", 0.0))
		_check(bool(hres.get("ok", false)) and absf(got_h - h_val) < 0.002 and absf(rig.scale.y - h_val) < 0.002, "Height scale %.2f synced to draft & AvatarRig" % h_val, "got=%.3f rig_y=%.3f" % [got_h, rig.scale.y])

	# 3d. Body morphs within race bounds
	var morph_res: Dictionary = customizer.set_body_morphs(1080, 960, 1020, 1120)
	_check(bool(morph_res.get("ok", false)), "Body morphs update within race bounds", str(morph_res))

	# 3e. All 6 face presets
	for fopt: Dictionary in draft.get_face_preset_options():
		var fid: String = str(fopt["id"])
		var fres: Dictionary = customizer.select_face_preset(fid)
		_check(bool(fres.get("ok", false)) and str(draft.get_draft_recipe().get("facePresetId", "")) == fid, "Face preset succeeds: " + fid)

	# 3f. All 7 hairstyles
	for hopt: Dictionary in draft.get_hairstyle_options():
		var hid: String = str(hopt["id"])
		var hres2: Dictionary = customizer.select_hairstyle(hid)
		_check(bool(hres2.get("ok", false)) and str(draft.get_draft_recipe().get("hairstyleId", "")) == hid and rig.get_saved_hairstyle_id() == hid, "Hairstyle succeeds and syncs to AvatarRig: " + hid)

	# 3g. All 5 eyebrows
	for bropt: Dictionary in draft.get_eyebrow_options():
		var brid: String = str(bropt["id"])
		var brres: Dictionary = customizer.select_eyebrow(brid)
		_check(bool(brres.get("ok", false)) and str(draft.get_draft_recipe().get("eyebrowId", "")) == brid, "Eyebrow succeeds: " + brid)

	# 3h. All 5 beards + none
	for bdopt: Dictionary in draft.get_beard_options(true):
		var bdid: String = str(bdopt["id"])
		var bdres: Dictionary = customizer.select_beard(bdid)
		var expected_bd: Variant = null if bdid == "none" else bdid
		_check(bool(bdres.get("ok", false)) and draft.get_draft_recipe().get("beardId", "ERR") == expected_bd, "Beard option succeeds: " + bdid)
		if bdid == "none":
			_check(rig.get_modular_part("beard") == null, "Beard 'none' detaches modular beard node")
		else:
			_check(rig.get_modular_part("beard") != null, "Beard '%s' attaches modular beard node" % bdid)

	# 3i. All 8 racial ears/horns + none
	for eopt: Dictionary in draft.get_ear_horn_options(true):
		var eid: String = str(eopt["id"])
		var eres: Dictionary = customizer.select_ear_horn(eid)
		var expected_ear: Variant = null if eid == "none" else eid
		_check(bool(eres.get("ok", false)) and draft.get_draft_recipe().get("earHornAttachmentId", "ERR") == expected_ear, "Ear/horn option succeeds: " + eid)
		if eid.contains("horn"):
			_check(rig.get_modular_part("horn.L") != null and rig.get_modular_part("horn.R") != null, "Horn attachment mounts horn.L & horn.R: " + eid)
		elif eid != "none":
			_check(rig.get_modular_part("ear.L") != null and rig.get_modular_part("ear.R") != null, "Ear attachment mounts ear.L & ear.R: " + eid)

	# 3j. All 6 tattoo/scars + none
	for mopt: Dictionary in draft.get_tattoo_scar_options(true):
		var mid: String = str(mopt["id"])
		var mres: Dictionary = customizer.select_tattoo_scar(mid)
		var expected_m: Variant = null if mid == "none" else mid
		_check(bool(mres.get("ok", false)) and draft.get_draft_recipe().get("tattooScarId", "ERR") == expected_m, "Tattoo/scar option succeeds: " + mid)

	# 3k. Skin / Hair / Iris color palettes + live AvatarRig shader palette sync
	var sk_res: Dictionary = customizer.select_skin_color("skin_olive_05")
	var hr_res: Dictionary = customizer.select_hair_color("hair_copper_auburn")
	var ir_res: Dictionary = customizer.select_eye_iris_color("iris_harbor_blue")
	_check(bool(sk_res.get("ok", false)) and str(draft.get_draft_recipe().get("skinToneHex", "")) == "#cfa57d", "Skin color swatch updates draft recipe")
	_check(bool(hr_res.get("ok", false)) and str(draft.get_draft_recipe().get("hairColorHex", "")) == "#8f3c20", "Hair color swatch updates draft recipe")
	_check(bool(ir_res.get("ok", false)) and str(draft.get_draft_recipe().get("eyeIrisHex", "")) == "#2e5c99", "Eye iris swatch updates draft recipe")
	var rig_pal: Dictionary = rig.get_palette_channels()
	_check(_color_close(rig_pal.get("skin_living", Color.BLACK) as Color, Color("#cfa57d")), "Live AvatarRig skin_living palette updated")
	_check(_color_close(rig_pal.get("hair", Color.BLACK) as Color, Color("#8f3c20")), "Live AvatarRig hair palette updated")
	_check(_color_close(rig_pal.get("eye_iris", Color.BLACK) as Color, Color("#2e5c99")), "Live AvatarRig eye_iris palette updated")

	# 3l. Preview Wardrobe: Plan A Deel + Hat On/Off Hair Restoration + Plan B Falconer + Dye Palette
	customizer.select_hairstyle("steppe_braid_03")
	var outfit_a_res: Dictionary = customizer.select_preview_outfit("steppe_deel_a")
	var hat_on_res: Dictionary = customizer.set_preview_hat_visible(true)
	_check(bool(outfit_a_res.get("ok", false)) and bool(hat_on_res.get("ok", false)), "Preview Plan A Deel with hat ON succeeds")
	var hstate_hat_on: Dictionary = assembler.get_hair_coexistence_state()
	_check(str(hstate_hat_on.get("render_variant", "")) == "hair.under_hat", "Plan A hat ON transitions hair coexistence to hair.under_hat", str(hstate_hat_on))
	_check(str(hstate_hat_on.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Plan A hat ON preserves saved_hairstyle_id == steppe_braid_03")
	_check(assembler.get_mounted_records().has("preview_steppe_deel_hat_a"), "Plan A hat piece mounted in preview assembler")

	var hat_off_res: Dictionary = customizer.set_preview_hat_visible(false)
	_check(bool(hat_off_res.get("ok", false)), "Preview hat OFF toggle succeeds")
	var hstate_hat_off: Dictionary = assembler.get_hair_coexistence_state()
	_check(str(hstate_hat_off.get("render_variant", "")) == "hair.default", "Plan A hat OFF restores full hair.default", str(hstate_hat_off))
	_check(str(hstate_hat_off.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Plan A hat OFF preserves saved_hairstyle_id intact")
	_check(str(draft.get_draft_recipe().get("hairstyleId", "")) == "steppe_braid_03", "Hat toggle never mutates draft hairstyleId")
	_check(not assembler.get_mounted_records().has("preview_steppe_deel_hat_a"), "Plan A hat unmounted on hat OFF")

	var outfit_b_res: Dictionary = customizer.select_preview_outfit("steppe_falconer_b")
	var dye_res: Dictionary = customizer.select_preview_dye("steppe_crimson")
	_check(bool(outfit_b_res.get("ok", false)) and bool(dye_res.get("ok", false)), "Preview Plan B Falconer + steppe_crimson dye succeeds")
	_check(assembler.get_mounted_records().has("preview_steppe_falconer_brigandine_b"), "Plan B Falconer brigandine mounted in preview")
	_check(assembler.get_mounted_records().has("preview_steppe_falconer_cloak_b"), "Plan B Falconer cloak mounted in preview")
	var dye_pal: Dictionary = rig.get_palette_channels()
	_check(_color_close(dye_pal.get("cloth_primary", Color.BLACK) as Color, Color("#8c2c2c")), "Dye palette steppe_crimson updates preview cloth_primary")

	# Turntable, zoom & pose preview controls
	var yaw1: float = customizer.rotate_preview(45.0, false)
	_check(absf(yaw1 - 63.0) < 0.01, "Preview turntable rotates accurately")
	customizer.set_preview_zoom("face")
	customizer.set_preview_zoom("full")
	var pose_sword: Dictionary = customizer.set_preview_pose("1h_sword")
	_check(bool(pose_sword.get("ok", false)), "Preview pose 1h_sword executes via Motion v2", str(pose_sword))
	customizer.set_preview_pose("idle")

	# -------------------------------------------------------------------------
	# 4. Fail-Closed Validation Against JSON Bounds
	# -------------------------------------------------------------------------
	var snap_before_invalid: String = JSON.stringify(draft.get_draft_recipe())
	var undo_before_invalid: int = draft.get_undo_depth()

	_check(not bool(draft.set_race("race_nonexistent_bogus").get("ok", true)), "Invalid race rejected fail-closed")
	_check(not bool(draft.set_body_build("titan_invalid").get("ok", true)), "Invalid body build rejected fail-closed")
	_check(not bool(draft.set_height_scale(0.50).get("ok", true)), "Height below 0.88 rejected fail-closed")
	_check(not bool(draft.set_height_scale(1.45).get("ok", true)), "Height above 1.14 rejected fail-closed")
	_check(not bool(draft.set_height_scale(NAN).get("ok", true)), "Height NAN rejected fail-closed")
	_check(not bool(draft.set_body_morphs(400, 1000, 1000, 1000).get("ok", true)), "Out-of-bounds shoulder morph rejected fail-closed")
	_check(not bool(draft.set_face_preset("fake_face_99").get("ok", true)), "Unknown face preset rejected fail-closed")
	_check(not bool(draft.set_hairstyle("fake_hair_99").get("ok", true)), "Unknown hairstyle rejected fail-closed")
	_check(not bool(draft.set_eyebrow("fake_brow_99").get("ok", true)), "Unknown eyebrow rejected fail-closed")
	_check(not bool(draft.set_beard("fake_beard_99").get("ok", true)), "Unknown beard rejected fail-closed")
	_check(not bool(draft.set_ear_horn_attachment("fake_horn_99").get("ok", true)), "Unknown ear/horn rejected fail-closed")
	_check(not bool(draft.set_tattoo_scar("fake_mark_99").get("ok", true)), "Unknown tattoo/scar rejected fail-closed")
	_check(not bool(draft.set_skin_color("#ZZZZZZ").get("ok", true)), "Malformed skin hex rejected fail-closed")
	_check(not bool(draft.set_hair_color("#010203").get("ok", true)), "Uncatalogued hair hex rejected fail-closed")
	_check(not bool(draft.set_eye_iris_color("not_a_color").get("ok", true)), "Malformed iris color rejected fail-closed")
	_check(not bool(draft.set_preview_outfit("legendary_unowned_armor").get("ok", true)), "Unknown preview outfit rejected fail-closed")
	_check(not bool(draft.set_preview_dye_palette("neon_slop_dye").get("ok", true)), "Unknown dye palette rejected fail-closed")

	_check(JSON.stringify(draft.get_draft_recipe()) == snap_before_invalid, "Zero draft mutation after 17 fail-closed rejections")
	_check(draft.get_undo_depth() == undo_before_invalid, "Zero undo stack pollution after fail-closed rejections")

	# -------------------------------------------------------------------------
	# 5. Multi-Step Undo -> Redo -> Reset -> Cancel (Zero Committed Hub Mutation!)
	# -------------------------------------------------------------------------
	var hub_before_cancel: Dictionary = hub.call("get_character_appearance", "player_hero")
	var digest_before_cancel: String = str(hub_before_cancel.get("record_digest", ""))
	var rev_before_cancel: int = int(hub_before_cancel.get("appearance_revision", 0))

	customizer.open_customizer(hub, "player_hero", assembler)
	var committed_json_orig: String = JSON.stringify(draft.get_committed_recipe())
	_check(not draft.can_undo() and not draft.can_redo(), "Fresh customizer session starts with empty undo/redo stacks")

	customizer.select_face_preset("nordic_square_04")
	var after_step1_face: String = str(draft.get_draft_recipe().get("facePresetId", ""))
	customizer.select_hairstyle("topknot_bun_05")
	var after_step2_hair: String = str(draft.get_draft_recipe().get("hairstyleId", ""))
	customizer.set_height_scale(1.10)
	customizer.select_beard("full_ranger_03")
	_check(draft.get_undo_depth() == 4, "4 edits produce undo_depth == 4", "got=%d" % draft.get_undo_depth())

	# Undo 2 steps
	var u1: Dictionary = customizer.undo_edit()
	_check(bool(u1.get("ok", false)) and draft.get_draft_recipe().get("beardId", "ERR") != "full_ranger_03", "Undo step 1 reverts beard")
	var u2: Dictionary = customizer.undo_edit()
	_check(bool(u2.get("ok", false)) and absf(float(draft.get_draft_recipe().get("heightScale", 0.0)) - 1.10) > 0.01, "Undo step 2 reverts height")
	_check(str(draft.get_draft_recipe().get("hairstyleId", "")) == after_step2_hair, "Undo step 2 preserves step 2 hairstyle")
	_check(draft.get_redo_depth() == 2, "2 undos produce redo_depth == 2", "got=%d" % draft.get_redo_depth())

	# Redo 2 steps
	var rd1: Dictionary = customizer.redo_edit()
	var rd2: Dictionary = customizer.redo_edit()
	_check(bool(rd1.get("ok", false)) and bool(rd2.get("ok", false)), "Redo 2 steps succeeds")
	_check(str(draft.get_draft_recipe().get("beardId", "")) == "full_ranger_03", "Redo restores beard == full_ranger_03")
	_check(absf(float(draft.get_draft_recipe().get("heightScale", 0.0)) - 1.10) < 0.002, "Redo restores height == 1.10")

	# Reset to racial default (and verify Reset itself is undoable!)
	var rst: Dictionary = customizer.reset_to_default()
	_check(bool(rst.get("ok", false)), "Reset to racial default succeeds")
	_check(str(draft.get_draft_recipe().get("facePresetId", "")) == "steppe_heroic_01", "Reset restores steppe default facePresetId")
	_check(draft.get_draft_recipe().get("beardId", "ERR") == null, "Reset clears beard to racial default")
	var undo_rst: Dictionary = customizer.undo_edit()
	_check(bool(undo_rst.get("ok", false)) and str(draft.get_draft_recipe().get("beardId", "")) == "full_ranger_03" and str(draft.get_draft_recipe().get("facePresetId", "")) == after_step1_face, "Undo after Reset restores pre-reset draft")

	# Cancel -> bit-exact committed recipe restoration & ZERO mutation to hub!
	var cancel_res: Dictionary = customizer.cancel_changes()
	_check(bool(cancel_res.get("ok", false)), "Cancel succeeds cleanly")
	_check(JSON.stringify(draft.get_draft_recipe()) == committed_json_orig, "Cancel restores bit-exact committed_recipe")
	_check(not customizer.visible, "Cancel closes customizer overlay")

	var hub_after_cancel: Dictionary = hub.call("get_character_appearance", "player_hero")
	_check(int(hub_after_cancel.get("appearance_revision", -1)) == rev_before_cancel, "Cancel leaves authoritative appearance_revision untouched")
	_check(str(hub_after_cancel.get("record_digest", "")) == digest_before_cancel, "Cancel leaves authoritative record_digest bit-exact untouched")

	# -------------------------------------------------------------------------
	# 6. Atomic Confirm via SeedSubsystemHub + Preview-Only Wardrobe Inventory Guard
	# -------------------------------------------------------------------------
	var inv_before_confirm: int = int(hub_after_cancel.get("inventory_total_count", -1))
	var worn_before_confirm: int = int(hub_after_cancel.get("worn_item_count", -1))

	customizer.open_customizer(hub, "player_hero", assembler)
	customizer.select_race("c2_rc_race_wood_elf")
	customizer.select_body_build("tall")
	customizer.set_height_scale(1.12)
	customizer.select_face_preset("elven_refined_05")
	customizer.select_hairstyle("high_ponytail_02")
	customizer.select_eyebrow("arched_refined_01")
	customizer.select_beard("short_trimmed_01")
	customizer.select_ear_horn("elf_pointed_01")
	customizer.select_tattoo_scar("tattoo_steppe_chevron_01")
	customizer.select_skin_color("skin_sylvan_bark_01")
	customizer.select_hair_color("hair_sylvan_moss")
	customizer.select_eye_iris_color("iris_emerald_green")
	# Try on preview-only outfits and dyes before confirming!
	customizer.select_preview_outfit("steppe_falconer_b")
	customizer.set_preview_hat_visible(true)
	customizer.select_preview_dye("steppe_jade")

	var confirm_res: Dictionary = customizer.confirm_changes("cmd_wp_ac27_confirm_1")
	_check(bool(confirm_res.get("ok", false)), "Atomic Confirm succeeds via SeedSubsystemHub.update_character_appearance", str(confirm_res))
	_check(int(confirm_res.get("committed_revision", 0)) == rev_before_cancel + 1, "Confirm increments committed_revision by +1", "before=%d after=%d" % [rev_before_cancel, int(confirm_res.get("committed_revision", 0))])
	_check(int(confirm_res.get("granted_unowned_items", -1)) == 0, "Confirm reports 0 granted unowned preview items")
	_check(not customizer.visible, "Confirm closes customizer on success")

	var hub_after_confirm: Dictionary = hub.call("get_character_appearance", "player_hero")
	var persisted: Dictionary = hub_after_confirm.get("recipe", {}) as Dictionary
	_check(int(hub_after_confirm.get("appearance_revision", 0)) == rev_before_cancel + 1, "Hub reflects incremented appearance_revision")
	_check(str(hub_after_confirm.get("record_digest", "")) != digest_before_cancel, "Hub record_digest changed on atomic Confirm")
	_check(str(persisted.get("raceId", "")) == "c2_rc_race_wood_elf", "Committed raceId persisted in Rust hub")
	_check(absf(float(persisted.get("heightScale", 0.0)) - 1.12) < 0.002, "Committed heightScale == 1.12 persisted in Rust hub")
	_check(str(persisted.get("facePresetId", "")) == "elven_refined_05", "Committed facePresetId persisted")
	_check(str(persisted.get("hairstyleId", "")) == "high_ponytail_02", "Committed hairstyleId persisted")
	_check(str(persisted.get("eyebrowId", "")) == "arched_refined_01", "Committed eyebrowId persisted")
	_check(str(persisted.get("beardId", "")) == "short_trimmed_01", "Committed beardId persisted")
	_check(str(persisted.get("earHornAttachmentId", "")) == "elf_pointed_01", "Committed earHornAttachmentId persisted")
	_check(str(persisted.get("tattooScarId", "")) == "tattoo_steppe_chevron_01", "Committed tattooScarId persisted")
	_check((persisted.get("marks", []) as Array).size() == 1, "Committed SurfaceMarkSpec persisted")
	_check(str(persisted.get("skinToneHex", "")) == "#d6aa84", "Committed skinToneHex persisted")
	_check(str(persisted.get("hairColorHex", "")) == "#3f6212", "Committed hairColorHex persisted")
	_check(str(persisted.get("eyeIrisHex", "")) == "#268247", "Committed eyeIrisHex persisted")
	_check(int(hub_after_confirm.get("inventory_total_count", -1)) == inv_before_confirm, "Preview wardrobe NEVER grants unowned items to inventory", "before=%d after=%d" % [inv_before_confirm, int(hub_after_confirm.get("inventory_total_count", -1))])
	_check(int(hub_after_confirm.get("worn_item_count", -1)) == worn_before_confirm, "Preview wardrobe NEVER mutates authoritative worn equipment count", "before=%d after=%d" % [worn_before_confirm, int(hub_after_confirm.get("worn_item_count", -1))])

	# Verify failed commit (stale revision) does NOT mutate committed_recipe or hub state
	customizer.open_customizer(hub, "player_hero", assembler)
	var pre_stale_digest: String = str(hub.call("get_character_appearance", "player_hero").get("record_digest", ""))
	var pre_stale_committed: String = JSON.stringify(draft.get_committed_recipe())
	customizer.select_hairstyle("shaved_close_07")
	draft.committed_revision = 999
	var stale_res: Dictionary = customizer.confirm_changes("cmd_wp_ac27_stale_reject")
	_check(not bool(stale_res.get("ok", true)), "Stale expected_revision commit rejected fail-closed")
	_check(customizer.visible, "Failed commit keeps customizer open for user correction")
	_check(JSON.stringify(draft.get_committed_recipe()) == pre_stale_committed, "Failed commit does NOT mutate committed_recipe")
	_check(str(hub.call("get_character_appearance", "player_hero").get("record_digest", "")) == pre_stale_digest, "Failed commit leaves Rust hub untouched")
	customizer.cancel_changes()

	# Free standalone customizer cleanly before testing SeedHud integration
	customizer.cleanup()
	vp.remove_child(customizer)
	customizer.free()
	await process_frame

	# -------------------------------------------------------------------------
	# 7. SeedHud Open / Close / Hotkey / Confirm Lifecycle & Teardown
	# -------------------------------------------------------------------------
	var hud := SeedHud.new()
	hud.name = "CustomizerTestSeedHud"
	vp.add_child(hud)
	await process_frame
	await process_frame

	_check(not hud.is_character_customizer_open(), "SeedHud starts with character customizer closed")
	var hud_islands_before: Dictionary = hud.get_hud_island_rects()
	_check(hud_islands_before.size() >= 8, "SeedHud world HUD islands visible before opening customizer", "count=%d" % hud_islands_before.size())

	var confirmed_signals: Array[Dictionary] = []
	var closed_signals: Array[bool] = []
	hud.character_customizer_confirmed.connect(func(r: Dictionary) -> void: confirmed_signals.append(r))
	hud.character_customizer_closed.connect(func(c: bool) -> void: closed_signals.append(c))

	var hud_open_res: Dictionary = hud.open_character_customizer(hub, "player_hero", assembler)
	await process_frame
	_check(bool(hud_open_res.get("ok", false)), "SeedHud.open_character_customizer succeeds")
	_check(hud.is_character_customizer_open(), "SeedHud.is_character_customizer_open() == true when open")
	_check(hud.get_hud_island_rects().is_empty(), "World HUD islands hidden cleanly while customizer is open")

	# ESC closes customizer via cancel and restores world HUD
	var esc_handled: bool = hud.handle_hotkey(KEY_ESCAPE)
	await process_frame
	_check(esc_handled and not hud.is_character_customizer_open(), "ESC closes SeedHud character customizer")
	_check(hud.get_hud_island_rects().size() >= 8, "World HUD islands restored after ESC close")
	_check(closed_signals.size() == 1 and closed_signals[0] == false, "Cancel close emits character_customizer_closed(false)")

	# Reopen via toggle, edit & confirm through HUD-hosted customizer
	var toggled_on: bool = hud.toggle_character_customizer(hub, "player_hero", assembler)
	await process_frame
	_check(toggled_on and hud.is_character_customizer_open(), "SeedHud.toggle_character_customizer opens cleanly")
	var hud_cust: CharacterCustomizer = hud.get_character_customizer()
	_check(hud_cust != null, "SeedHud exposes live CharacterCustomizer instance")
	if hud_cust != null:
		hud_cust.select_hairstyle("twin_braids_06")
		var hud_confirm: Dictionary = hud_cust.confirm_changes("cmd_wp_ac27_hud_confirm_2")
		await process_frame
		_check(bool(hud_confirm.get("ok", false)), "Confirm through SeedHud-hosted customizer succeeds", str(hud_confirm))
		_check(not hud.is_character_customizer_open(), "SeedHud customizer closes after Confirm")
		_check(confirmed_signals.size() == 1, "SeedHud emitted character_customizer_confirmed signal")
		_check(hud.get_hud_island_rects().size() >= 8, "World HUD islands restored after Confirm")
		var final_view: Dictionary = hub.call("get_character_appearance", "player_hero")
		_check(str((final_view.get("recipe", {}) as Dictionary).get("hairstyleId", "")) == "twin_braids_06", "HUD-hosted Confirm persisted hairstyleId == twin_braids_06")
		_check(int(final_view.get("appearance_revision", 0)) == rev_before_cancel + 2, "Appearance revision incremented cleanly to +2")

	# Existing HUD panels ([J] journal, dialogue) remain 100% functional
	hud.open_panel("journal")
	await process_frame
	_check(hud.is_panel_open() and hud.get_active_panel() == "journal", "Existing SeedHud [J] journal panel still opens cleanly")
	hud.close_panels()
	await process_frame

	# -------------------------------------------------------------------------
	# 8. Strict Teardown: 0 Orphan Nodes & 0 RID Leaks
	# -------------------------------------------------------------------------
	vp.remove_child(hud)
	hud.free()

	assembler.teardown()
	rig.clear_modular_parts(true)
	var host_node: Node3D = actor_ctx["host"] as Node3D
	world_root.remove_child(host_node)
	host_node.free()

	hub.call("cleanup")
	world_root.remove_child(hub)
	hub.free()

	root.remove_child(world_root)
	world_root.free()

	root.remove_child(vp)
	vp.free()

	SeedAtlasIconHelper.clear_cache()
	FreeportSundownTheme.clear_cache()
	FreeportSundownTokens.clear_caches()

	await process_frame
	await process_frame

	_finish_and_quit(orphan_baseline, render_objects_baseline)


func _finish_and_quit(orphan_baseline: int, render_objects_baseline: int) -> void:
	var final_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, final_orphans - orphan_baseline)
	var final_render_objects: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var leaked_render_objects: int = maxi(0, final_render_objects - render_objects_baseline)

	_check(leaked_orphans == 0, "Zero orphan node leaks on teardown", "leaked=%d (baseline=%d final=%d)" % [leaked_orphans, orphan_baseline, final_orphans])
	_check(leaked_render_objects == 0, "Zero leaked render objects / RIDs on teardown", "leaked=%d" % leaked_render_objects)

	if _failed > 0:
		printerr("FAIL character_customizer_v2 passed=%d failed=%d leaked_orphans=%d" % [_passed, _failed, leaked_orphans])
		quit(1)
	else:
		print("PASS character_customizer_v2 checks=%d failed=0 leaked_orphans=%d leaked_render_objects=%d" % [_passed, leaked_orphans, leaked_render_objects])
		quit(0)
