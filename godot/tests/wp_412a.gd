extends SceneTree

## Headless verification for Seat 412A (Atomic Save Slots, Cold-Start Repair, Offline Cloud Sync).
## Covers:
## - stage_save -> verify_temp -> activate atomic lifecycle + .bak backup creation
## - Simulated power-loss truncated .tmp and corrupted .seed recovered by cold_start_repair
## - Steam Cloud honest unavailable status (zero network/ENet/Steam SDK calls)
## - Conflict detection & resolve_conflict("keep_local" / "keep_incoming" / "fork_both")
## - save_conflicts.tscn instantiation and UI nodes + clean teardown

const SAVE_SLOTS_SCRIPT = preload("res://scripts/save_slots.gd")
const CLOUD_SYNC_SCRIPT = preload("res://scripts/cloud_sync.gd")
const CONFLICTS_SCENE = preload("res://scenes/save_conflicts.tscn")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _purge_dir(dir_path: String) -> void:
	var abs_dir: String = ProjectSettings.globalize_path(dir_path)
	var da: DirAccess = DirAccess.open(abs_dir)
	if da == null:
		return
	da.list_dir_begin()
	var fname: String = da.get_next()
	while not fname.is_empty():
		if not da.current_is_dir():
			DirAccess.remove_absolute(abs_dir.path_join(fname))
		fname = da.get_next()
	da.list_dir_end()
	DirAccess.remove_absolute(abs_dir)


func _initialize() -> void:
	var test_dir: String = "user://wp_412a_test_slots"
	_purge_dir(test_dir)

	var slots: Node = SAVE_SLOTS_SCRIPT.new()
	slots.set("save_dir", test_dir)
	get_root().add_child(slots)

	# 1. Stage -> verify -> activate initial save
	var p1: Dictionary = {"save_id": "slot_01", "epoch": 1, "tick": 1000, "gold": 50}
	var st1: Dictionary = slots.call("stage_save", "slot_01", p1)
	_check(bool(st1.get("ok", false)), "stage_save v1 failed")
	_check(bool(st1.get("live_mutated", true)) == false, "stage_save must not mutate live slot")

	var vt1: Dictionary = slots.call("verify_temp", "slot_01")
	_check(bool(vt1.get("ok", false)), "verify_temp v1 failed")

	var act1: Dictionary = slots.call("activate", "slot_01")
	_check(bool(act1.get("ok", false)), "activate v1 failed")
	_check(bool(act1.get("backup_created", true)) == false, "first activate should not have prior backup")

	var read1: Dictionary = slots.call("read_slot", "slot_01")
	_check(bool(read1.get("ok", false)), "read_slot v1 failed")
	_check(int((read1.get("payload", {}) as Dictionary).get("tick", 0)) == 1000, "read_slot v1 tick mismatch")

	# 2. Second save creates .bak backup of v1
	var p2: Dictionary = {"save_id": "slot_01", "epoch": 2, "tick": 2400, "gold": 125}
	var st2: Dictionary = slots.call("stage_save", "slot_01", p2)
	_check(bool(st2.get("ok", false)), "stage_save v2 failed")
	var act2: Dictionary = slots.call("activate", "slot_01")
	_check(bool(act2.get("ok", false)), "activate v2 failed")
	_check(bool(act2.get("backup_created", false)), "second activate must create .bak backup")

	# 3. Simulate power loss: truncated .tmp + corrupted .seed -> cold_start_repair recovers .bak
	var tmp_file: FileAccess = FileAccess.open(test_dir.path_join("slot_01.tmp"), FileAccess.WRITE)
	if tmp_file != null:
		tmp_file.store_string("{\"magic\":\"SEED_SLOT_V1\",\"trunc")
		tmp_file.close()
	var bad_verify: Dictionary = slots.call("verify_temp", "slot_01")
	_check(not bool(bad_verify.get("ok", true)), "truncated .tmp must fail verify_temp")
	var bad_activate: Dictionary = slots.call("activate", "slot_01")
	_check(not bool(bad_activate.get("ok", true)), "activate must reject truncated .tmp")

	# Corrupt primary .seed to test backup recovery
	var seed_file: FileAccess = FileAccess.open(test_dir.path_join("slot_01.seed"), FileAccess.WRITE)
	if seed_file != null:
		seed_file.store_string("CORRUPT_POWER_LOSS_BYTES")
		seed_file.close()

	var repair: Dictionary = slots.call("cold_start_repair", test_dir)
	_check(bool(repair.get("ok", false)), "cold_start_repair should succeed via .bak")
	_check((repair.get("removed_temps", []) as Array).has("slot_01.tmp"), "orphaned .tmp must be removed")
	_check((repair.get("recovered_from_backup", []) as Array).has("slot_01"), "slot_01 must recover from .bak")

	var recovered: Dictionary = slots.call("read_slot", "slot_01")
	_check(bool(recovered.get("ok", false)), "recovered slot_01 must pass verification")
	_check(int((recovered.get("payload", {}) as Dictionary).get("tick", 0)) == 1000, "recovered slot should restore v1 backup")

	# 4. Reject path traversal slot names
	var bad_slot: Dictionary = slots.call("stage_save", "../escape", p1)
	_check(not bool(bad_slot.get("ok", true)), "path traversal slot name must be rejected")

	# 5. CloudSync honest offline unavailable status + conflict detection/resolution
	var cloud: Node = CLOUD_SYNC_SCRIPT.new()
	get_root().add_child(cloud)

	var status: Dictionary = cloud.call("get_cloud_status")
	_check(bool(status.get("available", true)) == false, "Steam Cloud must report available=false")
	_check(str(status.get("status", "")) == "steam_cloud_unavailable", "status must be steam_cloud_unavailable")
	_check(str(status.get("reason", "")) == "offline_singleplayer_tbd", "reason must be offline_singleplayer_tbd")

	var sync_res: Dictionary = cloud.call("sync_slot_index", {})
	_check(not bool(sync_res.get("ok", true)), "sync_slot_index must not fake success offline")
	_check(bool(sync_res.get("available", true)) == false, "sync_slot_index must report unavailable")

	var local_branch: Dictionary = {
		"slot_id": "slot_01",
		"timestamp": "2026-12-18T05:00:00Z",
		"tick": 3200,
		"epoch": 3,
		"checksum": "aaaa1111",
	}
	var incoming_branch: Dictionary = {
		"slot_id": "slot_01",
		"timestamp": "2026-12-18T05:30:00Z",
		"tick": 3150,
		"epoch": 4,
		"checksum": "bbbb2222",
	}

	var det: Dictionary = cloud.call(
		"detect_local_conflicts",
		{"slot_01": local_branch},
		{"slot_01": incoming_branch}
	)
	_check(bool(det.get("has_conflicts", false)), "divergent branches must flag conflict")
	_check(int(det.get("conflict_count", 0)) == 1, "expected exactly 1 conflict")

	var fork_res: Dictionary = cloud.call("resolve_conflict", "fork_both", local_branch, incoming_branch)
	_check(bool(fork_res.get("ok", false)), "resolve_conflict(fork_both) failed")
	_check((fork_res.get("branches", []) as Array).size() == 2, "fork_both must preserve both branches")
	_check(bool(fork_res.get("merged_fields", true)) == false, "fork_both must never merge fields")
	_check(bool(fork_res.get("original_preserved", false)), "fork_both must preserve originals")

	var keep_loc: Dictionary = cloud.call("resolve_conflict", "keep_local", local_branch, incoming_branch)
	_check(bool(keep_loc.get("ok", false)), "keep_local failed")
	_check(bool(keep_loc.get("original_preserved", false)), "keep_local must archive incoming branch")

	var keep_inc: Dictionary = cloud.call("resolve_conflict", "keep_incoming", local_branch, incoming_branch)
	_check(bool(keep_inc.get("ok", false)), "keep_incoming failed")
	_check(bool(keep_inc.get("original_preserved", false)), "keep_incoming must archive local branch")

	var bad_choice: Dictionary = cloud.call("resolve_conflict", "auto_merge_latest", local_branch, incoming_branch)
	_check(not bool(bad_choice.get("ok", true)), "auto_merge_latest must be rejected")

	# 6. Verify save_conflicts.tscn instantiates with required UI controls
	var ui: Node = CONFLICTS_SCENE.instantiate()
	_check(ui != null, "save_conflicts.tscn failed to instantiate")
	get_root().add_child(ui)
	_check(ui.get_node_or_null("Layout/CloudStatusLabel") != null, "CloudStatusLabel missing")
	_check(ui.get_node_or_null("Layout/ActionBar/KeepLocalButton") != null, "KeepLocalButton missing")
	_check(ui.get_node_or_null("Layout/ActionBar/KeepIncomingButton") != null, "KeepIncomingButton missing")
	_check(ui.get_node_or_null("Layout/ActionBar/ForkBothButton") != null, "ForkBothButton missing")

	# Clean teardown
	get_root().remove_child(ui)
	ui.free()
	get_root().remove_child(cloud)
	cloud.free()
	slots.call("cleanup")
	get_root().remove_child(slots)
	slots.free()
	_purge_dir(test_dir)

	if _failures.is_empty():
		print("PASS 412a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL 412a: " + f)
		quit(1)
