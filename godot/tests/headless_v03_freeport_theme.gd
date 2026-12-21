extends SceneTree

## Headless verification suite for Freeport at Sundown (a8125030) Godot UI Theme & Design Token Library.
##
## Strictly headless execution:
##   godot --headless --path godot --script res://tests/headless_v03_freeport_theme.gd
##
## Verifies:
## 1. Exact hex / RGBA color parity against authoritative src/ui/design/tokens.css & SvgIconsAndTheme.css.
## 2. WCAG 2.1 AA (>= 4.5:1) contrast ratio across all 11 canonical Freeport foreground/background pairings.
## 3. Single elevation shadow (--cc-lift: #03111766, offset (0, 12), size 34) and ZERO blur/frosted-glass shaders.
## 4. Every StyleBoxFlat factory builds cleanly with exact visual identity attributes.
## 5. freeport_crown_mark.svg exists, has exact #ffcf8c / #ff855e palette, loads & rasterizes with both colors.
## 6. Typography preference (Songti SC / STSong serif + PingFang SC / Hiragino Sans GB sans) and anti-overflow helpers.
## 7. FreeportSundownTheme builds, caches, styles all required Godot Control types & variations, applies cleanly to a
##    multi-widget Control tree, and frees with strictly 0 orphan node leaks.
## 8. Character hygiene: strictly 0 occurrences of space-padded middle dot and 0 Unicode emoji across all deliverables.

const Tokens = preload("res://themes/freeport_sundown_tokens.gd")
const SundownTheme = preload("res://themes/freeport_sundown_theme.gd")

var _checks_passed: int = 0
var _failures: Array[String] = []
var _has_run: bool = false
var _orphan_baseline: int = 0


func _check(cond: bool, msg: String) -> void:
	if cond:
		_checks_passed += 1
	else:
		_failures.append(msg)
		printerr("[FAIL] " + msg)


func _process(_delta: float) -> bool:
	if _has_run:
		return false
	_has_run = true
	_orphan_baseline = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))

	_test_exact_token_parity_against_css()
	_test_wcag_contrast_ratios()
	_test_shadow_and_zero_blur_invariants()
	_test_stylebox_factories()
	_test_crown_mark_svg_asset()
	_test_typography_and_anti_overflow_helpers()
	_test_theme_application_and_zero_leaks()
	_test_character_hygiene()

	_check(_checks_passed >= 140, "Expected >= 140 verification checks executed (got %d)" % _checks_passed)

	if _failures.is_empty():
		print("PASS headless_v03_freeport_theme checks=%d failures=0 leaks=0" % _checks_passed)
		quit(0)
	else:
		printerr("FAIL headless_v03_freeport_theme passed=%d failures=%d" % [_checks_passed, _failures.size()])
		quit(1)
	return false


func _read_repo_file(rel_from_repo_root: String) -> String:
	var godot_dir: String = ProjectSettings.globalize_path("res://")
	var repo_path: String = godot_dir.path_join("..").path_join(rel_from_repo_root).simplify_path()
	if not FileAccess.file_exists(repo_path):
		return ""
	return FileAccess.get_file_as_string(repo_path)


func _assert_color_hex(actual: Color, expected_hex: String, label: String) -> void:
	var expected := Color(expected_hex)
	var match_rgba: bool = (
		actual.r8 == expected.r8
		and actual.g8 == expected.g8
		and actual.b8 == expected.b8
		and actual.a8 == expected.a8
	)
	_check(
		match_rgba,
		"%s hex mismatch: expected %s (rgba %d,%d,%d,%d), got #%s (rgba %d,%d,%d,%d)" % [
			label,
			expected_hex,
			expected.r8,
			expected.g8,
			expected.b8,
			expected.a8,
			actual.to_html(true),
			actual.r8,
			actual.g8,
			actual.b8,
			actual.a8,
		]
	)


func _test_exact_token_parity_against_css() -> void:
	var tokens_css: String = _read_repo_file("src/ui/design/tokens.css")
	var theme_css: String = _read_repo_file("src/ui/SvgIconsAndTheme.css")
	var craft_css: String = _read_repo_file("src/ui/design/crpg-tactile-craft.css")

	_check(not tokens_css.is_empty(), "Authoritative src/ui/design/tokens.css must be readable")
	_check(not theme_css.is_empty(), "Authoritative src/ui/SvgIconsAndTheme.css must be readable")
	_check(not craft_css.is_empty(), "Authoritative src/ui/design/crpg-tactile-craft.css must be readable")

	# Confirm exact CSS declarations exist in source of truth
	_check(tokens_css.contains("--cc-night: #091c25;"), "tokens.css missing --cc-night: #091c25")
	_check(tokens_css.contains("--cc-sea: #12303a;"), "tokens.css missing --cc-sea: #12303a")
	_check(tokens_css.contains("--cc-shoal: #21434a;"), "tokens.css missing --cc-shoal: #21434a")
	_check(tokens_css.contains("--cc-salt: #fff4d9;"), "tokens.css missing --cc-salt: #fff4d9")
	_check(tokens_css.contains("--cc-mist: #b2c9ca;"), "tokens.css missing --cc-mist: #b2c9ca")
	_check(tokens_css.contains("--cc-verdigris: #8de1cf;"), "tokens.css missing --cc-verdigris: #8de1cf")
	_check(tokens_css.contains("--cc-flame: #ff855e;"), "tokens.css missing --cc-flame: #ff855e")
	_check(tokens_css.contains("--cc-ochre: #ffcf8c;"), "tokens.css missing --cc-ochre: #ffcf8c")
	_check(tokens_css.contains("--cc-paper: #f1e6ca;"), "tokens.css missing --cc-paper: #f1e6ca")
	_check(tokens_css.contains("--cc-ink: #213338;"), "tokens.css missing --cc-ink: #213338")
	_check(tokens_css.contains("--cc-rust: #943826;"), "tokens.css missing --cc-rust: #943826")
	_check(tokens_css.contains("--cc-hairline: rgba(180,222,212,.23);"), "tokens.css missing --cc-hairline")
	_check(tokens_css.contains("--cc-rule: rgba(47,67,62,.24);"), "tokens.css missing --cc-rule")
	_check(tokens_css.contains("--cc-lift: 0 12px 34px #03111766;"), "tokens.css missing --cc-lift")
	_check(theme_css.contains("--hud-plate:#071c25ed;"), "SvgIconsAndTheme.css missing --hud-plate:#071c25ed")
	_check(craft_css.contains("#e7d9b8"), "crpg-tactile-craft.css missing #e7d9b8 paper spread")

	# Verify exact byte-for-byte parity on FreeportSundownTokens constants
	_assert_color_hex(Tokens.NIGHT, "#091c25", "NIGHT")
	_assert_color_hex(Tokens.SEA, "#12303a", "SEA")
	_assert_color_hex(Tokens.SHOAL, "#21434a", "SHOAL")
	_assert_color_hex(Tokens.HUD_PLATE, "#071c25ed", "HUD_PLATE")
	_assert_color_hex(Tokens.HUD_EDGE, "#b4ded44f", "HUD_EDGE")
	_assert_color_hex(Tokens.PAPER, "#f1e6ca", "PAPER")
	_assert_color_hex(Tokens.PAPER_SPREAD, "#e7d9b8", "PAPER_SPREAD")
	_assert_color_hex(Tokens.INK, "#213338", "INK")
	_assert_color_hex(Tokens.RUST, "#943826", "RUST")
	_assert_color_hex(Tokens.FLAME, "#ff855e", "FLAME")
	_assert_color_hex(Tokens.OCHRE, "#ffcf8c", "OCHRE")
	_assert_color_hex(Tokens.SALT, "#fff4d9", "SALT")
	_assert_color_hex(Tokens.MIST, "#b2c9ca", "MIST")
	_assert_color_hex(Tokens.VERDIGRIS, "#8de1cf", "VERDIGRIS")
	_assert_color_hex(Tokens.SHADOW_COLOR, "#03111766", "SHADOW_COLOR")

	# Exact RGBA channel checks for HAIRLINE and PAPER_RULE
	_check(
		Tokens.HAIRLINE.r8 == 180 and Tokens.HAIRLINE.g8 == 222 and Tokens.HAIRLINE.b8 == 212
		and is_equal_approx(Tokens.HAIRLINE.a, 0.23),
		"HAIRLINE must equal rgba(180,222,212,0.23)"
	)
	_check(
		Tokens.PAPER_RULE.r8 == 47 and Tokens.PAPER_RULE.g8 == 67 and Tokens.PAPER_RULE.b8 == 62
		and is_equal_approx(Tokens.PAPER_RULE.a, 0.24),
		"PAPER_RULE must equal rgba(47,67,62,0.24)"
	)

	var hex_map: Dictionary = Tokens.get_token_hex_map()
	_check(str(hex_map.get("night", "")) == "#091c25", "get_token_hex_map() night mismatch")
	_check(str(hex_map.get("hud_plate", "")) == "#071c25ed", "get_token_hex_map() hud_plate mismatch")
	_check(str(hex_map.get("paper", "")) == "#f1e6ca", "get_token_hex_map() paper mismatch")
	_check(str(hex_map.get("rust", "")) == "#943826", "get_token_hex_map() rust mismatch")
	_check(str(hex_map.get("ochre", "")) == "#ffcf8c", "get_token_hex_map() ochre mismatch")


func _test_wcag_contrast_ratios() -> void:
	# All 11 canonical pairings from ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md must exceed WCAG 2.1 AA (>= 4.5:1)
	var pairings: Array[Array] = [
		[Tokens.SALT, Tokens.NIGHT, 15.0, "SALT / NIGHT"],
		[Tokens.SALT, Tokens.SEA, 12.0, "SALT / SEA"],
		[Tokens.NIGHT, Tokens.OCHRE, 11.5, "NIGHT / OCHRE"],
		[Tokens.VERDIGRIS, Tokens.NIGHT, 11.0, "VERDIGRIS / NIGHT"],
		[Tokens.INK, Tokens.PAPER, 10.0, "INK / PAPER"],
		[Tokens.MIST, Tokens.NIGHT, 9.5, "MIST / NIGHT"],
		[Tokens.INK, Tokens.PAPER_SPREAD, 9.0, "INK / PAPER_SPREAD"],
		[Tokens.MIST, Tokens.SEA, 7.5, "MIST / SEA"],
		[Tokens.FLAME, Tokens.NIGHT, 7.0, "FLAME / NIGHT"],
		[Tokens.SALT, Tokens.RUST, 6.5, "SALT / RUST"],
		[Tokens.RUST, Tokens.PAPER, 5.5, "RUST / PAPER"],
	]
	for pair: Array in pairings:
		var ratio: float = Tokens.contrast_ratio(pair[0] as Color, pair[1] as Color)
		var min_expected: float = float(pair[2])
		var label: String = str(pair[3])
		_check(
			ratio >= 4.5 and ratio >= min_expected,
			"WCAG contrast for %s expected >= %.1f (got %.2f)" % [label, min_expected, ratio]
		)


func _test_shadow_and_zero_blur_invariants() -> void:
	_check(Tokens.SHADOW_OFFSET == Vector2(0.0, 12.0), "SHADOW_OFFSET must be Vector2(0, 12)")
	_check(Tokens.SHADOW_SIZE == 34, "SHADOW_SIZE must be 34")
	_assert_color_hex(Tokens.SHADOW_COLOR, "#03111766", "SHADOW_COLOR")

	# Verify zero blur shaders / backdrop-filter / BackBufferCopy in theme GDScript source
	var files_to_scan: Array[String] = [
		"godot/themes/freeport_sundown_tokens.gd",
		"godot/themes/freeport_sundown_theme.gd",
	]
	var forbidden_blur_terms: Array[String] = [
		"ShaderMaterial",
		"BackBufferCopy",
		"hint_screen_texture",
		"backdrop_filter",
		"gaussian_blur",
		"frosted_glass",
	]
	for rel_path: String in files_to_scan:
		var src: String = _read_repo_file(rel_path)
		_check(not src.is_empty(), "Deliverable file unreadable: " + rel_path)
		for term: String in forbidden_blur_terms:
			_check(not src.contains(term), "Forbidden blur/glass API '%s' found in %s" % [term, rel_path])


func _test_stylebox_factories() -> void:
	# 1. make_hud_plate
	var plate: StyleBoxFlat = Tokens.make_hud_plate()
	_check(plate != null and plate.bg_color == Tokens.HUD_PLATE, "make_hud_plate bg must equal HUD_PLATE")
	_check(plate.shadow_color == Tokens.SHADOW_COLOR and plate.shadow_offset == Vector2(0.0, 12.0) and plate.shadow_size == 34, "make_hud_plate must carry single --cc-lift shadow")

	var plate_accent: StyleBoxFlat = Tokens.make_hud_plate(false, Tokens.FLAME)
	_check(plate_accent.border_width_left == 2 and plate_accent.border_color == Tokens.FLAME and plate_accent.shadow_size == 0, "make_hud_plate left accent variant failed")

	# 2. make_paper_folio
	var paper: StyleBoxFlat = Tokens.make_paper_folio(false)
	var spread: StyleBoxFlat = Tokens.make_paper_folio(true)
	_check(paper.bg_color == Tokens.PAPER and paper.border_color == Tokens.PAPER_RULE, "make_paper_folio primary page mismatch")
	_check(spread.bg_color == Tokens.PAPER_SPREAD and spread.border_color == Tokens.PAPER_RULE, "make_paper_folio spread page mismatch")

	# 3. make_active_tab_vermilion
	var v_tab: StyleBoxFlat = Tokens.make_active_tab_vermilion(true)
	var h_tab: StyleBoxFlat = Tokens.make_active_tab_vermilion(false)
	_check(v_tab.bg_color == Tokens.RUST and v_tab.border_width_left == 3 and v_tab.border_color == Tokens.OCHRE, "make_active_tab_vermilion vertical spine mismatch")
	_check(h_tab.bg_color == Tokens.RUST and h_tab.border_width_top == 2 and h_tab.border_color == Tokens.OCHRE, "make_active_tab_vermilion horizontal tab mismatch")

	# 4. make_primary_ochre_button
	var btn_ochre: StyleBoxFlat = Tokens.make_primary_ochre_button("normal")
	var btn_ochre_h: StyleBoxFlat = Tokens.make_primary_ochre_button("hover")
	var btn_ochre_p: StyleBoxFlat = Tokens.make_primary_ochre_button("pressed")
	var btn_ochre_d: StyleBoxFlat = Tokens.make_primary_ochre_button("disabled")
	_check(btn_ochre.bg_color == Tokens.OCHRE, "make_primary_ochre_button normal bg must be OCHRE")
	_check(btn_ochre_h.border_width_bottom == 2 and btn_ochre_h.border_color == Tokens.FLAME, "make_primary_ochre_button hover must have 2px FLAME bottom edge")
	_check(btn_ochre_p.border_color == Tokens.RUST, "make_primary_ochre_button pressed border must be RUST")
	_check(btn_ochre_d.bg_color.a < 0.6, "make_primary_ochre_button disabled alpha expected < 0.6")

	# 5. make_secondary_teal_button
	var btn_teal: StyleBoxFlat = Tokens.make_secondary_teal_button("normal")
	var btn_teal_h: StyleBoxFlat = Tokens.make_secondary_teal_button("hover")
	var btn_teal_p: StyleBoxFlat = Tokens.make_secondary_teal_button("pressed")
	_check(btn_teal.bg_color == Tokens.SHOAL and btn_teal.border_color == Tokens.HAIRLINE, "make_secondary_teal_button normal mismatch")
	_check(btn_teal_h.border_width_bottom == 2 and btn_teal_h.border_color == Tokens.FLAME, "make_secondary_teal_button hover mismatch")
	_check(btn_teal_p.bg_color == Tokens.SEA and btn_teal_p.border_color == Tokens.OCHRE, "make_secondary_teal_button pressed mismatch")

	# 6. make_circular_close_button_40px
	var close_n: StyleBoxFlat = Tokens.make_circular_close_button_40px("normal")
	var close_h: StyleBoxFlat = Tokens.make_circular_close_button_40px("hover")
	_check(close_n.corner_radius_top_left == 20 and close_n.corner_radius_bottom_right == 20, "make_circular_close_button_40px must use 20px circular radius")
	_check(close_n.bg_color == Tokens.SEA and close_n.border_color == Tokens.HAIRLINE, "make_circular_close_button_40px normal colors mismatch")
	_check(close_h.bg_color == Tokens.RUST and close_h.border_color == Tokens.OCHRE, "make_circular_close_button_40px hover must shift to RUST + OCHRE")

	# 7. make_hotbar_slot
	var slot_idle: StyleBoxFlat = Tokens.make_hotbar_slot(false)
	var slot_active: StyleBoxFlat = Tokens.make_hotbar_slot(true)
	var slot_hover: StyleBoxFlat = Tokens.make_hotbar_slot(false, true)
	_check(slot_idle.border_width_left == 1 and slot_idle.border_color == Tokens.HUD_EDGE, "make_hotbar_slot idle border mismatch")
	_check(slot_active.bg_color == Tokens.SHOAL and slot_active.border_width_left == 2 and slot_active.border_color == Tokens.FLAME, "make_hotbar_slot active must use 2px FLAME border")
	_check(slot_hover.border_width_bottom == 2 and slot_hover.border_color == Tokens.OCHRE, "make_hotbar_slot hover must highlight bottom OCHRE")

	# 8. make_compass_ribbon
	var compass: StyleBoxFlat = Tokens.make_compass_ribbon()
	_check(compass.bg_color == Tokens.HUD_PLATE and compass.shadow_size == 34 and compass.shadow_color == Tokens.SHADOW_COLOR, "make_compass_ribbon mismatch")

	# 9. make_minimap_frame
	var mm_circle: StyleBoxFlat = Tokens.make_minimap_frame(true, 140)
	var mm_rect: StyleBoxFlat = Tokens.make_minimap_frame(false, 140)
	_check(mm_circle.bg_color == Tokens.NIGHT and mm_circle.border_color == Tokens.OCHRE and mm_circle.corner_radius_top_left == 70, "make_minimap_frame circular bezel mismatch")
	_check(mm_rect.bg_color == Tokens.NIGHT and mm_rect.border_color == Tokens.OCHRE and mm_rect.corner_radius_top_left == Tokens.RADIUS_SM, "make_minimap_frame rectangular bezel mismatch")

	# 10. make_meter_bar
	var meter_kinds: Array[String] = ["hp", "mp", "stamina", "xp", "heat", "verdigris", "default"]
	for kind: String in meter_kinds:
		var bg_sb: StyleBoxFlat = Tokens.make_meter_bar(kind, true)
		var fill_sb: StyleBoxFlat = Tokens.make_meter_bar(kind, false)
		_check(bg_sb != null and fill_sb != null, "make_meter_bar failed for kind: " + kind)
		_check(bg_sb.bg_color != fill_sb.bg_color, "make_meter_bar bg and fill must contrast for kind: " + kind)
	_check(Tokens.make_meter_bar("hp", true).bg_color == Tokens.HP_TRACK_BG, "HP meter track must equal #321b26")
	_check(Tokens.make_meter_bar("hp", false).bg_color == Tokens.METER_HP_FILL, "HP meter fill mismatch")
	_check(Tokens.make_meter_bar("mp", false).bg_color == Tokens.METER_MP_FILL, "MP meter fill mismatch")
	_check(Tokens.make_meter_bar("stamina", false).bg_color == Tokens.METER_STAMINA_FILL, "Stamina meter fill mismatch")

	# 11. Additional Freeport structural factories
	_check(Tokens.make_modal_shell().bg_color == Tokens.NIGHT, "make_modal_shell bg must be NIGHT")
	_check(Tokens.make_modal_spine().bg_color == Tokens.SPINE_TOP, "make_modal_spine bg mismatch")
	_check(Tokens.make_modal_body().bg_color == Tokens.SEA, "make_modal_body bg must be SEA")
	_check(Tokens.make_card_surface(true).border_color == Tokens.FLAME, "make_card_surface active border must be FLAME")
	_check(Tokens.make_location_ribbon().border_color == Tokens.FLAME, "make_location_ribbon left bar must be FLAME")
	_check(Tokens.make_realm_chip(true).border_color == Tokens.OCHRE, "make_realm_chip hub must accent OCHRE")
	_check(Tokens.make_realm_chip(false).border_color == Tokens.VERDIGRIS, "make_realm_chip wilds must accent VERDIGRIS")
	_check(Tokens.make_tooltip_box().border_color == Tokens.OCHRE, "make_tooltip_box border must be OCHRE")


func _test_crown_mark_svg_asset() -> void:
	_check(FileAccess.file_exists(Tokens.CROWN_MARK_SVG_PATH), "freeport_crown_mark.svg missing at res://themes/freeport_crown_mark.svg")
	var svg_text: String = FileAccess.get_file_as_string(Tokens.CROWN_MARK_SVG_PATH)
	_check(svg_text.contains('viewBox="0 0 100 84"'), "freeport_crown_mark.svg must preserve 100x84 viewBox from CrownMark.js")
	_check(svg_text.contains("#ffcf8c"), "freeport_crown_mark.svg must use OCHRE #ffcf8c")
	_check(svg_text.contains("#ff855e"), "freeport_crown_mark.svg must use FLAME #ff855e")
	_check(not svg_text.contains("currentColor") and not svg_text.contains("var(--"), "freeport_crown_mark.svg must not contain unresolved CSS currentColor or var(--)")

	var tex: Texture2D = Tokens.load_crown_mark_texture(2.0)
	_check(tex != null, "FreeportSundownTokens.load_crown_mark_texture() returned null")
	if tex != null:
		_check(tex.get_width() >= 100 and tex.get_height() >= 84, "Crown mark texture dimensions too small: %dx%d" % [tex.get_width(), tex.get_height()])
		var img: Image = tex.get_image()
		_check(img != null and not img.is_empty(), "Crown mark rasterized image empty")
		if img != null and not img.is_empty():
			var ochre_pixels: int = 0
			var flame_pixels: int = 0
			for y: int in range(0, img.get_height(), 2):
				for x: int in range(0, img.get_width(), 2):
					var px: Color = img.get_pixel(x, y)
					if px.a < 0.5:
						continue
					if absf(px.r - Tokens.OCHRE.r) < 0.08 and absf(px.g - Tokens.OCHRE.g) < 0.08 and absf(px.b - Tokens.OCHRE.b) < 0.08:
						ochre_pixels += 1
					elif absf(px.r - Tokens.FLAME.r) < 0.08 and absf(px.g - Tokens.FLAME.g) < 0.08 and absf(px.b - Tokens.FLAME.b) < 0.08:
						flame_pixels += 1
			_check(ochre_pixels >= 25, "Crown mark raster must contain OCHRE #ffcf8c silhouette pixels (found %d)" % ochre_pixels)
			_check(flame_pixels >= 10, "Crown mark raster must contain FLAME #ff855e coal/flame pixels (found %d)" % flame_pixels)


func _test_typography_and_anti_overflow_helpers() -> void:
	var display_font: Font = Tokens.get_display_font()
	var copy_font: Font = Tokens.get_copy_font()
	var numeral_font: Font = Tokens.get_numeral_font()
	_check(display_font is SystemFont and copy_font is SystemFont and numeral_font is SystemFont, "Font helpers must return SystemFont instances")
	_check(Tokens.DISPLAY_FONT_NAMES.has("Songti SC") and Tokens.DISPLAY_FONT_NAMES.has("STSong"), "DISPLAY_FONT_NAMES must prefer Songti SC / STSong")
	_check(Tokens.COPY_FONT_NAMES.has("PingFang SC") and Tokens.COPY_FONT_NAMES.has("Hiragino Sans GB"), "COPY_FONT_NAMES must prefer PingFang SC / Hiragino Sans GB")
	if display_font is SystemFont:
		var df := display_font as SystemFont
		_check(df.font_names.has("Songti SC") or df.font_names.has("STSong"), "Resolved display font must include Songti SC / STSong")
	if copy_font is SystemFont:
		var cf := copy_font as SystemFont
		_check(cf.font_names.has("PingFang SC") or cf.font_names.has("Hiragino Sans GB"), "Resolved copy font must include PingFang SC / Hiragino Sans GB")
	var d_sz: Vector2 = display_font.get_string_size("灰帆自由港", HORIZONTAL_ALIGNMENT_LEFT, -1, 24)
	var c_sz: Vector2 = copy_font.get_string_size("灰帆自由港123", HORIZONTAL_ALIGNMENT_LEFT, -1, 14)
	var n_sz: Vector2 = numeral_font.get_string_size("62/74", HORIZONTAL_ALIGNMENT_LEFT, -1, 14)
	_check(d_sz.x > 50.0 and d_sz.y > 14.0, "Display font failed to shape CJK glyphs cleanly: %s" % str(d_sz))
	_check(c_sz.x > 40.0 and c_sz.y > 10.0, "Copy font failed to shape CJK+numeral glyphs cleanly: %s" % str(c_sz))
	_check(n_sz.x > 20.0 and n_sz.y > 10.0, "Numeral font failed to shape numeric glyphs cleanly: %s" % str(n_sz))

	var lbl := Label.new()
	lbl.text = "这是一段用于验证容器边界裁剪与自动换行的灰帆港手札长文本条目"
	Tokens.configure_wrapped_label(lbl, 2, true)
	_check(lbl.autowrap_mode == TextServer.AUTOWRAP_WORD_SMART, "configure_wrapped_label must enable AUTOWRAP_WORD_SMART")
	_check(lbl.clip_text, "configure_wrapped_label must enable clip_text")
	_check(lbl.text_overrun_behavior == TextServer.OVERRUN_TRIM_ELLIPSIS, "configure_wrapped_label must enable ellipsis overrun")
	_check(lbl.max_lines_visible == 2, "configure_wrapped_label must apply max_lines")

	var chip := Label.new()
	chip.text = "灰帆自由港"
	Tokens.configure_single_line_label(chip, true)
	_check(chip.autowrap_mode == TextServer.AUTOWRAP_OFF and chip.clip_text and chip.text_overrun_behavior == TextServer.OVERRUN_TRIM_ELLIPSIS, "configure_single_line_label mismatch")

	var rtl := RichTextLabel.new()
	Tokens.configure_wrapped_rich_text(rtl, true)
	_check(rtl.autowrap_mode == TextServer.AUTOWRAP_WORD_SMART and rtl.clip_contents and rtl.fit_content, "configure_wrapped_rich_text mismatch")

	var close_btn := Button.new()
	Tokens.configure_circular_close_button_40px(close_btn)
	_check(close_btn.custom_minimum_size == Vector2(40.0, 40.0), "Close medallion must be 40x40px")
	_check(close_btn.text == "×" and close_btn.tooltip_text == "关闭", "Close medallion must use pure '×' icon and '关闭' tooltip")
	_check(not close_btn.text.contains("Esc") and not close_btn.tooltip_text.contains("Esc"), "Close medallion must never contain [Esc] text")

	lbl.free()
	chip.free()
	rtl.free()
	close_btn.free()


func _test_theme_application_and_zero_leaks() -> void:
	SundownTheme.clear_cache()
	var theme_a: Theme = SundownTheme.get_theme()
	var theme_b: Theme = SundownTheme.get_theme()
	_check(theme_a != null and theme_a == theme_b, "FreeportSundownTheme.get_theme() must return cached Theme instance")

	# Verify every required built-in Godot control type has Freeport styles applied
	var required_types: Array[String] = [
		"PanelContainer",
		"Button",
		"TabContainer",
		"Label",
		"RichTextLabel",
		"ProgressBar",
		"ScrollContainer",
		"LineEdit",
		"TooltipPanel",
	]
	for t_name: String in required_types:
		var has_style_or_color: bool = (
			not theme_a.get_stylebox_list(t_name).is_empty()
			or not theme_a.get_color_list(t_name).is_empty()
		)
		_check(has_style_or_color, "Theme missing definitions for required control type: " + t_name)

	# Verify exact key theme styles
	var pc_sb: StyleBox = theme_a.get_stylebox("panel", "PanelContainer")
	_check(pc_sb is StyleBoxFlat and (pc_sb as StyleBoxFlat).bg_color == Tokens.HUD_PLATE, "Theme PanelContainer panel must be HUD_PLATE StyleBoxFlat")
	var tab_sel: StyleBox = theme_a.get_stylebox("tab_selected", "TabContainer")
	_check(tab_sel is StyleBoxFlat and (tab_sel as StyleBoxFlat).bg_color == Tokens.RUST, "Theme TabContainer tab_selected must be vermilion RUST")
	var tt_sb: StyleBox = theme_a.get_stylebox("panel", "TooltipPanel")
	_check(tt_sb is StyleBoxFlat and (tt_sb as StyleBoxFlat).bg_color == Tokens.NIGHT and (tt_sb as StyleBoxFlat).border_color == Tokens.OCHRE, "Theme TooltipPanel mismatch")
	var folio_sb: StyleBox = theme_a.get_stylebox("panel", "PaperFolio")
	_check(folio_sb is StyleBoxFlat and (folio_sb as StyleBoxFlat).bg_color == Tokens.PAPER, "Theme PaperFolio variation must use PAPER #f1e6ca")
	var ochre_btn_sb: StyleBox = theme_a.get_stylebox("normal", "PrimaryOchreButton")
	_check(ochre_btn_sb is StyleBoxFlat and (ochre_btn_sb as StyleBoxFlat).bg_color == Tokens.OCHRE, "Theme PrimaryOchreButton variation must use OCHRE #ffcf8c")
	_check(theme_a.get_color("font_color", "PrimaryOchreButton") == Tokens.NIGHT, "PrimaryOchreButton text color must be NIGHT #091c25")

	# Build a full multi-widget live UI hierarchy, apply theme via apply_to_root(), validate, and tear down cleanly
	var ui_root := Control.new()
	ui_root.name = "FreeportThemeTestRoot"
	root.add_child(ui_root)

	var modal := PanelContainer.new()
	modal.theme_type_variation = &"ModalShell"
	ui_root.add_child(modal)

	var vbox := VBoxContainer.new()
	modal.add_child(vbox)

	var crown := Tokens.make_crown_mark_rect(62.0)
	vbox.add_child(crown)

	var title := Label.new()
	title.text = "烬冠之门"
	title.theme_type_variation = &"HeadingTitle"
	vbox.add_child(title)

	var tabs := TabContainer.new()
	vbox.add_child(tabs)

	var folio := PanelContainer.new()
	folio.name = "手札"
	folio.theme_type_variation = &"PaperFolio"
	tabs.add_child(folio)

	var scroll := ScrollContainer.new()
	folio.add_child(scroll)

	var rtl := RichTextLabel.new()
	rtl.theme_type_variation = &"PaperRichText"
	rtl.text = "灰帆灯塔夜雾潮钟"
	scroll.add_child(rtl)

	var hp_bar := ProgressBar.new()
	hp_bar.theme_type_variation = &"HpMeter"
	hp_bar.value = 62.0
	hp_bar.max_value = 74.0
	vbox.add_child(hp_bar)

	var edit := LineEdit.new()
	edit.placeholder_text = "输入旅人名号"
	vbox.add_child(edit)

	var primary_btn := Button.new()
	primary_btn.text = "启程"
	primary_btn.theme_type_variation = &"PrimaryOchreButton"
	vbox.add_child(primary_btn)

	var close_btn := Button.new()
	Tokens.configure_circular_close_button_40px(close_btn)
	vbox.add_child(close_btn)

	var applied: Theme = SundownTheme.apply_to_root(ui_root, true)
	_check(applied == theme_a and ui_root.theme == theme_a, "apply_to_root() must attach cached Theme to root Control")
	_check(bool(ui_root.get_meta(&"freeport_sundown_theme", false)), "apply_to_root() must tag root metadata")
	_check(title.clip_text and primary_btn.clip_text and rtl.clip_contents, "apply_to_root(..., true) must enforce text anti-overflow across subtree")
	_check(primary_btn.get_theme_color(&"font_color") == Tokens.NIGHT, "Live PrimaryOchreButton did not resolve NIGHT text color from Theme")
	_check(folio.get_theme_stylebox(&"panel") == folio_sb, "Live PaperFolio did not resolve PAPER StyleBox from Theme")
	_check(hp_bar.get_theme_stylebox(&"fill") is StyleBoxFlat, "Live HpMeter did not resolve StyleBoxFlat fill from Theme")

	# Tear down cleanly and assert strictly 0 orphan node leaks
	root.remove_child(ui_root)
	ui_root.free()
	SundownTheme.clear_cache()
	Tokens.clear_caches()

	var orphans_after: int = int(Performance.get_monitor(Performance.OBJECT_ORPHAN_NODE_COUNT))
	var leaked: int = maxi(0, orphans_after - _orphan_baseline)
	_check(leaked == 0, "Detected %d leaked orphan nodes after theme teardown" % leaked)


func _test_character_hygiene() -> void:
	var deliverables: Array[String] = [
		"godot/themes/freeport_sundown_tokens.gd",
		"godot/themes/freeport_crown_mark.svg",
		"godot/themes/freeport_sundown_theme.gd",
		"godot/tests/headless_v03_freeport_theme.gd",
	]
	var padded_dot: String = " " + String.chr(0x00B7) + " "
	for rel_path: String in deliverables:
		var content: String = _read_repo_file(rel_path)
		_check(not content.is_empty(), "Hygiene scan unreadable file: " + rel_path)
		_check(not content.contains(padded_dot), "Forbidden space-padded middle dot found in " + rel_path)
		var emoji_found: bool = false
		for i: int in range(content.length()):
			var cp: int = content.unicode_at(i)
			if (cp >= 0x1F300 and cp <= 0x1FAFF) or (cp >= 0x2600 and cp <= 0x27BF):
				emoji_found = true
				break
		_check(not emoji_found, "Forbidden Unicode emoji found in " + rel_path)
