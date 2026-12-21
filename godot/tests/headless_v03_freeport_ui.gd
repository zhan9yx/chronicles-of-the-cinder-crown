extends SceneTree

## Headless verification suite for V03-EFG:
## Unifies LaunchMenu, live SeedHud, and all SeedGamePanels [I/C/M/J/K/F1] + Tomas Dialogue Folio
## onto the approved Freeport at Sundown (a8125030) design system.
##
## Strictly headless (ZERO desktop windows):
##   godot --headless --path godot --script res://tests/headless_v03_freeport_ui.gd
##
## Verifies:
## 1. Exact Freeport at Sundown tokens across LaunchMenu, SeedHud, and SeedGamePanels
## 2. Full-bleed res://assets/ui/freeport.webp key art loads cleanly + CrownMark + zero debug clutter
## 3. Zero blur shaders, zero ' \u00b7 ' (space-middot-space), zero Unicode emoji, zero '[Esc]' close text
## 4. Circular 40x40 '×' close medallions on SeedGamePanels & NPC Dialogue Folio
## 5. Hotbar slot 5 = pickaxe (矿镐) & q_hydro_mill / legacy quest text accuracy
## 6. 5 resolutions (1280x720, 1440x900, 1920x1080, 2560x1440, 1600x900) x 3 UI scales (0.85, 1.0, 1.25)
##    = 15 combinations with ZERO overlapping HUD islands and ZERO overflowing/clipped controls
## 7. Full compatibility with get_hud_snapshot(), hotkeys, and strict 0 orphan node leaks.

const LAUNCH_MENU_SCENE: PackedScene = preload("res://scenes/launch_menu.tscn")

const TEST_RESOLUTIONS: Array[Vector2i] = [
	Vector2i(1280, 720),
	Vector2i(1440, 900),
	Vector2i(1920, 1080),
	Vector2i(2560, 1440),
	Vector2i(1600, 900),
]
const TEST_SCALES: Array[float] = [0.85, 1.0, 1.25]
const PANEL_IDS: Array[String] = ["inventory", "character", "map", "journal", "workshop", "help"]

var _failures: Array[String] = []
var _checks_passed: int = 0
var _orphan_baseline: int = 0
var _phase: int = 0
var _matrix_idx: int = 0
var _matrix_pairs: Array[Dictionary] = []
var _sub_wait: int = 0
var _panel_idx: int = 0

var _vp: SubViewport = null
var _menu: LaunchMenu = null
var _hud: SeedHud = null
var _panels: SeedGamePanels = null


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _process(_delta: float) -> bool:
	if _phase == 0:
		_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
		for res: Vector2i in TEST_RESOLUTIONS:
			for sc: float in TEST_SCALES:
				_matrix_pairs.append({"res": res, "scale": sc})
		_setup_test_viewport()
		_phase = 1
		return false

	if _phase == 1:
		# Allow 1 frame for initial _ready + Control layout settlement
		_phase = 2
		return false

	if _phase == 2:
		_test_source_hygiene_and_assets()
		_test_launch_menu_tokens_and_contracts()
		_test_seed_hud_tokens_hotbar_and_snapshot()
		_test_game_panels_tokens_and_warm_paper_spreads()
		_phase = 3
		_matrix_idx = 0
		_sub_wait = 0
		return false

	if _phase == 3:
		if _matrix_idx >= _matrix_pairs.size():
			_phase = 4
			return false
		var entry: Dictionary = _matrix_pairs[_matrix_idx]
		var res: Vector2i = entry["res"] as Vector2i
		var sc: float = float(entry["scale"])
		var logical_w: int = int(round(float(res.x) / sc))
		var logical_h: int = int(round(float(res.y) / sc))
		if _sub_wait == 0:
			_apply_matrix_viewport(logical_w, logical_h, res, sc)
			_panel_idx = 0
			_sub_wait = 1
			return false
		if _sub_wait == 1:
			# Verify LaunchMenu + 5 HUD Islands + Tomas Dialogue Folio after 1 frame of real layout
			_verify_matrix_launch_and_hud(res, sc, Vector2(float(logical_w), float(logical_h)))
			_hud.open_panel(PANEL_IDS[0])
			_panels.set_viewport_bounds(Vector2(float(logical_w), float(logical_h)))
			_sub_wait = 2
			return false
		if _sub_wait == 2:
			# Verify active panel after 1 frame of real Container sorting, then advance to next panel
			var pid: String = PANEL_IDS[_panel_idx]
			_verify_matrix_panel(pid, res, sc, Vector2(float(logical_w), float(logical_h)))
			_panel_idx += 1
			if _panel_idx < PANEL_IDS.size():
				_hud.open_panel(PANEL_IDS[_panel_idx])
				_panels.set_viewport_bounds(Vector2(float(logical_w), float(logical_h)))
				return false
			_hud.close_panels()
			_matrix_idx += 1
			_sub_wait = 0
			return false

	if _phase == 4:
		_cleanup_and_finish()
		_phase = 5
		return true

	return false


func _setup_test_viewport() -> void:
	_vp = SubViewport.new()
	_vp.name = "V03FreeportLayoutViewport"
	_vp.render_target_update_mode = SubViewport.UPDATE_DISABLED
	_vp.size = Vector2i(1280, 720)
	root.add_child(_vp)

	_menu = LAUNCH_MENU_SCENE.instantiate() as LaunchMenu
	_menu.name = "LaunchMenu"
	_vp.add_child(_menu)

	_hud = SeedHud.new()
	_hud.name = "SeedHud"
	_vp.add_child(_hud)
	_panels = _hud.get_game_panels()

	# Populate realistic rich stress-test content (long Chinese quests, 3+ buffs, Tomas dialogue)
	_hud.update_header("水磨坊", "第1日 17:45", "落日晴朗", false)
	_hud.update_vitals(82.0, 100.0, 68.0, 100.0, 91.0, 100.0)
	_hud.update_environment_and_buffs("灰帆港水磨坊台地", 19.5, "落日晴朗", [
		{"id": "well_fed", "label": "热麦饼饱腹", "remaining_s": 140.0, "color": Color("#5fa87c")},
		{"id": "blade_quenched", "label": "水淬锋芒+20%", "remaining_s": -1.0, "color": Color("#ffcf8c")},
		{"id": "river_mist", "label": "水渠润泽", "remaining_s": 14.0, "color": Color("#4a9eb8")},
	])
	_hud.update_telemetry(60, "High", "SeedRuntimeNode", "水轮 3.1 rad/s", 16.5)
	_hud.set_active_hotbar_slot(5)
	_hud.update_interaction_prompt("蓝石水渠石槽", {"formatted_prompt": "[E] 倾倒橡木水桶清水至蓝石水渠石槽"})
	_hud.update_compass(32.0, Vector3(-324.0, 34.0, -468.0))
	_hud.update_minimap(Vector3(-324.0, 34.0, -468.0), 32.0, "hydro_mill")
	_hud.update_journal([
		{
			"id": "q_hydro_mill",
			"title": "重启灰帆港水磨坊主水轮并交付首批精磨面粉",
			"detail": "前往北侧水渠开启水闸 [G] 令水流冲转主水轮做功磨粉，并携橡木水桶 [2] 接满清水倒入蓝石水槽后回报监工托马斯",
			"completed": false,
		},
		{
			"id": "q_wilds_hunt",
			"title": "巡查林缘古道并演练元素与矿镐作业",
			"detail": "在城外荒野或广场使用长剑 [1] 或水/火/冰术 [3/4/5] 击退目标",
			"completed": false,
		},
		{
			"id": "q_capital_tour",
			"title": "勘察灰帆港六大城区驿站与码头货栈",
			"detail": "按 [M] 开启灰帆舆图巡行港湾码头、下城集市与公会台地",
			"completed": true,
		},
	], ["tick=840 sluice=open wheel_work=180J flour_milled=2"])
	_hud.update_macro_and_society_journal(
		{"chapter_title_zh": "第一章 灰帆水脉", "day": 1, "warfront_status": {"stance": "稳固", "frontier_pressure_pm": 18, "supply_stock": 140}, "companion_party": {"party_size": 2, "formation": "前卫", "tactic_order": "随行"}, "deepwell_status": {"current_floor": 1}},
		{"mill_guild": {"name_zh": "磨坊公会", "standing": 35, "tier_zh": "友善"}, "anvil_guild": {"name_zh": "铜砧铁匠会", "standing": 20, "tier_zh": "中立"}},
		[{"headline_zh": "水磨坊主闸重开，今夕面粉成色极佳", "confidence": 0.92}]
	)
	_hud.update_inventory({
		"copper": 145,
		"flour_sacks": 3,
		"water_vials": 4,
		"hearth_bread": 2,
		"iron_ingots": 3,
		"iron_ore": 6,
		"timber": 8,
		"herbs": 5,
		"venison": 2,
		"ember_shards": 2,
		"frost_crystals": 1,
	}, 20)
	_hud.configure_playable_races(_menu.get_playable_races(), "race_morningstar_human")


func _test_source_hygiene_and_assets() -> void:
	# 1. Exact copied freeport.webp must exist and match src/title/freeport.webp
	_check(FileAccess.file_exists("res://assets/ui/freeport.webp"), "godot/assets/ui/freeport.webp missing")
	var webp_bytes: PackedByteArray = FileAccess.get_file_as_bytes("res://assets/ui/freeport.webp")
	_check(webp_bytes.size() > 100000, "freeport.webp appears empty or truncated (%d bytes)" % webp_bytes.size())

	# 2. Check all 3 authored UI scripts for zero ' \u00b7 ', zero emoji, zero blur shaders
	var scripts_to_audit: Array[String] = [
		"res://scripts/launch_menu.gd",
		"res://scripts/seed_hud.gd",
		"res://scripts/seed_game_panels.gd",
	]
	for spath: String in scripts_to_audit:
		var src: String = FileAccess.get_file_as_string(spath)
		_check(not src.is_empty(), "Failed to read script for hygiene audit: " + spath)
		# Check for literal space-middot-space outside the sanitizer string literal
		var stripped_sanitizer: String = src.replace('raw.replace(" \\u00b7 ", "\\u00b7")', "")
		_check(not stripped_sanitizer.contains(" \u00b7 "), "Found forbidden space-middot-space in " + spath)
		var lower_src: String = src.to_lower()
		_check(not lower_src.contains("backdrop_filter") and not lower_src.contains("gaussian_blur") and not lower_src.contains("shadermaterial"), "Found forbidden blur shader reference in " + spath)
		_check(not _contains_unicode_emoji(src), "Found forbidden Unicode emoji in " + spath)

	# 3. Runtime tree audit: zero ShaderMaterial blur, zero '[Esc]' close text, zero ' \u00b7 ', zero emoji
	var tree_issues: Array[String] = []
	_audit_node_tree(_vp, tree_issues)
	_check(tree_issues.is_empty(), "Runtime UI hygiene/blur violations: " + str(tree_issues))


func _test_launch_menu_tokens_and_contracts() -> void:
	var meta: Dictionary = _menu.get_freeport_ui_metadata()
	_check(str(meta.get("theme_id", "")) == "freeport_at_sundown_a8125030", "LaunchMenu theme_id mismatch")
	_check(bool(meta.get("key_art_loaded", false)), "LaunchMenu failed to load res://assets/ui/freeport.webp texture")
	_check(bool(meta.get("crown_emblem_mounted", false)), "LaunchMenu missing CrownMarkEmblem")
	_check(bool(meta.get("diagnostics_hidden_by_default", false)), "LaunchMenu DiagnosticsPanel must be hidden by default (zero debug clutter)")
	_check(int(meta.get("blur_shader_count", -1)) == 0, "LaunchMenu reported nonzero blur_shader_count")

	var title_lbl: Label = _menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/TitleLabel") as Label
	_check(title_lbl != null and title_lbl.text == "烬冠之门", "LaunchMenu title must be exact '烬冠之门'")

	var menu_panel: PanelContainer = _menu.get_node_or_null("CenterContainer/MenuPanel") as PanelContainer
	_check(menu_panel != null and menu_panel.get_theme_stylebox("panel") is StyleBoxEmpty, "LaunchMenu MenuPanel must be frameless (StyleBoxEmpty)")
	var new_btn: Button = _menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/NewGameButton") as Button
	_check(new_btn != null and new_btn.text == "新的开始", "LaunchMenu new-game blade must be '新的开始'")
	if new_btn != null:
		var blade_style: StyleBox = new_btn.get_theme_stylebox("normal")
		_check(blade_style is StyleBoxEmpty or blade_style is StyleBoxTexture, "LaunchMenu blade must use frameless empty or terracotta gradient style")
		var blade_ink: Color = new_btn.get_theme_color("font_color")
		_check(blade_ink.is_equal_approx(Color("#e4e8db")) or blade_ink.is_equal_approx(Color("#fff4d9")), "LaunchMenu blade ink must be #e4e8db or active salt #fff4d9")
	var cont_btn: Button = _menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/LoadGameButton") as Button
	_check(cont_btn != null and cont_btn.text == "继续旅途", "LaunchMenu first blade must be '继续旅途'")
	if cont_btn != null:
		_check(cont_btn.get_theme_stylebox("normal") is StyleBoxTexture, "LaunchMenu active blade must use terracotta gradient StyleBoxTexture")
		_check(cont_btn.get_theme_color("font_color").is_equal_approx(Color("#fff4d9")), "LaunchMenu active blade ink must be salt #fff4d9")

	# Preserve wp_301a / live_desktop_playable_e2e contracts
	_check(_menu.get_diagnostics_text().contains("Godot"), "LaunchMenu.get_diagnostics_text() must still report Godot version")
	_check(_menu.get_world_seed() == 20261221, "LaunchMenu default world seed must be 20261221")
	var race_opt: OptionButton = _menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/MainActions/RaceSelectRow/RaceOption") as OptionButton
	_check(race_opt != null and race_opt.item_count == 6, "LaunchMenu must expose 6 playable races")
	var mp: CheckButton = _menu.get_node_or_null("CenterContainer/MenuPanel/RootLayout/SettingsPanel/MultiplayerToggle") as CheckButton
	_check(mp != null and not mp.button_pressed, "LaunchMenu MultiplayerToggle must default off")


func _test_seed_hud_tokens_hotbar_and_snapshot() -> void:
	var meta: Dictionary = _hud.get_freeport_ui_metadata()
	_check(str(meta.get("theme_id", "")) == "freeport_at_sundown_a8125030", "SeedHud theme_id mismatch")
	_check(_hud._quest_objectives_label != null and _hud._quest_objectives_label.autowrap_mode == TextServer.AUTOWRAP_WORD_SMART, "Quest tracker must use AUTOWRAP_WORD_SMART")
	_check((meta.get("dialogue_close_medallion_size", Vector2.ZERO) as Vector2) == Vector2(40.0, 40.0), "Dialogue folio close medallion must be 40x40")
	_check(int(meta.get("blur_shader_count", -1)) == 0, "SeedHud reported nonzero blur_shader_count")

	# Verify vital bar exact colors (#c94a34 HP, #8de1cf verdigris Stamina, #4a9eb8 Mana)
	var hp_fill: StyleBoxFlat = _hud._hp_bar.get_theme_stylebox("fill") as StyleBoxFlat
	var st_fill: StyleBoxFlat = _hud._stamina_bar.get_theme_stylebox("fill") as StyleBoxFlat
	var mp_fill: StyleBoxFlat = _hud._mana_bar.get_theme_stylebox("fill") as StyleBoxFlat
	_check(hp_fill != null and hp_fill.bg_color.is_equal_approx(Color("#c94a34")), "HP bar fill must be vermilion #c94a34")
	_check(st_fill != null and st_fill.bg_color.is_equal_approx(Color("#8de1cf")), "Stamina bar fill must be verdigris #8de1cf")
	_check(mp_fill != null and mp_fill.bg_color.is_equal_approx(Color("#4a9eb8")), "Mana bar fill must be #4a9eb8")

	# Verify Quest Tracker warm-paper style & legacy slot-5 text sanitization
	var q_style: StyleBoxFlat = _hud._quest_tracker_panel.get_theme_stylebox("panel") as StyleBoxFlat
	_check(q_style != null and q_style.bg_color.is_equal_approx(Color("#f1e6ca")), "Quest tracker folio must use warm paper #f1e6ca")
	_check(_hud._quest_objectives_label.get_theme_color("font_color").is_equal_approx(Color("#213338")), "Quest tracker text must use #213338 ink")
	_check(not _hud._quest_objectives_label.text.contains("冰术"), "Quest tracker must sanitize legacy slot-5 ice spell reference")

	# Verify active hotbar slot border = #ff855e vermilion & slot 5 = pickaxe (矿镐)
	_hud.set_active_hotbar_slot(5)
	var slot5_style: StyleBoxFlat = _hud._hotbar_panels[4].get_theme_stylebox("panel") as StyleBoxFlat
	_check(slot5_style != null and slot5_style.border_color.is_equal_approx(Color("#ff855e")), "Active hotbar slot border must be #ff855e")
	var snap: Dictionary = _hud.get_hud_snapshot()
	var hb_slots: Array = (snap.get("hotbar", {}) as Dictionary).get("slots", []) as Array
	_check(hb_slots.size() == 9, "Hotbar must expose 9 slots")
	if hb_slots.size() == 9:
		var s5: Dictionary = hb_slots[4] as Dictionary
		_check(str(s5.get("id", "")) == "pickaxe" and str(s5.get("short_zh", "")) == "矿镐", "Slot 5 must be pickaxe/矿镐 (got %s)" % str(s5))
		var s9: Dictionary = hb_slots[8] as Dictionary
		_check(str(s9.get("id", "")) == "bow" and str(s9.get("short_zh", "")) == "长弓", "Slot 9 must be bow/长弓 (got %s)" % str(s9))

	# Verify all 7 HUD snapshot sections
	for sec: String in ["compass", "minimap", "quest_tracker", "vitals_and_buffs", "hotbar", "reticle_and_notifications", "panels"]:
		_check(snap.has(sec) and not (snap[sec] as Dictionary).is_empty(), "get_hud_snapshot missing section: " + sec)

	# Verify Tomas Warm-Paper Dialogue Folio
	_hud.open_npc_dialogue({
		"npc_id": "npc_miller_tomas",
		"name_zh": "磨坊监工托马斯",
		"role": "miller",
		"faction_zh": "磨坊公会",
		"faction_tier_zh": "友善",
		"shift_label_zh": "日落轮班",
		"dialogue_line": "水闸刚才卡住了主水轮的进水口。请先往北开启水闸让磨盘恢复做功，再用橡木水桶提一桶清水倒入蓝石水槽，磨出新面粉后交给我结算报酬。",
		"choices": [
			{"id": "accept_mill", "label_zh": "接下重启水磨坊委托"},
			{"id": "ask_sluice", "label_zh": "询问水闸与石槽方位"},
			{"id": "trade_flour", "label_zh": "查看面粉与麦饼市价"},
			{"id": "leave", "label_zh": "告辞去查看水轮"},
		],
	})
	_check(_hud.is_npc_dialogue_open() and _hud.get_dialogue_choice_count() == 4, "Tomas dialogue bar must open with 4 choices")
	var dlg_s: StyleBoxFlat = _hud._dialogue_panel.get_theme_stylebox("panel") as StyleBoxFlat
	_check(dlg_s != null and dlg_s.bg_color.is_equal_approx(Color("#0c222cf7")), "Tomas OTS dialogue bar must use dark deep-teal #0c222cf7")
	_check(dlg_s != null and dlg_s.border_width_left == 3 and dlg_s.border_color.is_equal_approx(Color("#ff855e")), "Tomas OTS dialogue bar must have 3px flame #ff855e left border")
	_check(bool(_hud.get_freeport_ui_metadata().get("dialogue_portrait_loaded", false)), "Tomas OTS dialogue bar must load speaker WebP portrait")
	_check(_hud._dialogue_close_btn != null and _hud._dialogue_close_btn.text == "×" and not _hud._dialogue_close_btn.text.contains("Esc"), "Dialogue close button must be pure '×' with zero '[Esc]'")


func _test_game_panels_tokens_and_warm_paper_spreads() -> void:
	_check(_panels != null, "SeedHud must host SeedGamePanels")
	if _panels == null:
		return
	var pmeta: Dictionary = _panels.get_freeport_ui_metadata()
	_check(str(pmeta.get("theme_id", "")) == "freeport_at_sundown_a8125030", "SeedGamePanels theme_id mismatch")
	_check((pmeta.get("close_button_size", Vector2.ZERO) as Vector2) == Vector2(40.0, 40.0), "SeedGamePanels close medallion must be 40x40")
	_check(str(pmeta.get("close_button_text", "")) == "×", "SeedGamePanels close medallion text must be pure '×'")

	# Open Journal [J] and verify dual warm-paper pages (#f1e6ca / #e7d9b8) + vermilion active tab (#943826)
	_hud.open_panel("journal")
	var j_tab: Button = _panels._tab_buttons.get("journal", null) as Button
	_check(j_tab != null, "Missing journal spine tab")
	if j_tab != null:
		var j_tab_s: StyleBoxFlat = j_tab.get_theme_stylebox("normal") as StyleBoxFlat
		_check(j_tab_s != null and j_tab_s.bg_color.is_equal_approx(Color("#943826")), "Active spine tab must use vermilion #943826")
	var lp_s: StyleBoxFlat = _panels._journal_left_page.get_theme_stylebox("panel") as StyleBoxFlat
	var rp_s: StyleBoxFlat = _panels._journal_right_page.get_theme_stylebox("panel") as StyleBoxFlat
	_check(lp_s != null and lp_s.bg_color.is_equal_approx(Color("#f1e6ca")), "Journal left page must use warm paper #f1e6ca")
	_check(rp_s != null and rp_s.bg_color.is_equal_approx(Color("#e7d9b8")), "Journal right facing page must use warm paper #e7d9b8")
	_check(_panels._journal_text.get_theme_color("font_color").is_equal_approx(Color("#213338")), "Journal text must use #213338 ink")

	# Open Workshop [K] and verify warm-paper recipe folio
	_hud.open_panel("workshop")
	var ws_s: StyleBoxFlat = _panels._workshop_paper_folio.get_theme_stylebox("panel") as StyleBoxFlat
	_check(ws_s != null and ws_s.bg_color.is_equal_approx(Color("#f1e6ca")), "Workshop recipe folio must use warm paper #f1e6ca")

	# Verify zero '[Esc]' text in any panel header or button across all 6 panels
	for pid: String in PANEL_IDS:
		_hud.open_panel(pid)
		_check(not _panels._panel_title_label.text.contains("Esc"), "Panel title for %s must not contain '[Esc]' waste text" % pid)
	_hud.close_panels()


func _apply_matrix_viewport(logical_w: int, logical_h: int, raw_res: Vector2i, ui_scale: float) -> void:
	_vp.size = Vector2i(logical_w, logical_h)
	_menu.size = Vector2(float(logical_w), float(logical_h))
	_menu.set_ui_scale(ui_scale)
	_hud.set_ui_scale(ui_scale, Vector2(float(raw_res.x), float(raw_res.y)))
	_hud.close_panels()
	# Keep Tomas dialogue open on half the checks or check explicitly during verification


func _verify_matrix_launch_and_hud(raw_res: Vector2i, ui_scale: float, vp_sz: Vector2) -> void:
	var tag: String = "%dx%d@%.2fx (logical %.0fx%.0f)" % [raw_res.x, raw_res.y, ui_scale, vp_sz.x, vp_sz.y]
	var eps: float = 2.0

	# 1. Verify LaunchMenu fits strictly inside viewport bounds with zero overlapping visible buttons
	_menu.visible = true
	var mpanel: PanelContainer = _menu.menu_panel
	_check(mpanel != null, "LaunchMenu MenuPanel missing @ " + tag)
	if mpanel != null:
		var mrect: Rect2 = mpanel.get_global_rect()
		_check(_rect_within_viewport(mrect, vp_sz, eps), "LaunchMenu MenuPanel overflows viewport @ %s: rect=%s" % [tag, str(mrect)])
		var act_box: VBoxContainer = _menu.main_actions
		if act_box != null:
			var prev_end_y: float = -1.0
			for child: Node in act_box.get_children():
				if child is Control and (child as Control).visible:
					var cr: Rect2 = (child as Control).get_global_rect()
					_check(_rect_within_viewport(cr, vp_sz, eps), "LaunchMenu control %s overflows viewport @ %s: %s" % [child.name, tag, str(cr)])
					if prev_end_y > 0.0:
						_check(cr.position.y >= prev_end_y - 1.0, "LaunchMenu control %s overlaps previous sibling @ %s" % [child.name, tag])
					prev_end_y = cr.end.y

	# 2. Verify all 9 restored live SeedHud exploration islands stay strictly inside viewport, <=14% coverage & ZERO pairwise overlaps
	_hud.close_panels()
	_hud.close_npc_dialogue()
	_hud.reflow_for_viewport(vp_sz)
	var islands: Dictionary = _hud.get_hud_island_rects()
	var island_names: Array[String] = [
		"party_rail",
		"rank_chip",
		"season_capsule",
		"top_right_bar",
		"realm_pill",
		"minimap",
		"location_pin",
		"action_dock",
		"dice_log",
	]
	_check(not islands.has("init_ribbon"), "Top-center initiative ribbon must stay hidden in exploration @ " + tag)
	var cov_ratio: float = _hud.compute_visible_coverage_ratio(vp_sz)
	_check(cov_ratio <= 0.140, "HUD coverage %.3f > 0.140 @ %s" % [cov_ratio, tag])
	for iname: String in island_names:
		_check(islands.has(iname), "Missing HUD island %s @ %s" % [iname, tag])
		if islands.has(iname):
			var r: Rect2 = islands[iname] as Rect2
			_check(r.size.x > 40.0 and r.size.y > 20.0, "Collapsed HUD island %s @ %s: %s" % [iname, tag, str(r)])
			_check(_rect_within_viewport(r, vp_sz, eps), "HUD island %s overflows viewport @ %s: rect=%s" % [iname, tag, str(r)])

	for i: int in range(island_names.size()):
		for j: int in range(i + 1, island_names.size()):
			var a_name: String = island_names[i]
			var b_name: String = island_names[j]
			if islands.has(a_name) and islands.has(b_name):
				var ra: Rect2 = islands[a_name] as Rect2
				var rb: Rect2 = islands[b_name] as Rect2
				_check(not ra.intersects(rb), "HUD islands %s and %s OVERLAP @ %s: %s vs %s" % [a_name, b_name, tag, str(ra), str(rb)])

	# Quest tracker text height vs container height check (zero clipping!)
	if _hud._quest_tracker_panel != null and _hud._quest_objectives_label != null:
		var qrect: Rect2 = _hud._quest_tracker_panel.get_rect()
		var qmin_y: float = _hud._quest_tracker_panel.get_combined_minimum_size().y
		_check(qrect.size.y >= qmin_y - 1.5, "Quest tracker clipped below minimum wrapped height @ %s (h=%.1f < min=%.1f)" % [tag, qrect.size.y, qmin_y])

	# 3. Verify Tomas Dialogue Folio fits cleanly inside viewport without overflowing
	_hud.open_npc_dialogue({
		"npc_id": "npc_miller_tomas",
		"name_zh": "磨坊监工托马斯",
		"faction_zh": "磨坊公会",
		"faction_tier_zh": "友善",
		"dialogue_line": "水闸与蓝石水槽皆已备妥，请开启水闸让水车做功并提水注满石槽。",
		"choices": [
			{"id": "c1", "label_zh": "接取水磨坊委托"},
			{"id": "c2", "label_zh": "询问水渠方位"},
			{"id": "c3", "label_zh": "交易面粉补给"},
		],
	})
	_hud.reflow_for_viewport(vp_sz)
	var drect: Rect2 = _hud._dialogue_panel.get_rect()
	_check(_rect_within_viewport(drect, vp_sz, eps), "Dialogue folio overflows viewport @ %s: %s" % [tag, str(drect)])
	_hud.close_npc_dialogue()


func _verify_matrix_panel(pid: String, raw_res: Vector2i, ui_scale: float, vp_sz: Vector2) -> void:
	var tag: String = "%dx%d@%.2fx (logical %.0fx%.0f)" % [raw_res.x, raw_res.y, ui_scale, vp_sz.x, vp_sz.y]
	var eps: float = 2.0
	var mrect: Rect2 = _panels.get_modal_rect()
	_check(_rect_within_viewport(mrect, vp_sz, eps), "Panel %s modal overflows viewport @ %s: %s" % [pid, tag, str(mrect)])
	if _panels._spine_panel != null and _panels._stage_panel != null:
		var s_r: Rect2 = _panels._spine_panel.get_global_rect()
		var c_r: Rect2 = _panels._stage_panel.get_global_rect()
		_check(not s_r.intersects(c_r), "Panel %s spine and stage overlap @ %s: %s vs %s" % [pid, tag, str(s_r), str(c_r)])
	if _panels._close_btn != null:
		var cb_r: Rect2 = _panels._close_btn.get_global_rect()
		_check(cb_r.size.x >= 39.5 and cb_r.size.y >= 39.5, "Close medallion shrunk below 40x40 in %s @ %s" % [pid, tag])
		_check(_rect_within_rect(cb_r, mrect, 2.0), "Close medallion escaped modal bounds in %s @ %s" % [pid, tag])
	if pid == "journal" and _panels._journal_left_page != null and _panels._journal_right_page != null:
		var lr: Rect2 = _panels._journal_left_page.get_global_rect()
		var rr: Rect2 = _panels._journal_right_page.get_global_rect()
		_check(not lr.intersects(rr), "Journal dual warm-paper pages overlap @ %s: %s vs %s" % [tag, str(lr), str(rr)])
	var active_root: Control = _panels.get_active_panel_root()
	if active_root != null:
		var h_overflows: Array[String] = []
		_check_horizontal_containment(active_root, mrect, eps, h_overflows)
		_check(h_overflows.is_empty(), "Panel %s horizontal overflow @ %s: %s" % [pid, tag, str(h_overflows)])


func _rect_within_viewport(r: Rect2, vp_sz: Vector2, eps: float) -> bool:
	return r.position.x >= -eps and r.position.y >= -eps and r.end.x <= vp_sz.x + eps and r.end.y <= vp_sz.y + eps


func _rect_within_rect(inner: Rect2, outer: Rect2, eps: float) -> bool:
	return inner.position.x >= outer.position.x - eps and inner.position.y >= outer.position.y - eps and inner.end.x <= outer.end.x + eps and inner.end.y <= outer.end.y + eps


func _check_horizontal_containment(node: Node, container_rect: Rect2, eps: float, out_errs: Array[String]) -> void:
	if node is Control:
		var ctrl: Control = node as Control
		if not ctrl.visible:
			return
		var gr: Rect2 = ctrl.get_global_rect()
		if gr.size.x > 0.5:
			if gr.position.x < container_rect.position.x - eps or gr.end.x > container_rect.end.x + eps:
				out_errs.append("%s(x=%.1f..%.1f vs %.1f..%.1f)" % [ctrl.name, gr.position.x, gr.end.x, container_rect.position.x, container_rect.end.x])
	for child: Node in node.get_children():
		_check_horizontal_containment(child, container_rect, eps, out_errs)


func _audit_node_tree(node: Node, out_issues: Array[String]) -> void:
	if node is CanvasItem:
		var mat: Material = (node as CanvasItem).material
		if mat is ShaderMaterial:
			var sm: ShaderMaterial = mat as ShaderMaterial
			if sm.shader != null and sm.shader.code.to_lower().contains("blur"):
				out_issues.append("blur_shader_on:" + str(node.name))
	if node is Button:
		var btxt: String = (node as Button).text
		if btxt.contains("[Esc]") or btxt.contains("Esc 关闭"):
			out_issues.append("esc_text_on_button:" + str(node.name) + "=" + btxt)
		if btxt.contains(" \u00b7 ") or _contains_unicode_emoji(btxt):
			out_issues.append("hygiene_on_button:" + str(node.name))
	elif node is Label:
		var ltxt: String = (node as Label).text
		if ltxt.contains("[Esc]") or ltxt.contains("Esc 关闭"):
			out_issues.append("esc_text_on_label:" + str(node.name) + "=" + ltxt)
		if ltxt.contains(" \u00b7 ") or _contains_unicode_emoji(ltxt):
			out_issues.append("hygiene_on_label:" + str(node.name))
	for child: Node in node.get_children():
		_audit_node_tree(child, out_issues)


func _find_child_by_name(node: Node, target_name: String) -> Node:
	if node.name == target_name:
		return node
	for child: Node in node.get_children():
		var found: Node = _find_child_by_name(child, target_name)
		if found != null:
			return found
	return null


func _contains_unicode_emoji(txt: String) -> bool:
	for i: int in range(txt.length()):
		var cp: int = txt.unicode_at(i)
		if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x26FF) or (cp >= 0x2700 and cp <= 0x27BF):
			return true
	return false


func _cleanup_and_finish() -> void:
	if _vp != null and is_instance_valid(_vp):
		if _vp.get_parent() != null:
			_vp.get_parent().remove_child(_vp)
		_vp.free()
	_vp = null
	_menu = null
	_hud = null
	_panels = null

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after cleanup" % leaked)

	if _failures.is_empty():
		print("PASS headless_v03_freeport_ui checks=%d matrix=%d leaks=%d" % [_checks_passed, _matrix_pairs.size(), leaked])
		quit(0)
	else:
		printerr("FAIL headless_v03_freeport_ui failures=%d passed=%d" % [_failures.size(), _checks_passed])
		quit(1)
