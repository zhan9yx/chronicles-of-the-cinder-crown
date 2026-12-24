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
## High matches the per-actor outfit LOD bands of the legacy crowd.
const QUALITY := {
	"Low": {"hero_m": 8.0, "reduced_m": 22.0, "impostor_m": 70.0, "hero_cap": 4, "reduced_cap": 12, "impostor_cap": 256},
	"Medium": {"hero_m": 10.0, "reduced_m": 28.0, "impostor_m": 110.0, "hero_cap": 6, "reduced_cap": 24, "impostor_cap": 512},
	"High": {"hero_m": OutfitLOD.NEAR_M, "reduced_m": OutfitLOD.MID_M, "impostor_m": 150.0, "hero_cap": 8, "reduced_cap": 32, "impostor_cap": 768},
	"Ultra": {"hero_m": 16.0, "reduced_m": 45.0, "impostor_m": 220.0, "hero_cap": 12, "reduced_cap": 48, "impostor_cap": 1024},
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


## Ranking key for a capped tier. Focus wins, then incumbents get the band's
## margin as a head start so two residents near the cap do not trade places.
static func rank_key(distance: float, focused: bool, incumbent: bool, limit: float) -> float:
	if focused:
		return -1.0e6 + distance
	return distance - (margin(limit) if incumbent else 0.0)
