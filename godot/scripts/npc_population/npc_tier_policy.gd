extends RefCounted

## Distance + relevance + hysteresis tiering. A tier is entered at its limit
## and left only past limit + margin, so a resident walking along a boundary
## never flips. Quality presets move presentation distances and budgets only;
## simulation limits are fixed so schedule authority is quality independent.
const OutfitLOD = preload("res://scripts/seed_npc_outfit_lod.gd")

enum Sim { FULL, MEDIUM, ABSTRACT }
enum Vis { HERO_7SLOT, REDUCED_OUTFIT, IMPOSTOR_BATCH, CULLED }
const SIM_NAMES := ["SIM_FULL", "SIM_MEDIUM", "SIM_ABSTRACT"]
const VIS_NAMES := ["VIS_HERO_7SLOT", "VIS_REDUCED_OUTFIT", "VIS_IMPOSTOR_BATCH", "VIS_CULLED"]

const SIM_FULL_M := 16.0
const SIM_MEDIUM_M := 90.0
const SIM_LIMITS := [SIM_FULL_M, SIM_MEDIUM_M]
const QUALITY_LEVELS: Array[String] = ["Low", "Medium", "High", "Ultra"]
const DEFAULT_QUALITY := "High"
## Minimum distance ahead of the camera before a distant crowd impostor is allowed.
## Foreground residents inside this radius strictly win pooled V7 rigs (or gentle
## overflow cull behind/past cap) so crude impostors never appear on crosswalks.
const MIN_IMPOSTOR_FRONT_DISTANCE_M := 14.0
## Off-screen / behind-camera ranking penalty so closest in-frustum residents
## ALWAYS win pooled V7 rigs before residents behind the camera.
const FRUSTUM_BEHIND_PENALTY_M := 120.0
const FRUSTUM_COS_HALF_FOV_DEFAULT := 0.258819 # cos(75 deg) generous horizontal cone
## High matches the per-actor outfit LOD bands of the legacy crowd.
const QUALITY := {
	"Low": {"hero_m": 8.0, "reduced_m": 22.0, "impostor_m": 70.0, "impostor_min_front_m": 14.0, "hero_cap": 4, "reduced_cap": 12, "impostor_cap": 256},
	"Medium": {"hero_m": 10.0, "reduced_m": 28.0, "impostor_m": 110.0, "impostor_min_front_m": 14.0, "hero_cap": 6, "reduced_cap": 24, "impostor_cap": 512},
	"High": {"hero_m": OutfitLOD.NEAR_M, "reduced_m": OutfitLOD.MID_M, "impostor_m": 150.0, "impostor_min_front_m": 14.0, "hero_cap": 8, "reduced_cap": 32, "impostor_cap": 768},
	"Ultra": {"hero_m": 16.0, "reduced_m": 45.0, "impostor_m": 220.0, "impostor_min_front_m": 16.0, "hero_cap": 12, "reduced_cap": 48, "impostor_cap": 1024},
}


static func profile(quality: String) -> Dictionary:
	return QUALITY.get(quality, QUALITY[DEFAULT_QUALITY])


static func margin(limit: float) -> float:
	return clampf(limit * 0.1, 2.0, 12.0)


## `previous` is the tier held last tick; -1 for a fresh resident.
static func banded(distance: float, previous: int, limits: Array) -> int:
	for band: int in limits.size():
		var limit: float = limits[band]
		if previous >= 0 and previous <= band:
			limit += margin(limit)
		if distance <= limit:
			return band
	return limits.size()


static func sim_tier(distance: float, previous: int, focused: bool) -> int:
	if focused:
		return Sim.FULL
	return banded(distance, previous, SIM_LIMITS)


static func vis_band(distance: float, previous: int, quality_profile: Dictionary) -> int:
	return banded(distance, previous, [quality_profile.hero_m, quality_profile.reduced_m, quality_profile.impostor_m])


static func impostor_allowed(distance: float, in_frustum: bool, quality_profile: Dictionary) -> bool:
	var min_front_m := float(quality_profile.get("impostor_min_front_m", MIN_IMPOSTOR_FRONT_DISTANCE_M))
	if in_frustum and distance <= min_front_m:
		return false
	return true


## Ranking key for a capped tier. Focus wins, then closest camera-facing frustum
## residents beat off-screen / behind-camera residents, with incumbent hysteresis.
static func rank_key(distance: float, focused: bool, incumbent: bool, limit: float, in_frustum: bool = true) -> float:
	if focused:
		return -1.0e6 + distance
	var frustum_penalty := 0.0 if in_frustum else FRUSTUM_BEHIND_PENALTY_M
	return distance + frustum_penalty - (margin(limit) if incumbent else 0.0)
