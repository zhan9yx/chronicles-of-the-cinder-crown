extends SceneTree

## Headless verification suite for V03-JO (Real Catalog GLB 1P Weapons & Grip Rig):
## - Validates res://data/fp_grip_profiles.json across all 9 slots
## - Proves 0 BoxMesh nodes and 0 colliders inside FirstPersonViewmodelRoot across all 9 slots
## - Proves real catalog .glb assets (c9_wpn_dawn_giltridge_longsword.glb, pi_item_wooden_bucket.glb,
##   pi_item_lantern_small.glb, plus baked staffs/pickaxe/ration/map) load & mount with non-zero
##   bounds and strictly positive camera near-plane clearance (camera.near = 0.05m)
## - Proves live azure water meniscus inside bucket cavity, staff/lantern focal lights & crystals
## - Proves multi-phase swing / scoop / pour / cast / mine / eat / raise / inspect timelines
##   animate across frames and get_fp_viewmodel_snapshot() serializes cleanly
## - Proves 100 slot switches accumulate 0 nodes/materials, 3P hides 1P rig & lights, 0 orphan leaks
##
## Run strictly headless:
##   godot --headless --path godot --script res://tests/headless_v03_1p_real_viewmodel.gd

var _failures: Array[String] = []
var _checks_passed: int = 0
var _frame: int = 0
var _host: Node3D = null
var _player: PlayerController = null
var _orphan_baseline: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _process(delta: float) -> bool:
	_frame += 1
	if _frame == 1:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		_setup_test_scene()
		return false
	if _frame == 2:
		_test_grip_profiles_json()
		_test_zero_boxmesh_and_real_glb_mounts()
		_test_bucket_water_and_focal_vfx()
		_test_timelines_and_snapshot(maxf(delta, 0.016))
		_test_stress_switch_and_perspective_toggle()
		_cleanup_and_finish()
	return false


func _setup_test_scene() -> void:
	_host = Node3D.new()
	_host.name = "V03RealViewmodelTestHost"
	root.add_child(_host)

	_player = PlayerController.new()
	_player.name = "Player"

	var col := CollisionShape3D.new()
	var cap := CapsuleShape3D.new()
	cap.radius = 0.34
	cap.height = 1.76
	col.shape = cap
	_player.add_child(col)

	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	arm.position = Vector3(0.0, 1.62, 0.0)
	arm.spring_length = 0.0
	_player.add_child(arm)

	var cam := Camera3D.new()
	cam.name = "Camera3D"
	cam.current = true
	cam.fov = 72.0
	arm.add_child(cam)

	var ray := InteractionRay.new()
	ray.name = "InteractionRay"
	cam.add_child(ray)

	_host.add_child(_player)


func _test_grip_profiles_json() -> void:
	var profiles: Dictionary = _player.get_fp_grip_profiles()
	_check(str(profiles.get("schema", "")) == "seed_fp_grip_profiles_v1", "fp_grip_profiles.json schema mismatch")

	var cam_spec: Dictionary = profiles.get("camera_spec", {}) as Dictionary
	_check(is_equal_approx(float(cam_spec.get("near_clip_m", 0.0)), 0.05), "camera_spec.near_clip_m must be 0.05m")

	var hands_rig: Dictionary = profiles.get("hands_rig", {}) as Dictionary
	_check(str(hands_rig.get("asset_id", "")) == "fp_first_person_arms_hands", "hands_rig.asset_id must be fp_first_person_arms_hands")
	var mount_off: Array = hands_rig.get("mount_offset", []) as Array
	_check(mount_off.size() == 3, "hands_rig.mount_offset must be a 3-element array")

	var hand_poses: Dictionary = profiles.get("hand_poses", {}) as Dictionary
	var expected_poses: Array[String] = ["weapon_grip", "bucket_carry", "staff_channel", "lantern_hold", "item_hold", "open_idle"]
	for pose_name: String in expected_poses:
		_check(hand_poses.has(pose_name), "hand_poses missing required pose: " + pose_name)

	var slots: Dictionary = profiles.get("slots", {}) as Dictionary
	var expected_primary: Dictionary = {
		"sword": "c9_wpn_dawn_giltridge_longsword",
		"bucket": "pi_item_wooden_bucket",
		"water_staff": "c9_wpn_tidalshell_nautilus_staff",
		"fire_staff": "c6_mhg_wep_magmacore_staff",
		"pickaxe": "c2_wep_tool_mithril_tip_mining_pickaxe",
		"ration": "c6_feast_wheat_ear_round_boule",
		"lantern": "pi_item_lantern_small",
		"map": "c11_col_parchment_map_scrollcase",
		"empty": "fp_first_person_arms_hands",
	}
	_check(slots.size() == 9, "fp_grip_profiles.json must define all 9 slots (got %d)" % slots.size())

	for slot_key_raw: Variant in expected_primary.keys():
		var slot_key: String = str(slot_key_raw)
		_check(slots.has(slot_key), "fp_grip_profiles.json missing slot: " + slot_key)
		if not slots.has(slot_key):
			continue
		var cfg: Dictionary = slots[slot_key] as Dictionary
		_check(str(cfg.get("primary_asset_id", "")) == str(expected_primary[slot_key]), "Slot %s primary_asset_id expected %s (got %s)" % [slot_key, str(expected_primary[slot_key]), str(cfg.get("primary_asset_id", ""))])
		_check(cfg.get("fallback_asset_ids", null) is Array, "Slot %s missing fallback_asset_ids array" % slot_key)
		_check(hand_poses.has(str(cfg.get("hand_pose", ""))), "Slot %s has invalid hand_pose: %s" % [slot_key, str(cfg.get("hand_pose", ""))])
		_check((cfg.get("local_position", []) as Array).size() == 3, "Slot %s local_position must have 3 floats" % slot_key)
		_check((cfg.get("local_rotation_deg", []) as Array).size() == 3, "Slot %s local_rotation_deg must have 3 floats" % slot_key)
		_check((cfg.get("local_scale", []) as Array).size() == 3, "Slot %s local_scale must have 3 floats" % slot_key)
		var st: Dictionary = cfg.get("swing_timeline", {}) as Dictionary
		var acts: Dictionary = st.get("actions", {}) as Dictionary
		_check(not acts.is_empty(), "Slot %s swing_timeline.actions must be non-empty" % slot_key)
		var def_act: String = str(st.get("default_action", ""))
		_check(acts.has(def_act), "Slot %s swing_timeline default_action '%s' missing from actions" % [slot_key, def_act])
		if acts.has(def_act):
			var ac: Dictionary = acts[def_act] as Dictionary
			_check(float(ac.get("windup_sec", 0.0)) > 0.0, "Slot %s default action windup_sec must be > 0" % slot_key)
			_check(float(ac.get("strike_sec", 0.0)) > 0.0, "Slot %s default action strike_sec must be > 0" % slot_key)
			_check(float(ac.get("follow_through_sec", 0.0)) > 0.0, "Slot %s default action follow_through_sec must be > 0" % slot_key)
			_check(float(ac.get("recovery_sec", 0.0)) > 0.0, "Slot %s default action recovery_sec must be > 0" % slot_key)


func _test_zero_boxmesh_and_real_glb_mounts() -> void:
	_check(_player.is_first_person(), "Player must start in 1P mode")
	_check(is_equal_approx(_player.camera.near, 0.05), "1P Camera3D.near must be 0.05m (got %.3f)" % _player.camera.near)

	var vm_root: Node3D = _player.get_viewmodel_root()
	_check(vm_root != null and is_instance_valid(vm_root), "FirstPersonViewmodelRoot must be mounted")

	# Strict tree-wide audit: ZERO BoxMesh and ZERO colliders anywhere under FirstPersonViewmodelRoot
	var box_meshes: int = 0
	var colliders: int = 0
	var stack: Array[Node] = [vm_root]
	while not stack.is_empty():
		var cur: Node = stack.pop_back()
		if cur is MeshInstance3D and (cur as MeshInstance3D).mesh is BoxMesh:
			box_meshes += 1
			printerr("[BOXMESH_FOUND] " + str(cur.get_path()))
		if cur is CollisionObject3D or cur is CollisionShape3D:
			colliders += 1
		for child: Node in cur.get_children():
			stack.append(child)
	_check(box_meshes == 0, "Expected 0 BoxMesh nodes inside FirstPersonViewmodelRoot (found %d)" % box_meshes)
	_check(colliders == 0, "Expected 0 physics colliders inside FirstPersonViewmodelRoot (found %d)" % colliders)

	var has_catalog_dir: bool = FileAccess.file_exists("res://assets/catalog/pi_item_wooden_bucket.glb") or FileAccess.file_exists(ProjectSettings.globalize_path("res://assets/catalog/pi_item_wooden_bucket.glb"))

	var slot_map: Dictionary = {
		1: "sword",
		2: "bucket",
		3: "water_staff",
		4: "fire_staff",
		5: "pickaxe",
		6: "ration",
		7: "lantern",
		8: "map",
		0: "empty",
	}

	var catalog_loaded_ids: Array[String] = []
	for slot_idx_raw: Variant in slot_map.keys():
		var slot_idx: int = int(slot_idx_raw)
		var exp_item: String = str(slot_map[slot_idx])
		var st: Dictionary = _player.set_viewmodel_slot(slot_idx)
		# Settle equip animation so rest bounds are verified cleanly
		for _i: int in range(15):
			_player._tick_camera_juice(0.016)
		var snap: Dictionary = _player.get_fp_viewmodel_snapshot()
		_check(str(st.get("item_id", "")) == exp_item, "Slot %d item_id mismatch" % slot_idx)
		_check(int(snap.get("geometry_audit", {}).get("box_mesh_count", -1)) == 0, "Slot %s reported non-zero box_mesh_count" % exp_item)
		_check(int(st.get("mesh_count", 0)) >= 2, "Slot %s must have >= 2 active MeshInstances (hands + weapon)" % exp_item)

		var item_xf: Dictionary = snap.get("item_transform", {}) as Dictionary
		var item_aabb: Dictionary = item_xf.get("camera_space_aabb", {}) as Dictionary
		var sz: Array = item_aabb.get("size", [0.0, 0.0, 0.0]) as Array
		var diag: float = Vector3(float(sz[0]), float(sz[1]), float(sz[2])).length()
		_check(diag > 0.04, "Slot %s camera_space_aabb must be non-zero (diag=%.4f)" % [exp_item, diag])

		var clearance: float = float(item_xf.get("near_plane_clearance_m", -1.0))
		_check(clearance > 0.05, "Slot %s clips or crowds camera near plane (clearance=%.4fm)" % [exp_item, clearance])

		var hands_dict: Dictionary = snap.get("hands_rig", {}) as Dictionary
		var hands_clear: float = float(hands_dict.get("near_plane_clearance_m", -1.0))
		_check(hands_clear > 0.04, "SculptedHandsRig clips camera near plane on slot %s (clearance=%.4fm)" % [exp_item, hands_clear])

		if exp_item != "empty":
			var src: String = str(snap.get("asset_source", ""))
			var aid: String = str(snap.get("asset_id", ""))
			var glbp: String = str(snap.get("glb_path", ""))
			if has_catalog_dir or exp_item in ["sword", "water_staff", "fire_staff", "pickaxe"]:
				_check(src == "catalog" or src == "m1_samples", "Slot %s expected real GLB source (got '%s' for '%s')" % [exp_item, src, aid])
				_check(glbp.ends_with(".glb"), "Slot %s expected .glb path (got '%s')" % [exp_item, glbp])
				if not aid.is_empty():
					catalog_loaded_ids.append(aid)

	# Explicitly verify core baked real GLBs when catalog is available
	_player.set_viewmodel_slot(1)
	var sw_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(str(sw_snap.get("asset_id", "")) == "c9_wpn_dawn_giltridge_longsword", "Slot 1 sword must mount c9_wpn_dawn_giltridge_longsword.glb (got %s)" % str(sw_snap.get("asset_id", "")))
	_check(str(sw_snap.get("glb_path", "")).ends_with("c9_wpn_dawn_giltridge_longsword.glb"), "Slot 1 glb_path must end with c9_wpn_dawn_giltridge_longsword.glb")

	if has_catalog_dir:
		_player.set_viewmodel_slot(2)
		var bk_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
		_check(str(bk_snap.get("asset_id", "")) == "pi_item_wooden_bucket", "Slot 2 bucket must mount pi_item_wooden_bucket.glb (got %s)" % str(bk_snap.get("asset_id", "")))
		_check(str(bk_snap.get("glb_path", "")).ends_with("pi_item_wooden_bucket.glb"), "Slot 2 glb_path must end with pi_item_wooden_bucket.glb")

		_player.set_viewmodel_slot(7)
		var ln_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
		_check(str(ln_snap.get("asset_id", "")) == "pi_item_lantern_small", "Slot 7 lantern must mount pi_item_lantern_small.glb (got %s)" % str(ln_snap.get("asset_id", "")))
		_check(str(ln_snap.get("glb_path", "")).ends_with("pi_item_lantern_small.glb"), "Slot 7 glb_path must end with pi_item_lantern_small.glb")

	print("[INFO] catalog_present=%s hands_source=%s loaded_assets=%s" % [str(has_catalog_dir), str(sw_snap.get("hands_rig", {}).get("source", "")), str(catalog_loaded_ids)])


func _test_bucket_water_and_focal_vfx() -> void:
	# Bucket water meniscus inside real oak cavity (0.036m .. 0.162m)
	_player.set_viewmodel_slot(2)
	var b0: Dictionary = _player.update_viewmodel_bucket_water(0.0, 28.0)
	_check(not bool(b0.get("bucket_water_visible", true)), "Empty bucket must hide water meniscus")
	var b_half: Dictionary = _player.update_viewmodel_bucket_water(14.0, 28.0)
	_check(bool(b_half.get("bucket_water_visible", false)), "Half-full bucket must show water meniscus")
	var snap_half: Dictionary = _player.get_fp_viewmodel_snapshot()
	var y_half: float = float(snap_half.get("bucket_water", {}).get("surface_local_y", 0.0))
	var b_full: Dictionary = _player.update_viewmodel_bucket_water(28.0, 28.0)
	_check(is_equal_approx(float(b_full.get("bucket_fill_ratio", 0.0)), 1.0), "Full bucket ratio must be 1.0")
	var snap_full: Dictionary = _player.get_fp_viewmodel_snapshot()
	var y_full: float = float(snap_full.get("bucket_water", {}).get("surface_local_y", 0.0))
	_check(y_full > y_half and y_half > 0.03 and y_full < 0.18, "Bucket water meniscus Y must rise strictly inside oak cavity (half=%.4f full=%.4f)" % [y_half, y_full])

	# Water staff focal light + cast energy boost
	_player.set_viewmodel_slot(3)
	for _i: int in range(12):
		_player._tick_camera_juice(0.016)
	var ws_idle: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(bool(ws_idle.get("focal_vfx", {}).get("enabled", false)), "Water staff focal OmniLight3D must be enabled on slot 3")
	var ws_base_e: float = float(ws_idle.get("focal_vfx", {}).get("light_energy", 0.0))
	_player.trigger_viewmodel_action("cast")
	var ws_cast: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(float(ws_cast.get("focal_vfx", {}).get("light_energy", 0.0)) > ws_base_e, "Water staff cast must boost focal light energy")

	# Fire staff focal light
	_player.set_viewmodel_slot(4)
	var fs_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(bool(fs_snap.get("focal_vfx", {}).get("enabled", false)), "Fire staff focal OmniLight3D must be enabled on slot 4")
	_check(str(fs_snap.get("focal_vfx", {}).get("kind", "")) == "fire_crystal", "Fire staff focal kind mismatch")

	# Lantern amber focal light
	_player.set_viewmodel_slot(7)
	var ln_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(bool(ln_snap.get("focal_vfx", {}).get("enabled", false)), "Lantern OmniLight3D must be enabled on slot 7")
	_check(str(ln_snap.get("focal_vfx", {}).get("kind", "")) == "lantern_flame", "Lantern focal kind mismatch")

	# Switching back to sword turns off all focal lights
	_player.set_viewmodel_slot(1)
	var sw_snap: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(not bool(sw_snap.get("focal_vfx", {}).get("enabled", true)), "Sword slot must have focal_vfx disabled")


func _test_timelines_and_snapshot(step_dt: float) -> void:
	var test_cases: Array[Array] = [
		[1, "swing"],
		[2, "scoop"],
		[2, "pour"],
		[3, "cast"],
		[4, "cast"],
		[5, "mine"],
		[6, "eat"],
		[7, "raise"],
		[8, "inspect"],
	]
	for pair: Array in test_cases:
		var slot_idx: int = int(pair[0])
		var act_kind: String = str(pair[1])
		_player.set_viewmodel_slot(slot_idx)
		for _s: int in range(14):
			_player._tick_camera_juice(step_dt)
		var rest_p: Vector3 = _player._fp_rest_pos
		var f0_state: Dictionary = _player.trigger_viewmodel_action(act_kind)
		_check(bool(f0_state.get("action_active", false)), "Action %s on slot %d must activate on frame 0" % [act_kind, slot_idx])
		_check((f0_state.get("rig_position", Vector3.ZERO) as Vector3).distance_to(rest_p) > 0.05, "Action %s on slot %d must displace rig > 0.05m on frame 0" % [act_kind, slot_idx])

		var seen_phases: Dictionary = {}
		var max_disp: float = 0.0
		for _f: int in range(36):
			var snap: Dictionary = _player.get_fp_viewmodel_snapshot()
			var act_d: Dictionary = snap.get("action", {}) as Dictionary
			seen_phases[str(act_d.get("phase", ""))] = true
			var rp_arr: Array = act_d.get("rig_position", [0.0, 0.0, 0.0]) as Array
			var rp := Vector3(float(rp_arr[0]), float(rp_arr[1]), float(rp_arr[2]))
			max_disp = maxf(max_disp, rp.distance_to(rest_p))
			_player._tick_camera_juice(step_dt)

		_check(seen_phases.has("frame0") and seen_phases.has("strike") and seen_phases.has("idle"), "Action %s on slot %d did not traverse full timeline phases (seen=%s)" % [act_kind, slot_idx, str(seen_phases.keys())])
		_check(max_disp > 0.08, "Action %s on slot %d peak displacement too small (%.4f)" % [act_kind, slot_idx, max_disp])

	# Verify full JSON round-trip of get_fp_viewmodel_snapshot()
	_player.set_viewmodel_slot(1)
	var snap_json: String = JSON.stringify(_player.get_fp_viewmodel_snapshot(), "  ")
	var parsed: Variant = JSON.parse_string(snap_json)
	_check(parsed is Dictionary and str((parsed as Dictionary).get("schema", "")) == "seed_fp_viewmodel_snapshot_v1", "get_fp_viewmodel_snapshot() JSON round-trip failed")
	if parsed is Dictionary:
		var xf12: Array = (parsed as Dictionary).get("item_transform", {}).get("camera_space_transform_12", []) as Array
		_check(xf12.size() == 12, "camera_space_transform_12 must contain 12 floats")


func _test_stress_switch_and_perspective_toggle() -> void:
	var snap_before: Dictionary = _player.get_fp_viewmodel_snapshot()
	var total_meshes_before: int = int(snap_before.get("geometry_audit", {}).get("total_mesh_instances", 0))
	for i: int in range(100):
		_player.set_viewmodel_slot(i % 9)
	var snap_after: Dictionary = _player.get_fp_viewmodel_snapshot()
	var total_meshes_after: int = int(snap_after.get("geometry_audit", {}).get("total_mesh_instances", -1))
	_check(total_meshes_after == total_meshes_before, "100 slot switches must not accumulate meshes (before=%d after=%d)" % [total_meshes_before, total_meshes_after])
	_check(int(snap_after.get("geometry_audit", {}).get("box_mesh_count", -1)) == 0, "BoxMesh count must stay 0 after 100 slot switches")

	# 3P toggle completely hides 1P viewmodel & focal lights, 1P restores cleanly
	_player.set_viewmodel_slot(7)
	_player.set_first_person(false, true)
	var snap_3p: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(not bool(snap_3p.get("visible", true)), "1P viewmodel must be hidden in 3P")
	_check(not bool(snap_3p.get("focal_vfx", {}).get("enabled", true)), "1P focal light must be disabled in 3P")
	_player.set_first_person(true, true)
	var snap_1p: Dictionary = _player.get_fp_viewmodel_snapshot()
	_check(bool(snap_1p.get("visible", false)), "1P viewmodel must reappear in 1P")
	_check(bool(snap_1p.get("focal_vfx", {}).get("enabled", false)), "1P lantern light must reappear in 1P")

	# Reduced-motion bob toggle
	_player.set_viewmodel_bob_enabled(false)
	_player._tick_camera_juice(0.016)
	_player.set_viewmodel_bob_enabled(true)


func _cleanup_and_finish() -> void:
	if _host != null and is_instance_valid(_host):
		if _host.get_parent() != null:
			_host.get_parent().remove_child(_host)
		_host.free()
	_host = null
	_player = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after cleanup" % leaked)

	if _failures.is_empty():
		print("PASS headless_v03_1p_real_viewmodel checks=%d leaks=%d" % [_checks_passed, leaked])
		quit(0)
	else:
		printerr("FAIL headless_v03_1p_real_viewmodel failures=%d passed=%d" % [_failures.size(), _checks_passed])
		quit(1)
