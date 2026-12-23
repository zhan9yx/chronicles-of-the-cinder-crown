extends SceneTree

## Headless verification suite for WP-AC24:
##   First-Person Hands x 8 Poses x 3 Glove Tiers (24 Matrix Combinations)
##   + Complete 6-Channel 1P/3P Wardrobe, Skin, Cuff, Asymmetric Bracer,
##     Equipment Instance, Motion v2 Combat Hints & Wetness Sync.
##
## Run strictly headless (macOS zero-window privacy redline):
##   godot --headless --path godot --script res://tests/wardrobe_first_person_v2.gd

const SeedWardrobe1pSyncScript := preload("res://scripts/seed_wardrobe_1p_sync.gd")

var _failures: Array[String] = []
var _checks_passed: int = 0
var _frame: int = 0
var _orphan_baseline: int = 0
var _node_count_baseline: int = 0
var _rs_objects_baseline: int = 0
var _host_to_verify_cleanup: bool = false


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _color_close(a: Color, b: Color, tol: float = 0.025) -> bool:
	return absf(a.r - b.r) <= tol and absf(a.g - b.g) <= tol and absf(a.b - b.b) <= tol


func _luma(c: Color) -> float:
	return c.r * 0.299 + c.g * 0.587 + c.b * 0.114


func _arr_to_color(raw: Variant, fallback: Color = Color.MAGENTA) -> Color:
	if raw is Array and (raw as Array).size() >= 3:
		var a: Array = raw as Array
		return Color(float(a[0]), float(a[1]), float(a[2]), float(a[3]) if a.size() >= 4 else 1.0)
	return fallback


func _process(_delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_node_count_baseline = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
		_rs_objects_baseline = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
		_run_all_wp_ac24_checks()
		_host_to_verify_cleanup = true
	elif _frame == 3 and _host_to_verify_cleanup:
		_finish_and_verify_zero_leaks()
	return false


func _build_sculpted_octa_mesh(radius: float, color: Color) -> ArrayMesh:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	var top := Vector3(0.0, radius, 0.0)
	var bot := Vector3(0.0, -radius, 0.0)
	var ring: Array[Vector3] = [
		Vector3(radius, 0.0, 0.0),
		Vector3(0.0, 0.0, radius),
		Vector3(-radius, 0.0, 0.0),
		Vector3(0.0, 0.0, -radius),
	]
	for i: int in range(4):
		var a: Vector3 = ring[i]
		var b: Vector3 = ring[(i + 1) % 4]
		var n_top: Vector3 = (a - top).cross(b - top).normalized()
		st.set_normal(n_top)
		st.set_color(color)
		st.add_vertex(top)
		st.set_normal(n_top)
		st.set_color(color)
		st.add_vertex(a)
		st.set_normal(n_top)
		st.set_color(color)
		st.add_vertex(b)

		var n_bot: Vector3 = (b - bot).cross(a - bot).normalized()
		st.set_normal(n_bot)
		st.set_color(color)
		st.add_vertex(bot)
		st.set_normal(n_bot)
		st.set_color(color)
		st.add_vertex(b)
		st.set_normal(n_bot)
		st.set_color(color)
		st.add_vertex(a)
	return st.commit()


func _find_first_mesh(root_node: Node, name_prefix: String, require_visible: bool = false) -> MeshInstance3D:
	if root_node == null:
		return null
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and require_visible and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.name.begins_with(name_prefix):
				return mi
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_mesh_with_prefix_and_side(root_node: Node, name_prefix: String, side_suffix: String, require_visible: bool = true) -> MeshInstance3D:
	if root_node == null:
		return null
	var stack: Array[Node] = [root_node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and require_visible and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.name.begins_with(name_prefix) and mi.name.ends_with(side_suffix):
				return mi
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_3p_managed_mesh(avatar_root: Node, wardrobe_slot: String, mount_slot_filter: String = "", part_filter: String = "body") -> MeshInstance3D:
	if avatar_root == null:
		return null
	var stack: Array[Node] = [avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and bool(cur.get_meta("wardrobe_sync_managed", false)):
			var wslot: String = str(cur.get_meta("wardrobe_slot", ""))
			var mslot: String = str(cur.get_meta("mount_slot", ""))
			if wslot == wardrobe_slot and (mount_slot_filter.is_empty() or mslot == mount_slot_filter):
				var sub: Array[Node] = [cur]
				while not sub.is_empty():
					var s: Node = sub.pop_back()
					if s is MeshInstance3D:
						var mi: MeshInstance3D = s as MeshInstance3D
						if part_filter.is_empty() or str(mi.get_meta("garment_part", "")) == part_filter:
							return mi
					for sch: Node in s.get_children():
						sub.append(sch)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_3p_managed_root(avatar_root: Node, wardrobe_slot: String, mount_slot_filter: String) -> Node3D:
	if avatar_root == null:
		return null
	var stack: Array[Node] = [avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and bool(cur.get_meta("wardrobe_sync_managed", false)):
			if str(cur.get_meta("wardrobe_slot", "")) == wardrobe_slot and str(cur.get_meta("mount_slot", "")) == mount_slot_filter:
				return cur as Node3D
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _find_3p_weapon_mesh(avatar_root: Node, socket_id: String) -> MeshInstance3D:
	if avatar_root == null:
		return null
	var stack: Array[Node] = [avatar_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and bool(cur.get_meta("weapon_socket_managed", false)):
			if str(cur.get_meta("socket_id", "")) == socket_id:
				var sub: Array[Node] = [cur]
				while not sub.is_empty():
					var s: Node = sub.pop_back()
					if s is MeshInstance3D:
						return s as MeshInstance3D
					for sch: Node in s.get_children():
						sub.append(sch)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return null


func _get_std_mat(mi: MeshInstance3D) -> StandardMaterial3D:
	if mi == null:
		return null
	if mi.material_override is StandardMaterial3D:
		return mi.material_override as StandardMaterial3D
	if mi.mesh != null and mi.mesh.get_surface_count() > 0:
		var m: Material = mi.get_active_material(0)
		if m is StandardMaterial3D:
			return m as StandardMaterial3D
	return null


func _count_box_meshes(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).mesh is BoxMesh:
			count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return count


func _count_colliders(node: Node) -> int:
	if node == null:
		return 0
	var count: int = 0
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is CollisionShape3D or cur is CollisionObject3D:
			count += 1
		for ch: Node in cur.get_children():
			stack.append(ch)
	return count


func _max_visible_z_in_camera_space(node: Node, cam_inv: Transform3D) -> float:
	var max_z: float = -999.0
	if node == null:
		return max_z
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var xf: Transform3D = cam_inv * mi.global_transform
				for s: int in range(mi.mesh.get_surface_count()):
					var arrs: Array = mi.mesh.surface_get_arrays(s)
					if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
						for v: Vector3 in (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array):
							var p: Vector3 = xf * v
							if p.z > max_z:
								max_z = p.z
		for ch: Node in cur.get_children():
			stack.append(ch)
	return max_z


func _build_test_world() -> Dictionary:
	var host := Node3D.new()
	host.name = "WpAc24Wardrobe1pTestHost"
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

	var avatar_vis: Node3D = player.get_node_or_null("AvatarVisual") as Node3D
	if avatar_vis == null:
		avatar_vis = Node3D.new()
		avatar_vis.name = "AvatarVisual"
		player.add_child(avatar_vis)
	var avatar_rig := AvatarRig.new()
	avatar_rig.name = "AvatarRig"
	avatar_vis.add_child(avatar_rig)
	avatar_rig.initialize_rig("standard")

	# Add real sculpted non-BoxMesh 3P skin meshes (head + hands + atlas ShaderMaterial head)
	var base_skin_col := Color(0.847, 0.643, 0.522, 1.0)
	var head_mi := MeshInstance3D.new()
	head_mi.name = "AvatarHead_Skin"
	head_mi.mesh = _build_sculpted_octa_mesh(0.11, base_skin_col)
	var head_mat := StandardMaterial3D.new()
	head_mat.vertex_color_use_as_albedo = true
	head_mat.albedo_color = Color.WHITE
	head_mat.roughness = 0.60
	head_mi.material_override = head_mat
	head_mi.set_meta("is_living_skin", true)
	avatar_rig.add_child(head_mi)

	var hand_l_mi := MeshInstance3D.new()
	hand_l_mi.name = "AvatarHand_L"
	hand_l_mi.mesh = _build_sculpted_octa_mesh(0.05, base_skin_col)
	var hand_l_mat := StandardMaterial3D.new()
	hand_l_mat.vertex_color_use_as_albedo = true
	hand_l_mat.albedo_color = Color.WHITE
	hand_l_mat.roughness = 0.60
	hand_l_mi.material_override = hand_l_mat
	avatar_rig.add_child(hand_l_mi)

	var hand_r_mi := MeshInstance3D.new()
	hand_r_mi.name = "AvatarHand_R"
	hand_r_mi.mesh = _build_sculpted_octa_mesh(0.05, base_skin_col)
	var hand_r_mat := StandardMaterial3D.new()
	hand_r_mat.vertex_color_use_as_albedo = true
	hand_r_mat.albedo_color = Color.WHITE
	hand_r_mat.roughness = 0.60
	hand_r_mi.material_override = hand_r_mat
	avatar_rig.add_child(hand_r_mi)

	var atlas_shader: Shader = load("res://shaders/voxel_atlas.gdshader") as Shader
	var atlas_head_mi: MeshInstance3D = null
	if atlas_shader != null:
		atlas_head_mi = MeshInstance3D.new()
		atlas_head_mi.name = "AvatarHead_AtlasSkin"
		atlas_head_mi.mesh = _build_sculpted_octa_mesh(0.09, base_skin_col)
		var atlas_mat := ShaderMaterial.new()
		atlas_mat.shader = atlas_shader
		atlas_head_mi.material_override = atlas_mat
		avatar_rig.add_child(atlas_head_mi)

	var fitter := WearableFitter.new()
	fitter.name = "HeroWearableFitter"
	avatar_rig.add_child(fitter)

	var rpg := SeedRpgProgressionV2.new()
	rpg.name = "SeedRpgProgressionV2"
	host.add_child(rpg)
	rpg.initialize(null)

	var wardrobe: Node = SeedWardrobe1pSyncScript.new()
	wardrobe.name = "SeedWardrobe1pSync"
	host.add_child(wardrobe)

	return {
		"host": host,
		"player": player,
		"camera": cam,
		"avatar_rig": avatar_rig,
		"fitter": fitter,
		"rpg": rpg,
		"wardrobe": wardrobe,
		"head_mi": head_mi,
		"hand_l_mi": hand_l_mi,
		"hand_r_mi": hand_r_mi,
		"atlas_head_mi": atlas_head_mi,
	}


func _verify_modular_layer_contract(player: PlayerController, expected_tier: String, label: String) -> void:
	var summary: Dictionary = player.get_fp_modular_layer_summary()
	_check(str(summary.get("glove_style", "")) == expected_tier, "%s expected glove_style=%s got %s" % [label, expected_tier, str(summary.get("glove_style", ""))])
	var vis: Dictionary = summary.get("layer_visible_counts", {}) as Dictionary
	var tot: Dictionary = summary.get("layer_mesh_counts", {}) as Dictionary
	_check(int(tot.get("bare_hands", 0)) >= 8, "%s bare_hands total >= 8 (got %d)" % [label, int(tot.get("bare_hands", 0))])
	_check(int(tot.get("sleeve_cuff", 0)) >= 6, "%s sleeve_cuff total >= 6 (got %d)" % [label, int(tot.get("sleeve_cuff", 0))])
	_check(int(vis.get("bare_hands", 0)) == int(tot.get("bare_hands", -1)), "%s bare_hands must remain 100%% visible" % label)
	_check(int(vis.get("sleeve_cuff", 0)) == int(tot.get("sleeve_cuff", -1)), "%s sleeve_cuff must remain 100%% visible" % label)

	match expected_tier:
		"none":
			_check(int(vis.get("bare_wrist_strap", 0)) == int(tot.get("bare_wrist_strap", -1)), "%s BareWristStrap visible for none" % label)
			_check(int(vis.get("glove_half_finger", -1)) == 0, "%s GloveHalfFinger hidden for none" % label)
			_check(int(vis.get("glove_full_leather", -1)) == 0, "%s GloveFullLeather hidden for none" % label)
		"half_finger":
			_check(int(vis.get("bare_wrist_strap", -1)) == 0, "%s BareWristStrap hidden for half_finger" % label)
			_check(int(vis.get("glove_half_finger", 0)) == int(tot.get("glove_half_finger", -1)), "%s GloveHalfFinger visible for half_finger" % label)
			_check(int(vis.get("glove_full_leather", -1)) == 0, "%s GloveFullLeather hidden for half_finger" % label)
		"full_leather":
			_check(int(vis.get("bare_wrist_strap", -1)) == 0, "%s BareWristStrap hidden for full_leather" % label)
			_check(int(vis.get("glove_half_finger", -1)) == 0, "%s GloveHalfFinger hidden for full_leather" % label)
			_check(int(vis.get("glove_full_leather", 0)) == int(tot.get("glove_full_leather", -1)), "%s GloveFullLeather visible for full_leather" % label)


func _run_all_wp_ac24_checks() -> void:
	var ctx: Dictionary = _build_test_world()
	var host: Node3D = ctx["host"] as Node3D
	var player: PlayerController = ctx["player"] as PlayerController
	var cam: Camera3D = ctx["camera"] as Camera3D
	var avatar_rig: AvatarRig = ctx["avatar_rig"] as AvatarRig
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter
	var rpg: SeedRpgProgressionV2 = ctx["rpg"] as SeedRpgProgressionV2
	var wardrobe: Node = ctx["wardrobe"] as Node
	var head_mi: MeshInstance3D = ctx["head_mi"] as MeshInstance3D
	var hand_l_mi: MeshInstance3D = ctx["hand_l_mi"] as MeshInstance3D
	var hand_r_mi: MeshInstance3D = ctx["hand_r_mi"] as MeshInstance3D
	var atlas_head_mi: MeshInstance3D = ctx["atlas_head_mi"] as MeshInstance3D

	# Track emitted v2 sync signals
	var signal_counts: Dictionary = {
		"skin": 0,
		"weapon_sync": 0,
		"wetness": 0,
		"pc_equip": 0,
		"pc_motion_hint": 0,
	}
	var observed_combat_sets: Dictionary = {}
	wardrobe.appearance_skin_synced.connect(func(_s: Dictionary) -> void: signal_counts["skin"] += 1)
	wardrobe.equipment_instance_synced.connect(func(_w: Dictionary) -> void: signal_counts["weapon_sync"] += 1)
	wardrobe.wetness_synced.connect(func(_w: float, _o: Dictionary) -> void: signal_counts["wetness"] += 1)
	player.equipment_instance_changed.connect(func(_slot: String, _inst: String, _item: String, _pose: String) -> void: signal_counts["pc_equip"] += 1)
	player.motion_v2_combat_hint.connect(func(hint: Dictionary) -> void:
		signal_counts["pc_motion_hint"] += 1
		var csid: String = str(hint.get("combat_set_id", ""))
		if not csid.is_empty():
			observed_combat_sets[csid] = true
	)

	wardrobe.attach_to_world(player, fitter, rpg, null, avatar_rig)
	_check(wardrobe.is_attached(), "SeedWardrobe1pSync must attach cleanly")
	_check(player.is_first_person(), "Player starts in FIRST_PERSON mode")

	# ========================================================================
	# SECTION 1: Schema & Constant Contracts (8 poses, 3 glove tiers, 6 channels, 14 combat sets)
	# ========================================================================
	var expected_poses: Array[String] = [
		"weapon_grip", "bucket_carry", "staff_channel", "pickaxe_grip",
		"lantern_hold", "bow_draw", "item_hold", "open_idle",
	]
	var expected_tiers: Array[String] = ["none", "half_finger", "full_leather"]
	_check(player.get_supported_fp_hand_poses() == expected_poses, "PlayerController must expose all 8 verbatim FP hand poses")
	_check(player.get_supported_fp_glove_tiers() == expected_tiers, "PlayerController must expose all 3 verbatim FP glove tiers")
	_check(player.get_motion_v2_combat_set_ids().size() == 14, "PlayerController must expose all 14 Motion v2 combat sets")
	_check(SeedWardrobe1pSyncScript.VALID_SLOTS.size() == 4, "VALID_SLOTS must preserve 4 legacy slots for baseline compatibility")
	_check(SeedWardrobe1pSyncScript.VALID_GLOVE_STYLES.size() == 3, "VALID_GLOVE_STYLES must preserve 3 glove tiers")
	_check(SeedWardrobe1pSyncScript.V2_SYNC_CHANNELS.size() == 6, "V2_SYNC_CHANNELS must enumerate all 6 parity channels")

	var vm_root: Node3D = player.get_viewmodel_root()
	_check(vm_root != null, "FirstPersonViewmodelRoot must exist")
	_check(_count_box_meshes(vm_root) == 0, "FirstPersonViewmodelRoot must have 0 BoxMesh nodes")
	_check(_count_colliders(vm_root) == 0, "FirstPersonViewmodelRoot must have 0 colliders")

	# ========================================================================
	# SECTION 2: Exhaustive 8 Poses x 3 Glove Tiers = 24 Matrix Verification
	# ========================================================================
	var pose_to_item: Dictionary = {
		"weapon_grip": "sword",
		"bucket_carry": "bucket",
		"staff_channel": "water_staff",
		"pickaxe_grip": "pickaxe",
		"lantern_hold": "lantern",
		"bow_draw": "bow",
		"item_hold": "ration",
		"open_idle": "empty",
	}
	var tier_to_garment: Dictionary = {
		"none": "glove_none",
		"half_finger": "ranger_half_finger_gloves",
		"full_leather": "knight_full_leather_gloves",
	}
	var combos_verified: int = 0

	for pose_key: String in expected_poses:
		var item_key: String = str(pose_to_item[pose_key])
		wardrobe.equip_weapon_instance(item_key, "inst_matrix_%s" % pose_key)
		for _t: int in range(16):
			player._tick_camera_juice(0.016)
		var actual_pose: String = player.get_fp_hand_pose()
		_check(actual_pose == pose_key, "Matrix item '%s' must activate pose '%s' (got '%s')" % [item_key, pose_key, actual_pose])

		for tier: String in expected_tiers:
			var g_id: String = str(tier_to_garment[tier])
			var g_res: Dictionary = wardrobe.equip_item("glove", g_id, false)
			_check(bool(g_res.get("ok", false)), "Matrix %s x %s glove equip '%s' must succeed" % [pose_key, tier, g_id])
			_check(wardrobe.get_glove_style() == tier, "Matrix %s x %s wardrobe glove style must be %s" % [pose_key, tier, tier])
			_verify_modular_layer_contract(player, tier, "Matrix[%s x %s]" % [pose_key, tier])

			var cam_snap: Dictionary = player.get_fp_viewmodel_snapshot()
			var hands_clear: float = float((cam_snap.get("hands_rig", {}) as Dictionary).get("near_plane_clearance_m", -1.0))
			_check(hands_clear > 0.04, "Matrix %s x %s must clear camera 0.05m near plane (clearance=%.4fm)" % [pose_key, tier, hands_clear])

			var tp_glove_l: Node3D = _find_3p_managed_root(avatar_rig, "glove", "glove_l")
			var tp_glove_r: Node3D = _find_3p_managed_root(avatar_rig, "glove", "glove_r")
			if tier == "none":
				_check(tp_glove_l == null and tp_glove_r == null, "Matrix %s x none must unmount 3P gloves" % pose_key)
			else:
				_check(tp_glove_l != null and tp_glove_r != null, "Matrix %s x %s must mount 3P L/R gloves" % [pose_key, tier])

			var fsum: Dictionary = fitter.get_equipped_summary()
			_check(int(fsum.get("root_fallback_count", -1)) == 0, "Matrix %s x %s must have 0 3P root fallbacks" % [pose_key, tier])
			combos_verified += 1

	_check(combos_verified == 24, "Exhaustive matrix must verify all 24 pose x glove combinations (got %d)" % combos_verified)

	# ========================================================================
	# SECTION 3: Channel 1 - Living Skin Tone 1P / 3P Exact Parity
	# ========================================================================
	wardrobe.equip_weapon_instance("sword", "inst_sword_skin_test")
	wardrobe.equip_item("glove", "glove_none", false)

	# 3a. Custom creator hex skin tone
	var custom_skin_hex: String = "#a96e49"
	var custom_skin_col: Color = Color.html(custom_skin_hex)
	var sk_res: Dictionary = wardrobe.set_skin_tone(custom_skin_hex)
	_check(bool(sk_res.get("ok", false)), "set_skin_tone('#a96e49') must succeed")
	var fp_palm_r: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "BareHands_Palm", "_R", true)
	var fp_forearm_l: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "BareHands_Forearm", "_L", true)
	_check(fp_palm_r != null and fp_forearm_l != null, "1P BareHands_Palm_R and BareHands_Forearm_L must exist")
	var fp_skin_mat: StandardMaterial3D = _get_std_mat(fp_palm_r)
	var tp_head_mat: StandardMaterial3D = _get_std_mat(head_mi)
	var tp_hand_l_mat: StandardMaterial3D = _get_std_mat(hand_l_mi)
	var tp_hand_r_mat: StandardMaterial3D = _get_std_mat(hand_r_mi)
	_check(fp_skin_mat != null and tp_head_mat != null and tp_hand_l_mat != null and tp_hand_r_mat != null, "1P and 3P skin StandardMaterial3Ds must exist")
	if fp_skin_mat != null and tp_head_mat != null and tp_hand_l_mat != null and tp_hand_r_mat != null:
		_check(_color_close(fp_skin_mat.albedo_color, custom_skin_col, 0.015), "1P skin albedo must match custom hex #a96e49")
		_check(_color_close(fp_skin_mat.albedo_color, tp_head_mat.albedo_color, 0.005), "1P hands skin must match 3P head skin identically")
		_check(_color_close(fp_skin_mat.albedo_color, tp_hand_l_mat.albedo_color, 0.005), "1P hands skin must match 3P hand_L skin identically")
		_check(_color_close(fp_skin_mat.albedo_color, tp_hand_r_mat.albedo_color, 0.005), "1P hands skin must match 3P hand_R skin identically")
		_check(is_equal_approx(fp_skin_mat.metallic, 0.0) and is_equal_approx(tp_head_mat.metallic, 0.0), "Living skin must stay non-metallic (0.0)")
		_check(not fp_skin_mat.has_meta("wardrobe_channel"), "1P BareHands living skin must NEVER carry wardrobe_channel meta")
		_check(fp_skin_mat.get_meta("skin_living_linear", []) == tp_head_mat.get_meta("skin_living_linear", []), "1P and 3P linear skin RGB must match identically")

	if atlas_head_mi != null and atlas_head_mi.material_override is ShaderMaterial:
		var asm: ShaderMaterial = atlas_head_mi.material_override as ShaderMaterial
		_check(bool(asm.get_shader_parameter("skin_override_enabled")) == true, "3P atlas ShaderMaterial must enable skin_override_enabled")
		var asm_tint: Color = asm.get_shader_parameter("skin_living_tint") as Color
		_check(_color_close(asm_tint, custom_skin_col, 0.015), "3P atlas ShaderMaterial skin_living_tint must match #a96e49")

	# 3b. Racial preset skin swaps via v2 AppearanceRecipe (Steppe Bronze, Drow Slate, Orc Sage)
	var racial_presets: Array[Dictionary] = [
		{"id": "skin_steppe_bronze_07", "expected_hex": "#c28a5e"},
		{"id": "skin_drow_slate_01", "expected_hex": "#524c63"},
		{"id": "skin_orc_sage_01", "expected_hex": "#7c9070"},
	]
	for rp: Dictionary in racial_presets:
		var r_res: Dictionary = wardrobe.apply_appearance_recipe_v2({"paletteIds": {"skin": str(rp["id"])}})
		_check(bool(r_res.get("ok", false)), "apply_appearance_recipe_v2(%s) must succeed" % str(rp["id"]))
		var exp_c: Color = Color.html(str(rp["expected_hex"]))
		var fp_m: StandardMaterial3D = _get_std_mat(fp_palm_r)
		var tp_m: StandardMaterial3D = _get_std_mat(head_mi)
		_check(_color_close(fp_m.albedo_color, exp_c, 0.015), "1P skin must match racial preset %s" % str(rp["id"]))
		_check(_color_close(fp_m.albedo_color, tp_m.albedo_color, 0.005), "1P vs 3P skin parity for %s" % str(rp["id"]))

	# Verify torso outfit swaps NEVER overwrite chosen living skin!
	var locked_skin_before: Color = _get_std_mat(fp_palm_r).albedo_color
	wardrobe.equip_outfit_preset("vanguard_ironplate", false)
	wardrobe.equip_outfit_preset("steppe_deel_a", false)
	_check(_color_close(_get_std_mat(fp_palm_r).albedo_color, locked_skin_before, 0.005), "Torso swaps must NEVER overwrite living skin tone")
	_check(_color_close(_get_std_mat(head_mi).albedo_color, locked_skin_before, 0.005), "3P head skin must remain untouched across torso swaps")

	# ========================================================================
	# SECTION 4: Channel 2 & 3 - Plan A Deel (Symmetric) vs Plan B Falconer (Asymmetric L/R) + Dye
	# ========================================================================
	# 4a. Plan A Classic Steppe Deel (symmetric cuffs/bracers)
	var pa_res: Dictionary = wardrobe.equip_outfit_preset("steppe_deel_a", false)
	_check(bool(pa_res.get("ok", false)), "equip_outfit_preset('steppe_deel_a') must succeed")
	var pa_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(not bool(pa_ovr.get("bracer_asymmetric", true)), "Plan A Steppe Deel bracers must be symmetric (bracer_asymmetric=false)")

	var fp_sleeve_r: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "SleeveCuff", "_R", true)
	var tp_torso_mi: MeshInstance3D = _find_3p_managed_mesh(avatar_rig, "torso", "torso", "body")
	_check(fp_sleeve_r != null and tp_torso_mi != null, "Plan A 1P SleeveCuff_R and 3P torso mesh must exist")
	if fp_sleeve_r != null and tp_torso_mi != null:
		var m1: StandardMaterial3D = _get_std_mat(fp_sleeve_r)
		var m3: StandardMaterial3D = _get_std_mat(tp_torso_mi)
		_check(_color_close(m1.albedo_color, m3.albedo_color, 0.01), "Plan A 1P sleeve must match 3P Deel coat color")
		_check(is_equal_approx(m1.roughness, m3.roughness), "Plan A 1P sleeve roughness must match 3P Deel coat")

	var fp_strap_l: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "BareWristStrap", "_L", true)
	var fp_strap_r: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "BareWristStrap", "_R", true)
	var tp_bracer_l_mi: MeshInstance3D = _find_3p_managed_mesh(avatar_rig, "bracer", "forearm_l", "body")
	var tp_bracer_r_mi: MeshInstance3D = _find_3p_managed_mesh(avatar_rig, "bracer", "forearm_r", "body")
	_check(fp_strap_l != null and fp_strap_r != null and tp_bracer_l_mi != null and tp_bracer_r_mi != null, "Plan A 1P/3P L/R bracer meshes must exist")
	if fp_strap_l != null and fp_strap_r != null and tp_bracer_l_mi != null and tp_bracer_r_mi != null:
		var fl: Color = _get_std_mat(fp_strap_l).albedo_color
		var fr: Color = _get_std_mat(fp_strap_r).albedo_color
		var tl: Color = _get_std_mat(tp_bracer_l_mi).albedo_color
		var tr: Color = _get_std_mat(tp_bracer_r_mi).albedo_color
		_check(_color_close(fl, fr, 0.005), "Plan A 1P L and R wrist straps must be symmetric")
		_check(_color_close(fl, tl, 0.005) and _color_close(fr, tr, 0.005), "Plan A 1P L/R bracers must match 3P forearm L/R identically")

	# 4b. Regional Dye Palette swap on torso (steppe_jade) -> instant 1P/3P parity
	var dye_res: Dictionary = wardrobe.set_slot_dye_palette("torso", {"palette_set_id": "steppe_jade"})
	_check(bool(dye_res.get("ok", false)), "set_slot_dye_palette('torso', steppe_jade) must succeed")
	var jade_col: Color = Color.html("#2f6b5d")
	_check(_color_close(_get_std_mat(fp_sleeve_r).albedo_color, jade_col, 0.015), "steppe_jade dye must immediately re-tint 1P sleeve")
	_check(_color_close(_get_std_mat(fp_sleeve_r).albedo_color, _get_std_mat(_find_3p_managed_mesh(avatar_rig, "torso", "torso", "body")).albedo_color, 0.005), "steppe_jade dye must match 1P and 3P torso identically")
	wardrobe.clear_slot_dye_palette("torso")

	# 4c. Plan B Falconer Light Armor (asymmetric left falconer perch-gauntlet vs right archer bracer!)
	var pb_res: Dictionary = wardrobe.equip_outfit_preset("steppe_falconer_b", false)
	_check(bool(pb_res.get("ok", false)), "equip_outfit_preset('steppe_falconer_b') must succeed")
	var pb_ovr: Dictionary = wardrobe.get_active_fp_overrides()
	_check(bool(pb_ovr.get("bracer_asymmetric", false)), "Plan B Falconer must flag bracer_asymmetric=true")
	_check(str((pb_ovr["bracer_left"] as Dictionary).get("role", "")) == "falconer_perch_gauntlet", "Plan B left bracer role must be falconer_perch_gauntlet")
	_check(bool((pb_ovr["bracer_left"] as Dictionary).get("perch_ridge", false)), "Plan B left bracer must enable perch_ridge=true")
	_check(str((pb_ovr["bracer_right"] as Dictionary).get("role", "")) == "archer_bracer", "Plan B right bracer role must be archer_bracer")
	_check(not bool((pb_ovr["bracer_right"] as Dictionary).get("perch_ridge", true)), "Plan B right bracer must have perch_ridge=false")

	var pb_fp_sleeve: StandardMaterial3D = _get_std_mat(fp_sleeve_r)
	var pb_tp_torso: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "torso", "torso", "body"))
	_check(_color_close(pb_fp_sleeve.albedo_color, pb_tp_torso.albedo_color, 0.008), "Plan B 1P sleeve must match 3P Falconer brigandine")

	var pb_fp_l: StandardMaterial3D = _get_std_mat(fp_strap_l)
	var pb_fp_r: StandardMaterial3D = _get_std_mat(fp_strap_r)
	var pb_tp_l_root: Node3D = _find_3p_managed_root(avatar_rig, "bracer", "forearm_l")
	var pb_tp_r_root: Node3D = _find_3p_managed_root(avatar_rig, "bracer", "forearm_r")
	var pb_tp_l: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "bracer", "forearm_l", "body"))
	var pb_tp_r: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "bracer", "forearm_r", "body"))
	_check(pb_tp_l_root != null and pb_tp_r_root != null, "Plan B 3P forearm_l and forearm_r bracers must mount")
	if pb_tp_l_root != null and pb_tp_r_root != null:
		_check(str(pb_tp_l_root.get_meta("bracer_role", "")) == "falconer_perch_gauntlet", "3P forearm_l meta role must be falconer_perch_gauntlet")
		_check(bool(pb_tp_l_root.get_meta("perch_ridge", false)), "3P forearm_l must have sculpted perch_ridge=true")
		_check(str(pb_tp_r_root.get_meta("bracer_role", "")) == "archer_bracer", "3P forearm_r meta role must be archer_bracer")
	if pb_fp_l != null and pb_fp_r != null and pb_tp_l != null and pb_tp_r != null:
		_check(not _color_close(pb_fp_l.albedo_color, pb_fp_r.albedo_color, 0.05), "Plan B 1P L perch-gauntlet and R archer bracer must be visually distinct")
		_check(not _color_close(pb_tp_l.albedo_color, pb_tp_r.albedo_color, 0.05), "Plan B 3P L perch-gauntlet and R archer bracer must be visually distinct")
		_check(_color_close(pb_fp_l.albedo_color, pb_tp_l.albedo_color, 0.008), "Plan B 1P_L perch-gauntlet must match 3P_L identically")
		_check(_color_close(pb_fp_r.albedo_color, pb_tp_r.albedo_color, 0.008), "Plan B 1P_R archer bracer must match 3P_R identically")
		_check(is_equal_approx(pb_fp_l.roughness, pb_tp_l.roughness) and is_equal_approx(pb_fp_r.roughness, pb_tp_r.roughness), "Plan B L/R roughness parity")

	# Verify asymmetric L/R cuffs ALSO hold when half_finger gloves are equipped!
	wardrobe.equip_item("glove", "steppe_falconer_half_gloves", false)
	var hf_cuff_l: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "GloveHalfFinger_Cuff", "_L", true)
	var hf_cuff_r: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "GloveHalfFinger_Cuff", "_R", true)
	_check(hf_cuff_l != null and hf_cuff_r != null, "1P GloveHalfFinger_Cuff_L and _R must be visible")
	if hf_cuff_l != null and hf_cuff_r != null and pb_tp_l != null and pb_tp_r != null:
		var cl: Color = _get_std_mat(hf_cuff_l).albedo_color
		var cr: Color = _get_std_mat(hf_cuff_r).albedo_color
		_check(not _color_close(cl, cr, 0.05), "Plan B 1P GloveHalfFinger L/R cuffs must reflect asymmetric bracers")
		_check(_color_close(cl, pb_tp_l.albedo_color, 0.01) and _color_close(cr, pb_tp_r.albedo_color, 0.01), "Plan B 1P GloveHalfFinger L/R cuffs must match 3P L/R bracers")

	# ========================================================================
	# SECTION 5: Channel 4 - Arbitrary Catalog Garments, Glove Tier Inference & Glove Dye Parity
	# ========================================================================
	_check(wardrobe.infer_glove_tier_for_garment("glove_none") == "none", "infer glove_none -> none")
	_check(wardrobe.infer_glove_tier_for_garment("ranger_half_finger_gloves") == "half_finger", "infer ranger_half_finger_gloves -> half_finger")
	_check(wardrobe.infer_glove_tier_for_garment("c7_nomad_archer_fingerless_wraps") == "half_finger", "infer arbitrary fingerless garment -> half_finger")
	_check(wardrobe.infer_glove_tier_for_garment("c7_ironbound_plate_gauntlets") == "full_leather", "infer arbitrary plate gauntlet -> full_leather")

	# Apply full v2 CharacterLoadout + AppearanceRecipe + custom non-registry catalog garments & dyes
	var custom_loadout: Dictionary = {
		"inventorySlots": {
			"mainHand": {"itemId": "c9_wpn_tidalshell_nautilus_staff", "instanceId": "inst_staff_v2_01", "weaponClass": "magic_staff"},
			"offHand": {"itemId": "empty", "instanceId": ""},
			"chest": "c7_custom_desert_kaftan",
			"wrist": "steppe_falconer_gauntlet_b",
			"hands": "c7_nomad_archer_fingerless_wraps",
		},
		"dyeChannels": {
			"torso": {"primary": "#8b3e2f", "accent": "#e4c265"},
			"glove": {"primary": "#4a2c2a", "accent": "#d4af37"},
		},
	}
	var custom_appearance: Dictionary = {
		"skinToneHex": "#b97d56",
		"bodyProfile": {"heightPermille": 1020},
	}
	var custom_catalog: Dictionary = {
		"c7_custom_desert_kaftan": {
			"slot": "torso",
			"primary_color": "#8b3e2f",
			"accent_color": "#e4c265",
			"cuff_style": "wrapped_cuff",
			"armor_rating": 14.0,
		},
		"c7_nomad_archer_fingerless_wraps": {
			"slot": "glove",
			"primary_color": "#4a2c2a",
			"accent_color": "#d4af37",
			"armor_rating": 5.0,
		},
	}
	var lv2_res: Dictionary = wardrobe.apply_character_loadout_v2(custom_loadout, custom_appearance, custom_catalog, false)
	_check(bool(lv2_res.get("ok", false)), "apply_character_loadout_v2 with arbitrary catalog garments must succeed")
	_check(wardrobe.get_glove_style() == "half_finger", "Arbitrary fingerless catalog glove must infer half_finger tier")
	_check(player.get_fp_hand_pose() == "staff_channel", "v2 loadout mainHand nautilus staff must activate staff_channel pose")

	var custom_glove_col: Color = Color.html("#4a2c2a")
	var fp_hf_palm: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "GloveHalfFinger_Palm", "_R", true)
	var tp_glove_r_mi: MeshInstance3D = _find_3p_managed_mesh(avatar_rig, "glove", "glove_r", "body")
	_check(fp_hf_palm != null and tp_glove_r_mi != null, "1P GloveHalfFinger_Palm_R and 3P glove glove_r must exist")
	if fp_hf_palm != null and tp_glove_r_mi != null:
		_check(_color_close(_get_std_mat(fp_hf_palm).albedo_color, custom_glove_col, 0.015), "1P half-finger glove palm must reflect custom dye #4a2c2a")
		_check(_color_close(_get_std_mat(fp_hf_palm).albedo_color, _get_std_mat(tp_glove_r_mi).albedo_color, 0.008), "1P and 3P dyed half-finger gloves must match identically")

	# Custom dye on full_leather gloves too
	wardrobe.equip_item("glove", "knight_full_leather_gloves", false)
	wardrobe.set_slot_dye_palette("glove", {"primary": "#1f2d3a", "accent": "#c8d0d8"})
	var fp_fl_palm: MeshInstance3D = _find_mesh_with_prefix_and_side(vm_root, "GloveFullLeather_Palm", "_R", true)
	var tp_fl_r_mi: MeshInstance3D = _find_3p_managed_mesh(avatar_rig, "glove", "glove_r", "body")
	_check(fp_fl_palm != null and tp_fl_r_mi != null, "1P GloveFullLeather_Palm_R and 3P glove glove_r must exist")
	if fp_fl_palm != null and tp_fl_r_mi != null:
		_check(_color_close(_get_std_mat(fp_fl_palm).albedo_color, Color.html("#1f2d3a"), 0.015), "1P full-leather glove palm must reflect custom dye #1f2d3a")
		_check(_color_close(_get_std_mat(fp_fl_palm).albedo_color, _get_std_mat(tp_fl_r_mi).albedo_color, 0.008), "1P and 3P dyed full-leather gloves must match identically")

	# ========================================================================
	# SECTION 6: Channel 5 - Equipment Instance Parity (1P + 3P Sockets) & All 14 Motion v2 Combat Sets
	# ========================================================================
	var weapon_swaps: Array[Dictionary] = [
		{"mh": "sword", "inst": "inst_wpn_001", "wc": "1h_sword", "oh": "shield_kite", "oh_inst": "inst_shd_009", "oh_wc": "shield", "pose": "weapon_grip", "sock": "grip.R", "expect_oh": true},
		{"mh": "bucket", "inst": "inst_bkt_002", "wc": "tool", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "bucket_carry", "sock": "grip.R", "expect_oh": false},
		{"mh": "water_staff", "inst": "inst_stf_003", "wc": "magic_staff", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "staff_channel", "sock": "grip.R", "expect_oh": false},
		{"mh": "bow", "inst": "inst_bow_004", "wc": "bow_ranged", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "bow_draw", "sock": "grip.L", "expect_oh": false},
		{"mh": "pickaxe", "inst": "inst_pkx_005", "wc": "tool", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "pickaxe_grip", "sock": "grip.R", "expect_oh": false},
		{"mh": "lantern", "inst": "inst_lnt_006", "wc": "tool", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "lantern_hold", "sock": "grip.R", "expect_oh": false},
		{"mh": "ration", "inst": "inst_rat_007", "wc": "consumable", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "item_hold", "sock": "grip.R", "expect_oh": false},
		{"mh": "empty", "inst": "", "wc": "unarmed", "oh": "", "oh_inst": "", "oh_wc": "", "pose": "open_idle", "sock": "", "expect_oh": false},
	]
	for ws: Dictionary in weapon_swaps:
		var wout: Dictionary = wardrobe.equip_weapon_instance(
			str(ws["mh"]), str(ws["inst"]), str(ws["wc"]),
			str(ws["oh"]), str(ws["oh_inst"]), str(ws["oh_wc"])
		)
		var hst: Dictionary = player.get_held_equipment_state()
		_check(str(hst.get("hand_pose", "")) == str(ws["pose"]), "Weapon swap %s must set 1P pose %s" % [str(ws["mh"]), str(ws["pose"])])
		_check(str(hst.get("mainhand_instance_id", "")) == str(ws["inst"]), "Weapon swap %s must preserve mainhand_instance_id" % str(ws["mh"]))
		var tp_socks: Dictionary = wout.get("tp_weapon_sockets", {}) as Dictionary
		var exp_sock: String = str(ws["sock"])
		if exp_sock.is_empty():
			_check(tp_socks.is_empty(), "Empty hands must unmount all 3P weapon sockets")
		else:
			_check(tp_socks.has(exp_sock), "Weapon swap %s must mount 3P socket %s" % [str(ws["mh"]), exp_sock])
			if tp_socks.has(exp_sock):
				var srec: Dictionary = tp_socks[exp_sock] as Dictionary
				_check(bool(srec.get("mounted", false)), "3P socket %s must be mounted" % exp_sock)
				_check(str(srec.get("instance_id", "")) == str(ws["inst"]), "3P socket %s must carry matching instance_id" % exp_sock)
				_check(not str(srec.get("bone_name", "")).is_empty(), "3P socket %s must bind to real hand BoneAttachment3D" % exp_sock)
		if bool(ws["expect_oh"]):
			_check(tp_socks.has("grip.L") and str((tp_socks["grip.L"] as Dictionary).get("instance_id", "")) == str(ws["oh_inst"]), "Offhand shield must mount on 3P grip.L with matching instance_id")

	# Verify ALL 14 Motion v2 combat sets fire cleanly via player_controller
	var combat_set_probes: Array[Dictionary] = [
		{"mh": "empty", "wc": "unarmed", "oh": "", "oh_wc": "", "expect": "unarmed"},
		{"mh": "sword", "wc": "1h_sword", "oh": "", "oh_wc": "", "expect": "1h_sword"},
		{"mh": "sword", "wc": "1h_sword", "oh": "shield_kite", "oh_wc": "shield", "expect": "sword_shield"},
		{"mh": "sword", "wc": "2h_greatsword", "oh": "", "oh_wc": "", "expect": "2h_greatsword"},
		{"mh": "sword", "wc": "2h_hammer", "oh": "", "oh_wc": "", "expect": "2h_hammer"},
		{"mh": "sword", "wc": "polearm_spear", "oh": "", "oh_wc": "", "expect": "polearm_spear"},
		{"mh": "sword", "wc": "1h_axe", "oh": "", "oh_wc": "", "expect": "1h_axe"},
		{"mh": "sword", "wc": "dagger_dual", "oh": "dagger_off", "oh_wc": "dagger", "expect": "dagger_dual"},
		{"mh": "bow", "wc": "bow_ranged", "oh": "", "oh_wc": "", "expect": "bow_ranged"},
		{"mh": "water_staff", "wc": "magic_staff", "oh": "", "oh_wc": "", "expect": "magic_staff"},
		{"mh": "water_staff", "wc": "staff_melee", "oh": "", "oh_wc": "", "expect": "staff_melee"},
		{"mh": "fire_staff", "wc": "magic_wand", "oh": "", "oh_wc": "", "expect": "magic_wand"},
		{"mh": "empty", "wc": "magic_hands", "oh": "", "oh_wc": "", "expect": "magic_hands"},
		{"mh": "sword", "wc": "hybrid_spellsword", "oh": "spell_focus", "oh_wc": "magic", "expect": "hybrid_spellsword"},
	]
	for cp: Dictionary in combat_set_probes:
		wardrobe.equip_weapon_instance(str(cp["mh"]), "inst_cs_%s" % str(cp["expect"]), str(cp["wc"]), str(cp["oh"]), "", str(cp["oh_wc"]))
		player.trigger_viewmodel_action("swing")
		var last_hint: Dictionary = player.get_last_motion_v2_combat_hint()
		_check(str(last_hint.get("combat_set_id", "")) == str(cp["expect"]), "Motion v2 combat hint must resolve '%s' (got '%s')" % [str(cp["expect"]), str(last_hint.get("combat_set_id", ""))])
	_check(observed_combat_sets.size() == 14, "All 14 Motion v2 combat sets must emit via motion_v2_combat_hint (got %d)" % observed_combat_sets.size())

	# ========================================================================
	# SECTION 7: Channel 6 - Environmental Wetness Sweep (0.0 -> 0.5 -> 1.0 -> 0.0)
	# ========================================================================
	wardrobe.equip_outfit_preset("steppe_falconer_b", false)
	wardrobe.equip_item("glove", "knight_full_leather_gloves", false)
	wardrobe.set_slot_dye_palette("glove", {"primary": "#4a3326", "accent": "#cfa244"})
	wardrobe.set_skin_tone("#c89068")
	wardrobe.equip_weapon_instance("sword", "inst_wet_sword_01", "1h_sword")

	var wet_samples: Dictionary = {}
	for w_val: float in [0.0, 0.5, 1.0]:
		wardrobe.set_wetness_01(w_val)
		_check(is_equal_approx(wardrobe.get_wetness_01(), w_val), "get_wetness_01() must equal %.2f" % w_val)
		var report: Dictionary = wardrobe.get_1p_3p_parity_report()
		_check(bool(report.get("all_6_channels_synced", false)), "Parity report all_6_channels_synced must be true at wetness=%.2f" % w_val)

		var m_fp_skin: StandardMaterial3D = _get_std_mat(fp_palm_r)
		var m_tp_skin: StandardMaterial3D = _get_std_mat(head_mi)
		var m_fp_slv: StandardMaterial3D = _get_std_mat(fp_sleeve_r)
		var m_tp_slv: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "torso", "torso", "body"))
		var m_fp_glv: StandardMaterial3D = _get_std_mat(_find_mesh_with_prefix_and_side(vm_root, "GloveFullLeather_Palm", "_R", true))
		var m_tp_glv: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "glove", "glove_r", "body"))
		var m_fp_cuff_l: StandardMaterial3D = _get_std_mat(_find_mesh_with_prefix_and_side(vm_root, "GloveFullLeather_Cuff", "_L", true))
		var m_tp_br_l: StandardMaterial3D = _get_std_mat(_find_3p_managed_mesh(avatar_rig, "bracer", "forearm_l", "body"))
		var weapon_mesh := _find_3p_weapon_mesh(avatar_rig, "grip.R")
		var m_tp_wpn: StandardMaterial3D = _get_std_mat(weapon_mesh)

		_check(_color_close(m_fp_skin.albedo_color, m_tp_skin.albedo_color, 0.006), "Wetness=%.2f 1P/3P skin albedo parity" % w_val)
		_check(is_equal_approx(m_fp_skin.roughness, m_tp_skin.roughness), "Wetness=%.2f 1P/3P skin roughness parity" % w_val)
		_check(is_equal_approx(m_fp_skin.clearcoat, m_tp_skin.clearcoat), "Wetness=%.2f 1P/3P skin clearcoat parity" % w_val)

		_check(_color_close(m_fp_slv.albedo_color, m_tp_slv.albedo_color, 0.008), "Wetness=%.2f 1P/3P sleeve albedo parity" % w_val)
		_check(is_equal_approx(m_fp_slv.roughness, m_tp_slv.roughness), "Wetness=%.2f 1P/3P sleeve roughness parity" % w_val)
		_check(is_equal_approx(m_fp_slv.clearcoat, m_tp_slv.clearcoat), "Wetness=%.2f 1P/3P sleeve clearcoat parity" % w_val)

		_check(_color_close(m_fp_glv.albedo_color, m_tp_glv.albedo_color, 0.008), "Wetness=%.2f 1P/3P glove albedo parity" % w_val)
		_check(is_equal_approx(m_fp_glv.roughness, m_tp_glv.roughness), "Wetness=%.2f 1P/3P glove roughness parity" % w_val)
		_check(is_equal_approx(m_fp_glv.clearcoat, m_tp_glv.clearcoat), "Wetness=%.2f 1P/3P glove clearcoat parity" % w_val)

		_check(_color_close(m_fp_cuff_l.albedo_color, m_tp_br_l.albedo_color, 0.008), "Wetness=%.2f 1P/3P L-bracer albedo parity" % w_val)
		if weapon_mesh != null and weapon_mesh.get_active_material(0) is ShaderMaterial:
			var shader_mat := weapon_mesh.get_active_material(0) as ShaderMaterial
			var wetness: Variant = shader_mat.get_shader_parameter("wetness_factor")
			_check(wetness != null and is_equal_approx(float(wetness), w_val),
				"Wetness=%.2f atlas weapon uses the synced shader uniform" % w_val)
		else:
			_check(m_tp_wpn != null and is_equal_approx(float(m_tp_wpn.get_meta("wetness_01", -1.0)), w_val), "Wetness=%.2f 3P weapon wetness_01 synced" % w_val)

		if atlas_head_mi != null and atlas_head_mi.material_override is ShaderMaterial:
			var asm_w: float = float((atlas_head_mi.material_override as ShaderMaterial).get_shader_parameter("wetness_factor"))
			_check(is_equal_approx(asm_w, w_val), "Wetness=%.2f 3P atlas ShaderMaterial wetness_factor parity" % w_val)

		wet_samples[w_val] = {
			"skin_lum": _luma(m_fp_skin.albedo_color),
			"skin_rough": m_fp_skin.roughness,
			"skin_cc": m_fp_skin.clearcoat,
			"slv_lum": _luma(m_fp_slv.albedo_color),
			"slv_rough": m_fp_slv.roughness,
			"slv_cc": m_fp_slv.clearcoat,
			"glv_lum": _luma(m_fp_glv.albedo_color),
			"glv_rough": m_fp_glv.roughness,
			"glv_cc": m_fp_glv.clearcoat,
			"slv_col": m_fp_slv.albedo_color,
			"skin_col": m_fp_skin.albedo_color,
		}

	# Verify strictly monotonic darkening, roughness reduction, and specular clearcoat boost across 0.0 -> 0.5 -> 1.0
	var s0: Dictionary = wet_samples[0.0] as Dictionary
	var s5: Dictionary = wet_samples[0.5] as Dictionary
	var s1: Dictionary = wet_samples[1.0] as Dictionary
	_check(float(s1["slv_lum"]) < float(s5["slv_lum"]) and float(s5["slv_lum"]) < float(s0["slv_lum"]), "Sleeve albedo must monotonically darken from wetness 0.0 -> 0.5 -> 1.0")
	_check(float(s1["slv_rough"]) < float(s5["slv_rough"]) and float(s5["slv_rough"]) < float(s0["slv_rough"]), "Sleeve roughness must monotonically drop from wetness 0.0 -> 0.5 -> 1.0")
	_check(float(s1["slv_cc"]) > float(s5["slv_cc"]) and float(s5["slv_cc"]) > float(s0["slv_cc"]), "Sleeve clearcoat must monotonically rise from wetness 0.0 -> 0.5 -> 1.0")
	_check(float(s1["skin_rough"]) < float(s5["skin_rough"]) and float(s5["skin_rough"]) < float(s0["skin_rough"]), "Skin roughness must monotonically drop from wetness 0.0 -> 0.5 -> 1.0")
	_check(float(s1["skin_cc"]) > float(s5["skin_cc"]) and float(s5["skin_cc"]) > float(s0["skin_cc"]), "Skin clearcoat must monotonically rise from wetness 0.0 -> 0.5 -> 1.0")
	_check(float(s1["glv_lum"]) < float(s5["glv_lum"]) and float(s5["glv_lum"]) < float(s0["glv_lum"]), "Glove albedo must monotonically darken from wetness 0.0 -> 0.5 -> 1.0")

	# Verify lossless dry recovery back to 0.0
	wardrobe.set_wetness_01(0.0)
	_check(_color_close(_get_std_mat(fp_sleeve_r).albedo_color, s0["slv_col"] as Color, 0.005), "Returning wetness to 0.0 must restore dry sleeve albedo losslessly")
	_check(_color_close(_get_std_mat(fp_palm_r).albedo_color, s0["skin_col"] as Color, 0.005), "Returning wetness to 0.0 must restore dry skin albedo losslessly")

	# ========================================================================
	# SECTION 8: F5 / F9 JSON Round-Trip of All 6 Channels + Rapid 60x 1P <-> 3P Camera Toggles
	# ========================================================================
	wardrobe.set_wetness_01(0.65)
	var f5_state: Dictionary = wardrobe.export_state()
	var f5_json: String = JSON.stringify(f5_state)
	var f5_parsed_var: Variant = JSON.parse_string(f5_json)
	_check(f5_parsed_var is Dictionary, "v2 export_state() must be 100% pure JSON serializable")
	var f5_parsed: Dictionary = f5_parsed_var as Dictionary

	# Rapid 60x 1P <-> 3P camera toggle stress interleaved with wardrobe/weapon/skin/wetness swaps!
	var toggle_presets: Array[String] = ["steppe_deel_a", "steppe_falconer_b", "royal_morningstar", "bare_traveler"]
	var toggle_items: Array[String] = ["sword", "bucket", "water_staff", "bow", "pickaxe", "lantern", "ration", "empty"]
	var toggle_gloves: Array[String] = ["glove_none", "ranger_half_finger_gloves", "knight_full_leather_gloves"]
	for i: int in range(60):
		var want_fp: bool = (i % 2 == 0)
		player.set_first_person(want_fp, false)
		_check(player.is_first_person() == want_fp, "Toggle %d is_first_person() must be %s" % [i, str(want_fp)])
		_check(vm_root.visible == want_fp, "Toggle %d viewmodel visibility must be %s" % [i, str(want_fp)])
		if i % 4 == 0:
			wardrobe.equip_outfit_preset(toggle_presets[(i / 4) % toggle_presets.size()], false)
			wardrobe.equip_item("glove", toggle_gloves[(i / 4) % toggle_gloves.size()], false)
			wardrobe.equip_weapon_instance(toggle_items[(i / 4) % toggle_items.size()], "inst_toggle_%d" % i)
			wardrobe.set_wetness_01(float((i % 10)) / 10.0)

	# Return to 1P and restore exact F5 state via F9 import_state()
	player.set_first_person(true, false)
	_check(wardrobe.import_state(f5_parsed), "F9 import_state() must restore full 6-channel v2 state")
	var restored: Dictionary = wardrobe.export_state()
	_check(restored["equipped_slots"] == f5_state["equipped_slots"], "F9 restore equipped_slots exact match")
	_check(restored["fp_material_overrides"] == f5_state["fp_material_overrides"], "F9 restore fp_material_overrides exact match")
	_check(is_equal_approx(float(restored["environmental_wetness"]), 0.65), "F9 restore wetness_01 == 0.65")
	_check(str((restored["v2_channels"] as Dictionary)["skin"]["skin_hex"]) == "#c89068", "F9 restore custom skin_hex == #c89068")
	_check(str((restored["v2_channels"] as Dictionary)["weapon_state"]["mainhand_instance_id"]) == "inst_wet_sword_01", "F9 restore mainhand_instance_id")

	# Confirm signals fired across all channels
	_check(int(signal_counts["skin"]) >= 4, "appearance_skin_synced signal must fire on skin swaps")
	_check(int(signal_counts["weapon_sync"]) >= 20, "equipment_instance_synced signal must fire on weapon swaps")
	_check(int(signal_counts["wetness"]) >= 5, "wetness_synced signal must fire on wetness updates")
	_check(int(signal_counts["pc_equip"]) >= 20, "player.equipment_instance_changed signal must fire")
	_check(int(signal_counts["pc_motion_hint"]) >= 14, "player.motion_v2_combat_hint signal must fire")

	# Zero BoxMesh / zero root fallbacks final audit
	_check(_count_box_meshes(vm_root) == 0, "Final 1P viewmodel must have 0 BoxMesh nodes")
	_check(_count_box_meshes(avatar_rig) == 0, "Final 3P avatar rig + garments + weapons must have 0 BoxMesh nodes")
	_check(int(fitter.get_equipped_summary().get("root_fallback_count", -1)) == 0, "Final 3P fitter must have 0 root fallbacks")

	# Clean teardown (zero orphans, zero leaked RIDs!)
	wardrobe.detach_from_world()
	_check(not wardrobe.is_attached(), "detach_from_world() must mark wardrobe detached")
	if host.get_parent() != null:
		host.get_parent().remove_child(host)
	host.free()


func _finish_and_verify_zero_leaks() -> void:
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - _orphan_baseline
	var node_after: int = int(Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var node_delta: int = node_after - _node_count_baseline
	var rs_after: int = int(RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME))
	var rs_delta: int = rs_after - _rs_objects_baseline

	_check(orphan_delta == 0, "Zero orphan node leaks allowed (delta=%d before=%d after=%d)" % [orphan_delta, _orphan_baseline, orphans_after])
	_check(node_delta == 0, "Zero SceneTree node leaks allowed (delta=%d before=%d after=%d)" % [node_delta, _node_count_baseline, node_after])
	_check(rs_delta <= 0, "Zero RenderingServer object/RID leaks allowed (delta=%d before=%d after=%d)" % [rs_delta, _rs_objects_baseline, rs_after])

	if _failures.is_empty():
		print("PASS wardrobe_first_person_v2 checks=%d combos=24/24 combat_sets=14/14 channels=6/6 orphan_leaks=%d rid_delta=%d" % [
			_checks_passed, orphan_delta, rs_delta
		])
		quit(0)
	else:
		printerr("FAIL wardrobe_first_person_v2 failures=%d passed=%d orphan_leaks=%d rid_delta=%d" % [
			_failures.size(), _checks_passed, orphan_delta, rs_delta
		])
		quit(1)
