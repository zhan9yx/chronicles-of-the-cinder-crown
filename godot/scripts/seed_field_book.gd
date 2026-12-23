extends VBoxContainer
## Presentation for the live inventory and loadout. Item actions go back to the
## world; an action never changes the displayed inventory by itself.

signal action_requested(action: Dictionary)

const NIGHT := Color("#091c25")
const SEA := Color("#12303a")
const SHOAL := Color("#21434a")
const OCHRE := Color("#ffcf8c")
const BRONZE := Color("#806948")
const PAPER := Color("#f1e6ca")
const MIST := Color("#b2c9ca")
const RUST := Color("#943826")
const FLAME := Color("#ff855e")

const SLOT_NAMES := {
	"head": "头部", "torso": "上装", "cloak": "披风", "legs": "下装",
	"boots": "足部", "main_hand": "主手", "off_hand": "副手",
}
const CATEGORY_NAMES := {"all": "全部", "gear": "装备", "food": "饮食", "materials": "材料", "other": "杂物"}
const STAT_NAMES := {
	"atk": "攻击", "def": "防御", "mag": "法术", "strength": "力量", "dexterity": "敏捷",
	"constitution": "体质", "intelligence": "智力", "wisdom": "感知", "charisma": "魅力",
	"armor_class": "护甲等级", "max_hp": "生命上限", "max_mana": "法力上限", "max_stamina": "耐力上限",
}
const ITEM_LABELS := {
	"flour_sacks": ["精磨面粉", "materials"], "flour": ["精磨面粉", "materials"],
	"water_vials": ["净水瓶", "food"], "hearth_bread": ["热麦饼", "food"], "venison": ["鹿肉", "food"],
	"iron_ingots": ["铁锭", "materials"], "iron_ore": ["铁矿", "materials"], "copper_ore": ["铜矿", "materials"],
	"timber": ["木材", "materials"], "herbs": ["草药", "materials"],
	"ember_shards": ["余烬结晶", "materials"], "frost_crystals": ["霜晶碎片", "materials"],
}
const INVENTORY_ICONS := {
	"flour_sacks": "ing_flour_linen_sack", "flour": "ing_flour_linen_sack",
	"water_vials": "glass_clear_apothecary_vials", "hearth_bread": "food_artisan_crusty_bread_loaf",
	"iron_ingots": "ingot_cast_pig_iron", "iron_ore": "ore_hematite_iron", "copper_ore": "ore_cuprite_copper",
	"timber": "mat_white_ash_ship_timber_log", "herbs": "florist_lavender_herb_bundle",
	"ember_shards": "drop_warm_fire_flint_core", "frost_crystals": "hud_spell_ice_crystal",
}

var display_font: Font
var copy_font: Font
var _inventory: Dictionary = {}
var _profile: Dictionary = {}
var _vitals: Vector4 = Vector4.ZERO
var _stamina: Vector2 = Vector2.ZERO
var _bonus: int = 0
var _filter: String = "all"
var _selection: String = ""
var _selected_slot: String = ""
var _items: Dictionary = {}
var _equipment: Dictionary = {}
var _item_buttons: Dictionary = {}
var _slot_buttons: Dictionary = {}
var _filters: Dictionary = {}
var _mode: String = "inventory"
var _portrait_key: String = ""
var _preview_source: Node3D

var _title: Label
var _body: BoxContainer
var _bag: PanelContainer
var _grid: GridContainer
var _bag_empty: Label
var _balance: Label
var _slots: GridContainer
var _name_label: Label
var _identity: Label
var _vital_label: Label
var _stat_grid: GridContainer
var _detail_icon: TextureRect
var _detail_title: Label
var _detail_caption: Label
var _detail_description: Label
var _detail_action: Button
var _action_status: Label

var _preview_stage: PanelContainer
var _portrait: TextureRect
var _turn_left: Button
var _turn_right: Button
var _preview_container: SubViewportContainer
var _preview_viewport: SubViewport
var _preview_model: Node3D


func _ready() -> void:
	name = "SeedFieldBook"
	size_flags_horizontal = Control.SIZE_EXPAND_FILL
	add_theme_constant_override("separation", 12)
	_title = _label("行囊装备", 25, OCHRE, true)
	add_child(_title)
	_body = BoxContainer.new()
	_body.add_theme_constant_override("separation", 12)
	add_child(_body)
	_build_equipment()
	_build_bag()
	_build_details()
	resized.connect(_reflow)
	visibility_changed.connect(_on_visibility_changed)
	_refresh_sheet()
	_refresh_items()
	_refresh_slots()
	_reflow()


func open_page(mode: String, avatar: Node3D, portrait_key: String) -> void:
	_mode = mode
	_title.text = "角色档案" if mode == "character" else "行囊装备"
	_bag.visible = mode != "character"
	if mode == "character":
		_selection = ""
	_refresh_selection()
	_avatar_changed(avatar, portrait_key)
	_reflow()


func update_inventory(inv: Dictionary, weapon_bonus_pct: int) -> void:
	if inv == _inventory and weapon_bonus_pct == _bonus:
		return
	_inventory = inv.duplicate(true)
	_bonus = weapon_bonus_pct
	_refresh_items()
	_refresh_sheet()


func update_profile(profile: Dictionary) -> void:
	if profile == _profile:
		return
	var old_equipment: Variant = _profile.get("equipment", {})
	_profile = profile.duplicate(true)
	var raw_equipment: Variant = _profile.get("equipment", {})
	_equipment.clear()
	if raw_equipment is Dictionary:
		for key: Variant in raw_equipment:
			var item: Variant = raw_equipment[key]
			if item is Dictionary and not item.is_empty():
				_equipment[str(key)] = item
			elif item is String and not item.is_empty():
				_equipment[str(key)] = {"id": item, "name": item}
	_refresh_slots()
	_refresh_items()
	_refresh_sheet()
	if old_equipment != raw_equipment and is_visible_in_tree():
		_assemble_preview()


func update_vitals(hp: float, max_hp: float, stamina: float, max_stamina: float, mana: float, max_mana: float) -> void:
	var vitals := Vector4(hp, max_hp, mana, max_mana)
	var endurance := Vector2(stamina, max_stamina)
	if _vitals == vitals and _stamina == endurance:
		return
	_vitals = vitals
	_stamina = endurance
	_update_vital_text()


func get_equipment() -> Dictionary:
	return _equipment.duplicate(true)


func set_action_status(message: String) -> void:
	_action_status.text = message
	_action_status.visible = not message.is_empty()


func _build_equipment() -> void:
	var column: VBoxContainer = _card(_body, "装备", 214.0)
	_preview_stage = PanelContainer.new()
	_preview_stage.custom_minimum_size.y = 222.0
	_preview_stage.add_theme_stylebox_override("panel", _plate(Color("#0c2530"), BRONZE.darkened(0.38), 4.0))
	column.add_child(_preview_stage)
	_portrait = TextureRect.new()
	_portrait.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_portrait.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	_portrait.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_preview_stage.add_child(_portrait)
	var turn_row := HBoxContainer.new()
	turn_row.alignment = BoxContainer.ALIGNMENT_END
	turn_row.size_flags_vertical = Control.SIZE_SHRINK_END
	turn_row.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_preview_stage.add_child(turn_row)
	_turn_left = _button("‹", "向左旋转角色")
	_turn_right = _button("›", "向右旋转角色")
	_turn_left.custom_minimum_size = Vector2(36.0, 32.0)
	_turn_right.custom_minimum_size = Vector2(36.0, 32.0)
	_turn_left.pressed.connect(_rotate_preview.bind(-25.0))
	_turn_right.pressed.connect(_rotate_preview.bind(25.0))
	turn_row.add_child(_turn_left)
	turn_row.add_child(_turn_right)
	_turn_left.hide()
	_turn_right.hide()
	_slots = GridContainer.new()
	_slots.columns = 2
	_slots.add_theme_constant_override("h_separation", 6)
	_slots.add_theme_constant_override("v_separation", 6)
	column.add_child(_slots)


func _build_bag() -> void:
	var column: VBoxContainer = _card(_body, "随身物品", 250.0)
	_bag = column.get_parent() as PanelContainer
	_bag.size_flags_stretch_ratio = 1.65
	var filters := HFlowContainer.new()
	filters.add_theme_constant_override("h_separation", 5)
	filters.add_theme_constant_override("v_separation", 5)
	column.add_child(filters)
	for category: String in CATEGORY_NAMES:
		var button := _button(CATEGORY_NAMES[category])
		button.pressed.connect(_set_filter.bind(category))
		filters.add_child(button)
		_filters[category] = button
	var scroll := ScrollContainer.new()
	scroll.name = "BagScroll"
	scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	scroll.custom_minimum_size.y = 242.0
	scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	scroll.follow_focus = true
	column.add_child(scroll)
	_grid = GridContainer.new()
	_grid.name = "BagGrid"
	_grid.columns = 4
	_grid.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_grid.add_theme_constant_override("h_separation", 6)
	_grid.add_theme_constant_override("v_separation", 6)
	scroll.add_child(_grid)
	_bag_empty = _label("行囊空置", 14, MIST)
	_bag_empty.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	column.add_child(_bag_empty)
	_balance = _label("", 15, OCHRE)
	column.add_child(_balance)


func _build_details() -> void:
	var column: VBoxContainer = _card(_body, "查看", 204.0)
	var inspector := HBoxContainer.new()
	inspector.add_theme_constant_override("separation", 8)
	column.add_child(inspector)
	_detail_icon = TextureRect.new()
	_detail_icon.custom_minimum_size = Vector2(48.0, 48.0)
	_detail_icon.expand_mode = TextureRect.EXPAND_IGNORE_SIZE
	_detail_icon.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED
	inspector.add_child(_detail_icon)
	var stack := VBoxContainer.new()
	stack.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	inspector.add_child(stack)
	_detail_title = _label("选择一件物品", 15, PAPER)
	stack.add_child(_detail_title)
	_detail_caption = _label("", 13, MIST)
	stack.add_child(_detail_caption)
	_detail_description = _label("", 14, MIST)
	column.add_child(_detail_description)
	_detail_action = _button("", "")
	_detail_action.name = "FieldBookItemAction"
	_detail_action.add_theme_stylebox_override("normal", _plate(RUST, FLAME.darkened(0.28), 7.0))
	_detail_action.add_theme_stylebox_override("hover", _plate(RUST.lightened(0.12), FLAME, 7.0))
	_detail_action.pressed.connect(_request_item_action)
	column.add_child(_detail_action)
	_action_status = _label("", 13, OCHRE)
	_action_status.hide()
	column.add_child(_action_status)
	var rule := HSeparator.new()
	column.add_child(rule)
	_name_label = _label("角色", 21, OCHRE, true)
	column.add_child(_name_label)
	_identity = _label("", 13, MIST)
	column.add_child(_identity)
	_vital_label = _label("", 14, PAPER)
	column.add_child(_vital_label)
	_stat_grid = GridContainer.new()
	_stat_grid.columns = 2
	_stat_grid.add_theme_constant_override("h_separation", 6)
	_stat_grid.add_theme_constant_override("v_separation", 6)
	column.add_child(_stat_grid)
	_refresh_selection()


func _refresh_items() -> void:
	_items.clear()
	for key: Variant in _inventory:
		var id: String = str(key)
		if id == "copper" or (id == "flour" and _inventory.has("flour_sacks")):
			continue
		var raw: Variant = _inventory[key]
		if (raw is int or raw is float) and int(raw) > 0:
			_items[id] = {"id": id, "quantity": int(raw)}
		elif raw is Dictionary:
			var stack: Dictionary = (raw as Dictionary).duplicate(true)
			stack["id"] = id
			if int(stack.get("quantity", stack.get("count", 0))) > 0:
				_items[id] = stack
	var extra: Variant = _profile.get("items", [])
	if extra is Array:
		for entry: Variant in extra:
			if not entry is Dictionary:
				continue
			var id: String = str(entry.get("id", ""))
			if id.is_empty():
				continue
			var base: Dictionary = _items.get(id, {})
			var quantity: int = 0
			if not base.is_empty():
				quantity = _quantity(base)
			elif not _inventory.has(id):
				quantity = int(entry.get("quantity", entry.get("count", 1 if bool(entry.get("owned", false)) else 0)))
			if quantity > 0:
				var item: Dictionary = base.merged(entry, true)
				item["quantity"] = quantity
				_items[id] = item
	if _grid == null:
		return
	_balance.text = "铜币  %d" % int(_inventory.get("copper", 0))
	_rebuild_item_grid()


func _rebuild_item_grid() -> void:
	var focused: Control = get_viewport().gui_get_focus_owner()
	var focused_id: String = str(focused.get_meta("item_id", "")) if focused != null else ""
	_clear_children(_grid)
	_item_buttons.clear()
	for key: Variant in _items:
		var id: String = str(key)
		var item: Dictionary = _items[id]
		if _filter != "all" and _filter != _category(item):
			continue
		var button := _button("%s\n×%d" % [_item_name(item), _quantity(item)], _item_name(item))
		button.set_meta("item_id", id)
		button.custom_minimum_size = Vector2(0.0, 79.0)
		button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		button.clip_text = true
		button.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		button.vertical_icon_alignment = VERTICAL_ALIGNMENT_TOP
		button.add_theme_constant_override("icon_max_width", 36)
		button.add_theme_font_size_override("font_size", 12)
		button.icon = _item_icon(item)
		button.pressed.connect(_select_item.bind(id))
		_grid.add_child(button)
		_item_buttons[id] = button
		if id == focused_id:
			button.grab_focus()
	_bag_empty.visible = _item_buttons.is_empty()
	_bag_empty.text = "行囊空置" if _items.is_empty() else "此类物品为空"
	if not _item_buttons.has(_selection):
		_selection = ""
	_refresh_selection()


func _refresh_slots() -> void:
	if _slots == null:
		return
	var focused: Control = get_viewport().gui_get_focus_owner()
	var focused_slot: String = str(focused.get_meta("equipment_slot", "")) if focused != null else ""
	_clear_children(_slots)
	_slot_buttons.clear()
	var slot_labels: Dictionary = SLOT_NAMES.duplicate()
	for key: Variant in _equipment:
		var item: Dictionary = _equipment[key]
		if not slot_labels.has(key):
			slot_labels[key] = item.get("slot_name", str(key))
	for key: Variant in slot_labels:
		var slot: String = str(key)
		var item: Dictionary = _equipment.get(slot, {})
		var slot_name: String = str(slot_labels[slot])
		var label: String = "空" if item.is_empty() else _item_name(item)
		var button := _button(slot_name + "\n" + label, "%s / %s" % [slot_name, label])
		button.set_meta("equipment_slot", slot)
		button.custom_minimum_size = Vector2(0.0, 48.0)
		button.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		button.clip_text = true
		button.text_overrun_behavior = TextServer.OVERRUN_TRIM_ELLIPSIS
		button.icon = _item_icon(item) if not item.is_empty() else null
		button.add_theme_constant_override("icon_max_width", 27)
		button.add_theme_font_size_override("font_size", 12)
		button.pressed.connect(_select_slot.bind(slot))
		_slots.add_child(button)
		_slot_buttons[slot] = button
		if slot == focused_slot:
			button.grab_focus()
	_refresh_selection()


func _refresh_sheet() -> void:
	if _name_label == null:
		return
	_name_label.text = str(_profile.get("name", "角色"))
	var identity := PackedStringArray()
	for value: Variant in [_profile.get("race", ""), _profile.get("class_name", "")]:
		if not str(value).is_empty():
			identity.append(str(value))
	if _profile.has("level"):
		identity.append("等级 %s" % str(_profile["level"]))
	if _profile.has("experience"):
		identity.append("经验 %s" % str(_profile["experience"]))
	_identity.text = " / ".join(identity)
	_identity.visible = not identity.is_empty()
	_update_vital_text()
	_clear_children(_stat_grid)
	var stats_raw: Variant = _profile.get("stats", {})
	if stats_raw is Dictionary:
		for key: Variant in stats_raw:
			var value: Variant = stats_raw[key]
			if (value is int or value is float or value is String) and not str(value).is_empty():
				_add_stat(str(STAT_NAMES.get(key, key)), str(value))
	if _bonus != 0:
		_add_stat("武器加成", "%+d%%" % _bonus)


func _update_vital_text() -> void:
	if _vital_label == null:
		return
	_vital_label.visible = _vitals.y > 0.0 or _stamina.y > 0.0 or _vitals.w > 0.0
	_vital_label.text = "生命  %.0f / %.0f\n耐力  %.0f / %.0f\n法力  %.0f / %.0f" % [
		_vitals.x, _vitals.y, _stamina.x, _stamina.y, _vitals.z, _vitals.w,
	]


func _add_stat(label_text: String, value: String) -> void:
	var well := PanelContainer.new()
	well.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	well.add_theme_stylebox_override("panel", _plate(SEA, BRONZE.darkened(0.25), 6.0))
	_stat_grid.add_child(well)
	var contents := VBoxContainer.new()
	contents.add_theme_constant_override("separation", 2)
	well.add_child(contents)
	contents.add_child(_label(label_text, 12, MIST))
	contents.add_child(_label(value, 17, PAPER, true))


func _set_filter(filter: String) -> void:
	_filter = filter
	set_action_status("")
	_rebuild_item_grid()


func _select_item(id: String) -> void:
	_selection = id
	_selected_slot = ""
	set_action_status("")
	_refresh_selection()


func _select_slot(slot: String) -> void:
	_selection = ""
	_selected_slot = slot
	set_action_status("")
	_refresh_selection()


func _selected_item() -> Dictionary:
	if not _selected_slot.is_empty():
		return _equipment.get(_selected_slot, {})
	return _items.get(_selection, {})


func _refresh_selection() -> void:
	if _detail_action == null:
		return
	for key: Variant in _filters:
		_mark_active(_filters[key], key == _filter)
	for key: Variant in _item_buttons:
		_mark_active(_item_buttons[key], key == _selection)
	for key: Variant in _slot_buttons:
		_mark_active(_slot_buttons[key], key == _selected_slot)
	var item: Dictionary = _selected_item()
	_detail_icon.texture = _item_icon(item)
	_detail_icon.visible = _detail_icon.texture != null
	_detail_title.text = _item_name(item) if not item.is_empty() else str(SLOT_NAMES.get(_selected_slot, "选择一件物品"))
	var caption: String = ""
	if not _selected_slot.is_empty():
		caption = "空槽" if item.is_empty() else "已装备"
	elif not item.is_empty():
		caption = "%s / 持有 %d" % [CATEGORY_NAMES.get(_category(item), "物品"), _quantity(item)]
	_detail_caption.text = caption
	_detail_caption.visible = not caption.is_empty()
	var details: String = str(item.get("description", ""))
	var dyes: Variant = item.get("dye_channels", {})
	if dyes is Dictionary and not dyes.is_empty():
		var colors := PackedStringArray()
		for key: Variant in dyes:
			colors.append("%s %s" % [str(key), str(dyes[key])])
		details = (details + "\n染色  " + " / ".join(colors)).strip_edges()
	_detail_description.text = details
	_detail_description.visible = not details.is_empty()
	var action: Variant = item.get("action", {})
	var action_label: String = str(item.get("action_label", ""))
	_detail_action.visible = action is Dictionary and not action.is_empty() and not action_label.is_empty()
	_detail_action.text = action_label
	_detail_action.disabled = not bool(item.get("action_enabled", true))


func _request_item_action() -> void:
	var item: Dictionary = _selected_item()
	var action: Variant = item.get("action", {})
	if action is Dictionary and not action.is_empty() and bool(item.get("action_enabled", true)):
		action_requested.emit((action as Dictionary).duplicate(true))


func _item_name(item: Dictionary) -> String:
	var id: String = str(item.get("id", ""))
	var entry: Array = ITEM_LABELS.get(id, [id.replace("_", " "), "other"])
	return str(item.get("name", item.get("name_zh", entry[0])))


func _category(item: Dictionary) -> String:
	var id: String = str(item.get("id", ""))
	var entry: Array = ITEM_LABELS.get(id, ["", "other"])
	var category: String = str(item.get("category", entry[1]))
	return category if CATEGORY_NAMES.has(category) else "other"


func _quantity(item: Dictionary) -> int:
	return int(item.get("quantity", item.get("count", 1)))


func _item_icon(item: Dictionary) -> Texture2D:
	var id: String = str(item.get("id", ""))
	var icon: Variant = item.get("icon", INVENTORY_ICONS.get(id, id))
	if icon is Texture2D:
		return icon
	return SeedAtlasIconHelper.get_item_icon(str(icon)) if not str(icon).is_empty() else null


func _reflow() -> void:
	if _body == null or _grid == null:
		return
	_body.vertical = size.x > 0.0 and size.x < (720.0 if _mode == "inventory" else 475.0)
	_grid.columns = 3 if size.x < 895.0 and not _body.vertical else 4


func _avatar_changed(avatar: Node3D, portrait_key: String) -> void:
	_preview_source = avatar
	if portrait_key != _portrait_key:
		_portrait_key = portrait_key
		_portrait.texture = SeedAtlasIconHelper.get_portrait_texture(portrait_key) if not portrait_key.is_empty() else null
	_assemble_preview()


func _on_visibility_changed() -> void:
	if not is_visible_in_tree():
		_clear_preview()


func _clear_preview() -> void:
	if is_instance_valid(_preview_container):
		_preview_stage.remove_child(_preview_container)
		_preview_container.queue_free()
	_preview_container = null
	_preview_viewport = null
	_preview_model = null
	_portrait.show()
	_turn_left.hide()
	_turn_right.hide()


func _assemble_preview() -> void:
	var old_yaw: float = _preview_model.rotation.y if is_instance_valid(_preview_model) else deg_to_rad(-18.0)
	_clear_preview()
	if DisplayServer.get_name() == "headless" or not is_instance_valid(_preview_source) or not _preview_source.is_inside_tree():
		return
	_preview_container = SubViewportContainer.new()
	_preview_container.stretch = true
	_preview_container.mouse_filter = Control.MOUSE_FILTER_IGNORE
	_preview_stage.add_child(_preview_container)
	_preview_stage.move_child(_preview_container, 1)
	_preview_viewport = SubViewport.new()
	_preview_viewport.own_world_3d = true
	_preview_viewport.transparent_bg = true
	_preview_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE
	_preview_container.add_child(_preview_viewport)
	_preview_container.resized.connect(_redraw_preview)
	_preview_model = Node3D.new()
	_preview_viewport.add_child(_preview_model)
	var parts := Node3D.new()
	_preview_model.add_child(parts)
	var world_to_avatar: Transform3D = _preview_source.global_transform.affine_inverse()
	var skeletons: Dictionary = {}
	var bounds := AABB()
	for entry: Node in _preview_source.find_children("*", "MeshInstance3D", true, false):
		var source := entry as MeshInstance3D
		if source.mesh == null or not source.is_visible_in_tree():
			continue
		var copy := MeshInstance3D.new()
		copy.mesh = source.mesh
		copy.transform = world_to_avatar * source.global_transform
		copy.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		copy.material_override = source.material_override
		for surface: int in range(source.get_surface_override_material_count()):
			var material: Material = source.get_surface_override_material(surface)
			if material != null:
				copy.set_surface_override_material(surface, material)
		parts.add_child(copy)
		var skeleton: Skeleton3D = source.get_node_or_null(source.skeleton) as Skeleton3D
		if skeleton != null:
			if not skeletons.has(skeleton):
				skeletons[skeleton] = _copy_skeleton(skeleton, parts, world_to_avatar)
			copy.skeleton = copy.get_path_to(skeletons[skeleton])
			copy.skin = source.skin
		var part_bounds: AABB = copy.transform * source.get_aabb()
		bounds = bounds.merge(part_bounds) if bounds.has_volume() else part_bounds
	if not bounds.has_volume():
		_clear_preview()
		return
	parts.position = -bounds.get_center()
	_preview_model.rotation.y = old_yaw
	var camera := Camera3D.new()
	camera.projection = Camera3D.PROJECTION_ORTHOGONAL
	camera.size = maxf(bounds.size.y, maxf(bounds.size.x, bounds.size.z) * 1.2) * 1.18
	camera.position = Vector3(0.0, bounds.size.y * 0.10, 4.0)
	_preview_viewport.add_child(camera)
	camera.look_at(Vector3.ZERO)
	camera.current = true
	_add_preview_light(Vector3(-35.0, -27.0, 0.0), Color("#ffe3b7"), 1.6)
	_add_preview_light(Vector3(-10.0, 145.0, 0.0), Color("#b6dde2"), 0.8)
	_portrait.hide()
	_turn_left.show()
	_turn_right.show()


func _copy_skeleton(source: Skeleton3D, parent: Node3D, world_to_avatar: Transform3D) -> Skeleton3D:
	var copy := Skeleton3D.new()
	copy.transform = world_to_avatar * source.global_transform
	for bone: int in range(source.get_bone_count()):
		copy.add_bone(source.get_bone_name(bone))
	for bone: int in range(source.get_bone_count()):
		copy.set_bone_parent(bone, source.get_bone_parent(bone))
		copy.set_bone_rest(bone, source.get_bone_rest(bone))
		copy.set_bone_pose_position(bone, source.get_bone_pose_position(bone))
		copy.set_bone_pose_rotation(bone, source.get_bone_pose_rotation(bone))
		copy.set_bone_pose_scale(bone, source.get_bone_pose_scale(bone))
	parent.add_child(copy)
	return copy


func _add_preview_light(rotation: Vector3, tint: Color, energy: float) -> void:
	var light := DirectionalLight3D.new()
	light.rotation_degrees = rotation
	light.light_color = tint
	light.light_energy = energy
	_preview_viewport.add_child(light)


func _rotate_preview(degrees: float) -> void:
	if is_instance_valid(_preview_model):
		_preview_model.rotate_y(deg_to_rad(degrees))
		_redraw_preview()


func _redraw_preview() -> void:
	if is_instance_valid(_preview_viewport):
		_preview_viewport.render_target_update_mode = SubViewport.UPDATE_ONCE


func _card(parent: Control, heading: String, min_width: float) -> VBoxContainer:
	var panel := PanelContainer.new()
	panel.custom_minimum_size.x = min_width
	panel.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	var style: StyleBoxFlat = _plate(NIGHT, BRONZE, 10.0)
	style.border_width_top = 2
	panel.add_theme_stylebox_override("panel", style)
	parent.add_child(panel)
	var contents := VBoxContainer.new()
	contents.add_theme_constant_override("separation", 9)
	panel.add_child(contents)
	contents.add_child(_label(heading, 17, OCHRE, true))
	return contents


func _label(text: String, font_size: int, tint: Color, display: bool = false) -> Label:
	var label := Label.new()
	label.text = text
	label.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
	label.add_theme_color_override("font_color", tint)
	label.add_theme_font_size_override("font_size", font_size)
	var font: Font = display_font if display else copy_font
	if font != null:
		label.add_theme_font_override("font", font)
	return label


func _button(text: String, hint: String = "") -> Button:
	var button := Button.new()
	button.text = text
	button.tooltip_text = hint
	button.custom_minimum_size.y = 30.0
	button.add_theme_color_override("font_color", PAPER)
	button.add_theme_color_override("font_hover_color", OCHRE)
	button.add_theme_font_size_override("font_size", 13)
	if copy_font != null:
		button.add_theme_font_override("font", copy_font)
	button.add_theme_stylebox_override("hover", _plate(SHOAL, OCHRE, 5.0))
	button.add_theme_stylebox_override("focus", _plate(Color.TRANSPARENT, OCHRE, 5.0))
	button.add_theme_stylebox_override("pressed", _plate(SHOAL, FLAME, 5.0))
	_mark_active(button, false)
	return button


func _mark_active(button: Button, active: bool) -> void:
	button.add_theme_stylebox_override("normal", _plate(SHOAL if active else SEA, OCHRE if active else BRONZE.darkened(0.24), 5.0))


func _plate(background: Color, border: Color, padding: float) -> StyleBoxFlat:
	var style := StyleBoxFlat.new()
	style.bg_color = background
	style.border_color = border
	style.set_border_width_all(1)
	style.set_corner_radius_all(3)
	for side: int in [SIDE_LEFT, SIDE_TOP, SIDE_RIGHT, SIDE_BOTTOM]:
		style.set_content_margin(side, padding)
	return style


func _clear_children(parent: Node) -> void:
	# These cells only select a record. The action button and filter buttons
	# live outside the grids, so no emitting button is freed on this path.
	# A cold load can destroy the entire HUD before the next deferred flush.
	for node: Node in parent.get_children():
		node.free()
