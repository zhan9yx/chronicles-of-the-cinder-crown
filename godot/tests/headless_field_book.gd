extends SceneTree

## Run with godot --headless --path godot --script res://tests/headless_field_book.gd.

const ATLAS_PATH := "res://data/world_atlas_v1.json"

var _failed: bool = false
var _last_action: Dictionary = {}
var _last_waypoint: Dictionary = {}
var _last_district: String = ""
var _modals: Array[Array] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	var view := SubViewport.new()
	view.size = Vector2i(1280, 720)
	view.render_target_update_mode = SubViewport.UPDATE_DISABLED
	root.add_child(view)
	var hud := SeedHud.new()
	view.add_child(hud)
	hud.field_book_action_requested.connect(func(action: Dictionary) -> void: _last_action = action)
	hud.world_atlas_waypoint_changed.connect(func(place: Dictionary) -> void: _last_waypoint = place)
	hud.district_fast_travel_requested.connect(func(id: String) -> void: _last_district = id)
	hud.modal_visibility_changed.connect(func(opened: bool, panel: String) -> void: _modals.append([opened, panel]))

	hud.update_inventory({"flour_sacks": 3, "flour": 3, "hearth_bread": 1, "iron_ore": 0, "copper": 41}, 20)
	hud.update_vitals(92.0, 100.0, 70.0, 100.0, 48.0, 54.0)
	hud.update_field_book_profile({
		"name": "巡港行者", "level": 4, "stats": {"atk": 17, "def": 9, "mag": 5},
		"equipment": {"main_hand": {"name": "晨曦长剑", "id": "sword"}},
		"items": [{"id": "hearth_bread", "action_label": "食用", "action": {"kind": "use", "item_id": "hearth_bread"}}],
	})
	_check(hud.handle_hotkey(KEY_I) and hud.get_active_panel() == "inventory", "I opens the working inventory")
	await process_frame
	var host: Control = hud.get_game_panels().get_active_panel_root()
	var book: Control = host.get_node_or_null("SeedFieldBook") as Control
	_check(book != null and book.is_visible_in_tree(), "inventory hosts the live FieldBook")
	if book == null:
		quit(1)
		return
	var grid: GridContainer = book.find_child("BagGrid", true, false) as GridContainer
	var bread: Button = _inventory_button(grid, "hearth_bread")
	var flour: Button = _inventory_button(grid, "flour_sacks")
	_check(grid.get_child_count() == 2 and bread != null and flour != null, "inventory reflects positive counts and one flour alias")
	_check(flour != null and flour.icon != null and flour.text.contains("×3"), "the actual flour stack uses its flour atlas sprite and count")
	if bread != null:
		bread.pressed.emit()
		var action_button: Button = book.find_child("FieldBookItemAction", true, false) as Button
		_check(action_button.visible and action_button.text == "食用", "the selected live item provides its action")
		action_button.pressed.emit()
		_check(_last_action == {"kind": "use", "item_id": "hearth_bread"}, "action dispatch sends the actual item ID to the host")
		_check(_inventory_button(grid, "hearth_bread") != null, "UI waits for a world inventory update")
	hud.update_inventory({"flour_sacks": 3, "hearth_bread": 0, "copper": 41}, 20)
	_check(_inventory_button(grid, "hearth_bread") == null, "consumed item disappears when world reports zero")
	_check(hud.handle_hotkey(KEY_C) and hud.get_active_panel() == "character", "C opens character sheet")
	_check(book.get_parent() == hud.get_game_panels().get_active_panel_root(), "character shares the live loadout")
	var panels: Dictionary = hud.get_hud_snapshot()["panels"]
	_check((panels["equipment"] as Dictionary).size() == 1 and panels["equipment"]["main_hand"]["id"] == "sword", "snapshot reports actual equipment without synthetic gear")

	var atlas: Variant = JSON.parse_string(FileAccess.get_file_as_string(ATLAS_PATH))
	_check(atlas is Dictionary, "world atlas uses the authored project document")
	if atlas is Dictionary:
		hud.configure_world_atlas(atlas)
	hud.update_world_atlas_position(Vector3(0.0, 34.0, -520.0), 23.0)
	_check(hud.handle_hotkey(KEY_M) and hud.get_active_panel() == "map", "M opens the live map through existing navigation")
	await process_frame
	await process_frame
	host = hud.get_game_panels().get_active_panel_root()
	var map: Control = host.get_node_or_null("SeedWorldMap") as Control
	_check(map != null and map.is_visible_in_tree(), "world atlas is mounted in the map panel")
	if map == null:
		quit(1)
		return
	var picker: OptionButton = map.find_child("AtlasPlacePicker", true, false) as OptionButton
	var sheet: Control = map.find_child("AtlasSheet", true, false) as Control
	var sites: Array = atlas.get("sites", []) if atlas is Dictionary else []
	_check(picker.item_count == sites.size() and sites.size() > 2, "all authored site names are presented")
	_check(sheet.get("player") == Vector2(0.0, -520.0) and sheet.get("heading") == 23.0, "map receives actual player pose")
	if sites.size() > 2:
		var target: Dictionary = sites[2]
		var target_point := Vector2(float(target["x"]), float(target["z"]))
		var point: Vector2 = sheet.call("map_pos", target_point)
		_press_map(sheet, point, MOUSE_BUTTON_LEFT)
		_release_map(sheet, point, MOUSE_BUTTON_LEFT)
		_check(picker.get_item_text(picker.selected) == target["name"], "clicking an atlas marker selects that named place")
		var mark: Button = map.find_child("AtlasWaypointButton", true, false) as Button
		mark.pressed.emit()
		_check(_last_waypoint.get("id", "") == target["id"] and hud.get_world_atlas_waypoint() == _last_waypoint, "waypoint resolves to the selected authored site")
		var waypoint_position: Vector3 = _last_waypoint.get("world_position", Vector3.ZERO)
		_check(Vector2(waypoint_position.x, waypoint_position.z) == target_point, "waypoint keeps the authored X/Z")
		mark.pressed.emit()
		_check(hud.get_world_atlas_waypoint().is_empty() and _last_waypoint.is_empty(), "waypoint can be removed")
		mark.pressed.emit()
		hud.configure_world_atlas({})
		_check(hud.get_world_atlas_waypoint().is_empty() and _last_waypoint.is_empty() and map.get("_view") == "local", "legacy world clears stale waypoint")
		hud.configure_world_atlas(atlas)
		_check(map.get("_view") == "world" and picker.item_count == sites.size(), "reload restores the world chart")

	var pointer: Vector2 = sheet.size * 0.5
	var world_at_cursor: Vector2 = sheet.call("_world_pos", pointer)
	_press_map(sheet, pointer, MOUSE_BUTTON_WHEEL_UP)
	_check(float(sheet.get("zoom")) > 1.0 and world_at_cursor.is_equal_approx(sheet.call("_world_pos", pointer)), "wheel zoom stays anchored under the pointer")
	var center_before: Vector2 = sheet.get("center")
	_press_map(sheet, pointer, MOUSE_BUTTON_LEFT)
	var motion := InputEventMouseMotion.new()
	motion.position = pointer + Vector2(42.0, 16.0)
	motion.relative = Vector2(42.0, 16.0)
	sheet.call("_gui_input", motion)
	_release_map(sheet, motion.position, MOUSE_BUTTON_LEFT)
	_check(not center_before.is_equal_approx(sheet.get("center")), "drag translates the world view")

	map.call("_set_view", "local")
	var harbor_index: int = -1
	for i: int in range(picker.item_count):
		if picker.get_item_text(i) == "港湾码头":
			harbor_index = i
	_check(harbor_index >= 0, "local atlas preserves the existing district destinations")
	if harbor_index >= 0:
		picker.item_selected.emit(harbor_index)
		var travel_button: Button = map.find_child("AtlasTravelButton", true, false) as Button
		travel_button.pressed.emit()
		_check(_last_district == "harbor_quay" and not hud.is_panel_open(), "local travel dispatch and modal closing retain the old flow")
	_check(_modals.has([true, "inventory"]) and _modals.has([true, "map"]) and _modals.has([false, "map"]), "modal signal continues to drive player input focus")
	view.queue_free()
	await process_frame
	if not _failed:
		print("PASS: live field book, inventory action, atlas navigation and district travel")
	quit(1 if _failed else 0)


func _inventory_button(grid: GridContainer, item_id: String) -> Button:
	for child: Node in grid.get_children():
		if child.get_meta("item_id", "") == item_id:
			return child as Button
	return null


func _press_map(sheet: Control, at: Vector2, button: MouseButton) -> void:
	var event := InputEventMouseButton.new()
	event.position = at
	event.button_index = button
	event.pressed = true
	sheet.call("_gui_input", event)


func _release_map(sheet: Control, at: Vector2, button: MouseButton) -> void:
	var event := InputEventMouseButton.new()
	event.position = at
	event.button_index = button
	event.pressed = false
	sheet.call("_gui_input", event)


func _check(condition: bool, message: String) -> void:
	if not condition:
		_failed = true
		printerr("[FAIL] " + message)
