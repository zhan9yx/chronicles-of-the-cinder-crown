extends RefCounted

const Facial = preload("res://scripts/facial_channels.gd")

## Authoritative daily schedule. Position, day period, building occupancy, and
## choreography are pure functions of the world clock, weather, active
## disturbances, and the resident's registry row, so SIM_ABSTRACT residents need
## no per-frame state and every tier reads the same answer.
enum Phase { SLEEP, COMMUTE_OUT, WORK, COMMUTE_HOME, LEISURE }
const PHASE_NAMES := ["sleep", "commute_out", "work", "commute_home", "leisure"]
## Local hour at which each phase begins, in Phase order.
## Dawn 05:30-08:00 (COMMUTE_OUT), Daytime 08:00-17:30 (WORK),
## Dusk 17:30-20:30 (COMMUTE_HOME + LEISURE), Night 20:30-05:30 (SLEEP).
const PHASE_START_H := [20.5, 5.5, 8.0, 17.5, 18.25]

enum DayPeriod { DAWN, DAYTIME, DUSK, NIGHT }
const DAY_PERIOD_NAMES: Array[String] = ["dawn", "daytime", "dusk", "night"]
const DAWN_START_H := 5.5
const DAYTIME_START_H := 8.0
const DUSK_START_H := 17.5
const NIGHT_START_H := 20.5

enum RoleKind { CIVILIAN, MERCHANT, ARTISAN, GUARD, CHILD, ELDER, TRAVELER, TAVERN_PATRON }
const ROLE_KIND_NAMES: Array[String] = ["civilian", "merchant", "artisan", "guard", "child", "elder", "traveler", "tavern_patron"]

const WORK_WANDER_M := 2.0
const LEISURE_WANDER_M := 4.0
const GUARD_PATROL_RADIUS_M := 14.0
const CHILD_PLAY_RADIUS_M := 6.5
const ELDER_STROLL_RADIUS_M := 4.5

const WET_WEATHERS := ["rain", "storm", "heavy_rain", "ash_storm", "snow", "blizzard"]

## Semantic schedule rhythm profiles across all 5 capitals & wilderness towns
## (neutral semantic IDs only; zero provisional display names).
const SETTLEMENT_SCHEDULE_PROFILES := {
	"freeport": {
		"tier": "capital", "dawn_shift_h": 0.0, "market_weight": 1.30,
		"craft_weight": 1.05, "tavern_weight": 1.25, "watch_weight": 1.05,
		"lantern_plaza_active": true,
	},
	"morningstar": {
		"tier": "capital", "dawn_shift_h": -0.25, "market_weight": 1.15,
		"craft_weight": 1.00, "tavern_weight": 1.05, "watch_weight": 1.25,
		"lantern_plaza_active": true,
	},
	"emerald_bough": {
		"tier": "capital", "dawn_shift_h": -0.15, "market_weight": 0.95,
		"craft_weight": 1.20, "tavern_weight": 1.10, "watch_weight": 1.00,
		"lantern_plaza_active": true,
	},
	"copperanvil": {
		"tier": "capital", "dawn_shift_h": -0.45, "market_weight": 1.00,
		"craft_weight": 1.45, "tavern_weight": 1.20, "watch_weight": 1.15,
		"lantern_plaza_active": true,
	},
	"ironthorn": {
		"tier": "capital", "dawn_shift_h": -0.35, "market_weight": 0.85,
		"craft_weight": 1.25, "tavern_weight": 1.15, "watch_weight": 1.45,
		"lantern_plaza_active": true,
	},
	"steppe_nomad": {
		"tier": "wilderness_town", "dawn_shift_h": -0.50, "market_weight": 1.10,
		"craft_weight": 1.00, "tavern_weight": 1.15, "watch_weight": 1.10,
		"lantern_plaza_active": true,
	},
	"mistfen": {
		"tier": "wilderness_town", "dawn_shift_h": 0.25, "market_weight": 0.90,
		"craft_weight": 1.15, "tavern_weight": 1.25, "watch_weight": 1.05,
		"lantern_plaza_active": true,
	},
	"village": {
		"tier": "wilderness_town", "dawn_shift_h": -0.30, "market_weight": 1.00,
		"craft_weight": 1.10, "tavern_weight": 1.15, "watch_weight": 0.85,
		"lantern_plaza_active": true,
	},
	"frontier_outpost": {
		"tier": "wilderness_town", "dawn_shift_h": -0.40, "market_weight": 0.75,
		"craft_weight": 1.10, "tavern_weight": 1.00, "watch_weight": 1.50,
		"lantern_plaza_active": true,
	},
}


static func resolve_settlement_schedule_profile(settlement_id: String) -> Dictionary:
	var clean: String = settlement_id.strip_edges().to_lower()
	if SETTLEMENT_SCHEDULE_PROFILES.has(clean):
		var prof: Dictionary = (SETTLEMENT_SCHEDULE_PROFILES[clean] as Dictionary).duplicate()
		prof["settlement_id"] = clean
		return prof
	var fb: Dictionary = (SETTLEMENT_SCHEDULE_PROFILES["freeport"] as Dictionary).duplicate()
	fb["settlement_id"] = "freeport" if clean.is_empty() else clean
	return fb


static func day_sub_phase_at(hour: float) -> String:
	var h := fposmod(hour, 24.0)
	if h >= DAWN_START_H and h < DAYTIME_START_H:
		return "early_dawn_setup"
	if h >= DAYTIME_START_H and h < 10.25:
		return "morning_market_rush"
	if h >= 10.25 and h < 14.5:
		return "midday_bustle"
	if h >= 14.5 and h < DUSK_START_H:
		return "afternoon_craft_cycle"
	if h >= DUSK_START_H and h < NIGHT_START_H - 0.5:
		return "dusk_lantern_gather"
	if h >= NIGHT_START_H - 0.5 and h < NIGHT_START_H + 0.6:
		return "late_evening_retreat"
	return "deep_night_watch"


static func local_hour(world_hours: float, offset_h: float) -> float:
	return fposmod(world_hours + offset_h, 24.0)


static func is_wet_weather(weather_id: String) -> bool:
	return WET_WEATHERS.has(weather_id.strip_edges().to_lower())


static func day_period_at(hour: float) -> int:
	var h := fposmod(hour, 24.0)
	if h >= DAWN_START_H and h < DAYTIME_START_H:
		return DayPeriod.DAWN
	if h >= DAYTIME_START_H and h < DUSK_START_H:
		return DayPeriod.DAYTIME
	if h >= DUSK_START_H and h < NIGHT_START_H:
		return DayPeriod.DUSK
	return DayPeriod.NIGHT


static func day_period_name(hour: float) -> String:
	return DAY_PERIOD_NAMES[day_period_at(hour)]


static func classify_role_kind(profession: String, age_cohort: String = "adult") -> int:
	var cohort := age_cohort.strip_edges().to_lower()
	if cohort == "child":
		return RoleKind.CHILD
	var prof := profession.strip_edges().to_lower()
	if _matches_any(prof, ["guard", "watch", "soldier", "warden", "patrol"]):
		return RoleKind.GUARD
	if cohort == "elder":
		return RoleKind.ELDER
	if _matches_any(prof, ["merchant", "trader", "clerk", "broker", "harbor", "peddler"]):
		return RoleKind.MERCHANT
	if _matches_any(prof, ["smith", "blacksmith", "armorer", "forge", "baker", "cook", "chef", "alchemist", "woodcutter", "carpenter", "miner", "artisan", "engineer", "mill_overseer"]):
		return RoleKind.ARTISAN
	if _matches_any(prof, ["traveler", "scout", "ranger", "falconer", "caravan"]):
		return RoleKind.TRAVELER
	if _matches_any(prof, ["tavern", "patron", "bard", "musician", "innkeeper"]):
		return RoleKind.TAVERN_PATRON
	return RoleKind.CIVILIAN


static func is_night_watch_guard(role_kind: int, resident_index: int) -> bool:
	return role_kind == RoleKind.GUARD and posmod(resident_index, 3) != 0


static func is_night_tavern_patron(role_kind: int, resident_index: int) -> bool:
	if role_kind == RoleKind.TAVERN_PATRON:
		return true
	if role_kind == RoleKind.CIVILIAN or role_kind == RoleKind.TRAVELER or role_kind == RoleKind.MERCHANT:
		return posmod(resident_index, 11) == 0
	return false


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


## Fast building-occupancy state for a resident at `local_h`.
## Returns one of: "outdoor", "exit_building", "enter_building", "inside_building".
static func building_state_at(role_kind: int, resident_index: int, local_h: float, is_wet: bool = false) -> String:
	var h := fposmod(local_h, 24.0)
	if role_kind == RoleKind.GUARD:
		if h >= NIGHT_START_H or h < DAWN_START_H:
			if is_night_watch_guard(role_kind, resident_index):
				return "outdoor"
			if h >= NIGHT_START_H and h < NIGHT_START_H + 0.5:
				return "enter_building"
			return "inside_building"
		if h < DAWN_START_H + 0.45 and not is_night_watch_guard(role_kind, resident_index):
			return "exit_building"
		return "outdoor"

	if role_kind == RoleKind.CHILD:
		if h >= 19.75 or h < 6.5:
			return "inside_building"
		if h >= 19.25:
			return "enter_building"
		if h < 7.25:
			return "exit_building"
		return "outdoor"

	if role_kind == RoleKind.ELDER:
		if h >= 20.25 or h < 6.0:
			return "inside_building"
		if h >= 19.75:
			return "enter_building"
		if h < 6.75:
			return "exit_building"
		return "outdoor"

	# Adults, merchants, artisans, travelers, tavern patrons
	if h >= NIGHT_START_H or h < DAWN_START_H:
		if is_night_tavern_patron(role_kind, resident_index):
			return "outdoor"
		if h >= NIGHT_START_H and h < NIGHT_START_H + 0.6:
			return "enter_building"
		return "inside_building"

	if h < DAWN_START_H + 0.85:
		var exit_start := DAWN_START_H if role_kind == RoleKind.ARTISAN else (DAWN_START_H + 0.15)
		if h < exit_start:
			return "inside_building"
		return "exit_building"

	if h >= NIGHT_START_H - 0.5 and not is_night_tavern_patron(role_kind, resident_index):
		return "enter_building"

	# In rain, civilians remain visibly sheltered under outdoor arcades/porches/awnings
	# unless already indoors at night.
	if is_wet:
		return "outdoor"
	return "outdoor"


static func is_indoors_at(role_kind: int, resident_index: int, local_h: float, is_wet: bool = false) -> bool:
	return building_state_at(role_kind, resident_index, local_h, is_wet) == "inside_building"


## Role-authentic living-town activity identifier for a resident at `local_h`.
static func living_activity_at(
	role_kind: int,
	resident_index: int,
	local_h: float,
	is_wet: bool = false,
	disturbance_state: String = ""
) -> String:
	if not disturbance_state.is_empty():
		return disturbance_state
	var bstate := building_state_at(role_kind, resident_index, local_h, is_wet)
	if bstate == "inside_building":
		return "sleep_indoors"
	var period := day_period_at(local_h)
	if is_wet:
		if role_kind == RoleKind.GUARD:
			return "rain_patrol"
		return "sheltering_rain"
	if bstate == "exit_building":
		return "exit_building"
	if bstate == "enter_building":
		return "enter_building"

	match period:
		DayPeriod.DAWN:
			match role_kind:
				RoleKind.MERCHANT: return "open_market_stall"
				RoleKind.ARTISAN: return "fire_workshop"
				RoleKind.GUARD: return "shift_rotation"
				RoleKind.CHILD: return "morning_errand"
				RoleKind.ELDER: return "morning_stroll"
				RoleKind.TRAVELER:
					return "morning_delivery" if posmod(resident_index, 2) == 0 else "gate_inn_transit"
				_:
					return "morning_delivery" if posmod(resident_index, 4) == 0 else "morning_commute"
		DayPeriod.DAYTIME:
			var local_h_mod := fposmod(local_h, 24.0)
			match role_kind:
				RoleKind.MERCHANT:
					if local_h_mod < 8.75:
						return "open_market_stall"
					return "tend_market_stall"
				RoleKind.ARTISAN:
					if local_h_mod >= 14.5 and posmod(resident_index, 2) == 1:
						return "artisan_craft_cycle"
					return "work_station"
				RoleKind.GUARD: return "patrol_street"
				RoleKind.CHILD: return "child_play_chase"
				RoleKind.ELDER:
					return "elder_plaza_rest" if posmod(resident_index, 2) == 0 else "elder_stroll"
				RoleKind.TRAVELER:
					if local_h_mod < 10.25 and posmod(resident_index, 2) == 0:
						return "morning_delivery"
					return "gate_inn_transit"
				RoleKind.TAVERN_PATRON: return "tavern_hearth"
				_:
					if local_h_mod < 10.25 and posmod(resident_index, 5) == 0:
						return "morning_delivery"
					var civ_mod := posmod(resident_index, 4)
					if civ_mod == 0:
						return "market_cluster_browse"
					if civ_mod == 1:
						return "market_social"
					return "daily_work"
		DayPeriod.DUSK:
			if role_kind == RoleKind.GUARD:
				return "evening_lantern_patrol"
			if role_kind == RoleKind.MERCHANT and local_h < 18.25:
				return "close_market_stall"
			if role_kind == RoleKind.TAVERN_PATRON or posmod(resident_index, 2) == 0:
				return "tavern_hearth"
			return "plaza_lantern_gather"
		_:
			if role_kind == RoleKind.GUARD and is_night_watch_guard(role_kind, resident_index):
				return "night_watch_patrol"
			if is_night_tavern_patron(role_kind, resident_index):
				return "tavern_night_patron"
			return "sleep_indoors"


static func carries_lantern(role_kind: int, local_h: float, activity: String) -> bool:
	if role_kind != RoleKind.GUARD:
		return false
	if activity == "evening_lantern_patrol" or activity == "night_watch_patrol":
		return true
	var p := day_period_at(local_h)
	return p == DayPeriod.DUSK or p == DayPeriod.NIGHT


## Rich role- and weather-aware authoritative position for living towns.
static func living_position_at(
	home: Vector3,
	work: Vector3,
	shelter: Vector3,
	tavern: Vector3,
	role_kind: int,
	index: int,
	local_h: float,
	is_wet: bool = false
) -> Vector3:
	var bstate := building_state_at(role_kind, index, local_h, is_wet)
	if bstate == "inside_building":
		return home
	var swirl := float(index % 97) * 0.37
	if is_wet and role_kind != RoleKind.GUARD:
		# Tuck under covered arcade/porch/awning with gentle per-resident spacing.
		var sa := swirl * 1.3
		return shelter + Vector3(cos(sa), 0.0, sin(sa)) * 1.35

	var period := day_period_at(local_h)
	match period:
		DayPeriod.DAWN:
			var t := smoothstep(DAWN_START_H, DAYTIME_START_H, local_h)
			if role_kind == RoleKind.GUARD:
				var ga := local_h * 1.4 + swirl
				return home.lerp(work + Vector3(cos(ga), 0.0, sin(ga)) * (GUARD_PATROL_RADIUS_M * 0.6), t)
			return home.lerp(work, t)
		DayPeriod.DAYTIME:
			match role_kind:
				RoleKind.GUARD:
					# Continuous street patrol route loop around district beat.
					var pa := local_h * 2.4 + swirl
					return work + Vector3(cos(pa) * GUARD_PATROL_RADIUS_M, 0.0, sin(pa) * (GUARD_PATROL_RADIUS_M * 0.72))
				RoleKind.CHILD:
					# Lively figure-8 play & chase orbit near village green / fountain.
					var ca := local_h * 4.2 + swirl
					var plaza := (home + work) * 0.5
					return plaza + Vector3(cos(ca) * CHILD_PLAY_RADIUS_M, 0.0, sin(ca * 2.0) * (CHILD_PLAY_RADIUS_M * 0.55))
				RoleKind.ELDER:
					var plaza_e := (home + work) * 0.5
					if posmod(index, 2) == 0:
						# Resting quietly on a plaza bench ring.
						return plaza_e + Vector3(cos(swirl), 0.0, sin(swirl)) * 3.2
					var ea := local_h * 0.8 + swirl
					return plaza_e + Vector3(cos(ea), 0.0, sin(ea)) * ELDER_STROLL_RADIUS_M
				RoleKind.TRAVELER:
					# Walk continuously between gate/home edge and inn/tavern.
					var ping := 0.5 - 0.5 * cos((local_h - DAYTIME_START_H) * 1.15 + swirl)
					return home.lerp(tavern, ping)
				RoleKind.MERCHANT:
					# Stay anchored behind market stall with subtle customer-facing sway.
					var ma := local_h * 1.2 + swirl
					return work + Vector3(cos(ma), 0.0, sin(ma)) * 0.9
				_:
					var a := local_h * 1.7 + swirl
					return work + Vector3(cos(a), 0.0, sin(a)) * WORK_WANDER_M
		DayPeriod.DUSK:
			if role_kind == RoleKind.GUARD:
				var ea_g := local_h * 2.1 + swirl
				return work + Vector3(cos(ea_g) * GUARD_PATROL_RADIUS_M, 0.0, sin(ea_g) * (GUARD_PATROL_RADIUS_M * 0.72))
			if bstate == "enter_building":
				var ret_t := smoothstep(NIGHT_START_H - 0.5, NIGHT_START_H, local_h)
				return tavern.lerp(home, ret_t)
			if local_h < PHASE_START_H[Phase.LEISURE]:
				var to_sq := smoothstep(DUSK_START_H, PHASE_START_H[Phase.LEISURE], local_h)
				return work.lerp(tavern, to_sq)
			var lb := local_h * 0.9 + swirl
			return tavern + Vector3(cos(lb), 0.0, sin(lb)) * LEISURE_WANDER_M
		_:
			# NIGHT
			if role_kind == RoleKind.GUARD and is_night_watch_guard(role_kind, index):
				var na := local_h * 1.85 + swirl
				return work + Vector3(cos(na) * GUARD_PATROL_RADIUS_M, 0.0, sin(na) * (GUARD_PATROL_RADIUS_M * 0.72))
			if is_night_tavern_patron(role_kind, index):
				var ta := local_h * 0.65 + swirl
				return tavern + Vector3(cos(ta), 0.0, sin(ta)) * 2.8
			return home


static func is_moving(phase: int) -> bool:
	return phase == Phase.COMMUTE_OUT or phase == Phase.COMMUTE_HOME


## Pure deterministic action & expression choreography resolver for town crowds.
## Returns `{ "action", "upper_action", "upper_weight", "expression", "blend_s",
##   "gait", "activity", "day_period", "cloak_hood_drawn", "carrying_lantern" }`.
static func resolve_scheduled_action(
	phase: int,
	profession: String,
	resident_index: int,
	world_hours: float,
	weather_id: String = "clear",
	near_player: bool = false,
	focus_reason: String = "",
	age_cohort: String = "adult",
	disturbance_state: String = "",
	activity_hint: String = ""
) -> Dictionary:
	var prof: String = profession.strip_edges().to_lower()
	var wx: String = weather_id.strip_edges().to_lower()
	var focus: String = focus_reason.strip_edges().to_lower()
	var disturb: String = disturbance_state.strip_edges().to_lower()
	var local_h: float = fposmod(world_hours, 24.0)
	var is_wet: bool = WET_WEATHERS.has(wx)
	var is_evening: bool = (local_h >= DUSK_START_H or local_h < DAWN_START_H)
	var role_kind: int = classify_role_kind(prof, age_cohort)
	var slot: int = int(floor(local_h * 6.0)) + maxi(0, resident_index)
	var activity: String = activity_hint if not activity_hint.is_empty() else living_activity_at(role_kind, resident_index, local_h, is_wet, disturb)
	var period_name: String = day_period_name(local_h)
	var sub_phase_name: String = day_sub_phase_at(local_h)

	var action: String = "idle"
	var upper_action: String = ""
	var upper_weight: float = 0.0
	var blend_s: float = 0.18
	var gait: String = "idle"
	var cloak_hood_drawn: bool = is_wet
	var lantern: bool = carries_lantern(role_kind, local_h, activity)

	var is_guard_role: bool = (role_kind == RoleKind.GUARD) or _matches_any(prof, ["guard", "watch", "soldier", "warden", "patrol"])
	var is_porter_role: bool = _matches_any(prof, ["porter", "docker", "caravan", "harbor"])
	var is_noble_role: bool = _matches_any(prof, ["chancellor", "scholar", "scribe", "mage", "merchant", "trader", "clerk"])

	# 1. Explicit active focus overrides (combat, dialogue, quest)
	if focus == "combat":
		var combat_pool := ["shield_block", "combo_slash_1", "dodge"]
		action = combat_pool[posmod(slot, combat_pool.size())]
		gait = "combat"
		blend_s = 0.08
	elif focus == "dialogue" or focus == "quest":
		if is_guard_role:
			var g_dlg := ["salute_guard", "talk_gesture", "nod_agree"]
			action = g_dlg[posmod(slot, g_dlg.size())]
		elif is_noble_role:
			var n_dlg := ["bow_courtesy", "talk_gesture", "talk_emphatic", "nod_agree"]
			action = n_dlg[posmod(slot, n_dlg.size())]
		else:
			var c_dlg := ["talk_gesture", "talk_emphatic", "nod_agree", "point_direction"]
			action = c_dlg[posmod(slot, c_dlg.size())]
		gait = "converse"
		blend_s = 0.18
	# 2. World Disturbance overrides (danger / combat / fire!)
	elif disturb == "civilian_flee":
		action = "run"
		upper_action = "cower_rain"
		upper_weight = 0.85
		gait = "flee_sprint"
		blend_s = 0.08
	elif disturb == "civilian_cower":
		action = "crouch"
		upper_action = "cower_rain"
		upper_weight = 0.90
		gait = "cower"
		blend_s = 0.08
	elif disturb == "guard_converge":
		action = "run"
		upper_action = "guard"
		upper_weight = 0.80
		gait = "sprint_alert"
		blend_s = 0.08
	elif disturb == "guard_engage":
		var ge_pool := ["shield_block", "guard", "combo_slash_1"]
		action = ge_pool[posmod(slot, ge_pool.size())]
		gait = "combat_alert"
		blend_s = 0.08
	# 3. Commute phases (walk normally, carry_crate for porters, brisk_jog + cower_rain in rain!)
	elif phase == Phase.COMMUTE_OUT or phase == Phase.COMMUTE_HOME:
		action = "jog" if (is_wet and not is_guard_role) else "walk"
		gait = "brisk_jog" if (is_wet and not is_guard_role) else ("patrol_walk" if is_guard_role else "walk")
		if is_wet and not is_guard_role:
			upper_action = "cower_rain"
			upper_weight = 0.85
			blend_s = 0.16
		elif is_porter_role:
			upper_action = "carry_crate"
			upper_weight = 0.90
		elif is_guard_role:
			upper_action = "guard"
			upper_weight = 0.55 if is_wet else 0.45
		if near_player and not is_wet:
			upper_action = "salute_guard" if is_guard_role else ("bow_courtesy" if is_noble_role else "wave_greet")
			upper_weight = 0.78
	# 4. Sleep / Night phase (night watch guards patrol with lanterns; tavern patrons socialize)
	elif phase == Phase.SLEEP:
		if is_guard_role and is_night_watch_guard(role_kind, resident_index):
			action = "walk"
			upper_action = "guard"
			upper_weight = 0.55
			gait = "night_patrol"
			blend_s = 0.20
		elif is_night_tavern_patron(role_kind, resident_index):
			var night_tavern_pool := ["drink_mug", "warm_hands_fire", "sit_chair", "talk_gesture", "laugh_hearty"]
			action = night_tavern_pool[posmod(slot, night_tavern_pool.size())]
			gait = "tavern_social"
			blend_s = 0.22
		else:
			action = "sit_ground" if posmod(resident_index, 4) == 0 else "sleep_bed"
			gait = "sleep"
			blend_s = 0.28
	# 5. Work / Daytime phase: role- and cohort-authentic choreography
	elif phase == Phase.WORK:
		if activity == "sheltering_rain":
			action = "lean_wall" if posmod(resident_index, 2) == 0 else "cower_rain"
			upper_action = "cower_rain"
			upper_weight = 0.82
			gait = "sheltering_rain"
			blend_s = 0.16
		elif role_kind == RoleKind.CHILD:
			var child_pool := ["jog", "cheer_celebrate", "laugh_hearty", "wave_greet", "jump"]
			action = child_pool[posmod(slot, child_pool.size())]
			gait = "play_chase"
			blend_s = 0.14
		elif role_kind == RoleKind.ELDER:
			if activity == "elder_plaza_rest":
				action = "sit_chair"
				var elder_seat := ["talk_gesture", "nod_agree", "read_book", "warm_hands_fire"]
				upper_action = elder_seat[posmod(slot, elder_seat.size())]
				upper_weight = 0.85
				gait = "bench_rest"
			else:
				action = "walk"
				gait = "gentle_stroll"
			blend_s = 0.24
		elif role_kind == RoleKind.TRAVELER:
			action = "jog" if is_wet else "walk"
			gait = "brisk_jog" if is_wet else "travel_walk"
			if is_wet:
				upper_action = "cower_rain"
				upper_weight = 0.78
		elif activity == "morning_delivery":
			action = "walk"
			upper_action = "carry_crate"
			upper_weight = 0.88
			gait = "delivery_walk"
			blend_s = 0.16
		elif activity == "market_cluster_browse":
			var browse_pool := ["talk_gesture", "inspect_clue", "nod_agree", "point_direction"]
			action = browse_pool[posmod(slot, browse_pool.size())]
			gait = "market_cluster"
			blend_s = 0.18
			if near_player and not is_wet:
				upper_action = "wave_greet"
				upper_weight = 0.78
		elif activity == "artisan_craft_cycle":
			action = _resolve_work_action(prof, slot)
			gait = "artisan_cycle"
			blend_s = 0.16
		elif is_guard_role and (activity == "patrol_street" or activity == "rain_patrol"):
			action = "walk" if posmod(slot, 3) != 0 else _resolve_work_action(prof, slot)
			upper_action = "guard"
			upper_weight = 0.55 if is_wet else 0.45
			gait = "rain_patrol" if is_wet else "patrol_walk"
		else:
			action = _resolve_work_action(prof, slot)
			gait = "work"
			if is_wet and not is_guard_role:
				upper_action = "cower_rain"
				upper_weight = 0.65
				gait = "sheltering_rain"
			elif near_player:
				upper_action = "salute_guard" if is_guard_role else ("bow_courtesy" if is_noble_role else "wave_greet")
				upper_weight = 0.85
	# 6. Leisure / Dusk phase: warm tavern hearths, lantern squares, evening guard patrols
	else:
		if is_guard_role:
			action = "walk"
			upper_action = "guard"
			upper_weight = 0.55
			gait = "evening_lantern_patrol"
		else:
			var leisure_pool: Array[String] = [
				"drink_mug",
				"eat_seated",
				"sit_chair",
				"talk_gesture",
				"laugh_hearty",
				"play_lute",
				"lean_wall",
			]
			if is_evening:
				leisure_pool.append("warm_hands_fire")
			if is_wet and not is_evening:
				action = "cower_rain"
				gait = "sheltering_rain"
			elif is_wet and is_evening:
				action = "warm_hands_fire"
				gait = "sheltering_rain"
			else:
				action = leisure_pool[posmod(slot, leisure_pool.size())]
				gait = "tavern_social"
				if action == "sit_chair":
					var seat_overlays := ["drink_mug", "eat_seated", "read_book", "talk_gesture", "play_lute"]
					upper_action = seat_overlays[posmod(slot + resident_index, seat_overlays.size())]
					upper_weight = 0.90
		if near_player and not is_wet:
			var greet := "salute_guard" if is_guard_role else ("bow_courtesy" if is_noble_role else "wave_greet")
			if action == "sit_chair" or action == "sit_ground":
				upper_action = greet
				upper_weight = 0.88
			else:
				upper_action = greet
				upper_weight = 0.78

	var expr_action: String = upper_action if (not upper_action.is_empty() and upper_weight >= 0.45) else action
	var expr_meta: Dictionary = Facial.resolve_expression_for_humanoid_action(expr_action)
	var expr_out: String = str(expr_meta.get("expression", "neutral"))
	if disturb == "civilian_flee" or disturb == "civilian_cower":
		expr_out = "fear"
	elif disturb == "guard_converge":
		expr_out = "alert"
	elif disturb == "guard_engage":
		expr_out = "angry"

	return {
		"action": action,
		"upper_action": upper_action,
		"upper_weight": upper_weight,
		"expression": expr_out,
		"blend_s": blend_s,
		"gait": gait,
		"activity": activity,
		"day_period": period_name,
		"sub_phase": sub_phase_name,
		"cloak_hood_drawn": cloak_hood_drawn,
		"carrying_lantern": lantern,
	}


static func _resolve_work_action(prof: String, slot: int) -> String:
	if _matches_any(prof, ["smith", "blacksmith", "armorer", "forge"]):
		return "smith_hammer"
	if _matches_any(prof, ["cook", "baker", "innkeeper", "chef", "tavern"]):
		return "cook_stir"
	if _matches_any(prof, ["guard", "watch", "soldier", "warden", "patrol"]):
		var g_ops := ["salute_guard", "idle", "guard"]
		return g_ops[posmod(slot, g_ops.size())]
	if _matches_any(prof, ["merchant", "trader", "clerk", "broker", "chancellor"]):
		var m_ops := ["talk_gesture", "inspect_clue", "read_book"]
		return m_ops[posmod(slot, m_ops.size())]
	if _matches_any(prof, ["woodcutter", "lumber", "carpenter"]):
		return "chop_wood"
	if _matches_any(prof, ["miner"]):
		return "mine_pickaxe"
	if _matches_any(prof, ["fisher", "sailor"]):
		return "fish_cast"
	if _matches_any(prof, ["farmer", "herbalist"]):
		return "harvest_gather"
	if _matches_any(prof, ["ranger", "scout", "falconer"]):
		var r_ops := ["inspect_clue", "bow_draw", "harvest_gather"]
		return r_ops[posmod(slot, r_ops.size())]
	if _matches_any(prof, ["porter", "docker", "caravan", "harbor"]):
		var p_ops := ["carry_crate", "pull_lever", "pour_bucket"]
		return p_ops[posmod(slot, p_ops.size())]
	if _matches_any(prof, ["scholar", "scribe", "mage", "alchemist"]):
		var s_ops := ["read_book", "inspect_clue", "pour_bucket"]
		return s_ops[posmod(slot, s_ops.size())]
	if _matches_any(prof, ["servant", "sweeper"]):
		return "sweep_broom"
	if _matches_any(prof, ["bard", "musician"]):
		return "play_lute"
	var fallback_ops := ["sweep_broom", "inspect_clue", "talk_gesture", "carry_crate", "harvest_gather"]
	return fallback_ops[posmod(slot, fallback_ops.size())]


static func _matches_any(haystack: String, needles: Array) -> bool:
	for raw_n: Variant in needles:
		var n: String = str(raw_n)
		if haystack.contains(n):
			return true
	return false
