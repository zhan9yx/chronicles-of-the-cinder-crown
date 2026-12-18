extends SceneTree

## Ticket 314A Headless Acceptance Test (`H`).
## Verifies:
## 1. outfit_lab.tscn loads cleanly with AvatarRig, WearableFitter, OutfitProbe
## 2. equip(actor, fit, layer) -> MountLease mounts in skeleton_local, hides ONLY 100% covered
##    patches, preserves INNER_SHELL, NECKLINE, seams, and HEAD/NECK/HAND_L/HAND_R
## 3. Multi-azimuth depth/ID probe reports zero background leaks and zero clipping on valid fits,
##    and does NOT false-flag declared intentional openings (neck_collar, sleeve_cuff)
## 4. Harbor Lantern Watchman (`harbor_lantern_watchman`) acts as advanced counterexample and fails probe
## 5. Actions walk/crouch/raise_arms/mount_ride/hit_react connect to 214 soft zones,
##    LOD switching does NOT reorder bone indices, pivots stay intact, and unequip restores 100% state.

var _failed: bool = false
var _ran: bool = false


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_all_tests()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("ASSERT FAILED [314a]: " + msg)
		_failed = true


func _run_all_tests() -> void:
	var packed: PackedScene = load("res://scenes/outfit_lab.tscn")
	_assert(packed != null, "outfit_lab.tscn must load")
	var lab: Node = packed.instantiate()
	var actor: Node = lab.get_node_or_null("TurntableRoot/AvatarRig")
	var fitter: Node = lab.get_node_or_null("WearableFitter")
	var probe: Node = lab.get_node_or_null("OutfitProbe")
	_assert(actor != null and fitter != null and probe != null, "OutfitLab nodes must exist")
	actor.call("initialize_rig", "stout")

	_test_equip_selective_hiding_and_probe_zero_leaks(actor, fitter, probe)
	_test_harbor_lantern_watchman_counterexample(actor, fitter, probe)
	_test_five_actions_soft_zones_and_lod_bone_invariance(actor, fitter)
	_test_unequip_full_restore_and_pivot_preservation(actor, fitter)
	_test_shifted_pivot_rejected(actor, fitter)

	lab.free()
	if not _failed:
		print("PASS 314a 5")


func _test_equip_selective_hiding_and_probe_zero_leaks(actor: Node, fitter: Node, probe: Node) -> void:
	var fit: Dictionary = {
		"garment_id": "vanguard_plate_cuirass",
		"bindSpace": "skeleton_local",
		"slot": "cloak",
		"clearance_m": 0.036,
		"has_inner_shell": true,
		"declared_openings": ["neck_collar", "sleeve_cuff"],
		"coverage_mask": {
			"CHEST_FRONT": 1.0,
			"CHEST_BACK": 1.0,
			"TORSO_LOWER": 0.65,
			"INNER_SHELL": 1.0,
			"NECKLINE": 1.0,
			"SEAM_SHOULDER": 1.0,
			"HEAD": 1.0,
		},
	}
	var lease: Dictionary = fitter.call("equip", actor, fit, "OverDrape")
	_assert(bool(lease.get("ok", false)), "valid fit must equip cleanly")
	_assert(not bool(actor.call("is_patch_visible", "CHEST_FRONT")), "100% covered CHEST_FRONT must be hidden")
	_assert(bool(actor.call("is_patch_visible", "TORSO_LOWER")), "partially covered TORSO_LOWER (0.65) must stay visible")
	_assert(bool(actor.call("is_patch_visible", "INNER_SHELL")), "INNER_SHELL must NEVER be hidden")
	_assert(bool(actor.call("is_patch_visible", "NECKLINE")), "NECKLINE must NEVER be hidden")
	_assert(bool(actor.call("is_patch_visible", "SEAM_SHOULDER")), "SEAM_SHOULDER must NEVER be hidden")
	_assert(bool(actor.call("is_patch_visible", "HEAD")), "HEAD must NEVER be hidden")

	var report: Dictionary = probe.call("probe_actor", actor, lease, 8)
	_assert(bool(report["ok"]), "valid fit must pass multi-azimuth probe")
	_assert(int(report["background_leak_count"]) == 0, "covered region background leaks must be 0")
	_assert(int(report["clipping_count"]) == 0, "clipping count must be 0")
	_assert(int(report["declared_openings_hit"]) == 2, "declared openings must be recognized without false alarm")

	fitter.call("unequip", actor, lease)


func _test_harbor_lantern_watchman_counterexample(actor: Node, fitter: Node, probe: Node) -> void:
	var bad_fit: Dictionary = probe.call("build_harbor_lantern_watchman_counterexample")
	_assert(bool(bad_fit.get("is_counterexample", false)), "harbor_lantern_watchman must be tagged counterexample")
	var bad_lease: Dictionary = fitter.call("equip", actor, bad_fit, "OuterGarment")
	var bad_report: Dictionary = probe.call("probe_actor", actor, bad_lease, 8)
	_assert(not bool(bad_report["ok"]), "harbor_lantern_watchman counterexample must fail probe")
	_assert(int(bad_report["background_leak_count"]) > 0, "counterexample must detect background leak")
	_assert(int(bad_report["clipping_count"]) > 0, "counterexample must detect clipping")
	fitter.call("unequip", actor, bad_lease)


func _test_five_actions_soft_zones_and_lod_bone_invariance(actor: Node, fitter: Node) -> void:
	var cloak_fit: Dictionary = {
		"garment_id": "cinder_cloak",
		"bindSpace": "skeleton_local",
		"slot": "cloak",
		"clearance_m": 0.058,
		"has_inner_shell": true,
		"coverage_mask": {"CHEST_BACK": 1.0},
	}
	var lease: Dictionary = fitter.call("equip", actor, cloak_fit, "OverDrape")
	var bones_lod0: Dictionary = actor.call("get_bone_index_snapshot")

	for act: String in ["walk", "crouch", "raise_arms", "mount_ride", "hit_react"]:
		var step_res: Dictionary = fitter.call("step_lease_soft_zones", actor, lease, act, 0.35, 0.016, Vector3(0.0, 0.0, -0.8))
		_assert(bool(step_res["soft_zone_214_connected"]), "action %s must connect 214 soft zone" % act)
		_assert(bool(step_res["pivots_intact"]), "action %s must preserve original pivots" % act)

	var lod1: Dictionary = actor.call("switch_lod", 1)
	var lod2: Dictionary = actor.call("switch_lod", 2)
	var bones_lod2: Dictionary = actor.call("get_bone_index_snapshot")
	_assert(bool(lod1["indices_preserved"]) and bool(lod2["indices_preserved"]), "LOD switch must not reorder bone indices")
	_assert(bones_lod0 == bones_lod2, "bone index map must stay identical across LOD0..LOD2")
	fitter.call("unequip", actor, lease)


func _test_unequip_full_restore_and_pivot_preservation(actor: Node, fitter: Node) -> void:
	var fit: Dictionary = {
		"garment_id": "tunic_restore_test",
		"bindSpace": "skeleton_local",
		"slot": "torso",
		"clearance_m": 0.024,
		"coverage_mask": {"CHEST_FRONT": 1.0, "CHEST_BACK": 1.0},
	}
	var lease: Dictionary = fitter.call("equip", actor, fit, "OuterGarment")
	_assert(not bool(actor.call("is_patch_visible", "CHEST_FRONT")), "CHEST_FRONT hidden while equipped")
	var un_res: Dictionary = fitter.call("unequip", actor, lease)
	_assert(bool(un_res["ok"]), "unequip must succeed")
	_assert(bool(un_res["pivots_intact"]), "pivots must remain intact after unequip")
	_assert(bool(actor.call("is_patch_visible", "CHEST_FRONT")), "CHEST_FRONT must be restored on unequip")
	_assert(bool(actor.call("is_patch_visible", "CHEST_BACK")), "CHEST_BACK must be restored on unequip")


func _test_shifted_pivot_rejected(actor: Node, fitter: Node) -> void:
	var shifted: Dictionary = {
		"garment_id": "bad_pivot_pauldron",
		"bindSpace": "skeleton_local",
		"shifted_pivot": true,
	}
	var res: Dictionary = fitter.call("equip", actor, shifted, "HeavyArmor")
	_assert(not bool(res["ok"]) and str(res["reason"]) == "PivotMismatch", "shifted pivot must be rejected")
