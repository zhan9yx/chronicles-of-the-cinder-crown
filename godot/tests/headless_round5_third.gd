extends SceneTree
## godot --headless --path godot --script res://tests/headless_round5_third.gd -- --all

const Armory := preload("res://scripts/seed_armory.gd")
const Wardrobe := preload("res://scripts/seed_wardrobe_1p_sync.gd")
const Grip := preload("res://scripts/seed_fp_grip.gd")

var _errors := PackedStringArray()
var _max_slip := 0.0
var _rig := AvatarRig.new()
var _wardrobe := Wardrobe.new()


func _initialize() -> void:
	call_deferred("_run")


func _check(ok: bool, message: String) -> void:
	if not ok:
		_errors.append(message)
		push_error(message)


func _run() -> void:
	var host := Node3D.new()
	root.add_child(host)
	host.add_child(_rig)
	_rig.name = "HeroAvatarRigV2"
	_rig.initialize_rig_v2()
	_rig.transform = Transform3D(Basis(Vector3.UP, 0.79), Vector3(4.0, 0.2, -8.0))
	host.add_child(_wardrobe)
	_wardrobe.attach_to_world(null, null, null, null, host)
	var all := OS.get_cmdline_user_args().has("--all")
	var kinds := {}
	var tested := 0
	for id: String in Armory.ids():
		var profile := Armory.profile(id)
		if not all and kinds.has(profile.kind):
			continue
		kinds[profile.kind] = true
		tested += 1
		_exercise(id, profile)
	for required in ["sword", "dual_blades", "shield", "bow", "crossbow", "spear"]:
		_check(kinds.has(required), "No test coverage for " + required)
	var previous := _wardrobe.get_3p_weapon_mount_state()
	_check(not _wardrobe.equip_catalog_weapon("missing_weapon_round5"), "Unknown asset accepted")
	_check(previous == _wardrobe.get_3p_weapon_mount_state(), "Rejected swap changed the active mounts")
	var snapshot: Dictionary = JSON.parse_string(JSON.stringify(_wardrobe.export_state()))
	_wardrobe.equip_weapon_instance("empty")
	_check(_wardrobe.get_3p_weapon_mount_state().is_empty(), "Empty hand left stale sockets")
	_check(_wardrobe.import_state(snapshot), "Wardrobe restore rejected")
	var restored := _wardrobe.get_3p_weapon_mount_state()
	for socket in previous:
		_check(restored.get(socket, {}).get("asset_id") == previous[socket].asset_id, "Restore changed " + socket)
	_wardrobe.equip_weapon_instance("sword", "main", "1h_sword", "shield_kite", "off", "shield")
	var shield_pair := _wardrobe.get_3p_weapon_mount_state()
	_check(shield_pair.get("grip.L", {}).get("instance_id") == "off" and shield_pair.get("grip.R", {}).get("instance_id") == "main", "Sword and shield pair lost an instance")
	_wardrobe.detach_from_world()
	_exercise_player_signals(host)
	_check(host.find_children("WeaponSocket_*", "", true, false).is_empty(), "Orphan weapon on detach")
	host.free()
	print("Round5 third-person GLBs tested=%d kinds=%d max_grip_error_m=%.7f failures=%d" % [tested, kinds.size(), _max_slip, _errors.size()])
	quit(0 if _errors.is_empty() else 1)


func _exercise_player_signals(host: Node3D) -> void:
	var player := PlayerController.new()
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	player.add_child(arm)
	var camera := Camera3D.new()
	camera.name = "Camera3D"
	arm.add_child(camera)
	var ray := InteractionRay.new()
	ray.name = "InteractionRay"
	camera.add_child(ray)
	host.add_child(player)
	_wardrobe.attach_to_world(player, null, null, null, host)
	var sword := "c9_wpn_dawn_giltridge_longsword"
	var shield := "c5_wt_shd_greyharbor_compass_brass_buckler"
	player.set_held_equipment_instance(sword, "sword_i", "1h_sword", shield, "buckler_i", "shield")
	var pair := _wardrobe.get_3p_weapon_mount_state()
	_check(pair.get("grip.R", {}).get("asset_id") == sword and pair.get("grip.L", {}).get("asset_id") == shield, "Explicit shield selection did not reach both sockets")
	var pair_save := _wardrobe.export_state()
	player.set_offhand_equipment_instance("", "", "")
	_check(_wardrobe.get_3p_weapon_mount_state().keys() == ["grip.R"], "Shield removal affected main hand")
	_check(_wardrobe.import_state(pair_save), "Pair restore failed")
	pair = _wardrobe.get_3p_weapon_mount_state()
	_check(pair.get("grip.L", {}).get("instance_id") == "buckler_i" and pair.get("grip.R", {}).get("instance_id") == "sword_i", "Explicit shield restore lost instance IDs")
	var lowered := _rig.get_socket_world_transform("grip.L")
	player.play_catalog_action("guard", 1.0)
	_check(lowered.origin.distance_to(_rig.get_socket_world_transform("grip.L").origin) > 0.1, "Shield guard did not raise the offhand")
	player.play_catalog_action("guard", 0.0)
	_check(lowered.is_equal_approx(_rig.get_socket_world_transform("grip.L")), "Shield guard did not lower the offhand")
	for id in ["c9_wpn_holycrest_gilt_towershield", "c9_wpn_woodshadow_twin_huntknife", "c9_wpn_emeraldbough_recurve_longbow"]:
		_check(player.equip_catalog_weapon(id), id + " FP equip")
		var state := _wardrobe.get_3p_weapon_mount_state()
		_check(state.get("grip.L", {}).get("asset_id") == id, id + " did not reach the left hand through FP signals")
		var saved := _wardrobe.export_state()
		player.set_viewmodel_item("empty")
		_check(_wardrobe.get_3p_weapon_mount_state().is_empty(), id + " FP clear")
		_check(_wardrobe.import_state(saved) and player.catalog_weapon_id() == id, id + " FP/3P restore")
	player.play_catalog_action("draw", 0.75)
	var arrow := _rig.find_child("NockedArrow", true, false) as MeshInstance3D
	_check(arrow != null and arrow.visible, "FP draw did not nock the 3P arrow")
	player.play_catalog_action("release")
	_check(arrow != null and not arrow.visible, "FP release did not clear the 3P arrow")
	var arbalest := "c9_wpn_brasswheel_repeating_crossbow"
	player.set_held_equipment_instance(arbalest, "first", "bow_ranged")
	player.play_catalog_action("reload", 1.0)
	var bolt := _rig.find_child("NockedBolt", true, false) as MeshInstance3D
	_check(bolt != null and bolt.visible, "FP reload did not nock a 3P bolt")
	player.set_held_equipment_instance(arbalest, "second", "bow_ranged")
	player.play_catalog_action("unload")
	bolt = _rig.find_child("NockedBolt", true, false) as MeshInstance3D
	_check(bolt != null and not bolt.visible, "Same-asset second instance kept the previous bolt")
	_wardrobe.detach_from_world()


func _exercise(id: String, p: Dictionary) -> void:
	if not _wardrobe.equip_catalog_weapon(id):
		_check(false, id + " failed strict GLB equip")
		return
	var skel := _rig.skeleton
	var side := "L" if p.primary_side == "left" else "R"
	var expected := 2 if p.kind == "dual_blades" else 1
	var mounts := _wardrobe.get_3p_weapon_mount_state()
	_check(mounts.size() == expected and mounts.has("grip." + side), id + " unexpected hand assignment")
	_check(skel.find_children("WeaponSocket_*", "BoneAttachment3D", true, false).size() == expected, id + " stale weapon nodes")
	var action: String = {"shield": "guard", "bow": "draw", "crossbow": "aim", "spear": "thrust", "staff": "cast"}.get(p.kind, "light")
	var hand_index := skel.find_bone("hand." + side)
	var before := skel.get_bone_global_pose(hand_index)
	_wardrobe.play_catalog_action(action, 1.0)
	_wardrobe.step_catalog_action(0.15)
	_check(not before.is_equal_approx(skel.get_bone_global_pose(hand_index)), id + " did not move the hand")
	for t: float in [0.0, 0.1, 0.5]:
		_rig.apply_action_pose("walk", 0.23 + t)
		_wardrobe.step_catalog_action(t)
		for arm_side in ["L", "R"]:
			var elbow := skel.get_bone_pose_rotation(skel.find_bone("forearm." + arm_side))
			_check(elbow.angle_to(Quaternion.IDENTITY) <= 2.35, id + " elbow beyond limit")
		for key: String in mounts:
			var record: Dictionary = mounts[key]
			var socket := skel.get_node("WeaponSocket_" + key.replace(".", "_")) as BoneAttachment3D
			var model := socket.get_child(0) as Node3D
			var asset_contact := Grip.vec3(p.secondary_m if p.kind == "dual_blades" and key == "grip.L" else p.grip_m, Vector3.INF)
			_measure(id, model.to_global(asset_contact), _rig.get_socket_world_transform(key).origin)
			if t == 0.0:
				_check(record.asset_id == id and model.get_meta("glb_path") == p.glb_path and model.get_meta("entry_id") == id, id + " substituted model")
				_check(socket.bone_name == "hand." + key.right(1), id + " wrong bone")
				var visible := false
				for mesh: MeshInstance3D in model.find_children("*", "MeshInstance3D", true, false):
					if mesh.is_visible_in_tree() and mesh.mesh is ArrayMesh and mesh.mesh.get_surface_count() > 0:
						visible = true
				_check(visible, id + " no visible catalog mesh on " + key)
			if p.hand == "two" and p.kind not in ["dual_blades", "bow"]:
				var other := "grip.R" if side == "L" else "grip.L"
				_measure(id + " support", model.to_global(Grip.vec3(p.secondary_m, Vector3.INF)), _rig.get_socket_world_transform(other).origin)
			if p.kind == "bow":
				var arrow := model.get_node("NockedArrow") as MeshInstance3D
				_check(arrow.visible, id + " no nocked arrow")
				_measure(id + " nock", arrow.global_position, _rig.get_socket_world_transform("grip.R").origin)
				for segment_name in ["Bowstring1", "Bowstring2"]:
					var line := model.get_node(segment_name) as MeshInstance3D
					var end := Vector3.UP * (0.5 if segment_name == "Bowstring1" else -0.5)
					_measure(id + " bowstring", line.to_global(end), arrow.global_position)
	if p.kind == "crossbow":
		var bolt := skel.find_child("NockedBolt", true, false) as MeshInstance3D
		_check(not bolt.visible, id + " spawned loaded")
		_check(int(bolt.get_parent().get_meta("removed_bolt_triangles", 0)) > 0, id + " static baked bolt not stripped")
		_wardrobe.play_catalog_action("reload", 1.0)
		_check(bolt.visible, id + " reload did not restore bolt")
		var loaded_pose := _rig.get_socket_world_transform("grip.R")
		_wardrobe.play_catalog_action("unload")
		_check(not bolt.visible, id + " unload left a bolt")
		_check(loaded_pose.is_equal_approx(_rig.get_socket_world_transform("grip.R")), id + " unload displaced the weapon")
		_wardrobe.play_catalog_action("reload", 1.0)
		_wardrobe.play_catalog_action("fire")
		_check(not bolt.visible, id + " bolt remained after firing")
	_check(_rig.verify_pivots_intact(), id + " changed protected pivots")


func _measure(id: String, actual: Vector3, expected: Vector3) -> void:
	var slip := actual.distance_to(expected)
	_max_slip = maxf(_max_slip, slip)
	_check(is_finite(slip) and slip <= 0.001, "%s missed grip by %.6f m" % [id, slip])
