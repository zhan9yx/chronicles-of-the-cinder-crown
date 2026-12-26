extends RefCounted

const Facial = preload("res://scripts/facial_channels.gd")

## Authoritative daily schedule. Position and phase are pure functions of the
## world clock and the resident's registry row, so SIM_ABSTRACT residents need
## no per-frame state and every tier reads the same answer.
enum Phase { SLEEP, COMMUTE_OUT, WORK, COMMUTE_HOME, LEISURE }
const PHASE_NAMES := ["sleep", "commute_out", "work", "commute_home", "leisure"]
## Local hour at which each phase begins, in Phase order.
const PHASE_START_H := [22.0, 6.0, 7.5, 17.0, 18.5]
const WORK_WANDER_M := 2.0
const LEISURE_WANDER_M := 4.0

const WET_WEATHERS := ["rain", "storm", "heavy_rain", "snow", "blizzard"]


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


## Pure deterministic action & expression choreography resolver for town crowds.
## Returns `{ "action", "upper_action", "upper_weight", "expression", "blend_s" }`.
static func resolve_scheduled_action(
	phase: int,
	profession: String,
	resident_index: int,
	world_hours: float,
	weather_id: String = "clear",
	near_player: bool = false,
	focus_reason: String = ""
) -> Dictionary:
	var prof: String = profession.strip_edges().to_lower()
	var wx: String = weather_id.strip_edges().to_lower()
	var focus: String = focus_reason.strip_edges().to_lower()
	var local_h: float = fposmod(world_hours, 24.0)
	var is_wet: bool = WET_WEATHERS.has(wx)
	var is_evening: bool = (local_h >= 18.5 or local_h < 6.0)
	var slot: int = int(floor(local_h * 6.0)) + maxi(0, resident_index)

	var action: String = "idle"
	var upper_action: String = ""
	var upper_weight: float = 0.0
	var blend_s: float = 0.18

	var is_guard_role: bool = _matches_any(prof, ["guard", "watch", "soldier", "warden", "patrol"])
	var is_porter_role: bool = _matches_any(prof, ["porter", "docker", "caravan", "harbor"])
	var is_noble_role: bool = _matches_any(prof, ["chancellor", "scholar", "scribe", "mage", "merchant", "trader", "clerk"])

	# 1. Explicit active focus overrides (combat, dialogue, quest)
	if focus == "combat":
		var combat_pool := ["shield_block", "combo_slash_1", "dodge"]
		action = combat_pool[posmod(slot, combat_pool.size())]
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
		blend_s = 0.18
	# 2. Commute phases (walk normally, carry_crate for porters, jog + cower_rain in rain!)
	elif phase == Phase.COMMUTE_OUT or phase == Phase.COMMUTE_HOME:
		action = "jog" if is_wet else "walk"
		if is_wet:
			upper_action = "cower_rain"
			upper_weight = 0.85
			blend_s = 0.16
		elif is_porter_role:
			upper_action = "carry_crate"
			upper_weight = 0.90
		elif is_guard_role:
			upper_action = "guard"
			upper_weight = 0.45
		if near_player and not is_wet:
			upper_action = "salute_guard" if is_guard_role else ("bow_courtesy" if is_noble_role else "wave_greet")
			upper_weight = 0.78
	# 3. Sleep phase
	elif phase == Phase.SLEEP:
		action = "sit_ground" if posmod(resident_index, 4) == 0 else "sleep_bed"
		blend_s = 0.28
	# 4. Work phase: rich profession-specific choreography
	elif phase == Phase.WORK:
		action = _resolve_work_action(prof, slot)
		if is_wet and not is_guard_role:
			upper_action = "cower_rain"
			upper_weight = 0.65
		elif near_player:
			upper_action = "salute_guard" if is_guard_role else ("bow_courtesy" if is_noble_role else "wave_greet")
			upper_weight = 0.85
	# 5. Leisure phase: tavern, hearth, plaza social life (with upper/lower layering!)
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
		elif is_wet and is_evening:
			action = "warm_hands_fire"
		else:
			action = leisure_pool[posmod(slot, leisure_pool.size())]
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
	return {
		"action": action,
		"upper_action": upper_action,
		"upper_weight": upper_weight,
		"expression": str(expr_meta.get("expression", "neutral")),
		"blend_s": blend_s,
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
	if _matches_any(prof, ["woodcutter", "lumber"]):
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

