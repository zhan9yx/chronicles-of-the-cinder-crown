extends RefCounted

const BOW_FULL_DRAW_S: float = 0.85
const BOW_MIN_DRAW_S: float = 0.12
const CROSSBOW_RELOAD_S: float = 1.15
const PARRY_WINDOW_S: float = 0.17
const PARRY_REARM_S: float = 0.40
const SHIELD_ARC_DOT: float = 0.50

# Reach in metres, front arc cosine, targets in one swing, recovery in seconds.
const MELEE_MOVES: Dictionary = {
	"1h_sword": [3.75, 0.38, 3, 0.23],
	"sword_shield": [3.55, 0.40, 3, 0.26],
	"2h_greatsword": [4.55, 0.19, 5, 0.52],
	"2h_hammer": [3.55, 0.74, 1, 0.59],
	"polearm_spear": [5.20, 0.94, 1, 0.31],
	"1h_axe": [3.40, 0.48, 2, 0.33],
	"dagger_dual": [2.32, 0.64, 1, 0.16],
	"staff_melee": [4.14, 0.28, 4, 0.28],
	"hybrid_spellsword": [3.82, 0.38, 3, 0.24],
	"unarmed": [2.10, 0.66, 1, 0.19],
}

var drawing: bool = false
var aim_held: bool = false
var guarding: bool = false
var draw_s: float = 0.0
var parry_s: float = 0.0
var parry_rearm_s: float = 0.0
var recovery_s: float = 0.0
var reload_s: float = 0.0
var loaded_instances: Dictionary = {}


func step(delta: float) -> bool:
	recovery_s = maxf(0.0, recovery_s - delta)
	parry_s = maxf(0.0, parry_s - delta)
	parry_rearm_s = maxf(0.0, parry_rearm_s - delta)
	if drawing:
		draw_s = minf(BOW_FULL_DRAW_S, draw_s + delta)
	if reload_s <= 0.0:
		return false
	reload_s = maxf(0.0, reload_s - delta)
	return reload_s <= 0.000001


func charge() -> float:
	return draw_s / BOW_FULL_DRAW_S


func cancel() -> void:
	drawing = false
	draw_s = 0.0
	aim_held = false
	set_guard(false)
	reload_s = 0.0


func set_guard(raised: bool) -> void:
	if raised and not guarding and parry_rearm_s <= 0.0:
		parry_s = PARRY_WINDOW_S
		parry_rearm_s = PARRY_REARM_S
	elif not raised:
		parry_s = 0.0
	guarding = raised


func shield_result(amount: float, attack_dir: Vector3, forward: Vector3, stamina: float) -> Dictionary:
	var attack_xz := Vector3(attack_dir.x, 0, attack_dir.z).normalized()
	var forward_xz := Vector3(forward.x, 0, forward.z).normalized()
	if not guarding or forward_xz.dot(attack_xz) < SHIELD_ARC_DOT:
		return {"outcome": "hit", "damage": amount, "stamina_cost": 0.0}
	var stamina_cost: float = clampf(amount * 0.42, 5.0, 24.0)
	if stamina < stamina_cost:
		set_guard(false)
		recovery_s = maxf(recovery_s, 0.40)
		return {"outcome": "guard_break", "damage": amount, "stamina_cost": stamina}
	if parry_s > 0.0:
		parry_s = 0.0
		return {"outcome": "parry", "damage": 0.0, "stamina_cost": stamina_cost * 0.45}
	return {"outcome": "block", "damage": amount * 0.22, "stamina_cost": stamina_cost}


static func melee_move(combat_set: String, request: String, kind: String) -> Dictionary:
	if request == "bash":
		return {
			"action": "bash", "reach": 2.48, "min_dot": 0.70, "max_targets": 1,
			"recovery": 0.48, "damage_scale": 0.46, "stun_bonus": 0.90,
			"def_scale": 0.16, "push": 0.55,
		}
	var base: Array = MELEE_MOVES.get(combat_set, MELEE_MOVES["1h_sword"])
	var is_heavy: bool = request == "heavy"
	var is_thrust: bool = combat_set == "polearm_spear" or request == "thrust"
	return {
		"action": "heavy" if is_heavy else ("thrust" if is_thrust else "light"),
		"reach": float(base[0]) + (0.35 if is_heavy else 0.0),
		"min_dot": maxf(float(base[1]), 0.92) if is_thrust else float(base[1]),
		"max_targets": 1 if is_thrust else int(base[2]),
		"recovery": float(base[3]) + (0.24 if is_heavy else 0.0),
		"damage_scale": 1.30 if is_heavy else 1.0,
		"stun_bonus": 0.25 if is_heavy else 0.0,
		"def_scale": 0.14 if combat_set == "2h_hammer" or kind == "mace" else 0.25,
		"push": 0.45 if is_heavy else 0.22,
	}


func export_snapshot() -> Dictionary:
	return {
		"recovery_s": recovery_s,
		"reload_s": reload_s,
		"parry_rearm_s": parry_rearm_s,
		"loaded_instances": loaded_instances.duplicate(),
	}


func import_snapshot(data: Dictionary) -> void:
	cancel()
	recovery_s = clampf(float(data.get("recovery_s", 0.0)), 0.0, 2.0)
	reload_s = clampf(float(data.get("reload_s", 0.0)), 0.0, CROSSBOW_RELOAD_S)
	parry_rearm_s = clampf(float(data.get("parry_rearm_s", 0.0)), 0.0, PARRY_REARM_S)
	var loaded: Variant = data.get("loaded_instances", {})
	loaded_instances.clear()
	if loaded is Dictionary:
		for id: String in loaded:
			if not id.is_empty() and bool(loaded[id]):
				loaded_instances[id] = true
