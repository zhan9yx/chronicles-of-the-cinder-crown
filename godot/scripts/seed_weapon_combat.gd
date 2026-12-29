extends RefCounted

const BOW_FULL_DRAW_S: float = 0.85
const BOW_MIN_DRAW_S: float = 0.12
const BOW_DRAW_MAX_FOV_DELTA_DEG: float = -6.0
const CROSSBOW_RELOAD_S: float = 1.15
const PARRY_WINDOW_S: float = 0.17
const PARRY_REARM_S: float = 0.40
const SHIELD_ARC_DOT: float = 0.50
const COMBO_WINDOW_S: float = 1.35

# Reach in metres, front arc cosine, targets in one swing, recovery in seconds.
const MELEE_MOVES: Dictionary = {
	"1h_sword": [3.75, 0.38, 3, 0.23],
	"sword_shield": [3.55, 0.40, 3, 0.26],
	"2h_greatsword": [4.55, 0.19, 5, 0.52],
	"2h_hammer": [3.55, 0.74, 1, 0.59],
	"polearm_spear": [5.20, 0.94, 1, 0.31],
	"1h_axe": [3.40, 0.48, 2, 0.33],
	"1h_mace": [3.25, 0.56, 2, 0.36],
	"whip": [4.65, 0.26, 3, 0.29],
	"dagger_dual": [2.32, 0.64, 1, 0.16],
	"staff_melee": [4.14, 0.28, 4, 0.28],
	"hybrid_spellsword": [3.82, 0.38, 3, 0.24],
	"unarmed": [2.10, 0.66, 1, 0.19],
}

# Physical weapon feel cadence & presentation metadata across all 12+ styles.
const WEAPON_FEEL_TABLE: Dictionary = {
	"1h_sword": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "slash_arc", "arc_deg": 112.0, "hitstop_s": 0.045, "finisher_hitstop_s": 0.068, "pattern": "slash_backhand_finisher"},
	"sword_shield": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "shield_bash", "arc_deg": 105.0, "hitstop_s": 0.048, "finisher_hitstop_s": 0.072, "pattern": "guard_riposte_bash"},
	"2h_greatsword": {"combo_steps": 3, "actor_kind": "heavy_cleave", "finisher_actor": "overhead_slam", "arc_deg": 160.0, "hitstop_s": 0.065, "finisher_hitstop_s": 0.092, "pattern": "wide_cleave_execution"},
	"2h_hammer": {"combo_steps": 3, "actor_kind": "overhead_slam", "finisher_actor": "overhead_slam", "arc_deg": 95.0, "hitstop_s": 0.095, "finisher_hitstop_s": 0.110, "pattern": "overhead_crater_slam"},
	"polearm_spear": {"combo_steps": 3, "actor_kind": "thrust_lance", "finisher_actor": "thrust_lance", "arc_deg": 36.0, "hitstop_s": 0.042, "finisher_hitstop_s": 0.064, "pattern": "linear_piston_thrust"},
	"1h_axe": {"combo_steps": 3, "actor_kind": "heavy_cleave", "finisher_actor": "overhead_slam", "arc_deg": 98.0, "hitstop_s": 0.056, "finisher_hitstop_s": 0.082, "pattern": "steep_chop"},
	"1h_mace": {"combo_steps": 3, "actor_kind": "overhead_slam", "finisher_actor": "overhead_slam", "arc_deg": 86.0, "hitstop_s": 0.064, "finisher_hitstop_s": 0.088, "pattern": "blunt_crush"},
	"whip": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "heavy_cleave", "arc_deg": 135.0, "hitstop_s": 0.036, "finisher_hitstop_s": 0.058, "pattern": "crack_lash"},
	"dagger_dual": {"combo_steps": 4, "actor_kind": "dual_flurry_x", "finisher_actor": "dual_flurry_x", "arc_deg": 78.0, "hitstop_s": 0.030, "finisher_hitstop_s": 0.052, "pattern": "rapid_4beat_x_flurry"},
	"bow_ranged": {"combo_steps": 1, "actor_kind": "bow_trail", "finisher_actor": "bow_trail", "arc_deg": 12.0, "hitstop_s": 0.036, "finisher_hitstop_s": 0.048, "pattern": "draw_zoom_release"},
	"crossbow": {"combo_steps": 1, "actor_kind": "bolt_streak", "finisher_actor": "bolt_streak", "arc_deg": 8.0, "hitstop_s": 0.044, "finisher_hitstop_s": 0.056, "pattern": "shoulder_kick_crank"},
	"staff_melee": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "heavy_cleave", "arc_deg": 128.0, "hitstop_s": 0.048, "finisher_hitstop_s": 0.070, "pattern": "sweeping_quarterstaff"},
	"unarmed": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "shield_bash", "arc_deg": 68.0, "hitstop_s": 0.038, "finisher_hitstop_s": 0.060, "pattern": "jab_hook_palm"},
	"hybrid_spellsword": {"combo_steps": 3, "actor_kind": "slash_arc", "finisher_actor": "heavy_cleave", "arc_deg": 124.0, "hitstop_s": 0.052, "finisher_hitstop_s": 0.078, "pattern": "enchanted_slash_weave"},
}

var drawing: bool = false
var aim_held: bool = false
var guarding: bool = false
var draw_s: float = 0.0
var full_draw_hold_s: float = 0.0
var parry_s: float = 0.0
var parry_rearm_s: float = 0.0
var recovery_s: float = 0.0
var reload_s: float = 0.0
var combo_step: int = 0
var combo_reset_s: float = 0.0
var loaded_instances: Dictionary = {}


func step(delta: float) -> bool:
	recovery_s = maxf(0.0, recovery_s - delta)
	parry_s = maxf(0.0, parry_s - delta)
	parry_rearm_s = maxf(0.0, parry_rearm_s - delta)
	if combo_reset_s > 0.0:
		combo_reset_s = maxf(0.0, combo_reset_s - delta)
		if combo_reset_s <= 0.0:
			combo_step = 0
	if drawing:
		draw_s = minf(BOW_FULL_DRAW_S, draw_s + delta)
		if draw_s >= BOW_FULL_DRAW_S - 0.0001:
			full_draw_hold_s += delta
		else:
			full_draw_hold_s = 0.0
	else:
		full_draw_hold_s = 0.0
	if reload_s <= 0.0:
		return false
	reload_s = maxf(0.0, reload_s - delta)
	return reload_s <= 0.000001


func charge() -> float:
	return draw_s / BOW_FULL_DRAW_S


func get_draw_fov_offset_deg() -> float:
	if not drawing:
		return -3.2 if aim_held else 0.0
	return lerpf(0.0, BOW_DRAW_MAX_FOV_DELTA_DEG, clampf(charge(), 0.0, 1.0))


func get_draw_tremor_01() -> float:
	if not drawing:
		return 0.0
	var c: float = charge()
	if c < 0.92:
		return 0.0
	return clampf((c - 0.92) / 0.08 * 0.55 + clampf(full_draw_hold_s * 0.25, 0.0, 0.45), 0.0, 1.0)


static func get_combo_max_steps(combat_set: String, kind: String = "") -> int:
	var style_key: String = resolve_style_id(combat_set, kind)
	var feel: Dictionary = WEAPON_FEEL_TABLE.get(style_key, WEAPON_FEEL_TABLE["1h_sword"]) as Dictionary
	return maxi(1, int(feel.get("combo_steps", 3)))


func advance_combo(combat_set: String, kind: String = "") -> int:
	var max_steps: int = get_combo_max_steps(combat_set, kind)
	if combo_reset_s <= 0.0 or combo_step <= 0:
		combo_step = 1
	else:
		combo_step = (combo_step % max_steps) + 1
	combo_reset_s = COMBO_WINDOW_S
	return combo_step


func cancel() -> void:
	drawing = false
	draw_s = 0.0
	full_draw_hold_s = 0.0
	aim_held = false
	set_guard(false)
	reload_s = 0.0
	combo_step = 0
	combo_reset_s = 0.0


func set_guard(raised: bool) -> void:
	if raised and not guarding and parry_rearm_s <= 0.0:
		parry_s = PARRY_WINDOW_S
		parry_rearm_s = PARRY_REARM_S
	elif not raised:
		parry_s = 0.0
	guarding = raised


func shield_result(
	amount: float,
	attack_dir: Vector3,
	forward: Vector3,
	stamina: float,
	shield_durability_01: float = 1.0
) -> Dictionary:
	var attack_xz := Vector3(attack_dir.x, 0, attack_dir.z).normalized()
	var forward_xz := Vector3(forward.x, 0, forward.z).normalized()
	if not guarding or forward_xz.dot(attack_xz) < SHIELD_ARC_DOT:
		return {"outcome": "hit", "damage": amount, "stamina_cost": 0.0}
	var dur: float = clampf(shield_durability_01, 0.0, 1.0)
	var stam_mult: float = lerpf(1.45, 1.0, dur)
	var stamina_cost: float = clampf(amount * 0.42 * stam_mult, 5.0, 28.0)
	if stamina < stamina_cost:
		set_guard(false)
		recovery_s = maxf(recovery_s, 0.40)
		return {"outcome": "guard_break", "damage": amount, "stamina_cost": stamina}
	if parry_s > 0.0:
		parry_s = 0.0
		return {"outcome": "parry", "damage": 0.0, "stamina_cost": stamina_cost * 0.45}
	var chip_ratio: float = 0.22 if dur >= 0.25 else lerpf(0.45, 0.22, dur / 0.25)
	return {"outcome": "block", "damage": amount * chip_ratio, "stamina_cost": stamina_cost}


static func weapon_durability_damage_scale(durability_01: float) -> float:
	var d: float = clampf(durability_01, 0.0, 1.0)
	if d >= 0.25:
		return 1.0
	return lerpf(0.65, 1.0, d / 0.25)


static func resolve_style_id(combat_set: String, kind: String = "") -> String:
	var norm_kind: String = kind.strip_edges().to_lower()
	if norm_kind == "crossbow":
		return "crossbow"
	if norm_kind == "bow":
		return "bow_ranged"
	if norm_kind == "mace":
		return "1h_mace"
	if norm_kind == "whip":
		return "whip"
	if norm_kind == "dual_blades":
		return "dagger_dual"
	var norm_set: String = combat_set.strip_edges().to_lower()
	if WEAPON_FEEL_TABLE.has(norm_set):
		return norm_set
	return "1h_sword"


static func melee_move(combat_set: String, request: String, kind: String, combo_step_val: int = 0) -> Dictionary:
	if request == "bash":
		return {
			"action": "bash", "reach": 2.48, "min_dot": 0.70, "max_targets": 1,
			"recovery": 0.48, "damage_scale": 0.46, "stun_bonus": 0.90,
			"def_scale": 0.16, "push": 0.55,
			"style_id": "sword_shield", "actor_kind": "shield_bash", "arc_deg": 70.0,
			"hitstop_s": 0.062, "combo_step": 1, "combo_max_steps": 3, "is_finisher": false,
			"swing_pattern": "guard_riposte_bash",
		}
	var style_id: String = resolve_style_id(combat_set, kind)
	var base: Array = MELEE_MOVES.get(style_id, MELEE_MOVES.get(combat_set, MELEE_MOVES["1h_sword"]))
	var feel: Dictionary = WEAPON_FEEL_TABLE.get(style_id, WEAPON_FEEL_TABLE["1h_sword"]) as Dictionary
	var is_heavy: bool = request == "heavy"
	var is_thrust: bool = combat_set == "polearm_spear" or request == "thrust"
	var max_steps: int = maxi(1, int(feel.get("combo_steps", 3)))
	var step_n: int = clampi(combo_step_val, 1, max_steps) if combo_step_val > 0 else 1
	var is_finisher: bool = is_heavy or (combo_step_val > 0 and step_n >= max_steps)
	var actor_kind: String = str(feel.get("finisher_actor" if is_finisher else "actor_kind", "slash_arc"))
	if is_thrust:
		actor_kind = "thrust_lance"
	elif is_heavy and style_id in ["2h_hammer", "1h_mace", "1h_axe", "2h_greatsword"]:
		actor_kind = "overhead_slam"
	var hitstop_s: float = float(feel.get("finisher_hitstop_s" if is_finisher else "hitstop_s", 0.045))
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
		"style_id": style_id,
		"actor_kind": actor_kind,
		"arc_deg": float(feel.get("arc_deg", 110.0)),
		"hitstop_s": hitstop_s,
		"combo_step": step_n,
		"combo_max_steps": max_steps,
		"is_finisher": is_finisher,
		"swing_pattern": str(feel.get("pattern", "slash_backhand_finisher")),
	}


func export_snapshot() -> Dictionary:
	return {
		"recovery_s": recovery_s,
		"reload_s": reload_s,
		"parry_rearm_s": parry_rearm_s,
		"combo_step": combo_step,
		"combo_reset_s": combo_reset_s,
		"loaded_instances": loaded_instances.duplicate(),
	}


func import_snapshot(data: Dictionary) -> void:
	cancel()
	recovery_s = clampf(float(data.get("recovery_s", 0.0)), 0.0, 2.0)
	reload_s = clampf(float(data.get("reload_s", 0.0)), 0.0, CROSSBOW_RELOAD_S)
	parry_rearm_s = clampf(float(data.get("parry_rearm_s", 0.0)), 0.0, PARRY_REARM_S)
	combo_step = clampi(int(data.get("combo_step", 0)), 0, 4)
	combo_reset_s = clampf(float(data.get("combo_reset_s", 0.0)), 0.0, COMBO_WINDOW_S)
	if combo_reset_s <= 0.0:
		combo_step = 0
	var loaded: Variant = data.get("loaded_instances", {})
	loaded_instances.clear()
	if loaded is Dictionary:
		for id: String in loaded:
			if not id.is_empty() and bool(loaded[id]):
				loaded_instances[id] = true
