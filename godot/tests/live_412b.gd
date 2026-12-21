extends SceneTree

## Ticket 412B Live Acceptance Test (`M`).
## Runs PerfCapture.capture() with warmup stripping, verifies percentile outputs,
## ensures offline single-player net_ms == 0.0, verifies unavailable GPU timestamps
## stay "unknown" (never faked via 1000/FPS), and cleans up all nodes cleanly.

var _failed: bool = false
var _ran: bool = false
var _case_name: String = "412b"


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
		push_error("LIVE ASSERT FAILED [412b]: " + msg)
		_failed = true


func _run_live_suite() -> void:
	var perf: Node = (load("res://scripts/perf_capture.gd") as Script).new()

	var result: Dictionary = perf.call(
		"capture",
		"res://scenes/capital_slice.tscn",
		{
			"quality_tier": "High",
			"gpu_timestamps_available": false,
			"host_measured": false,
		},
		"harbor_to_acropolis",
		4,
		20
	)

	_assert(int(result["warmup"]) == 4, "warmup count preserved")
	_assert(int(result["sample_count"]) == 20, "warmup frames stripped leaving 20 active samples")
	_assert(not bool(result["host_measured"]), "synthetic headless run honestly marked host_measured=false")

	var sections: Dictionary = result["sections"]
	var frame_sec: Dictionary = sections["frame_ms"]
	_assert(str(frame_sec["status"]) == "ok", "frame_ms section status ok")
	_assert(float(frame_sec["p50"]) <= float(frame_sec["p95"]), "frame_ms p50 <= p95")
	_assert(float(frame_sec["p95"]) <= float(frame_sec["p99"]), "frame_ms p95 <= p99")
	_assert(float(frame_sec["p99"]) <= float(frame_sec["max"]), "frame_ms p99 <= max")

	var gpu_sec: Dictionary = sections["gpu_ms"]
	_assert(str(gpu_sec["status"]) == "unknown", "unavailable GPU timestamps marked unknown")

	var net_sec: Dictionary = sections["net_ms"]
	_assert(float(net_sec["max"]) == 0.0, "offline single-player net_ms must be 0.0")

	perf.free()
	if not _failed:
		print("PASS live_412b 4")
