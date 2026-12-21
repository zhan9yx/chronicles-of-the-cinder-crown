extends SceneTree

## Live trajectory replay across all 4 visual quality tiers for Seat 413A (Blueprint section 3.5 M):
## - Replays the same deterministic city route across Low, Med, High, Ultra
## - Verifies PerfCapture-shaped telemetry input + fallback explanation + zero ledger drift
## - Verifies StreamBudget + AccessibilityVideo live toggles and clean teardown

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

	var route_trace: Array = [
		{"step": 0, "zone": "Zone A", "water_m3": 1400, "gold": 500},
		{"step": 1, "zone": "Zone B", "water_m3": 1400, "gold": 475},
		{"step": 2, "zone": "Zone D", "water_m3": 1400, "gold": 475},
		{"step": 3, "zone": "Zone F", "water_m3": 1400, "gold": 475},
	]

	var baseline_digest: String = ""
	var prev_plan: Dictionary = {}

	for tier in ["Low", "Med", "High", "Ultra"]:
		var perf_payload: Dictionary = {
			"sections": {
				"frame_ms": {"p50": 11.2, "p95": 14.8, "max": 16.1},
				"gpu_ms": {"status": "unknown", "p95": null},
			}
		}
		var plan: Dictionary = qp.call("select", perf_payload, "vulkan", tier)
		_check(bool(plan.get("ok", false)), "live select failed for %s" % tier)
		_check(str(plan.get("measured_gpu_p95_ms", "")) == "unknown", "unknown GPU timestamp must stay unknown")

		var budget: Dictionary = sb.call("allocate_frame_budget", tier, 1200.0, 280.0)
		_check(bool(budget.get("ok", false)), "live allocate_frame_budget failed for %s" % tier)
		_check(bool(budget.get("lod0_starved", true)) == false, "LOD0 must stay protected on %s" % tier)

		var digest: String = QUALITY_SCRIPT.compute_sim_digest_invariant(route_trace, tier)
		if baseline_digest.is_empty():
			baseline_digest = digest
		else:
			_check(digest == baseline_digest, "ledger/domain digest drifted on tier %s" % tier)
			_check(
				QUALITY_SCRIPT.assert_sim_invariants_unchanged(prev_plan, plan),
				"sim invariants drifted on tier %s" % tier
			)
		prev_plan = plan

	# Live severe-spike step-down with honest fallback explanation
	qp.call("select", {"p95_frame_ms": 14.0}, "vulkan", "Ultra")
	var spike_plan: Dictionary = qp.call("select", {"p95_frame_ms": 24.5}, "vulkan", "Auto")
	_check(str(spike_plan.get("tier", "")) == "High", "severe spike should step down Ultra -> High")
	_check(str(spike_plan.get("fallback_explanation", "")).contains("LOD0 intact"), "fallback explanation must state LOD0 intact")

	# Live accessibility toggle mid-run
	var av_state: Dictionary = av.call("apply_options", {"reduced_camera_shake": true, "colorblind_lut_mode": "protanopia"})
	_check(bool(av_state.get("affects_gameplay_determinism", true)) == false, "live accessibility toggle must not affect determinism")

	# Clean teardown
	get_root().remove_child(av)
	av.free()
	get_root().remove_child(sb)
	sb.free()
	get_root().remove_child(qp)
	qp.free()

	if _failures.is_empty():
		print("PASS live_413a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL live_413a: " + f)
		quit(1)
