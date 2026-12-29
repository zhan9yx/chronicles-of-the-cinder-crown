class_name DialogueView
extends Control

## Dialogue view with 309B local rules-first fallback display (Blueprint §3.4 313B).
##
## Invariants:
## - Always displays the deterministic rule line immediately (rules-first).
## - Optionally integrates with 309B DialogueSettings + DialogueHttp so validated
##   local candidates affect ONLY the next display, and immediately fall back to
##   rules on timeout, stale epoch, revoked consent, actor switch, combat, or room entry.
## - Enforces audience scoping: private intel and hidden relationship metadata
##   never leak into rendered text or outbound allowed_facts.
## - Resolves speaker labels, choice captions, and rule lines via locale keys & glossary.
## - Supports keyboard/mouse and gamepad choice navigation and confirmation.

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")

signal line_presented(speaker_id: String, line_text: String, source: String, fallback_reason: String)
signal choice_selected(choice_id: String, input_mode: String)
signal dialogue_closed(actor_id: String)

var _audience: Dictionary = {}
var _locale: String = "zh-CN"
var _locale_table: Dictionary = {}
var _glossary: Dictionary = {}

var _settings: Node = null
var _dialogue_http: Node = null

var _active_actor_id: String = ""
var _active_epoch: int = 1
var _current_line: String = ""
var _current_source: String = "deterministic"
var _last_fallback_reason: String = ""
var _choices: Array = []
var _selected_choice_index: int = 0
var _is_open: bool = false
var _backdrop_panel: Panel = null


func _ready() -> void:
	_install_defaults()
	_apply_unified_theme()


func _apply_unified_theme() -> void:
	PlayerTheme.apply_to_control(self)
	if _backdrop_panel == null:
		_backdrop_panel = Panel.new()
		_backdrop_panel.name = "DialoguePlateBackdrop"
		_backdrop_panel.set_anchors_preset(Control.PRESET_FULL_RECT)
		_backdrop_panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
		_backdrop_panel.add_theme_stylebox_override(&"panel", PlayerTheme.ots_plate(Vector2(16.0, 12.0)))
		add_child(_backdrop_panel)
		move_child(_backdrop_panel, 0)
	var vbox := get_node_or_null("DialogueVBox") as VBoxContainer
	if vbox != null:
		vbox.offset_left = float(PlayerTheme.SPACE_LG)
		vbox.offset_top = float(PlayerTheme.SPACE_MD)
		vbox.offset_right = -float(PlayerTheme.SPACE_LG)
		vbox.offset_bottom = -float(PlayerTheme.SPACE_MD)
		vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)
	var speaker_node := get_node_or_null("DialogueVBox/SpeakerLabel") as Label
	if speaker_node != null:
		speaker_node.add_theme_font_override(&"font", PlayerTheme.get_display_font())
		speaker_node.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_H3)
		speaker_node.add_theme_color_override(&"font_color", PlayerTheme.OCHRE)
		if speaker_node.text.contains("[规则对白]") or speaker_node.text.contains("[本地润色]"):
			speaker_node.text = "对话"
	var body_node := get_node_or_null("DialogueVBox/LineLabel") as Label
	if body_node != null:
		body_node.add_theme_font_size_override(&"font_size", PlayerTheme.FONT_BODY)
		body_node.add_theme_color_override(&"font_color", PlayerTheme.SALT)
	var choices_row := get_node_or_null("DialogueVBox/ChoicesRow") as HBoxContainer
	if choices_row != null:
		choices_row.add_theme_constant_override(&"separation", PlayerTheme.SPACE_SM)


func _install_defaults() -> void:
	if _locale_table.is_empty():
		_locale_table = {
			"dialogue.fallback.greeting": "集市今日风大，请先看清货单。",
			"dialogue.fallback.rumor": "听说南港栈桥昨夜有船未按时靠岸。",
			"dialogue.choice.accept": "接下这份委托",
			"dialogue.choice.decline": "改日再议",
			"dialogue.choice.leave": "告辞",
			"dialogue.source.deterministic": "规则对白",
			"dialogue.source.local": "本地润色",
		}
	if _glossary.is_empty():
		_glossary = {
			"term.harbor_guild": "港务商会",
		}


func configure_locale(locale_code: String, locale_entries: Dictionary = {}, glossary_entries: Dictionary = {}) -> void:
	_locale = locale_code
	_install_defaults()
	for k in locale_entries.keys():
		_locale_table[str(k)] = str(locale_entries[k])
	for g in glossary_entries.keys():
		_glossary[str(g)] = str(glossary_entries[g])


func resolve_text(locale_key: String, fallback_text: String = "") -> String:
	_install_defaults()
	var text: String = str(_locale_table.get(locale_key, fallback_text))
	if text.is_empty():
		text = locale_key
	for term_key in _glossary.keys():
		var token: String = "{{" + str(term_key) + "}}"
		if text.contains(token):
			text = text.replace(token, str(_glossary[term_key]))
	return PlayerTheme.sanitize_copy(text)


func bind_player(audience: Dictionary) -> Dictionary:
	var player_id: String = str(audience.get("player_id", "")).strip_edges()
	if player_id.is_empty():
		return {"ok": false, "reason": "EmptyAudiencePlayerId"}
	_audience = audience.duplicate(true)
	return {"ok": true, "player_id": player_id}


func bind_local_policy(settings_node: Node, http_node: Node) -> void:
	_settings = settings_node
	_dialogue_http = http_node
	if _dialogue_http != null and _settings != null and _dialogue_http.has_method(&"bind_settings"):
		_dialogue_http.call(&"bind_settings", _settings)


func present_dialogue(
	actor_id: String,
	speaker_name_key: String,
	rule_line_key: String,
	raw_facts: Array,
	choices: Array = [],
	context: Dictionary = {}
) -> Dictionary:
	if _audience.is_empty():
		return {"ok": false, "reason": "AudienceNotBound"}

	var epoch: int = int(context.get("epoch", _active_epoch))
	var style_tag: String = str(context.get("style", "plain"))
	var rule_line: String = resolve_text(rule_line_key, resolve_text("dialogue.fallback.greeting"))

	# Audience-filtered facts: strip private intel and hidden relationship secrets not owned by bound player.
	var safe_facts: Array = _filter_facts_for_audience(raw_facts)

	var immediate_line: String = rule_line
	var source: String = "deterministic"
	var fallback_reason: String = "RulesFirstDefault"
	var next_display_candidate: String = ""
	var background_permitted: bool = false

	if _dialogue_http != null and _dialogue_http.has_method(&"suggest"):
		var res_var: Variant = _dialogue_http.call(
			&"suggest",
			safe_facts,
			style_tag,
			epoch,
			actor_id,
			rule_line,
			context
		)
		if res_var is Dictionary:
			var res: Dictionary = res_var as Dictionary
			# Always honor rules-first immediate line; if a previously validated next_display_candidate
			# exists for this exact epoch & actor (from prior turn), display it and mark source="local".
			next_display_candidate = str(res.get("next_display_candidate", ""))
			background_permitted = bool(res.get("background_permitted", false))
			if not next_display_candidate.is_empty():
				immediate_line = next_display_candidate
				source = "local"
				fallback_reason = ""
			else:
				immediate_line = str(res.get("immediate_line_zh", rule_line))
				source = "deterministic"
				fallback_reason = str(res.get("deny_reason", ""))
				if fallback_reason.is_empty():
					fallback_reason = "RulesFirstImmediate"

	_active_actor_id = actor_id
	_active_epoch = epoch
	_current_line = immediate_line
	_current_source = source
	_last_fallback_reason = fallback_reason
	_choices = _filter_choices_for_audience(choices)
	_selected_choice_index = 0
	_is_open = true

	_refresh_labels(resolve_text(speaker_name_key, actor_id))
	line_presented.emit(actor_id, _current_line, _current_source, _last_fallback_reason)

	return {
		"ok": true,
		"actor_id": actor_id,
		"line_text": _current_line,
		"source": _current_source,
		"fallback_reason": _last_fallback_reason,
		"background_permitted": background_permitted,
		"allowed_facts_count": safe_facts.size(),
		"choices_count": _choices.size(),
	}


func on_actor_switch(new_actor_id: String) -> void:
	if _dialogue_http != null and _dialogue_http.has_method(&"on_actor_switch"):
		_dialogue_http.call(&"on_actor_switch", new_actor_id)
	_active_actor_id = new_actor_id


func on_enter_combat() -> void:
	if _dialogue_http != null and _dialogue_http.has_method(&"on_enter_combat"):
		_dialogue_http.call(&"on_enter_combat")
	_last_fallback_reason = "EnteredCombat"


func on_enter_room() -> void:
	if _dialogue_http != null and _dialogue_http.has_method(&"on_enter_room"):
		_dialogue_http.call(&"on_enter_room")
	_last_fallback_reason = "EnteredRoom"


func handle_input_action(action_name: String, input_mode: String = "keyboard_mouse") -> Dictionary:
	if not _is_open:
		return {"ok": false, "reason": "DialogueClosed"}
	match action_name:
		"ui_down", "joy_dpad_down":
			if not _choices.is_empty():
				_selected_choice_index = (_selected_choice_index + 1) % _choices.size()
			return {"ok": true, "selected_choice_index": _selected_choice_index, "input_mode": input_mode}
		"ui_up", "joy_dpad_up":
			if not _choices.is_empty():
				_selected_choice_index = (_selected_choice_index - 1 + _choices.size()) % _choices.size()
			return {"ok": true, "selected_choice_index": _selected_choice_index, "input_mode": input_mode}
		"ui_accept", "joy_a":
			if _choices.is_empty() or _selected_choice_index < 0 or _selected_choice_index >= _choices.size():
				return {"ok": false, "reason": "NoChoices"}
			var chosen: Dictionary = _choices[_selected_choice_index]
			var cid: String = str(chosen.get("choice_id", ""))
			choice_selected.emit(cid, input_mode)
			return {"ok": true, "choice_id": cid, "input_mode": input_mode}
		"ui_cancel", "joy_b":
			close_dialogue()
			return {"ok": true, "closed": true, "input_mode": input_mode}
		_:
			return {"ok": false, "reason": "UnhandledAction"}


func close_dialogue() -> void:
	var prev_actor: String = _active_actor_id
	_is_open = false
	_choices = []
	_selected_choice_index = 0
	dialogue_closed.emit(prev_actor)


func get_rendered_state() -> Dictionary:
	return {
		"is_open": _is_open,
		"actor_id": _active_actor_id,
		"line_text": _current_line,
		"source": _current_source,
		"fallback_reason": _last_fallback_reason,
		"choices": _choices.duplicate(true),
		"selected_choice_index": _selected_choice_index,
	}


func _filter_facts_for_audience(raw_facts: Array) -> Array:
	var bound_id: String = str(_audience.get("player_id", ""))
	var allowed_scopes: Array = _audience.get("allowed_scopes", ["public", "player:" + bound_id])
	var out: Array = []
	for item in raw_facts:
		if item is String:
			out.append(item)
		elif item is Dictionary:
			var d: Dictionary = item as Dictionary
			# Never include secret relationships or foreign private intel.
			if bool(d.get("is_secret_relationship", false)) or bool(d.get("is_private_intel", false)):
				var owner: String = str(d.get("owner_player_id", ""))
				if owner != bound_id:
					continue
			var scope: String = str(d.get("audience_scope", "public"))
			if not allowed_scopes.has(scope) and scope != "player:" + bound_id:
				continue
			var text_val: String = str(d.get("text", ""))
			if text_val.is_empty() and d.has("text_key"):
				text_val = resolve_text(str(d["text_key"]))
			if not text_val.is_empty():
				out.append(text_val)
	return out


func _filter_choices_for_audience(raw_choices: Array) -> Array:
	var bound_id: String = str(_audience.get("player_id", ""))
	var allowed_scopes: Array = _audience.get("allowed_scopes", ["public", "player:" + bound_id])
	var out: Array = []
	for c in raw_choices:
		if not (c is Dictionary):
			continue
		var d: Dictionary = c as Dictionary
		var scope: String = str(d.get("audience_scope", "public"))
		if not allowed_scopes.has(scope) and scope != "player:" + bound_id:
			continue
		out.append({
			"choice_id": str(d.get("choice_id", "")),
			"label": resolve_text(str(d.get("label_key", d.get("choice_id", "")))),
			"quest_id": str(d.get("quest_id", "")),
		})
	return out


func _refresh_labels(speaker_label: String) -> void:
	var speaker_node: Node = get_node_or_null("DialogueVBox/SpeakerLabel")
	if speaker_node is Label:
		(speaker_node as Label).text = PlayerTheme.humanize_identifier(PlayerTheme.sanitize_copy(speaker_label))
	var body_node: Node = get_node_or_null("DialogueVBox/LineLabel")
	if body_node is Label:
		(body_node as Label).text = PlayerTheme.sanitize_copy(_current_line)
	_rebuild_choice_buttons()


func _rebuild_choice_buttons() -> void:
	var choices_row := get_node_or_null("DialogueVBox/ChoicesRow") as HBoxContainer
	if choices_row == null:
		return
	for child: Node in choices_row.get_children():
		choices_row.remove_child(child)
		child.free()
	for i: int in range(_choices.size()):
		var ch: Dictionary = _choices[i] as Dictionary
		var btn := Button.new()
		btn.name = "ChoiceButton_%d" % i
		btn.text = PlayerTheme.sanitize_copy(str(ch.get("label", "")))
		var variant: StringName = &"primary" if i == _selected_choice_index else &"secondary"
		PlayerTheme.style_button(btn, variant, PlayerTheme.CONTROL_H, PlayerTheme.FONT_UI)
		var cid: String = str(ch.get("choice_id", ""))
		btn.pressed.connect(func() -> void: choice_selected.emit(cid, "keyboard_mouse"))
		choices_row.add_child(btn)
