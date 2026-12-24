extends SceneTree

const Stage := preload("res://scripts/studio_stage.gd")
const Draft := preload("res://scripts/appearance_draft.gd")
const Actor := preload("res://scripts/studio_stage_avatar.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_runtime.gd")
const AASIMAR := "c2_rc_race_dawn_aasimar"
var failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _check(condition: bool, message: String) -> void:
	if not condition:
		failures.append(message)
		printerr("FAIL ", message)


func _run() -> void:
	var stage := Stage.new()
	stage.size = Vector2(440, 560)
	root.add_child(stage)
	var draft := Draft.new()
	var recipe := draft.build_default_recipe_for_race("c2_rc_race_morningstar_human")
	var result := stage.apply_recipe(recipe)
	_check(result.get("ok", false), str(result))
	if not failures.is_empty():
		stage.free()
		quit(1)
		return
	_check(stage.viewport_3d.find_world_3d() != root.find_world_3d(), "independent world")
	_check(stage.viewport_3d.get_camera_3d() == stage.camera, "current portrait camera")
	_check(result.body_segments >= 18 and result.demo_segments >= 7, "fitted one centimetre body and outfit")
	_check(stage.rig.get_modular_part("face").has_node("eye_cornea"), "authored cornea")
	_check(stage.rig.get_modular_part("face").has_node("eyelid_skin"), "recessed eyelids")
	var head := stage.rig.get_modular_part("face")
	_check(head.get_node("eye_cornea").material_override.albedo_color == Color.WHITE, "sclera is not dyed with iris")
	_check(head.get_node("eye_iris").material_override.albedo_color.is_equal_approx(Color(recipe.eyeIrisHex)), "iris colour")
	var original := head.get_node("skin_living").mesh as Mesh
	recipe.facePresetId = "elven_refined_05"
	recipe.hairstyleId = "twin_braids_06"
	recipe.tattooScarId = "scar_left_cheek_02"
	recipe.hairColorHex = "#8f3c20"
	_check(stage.apply_recipe(recipe).ok and head.get_node("skin_living").mesh != original, "actual face changes")
	_check(stage.rig.get_saved_hairstyle_id() == "twin_braids_06", "hair selection")
	_check(stage.set_helmet_hidden(true) and not stage.snapshot().body.demo_crown, "hide demo crown")
	_check(stage.rig.get_hair_coexistence_state().render_variant == "hair.default", "full hair restored")
	_check(stage.set_outfit_visible(false) and stage.snapshot().body.demo_segments == 0, "base body")
	stage.set_outfit_visible(true)
	stage.set_helmet_hidden(false)
	var key := stage.viewport_3d.get_node("StoneAlcove/PortraitKey") as DirectionalLight3D
	var colors := {}
	for light in ["daylight", "candle", "moon"]:
		_check(stage.set_lighting(light), light)
		colors[key.light_color] = true
	_check(colors.size() == 3, "three distinct lighting rigs")
	_check(not stage.set_pose("invalid") and not stage.set_lighting("invalid"), "unknown options")
	var initial := stage.camera.position
	stage.set_framing("half")
	stage._process(0.05)
	_check(stage.camera.position.z < initial.z and stage.camera.position.z > stage.snapshot().camera_goal.z, "smooth half frame")
	stage.set_framing("face")
	stage._process(1.0)
	var drag := InputEventMouseMotion.new()
	drag.relative = Vector2(64, 24)
	drag.button_mask = MOUSE_BUTTON_MASK_LEFT
	var yaw: float = stage.snapshot().yaw
	stage._gui_input(drag)
	_check(not is_equal_approx(yaw, stage.snapshot().yaw), "rotate")
	drag.button_mask = MOUSE_BUTTON_MASK_RIGHT
	stage._gui_input(drag)
	var wheel := InputEventMouseButton.new()
	wheel.pressed = true
	wheel.button_index = MOUSE_BUTTON_WHEEL_UP
	stage._gui_input(wheel)
	var manual: Vector3 = stage.snapshot().camera_goal
	stage.apply_recipe(recipe)
	_check(stage.snapshot().manual and stage.snapshot().camera_goal == manual and manual.x < 0 and manual.z < stage.camera.position.z, "manual camera survives an edit")
	stage.set_framing("full")
	var skeleton := stage.rig.skeleton
	for action: String in Stage.ACTIONS:
		_check(stage.set_pose(action), "select " + action)
		var before := []
		for i in skeleton.get_bone_count():
			before.append(skeleton.get_bone_pose_rotation(i))
		stage._process(0.25)
		var changed := 0
		for i in skeleton.get_bone_count():
			if not skeleton.get_bone_pose_rotation(i).is_equal_approx(before[i]):
				changed += 1
		_check(changed > 0 and stage.rig.verify_pivots_intact(), "moving skeleton " + action)
		if Stage.PROPS.has(action):
			_check(stage.snapshot().prop_id == Stage.PROPS[action], "real held " + action)
	stage.set_pose("idle")
	var cap := {"headwear_hat": {"asset_id": "c11_wda_hum_newsboy_soft_cap", "primary_dye": "#803341", "secondary_dye": "#afbe89"}}
	var worn := stage.apply_wardrobe(cap)
	_check(worn.get("ok", false) and stage.assembler.get_mounted_records().size() == 1, "formal cap " + str(worn))
	_check(worn.get("fitted_body", false) and not head.visible and skeleton.has_node("R6FittedBody"), "exact formal race source")
	var dye_seen := {}
	for mesh: MeshInstance3D in skeleton.find_children("*", "MeshInstance3D", true, false):
		for surface in mesh.mesh.get_surface_count():
			var override := mesh.get_surface_override_material(surface) as StandardMaterial3D
			if override:
				dye_seen[override.albedo_color.to_html(false)] = true
	_check(dye_seen.has("803341") and dye_seen.has("afbe89"), "real per-surface dyes " + str(dye_seen))
	_check(not stage.apply_wardrobe({"headwear_hat": {"asset_id": "not_a_real_item"}}).ok, "reject missing garment")
	_check(stage.assembler.get_mounted_records().size() == 1, "failed swap retains garment")
	var broken := recipe.duplicate(true)
	broken.facePresetId = "unknown_face"
	_check(not stage.apply_recipe(broken).ok and not head.visible and stage.assembler.get_mounted_records().size() == 1, "failed appearance retains fitted outfit")
	_check(stage.set_helmet_hidden(true) and stage.assembler.get_mounted_records().is_empty(), "hide cap")
	_check(head.visible and not skeleton.has_node("R6FittedBody"), "editable head restored")
	_check(stage.set_helmet_hidden(false) and stage.assembler.get_mounted_records().size() == 1, "restore cap")
	var dawn := stage.apply_recipe(draft.build_default_recipe_for_race(AASIMAR))
	_check(dawn.get("halo", false) and skeleton.has_node("R6AasimarHalo"), "single separate halo " + str(dawn))
	_check(stage.apply_recipe(recipe).ok and not skeleton.has_node("R6AasimarHalo"), "clear species attachment")
	var pairs := 0
	var races := 0
	for race: String in draft.body_profiles.raceProfiles:
		var appearance := draft.build_default_recipe_for_race(race)
		_check(stage.apply_recipe(appearance).get("ok", false), "appearance " + race)
		if Wardrobe.fitted_profile(race).is_empty():
			continue
		_check(draft.begin_from_recipe(appearance).ok, "start fitting " + race)
		var before_fit := draft.get_draft_recipe()
		_check(draft.use_fitted_body().ok, "select measured body " + race)
		var fitted := draft.get_draft_recipe()
		_check(draft.undo().ok and draft.get_draft_recipe() == before_fit, "undo fitting " + race)
		draft.mirror_mode = true
		_check(not draft.use_fitted_body().ok and draft.get_draft_recipe() == before_fit, "mirror fitting lock " + race)
		draft.mirror_mode = false
		var count := 0
		for slot: String in Wardrobe.STUDIO_SLOTS:
			for item: Dictionary in Wardrobe.options_for(race, slot, fitted.bodyProfile):
				if not item.ok:
					continue
				fitted.wardrobe = {slot: {"asset_id": item.id}}
				var applied := stage.apply_recipe(fitted)
				_check(applied.get("ok", false) and applied.get("fitted_body", false) and stage.assembler.get_mounted_records().size() == 1, "real fitting " + race + "/" + item.id)
				count += 1
		pairs += count
		races += int(count > 0)
	print("R6 studio fitting races=", races, " pairs=", pairs)
	_check(races >= 7 and pairs >= 71, "verified outfit coverage regressed")
	stage.free()
	_check_live(recipe)
	await process_frame
	print("R6 studio preview failures=", failures.size())
	quit(0 if failures.is_empty() else 1)


func _check_live(recipe: Dictionary) -> void:
	var rig := AvatarRig.new()
	var assembler := CharacterAssembler.new()
	root.add_child(rig)
	rig.initialize_rig_v2("standard")
	rig.add_child(assembler)
	assembler.bind_avatar(rig)
	var actor := Actor.new()
	actor.bind(rig, assembler, true)
	var plan := Wardrobe.make_mount_plan(recipe.raceId, "c11_wda_hum_newsboy_soft_cap", "owned_cap", "headwear_hat")
	_check(plan.ok and assembler.equip_garment_plan(plan.plan).ok, "real independent inventory item")
	var revision := assembler.get_revision()
	var live := recipe.duplicate(true)
	live.wardrobe = {"headwear_hat": {"asset_id": "must_not_replace_inventory"}}
	var result := actor.apply_live(live)
	_check(result.get("ok", false) and result.demo_segments == 0, "live base only")
	assembler.set_actor_palette({"cloth_primary": "#0000ff"})
	var owned := {"headwear_hat": {"asset_id": "c11_wda_hum_newsboy_soft_cap"}}
	_check(actor.apply_live(live, owned).get("fitted_body", false), "live inventory uses fitted body")
	_check(not actor.apply_live(live, live.wardrobe).ok and rig.skeleton.has_node("R6FittedBody"), "invalid outfit preserves fitted body")
	_check(actor.apply_live(live).ok and not rig.skeleton.has_node("R6FittedBody"), "editable on removal")
	_check(assembler.get_revision() == revision and assembler.get_mounted_records().has("owned_cap"), "live appearance preserves inventory")
	_check(rig.get_hair_coexistence_state().active_headwear_item_id == "c11_wda_hum_newsboy_soft_cap", "live coexistence intact")
	for mesh: MeshInstance3D in rig.find_children("*", "MeshInstance3D", true, false):
		_check(mesh.get_meta("garment_id", "") == "", "no demo item in world")
	assembler.teardown()
	rig.free()
