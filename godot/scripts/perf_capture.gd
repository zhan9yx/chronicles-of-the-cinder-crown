class_name PerfCapture
extends Node

## Ticket 412B + M4-02: RTX 4060 / macOS Metal Performance Capture & Governance Harness.
##
## Capabilities:
## - Backward-compatible one-shot `capture(scene, settings, route, warmup, frames)`
##   preserving Ticket 412B section contracts (warmup stripping, median/p50/p95/p99/max,
##   offline net_ms == 0.0, unavailable GPU timestamps strictly "unknown").
## - Continuous session capture (`begin_session`, `record_frame`, `finish_session`)
##   with deterministic rolling ring buffers and continuous >33ms / >50ms spike attribution.
## - Single authoritative quality profile via `SeedQualityProfile` + RTX 4060 1080p High
##   pass-budget evaluation via `SeedPassBudgetModel`.
## - Strict CPU / GPU timing separation (NEVER adds CPU + GPU as total frame time).
## - Structured JSON receipt export (`export_receipt_json`) and schema validation
##   (`validate_receipt`) compatible with Windows RTX 4060 and macOS Metal captures.
## - Allocates 0 child Nodes and 0 RIDs (0 orphan leaks on cleanup/free).

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")
const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")
const SpikeAttributorScript = preload("res://scripts/performance/spike_attributor.gd")
const TelemetryCollectorScript = preload("res://scripts/performance/perf_telemetry_collector.gd")

const FRAME_BUDGET_60FPS_MS: float = 16.67
const RECEIPT_SCHEMA_VERSION: String = "seed_perf_receipt_m4_02_v1"

var _spike_attributor: SpikeAttributorScript = SpikeAttributorScript.new()
var _session_active: bool = false
var _session_config: Dictionary = {}
var _session_frame_index: int = 0
var _session_warmup: int = 0
var _session_samples: Array[Dictionary] = []
var _session_pass_samples: Dictionary = {}
var _last_receipt: Dictionary = {}
var _bound_scene_root: Node = null
var _bound_viewport: Viewport = null


func _exit_tree() -> void:
	cleanup()


func cleanup() -> void:
	_session_active = false
	_session_config.clear()
	_session_frame_index = 0
	_session_warmup = 0
	_session_samples.clear()
	_session_pass_samples.clear()
	_last_receipt.clear()
	_bound_scene_root = null
	_bound_viewport = null
	if _spike_attributor != null:
		_spike_attributor.reset()


func bind_capture_targets(scene_root: Node = null, viewport: Viewport = null) -> void:
	_bound_scene_root = scene_root
	_bound_viewport = viewport


func get_spike_attributor() -> SpikeAttributorScript:
	return _spike_attributor


func get_last_receipt() -> Dictionary:
	return _last_receipt.duplicate(true)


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
	return PassBudgetModelScript.summarize_series(values)


# ============================================================================
# Continuous Session Capture API (for live / tour / M4-06 instrumentation)
# ============================================================================

func begin_session(config: Dictionary = {}) -> Dictionary:
	_spike_attributor.configure(
		int(config.get("ring_capacity", SpikeAttributorScript.DEFAULT_FRAME_RING_CAPACITY)),
		int(config.get("spike_log_capacity", SpikeAttributorScript.DEFAULT_SPIKE_LOG_CAPACITY))
	)
	_session_active = true
	_session_frame_index = 0
	_session_warmup = maxi(0, int(config.get("warmup", 0)))
	_session_samples.clear()
	_session_pass_samples.clear()
	_session_config = config.duplicate(true)
	_session_config["quality_tier"] = QualityProfileScript.normalize_quality_tier(
		str(config.get("quality_tier", QualityProfileScript.TARGET_TIER))
	)
	if config.has("scene_root") and config["scene_root"] is Node:
		_bound_scene_root = config["scene_root"] as Node
	if config.has("viewport") and config["viewport"] is Viewport:
		_bound_viewport = config["viewport"] as Viewport
	return {
		"ok": true,
		"session_active": true,
		"quality_tier": _session_config["quality_tier"],
		"warmup": _session_warmup,
	}


func record_frame(frame_data: Dictionary) -> Dictionary:
	if not _session_active:
		begin_session({})
	var idx: int = _session_frame_index
	_session_frame_index += 1

	var cpu_ms: float = maxf(0.0, float(frame_data.get("cpu_frame_ms", frame_data.get("frame_ms", 0.0))))
	var proc_ms: float = float(frame_data.get("process_ms", cpu_ms))
	var gpu_raw: Variant = frame_data.get("gpu_frame_ms", frame_data.get("gpu_ms", "unknown"))
	var gpu_val: Variant = "unknown"
	if (typeof(gpu_raw) == TYPE_INT or typeof(gpu_raw) == TYPE_FLOAT) and is_finite(float(gpu_raw)) and float(gpu_raw) >= 0.0:
		gpu_val = snappedf(float(gpu_raw), 0.001)

	var pipelined: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(cpu_ms, gpu_val)
	var sample: Dictionary = {
		"frame_index": idx,
		"frame_ms": snappedf(cpu_ms, 0.001),
		"cpu_frame_ms": snappedf(cpu_ms, 0.001),
		"process_ms": snappedf(maxf(0.0, proc_ms), 0.001),
		"sim_ms": snappedf(maxf(0.0, float(frame_data.get("sim_ms", 0.0))), 0.001),
		"render_thread_ms": snappedf(maxf(0.0, float(frame_data.get("render_thread_ms", 0.0))), 0.001),
		"gpu_ms": gpu_val,
		"effective_frame_ms": pipelined["effective_frame_ms"],
		"alloc_kb": snappedf(maxf(0.0, float(frame_data.get("alloc_kb", 0.0))), 0.001),
		"io_load_ms": snappedf(maxf(0.0, float(frame_data.get("io_load_ms", 0.0))), 0.001),
		"collision_ms": snappedf(maxf(0.0, float(frame_data.get("collision_ms", 0.0))), 0.001),
		"net_ms": snappedf(maxf(0.0, float(frame_data.get("net_ms", 0.0))), 0.001),
		"residency_mb": snappedf(maxf(0.0, float(frame_data.get("residency_mb", float(OS.get_static_memory_usage()) / (1024.0 * 1024.0)))), 0.01),
		"sampling_overhead_ms": snappedf(maxf(0.0, float(frame_data.get("sampling_overhead_ms", 0.0))), 0.001),
	}
	_session_samples.append(sample)

	if idx < _session_warmup:
		return {"warmup": true, "frame_index": idx, "spike": {}}

	var subsystems: Dictionary = frame_data.get("subsystems_ms", {}) as Dictionary
	var context: Dictionary = {
		"quality_tier": str(_session_config.get("quality_tier", "High")),
		"route": str(_session_config.get("route", "")),
	}
	if frame_data.has("district"):
		context["district"] = str(frame_data["district"])
	var spike: Dictionary = _spike_attributor.record_frame(idx, cpu_ms, gpu_val, subsystems, context, proc_ms)

	if frame_data.has("pass_timings_ms") and frame_data["pass_timings_ms"] is Dictionary:
		var norm_p: Dictionary = PassBudgetModelScript.normalize_pass_timings(frame_data["pass_timings_ms"] as Dictionary)
		for pk: String in norm_p.keys():
			if not _session_pass_samples.has(pk):
				_session_pass_samples[pk] = []
			(_session_pass_samples[pk] as Array).append(float(norm_p[pk]))

	return {
		"warmup": false,
		"frame_index": idx,
		"effective_frame_ms": pipelined["effective_frame_ms"],
		"spike": spike,
	}


func finish_session(extra_overrides: Dictionary = {}) -> Dictionary:
	var cfg: Dictionary = _session_config.duplicate(true)
	for k: Variant in extra_overrides.keys():
		cfg[k] = extra_overrides[k]
	var active: Array[Dictionary] = []
	if _session_warmup < _session_samples.size():
		for i: int in range(_session_warmup, _session_samples.size()):
			active.append(_session_samples[i])

	var pass_p95: Dictionary = {}
	for pk: String in _session_pass_samples.keys():
		var s: Dictionary = PassBudgetModelScript.summarize_series(_session_pass_samples[pk] as Array)
		if s.get("p95", null) != null:
			pass_p95[pk] = float(s["p95"])
	if cfg.has("pass_timings_ms") and cfg["pass_timings_ms"] is Dictionary:
		var ov_p: Dictionary = PassBudgetModelScript.normalize_pass_timings(cfg["pass_timings_ms"] as Dictionary)
		for pk: String in ov_p.keys():
			pass_p95[pk] = float(ov_p[pk])

	var receipt: Dictionary = _build_receipt(
		str(cfg.get("scene", "")),
		cfg,
		str(cfg.get("route", "")),
		_session_warmup,
		maxi(1, active.size()),
		_session_samples,
		active,
		pass_p95
	)
	_session_active = false
	_last_receipt = receipt.duplicate(true)
	return receipt


# ============================================================================
# One-Shot Capture API (Backward-Compatible with Ticket 412B + Full M4-02 Receipt)
# ============================================================================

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
	var tier: String = QualityProfileScript.normalize_quality_tier(str(settings.get("quality_tier", "High")))

	var device_overrides: Dictionary = settings.get("device_overrides", {}) as Dictionary
	var device_profile: Dictionary = TelemetryCollectorScript.collect_device_profile(device_overrides)
	var vp: Viewport = _resolve_viewport(settings)

	_spike_attributor.configure(
		maxi(total_frames, SpikeAttributorScript.DEFAULT_FRAME_RING_CAPACITY),
		int(settings.get("spike_log_capacity", SpikeAttributorScript.DEFAULT_SPIKE_LOG_CAPACITY))
	)

	var trace: Array = settings.get("frame_trace", []) as Array
	var samples: Array[Dictionary] = []
	var pass_series: Dictionary = {}

	for i: int in range(total_frames):
		var t0_us: int = Time.get_ticks_usec()
		var trace_item: Dictionary = trace[i] as Dictionary if (i < trace.size() and trace[i] is Dictionary) else {}

		var mem_bytes: float = float(OS.get_static_memory_usage())
		var residency_mb: float = float(trace_item.get("residency_mb", mem_bytes / (1024.0 * 1024.0)))
		var sim_ms: float = float(trace_item.get("sim_ms", float(Performance.get_monitor(Performance.TIME_PHYSICS_PROCESS)) * 1000.0))
		var process_ms: float = float(trace_item.get("process_ms", float(Performance.get_monitor(Performance.TIME_PROCESS)) * 1000.0))
		var render_thread_ms: float = float(trace_item.get("render_thread_ms", maxf(process_ms - sim_ms, 0.0)))
		var collision_ms: float = float(trace_item.get("collision_ms", sim_ms * 0.25))
		var io_load_ms: float = float(trace_item.get("io_load_ms", 0.0))
		# Offline single-player reports 0.0 ms network overhead unless explicitly supplied.
		var net_ms: float = float(trace_item.get("net_ms", 0.0))
		var alloc_kb: float = maxf(float(trace_item.get("alloc_kb", settings.get("alloc_kb_hint", 0.0))), 0.0)
		var t1_us: int = Time.get_ticks_usec()
		var sampling_overhead_ms: float = float(maxi(t1_us - t0_us, 0)) / 1000.0

		var cpu_frame_ms: float = maxf(process_ms + sampling_overhead_ms, 0.01)
		if trace_item.has("cpu_frame_ms"):
			cpu_frame_ms = maxf(float(trace_item["cpu_frame_ms"]), 0.01)
		elif trace_item.has("frame_ms"):
			cpu_frame_ms = maxf(float(trace_item["frame_ms"]), 0.01)

		# Never fabricate GPU time from 1000/FPS when hardware timestamps are unavailable.
		var gpu_val: Variant = "unknown"
		if trace_item.has("gpu_frame_ms") or trace_item.has("gpu_ms"):
			var tg: Variant = trace_item.get("gpu_frame_ms", trace_item.get("gpu_ms", "unknown"))
			if gpu_timestamps_available and (typeof(tg) == TYPE_INT or typeof(tg) == TYPE_FLOAT) and is_finite(float(tg)) and float(tg) >= 0.0:
				gpu_val = snappedf(float(tg), 0.001)
		elif gpu_timestamps_available:
			if settings.has("gpu_frame_ms"):
				gpu_val = snappedf(maxf(0.0, float(settings["gpu_frame_ms"])), 0.001)
			else:
				gpu_val = TelemetryCollectorScript.probe_native_gpu_frame_ms(vp, device_profile)

		var pipelined: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(cpu_frame_ms, gpu_val)
		var sample: Dictionary = {
			"frame_index": i,
			"frame_ms": snappedf(cpu_frame_ms, 0.001),
			"cpu_frame_ms": snappedf(cpu_frame_ms, 0.001),
			"process_ms": snappedf(maxf(0.0, process_ms), 0.001),
			"sim_ms": snappedf(maxf(0.0, sim_ms), 0.001),
			"render_thread_ms": snappedf(maxf(0.0, render_thread_ms), 0.001),
			"gpu_ms": gpu_val,
			"effective_frame_ms": pipelined["effective_frame_ms"],
			"alloc_kb": snappedf(alloc_kb, 0.001),
			"io_load_ms": snappedf(maxf(0.0, io_load_ms), 0.001),
			"collision_ms": snappedf(maxf(0.0, collision_ms), 0.001),
			"net_ms": snappedf(maxf(0.0, net_ms), 0.001),
			"residency_mb": snappedf(maxf(0.0, residency_mb), 0.01),
			"sampling_overhead_ms": snappedf(sampling_overhead_ms, 0.001),
		}
		samples.append(sample)

		if i >= safe_warmup:
			var sub_map: Dictionary = trace_item.get("subsystems_ms", {}) as Dictionary
			if sub_map.is_empty() and io_load_ms > 0.0:
				sub_map = {"asset_hydration": io_load_ms}
			_spike_attributor.record_frame(
				i,
				cpu_frame_ms,
				gpu_val,
				sub_map,
				{"quality_tier": tier, "route": route},
				process_ms
			)
			if trace_item.has("pass_timings_ms") and trace_item["pass_timings_ms"] is Dictionary:
				var np: Dictionary = PassBudgetModelScript.normalize_pass_timings(trace_item["pass_timings_ms"] as Dictionary)
				for pk: String in np.keys():
					if not pass_series.has(pk):
						pass_series[pk] = []
					(pass_series[pk] as Array).append(float(np[pk]))

	var active: Array[Dictionary] = []
	for j: int in range(safe_warmup, samples.size()):
		active.append(samples[j])

	var pass_timings_p95: Dictionary = {}
	for pk: String in pass_series.keys():
		var ps: Dictionary = PassBudgetModelScript.summarize_series(pass_series[pk] as Array)
		if ps.get("p95", null) != null:
			pass_timings_p95[pk] = float(ps["p95"])
	if settings.has("pass_timings_ms") and settings["pass_timings_ms"] is Dictionary:
		var sp_norm: Dictionary = PassBudgetModelScript.normalize_pass_timings(settings["pass_timings_ms"] as Dictionary)
		for pk: String in sp_norm.keys():
			pass_timings_p95[pk] = float(sp_norm[pk])

	var receipt: Dictionary = _build_receipt(
		scene,
		settings,
		route,
		safe_warmup,
		safe_frames,
		samples,
		active,
		pass_timings_p95
	)
	_last_receipt = receipt.duplicate(true)
	return receipt


## Serializes a PerfCapture receipt to clean JSON (optionally writing to disk).
func export_receipt_json(out_path: String = "", receipt_in: Dictionary = {}, pretty: bool = true) -> Dictionary:
	var receipt: Dictionary = receipt_in if not receipt_in.is_empty() else _last_receipt
	if receipt.is_empty():
		return {"ok": false, "error": "no_receipt_available"}
	var json_safe: Variant = _to_json_safe(receipt)
	var json_text: String = JSON.stringify(json_safe, "  " if pretty else "")
	var wrote_file: bool = false
	var resolved_path: String = ""

	var clean_path: String = out_path.strip_edges()
	if not clean_path.is_empty():
		resolved_path = (
			ProjectSettings.globalize_path(clean_path)
			if (clean_path.begins_with("res://") or clean_path.begins_with("user://"))
			else clean_path
		)
		var base_dir: String = resolved_path.get_base_dir()
		if not base_dir.is_empty():
			DirAccess.make_dir_recursive_absolute(base_dir)
		var f: FileAccess = FileAccess.open(resolved_path, FileAccess.WRITE)
		if f == null:
			return {
				"ok": false,
				"error": "file_open_failed:%d" % FileAccess.get_open_error(),
				"path": resolved_path,
				"json": json_text,
			}
		f.store_string(json_text)
		f.close()
		wrote_file = true

	return {
		"ok": true,
		"wrote_file": wrote_file,
		"path": resolved_path,
		"bytes": json_text.to_utf8_buffer().size(),
		"json": json_text,
		"validation": validate_receipt(receipt),
	}


## Validates receipt schema completeness, JSON serialization, and strict CPU/GPU non-summation.
static func validate_receipt(receipt: Dictionary) -> Dictionary:
	var errors: Array[String] = []
	var required_keys: Array[String] = [
		"receipt_schema",
		"quality_tier",
		"device",
		"resolution",
		"timing_separation_policy",
		"cpu",
		"gpu",
		"effective_frame",
		"pass_budgets",
		"spikes",
		"render_stats",
		"pass_verdict",
		"sections",
	]
	for k: String in required_keys:
		if not receipt.has(k):
			errors.append("missing_key:%s" % k)

	if str(receipt.get("timing_separation_policy", "")) != PassBudgetModelScript.TIMING_SEPARATION_POLICY:
		errors.append("invalid_timing_separation_policy")

	var eff: Dictionary = receipt.get("effective_frame", {}) as Dictionary
	if bool(eff.get("cpu_gpu_summed", true)):
		errors.append("cpu_gpu_summed_flag_must_be_false")

	var cpu_frame: Dictionary = (receipt.get("cpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary
	var gpu_frame: Dictionary = (receipt.get("gpu", {}) as Dictionary).get("frame_ms", {}) as Dictionary
	if cpu_frame.get("p95", null) != null and gpu_frame.get("p95", null) != null and eff.get("p95_ms", null) != null:
		var sum_guard: Dictionary = PassBudgetModelScript.validate_no_cpu_gpu_summation(
			float(cpu_frame["p95"]),
			float(gpu_frame["p95"]),
			float(eff["p95_ms"])
		)
		if not bool(sum_guard.get("ok", false)):
			errors.append("cpu_gpu_summation_violation")

	var verdict: String = str(receipt.get("pass_verdict", ""))
	if not ["pass", "pass_cpu_only_gpu_unverified", "warn", "fail"].has(verdict):
		errors.append("invalid_pass_verdict:%s" % verdict)

	var serialized: String = JSON.stringify(_to_json_safe(receipt))
	var parsed: Variant = JSON.parse_string(serialized)
	if not (parsed is Dictionary):
		errors.append("json_roundtrip_failed")

	return {
		"ok": errors.is_empty(),
		"errors": errors,
	}


# ============================================================================
# Internal Receipt Assembly
# ============================================================================

func _build_receipt(
	scene: String,
	settings: Dictionary,
	route: String,
	safe_warmup: int,
	safe_frames: int,
	all_samples: Array[Dictionary],
	active_samples: Array[Dictionary],
	pass_timings_ms: Dictionary
) -> Dictionary:
	var host_measured: bool = bool(settings.get("host_measured", false))
	var tier: String = QualityProfileScript.normalize_quality_tier(str(settings.get("quality_tier", "High")))
	var device_overrides: Dictionary = settings.get("device_overrides", {}) as Dictionary
	var device_profile: Dictionary = TelemetryCollectorScript.collect_device_profile(device_overrides)
	var vp: Viewport = _resolve_viewport(settings)
	var resolution_info: Dictionary = TelemetryCollectorScript.collect_resolution_and_scaling(tier, vp, settings)
	var platform_profile: String = QualityProfileScript.normalize_platform_profile(str(settings.get("platform_profile", "")))
	if platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		var vp_res: Array = resolution_info.get("viewport_resolution", [1920, 1080]) as Array
		var vp_sz := Vector2i(int(vp_res[0]), int(vp_res[1]))
		var scale_in: float = float(resolution_info.get("scaling_3d_scale", 1.0))
		var use_synthetic_vp_size: bool = settings.has("viewport_width") or settings.has("viewport_height") or vp == null
		if not settings.has("scaling_3d_scale") and use_synthetic_vp_size:
			var rplan: Dictionary = QualityProfileScript.compute_retina_3d_scaling_plan(vp_sz, tier, {
				"platform_profile": platform_profile,
				"force_native": bool(settings.get("force_native", false)),
			})
			scale_in = float(rplan["scaling_3d_scale"])
		var mac_aa: Dictionary = QualityProfileScript.resolve_aa_contract(tier, scale_in, {
			"platform_profile": platform_profile,
		})
		var eff_scale: float = float(mac_aa["scaling_3d_scale"])
		var int_w: int = maxi(1, int(round(float(vp_sz.x) * eff_scale)))
		var int_h: int = maxi(1, int(round(float(vp_sz.y) * eff_scale)))
		resolution_info["internal_resolution"] = [int_w, int_h]
		resolution_info["scaling_3d_scale"] = snappedf(eff_scale, 0.001)
		if not settings.has("scaling_mode"):
			resolution_info["scaling_mode"] = str(mac_aa["scaling_3d_mode_name"])
		resolution_info["is_native_resolution"] = bool(mac_aa["is_native_resolution"])
		resolution_info["aa_mode"] = str(mac_aa["aa_mode"])
		resolution_info["use_taa"] = bool(mac_aa["use_taa"])
		resolution_info["fsr2_enabled"] = bool(mac_aa["fsr2_enabled"])
		resolution_info["metalfx_enabled"] = bool(mac_aa["metalfx_enabled"])
		resolution_info["msaa_3d"] = int(mac_aa["msaa_3d"])
		resolution_info["double_temporal_aa"] = bool(mac_aa["double_temporal_aa"])
		resolution_info["ui_2d_native_retina"] = true
		var vp_px: int = maxi(1, vp_sz.x * vp_sz.y)
		var eff_px: int = maxi(1, int_w * int_h)
		resolution_info["pixel_fill_reduction_ratio"] = snappedf(float(vp_px) / float(eff_px), 0.01)

	var metric_keys: Array[String] = [
		"frame_ms",
		"process_ms",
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
		for s: Dictionary in active_samples:
			series.append(s.get(key, "unknown"))
		sections[key] = _summarize_numeric(series)

	var cpu_frame_stats: Dictionary = sections["frame_ms"] as Dictionary
	var cpu_process_stats: Dictionary = sections["process_ms"] as Dictionary
	var gpu_frame_stats: Dictionary = sections["gpu_ms"] as Dictionary

	var render_overrides: Dictionary = settings.get("render_stats_overrides", {}) as Dictionary
	var engine_stats: Dictionary = TelemetryCollectorScript.collect_engine_render_and_vram_stats(device_profile, render_overrides)
	var scene_root: Node = _resolve_scene_root(settings)
	var scene_stats: Dictionary = TelemetryCollectorScript.collect_scene_multimesh_and_visibility_stats(scene_root)

	var geom_overrides: Dictionary = settings.get("geometry_stats", {}) as Dictionary
	var sp_tris: int = int(geom_overrides.get("surface_patch_triangles", scene_stats["surface_patch_triangles"]))
	var hz_tris: int = int(geom_overrides.get("horizon_triangles", scene_stats["horizon_triangles"]))
	var active_tris: int = int(geom_overrides.get("active_triangles", engine_stats["primitives"]))
	var draw_calls: int = int(geom_overrides.get("draw_calls", engine_stats["draw_calls"]))
	var geometry_eval_input: Dictionary = {
		"surface_patch_triangles": sp_tris,
		"horizon_triangles": hz_tris,
		"active_triangles": active_tris,
		"draw_calls": draw_calls,
	}

	var spike_summary: Dictionary = _spike_attributor.get_spike_summary()
	var gpu_verified_flag: bool = bool(settings.get(
		"hardware_gpu_verified",
		bool(device_profile["hardware_gpu_timing_capable"]) or (host_measured and bool(settings.get("gpu_timestamps_available", false)))
	))

	var eval_opts: Dictionary = {
		"cpu_process_stats": cpu_process_stats,
		"hardware_gpu_verified": gpu_verified_flag,
		"scaling_3d_scale": float(resolution_info["scaling_3d_scale"]),
		"platform_profile": platform_profile,
	}
	var budget_eval: Dictionary = PassBudgetModelScript.evaluate_frame_budgets(
		tier,
		cpu_frame_stats,
		gpu_frame_stats,
		pass_timings_ms,
		geometry_eval_input,
		spike_summary,
		eval_opts
	)
	var tier_budget: Dictionary = PassBudgetModelScript.get_tier_budget(tier, eval_opts)

	var vp_res_arr: Array = resolution_info.get("viewport_resolution", [1920, 1080]) as Array
	var macos_metal_diag: Dictionary = {}
	if str(device_profile.get("platform_class", "")) == "macos_metal" or platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON:
		var mfx_spatial: int = QualityProfileScript.get_metalfx_spatial_scaling_mode()
		macos_metal_diag = {
			"native_metal_driver": str(ProjectSettings.get_setting("rendering/rendering_device/driver.macos", "")) == "metal",
			"metalfx_spatial_available": mfx_spatial != int(Viewport.SCALING_3D_MODE_BILINEAR),
			"platform_profile_active": platform_profile,
			"recommended_retina_plan": QualityProfileScript.compute_retina_3d_scaling_plan(
				Vector2i(int(vp_res_arr[0]), int(vp_res_arr[1])),
				tier,
				{"platform_profile": QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON}
			),
		}

	var drop_count: int = 0
	for s: Dictionary in active_samples:
		if float(s.get("effective_frame_ms", s.get("frame_ms", 0.0))) > FRAME_BUDGET_60FPS_MS:
			drop_count += 1

	var sanitized_settings: Dictionary = _to_json_safe(settings) as Dictionary
	var render_stats: Dictionary = {
		"draw_calls": draw_calls,
		"primitives": int(engine_stats["primitives"]),
		"objects_in_frame": int(engine_stats["objects_in_frame"]),
		"vram_used_mb": float(engine_stats["vram_used_mb"]),
		"texture_mem_mb": float(engine_stats["texture_mem_mb"]),
		"buffer_mem_mb": float(engine_stats["buffer_mem_mb"]),
		"static_memory_mb": float(engine_stats["static_memory_mb"]),
		"orphan_nodes": int(engine_stats["orphan_nodes"]),
		"multimesh": {
			"nodes": int(geom_overrides.get("multimesh_nodes", scene_stats["multimesh_nodes"])),
			"total_instances": int(geom_overrides.get("multimesh_total_instances", scene_stats["multimesh_total_instances"])),
			"visible_instances": int(geom_overrides.get("multimesh_visible_instances", scene_stats["multimesh_visible_instances"])),
		},
		"visibility_range": {
			"configured_nodes": int(geom_overrides.get("visibility_range_configured_nodes", scene_stats["visibility_range_configured_nodes"])),
			"fade_enabled_nodes": int(geom_overrides.get("visibility_range_fade_enabled_nodes", scene_stats["visibility_range_fade_enabled_nodes"])),
			"min_end_m": float(scene_stats["min_visibility_range_end_m"]),
			"max_end_m": float(scene_stats["max_visibility_range_end_m"]),
		},
		"geometry_budgets": {
			"surface_patch_triangles": sp_tris,
			"surface_patch_cap": int(tier_budget["surface_patch_triangle_cap"]),
			"horizon_triangles": hz_tris,
			"horizon_baseline": int(tier_budget["horizon_triangle_baseline"]),
			"active_triangles": active_tris,
			"max_active_triangles_budget": int(tier_budget["max_active_triangles_budget"]),
			"max_draw_calls_budget": int(tier_budget["max_draw_calls_budget"]),
		},
	}

	return {
		# Ticket 412B backward-compatible fields
		"scene": scene,
		"route": route,
		"settings": sanitized_settings,
		"provenance": "host_measured" if host_measured else "synthetic_sandbox_verification",
		"host_measured": host_measured,
		"warmup": safe_warmup,
		"expected_frames": safe_frames,
		"sample_count": active_samples.size(),
		"frame_drop_count": drop_count,
		"sections": sections,
		"samples": all_samples,
		# M4-02 RTX 4060 / macOS Metal structured receipt fields
		"receipt_schema": RECEIPT_SCHEMA_VERSION,
		"captured_at_utc": Time.get_datetime_string_from_system(true, true),
		"quality_tier": tier,
		"platform_profile": platform_profile,
		"quality_profile_schema": QualityProfileScript.SCHEMA_VERSION,
		"timing_separation_policy": PassBudgetModelScript.TIMING_SEPARATION_POLICY,
		"device": device_profile,
		"resolution": resolution_info,
		"macos_metal_diagnostics": macos_metal_diag,
		"cpu": {
			"frame_ms": cpu_frame_stats.duplicate(true),
			"process_ms": cpu_process_stats.duplicate(true),
		},
		"gpu": {
			"frame_ms": gpu_frame_stats.duplicate(true),
			"verified": bool(budget_eval["gpu_verified"]),
		},
		"effective_frame": (budget_eval["effective_frame"] as Dictionary).duplicate(true),
		"pass_budgets": {
			"tier_passes_ms": (tier_budget["passes_ms"] as Dictionary).duplicate(true),
			"active_passes_budget_ms": float(tier_budget["active_passes_budget_ms"]),
			"headroom_margin_ms": float(tier_budget["headroom_margin_ms"]),
			"total_pass_budget_ms": float(tier_budget["total_pass_budget_ms"]),
			"breakdown": (budget_eval["pass_breakdown"] as Dictionary).duplicate(true),
			"overruns": (budget_eval["pass_overruns"] as Array).duplicate(),
			"measured_active_passes_sum_ms": budget_eval["measured_active_passes_sum_ms"],
			"remaining_headroom_ms": budget_eval["remaining_headroom_ms"],
		},
		"spikes": spike_summary,
		"render_stats": render_stats,
		"budget_evaluation": budget_eval,
		"pass_verdict": str(budget_eval["pass_verdict"]),
		"verdict_reasons": (budget_eval["verdict_reasons"] as Array).duplicate(),
	}


func _resolve_viewport(settings: Dictionary) -> Viewport:
	if settings.has("viewport") and settings["viewport"] is Viewport and is_instance_valid(settings["viewport"]):
		return settings["viewport"] as Viewport
	if _bound_viewport != null and is_instance_valid(_bound_viewport):
		return _bound_viewport
	if is_inside_tree():
		return get_viewport()
	return null


func _resolve_scene_root(settings: Dictionary) -> Node:
	if settings.has("scene_root") and settings["scene_root"] is Node and is_instance_valid(settings["scene_root"]):
		return settings["scene_root"] as Node
	if _bound_scene_root != null and is_instance_valid(_bound_scene_root):
		return _bound_scene_root
	return null


static func _to_json_safe(v: Variant) -> Variant:
	if v == null or v is bool or v is int or v is String:
		return v
	if v is float:
		var fv: float = float(v)
		return fv if is_finite(fv) else 0.0
	if v is StringName:
		return str(v)
	if v is Vector2:
		var v2: Vector2 = v as Vector2
		return [v2.x, v2.y]
	if v is Vector2i:
		var v2i: Vector2i = v as Vector2i
		return [v2i.x, v2i.y]
	if v is Vector3:
		var v3: Vector3 = v as Vector3
		return [v3.x, v3.y, v3.z]
	if v is Array:
		var out_a: Array = []
		for item: Variant in (v as Array):
			out_a.append(_to_json_safe(item))
		return out_a
	if v is Dictionary:
		var out_d: Dictionary = {}
		for k: Variant in (v as Dictionary).keys():
			var val: Variant = (v as Dictionary)[k]
			if val is Object:
				continue
			out_d[str(k)] = _to_json_safe(val)
		return out_d
	if v is Object:
		return str(v)
	return str(v)
