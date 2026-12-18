extends SceneTree

## H-level headless verification harness for ticket 204B.
## Verifies GDExtension availability (fails with FAIL 204b gdext_not_loaded if absent),
## exercises open -> submit -> duplicate commandId idempotency -> same-ID payload conflict
## rejection -> advance_fixed -> poll_since -> bad snapshot open preserving old session ->
## dual projection node same-revision binding & command envelope forwarding ->
## callback re-entrancy rejection -> cross-world rebind -> repeated idempotent close.

var _has_run: bool = false
var _failure_reason: String = ""
var _cases_passed: int = 0
var _reentry_reply: Dictionary = {}
var _reentry_access: Node = null


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true

	var required_classes: Array = [
		&"SeedRuntimeNode",
		&"SeedWorldNode",
		&"SeedCombatNode",
		&"SeedNpcAgentNode",
		&"SeedWorldGenNode",
	]
	for cls_name: Variant in required_classes:
		if not ClassDB.class_exists(cls_name as StringName):
			print("FAIL 204b gdext_not_loaded")
			quit(1)
			return false

	var ok: bool = _run_all_cases()
	if ok:
		print("PASS 204b %d" % _cases_passed)
		quit(0)
	else:
		printerr("FAIL 204b %s" % _failure_reason)
		quit(1)
	return false


func _fail(reason: String) -> bool:
	if _failure_reason.is_empty():
		_failure_reason = reason
	else:
		_failure_reason = _failure_reason + "; " + reason
	return false


func _run_all_cases() -> bool:
	var access_res: Resource = ResourceLoader.load("res://scripts/runtime_access.gd")
	if not (access_res is GDScript):
		return _fail("load_runtime_access_script_failed")
	var access_obj: Object = (access_res as GDScript).new()
	if not (access_obj is Node):
		_free_object(access_obj)
		return _fail("instantiate_runtime_access_failed")

	var access: Node = access_obj as Node
	root.add_child(access)

	var combat_node: Object = ClassDB.instantiate(&"SeedCombatNode")
	var npc_node: Object = ClassDB.instantiate(&"SeedNpcAgentNode")
	var world_node: Object = ClassDB.instantiate(&"SeedWorldNode")
	var world_gen_node: Object = ClassDB.instantiate(&"SeedWorldGenNode")
	if combat_node == null or npc_node == null or world_node == null or world_gen_node == null:
		_cleanup_nodes(access, [combat_node, npc_node, world_node, world_gen_node])
		return _fail("instantiate_projection_nodes_failed")

	access.call("register_projection_node", combat_node)
	access.call("register_projection_node", npc_node)
	access.call("register_projection_node", world_node)
	access.call("register_projection_node", world_gen_node)

	var ok: bool = true

	# Case 1: open session from config JSON bytes
	if ok:
		ok = _case_open_session(access)
	# Case 2: submit valid command -> Receipt
	if ok:
		ok = _case_submit_and_idempotency(access)
	# Case 3: advance_fixed (60 Hz) + paused guard + poll_since incremental deltas
	if ok:
		ok = _case_advance_fixed_and_poll_since(access)
	# Case 4: bad snapshot open fails cleanly and preserves old session intact
	if ok:
		ok = _case_bad_snapshot_preserves_session(access)
	# Case 5: dual projection nodes share exact same (epoch, rev) and forward command envelopes
	if ok:
		ok = _case_projection_nodes_and_envelopes(access, combat_node, npc_node, world_node, world_gen_node)
	# Case 6: callback re-entrancy rejected cleanly without crash
	if ok:
		ok = _case_callback_reentrancy_guard(access)
	# Case 7: cross-world rebind after snapshot save
	if ok:
		ok = _case_cross_world_rebind(access, combat_node, npc_node)
	# Case 8: repeated idempotent close & disconnect safety
	if ok:
		ok = _case_idempotent_close_and_disconnect(access)

	_cleanup_nodes(access, [combat_node, npc_node, world_node, world_gen_node])
	return ok


func _case_open_session(access: Node) -> bool:
	if not bool(access.call("is_gdext_available")):
		return _fail("runtime_access_reports_unavailable")
	if str(access.call("get_lifecycle_state")) != "Cold":
		return _fail("expected_initial_cold_state")

	var open_cfg: Dictionary = {
		"mode": "new",
		"seed": 202604,
		"world_id": "world_alpha"
	}
	var open_res: Dictionary = access.call("open_session", open_cfg) as Dictionary
	if not bool(open_res.get("ok", false)) or str(open_res.get("code", "")) != "ok":
		return _fail("open_session_failed: " + JSON.stringify(open_res))
	if int(access.call("get_epoch")) != 1:
		return _fail("open_session_epoch_not_1")
	if str(access.call("get_lifecycle_state")) != "Running":
		return _fail("open_session_not_running")
	if str(access.call("get_world_id")) != "world_alpha":
		return _fail("open_session_world_id_mismatch")

	# Verify stale_epoch rejection on open preserves active session
	var stale_open: Dictionary = access.call("open_session", {
		"seed": 999999,
		"expectedEpoch": 99
	}) as Dictionary
	if bool(stale_open.get("ok", true)) or str(stale_open.get("code", "")) != "stale_epoch":
		return _fail("stale_epoch_open_not_rejected")
	if int(access.call("get_epoch")) != 1 or str(access.call("get_world_id")) != "world_alpha":
		return _fail("stale_epoch_mutated_session")

	_cases_passed += 1
	return true


func _case_submit_and_idempotency(access: Node) -> bool:
	var rev_before: int = int(access.call("get_revision"))
	var epoch: int = int(access.call("get_epoch"))
	var cmd: Dictionary = {
		"v": 1,
		"scope": {"epoch": epoch, "world": "world_alpha"},
		"commandId": "cmd_204b_status_01",
		"expectedRev": rev_before,
		"kind": "apply_status",
		"body": {
			"entity_id": 42,
			"status_id": "warm_meal",
			"duration_ticks": 120,
			"potency": 1.0
		}
	}

	# First submit commits
	var receipt1: Dictionary = access.call("submit_command", cmd) as Dictionary
	if not bool(receipt1.get("ok", false)) or str(receipt1.get("code", "")) != "ok":
		return _fail("submit_first_failed: " + JSON.stringify(receipt1))
	if bool(receipt1.get("replayed", true)):
		return _fail("submit_first_marked_replayed")
	var rev_after: int = int(access.call("get_revision"))
	if rev_after != rev_before + 1:
		return _fail("submit_first_rev_did_not_advance")
	if int(receipt1.get("beforeRev", -1)) != rev_before or int(receipt1.get("afterRev", -1)) != rev_after:
		return _fail("submit_first_receipt_revs_mismatch")

	# Duplicate commandId with identical payload replays idempotently without advancing rev
	var receipt2: Dictionary = access.call("submit_command", cmd) as Dictionary
	if not bool(receipt2.get("ok", false)) or not bool(receipt2.get("replayed", false)):
		return _fail("submit_duplicate_not_replayed: " + JSON.stringify(receipt2))
	if int(access.call("get_revision")) != rev_after:
		return _fail("submit_duplicate_mutated_revision")
	if int(receipt2.get("publicSeq", -1)) != int(receipt1.get("publicSeq", -2)):
		return _fail("submit_duplicate_seq_mismatch")

	# Same commandId with different payload must be rejected as payload_conflict
	var conflict_cmd: Dictionary = {
		"v": 1,
		"scope": {"epoch": epoch, "world": "world_alpha"},
		"commandId": "cmd_204b_status_01",
		"kind": "apply_status",
		"body": {
			"entity_id": 42,
			"status_id": "burning",
			"duration_ticks": 60,
			"potency": 2.0
		}
	}
	var conflict_res: Dictionary = access.call("submit_command", conflict_cmd) as Dictionary
	if bool(conflict_res.get("ok", true)) or str(conflict_res.get("code", "")) != "payload_conflict":
		return _fail("submit_payload_conflict_not_rejected: " + JSON.stringify(conflict_res))
	if int(access.call("get_revision")) != rev_after:
		return _fail("submit_payload_conflict_mutated_revision")

	_cases_passed += 1
	return true


func _case_advance_fixed_and_poll_since(access: Node) -> bool:
	var seq_before: int = int(access.call("get_seq"))
	var tick_before: int = int(access.call("get_tick"))

	var seq_after: int = int(access.call("advance_fixed", 60))
	if seq_after <= seq_before:
		return _fail("advance_fixed_did_not_advance_seq")
	var tick_after: int = int(access.call("get_tick"))
	if tick_after <= tick_before:
		return _fail("advance_fixed_did_not_advance_tick")

	# Paused state must not advance
	access.call("set_paused", true)
	var seq_paused: int = int(access.call("advance_fixed", 30))
	var tick_paused: int = int(access.call("get_tick"))
	access.call("set_paused", false)
	if seq_paused != seq_after or tick_paused != tick_after:
		return _fail("advance_fixed_advanced_while_paused")

	# poll_since returns incremental deltas strictly newer than seq_before
	var polled: Dictionary = access.call("poll_since", seq_before) as Dictionary
	if not bool(polled.get("ok", false)):
		return _fail("poll_since_failed")
	var deltas_var: Variant = polled.get("deltas", [])
	if not (deltas_var is Array):
		return _fail("poll_since_deltas_not_array")
	var deltas: Array = deltas_var as Array
	if deltas.is_empty():
		return _fail("poll_since_returned_empty_deltas")
	var first_delta: Variant = deltas[0]
	if not (first_delta is Dictionary) or int((first_delta as Dictionary).get("seq", 0)) <= seq_before:
		return _fail("poll_since_delta_seq_not_strictly_greater")

	_cases_passed += 1
	return true


func _case_bad_snapshot_preserves_session(access: Node) -> bool:
	var saved_epoch: int = int(access.call("get_epoch"))
	var saved_rev: int = int(access.call("get_revision"))
	var saved_tick: int = int(access.call("get_tick"))
	var saved_world: String = str(access.call("get_world_id"))

	# Bad CRC snapshot
	var bad_snap: Dictionary = {
		"schema_version": 1,
		"digest_crc32": "deadbeef",
		"payload": {}
	}
	var bad_res: Dictionary = access.call("open_session", bad_snap) as Dictionary
	if bool(bad_res.get("ok", true)) or str(bad_res.get("code", "")) != "invalid_schema":
		return _fail("bad_snapshot_not_rejected: " + JSON.stringify(bad_res))

	# Corrupted non-JSON bytes
	var garbage: PackedByteArray = PackedByteArray([0, 255, 130, 129, 42])
	var garbage_res: Dictionary = access.call("open_session", garbage) as Dictionary
	if bool(garbage_res.get("ok", true)) or str(garbage_res.get("code", "")) != "invalid_schema":
		return _fail("garbage_open_not_rejected")

	# Old session must be 100% preserved
	if int(access.call("get_epoch")) != saved_epoch:
		return _fail("bad_snapshot_changed_epoch")
	if int(access.call("get_revision")) != saved_rev:
		return _fail("bad_snapshot_changed_rev")
	if int(access.call("get_tick")) != saved_tick:
		return _fail("bad_snapshot_changed_tick")
	if str(access.call("get_world_id")) != saved_world:
		return _fail("bad_snapshot_changed_world_id")
	if str(access.call("get_lifecycle_state")) != "Running":
		return _fail("bad_snapshot_changed_lifecycle")

	_cases_passed += 1
	return true


func _case_projection_nodes_and_envelopes(
	access: Node,
	combat_node: Object,
	npc_node: Object,
	world_node: Object,
	world_gen_node: Object
) -> bool:
	var expected_epoch: int = int(access.call("get_epoch"))
	var expected_rev: int = int(access.call("get_revision"))

	for proj: Object in [combat_node, npc_node, world_node, world_gen_node]:
		if bool(proj.call("is_authoritative_writer")):
			return _fail("projection_node_claims_authoritative_writer")
		if int(proj.call("get_bound_epoch")) != expected_epoch:
			return _fail("projection_node_epoch_desync")
		if int(proj.call("get_bound_revision")) != expected_rev:
			return _fail("projection_node_rev_desync")

	# Forward command envelope built by SeedCombatNode to SeedRuntimeNode
	var combat_env_str: String = str(combat_node.call(
		"build_command_envelope_json",
		"cmd_204b_combat_env_01",
		"combat_action",
		JSON.stringify({"actor": "hero", "skill": "slash"})
	))
	var combat_receipt: Dictionary = access.call("submit_command", combat_env_str) as Dictionary
	if not bool(combat_receipt.get("ok", false)):
		return _fail("combat_envelope_submit_failed: " + JSON.stringify(combat_receipt))

	# Both combat_node and npc_node must now observe the exact same updated revision
	var new_rev: int = int(access.call("get_revision"))
	if int(combat_node.call("get_bound_revision")) != new_rev or int(npc_node.call("get_bound_revision")) != new_rev:
		return _fail("dual_nodes_revision_diverged_after_submit")

	# SeedWorldNode.load_cvox_bytes must reject corrupted bytes cleanly with JSON error
	var bad_cvox_str: String = str(world_node.call("load_cvox_bytes", PackedByteArray([1, 2, 3, 4])))
	var bad_cvox_parsed: Variant = JSON.parse_string(bad_cvox_str)
	if not (bad_cvox_parsed is Dictionary) or bool((bad_cvox_parsed as Dictionary).get("ok", true)):
		return _fail("world_node_load_cvox_bytes_failed_to_reject_bad_bytes")

	_cases_passed += 1
	return true


func _on_command_resolved_reentry(_cmd_id: String, _code: String, _rev: int) -> void:
	if _reentry_access != null and is_instance_valid(_reentry_access):
		_reentry_reply = _reentry_access.call("submit_command", {
			"commandId": "cmd_204b_reentrant_attempt",
			"kind": "noop",
			"body": {}
		}) as Dictionary


func _case_callback_reentrancy_guard(access: Node) -> bool:
	_reentry_reply = {}
	_reentry_access = access
	var cb: Callable = Callable(self, "_on_command_resolved_reentry")
	access.connect(&"command_resolved", cb)

	var trigger_res: Dictionary = access.call("submit_command", {
		"commandId": "cmd_204b_reentry_trigger",
		"kind": "noop",
		"body": {"source": "reentry_test"}
	}) as Dictionary

	if access.is_connected(&"command_resolved", cb):
		access.disconnect(&"command_resolved", cb)
	_reentry_access = null

	if not bool(trigger_res.get("ok", false)):
		return _fail("reentry_trigger_command_failed")
	if bool(_reentry_reply.get("ok", true)) or str(_reentry_reply.get("code", "")) != "reentrancy_rejected":
		return _fail("reentrancy_not_rejected: " + JSON.stringify(_reentry_reply))

	_cases_passed += 1
	return true


func _case_cross_world_rebind(access: Node, combat_node: Object, npc_node: Object) -> bool:
	var snap_alpha: String = str(access.call("snapshot_json"))
	var epoch_alpha: int = int(access.call("get_epoch"))
	var tick_alpha: int = int(access.call("get_tick"))

	# Rebind to World B
	var world_b_res: Dictionary = access.call("rebind_after_load", {
		"mode": "new",
		"seed": 777777,
		"world_id": "world_beta"
	}, [combat_node, npc_node]) as Dictionary
	if not bool(world_b_res.get("ok", false)):
		return _fail("rebind_to_world_beta_failed")
	var epoch_beta: int = int(access.call("get_epoch"))
	if epoch_beta <= epoch_alpha or str(access.call("get_world_id")) != "world_beta":
		return _fail("rebind_to_world_beta_epoch_or_world_mismatch")
	if int(combat_node.call("get_bound_epoch")) != epoch_beta or int(npc_node.call("get_bound_epoch")) != epoch_beta:
		return _fail("projection_nodes_not_rebound_to_world_beta")

	# Restore Snapshot Alpha across worlds
	var restore_res: Dictionary = access.call("rebind_after_load", snap_alpha.to_utf8_buffer(), [combat_node, npc_node]) as Dictionary
	if not bool(restore_res.get("ok", false)):
		return _fail("rebind_restore_alpha_failed: " + JSON.stringify(restore_res))
	var epoch_restored: int = int(access.call("get_epoch"))
	if epoch_restored <= epoch_beta:
		return _fail("rebind_restore_epoch_did_not_increment")
	if int(access.call("get_tick")) != tick_alpha:
		return _fail("rebind_restore_tick_mismatch")
	if int(combat_node.call("get_bound_epoch")) != epoch_restored or int(npc_node.call("get_bound_epoch")) != epoch_restored:
		return _fail("projection_nodes_not_rebound_after_restore")

	_cases_passed += 1
	return true


func _case_idempotent_close_and_disconnect(access: Node) -> bool:
	var active_epoch: int = int(access.call("get_epoch"))

	# Wrong epoch close must be rejected
	if bool(access.call("close_session", active_epoch + 99)):
		return _fail("close_with_wrong_epoch_succeeded")

	# First close succeeds
	if not bool(access.call("close_session", active_epoch)):
		return _fail("first_close_failed")
	if str(access.call("get_lifecycle_state")) != "Closed":
		return _fail("state_not_closed_after_close")

	# Repeated close is idempotent
	if not bool(access.call("close_session", active_epoch)):
		return _fail("second_idempotent_close_failed")

	# Post-close advance_fixed does not advance and submit is unavailable
	var seq_closed: int = int(access.call("get_seq"))
	if int(access.call("advance_fixed", 10)) != seq_closed:
		return _fail("advance_fixed_moved_after_close")
	var post_submit: Dictionary = access.call("submit_command", {
		"commandId": "cmd_204b_after_close",
		"kind": "noop",
		"body": {}
	}) as Dictionary
	if bool(post_submit.get("ok", true)) or str(post_submit.get("code", "")) != "unavailable":
		return _fail("submit_after_close_not_unavailable")

	# Repeated disconnect_all_safe must never crash
	access.call("disconnect_all_safe")
	access.call("disconnect_all_safe")

	_cases_passed += 1
	return true


func _cleanup_nodes(access: Node, extra_nodes: Array) -> void:
	if access != null and is_instance_valid(access):
		access.call("disconnect_all_safe")
		if access.get_parent() != null:
			access.get_parent().remove_child(access)
		access.free()
	for obj: Variant in extra_nodes:
		if obj is Object:
			_free_object(obj as Object)


func _free_object(obj: Object) -> void:
	if obj != null and is_instance_valid(obj):
		if not (obj is RefCounted):
			obj.free()
