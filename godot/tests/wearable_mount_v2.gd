extends SceneTree

## WP-AC23 Comprehensive Headless Verification Suite for Real Godot Wearable Mounting,
## CharacterAssembler, GarmentMountTransaction, ClothRig Opt 3 & AvatarRig V2.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/wearable_mount_v2.gd

const VoxelAtlasShader := preload("res://shaders/voxel_atlas.gdshader")

var _passed: int = 0
var _failed: int = 0
var _failures: Array[String] = []
var _ran: bool = false
var _orphan_baseline: int = 0
var _steppe_manifest: Dictionary = {}


func _check(cond: bool, msg: String) -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _color_close(a: Color, b: Color, tol: float = 0.015) -> bool:
	return absf(a.r - b.r) <= tol and absf(a.g - b.g) <= tol and absf(a.b - b.b) <= tol


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_load_steppe_manifest()
	_test_1_steppe_plan_a_and_plan_b_modular_mounting_and_swapping()
	_test_2_multilayer_l1_l4_bodymask_refcount_restoration()
	_test_3_protected_zone_fail_closed_rejection()
	_test_4_hair_coexistence_preserves_saved_hairstyle_id()
	_test_5_split_skirt_and_xpbd_cloth_rig_mounting_and_teardown()
	_test_6_multi_actor_per_instance_palette_isolation()
	_test_7_missing_resource_hard_rejection_zero_fake_placeholders()
	_test_8_two_phase_prepare_commit_abort_and_rollback_safety()
	_test_9_avatar_rig_modular_anchors_and_14_combat_sets()
	_test_10_lru_cache_hit_reuse_and_eviction()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked_orphans: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked_orphans == 0, "Zero orphan node leaks at suite end (leaked=%d)" % leaked_orphans)

	if _failed > 0:
		printerr("FAIL wearable_mount_v2 passed=%d failed=%d leaked_orphans=%d" % [_passed, _failed, leaked_orphans])
		quit(1)
	else:
		print("PASS wearable_mount_v2 checks=%d failed=0 leaked_orphans=%d" % [_passed, leaked_orphans])
		quit(0)
	return true


# ============================================================================
# Helpers: Real Sculpted ArrayMesh Builders (ZERO BoxMesh!) & Manifest Loader
# ============================================================================

func _load_steppe_manifest() -> void:
	var candidates: Array[String] = [
		"res://../data/characters/steppe_outfits.json",
		ProjectSettings.globalize_path("res://../data/characters/steppe_outfits.json"),
	]
	for p: String in candidates:
		if FileAccess.file_exists(p):
			var txt: String = FileAccess.get_file_as_string(p)
			var parsed: Variant = JSON.parse_string(txt)
			if parsed is Dictionary:
				_steppe_manifest = parsed as Dictionary
				break
	_check(not _steppe_manifest.is_empty(), "Loaded data/characters/steppe_outfits.json manifest")


func _make_sculpted_shell_mesh(radius_x: float, height_y: float, radius_z: float, sides: int = 10) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var half_h: float = height_y * 0.5
	for i: int in range(sides):
		var a0: float = float(i) / float(sides) * TAU
		var a1: float = float(i + 1) / float(sides) * TAU
		var p00 := Vector3(cos(a0) * radius_x, -half_h, sin(a0) * radius_z)
		var p10 := Vector3(cos(a1) * radius_x, -half_h, sin(a1) * radius_z)
		var p11 := Vector3(cos(a1) * radius_x * 0.94, half_h, sin(a1) * radius_z * 0.94)
		var p01 := Vector3(cos(a0) * radius_x * 0.94, half_h, sin(a0) * radius_z * 0.94)
		st.set_color(Color(0.92, 0.92, 0.92, 1.0))
		st.set_uv(Vector2(float(i) / float(sides), 0.0))
		st.add_vertex(p00)
		st.set_uv(Vector2(float(i + 1) / float(sides), 0.0))
		st.add_vertex(p10)
		st.set_uv(Vector2(float(i + 1) / float(sides), 1.0))
		st.add_vertex(p11)

		st.set_uv(Vector2(float(i) / float(sides), 0.0))
		st.add_vertex(p00)
		st.set_uv(Vector2(float(i + 1) / float(sides), 1.0))
		st.add_vertex(p11)
		st.set_uv(Vector2(float(i) / float(sides), 1.0))
		st.add_vertex(p01)
	st.generate_normals()
	return st.commit()


func _make_skirt_panel_geometry(is_front: bool) -> Dictionary:
	var z_sign: float = 1.0 if is_front else -1.0
	return {
		"vertices": [
			[-0.16, 0.0, 0.04 * z_sign],
			[0.16, 0.0, 0.04 * z_sign],
			[0.20, -0.44, 0.07 * z_sign],
			[-0.20, -0.44, 0.07 * z_sign],
		],
		"triangles": [[0, 1, 2], [0, 2, 3]],
	}


func _build_actor_context(actor_name: String, profile_id: String = "standard") -> Dictionary:
	var host := Node3D.new()
	host.name = "Host_" + actor_name
	root.add_child(host)

	var rig := AvatarRig.new()
	rig.name = actor_name
	host.add_child(rig)
	rig.initialize_rig_v2(profile_id, {
		"include_facial_bones": true,
		"include_split_skirt_bones": true,
		"enable_motion_v2": true,
	})

	# Attach tagged body-region probe meshes so visibility toggles are verified on real scene nodes
	var region_probes: Dictionary = {}
	for region: String in ["CHEST", "BACK", "ABDOMEN", "PELVIS", "UPPER_ARM_L", "UPPER_ARM_R", "FOREARM_L", "FOREARM_R", "THIGH_L", "THIGH_R", "SHIN_L", "SHIN_R", "FOOT_L", "FOOT_R", "HEAD", "NECK", "HAND_L", "HAND_R"]:
		var probe := MeshInstance3D.new()
		probe.name = "BodyProbe_" + region
		probe.mesh = _make_sculpted_shell_mesh(0.05, 0.12, 0.05, 6)
		probe.set_meta("body_region", region)
		probe.set_meta("palette_channel", "skin_living")
		rig.add_child(probe)
		region_probes[region] = probe

	var assembler := CharacterAssembler.new()
	assembler.name = "Assembler_" + actor_name
	host.add_child(assembler)
	assembler.bind_avatar(rig, null, actor_name)

	return {
		"host": host,
		"rig": rig,
		"assembler": assembler,
		"fitter": assembler.get_wearable_fitter(),
		"probes": region_probes,
	}


func _cleanup_actor_context(ctx: Dictionary, rd: RenderingDevice = null, lifetime: RdLifetime = null) -> void:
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


func _build_steppe_plan_from_manifest(piece_id: String, extra_overrides: Dictionary = {}) -> Dictionary:
	var pieces: Dictionary = _steppe_manifest.get("wearablePieces", {}) as Dictionary
	var spec: Dictionary = (pieces.get(piece_id, {}) as Dictionary).duplicate(true)
	var plan: Dictionary = {
		"item_id": piece_id,
		"item_instance_id": "inst_" + piece_id,
		"host_slot": str(spec.get("hostSlot", "upper_outfit")),
		"mount_slots": (spec.get("mountSlots", ["outer_top"]) as Array).duplicate(),
		"layer": int(spec.get("layer", 2)),
		"opt_tier": str(spec.get("optTier", "G-OPT1")),
		"required_bones": (spec.get("requiredBones", []) as Array).duplicate(),
		"required_sockets": (spec.get("requiredSockets", []) as Array).duplicate(),
		"body_mask": ((spec.get("bodyMask", {}) as Dictionary).get("coverageMask", []) as Array).duplicate(),
		"hair_coexistence": (spec.get("hairCoexistence", {}) as Dictionary).duplicate(true),
		"cloth_parts": (spec.get("clothParts", []) as Array).duplicate(true),
	}

	if piece_id == "steppe_deel_coat_a":
		var torso_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.24, 0.56, 0.18, 12)
		var sleeve_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.07, 0.28, 0.07, 8)
		plan["bone_parts"] = [
			{"part_id": "deel_chest", "primary_bone": "chest", "mesh": torso_mesh, "palette_channel": "cloth_primary"},
			{"part_id": "deel_upper_arm_l", "primary_bone": "upperArm.L", "mesh": sleeve_mesh, "palette_channel": "cloth_primary"},
			{"part_id": "deel_upper_arm_r", "primary_bone": "upperArm.R", "mesh": sleeve_mesh, "palette_channel": "cloth_primary"},
			{"part_id": "deel_forearm_l", "primary_bone": "forearm.L", "mesh": sleeve_mesh, "palette_channel": "cloth_accent"},
			{"part_id": "deel_forearm_r", "primary_bone": "forearm.R", "mesh": sleeve_mesh, "palette_channel": "cloth_accent"},
		]
		var sf_geo: Dictionary = _make_skirt_panel_geometry(true)
		var sb_geo: Dictionary = _make_skirt_panel_geometry(false)
		plan["split_skirt_panels"] = [
			{"part_id": "deel_skirt_front", "side": "front", "bone": "skirt_F", "vertices": sf_geo["vertices"], "triangles": sf_geo["triangles"], "palette_channel": "cloth_primary"},
			{"part_id": "deel_skirt_back", "side": "back", "bone": "skirt_B", "vertices": sb_geo["vertices"], "triangles": sb_geo["triangles"], "palette_channel": "cloth_primary"},
		]
	elif piece_id == "steppe_deel_sash_a" or piece_id == "steppe_falconer_belt_b":
		plan["bone_parts"] = [
			{"part_id": piece_id + "_band", "primary_bone": "pelvis", "mesh": _make_sculpted_shell_mesh(0.22, 0.12, 0.17, 12), "palette_channel": "cloth_secondary"},
		]
		plan["rigid_sockets"] = [
			{"part_id": piece_id + "_buckle_l", "socket_id": "belt.L", "mesh": _make_sculpted_shell_mesh(0.04, 0.06, 0.03, 8), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
			{"part_id": piece_id + "_buckle_r", "socket_id": "belt.R", "mesh": _make_sculpted_shell_mesh(0.04, 0.06, 0.03, 8), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_deel_hat_a" or piece_id == "steppe_falconer_headband_b":
		plan["rigid_sockets"] = [
			{"part_id": piece_id + "_crown", "socket_id": "head.crown", "mesh": _make_sculpted_shell_mesh(0.14, 0.15, 0.14, 12), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_deel_boots_a" or piece_id == "steppe_falconer_boots_b":
		var boot_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.065, 0.30, 0.11, 10)
		plan["bone_parts"] = [
			{"part_id": piece_id + "_l", "primary_bone": "foot.L", "mesh": boot_mesh, "palette_channel": "cloth_secondary"},
			{"part_id": piece_id + "_r", "primary_bone": "foot.R", "mesh": boot_mesh, "palette_channel": "cloth_secondary"},
		]
	elif piece_id == "steppe_deel_bracers_a" or piece_id == "steppe_falconer_gauntlet_b":
		var cuff_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.055, 0.18, 0.055, 10)
		plan["bone_parts"] = [
			{"part_id": piece_id + "_l", "primary_bone": "forearm.L", "mesh": cuff_mesh, "palette_channel": "cloth_accent"},
			{"part_id": piece_id + "_r", "primary_bone": "forearm.R", "mesh": cuff_mesh, "palette_channel": "cloth_accent"},
		]
		if piece_id == "steppe_falconer_gauntlet_b":
			plan["rigid_sockets"] = [
				{"part_id": "falconer_perch_cuff", "socket_id": "grip.L", "mesh": _make_sculpted_shell_mesh(0.05, 0.10, 0.05, 8), "uniform_scale": 1.0, "palette_channel": "cloth_secondary"},
			]
	elif piece_id == "steppe_deel_quiver_a":
		plan["rigid_sockets"] = [
			{"part_id": "quiver_high", "socket_id": "back.high", "mesh": _make_sculpted_shell_mesh(0.06, 0.36, 0.06, 8), "uniform_scale": 1.0, "rotation_euler": [0.0, 0.0, 0.32], "palette_channel": "cloth_secondary"},
			{"part_id": "quiver_low", "socket_id": "back.low", "mesh": _make_sculpted_shell_mesh(0.05, 0.16, 0.05, 8), "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_falconer_brigandine_b":
		var vest_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.25, 0.52, 0.19, 12)
		var pauldron_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.11, 0.12, 0.11, 10)
		plan["bone_parts"] = [
			{
				"part_id": "brigandine_skinned_torso",
				"primary_bone": "chest",
				"skinned": true,
				"vertices": [
					[-0.22, 1.08, 0.16], [0.22, 1.08, 0.16], [0.24, 1.42, 0.16], [-0.24, 1.42, 0.16],
					[-0.22, 1.08, -0.16], [0.22, 1.08, -0.16], [0.24, 1.42, -0.16], [-0.24, 1.42, -0.16],
				],
				"triangles": [[0, 1, 2], [0, 2, 3], [5, 4, 7], [5, 7, 6]],
				"weights": [
					[{"bone": "spine", "weight": 0.6}, {"bone": "chest", "weight": 0.4}],
					[{"bone": "spine", "weight": 0.6}, {"bone": "chest", "weight": 0.4}],
					[{"bone": "chest", "weight": 0.8}, {"bone": "shoulder.R", "weight": 0.2}],
					[{"bone": "chest", "weight": 0.8}, {"bone": "shoulder.L", "weight": 0.2}],
					[{"bone": "spine", "weight": 0.6}, {"bone": "chest", "weight": 0.4}],
					[{"bone": "spine", "weight": 0.6}, {"bone": "chest", "weight": 0.4}],
					[{"bone": "chest", "weight": 0.8}, {"bone": "shoulder.R", "weight": 0.2}],
					[{"bone": "chest", "weight": 0.8}, {"bone": "shoulder.L", "weight": 0.2}],
				],
				"palette_channel": "cloth_primary",
			},
			{"part_id": "brigandine_chest_shell", "primary_bone": "chest", "mesh": vest_mesh, "palette_channel": "cloth_primary"},
		]
		plan["rigid_sockets"] = [
			{"part_id": "pauldron_l", "socket_id": "shoulder.L", "mesh": pauldron_mesh, "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
			{"part_id": "pauldron_r", "socket_id": "shoulder.R", "mesh": pauldron_mesh, "uniform_scale": 1.0, "palette_channel": "cloth_accent"},
		]
	elif piece_id == "steppe_falconer_cloak_b":
		plan["rigid_sockets"] = [
			{"part_id": "wolf_mantle_clasp", "socket_id": "cape.root", "mesh": _make_sculpted_shell_mesh(0.22, 0.12, 0.14, 10), "uniform_scale": 1.0, "palette_channel": "cloth_secondary"},
		]

	for k: Variant in extra_overrides.keys():
		plan[k] = extra_overrides[k]
	return plan


# ============================================================================
# 1. Steppe Plan A & Plan B Modular Mounting, Rigid SE(3) & Swapping
# ============================================================================

func _test_1_steppe_plan_a_and_plan_b_modular_mounting_and_swapping() -> void:
	var ctx: Dictionary = _build_actor_context("SteppeHeroAB", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	# Mount full Plan A (Classic Steppe Deel: 6 modular pieces including G-OPT12 coat + quiver)
	var plan_a_ids: Array[String] = [
		"steppe_deel_coat_a",
		"steppe_deel_sash_a",
		"steppe_deel_hat_a",
		"steppe_deel_boots_a",
		"steppe_deel_bracers_a",
		"steppe_deel_quiver_a",
	]
	for pid: String in plan_a_ids:
		var plan: Dictionary = _build_steppe_plan_from_manifest(pid)
		var res: Dictionary = assembler.equip_garment_plan(plan, false)
		_check(bool(res.get("ok", false)), "Plan A equip '%s' must succeed (res=%s)" % [pid, str(res)])
		_check(str(res.get("state", "")) == GarmentMountTransaction.STATE_MOUNTED, "Plan A '%s' state must be Mounted" % pid)

	var snap_a: Dictionary = assembler.get_assembly_snapshot()
	_check(int(snap_a.get("mounted_count", 0)) == 6, "Plan A must mount all 6 pieces (got %d)" % int(snap_a.get("mounted_count", 0)))
	_check(int((snap_a["fitter_v2"] as Dictionary).get("root_fallback_count", -1)) == 0, "Plan A must have 0 root fallbacks")

	# Verify rigid socket hardware (quiver & hat) has zero rubbery shear (orthonormal rotation * uniform scale)
	var quiver_rec: Dictionary = fitter.get_v2_mount_record("inst_steppe_deel_quiver_a")
	var quiver_sockets: Array = quiver_rec.get("attached_sockets", []) as Array
	_check(quiver_sockets.has("back.high") and quiver_sockets.has("back.low"), "Quiver must mount to back.high and back.low sockets")
	for mn_v: Variant in quiver_rec.get("mounted_nodes", []) as Array:
		if mn_v is BoneAttachment3D:
			for ch: Node in (mn_v as BoneAttachment3D).get_children():
				if ch is Node3D:
					var b: Basis = (ch as Node3D).transform.basis
					var sx: float = b.x.length()
					var sy: float = b.y.length()
					var sz: float = b.z.length()
					_check(absf(sx - sy) < 1e-4 and absf(sy - sz) < 1e-4 and absf(b.x.dot(b.y)) < 1e-4, "Rigid socket quiver must have zero rubbery shear")

	# Verify real .glb rigid socket mounting via GLTFDocument (c9_wpn_dawn_giltridge_longsword.glb)
	var glb_path: String = "res://assets/m1_samples/c9_wpn_dawn_giltridge_longsword.glb"
	if FileAccess.file_exists(glb_path) or FileAccess.file_exists(ProjectSettings.globalize_path(glb_path)):
		var glb_plan: Dictionary = {
			"item_id": "steppe_ceremonial_saber_glb",
			"item_instance_id": "inst_glb_saber",
			"host_slot": "waist_ornament",
			"mount_slots": ["belt.L"],
			"layer": 4,
			"required_bones": ["pelvis"],
			"required_sockets": ["belt.L"],
			"body_mask": [],
			"rigid_sockets": [
				{"part_id": "saber_glb", "socket_id": "belt.L", "mesh_resource_or_glb": glb_path, "uniform_scale": 0.95},
			],
		}
		var glb_res: Dictionary = assembler.equip_garment_plan(glb_plan, false)
		_check(bool(glb_res.get("ok", false)), "Real .glb rigid socket garment must mount cleanly")
		var u_glb: Dictionary = assembler.unequip_garment("inst_glb_saber")
		_check(bool(u_glb.get("ok", false)), "Real .glb rigid socket garment must unequip cleanly")

	# Verify non-uniform rigid socket scale / shear is REJECTED fail-closed!
	var shear_plan: Dictionary = {
		"item_id": "sheared_pauldron_bad",
		"host_slot": "upper_outfit",
		"mount_slots": ["armor_chest"],
		"layer": 3,
		"rigid_sockets": [
			{"part_id": "bad_pauldron", "socket_id": "shoulder.L", "mesh": _make_sculpted_shell_mesh(0.1, 0.1, 0.1, 8), "scale": Vector3(1.4, 0.7, 1.0)},
		],
	}
	var shear_res: Dictionary = assembler.equip_garment_plan(shear_plan, false)
	_check(not bool(shear_res.get("ok", true)) and str(shear_res.get("error", "")) == WearableFitter.V2_ERROR_RIGID_SHEAR, "Non-uniform rigid socket shear must be rejected fail-closed")

	# Swap atomically from Plan A to Plan B (Falconer Light Armor: 6 pieces including skinned brigandine + G-OPT13 XPBD cloak)
	var plan_b_ids: Array[String] = [
		"steppe_falconer_brigandine_b",
		"steppe_falconer_cloak_b",
		"steppe_falconer_gauntlet_b",
		"steppe_falconer_headband_b",
		"steppe_falconer_boots_b",
		"steppe_falconer_belt_b",
	]
	var plan_b_list: Array = []
	for pid_b: String in plan_b_ids:
		plan_b_list.append(_build_steppe_plan_from_manifest(pid_b))

	var swap_prep: Dictionary = assembler.prepare_batch(plan_b_list, ["inst_steppe_deel_coat_a", "inst_steppe_deel_quiver_a"], true, "cmd_swap_plan_a_to_b")
	_check(bool(swap_prep.get("ok", false)), "Plan A -> Plan B atomic batch prepare must succeed (res=%s)" % str(swap_prep))
	var swap_commit: Dictionary = assembler.commit_tx(str(swap_prep.get("tx_id", "")))
	_check(bool(swap_commit.get("ok", false)), "Plan A -> Plan B atomic batch commit must succeed")

	var snap_b: Dictionary = assembler.get_assembly_snapshot()
	_check(int(snap_b.get("mounted_count", 0)) == 6, "Plan B must have exact 6 mounted pieces (got %d)" % int(snap_b.get("mounted_count", 0)))
	_check((snap_b["mounted_items"] as Dictionary).has("inst_steppe_falconer_cloak_b"), "Plan B falconer cloak must be mounted")
	_check(not (snap_b["mounted_items"] as Dictionary).has("inst_steppe_deel_coat_a"), "Plan A deel coat must be cleanly unmounted on swap")
	_check(int((snap_b["fitter_v2"] as Dictionary).get("total_cloth_rigs", 0)) == 1, "Plan B falconer cloak must mount 1 live ClothRig")

	# Mix-and-match: swap just boots back to Plan A boots cleanly
	var mix_boots: Dictionary = assembler.swap_garment_plan(_build_steppe_plan_from_manifest("steppe_deel_boots_a"))
	_check(bool(mix_boots.get("ok", false)), "Mix-and-match Plan A boots onto Plan B must succeed")
	_check(assembler.get_mounted_records().has("inst_steppe_deel_boots_a") and not assembler.get_mounted_records().has("inst_steppe_falconer_boots_b"), "Mix-and-match boots swap must replace Plan B boots cleanly")
	_check(rig.verify_pivots_intact(), "Protected pivots must remain intact after full Plan A/B swap")

	_cleanup_actor_context(ctx)


# ============================================================================
# 2. Multi-Layer L1 + L2 + L3 + L4 Stacking & Outer Unequip Refcount Restore
# ============================================================================

func _test_2_multilayer_l1_l4_bodymask_refcount_restoration() -> void:
	var ctx: Dictionary = _build_actor_context("LayeredHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var probes: Dictionary = ctx["probes"] as Dictionary

	var l1_plan: Dictionary = {
		"item_id": "l1_linen_shift",
		"item_instance_id": "inst_l1",
		"host_slot": "upper_outfit",
		"mount_slots": ["under_top"],
		"layer": 1,
		"body_mask": ["CHEST", "BACK", "ABDOMEN"],
		"mesh_resource_or_glb": _make_sculpted_shell_mesh(0.21, 0.50, 0.16, 10),
	}
	var l2_plan: Dictionary = {
		"item_id": "l2_steppe_coat",
		"item_instance_id": "inst_l2",
		"host_slot": "upper_outfit",
		"mount_slots": ["outer_top"],
		"layer": 2,
		"body_mask": ["CHEST", "BACK", "ABDOMEN", "PELVIS", "UPPER_ARM_L", "UPPER_ARM_R"],
		"mesh_resource_or_glb": _make_sculpted_shell_mesh(0.23, 0.54, 0.18, 10),
	}
	var l3_plan: Dictionary = {
		"item_id": "l3_lamellar_cuirass",
		"item_instance_id": "inst_l3",
		"host_slot": "upper_outfit",
		"mount_slots": ["armor_chest"],
		"layer": 3,
		"body_mask": ["CHEST", "BACK", "UPPER_ARM_L", "UPPER_ARM_R"],
		"mesh_resource_or_glb": _make_sculpted_shell_mesh(0.25, 0.48, 0.20, 10),
	}
	var l4_plan: Dictionary = {
		"item_id": "l4_overdrape_cloak",
		"item_instance_id": "inst_l4",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"body_mask": ["BACK"],
		"mesh_resource_or_glb": _make_sculpted_shell_mesh(0.26, 0.20, 0.15, 10),
	}

	_check(bool(assembler.equip_garment_plan(l1_plan, false).get("ok", false)), "Equip L1 under_top succeeds")
	_check(assembler.get_masked_zone_refcount("CHEST") == 1 and assembler.get_masked_zone_refcount("BACK") == 1 and assembler.get_masked_zone_refcount("ABDOMEN") == 1, "L1 sets refcounts CHEST=1 BACK=1 ABDOMEN=1")
	_check(not rig.is_patch_visible("CHEST") and not (probes["CHEST"] as Node3D).visible, "L1 hides CHEST patch and scene node")

	_check(bool(assembler.equip_garment_plan(l2_plan, false).get("ok", false)), "Equip L2 outer_top alongside L1 succeeds")
	_check(assembler.get_masked_zone_refcount("CHEST") == 2 and assembler.get_masked_zone_refcount("PELVIS") == 1 and assembler.get_masked_zone_refcount("UPPER_ARM_L") == 1, "L1+L2 increments CHEST=2 PELVIS=1 UPPER_ARM_L=1")

	_check(bool(assembler.equip_garment_plan(l3_plan, false).get("ok", false)), "Equip L3 armor_chest alongside L1+L2 succeeds")
	_check(assembler.get_masked_zone_refcount("CHEST") == 3 and assembler.get_masked_zone_refcount("BACK") == 3 and assembler.get_masked_zone_refcount("UPPER_ARM_L") == 2, "L1+L2+L3 increments CHEST=3 BACK=3 UPPER_ARM_L=2")

	_check(bool(assembler.equip_garment_plan(l4_plan, false).get("ok", false)), "Equip L4 cape alongside L1+L2+L3 succeeds")
	_check(assembler.get_masked_zone_refcount("BACK") == 4, "L1+L2+L3+L4 increments BACK=4")

	# Unequip L4 -> BACK drops 4 -> 3 and MUST STAY HIDDEN!
	_check(bool(assembler.unequip_garment("inst_l4").get("ok", false)), "Unequip L4 succeeds")
	_check(assembler.get_masked_zone_refcount("BACK") == 3 and not rig.is_patch_visible("BACK") and not (probes["BACK"] as Node3D).visible, "After L4 unequip, BACK refcount=3 stays hidden")

	# Unequip L3 -> CHEST 3->2, BACK 3->2, UPPER_ARM_L/R 2->1; ALL STILL HIDDEN!
	_check(bool(assembler.unequip_garment("inst_l3").get("ok", false)), "Unequip L3 succeeds")
	_check(assembler.get_masked_zone_refcount("CHEST") == 2 and assembler.get_masked_zone_refcount("UPPER_ARM_L") == 1, "After L3 unequip, CHEST=2 UPPER_ARM_L=1")
	_check(not rig.is_patch_visible("CHEST") and not rig.is_patch_visible("UPPER_ARM_L"), "After L3 unequip, CHEST and UPPER_ARM_L remain hidden")

	# Unequip L2 -> PELVIS & UPPER_ARM_L/R hit 0 (RESTORED!), while CHEST/BACK/ABDOMEN hit 1 (STILL HIDDEN!)
	_check(bool(assembler.unequip_garment("inst_l2").get("ok", false)), "Unequip L2 succeeds")
	_check(assembler.get_masked_zone_refcount("PELVIS") == 0 and assembler.get_masked_zone_refcount("UPPER_ARM_L") == 0, "After L2 unequip, PELVIS & UPPER_ARM_L hit refcount 0")
	_check(rig.is_patch_visible("PELVIS") and (probes["PELVIS"] as Node3D).visible, "PELVIS restored to visible immediately at refcount 0")
	_check(rig.is_patch_visible("UPPER_ARM_L") and rig.is_patch_visible("UPPER_ARM_R"), "UPPER_ARM_L/R restored to visible at refcount 0")
	_check(assembler.get_masked_zone_refcount("CHEST") == 1 and not rig.is_patch_visible("CHEST") and not (probes["CHEST"] as Node3D).visible, "CHEST stays hidden at refcount 1 (still covered by L1!)")
	_check(assembler.get_masked_zone_refcount("BACK") == 1 and not rig.is_patch_visible("BACK"), "BACK stays hidden at refcount 1")

	# Unequip L1 -> CHEST/BACK/ABDOMEN hit 0 and ALL are restored!
	_check(bool(assembler.unequip_garment("inst_l1").get("ok", false)), "Unequip L1 succeeds")
	_check(assembler.get_body_mask_refcounts().is_empty(), "All refcounts cleared after unequipping L1")
	_check(rig.is_patch_visible("CHEST") and (probes["CHEST"] as Node3D).visible, "CHEST restored to visible at refcount 0")
	_check(rig.is_patch_visible("BACK") and (probes["BACK"] as Node3D).visible, "BACK restored to visible at refcount 0")
	_check(rig.is_patch_visible("ABDOMEN") and (probes["ABDOMEN"] as Node3D).visible, "ABDOMEN restored to visible at refcount 0")

	_cleanup_actor_context(ctx)


# ============================================================================
# 3. Protected-Zone Fail-Closed Rejection (HEAD / NECK / HAND_L / HAND_R)
# ============================================================================

func _test_3_protected_zone_fail_closed_rejection() -> void:
	var ctx: Dictionary = _build_actor_context("ProtectedZoneGuard", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var nodes_before: int = _count_descendant_nodes(rig)

	for bad_region: String in ["HEAD", "NECK", "HAND_L", "HAND_R"]:
		var bad_plan: Dictionary = {
			"item_id": "illegal_mask_" + bad_region.to_lower(),
			"host_slot": "upper_outfit",
			"mount_slots": ["outer_top"],
			"layer": 2,
			"body_mask": ["CHEST", bad_region],
			"mesh_resource_or_glb": _make_sculpted_shell_mesh(0.22, 0.50, 0.17, 10),
		}
		var res: Dictionary = assembler.equip_garment_plan(bad_plan, false)
		_check(not bool(res.get("ok", true)), "Masking protected zone '%s' MUST fail closed" % bad_region)
		_check(str(res.get("error", "")) == WearableFitter.V2_ERROR_PROTECTED_MASK, "Protected zone '%s' must return forbidden_protected_body_mask (got '%s')" % [bad_region, str(res.get("error", ""))])
		_check(rig.is_patch_visible(bad_region), "Protected zone '%s' must remain visible" % bad_region)
		_check(assembler.get_masked_zone_refcount(bad_region) == 0, "Protected zone '%s' must never enter refcounts" % bad_region)
		_check(assembler.get_masked_zone_refcount("CHEST") == 0, "Rejected garment must not leak partial CHEST refcount")

	_check(_count_descendant_nodes(rig) == nodes_before, "Rejected protected-zone garments must add 0 scene nodes")
	_cleanup_actor_context(ctx)


# ============================================================================
# 4. Non-Destructive Hair Coexistence Preserving saved_hairstyle_id
# ============================================================================

func _test_4_hair_coexistence_preserves_saved_hairstyle_id() -> void:
	var ctx: Dictionary = _build_actor_context("HairCoexHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler

	var hair_default := MeshInstance3D.new()
	hair_default.name = "HairDefaultMesh"
	hair_default.mesh = _make_sculpted_shell_mesh(0.13, 0.16, 0.14, 10)
	var hair_under_hat := MeshInstance3D.new()
	hair_under_hat.name = "HairUnderHatMesh"
	hair_under_hat.mesh = _make_sculpted_shell_mesh(0.12, 0.11, 0.13, 10)
	var hair_under_helmet := MeshInstance3D.new()
	hair_under_helmet.name = "HairUnderHelmetMesh"
	hair_under_helmet.mesh = _make_sculpted_shell_mesh(0.11, 0.08, 0.12, 10)
	var crown_locks := MeshInstance3D.new()
	crown_locks.name = "HairCrownLocks"
	crown_locks.mesh = _make_sculpted_shell_mesh(0.09, 0.06, 0.09, 8)

	var reg_state: Dictionary = rig.register_hair_variants(
		"steppe_braid_03",
		{
			"hair.default": hair_default,
			"hair.under_hat": hair_under_hat,
			"hair.under_helmet": hair_under_helmet,
		},
		{
			"scalp_crown": crown_locks,
		}
	)
	_check(str(reg_state.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Initial saved_hairstyle_id must be steppe_braid_03")
	_check(str(reg_state.get("render_variant", "")) == "hair.default", "Initial hair render_variant must be hair.default")
	_check(hair_default.visible and not hair_under_hat.visible and not hair_under_helmet.visible and crown_locks.visible, "Initial hair.default & crown_locks visible")

	# Put on Steppe Fur-Felt Hat -> hair.under_hat + scalp_crown hidden, saved_hairstyle_id UNTOUCHED!
	var hat_plan: Dictionary = _build_steppe_plan_from_manifest("steppe_deel_hat_a")
	_check(bool(assembler.equip_garment_plan(hat_plan, false).get("ok", false)), "Equip Steppe hat succeeds")
	var st_hat: Dictionary = assembler.get_hair_coexistence_state()
	_check(str(st_hat.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Hat-on must NEVER mutate saved_hairstyle_id")
	_check(str(st_hat.get("render_variant", "")) == "hair.under_hat", "Hat-on must switch to hair.under_hat")
	_check(not hair_default.visible and hair_under_hat.visible and not hair_under_helmet.visible and not crown_locks.visible, "Hat-on shows hair.under_hat and hides scalp_crown")

	# Swap to Iron Helmet -> hair.under_helmet, saved_hairstyle_id STILL UNTOUCHED!
	var helm_plan: Dictionary = {
		"item_id": "vanguard_iron_helmet",
		"item_instance_id": "inst_helm",
		"host_slot": "headwear_hat",
		"mount_slots": ["helmet"],
		"layer": 3,
		"required_bones": ["head"],
		"required_sockets": ["head.crown"],
		"body_mask": [],
		"hair_coexistence": {"render_variant": "hair.under_helmet", "hidden_regions": ["scalp_crown"]},
		"rigid_sockets": [
			{"part_id": "helm_shell", "socket_id": "head.crown", "mesh": _make_sculpted_shell_mesh(0.145, 0.20, 0.145, 12), "uniform_scale": 1.0},
		],
	}
	_check(bool(assembler.swap_garment_plan(helm_plan).get("ok", false)), "Swap hat -> helmet succeeds")
	var st_helm: Dictionary = assembler.get_hair_coexistence_state()
	_check(str(st_helm.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Helmet-on must NEVER mutate saved_hairstyle_id")
	_check(str(st_helm.get("render_variant", "")) == "hair.under_helmet", "Helmet-on must switch to hair.under_helmet")
	_check(not hair_default.visible and not hair_under_hat.visible and hair_under_helmet.visible, "Helmet-on shows hair.under_helmet")

	# Take off Helmet -> restores hair.default & scalp_crown, saved_hairstyle_id STILL steppe_braid_03!
	_check(bool(assembler.unequip_garment("inst_helm").get("ok", false)), "Unequip helmet succeeds")
	var st_off: Dictionary = assembler.get_hair_coexistence_state()
	_check(str(st_off.get("saved_hairstyle_id", "")) == "steppe_braid_03", "Hat/helmet-off preserves saved_hairstyle_id")
	_check(str(st_off.get("render_variant", "")) == "hair.default", "Hat/helmet-off restores hair.default")
	_check(hair_default.visible and not hair_under_hat.visible and not hair_under_helmet.visible and crown_locks.visible, "Hat/helmet-off restores hair.default & crown_locks visibility")

	_cleanup_actor_context(ctx)


# ============================================================================
# 5. Split-Skirt Bone Binding + Opt 3 XPBD ClothRig Mounting & Clean Teardown
# ============================================================================

func _test_5_split_skirt_and_xpbd_cloth_rig_mounting_and_teardown() -> void:
	var ctx: Dictionary = _build_actor_context("SkirtAndClothHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter

	# Reject welded single-cylinder skirt fail-closed!
	var welded_skirt: Dictionary = {
		"item_id": "bad_welded_skirt",
		"host_slot": "lower_outfit",
		"mount_slots": ["skirt"],
		"layer": 2,
		"opt_tier": "G-OPT12",
		"split_skirt_panels": [
			{"part_id": "cyl", "side": "front", "welded_cylinder": true, "vertices": [[0, 0, 0], [0.2, 0, 0], [0.1, -0.4, 0]], "triangles": [[0, 1, 2]]},
		],
	}
	var weld_res: Dictionary = assembler.equip_garment_plan(welded_skirt, false)
	_check(not bool(weld_res.get("ok", true)) and str(weld_res.get("error", "")) == WearableFitter.V2_ERROR_INVALID_SKIRT, "Welded rigid cylinder skirt must be rejected fail-closed")

	# Reject invalid XPBD cloth panel (pinnedEdge != top or minClearanceM < 0.025)
	var bad_cloth: Dictionary = {
		"item_id": "bad_cloth_cape",
		"host_slot": "cloak_backpiece",
		"mount_slots": ["cape"],
		"layer": 4,
		"cloth_parts": [
			{
				"id": "bad_panel",
				"socketId": "cape.root",
				"pinnedEdge": "bottom",
				"widthM": 0.44,
				"heightM": 0.72,
				"gridSize": [8, 10],
				"minClearanceM": 0.010,
				"maxBackwardPenetrationM": 0.0,
			},
		],
	}
	var bad_cloth_res: Dictionary = assembler.equip_garment_plan(bad_cloth, false)
	_check(not bool(bad_cloth_res.get("ok", true)), "Invalid cloth panel (pinnedEdge=bottom, clearance=0.010) must be rejected fail-closed")

	# Mount REAL G-OPT12 Steppe Deel Coat (split skirt skirt_F + skirt_B) + G-OPT13 Falconer XPBD Wind Cloak!
	var deel_plan: Dictionary = _build_steppe_plan_from_manifest("steppe_deel_coat_a")
	var cloak_plan: Dictionary = _build_steppe_plan_from_manifest("steppe_falconer_cloak_b")
	_check(bool(assembler.equip_garment_plan(deel_plan, false).get("ok", false)), "Mount G-OPT12 Steppe Deel Coat succeeds")
	_check(bool(assembler.equip_garment_plan(cloak_plan, false).get("ok", false)), "Mount G-OPT13 Falconer XPBD Cloak succeeds")

	var deel_rec: Dictionary = fitter.get_v2_mount_record("inst_steppe_deel_coat_a")
	var sk_bones: Array = deel_rec.get("split_skirt_bones", []) as Array
	_check(sk_bones.has("skirt_F") and sk_bones.has("skirt_B"), "Steppe Deel Coat must bind both skirt_F and skirt_B articulation bones")

	var cloak_rec: Dictionary = fitter.get_v2_mount_record("inst_steppe_falconer_cloak_b")
	var crigs: Array = cloak_rec.get("cloth_rigs", []) as Array
	_check(crigs.size() == 1 and crigs[0] is ClothRig, "Falconer Cloak must mount a real ClothRig instance")

	# Optional live GPU RdLifetime verification if local RenderingDevice is available in headless mode
	var rd: RenderingDevice = RenderingServer.create_local_rendering_device()
	var lifetime: RdLifetime = RdLifetime.new()
	var gpu_tested: bool = false
	if rd != null and crigs.size() == 1:
		var cr: ClothRig = crigs[0] as ClothRig
		if cr.init_gpu_resources(rd, lifetime, ClothRig.CLOTH_SHADER_PATH):
			gpu_tested = true
			_check(int(lifetime.get_active_counts().get("total", 0)) >= 7, "ClothRig GPU resources tracked cleanly in RdLifetime")

	# Step split-skirt + XPBD ClothRig across walk, run, crouch, mount_ride with gusty wind
	var init_positions: PackedVector3Array = (crigs[0] as ClothRig).get_positions()
	for act_name: String in ["walk", "run", "crouch", "mount_ride"]:
		rig.apply_action_pose(act_name, 0.35)
		var sf_eul: Vector3 = rig.get_bone_pose_euler("skirt_F")
		var sb_eul: Vector3 = rig.get_bone_pose_euler("skirt_B")
		_check(sf_eul.x < -0.02 and sb_eul.x > 0.03, "Split-skirt bones skirt_F/skirt_B must articulate cleanly during '%s' (F=%.3f B=%.3f)" % [act_name, sf_eul.x, sb_eul.x])
		for _step_i: int in range(6):
			var srep: Dictionary = assembler.step(1.0 / 60.0, Vector3(0.0, 0.0, 2.2), Vector3(1.5, 0.0, -4.5))
			_check(int(srep.get("cloth_stepped", 0)) == 1, "ClothRig stepped during " + act_name)
			_check(float(srep.get("max_pin_drift_m", 1.0)) < 1e-4, "ClothRig pin drift < 1e-4m during '%s' (got %.6f)" % [act_name, float(srep.get("max_pin_drift_m", 1.0))])
			_check(int(srep.get("total_wall_penetrations", -1)) == 0, "ClothRig 0 chest/body penetrations during " + act_name)
			_check(int(srep.get("total_leg_penetrations", -1)) == 0, "ClothRig 0 leg penetrations during " + act_name)
			_check(float(srep.get("max_stretch_ratio", 9.0)) <= 1.13, "ClothRig obeys XPBD strain limit during " + act_name)

	var post_positions: PackedVector3Array = (crigs[0] as ClothRig).get_positions()
	var max_hem_disp: float = 0.0
	for vi: int in range(mini(init_positions.size(), post_positions.size())):
		max_hem_disp = maxf(max_hem_disp, init_positions[vi].distance_to(post_positions[vi]))
	_check(max_hem_disp > 0.02, "XPBD ClothRig cape visibly animates under wind + motion (disp=%.4fm)" % max_hem_disp)

	# Clean unequip teardown of ClothRig + GPU RIDs!
	var un_cloak: Dictionary = assembler.unequip_garment("inst_steppe_falconer_cloak_b", "", rd, lifetime)
	_check(bool(un_cloak.get("ok", false)), "Unequip XPBD Cloak succeeds cleanly")
	_check(int((assembler.get_assembly_snapshot()["fitter_v2"] as Dictionary).get("total_cloth_rigs", -1)) == 0, "0 active ClothRigs remain after unequip")
	if gpu_tested:
		_check(int(un_cloak.get("freed_rids", 0)) >= 7, "Unequipping ClothRig released all GPU RIDs (freed=%d)" % int(un_cloak.get("freed_rids", 0)))
		_check(int(lifetime.get_active_counts().get("total", -1)) == 0, "RdLifetime active RID count must be 0 after ClothRig unequip")

	_cleanup_actor_context(ctx, rd, lifetime)
	if rd != null:
		rd.free()


# ============================================================================
# 6. Multi-Actor Per-Instance Shader Palette Isolation
# ============================================================================

func _test_6_multi_actor_per_instance_palette_isolation() -> void:
	var ctx_a: Dictionary = _build_actor_context("ActorA_Blue", "standard")
	var ctx_b: Dictionary = _build_actor_context("ActorB_Crimson", "standard")
	var asm_a: CharacterAssembler = ctx_a["assembler"] as CharacterAssembler
	var asm_b: CharacterAssembler = ctx_b["assembler"] as CharacterAssembler
	var fit_a: WearableFitter = ctx_a["fitter"] as WearableFitter
	var fit_b: WearableFitter = ctx_b["fitter"] as WearableFitter

	# Build ONE shared mesh with ONE shared voxel_atlas.gdshader ShaderMaterial!
	var shared_mesh: ArrayMesh = _make_sculpted_shell_mesh(0.24, 0.54, 0.18, 12)
	var shared_base_mat := ShaderMaterial.new()
	shared_base_mat.shader = VoxelAtlasShader
	shared_mesh.surface_set_material(0, shared_base_mat)

	var shared_plan: Dictionary = {
		"item_id": "shared_steppe_coat",
		"item_instance_id": "inst_shared_coat",
		"host_slot": "upper_outfit",
		"mount_slots": ["outer_top"],
		"layer": 2,
		"body_mask": ["CHEST"],
		"mesh_resource_or_glb": shared_mesh,
	}

	asm_a.set_actor_palette({
		"skin_living": "#c28a5e",
		"hair": "#1b1817",
		"eye_iris": "#d48532",
		"cloth_primary": "#284c7a",
		"cloth_secondary": "#9b2c26",
		"cloth_accent": "#d9a441",
	})
	asm_b.set_actor_palette({
		"skin_living": "#f1d6c3",
		"hair": "#d4b36a",
		"eye_iris": "#268247",
		"cloth_primary": "#8c2c2c",
		"cloth_secondary": "#2f6b5d",
		"cloth_accent": "#e2d4b7",
	})

	_check(bool(asm_a.equip_garment_plan(shared_plan, false).get("ok", false)), "Actor A equips shared garment cleanly")
	_check(bool(asm_b.equip_garment_plan(shared_plan, false).get("ok", false)), "Actor B equips identical shared garment cleanly")

	var mi_a: MeshInstance3D = _find_first_mesh_in_mount(fit_a.get_v2_mount_record("inst_shared_coat"))
	var mi_b: MeshInstance3D = _find_first_mesh_in_mount(fit_b.get_v2_mount_record("inst_shared_coat"))
	_check(mi_a != null and mi_b != null, "Both actors have real mounted MeshInstance3D nodes")
	if mi_a != null and mi_b != null:
		var sm_a: ShaderMaterial = mi_a.material_override as ShaderMaterial
		var sm_b: ShaderMaterial = mi_b.material_override as ShaderMaterial
		_check(sm_a != null and sm_b != null, "Both actors receive ShaderMaterial palette overrides")
		_check(sm_a != sm_b and sm_a != shared_base_mat and sm_b != shared_base_mat, "Actor A & B must have isolated ShaderMaterial instances distinct from shared base")
		if sm_a != null and sm_b != null:
			_check(_color_close(sm_a.get_shader_parameter("cloth_primary") as Color, Color("#284c7a")), "Actor A cloth_primary is steppe blue")
			_check(_color_close(sm_b.get_shader_parameter("cloth_primary") as Color, Color("#8c2c2c")), "Actor B cloth_primary is steppe crimson")
			_check(_color_close(sm_a.get_shader_parameter("skin_living") as Color, Color("#c28a5e")), "Actor A skin_living is bronze")
			_check(_color_close(sm_b.get_shader_parameter("skin_living") as Color, Color("#f1d6c3")), "Actor B skin_living is porcelain")
			_check(_color_close(sm_a.get_shader_parameter("hair") as Color, Color("#1b1817")), "Actor A hair is raven black")
			_check(_color_close(sm_b.get_shader_parameter("hair") as Color, Color("#d4b36a")), "Actor B hair is flaxen blonde")
			_check(_color_close(sm_a.get_shader_parameter("eye_iris") as Color, Color("#d48532")), "Actor A eye_iris is amber")
			_check(_color_close(sm_b.get_shader_parameter("eye_iris") as Color, Color("#268247")), "Actor B eye_iris is emerald")

			# Live dye mutation on Actor A must NEVER bleed into Actor B!
			asm_a.set_actor_palette({"cloth_primary": "#2f6b5d", "cloth_accent": "#f5f8fc"})
			_check(_color_close(sm_a.get_shader_parameter("cloth_primary") as Color, Color("#2f6b5d")), "Actor A live dye update applies to Actor A")
			_check(_color_close(sm_b.get_shader_parameter("cloth_primary") as Color, Color("#8c2c2c")), "Actor A live dye update NEVER bleeds into Actor B")

	_cleanup_actor_context(ctx_a)
	_cleanup_actor_context(ctx_b)


func _find_first_mesh_in_mount(mrec: Dictionary) -> MeshInstance3D:
	for mn_v: Variant in mrec.get("mounted_nodes", []) as Array:
		if mn_v is Node:
			var stack: Array[Node] = [mn_v as Node]
			while not stack.is_empty():
				var cur: Node = stack.pop_back()
				if cur is MeshInstance3D:
					return cur as MeshInstance3D
				for ch: Node in cur.get_children():
					stack.append(ch)
	return null


# ============================================================================
# 7. Missing Resource Hard Rejection (ZERO Empty Node3D / BoxMesh Fake Success!)
# ============================================================================

func _test_7_missing_resource_hard_rejection_zero_fake_placeholders() -> void:
	var ctx: Dictionary = _build_actor_context("FailClosedHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var nodes_before: int = _count_descendant_nodes(rig)

	var empty_node := Node3D.new()
	empty_node.name = "FakeEmptyGarment"
	var box_mi := MeshInstance3D.new()
	box_mi.name = "FakeBoxPlaceholder"
	box_mi.mesh = BoxMesh.new()
	var empty_arr_mesh := ArrayMesh.new()

	var invalid_cases: Array[Dictionary] = [
		{
			"label": "missing_glb_path",
			"plan": {
				"item_id": "ghost_coat_missing_glb",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
				"mesh_resource_or_glb": "res://assets/catalog/definitely_does_not_exist_v2.glb",
			},
		},
		{
			"label": "empty_node3d_placeholder",
			"plan": {
				"item_id": "ghost_coat_empty_node3d",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
				"mesh_resource_or_glb": empty_node,
			},
		},
		{
			"label": "box_mesh_placeholder",
			"plan": {
				"item_id": "ghost_coat_box_mesh",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
				"mesh_resource_or_glb": box_mi,
			},
		},
		{
			"label": "empty_array_mesh",
			"plan": {
				"item_id": "ghost_coat_empty_mesh",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
				"mesh_resource_or_glb": empty_arr_mesh,
			},
		},
		{
			"label": "no_resource_at_all",
			"plan": {
				"item_id": "ghost_coat_nothing",
				"host_slot": "upper_outfit",
				"mount_slots": ["outer_top"],
				"layer": 2,
			},
		},
	]

	for c_case: Dictionary in invalid_cases:
		var lbl: String = str(c_case["label"])
		var res: Dictionary = assembler.equip_garment_plan(c_case["plan"] as Dictionary, false)
		_check(not bool(res.get("ok", true)), "Case '%s' MUST reject fail-closed" % lbl)
		_check(str(res.get("error", "")) == WearableFitter.V2_ERROR_MISSING_RESOURCE, "Case '%s' must return missing_garment_resource (got '%s')" % [lbl, str(res.get("error", ""))])

	empty_node.free()
	box_mi.free()

	_check(assembler.get_mounted_records().is_empty(), "No garment may be mounted after missing-resource rejections")
	_check(_count_descendant_nodes(rig) == nodes_before, "Missing-resource rejections must add 0 scene nodes")
	_cleanup_actor_context(ctx)


# ============================================================================
# 8. 2-Phase Mount Transaction (`prepare / commit / abort`) & Rollback Safety
# ============================================================================

func _test_8_two_phase_prepare_commit_abort_and_rollback_safety() -> void:
	var ctx: Dictionary = _build_actor_context("TxHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var nodes_initial: int = _count_descendant_nodes(rig)

	# A. Prepare valid outfit -> scene tree & refcounts MUST stay completely untouched prior to commit!
	var coat_plan: Dictionary = _build_steppe_plan_from_manifest("steppe_deel_coat_a")
	var cloak_plan: Dictionary = _build_steppe_plan_from_manifest("steppe_falconer_cloak_b")
	var prep_ok: Dictionary = assembler.prepare_batch([coat_plan, cloak_plan], [], false, "cmd_tx_abort_test")
	_check(bool(prep_ok.get("ok", false)) and str(prep_ok.get("state", "")) == GarmentMountTransaction.STATE_PREPARED, "prepare_batch returns Prepared")
	_check(_count_descendant_nodes(rig) == nodes_initial, "prepare() MUST NOT mutate live scene tree before commit()")
	_check(assembler.get_body_mask_refcounts().is_empty() and assembler.get_revision() == 0, "prepare() MUST NOT mutate refcounts or revision before commit()")

	# Abort pending tx -> 0 leftover staged nodes, 0 orphan nodes, scene tree untouched!
	var ab_res: Dictionary = assembler.abort_tx(str(prep_ok["tx_id"]))
	_check(bool(ab_res.get("ok", false)) and str(ab_res.get("state", "")) == GarmentMountTransaction.STATE_ABORTED, "abort_tx returns Aborted")
	_check(int(ab_res.get("discarded_nodes", 0)) >= 2, "abort_tx freed staged off-tree nodes & ClothRig")
	_check(_count_descendant_nodes(rig) == nodes_initial, "Scene tree untouched after abort_tx")
	_check(assembler.get_body_mask_refcounts().is_empty() and assembler.get_revision() == 0, "Refcounts & revision preserved after abort_tx")

	# B. Mixed batch where piece 1 is valid and piece 2 has missing resource -> atomic rollback (0 staged leftovers!)
	var missing_piece: Dictionary = {
		"item_id": "missing_boots_batch",
		"host_slot": "footwear_shoes",
		"mount_slots": ["foot.L", "foot.R"],
		"layer": 2,
		"mesh_resource_or_glb": "res://assets/catalog/nonexistent_boots.glb",
	}
	var bad_batch: Dictionary = assembler.prepare_batch([coat_plan, missing_piece], [], false, "cmd_bad_batch")
	_check(not bool(bad_batch.get("ok", true)) and str(bad_batch.get("state", "")) == GarmentMountTransaction.STATE_REJECTED, "Mixed valid+missing batch must reject atomically")
	_check(str(bad_batch.get("error", "")) == WearableFitter.V2_ERROR_MISSING_RESOURCE, "Mixed batch reports missing_garment_resource")
	_check(_count_descendant_nodes(rig) == nodes_initial and assembler.get_body_mask_refcounts().is_empty(), "Failed mixed batch leaves scene tree & refcounts 100% untouched")

	# C. Layer conflict when allow_replace == false rejected fail-closed
	var prep_c: Dictionary = assembler.prepare_equip(coat_plan, false, "cmd_equip_coat_idemp")
	var com_c: Dictionary = assembler.commit_tx(str(prep_c["tx_id"]))
	_check(bool(com_c.get("ok", false)) and int(com_c.get("committed_revision", 0)) == 1, "Commit coat increments revision to 1")

	# Idempotent commit replay with exact same tx_id -> ZERO revision double-increment!
	var replay_c: Dictionary = assembler.commit_tx(str(prep_c["tx_id"]))
	_check(bool(replay_c.get("ok", false)) and bool(replay_c.get("is_idempotent_replay", false)) and assembler.get_revision() == 1, "Replaying commit_tx is idempotent with 0 duplicate mutation")

	# Conflicting cmd_id with different payload -> rejected with command_conflict!
	var conflict_cmd: Dictionary = assembler.prepare_equip(cloak_plan, false, "cmd_equip_coat_idemp")
	_check(not bool(conflict_cmd.get("ok", true)) and str(conflict_cmd.get("error", "")) == "command_conflict", "Reusing cmd_id with different payload returns command_conflict")

	# Duplicate L2 outer_top without allow_replace -> rejected with layer_or_slot_conflict!
	var dup_coat: Dictionary = _build_steppe_plan_from_manifest("steppe_deel_coat_a", {"item_instance_id": "inst_second_coat"})
	var conflict_slot: Dictionary = assembler.prepare_equip(dup_coat, false)
	_check(not bool(conflict_slot.get("ok", true)) and str(conflict_slot.get("error", "")) == "layer_or_slot_conflict", "Occupied slot with allow_replace=false rejects with layer_or_slot_conflict")

	# D. Rust PreparedLoadout dict consumption via apply_prepared_loadout()
	var prepared_from_rust: Dictionary = {
		"commandId": "cmd_rust_prepared_loadout_1",
		"activeGarments": [
			{"itemInstanceId": "inst_steppe_falconer_brigandine_b", "garmentId": "steppe_falconer_brigandine_b"},
			{"itemInstanceId": "inst_steppe_falconer_cloak_b", "garmentId": "steppe_falconer_cloak_b"},
		],
	}
	var plans_lookup: Dictionary = {
		"steppe_falconer_brigandine_b": _build_steppe_plan_from_manifest("steppe_falconer_brigandine_b"),
		"steppe_falconer_cloak_b": _build_steppe_plan_from_manifest("steppe_falconer_cloak_b"),
	}
	var pl_res: Dictionary = assembler.apply_prepared_loadout(prepared_from_rust, plans_lookup)
	_check(bool(pl_res.get("ok", false)) and assembler.get_mounted_records().size() == 2, "apply_prepared_loadout transitions scene tree atomically to match Rust PreparedLoadout")
	_check(not assembler.get_mounted_records().has("inst_steppe_deel_coat_a"), "apply_prepared_loadout unmounts garments removed from PreparedLoadout")

	_cleanup_actor_context(ctx)


# ============================================================================
# 9. AvatarRig Modular Anchors (9+8) + All 14 Motion v2 Combat Sets
# ============================================================================

func _test_9_avatar_rig_modular_anchors_and_14_combat_sets() -> void:
	var ctx: Dictionary = _build_actor_context("CombatAndAnchorHero", "standard")
	var rig: AvatarRig = ctx["rig"] as AvatarRig

	# Verify 20+5+2 bones on v2 rig while preserving indices 0..19
	_check(rig.skeleton.get_bone_count() == 27, "AvatarRig v2 has 20 body + 5 facial + 2 split-skirt = 27 bones (got %d)" % rig.skeleton.get_bone_count())
	for i: int in range(AvatarRig.CANONICAL_BONES.size()):
		_check(rig.skeleton.get_bone_name(i) == str(AvatarRig.CANONICAL_BONES[i]), "Canonical bone index %d preserved" % i)

	# Verify all 9 base sockets + 8 extension anchors resolve pure-data definitions & world transforms
	var all_sockets: PackedStringArray = rig.list_all_socket_ids()
	_check(all_sockets.size() == 17, "AvatarRig exposes all 9 base sockets + 8 modular extension anchors = 17 (got %d)" % all_sockets.size())
	for sid: String in all_sockets:
		var def: Dictionary = rig.get_socket_definition(sid)
		_check(not def.is_empty(), "Socket definition exists for '%s'" % sid)
		var wxf: Transform3D = rig.get_socket_world_transform(sid)
		_check(is_finite(wxf.origin.x) and is_finite(wxf.origin.y) and is_finite(wxf.origin.z), "Socket world transform finite for '%s'" % sid)

	# Attach modular head/face/hair/brow/beard/ear/horn/tattoo components
	for mslot: String in ["head", "face", "brow", "beard", "ear.L", "ear.R", "horn.L", "horn.R", "tattoo"]:
		var mnode := MeshInstance3D.new()
		mnode.name = "Modular_" + mslot.replace(".", "_")
		mnode.mesh = _make_sculpted_shell_mesh(0.04, 0.05, 0.04, 8)
		var ares: Dictionary = rig.attach_modular_part(mslot, mnode)
		_check(bool(ares.get("ok", false)), "Attach modular part '%s' must succeed (res=%s)" % [mslot, str(ares)])
	_check(int(rig.get_modular_parts_summary().get("part_count", 0)) == 9, "All 9 modular head/face/brow/beard/ear/horn/tattoo slots attached")

	# Exercise ALL 14 Motion v2 combat sets on AvatarRig (replacing single sword_swing limit!)
	var supported: Array = rig.get_supported_combat_sets()
	_check(supported.size() == 14, "AvatarRig with Motion v2 active must expose all 14 combat sets (got %d)" % supported.size())

	var distinct_signatures: Dictionary = {}
	for cset_raw: Variant in AvatarRig.COMBAT_SETS_14:
		var cset: String = str(cset_raw)
		var cres: Dictionary = rig.apply_action_pose(cset, 0.25)
		_check(bool(cres.get("ok", false)), "Motion v2 combat set '%s' must evaluate cleanly (res=%s)" % [cset, str(cres)])
		_check(bool(cres.get("motion_v2_active", false)), "Combat set '%s' must execute via Motion v2" % cset)
		_check(bool(cres.get("pivots_intact", false)), "Combat set '%s' must preserve protected pivots" % cset)
		var arm_r: Vector3 = rig.get_bone_pose_euler("upperArm.R")
		var arm_l: Vector3 = rig.get_bone_pose_euler("upperArm.L")
		var arm_motion_mag: float = arm_r.length() + arm_l.length()
		_check(arm_motion_mag > 0.20, "Combat set '%s' must articulate arms distinctly (mag=%.3f)" % [cset, arm_motion_mag])
		var sig: String = "%.2f,%.2f,%.2f|%.2f,%.2f,%.2f" % [arm_r.x, arm_r.y, arm_r.z, arm_l.x, arm_l.y, arm_l.z]
		distinct_signatures[sig] = true

	_check(distinct_signatures.size() >= 10, "14 combat sets produce distinct biomechanical upper-body poses (unique=%d)" % distinct_signatures.size())

	# Also verify alias routing like spear_thrust & staff_cast works when Motion v2 is active!
	var spear_res: Dictionary = rig.apply_action_pose("spear_thrust", 0.25)
	var cast_res: Dictionary = rig.apply_action_pose("staff_cast", 0.25)
	_check(bool(spear_res.get("ok", false)) and bool(cast_res.get("ok", false)), "Motion v2 aliases spear_thrust & staff_cast succeed on AvatarRig")

	_cleanup_actor_context(ctx)


# ============================================================================
# 10. LRU Mesh/Material Cache Hit Reuse & Eviction
# ============================================================================

func _test_10_lru_cache_hit_reuse_and_eviction() -> void:
	var ctx: Dictionary = _build_actor_context("CacheHero", "standard")
	var assembler: CharacterAssembler = ctx["assembler"] as CharacterAssembler
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter
	fitter.set_cache_capacity(3)

	var tunic_plan: Dictionary = {
		"item_id": "cached_steppe_tunic",
		"item_instance_id": "inst_cached_tunic",
		"host_slot": "upper_outfit",
		"mount_slots": ["outer_top"],
		"layer": 2,
		"body_mask": ["CHEST"],
		"bone_parts": [
			{
				"part_id": "tunic_shell",
				"primary_bone": "chest",
				"vertices": [[-0.2, 0.0, 0.15], [0.2, 0.0, 0.15], [0.18, 0.4, 0.15], [-0.18, 0.4, 0.15]],
				"triangles": [[0, 1, 2], [0, 2, 3]],
			},
		],
	}

	# Equip -> unequip -> re-equip -> unequip -> re-equip: verify deterministic LRU cache hits!
	_check(bool(assembler.equip_garment_plan(tunic_plan, false).get("ok", false)), "Cache equip 1 succeeds")
	var stats1: Dictionary = fitter.get_cache_stats()
	_check(int(stats1.get("misses", 0)) >= 1, "First equip records cache miss")

	_check(bool(assembler.unequip_garment("inst_cached_tunic").get("ok", false)), "Cache unequip 1 succeeds")
	_check(bool(assembler.equip_garment_plan(tunic_plan, false).get("ok", false)), "Cache equip 2 succeeds")
	var stats2: Dictionary = fitter.get_cache_stats()
	_check(int(stats2.get("hits", 0)) >= 1, "Second equip reuses cached ArrayMesh (hits=%d)" % int(stats2.get("hits", 0)))

	_check(bool(assembler.unequip_garment("inst_cached_tunic").get("ok", false)), "Cache unequip 2 succeeds")
	_check(bool(assembler.equip_garment_plan(tunic_plan, false).get("ok", false)), "Cache equip 3 succeeds")
	var stats3: Dictionary = fitter.get_cache_stats()
	_check(int(stats3.get("hits", 0)) >= 2, "Third equip increments cache hits >= 2 (hits=%d)" % int(stats3.get("hits", 0)))

	# Trigger bounded LRU eviction by caching 4 distinct garments with capacity = 3
	for i: int in range(4):
		var ev_plan: Dictionary = {
			"item_id": "evict_garment_%d" % i,
			"item_instance_id": "inst_ev_%d" % i,
			"host_slot": "upper_outfit",
			"mount_slots": ["outer_top"],
			"layer": 2,
			"bone_parts": [
				{
					"part_id": "shell_%d" % i,
					"primary_bone": "chest",
					"vertices": [[-0.2, 0.0, 0.15], [0.2, 0.0, 0.15], [0.0, 0.35 + float(i) * 0.01, 0.15]],
					"triangles": [[0, 1, 2]],
				},
			],
		}
		_check(bool(assembler.swap_garment_plan(ev_plan).get("ok", false)), "Eviction swap %d succeeds" % i)

	var stats_ev: Dictionary = fitter.get_cache_stats()
	_check(int(stats_ev.get("mesh_cache_size", 99)) <= 3, "LRU cache stays strictly bounded <= capacity 3 (size=%d)" % int(stats_ev.get("mesh_cache_size", 99)))
	_check(int(stats_ev.get("evictions", 0)) >= 1, "LRU cache evicts oldest entries cleanly (evictions=%d)" % int(stats_ev.get("evictions", 0)))

	_cleanup_actor_context(ctx)
