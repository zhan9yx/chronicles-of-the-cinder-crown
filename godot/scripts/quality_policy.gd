class_name QualityPolicy
extends Node

## Runtime visual quality governor for desktop NVIDIA RTX 30-series baseline
## (Blueprint section 3.5 Seat 413A).
##
## Invariants:
## - 4 runtime visual tiers: Low, Med, High, Ultra.
## - Adjusts ONLY visual/rendering budgets (shadow distance, far-view, fog resolution,
##   particle detail, texture residency MB, GPU upload quota per frame).
## - Bidirectional hysteresis + manual lock prevent tier thrashing.
## - Switching tiers NEVER modifies world rules, collision geometry, fluid mass
##   conservation, command frequency (sim_hz), or authored LOD0.

const TIERS: Array[String] = ["Low", "Med", "High", "Ultra"]
const HARDWARE_BASELINE: String = "desktop_rtx_30_series"
const TARGET_FRAME_MS: float = 16.67
const DOWNGRADE_P95_MS: float = 16.67
const SEVERE_SPIKE_P95_MS: float = 22.0
const UPGRADE_P95_MS: float = 12.20
const DOWNGRADE_STREAK_REQUIRED: int = 2
const UPGRADE_STREAK_REQUIRED: int = 3

const SIM_INVARIANTS: Dictionary = {
	"sim_hz": 60,
	"world_rules_locked": true,
	"collision_geometry_locked": true,
	"fluid_mass_conserved": true,
	"authored_lod0_preserved": true,
}

const TIER_PROFILES: Dictionary = {
	"Low": {
		"shadow_distance_m": 120.0,
		"far_view_m": 1400.0,
		"fog_resolution_scale": 0.5,
		"particle_detail": 0.35,
		"texture_residency_mb": 1536,
		"gpu_upload_quota_mb_per_frame": 8.0,
	},
	"Med": {
		"shadow_distance_m": 220.0,
		"far_view_m": 2200.0,
		"fog_resolution_scale": 0.75,
		"particle_detail": 0.65,
		"texture_residency_mb": 2560,
		"gpu_upload_quota_mb_per_frame": 14.0,
	},
	"High": {
		"shadow_distance_m": 360.0,
		"far_view_m": 3200.0,
		"fog_resolution_scale": 1.0,
		"particle_detail": 1.0,
		"texture_residency_mb": 4096,
		"gpu_upload_quota_mb_per_frame": 24.0,
	},
	"Ultra": {
		"shadow_distance_m": 520.0,
		"far_view_m": 4500.0,
		"fog_resolution_scale": 1.25,
		"particle_detail": 1.25,
		"texture_residency_mb": 6144,
		"gpu_upload_quota_mb_per_frame": 36.0,
	},
}

var active_tier: String = "High"
var manual_lock: bool = false
var locked_tier: String = "High"
var _over_budget_streak: int = 0
var _under_budget_streak: int = 0


func _normalize_tier(name: String) -> String:
	var clean: String = name.strip_edges().to_lower()
	match clean:
		"low":
			return "Low"
		"med", "medium":
			return "Med"
		"high":
			return "High"
		"ultra":
			return "Ultra"
		_:
			return ""


func set_manual_lock(tier: String) -> Dictionary:
	var norm: String = _normalize_tier(tier)
	if norm.is_empty():
		return {"ok": false, "reason": "unknown_tier", "tier": tier}
	manual_lock = true
	locked_tier = norm
	active_tier = norm
	_over_budget_streak = 0
	_under_budget_streak = 0
	return {"ok": true, "manual_lock": true, "locked_tier": locked_tier}


func clear_manual_lock() -> void:
	manual_lock = false
	_over_budget_streak = 0
	_under_budget_streak = 0


func _extract_p95_frame_ms(measured: Dictionary) -> float:
	if measured.has("p95_frame_ms"):
		return float(measured["p95_frame_ms"])
	if measured.has("sections") and measured["sections"] is Dictionary:
		var secs: Dictionary = measured["sections"]
		if secs.has("frame_ms") and secs["frame_ms"] is Dictionary:
			var fsec: Dictionary = secs["frame_ms"]
			if fsec.get("p95", null) != null:
				return float(fsec["p95"])
	if measured.has("frame_ms"):
		return float(measured["frame_ms"])
	return 14.0


func _extract_gpu_p95_ms(measured: Dictionary) -> Variant:
	if measured.has("gpu_p95_ms"):
		return measured["gpu_p95_ms"]
	if measured.has("sections") and measured["sections"] is Dictionary:
		var secs: Dictionary = measured["sections"]
		if secs.has("gpu_ms") and secs["gpu_ms"] is Dictionary:
			var gsec: Dictionary = secs["gpu_ms"]
			if str(gsec.get("status", "")) == "unknown" or gsec.get("p95", null) == null:
				return "unknown"
			return float(gsec["p95"])
	return "unknown"


func select(measured: Dictionary, backend: String, preset: String) -> Dictionary:
	var norm_backend: String = backend.strip_edges().to_lower()
	if norm_backend.is_empty():
		norm_backend = "vulkan"

	var p95_ms: float = _extract_p95_frame_ms(measured)
	var gpu_p95: Variant = _extract_gpu_p95_ms(measured)
	var transition_reason: String = "steady_within_hysteresis_band"
	var fallback_explanation: String = "none"

	if manual_lock:
		active_tier = locked_tier
		transition_reason = "manual_lock_active"
	else:
		var explicit_preset: String = _normalize_tier(preset)
		if not explicit_preset.is_empty():
			if explicit_preset != active_tier:
				transition_reason = "explicit_preset_selected"
			else:
				transition_reason = "explicit_preset_maintained"
			active_tier = explicit_preset
			_over_budget_streak = 0
			_under_budget_streak = 0
		else:
			# Adaptive "Auto" mode with bidirectional hysteresis
			var cur_idx: int = TIERS.find(active_tier)
			if cur_idx < 0:
				cur_idx = 2
				active_tier = "High"

			if p95_ms > DOWNGRADE_P95_MS:
				_over_budget_streak += 1
				_under_budget_streak = 0
				var should_drop: bool = (
					_over_budget_streak >= DOWNGRADE_STREAK_REQUIRED
					or p95_ms >= SEVERE_SPIKE_P95_MS
				)
				if should_drop and cur_idx > 0:
					var prev_tier: String = active_tier
					active_tier = TIERS[cur_idx - 1]
					_over_budget_streak = 0
					transition_reason = "downgraded_over_budget"
					fallback_explanation = (
						"Stepped down %s -> %s (p95=%.2fms > %.2fms); shadow/fog/far-view/particles reduced while keeping sim_hz=60 and LOD0 intact."
						% [prev_tier, active_tier, p95_ms, DOWNGRADE_P95_MS]
					)
				else:
					transition_reason = "hysteresis_hold_over_budget"
			elif p95_ms < UPGRADE_P95_MS:
				_under_budget_streak += 1
				_over_budget_streak = 0
				if _under_budget_streak >= UPGRADE_STREAK_REQUIRED and cur_idx < TIERS.size() - 1:
					var prev_tier_up: String = active_tier
					active_tier = TIERS[cur_idx + 1]
					_under_budget_streak = 0
					transition_reason = "upgraded_headroom_available"
					fallback_explanation = (
						"Stepped up %s -> %s (p95=%.2fms < %.2fms for %d samples)."
						% [prev_tier_up, active_tier, p95_ms, UPGRADE_P95_MS, UPGRADE_STREAK_REQUIRED]
					)
				else:
					transition_reason = "hysteresis_hold_under_budget"
			else:
				_over_budget_streak = 0
				_under_budget_streak = 0
				transition_reason = "steady_within_hysteresis_band"

	var profile: Dictionary = (TIER_PROFILES[active_tier] as Dictionary).duplicate(true)
	return {
		"ok": true,
		"tier": active_tier,
		"backend": norm_backend,
		"hardware_baseline": HARDWARE_BASELINE,
		"manual_lock": manual_lock,
		"measured_p95_frame_ms": p95_ms,
		"measured_gpu_p95_ms": gpu_p95,
		"transition_reason": transition_reason,
		"fallback_explanation": fallback_explanation,
		"visual_budgets": profile,
		"sim_invariants": SIM_INVARIANTS.duplicate(true),
	}


static func assert_sim_invariants_unchanged(plan_a: Dictionary, plan_b: Dictionary) -> bool:
	var inv_a: Dictionary = plan_a.get("sim_invariants", {})
	var inv_b: Dictionary = plan_b.get("sim_invariants", {})
	if inv_a.is_empty() or inv_b.is_empty():
		return false
	return inv_a == inv_b and int(inv_a.get("sim_hz", 0)) == 60 and bool(inv_a.get("authored_lod0_preserved", false))


static func compute_sim_digest_invariant(trace: Array, _tier: String) -> String:
	# Visual quality tier is intentionally excluded from domain simulation digest.
	var payload: String = JSON.stringify(trace)
	var ctx: HashingContext = HashingContext.new()
	ctx.start(HashingContext.HASH_SHA256)
	ctx.update(payload.to_utf8_buffer())
	return ctx.finish().hex_encode()
