extends SceneTree

## Headless verification suite for V04-WARDROBE-SYNC (Astra V03-V):
## - Verifies WearableFitter bone resolution across AvatarRig (20-bone dot-camelCase),
##   hero_body_* (25-bone snake_case), and fp_first_person_arms_hands (11-bone dot-case
##   and snake_case) with strictly 0 root-bone fallbacks, clean get_equipped_summary(),
##   and on_outfit_changed signal emission.
## - Verifies SeedWardrobe1pSync.attach_to_world(player, fitter, rpg) end-to-end with
##   PlayerController, AvatarRig, WearableFitter, SeedRpgProgressionV2, and SeedHud:
##   * Swapping across all canonical outfits (Royal Morningstar Surcoat, Guild Artisan
##     Leather Vest, Harbor Mariner Oilskin Coat, Frostpeak Fur Cloak, Vanguard Ironclad
##     Vambraces, Bare Traveler Linen, Emerald Ranger Tunic, Vanguard Ironplate Cuirass)
##     plus [I] Inventory UI equipment_changed signals updates BOTH 3P WearableFitter
##     mounts (0 BoxMesh, 0 root fallbacks) AND 1P sculpted sleeve/trim/vambrace
##     materials with 100% 1:1 parity while keeping living skin untouched.
##   * Verifies both Procedural SculptedHandsRig StandardMaterial3D AND voxel_atlas.gdshader
##     ShaderMaterial (fp_first_person_arms_hands.glb) semantic override paths.
##   * Verifies XpbdClothCollider zero-clipping cape simulation across walk/sprint/dodge/swing.
##   * Verifies deterministic recalculation of armor_rating, stamina_regen_mult,
##     cold_resist, rain_resist, encumbrance_kg pushed to SeedRpgProgressionV2 & SeedHud.
##   * Verifies deterministic F5/F9 export_state()/import_state() JSON round-trip,
##     40-swap stress stability, and strictly 0 orphan node leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v04_wardrobe_sync.gd

const VoxelAtlasShader := preload("res://shaders/voxel_atlas.gdshader")
const SeedWardrobe1pSyncScript := preload("res://scripts/seed_wardrobe_1p_sync.gd")

var _failures: Array[String] = []
var _checks_passed: int = 0
var _frame: int = 0
var _orphan_baseline: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _color_close(a: Color, b: Color, tol: float = 0.015) -> bool:
	return absf(a.r - b.r) <= tol and absf(a.g - b.g) <= tol and absf(a.b - b.b) <= tol


func _arr_to_color(arr: Variant) -> Color:
	if arr is Array and (arr as Array).size() >= 3:
		var a: Array = arr as Array
		return Color(float(a[0]), float(a[1]), float(a[2]), float(a[3]) if a.size() >= 4 else 1.0)
	return Color.BLACK


func _process(_delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_test_wearable_fitter_multi_rig_and_signals()
		_test_wardrobe_3p_1p_stats_and_f5_f9()
		_test_fp_atlas_shader_semantic_override_path()
		_finish_and_verify_zero_leaks()
	return false


# ============================================================================
# 1. WearableFitter Multi-Rig Compatibility (0 Root Fallbacks) & Signals
# ============================================================================

func _build_skeleton_actor(actor_name: String, bone_defs: Array) -> Node3D:
	var actor := Node3D.new()
	actor.name = actor_name
	var skel := Skeleton3D.new()
	skel.name = "Skeleton3D"
	for entry_raw: Variant in bone_defs:
		var entry: Array = entry_raw as Array
		var idx: int = skel.add_bone(str(entry[0]))
		var pidx: int = int(entry[1])
		if pidx >= 0:
			skel.set_bone_parent(idx, pidx)
		skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, entry[2] as Vector3))
	actor.add_child(skel)
	return actor


func _test_wearable_fitter_multi_rig_and_signals() -> void:
	# A. AvatarRig 20-bone dot-camelCase (upperArm.L/R, forearm.L/R, thigh.L/R, shin.L/R)
	var avatar_rig := AvatarRig.new()
	avatar_rig.name = "AvatarRigDotCamel"
	avatar_rig.initialize_rig("standard")
	var fitter := WearableFitter.new()
	fitter.name = "TestFitter"
	avatar_rig.add_child(fitter)

	var signal_events: Array[Dictionary] = []
	fitter.on_outfit_changed.connect(func(summary: Dictionary) -> void:
		signal_events.append(summary)
	)

	var avatar_expected: Dictionary = {
		"torso": "chest",
		"coat": "chest",
		"surcoat": "chest",
		"cloak": "chest",
		"cape": "chest",
		"upper_arm_l": "upperArm.L",
		"upper_arm_r": "upperArm.R",
		"upperArm.L": "upperArm.L",
		"upperArm.R": "upperArm.R",
		"forearm_l": "forearm.L",
		"forearm_r": "forearm.R",
		"bracer_l": "forearm.L",
		"bracer_r": "forearm.R",
		"vambrace_l": "forearm.L",
		"vambrace_r": "forearm.R",
		"sleeve_l": "forearm.L",
		"sleeve_r": "forearm.R",
		"wrist_l": "forearm.L",
		"wrist_r": "forearm.R",
		"hand_l": "hand.L",
		"hand_r": "hand.R",
		"thigh_l": "thigh.L",
		"thigh_r": "thigh.R",
		"shin_l": "shin.L",
		"shin_r": "shin.R",
		"foot_l": "foot.L",
		"foot_r": "foot.R",
	}
	var spawned_a: Array[Node3D] = []
	for slot_raw: Variant in avatar_expected.keys():
		var slot: String = str(slot_raw)
		var exp_bone: String = str(avatar_expected[slot_raw])
		var w := Node3D.new()
		w.name = "Piece_%s" % slot.replace(".", "_")
		spawned_a.append(w)
		var anchor: Node3D = fitter.fit_wearable(avatar_rig, slot, w, 0.24, "test_" + slot)
		_check(anchor is BoneAttachment3D, "AvatarRig slot '%s' must attach to BoneAttachment3D" % slot)
		if anchor is BoneAttachment3D:
			var got_b: String = (anchor as BoneAttachment3D).bone_name
			_check(got_b != "root", "AvatarRig slot '%s' must never fall back to root" % slot)
			_check(got_b == exp_bone, "AvatarRig slot '%s' expected '%s', got '%s'" % [slot, exp_bone, got_b])

	var sum_a: Dictionary = fitter.get_equipped_summary()
	_check(int(sum_a.get("fitted_count", 0)) == avatar_expected.size(), "get_equipped_summary fitted_count mismatch")
	_check(int(sum_a.get("root_fallback_count", -1)) == 0, "AvatarRig root_fallback_count must be 0")
	_check(signal_events.size() == avatar_expected.size(), "on_outfit_changed must emit once per fit_wearable")

	var removed_n: int = fitter.unfit_all(true)
	_check(removed_n == avatar_expected.size(), "unfit_all must remove all %d wearables" % avatar_expected.size())
	_check(fitter.get_fitted_count() == 0, "fitted_count must be 0 after unfit_all")
	_check(signal_events.size() == avatar_expected.size() + 1, "on_outfit_changed must emit once for unfit_all")
	avatar_rig.free()

	# B. fp_first_person_arms_hands 11-bone rig (BOTH dot-case AND snake_case!)
	var fp_dot_bones: Array = [
		["root", -1, Vector3.ZERO],
		["forearm.R", 0, Vector3(0.27, -0.26, -0.23)],
		["wrist.R", 1, Vector3(-0.09, 0.07, -0.23)],
		["hand.R", 2, Vector3(-0.01, 0.01, -0.02)],
		["thumb.R", 3, Vector3(-0.03, 0.01, -0.02)],
		["fingers.R", 3, Vector3(-0.02, 0.01, -0.07)],
		["forearm.L", 0, Vector3(-0.27, -0.27, -0.22)],
		["wrist.L", 6, Vector3(0.09, 0.07, -0.23)],
		["hand.L", 7, Vector3(0.01, 0.01, -0.02)],
		["thumb.L", 8, Vector3(0.03, 0.01, -0.02)],
		["fingers.L", 8, Vector3(0.02, 0.01, -0.07)],
	]
	var fp_snake_bones: Array = [
		["root", -1, Vector3.ZERO],
		["forearm_R", 0, Vector3(0.27, -0.26, -0.23)],
		["wrist_R", 1, Vector3(-0.09, 0.07, -0.23)],
		["hand_R", 2, Vector3(-0.01, 0.01, -0.02)],
		["thumb_R", 3, Vector3(-0.03, 0.01, -0.02)],
		["fingers_R", 3, Vector3(-0.02, 0.01, -0.07)],
		["forearm_L", 0, Vector3(-0.27, -0.27, -0.22)],
		["wrist_L", 6, Vector3(0.09, 0.07, -0.23)],
		["hand_L", 7, Vector3(0.01, 0.01, -0.02)],
		["thumb_L", 8, Vector3(0.03, 0.01, -0.02)],
		["fingers_L", 8, Vector3(0.02, 0.01, -0.07)],
	]

	var fp_dot_expected: Dictionary = {
		"forearm_l": "forearm.L",
		"forearm_r": "forearm.R",
		"forearm.L": "forearm.L",
		"forearm.R": "forearm.R",
		"bracer_l": "forearm.L",
		"bracer_r": "forearm.R",
		"vambrace_l": "forearm.L",
		"vambrace_r": "forearm.R",
		"sleeve_l": "forearm.L",
		"sleeve_r": "forearm.R",
		"upper_arm_l": "forearm.L",
		"upper_arm_r": "forearm.R",
		"wrist_l": "wrist.L",
		"wrist_r": "wrist.R",
		"cuff_l": "wrist.L",
		"cuff_r": "wrist.R",
		"hand_l": "hand.L",
		"hand_r": "hand.R",
		"thumb_l": "thumb.L",
		"thumb_r": "thumb.R",
		"fingers_l": "fingers.L",
		"fingers_r": "fingers.R",
	}
	var fp_snake_expected: Dictionary = {
		"forearm.L": "forearm_L",
		"forearm.R": "forearm_R",
		"bracer_l": "forearm_L",
		"bracer_r": "forearm_R",
		"vambrace_l": "forearm_L",
		"vambrace_r": "forearm_R",
		"sleeve_l": "forearm_L",
		"sleeve_r": "forearm_R",
		"upperArm.L": "forearm_L",
		"upperArm.R": "forearm_R",
		"wrist.L": "wrist_L",
		"wrist.R": "wrist_R",
		"hand.L": "hand_L",
		"hand.R": "hand_R",
		"thumb.L": "thumb_L",
		"thumb.R": "thumb_R",
		"fingers.L": "fingers_L",
		"fingers.R": "fingers_R",
	}

	for pair: Array in [
		["FP_Arms_Dot", fp_dot_bones, fp_dot_expected],
		["FP_Arms_Snake", fp_snake_bones, fp_snake_expected],
	]:
		var lbl: String = str(pair[0])
		var actor: Node3D = _build_skeleton_actor(lbl, pair[1] as Array)
		var f := WearableFitter.new()
		actor.add_child(f)
		var exp_map: Dictionary = pair[2] as Dictionary
		for slot_raw: Variant in exp_map.keys():
			var slot: String = str(slot_raw)
			var exp_b: String = str(exp_map[slot_raw])
			var w := Node3D.new()
			var anch: Node3D = f.fit_wearable(actor, slot, w, 0.12, "fp_" + slot)
			_check(anch is BoneAttachment3D, "%s slot '%s' must attach to BoneAttachment3D" % [lbl, slot])
			if anch is BoneAttachment3D:
				var got_b: String = (anch as BoneAttachment3D).bone_name
				_check(got_b != "root", "%s slot '%s' fell back to root!" % [lbl, slot])
				_check(got_b == exp_b, "%s slot '%s' expected '%s', got '%s'" % [lbl, slot, exp_b, got_b])
		_check(f.get_root_fallback_count() == 0, "%s root_fallback_count must be 0" % lbl)
		f.unfit_all(true)
		actor.free()


# ============================================================================
# 2. Full 3P <-> 1P Sync + XPBD Cape + RPG/HUD Stats + F5/F9 Persistence
# ============================================================================

func _build_test_world() -> Dictionary:
	var host := Node3D.new()
	host.name = "V04WardrobeSyncTestHost"
	root.add_child(host)

	var player := PlayerController.new()
	player.name = "Player"

	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.34
	cap.height = 1.76
	col.shape = cap
	player.add_child(col)

	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.62, 0.0)
	arm.spring_length = 0.0
	player.add_child(arm)

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.current = true
	cam.fov = 72.0
	arm.add_child(cam)

	var ray := InteractionRay.new()
	ray.name = "InteractionRay"
	cam.add_child(ray)

	host.add_child(player)

	# Mount canonical 20-bone AvatarRig inside Player/AvatarVisual for 3P garments & XPBD cape
	var avatar_vis: Node3D = player.get_node_or_null("AvatarVisual") as Node3D
	if avatar_vis == null:
		avatar_vis = Node3D.new()
		avatar_vis.name = "AvatarVisual"
		player.add_child(avatar_vis)
	var avatar_rig := AvatarRig.new()
	avatar_rig.name = "AvatarRig"
	avatar_vis.add_child(avatar_rig)
	avatar_rig.initialize_rig("standard")

	var fitter := WearableFitter.new()
	fitter.name = "HeroWearableFitter"
	avatar_rig.add_child(fitter)

	var rpg := SeedRpgProgressionV2.new()
	rpg.name = "SeedRpgProgressionV2"
	host.add_child(rpg)
	rpg.initialize(null)

	var hud := SeedHud.new()
	hud.name = "SeedHud"
	host.add_child(hud)
	hud.bind_player_controller(player)

	var wardrobe: Node = SeedWardrobe1pSyncScript.new()
	wardrobe.name = "SeedWardrobe1pSync"
	host.add_child(wardrobe)

	return {
		"host": host,
		"player": player,
		"avatar_rig": avatar_rig,
		"fitter": fitter,
		"rpg": rpg,
		"hud": hud,
		"wardrobe": wardrobe,
	}


func _find_fp_mesh(player: PlayerController, mesh_name: String) -> MeshInstance3D:
	var vm_root: Node3D = player.get_viewmodel_root()
	if vm_root == null:
		return null
	return vm_root.find_child(mesh_name, true, false) as MeshInstance3D


func _count_box_meshes_under(root_node: Node) -> int:
	if root_node == null:
		return 0
	var count: int = 0
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).mesh is BoxMesh:
			count += 1
		for child: Node in cur.get_children():
			stack.append(child)
	return count


func _verify_fp_material_parity(player: PlayerController, expected_ovr: Dictionary, label: String) -> void:
	var exp_sleeve_col: Color = _arr_to_color(expected_ovr["sleeve_primary_tint"])
	var exp_sleeve_rough: float = float(expected_ovr["sleeve_roughness"])
	var exp_sleeve_metal: float = float(expected_ovr["sleeve_metallic"])
	var exp_trim_col: Color = _arr_to_color(expected_ovr["trim_tint"])
	var exp_trim_rough: float = float(expected_ovr["trim_roughness"])
	var exp_trim_metal: float = float(expected_ovr["trim_metallic"])
	var exp_vamb_col: Color = _arr_to_color(expected_ovr["vambrace_tint"])
	var exp_vamb_rough: float = float(expected_ovr["vambrace_roughness"])
	var exp_vamb_metal: float = float(expected_ovr["vambrace_metallic"])
	var exp_vamb_gloss: float = float(expected_ovr["vambrace_wetness_gloss"])

	var sleeve_r: MeshInstance3D = _find_fp_mesh(player, "Sleeve_R")
	var vamb_r: MeshInstance3D = _find_fp_mesh(player, "LeatherVambrace_R")
	var trim_r: MeshInstance3D = _find_fp_mesh(player, "BrassBuckles_R")
	var palm_r: MeshInstance3D = _find_fp_mesh(player, "SculptedPalm_R")

	if sleeve_r != null and sleeve_r.material_override is StandardMaterial3D:
		var sm: StandardMaterial3D = sleeve_r.material_override as StandardMaterial3D
		_check(_color_close(sm.albedo_color, exp_sleeve_col), "%s 1P Sleeve_R tint mismatch (got %s exp %s)" % [label, sm.albedo_color.to_html(false), exp_sleeve_col.to_html(false)])
		_check(absf(sm.roughness - exp_sleeve_rough) <= 0.01, "%s 1P Sleeve_R roughness mismatch (got %.3f exp %.3f)" % [label, sm.roughness, exp_sleeve_rough])
		_check(absf(sm.metallic - exp_sleeve_metal) <= 0.01, "%s 1P Sleeve_R metallic mismatch (got %.3f exp %.3f)" % [label, sm.metallic, exp_sleeve_metal])
	if vamb_r != null and vamb_r.material_override is StandardMaterial3D:
		var vm: StandardMaterial3D = vamb_r.material_override as StandardMaterial3D
		_check(_color_close(vm.albedo_color, exp_vamb_col), "%s 1P LeatherVambrace_R tint mismatch" % label)
		_check(absf(vm.roughness - exp_vamb_rough) <= 0.01, "%s 1P LeatherVambrace_R roughness mismatch" % label)
		_check(absf(vm.metallic - exp_vamb_metal) <= 0.01, "%s 1P LeatherVambrace_R metallic mismatch" % label)
		_check(absf(vm.clearcoat - exp_vamb_gloss) <= 0.015, "%s 1P LeatherVambrace_R wetness gloss mismatch (got %.3f exp %.3f)" % [label, vm.clearcoat, exp_vamb_gloss])
	if trim_r != null and trim_r.material_override is StandardMaterial3D:
		var tm: StandardMaterial3D = trim_r.material_override as StandardMaterial3D
		_check(_color_close(tm.albedo_color, exp_trim_col), "%s 1P BrassBuckles_R trim tint mismatch" % label)
		_check(absf(tm.roughness - exp_trim_rough) <= 0.01, "%s 1P BrassBuckles_R trim roughness mismatch" % label)
		_check(absf(tm.metallic - exp_trim_metal) <= 0.01, "%s 1P BrassBuckles_R trim metallic mismatch" % label)
	if palm_r != null and palm_r.material_override is StandardMaterial3D:
		var pm: StandardMaterial3D = palm_r.material_override as StandardMaterial3D
		_check(not pm.has_meta("wardrobe_channel"), "%s 1P SculptedPalm_R living skin must remain untouched!" % label)
		_check(is_equal_approx(pm.metallic, 0.0), "%s 1P SculptedPalm_R living skin metallic must stay 0.0" % label)


func _test_wardrobe_3p_1p_stats_and_f5_f9() -> void:
	var ctx: Dictionary = _build_test_world()
	var host: Node3D = ctx["host"] as Node3D
	var player: PlayerController = ctx["player"] as PlayerController
	var avatar_rig: AvatarRig = ctx["avatar_rig"] as AvatarRig
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter
	var rpg: SeedRpgProgressionV2 = ctx["rpg"] as SeedRpgProgressionV2
	var hud: SeedHud = ctx["hud"] as SeedHud
	var wardrobe: Node = ctx["wardrobe"] as Node

	# Verify exact 3-arg attach_to_world(player_controller, wearable_fitter, rpg_progression) API
	var init_snap: Dictionary = wardrobe.attach_to_world(player, fitter, rpg)
	_check(wardrobe.is_attached(), "SeedWardrobe1pSync must report attached after attach_to_world")
	_check(int(init_snap.get("fp_synced_mesh_count", 0)) >= 6, "1P sculpted hands rig must sync >= 6 sleeve/vambrace/trim meshes (got %d)" % int(init_snap.get("fp_synced_mesh_count", 0)))
	_check(int(init_snap.get("wearable_fitter_summary", {}).get("root_fallback_count", -1)) == 0, "Initial 3P mounts must have 0 root fallbacks")
	_check(_count_box_meshes_under(avatar_rig) == 0, "3P mounted garments must contain 0 BoxMesh nodes")

	# Verify all 6 required named outfits + Emerald Ranger + Vanguard Ironplate exist in registry
	for req_id: String in [
		"royal_morningstar_surcoat",
		"guild_artisan_leather_vest",
		"harbor_mariner_oilskin_coat",
		"frostpeak_fur_cloak",
		"vanguard_ironclad_vambraces",
		"bare_traveler_linen",
		"emerald_ranger_tunic",
		"vanguard_ironplate_cuirass",
	]:
		_check(SeedWardrobe1pSyncScript.GARMENT_REGISTRY.has(req_id), "GARMENT_REGISTRY missing required garment: " + req_id)

	# 1. Verify initial Royal Morningstar Surcoat 1:1 parity
	var royal_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(str(royal_ovr.get("source_torso", "")) == "royal_morningstar_surcoat", "Initial torso must be royal_morningstar_surcoat")
	_check(str(royal_ovr.get("trim_material", "")) == "gold", "Royal Morningstar Surcoat trim must be gold")
	_verify_fp_material_parity(player, royal_ovr, "RoyalMorningstarSurcoat")

	var royal_stats: Dictionary = wardrobe.get_equipment_stats()
	_check(is_equal_approx(float(royal_stats.get("armor_rating", 0.0)), 19.0), "Royal Surcoat + Halfcape armor_rating must be 19.0 (got %.2f)" % float(royal_stats.get("armor_rating", 0.0)))
	var hud_prof_royal: Dictionary = hud.get_hud_snapshot().get("panels", {}).get("character_profile", {}) as Dictionary
	_check(is_equal_approx(float(hud_prof_royal.get("armor_rating", -1.0)), 19.0), "SeedHud character_profile must receive authoritative armor_rating 19.0")

	# 2. Swap via [I] Inventory UI signal (SeedGamePanels -> SeedHud.equipment_changed -> SeedWardrobe1pSync)
	var panels: SeedGamePanels = hud.get_game_panels()
	_check(panels != null, "SeedHud must expose SeedGamePanels")
	# Cycle torso twice in [I] Inventory: 日冠执政礼服 -> 铜砧铆钉锻袍 -> 轻足游侠短衫 (Emerald Ranger Tunic!)
	var inv_item_1: String = panels.cycle_equipment_slot("torso")
	_check(inv_item_1 == "铜砧铆钉锻袍", "First [I] torso cycle expected 铜砧铆钉锻袍 (got %s)" % inv_item_1)
	_check(str(wardrobe.get_equipped_slots().get("torso", "")) == "guild_artisan_leather_vest", "[I] Inventory swap must immediately equip guild_artisan_leather_vest")
	var artisan_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(str(artisan_ovr.get("trim_material", "")) == "copper", "Guild Artisan Leather Vest must set copper trim")
	_verify_fp_material_parity(player, artisan_ovr, "GuildArtisanLeatherVest")
	var artisan_rpg_def: int = int(rpg.compute_hero_stats().get("def", 0))
	_check(artisan_rpg_def > 33, "Guild Artisan Leather Vest must increase SeedRpgProgressionV2 def (got %d)" % artisan_rpg_def)

	var inv_item_2: String = panels.cycle_equipment_slot("torso")
	_check(inv_item_2 == "轻足游侠短衫", "Second [I] torso cycle expected 轻足游侠短衫 (got %s)" % inv_item_2)
	_check(str(wardrobe.get_equipped_slots().get("torso", "")) == "emerald_ranger_tunic", "[I] Inventory swap must immediately equip emerald_ranger_tunic")
	var ranger_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(_color_close(_arr_to_color(ranger_ovr["sleeve_primary_tint"]), Color(0.145, 0.420, 0.255, 1.0)), "Emerald Ranger Tunic must shift 1P sleeves to emerald green")
	_verify_fp_material_parity(player, ranger_ovr, "EmeraldRangerTunic")

	# 3. Harbor Mariner Oilskin Coat -> high rain resist (65%+) & high waxed leather wetness gloss (0.62)
	var mariner_res: Dictionary = wardrobe.equip_garment("harbor_mariner_oilskin_coat")
	_check(bool(mariner_res.get("ok", false)), "equip_garment(harbor_mariner_oilskin_coat) must succeed")
	var mariner_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	var mariner_stats: Dictionary = wardrobe.get_equipment_stats()
	_check(float(mariner_stats.get("rain_resist", 0.0)) >= 80.0, "Harbor Mariner Oilskin + Halfcape rain_resist must be >= 80 (got %.1f)" % float(mariner_stats.get("rain_resist", 0.0)))
	_check(float(mariner_ovr.get("vambrace_wetness_gloss", 0.0)) >= 0.60, "Harbor Mariner Oilskin must raise 1P vambrace wetness gloss >= 0.60")
	_verify_fp_material_parity(player, mariner_ovr, "HarborMarinerOilskinCoat")

	# 4. Frostpeak Fur Cloak -> massive cold_resist (+58) + plush fur 1P cuff liner + XpbdClothCollider zero clipping!
	var fur_res: Dictionary = wardrobe.equip_garment("frostpeak_fur_cloak")
	_check(bool(fur_res.get("ok", false)), "equip_garment(frostpeak_fur_cloak) must succeed")
	var fur_stats: Dictionary = wardrobe.get_equipment_stats()
	_check(float(fur_stats.get("cold_resist", 0.0)) >= 80.0, "Harbor Oilskin + Frostpeak Fur Cloak cold_resist must be >= 80 (got %.1f)" % float(fur_stats.get("cold_resist", 0.0)))
	var cape_cfg: Dictionary = wardrobe.get_active_cape_config()
	_check(bool(cape_cfg.get("enabled", false)) and float(cape_cfg.get("safety_margin_m", 0.0)) >= 0.025, "Frostpeak Fur Cloak must enable XpbdClothCollider cape with >= 0.025m margin")

	for act_name: String in ["walk", "sprint", "dodge", "sword_swing"]:
		avatar_rig.apply_action_pose(act_name, 0.35)
		var cape_audit: Dictionary = wardrobe.step_cape_cloth(0.016, Vector3(1.2, 0.0, -3.5))
		_check(bool(cape_audit.get("active", false)), "XPBD cape must stay active during " + act_name)
		_check(int(cape_audit.get("collider_count", 0)) == 8, "XPBD cape must enforce all 8 bone-bound body colliders during " + act_name)
		_check(int(cape_audit.get("penetrating_count", -1)) == 0, "XPBD cape had body penetration during %s (%s)" % [act_name, str(cape_audit)])
		_check(int(cape_audit.get("margin_violation_count", -1)) == 0, "XPBD cape violated 0.025m safety margin during %s (%s)" % [act_name, str(cape_audit)])

	# 5. Vanguard Ironplate Cuirass + Vanguard Ironclad Vambraces -> bilateral 3P forearm.L/R mounts + high iron metallic 1P!
	wardrobe.equip_garment("vanguard_ironplate_cuirass")
	wardrobe.equip_garment("vanguard_ironclad_vambraces")
	var van_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	var van_stats: Dictionary = wardrobe.get_equipment_stats()
	var van_sum: Dictionary = fitter.get_equipped_summary()
	var van_slots: Dictionary = van_sum.get("slots", {}) as Dictionary
	_check(van_slots.has("torso") and str(van_slots["torso"].get("bone_name", "")) == "chest", "Vanguard torso must attach to chest bone")
	_check(van_slots.has("cloak") and str(van_slots["cloak"].get("bone_name", "")) == "chest", "Frostpeak cloak must attach to chest bone")
	_check(van_slots.has("forearm_l") and str(van_slots["forearm_l"].get("bone_name", "")) == "forearm.L", "Vanguard left vambrace must attach to forearm.L")
	_check(van_slots.has("forearm_r") and str(van_slots["forearm_r"].get("bone_name", "")) == "forearm.R", "Vanguard right vambrace must attach to forearm.R")
	_check(int(van_sum.get("root_fallback_count", -1)) == 0, "Vanguard full kit must have 0 root fallbacks")
	_check(str(van_ovr.get("trim_material", "")) == "iron" and float(van_ovr.get("trim_metallic", 0.0)) >= 0.92, "Vanguard Ironclad Vambraces must drive iron trim metallic >= 0.92")
	_check(float(van_ovr.get("vambrace_metallic", 0.0)) >= 0.85, "Vanguard Ironclad Vambraces must drive 1P vambrace metallic >= 0.85")
	_check(is_equal_approx(float(van_stats.get("armor_rating", 0.0)), 54.0), "Vanguard Cuirass (34) + Frostpeak Cloak (8) + Ironclad Vambraces (12) armor must be 54.0 (got %.2f)" % float(van_stats.get("armor_rating", 0.0)))
	_check(str(van_stats.get("encumbrance_tier", "")) == "heavy", "Vanguard full kit (19.1kg) must be heavy encumbrance tier")
	_verify_fp_material_parity(player, van_ovr, "VanguardIroncladFull")

	# Environmental wetness boost verification
	var wet_ovr: Dictionary = wardrobe.set_environmental_wetness(0.70)
	_check(float(wet_ovr.get("vambrace_wetness_gloss", 0.0)) > float(van_ovr.get("vambrace_wetness_gloss", 0.0)) + 0.20, "Environmental rain wetness must boost 1P vambrace gloss")
	wardrobe.set_environmental_wetness(0.35)

	# 6. F5 Quick-Save export_state() + JSON serialization round-trip!
	var f5_state: Dictionary = wardrobe.export_state()
	var f5_json: String = JSON.stringify(f5_state)
	var f5_parsed_var: Variant = JSON.parse_string(f5_json)
	_check(f5_parsed_var is Dictionary, "export_state() must be 100% pure JSON serializable")
	var f5_parsed: Dictionary = f5_parsed_var as Dictionary

	# Swap away completely to Bare Traveler Linen + No Cloak + Linen Wrist Wraps
	var bare_res: Dictionary = wardrobe.equip_outfit_preset("bare_traveler")
	_check(bool(bare_res.get("ok", false)), "equip_outfit_preset(bare_traveler) must succeed")
	wardrobe.set_environmental_wetness(0.0)
	var bare_stats: Dictionary = wardrobe.get_equipment_stats()
	var bare_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(is_equal_approx(float(bare_stats.get("armor_rating", -1.0)), 5.0), "Bare Traveler Linen + Linen Wraps armor_rating must be 5.0 (got %.2f)" % float(bare_stats.get("armor_rating", -1.0)))
	_check(float(bare_stats.get("stamina_regen_mult", 0.0)) > 1.20, "Bare Traveler light kit must boost stamina_regen_mult > 1.20 (got %.3f)" % float(bare_stats.get("stamina_regen_mult", 0.0)))
	_check(str(bare_stats.get("encumbrance_tier", "")) == "light", "Bare Traveler kit must be light encumbrance tier")
	_check(not bool(wardrobe.get_active_cape_config().get("enabled", true)), "Unequipping cloak must disable XPBD cape sheet")
	_verify_fp_material_parity(player, bare_ovr, "BareTravelerLinen")

	# 6b. Direct WearableFitter.fit_wearable -> on_outfit_changed reactive 1P & stat sync verification
	var ext_coat := Node3D.new()
	ext_coat.name = "ExternalOilskinCoat"
	fitter.fit_wearable(avatar_rig, "torso", ext_coat, 0.29, "harbor_mariner_oilskin_coat")
	_check(str(wardrobe.get_equipped_slots().get("torso", "")) == "harbor_mariner_oilskin_coat", "Direct WearableFitter.on_outfit_changed must sync torso to harbor_mariner_oilskin_coat")
	var react_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(_color_close(_arr_to_color(react_ovr["sleeve_primary_tint"]), Color(0.145, 0.275, 0.305, 1.0)), "Direct WearableFitter signal must immediately re-tint 1P sleeves to oilskin teal")
	_verify_fp_material_parity(player, react_ovr, "ReactiveFitterSignalOilskin")
	fitter.unfit_wearable(ext_coat)
	ext_coat.free()

	# 7. Rapid 40-swap stress check (zero node accumulation / zero BoxMesh!)
	var preset_cycle: Array[String] = [
		"royal_morningstar",
		"guild_artisan",
		"harbor_mariner",
		"frostpeak_warden",
		"emerald_ranger",
		"vanguard_ironplate",
		"bare_traveler",
	]
	for i: int in range(40):
		wardrobe.equip_outfit_preset(preset_cycle[i % preset_cycle.size()], false)
	var post_stress_sum: Dictionary = fitter.get_equipped_summary()
	_check(int(post_stress_sum.get("fitted_count", 0)) <= 4, "40 outfit swaps must never accumulate stale 3P mounts (got %d)" % int(post_stress_sum.get("fitted_count", 0)))
	_check(int(post_stress_sum.get("root_fallback_count", -1)) == 0, "40 outfit swaps must maintain 0 root fallbacks")
	_check(_count_box_meshes_under(avatar_rig) == 0, "3P rig must stay at 0 BoxMesh nodes after 40 swaps")

	# 8. Invalid F9 payload rejected cleanly; valid F9 payload restores EXACT outfit, 1P materials, and stats!
	_check(not wardrobe.import_state({"schema_version": 999}), "import_state must reject mismatched schema_version")
	_check(wardrobe.import_state(f5_parsed), "F9 import_state(f5_parsed) must succeed")

	var restored_state: Dictionary = wardrobe.export_state()
	_check(restored_state["equipped_slots"] == f5_state["equipped_slots"], "F9 restore equipped_slots must match F5 100%")
	_check(is_equal_approx(float(restored_state["environmental_wetness"]), float(f5_state["environmental_wetness"])), "F9 restore environmental_wetness mismatch")
	_check(restored_state["fp_material_overrides"] == f5_state["fp_material_overrides"], "F9 restore fp_material_overrides must match F5 100%")
	_check(is_equal_approx(float(restored_state["equipment_stats"]["armor_rating"]), float(f5_state["equipment_stats"]["armor_rating"])), "F9 restore armor_rating must match F5 100%")
	_check(is_equal_approx(float(restored_state["equipment_stats"]["cold_resist"]), float(f5_state["equipment_stats"]["cold_resist"])), "F9 restore cold_resist must match F5 100%")
	_check(bool(wardrobe.get_active_cape_config().get("enabled", false)), "F9 restore must reactivate Frostpeak Fur Cloak XPBD cape")
	_verify_fp_material_parity(player, restored_state["fp_material_overrides"] as Dictionary, "F9RestoredVanguard")

	var restored_hud_prof: Dictionary = hud.get_hud_snapshot().get("panels", {}).get("character_profile", {}) as Dictionary
	_check(is_equal_approx(float(restored_hud_prof.get("armor_rating", -1.0)), 54.0), "F9 restore must push armor_rating 54.0 back to SeedHud")

	# Clean teardown
	wardrobe.detach_from_world()
	_check(not wardrobe.is_attached(), "detach_from_world must mark wardrobe unattached")
	if host.get_parent() != null:
		host.get_parent().remove_child(host)
	host.free()


# ============================================================================
# 3. Real fp_first_person_arms_hands.glb Voxel Atlas ShaderMaterial Sync Path
# ============================================================================

func _test_fp_atlas_shader_semantic_override_path() -> void:
	var host := Node3D.new()
	host.name = "V04AtlasShaderTestHost"
	root.add_child(host)

	var player := PlayerController.new()
	player.name = "PlayerAtlas"
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	player.add_child(arm)
	var cam := Camera3D.new()
	cam.name = "Camera3D"
	arm.add_child(cam)
	host.add_child(player)

	# Inject a voxel_atlas.gdshader ShaderMaterial mesh under SculptedHandsRig mirroring
	# real fp_first_person_arms_hands.glb (`forearm.R_mesh` -> `lod0_atlas_opaque_0`)!
	var vm_root: Node3D = player.get_viewmodel_root()
	var hands_root: Node3D = vm_root.find_child("SculptedHandsRig", true, false) as Node3D
	_check(hands_root != null, "SculptedHandsRig must exist for atlas shader test")

	var atlas_mesh_node := MeshInstance3D.new()
	atlas_mesh_node.name = "forearm.R_atlas_probe"
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_uv(Vector2(0.0, 0.0)); st.add_vertex(Vector3(0.0, 0.0, 0.0))
	st.set_uv(Vector2(1.0, 0.0)); st.add_vertex(Vector3(0.1, 0.0, 0.0))
	st.set_uv(Vector2(0.5, 1.0)); st.add_vertex(Vector3(0.05, 0.1, 0.0))
	st.generate_normals()
	atlas_mesh_node.mesh = st.commit()

	var base_sm := ShaderMaterial.new()
	base_sm.shader = VoxelAtlasShader
	base_sm.resource_name = "lod0_atlas_opaque_0"
	atlas_mesh_node.material_override = base_sm
	hands_root.add_child(atlas_mesh_node)

	var wardrobe: Node = SeedWardrobe1pSyncScript.new()
	host.add_child(wardrobe)
	wardrobe.attach_to_world(player, null, null)

	# Swap to Harbor Mariner Oilskin + Vanguard Ironclad Vambraces and verify live ShaderMaterial uniforms!
	wardrobe.equip_garment("harbor_mariner_oilskin_coat")
	wardrobe.equip_garment("vanguard_ironclad_vambraces")

	var synced_mat: Material = atlas_mesh_node.material_override
	_check(synced_mat is ShaderMaterial, "Atlas mesh must stay a ShaderMaterial after wardrobe sync")
	_check(synced_mat != base_sm, "Wardrobe sync must duplicate ShaderMaterial instead of mutating shared template")
	if synced_mat is ShaderMaterial:
		var sm: ShaderMaterial = synced_mat as ShaderMaterial
		_check(bool(sm.get_shader_parameter("wardrobe_override_enabled")), "ShaderMaterial wardrobe_override_enabled must be true")
		var sh_sleeve: Color = sm.get_shader_parameter("sleeve_primary_tint") as Color
		var sh_trim_m: float = float(sm.get_shader_parameter("trim_metallic"))
		var sh_vamb_m: float = float(sm.get_shader_parameter("vambrace_metallic"))
		var sh_vamb_g: float = float(sm.get_shader_parameter("vambrace_wetness_gloss"))
		_check(_color_close(sh_sleeve, Color(0.145, 0.275, 0.305, 1.0)), "Atlas ShaderMaterial sleeve_primary_tint mismatch")
		_check(absf(sh_trim_m - 0.94) <= 0.01, "Atlas ShaderMaterial trim_metallic expected 0.94, got %.3f" % sh_trim_m)
		_check(absf(sh_vamb_m - 0.88) <= 0.01, "Atlas ShaderMaterial vambrace_metallic expected 0.88, got %.3f" % sh_vamb_m)
		_check(absf(sh_vamb_g - 0.28) <= 0.01, "Atlas ShaderMaterial vambrace_wetness_gloss expected 0.28, got %.3f" % sh_vamb_g)
		_check(sm.shader != null and sm.shader.code.contains("semantic_mat_id != 32"), "Atlas wardrobe shader must preserve semantic_mat_id == 32 (skin_living) untouched")

	# Verify reusing same ShaderMaterial instance across swaps (0 material reallocation!)
	var mat_before_swap: Material = atlas_mesh_node.material_override
	wardrobe.equip_garment("emerald_ranger_tunic")
	_check(atlas_mesh_node.material_override == mat_before_swap, "Subsequent outfit swaps must update ShaderMaterial uniforms in-place")
	if atlas_mesh_node.material_override is ShaderMaterial:
		var sh_sleeve2: Color = (atlas_mesh_node.material_override as ShaderMaterial).get_shader_parameter("sleeve_primary_tint") as Color
		_check(_color_close(sh_sleeve2, Color(0.145, 0.420, 0.255, 1.0)), "Atlas ShaderMaterial must update in-place to Emerald Ranger green")

	# Detach restores original base_sm cleanly
	wardrobe.detach_from_world()
	_check(atlas_mesh_node.material_override == base_sm, "detach_from_world must restore original atlas ShaderMaterial")

	if host.get_parent() != null:
		host.get_parent().remove_child(host)
	host.free()


func _finish_and_verify_zero_leaks() -> void:
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after cleanup" % leaked)

	if _failures.is_empty():
		print("PASS headless_v04_wardrobe_sync checks=%d leaks=%d" % [_checks_passed, leaked])
		quit(0)
	else:
		printerr("FAIL headless_v04_wardrobe_sync failures=%d passed=%d" % [_failures.size(), _checks_passed])
		quit(1)
