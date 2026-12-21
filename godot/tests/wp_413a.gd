extends SceneTree

## Headless verification for Seat 413A (QualityPolicy, StreamBudget, AccessibilityVideo).
## Covers:
## - 4 runtime tiers (Low, Med, High, Ultra) on desktop NVIDIA RTX 30-series baseline
## - Bidirectional hysteresis preventing oscillation on borderline frame times
## - Manual lock override preventing automatic tier changes
## - Hard simulation invariant: identical sim_invariants and domain digest across all 4 tiers
## - StreamBudget VRAM residency and upload quota protecting authored LOD0
## - AccessibilityVideo toggles & clamping strictly decoupled from gameplay determinism

const QUALITY_SCRIPT = preload("res://scripts/quality_policy.gd")
const STREAM_SCRIPT = preload("res://scripts/stream_budget.gd")
const ACCESS_SCRIPT = preload("res://scripts/accessibility_video.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	var qp: Node = QUALITY_SCRIPT.new()
	var sb: Node = STREAM_SCRIPT.new()
	var av: Node = ACCESS_SCRIPT.new()
	get_root().add_child(qp)
	get_root().add_child(sb)
	get_root().add_child(av)

	# 1. Verify all 4 explicit tiers + monotonic visual budgets + identical sim invariants
	var plans: Dictionary = {}
	var trace: Array = [
		{"tick": 1, "fluid_mass": 1000, "actor_x_mm": 4500},
		{"tick": 2, "fluid_mass": 1000, "actor_x_mm": 4620},
		{"tick": 3, "fluid_mass": 1000, "actor_x_mm": 4740},
	]
	var digests: Array[String] = []

	for tier in ["Low", "Med", "High", "Ultra"]:
		var plan: Dictionary = qp.call("select", {"p95_frame_ms": 14.0}, "vulkan", tier)
		_check(bool(plan.get("ok", false)), "select failed for %s" % tier)
		_check(str(plan.get("tier", "")) == tier, "tier mismatch for %s" % tier)
		_check(str(plan.get("hardware_baseline", "")) == "desktop_rtx_30_series", "hardware_baseline mismatch")
		plans[tier] = plan
		digests.append(str(QUALITY_SCRIPT.compute_sim_digest_invariant(trace, tier)))

	_check(
		float((plans["Low"]["visual_budgets"] as Dictionary)["shadow_distance_m"])
		< float((plans["Ultra"]["visual_budgets"] as Dictionary)["shadow_distance_m"]),
		"Ultra shadow_distance_m must exceed Low"
	)
	_check(
		int((plans["Low"]["visual_budgets"] as Dictionary)["texture_residency_mb"])
		< int((plans["Ultra"]["visual_budgets"] as Dictionary)["texture_residency_mb"]),
		"Ultra texture_residency_mb must exceed Low"
	)

	for tier in ["Med", "High", "Ultra"]:
		_check(
			QUALITY_SCRIPT.assert_sim_invariants_unchanged(plans["Low"], plans[tier]),
			"sim invariants changed between Low and %s" % tier
		)
	_check(
		digests[0] == digests[1] and digests[1] == digests[2] and digests[2] == digests[3],
		"domain simulation digest must be byte-identical across all 4 quality tiers"
	)

	# 2. Bidirectional hysteresis: borderline oscillations (14.5 <-> 16.2 ms) must NOT thrash tier
	qp.call("select", {"p95_frame_ms": 14.0}, "vulkan", "High")
	var transitions: int = 0
	var prev_tier: String = "High"
	for sample_ms in [15.5, 16.1, 14.2, 16.5, 13.8, 16.0, 12.8, 15.9]:
		var p: Dictionary = qp.call("select", {"p95_frame_ms": sample_ms}, "vulkan", "Auto")
		var cur_tier: String = str(p.get("tier", ""))
		if cur_tier != prev_tier:
			transitions += 1
			prev_tier = cur_tier
	_check(transitions == 0, "borderline frame times must not thrash tier (transitions=%d)" % transitions)

	# Sustained over-budget (2 samples > 16.67ms) steps down High -> Med
	qp.call("select", {"p95_frame_ms": 18.2}, "vulkan", "Auto")
	var dropped: Dictionary = qp.call("select", {"p95_frame_ms": 18.5}, "vulkan", "Auto")
	_check(str(dropped.get("tier", "")) == "Med", "sustained over-budget must step down High -> Med")
	_check(str(dropped.get("transition_reason", "")) == "downgraded_over_budget", "expected downgraded_over_budget")

	# Sustained headroom (3 samples < 12.20ms) steps back up Med -> High
	qp.call("select", {"p95_frame_ms": 10.5}, "vulkan", "Auto")
	qp.call("select", {"p95_frame_ms": 10.8}, "vulkan", "Auto")
	var upgraded: Dictionary = qp.call("select", {"p95_frame_ms": 10.9}, "vulkan", "Auto")
	_check(str(upgraded.get("tier", "")) == "High", "sustained headroom must step up Med -> High")

	# 3. Manual lock override prevents automatic downgrade even on severe spike
	var lock_res: Dictionary = qp.call("set_manual_lock", "Ultra")
	_check(bool(lock_res.get("ok", false)), "set_manual_lock(Ultra) failed")
	var locked_plan: Dictionary = qp.call("select", {"p95_frame_ms": 28.0}, "vulkan", "Auto")
	_check(str(locked_plan.get("tier", "")) == "Ultra", "manual lock must hold Ultra even on 28ms spike")
	_check(bool(locked_plan.get("manual_lock", false)), "manual_lock flag must be true")
	qp.call("clear_manual_lock")

	# 4. StreamBudget protects authored LOD0 even under 98% VRAM pressure
	var high_pressure: Dictionary = sb.call("allocate_frame_budget", "Low", 1510.0, 320.0)
	_check(bool(high_pressure.get("ok", false)), "allocate_frame_budget failed")
	_check(str(high_pressure.get("throttle_level", "")) == "aggressive", "98% VRAM must trigger aggressive throttle")
	_check(float(high_pressure.get("lod0_protected_mb", 0.0)) >= 512.0, "LOD0 reserve floor must be >= 512 MB")
	_check(bool(high_pressure.get("lod0_starved", true)) == false, "LOD0 must never be starved")

	# 5. AccessibilityVideo toggles + clamping + zero gameplay determinism impact
	var av_out: Dictionary = av.call("apply_options", {
		"reduced_camera_shake": true,
		"flash_strobe_limiter": true,
		"high_contrast_ui": true,
		"silhouette_assist": true,
		"colorblind_lut_mode": "deuteranopia",
		"subtitle_scale": 3.5,
	})
	_check(bool(av_out.get("ok", false)), "apply_options failed")
	_check(str(av_out.get("colorblind_lut_mode", "")) == "deuteranopia", "colorblind mode mismatch")
	_check(is_equal_approx(float(av_out.get("subtitle_scale", 0.0)), 2.0), "subtitle_scale must clamp to 2.0")
	_check(bool(av_out.get("affects_gameplay_determinism", true)) == false, "accessibility must not affect determinism")

	# Clean teardown
	get_root().remove_child(av)
	av.free()
	get_root().remove_child(sb)
	sb.free()
	get_root().remove_child(qp)
	qp.free()

	if _failures.is_empty():
		print("PASS 413a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL 413a: " + f)
		quit(1)
