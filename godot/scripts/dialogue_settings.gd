class_name DialogueSettings
extends Node

## Local-only opt-in NPC dialogue settings & privacy gate (Blueprint §3.4 309B).
## Default-off: zero outbound network calls until explicit local consent is granted.
## Uses dynamic ClassDB lookup (never static Seed*Node type annotations) so headless
## GDScript runs cleanly with or without the GDExtension library loaded.

const MAX_INPUT_CHARS: int = 550
const MAX_OUTER_REPLY_CHARS: int = 1024
const MAX_LINE_CHARS: int = 42
const FIRST_TOKEN_TIMEOUT_MS: int = 600
const TOTAL_TIMEOUT_MS: int = 1400
const OLLAMA_FIXED_PATH: String = "/api/generate"

@export var enabled: bool = false
@export var explicit_consent: bool = false
@export var revoked: bool = false
@export var remote_allowed: bool = false
@export var no_redirect: bool = true
@export var provider: String = "ollama"
@export var endpoint: String = "http://127.0.0.1:11434/api/generate"
@export var model: String = ""
@export var quantization: String = ""

var telemetry: Dictionary = {}
var _native_node: Node = null

signal consent_revoked()
signal settings_updated(valid: bool, reason: String)


func _ready() -> void:
	_ensure_native_node()


func _ensure_native_node() -> void:
	if _native_node != null:
		return
	if ClassDB.class_exists(&"SeedLocalDialogueNode"):
		var inst: Variant = ClassDB.instantiate(&"SeedLocalDialogueNode")
		if inst is Node:
			_native_node = inst as Node
			add_child(_native_node)


func get_native_node() -> Node:
	_ensure_native_node()
	return _native_node


func grant_explicit_consent(
	p_provider: String,
	p_endpoint: String,
	p_model: String,
	p_quantization: String = "Q4_K_M"
) -> Dictionary:
	enabled = true
	explicit_consent = true
	revoked = false
	remote_allowed = false
	no_redirect = true
	provider = p_provider
	endpoint = p_endpoint
	model = p_model
	quantization = p_quantization
	var check: Dictionary = validate_for_background()
	_sync_native()
	settings_updated.emit(bool(check.get("ok", false)), str(check.get("reason", "")))
	return check


func revoke_consent() -> void:
	revoked = true
	enabled = false
	explicit_consent = false
	_sync_native()
	if _native_node != null and _native_node.has_method(&"on_revoke_consent"):
		_native_node.call(&"on_revoke_consent")
	consent_revoked.emit()
	settings_updated.emit(false, "Revoked")


func validate_for_background() -> Dictionary:
	if revoked:
		return {"ok": false, "reason": "Revoked"}
	if not enabled or not explicit_consent:
		return {"ok": false, "reason": "ConsentNotGranted"}
	if remote_allowed:
		return {"ok": false, "reason": "RemoteForbidden"}
	if not no_redirect:
		return {"ok": false, "reason": "RedirectNotBlocked"}
	var prov_lc: String = provider.strip_edges().to_lower()
	if prov_lc != "ollama" and prov_lc != "llama.cpp" and prov_lc != "mlx":
		return {"ok": false, "reason": "InvalidProvider"}
	if prov_lc != "ollama":
		return {"ok": false, "reason": "ProviderParserUnavailable"}
	if not is_valid_loopback_endpoint(endpoint, prov_lc):
		return {"ok": false, "reason": "InvalidLoopbackEndpoint"}
	if not is_valid_model_name(model):
		return {"ok": false, "reason": "MissingModel"}
	return {"ok": true, "reason": ""}


func is_background_allowed() -> bool:
	return bool(validate_for_background().get("ok", false))


static func is_valid_loopback_endpoint(raw_endpoint: String, raw_provider: String) -> bool:
	if raw_endpoint.is_empty() or raw_endpoint.length() > 256:
		return false
	if raw_endpoint.contains("?") or raw_endpoint.contains("#") or raw_endpoint.contains("@"):
		return false
	var rest: String = ""
	if raw_endpoint.begins_with("http://"):
		rest = raw_endpoint.substr(7)
	elif raw_endpoint.begins_with("https://"):
		rest = raw_endpoint.substr(8)
	else:
		return false

	var after_host: String = ""
	if rest.begins_with("127.0.0.1:"):
		after_host = rest.substr(10)
	elif rest.begins_with("localhost:"):
		after_host = rest.substr(10)
	elif rest.begins_with("[::1]:"):
		after_host = rest.substr(6)
	else:
		return false

	var slash_idx: int = after_host.find("/")
	var port_str: String = after_host if slash_idx == -1 else after_host.substr(0, slash_idx)
	var path_str: String = "" if slash_idx == -1 else after_host.substr(slash_idx)

	if port_str.is_empty() or port_str.begins_with("0") or not port_str.is_valid_int():
		return false
	var port: int = int(port_str)
	if port < 1 or port > 65535:
		return false
	if path_str.contains("..") or path_str.contains("//"):
		return false

	if raw_provider.to_lower() == "ollama":
		return path_str == OLLAMA_FIXED_PATH
	return false


static func is_valid_model_name(raw_model: String) -> bool:
	if raw_model.is_empty() or raw_model.length() > 128:
		return false
	var re := RegEx.new()
	re.compile("^[A-Za-z0-9][A-Za-z0-9._:/-]{0,127}$")
	return re.search(raw_model) != null


func record_telemetry(
	p_model_name: String,
	p_quantization: String,
	cold_latency_ms: int,
	warm_latency_ms: int,
	memory_mb: int
) -> Dictionary:
	telemetry = {
		"model_name": p_model_name,
		"quantization": p_quantization,
		"cold_latency_ms": maxi(0, cold_latency_ms),
		"warm_latency_ms": maxi(0, warm_latency_ms),
		"memory_mb": maxi(0, memory_mb),
		"bundled_weights": false,
	}
	if _native_node != null and _native_node.has_method(&"record_telemetry"):
		_native_node.call(
			&"record_telemetry",
			p_model_name,
			p_quantization,
			maxi(0, cold_latency_ms),
			maxi(0, warm_latency_ms),
			maxi(0, memory_mb)
		)
	return telemetry.duplicate()


func _sync_native() -> void:
	if _native_node != null and _native_node.has_method(&"configure_local_dialogue"):
		_native_node.call(
			&"configure_local_dialogue",
			enabled,
			explicit_consent,
			revoked,
			remote_allowed,
			provider,
			endpoint,
			model,
			quantization,
			no_redirect
		)
