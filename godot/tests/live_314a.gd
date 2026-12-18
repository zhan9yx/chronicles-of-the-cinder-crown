extends SceneTree

## Ticket 314A Live Acceptance Test (`M`).
## Supports `-- --case 314a`, exercises outfit_lab.tscn across tall/short/stout/lean profiles,
## runs 8-azimuth depth/ID probe on valid cloak+armor outfits & harbor_lantern_watchman counterexample,
## steps all 5 actions (walk/crouch/raise_arms/mount_ride/hit_react) + LOD0/1/2 switches + full unequip restore.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "314a"


func _initialize() -> void:
	var args: PackedStringArray = OS.get_cmdline_user_args()
	for i: int in range(args.size()):
		if args[i] == "--case" and i + 1 < args.size():
			_case_name = args[i + 1]


func _process(_delta: float) -> bool:
	if _ran:
		return false
	_ran = true
	_run_live_suite()
	if _failed:
		quit(1)
	else:
		quit(0)
	return false


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		push_error("LIVE ASSERT FAILED [314a]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var packed: PackedScene = load("res://scenes/outfit_lab.tscn")
	_assert(packed != null, "outfit_lab.tscn must load in live test")
	var lab: Node = packed.instantiate()
	var actor: Node = lab.get_node_or_null("TurntableRoot/AvatarRig")
	var fitter: Node = lab.get_node_or_null("WearableFitter")
	var probe: Node = lab.get_node_or_null("OutfitProbe")

	# 1. All 4 synthetic body profiles (tall/short/stout/lean) pass multi-azimuth probe
	for pid: String in ["tall", "short", "stout", "lean"]:
		actor.call("initialize_rig", pid)
		var fit: Dictionary = {
			"garment_id": "cloak_%s" % pid,
			"bindSpace": "skeleton_local",
			"slot": "cloak",
			"clearance_m": 0.056,
			"has_inner_shell": true,
			"declared_openings": ["neck_collar", "hem_vent"],
			"coverage_mask": {"CHEST_FRONT": 1.0, "CHEST_BACK": 1.0, "INNER_SHELL": 1.0},
		}
		var lease: Dictionary = fitter.call("equip", actor, fit, "OverDrape")
		var rep: Dictionary = probe.call("probe_actor", actor, lease, 8)
		_assert(bool(rep["ok"]) and int(rep["background_leak_count"]) == 0 and int(rep["clipping_count"]) == 0, "profile %s live probe must pass" % pid)
		fitter.call("unequip", actor, lease)

	# 2. Harbor Lantern Watchman counterexample rejected in live probe
	actor.call("initialize_rig", "standard")
	var bad_fit: Dictionary = probe.call("build_harbor_lantern_watchman_counterexample")
	var bad_lease: Dictionary = fitter.call("equip", actor, bad_fit, "OuterGarment")
	var bad_rep: Dictionary = probe.call("probe_actor", actor, bad_lease, 8)
	_assert(not bool(bad_rep["ok"]), "harbor_lantern_watchman must fail live probe")
	fitter.call("unequip", actor, bad_lease)

	# 3. Live 5-action soft-zone stepping + LOD0->1->2 bone index invariance
	var live_fit: Dictionary = {
		"garment_id": "live_warden_cloak",
		"bindSpace": "skeleton_local",
		"slot": "cloak",
		"clearance_m": 0.060,
		"has_inner_shell": true,
		"coverage_mask": {"CHEST_BACK": 1.0},
	}
	var live_lease: Dictionary = fitter.call("equip", actor, live_fit, "OverDrape")
	var idx_before: Dictionary = actor.call("get_bone_index_snapshot")
	for act: String in ["walk", "crouch", "raise_arms", "mount_ride", "hit_react"]:
		var st: Dictionary = fitter.call("step_lease_soft_zones", actor, live_lease, act, 0.5, 0.016, Vector3(0.2, 0.0, -1.1))
		_assert(bool(st["soft_zone_214_connected"]) and bool(st["pivots_intact"]), "live action %s ok" % act)
	actor.call("switch_lod", 1)
	actor.call("switch_lod", 2)
	var idx_after: Dictionary = actor.call("get_bone_index_snapshot")
	_assert(idx_before == idx_after, "live LOD switches must preserve bone index order")

	# 4. Full unequip restoration
	var un_res: Dictionary = fitter.call("unequip", actor, live_lease)
	_assert(bool(un_res["ok"]) and bool(actor.call("is_patch_visible", "CHEST_BACK")), "live unequip must restore CHEST_BACK")

	lab.free()
	if not _failed:
		print("PASS live_314a 4")
