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

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

const MIN_FONT_SCALE: float = 1.0
const MAX_FONT_SCALE: float = 1.5

const ACTION_STATE_LABELS: Dictionary = {
	"Idle": "待机",
	"Selecting": "选技",
	"Aiming": "瞄准",
	"PendingConfirm": "待确认",
	"Settled": "已结算",
	"Cancelled": "已取消",
}

const COMBAT_MODE_LABELS: Dictionary = {
	"realtime": "实时",
	"turn_based": "回合",
}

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
var _vessel_thermal_state: Dictionary = {}
var _vessel_thermal_pill: PanelContainer = null
var _vessel_thermal_label: Label = null
var _buttons_wired: bool = false

@onready var combat_feedback: CombatFeedback = get_node_or_null("CombatFeedback") as CombatFeedback
@onready var _root_control: Control = get_node_or_null("RootControl") as Control
@onready var _turn_order_panel: PanelContainer = get_node_or_null("RootControl/TopTurnOrderPanel") as PanelContainer
@onready var _player_vitals_panel: PanelContainer = get_node_or_null("RootControl/PlayerVitalsPanel") as PanelContainer
@onready var _target_panel: PanelContainer = get_node_or_null("RootControl/TargetPanel") as PanelContainer
@onready var _cast_hazard_panel: PanelContainer = get_node_or_null("RootControl/CastAndHazardPanel") as PanelContainer
@onready var _party_panel: PanelContainer = get_node_or_null("RootControl/PartyCommandPanel") as PanelContainer
@onready var _action_bar_panel: PanelContainer = get_node_or_null("RootControl/ActionBarPanel") as PanelContainer
@onready var _accessibility_banner: PanelContainer = get_node_or_null("RootControl/AccessibilityBanner") as PanelContainer

@onready var _turn_order_label: Label = get_node_or_null("RootControl/TopTurnOrderPanel/TurnOrderRow/TurnOrderLabel") as Label
@onready var _hp_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/HpLabel") as Label
@onready var _hp_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/HpBar") as ProgressBar
@onready var _shield_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ShieldBar") as ProgressBar
@onready var _poise_bar: ProgressBar = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/PoiseBar") as ProgressBar
@onready var _ap_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ApLabel") as Label
@onready var _resource_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/ResourceLabel") as Label
@onready var _status_chips_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/StatusChipsLabel") as Label
@onready var _part_break_label: Label = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox/PartBreakLabel") as Label
@onready var _target_prev_btn: Button = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetHeaderRow/TargetSwitchPrevButton") as Button
@onready var _target_next_btn: Button = get_node_or_null("RootControl/TargetPanel/TargetBox/TargetHeaderRow/TargetSwitchNextButton") as Button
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
@onready var _confirm_btn: Button = get_node_or_null("RootControl/ActionBarPanel/ActionBox/ActionSlotsRow/ConfirmActionButton") as Button
@onready var _cancel_btn: Button = get_node_or_null("RootControl/ActionBarPanel/ActionBox/ActionSlotsRow/CancelActionButton") as Button
@onready var _accessibility_cue_label: Label = get_node_or_null("RootControl/AccessibilityBanner/AccessibilityBox/AccessibilityCueLabel") as Label
@onready var _feedback_overlay_label: Label = get_node_or_null("RootControl/AccessibilityBanner/AccessibilityBox/FeedbackOverlayLabel") as Label

signal command_submitted(command: Dictionary)
signal action_settled(receipt: Dictionary)
signal mode_switched(new_mode: String, preserved_target: String, preserved_skill: String)


func _ready() -> void:
	_ensure_vessel_thermal_chip()
	_apply_unified_theme()
	_wire_buttons()
	var had_pending_thermal: bool = bool(_vessel_thermal_state.get("active", false))
	var pending_thermal: Dictionary = _vessel_thermal_state.duplicate(true) if had_pending_thermal else {}
	_apply_clean_defaults()
	if had_pending_thermal:
		_vessel_thermal_state = pending_thermal
		_sync_vessel_thermal_chip()


func _exit_tree() -> void:
	_vessel_thermal_state.clear()
	_vessel_thermal_pill = null
	_vessel_thermal_label = null


func _ensure_vessel_thermal_chip() -> void:
	if _vessel_thermal_pill != null and is_instance_valid(_vessel_thermal_pill):
		_apply_accessibility_to_vessel_label()
		return
	var vitals_box: VBoxContainer = get_node_or_null("RootControl/PlayerVitalsPanel/VitalsBox") as VBoxContainer
	if vitals_box == null:
		return
	_vessel_thermal_pill = PlayerTheme.make_status_pill("", PlayerTheme.VERDIGRIS, true)
	_vessel_thermal_pill.name = "VesselThermalCuePill"
	_vessel_thermal_pill.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	_vessel_thermal_pill.visible = false
	if _vessel_thermal_pill.get_child_count() > 0 and _vessel_thermal_pill.get_child(0) is Label:
		_vessel_thermal_label = _vessel_thermal_pill.get_child(0) as Label
	vitals_box.add_child(_vessel_thermal_pill)
	if _status_chips_label != null and is_instance_valid(_status_chips_label) and _status_chips_label.get_parent() == vitals_box:
		vitals_box.move_child(_vessel_thermal_pill, _status_chips_label.get_index() + 1)
	_apply_accessibility_to_vessel_label()


func _apply_accessibility_to_vessel_label() -> void:
	if _vessel_thermal_label == null or not is_instance_valid(_vessel_thermal_label):
		return
	if high_contrast_enabled or font_scale > MIN_FONT_SCALE + 0.001:
		var scaled_size: int = int(round(14.0 * font_scale))
		_vessel_thermal_label.add_theme_font_size_override(&"font_size", scaled_size)
		if high_contrast_enabled:
			_vessel_thermal_label.add_theme_color_override(&"font_color", Color.WHITE)


func _apply_unified_theme() -> void:
	if _root_control != null:
		PlayerTheme.apply_to_control(_root_control)

	for panel: PanelContainer in [
		_turn_order_panel,
		_player_vitals_panel,
		_target_panel,
		_cast_hazard_panel,
		_party_panel,
		_action_bar_panel,
		_accessibility_banner,
	]:
		if panel != null:
			var accent: Color = PlayerTheme.FLAME if panel == _cast_hazard_panel else Color.TRANSPARENT
			panel.add_theme_stylebox_override(&"panel", PlayerTheme.glass_plate(Vector2(14.0, 10.0), accent, PlayerTheme.RADIUS_MD, true))

	PlayerTheme.style_meter_bar(_hp_bar, PlayerTheme.HP_FILL, PlayerTheme.HP_BG, 10.0)
	PlayerTheme.style_meter_bar(_shield_bar, PlayerTheme.SHIELD_FILL, PlayerTheme.TRACK_BG, 6.0)
	PlayerTheme.style_meter_bar(_poise_bar, PlayerTheme.POISE_FILL, PlayerTheme.TRACK_BG, 6.0)
	PlayerTheme.style_meter_bar(_target_hp_bar, PlayerTheme.HP_FILL, PlayerTheme.HP_BG, 10.0)
	PlayerTheme.style_meter_bar(_target_shield_bar, PlayerTheme.SHIELD_FILL, PlayerTheme.TRACK_BG, 6.0)
	PlayerTheme.style_meter_bar(_target_poise_bar, PlayerTheme.POISE_FILL, PlayerTheme.TRACK_BG, 6.0)
	PlayerTheme.style_meter_bar(_cast_bar, PlayerTheme.OCHRE, PlayerTheme.TRACK_BG, 8.0)

	if _target_prev_btn != null:
		_target_prev_btn.text = "‹"
		_target_prev_btn.custom_minimum_size = Vector2(36.0, PlayerTheme.CONTROL_H)
		PlayerTheme.style_button(_target_prev_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_BODY)
	if _target_next_btn != null:
		_target_next_btn.text = "›"
		_target_next_btn.custom_minimum_size = Vector2(36.0, PlayerTheme.CONTROL_H)
		PlayerTheme.style_button(_target_next_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_BODY)
	if _confirm_btn != null:
		PlayerTheme.style_button(_confirm_btn, &"primary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
	if _cancel_btn != null:
		PlayerTheme.style_button(_cancel_btn, &"secondary", PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)

	if _turn_order_label != null:
		_turn_order_label.add_theme_font_override(&"font", PlayerTheme.get_display_font())
		_turn_order_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_BODY)
		_turn_order_label.add_theme_color_override(&"font_color", PlayerTheme.OCHRE)
	if _target_name_label != null:
		_target_name_label.add_theme_font_override(&"font", PlayerTheme.get_display_font())
		_target_name_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_H3)
		_target_name_label.add_theme_color_override(&"font_color", PlayerTheme.SALT)
	for lbl: Label in [_hp_label, _ap_label, _party_cmd_label, _action_state_label]:
		if lbl != null:
			lbl.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_UI)
			lbl.add_theme_color_override(&"font_color", PlayerTheme.SALT)
	for subtle: Label in [_resource_label, _status_chips_label, _part_break_label, _target_parts_label, _squad_summary_label, _hit_pred_label]:
		if subtle != null:
			subtle.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_CAPTION)
			subtle.add_theme_color_override(&"font_color", PlayerTheme.MIST)
	if _hazard_label != null:
		_hazard_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_UI)
		_hazard_label.add_theme_color_override(&"font_color", PlayerTheme.STATUS_DANGER)
	if _cast_label != null:
		_cast_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_UI)
		_cast_label.add_theme_color_override(&"font_color", PlayerTheme.OCHRE)
	if _accessibility_cue_label != null:
		_accessibility_cue_label.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_UI)
		_accessibility_cue_label.add_theme_color_override(&"font_color", PlayerTheme.STATUS_WARN)


func _wire_buttons() -> void:
	if _buttons_wired:
		return
	_buttons_wired = true
	if _target_prev_btn != null:
		_target_prev_btn.pressed.connect(_on_cycle_target_pressed.bind(-1))
	if _target_next_btn != null:
		_target_next_btn.pressed.connect(_on_cycle_target_pressed.bind(1))
	if _confirm_btn != null:
		_confirm_btn.pressed.connect(_on_confirm_pressed)
	if _cancel_btn != null:
		_cancel_btn.pressed.connect(_on_cancel_pressed)


func _on_cycle_target_pressed(step: int) -> void:
	cycle_target(step)
	if not _last_encounter_view.is_empty():
		present(_last_encounter_view, {"target_id": selected_target_id, "skill_id": selected_skill_id})


func _on_confirm_pressed() -> void:
	request_confirm(pending_command_seq + 1)


func _on_cancel_pressed() -> void:
	cancel_action("user_cancel")
	_sync_action_state_label()


func _apply_clean_defaults() -> void:
	if _turn_order_label != null:
		_turn_order_label.text = "回合排序  待命"
	if _hp_label != null:
		_hp_label.text = "生命 100 / 100"
	if _ap_label != null:
		_ap_label.text = "行动点 2 / 2"
	if _resource_label != null:
		_resource_label.text = "精力 100  魔力 50"
	if _status_chips_label != null:
		_status_chips_label.text = ""
		_status_chips_label.visible = false
	clear_vessel_thermal_state()
	if _part_break_label != null:
		_part_break_label.text = ""
		_part_break_label.visible = false
	if _target_name_label != null:
		_target_name_label.text = "未选目标"
	if _target_parts_label != null:
		_target_parts_label.text = ""
		_target_parts_label.visible = false
	if _cast_label != null:
		_cast_label.text = ""
		_cast_label.visible = false
	if _cast_bar != null:
		_cast_bar.visible = false
	if _hazard_label != null:
		_hazard_label.text = ""
		_hazard_label.visible = false
	if _hit_pred_label != null:
		_hit_pred_label.text = ""
		_hit_pred_label.visible = false
	if _cast_hazard_panel != null:
		_cast_hazard_panel.visible = false
	if _party_cmd_label != null:
		_party_cmd_label.text = "队友  自由协同"
	if _squad_summary_label != null:
		_squad_summary_label.text = ""
		_squad_summary_label.visible = false
	if _feedback_overlay_label != null:
		_feedback_overlay_label.visible = false
	if _accessibility_banner != null:
		_accessibility_banner.visible = false
	_sync_action_state_label()


func _format_action_state() -> String:
	return str(ACTION_STATE_LABELS.get(action_state, PlayerTheme.humanize_identifier(action_state)))


func _format_combat_mode() -> String:
	return str(COMBAT_MODE_LABELS.get(combat_mode, PlayerTheme.humanize_identifier(combat_mode)))


func _sync_action_state_label() -> void:
	if _action_state_label != null:
		_action_state_label.text = "%s  %s" % [_format_action_state(), _format_combat_mode()]


func _humanize_list(items: Array) -> PackedStringArray:
	var out := PackedStringArray()
	for item: Variant in items:
		out.append(PlayerTheme.humanize_identifier(str(item)))
	return out


## Read-only vessel thermal / fill cue helper reusing FreeportPlayerTheme.HUMAN_LABELS.
func present_vessel_thermal_state(signal_payload: Dictionary) -> Dictionary:
	_ensure_vessel_thermal_chip()
	var cue: Dictionary = PlayerTheme.resolve_vessel_thermal_cue(signal_payload)
	_vessel_thermal_state = cue.duplicate(true)
	_sync_vessel_thermal_chip()
	return get_vessel_thermal_cue_state()


func _sync_vessel_thermal_chip() -> void:
	var is_active: bool = bool(_vessel_thermal_state.get("active", false))
	var has_pill: bool = _vessel_thermal_pill != null and is_instance_valid(_vessel_thermal_pill)
	var has_lbl: bool = _vessel_thermal_label != null and is_instance_valid(_vessel_thermal_label)
	if has_pill:
		_vessel_thermal_pill.visible = is_active
		if is_active:
			var accent: Color = _vessel_thermal_state.get("accent", PlayerTheme.VERDIGRIS) as Color
			PlayerTheme.style_status_pill(
				_vessel_thermal_pill,
				_vessel_thermal_label if has_lbl else null,
				str(_vessel_thermal_state.get("label", "")),
				accent,
				true
			)
			_apply_accessibility_to_vessel_label()
		elif has_lbl:
			_vessel_thermal_label.text = ""


func clear_vessel_thermal_state() -> void:
	_vessel_thermal_state.clear()
	if _vessel_thermal_pill != null and is_instance_valid(_vessel_thermal_pill):
		_vessel_thermal_pill.visible = false
	if _vessel_thermal_label != null and is_instance_valid(_vessel_thermal_label):
		_vessel_thermal_label.text = ""


func get_vessel_thermal_cue_state() -> Dictionary:
	var pill_vis: bool = (
		_vessel_thermal_pill != null
		and is_instance_valid(_vessel_thermal_pill)
		and _vessel_thermal_pill.is_visible_in_tree()
	)
	return {
		"active": bool(_vessel_thermal_state.get("active", false)),
		"visible": pill_vis,
		"cue_key": str(_vessel_thermal_state.get("cue_key", "")),
		"label": str(_vessel_thermal_state.get("label", "")),
		"vfx_kind": str(_vessel_thermal_state.get("vfx_kind", "none")),
		"matter_temp_c": float(_vessel_thermal_state.get("matter_temp_c", 20.0)),
		"fill_ratio": float(_vessel_thermal_state.get("fill_ratio", 0.0)),
	}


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
		var hp_str: String = "生命 %d / %d" % [int(round(hp)), int(round(max_hp))]
		_hp_label.text = ("%s  护盾 %d" % [hp_str, int(round(shield))]) if shield > 0.5 else hp_str
	if _hp_bar != null:
		_hp_bar.max_value = max_hp
		_hp_bar.value = clampf(hp, 0.0, max_hp)
	if _shield_bar != null:
		_shield_bar.max_value = max_shield
		_shield_bar.value = clampf(shield, 0.0, max_shield)
		_shield_bar.visible = shield > 0.5
	if _poise_bar != null:
		_poise_bar.max_value = max_poise
		_poise_bar.value = clampf(poise, 0.0, max_poise)
	if _ap_label != null:
		var ap_str: String = "行动点 %d / %d" % [ap, max_ap]
		_ap_label.text = ("%s  已用 %d" % [ap_str, real_spent_ap]) if real_spent_ap > 0 else ap_str
	if _resource_label != null:
		_resource_label.text = "精力 %d  魔力 %d" % [stamina, mana]
	if _status_chips_label != null:
		_status_chips_label.visible = not statuses.is_empty()
		_status_chips_label.text = "" if statuses.is_empty() else "  ".join(_humanize_list(statuses))
	var vt_raw: Variant = encounter_view.get("vessel_thermal", player.get("vessel_thermal", null))
	if vt_raw is Dictionary:
		present_vessel_thermal_state(vt_raw as Dictionary)
	else:
		clear_vessel_thermal_state()
	if _part_break_label != null:
		_part_break_label.visible = not broken_parts.is_empty()
		_part_break_label.text = "" if broken_parts.is_empty() else "受损  " + "、".join(_humanize_list(broken_parts))

	# Turn order (always visible when non-empty; crisp human labels in UI, raw IDs in snapshot)
	var turn_order: Array = encounter_view.get("turn_order", [])
	var turn_order_names: PackedStringArray = _to_string_array(turn_order)
	var display_order: PackedStringArray = _humanize_list(turn_order)
	if _turn_order_label != null:
		_turn_order_label.text = "回合排序  " + ("待命" if display_order.is_empty() else " → ".join(display_order))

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
		if chosen_target.is_empty():
			_target_name_label.text = "未选目标"
		else:
			var raw_tname: String = str(chosen_target.get("name", sel_target_id))
			_target_name_label.text = PlayerTheme.humanize_identifier(raw_tname)
	if _target_hp_bar != null and not chosen_target.is_empty():
		_target_hp_bar.max_value = maxf(1.0, float(chosen_target.get("max_hp", 100.0)))
		_target_hp_bar.value = clampf(float(chosen_target.get("hp", 0.0)), 0.0, _target_hp_bar.max_value)
	if _target_shield_bar != null and not chosen_target.is_empty():
		var t_shield: float = float(chosen_target.get("shield", 0.0))
		_target_shield_bar.max_value = maxf(1.0, float(chosen_target.get("max_shield", 100.0)))
		_target_shield_bar.value = clampf(t_shield, 0.0, _target_shield_bar.max_value)
		_target_shield_bar.visible = t_shield > 0.5
	if _target_poise_bar != null and not chosen_target.is_empty():
		_target_poise_bar.max_value = maxf(1.0, float(chosen_target.get("max_poise", 100.0)))
		_target_poise_bar.value = clampf(float(chosen_target.get("poise", 0.0)), 0.0, _target_poise_bar.max_value)
	if _target_parts_label != null:
		var t_parts: Array = chosen_target.get("broken_parts", []) if not chosen_target.is_empty() else []
		_target_parts_label.visible = not t_parts.is_empty()
		_target_parts_label.text = "" if t_parts.is_empty() else "部位破损  " + "、".join(_humanize_list(t_parts))

	# Deterministic read-only hit prediction (ZERO RNG)
	var hit_prediction: Dictionary = _compute_hit_prediction_readonly(player, chosen_target, sel_skill_id, cooldowns)
	var hit_valid: bool = bool(hit_prediction.get("valid", false))
	if _hit_pred_label != null:
		if hit_valid:
			_hit_pred_label.text = "命中 %d%%  伤害 %d  %s" % [
				int(hit_prediction.get("hit_chance_pct", 0)),
				int(hit_prediction.get("expected_damage", 0)),
				"射程内" if bool(hit_prediction.get("in_range", false)) else "超距",
			]
			_hit_pred_label.visible = true
		else:
			_hit_pred_label.text = ""
			_hit_pred_label.visible = false

	# Cast bar & danger zones (disclose on demand — zero idle clutter)
	var cast_bar: Dictionary = encounter_view.get("cast_bar", {})
	var cast_active: bool = bool(cast_bar.get("active", false))
	var cast_skill: String = PlayerTheme.humanize_identifier(str(cast_bar.get("skill_name", "")))
	var cast_prog: float = clampf(float(cast_bar.get("progress01", 0.0)), 0.0, 1.0)
	if _cast_label != null:
		_cast_label.visible = cast_active
		_cast_label.text = ("%s  %d%%" % [cast_skill, int(round(cast_prog * 100.0))]) if cast_active else ""
	if _cast_bar != null:
		_cast_bar.visible = cast_active
		_cast_bar.max_value = 100.0
		_cast_bar.value = cast_prog * 100.0 if cast_active else 0.0

	var danger_zones: Array = encounter_view.get("danger_zones", [])
	if _hazard_label != null:
		_hazard_label.visible = not danger_zones.is_empty()
		_hazard_label.text = "" if danger_zones.is_empty() else ("危险区警报  %d 处" % danger_zones.size())
	if _cast_hazard_panel != null:
		_cast_hazard_panel.visible = cast_active or (not danger_zones.is_empty()) or hit_valid

	# Party commands
	var party_commands: Array = encounter_view.get("party_commands", [])
	if _party_cmd_label != null:
		_party_cmd_label.text = "队友  " + ("自由协同" if party_commands.is_empty() else "、".join(_humanize_list(party_commands)))
	if _squad_summary_label != null:
		_squad_summary_label.visible = not party_commands.is_empty()
		_squad_summary_label.text = "" if party_commands.is_empty() else ("已下达 %d 项指令" % party_commands.size())

	# Accessibility text cue (visible banner only when an actionable warning is active)
	var cues: PackedStringArray = PackedStringArray()
	if not danger_zones.is_empty():
		cues.append("前方存在危险区")
	if cast_active and bool(cast_bar.get("interruptible", false)):
		cues.append("敌方施法可打断")
	if not broken_parts.is_empty():
		cues.append("自身部位受损")
	if not last_failure_reason.is_empty():
		cues.append("操作未生效  " + PlayerTheme.humanize_identifier(last_failure_reason))
	var accessibility_cue: String = "无障碍提示: " + ("就绪" if cues.is_empty() else "  ".join(cues))
	if _accessibility_cue_label != null:
		_accessibility_cue_label.text = "  ".join(cues) if not cues.is_empty() else ""
	if _accessibility_banner != null:
		_accessibility_banner.visible = not cues.is_empty()

	_sync_action_state_label()
	if _feedback_overlay_label != null and combat_feedback != null:
		_feedback_overlay_label.text = "%d ms" % combat_feedback.last_input_to_feedback_ms
		_feedback_overlay_label.visible = false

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
		"vessel_thermal": get_vessel_thermal_cue_state(),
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
	_sync_action_state_label()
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
	_sync_action_state_label()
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
	_sync_action_state_label()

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

	_sync_action_state_label()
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
	_sync_action_state_label()
	return {"ok": true, "state": action_state, "reason": reason}


## Switches combat mode while preserving selected target, selected skill, and real spent costs.
func switch_combat_mode(new_mode: String) -> Dictionary:
	if new_mode != "realtime" and new_mode != "turn_based":
		return {"ok": false, "reason": "InvalidCombatMode", "mode": combat_mode}
	combat_mode = new_mode
	_sync_action_state_label()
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
	var fg_color: Color = Color.WHITE if high_contrast_enabled else PlayerTheme.SALT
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
		_vessel_thermal_label,
	]:
		if lbl != null and is_instance_valid(lbl):
			lbl.add_theme_font_size_override(&"font_size", scaled_size)
			lbl.add_theme_color_override(&"font_color", fg_color)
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
