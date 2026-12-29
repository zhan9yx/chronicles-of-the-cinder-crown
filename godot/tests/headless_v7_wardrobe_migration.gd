extends SceneTree

## Track #16 Comprehensive Headless Verification Suite for V7 Full Wardrobe Migration:
## - 27-bone v7 Skeleton3D + DefaultBoot_L / DefaultBoot_R nodes
## - Multi-pitch resolution (1.5625 cm body/cape/footwear/gloves, 1.25 cm headwear/face)
## - Non-destructive 4-tier Hair-vs-Headwear Coexistence (OPEN_CROWN / BRIMMED_HAT / HOOD_COWL / FULL_HELM)
## - L1 Footwear Replacement & default boot restore on unequip
## - Split-Skirt (skirt_F / skirt_B) & Cape Articulation vs rigid backpack (c6_rc_pack_march_bedroll)
## - All 8 V7 1.5625 cm C-grip gloves & fail-closed PROTECTED_BODY_REGIONS mask rejection
## - 2-Phase Atomic GarmentMountTransaction (prepare -> commit, prepare -> abort, failed-prepare rollback)
## - SeedPlayerWardrobe V7 state, SeedNpcOutfit V7 8-slot & presentation, HeroWardrobe HeroRig V7 summary
## - Zero GDExtension dependency, zero errors, zero orphan nodes, zero leaked RIDs.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v7_wardrobe_migration.gd

const PlayerWardrobe := preload("res://scripts/seed_player_wardrobe.gd")
const NpcOutfit := preload("res://scripts/seed_npc_outfit.gd")
const HeroWardrobeScript := preload("res://scripts/hero_wardrobe.gd")

const V7_27_BONES: Array = [
	["root", -1, Vector3(0.0, 0.0, 0.0)],
	["pelvis", 0, Vector3(0.0, 0.9256, 0.0)],
	["spine", 1, Vector3(0.0, 0.1371, 0.0)],
	["chest", 2, Vector3(0.0, 0.1714, 0.0)],
	["neck", 3, Vector3(0.0, 0.2057, 0.0)],
	["head", 4, Vector3(0.0, 0.0514, 0.0)],
	["shoulder.L", 3, Vector3(-0.15625, 0.1799, 0.0)],
	["upperArm.L", 6, Vector3(-0.046875, -0.0291, 0.0)],
	["forearm.L", 7, Vector3(0.0, -0.2500, 0.0)],
	["hand.L", 8, Vector3(0.0, -0.21875, 0.0)],
	["shoulder.R", 3, Vector3(0.15625, 0.1799, 0.0)],
	["upperArm.R", 10, Vector3(0.046875, -0.0291, 0.0)],
	["forearm.R", 11, Vector3(0.0, -0.2500, 0.0)],
	["hand.R", 12, Vector3(0.0, -0.21875, 0.0)],
	["thigh.L", 1, Vector3(-0.078125, -0.1286, 0.0)],
	["shin.L", 14, Vector3(0.0, -0.3445, 0.0)],
	["foot.L", 15, Vector3(0.0, -0.3497, 0.03125)],
	["thigh.R", 1, Vector3(0.078125, -0.1286, 0.0)],
	["shin.R", 17, Vector3(0.0, -0.3445, 0.0)],
	["foot.R", 18, Vector3(0.0, -0.3497, 0.03125)],
	["jaw", 5, Vector3(0.0, 0.040, 0.055)],
	["eyelid.L", 5, Vector3(-0.040, 0.135, 0.095)],
	["eyelid.R", 5, Vector3(0.040, 0.135, 0.095)],
	["brow.L", 5, Vector3(-0.042, 0.160, 0.095)],
	["brow.R", 5, Vector3(0.042, 0.160, 0.095)],
	["skirt_F", 1, Vector3(0.0, -0.046875, 0.09375)],
	["skirt_B", 1, Vector3(0.0, -0.046875, -0.09375)],
]

const V7_EIGHT_GLOVES: Array[String] = [
	"glove_fingerless_travel_leather",
	"glove_wool_lined_frost_mitts",
	"glove_silk_ceremonial_dress_gloves",
	"glove_ranger_archery_bracer_gloves",
	"glove_forged_iron_vanguard_gauntlets",
	"glove_gilded_paladin_plate_gauntlets",
	"glove_arcane_runethread_caster_wraps",
	"glove_brass_riveted_smithing_gauntlets",
]

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _ran: bool = false
var _orphan_baseline: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _approx(a: float, b: float, tol: float = 0.001) -> bool:
	return absf(a - b) <= tol


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_1_v7_27bone_skeleton_and_multipitch_resolution()
	_test_2_four_tier_hair_vs_headwear_coexistence()
	_test_3_l1_footwear_replacement_and_restore()
	_test_4_split_skirt_and_cape_articulation_vs_rigid_pack()
	_test_5_eight_gloves_and_protected_regions_fail_closed()
	_test_6_two_phase_atomic_transaction_and_rid_safety()
	_test_7_player_npc_and_hero_wardrobe_v7_helpers()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = maxi(0, orphans_after - _orphan_baseline)
	_check(orphan_delta == 0, "Zero orphan node leaks at suite end (orphan_delta=%d)" % orphan_delta)

	if _failed > 0:
		printerr("FAIL headless_v7_wardrobe_migration passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, orphan_delta])
		quit(1)
	else:
		print("PASS headless_v7_wardrobe_migration checks=%d failed=0 orphan_delta=%d" % [_passed, orphan_delta])
		quit(0)
	return true


# ============================================================================
# Helpers: Real Sculpted ArrayMeshes (ZERO BoxMesh!) & 27-Bone V7 Actor Builders
# ============================================================================

func _make_sculpted_mesh(rx: float, hy: float, rz: float, sides: int = 8) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half_h: float = hy * 0.5
	for i: int in range(sides):
		var a0: float = float(i) / float(sides) * TAU
		var a1: float = float(i + 1) / float(sides) * TAU
		var p00 := Vector3(cos(a0) * rx, -half_h, sin(a0) * rz)
		var p10 := Vector3(cos(a1) * rx, -half_h, sin(a1) * rz)
		var p11 := Vector3(cos(a1) * rx * 0.92, half_h, sin(a1) * rz * 0.92)
		var p01 := Vector3(cos(a0) * rx * 0.92, half_h, sin(a0) * rz * 0.92)
		st.set_color(Color(0.88, 0.88, 0.88, 1.0))
		st.add_vertex(p00)
		st.add_vertex(p10)
		st.add_vertex(p11)
		st.add_vertex(p00)
		st.add_vertex(p11)
		st.add_vertex(p01)
	st.generate_normals()
	return st.commit()


func _make_skirt_panel_geo(is_front: bool) -> Dictionary:
	var z_sign: float = 1.0 if is_front else -1.0
	return {
		"vertices": [
			[-0.15, 0.0, 0.03 * z_sign],
			[0.15, 0.0, 0.03 * z_sign],
			[0.19, -0.42, 0.06 * z_sign],
			[-0.19, -0.42, 0.06 * z_sign],
		],
		"triangles": [[0, 1, 2], [0, 2, 3]],
	}


func _build_standalone_v7_27bone_actor(actor_name: String) -> Dictionary:
	var actor := Node3D.new()
	actor.name = actor_name
	root.add_child(actor)

	var skel := Skeleton3D.new()
	skel.name = "V7Skeleton27"
	for b_raw: Variant in V7_27_BONES:
		var b: Array = b_raw as Array
		var idx: int = skel.add_bone(str(b[0]))
		var parent_idx: int = int(b[1])
		if parent_idx >= 0:
			skel.set_bone_parent(idx, parent_idx)
		skel.set_bone_rest(idx, Transform3D(Basis.IDENTITY, b[2] as Vector3))
	skel.reset_bone_poses()
	actor.add_child(skel)

	var boot_l := MeshInstance3D.new()
	boot_l.name = "DefaultBoot_L"
	boot_l.mesh = _make_sculpted_mesh(0.0625, 0.15625, 0.109375, 8)
	boot_l.set_meta("is_default_boot", true)
	skel.add_child(boot_l)

	var boot_r := MeshInstance3D.new()
	boot_r.name = "DefaultBoot_R"
	boot_r.mesh = _make_sculpted_mesh(0.0625, 0.15625, 0.109375, 8)
	boot_r.set_meta("is_default_boot", true)
	skel.add_child(boot_r)

	var fitter := WearableFitter.new()
	fitter.name = "Fitter_" + actor_name
	actor.add_child(fitter)

	return {
		"actor": actor,
		"skeleton": skel,
		"boot_l": boot_l,
		"boot_r": boot_r,
		"fitter": fitter,
	}


func _cleanup_standalone_actor(ctx: Dictionary) -> void:
	var fitter: WearableFitter = ctx.get("fitter", null) as WearableFitter
	if fitter != null and is_instance_valid(fitter):
		fitter.unmount_all_v2()
		fitter.unfit_all(true)
		fitter.clear_cache()
	var actor: Node3D = ctx.get("actor", null) as Node3D
	if actor != null and is_instance_valid(actor):
		if actor.get_parent() != null:
			actor.get_parent().remove_child(actor)
		actor.free()


func _build_assembler_actor(actor_name: String, hairstyle_id: String = "elven_cascades") -> Dictionary:
	var host := Node3D.new()
	host.name = "Host_" + actor_name
	root.add_child(host)

	var rig := AvatarRig.new()
	rig.name = actor_name
	host.add_child(rig)
	rig.initialize_rig_v2("standard", {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": false,
	})
	rig.set_saved_hairstyle_id(hairstyle_id)

	var boot_l := MeshInstance3D.new()
	boot_l.name = "DefaultBoot_L"
	boot_l.mesh = _make_sculpted_mesh(0.0625, 0.15625, 0.109375, 8)
	rig.skeleton.add_child(boot_l)

	var boot_r := MeshInstance3D.new()
	boot_r.name = "DefaultBoot_R"
	boot_r.mesh = _make_sculpted_mesh(0.0625, 0.15625, 0.109375, 8)
	rig.skeleton.add_child(boot_r)

	var assembler := CharacterAssembler.new()
	assembler.name = "Assembler_" + actor_name
	host.add_child(assembler)
	assembler.bind_avatar(rig, null, actor_name)

	return {
		"host": host,
		"rig": rig,
		"boot_l": boot_l,
		"boot_r": boot_r,
		"assembler": assembler,
		"fitter": assembler.get_wearable_fitter(),
	}


func _cleanup_assembler_actor(ctx: Dictionary, rd: RenderingDevice = null, lifetime: RdLifetime = null) -> void:
	var assembler: CharacterAssembler = ctx.get("assembler", null) as CharacterAssembler
	if assembler != null and is_instance_valid(assembler):
		assembler.teardown(rd, lifetime)
	var host: Node3D = ctx.get("host", null) as Node3D
	if host != null and is_instance_valid(host):
		if host.get_parent() != null:
			host.get_parent().remove_child(host)
		host.free()


func _count_descendant_nodes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		for ch: Node in cur.get_children():
			count += 1
			stack.append(ch)
	return count


# ============================================================================
# 1. 27-Bone V7 Skeleton3D & Multi-Pitch Resolution
# ============================================================================

func _test_1_v7_27bone_skeleton_and_multipitch_resolution() -> void:
	var ctx: Dictionary = _build_standalone_v7_27bone_actor("V7PitchActor")
	var skel: Skeleton3D = ctx["skeleton"] as Skeleton3D
	var actor: Node3D = ctx["actor"] as Node3D
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	_check(skel.get_bone_count() == 27, "27-bone v7 Skeleton3D has exactly 27 bones (got %d)" % skel.get_bone_count())
	for req_b: String in ["root", "pelvis", "spine", "chest", "neck", "head", "hand.L", "hand.R", "foot.L", "foot.R", "jaw", "eyelid.L", "eyelid.R", "brow.L", "brow.R", "skirt_F", "skirt_B"]:
		_check(skel.find_bone(req_b) >= 0, "V7 27-bone skeleton contains '%s'" % req_b)

	# Frozen V7 constants
	_check(WearableFitter.V7_STYLE_ID == "teardown_v7_option3", "Frozen V7_STYLE_ID == teardown_v7_option3")
	_check(_approx(WearableFitter.V7_BODY_PITCH_M, 0.03125, 1e-6), "Frozen V7_BODY_PITCH_M == 0.03125m (3.125cm)")
	_check(_approx(WearableFitter.V7_GARMENT_PITCH_M, 0.015625, 1e-6), "Frozen V7_GARMENT_PITCH_M == 0.015625m (1.5625cm)")
	_check(_approx(WearableFitter.V7_HEADWEAR_PITCH_M, 0.0125, 1e-6), "Frozen V7_HEADWEAR_PITCH_M == 0.0125m (1.25cm)")
	_check(WearableFitter.V7_HAIR_COEXISTENCE_TIERS.size() == 4, "All 4 V7_HAIR_COEXISTENCE_TIERS declared")

	# Multi-pitch resolution: 1.5625 cm body/cape/footwear/gloves, 1.25 cm headwear/face
	for body_slot: String in ["upper_outfit", "lower_outfit", "waist_ornament", "cloak_backpiece", "footwear_shoes", "gloves"]:
		var p_m: float = WearableFitter.resolve_v7_garment_pitch(body_slot)
		_check(_approx(p_m, 0.015625, 1e-6), "Slot '%s' resolves to 1.5625cm (got %.6fm)" % [body_slot, p_m])
	for head_slot: String in ["headwear_hat", "face_accessory"]:
		var hp_m: float = WearableFitter.resolve_v7_garment_pitch(head_slot)
		_check(_approx(hp_m, 0.0125, 1e-6), "Slot '%s' resolves to 1.25cm (got %.6fm)" % [head_slot, hp_m])

	# Slot bone resolution for new V7 candidates (zero root fallback!)
	_check(fitter.resolve_slot_bone_name(actor, "skirt_f") == "skirt_F", "SLOT_BONE_CANDIDATES skirt_f -> skirt_F")
	_check(fitter.resolve_slot_bone_name(actor, "skirt_b") == "skirt_B", "SLOT_BONE_CANDIDATES skirt_b -> skirt_B")
	_check(fitter.resolve_slot_bone_name(actor, "cape_curtain") == "chest", "SLOT_BONE_CANDIDATES cape_curtain -> chest fallback")
	_check(fitter.resolve_slot_bone_name(actor, "gloves") == "hand.L", "SLOT_BONE_CANDIDATES gloves -> hand.L")

	_cleanup_standalone_actor(ctx)


# ============================================================================
# 2. All 4 Hair-vs-Headwear Coexistence Tiers (Non-Destructive)
# ============================================================================

func _test_2_four_tier_hair_vs_headwear_coexistence() -> void:
	var ctx: Dictionary = _build_standalone_v7_27bone_actor("V7HairCoexActor")
	var actor: Node3D = ctx["actor"] as Node3D
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter
	var saved_hair: String = "elven_cascades"

	# Direct static classifier checks across all 4 tiers + explicit overrides
	_check(WearableFitter.classify_v7_hair_coexistence_tier("") == "OPEN_CROWN", "Bare classifies as OPEN_CROWN")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c2_ward_hat_astral_starlight_circlet") == "OPEN_CROWN", "Circlet classifies as OPEN_CROWN")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c11_wdb_drow_gloamcrystal_shadehat") == "BRIMMED_HAT", "Shadehat classifies as BRIMMED_HAT")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c5_wrd_head_pleated_linen_traveler_hood") == "HOOD_COWL", "Traveler hood classifies as HOOD_COWL")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c6_mhg_arm_frosthorn_helm") == "FULL_HELM", "Frosthorn helm classifies as FULL_HELM")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c11_mhg_sulfurox_bighorn_warcrown") == "FULL_HELM", "Warcrown matches V7WardrobeAdapter FULL_HELM")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c7_apex_gear_magmacrown_tyrant") == "FULL_HELM", "Magmacrown matches V7WardrobeAdapter FULL_HELM")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c8_end_gear_starfall_prismdrake") == "FULL_HELM", "Prismdrake matches V7WardrobeAdapter FULL_HELM")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c11_wdb_tiefling_hornwrap_headscarf") == "HOOD_COWL", "Headscarf matches V7WardrobeAdapter HOOD_COWL")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("c6_rc_face_angled_eyepatch", {"host_slot": "face_accessory"}) == "OPEN_CROWN", "face_accessory always classifies as OPEN_CROWN")
	_check(WearableFitter.is_v7_rigid_backpiece("c6_rc_pack_oxhide_rucksack", {}, "cloak_backpiece") == true, "Oxhide rucksack matches V7WardrobeAdapter rigid_backpiece")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("custom_item", {"hair_coexistence_tier": "HOOD_COWL"}) == "HOOD_COWL", "Explicit top-level hair_coexistence_tier honored")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("custom_item", {"v7_adaptation": {"hair_coexistence_tier": "FULL_HELM"}}) == "FULL_HELM", "Explicit v7_adaptation.hair_coexistence_tier honored")
	_check(WearableFitter.classify_v7_hair_coexistence_tier("custom_item", {"hair_coexistence": {"tier": "BRIMMED_HAT"}}) == "BRIMMED_HAT", "Explicit hair_coexistence.tier honored")

	# Bare live state
	var st_bare: Dictionary = fitter.compute_v7_hair_coexistence_state(saved_hair)
	_check(str(st_bare["active_tier"]) == "OPEN_CROWN", "Bare live tier is OPEN_CROWN")
	_check(str(st_bare["hair_render_variant"]) == "hair.default", "Bare live variant is hair.default")
	_check(str(st_bare["saved_hairstyle_id"]) == saved_hair and not bool(st_bare["hairstyle_mutated"]), "Bare preserves saved_hairstyle_id")
	_check(bool(st_bare["preserve_beard"]) and bool(st_bare["preserve_bangs"]), "Bare preserves beard & bangs")

	var tiers_sequence: Array[Dictionary] = [
		{
			"id": "c2_ward_hat_astral_starlight_circlet",
			"mount_slot": "crown",
			"expected_tier": "OPEN_CROWN",
			"expected_variant": "hair.default",
			"expected_bangs": true,
		},
		{
			"id": "c11_wdb_drow_gloamcrystal_shadehat",
			"mount_slot": "hat",
			"expected_tier": "BRIMMED_HAT",
			"expected_variant": "hair.under_hat",
			"expected_bangs": true,
		},
		{
			"id": "c5_wrd_head_pleated_linen_traveler_hood",
			"mount_slot": "hat",
			"expected_tier": "HOOD_COWL",
			"expected_variant": "hair.under_hood",
			"expected_bangs": true,
		},
		{
			"id": "c6_mhg_arm_frosthorn_helm",
			"mount_slot": "helmet",
			"expected_tier": "FULL_HELM",
			"expected_variant": "hair.under_helmet",
			"expected_bangs": false,
		},
	]

	for case_d: Dictionary in tiers_sequence:
		var hw_id: String = str(case_d["id"])
		var plan: Dictionary = {
			"item_id": hw_id,
			"item_instance_id": "inst_hw_slot",
			"host_slot": "headwear_hat",
			"mount_slots": [str(case_d["mount_slot"])],
			"layer": 2 if str(case_d["mount_slot"]) != "helmet" else 3,
			"required_bones": ["head"],
			"rigid_sockets": [
				{
					"part_id": "hw_shell",
					"socket_id": "head.crown",
					"mesh": _make_sculpted_mesh(0.125, 0.14, 0.125, 10),
					"uniform_scale": 1.0,
				},
			],
		}
		var mount_res: Dictionary = fitter.fit_garment_plan(actor, plan, {"mount_key": "inst_hw_slot"})
		_check(bool(mount_res.get("ok", false)), "Mount headwear '%s' succeeds" % hw_id)
		var v7a: Dictionary = mount_res.get("v7_adaptation", {}) as Dictionary
		_check(_approx(float(v7a.get("target_pitch_m", 0.0)), 0.0125, 1e-6), "Headwear '%s' v7_adaptation pitch is 1.25cm" % hw_id)
		_check(str(v7a.get("hair_coexistence_tier", "")) == str(case_d["expected_tier"]), "Headwear '%s' v7_adaptation tier == %s" % [hw_id, str(case_d["expected_tier"])])

		var st: Dictionary = fitter.compute_v7_hair_coexistence_state(saved_hair)
		_check(str(st["saved_hairstyle_id"]) == saved_hair, "Headwear '%s' never mutates saved_hairstyle_id" % hw_id)
		_check(not bool(st["hairstyle_mutated"]), "Headwear '%s' reports hairstyle_mutated == false" % hw_id)
		_check(str(st["active_tier"]) == str(case_d["expected_tier"]), "Live tier for '%s' == %s (got %s)" % [hw_id, str(case_d["expected_tier"]), str(st["active_tier"])])
		_check(str(st["hair_render_variant"]) == str(case_d["expected_variant"]), "Live variant for '%s' == %s (got %s)" % [hw_id, str(case_d["expected_variant"]), str(st["hair_render_variant"])])
		_check(bool(st["preserve_beard"]), "Headwear '%s' preserves beard" % hw_id)
		_check(bool(st["preserve_bangs"]) == bool(case_d["expected_bangs"]), "Headwear '%s' preserve_bangs == %s" % [hw_id, str(case_d["expected_bangs"])])
		_check(str(st["source_headwear_id"]) == hw_id, "Headwear '%s' recorded as source_headwear_id" % hw_id)

	# Unequip headwear -> returns cleanly to OPEN_CROWN / hair.default with saved_hairstyle_id intact!
	var un_res: Dictionary = fitter.unmount_garment_v2("inst_hw_slot")
	_check(bool(un_res.get("ok", false)), "Unequip headwear succeeds")
	var st_after: Dictionary = fitter.compute_v7_hair_coexistence_state(saved_hair)
	_check(str(st_after["active_tier"]) == "OPEN_CROWN" and str(st_after["hair_render_variant"]) == "hair.default", "Unequip headwear restores OPEN_CROWN / hair.default")
	_check(str(st_after["saved_hairstyle_id"]) == saved_hair and not bool(st_after["hairstyle_mutated"]), "Unequip headwear leaves saved_hairstyle_id untouched")

	_cleanup_standalone_actor(ctx)


# ============================================================================
# 3. L1 Footwear Replacement & Default Boot Restore
# ============================================================================

func _test_3_l1_footwear_replacement_and_restore() -> void:
	var ctx: Dictionary = _build_standalone_v7_27bone_actor("V7FootwearActor")
	var actor: Node3D = ctx["actor"] as Node3D
	var boot_l: MeshInstance3D = ctx["boot_l"] as MeshInstance3D
	var boot_r: MeshInstance3D = ctx["boot_r"] as MeshInstance3D
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	_check(boot_l.visible and boot_r.visible, "DefaultBoot_L and DefaultBoot_R start visible")
	_check(not fitter.is_l1_footwear_active(), "is_l1_footwear_active() starts false")

	var boot_plan: Dictionary = {
		"item_id": "c2_ward_shoe_morningstar_buckled_cavalier_boots",
		"item_instance_id": "inst_cavalier_boots",
		"host_slot": "footwear_shoes",
		"mount_slots": ["foot.L", "foot.R"],
		"layer": 1,
		"required_bones": ["foot.L", "foot.R"],
		"v7_adaptation": {"footwear_l1": true, "target_pitch_m": 0.015625},
		"bone_parts": [
			{"part_id": "cavalier_boot_l", "primary_bone": "foot.L", "mesh": _make_sculpted_mesh(0.068, 0.24, 0.115, 8)},
			{"part_id": "cavalier_boot_r", "primary_bone": "foot.R", "mesh": _make_sculpted_mesh(0.068, 0.24, 0.115, 8)},
		],
	}
	var m_res: Dictionary = fitter.fit_garment_plan(actor, boot_plan, {"mount_key": "inst_cavalier_boots"})
	_check(bool(m_res.get("ok", false)), "Mounting L1 footwear_shoes succeeds")
	_check(fitter.is_l1_footwear_active(), "is_l1_footwear_active() == true after mounting footwear_shoes")
	_check(not boot_l.visible and not boot_r.visible, "DefaultBoot_L and DefaultBoot_R hidden (zero double-stacking)")

	# Mounted stock boot nodes themselves MUST remain visible!
	var mrec: Dictionary = fitter.get_v2_mount_record("inst_cavalier_boots")
	var stock_visible_count: int = 0
	for mn_v: Variant in mrec.get("mounted_nodes", []) as Array:
		if mn_v is Node3D and (mn_v as Node3D).visible:
			stock_visible_count += 1
	_check(stock_visible_count == 2, "Both mounted stock boot nodes stay visible (count=%d)" % stock_visible_count)

	# Explicit sync_l1_footwear_boot_visibility check
	var sync_on: Dictionary = fitter.sync_l1_footwear_boot_visibility(actor)
	_check(bool(sync_on.get("ok", false)) and bool(sync_on.get("footwear_l1_active", false)) and not bool(sync_on.get("default_boots_visible", true)), "sync_l1_footwear_boot_visibility confirms L1 active & defaults hidden")

	# Unequip restores both default boots 100%!
	var u_res: Dictionary = fitter.unmount_garment_v2("inst_cavalier_boots")
	_check(bool(u_res.get("ok", false)), "Unequipping L1 footwear succeeds")
	_check(not fitter.is_l1_footwear_active(), "is_l1_footwear_active() == false after unequip")
	_check(boot_l.visible and boot_r.visible, "DefaultBoot_L and DefaultBoot_R restored 100% visible after unequip")

	_cleanup_standalone_actor(ctx)


# ============================================================================
# 4. Split-Skirt & Cape Articulation vs Rigid Backpack
# ============================================================================

func _test_4_split_skirt_and_cape_articulation_vs_rigid_pack() -> void:
	var ctx: Dictionary = _build_standalone_v7_27bone_actor("V7ArticulationActor")
	var actor: Node3D = ctx["actor"] as Node3D
	var skel: Skeleton3D = ctx["skeleton"] as Skeleton3D
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	# Mount split-skirt garment (`skirt_F` + `skirt_B`)
	var sf_geo: Dictionary = _make_skirt_panel_geo(true)
	var sb_geo: Dictionary = _make_skirt_panel_geo(false)
	var skirt_plan: Dictionary = {
		"item_id": "c11_wdb_drow_cavern_split_skirt",
		"item_instance_id": "inst_split_skirt",
		"host_slot": "lower_outfit",
		"mount_slots": ["skirt"],
		"layer": 2,
		"opt_tier": "G-OPT12",
		"required_bones": ["pelvis", "skirt_F", "skirt_B"],
		"split_skirt_panels": [
			{"part_id": "skirt_front", "side": "front", "bone": "skirt_F", "vertices": sf_geo["vertices"], "triangles": sf_geo["triangles"]},
			{"part_id": "skirt_back", "side": "back", "bone": "skirt_B", "vertices": sb_geo["vertices"], "triangles": sb_geo["triangles"]},
		],
	}
	var skirt_res: Dictionary = fitter.fit_garment_plan(actor, skirt_plan, {"mount_key": "inst_split_skirt"})
	_check(bool(skirt_res.get("ok", false)), "Mount split-skirt (skirt_F + skirt_B) succeeds")
	_check(bool((skirt_res.get("v7_adaptation", {}) as Dictionary).get("split_skirt", false)), "Split-skirt v7_adaptation.split_skirt == true")

	# Mount soft cape (`cloak_backpiece`, rigid_backpiece == false)
	var cape_plan: Dictionary = {
		"item_id": "c7_cloth_cape_crimson_velvet",
		"item_instance_id": "inst_soft_cape",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"required_bones": ["chest"],
		"bone_parts": [
			{"part_id": "cape_curtain_panel", "primary_bone": "chest", "mesh": _make_sculpted_mesh(0.22, 0.72, 0.04, 8)},
		],
	}
	var cape_res: Dictionary = fitter.fit_garment_plan(actor, cape_plan, {"mount_key": "inst_soft_cape"})
	_check(bool(cape_res.get("ok", false)), "Mount soft cape succeeds")
	_check(not bool((cape_res.get("v7_adaptation", {}) as Dictionary).get("rigid_backpiece", true)), "Soft cape has rigid_backpiece == false")

	# Mount rigid backpack (`c6_rc_pack_march_bedroll`) -> strictly bound to chest/torso with rigid_backpiece == true!
	var pack_plan: Dictionary = {
		"item_id": "c6_rc_pack_march_bedroll",
		"item_instance_id": "inst_march_pack",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["back_accessory"],
		"layer": 4,
		"required_bones": ["chest"],
		"rigid_sockets": [
			{"part_id": "bedroll_pack", "socket_id": "back.high", "mesh": _make_sculpted_mesh(0.18, 0.34, 0.12, 8), "uniform_scale": 1.0},
		],
	}
	var pack_res: Dictionary = fitter.fit_garment_plan(actor, pack_plan, {"mount_key": "inst_march_pack"})
	_check(bool(pack_res.get("ok", false)), "Mount rigid backpack c6_rc_pack_march_bedroll succeeds")
	var pack_v7: Dictionary = pack_res.get("v7_adaptation", {}) as Dictionary
	_check(bool(pack_v7.get("rigid_backpiece", false)), "c6_rc_pack_march_bedroll flags rigid_backpiece == true")
	_check((pack_res.get("attached_bones", []) as Array).has("chest"), "c6_rc_pack_march_bedroll strictly bound to chest")

	# Capture pack child's initial rotation so we prove it NEVER swings like a soft cape
	var pack_rec: Dictionary = fitter.get_v2_mount_record("inst_march_pack")
	var pack_att: BoneAttachment3D = (pack_rec["mounted_nodes"] as Array)[0] as BoneAttachment3D
	var pack_child: Node3D = pack_att.get_child(0) as Node3D
	var pack_rest_rot: Vector3 = pack_child.rotation

	# Step 1: Walk stride (-28 deg / +20 deg)
	var walk_art: Dictionary = fitter.update_v7_split_skirt_and_cape_articulation(skel, -28.0, 20.0, 0.0)
	_check(bool(walk_art.get("ok", false)), "Walk stride articulation succeeds")
	_check(_approx(float(walk_art["skirt_f_deg"]), -33.0, 0.01), "Walk stride rotates skirt_F to -33.0 deg (got %.2f)" % float(walk_art["skirt_f_deg"]))
	_check(_approx(float(walk_art["skirt_b_deg"]), 25.0, 0.01), "Walk stride rotates skirt_B to +25.0 deg (got %.2f)" % float(walk_art["skirt_b_deg"]))
	_check(float(walk_art["cape_tilt_deg"]) >= 16.0, "Walk stride tilts cape curtain >= +16 deg (got %.2f)" % float(walk_art["cape_tilt_deg"]))
	_check(int(walk_art["tilted_cape_nodes"]) >= 1, "Soft cape node rotated during walk stride")
	_check(int(walk_art["rigid_backpieces_skipped"]) == 1, "Rigid backpack skipped during soft cape tilt")

	var sf_bone_deg: float = rad_to_deg(skel.get_bone_pose_rotation(skel.find_bone("skirt_F")).get_euler().x)
	var sb_bone_deg: float = rad_to_deg(skel.get_bone_pose_rotation(skel.find_bone("skirt_B")).get_euler().x)
	_check(_approx(sf_bone_deg, -33.0, 0.1), "Skeleton3D skirt_F bone rotated to -33.0 deg (got %.2f)" % sf_bone_deg)
	_check(_approx(sb_bone_deg, 25.0, 0.1), "Skeleton3D skirt_B bone rotated to +25.0 deg (got %.2f)" % sb_bone_deg)
	_check(pack_child.rotation.is_equal_approx(pack_rest_rot), "Rigid backpack rotation remains strictly unchanged during walk stride")

	# Step 2: Overhead weapon swing (-128 deg)
	var swing_art: Dictionary = fitter.update_v7_split_skirt_and_cape_articulation(skel, -28.0, 20.0, -128.0)
	_check(float(swing_art["cape_tilt_deg"]) >= 20.0, "Overhead weapon swing (-128 deg) tilts cape curtain >= +20 deg (got %.2f)" % float(swing_art["cape_tilt_deg"]))
	_check(pack_child.rotation.is_equal_approx(pack_rest_rot), "Rigid backpack stays locked to chest during overhead swing")

	_cleanup_standalone_actor(ctx)


# ============================================================================
# 5. All 8 V7 1.5625cm C-Grip Gloves & Fail-Closed Protected Regions
# ============================================================================

func _test_5_eight_gloves_and_protected_regions_fail_closed() -> void:
	var ctx: Dictionary = _build_standalone_v7_27bone_actor("V7GlovesActor")
	var actor: Node3D = ctx["actor"] as Node3D
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	for idx: int in range(V7_EIGHT_GLOVES.size()):
		var gid: String = V7_EIGHT_GLOVES[idx]
		var has_cuffs: bool = gid.contains("bracer") or gid.contains("gauntlets")
		var parts: Array = [
			{"part_id": "hand_l", "primary_bone": "hand.L", "mesh": _make_sculpted_mesh(0.042, 0.085, 0.042, 8)},
			{"part_id": "hand_r", "primary_bone": "hand.R", "mesh": _make_sculpted_mesh(0.042, 0.085, 0.042, 8)},
		]
		var req_bones: Array = ["hand.L", "hand.R"]
		var mslots: Array = ["glove.L", "glove.R"]
		if has_cuffs:
			parts.append({"part_id": "cuff_l", "primary_bone": "forearm.L", "mesh": _make_sculpted_mesh(0.048, 0.11, 0.048, 8)})
			parts.append({"part_id": "cuff_r", "primary_bone": "forearm.R", "mesh": _make_sculpted_mesh(0.048, 0.11, 0.048, 8)})
			req_bones.append("forearm.L")
			req_bones.append("forearm.R")
			mslots.append("bracer.L")
			mslots.append("bracer.R")

		var gplan: Dictionary = {
			"item_id": gid,
			"item_instance_id": "inst_v7_gloves",
			"host_slot": "gloves",
			"mount_slots": mslots,
			"layer": 2,
			"required_bones": req_bones,
			"body_mask": [],
			"bone_parts": parts,
		}
		var gres: Dictionary = fitter.fit_garment_plan(actor, gplan, {"mount_key": "inst_v7_gloves"})
		_check(bool(gres.get("ok", false)), "Mount V7 C-grip glove [%d/8] '%s' succeeds" % [idx + 1, gid])
		var ab: Array = gres.get("attached_bones", []) as Array
		_check(ab.has("hand.L") and ab.has("hand.R"), "Glove '%s' mounts cleanly to hand.L and hand.R" % gid)
		if has_cuffs:
			_check(ab.has("forearm.L") and ab.has("forearm.R"), "Gauntlet/bracer glove '%s' also binds forearm.L and forearm.R cuffs" % gid)
		var v7a: Dictionary = gres.get("v7_adaptation", {}) as Dictionary
		_check(bool(v7a.get("gloves_native", false)), "Glove '%s' flags v7_adaptation.gloves_native == true" % gid)
		_check(_approx(float(v7a.get("target_pitch_m", 0.0)), 0.015625, 1e-6), "Glove '%s' pitch == 1.5625cm" % gid)

	# Also test single top-level resource mount with host_slot == "gloves" -> automatically routes to hand.L + hand.R!
	var auto_glove: Dictionary = {
		"item_id": "glove_fingerless_travel_leather",
		"item_instance_id": "inst_v7_gloves",
		"host_slot": "gloves",
		"layer": 2,
		"body_mask": [],
		"mesh_resource_or_glb": _make_sculpted_mesh(0.042, 0.085, 0.042, 8),
	}
	var auto_res: Dictionary = fitter.fit_garment_plan(actor, auto_glove, {"mount_key": "inst_v7_gloves"})
	_check(bool(auto_res.get("ok", false)) and (auto_res.get("attached_bones", []) as Array).has("hand.L") and (auto_res.get("attached_bones", []) as Array).has("hand.R"),
		"Top-level gloves plan routes automatically to hand.L & hand.R")
	fitter.unmount_garment_v2("inst_v7_gloves")

	# Fail-closed rejection of ALL 4 PROTECTED_BODY_REGIONS (HEAD, NECK, HAND_L, HAND_R)!
	for prot_reg: String in ["HEAD", "NECK", "HAND_L", "HAND_R"]:
		var bad_plan: Dictionary = {
			"item_id": "illegal_mask_" + prot_reg.to_lower(),
			"item_instance_id": "inst_bad_" + prot_reg,
			"host_slot": "gloves",
			"mount_slots": ["glove.L", "glove.R"],
			"layer": 2,
			"body_mask": [prot_reg],
			"bone_parts": [
				{"part_id": "hand_l", "primary_bone": "hand.L", "mesh": _make_sculpted_mesh(0.04, 0.08, 0.04, 8)},
			],
		}
		var bad_res: Dictionary = fitter.fit_garment_plan(actor, bad_plan)
		_check(not bool(bad_res.get("ok", true)), "Masking protected region '%s' must be rejected fail-closed" % prot_reg)
		_check(str(bad_res.get("error", "")) == WearableFitter.V2_ERROR_PROTECTED_MASK,
			"Masking '%s' returns V2_ERROR_PROTECTED_MASK (got '%s')" % [prot_reg, str(bad_res.get("error", ""))])

	_cleanup_standalone_actor(ctx)


# ============================================================================
# 6. 2-Phase Atomic GarmentMountTransaction (`prepare -> commit / abort / rollback`) + RID Safety
# ============================================================================

func _test_6_two_phase_atomic_transaction_and_rid_safety() -> void:
	var ctx: Dictionary = _build_assembler_actor("V7TxHero", "elven_cascades")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var boot_l: MeshInstance3D = ctx["boot_l"] as MeshInstance3D
	var boot_r: MeshInstance3D = ctx["boot_r"] as MeshInstance3D
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var nodes_initial: int = _count_descendant_nodes(rig)

	var hood_plan: Dictionary = {
		"item_id": "c5_wrd_head_pleated_linen_traveler_hood",
		"item_instance_id": "inst_tx_hood",
		"host_slot": "headwear_hat",
		"mount_slots": ["hat"],
		"layer": 2,
		"legacy_cultural_base": true,
		"required_bones": ["head"],
		"rigid_sockets": [
			{"part_id": "hood_shell", "socket_id": "head.crown", "mesh": _make_sculpted_mesh(0.13, 0.16, 0.13, 10), "uniform_scale": 1.0},
		],
	}
	var boot_plan: Dictionary = {
		"item_id": "v7_test_l1_boots",
		"item_instance_id": "inst_tx_boots",
		"host_slot": "footwear_shoes",
		"mount_slots": ["foot.L", "foot.R"],
		"layer": 1,
		"required_bones": ["foot.L", "foot.R"],
		"v7_adaptation": {"footwear_l1": true},
		"bone_parts": [
			{"part_id": "boot_l", "primary_bone": "foot.L", "mesh": _make_sculpted_mesh(0.065, 0.22, 0.11, 8)},
			{"part_id": "boot_r", "primary_bone": "foot.R", "mesh": _make_sculpted_mesh(0.065, 0.22, 0.11, 8)},
		],
	}
	var sf_geo: Dictionary = _make_skirt_panel_geo(true)
	var sb_geo: Dictionary = _make_skirt_panel_geo(false)
	var skirt_plan: Dictionary = {
		"item_id": "v7_test_split_skirt",
		"item_instance_id": "inst_tx_skirt",
		"host_slot": "lower_outfit",
		"mount_slots": ["skirt"],
		"layer": 2,
		"opt_tier": "G-OPT12",
		"required_bones": ["pelvis", "skirt_F", "skirt_B"],
		"split_skirt_panels": [
			{"part_id": "sf", "side": "front", "bone": "skirt_F", "vertices": sf_geo["vertices"], "triangles": sf_geo["triangles"]},
			{"part_id": "sb", "side": "back", "bone": "skirt_B", "vertices": sb_geo["vertices"], "triangles": sb_geo["triangles"]},
		],
	}
	var glove_plan: Dictionary = {
		"item_id": "glove_fingerless_travel_leather",
		"item_instance_id": "inst_tx_gloves",
		"host_slot": "gloves",
		"mount_slots": ["glove.L", "glove.R"],
		"layer": 2,
		"required_bones": ["hand.L", "hand.R"],
		"bone_parts": [
			{"part_id": "gl_l", "primary_bone": "hand.L", "mesh": _make_sculpted_mesh(0.042, 0.085, 0.042, 8)},
			{"part_id": "gl_r", "primary_bone": "hand.R", "mesh": _make_sculpted_mesh(0.042, 0.085, 0.042, 8)},
		],
	}

	# A. prepare -> abort (zero live mutations, exact preserved_v7_state, 0 leaked nodes)
	var prep_abort: Dictionary = assembler.prepare_batch([hood_plan, boot_plan, skirt_plan, glove_plan], [], false, "cmd_v7_abort_1")
	_check(bool(prep_abort.get("ok", false)) and str(prep_abort.get("state", "")) == GarmentMountTransaction.STATE_PREPARED, "TX A prepare_batch succeeds")
	var proj_v7: Dictionary = prep_abort.get("projected_v7_state", {}) as Dictionary
	_check(str(proj_v7.get("hair_coexistence_tier", "")) == "HOOD_COWL", "TX A projected_v7_state predicts HOOD_COWL")
	_check(str(proj_v7.get("hair_render_variant", "")) == "hair.under_hood", "TX A projected_v7_state predicts hair.under_hood")
	_check(bool(proj_v7.get("footwear_l1_active", false)), "TX A projected_v7_state predicts footwear_l1_active")
	_check(bool(proj_v7.get("split_skirt_active", false)), "TX A projected_v7_state predicts split_skirt_active")
	_check(bool(proj_v7.get("gloves_equipped", false)), "TX A projected_v7_state predicts gloves_equipped")
	_check(_count_descendant_nodes(rig) == nodes_initial and assembler.get_revision() == 0, "TX A prepare mutates 0 live nodes & keeps rev == 0")
	_check(boot_l.visible and boot_r.visible, "TX A prepare does NOT toggle live DefaultBoot visibility")

	var ab_res: Dictionary = assembler.abort_tx(str(prep_abort["tx_id"]))
	_check(bool(ab_res.get("ok", false)) and str(ab_res.get("state", "")) == GarmentMountTransaction.STATE_ABORTED, "TX A abort succeeds")
	_check(bool(ab_res.get("zero_mutations", false)) and int(ab_res.get("preserved_revision", -1)) == 0, "TX A abort confirms zero mutations & rev == 0")
	var pres_v7: Dictionary = ab_res.get("preserved_v7_state", {}) as Dictionary
	_check(str(pres_v7.get("hair_coexistence_tier", "")) == "OPEN_CROWN" and not bool(pres_v7.get("footwear_l1_active", true)) and not bool(pres_v7.get("gloves_equipped", true)),
		"TX A abort restores preserved_v7_state cleanly")
	_check(_count_descendant_nodes(rig) == nodes_initial, "TX A abort leaves live scene tree untouched")

	# B. Failed-prepare rollbacks (invalid protected mask & missing mesh) -> 0 mutations, rev == 0
	var bad_mask_plan: Dictionary = glove_plan.duplicate(true)
	bad_mask_plan["item_instance_id"] = "inst_bad_mask_tx"
	bad_mask_plan["body_mask"] = ["HAND_R"]
	var fail_mask: Dictionary = assembler.prepare_batch([hood_plan, bad_mask_plan], [], false, "cmd_v7_fail_mask")
	_check(not bool(fail_mask.get("ok", true)) and str(fail_mask.get("error", "")) == WearableFitter.V2_ERROR_PROTECTED_MASK,
		"TX B1 failed-prepare rejects HAND_R protected mask atomically")
	_check(assembler.get_revision() == 0 and _count_descendant_nodes(rig) == nodes_initial, "TX B1 leaves scene tree & rev == 0 untouched")

	var bad_mesh_plan: Dictionary = {
		"item_id": "v7_missing_mesh_piece",
		"item_instance_id": "inst_bad_mesh_tx",
		"host_slot": "upper_outfit",
		"mount_slots": ["outer_top"],
		"layer": 2,
		"mesh_resource_or_glb": "res://assets/catalog/definitely_missing_v7_garment.glb",
	}
	var fail_mesh: Dictionary = assembler.prepare_batch([hood_plan, bad_mesh_plan], [], false, "cmd_v7_fail_mesh")
	_check(not bool(fail_mesh.get("ok", true)) and str(fail_mesh.get("error", "")) == WearableFitter.V2_ERROR_MISSING_RESOURCE,
		"TX B2 failed-prepare rolls back staged hood on missing mesh")
	_check(assembler.get_revision() == 0 and _count_descendant_nodes(rig) == nodes_initial, "TX B2 leaves scene tree & rev == 0 untouched")

	# C. prepare -> commit full V7 outfit -> verify rev == 1, v7_state receipt, DefaultBoots hidden, saved_hairstyle_mutated == false!
	var prep_commit: Dictionary = assembler.prepare_batch([hood_plan, boot_plan, skirt_plan, glove_plan], [], false, "cmd_v7_commit_1")
	_check(bool(prep_commit.get("ok", false)), "TX C prepare_batch succeeds")
	var com_res: Dictionary = assembler.commit_tx(str(prep_commit["tx_id"]))
	_check(bool(com_res.get("ok", false)) and str(com_res.get("state", "")) == GarmentMountTransaction.STATE_MOUNTED, "TX C commit_tx succeeds")
	_check(int(com_res.get("previous_revision", -1)) == 0 and int(com_res.get("committed_revision", -1)) == 1, "TX C increments revision 0 -> 1")
	var v7_st: Dictionary = com_res.get("v7_state", {}) as Dictionary
	_check(not bool(v7_st.get("saved_hairstyle_mutated", true)), "TX C receipt confirms saved_hairstyle_mutated == false")
	_check(str(v7_st.get("saved_hairstyle_id", "")) == "elven_cascades", "TX C receipt preserves saved_hairstyle_id == elven_cascades")
	_check(str(v7_st.get("hair_coexistence_tier", "")) == "HOOD_COWL", "TX C receipt hair_coexistence_tier == HOOD_COWL")
	_check(str(v7_st.get("hair_render_variant", "")) == "hair.under_hood", "TX C receipt hair_render_variant == hair.under_hood")
	_check(bool(v7_st.get("footwear_l1_active", false)), "TX C receipt footwear_l1_active == true")
	_check(bool(v7_st.get("split_skirt_active", false)), "TX C receipt split_skirt_active == true")
	_check(bool(v7_st.get("gloves_equipped", false)), "TX C receipt gloves_equipped == true")
	_check(not boot_l.visible and not boot_r.visible, "TX C commit hides DefaultBoot_L & DefaultBoot_R")

	# D. Swap hood -> full helm via atomic tx -> rev == 2, tier == FULL_HELM, saved_hairstyle still intact!
	var helm_plan: Dictionary = {
		"item_id": "c6_mhg_arm_frosthorn_helm",
		"item_instance_id": "inst_tx_helm",
		"host_slot": "headwear_hat",
		"mount_slots": ["helmet"],
		"layer": 3,
		"legacy_cultural_base": true,
		"required_bones": ["head"],
		"rigid_sockets": [
			{"part_id": "helm_shell", "socket_id": "head.crown", "mesh": _make_sculpted_mesh(0.135, 0.19, 0.135, 10), "uniform_scale": 1.0},
		],
	}
	var swap_res: Dictionary = assembler.swap_garment_plan(helm_plan, "cmd_v7_swap_helm")
	_check(bool(swap_res.get("ok", false)) and int(swap_res.get("committed_revision", -1)) == 2, "TX D swap to helm increments revision -> 2")
	var v7_helm: Dictionary = swap_res.get("v7_state", {}) as Dictionary
	_check(str(v7_helm.get("hair_coexistence_tier", "")) == "FULL_HELM" and str(v7_helm.get("hair_render_variant", "")) == "hair.under_helmet",
		"TX D swap transitions to FULL_HELM / hair.under_helmet")
	_check(not bool(v7_helm.get("saved_hairstyle_mutated", true)) and rig.get_saved_hairstyle_id() == "elven_cascades",
		"TX D swap never mutates AvatarRig.saved_hairstyle_id")

	# E. Unequip boots via atomic tx -> rev == 3, DefaultBoot_L/R restored!
	var rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	var lifetime: RdLifetime = RdLifetime.new()
	var un_boots: Dictionary = assembler.unequip_garment("inst_tx_boots", "cmd_v7_unequip_boots", rd, lifetime)
	_check(bool(un_boots.get("ok", false)) and int(un_boots.get("committed_revision", -1)) == 3, "TX E unequip boots increments revision -> 3")
	_check(not bool((un_boots.get("v7_state", {}) as Dictionary).get("footwear_l1_active", true)), "TX E receipt footwear_l1_active == false")
	_check(boot_l.visible and boot_r.visible, "TX E unequip restores DefaultBoot_L & DefaultBoot_R")

	_cleanup_assembler_actor(ctx, rd, lifetime)
	_check(int(lifetime.get_active_counts().get("total", -1)) == 0, "Zero leaked GPU RIDs in RdLifetime after teardown")
	if rd != null:
		rd.free()


# ============================================================================
# 7. SeedPlayerWardrobe V7 State, SeedNpcOutfit V7 Presentation & HeroWardrobe HeroRig V7
# ============================================================================

func _test_7_player_npc_and_hero_wardrobe_v7_helpers() -> void:
	# 7A. SeedPlayerWardrobe SLOT_NAMES & compute_outfit_v7_state
	_check(str(PlayerWardrobe.SLOT_NAMES.get("gloves", "")) == "手套", "SeedPlayerWardrobe.SLOT_NAMES has gloves -> 手套")

	var player_outfit_1: Dictionary = {
		"headwear_hat": {"asset_id": "c11_wdb_drow_gloamcrystal_shadehat"},
		"lower_outfit": {"asset_id": "c11_wdb_drow_cavern_split_skirt"},
		"footwear_shoes": {"asset_id": "c2_ward_shoe_morningstar_buckled_cavalier_boots"},
		"gloves": {"asset_id": "glove_ranger_archery_bracer_gloves"},
	}
	var p_v7_1: Dictionary = PlayerWardrobe.compute_outfit_v7_state(player_outfit_1, "steppe_braid_03")
	_check(str(p_v7_1["saved_hairstyle_id"]) == "steppe_braid_03" and not bool(p_v7_1["hairstyle_mutated"]), "PlayerWardrobe preserves saved_hairstyle_id")
	_check(str(p_v7_1["hair_coexistence_tier"]) == "BRIMMED_HAT" and str(p_v7_1["hair_render_variant"]) == "hair.under_hat", "PlayerWardrobe resolves BRIMMED_HAT / hair.under_hat")
	_check(bool(p_v7_1["footwear_l1_active"]) and bool(p_v7_1["split_skirt_active"]) and bool(p_v7_1["gloves_equipped"]), "PlayerWardrobe detects L1 footwear + split skirt + gloves")

	# Verify _entry() exposes all V7 metadata keys
	var mock_fit: Dictionary = {
		"host_slot": "headwear_hat",
		"name_zh": "星光环冠",
		"layer": 2,
		"runtime_status": "native_fit",
		"m3_fit_status": "native_fit",
		"mount_slots": ["crown"],
		"bind_bones": ["head"],
		"occlusion_regions": [],
	}
	var entry_dict: Dictionary = PlayerWardrobe._entry("c2_ward_hat_astral_starlight_circlet", mock_fit, true)
	for req_k: String in ["v7_cage_id", "v7_pitch_m", "hair_coexistence_tier", "hair_render_variant", "split_skirt", "footwear_l1"]:
		_check(entry_dict.has(req_k), "PlayerWardrobe._entry includes V7 key '%s'" % req_k)
	_check(_approx(float(entry_dict["v7_pitch_m"]), 0.0125, 1e-6), "PlayerWardrobe._entry headwear pitch == 1.25cm")
	_check(str(entry_dict["hair_coexistence_tier"]) == "OPEN_CROWN", "PlayerWardrobe._entry circlet tier == OPEN_CROWN")

	# 7B. SeedNpcOutfit V7 8-slot deterministic loadout & resolve_npc_v7_presentation across multiple races
	_check(NpcOutfit.V7_EXTENDED_LOADOUT_ORDER.size() == 8 and NpcOutfit.V7_EXTENDED_LOADOUT_ORDER.has("gloves"), "NpcOutfit.V7_EXTENDED_LOADOUT_ORDER has 8 slots including gloves")
	_check(NpcOutfit.LOADOUT_ORDER.size() == 7, "NpcOutfit.LOADOUT_ORDER stays 7 slots for 100% backward compatibility")

	var test_races: Array[String] = [
		"c2_rc_race_morningstar_human",
		"c2_rc_race_wood_elf",
		"c2_rc_race_copperanvil_shield_dwarf",
	]
	for race_id: String in test_races:
		var l8_a: Dictionary = NpcOutfit.v7_eight_slot_loadout(race_id, "morningstar", "crown", "npc_v7_det_" + race_id, V7_EIGHT_GLOVES)
		var l8_b: Dictionary = NpcOutfit.v7_eight_slot_loadout(race_id, "morningstar", "crown", "npc_v7_det_" + race_id, V7_EIGHT_GLOVES)
		_check(l8_a == l8_b, "v7_eight_slot_loadout is deterministic for " + race_id)
		var pres_a: Dictionary = NpcOutfit.resolve_npc_v7_presentation(l8_a, "noble_crest_01")
		var pres_b: Dictionary = NpcOutfit.resolve_npc_v7_presentation(l8_b, "noble_crest_01")
		_check(pres_a == pres_b, "resolve_npc_v7_presentation is deterministic for " + race_id)
		_check(str(pres_a["saved_hairstyle_id"]) == "noble_crest_01" and not bool(pres_a["hairstyle_mutated"]), "NPC presentation never mutates saved_hairstyle_id for " + race_id)

	var npc_full_loadout: Dictionary = {
		"upper_outfit": "c2_ward_upper_morningstar_tabard",
		"lower_outfit": "c4_as_garment_pleated_midnight_tabard_skirt",
		"footwear_shoes": "c4_ca_garment_steelcap_foundry_sabaton_boots",
		"headwear_hat": "c6_mhg_arm_frosthorn_helm",
		"gloves": "glove_forged_iron_vanguard_gauntlets",
	}
	var npc_pres: Dictionary = NpcOutfit.resolve_npc_v7_presentation(npc_full_loadout, "dwarf_braid_02")
	_check(str(npc_pres["hair_coexistence_tier"]) == "FULL_HELM" and str(npc_pres["hair_render_variant"]) == "hair.under_helmet", "NPC presentation resolves FULL_HELM / hair.under_helmet")
	_check(bool(npc_pres["footwear_l1_active"]) and bool(npc_pres["split_skirt_active"]) and bool(npc_pres["gloves_equipped"]), "NPC presentation detects L1 footwear + split skirt + gloves")
	_check(not bool(npc_pres["preserve_bangs"]) and bool(npc_pres["preserve_beard"]), "NPC FULL_HELM hides bangs while preserving beard")

	# 7C. HeroWardrobe.HeroRig V7 multi-pitch metadata, get_v7_fitting_summary() & split-skirt articulation (zero GDExtension!)
	var hero_rig := HeroWardrobeScript.HeroRig.new()
	root.add_child(hero_rig)
	var id_mat: Array = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]
	var bones_list: Array = [
		{"id": "root", "parent": null, "position": [0.0, 0.0, 0.0]},
		{"id": "pelvis", "parent": "root", "position": [0.0, 0.92, 0.0]},
		{"id": "chest", "parent": "pelvis", "position": [0.0, 1.25, 0.0]},
		{"id": "head", "parent": "chest", "position": [0.0, 1.50, 0.0]},
		{"id": "foot.L", "parent": "pelvis", "position": [-0.08, 0.05, 0.02]},
		{"id": "skirt_F", "parent": "pelvis", "position": [0.0, 0.87, 0.09]},
		{"id": "skirt_B", "parent": "pelvis", "position": [0.0, 0.87, -0.09]},
	]
	var pose_mats: Dictionary = {}
	for bd: Dictionary in bones_list:
		pose_mats[str(bd["id"])] = id_mat
	var poses_dict: Dictionary = {}
	for pname: String in HeroWardrobeScript.POSES:
		poses_dict[pname] = pose_mats
	var tri_pos := PackedVector3Array([Vector3(0, 0, 0), Vector3(0.05, 0, 0), Vector3(0.025, 0.05, 0)])
	var tri_nrm := PackedVector3Array([Vector3(0, 0, 1), Vector3(0, 0, 1), Vector3(0, 0, 1)])
	var tri_col := PackedColorArray([Color.WHITE, Color.WHITE, Color.WHITE])
	var tri_idx := PackedInt32Array([0, 1, 2])
	var synthetic_fit: Dictionary = {
		"cage": {"bones": bones_list, "sockets": []},
		"poses": poses_dict,
		"drape": {},
		"garments": [
			{"id": "c5_wrd_head_pleated_linen_traveler_hood", "mountSlot": "hat", "hostSlot": "headwear_hat"},
			{"id": "c2_ward_shoe_morningstar_buckled_cavalier_boots", "mountSlot": "footwear", "hostSlot": "footwear_shoes"},
			{"id": "c11_wdb_drow_cavern_split_skirt", "mountSlot": "skirt", "hostSlot": "lower_outfit"},
		],
		"parts": [
			{"garmentId": "", "bone": "chest", "region": "CHEST", "cloth": false, "positions": tri_pos, "normals": tri_nrm, "colors": tri_col, "indices": tri_idx.duplicate()},
			{"garmentId": "c5_wrd_head_pleated_linen_traveler_hood", "bone": "head", "region": "", "cloth": false, "positions": tri_pos, "normals": tri_nrm, "colors": tri_col, "indices": tri_idx.duplicate()},
			{"garmentId": "c2_ward_shoe_morningstar_buckled_cavalier_boots", "bone": "foot.L", "region": "", "cloth": false, "positions": tri_pos, "normals": tri_nrm, "colors": tri_col, "indices": tri_idx.duplicate()},
			{"garmentId": "c11_wdb_drow_cavern_split_skirt", "bone": "skirt_F", "region": "", "cloth": false, "positions": tri_pos, "normals": tri_nrm, "colors": tri_col, "indices": tri_idx.duplicate()},
		],
	}
	var stage_err: String = hero_rig.stage(synthetic_fit)
	_check(stage_err.is_empty(), "HeroRig.stage succeeds on synthetic V7 fit (err='%s')" % stage_err)
	var hr_art: Dictionary = hero_rig.articulate_split_skirt(-28.0, 20.0)
	_check(bool(hr_art.get("ok", false)) and _approx(float(hr_art["skirt_f_deg"]), -33.0, 0.01) and _approx(float(hr_art["skirt_b_deg"]), 25.0, 0.01),
		"HeroRig.articulate_split_skirt drives skirt_F=-33 deg and skirt_B=+25 deg")
	var hr_sum: Dictionary = hero_rig.get_v7_fitting_summary()
	_check(str(hr_sum.get("hair_coexistence_tier", "")) == "HOOD_COWL", "HeroRig.get_v7_fitting_summary reports HOOD_COWL")
	_check(bool(hr_sum.get("has_split_skirt_bones", false)) and bool(hr_sum.get("split_skirt", false)) and bool(hr_sum.get("footwear_l1", false)),
		"HeroRig.get_v7_fitting_summary reports split_skirt & footwear_l1")

	root.remove_child(hero_rig)
	hero_rig.free()
