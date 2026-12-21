extends SceneTree

## V05 Historical Freeport at Sundown UI 1:1 Parity Verification Suite
## Runs 100% under `godot --headless --path godot --script res://tests/test_v05_ui_historical_parity.gd`.
## Verifies:
##   1. Baked art exports (48 WebP portraits + 756 micro-voxel atlas sprites) via SeedAtlasIconHelper.
##   2. Frameless editorial LaunchMenu (5 blades, zero card box, collapsible drawer, zero debug text).
##   3. Live SeedHud (top-left portrait rail, empty top-center sky in explore, combat ribbon in combat,
##      circular minimap, unified 9-slot AtlasTexture bottom dock, dark deep-teal OTS dialogue bar,
##      <= 14% explore coverage, 0 overlaps, 0 overflows across viewports x scales).
##   4. Bound-folio SeedGamePanels (left vertical spine without [I]/[C]/[M] brackets, freeport.webp
##      omen banner, dual separated warm-parchment journal cards, AtlasTexture inventory/equip icons).
##   5. Zero forbidden debug copy on default UI, zero spaced middle-dot / emoji / blur violations, 0 orphan leaks.

const LAUNCH_MENU_SCENE_PATH := "res://scenes/launch_menu.tscn"
const SEED_HUD_SCRIPT := preload("res://scripts/seed_hud.gd")

const FORBIDDEN_DEFAULT_DEBUG_STRINGS: Array[String] = [
	"60 FPS",
	"316 精雕",
	"0 Thrash",
	"Rust 权威",
	"0 J 守恒",
	"0 模糊滤镜",
	"Vertical Slice",
]

const DESKTOP_VIEWPORTS: Array[Vector2] = [
	Vector2(1280, 720),
	Vector2(1280, 800),
	Vector2(1440, 900),
	Vector2(1920, 1080),
	Vector2(2560, 1440),
]

const UI_SCALES: Array[float] = [0.85, 1.0, 1.25]

var _passed: int = 0
var _failed: int = 0
var _errors: Array[String] = []


func _check(cond: bool, label: String, detail: String = "") -> void:
	if cond:
		_passed += 1
	else:
		_failed += 1
		var msg := "FAIL: %s%s" % [label, (" -> " + detail) if not detail.is_empty() else ""]
		_errors.append(msg)
		push_error("[V05-PARITY] " + msg)


func _collect_visible_texts(node: Node, out: Array[String]) -> void:
	if node is CanvasItem and not (node as CanvasItem).visible:
		return
	if node is Label:
		var t: String = (node as Label).text.strip_edges()
		if not t.is_empty():
			out.append(t)
	elif node is Button:
		var bt: String = (node as Button).text.strip_edges()
		if not bt.is_empty():
			out.append(bt)
	elif node is RichTextLabel:
		var rt: String = (node as RichTextLabel).get_parsed_text().strip_edges()
		if not rt.is_empty():
			out.append(rt)
	for child: Node in node.get_children():
		_collect_visible_texts(child, out)


func _collect_texture_rects(node: Node, out: Array[TextureRect]) -> void:
	if node is TextureRect:
		out.append(node as TextureRect)
	for child: Node in node.get_children():
		_collect_texture_rects(child, out)


func _collect_atlas_texture_rects(node: Node, out: Array[TextureRect]) -> void:
	if node is TextureRect:
		var tr: TextureRect = node as TextureRect
		if tr.texture is AtlasTexture:
			out.append(tr)
	for child: Node in node.get_children():
		_collect_atlas_texture_rects(child, out)


func _assert_no_debug_strings(root_node: Node, context_tag: String) -> void:
	var texts: Array[String] = []
	_collect_visible_texts(root_node, texts)
	var joined := "\n".join(texts)
	var hits: Array[String] = []
	for bad: String in FORBIDDEN_DEFAULT_DEBUG_STRINGS:
		if joined.contains(bad):
			hits.append(bad)
	_check(hits.is_empty(), "%s zero default debug strings" % context_tag, "found=%s" % str(hits))


func _rect_overlaps(a: Rect2, b: Rect2, tol: float = 1.5) -> bool:
	return (
		a.position.x + tol < b.end.x
		and a.end.x - tol > b.position.x
		and a.position.y + tol < b.end.y
		and a.end.y - tol > b.position.y
	)


func _verify_assets_and_helper() -> void:
	var p_count: int = SeedAtlasIconHelper.get_portrait_count()
	_check(p_count == 48, "portrait manifest count == 48", "got=%d" % p_count)

	var all_ids: PackedStringArray = SeedAtlasIconHelper.get_all_portrait_ids()
	var loaded_ok: int = 0
	for pid: String in all_ids:
		var tex: Texture2D = SeedAtlasIconHelper.get_portrait_texture(pid)
		if tex != null and tex.get_width() > 0 and tex.get_height() > 0:
			loaded_ok += 1
	_check(loaded_ok == all_ids.size() and loaded_ok == 48, "all 48 WebP portraits load cleanly", "loaded=%d/%d" % [loaded_ok, all_ids.size()])

	var sprite_count: int = SeedAtlasIconHelper.get_atlas_sprite_count()
	_check(sprite_count == 756, "atlas sprite manifest count == 756", "got=%d" % sprite_count)

	var test_aliases: Array[String] = [
		"sword", "bucket", "water_staff", "fire_staff", "pickaxe",
		"ration", "lantern", "map", "bow", "bandage", "hotpot",
		"warhammer", "dice", "hourglass", "mount", "shield", "torch",
	]
	var alias_ok: int = 0
	for alias: String in test_aliases:
		var at: AtlasTexture = SeedAtlasIconHelper.get_item_icon(alias)
		if at != null and at.atlas != null and at.region.size.x > 0.0 and at.region.size.y > 0.0:
			alias_ok += 1
	_check(alias_ok == test_aliases.size(), "all %d hotbar/UI atlas aliases resolve valid AtlasTexture" % test_aliases.size(), "ok=%d" % alias_ok)


func _verify_launch_menu() -> void:
	var packed: PackedScene = load(LAUNCH_MENU_SCENE_PATH) as PackedScene
	_check(packed != null, "launch_menu.tscn loads")
	if packed == null:
		return
	var menu: Control = packed.instantiate() as Control
	get_root().add_child(menu)
	await process_frame
	await process_frame

	var meta: Dictionary = menu.call("get_freeport_ui_metadata")
	_check(bool(meta.get("frameless_title", false)), "LaunchMenu is frameless (no bordered card box)")
	_check(bool(meta.get("key_art_loaded", false)), "LaunchMenu loaded freeport.webp key art")
	_check(bool(meta.get("crown_emblem_mounted", false)), "LaunchMenu mounted CrownMarkEmblem")

	var menu_panel: PanelContainer = menu.get_node_or_null("CenterContainer/MenuPanel") as PanelContainer
	_check(menu_panel != null, "MenuPanel node exists at canonical path")
	if menu_panel != null:
		var sb: StyleBox = menu_panel.get_theme_stylebox("panel")
		_check(sb is StyleBoxEmpty, "MenuPanel uses StyleBoxEmpty (frameless)", "got=%s" % (sb.get_class() if sb != null else "null"))

	var blades: PackedStringArray = menu.call("get_title_blade_labels")
	var expected_blades: Array[String] = ["继续旅途", "新的开始", "读取存档", "多人联机", "设置"]
	var blades_match := blades.size() == expected_blades.size()
	if blades_match:
		for i: int in range(expected_blades.size()):
			if blades[i] != expected_blades[i]:
				blades_match = false
				break
	_check(blades_match, "LaunchMenu has exact 5 historical serif blades", "got=%s" % str(blades))

	# Race/Seed selectors hidden by default on main Title, revealed when drawer opens
	var race_row: Control = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow") as Control
	var seed_row: Control = menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/WorldSeedRow") as Control
	_check(race_row != null and not race_row.visible, "RaceSelectRow collapsed by default on Title")
	_check(seed_row != null and not seed_row.visible, "WorldSeedRow collapsed by default on Title")

	_assert_no_debug_strings(menu, "LaunchMenu(default)")

	# Toggle drawer open and closed cleanly
	menu.call("set_new_game_drawer_open", true)
	await process_frame
	_check(race_row != null and race_row.visible and seed_row != null and seed_row.visible, "New Game drawer reveals Race & Seed selectors")
	menu.call("set_new_game_drawer_open", false)
	await process_frame

	# Responsive check across viewports and scales
	var menu_fit_ok := true
	var menu_fit_detail := ""
	for vp: Vector2 in DESKTOP_VIEWPORTS:
		for sc: float in UI_SCALES:
			var logical_vp := vp / sc
			menu.set_size(logical_vp)
			menu.call("set_ui_scale", sc)
			await process_frame
			if menu_panel != null:
				var r := menu_panel.get_global_rect()
				if r.end.x > logical_vp.x + 2.0 or r.end.y > logical_vp.y + 4.0:
					menu_fit_ok = false
					menu_fit_detail = "vp=%s sc=%.2f panel=%s" % [str(vp), sc, str(r)]
					break
		if not menu_fit_ok:
			break
	_check(menu_fit_ok, "LaunchMenu fits cleanly across desktop viewports x scales", menu_fit_detail)

	menu.queue_free()
	await process_frame
	await process_frame


func _verify_seed_hud_and_panels() -> void:
	var hud: CanvasLayer = SEED_HUD_SCRIPT.new() as CanvasLayer
	get_root().add_child(hud)
	await process_frame
	await process_frame

	var meta: Dictionary = hud.call("get_freeport_ui_metadata")
	_check(int(meta.get("party_portrait_count", 0)) >= 3, "Top-left party rail loaded >= 3 real WebP portraits", "got=%s" % str(meta.get("party_portrait_count")))
	_check(bool(meta.get("leader_portrait_loaded", false)), "Bottom-center leader bust WebP loaded")
	_check(int(meta.get("hotbar_slot_count", 0)) == 9, "Unified bottom dock has 9 hotbar slots", "got=%s" % str(meta.get("hotbar_slot_count")))
	_check(int(meta.get("hotbar_atlas_icon_count", 0)) == 9, "All 9 hotbar slots display real AtlasTexture micro-voxel sprites", "got=%s" % str(meta.get("hotbar_atlas_icon_count")))
	_check(bool(meta.get("top_center_empty_in_explore", false)), "Top-center sky is EMPTY in Explore mode (zero Skyrim compass)")
	_check(bool(meta.get("circular_minimap", false)), "Top-right minimap is circular parchment dial")
	_check(not bool(hud.call("is_debug_telemetry_visible")), "FPS/debug telemetry hidden by default")

	# Verify [F3] debug telemetry toggle works cleanly and restores hidden state
	hud.call("set_debug_telemetry_visible", true)
	_check(bool(hud.call("is_debug_telemetry_visible")), "F3 debug telemetry toggles ON")
	hud.call("set_debug_telemetry_visible", false)
	_check(not bool(hud.call("is_debug_telemetry_visible")), "F3 debug telemetry toggles OFF")

	_assert_no_debug_strings(hud, "SeedHud(explore_default)")

	# Viewport x scale matrix in Explore mode: <= 14% coverage, 0 overlaps, 0 viewport overflow
	var matrix_ok := true
	var max_cov: float = 0.0
	var matrix_err := ""
	for vp: Vector2 in DESKTOP_VIEWPORTS:
		for sc: float in UI_SCALES:
			var logical_vp := vp / sc
			hud.call("set_ui_scale", sc, vp)
			hud.call("reflow_for_viewport", logical_vp)
			await process_frame
			var rects: Dictionary = hud.call("get_hud_island_rects")
			var cov: float = float(hud.call("compute_visible_coverage_ratio", logical_vp))
			if cov > max_cov:
				max_cov = cov
			if cov > 0.140:
				matrix_ok = false
				matrix_err = "coverage %.3f > 0.140 at vp=%s sc=%.2f (logical=%s)" % [cov, str(vp), sc, str(logical_vp)]
				break
			var keys: Array = rects.keys()
			for i: int in range(keys.size()):
				var ka: String = str(keys[i])
				var ra: Rect2 = rects[ka] as Rect2
				if ra.position.x < -2.0 or ra.position.y < -2.0 or ra.end.x > logical_vp.x + 2.0 or ra.end.y > logical_vp.y + 2.0:
					matrix_ok = false
					matrix_err = "island '%s' overflow %s outside %s (vp=%s sc=%.2f)" % [ka, str(ra), str(logical_vp), str(vp), sc]
					break
				for j: int in range(i + 1, keys.size()):
					var kb: String = str(keys[j])
					var rb: Rect2 = rects[kb] as Rect2
					if _rect_overlaps(ra, rb):
						matrix_ok = false
						matrix_err = "overlap '%s' %s vs '%s' %s (vp=%s sc=%.2f)" % [ka, str(ra), kb, str(rb), str(vp), sc]
						break
				if not matrix_ok:
					break
			if not matrix_ok:
				break
		if not matrix_ok:
			break
	_check(matrix_ok, "Explore HUD 0 overlaps, 0 overflows, <=14.0%% coverage across %d viewport x scale combos (max=%.1f%%)" % [DESKTOP_VIEWPORTS.size() * UI_SCALES.size(), max_cov * 100.0], matrix_err)

	# Verify standard 1.0x scale strictly <= 14.0% across all 5 desktop viewports
	var cov_1x_ok := true
	var cov_1x_max: float = 0.0
	for vp: Vector2 in DESKTOP_VIEWPORTS:
		hud.call("set_ui_scale", 1.0, vp)
		hud.call("reflow_for_viewport", vp)
		await process_frame
		var c1: float = float(hud.call("compute_visible_coverage_ratio", vp))
		if c1 > cov_1x_max:
			cov_1x_max = c1
		if c1 > 0.14:
			cov_1x_ok = false
	_check(cov_1x_ok, "Explore HUD coverage <= 14.0%% at 1.0x across all desktop viewports (max=%.1f%%)" % (cov_1x_max * 100.0))

	# Verify Combat mode shows Top-Center Initiative Ribbon & circular End Turn medallion
	hud.call("set_ui_scale", 1.0, Vector2(1280, 720))
	hud.call("set_combat_mode", true)
	hud.call("reflow_for_viewport", Vector2(1280, 720))
	await process_frame
	var combat_rects: Dictionary = hud.call("get_hud_island_rects")
	_check(combat_rects.has("init_ribbon"), "Combat mode reveals Top-Center Initiative Turn Ribbon", "keys=%s" % str(combat_rects.keys()))
	var combat_overlap := false
	var ckeys: Array = combat_rects.keys()
	for i: int in range(ckeys.size()):
		for j: int in range(i + 1, ckeys.size()):
			if _rect_overlaps(combat_rects[ckeys[i]] as Rect2, combat_rects[ckeys[j]] as Rect2):
				combat_overlap = true
	_check(not combat_overlap, "Combat mode has 0 HUD island overlaps at 1280x720")
	hud.call("set_combat_mode", false)
	await process_frame

	# Verify OTS Dialogue Bar (dialogue.css parity: dark deep-teal, 3px flame left border, WebP portrait, circular x)
	hud.call("show_dialogue", {
		"npc_id": "npc_miller_tomas",
		"name_zh": "磨坊总监托马斯",
		"role_zh": "铁砧工匠会·灰帆港水磨坊",
		"demeanor_zh": "沉稳",
		"greeting": "引水渠主闸运转平稳，蓝石石槽清泉已满，请检阅工单。",
		"choices": ["交付精磨面粉", "打听水磨坊近况", "暂别"],
	})
	hud.call("reflow_for_viewport", Vector2(1280, 720))
	await process_frame
	_check(bool(hud.call("is_npc_dialogue_open")), "OTS dialogue bar opens via show_dialogue()")
	var dlg_meta: Dictionary = hud.call("get_freeport_ui_metadata")
	_check(bool(dlg_meta.get("dialogue_dark_teal_ots", false)), "OTS dialogue uses dark deep-teal plate with 3px flame left border")
	_check(bool(dlg_meta.get("dialogue_portrait_loaded", false)), "OTS dialogue loaded speaker WebP portrait")
	_assert_no_debug_strings(hud, "SeedHud(dialogue_open)")
	hud.call("close_npc_dialogue")
	await process_frame

	# Verify Bound-Folio SeedGamePanels (05_journal.png & 06_roster.png parity)
	var panels: Node = hud.call("get_game_panels")
	_check(panels != null, "SeedGamePanels attached to SeedHud")
	if panels != null:
		panels.call("set_viewport_bounds", Vector2(1280, 720))
		panels.call("open_panel", "journal")
		await process_frame
		var p_meta: Dictionary = panels.call("get_freeport_ui_metadata")
		_check(str(p_meta.get("spine_bg_hex", "")).to_lower() == "091c25" and str(p_meta.get("active_tab_hex", "")).to_lower() == "943826", "SeedGamePanels has Freeport dark-teal left vertical spine + terracotta active tab", "got=%s" % str(p_meta))
		_check(bool(p_meta.get("omen_banner_mounted", false)), "SeedGamePanels mounted freeport.webp omen banner")
		_check(str(p_meta.get("journal_left_paper_hex", "")).to_lower() == "f1e6ca" and str(p_meta.get("journal_right_paper_hex", "")).to_lower() == "e7d9b8", "Journal renders dual separated warm-parchment cards (#f1e6ca & #e7d9b8)")

		var tab_labels: PackedStringArray = panels.call("get_spine_tab_labels")
		var has_bracket := false
		for lbl: String in tab_labels:
			if lbl.contains("[") or lbl.contains("]"):
				has_bracket = true
		_check(tab_labels.size() >= 3 and not has_bracket, "Left spine chapter tabs have ZERO [I]/[C]/[M] bracket clutter", "tabs=%s" % str(tab_labels))

		var close_btn: Button = panels.call("get_close_button")
		_check(close_btn != null and close_btn.text == "×", "Folio close button is circular '×' (no [Esc])", "got=%s" % (close_btn.text if close_btn != null else "null"))
		_assert_no_debug_strings(panels, "SeedGamePanels(journal)")

		# Verify Inventory & Character panels bind real AtlasTextures & portraits
		panels.call("open_panel", "inventory")
		await process_frame
		var inv_atlases: Array[TextureRect] = []
		_collect_atlas_texture_rects(panels, inv_atlases)
		_check(inv_atlases.size() >= 4, "Inventory & Equipment panels render real AtlasTexture micro-voxel sprites", "count=%d" % inv_atlases.size())

		panels.call("open_panel", "character")
		await process_frame
		_assert_no_debug_strings(panels, "SeedGamePanels(character)")

		# Responsive modal bounds check across all desktop viewports
		var modal_ok := true
		for vp: Vector2 in DESKTOP_VIEWPORTS:
			panels.call("set_viewport_bounds", vp)
			await process_frame
			var mr: Rect2 = panels.call("get_modal_rect")
			if mr.position.x < -1.0 or mr.position.y < -1.0 or mr.end.x > vp.x + 1.0 or mr.end.y > vp.y + 1.0:
				modal_ok = false
		_check(modal_ok, "Bound-Folio modal fits cleanly within all desktop viewports")
		panels.call("close_panels")
		await process_frame

	hud.queue_free()
	await process_frame
	await process_frame


func _verify_source_hygiene() -> void:
	var files: Array[String] = [
		"res://scripts/atlas_icon_helper.gd",
		"res://scripts/launch_menu.gd",
		"res://scripts/seed_hud.gd",
		"res://scripts/seed_game_panels.gd",
	]
	var bad_dot := " \u00b7 "
	var hygiene_issues: Array[String] = []
	for p: String in files:
		var txt: String = FileAccess.get_file_as_string(p)
		if txt.contains(bad_dot):
			hygiene_issues.append("%s contains spaced middle-dot" % p)
		if txt.to_lower().contains("backdrop-filter") or txt.contains("hint_screen_texture") or txt.contains("ShaderMaterial"):
			hygiene_issues.append("%s uses blur/shader" % p)
	_check(hygiene_issues.is_empty(), "GDScript UI files pass character hygiene & zero-blur check", str(hygiene_issues))


func _initialize() -> void:
	call_deferred("_run_suite")


func _run_suite() -> void:
	var baseline_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	_verify_assets_and_helper()
	await _verify_launch_menu()
	await _verify_seed_hud_and_panels()
	_verify_source_hygiene()

	SeedAtlasIconHelper.clear_cache()
	await process_frame
	await process_frame
	await process_frame

	var end_orphans: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leak_delta: int = maxi(0, end_orphans - baseline_orphans)
	_check(leak_delta == 0, "Zero orphan node leaks", "baseline=%d end=%d delta=%d" % [baseline_orphans, end_orphans, leak_delta])

	print("[V05-PARITY] SUMMARY passed=%d failed=%d orphan_delta=%d" % [_passed, _failed, leak_delta])
	if _failed > 0:
		for e: String in _errors:
			print("[V05-PARITY] " + e)
		quit(1)
	else:
		quit(0)
