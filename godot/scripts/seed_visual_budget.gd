class_name SeedVisualBudget
extends RefCounted

## WP-070-U: Visual Budget Ledger, Tier Policy & Honest Degradation Governor.
##
## Implements Astra v0.7.0 Visual Architecture Plan Section 10:
## - Explicit RTX 3060 / M5 Pro 1080p High 16.67 ms GPU stage budget ledger:
##     base_geometry     : 4.50 ms
##     shadows           : 2.00 ms
##     lighting_ao_gi    : 2.50 ms
##     water_reflections : 1.80 ms
##     sky_clouds_aerial : 1.50 ms
##     post_aa_ui        : 1.20 ms
##     headroom          : 3.17 ms
##     total             : 16.67 ms
## - Explicit CPU & streaming commit budgets:
##     main_p95_ms           <= 8.0 ms
##     terrain_commit_p95_ms <= 2.0 ms
##     collision_gap_frames  == 0
## - 4-tier visual policy (`Low / Medium / High / Ultra`) that scales strictly
##   rendering/visual budgets while keeping foundation, bearing, building placement,
##   walkability, and city composition 100% invariant across all 4 tiers.
## - Honest runtime verification & degradation telemetry: explicitly flags
##   `gpu_frame_time_unverified = true` under headless/Dummy backends and NEVER
##   claims 60 FPS without genuine measured GPU frame-time evidence.
## - Pure `RefCounted`: creates 0 Nodes and 0 RIDs (guaranteed 0 orphan leaks).

const SCHEMA_VERSION: String = "seed_visual_budget_v07_v1"
const TARGET_RESOLUTION: String = "1920x1080"
const TARGET_TIER: String = "High"
const TARGET_FPS: float = 60.0
const TARGET_FRAME_BUDGET_MS: float = 16.67
const MIN_REAL_GPU_SAMPLES_FOR_60FPS_CLAIM: int = 30
const MAX_RING_SAMPLES: int = 240

const TARGET_HARDWARE_PLATFORMS: Array[String] = [
	"nvidia_rtx_3060_1080p_high",
	"apple_m5_pro_1080p_high",
]

const QUALITY_TIERS: Array[String] = [
	"Low",
	"Medium",
	"High",
	"Ultra",
]

const STAGE_ORDER: Array[String] = [
	"base_geometry",
	"shadows",
	"lighting_ao_gi",
	"water_reflections",
	"sky_clouds_aerial",
	"post_aa_ui",
	"headroom",
]

## Authoritative 1080p High 16.67 ms GPU stage budget ledger (Astra Plan Section 10).
const HIGH_STAGE_BUDGET_MS: Dictionary = {
	"base_geometry": 4.5,
	"shadows": 2.0,
	"lighting_ao_gi": 2.5,
	"water_reflections": 1.8,
	"sky_clouds_aerial": 1.5,
	"post_aa_ui": 1.2,
	"headroom": 3.17,
}

## Authoritative CPU frame, terrain commit, and collision continuity targets.
const CPU_BUDGET_TARGETS: Dictionary = {
	"main_p95_ms": 8.0,
	"terrain_commit_p95_ms": 2.0,
	"single_commit_stall_ms_max": 8.0,
	"collision_gap_frames_max": 0,
}

## Structural, gameplay, and composition guarantees that MUST remain 100% invariant
## across Low / Medium / High / Ultra quality tiers and under every degradation step.
const COMPOSITION_INVARIANTS: Dictionary = {
	"foundation_invariant": true,
	"bearing_invariant": true,
	"building_placement_invariant": true,
	"walkability_invariant": true,
	"city_composition_invariant": true,
	"citadel_uniform_scale_invariant": true,
	"locked_hero_cameras_invariant": true,
	"hydro_mill_physics_invariant": true,
	"legacy_single_entity_340k_cap_removed": true,
}

## Authoritative Low / Medium / High / Ultra visual-only tier policies aligned with
## Astra Plan Section 10, SeedLightingFrame, SeedWaterDomainRenderer, and SeedHabitatRenderer.
const TIER_VISUAL_POLICIES: Dictionary = {
	"Low": {
		"quality_tier": "Low",
		"tier_index": 0,
		"near_terrain_voxel_m": 0.25,
		"near_terrain_focus_voxel_m": 0.25,
		"near_terrain_high_precision_radius_m": 48.0,
		"ssao_mode": "simplified",
		"ssao_enabled": false,
		"ssil_mode": "off",
		"ssil_enabled": false,
		"sdfgi_mode": "off",
		"sdfgi_enabled": false,
		"reflection_mode": "sky_probe",
		"planar_reflection_enabled": false,
		"ssr_enabled": false,
		"foliage_mode": "simplified_density",
		"foliage_density_scale": 0.45,
		"foliage_draw_distance_m": 220.0,
		"district_cull_distance_m": 900.0,
		"citadel_cull_distance_m": 2800.0,
		"hlod_distances_m": [40.0, 110.0, 280.0],
		"district_shadow_distance_m": 90.0,
		"citadel_shadow_distance_m": 160.0,
		"detail_trim_cull_distance_m": 140.0,
		"arcade_trim_vis_end_m": 140.0,
		"arcade_macro_vis_end_m": 450.0,
		"plinth_vis_end_m": 180.0,
		"plinth_shadow_distance_m": 75.0,
		"prop_medium_vis_end_m": 120.0,
		"prop_small_vis_end_m": 65.0,
		"prop_shadow_distance_m": 60.0,
		"citadel_far_lod_tier": 2,
		"shadow_max_distance_m": 120.0,
		"shadow_splits": 1,
		"volumetric_fog_enabled": false,
		"volumetric_fog_samples": 0,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 550,
		"soft_triangle_target": 700000,
		"soft_visible_triangle_target": 2600000,
		"soft_shadow_triangle_target": 1200000,
		"soft_shadow_draw_call_target": 700,
		"stage_budget_ms": {
			"base_geometry": 3.2,
			"shadows": 1.1,
			"lighting_ao_gi": 1.3,
			"water_reflections": 0.9,
			"sky_clouds_aerial": 0.9,
			"post_aa_ui": 0.8,
			"headroom": 8.47,
		},
	},
	"Medium": {
		"quality_tier": "Medium",
		"tier_index": 1,
		"near_terrain_voxel_m": 0.25,
		"near_terrain_focus_voxel_m": 0.125,
		"near_terrain_high_precision_radius_m": 72.0,
		"ssao_mode": "standard",
		"ssao_enabled": true,
		"ssil_mode": "optional",
		"ssil_enabled": false,
		"sdfgi_mode": "off",
		"sdfgi_enabled": false,
		"reflection_mode": "probe",
		"planar_reflection_enabled": false,
		"ssr_enabled": false,
		"foliage_mode": "standard",
		"foliage_density_scale": 0.72,
		"foliage_draw_distance_m": 320.0,
		"district_cull_distance_m": 1250.0,
		"citadel_cull_distance_m": 2800.0,
		"hlod_distances_m": [56.0, 160.0, 420.0],
		"district_shadow_distance_m": 115.0,
		"citadel_shadow_distance_m": 210.0,
		"detail_trim_cull_distance_m": 180.0,
		"arcade_trim_vis_end_m": 170.0,
		"arcade_macro_vis_end_m": 650.0,
		"plinth_vis_end_m": 260.0,
		"plinth_shadow_distance_m": 100.0,
		"prop_medium_vis_end_m": 155.0,
		"prop_small_vis_end_m": 85.0,
		"prop_shadow_distance_m": 85.0,
		"citadel_far_lod_tier": 2,
		"shadow_max_distance_m": 240.0,
		"shadow_splits": 2,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 48,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 950,
		"soft_triangle_target": 1050000,
		"soft_visible_triangle_target": 3600000,
		"soft_shadow_triangle_target": 1800000,
		"soft_shadow_draw_call_target": 950,
		"stage_budget_ms": {
			"base_geometry": 3.9,
			"shadows": 1.6,
			"lighting_ao_gi": 2.0,
			"water_reflections": 1.3,
			"sky_clouds_aerial": 1.2,
			"post_aa_ui": 1.0,
			"headroom": 5.67,
		},
	},
	"High": {
		"quality_tier": "High",
		"tier_index": 2,
		"near_terrain_voxel_m": 0.125,
		"near_terrain_focus_voxel_m": 0.0625,
		"near_terrain_high_precision_radius_m": 96.0,
		"ssao_mode": "standard",
		"ssao_enabled": true,
		"ssil_mode": "on",
		"ssil_enabled": true,
		"sdfgi_mode": "measured_pending",
		"sdfgi_enabled": false,
		"reflection_mode": "local_realtime",
		"planar_reflection_enabled": true,
		"ssr_enabled": true,
		"foliage_mode": "full_near",
		"foliage_density_scale": 1.0,
		"foliage_draw_distance_m": 460.0,
		"district_cull_distance_m": 1800.0,
		"citadel_cull_distance_m": 2800.0,
		"hlod_distances_m": [72.0, 220.0, 650.0],
		"district_shadow_distance_m": 140.0,
		"citadel_shadow_distance_m": 260.0,
		"detail_trim_cull_distance_m": 220.0,
		"arcade_trim_vis_end_m": 200.0,
		"arcade_macro_vis_end_m": 900.0,
		"plinth_vis_end_m": 380.0,
		"plinth_shadow_distance_m": 130.0,
		"prop_medium_vis_end_m": 190.0,
		"prop_small_vis_end_m": 100.0,
		"prop_shadow_distance_m": 110.0,
		"citadel_far_lod_tier": 2,
		"shadow_max_distance_m": 420.0,
		"shadow_splits": 4,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 64,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 1500,
		"soft_triangle_target": 1500000,
		"soft_visible_triangle_target": 5000000,
		"soft_shadow_triangle_target": 2500000,
		"soft_shadow_draw_call_target": 1200,
		"stage_budget_ms": {
			"base_geometry": 4.5,
			"shadows": 2.0,
			"lighting_ao_gi": 2.5,
			"water_reflections": 1.8,
			"sky_clouds_aerial": 1.5,
			"post_aa_ui": 1.2,
			"headroom": 3.17,
		},
	},
	"Ultra": {
		"quality_tier": "Ultra",
		"tier_index": 3,
		"near_terrain_voxel_m": 0.0625,
		"near_terrain_focus_voxel_m": 0.0625,
		"near_terrain_high_precision_radius_m": 160.0,
		"ssao_mode": "high",
		"ssao_enabled": true,
		"ssil_mode": "on",
		"ssil_enabled": true,
		"sdfgi_mode": "on",
		"sdfgi_enabled": true,
		"reflection_mode": "high_quality",
		"planar_reflection_enabled": true,
		"ssr_enabled": true,
		"foliage_mode": "extended_distance",
		"foliage_density_scale": 1.25,
		"foliage_draw_distance_m": 640.0,
		"district_cull_distance_m": 2600.0,
		"citadel_cull_distance_m": 3200.0,
		"hlod_distances_m": [110.0, 320.0, 1100.0],
		"district_shadow_distance_m": 190.0,
		"citadel_shadow_distance_m": 360.0,
		"detail_trim_cull_distance_m": 320.0,
		"arcade_trim_vis_end_m": 260.0,
		"arcade_macro_vis_end_m": 1400.0,
		"plinth_vis_end_m": 600.0,
		"plinth_shadow_distance_m": 180.0,
		"prop_medium_vis_end_m": 240.0,
		"prop_small_vis_end_m": 130.0,
		"prop_shadow_distance_m": 150.0,
		"citadel_far_lod_tier": 1,
		"shadow_max_distance_m": 600.0,
		"shadow_splits": 4,
		"volumetric_fog_enabled": true,
		"volumetric_fog_samples": 96,
		"district_occluder_culling_enabled": true,
		"internal_hidden_face_culling_enabled": true,
		"shared_material_atlas_required": true,
		"soft_draw_call_target": 2600,
		"soft_triangle_target": 2600000,
		"soft_visible_triangle_target": 7500000,
		"soft_shadow_triangle_target": 4200000,
		"soft_shadow_draw_call_target": 1700,
		"stage_budget_ms": {
			"base_geometry": 4.5,
			"shadows": 2.0,
			"lighting_ao_gi": 2.5,
			"water_reflections": 1.8,
			"sky_clouds_aerial": 1.5,
			"post_aa_ui": 1.2,
			"headroom": 3.17,
		},
	},
}

## Visual-only degradation ladder: NEVER alters foundations, bearings, building placement,
## walkability, collision shapes, or city composition.
const DEGRADATION_ACTIONS_BY_STAGE: Dictionary = {
	"base_geometry": [
		"tighten_district_hlod_distance",
		"enable_aggressive_terrain_occluder_cull",
		"reduce_foliage_draw_distance",
	],
	"shadows": [
		"step_down_shadow_distance_experiment",
		"disable_far_small_prop_shadows",
	],
	"lighting_ao_gi": [
		"disable_optional_sdfgi",
		"step_down_ssil_to_off",
		"simplify_ssao_samples",
	],
	"water_reflections": [
		"reduce_planar_reflection_resolution",
		"fallback_water_reflections_to_probe",
	],
	"sky_clouds_aerial": [
		"reduce_volumetric_fog_samples",
		"reduce_cloud_raymarch_steps",
	],
	"post_aa_ui": [
		"step_down_msaa_level",
		"disable_optional_glow_pass",
	],
	"cpu_main": [
		"throttle_non_critical_hlod_rebuilds_per_frame",
		"batch_district_visibility_updates",
	],
	"terrain_commit": [
		"limit_terrain_tile_commits_to_1_per_frame",
		"defer_low_error_refinement_tiles",
	],
}

var _quality_tier: String = TARGET_TIER
var _cpu_frame_samples_ms: Array[float] = []
var _terrain_commit_samples_ms: Array[float] = []
var _gpu_frame_samples_ms: Array[float] = []
var _gpu_stage_samples_ms: Dictionary = {}
var _collision_gap_frames_total: int = 0
var _active_degradation_level: int = 0
var _last_degradation_report: Dictionary = {}
var _last_site_metrics: Dictionary = {}
var _last_visible_triangles: int = 0
var _last_shadow_triangles: int = 0
var _last_visible_draw_calls: int = 0
var _last_shadow_draw_calls: int = 0


# ============================================================================
# 1. Static Tier Normalization, Ledger Queries & Backend Honesty Probe
# ============================================================================

static func normalize_quality_tier(raw_tier: String) -> String:
	var clean: String = raw_tier.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"med", "medium":
			return "Medium"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return TARGET_TIER


static func get_high_stage_budget_ledger() -> Dictionary:
	return HIGH_STAGE_BUDGET_MS.duplicate(true)


static func get_stage_budget_sum_ms(ledger: Dictionary = HIGH_STAGE_BUDGET_MS) -> float:
	var total: float = 0.0
	for st: String in STAGE_ORDER:
		total += float(ledger.get(st, 0.0))
	return snappedf(total, 0.001)


static func get_cpu_budget_targets() -> Dictionary:
	return CPU_BUDGET_TARGETS.duplicate(true)


static func get_tier_visual_policy(tier: String) -> Dictionary:
	var norm: String = normalize_quality_tier(tier)
	var pol: Dictionary = (TIER_VISUAL_POLICIES[norm] as Dictionary).duplicate(true)
	pol["invariants"] = COMPOSITION_INVARIANTS.duplicate(true)
	pol["cpu_targets"] = CPU_BUDGET_TARGETS.duplicate(true)
	pol["target_frame_budget_ms"] = TARGET_FRAME_BUDGET_MS
	pol["target_resolution"] = TARGET_RESOLUTION
	pol["target_platforms"] = TARGET_HARDWARE_PLATFORMS.duplicate()
	return pol


static func get_composition_invariants() -> Dictionary:
	return COMPOSITION_INVARIANTS.duplicate(true)


## Probes the active Godot rendering backend to determine whether real GPU frame
## timings can be trusted. Under headless / Dummy / software rendering, ALWAYS
## flags `gpu_frame_time_unverified = true` and `can_claim_60fps = false`.
static func probe_gpu_verification_context() -> Dictionary:
	var backend: Dictionary = SeedLightingFrame.probe_rendering_backend()
	var is_headless: bool = bool(backend.get("is_headless", true))
	var has_rd: bool = bool(backend.get("has_rendering_device", false))
	var native_fp: bool = bool(backend.get("native_forward_plus_active", false))
	var backend_class: String = str(backend.get("backend_class", "dummy_headless"))
	var gpu_device: String = str(backend.get("gpu_device", "Dummy/Headless"))

	var real_gpu_capable: bool = (not is_headless) and has_rd and native_fp and (not gpu_device.to_lower().contains("dummy"))
	var reason: String = ""
	if is_headless:
		reason = "headless_display_server_active"
	elif not has_rd:
		reason = "no_rendering_device"
	elif not native_fp:
		reason = "non_forward_plus_backend:%s" % backend_class
	elif gpu_device.to_lower().contains("dummy"):
		reason = "dummy_gpu_adapter"

	return {
		"schema": SCHEMA_VERSION,
		"is_headless": is_headless,
		"has_rendering_device": has_rd,
		"native_forward_plus_active": native_fp,
		"backend_class": backend_class,
		"rendering_method": str(backend.get("rendering_method", "dummy")),
		"rendering_driver": str(backend.get("rendering_driver", "dummy")),
		"gpu_device": gpu_device,
		"gpu_vendor": str(backend.get("gpu_vendor", "None")),
		"real_gpu_timing_capable": real_gpu_capable,
		"gpu_frame_time_verified": false,
		"gpu_frame_time_unverified": not real_gpu_capable,
		"gpu_verification_status": "awaiting_real_gpu_samples" if real_gpu_capable else "gpu_frame_time_unverified",
		"unverified_reason": reason,
		"can_claim_60fps": false,
		"fps_claim_status": "unverified_headless_dummy" if not real_gpu_capable else "insufficient_gpu_samples",
	}


## Computes a canonical, strictly visual-tier-invariant SHA-256 digest over
## structural foundation, bearing, building placement, walkability, Citadel uniform
## transforms, locked hero cameras, and legacy retirement records.
## Visual-only knobs (quality_tier, SSAO, SSIL, SDFGI, HLOD distance, shadow splits,
## foliage density) are deliberately excluded so Low / Medium / High / Ultra MUST
## produce the exact same digest.
static func compute_tier_invariant_composition_digest(site_state: Dictionary) -> String:
	var canonical: Dictionary = {
		"schema": "seed_tier_invariant_composition_v07_v1",
		"site_revision": int(site_state.get("site_revision", 0)),
		"packet_hash": str(site_state.get("packet_hash", "")),
		"root_spec_digest": str(site_state.get("root_spec_digest", "")),
		"normalized_bundle_digest": str(site_state.get("normalized_bundle_digest", "")),
		"block_count": int(site_state.get("block_count", 0)),
		"building_count": int(site_state.get("building_count", 0)),
		"citadel_structure_count": int(site_state.get("citadel_structure_count", 0)),
		"citadel_segment_count": int(site_state.get("citadel_segment_count", 0)),
		"building_placements_digest": str(site_state.get("building_placements_digest", "")),
		"citadel_transforms_digest": str(site_state.get("citadel_transforms_digest", "")),
		"bearing_support_digest": str(site_state.get("bearing_support_digest", "")),
		"walkability_clearances_digest": str(site_state.get("walkability_clearances_digest", "")),
		"locked_hero_cameras_digest": str(site_state.get("locked_hero_cameras_digest", "")),
		"retired_legacy_ids": _sorted_string_array(site_state.get("retired_legacy_ids", [])),
		"invariants": COMPOSITION_INVARIANTS,
	}
	return sha256_canonical_json(canonical)


static func sha256_canonical_json(value: Variant) -> String:
	var serialized: String = _canonical_json_encode(value)
	var ctx := HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(serialized.to_utf8_buffer())
	return ctx.finish().hex_encode()


# ============================================================================
# 2. Instance State, Sample Recording & Degradation Evaluation
# ============================================================================

func set_quality_tier(tier: String) -> Dictionary:
	_quality_tier = normalize_quality_tier(tier)
	return get_tier_visual_policy(_quality_tier)


func get_quality_tier() -> String:
	return _quality_tier


func reset_samples() -> void:
	_cpu_frame_samples_ms.clear()
	_terrain_commit_samples_ms.clear()
	_gpu_frame_samples_ms.clear()
	_gpu_stage_samples_ms.clear()
	_collision_gap_frames_total = 0
	_active_degradation_level = 0
	_last_degradation_report.clear()
	_last_site_metrics.clear()
	_last_visible_triangles = 0
	_last_shadow_triangles = 0
	_last_visible_draw_calls = 0
	_last_shadow_draw_calls = 0


func record_geometry_metrics(
	visible_triangles: int,
	shadow_triangles: int,
	visible_draw_calls: int = 0,
	shadow_draw_calls: int = 0
) -> void:
	_last_visible_triangles = maxi(visible_triangles, 0)
	_last_shadow_triangles = maxi(shadow_triangles, 0)
	_last_visible_draw_calls = maxi(visible_draw_calls, 0)
	_last_shadow_draw_calls = maxi(shadow_draw_calls, 0)


func get_geometry_budget_summary() -> Dictionary:
	var policy: Dictionary = get_tier_visual_policy(_quality_tier)
	var vis_budget: int = int(policy.get("soft_visible_triangle_target", 5000000))
	var sh_budget: int = int(policy.get("soft_shadow_triangle_target", 2500000))
	var sh_dc_budget: int = int(policy.get("soft_shadow_draw_call_target", 1200))
	var sh_ratio: float = (float(_last_shadow_triangles) / float(maxi(_last_visible_triangles, 1))) if _last_visible_triangles > 0 else 0.0
	return {
		"quality_tier": _quality_tier,
		"visible_triangles": _last_visible_triangles,
		"shadow_triangles": _last_shadow_triangles,
		"visible_draw_calls": _last_visible_draw_calls,
		"shadow_draw_calls": _last_shadow_draw_calls,
		"visible_triangle_budget": vis_budget,
		"shadow_triangle_budget": sh_budget,
		"shadow_draw_call_budget": sh_dc_budget,
		"visible_within_budget": _last_visible_triangles <= vis_budget,
		"shadow_within_budget": _last_shadow_triangles <= sh_budget,
		"shadow_draw_calls_within_budget": _last_shadow_draw_calls <= sh_dc_budget,
		"shadow_ratio": snappedf(sh_ratio, 0.0001),
	}


func record_cpu_frame_ms(frame_ms: float) -> void:
	if is_nan(frame_ms) or is_inf(frame_ms) or frame_ms < 0.0:
		return
	_push_capped_sample(_cpu_frame_samples_ms, frame_ms)


func record_terrain_commit_ms(commit_ms: float) -> void:
	if is_nan(commit_ms) or is_inf(commit_ms) or commit_ms < 0.0:
		return
	_push_capped_sample(_terrain_commit_samples_ms, commit_ms)


func record_collision_gap_frames(gap_frames: int) -> void:
	if gap_frames > 0:
		_collision_gap_frames_total += gap_frames


## Records measured GPU stage timings ONLY when executing on a real GPU backend.
## Under headless/Dummy, GPU samples are strictly refused for 60 FPS verification
## so headless runs can never fabricate real GPU frame-time signoff.
func record_gpu_stage_timings(stage_ms: Dictionary) -> Dictionary:
	var ctx: Dictionary = probe_gpu_verification_context()
	if not bool(ctx.get("real_gpu_timing_capable", false)):
		return {
			"accepted": false,
			"gpu_frame_time_unverified": true,
			"reason": str(ctx.get("unverified_reason", "headless_dummy_backend")),
		}

	var frame_sum: float = 0.0
	for st: String in STAGE_ORDER:
		if st == "headroom":
			continue
		if stage_ms.has(st):
			var v: float = float(stage_ms[st])
			if not is_nan(v) and not is_inf(v) and v >= 0.0:
				frame_sum += v
				if not _gpu_stage_samples_ms.has(st):
					_gpu_stage_samples_ms[st] = []
				var arr: Array = _gpu_stage_samples_ms[st] as Array
				if arr.size() >= MAX_RING_SAMPLES:
					arr.pop_front()
				arr.append(v)

	if frame_sum > 0.0:
		_push_capped_sample(_gpu_frame_samples_ms, frame_sum)
	return {
		"accepted": true,
		"gpu_frame_time_unverified": false,
		"recorded_frame_ms": snappedf(frame_sum, 0.001),
		"gpu_sample_count": _gpu_frame_samples_ms.size(),
	}


func evaluate_degradation(metrics: Dictionary = {}) -> Dictionary:
	var ctx: Dictionary = probe_gpu_verification_context()
	var policy: Dictionary = get_tier_visual_policy(_quality_tier)
	var stage_budget: Dictionary = policy.get("stage_budget_ms", HIGH_STAGE_BUDGET_MS) as Dictionary

	if metrics.has("cpu_frame_ms"):
		record_cpu_frame_ms(float(metrics["cpu_frame_ms"]))
	if metrics.has("terrain_commit_ms"):
		record_terrain_commit_ms(float(metrics["terrain_commit_ms"]))
	if metrics.has("collision_gap_frames"):
		record_collision_gap_frames(int(metrics["collision_gap_frames"]))
	if not metrics.is_empty():
		_last_site_metrics = metrics.duplicate(true)

	var cpu_p95: float = _compute_percentile(_cpu_frame_samples_ms, 0.95)
	var commit_p95: float = _compute_percentile(_terrain_commit_samples_ms, 0.95)
	var commit_max: float = _compute_max(_terrain_commit_samples_ms)

	var real_gpu_capable: bool = bool(ctx.get("real_gpu_timing_capable", false))
	var real_gpu_samples_ready: bool = real_gpu_capable and (_gpu_frame_samples_ms.size() >= MIN_REAL_GPU_SAMPLES_FOR_60FPS_CLAIM)
	var gpu_frame_time_verified: bool = real_gpu_samples_ready
	var gpu_frame_time_unverified: bool = not gpu_frame_time_verified

	# Allow synthetic stage metrics ONLY for offline governor policy stress-testing;
	# synthetic input NEVER flips gpu_frame_time_unverified to false or claims 60 FPS!
	var synthetic_stages: Dictionary = {}
	if metrics.has("synthetic_gpu_stages_ms") and metrics["synthetic_gpu_stages_ms"] is Dictionary:
		synthetic_stages = metrics["synthetic_gpu_stages_ms"] as Dictionary

	var active_stage_measures: Dictionary = {}
	var stage_deltas_ms: Dictionary = {}
	var overrun_stages: Array[String] = []
	var recommended_actions: Array[String] = []
	var action_seen: Dictionary = {}

	for st: String in STAGE_ORDER:
		if st == "headroom":
			continue
		var budget_v: float = float(stage_budget.get(st, HIGH_STAGE_BUDGET_MS.get(st, 0.0)))
		var measured_v: Variant = null
		if real_gpu_capable and _gpu_stage_samples_ms.has(st):
			var s_arr: Array = _gpu_stage_samples_ms[st] as Array
			if not s_arr.is_empty():
				var typed_arr: Array[float] = []
				for sv: Variant in s_arr:
					typed_arr.append(float(sv))
				measured_v = _compute_percentile(typed_arr, 0.95)
		elif synthetic_stages.has(st):
			measured_v = float(synthetic_stages[st])

		if measured_v != null:
			var mv: float = float(measured_v)
			active_stage_measures[st] = snappedf(mv, 0.001)
			var delta: float = snappedf(mv - budget_v, 0.001)
			stage_deltas_ms[st] = delta
			if mv > budget_v + 0.001:
				overrun_stages.append(st)
				_append_unique_actions(recommended_actions, action_seen, DEGRADATION_ACTIONS_BY_STAGE.get(st, []))

	var cpu_main_ok: bool = _cpu_frame_samples_ms.is_empty() or (cpu_p95 <= float(CPU_BUDGET_TARGETS["main_p95_ms"]))
	var terrain_commit_ok: bool = _terrain_commit_samples_ms.is_empty() or (commit_p95 <= float(CPU_BUDGET_TARGETS["terrain_commit_p95_ms"]))
	var collision_ok: bool = _collision_gap_frames_total <= int(CPU_BUDGET_TARGETS["collision_gap_frames_max"])

	if not cpu_main_ok:
		overrun_stages.append("cpu_main")
		_append_unique_actions(recommended_actions, action_seen, DEGRADATION_ACTIONS_BY_STAGE["cpu_main"])
	if not terrain_commit_ok:
		overrun_stages.append("terrain_commit")
		_append_unique_actions(recommended_actions, action_seen, DEGRADATION_ACTIONS_BY_STAGE["terrain_commit"])

	var active_tris: int = int(metrics.get("visible_triangles", metrics.get("active_triangles", _last_visible_triangles)))
	var shadow_tris: int = int(metrics.get("shadow_triangles", _last_shadow_triangles))
	var draw_calls: int = int(metrics.get("visible_draw_calls", metrics.get("draw_calls", _last_visible_draw_calls)))
	var shadow_dc: int = int(metrics.get("shadow_draw_calls", _last_shadow_draw_calls))
	if metrics.has("visible_triangles") or metrics.has("shadow_triangles") or metrics.has("shadow_draw_calls"):
		record_geometry_metrics(active_tris, shadow_tris, draw_calls, shadow_dc)
	var tri_target: int = int(policy.get("soft_triangle_target", 1500000))
	var vis_tri_budget: int = int(policy.get("soft_visible_triangle_target", 5000000))
	var sh_tri_budget: int = int(policy.get("soft_shadow_triangle_target", 2500000))
	var sh_dc_budget: int = int(policy.get("soft_shadow_draw_call_target", 1200))
	var dc_target: int = int(policy.get("soft_draw_call_target", 1500))
	var eff_tri_limit: int = tri_target if metrics.has("active_triangles") and not metrics.has("visible_triangles") else vis_tri_budget
	if active_tris > eff_tri_limit:
		if not overrun_stages.has("base_geometry"):
			overrun_stages.append("base_geometry")
		_append_unique_actions(recommended_actions, action_seen, DEGRADATION_ACTIONS_BY_STAGE["base_geometry"])
	if draw_calls > dc_target:
		if not overrun_stages.has("base_geometry"):
			overrun_stages.append("base_geometry")
		_append_unique_actions(recommended_actions, action_seen, ["merge_district_multimesh_batches", "tighten_district_hlod_distance"])
	if shadow_tris > sh_tri_budget or shadow_dc > sh_dc_budget:
		if not overrun_stages.has("shadows"):
			overrun_stages.append("shadows")
		_append_unique_actions(recommended_actions, action_seen, DEGRADATION_ACTIONS_BY_STAGE["shadows"])

	var deg_level: int = clampi(overrun_stages.size(), 0, 4)
	if deg_level >= 3 and _quality_tier != "Low":
		_append_unique_actions(recommended_actions, action_seen, ["step_down_quality_tier_visual_only"])
	_active_degradation_level = deg_level

	var gpu_p95_ms: Variant = null
	if real_gpu_capable and not _gpu_frame_samples_ms.is_empty():
		gpu_p95_ms = snappedf(_compute_percentile(_gpu_frame_samples_ms, 0.95), 0.001)

	var can_claim_60fps: bool = (
		gpu_frame_time_verified
		and gpu_p95_ms != null
		and float(gpu_p95_ms) <= TARGET_FRAME_BUDGET_MS
		and cpu_main_ok
		and terrain_commit_ok
		and collision_ok
		and overrun_stages.is_empty()
	)

	var fps_claim_status: String = "verified_60fps_within_budget"
	if gpu_frame_time_unverified:
		fps_claim_status = "gpu_frame_time_unverified"
	elif not can_claim_60fps:
		fps_claim_status = "over_budget_degradation_active"

	var report: Dictionary = {
		"ok": collision_ok and cpu_main_ok and terrain_commit_ok,
		"schema": SCHEMA_VERSION,
		"quality_tier": _quality_tier,
		"target_resolution": TARGET_RESOLUTION,
		"target_fps": TARGET_FPS,
		"target_frame_budget_ms": TARGET_FRAME_BUDGET_MS,
		"target_platforms": TARGET_HARDWARE_PLATFORMS.duplicate(),
		"gpu_frame_time_verified": gpu_frame_time_verified,
		"gpu_frame_time_unverified": gpu_frame_time_unverified,
		"gpu_verification_status": "verified_real_gpu" if gpu_frame_time_verified else "gpu_frame_time_unverified",
		"unverified_reason": str(ctx.get("unverified_reason", "")) if not real_gpu_capable else ("insufficient_real_gpu_samples" if not real_gpu_samples_ready else ""),
		"can_claim_60fps": can_claim_60fps,
		"fps_claim_status": fps_claim_status,
		"measured_gpu_p95_ms": gpu_p95_ms,
		"gpu_sample_count": _gpu_frame_samples_ms.size(),
		"synthetic_gpu_input_used": not synthetic_stages.is_empty(),
		"high_stage_budget_ms": HIGH_STAGE_BUDGET_MS.duplicate(true),
		"high_stage_budget_sum_ms": get_stage_budget_sum_ms(HIGH_STAGE_BUDGET_MS),
		"active_tier_stage_budget_ms": stage_budget.duplicate(true),
		"measured_stage_ms": active_stage_measures,
		"stage_deltas_ms": stage_deltas_ms,
		"cpu_budget_targets": CPU_BUDGET_TARGETS.duplicate(true),
		"cpu_measured": {
			"main_sample_count": _cpu_frame_samples_ms.size(),
			"main_p95_ms": snappedf(cpu_p95, 0.001) if not _cpu_frame_samples_ms.is_empty() else 0.0,
			"main_within_budget": cpu_main_ok,
			"terrain_commit_sample_count": _terrain_commit_samples_ms.size(),
			"terrain_commit_p95_ms": snappedf(commit_p95, 0.001) if not _terrain_commit_samples_ms.is_empty() else 0.0,
			"terrain_commit_max_ms": snappedf(commit_max, 0.001) if not _terrain_commit_samples_ms.is_empty() else 0.0,
			"terrain_commit_within_budget": terrain_commit_ok,
			"collision_gap_frames_total": _collision_gap_frames_total,
			"collision_gap_zero": collision_ok,
		},
		"geometry_measured": {
			"visible_triangles": active_tris,
			"shadow_triangles": shadow_tris,
			"visible_draw_calls": draw_calls,
			"shadow_draw_calls": shadow_dc,
			"visible_triangle_budget": vis_tri_budget,
			"shadow_triangle_budget": sh_tri_budget,
			"shadow_draw_call_budget": sh_dc_budget,
			"visible_within_budget": active_tris <= vis_tri_budget,
			"shadow_within_budget": shadow_tris <= sh_tri_budget,
			"shadow_draw_calls_within_budget": shadow_dc <= sh_dc_budget,
			"shadow_ratio": snappedf(float(shadow_tris) / float(maxi(active_tris, 1)), 0.0001) if active_tris > 0 else 0.0,
		},
		"degradation_level": deg_level,
		"overrun_stages": overrun_stages,
		"recommended_actions": recommended_actions,
		"invariants_preserved": true,
		"composition_invariants": COMPOSITION_INVARIANTS.duplicate(true),
		"backend": ctx,
	}
	_last_degradation_report = report
	return report.duplicate(true)


func build_telemetry_report(site_snapshot: Dictionary = {}) -> Dictionary:
	var deg: Dictionary = evaluate_degradation(site_snapshot)
	var policy: Dictionary = get_tier_visual_policy(_quality_tier)
	var comp_digest: String = ""
	if not site_snapshot.is_empty():
		comp_digest = compute_tier_invariant_composition_digest(site_snapshot)

	return {
		"schema": SCHEMA_VERSION,
		"quality_tier": _quality_tier,
		"tier_visual_policy": policy,
		"high_stage_budget_ledger_ms": HIGH_STAGE_BUDGET_MS.duplicate(true),
		"high_stage_budget_total_ms": get_stage_budget_sum_ms(HIGH_STAGE_BUDGET_MS),
		"cpu_budget_targets": CPU_BUDGET_TARGETS.duplicate(true),
		"degradation": deg,
		"geometry_budget": deg.get("geometry_measured", get_geometry_budget_summary()),
		"gpu_frame_time_unverified": bool(deg.get("gpu_frame_time_unverified", true)),
		"gpu_verification_status": str(deg.get("gpu_verification_status", "gpu_frame_time_unverified")),
		"can_claim_60fps": bool(deg.get("can_claim_60fps", false)),
		"composition_invariants": COMPOSITION_INVARIANTS.duplicate(true),
		"tier_invariant_composition_digest": comp_digest,
	}


func get_last_degradation_report() -> Dictionary:
	if _last_degradation_report.is_empty():
		return evaluate_degradation({})
	return _last_degradation_report.duplicate(true)


# ============================================================================
# 3. Internal Math & Canonical Encoding Helpers
# ============================================================================

static func _push_capped_sample(arr: Array[float], val: float) -> void:
	if arr.size() >= MAX_RING_SAMPLES:
		arr.pop_front()
	arr.append(val)


static func _compute_percentile(samples: Array[float], q: float) -> float:
	if samples.is_empty():
		return 0.0
	var sorted_s: Array[float] = samples.duplicate()
	sorted_s.sort()
	var idx: int = clampi(int(ceil(float(sorted_s.size()) * clampf(q, 0.0, 1.0))) - 1, 0, sorted_s.size() - 1)
	return sorted_s[idx]


static func _compute_max(samples: Array[float]) -> float:
	var m: float = 0.0
	for v: float in samples:
		if v > m:
			m = v
	return m


static func _append_unique_actions(out: Array[String], seen: Dictionary, raw: Variant) -> void:
	if not (raw is Array):
		return
	for item_v: Variant in (raw as Array):
		var a: String = str(item_v).strip_edges()
		if not a.is_empty() and not seen.has(a):
			seen[a] = true
			out.append(a)


static func _sorted_string_array(raw: Variant) -> Array[String]:
	var out: Array[String] = []
	if raw is Array:
		for item_v: Variant in (raw as Array):
			out.append(str(item_v))
	out.sort()
	return out


static func _canonical_json_encode(v: Variant) -> String:
	if v == null:
		return "null"
	if v is bool:
		return "true" if (v as bool) else "false"
	if v is int:
		return str(v as int)
	if v is float:
		var fv: float = float(v)
		if is_nan(fv) or is_inf(fv):
			return "0"
		if absf(fv) < 1e-12:
			fv = 0.0
		return "%.6f" % fv
	if v is String or v is StringName:
		return JSON.stringify(str(v))
	if v is Vector2:
		var v2: Vector2 = v as Vector2
		return "[%.6f,%.6f]" % [v2.x, v2.y]
	if v is Vector3:
		var v3: Vector3 = v as Vector3
		return "[%.6f,%.6f,%.6f]" % [v3.x, v3.y, v3.z]
	if v is Color:
		var c: Color = v as Color
		return "[%.6f,%.6f,%.6f,%.6f]" % [c.r, c.g, c.b, c.a]
	if v is Array:
		var parts: PackedStringArray = PackedStringArray()
		for item: Variant in (v as Array):
			parts.append(_canonical_json_encode(item))
		return "[" + ",".join(parts) + "]"
	if v is Dictionary:
		var d: Dictionary = v as Dictionary
		var keys: Array = d.keys()
		keys.sort_custom(func(a: Variant, b: Variant) -> bool: return str(a) < str(b))
		var parts: PackedStringArray = PackedStringArray()
		for k: Variant in keys:
			parts.append("%s:%s" % [JSON.stringify(str(k)), _canonical_json_encode(d[k])])
		return "{" + ",".join(parts) + "}"
	return JSON.stringify(str(v))
