class_name SeedEncounterPanels
extends CanvasLayer

## Presents the dialogue director and station economy payloads. World commands
## are routed by SeedWorldMain via SeedHud.
signal dialogue_choice_selected(choice_id: String, npc_context: Dictionary)
signal craft_recipe_requested(recipe_id: String)
signal close_requested()

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const SundownTheme = preload("res://themes/freeport_sundown_theme.gd")
const Icons = preload("res://scripts/atlas_icon_helper.gd")
const COPPER: Color = Color("#b88b57")
const QUIET_COPPER: Color = Color("#ad875855")
const PLATE: Color = Color("#0b1c23f2")
const STATION_ICONS: Dictionary = {
	"cooking_hearth": "furn_cooking_iron_hearth",
	"alchemy_bench": "alch_swan_neck_alembic_retort",
	"forge_anvil": "furn_blacksmith_iron_anvil",
}
const ITEM_ICONS: Dictionary = {
	"flour": "ing_flour_linen_sack",
	"timber": "mat_white_ash_ship_timber_log",
	"herbs": "ing_moonpetal_healing_herb",
	"iron_ore": "ore_hematite_iron",
	"copper_ore": "ore_cuprite_copper",
	"hearth_bread": "food_artisan_crusty_bread_loaf",
	"healing_draught": "alch_styptic_healing_draught",
	"frost_resist_elixir": "alch_frostward_warming_decoction",
	"quenched_steel_edge": "blank_fine_steel_sword",
}

enum Mode { CLOSED, DIALOGUE, STATION }

# An inset copper rule and clipped corner fittings share the panel's size.
class CopperFrame extends PanelContainer:
	func _draw() -> void:
		if size.x < 32.0 or size.y < 32.0:
			return
		draw_rect(Rect2(Vector2(5, 5), size - Vector2(10, 10)), QUIET_COPPER, false)
		for corner: Vector2 in [Vector2.ZERO, Vector2(size.x, 0), Vector2(0, size.y), size]:
			var sx: float = 1.0 if is_zero_approx(corner.x) else -1.0
			var sy: float = 1.0 if is_zero_approx(corner.y) else -1.0
			var points := PackedVector2Array([
				corner + Vector2(sx * 23, sy * 2),
				corner + Vector2(sx * 10, sy * 2),
				corner + Vector2(sx * 2, sy * 10),
				corner + Vector2(sx * 2, sy * 23),
			])
			draw_polyline(points, COPPER, 1.0, true)


var _mode: Mode = Mode.CLOSED
var _focus_before_open: WeakRef = null
var _root: Control
var _scrim: TextureRect
var _dialogue_close: Button
var _dialogue: PanelContainer
var _speaker: Label
var _speaker_details: Label
var _utterance: Label
var _dialogue_body: ScrollContainer
var _choices: VBoxContainer
var _npc_context: Dictionary = {}
var _choice_data: Array[Dictionary] = []

var _station: Control
var _station_banner: PanelContainer
var _station_icon: TextureRect
var _station_name: Label
var _station_level: Label
var _station_wallet: Label
var _station_close: Button
var _station_sidebar: PanelContainer
var _station_scroll: ScrollContainer
var _recipe_list: VBoxContainer
var _recipe_buttons: Array[Button] = []
var _product_icon: TextureRect
var _product_name: Label
var _product_effect: Label
var _recipe_cost: Label
var _craft_feedback: Label
var _craft_action: Button
var _detail_frame: PanelContainer
var _compact_details: VBoxContainer
var _details: VBoxContainer
var _ingredient_list: HFlowContainer
var _tool_label: Label
var _tool_meter: ProgressBar
var _station_payload: Dictionary = {}
var _recipes: Array[Dictionary] = []
var _selected_recipe_id: String = ""
var _craft_pending: bool = false
var _compact: bool = false


func _ready() -> void:
	layer = 12
	_root = Control.new()
	_root.name = "EncounterRoot"
	_root.mouse_filter = Control.MOUSE_FILTER_STOP
	_root.theme = SundownTheme.get_theme()
	add_child(_root)
	_root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_scrim = TextureRect.new()
	_scrim.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_scrim.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_scrim)
	_scrim.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	_build_dialogue()
	_build_station()
	_root.hide()
	_root.resized.connect(_reflow)
	_reflow()


func is_open() -> bool:
	return _mode != Mode.CLOSED


func is_dialogue_open() -> bool:
	return _mode == Mode.DIALOGUE


func is_station_open() -> bool:
	return _mode == Mode.STATION


func open_dialogue(npc_data: Dictionary) -> void:
	_open(Mode.DIALOGUE)
	_npc_context = npc_data.duplicate(true)
	_speaker.text = str(npc_data.get("name_zh", npc_data.get("label", "")))
	var details := PackedStringArray()
	for key: String in ["faction_zh", "shift_label_zh"]:
		var value: String = str(npc_data.get(key, "")).strip_edges()
		if not value.is_empty():
			details.append(value)
	_speaker_details.text = " / ".join(details)
	_speaker_details.visible = not details.is_empty()
	_utterance.text = str(npc_data.get("dialogue_line", npc_data.get("greeting_zh", "")))
	_utterance.visible = not _utterance.text.is_empty()

	var raw_choices: Variant = npc_data.get("choices", [])
	var provided: Array = raw_choices as Array if raw_choices is Array else []
	if provided.is_empty():
		provided = [{"id": "talk", "label": "继续交谈"}]
		var quest: Dictionary = npc_data.get("quest", {}) as Dictionary
		if not quest.is_empty():
			var quest_label: String = "交付委托" if bool(npc_data.get("quest_completed", false)) else "接取委托"
			provided.append({"id": "quest", "label": quest_label})
		if not (npc_data.get("trade_offers", []) as Array).is_empty():
			provided.append({"id": "trade", "label": "交易补给"})
		if not (npc_data.get("craft_recipes", []) as Array).is_empty():
			provided.append({"id": "craft", "label": "铁砧锻造"})
	_set_dialogue_choices(provided)
	_dialogue_body.scroll_vertical = 0


func update_dialogue_response(response_text: String, next_choices: Array = []) -> void:
	if not is_dialogue_open():
		return
	if not response_text.strip_edges().is_empty():
		_utterance.text = response_text
		_utterance.show()
	if not next_choices.is_empty():
		_set_dialogue_choices(next_choices)
	_dialogue_body.scroll_vertical = 0


func get_dialogue_choice_count() -> int:
	return _choice_data.size() if is_dialogue_open() else 0


func trigger_dialogue_choice_index(index: int) -> bool:
	if not is_dialogue_open() or index < 1 or index > _choice_data.size():
		return false
	var choice: Dictionary = _choice_data[index - 1]
	if bool(choice["disabled"]):
		return false
	dialogue_choice_selected.emit(str(choice["id"]), _npc_context.duplicate(true))
	return true


func open_station(station_data: Dictionary) -> void:
	_open(Mode.STATION)
	_station_payload.clear()
	_selected_recipe_id = ""
	_craft_feedback.hide()
	_station_scroll.scroll_vertical = 0
	update_station(station_data)


func update_station(station_data: Dictionary) -> void:
	if not is_station_open() or (not station_data.is_empty() and station_data == _station_payload):
		return
	var old_focus: Control = _root.get_viewport().gui_get_focus_owner()
	var focus_recipe_id: String = str(old_focus.get_meta("recipe_id", "")) if is_instance_valid(old_focus) else ""
	_station_payload = station_data.duplicate(true)
	var station_type: String = str(station_data.get("station_type", ""))
	_station_name.text = str(station_data.get("name_zh", "工坊"))
	_station_icon.texture = _item_icon(str(STATION_ICONS.get(station_type, "")))
	_station_icon.visible = _station_icon.texture != null
	_station_level.text = "技艺 等级 %d  /  经验 %d" % [
		int(station_data.get("profession_level", 1)), int(station_data.get("profession_xp", 0)),
	]
	_station_wallet.text = "%d 铜币" % int(station_data.get("coins", 0))

	_recipes.clear()
	for raw: Variant in (_station_payload.get("recipes", []) as Array):
		if raw is Dictionary and not str((raw as Dictionary).get("recipe_id", "")).is_empty():
			_recipes.append(raw as Dictionary)
	if _selected_recipe().is_empty():
		_selected_recipe_id = str(_recipes[0]["recipe_id"]) if not _recipes.is_empty() else ""
		for recipe: Dictionary in _recipes:
			if bool(recipe.get("can_craft", false)):
				_selected_recipe_id = str(recipe["recipe_id"])
				break
	_rebuild_recipes()
	_render_recipe()
	if not focus_recipe_id.is_empty():
		for button: Button in _recipe_buttons:
			if str(button.get_meta("recipe_id")) == focus_recipe_id:
				button.grab_focus()
				return
	if old_focus == _craft_action and not _craft_action.disabled:
		_craft_action.grab_focus()
	elif old_focus != _station_close:
		_focus_recipe()


func trigger_craft() -> bool:
	if not is_station_open() or _craft_pending or _craft_action.disabled or _selected_recipe_id.is_empty():
		return false
	_craft_pending = true
	craft_recipe_requested.emit(_selected_recipe_id)
	_craft_pending = false
	return true


func show_craft_result(result: Dictionary) -> void:
	if not is_station_open() or result.is_empty():
		return
	var ok: bool = bool(result.get("ok", false))
	if ok:
		var output_name: String = str(result.get("output_item", ""))
		var recipe_id: String = str(result.get("recipe_id", ""))
		for recipe: Dictionary in _recipes:
			if str(recipe["recipe_id"]) == recipe_id:
				output_name = str(recipe.get("name_zh", output_name))
				break
		_craft_feedback.text = "制作完成　%s × %d" % [output_name, int(result.get("output_qty", 0))]
	else:
		_craft_feedback.text = _reason_label(str(result.get("reason", "")))
	_craft_feedback.add_theme_color_override("font_color", Tokens.VERDIGRIS if ok else Tokens.FLAME)
	_craft_feedback.show()


func close() -> void:
	if not is_open():
		return
	var focus_owner: Control = _root.get_viewport().gui_get_focus_owner()
	if is_instance_valid(focus_owner) and _root.is_ancestor_of(focus_owner):
		focus_owner.release_focus()
	_root.hide()
	_mode = Mode.CLOSED
	_npc_context.clear()
	_choice_data.clear()
	_station_payload.clear()
	_recipes.clear()
	_selected_recipe_id = ""
	_craft_feedback.hide()
	if _focus_before_open != null:
		var previous: Control = _focus_before_open.get_ref() as Control
		if is_instance_valid(previous) and previous.is_visible_in_tree():
			previous.grab_focus()
		_focus_before_open = null


func _open(mode: Mode) -> void:
	if not is_open():
		var old_focus: Control = _root.get_viewport().gui_get_focus_owner()
		if is_instance_valid(old_focus):
			_focus_before_open = weakref(old_focus)
	_mode = mode
	_dialogue.visible = is_dialogue_open()
	_station.visible = is_station_open()
	var fade := Gradient.new()
	var texture := GradientTexture2D.new()
	if is_dialogue_open():
		fade.offsets = PackedFloat32Array([0.47, 1.0])
		fade.colors = PackedColorArray([Color.TRANSPARENT, Color("#030e16bb")])
		texture.fill_from = Vector2(0.0, 0.0)
		texture.fill_to = Vector2(0.0, 1.0)
	else:
		fade.colors = PackedColorArray([Color("#080f181f"), Color("#030e16b3")])
		texture.fill_from = Vector2(0.0, 0.0)
		texture.fill_to = Vector2(1.0, 0.0)
	texture.gradient = fade
	_scrim.texture = texture
	_root.show()
	_reflow()


func _build_dialogue() -> void:
	_dialogue = _frame(_root, "Conversation")
	var body: VBoxContainer = _column(_dialogue, 7)
	var header: HBoxContainer = _row(body, 12)
	var speaker_block: VBoxContainer = _column(header, 3)
	speaker_block.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_speaker = _label(speaker_block, "", 23, Tokens.OCHRE, false, true)
	_speaker.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_speaker_details = _label(speaker_block, "", 12, Tokens.MIST)
	_speaker_details.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_dialogue_close = _close_button(header)
	_add_rule(body)
	_dialogue_body = _scroll(body)
	var content: VBoxContainer = _column(_dialogue_body, 9)
	_utterance = _label(content, "", 17, Tokens.SALT, true)
	_utterance.add_theme_constant_override("line_spacing", 4)
	_choices = _column(content, 4)


func _set_dialogue_choices(provided: Array) -> void:
	_clear_children(_choices)
	_choice_data.clear()
	var focus_ring: Array[Button] = [_dialogue_close]
	for raw: Variant in provided:
		if not (raw is Dictionary):
			continue
		var choice: Dictionary = raw as Dictionary
		var option_id: String = str(choice.get("option_id", choice.get("id", "")))
		if option_id.is_empty():
			continue
		var caption: String = str(choice.get("label_zh", choice.get("label", option_id)))
		var disabled: bool = bool(choice.get("disabled", false)) or not bool(choice.get("enabled", true))
		_choice_data.append({"id": option_id, "disabled": disabled})
		var one_based: int = _choice_data.size()
		var hotkey: String = str(one_based) if one_based <= 4 else ""
		var button: Button = _selectable(_choices, caption, "", hotkey, null, 37)
		button.name = "Choice%d" % one_based
		button.disabled = disabled
		button.pressed.connect(trigger_dialogue_choice_index.bind(one_based))
		if not disabled:
			focus_ring.append(button)
	_link_focus(focus_ring)
	var first: Button = focus_ring[1] if focus_ring.size() > 1 else _dialogue_close
	first.grab_focus()


func _build_station() -> void:
	_station = Control.new()
	_station.name = "StationWorkshop"
	_station.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_root.add_child(_station)
	_station.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)

	_station_banner = _frame(_station, "StationBanner")
	var banner: HBoxContainer = _row(_station_banner, 12)
	_station_icon = _texture(banner, null, 44)
	var names: VBoxContainer = _column(banner, 3)
	names.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_station_name = _label(names, "", 23, Tokens.OCHRE, false, true)
	_station_name.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_station_level = _label(names, "", 12, Tokens.MIST)
	_station_level.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	_station_wallet = _label(banner, "", 14, Tokens.OCHRE)
	_station_wallet.custom_minimum_size.x = 90.0
	_station_wallet.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT
	_station_close = _close_button(banner)

	_station_sidebar = _frame(_station, "RecipeLedger")
	var ledger: VBoxContainer = _column(_station_sidebar, 8)
	_label(ledger, "配方", 21, Tokens.OCHRE, false, true)
	_add_rule(ledger)
	_station_scroll = _scroll(ledger)
	var scrolling: VBoxContainer = _column(_station_scroll, 10)
	_recipe_list = _column(scrolling, 5)
	_add_rule(scrolling)
	var product: HBoxContainer = _row(scrolling, 10)
	_product_icon = _texture(product, null, 62)
	var product_text: VBoxContainer = _column(product, 4)
	product_text.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_label(product_text, "成品", 13, Tokens.OCHRE, false, true)
	_product_name = _label(product_text, "", 18, Tokens.SALT, true)
	_product_effect = _label(product_text, "", 14, Tokens.VERDIGRIS, true)
	_compact_details = _column(scrolling, 3)
	_recipe_cost = _label(ledger, "", 13, Tokens.MIST, true)
	_craft_feedback = _label(ledger, "", 14, Tokens.VERDIGRIS, true)
	_craft_action = Button.new()
	_craft_action.name = "CraftAction"
	_craft_action.theme_type_variation = &"VermilionActionButton"
	_craft_action.custom_minimum_size.y = 44.0
	_craft_action.pressed.connect(trigger_craft)
	ledger.add_child(_craft_action)

	_detail_frame = _frame(_station, "WorkshopMaterials")
	_details = _column(_detail_frame, 7)
	_label(_details, "所需材料", 18, Tokens.OCHRE, false, true)
	_ingredient_list = HFlowContainer.new()
	_ingredient_list.add_theme_constant_override("h_separation", 7)
	_ingredient_list.add_theme_constant_override("v_separation", 6)
	_details.add_child(_ingredient_list)
	_add_rule(_details)
	_tool_label = _label(_details, "", 13, Tokens.MIST, true)
	_tool_meter = ProgressBar.new()
	_tool_meter.show_percentage = false
	_tool_meter.custom_minimum_size.y = 6.0
	_tool_meter.add_theme_stylebox_override("background", _plate(Tokens.TRACK_BG, QUIET_COPPER))
	_tool_meter.add_theme_stylebox_override("fill", _plate(COPPER, Color.TRANSPARENT))
	_tool_meter.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_details.add_child(_tool_meter)


func _rebuild_recipes() -> void:
	_clear_children(_recipe_list)
	_recipe_buttons.clear()
	for recipe: Dictionary in _recipes:
		var recipe_id: String = str(recipe["recipe_id"])
		var ready: bool = bool(recipe.get("can_craft", false))
		var subtitle: String = "可制作" if ready else _reason_label(str(recipe.get("blocked_reason", "")))
		var icon: Texture2D = _item_icon(str(recipe.get("output_item", "")))
		var button: Button = _selectable(_recipe_list, str(recipe.get("name_zh", recipe_id)), subtitle, "", icon, 54)
		button.set_meta("recipe_id", recipe_id)
		button.pressed.connect(_select_recipe.bind(recipe_id))
		_recipe_buttons.append(button)
	if _recipes.is_empty():
		_label(_recipe_list, "此工位当前没有配方。", 15, Tokens.MIST, true)


func _select_recipe(recipe_id: String) -> void:
	if not is_station_open() or _selected_recipe_id == recipe_id:
		return
	_selected_recipe_id = recipe_id
	_craft_feedback.hide()
	_render_recipe()


func _selected_recipe() -> Dictionary:
	for recipe: Dictionary in _recipes:
		if str(recipe["recipe_id"]) == _selected_recipe_id:
			return recipe
	return {}


func _render_recipe() -> void:
	var recipe: Dictionary = _selected_recipe()
	var has_recipe: bool = not recipe.is_empty()
	var ready: bool = bool(recipe.get("can_craft", false))
	var focus_ring: Array[Button] = [_station_close]
	for button: Button in _recipe_buttons:
		var selected: bool = str(button.get_meta("recipe_id")) == _selected_recipe_id
		_style_choice(button, selected)
		focus_ring.append(button)
	_craft_action.disabled = not ready
	if ready:
		focus_ring.append(_craft_action)
	_link_focus(focus_ring)

	var station_type: String = str(_station_payload.get("station_type", ""))
	match station_type:
		"cooking_hearth":
			_craft_action.text = "烹煮并享用"
		"alchemy_bench":
			_craft_action.text = "调配药剂"
		"forge_anvil":
			_craft_action.text = "开始锻造"
		_:
			_craft_action.text = "制作"
	_craft_action.visible = has_recipe
	_product_icon.texture = _item_icon(str(recipe.get("output_item", "")))
	_product_icon.visible = _product_icon.texture != null
	_product_name.text = "%s × %d" % [str(recipe.get("name_zh", "")), int(recipe.get("output_qty", 0))] if has_recipe else "—"
	var food_buff: Dictionary = recipe.get("food_buff", {}) as Dictionary
	var effect: Dictionary = recipe.get("effect", {}) as Dictionary
	_product_effect.text = str(food_buff.get("label_zh", ""))
	if effect.has("weapon_bonus_pct"):
		_product_effect.text = "武器加成 +%d%%" % int(effect["weapon_bonus_pct"])
	_product_effect.visible = not _product_effect.text.is_empty()
	var fee: int = int(recipe.get("coin_fee", 0))
	_recipe_cost.visible = has_recipe
	_recipe_cost.text = "费用 %d 铜币" % fee
	if has_recipe and not ready:
		_recipe_cost.text += "  /  " + _reason_label(str(recipe.get("blocked_reason", "")))

	_clear_children(_ingredient_list)
	for raw: Variant in (recipe.get("ingredients", []) as Array):
		if raw is Dictionary:
			_add_ingredient(raw as Dictionary)
	var tool: Dictionary = _station_payload.get("tool_state", {}) as Dictionary
	var durability: int = int(tool.get("durability", 0))
	var maximum: int = int(tool.get("max_durability", 0))
	_tool_label.text = "器具耐久 %d / %d　每次消耗 %d" % [durability, maximum, int(recipe.get("tool_wear", 0))]
	_tool_meter.max_value = maxf(1.0, float(maximum))
	_tool_meter.value = float(durability)
	_tool_meter.visible = maximum > 0
	_tool_label.visible = maximum > 0 and has_recipe


func _add_ingredient(ingredient: Dictionary) -> void:
	var card := PanelContainer.new()
	var style: StyleBoxFlat = _plate(Tokens.NIGHT, QUIET_COPPER)
	style.content_margin_left = 7.0
	style.content_margin_right = 9.0
	style.content_margin_top = 5.0
	style.content_margin_bottom = 5.0
	card.add_theme_stylebox_override("panel", style)
	_ingredient_list.add_child(card)
	var row: HBoxContainer = _row(card, 5)
	var icon: Texture2D = _item_icon(str(ingredient.get("item_id", "")))
	if icon != null:
		_texture(row, icon, 32)
	var text: VBoxContainer = _column(row, 1)
	_label(text, str(ingredient.get("name_zh", "")), 13, Tokens.SALT)
	var have: int = int(ingredient.get("in_inventory", 0))
	var need: int = int(ingredient.get("required", 0))
	_label(text, "%d / %d" % [have, need], 13, Tokens.VERDIGRIS if have >= need else Tokens.FLAME)


func _focus_recipe() -> void:
	for button: Button in _recipe_buttons:
		if str(button.get_meta("recipe_id")) == _selected_recipe_id:
			button.grab_focus()
			return
	_station_close.grab_focus()


func _reflow() -> void:
	var viewport_size: Vector2 = _root.size
	if viewport_size.x <= 0.0 or viewport_size.y <= 0.0:
		return
	var inset: float = clampf(viewport_size.x * 0.022, 10.0, 28.0)
	var dialogue_width: float = minf(viewport_size.x - 2.0 * inset, clampf(viewport_size.x * 0.72, 600.0, 950.0))
	var dialogue_height: float = minf(350.0, viewport_size.y * 0.48)
	_dialogue.position = Vector2((viewport_size.x - dialogue_width) * 0.5, viewport_size.y - dialogue_height - inset)
	_dialogue.size = Vector2(dialogue_width, dialogue_height)

	_station_banner.position = Vector2(inset, inset)
	_station_banner.size = Vector2(viewport_size.x - 2.0 * inset, 68.0)
	var sidebar_top: float = inset + _station_banner.size.y + 10.0
	var compact: bool = viewport_size.x < 900.0 or viewport_size.y < 540.0
	if compact != _compact:
		_compact = compact
		_details.reparent(_compact_details if compact else _detail_frame, false)
	_detail_frame.visible = not compact
	_compact_details.visible = compact
	var sidebar_width: float = viewport_size.x - 2.0 * inset if compact else clampf(viewport_size.x * 0.32, 365.0, 475.0)
	_station_sidebar.position = Vector2(viewport_size.x - sidebar_width - inset, sidebar_top)
	_station_sidebar.size = Vector2(sidebar_width, maxf(0.0, viewport_size.y - sidebar_top - inset))
	var detail_width: float = minf(620.0, viewport_size.x - sidebar_width - 3.0 * inset)
	var detail_height: float = maxf(152.0, _detail_frame.get_combined_minimum_size().y)
	_detail_frame.position = Vector2(inset, viewport_size.y - detail_height - inset)
	_detail_frame.size = Vector2(detail_width, detail_height)


func _frame(parent: Control, frame_name: String) -> PanelContainer:
	var frame := CopperFrame.new()
	frame.name = frame_name
	parent.add_child(frame)
	var style: StyleBoxFlat = _plate(PLATE, COPPER)
	style.content_margin_left = 16.0
	style.content_margin_top = 12.0
	style.content_margin_right = 16.0
	style.content_margin_bottom = 12.0
	style.shadow_color = Color("#02090b77")
	style.shadow_size = 6
	style.shadow_offset = Vector2(0.0, 4.0)
	frame.add_theme_stylebox_override("panel", style)
	return frame


func _selectable(parent: VBoxContainer, title: String, subtitle: String, hotkey: String, icon: Texture2D, min_height: int) -> Button:
	var wrapper := PanelContainer.new()
	wrapper.add_theme_stylebox_override("panel", StyleBoxEmpty.new())
	parent.add_child(wrapper)
	var button := Button.new()
	button.custom_minimum_size.y = float(min_height)
	button.tooltip_text = title
	button.accessibility_name = title
	wrapper.add_child(button)
	_style_choice(button, false)

	var margin := MarginContainer.new()
	margin.mouse_filter = Control.MOUSE_FILTER_IGNORE
	margin.add_theme_constant_override("margin_left", 9)
	margin.add_theme_constant_override("margin_right", 9)
	margin.add_theme_constant_override("margin_top", 5)
	margin.add_theme_constant_override("margin_bottom", 5)
	wrapper.add_child(margin)
	var row: HBoxContainer = _row(margin, 9)
	if not hotkey.is_empty():
		var key_label: Label = _label(row, hotkey, 15, Tokens.OCHRE, false, true)
		key_label.custom_minimum_size.x = 24.0
		key_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	if icon != null:
		_texture(row, icon, 42)
	var captions: VBoxContainer = _column(row, 2)
	captions.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	captions.alignment = BoxContainer.ALIGNMENT_CENTER
	_label(captions, title, 16, Tokens.SALT, true)
	if not subtitle.is_empty():
		_label(captions, subtitle, 12, Tokens.MIST, true)
	return button


func _style_choice(button: Button, selected: bool) -> void:
	button.add_theme_stylebox_override("normal", _plate(Tokens.SHOAL if selected else Tokens.NIGHT, COPPER if selected else QUIET_COPPER))
	button.add_theme_stylebox_override("hover", _plate(Tokens.SEA, Tokens.OCHRE))
	button.add_theme_stylebox_override("pressed", _plate(Tokens.RUST, Tokens.FLAME))
	button.add_theme_stylebox_override("disabled", _plate(Tokens.TRACK_BG, QUIET_COPPER))
	var focus: StyleBoxFlat = _plate(Color.TRANSPARENT, Tokens.OCHRE)
	focus.draw_center = false
	focus.set_border_width_all(2)
	button.add_theme_stylebox_override("focus", focus)


func _plate(fill: Color, edge: Color) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = fill
	style.border_color = edge
	style.set_border_width_all(1)
	style.set_corner_radius_all(3)
	return style


func _close_button(parent: Container) -> Button:
	var button := Button.new()
	button.name = "CloseEncounter"
	button.text = "×"
	button.tooltip_text = "关闭"
	button.theme_type_variation = &"CloseMedallionButton"
	button.custom_minimum_size = Vector2(40.0, 40.0)
	button.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	button.pressed.connect(func() -> void: close_requested.emit())
	parent.add_child(button)
	return button


func _row(parent: Control, separation: int) -> HBoxContainer:
	var row := HBoxContainer.new()
	row.add_theme_constant_override("separation", separation)
	row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(row)
	return row


func _column(parent: Control, separation: int) -> VBoxContainer:
	var column := VBoxContainer.new()
	column.add_theme_constant_override("separation", separation)
	column.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	column.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(column)
	return column


func _scroll(parent: Control) -> ScrollContainer:
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.follow_focus = true
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	parent.add_child(scroll)
	return scroll


func _label(parent: Control, caption: String, font_size: int, color: Color, wrap: bool = false, heading: bool = false) -> Label:
	var label := Label.new()
	label.text = caption
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	label.add_theme_font_override("font", Tokens.get_display_font() if heading else Tokens.get_copy_font())
	label.add_theme_font_size_override("font_size", font_size)
	label.add_theme_color_override("font_color", color)
	if wrap:
		label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	parent.add_child(label)
	return label


func _texture(parent: Control, icon: Texture2D, side: int) -> TextureRect:
	var image := TextureRect.new()
	image.texture = icon
	image.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	image.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	image.texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	image.mouse_filter = Control.MOUSE_FILTER_IGNORE
	image.custom_minimum_size = Vector2(side, side)
	image.size_flags_vertical = Control.SIZE_SHRINK_CENTER
	parent.add_child(image)
	return image


func _item_icon(item_id: String) -> Texture2D:
	var atlas_id: String = str(ITEM_ICONS.get(item_id, item_id))
	if atlas_id.is_empty() or not Icons.has_item_icon(atlas_id):
		return null
	return Icons.get_item_icon(atlas_id)


func _add_rule(parent: Control) -> void:
	var rule := HSeparator.new()
	var style := StyleBoxLine.new()
	style.color = QUIET_COPPER
	rule.add_theme_stylebox_override("separator", style)
	parent.add_child(rule)


func _link_focus(ring: Array[Button]) -> void:
	for i: int in range(ring.size()):
		var button: Button = ring[i]
		var previous: NodePath = button.get_path_to(ring[posmod(i - 1, ring.size())])
		var next: NodePath = button.get_path_to(ring[(i + 1) % ring.size()])
		button.focus_previous = previous
		button.focus_neighbor_top = previous
		button.focus_next = next
		button.focus_neighbor_bottom = next


func _clear_children(container: Container) -> void:
	for child: Node in container.get_children():
		container.remove_child(child)
		child.queue_free()


func _reason_label(reason: String) -> String:
	match reason:
		"insufficient_ingredients":
			return "材料不足"
		"insufficient_funds":
			return "铜币不足"
		"tool_broken":
			return "器具耐久不足"
		_:
			return "当前无法制作"
