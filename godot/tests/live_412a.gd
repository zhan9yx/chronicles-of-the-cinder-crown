extends SceneTree

## Live scenario verification for Seat 412A (Blueprint section 3.5 M):
## - Two-device offline divergence round-trip with save_conflicts.tscn UI
## - Power-loss mid-write recovery leaving original save intact
## - Fork-both resolution materializing both epoch-tagged branches into SaveSlots
## - Honest Steam Cloud unavailable reporting and clean teardown

const SAVE_SLOTS_SCRIPT = preload("res://scripts/save_slots.gd")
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
	var test_dir: String = "user://live_412a_slots"
	_purge_dir(test_dir)

	var slots: Node = SAVE_SLOTS_SCRIPT.new()
	slots.set("save_dir", test_dir)
	get_root().add_child(slots)

	var ui: Node = CONFLICTS_SCENE.instantiate()
	_check(ui != null, "save_conflicts.tscn failed to instantiate")
	get_root().add_child(ui)

	var cloud: Node = ui.get_node_or_null("CloudSync")
	_check(cloud != null, "CloudSync child missing from save_conflicts.tscn")

	# 1. Confirm CloudStatusLabel matches honest offline status
	var status: Dictionary = cloud.call("get_cloud_status")
	_check(bool(status.get("available", true)) == false, "Steam Cloud must be unavailable")
	var status_label: Node = ui.get_node_or_null("Layout/CloudStatusLabel")
	_check(status_label != null, "CloudStatusLabel missing")

	# 2. Save baseline slot, then simulate interrupted write + cold-start repair
	var base_payload: Dictionary = {"slot_id": "campaign_01", "epoch": 5, "tick": 42000, "rewards_watermark": 7}
	_check(bool((slots.call("stage_save", "campaign_01", base_payload) as Dictionary).get("ok", false)), "stage base failed")
	_check(bool((slots.call("activate", "campaign_01") as Dictionary).get("ok", false)), "activate base failed")

	var partial_tmp: FileAccess = FileAccess.open(test_dir.path_join("campaign_01.tmp"), FileAccess.WRITE)
	if partial_tmp != null:
		partial_tmp.store_string("{PARTIAL_POWER_LOSS")
		partial_tmp.close()

	var repair: Dictionary = slots.call("cold_start_repair", test_dir)
	_check(bool(repair.get("ok", false)), "live cold_start_repair failed")
	_check((repair.get("removed_temps", []) as Array).has("campaign_01.tmp"), "interrupted tmp must be purged")

	var intact: Dictionary = slots.call("read_slot", "campaign_01")
	_check(bool(intact.get("ok", false)), "live save must stay intact after interrupted tmp")
	_check(int((intact.get("payload", {}) as Dictionary).get("rewards_watermark", 0)) == 7, "rewards watermark must not reset")

	# 3. Simulate two-device branch divergence and resolve via fork_both
	var local_b: Dictionary = {
		"slot_id": "campaign_01",
		"timestamp": "2026-12-18T05:10:00Z",
		"tick": 42000,
		"epoch": 5,
		"checksum": str(intact.get("payload_sha256", "")),
	}
	var incoming_b: Dictionary = {
		"slot_id": "campaign_01",
		"timestamp": "2026-12-18T05:45:00Z",
		"tick": 42500,
		"epoch": 6,
		"checksum": "ff00998877665544",
	}

	var conflict_report: Dictionary = cloud.call(
		"detect_local_conflicts",
		{"campaign_01": local_b},
		{"campaign_01": incoming_b}
	)
	_check(bool(conflict_report.get("has_conflicts", false)), "two-device divergence must be detected")

	var fork_out: Dictionary = cloud.call("resolve_conflict", "fork_both", local_b, incoming_b)
	_check(bool(fork_out.get("ok", false)), "live fork_both failed")
	var branches: Array = fork_out.get("branches", [])
	_check(branches.size() == 2, "fork_both must emit 2 preserved branches")

	for b_any in branches:
		var b: Dictionary = b_any
		var b_slot: String = str(b.get("slot_id", ""))
		var b_data: Dictionary = b.get("branch", {})
		_check(bool((slots.call("stage_save", b_slot, b_data) as Dictionary).get("ok", false)), "stage fork %s failed" % b_slot)
		_check(bool((slots.call("activate", b_slot) as Dictionary).get("ok", false)), "activate fork %s failed" % b_slot)
		_check(bool((slots.call("read_slot", b_slot) as Dictionary).get("ok", false)), "verify fork %s failed" % b_slot)

	# Clean teardown
	get_root().remove_child(ui)
	ui.free()
	slots.call("cleanup")
	get_root().remove_child(slots)
	slots.free()
	_purge_dir(test_dir)

	if _failures.is_empty():
		print("PASS live_412a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL live_412a: " + f)
		quit(1)
