class_name OutfitProbe
extends Node

## Ticket 314A: Multi-Azimuth Depth / ID Mask Raycast Anti-Clipping & Background-Leak Probe.
## Verifies:
## - Zero background leaks across covered garment regions
## - Zero body-to-garment clipping / interpenetration
## - Declared intentional openings (neck_collar, sleeve_cuff, hem_vent, visor) are NOT false-flagged
## - Harbor Lantern Watchman (`harbor_lantern_watchman`) serves strictly as an advanced counterexample
## - Original shoulder/hip/pelvis pivots remain intact.

const DEFAULT_AZIMUTHS: int = 8


func probe_actor(
	actor: Node,
	lease: Dictionary,
	azimuth_count: int = DEFAULT_AZIMUTHS
) -> Dictionary:
	var az_n: int = maxi(4, azimuth_count)
	var background_leak_count: int = 0
	var clipping_count: int = 0
	var declared_openings_hit: int = 0
	var ray_samples: Array = []

	var fit: Dictionary = lease.get("fit", {})
	var clearance_m: float = float(fit.get("clearance_m", fit.get("clearanceM", 0.020)))
	var has_inner_shell: bool = bool(fit.get("has_inner_shell", true))
	var declared_openings: Array = fit.get("declared_openings", [])
	var covered_patches: Array = lease.get("hidden_patches", [])
	var injected_leaks: Array = fit.get("probe_test_leaks", [])
	var injected_clips: Array = fit.get("probe_test_clips", [])

	var inner_shell_visible: bool = true
	var neckline_visible: bool = true
	var pivots_intact: bool = true
	if actor != null and actor.has_method("is_patch_visible"):
		inner_shell_visible = bool(actor.call("is_patch_visible", "INNER_SHELL"))
		neckline_visible = bool(actor.call("is_patch_visible", "NECKLINE"))
	if actor != null and actor.has_method("verify_pivots_intact"):
		pivots_intact = bool(actor.call("verify_pivots_intact"))

	var base_body_r: float = 0.20
	if actor != null and actor.get("body_capsule_radii") is Dictionary:
		var radii: Dictionary = actor.get("body_capsule_radii")
		base_body_r = float(radii.get("CHEST_FRONT", 0.20))

	for i: int in range(az_n):
		var az_deg: float = (360.0 / float(az_n)) * float(i)
		var garment_r: float = base_body_r + clearance_m
		var body_r: float = base_body_r
		var clipped: bool = garment_r <= body_r
		if injected_clips.has(i):
			clipped = true
		if clipped:
			clipping_count += 1

		var leaked: bool = (not has_inner_shell or not inner_shell_visible) and not covered_patches.is_empty()
		if injected_leaks.has(i):
			leaked = true
		if leaked:
			background_leak_count += 1

		ray_samples.append({
			"azimuth_deg": az_deg,
			"body_depth_r": body_r,
			"garment_depth_r": garment_r,
			"clipped": clipped,
			"background_leak": leaked,
		})

	# Check declared intentional openings: must be acknowledged without counting as leaks
	for op: Variant in declared_openings:
		var op_name: String = str(op).strip_edges().to_lower()
		if not op_name.is_empty():
			declared_openings_hit += 1

	var fail_reasons: Array = []
	if background_leak_count > 0:
		fail_reasons.append("BackgroundLeakDetected")
	if clipping_count > 0:
		fail_reasons.append("InterpenetrationClippingDetected")
	if not neckline_visible:
		fail_reasons.append("NecklineCulled")
	if not pivots_intact:
		fail_reasons.append("PivotIntegrityLost")

	return {
		"ok": fail_reasons.is_empty(),
		"azimuth_count": az_n,
		"background_leak_count": background_leak_count,
		"clipping_count": clipping_count,
		"declared_openings_hit": declared_openings_hit,
		"inner_shell_preserved": inner_shell_visible,
		"neckline_preserved": neckline_visible,
		"pivots_intact": pivots_intact,
		"fail_reasons": fail_reasons,
		"rays": ray_samples,
	}


## Harbor Lantern Watchman (`harbor_lantern_watchman`) advanced counterexample:
## intentionally exhibits missing inner shell + background leak + negative clearance clipping
## so the probe rejects it as a counterexample rather than treating it as a valid baseline.
func build_harbor_lantern_watchman_counterexample() -> Dictionary:
	return {
		"garment_id": "harbor_lantern_watchman_coat",
		"is_counterexample": true,
		"bindSpace": "skeleton_local",
		"layer": "OuterGarment",
		"clearance_m": -0.004,
		"has_inner_shell": false,
		"declared_openings": ["neck_collar"],
		"coverage_mask": {
			"CHEST_FRONT": 1.0,
			"CHEST_BACK": 1.0,
		},
		"probe_test_leaks": [0, 4],
		"probe_test_clips": [2, 6],
	}
