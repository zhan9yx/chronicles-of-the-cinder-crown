extends SceneTree
## Exercises the live 1P meshes at a 1920x1080 camera aspect, including catalog
## and M1 exports of the same longsword. Run with godot --headless.

const SWORD := "c9_wpn_dawn_giltridge_longsword"
const MORNINGSTAR := "c2_wep_morningstar_fluted_longsword"
const HAND_VOXEL_M := 0.004
const BIND_EPSILON_M := 0.0001

var _failures: int = 0


class VariantPlayer extends PlayerController:
	var hand_socket: Marker3D

	func _resolve_existing_catalog_glbs(asset_id: String) -> Array[Dictionary]:
		var variants := super(asset_id)
		if asset_id == "c9_wpn_dawn_giltridge_longsword":
			return variants.filter(func(variant: Dictionary) -> bool: return variant["source"] != "catalog")
		return variants

	func _instantiate_real_fp_glb(variant: Dictionary, node_name: String) -> Dictionary:
		var instance := super(variant, node_name)
		if not bool(instance.get("ok", false)):
			return instance
		var asset_id: String = instance["asset_id"]
		var model: Node3D = instance["node"]
		if asset_id == "fp_hands_v2_pose_item_hold":
			var palm := model.find_child("hand_R", true, false) as Node3D
			hand_socket = Marker3D.new()
			hand_socket.name = "item_cradle_R"
			hand_socket.position = Vector3(-0.018, -0.006, -0.035)
			hand_socket.rotate_z(0.3)
			palm.add_child(hand_socket)
		elif asset_id == "c11_col_parchment_map_scrollcase":
			# A sidecar socket with a local rotation distinct from the slot profile.
			model.transform = Transform3D(Basis(Vector3.UP, 0.35), Vector3(0.013, 0.02, -0.035))
			instance["meta"]["sockets"] = [{
				"socketId": "grip.R", "parentBoneId": "root",
				"position": [0.052, 0.053, 0.015], "rotation": [0.0, 0.0, 0.38268343, 0.92387953],
			}]
		return instance


func _initialize() -> void:
	call_deferred("_run")


func _check(condition: bool, message: String) -> void:
	if not condition:
		_failures += 1
		printerr("[FAIL] " + message)


func _run() -> void:
	var viewport := SubViewport.new()
	viewport.size = Vector2i(1920, 1080)
	root.add_child(viewport)
	var player := PlayerController.new()
	_mount_player(viewport, player)

	var dawn_band := AABB(Vector3(-0.035, 0.1125, -0.035), Vector3(0.07, 0.2375, 0.07))
	_test_weapon(player, "sword", SWORD, "catalog", "variant_override", Vector3(0, 0.23125, 0), dawn_band, "swing")
	var alternate_band := AABB(Vector3(-0.024, 0.096, -0.024), Vector3(0.048, 0.176, 0.048))
	_test_weapon(player, MORNINGSTAR, MORNINGSTAR, "catalog", "asset_override", Vector3(0, 0.184, 0), alternate_band, "swing")
	var staff_band := AABB(Vector3(-0.042, 0.60, -0.042), Vector3(0.084, 0.16, 0.084))
	_test_weapon(player, "water_staff", "c9_wpn_tidalshell_nautilus_staff", "catalog", "weapon_calibration", Vector3(0, 0.68, 0), staff_band, "cast")
	var pickaxe_band := AABB(Vector3(-0.028, 0.20, -0.028), Vector3(0.056, 0.17, 0.056))
	_test_weapon(player, "pickaxe", "c2_wep_tool_mithril_tip_mining_pickaxe", "catalog", "weapon_calibration", Vector3(0, 0.28, 0), pickaxe_band, "mine")
	var bail_band := AABB(Vector3(0.055, 0.188, -0.032), Vector3(0.070, 0.053, 0.064))
	_test_weapon(player, "bucket", "pi_item_wooden_bucket", "catalog", "weapon_calibration", Vector3(0.104, 0.214, 0), bail_band, "scoop")
	var grip_band := AABB(Vector3(0.026, 0.68, -0.032), Vector3(0.082, 0.16, 0.072))
	_test_weapon(player, "bow", "c2_wep_emeraldbough_heartwood_longbow", "catalog", "weapon_calibration", Vector3(0.068, 0.76, 0), grip_band, "draw")

	var fallback_player := VariantPlayer.new()
	_mount_player(viewport, fallback_player)
	var legacy_band := AABB(Vector3(-0.032, 0.09, -0.031), Vector3(0.064, 0.185, 0.062))
	_test_weapon(fallback_player, "sword", SWORD, "m1_samples", "variant_override", Vector3(0, 0.1792, 0), legacy_band, "swing")
	_test_authored_sockets(fallback_player)

	viewport.free()
	if _failures == 0:
		print("PASS headless_round4_grip")
	quit(0 if _failures == 0 else 1)


func _mount_player(viewport: SubViewport, player: PlayerController) -> void:
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	player.add_child(arm)
	var camera := Camera3D.new()
	camera.name = "Camera3D"
	camera.current = true
	arm.add_child(camera)
	viewport.add_child(player)
	player.set_physics_process(false)
	player.set_viewmodel_bob_enabled(false)


func _test_weapon(player: PlayerController, request_id: String, asset_id: String, source: String, point_source: String, expected_point: Vector3, band: AABB, action: String) -> void:
	player.set_viewmodel_item(request_id)
	player._tick_camera_juice(0.25)
	var shot := player.get_fp_viewmodel_snapshot()
	var label := "%s/%s" % [source, asset_id]
	_check(shot["glb_path"] == "res://assets/%s/%s.glb" % [source, asset_id], label + " resolved the intended real GLB")
	_check(shot["grip_contact"].get("hand_source") == "weapon_calibration", label + " used the active hands GLB calibration")
	_check(shot["grip_contact"].get("item_source") == point_source, label + " resolved grip coordinates for the loaded asset")
	var model := _active_model(player, shot)
	var mount := model.get_parent() as Node3D
	var anchor := mount.get_parent() as Node3D
	var side := str(shot["grip_contact"]["side"])
	_check(side == ("L" if request_id == "bow" else "R"), label + " binds to the authored hand side")
	var bind_pose := model.global_transform
	var best_gaps := _check_mesh_contact(player, model, anchor, side, expected_point, band, label)
	if shot["active_item_id"] == "sword":
		_check_sword_framing(player, model, side, expected_point)

	player.trigger_viewmodel_action(action)
	var seen_phases: Dictionary = {}
	for _frame: int in range(48):
		var state := player.get_viewmodel_state()
		if not bool(state["action_active"]):
			break
		var phase := str(state["action_phase"])
		if shot["active_item_id"] == "sword":
			_check_sword_framing(player, model, side, expected_point)
		if not seen_phases.has(phase):
			seen_phases[phase] = true
			var gaps := _check_mesh_contact(player, model, anchor, side, expected_point, band, label + "/" + phase)
			best_gaps.x = maxf(best_gaps.x, gaps.x)
			best_gaps.y = maxf(best_gaps.y, gaps.y)
			if phase == "strike":
				_check(not model.global_transform.is_equal_approx(bind_pose), label + " moved its actual mesh during strike")
		player._tick_camera_juice(1.0 / 60.0)
	for phase: String in ["frame0", "windup", "strike", "follow_through", "recovery"]:
		_check(seen_phases.has(phase), label + " observed " + phase)
	_check(model.global_transform.is_equal_approx(bind_pose), label + " returned to the actual rest transform")
	print("[grip] %s point=%s rest_uv=%s worst_palm_gap_mm=%.2f worst_finger_gap_mm=%.2f" % [label, expected_point,
		shot["grip_contact"].get("item_viewport_uv", []), best_gaps.x * 1000.0, best_gaps.y * 1000.0])


func _active_model(player: PlayerController, shot: Dictionary) -> Node3D:
	var mount: Node3D = player._fp_viewmodel_nodes[shot["active_item_id"]]
	return mount.get_child(0) as Node3D


func _check_sword_framing(player: PlayerController, model: Node3D, side: String, contact: Vector3) -> void:
	# The HUD covers the bottom hotbar lane at this resolution.
	var above_hotbar := Rect2(Vector2.ZERO, Vector2(1920, 1010))
	var finger_mesh := _hand_mesh(player, "fingers", side)
	var finger_center := finger_mesh.global_transform * finger_mesh.mesh.get_aabb().get_center()
	_check(above_hotbar.has_point(player.camera.unproject_position(model.global_transform * contact)), "leather grip projects above the HUD")
	_check(above_hotbar.has_point(player.camera.unproject_position(finger_center)), "real finger mesh projects above the HUD")


func _check_mesh_contact(player: PlayerController, model: Node3D, anchor: Node3D, side: String, point: Vector3, band: AABB, label: String) -> Vector2:
	_check(anchor.global_position.distance_to(model.global_transform * point) < BIND_EPSILON_M, label + " holds the physical handle point")
	var triangles := _handle_triangles(model, band)
	_check(not triangles.is_empty(), label + " has real handle triangles in the expected region")
	var gaps := Vector2(
		_mesh_to_handle_gap(_hand_mesh(player, "hand", side), model.global_transform, triangles, band),
		_mesh_to_handle_gap(_hand_mesh(player, "fingers", side), model.global_transform, triangles, band)
	)
	# One voxel diagonal allows face sampling of the 4 mm hand mesh.
	var tolerance := HAND_VOXEL_M * sqrt(3.0)
	_check(gaps.x <= tolerance, "%s palm surface gap %.4fm exceeds one hand voxel" % [label, gaps.x])
	_check(gaps.y <= tolerance, "%s finger surface gap %.4fm exceeds one hand voxel" % [label, gaps.y])
	return gaps


func _hand_mesh(player: PlayerController, joint: String, side: String) -> MeshInstance3D:
	var node: Node3D = player._fp_hands_bones[joint + "." + side]
	for child: Node in node.get_children():
		if child is MeshInstance3D and child.is_visible_in_tree():
			return child as MeshInstance3D
	return null


func _handle_triangles(model: Node3D, band: AABB) -> Array[PackedVector3Array]:
	var triangles: Array[PackedVector3Array] = []
	var model_inv := model.global_transform.affine_inverse()
	for child: Node in model.find_children("*", "MeshInstance3D", true, false):
		var mesh := child as MeshInstance3D
		if mesh.mesh == null or not mesh.is_visible_in_tree():
			continue
		var to_item := model_inv * mesh.global_transform
		var faces: PackedVector3Array = mesh.mesh.get_faces()
		for i: int in range(0, faces.size(), 3):
			var a := to_item * faces[i]
			var b := to_item * faces[i + 1]
			var c := to_item * faces[i + 2]
			if AABB(a, Vector3.ZERO).expand(b).expand(c).intersects(band) and (b - a).cross(c - a).length_squared() > 0.0:
				triangles.append(PackedVector3Array([
					mesh.global_transform * faces[i], mesh.global_transform * faces[i + 1], mesh.global_transform * faces[i + 2],
				]))
	return triangles


func _mesh_to_handle_gap(hand: MeshInstance3D, item_transform: Transform3D, triangles: Array[PackedVector3Array], band: AABB) -> float:
	if hand == null:
		return INF
	var hand_to_item := item_transform.affine_inverse() * hand.global_transform
	var face_region := band.grow(0.025)
	var gap := INF
	for vertex: Vector3 in hand.mesh.get_faces():
		if not face_region.has_point(hand_to_item * vertex):
			continue
		var point := hand.global_transform * vertex
		for triangle: PackedVector3Array in triangles:
			gap = minf(gap, _triangle_distance(point, triangle))
			if gap < 0.00001:
				return gap
	return gap


func _triangle_distance(p: Vector3, t: PackedVector3Array) -> float:
	var a := t[0]
	var b := t[1]
	var c := t[2]
	var normal := (b - a).cross(c - a).normalized()
	if ((b - a).cross(p - a).dot(normal) >= 0.0 and (c - b).cross(p - b).dot(normal) >= 0.0
			and (a - c).cross(p - c).dot(normal) >= 0.0):
		return absf(normal.dot(p - a))
	return minf(p.distance_to(Geometry3D.get_closest_point_to_segment(p, a, b)), minf(
		p.distance_to(Geometry3D.get_closest_point_to_segment(p, b, c)),
		p.distance_to(Geometry3D.get_closest_point_to_segment(p, c, a))))


func _test_authored_sockets(player: VariantPlayer) -> void:
	player.set_viewmodel_item("map")
	player._tick_camera_juice(0.25)
	var shot := player.get_fp_viewmodel_snapshot()
	_check(shot["grip_contact"].get("hand_source") == "glb_socket", "live named hand marker takes precedence over nominal anchor")
	_check(shot["grip_contact"].get("item_source") == "sidecar_socket", "live item uses its named sidecar socket")
	var model := _active_model(player, shot)
	var point := Vector3(0.052, 0.053, 0.015)
	var start := model.global_transform * point
	var marker := player.hand_socket
	_check(start.distance_to(marker.global_position) < BIND_EPSILON_M, "item contacts baked marker at rest")
	var item_grip_rotation := Basis(Quaternion(Vector3.BACK, PI * 0.25))
	var world_grip_basis := (model.global_basis * item_grip_rotation).orthonormalized()
	_check(world_grip_basis.is_equal_approx(marker.global_basis), "both authored socket orientations agree")
	marker.position.y += 0.012
	player._tick_camera_juice(1.0 / 60.0)
	var moved := model.global_transform * point
	_check(moved.distance_to(marker.global_position) < BIND_EPSILON_M and moved.distance_to(start) > 0.01, "item follows the actual hand marker")
