class_name JournalController
extends CanvasLayer

## Quest journal, rumor board, tracking, timed deadlines, and archive UI controller
## (Blueprint §3.4 313B).
##
## Invariants:
## - Scoped strictly by bind_player(audience): private intel and relationship secrets
##   never leak across audiences.
## - Single-track view state: at most ONE quest is tracked at any time.
## - Never force-accepts passerby quests (board_notice, rumor_overhear, npc_hail,
##   object_inspect create clues/offers only; explicit accept is required).
## - Fuzzy-region quests hide exact solution coordinates/targets until discovered.
## - Save/load snapshot restores exact deadline_tick and triggers expired_aftermath
##   deterministically if expired on reload.
## - All displayed copy resolves via locale keys and glossary table.
## - Full workflow (browse, accept, track, complete) works via keyboard/mouse and gamepad.

const DISCOVERY_TRIGGERS: Array[String] = [
	"board_notice",
	"rumor_overhear",
	"npc_hail",
	"object_inspect",
	"ambush_encounter",
	"environmental_event",
	"hidden_unique_trigger",
	"courier_followup",
]

const TABS: Array[String] = ["rumors", "offers", "active", "archived"]

signal audience_bound(player_id: String)
signal quest_tracked(quest_id: String)
signal quest_accepted(quest_id: String)
signal quest_declined(quest_id: String)
signal quest_archived(quest_id: String, ending_id: String)
signal quest_expired(quest_id: String, aftermath: Dictionary)
signal ui_navigated(input_mode: String, active_tab: String, selected_index: int)

@export var default_locale: String = "zh-CN"

var _audience: Dictionary = {}
var _locale: String = "zh-CN"
var _glossary: Dictionary = {}
var _locale_table: Dictionary = {}

# Quest buckets keyed by quest_id (owned/visible to bound audience).
var _rumors: Dictionary = {}
var _offers: Dictionary = {}
var _active: Dictionary = {}
var _archived: Dictionary = {}

# Strictly view-only tracking state (max 1 tracked quest).
var _tracked_quest_id: String = ""
var _current_tick: int = 0

# Navigation state supporting both keyboard/mouse and gamepad.
var _active_tab_index: int = 0
var _selected_index: int = 0
var _last_input_mode: String = "keyboard_mouse"

# Optional child controllers (discovered in _ready or bound directly).
var dialogue_view: Node = null
var life_panels: Node = null
var _native_bridge: Node = null


func _ready() -> void:
	_locale = default_locale
	_install_default_locale_and_glossary()
	# Keep externally injected views; only resolve scene children when none were provided.
	if dialogue_view == null:
		dialogue_view = get_node_or_null("RootControl/DialogueView")
	if life_panels == null:
		life_panels = get_node_or_null("RootControl/LifePanels")
	if ClassDB.class_exists(&"SeedQuestNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedQuestNode")
		if inst is Node:
			_native_bridge = inst as Node
			add_child(_native_bridge)


func _install_default_locale_and_glossary() -> void:
	if _locale_table.is_empty():
		_locale_table = {
			"journal.tab.rumors": "传闻线索",
			"journal.tab.offers": "待接委托",
			"journal.tab.active": "进行中",
			"journal.tab.archived": "已归档",
			"journal.status.tracked": "追踪中",
			"journal.status.untracked": "未追踪",
			"journal.status.expired": "已逾期",
			"journal.fuzzy.hint": "模糊区域线索，需实地探查",
			"journal.action.accept": "接受委托",
			"journal.action.decline": "婉拒",
			"journal.action.track": "置顶追踪",
			"journal.action.complete": "交付结算",
			"quest.harbor_cargo.title": "港区滞留货单",
			"quest.harbor_cargo.region": "南港栈桥一带",
			"quest.well_whisper.title": "深井低语传闻",
			"quest.well_whisper.region": "旧井西侧巷道",
			"quest.ember_escort.title": "余烬商队护行",
			"quest.ember_escort.region": "灰石官道北段",
		}
	if _glossary.is_empty():
		_glossary = {
			"term.cinder_crown": "烬冠",
			"term.deepwell": "深井",
			"term.harbor_guild": "港务商会",
			"term.lease": "租约",
		}


func configure_locale(locale_code: String, locale_entries: Dictionary = {}, glossary_entries: Dictionary = {}) -> void:
	_locale = locale_code if not locale_code.is_empty() else default_locale
	_install_default_locale_and_glossary()
	for k in locale_entries.keys():
		_locale_table[str(k)] = str(locale_entries[k])
	for g in glossary_entries.keys():
		_glossary[str(g)] = str(glossary_entries[g])
	if dialogue_view != null and dialogue_view.has_method(&"configure_locale"):
		dialogue_view.call(&"configure_locale", _locale, _locale_table, _glossary)
	if life_panels != null and life_panels.has_method(&"configure_locale"):
		life_panels.call(&"configure_locale", _locale, _locale_table, _glossary)


func resolve_text(locale_key: String, fallback_key: String = "") -> String:
	_install_default_locale_and_glossary()
	var raw: String = str(_locale_table.get(locale_key, ""))
	if raw.is_empty() and not fallback_key.is_empty():
		raw = str(_locale_table.get(fallback_key, fallback_key))
	if raw.is_empty():
		raw = locale_key
	for term_key in _glossary.keys():
		var token: String = "{{" + str(term_key) + "}}"
		if raw.contains(token):
			raw = raw.replace(token, str(_glossary[term_key]))
	return raw.replace(" \u00b7 ", " - ")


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
		"party_id": str(audience.get("party_id", "")),
	}

	if dialogue_view != null and dialogue_view.has_method(&"bind_player"):
		dialogue_view.call(&"bind_player", _audience.duplicate(true))
	if life_panels != null and life_panels.has_method(&"bind_player"):
		life_panels.call(&"bind_player", _audience.duplicate(true))

	audience_bound.emit(player_id)
	_refresh_scene_labels()
	return {"ok": true, "player_id": player_id, "allowed_scopes": scopes}


func get_bound_player_id() -> String:
	return str(_audience.get("player_id", ""))


func _is_visible_to_audience(record: Dictionary) -> bool:
	if _audience.is_empty():
		return false
	var owner_id: String = str(record.get("owner_player_id", ""))
	var bound_id: String = get_bound_player_id()
	if not owner_id.is_empty() and owner_id != bound_id:
		return false
	var scope: String = str(record.get("audience_scope", "public"))
	var allowed: Array = _audience.get("allowed_scopes", [])
	return allowed.has(scope) or scope == "player:" + bound_id


func discover_entry(entry: Dictionary, trigger_id: String, current_tick: int = -1) -> Dictionary:
	if _audience.is_empty():
		return {"ok": false, "reason": "AudienceNotBound"}
	if not DISCOVERY_TRIGGERS.has(trigger_id):
		return {"ok": false, "reason": "UnknownDiscoveryTrigger"}
	var quest_id: String = str(entry.get("quest_id", "")).strip_edges()
	if quest_id.is_empty():
		return {"ok": false, "reason": "EmptyQuestId"}
	if current_tick >= 0:
		_current_tick = current_tick

	# Prevent duplicate re-insertion if already active or archived.
	if _active.has(quest_id) or _archived.has(quest_id):
		return {"ok": false, "reason": "AlreadyProcessed"}

	var record: Dictionary = _normalize_quest_record(entry, trigger_id)
	if not _is_visible_to_audience(record):
		return {"ok": false, "reason": "AudienceForbidden"}

	# Strictly NEVER force-accept passerby quests (rumor_overhear, npc_hail, board_notice,
	# object_inspect, courier_followup). Only ambush_encounter with explicit auto_enter=true
	# may auto-activate.
	var allow_auto: bool = bool(entry.get("auto_enter", false)) and trigger_id == "ambush_encounter"
	if allow_auto:
		record["state"] = "active"
		record["accepted_tick"] = _current_tick
		_apply_deadline_fields(record, _current_tick)
		_active[quest_id] = record
		_refresh_scene_labels()
		return {"ok": true, "bucket": "active", "quest_id": quest_id, "auto_entered": true}

	if trigger_id == "rumor_overhear" or trigger_id == "object_inspect" or trigger_id == "environmental_event":
		record["state"] = "rumor"
		_rumors[quest_id] = record
		_refresh_scene_labels()
		return {"ok": true, "bucket": "rumors", "quest_id": quest_id, "auto_entered": false}

	record["state"] = "offer"
	_offers[quest_id] = record
	_refresh_scene_labels()
	return {"ok": true, "bucket": "offers", "quest_id": quest_id, "auto_entered": false}


func promote_rumor_to_offer(quest_id: String) -> Dictionary:
	if not _rumors.has(quest_id):
		return {"ok": false, "reason": "RumorNotFound"}
	var record: Dictionary = _rumors[quest_id]
	if not _is_visible_to_audience(record):
		return {"ok": false, "reason": "AudienceForbidden"}
	_rumors.erase(quest_id)
	record["state"] = "offer"
	_offers[quest_id] = record
	_refresh_scene_labels()
	return {"ok": true, "quest_id": quest_id}


func accept_quest(quest_id: String, current_tick: int = -1) -> Dictionary:
	if _audience.is_empty():
		return {"ok": false, "reason": "AudienceNotBound"}
	if current_tick >= 0:
		_current_tick = current_tick
	if not _offers.has(quest_id):
		return {"ok": false, "reason": "OfferNotFound"}
	var record: Dictionary = _offers[quest_id]
	if not _is_visible_to_audience(record):
		return {"ok": false, "reason": "AudienceForbidden"}

	_offers.erase(quest_id)
	record["state"] = "active"
	record["accepted_tick"] = _current_tick
	_apply_deadline_fields(record, _current_tick)
	_active[quest_id] = record
	quest_accepted.emit(quest_id)
	_refresh_scene_labels()
	return {
		"ok": true,
		"quest_id": quest_id,
		"deadline_tick": int(record.get("deadline_tick", -1)),
	}


func decline_quest(quest_id: String, allow_reoffer: bool = true) -> Dictionary:
	if not _offers.has(quest_id):
		return {"ok": false, "reason": "OfferNotFound"}
	var record: Dictionary = _offers[quest_id]
	record["declined_count"] = int(record.get("declined_count", 0)) + 1
	record["reoffer_allowed"] = allow_reoffer
	if not allow_reoffer:
		_offers.erase(quest_id)
		record["state"] = "archived"
		record["ending_id"] = "declined"
		record["outcome"] = "declined"
		_archived[quest_id] = record
	else:
		record["state"] = "declined_offer"
		_offers[quest_id] = record
	quest_declined.emit(quest_id)
	_refresh_scene_labels()
	return {"ok": true, "quest_id": quest_id, "reoffer_allowed": allow_reoffer}


func track_quest(quest_id: String) -> Dictionary:
	if quest_id.is_empty():
		_tracked_quest_id = ""
		quest_tracked.emit("")
		_refresh_scene_labels()
		return {"ok": true, "tracked_quest_id": ""}
	if not _active.has(quest_id):
		return {"ok": false, "reason": "QuestNotActive"}
	var record: Dictionary = _active[quest_id]
	if not _is_visible_to_audience(record):
		return {"ok": false, "reason": "AudienceForbidden"}
	# Strictly single tracked quest (view state only).
	_tracked_quest_id = quest_id
	quest_tracked.emit(quest_id)
	_refresh_scene_labels()
	return {"ok": true, "tracked_quest_id": _tracked_quest_id}


func get_tracked_quest_id() -> String:
	if not _tracked_quest_id.is_empty() and not _active.has(_tracked_quest_id):
		_tracked_quest_id = ""
	return _tracked_quest_id


func mark_solution_discovered(quest_id: String) -> bool:
	if not _active.has(quest_id):
		return false
	var record: Dictionary = _active[quest_id]
	record["discovered_solution"] = true
	_active[quest_id] = record
	return true


func complete_quest(quest_id: String, ending_id: String, current_tick: int = -1) -> Dictionary:
	if current_tick >= 0:
		_current_tick = current_tick
	if not _active.has(quest_id):
		return {"ok": false, "reason": "QuestNotActive"}
	var record: Dictionary = _active[quest_id]
	if not _is_visible_to_audience(record):
		return {"ok": false, "reason": "AudienceForbidden"}

	var valid_endings: Array = record.get("endings", [])
	if not valid_endings.is_empty() and not valid_endings.has(ending_id):
		return {"ok": false, "reason": "UnknownEndingId"}

	# Check deadline expiry before allowing completion on same tick.
	var deadline_tick: int = int(record.get("deadline_tick", -1))
	if deadline_tick >= 0 and _current_tick >= deadline_tick:
		var exp_res: Dictionary = _expire_single_quest(quest_id, _current_tick)
		return {"ok": false, "reason": "DeadlineExpired", "aftermath": exp_res.get("aftermath", {})}

	_active.erase(quest_id)
	if _tracked_quest_id == quest_id:
		_tracked_quest_id = ""
	record["state"] = "archived"
	record["ending_id"] = ending_id
	record["outcome"] = "completed"
	record["completed_tick"] = _current_tick
	_archived[quest_id] = record
	quest_archived.emit(quest_id, ending_id)
	_refresh_scene_labels()
	return {"ok": true, "quest_id": quest_id, "ending_id": ending_id}


func advance_tick(new_tick: int) -> Array:
	_current_tick = maxi(_current_tick, new_tick)
	var expired_events: Array = []
	var ids: Array = _active.keys()
	ids.sort()
	for qid_var in ids:
		var qid: String = str(qid_var)
		var rec: Dictionary = _active[qid]
		var deadline_tick: int = int(rec.get("deadline_tick", -1))
		if deadline_tick >= 0 and _current_tick >= deadline_tick:
			expired_events.append(_expire_single_quest(qid, _current_tick))
	if not expired_events.is_empty():
		_refresh_scene_labels()
	return expired_events


func _expire_single_quest(quest_id: String, tick_now: int) -> Dictionary:
	var rec: Dictionary = _active[quest_id]
	_active.erase(quest_id)
	if _tracked_quest_id == quest_id:
		_tracked_quest_id = ""
	var aftermath: Dictionary = rec.get("expired_aftermath", {}).duplicate(true)
	rec["state"] = "archived"
	rec["ending_id"] = "expired"
	rec["outcome"] = "expired"
	rec["expired_tick"] = tick_now
	_archived[quest_id] = rec
	quest_expired.emit(quest_id, aftermath)
	return {"quest_id": quest_id, "expired_tick": tick_now, "aftermath": aftermath}


func get_quest_view(quest_id: String) -> Dictionary:
	var rec: Dictionary = {}
	if _active.has(quest_id):
		rec = _active[quest_id]
	elif _offers.has(quest_id):
		rec = _offers[quest_id]
	elif _rumors.has(quest_id):
		rec = _rumors[quest_id]
	elif _archived.has(quest_id):
		rec = _archived[quest_id]
	else:
		return {}
	if not _is_visible_to_audience(rec):
		return {}
	return _project_public_quest_view(rec)


func list_bucket_views(bucket: String) -> Array:
	var src: Dictionary = {}
	match bucket:
		"rumors":
			src = _rumors
		"offers":
			src = _offers
		"active":
			src = _active
		"archived":
			src = _archived
		_:
			return []
	var keys: Array = src.keys()
	keys.sort()
	var out: Array = []
	for k in keys:
		var rec: Dictionary = src[k]
		if _is_visible_to_audience(rec):
			out.append(_project_public_quest_view(rec))
	return out


func _project_public_quest_view(rec: Dictionary) -> Dictionary:
	var qid: String = str(rec.get("quest_id", ""))
	var is_fuzzy: bool = bool(rec.get("fuzzy_region", false))
	var discovered: bool = bool(rec.get("discovered_solution", false))
	var deadline_tick: int = int(rec.get("deadline_tick", -1))
	var remaining_ticks: int = -1
	if deadline_tick >= 0:
		remaining_ticks = maxi(0, deadline_tick - _current_tick)

	var view: Dictionary = {
		"quest_id": qid,
		"title": resolve_text(str(rec.get("title_key", qid))),
		"region_label": resolve_text(str(rec.get("region_key", "journal.fuzzy.hint"))),
		"state": str(rec.get("state", "")),
		"trigger_id": str(rec.get("trigger_id", "")),
		"tracked": (_tracked_quest_id == qid and str(rec.get("state", "")) == "active"),
		"fuzzy_region": is_fuzzy,
		"solution_revealed": (not is_fuzzy) or discovered,
		"deadline_tick": deadline_tick,
		"remaining_ticks": remaining_ticks,
		"ending_id": str(rec.get("ending_id", "")),
		"outcome": str(rec.get("outcome", "")),
	}

	# Fuzzy region invariant: NEVER expose exact coordinates or secret solution target before discovery.
	if (not is_fuzzy) or discovered:
		view["solution_coords"] = rec.get("solution_coords", [])
		view["solution_target_id"] = str(rec.get("solution_target_id", ""))
	else:
		view["clue_radius_m"] = float(rec.get("clue_radius_m", 60.0))
		view["hint_text"] = resolve_text(str(rec.get("fuzzy_hint_key", "journal.fuzzy.hint")))

	# Private intel / relationship secrets are strictly excluded unless explicitly owned by audience.
	var private_notes: Array = []
	for note in rec.get("private_intel", []):
		if note is Dictionary:
			var scope: String = str(note.get("audience_scope", ""))
			if scope == "player:" + get_bound_player_id():
				private_notes.append(resolve_text(str(note.get("text_key", ""))))
	if not private_notes.is_empty():
		view["owned_private_notes"] = private_notes

	return view


func export_snapshot() -> Dictionary:
	return {
		"schema": "journal_snapshot_v1",
		"player_id": get_bound_player_id(),
		"current_tick": _current_tick,
		"tracked_quest_id": _tracked_quest_id,
		"rumors": _rumors.duplicate(true),
		"offers": _offers.duplicate(true),
		"active": _active.duplicate(true),
		"archived": _archived.duplicate(true),
	}


func import_snapshot(snapshot: Dictionary, restored_tick: int = -1) -> Dictionary:
	if str(snapshot.get("schema", "")) != "journal_snapshot_v1":
		return {"ok": false, "reason": "UnsupportedSnapshotSchema"}
	var snap_player: String = str(snapshot.get("player_id", ""))
	if not get_bound_player_id().is_empty() and not snap_player.is_empty() and snap_player != get_bound_player_id():
		return {"ok": false, "reason": "SnapshotAudienceMismatch"}

	_rumors = snapshot.get("rumors", {}).duplicate(true)
	_offers = snapshot.get("offers", {}).duplicate(true)
	_active = snapshot.get("active", {}).duplicate(true)
	_archived = snapshot.get("archived", {}).duplicate(true)
	_tracked_quest_id = str(snapshot.get("tracked_quest_id", ""))
	if not _tracked_quest_id.is_empty() and not _active.has(_tracked_quest_id):
		_tracked_quest_id = ""

	var target_tick: int = int(snapshot.get("current_tick", 0))
	if restored_tick >= 0:
		target_tick = restored_tick
	_current_tick = target_tick

	# Re-evaluate all timed deadlines deterministically upon load.
	var expired_on_load: Array = advance_tick(_current_tick)
	_refresh_scene_labels()
	return {
		"ok": true,
		"restored_tick": _current_tick,
		"tracked_quest_id": _tracked_quest_id,
		"expired_on_load": expired_on_load,
	}


func handle_input_action(action_name: String, input_mode: String = "keyboard_mouse") -> Dictionary:
	_last_input_mode = input_mode
	match action_name:
		"ui_focus_next", "joy_rb", "tab_next":
			_active_tab_index = (_active_tab_index + 1) % TABS.size()
			_selected_index = 0
		"ui_focus_prev", "joy_lb", "tab_prev":
			_active_tab_index = (_active_tab_index - 1 + TABS.size()) % TABS.size()
			_selected_index = 0
		"ui_down", "joy_dpad_down":
			var list_down: Array = list_bucket_views(TABS[_active_tab_index])
			if not list_down.is_empty():
				_selected_index = (_selected_index + 1) % list_down.size()
		"ui_up", "joy_dpad_up":
			var list_up: Array = list_bucket_views(TABS[_active_tab_index])
			if not list_up.is_empty():
				_selected_index = (_selected_index - 1 + list_up.size()) % list_up.size()
		"ui_accept", "joy_a":
			return _execute_primary_action_on_selected(input_mode)
		"ui_cancel", "joy_b":
			return _execute_secondary_action_on_selected(input_mode)
		"joy_x", "track_selected":
			var list_t: Array = list_bucket_views(TABS[_active_tab_index])
			if _selected_index >= 0 and _selected_index < list_t.size():
				var qid: String = str(list_t[_selected_index].get("quest_id", ""))
				return track_quest(qid)
			return {"ok": false, "reason": "NoSelection"}
		_:
			return {"ok": false, "reason": "UnhandledAction"}

	ui_navigated.emit(_last_input_mode, TABS[_active_tab_index], _selected_index)
	_refresh_scene_labels()
	return {
		"ok": true,
		"input_mode": _last_input_mode,
		"active_tab": TABS[_active_tab_index],
		"selected_index": _selected_index,
	}


func _execute_primary_action_on_selected(input_mode: String) -> Dictionary:
	var tab: String = TABS[_active_tab_index]
	var items: Array = list_bucket_views(tab)
	if items.is_empty() or _selected_index < 0 or _selected_index >= items.size():
		return {"ok": false, "reason": "NoSelection", "input_mode": input_mode}
	var qid: String = str(items[_selected_index].get("quest_id", ""))
	if tab == "rumors":
		return promote_rumor_to_offer(qid)
	if tab == "offers":
		return accept_quest(qid, _current_tick)
	if tab == "active":
		return track_quest(qid)
	return {"ok": true, "quest_id": qid, "tab": tab, "input_mode": input_mode}


func _execute_secondary_action_on_selected(input_mode: String) -> Dictionary:
	var tab: String = TABS[_active_tab_index]
	var items: Array = list_bucket_views(tab)
	if items.is_empty() or _selected_index < 0 or _selected_index >= items.size():
		return {"ok": false, "reason": "NoSelection", "input_mode": input_mode}
	var qid: String = str(items[_selected_index].get("quest_id", ""))
	if tab == "offers":
		return decline_quest(qid, true)
	if tab == "active" and _tracked_quest_id == qid:
		return track_quest("")
	return {"ok": true, "quest_id": qid, "input_mode": input_mode}


func _normalize_quest_record(entry: Dictionary, trigger_id: String) -> Dictionary:
	var rec: Dictionary = entry.duplicate(true)
	rec["trigger_id"] = trigger_id
	if not rec.has("audience_scope"):
		rec["audience_scope"] = "public"
	if not rec.has("fuzzy_region"):
		rec["fuzzy_region"] = false
	if not rec.has("discovered_solution"):
		rec["discovered_solution"] = false
	if not rec.has("endings"):
		rec["endings"] = ["success"]
	return rec


func _apply_deadline_fields(record: Dictionary, start_tick: int) -> void:
	var duration_ticks: int = int(record.get("duration_ticks", -1))
	if duration_ticks > 0:
		record["deadline_tick"] = start_tick + duration_ticks
	elif record.has("deadline_tick"):
		record["deadline_tick"] = int(record["deadline_tick"])
	else:
		record["deadline_tick"] = -1


func _refresh_scene_labels() -> void:
	var title_lbl: Node = get_node_or_null("RootControl/JournalPanel/JournalVBox/HeaderLabel")
	if title_lbl is Label:
		var tab_key: String = "journal.tab." + TABS[_active_tab_index]
		(title_lbl as Label).text = "%s | %s" % [resolve_text(tab_key), get_bound_player_id()]
	var tracked_lbl: Node = get_node_or_null("RootControl/JournalPanel/JournalVBox/TrackedLabel")
	if tracked_lbl is Label:
		if _tracked_quest_id.is_empty():
			(tracked_lbl as Label).text = resolve_text("journal.status.untracked")
		else:
			var view: Dictionary = get_quest_view(_tracked_quest_id)
			(tracked_lbl as Label).text = "%s: %s" % [
				resolve_text("journal.status.tracked"),
				str(view.get("title", _tracked_quest_id)),
			]
