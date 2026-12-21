extends SceneTree

## Live benchmark runner verification for Seat R02A (Blueprint section 3.6 M).
## Drives ReleaseBenchmark across Low/Med/High/Ultra tiers and repeated
## room/city enter/exit cycles with honest GPU timestamp handling & teardown.

const BENCH_SCRIPT = preload("res://scripts/release_benchmark.gd")

var _checks: int = 0
var _failures: Array[String] = []


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)


func _initialize() -> void:
	var bench: Node = BENCH_SCRIPT.new()
	get_root().add_child(bench)

	var res: Dictionary = bench.call("run_soak_suite", 3, {"host_measured": false, "gpu_timestamps_available": false})
	_check(bool(res.get("ok", false)), "run_soak_suite failed")
	_check(int(res.get("sample_count", 0)) == 12, "expected 4 tiers x 3 cycles = 12 samples")
	_check(bool(res.get("hardware_verified", true)) == false, "synthetic run must not claim hardware_verified")
	_check(str(res.get("status", "")) == "pending_host_rtx30_measurement", "status must be pending_host_rtx30_measurement")

	var samples: Array = res.get("samples", [])
	for s_any in samples:
		var s: Dictionary = s_any
		_check(str(s.get("gpu_ms", "")) == "unknown", "unavailable GPU timestamp must stay unknown")
		_check(int(s.get("sim_hz", 0)) == 60, "sim_hz must stay locked at 60 across all tiers")

	bench.call("cleanup")
	get_root().remove_child(bench)
	bench.free()

	if _failures.is_empty():
		print("PASS live_r02a %d" % _checks)
		quit(0)
	else:
		for f in _failures:
			push_error("FAIL live_r02a: " + f)
		quit(1)
