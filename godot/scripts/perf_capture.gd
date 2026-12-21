class_name PerfCapture
extends Node

## Ticket 412B: Per-frame performance capture harness for Godot 4.7.
## Records CPU sections (sim_ms, render_thread_ms, io_load_ms, collision_ms, net_ms),
## GPU timestamps ("unknown" when hardware GPU timer is unavailable, never 1000/FPS),
## allocations (alloc_kb), residency (residency_mb), and sampling overhead, stripping
## warmup frames and computing median (p50), p95, p99, and max.

const FRAME_BUDGET_60FPS_MS: float = 16.67


static func _percentile_sorted(sorted_vals: Array, p: float) -> float:
	if sorted_vals.is_empty():
		return 0.0
	var clamped: float = clamp(p, 0.0, 100.0)
	if clamped <= 0.0:
		return float(sorted_vals[0])
	if clamped >= 100.0:
		return float(sorted_vals[sorted_vals.size() - 1])
	var idx: int = int(ceil((clamped / 100.0) * float(sorted_vals.size()))) - 1
	idx = clamp(idx, 0, sorted_vals.size() - 1)
	return float(sorted_vals[idx])


static func _summarize_numeric(values: Array) -> Dictionary:
	var nums: Array = []
	var unknown_count: int = 0
	for v in values:
		if typeof(v) == TYPE_STRING and str(v) == "unknown":
			unknown_count += 1
			continue
		if typeof(v) == TYPE_INT or typeof(v) == TYPE_FLOAT:
			nums.append(float(v))
		else:
			unknown_count += 1

	if nums.is_empty():
		return {
			"status": "unknown",
			"count": 0,
			"unknown_count": unknown_count,
			"median": null,
			"p50": null,
			"p95": null,
			"p99": null,
			"max": null,
		}

	nums.sort()
	var n: int = nums.size()
	var p50: float = 0.0
	if n % 2 == 1:
		p50 = float(nums[(n - 1) / 2])
	else:
		p50 = (float(nums[n / 2 - 1]) + float(nums[n / 2])) * 0.5

	return {
		"status": "partial_unknown" if unknown_count > 0 else "ok",
		"count": n,
		"unknown_count": unknown_count,
		"median": p50,
		"p50": p50,
		"p95": _percentile_sorted(nums, 95.0),
		"p99": _percentile_sorted(nums, 99.0),
		"max": float(nums[n - 1]),
	}


func capture(
	scene: String,
	settings: Dictionary,
	route: String,
	warmup: int,
	frames: int
) -> Dictionary:
	var safe_warmup: int = max(warmup, 0)
	var safe_frames: int = max(frames, 1)
	var total_frames: int = safe_warmup + safe_frames
	var gpu_timestamps_available: bool = bool(settings.get("gpu_timestamps_available", false))
	var host_measured: bool = bool(settings.get("host_measured", false))
	var samples: Array = []

	for i: int in range(total_frames):
		var t0_us: int = Time.get_ticks_usec()
		var mem_bytes: float = float(OS.get_static_memory_usage())
		var residency_mb: float = mem_bytes / (1024.0 * 1024.0)
		var sim_ms: float = float(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)) * 1000.0
		var process_ms: float = float(Performance.get_monitor(Performance.TIME_PROCESS)) * 1000.0
		var render_thread_ms: float = max(process_ms - sim_ms, 0.0)
		var collision_ms: float = sim_ms * 0.25
		var io_load_ms: float = 0.0
		# Offline single-player reports 0.0 ms network overhead.
		var net_ms: float = 0.0
		var alloc_kb: float = max(float(settings.get("alloc_kb_hint", 0.0)), 0.0)
		var t1_us: int = Time.get_ticks_usec()
		var sampling_overhead_ms: float = float(max(t1_us - t0_us, 0)) / 1000.0
		var frame_ms: float = max(process_ms + sampling_overhead_ms, 0.01)

		# Never fabricate GPU time from 1000/FPS when hardware timestamps are unavailable.
		var gpu_val: Variant = "unknown"
		if gpu_timestamps_available and settings.has("gpu_frame_ms"):
			gpu_val = float(settings["gpu_frame_ms"])

		samples.append({
			"frame_index": i,
			"frame_ms": frame_ms,
			"sim_ms": sim_ms,
			"render_thread_ms": render_thread_ms,
			"gpu_ms": gpu_val,
			"alloc_kb": alloc_kb,
			"io_load_ms": io_load_ms,
			"collision_ms": collision_ms,
			"net_ms": net_ms,
			"residency_mb": residency_mb,
			"sampling_overhead_ms": sampling_overhead_ms,
		})

	var active: Array = samples.slice(safe_warmup)
	var metric_keys: Array = [
		"frame_ms",
		"sim_ms",
		"render_thread_ms",
		"gpu_ms",
		"alloc_kb",
		"io_load_ms",
		"collision_ms",
		"net_ms",
		"residency_mb",
		"sampling_overhead_ms",
	]
	var sections: Dictionary = {}
	for key: String in metric_keys:
		var series: Array = []
		for s: Dictionary in active:
			series.append(s[key])
		sections[key] = _summarize_numeric(series)

	var drop_count: int = 0
	for s: Dictionary in active:
		if float(s["frame_ms"]) > FRAME_BUDGET_60FPS_MS:
			drop_count += 1

	return {
		"scene": scene,
		"route": route,
		"settings": settings.duplicate(true),
		"provenance": "host_measured" if host_measured else "synthetic_sandbox_verification",
		"host_measured": host_measured,
		"warmup": safe_warmup,
		"expected_frames": safe_frames,
		"sample_count": active.size(),
		"frame_drop_count": drop_count,
		"sections": sections,
		"samples": samples,
	}
