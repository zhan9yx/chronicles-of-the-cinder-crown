class_name LifePanels
extends Control

## Unified life, estate, shop, faction, trade route, and party status panels
## (Blueprint §3.4 313B).
##
## Invariants:
## - Single-receipt atomic refresh: professions, naming_rights, storage, recipes,
##   shops/estates, factions/trade_routes, and party_status (injuries, departures,
##   deceased reassignment alerts) ALL update from the exact same receipt revision.
## - Rejects duplicate receipt_id or stale revision (revision <= last_revision).
## - Audience privacy gate via bind_player(audience): private relationships,
##   other players' private contributions, and secret intel never leak into panels.
## - All panel headers and status labels resolve through locale keys & glossary.
## - Supports keyboard/mouse and gamepad tab navigation.

const PlayerTheme = preload("res://scripts/player_ui/freeport_player_theme.gd")

const PANEL_TABS: Array[String] = [
	"professions",
	"naming_rights",
	"storage",
	"recipes",
	"shops_estates",
	"factions_routes",
	"party_status",
]

signal receipt_applied(receipt_id: String, revision: int)
signal receipt_rejected(receipt_id: String, reason: String)
signal panel_tab_changed(tab_name: String, input_mode: String)
signal close_requested()

var _audience: Dictionary = {}
var _locale: String = "zh-CN"
var _locale_table: Dictionary = {}
var _glossary: Dictionary = {}

var _last_receipt_id: String = ""
var _last_revision: int = 0
var _seen_receipt_ids: Dictionary = {}
var _active_tab_index: int = 0

# All 7 life domains refreshed atomically from one receipt.
var _domains: Dictionary = {
	"professions": [],
	"naming_rights": [],
	"storage": [],
	"recipes": [],
	"shops_estates": [],
	"factions_routes": [],
	"party_status": [],
}
var _domain_revisions: Dictionary = {}

var _font_display: SystemFont = null
var _font_copy: SystemFont = null
var _folio_shell: PanelContainer = null
var _folio_title_label: Label = null
var _close_btn: Button = null
var _tab_row: HBoxContainer = null
var _tab_buttons: Dictionary = {}
var _rows_scroll: ScrollContainer = null
var _rows_list: VBoxContainer = null
var _rendered_row_count: int = 0
var _viewport_bounds: Vector2 = Vector2(1280.0, 720.0)


func _ready() -> void:
	_install_defaults()
	_init_fonts()
	_ensure_ui_built()
	_refresh_labels()


func _install_defaults() -> void:
	if _locale_table.is_empty():
		_locale_table = {
			"life.tab.professions": "职业与技艺",
			"life.tab.naming_rights": "命名权与辖区",
			"life.tab.storage": "仓储与批次",
			"life.tab.recipes": "工单与配方",
			"life.tab.shops_estates": "商铺与领地",
			"life.tab.factions_routes": "阵营与商路",
			"life.tab.party_status": "成员伤情与离队",
			"life.member.active": "在队",
			"life.member.injured": "负伤",
			"life.member.departed": "已离队",
			"life.member.deceased": "阵亡待改派",
		}
	if _glossary.is_empty():
		_glossary = {
			"term.harbor_guild": "港务商会",
			"term.cinder_crown": "烬冠",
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
	return text.replace(" \u00b7 ", " - ")


func bind_player(audience: Dictionary) -> Dictionary:
	var player_id: String = str(audience.get("player_id", "")).strip_edges()
	if player_id.is_empty():
		return {"ok": false, "reason": "EmptyAudiencePlayerId"}
	var scopes: Array = []
	for s in audience.get("allowed_scopes", ["public", "player:" + player_id]):
		var ss: String = str(s)
		if not scopes.has(ss):
			scopes.append(ss)
	if not scopes.has("public"):
		scopes.append("public")
	if not scopes.has("player:" + player_id):
		scopes.append("player:" + player_id)
	_audience = {
		"player_id": player_id,
		"role": str(audience.get("role", "adventurer")),
		"allowed_scopes": scopes,
	}
	_refresh_labels()
	return {"ok": true, "player_id": player_id}


func apply_receipt(receipt: Dictionary) -> Dictionary:
	if _audience.is_empty():
		return {"ok": false, "reason": "AudienceNotBound"}
	var receipt_id: String = str(receipt.get("receipt_id", "")).strip_edges()
	var revision: int = int(receipt.get("revision", 0))
	if receipt_id.is_empty() or revision <= 0:
		receipt_rejected.emit(receipt_id, "InvalidReceiptHeader")
		return {"ok": false, "reason": "InvalidReceiptHeader"}
	if _seen_receipt_ids.has(receipt_id):
		receipt_rejected.emit(receipt_id, "DuplicateReceipt")
		return {"ok": false, "reason": "DuplicateReceipt"}
	if revision <= _last_revision:
		receipt_rejected.emit(receipt_id, "StaleRevision")
		return {"ok": false, "reason": "StaleRevision"}

	# Prepare filtered projections for all 7 domains before atomic commit.
	var staged: Dictionary = {}
	staged["professions"] = _filter_rows(receipt.get("professions", []))
	staged["naming_rights"] = _filter_rows(receipt.get("naming_rights", []))
	staged["storage"] = _filter_rows(receipt.get("storage", []))
	staged["recipes"] = _filter_rows(receipt.get("recipes", []))
	staged["shops_estates"] = _filter_rows(receipt.get("shops_estates", []))
	staged["factions_routes"] = _filter_rows(receipt.get("factions_routes", []))
	staged["party_status"] = _filter_party_rows(receipt.get("party_status", []))

	# Atomic swap so every panel reflects the exact same receipt & revision.
	for tab in PANEL_TABS:
		_domains[tab] = staged[tab]
		_domain_revisions[tab] = revision
	_last_receipt_id = receipt_id
	_last_revision = revision
	_seen_receipt_ids[receipt_id] = revision

	_refresh_labels()
	receipt_applied.emit(receipt_id, revision)
	return {
		"ok": true,
		"receipt_id": receipt_id,
		"revision": revision,
		"panel_counts": _get_panel_counts(),
	}


func get_panel_snapshot() -> Dictionary:
	return {
		"player_id": str(_audience.get("player_id", "")),
		"receipt_id": _last_receipt_id,
		"revision": _last_revision,
		"active_tab": PANEL_TABS[_active_tab_index],
		"domain_revisions": _domain_revisions.duplicate(true),
		"domains": _domains.duplicate(true),
	}


func are_all_panels_synchronized() -> bool:
	if _last_revision <= 0:
		return false
	for tab in PANEL_TABS:
		if int(_domain_revisions.get(tab, -1)) != _last_revision:
			return false
	return true


func handle_input_action(action_name: String, input_mode: String = "keyboard_mouse") -> Dictionary:
	match action_name:
		"ui_focus_next", "joy_rb", "tab_next", "ui_right":
			_active_tab_index = (_active_tab_index + 1) % PANEL_TABS.size()
		"ui_focus_prev", "joy_lb", "tab_prev", "ui_left":
			_active_tab_index = (_active_tab_index - 1 + PANEL_TABS.size()) % PANEL_TABS.size()
		"ui_cancel", "joy_b":
			close_requested.emit()
			return {"ok": true, "closed": true, "input_mode": input_mode}
		_:
			return {"ok": false, "reason": "UnhandledAction"}
	var tab_name: String = PANEL_TABS[_active_tab_index]
	_refresh_labels()
	panel_tab_changed.emit(tab_name, input_mode)
	return {"ok": true, "active_tab": tab_name, "input_mode": input_mode}


func select_tab(tab_name: String, input_mode: String = "keyboard_mouse") -> bool:
	var idx: int = PANEL_TABS.find(tab_name.strip_edges().to_lower())
	if idx < 0:
		return false
	_active_tab_index = idx
	_refresh_labels()
	panel_tab_changed.emit(PANEL_TABS[_active_tab_index], input_mode)
	return true


func get_active_tab_name() -> String:
	return PANEL_TABS[_active_tab_index]


func get_rendered_row_count() -> int:
	return _rendered_row_count


func set_viewport_bounds(vp_sz: Vector2) -> void:
	if vp_sz.x < 100.0 or vp_sz.y < 100.0:
		return
	_viewport_bounds = vp_sz
	_reflow_shell()


func get_freeport_ui_metadata() -> Dictionary:
	return {
		"theme_id": "freeport_at_sundown_a8125030",
		"tab_count": PANEL_TABS.size(),
		"active_tab": get_active_tab_name(),
		"rendered_rows": _rendered_row_count,
		"close_button_size": _close_btn.custom_minimum_size if (_close_btn != null and is_instance_valid(_close_btn)) else Vector2.ZERO,
		"blur_shader_count": 0,
	}


static func build_live_receipt(
	revision: int,
	receipt_id: String,
	rpg_node: Node = null,
	economy_node: Node = null,
	delve_node: Node = null,
	society_factions: Dictionary = {},
	inventory: Dictionary = {},
	player_id: String = "player_hero"
) -> Dictionary:
	var owner_scope: String = "player:" + player_id
	var prof_rows: Array[Dictionary] = []
	if rpg_node != null and is_instance_valid(rpg_node) and rpg_node.has_method("get_profession_receipt_rows"):
		var raw_profs: Variant = rpg_node.call("get_profession_receipt_rows")
		if raw_profs is Array:
			for row_v: Variant in (raw_profs as Array):
				if row_v is Dictionary:
					prof_rows.append((row_v as Dictionary).duplicate(true))

	var storage_rows: Array[Dictionary] = []
	var inv_keys: Array = inventory.keys()
	inv_keys.sort()
	for ik: Variant in inv_keys:
		var qty: int = int(inventory[ik])
		if qty <= 0:
			continue
		storage_rows.append({
			"lot_id": str(ik),
			"name_zh": str(ik),
			"qty": qty,
			"audience_scope": owner_scope,
		})

	var recipe_rows: Array[Dictionary] = []
	var shop_rows: Array[Dictionary] = []
	var faction_rows: Array[Dictionary] = []
	if economy_node != null and is_instance_valid(economy_node):
		if economy_node.has_method("get_all_economy_recipes"):
			var all_r: Dictionary = economy_node.call("get_all_economy_recipes") as Dictionary
			var rkeys: Array = all_r.keys()
			rkeys.sort()
			for rk: Variant in rkeys:
				var rec: Dictionary = all_r[str(rk)] as Dictionary
				recipe_rows.append({
					"recipe_id": str(rec.get("recipe_id", rk)),
					"name_zh": str(rec.get("name_zh", rk)),
					"station_type": str(rec.get("station_type", "")),
					"profession": str(rec.get("profession", "")),
					"audience_scope": "public",
				})
		if economy_node.has_method("get_estate_status"):
			var est: Dictionary = economy_node.call("get_estate_status") as Dictionary
			shop_rows.append({
				"estate_id": "estate_tier_%d" % int(est.get("tier", 1)),
				"name_zh": str(est.get("name_zh", "灰帆工坊")),
				"tier": int(est.get("tier", 1)),
				"tax_bps": int(est.get("effective_tax_bps", 500)),
				"daily_dividend_coins": int(est.get("daily_dividend_coins", 0)),
				"lease_status": "active",
				"audience_scope": owner_scope,
			})
		if economy_node.has_method("get_inter_regional_trade_routes"):
			var routes: Variant = economy_node.call("get_inter_regional_trade_routes", 1, "clear")
			if routes is Array:
				for rt_v: Variant in (routes as Array):
					if rt_v is Dictionary:
						var rt: Dictionary = rt_v as Dictionary
						faction_rows.append({
							"faction_id": str(rt.get("route_id", "route")),
							"name_zh": "%s -> %s" % [str(rt.get("from_site", "")), str(rt.get("to_site", ""))],
							"route_status": str(rt.get("status", "active")),
							"audience_scope": "public",
						})

	for fk: Variant in society_factions.keys():
		var fval: Variant = society_factions[fk]
		if fval is Dictionary:
			var fd: Dictionary = fval as Dictionary
			faction_rows.append({
				"faction_id": str(fk),
				"name_zh": str(fd.get("name_zh", fk)),
				"standing": int(fd.get("standing", 0)),
				"tier_zh": str(fd.get("tier_zh", "中立")),
				"audience_scope": "public",
			})

	var naming_rows: Array[Dictionary] = []
	var party_rows: Array[Dictionary] = []
	if delve_node != null and is_instance_valid(delve_node):
		if delve_node.has_method("manage_companion_party"):
			var pstate: Variant = delve_node.call("manage_companion_party", {"cmd": "status"})
			if pstate is Dictionary:
				var members_v: Variant = (pstate as Dictionary).get("party_members", (pstate as Dictionary).get("members", []))
				if members_v is Array:
					for m_v: Variant in (members_v as Array):
						if m_v is Dictionary:
							var md: Dictionary = m_v as Dictionary
							party_rows.append({
								"member_id": str(md.get("resident_id", md.get("id", "companion"))),
								"name_zh": str(md.get("name_zh", md.get("resident_id", "同伴"))),
								"status": str(md.get("status", md.get("health", "active"))),
								"role": str(md.get("role", "warrior")),
								"audience_scope": "public",
							})
						elif m_v is String:
							party_rows.append({
								"member_id": str(m_v),
								"name_zh": str(m_v),
								"status": "active",
								"audience_scope": "public",
							})
		if delve_node.has_method("get_macro_world_summary"):
			var macro: Variant = delve_node.call("get_macro_world_summary")
			if macro is Dictionary:
				var deep_st: Dictionary = (macro as Dictionary).get("deepwell_status", {}) as Dictionary
				naming_rows.append({
					"region_id": "deepwell_collar",
					"name_zh": "深井前哨 (最高第 %d 层)" % int(deep_st.get("highest_reached_floor", 1)),
					"holder": player_id,
					"audience_scope": owner_scope,
				})

	return {
		"receipt_id": receipt_id,
		"revision": revision,
		"professions": prof_rows,
		"naming_rights": naming_rows,
		"storage": storage_rows,
		"recipes": recipe_rows,
		"shops_estates": shop_rows,
		"factions_routes": faction_rows,
		"party_status": party_rows,
	}


func _filter_rows(rows: Array) -> Array:
	var bound_id: String = str(_audience.get("player_id", ""))
	var allowed_scopes: Array = _audience.get("allowed_scopes", ["public", "player:" + bound_id])
	var out: Array = []
	for item in rows:
		if not (item is Dictionary):
			continue
		var d: Dictionary = item as Dictionary
		var owner_id: String = str(d.get("owner_player_id", ""))
		if not owner_id.is_empty() and owner_id != bound_id:
			continue
		var scope: String = str(d.get("audience_scope", "public"))
		if not allowed_scopes.has(scope) and scope != "player:" + bound_id:
			continue
		# Strip private relationship/secret fields that belong to another player or are unmarked.
		var clean: Dictionary = {}
		for k_var in d.keys():
			var k: String = str(k_var)
			if k == "private_intel" or k == "secret_relationships" or k == "other_player_contrib" or k == "hidden_agenda" or k == "foreign_player_secrets":
				continue
			clean[k] = d[k]
		if clean.has("label_key"):
			clean["label"] = resolve_text(str(clean["label_key"]))
		out.append(clean)
	return out


func _filter_party_rows(rows: Array) -> Array:
	var filtered: Array = _filter_rows(rows)
	for i in range(filtered.size()):
		var row: Dictionary = filtered[i]
		var status_str: String = str(row.get("status", "active")).to_lower()
		row["status_label"] = resolve_text("life.member." + status_str, status_str)
		row["needs_reassignment"] = (status_str == "deceased" or status_str == "departed" or status_str == "dead")
		filtered[i] = row
	return filtered


func _get_panel_counts() -> Dictionary:
	var counts: Dictionary = {}
	for tab in PANEL_TABS:
		counts[tab] = (_domains.get(tab, []) as Array).size()
	return counts


func _init_fonts() -> void:
	if OS.has_feature("headless") or DisplayServer.get_name() == "headless":
		_font_display = null
		_font_copy = null
		return
	_font_display = PlayerTheme.make_display_font()
	_font_copy = PlayerTheme.make_copy_font()


func _ensure_ui_built() -> void:
	if _rows_list != null and is_instance_valid(_rows_list):
		return
	var existing_vbox: Node = get_node_or_null("LifeVBox")
	if existing_vbox is VBoxContainer:
		var vbox: VBoxContainer = existing_vbox as VBoxContainer
		var existing_tabs: Node = vbox.get_node_or_null("TabRow")
		if existing_tabs is HBoxContainer:
			_tab_row = existing_tabs as HBoxContainer
		else:
			_tab_row = HBoxContainer.new()
			_tab_row.name = "TabRow"
			vbox.add_child(_tab_row)
		_populate_tab_buttons(_tab_row)
		_rows_scroll = ScrollContainer.new()
		_rows_scroll.name = "DomainRowsScroll"
		_rows_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
		_rows_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
		vbox.add_child(_rows_scroll)
		_rows_list = VBoxContainer.new()
		_rows_list.name = "DomainRowsList"
		_rows_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		_rows_list.add_theme_constant_override("separation", 6)
		_rows_scroll.add_child(_rows_list)
		return

	set_anchors_preset(Control.PRESET_FULL_RECT)
	mouse_filter = Control.MOUSE_FILTER_STOP

	var backdrop := ColorRect.new()
	backdrop.name = "LifeBackdrop"
	backdrop.set_anchors_preset(Control.PRESET_FULL_RECT)
	backdrop.color = Color("#031419ac")
	backdrop.mouse_filter = Control.MOUSE_FILTER_STOP
	add_child(backdrop)

	_folio_shell = PanelContainer.new()
	_folio_shell.name = "LifeFolioShell"
	_folio_shell.add_theme_stylebox_override("panel", _make_style(PlayerTheme.NIGHT, PlayerTheme.HAIRLINE, 0.0, 0.0, 0, 1))
	add_child(_folio_shell)

	var root_v := VBoxContainer.new()
	root_v.name = "LifeFolioVBox"
	root_v.add_theme_constant_override("separation", 0)
	_folio_shell.add_child(root_v)

	var hdr_plate := PanelContainer.new()
	hdr_plate.name = "LifeHeaderBar"
	hdr_plate.add_theme_stylebox_override("panel", _make_style(PlayerTheme.SEA, PlayerTheme.HAIRLINE, 16.0, 10.0, 0, 0))
	root_v.add_child(hdr_plate)

	var hdr_row := HBoxContainer.new()
	hdr_row.alignment = BoxContainer.ALIGNMENT_CENTER
	hdr_row.add_theme_constant_override("separation", 12)
	hdr_plate.add_child(hdr_row)

	_folio_title_label = _make_label("民生账簿", 20, PlayerTheme.OCHRE, true)
	_folio_title_label.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	hdr_row.add_child(_folio_title_label)

	_close_btn = Button.new()
	_close_btn.name = "LifeCloseMedallion"
	_close_btn.text = "×"
	_close_btn.tooltip_text = "关闭"
	_close_btn.custom_minimum_size = Vector2(40.0, 40.0)
	_close_btn.focus_mode = Control.FOCUS_NONE
	if _font_copy != null:
		_close_btn.add_theme_font_override("font", _font_copy)
	_close_btn.add_theme_font_size_override("font_size", 18)
	_close_btn.add_theme_color_override("font_color", PlayerTheme.SALT)
	_close_btn.add_theme_stylebox_override("normal", _make_style(PlayerTheme.SEA, PlayerTheme.HAIRLINE, 0.0, 0.0, 20, 1))
	_close_btn.add_theme_stylebox_override("hover", _make_style(PlayerTheme.RUST, PlayerTheme.OCHRE, 0.0, 0.0, 20, 1))
	_close_btn.add_theme_stylebox_override("pressed", _make_style(PlayerTheme.RUST_HOVER, PlayerTheme.FLAME, 0.0, 0.0, 20, 1))
	_close_btn.pressed.connect(func() -> void: close_requested.emit())
	hdr_row.add_child(_close_btn)

	var nav_plate := PanelContainer.new()
	nav_plate.name = "LifeTabBarPlate"
	nav_plate.add_theme_stylebox_override("panel", _make_style(PlayerTheme.NIGHT, PlayerTheme.HAIRLINE, 12.0, 6.0, 0, 0))
	root_v.add_child(nav_plate)

	_tab_row = HBoxContainer.new()
	_tab_row.name = "TabRow"
	_tab_row.add_theme_constant_override("separation", 6)
	nav_plate.add_child(_tab_row)
	_populate_tab_buttons(_tab_row)

	var paper_folio := PanelContainer.new()
	paper_folio.name = "LifePaperFolio"
	paper_folio.size_flags_vertical = Control.SIZE_EXPAND_FILL
	paper_folio.add_theme_stylebox_override("panel", _make_style(PlayerTheme.PAPER, PlayerTheme.PAPER_RULE, 18.0, 14.0, 0, 1))
	root_v.add_child(paper_folio)

	_rows_scroll = ScrollContainer.new()
	_rows_scroll.name = "DomainRowsScroll"
	_rows_scroll.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_rows_scroll.size_flags_vertical = Control.SIZE_EXPAND_FILL
	_rows_scroll.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED
	paper_folio.add_child(_rows_scroll)

	_rows_list = VBoxContainer.new()
	_rows_list.name = "DomainRowsList"
	_rows_list.size_flags_horizontal = Control.SIZE_EXPAND_FILL
	_rows_list.add_theme_constant_override("separation", 8)
	_rows_scroll.add_child(_rows_list)

	_reflow_shell()


func _populate_tab_buttons(row: HBoxContainer) -> void:
	_tab_buttons.clear()
	for idx: int in range(PANEL_TABS.size()):
		var tab_id: String = PANEL_TABS[idx]
		var btn := Button.new()
		btn.name = "LifeTab_" + tab_id
		btn.text = resolve_text("life.tab." + tab_id, tab_id)
		btn.focus_mode = Control.FOCUS_NONE
		btn.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		btn.custom_minimum_size = Vector2(72.0, 32.0)
		if _font_copy != null:
			btn.add_theme_font_override("font", _font_copy)
		btn.add_theme_font_size_override("font_size", 13)
		btn.pressed.connect(select_tab.bind(tab_id))
		row.add_child(btn)
		_tab_buttons[tab_id] = btn


func _reflow_shell() -> void:
	if _folio_shell == null or not is_instance_valid(_folio_shell):
		return
	var margin_x: float = clampf(_viewport_bounds.x * 0.08, 24.0, 120.0)
	var margin_y: float = clampf(_viewport_bounds.y * 0.08, 24.0, 84.0)
	var w: float = clampf(_viewport_bounds.x - margin_x * 2.0, 560.0, 960.0)
	var h: float = clampf(_viewport_bounds.y - margin_y * 2.0, 380.0, 620.0)
	_folio_shell.position = Vector2((_viewport_bounds.x - w) * 0.5, (_viewport_bounds.y - h) * 0.5)
	_folio_shell.size = Vector2(w, h)


func _refresh_labels() -> void:
	var tab_name: String = PANEL_TABS[_active_tab_index]
	var tab_label: String = resolve_text("life.tab." + tab_name, tab_name)
	var hdr: Node = get_node_or_null("LifeVBox/PanelHeaderLabel")
	if hdr is Label:
		(hdr as Label).text = "%s (rev %d)" % [tab_label, _last_revision]
	var summary: Node = get_node_or_null("LifeVBox/ReceiptSummaryLabel")
	if summary is Label:
		(summary as Label).text = "Receipt: %s" % (_last_receipt_id if not _last_receipt_id.is_empty() else "none")
	if _folio_title_label != null and is_instance_valid(_folio_title_label):
		_folio_title_label.text = tab_label
	for t_id: Variant in _tab_buttons.keys():
		var btn_v: Variant = _tab_buttons[t_id]
		if btn_v is Button and is_instance_valid(btn_v):
			var btn: Button = btn_v as Button
			var is_active: bool = (str(t_id) == tab_name)
			if is_active:
				btn.add_theme_color_override("font_color", PlayerTheme.SALT)
				btn.add_theme_stylebox_override("normal", _make_style(PlayerTheme.RUST, PlayerTheme.OCHRE, 8.0, 4.0, 2, 1))
			else:
				btn.add_theme_color_override("font_color", PlayerTheme.MIST)
				btn.add_theme_stylebox_override("normal", _make_style(PlayerTheme.SEA, PlayerTheme.HAIRLINE, 8.0, 4.0, 2, 1))
	_refresh_active_tab_view()


func _refresh_active_tab_view() -> void:
	if _rows_list == null or not is_instance_valid(_rows_list):
		return
	for child: Node in _rows_list.get_children():
		_rows_list.remove_child(child)
		child.free()
	var tab_key: String = PANEL_TABS[_active_tab_index]
	var rows: Array = _domains.get(tab_key, []) as Array
	_rendered_row_count = rows.size()
	if rows.is_empty():
		_rows_list.add_child(_make_label("暂无记录", 14, PlayerTheme.INK_MUTED, false))
		return
	for row_v: Variant in rows:
		if not (row_v is Dictionary):
			continue
		var row: Dictionary = row_v as Dictionary
		var card := PanelContainer.new()
		card.add_theme_stylebox_override("panel", _make_style(PlayerTheme.PAPER_FACING, PlayerTheme.PAPER_RULE, 12.0, 8.0, 2, 1))
		var hbox := HBoxContainer.new()
		hbox.add_theme_constant_override("separation", 12)
		card.add_child(hbox)
		var primary_lbl: Label = _make_label(_format_row_primary(tab_key, row), 14, PlayerTheme.INK, false)
		primary_lbl.size_flags_horizontal = Control.SIZE_EXPAND_FILL
		primary_lbl.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART
		hbox.add_child(primary_lbl)
		var badge_text: String = _format_row_badge(tab_key, row)
		if not badge_text.is_empty():
			var alert: bool = bool(row.get("needs_reassignment", false))
			var badge_col: Color = PlayerTheme.RUST if alert else PlayerTheme.VERDIGRIS_INK
			hbox.add_child(_make_label(badge_text, 12, badge_col, true))
		_rows_list.add_child(card)


func _format_row_primary(tab_key: String, row: Dictionary) -> String:
	match tab_key:
		"professions":
			var pname: String = str(row.get("name_zh", row.get("label", row.get("id", "职业"))))
			var lv: int = int(row.get("tier", row.get("rank", 1)))
			var xp: int = int(row.get("xp", 0))
			return "%s  Lv.%d  (%d XP)" % [pname, lv, xp]
		"naming_rights":
			return "%s  持有人: %s" % [str(row.get("name_zh", row.get("region_id", "辖区"))), str(row.get("holder", "-"))]
		"storage":
			return "%s  ×%d" % [str(row.get("name_zh", row.get("lot_id", "物资"))), int(row.get("qty", 0))]
		"recipes":
			return str(row.get("name_zh", row.get("recipe_id", "配方")))
		"shops_estates":
			return "%s  T%d" % [str(row.get("name_zh", row.get("estate_id", "工坊领地"))), int(row.get("tier", 1))]
		"factions_routes":
			var fname: String = str(row.get("name_zh", row.get("faction_id", "阵营")))
			if row.has("standing"):
				return "%s  声望 %d" % [fname, int(row.get("standing", 0))]
			return fname
		"party_status":
			return str(row.get("name_zh", row.get("member_id", "同伴")))
	return str(row)


func _format_row_badge(tab_key: String, row: Dictionary) -> String:
	match tab_key:
		"professions":
			return "主修" if bool(row.get("active", false)) else ""
		"recipes":
			return str(row.get("profession", row.get("station_type", "")))
		"shops_estates":
			return str(row.get("lease_status", "active"))
		"factions_routes":
			return str(row.get("tier_zh", row.get("route_status", "")))
		"party_status":
			return str(row.get("status_label", row.get("status", "在队")))
	return ""


func _make_label(text_val: String, font_size: int, color_val: Color, use_display: bool) -> Label:
	var lbl := Label.new()
	lbl.text = text_val.replace(" \u00b7 ", "\u00b7")
	var fnt: SystemFont = _font_display if use_display else _font_copy
	if fnt != null:
		lbl.add_theme_font_override("font", fnt)
	lbl.add_theme_font_size_override("font_size", font_size)
	lbl.add_theme_color_override("font_color", color_val)
	lbl.mouse_filter = Control.MOUSE_FILTER_IGNORE
	return lbl


func _make_style(bg: Color, border: Color, pad_x: float, pad_y: float, radius: int, border_w: int) -> StyleBoxFlat:
	var sb := StyleBoxFlat.new()
	sb.bg_color = bg
	sb.border_color = border
	if border_w > 0:
		sb.set_border_width_all(border_w)
	sb.set_corner_radius_all(radius)
	sb.content_margin_left = pad_x
	sb.content_margin_right = pad_x
	sb.content_margin_top = pad_y
	sb.content_margin_bottom = pad_y
	return sb
