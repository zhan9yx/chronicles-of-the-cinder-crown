class_name SeedPassBudgetModel
extends RefCounted

## M4-02: RTX 4060 1080p High 60 FPS Pass-Budget Model & Tier Governance.
##
## Single Source of Truth rule:
## - Consumes `SeedQualityProfile` (`res://scripts/seed_quality_profile.gd`) for ALL
##   quality-tier lighting, shadow, GI, AA, scaling, and rendering budgets.
## - NEVER creates a conflicting duplicate lighting or environment configuration table.
##
## Timing Separation Invariant:
## - CPU frame time and GPU frame time are tracked and evaluated STRICTLY SEPARATELY.
## - Effective pipelined frame time is `max(cpu_ms, gpu_ms)` when GPU is measured,
##   NEVER `cpu_ms + gpu_ms`.
##
## Pure `RefCounted`: allocates 0 Nodes and 0 RIDs (0 orphan leaks).

const QualityProfileScript = preload("res://scripts/seed_quality_profile.gd")

const MODEL_SCHEMA_VERSION: String = "seed_pass_budget_model_m4_02_v1"
const TIMING_SEPARATION_POLICY: String = "strict_cpu_gpu_separate_never_summed"

const TARGET_TIER: String = "High"
const TARGET_RESOLUTION: String = "1920x1080"
const TARGET_FPS: float = 60.0
const HIGH_FRAME_P95_TARGET_MS: float = 16.67
const HIGH_STEADY_P99_TARGET_MS: float = 22.0
const HIGH_CPU_PROCESS_P95_TARGET_MS: float = 10.0

## Apple Silicon TBDR (M5 Pro / Metal 4) 60 FPS headroom targets (< 14.5 ms P95 on Retina MetalFX-scaled High).
const MACOS_APPLE_SILICON_HIGH_FRAME_P95_TARGET_MS: float = 14.5
const MACOS_APPLE_SILICON_HIGH_STEADY_P99_TARGET_MS: float = 18.5
const MACOS_APPLE_SILICON_HIGH_CPU_PROCESS_P95_TARGET_MS: float = 8.0

## Preserved geometry caps referenced by the M4-02 RTX 4060 1080p High baseline.
const HIGH_SURFACE_PATCH_TRIANGLE_CAP: int = 56000
const HIGH_HORIZON_TRIANGLE_BASELINE: int = 120000

## Canonical blueprint GPU pass order (6 active passes + headroom margin).
const PASS_ORDER: Array[String] = [
	"main_scene_depth",
	"shadows_local_lights",
	"gi_ssao_ssil",
	"water_transparency_particles",
	"reflections_atmosphere",
	"aa_tonemapping_ui",
	"headroom_margin",
]

const ACTIVE_PASS_KEYS: Array[String] = [
	"main_scene_depth",
	"shadows_local_lights",
	"gi_ssao_ssil",
	"water_transparency_particles",
	"reflections_atmosphere",
	"aa_tonemapping_ui",
]

## Authoritative RTX 4060 1080p High 60 FPS pass-budget breakdown (sum == 16.67 ms).
const HIGH_PASS_BUDGET_MS: Dictionary = {
	"main_scene_depth": 4.5,
	"shadows_local_lights": 2.0,
	"gi_ssao_ssil": 2.3,
	"water_transparency_particles": 1.6,
	"reflections_atmosphere": 1.5,
	"aa_tonemapping_ui": 1.6,
	"headroom_margin": 3.17,
}

## Authoritative Apple Silicon TBDR (M5 Pro / Metal 4) Retina High 60 FPS pass-budget breakdown.
## Active passes sum = 11.40 ms (< 14.5 ms P95 target) + 5.27 ms headroom = 16.67 ms.
const MACOS_APPLE_SILICON_HIGH_PASS_BUDGET_MS: Dictionary = {
	"main_scene_depth": 3.8,
	"shadows_local_lights": 1.8,
	"gi_ssao_ssil": 1.8,
	"water_transparency_particles": 1.4,
	"reflections_atmosphere": 1.4,
	"aa_tonemapping_ui": 1.2,
	"headroom_margin": 5.27,
}

## Explicit 4-tier Apple Silicon TBDR (Metal 4) pass budgets (used when platform_profile == macos_apple_silicon).
const MACOS_APPLE_SILICON_TIER_PASS_BUDGETS: Dictionary = {
	"Low": {
		"frame_p95_target_ms": 12.0,
		"steady_p99_target_ms": 16.0,
		"cpu_process_p95_target_ms": 6.5,
		"refinement_cpu_budget_ms": 1.25,
		"surface_patch_triangle_cap": 6000,
		"max_spikes_33ms_per_1000": 1,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": {
			"main_scene_depth": 2.6,
			"shadows_local_lights": 0.9,
			"gi_ssao_ssil": 0.6,
			"water_transparency_particles": 0.8,
			"reflections_atmosphere": 0.7,
			"aa_tonemapping_ui": 0.8,
			"headroom_margin": 10.27,
		},
	},
	"Medium": {
		"frame_p95_target_ms": 13.5,
		"steady_p99_target_ms": 17.5,
		"cpu_process_p95_target_ms": 7.5,
		"refinement_cpu_budget_ms": 1.5,
		"surface_patch_triangle_cap": 22000,
		"max_spikes_33ms_per_1000": 2,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": {
			"main_scene_depth": 3.2,
			"shadows_local_lights": 1.4,
			"gi_ssao_ssil": 1.3,
			"water_transparency_particles": 1.1,
			"reflections_atmosphere": 1.1,
			"aa_tonemapping_ui": 1.0,
			"headroom_margin": 7.57,
		},
	},
	"High": {
		"frame_p95_target_ms": MACOS_APPLE_SILICON_HIGH_FRAME_P95_TARGET_MS,
		"steady_p99_target_ms": MACOS_APPLE_SILICON_HIGH_STEADY_P99_TARGET_MS,
		"cpu_process_p95_target_ms": MACOS_APPLE_SILICON_HIGH_CPU_PROCESS_P95_TARGET_MS,
		"refinement_cpu_budget_ms": 1.8,
		"surface_patch_triangle_cap": HIGH_SURFACE_PATCH_TRIANGLE_CAP,
		"max_spikes_33ms_per_1000": 3,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": MACOS_APPLE_SILICON_HIGH_PASS_BUDGET_MS,
	},
	"Ultra": {
		"frame_p95_target_ms": 20.0,
		"steady_p99_target_ms": 25.0,
		"cpu_process_p95_target_ms": 10.0,
		"refinement_cpu_budget_ms": 2.2,
		"surface_patch_triangle_cap": HIGH_SURFACE_PATCH_TRIANGLE_CAP,
		"max_spikes_33ms_per_1000": 6,
		"max_spikes_50ms_per_1000": 1,
		"passes_ms": {
			"main_scene_depth": 4.8,
			"shadows_local_lights": 2.4,
			"gi_ssao_ssil": 3.0,
			"water_transparency_particles": 1.9,
			"reflections_atmosphere": 1.9,
			"aa_tonemapping_ui": 1.6,
			"headroom_margin": 4.4,
		},
	},
}

## Explicit 4-tier GPU pass-budget & CPU frame-budget targets aligned with SeedQualityProfile.
## Lighting, shadows, SSAO/SSIL/SDFGI, SSR, AA, and triangle limits remain owned by SeedQualityProfile.
const TIER_PASS_BUDGETS: Dictionary = {
	"Low": {
		"frame_p95_target_ms": 14.5,
		"steady_p99_target_ms": 20.0,
		"cpu_process_p95_target_ms": 8.0,
		"refinement_cpu_budget_ms": 1.25,
		"surface_patch_triangle_cap": 6000,
		"max_spikes_33ms_per_1000": 2,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": {
			"main_scene_depth": 3.2,
			"shadows_local_lights": 1.1,
			"gi_ssao_ssil": 0.8,
			"water_transparency_particles": 0.9,
			"reflections_atmosphere": 0.8,
			"aa_tonemapping_ui": 1.0,
			"headroom_margin": 8.87,
		},
	},
	"Medium": {
		"frame_p95_target_ms": 16.0,
		"steady_p99_target_ms": 21.0,
		"cpu_process_p95_target_ms": 9.0,
		"refinement_cpu_budget_ms": 1.6,
		"surface_patch_triangle_cap": 22000,
		"max_spikes_33ms_per_1000": 4,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": {
			"main_scene_depth": 3.9,
			"shadows_local_lights": 1.6,
			"gi_ssao_ssil": 1.6,
			"water_transparency_particles": 1.3,
			"reflections_atmosphere": 1.2,
			"aa_tonemapping_ui": 1.3,
			"headroom_margin": 5.77,
		},
	},
	"High": {
		"frame_p95_target_ms": HIGH_FRAME_P95_TARGET_MS,
		"steady_p99_target_ms": HIGH_STEADY_P99_TARGET_MS,
		"cpu_process_p95_target_ms": HIGH_CPU_PROCESS_P95_TARGET_MS,
		"refinement_cpu_budget_ms": 2.0,
		"surface_patch_triangle_cap": HIGH_SURFACE_PATCH_TRIANGLE_CAP,
		"max_spikes_33ms_per_1000": 5,
		"max_spikes_50ms_per_1000": 0,
		"passes_ms": HIGH_PASS_BUDGET_MS,
	},
	"Ultra": {
		"frame_p95_target_ms": 22.0,
		"steady_p99_target_ms": 28.0,
		"cpu_process_p95_target_ms": 12.0,
		"refinement_cpu_budget_ms": 2.5,
		"surface_patch_triangle_cap": HIGH_SURFACE_PATCH_TRIANGLE_CAP,
		"max_spikes_33ms_per_1000": 8,
		"max_spikes_50ms_per_1000": 1,
		"passes_ms": {
			"main_scene_depth": 5.5,
			"shadows_local_lights": 2.6,
			"gi_ssao_ssil": 3.6,
			"water_transparency_particles": 2.2,
			"reflections_atmosphere": 2.2,
			"aa_tonemapping_ui": 2.1,
			"headroom_margin": 3.8,
		},
	},
}

## Maps legacy stage names (SeedVisualBudget / SeedQualityProfile) into M4-02 pass keys.
const PASS_KEY_ALIASES: Dictionary = {
	"base_geometry": "main_scene_depth",
	"main_scene": "main_scene_depth",
	"depth": "main_scene_depth",
	"shadows": "shadows_local_lights",
	"local_lights": "shadows_local_lights",
	"lighting_ao_gi": "gi_ssao_ssil",
	"gi": "gi_ssao_ssil",
	"ssao_ssil": "gi_ssao_ssil",
	"water_reflections": "water_transparency_particles",
	"water": "water_transparency_particles",
	"transparency_particles": "water_transparency_particles",
	"sky_clouds_aerial": "reflections_atmosphere",
	"atmosphere": "reflections_atmosphere",
	"reflections": "reflections_atmosphere",
	"post_aa_ui": "aa_tonemapping_ui",
	"post_process": "aa_tonemapping_ui",
	"tonemapping_ui": "aa_tonemapping_ui",
	"headroom": "headroom_margin",
}


static func normalize_tier(raw_tier: String) -> String:
	return QualityProfileScript.normalize_quality_tier(raw_tier)


static func get_quality_tiers() -> Array[String]:
	return QualityProfileScript.QUALITY_TIERS.duplicate()


## Resolves the complete governance budget for `tier` by combining `SeedQualityProfile`
## (single authoritative source of rendering/lighting/geometry truth) with M4-02 pass budgets.
static func get_tier_budget(raw_tier: String, options: Dictionary = {}) -> Dictionary:
	var norm: String = normalize_tier(raw_tier)
	var platform_profile: String = QualityProfileScript.normalize_platform_profile(str(options.get("platform_profile", "")))
	var qp: Dictionary = QualityProfileScript.get_profile(norm, options)
	var is_macos_silicon: bool = (platform_profile == QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON)
	var budget_table: Dictionary = MACOS_APPLE_SILICON_TIER_PASS_BUDGETS if is_macos_silicon else TIER_PASS_BUDGETS
	var tb: Dictionary = (budget_table[norm] as Dictionary).duplicate(true)
	var passes: Dictionary = (tb["passes_ms"] as Dictionary).duplicate(true)

	var active_sum: float = 0.0
	for pk: String in ACTIVE_PASS_KEYS:
		active_sum += float(passes.get(pk, 0.0))
	var headroom_ms: float = float(passes.get("headroom_margin", 0.0))
	var total_pass_ms: float = active_sum + headroom_ms

	var horizon_baseline: int = int(qp.get("max_horizon_triangles_budget", HIGH_HORIZON_TRIANGLE_BASELINE))
	var surface_patch_cap: int = int(tb.get("surface_patch_triangle_cap", HIGH_SURFACE_PATCH_TRIANGLE_CAP))

	return {
		"schema_version": MODEL_SCHEMA_VERSION,
		"quality_profile_schema": str(qp.get("schema_version", QualityProfileScript.SCHEMA_VERSION)),
		"timing_separation_policy": TIMING_SEPARATION_POLICY,
		"platform_profile": platform_profile,
		"gpu_architecture": str(qp.get("gpu_architecture", "tbdr_unified_memory" if is_macos_silicon else "desktop_imr_discrete")),
		"quality_tier": norm,
		"quality_tier_key": norm.to_lower(),
		"hardware_target": str(qp.get("hardware_target", QualityProfileScript.HARDWARE_BASELINE)),
		"target_resolution": "1787x1161_internal_3024x1964_retina_ui" if is_macos_silicon else TARGET_RESOLUTION,
		"target_fps": TARGET_FPS,
		"frame_p95_target_ms": float(tb["frame_p95_target_ms"]),
		"steady_p99_target_ms": float(tb["steady_p99_target_ms"]),
		"cpu_process_p95_target_ms": float(tb["cpu_process_p95_target_ms"]),
		"refinement_cpu_budget_ms": float(tb["refinement_cpu_budget_ms"]),
		"passes_ms": passes,
		"active_passes_budget_ms": snappedf(active_sum, 0.001),
		"headroom_margin_ms": snappedf(headroom_ms, 0.001),
		"total_pass_budget_ms": snappedf(total_pass_ms, 0.001),
		"max_spikes_33ms_per_1000": int(tb["max_spikes_33ms_per_1000"]),
		"max_spikes_50ms_per_1000": int(tb["max_spikes_50ms_per_1000"]),
		# Geometry & rendering budgets sourced directly from SeedQualityProfile
		"surface_patch_triangle_cap": surface_patch_cap,
		"horizon_triangle_baseline": horizon_baseline,
		"max_near_terrain_triangles_budget": int(qp.get("max_near_terrain_triangles_budget", 250000)),
		"max_foliage_triangles_budget": int(qp.get("max_foliage_triangles_budget", 250000)),
		"max_active_triangles_budget": int(qp.get("max_active_triangles_budget", 1500000)),
		"soft_visible_triangle_target": int(qp.get("soft_visible_triangle_target", 5000000)),
		"soft_shadow_triangle_target": int(qp.get("soft_shadow_triangle_target", 2500000)),
		"max_draw_calls_budget": int(qp.get("max_draw_calls_budget", 1500)),
		"soft_shadow_draw_call_target": int(qp.get("soft_shadow_draw_call_target", 1200)),
		"camera_far_m": float(qp.get("camera_far_m", 4000.0)),
		"directional_shadow_size": int(qp.get("directional_shadow_size", 2048)),
		"directional_shadow_splits": int(qp.get("directional_shadow_splits", 2)),
		"ssao_enabled": bool(qp.get("ssao_enabled", true)),
		"ssil_enabled": bool(qp.get("ssil_enabled", false)),
		"sdfgi_enabled": bool(qp.get("sdfgi_enabled", false)),
		"ssr_enabled": bool(qp.get("ssr_enabled", true)),
		"ssr_max_steps": int(qp.get("ssr_max_steps", 28)),
		"volumetric_fog_enabled": bool(qp.get("volumetric_fog_enabled", true)),
		"aa_mode": str(qp.get("aa_mode", "taa")),
		"scaling_3d_scale": float(qp.get("scaling_3d_scale", 1.0)),
		"scaling_3d_mode_name": str(qp.get("scaling_3d_mode_name", "BILINEAR")),
		"double_temporal_aa": bool(qp.get("double_temporal_aa", false)),
	}


static func get_macos_apple_silicon_tier_budget(raw_tier: String = TARGET_TIER, options: Dictionary = {}) -> Dictionary:
	var merged: Dictionary = options.duplicate(true)
	merged["platform_profile"] = QualityProfileScript.PLATFORM_PROFILE_MACOS_APPLE_SILICON
	return get_tier_budget(raw_tier, merged)


static func get_all_tier_budgets(options: Dictionary = {}) -> Dictionary:
	var out: Dictionary = {}
	for t: String in QualityProfileScript.QUALITY_TIERS:
		out[t] = get_tier_budget(t, options)
	return out


## Deterministic pipelined frame time from separate CPU and GPU measurements.
## NEVER sums CPU + GPU together: CPU and GPU run concurrently on the render pipeline.
static func compute_pipelined_frame_ms(cpu_ms: float, gpu_ms: Variant) -> Dictionary:
	var safe_cpu: float = maxf(0.0, cpu_ms) if (is_finite(cpu_ms) and cpu_ms >= 0.0) else 0.0
	var gpu_known: bool = (typeof(gpu_ms) == TYPE_FLOAT or typeof(gpu_ms) == TYPE_INT) and is_finite(float(gpu_ms)) and float(gpu_ms) >= 0.0
	if gpu_known:
		var safe_gpu: float = float(gpu_ms)
		var eff: float = maxf(safe_cpu, safe_gpu)
		var domain: String = "balanced"
		if safe_cpu > safe_gpu + 0.5:
			domain = "cpu"
		elif safe_gpu > safe_cpu + 0.5:
			domain = "gpu"
		return {
			"effective_frame_ms": snappedf(eff, 0.001),
			"cpu_ms": snappedf(safe_cpu, 0.001),
			"gpu_ms": snappedf(safe_gpu, 0.001),
			"gpu_known": true,
			"bottleneck_domain": domain,
			"basis": "pipelined_max_cpu_gpu",
			"cpu_gpu_summed": false,
		}
	return {
		"effective_frame_ms": snappedf(safe_cpu, 0.001),
		"cpu_ms": snappedf(safe_cpu, 0.001),
		"gpu_ms": "unknown",
		"gpu_known": false,
		"bottleneck_domain": "cpu",
		"basis": "cpu_only_gpu_unknown",
		"cpu_gpu_summed": false,
	}


## Guard verifying a caller has NOT illegally summed CPU + GPU frame times into total frame time.
static func validate_no_cpu_gpu_summation(cpu_ms: float, gpu_ms: Variant, reported_total_ms: float) -> Dictionary:
	if not (typeof(gpu_ms) == TYPE_FLOAT or typeof(gpu_ms) == TYPE_INT):
		return {"ok": true, "reason": "gpu_unknown_no_summation_possible"}
	var c: float = float(cpu_ms)
	var g: float = float(gpu_ms)
	if c <= 0.0 or g <= 0.0:
		return {"ok": true, "reason": "non_positive_component"}
	var expected_max: float = maxf(c, g)
	var illegal_sum: float = c + g
	var is_summed: bool = (reported_total_ms > expected_max + 0.25) and (absf(reported_total_ms - illegal_sum) <= maxf(0.5, illegal_sum * 0.05))
	if is_summed or reported_total_ms > expected_max + 0.5:
		return {
			"ok": false,
			"reason": "cpu_gpu_summation_detected",
			"cpu_ms": snappedf(c, 0.001),
			"gpu_ms": snappedf(g, 0.001),
			"expected_max_ms": snappedf(expected_max, 0.001),
			"illegal_sum_ms": snappedf(illegal_sum, 0.001),
			"reported_total_ms": snappedf(reported_total_ms, 0.001),
		}
	return {
		"ok": true,
		"reason": "",
		"expected_max_ms": snappedf(expected_max, 0.001),
	}


## Deterministic percentile & summary calculator for numeric series (preserving "unknown").
static func summarize_series(values: Array) -> Dictionary:
	var nums: Array[float] = []
	var unknown_count: int = 0
	var total_sum: float = 0.0

	for v: Variant in values:
		if typeof(v) == TYPE_STRING and str(v) == "unknown":
			unknown_count += 1
			continue
		if typeof(v) == TYPE_INT or typeof(v) == TYPE_FLOAT:
			var fv: float = float(v)
			if is_finite(fv) and fv >= 0.0:
				nums.append(fv)
				total_sum += fv
				continue
		unknown_count += 1

	if nums.is_empty():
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

	nums.sort()
	var n: int = nums.size()
	var p50: float = nums[(n - 1) / 2] if (n % 2 == 1) else ((nums[n / 2 - 1] + nums[n / 2]) * 0.5)
	return {
		"status": "partial_unknown" if unknown_count > 0 else "ok",
		"count": n,
		"unknown_count": unknown_count,
		"mean": snappedf(total_sum / float(n), 0.001),
		"median": snappedf(p50, 0.001),
		"p50": snappedf(p50, 0.001),
		"p95": snappedf(percentile_sorted(nums, 95.0), 0.001),
		"p99": snappedf(percentile_sorted(nums, 99.0), 0.001),
		"max": snappedf(nums[n - 1], 0.001),
	}


static func percentile_sorted(sorted_vals: Array[float], p: float) -> float:
	if sorted_vals.is_empty():
		return 0.0
	var clamped: float = clampf(p, 0.0, 100.0)
	if clamped <= 0.0:
		return sorted_vals[0]
	if clamped >= 100.0:
		return sorted_vals[sorted_vals.size() - 1]
	var idx: int = clampi(int(ceil((clamped / 100.0) * float(sorted_vals.size()))) - 1, 0, sorted_vals.size() - 1)
	return sorted_vals[idx]


static func normalize_pass_timings(raw_passes: Dictionary) -> Dictionary:
	var out: Dictionary = {}
	for k_v: Variant in raw_passes.keys():
		var raw_k: String = str(k_v).strip_edges().to_lower()
		var canon_k: String = str(PASS_KEY_ALIASES.get(raw_k, raw_k))
		if not ACTIVE_PASS_KEYS.has(canon_k):
			continue
		var val_v: Variant = raw_passes[k_v]
		if typeof(val_v) == TYPE_INT or typeof(val_v) == TYPE_FLOAT:
			var fv: float = float(val_v)
			if is_finite(fv) and fv >= 0.0:
				out[canon_k] = snappedf(float(out.get(canon_k, 0.0)) + fv, 0.001)
	return out


## Evaluates separate CPU stats, GPU stats, per-pass GPU timings, geometry limits, and spikes
## against the canonical tier budget derived from `SeedQualityProfile` + M4-02 pass ledger.
static func evaluate_frame_budgets(
	raw_tier: String,
	cpu_stats: Dictionary,
	gpu_stats: Dictionary,
	pass_timings_ms: Dictionary = {},
	geometry_stats: Dictionary = {},
	spike_summary: Dictionary = {},
	options: Dictionary = {}
) -> Dictionary:
	var budget: Dictionary = get_tier_budget(raw_tier, options)
	var passes_budget: Dictionary = budget["passes_ms"] as Dictionary
	var frame_p95_limit: float = float(budget["frame_p95_target_ms"])
	var steady_p99_limit: float = float(budget["steady_p99_target_ms"])
	var cpu_proc_p95_limit: float = float(budget["cpu_process_p95_target_ms"])

	var cpu_p50: float = float(cpu_stats.get("p50", 0.0)) if cpu_stats.get("p50", null) != null else 0.0
	var cpu_p95: float = float(cpu_stats.get("p95", 0.0)) if cpu_stats.get("p95", null) != null else 0.0
	var cpu_p99: float = float(cpu_stats.get("p99", 0.0)) if cpu_stats.get("p99", null) != null else 0.0
	var cpu_count: int = int(cpu_stats.get("count", 0))

	var cpu_proc_stats: Dictionary = options.get("cpu_process_stats", cpu_stats) as Dictionary
	var cpu_proc_p95: float = float(cpu_proc_stats.get("p95", cpu_p95)) if cpu_proc_stats.get("p95", null) != null else cpu_p95

	var gpu_status: String = str(gpu_stats.get("status", "unknown"))
	var gpu_count: int = int(gpu_stats.get("count", 0))
	var gpu_measured: bool = (gpu_status == "ok" or gpu_status == "partial_unknown") and gpu_count > 0 and gpu_stats.get("p95", null) != null
	var gpu_verified: bool = gpu_measured and bool(options.get("hardware_gpu_verified", true))

	var gpu_p50: Variant = float(gpu_stats["p50"]) if (gpu_measured and gpu_stats.get("p50", null) != null) else "unknown"
	var gpu_p95: Variant = float(gpu_stats["p95"]) if gpu_measured else "unknown"
	var gpu_p99: Variant = float(gpu_stats["p99"]) if (gpu_measured and gpu_stats.get("p99", null) != null) else "unknown"

	var eff_p50: Dictionary = compute_pipelined_frame_ms(cpu_p50, gpu_p50)
	var eff_p95: Dictionary = compute_pipelined_frame_ms(cpu_p95, gpu_p95)
	var eff_p99: Dictionary = compute_pipelined_frame_ms(cpu_p99, gpu_p99)

	var failures: Array[String] = []
	var warnings: Array[String] = []

	# Optional external total-frame summation sanity check
	if options.has("reported_total_p95_ms"):
		var sum_check: Dictionary = validate_no_cpu_gpu_summation(cpu_p95, gpu_p95, float(options["reported_total_p95_ms"]))
		if not bool(sum_check.get("ok", true)):
			failures.append("cpu_gpu_summation_bug_detected")

	# Strict separate CPU checks
	var cpu_process_p95_ok: bool = (cpu_count == 0) or (cpu_proc_p95 <= cpu_proc_p95_limit + 0.001)
	var cpu_frame_p95_ok: bool = (cpu_count == 0) or (cpu_p95 <= frame_p95_limit + 0.001)
	var cpu_frame_p99_ok: bool = (cpu_count == 0) or (cpu_p99 <= steady_p99_limit + 0.001)

	if not cpu_process_p95_ok:
		failures.append("cpu_process_p95_over_budget:%.3f>%.3f" % [cpu_proc_p95, cpu_proc_p95_limit])
	if not cpu_frame_p95_ok:
		failures.append("cpu_frame_p95_over_budget:%.3f>%.3f" % [cpu_p95, frame_p95_limit])
	if not cpu_frame_p99_ok:
		failures.append("cpu_frame_p99_over_budget:%.3f>%.3f" % [cpu_p99, steady_p99_limit])

	# Strict separate GPU checks (never fabricated when unknown)
	var gpu_frame_p95_ok: bool = true
	var gpu_frame_p99_ok: bool = true
	if gpu_measured:
		var gp95: float = float(gpu_p95)
		var gp99: float = float(gpu_p99) if (typeof(gpu_p99) == TYPE_FLOAT or typeof(gpu_p99) == TYPE_INT) else gp95
		gpu_frame_p95_ok = gp95 <= frame_p95_limit + 0.001
		gpu_frame_p99_ok = gp99 <= steady_p99_limit + 0.001
		if not gpu_frame_p95_ok:
			failures.append("gpu_frame_p95_over_budget:%.3f>%.3f" % [gp95, frame_p95_limit])
		if not gpu_frame_p99_ok:
			failures.append("gpu_frame_p99_over_budget:%.3f>%.3f" % [gp99, steady_p99_limit])

	# Per-pass GPU budget breakdown evaluation
	var norm_passes: Dictionary = normalize_pass_timings(pass_timings_ms)
	var pass_breakdown: Dictionary = {}
	var pass_overruns: Array[String] = []
	var measured_passes_sum_ms: float = 0.0
	for pk: String in ACTIVE_PASS_KEYS:
		var pb: float = float(passes_budget.get(pk, 0.0))
		var has_m: bool = norm_passes.has(pk)
		var mv: Variant = float(norm_passes[pk]) if has_m else null
		var delta_v: Variant = snappedf(float(mv) - pb, 0.001) if has_m else null
		var ok_p: bool = (not has_m) or (float(mv) <= pb + 0.001)
		if has_m:
			measured_passes_sum_ms += float(mv)
		if not ok_p:
			pass_overruns.append(pk)
		pass_breakdown[pk] = {
			"budget_ms": pb,
			"measured_ms": mv,
			"delta_ms": delta_v,
			"within_budget": ok_p,
		}

	var total_budget_ms: float = float(budget["total_pass_budget_ms"])
	var remaining_headroom_ms: Variant = null
	var headroom_ok: bool = true
	if not norm_passes.is_empty():
		remaining_headroom_ms = snappedf(total_budget_ms - measured_passes_sum_ms, 0.001)
		if float(remaining_headroom_ms) < 0.0:
			headroom_ok = false
			failures.append("gpu_passes_exceed_total_budget:%.3f>%.3f" % [measured_passes_sum_ms, total_budget_ms])
		elif not pass_overruns.is_empty():
			warnings.append("individual_pass_overrun:%s" % ",".join(pass_overruns))

	# Geometry caps check (SurfacePatch 56,000 cap & Horizon 120,000 baseline on High)
	var sp_tris: int = int(geometry_stats.get("surface_patch_triangles", 0))
	var hz_tris: int = int(geometry_stats.get("horizon_triangles", 0))
	var draw_calls: int = int(geometry_stats.get("draw_calls", 0))
	var active_tris: int = int(geometry_stats.get("active_triangles", 0))
	var sp_cap: int = int(budget["surface_patch_triangle_cap"])
	var hz_cap: int = int(budget["horizon_triangle_baseline"])
	var dc_cap: int = int(budget["max_draw_calls_budget"])
	var act_tri_cap: int = int(budget["max_active_triangles_budget"])

	var sp_ok: bool = sp_tris <= sp_cap
	var hz_ok: bool = hz_tris <= hz_cap
	var dc_ok: bool = draw_calls <= dc_cap
	var act_tri_ok: bool = active_tris <= act_tri_cap

	if not sp_ok:
		failures.append("surface_patch_triangles_over_cap:%d>%d" % [sp_tris, sp_cap])
	if not hz_ok:
		failures.append("horizon_triangles_over_baseline:%d>%d" % [hz_tris, hz_cap])
	if not dc_ok:
		warnings.append("draw_calls_over_soft_target:%d>%d" % [draw_calls, dc_cap])
	if not act_tri_ok:
		warnings.append("active_triangles_over_soft_target:%d>%d" % [active_tris, act_tri_cap])

	# Continuous spike checks (>33ms & >50ms)
	var spikes_33: int = int(spike_summary.get("count_over_33ms", 0))
	var spikes_50: int = int(spike_summary.get("count_over_50ms", 0))
	var rate_33: float = float(spike_summary.get("rate_per_1000_frames_33ms", 0.0))
	var rate_50: float = float(spike_summary.get("rate_per_1000_frames_50ms", 0.0))
	var max_rate_33: int = int(budget["max_spikes_33ms_per_1000"])
	var max_rate_50: int = int(budget["max_spikes_50ms_per_1000"])
	var spikes_50_ok: bool = (spikes_50 == 0) or (rate_50 <= float(max_rate_50))
	var spikes_33_ok: bool = (spikes_33 == 0) or (rate_33 <= float(max_rate_33))
	if not spikes_50_ok:
		failures.append("severe_spikes_over_50ms:count=%d,rate_per_1k=%.2f" % [spikes_50, rate_50])
	elif not spikes_33_ok:
		warnings.append("hitches_over_33ms:count=%d,rate_per_1k=%.2f" % [spikes_33, rate_33])

	# Honest verdict resolution
	var pass_verdict: String = "pass"
	if not failures.is_empty():
		pass_verdict = "fail"
	elif not gpu_verified:
		pass_verdict = "pass_cpu_only_gpu_unverified" if warnings.is_empty() else "warn"
	elif not warnings.is_empty():
		pass_verdict = "warn"

	var verdict_reasons: Array[String] = []
	for f: String in failures:
		verdict_reasons.append(f)
	for w: String in warnings:
		verdict_reasons.append(w)
	if not gpu_verified:
		verdict_reasons.append("gpu_timestamps_unverified_or_unavailable")

	return {
		"schema_version": MODEL_SCHEMA_VERSION,
		"quality_tier": str(budget["quality_tier"]),
		"platform_profile": str(budget.get("platform_profile", QualityProfileScript.PLATFORM_PROFILE_DEFAULT)),
		"timing_separation_policy": TIMING_SEPARATION_POLICY,
		"cpu_gpu_summed": false,
		"pass_verdict": pass_verdict,
		"ok": pass_verdict == "pass" or pass_verdict == "pass_cpu_only_gpu_unverified",
		"gpu_verified": gpu_verified,
		"verdict_reasons": verdict_reasons,
		"failures": failures,
		"warnings": warnings,
		"targets": {
			"frame_p95_target_ms": frame_p95_limit,
			"steady_p99_target_ms": steady_p99_limit,
			"cpu_process_p95_target_ms": cpu_proc_p95_limit,
			"surface_patch_triangle_cap": sp_cap,
			"horizon_triangle_baseline": hz_cap,
			"max_draw_calls_budget": dc_cap,
			"max_active_triangles_budget": act_tri_cap,
		},
		"checks": {
			"cpu_process_p95_ok": cpu_process_p95_ok,
			"cpu_frame_p95_ok": cpu_frame_p95_ok,
			"cpu_frame_p99_ok": cpu_frame_p99_ok,
			"gpu_frame_p95_ok": gpu_frame_p95_ok,
			"gpu_frame_p99_ok": gpu_frame_p99_ok,
			"headroom_ok": headroom_ok,
			"surface_patch_ok": sp_ok,
			"horizon_ok": hz_ok,
			"draw_calls_ok": dc_ok,
			"active_triangles_ok": act_tri_ok,
			"spikes_33ms_ok": spikes_33_ok,
			"spikes_50ms_ok": spikes_50_ok,
		},
		"effective_frame": {
			"p50_ms": eff_p50["effective_frame_ms"],
			"p95_ms": eff_p95["effective_frame_ms"],
			"p99_ms": eff_p99["effective_frame_ms"],
			"bottleneck_domain": eff_p95["bottleneck_domain"],
			"basis": eff_p95["basis"],
			"cpu_gpu_summed": false,
		},
		"pass_breakdown": pass_breakdown,
		"pass_overruns": pass_overruns,
		"measured_active_passes_sum_ms": snappedf(measured_passes_sum_ms, 0.001) if not norm_passes.is_empty() else null,
		"remaining_headroom_ms": remaining_headroom_ms,
	}
