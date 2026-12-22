extends SceneTree

## Headless verification suite for V06-FP-HANDS-FULL-POSES:
## - Verifies the approved 0.004m anatomical base hand + modular toggleable glove
##   architecture (`fp_first_person_arms_hands.glb` + all companion pose GLBs)
##   across ALL 7+ first-person poses (`sword`, `bucket`, `water_staff`, `fire_staff`,
##   `pickaxe`, `lantern`, `bow`, `ration`, `map`, `empty`).
## - Proves modular equipment-driven glove toggle (`"none"` / `"half_finger"` /
##   `"full_leather"`) via SeedWardrobe1pSync.set_glove_style() AND garment equip/
##   unequip (`ranger_half_finger_gloves`, `knight_full_leather_gloves`, `glove_none`)
##   with instant zero-rebuild visibility swaps, 0 mesh leaks, and untouched living skin!
## - Proves 0 BoxMesh fallbacks and 0 colliders inside FirstPersonViewmodelRoot.
## - Proves strict 0 fingers inside bucket water volume AND 0 2D projection overlap
##   with bucket water meniscus across Bare / HalfFinger / FullLeather glove states!
## - Proves torso outfit swaps re-tint SleeveCuff/LinenCuff/SleeveTrim while keeping
##   BareHands living skin untouched and preserving modular glove layer integrity.
## - Proves F5/F9 export_state()/import_state() preserves glove equipment & style 100%,
##   rapid 60-toggle stress stability, and strictly 0 orphan node leaks.
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v06_fp_hands_poses.gd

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


func _process(_delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_run_all_v06_checks()
		_finish_and_verify_zero_leaks()
	return false


func _collect_visible_verts_in_space(node: Node, target_inv: Transform3D) -> Array[Vector3]:
	var out: Array[Vector3] = []
	if node == null:
		return out
	var stack: Array[Node] = [node]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is Node3D and not (cur as Node3D).visible:
			continue
		if cur is MeshInstance3D:
			var mi: MeshInstance3D = cur as MeshInstance3D
			if mi.mesh != null:
				var xf: Transform3D = target_inv * mi.global_transform
				for s: int in range(mi.mesh.get_surface_count()):
					var arrs: Array = mi.mesh.surface_get_arrays(s)
					if arrs.size() > Mesh.ARRAY_VERTEX and arrs[Mesh.ARRAY_VERTEX] is PackedVector3Array:
						for v: Vector3 in (arrs[Mesh.ARRAY_VERTEX] as PackedVector3Array):
							out.append(xf * v)
		for ch: Node in cur.get_children():
			stack.append(ch)
	return out


func _aabb_of_pts(pts: Array[Vector3]) -> AABB:
	if pts.is_empty():
		return AABB()
	var mn: Vector3 = pts[0]
	var mx: Vector3 = pts[0]
	for p: Vector3 in pts:
		mn = Vector3(minf(mn.x, p.x), minf(mn.y, p.y), minf(mn.z, p.z))
		mx = Vector3(maxf(mx.x, p.x), maxf(mx.y, p.y), maxf(mx.z, p.z))
	return AABB(mn, mx - mn)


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


func _build_test_world() -> Dictionary:
	var host := Node3D.new()
	host.name = "V06FpHandsTestHost"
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
		"avatar_rig": avatar_rig,
		"fitter": fitter,
		"rpg": rpg,
		"wardrobe": wardrobe,
	}


func _verify_layer_visibility_contract(player: PlayerController, expected_style: String, label: String) -> void:
	var summary: Dictionary = player.get_fp_modular_layer_summary()
	_check(str(summary.get("glove_style", "")) == expected_style, "%s expected glove_style='%s', got '%s'" % [label, expected_style, str(summary.get("glove_style", ""))])

	var vis: Dictionary = summary.get("layer_visible_counts", {}) as Dictionary
	var totals: Dictionary = summary.get("layer_mesh_counts", {}) as Dictionary
	_check(int(totals.get("bare_hands", 0)) >= 8, "%s must have >= 8 BareHands sub-meshes across poses (got %d)" % [label, int(totals.get("bare_hands", 0))])
	_check(int(totals.get("sleeve_cuff", 0)) >= 6, "%s must have >= 6 SleeveCuff sub-meshes across poses (got %d)" % [label, int(totals.get("sleeve_cuff", 0))])
	_check(int(totals.get("glove_half_finger", 0)) >= 6, "%s must have >= 6 GloveHalfFinger sub-meshes across poses (got %d)" % [label, int(totals.get("glove_half_finger", 0))])
	_check(int(totals.get("glove_full_leather", 0)) >= 6, "%s must have >= 6 GloveFullLeather sub-meshes across poses (got %d)" % [label, int(totals.get("glove_full_leather", 0))])

	# BareHands & SleeveCuff ALWAYS stay visible; glove layers toggle mutually exclusively
	_check(int(vis.get("bare_hands", 0)) == int(totals.get("bare_hands", -1)), "%s BareHands must stay 100%% visible (vis=%d total=%d)" % [label, int(vis.get("bare_hands", 0)), int(totals.get("bare_hands", -1))])
	_check(int(vis.get("sleeve_cuff", 0)) == int(totals.get("sleeve_cuff", -1)), "%s SleeveCuff must stay 100%% visible" % label)

	match expected_style:
		"none":
			_check(int(vis.get("bare_wrist_strap", 0)) == int(totals.get("bare_wrist_strap", -1)), "%s BareWristStrap must be visible when glove_style=='none'" % label)
			_check(int(vis.get("glove_half_finger", -1)) == 0, "%s GloveHalfFinger must be hidden when glove_style=='none'" % label)
			_check(int(vis.get("glove_full_leather", -1)) == 0, "%s GloveFullLeather must be hidden when glove_style=='none'" % label)
		"half_finger":
			_check(int(vis.get("bare_wrist_strap", -1)) == 0, "%s BareWristStrap must be hidden when half_finger glove is equipped" % label)
			_check(int(vis.get("glove_half_finger", 0)) == int(totals.get("glove_half_finger", -1)), "%s GloveHalfFinger must be visible when glove_style=='half_finger'" % label)
			_check(int(vis.get("glove_full_leather", -1)) == 0, "%s GloveFullLeather must be hidden when glove_style=='half_finger'" % label)
		"full_leather":
			_check(int(vis.get("bare_wrist_strap", -1)) == 0, "%s BareWristStrap must be hidden when full_leather glove is equipped" % label)
			_check(int(vis.get("glove_half_finger", -1)) == 0, "%s GloveHalfFinger must be hidden when glove_style=='full_leather'" % label)
			_check(int(vis.get("glove_full_leather", 0)) == int(totals.get("glove_full_leather", -1)), "%s GloveFullLeather must be visible when glove_style=='full_leather'" % label)


func _run_all_v06_checks() -> void:
	var ctx: Dictionary = _build_test_world()
	var host: Node3D = ctx["host"] as Node3D
	var player: PlayerController = ctx["player"] as PlayerController
	var fitter: WearableFitter = ctx["fitter"] as WearableFitter
	var rpg: SeedRpgProgressionV2 = ctx["rpg"] as SeedRpgProgressionV2
	var wardrobe: Node = ctx["wardrobe"] as Node

	wardrobe.attach_to_world(player, fitter, rpg)
	_check(wardrobe.is_attached(), "SeedWardrobe1pSync must attach cleanly")

	var profiles: Dictionary = player.get_fp_grip_profiles()
	_check(str(profiles.get("hands_architecture", "")) == "v2_0_004m_modular_gloves", "fp_grip_profiles.json must advertise v2_0_004m_modular_gloves")
	var hands_rig_cfg: Dictionary = profiles.get("hands_rig", {}) as Dictionary
	_check(is_equal_approx(float(hands_rig_cfg.get("voxel_size_m", 0.0)), 0.004), "hands_rig.voxel_size_m must be 0.004m")

	# 1. Verify all 8 modular 0.004m pose GLBs loaded with 0 BoxMesh fallbacks
	var vm_root: Node3D = player.get_viewmodel_root()
	_check(vm_root != null, "FirstPersonViewmodelRoot must exist")
	_check(_count_box_meshes(vm_root) == 0, "FirstPersonViewmodelRoot must contain 0 BoxMesh fallbacks")

	var layer_sum: Dictionary = player.get_fp_modular_layer_summary()
	_check(bool(layer_sum.get("v2_modular", false)), "1P hands rig must hydrate real 0.004m modular GLBs (not procedural fallback)")
	var loaded_poses: Array = layer_sum.get("loaded_poses", []) as Array
	var required_poses: Array[String] = [
		"weapon_grip",
		"bucket_carry",
		"staff_channel",
		"pickaxe_grip",
		"lantern_hold",
		"bow_draw",
		"item_hold",
		"open_idle",
	]
	for pk: String in required_poses:
		_check(loaded_poses.has(pk), "Missing loaded 0.004m modular pose GLB for pose: " + pk)

	# 2. Default state MUST respect equipped hand garment ("none" / bare when no glove equipped!)
	_check(str(wardrobe.get_glove_style()) == "none", "Default glove_style must be 'none' (bare) when no glove garment is equipped")
	_check(str(player.get_fp_glove_style()) == "none", "PlayerController default glove style must be 'none'")
	_verify_layer_visibility_contract(player, "none", "DefaultBare")

	# 3. Verify ALL 10 item poses (9 hotbar slots + extended bow) load, switch active pose cleanly,
	#    stay clear of camera near plane, and never leak meshes!
	var snap_init: Dictionary = player.get_fp_viewmodel_snapshot()
	var total_meshes_baseline: int = int(snap_init.get("geometry_audit", {}).get("total_mesh_instances", 0))
	_check(total_meshes_baseline > 0, "Baseline total_mesh_instances must be > 0")

	var pose_test_items: Array[Array] = [
		["sword", "weapon_grip", "swing"],
		["bucket", "bucket_carry", "scoop"],
		["water_staff", "staff_channel", "cast"],
		["fire_staff", "staff_channel", "cast"],
		["pickaxe", "pickaxe_grip", "mine"],
		["lantern", "lantern_hold", "raise"],
		["bow", "bow_draw", "draw"],
		["ration", "item_hold", "eat"],
		["map", "item_hold", "inspect"],
		["empty", "open_idle", "swing"],
	]
	for rec: Array in pose_test_items:
		var item_key: String = str(rec[0])
		var exp_pose: String = str(rec[1])
		var act_verb: String = str(rec[2])

		var st: Dictionary = player.set_viewmodel_item(item_key)
		for _i: int in range(16):
			player._tick_camera_juice(0.016)
		var snap: Dictionary = player.get_fp_viewmodel_snapshot()
		_check(str(st.get("item_id", "")) == item_key, "Item '%s' failed to activate" % item_key)
		_check(str(snap.get("hand_pose", "")) == exp_pose, "Item '%s' expected hand_pose='%s', got '%s'" % [item_key, exp_pose, str(snap.get("hand_pose", ""))])
		_check(int(snap.get("geometry_audit", {}).get("box_mesh_count", -1)) == 0, "Item '%s' must have 0 BoxMesh nodes" % item_key)
		_check(int(snap.get("geometry_audit", {}).get("collider_count", -1)) == 0, "Item '%s' must have 0 colliders" % item_key)
		var hands_clear: float = float(snap.get("hands_rig", {}).get("near_plane_clearance_m", -1.0))
		_check(hands_clear > 0.04, "Item '%s' hands rig near_plane_clearance_m must be > 0.04m (got %.4fm)" % [item_key, hands_clear])
		var item_clear: float = float(snap.get("item_transform", {}).get("near_plane_clearance_m", -1.0))
		_check(item_clear > 0.05, "Item '%s' weapon/tool near_plane_clearance_m must be > 0.05m (got %.4fm)" % [item_key, item_clear])

		# Trigger action animation and confirm zero crash & zero mesh leaks
		var act_st: Dictionary = player.trigger_viewmodel_action(act_verb)
		_check(bool(act_st.get("action_active", false)), "Action '%s' on '%s' must activate on frame 0" % [act_verb, item_key])
		for _f: int in range(10):
			player._tick_camera_juice(0.016)

	# 4. Verify Bucket Water Clearance across ALL 3 glove states (Bare / HalfFinger / FullLeather)!
	player.set_viewmodel_item("bucket")
	player.update_viewmodel_bucket_water(28.0, 28.0)
	for _s: int in range(20):
		player._tick_camera_juice(0.016)

	var bucket_mount: Node3D = player._fp_viewmodel_nodes.get("bucket", null) as Node3D
	var water_mesh: MeshInstance3D = player._fp_bucket_water_mesh
	var hands_root: Node3D = player._fp_hands_root
	_check(bucket_mount != null and water_mesh != null and hands_root != null, "Bucket viewmodel nodes must exist")

	for gstyle: String in ["none", "half_finger", "full_leather"]:
		var gres: Dictionary = wardrobe.set_glove_style(gstyle)
		_check(bool(gres.get("ok", false)), "set_glove_style('%s') must succeed" % gstyle)
		_verify_layer_visibility_contract(player, gstyle, "Bucket_" + gstyle)

		var cam_inv: Transform3D = vm_root.global_transform.affine_inverse()
		var bucket_inv: Transform3D = bucket_mount.global_transform.affine_inverse()
		var w_cam: AABB = _aabb_of_pts(_collect_visible_verts_in_space(water_mesh, cam_inv))
		var w_loc: AABB = _aabb_of_pts(_collect_visible_verts_in_space(water_mesh, bucket_inv))
		var w_min_px: float = w_cam.position.x / -w_cam.position.z
		var w_max_px: float = w_cam.end.x / -w_cam.end.z
		var w_min_py: float = w_cam.position.y / -w_cam.end.z
		var w_max_py: float = w_cam.end.y / -w_cam.position.z

		var lod0: Node = hands_root.find_child("LOD0", true, false)
		_check(lod0 != null, "Active bucket pose LOD0 must be discoverable at child index 0")
		var in_water_cyl: int = 0
		var over_water_2d_r: int = 0
		for bone_name: String in ["fingers_R", "thumb_R", "hand_R", "fingers_L", "thumb_L", "hand_L"]:
			var bnode: Node = lod0.find_child(bone_name, true, false) if lod0 != null else null
			_check(bnode != null, "Bucket pose missing bone node: " + bone_name)
			var vc: Array[Vector3] = _collect_visible_verts_in_space(bnode, cam_inv)
			var vl: Array[Vector3] = _collect_visible_verts_in_space(bnode, bucket_inv)
			for vi: int in range(vc.size()):
				var lv: Vector3 = vl[vi]
				var r_xz: float = Vector2(lv.x, lv.z).length()
				if r_xz < 0.080 and lv.y <= w_loc.end.y + 0.015:
					in_water_cyl += 1
				if bone_name.ends_with("_R"):
					var cv: Vector3 = vc[vi]
					var px: float = cv.x / -cv.z
					var py: float = cv.y / -cv.z
					if px >= w_min_px and px <= w_max_px and py >= w_min_py and py <= w_max_py:
						over_water_2d_r += 1
		_check(in_water_cyl == 0, "Bucket (%s): 0 hand/finger verts allowed inside water cavity (got %d)" % [gstyle, in_water_cyl])
		_check(over_water_2d_r == 0, "Bucket (%s): 0 right-hand verts allowed over 2D water meniscus (got %d)" % [gstyle, over_water_2d_r])

	# 5. Verify Garment-Driven Automatic Glove Sync + 3P Mounts + Stats + F5/F9 + Living Skin Untouched!
	var signal_styles: Array[String] = []
	wardrobe.glove_style_changed.connect(func(st_name: String, _item_id: String) -> void:
		signal_styles.append(st_name)
	)

	var eq_half: Dictionary = wardrobe.equip_garment("ranger_half_finger_gloves")
	_check(bool(eq_half.get("ok", false)), "equip_garment('ranger_half_finger_gloves') must succeed")
	_verify_layer_visibility_contract(player, "half_finger", "EquipRangerHalfFinger")
	var fitter_sum_half: Dictionary = fitter.get_equipped_summary()
	var fslots_half: Dictionary = fitter_sum_half.get("slots", {}) as Dictionary
	_check(fslots_half.has("glove_l") and str(fslots_half["glove_l"].get("bone_name", "")) == "hand.L", "3P glove_l must mount on hand.L")
	_check(fslots_half.has("glove_r") and str(fslots_half["glove_r"].get("bone_name", "")) == "hand.R", "3P glove_r must mount on hand.R")
	_check(int(fitter_sum_half.get("root_fallback_count", -1)) == 0, "3P glove mounts must have 0 root fallbacks")

	var eq_full: Dictionary = wardrobe.equip_garment("knight_full_leather_gloves")
	_check(bool(eq_full.get("ok", false)), "equip_garment('knight_full_leather_gloves') must succeed")
	_verify_layer_visibility_contract(player, "full_leather", "EquipKnightFullLeather")
	var full_armor: float = float(wardrobe.get_equipment_stats().get("armor_rating", 0.0))
	_check(full_armor >= 25.0, "Royal Surcoat (14) + Halfcape (5) + Knight Full Leather Gloves (6) armor must be >= 25.0 (got %.1f)" % full_armor)

	# Verify torso swap re-tints SleeveCuff while keeping BareHands living skin untouched!
	wardrobe.equip_garment("emerald_ranger_tunic")
	var bare_palm_r: MeshInstance3D = vm_root.find_child("BareHands_Palm_R", true, false) as MeshInstance3D
	_check(bare_palm_r != null, "BareHands_Palm_R must exist in active pose")
	if bare_palm_r != null:
		var mat_p: Material = bare_palm_r.material_override if bare_palm_r.material_override != null else bare_palm_r.get_active_material(0)
		_check(mat_p != null and not mat_p.has_meta("wardrobe_channel"), "BareHands_Palm_R living skin must remain untouched by torso outfit swap")
	var sleeve_r: MeshInstance3D = vm_root.find_child("SleeveCuff_R", true, false) as MeshInstance3D
	_check(sleeve_r != null and sleeve_r.material_override is StandardMaterial3D, "SleeveCuff_R must receive synced wardrobe StandardMaterial3D")
	if sleeve_r != null and sleeve_r.material_override is StandardMaterial3D:
		var sm: StandardMaterial3D = sleeve_r.material_override as StandardMaterial3D
		_check(absf(sm.albedo_color.g - 0.420) <= 0.02, "SleeveCuff_R must re-tint to Emerald Ranger green (got %s)" % sm.albedo_color.to_html(false))

	# F5/F9 save/load round-trip preserves glove equipment & style
	var f5_state: Dictionary = wardrobe.export_state()
	_check(str(f5_state.get("glove_style", "")) == "full_leather", "F5 export_state must record glove_style='full_leather'")
	wardrobe.unequip_gloves()
	_verify_layer_visibility_contract(player, "none", "AfterUnequipGloves")
	_check(wardrobe.import_state(f5_state), "F9 import_state must succeed")
	_verify_layer_visibility_contract(player, "full_leather", "AfterF9RestoreFullLeather")

	# Reject invalid glove style cleanly without corrupting current state
	var bad_res: Dictionary = wardrobe.set_glove_style("mythical_invalid_style")
	_check(not bool(bad_res.get("ok", true)), "Invalid glove style must be rejected cleanly")
	_check(str(wardrobe.get_glove_style()) == "full_leather", "Rejected invalid style must preserve current glove_style")

	# 6. 60-toggle rapid stress check: strictly 0 mesh accumulation & 0 BoxMesh!
	var styles_cycle: Array[String] = ["none", "half_finger", "full_leather"]
	for i: int in range(60):
		wardrobe.set_glove_style(styles_cycle[i % 3], false)
		player.set_viewmodel_item(str(pose_test_items[i % pose_test_items.size()][0]))
	var snap_after: Dictionary = player.get_fp_viewmodel_snapshot()
	var total_meshes_after: int = int(snap_after.get("geometry_audit", {}).get("total_mesh_instances", -1))
	_check(total_meshes_after == total_meshes_baseline, "60 pose+glove toggles must cause 0 mesh leaks (before=%d after=%d)" % [total_meshes_baseline, total_meshes_after])
	_check(int(snap_after.get("geometry_audit", {}).get("box_mesh_count", -1)) == 0, "BoxMesh count must stay 0 after 60 toggles")
	_check(signal_styles.size() >= 3, "glove_style_changed signal must emit on glove transitions")

	# Clean teardown
	wardrobe.detach_from_world()
	_check(str(player.get_fp_glove_style()) == "none", "detach_from_world must reset 1P glove style cleanly to 'none'")
	if host.get_parent() != null:
		host.get_parent().remove_child(host)
	host.free()


func _finish_and_verify_zero_leaks() -> void:
	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after V06 cleanup" % leaked)

	if _failures.is_empty():
		print("PASS headless_v06_fp_hands_poses checks=%d leaks=%d" % [_checks_passed, leaked])
		quit(0)
	else:
		printerr("FAIL headless_v06_fp_hands_poses failures=%d passed=%d" % [_failures.size(), _checks_passed])
		quit(1)
