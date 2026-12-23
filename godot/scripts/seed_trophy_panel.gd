extends CanvasLayer

const SundownTheme = preload("res://themes/freeport_sundown_theme.gd")
const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const PreviewScript = preload("res://scripts/seed_trophy_preview.gd")
const SECTIONS := ["inventory", "forge", "cooking", "armory"]
const SECTION_NAMES := ["行囊", "锻造", "烹饪", "兵装图鉴"]
const KIND_NAMES := {
	"weapon": "武器", "armor": "护甲", "dish": "餐食", "material": "材料",
	"sword": "剑", "greatsword": "大剑", "dagger": "匕首", "dual_blades": "双刃",
	"axe": "斧", "greataxe": "重斧", "hammer": "锤", "mace": "钉头锤", "club": "棍棒",
	"spear": "长柄兵器", "shield": "盾", "bow": "弓", "crossbow": "弩", "staff": "法杖",
	"wand": "短杖", "whip": "鞭", "instrument": "乐器", "tool": "工具",
}
const SLOT_NAMES := {
	"weapon": "手持", "upper_outfit": "胸甲", "lower_outfit": "腿甲", "headwear_hat": "头部",
	"waist_ornament": "腰部", "cloak_backpiece": "背部", "footwear_shoes": "足部",
}
const TAXONOMY_NAMES := {
	"beast": "野兽", "mammal": "兽类", "reptile": "爬行类", "humanoid": "人形族",
	"avian": "鸟类", "amphibian": "两栖类", "arachnid": "蛛形类", "construct": "构造体",
	"slime": "史莱姆", "elemental": "元素生物", "spirit": "灵体", "drake": "龙族",
	"crustacean": "甲壳类", "fish": "鱼类", "insect": "昆虫", "mollusk": "软体动物",
	"plant": "植物", "shellfish": "贝类",
}

var _workshop: Node
var _tabs: TabBar
var _search: LineEdit
var _kind_filter: OptionButton
var _list: ItemList
var _station_label: Label
var _list_count: Label
var _title: Label
var _subtitle: Label
var _description: Label
var _status: Label
var _hunt_source: OptionButton
var _hunt_source_choices: Dictionary = {}
var _preview_shell: PanelContainer
var _preview: SubViewportContainer
var _preview_note: Label
var _primary: Button
var _secondary: Button
var _shield_action: Button
var _inventory: Dictionary = {}
var _equipment: Dictionary = {}
var _armory: Array[Dictionary] = []
var _rows: Array[Dictionary] = []
var _selection: Dictionary = {}
var _selected: Dictionary = {}
var _primary_action: Callable
var _secondary_action: Callable
var _shield_callback: Callable
var _preview_revision := 0


func bind_workshop(workshop: Node) -> void:
	_workshop = workshop


func _ready() -> void:
	layer = 510
	_build_ui()
	hide()


func open_section(section: String) -> void:
	var tab := SECTIONS.find(section)
	_tabs.current_tab = maxi(tab, 0)
	show()
	refresh()
	_list.grab_focus()


func close() -> void:
	hide()
	_preview_revision += 1
	_preview.call("clear_asset")


func refresh() -> void:
	_inventory = _workshop.call("inventory") as Dictionary
	_equipment = _workshop.call("equipment") as Dictionary
	var station := str(_workshop.call("active_station"))
	_station_label.text = {"forge": "当前工位：锻炉", "cooking": "当前工位：炉灶"}.get(station, "在工位旁可制作")
	_status.text = str(_workshop.call("last_message"))
	_refresh_rows()


func _build_ui() -> void:
	var root := Control.new()
	root.name = "WorkshopOverlay"
	add_child(root)
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	SundownTheme.apply_to_root(root)
	var shade := ColorRect.new()
	shade.color = Tokens.MODAL_SCRIM
	root.add_child(shade)
	shade.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var window := PanelContainer.new()
	window.theme_type_variation = &"ModalShell"
	root.add_child(window)
	window.anchor_left = 0.09
	window.anchor_top = 0.075
	window.anchor_right = 0.91
	window.anchor_bottom = 0.925
	var layout := VBoxContainer.new()
	layout.add_theme_constant_override("separation", 8)
	window.add_child(layout)
	var header := HBoxContainer.new()
	header.add_theme_constant_override("separation", 12)
	layout.add_child(header)
	var heading := _label("战利品与工坊", "DisplayTitle")
	heading.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	header.add_child(heading)
	_station_label = _label("", "VerdigrisAccentLabel")
	header.add_child(_station_label)
	var close_button := Button.new()
	close_button.text = "×"
	close_button.tooltip_text = "关闭"
	close_button.theme_type_variation = &"CloseMedallionButton"
	close_button.pressed.connect(func() -> void: _workshop.call("close_panel"))
	header.add_child(close_button)
	_tabs = TabBar.new()
	_tabs.name = "WorkshopTabs"
	for name_zh: String in SECTION_NAMES:
		_tabs.add_tab(name_zh)
	_tabs.tab_changed.connect(_on_tab_changed)
	layout.add_child(_tabs)
	var body := HBoxContainer.new()
	body.size_flags_vertical = Control.SIZE_EXPAND_FILL
	body.add_theme_constant_override("separation", 10)
	layout.add_child(body)
	_build_list(body)
	_build_details(body)
	_status = _label("", "VerdigrisAccentLabel")
	_status.name = "WorkshopReceipt"
	_status.custom_minimum_size.y = 23.0
	_status.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	layout.add_child(_status)


func _build_list(body: HBoxContainer) -> void:
	var shell := PanelContainer.new()
	shell.theme_type_variation = &"CardSurface"
	shell.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	shell.size_flags_stretch_ratio = 0.86
	body.add_child(shell)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 8)
	shell.add_child(content)
	var filters := HBoxContainer.new()
	filters.add_theme_constant_override("separation", 8)
	content.add_child(filters)
	_search = LineEdit.new()
	_search.name = "WorkshopSearch"
	_search.placeholder_text = "搜索名称或类别"
	_search.clear_button_enabled = true
	_search.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_search.text_changed.connect(func(_text: String) -> void: _refresh_rows())
	filters.add_child(_search)
	_kind_filter = OptionButton.new()
	_kind_filter.name = "ArmoryCategory"
	_kind_filter.add_item("全部类别")
	_kind_filter.set_item_metadata(0, "")
	_kind_filter.item_selected.connect(func(_index: int) -> void: _refresh_rows())
	filters.add_child(_kind_filter)
	_list = ItemList.new()
	_list.name = "WorkshopItems"
	_list.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_list.add_theme_constant_override("v_separation", 8)
	_list.item_selected.connect(_select_row)
	content.add_child(_list)
	_list_count = _label("", "CaptionLabel")
	content.add_child(_list_count)


func _build_details(body: HBoxContainer) -> void:
	var shell := PanelContainer.new()
	shell.theme_type_variation = &"PaperFolio"
	shell.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	body.add_child(shell)
	var content := VBoxContainer.new()
	content.add_theme_constant_override("separation", 7)
	shell.add_child(content)
	_title = _label("", "PaperHeadingLabel")
	_title.name = "WorkshopItemTitle"
	_title.add_theme_font_size_override("font_size", 23)
	_title.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	content.add_child(_title)
	_subtitle = _label("", "PaperRubricLabel")
	_subtitle.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
	content.add_child(_subtitle)
	_preview_shell = PanelContainer.new()
	_preview_shell.theme_type_variation = &"CardSurface"
	_preview_shell.size_flags_vertical = Control.SIZE_EXPAND_FILL
	content.add_child(_preview_shell)
	_preview = PreviewScript.new()
	_preview.name = "ItemPreview"
	_preview_shell.add_child(_preview)
	_preview_note = _label("", "CaptionLabel")
	_preview_note.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_preview_note.vertical_alignment = VERTICAL_ALIGNMENT_BOTTOM
	_preview_note.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_preview_shell.add_child(_preview_note)
	var scroll := ScrollContainer.new()
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.custom_minimum_size.y = 100.0
	content.add_child(scroll)
	_description = _label("", "PaperBodyLabel")
	_description.name = "WorkshopItemDetails"
	_description.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	_description.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	scroll.add_child(_description)
	var actions := HBoxContainer.new()
	actions.alignment = BoxContainer.ALIGNMENT_END
	content.add_child(actions)
	_hunt_source = OptionButton.new()
	_hunt_source.name = "HuntSource"
	_hunt_source.fit_to_longest_item = false
	_hunt_source.tooltip_text = "选择委托目标"
	_hunt_source.custom_minimum_size.x = 120.0
	actions.add_child(_hunt_source)
	_shield_action = Button.new()
	_shield_action.name = "ShieldTrialAction"
	_shield_action.pressed.connect(func() -> void:
		if _shield_callback.is_valid():
			_shield_callback.call()
	)
	actions.add_child(_shield_action)
	_secondary = Button.new()
	_secondary.name = "SecondaryWorkshopAction"
	_secondary.pressed.connect(func() -> void:
		if _secondary_action.is_valid():
			_secondary_action.call()
	)
	actions.add_child(_secondary)
	_primary = Button.new()
	_primary.name = "WorkshopAction"
	_primary.theme_type_variation = &"PrimaryOchreButton"
	_primary.pressed.connect(func() -> void:
		if _primary_action.is_valid():
			_primary_action.call()
	)
	actions.add_child(_primary)


func _label(value: String, variation: String) -> Label:
	var label := Label.new()
	label.text = value
	label.theme_type_variation = StringName(variation)
	return label


func _on_tab_changed(_tab: int) -> void:
	if _list == null:
		return
	_search.clear()
	_refresh_rows()


func _section() -> String:
	return SECTIONS[maxi(_tabs.current_tab, 0)]


func _refresh_rows() -> void:
	var section := _section()
	var query := _search.text.strip_edges().to_lower()
	_kind_filter.visible = section == "armory"
	_rows.clear()
	_list.clear()
	var source: Array[Dictionary] = []
	match section:
		"inventory":
			for id: String in _inventory:
				var row: Dictionary = _workshop.call("item_details", id) as Dictionary
				row["id"] = id
				row["count"] = int(_inventory[id])
				if row["count"] > 0:
					source.append(row)
		"forge", "cooking":
			for recipe: Dictionary in _workshop.call("recipes"):
				if recipe.get("station") == section:
					source.append(recipe)
		"armory":
			_ensure_armory()
			source = _armory
	if section != "armory":
		source.sort_custom(_compare_names)
	var selected_kind := str(_kind_filter.get_selected_metadata()) if section == "armory" else ""
	var selected_index := -1
	var previous_id := str(_selection.get(section, ""))
	for row: Dictionary in source:
		var item_id := str(row.get("id", ""))
		var kind := str(row.get("kind", "material"))
		if not selected_kind.is_empty() and selected_kind != kind:
			continue
		var item_name := _row_name(row)
		var search_text := "%s %s %s %s" % [item_name, item_id, kind, _kind_name(kind)]
		if not query.is_empty() and not search_text.to_lower().contains(query):
			continue
		var equipped := _is_equipped(item_id, str(row.get("slot", ""))) if section == "inventory" else false
		var display := item_name
		if section == "inventory":
			display += "   ×%d%s" % [int(row.get("count", 0)), "  已装备" if equipped else ""]
		elif section in ["forge", "cooking"] and _has_materials(row):
			display += "   材料齐备"
		_list.add_item(display)
		_list.set_item_tooltip(_list.item_count - 1, display)
		if item_id == previous_id:
			selected_index = _rows.size()
		_rows.append(row)
	_list_count.text = "%d / %d 项" % [_rows.size(), source.size()] if _rows.size() != source.size() else "%d 项" % _rows.size()
	if _rows.is_empty():
		_show_empty(section, not query.is_empty())
	else:
		selected_index = maxi(selected_index, 0)
		_list.select(selected_index)
		_list.ensure_current_is_visible()
		_select_row(selected_index)


func _ensure_armory() -> void:
	if not _armory.is_empty():
		return
	var kinds: Dictionary = {}
	for asset_id: String in _workshop.call("armory_ids"):
		var row: Dictionary = _workshop.call("armory_profile", asset_id) as Dictionary
		if row.is_empty():
			continue
		_armory.append(row)
		kinds[str(row.get("kind", "tool"))] = true
	_armory.sort_custom(_compare_names)
	var categories := kinds.keys()
	categories.sort()
	for kind: String in categories:
		_kind_filter.add_item(_kind_name(kind))
		_kind_filter.set_item_metadata(_kind_filter.item_count - 1, kind)


func _compare_names(first: Dictionary, second: Dictionary) -> bool:
	var order := _row_name(first).naturalnocasecmp_to(_row_name(second))
	return order < 0 or (order == 0 and str(first.get("id", "")) < str(second.get("id", "")))


func _row_name(row: Dictionary) -> String:
	return str(row.get("name", row.get("label", row.get("id", ""))))


func _kind_name(kind: String) -> String:
	return str(KIND_NAMES.get(kind, kind))


func _is_equipped(item_id: String, slot: String) -> bool:
	var equipped: Dictionary = _equipment.get(slot, {})
	return str(equipped.get("item_id", "")) == item_id


func _has_materials(recipe: Dictionary) -> bool:
	for input: Dictionary in recipe.get("inputs", []):
		if int(_inventory.get(str(input.get("item_id", "")), 0)) < int(input.get("quantity", 0)):
			return false
	return true


func _select_row(index: int) -> void:
	if index < 0 or index >= _rows.size():
		return
	var section := _section()
	_selected = _rows[index]
	var item_id := str(_selected.get("id", ""))
	_selection[section] = item_id
	_title.text = _row_name(_selected)
	var kind := str(_selected.get("kind", "material"))
	_subtitle.text = _kind_name(kind)
	_set_primary("", Callable())
	_set_secondary("", Callable())
	_set_shield_action("", Callable())
	_hunt_source.hide()
	match section:
		"inventory":
			_present_inventory(item_id, kind)
		"forge", "cooking":
			_present_recipe(item_id, section, kind)
		"armory":
			_present_armory(item_id, kind)
	var asset_id := item_id if section == "armory" else str(_selected.get("asset_id", ""))
	var profile := _selected if section == "armory" else _workshop.call("armory_profile", asset_id) as Dictionary
	_schedule_preview(asset_id, profile, str(_selected.get("status", "")))


func _present_inventory(item_id: String, kind: String) -> void:
	var slot := str(_selected.get("slot", ""))
	if _is_equipped(item_id, slot):
		_subtitle.text += "  /  已装备在%s" % str(SLOT_NAMES.get(slot, slot))
		_set_primary("卸下", _workshop.unequip_slot.bind(slot))
	elif kind in ["weapon", "armor"]:
		_set_primary("装备", _workshop.equip_item.bind(item_id))
	elif kind == "dish":
		_set_primary("食用", _workshop.eat_item.bind(item_id))
	var lines := _effect_lines(kind, _selected)
	var taxonomy := str(_selected.get("taxonomy", ""))
	var tier := int(_selected.get("tier", 0))
	var element := str(_selected.get("element", ""))
	var species_id := str(_selected.get("species_id", ""))
	if not species_id.is_empty():
		lines.append("来源  %s" % str(_workshop.call("species_name", species_id)))
	if not taxonomy.is_empty():
		lines.append("族群  %s" % str(TAXONOMY_NAMES.get(taxonomy, taxonomy)))
	if tier > 0:
		lines.append("等级  %d" % tier)
	if not element.is_empty():
		lines.append("属性  %s" % str(_workshop.call("element_name", element)))
	if lines.is_empty():
		lines.append("可在对应工位用作制作材料。")
	_description.text = "\n".join(lines)


func _present_recipe(recipe_id: String, section: String, kind: String) -> void:
	var lines := _effect_lines(kind, _selected)
	var output: Dictionary = _selected.get("output", {})
	_subtitle.text += "  /  产量 ×%d" % int(output.get("quantity", 1))
	var needs := PackedStringArray()
	for input: Dictionary in _selected.get("inputs", []):
		var item_id := str(input.get("item_id", ""))
		var item: Dictionary = _workshop.call("item_details", item_id) as Dictionary
		needs.append("%s %d/%d" % [str(item.get("name", item_id)), int(_inventory.get(item_id, 0)), int(input.get("quantity", 0))])
	lines.append("材料（持有 / 需要）  %s" % "、".join(needs))
	var sources := PackedStringArray()
	for species_id: String in _selected.get("source_species", []):
		sources.append(str(_workshop.call("species_name", species_id)))
	if not sources.is_empty():
		lines.append("可从这些生物获取材料  %s" % "、".join(sources))
		lines.append("到城外荒野营地可接取狩猎委托。")
		_set_hunt_source(recipe_id, _selected.get("source_species", []), sources)
	var at_station := str(_workshop.call("active_station")) == section
	if not at_station:
		lines.append("到锻炉旁按 B 打开猎获工坊。" if section == "forge" else "到炉灶旁按 B 打开猎获工坊。")
	_description.text = "\n".join(lines)
	_set_primary("锻造" if section == "forge" else "烹饪", _workshop.craft_recipe.bind(recipe_id), not at_station or not _has_materials(_selected))


func _set_hunt_source(recipe_id: String, ids: Array, labels: PackedStringArray) -> void:
	_hunt_source.clear()
	var selected_id := str(_hunt_source_choices.get(recipe_id, ""))
	var selected_index := 0
	for index: int in range(ids.size()):
		var species_id := str(ids[index])
		_hunt_source.add_item(labels[index])
		_hunt_source.set_item_metadata(index, species_id)
		if selected_id == species_id:
			selected_index = index
	_hunt_source.select(selected_index)
	_hunt_source.show()
	_set_secondary("接取狩猎委托", func() -> void:
		var species_id := str(_hunt_source.get_selected_metadata())
		_hunt_source_choices[recipe_id] = species_id
		_workshop.call("request_hunt", species_id)
	)


func _present_armory(asset_id: String, kind: String) -> void:
	var trial := str(_workshop.call("trial_asset"))
	var combat := not str(_selected.get("combat_set", "")).is_empty()
	var hand := str(_selected.get("hand", ""))
	var hand_name: String = {"one": "单手", "two": "双手", "offhand": "副手"}.get(hand, "")
	if not hand_name.is_empty():
		_subtitle.text += "  /  %s" % hand_name
	var lines := PackedStringArray(["临时演武" if combat else "临时试用  /  非战斗器具"])
	if kind in ["bow", "crossbow"]:
		lines.append("在锻造台按 E 制作弓箭和弩矢。弩可按 R 装填。")
	var count := int(_inventory.get(asset_id, 0))
	if count > 0:
		lines.append("行囊持有 ×%d" % count)
	if asset_id == trial:
		lines.append("正在试用此件器具。")
	else:
		_set_primary("试用此件", _workshop.request_trial.bind(asset_id))
	if not trial.is_empty():
		_set_secondary("结束试用", _workshop.request_trial.bind(""))
	var shield_trial := str(_workshop.call("shield_trial_asset"))
	if kind == "shield" and shield_trial != asset_id:
		var can_pair := bool(_workshop.call("can_trial_shield"))
		_set_shield_action("配左手试用", _workshop.request_shield_trial.bind(asset_id), not can_pair)
		if not can_pair:
			lines.append("装备单手武器后可搭配左手盾。")
	elif not shield_trial.is_empty():
		_set_shield_action("归还左手盾", _workshop.request_shield_trial.bind(""))
		if shield_trial == asset_id:
			lines.append("正在左手试用此盾。")
	_description.text = "\n".join(lines)


func _effect_lines(kind: String, row: Dictionary) -> PackedStringArray:
	var effects: Dictionary = row.get("effects", {})
	var effect := int(row.get("effect", 0))
	match kind:
		"dish":
			return PackedStringArray(["食用后恢复 %d 点生命。" % int(effects.get("healing", effect))])
		"armor":
			var lines := PackedStringArray(["防御 +%d" % int(effects.get("defense", effect))])
			var resist := str(effects.get("resist_element", row.get("element", "")))
			if not resist.is_empty() and resist not in ["neutral", "physical"]:
				lines.append("抗性  %s" % str(_workshop.call("element_name", resist)))
			return lines
		"weapon":
			return PackedStringArray(["威力 +%d" % int(effects.get("power", effect))])
	return PackedStringArray()


func _show_empty(section: String, filtered: bool) -> void:
	_selected = {}
	_title.text = "没有符合条件的条目" if filtered else "暂无物品"
	_subtitle.text = ""
	_description.text = "击败野外生物后，到掉落位置按 E 拾取战利品。" if section == "inventory" and not filtered else ""
	_set_primary("", Callable())
	_set_secondary("", Callable())
	_set_shield_action("", Callable())
	_hunt_source.hide()
	_schedule_preview("", {}, "")


func _schedule_preview(asset_id: String, profile: Dictionary, status: String) -> void:
	_preview_revision += 1
	_preview_shell.visible = not asset_id.is_empty()
	if asset_id.is_empty():
		_preview.call("clear_asset")
		return
	_preview_note.text = "加载器具模型…"
	_render_preview.call_deferred(_preview_revision, asset_id, profile, status)


func _render_preview(revision: int, asset_id: String, profile: Dictionary, status: String) -> void:
	if revision != _preview_revision or not visible:
		return
	var rendered := bool(_preview.call("set_asset", asset_id, profile, _workshop.call("preview_hydrator")))
	_preview_note.text = "拖动旋转" if rendered else ("器具模型待入库" if status == "pending" else "器具模型尚未载入")


func _set_primary(label: String, action: Callable, disabled: bool = false) -> void:
	_primary.text = label
	_primary.visible = not label.is_empty()
	_primary.disabled = disabled
	_primary_action = action


func _set_secondary(label: String, action: Callable) -> void:
	_secondary.text = label
	_secondary.visible = not label.is_empty()
	_secondary_action = action


func _set_shield_action(label: String, action: Callable, disabled: bool = false) -> void:
	_shield_action.text = label
	_shield_action.visible = not label.is_empty()
	_shield_action.disabled = disabled
	_shield_callback = action
