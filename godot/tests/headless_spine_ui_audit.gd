extends SceneTree

## Strict Automated UI Design-Quality Audit Gate (ORCH-UI-UNIFICATION).
##
## Programmatically instantiates and walks the live Control trees of ALL major
## Freeport player-facing UI screens across 1280x720, 1920x1080 and 2560x1440:
## - FreeportPlayerTheme, LaunchMenu, BootLoadingOverlay, SeedHud, HudController,
##   TacticalActionStrip, ObjectiveCue, PlayerMenuShell, JournalController,
##   DialogueView, SaveSlots, SeedWorldMap, EncounterHud, PhysicsHud.
##
## Enforces:
## 1. Zero fixed-width / monospace fonts on any visible Control.
## 2. Zero spaced middots, zero pipe metadata soup, zero emoji in visible copy.
## 3. Zero raw internal snake_case identifiers leaking into visible labels.
## 4. Zero redundant multi-sentence helper prose blocks on primary HUD/menus.
## 5. Zero overlapping visible sibling panels/controls in audited layouts.
## 6. Matched interactive heights across toolbar/form rows (buttons/inputs/selects).
## 7. Full routing of all 15 player UI scripts through FreeportPlayerTheme.
## 8. Strict zero-orphan teardown (orphan_delta == 0).

const PlayerTheme := preload("res://scripts/player_ui/freeport_player_theme.gd")
const MenuShell := preload("res://scripts/player_ui/player_menu_shell.gd")
const TacticalStrip := preload("res://scripts/player_ui/tactical_action_strip.gd")
const ObjectiveCue := preload("res://scripts/player_ui/objective_cue.gd")
const BootOverlayScript := preload("res://scripts/player_ui/boot_loading_overlay.gd")
const SeedHudScript := preload("res://scripts/seed_hud.gd")
const HudControllerScript := preload("res://scripts/hud_controller.gd")
const SaveSlotsScript := preload("res://scripts/save_slots.gd")
const WorldMapScript := preload("res://scripts/seed_world_map.gd")
const PhysicsHudScript := preload("res://scripts/physics_hud.gd")
const LaunchMenuScene := preload("res://scenes/launch_menu.tscn")
const JournalScene := preload("res://scenes/journal.tscn")
const EncounterHudScene := preload("res://scenes/encounter_hud.tscn")

const DESKTOP_RESOLUTIONS: Array[Vector2i] = [
	Vector2i(1280, 720),
	Vector2i(1920, 1080),
	Vector2i(2560, 1440),
]

const ALL_PLAYER_UI_SCRIPTS: Array[String] = [
	"res://scripts/player_ui/freeport_player_theme.gd",
	"res://scripts/player_ui/player_menu_shell.gd",
	"res://scripts/player_ui/tactical_action_strip.gd",
	"res://scripts/player_ui/objective_cue.gd",
	"res://scripts/player_ui/boot_loading_overlay.gd",
	"res://scripts/launch_menu.gd",
	"res://scripts/seed_title_art.gd",
	"res://scripts/seed_hud.gd",
	"res://scripts/hud_controller.gd",
	"res://scripts/encounter_hud.gd",
	"res://scripts/journal.gd",
	"res://scripts/dialogue_view.gd",
	"res://scripts/save_slots.gd",
	"res://scripts/seed_world_map.gd",
	"res://scripts/physics_hud.gd",
]

var _failures: Array[String] = []
var _checks: int = 0


func _init() -> void:
	call_deferred(&"_run")


func _check(cond: bool, msg: String) -> void:
	_checks += 1
	if not cond:
		_failures.append(msg)
		push_error("[UI_AUDIT_FAIL] %s" % msg)


func _run() -> void:
	var orphans_before: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_audit_source_unification()
	_audit_design_tokens()
	await _audit_boot_loading_overlay()
	await _audit_player_menu_shell_and_micro_widgets()
	await _audit_launch_menu()
	await _audit_seed_hud()
	await _audit_hud_controller()
	await _audit_encounter_hud()
	await _audit_journal_and_dialogue()
	await _audit_save_slots()
	await _audit_world_map()
	await _audit_physics_hud()

	PlayerTheme.clear_font_caches()
	await process_frame
	await process_frame

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var orphan_delta: int = orphans_after - orphans_before
	_check(orphan_delta == 0, "Expected orphan_delta == 0, got %d (before=%d after=%d)" % [orphan_delta, orphans_before, orphans_after])

	if _failures.is_empty():
		print("[PASS] headless_spine_ui_audit checks=%d resolutions=%d screens=12 orphan_delta=%d" % [
			_checks, DESKTOP_RESOLUTIONS.size(), orphan_delta
		])
		quit(0)
	else:
		printerr("[FAIL] headless_spine_ui_audit failures=%d/%d:" % [_failures.size(), _checks])
		for f: String in _failures:
			printerr("  - %s" % f)
		quit(1)


func _audit_source_unification() -> void:
	var spaced_middot: String = " " + char(0x00B7) + " "
	for path: String in ALL_PLAYER_UI_SCRIPTS:
		var src: String = FileAccess.get_file_as_string(path)
		_check(not src.is_empty(), "%s must exist and be readable" % path)
		if path != "res://scripts/player_ui/freeport_player_theme.gd":
			_check(
				src.contains("freeport_player_theme.gd") or src.contains("FreeportPlayerTheme"),
				"%s must route styling/tokens through FreeportPlayerTheme" % path
			)
		_check(not src.contains(spaced_middot), "%s must not contain literal spaced middot separator" % path)
		_check(not PlayerTheme.has_emoji(src), "%s must not contain Unicode emoji" % path)
		_check(not src.contains("ShaderMaterial"), "%s must not use ShaderMaterial blur" % path)


func _audit_design_tokens() -> void:
	_check(PlayerTheme.SPACE_XS == 4 and PlayerTheme.SPACE_SM == 8 and PlayerTheme.SPACE_MD == 12 and PlayerTheme.SPACE_LG == 16 and PlayerTheme.SPACE_XL == 24,
		"FreeportPlayerTheme spacing rhythm must be 4/8/12/16/24 px")
	_check(is_equal_approx(PlayerTheme.CONTROL_H, 36.0), "FreeportPlayerTheme.CONTROL_H must be 36.0 px")
	_check(PlayerTheme.RADIUS_MD == 6, "FreeportPlayerTheme.RADIUS_MD must be 6 px")
	_check(not PlayerTheme.is_fixed_width_font(PlayerTheme.get_display_font()), "Display font must be proportional")
	_check(not PlayerTheme.is_fixed_width_font(PlayerTheme.get_copy_font()), "Copy font must be proportional")
	_check(PlayerTheme.contrast_ratio(PlayerTheme.SALT, PlayerTheme.OBSIDIAN_PLATE) >= 10.0,
		"SALT on OBSIDIAN_PLATE contrast must exceed AAA (>= 10:1)")
	_check(PlayerTheme.contrast_ratio(PlayerTheme.INK, PlayerTheme.PAPER) >= 9.0,
		"INK on PAPER contrast must exceed AAA (>= 9:1)")
	_check(PlayerTheme.humanize_identifier("town_caravan_crossing") == "Caravan Crossing",
		"humanize_identifier must clean settlement slugs")
	_check(PlayerTheme.humanize_identifier("left_arm") == "左臂",
		"humanize_identifier must translate anatomy part IDs")
	_check(PlayerTheme.humanize_identifier("slot_01") == "档案 1",
		"humanize_identifier must format slot IDs cleanly")
	_check(not PlayerTheme.has_spaced_middot(PlayerTheme.sanitize_copy("A " + char(0x00B7) + " B | C")),
		"sanitize_copy must strip middot and pipe metadata soup")


func _audit_visible_tree(screen_label: String, root_node: Node, check_siblings: Array[Node] = []) -> void:
	var fixed_issues: Array[String] = PlayerTheme.audit_fixed_width(root_node)
	_check(fixed_issues.is_empty(), "%s: fixed-width font detected: %s" % [screen_label, str(fixed_issues)])

	var copies: Array[Dictionary] = PlayerTheme.visible_copy(root_node)
	for entry: Dictionary in copies:
		var txt: String = str(entry["text"])
		var path: String = str(entry["path"])
		_check(not PlayerTheme.has_spaced_middot(txt), "%s: spaced middot in %s -> '%s'" % [screen_label, path, txt])
		_check(not PlayerTheme.has_pipe_soup(txt), "%s: pipe metadata soup in %s -> '%s'" % [screen_label, path, txt])
		_check(not PlayerTheme.has_emoji(txt), "%s: emoji in %s -> '%s'" % [screen_label, path, txt])
		var raw_ids: PackedStringArray = PlayerTheme.find_raw_snake_case_ids(txt)
		_check(raw_ids.is_empty(), "%s: raw snake_case ID %s leaked in %s -> '%s'" % [screen_label, str(raw_ids), path, txt])
		_check(not PlayerTheme.is_helper_prose_block(txt), "%s: redundant helper prose block in %s -> '%s'" % [screen_label, path, txt])

	if not check_siblings.is_empty():
		var rects: Array[Dictionary] = []
		for node: Node in check_siblings:
			if node is Control:
				var ctrl := node as Control
				if ctrl.is_visible_in_tree():
					var rect: Rect2 = ctrl.get_global_rect()
					if rect.size.x > 1.0 and rect.size.y > 1.0:
						rects.append({"name": ctrl.name, "rect": rect})
		for i: int in range(rects.size()):
			for j: int in range(i + 1, rects.size()):
				var ra: Rect2 = rects[i]["rect"] as Rect2
				var rb: Rect2 = rects[j]["rect"] as Rect2
				var inter: Rect2 = ra.intersection(rb)
				var overlap_px: float = inter.size.x * inter.size.y
				_check(overlap_px <= 1.0, "%s: overlapping sibling controls %s (%s) vs %s (%s)" % [
					screen_label, str(rects[i]["name"]), str(ra), str(rects[j]["name"]), str(rb)
				])


func _audit_matched_row_heights(label: String, controls: Array[Control], tolerance_px: float = 1.5) -> void:
	var heights: Array[float] = []
	var names: Array[String] = []
	for ctrl: Control in controls:
		if ctrl != null and ctrl.is_visible_in_tree():
			var h: float = maxf(ctrl.size.y, ctrl.custom_minimum_size.y)
			heights.append(h)
			names.append(ctrl.name)
	if heights.size() < 2:
		return
	var min_h: float = heights[0]
	var max_h: float = heights[0]
	for h: float in heights:
		min_h = minf(min_h, h)
		max_h = maxf(max_h, h)
	_check((max_h - min_h) <= tolerance_px, "%s: mismatched control heights %s -> %s" % [label, str(names), str(heights)])


func _audit_boot_loading_overlay() -> void:
	var overlay: BootLoadingOverlay = BootOverlayScript.new()
	root.add_child(overlay)
	overlay.show_loading("灰港", 0.42)
	await process_frame
	var meta: Dictionary = overlay.get_overlay_metadata()
	_check(not bool(meta.get("uses_monospace_font", true)), "BootLoadingOverlay must not use fixed-width font")
	_check(int(meta.get("label_count", 0)) == 1, "BootLoadingOverlay must have exactly 1 visible title Label")
	_check(not bool(meta.get("blocking_input", true)), "BootLoadingOverlay must be non-blocking")
	_audit_visible_tree("BootLoadingOverlay", overlay)
	overlay.cleanup()
	root.remove_child(overlay)
	overlay.free()


func _audit_player_menu_shell_and_micro_widgets() -> void:
	var host := Control.new()
	host.size = Vector2(1280.0, 720.0)
	PlayerTheme.apply_to_control(host)
	root.add_child(host)

	var vbox := VBoxContainer.new()
	vbox.position = Vector2(24.0, 24.0)
	vbox.size = Vector2(640.0, 260.0)
	vbox.add_theme_constant_override(&"separation", PlayerTheme.SPACE_MD)
	host.add_child(vbox)

	var tabs: Array[Dictionary] = []
	for e: Dictionary in MenuShell.ENTRIES:
		tabs.append({"id": str(e["panel"]), "title": str(e["title"]), "key": str(e["key"])})
	var tab_bar: HBoxContainer = MenuShell.build_tab_bar(tabs, "inventory")
	vbox.add_child(tab_bar)

	var row: PanelContainer = MenuShell.make_scannable_row("重启水磨坊水轮", "进行中", PlayerTheme.VERDIGRIS, "追踪")
	vbox.add_child(row)

	var cue := ObjectiveCue.new()
	cue.setup(PlayerTheme.get_copy_font())
	cue.set_objective("重启水磨坊水轮", "前往水磨坊")
	vbox.add_child(cue)

	var strip := TacticalStrip.new()
	strip.set_resources(1, 2, 1, 1, 7.5, 9.0)
	vbox.add_child(strip)

	await process_frame
	_check(PlayerTheme.visible_copy(strip).is_empty(), "TacticalActionStrip must have zero visible text captions")
	var tab_btns: Array[Control] = []
	for c: Node in tab_bar.get_children():
		if c is Control:
			tab_btns.append(c as Control)
	_audit_matched_row_heights("PlayerMenuShell.TabBar", tab_btns)
	_audit_visible_tree("PlayerMenuShell+MicroWidgets", host, [tab_bar, row, cue, strip])

	root.remove_child(host)
	host.free()


func _audit_launch_menu() -> void:
	var menu: LaunchMenu = LaunchMenuScene.instantiate() as LaunchMenu
	root.add_child(menu)
	for res: Vector2i in DESKTOP_RESOLUTIONS:
		root.size = res
		await process_frame
		menu._reflow_layout()
		await process_frame
		_check(not menu.diagnostics_panel.visible, "LaunchMenu(%s): diagnostics panel must stay hidden" % str(res))
		_audit_visible_tree("LaunchMenu.Title@%dx%d" % [res.x, res.y], menu)

		menu.set_new_game_drawer_open(true)
		await process_frame
		_audit_visible_tree("LaunchMenu.World@%dx%d" % [res.x, res.y], menu)
		var form_controls: Array[Control] = [
			menu.race_option,
			menu._origin_option,
			menu.world_seed_input,
			menu.random_seed_btn,
			menu._start_configured_btn,
			menu._world_back_btn,
		]
		_audit_matched_row_heights("LaunchMenu.WorldForm@%dx%d" % [res.x, res.y], form_controls)
		menu.set_new_game_drawer_open(false)
		await process_frame

	root.remove_child(menu)
	menu.free()


func _audit_seed_hud() -> void:
	var hud: SeedHud = SeedHudScript.new()
	root.add_child(hud)
	for res: Vector2i in DESKTOP_RESOLUTIONS:
		hud.reflow_for_viewport(Vector2(res))
		await process_frame
		_audit_visible_tree("SeedHud.Explore@%dx%d" % [res.x, res.y], hud)

		var islands: Dictionary = hud.get_hud_island_rects()
		var keys: Array = islands.keys()
		for i: int in range(keys.size()):
			for j: int in range(i + 1, keys.size()):
				var ra: Rect2 = islands[keys[i]] as Rect2
				var rb: Rect2 = islands[keys[j]] as Rect2
				var inter: Rect2 = ra.intersection(rb)
				_check(inter.size.x * inter.size.y <= 1.0,
					"SeedHud.Explore@%dx%d: island overlap %s vs %s" % [res.x, res.y, str(keys[i]), str(keys[j])])

		hud.set_combat_mode(true)
		hud.update_lock_on_target(true, "灰鬃林狼", 42.0, 80.0, "wet", Vector2(res.x * 0.5, res.y * 0.4), true)
		await process_frame
		_audit_visible_tree("SeedHud.Combat@%dx%d" % [res.x, res.y], hud)
		hud.update_lock_on_target(false, "", 0.0, 100.0, "", Vector2.ZERO, false)
		hud.set_combat_mode(false)
		await process_frame

	root.remove_child(hud)
	hud.free()


func _audit_hud_controller() -> void:
	var hud: HudController = HudControllerScript.new()
	root.add_child(hud)
	await process_frame
	for res: Vector2i in DESKTOP_RESOLUTIONS:
		root.size = res
		var root_ctrl: Control = hud.get_node("HudRoot") as Control
		hud.update_interaction_prompt("铁匠铺锻炉", {"interactable_hint": "按 E 交互"})
		await process_frame
		var top_siblings: Array[Node] = []
		for child: Node in root_ctrl.get_children():
			top_siblings.append(child)
		_audit_visible_tree("HudController@%dx%d" % [res.x, res.y], hud, top_siblings)

	root.remove_child(hud)
	hud.free()


func _audit_encounter_hud() -> void:
	var hud: EncounterHud = EncounterHudScene.instantiate() as EncounterHud
	root.add_child(hud)
	var sample_view := {
		"mode": "turn_based",
		"player": {
			"hp": 72.0, "max_hp": 100.0, "shield": 15.0, "max_shield": 50.0,
			"poise": 80.0, "max_poise": 100.0, "ap": 2, "max_ap": 3,
			"stamina": 85, "mana": 45, "statuses": ["wet"], "broken_parts": ["left_arm"],
			"cooldowns": {}, "accuracy_pct": 90, "attack_power": 28, "skill_range_m": 6.0,
		},
		"turn_order": ["hero_warden", "ash_raider_01"],
		"targets": [{
			"id": "ash_raider_01", "name": "ash_raider_01",
			"hp": 54.0, "max_hp": 80.0, "shield": 0.0, "max_shield": 20.0,
			"poise": 40.0, "max_poise": 80.0, "broken_parts": ["right_arm"],
			"distance_m": 3.0, "evasion_pct": 10, "armor": 6,
		}],
		"cast_bar": {"active": true, "skill_name": "ember_bolt", "progress01": 0.45, "interruptible": true},
		"danger_zones": [],
		"party_commands": [],
	}

	for res: Vector2i in DESKTOP_RESOLUTIONS:
		root.size = res
		var root_ctrl: Control = hud.get_node("RootControl") as Control
		await process_frame
		var panels: Array[Node] = []
		for ch: Node in root_ctrl.get_children():
			panels.append(ch)
		_audit_visible_tree("EncounterHud.Idle@%dx%d" % [res.x, res.y], root_ctrl, panels)

		hud.present(sample_view, {"target_id": "ash_raider_01", "skill_id": "slash"})
		await process_frame
		_audit_visible_tree("EncounterHud.Active@%dx%d" % [res.x, res.y], root_ctrl, panels)

		var action_row := hud.get_node("RootControl/ActionBarPanel/ActionBox/ActionSlotsRow") as HBoxContainer
		var action_btns: Array[Control] = []
		for b: Node in action_row.get_children():
			if b is Control:
				action_btns.append(b as Control)
		_audit_matched_row_heights("EncounterHud.Actions@%dx%d" % [res.x, res.y], action_btns)

	root.remove_child(hud)
	hud.free()


func _audit_journal_and_dialogue() -> void:
	var journal: JournalController = JournalScene.instantiate() as JournalController
	root.add_child(journal)
	journal.bind_player({"player_id": "player_audit_01"})
	journal.discover_entry({
		"quest_id": "q_harbor_audit",
		"title_key": "quest.harbor_cargo.title",
		"region_key": "quest.harbor_cargo.region",
	}, "board_notice", 10)
	journal.accept_quest("q_harbor_audit", 10)
	journal.track_quest("q_harbor_audit")

	var dlg: DialogueView = journal.get_node("RootControl/DialogueView") as DialogueView
	dlg.present_dialogue(
		"harbor_guard",
		"harbor_guard",
		"dialogue.fallback.greeting",
		[],
		[
			{"choice_id": "accept", "label_key": "dialogue.choice.accept"},
			{"choice_id": "leave", "label_key": "dialogue.choice.leave"},
		]
	)

	for res: Vector2i in DESKTOP_RESOLUTIONS:
		root.size = res
		await process_frame
		var j_panel: Control = journal.get_node("RootControl/JournalPanel") as Control
		_audit_visible_tree("JournalPanel@%dx%d" % [res.x, res.y], j_panel)
		_audit_visible_tree("DialogueView@%dx%d" % [res.x, res.y], dlg)
		_audit_visible_tree("Journal+DialogueOverlap@%dx%d" % [res.x, res.y], j_panel, [j_panel, dlg])

		var action_row := j_panel.get_node("JournalVBox/ActionRow") as HBoxContainer
		var action_btns: Array[Control] = []
		for c: Node in action_row.get_children():
			if c is Control:
				action_btns.append(c as Control)
		_audit_matched_row_heights("Journal.ActionRow@%dx%d" % [res.x, res.y], action_btns)

		var choices_row := dlg.get_node("DialogueVBox/ChoicesRow") as HBoxContainer
		var choice_btns: Array[Control] = []
		for c: Node in choices_row.get_children():
			if c is Control:
				choice_btns.append(c as Control)
		_audit_matched_row_heights("DialogueView.Choices@%dx%d" % [res.x, res.y], choice_btns)

	root.remove_child(journal)
	journal.free()


func _audit_save_slots() -> void:
	var slots: SaveSlots = SaveSlotsScript.new()
	slots.save_dir = "user://tmp_ui_audit_saves"
	root.add_child(slots)
	var stage_res: Dictionary = slots.stage_save("slot_01", {
		"character_label": "铜砧盾矮人",
		"district_label": "水磨坊",
		"sim_tick": 240,
	})
	_check(bool(stage_res.get("ok", false)), "SaveSlots stage_save should succeed for audit")
	slots.activate("slot_01")

	var panel: PanelContainer = slots.build_slot_list_panel(["slot_01", "slot_02", "slot_03"])
	panel.position = Vector2(24.0, 24.0)
	panel.size = Vector2(560.0, 320.0)
	root.add_child(panel)
	await process_frame

	_audit_visible_tree("SaveSlotsPanel", panel)
	var cards: Array[Node] = []
	for child: Node in panel.get_node("SaveSlotsStack").get_children():
		if child is PanelContainer:
			cards.append(child)
	_audit_visible_tree("SaveSlotsCards", panel, cards)

	# Verify zero technical jargon leaked in SaveSlots cards.
	for entry: Dictionary in PlayerTheme.visible_copy(panel):
		var txt: String = str(entry["text"])
		_check(not txt.contains("SEED_SLOT"), "SaveSlots UI must not leak SEED_SLOT magic")
		_check(not txt.contains("schema"), "SaveSlots UI must not leak schema metadata")
		_check(not txt.contains("sha256"), "SaveSlots UI must not leak sha256 digest")

	root.remove_child(panel)
	panel.free()
	root.remove_child(slots)
	slots.free()

	# Clean up temporary audit files.
	var abs_dir: String = ProjectSettings.globalize_path("user://tmp_ui_audit_saves")
	var da := DirAccess.open(abs_dir)
	if da != null:
		da.list_dir_begin()
		var fname: String = da.get_next()
		while not fname.is_empty():
			if not da.current_is_dir():
				DirAccess.remove_absolute(abs_dir.path_join(fname))
			fname = da.get_next()
		da.list_dir_end()
		DirAccess.remove_absolute(abs_dir)


func _audit_world_map() -> void:
	var atlas: Control = WorldMapScript.new()
	root.add_child(atlas)
	atlas.configure_atlas({
		"bounds": [-500.0, -500.0, 500.0, 500.0],
		"sites": [
			{"id": "capital_greyharbor", "name": "灰帆自由港", "kind": "capital", "biome_id": "coastal_bay", "x": 0.0, "z": 0.0, "elevation_m": 12.0},
			{"id": "town_caravan_crossing", "name": "商道渡口", "kind": "town", "biome_id": "wildflower_meadow", "x": 180.0, "z": -140.0, "elevation_m": 44.0},
		],
		"belts": [],
		"rivers": [],
		"roads": [],
	})
	var districts: Array[Dictionary] = [
		{"id": "hydro_mill", "name": "水磨坊", "subtitle": "水力磨坊台地", "pos": Vector3(-318.0, 34.0, -482.0)},
	]
	atlas.configure_districts(districts)
	atlas.open_atlas()

	for res: Vector2i in DESKTOP_RESOLUTIONS:
		atlas.size = Vector2(minf(float(res.x) - 80.0, 1100.0), minf(float(res.y) - 80.0, 640.0))
		await process_frame
		_audit_visible_tree("SeedWorldMap@%dx%d" % [res.x, res.y], atlas)
		var picker: OptionButton = atlas.find_child("AtlasPlacePicker", true, false) as OptionButton
		var mark_btn: Button = atlas.find_child("AtlasWaypointButton", true, false) as Button
		_audit_matched_row_heights("SeedWorldMap.Controls@%dx%d" % [res.x, res.y], [picker, mark_btn])

	root.remove_child(atlas)
	atlas.free()


func _audit_physics_hud() -> void:
	var hud: PhysicsHud = PhysicsHudScript.new()
	root.add_child(hud)
	hud.update_telemetry({
		"measured_ledger_water_mg": 10000,
		"solver_estimated_water_mg": 9625,
		"waterwheel_omega_rad_s": 2.45,
		"waterwheel_signed_work_j": 128.5,
		"quality_tier": "High",
		"pending_jobs": 2,
		"active_particles": 48,
		"active_voices": 4,
		"save_revision": 7,
	})
	await process_frame
	_check(hud.get_residual_label_text().contains("-375"), "PhysicsHud must preserve exact signed negative residual")
	_audit_visible_tree("PhysicsHud", hud)

	root.remove_child(hud)
	hud.free()
