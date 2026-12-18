extends SceneTree

## Headless Acceptance Test for M3 Wave 309 Seat 309B:
## Local Dialogue Settings, Loopback HTTP Policy, Next-Display Candidate Cache, and Cancellations.
## Zero static Seed*Node type annotations (uses dynamic ClassDB lookup with GDScript fallback).

var _failures: Array[String] = []
var _case_count: int = 0
var _started: bool = false


func _process(_delta: float) -> bool:
	if _started:
		return true
	_started = true
	_run_all_tests()
	if _failures.is_empty():
		print("PASS 309b %d" % _case_count)
		quit(0)
	else:
		for msg: String in _failures:
			push_error("FAIL 309b: " + msg)
			print("FAIL 309b: " + msg)
		quit(1)
	return true


func _assert(cond: bool, msg: String) -> void:
	if not cond:
		_failures.append(msg)


func _run_all_tests() -> void:
	_test_default_off_and_loopback_validation()
	_test_rule_fallback_first_identity_redaction_and_next_display()
	_test_counterexamples_timeouts_fake_fact_stale_epoch_and_tool_calls()
	_test_cancellation_on_revoke_actor_switch_combat_and_room()


func _test_default_off_and_loopback_validation() -> void:
	_case_count += 1
	var settings := DialogueSettings.new()
	var http := DialogueHttp.new()
	root.add_child(settings)
	root.add_child(http)
	http.bind_settings(settings)

	_assert(not settings.enabled, "DialogueSettings must default OFF")
	_assert(not settings.explicit_consent, "explicit_consent must default false")
	_assert(not settings.is_background_allowed(), "background must be blocked by default")

	var s_off: Dictionary = http.suggest(["西边的粮车晚了。"], "plain", 1, "npc_lin", "潮水快涨了。")
	_assert(str(s_off.get("immediate_line_zh", "")) == "潮水快涨了。", "must emit rule fallback immediately")
	_assert(not bool(s_off.get("background_permitted", true)), "must not permit background without consent")
	_assert(http.outbound_call_count == 0, "default-off must make zero outbound calls")

	_assert(DialogueSettings.is_valid_loopback_endpoint("http://127.0.0.1:11434/api/generate", "ollama"), "127.0.0.1 fixed path must pass")
	_assert(DialogueSettings.is_valid_loopback_endpoint("http://localhost:11434/api/generate", "ollama"), "localhost fixed path must pass")
	_assert(DialogueSettings.is_valid_loopback_endpoint("http://[::1]:11434/api/generate", "ollama"), "IPv6 loopback fixed path must pass")
	_assert(not DialogueSettings.is_valid_loopback_endpoint("http://example.com:11434/api/generate", "ollama"), "remote host must fail")
	_assert(not DialogueSettings.is_valid_loopback_endpoint("http://127.0.0.1:11434/api/chat", "ollama"), "non-fixed path must fail")

	root.remove_child(http)
	root.remove_child(settings)
	http.free()
	settings.free()


func _test_rule_fallback_first_identity_redaction_and_next_display() -> void:
	_case_count += 1
	var settings := DialogueSettings.new()
	var http := DialogueHttp.new()
	root.add_child(settings)
	root.add_child(http)
	http.bind_settings(settings)

	var grant: Dictionary = settings.grant_explicit_consent(
		"ollama",
		"http://127.0.0.1:11434/api/generate",
		"qwen2.5:3b",
		"Q4_K_M"
	)
	_assert(bool(grant.get("ok", false)), "explicit local consent with valid loopback and model must pass")

	var s1: Dictionary = http.suggest(["西边的粮车晚了。"], "plain", 7, "npc_lin", "潮水快涨了。")
	_assert(str(s1.get("immediate_line_zh", "")) == "潮水快涨了。", "first display must always use deterministic rule line")
	_assert(bool(s1.get("background_permitted", false)), "background must be permitted after consent")
	_assert(str(s1.get("next_display_candidate", "")) == "", "first display has no prior candidate")

	var payload: Dictionary = s1.get("outbound_payload", {})
	_assert(str(payload.get("actorId", "")) == "_local", "real actor identity must be redacted to _local")

	var req_id: int = int(s1.get("request_id", 0))
	var valid_outer: String = "{\"model\":\"qwen2.5:3b\",\"response\":\"{\\\"lineZh\\\":\\\"嗯，西边的粮车晚了。\\\",\\\"intent\\\":\\\"RUMOR\\\"}\",\"done\":true}"
	var res: Dictionary = http.submit_candidate(req_id, 7, valid_outer, 180, 420)
	_assert(bool(res.get("accepted", false)), "grounded candidate within timeout must be accepted")

	var s2: Dictionary = http.suggest(["西边的粮车晚了。"], "plain", 7, "npc_lin", "潮水快涨了。")
	_assert(str(s2.get("next_display_candidate", "")) == "嗯，西边的粮车晚了。", "validated candidate must appear on next display only")

	var tel: Dictionary = settings.record_telemetry("qwen2.5:3b", "Q4_K_M", 820, 210, 2150)
	_assert(not bool(tel.get("bundled_weights", true)), "telemetry must record bundled_weights = false")

	root.remove_child(http)
	root.remove_child(settings)
	http.free()
	settings.free()


func _test_counterexamples_timeouts_fake_fact_stale_epoch_and_tool_calls() -> void:
	_case_count += 1
	var facts: Array = ["西边的粮车晚了。"]
	var fallback: String = "潮水快涨了。"
	var valid_outer: String = "{\"response\":\"{\\\"lineZh\\\":\\\"嗯，西边的粮车晚了。\\\",\\\"intent\\\":\\\"RUMOR\\\"}\"}"

	var r_t1: Dictionary = DialogueHttp.validate_candidate_json(valid_outer, facts, fallback, 5, 5, 601, 900)
	_assert(str(r_t1.get("reason", "")) == "TimeoutFirstToken", "first token > 600ms must reject")

	var r_t2: Dictionary = DialogueHttp.validate_candidate_json(valid_outer, facts, fallback, 5, 5, 200, 1401)
	_assert(str(r_t2.get("reason", "")) == "TimeoutTotal", "total > 1400ms must reject")

	var r_stale: Dictionary = DialogueHttp.validate_candidate_json(valid_outer, facts, fallback, 5, 4, 100, 200)
	_assert(str(r_stale.get("reason", "")) == "StaleEpoch", "stale epoch must reject")

	var fake_outer: String = "{\"response\":\"{\\\"lineZh\\\":\\\"嗯，城主昨夜逃走了。\\\",\\\"intent\\\":\\\"RUMOR\\\"}\"}"
	var r_fake: Dictionary = DialogueHttp.validate_candidate_json(fake_outer, facts, fallback, 5, 5, 100, 200)
	_assert(str(r_fake.get("reason", "")) == "FabricatedFact", "fabricated fact must reject")

	var tool_outer: String = "{\"tool_calls\":[{\"name\":\"give_gold\"}],\"response\":\"{\\\"lineZh\\\":\\\"潮水快涨了。\\\",\\\"intent\\\":\\\"CHAT\\\"}\"}"
	var r_tool: Dictionary = DialogueHttp.validate_candidate_json(tool_outer, facts, fallback, 5, 5, 100, 200)
	_assert(str(r_tool.get("reason", "")) == "ForbiddenEnvelopeKey", "tool_calls must reject")

	var long_outer: String = "a".repeat(1025)
	var r_cap: Dictionary = DialogueHttp.validate_candidate_json(long_outer, facts, fallback, 5, 5, 100, 200)
	_assert(str(r_cap.get("reason", "")) == "OuterReplyTooLong", "outer reply > 1024 chars must reject")


func _test_cancellation_on_revoke_actor_switch_combat_and_room() -> void:
	_case_count += 1
	var settings := DialogueSettings.new()
	var http := DialogueHttp.new()
	root.add_child(settings)
	root.add_child(http)
	http.bind_settings(settings)
	settings.grant_explicit_consent("ollama", "http://127.0.0.1:11434/api/generate", "qwen2.5:3b", "Q4_K_M")

	http.suggest(["西边的粮车晚了。"], "plain", 1, "npc_a", "潮水快涨了。")
	_assert(http.on_actor_switch("npc_b"), "actor switch must cancel pending request")
	_assert(http.last_cancel_reason == "actor_switched", "cancel reason must be actor_switched")

	http.suggest(["西边的粮车晚了。"], "plain", 1, "npc_b", "潮水快涨了。")
	_assert(http.on_enter_combat(), "entering combat must cancel pending request")
	_assert(http.last_cancel_reason == "entered_combat", "cancel reason must be entered_combat")

	http.suggest(["西边的粮车晚了。"], "plain", 1, "npc_b", "潮水快涨了。")
	_assert(http.on_enter_room(), "entering room must cancel pending request")
	_assert(http.last_cancel_reason == "entered_room", "cancel reason must be entered_room")

	http.suggest(["西边的粮车晚了。"], "plain", 1, "npc_b", "潮水快涨了。")
	settings.revoke_consent()
	_assert(http.pending_request.is_empty(), "revoking consent must immediately cancel pending request")
	_assert(http.last_cancel_reason == "consent_revoked", "cancel reason must be consent_revoked")

	root.remove_child(http)
	root.remove_child(settings)
	http.free()
	settings.free()
