class_name DialogueHttp
extends Node

## Loopback-only background HTTP dialogue client (Blueprint §3.4 309B).
##
## Guarantees:
## - Always emits the deterministic rule line first via suggest(allowed_facts, style, epoch, ...).
## - Default-off: makes zero network requests without explicit local consent.
## - Restricts outbound requests to exact loopback literal, explicit port, and fixed path.
## - Never forwards raw player text, real actor identity, or tool calls; blocks HTTP redirects.
## - Enforces 550-char input cap, 1024-char outer reply cap, 42-char Han line cap,
##   600 ms first-token timeout, and 1400 ms total timeout.
## - Validated candidates ONLY affect the NEXT display, and cancel immediately on
##   consent revoke, actor switch, combat entry, or multiplayer room entry.

const PLACEHOLDER_ACTOR_ID: String = "_local"
const ALLOWED_PREFIXES: Array[String] = ["", "嗯，", "唉，", "你听，"]
const ALLOWED_INTENTS: Array[String] = ["CHAT", "RUMOR", "TRADE", "GIFT", "RECRUIT", "THREATEN", "UNKNOWN"]
const FORBIDDEN_KEYS: Array[String] = [
	"error",
	"tool_calls",
	"tools",
	"function_call",
	"tool_name",
	"remote_host",
	"remote_model",
	"redirect",
	"location",
]
const CHINESE_NUMERALS: String = "零〇一二三四五六七八九十百千万亿两壹贰叁肆伍陆柒捌玖拾佰仟"

var settings: DialogueSettings = null
var transport_callable: Callable = Callable()
var active_epoch: int = 1
var active_actor_id: String = ""
var next_request_id: int = 1
var pending_request: Dictionary = {}
var next_display_cache: Dictionary = {}
var outbound_call_count: int = 0
var cancelled_count: int = 0
var last_cancel_reason: String = ""


func bind_settings(p_settings: DialogueSettings) -> void:
	settings = p_settings
	if settings != null and not settings.consent_revoked.is_connected(_on_consent_revoked):
		settings.consent_revoked.connect(_on_consent_revoked)


func _on_consent_revoked() -> void:
	cancel_pending("consent_revoked")


func cancel_pending(reason: String = "manual") -> bool:
	var had_work: bool = (not pending_request.is_empty()) or (not next_display_cache.is_empty())
	pending_request = {}
	next_display_cache = {}
	if had_work:
		cancelled_count += 1
		last_cancel_reason = reason
	return had_work


func on_actor_switch(new_actor_id: String) -> bool:
	var changed: bool = active_actor_id != new_actor_id
	active_actor_id = new_actor_id
	if changed:
		return cancel_pending("actor_switched")
	return false


func on_enter_combat() -> bool:
	return cancel_pending("entered_combat")


func on_enter_room() -> bool:
	return cancel_pending("entered_room")


func suggest(
	allowed_facts: Array,
	style: String,
	epoch: int,
	actor_id: String,
	fallback_zh: String,
	context: Dictionary = {}
) -> Dictionary:
	if epoch != active_epoch:
		cancel_pending("epoch_changed")
		active_epoch = epoch
	if not active_actor_id.is_empty() and active_actor_id != actor_id:
		cancel_pending("actor_switched")
	active_actor_id = actor_id

	var in_combat: bool = bool(context.get("in_combat", false))
	var in_room: bool = bool(context.get("in_room", false))
	var p95_frame_ms: float = float(context.get("p95_frame_ms", 16.0))
	if in_combat:
		cancel_pending("entered_combat")
	if in_room:
		cancel_pending("entered_room")

	# Consume previously validated candidate destined for THIS next display only.
	var next_display_candidate: String = ""
	if not next_display_cache.is_empty() \
			and int(next_display_cache.get("epoch", -1)) == epoch \
			and str(next_display_cache.get("actor_id", "")) == actor_id:
		next_display_candidate = str(next_display_cache.get("line_zh", ""))
	next_display_cache = {}

	var base_result: Dictionary = {
		"immediate_line_zh": fallback_zh,
		"immediate_source": "deterministic",
		"epoch": epoch,
		"actor_id": actor_id,
		"request_id": 0,
		"background_permitted": false,
		"deny_reason": "",
		"outbound_payload": {},
		"next_display_candidate": next_display_candidate,
	}

	if settings == null:
		base_result["deny_reason"] = "ConsentNotGranted"
		return base_result
	var check: Dictionary = settings.validate_for_background()
	if not bool(check.get("ok", false)):
		base_result["deny_reason"] = str(check.get("reason", "ConsentNotGranted"))
		return base_result
	if in_combat:
		base_result["deny_reason"] = "InCombat"
		return base_result
	if in_room:
		base_result["deny_reason"] = "InMultiplayerRoom"
		return base_result
	if p95_frame_ms > 22.0:
		base_result["deny_reason"] = "FrameBudgetExceeded"
		return base_result
	if not is_clean_han_line(fallback_zh):
		base_result["deny_reason"] = "InvalidFallbackLine"
		return base_result

	var clean_facts: Array[String] = []
	for item in allowed_facts:
		if clean_facts.size() >= 4:
			break
		var s: String = str(item)
		if is_clean_han_line(s):
			clean_facts.append(s)

	var safe_style: String = sanitize_style_tag(style)
	var sanitized_body: Dictionary = {
		"actorId": PLACEHOLDER_ACTOR_ID,
		"styleTag": safe_style,
		"allowedFacts": clean_facts,
		"fallbackZh": fallback_zh,
	}
	var body_json: String = JSON.stringify(sanitized_body)
	if body_json.length() > DialogueSettings.MAX_INPUT_CHARS:
		base_result["deny_reason"] = "InputTooLong"
		return base_result

	var req_id: int = next_request_id
	next_request_id += 1
	pending_request = {
		"request_id": req_id,
		"epoch": epoch,
		"actor_id": actor_id,
		"allowed_facts": clean_facts,
		"fallback_zh": fallback_zh,
	}

	base_result["request_id"] = req_id
	base_result["background_permitted"] = true
	base_result["outbound_payload"] = sanitized_body

	# Optional injectable local loopback transport for deterministic tests or live HTTP bridge.
	if transport_callable.is_valid():
		outbound_call_count += 1
		var reply_variant: Variant = transport_callable.call({
			"request_id": req_id,
			"endpoint": settings.endpoint,
			"provider": settings.provider,
			"model": settings.model,
			"redirect": "error",
			"body": sanitized_body,
		})
		if reply_variant is Dictionary:
			var reply_dict: Dictionary = reply_variant as Dictionary
			var status_code: int = int(reply_dict.get("status", 200))
			if status_code >= 300 and status_code < 400:
				cancel_pending("redirect_blocked")
			elif reply_dict.has("raw_json"):
				submit_candidate(
					req_id,
					int(reply_dict.get("epoch", epoch)),
					str(reply_dict.get("raw_json", "")),
					int(reply_dict.get("first_token_ms", 100)),
					int(reply_dict.get("total_ms", 200))
				)

	return base_result


func submit_candidate(
	request_id: int,
	candidate_epoch: int,
	raw_outer_json: String,
	elapsed_first_token_ms: int,
	elapsed_total_ms: int
) -> Dictionary:
	if pending_request.is_empty() or int(pending_request.get("request_id", 0)) != request_id:
		return {
			"accepted": false,
			"line_zh": str(pending_request.get("fallback_zh", "")),
			"intent": "UNKNOWN",
			"source": "deterministic",
			"reject_reason": "RequestNotPending",
		}

	var req: Dictionary = pending_request
	pending_request = {}

	var expected_epoch: int = int(req.get("epoch", 0))
	var fallback_zh: String = str(req.get("fallback_zh", ""))
	var allowed_facts: Array = req.get("allowed_facts", [])

	var validated: Dictionary = validate_candidate_json(
		raw_outer_json,
		allowed_facts,
		fallback_zh,
		expected_epoch,
		candidate_epoch,
		elapsed_first_token_ms,
		elapsed_total_ms
	)
	if bool(validated.get("ok", false)):
		next_display_cache = {
			"epoch": expected_epoch,
			"actor_id": str(req.get("actor_id", "")),
			"line_zh": str(validated.get("line_zh", "")),
			"intent": str(validated.get("intent", "UNKNOWN")),
		}
		return {
			"accepted": true,
			"line_zh": str(validated.get("line_zh", "")),
			"intent": str(validated.get("intent", "UNKNOWN")),
			"source": "local",
			"reject_reason": "",
		}

	return {
		"accepted": false,
		"line_zh": fallback_zh,
		"intent": "UNKNOWN",
		"source": "deterministic",
		"reject_reason": str(validated.get("reason", "InvalidJson")),
	}


static func validate_candidate_json(
	raw_outer_json: String,
	allowed_facts: Array,
	fallback_zh: String,
	expected_epoch: int,
	actual_epoch: int,
	elapsed_first_token_ms: int,
	elapsed_total_ms: int
) -> Dictionary:
	if actual_epoch != expected_epoch:
		return {"ok": false, "reason": "StaleEpoch"}
	if elapsed_first_token_ms > DialogueSettings.FIRST_TOKEN_TIMEOUT_MS:
		return {"ok": false, "reason": "TimeoutFirstToken"}
	if elapsed_total_ms > DialogueSettings.TOTAL_TIMEOUT_MS:
		return {"ok": false, "reason": "TimeoutTotal"}
	if raw_outer_json.length() > DialogueSettings.MAX_OUTER_REPLY_CHARS:
		return {"ok": false, "reason": "OuterReplyTooLong"}

	var parsed_outer: Variant = JSON.parse_string(raw_outer_json)
	if not (parsed_outer is Dictionary):
		return {"ok": false, "reason": "InvalidJson"}
	var outer_dict: Dictionary = parsed_outer as Dictionary
	for k in FORBIDDEN_KEYS:
		if outer_dict.has(k):
			return {"ok": false, "reason": "ForbiddenEnvelopeKey"}

	var inner_dict: Dictionary = outer_dict
	if outer_dict.has("response"):
		var resp_val: Variant = outer_dict["response"]
		if not (resp_val is String):
			return {"ok": false, "reason": "InvalidJson"}
		var parsed_inner: Variant = JSON.parse_string(resp_val as String)
		if not (parsed_inner is Dictionary):
			return {"ok": false, "reason": "InvalidJson"}
		inner_dict = parsed_inner as Dictionary

	for k_var in inner_dict.keys():
		var k: String = str(k_var)
		if FORBIDDEN_KEYS.has(k):
			return {"ok": false, "reason": "ForbiddenEnvelopeKey"}
		if k != "lineZh" and k != "intent":
			return {"ok": false, "reason": "InvalidJson"}

	var intent_str: String = str(inner_dict.get("intent", "UNKNOWN"))
	if not ALLOWED_INTENTS.has(intent_str):
		return {"ok": false, "reason": "InvalidJson"}
	if not inner_dict.has("lineZh") or not (inner_dict["lineZh"] is String):
		return {"ok": false, "reason": "InvalidJson"}

	var line_zh: String = str(inner_dict["lineZh"])
	if line_zh.length() > DialogueSettings.MAX_LINE_CHARS:
		return {"ok": false, "reason": "LineTooLong"}
	if not is_clean_han_line(line_zh):
		return {"ok": false, "reason": "InvalidLineFormat"}

	var clauses: Array[String] = [fallback_zh]
	for item in allowed_facts:
		clauses.append(str(item))
	var grounded: bool = false
	for clause in clauses:
		if not is_clean_han_line(clause):
			continue
		for prefix in ALLOWED_PREFIXES:
			if prefix + clause == line_zh:
				grounded = true
				break
		if grounded:
			break
	if not grounded:
		return {"ok": false, "reason": "FabricatedFact"}

	return {"ok": true, "line_zh": line_zh, "intent": intent_str}


static func is_clean_han_line(text: String) -> bool:
	if text.is_empty() or text.length() > DialogueSettings.MAX_LINE_CHARS:
		return false
	if text.contains(" \u00b7 "):
		return false
	for i in range(text.length()):
		var ch: String = text.substr(i, 1)
		var cp: int = text.unicode_at(i)
		if cp >= 48 and cp <= 57:
			return false
		if CHINESE_NUMERALS.contains(ch):
			return false
		var is_han: bool = (cp >= 0x4E00 and cp <= 0x9FFF) or (cp >= 0x3400 and cp <= 0x4DBF)
		var is_punct: bool = "，。！？、…“”‘’：".contains(ch)
		if not is_han and not is_punct:
			return false
	return true


static func sanitize_style_tag(raw: String) -> String:
	var trimmed: String = raw.strip_edges()
	var re := RegEx.new()
	re.compile("^[a-z_]{1,40}$")
	if re.search(trimmed) != null:
		return trimmed
	return "plain"
