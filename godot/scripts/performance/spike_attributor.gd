class_name SeedSpikeAttributor
extends RefCounted

## M4-02: Continuous Frame-Spike Attribution (`> 33ms` & `> 50ms`).
##
## Features:
## - Deterministic pre-allocated rolling ring buffers for separate CPU frame time,
##   main-thread `_process` time, and hardware GPU frame time (zero per-frame heap
##   allocations on nominal frames; NEVER sums CPU + GPU!).
## - Exact P50 / P95 / P99 / max / mean statistics computed strictly separately for
##   CPU and GPU domains.
## - Structured subsystem attribution for every frame exceeding 33.0 ms and 50.0 ms:
##     1. terrain_chunk_upload
##     2. surface_patch_build
##     3. asset_hydration
##     4. npc_crowd_lod
##     5. fluid_fracture_sync
##     6. shader_gi_update
##     7. unhandled_external_stall
## - Pure `RefCounted`: allocates 0 Nodes and 0 RIDs.

const PassBudgetModelScript = preload("res://scripts/performance/pass_budget_model.gd")

const SCHEMA_VERSION: String = "seed_spike_attributor_m4_02_v1"
const SPIKE_THRESHOLD_33MS: float = 33.0
const SPIKE_THRESHOLD_50MS: float = 50.0
const DEFAULT_FRAME_RING_CAPACITY: int = 360
const DEFAULT_SPIKE_LOG_CAPACITY: int = 128

const SUBSYSTEM_TERRAIN_CHUNK_UPLOAD: String = "terrain_chunk_upload"
const SUBSYSTEM_SURFACE_PATCH_BUILD: String = "surface_patch_build"
const SUBSYSTEM_ASSET_HYDRATION: String = "asset_hydration"
const SUBSYSTEM_NPC_CROWD_LOD: String = "npc_crowd_lod"
const SUBSYSTEM_FLUID_FRACTURE_SYNC: String = "fluid_fracture_sync"
const SUBSYSTEM_SHADER_GI_UPDATE: String = "shader_gi_update"
const SUBSYSTEM_UNHANDLED_EXTERNAL_STALL: String = "unhandled_external_stall"

const CANONICAL_SUBSYSTEMS: Array[String] = [
	SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	SUBSYSTEM_SURFACE_PATCH_BUILD,
	SUBSYSTEM_ASSET_HYDRATION,
	SUBSYSTEM_NPC_CROWD_LOD,
	SUBSYSTEM_FLUID_FRACTURE_SYNC,
	SUBSYSTEM_SHADER_GI_UPDATE,
	SUBSYSTEM_UNHANDLED_EXTERNAL_STALL,
]

const SUBSYSTEM_ALIASES: Dictionary = {
	"terrain_chunk_upload": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"terrain_upload_ms": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"terrain_commit_ms": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"terrain_pump": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"terrain_pump_ms": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"terrain_chunk": SUBSYSTEM_TERRAIN_CHUNK_UPLOAD,
	"surface_patch_build": SUBSYSTEM_SURFACE_PATCH_BUILD,
	"surface_patch_ms": SUBSYSTEM_SURFACE_PATCH_BUILD,
	"surface_patch_upload_ms": SUBSYSTEM_SURFACE_PATCH_BUILD,
	"surface_patch": SUBSYSTEM_SURFACE_PATCH_BUILD,
	"asset_hydration": SUBSYSTEM_ASSET_HYDRATION,
	"hydration_ms": SUBSYSTEM_ASSET_HYDRATION,
	"io_load_ms": SUBSYSTEM_ASSET_HYDRATION,
	"glb_hydration_ms": SUBSYSTEM_ASSET_HYDRATION,
	"npc_crowd_lod": SUBSYSTEM_NPC_CROWD_LOD,
	"npc_lod_ms": SUBSYSTEM_NPC_CROWD_LOD,
	"society_schedules": SUBSYSTEM_NPC_CROWD_LOD,
	"society_schedules_ms": SUBSYSTEM_NPC_CROWD_LOD,
	"crowd_lod_ms": SUBSYSTEM_NPC_CROWD_LOD,
	"fluid_fracture_sync": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"fluid_ms": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"fracture_ms": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"hydro_mill": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"hydro_mill_ms": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"destruction_sync_ms": SUBSYSTEM_FLUID_FRACTURE_SYNC,
	"shader_gi_update": SUBSYSTEM_SHADER_GI_UPDATE,
	"shader_compile_ms": SUBSYSTEM_SHADER_GI_UPDATE,
	"gi_update_ms": SUBSYSTEM_SHADER_GI_UPDATE,
	"sdfgi_ms": SUBSYSTEM_SHADER_GI_UPDATE,
	"lighting_sync_ms": SUBSYSTEM_SHADER_GI_UPDATE,
	"gi_ssao_ssil": SUBSYSTEM_SHADER_GI_UPDATE,
	"unhandled_external_stall": SUBSYSTEM_UNHANDLED_EXTERNAL_STALL,
	"external_stall_ms": SUBSYSTEM_UNHANDLED_EXTERNAL_STALL,
	"os_stall_ms": SUBSYSTEM_UNHANDLED_EXTERNAL_STALL,
}

var _frame_ring_capacity: int = DEFAULT_FRAME_RING_CAPACITY
var _spike_log_capacity: int = DEFAULT_SPIKE_LOG_CAPACITY

# Pre-allocated rolling ring buffers (separate CPU, _process, and GPU domains)
var _cpu_ring_ms: PackedFloat64Array = PackedFloat64Array()
var _process_ring_ms: PackedFloat64Array = PackedFloat64Array()
var _gpu_ring_ms: PackedFloat64Array = PackedFloat64Array()
var _cpu_write_idx: int = 0
var _cpu_sample_count: int = 0
var _gpu_write_idx: int = 0
var _gpu_sample_count: int = 0
var _gpu_unknown_count: int = 0
var _total_frames_recorded: int = 0

# Deterministic rolling spike event ring buffer
var _spike_ring: Array[Dictionary] = []
var _spike_write_idx: int = 0
var _spike_stored_count: int = 0

var _count_over_33ms: int = 0
var _count_over_50ms: int = 0
var _cpu_spikes_over_33ms: int = 0
var _cpu_spikes_over_50ms: int = 0
var _gpu_spikes_over_33ms: int = 0
var _gpu_spikes_over_50ms: int = 0

var _subsystem_counts_33ms: Dictionary = {}
var _subsystem_counts_50ms: Dictionary = {}
var _subsystem_max_ms: Dictionary = {}
var _worst_spike: Dictionary = {}


func _init(
	frame_ring_capacity: int = DEFAULT_FRAME_RING_CAPACITY,
	spike_log_capacity: int = DEFAULT_SPIKE_LOG_CAPACITY
) -> void:
	configure(frame_ring_capacity, spike_log_capacity)


func configure(
	frame_ring_capacity: int = DEFAULT_FRAME_RING_CAPACITY,
	spike_log_capacity: int = DEFAULT_SPIKE_LOG_CAPACITY
) -> void:
	_frame_ring_capacity = clampi(frame_ring_capacity, 16, 3600)
	_spike_log_capacity = clampi(spike_log_capacity, 8, 1024)
	reset()


func reset() -> void:
	_cpu_ring_ms.resize(_frame_ring_capacity)
	_cpu_ring_ms.fill(0.0)
	_process_ring_ms.resize(_frame_ring_capacity)
	_process_ring_ms.fill(0.0)
	_gpu_ring_ms.resize(_frame_ring_capacity)
	_gpu_ring_ms.fill(0.0)
	_cpu_write_idx = 0
	_cpu_sample_count = 0
	_gpu_write_idx = 0
	_gpu_sample_count = 0
	_gpu_unknown_count = 0
	_total_frames_recorded = 0

	_spike_ring.clear()
	_spike_ring.resize(_spike_log_capacity)
	for i: int in range(_spike_log_capacity):
		_spike_ring[i] = {}
	_spike_write_idx = 0
	_spike_stored_count = 0

	_count_over_33ms = 0
	_count_over_50ms = 0
	_cpu_spikes_over_33ms = 0
	_cpu_spikes_over_50ms = 0
	_gpu_spikes_over_33ms = 0
	_gpu_spikes_over_50ms = 0

	_subsystem_counts_33ms.clear()
	_subsystem_counts_50ms.clear()
	_subsystem_max_ms.clear()
	for sub: String in CANONICAL_SUBSYSTEMS:
		_subsystem_counts_33ms[sub] = 0
		_subsystem_counts_50ms[sub] = 0
		_subsystem_max_ms[sub] = 0.0
	_worst_spike.clear()


## Records one frame's strictly separate CPU and GPU timings plus optional subsystem breakdown.
## Returns the structured spike record if the frame exceeded 33.0 ms, or an empty Dictionary.
func record_frame(
	frame_index: int,
	cpu_frame_ms: float,
	gpu_frame_ms: Variant = "unknown",
	subsystem_timings_ms: Dictionary = {},
	context: Dictionary = {},
	process_ms: float = -1.0
) -> Dictionary:
	var safe_cpu: float = maxf(0.0, cpu_frame_ms) if is_finite(cpu_frame_ms) else 0.0
	var safe_proc: float = safe_cpu if (process_ms < 0.0 or not is_finite(process_ms)) else maxf(0.0, process_ms)

	_cpu_ring_ms[_cpu_write_idx] = safe_cpu
	_process_ring_ms[_cpu_write_idx] = safe_proc
	_cpu_write_idx = (_cpu_write_idx + 1) % _frame_ring_capacity
	if _cpu_sample_count < _frame_ring_capacity:
		_cpu_sample_count += 1

	var gpu_known: bool = (typeof(gpu_frame_ms) == TYPE_FLOAT or typeof(gpu_frame_ms) == TYPE_INT) and is_finite(float(gpu_frame_ms)) and float(gpu_frame_ms) >= 0.0
	var safe_gpu: float = -1.0
	if gpu_known:
		safe_gpu = float(gpu_frame_ms)
		_gpu_ring_ms[_gpu_write_idx] = safe_gpu
		_gpu_write_idx = (_gpu_write_idx + 1) % _frame_ring_capacity
		if _gpu_sample_count < _frame_ring_capacity:
			_gpu_sample_count += 1
	else:
		_gpu_unknown_count += 1

	_total_frames_recorded += 1

	var pipelined: Dictionary = PassBudgetModelScript.compute_pipelined_frame_ms(safe_cpu, safe_gpu if gpu_known else "unknown")
	var eff_ms: float = float(pipelined["effective_frame_ms"])
	var domain: String = str(pipelined["bottleneck_domain"])

	if safe_cpu > SPIKE_THRESHOLD_33MS:
		_cpu_spikes_over_33ms += 1
		if safe_cpu > SPIKE_THRESHOLD_50MS:
			_cpu_spikes_over_50ms += 1
	if gpu_known and safe_gpu > SPIKE_THRESHOLD_33MS:
		_gpu_spikes_over_33ms += 1
		if safe_gpu > SPIKE_THRESHOLD_50MS:
			_gpu_spikes_over_50ms += 1

	if eff_ms <= SPIKE_THRESHOLD_33MS:
		return {}

	var is_50: bool = eff_ms > SPIKE_THRESHOLD_50MS
	_count_over_33ms += 1
	if is_50:
		_count_over_50ms += 1

	var attrib: Dictionary = classify_spike(eff_ms, safe_cpu, safe_gpu if gpu_known else "unknown", domain, subsystem_timings_ms)
	var primary: String = str(attrib["primary_subsystem"])
	var primary_ms: float = float(attrib["primary_subsystem_ms"])

	_subsystem_counts_33ms[primary] = int(_subsystem_counts_33ms.get(primary, 0)) + 1
	if is_50:
		_subsystem_counts_50ms[primary] = int(_subsystem_counts_50ms.get(primary, 0)) + 1
	if primary_ms > float(_subsystem_max_ms.get(primary, 0.0)):
		_subsystem_max_ms[primary] = snappedf(primary_ms, 0.001)

	var event: Dictionary = {
		"frame_index": frame_index,
		"severity": "over_50ms" if is_50 else "over_33ms",
		"threshold_ms": SPIKE_THRESHOLD_50MS if is_50 else SPIKE_THRESHOLD_33MS,
		"cpu_frame_ms": snappedf(safe_cpu, 0.001),
		"process_ms": snappedf(safe_proc, 0.001),
		"gpu_frame_ms": snappedf(safe_gpu, 0.001) if gpu_known else "unknown",
		"effective_frame_ms": snappedf(eff_ms, 0.001),
		"cpu_gpu_summed": false,
		"bottleneck_domain": domain,
		"primary_subsystem": primary,
		"primary_subsystem_ms": snappedf(primary_ms, 0.001),
		"unaccounted_ms": float(attrib["unaccounted_ms"]),
		"contributors": attrib["contributors"],
	}
	if not context.is_empty():
		event["context"] = _sanitize_context(context)

	_spike_ring[_spike_write_idx] = event
	_spike_write_idx = (_spike_write_idx + 1) % _spike_log_capacity
	if _spike_stored_count < _spike_log_capacity:
		_spike_stored_count += 1

	if _worst_spike.is_empty() or eff_ms > float(_worst_spike.get("effective_frame_ms", 0.0)):
		_worst_spike = event.duplicate(true)

	return event.duplicate(true)


## Deterministic subsystem classifier for any spike exceeding 33.0 ms.
static func classify_spike(
	effective_frame_ms: float,
	cpu_frame_ms: float,
	gpu_frame_ms: Variant,
	bottleneck_domain: String,
	raw_subsystem_timings_ms: Dictionary
) -> Dictionary:
	var canonical_ms: Dictionary = {}
	var known_sum_ms: float = 0.0

	for k_v: Variant in raw_subsystem_timings_ms.keys():
		var rk: String = str(k_v).strip_edges().to_lower()
		var ck: String = str(SUBSYSTEM_ALIASES.get(rk, ""))
		if ck.is_empty():
			continue
		var raw_val: Variant = raw_subsystem_timings_ms[k_v]
		if typeof(raw_val) != TYPE_INT and typeof(raw_val) != TYPE_FLOAT:
			continue
		var fv: float = float(raw_val)
		if not is_finite(fv) or fv <= 0.0:
			continue
		canonical_ms[ck] = float(canonical_ms.get(ck, 0.0)) + fv
		if ck != SUBSYSTEM_UNHANDLED_EXTERNAL_STALL:
			known_sum_ms += fv

	var explicit_stall_ms: float = float(canonical_ms.get(SUBSYSTEM_UNHANDLED_EXTERNAL_STALL, 0.0))
	var driver_budget_ms: float = maxf(effective_frame_ms, cpu_frame_ms)
	if typeof(gpu_frame_ms) == TYPE_FLOAT or typeof(gpu_frame_ms) == TYPE_INT:
		driver_budget_ms = maxf(driver_budget_ms, float(gpu_frame_ms))
	var residual_unaccounted: float = maxf(0.0, driver_budget_ms - known_sum_ms)
	var unaccounted_ms: float = maxf(explicit_stall_ms, residual_unaccounted)

	var best_known_key: String = ""
	var best_known_ms: float = 0.0
	var known_keys: Array[String] = []
	for sub: String in CANONICAL_SUBSYSTEMS:
		if sub == SUBSYSTEM_UNHANDLED_EXTERNAL_STALL:
			continue
		if canonical_ms.has(sub):
			known_keys.append(sub)
			var val: float = float(canonical_ms[sub])
			if val > best_known_ms + 1e-4:
				best_known_ms = val
				best_known_key = sub

	var primary_subsystem: String = SUBSYSTEM_UNHANDLED_EXTERNAL_STALL
	var primary_ms: float = unaccounted_ms
	var dominance_floor_ms: float = maxf(2.0, effective_frame_ms * 0.25)

	if not best_known_key.is_empty() and (best_known_ms >= dominance_floor_ms or (best_known_ms >= 4.0 and best_known_ms >= unaccounted_ms)):
		primary_subsystem = best_known_key
		primary_ms = best_known_ms
	elif bottleneck_domain == "gpu" and float(canonical_ms.get(SUBSYSTEM_SHADER_GI_UPDATE, 0.0)) >= 2.0:
		primary_subsystem = SUBSYSTEM_SHADER_GI_UPDATE
		primary_ms = float(canonical_ms[SUBSYSTEM_SHADER_GI_UPDATE])

	var contributors: Array[Dictionary] = []
	for sub: String in known_keys:
		var ms_val: float = float(canonical_ms[sub])
		if ms_val >= 1.0:
			contributors.append({
				"subsystem": sub,
				"ms": snappedf(ms_val, 0.001),
				"share_pct": snappedf((ms_val / maxf(effective_frame_ms, 0.001)) * 100.0, 0.1),
			})
	if unaccounted_ms >= 1.0:
		contributors.append({
			"subsystem": SUBSYSTEM_UNHANDLED_EXTERNAL_STALL,
			"ms": snappedf(unaccounted_ms, 0.001),
			"share_pct": snappedf((unaccounted_ms / maxf(effective_frame_ms, 0.001)) * 100.0, 0.1),
		})

	contributors.sort_custom(func(a: Dictionary, b: Dictionary) -> bool:
		var ma: float = float(a["ms"])
		var mb: float = float(b["ms"])
		if absf(ma - mb) > 1e-4:
			return ma > mb
		return str(a["subsystem"]) < str(b["subsystem"])
	)

	return {
		"primary_subsystem": primary_subsystem,
		"primary_subsystem_ms": snappedf(primary_ms, 0.001),
		"unaccounted_ms": snappedf(unaccounted_ms, 0.001),
		"contributors": contributors,
	}


func get_cpu_stats() -> Dictionary:
	return _summarize_packed_ring(_cpu_ring_ms, _cpu_sample_count, 0)


func get_process_stats() -> Dictionary:
	return _summarize_packed_ring(_process_ring_ms, _cpu_sample_count, 0)


func get_gpu_stats() -> Dictionary:
	return _summarize_packed_ring(_gpu_ring_ms, _gpu_sample_count, _gpu_unknown_count)


func get_total_frames_recorded() -> int:
	return _total_frames_recorded


func get_spike_log() -> Array[Dictionary]:
	var ordered: Array[Dictionary] = []
	if _spike_stored_count <= 0:
		return ordered
	var start_idx: int = (_spike_write_idx - _spike_stored_count + _spike_log_capacity) % _spike_log_capacity
	for i: int in range(_spike_stored_count):
		var slot: int = (start_idx + i) % _spike_log_capacity
		var rec: Dictionary = _spike_ring[slot]
		if not rec.is_empty():
			ordered.append(rec.duplicate(true))
	return ordered


func get_spike_summary() -> Dictionary:
	var denom: float = float(maxi(_total_frames_recorded, 1))
	var rate_33: float = (float(_count_over_33ms) / denom) * 1000.0
	var rate_50: float = (float(_count_over_50ms) / denom) * 1000.0

	var by_sub: Dictionary = {}
	for sub: String in CANONICAL_SUBSYSTEMS:
		by_sub[sub] = {
			"over_33ms": int(_subsystem_counts_33ms.get(sub, 0)),
			"over_50ms": int(_subsystem_counts_50ms.get(sub, 0)),
			"max_ms": snappedf(float(_subsystem_max_ms.get(sub, 0.0)), 0.001),
		}

	return {
		"schema_version": SCHEMA_VERSION,
		"threshold_33ms": SPIKE_THRESHOLD_33MS,
		"threshold_50ms": SPIKE_THRESHOLD_50MS,
		"frames_observed": _total_frames_recorded,
		"ring_capacity": _frame_ring_capacity,
		"spike_log_capacity": _spike_log_capacity,
		"count_over_33ms": _count_over_33ms,
		"count_over_50ms": _count_over_50ms,
		"cpu_spikes_over_33ms": _cpu_spikes_over_33ms,
		"cpu_spikes_over_50ms": _cpu_spikes_over_50ms,
		"gpu_spikes_over_33ms": _gpu_spikes_over_33ms,
		"gpu_spikes_over_50ms": _gpu_spikes_over_50ms,
		"rate_per_1000_frames_33ms": snappedf(rate_33, 0.01),
		"rate_per_1000_frames_50ms": snappedf(rate_50, 0.01),
		"subsystem_attribution": by_sub,
		"worst_spike": _worst_spike.duplicate(true) if not _worst_spike.is_empty() else null,
		"spike_log": get_spike_log(),
	}


static func _summarize_packed_ring(ring: PackedFloat64Array, sample_count: int, unknown_count: int) -> Dictionary:
	if sample_count <= 0:
		return {
			"status": "unknown",
			"count": 0,
			"unknown_count": unknown_count,
			"mean": null,
			"median": null,
			"p50": null,
			"p95": null,
			"p99": null,
			"max": null,
		}
	var vals: Array[float] = []
	vals.resize(sample_count)
	var sum_v: float = 0.0
	for i: int in range(sample_count):
		var v: float = ring[i]
		vals[i] = v
		sum_v += v
	vals.sort()
	var n: int = vals.size()
	var p50: float = vals[(n - 1) / 2] if (n % 2 == 1) else ((vals[n / 2 - 1] + vals[n / 2]) * 0.5)
	return {
		"status": "partial_unknown" if unknown_count > 0 else "ok",
		"count": n,
		"unknown_count": unknown_count,
		"mean": snappedf(sum_v / float(n), 0.001),
		"median": snappedf(p50, 0.001),
		"p50": snappedf(p50, 0.001),
		"p95": snappedf(PassBudgetModelScript.percentile_sorted(vals, 95.0), 0.001),
		"p99": snappedf(PassBudgetModelScript.percentile_sorted(vals, 99.0), 0.001),
		"max": snappedf(vals[n - 1], 0.001),
	}


static func _sanitize_context(ctx: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for k_v: Variant in ctx.keys():
		var k: String = str(k_v)
		var v: Variant = ctx[k_v]
		if v == null or v is bool or v is int or v is float or v is String:
			out[k] = v
		else:
			out[k] = str(v)
	return out
