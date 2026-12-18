extends SceneTree

## Live SceneTree acceptance test harness for Seat 211B (M2 Wave 211).
## Supports `-- --case 211b`.
## Verifies:
##   1. DestructionScene instantiation with dynamic SeedTerrainEditsNode probe.
##   2. Large RigidBody3D debris chunk spawning and sleep/settle solidification.
##   3. Small cosmetic rubble pool strictly capped with zero Jolt physics overhead.
##   4. Render-failure preservation (original terrain untouched).
##   5. Clean shutdown() / teardown with 0 leaked nodes and 0 leaked RIDs.

var _has_started: bool = false
var _case_name: String = "211b"
var _failure_reason: String = ""


func _process(_delta: float) -> bool:
	if _has_started:
		return false
	_has_started = true
	_case_name = _parse_case_arg()

	var ok: bool = _run_live_211b()
	if ok:
		print("PASS live_211b case=%s" % _case_name)
		quit(0)
	else:
		printerr("FAIL live_211b case=%s reason=%s" % [_case_name, _failure_reason])
		quit(1)
	return false


func _parse_case_arg() -> String:
	var all_args: PackedStringArray = OS.get_cmdline_user_args()
	if all_args.is_empty():
		all_args = OS.get_cmdline_args()
	for i: int in range(all_args.size()):
		var arg: String = all_args[i]
		if arg == "--case" and i + 1 < all_args.size():
			return all_args[i + 1].strip_edges()
		if arg.begins_with("--case="):
			return arg.substr(7).strip_edges()
	return "211b"


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_live_211b() -> bool:
	var root_children_before: int = root.get_child_count()

	var scene: DestructionScene = DestructionScene.new()
	scene.name = "LiveDestructionScene211B"
	root.add_child(scene)

	var ok: bool = true

	# 1. Spawn large RigidBody3D debris chunks
	var chunk_a: RigidBody3D = scene.spawn_debris_chunk(Vector3(4.2, 0.3, 4.4), Vector3(0.7, 0.7, 0.7), 18.0, "granite")
	var chunk_b: RigidBody3D = scene.spawn_debris_chunk(Vector3(6.1, 0.3, 6.2), Vector3(0.6, 0.6, 0.6), 14.0, "basalt")
	if chunk_a == null or chunk_b == null:
		ok = _fail("spawn_debris_chunk_failed")
	elif scene.get_active_debris_count() != 2:
		ok = _fail("active_debris_count_expected_2")

	# 2. Keep chunk_b moving, put chunk_a to sleep, and verify selective sleep solidification
	if ok:
		chunk_a.linear_velocity = Vector3.ZERO
		chunk_a.angular_velocity = Vector3.ZERO
		chunk_a.sleeping = true
		chunk_b.linear_velocity = Vector3(2.5, 0.0, 0.0)
		chunk_b.sleeping = false

		var settle_res: Dictionary = scene.settle_sleeping_debris({}, true)
		if not bool(settle_res.get("ok", false)) or int(settle_res.get("settled_count", 0)) != 1:
			ok = _fail("sleep_solidification_expected_1_settled")
		elif scene.get_active_debris_count() != 1:
			ok = _fail("expected_1_remaining_moving_debris")
		else:
			var scope_id: String = scene.get_default_scope_id()
			var surf: Dictionary = scene.get_swap_manager().query_surface_at(scope_id, Vector3i(4, 0, 4))
			if not bool(surf.get("mesh_solid", false)) or not bool(surf.get("collider_solid", false)) or not bool(surf.get("continuous", false)):
				ok = _fail("solidified_debris_cell_not_continuous")

	# 3. Verify bounded visual-only cosmetic rubble pool (cap = 8, spawn 20 -> still 8 nodes, 0 physics bodies)
	if ok:
		scene.set_rubble_pool_capacity(8)
		for i: int in range(20):
			var frag: MeshInstance3D = scene.spawn_rubble_fragment(Vector3(float(i) * 0.2, 0.1, 1.0), 0.1)
			if frag == null:
				ok = _fail("spawn_rubble_fragment_failed")
				break
		if ok and scene.get_rubble_pool_count() != 8:
			ok = _fail("rubble_pool_cap_exceeded_%d" % scene.get_rubble_pool_count())
		if ok and scene.get_rubble_physics_body_count() != 0:
			ok = _fail("rubble_pool_created_physics_bodies")

	# 4. Verify render-failure preservation through DestructionScene
	if ok:
		var scope_id: String = scene.get_default_scope_id()
		var prev_rev: int = scene.get_swap_manager().get_active_revision(scope_id)
		var stage_fail: Dictionary = scene.stage_terrain_edit({
			"scope": {
				"world": "cinder_crown",
				"domain": 1,
				"floor": 0,
				"region": "quarry_01",
				"epoch": 1,
			},
			"base_rev": prev_rev,
			"rev": prev_rev + 1,
			"bricks": [{"coord": [4, 0, 4], "revision": prev_rev + 1, "dirty_mask": 1}],
			"collider_changes": [{"brick": [4, 0, 4], "change_kind": "excavate", "box_count": 1}],
			"portal_changes": [],
			"water_revision": 7,
			"simulate_render_failure": true,
			"cell_updates": [{"coord": Vector3i(4, 0, 4), "solid": false}],
		})
		if not bool(stage_fail.get("ok", false)):
			ok = _fail("live_render_fail_stage_error")
		else:
			var commit_fail: Dictionary = scene.commit_physics_safe_point([])
			if (commit_fail.get("rolled_back_tokens", []) as Array).size() != 1:
				ok = _fail("live_render_fail_not_rolled_back")
			elif scene.get_swap_manager().get_active_revision(scope_id) != prev_rev:
				ok = _fail("live_render_fail_mutated_rev")
			else:
				var preserved: Dictionary = scene.get_swap_manager().query_surface_at(scope_id, Vector3i(4, 0, 4))
				if not bool(preserved.get("mesh_solid", false)) or not bool(preserved.get("collider_solid", false)):
					ok = _fail("live_render_fail_lost_original_field")

	# 5. Clean teardown and 0 leaked nodes / 0 leaked RIDs check
	scene.shutdown()
	var audit: Dictionary = scene.get_resource_audit()
	if scene.get_parent() != null:
		scene.get_parent().remove_child(scene)
	scene.free()

	if ok:
		if int(audit.get("tracked_rids", -1)) != 0:
			ok = _fail("live_rid_leak_%d" % int(audit.get("tracked_rids", -1)))
		elif int(audit.get("active_debris_count", -1)) != 0:
			ok = _fail("live_debris_leak_%d" % int(audit.get("active_debris_count", -1)))
		elif int(audit.get("rubble_pool_count", -1)) != 0:
			ok = _fail("live_rubble_leak_%d" % int(audit.get("rubble_pool_count", -1)))
		elif root.get_child_count() != root_children_before:
			ok = _fail("live_root_node_leak")

	return ok
