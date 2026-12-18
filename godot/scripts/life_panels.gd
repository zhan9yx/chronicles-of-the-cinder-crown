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


func _ready() -> void:
	_install_defaults()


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
		"ui_focus_next", "joy_rb", "tab_next":
			_active_tab_index = (_active_tab_index + 1) % PANEL_TABS.size()
		"ui_focus_prev", "joy_lb", "tab_prev":
			_active_tab_index = (_active_tab_index - 1 + PANEL_TABS.size()) % PANEL_TABS.size()
		_:
			return {"ok": false, "reason": "UnhandledAction"}
	var tab_name: String = PANEL_TABS[_active_tab_index]
	_refresh_labels()
	panel_tab_changed.emit(tab_name, input_mode)
	return {"ok": true, "active_tab": tab_name, "input_mode": input_mode}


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
			if k == "private_intel" or k == "secret_relationships" or k == "other_player_contrib":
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
		row["needs_reassignment"] = (status_str == "deceased" or status_str == "departed")
		filtered[i] = row
	return filtered


func _get_panel_counts() -> Dictionary:
	var counts: Dictionary = {}
	for tab in PANEL_TABS:
		counts[tab] = (_domains.get(tab, []) as Array).size()
	return counts


func _refresh_labels() -> void:
	var hdr: Node = get_node_or_null("LifeVBox/PanelHeaderLabel")
	if hdr is Label:
		var tab_name: String = PANEL_TABS[_active_tab_index]
		(hdr as Label).text = "%s (rev %d)" % [
			resolve_text("life.tab." + tab_name, tab_name),
			_last_revision,
		]
	var summary: Node = get_node_or_null("LifeVBox/ReceiptSummaryLabel")
	if summary is Label:
		(summary as Label).text = "Receipt: %s" % (_last_receipt_id if not _last_receipt_id.is_empty() else "none")
