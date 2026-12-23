extends SceneTree

const Panels = preload("res://scripts/seed_encounter_panels.gd")
const ConversationCamera = preload("res://scripts/seed_conversation_camera.gd")
const Economy = preload("res://scripts/seed_station_craft_economy.gd")
const Society = preload("res://scripts/seed_society_dialogue_director.gd")

var _failures: Array[String] = []


func _initialize() -> void:
	_run.call_deferred()


func _run() -> void:
	await _exercise_panels()
	await _exercise_camera()
	for failure: String in _failures:
		printerr("FAIL: ", failure)
	if _failures.is_empty():
		print("PASS: encounter panels, station receipts and camera restoration")
	quit(0 if _failures.is_empty() else 1)


func _exercise_panels() -> void:
	var viewport := SubViewport.new()
	viewport.size = Vector2i(1280, 720)
	root.add_child(viewport)
	var panels: Panels = Panels.new()
	viewport.add_child(panels)
	var prior := Button.new()
	prior.text = "此前焦点"
	viewport.add_child(prior)
	prior.grab_focus()
	var director: Node = Society.new()
	var context: Dictionary = director.call("open_dialogue", "npc_mill_overseer_tomas")
	var choices: Array = context.get("choices", []) as Array
	var first_choice: Dictionary = choices[0] as Dictionary
	first_choice["label_zh"] = str(first_choice["label_zh"]).repeat(14)
	context["affinity"] = 0.41
	var chosen: Array[Dictionary] = []
	panels.dialogue_choice_selected.connect(func(option_id: String, npc: Dictionary) -> void:
		chosen.append({"option_id": option_id, "npc_id": npc.get("npc_id", "")})
	)
	panels.open_dialogue(context)
	await process_frame
	await process_frame
	var first_button: Button = panels.find_child("Choice1", true, false) as Button
	_check(panels.is_dialogue_open(), "dialogue opens")
	_check(panels.get_dialogue_choice_count() == choices.size(), "every source choice is available")
	_check(viewport.gui_get_focus_owner() == first_button, "first dialogue choice owns keyboard focus")
	_check(first_button != null and first_button.size.y > 37.0, "long dialogue choice wraps and expands")
	_check(not panels._speaker_details.text.contains(str(context.get("faction_tier_zh", "友善"))), "internal faction tier is not printed")
	_check(panels.trigger_dialogue_choice_index(1), "numeric shortcut selects a real choice")
	_check(chosen.size() == 1 and chosen[0]["option_id"] == choices[0]["option_id"], "dialogue chooses the director's exact option")
	panels.update_dialogue_response("新的答复", [{"id": "continue", "label": "继续"}, {"id": "locked", "label": "不可用", "enabled": false}])
	_check(panels._utterance.text == "新的答复", "response updates live")
	_check(not panels.trigger_dialogue_choice_index(2), "disabled choice cannot be invoked")
	panels.close()
	_check(not panels.is_open() and viewport.gui_get_focus_owner() == prior, "closing restores usable prior focus")

	var economy: Node = Economy.new()
	var inventory: Dictionary = {"flour_sacks": 1, "timber": 1, "water_vials": 1, "herbs": 2, "copper": 20}
	var current_station: Array[String] = ["cooking_hearth"]
	var receipts: Array[Dictionary] = []
	panels.craft_recipe_requested.connect(func(recipe_id: String) -> void:
		var result: Dictionary = economy.call("execute_recipe", recipe_id, inventory, int(inventory["copper"]), null)
		receipts.append(result)
		inventory["copper"] = int(result["coins"])
		panels.update_station(economy.call("open_station", current_station[0], inventory, int(inventory["copper"]), {}))
		panels.show_craft_result(result)
	)
	panels.open_station(economy.call("open_station", current_station[0], inventory, int(inventory["copper"]), {}))
	_check(panels.is_station_open() and panels._selected_recipe_id == "hearth_bread", "hearth selects its usable catalog recipe")
	_check(panels._ingredient_list.get_child_count() == 2, "the hearth shows exact ingredients")
	_check(panels._tool_meter.value == 100.0 and not panels._craft_action.disabled, "recipe availability and tool meter use live data")
	_check(panels.trigger_craft(), "hearth calls the real craft service")
	_check(receipts.size() == 1 and receipts[0]["applied_buff"]["buff_id"] == "well_fed", "hearth applies its serving buff")
	_check(int(inventory.get("hearth_bread", 0)) == 1 and not inventory.has("flour_sacks") and not inventory.has("timber"), "hearth uses the authoritative flour alias and consumes timber")
	_check(inventory.has("water_vials"), "station bread does not run the legacy flour-and-water shortcut")
	_check(panels._craft_feedback.visible and panels._tool_meter.value == 99.0, "result and updated tool durability are visible")
	_check(not panels.trigger_craft() and receipts.size() == 1, "exhausted recipe is disabled after the receipt")
	panels.close()

	current_station[0] = "alchemy_bench"
	panels.open_station(economy.call("open_station", current_station[0], inventory, int(inventory["copper"]), {}))
	viewport.size = Vector2i(620, 500)
	await process_frame
	await process_frame
	_check(panels._details.get_parent() == panels._compact_details, "compact window puts materials in the ledger flow")
	var sidebar: Rect2 = panels._station_sidebar.get_global_rect()
	_check(viewport.get_visible_rect().encloses(sidebar), "compact station frame stays within the viewport")
	_check(panels.trigger_craft(), "alchemy crafts its available potion")
	_check(receipts.size() == 2 and receipts[1]["recipe_id"] == "healing_draught", "alchemy calls the exact selected recipe")
	_check(int(inventory["copper"]) == 16 and int(inventory.get("healing_draught", 0)) == 1, "alchemy deducts the real fee and produces the real item")
	_check(not inventory.has("herbs") and not inventory.has("water_vials"), "alchemy consumes its actual materials")
	panels.close()

	var saved: Dictionary = JSON.parse_string(economy.call("serialize_state_json")) as Dictionary
	saved["tool_states"]["alchemy_bench"]["durability"] = 1
	_check(economy.call("restore_state_json", JSON.stringify(saved)), "restore station with a worn tool")
	inventory["herbs"] = 2
	inventory["water_vials"] = 1
	panels.open_station(economy.call("open_station", current_station[0], inventory, int(inventory["copper"]), {}))
	panels._select_recipe("healing_draught")
	_check(panels._tool_meter.value == 1.0 and not panels.trigger_craft(), "worn tool disables craft before any mutation")
	_check(panels._recipe_cost.text.contains("器具耐久不足"), "worn tool explains the unavailable action")
	panels.close()

	director.free()
	economy.free()
	viewport.free()


func _exercise_camera() -> void:
	var player := PlayerController.new()
	var arm := SpringArm3D.new()
	arm.name = "SpringArm3D"
	var camera := Camera3D.new()
	camera.name = "Camera3D"
	arm.add_child(camera)
	player.add_child(arm)
	root.add_child(player)
	player.set_physics_process(false)
	camera.make_current()
	var actor := Node3D.new()
	actor.position = Vector3(0, 0, -3)
	root.add_child(actor)
	var shot: ConversationCamera = ConversationCamera.new()
	root.add_child(shot)
	await physics_frame
	var orbit: Dictionary = player.get_camera_mode_info()
	var body_mesh: GeometryInstance3D = player.get_node("AvatarVisual/TorsoMesh") as GeometryInstance3D
	var previous_shadow_mode: int = body_mesh.cast_shadow
	var previous_viewmodel_visibility: bool = player.get_viewmodel_root().visible
	_check(shot.begin(player, actor), "camera opens on a live target")
	var current: Camera3D = root.get_camera_3d()
	_check(shot.is_active() and current != camera and player.is_first_person(), "temporary camera leaves the player perspective unchanged")
	_check(current.global_position.z > player.global_position.z and current.global_position.x > player.global_position.x, "camera is behind the right shoulder")
	var screen_size: Vector2 = root.get_visible_rect().size
	var npc_screen: Vector2 = current.unproject_position(actor.global_position + Vector3.UP * 1.59)
	_check(npc_screen.x > screen_size.x * 0.5 and npc_screen.y < screen_size.y * 0.5, "speaker's face is framed above the lower dialogue panel")
	_check(body_mesh.cast_shadow == GeometryInstance3D.SHADOW_CASTING_SETTING_ON, "the live hero shoulder is visible")
	_check(not player.get_viewmodel_root().visible, "first-person held object is hidden from the shot")
	shot.end()
	_check(root.get_camera_3d() == camera and player.get_camera_mode_info() == orbit, "original camera mode and orbit are restored")
	_check(body_mesh.cast_shadow == previous_shadow_mode and player.get_viewmodel_root().visible == previous_viewmodel_visibility, "original body and held-object visibility are restored")

	var wall := StaticBody3D.new()
	wall.position = Vector3(0.0, 1.5, 0.40)
	var collider := CollisionShape3D.new()
	var shape := BoxShape3D.new()
	shape.size = Vector3(5.0, 3.0, 0.2)
	collider.shape = shape
	wall.add_child(collider)
	root.add_child(wall)
	await physics_frame
	await physics_frame
	_check(not shot.begin(player, actor) and root.get_camera_3d() == camera, "camera keeps the original view when both shoulders are obstructed")
	wall.free()
	shot.free()
	actor.free()
	player.free()


func _check(condition: bool, failure: String) -> void:
	if not condition:
		_failures.append(failure)
