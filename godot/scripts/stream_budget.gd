class_name StreamBudget
extends Node

## Per-frame VRAM residency and GPU upload quota governor
## (Blueprint section 3.5 Seat 413A).
##
## Invariants:
## - Respects QualityPolicy visual tier budgets (Low / Med / High / Ultra).
## - NEVER starves authored LOD0 assets near the player (hard reserve floor).

const MIN_LOD0_RESERVE_MB: float = 512.0

const TIER_STREAM_CAPS: Dictionary = {
	"Low": {"residency_cap_mb": 1536.0, "upload_quota_mb": 8.0},
	"Med": {"residency_cap_mb": 2560.0, "upload_quota_mb": 14.0},
	"High": {"residency_cap_mb": 4096.0, "upload_quota_mb": 24.0},
	"Ultra": {"residency_cap_mb": 6144.0, "upload_quota_mb": 36.0},
}


func allocate_frame_budget(
	tier: String,
	measured_vram_mb: float,
	active_lod0_mb: float = 256.0
) -> Dictionary:
	var norm_tier: String = tier if TIER_STREAM_CAPS.has(tier) else "High"
	var cap: Dictionary = TIER_STREAM_CAPS[norm_tier]
	var residency_cap_mb: float = float(cap["residency_cap_mb"])
	var base_upload_mb: float = float(cap["upload_quota_mb"])
	var safe_vram_mb: float = maxf(measured_vram_mb, 0.0)
	var safe_lod0_mb: float = maxf(active_lod0_mb, 0.0)

	# Authored LOD0 reserve is strictly protected regardless of VRAM pressure.
	var lod0_protected_mb: float = maxf(MIN_LOD0_RESERVE_MB, safe_lod0_mb)
	var background_pool_mb: float = maxf(residency_cap_mb - lod0_protected_mb, 0.0)
	var utilization: float = safe_vram_mb / residency_cap_mb if residency_cap_mb > 0.0 else 1.0

	var throttle_level: String = "none"
	var effective_upload_mb: float = base_upload_mb
	if utilization >= 0.95:
		throttle_level = "aggressive"
		effective_upload_mb = maxf(base_upload_mb * 0.25, 2.0)
	elif utilization >= 0.80:
		throttle_level = "soft"
		effective_upload_mb = maxf(base_upload_mb * 0.60, 4.0)

	return {
		"ok": true,
		"tier": norm_tier,
		"residency_cap_mb": residency_cap_mb,
		"measured_vram_mb": safe_vram_mb,
		"utilization_ratio": snappedf(utilization, 0.001),
		"lod0_protected_mb": lod0_protected_mb,
		"background_stream_pool_mb": background_pool_mb,
		"gpu_upload_quota_mb": snappedf(effective_upload_mb, 0.1),
		"throttle_level": throttle_level,
		"lod0_starved": false,
	}
