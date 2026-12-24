extends RefCounted

## Authoritative daily schedule. Position and phase are pure functions of the
## world clock and the resident's registry row, so SIM_ABSTRACT residents need
## no per-frame state and every tier reads the same answer.
enum Phase { SLEEP, COMMUTE_OUT, WORK, COMMUTE_HOME, LEISURE }
const PHASE_NAMES := ["sleep", "commute_out", "work", "commute_home", "leisure"]
## Local hour at which each phase begins, in Phase order.
const PHASE_START_H := [22.0, 6.0, 7.5, 17.0, 18.5]
const WORK_WANDER_M := 2.0
const LEISURE_WANDER_M := 4.0


static func local_hour(world_hours: float, offset_h: float) -> float:
	return fposmod(world_hours + offset_h, 24.0)


static func phase_at(hour: float) -> int:
	if hour >= PHASE_START_H[Phase.SLEEP] or hour < PHASE_START_H[Phase.COMMUTE_OUT]:
		return Phase.SLEEP
	if hour < PHASE_START_H[Phase.WORK]:
		return Phase.COMMUTE_OUT
	if hour < PHASE_START_H[Phase.COMMUTE_HOME]:
		return Phase.WORK
	if hour < PHASE_START_H[Phase.LEISURE]:
		return Phase.COMMUTE_HOME
	return Phase.LEISURE


static func position_at(home: Vector3, work: Vector3, index: int, hour: float) -> Vector3:
	var swirl := float(index % 97) * 0.37
	match phase_at(hour):
		Phase.COMMUTE_OUT:
			return home.lerp(work, smoothstep(PHASE_START_H[Phase.COMMUTE_OUT], PHASE_START_H[Phase.WORK], hour))
		Phase.WORK:
			var a := hour * 1.7 + swirl
			return work + Vector3(cos(a), 0.0, sin(a)) * WORK_WANDER_M
		Phase.COMMUTE_HOME:
			return work.lerp(home, smoothstep(PHASE_START_H[Phase.COMMUTE_HOME], PHASE_START_H[Phase.LEISURE], hour))
		Phase.LEISURE:
			var b := hour * 0.9 + swirl
			return (home + work) * 0.5 + Vector3(cos(b), 0.0, sin(b)) * LEISURE_WANDER_M
	return home


static func is_moving(phase: int) -> bool:
	return phase == Phase.COMMUTE_OUT or phase == Phase.COMMUTE_HOME
