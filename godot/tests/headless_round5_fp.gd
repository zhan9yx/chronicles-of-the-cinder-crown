extends SceneTree
## Strict GLB equip and hand contacts at rest and during action for the full catalog.

const Armory := preload("res://scripts/seed_armory.gd")
const SWORD := "c9_wpn_dawn_giltridge_longsword"
const SHIELD := "c9_wpn_holycrest_gilt_towershield"
const BOW := "c2_wep_emeraldbough_heartwood_longbow"
const CROSSBOW := "c9_wpn_brasswheel_repeating_crossbow"
const DUAL := "c9_wpn_woodshadow_twin_huntknife"
const CONTACT_EPSILON_M := 0.0001

var _player: PlayerController
var _failures := 0
var _max_contact_error := 0.0
var _weapon_events: Array[String] = []
var _action_events: Array[String] = []


func _initialize() -> void:
	call_deferred("_run")


func _run() -> void:
	var viewport := SubViewport.new()
	viewport.size = Vector2i(1920, 1080)
	root.add_child(viewport)
	_player = PlayerController.new()
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	_player.add_child(arm)
	var camera := Camera3D.new()
	camera.name = "Camera3D"
	camera.current = true
	arm.add_child(camera)
	viewport.add_child(_player)
	_player.set_physics_process(false)
	_player.set_viewmodel_bob_enabled(false)
	_player.catalog_weapon_changed.connect(func(id: String) -> void: _weapon_events.append(id))
	_player.catalog_action_played.connect(func(action: String, _amount: float) -> void: _action_events.append(action))

	var ids := Armory.ids()
	_check(not ids.is_empty(), "Catalog is empty")
	var kinds := {}
	for id: String in ids:
		var profile := Armory.profile(id)
		kinds[profile["kind"]] = true
		_test_weapon(id, profile)
		await process_frame
	for kind: String in ["shield", "dual_blades", "greatsword", "hammer", "bow", "crossbow", "axe", "spear"]:
		_check(kinds.has(kind), "Catalog must cover " + kind)
	_test_ranged()
	_test_pair_and_swap()
	_player.equip_catalog_weapon(SWORD)
	viewport.free()
	print("Round5 first-person GLBs tested=%d kinds=%d max_grip_error_m=%.7f failures=%d" % [ids.size(), kinds.size(), _max_contact_error, _failures])
	quit(0 if _failures == 0 else 1)


func _test_weapon(id: String, profile: Dictionary) -> void:
	if not _player.equip_catalog_weapon(id):
		_check(false, id + " failed strict GLB equip")
		return
	_player._tick_camera_juice(0.25)
	var rest := _player.get_catalog_weapon_visual_state()
	var side := "L" if profile["primary_side"] == "left" else "R"
	_check(_player.catalog_weapon_id() == id and rest["asset_id"] == id, id + " selected a different ID")
	_check(rest["glb_path"] == profile["glb_path"] and int(rest["mesh_count"]) > 0, id + " did not mount its GLB")
	_check(rest["primary_side"] == side, id + " mounted on the wrong side")
	var combat_set: String = profile["combat_set"] if not str(profile["combat_set"]).is_empty() else "unarmed"
	_check(_player.get_held_equipment_state().get("combat_set_id") == combat_set, id + " chose a different combat set")
	_check(float(rest["near_plane_clearance_m"]) >= 0.0, id + " clips the near plane at rest")
	var grip_snapshot: Dictionary = _player.get_fp_viewmodel_snapshot()["grip_contact"]
	var grip_uv: Array = grip_snapshot.get("item_viewport_uv", [])
	_check(grip_uv.size() == 2 and Rect2(0.0, 0.0, 1.0, 1.0).has_point(Vector2(grip_uv[0], grip_uv[1])), id + " carried the grip outside the camera")
	_measure_contact(rest, "primary", id)
	if profile["kind"] in ["bow", "crossbow"]:
		var crossbow: bool = profile["kind"] == "crossbow"
		var projectile_name := "NockedBolt" if crossbow else "NockedArrow"
		var projectile := _player.get_viewmodel_root().find_child(projectile_name, true, false) as MeshInstance3D
		var arr: Array = profile["axis_m"] if crossbow else profile["face_m"]
		var axis := Vector3(float(arr[0]), float(arr[1]), float(arr[2])).normalized()
		_check(projectile != null and (projectile.basis * Vector3.FORWARD).normalized().dot(axis) > 0.999, id + " nocked its projectile across the rail")
		if crossbow and profile.has("baked_bolt_start_m"):
			_check(int(rest["removed_bolt_triangles"]) > 0, id + " left the baked bolt in its rail")
		elif bool(profile.get("string_baked", false)):
			_check(int(rest["removed_string_triangles"]) > 0, id + " left the baked bowstring in the draw plane")
	if profile["kind"] == "dual_blades":
		var splits: Array = rest["paired_triangles_removed"]
		_check(rest["paired_mesh"] and splits.size() == 2 and int(splits[0]) > 0 and int(splits[1]) > 0, id + " duplicated an unsplit pair")
	if str(profile["hand"]) == "two" and str(profile["kind"]) != "bow":
		_measure_contact(rest, "secondary", id)

	var action: String = {
		"shield": "guard", "bow": "draw", "crossbow": "aim", "spear": "thrust", "staff": "cast",
	}.get(profile["kind"], "light")
	_player.play_catalog_action(action, 1.0)
	_player._tick_camera_juice(0.105)
	var active := _player.get_catalog_weapon_visual_state()
	_check(not (rest["primary_item_contact"] as Vector3).is_equal_approx(active["primary_item_contact"]), id + " stayed at rest during " + action)
	_check(float(active["near_plane_clearance_m"]) >= 0.0, id + " clips the near plane during " + action)
	_measure_contact(active, "primary", id + " " + action)
	if profile["hand"] == "two":
		_measure_contact(active, "secondary", id + " " + action)


func _test_ranged() -> void:
	_check(_player.equip_catalog_weapon(BOW), "Longbow could not equip")
	_player._tick_camera_juice(0.2)
	var idle := _player.get_catalog_weapon_visual_state()
	_check(idle["string_segment_count"] == 2 and idle["removed_string_triangles"] > 0, "Longbow retained its baked string")
	_check(not idle["projectile_visible"], "Idle bow has a nocked arrow")
	_player.play_catalog_action("draw", 0.25)
	var quarter := _player.get_catalog_weapon_visual_state()
	_player.play_catalog_action("draw", 1.0)
	var full := _player.get_catalog_weapon_visual_state()
	_check(quarter["projectile_visible"] and full["projectile_visible"], "Bow draw did not show the nocked arrow")
	_check((full["nock_local"] as Vector3).distance_to(idle["nock_local"]) > (quarter["nock_local"] as Vector3).distance_to(idle["nock_local"]) + 0.12, "Bow nock did not follow draw progress")
	_measure_contact(full, "secondary", "Full bow draw")
	_player.play_catalog_action("release")
	_player._tick_camera_juice(0.055)
	var release := _player.get_catalog_weapon_visual_state()
	_check(not release["projectile_visible"] and (release["nock_local"] as Vector3).is_equal_approx(idle["nock_local"]), "Bow release left an arrow or a stretched string")

	_check(_player.equip_catalog_weapon(CROSSBOW), "Crossbow could not equip")
	_player._tick_camera_juice(0.2)
	_check(not _player.get_catalog_weapon_visual_state()["projectile_visible"], "Fresh crossbow begins loaded")
	_player.play_catalog_action("reload", 1.0)
	var hip := _player.get_catalog_weapon_visual_state()
	_player.play_catalog_action("aim", 1.0)
	var aimed := _player.get_catalog_weapon_visual_state()
	_check(hip["projectile_visible"] and aimed["projectile_visible"], "Chambered crossbow lost its bolt")
	_check(absf((aimed["primary_item_contact"] as Vector3).x) < absf((hip["primary_item_contact"] as Vector3).x), "Crossbow aim did not center the weapon")
	_player.play_catalog_action("fire")
	_check(not _player.get_catalog_weapon_visual_state()["projectile_visible"], "Crossbow fire did not empty the chamber")
	_player.play_catalog_action("reload", 0.35)
	var early := _player.get_catalog_weapon_visual_state()
	_measure_contact(early, "secondary", "Crossbow reload hand")
	_check(not early["projectile_visible"] and early["reload_fraction"] > 0.0, "Crossbow reload showed a premature bolt")
	_check(not (early["secondary_item_contact"] as Vector3).is_equal_approx(aimed["secondary_item_contact"]), "Crossbow reload left the support hand in the aim pose")
	_player.play_catalog_action("reload", 1.0)
	var late := _player.get_catalog_weapon_visual_state()
	_check(late["projectile_visible"] and late["loaded"], "Crossbow failed to chamber a bolt")
	_player.play_catalog_action("cancel")
	_check(_player.get_catalog_weapon_visual_state()["projectile_visible"], "Lowering aim unloaded the chamber")
	_player.play_catalog_action("unload")
	_check(not _player.get_catalog_weapon_visual_state()["projectile_visible"], "Synchronizing an empty chamber left a bolt visible")


func _test_pair_and_swap() -> void:
	var pair := _player.set_held_equipment_instance(SWORD, "r5-sword", "sword", SHIELD, "r5-shield", "shield")
	var held: Dictionary = pair["held_equipment"]
	var current := _player.get_catalog_weapon_visual_state()
	_check(held["mainhand_instance_id"] == "r5-sword" and held["offhand_instance_id"] == "r5-shield", "Sword and shield lost an instance")
	_check(held["combat_set_id"] == "sword_shield" and current["offhand_shield_id"] == SHIELD, "Sword/shield pair did not equip")
	_check(current["offhand_shield_glb_path"] == Armory.profile(SHIELD)["glb_path"], "Sword and shield used a substitute shield")
	_player.play_catalog_action("guard", 1.0)
	var guard := _player.get_catalog_weapon_visual_state()
	_measure_contact(guard, "secondary", "Guard with separate shield")
	_player.play_catalog_action("bash")
	_player._tick_camera_juice(0.16)
	var bash := _player.get_catalog_weapon_visual_state()
	_measure_contact(bash, "secondary", "Bash with separate shield")
	_check((bash["secondary_item_contact"] as Vector3).z < (guard["secondary_item_contact"] as Vector3).z, "Bash did not push the shield forward")
	_check(not _player.equip_catalog_weapon("round5-no-such-weapon") and _player.catalog_weapon_id() == SWORD, "Unknown equip replaced the loadout")
	_player.set_offhand_equipment_instance("")
	_check(_player.catalog_weapon_id() == SWORD and _player.get_catalog_weapon_visual_state()["offhand_shield_id"] == "", "Unequipping the shield lost or duplicated the sword")
	_check(_player.equip_catalog_weapon(DUAL), "Separable pair could not equip")
	_player._tick_camera_juice(0.25)
	_player.play_catalog_action("light", 1.0)
	var lead := _player.get_catalog_weapon_visual_state()
	_player._tick_camera_juice(0.35)
	_player.play_catalog_action("light", 1.0)
	var follow := _player.get_catalog_weapon_visual_state()
	_check(not (lead["secondary_item_contact"] as Vector3).is_equal_approx(follow["secondary_item_contact"]), "Dual attacks never switched the leading hand")
	_player.set_viewmodel_item("water_staff")
	_check(_player.catalog_weapon_id().is_empty() and _player.get_catalog_weapon_visual_state().is_empty(), "Legacy hotbar left a catalog weapon active")
	_check(_player.get_viewmodel_root().find_child("CatalogWeapon", true, false) == null, "Legacy hotbar left catalog geometry")
	_check(_player.get_fp_hand_pose() == "staff_channel" and _player.get_fp_viewmodel_snapshot()["grip_contact"].get("alignment_error_m", 1.0) < CONTACT_EPSILON_M, "Legacy staff grip changed after a catalog swap")
	_check(_weapon_events.has(DUAL) and _weapon_events.back() == "" and _action_events.has("guard"), "Catalog lifecycle signals did not reach listeners")


func _measure_contact(state: Dictionary, side: String, label: String) -> void:
	var item: Vector3 = state[side + "_item_contact"]
	var hand: Vector3 = state[side + "_hand_contact"]
	var error := item.distance_to(hand) if item.is_finite() and hand.is_finite() else INF
	_max_contact_error = maxf(_max_contact_error, error)
	_check(error < CONTACT_EPSILON_M, "%s %s grip drift %.6f m" % [label, side, error])


func _check(condition: bool, message: String) -> void:
	if not condition:
		_failures += 1
		printerr("[FAIL] " + message)
