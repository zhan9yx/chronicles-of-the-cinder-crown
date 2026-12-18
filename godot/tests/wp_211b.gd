extends SceneTree

## Headless verification harness for Seat 211B (M2 Wave 211).
## Verifies:
##   1. Same-frame footstep surface continuity (mesh == collider).
##   2. Digging a hole updates collider + mesh + waterRevision + portals atomically.
##   3. Cross-domain cancellation frees staged resources with 0 RID leaks.
##   4. Out-of-order completion rejection (zero stale overwrite).
##   5. Render-failure rollback preserving original field (zero invisible wall / air-step).
##   6. Trapped-body pinch protection (safe depenetration + deferred solidification).
##   7. Dynamic SeedTerrainEditsNode bridge validation (when GDExtension is loaded).

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS wp_211b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL wp_211b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _make_scope(domain: int = 1, region: String = "vault_a", epoch: int = 1) -> Dictionary:
	return {
		"world": "cinder_crown",
		"domain": domain,
		"floor": 0,
		"region": region,
		"epoch": epoch,
	}


func _run_all_cases() -> bool:
	var mgr: CollisionSwapManager = CollisionSwapManager.new()
	var edits_node: Node = null
	if ClassDB.class_exists(&"SeedTerrainEditsNode"):
		var obj: Object = ClassDB.instantiate(&"SeedTerrainEditsNode")
		if obj != null and obj is Node:
			edits_node = obj as Node
			root.add_child(edits_node)
			mgr.attach_edits_node(edits_node)
		elif obj != null and not (obj is RefCounted):
			obj.free()

	var ok: bool = true
	if ok:
		ok = _case_footstep_continuity_and_atomic_dig(mgr)
	if ok:
		ok = _case_cross_domain_cancellation(mgr, edits_node)
	if ok:
		ok = _case_out_of_order_completion_rejection(mgr)
	if ok:
		ok = _case_render_failure_rollback(mgr)
	if ok:
		ok = _case_trapped_body_pinch_protection(mgr)
	if ok and edits_node != null:
		ok = _case_rust_edits_node_contract(edits_node)

	var shutdown_stats: Dictionary = mgr.shutdown()
	mgr.detach_edits_node()
	if edits_node != null and is_instance_valid(edits_node):
		if edits_node.get_parent() != null:
			edits_node.get_parent().remove_child(edits_node)
		edits_node.free()

	if ok and int(shutdown_stats.get("tracked_rids", -1)) != 0:
		ok = _fail("rid_leak_after_shutdown_%d" % int(shutdown_stats.get("tracked_rids", -1)))

	return ok


func _case_footstep_continuity_and_atomic_dig(mgr: CollisionSwapManager) -> bool:
	var scope: Dictionary = _make_scope(1, "vault_a", 1)
	var scope_id: String = CollisionSwapManager.make_scope_id(scope)

	# Rev 1: build initial floor at (1,0,1) and (2,0,2)
	var t1: Dictionary = mgr.stage_patch({
		"scope": scope,
		"base_rev": 0,
		"rev": 1,
		"bricks": [{"coord": [1, 0, 1], "revision": 1, "dirty_mask": 1}],
		"collider_changes": [{"brick": [1, 0, 1], "change_kind": "solidify", "box_count": 2}],
		"portal_changes": [{"portal_id": "p_vault", "open_state": false, "room_a": "r1", "room_b": "r2"}],
		"water_revision": 1,
		"cell_updates": [
			{"coord": Vector3i(1, 0, 1), "solid": true, "material": "basalt"},
			{"coord": Vector3i(2, 0, 2), "solid": true, "material": "basalt"},
		],
	})
	if not bool(t1.get("ok", false)):
		return _fail("stage_rev1_failed")

	var c1: Dictionary = mgr.commit_ready_at_physics_safe_point([])
	if (c1.get("committed_tokens", []) as Array).size() != 1:
		return _fail("commit_rev1_failed")

	# Same-frame footstep surface continuity check
	var surf1: Dictionary = mgr.query_surface_at(scope_id, Vector3i(2, 0, 2))
	if not bool(surf1.get("continuous", false)) or not bool(surf1.get("mesh_solid", false)) or not bool(surf1.get("collider_solid", false)):
		return _fail("footstep_continuity_rev1_broken")

	# Rev 2: dig a hole at (2,0,2) and bump water_revision to 10 + open portal
	var t2: Dictionary = mgr.stage_patch({
		"scope": scope,
		"base_rev": 1,
		"rev": 2,
		"bricks": [{"coord": [2, 0, 2], "revision": 2, "dirty_mask": 1}],
		"collider_changes": [{"brick": [2, 0, 2], "change_kind": "excavate", "box_count": 1}],
		"portal_changes": [{"portal_id": "p_vault", "open_state": true, "room_a": "r1", "room_b": "r2"}],
		"water_revision": 10,
		"cell_updates": [
			{"coord": Vector3i(2, 0, 2), "solid": false},
		],
	})
	if not bool(t2.get("ok", false)):
		return _fail("stage_dig_rev2_failed")

	# Before safe-point commit, field must remain at rev 1
	if mgr.get_active_revision(scope_id) != 1:
		return _fail("premature_swap_before_safe_point")

	var c2: Dictionary = mgr.commit_ready_at_physics_safe_point([])
	if (c2.get("committed_tokens", []) as Array).size() != 1:
		return _fail("commit_dig_rev2_failed")

	var snap: Dictionary = mgr.get_active_snapshot(scope_id)
	if int(snap.get("rev", 0)) != 2 or int(snap.get("water_revision", 0)) != 10:
		return _fail("atomic_dig_rev_or_water_mismatch")
	if int(snap.get("mesh_rev", 0)) != 2 or int(snap.get("collider_rev", 0)) != 2 or int(snap.get("nav_rev", 0)) != 2 or int(snap.get("acoustic_rev", 0)) != 2 or int(snap.get("fluid_sdf_rev", 0)) != 2 or int(snap.get("room_rev", 0)) != 2:
		return _fail("six_subsystems_not_synchronized")

	var surf_hole: Dictionary = mgr.query_surface_at(scope_id, Vector3i(2, 0, 2))
	if bool(surf_hole.get("mesh_solid", true)) or bool(surf_hole.get("collider_solid", true)) or not bool(surf_hole.get("continuous", false)):
		return _fail("dig_hole_not_synchronized")

	var portals: Dictionary = snap.get("portals", {}) as Dictionary
	if not bool((portals.get("p_vault", {}) as Dictionary).get("open_state", false)):
		return _fail("portal_change_not_applied")

	_cases_passed += 1
	return true


func _case_cross_domain_cancellation(mgr: CollisionSwapManager, edits_node: Node) -> bool:
	var scope_b: Dictionary = _make_scope(2, "cavern_b", 1)
	var scope_b_id: String = CollisionSwapManager.make_scope_id(scope_b)
	var rids_before: int = mgr.get_tracked_rid_count()

	var tb: Dictionary = mgr.stage_patch({
		"scope": scope_b,
		"base_rev": 0,
		"rev": 1,
		"bricks": [{"coord": [0, 0, 0], "revision": 1, "dirty_mask": 1}],
		"collider_changes": [{"brick": [0, 0, 0], "change_kind": "solidify", "box_count": 1}],
		"portal_changes": [],
		"water_revision": 3,
		"defer_ready": true,
		"cell_updates": [{"coord": Vector3i(0, 0, 0), "solid": true, "material": "stone"}],
	})
	if not bool(tb.get("ok", false)):
		return _fail("cross_domain_stage_failed")
	var token_b_id: int = int(tb.get("token_id", 0))

	var cancel_res: Dictionary = mgr.cancel_scope(scope_b_id)
	if int(cancel_res.get("cancelled_count", 0)) != 1:
		return _fail("cross_domain_cancel_count_mismatch")
	if mgr.get_tracked_rid_count() != rids_before:
		return _fail("cross_domain_cancel_leaked_rids")
	if mgr.get_active_revision(scope_b_id) != 0:
		return _fail("cross_domain_cancel_mutated_active_rev")

	# Verify Rust node rejects committing the cancelled token without mutating active revision
	if edits_node != null and token_b_id > 0:
		var commit_str: String = str(edits_node.call("commit_token", token_b_id))
		var parsed: Variant = JSON.parse_string(commit_str)
		if not (parsed is Dictionary) or bool((parsed as Dictionary).get("ok", true)):
			return _fail("rust_node_committed_cancelled_token")
		if int(edits_node.call("get_active_revision", scope_b_id)) != 0:
			return _fail("rust_node_mutated_rev_on_cancelled_token")

	_cases_passed += 1
	return true


func _case_out_of_order_completion_rejection(mgr: CollisionSwapManager) -> bool:
	var scope_c: Dictionary = _make_scope(3, "bridge_c", 1)
	var scope_c_id: String = CollisionSwapManager.make_scope_id(scope_c)

	var t_old: Dictionary = mgr.stage_patch({
		"scope": scope_c,
		"base_rev": 0,
		"rev": 1,
		"bricks": [{"coord": [5, 0, 5], "revision": 1, "dirty_mask": 1}],
		"collider_changes": [{"brick": [5, 0, 5], "change_kind": "solidify", "box_count": 1}],
		"portal_changes": [],
		"water_revision": 1,
		"defer_ready": true,
		"cell_updates": [{"coord": Vector3i(5, 0, 5), "solid": true, "material": "old_wood"}],
	})
	var t_new: Dictionary = mgr.stage_patch({
		"scope": scope_c,
		"base_rev": 1,
		"rev": 2,
		"bricks": [{"coord": [5, 0, 5], "revision": 2, "dirty_mask": 1}],
		"collider_changes": [{"brick": [5, 0, 5], "change_kind": "solidify", "box_count": 1}],
		"portal_changes": [],
		"water_revision": 2,
		"defer_ready": true,
		"cell_updates": [{"coord": Vector3i(5, 0, 5), "solid": true, "material": "obsidian"}],
	})
	if not bool(t_old.get("ok", false)) or not bool(t_new.get("ok", false)):
		return _fail("ooo_stage_failed")

	# Newer rev 2 completes and commits first
	mgr.complete_async_build(int(t_new["token_id"]), false)
	var c_new: Dictionary = mgr.commit_ready_at_physics_safe_point([])
	if (c_new.get("committed_tokens", []) as Array).size() != 1 or mgr.get_active_revision(scope_c_id) != 2:
		return _fail("ooo_new_rev_commit_failed")

	# Older rev 1 completes later and must be rejected without overwriting obsidian
	mgr.complete_async_build(int(t_old["token_id"]), false)
	var c_old: Dictionary = mgr.commit_ready_at_physics_safe_point([])
	if (c_old.get("rejected_stale_tokens", []) as Array).size() != 1:
		return _fail("ooo_stale_rev_not_rejected")
	if mgr.get_active_revision(scope_c_id) != 2:
		return _fail("ooo_stale_rev_overwrote_active_rev")
	var surf: Dictionary = mgr.query_surface_at(scope_c_id, Vector3i(5, 0, 5))
	if str(surf.get("material", "")) != "obsidian":
		return _fail("ooo_stale_rev_overwrote_material")

	_cases_passed += 1
	return true


func _case_render_failure_rollback(mgr: CollisionSwapManager) -> bool:
	var scope: Dictionary = _make_scope(1, "vault_a", 1)
	var scope_id: String = CollisionSwapManager.make_scope_id(scope)

	# Attempt rev 3 with simulate_render_failure = true (tries to place a wall at (2,0,2) and remove (1,0,1))
	var t_fail: Dictionary = mgr.stage_patch({
		"scope": scope,
		"base_rev": 2,
		"rev": 3,
		"bricks": [{"coord": [2, 0, 2], "revision": 3, "dirty_mask": 1}],
		"collider_changes": [{"brick": [2, 0, 2], "change_kind": "solidify", "box_count": 1}],
		"portal_changes": [],
		"water_revision": 99,
		"simulate_render_failure": true,
		"cell_updates": [
			{"coord": Vector3i(2, 0, 2), "solid": true, "material": "ghost_wall"},
			{"coord": Vector3i(1, 0, 1), "solid": false},
		],
	})
	if not bool(t_fail.get("ok", false)):
		return _fail("render_fail_stage_error")

	var c_fail: Dictionary = mgr.commit_ready_at_physics_safe_point([])
	if (c_fail.get("rolled_back_tokens", []) as Array).size() != 1:
		return _fail("render_fail_not_rolled_back")
	if not (c_fail.get("committed_tokens", []) as Array).is_empty():
		return _fail("render_fail_unexpectedly_committed")

	# Original rev 2 field must be 100% preserved (no invisible wall at (2,0,2), no air-step at (1,0,1))
	if mgr.get_active_revision(scope_id) != 2:
		return _fail("render_fail_corrupted_active_rev")
	var hole_surf: Dictionary = mgr.query_surface_at(scope_id, Vector3i(2, 0, 2))
	var floor_surf: Dictionary = mgr.query_surface_at(scope_id, Vector3i(1, 0, 1))
	if bool(hole_surf.get("mesh_solid", true)) or bool(hole_surf.get("collider_solid", true)):
		return _fail("render_fail_created_invisible_wall")
	if not bool(floor_surf.get("mesh_solid", false)) or not bool(floor_surf.get("collider_solid", false)):
		return _fail("render_fail_created_air_step")

	_cases_passed += 1
	return true


func _case_trapped_body_pinch_protection(mgr: CollisionSwapManager) -> bool:
	var scope: Dictionary = _make_scope(1, "vault_a", 1)
	var scope_id: String = CollisionSwapManager.make_scope_id(scope)

	# Actor A stands in (2,0,2) and can be depenetrated upward to (2,1,2)
	var actor_a: Dictionary = {
		"id": "actor_a",
		"position": Vector3(2.5, 0.5, 2.5),
		"half_extents": Vector3(0.3, 0.4, 0.3),
		"can_depenetrate": true,
	}
	# Actor B stands in (3,0,3) and cannot depenetrate -> cell (3,0,3) must be deferred
	var actor_b: Dictionary = {
		"id": "actor_b",
		"position": Vector3(3.5, 0.5, 3.5),
		"half_extents": Vector3(0.3, 0.4, 0.3),
		"can_depenetrate": false,
	}

	var t3: Dictionary = mgr.stage_patch({
		"scope": scope,
		"base_rev": 2,
		"rev": 3,
		"bricks": [{"coord": [2, 0, 2], "revision": 3, "dirty_mask": 3}],
		"collider_changes": [{"brick": [2, 0, 2], "change_kind": "solidify", "box_count": 2}],
		"portal_changes": [],
		"water_revision": 11,
		"cell_updates": [
			{"coord": Vector3i(2, 0, 2), "solid": true, "material": "stone"},
			{"coord": Vector3i(3, 0, 3), "solid": true, "material": "stone"},
		],
	})
	if not bool(t3.get("ok", false)):
		return _fail("pinch_stage_failed")

	var c3: Dictionary = mgr.commit_ready_at_physics_safe_point([actor_a, actor_b])
	if (c3.get("committed_tokens", []) as Array).size() != 1:
		return _fail("pinch_commit_failed")
	if (c3.get("depenetrated_bodies", []) as Array).size() != 1:
		return _fail("pinch_actor_a_not_depenetrated")
	if (actor_a["position"] as Vector3).y < 1.4:
		return _fail("pinch_actor_a_position_not_lifted")
	if (c3.get("deferred_cells", []) as Array).size() != 1:
		return _fail("pinch_actor_b_cell_not_deferred")

	# Deferred cell (3,0,3) must remain empty in BOTH mesh and collider
	var surf_b: Dictionary = mgr.query_surface_at(scope_id, Vector3i(3, 0, 3))
	if bool(surf_b.get("mesh_solid", true)) or bool(surf_b.get("collider_solid", true)) or not bool(surf_b.get("continuous", false)):
		return _fail("pinch_deferred_cell_solidified_or_desynced")

	_cases_passed += 1
	return true


func _case_rust_edits_node_contract(edits_node: Node) -> bool:
	edits_node.call("reset")
	if int(edits_node.call("get_pending_count")) != 0:
		return _fail("rust_reset_pending_nonzero")

	var payload: String = JSON.stringify({
		"scope": {"world": "cinder_crown", "domain": 9, "floor": 0, "region": "test_r", "epoch": 1},
		"base_rev": 0,
		"rev": 1,
		"bricks": [{"coord": [0, 0, 0], "revision": 1, "dirty_mask": 1}],
		"collider_changes": [],
		"portal_changes": [],
		"water_revision": 4,
	})
	var staged_parsed: Variant = JSON.parse_string(str(edits_node.call("stage_edit_set_json", payload)))
	if not (staged_parsed is Dictionary) or not bool((staged_parsed as Dictionary).get("ok", false)):
		return _fail("rust_direct_stage_failed")
	var staged: Dictionary = staged_parsed as Dictionary
	var tid: int = int(staged.get("token_id", 0))
	var sid: String = str(staged.get("scope_id", ""))
	if int(edits_node.call("get_pending_count")) != 1:
		return _fail("rust_pending_count_not_1")

	var commit_parsed: Variant = JSON.parse_string(str(edits_node.call("commit_token", tid)))
	if not (commit_parsed is Dictionary) or not bool((commit_parsed as Dictionary).get("ok", false)):
		return _fail("rust_direct_commit_failed")
	if int(edits_node.call("get_active_revision", sid)) != 1:
		return _fail("rust_active_rev_not_1")
	if int(edits_node.call("get_pending_count")) != 0:
		return _fail("rust_pending_count_not_0_after_commit")

	_cases_passed += 1
	return true
