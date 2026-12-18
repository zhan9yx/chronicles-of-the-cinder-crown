class_name EncounterHud
extends CanvasLayer

## Encounter HUD presentation, read-only preview, action confirmation state machine,
## mode-switch state preservation, and accessibility controller (Blueprint §3.4 310B).
##
## Guarantees:
## - `present(encounter_view, selection)` is strictly read-only with ZERO RNG calls.
## - Action lifecycle follows Selecting -> Aiming -> PendingConfirm -> Settled / Cancelled.
## - Rapid double-presses while pending emit at most ONE command ("DuplicateRapidPress").
## - Turn order is always visible and deterministically formatted.
## - Failed actions return explicit reasons without corrupting real spent resources.
## - Switching between realtime and turn_based preserves selected target, selected skill,
##   and real spent AP/resources.
## - Audio/shake/trail feedback consumes ONLY published action sequence numbers via CombatFeedback.

const MIN_FONT_SCALE: float = 1.0
const MAX_FONT_SCALE: float = 1.5

var combat_mode: String = "realtime"
var action_state: String = "Idle"
var selected_skill_id: String = ""
var selected_target_id: String = ""
var pending_command_seq: int = 0
var pending_input_timestamp_ms: int = 0
var emitted_command_count: int = 0
var blocked_rapid_press_count: int = 0
var real_spent_ap: int = 0
var real_spent_resources: Dictionary = {"stamina": 0, "mana": 0}
var high_contrast_enabled: bool = false
var font_scale: float = 1.0
var last_failure_reason: String = ""
var last_presented_snapshot: Dictionary = {}
var _available_target_ids: Array[String] = []
var _last_encounter_view: Dictionary = {}

@onready var combat_feedback: CombatFeedback = get_node_or_null("CombatFeedback") as CombatFeedback
@onready var _turn_order_label: Label = get_node_or_null("RootControl/TopTurnOrderPanel/TurnOrderRow/TurnOrderLabel") as Label
@onready var _hp_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/HpLabel") as Label
@onready var _hp_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/HpBar") as ProgressBar
@onready var _shield_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ShieldBar") as ProgressBar
@onready var _poise_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/PoiseBar") as ProgressBar
@onready var _ap_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ApLabel") as Label
@onready var _resource_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ResourceLabel") as Label
@onready var _status_chips_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/StatusChipsLabel") as Label
@onready var _part_break_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/PartBreakLabel") as Label
@onready var _target_name_label: Label = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetHeaderRow/TargetNameLabel") as Label
@onready var _target_hp_bar: ProgressBar = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetHpBar") as ProgressBar
@onready var _target_shield_bar: ProgressBar = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetShieldBar") as ProgressBar
@onready var _target_poise_bar: ProgressBar = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetPoiseBar") as ProgressBar
@onready var _target_parts_label: Label = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetPartsLabel") as Label
@onready var _cast_label: Label = get_node_or_null("RootControl/CastAndHazardPanel/CastHazardBox/CastLabel") as Label
@onready var _cast_bar: ProgressBar = get_node_or_null("RootControl/CastAndHazardPanel/CastHazardBox/CastBar") as ProgressBar
@onready var _hazard_label: Label = get_node_or_null("RootControl/CastAndHazardPanel/CastHazardBox/HazardWarningLabel") as Label
@onready var _hit_pred_label: Label = get_node_or_null("RootControl/CastAndHazardPanel/CastHazardBox/HitPredictionLabel") as Label
@onready var _party_cmd_label: Label = get_node_or_null("RootControl/PartyCommandPanel/PartyBox/PartyCommandLabel") as Label
@onready var _squad_summary_label: Label = get_node_or_null("RootControl/PartyCommandPanel/PartyBox/SquadSummaryLabel") as Label
@onready var _action_state_label: Label = get_node_or_null("RootControl/ActionBarPanel/ActionBox/ActionStateLabel") as Label
@onready var _accessibility_cue_label: Label = get_node_or_null("RootControl/AccessibilityBanner/AccessibilityBox/AccessibilityCueLabel") as Label
@onready var _feedback_overlay_label: Label = get_node_or_null("RootControl/AccessibilityBanner/AccessibilityBox/FeedbackOverlayLabel") as Label

signal command_submitted(command: Dictionary)
signal action_settled(receipt: Dictionary)
signal mode_switched(new_mode: String, preserved_target: String, preserved_skill: String)


## Read-only HUD presentation entry point required by Blueprint §3.4 310B:
## `present(encounterView, selection)` — zero mutation of inputs, zero RNG.
func present(encounter_view: Dictionary, selection: Dictionary) -> Dictionary:
	_last_encounter_view = encounter_view.duplicate(true)

	var mode_in: String = str(encounter_view.get("mode", combat_mode))
	if mode_in == "realtime" or mode_in == "turn_based":
		combat_mode = mode_in

	var player: Dictionary = encounter_view.get("player", {})
	var hp: float = float(player.get("hp", 100.0))
	var max_hp: float = maxf(1.0, float(player.get("max_hp", 100.0)))
	var shield: float = maxf(0.0, float(player.get("shield", 0.0)))
	var max_shield: float = maxf(1.0, float(player.get("max_shield", max_hp)))
	var poise: float = maxf(0.0, float(player.get("poise", 100.0)))
	var max_poise: float = maxf(1.0, float(player.get("max_poise", 100.0)))
	var ap: int = int(player.get("ap", 2))
	var max_ap: int = maxi(1, int(player.get("max_ap", 2)))
	var stamina: int = int(player.get("stamina", 100))
	var mana: int = int(player.get("mana", 50))
	var statuses: Array = player.get("statuses", [])
	var broken_parts: Array = player.get("broken_parts", [])
	var cooldowns: Dictionary = player.get("cooldowns", {})

	if _hp_label != null:
		_hp_label.text = "生命: %d / %d | 护盾: %d" % [int(round(hp)), int(round(max_hp)), int(round(shield))]
	if _hp_bar != null:
		_hp_bar.max_value = max_hp
		_hp_bar.value = clampf(hp, 0.0, max_hp)
	if _shield_bar != null:
		_shield_bar.max_value = max_shield
		_shield_bar.value = clampf(shield, 0.0, max_shield)
	if _poise_bar != null:
		_poise_bar.max_value = max_poise
		_poise_bar.value = clampf(poise, 0.0, max_poise)
	if _ap_label != null:
		_ap_label.text = "行动点: %d / %d (已消耗 %d)" % [ap, max_ap, real_spent_ap]
	if _resource_label != null:
		_resource_label.text = "资源: 精力 %d | 魔力 %d" % [stamina, mana]
	if _status_chips_label != null:
		_status_chips_label.text = "状态: " + ("无" if statuses.is_empty() else ", ".join(_to_string_array(statuses)))
	if _part_break_label != null:
		_part_break_label.text = "部位: " + ("完好" if broken_parts.is_empty() else "破损(" + ", ".join(_to_string_array(broken_parts)) + ")")

	# Turn order (always visible)
	var turn_order: Array = encounter_view.get("turn_order", [])
	var turn_order_names: PackedStringArray = _to_string_array(turn_order)
	var turn_order_text: String = "回合排序: " + ("待命" if turn_order_names.is_empty() else " -> ".join(turn_order_names))
	if _turn_order_label != null:
		_turn_order_label.text = turn_order_text

	# Targets & selection
	var targets: Array = encounter_view.get("targets", [])
	_available_target_ids.clear()
	for t_var in targets:
		if t_var is Dictionary:
			var tid: String = str((t_var as Dictionary).get("id", ""))
			if not tid.is_empty():
				_available_target_ids.append(tid)

	var sel_target_id: String = str(selection.get("target_id", selected_target_id))
	var sel_skill_id: String = str(selection.get("skill_id", selected_skill_id))
	var chosen_target: Dictionary = _find_target(targets, sel_target_id)
	if _target_name_label != null:
		_target_name_label.text = "目标: " + (str(chosen_target.get("name", sel_target_id)) if not chosen_target.is_empty() else "未选中")
	if _target_hp_bar != null and not chosen_target.is_empty():
		_target_hp_bar.max_value = maxf(1.0, float(chosen_target.get("max_hp", 100.0)))
		_target_hp_bar.value = clampf(float(chosen_target.get("hp", 0.0)), 0.0, _target_hp_bar.max_value)
	if _target_shield_bar != null and not chosen_target.is_empty():
		_target_shield_bar.max_value = maxf(1.0, float(chosen_target.get("max_shield", 100.0)))
		_target_shield_bar.value = clampf(float(chosen_target.get("shield", 0.0)), 0.0, _target_shield_bar.max_value)
	if _target_poise_bar != null and not chosen_target.is_empty():
		_target_poise_bar.max_value = maxf(1.0, float(chosen_target.get("max_poise", 100.0)))
		_target_poise_bar.value = clampf(float(chosen_target.get("poise", 0.0)), 0.0, _target_poise_bar.max_value)
	if _target_parts_label != null and not chosen_target.is_empty():
		var t_parts: Array = chosen_target.get("broken_parts", [])
		_target_parts_label.text = "目标部位: " + ("完好" if t_parts.is_empty() else "破损(" + ", ".join(_to_string_array(t_parts)) + ")")

	# Deterministic read-only hit prediction (ZERO RNG)
	var hit_prediction: Dictionary = _compute_hit_prediction_readonly(player, chosen_target, sel_skill_id, cooldowns)
	if _hit_pred_label != null:
		if bool(hit_prediction.get("valid", false)):
			_hit_pred_label.text = "命中预测: %d%% | 预计伤害 %d | 射程 %s" % [
				int(hit_prediction.get("hit_chance_pct", 0)),
				int(hit_prediction.get("expected_damage", 0)),
				"可达" if bool(hit_prediction.get("in_range", false)) else "超距",
			]
		else:
			_hit_pred_label.text = "命中预测: " + str(hit_prediction.get("reason", "--"))

	# Cast bar & danger zones
	var cast_bar: Dictionary = encounter_view.get("cast_bar", {})
	var cast_active: bool = bool(cast_bar.get("active", false))
	var cast_skill: String = str(cast_bar.get("skill_name", ""))
	var cast_prog: float = clampf(float(cast_bar.get("progress01", 0.0)), 0.0, 1.0)
	if _cast_label != null:
		_cast_label.text = ("施法条: %s (%d%%)" % [cast_skill, int(round(cast_prog * 100.0))]) if cast_active else "施法条: 无"
	if _cast_bar != null:
		_cast_bar.max_value = 100.0
		_cast_bar.value = cast_prog * 100.0 if cast_active else 0.0

	var danger_zones: Array = encounter_view.get("danger_zones", [])
	var hazard_text: String = "危险区: 安全" if danger_zones.is_empty() else ("危险区: %d 处警报" % danger_zones.size())
	if _hazard_label != null:
		_hazard_label.text = hazard_text

	# Party commands
	var party_commands: Array = encounter_view.get("party_commands", [])
	var party_cmd_text: String = "队友命令: " + ("自由协同" if party_commands.is_empty() else ", ".join(_to_string_array(party_commands)))
	if _party_cmd_label != null:
		_party_cmd_label.text = party_cmd_text
	if _squad_summary_label != null:
		_squad_summary_label.text = "四队状态: %d 项激活指令" % party_commands.size()

	# Accessibility text cue
	var cues: PackedStringArray = PackedStringArray()
	if not danger_zones.is_empty():
		cues.append("前方存在危险区")
	if cast_active and bool(cast_bar.get("interruptible", false)):
		cues.append("敌方施法可打断")
	if not broken_parts.is_empty():
		cues.append("自身部位受损")
	if not last_failure_reason.is_empty():
		cues.append("上次操作失败:" + last_failure_reason)
	var accessibility_cue: String = "无障碍提示: " + ("就绪" if cues.is_empty() else "; ".join(cues))
	if _accessibility_cue_label != null:
		_accessibility_cue_label.text = accessibility_cue

	if _action_state_label != null:
		_action_state_label.text = "状态: %s | 模式: %s" % [action_state, combat_mode]
	if _feedback_overlay_label != null and combat_feedback != null:
		_feedback_overlay_label.text = "反馈延迟: %d ms" % combat_feedback.last_input_to_feedback_ms

	last_presented_snapshot = {
		"mode": combat_mode,
		"action_state": action_state,
		"hp": hp,
		"max_hp": max_hp,
		"shield": shield,
		"poise": poise,
		"ap": ap,
		"max_ap": max_ap,
		"stamina": stamina,
		"mana": mana,
		"turn_order": turn_order_names,
		"turn_order_visible": not turn_order_names.is_empty(),
		"selected_target_id": sel_target_id,
		"selected_skill_id": sel_skill_id,
		"hit_prediction": hit_prediction,
		"cast_active": cast_active,
		"danger_zone_count": danger_zones.size(),
		"party_command_count": party_commands.size(),
		"accessibility_cue": accessibility_cue,
		"high_contrast": high_contrast_enabled,
		"font_scale": font_scale,
		"rng_calls": 0,
	}
	return last_presented_snapshot.duplicate(true)


func begin_select(skill_id: String) -> Dictionary:
	if skill_id.strip_edges().is_empty():
		last_failure_reason = "EmptySkillId"
		return {"ok": false, "reason": "EmptySkillId", "state": action_state}
	if action_state == "PendingConfirm":
		blocked_rapid_press_count += 1
		return {"ok": false, "reason": "DuplicateRapidPress", "state": action_state}
	selected_skill_id = skill_id
	action_state = "Selecting"
	last_failure_reason = ""
	return {"ok": true, "state": action_state, "skill_id": selected_skill_id}


func begin_aim(target_id: String) -> Dictionary:
	if action_state == "PendingConfirm":
		blocked_rapid_press_count += 1
		return {"ok": false, "reason": "DuplicateRapidPress", "state": action_state}
	if selected_skill_id.is_empty():
		last_failure_reason = "NoSkillSelected"
		return {"ok": false, "reason": "NoSkillSelected", "state": action_state}
	if target_id.strip_edges().is_empty():
		last_failure_reason = "EmptyTargetId"
		return {"ok": false, "reason": "EmptyTargetId", "state": action_state}
	selected_target_id = target_id
	action_state = "Aiming"
	last_failure_reason = ""
	return {"ok": true, "state": action_state, "skill_id": selected_skill_id, "target_id": selected_target_id}


func cycle_target(step: int = 1) -> String:
	if _available_target_ids.is_empty():
		return selected_target_id
	var idx: int = _available_target_ids.find(selected_target_id)
	if idx == -1:
		selected_target_id = _available_target_ids[0]
	else:
		var next_idx: int = posmod(idx + step, _available_target_ids.size())
		selected_target_id = _available_target_ids[next_idx]
	return selected_target_id


## Requests confirmation and emits a command AT MOST ONCE while pending (anti-rapid-press).
func request_confirm(
	command_seq: int,
	ap_cost: int = 1,
	stamina_cost: int = 0,
	mana_cost: int = 0,
	input_timestamp_ms: int = 0
) -> Dictionary:
	if action_state == "PendingConfirm":
		blocked_rapid_press_count += 1
		return {"ok": false, "reason": "DuplicateRapidPress", "emitted": false, "state": action_state}
	if action_state != "Aiming" and action_state != "Selecting":
		last_failure_reason = "InvalidActionState"
		return {"ok": false, "reason": "InvalidActionState", "emitted": false, "state": action_state}

	var player: Dictionary = _last_encounter_view.get("player", {})
	var avail_ap: int = int(player.get("ap", 2))
	var avail_stamina: int = int(player.get("stamina", 100))
	var avail_mana: int = int(player.get("mana", 50))
	var cooldowns: Dictionary = player.get("cooldowns", {})

	if float(cooldowns.get(selected_skill_id, 0.0)) > 0.0:
		last_failure_reason = "SkillOnCooldown"
		return {"ok": false, "reason": "SkillOnCooldown", "emitted": false, "state": action_state}
	if ap_cost > avail_ap:
		last_failure_reason = "InsufficientAP"
		return {"ok": false, "reason": "InsufficientAP", "emitted": false, "state": action_state}
	if stamina_cost > avail_stamina:
		last_failure_reason = "InsufficientStamina"
		return {"ok": false, "reason": "InsufficientStamina", "emitted": false, "state": action_state}
	if mana_cost > avail_mana:
		last_failure_reason = "InsufficientMana"
		return {"ok": false, "reason": "InsufficientMana", "emitted": false, "state": action_state}

	action_state = "PendingConfirm"
	pending_command_seq = command_seq
	pending_input_timestamp_ms = input_timestamp_ms
	emitted_command_count += 1
	last_failure_reason = ""

	var cmd: Dictionary = {
		"command_seq": command_seq,
		"skill_id": selected_skill_id,
		"target_id": selected_target_id,
		"ap_cost": ap_cost,
		"stamina_cost": stamina_cost,
		"mana_cost": mana_cost,
		"mode": combat_mode,
		"input_timestamp_ms": input_timestamp_ms,
	}
	command_submitted.emit(cmd)
	return {"ok": true, "emitted": true, "state": action_state, "command": cmd}


## Settles a pending action, charging real spent costs ONLY on success and publishing action_seq to CombatFeedback.
func settle_action(
	published_action_seq: int,
	ok: bool,
	ap_cost: int = 1,
	stamina_cost: int = 0,
	mana_cost: int = 0,
	failure_reason: String = "",
	feedback_timestamp_ms: int = 0
) -> Dictionary:
	if action_state != "PendingConfirm":
		return {"ok": false, "reason": "NotPendingConfirm", "state": action_state}

	if ok:
		action_state = "Settled"
		real_spent_ap += maxi(0, ap_cost)
		real_spent_resources["stamina"] = int(real_spent_resources.get("stamina", 0)) + maxi(0, stamina_cost)
		real_spent_resources["mana"] = int(real_spent_resources.get("mana", 0)) + maxi(0, mana_cost)
		last_failure_reason = ""
		if combat_feedback != null and published_action_seq > 0:
			combat_feedback.publish_action(published_action_seq, {
				"skill_id": selected_skill_id,
				"target_id": selected_target_id,
			})
			combat_feedback.trigger_sfx(
				published_action_seq,
				"sfx_" + selected_skill_id,
				pending_input_timestamp_ms,
				feedback_timestamp_ms
			)
	else:
		action_state = "Cancelled"
		last_failure_reason = failure_reason if not failure_reason.is_empty() else "ActionRejected"

	var latency_ms: int = maxi(0, feedback_timestamp_ms - pending_input_timestamp_ms) if feedback_timestamp_ms >= pending_input_timestamp_ms else 0
	var receipt: Dictionary = {
		"ok": ok,
		"state": action_state,
		"published_action_seq": published_action_seq if ok else 0,
		"failure_reason": last_failure_reason,
		"real_spent_ap": real_spent_ap,
		"real_spent_resources": real_spent_resources.duplicate(),
		"input_to_feedback_latency_ms": latency_ms,
	}
	action_settled.emit(receipt)
	return receipt


func cancel_action(reason: String = "user_cancel") -> Dictionary:
	action_state = "Cancelled"
	pending_command_seq = 0
	last_failure_reason = reason
	return {"ok": true, "state": action_state, "reason": reason}


## Switches combat mode while preserving selected target, selected skill, and real spent costs.
func switch_combat_mode(new_mode: String) -> Dictionary:
	if new_mode != "realtime" and new_mode != "turn_based":
		return {"ok": false, "reason": "InvalidCombatMode", "mode": combat_mode}
	combat_mode = new_mode
	if _action_state_label != null:
		_action_state_label.text = "状态: %s | 模式: %s" % [action_state, combat_mode]
	mode_switched.emit(combat_mode, selected_target_id, selected_skill_id)
	return {
		"ok": true,
		"mode": combat_mode,
		"preserved_target_id": selected_target_id,
		"preserved_skill_id": selected_skill_id,
		"preserved_spent_ap": real_spent_ap,
		"preserved_spent_resources": real_spent_resources.duplicate(),
	}


func set_accessibility_options(p_high_contrast: bool, p_font_scale: float) -> Dictionary:
	high_contrast_enabled = p_high_contrast
	font_scale = clampf(p_font_scale, MIN_FONT_SCALE, MAX_FONT_SCALE)
	var scaled_size: int = int(round(14.0 * font_scale))
	var fg_color: Color = Color(1.0, 1.0, 1.0, 1.0) if high_contrast_enabled else Color(0.92, 0.90, 0.84, 1.0)
	for lbl in [
		_turn_order_label,
		_hp_label,
		_ap_label,
		_resource_label,
		_target_name_label,
		_cast_label,
		_hazard_label,
		_hit_pred_label,
		_accessibility_cue_label,
	]:
		if lbl != null:
			lbl.add_theme_font_size_override("font_size", scaled_size)
			lbl.add_theme_color_override("font_color", fg_color)
	return {
		"high_contrast": high_contrast_enabled,
		"font_scale": font_scale,
		"font_size_px": scaled_size,
	}


func _compute_hit_prediction_readonly(
	player: Dictionary,
	target: Dictionary,
	skill_id: String,
	cooldowns: Dictionary
) -> Dictionary:
	if skill_id.is_empty() or target.is_empty():
		return {"valid": false, "reason": "未选择技能或目标"}
	if float(cooldowns.get(skill_id, 0.0)) > 0.0:
		return {"valid": false, "reason": "冷却中"}
	var dist_m: float = float(target.get("distance_m", 2.0))
	var max_range_m: float = float(player.get("skill_range_m", 6.0))
	var in_range: bool = dist_m <= max_range_m
	var base_acc: int = int(player.get("accuracy_pct", 88))
	var target_evade: int = int(target.get("evasion_pct", 8))
	var hit_pct: int = clampi(base_acc - target_evade - (25 if not in_range else 0), 5, 100)
	var expected_dmg: int = maxi(1, int(player.get("attack_power", 24)) - int(target.get("armor", 6)))
	return {
		"valid": true,
		"hit_chance_pct": hit_pct,
		"expected_damage": expected_dmg,
		"in_range": in_range,
		"rng_calls": 0,
	}


func _find_target(targets: Array, target_id: String) -> Dictionary:
	for t_var in targets:
		if t_var is Dictionary and str((t_var as Dictionary).get("id", "")) == target_id:
			return t_var as Dictionary
	if not targets.is_empty() and targets[0] is Dictionary:
		return targets[0] as Dictionary
	return {}


func _to_string_array(items: Array) -> PackedStringArray:
	var out: PackedStringArray = PackedStringArray()
	for item in items:
		out.append(str(item))
	return out
